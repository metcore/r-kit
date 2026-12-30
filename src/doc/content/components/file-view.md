---
title: FileView
description: Menampilkan berkas beserta nama, jenis, dan ukurannya.
group: Data Display
playground: /playground/file-view
---

Kartu berkas yang jenis dan ikonnya ditebak dari ekstensi `src`.

## Impor

```tsx
import { FileView } from '@herca/r-kit/clients';
```

## Penggunaan Dasar

```tsx
<FileView src="laporan-tahunan.pdf" size={2411724} />
```

`size` dalam **byte**, dan ditampilkan sebagai KB atau MB secara otomatis.

## Jenis Berkas

Ikon menyesuaikan ekstensi: PDF, gambar, spreadsheet, CSV, audio, video,
dan dokumen. Berkas gambar menampilkan pratinjaunya langsung.

```tsx
<FileView src="rekap-absensi.xlsx" size={845000} />
<FileView src="foto-produk.jpg" size={1258291} />
```

Di modal pratinjau gambar, zoom bisa lewat scroll (berpusat di posisi
kursor) atau tombol zoom in/out. Saat diperbesar, tahan klik lalu geser
untuk memindahkan gambar. Klik di area gelap mana pun di luar gambar
menutup pratinjau.

## Pratinjau Tidak Tersedia

Modal bisa menampilkan gambar, video, audio, PDF, teks, dan CSV. Untuk jenis
lain (spreadsheet, dokumen Word, presentasi, arsip, dan seterusnya) modal
menampilkan keterangan "Pratinjau tidak tersedia", dan tombol unduh tetap ada
di kanan atas. Keterangan yang sama muncul kalau berkasnya gagal dimuat.

```tsx
<FileView src="/berkas/rekap-absensi.xlsx" size={845000} />
<FileView src="/berkas/arsip-proyek.zip" size={5242880} />
```

Tombol unduh tampil untuk semua jenis berkas, bukan hanya gambar. Tombol zoom
tetap khusus gambar.

## Teks dan CSV

CSV ditampilkan sebagai tabel dengan baris pertama sebagai judul kolom.
Berkas teks (`txt`, `log`, `md`, `json`, `xml`) ditampilkan sebagai teks
polos.

```tsx
<FileView src="/berkas/data-karyawan.csv" />
<FileView src="/berkas/notulen-rapat.txt" />
```

Isinya diambil dari `src` saat modal dibuka, jadi alamatnya harus bisa
diakses dari browser (aturan CORS berlaku). Batasannya:

- Berkas di atas 2 MB tidak ditampilkan dan jatuh ke "Pratinjau tidak
  tersedia".
- Tabel CSV menampilkan 1.000 baris pertama; sisanya tetap ada di berkas
  unduhan.
- Pemisah kolom CSV dikenali otomatis: koma, titik koma, atau tab.
- Isi dibaca sebagai UTF-8.

## Varian Kecil

```tsx
<FileView variant="small" src="laporan.pdf" size={2411724} />
```

Cocok untuk daftar berkas yang padat.

## Nama Tampilan Kustom

```tsx
<FileView
  name="Kontrak Kerja Sama 2026"
  src="a8f3c1e9-kontrak-final-v3.pdf"
  size={512000}
/>
```

## Tanpa Tombol Unduh

```tsx
<FileView hideDownloadButton src="slip-gaji.pdf" size={128000} />
```

## Unduhan yang Menunggu

Selama unduhan berjalan, tombol unduh di modal pratinjau menampilkan proses dan
tidak bisa ditekan lagi. Untuk unduhan bawaan ini otomatis. Untuk `onDownload`
sendiri, kembalikan Promise-nya supaya tombol tahu kapan unduhan selesai.

```tsx
<FileView
  src="slip-gaji.pdf"
  size={128000}
  onDownload={async () => {
    await unduhLewatServer();
  }}
/>
```

## Props

| Prop | Tipe | Bawaan | Keterangan |
| --- | --- | --- | --- |
| `src` | `string \| File` | — | Alamat berkas atau objek `File` |
| `name` | `string` | — | Nama tampilan di kartu dan judul modal pratinjau, menimpa nama dari `src`. Nama file unduhan memakai `name` ini; ekstensi dari `src` ditambahkan kalau `name` tidak memilikinya. Jenis berkas tetap dibaca dari `src` |
| `size` | `number` | — | Ukuran dalam byte. Tanpa `size` (dan ukurannya tidak bisa dibaca dari sumbernya), baris ukuran tidak ditampilkan |
| `kind` | `FileKind` | — | Memaksa jenis berkas |
| `variant` | `large \| small` | `large` | Kerapatan kartu |
| `color` | warna aksen | — | Warna latar dan garis kartu |
| `hideDownloadButton` | `boolean` | `false` | Menyembunyikan tombol unduh di modal pratinjau, untuk semua jenis berkas |
| `onDownload` | `() => void \| Promise<void>` | — | Dipanggil saat tombol unduh ditekan, menggantikan unduhan bawaan (ambil `src` lalu simpan dengan nama berkasnya). Kalau mengembalikan Promise, tombol menampilkan proses sampai Promise selesai |
| `onExpand` | `(name: string) => void` | — | Dipanggil saat pratinjau dibuka |
| `language` | `'en' \| 'id'` | — | Bahasa teks bawaan di modal pratinjau (tombol unduh, petunjuk zoom, keterangan pratinjau tidak tersedia, jumlah baris CSV) |
| `className` | `string` | — | Kelas tambahan |

## Catatan

Di modal pratinjau, Esc hanya menutup pratinjaunya. `Modal` di bawahnya tetap
terbuka.

Akar kartu memakai sudut membulat tanpa `overflow-hidden`, sehingga
isian warnanya menonjol keluar lengkung di keempat sudut. Prop
`className` diteruskan ke akar, jadi perbaikannya cukup:

```tsx
<FileView className="overflow-hidden" color="primary" src="kontrak.pdf" />
```

Utilitas `formatFileSize` ikut diekspor bila kamu perlu memformat ukuran
berkas di tempat lain.
