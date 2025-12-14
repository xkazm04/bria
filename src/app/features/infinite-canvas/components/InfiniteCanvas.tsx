'use client';

import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import {
  Move,
  ZoomIn,
  ZoomOut,
  Maximize,
  Plus,
  MousePointer2,
  Link2,
  Layers,
  Wand2,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useInfiniteCanvasStore,
  useArtboardsArray,
  useConnectionsArray,
} from '../lib/store';
import type { Point, CanvasTool, Artboard as ArtboardType } from '../lib/types';
import { Artboard } from './Artboard';
import { ArtboardConnection } from './ArtboardConnection';
import { CanvasToolbar } from './CanvasToolbar';
import { CanvasMinimap } from './CanvasMinimap';

interface InfiniteCanvasProps {
  className?: string;
  onCompositeRequest?: (characterId: string, backgroundId: string) => void;
}

export function InfiniteCanvas({ className, onCompositeRequest }: InfiniteCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState<Point | null>(null);
  const [selectionBox, setSelectionBox] = useState<{
    start: Point;
    end: Point;
  } | null>(null);

  const {
    viewport,
    tool,
    selectedArtboardIds,
    activeArtboardId,
    isProcessing,
    setViewportCenter,
    setViewportZoom,
    panViewport,
    zoomToFit,
    addArtboard,
    moveArtboard,
    selectArtboard,
    clearSelection,
    selectAllInBounds,
    setActiveArtboard,
    setTool,
    addConnection,
    updateSpatialRelationships,
    getSuggestedComposite,
  } = useInfiniteCanvasStore();

  const artboards = useArtboardsArray();
  const connections = useConnectionsArray();

  // Handle container resize
  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Update spatial relationships when artboards change
  useEffect(() => {
    const timeout = setTimeout(() => {
      updateSpatialRelationships();
    }, 500);
    return () => clearTimeout(timeout);
  }, [artboards, updateSpatialRelationships]);

  // Convert screen coordinates to canvas coordinates
  const screenToCanvas = useCallback(
    (screenX: number, screenY: number): Point => {
      if (!containerRef.current) return { x: 0, y: 0 };

      const rect = containerRef.current.getBoundingClientRect();
      const x = (screenX - rect.left - containerSize.width / 2) / viewport.zoom + viewport.center.x;
      const y = (screenY - rect.top - containerSize.height / 2) / viewport.zoom + viewport.center.y;

      return { x, y };
    },
    [viewport, containerSize]
  );

  // Handle wheel zoom
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        // Zoom
        const delta = -e.deltaY * 0.001;
        const newZoom = Math.max(0.1, Math.min(5, viewport.zoom + delta));
        setViewportZoom(newZoom);
      } else {
        // Pan
        panViewport({
          x: -e.deltaX / viewport.zoom,
          y: -e.deltaY / viewport.zoom,
        });
      }
    },
    [viewport.zoom, setViewportZoom, panViewport]
  );

  // Handle mouse down
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.target !== containerRef.current && e.target !== e.currentTarget) return;

      const canvasPoint = screenToCanvas(e.clientX, e.clientY);

      if (tool === 'pan' || e.button === 1 || (e.button === 0 && e.altKey)) {
        // Start panning
        setIsPanning(true);
        setDragStart({ x: e.clientX, y: e.clientY });
      } else if (tool === 'select' && e.button === 0) {
        // Start selection box or clear selection
        if (!e.shiftKey) {
          clearSelection();
        }
        setSelectionBox({ start: canvasPoint, end: canvasPoint });
      } else if (tool === 'add-artboard' && e.button === 0) {
        // Add artboard at click position
        addArtboard({
          position: { x: canvasPoint.x - 256, y: canvasPoint.y - 256 },
        });
        setTool('select');
      }
    },
    [tool, screenToCanvas, clearSelection, addArtboard, setTool]
  );

  // Handle mouse move
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning && dragStart) {
        const dx = (e.clientX - dragStart.x) / viewport.zoom;
        const dy = (e.clientY - dragStart.y) / viewport.zoom;
        panViewport({ x: -dx, y: -dy });
        setDragStart({ x: e.clientX, y: e.clientY });
      } else if (selectionBox) {
        const canvasPoint = screenToCanvas(e.clientX, e.clientY);
        setSelectionBox((prev) =>
          prev ? { ...prev, end: canvasPoint } : null
        );
      }
    },
    [isPanning, dragStart, viewport.zoom, panViewport, selectionBox, screenToCanvas]
  );

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    if (selectionBox) {
      // Select artboards in selection box
      const bounds = {
        left: Math.min(selectionBox.start.x, selectionBox.end.x),
        top: Math.min(selectionBox.start.y, selectionBox.end.y),
        right: Math.max(selectionBox.start.x, selectionBox.end.x),
        bottom: Math.max(selectionBox.start.y, selectionBox.end.y),
      };

      // Only select if box has some size
      if (bounds.right - bounds.left > 10 && bounds.bottom - bounds.top > 10) {
        selectAllInBounds(bounds);
      }
    }

    setIsPanning(false);
    setDragStart(null);
    setSelectionBox(null);
  }, [selectionBox, selectAllInBounds]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key) {
        case 'v':
        case 'V':
          setTool('select');
          break;
        case 'h':
        case 'H':
          setTool('pan');
          break;
        case 'a':
        case 'A':
          if (!e.ctrlKey && !e.metaKey) {
            setTool('add-artboard');
          }
          break;
        case 'c':
        case 'C':
          if (!e.ctrlKey && !e.metaKey) {
            setTool('connect');
          }
          break;
        case 'Delete':
        case 'Backspace':
          // Handle deletion
          break;
        case '0':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            zoomToFit();
          }
          break;
        case '=':
        case '+':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setViewportZoom(Math.min(5, viewport.zoom * 1.2));
          }
          break;
        case '-':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setViewportZoom(Math.max(0.1, viewport.zoom / 1.2));
          }
          break;
        case ' ':
          e.preventDefault();
          setTool(tool === 'pan' ? 'select' : 'pan');
          break;
        case 'Escape':
          clearSelection();
          setTool('select');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tool, viewport.zoom, setTool, setViewportZoom, zoomToFit, clearSelection]);

  // Handle artboard selection
  const handleArtboardSelect = useCallback(
    (id: string, e: React.MouseEvent) => {
      selectArtboard(id, e.shiftKey);
    },
    [selectArtboard]
  );

  // Handle artboard move
  const handleArtboardMove = useCallback(
    (id: string, position: Point) => {
      moveArtboard(id, position);
    },
    [moveArtboard]
  );

  // Handle double click on canvas to add artboard
  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target !== containerRef.current && e.target !== e.currentTarget) return;

      const canvasPoint = screenToCanvas(e.clientX, e.clientY);
      addArtboard({
        position: { x: canvasPoint.x - 256, y: canvasPoint.y - 256 },
      });
    },
    [screenToCanvas, addArtboard]
  );

  // Calculate transform for canvas content
  const canvasTransform = useMemo(() => {
    return {
      x: containerSize.width / 2 - viewport.center.x * viewport.zoom,
      y: containerSize.height / 2 - viewport.center.y * viewport.zoom,
      scale: viewport.zoom,
    };
  }, [viewport, containerSize]);

  // Handle AI composite suggestion
  const handleCompositeClick = useCallback(() => {
    const suggestion = getSuggestedComposite();
    if (suggestion?.character && suggestion?.background && onCompositeRequest) {
      onCompositeRequest(suggestion.character.id, suggestion.background.id);
    }
  }, [getSuggestedComposite, onCompositeRequest]);

  return (
    <div
      className={cn('relative w-full h-full overflow-hidden bg-gray-100', className)}
      data-testid="infinite-canvas-container"
    >
      {/* Toolbar */}
      <CanvasToolbar />

      {/* Canvas Content */}
      <div
        ref={containerRef}
        className={cn(
          'w-full h-full cursor-default',
          tool === 'pan' && 'cursor-grab',
          isPanning && 'cursor-grabbing',
          tool === 'add-artboard' && 'cursor-crosshair'
        )}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
        data-testid="infinite-canvas-viewport"
      >
        {/* Grid Background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, #e5e7eb 1px, transparent 1px),
              linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
            `,
            backgroundSize: `${20 * viewport.zoom}px ${20 * viewport.zoom}px`,
            backgroundPosition: `${canvasTransform.x % (20 * viewport.zoom)}px ${
              canvasTransform.y % (20 * viewport.zoom)
            }px`,
          }}
          data-testid="infinite-canvas-grid"
        />

        {/* Major Grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, #d1d5db 1px, transparent 1px),
              linear-gradient(to bottom, #d1d5db 1px, transparent 1px)
            `,
            backgroundSize: `${100 * viewport.zoom}px ${100 * viewport.zoom}px`,
            backgroundPosition: `${canvasTransform.x % (100 * viewport.zoom)}px ${
              canvasTransform.y % (100 * viewport.zoom)
            }px`,
          }}
        />

        {/* Canvas Transform Layer */}
        <div
          className="absolute origin-top-left"
          style={{
            transform: `translate(${canvasTransform.x}px, ${canvasTransform.y}px) scale(${canvasTransform.scale})`,
            willChange: 'transform',
          }}
          data-testid="infinite-canvas-content"
        >
          {/* Connections */}
          <svg
            className="absolute inset-0 pointer-events-none overflow-visible"
            style={{ width: '100%', height: '100%' }}
          >
            {connections.map((connection) => {
              const source = artboards.find((a) => a.id === connection.sourceId);
              const target = artboards.find((a) => a.id === connection.targetId);
              if (!source || !target) return null;

              return (
                <ArtboardConnection
                  key={connection.id}
                  connection={connection}
                  sourceArtboard={source}
                  targetArtboard={target}
                />
              );
            })}
          </svg>

          {/* Artboards */}
          <AnimatePresence>
            {artboards.map((artboard) => (
              <Artboard
                key={artboard.id}
                artboard={artboard}
                isSelected={selectedArtboardIds.includes(artboard.id)}
                isActive={activeArtboardId === artboard.id}
                onSelect={handleArtboardSelect}
                onMove={handleArtboardMove}
                zoom={viewport.zoom}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Selection Box */}
        {selectionBox && (
          <div
            className="absolute border-2 border-blue-500 bg-blue-500/10 pointer-events-none"
            style={{
              left:
                Math.min(
                  (selectionBox.start.x - viewport.center.x) * viewport.zoom +
                    containerSize.width / 2,
                  (selectionBox.end.x - viewport.center.x) * viewport.zoom +
                    containerSize.width / 2
                ),
              top:
                Math.min(
                  (selectionBox.start.y - viewport.center.y) * viewport.zoom +
                    containerSize.height / 2,
                  (selectionBox.end.y - viewport.center.y) * viewport.zoom +
                    containerSize.height / 2
                ),
              width:
                Math.abs(selectionBox.end.x - selectionBox.start.x) * viewport.zoom,
              height:
                Math.abs(selectionBox.end.y - selectionBox.start.y) * viewport.zoom,
            }}
            data-testid="selection-box"
          />
        )}
      </div>

      {/* Minimap */}
      <CanvasMinimap artboards={artboards} />

      {/* AI Composite Suggestion */}
      {getSuggestedComposite() && (
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className={cn(
            'absolute bottom-20 left-1/2 -translate-x-1/2',
            'px-4 py-2 rounded-full',
            'bg-gradient-to-r from-purple-500 to-pink-500',
            'text-white font-medium shadow-lg',
            'hover:shadow-xl hover:scale-105 transition-all',
            'flex items-center gap-2'
          )}
          onClick={handleCompositeClick}
          data-testid="ai-composite-suggestion-btn"
        >
          <Wand2 className="w-4 h-4" />
          Auto-Composite Character to Background
        </motion.button>
      )}

      {/* Zoom Controls */}
      <div
        className="absolute bottom-4 right-4 flex items-center gap-2 bg-white rounded-lg shadow-md p-1"
        data-testid="zoom-controls"
      >
        <button
          onClick={() => setViewportZoom(Math.max(0.1, viewport.zoom / 1.2))}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title="Zoom Out"
          data-testid="zoom-out-btn"
        >
          <ZoomOut className="w-4 h-4 text-gray-600" />
        </button>
        <span className="text-sm text-gray-600 font-mono w-14 text-center">
          {Math.round(viewport.zoom * 100)}%
        </span>
        <button
          onClick={() => setViewportZoom(Math.min(5, viewport.zoom * 1.2))}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title="Zoom In"
          data-testid="zoom-in-btn"
        >
          <ZoomIn className="w-4 h-4 text-gray-600" />
        </button>
        <div className="w-px h-6 bg-gray-200" />
        <button
          onClick={zoomToFit}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          title="Zoom to Fit"
          data-testid="zoom-fit-btn"
        >
          <Maximize className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      {/* Processing Overlay */}
      {isProcessing && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
          <div className="bg-white rounded-xl px-6 py-4 shadow-xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-gray-700 font-medium">Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
}
