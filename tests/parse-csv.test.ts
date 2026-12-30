// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  detectDelimiter,
  parseCsv,
} from '../src/components/modal/parse-csv.ts';

describe('parseCsv', () => {
  it('baris dan kolom biasa', () => {
    assert.deepEqual(parseCsv('nama,umur\nBudi,30\nSiti,28\n'), [
      ['nama', 'umur'],
      ['Budi', '30'],
      ['Siti', '28'],
    ]);
  });

  it('nilai berkutip boleh berisi pemisah, baris baru, dan kutip ganda', () => {
    assert.deepEqual(
      parseCsv(
        'a,b\n"Jl. Sudirman, No. 1","dia bilang ""ya"""\n"baris 1\nbaris 2",x'
      ),
      [
        ['a', 'b'],
        ['Jl. Sudirman, No. 1', 'dia bilang "ya"'],
        ['baris 1\nbaris 2', 'x'],
      ]
    );
  });

  it('CRLF, BOM, dan baris kosong', () => {
    assert.deepEqual(parseCsv('\ufeffa,b\r\n1,2\r\n\r\n3,4'), [
      ['a', 'b'],
      ['1', '2'],
      ['3', '4'],
    ]);
  });

  it('kolom kosong tetap dihitung', () => {
    assert.deepEqual(parseCsv('a,,c\n,,\n'), [
      ['a', '', 'c'],
      ['', '', ''],
    ]);
  });

  it('pemisah titik koma (ekspor Excel Indonesia) dan tab', () => {
    assert.deepEqual(parseCsv('nama;gaji\nBudi;"5.000.000,50"\n'), [
      ['nama', 'gaji'],
      ['Budi', '5.000.000,50'],
    ]);
    assert.deepEqual(parseCsv('a\tb\n1\t2'), [
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('masukan kosong = tanpa baris', () => {
    assert.deepEqual(parseCsv(''), []);
    assert.deepEqual(parseCsv('\n\n'), []);
  });
});

describe('detectDelimiter', () => {
  it('hanya melihat baris pertama, di luar tanda kutip', () => {
    assert.equal(detectDelimiter('a;b;c\n1,2,3,4,5'), ';');
    assert.equal(detectDelimiter('"a;b;c",d\n'), ',');
    assert.equal(detectDelimiter('tanpa pemisah'), ',');
  });
});
