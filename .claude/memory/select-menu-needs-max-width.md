---
name: select-menu-needs-max-width
description: Menu Select position fixed tanpa maxWidth melebar mengikuti teks terpanjang, dan truncate di dalamnya tidak pernah aktif
metadata:
  type: project
---

Menu Select memakai `position: fixed` tanpa `width`/`maxWidth`, jadi lebarnya
mengikuti isi. Label 1.000 huruf tanpa spasi membuat menu sekitar 10.000px.
Menambah `truncate` di opsi saja tidak cukup: tanpa batas lebar di menu, tidak
ada yang memaksa teksnya terpotong.

**Why:** batas lebar dihitung di `updateMenuPosition` (selebar pemicu atau
320px, dibatasi tepi kanan layar), dan setiap flex item dari menu sampai teks
butuh `min-w-0`. Di pemicu, chip dan keterangan memakai `line-clamp-1
break-all`, bukan `truncate`, supaya lebar minimum pemicu tidak ikut membesar
di dalam flex/tabel milik consumer.

**How to apply:** saat menambah teks baru di menu atau pemicu Select, uji
dengan label 1.000 huruf "w" tanpa spasi. Pemicu di dalam InputGroup (di luar
InputGroupControl) dibatasi separuh grup hanya kalau `className` kosong; tanpa
itu isian di sebelahnya terjepit sampai 1px. Lihat juga
[flex-min-width-blocks-overflow-scroll](flex-min-width-blocks-overflow-scroll.md).

Batas separuh lebar itu sekarang dipasang di `InputGroup` pada anak langsungnya
(`data-select-auto-width`), bukan di Select. Di dalam `InputGroupText`, persen
dihitung dari pembungkus yang lebarnya mengikuti isi, jadi "Bayar" tampil
kosong (teks 0px) dan label panjang tetap meluber. Uji Select langsung di
grup dan di dalam `InputGroupText`, masing-masing dengan label pendek dan panjang.
