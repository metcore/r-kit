// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { addTrailingBreaks } from '../src/components/text-editor/helpers/trailing-breaks.ts';

describe('addTrailingBreaks (meniru trailing break ProseMirror)', () => {
  it('paragraf/heading kosong (Enter) diberi satu baris', () => {
    assert.equal(addTrailingBreaks('<p></p>'), '<p><br></p>');
    assert.equal(
      addTrailingBreaks('<h2 style="text-align: center"></h2>'),
      '<h2 style="text-align: center"><br></h2>'
    );
  });

  it('<br> di akhir blok (Shift+Enter) diberi satu baris tambahan', () => {
    assert.equal(addTrailingBreaks('<p>a<br></p>'), '<p>a<br><br></p>');
    assert.equal(addTrailingBreaks('<p><br></p>'), '<p><br><br></p>');
    assert.equal(addTrailingBreaks('<p>x<br><br></p>'), '<p>x<br><br><br></p>');
  });

  it('<br> di tengah dan blok berisi tidak berubah', () => {
    const html = '<p>baris<br>shift</p><p>teks</p><div></div><li></li>';
    assert.equal(addTrailingBreaks(html), html);
  });
});
