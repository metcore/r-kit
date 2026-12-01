---
name: toolbar-spacer-tied-to-toolbar-margin
description: Spacer -mt-30 di TextEditor mengimbangi mb-30 toolbar sticky; kalau toolbar hilang tapi spacer tetap, isi editor naik 120px ke atas kotak
metadata:
  type: project
---

Toolbar TextEditor diberi `mb-30` supaya sticky-nya berhenti 120px sebelum
ujung bawah editor. Margin itu diimbangi elemen spacer `-mt-30` tepat
sesudahnya. Kalau consumer menyembunyikan toolbar (mis. `ui.toolbarClassName:
'hidden'`), margin toolbar ikut hilang tapi spacer tidak, sehingga teks
value naik ±107px dan menabrak label.

Perbaikan: `plugins.showToolbar: false` (atau semua grup dimatikan) tidak
me-render sentinel, toolbar, dan spacer sama sekali. Spacer juga punya
`[.hidden+&]:hidden` untuk jalur class `hidden`.

**Why:** dua elemen yang saling mengimbangi tapi dirender terpisah; yang
satu bisa hilang tanpa yang lain.

**How to apply:** kalau mengubah/menyembunyikan toolbar, render atau
sembunyikan spacer bersamaan. Uji dengan mengukur `top` paragraf terhadap
kotak editor, bukan cuma lihat toolbar-nya hilang.
