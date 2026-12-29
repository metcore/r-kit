import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';
import { cn } from '../../lib/utils';
import { restoreFocus, trapTabKey } from './focus';
import { lockBodyScroll, unlockBodyScroll } from './scroll-lock';
import { Button } from '../button';
import { Icon } from '../icons';
import { Text } from '../text';
import { ButtonIcon } from '../button-icon/button-icon';
import { getIconName } from '../input-file/helpers';

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 5;
const ZOOM_STEP = 0.5;

// pake open dan visible biar bisa mainin transisi smooth
interface ModalPreviewProps {
  onClose: () => void;
  src: string;
  name: string;
  /** Nama file saat diunduh dan yang dikirim ke `onDownload`. Bawaan: `name`. */
  downloadName?: string;
  type: string;
  iframeProps?: React.IframeHTMLAttributes<HTMLIFrameElement>;
  audioProps?: React.AudioHTMLAttributes<HTMLAudioElement>;
  videoProps?: React.VideoHTMLAttributes<HTMLVideoElement>;
  onDownload?: (data: { src?: string; name?: string }) => void;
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

  const isImage = type?.startsWith('image/');
  const isMp3 = type?.startsWith('audio/');
  const isVideo = type?.startsWith('video/');
  const isPdf = type === 'application/pdf';

  const iconName = getIconName({ fileType: type });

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
          `fixed inset-0 z-10 size-full bg-black/40 transition-all`,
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
              {iconName && (
                <Icon name={iconName} size={48} className="shrink-0" />
              )}
              <Text
                value={name}
                variant="p3"
                weight="semibold"
                className="min-w-0 wrap-anywhere text-white!"
              />
            </div>
          </div>

          {isImage && (
            <ZoomController
              onDownload={
                onDownload
                  ? () => onDownload?.({ src, name: fileNameForDownload })
                  : () => void handleDownload()
              }
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              zoom={zoom}
              hideDownloadButton={hideDownloadButton}
              downloadLabel={t.download}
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
          <div className="pointer-events-auto flex size-full overflow-auto">
            <video
              src={src}
              controls
              className={cn(
                'h-full w-full rounded-xl object-contain',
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
          <div className="flex size-full items-center justify-center overflow-auto">
            <audio
              src={src}
              controls
              className={cn(
                'pointer-events-auto h-full w-full',
                audioProps?.className
              )}
              {...audioProps}
            />
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

const ZoomController = ({
  zoom,
  onZoomIn,
  onZoomOut,
  onDownload,
  hideDownloadButton,
  downloadLabel,
  zoomInLabel,
  zoomOutLabel,
}: {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onDownload: () => void;
  hideDownloadButton?: boolean;
  downloadLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
}) => {
  return (
    <div className="pointer-events-auto flex shrink-0 items-center gap-2">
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

      {hideDownloadButton === false && (
        <Button color="secondary" onClick={onDownload} type="button">
          <Icon name="download" />
          <Text
            as={'span'}
            value={downloadLabel}
            weight="medium"
            className="text-primary-1000!"
          />
        </Button>
      )}
    </div>
  );
};

export { ModalPreviewAttachment };
