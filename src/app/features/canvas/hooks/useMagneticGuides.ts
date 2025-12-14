'use client';

/**
 * Magnetic Guides Hook
 *
 * Manages snapping state, Shift key detection for strength toggle,
 * and provides the snap calculation during artboard dragging.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import type { Point, Artboard } from '../CanvasTypes';
import {
  calculateSnap,
  type SnapStrength,
  type Guide,
  type SpacingIndicator,
  type SnapResult,
  SNAP_THRESHOLDS,
} from '../lib/magneticGuides';

// ==================== Types ====================

export interface UseMagneticGuidesOptions {
  /** Whether snapping is enabled */
  enabled?: boolean;
  /** Default snap strength */
  defaultStrength?: SnapStrength;
  /** Include grid snapping */
  includeGrid?: boolean;
}

export interface MagneticGuidesState {
  /** Current snap strength */
  strength: SnapStrength;
  /** Active guides to display */
  guides: Guide[];
  /** Spacing indicators to display */
  spacingIndicators: SpacingIndicator[];
  /** Whether currently snapping */
  isSnapping: boolean;
  /** Axis being snapped */
  snapAxis: 'x' | 'y' | 'both' | null;
  /** Whether snapping is enabled */
  enabled: boolean;
}

export interface UseMagneticGuidesReturn extends MagneticGuidesState {
  /** Calculate snapped position for dragging artboard */
  calculateSnappedPosition: (
    draggingArtboard: Artboard,
    newPosition: Point,
    otherArtboards: Artboard[]
  ) => Point;
  /** Clear all guides (call when drag ends) */
  clearGuides: () => void;
  /** Toggle snapping on/off */
  toggleSnapping: () => void;
  /** Set snap strength manually */
  setStrength: (strength: SnapStrength) => void;
  /** Current threshold in pixels */
  threshold: number;
}

// ==================== Hook ====================

export function useMagneticGuides(
  options: UseMagneticGuidesOptions = {}
): UseMagneticGuidesReturn {
  const {
    enabled: initialEnabled = true,
    defaultStrength = 'medium',
    includeGrid = true,
  } = options;

  const [enabled, setEnabled] = useState(initialEnabled);
  const [strength, setStrength] = useState<SnapStrength>(defaultStrength);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [spacingIndicators, setSpacingIndicators] = useState<SpacingIndicator[]>([]);
  const [isSnapping, setIsSnapping] = useState(false);
  const [snapAxis, setSnapAxis] = useState<'x' | 'y' | 'both' | null>(null);

  // Track Shift key state for strength toggle
  const baseStrengthRef = useRef<SnapStrength>(defaultStrength);

  // Shift key listener for strength cycling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift' && !e.repeat) {
        // Cycle through strengths: light -> medium -> strong -> light
        setStrength((prev) => {
          const strengths: SnapStrength[] = ['light', 'medium', 'strong'];
          const currentIndex = strengths.indexOf(prev);
          const nextIndex = (currentIndex + 1) % strengths.length;
          return strengths[nextIndex];
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        // Return to base strength when Shift is released
        setStrength(baseStrengthRef.current);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Calculate snapped position
  const calculateSnappedPosition = useCallback(
    (
      draggingArtboard: Artboard,
      newPosition: Point,
      otherArtboards: Artboard[]
    ): Point => {
      if (!enabled) {
        setGuides([]);
        setSpacingIndicators([]);
        setIsSnapping(false);
        setSnapAxis(null);
        return newPosition;
      }

      const result: SnapResult = calculateSnap({
        draggingArtboard,
        newPosition,
        otherArtboards,
        strength,
        enabled,
        includeGrid,
      });

      setGuides(result.guides);
      setSpacingIndicators(result.spacingIndicators);
      setIsSnapping(result.isSnapped);
      setSnapAxis(result.snapAxis);

      return result.snappedPosition;
    },
    [enabled, strength, includeGrid]
  );

  // Clear all guides
  const clearGuides = useCallback(() => {
    setGuides([]);
    setSpacingIndicators([]);
    setIsSnapping(false);
    setSnapAxis(null);
  }, []);

  // Toggle snapping
  const toggleSnapping = useCallback(() => {
    setEnabled((prev) => !prev);
    if (enabled) {
      clearGuides();
    }
  }, [enabled, clearGuides]);

  // Manual strength setter
  const handleSetStrength = useCallback((newStrength: SnapStrength) => {
    setStrength(newStrength);
    baseStrengthRef.current = newStrength;
  }, []);

  return {
    strength,
    guides,
    spacingIndicators,
    isSnapping,
    snapAxis,
    enabled,
    calculateSnappedPosition,
    clearGuides,
    toggleSnapping,
    setStrength: handleSetStrength,
    threshold: SNAP_THRESHOLDS[strength],
  };
}

// ==================== Snap Feedback Hook ====================

/**
 * Hook for visual/haptic feedback when snapping occurs
 */
export function useSnapFeedback() {
  const lastSnapTimeRef = useRef<number>(0);
  const [isVibrating, setIsVibrating] = useState(false);

  const triggerFeedback = useCallback((isSnapped: boolean) => {
    if (!isSnapped) {
      setIsVibrating(false);
      return;
    }

    const now = Date.now();
    // Debounce feedback to prevent spamming
    if (now - lastSnapTimeRef.current < 100) {
      return;
    }
    lastSnapTimeRef.current = now;

    // Visual feedback
    setIsVibrating(true);
    setTimeout(() => setIsVibrating(false), 150);

    // Haptic feedback (if available)
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }
  }, []);

  return { isVibrating, triggerFeedback };
}
