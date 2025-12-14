/**
 * Canvas Utility Functions
 */

import type { Point, Bounds, Viewport, Artboard, Size } from './CanvasTypes';

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Convert screen coordinates to canvas coordinates
 */
export function screenToCanvas(
  screenX: number,
  screenY: number,
  viewport: Viewport,
  containerRect: DOMRect
): Point {
  const centerX = containerRect.width / 2;
  const centerY = containerRect.height / 2;
  
  return {
    x: (screenX - containerRect.left - centerX) / viewport.zoom + viewport.center.x,
    y: (screenY - containerRect.top - centerY) / viewport.zoom + viewport.center.y,
  };
}

/**
 * Convert canvas coordinates to screen coordinates
 */
export function canvasToScreen(
  canvasX: number,
  canvasY: number,
  viewport: Viewport,
  containerRect: DOMRect
): Point {
  const centerX = containerRect.width / 2;
  const centerY = containerRect.height / 2;
  
  return {
    x: (canvasX - viewport.center.x) * viewport.zoom + centerX + containerRect.left,
    y: (canvasY - viewport.center.y) * viewport.zoom + centerY + containerRect.top,
  };
}

/**
 * Calculate bounds of all artboards
 */
export function calculateBounds(artboards: Artboard[], padding = 200): Bounds {
  if (artboards.length === 0) {
    return { left: -500, top: -500, right: 500, bottom: 500 };
  }

  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;

  for (const ab of artboards) {
    const l = ab.transform.position.x;
    const t = ab.transform.position.y;
    const r = l + ab.size.width;
    const b = t + ab.size.height;

    left = Math.min(left, l);
    top = Math.min(top, t);
    right = Math.max(right, r);
    bottom = Math.max(bottom, b);
  }

  return {
    left: left - padding,
    top: top - padding,
    right: right + padding,
    bottom: bottom + padding,
  };
}

/**
 * Check if point is inside bounds
 */
export function isPointInBounds(point: Point, bounds: Bounds): boolean {
  return (
    point.x >= bounds.left &&
    point.x <= bounds.right &&
    point.y >= bounds.top &&
    point.y <= bounds.bottom
  );
}

/**
 * Check if artboard intersects with bounds
 */
export function artboardIntersectsBounds(artboard: Artboard, bounds: Bounds): boolean {
  const abLeft = artboard.transform.position.x;
  const abTop = artboard.transform.position.y;
  const abRight = abLeft + artboard.size.width;
  const abBottom = abTop + artboard.size.height;

  return !(
    abRight < bounds.left ||
    abLeft > bounds.right ||
    abBottom < bounds.top ||
    abTop > bounds.bottom
  );
}

/**
 * Get artboard center point
 */
export function getArtboardCenter(artboard: Artboard): Point {
  return {
    x: artboard.transform.position.x + artboard.size.width / 2,
    y: artboard.transform.position.y + artboard.size.height / 2,
  };
}

/**
 * Calculate distance between two points
 */
export function distance(p1: Point, p2: Point): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
}

/**
 * Clamp value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Clamp zoom level between min and max bounds
 */
export function clampZoom(zoom: number, min = 0.1, max = 5): number {
  return clamp(zoom, min, max);
}

/**
 * Calculate viewport transform for rendering
 */
export function getViewportTransform(
  viewport: Viewport,
  containerSize: Size
): { x: number; y: number; scale: number } {
  return {
    x: containerSize.width / 2 - viewport.center.x * viewport.zoom,
    y: containerSize.height / 2 - viewport.center.y * viewport.zoom,
    scale: viewport.zoom,
  };
}

/**
 * Calculate connection path between two artboards
 */
export function calculateConnectionPath(
  source: Artboard,
  target: Artboard
): { path: string; midpoint: Point } {
  const sourceCenter = getArtboardCenter(source);
  const targetCenter = getArtboardCenter(target);

  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  
  // Control point offset for curve
  const offset = Math.min(dist * 0.3, 100);
  
  const angle = Math.atan2(dy, dx);
  const targetAngle = angle + Math.PI;

  // Calculate edge points
  const sourceEdge = {
    x: sourceCenter.x + Math.cos(angle) * (source.size.width / 2),
    y: sourceCenter.y + Math.sin(angle) * (source.size.height / 2),
  };
  
  const targetEdge = {
    x: targetCenter.x + Math.cos(targetAngle) * (target.size.width / 2),
    y: targetCenter.y + Math.sin(targetAngle) * (target.size.height / 2),
  };

  // Control points
  const cp1 = {
    x: sourceEdge.x + Math.cos(angle) * offset,
    y: sourceEdge.y + Math.sin(angle) * offset,
  };
  const cp2 = {
    x: targetEdge.x + Math.cos(targetAngle) * offset,
    y: targetEdge.y + Math.sin(targetAngle) * offset,
  };

  const path = `M ${sourceEdge.x} ${sourceEdge.y} C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${targetEdge.x} ${targetEdge.y}`;
  const midpoint = {
    x: (sourceEdge.x + targetEdge.x) / 2,
    y: (sourceEdge.y + targetEdge.y) / 2,
  };

  return { path, midpoint };
}
