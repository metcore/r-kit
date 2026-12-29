---
name: overlay-escape-needs-capture
description: Pratinjau lampiran memasang keydown di window fase capture supaya Esc tidak ikut menutup Modal di bawahnya
metadata:
  type: project
---

Modal mendengarkan `keydown` di `document`. Pratinjau lampiran yang tampil di atasnya dulu tidak menangani Esc, jadi Esc menutup Modal sementara pratinjaunya tetap terbuka. Sekarang pratinjau mendengarkan di `window` fase capture dan memanggil `stopPropagation`.

Fokus dikelola `src/components/modal/focus.ts`. `restoreFocus` hanya bekerja bila fokus sedang di `body`, supaya tidak merebut fokus yang sudah pindah.

**Why:** urutan listener bubble mengikuti urutan pemasangan, bukan urutan tumpukan di layar.

**How to apply:** overlay baru yang bisa muncul di atas Modal harus diuji dengan Esc dua kali: yang pertama hanya menutup overlay teratas.
