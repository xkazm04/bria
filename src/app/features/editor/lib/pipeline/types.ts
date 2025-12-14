/**
 * Operation Pipeline Types
 *
 * Defines the type system for composable image transformation pipelines.
 * Each AI operation (remove-bg, enhance, gen-fill, mood transform, etc.)
 * is modeled as a first-class transform that can be chained, previewed,
 * and applied atomically or stepwise.
 */

import type { FIBOStructuredPrompt, AspectRatio } from '@/lib/types';
import type { ToolId } from '../../components/BottomToolbar';
import type { ApiOperationError } from '../errors';

// ==================== Operation Types ====================

/**
 * Unique identifiers for all supported pipeline operations
 */
export type PipelineOperationType =
  // Bria operations
  | 'remove-bg'
  | 'enhance'
  | 'expand'
  | 'erase'
  | 'gen-fill'
  | 'blur-bg'
  | 'replace-bg'
  // FIBO operations
  | 'fibo-generate'
  | 'fibo-refine'
  | 'fibo-inspire'
  // Camera adjustments (via FIBO refine)
  | 'aperture'
  | 'focus'
  | 'contrast'
  // AI Magic operations
  | 'scene-director'
  | 'product-photographer'
  | 'cleanup-wizard'
  | 'mood-transformer'
  | 'variations';

/**
 * Category groupings for operations
 */
export type OperationCategory =
  | 'basic'     // Simple one-click operations
  | 'camera'    // Camera/photography adjustments
  | 'edit'      // Manual edit operations requiring mask/prompt
  | 'ai-magic'  // Complex AI-powered features
  | 'fibo';     // Direct FIBO operations

/**
 * Base parameters shared by all operations
 */
export interface BaseOperationParams {
  /** Optional seed for reproducible results */
  seed?: number;
}

/**
 * Parameters specific to each operation type
 */
export interface RemoveBgParams extends BaseOperationParams {
  type: 'remove-bg';
}

export interface EnhanceParams extends BaseOperationParams {
  type: 'enhance';
  /** Enhancement strength (default: 1.0) */
  strength?: number;
}

export interface ExpandParams extends BaseOperationParams {
  type: 'expand';
  expandUp?: number;
  expandDown?: number;
  expandLeft?: number;
  expandRight?: number;
}

export interface EraseParams extends BaseOperationParams {
  type: 'erase';
  /** Base64 encoded mask */
  mask: string;
}

export interface GenFillParams extends BaseOperationParams {
  type: 'gen-fill';
  /** Base64 encoded mask */
  mask: string;
  /** Description of what to generate */
  prompt: string;
  /** Optional reference image for style matching */
  referenceImage?: string;
}

export interface BlurBgParams extends BaseOperationParams {
  type: 'blur-bg';
  blurLevel?: 'low' | 'medium' | 'high';
}

export interface ReplaceBgParams extends BaseOperationParams {
  type: 'replace-bg';
  /** Description of the new background */
  prompt: string;
  /** Negative prompt to avoid certain elements */
  negativePrompt?: string;
}

export interface FiboGenerateParams extends BaseOperationParams {
  type: 'fibo-generate';
  prompt: string;
  aspectRatio?: AspectRatio;
  steps?: number;
  guidanceScale?: number;
  negativePrompt?: string;
}

export interface FiboRefineParams extends BaseOperationParams {
  type: 'fibo-refine';
  /** Refinement instruction */
  instruction: string;
  /** Structured prompt for controlled refinement */
  structuredPrompt?: FIBOStructuredPrompt;
  guidanceScale?: number;
}

export interface FiboInspireParams extends BaseOperationParams {
  type: 'fibo-inspire';
  aspectRatio?: AspectRatio;
}

export interface CameraAdjustParams extends BaseOperationParams {
  type: 'aperture' | 'focus' | 'contrast';
  /** Adjustment strength (0-1) */
  strength?: number;
  /** Structured prompt required for camera operations */
  structuredPrompt: FIBOStructuredPrompt;
}

export interface MoodTransformerParams extends BaseOperationParams {
  type: 'mood-transformer';
  targetMood: string;
  structuredPrompt?: FIBOStructuredPrompt;
}

export interface CleanupWizardParams extends BaseOperationParams {
  type: 'cleanup-wizard';
  instruction?: string;
}

export interface SceneDirectorParams extends BaseOperationParams {
  type: 'scene-director';
  description: string;
  style?: string;
}

export interface ProductPhotographerParams extends BaseOperationParams {
  type: 'product-photographer';
  presets?: string[];
}

export interface VariationsParams extends BaseOperationParams {
  type: 'variations';
  category?: 'time' | 'weather' | 'seasons' | 'styles' | 'smart';
  count?: number;
  structuredPrompt?: FIBOStructuredPrompt;
}

/**
 * Union type of all operation parameters
 */
export type OperationParams =
  | RemoveBgParams
  | EnhanceParams
  | ExpandParams
  | EraseParams
  | GenFillParams
  | BlurBgParams
  | ReplaceBgParams
  | FiboGenerateParams
  | FiboRefineParams
  | FiboInspireParams
  | CameraAdjustParams
  | MoodTransformerParams
  | CleanupWizardParams
  | SceneDirectorParams
  | ProductPhotographerParams
  | VariationsParams;

// ==================== Pipeline Step ====================

/**
 * Execution status of a pipeline step
 */
export type StepStatus =
  | 'pending'     // Not yet executed
  | 'running'     // Currently executing
  | 'completed'   // Successfully completed
  | 'failed'      // Failed with error
  | 'skipped';    // Skipped (e.g., conditional step)

/**
 * A single step in a pipeline
 */
export interface PipelineStep<T extends OperationParams = OperationParams> {
  /** Unique identifier for this step */
  id: string;
  /** Human-readable name for the step */
  name: string;
  /** The operation to perform */
  params: T;
  /** Current execution status */
  status: StepStatus;
  /** Whether this step is enabled */
  enabled: boolean;
  /** Result image URL after execution */
  resultUrl?: string;
  /** Error if step failed */
  error?: ApiOperationError;
  /** Execution duration in milliseconds */
  duration?: number;
  /** Timestamp when step started */
  startedAt?: number;
  /** Timestamp when step completed */
  completedAt?: number;
}

// ==================== Pipeline Definition ====================

/**
 * Execution mode for the pipeline
 */
export type ExecutionMode =
  | 'sequential'  // Execute steps one by one
  | 'preview';    // Preview each step before continuing

/**
 * A complete pipeline definition
 */
export interface Pipeline {
  /** Unique identifier */
  id: string;
  /** Human-readable name */
  name: string;
  /** Optional description */
  description?: string;
  /** Steps in execution order */
  steps: PipelineStep[];
  /** Current execution mode */
  executionMode: ExecutionMode;
  /** Pipeline creation timestamp */
  createdAt: number;
  /** Last modified timestamp */
  updatedAt: number;
  /** Whether this is a preset pipeline */
  isPreset?: boolean;
  /** Category for organization */
  category?: string;
  /** Tags for filtering */
  tags?: string[];
}

// ==================== Pipeline Execution ====================

/**
 * Current state of pipeline execution
 */
export type PipelineExecutionStatus =
  | 'idle'        // Not started
  | 'running'     // Executing steps
  | 'paused'      // Paused (in preview mode)
  | 'completed'   // All steps completed successfully
  | 'failed'      // At least one step failed
  | 'cancelled';  // Cancelled by user

/**
 * Result of executing a single step
 */
export interface StepExecutionResult {
  stepId: string;
  success: boolean;
  resultUrl?: string;
  structuredPrompt?: FIBOStructuredPrompt;
  error?: ApiOperationError;
  duration: number;
}

/**
 * Result of executing an entire pipeline
 */
export interface PipelineExecutionResult {
  pipelineId: string;
  status: PipelineExecutionStatus;
  /** Input image URL */
  inputUrl: string;
  /** Final output URL (last successful step) */
  outputUrl?: string;
  /** Structured prompt after execution */
  structuredPrompt?: FIBOStructuredPrompt;
  /** Results for each step */
  stepResults: StepExecutionResult[];
  /** Total execution time */
  totalDuration: number;
  /** Error if pipeline failed */
  error?: ApiOperationError;
}

/**
 * Callback for step completion during execution
 */
export type OnStepComplete = (result: StepExecutionResult, step: PipelineStep) => void;

/**
 * Callback for pipeline progress updates
 */
export type OnPipelineProgress = (
  currentStep: number,
  totalSteps: number,
  status: PipelineExecutionStatus
) => void;

/**
 * Options for pipeline execution
 */
export interface PipelineExecutionOptions {
  /** Input image URL */
  inputUrl: string;
  /** Initial structured prompt (optional) */
  structuredPrompt?: FIBOStructuredPrompt;
  /** Callback after each step completes */
  onStepComplete?: OnStepComplete;
  /** Callback for progress updates */
  onProgress?: OnPipelineProgress;
  /** AbortController signal for cancellation */
  signal?: AbortSignal;
  /** Whether to stop on first error (default: true) */
  stopOnError?: boolean;
}

// ==================== Pipeline Builder ====================

/**
 * Operation metadata for the builder UI
 */
export interface OperationMetadata {
  type: PipelineOperationType;
  name: string;
  description: string;
  icon: string;
  category: OperationCategory;
  /** Whether operation requires an input image */
  requiresImage: boolean;
  /** Whether operation requires a mask */
  requiresMask: boolean;
  /** Whether operation requires a prompt */
  requiresPrompt: boolean;
  /** Whether operation requires a structured prompt */
  requiresStructuredPrompt: boolean;
  /** Default parameters */
  defaultParams: Partial<OperationParams>;
}

/**
 * Registry of all available operations
 */
export type OperationRegistry = Record<PipelineOperationType, OperationMetadata>;

// ==================== Pipeline Preset ====================

/**
 * A saved pipeline preset that can be reused
 */
export interface PipelinePreset {
  id: string;
  name: string;
  description?: string;
  category: string;
  icon?: string;
  /** Template pipeline (steps without results) */
  template: Omit<Pipeline, 'id' | 'createdAt' | 'updatedAt'>;
  /** Whether this is a built-in preset */
  isBuiltIn: boolean;
  /** Number of times used */
  usageCount: number;
  /** Last used timestamp */
  lastUsedAt?: number;
}

// ==================== History Entry ====================

/**
 * Pipeline execution history entry
 */
export interface PipelineHistoryEntry {
  id: string;
  pipelineId: string;
  pipelineName: string;
  inputUrl: string;
  outputUrl?: string;
  steps: Array<{
    name: string;
    type: PipelineOperationType;
    status: StepStatus;
    resultUrl?: string;
  }>;
  status: PipelineExecutionStatus;
  executedAt: number;
  duration: number;
}

// ==================== Utility Types ====================

/**
 * Extract the params type for a specific operation
 */
export type ParamsForOperation<T extends PipelineOperationType> =
  Extract<OperationParams, { type: T }>;

/**
 * Create a step with proper typing
 */
export type CreateStepInput<T extends PipelineOperationType> = {
  name?: string;
  type: T;
  params: Omit<ParamsForOperation<T>, 'type'>;
  enabled?: boolean;
};
