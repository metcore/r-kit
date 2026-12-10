# Dokumentasi

Komponen **TimePicker** adalah input pemilih waktu dengan tampilan roller (jam / menit / detik / AM-PM)
yang muncul di dalam dropdown. Struktur field-nya memakai `InputGroup` supaya label, hint, tooltip,
dan error konsisten dengan komponen form lainnya.

Fitur utama:

- kolom roller yang bisa dipilih: jam, menit, detik, AM/PM
- roller berputar tanpa henti (infinite) — lewati 23 balik ke 00, lewati 00 mundur ke 23, begitu juga menit/detik
- format 12 jam atau 24 jam
- pola **draft → apply**: perubahan roller baru tersimpan setelah tombol konfirmasi ditekan
- tombol **Batalkan** untuk menutup dropdown tanpa menyimpan perubahan roller
- label tombol bisa diganti (`cancelLabel`, `confirmLabel`) untuk kebutuhan dua bahasa
- dropdown dirender lewat Portal dari Radix, jadi tidak terpotong `overflow: hidden`

---

## Import

```tsx
import { TimePicker } from '@herca/r-kit';
```

---

## Basic Usage

```tsx
<TimePicker label="Jam Mulai" onChange={(value) => console.log(value)} />
```

Nilai yang dikirim ke `onChange` berupa string hasil gabungan kolom yang aktif,
misalnya `"09:30"`, `"09:30:15"`, atau `"09:30 AM"`.

---

## Kolom yang Ditampilkan

Setiap kolom bisa dinyalakan/dimatikan sendiri-sendiri.

```tsx
<TimePicker label="Jam & Menit" />
<TimePicker label="Dengan Detik" showSeconds />
<TimePicker label="Hanya Jam" showMinutes={false} />
```

| Prop          | Default | Kolom          |
| ------------- | ------- | -------------- |
| `showHours`   | `true`  | jam            |
| `showMinutes` | `true`  | menit          |
| `showSeconds` | `false` | detik          |
| `showAmPm`    | `false` | AM/PM          |

---

## Kelipatan Menit

`minuteStep` mengatur jarak antar pilihan menit. `minuteStep={30}` → hanya `00` dan `30`.

```tsx
<TimePicker label="Jam Rapat" minuteStep={30} />
```

Menit dari `value` / `defaultValue` / `initialPosition` yang tidak pas dengan
kelipatannya dibulatkan ke bawah (`"10:15"` → `10:00`). Kalau pilihannya kurang
dari 5, roller menit tidak berputar tanpa henti.

---

## Format 12 Jam

`use12Hour` mengubah kolom jam menjadi 1–12. Pasangkan dengan `showAmPm` supaya
penanda AM/PM ikut tampil dan masuk ke nilai hasil.

```tsx
<TimePicker label="Jam Rapat" use12Hour showAmPm initialPosition="5:30" />
```

---

## Nilai Awal

Ada dua prop yang berbeda peran:

- `defaultValue` — nilai yang **sudah terpilih**, langsung tampil di input.
- `initialPosition` — posisi awal roller **tanpa** mengisi input; dipakai supaya
  dropdown tidak selalu membuka di `00:00`.

```tsx
<TimePicker label="Sudah Terisi" defaultValue="08:15" />
<TimePicker label="Posisi Awal Roller" initialPosition="08:15" />
```

---

## Label Tombol (Dua Bahasa)

Tombol di footer dropdown bisa diganti teksnya. Berguna kalau aplikasimu memakai
i18n dan perlu menampilkan bahasa selain default Indonesia.

```tsx
<TimePicker
  label="Start time"
  cancelLabel="Cancel"
  confirmLabel="Apply"
  placeholder="Select time"
/>
```

Tombol kiri **adalah** tombol batal — menutup dropdown tanpa memanggil
`onChange`/`onApply`, roller kembali ke nilai tersimpan begitu dibuka lagi.
Klik di luar dropdown atau tekan `Escape` punya efek yang sama.

| Prop           | Default       |
| -------------- | ------------- |
| `cancelLabel`  | `'Batalkan'`  |
| `confirmLabel` | `'Terapkan'`  |
| `placeholder`  | `'Pilih waktu'` |

---

## Portal

Dropdown dirender lewat `DropdownContent`, yang di dalamnya memakai
`DropdownMenu.Portal` dari Radix. Isinya jadi dipasang di luar hierarki DOM
TimePicker, sehingga tidak terpotong ancestor yang punya `overflow: hidden`.

---

## State Field

```tsx
<TimePicker label="Jam" required />
<TimePicker label="Jam" hint="Format 24 jam" />
<TimePicker label="Jam" tooltip="Jam operasional kantor" />
<TimePicker label="Jam" errorMessages="Jam wajib diisi" />
<TimePicker label="Jam" disabled />
```

---

## Ukuran

```tsx
<TimePicker label="Small" size="sm" />
<TimePicker label="Medium" size="md" />
<TimePicker label="Large" size="lg" />
```

---

## Props

### TimePickerProps

| Prop              | Type                     | Default          | Description                                                       |
| ----------------- | ------------------------ | ---------------- | ----------------------------------------------------------------- |
| showHours         | boolean                  | true             | Tampilkan kolom jam                                               |
| showMinutes       | boolean                  | true             | Tampilkan kolom menit                                             |
| showSeconds       | boolean                  | false            | Tampilkan kolom detik                                             |
| showAmPm          | boolean                  | false            | Tampilkan kolom AM/PM                                             |
| minuteStep        | number                   | 1                | Jarak antar pilihan menit (`30` → 00 dan 30); nilai tak pas dibulatkan ke bawah |
| use12Hour         | boolean                  | false            | Pakai format 12 jam pada kolom jam                                |
| defaultValue      | string                   | –                | Nilai awal yang langsung tampil di input                          |
| initialPosition   | string                   | –                | Posisi awal roller tanpa mengisi input                            |
| onChange          | (val: string) => void    | –                | Dipanggil saat pilihan disimpan                                   |
| onApply           | (val: string) => void    | –                | Sama dengan `onChange`, dipanggil setelahnya                      |
| placeholder       | string                   | 'Pilih waktu'    | Placeholder input                                                 |
| cancelLabel       | string                   | 'Batalkan'       | Label tombol batal (menutup tanpa menyimpan)                      |
| confirmLabel      | string                   | 'Terapkan'       | Label tombol simpan                                               |
| label             | string                   | –                | Label field                                                       |
| hint              | string                   | –                | Teks bantuan di bawah field                                       |
| tooltip           | string                   | –                | Tooltip di samping label                                          |
| errorMessages     | string                   | –                | Pesan error                                                       |
| required          | boolean                  | false            | Tandai field wajib isi                                            |
| disabled          | boolean                  | false            | Nonaktifkan field                                                 |
| size              | sm \| md \| lg           | –                | Ukuran field                                                      |

---

## Notes

- Perubahan roller bersifat draft; `onChange` dan `onApply` baru terpanggil setelah tombol konfirmasi ditekan.
- Menutup dropdown tanpa konfirmasi tidak mengubah nilai — draft di-reset ke nilai tersimpan saat dropdown dibuka lagi.
- Prop `value` ada di tipe tapi belum dipakai; komponen ini masih uncontrolled, pakai `defaultValue`.

---
