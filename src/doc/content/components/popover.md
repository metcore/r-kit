---
title: Popover
description: Panel melayang untuk konten bebas, seperti notifikasi atau saringan.
group: Navigation
playground: /playground/popover
---

Dibangun di atas Radix Popover. Pakai `Popover` untuk panel berisi konten atau
form, dan [Dropdown](/docs/dropdown) untuk daftar aksi.

## Impor

```tsx
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from '@herca/r-kit/clients';
```

## Penggunaan Dasar

```tsx
<Popover>
  <PopoverTrigger>
    <ButtonIcon icon="bell" aria-label="Notifikasi" />
  </PopoverTrigger>

  <PopoverContent align="start" className="w-72">
    <p>Pengajuan cuti disetujui</p>
    <Button size="sm">Tandai sudah dibaca</Button>
  </PopoverContent>
</Popover>
```

`PopoverTrigger` selalu memakai `asChild`, jadi isinya harus satu elemen yang
bisa menerima `ref`, misalnya `Button`.

## Terkendali dari Luar

```tsx
const [open, setOpen] = useState(false);

<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger>
    <Button variant="outline">Saring</Button>
  </PopoverTrigger>

  <PopoverContent className="flex w-72 flex-col gap-3">
    <Select label="Status" options={status} />
    <Button onClick={() => setOpen(false)}>Terapkan</Button>
  </PopoverContent>
</Popover>;
```

## Props

Seluruh komponen meneruskan prop Radix Popover. Yang paling sering dipakai:

| Prop | Komponen | Bawaan | Keterangan |
| --- | --- | --- | --- |
| `open` | `Popover` | — | Mode terkendali |
| `defaultOpen` | `Popover` | `false` | Keadaan awal mode tak terkendali |
| `onOpenChange` | `Popover` | — | Dipanggil saat panel dibuka atau ditutup |
| `side` | `PopoverContent` | `bottom` | `top`, `right`, `bottom`, `left` |
| `align` | `PopoverContent` | `center` | `start`, `center`, atau `end` |
| `sideOffset` | `PopoverContent` | `4` | Jarak dari pemicu, dalam piksel |
| `className` | `PopoverContent` | — | Kelas tambahan, misalnya lebar panel |
| `portalProps` | `PopoverContent` | — | Prop untuk portal Radix |

## Catatan

Esc dan klik di luar menutup panel, lalu fokus kembali ke pemicunya.

Di dalam `Modal`, Esc pertama hanya menutup panel. Modalnya baru tertutup pada
Esc berikutnya.
