'use client';

/**
 * CircularDial - Visual camera angle selector with circular dial interface
 *
 * Displays camera angles around a circle, allowing intuitive angle selection
 * with drag interaction and smooth animations.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CircularDialVariant = 'dark' | 'light';

const variantStyles = {
  dark: {
    label: 'text-white/70',
    ring: 'stroke-white/10',
    activeRing: 'stroke-violet-500',
    marker: 'bg-white/20',
    markerActive: 'bg-violet-500',
    markerLabel: 'text-white/50',
    markerLabelActive: 'text-violet-400',
    center: 'bg-white/5 border-white/10',
    centerIcon: 'text-white/50',
    thumb: 'bg-violet-500 shadow-violet-500/50',
  },
  light: {
    label: 'text-gray-700',
    ring: 'stroke-gray-200',
    activeRing: 'stroke-blue-500',
    marker: 'bg-gray-200',
    markerActive: 'bg-blue-500',
    markerLabel: 'text-gray-500',
    markerLabelActive: 'text-blue-600',
    center: 'bg-white border-gray-200',
    centerIcon: 'text-gray-400',
    thumb: 'bg-blue-500 shadow-blue-500/50',
  },
};

export interface CircularDialOption {
  value: string;
  label: string;
  angle: number; // Position on the dial in degrees (0 = top, clockwise)
  description?: string;
}

export interface CircularDialProps {
  value: string;
  onChange: (value: string) => void;
  options: CircularDialOption[];
  label?: string;
  disabled?: boolean;
  className?: string;
  variant?: CircularDialVariant;
  size?: number;
  'data-testid'?: string;
}

export function CircularDial({
  value,
  onChange,
  options,
  label,
  disabled = false,
  className,
  variant = 'dark',
  size = 160,
  'data-testid': testId,
}: CircularDialProps) {
  const styles = variantStyles[variant];
  const dialRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverOption, setHoverOption] = useState<string | null>(null);

  const radius = size / 2 - 20;
  const centerX = size / 2;
  const centerY = size / 2;

  // Get the current option
  const currentOption = options.find((opt) => opt.value === value);
  const currentAngle = currentOption?.angle ?? 0;

  // Convert angle to radians (0 degrees = top, clockwise)
  const angleToPosition = useCallback(
    (angleDeg: number) => {
      const angleRad = ((angleDeg - 90) * Math.PI) / 180;
      return {
        x: centerX + radius * Math.cos(angleRad),
        y: centerY + radius * Math.sin(angleRad),
      };
    },
    [centerX, centerY, radius]
  );

  // Find closest option based on click position
  const findClosestOption = useCallback(
    (clientX: number, clientY: number) => {
      if (!dialRef.current) return null;

      const rect = dialRef.current.getBoundingClientRect();
      const x = clientX - rect.left - centerX;
      const y = clientY - rect.top - centerY;

      // Calculate angle from center (0 = top, clockwise)
      let angle = Math.atan2(x, -y) * (180 / Math.PI);
      if (angle < 0) angle += 360;

      // Find closest option
      let closest = options[0];
      let minDiff = 360;

      for (const opt of options) {
        let diff = Math.abs(opt.angle - angle);
        if (diff > 180) diff = 360 - diff;
        if (diff < minDiff) {
          minDiff = diff;
          closest = opt;
        }
      }

      return closest;
    },
    [centerX, centerY, options]
  );

  const handleInteraction = useCallback(
    (clientX: number, clientY: number) => {
      if (disabled) return;
      const closest = findClosestOption(clientX, clientY);
      if (closest && closest.value !== value) {
        onChange(closest.value);
      }
    },
    [disabled, findClosestOption, onChange, value]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    setIsDragging(true);
    handleInteraction(e.clientX, e.clientY);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (disabled) return;
    setIsDragging(true);
    handleInteraction(e.touches[0].clientX, e.touches[0].clientY);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => handleInteraction(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) =>
      handleInteraction(e.touches[0].clientX, e.touches[0].clientY);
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

  const thumbPos = angleToPosition(currentAngle);

  return (
    <div className={cn('space-y-2', className)} data-testid={testId}>
      {label && (
        <span className={cn('block text-xs font-medium', styles.label)}>{label}</span>
      )}

      <div
        ref={dialRef}
        className={cn(
          'relative mx-auto cursor-pointer select-none',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        style={{ width: size, height: size }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        data-testid={testId ? `${testId}-dial` : undefined}
      >
        {/* Background ring */}
        <svg
          width={size}
          height={size}
          className="absolute inset-0"
        >
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            fill="none"
            strokeWidth={2}
            className={styles.ring}
          />
          {/* Active arc - visual feedback */}
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            fill="none"
            strokeWidth={3}
            strokeDasharray={`${(currentAngle / 360) * 2 * Math.PI * radius} ${2 * Math.PI * radius}`}
            strokeDashoffset={radius * Math.PI / 2}
            strokeLinecap="round"
            className={cn(styles.activeRing, 'transition-all duration-300')}
            style={{
              transformOrigin: 'center',
              transform: 'rotate(-90deg)',
            }}
          />
        </svg>

        {/* Angle markers */}
        {options.map((option) => {
          const pos = angleToPosition(option.angle);
          const isActive = option.value === value;
          const isHovered = option.value === hoverOption;

          return (
            <motion.button
              key={option.value}
              type="button"
              onClick={() => !disabled && onChange(option.value)}
              onMouseEnter={() => setHoverOption(option.value)}
              onMouseLeave={() => setHoverOption(null)}
              className={cn(
                'absolute w-3 h-3 rounded-full -translate-x-1/2 -translate-y-1/2',
                'transition-all duration-200',
                isActive ? styles.markerActive : styles.marker,
                isHovered && !isActive && 'scale-125'
              )}
              style={{ left: pos.x, top: pos.y }}
              animate={{
                scale: isActive ? 1.3 : isHovered ? 1.2 : 1,
              }}
              data-testid={testId ? `${testId}-option-${option.value}` : undefined}
            />
          );
        })}

        {/* Angle labels */}
        {options.map((option) => {
          const labelRadius = radius + 18;
          const angleRad = ((option.angle - 90) * Math.PI) / 180;
          const labelPos = {
            x: centerX + labelRadius * Math.cos(angleRad),
            y: centerY + labelRadius * Math.sin(angleRad),
          };
          const isActive = option.value === value;

          return (
            <span
              key={`label-${option.value}`}
              className={cn(
                'absolute text-[9px] font-medium -translate-x-1/2 -translate-y-1/2',
                'transition-colors duration-200 whitespace-nowrap pointer-events-none',
                isActive ? styles.markerLabelActive : styles.markerLabel
              )}
              style={{ left: labelPos.x, top: labelPos.y }}
            >
              {option.label}
            </span>
          );
        })}

        {/* Center display */}
        <div
          className={cn(
            'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
            'w-12 h-12 rounded-full border',
            'flex flex-col items-center justify-center',
            styles.center
          )}
        >
          <Camera className={cn('w-4 h-4', styles.centerIcon)} />
          <span className={cn('text-[8px] mt-0.5', styles.markerLabelActive)}>
            {currentOption?.label || ''}
          </span>
        </div>

        {/* Draggable thumb */}
        <motion.div
          className={cn(
            'absolute w-5 h-5 rounded-full -translate-x-1/2 -translate-y-1/2',
            'shadow-lg cursor-grab',
            isDragging && 'cursor-grabbing',
            styles.thumb
          )}
          style={{ left: thumbPos.x, top: thumbPos.y }}
          animate={{
            left: thumbPos.x,
            top: thumbPos.y,
            scale: isDragging ? 1.2 : 1,
          }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        />
      </div>

      {/* Current value description */}
      {currentOption?.description && (
        <p className={cn('text-center text-[10px]', styles.markerLabel)}>
          {currentOption.description}
        </p>
      )}
    </div>
  );
}
