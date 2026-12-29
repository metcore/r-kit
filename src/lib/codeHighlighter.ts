import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import css from 'shiki/langs/css.mjs';
import html from 'shiki/langs/html.mjs';
import javascript from 'shiki/langs/javascript.mjs';
import json from 'shiki/langs/json.mjs';
import jsx from 'shiki/langs/jsx.mjs';
import markdown from 'shiki/langs/markdown.mjs';
import toml from 'shiki/langs/toml.mjs';
import tsx from 'shiki/langs/tsx.mjs';
import typescript from 'shiki/langs/typescript.mjs';
import darkPlus from 'shiki/themes/dark-plus.mjs';
import lightPlus from 'shiki/themes/light-plus.mjs';

// Jangan impor dari 'shiki' langsung: entry itu membawa ratusan bahasa dan
// puluhan tema, dan semuanya ikut masuk ke bundle karena build kit ini tidak
// memecah chunk. Daftar di bawah harus sama dengan prop `lang` dan `theme`
// milik CodeBlock; alias `ts`, `js`, dan `md` sudah dibawa tiap bahasa.
let highlighterPromise: Promise<HighlighterCore> | null = null;

export function getHighlighter(): Promise<HighlighterCore> {
  // Yang disimpan promise-nya, supaya beberapa CodeBlock yang tampil bersamaan
  // berbagi satu highlighter. Kalau gagal, pemanggilan berikutnya mencoba lagi.
  highlighterPromise ??= createHighlighterCore({
    themes: [darkPlus, lightPlus],
    langs: [tsx, markdown, typescript, javascript, jsx, json, css, html, toml],
    engine: createJavaScriptRegexEngine(),
  }).catch((err: unknown) => {
    highlighterPromise = null;
    throw err;
  });

  return highlighterPromise;
}
