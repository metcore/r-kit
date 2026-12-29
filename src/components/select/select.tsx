import React, {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useCallback,
  useId,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent as RMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import type {
  SelectGroup,
  SelectOption,
  SelectProps,
  SelectRawValue,
  SelectValue,
} from './type';
import { getRKitMessages } from '../../lib/locale';
import { Icon, type IconNameProps } from '../icons';
import { cn, fieldHasError } from '../../lib/utils';
import { FormField } from '../form';
import { RoundedSpinner } from '../loading';
import clsx from 'clsx';
import { Chip } from '../chip';
import { Text } from '../text';
import { Button } from '../button';
import { selectSize, type SelectSize } from './selectSize';
import { useInputGroup, useInputGroupControl } from '../input-group';

const isGroup = <Extra extends object>(
  item: SelectOption<Extra> | SelectGroup<Extra>
): item is SelectGroup<Extra> =>
  item != null && Array.isArray((item as SelectGroup<Extra>).options);

const isRawValue = (v: unknown): v is SelectRawValue =>
  typeof v === 'string' || typeof v === 'number';

const valuesEqual = (a: string | number, b: string | number): boolean =>
  a === b || String(a) === String(b);

const getValueKey = <Extra extends object>(
  v: SelectOption<Extra> | SelectRawValue
): string | number => (isRawValue(v) ? v : v.value);

const getSearchText = <Extra extends object>(
  option: SelectOption<Extra>
): string =>
  typeof option.label === 'string' ? option.label : String(option.value ?? '');

type SelectFilterOption<Extra extends object> =
  | boolean
  | ((option: SelectOption<Extra>, search: string) => boolean);

type RenderEntry<Extra extends object> =
  | {
      kind: 'group';
      label: React.ReactNode;
      items: { option: SelectOption<Extra>; index: number }[];
    }
  | { kind: 'option'; option: SelectOption<Extra>; index: number };

const MENU_MAX_HEIGHT = 320;
const MENU_GAP = 4;
const MENU_MIN_WIDTH = 160;
const MENU_MAX_WIDTH = 320;
const MENU_VIEWPORT_MARGIN = 8;

// Teks yang terpotong "..." tetap bisa dibaca utuh lewat tooltip bawaan browser.
const getOptionTitle = (option: {
  label: string;
  description?: string;
}): string | undefined =>
  [option.label, option.description]
    .filter((text) => typeof text === 'string' && text !== '')
    .join('\n') || undefined;

const fontSizeMap = {
  single: {
    sm: 't3',
    md: 't2',
    lg: 't1',
  },
  multiple: {
    sm: 't4',
    md: 't3',
    lg: 't2',
  },
} as const;

const iconSizeMap = {
  sm: 16,
  md: 18,
  lg: 20,
} as const;

export function Select<Extra extends object = object>({
  options = [],
  'value': valueProp,
  defaultValue = null,
  onChange,
  isMulti = false,
  multiple = false,
  'placeholder': placeholderProp,
  isSearchable = true,
  isClearable = true,
  isDisabled = false,
  disabled = false,
  renderOption = null,
  color = 'primary',
  renderValue = null,
  className,
  label,
  description,
  hint,
  tooltip,
  errorMessages,
  isLoadingMore,
  onLoadMore,
  treshold = 0,
  trigger,
  triggerClassName,
  renderOptions,
  onSearchOptions,
  onSearch,
  onOptionsChange,
  required,
  isSelectOpen,
  onOpenChange,
  searchOptions,
  searchValue,
  'searchPlaceholder': searchPlaceholderProp,
  icon,
  creatable = false,
  onCreate,
  loadingOnCreate = false,
  size = 'md',
  filterOption = true,
  isLoading = false,
  getOptionByValue,
  portalContainer,
  language,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}: SelectProps<Extra> & {
  filterOption?: SelectFilterOption<Extra>;
  isLoading?: boolean;
  defaultValue?: SelectValue<Extra>;
}) {
  const t = getRKitMessages(language).select;
  const placeholder = placeholderProp ?? t.placeholder;
  const searchPlaceholder = searchPlaceholderProp ?? t.searchPlaceholder;
  // Mulai dari isSelectOpen: kalau selalu false, saat mount effect di bawah
  // melapor false ke parent sementara prop membuka true -> saling balas
  // tanpa henti (Maximum update depth)
  const [isOpen, setIsOpen] = useState(isSelectOpen ?? false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const listboxId = useId();
  const labelId = useId();
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({
    position: 'fixed',
    top: -9999,
    left: -9999,
    visibility: 'hidden',
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const listContainerRef = useRef<HTMLDivElement>(null);

  const isMultiMode: boolean = isMulti || multiple;
  const isDisabledMode: boolean = isDisabled || disabled;
  const isControlled = valueProp !== undefined && valueProp !== null;
  const [internalValue, setInternalValue] =
    useState<SelectValue<Extra>>(defaultValue);
  const value = isControlled ? valueProp : internalValue;

  const commit = useCallback(
    (next: SelectOption<Extra> | SelectOption<Extra>[] | null) => {
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  const isSearchControlled =
    searchOptions !== undefined || searchValue !== undefined;

  const effectiveSearchTerm = isSearchControlled
    ? searchOptions !== undefined && searchOptions !== null
      ? searchOptions
      : searchValue !== undefined && searchValue !== null
        ? searchValue
        : ''
    : searchTerm;

  const group = useInputGroup();
  const inControl = useInputGroupControl();
  const inGroup = group !== null;

  const onOptionsChangeRef = useRef(onOptionsChange);
  const onOpenChangeRef = useRef(onOpenChange);
  const onSearchRef = useRef(onSearch);
  const onSearchOptionsRef = useRef(onSearchOptions);
  useEffect(() => {
    onOptionsChangeRef.current = onOptionsChange;
    onOpenChangeRef.current = onOpenChange;
    onSearchRef.current = onSearch;
    onSearchOptionsRef.current = onSearchOptions;
  });
  // Kata pencarian terakhir yang sudah dikirim ke onSearch/onSearchOptions.
  const emittedSearchRef = useRef('');

  useEffect(() => {
    const el = menuRef.current;
    if (!isOpen || !el) return;

    const stop = (e: Event) => e.stopPropagation();
    el.addEventListener('wheel', stop, { passive: false });
    el.addEventListener('touchmove', stop, { passive: false });

    return () => {
      el.removeEventListener('wheel', stop);
      el.removeEventListener('touchmove', stop);
    };
  }, [isOpen]);

  const { filteredOptions, renderEntries } = useMemo(() => {
    const flat: SelectOption<Extra>[] = [];
    const entries: RenderEntry<Extra>[] = [];
    const term = effectiveSearchTerm.toLowerCase();

    const matches = (o: SelectOption<Extra>) => {
      if (filterOption === false) return true;
      if (typeof filterOption === 'function')
        return filterOption(o, searchTerm);
      return getSearchText(o).toLowerCase().includes(term);
    };

    for (const item of options as (
      | SelectOption<Extra>
      | SelectGroup<Extra>
    )[]) {
      if (isGroup(item)) {
        const matched = item.options.filter(matches);
        if (matched.length === 0) continue;

        const items = matched.map((option) => {
          const index = flat.length;
          flat.push(option);
          return { option, index };
        });

        entries.push({ kind: 'group', label: item.label, items });
      } else {
        if (!matches(item)) continue;
        const index = flat.length;
        flat.push(item);
        entries.push({ kind: 'option', option: item, index });
      }
    }

    return { filteredOptions: flat, renderEntries: entries };
  }, [options, searchTerm, filterOption]);

  const flatOptions = useMemo(() => {
    const flat: SelectOption<Extra>[] = [];
    for (const item of options as (
      | SelectOption<Extra>
      | SelectGroup<Extra>
    )[]) {
      if (isGroup(item)) flat.push(...item.options);
      else flat.push(item);
    }
    return flat;
  }, [options]);

  const toOption = useCallback(
    (v: SelectOption<Extra> | SelectRawValue): SelectOption<Extra> => {
      const key = getValueKey(v);

      const match =
        getOptionByValue?.(key) ??
        flatOptions.find((o) => valuesEqual(o.value, key));
      if (match) return match;

      if (!isRawValue(v)) return v;
      return { value: v, label: String(v) } as SelectOption<Extra>;
    },
    [flatOptions, getOptionByValue]
  );

  const selectedOptions = useMemo<SelectOption<Extra>[]>(() => {
    if (
      value == null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0)
    ) {
      return [];
    }
    const arr = (Array.isArray(value) ? value : [value]) as (
      | SelectOption<Extra>
      | SelectRawValue
    )[];
    return arr.filter((v) => v != null).map(toOption);
  }, [value, toOption]);

  const handleScroll = useCallback(() => {
    const el = listContainerRef.current;
    if (!el || Boolean(isLoadingMore)) return;

    const isAtBottom =
      el.scrollTop + el.clientHeight >= el.scrollHeight - treshold;

    if (isAtBottom) {
      onLoadMore?.();
    }
  }, [isLoadingMore, onLoadMore, treshold]);

  const updateMenuPosition = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < MENU_MAX_HEIGHT && spaceAbove > spaceBelow;

    // Tanpa batas ini menu (position fixed) melebar mengikuti teks terpanjang.
    // Batasnya selebar pemicu atau 320px, mana yang lebih besar, tetapi tidak
    // melewati tepi kanan layar.
    const availableWidth = Math.max(
      document.documentElement.clientWidth - rect.left - MENU_VIEWPORT_MARGIN,
      0
    );

    setMenuStyle({
      position: 'fixed',
      left: rect.left,
      minWidth: Math.min(MENU_MIN_WIDTH, availableWidth),
      maxWidth: Math.min(Math.max(rect.width, MENU_MAX_WIDTH), availableWidth),
      ...(openUp
        ? { bottom: viewportHeight - rect.top + MENU_GAP }
        : { top: rect.bottom + MENU_GAP }),
    });
  }, []);

  const isSelected = useCallback(
    (option: SelectOption<Extra>): boolean =>
      selectedOptions.some((o) => o.value === option.value),
    [selectedOptions]
  );

  // Lompati opsi nonaktif saat navigasi panah; berputar di ujung daftar.
  const nextEnabledIndex = useCallback(
    (from: number, step: 1 | -1): number => {
      const total = filteredOptions.length;
      for (let i = 1; i <= total; i++) {
        const idx = (from + step * i + total) % total;
        if (filteredOptions[idx]?.disabled !== true) return idx;
      }
      return from;
    },
    [filteredOptions]
  );

  const handleSelect = useCallback(
    (option: SelectOption<Extra>) => {
      if (option.disabled === true) return;
      if (isMultiMode) {
        const exists = selectedOptions.some((v) => v.value === option.value);
        const newValue = exists
          ? selectedOptions.filter((v) => v.value !== option.value)
          : [...selectedOptions, option];
        commit(newValue);
        const idx = filteredOptions.findIndex((o) => o.value === option.value);
        setHighlightedIndex(idx);
        containerRef.current?.focus();
        return;
      }
      commit(option);
      setIsOpen(false);
      setSearchTerm('');
    },
    [isMultiMode, selectedOptions, commit, filteredOptions]
  );

  const handleRemove = useCallback(
    (option: SelectOption<Extra>, e: RMouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (isMultiMode) {
        commit(selectedOptions.filter((v) => v.value !== option.value));
      } else {
        commit(null);
      }
    },
    [isMultiMode, selectedOptions, commit]
  );

  const handleClear = useCallback(
    (e: RMouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      commit(isMultiMode ? [] : null);
    },
    [isMultiMode, commit]
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      // container tetap bisa fokus lewat klik (tabIndex -1), jadi keyboard
      // juga harus dikunci saat disabled
      if (isDisabledMode) return;
      if (!isOpen) {
        if (['Enter', ' ', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          setIsOpen(true);
        }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setHighlightedIndex(() => nextEnabledIndex(highlightedIndex, 1));
          break;

        case 'ArrowUp':
          e.preventDefault();
          setHighlightedIndex(() => nextEnabledIndex(highlightedIndex, -1));
          break;

        case 'Enter': {
          e.preventDefault();
          const opt = filteredOptions[highlightedIndex];
          if (opt !== undefined) handleSelect(opt);
          break;
        }

        case 'Escape':
          // Tandai supaya Modal di atasnya tidak ikut tertutup — Esc pertama
          // hanya menutup menu ini.
          e.preventDefault();
          setIsOpen(false);
          setSearchTerm('');
          break;

        default:
          break;
      }
    },
    [
      isDisabledMode,
      isOpen,
      filteredOptions,
      highlightedIndex,
      handleSelect,
      nextEnabledIndex,
    ]
  );
  function getFontSize(size: SelectSize, multiple?: boolean) {
    const currentSize = size ?? 'md';

    return multiple == true
      ? fontSizeMap.multiple[currentSize]
      : fontSizeMap.single[currentSize];
  }
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchTerm]);

  useEffect(() => {
    optionRefs.current.length = filteredOptions.length;
  }, [filteredOptions]);

  useEffect(() => {
    const el = optionRefs.current[highlightedIndex];
    const container = listContainerRef.current;
    if (!el || !container) return;
    const elRect = el.getBoundingClientRect();
    const cRect = container.getBoundingClientRect();
    if (elRect.top < cRect.top) {
      container.scrollTop -= cRect.top - elRect.top;
    } else if (elRect.bottom > cRect.bottom) {
      container.scrollTop += elRect.bottom - cRect.bottom;
    }
  }, [highlightedIndex]);

  useLayoutEffect(() => {
    if (!isOpen) return;

    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);

    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;

      if (containerRef.current?.contains(target) === true) return;
      if (menuRef.current?.contains(target) === true) return;

      setIsOpen(false);
      setSearchTerm('');
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && isSearchable) {
      searchInputRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen, isSearchable]);

  useEffect(() => {
    onOptionsChangeRef.current?.(filteredOptions);
  }, [filteredOptions]);

  useEffect(() => {
    if (isSelectOpen !== undefined) {
      setIsOpen(isSelectOpen);
    }
  }, [isSelectOpen]);

  // Kata pencarian hanya berlaku selama menu terbuka. Begitu menu tertutup,
  // lewat jalur apa pun (pilih opsi, Esc, klik di luar, klik pemicu lagi, atau
  // isSelectOpen={false}), kosongkan juga dan kabari consumer. Tanpa kabar ini,
  // pemuat opsi di luar (mis. AsyncSelect) tetap memakai kata lama, sehingga
  // saat menu dibuka lagi kolom pencarian kosong tetapi daftarnya ikut kosong.
  useEffect(() => {
    if (isOpen) return;
    setSearchTerm('');
    if (emittedSearchRef.current === '') return;
    emittedSearchRef.current = '';
    onSearchOptionsRef.current?.('');
    onSearchRef.current?.('');
  }, [isOpen]);

  // Lapor hanya saat status buka benar-benar berubah (tidak saat mount)
  const reportedOpenRef = useRef(isOpen);
  useEffect(() => {
    if (reportedOpenRef.current === isOpen) return;
    reportedOpenRef.current = isOpen;
    onOpenChangeRef.current?.(isOpen);
  }, [isOpen]);

  const getDisplayValue = () => {
    if (selectedOptions.length === 0) {
      return (
        <span
          className={cn(
            'text-gray-500',
            isDisabledMode && value != null && 'text-gray-600',
            isDisabledMode && 'text-gray-500'
          )}
        >
          {placeholder}
        </span>
      );
    }
    if (isMultiMode) {
      return (
        <div className="flex flex-wrap gap-1">
          {selectedOptions.map((item) => (
            <div
              key={item.value}
              title={renderValue != null ? undefined : getOptionTitle(item)}
              className={cn(
                'border-primary-200 py-0.2 flex max-w-full min-w-0 items-center gap-1 rounded border bg-white px-1 text-xs text-gray-900',
                isDisabledMode && 'border-gray-500 bg-gray-300'
              )}
            >
              {renderValue != null ? (
                renderValue(item)
              ) : (
                <Text
                  variant={getFontSize(size, multiple)}
                  className="line-clamp-1 min-w-0 break-all"
                >
                  {item.label}
                </Text>
              )}
              {isDisabledMode == false && (
                <button
                  type="button"
                  onClick={(e) => handleRemove(item, e)}
                  className="text-primary-1000 shrink-0 rounded p-0.5 hover:bg-blue-200"
                >
                  <Icon name="times-circle" size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      );
    }
    const selected = selectedOptions[0];
    return renderValue != null ? (
      renderValue(selected)
    ) : (
      <div title={getOptionTitle(selected)}>
        <Text
          variant={getFontSize(size, multiple)}
          weight="semibold"
          className={cn(
            'truncate text-gray-800',
            isDisabledMode && 'text-gray-600'
          )}
        >
          {selected.label}
        </Text>
        <Text
          variant="t3"
          weight="regular"
          className="line-clamp-1 break-all text-gray-700"
        >
          {selected.description}
        </Text>
      </div>
    );
  };

  const comboboxProps = {
    'role': 'combobox' as const,
    'aria-label': ariaLabel,
    'aria-labelledby':
      ariaLabelledBy ??
      (ariaLabel !== undefined
        ? undefined
        : inGroup
          ? group.labelId
          : label !== undefined
            ? labelId
            : undefined),
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': isOpen,
    'aria-controls': isOpen ? listboxId : undefined,
    'aria-activedescendant':
      isOpen && filteredOptions[highlightedIndex] !== undefined
        ? `${listboxId}-opt-${highlightedIndex}`
        : undefined,
    'aria-disabled': isDisabledMode ? true : undefined,
  };

  const showClearButton = isClearable && selectedOptions.length > 0;
  const hasError = fieldHasError(errorMessages);

  const renderOptionItem = (option: SelectOption<Extra>, index: number) => {
    const selected = isSelected(option);
    const highlighted = index === highlightedIndex;
    return (
      <div
        key={`${option.value} - ${index}`}
        ref={(el) => {
          optionRefs.current[index] = el;
        }}
        id={`${listboxId}-opt-${index}`}
        role="option"
        aria-selected={selected}
        aria-disabled={option.disabled === true ? true : undefined}
        className={cn(option.disabled === true && 'cursor-not-allowed')}
        onMouseEnter={() => setHighlightedIndex(index)}
        onClick={() => handleSelect(option)}
      >
        {renderOption != null ? (
          renderOption(option, { selected })
        ) : (
          <Chip
            className="text-left"
            block
            // opsi nonaktif selalu abu-abu tipis, apa pun `color` Select-nya
            color={option.disabled === true ? 'gray' : color}
            disabled={option.disabled === true}
            selected={highlighted || selected}
          >
            <div className="min-w-0 flex-1" title={getOptionTitle(option)}>
              <>
                <div className="flex min-w-0 items-center gap-2">
                  {option?.icon != undefined && (
                    <Icon
                      name={option.icon as IconNameProps}
                      size={12}
                      className="shrink-0"
                    />
                  )}
                  <Text
                    variant="t2"
                    weight="medium"
                    className={cn(
                      'min-w-0 truncate',
                      option.disabled === true
                        ? 'text-gray-400'
                        : 'text-gray-900'
                    )}
                  >
                    {option.label}
                  </Text>
                </div>
                <Text
                  variant="t3"
                  weight="regular"
                  className={cn(
                    'truncate',
                    option.disabled === true ? 'text-gray-400' : 'text-gray-700'
                  )}
                >
                  {option.description}
                </Text>
              </>
            </div>
          </Chip>
        )}
      </div>
    );
  };

  const handleClickInput = () => {
    if (isDisabledMode) return;
    setIsOpen((prev) => !prev);
  };

  const handleOnCreate = () => {
    onCreate?.(searchTerm);
  };

  // Enter memilih opsi yang di-highlight (lewat handleKeyDown menu); create
  // hanya saat tombol Create yang tampil, yaitu ketika tidak ada opsi
  const handleInputSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (
      e.key === 'Enter' &&
      creatable &&
      !isLoading &&
      filteredOptions.length === 0
    ) {
      onCreate?.(searchTerm);
    }
  };

  const renderCreatable = () => {
    const createText = t.create(label ?? '', searchTerm);
    return (
      <Button
        block
        variant="outline"
        className="gap-2"
        disabled={loadingOnCreate}
        onClick={handleOnCreate}
        title={createText}
      >
        {loadingOnCreate ? (
          <RoundedSpinner size={20} color="primary" />
        ) : (
          <Icon name="plus" size={12} className="shrink-0" />
        )}
        <Text variant="t2" className="min-w-0 truncate">
          {createText}
        </Text>
      </Button>
    );
  };

  const menu = (
    <div
      ref={menuRef}
      data-select-menu=""
      style={{ zIndex: 9999, pointerEvents: 'auto', ...menuStyle }}
      onKeyDown={handleKeyDown}
      className={cn(
        'flex max-h-80 flex-col items-stretch gap-2 overflow-hidden rounded-lg border border-gray-200 bg-white p-2'
      )}
    >
      {isSearchable && (
        <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 py-2.5">
          <Icon name="search" size={20} className="shrink-0 text-gray-400" />
          <input
            ref={searchInputRef}
            type="text"
            disabled={loadingOnCreate}
            onKeyDown={handleInputSearchKeyDown}
            value={effectiveSearchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              emittedSearchRef.current = e.target.value;
              onSearchOptions?.(e.target.value);
              onSearch?.(e.target.value);
            }}
            placeholder={searchPlaceholder}
            className="min-w-0 flex-1 truncate bg-transparent text-sm outline-none"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <div
        id={listboxId}
        role="listbox"
        aria-multiselectable={isMultiMode ? true : undefined}
        className="max-h-62.5 space-y-2 overflow-y-auto focus:outline-none"
        ref={listContainerRef}
        onScroll={onLoadMore !== undefined ? handleScroll : undefined}
      >
        {renderOptions === undefined && (
          <>
            {filteredOptions.length === 0 ? (
              <>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <RoundedSpinner size={20} color="primary" />
                  </div>
                ) : creatable ? (
                  renderCreatable()
                ) : (
                  <div className="px-3 py-8 text-center text-sm text-gray-500">
                    {t.noOptions}
                  </div>
                )}
              </>
            ) : (
              renderEntries.map((entry, i) =>
                entry.kind === 'group' ? (
                  <div key={`grp-${i}`} className="space-y-2">
                    <div
                      title={
                        typeof entry.label === 'string'
                          ? entry.label
                          : undefined
                      }
                    >
                      <Text
                        variant="t2"
                        weight="semibold"
                        className="truncate text-gray-900"
                      >
                        {entry.label}
                      </Text>
                    </div>
                    {entry.items.map(({ option, index }) =>
                      renderOptionItem(option, index)
                    )}
                  </div>
                ) : (
                  renderOptionItem(entry.option, entry.index)
                )
              )
            )}
            {onLoadMore !== undefined && (
              <div
                className={clsx(
                  'flex h-5 items-center justify-center py-2 duration-300'
                )}
              >
                {isLoadingMore === true && (
                  <RoundedSpinner size={20} color="primary" />
                )}
              </div>
            )}
          </>
        )}

        {renderOptions !== undefined &&
          renderOptions({
            options: filteredOptions,
            isLoadingMore,
          })}
      </div>
    </div>
  );

  const content = (
    <div
      ref={containerRef}
      className={cn(
        'focus-within:outline-none',
        inGroup
          ? cn(
              'min-w-0 items-center bg-transparent',
              inControl && 'flex-1',
              // Sisakan ruang untuk isian di sebelahnya saat label sangat
              // panjang. Lebar dari className consumer tidak dibatasi.
              !inControl && className === undefined && 'max-w-1/2'
            )
          : 'relative w-full',
        className
      )}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      {trigger !== undefined && (
        <div
          {...comboboxProps}
          onClick={handleClickInput}
          tabIndex={isDisabledMode ? -1 : 0}
          className={triggerClassName}
        >
          {trigger}
        </div>
      )}

      {trigger === undefined && (
        <div
          {...comboboxProps}
          className={cn(
            'flex cursor-pointer text-gray-900 transition-all focus-within:outline-none',
            inGroup
              ? cn('h-full items-center bg-transparent', inControl && 'w-full')
              : cn(
                  'focus:ring-primary-300 rounded-lg border bg-white focus:ring',
                  selectSize({ size }),
                  isOpen ? 'border-primary-300 ring-0' : 'border-gray-200',
                  hasError && 'border-danger-500'
                ),
            isDisabledMode && 'cursor-not-allowed bg-gray-100'
          )}
          onClick={handleClickInput}
          tabIndex={isDisabledMode ? -1 : 0}
        >
          {icon && (
            <div className="flex items-center border-r border-gray-200 px-3 py-2">
              <Icon
                name={icon}
                size={iconSizeMap[size ?? 'md']}
                className="text-gray-600"
              />
            </div>
          )}

          <div
            className={cn(
              'flex min-w-0 items-center justify-between px-3 py-1.5',
              (!inGroup || inControl) && 'w-full flex-1'
            )}
          >
            <div className="min-w-0 flex-1 text-xs font-medium text-gray-900">
              {getDisplayValue()}
            </div>

            <div className="ml-2 flex shrink-0 items-start gap-1">
              {showClearButton && isDisabledMode == false && (
                <button
                  type="button"
                  aria-label={t.clear}
                  onClick={handleClear}
                  className="cursor-pointer items-center rounded text-center text-gray-700"
                >
                  <Icon name="times-circle" size={15} />
                </button>
              )}

              <Icon
                className="text-gray-700"
                name={isOpen ? 'angle-up-small' : 'angle-down-small'}
                size={15}
              />
            </div>
          </div>
        </div>
      )}

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          menu,
          portalContainer ??
            containerRef.current?.closest<HTMLElement>(
              '[data-slot="sheet-content"], [role="dialog"]:not([data-slot="popover-content"])'
            ) ??
            document.body
        )}
    </div>
  );

  if (inGroup) {
    return content;
  }

  return (
    <FormField
      label={label}
      labelId={labelId}
      errorMessages={errorMessages}
      description={description}
      hint={hint}
      required={required}
      size={size}
      tooltip={tooltip}
    >
      {content}
    </FormField>
  );
}
