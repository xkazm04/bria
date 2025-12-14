/**
 * Artifact Store - Zustand State Management for Artifacts
 *
 * Provides centralized management for all generated artifacts with:
 * - Full CRUD operations
 * - Filtering and sorting
 * - Comparison mode
 * - History tracking
 * - Export/import capabilities
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Artifact,
  ArtifactFilter,
  ArtifactSort,
  ArtifactSourceOperation,
  ArtifactComparison,
} from './types';
import { createArtifact } from './types';

// ==================== Store State Interface ====================

interface ArtifactStoreState {
  /** All artifacts */
  artifacts: Artifact[];
  /** Currently selected artifact for preview */
  selectedArtifactId: string | null;
  /** Artifacts selected for comparison */
  comparisonArtifacts: ArtifactComparison | null;
  /** Current filter settings */
  filter: ArtifactFilter | null;
  /** Current sort settings */
  sort: ArtifactSort;
  /** Maximum number of artifacts to keep */
  maxArtifacts: number;
}

interface ArtifactStoreActions {
  // CRUD Operations
  addArtifact: (
    imageUrl: string,
    operation: ArtifactSourceOperation,
    options?: Parameters<typeof createArtifact>[2]
  ) => Artifact;
  updateArtifact: (id: string, updates: Partial<Artifact>) => void;
  deleteArtifact: (id: string) => void;
  clearAllArtifacts: () => void;

  // Selection
  selectArtifact: (id: string | null) => void;
  getSelectedArtifact: () => Artifact | null;

  // Comparison
  setComparisonArtifacts: (before: Artifact | null, after: Artifact | null, mode?: ArtifactComparison['mode']) => void;
  clearComparison: () => void;

  // Filtering & Sorting
  setFilter: (filter: ArtifactFilter | null) => void;
  setSort: (sort: ArtifactSort) => void;
  getFilteredArtifacts: () => Artifact[];

  // Favorites
  toggleFavorite: (id: string) => void;
  getFavorites: () => Artifact[];

  // Tags
  addTag: (id: string, tag: string) => void;
  removeTag: (id: string, tag: string) => void;
  getArtifactsByTag: (tag: string) => Artifact[];
  getAllTags: () => string[];

  // Queries
  getArtifactById: (id: string) => Artifact | undefined;
  getArtifactsByOperation: (operation: ArtifactSourceOperation) => Artifact[];
  getRecentArtifacts: (limit?: number) => Artifact[];
  getArtifactHistory: (artifactId: string) => Artifact[];

  // Settings
  setMaxArtifacts: (max: number) => void;

  // Export/Import
  exportArtifacts: () => string;
  importArtifacts: (json: string) => void;
}

type ArtifactStore = ArtifactStoreState & ArtifactStoreActions;

// ==================== Initial State ====================

const initialState: ArtifactStoreState = {
  artifacts: [],
  selectedArtifactId: null,
  comparisonArtifacts: null,
  filter: null,
  sort: { field: 'createdAt', order: 'desc' },
  maxArtifacts: 100,
};

// ==================== Store Implementation ====================

export const useArtifactStore = create<ArtifactStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // CRUD Operations
      addArtifact: (imageUrl, operation, options) => {
        const artifact = createArtifact(imageUrl, operation, options);

        set((state) => {
          const newArtifacts = [artifact, ...state.artifacts];
          // Trim to max artifacts
          if (newArtifacts.length > state.maxArtifacts) {
            newArtifacts.splice(state.maxArtifacts);
          }
          return { artifacts: newArtifacts };
        });

        return artifact;
      },

      updateArtifact: (id, updates) => {
        set((state) => ({
          artifacts: state.artifacts.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        }));
      },

      deleteArtifact: (id) => {
        set((state) => ({
          artifacts: state.artifacts.filter((a) => a.id !== id),
          selectedArtifactId: state.selectedArtifactId === id ? null : state.selectedArtifactId,
        }));
      },

      clearAllArtifacts: () => {
        set({
          artifacts: [],
          selectedArtifactId: null,
          comparisonArtifacts: null,
        });
      },

      // Selection
      selectArtifact: (id) => {
        set({ selectedArtifactId: id });
      },

      getSelectedArtifact: () => {
        const { artifacts, selectedArtifactId } = get();
        if (!selectedArtifactId) return null;
        return artifacts.find((a) => a.id === selectedArtifactId) || null;
      },

      // Comparison
      setComparisonArtifacts: (before, after, mode = 'slider') => {
        if (!before || !after) {
          set({ comparisonArtifacts: null });
          return;
        }
        set({
          comparisonArtifacts: { before, after, mode },
        });
      },

      clearComparison: () => {
        set({ comparisonArtifacts: null });
      },

      // Filtering & Sorting
      setFilter: (filter) => {
        set({ filter });
      },

      setSort: (sort) => {
        set({ sort });
      },

      getFilteredArtifacts: () => {
        const { artifacts, filter, sort } = get();
        let result = [...artifacts];

        // Apply filters
        if (filter) {
          if (filter.operations && filter.operations.length > 0) {
            result = result.filter((a) =>
              filter.operations!.includes(a.source.operation)
            );
          }

          if (filter.dateRange) {
            result = result.filter(
              (a) =>
                a.createdAt >= filter.dateRange!.start &&
                a.createdAt <= filter.dateRange!.end
            );
          }

          if (filter.hasFavorite !== undefined) {
            result = result.filter((a) => a.isFavorite === filter.hasFavorite);
          }

          if (filter.tags && filter.tags.length > 0) {
            result = result.filter((a) =>
              a.tags?.some((t) => filter.tags!.includes(t))
            );
          }

          if (filter.searchText) {
            const search = filter.searchText.toLowerCase();
            result = result.filter(
              (a) =>
                a.label?.toLowerCase().includes(search) ||
                a.description?.toLowerCase().includes(search) ||
                a.source.operationLabel.toLowerCase().includes(search)
            );
          }
        }

        // Apply sorting
        result.sort((a, b) => {
          let comparison = 0;

          switch (sort.field) {
            case 'createdAt':
              comparison = a.createdAt - b.createdAt;
              break;
            case 'label':
              comparison = (a.label || '').localeCompare(b.label || '');
              break;
            case 'operation':
              comparison = a.source.operation.localeCompare(b.source.operation);
              break;
          }

          return sort.order === 'asc' ? comparison : -comparison;
        });

        return result;
      },

      // Favorites
      toggleFavorite: (id) => {
        set((state) => ({
          artifacts: state.artifacts.map((a) =>
            a.id === id ? { ...a, isFavorite: !a.isFavorite } : a
          ),
        }));
      },

      getFavorites: () => {
        return get().artifacts.filter((a) => a.isFavorite);
      },

      // Tags
      addTag: (id, tag) => {
        set((state) => ({
          artifacts: state.artifacts.map((a) =>
            a.id === id
              ? { ...a, tags: [...(a.tags || []), tag].filter((t, i, arr) => arr.indexOf(t) === i) }
              : a
          ),
        }));
      },

      removeTag: (id, tag) => {
        set((state) => ({
          artifacts: state.artifacts.map((a) =>
            a.id === id
              ? { ...a, tags: a.tags?.filter((t) => t !== tag) }
              : a
          ),
        }));
      },

      getArtifactsByTag: (tag) => {
        return get().artifacts.filter((a) => a.tags?.includes(tag));
      },

      getAllTags: () => {
        const allTags = new Set<string>();
        get().artifacts.forEach((a) => {
          a.tags?.forEach((t) => allTags.add(t));
        });
        return Array.from(allTags).sort();
      },

      // Queries
      getArtifactById: (id) => {
        return get().artifacts.find((a) => a.id === id);
      },

      getArtifactsByOperation: (operation) => {
        return get().artifacts.filter((a) => a.source.operation === operation);
      },

      getRecentArtifacts: (limit = 10) => {
        return get().artifacts
          .slice()
          .sort((a, b) => b.createdAt - a.createdAt)
          .slice(0, limit);
      },

      getArtifactHistory: (artifactId) => {
        const artifact = get().getArtifactById(artifactId);
        if (!artifact) return [];

        const history: Artifact[] = [artifact];
        let currentArtifact = artifact;

        // Traverse up the source chain
        while (currentArtifact.source.sourceArtifactId) {
          const parent = get().getArtifactById(currentArtifact.source.sourceArtifactId);
          if (!parent) break;
          history.unshift(parent);
          currentArtifact = parent;
        }

        return history;
      },

      // Settings
      setMaxArtifacts: (max) => {
        set((state) => {
          const trimmedArtifacts = state.artifacts.slice(0, max);
          return { maxArtifacts: max, artifacts: trimmedArtifacts };
        });
      },

      // Export/Import
      exportArtifacts: () => {
        const { artifacts } = get();
        return JSON.stringify(artifacts, null, 2);
      },

      importArtifacts: (json) => {
        try {
          const imported = JSON.parse(json) as Artifact[];
          if (!Array.isArray(imported)) {
            throw new Error('Invalid artifact data');
          }

          set((state) => {
            // Merge imported artifacts, avoiding duplicates
            const existingIds = new Set(state.artifacts.map((a) => a.id));
            const newArtifacts = imported.filter((a) => !existingIds.has(a.id));
            return {
              artifacts: [...state.artifacts, ...newArtifacts]
                .sort((a, b) => b.createdAt - a.createdAt)
                .slice(0, state.maxArtifacts),
            };
          });
        } catch {
          console.error('Failed to import artifacts');
        }
      },
    }),
    {
      name: 'bria-artifacts',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        artifacts: state.artifacts.slice(0, 50), // Only persist last 50 artifacts
        maxArtifacts: state.maxArtifacts,
        sort: state.sort,
      }),
    }
  )
);

// ==================== Selector Hooks ====================

export const useArtifacts = () => useArtifactStore((state) => state.artifacts);
export const useSelectedArtifact = () => useArtifactStore((state) => state.getSelectedArtifact());
export const useComparisonArtifacts = () => useArtifactStore((state) => state.comparisonArtifacts);
export const useFilteredArtifacts = () => useArtifactStore((state) => state.getFilteredArtifacts());
export const useFavoriteArtifacts = () => useArtifactStore((state) => state.getFavorites());
export const useRecentArtifacts = (limit?: number) => useArtifactStore((state) => state.getRecentArtifacts(limit));
