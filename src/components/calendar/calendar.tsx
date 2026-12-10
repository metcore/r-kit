import { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';
import { createCalendarHelpers } from './helpers/create-calendar-helpers';
import { getCalendarDays, getWeekDays } from './helpers/helpers';
import { ButtonNavigator } from './partials/button-navigator';
import { CalendarGrid } from './partials/calendar-grid';
import { CalendarHeader } from './partials/calendar-header';
import DaysOfWeek from './partials/days-of-week';
import { ButtonDropdown, ItemDropdown } from './partials/dropdown';
import { TimeGrid } from './partials/time-grid';
import { YearGrid } from './partials/year-grid';
import type { CalendarDay, CalendarProps, CalendarTypes } from './type';
import clsx from 'clsx';
import { Icon } from '../icons';
import { Text } from '../text';
import { Button } from '../button';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from '../dropdown';
import { getTypeOptions } from './constants';
import { getRKitMessages } from '../../lib/locale';

const Calendar = ({
  showNavigator = true,
  showHeader = true,
  value,
  onChange,
  disabledDates = [],
  dayConfigs = [],
  defaultMonth,
  defaultYear,
  styleConfig,
  wrapperClassname,
  weekWrapperClassname,
  dayWrapperClassname,
  daysOfWeek: daysOfWeekProp,
  months: monthsProp,
  showNextNavigator = true,
  showPrevNavigator = true,
  mode = 'single',
  rangeValue,
  size = 'md',
  variant = 'default',
  events,
  showCalendarTooltip = true,
  type = 'month',
  onTypeChange,
  onEventClick,
  backdropOnClick,
  onMonthChange,
  onYearChange,
  showDefaultController = false,
  useLimitEvent = true,
  disabled,
  disabledDateClassName,
  language,
}: CalendarProps) => {
  const t = getRKitMessages(language);
  const daysOfWeek = daysOfWeekProp ?? [...t.calendar.daysShort];
  const months = monthsProp ?? [...t.calendar.months];
  const typeOptions = getTypeOptions(t.calendar.views);
  const currentDate = new Date();

  const [currentMonth, setCurrentMonth] = useState(defaultMonth ?? currentDate.getMonth()); //prettier-ignore
  const [currentYear, setCurrentYear] = useState(defaultYear ?? currentDate.getFullYear()); //prettier-ignore

  const [isDropdownYearShow, setIsDropdownYearShow] = useState(false);
  const [isDropdownMonthShow, setIsDropdownMonthShow] = useState(false);

  const [selectedType, setSelectedType] = useState<CalendarTypes>(type);
  const [selectedTypeIndex, setSelectedTypeIndex] = useState<number | null>(
    null
  );

  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() => {
    const today = new Date();
    const day = today.getDay(); // 0 = Minggu
    const start = new Date(today);
    start.setDate(today.getDate() - day); // mundur ke hari Minggu
    start.setHours(0, 0, 0, 0);
    return start;
  });

  const [currentDay, setCurrentDay] = useState<Date>(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  });

  const calendarDays = getCalendarDays({ currentMonth, currentYear });

  const calendarHelpers = createCalendarHelpers({
    disabledDates,
    dayConfigs,
    rangeValue,
    mode,
    value,
    disabled,
  });

  const calendarState = {
    currentMonth,
    currentYear,
    setCurrentMonth,
    setCurrentYear,
  };

  const dropdownState = {
    isMonthOpen: isDropdownMonthShow,
    setMonthOpen: setIsDropdownMonthShow,
    isYearOpen: isDropdownYearShow,
    setYearOpen: setIsDropdownYearShow,
  };

  const handleDateClick = (day: CalendarDay) => {
    const dayConfig = calendarHelpers.getDayConfig(day);
    const disabled = (dayConfig?.disabled ?? false) || calendarHelpers.isDateDisabled(day); //prettier-ignore

    if (disabled) {
      return;
    }

    onChange?.(day.fullDate);
  };

  const changeWeek = (delta: number) => {
    setCurrentWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + delta * 7);

      // sync currentMonth & currentYear ke minggu aktif
      setCurrentMonth(next.getMonth());
      setCurrentYear(next.getFullYear());
      return next;
    });
  };

  const changeDay = (delta: number) => {
    setCurrentDay((prev) => {
      const next = new Date(prev);
      next.setDate(prev.getDate() + delta);

      // sync currentMonth & currentYear ke hari aktif
      setCurrentMonth(next.getMonth());
      setCurrentYear(next.getFullYear());
      return next;
    });
  };

  const changeMonth = (delta: number) => {
    let newMonth = currentMonth + delta;
    let newYear = currentYear;

    if (newMonth < 0) {
      newMonth = 11;
      newYear -= 1;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear += 1;
    }

    onMonthChange?.(newMonth);
    onYearChange?.(newYear);

    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
  };

  const handleNavigationDefault = (
    type: CalendarTypes,
    action: 'next' | 'prev'
  ) => {
    if (type === 'month') {
      if (action === 'prev') {
        return changeMonth(-1);
      } else {
        return changeMonth(1);
      }
    }

    if (type === 'week') {
      if (action === 'prev') {
        return changeWeek(-1);
      } else {
        return changeWeek(1);
      }
    }

    if (type === 'day') {
      if (action === 'prev') {
        return changeDay(-1);
      } else {
        return changeDay(1);
      }
    }

    if (type === 'year') {
      if (action === 'prev') {
        return setCurrentYear((prev) => prev - 1);
      } else {
        return setCurrentYear((prev) => prev + 1);
      }
    }
  };

  useEffect(() => {
    if (value !== undefined) {
      setCurrentMonth(
        value?.getMonth() ?? defaultMonth ?? currentDate?.getMonth()
      );

      setCurrentYear(
        value?.getFullYear() ?? defaultYear ?? currentDate?.getFullYear()
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (type !== undefined) {
      setSelectedType(type);
    }
  }, [type]);

  return (
    <>
      <div className={clsx(variant === 'default' && 'flex flex-col gap-2')}>
        {variant === 'default' && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="*:cursor-pointer">
                <ButtonNavigation
                  onClick={() => handleNavigationDefault(selectedType, 'prev')}
                  type="prev"
                />
                <ButtonNavigation
                  onClick={() => handleNavigationDefault(selectedType, 'next')}
                  type="next"
                />
              </div>
              <Text
                variant="h4"
                weight="semibold"
                className="-translate-y-0.5 text-gray-900"
              >
                {selectedType === 'year'
                  ? currentYear
                  : `${months[currentMonth]} ${currentYear}`}
              </Text>
            </div>

            {/* Select Type */}
            {showDefaultController && (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  color="gray"
                  variant={'outline'}
                  className="capitalize"
                  onClick={() => {
                    const today = new Date();
                    setCurrentMonth(today.getMonth());
                    setCurrentYear(today.getFullYear());

                    if (selectedType === 'week') {
                      const start = new Date(today);
                      start.setDate(today.getDate() - today.getDay());
                      start.setHours(0, 0, 0, 0);
                      setCurrentWeekStart(start);
                    }

                    if (selectedType === 'day') {
                      const start = new Date(today);
                      start.setHours(0, 0, 0, 0);
                      setCurrentDay(start);
                    }
                  }}
                >
                  {t.calendar.today}
                </Button>
                <Dropdown>
                  <DropdownTrigger>
                    <Button
                      size="sm"
                      color="gray"
                      variant={'outline'}
                      className="flex items-center capitalize"
                    >
                      {/* Tanpa language tetap tampil nilai mentah seperti dulu */}
                      {language !== undefined && selectedType !== 'agenda'
                        ? t.calendar.views[selectedType]
                        : selectedType}{' '}
                      <Icon name="angle-down-small" size={20} />
                    </Button>
                  </DropdownTrigger>
                  <DropdownContent
                    align="end"
                    className="w-36 *:rounded-md *:border-0"
                  >
                    {typeOptions.map((option, index) => (
                      <DropdownItem
                        key={option.value}
                        onFocus={() => setSelectedTypeIndex(index)}
                        onClick={() => {
                          setSelectedType(option.value);
                          onTypeChange?.(option.value);
                        }}
                        className={clsx(
                          (selectedType === option.value ||
                            index === selectedTypeIndex) &&
                            'bg-primary-50!'
                        )}
                      >
                        <Text className="text-gray-900">{option.label}</Text>
                      </DropdownItem>
                    ))}
                  </DropdownContent>
                </Dropdown>
              </div>
            )}
            {/* select type end */}
          </div>
        )}
        <div
          className={cn(
            'border bg-white',
            variant === 'compact' && 'mx-auto w-fit rounded-2xl border-gray-200 p-6 ', //prettier-ignore
            variant === 'default' && 'overflow-hidden rounded-xl border-gray-300', //prettier-ignore
            wrapperClassname
          )}
        >
          {/* type week */}
          {selectedType === 'week' && variant === 'default' && (
            <TimeGrid
              days={getWeekDays(currentWeekStart)}
              daysOfWeek={daysOfWeek}
              events={events}
              showCalendarTooltip={showCalendarTooltip}
              backdropOnClick={backdropOnClick}
              onEventClick={onEventClick}
              useLimitEvent={useLimitEvent}
              wrapperClassName={weekWrapperClassname}
              language={language}
            />
          )}
          {/* type day */}
          {selectedType === 'day' && variant === 'default' && (
            <TimeGrid
              days={[
                { date: currentDay.getDate(), month: 'current', fullDate: currentDay }, //prettier-ignore
              ]}
              daysOfWeek={daysOfWeek}
              events={events}
              showCalendarTooltip={showCalendarTooltip}
              backdropOnClick={backdropOnClick}
              onEventClick={onEventClick}
              useLimitEvent={useLimitEvent}
              wrapperClassName={weekWrapperClassname}
              language={language}
            />
          )}
          {/* type year */}
          {selectedType === 'year' && variant === 'default' && (
            <YearGrid
              currentYear={currentYear}
              months={months}
              daysOfWeek={daysOfWeek}
              helpers={calendarHelpers}
              size={size}
              mode={mode}
              styleConfig={styleConfig}
              onClick={handleDateClick}
              disabledDateClassName={disabledDateClassName}
            />
          )}
          {/* type month */}
          {selectedType === 'month' && (
            <>
              {/* Header with navigation */}
              {showHeader && variant === 'compact' && (
                <CalendarHeader
                  size={size}
                  calendar={calendarState}
                  dropdown={dropdownState}
                  handleNextMonth={() => changeMonth(1)}
                  handlePrevMonth={() => changeMonth(-1)}
                  showNavigator={showNavigator}
                  months={months}
                  showNextNavigator={showNextNavigator}
                  showPrevNavigator={showPrevNavigator}
                />
              )}

              {/* Days of week */}
              <DaysOfWeek
                size={size}
                variant={variant}
                daysOfWeek={daysOfWeek}
                wrapperClassName={weekWrapperClassname}
              />

              {/* Calendar grid */}
              <CalendarGrid
                className={dayWrapperClassname}
                days={calendarDays as CalendarDay[]}
                helpers={calendarHelpers}
                size={size}
                mode={mode}
                styleConfig={styleConfig}
                onClick={handleDateClick}
                variant={variant}
                events={events}
                showCalendarTooltip={showCalendarTooltip}
                useLimitEvent={useLimitEvent}
                onEventClick={onEventClick}
                backdropOnClick={backdropOnClick}
                disabledDateClassName={disabledDateClassName}
                language={language}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

const ButtonNavigation = ({
  onClick,
  type,
}: {
  onClick: () => void;
  type?: 'prev' | 'next';
}) => {
  return (
    <button onClick={onClick}>
      <Icon
        name={type === 'next' ? 'angle-right-small' : 'angle-left-small'}
        size={30}
      />
    </button>
  );
};

export { ButtonDropdown, ButtonNavigator, Calendar, ItemDropdown };
