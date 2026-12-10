import { useEffect, useMemo, useState } from 'react';
import { Button } from '../button';
import { Dropdown, DropdownContent, DropdownTrigger } from '../dropdown';
import { Icon } from '../icons';
import { Input, type InputSize } from '../input';
import { InputGroup, InputGroupControl, InputGroupText } from '../input-group';
import { RollerColumn } from './roller-column';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';

const pad2 = (n: number) => String(n).padStart(2, '0');

const HOURS_12 = Array.from({ length: 12 }, (_, i) => String(i + 1));
const HOURS_24 = Array.from({ length: 24 }, (_, i) => pad2(i));
const MIN_CIRCULAR_OPTIONS = 5;

const normalizeStep = (step: number) =>
  Number.isInteger(step) && step > 0 && step < 60 ? step : 1;

const buildMinuteOptions = (step: number) =>
  Array.from({ length: Math.ceil(60 / step) }, (_, i) => pad2(i * step));
const SECONDS = Array.from({ length: 60 }, (_, i) => pad2(i));
const AMPM_RAW = ['AM', 'PM'];

type TimeState = {
  h: string;
  m: string;
  s: string;
  ap: 'AM' | 'PM';
};

interface TimePickerProps {
  showHours?: boolean;
  showMinutes?: boolean;
  showSeconds?: boolean;
  showAmPm?: boolean;
  /**
   * Jarak antar pilihan menit. `30` → hanya 00 dan 30. Menit dari `value`,
   * `defaultValue`, atau `initialPosition` yang tidak pas dibulatkan ke bawah.
   * Bawaan: 1.
   */
  minuteStep?: number;
  use12Hour?: boolean;
  value?: string | null;
  defaultValue?: string;
  initialPosition?: string;
  onChange?: (val: string) => void;
  onApply?: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  hint?: string;
  tooltip?: string;
  errorMessages?: string | string[];
  required?: boolean;
  size?: InputSize;
  cancelLabel?: string;
  confirmLabel?: string;
  language?: RKitLanguage;
}

export function TimePicker({
  showHours = true,
  showMinutes = true,
  showSeconds = false,
  showAmPm = false,
  minuteStep: minuteStepProp = 1,
  use12Hour = false,
  defaultValue,
  value,
  initialPosition,
  onChange,
  onApply,
  placeholder: placeholderProp,
  disabled = false,
  label,
  hint,
  tooltip,
  errorMessages,
  required,
  size,
  cancelLabel: cancelLabelProp,
  confirmLabel: confirmLabelProp,
  language,
}: TimePickerProps) {
  const t = getRKitMessages(language);
  const placeholder = placeholderProp ?? t.picker.timePlaceholder;
  const cancelLabel = cancelLabelProp ?? t.picker.cancel;
  const confirmLabel = confirmLabelProp ?? t.picker.apply;
  const hourOpts = use12Hour ? HOURS_12 : HOURS_24;
  const minuteStep = normalizeStep(minuteStepProp);
  const minuteOpts = useMemo(
    () => buildMinuteOptions(minuteStep),
    [minuteStep]
  );

  const parseVal = (val?: string | null): TimeState => {
    if (val == null || val === '') {
      return {
        h: use12Hour ? '10' : '00',
        m: '00',
        s: '00',
        ap: 'AM',
      };
    }

    const [rawH = '00', rawM = '00', rawS = '00'] = val.split(':');

    let s = rawS;
    let ap: 'AM' | 'PM' = 'AM';

    if (s.includes(' ')) {
      [s, ap] = s.split(' ') as [string, 'AM' | 'PM'];
    }

    const h = use12Hour ? String(Number(rawH)) : pad2(Number(rawH));

    return {
      h,
      m: pad2(Math.floor((Number(rawM) || 0) / minuteStep) * minuteStep),
      s: pad2(Number(s)),
      ap,
    };
  };

  const [committed, setCommitted] = useState<TimeState | null>(() => {
    if (value != null && value !== '') {
      return parseVal(value);
    }

    if (defaultValue != null && defaultValue !== '') {
      return parseVal(defaultValue);
    }

    return null;
  });

  const [draft, setDraft] = useState<TimeState>(() => {
    if (value != null && value !== '') {
      return parseVal(value);
    }

    if (defaultValue != null && defaultValue !== '') {
      return parseVal(defaultValue);
    }

    return parseVal(initialPosition);
  });

  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (value == null || value === '') {
      setCommitted(null);
      return;
    }

    const parsed = parseVal(value);

    setCommitted(parsed);

    // Optional: supaya roller juga langsung mengikuti
    if (!open) {
      setDraft(parsed);
    }
  }, [value, use12Hour, minuteStep]);

  const buildTime = ({ h, m, s, ap }: TimeState) => {
    const parts: string[] = [];

    if (showHours) parts.push(h);
    if (showMinutes) parts.push(m);
    if (showSeconds) parts.push(s);

    return showAmPm ? `${parts.join(':')} ${ap}` : parts.join(':');
  };

  const displayValue = committed ? buildTime(committed) : '';

  const handleOpen = () => {
    setDraft(committed ?? parseVal(initialPosition));
    setOpen(true);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  const handleApply = () => {
    const timeStr = buildTime(draft);

    setCommitted({ ...draft });
    onChange?.(timeStr);
    onApply?.(timeStr);
    setOpen(false);
  };

  return (
    <Dropdown open={open} onOpenChange={setOpen}>
      <DropdownTrigger>
        <InputGroup
          disabled={disabled}
          label={label}
          hint={hint}
          tooltip={tooltip}
          errorMessages={errorMessages}
          required={required}
          size={size}
        >
          <InputGroupText>
            <Icon name="clock" />
          </InputGroupText>
          <InputGroupControl>
            <Input
              value={displayValue}
              placeholder={placeholder}
              readOnly
              onClick={() =>
                !disabled && (open ? setOpen(false) : handleOpen())
              }
            />
          </InputGroupControl>
          <Button
            variant="tertiary"
            onClick={() => !disabled && (open ? setOpen(false) : handleOpen())}
          >
            <Icon
              name="arrow-down"
              size={15}
              className={`text-gray-700 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            />
          </Button>
        </InputGroup>
      </DropdownTrigger>

      <DropdownContent>
        <div className="flex">
          {showHours && (
            <RollerColumn
              options={hourOpts}
              value={draft.h}
              onChange={(v) => setDraft((d) => ({ ...d, h: v }))}
              circular
            />
          )}
          {showMinutes && (
            <RollerColumn
              key={minuteStep}
              options={minuteOpts}
              value={draft.m}
              onChange={(v) => setDraft((d) => ({ ...d, m: v }))}
              circular={minuteOpts.length >= MIN_CIRCULAR_OPTIONS}
            />
          )}
          {showSeconds && (
            <RollerColumn
              options={SECONDS}
              value={draft.s}
              onChange={(v) => setDraft((d) => ({ ...d, s: v }))}
              circular
            />
          )}
          {showAmPm && (
            <RollerColumn
              options={AMPM_RAW}
              value={draft.ap}
              onChange={(v) =>
                setDraft((d) => ({ ...d, ap: v as 'AM' | 'PM' }))
              }
              circular
            />
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-gray-100 px-5 py-3">
          <Button onClick={handleCancel} variant="tertiary">
            {cancelLabel}
          </Button>
          <Button onClick={handleApply}>{confirmLabel}</Button>
        </div>
      </DropdownContent>
    </Dropdown>
  );
}
