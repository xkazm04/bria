'use client';

/**
 * Canvas Selection Box Overlay
 */

import { memo } from 'react';
import type { Point, Viewport, Size } from './CanvasTypes';

interface CanvasSelectionBoxProps {
  start: Point;
  end: Point;
  viewport: Viewport;
  containerSize: Size;
}

export const CanvasSelectionBox = memo(function CanvasSelectionBox({
  start,
  end,
  viewport,
  containerSize,
}: CanvasSelectionBoxProps) {
  const toScreen = (p: Point) => ({
    x: (p.x - viewport.center.x) * viewport.zoom + containerSize.width / 2,
    y: (p.y - viewport.center.y) * viewport.zoom + containerSize.height / 2,
  });

  const startScreen = toScreen(start);
  const endScreen = toScreen(end);

  const left = Math.min(startScreen.x, endScreen.x);
  const top = Math.min(startScreen.y, endScreen.y);
  const width = Math.abs(endScreen.x - startScreen.x);
  const height = Math.abs(endScreen.y - startScreen.y);

  return (
    <div
      className="absolute border-2 border-blue-500 bg-blue-500/10 pointer-events-none z-10"
      style={{ left, top, width, height }}
    />
  );
});
