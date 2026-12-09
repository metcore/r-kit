import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../icons';
import { getRKitMessages } from '../../lib/locale';
import { cn } from '../../lib/utils';
import type { ModalComponentProps, ModalProps } from './type';
import { modalOverlayVariants, modalVariants } from './modal-variants';
import { lockBodyScroll, unlockBodyScroll } from './scroll-lock';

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
}) => {
  const t = getRKitMessages(language).modal;
  const [mounted, setMounted] = React.useState<boolean>(false);
  const [isVisible, setIsVisible] = React.useState<boolean>(isOpen);
  const [animationState, setAnimationState] = React.useState<'open' | 'closed'>(
    'open'
  );
  const modalRef = useRef<HTMLDivElement>(null);
  const lastFocusedElement = useRef<HTMLElement | null>(null);

  const hasHeader = Boolean(title ?? description);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen === true) {
      setIsVisible(true);
      setAnimationState('open');
      lockBodyScroll();
      lastFocusedElement.current = document.activeElement as HTMLElement;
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
    if (isVisible === false && lastFocusedElement.current) {
      lastFocusedElement.current.focus();
    }
  }, [isVisible]);

  useEffect(() => {
    // Modal yang dirender dengan isOpen=true sejak awal: render pertama masih
    // mengembalikan null (belum mounted) sehingga ref kosong. Tanpa `mounted`
    // di dependensi, efek ini tidak pernah jalan ulang dan Esc tidak berfungsi.
    if (mounted === false || isVisible === false || modalRef.current === null)
      return;

    const focusableSelector =
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

    const getFocusable = () =>
      Array.from(
        modalRef.current!.querySelectorAll<HTMLElement>(focusableSelector)
      );

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Komponen di dalam modal (mis. menu Select) yang sudah memakai Esc
        // untuk dirinya sendiri menandai event-nya, jadi modal tidak ikut tutup.
        if (e.defaultPrevented || !closeOnEsc) return;
        onClose?.();
        return;
      }

      if (e.key !== 'Tab') return;

      const focusableElements = getFocusable();
      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const active = document.activeElement as HTMLElement;

      const isFocusInsideModal = modalRef.current!.contains(active);

      //  TAB pertama kali, focus masih di luar modal
      if (!isFocusInsideModal) {
        e.preventDefault();
        first.focus();
        return;
      }

      // Trap focus
      if (e.shiftKey) {
        if (active === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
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
    <>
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
    </>,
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
}) => (
  <h2
    className={cn('text-lg leading-5 font-semibold tracking-tight', className)}
  >
    {children}
  </h2>
);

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
