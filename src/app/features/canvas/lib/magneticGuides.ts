/**
 * Magnetic Alignment Guides System
 *
 * Provides snap detection and guide calculations for artboard positioning.
 * Features:
 * - Edge alignment (left, right, top, bottom)
 * - Center alignment (horizontal, vertical)
 * - Grid snap points (8px, 16px, 32px)
 * - Dynamic snapping strength (light, medium, strong)
 * - Spacing indicators between artboards
 */

import type { Point, Size, Artboard } from '../CanvasTypes';

// ==================== Types ====================

export type SnapStrength = 'light' | 'medium' | 'strong';

export type GuideType =
  | 'edge-left'
  | 'edge-right'
  | 'edge-top'
  | 'edge-bottom'
  | 'center-horizontal'
  | 'center-vertical'
  | 'grid';

export interface Guide {
  type: GuideType;
  position: number; // x for vertical guides, y for horizontal
  orientation: 'horizontal' | 'vertical';
  sourceArtboardId?: string;
  targetArtboardId?: string;
  isSnapping: boolean;
}

export interface SpacingIndicator {
  id: string;
  fromArtboardId: string;
  toArtboardId: string;
  distance: number;
  orientation: 'horizontal' | 'vertical';
  startPoint: Point;
  endPoint: Point;
}

export interface SnapResult {
  snappedPosition: Point;
  guides: Guide[];
  spacingIndicators: SpacingIndicator[];
  isSnapped: boolean;
  snapAxis: 'x' | 'y' | 'both' | null;
}

export interface ArtboardBounds {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
}

// ==================== Constants ====================

/** Snap threshold in pixels based on strength */
export const SNAP_THRESHOLDS: Record<SnapStrength, number> = {
  light: 4,
  medium: 8,
  strong: 16,
};

/** Grid snap points */
export const GRID_SNAP_POINTS = [8, 16, 32] as const;

/** Guide colors */
export const GUIDE_COLOR = '#EC4899'; // Pink (matching design)
export const SPACING_COLOR = '#3B82F6'; // Blue for spacing indicators

// ==================== Helpers ====================

/**
 * Calculate bounds for an artboard
 */
export function getArtboardBounds(artboard: Artboard): ArtboardBounds {
  const { x, y } = artboard.transform.position;
  const { width, height } = artboard.size;

  return {
    id: artboard.id,
    left: x,
    right: x + width,
    top: y,
    bottom: y + height,
    centerX: x + width / 2,
    centerY: y + height / 2,
    width,
    height,
  };
}

/**
 * Get bounds for a position and size (for dragging artboard preview)
 */
export function getBoundsForPosition(position: Point, size: Size): Omit<ArtboardBounds, 'id'> {
  return {
    left: position.x,
    right: position.x + size.width,
    top: position.y,
    bottom: position.y + size.height,
    centerX: position.x + size.width / 2,
    centerY: position.y + size.height / 2,
    width: size.width,
    height: size.height,
  };
}

/**
 * Check if a value is within snap threshold of a target
 */
function isWithinThreshold(value: number, target: number, threshold: number): boolean {
  return Math.abs(value - target) <= threshold;
}

/**
 * Snap a value to the nearest grid point
 */
function snapToGrid(value: number, gridSize: number): number {
  return Math.round(value / gridSize) * gridSize;
}

/**
 * Get the nearest grid snap if within threshold
 */
function getNearestGridSnap(value: number, threshold: number): number | null {
  for (const gridSize of GRID_SNAP_POINTS) {
    const snapped = snapToGrid(value, gridSize);
    if (Math.abs(value - snapped) <= threshold) {
      return snapped;
    }
  }
  return null;
}

// ==================== Main Snap Detection ====================

export interface SnapOptions {
  /** Artboard being dragged */
  draggingArtboard: Artboard;
  /** New proposed position */
  newPosition: Point;
  /** All other artboards (excluding dragging one) */
  otherArtboards: Artboard[];
  /** Snapping strength */
  strength: SnapStrength;
  /** Whether snapping is enabled */
  enabled?: boolean;
  /** Include grid snapping */
  includeGrid?: boolean;
}

/**
 * Calculate snapped position and guides for an artboard being dragged
 */
export function calculateSnap(options: SnapOptions): SnapResult {
  const {
    draggingArtboard,
    newPosition,
    otherArtboards,
    strength,
    enabled = true,
    includeGrid = true,
  } = options;

  if (!enabled || otherArtboards.length === 0) {
    return {
      snappedPosition: newPosition,
      guides: [],
      spacingIndicators: [],
      isSnapped: false,
      snapAxis: null,
    };
  }

  const threshold = SNAP_THRESHOLDS[strength];
  const draggingBounds = getBoundsForPosition(newPosition, draggingArtboard.size);
  const otherBoundsList = otherArtboards.map(getArtboardBounds);

  const guides: Guide[] = [];
  const spacingIndicators: SpacingIndicator[] = [];

  let snappedX = newPosition.x;
  let snappedY = newPosition.y;
  let snappedOnX = false;
  let snappedOnY = false;

  // Check alignment with each other artboard
  for (const otherBounds of otherBoundsList) {
    // ===== Vertical alignment (affects X position) =====

    // Left edge to left edge
    if (!snappedOnX && isWithinThreshold(draggingBounds.left, otherBounds.left, threshold)) {
      snappedX = otherBounds.left;
      snappedOnX = true;
      guides.push({
        type: 'edge-left',
        position: otherBounds.left,
        orientation: 'vertical',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Right edge to right edge
    if (!snappedOnX && isWithinThreshold(draggingBounds.right, otherBounds.right, threshold)) {
      snappedX = otherBounds.right - draggingArtboard.size.width;
      snappedOnX = true;
      guides.push({
        type: 'edge-right',
        position: otherBounds.right,
        orientation: 'vertical',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Left edge to right edge (for spacing)
    if (!snappedOnX && isWithinThreshold(draggingBounds.left, otherBounds.right, threshold)) {
      snappedX = otherBounds.right;
      snappedOnX = true;
      guides.push({
        type: 'edge-left',
        position: otherBounds.right,
        orientation: 'vertical',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Right edge to left edge (for spacing)
    if (!snappedOnX && isWithinThreshold(draggingBounds.right, otherBounds.left, threshold)) {
      snappedX = otherBounds.left - draggingArtboard.size.width;
      snappedOnX = true;
      guides.push({
        type: 'edge-right',
        position: otherBounds.left,
        orientation: 'vertical',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Center horizontal alignment
    if (!snappedOnX && isWithinThreshold(draggingBounds.centerX, otherBounds.centerX, threshold)) {
      snappedX = otherBounds.centerX - draggingArtboard.size.width / 2;
      snappedOnX = true;
      guides.push({
        type: 'center-horizontal',
        position: otherBounds.centerX,
        orientation: 'vertical',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // ===== Horizontal alignment (affects Y position) =====

    // Top edge to top edge
    if (!snappedOnY && isWithinThreshold(draggingBounds.top, otherBounds.top, threshold)) {
      snappedY = otherBounds.top;
      snappedOnY = true;
      guides.push({
        type: 'edge-top',
        position: otherBounds.top,
        orientation: 'horizontal',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Bottom edge to bottom edge
    if (!snappedOnY && isWithinThreshold(draggingBounds.bottom, otherBounds.bottom, threshold)) {
      snappedY = otherBounds.bottom - draggingArtboard.size.height;
      snappedOnY = true;
      guides.push({
        type: 'edge-bottom',
        position: otherBounds.bottom,
        orientation: 'horizontal',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Top edge to bottom edge (for spacing)
    if (!snappedOnY && isWithinThreshold(draggingBounds.top, otherBounds.bottom, threshold)) {
      snappedY = otherBounds.bottom;
      snappedOnY = true;
      guides.push({
        type: 'edge-top',
        position: otherBounds.bottom,
        orientation: 'horizontal',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Bottom edge to top edge (for spacing)
    if (!snappedOnY && isWithinThreshold(draggingBounds.bottom, otherBounds.top, threshold)) {
      snappedY = otherBounds.top - draggingArtboard.size.height;
      snappedOnY = true;
      guides.push({
        type: 'edge-bottom',
        position: otherBounds.top,
        orientation: 'horizontal',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }

    // Center vertical alignment
    if (!snappedOnY && isWithinThreshold(draggingBounds.centerY, otherBounds.centerY, threshold)) {
      snappedY = otherBounds.centerY - draggingArtboard.size.height / 2;
      snappedOnY = true;
      guides.push({
        type: 'center-vertical',
        position: otherBounds.centerY,
        orientation: 'horizontal',
        sourceArtboardId: draggingArtboard.id,
        targetArtboardId: otherBounds.id,
        isSnapping: true,
      });
    }
  }

  // Grid snapping (if not already snapped to artboard)
  if (includeGrid) {
    if (!snappedOnX) {
      const gridSnapX = getNearestGridSnap(newPosition.x, threshold);
      if (gridSnapX !== null) {
        snappedX = gridSnapX;
        snappedOnX = true;
        guides.push({
          type: 'grid',
          position: gridSnapX,
          orientation: 'vertical',
          isSnapping: true,
        });
      }
    }

    if (!snappedOnY) {
      const gridSnapY = getNearestGridSnap(newPosition.y, threshold);
      if (gridSnapY !== null) {
        snappedY = gridSnapY;
        snappedOnY = true;
        guides.push({
          type: 'grid',
          position: gridSnapY,
          orientation: 'horizontal',
          isSnapping: true,
        });
      }
    }
  }

  // Calculate spacing indicators for nearby artboards
  const finalBounds = getBoundsForPosition({ x: snappedX, y: snappedY }, draggingArtboard.size);

  for (const otherBounds of otherBoundsList) {
    // Horizontal spacing (artboards side by side)
    if (finalBounds.top < otherBounds.bottom && finalBounds.bottom > otherBounds.top) {
      // Check spacing to the right
      if (finalBounds.right < otherBounds.left && otherBounds.left - finalBounds.right < 200) {
        spacingIndicators.push({
          id: `spacing-h-${draggingArtboard.id}-${otherBounds.id}`,
          fromArtboardId: draggingArtboard.id,
          toArtboardId: otherBounds.id,
          distance: Math.round(otherBounds.left - finalBounds.right),
          orientation: 'horizontal',
          startPoint: {
            x: finalBounds.right,
            y: Math.max(finalBounds.top, otherBounds.top) +
               Math.min(finalBounds.height, otherBounds.height) / 2,
          },
          endPoint: {
            x: otherBounds.left,
            y: Math.max(finalBounds.top, otherBounds.top) +
               Math.min(finalBounds.height, otherBounds.height) / 2,
          },
        });
      }
      // Check spacing to the left
      if (finalBounds.left > otherBounds.right && finalBounds.left - otherBounds.right < 200) {
        spacingIndicators.push({
          id: `spacing-h-${otherBounds.id}-${draggingArtboard.id}`,
          fromArtboardId: otherBounds.id,
          toArtboardId: draggingArtboard.id,
          distance: Math.round(finalBounds.left - otherBounds.right),
          orientation: 'horizontal',
          startPoint: {
            x: otherBounds.right,
            y: Math.max(finalBounds.top, otherBounds.top) +
               Math.min(finalBounds.height, otherBounds.height) / 2,
          },
          endPoint: {
            x: finalBounds.left,
            y: Math.max(finalBounds.top, otherBounds.top) +
               Math.min(finalBounds.height, otherBounds.height) / 2,
          },
        });
      }
    }

    // Vertical spacing (artboards stacked)
    if (finalBounds.left < otherBounds.right && finalBounds.right > otherBounds.left) {
      // Check spacing below
      if (finalBounds.bottom < otherBounds.top && otherBounds.top - finalBounds.bottom < 200) {
        spacingIndicators.push({
          id: `spacing-v-${draggingArtboard.id}-${otherBounds.id}`,
          fromArtboardId: draggingArtboard.id,
          toArtboardId: otherBounds.id,
          distance: Math.round(otherBounds.top - finalBounds.bottom),
          orientation: 'vertical',
          startPoint: {
            x: Math.max(finalBounds.left, otherBounds.left) +
               Math.min(finalBounds.width, otherBounds.width) / 2,
            y: finalBounds.bottom,
          },
          endPoint: {
            x: Math.max(finalBounds.left, otherBounds.left) +
               Math.min(finalBounds.width, otherBounds.width) / 2,
            y: otherBounds.top,
          },
        });
      }
      // Check spacing above
      if (finalBounds.top > otherBounds.bottom && finalBounds.top - otherBounds.bottom < 200) {
        spacingIndicators.push({
          id: `spacing-v-${otherBounds.id}-${draggingArtboard.id}`,
          fromArtboardId: otherBounds.id,
          toArtboardId: draggingArtboard.id,
          distance: Math.round(finalBounds.top - otherBounds.bottom),
          orientation: 'vertical',
          startPoint: {
            x: Math.max(finalBounds.left, otherBounds.left) +
               Math.min(finalBounds.width, otherBounds.width) / 2,
            y: otherBounds.bottom,
          },
          endPoint: {
            x: Math.max(finalBounds.left, otherBounds.left) +
               Math.min(finalBounds.width, otherBounds.width) / 2,
            y: finalBounds.top,
          },
        });
      }
    }
  }

  const isSnapped = snappedOnX || snappedOnY;
  const snapAxis = snappedOnX && snappedOnY ? 'both' : snappedOnX ? 'x' : snappedOnY ? 'y' : null;

  return {
    snappedPosition: { x: snappedX, y: snappedY },
    guides,
    spacingIndicators,
    isSnapped,
    snapAxis,
  };
}

/**
 * Get all potential guide lines from artboards (for display when not dragging)
 */
export function getAllAlignmentLines(artboards: Artboard[]): Guide[] {
  const guides: Guide[] = [];
  const boundsList = artboards.map(getArtboardBounds);

  for (const bounds of boundsList) {
    // Vertical guides
    guides.push(
      { type: 'edge-left', position: bounds.left, orientation: 'vertical', sourceArtboardId: bounds.id, isSnapping: false },
      { type: 'edge-right', position: bounds.right, orientation: 'vertical', sourceArtboardId: bounds.id, isSnapping: false },
      { type: 'center-horizontal', position: bounds.centerX, orientation: 'vertical', sourceArtboardId: bounds.id, isSnapping: false }
    );

    // Horizontal guides
    guides.push(
      { type: 'edge-top', position: bounds.top, orientation: 'horizontal', sourceArtboardId: bounds.id, isSnapping: false },
      { type: 'edge-bottom', position: bounds.bottom, orientation: 'horizontal', sourceArtboardId: bounds.id, isSnapping: false },
      { type: 'center-vertical', position: bounds.centerY, orientation: 'horizontal', sourceArtboardId: bounds.id, isSnapping: false }
    );
  }

  return guides;
}
