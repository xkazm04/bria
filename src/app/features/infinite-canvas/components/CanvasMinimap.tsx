'use client';

import { useMemo, useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useInfiniteCanvasStore } from '../lib/store';
import type { Artboard, Point } from '../lib/types';
import { ARTBOARD_ROLE_COLORS } from '../lib/types';

interface CanvasMinimapProps {
  artboards: Artboard[];
  className?: string;
}

const MINIMAP_WIDTH = 160;
const MINIMAP_HEIGHT = 120;
const MINIMAP_PADDING = 20;

export function CanvasMinimap({ artboards, className }: CanvasMinimapProps) {
  const minimapRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const { viewport, setViewportCenter } = useInfiniteCanvasStore();

  // Calculate bounds of all artboards
  const bounds = useMemo(() => {
    if (artboards.length === 0) {
      return { minX: -500, minY: -500, maxX: 500, maxY: 500 };
    }

    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;

    artboards.forEach((ab) => {
      const left = ab.transform.position.x;
      const top = ab.transform.position.y;
      const right = left + ab.size.width;
      const bottom = top + ab.size.height;

      minX = Math.min(minX, left);
      minY = Math.min(minY, top);
      maxX = Math.max(maxX, right);
      maxY = Math.max(maxY, bottom);
    });

    // Add some padding
    const padding = 200;
    return {
      minX: minX - padding,
      minY: minY - padding,
      maxX: maxX + padding,
      maxY: maxY + padding,
    };
  }, [artboards]);

  // Calculate scale for minimap
  const scale = useMemo(() => {
    const boundsWidth = bounds.maxX - bounds.minX;
    const boundsHeight = bounds.maxY - bounds.minY;

    const scaleX = (MINIMAP_WIDTH - MINIMAP_PADDING * 2) / boundsWidth;
    const scaleY = (MINIMAP_HEIGHT - MINIMAP_PADDING * 2) / boundsHeight;

    return Math.min(scaleX, scaleY, 0.1); // Cap at 0.1 to avoid overly large view
  }, [bounds]);

  // Convert canvas position to minimap position
  const canvasToMinimap = useCallback(
    (x: number, y: number): Point => {
      return {
        x: (x - bounds.minX) * scale + MINIMAP_PADDING,
        y: (y - bounds.minY) * scale + MINIMAP_PADDING,
      };
    },
    [bounds, scale]
  );

  // Convert minimap position to canvas position
  const minimapToCanvas = useCallback(
    (minimapX: number, minimapY: number): Point => {
      return {
        x: (minimapX - MINIMAP_PADDING) / scale + bounds.minX,
        y: (minimapY - MINIMAP_PADDING) / scale + bounds.minY,
      };
    },
    [bounds, scale]
  );

  // Viewport rectangle in minimap coordinates
  const viewportRect = useMemo(() => {
    // Estimate viewport size (this would ideally come from actual container size)
    const viewportWidth = 1200 / viewport.zoom;
    const viewportHeight = 800 / viewport.zoom;

    const topLeft = canvasToMinimap(
      viewport.center.x - viewportWidth / 2,
      viewport.center.y - viewportHeight / 2
    );

    return {
      x: topLeft.x,
      y: topLeft.y,
      width: viewportWidth * scale,
      height: viewportHeight * scale,
    };
  }, [viewport, canvasToMinimap, scale]);

  // Handle click/drag on minimap
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!minimapRef.current) return;

      const rect = minimapRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const canvasPos = minimapToCanvas(x, y);
      setViewportCenter(canvasPos);
      setIsDragging(true);
    },
    [minimapToCanvas, setViewportCenter]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !minimapRef.current) return;

      const rect = minimapRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const canvasPos = minimapToCanvas(x, y);
      setViewportCenter(canvasPos);
    },
    [isDragging, minimapToCanvas, setViewportCenter]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'absolute bottom-4 left-4 z-20',
        'bg-white rounded-xl shadow-lg border border-gray-200',
        'overflow-hidden',
        className
      )}
      style={{ width: MINIMAP_WIDTH, height: MINIMAP_HEIGHT }}
      data-testid="canvas-minimap"
    >
      {/* Header */}
      <div className="px-2 py-1 bg-gray-50 border-b border-gray-200 text-xs font-medium text-gray-500">
        Overview
      </div>

      {/* Minimap Content */}
      <div
        ref={minimapRef}
        className="relative cursor-crosshair"
        style={{ width: MINIMAP_WIDTH, height: MINIMAP_HEIGHT - 24 }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        data-testid="minimap-viewport"
      >
        {/* Background grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, #9ca3af 1px, transparent 1px),
              linear-gradient(to bottom, #9ca3af 1px, transparent 1px)
            `,
            backgroundSize: `${10 * scale * 100}px ${10 * scale * 100}px`,
          }}
        />

        {/* Artboard indicators */}
        {artboards.map((artboard) => {
          const pos = canvasToMinimap(
            artboard.transform.position.x,
            artboard.transform.position.y
          );
          const width = artboard.size.width * scale;
          const height = artboard.size.height * scale;
          const color = ARTBOARD_ROLE_COLORS[artboard.metadata.role];

          return (
            <div
              key={artboard.id}
              className="absolute rounded-sm"
              style={{
                left: pos.x,
                top: pos.y,
                width: Math.max(4, width),
                height: Math.max(4, height),
                backgroundColor: color,
                opacity: artboard.image ? 1 : 0.5,
              }}
              data-testid={`minimap-artboard-${artboard.id}`}
            />
          );
        })}

        {/* Viewport indicator */}
        <div
          className="absolute border-2 border-blue-500 bg-blue-500/10 pointer-events-none"
          style={{
            left: viewportRect.x,
            top: viewportRect.y,
            width: Math.max(10, viewportRect.width),
            height: Math.max(10, viewportRect.height),
          }}
          data-testid="minimap-viewport-rect"
        />
      </div>
    </motion.div>
  );
}
