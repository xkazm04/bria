'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FocusModeState } from '../hooks/useFocusMode';

interface FocusModeOverlayProps {
  /** Focus mode state from useFocusMode hook */
  focusState: FocusModeState;
  /** Callback to exit focus mode */
  onExit: () => void;
  /** Whether to show the exit hint */
  showExitHint?: boolean;
}

/**
 * FocusModeOverlay Component
 *
 * Renders visual effects for focus mode:
 * - Subtle exit hint in corner
 * - Keyboard shortcut reminder
 *
 * Note: The breathing animation and glow are applied via CSS classes
 * on the canvas container, not rendered here.
 */
export function FocusModeOverlay({
  focusState,
  onExit,
  showExitHint = true,
}: FocusModeOverlayProps) {
  const { isActive, isToolbarVisible } = focusState;

  if (!isActive) return null;

  return (
    <AnimatePresence>
      {/* Exit Hint - Shows when toolbar is hidden */}
      {showExitHint && !isToolbarVisible && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 0.6, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="fixed top-4 right-4 z-50 pointer-events-none"
          data-testid="focus-mode-exit-hint"
        >
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-900/80 text-white text-xs rounded-lg backdrop-blur-sm">
            <Eye className="w-3.5 h-3.5" />
            <span>Press <kbd className="px-1.5 py-0.5 bg-white/20 rounded text-[10px] font-mono">F11</kbd> or <kbd className="px-1.5 py-0.5 bg-white/20 rounded text-[10px] font-mono">ESC</kbd> to exit</span>
          </div>
        </motion.div>
      )}

      {/* Focus Mode Active Indicator - Shows when toolbar is visible */}
      {isToolbarVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          onClick={onExit}
          className={cn(
            'fixed top-4 right-4 z-50',
            'flex items-center gap-2 px-3 py-2',
            'bg-violet-500/90 text-white text-xs rounded-lg',
            'hover:bg-violet-600 transition-colors cursor-pointer',
            'shadow-lg shadow-violet-500/30'
          )}
          data-testid="focus-mode-active-indicator"
        >
          <EyeOff className="w-3.5 h-3.5" />
          <span>Exit Focus Mode</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/**
 * Get CSS classes for breathing animation on canvas
 * Call this with the breathing phase (0-1) to get transform value
 */
export function getBreathingTransform(phase: number): string {
  // Scale from 1.0 to 1.002 based on phase
  const scale = 1 + phase * 0.002;
  return `scale(${scale})`;
}

/**
 * Get CSS classes for focus mode canvas wrapper
 */
export function getFocusModeCanvasClasses(
  isActive: boolean,
  glowColor: string,
  breathingPhase: number
): {
  wrapperClasses: string;
  style: React.CSSProperties;
} {
  if (!isActive) {
    return {
      wrapperClasses: '',
      style: {},
    };
  }

  const scale = 1 + breathingPhase * 0.002;

  return {
    wrapperClasses: cn(
      'transition-shadow duration-500',
      'shadow-2xl',
      glowColor
    ),
    style: {
      transform: `scale(${scale})`,
      transition: 'transform 100ms ease-out',
    },
  };
}

/**
 * Get CSS classes for toolbar dimming in focus mode
 */
export function getFocusModeToolbarClasses(
  isActive: boolean,
  isToolbarVisible: boolean
): string {
  if (!isActive) return '';

  return cn(
    'transition-opacity duration-300',
    isToolbarVisible ? 'opacity-100' : 'opacity-20 hover:opacity-100'
  );
}

/**
 * Get CSS classes for sidebar dimming in focus mode
 */
export function getFocusModeSidebarClasses(
  isActive: boolean,
  isToolbarVisible: boolean
): string {
  if (!isActive) return '';

  return cn(
    'transition-opacity duration-300',
    isToolbarVisible ? 'opacity-100' : 'opacity-20 hover:opacity-100'
  );
}

export default FocusModeOverlay;
