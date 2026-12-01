// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  alignFromStyle,
  isWrapperStyle,
} from '../src/components/text-editor/helpers/image-wrapper.ts';

describe('isWrapperStyle', () => {
  it('menerima div tanpa style (sisa sanitasi HTMLPurifier)', () => {
    assert.equal(isWrapperStyle(null), true);
    assert.equal(isWrapperStyle(''), true);
  });

  it('menerima style bawaan pembungkus gambar', () => {
    assert.equal(
      isWrapperStyle('display: flex; justify-content: flex-start;'),
      true
    );
    assert.equal(isWrapperStyle('text-align:center'), true);
  });

  it('menolak div yang punya style milik pengguna', () => {
    assert.equal(isWrapperStyle('padding: 20px'), false);
    assert.equal(isWrapperStyle('display:flex; background: red'), false);
    assert.equal(isWrapperStyle('display: grid'), false);
  });
});

describe('alignFromStyle', () => {
  it('membaca text-align', () => {
    assert.equal(
      alignFromStyle('text-align: center; object-fit: contain'),
      'center'
    );
    assert.equal(alignFromStyle('text-align:right;'), 'right');
  });

  it('membaca justify-content pembungkus flex', () => {
    assert.equal(
      alignFromStyle('display:flex;justify-content:flex-end;'),
      'right'
    );
    assert.equal(
      alignFromStyle('display: flex; justify-content: center'),
      'center'
    );
    assert.equal(
      alignFromStyle('display:flex;justify-content:flex-start'),
      'left'
    );
  });

  it('null kalau tidak ada info perataan', () => {
    assert.equal(alignFromStyle(null), null);
    assert.equal(alignFromStyle('object-fit: contain'), null);
    assert.equal(alignFromStyle('text-align: justify'), null);
  });
});
