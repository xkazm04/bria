'use client';

/**
 * Canvas Toolbar Component
 */

import { memo } from 'react';
import {
  MousePointer2,
  Hand,
  Plus,
  Link2,
  Wand2,
  Eraser,
  User,
  Mountain,
  Film,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CanvasTool, ArtboardRole } from './CanvasTypes';
import { TOOL_SHORTCUTS } from './CanvasTypes';

interface CanvasToolbarProps {
  tool: CanvasTool;
  onToolChange: (tool: CanvasTool) => void;
  onQuickAdd: (role: ArtboardRole) => void;
}

const TOOLS: Array<{
  id: CanvasTool;
  icon: React.ElementType;
  label: string;
}> = [
  { id: 'select', icon: MousePointer2, label: 'Select' },
  { id: 'pan', icon: Hand, label: 'Pan' },
  { id: 'add-artboard', icon: Plus, label: 'Add Artboard' },
  { id: 'connect', icon: Link2, label: 'Connect' },
  { id: 'composite', icon: Wand2, label: 'AI Composite' },
  { id: 'erase', icon: Eraser, label: 'Erase' },
];

const QUICK_ADD: Array<{
  role: ArtboardRole;
  icon: React.ElementType;
  label: string;
}> = [
  { role: 'character', icon: User, label: 'Character' },
  { role: 'background', icon: Mountain, label: 'Background' },
  { role: 'storyboard', icon: Film, label: 'Frame' },
];

export const CanvasToolbar = memo(function CanvasToolbar({
  tool,
  onToolChange,
  onQuickAdd,
}: CanvasToolbarProps) {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
      {/* Main Tools */}
      <div className="flex items-center bg-white rounded-xl shadow-lg border border-gray-200 p-1">
        {TOOLS.map((t) => {
          const Icon = t.icon;
          const isActive = tool === t.id;
          const shortcut = TOOL_SHORTCUTS[t.id];

          return (
            <button
              key={t.id}
              onClick={() => onToolChange(t.id)}
              className={cn(
                'relative p-2.5 rounded-lg transition-all group',
                'hover:bg-gray-100',
                isActive && 'bg-blue-500 text-white hover:bg-blue-600'
              )}
              title={`${t.label} (${shortcut})`}
            >
              <Icon className={cn('w-5 h-5', !isActive && 'text-gray-600')} />
              <div className={cn(
                'absolute top-full left-1/2 -translate-x-1/2 mt-2',
                'px-2 py-1 bg-gray-900 text-white text-xs rounded',
                'opacity-0 group-hover:opacity-100 transition-opacity',
                'pointer-events-none whitespace-nowrap z-30'
              )}>
                {t.label}
                <span className="ml-1.5 text-gray-400">{shortcut}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="w-px h-8 bg-gray-300" />

      {/* Quick Add */}
      <div className="flex items-center bg-white rounded-xl shadow-lg border border-gray-200 p-1">
        {QUICK_ADD.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.role}
              onClick={() => onQuickAdd(item.role)}
              className={cn(
                'relative p-2.5 rounded-lg transition-all group',
                'hover:bg-gray-100 text-gray-600'
              )}
              title={`Add ${item.label}`}
            >
              <Icon className="w-5 h-5" />
              <div className={cn(
                'absolute top-full left-1/2 -translate-x-1/2 mt-2',
                'px-2 py-1 bg-gray-900 text-white text-xs rounded',
                'opacity-0 group-hover:opacity-100 transition-opacity',
                'pointer-events-none whitespace-nowrap z-30'
              )}>
                Add {item.label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
});
