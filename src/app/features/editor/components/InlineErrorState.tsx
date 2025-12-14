'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ApiOperationError } from '../lib/errors';

export interface InlineErrorStateProps {
  /** The API operation error */
  error: ApiOperationError;
  /** Callback when retry button is clicked */
  onRetry?: () => void;
  /** Callback when dismiss button is clicked */
  onDismiss?: () => void;
  /** Whether to auto-dismiss after a delay */
  autoDismiss?: boolean;
  /** Auto-dismiss delay in ms (default: 10000) */
  autoDismissDelay?: number;
  /** Additional CSS classes */
  className?: string;
  /** Compact mode for smaller spaces */
  compact?: boolean;
  /** Test ID for automated testing */
  'data-testid'?: string;
}

/**
 * Inline error state component for graceful API failure UX.
 * Displays user-friendly error messages with optional retry functionality.
 */
export function InlineErrorState({
  error,
  onRetry,
  onDismiss,
  autoDismiss = false,
  autoDismissDelay = 10000,
  className,
  compact = false,
  'data-testid': testId,
}: InlineErrorStateProps) {
  const [isRetrying, setIsRetrying] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Auto-dismiss timer
  useEffect(() => {
    if (autoDismiss && onDismiss) {
      const timer = setTimeout(() => {
        onDismiss();
      }, autoDismissDelay);
      return () => clearTimeout(timer);
    }
  }, [autoDismiss, autoDismissDelay, onDismiss]);

  // Countdown for retry delay
  useEffect(() => {
    if (isRetrying && error.retryDelay > 0) {
      const startTime = Date.now();
      const endTime = startTime + error.retryDelay;

      const updateCountdown = () => {
        const remaining = Math.max(0, endTime - Date.now());
        setCountdown(Math.ceil(remaining / 1000));

        if (remaining > 0) {
          requestAnimationFrame(updateCountdown);
        }
      };

      updateCountdown();
    } else {
      setCountdown(null);
    }
  }, [isRetrying, error.retryDelay]);

  const handleRetry = useCallback(async () => {
    if (!onRetry || isRetrying) return;

    setIsRetrying(true);

    // Wait for retry delay if specified
    if (error.retryDelay > 0) {
      await new Promise(resolve => setTimeout(resolve, error.retryDelay));
    }

    setIsRetrying(false);
    onRetry();
  }, [onRetry, error.retryDelay, isRetrying]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={cn(
          'bg-red-500/10 border border-red-500/30 rounded-lg',
          compact ? 'px-3 py-2' : 'px-4 py-3',
          className
        )}
        data-testid={testId || 'inline-error-state'}
        role="alert"
        aria-live="polite"
        aria-atomic="true"
        aria-label={`Error: ${error.userMessage}${error.canRetry ? '. Retry available.' : ''}`}
      >
        <div className={cn('flex items-start gap-3', compact && 'items-center gap-2')}>
          {/* Error Icon */}
          <div
            className={cn(
              'flex-shrink-0 rounded-full bg-red-500/20 flex items-center justify-center',
              compact ? 'w-6 h-6' : 'w-8 h-8'
            )}
            aria-hidden="true"
          >
            <AlertCircle
              className={cn('text-red-400', compact ? 'w-3.5 h-3.5' : 'w-4 h-4')}
            />
          </div>

          {/* Error Content */}
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'text-red-200 font-medium',
                compact ? 'text-xs' : 'text-sm'
              )}
              data-testid="error-message"
            >
              {error.userMessage}
            </p>

            {!compact && error.canRetry && (
              <p className="text-red-300/60 text-xs mt-1">
                {isRetrying && countdown !== null
                  ? `Retrying in ${countdown}s...`
                  : 'Click retry to try again'}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {error.canRetry && onRetry && (
              <button
                onClick={handleRetry}
                disabled={isRetrying}
                className={cn(
                  'flex items-center gap-1.5 rounded-md font-medium transition-all',
                  'bg-red-500/20 hover:bg-red-500/30 text-red-300 hover:text-red-200',
                  'border border-red-500/30 hover:border-red-500/50',
                  'focus:outline-none focus:ring-2 focus:ring-red-500/50',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  compact ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-xs'
                )}
                data-testid="error-retry-btn"
                aria-label={isRetrying ? 'Retrying...' : 'Retry operation'}
              >
                <RefreshCw
                  className={cn(
                    compact ? 'w-3 h-3' : 'w-3.5 h-3.5',
                    isRetrying && 'animate-spin'
                  )}
                />
                {!compact && (
                  <span>{isRetrying ? 'Retrying...' : 'Retry'}</span>
                )}
              </button>
            )}

            {onDismiss && (
              <button
                onClick={onDismiss}
                className={cn(
                  'rounded-md transition-all',
                  'text-red-400/60 hover:text-red-300 hover:bg-red-500/20',
                  'focus:outline-none focus:ring-2 focus:ring-red-500/50',
                  compact ? 'p-1' : 'p-1.5'
                )}
                data-testid="error-dismiss-btn"
                aria-label="Dismiss error"
              >
                <X className={cn(compact ? 'w-3 h-3' : 'w-4 h-4')} />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * Hook for managing error state in components
 */
export function useErrorState() {
  const [error, setError] = useState<ApiOperationError | null>(null);

  const setErrorFromUnknown = useCallback(
    (operationId: string, err: unknown, statusCode?: number) => {
      const { transformError } = require('../lib/errors');
      setError(transformError(operationId, err, statusCode));
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    error,
    setError,
    setErrorFromUnknown,
    clearError,
    hasError: error !== null,
  };
}

/**
 * Minimal error indicator for tight spaces (e.g., toolbar buttons)
 */
export function ErrorIndicator({
  error,
  onRetry,
  className,
}: {
  error: ApiOperationError;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <motion.button
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
      onClick={onRetry}
      className={cn(
        'flex items-center justify-center rounded-full',
        'bg-red-500/20 hover:bg-red-500/30',
        'border border-red-500/40',
        'transition-colors cursor-pointer',
        'w-6 h-6',
        className
      )}
      title={error.userMessage}
      aria-label={`Error: ${error.userMessage}. ${onRetry ? 'Click to retry.' : ''}`}
      role="status"
      data-testid="error-indicator"
    >
      <AlertCircle className="w-3.5 h-3.5 text-red-400" aria-hidden="true" />
    </motion.button>
  );
}
