'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  X,
  ChevronRight,
  Aperture,
  Focus,
  Contrast,
  Eraser,
  Blend,
  Maximize2,
  Wand2,
  Image as ImageIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ToolId } from './BottomToolbar';
import type { OperationRecommendation } from '../lib/recommendations';
import { getCategoryInfo } from '../lib/recommendations';

// ==================== Types ====================

export interface NextStepsToastProps {
  /** Recommendations to display */
  recommendations: OperationRecommendation[];
  /** Callback when user clicks a recommendation */
  onApply: (toolId: ToolId) => void;
  /** Callback when toast is dismissed */
  onDismiss: () => void;
  /** Whether the toast is visible */
  isVisible: boolean;
  /** Auto-dismiss timeout in ms (0 to disable) */
  autoDismissMs?: number;
  /** Position of the toast */
  position?: 'bottom-right' | 'bottom-center' | 'top-right';
  /** Title to display */
  title?: string;
}

// ==================== Tool Icons Map ====================

const TOOL_ICONS: Record<ToolId, LucideIcon> = {
  aperture: Aperture,
  focus: Focus,
  contrast: Contrast,
  erase: Eraser,
  blend: Blend,
  expand: Maximize2,
  'remove-bg': Wand2,
  enhance: Sparkles,
  'gen-fill': ImageIcon,
};

// ==================== Category Colors ====================

const CATEGORY_COLORS = {
  workflow: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-400',
    hover: 'hover:bg-blue-500/20 hover:border-blue-500/50',
    iconBg: 'bg-blue-500/20',
  },
  enhancement: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    text: 'text-green-400',
    hover: 'hover:bg-green-500/20 hover:border-green-500/50',
    iconBg: 'bg-green-500/20',
  },
  creative: {
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/30',
    text: 'text-violet-400',
    hover: 'hover:bg-violet-500/20 hover:border-violet-500/50',
    iconBg: 'bg-violet-500/20',
  },
};

// ==================== Position Styles ====================

const POSITION_STYLES = {
  'bottom-right': 'bottom-4 right-4',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
  'top-right': 'top-4 right-4',
};

// ==================== Component ====================

export function NextStepsToast({
  recommendations,
  onApply,
  onDismiss,
  isVisible,
  autoDismissMs = 8000,
  position = 'bottom-right',
  title = 'Next Steps',
}: NextStepsToastProps) {
  const [timeLeft, setTimeLeft] = useState(autoDismissMs);
  const [isPaused, setIsPaused] = useState(false);

  // Auto-dismiss timer
  useEffect(() => {
    if (!isVisible || autoDismissMs === 0 || isPaused) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 100;
        if (next <= 0) {
          onDismiss();
          return autoDismissMs;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isVisible, autoDismissMs, isPaused, onDismiss]);

  // Reset timer when visibility changes
  useEffect(() => {
    if (isVisible) {
      setTimeLeft(autoDismissMs);
    }
  }, [isVisible, autoDismissMs]);

  const handleMouseEnter = useCallback(() => setIsPaused(true), []);
  const handleMouseLeave = useCallback(() => setIsPaused(false), []);

  const handleApply = useCallback(
    (toolId: ToolId) => {
      onApply(toolId);
      onDismiss();
    },
    [onApply, onDismiss]
  );

  const progress = autoDismissMs > 0 ? (timeLeft / autoDismissMs) * 100 : 100;

  if (recommendations.length === 0) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={cn(
            'fixed z-50 w-80 max-w-[calc(100vw-2rem)]',
            POSITION_STYLES[position]
          )}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          role="alert"
          aria-live="polite"
          data-testid="next-steps-toast"
        >
          {/* Glass container */}
          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gray-900/95 backdrop-blur-xl shadow-2xl">
            {/* Progress bar */}
            {autoDismissMs > 0 && (
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/5">
                <motion.div
                  className="h-full bg-gradient-to-r from-violet-500 to-indigo-500"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.1, ease: 'linear' }}
                />
              </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/20 to-indigo-500/20">
                  <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                </div>
                <span className="text-sm font-medium text-white/90">{title}</span>
              </div>
              <button
                onClick={onDismiss}
                className="flex h-6 w-6 items-center justify-center rounded-lg text-white/40 hover:bg-white/10 hover:text-white/70 transition-colors"
                aria-label="Dismiss suggestions"
                data-testid="next-steps-dismiss-btn"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Recommendations */}
            <div className="px-3 pb-3 space-y-1.5" data-testid="next-steps-recommendations">
              {recommendations.map((rec, index) => {
                const Icon = TOOL_ICONS[rec.toolId];
                const colors = CATEGORY_COLORS[rec.category];
                const categoryInfo = getCategoryInfo(rec.category);

                return (
                  <motion.button
                    key={rec.toolId}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleApply(rec.toolId)}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-lg border p-2.5',
                      'transition-all duration-200',
                      colors.bg,
                      colors.border,
                      colors.hover
                    )}
                    data-testid={`next-step-${rec.toolId}-btn`}
                  >
                    {/* Icon */}
                    <div
                      className={cn(
                        'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg',
                        colors.iconBg
                      )}
                    >
                      <Icon className={cn('h-4 w-4', colors.text)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white truncate">
                          {rec.label}
                        </span>
                        <span
                          className={cn(
                            'flex-shrink-0 text-[10px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded',
                            colors.text,
                            colors.bg
                          )}
                        >
                          {categoryInfo.label}
                        </span>
                      </div>
                      <p className="text-xs text-white/50 truncate">{rec.reason}</p>
                    </div>

                    {/* Arrow */}
                    <ChevronRight
                      className={cn(
                        'h-4 w-4 flex-shrink-0 text-white/30 transition-transform',
                        'group-hover:translate-x-0.5 group-hover:text-white/50'
                      )}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Footer hint */}
            <div className="border-t border-white/5 px-4 py-2">
              <p className="text-[10px] text-white/30 text-center">
                Click to apply • Hover to pause timer
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default NextStepsToast;
