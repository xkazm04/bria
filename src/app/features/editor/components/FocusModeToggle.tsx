'use client';

import { Focus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { focusRing, textColors } from '@/lib/design/tokens';
import { TooltipWithShortcut } from '@/components/ui/TooltipWithShortcut';

interface FocusModeToggleProps {
  /** Whether focus mode is currently active */
  isActive: boolean;
  /** Callback to toggle focus mode */
  onToggle: () => void;
  /** Optional additional class names */
  className?: string;
}

/**
 * FocusModeToggle Component
 *
 * A button to toggle Focus Mode on/off.
 * Shows keyboard shortcut (F11) in tooltip.
 * Visual feedback when focus mode is active.
 */
export function FocusModeToggle({
  isActive,
  onToggle,
  className,
}: FocusModeToggleProps) {
  return (
    <TooltipWithShortcut
      label={isActive ? 'Exit Focus Mode' : 'Focus Mode'}
      shortcut="F11"
      side="bottom"
      delay={300}
    >
      <button
        onClick={onToggle}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm transition-all',
          focusRing.default,
          'focus-visible:ring-offset-white',
          isActive
            ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg shadow-violet-500/30'
            : 'bg-gradient-to-r from-violet-500/10 to-purple-500/10 text-violet-700 hover:from-violet-500/20 hover:to-purple-500/20',
          className
        )}
        data-testid="focus-mode-toggle-btn"
        aria-pressed={isActive}
        aria-label={isActive ? 'Exit Focus Mode' : 'Enter Focus Mode'}
      >
        <Focus className="w-4 h-4" />
        <span className="hidden sm:inline">Focus</span>
      </button>
    </TooltipWithShortcut>
  );
}

export default FocusModeToggle;
