/** Bahasa teks statis komponen r-kit (prop `language`). */
export type RKitLanguage = 'en' | 'id';

type MonthList = readonly [
  string, string, string, string, string, string,
  string, string, string, string, string, string,
]; //prettier-ignore

/**
 * Semua teks statis komponen r-kit. Prop label di tiap komponen tetap menang
 * atas nilai di sini; kamus ini cuma menentukan nilai bawaannya.
 */
export interface RKitMessages {
  calendar: {
    /** Nama bulan lengkap, Januari dulu. */
    months: MonthList;
    /** Nama hari singkat, dimulai dari Minggu. */
    daysShort: readonly [string, string, string, string, string, string, string]; //prettier-ignore
    /** Locale `Intl.DateTimeFormat` untuk tanggal di popover kalender. */
    dateLocale: string;
    today: string;
    allDay: string;
    addSchedule: string;
    more: (count: number) => string;
    views: { year: string; month: string; week: string; day: string };
  };
  datePicker: {
    reset: string;
    cancel: string;
    apply: string;
    startDate: string;
    endDate: string;
    /** Nama tombol × untuk mengosongkan tanggal. */
    clear: string;
    /** Dipakai format `DD MMM YYYY` (tampil dan parse input). */
    monthsShort: MonthList;
    /** Dipakai format `DD MMMM YYYY` (tampil dan parse input). */
    monthsFull: MonthList;
    /**
     * Nama hari lengkap, dimulai dari Minggu (urutan `Date.getDay()`). Dipakai
     * format `dddd, DD MMMM YYYY`, hanya untuk tampilan.
     */
    dayNames: readonly [string, string, string, string, string, string, string]; //prettier-ignore
    shortcuts: {
      lastWeek: string;
      last7Days: string;
      last30Days: string;
      currentMonth: string;
      lastYear: string;
    };
  };
  /** YearPicker, MonthPicker, DayPicker, DayOfMonthPicker, TimePicker. */
  picker: {
    cancel: string;
    apply: string;
    now: string;
    yearTitle: string;
    monthTitle: string;
    dayTitle: string;
    yearPlaceholder: string;
    timePlaceholder: string;
    monthsShort: MonthList;
    /** Nama hari lengkap, dimulai dari Senin. */
    dayNames: readonly [string, string, string, string, string, string, string]; //prettier-ignore
  };
  select: {
    placeholder: string;
    searchPlaceholder: string;
    noOptions: string;
    create: (label: string, term: string) => string;
    clear: string;
    loadFailed: string;
  };
  table: {
    showing: string;
    pageOf: (page: number, total: number) => string;
  };
  apiTable: {
    empty: string;
    loading: string;
    loadFailed: string;
    tryAgain: string;
    /** Nama tombol buka/tutup baris `renderExpandedRow`. */
    expandRow: string;
    collapseRow: string;
  };
  inputFile: {
    chooseFile: string;
    dropzoneHint: string;
    hint: string;
    selectedFiles: string;
    clear: string;
    loading: string;
    attachmentLabel: string;
    attachmentPlaceholder: string;
    replaceFile: string;
    preview: string;
    removeFile: string;
    uploading: string;
    completed: string;
    serverError: (status: number) => string;
    uploadFailed: string;
    acceptError: (accept: string) => string;
    maxFilesError: (max: number) => string;
    maxSizeError: (names: string, size: string) => string;
  };
  modal: {
    close: string;
    zoomHint: string;
    zoomHintShort: string;
    download: string;
    downloading: string;
    zoomIn: string;
    zoomOut: string;
    previewUnavailable: string;
    previewUnavailableHint: string;
    previewUnavailableDownloadHint: string;
    previewLoading: string;
    previewRowsTruncated: (shown: number, total: number) => string;
  };
  image: { loading: string };
  sidebar: { title: string; description: string; toggle: string };
  drawing: {
    undo: string;
    redo: string;
    clear: string;
    uploadFailed: string;
  };
  inputPhoneNumber: { favorite: string; allCountry: string };
  inputOtp: { label: string };
  inputPassword: { placeholder: string };
  input: { clear: string };
  textarea: { clear: string };
  chip: { dismiss: string };
  header: { searchPlaceholder: string };
  colorPicker: {
    eyeDropper: string;
    eyeDropperUnsupported: string;
    savedColors: string;
  };
  textEditor: {
    fullscreenEnter: string;
    fullscreenExit: string;
    showFewerTools: string;
    showAllTools: string;
    undo: string;
    redo: string;
    paragraph: string;
    fontSize: string;
    heading: string;
    bold: string;
    italic: string;
    underline: string;
    lineHeight: string;
    strike: string;
    horizontalLine: string;
    blockquote: string;
    subscript: string;
    alignment: string;
    alignLeft: string;
    alignCenter: string;
    alignRight: string;
    alignJustify: string;
    bulletList: string;
    numbering: string;
    increaseIndent: string;
    decreaseIndent: string;
    insertLink: string;
    linkPlaceholder: string;
    image: string;
    insertYoutube: string;
    editHtml: string;
    htmlTooltip: string;
    htmlHint: string;
    cancel: string;
    save: string;
    table: {
      trigger: string;
      addTable: string;
      headerCell: string;
      mergeCell: string;
      noBorder: string;
      deleteTable: string;
      insertRow: string;
      deleteRow: string;
      insertColumn: string;
      deleteColumn: string;
    };
    objectFit: { contain: string; cover: string; fill: string };
    linkTarget: { newTab: string; currentTab: string };
    imageModal: {
      title: string;
      detailTab: string;
      linkTab: string;
      uploadTab: string;
      uri: string;
      altText: string;
      altTextPlaceholder: string;
      width: string;
      height: string;
      objectFit: string;
      objectFitPlaceholder: string;
      url: string;
      target: string;
      targetPlaceholder: string;
      uploadLabel: string;
      uploadHint: string;
      chooseFile: string;
      uriRequired: string;
      uriInvalid: string;
      altTextRequired: string;
    };
    youtubeModal: {
      title: string;
      url: string;
      urlInvalid: string;
      width: string;
      height: string;
      previewTitle: string;
    };
    /** Judul iframe RichTextContent. */
    contentTitle: string;
  };
}

const enMonths: MonthList = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]; //prettier-ignore
const enMonthsShort: MonthList = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]; //prettier-ignore
const idMonths: MonthList = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]; //prettier-ignore
const idMonthsShort: MonthList = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]; //prettier-ignore

export const enMessages: RKitMessages = {
  calendar: {
    months: enMonths,
    daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    dateLocale: 'en-US',
    today: 'Today',
    allDay: 'All Day',
    addSchedule: 'Add Schedule',
    more: (count) => `+${count} more`,
    views: { year: 'Year', month: 'Month', week: 'Week', day: 'Day' },
  },
  datePicker: {
    reset: 'Reset',
    cancel: 'Cancel',
    apply: 'Apply',
    startDate: 'Start Date',
    endDate: 'End Date',
    clear: 'Clear',
    monthsShort: enMonthsShort,
    monthsFull: enMonths,
    dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], //prettier-ignore
    shortcuts: {
      lastWeek: 'Last Week',
      last7Days: 'Last 7 Days',
      last30Days: 'Last 30 Days',
      currentMonth: 'Current Month',
      lastYear: 'Last Year',
    },
  },
  picker: {
    cancel: 'Cancel',
    apply: 'Apply',
    now: 'Now',
    yearTitle: 'Year',
    monthTitle: 'Month',
    dayTitle: 'Day',
    yearPlaceholder: 'Select year',
    timePlaceholder: 'Select time',
    monthsShort: enMonthsShort,
    dayNames: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], //prettier-ignore
  },
  select: {
    placeholder: 'Select...',
    searchPlaceholder: 'Search...',
    noOptions: 'No options found',
    create: (label, term) => `Create ${label} ${term}`,
    clear: 'Clear',
    loadFailed: 'Something Went Wrong',
  },
  table: {
    showing: 'Showing',
    pageOf: (page, total) => `Page ${page} of ${total}`,
  },
  apiTable: {
    empty: 'No data found.',
    loading: 'Loading…',
    loadFailed: 'Failed to load data',
    tryAgain: 'Try again',
    expandRow: 'Show details',
    collapseRow: 'Hide details',
  },
  inputFile: {
    chooseFile: 'Choose File',
    dropzoneHint: 'Click or drag & drop files here',
    hint: 'JPG, PNG, and PDF (Max. 5MB)',
    selectedFiles: 'Selected Files',
    clear: 'Clear',
    loading: 'Loading...',
    attachmentLabel: 'Attachment File',
    attachmentPlaceholder: 'Name Attachment',
    replaceFile: 'Replace file',
    preview: 'Preview',
    removeFile: 'Remove file',
    uploading: 'Uploading...',
    completed: 'Completed',
    serverError: (status) => `Server error: ${status}`,
    uploadFailed: 'Failed Try Again',
    acceptError: (accept) => `File type not allowed. Allowed types: ${accept}`,
    maxFilesError: (max) => `Maximum ${max} files`,
    maxSizeError: (names, size) => `File ${names} exceeds the maximum size of ${size}`, //prettier-ignore
  },
  modal: {
    close: 'Close',
    zoomHint: 'Scroll to zoom • Hold and drag to pan',
    zoomHintShort: 'Scroll to zoom',
    download: 'Download',
    downloading: 'Downloading…',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    previewUnavailable: 'Preview not available',
    previewUnavailableHint: 'This file can’t be displayed here.',
    previewUnavailableDownloadHint: 'This file can’t be displayed here. Download it to open.', //prettier-ignore
    previewLoading: 'Loading preview...',
    previewRowsTruncated: (shown, total) => `Showing the first ${shown.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} rows`, //prettier-ignore
  },
  image: { loading: 'Loading image...' },
  sidebar: {
    title: 'Sidebar',
    description: 'Shows the mobile sidebar.',
    toggle: 'Toggle Sidebar',
  },
  drawing: {
    undo: 'Undo',
    redo: 'Redo',
    clear: 'Clear',
    uploadFailed: 'Upload failed. Please try again.',
  },
  inputPhoneNumber: { favorite: 'Favorite', allCountry: 'All Country' },
  inputOtp: { label: 'Verification code' },
  inputPassword: { placeholder: 'Enter password' },
  input: { clear: 'Clear' },
  textarea: { clear: 'Clear' },
  chip: { dismiss: 'Remove' },
  header: { searchPlaceholder: 'Search...' },
  colorPicker: {
    eyeDropper: 'Pick a color from screen',
    eyeDropperUnsupported: 'EyeDropper not supported in this browser',
    savedColors: 'Saved Colors',
  },
  textEditor: {
    fullscreenEnter: 'Fullscreen',
    fullscreenExit: 'Exit fullscreen',
    showFewerTools: 'Show fewer tools',
    showAllTools: 'Show all tools',
    undo: 'Undo',
    redo: 'Redo',
    paragraph: 'Paragraph',
    fontSize: 'Font Size',
    heading: 'Heading',
    bold: 'Bold',
    italic: 'Italic',
    underline: 'Underline',
    lineHeight: 'Line Height',
    strike: 'Strike',
    horizontalLine: 'Horizontal Line',
    blockquote: 'BlockQuote',
    subscript: 'Subscript',
    alignment: 'Alignment',
    alignLeft: 'Left',
    alignCenter: 'Center',
    alignRight: 'Right',
    alignJustify: 'Justify',
    bulletList: 'Bullet List',
    numbering: 'Numbering',
    increaseIndent: 'Increase Indent',
    decreaseIndent: 'Decrease Indent',
    insertLink: 'Insert Link',
    linkPlaceholder: 'Paste URL here...',
    image: 'Image',
    insertYoutube: 'Insert youtube',
    editHtml: 'Edit HTML',
    htmlTooltip: 'Double-click to edit HTML',
    htmlHint:
      'HTML with <style> is kept as one block. Its CSS only applies inside the block. Scripts and on* handlers are removed.',
    cancel: 'Cancel',
    save: 'Save',
    table: {
      trigger: 'Table',
      addTable: 'Add Table',
      headerCell: 'Header Cell',
      mergeCell: 'Merge Cell',
      noBorder: 'No Border',
      deleteTable: 'Delete Table',
      insertRow: 'Insert Row',
      deleteRow: 'Delete Row',
      insertColumn: 'Insert Column',
      deleteColumn: 'Delete Column',
    },
    objectFit: {
      contain: 'Contain (No Cropping)',
      cover: 'Cover (Cropping)',
      fill: 'Fill (May Distort)',
    },
    linkTarget: { newTab: 'New Tab', currentTab: 'Current Tab' },
    imageModal: {
      title: 'Image Properties',
      detailTab: 'Image Detail',
      linkTab: 'Link',
      uploadTab: 'Upload',
      uri: 'Image Properties',
      altText: 'Image Alt Text',
      altTextPlaceholder: 'Image Alternative Text',
      width: 'Width',
      height: 'Height',
      objectFit: 'Object Fit',
      objectFitPlaceholder: 'Select Object Fit',
      url: 'URL',
      target: 'Target',
      targetPlaceholder: 'Select target URL...',
      uploadLabel: 'Send File To Server',
      uploadHint: 'JPG, PNG, WEBP and JPEG',
      chooseFile: 'Choose File',
      uriRequired: 'URI is required',
      uriInvalid: 'URI is not a valid URL',
      altTextRequired: 'Alt text is required',
    },
    youtubeModal: {
      title: 'Insert Youtube',
      url: 'URL',
      urlInvalid: 'Youtube URL is invalid',
      width: 'Width',
      height: 'Height',
      previewTitle: 'Preview Video Youtube',
    },
    contentTitle: 'Content',
  },
};

export const idMessages: RKitMessages = {
  calendar: {
    months: idMonths,
    daysShort: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    dateLocale: 'id-ID',
    today: 'Hari ini',
    allDay: 'Sepanjang hari',
    addSchedule: 'Tambah jadwal',
    more: (count) => `+${count} lainnya`,
    views: { year: 'Tahun', month: 'Bulan', week: 'Minggu', day: 'Hari' },
  },
  datePicker: {
    reset: 'Atur ulang',
    cancel: 'Batalkan',
    apply: 'Terapkan',
    startDate: 'Tanggal mulai',
    endDate: 'Tanggal selesai',
    clear: 'Kosongkan',
    monthsShort: idMonthsShort,
    monthsFull: idMonths,
    dayNames: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], //prettier-ignore
    shortcuts: {
      lastWeek: 'Minggu lalu',
      last7Days: '7 hari terakhir',
      last30Days: '30 hari terakhir',
      currentMonth: 'Bulan ini',
      lastYear: 'Tahun lalu',
    },
  },
  picker: {
    cancel: 'Batalkan',
    apply: 'Terapkan',
    now: 'Sekarang',
    yearTitle: 'Tahun',
    monthTitle: 'Bulan',
    dayTitle: 'Hari',
    yearPlaceholder: 'Pilih tahun',
    timePlaceholder: 'Pilih waktu',
    monthsShort: idMonthsShort,
    dayNames: ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'],
  },
  select: {
    placeholder: 'Pilih...',
    searchPlaceholder: 'Cari...',
    noOptions: 'Tidak ada pilihan',
    create: (label, term) => `Buat ${label} ${term}`,
    clear: 'Kosongkan',
    loadFailed: 'Terjadi kesalahan',
  },
  table: {
    showing: 'Menampilkan',
    pageOf: (page, total) => `Halaman ${page} dari ${total}`,
  },
  apiTable: {
    empty: 'Data tidak ditemukan.',
    loading: 'Memuat…',
    loadFailed: 'Gagal memuat data',
    tryAgain: 'Coba lagi',
    expandRow: 'Tampilkan detail',
    collapseRow: 'Sembunyikan detail',
  },
  inputFile: {
    chooseFile: 'Pilih file',
    dropzoneHint: 'Klik atau drag & drop file di sini',
    hint: 'JPG, PNG, dan PDF (Maks. 5MB)',
    selectedFiles: 'File terpilih',
    clear: 'Kosongkan',
    loading: 'Memuat...',
    attachmentLabel: 'File lampiran',
    attachmentPlaceholder: 'Nama lampiran',
    replaceFile: 'Ganti file',
    preview: 'Pratinjau',
    removeFile: 'Hapus file',
    uploading: 'Mengunggah...',
    completed: 'Selesai',
    serverError: (status) => `Kesalahan server: ${status}`,
    uploadFailed: 'Gagal, coba lagi',
    acceptError: (accept) => `Tipe file tidak sesuai. Tipe yang diizinkan: ${accept}`, //prettier-ignore
    maxFilesError: (max) => `Maksimal ${max} file`,
    maxSizeError: (names, size) => `File ${names} melebihi ukuran maksimal ${size}`, //prettier-ignore
  },
  modal: {
    close: 'Tutup',
    zoomHint: 'Scroll untuk zoom • Tahan dan geser untuk menggeser',
    zoomHintShort: 'Scroll untuk zoom',
    download: 'Unduh',
    downloading: 'Mengunduh…',
    zoomIn: 'Perbesar',
    zoomOut: 'Perkecil',
    previewUnavailable: 'Pratinjau tidak tersedia',
    previewUnavailableHint: 'Berkas ini tidak bisa ditampilkan di sini.',
    previewUnavailableDownloadHint: 'Berkas ini tidak bisa ditampilkan di sini. Unduh untuk membukanya.', //prettier-ignore
    previewLoading: 'Memuat pratinjau...',
    previewRowsTruncated: (shown, total) => `Menampilkan ${shown.toLocaleString('id-ID')} baris pertama dari ${total.toLocaleString('id-ID')}`, //prettier-ignore
  },
  image: { loading: 'Memuat gambar...' },
  sidebar: {
    title: 'Sidebar',
    description: 'Menampilkan sidebar mobile.',
    toggle: 'Buka/tutup sidebar',
  },
  drawing: {
    undo: 'Urungkan',
    redo: 'Ulangi',
    clear: 'Kosongkan',
    uploadFailed: 'Gagal mengunggah. Silakan coba lagi.',
  },
  inputPhoneNumber: { favorite: 'Favorit', allCountry: 'Semua negara' },
  inputOtp: { label: 'Kode verifikasi' },
  inputPassword: { placeholder: 'Masukkan kata sandi' },
  input: { clear: 'Kosongkan isian' },
  textarea: { clear: 'Kosongkan isian' },
  chip: { dismiss: 'Hapus' },
  header: { searchPlaceholder: 'Cari...' },
  colorPicker: {
    eyeDropper: 'Ambil warna dari layar',
    eyeDropperUnsupported: 'Browser ini tidak mendukung EyeDropper',
    savedColors: 'Warna tersimpan',
  },
  textEditor: {
    fullscreenEnter: 'Layar penuh',
    fullscreenExit: 'Keluar layar penuh',
    showFewerTools: 'Tampilkan lebih sedikit',
    showAllTools: 'Tampilkan semua alat',
    undo: 'Urungkan',
    redo: 'Ulangi',
    paragraph: 'Paragraf',
    fontSize: 'Ukuran huruf',
    heading: 'Judul',
    bold: 'Tebal',
    italic: 'Miring',
    underline: 'Garis bawah',
    lineHeight: 'Jarak baris',
    strike: 'Coret',
    horizontalLine: 'Garis horizontal',
    blockquote: 'Kutipan',
    subscript: 'Subskrip',
    alignment: 'Perataan',
    alignLeft: 'Kiri',
    alignCenter: 'Tengah',
    alignRight: 'Kanan',
    alignJustify: 'Rata kiri-kanan',
    bulletList: 'Daftar poin',
    numbering: 'Penomoran',
    increaseIndent: 'Tambah indentasi',
    decreaseIndent: 'Kurangi indentasi',
    insertLink: 'Sisipkan tautan',
    linkPlaceholder: 'Tempel URL di sini...',
    image: 'Gambar',
    insertYoutube: 'Sisipkan YouTube',
    editHtml: 'Edit HTML',
    htmlTooltip: 'Klik dua kali untuk mengedit HTML',
    htmlHint:
      'HTML dengan <style> disimpan sebagai satu blok. CSS-nya hanya berlaku di dalam blok itu. Script dan handler on* dihapus.',
    cancel: 'Batalkan',
    save: 'Simpan',
    table: {
      trigger: 'Tabel',
      addTable: 'Tambah tabel',
      headerCell: 'Sel judul',
      mergeCell: 'Gabung sel',
      noBorder: 'Tanpa garis',
      deleteTable: 'Hapus tabel',
      insertRow: 'Sisipkan baris',
      deleteRow: 'Hapus baris',
      insertColumn: 'Sisipkan kolom',
      deleteColumn: 'Hapus kolom',
    },
    objectFit: {
      contain: 'Contain (tanpa dipotong)',
      cover: 'Cover (dipotong)',
      fill: 'Fill (bisa terdistorsi)',
    },
    linkTarget: { newTab: 'Tab baru', currentTab: 'Tab ini' },
    imageModal: {
      title: 'Properti gambar',
      detailTab: 'Detail gambar',
      linkTab: 'Tautan',
      uploadTab: 'Unggah',
      uri: 'Properti gambar',
      altText: 'Teks alternatif gambar',
      altTextPlaceholder: 'Teks alternatif gambar',
      width: 'Lebar',
      height: 'Tinggi',
      objectFit: 'Object fit',
      objectFitPlaceholder: 'Pilih object fit',
      url: 'URL',
      target: 'Target',
      targetPlaceholder: 'Pilih target URL...',
      uploadLabel: 'Kirim file ke server',
      uploadHint: 'JPG, PNG, WEBP, dan JPEG',
      chooseFile: 'Pilih file',
      uriRequired: 'URI wajib diisi',
      uriInvalid: 'URI bukan URL yang valid',
      altTextRequired: 'Teks alternatif wajib diisi',
    },
    youtubeModal: {
      title: 'Sisipkan YouTube',
      url: 'URL',
      urlInvalid: 'URL YouTube tidak valid',
      width: 'Lebar',
      height: 'Tinggi',
      previewTitle: 'Pratinjau video YouTube',
    },
    contentTitle: 'Konten',
  },
};

/**
 * Teks bawaan saat prop `language` tidak diisi: campuran Inggris dan Indonesia,
 * persis seperti sebelum prop `language` ada, supaya consumer lama tidak melihat
 * teks berubah. Consumer yang ingin satu bahasa cukup mengisi `language`.
 */
export const legacyMessages: RKitMessages = {
  ...enMessages,
  calendar: {
    ...enMessages.calendar,
    months: idMonths,
    daysShort: idMessages.calendar.daysShort,
    dateLocale: 'id-ID',
  },
  datePicker: {
    ...enMessages.datePicker,
    // Campuran lama dipertahankan karena dipakai juga untuk mem-parse input.
    monthsShort: [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ], //prettier-ignore
  },
  picker: {
    ...enMessages.picker,
    cancel: 'Batalkan',
    apply: 'Terapkan',
    yearPlaceholder: 'Pilih tahun',
    timePlaceholder: 'Pilih waktu',
    monthsShort: idMonthsShort,
    dayNames: idMessages.picker.dayNames,
  },
  inputFile: {
    ...enMessages.inputFile,
    dropzoneHint: idMessages.inputFile.dropzoneHint,
    hint: 'JPG, PNG, dan PDF (Max. 5MB)',
    acceptError: idMessages.inputFile.acceptError,
    maxFilesError: idMessages.inputFile.maxFilesError,
    maxSizeError: idMessages.inputFile.maxSizeError,
  },
  sidebar: {
    ...enMessages.sidebar,
    description: idMessages.sidebar.description,
  },
  textarea: { clear: idMessages.textarea.clear },
  chip: { dismiss: idMessages.chip.dismiss },
  header: { searchPlaceholder: 'Cari...' },
  textEditor: {
    ...enMessages.textEditor,
    fullscreenEnter: idMessages.textEditor.fullscreenEnter,
    fullscreenExit: idMessages.textEditor.fullscreenExit,
    contentTitle: idMessages.textEditor.contentTitle,
    imageModal: {
      ...enMessages.textEditor.imageModal,
      uploadHint: 'JPG, PNG, WEBP dan JPEG',
    },
  },
};

const langMessages: Record<RKitLanguage, RKitMessages> = {
  en: enMessages,
  id: idMessages,
};

/** Kamus untuk `language`; tanpa `language` dikembalikan teks bawaan lama. */
export function getRKitMessages(language?: RKitLanguage): RKitMessages {
  return language === undefined ? legacyMessages : langMessages[language];
}
