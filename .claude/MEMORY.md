# Project Memory Index (r-kit)

Catatan akumulasi soal repo ini — konvensi, keputusan, hal non-obvious yang
gak kebaca langsung dari kode. Beda dari memory personal Claude yang privat
per-device: ini ikut di-commit, jadi kepakai siapa pun (device/agent lain)
yang buka repo ini. Baca file yang relevan sebelum ngerjain task yang match.

Format tiap file: frontmatter (`name`, `description`, `metadata.type`) +
isi. `metadata.type: project` = fakta/konvensi soal codebase ini.

- [Use caveman-commit](memory/use-caveman-commit.md) — semua commit message lewat skill caveman-commit, tanpa trailer Co-Authored-By/AI attribution
- [Catch bug and learn](memory/catch-bug-and-learn.md) — bug non-obvious yang kefix wajib jadi entry memory baru (root cause), bukan cuma difix diem-diem
- [.claude/ breaks typed lint](memory/dot-claude-breaks-typed-lint.md) — file js/ts di bawah .claude/ ke-lint pakai rule typed yang butuh tsconfig project, bikin pre-commit hook crash; eslint.config.ts udah exclude .claude/, jangan dihapus
- [Table cell className butuh prop responsive](memory/table-cell-classnames-need-responsive-prop.md) — className kolom `max-md:flex`/`col-span-*`/`col-start-*` di ApiTable cuma valid kalau `responsive` di-set di tabelnya juga, kalau enggak border antar-td jadi gak sejajar di bawah breakpoint md
- [Flex min-width blokir overflow scroll](memory/flex-min-width-blocks-overflow-scroll.md) — `overflow-x-auto` bisa diam-diam gak pernah aktif (layout malah tumbuh ngelewatin viewport) kalau ada ancestor flex item di antaranya yang gak punya `min-w-0`; jangan curigain wrapper overflow-nya duluan, telusuri ancestor chain-nya
- [Border outer ApiTable harus scoped md:](memory/api-table-outer-border-must-stay-md-scoped.md) — border/rounded card di wrapper luar ApiTable cuma boleh nyala di `md:` ke atas kalau `responsive` true, kalau enggak border itu numpuk sama border per-row-card di mobile
- [Scan skill sebelum lapor selesai](memory/scan-skills-before-finishing.md) — sebelum bilang kerjaan kelar, cek satu-satu semua skill yang ada relevan gak, jangan cuma andelin ingatan — user gak mau denger alasan lagi soal skill yang kelewat
- [ApiTable scroll wrapper harus unconditional](memory/api-table-scroll-must-be-unconditional.md) — `overflow-x-auto` pembungkus Table gak boleh digantung ke prop `responsive`, karena mode itu cuma ganti layout di bawah `md`, tetap bisa overflow horizontal di `md` ke atas
- [Select menu harus portal di dalam Sheet/Modal](memory/select-menu-portal-inside-dialog.md) — portal ke `document.body` bikin search input di Select gak bisa fokus kalau Select-nya di dalam Sheet/Modal, karena FocusScope Radix nolak fokus yang ke luar subtree dialog
- [Input clearAble harus ngecek hasValue](memory/input-clearable-must-track-hasvalue.md) — tombol clear di Input dulu selalu tampil biarpun isiannya kosong, gak kayak Textarea yang udah bener; sekarang Input niru pola hasValue Textarea
- [Sudut ListItem ikut radius Card](memory/list-item-corners-follow-card-radius.md) — radius dulu dipasang `rounded-t-md` di semua baris sehingga menonjol keluar lengkung Card; sekarang ikut posisi (baris pertama `rounded-t-xl`, terakhir `rounded-b-xl`), bukan diakalin `overflow-hidden` dari sisi pemakai
- [Handshake dua efek di InputFile](memory/input-file-echo-reseed-drops-uploads.md) — efek seed & efek emit `value` jalan di satu commit dan saling nimpa signature ref: bikin upload kebuang (gema) DAN bikin `onChange([])` + `id: null` waktu value datang belakangan
- [Jumlah ikon di doc di-hardcode](memory/icon-count-in-docs-must-be-bumped.md) — nambah/hapus ikon wajib bump angka ikon di `icon.md` (3 tempat) + tabel `01-introduction.md`, dan daftarin ikonnya di `icon-registry.ts`
- [Adapter value publik gampang buang field](memory/public-value-adapter-drops-fields.md) — data "ada tapi gak nampil" biasanya kepotong di adapter `value` -> internal, bukan di komponen yang me-render; nambah field di `UploadFileEntry` harus sekalian disisipkan di `toInternalValue`
- [Format byte lewat formatFileSize](memory/format-bytes-with-format-file-size.md) — jangan `/1024/1024 + toFixed(2)` lagi, 178 byte harus tampil `178 B` bukan `0.00 MB`
- [Emit onChange dari useEffect bikin loop](memory/effect-emitted-onchange-loops-render.md) — `useEffect(() => onChange?.(...), [..., onChange])` = infinite render loop buat consumer yang ngasih arrow inline/RHF; emit dari handler, dan komponen `value`+`onChange` jangan nyimpen copy state kedua yang gak ke-render
- [Jangan override z-index DropdownContent](memory/dropdown-content-z-index-override.md) — `z-*` rendah di className DropdownContent nimpa z-99999 bawaan (tailwind-merge), bikin dropdown/kalender ketutup overlay Modal
- [CSS global bocor ke editor consumer](memory/global-css-leaks-to-consumer-editors.md) — rule `.ProseMirror { height }` di text-editor.css dulu kena ke semua Tiptap di app consumer (fallback 100px, isi meluber); selector library pihak ketiga harus di-scope ke wrapper r-kit
- [Keypad desimal HP ikut locale perangkat](memory/mobile-decimal-keypad-follows-device-locale.md) — `inputMode="decimal"` di HP berbahasa Inggris cuma punya `.`; input angka format ID harus anggap `.`/`,` yang baru diketik sebagai desimal, kalau enggak desimal gak bisa diketik sama sekali
- [Test pakai node --test di tests/](memory/node-test-lives-outside-src.md) — `npm test` tanpa vitest; file test wajib di `tests/` bukan `src/` karena `tsconfig.app.json` cuma punya types `vite/client`, dan yang dites harus modul murni
- [Tiptap buang HTML di luar skema](memory/tiptap-drops-unknown-html.md) — style di td/mark/div hilang setelah mode kode; atribut yang disimpan PreserveAttributes ikut ke DOM editor, jadi jangan pernah daftarkan `on*`
- [Pembungkus gambar tersanitasi bertingkat](memory/sanitized-image-wrapper-nests-div.md) — `<div><img></div>` tanpa data-* dulu jadi DivNode lalu dibungkus lagi tiap simpan; setContent dari `value` wajib `emitUpdate: false` supaya form tidak dirty saat mount
- [Spacer toolbar TextEditor](memory/toolbar-spacer-tied-to-toolbar-margin.md) — `-mt-30` mengimbangi `mb-30` toolbar; toolbar disembunyikan tanpa spacer = isi editor naik 120px
- [DropdownItem asChild dicabut](memory/dropdown-item-aschild-drops-props.md) — cabang `asChild` (1.0.20–1.0.22) memecah consumer (onClick hilang, `*:p-0`, ref); kembali ke perilaku 1.0.19, jangan dihidupkan lagi di rilis patch
- [Mode InputFile menyaring uploadConfig](memory/input-file-mode-gates-upload-config.md) — InputFile typed membuang uploadConfig kalau mode bukan `uploadFile`; komponen internal pakai InputFileRaw; `accept` dicek di processFiles
- [Backdrop Modal menelan klik overlay](memory/modal-backdrop-swallows-overlay-click.md) — klik area gelap dulu tidak pernah menutup modal; tombol silang ikut `closable` saja (dipakai modal TextEditor); klik area gelap opt-in lewat `closeOnOverlayClick` (bawaan false, consumer mengandalkan perilaku lama); Esc lewat `closeOnEsc` dan mengabaikan event yang sudah di-`preventDefault` (Select)
- [Modal terbuka sejak mount abaikan Esc](memory/modal-mounted-open-ignores-esc.md) — efek keydown jalan saat ref masih null dan tidak diulang; `mounted` wajib di dependensi. Uji overlay juga dengan `{show && <Modal isOpen>}`
- [Box konten pratinjau menutupi overlay](memory/preview-attachment-content-box-blocks-overlay.md) — pembungkus full-size + img object-contain menelan klik di area kosong; pakai pointer-events-none + header z-10 di atas gambar yang di-zoom

- [Button di dalam kotak Input meluber](memory/button-inside-input-box-overflows.md) — Button bawaan h-9 lebih tinggi dari ruang dalam border field (34px), jadi ikon clear turun dari sumbu teks; pakai `h-auto! self-stretch shrink-0`
- [Select tutup wajib kirim onSearch('')](memory/select-close-must-emit-empty-search.md) — kata pencarian dulu dikosongkan diam-diam saat menu tutup, AsyncSelect tetap pakai kata lama sehingga daftar kosong saat dibuka lagi; sekarang terpusat di effect `isOpen === false`
- [devDependencies ikut terbundel ke dist](memory/dev-dependencies-get-bundled-into-dist.md) — tsup cuma meng-external-kan dependencies/peerDependencies; Shiki, prettier, react-router dulu tertanam (index.js 10 MB). Pustaka yang diimpor kode pustaka wajib di dependencies, dan jangan impor router
- [Menu Select wajib punya maxWidth](memory/select-menu-needs-max-width.md) — menu `position: fixed` melebar mengikuti teks terpanjang; batas lebar di `updateMenuPosition` + `min-w-0` di tiap flex item, uji dengan 1.000 huruf "w"
- [Jangan impor dari 'shiki' langsung](memory/shiki-full-entry-bloats-bundle.md) — `splitting: false` membuat 253 bahasa + 65 tema masuk ke `dist/index.js` (10,5 MB); pakai `shiki/core` dengan daftar bahasa eksplisit di `codeHighlighter.ts`
- [Popover harus di bawah menu Select](memory/popover-sits-below-select-menu.md) — Panel Popover dengan z-index 99999 menutupi menu Select (9999) yang dibuka dari dalamnya
- [onChange dari handler, bukan effect](memory/emit-onchange-from-handlers.md) — ColorInput dulu mengirim onChange dari effect, jadi value yang dikosongkan dari luar terisi lagi #000000
- [Esc overlay bertumpuk ditangani di capture](memory/overlay-escape-needs-capture.md) — Pratinjau lampiran memasang keydown di window fase capture supaya Esc tidak ikut menutup Modal di bawahnya
- [Kolom sticky ApiTable butuh overflow-visible](memory/sticky-column-needs-visible-table.md) — Table punya overflow-hidden bawaan yang mematikan position sticky; baris detail juga menggeser even:
- [MIME File di FileView dulu boolean](memory/file-view-file-mime-was-boolean.md) — `src?.type != null || undefined` + `String()` mengirim type "true" ke modal pratinjau sehingga berkas File tampil kosong; cabang pratinjau sekarang lewat `getPreviewKind`, tipe tanpa penampil menampilkan keterangan
- [tsc --noEmit di root tidak memeriksa apa pun](memory/root-tsc-noemit-checks-nothing.md) — `tsconfig.json` root cuma `references`, jadi `npx tsc --noEmit` dan hook `types` selalu lulus; pakai `-p tsconfig.app.json` atau `npm run build`
- [Spinner Button secondary tidak terlihat](memory/secondary-button-spinner-invisible.md) — spinner putih di atas tombol berlatar putih; `loading` lulus di DOM tapi kosong di layar, sekarang ikut warna teks tombol

## Cara nambah entri baru

1. Tulis file baru di `.claude/memory/<slug-kebab-case>.md` dengan frontmatter yang sama
2. Tambah satu baris pointer di index atas
3. Kalau faktanya cuma soal preferensi kerja personal (bukan soal codebase-nya), taruh di memory privat Claude, bukan di sini
