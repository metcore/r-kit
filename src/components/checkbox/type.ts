import type { BaseColor } from '../base/type/base-color';

export type SizeType = 'sm' | 'md' | 'lg';

export type IconType = 'check' | 'minus';

export type CheckboxValue = number | string;
export interface CheckboxProps {
  /** Menunjuk ke `<button role="checkbox">`, bukan pembungkusnya. */
  'ref'?: React.Ref<HTMLButtonElement>;
  'id'?: string;
  'value'?: CheckboxValue;
  'checked'?: boolean;
  'defaultChecked'?: boolean;
  'disabled'?: boolean;
  'required'?: boolean;
  'size'?: SizeType;
  'color'?: BaseColor;
  /** `minus` pada checkbox tercentang berarti terpilih sebagian. */
  'icon'?: IconType;
  /**
   * @deprecated Gunakan onChange
   */
  'onCheckedChange'?: (checked: boolean) => void;
  'onChange'?: (checked: boolean) => void;
  'className'?: string;
  'tooltip'?: string;
  /** Nama untuk pembaca layar kalau tidak ada `label` yang terlihat (misal di baris tabel). */
  'aria-label'?: string;
  /** Id elemen yang menjadi nama kontrol ini. */
  'aria-labelledby'?: string;
}

export interface CheckboxGroupProps {
  value?: CheckboxValue[];
  defaultValue?: CheckboxValue[];
  /**
   * @deprecated Gunakan OnChange
   */
  onValueChange?: (value: CheckboxValue[]) => void;
  onChange?: (value: CheckboxValue[]) => void;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  size?: SizeType;
  color?: BaseColor;
  icon?: IconType;
  className?: string;
  children?: React.ReactNode;
}

export interface CheckboxGroupContextValue {
  value?: CheckboxValue[];
  onChange?: (value: CheckboxValue[]) => void;
  disabled?: boolean;
  name?: string;
  size?: SizeType;
  color?: BaseColor;
  icon?: 'check' | 'minus';
}
