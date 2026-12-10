import { useRef, useState } from 'react';
import dedent from 'dedent';
import illust from '../../../assets/images/forms.png';
import {
  Button,
  RichTextContent,
  TextEditor,
  type TextEditorRef,
} from '../../../clients';
import GridWrapper from '../../components/GridWrapper';
import HeroSection from '../../components/HeroSection';
import MainSection from '../../components/MainSection';
import Footer from '../../components/Footer';

const richTextContentDemo = `<style>body{background:#fee2e2}</style>
<link rel="stylesheet" href="data:text/css,h2%7Bcolor:%23b91c1c%7D">
<h2>Judul merah dari &lt;link&gt;</h2>
<p id="cookie">Script belum jalan</p>
<script>
  var el = document.getElementById('cookie');
  try {
    el.textContent = 'Cookie terbaca: ' + JSON.stringify(document.cookie);
  } catch (e) {
    el.textContent = 'Script jalan, cookie halaman diblokir (' + e.name + ')';
  }
</script>
<img src="${illust}" alt="" style="max-width:240px">`;

const richTextContentExample = dedent`
  import { RichTextContent } from '@herca/r-kit/clients';

  // bawaan: isi tampil sama dengan di TextEditor
  <RichTextContent
    title="Tentang Kami"
    html={data.content}
    onHeightChange={(h) => setTinggi(h)}
  />

  // konten dengan CSS sendiri: CSS editor tidak dipakai (editorCss="auto"),
  // kecuali dipaksa dengan editorCss
  <RichTextContent
    html={data.content}
    stylesheets={['/build/content.css']}
  />

  // tombol layar penuh di pojok kanan atas, muncul saat di-hover
  <RichTextContent html={data.content} fullscreen />
`;

export default function TextEditorPage() {
  const [defaultValue, setDefaultValue] = useState('');
  // contoh style yang dulu hilang setelah bolak-balik mode kode
  const [advanceValue, setAdvanceValue] = useState(
    '<p>Buka mode kode lalu kembali: <span style="background-color: #fef08a; letter-spacing: 1px">span ber-latar</span>, <mark style="background-color: #bfdbfe; color: #1d4ed8">mark berwarna</mark>.</p><hr style="border-color: #f04438">'
  );
  const [uploadValue, setUploadValue] = useState('');
  const [validasiValue, setValidasiValue] = useState('');
  const [sizeValue, setSizeValue] = useState('');
  const [disabledValue, setDisabledValue] = useState(
    '<p>Konten ini tidak bisa diedit.</p>'
  );
  const [variableValue, setVariableValue] = useState('');
  // HTML gambar setelah data-* dibuang sanitizer backend (HTMLPurifier)
  const [sanitizedValue, setSanitizedValue] = useState(
    '<div><img src="/logo.svg" style="text-align:center;" alt="logo" width="120" /></div>'
  );
  const [sanitizedDirty, setSanitizedDirty] = useState(false);
  // HTML ber-<style> jadi satu blok; CSS-nya dikurung ke blok itu
  const [htmlBlockValue, setHtmlBlockValue] = useState(
    dedent(`
      <p>Paragraf biasa di luar blok.</p>
      <div class="about">
        <style>
          * { margin: 0; padding: 0; }
          body { font-family: sans-serif; }
          .wrapper { display: flex; gap: 16px; align-items: center; padding: 16px; border-radius: 12px; background: #fcf7f0; }
          .subtitle { color: #e3b077; font-weight: 500; }
          .title { font-size: 28px; color: #484848; font-weight: 600; }
          .wrapper a:hover { color: #e3b077; }
          @media (max-width: 640px) { .wrapper { flex-direction: column; } }
        </style>
        <main class="wrapper">
          <section>
            <h3 class="subtitle">About HERCA</h3>
            <h1 class="title">The Art of Elevating Aesthetic Standards</h1>
            <p>Klik dua kali blok ini untuk mengedit HTML-nya.</p>
          </section>
          <svg width="48" height="48" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#e3b077" /></svg>
        </main>
      </div>
    `)
  );

  // Preview diisi dari getHTML() editor, bukan dari seed mentah di atas:
  // seed belum dikurung CSS-nya, jadi `* { padding: 0 }` akan berlaku ke
  // seluruh halaman. Memuat value tidak memanggil onChange, jadi hasil
  // awalnya diambil lewat onCreate.
  const [htmlBlockOutput, setHtmlBlockOutput] = useState('');

  const editorRef = useRef<TextEditorRef>(null);

  const variables = [
    { label: 'nama_pelanggan', value: 'customer_name' },
    { label: 'nomor_invoice', value: 'invoice_number' },
    { label: 'total_tagihan', value: 'total_amount' },
  ];

  const sanitizedExample = dedent(`
    // <div> polos tanpa data-* tetap dikenali sebagai pembungkus gambar,
    // perataan dibaca dari text-align; onChange tidak terpanggil saat mount
    <TextEditor
      label="Hero Content"
      value={'<div><img src="/logo.svg" style="text-align:center;" alt="logo" /></div>'}
      onChange={(v) => setValue(v.getHTML())}
    />
  `);

  const languageExample = dedent(`
    // Tooltip toolbar, menu, dan modal bawaan berbahasa Indonesia
    <TextEditor label="Deskripsi" language="id" />
  `);

  const customLabelsExample = dedent(`
    <TextEditor
      label="Deskripsi"
      plugins={{
        toolbarLabels: { undo: 'Urungkan', redo: 'Ulangi', bold: 'Tebal' },
        inputTable: { labelTable: 'Tabel', labelAddTable: 'Tambah tabel' },
        inputAlignment: { labelAlignment: 'Perataan' },
      }}
    />
  `);

  const defaultExample = dedent(`
    <TextEditor
      label="Description"
      value={value}
      onChange={(v) => setValue(v.getHTML())}
    />
  `);

  const advanceExample = dedent(`
    <TextEditor
      label="Description"
      value={value}
      onChange={(v) => setValue(v.getHTML())}
      plugins={{
        showToolbar: {
          advance: true,
        },
      }}
    />
  `);

  const uploadExample = dedent(`
    <TextEditor
      label="Description"
      value={value}
      onChange={(v) => setValue(v.getHTML())}
      plugins={{
        showToolbar: {
          advance: true,
        },
        inputFile: {
          upload: {
            label: 'label',
            hint: 'hint',
            config: {
              url: 'https://stg.media.herca.id/api/upload',
              headers: {
                accept: 'application/json',
                'X-API-KEY': '19ee5d65cf71b64e5ed168dbf4817e89bc9024b90c499557',
              },
              maxSize: 5,
            },
          },
        },
      }}
    />
  `);

  const validasiExample = dedent(`
    <TextEditor
      required
      label="Description"
      hint="hint"
      description="description"
      errorMessages={'error message'}
      value={value}
      onChange={(v) => setValue(v.getHTML())}
    />
  `);

  const sizeExample = dedent(`
    <div className="flex flex-col gap-4">
      <TextEditor
        label="Small (sm)"
        size="sm"
        value={value}
        onChange={(v) => setValue(v.getHTML())}
      />
      <TextEditor
        label="Medium (md)"
        size="md"
        value={value}
        onChange={(v) => setValue(v.getHTML())}
      />
      <TextEditor
        label="Large (lg)"
        size="lg"
        value={value}
        onChange={(v) => setValue(v.getHTML())}
      />
    </div>
  `);

  const variableExample = dedent(`
    const editorRef = useRef<TextEditorRef>(null);

    return (
      <div className="flex gap-4">
        <TextEditor
          ref={editorRef}
          label="Description"
          value={value}
          onChange={(v) => setValue(v.getHTML())}
        />

        {variables?.data?.map((variable) => (
          <Button
            key={variable.value}
            color="gray"
            variant="tertiary"
            className="w-full justify-start"
            // cegah editor kehilangan seleksi saat tombol ditekan
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editorRef.current?.insertText(\`{{\${variable.label}}}\`)}
          >
            {\`{{\${variable.label}}}\`}
          </Button>
        ))}
      </div>
    );
  `);

  const htmlBlockExample = dedent(`
    // HTML ber-<style> (paste atau mode kode "Edit HTML")
    // disimpan utuh sebagai satu blok. getHTML() mengeluarkan
    // <div data-html-block="..."> dengan selector CSS yang dikurung.
    <TextEditor
      label="Description"
      value={value}
      onChange={(v) => setValue(v.getHTML())}
      plugins={{
        showToolbar: { advance: true },
        inputHtml: {
          modal: { title: 'Edit HTML' },
        },
      }}
    />

    // hasilnya aman dirender langsung di halaman
    <div dangerouslySetInnerHTML={{ __html: value }} />
  `);

  const disabledExample = dedent(`
    <TextEditor
      label="Description"
      disabled
      value={value}
      onChange={(v) => setValue(v.getHTML())}
    />
  `);

  return (
    <>
      <HeroSection
        illust={illust}
        title="Form"
        subtitle="Text Editor"
        description="Komponen untuk membuat dan mengedit konten rich text dengan format, struktur, dan elemen tambahan di luar input teks biasa."
      />

      <div className="flex flex-col gap-8">
        <GridWrapper>
          <MainSection
            title="Text Editor Tanpa Toolbar"
            code={'<TextEditor plugins={{ showToolbar: false }} />'}
            className="col-span-2"
          >
            <TextEditor
              label="Description"
              height={120}
              value="<p>Isi tetap di dalam kotak walau toolbar tidak ada.</p>"
              plugins={{ showToolbar: false }}
            />
          </MainSection>

          <MainSection
            title="Text Editor Toolbar Tidak Dilipat"
            code={'<TextEditor toolbarCollapsible={false} />'}
            className="col-span-2"
          >
            <TextEditor label="Description" toolbarCollapsible={false} />
          </MainSection>

          <MainSection
            title="Text Editor"
            code={defaultExample}
            className="col-span-2"
          >
            <TextEditor
              label="Description"
              height={'fit-content'}
              value={defaultValue}
              onChange={(v) => setDefaultValue(v.getHTML())}
            />
          </MainSection>

          <MainSection
            title="Text Editor Advance Toolbar"
            code={advanceExample}
            className="col-span-2"
          >
            <TextEditor
              label="Description"
              value={advanceValue}
              onChange={(v) => setAdvanceValue(v.getHTML())}
              plugins={{
                showToolbar: {
                  advance: true,
                },
              }}
            />
          </MainSection>

          <MainSection
            title="Text Editor Upload Gambar"
            code={uploadExample}
            className="col-span-2"
          >
            <TextEditor
              label="Description"
              value={uploadValue}
              onChange={(v) => setUploadValue(v.getHTML())}
              plugins={{
                showToolbar: {
                  advance: true,
                },
                inputFile: {
                  upload: {
                    label: 'label',
                    hint: 'hint',
                    config: {
                      url: 'https://stg.media.herca.id/api/upload',
                      headers: {
                        accept: 'application/json', // prettier-ignore
                        'X-API-KEY': '19ee5d65cf71b64e5ed168dbf4817e89bc9024b90c499557', //prettier-ignore
                      },
                      maxSize: 5,
                    },
                  },
                },
              }}
            />
          </MainSection>

          <MainSection
            title="Gambar dari HTML Tersanitasi"
            code={sanitizedExample}
            className="col-span-2"
          >
            <TextEditor
              label="Hero Content"
              hint={
                sanitizedDirty
                  ? 'Berubah (onChange terpanggil)'
                  : 'Belum berubah — memuat value tidak memanggil onChange'
              }
              value={sanitizedValue}
              onChange={(v) => {
                setSanitizedDirty(true);
                setSanitizedValue(v.getHTML());
              }}
            />
          </MainSection>

          <MainSection
            title="Text Editor Validasi"
            code={validasiExample}
            className="col-span-2"
          >
            <TextEditor
              required
              label="Description"
              hint="hint"
              description="description"
              errorMessages={'error message'}
              value={validasiValue}
              onChange={(v) => setValidasiValue(v.getHTML())}
            />
          </MainSection>

          <MainSection
            title="Text Editor Size"
            code={sizeExample}
            className="col-span-2"
          >
            <div className="flex flex-col gap-4">
              <TextEditor
                label="Small (sm)"
                size="sm"
                value={sizeValue}
                onChange={(v) => setSizeValue(v.getHTML())}
              />
              <TextEditor
                label="Medium (md)"
                size="md"
                value={sizeValue}
                onChange={(v) => setSizeValue(v.getHTML())}
              />
              <TextEditor
                label="Large (lg)"
                size="lg"
                value={sizeValue}
                onChange={(v) => setSizeValue(v.getHTML())}
              />
            </div>
          </MainSection>

          <MainSection
            title="Text Editor Insert Variable"
            code={variableExample}
            className="col-span-2"
          >
            <div className="flex gap-4">
              <div className="flex-1">
                <TextEditor
                  ref={editorRef}
                  label="Description"
                  value={variableValue}
                  onChange={(v) => setVariableValue(v.getHTML())}
                />
              </div>

              <div className="flex w-56 shrink-0 flex-col gap-2">
                {variables.map((variable) => (
                  <Button
                    key={variable.value}
                    color="gray"
                    variant="tertiary"
                    className="w-full justify-start"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      editorRef.current?.insertText(`{{${variable.label}}}`)
                    }
                  >
                    {`{{${variable.label}}}`}
                  </Button>
                ))}
              </div>
            </div>
          </MainSection>

          <MainSection
            title="Text Editor Blok HTML"
            code={htmlBlockExample}
            className="col-span-2"
          >
            <div className="flex flex-col gap-4">
              <TextEditor
                label="Description"
                value={htmlBlockValue}
                onCreate={(v) => setHtmlBlockOutput(v.getHTML())}
                onChange={(v) => {
                  setHtmlBlockValue(v.getHTML());
                  setHtmlBlockOutput(v.getHTML());
                }}
                plugins={{
                  showToolbar: { advance: true },
                  inputHtml: { modal: { title: 'Edit HTML' } },
                }}
              />
              <div className="rounded-xl border border-dashed border-gray-300 p-4">
                <p className="mb-2 text-sm text-gray-500">
                  Hasil getHTML() ditampilkan lewat RichTextContent (paragraf
                  ini tidak ikut kena CSS blok). Arahkan kursor ke hasilnya
                  untuk tombol layar penuh:
                </p>
                <RichTextContent
                  title="Hasil blok HTML"
                  html={htmlBlockOutput}
                  fullscreen
                />
              </div>
            </div>
          </MainSection>

          <MainSection
            title="RichTextContent"
            code={richTextContentExample}
            className="col-span-2"
          >
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-500">
                Konten di bawah memasang background merah ke body, stylesheet
                &lt;link&gt;, script, dan gambar. Halaman ini tidak ikut
                berubah; script tidak bisa membaca cookie halaman.
              </p>
              <RichTextContent
                title="Contoh konten"
                html={richTextContentDemo}
                baseCss="body{font-family:sans-serif;padding:12px}"
                wrapperClassName="rounded-xl border border-dashed border-gray-300"
              />
            </div>
          </MainSection>

          <MainSection
            title="Text Editor Disabled"
            code={disabledExample}
            className="col-span-2"
          >
            <TextEditor
              disabled
              label="Description"
              value={disabledValue}
              onChange={(v) => setDisabledValue(v.getHTML())}
            />
          </MainSection>

          <MainSection
            title="Text Editor Bahasa Indonesia"
            code={languageExample}
            className="col-span-2"
          >
            <TextEditor label="Deskripsi" language="id" />
          </MainSection>

          <MainSection
            title="Text Editor Label Kustom"
            code={customLabelsExample}
            className="col-span-2"
          >
            <TextEditor
              label="Deskripsi"
              plugins={{
                toolbarLabels: {
                  undo: 'Urungkan',
                  redo: 'Ulangi',
                  bold: 'Tebal',
                },
                inputTable: {
                  labelTable: 'Tabel',
                  labelAddTable: 'Tambah tabel',
                },
                inputAlignment: { labelAlignment: 'Perataan' },
              }}
            />
          </MainSection>
        </GridWrapper>

        <Footer
          title="Text Editor"
          backTo="/playground/slider"
          backToTitle="Slider"
          nextTo="/playground/text-area"
          nextToTitle="Text Area"
        />
      </div>
    </>
  );
}
