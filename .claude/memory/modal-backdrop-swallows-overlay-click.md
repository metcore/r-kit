---
name: modal-backdrop-swallows-overlay-click
description: Klik area gelap Modal dulu tidak pernah menutup karena lapisan backdrop menutupi pembungkus yang dicek; showCloseButton/closeOnOverlayClick juga tidak pernah dibaca
metadata:
  type: project
---

Overlay Modal berisi `<div className="absolute inset-0 bg-black/50">` yang
menutupi seluruh area di luar dialog. Cek `e.target === e.currentTarget` di
pembungkus overlay jadi tidak pernah benar, sehingga klik area gelap tidak
pernah menutup modal mana pun. Di saat yang sama `showCloseButton` dan
`closeOnOverlayClick` ada di tipe + doc tapi tidak di-destructure, dan Esc
selalu memanggil `onClose`.

Perbaikannya: handler klik dipasang di lapisan backdrop itu sendiri (bukan
leluhur isi modal, jadi klik di menu yang di-portal ke body tidak ikut
menggelembung lewat React tree). `closable` **hanya** mengatur tombol silang
(modal TextEditor memakai `closable={false}` untuk menyembunyikan silang
bawaan tapi tetap harus bisa ditutup lewat Esc — jangan jadikan saklar
utama). Klik backdrop ikut `closeOnOverlayClick` yang bawaannya **`false`**
(opt-in), dan Esc punya prop sendiri `closeOnEsc` (bawaan `true`).
`showCloseButton` dibiarkan di tipe sebagai `@deprecated` no-op.

Kenapa overlay opt-in: selama backdrop "rusak", project consumer (HR/ERP)
menulis `onClose` dengan anggapan cuma dipanggil dari tombol silang/Esc
(mis. `onClose` = navigate ke halaman lain di form). Begitu backdrop
langsung menutup di ec5831a, klik area gelap bikin modal hilang tapi URL
tetap. Perbaikan bug yang mengubah perilaku bawaan yang sudah diandalkan
consumer harus opt-in. Esc sengaja dipisah karena banyak form menampilkan
hint `ESC` di header.
Esc diabaikan kalau `e.defaultPrevented` — Select memanggil
`preventDefault()` di Esc supaya Esc pertama cuma menutup menunya.

**How to apply:** jangan kembalikan cek `target === currentTarget` di
pembungkus overlay; dan prop yang didokumentasikan wajib dicek benar-benar
dibaca komponen (tipe saja tidak cukup).
