import dedent from 'dedent';
import { FileView } from '../../components/file-view';
import illust from '../../assets/images/data-display.png';
import sampleImage from '../../assets/images/card-example.jpg';
import samplePdf from '../../assets/doc/sample.pdf';
import sampleCsv from '../../assets/doc/sample.csv?url';
import sampleTxt from '../../assets/doc/sample.txt?url';
import sampleAudio from '../../assets/media/sample.mp3';
import sampleVideo from '../../assets/media/sample.mp4';
import GridWrapper from '../components/GridWrapper';
import HeroSection from '../components/HeroSection';
import MainSection from '../components/MainSection';
import Footer from '../components/Footer';

// Akar FileView memakai rounded-lg tanpa overflow-hidden, sedangkan isian
// warnanya (dan gambar pratinjau) bersudut siku. Akibatnya warna menonjol
// keluar lengkung di keempat sudut. FileView adalah komponen library yang
// sudah rilis, tetapi ia meneruskan className ke akarnya, jadi cukup dikurung
// dari sisi playground.
const KURUNG_SUDUT = 'overflow-hidden';

const MB = 1024 * 1024;

interface SampleFile {
  name: string;
  src: string;
  size: number;
  hideDownloadButton?: boolean;
}

const PDF: SampleFile = {
  name: 'laporan-tahunan.pdf',
  src: samplePdf,
  size: 18810,
};
const CSV: SampleFile = {
  name: 'data-karyawan.csv',
  src: sampleCsv,
  size: 759,
};
const TXT: SampleFile = {
  name: 'notulen-rapat.txt',
  src: sampleTxt,
  size: 589,
};
const AUDIO: SampleFile = {
  name: 'rekaman-rapat.mp3',
  src: sampleAudio,
  size: 18407,
};
const VIDEO: SampleFile = {
  name: 'demo-produk.mp4',
  src: sampleVideo,
  size: 155806,
};

const XLSX: SampleFile = {
  name: 'rekap-absensi.xlsx',
  src: 'rekap-absensi.xlsx',
  size: 0.8 * MB,
};
const DOCX: SampleFile = {
  name: 'surat-penawaran.docx',
  src: 'surat-penawaran.docx',
  size: 0.07 * MB,
};

const KINDS = [PDF, XLSX, CSV, DOCX, AUDIO, VIDEO];

const UNAVAILABLE: SampleFile[] = [
  XLSX,
  DOCX,
  { name: 'arsip-proyek.zip', src: 'arsip-proyek.zip', size: 5 * MB },
  {
    name: 'presentasi.pptx',
    src: 'presentasi.pptx',
    size: 3 * MB,
    hideDownloadButton: true,
  },
];

const COLORS = [
  'primary',
  'info',
  'success',
  'warning',
  'danger',
  'purple',
] as const;

const exampleBasic = dedent(`
  import { FileView } from '@herca/r-kit/clients';

  // Jenis berkas ditebak dari ekstensi src, jadi ikon dan
  // pratinjaunya menyesuaikan sendiri. Klik kartu untuk membuka pratinjau.
  <FileView src="/berkas/laporan-tahunan.pdf" size={18810} />
`);

const exampleImage = dedent(`
  // Berkas gambar menampilkan pratinjaunya langsung di kartu.
  <FileView src="/berkas/foto-produk.jpg" size={1258291} />
`);

const exampleKinds = dedent(`
  <FileView src="/berkas/laporan-tahunan.pdf" size={18810} />
  <FileView src="/berkas/rekap-absensi.xlsx" size={838861} />
  <FileView src="/berkas/data-karyawan.csv" size={759} />
  <FileView src="/berkas/surat-penawaran.docx" size={73400} />
  <FileView src="/berkas/rekaman-rapat.mp3" size={18407} />
  <FileView src="/berkas/demo-produk.mp4" size={155806} />
`);

const exampleText = dedent(`
  // CSV ditampilkan sebagai tabel, berkas teks (txt, log, md, json, xml)
  // sebagai teks polos. Isinya diambil saat modal dibuka, maksimal 2 MB.
  <FileView src="/berkas/data-karyawan.csv" size={759} />
  <FileView src="/berkas/notulen-rapat.txt" size={589} />
`);

const exampleMedia = dedent(`
  // Audio dan video diputar dengan pemutar bawaan browser.
  <FileView src="/berkas/rekaman-rapat.mp3" size={18407} />
  <FileView src="/berkas/demo-produk.mp4" size={155806} />
`);

const exampleUnavailable = dedent(`
  // Tidak ada penampil untuk jenis ini, jadi modal menampilkan
  // "Pratinjau tidak tersedia". Tombol unduh tetap ada di kanan atas.
  <FileView src="/berkas/rekap-absensi.xlsx" size={838861} />
  <FileView src="/berkas/surat-penawaran.docx" size={73400} />
  <FileView src="/berkas/arsip-proyek.zip" size={5242880} />

  // Tanpa tombol unduh, keterangannya tidak menyarankan mengunduh.
  <FileView hideDownloadButton src="/berkas/presentasi.pptx" size={3145728} />
`);

const exampleSmall = dedent(`
  // variant="small" untuk daftar berkas yang padat.
  <FileView variant="small" src="/berkas/laporan-tahunan.pdf" size={18810} />
`);

const exampleColor = dedent(`
  // color mengubah aksen kartu, berguna untuk menandai
  // kategori atau status berkas.
  <FileView color="primary" variant="small" src="/berkas/kontrak.pdf" />
  <FileView color="danger" variant="small" src="/berkas/kontrak.pdf" />
  <FileView color="success" variant="small" src="/berkas/kontrak.pdf" />
`);

const exampleCustomName = dedent(`
  // name menimpa nama yang diambil dari src, di kartu, judul modal,
  // dan nama berkas unduhan.
  <FileView
    name="Kontrak Kerja Sama 2026"
    src="/berkas/a8f3c1e9-kontrak-final-v3.pdf"
    size={18810}
  />
`);

const exampleNoDownload = dedent(`
  // Sembunyikan tombol unduh bila berkas hanya boleh dilihat.
  <FileView hideDownloadButton src="/berkas/slip-gaji.pdf" size={18810} />
`);

const exampleAsyncDownload = dedent(`
  // onDownload yang mengembalikan Promise: tombol unduh menampilkan proses
  // dan tidak bisa ditekan lagi sampai Promise selesai.
  <FileView
    src="/berkas/slip-gaji.pdf"
    size={18810}
    onDownload={async () => {
      await unduhLewatServer();
    }}
  />
`);

const exampleLanguage = dedent(`
  // Teks di modal pratinjau (tombol unduh, petunjuk zoom, keterangan
  // pratinjau tidak tersedia) mengikuti language.
  <FileView language="en" src="/berkas/foto-kantor.jpg" />
  <FileView language="en" src="/berkas/rekap-absensi.xlsx" />
`);

export default function FileViewPage() {
  return (
    <>
      <HeroSection
        illust={illust}
        title="Data Display"
        subtitle="File View"
        description="Menampilkan berkas terunggah beserta nama, jenis, dan ukurannya, lengkap dengan aksi pratinjau dan unduh."
      />

      <div className="flex flex-col gap-4">
        <GridWrapper>
          <MainSection title="Basic" code={exampleBasic}>
            <div className="max-w-60">
              <FileView
                language="id"
                name={PDF.name}
                src={PDF.src}
                size={PDF.size}
                className={KURUNG_SUDUT}
              />
            </div>
          </MainSection>

          <MainSection title="Dengan Pratinjau Gambar" code={exampleImage}>
            <div className="max-w-60">
              <FileView
                language="id"
                src={sampleImage}
                name="foto-produk.jpg"
                size={1.2 * MB}
                className={KURUNG_SUDUT}
              />
            </div>
          </MainSection>
        </GridWrapper>

        <MainSection
          title="Jenis Berkas"
          code={exampleKinds}
          contentClassName="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
        >
          {KINDS.map((file) => (
            <FileView
              key={file.name}
              language="id"
              name={file.name}
              src={file.src}
              size={file.size}
              className={KURUNG_SUDUT}
            />
          ))}
        </MainSection>

        <GridWrapper>
          <MainSection
            title="Pratinjau Teks dan CSV"
            code={exampleText}
            contentClassName="grid grid-cols-2 gap-4"
          >
            {[CSV, TXT].map((file) => (
              <FileView
                key={file.name}
                language="id"
                name={file.name}
                src={file.src}
                size={file.size}
                className={KURUNG_SUDUT}
              />
            ))}
          </MainSection>

          <MainSection
            title="Pratinjau Audio dan Video"
            code={exampleMedia}
            contentClassName="grid grid-cols-2 gap-4"
          >
            {[AUDIO, VIDEO].map((file) => (
              <FileView
                key={file.name}
                language="id"
                name={file.name}
                src={file.src}
                size={file.size}
                className={KURUNG_SUDUT}
              />
            ))}
          </MainSection>
        </GridWrapper>

        <MainSection
          title="Pratinjau Tidak Tersedia"
          code={exampleUnavailable}
          contentClassName="grid grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {UNAVAILABLE.map((file) => (
            <FileView
              key={file.name}
              language="id"
              name={file.name}
              src={file.src}
              size={file.size}
              hideDownloadButton={file.hideDownloadButton}
              className={KURUNG_SUDUT}
            />
          ))}
        </MainSection>

        <MainSection
          title="Varian Small"
          code={exampleSmall}
          contentClassName="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {KINDS.map((file) => (
            <FileView
              key={file.name}
              language="id"
              variant="small"
              name={file.name}
              src={file.src}
              size={file.size}
              className={KURUNG_SUDUT}
            />
          ))}
        </MainSection>

        <MainSection
          title="Warna Aksen"
          code={exampleColor}
          contentClassName="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        >
          {COLORS.map((color) => (
            <FileView
              key={color}
              language="id"
              variant="small"
              color={color}
              name="kontrak.pdf"
              src={PDF.src}
              size={PDF.size}
              className={KURUNG_SUDUT}
            />
          ))}
        </MainSection>

        <GridWrapper>
          <MainSection title="Nama Kustom" code={exampleCustomName}>
            <div className="max-w-60">
              <FileView
                language="id"
                name="Kontrak Kerja Sama 2026"
                src={PDF.src}
                size={PDF.size}
                className={KURUNG_SUDUT}
              />
            </div>
          </MainSection>

          <MainSection title="Tanpa Tombol Unduh" code={exampleNoDownload}>
            <div className="max-w-60">
              <FileView
                language="id"
                hideDownloadButton
                name="slip-gaji.pdf"
                src={PDF.src}
                size={PDF.size}
                className={KURUNG_SUDUT}
              />
            </div>
          </MainSection>

          <MainSection
            title="Unduhan yang Menunggu"
            code={exampleAsyncDownload}
          >
            <div className="max-w-60">
              <FileView
                language="id"
                name="slip-gaji.pdf"
                src={PDF.src}
                size={PDF.size}
                className={KURUNG_SUDUT}
                onDownload={() =>
                  new Promise<void>((resolve) => setTimeout(resolve, 3000))
                }
              />
            </div>
          </MainSection>

          <MainSection
            title="Bahasa Modal Pratinjau"
            code={exampleLanguage}
            contentClassName="grid grid-cols-2 gap-4"
          >
            <FileView
              language="en"
              name="foto-kantor.jpg"
              src={sampleImage}
              className={KURUNG_SUDUT}
            />
            <FileView
              language="en"
              name={XLSX.name}
              src={XLSX.src}
              size={XLSX.size}
              className={KURUNG_SUDUT}
            />
          </MainSection>
        </GridWrapper>

        <Footer
          title="File View"
          backTo="/playground/dnd"
          backToTitle="Drag and Drop"
          nextTo="/playground/example/profile"
          nextToTitle="Profile"
        />
      </div>
    </>
  );
}
