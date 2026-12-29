import type { CSSProperties } from 'react';

export type FormSizeType = 'sm' | 'md' | 'lg' | null;

export interface FormLabelProps {
  htmlFor?: string;
  /** Id teks label (tanpa tanda wajib & tooltip) untuk `aria-labelledby`. */
  labelId?: string;
  required?: boolean;
  size?: FormSizeType;
  className?: string;
  children: React.ReactNode;
  tooltip?: string;
}

export interface FormDescriptionProps {
  size?: FormSizeType;
  className?: string;
  children: React.ReactNode;
}

export interface FormHintProps {
  size?: FormSizeType;
  className?: string;
  children: React.ReactNode;
}

export interface FormErrorMessagesProps {
  messages?: string | string[];
  size?: FormSizeType;
  className?: string;
}

export interface FormErrorMessageProps {
  size?: FormSizeType;
  className?: string;
  children: React.ReactNode;
}

export interface FormFieldProps {
  label?: string;
  description?: string;
  hint?: string;
  errorMessages?: string | string[];
  required?: boolean;
  size?: FormSizeType;
  htmlFor?: string;
  /** Id teks label, dipasang di `aria-labelledby` kontrol yang bukan `<input>`. */
  labelId?: string;
  className?: string;
  children: React.ReactNode;
  tooltip?: string;
  style?: CSSProperties;
}
