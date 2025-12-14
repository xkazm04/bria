'use client';

/**
 * AnimatedProgressRing - SVG progress ring component for AI processing states
 *
 * Displays determinate progress when available with stroke-dasharray animation.
 * Falls back to indeterminate spinner when progress is unknown.
 * Includes subtle glow effect and optional percentage text in center.
 */

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export type ProgressRingVariant = 'violet' | 'amber' | 'emerald' | 'blue';
export type ProgressRingSize = 'xs' | 'sm' | 'md' | 'lg';

const variantStyles: Record<ProgressRingVariant, {
  ring: string;
  glow: string;
  text: string;
  bgRing: string;
}> = {
  violet: {
    ring: 'stroke-violet-500',
    glow: 'shadow-lg shadow-violet-500/30',
    text: 'text-violet-600',
    bgRing: 'stroke-violet-200',
  },
  amber: {
    ring: 'stroke-amber-500',
    glow: 'shadow-lg shadow-amber-500/30',
    text: 'text-amber-600',
    bgRing: 'stroke-amber-200',
  },
  emerald: {
    ring: 'stroke-emerald-500',
    glow: 'shadow-lg shadow-emerald-500/30',
    text: 'text-emerald-600',
    bgRing: 'stroke-emerald-200',
  },
  blue: {
    ring: 'stroke-blue-500',
    glow: 'shadow-lg shadow-blue-500/30',
    text: 'text-blue-600',
    bgRing: 'stroke-blue-200',
  },
};

const sizeConfig: Record<ProgressRingSize, {
  size: number;
  strokeWidth: number;
  fontSize: string;
  showText: boolean;
}> = {
  xs: { size: 16, strokeWidth: 2, fontSize: 'text-[6px]', showText: false },
  sm: { size: 24, strokeWidth: 2.5, fontSize: 'text-[8px]', showText: false },
  md: { size: 40, strokeWidth: 3, fontSize: 'text-[10px]', showText: true },
  lg: { size: 64, strokeWidth: 4, fontSize: 'text-xs', showText: true },
};

export interface AnimatedProgressRingProps {
  /** Progress value 0-100, undefined for indeterminate */
  progress?: number;
  /** Color variant */
  variant?: ProgressRingVariant;
  /** Size preset */
  size?: ProgressRingSize;
  /** Show percentage text in center (auto for md/lg sizes) */
  showPercentage?: boolean;
  /** Custom label instead of percentage */
  label?: string;
  /** Additional CSS classes */
  className?: string;
  /** Test ID for automated testing */
  'data-testid'?: string;
}

export function AnimatedProgressRing({
  progress,
  variant = 'violet',
  size = 'md',
  showPercentage,
  label,
  className,
  'data-testid': testId,
}: AnimatedProgressRingProps) {
  const styles = variantStyles[variant];
  const config = sizeConfig[size];
  const isIndeterminate = progress === undefined;

  // For smooth progress animation
  const [displayProgress, setDisplayProgress] = useState(progress ?? 0);

  useEffect(() => {
    if (progress !== undefined) {
      setDisplayProgress(progress);
    }
  }, [progress]);

  const radius = (config.size - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayProgress / 100) * circumference;

  const shouldShowText = showPercentage ?? config.showText;
  const displayText = label ?? (isIndeterminate ? '' : `${Math.round(displayProgress)}%`);

  // Accessibility label
  const ariaLabel = isIndeterminate
    ? 'Processing, please wait'
    : `Progress: ${Math.round(displayProgress)}%`;

  return (
    <div
      className={cn(
        'relative inline-flex items-center justify-center rounded-full',
        styles.glow,
        className
      )}
      style={{ width: config.size, height: config.size }}
      data-testid={testId}
      role="progressbar"
      aria-valuenow={isIndeterminate ? undefined : Math.round(displayProgress)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      aria-busy={isIndeterminate}
    >
      <svg
        width={config.size}
        height={config.size}
        className={cn(
          isIndeterminate && 'animate-spin'
        )}
        style={{
          animationDuration: isIndeterminate ? '1.5s' : undefined,
        }}
      >
        {/* Background ring */}
        <circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          fill="none"
          strokeWidth={config.strokeWidth}
          className={cn(styles.bgRing, 'opacity-30')}
        />

        {/* Progress ring */}
        <circle
          cx={config.size / 2}
          cy={config.size / 2}
          r={radius}
          fill="none"
          strokeWidth={config.strokeWidth}
          strokeLinecap="round"
          className={cn(
            styles.ring,
            'transition-all duration-300 ease-out'
          )}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: isIndeterminate
              ? circumference * 0.75 // Show 25% for spinner
              : strokeDashoffset,
            transformOrigin: 'center',
            transform: 'rotate(-90deg)',
          }}
        />
      </svg>

      {/* Center text */}
      {shouldShowText && displayText && !isIndeterminate && (
        <span
          className={cn(
            'absolute font-semibold',
            config.fontSize,
            styles.text
          )}
          data-testid={testId ? `${testId}-text` : undefined}
        >
          {displayText}
        </span>
      )}
    </div>
  );
}

/**
 * StatusIndicator - Compact processing indicator for status bars
 * Replaces simple pulsing dot with animated ring when processing
 */
export interface StatusIndicatorProps {
  isProcessing: boolean;
  progress?: number;
  className?: string;
  'data-testid'?: string;
}

export function StatusIndicator({
  isProcessing,
  progress,
  className,
  'data-testid': testId,
}: StatusIndicatorProps) {
  if (!isProcessing) {
    // Ready state - simple green dot
    return (
      <div
        className={cn(
          'w-2 h-2 rounded-full bg-emerald-500',
          className
        )}
        data-testid={testId || 'status-indicator-ready'}
        role="status"
        aria-label="Ready"
      />
    );
  }

  // Processing state - animated ring
  return (
    <AnimatedProgressRing
      progress={progress}
      variant="amber"
      size="xs"
      className={className}
      data-testid={testId || 'status-indicator-processing'}
    />
  );
}

/**
 * LoadingOverlay - Full overlay with centered progress ring
 * For use in loading states over content areas
 */
export interface LoadingOverlayProps {
  isVisible: boolean;
  progress?: number;
  message?: string;
  variant?: ProgressRingVariant;
  className?: string;
  'data-testid'?: string;
}

export function LoadingOverlay({
  isVisible,
  progress,
  message,
  variant = 'violet',
  className,
  'data-testid': testId,
}: LoadingOverlayProps) {
  if (!isVisible) return null;

  const ariaMessage = message || 'Loading, please wait';

  return (
    <div
      className={cn(
        'absolute inset-0 flex flex-col items-center justify-center',
        'bg-white/80 backdrop-blur-sm z-10',
        'transition-opacity duration-200',
        className
      )}
      data-testid={testId || 'loading-overlay'}
      role="alert"
      aria-live="polite"
      aria-busy="true"
      aria-label={ariaMessage}
    >
      <AnimatedProgressRing
        progress={progress}
        variant={variant}
        size="lg"
        showPercentage
        data-testid={testId ? `${testId}-ring` : 'loading-overlay-ring'}
      />
      {message && (
        <p
          className={cn(
            'mt-3 text-sm font-medium',
            variantStyles[variant].text
          )}
          data-testid={testId ? `${testId}-message` : 'loading-overlay-message'}
          aria-hidden="true"
        >
          {message}
        </p>
      )}
    </div>
  );
}
