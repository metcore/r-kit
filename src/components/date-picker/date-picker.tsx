import { useEffect, useRef, useState } from 'react';
import { cn, fieldHasError } from '../../lib/utils';
import { Calendar, type DateRangeProps } from '../calendar';
import { Dropdown, DropdownContent, DropdownTrigger } from '../dropdown';
import { Icon } from '../icons';
import { Input } from '../input';
import { formatDateToString, getFormatConfig, parseMonthName } from './helpers';
import { Button } from '../button';
import { ChipGroup, type ChipOptionProps, type ChipValue } from '../chip';
import {
  DATE_PICKER_SHORTCUT_ORDER,
  type DatePickerProps,
  type DateRange,
} from './type';
import clsx from 'clsx';
import { FormField } from '../form';
import { getRKitMessages } from '../../lib/locale';

const DatePicker = ({
  format = 'DD-MM-YYYY',
  mode = 'single',
  value: controlledValue,
  rangeValue: controlledRangeValue,
  onChange: controlledOnChange,
  onRangeChange: controlledOnRangeChange,
  trigger,
  open,
  onOpenChange,
  minDate,
  maxDate,
  disabledDateClassName,
  calendarProps,
  endDateCalendarProps,
  startDateCalendarProps,
  wrapperClassName,
  size = 'md',
  showController = true,
  align = 'start',
  containerClassName,
  placeholder,
  isClearable = false,
  disabled = false,
  autoWidth = false,
  label,
  hint,
  tooltip,
  description,
  errorMessages,
  required,
  resetLabel: resetLabelProp,
  cancelLabel: cancelLabelProp,
  confirmLabel: confirmLabelProp,
  startDatePlaceholder: startDatePlaceholderProp,
  endDatePlaceholder: endDatePlaceholderProp,
  shortcutLabels,
  language,
}: DatePickerProps) => {
  const t = getRKitMessages(language);
  const resetLabel = resetLabelProp ?? t.datePicker.reset;
  const cancelLabel = cancelLabelProp ?? t.datePicker.cancel;
  const confirmLabel = confirmLabelProp ?? t.datePicker.apply;
  const startDatePlaceholder =
    startDatePlaceholderProp ?? t.datePicker.startDate;
  const endDatePlaceholder = endDatePlaceholderProp ?? t.datePicker.endDate;
  // Format & parse nama bulan ikut bahasa yang dipilih.
  const formatDate = (date: Date | null, dateFormat: typeof format) =>
    formatDateToString(
      date,
      dateFormat,
      t.datePicker.monthsShort,
      t.datePicker.monthsFull,
      t.datePicker.dayNames
    );
  // Helper untuk menentukan initial value pada mode range
  const getInitialRange = (): DateRangeProps => {
    if (mode === 'range') {
      if (controlledRangeValue) return controlledRangeValue;
      if (
        controlledValue &&
        typeof controlledValue === 'object' &&
        'start' in controlledValue
      ) {
        return controlledValue as DateRangeProps;
      }
    }
    return { start: null, end: null };
  };

  const [selectedDate, setSelectedDate] = useState<Date | null>(
    mode === 'single' ? (controlledValue as Date | null) || null : null
  );

  const [dateRange, setDateRange] = useState<DateRangeProps>(getInitialRange());
  const [inputValue, setInputValue] = useState<string>('');
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [isBelowDesktop, setIsBelowDesktop] = useState<boolean>(false);
  const [isCalendarShow, setIsCalendarShow] = useState<boolean>(false);
  const [selectedFilter, setSelectedFilter] = useState<ChipValue[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Nilai chip = indeks di DATE_PICKER_SHORTCUT_ORDER; handler onSelect di
  // bawah menghitung rentang berdasarkan indeks itu.
  const filterCalendar: ChipOptionProps[] = DATE_PICKER_SHORTCUT_ORDER.map(
    (key, index) => ({
      label: shortcutLabels?.[key] ?? t.datePicker.shortcuts[key],
      value: index,
    })
  );

  const usesMonthName = format.includes('MMM');
  const usesDayName = format.startsWith('dddd');
  const formatConfig = getFormatConfig(format);

  const hasError = fieldHasError(errorMessages);

  // Dua kalender berdampingan ditambah kolom pintasan lebarnya ±790px, jadi
  // di tablet pun meluber. Tanpa kolom pintasan, dua kalender muat mulai 768px.
  const showSecondCalendar = showController ? !isBelowDesktop : !isMobile;
  const isStackedRange = mode === 'range' && isMobile;

  const formatRangeToString = (range: DateRangeProps): string => {
    if (!range.start && !range.end) return '';
    if (range.start && !range.end) return formatDate(range.start, format);
    if (!range.start && range.end) return formatDate(range.end, format);
    return `${formatDate(range.start, format)} - ${formatDate(range.end, format)}`;
  };

  const parseStringToDate = (dateString: string): Date | null => {
    let day = 0;
    let month = 0;
    let year = 0;

    try {
      switch (format) {
        case 'DD-MM-YYYY': {
          const parts = dateString.split('-');
          if (parts.length !== 3) return null;
          day = parseInt(parts[0], 10);
          month = parseInt(parts[1], 10);
          year = parseInt(parts[2], 10);
          break;
        }
        case 'DD/MM/YYYY': {
          const parts = dateString.split('/');
          if (parts.length !== 3) return null;
          day = parseInt(parts[0], 10);
          month = parseInt(parts[1], 10);
          year = parseInt(parts[2], 10);
          break;
        }
        case 'DD MMM YYYY':
        case 'DD MMMM YYYY':
        case 'dddd, DD MMMM YYYY': {
          // Nama hari di depan boleh diketik atau tidak, dan isinya diabaikan:
          // harinya sudah pasti dari tanggal, jadi salah ketik nama hari tidak
          // boleh membuat tanggal yang benar ditolak.
          const datePart =
            format === 'dddd, DD MMMM YYYY'
              ? dateString.replace(/^[^,\d]*,\s*/, '')
              : dateString;
          const parts = datePart.trim().split(/\s+/);
          if (parts.length !== 3) return null;
          day = parseInt(parts[0], 10);
          const monthNum = parseMonthName(
            parts[1],
            t.datePicker.monthsShort,
            t.datePicker.monthsFull
          );
          if (monthNum === null) return null;
          month = monthNum;
          year = parseInt(parts[2], 10);
          break;
        }
        case 'YYYY-MM-DD': {
          const parts = dateString.split('-');
          if (parts.length !== 3) return null;
          year = parseInt(parts[0], 10);
          month = parseInt(parts[1], 10);
          day = parseInt(parts[2], 10);
          break;
        }
        case 'MM/DD/YYYY': {
          const parts = dateString.split('/');
          if (parts.length !== 3) return null;
          month = parseInt(parts[0], 10);
          day = parseInt(parts[1], 10);
          year = parseInt(parts[2], 10);
          break;
        }
        default:
          return null;
      }

      if (
        isNaN(day) ||
        isNaN(month) ||
        isNaN(year) ||
        day < 1 ||
        day > 31 ||
        month < 1 ||
        month > 12 ||
        year < 1900 ||
        year > 2100
      ) {
        return null;
      }

      const date = new Date(year, month - 1, day);

      if (
        date.getDate() !== day ||
        date.getMonth() !== month - 1 ||
        date.getFullYear() !== year
      ) {
        return null;
      }

      return date;
    } catch {
      return null;
    }
  };

  const autoFormatInput = (value: string): string => {
    if (usesMonthName) return value;

    const { separator } = formatConfig;
    const separatorRegex = separator === '/' ? '\\/' : separator;
    const regex = new RegExp(`[^\\d${separatorRegex}]`, 'g');
    let formatted = value.replace(regex, '');

    if (format === 'DD-MM-YYYY' || format === 'DD/MM/YYYY') {
      if (formatted.length === 2 && !formatted.includes(separator)) {
        formatted = formatted + separator;
      } else if (
        formatted.length === 5 &&
        formatted.split(separator).length === 2
      ) {
        formatted = formatted + separator;
      }
    } else if (format === 'YYYY-MM-DD') {
      if (formatted.length === 4 && !formatted.includes(separator)) {
        formatted = formatted + separator;
      } else if (
        formatted.length === 7 &&
        formatted.split(separator).length === 2
      ) {
        formatted = formatted + separator;
      }
    } else if (format === 'MM/DD/YYYY') {
      if (formatted.length === 2 && !formatted.includes(separator)) {
        formatted = formatted + separator;
      } else if (
        formatted.length === 5 &&
        formatted.split(separator).length === 2
      ) {
        formatted = formatted + separator;
      }
    }

    if (formatted.length > formatConfig.maxLength) {
      formatted = formatted.slice(0, formatConfig.maxLength);
    }

    return formatted;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const formatted = usesMonthName ? value : autoFormatInput(value);

    setInputValue(formatted);

    if (mode === 'single') {
      if (usesMonthName) {
        const parsedDate = parseStringToDate(formatted);
        if (parsedDate) {
          setSelectedDate(parsedDate);
          (controlledOnChange as (date: Date | null) => void)?.(parsedDate);
        }
      } else {
        if (formatted.length === formatConfig.maxLength) {
          const parsedDate = parseStringToDate(formatted);
          if (parsedDate) {
            setSelectedDate(parsedDate);
            (controlledOnChange as (date: Date | null) => void)?.(parsedDate);
          }
        } else {
          setSelectedDate(null);
          (controlledOnChange as (date: Date | null) => void)?.(null);
        }
      }
    }
  };

  // Teks yang diketik tanpa nama hari (mis. "20 Desember 2025") dirapikan ke
  // format lengkap begitu field ditinggalkan, supaya nama hari tetap tampil.
  const handleInputBlur = () => {
    if (!usesDayName || mode !== 'single' || !inputValue) return;
    const parsed = parseStringToDate(inputValue);
    if (parsed) setInputValue(formatDate(parsed, format));
  };

  const handleCalendarChange = (date: Date) => {
    setSelectedDate(date);
    setInputValue(formatDate(date, format));
    (controlledOnChange as (date: Date | null) => void)?.(date);

    setIsCalendarShow(false);
    onOpenChange?.(false);
  };

  const handleRangeCalendarChange = (date: Date) => {
    let newRange: DateRangeProps;

    if (!dateRange.start || (dateRange.start !== null && dateRange.end)) {
      newRange = { start: date, end: null };
    } else {
      if (date < dateRange.start) {
        newRange = { start: date, end: dateRange.start };
      } else {
        newRange = { start: dateRange.start, end: date };
      }
    }

    setSelectedFilter([]);
    setDateRange(newRange);
  };

  const handleApplyDateRange = () => {
    setInputValue(formatRangeToString(dateRange));
    if (mode === 'range') {
      (controlledOnChange as (range: DateRange) => void)?.(dateRange);
      controlledOnRangeChange?.(dateRange);
    }

    onOpenChange?.(false);
    setIsCalendarShow(false);
  };

  const getNextMonth = () => {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    return {
      month: nextMonth.getMonth(),
      year: nextMonth.getFullYear(),
    };
  };

  const nextMonthData = getNextMonth();

  // Sinkronisasi state saat props berubah dari parent
  useEffect(() => {
    if (mode === 'single') {
      const val = controlledValue as Date | null;
      if (val instanceof Date || val === null) {
        setSelectedDate(val);
        setInputValue(val ? formatDate(val, format) : '');
      }
    } else if (mode === 'range') {
      const activeRange =
        controlledRangeValue || (controlledValue as DateRangeProps);
      if (activeRange != null) {
        setDateRange(activeRange);
        setInputValue(formatRangeToString(activeRange));
      }
    }
  }, [controlledValue, controlledRangeValue, mode, format, language]);

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
      setIsBelowDesktop(window.innerWidth < 1024);
    };

    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    if (open !== undefined) {
      setIsCalendarShow(open);
    }
  }, [open]);

  // Dikunci saat kalender sedang terbuka: tutup, supaya tidak ada pilihan
  // yang masih bisa diterapkan.
  useEffect(() => {
    if (disabled) setIsCalendarShow(false);
  }, [disabled]);

  const resetButton = (
    <Button
      color="danger"
      variant={'outline'}
      size={size}
      onClick={() => {
        setDateRange({ start: null, end: null });
        setSelectedFilter([]);
      }}
    >
      {resetLabel}
    </Button>
  );

  return (
    <FormField
      label={label}
      hint={hint}
      description={description}
      errorMessages={errorMessages}
      required={required}
      size={size}
      tooltip={tooltip}
    >
      <div
        ref={containerRef}
        className={clsx('relative flex max-w-sm flex-col', containerClassName)}
      >
        <Dropdown
          // `open` controlled tetap tidak bisa membuka picker yang dikunci
          open={isCalendarShow && !disabled}
          onOpenChange={(open) => {
            if (open && disabled) return;
            setIsCalendarShow(open);
            onOpenChange?.(open);

            if (mode === 'range') {
              const activeRange =
                controlledRangeValue || (controlledValue as DateRangeProps);
              if (activeRange != null) {
                setDateRange(activeRange);
              }
            }
          }}
        >
          {/* disabled di Trigger juga mengunci trigger kustom (klik & keyboard) */}
          <DropdownTrigger asChild={true} disabled={disabled}>
            {Boolean(trigger) === false ? (
              <Input
                mergedAddon
                isError={hasError}
                type="text"
                autoWidth={autoWidth}
                className={`pl-0`}
                leftAddonClassName="pr-1! shrink-0"
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                value={inputValue}
                readOnly={mode === 'range'}
                disabled={disabled}
                rightAddonClassName="shrink-0 pl-1!"
                leftAddon={
                  <Icon
                    name="calendar"
                    className={disabled ? 'text-gray-400' : 'text-gray-900'}
                    size={24}
                  />
                }
                rightAddon={
                  isClearable &&
                  !disabled &&
                  inputValue && (
                    <button
                      type="button"
                      className="shrink-0 cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();

                        setInputValue('');
                        if (mode === 'range') {
                          const emptyRange = { start: null, end: null };
                          setDateRange(emptyRange);
                          (controlledOnChange as (range: DateRange) => void)?.(
                            emptyRange
                          );
                          controlledOnRangeChange?.(emptyRange);
                        } else {
                          setSelectedDate(null);
                          (controlledOnChange as (date: Date | null) => void)?.(
                            null
                          );
                        }
                      }}
                    >
                      <Icon
                        name="times-circle"
                        size={20}
                        className="shrink-0 text-gray-900"
                      />
                    </button>
                  )
                }
                placeholder={
                  placeholder !== undefined
                    ? placeholder
                    : mode === 'range'
                      ? `${formatConfig.placeholder} - ${formatConfig.placeholder}`
                      : formatConfig.placeholder
                }
              />
            ) : (
              trigger
            )}
          </DropdownTrigger>

          <DropdownContent
            align={align}
            sideOffset={5}
            // Trigger bawaan: anchor-nya <input> setelah ikon kalender (±40px),
            // jadi panel ditarik balik ke tepi kotak field. Trigger custom
            // tidak punya ikon itu, jadi rata langsung dengan trigger-nya.
            alignOffset={Boolean(trigger) === true ? 0 : -40}
            collisionPadding={isStackedRange ? 8 : 0}
            // Jangan override z-index bawaan DropdownContent (z-99999): nilai
            // lebih rendah bikin kalender ketutup overlay Modal (z-[999]).
            // Tinggi panel dibatasi ruang yang tersisa di layar; isinya harus
            // tetap bisa digulir supaya tombol di bawah tidak terpotong.
            className={clsx(
              'overflow-x-hidden overflow-y-auto p-0',
              isStackedRange && 'w-88 max-w-[calc(100vw-16px)]',
              wrapperClassName
            )}
          >
            <div className="top-full z-10">
              {mode === 'single' ? (
                <Calendar
                  variant="compact"
                  size={size}
                  wrapperClassname="w-full border-0"
                  weekWrapperClassname="w-full justify-between"
                  dayWrapperClassname="justify-between"
                  onChange={handleCalendarChange}
                  value={selectedDate}
                  disabled={(date) => {
                    if (minDate !== undefined && date < minDate) return true;
                    if (maxDate !== undefined && date > maxDate) return true;
                    return false;
                  }}
                  disabledDateClassName={disabledDateClassName}
                  language={language}
                  {...calendarProps}
                />
              ) : (
                <div className={cn('flex', isMobile && 'flex-col')}>
                  {showController && (
                    <div
                      className={cn(
                        'flex flex-col items-start gap-2',
                        isMobile
                          ? 'border-b border-gray-300 p-3'
                          : 'border-r border-gray-400 px-3 py-6.5'
                      )}
                    >
                      <ChipGroup
                        direction={isMobile ? 'horizontal' : 'vertical'}
                        // Satu baris yang digeser, supaya tinggi layar HP
                        // tersisa untuk kalender
                        className={
                          isMobile
                            ? 'flex-nowrap! whitespace-nowrap *:shrink-0'
                            : undefined
                        }
                        options={filterCalendar}
                        selected={selectedFilter}
                        onSelect={(val) => {
                          setSelectedFilter(val);
                          const now = new Date();
                          const end = new Date();
                          const start = new Date();

                          if (val[0] === 0) {
                            const day = now.getDay();
                            const diffToMonday = day === 0 ? -6 : 1 - day;

                            const startOfThisWeek = new Date(now);
                            startOfThisWeek.setDate(
                              now.getDate() + diffToMonday
                            );
                            startOfThisWeek.setHours(0, 0, 0, 0);

                            const startOfLastWeek = new Date(startOfThisWeek);
                            startOfLastWeek.setDate(
                              startOfThisWeek.getDate() - 7
                            );

                            const endOfLastWeek = new Date(startOfThisWeek);
                            endOfLastWeek.setDate(
                              startOfThisWeek.getDate() - 1
                            );
                            endOfLastWeek.setHours(23, 59, 59, 999);

                            setDateRange({
                              start: startOfLastWeek,
                              end: endOfLastWeek,
                            });
                          } else if (val[0] === 1) {
                            start.setDate(end.getDate() - 7);
                            start.setHours(0, 0, 0, 0);
                            end.setHours(23, 59, 59, 999);
                            setDateRange({ start, end });
                          } else if (val[0] === 2) {
                            start.setDate(end.getDate() - 29);
                            start.setHours(0, 0, 0, 0);
                            end.setHours(23, 59, 59, 999);
                            setDateRange({ start, end });
                          } else if (val[0] === 3) {
                            const startMonth = new Date(
                              now.getFullYear(),
                              now.getMonth(),
                              1
                            );
                            const endMonth = new Date(
                              now.getFullYear(),
                              now.getMonth() + 1,
                              0
                            );
                            startMonth.setHours(0, 0, 0, 0);
                            endMonth.setHours(23, 59, 59, 999);
                            setDateRange({ start: startMonth, end: endMonth });
                          } else if (val[0] === 4) {
                            start.setFullYear(end.getFullYear() - 1);
                            start.setHours(0, 0, 0, 0);
                            end.setHours(23, 59, 59, 999);
                            setDateRange({ start, end });
                          }
                        }}
                        color="gray"
                        size={size}
                      />
                      {!isMobile && resetButton}
                    </div>
                  )}

                  <div className="flex flex-col">
                    <div
                      // Kalender tunggal mengisi seluruh lebar panel
                      className={cn('flex', !showSecondCalendar && '*:w-full')}
                    >
                      {/* First Calendar */}
                      <Calendar
                        variant="compact"
                        size={size}
                        wrapperClassname={cn(
                          'w-full rounded-none! border-0',
                          isMobile && 'px-3 py-4'
                        )}
                        weekWrapperClassname="w-full justify-between"
                        dayWrapperClassname="justify-between"
                        onChange={handleRangeCalendarChange}
                        value={dateRange.start}
                        rangeValue={dateRange}
                        mode="range"
                        disabled={(date) => {
                          if (minDate !== undefined && date < minDate) {
                            return true;
                          }
                          if (maxDate !== undefined && date > maxDate) {
                            return true;
                          }
                          return false;
                        }}
                        disabledDateClassName={disabledDateClassName}
                        language={language}
                        {...startDateCalendarProps}
                      />
                      {/* Second Calendar: hanya kalau layarnya cukup lebar */}
                      {showSecondCalendar && (
                        <Calendar
                          variant="compact"
                          size={size}
                          wrapperClassname="w-full rounded-none border-0 border-l"
                          weekWrapperClassname="w-full justify-between"
                          dayWrapperClassname="justify-between"
                          onChange={handleRangeCalendarChange}
                          value={dateRange.end}
                          rangeValue={dateRange}
                          mode="range"
                          defaultMonth={nextMonthData.month}
                          defaultYear={nextMonthData.year}
                          disabled={(date) => {
                            if (minDate !== undefined && date < minDate) {
                              return true;
                            }
                            if (maxDate !== undefined && date > maxDate) {
                              return true;
                            }
                            return false;
                          }}
                          disabledDateClassName={disabledDateClassName}
                          language={language}
                          {...endDateCalendarProps}
                        />
                      )}
                    </div>
                    <div
                      className={cn(
                        'sticky bottom-0 flex justify-between gap-2 border-t border-gray-300 bg-white px-4 py-3',
                        showSecondCalendar
                          ? 'flex-row items-center'
                          : 'flex-col items-end',
                        isMobile && 'items-stretch px-3'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Input
                          size={size}
                          readOnly
                          className="w-30 truncate"
                          placeholder={startDatePlaceholder}
                          value={formatDate(dateRange.start, 'DD MMM YYYY')}
                        />
                        <Icon name="minus" size={16} />
                        <Input
                          size={size}
                          readOnly
                          placeholder={endDatePlaceholder}
                          className="w-30 truncate"
                          value={formatDate(dateRange.end, 'DD MMM YYYY')}
                        />
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        {isMobile && showController && (
                          <div className="mr-auto">{resetButton}</div>
                        )}
                        <Button
                          onClick={() => setIsCalendarShow(false)}
                          variant={'tertiary'}
                        >
                          {cancelLabel}
                        </Button>
                        <Button
                          onClick={handleApplyDateRange}
                          disabled={
                            Boolean(dateRange.start) &&
                            Boolean(dateRange.end) === false
                          }
                        >
                          {confirmLabel}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </DropdownContent>
        </Dropdown>
      </div>
    </FormField>
  );
};

export { DatePicker };
