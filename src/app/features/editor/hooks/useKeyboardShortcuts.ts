'use client';

import { useEffect, useCallback } from 'react';
import type { CanvasLayout } from '@/components/editor/ResponsiveCanvas';

type ToolId =
  | 'aperture'
  | 'focus'
  | 'contrast'
  | 'erase'
  | 'blend'
  | 'expand'
  | 'remove-bg'
  | 'enhance'
  | 'gen-fill';

interface KeyboardShortcutsOptions {
  onUndo: () => void;
  onRedo: () => void;
  onLayoutChange: (layout: CanvasLayout) => void;
  onActiveCanvasChange: (canvas: 'A' | 'B') => void;
  onSwapCanvases?: () => void;
  onExport?: () => void;
  onDelete?: () => void;
  onToolChange?: (toolId: ToolId) => void;
  enabled?: boolean;
}

// Map of key codes to tool IDs for tool shortcuts
const KEY_TO_TOOL: Record<string, ToolId> = {
  'q': 'aperture',
  'w': 'focus',
  'c': 'contrast',
  'e': 'erase',
  'd': 'blend',
  'x': 'expand',
  'r': 'remove-bg',
  'n': 'enhance',
  'g': 'gen-fill',
};

export function useKeyboardShortcuts({
  onUndo,
  onRedo,
  onLayoutChange,
  onActiveCanvasChange,
  onSwapCanvases,
  onExport,
  onDelete,
  onToolChange,
  enabled = true,
}: KeyboardShortcutsOptions) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!enabled) return;

    // Don't trigger shortcuts when typing in inputs
    const target = e.target as HTMLElement;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable
    ) {
      return;
    }

    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

    // Undo: Ctrl/Cmd + Z
    if (cmdOrCtrl && e.key === 'z' && !e.shiftKey) {
      e.preventDefault();
      onUndo();
      return;
    }

    // Redo: Ctrl/Cmd + Shift + Z or Ctrl/Cmd + Y
    if ((cmdOrCtrl && e.key === 'z' && e.shiftKey) || (cmdOrCtrl && e.key === 'y')) {
      e.preventDefault();
      onRedo();
      return;
    }

    // Layout shortcuts (number keys without modifiers)
    if (!cmdOrCtrl && !e.altKey && !e.shiftKey) {
      switch (e.key) {
        case '1':
          e.preventDefault();
          onLayoutChange('single-a');
          break;
        case '2':
          e.preventDefault();
          onLayoutChange('dual');
          break;
        case '3':
          e.preventDefault();
          onLayoutChange('single-b');
          break;
        case 'a':
        case 'A':
          e.preventDefault();
          onActiveCanvasChange('A');
          break;
        case 'b':
        case 'B':
          e.preventDefault();
          onActiveCanvasChange('B');
          break;
      }
    }

    // Swap canvases: Ctrl/Cmd + Shift + S
    if (cmdOrCtrl && e.shiftKey && e.key === 's' && onSwapCanvases) {
      e.preventDefault();
      onSwapCanvases();
      return;
    }

    // Export: Ctrl/Cmd + E
    if (cmdOrCtrl && e.key === 'e' && onExport) {
      e.preventDefault();
      onExport();
      return;
    }

    // Delete: Delete or Backspace
    if ((e.key === 'Delete' || e.key === 'Backspace') && onDelete) {
      e.preventDefault();
      onDelete();
      return;
    }

    // Tool shortcuts (single keys without modifiers)
    if (!cmdOrCtrl && !e.altKey && !e.shiftKey && onToolChange) {
      const toolId = KEY_TO_TOOL[e.key.toLowerCase()];
      if (toolId) {
        e.preventDefault();
        onToolChange(toolId);
        return;
      }
    }
  }, [
    enabled,
    onUndo,
    onRedo,
    onLayoutChange,
    onActiveCanvasChange,
    onSwapCanvases,
    onExport,
    onDelete,
    onToolChange,
  ]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

// Tool IDs for type safety
export type ToolShortcutId =
  | 'aperture'
  | 'focus'
  | 'contrast'
  | 'erase'
  | 'blend'
  | 'expand'
  | 'remove-bg'
  | 'enhance'
  | 'gen-fill';

// Keyboard shortcut display helper
export const KEYBOARD_SHORTCUTS = [
  { keys: ['Ctrl', 'Z'], action: 'Undo', mac: ['⌘', 'Z'] },
  { keys: ['Ctrl', 'Y'], action: 'Redo', mac: ['⌘', 'Y'] },
  { keys: ['1'], action: 'View Source (Canvas A)' },
  { keys: ['2'], action: 'View Compare (Dual)' },
  { keys: ['3'], action: 'View Result (Canvas B)' },
  { keys: ['A'], action: 'Select Canvas A' },
  { keys: ['B'], action: 'Select Canvas B' },
  { keys: ['Ctrl', 'Shift', 'S'], action: 'Swap Canvases', mac: ['⌘', 'Shift', 'S'] },
  { keys: ['Ctrl', 'E'], action: 'Export', mac: ['⌘', 'E'] },
  { keys: ['Del'], action: 'Clear Canvas' },
  { keys: ['Ctrl', 'B'], action: 'Toggle Both Sidebars', mac: ['⌘', 'B'] },
  { keys: ['Ctrl', '['], action: 'Toggle Left Sidebar', mac: ['⌘', '['] },
  { keys: ['Ctrl', ']'], action: 'Toggle Right Sidebar', mac: ['⌘', ']'] },
  { keys: ['Space'], action: 'Toggle Compare Auto-pan' },
];

// Tool-specific keyboard shortcuts mapped to tool IDs
export const TOOL_SHORTCUTS: Record<ToolShortcutId, { key: string; display: string; ariaLabel: string }> = {
  'aperture': { key: 'q', display: 'Q', ariaLabel: 'q' },
  'focus': { key: 'w', display: 'W', ariaLabel: 'w' },
  'contrast': { key: 'c', display: 'C', ariaLabel: 'c' },
  'erase': { key: 'e', display: 'E', ariaLabel: 'e' },
  'blend': { key: 'd', display: 'D', ariaLabel: 'd' },
  'expand': { key: 'x', display: 'X', ariaLabel: 'x' },
  'remove-bg': { key: 'r', display: 'R', ariaLabel: 'r' },
  'enhance': { key: 'n', display: 'N', ariaLabel: 'n' },
  'gen-fill': { key: 'g', display: 'G', ariaLabel: 'g' },
};

// Helper to get shortcut info for a tool
export function getToolShortcut(toolId: string): { key: string; display: string; ariaLabel: string } | null {
  return TOOL_SHORTCUTS[toolId as ToolShortcutId] ?? null;
}
