'use client';

import { useState, useCallback, useEffect, useSyncExternalStore, useRef } from 'react';

const STORAGE_KEY = 'bria-sidebar-collapse-state';

export interface SidebarCollapseState {
  left: boolean;
  right: boolean;
}

export interface UseSidebarCollapseReturn {
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  toggleLeft: () => void;
  toggleRight: () => void;
  toggleBoth: () => void;
  setLeftCollapsed: (collapsed: boolean) => void;
  setRightCollapsed: (collapsed: boolean) => void;
}

// Default state - cached to avoid infinite loops
const DEFAULT_STATE: SidebarCollapseState = { left: false, right: false };

// Cached snapshot for client-side
let cachedSnapshot: SidebarCollapseState | null = null;

// Get initial state from localStorage (with caching to avoid infinite loops)
function getStoredState(): SidebarCollapseState {
  if (typeof window === 'undefined') {
    return DEFAULT_STATE;
  }
  
  // Return cached value if available
  if (cachedSnapshot !== null) {
    return cachedSnapshot;
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      cachedSnapshot = {
        left: parsed.left ?? false,
        right: parsed.right ?? false,
      };
      return cachedSnapshot;
    }
  } catch {
    // Ignore parse errors
  }
  
  cachedSnapshot = DEFAULT_STATE;
  return cachedSnapshot;
}

// Server snapshot - always returns the same reference
function getServerSnapshot(): SidebarCollapseState {
  return DEFAULT_STATE;
}

// Subscribe to storage changes (for cross-tab sync)
function subscribeToStorage(callback: () => void) {
  const handleStorage = () => {
    // Invalidate cache on storage change
    cachedSnapshot = null;
    callback();
  };
  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}

/**
 * Hook to manage sidebar collapse state with localStorage persistence
 * and keyboard shortcut support (Cmd/Ctrl + B to toggle both)
 */
export function useSidebarCollapse(
  options?: { enableKeyboardShortcut?: boolean }
): UseSidebarCollapseReturn {
  const { enableKeyboardShortcut = true } = options || {};

  // Use useSyncExternalStore to safely get initial state from localStorage
  const storedState = useSyncExternalStore(
    subscribeToStorage,
    getStoredState,
    getServerSnapshot
  );

  const [leftCollapsed, setLeftCollapsedState] = useState(storedState.left);
  const [rightCollapsed, setRightCollapsedState] = useState(storedState.right);
  const [isInitialized, setIsInitialized] = useState(false);

  // Sync with stored state on mount (client-side only)
  useEffect(() => {
    const stored = getStoredState();
    if (stored.left !== leftCollapsed) {
      setLeftCollapsedState(stored.left);
    }
    if (stored.right !== rightCollapsed) {
      setRightCollapsedState(stored.right);
    }
    setIsInitialized(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save state to localStorage when it changes
  useEffect(() => {
    if (!isInitialized) return;

    try {
      const state: SidebarCollapseState = {
        left: leftCollapsed,
        right: rightCollapsed,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [leftCollapsed, rightCollapsed, isInitialized]);

  const toggleLeft = useCallback(() => {
    setLeftCollapsedState((prev) => !prev);
  }, []);

  const toggleRight = useCallback(() => {
    setRightCollapsedState((prev) => !prev);
  }, []);

  const toggleBoth = useCallback(() => {
    // If either is expanded, collapse both. If both collapsed, expand both.
    const shouldCollapse = !leftCollapsed || !rightCollapsed;
    setLeftCollapsedState(shouldCollapse);
    setRightCollapsedState(shouldCollapse);
  }, [leftCollapsed, rightCollapsed]);

  const setLeftCollapsed = useCallback((collapsed: boolean) => {
    setLeftCollapsedState(collapsed);
  }, []);

  const setRightCollapsed = useCallback((collapsed: boolean) => {
    setRightCollapsedState(collapsed);
  }, []);

  // Keyboard shortcut: Cmd/Ctrl + B to toggle both sidebars
  useEffect(() => {
    if (!enableKeyboardShortcut) return;

    const handleKeyDown = (e: KeyboardEvent) => {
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

      // Cmd/Ctrl + B to toggle both sidebars
      if (cmdOrCtrl && e.key === 'b') {
        e.preventDefault();
        toggleBoth();
      }

      // Cmd/Ctrl + [ to toggle left sidebar
      if (cmdOrCtrl && e.key === '[') {
        e.preventDefault();
        toggleLeft();
      }

      // Cmd/Ctrl + ] to toggle right sidebar
      if (cmdOrCtrl && e.key === ']') {
        e.preventDefault();
        toggleRight();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcut, toggleBoth, toggleLeft, toggleRight]);

  return {
    leftCollapsed,
    rightCollapsed,
    toggleLeft,
    toggleRight,
    toggleBoth,
    setLeftCollapsed,
    setRightCollapsed,
  };
}
