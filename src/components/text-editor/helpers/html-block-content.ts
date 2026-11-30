import { HTML_BLOCK_ATTR } from './scope-css';

const REMOVED_TAGS = [
  'script',
  'meta',
  'title',
  'link',
  'base',
  'iframe',
  'object',
  'embed',
  'frame',
  'frameset',
];

const URL_ATTRS = ['href', 'src', 'xlink:href', 'action', 'formaction'];

const isDangerousUrl = (value: string) => {
  // spasi/kontrol di tengah skema tetap diterima browser (`java\nscript:`)
  // eslint-disable-next-line no-control-regex
  const normalized = value.replace(/[\s\u0000-\u001f]/g, '').toLowerCase();
  return (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html')
  );
};

/**
 * Bersihkan isi blok HTML: buang elemen yang bisa menjalankan script atau
 * mengubah dokumen di luar blok, atribut `on*`, dan URL `javascript:`.
 * SVG dipertahankan.
 */
export const sanitizeHtmlBlock = (html: string): string => {
  const template = document.createElement('template');
  template.innerHTML = html;
  const root = template.content;

  root.querySelectorAll(REMOVED_TAGS.join(',')).forEach((el) => el.remove());
  root.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      if (
        name.startsWith('on') ||
        name === 'srcdoc' ||
        (URL_ATTRS.includes(name) && isDangerousUrl(attr.value))
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });

  return template.innerHTML.trim();
};

/** Elemen ini (atau turunannya) punya `<style>` yang belum masuk blok HTML. */
const hasLooseStyle = (node: Node) => {
  if (!(node instanceof Element)) return false;
  if (node.matches(`[${HTML_BLOCK_ATTR}]`)) return false;
  if (node.matches('style')) return true;
  return Array.from(node.querySelectorAll('style')).some(
    (style) => style.closest(`[${HTML_BLOCK_ATTR}]`) === null
  );
};

/**
 * HTML dari mode kode / prop `value` yang punya `<style>` di luar blok
 * HTML: elemen level atas mulai dari yang memuat `<style>` itu sampai akhir
 * (atau sampai blok HTML berikutnya) dibungkus jadi satu blok HTML. Tanpa
 * ini Tiptap membuang `<style>`-nya. HTML lain dikembalikan apa adanya.
 */
export const wrapLooseStyles = (html: string): string => {
  if (!/<style\b/i.test(html)) return html;

  const template = document.createElement('template');
  template.innerHTML = html;
  const nodes = Array.from(template.content.childNodes);
  if (!nodes.some(hasLooseStyle)) return html;

  const out = document.createElement('div');
  let group: HTMLElement | null = null;
  nodes.forEach((node) => {
    if (node instanceof Element && node.matches(`[${HTML_BLOCK_ATTR}]`)) {
      group = null;
      out.appendChild(node);
      return;
    }
    if (group === null && hasLooseStyle(node)) {
      group = document.createElement('div');
      group.setAttribute(HTML_BLOCK_ATTR, '');
      out.appendChild(group);
    }
    (group ?? out).appendChild(node);
  });
  return out.innerHTML;
};

/**
 * Isi clipboard yang harus jadi blok HTML, atau `null` untuk paste biasa.
 * - `text/plain` berupa kode HTML ber-`<style>`: salinan dari editor kode
 *   (VS Code dkk.), yang `text/html`-nya cuma span berwarna.
 * - `text/html` yang memuat elemen `<style>` sungguhan.
 */
export const htmlBlockFromClipboard = (
  data: DataTransfer | null
): string | null => {
  if (data === null) return null;

  const text = data.getData('text/plain').trim();
  if (text.startsWith('<') && /<style\b/i.test(text)) return text;

  const html = data.getData('text/html');
  if (!/<style\b/i.test(html)) return null;

  // `<style>` di <head> diabaikan: Word/Excel selalu menaruh style mso di
  // sana, dan paste dari situ harus tetap jadi paste biasa
  const doc = new DOMParser().parseFromString(html, 'text/html');
  if (doc.body.querySelector('style') === null) return null;
  return doc.body.innerHTML.replace(/<!--(?:Start|End)Fragment-->/g, '').trim();
};
