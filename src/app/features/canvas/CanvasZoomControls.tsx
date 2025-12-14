'use client';

/**
 * Canvas Zoom Controls
 */

import { memo } from 'react';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';

interface CanvasZoomControlsProps {
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
}

export const CanvasZoomControls = memo(function CanvasZoomControls({
  zoom,
  onZoomIn,
  onZoomOut,
  onZoomFit,
}: CanvasZoomControlsProps) {
  return (
    <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-white rounded-lg shadow-md p-1 z-20">
      <button
        onClick={onZoomOut}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        title="Zoom Out (Ctrl+-)"
      >
        <ZoomOut className="w-4 h-4 text-gray-600" />
      </button>
      <span className="text-sm text-gray-600 font-mono w-14 text-center">
        {Math.round(zoom * 100)}%
      </span>
      <button
        onClick={onZoomIn}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        title="Zoom In (Ctrl++)"
      >
        <ZoomIn className="w-4 h-4 text-gray-600" />
      </button>
      <div className="w-px h-6 bg-gray-200" />
      <button
        onClick={onZoomFit}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        title="Zoom to Fit (Ctrl+0)"
      >
        <Maximize className="w-4 h-4 text-gray-600" />
      </button>
    </div>
  );
});
