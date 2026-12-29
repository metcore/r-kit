import React, { createContext, useContext, useId } from 'react';
import type {
  CheckboxProps,
  CheckboxGroupProps,
  CheckboxGroupContextValue,
  CheckboxValue,
} from './type';
import {
  CheckboxVariants,
  CheckboxIndicatorVariants,
} from './checkbox-variants';
import { cn } from '../../lib/utils';
import {
  FormDescription,
  FormErrorMessages,
  FormField,
  FormHint,
  FormLabel,
} from '../form';

const CheckboxGroupContext = createContext<
  CheckboxGroupContextValue | undefined
>(undefined);

export const CheckboxGroup: React.FC<
  CheckboxGroupProps & {
    label?: string;
    hint?: string;
    description?: string;
    errorMessages?: string | string[];
    direction?: 'horizontal' | 'vertical';
  }
> = ({
  value,
  defaultValue,
  onValueChange,
  onChange,
  disabled = false,
  required = false,
  name,
  size = 'md',
  color = 'primary',
  icon = 'check',
  className,
  label,
  hint,
  description,
  errorMessages,
  direction = 'vertical',
  children,
}) => {
  const [internalValue, setInternalValue] = React.useState<CheckboxValue[]>(
    defaultValue ?? value ?? []
  );

  const currentValue = value !== undefined ? value : internalValue;

  const handleValueChange = (newValue: CheckboxValue[]) => {
    if (value === undefined) {
      setInternalValue(newValue);
    }
    onValueChange?.(newValue);
    onChange?.(newValue);
  };

  return (
    <CheckboxGroupContext.Provider
      value={{
        value: currentValue,
        onChange: handleValueChange,
        disabled,
        name,
        size,
        color,
        icon,
      }}
    >
      <FormField
        label={label}
        hint={hint}
        description={description}
        errorMessages={errorMessages}
        className={className}
        required={required}
        size={size}
      >
        <div
          role="group"
          aria-required={required}
          className={cn(
            'flex gap-4',
            direction === 'vertical' ? 'flex-col' : 'flex-row flex-wrap'
          )}
        >
          {children}
        </div>
      </FormField>
    </CheckboxGroupContext.Provider>
  );
};

export const BaseCheckbox: React.FC<CheckboxProps> = ({
  ref,
  'id': providedId,
  value,
  checked,
  'disabled': disabledProp = false,
  required = false,
  'size': sizeProp,
  'color': colorProp,
  'icon': iconProp,
  onCheckedChange,
  onChange,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}) => {
  const [internalChecked, setInternalChecked] = React.useState(
    checked ?? false
  );
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const context = useContext(CheckboxGroupContext);
  const isControlled = checked !== undefined;
  const isChecked = context
    ? context.value?.includes(value ?? '')
    : isControlled
      ? checked
      : internalChecked;

  const disabled = disabledProp ?? context?.disabled ?? false;
  const name = context?.name;
  const size = sizeProp ?? context?.size ?? 'md';
  const color = colorProp ?? context?.color ?? 'primary';
  const icon = iconProp ?? context?.icon ?? 'check';

  const handleChange = () => {
    if (disabled) return;

    if (context && value !== undefined) {
      const currentValues = context.value || [];

      const newValues =
        isChecked === true
          ? currentValues.filter((v) => v !== value)
          : [...currentValues, value];

      context.onChange?.(newValues);
    } else {
      const newChecked = isChecked == false;

      // uncontrolled mode
      if (!isControlled) {
        setInternalChecked(newChecked);
      }

      onCheckedChange?.(newChecked);
      onChange?.(newChecked);
    }
  };
  const disabledColorClass: Record<string, string> = {
    primary: 'bg-primary-100 border-primary-200',
    success: 'bg-success-100 border-success-200',
    danger: 'bg-danger-100 border-danger-200',
    info: 'bg-info-100 border-info-200',
    warning: 'bg-warning-100 border-warning-200',
    orange: 'bg-orange-100 border-orange-200',
    purple: 'bg-purple-100 border-purple-200',
    gray: 'bg-gray-100 border-gray-200',
  };

  return (
    <button
      ref={ref}
      type="button"
      role="checkbox"
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      // Hanya `icon` milik checkbox ini yang berarti "sebagian"; `icon` dari
      // CheckboxGroup sekadar gaya tanda centang untuk semua anaknya.
      aria-checked={
        isChecked === true && iconProp === 'minus' ? 'mixed' : isChecked
      }
      aria-required={required}
      disabled={disabled}
      onClick={handleChange}
      className={cn(
        CheckboxVariants({ size, color, checked: isChecked }),
        disabled && 'cursor-not-allowed',
        disabled && disabledColorClass[color],
        !disabled && 'hover:border-opacity-80 cursor-pointer',
        className
      )}
    >
      {Boolean(name) && (
        <input
          type="checkbox"
          name={name}
          value={value}
          checked={isChecked}
          onChange={() => {}}
          className="sr-only"
          disabled={disabled}
          required={required}
        />
      )}

      {/* Checkbox indicator */}
      {Boolean(isChecked) && (
        <>
          {icon === 'check' ? (
            <svg
              className={CheckboxIndicatorVariants({ size, color, icon })}
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M13.3334 4L6.00002 11.3333L2.66669 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg
              className={CheckboxIndicatorVariants({ size, color, icon })}
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3 8H13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </>
      )}
    </button>
  );
};

// Checkbox with Label Component
export const Checkbox: React.FC<
  CheckboxProps & {
    label?: string;
    description?: string;
    hint?: string;
    errorMessages?: string | string[];
  }
> = ({
  label,
  description,
  hint,
  errorMessages,
  className,
  size: sizeProp,
  icon: iconProp,
  tooltip,
  ...props
}) => {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const context = useContext(CheckboxGroupContext);
  const size = sizeProp ?? context?.size ?? 'md';

  // Jika dalam group, tidak perlu hint dan error di level individual
  const isInGroup = !!context;
  const showHintAndError = !isInGroup;

  const hasError = Boolean(errorMessages);
  const hasLabelOrDescription =
    label !== undefined || description !== undefined;
  return (
    <div className={cn('flex flex-col', className)}>
      <div className={cn('inline-flex', hasLabelOrDescription && 'gap-2')}>
        <BaseCheckbox {...props} id={id} size={size} icon={iconProp} />

        {hasLabelOrDescription && (
          <div className={cn('flex flex-col')}>
            {label !== undefined && (
              <FormLabel
                htmlFor={id}
                size={size}
                tooltip={tooltip}
                className={cn('cursor-pointer')}
              >
                {label}
              </FormLabel>
            )}

            {description !== undefined && (
              <FormDescription size={size}>{description}</FormDescription>
            )}
          </div>
        )}
      </div>

      {showHintAndError && hint !== undefined && (
        <FormHint className="mt-1 ml-6">{hint}</FormHint>
      )}

      {hasError && <FormErrorMessages messages={errorMessages} size={size} />}
    </div>
  );
};
