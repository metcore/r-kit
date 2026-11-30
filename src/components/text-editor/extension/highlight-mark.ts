import { Highlight } from '@tiptap/extension-highlight';

/**
 * Highlight bawaan selalu menambahkan `color: inherit`, sehingga warna teks
 * yang ditulis di `<mark style="color: ...">` lewat mode kode ikut tertimpa.
 * `inherit` cuma dipasang kalau mark itu tidak membawa warna teks sendiri
 * (style sisanya disimpan PreserveAttributes).
 */
const HighlightMark = Highlight.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      color: {
        default: null,
        parseHTML: (element) =>
          element.getAttribute('data-color') ?? element.style.backgroundColor,
        renderHTML: (attributes) => {
          const color = attributes['color'] as string | null;
          if (color === null || color === '') return {};
          const style = (attributes['style'] as string | null) ?? '';
          const ownsTextColor = /(^|;)\s*color\s*:/i.test(style);
          return {
            'data-color': color,
            'style': ownsTextColor
              ? `background-color: ${color}`
              : `background-color: ${color}; color: inherit`,
          };
        },
      },
    };
  },
});

export default HighlightMark;
