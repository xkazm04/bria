'use client';

/**
 * CollapsibleSection - A reusable collapsible section component
 *
 * This is a convenience wrapper around BasePanel.Section for use outside of
 * a BasePanel context. For use within a BasePanel, use BasePanel.Section directly.
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
} from '@/lib/design/tokens';

interface CollapsibleSectionProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  defaultOpen?: boolean;
  /** Controlled open state */
  isOpen?: boolean;
  /** Callback when section is toggled */
  onToggle?: (isOpen: boolean) => void;
  /** Additional className */
  className?: string;
  /** Content className */
  contentClassName?: string;
  /** Test ID */
  'data-testid'?: string;
}

export function CollapsibleSection({
  title,
  icon: Icon,
  children,
  defaultOpen = false,
  isOpen: controlledIsOpen,
  onToggle,
  className,
  contentClassName,
  'data-testid': testId,
}: CollapsibleSectionProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(defaultOpen);

  const isOpen = controlledIsOpen ?? internalIsOpen;
  const handleToggle = useCallback(() => {
    const newValue = !isOpen;
    setInternalIsOpen(newValue);
    onToggle?.(newValue);
  }, [isOpen, onToggle]);

  return (
    <div
      className={cn('rounded-lg border overflow-hidden', borderColors.primary, backgroundColors.surface, className)}
      data-testid={testId}
    >
      <button
        onClick={handleToggle}
        className={cn('w-full flex items-center gap-2 px-3 py-2.5 transition-colors', semanticColors.hover.bg)}
        aria-expanded={isOpen}
        data-testid={testId ? `${testId}-toggle` : undefined}
      >
        <Icon className={cn('w-4 h-4', textColors.subtle)} />
        <span className={cn('flex-1 text-left text-sm font-medium', textColors.secondary)}>{title}</span>
        <ChevronDown className={cn('w-4 h-4 transition-transform duration-200', textColors.subtle, isOpen && 'rotate-180')} />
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
            <div className={cn('px-3 pb-3 pt-1', contentClassName)}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
