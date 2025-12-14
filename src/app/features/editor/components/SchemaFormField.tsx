'use client';

/**
 * SchemaFormField - Renders a single field based on schema definition
 *
 * This component renders the appropriate UI control based on the field type
 * defined in the FIBO schema. Adding a new field type here enables it across
 * all schema-driven forms.
 */

import { memo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Slider, Selection } from '@/components/ui';
import type { SchemaField } from '../lib/fiboSchema';

export type ThemeVariant = 'dark' | 'light';

const themeStyles = {
  dark: {
    label: 'text-white/70',
    description: 'text-white/40',
    input: 'bg-white/5 border-white/10 text-white placeholder:text-white/40 hover:bg-white/10 hover:border-white/20',
  },
  light: {
    label: 'text-gray-700',
    description: 'text-gray-500',
    input: 'bg-white border-gray-200 text-gray-900 placeholder:text-gray-400 hover:bg-gray-50 hover:border-gray-300',
  },
};

export interface SchemaFormFieldProps {
  field: SchemaField;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
  className?: string;
  variant?: ThemeVariant;
}

function SchemaFormFieldComponent({
  field,
  value,
  onChange,
  disabled = false,
  className,
  variant = 'dark',
}: SchemaFormFieldProps) {
  const styles = themeStyles[variant];
  const handleChange = useCallback(
    (newValue: unknown) => {
      onChange(newValue);
    },
    [onChange]
  );

  const testId = `fibo-field-${field.key}`;

  switch (field.type) {
    case 'text':
      return (
        <div className={cn('space-y-1.5', className)}>
          <label className={cn('block text-xs font-medium', styles.label)}>
            {field.label}
          </label>
          <input
            type="text"
            value={(value as string) || ''}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={field.placeholder}
            disabled={disabled}
            data-testid={testId}
            className={cn(
              'w-full h-9 px-3 rounded-lg border',
              'text-sm',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-blue-500/50',
              styles.input,
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          />
          {field.description && (
            <p className={cn('text-[10px]', styles.description)}>{field.description}</p>
          )}
        </div>
      );

    case 'textarea':
      return (
        <div className={cn('space-y-1.5', className)}>
          <label className={cn('block text-xs font-medium', styles.label)}>
            {field.label}
          </label>
          <textarea
            value={(value as string) || ''}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={field.placeholder}
            disabled={disabled}
            rows={3}
            data-testid={testId}
            className={cn(
              'w-full px-3 py-2 rounded-lg resize-none border',
              'text-sm',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-blue-500/50',
              styles.input,
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          />
          {field.description && (
            <p className={cn('text-[10px]', styles.description)}>{field.description}</p>
          )}
        </div>
      );

    case 'number':
      return (
        <div className={cn('space-y-1.5', className)}>
          <label className={cn('block text-xs font-medium', styles.label)}>
            {field.label}
          </label>
          <input
            type="number"
            value={(value as number) || 0}
            onChange={(e) => handleChange(parseFloat(e.target.value) || 0)}
            disabled={disabled}
            data-testid={testId}
            className={cn(
              'w-full h-9 px-3 rounded-lg border',
              'text-sm',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-blue-500/50',
              styles.input,
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          />
          {field.description && (
            <p className={cn('text-[10px]', styles.description)}>{field.description}</p>
          )}
        </div>
      );

    case 'select':
      return (
        <Selection
          label={field.label}
          value={(value as string) || (field.defaultValue as string) || ''}
          onChange={(v) => handleChange(v as string)}
          options={
            field.options?.map((opt) => ({
              value: opt.value,
              label: opt.label,
              description: opt.description,
            })) || []
          }
          disabled={disabled}
          variant="dropdown"
          theme={variant}
          className={className}
          data-testid={testId}
        />
      );

    case 'chips':
      return (
        <Selection
          label={field.label}
          value={(value as string) || (field.defaultValue as string) || ''}
          onChange={(v) => handleChange(v as string)}
          options={
            field.options?.map((opt) => ({
              value: opt.value,
              label: opt.label,
            })) || []
          }
          disabled={disabled}
          variant="chips"
          size="sm"
          theme={variant}
          className={className}
          data-testid={testId}
        />
      );

    case 'slider':
      if (!field.sliderConfig) {
        return null;
      }

      const sliderValue =
        typeof value === 'number'
          ? value
          : typeof value === 'string' && field.sliderConfig.parseValue
          ? field.sliderConfig.parseValue(value)
          : (field.defaultValue as number) || field.sliderConfig.min;

      return (
        <Slider
          label={field.label}
          value={sliderValue}
          onChange={handleChange}
          min={field.sliderConfig.min}
          max={field.sliderConfig.max}
          step={field.sliderConfig.step}
          formatValue={field.sliderConfig.formatValue}
          leftLabel={field.sliderConfig.leftLabel}
          rightLabel={field.sliderConfig.rightLabel}
          disabled={disabled}
          className={className}
          variant={variant}
          data-testid={testId}
        />
      );

    default:
      return null;
  }
}

export const SchemaFormField = memo(SchemaFormFieldComponent);
