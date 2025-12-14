'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export type SelectVariant = 'dark' | 'light';

const variantStyles = {
  dark: {
    label: 'text-white/70',
    button: 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20',
    buttonText: 'text-white',
    placeholder: 'text-white/40',
    chevron: 'text-white/40',
    dropdown: 'bg-zinc-900 border-white/10',
    option: 'hover:bg-white/10',
    optionSelected: 'bg-violet-500/20 text-violet-300',
    optionIcon: 'text-white/60',
    optionDescription: 'text-white/40',
    checkIcon: 'text-violet-400',
  },
  light: {
    label: 'text-gray-700',
    button: 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300',
    buttonText: 'text-gray-900',
    placeholder: 'text-gray-400',
    chevron: 'text-gray-400',
    dropdown: 'bg-white border-gray-200',
    option: 'hover:bg-gray-100',
    optionSelected: 'bg-blue-50 text-blue-700',
    optionIcon: 'text-gray-500',
    optionDescription: 'text-gray-500',
    checkIcon: 'text-blue-600',
  },
};

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  description?: string;
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  variant?: SelectVariant;
  'data-testid'?: string;
}

export function Select({
  value,
  onChange,
  options,
  label,
  placeholder = 'Select...',
  disabled = false,
  className,
  variant = 'dark',
  'data-testid': testId,
}: SelectProps) {
  const styles = variantStyles[variant];
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={cn('space-y-1.5', className)} ref={containerRef} data-testid={testId}>
      {label && (
        <label className={cn('block text-xs font-medium', styles.label)}>{label}</label>
      )}

      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          data-testid={testId ? `${testId}-trigger` : undefined}
          className={cn(
            'w-full flex items-center justify-between gap-2',
            'h-9 px-3 rounded-lg border',
            'text-sm text-left',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-blue-500/50',
            styles.button,
            isOpen && 'ring-2 ring-blue-500/50 border-blue-500/50',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          <span className={cn(styles.buttonText, !selectedOption && styles.placeholder)}>
            {selectedOption?.label || placeholder}
          </span>
          <ChevronDown
            className={cn(
              'w-4 h-4 transition-transform duration-200',
              styles.chevron,
              isOpen && 'rotate-180'
            )}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className={cn(
                'absolute z-50 w-full mt-1',
                'rounded-lg overflow-hidden border',
                'shadow-xl',
                styles.dropdown
              )}
            >
              <div className="max-h-60 overflow-auto py-1">
                {options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    data-testid={testId ? `${testId}-option-${option.value}` : undefined}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2',
                      'text-sm text-left',
                      'transition-colors duration-100',
                      styles.option,
                      option.value === value && styles.optionSelected
                    )}
                  >
                    {option.icon && (
                      <span className={styles.optionIcon}>{option.icon}</span>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{option.label}</div>
                      {option.description && (
                        <div className={cn('text-xs truncate', styles.optionDescription)}>
                          {option.description}
                        </div>
                      )}
                    </div>
                    {option.value === value && (
                      <Check className={cn('w-4 h-4 shrink-0', styles.checkIcon)} />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
