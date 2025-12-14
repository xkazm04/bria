'use client';

/**
 * Canvas Interactions Hook
 * Handles all mouse and keyboard interactions for the canvas
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import type { Point, Size, ViewportState, CanvasTool, PendingConnection, Bounds } from './CanvasTypes';
import { screenToCanvas, clampZoom } from './CanvasUtils';

interface UseCanvasInteractionsProps {
  viewport: ViewportState;
  containerSize: Size;
  tool: CanvasTool;
  onPan: (delta: Point) => void;
  onZoom: (zoom: number) => void;
  onAddArtboard: (position: Point) => void;
  onSelectInBounds: (bounds: Bounds) => void;
  onClearSelection: () => void;
  onSetTool: (tool: CanvasTool) => void;
  onZoomToFit: () => void;
  onDeleteSelected: () => void;
}

interface InteractionState {
  isPanning: boolean;
  selectionBox: { start: Point; end: Point } | null;
  pendingConnection: PendingConnection | null;
}

export function useCanvasInteractions({
  viewport,
  containerSize,
  tool,
  onPan,
  onZoom,
  onAddArtboard,
  onSelectInBounds,
  onClearSelection,
  onSetTool,
  onZoomToFit,
  onDeleteSelected,
}: UseCanvasInteractionsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<InteractionState>({
    isPanning: false,
    selectionBox: null,
    pendingConnection: null,
  });
  const [dragStart, setDragStart] = useState<Point | null>(null);

  // Convert screen to canvas coords
  const toCanvas = useCallback((screenX: number, screenY: number): Point => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    return screenToCanvas(
      screenX,
      screenY,
      viewport,
      rect
    );
  }, [viewport]);

  // Handle wheel (zoom + pan)
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();

    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const delta = -e.deltaY * 0.001;
      onZoom(clampZoom(viewport.zoom * (1 + delta)));
    } else {
      // Pan
      onPan({
        x: e.deltaX / viewport.zoom,
        y: e.deltaY / viewport.zoom,
      });
    }
  }, [viewport.zoom, onPan, onZoom]);

  // Handle mouse down on canvas background
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only handle clicks on the canvas itself, not on artboards
    if (e.target !== e.currentTarget) return;
    if (e.button !== 0 && e.button !== 1) return;

    const canvasPoint = toCanvas(e.clientX, e.clientY);

    // Middle mouse or Alt+Left = pan
    if (tool === 'pan' || e.button === 1 || (e.button === 0 && e.altKey)) {
      setState(s => ({ ...s, isPanning: true }));
      setDragStart({ x: e.clientX, y: e.clientY });
      return;
    }

    // Add artboard tool
    if (tool === 'add-artboard' && e.button === 0) {
      onAddArtboard(canvasPoint);
      onSetTool('select');
      return;
    }

    // Select tool - start selection box
    if (tool === 'select' && e.button === 0) {
      if (!e.shiftKey) {
        onClearSelection();
      }
      setState(s => ({
        ...s,
        selectionBox: { start: canvasPoint, end: canvasPoint },
      }));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  }, [tool, toCanvas, onAddArtboard, onSetTool, onClearSelection]);

  // Handle mouse move
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (state.isPanning && dragStart) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      onPan({ x: -dx / viewport.zoom, y: -dy / viewport.zoom });
      setDragStart({ x: e.clientX, y: e.clientY });
      return;
    }

    if (state.selectionBox) {
      const canvasPoint = toCanvas(e.clientX, e.clientY);
      setState(s => ({
        ...s,
        selectionBox: s.selectionBox ? { ...s.selectionBox, end: canvasPoint } : null,
      }));
      return;
    }

    if (state.pendingConnection) {
      const canvasPoint = toCanvas(e.clientX, e.clientY);
      setState(s => ({
        ...s,
        pendingConnection: s.pendingConnection
          ? { ...s.pendingConnection, currentPoint: canvasPoint }
          : null,
      }));
    }
  }, [state, dragStart, viewport.zoom, onPan, toCanvas]);

  // Handle mouse up
  const handleMouseUp = useCallback(() => {
    if (state.selectionBox) {
      const { start, end } = state.selectionBox;
      const bounds: Bounds = {
        left: Math.min(start.x, end.x),
        top: Math.min(start.y, end.y),
        right: Math.max(start.x, end.x),
        bottom: Math.max(start.y, end.y),
      };

      // Only select if box has some size
      if (bounds.right - bounds.left > 10 && bounds.bottom - bounds.top > 10) {
        onSelectInBounds(bounds);
      }
    }

    setState(s => ({
      ...s,
      isPanning: false,
      selectionBox: null,
    }));
    setDragStart(null);
  }, [state.selectionBox, onSelectInBounds]);

  // Handle double click to add artboard
  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    if (e.target !== e.currentTarget) return;
    const canvasPoint = toCanvas(e.clientX, e.clientY);
    onAddArtboard(canvasPoint);
  }, [toCanvas, onAddArtboard]);

  // Start pending connection
  const startConnection = useCallback((sourceId: string, sourcePoint: Point) => {
    setState(s => ({
      ...s,
      pendingConnection: {
        sourceId,
        sourceAnchor: sourcePoint,
        currentPosition: sourcePoint,
      },
    }));
  }, []);

  // Complete or cancel pending connection
  const completeConnection = useCallback((targetId?: string) => {
    const pending = state.pendingConnection;
    setState(s => ({ ...s, pendingConnection: null }));
    
    if (pending && targetId && targetId !== pending.sourceId) {
      return { sourceId: pending.sourceId, targetId };
    }
    return null;
  }, [state.pendingConnection]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'v':
          onSetTool('select');
          break;
        case 'h':
          onSetTool('pan');
          break;
        case 'a':
          if (!e.ctrlKey && !e.metaKey) {
            onSetTool('add-artboard');
          }
          break;
        case 'c':
          if (!e.ctrlKey && !e.metaKey) {
            onSetTool('connect');
          }
          break;
        case ' ':
          e.preventDefault();
          onSetTool(tool === 'pan' ? 'select' : 'pan');
          break;
        case 'escape':
          onClearSelection();
          onSetTool('select');
          setState(s => ({ ...s, pendingConnection: null }));
          break;
        case 'delete':
        case 'backspace':
          onDeleteSelected();
          break;
        case '0':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            onZoomToFit();
          }
          break;
        case '=':
        case '+':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            onZoom(clampZoom(viewport.zoom * 1.25));
          }
          break;
        case '-':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            onZoom(clampZoom(viewport.zoom / 1.25));
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tool, viewport.zoom, onSetTool, onZoom, onZoomToFit, onClearSelection, onDeleteSelected]);

  // Get cursor style
  const getCursor = useCallback(() => {
    if (state.isPanning) return 'grabbing';
    if (tool === 'pan') return 'grab';
    if (tool === 'add-artboard') return 'crosshair';
    if (tool === 'connect') return 'crosshair';
    return 'default';
  }, [tool, state.isPanning]);

  return {
    containerRef,
    state,
    handlers: {
      onWheel: handleWheel,
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseUp,
      onDoubleClick: handleDoubleClick,
    },
    getCursor,
    startConnection,
    completeConnection,
  };
}
