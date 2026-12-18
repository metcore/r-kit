---
name: button-inside-input-box-overflows
description: Button di dalam kotak Input membawa tinggi tetap (h-9) yang lebih besar dari ruang di dalam border, jadi meluber dan ikonnya tidak sejajar dengan teks
metadata:
  type: project
---

Tombol clear `Input` dulu memakai `Button` apa adanya. Ukuran bawaan `md`
pada Button memberi `h-9` (36px), sedangkan kotak Input `h-9` punya border
1px atas-bawah, jadi ruang dalamnya cuma 34px. Karena tingginya eksplisit,
`items-stretch` di wrapper tidak mengecilkannya: tombol menempel di atas dan
meluber 2px ke bawah (terpotong `overflow-hidden`). Gejalanya: teks angka
tampak lebih tinggi dari ikon clear. Di ukuran `sm` melesetnya lebih besar,
di `lg` malah terbalik (tombol lebih pendek dari ruang).

**Why:** `Button` tidak tahu ia dipakai sebagai addon di dalam field;
tingginya ikut `size` Button sendiri, bukan ukuran Input.

**How to apply:** tombol/ikon yang ditaruh di dalam kotak field harus
`h-auto! self-stretch` (plus `shrink-0`) supaya tingginya ikut ruang
kotak. Jangan menebus dengan `mt-*`/`-mb-*`, karena selisihnya beda per
ukuran Input.

Di putaran yang sama, padding kanan `<input>` diubah dari `pr-0` tetap
menjadi `pr-0` hanya saat tombol clear tampil (atau `autoWidth`), selain
itu `pr-2` sama dengan `pl-2`. Lihat [[input-clearable-must-track-hasvalue]].
