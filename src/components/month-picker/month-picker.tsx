import { useMemo } from 'react';
import { Chip } from '../chip';
import { type InputSize } from '../input';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';
import {
  PickerBase,
  PickerFooter,
  PickerHeader,
  buildDisplayValue,
  usePickerState,
  type PickerModeValueProps,
  type PickerValue,
} from '../base/components/picker-base';

type MonthPickerProps = PickerModeValueProps & {
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  size?: InputSize;
  label?: string;
  hint?: string;
  description?: string;
  errorMessages?: string | string[];
  direction?: 'horizontal' | 'vertical';
  tooltip?: string;
  cancelLabel?: string;
  confirmLabel?: string;
  title?: string;
  language?: RKitLanguage;
};

export const MonthPicker: React.FC<MonthPickerProps> = ({
  mode = 'single',
  value,
  defaultValue,
  onChange,
  onApply,
  placeholder,
  disabled = false,
  required = false,
  size = 'md',
  label,
  hint,
  errorMessages,
  tooltip,
  language,
  cancelLabel,
  confirmLabel,
  title: titleProp,
}) => {
  const t = getRKitMessages(language);
  const title = titleProp ?? t.picker.monthTitle;
  const monthNames = t.picker.monthsShort;
  const monthOptions = useMemo(
    () => monthNames.map((name, index) => ({ label: name, value: index })),
    [monthNames]
  );

  const monthLabelMap = useMemo<Record<number, string>>(
    () =>
      Object.fromEntries(
        monthOptions.map(({ value, label }) => [value, label])
      ),
    [monthOptions]
  );

  const resolvedCancelLabel = cancelLabel ?? t.picker.cancel;
  const resolvedConfirmLabel = confirmLabel ?? t.picker.apply;

  const {
    open,
    setOpen,
    committedSingle,
    committedRange,
    committedMultiple,
    handleOpen,
    handleSelect,
    isSelected,
    handleApply,
    handleCancel,
  } = usePickerState({
    mode,
    value,
    defaultValue,
    onChange: onChange as ((value: PickerValue) => void) | undefined,
    onApply: onApply as ((value: PickerValue) => void) | undefined,
    disabled,
  });

  const displayValue = buildDisplayValue(
    mode,
    committedSingle,
    committedRange,
    committedMultiple,
    (v) => monthLabelMap[v] ?? ''
  );

  return (
    <PickerBase
      open={open}
      onOpenChange={setOpen}
      onOpen={handleOpen}
      displayValue={displayValue}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      size={size}
      label={label}
      hint={hint}
      errorMessages={errorMessages}
      tooltip={tooltip}
      renderHeader={title == null ? <PickerHeader title={title} /> : undefined}
      renderOptions={
        <div className="grid grid-cols-3 gap-2">
          {monthOptions.map(({ value: monthVal, label: monthLabel }) => (
            <Chip
              key={monthVal}
              onClick={() => handleSelect(monthVal)}
              className="px-6"
              selected={isSelected(monthVal)}
            >
              {monthLabel}
            </Chip>
          ))}
        </div>
      }
      renderFooter={
        <PickerFooter
          cancelLabel={resolvedCancelLabel}
          confirmLabel={resolvedConfirmLabel}
          onCancel={handleCancel}
          onApply={handleApply}
        />
      }
    />
  );
};
