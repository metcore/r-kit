---
name: modal-mounted-open-ignores-esc
description: Modal yang dirender dengan isOpen=true sejak awal tidak bisa ditutup Esc karena efek keydown jalan sekali saat ref masih null
metadata:
  type: project
---

Modal mengembalikan `null` di render pertama (state `mounted` baru `true`
setelah efek mount, supaya aman di SSR). Efek yang memasang listener
keydown (Esc + focus trap) dulu bergantung pada `[isVisible, onClose,
closeOnEsc]` dan keluar lebih awal kalau `modalRef.current` null. Untuk
modal yang `isOpen`-nya sudah `true` saat mount, `isVisible` juga sudah
`true` dari awal, jadi efek itu jalan sekali di render pertama (ref null,
keluar), lalu tidak pernah jalan lagi karena dependensinya tidak berubah.
Pola ini sering muncul di consumer yang merender modal bersyarat:
`{show && <Modal isOpen ...>}`.

Perbaikan: `mounted` masuk dependensi dan ikut dicek di guard.

**Pelajaran umum:** efek yang membaca ref dari elemen yang baru dirender
setelah state lain berubah wajib memasukkan state itu ke dependensi. Uji
komponen overlay dengan dua cara: dibuka lewat toggle, dan di-mount
langsung dalam keadaan terbuka.
