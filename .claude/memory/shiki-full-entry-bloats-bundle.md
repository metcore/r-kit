---
name: shiki-full-entry-bloats-bundle
description: Impor dari 'shiki' membawa semua bahasa dan tema ke dist/index.js; CodeBlock wajib lewat shiki/core dengan daftar bahasa eksplisit
metadata:
  type: project
---

`createHighlighter` dari `'shiki'` memuat bahasa lewat `import()` dinamis,
tetapi build kit ini memakai `splitting: false`, jadi seluruh 253 berkas
bahasa, 65 tema, dan mesin wasm digabung ke satu berkas. `dist/index.js`
sempat 10,5 MB padahal CodeBlock hanya mendukung 9 bahasa; daftar `langs` saat
dipanggil tidak mengurangi apa pun.

**Why:** semua consumer yang mengimpor apa pun dari `@herca/r-kit` ikut
memproses berkas itu. Dengan `shiki/core`, mesin regex JavaScript, dan impor
per bahasa, ukurannya sekitar 1,95 MB dan hasil highlight-nya sama.

**How to apply:** menambah bahasa CodeBlock berarti tiga tempat: impor di
`src/lib/codeHighlighter.ts`, tipe `lang` di `code-block.tsx`, dan daftar di
`code-block.md`. Hal yang sama berlaku untuk library lain yang mengandalkan
`import()` dinamis: cek ukuran `dist/index.js` dan `dist/clients.js` setelah
menambah dependensi.

**Sesudah digabung dengan [[dev-dependencies-get-bundled-into-dist]]:** dua
hal di atas sudah berubah. `shiki` sekarang ada di `dependencies` sehingga
external dan tidak tertanam di `dist` sama sekali, dan build ESM memakai
`splitting: true` (hanya CJS yang satu berkas). Impor di `codeHighlighter.ts`
sengaja dinamis (`import()`), supaya grammar baru dimuat saat CodeBlock
dipakai, bukan ikut ke chunk utama aplikasi pemakai. Yang tetap berlaku:
jangan impor dari `'shiki'` langsung, dan daftar bahasanya harus eksplisit.
