---
title: TextEditor
description: Penyunting teks kaya dengan format, tabel, dan penyisipan media.
group: Form
playground: /playground/text-editor
---

Penyunting berbasis Tiptap. Komponen terberat di kit ini, jadi pakai
hanya bila memang butuh format kaya; untuk teks polos gunakan
[Textarea](/docs/textarea).

## Impor

```tsx
import { TextEditor } from '@herca/r-kit/clients';
```

## Penggunaan Dasar

```tsx
<TextEditor label="Isi pengumuman" placeholder="Tulis di sini…" />
```

## Mengambil Isinya

`onChange` memberi objek `Editor` milik Tiptap, bukan string. Ambil
isinya lewat metode editor:

```tsx
import { Editor } from '@tiptap/core';

<TextEditor
  onChange={(editor: Editor) => {
    setIsi(editor.getHTML());
  }}
/>;
```

Tersedia juga `editor.getJSON()` bila kamu ingin menyimpan dalam bentuk
terstruktur.

## Nilai Awal

```tsx
<TextEditor value="<p>Teks awal</p>" />
```

## Tinggi

```tsx
<TextEditor height={400} />
<TextEditor height="fit-content" />
```

## Bilah Alat Terlipat

Bawaannya bilah alat cuma menampilkan satu baris. Tombol yang tidak muat
disembunyikan, dan di ujung kanan muncul tombol panah untuk membuka
semuanya. Setelah dibuka, panahnya berbalik untuk melipat lagi. Kalau semua tombol muat satu baris, tombol itu tidak muncul.

```tsx
// semua tombol selalu tampil, boleh lebih dari satu baris
<TextEditor toolbarCollapsible={false} />
```

## Layar Penuh

Tombol di ujung kanan bilah alat membuka editor sebagai modal selebar
layar, di atas header dan sidebar aplikasi. Isi, riwayat undo, dan mode
kode tetap utuh karena instance editornya sama. Keluar lewat tombol yang
sama, klik latar, atau `Esc`; kalau ada menu atau modal lain yang terbuka,
`Esc` menutup itu dulu.

```tsx
<TextEditor
  onFullscreenChange={(aktif) => console.log(aktif)}
  plugins={{
    inputFullscreen: { labelEnter: 'Perbesar', labelExit: 'Perkecil' },
  }}
/>

// tanpa tombol layar penuh
<TextEditor fullscreen={false} />
```

## Undo dan Redo

Tombol undo/redo tampil di awal bilah alat (pintasan `Ctrl/Cmd+Z` dan
`Ctrl/Cmd+Shift+Z` tetap berfungsi). Matikan lewat
`plugins.showToolbar.history`. Kalau semua grup lain dimatikan, undo/redo
ikut tersembunyi kecuali `history: true` diisi eksplisit.

```tsx
<TextEditor plugins={{ showToolbar: { history: false } }} />
```

## Teks Bilah Alat

Teks bawaan bilah alat berbahasa Inggris. Tooltip tombol diganti lewat
`plugins.toolbarLabels` (`undo`, `redo`, `bold`, `italic`, `fontSize`,
`heading`, `bulletList`, `insertLink`, `showAllTools`, dan seterusnya; lihat
tipe `ToolbarLabels`). Menu tabel lewat `plugins.inputTable`, menu perataan
lewat `plugins.inputAlignment`, tombol layar penuh lewat
`plugins.inputFullscreen`.

`language="id"` (atau `"en"`) mengganti semua teks bawaan bilah alat dan modal
(gambar, YouTube, blok HTML) sekaligus. Label di `plugins.toolbarLabels`,
`plugins.inputTable`, `plugins.inputAlignment`, `plugins.inputFullscreen`,
dan label modal tetap menang atas `language`. Tanpa `language`, teks bawaan lama
dipakai.

```tsx
<TextEditor language="id" plugins={{ toolbarLabels: { bold: 'Tebalkan' } }} />
```

```tsx
<TextEditor
  plugins={{
    toolbarLabels: { undo: 'Urungkan', redo: 'Ulangi', bold: 'Tebal' },
    inputTable: { labelTable: 'Tabel', labelAddTable: 'Tambah tabel' },
    inputAlignment: { labelAlignment: 'Perataan' },
  }}
/>
```

## Tanpa Bilah Alat

Untuk penyunting tanpa tombol apa pun, isi `plugins.showToolbar` dengan
`false`. Bilah alat juga tidak dirender kalau semua grupnya dimatikan.
Jangan sembunyikan bilah alat dengan class CSS, karena teksnya bisa naik
ke atas kotak penyunting.

```tsx
<TextEditor plugins={{ showToolbar: false }} />
```

Ikon drag di samping blok tetap muncul selama editor bisa diedit. Untuk
catatan singkat yang tidak perlu menyusun ulang blok, sembunyikan lewat
`plugins.dragHandle`. Saat `disabled`, ikon ini selalu tersembunyi.

```tsx
<TextEditor plugins={{ showToolbar: false, dragHandle: false }} />
```

## Blok HTML

HTML yang memuat `<style>` (misalnya potongan halaman dengan class,
`<section>`, SVG, `:hover`, atau `@media`) disimpan utuh sebagai satu blok,
tidak diurai jadi paragraf biasa. Blok bisa masuk lewat dua cara:

- **Paste** kode HTML ber-`<style>`, misalnya dari VS Code. Menyalin dari
  halaman yang sudah tampil di browser biasanya tidak membawa `<style>`,
  jadi salin dari kode sumbernya.
- **Mode kode** (tombol **Edit HTML** di ujung kanan bilah alat) atau
  prop `value`: elemen mulai dari yang memuat `<style>` sampai akhir isi
  dibungkus jadi satu blok.

`getHTML()` mengeluarkan `<div data-html-block="…">`. Setiap selector CSS
di dalamnya diberi awalan blok itu (`html`, `body`, dan `:root` diganti
akar blok), jadi aturan seperti `* { margin: 0 }` tidak bocor ke halaman
yang memuatnya. Hasilnya bisa langsung dirender, misalnya lewat
`dangerouslySetInnerHTML`. `<script>`, `<meta>`, `<iframe>`, atribut
`on*`, URL `javascript:`, dan `@import` dibuang.

Klik dua kali blok di editor untuk mengedit HTML-nya lewat modal. Saat
kursor di atas blok, tooltip "Double-click to edit HTML" memberi tahu
cara ini; teksnya bisa diganti lewat `inputHtml.tooltip` (string kosong
menghilangkannya). `inputHtml.modal` dan `inputHtml.hint` mengatur teks
modal itu.

Di editor, blok ditampilkan di dalam Shadow DOM, jadi CSS editor dan
aplikasi tidak memengaruhi pratinjaunya. Di situs, CSS situs tetap ikut
berlaku ke dalam blok. Kalau aturan blok kalah, tambahkan `!important` di
CSS blok.

```tsx
<TextEditor
  value={value}
  onChange={(v) => setValue(v.getHTML())}
  plugins={{
    inputHtml: {
      modal: { title: 'Edit HTML', labelButtonSave: 'Simpan' },
      tooltip: 'Klik dua kali untuk edit HTML',
      hint: 'CSS cuma berlaku di dalam blok.',
    },
  }}
/>
```

## Menampilkan Hasil

Untuk halaman baca (detail, pratinjau, riwayat), tampilkan HTML tersimpan
lewat `RichTextContent`, bukan `dangerouslySetInnerHTML` langsung. Konten
dirender di `<iframe srcdoc>` ber-sandbox, jadi `<style>`, `<link>`, dan
`<script>` konten hanya berlaku di dalamnya, dan CSS halaman tidak ikut
masuk. Tinggi iframe mengikuti isi, dan iframe baru dibuat saat masuk
viewport.

Secara bawaan isi tampil sama dengan di TextEditor: CSS isi editor
(`richTextContentCss`) disuntikkan ke iframe, beserta font, ukuran, dan
warna teks dari halaman tempat komponen dipasang. Konten yang membawa
`<style>`/`<link rel="stylesheet">` sendiri, atau yang diberi
`stylesheets`, ditampilkan apa adanya (atur lewat `editorCss`).

```tsx
import { RichTextContent } from '@herca/r-kit/clients';

<RichTextContent title="Tentang Kami" html={data.content} />
```

| Prop | Tipe | Keterangan |
| --- | --- | --- |
| `html` | `string` | HTML konten, boleh satu halaman penuh |
| `title` | `string` | Judul iframe untuk pembaca layar. Bawaan: `Konten` |
| `className` | `string` | Kelas `<body>` di dalam iframe |
| `editorCss` | `boolean \| 'auto'` | CSS isi TextEditor di iframe. `'auto'` (bawaan): hanya bila konten tidak membawa CSS sendiri dan `stylesheets` kosong; `true`: selalu; `false`: tidak pernah |
| `baseCss` | `string` | CSS yang disuntikkan sebelum konten, sesudah CSS editor (bisa menimpanya) |
| `stylesheets` | `string[]` | URL stylesheet yang dipasang sebelum konten |
| `wrapperClassName` | `string` | Kelas pembungkus iframe |
| `onHeightChange` | `(height: number) => void` | Dipanggil tiap tinggi isi berubah |
| `onImageClick` | `(src: string) => void` | Dipanggil saat gambar diklik (src http/https); tautan pembungkus gambar tidak dibuka |
| `baseHref` | `string` | URL dasar (http/https) untuk alamat relatif di konten, termasuk `url()` di CSS dan `stylesheets` |
| `fullscreen` | `boolean` | Tombol layar penuh di pojok kanan atas, muncul saat konten di-hover (selalu tampil di perangkat sentuh). Bawaan: `false` |
| `onFullscreenChange` | `(aktif: boolean) => void` | Dipanggil saat masuk/keluar layar penuh |
| `fullscreenLabels` | `{ enter?: string; exit?: string }` | Teks tombol. Bawaan: `Layar penuh` / `Keluar layar penuh` |
| `language` | `'en' \| 'id'` | Bahasa teks bawaan (judul iframe, tombol layar penuh). `title` dan `fullscreenLabels` tetap menang |

Sandbox tidak memuat `allow-same-origin`: script konten tetap jalan, tapi
tidak bisa membaca cookie, storage, atau DOM halaman. CSS halaman tidak
masuk ke iframe, jadi gaya lain di luar gaya editor (mis. `prose`) perlu
diberikan lewat `baseCss` atau `stylesheets`. Tautan di konten dibuka di
tab baru.

`richTextContentCss` juga diekspor sebagai string, untuk tempat lain yang
butuh tampilan isi yang sama dengan editor. Gaya isi editor bersumber dari
`src/css/text-editor-content.css`; setelah mengubahnya jalankan
`npm run build:rich-text-css` (otomatis saat `npm run build`).

Video YouTube (`<iframe src="https://www.youtube.com/embed/...">`, termasuk
`youtube-nocookie.com`) tidak bisa diputar di dalam sandbox, jadi
RichTextContent memasang player YouTube di halaman host, tepat di atas
posisi video di konten. Iframe lain tetap di dalam sandbox.

Dengan `fullscreen`, konten bisa dibuka sebagai modal selebar layar di atas
header dan sidebar. Di modal, konten menggulir di dalam modal.
Tutup lewat tombol yang sama, klik latar, atau `Esc`.

```tsx
<RichTextContent html={data.content} fullscreen />
```

## Props

| Prop | Tipe | Bawaan | Keterangan |
| --- | --- | --- | --- |
| `value` | `string` | — | Isi awal dalam bentuk HTML |
| `onChange` | `(editor: Editor) => void` | — | Dipanggil saat pengguna mengubah isi; tidak dipanggil waktu `value` dimuat |
| `plugins` | `Plugins` | — | Mengatur fitur yang aktif di bilah alat; `showToolbar: false` menghilangkan bilah alat |
| `language` | `'en' \| 'id'` | — | Bahasa teks statis bawaan bilah alat dan modal. Tanpa `language`, teks bawaan lama dipakai; label di `plugins` tetap menang |
| `height` | `number \| 'fit-content'` | — | Tinggi area sunting |
| `toolbarCollapsible` | `boolean` | `true` | Melipat bilah alat jadi satu baris |
| `fullscreen` | `boolean` | `true` | Menampilkan tombol layar penuh |
| `onFullscreenChange` | `(aktif: boolean) => void` | — | Dipanggil saat masuk/keluar layar penuh |
| `size` | `sm \| md \| lg` | `md` | Ukuran bilah alat |
| `label` | `string` | — | Teks di atas penyunting |
| `hint` | `string` | — | Keterangan di bawah penyunting |
| `description` | `string` | — | Keterangan di bawah label |
| `errorMessages` | `string \| string[]` | — | Mengaktifkan keadaan salah |
| `placeholder` | `string` | — | Teks saat kosong |
| `required` | `boolean` | `false` | Menandai wajib diisi |
| `disabled` | `boolean` | `false` | Menonaktifkan |

## Catatan

Di mode kode, setiap ketikan langsung diteruskan ke `onChange`, jadi form
yang disimpan sebelum keluar dari mode kode tetap mendapat isinya. Style
pada `<div>`, sel tabel, `<span>`, `<mark>`, `<img>`, `<hr>`, dan teks
tebal/miring/garis bawah ikut tersimpan. Atribut event seperti `onclick`
selalu dibuang. Di luar [blok HTML](#blok-html), tag yang tidak dikenal
editor, seperti `<section>`, `<center>`, atau `<font>`, diganti isinya
saja; pakai `<div>` bila perlu pembungkus ber-style, atau sertakan
`<style>` supaya seluruhnya jadi blok HTML.

Mengisi atau mengganti `value` dari luar tidak memanggil `onChange`,
jadi form (mis. react-hook-form) tidak langsung dianggap berubah hanya
karena editor merapikan HTML-nya. Gambar disimpan sebagai
`<div data-image-wrapper data-align="…" style="display:flex;justify-content:…"><img style="text-align:…; object-fit:…"></div>`.
Kalau sanitizer backend membuang atribut `data-*` (seperti HTMLPurifier),
`<div>` polos berisi satu gambar, rantai `<div>` bertingkat, dan
`<p><img></p>` tetap dikenali sebagai pembungkus gambar, tidak dibungkus
ulang. Perataannya dibaca dari `text-align` di `<img>` atau
`justify-content`/`text-align` di pembungkusnya. `<div>` dengan style lain
(mis. `padding`) tetap diperlakukan sebagai konten.

Prop `ui` **sudah usang**. Gunakan `size` dan `disabled` di tingkat atas.

Karena `onChange` memberi objek `Editor` yang identitasnya tetap sama di
setiap perubahan, jangan menaruhnya langsung sebagai dependensi
`useEffect` — ambil nilainya lebih dulu.
