---
name: sanitized-image-wrapper-nests-div
description: Pembungkus gambar TextEditor yang data-*-nya dibuang sanitizer backend dulu diurai jadi DivNode, sehingga tiap simpan → muat menambah satu <div>; plus setContent dari prop value memanggil onChange saat mount (form dirty palsu)
metadata:
  type: project
---

ImageNode me-render `<div data-image-wrapper data-align style="display:flex…"><img></div>`.
Backend consumer (ERP, HTMLPurifier bawaan) membuang semua `data-*` dan
style yang tidak dikenalnya, jadi yang tersimpan `<div><img style="text-align:left"></div>`.
DivNode dulu cuma menolak div ber-`data-image-wrapper`, sehingga div polos
itu jadi DivNode dan ImageNode membungkus gambarnya lagi → satu tingkat
`<div>` bertambah per siklus, dan perataan selalu jatuh ke `left` karena
cuma dibaca dari `data-*`.

Perbaikan (`helpers/image-wrapper.ts`): `isImageWrapper` mengenali div/p
yang isinya cuma satu `<img>`/`<a><img></a>` (atau rantai div seperti itu)
dan atributnya cuma style display/justify-content/text-align. DivNode
menolaknya, ImageNode punya rule `p` ber-`skip`. Perataan dibaca berurutan
dari data-*, `text-align` di img, lalu style pembungkus.

Sumber kedua: efek sinkron `value` memanggil `setContent` dengan
`emitUpdate` bawaan Tiptap v3 = **true**, jadi `onChange` terpanggil saat
mount dengan HTML yang sudah dinormalisasi → react-hook-form dirty +
peringatan "Leave site?" palsu. Sekarang `emitUpdate: false`.

**Why:** dari mode visual tidak kelihatan apa-apa; bugnya cuma muncul
kalau HTML melewati sanitizer lalu dimuat ulang, berkali-kali.

**How to apply:** uji round-trip TextEditor dengan simulasi sanitizer
(buang semua `data-*`) minimal dua siklus, bukan cuma `getHTML` mentah.
Penanda node yang hanya disimpan di `data-*` harus punya cadangan yang
lolos sanitasi (inline style). Setiap `setContent` yang bukan aksi
pengguna harus `emitUpdate: false`. Lihat juga [[tiptap-drops-unknown-html]].

Regresi susulan (1.0.22): editor dengan `showToolbar.advance` dimuat
kosong di Next dev. `AdvanceGroup` dulu memanggil `onModeChange(false)`
dari `useEffect` saat mount → `exitHtmlMode()` → `setContent(htmlValue)`
dengan `htmlValue` masih `''`. Di putaran effect kedua StrictMode editor
sudah berisi value, jadi isinya tertimpa dan `onChange('<p></p>')` terkirim.
Sebelumnya tertutup karena sinkron `value` ikut memanggil `onChange` sesudahnya.
Sekarang mode cuma berganti dari klik, dan sinkron `value` juga mengisi
`htmlValue`. Repro wajib dibungkus `<StrictMode>`, tanpa itu tidak muncul.

Efek samping `emitUpdate: false`: kode yang mengandalkan onChange saat mount
untuk mendapat HTML hasil normalisasi kini tetap memegang value mentah.
Contoh nyata: preview demo Blok HTML di playground merender seed mentah →
`* { padding: 0 }` dari `<style>` yang belum dikurung bocor ke seluruh
halaman. Ambil HTML awal lewat `onCreate(editor => editor.getHTML())`.
