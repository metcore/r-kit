import { type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';

import { cn } from '../../lib/utils';
import { buttonVariants, type ButtonVariantProps } from './button-variants';

import { RoundedSpinner } from '../loading';
import { BaseButton } from './base-button';
import { useInputGroup } from '../input-group/';
import { Tooltip, TooltipContent, TooltipTrigger } from '../tooltip';
import type { BaseColor } from '../base/type/base-color';

interface ButtonBaseProps extends ButtonVariantProps {
  active?: boolean;
  color?: BaseColor;
  block?: boolean;
  asChild?: boolean;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  tooltip?: string;
}

export type ButtonAsButtonProps = ButtonBaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    href?: never;
  };

export type ButtonAsAnchorProps = ButtonBaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps> & {
    href: string;
  };

export type ButtonProps = ButtonAsButtonProps | ButtonAsAnchorProps;

// Prop gaya milik Button (sudah jadi class); jangan bocor ke elemen DOM
function stripStyleProps(props: Partial<ButtonBaseProps>) {
  delete props.variant;
  delete props.size;
  delete props.color;
  delete props.block;
  delete props.tooltip;
}

function isAnchorButton(props: ButtonProps): props is ButtonAsAnchorProps {
  return 'href' in props;
}

type SpinnerSize = NonNullable<ButtonVariantProps['size']>;

const spinnerSize: Record<SpinnerSize, number> = {
  xxs: 8,
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
};

export const Button = (props: ButtonProps) => {
  const {
    variant,
    size = 'md',
    color,
    className,
    block = false,
    active = false,
    loading = false,
    type = 'button',
    tooltip,
  } = props;

  const group = useInputGroup();
  const inGroup = group !== null;

  const secondarySpinnerColor = variant === 'tertiary' ? 'gray' : 'primary';
  const spinnerColor =
    color === 'secondary'
      ? secondarySpinnerColor
      : variant === 'outline'
        ? color
        : undefined;

  const spinner = loading ? (
    <RoundedSpinner size={spinnerSize[size ?? 'md']} color={spinnerColor} />
  ) : null;

  const classes = cn(
    buttonVariants({
      variant,
      size,
      color,
      block,
      active,
    }),
    className,
    'gap-2',
    inGroup && 'h-full rounded-none border-0'
  );

  let buttonElement: React.ReactNode;

  if (isAnchorButton(props)) {
    const { href, disabled, children, ...anchorProps } = props;
    stripStyleProps(anchorProps);

    buttonElement = (
      <BaseButton
        {...anchorProps}
        href={href}
        disabled={disabled}
        className={classes}
        type={type}
      >
        {spinner}
        {children}
      </BaseButton>
    );
  } else {
    const { asChild = false, children, ...buttonProps } = props;
    stripStyleProps(buttonProps);

    // slot mode
    if (asChild) {
      buttonElement = (
        <Slot {...buttonProps} className={classes}>
          {children}
        </Slot>
      );
    } else {
      buttonElement = (
        <BaseButton {...buttonProps} className={classes}>
          {spinner}
          {children}
        </BaseButton>
      );
    }
  }

  if (tooltip == undefined) {
    return buttonElement;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{buttonElement}</TooltipTrigger>

      <TooltipContent side="bottom" className="text-center">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
};
