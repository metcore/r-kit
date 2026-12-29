---
title: Modal
description: Jendela yang muncul di atas halaman untuk satu tugas atau konfirmasi.
group: Components
playground: /playground/modal
---

## Impor

```tsx
import {
  Modal,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalFooter,
} from '@herca/r-kit/clients';
```

## Penggunaan Dasar

```tsx
const [terbuka, setTerbuka] = useState(false);

<Modal isOpen={terbuka} onClose={() => setTerbuka(false)}>
  <ModalHeader>
    <ModalTitle>Ubah Profil</ModalTitle>
  </ModalHeader>

  <ModalBody>Perbarui data profil Anda di sini.</ModalBody>

  <ModalFooter className="justify-end gap-2">
    <Button variant="outline" color="gray" onClick={tutup}>Batal</Button>
    <Button onClick={tutup}>Simpan</Button>
  </ModalFooter>
</Modal>;
```

Modal selalu terkendali — `isOpen` wajib diisi.

## Judul Lewat Prop

Untuk konfirmasi singkat, `title` dan `description` bisa diberikan
langsung tanpa menyusun `ModalHeader`:

```tsx
<Modal
  size="xs"
  isOpen={terbuka}
  onClose={tutup}
  title="Hapus dokumen?"
  description="Dokumen yang dihapus tidak dapat dikembalikan."
>
  <ModalFooter className="justify-end gap-2">
    <Button variant="outline" color="gray" onClick={tutup}>Batal</Button>
    <Button color="danger" onClick={tutup}>Hapus</Button>
  </ModalFooter>
</Modal>
```

## Ukuran

| Nilai | Lebar maksimum |
| --- | --- |
| `xs` | 327px |
| `sm` | 480px |
| `md` | 700px (bawaan) |
| `lg` | 1000px |
| `full` | Selebar layar |

## Posisi

```tsx
<Modal position="top" isOpen={terbuka} onClose={tutup}>…</Modal>
```

Nilai: `center` (bawaan), `top`, `bottom`.

## Mencegah Penutupan

Klik di area gelap **tidak** menutup modal secara bawaan. Aktifkan dengan
`closeOnOverlayClick` bila memang diinginkan:

```tsx
<Modal isOpen={terbuka} onClose={tutup} closeOnOverlayClick>…</Modal>
```

Untuk proses yang tidak boleh diputus di tengah jalan, `closable={false}`
menyembunyikan tombol silang dan `closeOnEsc={false}` membuat tombol Esc
diabaikan, jadi satu-satunya jalan keluar adalah tombol yang kamu sediakan
sendiri:

```tsx
<Modal
  isOpen={terbuka}
  onClose={tutup}
  closable={false}
  closeOnEsc={false}
>
  …
</Modal>
```

## Props

| Prop | Tipe | Bawaan | Keterangan |
| --- | --- | --- | --- |
| `isOpen` | `boolean` | — | Menentukan modal tampil atau tidak. Wajib |
| `onClose` | `() => void` | — | Dipanggil saat modal diminta menutup |
| `children` | `ReactNode` | — | Isi modal. Wajib |
| `title` | `string` | — | Judul, alternatif dari `ModalHeader` |
| `description` | `string` | — | Keterangan di bawah judul |
| `size` | `xs \| sm \| md \| lg \| full` | `md` | Lebar maksimum |
| `position` | `center \| top \| bottom` | `center` | Posisi di layar |
| `closeOnOverlayClick` | `boolean` | `false` | Menutup saat area gelap diklik |
| `closeOnEsc` | `boolean` | `true` | Menutup saat Esc ditekan |
| `closable` | `boolean` | `true` | Menampilkan tombol silang |
| `language` | `'en' \| 'id'` | — | Bahasa teks statis bawaan; prop label spesifik tetap menang |
| `aria-label` | `string` | — | Nama dialog bila tidak ada `title` maupun `ModalTitle` |

## Catatan

Saat terbuka, fokus pindah ke dialog, atau ke elemen ber-`autoFocus` di
dalamnya bila ada. Setelah tertutup, fokus kembali ke elemen pembukanya,
juga pada pola `{open && <Modal isOpen />}`.

Nama dialog diambil dari `title` atau `ModalTitle`.

Esc pertama saat menu `Select` di dalam modal sedang terbuka hanya menutup
menu itu; modal baru tertutup di Esc berikutnya.

Saat modal terbuka, scroll halaman dikunci lewat `overflow: hidden` pada
`body`. Bila header aplikasimu memakai `position: sticky` dan halaman
di-scroll oleh window, header akan lepas dan menghilang. Cara
menghindarinya dijelaskan di [Layout Aplikasi](/docs/app-layout).
