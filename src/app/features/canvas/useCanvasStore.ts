/**
 * Simplified Canvas Store Hook
 * Re-exports from the infinite-canvas store with proper typing
 */

import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import {
  useInfiniteCanvasStore,
  useArtboardsArray,
  useConnectionsArray,
} from '../infinite-canvas/lib/store';
import type { Point, ArtboardRole, ConnectionType, CanvasTool, ViewportState } from './CanvasTypes';

export function useCanvasStore() {
  const store = useInfiniteCanvasStore(
    useShallow((state) => ({
      viewport: state.viewport,
      tool: state.tool,
      selectedArtboardIds: state.selectedArtboardIds,
      activeArtboardId: state.activeArtboardId,
      isProcessing: state.isProcessing,
    }))
  );

  const actions = useInfiniteCanvasStore(
    useShallow((state) => ({
      setViewportCenter: state.setViewportCenter,
      setViewportZoom: state.setViewportZoom,
      panViewport: state.panViewport,
      zoomToFit: state.zoomToFit,
      addArtboard: state.addArtboard,
      moveArtboard: state.moveArtboard,
      resizeArtboard: state.resizeArtboard,
      removeArtboard: state.removeArtboard,
      selectArtboard: state.selectArtboard,
      clearSelection: state.clearSelection,
      selectAllInBounds: state.selectAllInBounds,
      setActiveArtboard: state.setActiveArtboard,
      setTool: state.setTool,
      addConnection: state.addConnection,
      removeConnection: state.removeConnection,
      setArtboardImage: state.setArtboardImage,
      setArtboardRole: state.setArtboardRole,
      setArtboardLabel: state.setArtboardLabel,
      duplicateArtboard: state.duplicateArtboard,
    }))
  );

  const artboards = useArtboardsArray();
  const connections = useConnectionsArray();

  return {
    ...store,
    ...actions,
    artboards,
    connections,
  };
}

export type CanvasStoreReturn = ReturnType<typeof useCanvasStore>;
