/**
 * Editor State Management with Zustand
 */

import { create } from 'zustand';
import type {
  CanvasState,
  EditorState,
  FIBOStructuredPrompt,
  HistoryEntry,
  DesignVariant
} from './types';

// ==================== Initial States ====================

const createInitialCanvasState = (id: 'A' | 'B'): CanvasState => ({
  id,
  image: null,
  originalImage: null,
  structuredPrompt: null,
  history: [],
  historyIndex: -1,
  isLoading: false,
});

interface EditorStore extends EditorState {
  // Canvas Actions
  setCanvasImage: (canvas: 'A' | 'B', image: string, operation?: string) => void;
  setCanvasLoading: (canvas: 'A' | 'B', isLoading: boolean) => void;
  setStructuredPrompt: (canvas: 'A' | 'B', prompt: FIBOStructuredPrompt | null) => void;
  clearCanvas: (canvas: 'A' | 'B') => void;
  resetCanvas: (canvas: 'A' | 'B') => void;

  // Active Canvas
  setActiveCanvas: (canvas: 'A' | 'B') => void;

  // Output Preview
  setOutputPreview: (image: string | null) => void;

  // Processing State
  setProcessing: (isProcessing: boolean, operation?: string | null) => void;
  setError: (error: string | null) => void;

  // History Actions
  undo: (canvas: 'A' | 'B') => void;
  redo: (canvas: 'A' | 'B') => void;
  canUndo: (canvas: 'A' | 'B') => boolean;
  canRedo: (canvas: 'A' | 'B') => boolean;

  // Design Variant
  designVariant: DesignVariant;
  setDesignVariant: (variant: DesignVariant) => void;

  // Reset
  reset: () => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  // Initial State
  canvasA: createInitialCanvasState('A'),
  canvasB: createInitialCanvasState('B'),
  activeCanvas: 'A',
  outputPreview: null,
  isProcessing: false,
  currentOperation: null,
  error: null,
  designVariant: 'dark-studio',

  // Canvas Actions
  setCanvasImage: (canvas, image, operation = 'Update') => {
    set((state) => {
      const canvasKey = canvas === 'A' ? 'canvasA' : 'canvasB';
      const currentCanvas = state[canvasKey];

      // Create history entry
      const historyEntry: HistoryEntry = {
        image,
        structuredPrompt: currentCanvas.structuredPrompt,
        operation,
        timestamp: Date.now(),
      };

      // Trim forward history if we're not at the end
      const newHistory = [
        ...currentCanvas.history.slice(0, currentCanvas.historyIndex + 1),
        historyEntry,
      ];

      return {
        [canvasKey]: {
          ...currentCanvas,
          image,
          originalImage: currentCanvas.originalImage || image,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        },
      };
    });
  },

  setCanvasLoading: (canvas, isLoading) => {
    set((state) => {
      const canvasKey = canvas === 'A' ? 'canvasA' : 'canvasB';
      return {
        [canvasKey]: {
          ...state[canvasKey],
          isLoading,
        },
      };
    });
  },

  setStructuredPrompt: (canvas, prompt) => {
    set((state) => {
      const canvasKey = canvas === 'A' ? 'canvasA' : 'canvasB';
      return {
        [canvasKey]: {
          ...state[canvasKey],
          structuredPrompt: prompt,
        },
      };
    });
  },

  clearCanvas: (canvas) => {
    set((state) => ({
      [canvas === 'A' ? 'canvasA' : 'canvasB']: createInitialCanvasState(canvas),
    }));
  },

  resetCanvas: (canvas) => {
    set((state) => {
      const canvasKey = canvas === 'A' ? 'canvasA' : 'canvasB';
      const currentCanvas = state[canvasKey];

      // If there's an original image, reset to it
      if (currentCanvas.originalImage) {
        return {
          [canvasKey]: {
            ...currentCanvas,
            image: currentCanvas.originalImage,
            historyIndex: 0,
          },
        };
      }
      return state;
    });
  },

  // Active Canvas
  setActiveCanvas: (canvas) => set({ activeCanvas: canvas }),

  // Output Preview
  setOutputPreview: (image) => set({ outputPreview: image }),

  // Processing State
  setProcessing: (isProcessing, operation = null) => set({
    isProcessing,
    currentOperation: operation,
    error: isProcessing ? null : get().error,
  }),

  setError: (error) => set({ error, isProcessing: false }),

  // History Actions
  undo: (canvas) => {
    set((state) => {
      const canvasKey = canvas === 'A' ? 'canvasA' : 'canvasB';
      const currentCanvas = state[canvasKey];

      if (currentCanvas.historyIndex <= 0) return state;

      const newIndex = currentCanvas.historyIndex - 1;
      const previousEntry = currentCanvas.history[newIndex];

      return {
        [canvasKey]: {
          ...currentCanvas,
          image: previousEntry.image,
          structuredPrompt: previousEntry.structuredPrompt,
          historyIndex: newIndex,
        },
      };
    });
  },

  redo: (canvas) => {
    set((state) => {
      const canvasKey = canvas === 'A' ? 'canvasA' : 'canvasB';
      const currentCanvas = state[canvasKey];

      if (currentCanvas.historyIndex >= currentCanvas.history.length - 1) return state;

      const newIndex = currentCanvas.historyIndex + 1;
      const nextEntry = currentCanvas.history[newIndex];

      return {
        [canvasKey]: {
          ...currentCanvas,
          image: nextEntry.image,
          structuredPrompt: nextEntry.structuredPrompt,
          historyIndex: newIndex,
        },
      };
    });
  },

  canUndo: (canvas) => {
    const state = get();
    const currentCanvas = canvas === 'A' ? state.canvasA : state.canvasB;
    return currentCanvas.historyIndex > 0;
  },

  canRedo: (canvas) => {
    const state = get();
    const currentCanvas = canvas === 'A' ? state.canvasA : state.canvasB;
    return currentCanvas.historyIndex < currentCanvas.history.length - 1;
  },

  // Design Variant
  setDesignVariant: (variant) => set({ designVariant: variant }),

  // Reset
  reset: () => set({
    canvasA: createInitialCanvasState('A'),
    canvasB: createInitialCanvasState('B'),
    activeCanvas: 'A',
    outputPreview: null,
    isProcessing: false,
    currentOperation: null,
    error: null,
  }),
}));

// ==================== Selector Hooks ====================

export const useActiveCanvas = () => {
  const { activeCanvas, canvasA, canvasB } = useEditorStore();
  return activeCanvas === 'A' ? canvasA : canvasB;
};

export const useCanvasState = (canvas: 'A' | 'B') => {
  return useEditorStore((state) => canvas === 'A' ? state.canvasA : state.canvasB);
};
