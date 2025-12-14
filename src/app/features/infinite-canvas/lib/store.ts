/**
 * Zustand Store for Infinite Canvas State Management
 */

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type {
  InfiniteCanvasState,
  Artboard,
  Connection,
  CharacterReference,
  Point,
  Size,
  Viewport,
  CanvasTool,
  ArtboardRole,
  ArtboardStatus,
  ConnectionType,
  SpatialRelationship,
  AddArtboardOptions,
  DEFAULT_ARTBOARD_SIZE,
} from './types';
import type { FIBOStructuredPrompt, HistoryEntry } from '@/lib/types';

// ==================== Helpers ====================

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const createDefaultArtboard = (options: AddArtboardOptions = {}): Artboard => {
  const now = Date.now();
  return {
    id: generateId(),
    transform: {
      position: options.position || { x: 0, y: 0 },
      scale: 1,
      rotation: 0,
    },
    size: options.size || { width: 512, height: 512 },
    image: options.image || null,
    originalImage: options.image || null,
    structuredPrompt: null,
    metadata: {
      role: options.role || 'generic',
      label: options.label || 'New Artboard',
      tags: [],
      zIndex: now,
    },
    status: options.image ? 'ready' : 'empty',
    history: [],
    historyIndex: -1,
    createdAt: now,
    updatedAt: now,
  };
};

// ==================== Initial State ====================

const createInitialState = (): InfiniteCanvasState => ({
  viewport: {
    center: { x: 0, y: 0 },
    zoom: 1,
    bounds: { left: -5000, top: -5000, right: 5000, bottom: 5000 },
  },
  artboards: {},
  connections: {},
  characterRefs: {},
  selectedArtboardIds: [],
  activeArtboardId: null,
  tool: 'select',
  isProcessing: false,
  processingArtboardId: null,
  currentOperation: null,
  error: null,
  spatialRelationships: [],
  lastAnalyzedAt: null,
});

// ==================== Store Interface ====================

interface InfiniteCanvasStore extends InfiniteCanvasState {
  // Viewport Actions
  setViewportCenter: (center: Point) => void;
  setViewportZoom: (zoom: number) => void;
  panViewport: (delta: Point) => void;
  zoomToFit: () => void;
  zoomToArtboard: (artboardId: string) => void;

  // Artboard CRUD
  addArtboard: (options?: AddArtboardOptions) => string;
  updateArtboard: (id: string, updates: Partial<Artboard>) => void;
  removeArtboard: (id: string) => void;
  duplicateArtboard: (id: string) => string | null;

  // Artboard Image
  setArtboardImage: (id: string, image: string, operation?: string) => void;
  setArtboardStructuredPrompt: (id: string, prompt: FIBOStructuredPrompt | null) => void;
  clearArtboard: (id: string) => void;

  // Artboard Metadata
  setArtboardRole: (id: string, role: ArtboardRole) => void;
  setArtboardLabel: (id: string, label: string) => void;
  setArtboardStatus: (id: string, status: ArtboardStatus, error?: string) => void;

  // Artboard Transform
  moveArtboard: (id: string, position: Point) => void;
  resizeArtboard: (id: string, size: Size) => void;

  // Artboard History
  undoArtboard: (id: string) => void;
  redoArtboard: (id: string) => void;
  canUndoArtboard: (id: string) => boolean;
  canRedoArtboard: (id: string) => boolean;

  // Selection
  selectArtboard: (id: string, addToSelection?: boolean) => void;
  deselectArtboard: (id: string) => void;
  clearSelection: () => void;
  selectAllInBounds: (bounds: { left: number; top: number; right: number; bottom: number }) => void;
  setActiveArtboard: (id: string | null) => void;

  // Connection CRUD
  addConnection: (sourceId: string, targetId: string, type: ConnectionType) => string;
  removeConnection: (id: string) => void;
  getConnectionsBetween: (id1: string, id2: string) => Connection[];
  getArtboardConnections: (artboardId: string) => Connection[];

  // Character References
  addCharacterRef: (name: string, description: string, referenceImages?: string[]) => string;
  updateCharacterRef: (id: string, updates: Partial<CharacterReference>) => void;
  removeCharacterRef: (id: string) => void;
  linkArtboardToCharacter: (artboardId: string, characterId: string) => void;
  unlinkArtboardFromCharacter: (artboardId: string, characterId: string) => void;

  // Tools
  setTool: (tool: CanvasTool) => void;

  // Processing State
  setProcessing: (isProcessing: boolean, artboardId?: string | null, operation?: string | null) => void;
  setError: (error: string | null) => void;

  // Spatial Analysis
  updateSpatialRelationships: () => void;
  getSuggestedComposite: () => { character?: Artboard; background?: Artboard } | null;

  // Getters
  getArtboard: (id: string) => Artboard | undefined;
  getArtboardsByRole: (role: ArtboardRole) => Artboard[];
  getSelectedArtboards: () => Artboard[];
  getActiveArtboard: () => Artboard | null;
  getStoryboardFrames: () => Artboard[];

  // Reset
  reset: () => void;
}

// ==================== Store Implementation ====================

export const useInfiniteCanvasStore = create<InfiniteCanvasStore>()(
  subscribeWithSelector((set, get) => ({
    ...createInitialState(),

    // Viewport Actions
    setViewportCenter: (center) => set({ viewport: { ...get().viewport, center } }),

    setViewportZoom: (zoom) => {
      const clampedZoom = Math.max(0.1, Math.min(5, zoom));
      set({ viewport: { ...get().viewport, zoom: clampedZoom } });
    },

    panViewport: (delta) => {
      const { viewport } = get();
      set({
        viewport: {
          ...viewport,
          center: {
            x: viewport.center.x + delta.x,
            y: viewport.center.y + delta.y,
          },
        },
      });
    },

    zoomToFit: () => {
      const { artboards, viewport } = get();
      const artboardList = Object.values(artboards);

      if (artboardList.length === 0) {
        set({ viewport: { ...viewport, center: { x: 0, y: 0 }, zoom: 1 } });
        return;
      }

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

      artboardList.forEach((ab) => {
        const left = ab.transform.position.x;
        const top = ab.transform.position.y;
        const right = left + ab.size.width;
        const bottom = top + ab.size.height;

        minX = Math.min(minX, left);
        minY = Math.min(minY, top);
        maxX = Math.max(maxX, right);
        maxY = Math.max(maxY, bottom);
      });

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const width = maxX - minX + 200; // Padding
      const height = maxY - minY + 200;

      // Assume viewport is about 1000x700 - this should be passed in from component
      const zoom = Math.min(1, Math.min(1000 / width, 700 / height));

      set({
        viewport: {
          ...viewport,
          center: { x: centerX, y: centerY },
          zoom: Math.max(0.1, zoom),
        },
      });
    },

    zoomToArtboard: (artboardId) => {
      const artboard = get().artboards[artboardId];
      if (!artboard) return;

      const centerX = artboard.transform.position.x + artboard.size.width / 2;
      const centerY = artboard.transform.position.y + artboard.size.height / 2;

      set({
        viewport: {
          ...get().viewport,
          center: { x: centerX, y: centerY },
          zoom: 1,
        },
      });
    },

    // Artboard CRUD
    addArtboard: (options = {}) => {
      const artboard = createDefaultArtboard(options);
      set((state) => ({
        artboards: { ...state.artboards, [artboard.id]: artboard },
        activeArtboardId: artboard.id,
        selectedArtboardIds: [artboard.id],
      }));
      return artboard.id;
    },

    updateArtboard: (id, updates) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: { ...artboard, ...updates, updatedAt: Date.now() },
          },
        };
      });
    },

    removeArtboard: (id) => {
      set((state) => {
        const { [id]: removed, ...remaining } = state.artboards;

        // Also remove any connections involving this artboard
        const filteredConnections = Object.fromEntries(
          Object.entries(state.connections).filter(
            ([, conn]) => conn.sourceId !== id && conn.targetId !== id
          )
        );

        return {
          artboards: remaining,
          connections: filteredConnections,
          selectedArtboardIds: state.selectedArtboardIds.filter((aid) => aid !== id),
          activeArtboardId: state.activeArtboardId === id ? null : state.activeArtboardId,
        };
      });
    },

    duplicateArtboard: (id) => {
      const original = get().artboards[id];
      if (!original) return null;

      const newArtboard = createDefaultArtboard({
        position: {
          x: original.transform.position.x + 50,
          y: original.transform.position.y + 50,
        },
        size: original.size,
        role: original.metadata.role,
        label: `${original.metadata.label} (copy)`,
        image: original.image || undefined,
      });

      newArtboard.structuredPrompt = original.structuredPrompt;
      newArtboard.metadata = { ...original.metadata, label: `${original.metadata.label} (copy)` };

      set((state) => ({
        artboards: { ...state.artboards, [newArtboard.id]: newArtboard },
        selectedArtboardIds: [newArtboard.id],
        activeArtboardId: newArtboard.id,
      }));

      return newArtboard.id;
    },

    // Artboard Image
    setArtboardImage: (id, image, operation = 'Update') => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        const historyEntry: HistoryEntry = {
          image,
          structuredPrompt: artboard.structuredPrompt,
          operation,
          timestamp: Date.now(),
        };

        const newHistory = [
          ...artboard.history.slice(0, artboard.historyIndex + 1),
          historyEntry,
        ];

        return {
          artboards: {
            ...state.artboards,
            [id]: {
              ...artboard,
              image,
              originalImage: artboard.originalImage || image,
              history: newHistory,
              historyIndex: newHistory.length - 1,
              status: 'ready',
              updatedAt: Date.now(),
            },
          },
        };
      });
    },

    setArtboardStructuredPrompt: (id, prompt) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: { ...artboard, structuredPrompt: prompt, updatedAt: Date.now() },
          },
        };
      });
    },

    clearArtboard: (id) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: {
              ...artboard,
              image: null,
              originalImage: null,
              structuredPrompt: null,
              history: [],
              historyIndex: -1,
              status: 'empty',
              updatedAt: Date.now(),
            },
          },
        };
      });
    },

    // Artboard Metadata
    setArtboardRole: (id, role) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: {
              ...artboard,
              metadata: { ...artboard.metadata, role },
              updatedAt: Date.now(),
            },
          },
        };
      });
    },

    setArtboardLabel: (id, label) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: {
              ...artboard,
              metadata: { ...artboard.metadata, label },
              updatedAt: Date.now(),
            },
          },
        };
      });
    },

    setArtboardStatus: (id, status, error) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: { ...artboard, status, error, updatedAt: Date.now() },
          },
        };
      });
    },

    // Artboard Transform
    moveArtboard: (id, position) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: {
              ...artboard,
              transform: { ...artboard.transform, position },
              updatedAt: Date.now(),
            },
          },
        };
      });
    },

    resizeArtboard: (id, size) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard) return state;

        return {
          artboards: {
            ...state.artboards,
            [id]: { ...artboard, size, updatedAt: Date.now() },
          },
        };
      });
    },

    // Artboard History
    undoArtboard: (id) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard || artboard.historyIndex <= 0) return state;

        const newIndex = artboard.historyIndex - 1;
        const previousEntry = artboard.history[newIndex];

        return {
          artboards: {
            ...state.artboards,
            [id]: {
              ...artboard,
              image: previousEntry.image,
              structuredPrompt: previousEntry.structuredPrompt,
              historyIndex: newIndex,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },

    redoArtboard: (id) => {
      set((state) => {
        const artboard = state.artboards[id];
        if (!artboard || artboard.historyIndex >= artboard.history.length - 1) return state;

        const newIndex = artboard.historyIndex + 1;
        const nextEntry = artboard.history[newIndex];

        return {
          artboards: {
            ...state.artboards,
            [id]: {
              ...artboard,
              image: nextEntry.image,
              structuredPrompt: nextEntry.structuredPrompt,
              historyIndex: newIndex,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },

    canUndoArtboard: (id) => {
      const artboard = get().artboards[id];
      return artboard ? artboard.historyIndex > 0 : false;
    },

    canRedoArtboard: (id) => {
      const artboard = get().artboards[id];
      return artboard ? artboard.historyIndex < artboard.history.length - 1 : false;
    },

    // Selection
    selectArtboard: (id, addToSelection = false) => {
      set((state) => {
        const newSelection = addToSelection
          ? state.selectedArtboardIds.includes(id)
            ? state.selectedArtboardIds
            : [...state.selectedArtboardIds, id]
          : [id];

        return {
          selectedArtboardIds: newSelection,
          activeArtboardId: id,
        };
      });
    },

    deselectArtboard: (id) => {
      set((state) => ({
        selectedArtboardIds: state.selectedArtboardIds.filter((aid) => aid !== id),
        activeArtboardId: state.activeArtboardId === id ? null : state.activeArtboardId,
      }));
    },

    clearSelection: () => {
      set({ selectedArtboardIds: [], activeArtboardId: null });
    },

    selectAllInBounds: (bounds) => {
      const { artboards } = get();
      const inBounds = Object.values(artboards).filter((ab) => {
        const left = ab.transform.position.x;
        const top = ab.transform.position.y;
        const right = left + ab.size.width;
        const bottom = top + ab.size.height;

        return (
          left < bounds.right &&
          right > bounds.left &&
          top < bounds.bottom &&
          bottom > bounds.top
        );
      });

      set({
        selectedArtboardIds: inBounds.map((ab) => ab.id),
        activeArtboardId: inBounds.length > 0 ? inBounds[0].id : null,
      });
    },

    setActiveArtboard: (id) => {
      set({ activeArtboardId: id });
    },

    // Connection CRUD
    addConnection: (sourceId, targetId, type) => {
      const id = generateId();
      const connection: Connection = {
        id,
        sourceId,
        targetId,
        type,
        metadata: {},
        createdAt: Date.now(),
      };

      set((state) => ({
        connections: { ...state.connections, [id]: connection },
      }));

      return id;
    },

    removeConnection: (id) => {
      set((state) => {
        const { [id]: removed, ...remaining } = state.connections;
        return { connections: remaining };
      });
    },

    getConnectionsBetween: (id1, id2) => {
      const { connections } = get();
      return Object.values(connections).filter(
        (c) =>
          (c.sourceId === id1 && c.targetId === id2) ||
          (c.sourceId === id2 && c.targetId === id1)
      );
    },

    getArtboardConnections: (artboardId) => {
      const { connections } = get();
      return Object.values(connections).filter(
        (c) => c.sourceId === artboardId || c.targetId === artboardId
      );
    },

    // Character References
    addCharacterRef: (name, description, referenceImages = []) => {
      const id = generateId();
      const now = Date.now();
      const character: CharacterReference = {
        id,
        name,
        description,
        referenceImages,
        consistencyFeatures: {},
        artboardIds: [],
        createdAt: now,
        updatedAt: now,
      };

      set((state) => ({
        characterRefs: { ...state.characterRefs, [id]: character },
      }));

      return id;
    },

    updateCharacterRef: (id, updates) => {
      set((state) => {
        const character = state.characterRefs[id];
        if (!character) return state;

        return {
          characterRefs: {
            ...state.characterRefs,
            [id]: { ...character, ...updates, updatedAt: Date.now() },
          },
        };
      });
    },

    removeCharacterRef: (id) => {
      set((state) => {
        const { [id]: removed, ...remaining } = state.characterRefs;

        // Also remove character association from artboards
        const updatedArtboards = { ...state.artboards };
        Object.values(updatedArtboards).forEach((ab) => {
          if (ab.metadata.characterId === id) {
            updatedArtboards[ab.id] = {
              ...ab,
              metadata: { ...ab.metadata, characterId: undefined },
            };
          }
        });

        return { characterRefs: remaining, artboards: updatedArtboards };
      });
    },

    linkArtboardToCharacter: (artboardId, characterId) => {
      set((state) => {
        const artboard = state.artboards[artboardId];
        const character = state.characterRefs[characterId];
        if (!artboard || !character) return state;

        return {
          artboards: {
            ...state.artboards,
            [artboardId]: {
              ...artboard,
              metadata: { ...artboard.metadata, characterId },
            },
          },
          characterRefs: {
            ...state.characterRefs,
            [characterId]: {
              ...character,
              artboardIds: character.artboardIds.includes(artboardId)
                ? character.artboardIds
                : [...character.artboardIds, artboardId],
            },
          },
        };
      });
    },

    unlinkArtboardFromCharacter: (artboardId, characterId) => {
      set((state) => {
        const artboard = state.artboards[artboardId];
        const character = state.characterRefs[characterId];
        if (!artboard || !character) return state;

        return {
          artboards: {
            ...state.artboards,
            [artboardId]: {
              ...artboard,
              metadata: { ...artboard.metadata, characterId: undefined },
            },
          },
          characterRefs: {
            ...state.characterRefs,
            [characterId]: {
              ...character,
              artboardIds: character.artboardIds.filter((id) => id !== artboardId),
            },
          },
        };
      });
    },

    // Tools
    setTool: (tool) => set({ tool }),

    // Processing State
    setProcessing: (isProcessing, artboardId = null, operation = null) => {
      set({
        isProcessing,
        processingArtboardId: artboardId,
        currentOperation: operation,
        error: isProcessing ? null : get().error,
      });
    },

    setError: (error) => set({ error, isProcessing: false }),

    // Spatial Analysis
    updateSpatialRelationships: () => {
      const { artboards } = get();
      const artboardList = Object.values(artboards);
      const relationships: SpatialRelationship[] = [];

      // Calculate relationships between all pairs
      for (let i = 0; i < artboardList.length; i++) {
        for (let j = i + 1; j < artboardList.length; j++) {
          const a = artboardList[i];
          const b = artboardList[j];

          const aCenterX = a.transform.position.x + a.size.width / 2;
          const aCenterY = a.transform.position.y + a.size.height / 2;
          const bCenterX = b.transform.position.x + b.size.width / 2;
          const bCenterY = b.transform.position.y + b.size.height / 2;

          const dx = bCenterX - aCenterX;
          const dy = bCenterY - aCenterY;
          const distance = Math.sqrt(dx * dx + dy * dy);

          // Determine spatial type
          let spatialType: SpatialRelationship['spatialType'];
          const angle = Math.atan2(dy, dx) * (180 / Math.PI);

          // Check for overlap
          const aLeft = a.transform.position.x;
          const aRight = aLeft + a.size.width;
          const aTop = a.transform.position.y;
          const aBottom = aTop + a.size.height;
          const bLeft = b.transform.position.x;
          const bRight = bLeft + b.size.width;
          const bTop = b.transform.position.y;
          const bBottom = bTop + b.size.height;

          const overlapping =
            aLeft < bRight && aRight > bLeft && aTop < bBottom && aBottom > bTop;

          if (overlapping) {
            spatialType = 'overlapping';
          } else if (distance < 200) {
            spatialType = 'near';
          } else if (distance > 800) {
            spatialType = 'far';
          } else if (angle > -45 && angle <= 45) {
            spatialType = 'right';
          } else if (angle > 45 && angle <= 135) {
            spatialType = 'below';
          } else if (angle > -135 && angle <= -45) {
            spatialType = 'above';
          } else {
            spatialType = 'left';
          }

          // Suggest intent based on roles
          let suggestedIntent: SpatialRelationship['suggestedIntent'];
          if (
            (a.metadata.role === 'character' && b.metadata.role === 'background') ||
            (a.metadata.role === 'background' && b.metadata.role === 'character')
          ) {
            suggestedIntent = 'composite';
          } else if (a.metadata.role === 'reference' || b.metadata.role === 'reference') {
            suggestedIntent = 'reference';
          } else if (
            a.metadata.role === 'storyboard' &&
            b.metadata.role === 'storyboard'
          ) {
            suggestedIntent = 'sequence';
          }

          relationships.push({
            sourceId: a.id,
            targetId: b.id,
            spatialType,
            distance,
            suggestedIntent,
          });
        }
      }

      set({ spatialRelationships: relationships, lastAnalyzedAt: Date.now() });
    },

    getSuggestedComposite: () => {
      const { artboards, spatialRelationships } = get();

      // Find a character and background pair that are near each other
      const compositeRel = spatialRelationships.find(
        (rel) => rel.suggestedIntent === 'composite' && rel.distance < 500
      );

      if (!compositeRel) return null;

      const a = artboards[compositeRel.sourceId];
      const b = artboards[compositeRel.targetId];

      if (a.metadata.role === 'character') {
        return { character: a, background: b };
      } else {
        return { character: b, background: a };
      }
    },

    // Getters
    getArtboard: (id) => get().artboards[id],

    getArtboardsByRole: (role) => {
      return Object.values(get().artboards).filter((ab) => ab.metadata.role === role);
    },

    getSelectedArtboards: () => {
      const { artboards, selectedArtboardIds } = get();
      return selectedArtboardIds.map((id) => artboards[id]).filter(Boolean);
    },

    getActiveArtboard: () => {
      const { artboards, activeArtboardId } = get();
      return activeArtboardId ? artboards[activeArtboardId] || null : null;
    },

    getStoryboardFrames: () => {
      return Object.values(get().artboards)
        .filter((ab) => ab.metadata.role === 'storyboard')
        .sort((a, b) => (a.metadata.frameIndex || 0) - (b.metadata.frameIndex || 0));
    },

    // Reset
    reset: () => set(createInitialState()),
  }))
);

// ==================== Selector Hooks ====================

export const useActiveArtboard = () =>
  useInfiniteCanvasStore((state) => {
    const id = state.activeArtboardId;
    return id ? state.artboards[id] : null;
  });

// Use useShallow to prevent infinite loops from Object.values creating new array references
export const useArtboardsArray = () =>
  useInfiniteCanvasStore(
    useShallow((state) => Object.values(state.artboards))
  );

export const useConnectionsArray = () =>
  useInfiniteCanvasStore(
    useShallow((state) => Object.values(state.connections))
  );

export const useCharacterRefsArray = () =>
  useInfiniteCanvasStore(
    useShallow((state) => Object.values(state.characterRefs))
  );
