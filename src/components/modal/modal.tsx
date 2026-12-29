import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../icons';
import { getRKitMessages } from '../../lib/locale';
import { cn } from '../../lib/utils';
import type { ModalComponentProps, ModalProps } from './type';
import { modalOverlayVariants, modalVariants } from './modal-variants';
import { restoreFocus, trapTabKey } from './focus';
import { lockBodyScroll, unlockBodyScroll } from './scroll-lock';

// ModalTitle mendaftarkan diri supaya dialog hanya menunjuk judul yang memang
// ada di layar.
const ModalTitleContext = React.createContext<{
  titleId: string;
  setHasTitle: (value: boolean) => void;
} | null>(null);

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  children,
  size,
  position,
  title,
  description,
  closable = true,
  closeOnOverlayClick = false,
  closeOnEsc = true,
  language,
  'aria-label': ariaLabel,
}) => {
  const t = getRKitMessages(language).modal;
  const [mounted, setMounted] = React.useState<boolean>(false);
  const [isVisible, setIsVisible] = React.useState<boolean>(isOpen);
  const [animationState, setAnimationState] = React.useState<'open' | 'closed'>(
    'open'
  );
  const modalRef = useRef<HTMLDivElement>(null);
  const lastFocusedElement = useRef<HTMLElement | null>(null);
  const titleId = React.useId();
  const [hasTitle, setHasTitle] = React.useState<boolean>(false);
  const titleContext = React.useMemo(
    () => ({ titleId, setHasTitle }),
    [titleId]
  );

  const hasHeader = Boolean(title ?? description);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen === true) {
      setIsVisible(true);
      setAnimationState('open');
      lockBodyScroll();
      // Dibuka lagi saat animasi tutup belum selesai: fokus masih di dalam
      // modal, jadi pemicu yang sudah tercatat dipertahankan.
      if (modalRef.current?.contains(document.activeElement) !== true) {
        lastFocusedElement.current = document.activeElement as HTMLElement;
      }
      return () => {
        unlockBodyScroll();
      };
    } else {
      setAnimationState('closed');

      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isVisible === false) restoreFocus(lastFocusedElement.current);
  }, [isVisible]);

  // `{open && <Modal isOpen />}` melepas modal tanpa lewat isOpen=false.
  useEffect(() => () => restoreFocus(lastFocusedElement.current), []);

  // Pindahkan fokus ke wadah dialog, kecuali isinya sudah punya `autoFocus`.
  useEffect(() => {
    if (mounted === false || isVisible === false || isOpen === false) return;

    const moveFocusInside = () => {
      const root = modalRef.current;
      if (root === null || root.contains(document.activeElement)) return;
      root.focus({ preventScroll: true });
    };

    moveFocusInside();
    // Modal yang dibuka dari item Dropdown: saat menu dilepas, Radix
    // mengembalikan fokus ke tombol menu sesudah modal tampil. Tombol itulah
    // pemicu sebenarnya (item menunya sudah hilang), jadi catat lalu ambil
    // kembali fokusnya.
    const timer = setTimeout(() => {
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        active !== document.body &&
        modalRef.current?.contains(active) === false &&
        lastFocusedElement.current?.isConnected !== true
      ) {
        lastFocusedElement.current = active;
      }
      moveFocusInside();
    }, 50);
    return () => clearTimeout(timer);
  }, [mounted, isVisible, isOpen]);

  useEffect(() => {
    // Modal yang dirender dengan isOpen=true sejak awal: render pertama masih
    // mengembalikan null (belum mounted) sehingga ref kosong. Tanpa `mounted`
    // di dependensi, efek ini tidak pernah jalan ulang dan Esc tidak berfungsi.
    if (mounted === false || isVisible === false || modalRef.current === null)
      return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Komponen di dalam modal (mis. menu Select) yang sudah memakai Esc
        // untuk dirinya sendiri menandai event-nya, jadi modal tidak ikut tutup.
        if (e.defaultPrevented || !closeOnEsc) return;
        onClose?.();
        return;
      }

      // Panel di dalam modal (mis. Popover) memutar Tab-nya sendiri.
      if (e.key !== 'Tab' || e.defaultPrevented) return;
      trapTabKey(e, modalRef.current!);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mounted, isVisible, onClose, closeOnEsc]);

  if (mounted === false || isVisible === false) return null;

  // Opt-in: sebelum perbaikan backdrop, klik area gelap tidak pernah menutup
  // modal dan consumer menulis `onClose` dengan anggapan itu.
  const handleBackdropClick = () => {
    if (closeOnOverlayClick) onClose?.();
  };

  return createPortal(
    <ModalTitleContext.Provider value={titleContext}>
      <div
        className={cn(
          modalOverlayVariants({ position, state: animationState })
        )}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          onClick={handleBackdropClick}
        />

        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          aria-labelledby={
            ariaLabel === undefined && hasTitle === true ? titleId : undefined
          }
          tabIndex={-1}
          className={cn(
            'flex max-h-[90vh] flex-col overflow-hidden',
            modalVariants({ size, state: animationState })
          )}
        >
          {closable && !hasHeader && (
            <button
              type="button"
              onClick={onClose}
              className="focus:ring-primary-300 absolute top-4 right-4 cursor-pointer rounded-sm p-1 text-gray-900 opacity-70 transition hover:opacity-100 focus:ring-2 focus:outline-none"
              aria-label={t.close}
            >
              <Icon name="times" size={24} />
            </button>
          )}
          {hasHeader && (
            <ModalHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col space-y-1.5">
                  {Boolean(title) && <ModalTitle>{title}</ModalTitle>}
                  {Boolean(description) && (
                    <ModalDescription>{description}</ModalDescription>
                  )}
                </div>

                {closable && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="focus:ring-primary-300 mt-0.5 shrink-0 cursor-pointer rounded-sm p-1 text-gray-900 opacity-70 transition hover:opacity-100 focus:ring-2 focus:outline-none"
                    aria-label={t.close}
                  >
                    <Icon name="times" size={20} />
                  </button>
                )}
              </div>
            </ModalHeader>
          )}

          {children}
        </div>
      </div>
    </ModalTitleContext.Provider>,
    document.body
  );
};

export const ModalHeader: React.FC<ModalComponentProps> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      'flex flex-col space-y-1.5 border-b border-gray-200 px-6 py-4',
      className
    )}
  >
    {children}
  </div>
);

export const ModalTitle: React.FC<ModalComponentProps> = ({
  children,
  className,
}) => {
  const context = React.useContext(ModalTitleContext);
  const setHasTitle = context?.setHasTitle;

  useEffect(() => {
    setHasTitle?.(true);
    return () => setHasTitle?.(false);
  }, [setHasTitle]);

  return (
    <h2
      id={context?.titleId}
      className={cn(
        'text-lg leading-5 font-semibold tracking-tight',
        className
      )}
    >
      {children}
    </h2>
  );
};

export const ModalDescription: React.FC<ModalComponentProps> = ({
  children,
  className,
}) => (
  <p className={cn('text-sm leading-6 text-gray-700', className)}>{children}</p>
);

export const ModalBody: React.FC<ModalComponentProps> = ({
  children,
  className,
}) => (
  <div
    tabIndex={-1}
    className={cn('flex-1 overflow-y-auto px-6 py-4', className)}
  >
    {children}
  </div>
);

export const ModalFooter: React.FC<ModalComponentProps> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      'flex items-center justify-end gap-2 border-t border-gray-200 px-6 py-4',
      className
    )}
  >
    {children}
  </div>
);
