'use client';

import { useMemo } from 'react';
import {
  Aperture,
  Focus,
  Contrast,
  Eraser,
  Blend,
  Maximize2,
  Wand2,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { TooltipWithShortcut } from '@/components/ui/TooltipWithShortcut';
import { getToolShortcut } from '../hooks/useKeyboardShortcuts';
import { ToolButton } from './ToolButton';
import { useOptionalUIDensity } from '../contexts/UIDensityContext';
import type { OperationState } from '../hooks/useToolOperationState';
import { borderColors, backgroundColors } from '@/lib/design/tokens';

// ==================== Types ====================

export type ToolId =
  | 'aperture'
  | 'focus'
  | 'contrast'
  | 'erase'
  | 'blend'
  | 'expand'
  | 'remove-bg'
  | 'enhance'
  | 'gen-fill';

interface Tool {
  id: ToolId;
  icon: LucideIcon;
  label: string;
  description: string;
}

interface ToolGroup {
  label: string;
  tools: Tool[];
}

// ==================== Tool Configuration ====================

const TOOL_GROUPS: ToolGroup[] = [
  {
    label: 'Camera',
    tools: [
      { id: 'aperture', icon: Aperture, label: 'Aperture', description: 'Create depth-of-field blur effect for professional look' },
      { id: 'focus', icon: Focus, label: 'Focus', description: 'Sharpen specific areas to draw attention' },
      { id: 'contrast', icon: Contrast, label: 'Contrast', description: 'Enhance image contrast and dynamic range' },
    ],
  },
  {
    label: 'Edit',
    tools: [
      { id: 'erase', icon: Eraser, label: 'Erase', description: 'Remove unwanted objects with AI inpainting' },
      { id: 'blend', icon: Blend, label: 'Blend', description: 'Seamlessly blend image regions together' },
      { id: 'expand', icon: Maximize2, label: 'Expand', description: 'Extend image boundaries with AI generation' },
    ],
  },
  {
    label: 'AI Operations',
    tools: [
      { id: 'remove-bg', icon: Wand2, label: 'Remove BG', description: 'Instantly remove background from image' },
      { id: 'enhance', icon: Sparkles, label: 'Enhance', description: 'Upscale and improve image quality with AI' },
      { id: 'gen-fill', icon: ImageIcon, label: 'Gen Fill', description: 'Fill selected area with AI-generated content' },
    ],
  },
];

// ==================== Props ====================

export interface AdaptiveToolbarProps {
  activeTool: string;
  onToolChange: (tool: ToolId) => void;
  disabled: boolean;
  /** Map of tool IDs to their current operation states for micro-interaction feedback */
  toolOperationStates?: Record<string, OperationState>;
  /** Override toolbar mode */
  mode?: 'full' | 'icon-only';
  /** Override orientation */
  orientation?: 'horizontal' | 'vertical';
  /** Additional class names */
  className?: string;
}

// ==================== Component ====================

export function AdaptiveToolbar({
  activeTool,
  onToolChange,
  disabled,
  toolOperationStates = {},
  mode: propMode,
  orientation: propOrientation,
  className,
}: AdaptiveToolbarProps) {
  // Get density context (optional)
  const density = useOptionalUIDensity();

  // Determine mode and orientation
  const mode = propMode ?? density?.toolbarMode ?? 'full';
  const orientation = propOrientation ?? density?.orientation ?? 'horizontal';

  // Get spacing from density system
  const spacing = density?.spacing ?? {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
    xl: 'gap-6',
    padding: { xs: 'p-1.5', sm: 'p-2', md: 'p-3', lg: 'p-4' },
  };

  const typography = density?.typography ?? {
    xs: 'text-[10px]',
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
    icon: { xs: 'w-4 h-4', sm: 'w-5 h-5', md: 'w-6 h-6' },
  };

  // Determine layout classes based on orientation and mode
  const layoutClasses = useMemo(() => {
    if (orientation === 'vertical') {
      return {
        container: 'flex-col py-4 px-2 border-l h-full',
        groups: 'flex-col',
        divider: cn('h-px w-8 my-2', backgroundColors.subtle),
      };
    }
    return {
      container: 'items-center justify-center px-4 py-3 border-t',
      groups: 'items-center',
      divider: cn('w-px h-8 mx-2', backgroundColors.subtle),
    };
  }, [orientation]);

  const buttonSize = mode === 'icon-only' ? 'sm' : 'md';

  return (
    <nav
      className={cn(
        'flex',
        layoutClasses.container,
        spacing.sm,
        backgroundColors.surface,
        borderColors.primary,
        className
      )}
      data-testid="adaptive-toolbar"
      role="toolbar"
      aria-label="Editing tools"
    >
      {TOOL_GROUPS.map((group, groupIdx) => (
        <div
          key={group.label}
          className={cn('flex', layoutClasses.groups)}
          role="group"
          aria-label={`${group.label} tools`}
        >
          {groupIdx > 0 && (
            <div className={layoutClasses.divider} aria-hidden="true" />
          )}
          <div className={cn('flex', orientation === 'vertical' ? 'flex-col' : '', spacing.xs)}>
            {group.tools.map((tool) => {
              const shortcut = getToolShortcut(tool.id);
              const operationState = toolOperationStates[tool.id] || 'idle';

              return (
                <TooltipWithShortcut
                  key={tool.id}
                  label={tool.label}
                  shortcut={shortcut?.display}
                  side={orientation === 'vertical' ? 'right' : 'top'}
                  delay={300}
                >
                  <ToolButton
                    toolId={tool.id}
                    icon={tool.icon}
                    label={mode === 'icon-only' ? '' : tool.label}
                    isActive={activeTool === tool.id}
                    operationState={operationState}
                    disabled={disabled}
                    onClick={() => onToolChange(tool.id)}
                    ariaKeyshortcuts={shortcut?.ariaLabel}
                    title={tool.description}
                    size={buttonSize}
                  />
                </TooltipWithShortcut>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
