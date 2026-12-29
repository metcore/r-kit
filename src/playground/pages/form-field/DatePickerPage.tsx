import dedent from 'dedent';
import { useState } from 'react';
import { Button } from '../../../components/button';
import {
  DatePicker,
  formatDateToString,
  type DateRange,
} from '../../../components/date-picker';
import { Icon } from '../../../components/icons';
import { Text } from '../../../components/text';
import { Modal, ModalBody, ModalFooter } from '../../../components/modal';
import illust from '../../../assets/images/forms.png';
import Footer from '../../components/Footer';
import GridWrapper from '../../components/GridWrapper';
import HeroSection from '../../components/HeroSection';
import MainSection from '../../components/MainSection';

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(date.getDate() + days);
  return next;
};

export default function DatePickerPage() {
  const [singleValue, setSingleValue] = useState<Date | null>(new Date());
  const [singleMonthNameValue, setSingleMonthNameValue] = useState<Date | null>(
    null
  );
  const [rangeValue, setRangeValue] = useState<DateRange>({
    start: addDays(new Date(), -6),
    end: new Date(),
  });
  const [open, setOpen] = useState(false);
  const [errorValue, setErrorValue] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalValue, setModalValue] = useState<Date | null>(null);
  const [modalRangeValue, setModalRangeValue] = useState<DateRange>({
    start: null,
    end: null,
  });

  const minDate = new Date();
  const maxDate = addDays(new Date(), 7);

  const errorExample = dedent(`
      <DatePicker
        label="Tanggal mulai"
        errorMessages="Tanggal mulai wajib diisi"
        value={errorValue}
        onChange={setErrorValue}
      />
    `);

  const disabledExample = dedent(`
      // Kalender tidak bisa dibuka dan tombol hapus disembunyikan.
      <DatePicker label="Tanggal mulai" value={value} disabled isClearable />
      <DatePicker mode="range" label="Periode" rangeValue={range} disabled />
      <DatePicker disabled trigger={<Button>Pick a deadline</Button>} />
    `);

  const insideModalExample = dedent(`
      // Kalender tampil di atas Modal beserta overlay-nya.
      <Modal isOpen={open} onClose={() => setOpen(false)} title="Jadwalkan">
        <ModalBody>
          <DatePicker label="Tanggal" value={value} onChange={setValue} />
          <DatePicker
            label="Periode"
            mode="range"
            rangeValue={range}
            onRangeChange={setRange}
          />
        </ModalBody>
      </Modal>
    `);

  const defaultExample = dedent(`
      <DatePicker
        format="DD-MM-YYYY"
        value={singleValue}
        onChange={setSingleValue}
      />
    `);

  const customeFormatExample = dedent(`
      <DatePicker
        format="DD MMM YYYY"
        value={singleMonthNameValue}
        onChange={setSingleMonthNameValue}
      />
    `);

  const rangeExample = dedent(`
      // Di layar sempit panel otomatis memakai satu kalender
      <DatePicker
        format="DD-MM-YYYY"
        mode="range"
        value={rangeValue}
        onChange={setRangeValue}
      />
    `);

  const languageExample = dedent(`
      // Semua teks statis (tombol, pintasan, nama bulan & hari) satu bahasa
      <DatePicker mode="range" language="id" rangeValue={rangeValue} onRangeChange={setRangeValue} />
      <DatePicker mode="range" language="en" rangeValue={rangeValue} onRangeChange={setRangeValue} />
    `);

  const shortcutLabelsExample = dedent(`
      <DatePicker
        mode="range"
        rangeValue={rangeValue}
        onRangeChange={setRangeValue}
        shortcutLabels={{
          lastWeek: 'Pekan lalu',
          last7Days: '7 hari ke belakang',
        }}
      />
    `);

  const dayNameExample = dedent(`
      <DatePicker
        label="Tanggal quotation"
        language="id"
        format="dddd, DD MMMM YYYY"
      />
      <DatePicker
        label="Quotation date"
        language="en"
        format="dddd, DD MMMM YYYY"
      />
    `);

  const customeTriggerExample = dedent(`
      <DatePicker
        align="end"
        format="DD MMMM YYYY"
        trigger={
          <Button variant="outline" color="gray" className="w-full">
            <Icon name="calendar" />
            Pick a deadline
          </Button>
        }
      />
    `);

  const minMaxExample = dedent(`
      <DatePicker
        format="DD-MM-YYYY"
        minDate={minDate}
        maxDate={maxDate}
        disabledDateClassName="text-gray-400"
      />
    `);

  const controlledOpenStateExample = dedent(`
      <div className="flex flex-col gap-3">
        <Button
          variant="outline"
          color="gray"
          className="w-fit"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? 'Close Calendar' : 'Open Calendar'}
        </Button>
        <DatePicker
          open={open}
          onOpenChange={setOpen}
          format="MM/DD/YYYY"
        />
      </div>`);

  return (
    <>
      <HeroSection
        illust={illust}
        title="Form"
        subtitle="Date Picker"
        description="Digunakan untuk memilih tanggal secara akurat menggunakan tampilan kalender yang interaktif."
      />

      <div className="flex flex-col gap-4">
        <GridWrapper>
          <MainSection title="Single Date (Default)" code={defaultExample}>
            <div className="flex flex-col gap-3">
              <DatePicker
                autoWidth
                label="Label"
                isClearable
                format="DD-MM-YYYY"
                value={singleValue}
                onChange={setSingleValue}
              />
              <p className="text-xs text-gray-500">
                Selected:{' '}
                {singleValue ? singleValue.toLocaleDateString('id-ID') : '-'}
              </p>
            </div>
          </MainSection>

          <MainSection
            title="Single Date (Custom Format)"
            code={customeFormatExample}
          >
            <div className="flex flex-col gap-3">
              <DatePicker
                placeholder="Work Estimate"
                format="DD MMM YYYY"
                value={singleMonthNameValue}
                onChange={setSingleMonthNameValue}
                isClearable={true}
              />
              <p className="text-xs text-gray-500">
                Selected:{' '}
                {singleMonthNameValue
                  ? singleMonthNameValue.toLocaleDateString('id-ID')
                  : '-'}
              </p>
            </div>
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Range Date" code={rangeExample}>
            <div className="flex flex-col gap-3">
              <DatePicker
                isClearable
                mode="range"
                format="DD-MM-YYYY"
                rangeValue={{
                  start: new Date(
                    formatDateToString(rangeValue?.start, 'YYYY-MM-DD')
                  ),
                  end: new Date(
                    formatDateToString(rangeValue?.end, 'YYYY-MM-DD')
                  ),
                }}
                onRangeChange={setRangeValue}
              />
              <p className="text-xs text-gray-500">
                Range: {rangeValue.start?.toLocaleDateString('id-ID') ?? '-'} -{' '}
                {rangeValue.end?.toLocaleDateString('id-ID') ?? '-'}
              </p>
            </div>
          </MainSection>

          <MainSection title="Custom Trigger" code={customeTriggerExample}>
            <DatePicker
              align="end"
              format="DD MMMM YYYY"
              trigger={
                <Button variant="outline" color="gray" className="w-full">
                  <Icon name="calendar" />
                  Pick a deadline
                </Button>
              }
            />
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Format dengan Nama Hari" code={dayNameExample}>
            <div className="flex flex-col gap-3">
              <DatePicker
                label="Tanggal quotation"
                language="id"
                format="dddd, DD MMMM YYYY"
              />
              <DatePicker
                label="Quotation date"
                language="en"
                format="dddd, DD MMMM YYYY"
              />
            </div>
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="With Min & Max Date" code={minMaxExample}>
            <DatePicker
              format="DD/MM/YYYY"
              minDate={minDate}
              maxDate={maxDate}
              disabledDateClassName="text-gray-400"
            />
          </MainSection>

          <MainSection
            title="Controlled Open State"
            code={controlledOpenStateExample}
          >
            <div className="flex flex-col gap-3">
              <Button
                variant="outline"
                color="gray"
                className="w-fit"
                onClick={() => setOpen((prev) => !prev)}
              >
                {open ? 'Close Calendar' : 'Open Calendar'}
              </Button>
              <DatePicker
                open={open}
                onOpenChange={setOpen}
                format="MM/DD/YYYY"
              />
            </div>
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Error State" code={errorExample}>
            <DatePicker
              label="Tanggal mulai"
              errorMessages="Tanggal mulai wajib diisi"
              value={errorValue}
              onChange={setErrorValue}
            />
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Disabled" code={disabledExample}>
            <div className="flex flex-col gap-4">
              <DatePicker
                label="Tanggal mulai"
                value={singleValue}
                onChange={setSingleValue}
                disabled
                isClearable
              />
              <DatePicker
                mode="range"
                label="Periode"
                rangeValue={rangeValue}
                onRangeChange={setRangeValue}
                disabled
              />
              <DatePicker
                disabled
                trigger={
                  <Button variant="outline" color="gray" className="w-full">
                    <Icon name="calendar" />
                    Pick a deadline
                  </Button>
                }
              />
            </div>
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Di Dalam Modal" code={insideModalExample}>
            <Button onClick={() => setIsModalOpen(true)}>Buka Modal</Button>
            <Modal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
              title="Jadwalkan"
              size="sm"
            >
              <ModalBody className="flex flex-col gap-4">
                <DatePicker
                  label="Tanggal"
                  value={modalValue}
                  onChange={setModalValue}
                />
                <DatePicker
                  label="Periode"
                  mode="range"
                  rangeValue={modalRangeValue}
                  onRangeChange={setModalRangeValue}
                />
              </ModalBody>
              <ModalFooter>
                <Button onClick={() => setIsModalOpen(false)}>Simpan</Button>
              </ModalFooter>
            </Modal>
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Bahasa (language)" code={languageExample}>
            <div className="flex flex-col gap-4">
              <DatePicker
                mode="range"
                language="id"
                label="Periode (id)"
                rangeValue={rangeValue}
                onRangeChange={setRangeValue}
              />
              <DatePicker
                mode="range"
                language="en"
                label="Period (en)"
                rangeValue={rangeValue}
                onRangeChange={setRangeValue}
              />
            </div>
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Teks Pintasan" code={shortcutLabelsExample}>
            <DatePicker
              mode="range"
              label="Periode"
              rangeValue={rangeValue}
              onRangeChange={setRangeValue}
              shortcutLabels={{
                lastWeek: 'Pekan lalu',
                last7Days: '7 hari ke belakang',
              }}
            />
          </MainSection>
        </GridWrapper>

        <GridWrapper>
          <MainSection title="Tanggal Diketik" code={exampleTyping}>
            <TypingDemo />
          </MainSection>
        </GridWrapper>

        <Footer
          title="Date Picker"
          backTo="/playground/input-file"
          backToTitle="Input File"
          nextTo="/playground/radio-button"
          nextToTitle="Radio Button"
        />
      </div>
    </>
  );
}

const exampleTyping = dedent(`
  // Bisa diketik dengan atau tanpa pemisah: 15-01-2025 atau 15012025.
  <DatePicker value={tanggal} onChange={setTanggal} isClearable />
`);

function TypingDemo() {
  const [value, setValue] = useState<Date | null>(new Date(2025, 0, 15));

  return (
    <div className="flex flex-col gap-3">
      <DatePicker
        label="DD-MM-YYYY"
        value={value}
        onChange={setValue}
        isClearable
      />
      <DatePicker
        label="YYYY-MM-DD"
        format="YYYY-MM-DD"
        value={value}
        onChange={setValue}
        isClearable
      />
      <Text
        variant="t2"
        value={`Nilai: ${value ? formatDateToString(value, 'DD MMMM YYYY') : 'kosong'}`}
      />
    </div>
  );
}
