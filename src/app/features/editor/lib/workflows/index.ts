/**
 * Unified Workflow System - Public API
 *
 * Merges recipes and actions into a single workflow concept.
 */

// =============================================================================
// Types
// =============================================================================

export type {
  // Core workflow types
  Workflow,
  RecipeWorkflow,
  ActionWorkflow,
  WorkflowType,
  WorkflowCategory,
  WorkflowDifficulty,
  WorkflowFilters,
  WorkflowExport,
  WorkflowCategoryInfo,
  WorkflowAuthor,
  WorkflowCommunityStats,

  // Step types
  WorkflowStep,
  ActionStepType,
  ActionStepParams,
  ExpandParams,
  BlurParams,
  GenFillParams,
  FiboRefineParams,
  PresetParams,

  // AI settings
  AIFeatureSettings,
  FIBOPresetSettings,
  SceneDirectorSettings,
  ProductPhotographerSettings,
  CleanupWizardSettings,
  MoodTransformerSettings,
  VariationsSettings,

  // Execution
  WorkflowExecutionState,
  WorkflowStepError,
  WorkflowExecutionResult,
  WorkflowRecordingState,

  // Legacy compatibility types
  Recipe,
  Action,
  ActionStep,
  RecipeCategory,
  ActionCategory,
  RecipeDifficulty,
  RecipeFilters,
  RecipeExport,
  ActionExport,
  RecipeCategoryInfo,
  RecipeAuthor,
  RecipeCommunityStats,
  ActionExecutionState,
  ActionStepError,
  ActionRecordingState,
  ActionExecutionResult,
} from './types';

// =============================================================================
// Type Guards
// =============================================================================

export {
  isRecipeWorkflow,
  isActionWorkflow,
  isSceneDirectorSettings,
  isProductPhotographerSettings,
  isCleanupWizardSettings,
  isMoodTransformerSettings,
  isVariationsSettings,
  getFeatureIdFromSettings,
  WORKFLOW_CATEGORIES,
  TOOL_TO_STEP_TYPE,
  // Legacy
  RECIPE_CATEGORIES,
  ACTION_CATEGORIES,
} from './types';

// =============================================================================
// Store
// =============================================================================

export {
  useWorkflowsStore,
  // Unified selectors
  useWorkflows,
  useSelectedWorkflow,
  useWorkflowFilters,
  useUserFavorites,
  useUserRatings,
  // Recipe-specific selectors
  useRecipes,
  useCommunityRecipes,
  useSelectedRecipe,
  useRecipeFilters,
  useIsGalleryOpen,
  useIsSaveDialogOpen,
  // Action-specific selectors
  useActions,
  useSelectedAction,
  useRecordingState,
  useExecutionState,
  // Legacy aliases
  useRecipesStore,
  useActionsStore,
} from './store';

// =============================================================================
// Presets
// =============================================================================

export {
  BUILTIN_WORKFLOWS,
  BUILTIN_RECIPES,
  BUILTIN_ACTIONS,
  SAMPLE_COMMUNITY_RECIPES,
  getBuiltInWorkflow,
  getBuiltInRecipe,
  getBuiltInAction,
  getBuiltInWorkflowsByCategory,
  getBuiltInRecipesByCategory,
  getBuiltInActionsByCategory,
} from './presets';

// =============================================================================
// Executor
// =============================================================================

export {
  executeWorkflow,
  validateWorkflowContext,
  estimateExecutionTime,
  // Legacy
  executeAction,
  validateActionContext,
} from './executor';

export type { WorkflowExecutionContext, ActionExecutionContext } from './executor';
