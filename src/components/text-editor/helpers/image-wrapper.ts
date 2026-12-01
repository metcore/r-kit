/**
 * Mengenali pembungkus gambar yang sudah kehilangan atribut `data-*`.
 *
 * Sanitizer umum (HTMLPurifier dkk.) membuang `data-image-wrapper` /
 * `data-align`, sehingga yang tersimpan cuma `<div><img …></div>`. Kalau div
 * polos itu diurai sebagai DivNode, ImageNode membungkusnya lagi dan setiap
 * siklus simpan → muat menambah satu `<div>`. Helper di sini dipakai untuk
 * melewati (`skip`) pembungkus seperti itu dan membaca ulang perataannya
 * dari style yang lolos sanitasi.
 */

export type ImageAlign = 'left' | 'center' | 'right';

const ALIGNS: readonly string[] = ['left', 'center', 'right'];

/** Properti style yang boleh ada di pembungkus gambar buatan editor. */
const WRAPPER_STYLE_PROPS = ['display', 'justify-content', 'text-align'];

const declarations = (style: string): [string, string][] =>
  style
    .split(';')
    .map((decl) => {
      const colon = decl.indexOf(':');
      if (colon === -1) return null;
      return [
        decl.slice(0, colon).trim().toLowerCase(),
        decl
          .slice(colon + 1)
          .trim()
          .toLowerCase(),
      ] as [string, string];
    })
    .filter((d): d is [string, string] => d !== null && d[0] !== '');

/**
 * Style div masih sebatas milik pembungkus gambar (kosong, atau cuma
 * display:flex / justify-content / text-align). Div dengan style lain
 * dianggap konten pengguna dan tetap jadi DivNode.
 */
export const isWrapperStyle = (style: string | null): boolean => {
  if (style === null) return true;
  return declarations(style).every(([prop, value]) => {
    if (!WRAPPER_STYLE_PROPS.includes(prop)) return false;
    return prop !== 'display' || value === 'flex' || value === 'block';
  });
};

/** Perataan dari `text-align` atau `justify-content`; null kalau tidak ada. */
export const alignFromStyle = (style: string | null): ImageAlign | null => {
  if (style === null) return null;
  for (const [prop, value] of declarations(style)) {
    if (prop === 'text-align' && ALIGNS.includes(value)) {
      return value as ImageAlign;
    }
    if (prop === 'justify-content') {
      if (value === 'flex-end' || value === 'end' || value === 'right')
        return 'right';
      if (value === 'center') return 'center';
      if (value === 'flex-start' || value === 'start' || value === 'left')
        return 'left';
    }
  }
  return null;
};

const hasOnlyWrapperAttributes = (el: Element): boolean =>
  Array.from(el.attributes).every(
    (attr) => attr.name === 'style' || attr.name.startsWith('data-')
  ) && isWrapperStyle(el.getAttribute('style'));

const hasText = (el: Element): boolean =>
  Array.from(el.childNodes).some(
    (child) => child.nodeType === 3 && (child.textContent ?? '').trim() !== ''
  );

/** `<img>` atau `<a><img></a>` tanpa isi lain. */
const isImageContent = (el: Element): boolean => {
  const tag = el.tagName.toLowerCase();
  if (tag === 'img') return el.hasAttribute('src');
  if (tag !== 'a' || hasText(el) || el.children.length !== 1) return false;
  return el.children[0].tagName.toLowerCase() === 'img';
};

/**
 * `<div>` (atau `<p>`) yang isinya cuma satu gambar, langsung atau lewat
 * rantai div pembungkus lain (data lama yang sudah terlanjur bertingkat).
 */
export const isImageWrapper = (el: Element): boolean => {
  const tag = el.tagName.toLowerCase();
  if (tag !== 'div' && tag !== 'p') return false;
  if (el.hasAttribute('data-image-wrapper')) return true;
  if (el.hasAttribute('data-html-block')) return false;
  if (!hasOnlyWrapperAttributes(el)) return false;
  if (hasText(el) || el.children.length !== 1) return false;
  const child = el.children[0];
  if (isImageContent(child)) return true;
  return child.tagName.toLowerCase() === 'div' && isImageWrapper(child);
};

/**
 * Perataan gambar: atribut editor dulu, lalu style `<img>`, lalu style
 * pembungkus terdekat yang masih bagian dari rantai pembungkus gambar.
 */
export const resolveImageAlign = (img: HTMLElement): ImageAlign => {
  const own = img.getAttribute('data-text-align');
  if (own !== null && ALIGNS.includes(own)) return own as ImageAlign;

  const tagged = img
    .closest('[data-image-wrapper]')
    ?.getAttribute('data-align');
  if (tagged != null && ALIGNS.includes(tagged)) return tagged as ImageAlign;

  const fromImg = alignFromStyle(img.getAttribute('style'));
  if (fromImg !== null) return fromImg;

  let parent = img.parentElement;
  if (parent?.tagName.toLowerCase() === 'a') parent = parent.parentElement;
  while (parent !== null && isImageWrapper(parent)) {
    const fromWrapper = alignFromStyle(parent.getAttribute('style'));
    if (fromWrapper !== null) return fromWrapper;
    parent = parent.parentElement;
  }
  return 'left';
};
