---
name: secondary-button-spinner-invisible
description: Spinner Button secondary dulu putih di atas latar putih sehingga `loading` tidak terlihat; warnanya sekarang ikut warna teks tombol
metadata:
  type: project
---

`Button` memberi `RoundedSpinner` warna hanya untuk `variant="outline"`; selain itu spinner memakai bawaannya, putih. Tombol `color="secondary"` berlatar putih (`default`, `outline`) atau transparan (`tertiary`), jadi `loading` di tombol itu menyisakan ruang kosong tanpa spinner. Ketahuan di tombol unduh modal pratinjau lampiran.

Sekarang `color="secondary"` memakai spinner `primary` (`gray` untuk `tertiary`), sama dengan warna teksnya.

**Why:** atribut `data-loading` dan `aria-busy` sudah benar, jadi pengecekan lewat DOM lulus padahal di layar tidak ada apa-apa.

**How to apply:** keadaan `loading` di tombol berlatar terang dicek lewat tangkapan layar, bukan lewat atribut. Warna tombol baru yang berlatar terang perlu warna spinner sendiri di `button.tsx`.
