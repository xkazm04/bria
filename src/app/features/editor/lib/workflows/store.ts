/**
 * Unified Workflow Store
 *
 * Single Zustand store for managing both recipes and actions (unified as workflows)
 * with localStorage persistence and community features.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Workflow,
  RecipeWorkflow,
  ActionWorkflow,
  WorkflowType,
  WorkflowCategory,
  WorkflowFilters,
  WorkflowExport,
  WorkflowStep,
  WorkflowRecordingState,
  WorkflowExecutionState,
  AIFeatureSettings,
  FIBOPresetSettings,
  ActionStepType,
  ActionStepParams,
} from './types';
import { isRecipeWorkflow, isActionWorkflow } from './types';
import {
  BUILTIN_RECIPES,
  BUILTIN_ACTIONS,
  SAMPLE_COMMUNITY_RECIPES,
} from './presets';

const STORAGE_KEY = 'bria-workflows-store';
const EXPORT_VERSION = '2.0.0';

// =============================================================================
// ID Generation
// =============================================================================

function generateId(prefix: string = 'workflow'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// =============================================================================
// Store Interface
// =============================================================================

interface WorkflowsStore {
  // State
  workflows: Workflow[];
  communityRecipes: RecipeWorkflow[];
  selectedWorkflowId: string | null;
  filters: WorkflowFilters;
  isGalleryOpen: boolean;
  isSaveDialogOpen: boolean;
  pendingWorkflowSettings: Partial<RecipeWorkflow> | null;
  pendingRecipeSettings: Partial<RecipeWorkflow> | null; // Alias for backwards compatibility
  userRatings: Record<string, number>;
  userFavorites: string[];
  recording: WorkflowRecordingState;
  execution: WorkflowExecutionState;

  // Workflow CRUD (unified)
  addWorkflow: (workflow: Omit<Workflow, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>) => Workflow;
  updateWorkflow: (id: string, updates: Partial<Workflow>) => void;
  deleteWorkflow: (id: string) => void;
  duplicateWorkflow: (id: string) => Workflow | null;
  getWorkflow: (id: string) => Workflow | undefined;
  getWorkflowsByCategory: (category: WorkflowCategory) => Workflow[];
  getWorkflowsByType: (type: WorkflowType) => Workflow[];
  searchWorkflows: (query: string) => Workflow[];

  // Recipe-specific helpers (legacy compatibility)
  duplicateRecipe: (id: string) => RecipeWorkflow | null;
  deleteRecipe: (id: string) => void;
  shareRecipeAsUrl: (recipeId: string) => string | null;
  getFilteredRecipes: () => RecipeWorkflow[];
  addRecipe: (recipe: Omit<RecipeWorkflow, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'isBuiltIn' | 'workflowType'>) => RecipeWorkflow;
  saveCurrentSettings: (
    name: string,
    description: string,
    category: WorkflowCategory,
    tags: string[],
    aiFeatureSettings?: AIFeatureSettings,
    fiboPresets?: FIBOPresetSettings,
    styleDNAKeywords?: string[],
    styleDNAStrength?: number
  ) => RecipeWorkflow;
  applyRecipe: (id: string) => RecipeWorkflow | undefined;

  // Action-specific helpers (legacy compatibility)
  duplicateAction: (id: string) => ActionWorkflow | null;
  deleteAction: (id: string) => void;
  addAction: (action: Omit<ActionWorkflow, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'workflowType'>) => ActionWorkflow;

  // Step management (for actions)
  addStep: (workflowId: string, step: Omit<WorkflowStep, 'id' | 'order'>) => void;
  updateStep: (workflowId: string, stepId: string, updates: Partial<WorkflowStep>) => void;
  removeStep: (workflowId: string, stepId: string) => void;
  reorderSteps: (workflowId: string, fromIndex: number, toIndex: number) => void;
  toggleStepEnabled: (workflowId: string, stepId: string) => void;

  // Recording (for creating actions)
  startRecording: () => void;
  stopRecording: () => ActionWorkflow | null;
  cancelRecording: () => void;
  recordStep: (type: ActionStepType, name: string, params?: ActionStepParams) => void;
  isRecording: () => boolean;

  // Execution (for actions)
  setExecutionState: (state: Partial<WorkflowExecutionState>) => void;

  // Selection
  selectWorkflow: (id: string | null) => void;

  // Gallery
  openGallery: () => void;
  closeGallery: () => void;
  setFilters: (filters: Partial<WorkflowFilters>) => void;
  resetFilters: () => void;

  // Save dialog
  openSaveDialog: (settings?: Partial<RecipeWorkflow>) => void;
  closeSaveDialog: () => void;

  // Community features
  rateWorkflow: (workflowId: string, rating: number) => void;
  toggleFavorite: (workflowId: string) => void;
  downloadCommunityRecipe: (recipeId: string) => RecipeWorkflow | null;
  getFilteredWorkflows: () => Workflow[];
  getFilteredCommunityRecipes: () => RecipeWorkflow[];

  // Export/Import (unified)
  exportWorkflows: (workflowIds?: string[]) => WorkflowExport;
  importWorkflows: (data: WorkflowExport) => { imported: number; skipped: number };
  exportToClipboard: (workflowIds?: string[]) => Promise<void>;
  importFromClipboard: () => Promise<{ imported: number; skipped: number }>;
  shareWorkflowAsUrl: (workflowId: string) => string | null;

  // Usage tracking (unified)
  incrementUsageCount: (workflowId: string) => void;

  // Reset
  resetToDefaults: () => void;
}

// =============================================================================
// Initial States
// =============================================================================

const initialFilters: WorkflowFilters = {
  workflowType: null,
  category: null,
  searchQuery: '',
  tags: [],
  minRating: 0,
  difficulty: null,
  sortBy: 'popular',
  showOnlyFavorites: false,
};

const initialRecordingState: WorkflowRecordingState = {
  isRecording: false,
  recordedSteps: [],
  startTime: null,
};

const initialExecutionState: WorkflowExecutionState = {
  isExecuting: false,
  currentStepIndex: 0,
  totalSteps: 0,
  currentStepName: '',
  progress: 0,
  errors: [],
};

// =============================================================================
// Store Implementation
// =============================================================================

export const useWorkflowsStore = create<WorkflowsStore>()(
  persist(
    (set, get) => ({
      // Initial state
      workflows: [...BUILTIN_RECIPES, ...BUILTIN_ACTIONS],
      communityRecipes: [...SAMPLE_COMMUNITY_RECIPES],
      selectedWorkflowId: null,
      filters: initialFilters,
      isGalleryOpen: false,
      isSaveDialogOpen: false,
      pendingWorkflowSettings: null,
      pendingRecipeSettings: null,
      userRatings: {},
      userFavorites: [],
      recording: initialRecordingState,
      execution: initialExecutionState,

      // =======================================================================
      // Unified CRUD
      // =======================================================================

      addWorkflow: (workflowData) => {
        const newWorkflow: Workflow = {
          ...workflowData,
          id: generateId(workflowData.workflowType),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          usageCount: 0,
        } as Workflow;

        set((state) => ({
          workflows: [...state.workflows, newWorkflow],
        }));

        return newWorkflow;
      },

      updateWorkflow: (id, updates) => {
        set((state) => ({
          workflows: state.workflows.map((workflow) => {
            if (workflow.id !== id || workflow.isBuiltIn) {
              return workflow;
            }
            // Preserve the workflowType to maintain discriminated union
            if (isActionWorkflow(workflow)) {
              return {
                ...workflow,
                ...updates,
                workflowType: 'action' as const,
                updatedAt: Date.now(),
              };
            }
            return {
              ...workflow,
              ...updates,
              workflowType: 'recipe' as const,
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      deleteWorkflow: (id) => {
        const workflow = get().workflows.find((w) => w.id === id);
        if (workflow?.isBuiltIn) return;

        set((state) => ({
          workflows: state.workflows.filter((w) => w.id !== id),
          selectedWorkflowId: state.selectedWorkflowId === id ? null : state.selectedWorkflowId,
        }));
      },

      duplicateWorkflow: (id) => {
        const original = get().getWorkflow(id);
        if (!original) return null;

        let newWorkflow: Workflow;

        if (isActionWorkflow(original)) {
          newWorkflow = {
            ...original,
            workflowType: 'action' as const,
            id: generateId('action'),
            name: `${original.name} (Copy)`,
            isBuiltIn: false,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            usageCount: 0,
            author: undefined,
            communityStats: undefined,
            steps: original.steps.map((step) => ({
              ...step,
              id: generateId('step'),
            })),
          };
        } else {
          newWorkflow = {
            ...original,
            workflowType: 'recipe' as const,
            id: generateId('recipe'),
            name: `${original.name} (Copy)`,
            isBuiltIn: false,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            usageCount: 0,
            author: undefined,
            communityStats: undefined,
          };
        }

        set((state) => ({
          workflows: [...state.workflows, newWorkflow],
        }));

        return newWorkflow;
      },

      getWorkflow: (id) => {
        return get().workflows.find((w) => w.id === id) ||
               get().communityRecipes.find((r) => r.id === id);
      },

      getWorkflowsByCategory: (category) => {
        return get().workflows.filter((w) => w.category === category);
      },

      getWorkflowsByType: (type) => {
        return get().workflows.filter((w) => w.workflowType === type);
      },

      searchWorkflows: (query) => {
        const lowerQuery = query.toLowerCase();
        return get().workflows.filter(
          (workflow) =>
            workflow.name.toLowerCase().includes(lowerQuery) ||
            workflow.description.toLowerCase().includes(lowerQuery) ||
            workflow.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))
        );
      },

      // =======================================================================
      // Recipe-specific helpers
      // =======================================================================

      addRecipe: (recipeData) => {
        const newRecipe: RecipeWorkflow = {
          ...recipeData,
          workflowType: 'recipe',
          id: generateId('recipe'),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          usageCount: 0,
          isBuiltIn: false,
        };

        set((state) => ({
          workflows: [...state.workflows, newRecipe],
        }));

        return newRecipe;
      },

      saveCurrentSettings: (
        name,
        description,
        category,
        tags,
        aiFeatureSettings,
        fiboPresets,
        styleDNAKeywords,
        styleDNAStrength
      ) => {
        return get().addRecipe({
          name,
          description,
          icon: 'wand-2',
          category,
          tags,
          aiFeatureSettings,
          fiboPresets,
          styleDNAKeywords,
          styleDNAStrength,
        });
      },

      applyRecipe: (id) => {
        const workflow = get().getWorkflow(id);
        if (workflow && isRecipeWorkflow(workflow)) {
          get().incrementUsageCount(id);
          return workflow;
        }
        return undefined;
      },

      // Legacy recipe methods
      duplicateRecipe: (id) => {
        const result = get().duplicateWorkflow(id);
        return result && isRecipeWorkflow(result) ? result : null;
      },

      deleteRecipe: (id) => {
        get().deleteWorkflow(id);
      },

      shareRecipeAsUrl: (recipeId) => {
        return get().shareWorkflowAsUrl(recipeId);
      },

      getFilteredRecipes: () => {
        return get().getFilteredWorkflows().filter((w): w is RecipeWorkflow => isRecipeWorkflow(w));
      },

      // =======================================================================
      // Action-specific helpers
      // =======================================================================

      addAction: (actionData) => {
        const newAction: ActionWorkflow = {
          ...actionData,
          workflowType: 'action',
          id: generateId('action'),
          createdAt: Date.now(),
          updatedAt: Date.now(),
          usageCount: 0,
        };

        set((state) => ({
          workflows: [...state.workflows, newAction],
        }));

        return newAction;
      },

      // Legacy action methods
      duplicateAction: (id) => {
        const result = get().duplicateWorkflow(id);
        return result && isActionWorkflow(result) ? result : null;
      },

      deleteAction: (id) => {
        get().deleteWorkflow(id);
      },

      // =======================================================================
      // Step management
      // =======================================================================

      addStep: (workflowId, stepData) => {
        set((state) => ({
          workflows: state.workflows.map((workflow) => {
            if (workflow.id !== workflowId || workflow.isBuiltIn || !isActionWorkflow(workflow)) {
              return workflow;
            }
            const newStep: WorkflowStep = {
              ...stepData,
              id: generateId('step'),
              order: workflow.steps.length,
            };
            return {
              ...workflow,
              steps: [...workflow.steps, newStep],
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      updateStep: (workflowId, stepId, updates) => {
        set((state) => ({
          workflows: state.workflows.map((workflow) => {
            if (workflow.id !== workflowId || workflow.isBuiltIn || !isActionWorkflow(workflow)) {
              return workflow;
            }
            return {
              ...workflow,
              steps: workflow.steps.map((step) =>
                step.id === stepId ? { ...step, ...updates } : step
              ),
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      removeStep: (workflowId, stepId) => {
        set((state) => ({
          workflows: state.workflows.map((workflow) => {
            if (workflow.id !== workflowId || workflow.isBuiltIn || !isActionWorkflow(workflow)) {
              return workflow;
            }
            const filteredSteps = workflow.steps
              .filter((step) => step.id !== stepId)
              .map((step, idx) => ({ ...step, order: idx }));
            return {
              ...workflow,
              steps: filteredSteps,
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      reorderSteps: (workflowId, fromIndex, toIndex) => {
        set((state) => ({
          workflows: state.workflows.map((workflow) => {
            if (workflow.id !== workflowId || workflow.isBuiltIn || !isActionWorkflow(workflow)) {
              return workflow;
            }
            const newSteps = [...workflow.steps];
            const [removed] = newSteps.splice(fromIndex, 1);
            newSteps.splice(toIndex, 0, removed);
            return {
              ...workflow,
              steps: newSteps.map((step, idx) => ({ ...step, order: idx })),
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      toggleStepEnabled: (workflowId, stepId) => {
        set((state) => ({
          workflows: state.workflows.map((workflow) => {
            if (workflow.id !== workflowId || !isActionWorkflow(workflow)) {
              return workflow;
            }
            return {
              ...workflow,
              steps: workflow.steps.map((step) =>
                step.id === stepId ? { ...step, enabled: !step.enabled } : step
              ),
              updatedAt: Date.now(),
            };
          }),
        }));
      },

      // =======================================================================
      // Recording
      // =======================================================================

      startRecording: () => {
        set({
          recording: {
            isRecording: true,
            recordedSteps: [],
            startTime: Date.now(),
          },
        });
      },

      stopRecording: () => {
        const { recording, addAction } = get();
        if (!recording.isRecording || recording.recordedSteps.length === 0) {
          set({ recording: initialRecordingState });
          return null;
        }

        const newAction = addAction({
          name: 'Recorded Action',
          description: `Recorded on ${new Date().toLocaleDateString()}`,
          icon: 'play-circle',
          category: 'custom',
          steps: recording.recordedSteps,
          isBuiltIn: false,
          tags: ['recorded', 'custom'],
        });

        set({ recording: initialRecordingState });
        return newAction;
      },

      cancelRecording: () => {
        set({ recording: initialRecordingState });
      },

      recordStep: (type, name, params) => {
        const { recording } = get();
        if (!recording.isRecording) return;

        const newStep: WorkflowStep = {
          id: generateId('step'),
          type,
          name,
          params,
          enabled: true,
          order: recording.recordedSteps.length,
        };

        set({
          recording: {
            ...recording,
            recordedSteps: [...recording.recordedSteps, newStep],
          },
        });
      },

      isRecording: () => get().recording.isRecording,

      // =======================================================================
      // Execution
      // =======================================================================

      setExecutionState: (state) => {
        set((prev) => ({
          execution: { ...prev.execution, ...state },
        }));
      },

      // =======================================================================
      // Selection
      // =======================================================================

      selectWorkflow: (id) => {
        set({ selectedWorkflowId: id });
      },

      // =======================================================================
      // Gallery
      // =======================================================================

      openGallery: () => set({ isGalleryOpen: true }),
      closeGallery: () => set({ isGalleryOpen: false }),

      setFilters: (filters) => set((state) => ({
        filters: { ...state.filters, ...filters },
      })),

      resetFilters: () => set({ filters: initialFilters }),

      // =======================================================================
      // Save dialog
      // =======================================================================

      openSaveDialog: (settings) => set({
        isSaveDialogOpen: true,
        pendingWorkflowSettings: settings || null,
        pendingRecipeSettings: settings || null,
      }),

      closeSaveDialog: () => set({
        isSaveDialogOpen: false,
        pendingWorkflowSettings: null,
        pendingRecipeSettings: null,
      }),

      // =======================================================================
      // Community features
      // =======================================================================

      rateWorkflow: (workflowId, rating) => {
        set((state) => ({
          userRatings: { ...state.userRatings, [workflowId]: rating },
        }));
      },

      toggleFavorite: (workflowId) => {
        set((state) => {
          const isFavorited = state.userFavorites.includes(workflowId);
          return {
            userFavorites: isFavorited
              ? state.userFavorites.filter((id) => id !== workflowId)
              : [...state.userFavorites, workflowId],
          };
        });
      },

      downloadCommunityRecipe: (recipeId) => {
        const communityRecipe = get().communityRecipes.find((r) => r.id === recipeId);
        if (!communityRecipe) return null;

        const existingRecipe = get().workflows.find((w) => w.id === recipeId);
        if (existingRecipe && isRecipeWorkflow(existingRecipe)) return existingRecipe;

        const newRecipe: RecipeWorkflow = {
          ...communityRecipe,
          id: generateId('downloaded'),
          isBuiltIn: false,
          usageCount: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        set((state) => ({
          workflows: [...state.workflows, newRecipe],
        }));

        return newRecipe;
      },

      getFilteredWorkflows: () => {
        const { workflows, filters, userFavorites } = get();
        let result = [...workflows];

        if (filters.workflowType) {
          result = result.filter((w) => w.workflowType === filters.workflowType);
        }

        if (filters.category) {
          result = result.filter((w) => w.category === filters.category);
        }

        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          result = result.filter(
            (w) =>
              w.name.toLowerCase().includes(query) ||
              w.description.toLowerCase().includes(query) ||
              w.tags.some((t) => t.toLowerCase().includes(query))
          );
        }

        if (filters.tags && filters.tags.length > 0) {
          result = result.filter((w) =>
            filters.tags!.some((tag) => w.tags.includes(tag))
          );
        }

        if (filters.minRating && filters.minRating > 0) {
          result = result.filter(
            (w) => (w.communityStats?.averageRating || 0) >= filters.minRating!
          );
        }

        if (filters.difficulty) {
          result = result.filter((w) => w.difficulty === filters.difficulty);
        }

        if (filters.showOnlyFavorites) {
          result = result.filter((w) => userFavorites.includes(w.id));
        }

        switch (filters.sortBy) {
          case 'popular':
            result.sort((a, b) => b.usageCount - a.usageCount);
            break;
          case 'recent':
            result.sort((a, b) => b.createdAt - a.createdAt);
            break;
          case 'rating':
            result.sort(
              (a, b) =>
                (b.communityStats?.averageRating || 0) -
                (a.communityStats?.averageRating || 0)
            );
            break;
          case 'name':
            result.sort((a, b) => a.name.localeCompare(b.name));
            break;
        }

        return result;
      },

      getFilteredCommunityRecipes: () => {
        const { communityRecipes, filters, userFavorites } = get();
        let result = [...communityRecipes];

        if (filters.category) {
          result = result.filter((r) => r.category === filters.category);
        }

        if (filters.searchQuery) {
          const query = filters.searchQuery.toLowerCase();
          result = result.filter(
            (r) =>
              r.name.toLowerCase().includes(query) ||
              r.description.toLowerCase().includes(query) ||
              r.tags.some((t) => t.toLowerCase().includes(query))
          );
        }

        if (filters.tags && filters.tags.length > 0) {
          result = result.filter((r) =>
            filters.tags!.some((tag) => r.tags.includes(tag))
          );
        }

        if (filters.minRating && filters.minRating > 0) {
          result = result.filter(
            (r) => (r.communityStats?.averageRating || 0) >= filters.minRating!
          );
        }

        if (filters.difficulty) {
          result = result.filter((r) => r.difficulty === filters.difficulty);
        }

        if (filters.showOnlyFavorites) {
          result = result.filter((r) => userFavorites.includes(r.id));
        }

        switch (filters.sortBy) {
          case 'popular':
            result.sort(
              (a, b) =>
                (b.communityStats?.downloads || 0) - (a.communityStats?.downloads || 0)
            );
            break;
          case 'recent':
            result.sort((a, b) => b.createdAt - a.createdAt);
            break;
          case 'rating':
            result.sort(
              (a, b) =>
                (b.communityStats?.averageRating || 0) -
                (a.communityStats?.averageRating || 0)
            );
            break;
          case 'name':
            result.sort((a, b) => a.name.localeCompare(b.name));
            break;
        }

        return result;
      },

      // =======================================================================
      // Export/Import
      // =======================================================================

      exportWorkflows: (workflowIds) => {
        const { workflows } = get();
        const workflowsToExport = workflowIds
          ? workflows.filter((w) => workflowIds.includes(w.id))
          : workflows.filter((w) => !w.isBuiltIn);

        return {
          version: EXPORT_VERSION,
          exportedAt: Date.now(),
          workflows: workflowsToExport,
        };
      },

      importWorkflows: (data) => {
        if (data.version !== EXPORT_VERSION) {
          console.warn(
            `Workflow export version mismatch: expected ${EXPORT_VERSION}, got ${data.version}`
          );
        }

        const { workflows: existingWorkflows } = get();
        const existingIds = new Set(existingWorkflows.map((w) => w.id));

        let imported = 0;
        let skipped = 0;

        const newWorkflows: Workflow[] = [];

        for (const workflow of data.workflows) {
          if (existingIds.has(workflow.id)) {
            skipped++;
            continue;
          }

          newWorkflows.push({
            ...workflow,
            id: generateId('imported'),
            isBuiltIn: false,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            usageCount: 0,
          } as Workflow);
          imported++;
        }

        if (newWorkflows.length > 0) {
          set((state) => ({
            workflows: [...state.workflows, ...newWorkflows],
          }));
        }

        return { imported, skipped };
      },

      exportToClipboard: async (workflowIds) => {
        const exportData = get().exportWorkflows(workflowIds);
        await navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
      },

      importFromClipboard: async () => {
        try {
          const text = await navigator.clipboard.readText();
          const data = JSON.parse(text) as WorkflowExport;

          if (!data.version || !data.workflows) {
            throw new Error('Invalid workflow export format');
          }

          return get().importWorkflows(data);
        } catch (error) {
          console.error('Failed to import workflows from clipboard:', error);
          return { imported: 0, skipped: 0 };
        }
      },

      shareWorkflowAsUrl: (workflowId) => {
        const workflow = get().getWorkflow(workflowId);
        if (!workflow) return null;

        const workflowData = {
          v: EXPORT_VERSION,
          w: workflow,
        };
        const encoded = btoa(JSON.stringify(workflowData));
        return `${window.location.origin}?workflow=${encoded}`;
      },

      // =======================================================================
      // Usage tracking
      // =======================================================================

      incrementUsageCount: (workflowId) => {
        set((state) => ({
          workflows: state.workflows.map((workflow) =>
            workflow.id === workflowId
              ? { ...workflow, usageCount: workflow.usageCount + 1 }
              : workflow
          ),
        }));
      },

      // =======================================================================
      // Reset
      // =======================================================================

      resetToDefaults: () => {
        set({
          workflows: [...BUILTIN_RECIPES, ...BUILTIN_ACTIONS],
          communityRecipes: [...SAMPLE_COMMUNITY_RECIPES],
          selectedWorkflowId: null,
          filters: initialFilters,
          isGalleryOpen: false,
          isSaveDialogOpen: false,
          pendingWorkflowSettings: null,
          userRatings: {},
          userFavorites: [],
          recording: initialRecordingState,
          execution: initialExecutionState,
        });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        workflows: state.workflows,
        userRatings: state.userRatings,
        userFavorites: state.userFavorites,
        selectedWorkflowId: state.selectedWorkflowId,
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...(persistedState as Partial<WorkflowsStore>),
        // Ensure built-in workflows are always present
        workflows: [
          ...BUILTIN_RECIPES,
          ...BUILTIN_ACTIONS,
          ...((persistedState as Partial<WorkflowsStore>)?.workflows || []).filter(
            (w: Workflow) => !w.isBuiltIn
          ),
        ],
        communityRecipes: SAMPLE_COMMUNITY_RECIPES,
      }),
    }
  )
);

// =============================================================================
// Selector Hooks
// =============================================================================

// Unified selectors
export const useWorkflows = () => useWorkflowsStore((state) => state.workflows);
export const useSelectedWorkflow = () => {
  const selectedId = useWorkflowsStore((state) => state.selectedWorkflowId);
  const workflows = useWorkflowsStore((state) => state.workflows);
  const communityRecipes = useWorkflowsStore((state) => state.communityRecipes);
  return selectedId
    ? workflows.find((w) => w.id === selectedId) ||
        communityRecipes.find((r) => r.id === selectedId)
    : null;
};
export const useWorkflowFilters = () => useWorkflowsStore((state) => state.filters);
export const useUserFavorites = () => useWorkflowsStore((state) => state.userFavorites);
export const useUserRatings = () => useWorkflowsStore((state) => state.userRatings);

// Recipe-specific selectors
export const useRecipes = () => useWorkflowsStore((state) =>
  state.workflows.filter((w): w is RecipeWorkflow => isRecipeWorkflow(w))
);
export const useCommunityRecipes = () => useWorkflowsStore((state) => state.communityRecipes);
export const useSelectedRecipe = () => {
  const selected = useSelectedWorkflow();
  return selected && isRecipeWorkflow(selected) ? selected : null;
};
export const useRecipeFilters = () => useWorkflowsStore((state) => state.filters);
export const useIsGalleryOpen = () => useWorkflowsStore((state) => state.isGalleryOpen);
export const useIsSaveDialogOpen = () => useWorkflowsStore((state) => state.isSaveDialogOpen);

// Action-specific selectors
export const useActions = () => useWorkflowsStore((state) =>
  state.workflows.filter((w): w is ActionWorkflow => isActionWorkflow(w))
);
export const useSelectedAction = () => {
  const selected = useSelectedWorkflow();
  return selected && isActionWorkflow(selected) ? selected : null;
};
export const useRecordingState = () => useWorkflowsStore((state) => state.recording);
export const useExecutionState = () => useWorkflowsStore((state) => state.execution);

// =============================================================================
// Legacy Compatibility Aliases
// =============================================================================

/** @deprecated Use useWorkflowsStore instead */
export const useRecipesStore = useWorkflowsStore;

/** @deprecated Use useWorkflowsStore instead */
export const useActionsStore = useWorkflowsStore;
