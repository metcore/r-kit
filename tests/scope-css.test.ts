// Jalankan: npm run test   (node --test bawaan, tanpa dependency tambahan)
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  hashHtmlBlockId,
  scopeCss,
  scopeCssTo,
  scopeStyleTags,
  scopeStyleTagsTo,
  unscopeCss,
  unscopeStyleTags,
} from '../src/components/text-editor/helpers/scope-css.ts';

const P = '[data-html-block="abc"]';

describe('scopeCss', () => {
  it('memberi awalan ke setiap selector, termasuk daftar berkoma', () => {
    assert.equal(
      scopeCss('*,\n  *::before { box-sizing: border-box; }', 'abc'),
      `${P} *,\n  ${P} *::before { box-sizing: border-box; }`
    );
  });

  it('mengganti html/body/:root dengan akar blok', () => {
    assert.equal(
      scopeCss('html, body { height: 100%; }', 'abc'),
      `${P}, ${P} { height: 100%; }`
    );
    assert.equal(scopeCss('body > .x{}', 'abc'), `${P} > .x{}`);
    assert.equal(scopeCss(':root{--a:1}', 'abc'), `${P}{--a:1}`);
    assert.equal(scopeCss('html body .x{}', 'abc'), `${P} .x{}`);
    assert.equal(scopeCss('bodyx{}', 'abc'), `${P} bodyx{}`);
  });

  it('memproses @media secara rekursif dan menyalin @keyframes utuh', () => {
    const css =
      '@media (min-width: 768px) { .wrapper { flex-direction: row; } }' +
      '@keyframes spin { from { a: b } to { c: d } }';
    assert.equal(
      scopeCss(css, 'abc'),
      `@media (min-width: 768px) { ${P} .wrapper { flex-direction: row; } }` +
        '@keyframes spin { from { a: b } to { c: d } }'
    );
  });

  it('membuang @import dan tidak memecah koma di dalam :is()', () => {
    assert.equal(
      scopeCss('@import url("x.css");\n.a:is(.b, .c){}', 'abc'),
      `\n${P} .a:is(.b, .c){}`
    );
  });

  it('menyalin isi deklarasi persis, termasuk string dengan kurung kurawal', () => {
    const css = '.a { content: "}{"; -moz-x: 1 !important }';
    assert.equal(
      scopeCss(css, 'abc'),
      `${P} .a { content: "}{"; -moz-x: 1 !important }`
    );
  });

  it('komentar di depan aturan tetap di depan', () => {
    assert.equal(
      scopeCss('/* reset */\n  * { margin: 0 }', 'abc'),
      `/* reset */\n  ${P} * { margin: 0 }`
    );
  });
});

describe('unscopeCss', () => {
  it('kebalikan dari scopeCss dan stabil sejak putaran pertama', () => {
    const css =
      '/* x */ *, .list > li:hover span svg { color: white }\n' +
      'body { line-height: 1.5 }\nbody > .x {}\n:root:hover {}\n' +
      '@media (min-width: 1px) { .w { a: b } }';
    const once = unscopeCss(scopeCss(css, 'abc'), 'abc');
    assert.equal(
      once,
      '/* x */ *, .list > li:hover span svg { color: white }\n' +
        'body { line-height: 1.5 }\nbody > .x {}\nbody:hover {}\n' +
        '@media (min-width: 1px) { .w { a: b } }'
    );
    assert.equal(unscopeCss(scopeCss(once, 'abc'), 'abc'), once);
  });

  it('tidak menumpuk awalan', () => {
    const scoped = scopeCss('.a{}', 'abc');
    assert.equal(scopeCss(unscopeCss(scoped, 'abc'), 'abc'), scoped);
  });
});

describe('style tags', () => {
  it('cuma mengubah isi <style>', () => {
    const html = '<p class="a">.a{}</p><style type="text/css">.a{}</style>';
    const scoped = scopeStyleTags(html, 'abc');
    assert.equal(
      scoped,
      `<p class="a">.a{}</p><style type="text/css">${P} .a{}</style>`
    );
    assert.equal(unscopeStyleTags(scoped, 'abc'), html);
  });
});

describe('hashHtmlBlockId', () => {
  it('deterministik, 8 karakter hex', () => {
    assert.equal(hashHtmlBlockId('abc'), hashHtmlBlockId('abc'));
    assert.notEqual(hashHtmlBlockId('abc'), hashHtmlBlockId('abd'));
    assert.match(hashHtmlBlockId(''), /^[0-9a-f]{8}$/);
  });
});

describe('scopeCssTo (RichTextContent)', () => {
  const R = '[data-rich-text-content="abc"]';

  it('memetakan :root/html/body ke akar, selector lain diberi awalan', () => {
    assert.equal(
      scopeCssTo(':root{--primary-500:#c98a4e}', R),
      `${R}{--primary-500:#c98a4e}`
    );
    assert.equal(
      scopeCssTo('body{font-family:"DM Sans"}', R),
      `${R}{font-family:"DM Sans"}`
    );
    assert.equal(
      scopeCssTo('*,::before,::after{margin:0;padding:0}', R),
      `${R} *,${R} ::before,${R} ::after{margin:0;padding:0}`
    );
    assert.equal(scopeCssTo('a{color:inherit}', R), `${R} a{color:inherit}`);
  });

  it('membuang @import dan membiarkan @font-face', () => {
    assert.equal(
      scopeCssTo("@import url('x.css');@font-face{font-family:X}", R),
      '@font-face{font-family:X}'
    );
  });

  it('menscope semua <style> di HTML', () => {
    assert.equal(
      scopeStyleTagsTo('<style>img{display:block}</style><p>a</p>', R),
      `<style>${R} img{display:block}</style><p>a</p>`
    );
  });
});
