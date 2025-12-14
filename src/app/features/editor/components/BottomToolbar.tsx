'use client';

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

export interface BottomToolbarProps {
  activeTool: string;
  onToolChange: (tool: ToolId) => void;
  disabled: boolean;
  /** Map of tool IDs to their current operation states for micro-interaction feedback */
  toolOperationStates?: Record<string, OperationState>;
}

export function BottomToolbar({
  activeTool,
  onToolChange,
  disabled,
  toolOperationStates = {},
}: BottomToolbarProps) {
  // Get density context (optional - works without provider too)
  const density = useOptionalUIDensity();

  // Determine toolbar mode and orientation from density context
  const toolbarMode = density?.toolbarMode ?? 'full';
  const orientation = density?.orientation ?? 'horizontal';

  // Get spacing from density system
  const spacing = density?.spacing ?? {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
    xl: 'gap-6',
    padding: { xs: 'p-1.5', sm: 'p-2', md: 'p-3', lg: 'p-4' },
  };

  // Determine button size based on toolbar mode
  const buttonSize = toolbarMode === 'icon-only' ? 'sm' : 'md';

  // Layout classes based on orientation
  const isVertical = orientation === 'vertical';
  const containerClass = isVertical
    ? 'flex-col py-4 px-2 border-l h-full'
    : cn('items-center justify-center border-t', spacing.padding.sm);
  const dividerClass = isVertical
    ? cn('h-px w-8 my-2', backgroundColors.subtle)
    : cn('w-px h-8 mx-2', backgroundColors.subtle);

  return (
    <nav
      className={cn('flex', containerClass, spacing.sm, backgroundColors.surface, borderColors.primary)}
      data-testid="bottom-toolbar"
      role="toolbar"
      aria-label="Editing tools"
    >
      {TOOL_GROUPS.map((group, groupIdx) => (
        <div key={group.label} className={cn('flex', isVertical ? 'flex-col' : 'items-center')} role="group" aria-label={`${group.label} tools`}>
          {groupIdx > 0 && <div className={dividerClass} aria-hidden="true" />}
          <div className={cn('flex', isVertical ? 'flex-col' : 'items-center', spacing.xs)}>
            {group.tools.map((tool) => {
              const shortcut = getToolShortcut(tool.id);
              const operationState = toolOperationStates[tool.id] || 'idle';

              return (
                <TooltipWithShortcut
                  key={tool.id}
                  label={tool.label}
                  shortcut={shortcut?.display}
                  side={isVertical ? 'right' : 'top'}
                  delay={300}
                >
                  <ToolButton
                    toolId={tool.id}
                    icon={tool.icon}
                    label={toolbarMode === 'icon-only' ? '' : tool.label}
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
