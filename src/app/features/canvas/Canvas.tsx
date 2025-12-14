'use client';

/**
 * Main Canvas Component
 *
 * Composes all canvas subcomponents into a fully functional infinite canvas.
 * Features magnetic alignment guides for professional artboard positioning.
 */

import { useCallback, useRef, useState, useEffect, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  useInfiniteCanvasStore,
  useArtboardsArray,
  useConnectionsArray,
} from '../infinite-canvas/lib/store';
import type { Point, Bounds, ArtboardRole, CanvasTool } from './CanvasTypes';
import { getViewportTransform, screenToCanvas, calculateBounds, artboardIntersectsBounds } from './CanvasUtils';
import { usePan, useZoom, useSelectionBox, useConnectMode, useDragWithGuides, useCanvasShortcuts } from './CanvasHooks';
import { CanvasGrid } from './CanvasGrid';
import { CanvasToolbar } from './CanvasToolbar';
import { CanvasZoomControls } from './CanvasZoomControls';
import { CanvasSelectionBox } from './CanvasSelectionBox';
import { CanvasArtboard } from './CanvasArtboard';
import { CanvasConnection, CanvasConnectionPreview } from './CanvasConnection';
import { CanvasMinimap } from './CanvasMinimap';
import { CanvasSmartGuides } from './components/CanvasSmartGuides';
import { CanvasSnapIndicator } from './components/CanvasSnapIndicator';
import type { SnapStrength } from './lib/magneticGuides';

interface CanvasProps {
  className?: string;
}

export function Canvas({ className }: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  // Snapping state
  const [snappingEnabled, setSnappingEnabled] = useState(true);
  const [snappingStrength, setSnappingStrength] = useState<SnapStrength>('medium');

  // Store state
  const {
    viewport,
    tool,
    selectedArtboardIds,
    activeArtboardId,
    isProcessing,
    setViewportCenter,
    setViewportZoom,
    panViewport,
    setTool,
    addArtboard,
    moveArtboard,
    selectArtboard,
    clearSelection,
    setActiveArtboard,
    addConnection,
    setArtboardImage,
    setArtboardLabel,
    setArtboardRole,
    clearArtboard,
    removeArtboard,
    duplicateArtboard,
    undoArtboard,
    canUndoArtboard,
  } = useInfiniteCanvasStore();

  const artboards = useArtboardsArray();
  const connections = useConnectionsArray();

  // Container resize observer
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      setContainerSize({ width, height });
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Get container rect
  const getContainerRect = useCallback(() => {
    return containerRef.current?.getBoundingClientRect() ?? new DOMRect();
  }, []);

  // Pan hook
  const { isPanning, startPan, updatePan, endPan } = usePan({
    viewport,
    onPan: panViewport,
    enabled: tool === 'pan',
  });

  // Zoom hook
  const { handleWheel, zoomIn, zoomOut, zoomToFit } = useZoom({
    viewport,
    onZoom: (zoom, center) => {
      setViewportZoom(zoom);
      if (center) setViewportCenter(center);
    },
  });

  // Selection box hook
  const selectInBounds = useCallback((bounds: Bounds) => {
    const ids = artboards
      .filter((ab) => artboardIntersectsBounds(ab, bounds))
      .map((ab) => ab.id);
    ids.forEach((id) => selectArtboard(id, true));
  }, [artboards, selectArtboard]);

  const { selectionBox, startSelection, updateSelection, endSelection } = useSelectionBox({
    viewport,
    containerRef: containerRef as React.RefObject<HTMLDivElement>,
    onSelect: selectInBounds,
  });

  // Connect mode hook
  const { connectSource, previewTarget, startConnect, updatePreview, endConnect, cancelConnect, isConnecting } = useConnectMode({
    onConnect: (sourceId, targetId) => {
      addConnection(sourceId, targetId, 'composite');
    },
  });

  // Drag hook with magnetic guides
  const {
    isDragging,
    dragId,
    startDrag,
    guides,
    spacingIndicators,
    isSnapping,
    strength: currentStrength,
    threshold,
  } = useDragWithGuides({
    onDrag: moveArtboard,
    viewport,
    artboards,
    snappingEnabled,
    snappingStrength,
    includeGrid: true,
  });

  // Handle zoom fit
  const handleZoomFit = useCallback(() => {
    const bounds = calculateBounds(artboards);
    zoomToFit(bounds, containerSize);
  }, [artboards, containerSize, zoomToFit]);

  // Keyboard shortcuts
  useCanvasShortcuts({
    onToolChange: (t) => setTool(t as CanvasTool),
    onZoomIn: zoomIn,
    onZoomOut: zoomOut,
    onZoomFit: handleZoomFit,
    onDelete: () => {
      selectedArtboardIds.forEach((id) => removeArtboard(id));
    },
    onEscape: () => {
      clearSelection();
      cancelConnect();
      setTool('select');
    },
  });

  // Mouse handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target !== containerRef.current) return;

    if (tool === 'pan' || e.button === 1 || (e.button === 0 && e.altKey)) {
      startPan(e);
    } else if (tool === 'select' && e.button === 0) {
      if (!e.shiftKey) clearSelection();
      startSelection(e);
    } else if (tool === 'add-artboard' && e.button === 0) {
      const rect = getContainerRect();
      const canvasPoint = screenToCanvas(e.clientX, e.clientY, viewport, rect);
      addArtboard({
        position: { x: canvasPoint.x - 256, y: canvasPoint.y - 256 },
      });
      setTool('select');
    }
  }, [tool, startPan, clearSelection, startSelection, viewport, getContainerRect, addArtboard, setTool]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      updatePan(e);
    } else if (selectionBox) {
      updateSelection(e);
    } else if (isConnecting) {
      const rect = getContainerRect();
      const canvasPoint = screenToCanvas(e.clientX, e.clientY, viewport, rect);
      updatePreview(canvasPoint);
    }
  }, [isPanning, updatePan, selectionBox, updateSelection, isConnecting, getContainerRect, viewport, updatePreview]);

  const handleMouseUp = useCallback(() => {
    endPan();
    endSelection();
    if (isConnecting && !previewTarget) {
      cancelConnect();
    }
  }, [endPan, endSelection, isConnecting, previewTarget, cancelConnect]);

  const handleWheel_ = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const rect = getContainerRect();
    const handled = handleWheel(e, rect);
    if (!handled) {
      // Regular pan with scroll
      panViewport({
        x: -e.deltaX / viewport.zoom,
        y: -e.deltaY / viewport.zoom,
      });
    }
  }, [handleWheel, panViewport, viewport.zoom, getContainerRect]);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    if (e.target !== containerRef.current) return;
    const rect = getContainerRect();
    const canvasPoint = screenToCanvas(e.clientX, e.clientY, viewport, rect);
    addArtboard({
      position: { x: canvasPoint.x - 256, y: canvasPoint.y - 256 },
    });
  }, [viewport, getContainerRect, addArtboard]);

  // Quick add handler
  const handleQuickAdd = useCallback((role: ArtboardRole) => {
    addArtboard({
      position: { x: viewport.center.x - 256, y: viewport.center.y - 256 },
      role,
      label: `New ${role.charAt(0).toUpperCase() + role.slice(1)}`,
    });
  }, [viewport, addArtboard]);

  // Artboard event handlers
  const handleArtboardSelect = useCallback((id: string, e: React.MouseEvent) => {
    if (tool === 'connect') {
      if (!connectSource) {
        startConnect(id);
      } else {
        endConnect(id);
      }
    } else {
      selectArtboard(id, e.shiftKey);
      setActiveArtboard(id);
    }
  }, [tool, connectSource, startConnect, endConnect, selectArtboard, setActiveArtboard]);

  const handleArtboardDragStart = useCallback((id: string, e: React.MouseEvent) => {
    if (tool === 'select') {
      const ab = artboards.find((a) => a.id === id);
      if (ab) {
        startDrag(id, e, ab.transform.position);
      }
    }
  }, [tool, artboards, startDrag]);

  // Viewport transform
  const transform = useMemo(
    () => getViewportTransform(viewport, containerSize),
    [viewport, containerSize]
  );

  // Get connect source artboard
  const connectSourceArtboard = useMemo(
    () => connectSource ? artboards.find((a) => a.id === connectSource) : null,
    [connectSource, artboards]
  );

  // Calculate canvas bounds for guide rendering
  const canvasBounds = useMemo(() => {
    if (artboards.length === 0) {
      return { left: -1000, top: -1000, right: 1000, bottom: 1000 };
    }
    const bounds = calculateBounds(artboards);
    return {
      left: bounds.left - 500,
      top: bounds.top - 500,
      right: bounds.right + 500,
      bottom: bounds.bottom + 500,
    };
  }, [artboards]);

  // Toggle snapping
  const toggleSnapping = useCallback(() => {
    setSnappingEnabled((prev) => !prev);
  }, []);

  return (
    <div className={cn('relative w-full h-full overflow-hidden bg-gray-100', className)}>
      <CanvasToolbar tool={tool} onToolChange={setTool} onQuickAdd={handleQuickAdd} />

      <div
        ref={containerRef}
        className={cn(
          'w-full h-full cursor-default',
          tool === 'pan' && 'cursor-grab',
          isPanning && 'cursor-grabbing',
          tool === 'add-artboard' && 'cursor-crosshair',
          tool === 'connect' && 'cursor-cell'
        )}
        onWheel={handleWheel_}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onDoubleClick={handleDoubleClick}
      >
        <CanvasGrid transform={transform} />

        {/* Canvas Transform Layer */}
        <div
          className="absolute origin-top-left"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
            willChange: 'transform',
          }}
        >
          {/* Connections */}
          <svg className="absolute inset-0 pointer-events-none overflow-visible" style={{ width: '100%', height: '100%' }}>
            {connections.map((conn) => {
              const source = artboards.find((a) => a.id === conn.sourceId);
              const target = artboards.find((a) => a.id === conn.targetId);
              if (!source || !target) return null;
              return (
                <CanvasConnection
                  key={conn.id}
                  connection={conn}
                  source={source}
                  target={target}
                />
              );
            })}
            {/* Connection Preview */}
            {connectSourceArtboard && previewTarget && (
              <CanvasConnectionPreview
                sourceArtboard={connectSourceArtboard}
                targetPoint={previewTarget}
              />
            )}
          </svg>

          {/* Artboards */}
          <AnimatePresence>
            {artboards.map((ab) => (
              <CanvasArtboard
                key={ab.id}
                artboard={ab}
                isSelected={selectedArtboardIds.includes(ab.id)}
                isActive={activeArtboardId === ab.id}
                isDragging={dragId === ab.id}
                isConnectSource={connectSource === ab.id}
                onSelect={handleArtboardSelect}
                onDragStart={handleArtboardDragStart}
                onImageChange={setArtboardImage}
                onLabelChange={setArtboardLabel}
                onRoleChange={setArtboardRole}
                onDuplicate={duplicateArtboard}
                onClear={clearArtboard}
                onDelete={removeArtboard}
                onUndo={undoArtboard}
                canUndo={canUndoArtboard(ab.id)}
              />
            ))}
          </AnimatePresence>

          {/* Smart Alignment Guides */}
          {isDragging && (
            <CanvasSmartGuides
              guides={guides}
              spacingIndicators={spacingIndicators}
              canvasBounds={canvasBounds}
            />
          )}
        </div>

        {/* Selection Box */}
        {selectionBox && (
          <CanvasSelectionBox
            start={selectionBox.start}
            end={selectionBox.end}
            viewport={viewport}
            containerSize={containerSize}
          />
        )}
      </div>

      <CanvasMinimap
        artboards={artboards}
        viewport={viewport}
        onNavigate={setViewportCenter}
      />

      <CanvasZoomControls
        zoom={viewport.zoom}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onZoomFit={handleZoomFit}
      />

      {/* Snap Indicator */}
      <CanvasSnapIndicator
        enabled={snappingEnabled}
        strength={currentStrength}
        isSnapping={isSnapping}
        threshold={threshold}
        onToggle={toggleSnapping}
        onStrengthChange={setSnappingStrength}
      />

      {/* Processing Overlay */}
      {isProcessing && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none z-50">
          <div className="bg-white rounded-xl px-6 py-4 shadow-xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-gray-700 font-medium">Processing...</span>
          </div>
        </div>
      )}
    </div>
  );
}
