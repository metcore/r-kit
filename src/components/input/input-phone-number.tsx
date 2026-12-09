import { memo, useCallback, useMemo, useState } from 'react';
import { InputGroup, InputGroupControl } from '../input-group';
import { Input, type InputProps } from './input';
import { Select, type SelectGroup, type SelectOption } from '../select';
import countries from '../../assets/countries.json';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';
import { Text } from '../text';
import { Chip } from '../chip';

const favoriteCodes = ['ID', 'SG', 'MY'];

interface Country {
  label?: string;
  value?: string;
  flag?: string;
}

const favoriteCountries = countries
  .filter((c) => favoriteCodes.includes(c.code))
  .map((country) => ({
    label: country.name,
    value: country.dial_code,
    flag: country.flag,
  }));

const otherCountries = countries.map((country) => ({
  label: country.name,
  value: country.dial_code,
  flag: country.flag,
}));

const buildDataGroup = (
  language?: RKitLanguage
): (SelectOption<Country> | SelectGroup<Country>)[] => {
  const t = getRKitMessages(language).inputPhoneNumber;
  return [
    {
      label: t.favorite,
      options: favoriteCountries,
    },
    {
      label: t.allCountry,
      options: otherCountries,
    },
  ];
};

export type PhoneNumberValue = {
  dialCode?: string;
  value?: string;
};

export type InputPhoneNumberProps = Omit<
  InputProps,
  'value' | 'onChange' | 'language'
> & {
  value?: PhoneNumberValue;
  onChange?: (value: PhoneNumberValue) => void;
  language?: RKitLanguage;
};

const CountryOption = memo(function CountryOption({
  flag,
  dialCode,
  name,
  selected,
}: {
  flag?: string;
  dialCode?: string;
  name?: string;
  selected: boolean;
}) {
  return (
    <Chip selected={selected} className="flex w-full flex-col items-start">
      <div className="flex gap-2">
        {flag}
        <Text variant="t2" weight="medium" className="text-primary-1000">
          {dialCode}
        </Text>
      </div>
      <Text variant="t3" weight="medium" className="text-gray-700">
        {name}
      </Text>
    </Chip>
  );
});

function UserOptionRenderer(
  option: SelectOption,
  { selected }: { selected: boolean }
) {
  const u = option as Country;
  return (
    <CountryOption
      flag={u.flag}
      dialCode={u.value}
      name={u.label}
      selected={selected}
    />
  );
}

function renderValue(option: SelectOption) {
  const u = option as Country;
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-600">
        {u.flag}
      </span>
      <span>{u.value}</span>
    </span>
  );
}
export function InputPhoneNumber({
  label,
  value,
  onChange,
  errorMessages,
  size,
  hint,
  tooltip,
  required,
  disabled,
  clearAble = true,
  placeholder,
  language,
}: InputPhoneNumberProps): React.ReactElement {
  const dataGroup = useMemo(() => buildDataGroup(language), [language]);
  const [internalValue, setInternalValue] = useState<PhoneNumberValue>({});
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const emitChange = useCallback(
    (next: PhoneNumberValue) => {
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  const selectedFlag = useMemo(
    () =>
      otherCountries.find(
        (option) => option.value === currentValue?.dialCode
      ) ?? null,
    [currentValue?.dialCode]
  );

  const handleCodeChange = (option: SelectOption | null) => {
    emitChange({
      value: currentValue?.value,
      dialCode: option?.value as string | undefined,
    });
  };

  const handleNumberChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    emitChange({
      value: event.target.value,
      dialCode: currentValue?.dialCode,
    });
  };

  return (
    <InputGroup
      label={label}
      errorMessages={errorMessages}
      size={size ?? 'md'}
      required={required}
      hint={hint}
      tooltip={tooltip}
      disabled={disabled}
    >
      <Select
        options={dataGroup}
        value={selectedFlag}
        isClearable={false}
        onChange={(v) => handleCodeChange(v as SelectOption | null)}
        renderOption={UserOptionRenderer}
        renderValue={renderValue}
        language={language}
      />
      <InputGroupControl>
        <Input
          placeholder={placeholder}
          value={currentValue?.value ?? ''}
          disabled={disabled}
          onChange={handleNumberChange}
          clearAble={clearAble}
        />
      </InputGroupControl>
    </InputGroup>
  );
}
