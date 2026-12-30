---
name: dev-dependencies-get-bundled-into-dist
description: Pustaka yang diimpor kode di src/components|lib|hooks wajib ada di dependencies/peerDependencies; kalau di devDependencies atau tidak terdaftar, tsup menanamkannya ke dist
metadata:
  type: project
---

tsup hanya meng-external-kan `dependencies` dan `peerDependencies`. Sampai
1.0.35, `shiki` dan `prettier` ada di `devDependencies`, `@tiptap/core` dan
`prosemirror-*` tidak terdaftar, dan `useTableQuery` mengimpor
`react-router-dom` (devDependency untuk situs docs). Semuanya ikut tertanam:
`dist/index.js` 10,3 MB (9,35 MB di antaranya Shiki dengan 252 grammar) dan
`dist/clients.js` 2,5 MB, dimuat oleh hampir semua halaman aplikasi pemakai.

**Why:** tidak ada yang gagal saat build atau test; ukurannya baru ketahuan
dari bundle aplikasi pemakai.

**How to apply:**

- Impor pustaka baru dari kode pustaka (bukan `src/doc`, `src/playground`,
  `src/landing`) berarti menambahkannya ke `dependencies`. Sesudah
  `npm run build`, `grep -rc "^// node_modules/" dist` harus 0 di semua file.
- Kode pustaka tidak boleh mengimpor `react-router-dom` atau `next`; pemakai
  bisa memakai router mana pun.
- ProseMirror diimpor lewat `@tiptap/pm/...`, bukan `prosemirror-*`, supaya
  pemakai tidak mendapat dua salinan `prosemirror-model`.
- `CodeBlock` memakai `shiki/core` dengan daftar bahasa eksplisit di
  `src/lib/codeHighlighter.ts`; jangan kembali ke `createHighlighter` dari
  `shiki`.
- `tsup.config.ts` menjalankan beberapa build ke `dist` yang sama (ESM
  dipecah per komponen, CJS satu file per entry). Nama chunk kedua build
  ESM sengaja dibedakan (`server-*`, `client-*`) supaya tidak saling
  menimpa. `dist/clients.js` sengaja tidak diberi banner `'use client'`:
  server component pemakai yang memanggil fungsi biasa dari `clients`
  akan rusak, jadi itu perubahan tersendiri, bukan bagian dari rilis patch.
- `package.json` menyatakan `sideEffects: ["*.css"]`: modul di `src/` tidak
  boleh mengandalkan efek samping saat diimpor (registrasi global dsb.).
