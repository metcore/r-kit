import type { VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import type { chipVariants } from './chip-variants';
import type { BaseColor } from '../base/type/base-color';
import type { RKitLanguage } from '../../lib/locale';

export type ChipValue = string | number;

export interface ChipContextValue {
  selectedValues: ChipValue[];
  toggleSelection: (value: ChipValue) => void;
  color?: BaseColor | null;
  hexColor?: string;
  size?: 'sm' | 'md' | 'lg';
  block?: boolean;
  dismissible?: boolean;
  onDismiss?: (value: ChipValue) => void;
  dismissLabel?: ChipDismissLabel;
  language?: RKitLanguage;
}

/**
 * Label pembaca layar untuk tombol silang. Fungsi menerima `value` chip,
 * supaya tiap chip bisa punya label sendiri (mis. "Remove keyword serum").
 */
export type ChipDismissLabel = string | ((value?: ChipValue) => string);

export interface ChipProps extends Omit<
  VariantProps<typeof chipVariants>,
  'state'
> {
  value?: ChipValue;
  selected?: boolean;
  disabled?: boolean;
  onClick?: (value?: ChipValue) => void;
  children: ReactNode;
  className?: string;
  dismissible?: boolean;
  onDismiss?: (value?: ChipValue) => void;
  /** aria-label tombol silang. Bawaan: "Hapus". */
  dismissLabel?: ChipDismissLabel;
  language?: RKitLanguage;
  hexColor?: string;
  /**
   * `false` untuk chip yang cuma label: dirender sebagai `<span>` tanpa
   * kursor pointer dan efek hover. Bawaan: `true`.
   */
  interactive?: boolean | null;
}

export interface ChipOptionProps {
  value: string | number;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
}

export type ChipOption = ChipOptionProps;

export type ChipSelectedProps = ChipValue | ChipValue[];

export interface ChipArrayProps {
  options?: ChipOptionProps[];
  selected?: ChipSelectedProps;
  onSelect?: (selected: ChipValue[]) => void;
  direction?: 'horizontal' | 'vertical';
  color?: BaseColor | null;
  hexColor?: string;
  multiple?: boolean;
  scrollable?: boolean;
  block?: boolean;
  size?: 'sm' | 'md' | 'lg';
  footer?: ReactNode;
  header?: ReactNode;
  children?: ReactNode;
  className?: string;
  dismissible?: boolean;
  reorderable?: boolean;
  onDismiss?: (value: ChipValue) => void;
  /** aria-label tombol silang tiap chip. Bawaan: "Hapus". */
  dismissLabel?: ChipDismissLabel;
  language?: RKitLanguage;
  onReorder?: (options: ChipOptionProps[]) => void;
}
