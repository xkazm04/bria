'use client';

/**
 * Canvas Grid Background
 */

import { memo } from 'react';

interface CanvasGridProps {
  transform: { x: number; y: number; scale: number };
}

export const CanvasGrid = memo(function CanvasGrid({ transform }: CanvasGridProps) {
  const smallGridSize = 20 * transform.scale;
  const largeGridSize = 100 * transform.scale;

  return (
    <>
      {/* Small grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #e5e7eb 1px, transparent 1px),
            linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
          `,
          backgroundSize: `${smallGridSize}px ${smallGridSize}px`,
          backgroundPosition: `${transform.x % smallGridSize}px ${transform.y % smallGridSize}px`,
        }}
      />
      {/* Large grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, #d1d5db 1px, transparent 1px),
            linear-gradient(to bottom, #d1d5db 1px, transparent 1px)
          `,
          backgroundSize: `${largeGridSize}px ${largeGridSize}px`,
          backgroundPosition: `${transform.x % largeGridSize}px ${transform.y % largeGridSize}px`,
        }}
      />
    </>
  );
});
