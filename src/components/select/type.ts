import type { ReactNode } from 'react';
import type { BaseColor } from '../base/type/base-color';
import type { IconNameProps } from '../icons';
import type { SelectSize } from './selectSize';
import type { RKitLanguage } from '../../lib/locale';

export type SelectRawValue = string | number;

export interface BaseOption {
  value: string | number | '';
  label: string;
  description?: string;
  /** Nama ikon (lihat `iconNames`). Nama yang tidak dikenal tidak dirender. */
  icon?: string;
  /** Opsi tampil tapi tidak bisa dipilih, baik lewat klik maupun keyboard. */
  disabled?: boolean;
}

type EmptyObject = Record<string, never>;

export type SelectOption<Extra extends object = object> = BaseOption & Extra;

export type SelectGroup<Extra extends object = object> = {
  label: React.ReactNode;
  options: SelectOption<Extra>[];
};

interface RenderOptionState {
  selected: boolean;
}

export type SelectOnCreateValue = string | number;
export type SelectValue<Extra extends object = object> =
  | SelectOption<Extra>
  | SelectOption<Extra>[]
  | SelectRawValue
  | SelectRawValue[]
  | null;
type BaseSelectProps<Extra extends object = object> = {
  'options'?: (SelectOption<Extra> | SelectGroup<Extra>)[];
  'value'?: SelectValue<Extra>;
  'defaultValue'?: SelectValue<Extra>;
  'getOptionByValue'?: (
    value: SelectRawValue
  ) => SelectOption<Extra> | undefined;

  'isClearable'?: boolean;
  /**
   * @deprecated Use `multiple` instead
   */
  'isMulti'?: boolean;
  'multiple'?: boolean;
  'placeholder'?: string;
  'isSearchable'?: boolean;
  /**
   * @deprecated Use `disabled` instead
   */
  'isDisabled'?: boolean;
  'disabled'?: boolean;
  /** Warna opsi yang disorot/terpilih di daftar. Bawaannya `primary`. */
  'color'?: BaseColor;

  'renderOption'?:
    | ((
        option: SelectOption<Extra>,
        state: RenderOptionState
      ) => React.ReactNode)
    | null;

  'renderValue'?: ((option: SelectOption<Extra>) => React.ReactNode) | null;

  'className'?: string;
  'label'?: string;
  'description'?: string;
  'hint'?: string;
  'errorMessages'?: string | string[];
  'tooltip'?: string;
  'onLoadMore'?: () => void;
  'isLoadingMore'?: boolean;
  'treshold'?: number;

  /**
   * @deprecated Jangan make ini
   */
  'trigger'?: ReactNode;
  /**
   * @deprecated Jangan make ini
   */
  'triggerClassName'?: string;

  'required'?: boolean;
  'isSelectOpen'?: boolean;
  'searchPlaceholder'?: string;
  /**
   * @deprecated Jangan make ini, make searchValue
   */
  'searchOptions'?: string;
  'searchValue'?: string;
  /**
   * @deprecated Jangan make ini, make onSearch
   */
  'onSearchOptions'?: (value: string) => void;
  'onSearch'?: (value: string) => void;
  'onOptionsChange'?: (value: SelectOption<Extra>[]) => void;
  'onOpenChange'?: (value: boolean) => void;
  'icon'?: IconNameProps;
  'creatable'?: boolean;
  'onCreate'?: (value: SelectOnCreateValue) => void;
  'loadingOnCreate'?: boolean;
  'size'?: SelectSize;

  /**
   * Elemen tempat menu dropdown di-portal. Default: ancestor terdekat
   * `[data-slot="sheet-content"]`/`[role="dialog"]` (Sheet/Modal), atau
   * `document.body` kalau gak ada — biar gak lolos dari focus trap dialog.
   */
  'portalContainer'?: HTMLElement | null;
  'language'?: RKitLanguage;
  /** Nama kontrol bila tidak ada `label` yang terlihat. */
  'aria-label'?: string;
  /** Id elemen yang menjadi nama kontrol, menggantikan `label`. */
  'aria-labelledby'?: string;
};

type SelectPropsWithCustomRender<Extra extends object = EmptyObject> = {
  renderOptions: ({
    options,
    isLoadingMore,
  }: {
    options: SelectOption<Extra>[];
    isLoadingMore?: boolean;
  }) => React.ReactNode;

  onChange?: never;
};

type SelectPropsWithDefaultBehavior<Extra extends object = EmptyObject> = {
  renderOptions?: undefined;

  onChange?: (
    value: SelectOption<Extra> | SelectOption<Extra>[] | null
  ) => void;
};

export type SelectProps<Extra extends object = object> =
  BaseSelectProps<Extra> &
    (
      | SelectPropsWithCustomRender<Extra>
      | SelectPropsWithDefaultBehavior<Extra>
    );
