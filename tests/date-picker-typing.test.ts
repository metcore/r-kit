// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { autoFormatDateInput } from '../src/components/date-picker/helpers.ts';
import type { DateFormat } from '../src/components/date-picker/type.ts';

/** Ketik satu per satu seperti pengguna, `<` = Backspace di ujung. */
const type = (keys: string, format: DateFormat, start = '') =>
  [...keys].reduce(
    (text, key) =>
      key === '<'
        ? autoFormatDateInput(text.slice(0, -1), format, true)
        : autoFormatDateInput(text + key, format),
    start
  );

describe('autoFormatDateInput', () => {
  const cases: [DateFormat, string, string][] = [
    ['DD-MM-YYYY', '15-01-2025', '15012025'],
    ['DD/MM/YYYY', '15/01/2025', '15012025'],
    ['YYYY-MM-DD', '2025-01-15', '20250115'],
    ['MM/DD/YYYY', '01/15/2025', '01152025'],
  ];

  for (const [format, full, digits] of cases) {
    it(`${format}: pemisah yang ikut diketik tidak ganda`, () => {
      assert.equal(type(full, format), full);
    });

    it(`${format}: angka saja mendapat pemisah otomatis`, () => {
      assert.equal(type(digits, format), full);
    });

    it(`${format}: tempel utuh, dengan atau tanpa pemisah`, () => {
      assert.equal(autoFormatDateInput(full, format), full);
      assert.equal(autoFormatDateInput(digits, format), full);
    });
  }

  it('pemisah otomatis bisa dihapus', () => {
    assert.equal(type('15', 'DD-MM-YYYY'), '15-');
    assert.equal(type('15<', 'DD-MM-YYYY'), '15');
    assert.equal(type('15<<', 'DD-MM-YYYY'), '1');
  });

  it('Backspace pada tanggal penuh hanya membuang satu angka', () => {
    assert.equal(type('<', 'DD-MM-YYYY', '15-01-2025'), '15-01-202');
    assert.equal(type('<6', 'DD-MM-YYYY', '15-01-2025'), '15-01-2026');
  });

  it('huruf dan angka berlebih dibuang', () => {
    assert.equal(type('1a5b012025999', 'DD-MM-YYYY'), '15-01-2025');
  });
});
