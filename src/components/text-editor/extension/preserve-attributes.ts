// extension/preserve-attributes.ts
import { Extension } from '@tiptap/core';

/**
 * Properti style yang sudah dikelola atribut lain di tiap tipe. Sisanya
 * (background-color di span, width/border di img, dst.) dulu dibuang.
 * Entri `prop:value` cuma melewati deklarasi dengan nilai persis itu.
 */
const OWNED_STYLE_PROPS: Record<string, string[]> = {
  textStyle: ['color', 'font-size', 'line-height'],
  // `color: inherit` ditulis ulang oleh HighlightMark sendiri
  highlight: ['background-color', 'color:inherit'],
  image: ['object-fit', 'text-align'],
};

/** Pecah isi atribut style per deklarasi; `;` di dalam kurung diabaikan. */
const splitDeclarations = (style: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of style) {
    if (char === '(') depth += 1;
    if (char === ')') depth = Math.max(0, depth - 1);
    if (char === ';' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter((p) => p.includes(':'));
};

const restStyle = (el: HTMLElement, owned: string[]): string | null => {
  const raw = el.getAttribute('style');
  if (raw === null) return null;
  const rest = splitDeclarations(raw).filter((decl) => {
    const colon = decl.indexOf(':');
    const prop = decl.slice(0, colon).trim().toLowerCase();
    const value = decl
      .slice(colon + 1)
      .trim()
      .toLowerCase();
    return !owned.includes(prop) && !owned.includes(`${prop}:${value}`);
  });
  return rest.length > 0 ? rest.join('; ') : null;
};

/**
 * Override parseHTML untuk semua node agar tidak drop atribut unknown
 */
export const PreserveAttributes = Extension.create({
  name: 'preserveAttributes',

  addGlobalAttributes() {
    return [
      {
        types: [
          'paragraph',
          'heading',
          'bulletList',
          'orderedList',
          'listItem',
          'blockquote',
          'codeBlock',
          'link',
          'button',
          'table',
          'tableRow',
          'tableCell',
          'tableHeader',
          'div',
          'horizontalRule',
          'iframe',
          'a',
          // mark: tanpa ini style di <strong>/<em>/... hilang waktu
          // keluar dari mode kode
          'bold',
          'italic',
          'underline',
          'strike',
          'code',
          'subscript',
        ],
        attributes: {
          style: {
            default: null,
            parseHTML: (el) => el.getAttribute('style'),
            renderHTML: (attrs) => {
              const style = attrs['style'] as string;
              return style ? { style } : {};
            },
          },
          class: {
            default: null,
            parseHTML: (el) => el.getAttribute('class'),
            renderHTML: (attrs) => {
              const cls = attrs['class'] as string;
              return cls ? { class: cls } : {};
            },
          },
          id: {
            default: null,
            parseHTML: (el) => el.getAttribute('id'),
            renderHTML: (attrs) => {
              const id = attrs['id'] as string;
              return id ? { id } : {};
            },
          },
          src: {
            default: null,
            parseHTML: (el) => el.getAttribute('src'),
            renderHTML: (attrs) => {
              const src = attrs['src'] as string;
              return src ? { src } : {};
            },
          },
          bordered: {
            default: null,
            parseHTML: (element) => {
              const val = element.getAttribute('data-bordered');
              if (val === null) return null;
              return val === 'true';
            },
            renderHTML: (attributes) => {
              if (attributes.bordered === null) return {};
              return {
                'data-bordered': String(attributes.bordered),
              };
            },
          },
        },
      },
      // Node/mark yang sudah punya atribut sendiri untuk sebagian properti
      // style (color, font-size, object-fit, ...). Yang disimpan cuma sisa
      // deklarasinya, supaya tidak bentrok dengan nilai dari toolbar.
      ...Object.entries(OWNED_STYLE_PROPS).map(([type, owned]) => ({
        types: [type],
        attributes: {
          style: {
            default: null,
            parseHTML: (el: HTMLElement) => restStyle(el, owned),
            renderHTML: (attrs: Record<string, unknown>) => {
              const style = attrs['style'] as string | null;
              return style !== null && style !== '' ? { style } : {};
            },
          },
        },
      })),
    ];
  },
});
