import { Chip } from '../chip';
import { type InputSize } from '../input';
import { useMemo } from 'react';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';
import {
  PickerBase,
  PickerFooter,
  PickerHeader,
  buildDisplayValue,
  usePickerState,
  type PickerValue,
  type PickerModeValueProps,
} from '../base/components/picker-base';

type DayPickerProps = PickerModeValueProps & {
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

export const DayPicker: React.FC<DayPickerProps> = ({
  mode = 'single',
  defaultValue,
  value,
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
  cancelLabel: cancelLabelProp,
  confirmLabel: confirmLabelProp,
  title: titleProp,
  language,
}) => {
  const t = getRKitMessages(language);
  const cancelLabel = cancelLabelProp ?? t.picker.cancel;
  const confirmLabel = confirmLabelProp ?? t.picker.apply;
  const title = titleProp ?? t.picker.dayTitle;
  const dayNames = t.picker.dayNames;
  // value 0 = Senin, sama seperti sebelumnya.
  const dayOptions = useMemo(
    () => dayNames.map((label, index) => ({ label, value: index })),
    [dayNames]
  );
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
    (v) => dayNames[v] ?? ''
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
        <div className="grid grid-cols-2 gap-2">
          {dayOptions.map(({ value: dayVal, label: dayLabel }) => (
            <Chip
              key={dayVal}
              onClick={() => handleSelect(dayVal)}
              className="px-6"
              selected={isSelected(dayVal)}
            >
              {dayLabel}
            </Chip>
          ))}
        </div>
      }
      renderFooter={
        <PickerFooter
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          onCancel={handleCancel}
          onApply={handleApply}
        />
      }
    />
  );
};
