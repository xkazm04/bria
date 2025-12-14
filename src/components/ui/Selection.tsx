'use client';

import { useState, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// Core Types
// ============================================================================

export interface SelectionOption<T = string> {
  value: T;
  label: string;
  icon?: ReactNode;
  description?: string;
  disabled?: boolean;
  /** Optional custom preview content (for grid variant) */
  preview?: ReactNode;
  /** Color gradient for grid cards when no preview */
  colorGradient?: string;
}

export type SelectionMode = 'single' | 'multi';
export type SelectionVariant = 'chips' | 'pills' | 'grid' | 'list' | 'dropdown';
export type SelectionTheme = 'dark' | 'light';
export type SelectionSize = 'xs' | 'sm' | 'md' | 'lg';

export interface SelectionProps<T = string> {
  /** Current selected value(s) - string for single, array for multi */
  value: T | T[];
  /** Callback when selection changes */
  onChange: (value: T | T[]) => void;
  /** Available options */
  options: SelectionOption<T>[];
  /** Selection mode - single or multi-select */
  mode?: SelectionMode;
  /** Visual variant */
  variant?: SelectionVariant;
  /** Color theme */
  theme?: SelectionTheme;
  /** Size variant */
  size?: SelectionSize;
  /** Optional label */
  label?: string;
  /** Placeholder for dropdown */
  placeholder?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Optional className */
  className?: string;
  /** Test ID for automated testing */
  'data-testid'?: string;
  /** Number of columns for grid variant */
  columns?: 2 | 3 | 4 | 5 | 6;
  /** Whether to allow deselection (for single mode) */
  allowDeselect?: boolean;
}

// ============================================================================
// Theme Styles
// ============================================================================

const themeStyles = {
  dark: {
    label: 'text-white/70',
    // Chip/Pill styles
    chipSelected: 'bg-violet-500/30 border-violet-500/50 text-violet-300',
    chipUnselected: 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white/80',
    // Grid card styles
    gridSelected: 'ring-purple-500 bg-purple-500/20',
    gridUnselected: 'ring-white/10 bg-white/5 hover:ring-white/20',
    gridTextSelected: 'text-purple-300',
    gridTextUnselected: 'text-white/70',
    // List styles
    listSelected: 'bg-violet-500/20 text-violet-300',
    listUnselected: 'hover:bg-white/10 text-white/70',
    // Dropdown styles
    dropdownButton: 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20',
    dropdownButtonText: 'text-white',
    dropdownPlaceholder: 'text-white/40',
    dropdownChevron: 'text-white/40',
    dropdownPanel: 'bg-zinc-900 border-white/10',
    dropdownOption: 'hover:bg-white/10',
    dropdownOptionSelected: 'bg-violet-500/20 text-violet-300',
    dropdownCheck: 'text-violet-400',
    optionIcon: 'text-white/60',
    optionDescription: 'text-white/40',
  },
  light: {
    label: 'text-gray-700',
    // Chip/Pill styles
    chipSelected: 'bg-blue-500 border-blue-500 text-white',
    chipUnselected: 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200 hover:text-gray-800',
    // Grid card styles
    gridSelected: 'ring-blue-500 bg-blue-50',
    gridUnselected: 'ring-gray-200 bg-white hover:ring-gray-300',
    gridTextSelected: 'text-blue-700',
    gridTextUnselected: 'text-gray-600',
    // List styles
    listSelected: 'bg-blue-50 text-blue-700',
    listUnselected: 'hover:bg-gray-100 text-gray-600',
    // Dropdown styles
    dropdownButton: 'bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300',
    dropdownButtonText: 'text-gray-900',
    dropdownPlaceholder: 'text-gray-400',
    dropdownChevron: 'text-gray-400',
    dropdownPanel: 'bg-white border-gray-200',
    dropdownOption: 'hover:bg-gray-100',
    dropdownOptionSelected: 'bg-blue-50 text-blue-700',
    dropdownCheck: 'text-blue-600',
    optionIcon: 'text-gray-500',
    optionDescription: 'text-gray-500',
  },
};

const sizeStyles = {
  xs: {
    chip: 'px-2 py-0.5 text-[10px] gap-1',
    pill: 'px-2.5 py-1 text-[10px] gap-1',
    grid: 'p-1.5 gap-1 min-w-[56px]',
    gridPreview: 'w-8 h-8',
    list: 'px-2 py-1.5 text-xs gap-1.5',
    dropdown: 'h-7 px-2 text-xs',
    dropdownOption: 'px-2 py-1.5 text-xs',
  },
  sm: {
    chip: 'px-2.5 py-1 text-[10px] gap-1',
    pill: 'px-3 py-1 text-xs gap-1.5',
    grid: 'p-1.5 gap-1 min-w-[64px]',
    gridPreview: 'w-10 h-10',
    list: 'px-2.5 py-2 text-xs gap-2',
    dropdown: 'h-8 px-2.5 text-xs',
    dropdownOption: 'px-2.5 py-1.5 text-xs',
  },
  md: {
    chip: 'px-3 py-1.5 text-xs gap-1.5',
    pill: 'px-3.5 py-1.5 text-xs gap-1.5',
    grid: 'p-2 gap-1.5 min-w-[72px]',
    gridPreview: 'w-12 h-12',
    list: 'px-3 py-2.5 text-sm gap-2',
    dropdown: 'h-9 px-3 text-sm',
    dropdownOption: 'px-3 py-2 text-sm',
  },
  lg: {
    chip: 'px-4 py-2 text-sm gap-2',
    pill: 'px-4 py-2 text-sm gap-2',
    grid: 'p-2.5 gap-2 min-w-[88px]',
    gridPreview: 'w-16 h-16',
    list: 'px-4 py-3 text-sm gap-2.5',
    dropdown: 'h-10 px-4 text-sm',
    dropdownOption: 'px-4 py-2.5 text-sm',
  },
};

const columnStyles = {
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
};

// ============================================================================
// Helper Hooks
// ============================================================================

function useSelection<T>(
  value: T | T[],
  onChange: (value: T | T[]) => void,
  mode: SelectionMode,
  allowDeselect: boolean
) {
  const isSelected = useCallback(
    (optionValue: T) => {
      if (mode === 'multi') {
        return Array.isArray(value) && value.includes(optionValue);
      }
      return value === optionValue;
    },
    [value, mode]
  );

  const handleSelect = useCallback(
    (optionValue: T) => {
      if (mode === 'multi') {
        const currentValues = Array.isArray(value) ? value : [];
        if (currentValues.includes(optionValue)) {
          onChange(currentValues.filter((v) => v !== optionValue));
        } else {
          onChange([...currentValues, optionValue]);
        }
      } else {
        if (allowDeselect && value === optionValue) {
          onChange('' as T);
        } else {
          onChange(optionValue);
        }
      }
    },
    [value, onChange, mode, allowDeselect]
  );

  return { isSelected, handleSelect };
}

// ============================================================================
// Sub-Components
// ============================================================================

interface SelectionItemProps<T> {
  option: SelectionOption<T>;
  isSelected: boolean;
  onSelect: () => void;
  theme: SelectionTheme;
  size: SelectionSize;
  variant: SelectionVariant;
  disabled?: boolean;
  testId?: string;
  showCheck?: boolean;
}

function SelectionChip<T>({
  option,
  isSelected,
  onSelect,
  theme,
  size,
  variant,
  disabled,
  testId,
}: SelectionItemProps<T>) {
  const styles = themeStyles[theme];
  const sizes = sizeStyles[size];
  const isPill = variant === 'pills';

  return (
    <motion.button
      type="button"
      data-testid={testId}
      onClick={onSelect}
      disabled={disabled || option.disabled}
      whileHover={{ scale: disabled || option.disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled || option.disabled ? 1 : 0.98 }}
      className={cn(
        'inline-flex items-center font-medium',
        'border transition-all duration-200',
        isPill ? 'rounded-full' : 'rounded-lg',
        isPill ? sizes.pill : sizes.chip,
        isSelected ? styles.chipSelected : styles.chipUnselected,
        (disabled || option.disabled) && 'opacity-50 cursor-not-allowed'
      )}
    >
      {option.icon && <span className="shrink-0">{option.icon}</span>}
      {option.label}
    </motion.button>
  );
}

function SelectionGridCard<T>({
  option,
  isSelected,
  onSelect,
  theme,
  size,
  disabled,
  testId,
}: SelectionItemProps<T>) {
  const styles = themeStyles[theme];
  const sizes = sizeStyles[size];

  return (
    <motion.button
      type="button"
      data-testid={testId}
      onClick={onSelect}
      disabled={disabled || option.disabled}
      whileHover={{ scale: disabled || option.disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled || option.disabled ? 1 : 0.98 }}
      className={cn(
        'flex flex-col items-center rounded-lg',
        'ring-1 transition-all duration-200',
        sizes.grid,
        isSelected ? styles.gridSelected : styles.gridUnselected,
        (disabled || option.disabled) && 'opacity-50 cursor-not-allowed'
      )}
      title={option.description}
    >
      {/* Preview area */}
      <div
        className={cn(
          'rounded-md overflow-hidden relative',
          'flex items-center justify-center',
          'transition-all duration-200',
          sizes.gridPreview,
          isSelected && theme === 'dark' && 'ring-1 ring-purple-400/50',
          isSelected && theme === 'light' && 'ring-1 ring-blue-400/50'
        )}
        style={{
          background: option.colorGradient || 'linear-gradient(135deg, #374151 0%, #4b5563 100%)',
        }}
      >
        {option.preview ? (
          option.preview
        ) : option.icon ? (
          <span className={cn('text-white/80', size === 'lg' ? 'text-xl' : 'text-lg')}>
            {option.icon}
          </span>
        ) : (
          <span className={cn('text-white/60 font-medium', size === 'lg' ? 'text-xl' : 'text-lg')}>
            {option.label.charAt(0)}
          </span>
        )}
      </div>

      {/* Label */}
      <span
        className={cn(
          'text-xs font-medium whitespace-nowrap transition-colors',
          isSelected ? styles.gridTextSelected : styles.gridTextUnselected
        )}
      >
        {option.label}
      </span>
    </motion.button>
  );
}

function SelectionListItem<T>({
  option,
  isSelected,
  onSelect,
  theme,
  size,
  disabled,
  testId,
  showCheck = true,
}: SelectionItemProps<T>) {
  const styles = themeStyles[theme];
  const sizes = sizeStyles[size];

  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onSelect}
      disabled={disabled || option.disabled}
      className={cn(
        'w-full flex items-center rounded-lg',
        'transition-colors duration-100',
        sizes.list,
        isSelected ? styles.listSelected : styles.listUnselected,
        (disabled || option.disabled) && 'opacity-50 cursor-not-allowed'
      )}
    >
      {option.icon && <span className={styles.optionIcon}>{option.icon}</span>}
      <div className="flex-1 min-w-0 text-left">
        <div className="truncate font-medium">{option.label}</div>
        {option.description && (
          <div className={cn('text-xs truncate', styles.optionDescription)}>{option.description}</div>
        )}
      </div>
      {showCheck && isSelected && <Check className={cn('w-4 h-4 shrink-0', styles.dropdownCheck)} />}
    </button>
  );
}

// ============================================================================
// Dropdown Component
// ============================================================================

function SelectionDropdown<T>({
  value,
  options,
  onChange,
  theme,
  size,
  placeholder,
  disabled,
  testId,
  mode,
  allowDeselect,
}: {
  value: T | T[];
  options: SelectionOption<T>[];
  onChange: (value: T | T[]) => void;
  theme: SelectionTheme;
  size: SelectionSize;
  placeholder?: string;
  disabled?: boolean;
  testId?: string;
  mode: SelectionMode;
  allowDeselect: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const styles = themeStyles[theme];
  const sizes = sizeStyles[size];
  const { isSelected, handleSelect } = useSelection(value, onChange, mode, allowDeselect);

  const selectedOptions = options.filter((opt) => isSelected(opt.value));
  const displayText =
    selectedOptions.length > 0
      ? selectedOptions.map((o) => o.label).join(', ')
      : placeholder || 'Select...';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        data-testid={testId ? `${testId}-trigger` : undefined}
        className={cn(
          'w-full flex items-center justify-between gap-2',
          'rounded-lg border',
          'text-left transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-blue-500/50',
          sizes.dropdown,
          styles.dropdownButton,
          isOpen && 'ring-2 ring-blue-500/50 border-blue-500/50',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <span
          className={cn(
            'truncate',
            selectedOptions.length > 0 ? styles.dropdownButtonText : styles.dropdownPlaceholder
          )}
        >
          {displayText}
        </span>
        <ChevronDown
          className={cn(
            'w-4 h-4 transition-transform duration-200 shrink-0',
            styles.dropdownChevron,
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

            {/* Dropdown panel */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className={cn(
                'absolute z-50 w-full mt-1',
                'rounded-lg overflow-hidden border',
                'shadow-xl',
                styles.dropdownPanel
              )}
            >
              <div className="max-h-60 overflow-auto py-1">
                {options.map((option) => (
                  <button
                    key={String(option.value)}
                    type="button"
                    onClick={() => {
                      handleSelect(option.value);
                      if (mode === 'single') {
                        setIsOpen(false);
                      }
                    }}
                    disabled={option.disabled}
                    data-testid={testId ? `${testId}-option-${String(option.value)}` : undefined}
                    className={cn(
                      'w-full flex items-center gap-2',
                      'text-left transition-colors duration-100',
                      sizes.dropdownOption,
                      styles.dropdownOption,
                      isSelected(option.value) && styles.dropdownOptionSelected,
                      option.disabled && 'opacity-50 cursor-not-allowed'
                    )}
                  >
                    {option.icon && <span className={styles.optionIcon}>{option.icon}</span>}
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{option.label}</div>
                      {option.description && (
                        <div className={cn('text-xs truncate', styles.optionDescription)}>
                          {option.description}
                        </div>
                      )}
                    </div>
                    {isSelected(option.value) && (
                      <Check className={cn('w-4 h-4 shrink-0', styles.dropdownCheck)} />
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// Main Selection Component
// ============================================================================

export function Selection<T = string>({
  value,
  onChange,
  options,
  mode = 'single',
  variant = 'chips',
  theme = 'dark',
  size = 'md',
  label,
  placeholder,
  disabled = false,
  className,
  'data-testid': testId,
  columns = 4,
  allowDeselect = false,
}: SelectionProps<T>) {
  const styles = themeStyles[theme];
  const { isSelected, handleSelect } = useSelection(value, onChange, mode, allowDeselect);

  // Dropdown has its own container logic
  if (variant === 'dropdown') {
    return (
      <div className={cn('space-y-1.5', className)} data-testid={testId}>
        {label && <label className={cn('block text-xs font-medium', styles.label)}>{label}</label>}
        <SelectionDropdown
          value={value}
          options={options}
          onChange={onChange}
          theme={theme}
          size={size}
          placeholder={placeholder}
          disabled={disabled}
          testId={testId}
          mode={mode}
          allowDeselect={allowDeselect}
        />
      </div>
    );
  }

  // Grid layout
  if (variant === 'grid') {
    return (
      <div className={cn('space-y-2', className)} data-testid={testId}>
        {label && <label className={cn('block text-xs font-medium', styles.label)}>{label}</label>}
        <div className={cn('grid gap-2', columnStyles[columns])}>
          {options.map((option) => (
            <SelectionGridCard
              key={String(option.value)}
              option={option}
              isSelected={isSelected(option.value)}
              onSelect={() => handleSelect(option.value)}
              theme={theme}
              size={size}
              variant={variant}
              disabled={disabled}
              testId={testId ? `${testId}-option-${String(option.value)}` : undefined}
            />
          ))}
        </div>
      </div>
    );
  }

  // List layout
  if (variant === 'list') {
    return (
      <div className={cn('space-y-2', className)} data-testid={testId}>
        {label && <label className={cn('block text-xs font-medium', styles.label)}>{label}</label>}
        <div className="space-y-1">
          {options.map((option) => (
            <SelectionListItem
              key={String(option.value)}
              option={option}
              isSelected={isSelected(option.value)}
              onSelect={() => handleSelect(option.value)}
              theme={theme}
              size={size}
              variant={variant}
              disabled={disabled}
              testId={testId ? `${testId}-option-${String(option.value)}` : undefined}
            />
          ))}
        </div>
      </div>
    );
  }

  // Chips and Pills (inline layout)
  return (
    <div className={cn('space-y-2', className)} data-testid={testId}>
      {label && <label className={cn('block text-xs font-medium', styles.label)}>{label}</label>}
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <SelectionChip
            key={String(option.value)}
            option={option}
            isSelected={isSelected(option.value)}
            onSelect={() => handleSelect(option.value)}
            theme={theme}
            size={size}
            variant={variant}
            disabled={disabled}
            testId={testId ? `${testId}-option-${String(option.value)}` : undefined}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// Convenience Components (Pre-configured variants)
// ============================================================================

export function ChipSelection<T = string>(props: Omit<SelectionProps<T>, 'variant'>) {
  return <Selection {...props} variant="chips" />;
}

export function PillSelection<T = string>(props: Omit<SelectionProps<T>, 'variant'>) {
  return <Selection {...props} variant="pills" />;
}

export function GridSelection<T = string>(props: Omit<SelectionProps<T>, 'variant'>) {
  return <Selection {...props} variant="grid" />;
}

export function ListSelection<T = string>(props: Omit<SelectionProps<T>, 'variant'>) {
  return <Selection {...props} variant="list" />;
}

export function DropdownSelection<T = string>(props: Omit<SelectionProps<T>, 'variant'>) {
  return <Selection {...props} variant="dropdown" />;
}

export default Selection;
