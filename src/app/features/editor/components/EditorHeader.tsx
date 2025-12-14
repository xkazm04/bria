'use client';

import Link from 'next/link';
import { Sparkles, Undo2, Redo2, Settings, Wand2, Layers, Workflow } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CanvasLayout } from '@/components/editor/ResponsiveCanvas';
import {
  borderColors,
  backgroundColors,
  textColors,
  featureGradients,
  focusRing,
  shadows,
} from '@/lib/design/tokens';
import { FocusModeToggle } from './FocusModeToggle';

interface EditorHeaderProps {
  layout: CanvasLayout;
  onLayoutChange: (layout: CanvasLayout) => void;
  activeCanvas: 'A' | 'B';
  onActiveCanvasChange: (canvas: 'A' | 'B') => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onAIMagicClick?: () => void;
  isAIMagicOpen?: boolean;
  onPipelineClick?: () => void;
  isPipelineOpen?: boolean;
  pipelineStepCount?: number;
  /** Focus mode state */
  isFocusModeActive?: boolean;
  /** Callback to toggle focus mode */
  onFocusModeToggle?: () => void;
}

export function EditorHeader({
  layout,
  onLayoutChange,
  activeCanvas,
  onActiveCanvasChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onAIMagicClick,
  isAIMagicOpen,
  onPipelineClick,
  isPipelineOpen,
  pipelineStepCount = 0,
  isFocusModeActive,
  onFocusModeToggle,
}: EditorHeaderProps) {
  return (
    <header className={cn('h-14 flex items-center justify-between px-4 border-b', backgroundColors.surface, borderColors.primary)}>
      <div className="flex items-center gap-4">
        {/* Logo */}
        <Link
          href="/"
          className={cn('flex items-center gap-2 group rounded-lg', focusRing.default, 'focus-visible:ring-offset-white')}
          data-testid="header-logo-link"
        >
          <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center bg-gradient-to-br', featureGradients.primary, shadows.logoGlow)}>
            <Sparkles className={cn('w-4 h-4', textColors.inverted)} />
          </div>
          <span className={cn('font-semibold', textColors.primary)}>Bria Studio</span>
        </Link>

        <div className={cn('h-6 w-px', backgroundColors.subtle)} />

        {/* Layout Toggle */}
        <div className={cn('flex items-center gap-1 p-1 rounded-lg', backgroundColors.subtle)} role="group" aria-label="Layout selection">
          <button
            onClick={() => onLayoutChange('single-a')}
            className={cn(
              'px-3 py-1 text-xs font-medium rounded transition-all',
              focusRing.default,
              'focus-visible:ring-offset-gray-100',
              layout === 'single-a'
                ? cn(backgroundColors.surface, textColors.primary, shadows.card)
                : cn(textColors.muted, 'hover:text-gray-700')
            )}
            data-testid="layout-source-btn"
            aria-pressed={layout === 'single-a'}
          >
            Source
          </button>
          <button
            onClick={() => onLayoutChange('dual')}
            className={cn(
              'px-3 py-1 text-xs font-medium rounded transition-all',
              focusRing.default,
              'focus-visible:ring-offset-gray-100',
              layout === 'dual'
                ? cn(backgroundColors.surface, textColors.primary, shadows.card)
                : cn(textColors.muted, 'hover:text-gray-700')
            )}
            data-testid="layout-compare-btn"
            aria-pressed={layout === 'dual'}
          >
            Compare
          </button>
          <button
            onClick={() => onLayoutChange('single-b')}
            className={cn(
              'px-3 py-1 text-xs font-medium rounded transition-all',
              focusRing.default,
              'focus-visible:ring-offset-gray-100',
              layout === 'single-b'
                ? cn(backgroundColors.surface, textColors.primary, shadows.card)
                : cn(textColors.muted, 'hover:text-gray-700')
            )}
            data-testid="layout-result-btn"
            aria-pressed={layout === 'single-b'}
          >
            Result
          </button>
        </div>
      </div>

      {/* Center - Canvas Tabs */}
      <div className={cn('flex items-center gap-1 p-1 rounded-lg', backgroundColors.subtle)} role="tablist" aria-label="Canvas selection">
        <button
          onClick={() => onActiveCanvasChange('A')}
          className={cn(
            'px-4 py-1.5 text-sm font-medium rounded transition-all',
            focusRing.default,
            'focus-visible:ring-offset-gray-100',
            activeCanvas === 'A'
              ? cn(backgroundColors.surface, 'text-blue-600', shadows.card)
              : cn(textColors.muted, 'hover:text-gray-700')
          )}
          data-testid="canvas-a-tab"
          role="tab"
          aria-selected={activeCanvas === 'A'}
        >
          Canvas A
        </button>
        <button
          onClick={() => onActiveCanvasChange('B')}
          className={cn(
            'px-4 py-1.5 text-sm font-medium rounded transition-all',
            focusRing.default,
            'focus-visible:ring-offset-gray-100',
            activeCanvas === 'B'
              ? cn(backgroundColors.surface, 'text-blue-600', shadows.card)
              : cn(textColors.muted, 'hover:text-gray-700')
          )}
          data-testid="canvas-b-tab"
          role="tab"
          aria-selected={activeCanvas === 'B'}
        >
          Canvas B
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {/* Infinite Canvas Link */}
        <Link
          href="/editor/canvas"
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm transition-all',
            focusRing.default,
            'focus-visible:ring-offset-white',
            'bg-gradient-to-r from-blue-500/10 to-cyan-500/10 text-blue-700 hover:from-blue-500/20 hover:to-cyan-500/20'
          )}
          data-testid="infinite-canvas-link"
        >
          <Layers className="w-4 h-4" />
          <span>Infinite Canvas</span>
          <span className={cn('px-1.5 py-0.5 text-[10px] bg-gradient-to-r rounded-full', featureGradients.variations, textColors.inverted)}>
            NEW
          </span>
        </Link>

        {/* Pipeline Button */}
        {onPipelineClick && (
          <button
            onClick={onPipelineClick}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm transition-all',
              focusRing.default,
              'focus-visible:ring-offset-white',
              isPipelineOpen
                ? cn('bg-gradient-to-r from-cyan-500 to-blue-500', textColors.inverted, 'shadow-lg')
                : 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 text-cyan-700 hover:from-cyan-500/20 hover:to-blue-500/20'
            )}
            data-testid="pipeline-btn"
            aria-pressed={isPipelineOpen}
          >
            <Workflow className="w-4 h-4" />
            <span>Pipeline</span>
            {pipelineStepCount > 0 && (
              <span className={cn(
                'ml-1 px-1.5 py-0.5 text-[10px] rounded-full min-w-[20px] text-center',
                isPipelineOpen
                  ? 'bg-white/20 text-white'
                  : 'bg-cyan-500 text-white'
              )}>
                {pipelineStepCount}
              </span>
            )}
          </button>
        )}

        {/* AI Magic Button */}
        {onAIMagicClick && (
          <button
            onClick={onAIMagicClick}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg font-medium text-sm transition-all',
              focusRing.default,
              'focus-visible:ring-offset-white',
              isAIMagicOpen
                ? cn('bg-gradient-to-r', featureGradients.sceneDirector, textColors.inverted, 'shadow-lg')
                : 'bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-violet-700 hover:from-violet-500/20 hover:to-fuchsia-500/20'
            )}
            data-testid="ai-magic-btn"
            aria-pressed={isAIMagicOpen}
          >
            <Wand2 className="w-4 h-4" />
            <span>AI Magic</span>
          </button>
        )}

        {/* Focus Mode Toggle */}
        {onFocusModeToggle && (
          <FocusModeToggle
            isActive={isFocusModeActive ?? false}
            onToggle={onFocusModeToggle}
          />
        )}

        <div className={cn('flex items-center gap-1 p-1 rounded-lg', backgroundColors.subtle)} role="group" aria-label="History controls">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={cn(
              'p-1.5 rounded transition-all',
              textColors.muted,
              'hover:text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed',
              focusRing.default,
              'focus-visible:ring-offset-gray-100'
            )}
            data-testid="undo-btn"
            aria-label="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={cn(
              'p-1.5 rounded transition-all',
              textColors.muted,
              'hover:text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed',
              focusRing.default,
              'focus-visible:ring-offset-gray-100'
            )}
            data-testid="redo-btn"
            aria-label="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
        <button
          className={cn(
            'p-2 rounded-lg transition-colors',
            textColors.muted,
            'hover:text-gray-700',
            'hover:bg-gray-100',
            focusRing.default,
            'focus-visible:ring-offset-white'
          )}
          data-testid="settings-btn"
          aria-label="Settings"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
