import { useState } from 'react';
import { Button } from '../button';
import { Icon } from '../icons';
import { InputGroup, InputGroupControl, InputGroupText } from '../input-group';
import { getRKitMessages, type RKitLanguage } from '../../lib/locale';
import { Input, type InputProps } from './input';

export type InputPasswordProps = Omit<InputProps, 'language'> & {
  language?: RKitLanguage;
};

export function InputPassword({
  label,
  value,
  onChange,
  errorMessages,
  size = 'md',
  hint,
  tooltip,
  required,
  disabled,
  placeholder,
  language,
}: InputPasswordProps): React.ReactElement {
  const t = getRKitMessages(language).inputPassword;
  const [showPassword, setShowPassword] = useState<boolean>(false);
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
      <InputGroupText>
        <Icon name="lock" />
      </InputGroupText>
      <InputGroupControl>
        <Input
          type={showPassword ? 'text' : 'password'}
          placeholder={placeholder ?? t.placeholder}
          value={value}
          onChange={onChange}
        />
      </InputGroupControl>

      <Button
        variant="tertiary"
        onClick={() => setShowPassword(!showPassword)}
        type="button"
      >
        <Icon name={showPassword ? 'eye-slash' : 'eye'} size={16} />
      </Button>
    </InputGroup>
  );
}
