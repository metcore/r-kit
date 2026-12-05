// Di editor, ProseMirror memberi <br> tambahan pada blok teks yang kosong
// atau yang diakhiri <br> (Shift+Enter), jadi baris itu tetap terlihat.
// HTML tersimpan tidak membawanya, sehingga di browser baris itu kolaps.
const TRAILING_BR = /<br\s*\/?>(\s*<\/(?:p|h[1-6])>)/gi;
const EMPTY_TEXTBLOCK = /<(p|h[1-6])(\s[^>]*)?><\/\1>/gi;

export const addTrailingBreaks = (html: string) =>
  html
    .replace(TRAILING_BR, '<br><br>$1')
    .replace(EMPTY_TEXTBLOCK, '<$1$2><br></$1>');
