---
title: DatePicker
description: Memilih satu tanggal atau rentang tanggal lewat kalender.
group: Form
playground: /playground/date-picker
---

## Impor

```tsx
import { DatePicker } from '@herca/r-kit/clients';
```

## Penggunaan Dasar

```tsx
const [tanggal, setTanggal] = useState<Date | null>(null);

<DatePicker label="Tanggal mulai" value={tanggal} onChange={setTanggal} />;
```

## Rentang Tanggal

Mode rentang memakai prop yang berbeda — `rangeValue` dan
`onRangeChange`, bukan `value` dan `onChange`:

```tsx
import type { DateRange } from '@herca/r-kit/clients';

const [rentang, setRentang] = useState<DateRange>({ start: null, end: null });

<DatePicker
  mode="range"
  rangeValue={rentang}
  onRangeChange={setRentang}
/>;
```

Tata letak panel mengikuti lebar layar:

| Lebar layar | Kalender | Pintasan rentang |
| --- | --- | --- |
| `< 768px` | Satu | Satu baris di atas kalender, digeser ke samping |
| `768px` – `1023px` | Satu (dua kalau `showController={false}`) | Kolom di kiri |
| `≥ 1024px` | Dua berdampingan | Kolom di kiri |

Dengan satu kalender, rentang lintas bulan tetap bisa dipilih: ketuk tanggal
mulai, pindah bulan, lalu ketuk tanggal akhir. `endDateCalendarProps` tidak
terpakai selama kalender kedua tidak tampil.

## Membatasi Tanggal

```tsx
<DatePicker minDate={new Date()} maxDate={new Date(2026, 11, 31)} />
```

## Format Tampilan

```tsx
<DatePicker format="DD/MM/YYYY" />
```

Format yang tersedia: `DD-MM-YYYY` (bawaan), `DD/MM/YYYY`, `DD MMM YYYY`,
`DD MMMM YYYY`, `dddd, DD MMMM YYYY`, `YYYY-MM-DD`, `MM/DD/YYYY`, dan varian
berjam (`... HH:mm:ss`).

`dddd, DD MMMM YYYY` menampilkan nama hari, misalnya `Sabtu, 20 Desember 2025`
(`language="id"`) atau `Saturday, 20 December 2025` (`language="en"`; juga
bawaan bila `language` tidak diisi). Nama hari dan bulan mengikuti `language`.
Nilai `onChange` tetap `Date`.

```tsx
<DatePicker language="id" format="dddd, DD MMMM YYYY" />
```

Saat diketik manual, nama hari boleh ditulis atau tidak (`20 Desember 2025`
juga diterima) dan isinya diabaikan, karena hari sudah ditentukan tanggalnya.
Begitu isian ditinggalkan, teks dirapikan lagi ke format lengkap dengan nama
hari.

## Keadaan Salah

`errorMessages` memerahkan garis tepi isian sekaligus mencetak pesannya di
bawah, sama seperti `Input`:

```tsx
<DatePicker
  label="Tanggal mulai"
  value={tanggal}
  onChange={setTanggal}
  errorMessages="Tanggal mulai wajib diisi"
/>
```

## Dikunci

`disabled` mengunci picker untuk mode `single` maupun `range`: kalender tidak
bisa dibuka lewat klik, ikon, atau keyboard, dan tombol hapus `isClearable`
disembunyikan. Trigger kustom (`trigger`) ikut terkunci.

```tsx
<DatePicker
  label="Tanggal mulai"
  value={tanggal}
  onChange={setTanggal}
  disabled={!bolehUbah}
/>
```

## Props

| Prop | Tipe | Bawaan | Keterangan |
| --- | --- | --- | --- |
| `mode` | `single \| range` | `single` | Satu tanggal atau rentang |
| `value` | `Date \| null` | — | Nilai untuk mode `single` |
| `onChange` | `(date: Date \| null) => void` | — | Dipanggil pada mode `single` |
| `rangeValue` | `DateRange` | — | Nilai untuk mode `range` |
| `onRangeChange` | `(range: DateRange) => void` | — | Dipanggil pada mode `range` |
| `format` | `DateFormat` | — | Format tampilan tanggal |
| `minDate` | `Date` | — | Tanggal paling awal yang bisa dipilih |
| `maxDate` | `Date` | — | Tanggal paling akhir yang bisa dipilih |
| `isClearable` | `boolean` | `false` | Menampilkan tombol hapus pilihan |
| `disabled` | `boolean` | `false` | Mengunci picker: kalender tidak bisa dibuka dan tombol hapus disembunyikan |
| `open` | `boolean` | — | Mengendalikan buka tutup panel |
| `onOpenChange` | `(open: boolean) => void` | — | Dipanggil saat panel dibuka atau ditutup |
| `align` | `start \| center \| end` | — | Perataan panel terhadap isian |
| `size` | `sm \| md \| lg` | `md` | Ukuran isian |
| `placeholder` | `string` | — | Teks saat belum ada pilihan |
| `label`, `hint`, `description` | `string` | — | Prop form baku |
| `errorMessages` | `string \| string[]` | — | Memerahkan garis tepi isian dan mencetak pesannya |
| `calendarProps` | `CalendarOverrideProps` | — | Meneruskan prop ke kalender di dalamnya |
| `autoWidth` | `boolean` | — | Lebar mengikuti isi |
| `showController` | `boolean` | — | Menampilkan tombol navigasi bulan |
| `resetLabel`, `cancelLabel`, `confirmLabel` | `string` | `Reset` / `Cancel` / `Apply` | Teks tombol panel |
| `startDatePlaceholder`, `endDatePlaceholder` | `string` | `Start Date` / `End Date` | Placeholder isian mode `range` |
| `shortcutLabels` | `Partial<Record<DatePickerShortcut, string>>` | `Last Week`, `Last 7 Days`, dst. | Teks pintasan rentang mode `range` (`lastWeek`, `last7Days`, `last30Days`, `currentMonth`, `lastYear`) |
| `language` | `'en' \| 'id'` | — | Bahasa teks statis bawaan; prop label spesifik tetap menang |

## Catatan

Tanggal format angka bisa diketik dengan atau tanpa pemisah: `15-01-2025`
dan `15012025` menghasilkan nilai yang sama. Selama tanggal yang diketik
belum lengkap, `onChange` menerima `null` tetapi teksnya tidak hilang.

Teks pintasan rentang ("Last 7 Days" dan kawan-kawan) diganti lewat
`shortcutLabels`. Kunci yang tidak diisi tetap memakai teks bawaan.

```tsx
<DatePicker
  mode="range"
  shortcutLabels={{ last7Days: '7 hari terakhir', lastYear: 'Tahun lalu' }}
/>
```

Memakai `value` pada mode `range` — atau sebaliknya — membuat pilihan
tidak pernah tampil. Pastikan pasangan propnya sesuai modenya.

Kalender selalu tampil di atas `Modal` — termasuk overlay gelapnya — jadi
`DatePicker` aman dipasang di form di dalam modal.
