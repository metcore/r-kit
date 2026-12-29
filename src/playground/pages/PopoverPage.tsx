import { useState } from 'react';
import dedent from 'dedent';
import {
  Modal,
  ModalBody,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Input,
  Select,
} from '../../clients';
import { Button } from '../../components/button';
import { ButtonIcon } from '../../components/button-icon/button-icon';
import { Text } from '../../components/text';
import illust from '../../assets/images/navigation.png';
import GridWrapper from '../components/GridWrapper';
import HeroSection from '../components/HeroSection';
import MainSection from '../components/MainSection';
import Footer from '../components/Footer';

const exampleBasic = dedent(`
  import {
    Popover,
    PopoverTrigger,
    PopoverContent,
  } from '@herca/r-kit/clients';

  <Popover>
    <PopoverTrigger>
      <ButtonIcon icon="bell" aria-label="Notifikasi" />
    </PopoverTrigger>

    <PopoverContent align="start" className="w-72">
      <p>Pengajuan cuti disetujui</p>
      <Button size="sm">Tandai sudah dibaca</Button>
    </PopoverContent>
  </Popover>
`);

const exampleForm = dedent(`
  const [open, setOpen] = useState(false);

  <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger>
      <Button variant="outline">Saring</Button>
    </PopoverTrigger>

    <PopoverContent className="flex w-72 flex-col gap-3">
      <Input label="Nama" />
      <Select label="Status" options={STATUS} />
      <Button onClick={() => setOpen(false)}>Terapkan</Button>
    </PopoverContent>
  </Popover>
`);

const examplePosition = dedent(`
  <PopoverContent side="right" align="start">...</PopoverContent>
`);

const exampleModal = dedent(`
  // Esc pertama menutup panel, Esc berikutnya baru menutup modal.
  <Modal isOpen={open} onClose={close} title="Pengaturan">
    <ModalBody>
      <Popover>
        <PopoverTrigger>
          <Button variant="outline">Buka panel</Button>
        </PopoverTrigger>
        <PopoverContent>...</PopoverContent>
      </Popover>
    </ModalBody>
  </Modal>
`);

const STATUS = [
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Nonaktif' },
];

const NOTIFICATIONS = [
  { title: 'Pengajuan cuti disetujui', time: '5 menit lalu' },
  { title: 'Slip gaji bulan ini sudah terbit', time: '2 jam lalu' },
];

function FilterDemo() {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>
        <Button variant="outline">Saring</Button>
      </PopoverTrigger>
      <PopoverContent className="flex w-72 flex-col gap-3">
        <Input label="Nama" />
        <Select label="Status" options={STATUS} />
        <Button onClick={() => setOpen(false)}>Terapkan</Button>
      </PopoverContent>
    </Popover>
  );
}

function ModalDemo() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Buka modal</Button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Pengaturan">
        <ModalBody>
          <Popover>
            <PopoverTrigger>
              <Button variant="outline">Buka panel</Button>
            </PopoverTrigger>
            <PopoverContent className="flex w-64 flex-col gap-3">
              <Input label="Nama tampilan" />
              <Button size="sm">Simpan</Button>
            </PopoverContent>
          </Popover>
        </ModalBody>
      </Modal>
    </>
  );
}

export default function PopoverPage() {
  return (
    <>
      <HeroSection
        illust={illust}
        title="Navigation"
        subtitle="Popover"
        description="Panel melayang untuk konten bebas, seperti notifikasi atau saringan."
      />

      <div className="flex flex-col gap-4">
        <GridWrapper>
          <MainSection title="Basic" code={exampleBasic}>
            <Popover>
              <PopoverTrigger>
                <ButtonIcon icon="bell" aria-label="Notifikasi" />
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="flex w-72 flex-col gap-3"
              >
                {NOTIFICATIONS.map((item) => (
                  <div key={item.title}>
                    <Text variant="t2" weight="semibold" value={item.title} />
                    <Text
                      variant="t3"
                      className="text-gray-700"
                      value={item.time}
                    />
                  </div>
                ))}
                <Button size="sm" variant="outline">
                  Tandai sudah dibaca
                </Button>
              </PopoverContent>
            </Popover>
          </MainSection>

          <MainSection title="Berisi Form (Terkendali)" code={exampleForm}>
            <FilterDemo />
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection
            title="Posisi"
            code={examplePosition}
            contentClassName="flex flex-wrap gap-3"
          >
            {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
              <Popover key={side}>
                <PopoverTrigger>
                  <Button color="gray" variant="outline">
                    {`side="${side}"`}
                  </Button>
                </PopoverTrigger>
                <PopoverContent side={side}>
                  <Text variant="t2" value={`Panel di sisi ${side}`} />
                </PopoverContent>
              </Popover>
            ))}
          </MainSection>

          <MainSection title="Di Dalam Modal" code={exampleModal}>
            <ModalDemo />
          </MainSection>
        </GridWrapper>

        <Footer
          title="Popover"
          backTo="/playground/dropdown"
          backToTitle="Dropdown"
          nextTo="/playground/breadcrumb"
          nextToTitle="Breadcrumb"
        />
      </div>
    </>
  );
}
