import * as React from 'react';
import { Controller, FieldValues, Path, Control, ControllerProps } from 'react-hook-form';

import { Input, InputProps } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface FormFieldProps<TFieldValues extends FieldValues> {
  control: Control<TFieldValues>;
  name: Path<TFieldValues>;
  label?: string;
  placeholder?: string;
  type?: InputProps['type'];
  className?: string;
  disabled?: boolean;
  description?: string;
  render?: ControllerProps<TFieldValues>['render'];
}

export function FormField<TFieldValues extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  type = 'text',
  className,
  disabled,
  description,
  render,
}: FormFieldProps<TFieldValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={
        render ||
        (({ field, fieldState: { error } }) => (
          <div className="space-y-2">
            {label && (
              <Label htmlFor={name} className={cn(error && 'text-destructive')}>
                {label}
              </Label>
            )}
            <Input
              {...field}
              id={name}
              type={type}
              placeholder={placeholder}
              error={!!error}
              disabled={disabled}
              className={className}
              value={field.value ?? ''}
            />
            {description && !error && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
            {error && (
              <p className="text-xs font-medium text-destructive">{error.message}</p>
            )}
          </div>
        ))
      }
    />
  );
}
