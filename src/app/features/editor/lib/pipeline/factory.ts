/**
 * Pipeline Factory
 *
 * Utility functions for creating, manipulating, and serializing pipelines.
 */

import type {
  Pipeline,
  PipelineStep,
  PipelineOperationType,
  OperationParams,
  CreateStepInput,
  PipelinePreset,
  ExecutionMode,
} from './types';
import { OPERATION_REGISTRY, getOperationMetadata } from './registry';

// ==================== ID Generation ====================

/**
 * Generate a unique ID for pipelines and steps
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

// ==================== Step Creation ====================

/**
 * Create a pipeline step with proper defaults
 */
export function createStep<T extends PipelineOperationType>(
  input: CreateStepInput<T>
): PipelineStep {
  const metadata = getOperationMetadata(input.type);
  const defaultParams = metadata.defaultParams as OperationParams;

  return {
    id: generateId(),
    name: input.name || metadata.name,
    params: {
      ...defaultParams,
      ...input.params,
      type: input.type,
    } as OperationParams,
    status: 'pending',
    enabled: input.enabled ?? true,
  };
}

/**
 * Create a step from a tool ID (for compatibility with existing toolbar)
 */
export function createStepFromToolId(
  toolId: PipelineOperationType,
  overrides?: Partial<OperationParams>
): PipelineStep {
  return createStep({
    type: toolId,
    params: overrides || {},
  } as CreateStepInput<typeof toolId>);
}

// ==================== Pipeline Creation ====================

/**
 * Create an empty pipeline
 */
export function createEmptyPipeline(name?: string): Pipeline {
  const now = Date.now();
  return {
    id: generateId(),
    name: name || 'New Pipeline',
    steps: [],
    executionMode: 'sequential',
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Create a pipeline from a list of operation types
 */
export function createPipeline(
  name: string,
  operations: Array<CreateStepInput<PipelineOperationType>>
): Pipeline {
  const now = Date.now();
  return {
    id: generateId(),
    name,
    steps: operations.map((op) => createStep(op)),
    executionMode: 'sequential',
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Create a pipeline from a preset
 */
export function createPipelineFromPreset(preset: PipelinePreset): Pipeline {
  const now = Date.now();
  return {
    ...preset.template,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    steps: preset.template.steps.map((step) => ({
      ...step,
      id: generateId(),
      status: 'pending' as const,
      resultUrl: undefined,
      error: undefined,
      duration: undefined,
      startedAt: undefined,
      completedAt: undefined,
    })),
  };
}

// ==================== Pipeline Manipulation ====================

/**
 * Add a step to a pipeline
 */
export function addStep(pipeline: Pipeline, step: PipelineStep): Pipeline {
  return {
    ...pipeline,
    steps: [...pipeline.steps, step],
    updatedAt: Date.now(),
  };
}

/**
 * Add a step at a specific index
 */
export function insertStep(
  pipeline: Pipeline,
  step: PipelineStep,
  index: number
): Pipeline {
  const steps = [...pipeline.steps];
  steps.splice(index, 0, step);
  return {
    ...pipeline,
    steps,
    updatedAt: Date.now(),
  };
}

/**
 * Remove a step from a pipeline
 */
export function removeStep(pipeline: Pipeline, stepId: string): Pipeline {
  return {
    ...pipeline,
    steps: pipeline.steps.filter((s) => s.id !== stepId),
    updatedAt: Date.now(),
  };
}

/**
 * Update a step in a pipeline
 */
export function updateStep(
  pipeline: Pipeline,
  stepId: string,
  updates: Partial<PipelineStep>
): Pipeline {
  return {
    ...pipeline,
    steps: pipeline.steps.map((s) =>
      s.id === stepId ? { ...s, ...updates } : s
    ),
    updatedAt: Date.now(),
  };
}

/**
 * Reorder steps in a pipeline
 */
export function reorderSteps(
  pipeline: Pipeline,
  fromIndex: number,
  toIndex: number
): Pipeline {
  const steps = [...pipeline.steps];
  const [removed] = steps.splice(fromIndex, 1);
  steps.splice(toIndex, 0, removed);
  return {
    ...pipeline,
    steps,
    updatedAt: Date.now(),
  };
}

/**
 * Toggle step enabled status
 */
export function toggleStep(pipeline: Pipeline, stepId: string): Pipeline {
  return {
    ...pipeline,
    steps: pipeline.steps.map((s) =>
      s.id === stepId ? { ...s, enabled: !s.enabled } : s
    ),
    updatedAt: Date.now(),
  };
}

/**
 * Set execution mode
 */
export function setExecutionMode(
  pipeline: Pipeline,
  mode: ExecutionMode
): Pipeline {
  return {
    ...pipeline,
    executionMode: mode,
    updatedAt: Date.now(),
  };
}

/**
 * Reset all step statuses to pending
 */
export function resetPipelineStatus(pipeline: Pipeline): Pipeline {
  return {
    ...pipeline,
    steps: pipeline.steps.map((s) => ({
      ...s,
      status: 'pending' as const,
      resultUrl: undefined,
      error: undefined,
      duration: undefined,
      startedAt: undefined,
      completedAt: undefined,
    })),
    updatedAt: Date.now(),
  };
}

/**
 * Clone a pipeline
 */
export function clonePipeline(pipeline: Pipeline, newName?: string): Pipeline {
  const now = Date.now();
  return {
    ...pipeline,
    id: generateId(),
    name: newName || `${pipeline.name} (copy)`,
    steps: pipeline.steps.map((s) => ({
      ...s,
      id: generateId(),
      status: 'pending' as const,
      resultUrl: undefined,
      error: undefined,
      duration: undefined,
      startedAt: undefined,
      completedAt: undefined,
    })),
    createdAt: now,
    updatedAt: now,
    isPreset: false,
  };
}

// ==================== Step Update Helpers ====================

/**
 * Update step params
 */
export function updateStepParams(
  pipeline: Pipeline,
  stepId: string,
  params: Partial<OperationParams>
): Pipeline {
  return {
    ...pipeline,
    steps: pipeline.steps.map((s) =>
      s.id === stepId
        ? { ...s, params: { ...s.params, ...params } as OperationParams }
        : s
    ),
    updatedAt: Date.now(),
  };
}

/**
 * Mark step as running
 */
export function markStepRunning(pipeline: Pipeline, stepId: string): Pipeline {
  return updateStep(pipeline, stepId, {
    status: 'running',
    startedAt: Date.now(),
  });
}

/**
 * Mark step as completed
 */
export function markStepCompleted(
  pipeline: Pipeline,
  stepId: string,
  resultUrl: string,
  duration: number
): Pipeline {
  return updateStep(pipeline, stepId, {
    status: 'completed',
    resultUrl,
    duration,
    completedAt: Date.now(),
  });
}

/**
 * Mark step as failed
 */
export function markStepFailed(
  pipeline: Pipeline,
  stepId: string,
  error: unknown,
  duration: number
): Pipeline {
  return updateStep(pipeline, stepId, {
    status: 'failed',
    error: error as PipelineStep['error'],
    duration,
    completedAt: Date.now(),
  });
}

// ==================== Serialization ====================

/**
 * Serialize a pipeline for storage (removes runtime data)
 */
export function serializePipeline(pipeline: Pipeline): string {
  const serializable = {
    ...pipeline,
    steps: pipeline.steps.map((s) => ({
      id: s.id,
      name: s.name,
      params: s.params,
      enabled: s.enabled,
    })),
  };
  return JSON.stringify(serializable);
}

/**
 * Deserialize a pipeline from storage
 */
export function deserializePipeline(json: string): Pipeline {
  const parsed = JSON.parse(json);
  return {
    ...parsed,
    steps: parsed.steps.map((s: PipelineStep) => ({
      ...s,
      status: 'pending' as const,
    })),
  };
}

/**
 * Convert pipeline to a preset
 */
export function pipelineToPreset(
  pipeline: Pipeline,
  category: string,
  isBuiltIn = false
): PipelinePreset {
  return {
    id: generateId(),
    name: pipeline.name,
    description: pipeline.description,
    category,
    template: {
      name: pipeline.name,
      description: pipeline.description,
      steps: pipeline.steps.map((s) => ({
        id: s.id,
        name: s.name,
        params: s.params,
        status: 'pending' as const,
        enabled: s.enabled,
      })),
      executionMode: pipeline.executionMode,
      category: pipeline.category,
      tags: pipeline.tags,
    },
    isBuiltIn,
    usageCount: 0,
  };
}

// ==================== Validation ====================

/**
 * Check if a pipeline is valid for execution
 */
export function isPipelineValid(pipeline: Pipeline): boolean {
  const enabledSteps = pipeline.steps.filter((s) => s.enabled);
  return enabledSteps.length > 0;
}

/**
 * Get the next step to execute
 */
export function getNextPendingStep(
  pipeline: Pipeline
): PipelineStep | undefined {
  return pipeline.steps.find(
    (s) => s.enabled && s.status === 'pending'
  );
}

/**
 * Get pipeline progress (0-1)
 */
export function getPipelineProgress(pipeline: Pipeline): number {
  const enabledSteps = pipeline.steps.filter((s) => s.enabled);
  if (enabledSteps.length === 0) return 0;

  const completedSteps = enabledSteps.filter(
    (s) => s.status === 'completed' || s.status === 'failed'
  );
  return completedSteps.length / enabledSteps.length;
}

/**
 * Check if pipeline is complete
 */
export function isPipelineComplete(pipeline: Pipeline): boolean {
  const enabledSteps = pipeline.steps.filter((s) => s.enabled);
  return enabledSteps.every(
    (s) => s.status === 'completed' || s.status === 'failed'
  );
}

/**
 * Check if pipeline has failed
 */
export function hasPipelineFailed(pipeline: Pipeline): boolean {
  return pipeline.steps.some((s) => s.enabled && s.status === 'failed');
}
