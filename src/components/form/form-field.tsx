import React from 'react';
import { cn } from '../../lib/utils';
import type { FormFieldProps } from './type';
import { FormLabel } from './form-label';
import { FormDescription } from './form-description';
import { FormHint } from './form-hint';
import { FormErrorMessages } from './form-error-messages';

export const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  function FormField(
    {
      label,
      description,
      hint,
      errorMessages,
      required = false,
      size = 'md',
      htmlFor,
      labelId,
      className,
      children,
      tooltip,
      style,
    },
    ref
  ) {
    return (
      <div
        ref={ref}
        className={cn('flex flex-col gap-1', className)}
        style={style}
      >
        {label !== undefined && (
          <div className="flex items-center gap-2">
            <FormLabel
              htmlFor={htmlFor}
              labelId={labelId}
              tooltip={tooltip}
              required={required}
              size={size}
            >
              {label}
            </FormLabel>
          </div>
        )}
        {description !== undefined && (
          <FormDescription size={size}>{description}</FormDescription>
        )}

        {children}

        {hint !== undefined && <FormHint size={size}>{hint}</FormHint>}

        {errorMessages !== undefined && (
          <FormErrorMessages messages={errorMessages} size={size} />
        )}
      </div>
    );
  }
);
