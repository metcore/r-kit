import { useState } from 'react';
import dedent from 'dedent';
import {
  Modal,
  ModalBody,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from '../../components/modal';
import { ModalPreviewAttachment } from '../../components/modal/modal-preview-attachment';
import { Button } from '../../components/button';
import { Icon } from '../../components/icons';
import { Input } from '../../components/input';
import { Select } from '../../components/select';
import { Text } from '../../components/text';
import illust from '../../assets/images/data-display.png';
import GridWrapper from '../components/GridWrapper';
import HeroSection from '../components/HeroSection';
import MainSection from '../components/MainSection';
import Footer from '../components/Footer';

type ModalKey =
  | 'basic'
  | 'top'
  | 'bottom'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'full'
  | 'konfirmasi'
  | 'form'
  | 'takBisaTutup'
  | 'overlay';

const SIZES = ['xs', 'sm', 'md', 'lg', 'full'] as const;

const ROLE_OPTIONS = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
];

const exampleBasic = dedent(`
  import {
    Modal,
    ModalHeader,
    ModalTitle,
    ModalBody,
    ModalFooter,
  } from '@herca/r-kit';

  const [isOpen, setIsOpen] = useState(false);

  <Button onClick={() => setIsOpen(true)}>Buka Modal</Button>

  <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
    <ModalHeader>
      <ModalTitle>Ubah Profil</ModalTitle>
    </ModalHeader>

    <ModalBody>Perbarui data profil Anda di sini.</ModalBody>

    <ModalFooter className="justify-end gap-2">
      <Button variant="outline" color="gray" onClick={() => setIsOpen(false)}>
        Batal
      </Button>
      <Button onClick={() => setIsOpen(false)}>Simpan</Button>
    </ModalFooter>
  </Modal>
`);

const examplePosition = dedent(`
  // position mengatur modal menempel di atas, tengah (bawaan), atau bawah.
  <Modal isOpen={isOpen} onClose={close} position="top">...</Modal>
  <Modal isOpen={isOpen} onClose={close} position="center">...</Modal>
  <Modal isOpen={isOpen} onClose={close} position="bottom">...</Modal>
`);

const exampleSize = dedent(`
  // xs 327px · sm 480px · md 700px (bawaan) · lg 1000px · full selebar layar
  <Modal isOpen={isOpen} onClose={close} size="sm">...</Modal>
`);

const exampleTitleProp = dedent(`
  // title dan description bisa langsung lewat prop,
  // tanpa menyusun ModalHeader sendiri.
  <Modal
    isOpen={isOpen}
    onClose={close}
    size="xs"
    title="Hapus dokumen?"
    description="Dokumen yang dihapus tidak dapat dikembalikan."
  >
    <ModalFooter className="justify-end gap-2">
      <Button variant="outline" color="gray" onClick={close}>Batal</Button>
      <Button color="danger" onClick={close}>Hapus</Button>
    </ModalFooter>
  </Modal>
`);

const exampleForm = dedent(`
  // Modal cocok untuk form pendek yang tidak perlu halaman sendiri.
  <Modal isOpen={isOpen} onClose={close} size="sm">
    <ModalHeader>
      <ModalTitle>Tambah Pengguna</ModalTitle>
      <ModalDescription>Undangan dikirim lewat email.</ModalDescription>
    </ModalHeader>

    <ModalBody className="flex flex-col gap-3">
      <Input label="Nama lengkap" placeholder="Herca Pratama" />
      <Input label="Email" placeholder="nama@herca.id" />
      {/* Esc saat menu terbuka hanya menutup menu, modal tetap */}
      <Select label="Peran" options={ROLE_OPTIONS} placeholder="Pilih peran" />
    </ModalBody>

    <ModalFooter className="justify-end gap-2">
      <Button variant="outline" color="gray" onClick={close}>Batal</Button>
      <Button onClick={close}>Kirim Undangan</Button>
    </ModalFooter>
  </Modal>
`);

const exampleNotClosable = dedent(`
  // Untuk proses yang tidak boleh diputus di tengah jalan:
  // matikan tombol silang dan Esc (klik area gelap sudah mati secara bawaan).
  <Modal
    isOpen={isOpen}
    onClose={close}
    closable={false}
    closeOnEsc={false}
  >
    ...
  </Modal>
`);

const exampleOverlay = dedent(`
  // Klik area gelap tidak menutup modal secara bawaan — aktifkan bila
  // onClose aman dipanggil dari mana saja.
  <Modal isOpen={isOpen} onClose={close} closeOnOverlayClick>
    ...
  </Modal>
`);

const exampleMountedOpen = dedent(`
  // Modal yang langsung terbuka begitu di-mount (dirender bersyarat dengan
  // isOpen tetap true) tetap bisa ditutup dengan Esc.
  {isShown && (
    <Modal isOpen onClose={() => setIsShown(false)}>
      ...
    </Modal>
  )}
`);

export default function ModalPage() {
  const [open, setOpen] = useState<ModalKey | null>(null);
  const close = () => setOpen(null);
  const [isMountedOpenShown, setIsMountedOpenShown] = useState(false);

  return (
    <>
      <HeroSection
        illust={illust}
        title="Components"
        subtitle="Modal"
        description="Jendela yang muncul di atas halaman untuk memusatkan perhatian user pada satu tugas atau konfirmasi sebelum melanjutkan."
      />

      <div className="flex flex-col gap-4">
        <GridWrapper>
          <MainSection title="Basic" code={exampleBasic}>
            <Button onClick={() => setOpen('basic')}>Buka Modal</Button>

            <Modal isOpen={open === 'basic'} onClose={close}>
              <ModalHeader>
                <ModalTitle>Ubah Profil</ModalTitle>
                <ModalDescription>
                  Perubahan akan langsung terlihat oleh rekan satu tim.
                </ModalDescription>
              </ModalHeader>

              <ModalBody>
                <Text variant="t1" className="text-gray-800">
                  Perbarui nama, jabatan, dan foto profil Anda di sini.
                </Text>
              </ModalBody>

              <ModalFooter className="justify-end gap-2">
                <Button variant="outline" color="gray" onClick={close}>
                  Batal
                </Button>
                <Button onClick={close}>Simpan</Button>
              </ModalFooter>
            </Modal>
          </MainSection>

          <MainSection title="Konfirmasi Singkat" code={exampleTitleProp}>
            <Button color="danger" onClick={() => setOpen('konfirmasi')}>
              Hapus Dokumen
            </Button>

            <Modal
              size="xs"
              isOpen={open === 'konfirmasi'}
              onClose={close}
              title="Hapus dokumen?"
              description="Dokumen yang dihapus tidak dapat dikembalikan."
            >
              <ModalFooter className="justify-end gap-2">
                <Button variant="outline" color="gray" onClick={close}>
                  Batal
                </Button>
                <Button color="danger" onClick={close}>
                  Hapus
                </Button>
              </ModalFooter>
            </Modal>
          </MainSection>
        </GridWrapper>

        <MainSection
          title="Posisi"
          code={examplePosition}
          contentClassName="flex flex-wrap gap-3"
        >
          <Button variant="outline" onClick={() => setOpen('top')}>
            Atas
          </Button>
          <Button variant="outline" onClick={() => setOpen('basic')}>
            Tengah
          </Button>
          <Button variant="outline" onClick={() => setOpen('bottom')}>
            Bawah
          </Button>

          <Modal position="top" isOpen={open === 'top'} onClose={close}>
            <ModalHeader>
              <ModalTitle>Menempel di Atas</ModalTitle>
            </ModalHeader>
            <ModalBody>
              <Text variant="t1" className="text-gray-800">
                Cocok untuk notifikasi atau pencarian cepat.
              </Text>
            </ModalBody>
            <ModalFooter className="justify-end">
              <Button onClick={close}>Tutup</Button>
            </ModalFooter>
          </Modal>

          <Modal position="bottom" isOpen={open === 'bottom'} onClose={close}>
            <ModalHeader>
              <ModalTitle>Menempel di Bawah</ModalTitle>
            </ModalHeader>
            <ModalBody>
              <Text variant="t1" className="text-gray-800">
                Terasa alami di layar ponsel, dekat dengan ibu jari.
              </Text>
            </ModalBody>
            <ModalFooter className="justify-end">
              <Button onClick={close}>Tutup</Button>
            </ModalFooter>
          </Modal>
        </MainSection>

        <MainSection
          title="Ukuran"
          code={exampleSize}
          contentClassName="flex flex-wrap gap-3"
        >
          {SIZES.map((size) => (
            <Button
              key={size}
              variant="outline"
              onClick={() => setOpen(size as ModalKey)}
            >
              {size}
            </Button>
          ))}

          {SIZES.map((size) => (
            <Modal
              key={size}
              size={size}
              isOpen={open === size}
              onClose={close}
            >
              <ModalHeader>
                <ModalTitle>{`Ukuran ${size}`}</ModalTitle>
              </ModalHeader>
              <ModalBody>
                <Text variant="t1" className="text-gray-800">
                  Lebar maksimum modal menyesuaikan prop size.
                </Text>
              </ModalBody>
              <ModalFooter className="justify-end">
                <Button onClick={close}>Tutup</Button>
              </ModalFooter>
            </Modal>
          ))}
        </MainSection>

        <GridWrapper>
          <MainSection title="Berisi Form" code={exampleForm}>
            <Button className="gap-2" onClick={() => setOpen('form')}>
              <Icon name="plus" size={16} />
              Tambah Pengguna
            </Button>

            <Modal size="sm" isOpen={open === 'form'} onClose={close}>
              <ModalHeader>
                <ModalTitle>Tambah Pengguna</ModalTitle>
                <ModalDescription>
                  Undangan dikirim lewat email.
                </ModalDescription>
              </ModalHeader>

              <ModalBody className="flex flex-col gap-3">
                <Input label="Nama lengkap" placeholder="Herca Pratama" />
                <Input label="Email" placeholder="nama@herca.id" />
                <Select
                  label="Peran"
                  className="w-full"
                  options={ROLE_OPTIONS}
                  placeholder="Pilih peran"
                />
              </ModalBody>

              <ModalFooter className="justify-end gap-2">
                <Button variant="outline" color="gray" onClick={close}>
                  Batal
                </Button>
                <Button onClick={close}>Kirim Undangan</Button>
              </ModalFooter>
            </Modal>
          </MainSection>

          <MainSection
            title="Tidak Bisa Ditutup Sembarangan"
            code={exampleNotClosable}
          >
            <Button variant="outline" onClick={() => setOpen('takBisaTutup')}>
              Mulai Proses
            </Button>

            <Modal
              size="sm"
              isOpen={open === 'takBisaTutup'}
              onClose={close}
              closable={false}
              closeOnEsc={false}
            >
              <ModalHeader>
                <ModalTitle>Sedang Memproses</ModalTitle>
              </ModalHeader>
              <ModalBody>
                <Text variant="t1" className="text-gray-800">
                  Tidak ada tombol silang; klik di area gelap dan Esc diabaikan.
                  Satu-satunya jalan keluar adalah tombol di bawah.
                </Text>
              </ModalBody>
              <ModalFooter className="justify-end">
                <Button onClick={close}>Selesai</Button>
              </ModalFooter>
            </Modal>
          </MainSection>

          <MainSection title="Tutup Lewat Area Gelap" code={exampleOverlay}>
            <Button variant="outline" onClick={() => setOpen('overlay')}>
              Buka Modal
            </Button>

            <Modal
              size="sm"
              isOpen={open === 'overlay'}
              onClose={close}
              closeOnOverlayClick
            >
              <ModalHeader>
                <ModalTitle>Info Singkat</ModalTitle>
              </ModalHeader>
              <ModalBody>
                <Text variant="t1" className="text-gray-800">
                  Klik di area gelap untuk menutup. Tanpa `closeOnOverlayClick`
                  klik itu diabaikan.
                </Text>
              </ModalBody>
              <ModalFooter className="justify-end">
                <Button onClick={close}>Mengerti</Button>
              </ModalFooter>
            </Modal>
          </MainSection>

          <MainSection title="Terbuka Sejak Mount" code={exampleMountedOpen}>
            <Button
              variant="outline"
              onClick={() => setIsMountedOpenShown(true)}
            >
              Render Modal
            </Button>

            {isMountedOpenShown && (
              <Modal
                size="sm"
                isOpen
                onClose={() => setIsMountedOpenShown(false)}
              >
                <ModalHeader>
                  <ModalTitle>Langsung Terbuka</ModalTitle>
                </ModalHeader>
                <ModalBody>
                  <Text variant="t1" className="text-gray-800">
                    Modal ini dirender dengan `isOpen` sudah `true`. Tekan Esc
                    untuk menutup.
                  </Text>
                </ModalBody>
              </Modal>
            )}
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Tooltip di Dalam Modal" code={exampleTooltip}>
            <TooltipInModalDemo />
          </MainSection>
          <MainSection title="Fokus Awal dan Kembali" code={exampleFocus}>
            <FocusDemo />
          </MainSection>
          <MainSection
            title="Pratinjau Lampiran di Dalam Modal"
            code={examplePreview}
          >
            <PreviewInModalDemo />
          </MainSection>
        </GridWrapper>

        <Footer
          title="Modal"
          backTo="/playground/chip"
          backToTitle="Chip"
          nextTo="/playground/progress-bar"
          nextToTitle="Progress Bar"
        />
      </div>
    </>
  );
}

const exampleTooltip = dedent(`
  <Modal isOpen={open} onClose={close} title="Bagikan dokumen">
    <ModalBody>
      <Input label="Email" tooltip="Dipakai untuk mengirim undangan" />
      <Button tooltip="Tautan berlaku 7 hari">Salin tautan</Button>
    </ModalBody>
  </Modal>
`);

function TooltipInModalDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Buka modal bertooltip</Button>
      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        title="Bagikan dokumen"
      >
        <ModalBody className="flex flex-col items-start gap-4">
          <Input label="Email" tooltip="Dipakai untuk mengirim undangan" />
          <Button tooltip="Tautan berlaku 7 hari">Salin tautan</Button>
        </ModalBody>
      </Modal>
    </>
  );
}

const exampleFocus = dedent(`
  // Fokus masuk ke dialog, atau ke elemen ber-autoFocus bila ada.
  // Setelah ditutup, fokus kembali ke tombol pembukanya.
  {open && (
    <Modal isOpen onClose={close} title="Ubah nama">
      <ModalBody>
        <Input label="Nama" autoFocus />
      </ModalBody>
    </Modal>
  )}
`);

function FocusDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Ubah nama</Button>
      {open && (
        <Modal isOpen onClose={() => setOpen(false)} title="Ubah nama">
          <ModalBody>
            <Input label="Nama" autoFocus />
          </ModalBody>
        </Modal>
      )}
    </>
  );
}

const examplePreview = dedent(`
  // Esc pertama menutup pratinjau, Esc berikutnya baru menutup modal.
  <Modal isOpen={open} onClose={close} title="Lampiran">
    <ModalBody>
      <Button onClick={bukaPratinjau}>Lihat logo.svg</Button>
      <ModalPreviewAttachment
        open={{ isOpen: preview, isVisible: preview }}
        onClose={tutupPratinjau}
        src="/logo.svg"
        name="logo.svg"
        type="image/svg+xml"
      />
    </ModalBody>
  </Modal>
`);

function PreviewInModalDemo() {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Buka lampiran</Button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Lampiran">
        <ModalBody className="flex flex-col items-start gap-3">
          <Text
            variant="t1"
            className="text-gray-800"
            value="Buka pratinjau, lalu tekan Esc dua kali."
          />
          <Button variant="outline" onClick={() => setPreview(true)}>
            Lihat logo.svg
          </Button>
          <ModalPreviewAttachment
            open={{ isOpen: preview, isVisible: preview }}
            onClose={() => setPreview(false)}
            src="/logo.svg"
            name="logo.svg"
            type="image/svg+xml"
          />
        </ModalBody>
      </Modal>
    </>
  );
}
