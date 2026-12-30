import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';
import { cn } from '../../lib/utils';
import { restoreFocus, trapTabKey } from './focus';
import { lockBodyScroll, unlockBodyScroll } from './scroll-lock';
import { Button } from '../button';
import { Icon, type IconNameProps } from '../icons';
import { Text } from '../text';
import { ButtonIcon } from '../button-icon/button-icon';
import { getIconName } from '../input-file/helpers';
import { parseCsv } from './parse-csv';
import { getPreviewKind } from './preview-kind';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 5;
const ZOOM_STEP = 0.5;

const MAX_TEXT_PREVIEW_BYTES = 2 * 1024 * 1024;
const MAX_CSV_PREVIEW_ROWS = 1000;

async function loadTextPreview(
  src: string,
  type: string,
  signal: AbortSignal
): Promise<string | null> {
  const response = await fetch(src, { signal });
  if (!response.ok) return null;

  const contentType = response.headers.get('content-type') ?? '';
  const expectsHtml = type.toLowerCase().includes('html');
  if (contentType.toLowerCase().includes('text/html') && !expectsHtml) {
    return null;
  }

  const declaredLength = Number(response.headers.get('content-length'));
  if (declaredLength > MAX_TEXT_PREVIEW_BYTES) return null;

  const blob = await response.blob();
  if (blob.size > MAX_TEXT_PREVIEW_BYTES) return null;
  return blob.text();
}

const PADDED_FILE_ICONS: ReadonlySet<IconNameProps> = new Set([
  'pdf',
  'doc',
  'xls',
  'csv',
  'mp3',
  'mp4',
]);

// pake open dan visible biar bisa mainin transisi smooth
interface ModalPreviewProps {
  onClose: () => void;
  src: string;
  name: string;
  /** Nama file saat diunduh dan yang dikirim ke `onDownload`. Bawaan: `name`. */
  downloadName?: string;
  type: string;
  iconName?: IconNameProps;
  iframeProps?: React.IframeHTMLAttributes<HTMLIFrameElement>;
  audioProps?: React.AudioHTMLAttributes<HTMLAudioElement>;
  videoProps?: React.VideoHTMLAttributes<HTMLVideoElement>;
  onDownload?: (data: { src?: string; name?: string }) => void | Promise<void>;
  open: {
    isOpen: boolean;
    isVisible: boolean;
  };
  hideDownloadButton?: boolean;
  language?: RKitLanguage;
}

const ModalPreviewAttachment = ({
  onClose,
  open,
  src,
  name,
  downloadName,
  type,
  iconName: iconNameProp,
  iframeProps,
  audioProps,
  videoProps,
  onDownload,
  hideDownloadButton = false,
  language,
}: ModalPreviewProps) => {
  const t = getRKitMessages(language).modal;
  const [mounted, setMounted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const dragRef = useRef<{
    pointerX: number;
    pointerY: number;
    x: number;
    y: number;
  } | null>(null);
  // nilai terbaru untuk listener wheel native (dipasang sekali per buka)
  const viewRef = useRef({ zoom, position });
  viewRef.current = { zoom, position };

  const [isDownloading, setIsDownloading] = useState(false);
  const downloadingRef = useRef(false);

  const [failedSrc, setFailedSrc] = useState<string>();
  const markFailed = () => setFailedSrc(src);

  const previewKind = !src || failedSrc === src ? 'none' : getPreviewKind(type);
  const isCsv = previewKind === 'csv';
  const isText = previewKind === 'text';
  const needsText = isCsv || isText;

  const [loadedText, setLoadedText] = useState<{ src: string; text: string }>();
  const text = loadedText?.src === src ? loadedText.text : undefined;
  const hasText = text !== undefined;

  useEffect(() => {
    if (!open.isOpen || !needsText || hasText) return;
    const controller = new AbortController();

    loadTextPreview(src, type, controller.signal)
      .then((result) => {
        if (result === null) setFailedSrc(src);
        else setLoadedText({ src, text: result });
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailedSrc(src);
      });

    return () => controller.abort();
  }, [open.isOpen, needsText, hasText, src, type]);

  const csvRows = useMemo(
    () => (isCsv && text !== undefined ? parseCsv(text) : []),
    [isCsv, text]
  );
  const csvHeader = csvRows[0] ?? [];
  const csvBody = csvRows.slice(1, MAX_CSV_PREVIEW_ROWS + 1);
  const csvTotal = Math.max(0, csvRows.length - 1);
  const csvColumnCount = csvRows.reduce(
    (max, row) => Math.max(max, row.length),
    0
  );
  const isImage = previewKind === 'image';
  const isMp3 = previewKind === 'audio';
  const isVideo = previewKind === 'video';
  const isPdf = previewKind === 'pdf';

  const iconName: IconNameProps =
    iconNameProp ?? getIconName({ fileType: type }) ?? 'image';

  // Geser gambar dengan menahan klik. Pointer capture menjaga drag tetap
  // jalan walau kursor keluar dari gambar, dan pointerup tidak jatuh ke
  // overlay sebagai klik penutup.
  const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (e.button !== 0 || zoom <= 1) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      x: position.x,
      y: position.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    const drag = dragRef.current;
    if (drag == null) return;
    setPosition({
      x: drag.x + e.clientX - drag.pointerX,
      y: drag.y + e.clientY - drag.pointerY,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLImageElement>) => {
    if (dragRef.current == null) return;
    dragRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  };

  const handleZoomOut = () => {
    const next = Math.max(zoom - ZOOM_STEP, MIN_ZOOM);
    setZoom(next);
    // di ukuran asli atau lebih kecil gambar kembali ke tengah
    if (next <= 1) setPosition({ x: 0, y: 0 });
  };

  const fileNameForDownload = downloadName ?? name;

  const handleDownload = async () => {
    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();

      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileNameForDownload || 'download';
      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Failed to download file:', error);

      window.open(src, '_blank');
    }
  };

  // Satu unduhan dalam satu waktu: klik berulang selama proses diabaikan.
  const runDownload = async () => {
    if (downloadingRef.current) return;
    downloadingRef.current = true;
    setIsDownloading(true);
    try {
      if (onDownload) await onDownload({ src, name: fileNameForDownload });
      else await handleDownload();
    } catch (error) {
      console.error('Failed to download file:', error);
    } finally {
      downloadingRef.current = false;
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  // Zoom pakai scroll, berpusat di titik kursor. Listener native karena
  // onWheel React pasif sehingga tidak bisa preventDefault.
  useEffect(() => {
    const root = rootRef.current;
    if (!open.isOpen || !isImage || root == null) return;

    const handleWheel = (e: WheelEvent) => {
      const image = imageRef.current;
      if (image == null) return;
      e.preventDefault();

      const { zoom: current, position: pos } = viewRef.current;
      const next = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, current * Math.exp(-e.deltaY * 0.0015))
      );
      if (next === current) return;

      if (next <= 1) {
        setZoom(next);
        setPosition({ x: 0, y: 0 });
        return;
      }

      // titik gambar di bawah kursor harus tetap di bawah kursor
      const rect = image.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const ratio = 1 - next / current;
      setZoom(next);
      setPosition({ x: pos.x + dx * ratio, y: pos.y + dy * ratio });
    };

    root.addEventListener('wheel', handleWheel, { passive: false });
    return () => root.removeEventListener('wheel', handleWheel);
    // `mounted` wajib ikut: consumer yang me-mount modal ini hanya saat
    // terbuka (InputFile) membuat render pertama mengembalikan null, jadi
    // rootRef baru terisi setelah `mounted` berubah.
  }, [open.isOpen, isImage, mounted]);

  // Reset zoom and position when modal closes
  useEffect(() => {
    if (open.isOpen === false) {
      setZoom(1);
      setPosition({ x: 0, y: 0 });
      setIsDragging(false);
      dragRef.current = null;
    }
  }, [open.isOpen]);

  useEffect(() => {
    if (open.isOpen) {
      lockBodyScroll();
      return () => {
        unlockBodyScroll();
      };
    }
  }, [open.isOpen]);

  const triggerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Fokus masuk saat pratinjau tampil dan kembali ke pemicu saat ditutup
  // maupun dilepas dalam keadaan terbuka.
  useEffect(() => {
    if (mounted === false || open.isOpen === false) return;
    const active = document.activeElement as HTMLElement | null;
    if (rootRef.current?.contains(active) !== true) triggerRef.current = active;
    rootRef.current?.focus({ preventScroll: true });
    return () => {
      // Tunggu elemen pratinjau benar-benar lepas, supaya fokusnya sudah bebas
      setTimeout(() => restoreFocus(triggerRef.current), 0);
    };
  }, [mounted, open.isOpen]);

  // Dipasang di window fase capture supaya pratinjau menerima tombol lebih
  // dulu daripada Modal/Sheet di bawahnya. Tanpa ini Esc menutup Modal,
  // sementara pratinjaunya tetap terbuka.
  useEffect(() => {
    if (open.isOpen === false) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key === 'Tab' && rootRef.current !== null) {
        e.stopPropagation();
        trapTabKey(e, rootRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [open.isOpen]);

  if (mounted === false || open.isOpen === false) return null;

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={name}
      tabIndex={-1}
      className={cn('fixed inset-0 z-1000 outline-none')}
    >
      {/* overlay */}
      <div
        className={cn(
          `fixed inset-0 z-10 size-full bg-black/50 backdrop-blur-xs transition-all`,
          open.isVisible ? 'opacity-100' : 'opacity-0'
        )}
        onClick={onClose}
      />
      {/* overlay end */}

      <div
        className={cn(
          // pointer-events-none: area kosong di sekitar konten meneruskan
          // klik ke overlay di bawahnya, jadi klik di luar gambar menutup
          // modal. Elemen interaktif menyalakan pointer-events-nya sendiri.
          'pointer-events-none relative z-20 container mx-auto flex h-full flex-col items-center gap-6 px-4 py-10 transition-all',
          open.isVisible
            ? 'translate-y-0 opacity-100'
            : '-translate-y-10 opacity-0'
        )}
      >
        {/* Header */}
        {/* nama panjang turun baris; di layar sempit tombol aksi pindah
            ke baris bawah, bukan terdorong keluar layar. z-10 supaya gambar
            yang di-zoom tidak menutupi tombol tutup/zoom/download */}
        <div className="relative z-10 flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
            <button
              onClick={onClose}
              aria-label={t.close}
              className="pointer-events-auto shrink-0 cursor-pointer"
              type="button"
            >
              <Icon name="times" color="white" />
            </button>

            <div className="flex min-w-0 items-center">
              <span className="flex size-8 shrink-0 items-center justify-center text-white">
                <Icon
                  name={iconName}
                  size={PADDED_FILE_ICONS.has(iconName) ? 32 : 20}
                />
              </span>
              <Text
                value={name}
                variant="p3"
                weight="semibold"
                className="min-w-0 wrap-anywhere text-white!"
              />
            </div>
          </div>

          {(isImage || hideDownloadButton === false) && (
            <PreviewActions
              showZoom={isImage}
              onDownload={() => void runDownload()}
              isDownloading={isDownloading}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              zoom={zoom}
              hideDownloadButton={hideDownloadButton}
              downloadLabel={t.download}
              downloadingLabel={t.downloading}
              zoomInLabel={t.zoomIn}
              zoomOutLabel={t.zoomOut}
            />
          )}
        </div>

        {isImage && (
          <>
            {/* Image Container — selebar gambarnya sendiri (max-*), bukan
                box penuh, supaya sisa area kosong tetap bisa diklik untuk
                menutup. */}
            <div className="flex min-h-0 w-full flex-1 items-center justify-center">
              <img
                ref={imageRef}
                src={src}
                alt={name}
                draggable={false}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onError={markFailed}
                className="pointer-events-auto max-h-full max-w-full touch-none rounded-xl object-contain select-none"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                  transformOrigin: 'center',
                  transition: isDragging ? 'none' : 'transform 0.12s ease-out',
                  cursor:
                    zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
                }}
              />
            </div>

            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-black/60 px-4 py-2 backdrop-blur-sm">
              <Text
                value={zoom > 1 ? t.zoomHint : t.zoomHintShort}
                variant="t3"
                className="whitespace-nowrap text-white/80!"
              />
            </div>
          </>
        )}

        {/* video player */}
        {isVideo && (
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            <video
              src={src}
              controls
              onError={markFailed}
              className={cn(
                'pointer-events-auto max-h-full max-w-full rounded-xl',
                videoProps?.className
              )}
              {...videoProps}
            />
          </div>
        )}

        {isPdf && (
          <div className="pointer-events-auto flex size-full overflow-auto">
            <iframe
              src={src}
              className={cn('h-full w-full', iframeProps?.className)}
              {...iframeProps}
            />
          </div>
        )}

        {isMp3 && (
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            <audio
              src={src}
              controls
              onError={markFailed}
              className={cn(
                'pointer-events-auto w-full max-w-xl',
                audioProps?.className
              )}
              {...audioProps}
            />
          </div>
        )}

        {needsText && !hasText && (
          <div
            role="status"
            className="flex min-h-0 w-full flex-1 items-center justify-center"
          >
            <Text
              value={t.previewLoading}
              variant="t1"
              className="text-white!"
            />
          </div>
        )}

        {isText && hasText && (
          <div
            tabIndex={0}
            className="pointer-events-auto min-h-0 w-full max-w-4xl overflow-auto rounded-xl bg-white p-4"
          >
            <pre className="font-mono text-sm wrap-anywhere whitespace-pre-wrap text-gray-900">
              {text}
            </pre>
          </div>
        )}

        {isCsv && hasText && (
          <div className="pointer-events-auto flex min-h-0 max-w-full flex-col overflow-hidden rounded-xl bg-white">
            <div tabIndex={0} className="min-h-0 flex-1 overflow-auto">
              <table className="border-collapse text-left text-sm text-gray-900">
                <thead>
                  <tr>
                    {Array.from({ length: csvColumnCount }, (_, index) => (
                      <th
                        key={index}
                        scope="col"
                        className="sticky top-0 border-b border-gray-200 bg-gray-50 px-3 py-2 font-semibold whitespace-nowrap"
                      >
                        {csvHeader[index] ?? ''}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {csvBody.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-b border-gray-200">
                      {Array.from({ length: csvColumnCount }, (_, index) => (
                        <td
                          key={index}
                          className="max-w-80 px-3 py-2 align-top wrap-anywhere whitespace-pre-wrap"
                        >
                          {row[index] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {csvTotal > csvBody.length && (
              <Text
                value={t.previewRowsTruncated(csvBody.length, csvTotal)}
                variant="t2"
                className="border-t border-gray-200 px-3 py-2 text-gray-700"
              />
            )}
          </div>
        )}

        {previewKind === 'none' && (
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            <div
              role="status"
              className="pointer-events-auto flex max-w-sm flex-col items-center gap-2 rounded-xl bg-black/60 px-6 py-8 text-center backdrop-blur-sm"
            >
              <Icon name="eye-slash" size={40} color="white" />
              <Text
                value={t.previewUnavailable}
                variant="p3"
                weight="semibold"
                className="text-white!"
              />
              <Text
                value={
                  hideDownloadButton
                    ? t.previewUnavailableHint
                    : t.previewUnavailableDownloadHint
                }
                variant="t1"
                className="text-center text-white/80!"
              />
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

const PreviewActions = ({
  showZoom,
  zoom,
  onZoomIn,
  onZoomOut,
  onDownload,
  isDownloading,
  hideDownloadButton,
  downloadLabel,
  downloadingLabel,
  zoomInLabel,
  zoomOutLabel,
}: {
  showZoom: boolean;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onDownload: () => void;
  isDownloading: boolean;
  hideDownloadButton?: boolean;
  downloadLabel: string;
  downloadingLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
}) => {
  return (
    <div className="pointer-events-auto flex shrink-0 items-center gap-2">
      {showZoom && (
        <>
          <ButtonIcon
            icon="search-plus-fill"
            aria-label={zoomInLabel}
            onClick={onZoomIn}
            disabled={zoom >= MAX_ZOOM}
            type="button"
          />
          <ButtonIcon
            icon="search-minus-fill"
            aria-label={zoomOutLabel}
            onClick={onZoomOut}
            disabled={zoom <= MIN_ZOOM}
            type="button"
          />
        </>
      )}

      {hideDownloadButton === false && (
        <Button
          color="secondary"
          onClick={onDownload}
          type="button"
          loading={isDownloading}
          aria-busy={isDownloading}
        >
          {!isDownloading && <Icon name="download" />}
          <Text
            as={'span'}
            value={isDownloading ? downloadingLabel : downloadLabel}
            weight="medium"
            className="text-primary-1000!"
          />
        </Button>
      )}
    </div>
  );
};

export { ModalPreviewAttachment };
