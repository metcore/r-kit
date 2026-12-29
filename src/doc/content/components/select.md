---
title: Select
description: Memilih satu atau beberapa opsi dari daftar, termasuk daftar panjang dari API.
group: Form
playground: /playground/select
---

Komponen dengan permukaan prop paling luas di kit ini. Bagian di bawah
menyusunnya dari yang paling sering dipakai.

## Impor

```tsx
import { Select } from '@herca/r-kit/clients';
import type { SelectOption } from '@herca/r-kit/clients';
```

## Penggunaan Dasar

```tsx
const OPSI: SelectOption[] = [
  { value: 'tahunan', label: 'Cuti tahunan' },
  { value: 'sakit', label: 'Cuti sakit' },
];

<Select label="Jenis cuti" options={OPSI} />;
```

## Pilih Banyak

```tsx
<Select multiple options={OPSI} value={terpilih} onChange={setTerpilih} />
```

## Pencarian & Hapus Pilihan

```tsx
<Select isSearchable isClearable options={OPSI} />
```

## Opsi Berkelompok

Selain larik opsi, `options` juga menerima larik kelompok:

```tsx
<Select
  options={[
    {
      label: 'Cuti',
      options: [
        { value: 'tahunan', label: 'Cuti tahunan' },
        { value: 'sakit', label: 'Cuti sakit' },
      ],
    },
    {
      label: 'Izin',
      options: [{ value: 'dinas', label: 'Perjalanan dinas' }],
    },
  ]}
/>
```

## Ukuran & Ikon Awalan

`size` mengatur tinggi kontrol, ukuran teks, **dan ukuran ikon awalan**
sekaligus — tidak ada prop terpisah untuk ikonnya:

| `size` | Tinggi minimum | Teks | Ikon |
| --- | --- | --- | --- |
| `sm` | 32px | `t3` | 16px |
| `md` | 36px | `t2` | 18px |
| `lg` | 40px | `t1` | 20px |

```tsx
<Select size="sm" icon="user" options={OPSI} />
<Select size="lg" icon="user" options={OPSI} />
```

## Opsi dengan Keterangan & Ikon

```tsx
const OPSI: SelectOption[] = [
  {
    value: 'tahunan',
    label: 'Cuti tahunan',
    description: 'Memotong kuota 12 hari per tahun',
    icon: 'calendar',
  },
];
```

`icon` diisi nama ikon (lihat `iconNames` di [Icon](/docs/icon)).

## Teks Panjang

Lebar menu mengikuti isinya, paling lebar selebar kontrol atau 320px (mana
yang lebih besar), dan tidak melewati tepi kanan layar. Label, keterangan,
judul kelompok, chip pilihan, dan teks tombol Create yang tidak muat dipotong
"..." dalam satu baris. Teks lengkapnya muncul saat kursor diarahkan ke sana.

Isi dari `renderOption`, `renderValue`, dan `renderOptions` tidak dipotong
otomatis. Tambahkan `min-w-0` dan `truncate` sendiri bila teksnya bisa
panjang.

Di dalam `InputGroup`, `Select` di luar `InputGroupControl` paling lebar
setengah grup supaya isian di sebelahnya tetap terlihat. Batas ini tidak
berlaku bila `className` diisi.

## Opsi Nonaktif

Opsi dengan `disabled: true` tetap tampil, tetapi tidak bisa dipilih lewat
klik maupun keyboard. Navigasi panah melompatinya.

```tsx
const OPSI: SelectOption[] = [
  { value: 'tahunan', label: 'Cuti tahunan' },
  { value: 'besar', label: 'Cuti besar', disabled: true },
];
```

Opsi nonaktif selalu tampil abu-abu tipis, apa pun `color` Select-nya.
Berlaku juga untuk `AsyncSelect`.

## Warna Opsi

`color` mengatur warna opsi yang disorot dan terpilih di daftar.
Bawaannya `primary`.

```tsx
<Select color="success" options={OPSI} />
<Select color="purple" options={OPSI} />
```

## Tampilan Opsi Kustom

```tsx
<Select
  options={OPSI}
  renderOption={(opsi, { selected }) => (
    <div className={selected ? 'font-semibold' : undefined}>
      {opsi.label}
    </div>
  )}
/>
```

## Daftar Panjang dari API

Untuk daftar yang dimuat bertahap, `onLoadMore` dipanggil saat gulir
mendekati ujung:

```tsx
<Select
  options={opsi}
  isLoadingMore={sedangMemuat}
  onLoadMore={muatBerikutnya}
  treshold={200}
/>
```

Kata pencarian hanya berlaku selama menu terbuka. Begitu menu tertutup
(memilih opsi, Esc, klik di luar, klik kontrol lagi, atau
`isSelectOpen={false}`), kolom cari dikosongkan dan `onSearch('')`
dipanggil. Pemuat opsi di luar, termasuk `AsyncSelect`, ikut kembali ke
daftar awal, jadi menu yang dibuka lagi tidak kosong karena kata lama.

## Props

| Prop | Tipe | Bawaan | Keterangan |
| --- | --- | --- | --- |
| `options` | `SelectOption[] \| SelectGroup[]` | — | Daftar opsi atau kelompok |
| `value` | opsi, larik opsi, atau nilai mentah | — | Pilihan saat ini |
| `onChange` | `(value) => void` | — | Dipanggil saat pilihan berubah |
| `multiple` | `boolean` | `false` | Mengizinkan lebih dari satu pilihan |
| `color` | `BaseColor` | `primary` | Warna opsi yang disorot dan terpilih |
| `isSearchable` | `boolean` | `false` | Menampilkan kolom pencarian |
| `isClearable` | `boolean` | `false` | Menampilkan tombol hapus pilihan |
| `creatable` | `boolean` | `false` | Menampilkan tombol Create saat pencarian tidak menemukan opsi |
| `onCreate` | `(search: string) => void` | — | Dipanggil dari tombol Create, atau Enter di kolom cari saat tidak ada opsi. Selama masih ada opsi, Enter memilih opsi yang di-highlight |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Tinggi kontrol, ukuran teks, dan ukuran ikon awalan |
| `icon` | `IconName` | — | Ikon awalan di kiri kontrol; ukurannya mengikuti `size` |
| `placeholder` | `string` | — | Teks saat belum ada pilihan |
| `searchPlaceholder` | `string` | — | Teks pada kolom pencarian |
| `label` | `string` | — | Teks di atas isian |
| `hint` | `string` | — | Keterangan di bawah isian |
| `description` | `string` | — | Keterangan di bawah label |
| `errorMessages` | `string \| string[]` | — | Mengaktifkan keadaan salah |
| `required` | `boolean` | `false` | Menandai wajib diisi |
| `disabled` | `boolean` | `false` | Menonaktifkan |
| `renderOption` | `(option, state) => ReactNode` | — | Mengganti tampilan tiap opsi |
| `renderValue` | `(option) => ReactNode` | — | Mengganti tampilan nilai terpilih |
| `onLoadMore` | `() => void` | — | Dipanggil saat gulir mendekati ujung |
| `isLoadingMore` | `boolean` | `false` | Menandai sedang memuat tambahan |
| `treshold` | `number` | — | Jarak piksel pemicu `onLoadMore` |
| `getOptionByValue` | `(value) => SelectOption` | — | Mencari opsi dari nilai mentah |
| `onSearch` | `(search: string) => void` | — | Dipanggil saat kolom cari diketik, dan dengan `''` saat menu tertutup setelah ada kata pencarian |
| `searchValue` | `string` | — | Mengendalikan isi kolom cari dari luar |
| `portalContainer` | `HTMLElement \| null` | — | Elemen tempat menu dropdown di-portal, lihat Portal Menu |
| `language` | `'en' \| 'id'` | — | Bahasa teks statis bawaan; prop label spesifik tetap menang |
| `aria-label` | `string` | — | Nama kontrol bila tidak ada `label` |
| `aria-labelledby` | `string` | — | Id elemen yang menjadi nama kontrol, menggantikan `label` |

## Portal Menu

Menu dropdown di-portal, bukan dirender di tempat — biar gak kepotong
`overflow` container di sekitarnya. Secara default `Select` mencari
ancestor terdekat `[data-slot="sheet-content"]`/`[role="dialog"]`
(`Sheet`, `Modal`) dan portal ke situ; kalau gak ketemu, portal ke
`document.body` seperti biasa.

Ini penting kalau `Select` dipakai di dalam `Sheet`/`Modal`: keduanya
mengunci fokus ke dalam kontennya sendiri, jadi menu yang ke-portal ke
`document.body` gak akan pernah bisa dapet fokus (input pencarian gak
bisa diketik). Set `portalContainer` manual cuma perlu kalau punya
wrapper modal/dialog sendiri di luar `Sheet`/`Modal` bawaan kit ini.

## Catatan

Lima prop berikut **sudah usang**:

| Usang | Gunakan |
| --- | --- |
| `isMulti` | `multiple` |
| `isDisabled` | `disabled` |
| `trigger` | — |
| `triggerClassName` | — |
| `searchQuery` | `searchValue` |

Nilai `value` boleh berupa objek opsi utuh maupun nilai mentahnya saja.
Bila memakai nilai mentah, sediakan `getOptionByValue` agar komponen tahu
label mana yang harus ditampilkan.
