// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPreviewNames } from '../src/components/file-view/helpers.ts';

describe('getPreviewNames', () => {
  it('tanpa name: judul dan nama unduhan = nama dari src (perilaku lama)', () => {
    assert.deepEqual(getPreviewNames('hv7xu5ADSebwvYaQ.png'), {
      title: 'hv7xu5ADSebwvYaQ.png',
      downloadName: 'hv7xu5ADSebwvYaQ.png',
    });
    assert.deepEqual(getPreviewNames('file.pdf', null), {
      title: 'file.pdf',
      downloadName: 'file.pdf',
    });
    assert.deepEqual(getPreviewNames(''), { title: '', downloadName: '' });
  });

  it('dengan name: judul modal = name', () => {
    const names = getPreviewNames(
      'hv7xu5ADSebwvYaQ.png',
      'Screenshot 2026-11-27 at 09.21.21.png'
    );
    assert.equal(names.title, 'Screenshot 2026-11-27 at 09.21.21.png');
    assert.equal(names.downloadName, 'Screenshot 2026-11-27 at 09.21.21.png');
  });

  it('name tanpa ekstensi: judul apa adanya, unduhan diberi ekstensi src', () => {
    assert.deepEqual(getPreviewNames('a1b2.pdf', 'Kontrak Kerja Sama 2026'), {
      title: 'Kontrak Kerja Sama 2026',
      downloadName: 'Kontrak Kerja Sama 2026.pdf',
    });
    // titik di tengah nama bukan ekstensi yang sama
    assert.equal(
      getPreviewNames('a1b2.pdf', 'Laporan v1.2').downloadName,
      'Laporan v1.2.pdf'
    );
    // ekstensi beda huruf besar/kecil tetap dianggap sama
    assert.equal(getPreviewNames('x.png', 'Foto.PNG').downloadName, 'Foto.PNG');
  });

  it('src tanpa ekstensi: name dipakai apa adanya', () => {
    assert.deepEqual(getPreviewNames('file', 'Lampiran'), {
      title: 'Lampiran',
      downloadName: 'Lampiran',
    });
  });

  it('name string kosong tetap dihormati (sama seperti kartu)', () => {
    assert.deepEqual(getPreviewNames('x.png', ''), {
      title: '',
      downloadName: 'x.png',
    });
  });
});
