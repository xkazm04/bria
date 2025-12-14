'use client';

/**
 * DepthOfFieldVisualizer - Visual depth of field selector with blur gradient preview
 *
 * Shows a horizontal visualization of depth of field with blur gradient,
 * allowing intuitive selection between shallow, moderate, and deep focus.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Focus } from 'lucide-react';
import { cn } from '@/lib/utils';

export type DepthOfFieldVisualizerVariant = 'dark' | 'light';

const variantStyles = {
  dark: {
    label: 'text-white/70',
    value: 'text-violet-400',
    track: 'bg-white/10',
    focusZone: 'bg-violet-500/30',
    focusLine: 'bg-violet-500',
    blurGradientLeft: 'from-violet-500/50 to-transparent',
    blurGradientRight: 'from-transparent to-violet-500/50',
    thumb: 'bg-white border-violet-500 shadow-violet-500/30',
    marker: 'text-white/40',
    markerActive: 'text-violet-400',
    preview: 'bg-white/5 border-white/10',
    previewBar: 'bg-white/60',
    previewBlur: 'bg-white/20',
    description: 'text-white/50',
  },
  light: {
    label: 'text-gray-700',
    value: 'text-blue-600',
    track: 'bg-gray-200',
    focusZone: 'bg-blue-500/20',
    focusLine: 'bg-blue-500',
    blurGradientLeft: 'from-blue-500/40 to-transparent',
    blurGradientRight: 'from-transparent to-blue-500/40',
    thumb: 'bg-white border-blue-500 shadow-blue-500/30',
    marker: 'text-gray-400',
    markerActive: 'text-blue-600',
    preview: 'bg-gray-50 border-gray-200',
    previewBar: 'bg-gray-700',
    previewBlur: 'bg-gray-300',
    description: 'text-gray-500',
  },
};

export type DepthOfFieldValue = 'shallow' | 'moderate' | 'deep';

interface DepthOfFieldOption {
  value: DepthOfFieldValue;
  label: string;
  description: string;
  focusWidth: number; // Percentage of track that's in focus
  blurAmount: number; // CSS blur amount for preview
}

const DEPTH_OPTIONS: DepthOfFieldOption[] = [
  {
    value: 'shallow',
    label: 'Shallow',
    description: 'Creamy bokeh, subject isolation',
    focusWidth: 15,
    blurAmount: 8,
  },
  {
    value: 'moderate',
    label: 'Moderate',
    description: 'Balanced focus depth',
    focusWidth: 40,
    blurAmount: 4,
  },
  {
    value: 'deep',
    label: 'Deep',
    description: 'Everything in sharp focus',
    focusWidth: 90,
    blurAmount: 0,
  },
];

export interface DepthOfFieldVisualizerProps {
  value: DepthOfFieldValue;
  onChange: (value: DepthOfFieldValue) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
  variant?: DepthOfFieldVisualizerVariant;
  showPreview?: boolean;
  'data-testid'?: string;
}

export function DepthOfFieldVisualizer({
  value,
  onChange,
  label,
  disabled = false,
  className,
  variant = 'dark',
  showPreview = true,
  'data-testid': testId,
}: DepthOfFieldVisualizerProps) {
  const styles = variantStyles[variant];
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverOption, setHoverOption] = useState<DepthOfFieldValue | null>(null);

  const currentOption = DEPTH_OPTIONS.find((opt) => opt.value === value) || DEPTH_OPTIONS[1];

  // Map value to track position (0-100)
  const valueToPosition = (val: DepthOfFieldValue): number => {
    switch (val) {
      case 'shallow':
        return 85;
      case 'moderate':
        return 50;
      case 'deep':
        return 15;
    }
  };

  const positionToValue = (position: number): DepthOfFieldValue => {
    if (position >= 70) return 'shallow';
    if (position >= 30) return 'moderate';
    return 'deep';
  };

  const position = valueToPosition(value);

  const handleInteraction = useCallback(
    (clientX: number) => {
      if (!trackRef.current || disabled) return;

      const rect = trackRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
      const newValue = positionToValue(percent);

      if (newValue !== value) {
        onChange(newValue);
      }
    },
    [disabled, onChange, value]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    setIsDragging(true);
    handleInteraction(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (disabled) return;
    setIsDragging(true);
    handleInteraction(e.touches[0].clientX);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => handleInteraction(e.clientX);
    const handleTouchMove = (e: TouchEvent) =>
      handleInteraction(e.touches[0].clientX);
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
  }, [isDragging, handleInteraction]);

  return (
    <div className={cn('space-y-3', className)} data-testid={testId}>
      {/* Header */}
      <div className="flex items-center justify-between">
        {label && (
          <span className={cn('text-xs font-medium', styles.label)}>{label}</span>
        )}
        <div className="flex items-center gap-2">
          <Focus className={cn('w-3.5 h-3.5', styles.value)} />
          <span className={cn('text-xs font-semibold', styles.value)}>
            {currentOption.label}
          </span>
        </div>
      </div>

      {/* DOF Visualization Track */}
      <div
        ref={trackRef}
        className={cn(
          'relative h-8 rounded-lg cursor-pointer overflow-hidden',
          styles.track,
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        data-testid={testId ? `${testId}-track` : undefined}
      >
        {/* Blur gradient - left (foreground) */}
        <motion.div
          className={cn(
            'absolute inset-y-0 left-0 bg-gradient-to-r',
            styles.blurGradientLeft
          )}
          animate={{
            width: `${(100 - currentOption.focusWidth) / 2}%`,
          }}
          transition={{ duration: 0.3 }}
          style={{
            filter: `blur(${currentOption.blurAmount}px)`,
          }}
        />

        {/* Sharp focus zone */}
        <motion.div
          className={cn('absolute inset-y-0', styles.focusZone)}
          animate={{
            left: `${(100 - currentOption.focusWidth) / 2}%`,
            width: `${currentOption.focusWidth}%`,
          }}
          transition={{ duration: 0.3 }}
        />

        {/* Focus line indicator */}
        <motion.div
          className={cn('absolute top-0 bottom-0 w-0.5', styles.focusLine)}
          animate={{
            left: `${position}%`,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        />

        {/* Blur gradient - right (background) */}
        <motion.div
          className={cn(
            'absolute inset-y-0 right-0 bg-gradient-to-l',
            styles.blurGradientRight
          )}
          animate={{
            width: `${(100 - currentOption.focusWidth) / 2}%`,
          }}
          transition={{ duration: 0.3 }}
          style={{
            filter: `blur(${currentOption.blurAmount}px)`,
          }}
        />

        {/* Visual depth markers */}
        <div className="absolute inset-0 flex items-center justify-between px-4 pointer-events-none">
          <span className={cn('text-[10px] font-medium opacity-60', styles.marker)}>
            Near
          </span>
          <span className={cn('text-[10px] font-medium opacity-60', styles.marker)}>
            Far
          </span>
        </div>

        {/* Draggable thumb */}
        <motion.div
          className={cn(
            'absolute top-1/2 -translate-y-1/2 w-6 h-6',
            'rounded-full shadow-lg border-2',
            'flex items-center justify-center',
            styles.thumb,
            isDragging && 'scale-110',
            'transition-transform duration-100'
          )}
          style={{ left: `calc(${position}% - 12px)` }}
          animate={{
            left: `calc(${position}% - 12px)`,
            scale: isDragging ? 1.15 : 1,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          <Focus className="w-3 h-3 text-violet-500" />
        </motion.div>
      </div>

      {/* Option buttons */}
      <div className="flex justify-between gap-2">
        {DEPTH_OPTIONS.map((option) => {
          const isActive = option.value === value;
          const isHovered = option.value === hoverOption;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => !disabled && onChange(option.value)}
              onMouseEnter={() => setHoverOption(option.value)}
              onMouseLeave={() => setHoverOption(null)}
              disabled={disabled}
              className={cn(
                'flex-1 py-1.5 px-2 rounded-md',
                'text-[10px] font-medium',
                'transition-all duration-200',
                'border',
                isActive
                  ? cn('border-violet-500/50 bg-violet-500/10', styles.markerActive)
                  : cn('border-transparent', styles.marker),
                isHovered && !isActive && 'bg-white/5',
                disabled && 'cursor-not-allowed opacity-50'
              )}
              data-testid={testId ? `${testId}-option-${option.value}` : undefined}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Visual DOF Preview */}
      {showPreview && (
        <div
          className={cn(
            'relative h-10 rounded-md border overflow-hidden',
            styles.preview
          )}
        >
          {/* Sample bars to show blur effect */}
          <div className="absolute inset-0 flex items-center justify-around px-2">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const barPosition = (i / 6) * 100;
              const focusCenter = position;
              const focusRange = currentOption.focusWidth / 2;
              const distance = Math.abs(barPosition - focusCenter);
              const isInFocus = distance < focusRange;
              const blurIntensity = isInFocus
                ? 0
                : Math.min((distance - focusRange) / 30, 1) * currentOption.blurAmount;

              return (
                <motion.div
                  key={i}
                  className={cn(
                    'w-2 rounded-sm',
                    isInFocus ? styles.previewBar : styles.previewBlur
                  )}
                  style={{
                    height: 16 + Math.sin(i * 0.8) * 8,
                    filter: `blur(${blurIntensity}px)`,
                  }}
                  animate={{
                    opacity: isInFocus ? 1 : 0.4,
                    filter: `blur(${blurIntensity}px)`,
                  }}
                  transition={{ duration: 0.3 }}
                />
              );
            })}
          </div>

          {/* Focus plane indicator */}
          <motion.div
            className="absolute top-0 bottom-0 w-px bg-violet-500/50"
            animate={{ left: `${position}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          />
        </div>
      )}

      {/* Description */}
      <p className={cn('text-center text-[10px]', styles.description)}>
        {currentOption.description}
      </p>
    </div>
  );
}
