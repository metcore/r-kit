import type { ReactNode } from 'react';
import type { RKitLanguage } from '../../lib/locale';
import type {
  modalOverlayVariantsProps,
  ModalVariantProps,
} from './modal-variants';

export interface ModalProps
  extends ModalVariantProps, modalOverlayVariantsProps {
  isOpen: boolean;
  onClose?: () => void;
  children: ReactNode;
  /** Menutup modal saat area gelap diklik. Bawaan `false` (opt-in). */
  closeOnOverlayClick?: boolean;
  /** Menutup modal saat Esc ditekan. Bawaan `true`. */
  closeOnEsc?: boolean;
  /** @deprecated Tidak berpengaruh — pakai `closable` untuk tombol silang. */
  showCloseButton?: boolean;
  /** Menampilkan tombol silang. Bawaan `true`. */
  closable?: boolean;
  title?: string;
  description?: string;
  language?: RKitLanguage;
}

export interface ModalComponentProps {
  children: ReactNode;
  className?: string;
}
