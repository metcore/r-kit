---
title: Bahasa Teks Statis
description: Prop language untuk mengganti bahasa teks bawaan komponen ke Inggris atau Indonesia.
group: Konsep Inti
---

Banyak komponen punya teks bawaan yang tidak pernah berubah: "Today" di
Calendar, "Showing" di pagination tabel, "Uploading..." di InputFile,
tooltip toolbar TextEditor, dan sejenisnya. Tanpa pengaturan apa pun, teks
itu campuran Inggris dan Indonesia karena begitulah bawaannya sejak awal.

Isi prop `language` supaya semua teks statis komponen itu satu bahasa.

```tsx
<DatePicker mode="range" language="en" />
<TextEditor language="id" />
<InputFile language="en" />
```

`language` menerima `'en'` atau `'id'`. Tanpa `language`, teks bawaan sama
persis dengan versi sebelumnya, jadi tampilan aplikasi lama tidak berubah.

## Urutan prioritas

1. Prop label spesifik, misalnya `confirmLabel`, `shortcutLabels`,
   `dismissLabel`, `labels` di InputFile, atau `plugins.toolbarLabels` di
   TextEditor. Selalu menang.
2. Kamus bawaan sesuai `language`.
3. Teks bawaan lama, kalau `language` tidak diisi.

```tsx
// Semua teks Indonesia, kecuali tombol konfirmasi
<DatePicker language="id" confirmLabel="Pakai" />
```

## Komponen bersarang

Komponen yang merender komponen lain meneruskan `language`-nya. DatePicker
meneruskannya ke Calendar, InputFile ke daftar pratinjau, dan TextEditor ke
semua menu dan modalnya.

## Kamus untuk komponen sendiri

`getRKitMessages(language)` mengembalikan kamus yang sama (tipe
`RKitMessages`), berguna kalau komponen buatanmu ingin memakai teks yang
sama dengan r-kit.
