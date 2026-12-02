/**
 * Pengurung CSS untuk blok HTML di TextEditor. Modul murni (tanpa DOM),
 * supaya bisa dites lewat `node --test`.
 *
 * Berbasis teks, bukan CSSOM: CSSOM membuang diam-diam aturan/deklarasi
 * yang tidak dikenal browser yang sedang dipakai (prefix vendor, sintaks
 * baru), padahal hasilnya dipakai di semua browser pengunjung situs. Jadi
 * isi deklarasi `{ ... }` tidak pernah diurai ulang; yang diubah cuma teks
 * selector.
 */

export const HTML_BLOCK_ATTR = 'data-html-block';

/** Selector akar blok, mis. `[data-html-block="1a2b3c4d"]`. */
export const blockRootSelector = (id: string) => `[${HTML_BLOCK_ATTR}="${id}"]`;

/** Hash FNV-1a 32-bit, 8 karakter hex. Deterministik dari isi. */
export const hashHtmlBlockId = (input: string): string => {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
};

// at-rule berblok yang isinya berupa aturan biasa: diproses rekursif
const NESTED_AT_RULES = new Set([
  'media',
  'supports',
  'container',
  'layer',
  'document',
  '-moz-document',
  'scope',
  'starting-style',
]);

// at-rule pernyataan (diakhiri `;`) yang dibuang. `@import` bisa menarik
// CSS global dari luar.
const DROPPED_STATEMENTS = new Set(['import', 'charset', 'namespace']);

/** Lewati komentar/string mulai dari `i`; kembalikan indeks sesudahnya, atau -1. */
const skipCommentOrString = (css: string, i: number): number => {
  const ch = css[i];
  if (ch === '/' && css[i + 1] === '*') {
    const end = css.indexOf('*/', i + 2);
    return end === -1 ? css.length : end + 2;
  }
  if (ch === '"' || ch === "'") {
    let j = i + 1;
    while (j < css.length && css[j] !== ch) {
      if (css[j] === '\\') j++;
      j++;
    }
    return Math.min(j + 1, css.length);
  }
  return -1;
};

/** Indeks `}` penutup untuk `{` di `open`. */
const findBlockEnd = (css: string, open: number): number => {
  let depth = 0;
  let i = open;
  while (i < css.length) {
    const skipped = skipCommentOrString(css, i);
    if (skipped !== -1) {
      i = skipped;
      continue;
    }
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return css.length;
};

/** Pecah daftar selector per koma di luar kurung, komentar, dan string. */
const splitSelectors = (prelude: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  let i = 0;
  while (i < prelude.length) {
    const skipped = skipCommentOrString(prelude, i);
    if (skipped !== -1) {
      i = skipped;
      continue;
    }
    const ch = prelude[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(prelude.slice(start, i));
      start = i + 1;
    }
    i++;
  }
  parts.push(prelude.slice(start));
  return parts;
};

// spasi + komentar di depan/belakang selector dipertahankan apa adanya
const LEADING = /^(?:\s|\/\*[\s\S]*?\*\/)*/;
const TRAILING = /(?:\s|\/\*[\s\S]*?\*\/)*$/;

const mapSelectorList = (
  prelude: string,
  fn: (selector: string) => string
): string =>
  splitSelectors(prelude)
    .map((part) => {
      const lead = LEADING.exec(part)?.[0] ?? '';
      const body = part.slice(lead.length);
      const trail = TRAILING.exec(body)?.[0] ?? '';
      const core = body.slice(0, body.length - trail.length);
      return core === '' ? part : lead + fn(core) + trail;
    })
    .join(',');

const atRuleName = (prelude: string): string | null => {
  const trimmed = prelude.replace(LEADING, '');
  const match = /^@([-\w]+)/.exec(trimmed);
  return match ? match[1].toLowerCase() : null;
};

const transformRules = (css: string, fn: (selector: string) => string) => {
  let out = '';
  let i = 0;
  while (i < css.length) {
    let j = i;
    let end: '{' | ';' | null = null;
    let parens = 0;
    while (j < css.length) {
      const skipped = skipCommentOrString(css, j);
      if (skipped !== -1) {
        j = skipped;
        continue;
      }
      const ch = css[j];
      if (ch === '(') parens++;
      else if (ch === ')') parens--;
      else if (parens === 0 && (ch === '{' || ch === ';')) {
        end = ch;
        break;
      }
      j++;
    }

    const prelude = css.slice(i, j);
    if (end === null) {
      out += prelude;
      break;
    }

    const name = atRuleName(prelude);
    if (end === ';') {
      if (name === null || !DROPPED_STATEMENTS.has(name)) {
        out += prelude + ';';
      }
      i = j + 1;
      continue;
    }

    const close = findBlockEnd(css, j);
    const body = css.slice(j + 1, close);
    const closing = close < css.length ? '}' : '';
    if (name !== null) {
      out += NESTED_AT_RULES.has(name)
        ? `${prelude}{${transformRules(body, fn)}${closing}`
        : `${prelude}{${body}${closing}`;
    } else {
      out += `${mapSelectorList(prelude, fn)}{${body}${closing}`;
    }
    i = close + 1;
  }
  return out;
};

// html/body/:root di awal selector berarti akar blok
const ROOT_SELECTOR = /^(?:html|body|:root)(?=$|[\s>+~:.[#])/i;
const ROOT_CHAIN = /^\s+(?:body)(?=$|[\s>+~:.[#])/i;

const scopeSelectorTo = (selector: string, root: string) => {
  const match = ROOT_SELECTOR.exec(selector);
  if (match === null) return `${root} ${selector}`;
  let rest = selector.slice(match[0].length);
  // `html body .x`: body di dalam html sama-sama akar blok
  const chained = ROOT_CHAIN.exec(rest);
  if (chained !== null) rest = rest.slice(chained[0].length);
  return root + rest;
};

const unscopeSelector = (selector: string, id: string) => {
  const root = blockRootSelector(id);
  if (!selector.startsWith(root)) return selector;
  const rest = selector.slice(root.length);
  if (rest === '' || !/^\s/.test(rest)) return `body${rest}`;
  const inner = rest.replace(/^\s+/, '');
  // `body > .x` di-scope jadi `[..] > .x`; kombinator di depan berarti
  // selector itu dulunya berawal dari akar
  return /^[>+~]/.test(inner) ? `body${rest}` : inner;
};

/**
 * Tulis ulang setiap selector supaya cuma berlaku di dalam elemen `root`
 * (selector akar, mis. `[data-rich-text-content="1a2b3c4d"]`).
 * `:root`/`html`/`body` dipetakan ke akar itu.
 */
export const scopeCssTo = (css: string, root: string) =>
  transformRules(css, (s) => scopeSelectorTo(s, root));

/** Tulis ulang setiap selector supaya cuma berlaku di dalam blok `id`. */
export const scopeCss = (css: string, id: string) =>
  scopeCssTo(css, blockRootSelector(id));

/** Kebalikan `scopeCss`: kembalikan selector ke bentuk asli. */
export const unscopeCss = (css: string, id: string) =>
  transformRules(css, (s) => unscopeSelector(s, id));

const STYLE_TAG = /(<style\b[^>]*>)([\s\S]*?)(<\/style\s*>)/gi;

/** Terapkan `scopeCssTo` ke isi setiap `<style>` di potongan HTML. */
export const scopeStyleTagsTo = (html: string, root: string) =>
  html.replace(
    STYLE_TAG,
    (_, open: string, css: string, close: string) =>
      open + scopeCssTo(css, root) + close
  );

/** Terapkan `scopeCss` ke isi setiap `<style>` di potongan HTML. */
export const scopeStyleTags = (html: string, id: string) =>
  scopeStyleTagsTo(html, blockRootSelector(id));

/** Terapkan `unscopeCss` ke isi setiap `<style>` di potongan HTML. */
export const unscopeStyleTags = (html: string, id: string) =>
  html.replace(
    STYLE_TAG,
    (_, open: string, css: string, close: string) =>
      open + unscopeCss(css, id) + close
  );
