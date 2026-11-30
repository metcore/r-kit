---
name: tiptap-drops-unknown-html
description: setContent di TextEditor membuang atribut/tag yang tidak ada di skema Tiptap — style di td, mark, div hilang setelah keluar mode kode; atribut yang disimpan juga ikut ter-render ke DOM editor (onclick = XSS)
metadata:
  type: project
---

Mode kode TextEditor mengisi ulang editor lewat `editor.commands.setContent(html)`.
Tiptap cuma menyimpan node, mark, dan atribut yang terdaftar di skema. Yang
tidak terdaftar dibuang diam-diam: `style` di `<td>`/`<th>`/`<strong>`/`<em>`,
`<div>` (cuma isinya yang tersisa), dan `<style>`.

Sebaliknya, apa pun yang didaftarkan di `PreserveAttributes`
(`extension/preserve-attributes.ts`) ikut di-render ke DOM contenteditable.
Dulu `onclick` ada di daftar itu, sehingga HTML tempelan bisa menjalankan
script di browser orang yang sedang mengedit.

Perbaikannya: tipe node/mark ditambahkan ke `types` di PreserveAttributes,
`<div>` punya node sendiri (`extension/div-node.ts`), `onclick` dihapus, dan
`button-node` membuang semua atribut `on*`.

Putaran kedua: tipe yang **sudah punya atribut sendiri** untuk sebagian
properti style (`textStyle`: color/font-size/line-height, `highlight`:
background-color, `image`: object-fit/text-align) tidak bisa sekadar diberi
`style` mentah. Kalau begitu, nilai lama di style mentah bentrok dengan
nilai baru dari toolbar. Jadi untuk tipe-tipe itu yang disimpan cuma
**sisa** deklarasinya (`OWNED_STYLE_PROPS` + `restStyle` di
PreserveAttributes). `<img>` juga harus memasang style itu di NodeView-nya
sendiri, dan Highlight bawaan menimpa `color` dengan `inherit`, sehingga
diganti `extension/highlight-mark.ts`.

**Why:** gejala "style hilang" dan celah XSS sama-sama berasal dari daftar
atribut di skema, dan dua-duanya tidak kelihatan dari mode visual.

**How to apply:** kalau ada laporan HTML/atribut hilang di TextEditor, cek
dulu apakah tipe node/mark-nya ada di `types` PreserveAttributes. Jangan
pernah menambahkan atribut event (`on*`) atau URL yang bisa berisi
`javascript:` ke daftar itu. Uji round-trip lewat `setContent` lalu
`getHTML`, bukan cuma lihat tampilan. Uji juga round-trip **kedua**: hasil
pertama yang dimasukkan lagi harus identik, kalau tidak style-nya
menumpuk atau berubah tiap kali pindah mode. Cara uji tanpa browser
interaktif: halaman sementara yang me-render `TextEditor` + `onCreate`,
dijalankan lewat Chrome `--headless=new --dump-dom` ke dev server.

Putaran ketiga: HTML ber-`<style>` (potongan halaman utuh) sekarang jadi
node atom `htmlBlock` (`extension/html-block-node.ts`), bukan diurai ke
skema. Hal non-obvious di situ:
- CSS dikurung **berbasis teks** (`helpers/scope-css.ts`), bukan CSSOM,
  karena CSSOM membuang aturan yang tidak dikenal browser editor.
- `getHTML()` putaran pertama ≠ kedua itu wajar: `setContent` Tiptap
  (`elementFromString`) membuang text node yang cuma berisi newline, jadi
  isi blok + hash id-nya berubah sekali, lalu stabil.
- Deteksi paste cuma melihat `<style>` di **body** `text/html`. Word/Excel
  selalu menaruh `<style>` mso di `<head>`; kalau ikut dihitung, paste
  dari Word berubah jadi blok HTML.
