import type { HighlighterCore } from 'shiki/core';

let _highlighter: Promise<HighlighterCore> | null = null;

const createCodeHighlighter = async () => {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] =
    await Promise.all([
      import('shiki/core'),
      import('shiki/engine/javascript'),
    ]);

  return createHighlighterCore({
    themes: [
      import('shiki/themes/dark-plus.mjs'),
      import('shiki/themes/light-plus.mjs'),
    ],
    langs: [
      import('shiki/langs/tsx.mjs'),
      import('shiki/langs/markdown.mjs'),
      import('shiki/langs/typescript.mjs'),
      import('shiki/langs/javascript.mjs'),
      import('shiki/langs/jsx.mjs'),
      import('shiki/langs/json.mjs'),
      import('shiki/langs/css.mjs'),
      import('shiki/langs/html.mjs'),
      import('shiki/langs/toml.mjs'),
    ],
    engine: createJavaScriptRegexEngine(),
  });
};

// Sengaja `shiki/core` + daftar bahasa/tema eksplisit: `createHighlighter`
// dari paket `shiki` penuh menarik 250+ grammar dan WASM Oniguruma (~9 MB)
// ke bundle pemakai. Bahasa baru di CodeBlock wajib didaftarkan di sini;
// daftarnya harus sama dengan prop `lang` dan `theme` milik CodeBlock (alias
// `ts`, `js`, dan `md` sudah dibawa tiap bahasa).
//
// Impornya dinamis karena `shiki` external di build: dengan impor statis,
// grammar ikut ke chunk utama aplikasi pemakai begitu kit diimpor.
export function getHighlighter(): Promise<HighlighterCore> {
  // Yang disimpan promise-nya, supaya beberapa CodeBlock yang tampil bersamaan
  // berbagi satu highlighter. Kalau gagal, pemanggilan berikutnya mencoba lagi.
  _highlighter ??= createCodeHighlighter().catch((err: unknown) => {
    _highlighter = null;
    throw err;
  });

  return _highlighter;
}
