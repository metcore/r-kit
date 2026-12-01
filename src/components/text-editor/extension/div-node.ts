import { Node } from '@tiptap/core';
import { isImageWrapper } from '../helpers/image-wrapper';

/**
 * Pembungkus `<div>` dari mode kode atau HTML tempelan. Tanpa node ini
 * div dibuang dan cuma isinya yang tersisa, sehingga style di div hilang.
 * Atribut style/class/id-nya disimpan lewat PreserveAttributes.
 */
const DivNode = Node.create({
  name: 'div',
  group: 'block',
  content: 'block+',
  defining: true,

  parseHTML() {
    return [
      {
        tag: 'div',
        // pembungkus gambar milik ImageNode bukan konten pengguna, termasuk
        // yang data-*-nya sudah dibuang sanitizer (`<div><img></div>`).
        // Kalau ikut jadi DivNode, gambarnya dibungkus lagi dan tiap
        // simpan → muat menambah satu tingkat div. Blok HTML diurai
        // HtmlBlockNode.
        getAttrs: (element) =>
          isImageWrapper(element) || element.hasAttribute('data-html-block')
            ? false
            : null,
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['div', HTMLAttributes, 0];
  },
});

export default DivNode;
