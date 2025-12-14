'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  type CompareState,
  type CompareViewMode,
  type CompareModeConfig,
  createCompareState,
  updateSplitPosition,
  toggleAutoPan,
  calculateAutoPanPosition,
  setCompareMode,
  setOverlayOpacity,
  toggleCompareLock,
  resetCompareState,
} from '../lib/canvasTransfer';

export interface UseCompareModeOptions {
  /** Initial configuration */
  config?: CompareModeConfig;
  /** Callback when split position changes */
  onPositionChange?: (position: number) => void;
  /** Callback when auto-pan state changes */
  onAutoPanChange?: (isActive: boolean) => void;
  /** Callback when mode changes */
  onModeChange?: (mode: CompareViewMode) => void;
  /** Whether keyboard shortcuts are enabled */
  keyboardEnabled?: boolean;
}

export interface UseCompareModeReturn {
  /** Current compare state */
  state: CompareState;
  /** Update split position */
  setPosition: (position: number) => void;
  /** Toggle auto-pan animation */
  togglePan: () => void;
  /** Start auto-pan animation */
  startPan: () => void;
  /** Stop auto-pan animation */
  stopPan: () => void;
  /** Change view mode */
  changeMode: (mode: CompareViewMode) => void;
  /** Set overlay opacity */
  setOpacity: (opacity: number) => void;
  /** Toggle lock state */
  toggleLocked: () => void;
  /** Reset to initial state */
  reset: () => void;
  /** Is currently animating */
  isAnimating: boolean;
}

export function useCompareMode(options: UseCompareModeOptions = {}): UseCompareModeReturn {
  const {
    config = {},
    onPositionChange,
    onAutoPanChange,
    onModeChange,
    keyboardEnabled = true,
  } = options;

  const [state, setState] = useState<CompareState>(() => createCompareState(config));
  const animationRef = useRef<number | null>(null);

  // Merge config with defaults
  const mergedConfig: Required<CompareModeConfig> = {
    initialPosition: config.initialPosition ?? 50,
    autoPanSpeed: config.autoPanSpeed ?? 0.5,
    animationDuration: config.animationDuration ?? 300,
    minPosition: config.minPosition ?? 5,
    maxPosition: config.maxPosition ?? 95,
  };

  // Update split position
  const setPosition = useCallback((position: number) => {
    setState((prev) => {
      const newState = updateSplitPosition(prev, position, mergedConfig);
      onPositionChange?.(newState.splitPosition);
      return newState;
    });
  }, [mergedConfig, onPositionChange]);

  // Toggle auto-pan
  const togglePan = useCallback(() => {
    setState((prev) => {
      const newState = toggleAutoPan(prev);
      onAutoPanChange?.(newState.isAutoPanning);
      return newState;
    });
  }, [onAutoPanChange]);

  // Start auto-pan
  const startPan = useCallback(() => {
    setState((prev) => {
      if (prev.isAutoPanning) return prev;
      const newState = toggleAutoPan(prev);
      onAutoPanChange?.(true);
      return newState;
    });
  }, [onAutoPanChange]);

  // Stop auto-pan
  const stopPan = useCallback(() => {
    setState((prev) => {
      if (!prev.isAutoPanning) return prev;
      const newState = toggleAutoPan(prev);
      onAutoPanChange?.(false);
      return newState;
    });
  }, [onAutoPanChange]);

  // Change view mode
  const changeMode = useCallback((mode: CompareViewMode) => {
    setState((prev) => {
      const newState = setCompareMode(prev, mode);
      onModeChange?.(mode);
      return newState;
    });
  }, [onModeChange]);

  // Set overlay opacity
  const setOpacity = useCallback((opacity: number) => {
    setState((prev) => setOverlayOpacity(prev, opacity));
  }, []);

  // Toggle lock
  const toggleLocked = useCallback(() => {
    setState((prev) => toggleCompareLock(prev));
  }, []);

  // Reset state
  const reset = useCallback(() => {
    setState(resetCompareState(config));
    onPositionChange?.(mergedConfig.initialPosition);
  }, [config, mergedConfig.initialPosition, onPositionChange]);

  // Auto-pan animation loop
  useEffect(() => {
    if (!state.isAutoPanning) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const animate = () => {
      setState((prev) => {
        if (!prev.isAutoPanning) return prev;
        const { position, direction } = calculateAutoPanPosition(prev, mergedConfig);
        return {
          ...prev,
          splitPosition: position,
          panDirection: direction,
        };
      });
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [state.isAutoPanning, mergedConfig]);

  // Keyboard shortcut for Space
  useEffect(() => {
    if (!keyboardEnabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.code === 'Space' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        togglePan();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keyboardEnabled, togglePan]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    state,
    setPosition,
    togglePan,
    startPan,
    stopPan,
    changeMode,
    setOpacity,
    toggleLocked,
    reset,
    isAnimating: state.isAutoPanning,
  };
}

export default useCompareMode;
