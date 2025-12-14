'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CircleDashed,
  Eraser,
  Maximize,
  ZoomOut,
  Sparkles,
  Wand2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui';
import type { BriaAction } from '@/lib/types';

export type OperationState = 'idle' | 'loading' | 'success' | 'error';

export interface QuickAction {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
  action: BriaAction | 'fibo-inspire' | 'fibo-generate';
  color: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'blur-bg',
    label: 'Blur BG',
    icon: CircleDashed,
    description: 'Blur background to focus on subject',
    action: 'blur',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'remove-bg',
    label: 'Remove BG',
    icon: Eraser,
    description: 'Remove background (transparent)',
    action: 'remove-background',
    color: 'from-red-500 to-orange-500',
  },
  {
    id: 'enhance',
    label: 'Enhance 2x',
    icon: Maximize,
    description: 'Double resolution with AI enhancement',
    action: 'enhance',
    color: 'from-green-500 to-emerald-500',
  },
  {
    id: 'expand',
    label: 'Expand',
    icon: ZoomOut,
    description: 'Expand/outpaint the scene',
    action: 'expand',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'inspire',
    label: 'Analyze',
    icon: Sparkles,
    description: 'Extract structured prompt from image',
    action: 'fibo-inspire',
    color: 'from-yellow-500 to-amber-500',
  },
  {
    id: 'reimagine',
    label: 'Reimagine',
    icon: Wand2,
    description: 'Generate variation with FIBO',
    action: 'fibo-generate',
    color: 'from-violet-500 to-indigo-500',
  },
];

export interface QuickActionsProps {
  onAction: (action: QuickAction) => void;
  disabled?: boolean;
  variant?: 'dark' | 'light' | 'glass';
  layout?: 'grid' | 'list' | 'compact';
  className?: string;
  /** Map of action IDs to their current operation states for micro-interaction feedback */
  actionOperationStates?: Record<string, OperationState>;
}

interface ActionButtonProps {
  action: QuickAction;
  onClick: () => void;
  disabled: boolean;
  operationState: OperationState;
  layout: 'grid' | 'list' | 'compact';
  styles: {
    button: string;
    activeButton: string;
  };
}

function ActionButton({
  action,
  onClick,
  disabled,
  operationState,
  layout,
  styles,
}: ActionButtonProps) {
  const [showFeedback, setShowFeedback] = useState(false);

  const isLoading = operationState === 'loading';
  const isSuccess = operationState === 'success';
  const isError = operationState === 'error';

  // Track when we should show the success/error animation
  useEffect(() => {
    if (isSuccess || isError) {
      setShowFeedback(true);
      const timer = setTimeout(() => setShowFeedback(false), 600);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, isError]);

  return (
    <Tooltip content={action.description}>
      <motion.button
        // Success/error completion animation - scale up with spring
        animate={
          showFeedback
            ? {
                scale: [1, 1.1, 1],
                transition: {
                  duration: 0.4,
                  ease: [0.34, 1.56, 0.64, 1], // Spring-like easing
                },
              }
            : { scale: 1 }
        }
        whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
        onClick={() => !disabled && !isLoading && onClick()}
        disabled={disabled || isLoading}
        data-testid={`quick-action-${action.id}-btn`}
        data-operation-state={operationState}
        className={cn(
          'group relative flex items-center gap-2',
          'border rounded-xl transition-all duration-200',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          layout === 'grid' && 'flex-col p-3',
          layout === 'list' && 'p-2.5',
          layout === 'compact' && 'px-3 py-2',
          styles.button,
          // Success state styling
          isSuccess && 'border-green-400 bg-green-500/10',
          // Error state styling
          isError && 'border-red-400 bg-red-500/10'
        )}
      >
        {/* Gradient background on hover */}
        <div
          className={cn(
            'absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100',
            'bg-gradient-to-br transition-opacity duration-200',
            action.color
          )}
          style={{ opacity: isLoading ? 0.1 : 0.15 }}
        />

        {/* Icon with loading pulse animation */}
        <div className="relative">
          <motion.div
            animate={
              isLoading
                ? {
                    opacity: [1, 0.6, 1],
                    transition: {
                      duration: 0.4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                  }
                : { opacity: 1 }
            }
          >
            <action.icon
              className={cn(
                'relative z-10 transition-colors duration-200',
                layout === 'grid' ? 'w-5 h-5' : 'w-4 h-4',
                'group-hover:text-white',
                isSuccess && 'text-green-500',
                isError && 'text-red-500'
              )}
            />
          </motion.div>

          {/* Success/Error feedback icon overlay */}
          <AnimatePresence>
            {(isSuccess || isError) && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className={cn(
                  'absolute -top-1 -right-1 w-3 h-3 rounded-full flex items-center justify-center z-20',
                  isSuccess && 'bg-green-500',
                  isError && 'bg-red-500'
                )}
              >
                {isSuccess && <Check className="w-2 h-2 text-white" strokeWidth={3} />}
                {isError && <AlertCircle className="w-2 h-2 text-white" strokeWidth={3} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <span
          className={cn(
            'relative z-10 font-medium transition-colors duration-200',
            layout === 'grid' ? 'text-xs' : 'text-sm',
            'group-hover:text-white',
            isSuccess && 'text-green-500',
            isError && 'text-red-500'
          )}
        >
          {action.label}
        </span>

        {/* Loading ring indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-xl pointer-events-none"
          >
            <div className="absolute inset-0 rounded-xl border-2 border-blue-300 animate-pulse" />
          </motion.div>
        )}
      </motion.button>
    </Tooltip>
  );
}

export function QuickActions({
  onAction,
  disabled = false,
  variant = 'dark',
  layout = 'grid',
  className,
  actionOperationStates = {},
}: QuickActionsProps) {
  const variantStyles = {
    dark: {
      button: 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80',
      activeButton: 'bg-gradient-to-br border-transparent',
    },
    light: {
      button: 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700',
      activeButton: 'bg-gradient-to-br border-transparent text-white',
    },
    glass: {
      button: 'bg-white/10 hover:bg-white/15 border-white/20 text-white/80 backdrop-blur-sm',
      activeButton: 'bg-gradient-to-br border-transparent',
    },
  };

  const styles = variantStyles[variant];

  const layoutStyles = {
    grid: 'grid grid-cols-2 gap-2',
    list: 'flex flex-col gap-1.5',
    compact: 'flex flex-wrap gap-1.5',
  };

  return (
    <div className={cn(layoutStyles[layout], className)}>
      {QUICK_ACTIONS.map((action) => (
        <ActionButton
          key={action.id}
          action={action}
          onClick={() => onAction(action)}
          disabled={disabled}
          operationState={actionOperationStates[action.id] || 'idle'}
          layout={layout}
          styles={styles}
        />
      ))}
    </div>
  );
}
