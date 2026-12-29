---
name: emit-onchange-from-handlers
description: ColorInput dulu mengirim onChange dari effect, jadi value yang dikosongkan dari luar terisi lagi #000000
metadata:
  type: project
---

ColorInput dulu memanggil `onChange` dari `useEffect` yang memantau state. Saat `value` diganti dari luar, effect sinkronisasi mengubah state, lalu effect kedua mengirim `onChange`, sehingga mengosongkan form malah mengisi `#000000`.

DatePicker punya masalah kebalikannya: `onChange(null)` saat teks belum lengkap kembali sebagai `value={null}` dan menghapus teks yang sedang diketik. `clearedByTypingRef` membedakannya dari pengosongan dari luar.

**Why:** effect tidak bisa membedakan perubahan dari pengguna dengan perubahan dari parent.

**How to apply:** kirim `onChange` dari handler. Uji komponen terkendali dengan tombol reset dari luar, bukan hanya interaksi langsung.
