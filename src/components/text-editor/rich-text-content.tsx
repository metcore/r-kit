import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../button';
import { Icon } from '../icons';
import { lockBodyScroll, unlockBodyScroll } from '../modal/scroll-lock';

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
  /**
   * Menampilkan tombol layar penuh di pojok kanan atas saat konten di-hover
   * (selalu tampil di perangkat sentuh). Konten dibuka sebagai modal di
   * atas halaman; tutup lewat tombol, klik latar, atau `Esc`.
   */
  fullscreen?: boolean;
  /** Dipanggil saat masuk/keluar layar penuh. */
  onFullscreenChange?: (isFullscreen: boolean) => void;
  /** Teks tombol layar penuh. Bawaan: "Layar penuh" / "Keluar layar penuh". */
  fullscreenLabels?: { enter?: string; exit?: string };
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
interface ContentFrameProps {
  title: string;
  srcDoc: string;
  height?: number | string;
  onHeight: (height: number) => void;
  onImageClickRef: React.RefObject<((src: string) => void) | undefined>;
  style?: React.CSSProperties;
}

// Iframe + penerima pesan tinggi/klik gambar; hanya menerima pesan dari
// iframe miliknya sendiri.
function ContentFrame({
  title,
  srcDoc,
  height,
  onHeight,
  onImageClickRef,
  style,
}: ContentFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onHeightRef = useRef(onHeight);
  onHeightRef.current = onHeight;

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
        onHeightRef.current(data.height);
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
  }, [onImageClickRef]);

  return (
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
        ...style,
      }}
    />
  );
}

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
  fullscreen = false,
  onFullscreenChange,
  fullscreenLabels,
}: RichTextContentProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [height, setHeight] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Button r-kit tidak menerima `ref`, jadi tombol dicari lewat pembungkusnya
  const dialogRef = useRef<HTMLDivElement>(null);

  const onHeightChangeRef = useRef(onHeightChange);
  onHeightChangeRef.current = onHeightChange;
  const onImageClickRef = useRef(onImageClick);
  onImageClickRef.current = onImageClick;
  const onFullscreenChangeRef = useRef(onFullscreenChange);
  onFullscreenChangeRef.current = onFullscreenChange;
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

  const setFullscreen = (next: boolean) => {
    setIsFullscreen(next);
    onFullscreenChangeRef.current?.(next);
  };

  // Layar penuh: kunci scroll halaman, Esc menutup, fokus pindah ke tombol
  // tutup lalu kembali ke tombol pembuka saat ditutup
  useEffect(() => {
    if (!isFullscreen) return;
    lockBodyScroll();
    dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      setIsFullscreen(false);
      onFullscreenChangeRef.current?.(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const toggleButton =
      wrapperRef.current?.querySelector<HTMLButtonElement>(':scope > button') ??
      null;
    return () => {
      unlockBodyScroll();
      document.removeEventListener('keydown', onKeyDown);
      toggleButton?.focus();
    };
  }, [isFullscreen]);

  const labelEnter = fullscreenLabels?.enter ?? 'Layar penuh';
  const labelExit = fullscreenLabels?.exit ?? 'Keluar layar penuh';

  return (
    <div
      ref={wrapperRef}
      className={
        fullscreen
          ? ['group/rtc relative', wrapperClassName].filter(Boolean).join(' ')
          : wrapperClassName
      }
    >
      {visible && (
        <ContentFrame
          title={title}
          srcDoc={srcDoc}
          height={height}
          onHeight={(h) => {
            setHeight(h);
            onHeightChangeRef.current?.(h);
          }}
          onImageClickRef={onImageClickRef}
        />
      )}

      {fullscreen && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          color="gray"
          title={labelEnter}
          aria-label={labelEnter}
          onClick={() => setFullscreen(true)}
          // muncul saat hover/fokus; perangkat tanpa hover selalu tampil
          className="absolute top-2 right-2 w-8 bg-white px-0 opacity-0 shadow-sm transition-opacity group-hover/rtc:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        >
          <Icon name="expand" size={18} />
        </Button>
      )}

      {isFullscreen &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <div
              aria-hidden
              className="animate-modal-fade-in fixed inset-0 z-998 bg-black/50 backdrop-blur-xs"
              onClick={() => setFullscreen(false)}
            />
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={title}
              className="animate-modal-scale-in fixed inset-4 z-998 flex flex-col overflow-hidden rounded-xl border bg-white shadow-xl sm:inset-8"
            >
              <div className="flex shrink-0 justify-end border-b border-gray-200 px-3 py-2">
                <Button
                  type="button"
                  size="sm"
                  variant="default"
                  color="primary"
                  aria-pressed
                  title={labelExit}
                  aria-label={labelExit}
                  onClick={() => setFullscreen(false)}
                  className="w-8 px-0"
                >
                  <Icon name="expand" size={18} />
                </Button>
              </div>
              {/*
               * Iframe mengisi modal dan menggulir sendiri, tanpa ukur
               * tinggi: iframe sandbox (cross-origin) setinggi 0 tidak
               * dirender Chrome, jadi pengukurnya tidak pernah jalan.
               */}
              <div className="min-h-0 flex-1 px-5 py-4">
                <ContentFrame
                  title={title}
                  srcDoc={srcDoc}
                  height="100%"
                  onHeight={() => undefined}
                  onImageClickRef={onImageClickRef}
                />
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
