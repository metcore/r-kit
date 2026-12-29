---
name: sticky-column-needs-visible-table
description: Table punya overflow-hidden bawaan yang mematikan position sticky; baris detail juga menggeser even:
metadata:
  type: project
---

`tableVariants` memasang `overflow-hidden` di `<table>`, sehingga tabel menjadi wadah gulirnya sendiri dan `position: sticky` pada sel tidak berefek. ApiTable memasang `overflow-visible!` hanya bila ada kolom `sticky`.

Sel terkunci memakai `bg-inherit` supaya mengikuti warna baris (striped, hover, `rowOptions`), jadi barisnya wajib punya latar pekat. Baris detail menambah `<tr>`, yang menggeser hitungan `even:`, jadi striping dipasang per indeks bila `renderExpandedRow` dipakai.

**Why:** sticky gagal tanpa galat apa pun; posisinya hanya salah saat digeser.

**How to apply:** uji kolom terkunci dengan `scrollLeft` lebih dari 0 dan lihat tangkapan layarnya, termasuk isi baris detail.
