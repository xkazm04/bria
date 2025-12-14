'use client';

import { motion } from 'framer-motion';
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
  Layers,
  Undo2,
  Redo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useInfiniteCanvasStore } from '../lib/store';
import type { CanvasTool, ArtboardRole } from '../lib/types';

const TOOLS: Array<{
  id: CanvasTool;
  icon: React.ElementType;
  label: string;
  shortcut: string;
}> = [
  { id: 'select', icon: MousePointer2, label: 'Select', shortcut: 'V' },
  { id: 'pan', icon: Hand, label: 'Pan', shortcut: 'H' },
  { id: 'add-artboard', icon: Plus, label: 'Add Artboard', shortcut: 'A' },
  { id: 'connect', icon: Link2, label: 'Connect', shortcut: 'C' },
  { id: 'composite', icon: Wand2, label: 'AI Composite', shortcut: 'W' },
  { id: 'erase', icon: Eraser, label: 'Erase', shortcut: 'E' },
];

const QUICK_ADD_ROLES: Array<{
  role: ArtboardRole;
  icon: React.ElementType;
  label: string;
}> = [
  { role: 'character', icon: User, label: 'Character' },
  { role: 'background', icon: Mountain, label: 'Background' },
  { role: 'storyboard', icon: Film, label: 'Frame' },
];

export function CanvasToolbar() {
  const {
    tool,
    setTool,
    addArtboard,
    activeArtboardId,
    undoArtboard,
    redoArtboard,
    canUndoArtboard,
    canRedoArtboard,
    viewport,
  } = useInfiniteCanvasStore();

  const handleQuickAdd = (role: ArtboardRole) => {
    // Add artboard at center of current viewport
    addArtboard({
      position: {
        x: viewport.center.x - 256,
        y: viewport.center.y - 256,
      },
      role,
      label: `New ${role.charAt(0).toUpperCase() + role.slice(1)}`,
    });
  };

  return (
    <div
      className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
      data-testid="canvas-toolbar"
    >
      {/* Main Tools */}
      <div className="flex items-center bg-white rounded-xl shadow-lg border border-gray-200 p-1">
        {TOOLS.map((toolItem) => {
          const Icon = toolItem.icon;
          const isActive = tool === toolItem.id;

          return (
            <button
              key={toolItem.id}
              onClick={() => setTool(toolItem.id)}
              className={cn(
                'relative p-2.5 rounded-lg transition-all',
                'group hover:bg-gray-100',
                isActive && 'bg-blue-500 text-white hover:bg-blue-600'
              )}
              title={`${toolItem.label} (${toolItem.shortcut})`}
              data-testid={`tool-${toolItem.id}-btn`}
            >
              <Icon className={cn('w-5 h-5', !isActive && 'text-gray-600')} />

              {/* Tooltip */}
              <div
                className={cn(
                  'absolute top-full left-1/2 -translate-x-1/2 mt-2',
                  'px-2 py-1 bg-gray-900 text-white text-xs rounded',
                  'opacity-0 group-hover:opacity-100 transition-opacity',
                  'pointer-events-none whitespace-nowrap'
                )}
              >
                {toolItem.label}
                <span className="ml-1.5 text-gray-400">{toolItem.shortcut}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Separator */}
      <div className="w-px h-8 bg-gray-300" />

      {/* Quick Add */}
      <div className="flex items-center bg-white rounded-xl shadow-lg border border-gray-200 p-1">
        {QUICK_ADD_ROLES.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.role}
              onClick={() => handleQuickAdd(item.role)}
              className={cn(
                'relative p-2.5 rounded-lg transition-all',
                'group hover:bg-gray-100 text-gray-600'
              )}
              title={`Add ${item.label}`}
              data-testid={`quick-add-${item.role}-btn`}
            >
              <Icon className="w-5 h-5" />

              {/* Tooltip */}
              <div
                className={cn(
                  'absolute top-full left-1/2 -translate-x-1/2 mt-2',
                  'px-2 py-1 bg-gray-900 text-white text-xs rounded',
                  'opacity-0 group-hover:opacity-100 transition-opacity',
                  'pointer-events-none whitespace-nowrap'
                )}
              >
                Add {item.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* Separator */}
      <div className="w-px h-8 bg-gray-300" />

      {/* Undo/Redo for active artboard */}
      <div className="flex items-center bg-white rounded-xl shadow-lg border border-gray-200 p-1">
        <button
          onClick={() => activeArtboardId && undoArtboard(activeArtboardId)}
          disabled={!activeArtboardId || !canUndoArtboard(activeArtboardId)}
          className={cn(
            'p-2.5 rounded-lg transition-all',
            'hover:bg-gray-100 text-gray-600',
            'disabled:opacity-40 disabled:cursor-not-allowed'
          )}
          title="Undo (Ctrl+Z)"
          data-testid="artboard-undo-btn"
        >
          <Undo2 className="w-5 h-5" />
        </button>
        <button
          onClick={() => activeArtboardId && redoArtboard(activeArtboardId)}
          disabled={!activeArtboardId || !canRedoArtboard(activeArtboardId)}
          className={cn(
            'p-2.5 rounded-lg transition-all',
            'hover:bg-gray-100 text-gray-600',
            'disabled:opacity-40 disabled:cursor-not-allowed'
          )}
          title="Redo (Ctrl+Shift+Z)"
          data-testid="artboard-redo-btn"
        >
          <Redo2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
