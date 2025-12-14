'use client';

import { motion } from 'framer-motion';
import { Monitor, Smartphone, Maximize2, ToggleLeft, ToggleRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOptionalUIDensity } from '../contexts/UIDensityContext';
import type { DensityLevel, ToolbarMode } from '../hooks/useUIDensity';
import {
  borderColors,
  backgroundColors,
  textColors,
  semanticColors,
  focusRing,
} from '@/lib/design/tokens';

// ==================== Types ====================

interface DensityOption {
  value: DensityLevel;
  label: string;
  description: string;
  icon: typeof Monitor;
}

interface ToolbarModeOption {
  value: ToolbarMode;
  label: string;
}

// ==================== Configuration ====================

const DENSITY_OPTIONS: DensityOption[] = [
  {
    value: 'compact',
    label: 'Compact',
    description: 'Maximum canvas space, minimal UI',
    icon: Smartphone,
  },
  {
    value: 'comfortable',
    label: 'Comfortable',
    description: 'Balanced for most screens',
    icon: Monitor,
  },
  {
    value: 'spacious',
    label: 'Spacious',
    description: 'Larger controls for ultrawides',
    icon: Maximize2,
  },
];

const TOOLBAR_MODE_OPTIONS: ToolbarModeOption[] = [
  { value: 'full', label: 'Labels + Icons' },
  { value: 'icon-only', label: 'Icons Only' },
];

// ==================== Props ====================

export interface DensitySettingsProps {
  /** Additional class names */
  className?: string;
}

// ==================== Component ====================

export function DensitySettings({ className }: DensitySettingsProps) {
  const density = useOptionalUIDensity();

  if (!density) {
    return null;
  }

  const {
    densityLevel,
    setDensityLevel,
    toolbarMode,
    setToolbarMode,
    autoAdjust,
    setAutoAdjust,
    viewport,
  } = density;

  return (
    <div className={cn('space-y-4', className)} data-testid="density-settings">
      {/* Viewport Info */}
      <div className={cn('p-3 rounded-lg', backgroundColors.surfaceMuted)}>
        <div className={cn('text-xs font-medium mb-1', textColors.tertiary)}>
          Current Viewport
        </div>
        <div className={cn('text-sm', textColors.primary)}>
          {viewport.width} × {viewport.height}px
          {viewport.isUltrawide && <span className="ml-2 text-blue-500">(Ultrawide)</span>}
          {viewport.isVertical && <span className="ml-2 text-purple-500">(Vertical)</span>}
          {viewport.isCompact && <span className="ml-2 text-orange-500">(Compact)</span>}
        </div>
      </div>

      {/* Auto-Adjust Toggle */}
      <div className={cn('flex items-center justify-between p-3 rounded-lg border', borderColors.secondary)}>
        <div>
          <div className={cn('text-sm font-medium', textColors.primary)}>Auto-adjust</div>
          <div className={cn('text-xs', textColors.muted)}>
            Automatically adapt to viewport size
          </div>
        </div>
        <button
          onClick={() => setAutoAdjust(!autoAdjust)}
          className={cn('transition-colors', focusRing.default)}
          aria-pressed={autoAdjust}
          data-testid="auto-adjust-toggle"
        >
          {autoAdjust ? (
            <ToggleRight className="w-8 h-8 text-blue-500" />
          ) : (
            <ToggleLeft className="w-8 h-8 text-gray-400" />
          )}
        </button>
      </div>

      {/* Density Level Selector */}
      <div>
        <div className={cn('text-xs font-medium mb-2', textColors.tertiary)}>
          UI Density
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DENSITY_OPTIONS.map((option) => {
            const isSelected = densityLevel === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setDensityLevel(option.value)}
                className={cn(
                  'flex flex-col items-center p-3 rounded-lg border transition-all',
                  focusRing.default,
                  isSelected
                    ? cn(semanticColors.active.border, semanticColors.active.bg)
                    : cn(borderColors.secondary, semanticColors.hover.bg, semanticColors.hover.border)
                )}
                aria-pressed={isSelected}
                data-testid={`density-option-${option.value}`}
              >
                <option.icon
                  className={cn(
                    'w-5 h-5 mb-1',
                    isSelected ? semanticColors.active.text : textColors.muted
                  )}
                />
                <span
                  className={cn(
                    'text-xs font-medium',
                    isSelected ? semanticColors.active.text : textColors.secondary
                  )}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar Mode Selector */}
      <div>
        <div className={cn('text-xs font-medium mb-2', textColors.tertiary)}>
          Toolbar Mode
        </div>
        <div className="flex gap-2">
          {TOOLBAR_MODE_OPTIONS.map((option) => {
            const isSelected = toolbarMode === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setToolbarMode(option.value)}
                className={cn(
                  'flex-1 py-2 px-3 rounded-lg border text-xs font-medium transition-all',
                  focusRing.default,
                  isSelected
                    ? cn(semanticColors.active.border, semanticColors.active.bg, semanticColors.active.text)
                    : cn(borderColors.secondary, textColors.secondary, semanticColors.hover.bg)
                )}
                aria-pressed={isSelected}
                data-testid={`toolbar-mode-${option.value}`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview */}
      <div className={cn('p-3 rounded-lg border', borderColors.tertiary)}>
        <div className={cn('text-xs font-medium mb-2', textColors.tertiary)}>
          Preview
        </div>
        <motion.div
          layout
          className={cn(
            'flex items-center gap-2 p-2 rounded',
            backgroundColors.surfaceMuted
          )}
        >
          <div
            className={cn(
              'rounded bg-blue-500',
              densityLevel === 'compact' ? 'w-6 h-6' :
              densityLevel === 'spacious' ? 'w-10 h-10' : 'w-8 h-8'
            )}
          />
          <div className="flex-1">
            <div
              className={cn(
                'h-2 rounded bg-gray-300 mb-1',
                densityLevel === 'compact' ? 'w-16' :
                densityLevel === 'spacious' ? 'w-24' : 'w-20'
              )}
            />
            <div
              className={cn(
                'h-1.5 rounded bg-gray-200',
                densityLevel === 'compact' ? 'w-12' :
                densityLevel === 'spacious' ? 'w-20' : 'w-16'
              )}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
