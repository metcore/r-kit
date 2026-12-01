---
name: dropdown-item-aschild-drops-props
description: Cabang asChild DropdownItem (30057bb, 1.0.20–1.0.22) memecah consumer dan sudah DICABUT; DropdownItem kembali selalu dibungkus BaseButton seperti 1.0.19. Jangan hidupkan lagi tanpa rilis minor + catatan migrasi
metadata:
  type: project
---

Commit 30057bb membuat `DropdownItem asChild` merender child pemanggil
langsung sebagai item (tanpa BaseButton). Di 1.0.20–1.0.22 ini memecah
consumer yang sudah lama memakai `asChild` sebagai no-op:
- cabang asChild cuma meneruskan 4 prop → `onClick` hilang (Log Out ERP,
  navbar HERCA_HR mati); tsc/lint/Jest consumer tidak menangkapnya;
- pola `*:p-0` di DropdownContent (buat hapus padding pembungkus) jadi
  menghapus padding Link/button anak, karena pembungkus dan anak kini
  satu elemen;
- anak berupa komponen yang tidak meneruskan prop/ref (`Can`, modal)
  bikin navigasi panah Radix error `reading 'focus'`.

Keputusan user (2026-12-01): kembalikan ke perilaku 1.0.19 — item selalu
dibungkus BaseButton, `asChild` diabaikan (cuma dibuang supaya tidak jadi
atribut DOM). `onSelect`/`textValue` tetap diteruskan ke Radix Item.

**Why:** perubahan render yang "lebih benar" tetap breaking kalau
consumer sudah bergantung pada perilaku lama, dan bentuk breaking-nya
diam-diam (tidak ada error compile).

**How to apply:** jangan hidupkan lagi `asChild` di DropdownItem di rilis
patch. Kalau perlu, rilis minor dengan catatan migrasi (`*:p-0`, anak
wajib forward prop + ref, onClick di item). Umumnya: cabang render baru
wajib meneruskan `...rest`, dan uji dengan `onClick` + `data-testid`.
