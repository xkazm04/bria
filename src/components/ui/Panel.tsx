'use client';

/**
 * Legacy Panel Component
 *
 * This component is kept for backwards compatibility.
 * For new implementations, use the BasePanel compound component from '@/components/ui/BasePanel'.
 *
 * @deprecated Use BasePanel.Section for collapsible sections instead
 */

import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type PanelVariant = 'dark' | 'light';

const variantStyles = {
  dark: {
    title: 'text-white/80',
    icon: 'text-white/50',
    chevron: 'text-white/40',
    hoverBg: 'hover:bg-white/5',
  },
  light: {
    title: 'text-gray-700',
    icon: 'text-gray-500',
    chevron: 'text-gray-400',
    hoverBg: 'hover:bg-gray-100',
  },
};

export interface PanelProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  variant?: PanelVariant;
  'data-testid'?: string;
}

/**
 * @deprecated Use BasePanel.Section for collapsible sections instead
 */
export function Panel({
  title,
  icon,
  children,
  defaultOpen = true,
  className,
  headerClassName,
  contentClassName,
  variant = 'dark',
  'data-testid': testId,
}: PanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const styles = variantStyles[variant];

  return (
    <div className={cn('rounded-xl overflow-hidden', className)} data-testid={testId}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full flex items-center justify-between gap-2',
          'px-3 py-2.5',
          'text-sm font-medium',
          styles.title,
          styles.hoverBg,
          'transition-colors duration-150',
          headerClassName
        )}
        data-testid={testId ? `${testId}-toggle` : undefined}
      >
        <div className="flex items-center gap-2">
          {icon && <span className={styles.icon}>{icon}</span>}
          {title}
        </div>
        <ChevronDown
          className={cn(
            'w-4 h-4 transition-transform duration-200',
            styles.chevron,
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className={cn('px-3 pb-3 space-y-3', contentClassName)}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Re-export BasePanel for convenience
export { BasePanel } from './BasePanel';
