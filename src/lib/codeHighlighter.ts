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
// ke bundle pemakai. Bahasa baru di CodeBlock wajib didaftarkan di sini.
export function getHighlighter() {
  _highlighter ??= createCodeHighlighter();

  return _highlighter;
}
