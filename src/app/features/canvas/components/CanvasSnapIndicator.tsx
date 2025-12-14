'use client';

/**
 * Canvas Snap Indicator Component
 *
 * Shows the current snapping state and strength in a small pill indicator.
 * Displays visual feedback when snapping occurs.
 */

import { memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Magnet, Grid3X3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SnapStrength } from '../lib/magneticGuides';

interface CanvasSnapIndicatorProps {
  enabled: boolean;
  strength: SnapStrength;
  isSnapping: boolean;
  threshold: number;
  onToggle?: () => void;
  onStrengthChange?: (strength: SnapStrength) => void;
}

const STRENGTH_CONFIG: Record<
  SnapStrength,
  { label: string; color: string; bgColor: string; bars: number }
> = {
  light: {
    label: 'Light',
    color: 'text-green-600',
    bgColor: 'bg-green-100',
    bars: 1,
  },
  medium: {
    label: 'Medium',
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    bars: 2,
  },
  strong: {
    label: 'Strong',
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    bars: 3,
  },
};

export const CanvasSnapIndicator = memo(function CanvasSnapIndicator({
  enabled,
  strength,
  isSnapping,
  threshold,
  onToggle,
  onStrengthChange,
}: CanvasSnapIndicatorProps) {
  const config = STRENGTH_CONFIG[strength];
  const strengths: SnapStrength[] = ['light', 'medium', 'strong'];

  const cycleStrength = () => {
    if (!onStrengthChange) return;
    const currentIndex = strengths.indexOf(strength);
    const nextIndex = (currentIndex + 1) % strengths.length;
    onStrengthChange(strengths[nextIndex]);
  };

  return (
    <div
      className="absolute bottom-4 left-4 z-50 flex items-center gap-2"
      data-testid="canvas-snap-indicator"
    >
      {/* Main indicator pill */}
      <motion.button
        onClick={onToggle}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-full',
          'bg-white/90 backdrop-blur-sm shadow-lg border',
          'transition-colors duration-200',
          enabled
            ? 'border-gray-200 hover:border-gray-300'
            : 'border-gray-100 opacity-60 hover:opacity-80'
        )}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        data-testid="snap-toggle-btn"
      >
        <Magnet
          className={cn(
            'w-4 h-4 transition-colors',
            enabled ? config.color : 'text-gray-400'
          )}
        />
        <span
          className={cn(
            'text-xs font-medium',
            enabled ? 'text-gray-700' : 'text-gray-400'
          )}
        >
          Snap {enabled ? 'On' : 'Off'}
        </span>
      </motion.button>

      {/* Strength selector (only shown when enabled) */}
      <AnimatePresence>
        {enabled && (
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            onClick={cycleStrength}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-full',
              'bg-white/90 backdrop-blur-sm shadow-lg border border-gray-200',
              'hover:border-gray-300 transition-all duration-200'
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            data-testid="snap-strength-btn"
          >
            {/* Strength bars */}
            <div className="flex items-end gap-0.5 h-3">
              {[1, 2, 3].map((bar) => (
                <motion.div
                  key={bar}
                  className={cn(
                    'w-1 rounded-full transition-colors',
                    bar <= config.bars ? config.bgColor : 'bg-gray-200'
                  )}
                  style={{ height: `${bar * 4}px` }}
                  animate={
                    bar <= config.bars && isSnapping
                      ? { scale: [1, 1.2, 1] }
                      : {}
                  }
                  transition={{ duration: 0.2 }}
                />
              ))}
            </div>

            <span className={cn('text-xs font-medium', config.color)}>
              {config.label}
            </span>

            <span className="text-[10px] text-gray-400">{threshold}px</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Snapping feedback indicator */}
      <AnimatePresence>
        {isSnapping && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-full',
              'bg-pink-500 text-white shadow-lg'
            )}
            data-testid="snap-active-indicator"
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">Snapped</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard hint */}
      <AnimatePresence>
        {enabled && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-[10px] text-gray-400 ml-1"
          >
            Hold{' '}
            <kbd className="px-1 py-0.5 bg-gray-100 rounded text-gray-500 font-mono">
              Shift
            </kbd>{' '}
            to cycle
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
