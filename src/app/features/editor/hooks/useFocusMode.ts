'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { ToolId } from '../components/BottomToolbar';

/**
 * Tool category types for ambient glow color mapping
 */
export type ToolCategory = 'camera' | 'edit' | 'ai' | 'none';

/**
 * Focus mode configuration and state
 */
export interface FocusModeState {
  /** Whether focus mode is active */
  isActive: boolean;
  /** Whether toolbar should be visible (based on mouse idle) */
  isToolbarVisible: boolean;
  /** Current breathing animation phase (0-1) */
  breathingPhase: number;
  /** Current glow color based on active tool category */
  glowColor: string;
  /** Time remaining until auto-exit (ms) */
  idleTime: number;
}

export interface UseFocusModeOptions {
  /** Enable focus mode feature */
  enabled?: boolean;
  /** Idle timeout to hide toolbar (ms) - default 3000 */
  idleTimeoutMs?: number;
  /** Breathing animation cycle duration (ms) - default 4000 */
  breathingCycleMs?: number;
  /** Callback when focus mode is entered */
  onEnter?: () => void;
  /** Callback when focus mode is exited */
  onExit?: () => void;
}

export interface UseFocusModeReturn {
  /** Current focus mode state */
  state: FocusModeState;
  /** Toggle focus mode on/off */
  toggle: () => void;
  /** Enter focus mode */
  enter: () => void;
  /** Exit focus mode */
  exit: () => void;
  /** Reset idle timer (call on mouse movement) */
  resetIdleTimer: () => void;
  /** Update active tool for glow color */
  setActiveTool: (toolId: ToolId | '') => void;
  /** Report tool action (triggers auto-exit) */
  reportToolAction: () => void;
}

/**
 * Map tool IDs to their categories for ambient glow coloring
 */
function getToolCategory(toolId: ToolId | ''): ToolCategory {
  if (!toolId) return 'none';

  const cameraTools: ToolId[] = ['aperture', 'focus', 'contrast'];
  const editTools: ToolId[] = ['erase', 'blend', 'expand'];
  const aiTools: ToolId[] = ['remove-bg', 'enhance', 'gen-fill'];

  if (cameraTools.includes(toolId)) return 'camera';
  if (editTools.includes(toolId)) return 'edit';
  if (aiTools.includes(toolId)) return 'ai';

  return 'none';
}

/**
 * Get glow color class based on tool category
 * Returns tailwind classes for the glow effect
 */
function getCategoryGlowColor(category: ToolCategory): string {
  switch (category) {
    case 'camera':
      return 'shadow-blue-500/30'; // Blue for camera tools
    case 'edit':
      return 'shadow-green-500/30'; // Green for edit tools
    case 'ai':
      return 'shadow-violet-500/30'; // Violet for AI tools
    case 'none':
    default:
      return 'shadow-gray-500/20'; // Subtle gray when no tool active
  }
}

/**
 * Custom hook for Focus Mode with breathing UI animations
 *
 * Features:
 * - Dims non-essential UI elements
 * - Subtle breathing animation on canvas (scale 1.0 → 1.002 over 4s)
 * - Auto-hide toolbar after 3s idle, restore on mouse movement
 * - Ambient glow based on active tool category
 * - Toggle via F11 or button
 * - Auto-exit on tool action
 */
export function useFocusMode(options: UseFocusModeOptions = {}): UseFocusModeReturn {
  const {
    enabled = true,
    idleTimeoutMs = 3000,
    breathingCycleMs = 4000,
    onEnter,
    onExit,
  } = options;

  const [isActive, setIsActive] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);
  const [breathingPhase, setBreathingPhase] = useState(0);
  const [activeTool, setActiveToolState] = useState<ToolId | ''>('');
  const [idleTime, setIdleTime] = useState(0);

  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const breathingAnimationRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  // Calculate glow color based on active tool
  const toolCategory = getToolCategory(activeTool);
  const glowColor = getCategoryGlowColor(toolCategory);

  // Reset idle timer (show toolbar, restart countdown)
  const resetIdleTimer = useCallback(() => {
    if (!isActive) return;

    lastActivityRef.current = Date.now();
    setIsToolbarVisible(true);
    setIdleTime(0);

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }

    idleTimerRef.current = setTimeout(() => {
      setIsToolbarVisible(false);
    }, idleTimeoutMs);
  }, [isActive, idleTimeoutMs]);

  // Enter focus mode
  const enter = useCallback(() => {
    if (!enabled) return;

    setIsActive(true);
    setIsToolbarVisible(true);
    setIdleTime(0);
    lastActivityRef.current = Date.now();
    onEnter?.();

    // Start idle timer
    idleTimerRef.current = setTimeout(() => {
      setIsToolbarVisible(false);
    }, idleTimeoutMs);
  }, [enabled, idleTimeoutMs, onEnter]);

  // Exit focus mode
  const exit = useCallback(() => {
    setIsActive(false);
    setIsToolbarVisible(true);
    setBreathingPhase(0);
    setIdleTime(0);
    onExit?.();

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (breathingAnimationRef.current) {
      cancelAnimationFrame(breathingAnimationRef.current);
      breathingAnimationRef.current = null;
    }
  }, [onExit]);

  // Toggle focus mode
  const toggle = useCallback(() => {
    if (isActive) {
      exit();
    } else {
      enter();
    }
  }, [isActive, enter, exit]);

  // Set active tool
  const setActiveTool = useCallback((toolId: ToolId | '') => {
    setActiveToolState(toolId);
  }, []);

  // Report tool action (auto-exit)
  const reportToolAction = useCallback(() => {
    if (isActive) {
      exit();
    }
  }, [isActive, exit]);

  // Breathing animation effect
  useEffect(() => {
    if (!isActive) return;

    let startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      // Use sine wave for smooth breathing (0 to 1 range)
      // 4-second cycle: phase goes from 0 to 1 over 4000ms
      const phase = (Math.sin((elapsed / breathingCycleMs) * Math.PI * 2) + 1) / 2;
      setBreathingPhase(phase);

      breathingAnimationRef.current = requestAnimationFrame(animate);
    };

    breathingAnimationRef.current = requestAnimationFrame(animate);

    return () => {
      if (breathingAnimationRef.current) {
        cancelAnimationFrame(breathingAnimationRef.current);
      }
    };
  }, [isActive, breathingCycleMs]);

  // F11 keyboard shortcut
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger when typing in inputs
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.key === 'F11') {
        e.preventDefault();
        toggle();
      }

      // Escape to exit focus mode
      if (e.key === 'Escape' && isActive) {
        e.preventDefault();
        exit();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, toggle, isActive, exit]);

  // Mouse movement tracking for idle detection
  useEffect(() => {
    if (!isActive) return;

    const handleMouseMove = () => {
      resetIdleTimer();
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isActive, resetIdleTimer]);

  // Idle time tracking
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      setIdleTime(elapsed);
    }, 100);

    return () => clearInterval(interval);
  }, [isActive]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      if (breathingAnimationRef.current) {
        cancelAnimationFrame(breathingAnimationRef.current);
      }
    };
  }, []);

  const state: FocusModeState = {
    isActive,
    isToolbarVisible,
    breathingPhase,
    glowColor,
    idleTime,
  };

  return {
    state,
    toggle,
    enter,
    exit,
    resetIdleTimer,
    setActiveTool,
    reportToolAction,
  };
}

export default useFocusMode;
