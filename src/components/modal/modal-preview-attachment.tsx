import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils';
import { lockBodyScroll, unlockBodyScroll } from './scroll-lock';
import { Button } from '../button';
import { Icon } from '../icons';
import { Text } from '../text';
import { getIconName } from '../input-file/helpers';
import { ButtonIcon } from '../button-icon/button-icon';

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
}: ModalPreviewProps) => {
  const [mounted, setMounted] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const isImage = type?.startsWith('image/');
  const isMp3 = type?.startsWith('audio/');
  const isVideo = type?.startsWith('video/');
  const isPdf = type === 'application/pdf';

  const iconName = getIconName({ fileType: type });

  const MIN_ZOOM = 0.5;
  const MAX_ZOOM = 5;
  const ZOOM_STEP = 0.5;

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const newZoom = Math.max(prev - ZOOM_STEP, MIN_ZOOM);
      if (newZoom <= 1) {
        setPosition({ x: 0, y: 0 });
      }
      return newZoom;
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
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

  // Reset zoom and position when modal closes
  useEffect(() => {
    if (open.isOpen === false) {
      setZoom(1);
      setPosition({ x: 0, y: 0 });
      setIsDragging(false);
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

  if (mounted === false || open.isOpen === false) return null;

  return createPortal(
    <div className={cn('fixed inset-0 z-1000')}>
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
          'relative z-20 container mx-auto flex h-full flex-col items-center gap-6 px-4 py-10 transition-all',
          open.isVisible
            ? 'translate-y-0 opacity-100'
            : '-translate-y-10 opacity-0'
        )}
      >
        {/* Header */}
        {/* nama panjang turun baris; di layar sempit tombol aksi pindah
            ke baris bawah, bukan terdorong keluar layar */}
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
            <button
              onClick={onClose}
              className="shrink-0 cursor-pointer"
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
                  : () => handleDownload()
              }
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              maxZoom={MAX_ZOOM}
              minZoom={MIN_ZOOM}
              zoom={zoom}
              hideDownloadButton={hideDownloadButton}
            />
          )}
        </div>

        {isImage && (
          <>
            {/* Image Container */}
            <div
              className="scrollbar-hide relative flex size-full justify-center overflow-auto rounded-xl"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{
                cursor:
                  zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
              }}
            >
              <img
                src={src}
                alt={name}
                draggable={false}
                className="h-full rounded-xl object-contain select-none"
                style={{
                  transform: `scale(${zoom}) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
                  transformOrigin: 'top left',
                  transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                }}
              />
            </div>

            {/* Helper text when zoomed */}
            {zoom > 1 && (
              <div className="absolute bottom-14 left-1/2 -translate-x-1/2 rounded-lg bg-black/60 px-4 py-2 backdrop-blur-sm">
                <Text
                  value="Click and drag to pan • Scroll to zoom"
                  variant="t3"
                  className="text-white/80!"
                />
              </div>
            )}
          </>
        )}

        {/* video player */}
        {isVideo && (
          <div className="flex size-full overflow-auto">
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
          <div className="flex size-full overflow-auto">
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
              className={cn('h-full w-full', audioProps?.className)}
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
  maxZoom,
  minZoom,
  hideDownloadButton,
}: {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onDownload: () => void;
  maxZoom: number;
  minZoom: number;
  hideDownloadButton?: boolean;
}) => {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <ButtonIcon
        icon="search-plus-fill"
        onClick={onZoomIn}
        disabled={zoom >= maxZoom}
        type="button"
      />
      <ButtonIcon
        icon="search-minus-fill"
        onClick={onZoomOut}
        disabled={zoom <= minZoom}
        type="button"
      />

      {hideDownloadButton === false && (
        <Button color="secondary" onClick={onDownload} type="button">
          <Icon name="download" />
          <Text
            as={'span'}
            value={'Download'}
            weight="medium"
            className="text-primary-1000!"
          />
        </Button>
      )}
    </div>
  );
};

export { ModalPreviewAttachment };
