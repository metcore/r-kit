import { useEffect, useMemo, useRef, useState } from 'react';

export interface RichTextContentProps {
  /** HTML konten (boleh satu halaman penuh: `<style>`, `<link>`, `<script>`). */
  html: string;
  /** Judul iframe untuk pembaca layar. */
  title?: string;
  /** Kelas untuk `<body>` di dalam iframe, mis. `"prose tiptap"`. */
  className?: string;
  /**
   * CSS dasar yang disuntikkan ke `<head>` iframe sebelum konten. CSS
   * halaman host tidak masuk ke iframe, jadi gaya tipografi (prose/tiptap)
   * harus diberikan lewat sini atau `stylesheets`.
   */
  baseCss?: string;
  /** URL stylesheet yang dipasang di `<head>` iframe sebelum konten. */
  stylesheets?: string[];
  /** Kelas untuk pembungkus iframe. */
  wrapperClassName?: string;
  /** Dipanggil tiap tinggi isi berubah (px). */
  onHeightChange?: (height: number) => void;
  /**
   * Dipanggil saat `<img>` di konten diklik, dengan `src` absolut
   * (http/https saja). Kalau diisi, klik gambar tidak membuka tautan
   * pembungkusnya dan kursor gambar jadi pointer.
   */
  onImageClick?: (src: string) => void;
  /**
   * URL dasar (http/https absolut) untuk alamat relatif di konten: `<img>`,
   * `<link>`, `<script src>`, `url()` di CSS, dan juga `stylesheets`.
   * Nilai lain diabaikan. Tanpa ini, alamat relatif mengarah ke halaman host.
   */
  baseHref?: string;
}

const SANDBOX = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';
const MESSAGE_TYPE = 'r-kit:rich-text-content:height';
const IMAGE_CLICK_TYPE = 'r-kit:rich-text-content:image-click';

// Klik gambar diteruskan ke host; capture + preventDefault supaya <a>
// pembungkus gambar tidak ikut membuka tautan.
const IMAGE_CLICK_REPORTER = `<script>document.addEventListener('click',function(e){
var t=e.target;if(!t||t.tagName!=='IMG')return;e.preventDefault();
parent.postMessage({type:${JSON.stringify(IMAGE_CLICK_TYPE)},src:t.currentSrc||t.src},'*');
},true);</script>`;

const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Lapor tinggi isi ke host: saat load, tiap ukuran berubah, tiap gambar/
// font selesai dimuat (event `load` tidak bubble, jadi pakai capture).
const HEIGHT_REPORTER = `<script>(function(){
var last=-1;
function send(){var h=Math.ceil(document.documentElement.getBoundingClientRect().height);
if(h!==last){last=h;parent.postMessage({type:${JSON.stringify(MESSAGE_TYPE)},height:h},'*');}}
addEventListener('load',send);
document.addEventListener('load',send,true);
if(window.ResizeObserver){new ResizeObserver(send).observe(document.documentElement);}
if(document.fonts&&document.fonts.ready){document.fonts.ready.then(send);}
send();
})();</script>`;

const buildDocument = ({
  html,
  className,
  baseCss,
  stylesheets,
  imageClick,
  baseHref,
}: Pick<
  RichTextContentProps,
  'html' | 'className' | 'baseCss' | 'stylesheets' | 'baseHref'
> & { imageClick: boolean }) => {
  const links = (stylesheets ?? [])
    .map((href) => `<link rel="stylesheet" href="${escapeAttr(href)}">`)
    .join('');
  // `</style` di baseCss akan menutup tag lebih awal
  const base =
    baseCss !== undefined && baseCss !== ''
      ? `<style>${baseCss.replace(/<\/style/gi, '<\\/style')}</style>`
      : '';
  const bodyClass =
    className !== undefined && className !== ''
      ? ` class="${escapeAttr(className)}"`
      : '';
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    (baseHref !== undefined && isHttpUrl(baseHref)
      ? `<base href="${escapeAttr(baseHref)}" target="_blank">`
      : '<base target="_blank">') +
    // html/body transparan dan tanpa margin bawaan, supaya menyatu dengan host
    '<style>html,body{margin:0;background:transparent}</style>' +
    (imageClick ? '<style>img{cursor:pointer}</style>' : '') +
    links +
    base +
    `</head><body${bodyClass}>${html}${HEIGHT_REPORTER}` +
    (imageClick ? IMAGE_CLICK_REPORTER : '') +
    '</body></html>'
  );
};

/**
 * Menampilkan HTML rich text di `<iframe srcdoc>` ber-sandbox, jadi CSS
 * (`<style>`, `<link>`) dan script konten tidak bocor ke halaman, dan CSS
 * halaman tidak masuk ke konten.
 *
 * - Sandbox tanpa `allow-same-origin`: script konten jalan, tapi tidak bisa
 *   membaca cookie, storage, atau DOM halaman host.
 * - Tinggi mengikuti isi lewat `postMessage` dari dalam iframe; host hanya
 *   menerima pesan dari iframe miliknya sendiri.
 * - Iframe baru dibuat saat pembungkusnya masuk viewport.
 * - Tautan dibuka di tab baru (`<base target="_blank">`).
 */
export function RichTextContent({
  html,
  title = 'Konten',
  className,
  baseCss,
  stylesheets,
  wrapperClassName,
  onHeightChange,
  onImageClick,
  baseHref,
}: RichTextContentProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [visible, setVisible] = useState(false);
  const [height, setHeight] = useState(0);

  const onHeightChangeRef = useRef(onHeightChange);
  onHeightChangeRef.current = onHeightChange;
  const onImageClickRef = useRef(onImageClick);
  onImageClickRef.current = onImageClick;
  const imageClick = onImageClick !== undefined;

  const stylesheetsKey = (stylesheets ?? []).join('\n');
  const srcDoc = useMemo(
    () =>
      buildDocument({
        html,
        className,
        baseCss,
        stylesheets: stylesheetsKey === '' ? [] : stylesheetsKey.split('\n'),
        imageClick,
        baseHref,
      }),
    [html, className, baseCss, stylesheetsKey, imageClick, baseHref]
  );

  useEffect(() => {
    const el = wrapperRef.current;
    if (visible || el === null) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const win = iframeRef.current?.contentWindow;
      if (win === null || win === undefined || event.source !== win) return;
      const data = event.data as {
        type?: unknown;
        height?: unknown;
        src?: unknown;
      } | null;
      if (data?.type === MESSAGE_TYPE && typeof data.height === 'number') {
        setHeight(data.height);
        onHeightChangeRef.current?.(data.height);
      } else if (
        data?.type === IMAGE_CLICK_TYPE &&
        typeof data.src === 'string' &&
        isHttpUrl(data.src)
      ) {
        onImageClickRef.current?.(data.src);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return (
    <div ref={wrapperRef} className={wrapperClassName}>
      {visible && (
        <iframe
          ref={iframeRef}
          title={title}
          srcDoc={srcDoc}
          sandbox={SANDBOX}
          style={{
            display: 'block',
            width: '100%',
            height,
            border: 0,
            background: 'transparent',
            colorScheme: 'normal',
          }}
        />
      )}
    </div>
  );
}
