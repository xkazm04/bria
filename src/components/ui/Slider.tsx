'use client';

import { useState, useCallback, useRef, useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  leftLabel?: string;
  rightLabel?: string;
  disabled?: boolean;
  className?: string;
  trackClassName?: string;
  thumbClassName?: string;
  variant?: 'dark' | 'light' | 'glass';
  'data-testid'?: string;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  formatValue = (v) => v.toString(),
  leftLabel,
  rightLabel,
  disabled = false,
  className,
  trackClassName,
  thumbClassName,
  variant = 'dark',
  'data-testid': testId,
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = ((value - min) / (max - min)) * 100;

  const variantStyles = {
    dark: {
      label: 'text-white/70',
      value: 'text-white/50',
      track: 'bg-white/10',
      filled: 'from-violet-500 to-indigo-500',
      thumb: 'bg-white border-violet-500',
      labels: 'text-white/40',
    },
    light: {
      label: 'text-gray-700',
      value: 'text-gray-500',
      track: 'bg-gray-200',
      filled: 'from-blue-500 to-cyan-500',
      thumb: 'bg-white border-blue-500 shadow-md',
      labels: 'text-gray-400',
    },
    glass: {
      label: 'text-white/70',
      value: 'text-white/50',
      track: 'bg-white/10',
      filled: 'from-cyan-500 to-purple-500',
      thumb: 'bg-white border-cyan-400',
      labels: 'text-white/40',
    },
  };

  const styles = variantStyles[variant];

  const updateValue = useCallback(
    (clientX: number) => {
      if (!trackRef.current || disabled) return;

      const rect = trackRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percent = Math.max(0, Math.min(1, x / rect.width));
      const rawValue = min + percent * (max - min);
      const steppedValue = Math.round(rawValue / step) * step;
      const clampedValue = Math.max(min, Math.min(max, steppedValue));

      onChange(clampedValue);
    },
    [min, max, step, onChange, disabled]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    setIsDragging(true);
    updateValue(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (disabled) return;
    setIsDragging(true);
    updateValue(e.touches[0].clientX);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => updateValue(e.clientX);
    const handleTouchMove = (e: TouchEvent) => updateValue(e.touches[0].clientX);
    const handleEnd = () => setIsDragging(false);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, updateValue]);

  return (
    <div className={cn('space-y-2', className)} data-testid={testId}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && (
            <span className={cn('text-xs font-medium', styles.label)}>{label}</span>
          )}
          {showValue && (
            <span className={cn('text-xs font-mono', styles.value)}>
              {formatValue(value)}
            </span>
          )}
        </div>
      )}

      <div
        ref={trackRef}
        className={cn(
          'relative h-2 rounded-full cursor-pointer',
          styles.track,
          disabled && 'opacity-50 cursor-not-allowed',
          trackClassName
        )}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {/* Filled track */}
        <motion.div
          className={cn('absolute inset-y-0 left-0 rounded-full bg-gradient-to-r', styles.filled)}
          style={{ width: `${percentage}%` }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.1 }}
        />

        {/* Thumb */}
        <motion.div
          className={cn(
            'absolute top-1/2 -translate-y-1/2 w-4 h-4',
            'rounded-full shadow-lg',
            'border-2',
            styles.thumb,
            isDragging && 'scale-110',
            'transition-transform duration-100',
            thumbClassName
          )}
          style={{ left: `calc(${percentage}% - 8px)` }}
          animate={{
            left: `calc(${percentage}% - 8px)`,
            scale: isDragging ? 1.2 : 1,
          }}
          transition={{ duration: 0.1 }}
        />
      </div>

      {(leftLabel || rightLabel) && (
        <div className={cn('flex justify-between text-[10px]', styles.labels)}>
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}
