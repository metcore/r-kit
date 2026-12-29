import * as React from 'react';
import { cn, fieldHasError } from '../../lib/utils';
import { inputVariants, type InputVariantProps } from './input-variants';
import { FormField } from '../form';
import { Icon, type IconNameProps } from '../icons';
import { useInputGroup, useInputGroupControl } from '../input-group';
import { Button } from '../button';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';

export type InputSize = NonNullable<InputVariantProps['size']>;

export interface InputProps
  extends Omit<React.ComponentProps<'input'>, 'size'>, InputVariantProps {
  /**
   * @deprecated Use InputGroup + InputGroupText instead.
   */
  leftAddon?: React.ReactNode;
  /**
   * @deprecated Use InputGroup + InputGroupText instead.
   */
  rightAddon?: React.ReactNode;
  label?: string;
  hint?: string;
  errorMessages?: string | string[];
  inputSize?: number;
  description?: string;
  /**
   * @deprecated Use InputGroup + InputGroupText instead.
   */
  leftAddonClassName?: string;
  /**
   * @deprecated Use InputGroup + InputGroupText instead.
   */
  rightAddonClassName?: string;
  isError?: boolean;
  /**
   * @deprecated Use InputGroup + InputGroupText instead.
   */
  mergedAddon?: boolean;
  onContainerResize?: (width: number) => void;
  icon?: IconNameProps;
  autoWidth?: boolean;
  tooltip?: string;
  clearAble?: boolean;
  /** Bahasa nama tombol hapus (`clearAble`). */
  language?: RKitLanguage;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      leftAddon,
      rightAddon,
      type = 'text',
      label,
      hint,
      errorMessages,
      size,
      inputSize,
      description,
      leftAddonClassName,
      rightAddonClassName,
      mergedAddon,
      isError,
      tooltip,
      onContainerResize,
      icon,
      autoWidth = false,
      id,
      style,
      disabled,
      clearAble = false,
      language,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref
  ) => {
    const group = useInputGroup();
    const inControl = useInputGroupControl();
    const inGroup = group !== null;

    const resolvedSize = size ?? group?.size;
    const isDisabled = disabled ?? group?.disabled ?? false;
    const hasError =
      fieldHasError(errorMessages) ?? isError ?? group?.hasError ?? false;

    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const fieldRef = React.useRef<HTMLDivElement | null>(null);

    const isControlled = value !== undefined;
    const [uncontrolledHasValue, setUncontrolledHasValue] = React.useState(
      () => String(defaultValue ?? '').length > 0
    );
    const hasValue = isControlled
      ? String(value ?? '').length > 0
      : uncontrolledHasValue;

    const showsClear = clearAble && !isDisabled && hasValue;

    const handleChange = React.useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) {
          setUncontrolledHasValue(event.target.value.length > 0);
        }
        onChange?.(event);
      },
      [isControlled, onChange]
    );

    const measureValue =
      value != null
        ? String(value)
        : props.placeholder != null
          ? String(props.placeholder)
          : '';
    const textLength = measureValue.length;

    React.useEffect(() => {
      if (!fieldRef.current || !onContainerResize) return;

      const ro = new ResizeObserver(([entry]) => {
        onContainerResize(entry.contentRect.width);
      });

      ro.observe(fieldRef.current);
      return () => ro.disconnect();
    }, [onContainerResize]);

    const mergedStyle: React.CSSProperties | undefined =
      autoWidth && measureValue
        ? { width: `${textLength}ch`, ...style }
        : style;

    const handleClear = React.useCallback(() => {
      if (isDisabled) return;

      const input =
        ref && typeof ref !== 'function'
          ? ref.current
          : document.getElementById(inputId);

      if (!input || !(input instanceof HTMLInputElement)) return;

      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      )?.set;

      nativeInputValueSetter?.call(input, '');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, [isDisabled, ref, inputId]);

    const field = (
      <div
        className={cn(
          'flex items-stretch',
          inGroup
            ? cn('min-w-0 bg-transparent', inControl && 'flex-1')
            : cn(
                'w-full overflow-hidden rounded-lg border bg-white',
                inputVariants({ size: resolvedSize }),
                hasError
                  ? 'border-danger-500 focus-within:border-danger-500'
                  : 'focus-within:border-primary-300 border-gray-200',
                // abu-abu di seluruh kotak, bukan cuma <input>, supaya ikon &
                // addon ikut tampak terkunci
                isDisabled && 'cursor-not-allowed bg-gray-300'
              )
        )}
      >
        {icon && (
          <div className="flex items-center border-r border-gray-200 px-3 py-1">
            <Icon
              name={icon}
              size={22}
              className={isDisabled ? 'text-gray-400' : 'text-gray-600'}
            />
          </div>
        )}

        {Boolean(leftAddon) && (
          <div
            className={cn(
              leftAddonClassName,
              'flex items-center justify-center border-r border-gray-200 px-3',
              Boolean(mergedAddon) && 'border-r-0',
              hasError
                ? 'text-danger-500 border-danger-500'
                : 'border-gray-200 text-gray-600',
              isDisabled && 'text-gray-400'
            )}
          >
            {leftAddon}
          </div>
        )}

        <input
          ref={ref}
          type={type}
          size={inputSize}
          // Label InputGroup tidak punya htmlFor karena isinya bebas, jadi
          // kontrol di dalamnya yang menunjuk ke label.
          aria-labelledby={
            props['aria-label'] === undefined ? group?.labelId : undefined
          }
          {...props}
          id={inputId}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          disabled={isDisabled}
          required={false}
          style={mergedStyle}
          className={cn(
            'w-full min-w-0 rounded-lg border bg-transparent pl-2 text-base font-medium text-gray-800 transition outline-none placeholder:text-gray-500',
            inputVariants({ size: resolvedSize }),
            'font-metropolis min-w-0! rounded-none border-none focus-visible:outline-none',
            // Saat tombol clear tampil, tombol itu sendiri yang memberi jarak ke
            // tepi kanan. Tanpa tombol, jarak kanan disamakan dengan kiri (pl-2)
            // supaya teks, terutama angka rata kanan, tidak menempel ke border.
            // autoWidth tetap pr-0 karena lebarnya dihitung pas sepanjang teks.
            showsClear || autoWidth ? 'pr-0' : 'pr-2',
            !inGroup && 'h-full',
            (!inGroup || inControl) && 'w-full',
            Boolean(leftAddon) && 'pl-2',
            Boolean(rightAddon) && 'pr-2',
            Boolean(mergedAddon) && 'shadow-none',
            isDisabled && 'cursor-not-allowed bg-gray-300',
            className
          )}
        />

        {showsClear && (
          <Button
            type="button"
            variant="tertiary"
            onClick={handleClear}
            aria-label={getRKitMessages(language).input.clear}
            // Tinggi bawaan Button (h-9) lebih besar dari ruang di dalam border
            // kotak, jadi tombol meluber ke bawah dan ikonnya tidak sejajar
            // dengan teks. h-auto + self-stretch membuat tombol mengikuti
            // tinggi kotak sehingga ikon berada di sumbu tengah yang sama.
            className="h-auto! shrink-0 cursor-pointer self-stretch rounded px-1.5! text-center text-gray-700"
          >
            <Icon name="times-circle" size={20} />
          </Button>
        )}

        {Boolean(rightAddon) && (
          <div
            className={cn(
              rightAddonClassName,
              'flex items-center justify-center border-l border-gray-200 px-3',
              hasError ? 'text-danger-500' : 'text-gray-600',
              isDisabled && 'text-gray-400',
              Boolean(mergedAddon) && 'border-l-0'
            )}
          >
            {rightAddon}
          </div>
        )}
      </div>
    );

    if (inGroup) {
      return field;
    }

    return (
      <FormField
        ref={fieldRef}
        label={label}
        hint={hint}
        description={description}
        errorMessages={errorMessages}
        className={className}
        required={props.required}
        size={resolvedSize}
        style={autoWidth && measureValue ? { width: 'fit-content' } : undefined}
        htmlFor={inputId}
        tooltip={tooltip}
      >
        {field}
      </FormField>
    );
  }
);

Input.displayName = 'Input';
