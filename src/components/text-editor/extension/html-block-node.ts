import { Node } from '@tiptap/core';
import { NodeSelection, Plugin, PluginKey } from '@tiptap/pm/state';
import {
  htmlBlockFromClipboard,
  sanitizeHtmlBlock,
} from '../helpers/html-block-content';
import {
  HTML_BLOCK_ATTR,
  hashHtmlBlockId,
  scopeStyleTags,
  unscopeStyleTags,
} from '../helpers/scope-css';

/** Event DOM dari NodeView saat blok diklik dua kali (minta modal edit). */
export const HTML_BLOCK_EDIT_EVENT = 'r-kit:html-block-edit';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    htmlBlock: {
      /** Sisipkan blok HTML mentah (disanitasi) di posisi kursor. */
      insertHtmlBlock: (html: string) => ReturnType;
      /** Ganti isi blok HTML yang sedang terpilih. */
      updateHtmlBlock: (html: string) => ReturnType;
    };
  }
}

/** Blok HTML ter-scope, sama untuk `getHTML()` dan pratinjau editor. */
const buildScopedBlock = (html: string) => {
  const id = hashHtmlBlockId(html);
  const el = document.createElement('div');
  el.setAttribute(HTML_BLOCK_ATTR, id);
  el.innerHTML = scopeStyleTags(html, id);
  return el;
};

/**
 * Potongan HTML utuh (dengan `<style>`, class, SVG) yang disimpan apa
 * adanya, tidak diurai ke skema Tiptap. Atribut `html` menyimpan bentuk
 * asli (CSS tanpa awalan). `getHTML()` mengeluarkan
 * `<div data-html-block="<hash isi>">` dengan setiap selector diberi
 * awalan blok itu, supaya CSS-nya tidak bocor ke halaman yang memuatnya.
 */
export interface HtmlBlockNodeOptions {
  /** Tooltip blok di editor (petunjuk klik dua kali untuk edit). */
  editTooltip: string;
}

const HtmlBlockNode = Node.create<HtmlBlockNodeOptions>({
  name: 'htmlBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  addOptions() {
    return { editTooltip: 'Double-click to edit HTML' };
  },

  addAttributes() {
    return {
      html: {
        default: '',
        rendered: false,
        parseHTML: (el) => {
          const id = el.getAttribute(HTML_BLOCK_ATTR) ?? '';
          return sanitizeHtmlBlock(unscopeStyleTags(el.innerHTML, id));
        },
      },
    };
  },

  parseHTML() {
    // di atas DivNode, supaya isinya tidak diurai jadi konten biasa
    return [{ tag: `div[${HTML_BLOCK_ATTR}]`, priority: 1000 }];
  },

  renderHTML({ node }) {
    return { dom: buildScopedBlock(node.attrs['html'] as string) };
  },

  addNodeView() {
    const { editTooltip } = this.options;
    return ({ node, editor, getPos }) => {
      let current = node;
      const dom = document.createElement('div');
      dom.setAttribute('data-html-block-view', '');
      dom.contentEditable = 'false';
      // petunjuk bahwa blok bisa diedit; cuma saat editor bisa diedit
      if (editor.isEditable && editTooltip !== '') dom.title = editTooltip;
      dom.style.cssText =
        'position: relative; margin: 0.5rem 0; border-radius: 4px; cursor: default; outline-offset: 2px;';

      // Shadow DOM: CSS editor (.tiptap h1, preflight Tailwind) tidak masuk,
      // CSS blok tidak keluar, jadi pratinjau = tampilan asli konten.
      const shadow = dom.attachShadow({ mode: 'open' });
      const render = (html: string) => {
        shadow.replaceChildren(buildScopedBlock(html));
      };
      render(current.attrs['html'] as string);

      // link di dalam blok jangan sampai membuka halaman saat diedit
      shadow.addEventListener('click', (event) => {
        const target = event.target as Element | null;
        if (target?.closest?.('a') != null) event.preventDefault();
      });

      dom.addEventListener('dblclick', (event) => {
        event.preventDefault();
        if (!editor.isEditable) return;
        const pos = getPos();
        if (typeof pos !== 'number') return;
        editor.view.dispatch(
          editor.state.tr.setSelection(
            NodeSelection.create(editor.state.doc, pos)
          )
        );
        dom.dispatchEvent(
          new CustomEvent(HTML_BLOCK_EDIT_EVENT, { bubbles: true })
        );
      });

      return {
        dom,
        update(updated) {
          if (updated.type !== current.type) return false;
          if (updated.attrs['html'] !== current.attrs['html']) {
            render(updated.attrs['html'] as string);
          }
          current = updated;
          return true;
        },
        selectNode() {
          dom.style.outline = '2px solid #6366f1';
        },
        deselectNode() {
          dom.style.outline = 'none';
        },
        ignoreMutation: () => true,
      };
    };
  },

  addCommands() {
    return {
      insertHtmlBlock:
        (html) =>
        ({ commands }) =>
          commands.insertContent({
            type: this.name,
            attrs: { html: sanitizeHtmlBlock(html) },
          }),
      updateHtmlBlock:
        (html) =>
        ({ commands }) =>
          commands.updateAttributes(this.name, {
            html: sanitizeHtmlBlock(html),
          }),
    };
  },

  addProseMirrorPlugins() {
    const type = this.type;
    return [
      new Plugin({
        key: new PluginKey('htmlBlockPaste'),
        props: {
          // HTML ber-<style> ditempel utuh sebagai satu blok; paste lain
          // berjalan seperti biasa
          handlePaste(view, event) {
            if (view.state.selection.$from.parent.type.spec.code === true) {
              return false;
            }
            const html = htmlBlockFromClipboard(event.clipboardData);
            if (html === null) return false;
            const block = type.create({ html: sanitizeHtmlBlock(html) });
            view.dispatch(
              view.state.tr.replaceSelectionWith(block).scrollIntoView()
            );
            return true;
          },
        },
      }),
    ];
  },
});

export default HtmlBlockNode;
