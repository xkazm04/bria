/**
 * Unified Workflow System Type Definitions
 *
 * Merges recipes (preset-based workflows) and actions (step-based workflows)
 * into a single conceptual model with type discriminator.
 */

import type { AIFeatureId } from '@/hooks/useAIMagic';
import type { ToolId } from '../../components/BottomToolbar';
import type { FIBOStructuredPrompt } from '@/lib/types';

// =============================================================================
// Workflow Type Discriminator
// =============================================================================

export type WorkflowType = 'recipe' | 'action';

// =============================================================================
// Recipe-specific Settings (for preset-based workflows)
// =============================================================================

export interface SceneDirectorSettings {
  featureId: 'scene-director';
  description: string;
  aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
}

export interface ProductPhotographerSettings {
  featureId: 'product-photographer';
  presets: string[];
}

export interface CleanupWizardSettings {
  featureId: 'cleanup-wizard';
  mode: 'enhance' | 'remove' | 'fill';
  fillPrompt?: string;
}

export interface MoodTransformerSettings {
  featureId: 'mood-transformer';
  selectedMood: string | null;
  customMood: string;
}

export interface VariationsSettings {
  featureId: 'variations';
  category: 'time' | 'weather' | 'seasons' | 'styles' | 'smart';
  count: 2 | 4 | 6;
}

export type AIFeatureSettings =
  | SceneDirectorSettings
  | ProductPhotographerSettings
  | CleanupWizardSettings
  | MoodTransformerSettings
  | VariationsSettings;

export interface FIBOPresetSettings {
  lightingPreset: string | null;
  cameraPreset: string | null;
  moodPreset: string | null;
}

// =============================================================================
// Action-specific Settings (for step-based workflows)
// =============================================================================

export type ActionStepType =
  | 'remove-bg'
  | 'enhance'
  | 'expand'
  | 'erase'
  | 'gen-fill'
  | 'blur-bg'
  | 'aperture'
  | 'focus'
  | 'contrast'
  | 'fibo-refine'
  | 'fibo-inspire'
  | 'apply-preset';

export interface ExpandParams {
  expandUp?: number;
  expandDown?: number;
  expandLeft?: number;
  expandRight?: number;
}

export interface BlurParams {
  blurLevel: 'low' | 'medium' | 'high';
}

export interface GenFillParams {
  prompt: string;
  maskMode?: 'auto' | 'manual';
}

export interface FiboRefineParams {
  instruction: string;
  guidanceScale?: number;
}

export interface PresetParams {
  presetId: string;
}

export type ActionStepParams =
  | ExpandParams
  | BlurParams
  | GenFillParams
  | FiboRefineParams
  | PresetParams
  | Record<string, unknown>;

export interface WorkflowStep {
  id: string;
  type: ActionStepType;
  name: string;
  params?: ActionStepParams;
  enabled: boolean;
  order: number;
}

// =============================================================================
// Shared Workflow Properties
// =============================================================================

export type WorkflowCategory =
  | 'product'
  | 'portrait'
  | 'landscape'
  | 'social-media'
  | 'creative'
  | 'cinematic'
  | 'cleanup'
  | 'enhancement'
  | 'custom';

export type WorkflowDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface WorkflowAuthor {
  id: string;
  name: string;
  avatarUrl?: string;
}

export interface WorkflowCommunityStats {
  totalRatings: number;
  averageRating: number;
  downloads: number;
  favorites: number;
  userRating?: number;
  userFavorited?: boolean;
}

// =============================================================================
// Unified Workflow Interface
// =============================================================================

interface WorkflowBase {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: WorkflowCategory;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  isBuiltIn: boolean;
  usageCount: number;
  author?: WorkflowAuthor;
  communityStats?: WorkflowCommunityStats;
  thumbnailUrl?: string;
  exampleOutputs?: string[];
  difficulty?: WorkflowDifficulty;
}

/**
 * Recipe Workflow - AI preset-based workflow
 */
export interface RecipeWorkflow extends WorkflowBase {
  workflowType: 'recipe';
  aiFeatureSettings?: AIFeatureSettings;
  fiboPresets?: FIBOPresetSettings;
  styleDNAKeywords?: string[];
  styleDNAStrength?: number;
}

/**
 * Action Workflow - Step-based executable workflow
 */
export interface ActionWorkflow extends WorkflowBase {
  workflowType: 'action';
  steps: WorkflowStep[];
}

/**
 * Unified Workflow type
 */
export type Workflow = RecipeWorkflow | ActionWorkflow;

// =============================================================================
// Category Metadata
// =============================================================================

export interface WorkflowCategoryInfo {
  id: WorkflowCategory;
  label: string;
  icon: string;
  description: string;
}

export const WORKFLOW_CATEGORIES: WorkflowCategoryInfo[] = [
  { id: 'product', label: 'Product', icon: 'package', description: 'E-commerce and product photography' },
  { id: 'portrait', label: 'Portrait', icon: 'user', description: 'Portrait and headshot editing' },
  { id: 'landscape', label: 'Landscape', icon: 'mountain', description: 'Nature and landscape enhancement' },
  { id: 'social-media', label: 'Social Media', icon: 'share-2', description: 'Optimized for social platforms' },
  { id: 'creative', label: 'Creative', icon: 'sparkles', description: 'Artistic and creative effects' },
  { id: 'cinematic', label: 'Cinematic', icon: 'film', description: 'Movie-inspired looks' },
  { id: 'cleanup', label: 'Cleanup', icon: 'eraser', description: 'Object removal and cleanup' },
  { id: 'enhancement', label: 'Enhancement', icon: 'zap', description: 'Quality improvements' },
  { id: 'custom', label: 'Custom', icon: 'folder', description: 'User-created workflows' },
];

// =============================================================================
// Filters
// =============================================================================

export interface WorkflowFilters {
  workflowType?: WorkflowType | null;
  category?: WorkflowCategory | null;
  searchQuery?: string;
  tags?: string[];
  minRating?: number;
  difficulty?: WorkflowDifficulty | null;
  sortBy?: 'popular' | 'recent' | 'rating' | 'name';
  showOnlyFavorites?: boolean;
}

// =============================================================================
// Execution State (for action workflows)
// =============================================================================

export interface WorkflowExecutionState {
  isExecuting: boolean;
  currentStepIndex: number;
  totalSteps: number;
  currentStepName: string;
  progress: number;
  errors: WorkflowStepError[];
}

export interface WorkflowStepError {
  stepId: string;
  stepName: string;
  error: string;
  timestamp: number;
}

export interface WorkflowExecutionResult {
  success: boolean;
  workflow: ActionWorkflow;
  stepsCompleted: number;
  stepsTotal: number;
  errors: WorkflowStepError[];
  resultImageUrl?: string;
  duration: number;
}

// =============================================================================
// Recording State (for creating action workflows)
// =============================================================================

export interface WorkflowRecordingState {
  isRecording: boolean;
  recordedSteps: WorkflowStep[];
  startTime: number | null;
}

// =============================================================================
// Export/Import
// =============================================================================

export interface WorkflowExport {
  version: string;
  exportedAt: number;
  workflows: Workflow[];
}

// =============================================================================
// Type Guards
// =============================================================================

export function isRecipeWorkflow(workflow: Workflow): workflow is RecipeWorkflow {
  return workflow.workflowType === 'recipe';
}

export function isActionWorkflow(workflow: Workflow): workflow is ActionWorkflow {
  return workflow.workflowType === 'action';
}

export function isSceneDirectorSettings(settings: AIFeatureSettings): settings is SceneDirectorSettings {
  return settings.featureId === 'scene-director';
}

export function isProductPhotographerSettings(settings: AIFeatureSettings): settings is ProductPhotographerSettings {
  return settings.featureId === 'product-photographer';
}

export function isCleanupWizardSettings(settings: AIFeatureSettings): settings is CleanupWizardSettings {
  return settings.featureId === 'cleanup-wizard';
}

export function isMoodTransformerSettings(settings: AIFeatureSettings): settings is MoodTransformerSettings {
  return settings.featureId === 'mood-transformer';
}

export function isVariationsSettings(settings: AIFeatureSettings): settings is VariationsSettings {
  return settings.featureId === 'variations';
}

export function getFeatureIdFromSettings(settings: AIFeatureSettings): AIFeatureId {
  return settings.featureId;
}

// =============================================================================
// Tool Mapping
// =============================================================================

export const TOOL_TO_STEP_TYPE: Record<ToolId, ActionStepType | null> = {
  aperture: 'aperture',
  focus: 'focus',
  contrast: 'contrast',
  erase: 'erase',
  blend: 'gen-fill',
  expand: 'expand',
  'remove-bg': 'remove-bg',
  enhance: 'enhance',
  'gen-fill': 'gen-fill',
};

// =============================================================================
// Legacy Compatibility Types (for migration)
// =============================================================================

/** @deprecated Use RecipeWorkflow instead */
export type Recipe = RecipeWorkflow;

/** @deprecated Use ActionWorkflow instead */
export type Action = ActionWorkflow;

/** @deprecated Use WorkflowStep instead */
export type ActionStep = WorkflowStep;

/** @deprecated Use WorkflowCategory instead */
export type RecipeCategory = WorkflowCategory;

/** @deprecated Use WorkflowCategory instead */
export type ActionCategory = WorkflowCategory;

/** @deprecated Use WorkflowDifficulty instead */
export type RecipeDifficulty = WorkflowDifficulty;

/** @deprecated Use WorkflowFilters instead */
export type RecipeFilters = WorkflowFilters;

/** @deprecated Use WorkflowExport instead */
export type RecipeExport = WorkflowExport;

/** @deprecated Use WorkflowExport instead */
export type ActionExport = WorkflowExport;

/** @deprecated Use WorkflowCategoryInfo instead */
export type RecipeCategoryInfo = WorkflowCategoryInfo;

/** @deprecated Use WorkflowAuthor instead */
export type RecipeAuthor = WorkflowAuthor;

/** @deprecated Use WorkflowCommunityStats instead */
export type RecipeCommunityStats = WorkflowCommunityStats;

/** @deprecated Use WorkflowExecutionState instead */
export type ActionExecutionState = WorkflowExecutionState;

/** @deprecated Use WorkflowStepError instead */
export type ActionStepError = WorkflowStepError;

/** @deprecated Use WorkflowRecordingState instead */
export type ActionRecordingState = WorkflowRecordingState;

/** @deprecated Use WorkflowExecutionResult instead */
export type ActionExecutionResult = WorkflowExecutionResult;

/** @deprecated Use WORKFLOW_CATEGORIES instead */
export const RECIPE_CATEGORIES = WORKFLOW_CATEGORIES;

/** @deprecated Use WORKFLOW_CATEGORIES instead */
export const ACTION_CATEGORIES = WORKFLOW_CATEGORIES.map(c => ({
  id: c.id,
  label: c.label,
  icon: c.icon,
}));
