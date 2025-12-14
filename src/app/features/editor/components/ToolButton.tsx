'use client';

import { forwardRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Check, AlertCircle } from 'lucide-react';
import type { OperationState } from '../hooks/useToolOperationState';
import type { LucideIcon } from 'lucide-react';
import { buttonStyles } from '@/lib/design/tokens';

export type ToolButtonSize = 'sm' | 'md' | 'lg';

export interface ToolButtonProps {
  /** Tool identifier */
  toolId: string;
  /** Lucide icon component */
  icon: LucideIcon;
  /** Button label */
  label: string;
  /** Whether the tool is currently selected/active */
  isActive?: boolean;
  /** Current operation state for micro-interaction feedback */
  operationState?: OperationState;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** ARIA keyboard shortcuts label */
  ariaKeyshortcuts?: string;
  /** HTML title attribute for hover tooltip */
  title?: string;
  /** Additional class names */
  className?: string;
  /** Size variant - affects padding, icon size, and font size */
  size?: ToolButtonSize;
}

// Size configuration
const SIZE_CONFIG: Record<ToolButtonSize, { icon: string; padding: string; text: string; gap: string }> = {
  sm: { icon: 'w-4 h-4', padding: 'px-2 py-1.5', text: 'text-[9px]', gap: 'gap-0.5' },
  md: { icon: 'w-5 h-5', padding: 'px-3 py-2', text: 'text-[10px]', gap: 'gap-1' },
  lg: { icon: 'w-6 h-6', padding: 'px-4 py-2.5', text: 'text-xs', gap: 'gap-1.5' },
};

/**
 * Animated tool button with micro-interaction feedback for API operation states
 *
 * States:
 * - idle: Default appearance
 * - loading: 200ms pulse animation with opacity fade (100% to 60%)
 * - success: Scale 100% to 110% with spring easing + green check icon
 * - error: Scale 100% to 110% with spring easing + red alert icon
 */
export const ToolButton = forwardRef<HTMLButtonElement, ToolButtonProps>(
  (
    {
      toolId,
      icon: Icon,
      label,
      isActive = false,
      operationState = 'idle',
      disabled = false,
      onClick,
      ariaKeyshortcuts,
      title,
      className,
      size = 'md',
    },
    ref
  ) => {
    const sizeConfig = SIZE_CONFIG[size];
    // Track when we should show the success/error animation
    const [showFeedback, setShowFeedback] = useState(false);

    useEffect(() => {
      if (operationState === 'success' || operationState === 'error') {
        setShowFeedback(true);
        // Reset after animation
        const timer = setTimeout(() => setShowFeedback(false), 600);
        return () => clearTimeout(timer);
      }
    }, [operationState]);

    const isLoading = operationState === 'loading';
    const isSuccess = operationState === 'success';
    const isError = operationState === 'error';

    // Dynamic aria-label based on operation state
    const getAriaLabel = () => {
      if (isLoading) return `${label}: Processing...`;
      if (isSuccess) return `${label}: Operation completed successfully`;
      if (isError) return `${label}: Operation failed`;
      return label;
    };

    return (
      <motion.button
        ref={ref}
        onClick={onClick}
        disabled={disabled || isLoading}
        aria-keyshortcuts={ariaKeyshortcuts}
        aria-pressed={isActive}
        aria-busy={isLoading}
        aria-label={getAriaLabel()}
        title={title}
        data-testid={`tool-btn-${toolId}`}
        data-operation-state={operationState}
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
        whileHover={{ scale: disabled || isLoading ? 1 : buttonStyles.tool.scale.hover }}
        whileTap={{ scale: disabled || isLoading ? 1 : buttonStyles.tool.scale.tap }}
        className={cn(
          'relative flex flex-col items-center transition-all duration-200',
          sizeConfig.gap,
          sizeConfig.padding,
          'rounded-lg',
          buttonStyles.tool.focus,
          // Active state with premium gradient matching Apply button
          isActive
            ? buttonStyles.tool.active
            : cn('text-gray-600', buttonStyles.tool.hover),
          // Disabled/loading states
          (disabled || isLoading) && 'cursor-not-allowed',
          disabled && !isLoading && 'opacity-40',
          // Success state styling - gradient variant
          isSuccess && !isActive && 'bg-gradient-to-r from-green-400 to-emerald-400 text-white shadow-lg shadow-green-500/20',
          isSuccess && isActive && 'from-green-500 to-emerald-500',
          // Error state styling - gradient variant
          isError && !isActive && 'bg-gradient-to-r from-red-400 to-rose-400 text-white shadow-lg shadow-red-500/20',
          isError && isActive && 'from-red-500 to-rose-500',
          className
        )}
      >
        {/* Icon container with loading pulse animation */}
        <div className="relative">
          {/* Main icon with pulse animation during loading */}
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
            <Icon className={sizeConfig.icon} />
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
                  'absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full flex items-center justify-center',
                  isSuccess && 'bg-green-500',
                  isError && 'bg-red-500'
                )}
              >
                {isSuccess && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                {isError && <AlertCircle className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Label - only show if provided */}
        {label && <span className={cn(sizeConfig.text, 'font-medium')}>{label}</span>}

        {/* Loading ring indicator with gradient glow */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-lg pointer-events-none"
          >
            <div
              className={cn(
                'absolute inset-0 rounded-lg border-2',
                isActive ? 'border-white/40' : 'border-cyan-400/60',
                'animate-pulse'
              )}
            />
            {/* Subtle glow effect during loading */}
            <div
              className={cn(
                'absolute inset-0 rounded-lg',
                isActive ? 'shadow-[0_0_8px_rgba(255,255,255,0.3)]' : 'shadow-[0_0_8px_rgba(6,182,212,0.3)]'
              )}
            />
          </motion.div>
        )}
      </motion.button>
    );
  }
);

ToolButton.displayName = 'ToolButton';

export default ToolButton;
