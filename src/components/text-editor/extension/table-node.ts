import type { CommandProps } from '@tiptap/core';
import { Table } from '@tiptap/extension-table';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';

// TableView (tabel resizable) tidak merender atribut node ke <table>, jadi
// `data-bordered` dipasang manual. Dijalankan tiap view berubah, termasuk
// saat editor dibuat dan setContent dari `value` (yang tidak memicu onUpdate).
const syncBorderedAttr = (view: EditorView) => {
  view.state.doc.descendants((node, pos) => {
    if (node.type.name !== 'table') return true;
    const dom = view.nodeDOM(pos);
    const table =
      dom instanceof HTMLTableElement
        ? dom
        : dom instanceof HTMLElement
          ? dom.querySelector('table')
          : null;
    const bordered = (node.attrs['bordered'] as string | null) ?? 'true';
    if (table !== null && table.getAttribute('data-bordered') !== bordered) {
      table.setAttribute('data-bordered', bordered);
    }
    return false; // isi sel tidak perlu ditelusuri
  });
};

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    customTable: {
      toggleTableBorder: () => ReturnType;
    };
  }
}

const TableNode = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      bordered: {
        default: 'true',
        parseHTML: (element) => element.getAttribute('data-bordered') ?? 'true',
        renderHTML: (attributes) => ({
          'data-bordered': attributes.bordered ?? 'true',
        }),
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      ...(this.parent?.() ?? []),
      new Plugin({
        key: new PluginKey('tableBorderedAttr'),
        view: (view) => {
          syncBorderedAttr(view);
          return { update: syncBorderedAttr };
        },
      }),
    ];
  },

  addCommands() {
    return {
      ...this.parent?.(),
      toggleTableBorder:
        () =>
        ({ state, dispatch }: CommandProps) => {
          const { $anchor } = state.selection;

          let tableNode = null;
          let tablePos = -1;

          for (let depth = $anchor.depth; depth > 0; depth--) {
            if ($anchor.node(depth).type.name === 'table') {
              tableNode = $anchor.node(depth);
              tablePos = $anchor.before(depth);
              break;
            }
          }

          if (!tableNode || tablePos < 0) return false;

          const current = tableNode.attrs.bordered !== 'false';

          if (dispatch) {
            dispatch(
              state.tr.setNodeAttribute(
                tablePos,
                'bordered',
                current ? 'false' : 'true'
              )
            );
          }

          return true;
        },
    };
  },
});

export default TableNode;
