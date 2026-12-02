import { useMemo, type ComponentProps } from 'react';
import { hashHtmlBlockId, scopeStyleTagsTo } from './helpers/scope-css';

export const RICH_TEXT_CONTENT_ATTR = 'data-rich-text-content';

export interface RichTextContentProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'dangerouslySetInnerHTML'
> {
  /** HTML hasil TextEditor (atau konten lama) yang ditampilkan apa adanya. */
  html: string;
}

const STYLE_TAG = /<style\b/i;

/**
 * Menampilkan HTML rich text tanpa membocorkan `<style>` di dalamnya ke
 * halaman. Setiap selector di `<style>` dikurung ke pembungkus ini;
 * `:root`/`html`/`body` dipetakan ke pembungkus, jadi variabel CSS, reset
 * `*`, dan font konten cuma berlaku di dalamnya. `@import` dibuang.
 *
 * Beda dengan TextEditor `disabled`: HTML tidak diurai ulang ke skema
 * Tiptap, jadi tag seperti `<section>` tetap utuh.
 *
 * Tidak membersihkan HTML (atribut `on*`, `javascript:`); sanitasi tetap
 * tanggung jawab backend/pemanggil, sama seperti `dangerouslySetInnerHTML`.
 * `@font-face` dan nama `@keyframes` tetap global.
 */
export function RichTextContent({ html, ...props }: RichTextContentProps) {
  const content = useMemo(() => {
    if (!STYLE_TAG.test(html)) return { id: undefined, html };
    // id dari isi: deterministik, sama di server dan klien
    const id = hashHtmlBlockId(html);
    return {
      id,
      html: scopeStyleTagsTo(html, `[${RICH_TEXT_CONTENT_ATTR}="${id}"]`),
    };
  }, [html]);

  return (
    <div
      {...props}
      {...{ [RICH_TEXT_CONTENT_ATTR]: content.id }}
      dangerouslySetInnerHTML={{ __html: content.html }}
    />
  );
}
