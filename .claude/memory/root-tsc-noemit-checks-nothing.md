---
name: root-tsc-noemit-checks-nothing
description: npx tsc --noEmit di root (juga hook pre-commit "types") tidak memeriksa berkas apa pun; galat tipe baru ketahuan saat DTS build
metadata:
  type: project
---

`tsconfig.json` di root berisi `"files": []` dan hanya `references`. Tanpa
`-b`, `npx tsc --noEmit` (dan `-p .`) tidak mengikuti references, jadi selalu
lulus tanpa memeriksa apa pun. Hook pre-commit `types` di `lefthook.yml`
memakai perintah itu, jadi ikut lulus.

Ketahuan saat `<Text role="status">` (prop yang tidak ada di `TextProps`)
lolos commit, lalu `npm run build` gagal di tahap DTS.

**How to apply:**

- Pemeriksaan tipe yang sungguhan: `npx tsc --noEmit -p tsconfig.app.json`.
  Saat catatan ini ditulis ada 56 galat lama (mis. `src/demo/router.tsx`,
  `calendar-header.tsx`), jadi saring keluarannya ke berkas yang diubah.
- `npm run build` adalah pemeriksaan terakhir untuk kode pustaka: DTS build
  gagal kalau ada galat tipe di `src/components`, `src/lib`, `src/hooks`.
- Jalankan salah satunya sebelum commit perubahan komponen; jangan andalkan
  hook.
