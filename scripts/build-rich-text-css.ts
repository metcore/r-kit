// Membuat string CSS isi rich text untuk iframe RichTextContent dari
// src/css/rich-text-content-reset.css + src/css/text-editor-content.css.
// Jalankan: npm run build:rich-text-css   (juga otomatis saat npm run build)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (path: string): string =>
  readFileSync(new URL(path, root), 'utf8');

export const OUTPUT_PATH = fileURLToPath(
  new URL(
    'src/components/text-editor/helpers/rich-text-content-css.generated.ts',
    root
  )
);

const minify = (css: string): string =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();

export function buildRichTextCss(): string {
  const reset = minify(read('src/css/rich-text-content-reset.css'));
  // Di iframe isi ada langsung di <body>; :where() membuat specificity
  // awalan 0, jadi CSS konten dan `baseCss` tetap menang
  const content = minify(read('src/css/text-editor-content.css')).replace(
    /\.tiptap\b/g,
    ':where(body)'
  );
  return reset + content;
}

export function renderModule(css: string): string {
  const escaped = css
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${');
  return (
    '// File ini dibuat oleh scripts/build-rich-text-css.ts, jangan diubah manual.\n' +
    '// Sumber: src/css/rich-text-content-reset.css + src/css/text-editor-content.css\n' +
    `export const RICH_TEXT_CONTENT_CSS = \`${escaped}\`;\n`
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(OUTPUT_PATH, renderModule(buildRichTextCss()));
  console.log(`rich text CSS → ${OUTPUT_PATH}`);
}
