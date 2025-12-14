'use client';

/**
 * FocalLengthSlider - Visual focal length slider with lens icon markers
 *
 * Horizontal slider with lens icons at standard focal lengths (14mm/35mm/50mm/85mm/200mm)
 * providing a tactile, photographer-familiar interface.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export type FocalLengthSliderVariant = 'dark' | 'light';

const variantStyles = {
  dark: {
    label: 'text-white/70',
    value: 'text-violet-400',
    track: 'bg-white/10',
    filled: 'from-violet-500 to-indigo-500',
    thumb: 'bg-white border-violet-500 shadow-violet-500/30',
    marker: 'bg-white/20',
    markerActive: 'bg-violet-500',
    markerLabel: 'text-white/40',
    markerLabelActive: 'text-violet-400',
    lensIcon: 'text-white/30',
    lensIconActive: 'text-violet-400',
  },
  light: {
    label: 'text-gray-700',
    value: 'text-blue-600',
    track: 'bg-gray-200',
    filled: 'from-blue-500 to-cyan-500',
    thumb: 'bg-white border-blue-500 shadow-blue-500/30',
    marker: 'bg-gray-300',
    markerActive: 'bg-blue-500',
    markerLabel: 'text-gray-400',
    markerLabelActive: 'text-blue-600',
    lensIcon: 'text-gray-300',
    lensIconActive: 'text-blue-500',
  },
};

// Standard focal length markers with lens icons
const FOCAL_LENGTH_MARKERS = [
  { value: 14, label: '14mm', type: 'ultra-wide' },
  { value: 35, label: '35mm', type: 'wide' },
  { value: 50, label: '50mm', type: 'standard' },
  { value: 85, label: '85mm', type: 'portrait' },
  { value: 200, label: '200mm', type: 'telephoto' },
];

// Simple lens icon SVG component
function LensIcon({
  size = 20,
  focalLength,
  className,
}: {
  size?: number;
  focalLength: number;
  className?: string;
}) {
  // Aperture size varies based on focal length (artistic representation)
  const apertureSize = focalLength <= 35 ? 0.6 : focalLength <= 85 ? 0.45 : 0.3;
  const apertureRadius = (size / 2) * apertureSize;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
    >
      {/* Outer lens ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={size / 2 - 1}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      {/* Inner aperture */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={apertureRadius}
        fill="currentColor"
        opacity={0.3}
      />
      {/* Aperture blades representation */}
      {focalLength >= 50 && (
        <>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <line
              key={angle}
              x1={size / 2}
              y1={size / 2}
              x2={size / 2 + Math.cos((angle * Math.PI) / 180) * (size / 2 - 3)}
              y2={size / 2 + Math.sin((angle * Math.PI) / 180) * (size / 2 - 3)}
              stroke="currentColor"
              strokeWidth={0.5}
              opacity={0.5}
            />
          ))}
        </>
      )}
    </svg>
  );
}

export interface FocalLengthSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  disabled?: boolean;
  className?: string;
  variant?: FocalLengthSliderVariant;
  'data-testid'?: string;
}

export function FocalLengthSlider({
  value,
  onChange,
  min = 14,
  max = 200,
  step = 1,
  label,
  disabled = false,
  className,
  variant = 'dark',
  'data-testid': testId,
}: FocalLengthSliderProps) {
  const styles = variantStyles[variant];
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = ((value - min) / (max - min)) * 100;

  // Get lens type based on focal length
  const getLensType = (fl: number): string => {
    if (fl <= 24) return 'Ultra-Wide';
    if (fl <= 40) return 'Wide';
    if (fl <= 60) return 'Standard';
    if (fl <= 100) return 'Portrait';
    return 'Telephoto';
  };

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

  const snapToMarker = useCallback(
    (clientX: number) => {
      if (!trackRef.current || disabled) return;

      const rect = trackRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percent = x / rect.width;
      const rawValue = min + percent * (max - min);

      // Check if we're close to a marker (within 10% of track width)
      const snapThreshold = (max - min) * 0.08;
      for (const marker of FOCAL_LENGTH_MARKERS) {
        if (Math.abs(rawValue - marker.value) < snapThreshold) {
          onChange(marker.value);
          return;
        }
      }

      updateValue(clientX);
    },
    [min, max, disabled, onChange, updateValue]
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (disabled) return;
    setIsDragging(true);
    snapToMarker(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (disabled) return;
    setIsDragging(true);
    snapToMarker(e.touches[0].clientX);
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
    <div className={cn('space-y-3', className)} data-testid={testId}>
      {/* Header with label and value */}
      <div className="flex items-center justify-between">
        {label && (
          <span className={cn('text-xs font-medium', styles.label)}>{label}</span>
        )}
        <div className="flex items-center gap-2">
          <span className={cn('text-xs font-mono font-semibold', styles.value)}>
            {value}mm
          </span>
          <span className={cn('text-[10px]', styles.markerLabel)}>
            {getLensType(value)}
          </span>
        </div>
      </div>

      {/* Main slider container */}
      <div className="relative pt-6 pb-2">
        {/* Lens markers above the track */}
        <div className="absolute top-0 left-0 right-0 flex justify-between px-0">
          {FOCAL_LENGTH_MARKERS.map((marker) => {
            const markerPercent = ((marker.value - min) / (max - min)) * 100;
            const isActive = Math.abs(value - marker.value) < 5;

            return (
              <button
                key={marker.value}
                type="button"
                onClick={() => !disabled && onChange(marker.value)}
                className={cn(
                  'absolute -translate-x-1/2 flex flex-col items-center gap-0.5',
                  'transition-all duration-200',
                  disabled && 'pointer-events-none'
                )}
                style={{ left: `${markerPercent}%` }}
                data-testid={testId ? `${testId}-marker-${marker.value}` : undefined}
              >
                <motion.div
                  animate={{
                    scale: isActive ? 1.2 : 1,
                    opacity: isActive ? 1 : 0.6,
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <LensIcon
                    size={isActive ? 22 : 18}
                    focalLength={marker.value}
                    className={cn(
                      'transition-colors duration-200',
                      isActive ? styles.lensIconActive : styles.lensIcon
                    )}
                  />
                </motion.div>
              </button>
            );
          })}
        </div>

        {/* Track */}
        <div
          ref={trackRef}
          className={cn(
            'relative h-2 rounded-full cursor-pointer',
            styles.track,
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          data-testid={testId ? `${testId}-track` : undefined}
        >
          {/* Filled track */}
          <motion.div
            className={cn(
              'absolute inset-y-0 left-0 rounded-full bg-gradient-to-r',
              styles.filled
            )}
            style={{ width: `${percentage}%` }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.1 }}
          />

          {/* Marker dots on track */}
          {FOCAL_LENGTH_MARKERS.map((marker) => {
            const markerPercent = ((marker.value - min) / (max - min)) * 100;
            const isActive = Math.abs(value - marker.value) < 5;
            const isPassed = value >= marker.value;

            return (
              <div
                key={`dot-${marker.value}`}
                className={cn(
                  'absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full',
                  'transition-all duration-200',
                  isPassed || isActive ? styles.markerActive : styles.marker
                )}
                style={{ left: `calc(${markerPercent}% - 3px)` }}
              />
            );
          })}

          {/* Thumb */}
          <motion.div
            className={cn(
              'absolute top-1/2 -translate-y-1/2 w-5 h-5',
              'rounded-full shadow-lg',
              'border-2',
              styles.thumb,
              isDragging && 'scale-110',
              'transition-transform duration-100'
            )}
            style={{ left: `calc(${percentage}% - 10px)` }}
            animate={{
              left: `calc(${percentage}% - 10px)`,
              scale: isDragging ? 1.2 : 1,
            }}
            transition={{ duration: 0.1 }}
          >
            {/* Inner lens aperture indicator */}
            <div className="absolute inset-1.5 rounded-full bg-gradient-to-br from-white/30 to-transparent" />
          </motion.div>
        </div>

        {/* Labels below track */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between px-0 mt-1">
          {FOCAL_LENGTH_MARKERS.map((marker) => {
            const markerPercent = ((marker.value - min) / (max - min)) * 100;
            const isActive = Math.abs(value - marker.value) < 5;

            return (
              <span
                key={`label-${marker.value}`}
                className={cn(
                  'absolute -translate-x-1/2 text-[9px] font-medium',
                  'transition-colors duration-200',
                  isActive ? styles.markerLabelActive : styles.markerLabel
                )}
                style={{ left: `${markerPercent}%`, top: '4px' }}
              >
                {marker.label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
