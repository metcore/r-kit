// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  OUTPUT_PATH,
  buildRichTextCss,
  renderModule,
} from '../scripts/build-rich-text-css.ts';

describe('RICH_TEXT_CONTENT_CSS', () => {
  const css = buildRichTextCss();

  it('file hasil generate sama dengan sumber CSS editor', () => {
    assert.equal(
      readFileSync(OUTPUT_PATH, 'utf8'),
      renderModule(css),
      'jalankan `npm run build:rich-text-css` lalu commit hasilnya'
    );
  });

  it('memakai aturan isi editor dengan awalan body ber-specificity 0', () => {
    assert.ok(!css.includes('.tiptap'));
    assert.ok(css.includes(':where(body) h1{'));
    assert.ok(
      css.includes(":where(body) table[data-bordered='true'] td"),
      'border tabel ikut'
    );
  });

  it('tidak membawa aturan khusus editor', () => {
    assert.ok(!css.includes('selectedCell'));
    assert.ok(!css.includes('column-resize-handle'));
    assert.ok(!css.includes('custom-drag-handle'));
  });
});
