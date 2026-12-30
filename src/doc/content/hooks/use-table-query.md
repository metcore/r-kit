---
title: useTableQuery
description: Menyimpan halaman, pencarian, dan urutan tabel di query string URL.
group: Hooks
playground: /playground/api-table
---

## Impor

```tsx
import { useTableQuery } from '@herca/r-kit/clients';
```

## Penggunaan

```tsx
const query = useTableQuery('pengguna');

query.setPage(2); // URL menjadi ?pengguna_page=2
query.setSearch('budi'); // ?pengguna_page=2&pengguna_search=budi
```

Argumen `tableId` menjadi awalan nama parameter, jadi beberapa tabel di
satu halaman tidak saling menimpa.

## Kembalian

| Nama | Tipe | Keterangan |
| --- | --- | --- |
| `page` | `number` | Halaman aktif, bawaan `1` |
| `pageSize` | `number` | Jumlah baris per halaman, bawaan `10` |
| `search` | `string` | Kata pencarian, bawaan `''` |
| `sortBy` | `string \| null` | Kolom pengurutan |
| `sortOrder` | `'asc' \| 'desc' \| null` | Arah pengurutan |
| `setPage`, `setPageSize`, `setSearch`, `setSortBy`, `setSortOrder` | `(nilai) => void` | Mengubah satu parameter; nilai kosong atau `null` menghapusnya dari URL |

## Catatan

Hook ini membaca dan menulis URL browser langsung (`history.replaceState`),
tidak bergantung pada router tertentu, jadi bisa dipakai di Next.js maupun
React Router. Saat dirender di server semua nilai memakai bawaannya.
