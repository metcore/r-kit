---
name: popover-sits-below-select-menu
description: Panel Popover dengan z-index 99999 menutupi menu Select (9999) yang dibuka dari dalamnya
metadata:
  type: project
---

Menu `Select` di-portal ke body dengan `zIndex: 9999`. Panel Popover sempat memakai `z-99999` seperti Dropdown, sehingga menu Select di dalamnya terbuka tetapi tertutup panel dan opsinya tidak bisa diklik.

Urutan lapisan: Modal 999 < pratinjau lampiran 1000 < toast 1001 < Popover 9998 < menu Select 9999 < Dropdown, kalender DatePicker, Tooltip 99999.

**Why:** semua lapisan ini saling di-portal, jadi urutannya murni soal angka z-index. Tooltip dulu `z-50` dan tenggelam di bawah Modal karena sebab yang sama.

**How to apply:** komponen melayang baru dicek di dalam Modal dan dengan Select di dalamnya, memakai `document.elementFromPoint`; keberadaan elemen di DOM tidak membuktikan ia terlihat.
