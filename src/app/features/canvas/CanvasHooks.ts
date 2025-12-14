'use client';

/**
 * Canvas Custom Hooks
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import type { Point, Viewport, Bounds, Artboard } from './CanvasTypes';
import { screenToCanvas, clamp } from './CanvasUtils';
import {
  calculateSnap,
  type SnapStrength,
  type Guide,
  type SpacingIndicator,
  SNAP_THRESHOLDS,
} from './lib/magneticGuides';

// ==================== Pan Hook ====================

export interface UsePanOptions {
  viewport: Viewport;
  onPan: (delta: Point) => void;
  enabled?: boolean;
}

export function usePan({ viewport, onPan, enabled = true }: UsePanOptions) {
  const [isPanning, setIsPanning] = useState(false);
  const lastPosRef = useRef<Point | null>(null);

  const startPan = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!enabled) return;
    setIsPanning(true);
    lastPosRef.current = { x: e.clientX, y: e.clientY };
  }, [enabled]);

  const updatePan = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!isPanning || !lastPosRef.current) return;
    
    const dx = (e.clientX - lastPosRef.current.x) / viewport.zoom;
    const dy = (e.clientY - lastPosRef.current.y) / viewport.zoom;
    
    onPan({ x: -dx, y: -dy });
    lastPosRef.current = { x: e.clientX, y: e.clientY };
  }, [isPanning, viewport.zoom, onPan]);

  const endPan = useCallback(() => {
    setIsPanning(false);
    lastPosRef.current = null;
  }, []);

  return { isPanning, startPan, updatePan, endPan };
}

// ==================== Zoom Hook ====================

export interface UseZoomOptions {
  viewport: Viewport;
  onZoom: (zoom: number, center?: Point) => void;
  minZoom?: number;
  maxZoom?: number;
}

export function useZoom({
  viewport,
  onZoom,
  minZoom = 0.1,
  maxZoom = 5,
}: UseZoomOptions) {
  const handleWheel = useCallback((e: React.WheelEvent, containerRect: DOMRect) => {
    if (!e.ctrlKey && !e.metaKey) return false;
    
    e.preventDefault();
    const delta = -e.deltaY * 0.001;
    const newZoom = clamp(viewport.zoom * (1 + delta), minZoom, maxZoom);
    
    // Zoom toward cursor position
    const cursorPos = screenToCanvas(e.clientX, e.clientY, viewport, containerRect);
    onZoom(newZoom, cursorPos);
    
    return true;
  }, [viewport, onZoom, minZoom, maxZoom]);

  const zoomIn = useCallback(() => {
    onZoom(clamp(viewport.zoom * 1.2, minZoom, maxZoom));
  }, [viewport.zoom, onZoom, minZoom, maxZoom]);

  const zoomOut = useCallback(() => {
    onZoom(clamp(viewport.zoom / 1.2, minZoom, maxZoom));
  }, [viewport.zoom, onZoom, minZoom, maxZoom]);

  const zoomToFit = useCallback((bounds: Bounds, containerSize: { width: number; height: number }) => {
    const boundsWidth = bounds.right - bounds.left;
    const boundsHeight = bounds.bottom - bounds.top;
    
    const zoomX = containerSize.width / boundsWidth;
    const zoomY = containerSize.height / boundsHeight;
    const newZoom = clamp(Math.min(zoomX, zoomY) * 0.9, minZoom, maxZoom);
    
    const center: Point = {
      x: (bounds.left + bounds.right) / 2,
      y: (bounds.top + bounds.bottom) / 2,
    };
    
    onZoom(newZoom, center);
  }, [onZoom, minZoom, maxZoom]);

  return { handleWheel, zoomIn, zoomOut, zoomToFit };
}

// ==================== Selection Box Hook ====================

export interface UseSelectionBoxOptions {
  viewport: Viewport;
  containerRef: React.RefObject<HTMLDivElement>;
  onSelect: (bounds: Bounds) => void;
}

export function useSelectionBox({ viewport, containerRef, onSelect }: UseSelectionBoxOptions) {
  const [selectionBox, setSelectionBox] = useState<{ start: Point; end: Point } | null>(null);

  const startSelection = useCallback((e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const point = screenToCanvas(e.clientX, e.clientY, viewport, rect);
    setSelectionBox({ start: point, end: point });
  }, [viewport, containerRef]);

  const updateSelection = useCallback((e: React.MouseEvent) => {
    if (!selectionBox || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const point = screenToCanvas(e.clientX, e.clientY, viewport, rect);
    setSelectionBox(prev => prev ? { ...prev, end: point } : null);
  }, [selectionBox, viewport, containerRef]);

  const endSelection = useCallback(() => {
    if (selectionBox) {
      const bounds: Bounds = {
        left: Math.min(selectionBox.start.x, selectionBox.end.x),
        top: Math.min(selectionBox.start.y, selectionBox.end.y),
        right: Math.max(selectionBox.start.x, selectionBox.end.x),
        bottom: Math.max(selectionBox.start.y, selectionBox.end.y),
      };
      
      // Only select if box has meaningful size
      if (bounds.right - bounds.left > 10 && bounds.bottom - bounds.top > 10) {
        onSelect(bounds);
      }
    }
    setSelectionBox(null);
  }, [selectionBox, onSelect]);

  return { selectionBox, startSelection, updateSelection, endSelection };
}

// ==================== Connect Mode Hook ====================

export interface UseConnectModeOptions {
  onConnect: (sourceId: string, targetId: string) => void;
}

export function useConnectMode({ onConnect }: UseConnectModeOptions) {
  const [connectSource, setConnectSource] = useState<string | null>(null);
  const [previewTarget, setPreviewTarget] = useState<Point | null>(null);

  const startConnect = useCallback((sourceId: string) => {
    setConnectSource(sourceId);
  }, []);

  const updatePreview = useCallback((point: Point) => {
    if (connectSource) {
      setPreviewTarget(point);
    }
  }, [connectSource]);

  const endConnect = useCallback((targetId: string | null) => {
    if (connectSource && targetId && targetId !== connectSource) {
      onConnect(connectSource, targetId);
    }
    setConnectSource(null);
    setPreviewTarget(null);
  }, [connectSource, onConnect]);

  const cancelConnect = useCallback(() => {
    setConnectSource(null);
    setPreviewTarget(null);
  }, []);

  return {
    connectSource,
    previewTarget,
    startConnect,
    updatePreview,
    endConnect,
    cancelConnect,
    isConnecting: !!connectSource,
  };
}

// ==================== Drag Hook ====================

export interface UseDragOptions {
  onDrag: (id: string, position: Point) => void;
  viewport: Viewport;
}

export function useDrag({ onDrag, viewport }: UseDragOptions) {
  const [dragState, setDragState] = useState<{
    id: string;
    startPos: Point;
    offset: Point;
  } | null>(null);

  const startDrag = useCallback((id: string, e: React.MouseEvent, artboardPos: Point) => {
    e.stopPropagation();
    setDragState({
      id,
      startPos: artboardPos,
      offset: {
        x: e.clientX / viewport.zoom - artboardPos.x,
        y: e.clientY / viewport.zoom - artboardPos.y,
      },
    });
  }, [viewport.zoom]);

  useEffect(() => {
    if (!dragState) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newPos: Point = {
        x: e.clientX / viewport.zoom - dragState.offset.x,
        y: e.clientY / viewport.zoom - dragState.offset.y,
      };
      onDrag(dragState.id, newPos);
    };

    const handleMouseUp = () => {
      setDragState(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, viewport.zoom, onDrag]);

  return {
    isDragging: !!dragState,
    dragId: dragState?.id ?? null,
    startDrag,
  };
}

// ==================== Drag with Magnetic Guides Hook ====================

export interface UseDragWithGuidesOptions {
  onDrag: (id: string, position: Point) => void;
  viewport: Viewport;
  artboards: Artboard[];
  snappingEnabled?: boolean;
  snappingStrength?: SnapStrength;
  includeGrid?: boolean;
  onGuidesChange?: (guides: Guide[], spacingIndicators: SpacingIndicator[]) => void;
  onDragEnd?: () => void;
}

export function useDragWithGuides({
  onDrag,
  viewport,
  artboards,
  snappingEnabled = true,
  snappingStrength = 'medium',
  includeGrid = true,
  onGuidesChange,
  onDragEnd,
}: UseDragWithGuidesOptions) {
  const [dragState, setDragState] = useState<{
    id: string;
    startPos: Point;
    offset: Point;
  } | null>(null);

  const [guides, setGuides] = useState<Guide[]>([]);
  const [spacingIndicators, setSpacingIndicators] = useState<SpacingIndicator[]>([]);
  const [isSnapping, setIsSnapping] = useState(false);
  const [snapAxis, setSnapAxis] = useState<'x' | 'y' | 'both' | null>(null);
  const [strength, setStrength] = useState<SnapStrength>(snappingStrength);

  // Update strength when prop changes
  useEffect(() => {
    setStrength(snappingStrength);
  }, [snappingStrength]);

  // Shift key listener for strength cycling
  useEffect(() => {
    if (!dragState) return;

    const baseStrength = snappingStrength;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Shift' && !e.repeat) {
        setStrength((prev) => {
          const strengths: SnapStrength[] = ['light', 'medium', 'strong'];
          const currentIndex = strengths.indexOf(prev);
          const nextIndex = (currentIndex + 1) % strengths.length;
          return strengths[nextIndex];
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Shift') {
        setStrength(baseStrength);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [dragState, snappingStrength]);

  const startDrag = useCallback((id: string, e: React.MouseEvent, artboardPos: Point) => {
    e.stopPropagation();
    setDragState({
      id,
      startPos: artboardPos,
      offset: {
        x: e.clientX / viewport.zoom - artboardPos.x,
        y: e.clientY / viewport.zoom - artboardPos.y,
      },
    });
  }, [viewport.zoom]);

  const clearGuides = useCallback(() => {
    setGuides([]);
    setSpacingIndicators([]);
    setIsSnapping(false);
    setSnapAxis(null);
    onGuidesChange?.([], []);
  }, [onGuidesChange]);

  useEffect(() => {
    if (!dragState) return;

    const draggingArtboard = artboards.find((ab) => ab.id === dragState.id);
    if (!draggingArtboard) return;

    const otherArtboards = artboards.filter((ab) => ab.id !== dragState.id);

    const handleMouseMove = (e: MouseEvent) => {
      const rawPos: Point = {
        x: e.clientX / viewport.zoom - dragState.offset.x,
        y: e.clientY / viewport.zoom - dragState.offset.y,
      };

      if (snappingEnabled) {
        const snapResult = calculateSnap({
          draggingArtboard,
          newPosition: rawPos,
          otherArtboards,
          strength,
          enabled: snappingEnabled,
          includeGrid,
        });

        setGuides(snapResult.guides);
        setSpacingIndicators(snapResult.spacingIndicators);
        setIsSnapping(snapResult.isSnapped);
        setSnapAxis(snapResult.snapAxis);
        onGuidesChange?.(snapResult.guides, snapResult.spacingIndicators);
        onDrag(dragState.id, snapResult.snappedPosition);
      } else {
        onDrag(dragState.id, rawPos);
      }
    };

    const handleMouseUp = () => {
      setDragState(null);
      clearGuides();
      onDragEnd?.();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    dragState,
    viewport.zoom,
    artboards,
    snappingEnabled,
    strength,
    includeGrid,
    onDrag,
    onGuidesChange,
    onDragEnd,
    clearGuides,
  ]);

  return {
    isDragging: !!dragState,
    dragId: dragState?.id ?? null,
    startDrag,
    guides,
    spacingIndicators,
    isSnapping,
    snapAxis,
    strength,
    threshold: SNAP_THRESHOLDS[strength],
    clearGuides,
  };
}

// ==================== Keyboard Shortcuts Hook ====================

export interface UseCanvasShortcutsOptions {
  onToolChange: (tool: string) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  onDelete: () => void;
  onEscape: () => void;
  enabled?: boolean;
}

export function useCanvasShortcuts({
  onToolChange,
  onZoomIn,
  onZoomOut,
  onZoomFit,
  onDelete,
  onEscape,
  enabled = true,
}: UseCanvasShortcutsOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when typing
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      const isMod = e.ctrlKey || e.metaKey;

      switch (e.key.toLowerCase()) {
        case 'v':
          if (!isMod) onToolChange('select');
          break;
        case 'h':
          if (!isMod) onToolChange('pan');
          break;
        case 'a':
          if (!isMod) onToolChange('add-artboard');
          break;
        case 'c':
          if (!isMod) onToolChange('connect');
          break;
        case ' ':
          e.preventDefault();
          onToolChange('pan');
          break;
        case '=':
        case '+':
          if (isMod) { e.preventDefault(); onZoomIn(); }
          break;
        case '-':
          if (isMod) { e.preventDefault(); onZoomOut(); }
          break;
        case '0':
          if (isMod) { e.preventDefault(); onZoomFit(); }
          break;
        case 'delete':
        case 'backspace':
          onDelete();
          break;
        case 'escape':
          onEscape();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onToolChange, onZoomIn, onZoomOut, onZoomFit, onDelete, onEscape]);
}




