---
name: file-view-file-mime-was-boolean
description: FileView dengan src berupa File dulu mengirim type "true" ke modal pratinjau, jadi tidak ada berkas File yang bisa dipratinjau; modal juga kosong untuk tipe tanpa penampil
metadata:
  type: project
---

Di `file-view.tsx`, MIME untuk `src` berupa `File` dulu ditulis
`src?.type != null || undefined`. Hasilnya boolean `true`, lalu
`String(mimeType)` mengubahnya jadi `"true"`. Ikon kartu tetap benar karena
jatuh ke tebakan ekstensi, tetapi `ModalPreviewAttachment` menerima
`type="true"`, tidak cocok dengan cabang mana pun, dan tampil kosong.
TypeScript tidak menangkapnya karena `String(...)` menerima apa saja.

Modal yang sama juga kosong untuk tipe yang memang tidak punya penampil (xlsx,
docx, csv, zip) dan tombol unduhnya hanya ada di cabang gambar. Sekarang
`getPreviewKind` (`src/components/modal/preview-kind.ts`) menentukan cabang;
`none`, `src` kosong, atau media yang gagal dimuat (`onError`) menampilkan
keterangan "Pratinjau tidak tersedia", dan tombol unduh tampil untuk semua
jenis.

**Why:** modal ini dipakai FileView dan InputFile; cabang baru yang tidak
menangani "tidak cocok dengan apa pun" berakhir sebagai layar gelap kosong.

**How to apply:**

- Jangan bungkus nilai dengan `String(...)` untuk membungkam tipe; itu yang
  menyembunyikan boolean di sini.
- Menambah jenis pratinjau berarti menambah nilai di `getPreviewKind`, bukan
  `type?.startsWith(...)` baru di modal.
- Pratinjau teks/CSV mengambil isi lewat `fetch`. Server yang membalas
  halaman HTML dengan status 200 untuk berkas yang tidak ada (fallback SPA,
  halaman login) harus dianggap gagal, kalau tidak HTML aplikasinya tampil
  sebagai "isi berkas". Cek `content-type` balasan, bukan hanya `response.ok`.
- Uji FileView dengan tiga bentuk `src`: URL, data URL, dan objek `File`.
- `PreviewItem` (InputFile) hanya meneruskan `onDownload` kalau pemakai
  memberikannya. Handler pembungkus yang selalu ada membuat tombol unduh diam
  saja, karena modal mengira unduhan sudah ditangani pemakai.
