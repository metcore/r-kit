// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPreviewKind } from '../src/components/modal/preview-kind.ts';

describe('getPreviewKind', () => {
  it('gambar, video, audio, dan PDF punya penampil', () => {
    assert.equal(getPreviewKind('image/png'), 'image');
    assert.equal(getPreviewKind('image/svg+xml'), 'image');
    assert.equal(getPreviewKind('video/mp4'), 'video');
    assert.equal(getPreviewKind('audio/mpeg'), 'audio');
    assert.equal(getPreviewKind('application/pdf'), 'pdf');
  });

  it('tipe tanpa penampil bawaan browser = none', () => {
    const xlsx =
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    assert.equal(getPreviewKind(xlsx), 'none');
    assert.equal(getPreviewKind('application/msword'), 'none');
    assert.equal(getPreviewKind('application/zip'), 'none');
  });

  it('CSV jadi tabel, teks lain jadi teks polos', () => {
    assert.equal(getPreviewKind('text/csv'), 'csv');
    assert.equal(getPreviewKind('text/plain'), 'text');
    assert.equal(getPreviewKind('text/markdown'), 'text');
    assert.equal(getPreviewKind('application/json'), 'text');
    assert.equal(getPreviewKind('application/xml'), 'text');
    assert.equal(getPreviewKind('text/html'), 'text');
    assert.equal(getPreviewKind('text/csv; charset=utf-8'), 'csv');
  });

  it('tipe kosong atau bukan MIME = none', () => {
    assert.equal(getPreviewKind(''), 'none');
    assert.equal(getPreviewKind(undefined), 'none');
    assert.equal(getPreviewKind(null), 'none');
    assert.equal(getPreviewKind('true'), 'none');
  });

  it('tidak peka huruf besar dan spasi', () => {
    assert.equal(getPreviewKind(' Image/PNG '), 'image');
    assert.equal(getPreviewKind('APPLICATION/PDF'), 'pdf');
  });
});
