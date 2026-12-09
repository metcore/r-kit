import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../button';
import { Icon } from '../icons';
import { lockBodyScroll, unlockBodyScroll } from '../modal/scroll-lock';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';
import { RICH_TEXT_CONTENT_CSS } from './helpers/rich-text-content-css.generated';
import { addTrailingBreaks } from './helpers/trailing-breaks';

/**
 * CSS isi TextEditor yang sudah jadi (tanpa Tailwind), dengan awalan
 * `:where(body)`. Dipakai RichTextContent di iframe; bisa dipakai juga di
 * tempat lain yang butuh tampilan isi yang sama dengan editor.
 */
export const richTextContentCss = RICH_TEXT_CONTENT_CSS;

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
  /**
   * Menyuntikkan CSS isi TextEditor (`richTextContentCss`) ke iframe, supaya
   * tampilan isi sama dengan di editor, termasuk font, ukuran, dan warna teks
   * yang diambil dari halaman tempat komponen ini dipasang.
   * - `'auto'` (bawaan): hanya bila konten tidak membawa `<style>`/
   *   `<link rel="stylesheet">` sendiri dan `stylesheets` kosong.
   * - `true`: selalu. `false`: tidak pernah (perilaku sebelum ada opsi ini).
   *
   * Semua aturannya ber-specificity rendah dan dipasang sebelum
   * `stylesheets` dan `baseCss`, jadi keduanya tetap bisa menimpa.
   */
  editorCss?: boolean | 'auto';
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
  language?: RKitLanguage;
}

const SANDBOX = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';
const MESSAGE_TYPE = 'r-kit:rich-text-content:height';
const IMAGE_CLICK_TYPE = 'r-kit:rich-text-content:image-click';
const YOUTUBE_RECTS_TYPE = 'r-kit:rich-text-content:youtube-rects';
const YOUTUBE_ATTR = 'data-rtc-youtube';
const YOUTUBE_ALLOW =
  'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
const YOUTUBE_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'm.youtube.com',
  'www.youtube-nocookie.com',
  'youtube-nocookie.com',
]);

// URL embed YouTube yang aman dimuat di halaman host: https, host YouTube,
// path /embed/<id>. Selain itu null.
const toYoutubeEmbed = (raw: string): string | null => {
  try {
    const url = new URL(raw.replace(/&amp;/gi, '&'));
    if (url.protocol !== 'https:' || !YOUTUBE_HOSTS.has(url.hostname)) {
      return null;
    }
    if (!/^\/embed\/[\w-]{6,20}$/.test(url.pathname)) return null;
    return url.toString();
  } catch {
    return null;
  }
};

const IFRAME_TAG = /<iframe\b[^>]*>/gi;
const SRC_ATTR = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;

/**
 * Iframe YouTube di dalam sandbox mewarisi sandbox-nya (tanpa
 * `allow-same-origin`), jadi player-nya hitam. Atribut `src`-nya dilepas
 * (iframe tetap ada sebagai penanda posisi dengan gaya yang sama), lalu
 * player asli dipasang host di atas posisinya.
 */
const extractYoutube = (html: string) => {
  const videos: string[] = [];
  const out = html.replace(IFRAME_TAG, (tag) => {
    const match = SRC_ATTR.exec(tag);
    if (match === null) return tag;
    const embed = toYoutubeEmbed(match[1] ?? match[2] ?? match[3] ?? '');
    if (embed === null) return tag;
    videos.push(embed);
    return tag.replace(match[0], ` ${YOUTUBE_ATTR}="${videos.length - 1}"`);
  });
  return { html: out, videos };
};

// Lapor posisi penanda YouTube (relatif viewport iframe) tiap layout atau
// scroll berubah
const YOUTUBE_RECTS_REPORTER = `<script>(function(){
var els=document.querySelectorAll('iframe[${YOUTUBE_ATTR}]');if(!els.length)return;
var last='';function send(){var r=[];for(var i=0;i<els.length;i++){var b=els[i].getBoundingClientRect();
r.push([+els[i].getAttribute('${YOUTUBE_ATTR}'),b.left,b.top,b.width,b.height]);}
var s=JSON.stringify(r);if(s===last)return;last=s;parent.postMessage({type:${JSON.stringify(YOUTUBE_RECTS_TYPE)},rects:r},'*');}
addEventListener('load',send);addEventListener('resize',send);addEventListener('scroll',send,true);
document.addEventListener('load',send,true);
if(window.ResizeObserver){var ro=new ResizeObserver(send);ro.observe(document.documentElement);
for(var j=0;j<els.length;j++)ro.observe(els[j]);}
send();})();</script>`;

// Klik gambar diteruskan ke host; capture + preventDefault supaya <a>
// pembungkus gambar tidak ikut membuka tautan.
const IMAGE_CLICK_REPORTER = `<script>document.addEventListener('click',function(e){
var t=e.target;if(!t||t.tagName!=='IMG')return;e.preventDefault();
parent.postMessage({type:${JSON.stringify(IMAGE_CLICK_TYPE)},src:t.currentSrc||t.src},'*');
},true);</script>`;

// Konten yang membawa CSS sendiri ditampilkan apa adanya pada mode 'auto'
const OWN_STYLES = /<style\b|<link\b[^>]*\bstylesheet\b/i;

interface HostTypography {
  fontFamily: string;
  fontSize: string;
  lineHeight: string;
  color: string;
}

// Gaya teks halaman host yang diwarisi TextEditor; di iframe tidak ikut
// turun, jadi disalin. `<` di-escape supaya tidak bisa menutup <style>.
const hostTypographyCss = (t: HostTypography) =>
  (
    `:where(html){font-family:${t.fontFamily};font-size:${t.fontSize};` +
    `line-height:${t.lineHeight};color:${t.color}}`
  ).replace(/</g, '\\3c ');

const GENERIC_FAMILIES = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'ui-rounded',
  'math',
  'emoji',
]);

// Font host sering hanya dimuat di halaman host (mis. next/font:
// "metropolis, 'metropolis Fallback'" tanpa family generik). Di iframe
// font itu tidak ada, dan tanpa family generik browser jatuh ke serif.
const withGenericFallback = (fontFamily: string) => {
  const hasGeneric = fontFamily
    .split(',')
    .some((f) => GENERIC_FAMILIES.has(f.trim().toLowerCase()));
  return hasGeneric
    ? fontFamily
    : `${fontFamily}, ui-sans-serif, system-ui, sans-serif`;
};

const readHostTypography = (el: HTMLElement): HostTypography => {
  const style = getComputedStyle(el);
  // line-height terhitung selalu px; ubah ke rasio supaya elemen dengan
  // font lebih kecil (code, dll.) tetap mengikutinya seperti di editor
  const lineHeightPx = parseFloat(style.lineHeight);
  const fontSizePx = parseFloat(style.fontSize);
  const lineHeight =
    Number.isFinite(lineHeightPx) && fontSizePx > 0
      ? String(Math.round((lineHeightPx / fontSizePx) * 1000) / 1000)
      : style.lineHeight;
  return {
    fontFamily: withGenericFallback(style.fontFamily),
    fontSize: style.fontSize,
    lineHeight,
    color: style.color,
  };
};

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
  youtube,
  editorCss,
}: Pick<
  RichTextContentProps,
  'html' | 'className' | 'baseCss' | 'stylesheets' | 'baseHref'
> & {
  imageClick: boolean;
  youtube: boolean;
  /** CSS isi editor + tipografi host, atau null bila tidak dipakai. */
  editorCss: string | null;
}) => {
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
    (editorCss !== null
      ? `<style>${editorCss.replace(/<\/style/gi, '<\\/style')}</style>`
      : '') +
    links +
    base +
    `</head><body${bodyClass}>${html}${HEIGHT_REPORTER}` +
    (imageClick ? IMAGE_CLICK_REPORTER : '') +
    (youtube ? YOUTUBE_RECTS_REPORTER : '') +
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
 * - Video YouTube diputar oleh iframe YouTube di halaman host yang
 *   ditumpuk di atas posisinya (lihat `extractYoutube`).
 */
interface ContentFrameProps {
  title: string;
  srcDoc: string;
  /** URL embed YouTube, urut sesuai indeks penanda di konten. */
  videos: string[];
  height?: number | string;
  onHeight: (height: number) => void;
  onImageClickRef: React.RefObject<((src: string) => void) | undefined>;
  style?: React.CSSProperties;
}

// Iframe + penerima pesan tinggi/klik gambar; hanya menerima pesan dari
// iframe miliknya sendiri.
type YoutubeRect = [index: number, x: number, y: number, w: number, h: number];

function ContentFrame({
  title,
  srcDoc,
  videos,
  height,
  onHeight,
  onImageClickRef,
  style,
}: ContentFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onHeightRef = useRef(onHeight);
  onHeightRef.current = onHeight;
  const [youtubeRects, setYoutubeRects] = useState<YoutubeRect[]>([]);
  const videoCount = videos.length;

  useEffect(() => setYoutubeRects([]), [srcDoc]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const win = iframeRef.current?.contentWindow;
      if (win === null || win === undefined || event.source !== win) return;
      const data = event.data as {
        type?: unknown;
        height?: unknown;
        src?: unknown;
        rects?: unknown;
      } | null;
      if (data?.type === MESSAGE_TYPE && typeof data.height === 'number') {
        onHeightRef.current(data.height);
      } else if (
        data?.type === IMAGE_CLICK_TYPE &&
        typeof data.src === 'string' &&
        isHttpUrl(data.src)
      ) {
        onImageClickRef.current?.(data.src);
      } else if (
        data?.type === YOUTUBE_RECTS_TYPE &&
        Array.isArray(data.rects)
      ) {
        // hanya indeks yang dikenal host; URL-nya tetap dari host
        setYoutubeRects(
          data.rects.filter(
            (r): r is YoutubeRect =>
              Array.isArray(r) &&
              r.length === 5 &&
              r.every((n) => typeof n === 'number' && Number.isFinite(n)) &&
              Number.isInteger(r[0]) &&
              r[0] >= 0 &&
              r[0] < videoCount
          )
        );
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [onImageClickRef, videoCount]);

  const iframe = (
    <iframe
      ref={iframeRef}
      title={title}
      srcDoc={srcDoc}
      sandbox={SANDBOX}
      style={{
        display: 'block',
        width: '100%',
        height: videoCount > 0 ? '100%' : height,
        border: 0,
        background: 'transparent',
        colorScheme: 'normal',
        ...style,
      }}
    />
  );

  if (videoCount === 0) return iframe;

  // Pembungkus memotong player yang keluar dari area iframe (mis. saat
  // konten di layar penuh digulir)
  return (
    <div style={{ position: 'relative', height, overflow: 'hidden' }}>
      {iframe}
      {youtubeRects.map(([index, x, y, w, h]) =>
        w > 0 && h > 0 ? (
          <iframe
            key={`${index}:${videos[index]}`}
            title={`${title} – YouTube ${index + 1}`}
            src={videos[index]}
            allow={YOUTUBE_ALLOW}
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              height: h,
              border: 0,
              borderRadius: 8,
            }}
          />
        ) : null
      )}
    </div>
  );
}

export function RichTextContent({
  html,
  title: titleProp,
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
  editorCss = 'auto',
  language,
}: RichTextContentProps) {
  const t = getRKitMessages(language).textEditor;
  const title = titleProp ?? t.contentTitle;
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  // Dibaca sekali tepat sebelum iframe dibuat, supaya srcdoc tidak berubah
  // lagi sesudahnya
  const [hostTypography, setHostTypography] = useState<HostTypography | null>(
    null
  );
  const [height, setHeight] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenHeight, setFullscreenHeight] = useState(0);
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
  const useEditorCss =
    editorCss === true ||
    (editorCss === 'auto' && stylesheetsKey === '' && !OWN_STYLES.test(html));

  const { srcDoc, videos } = useMemo(() => {
    const extracted = extractYoutube(
      useEditorCss ? addTrailingBreaks(html) : html
    );
    return {
      videos: extracted.videos,
      srcDoc: buildDocument({
        html: extracted.html,
        className,
        baseCss,
        stylesheets: stylesheetsKey === '' ? [] : stylesheetsKey.split('\n'),
        imageClick,
        baseHref,
        youtube: extracted.videos.length > 0,
        editorCss: useEditorCss
          ? RICH_TEXT_CONTENT_CSS +
            (hostTypography !== null ? hostTypographyCss(hostTypography) : '')
          : null,
      }),
    };
  }, [
    html,
    className,
    baseCss,
    stylesheetsKey,
    imageClick,
    baseHref,
    useEditorCss,
    hostTypography,
  ]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (visible || el === null) return;
    const show = () => {
      setHostTypography(readHostTypography(el));
      setVisible(true);
    };
    if (typeof IntersectionObserver === 'undefined') {
      show();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          show();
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

  const labelEnter = fullscreenLabels?.enter ?? t.fullscreenEnter;
  const labelExit = fullscreenLabels?.exit ?? t.fullscreenExit;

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
          videos={videos}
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
               * Iframe setinggi isinya, minimal setinggi modal (iframe
               * sandbox setinggi 0 tidak dirender Chrome, jadi pengukurnya
               * tidak jalan), dan yang menggulir pembungkusnya: scroll di
               * atas player YouTube ikut menggulir konten.
               */}
              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
                <ContentFrame
                  title={title}
                  srcDoc={srcDoc}
                  videos={videos}
                  height={`max(${fullscreenHeight}px, 100%)`}
                  onHeight={setFullscreenHeight}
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
