// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDateToString,
  getFormatConfig,
} from '../src/components/date-picker/helpers.ts';

const idMonths = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]; //prettier-ignore
const idDays = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']; //prettier-ignore

describe('formatDateToString dddd, DD MMMM YYYY', () => {
  it('memakai nama hari dan bulan bawaan (Inggris)', () => {
    assert.equal(
      formatDateToString(new Date(2025, 11, 20), 'dddd, DD MMMM YYYY'),
      'Saturday, 20 December 2025'
    );
  });

  it('memakai nama hari dan bulan dari parameter', () => {
    assert.equal(
      formatDateToString(
        new Date(2025, 11, 16),
        'dddd, DD MMMM YYYY',
        idMonths,
        idMonths,
        idDays
      ),
      'Selasa, 16 Desember 2025'
    );
  });

  it('mengembalikan string kosong untuk null', () => {
    assert.equal(formatDateToString(null, 'dddd, DD MMMM YYYY'), '');
  });

  it('punya placeholder sendiri', () => {
    assert.equal(
      getFormatConfig('dddd, DD MMMM YYYY').placeholder,
      'dddd, DD MMMM YYYY'
    );
  });
});
