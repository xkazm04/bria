'use client';

/**
 * Canvas Minimap Component
 */

import { useState, useCallback, useRef, useMemo, memo } from 'react';
import { cn } from '@/lib/utils';
import type { Artboard, Viewport, Point } from './CanvasTypes';
import { ROLE_COLORS } from './CanvasTypes';
import { calculateBounds } from './CanvasUtils';

interface CanvasMinimapProps {
  artboards: Artboard[];
  viewport: Viewport;
  onNavigate: (center: Point) => void;
}

const WIDTH = 160;
const HEIGHT = 96;
const PADDING = 10;

export const CanvasMinimap = memo(function CanvasMinimap({
  artboards,
  viewport,
  onNavigate,
}: CanvasMinimapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const bounds = useMemo(() => calculateBounds(artboards, 200), [artboards]);

  const scale = useMemo(() => {
    const boundsW = bounds.right - bounds.left;
    const boundsH = bounds.bottom - bounds.top;
    const scaleX = (WIDTH - PADDING * 2) / boundsW;
    const scaleY = (HEIGHT - PADDING * 2) / boundsH;
    return Math.min(scaleX, scaleY, 0.1);
  }, [bounds]);

  const toMinimap = useCallback((x: number, y: number): Point => ({
    x: (x - bounds.left) * scale + PADDING,
    y: (y - bounds.top) * scale + PADDING,
  }), [bounds, scale]);

  const toCanvas = useCallback((minimapX: number, minimapY: number): Point => ({
    x: (minimapX - PADDING) / scale + bounds.left,
    y: (minimapY - PADDING) / scale + bounds.top,
  }), [bounds, scale]);

  const viewportRect = useMemo(() => {
    const viewW = 1200 / viewport.zoom;
    const viewH = 800 / viewport.zoom;
    const topLeft = toMinimap(
      viewport.center.x - viewW / 2,
      viewport.center.y - viewH / 2
    );
    return {
      x: topLeft.x,
      y: topLeft.y,
      width: Math.max(10, viewW * scale),
      height: Math.max(10, viewH * scale),
    };
  }, [viewport, toMinimap, scale]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onNavigate(toCanvas(x, y));
    setIsDragging(true);
  }, [toCanvas, onNavigate]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    onNavigate(toCanvas(x, y));
  }, [isDragging, toCanvas, onNavigate]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  return (
    <div
      className={cn(
        'absolute bottom-4 left-4 z-20',
        'bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden'
      )}
      style={{ width: WIDTH, height: HEIGHT }}
    >
      <div
        ref={ref}
        className="relative w-full h-full cursor-crosshair bg-gray-50"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Artboard indicators */}
        {artboards.map((ab) => {
          const pos = toMinimap(ab.transform.position.x, ab.transform.position.y);
          return (
            <div
              key={ab.id}
              className="absolute rounded-sm"
              style={{
                left: pos.x,
                top: pos.y,
                width: Math.max(4, ab.size.width * scale),
                height: Math.max(4, ab.size.height * scale),
                backgroundColor: ROLE_COLORS[ab.metadata.role],
                opacity: ab.image ? 1 : 0.5,
              }}
            />
          );
        })}

        {/* Viewport indicator */}
        <div
          className="absolute border-2 border-blue-500 bg-blue-500/10 pointer-events-none"
          style={{
            left: viewportRect.x,
            top: viewportRect.y,
            width: viewportRect.width,
            height: viewportRect.height,
          }}
        />
      </div>
    </div>
  );
});




