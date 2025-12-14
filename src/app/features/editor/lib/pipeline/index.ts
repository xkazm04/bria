/**
 * Pipeline Module
 *
 * Export all pipeline-related types, utilities, and functions.
 */

// Types
export type {
  PipelineOperationType,
  OperationCategory,
  BaseOperationParams,
  RemoveBgParams,
  EnhanceParams,
  ExpandParams,
  EraseParams,
  GenFillParams,
  BlurBgParams,
  ReplaceBgParams,
  FiboGenerateParams,
  FiboRefineParams,
  FiboInspireParams,
  CameraAdjustParams,
  MoodTransformerParams,
  CleanupWizardParams,
  SceneDirectorParams,
  ProductPhotographerParams,
  VariationsParams,
  OperationParams,
  StepStatus,
  PipelineStep,
  ExecutionMode,
  Pipeline,
  PipelineExecutionStatus,
  StepExecutionResult,
  PipelineExecutionResult,
  OnStepComplete,
  OnPipelineProgress,
  PipelineExecutionOptions,
  OperationMetadata,
  OperationRegistry,
  PipelinePreset,
  PipelineHistoryEntry,
  ParamsForOperation,
  CreateStepInput,
} from './types';

// Registry
export {
  OPERATION_REGISTRY,
  getOperationMetadata,
  getOperationsByCategory,
  getAllOperationTypes,
  getGeneratorOperations,
  getTransformOperations,
  canChainOperations,
  getChainIncompatibilityReason,
  OPERATION_CATEGORIES,
} from './registry';

// Factory
export {
  generateId,
  createStep,
  createStepFromToolId,
  createEmptyPipeline,
  createPipeline,
  createPipelineFromPreset,
  addStep,
  insertStep,
  removeStep,
  updateStep,
  reorderSteps,
  toggleStep,
  setExecutionMode,
  resetPipelineStatus,
  clonePipeline,
  updateStepParams,
  markStepRunning,
  markStepCompleted,
  markStepFailed,
  serializePipeline,
  deserializePipeline,
  pipelineToPreset,
  isPipelineValid,
  getNextPendingStep,
  getPipelineProgress,
  isPipelineComplete,
  hasPipelineFailed,
} from './factory';

// Executor
export {
  executePipeline,
  executeStepPreview,
  validatePipeline,
} from './executor';

// Presets
export {
  BUILT_IN_PRESETS,
  PRODUCT_PHOTO_PRESET,
  PORTRAIT_PRESET,
  SOCIAL_MEDIA_PRESET,
  QUICK_ENHANCE_PRESET,
  BACKGROUND_SWAP_PRESET,
  CINEMATIC_PRESET,
  GOLDEN_HOUR_PRESET,
  MAGAZINE_COVER_PRESET,
  getPresetById,
  getPresetsByCategory,
  getPresetCategories,
  searchPresets,
  PRESET_CATEGORIES,
} from './presets';
