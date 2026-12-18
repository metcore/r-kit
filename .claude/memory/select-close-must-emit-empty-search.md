---
name: select-close-must-emit-empty-search
description: Select dulu mengosongkan kata pencarian internal saat menu tertutup tanpa memanggil onSearch(''), sehingga AsyncSelect tetap memuat dengan kata lama dan daftar kosong saat dibuka lagi
metadata:
  type: project
---

`Select` menyimpan kata pencarian di state sendiri (`searchTerm`) dan
mengosongkannya di beberapa jalur tutup (pilih opsi, Esc, klik di luar),
tetapi `onSearch`/`onSearchOptions` hanya dipanggil dari `onChange` kolom
cari. Consumer yang memegang salinan kata itu, yaitu `AsyncSelect` lewat
`useAsyncOptions` (`setSearch`), tetap menyimpan kata lama. Gejalanya: ketik
"asd" sampai kosong, tutup menu, buka lagi, kolom cari kosong tetapi daftar
opsi ikut kosong. Dua jalur tutup lain (klik kontrol lagi,
`isSelectOpen={false}`) malah tidak mengosongkan `searchTerm` sama sekali.

**Why:** pengosongan kata pencarian tersebar di tiap handler tutup, bukan
diikat ke status `isOpen`, dan hanya mengubah state lokal tanpa memberi
kabar ke luar.

**How to apply:** pengosongan sekarang terpusat di satu effect pada
`isOpen === false` di `select.tsx`: `setSearchTerm('')` lalu
`onSearch('')`/`onSearchOptions('')` bila kata terakhir yang dikirim
(`emittedSearchRef`) belum kosong. Jalur tutup baru tidak perlu
mengosongkan sendiri. Jangan menambal di `AsyncSelect` (mis. `reset()`
saat tutup), karena consumer `Select` biasa dengan `searchValue` terkendali
juga butuh kabar yang sama. Lihat [[select-menu-portal-inside-dialog]].
