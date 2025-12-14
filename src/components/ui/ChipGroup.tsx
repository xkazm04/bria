'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface ChipOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

export interface ChipGroupProps {
  value: string;
  onChange: (value: string) => void;
  options: ChipOption[];
  label?: string;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md';
  variant?: 'dark' | 'light';
  'data-testid'?: string;
}

const variantStyles = {
  dark: {
    label: 'text-white/70',
    selected: 'bg-violet-500/30 border-violet-500/50 text-violet-300',
    unselected: 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80',
  },
  light: {
    label: 'text-gray-700',
    selected: 'bg-blue-500 border-blue-500 text-white',
    unselected: 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200 hover:text-gray-800',
  },
};

export function ChipGroup({
  value,
  onChange,
  options,
  label,
  disabled = false,
  className,
  size = 'md',
  variant = 'dark',
  'data-testid': testId,
}: ChipGroupProps) {
  const styles = variantStyles[variant];

  return (
    <div className={cn('space-y-2', className)} data-testid={testId}>
      {label && (
        <label className={cn('block text-xs font-medium', styles.label)}>{label}</label>
      )}

      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const isSelected = option.value === value;

          return (
            <motion.button
              key={option.value}
              type="button"
              whileHover={{ scale: disabled ? 1 : 1.02 }}
              whileTap={{ scale: disabled ? 1 : 0.98 }}
              onClick={() => !disabled && onChange(option.value)}
              disabled={disabled}
              data-testid={testId ? `${testId}-chip-${option.value}` : undefined}
              className={cn(
                'inline-flex items-center gap-1.5',
                'rounded-full font-medium',
                'transition-all duration-200',
                'border',
                size === 'sm' && 'px-2.5 py-1 text-[10px]',
                size === 'md' && 'px-3 py-1.5 text-xs',
                isSelected ? styles.selected : styles.unselected,
                disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {option.icon && <span className="shrink-0">{option.icon}</span>}
              {option.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
