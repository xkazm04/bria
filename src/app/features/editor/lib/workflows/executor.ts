/**
 * Workflow Executor
 *
 * Executes action workflows by running each step through the appropriate API
 */

import type {
  ActionWorkflow,
  WorkflowStep,
  WorkflowExecutionResult,
  WorkflowStepError,
  ExpandParams,
  BlurParams,
  PresetParams,
  FiboRefineParams,
} from './types';
import type { ToolOperationContext, ToolOperationResult } from '../toolOperations';
import { executeToolOperation, toolRequiresMask, toolRequiresPrompt } from '../toolOperations';
import { createValidationError, transformError } from '../errors';
import * as api from '../api';
import { getPresetById, applyPresetToPrompt } from '../stylePresets';
import type { FIBOStructuredPrompt } from '@/lib/types';
import type { ToolId } from '../../components/BottomToolbar';

/**
 * Context required for workflow execution
 */
export interface WorkflowExecutionContext {
  /** Current image URL or base64 */
  image: string;
  /** Optional mask for operations that require it */
  mask?: string;
  /** Optional prompt for gen-fill operations */
  prompt?: string;
  /** Optional structured prompt for FIBO operations */
  structuredPrompt?: FIBOStructuredPrompt;
  /** Reference image for certain operations */
  referenceImage?: string;
  /** Callback for progress updates */
  onProgress?: (stepIndex: number, totalSteps: number, stepName: string) => void;
  /** Callback when each step completes */
  onStepComplete?: (stepIndex: number, result: ToolOperationResult) => void;
  /** Whether to stop on first error */
  stopOnError?: boolean;
}

/**
 * Map action step type to tool ID for execution
 */
function stepTypeToToolId(type: string): ToolId | null {
  const mapping: Record<string, ToolId> = {
    'remove-bg': 'remove-bg',
    enhance: 'enhance',
    expand: 'expand',
    erase: 'erase',
    'gen-fill': 'gen-fill',
    'blur-bg': 'aperture',
    aperture: 'aperture',
    focus: 'focus',
    contrast: 'contrast',
    blend: 'blend',
  };
  return mapping[type] || null;
}

/**
 * Execute a single workflow step
 */
async function executeStep(
  step: WorkflowStep,
  context: WorkflowExecutionContext,
  currentImage: string
): Promise<ToolOperationResult> {
  const { mask, prompt, structuredPrompt, referenceImage } = context;

  // Handle special step types
  if (step.type === 'apply-preset') {
    const params = step.params as PresetParams;
    const preset = getPresetById(params.presetId);
    if (!preset) {
      return {
        success: false,
        error: createValidationError('apply-preset', `Preset not found: ${params.presetId}`),
      };
    }

    if (!structuredPrompt) {
      return {
        success: false,
        error: createValidationError('apply-preset', 'Analyze the image first to apply a style preset.'),
      };
    }

    const updatedPrompt = applyPresetToPrompt(structuredPrompt, params.presetId);
    const result = await api.refineImage(
      currentImage,
      updatedPrompt,
      `Apply ${preset.name} style`,
      { guidanceScale: preset.generationSettings.guidanceScale }
    );

    if (!result.success) {
      return {
        success: false,
        error: transformError('apply-preset', result.error),
        errorMessage: result.error,
      };
    }
    return {
      success: true,
      resultUrl: result.image?.url,
    };
  }

  if (step.type === 'fibo-refine') {
    const params = step.params as FiboRefineParams;
    if (!structuredPrompt) {
      return {
        success: false,
        error: createValidationError('fibo.refine', 'Analyze the image first to use FIBO refine.'),
      };
    }

    const result = await api.refineImage(
      currentImage,
      structuredPrompt,
      params.instruction,
      { guidanceScale: params.guidanceScale || 5 }
    );

    if (!result.success) {
      return {
        success: false,
        error: transformError('fibo.refine', result.error),
        errorMessage: result.error,
      };
    }
    return {
      success: true,
      resultUrl: result.image?.url,
    };
  }

  if (step.type === 'fibo-inspire') {
    const result = await api.inspireFromImage(currentImage);
    if (!result.success) {
      return {
        success: false,
        error: transformError('fibo.inspire', result.error),
        errorMessage: result.error,
      };
    }
    return {
      success: true,
      resultUrl: result.image?.url,
    };
  }

  if (step.type === 'blur-bg') {
    const params = step.params as BlurParams;
    const result = await api.blurBackground(currentImage, params.blurLevel || 'medium');
    if (!result.success) {
      return {
        success: false,
        error: transformError('bria.blur', result.error),
        errorMessage: result.error,
      };
    }
    return {
      success: true,
      resultUrl: result.resultUrl,
    };
  }

  if (step.type === 'expand') {
    const params = step.params as ExpandParams;
    const result = await api.expandImage(currentImage, {
      expandUp: params.expandUp || 0.2,
      expandDown: params.expandDown || 0.2,
      expandLeft: params.expandLeft || 0.2,
      expandRight: params.expandRight || 0.2,
    });
    if (!result.success) {
      return {
        success: false,
        error: transformError('bria.expand', result.error),
        errorMessage: result.error,
      };
    }
    return {
      success: true,
      resultUrl: result.resultUrl,
    };
  }

  // Map to standard tool operation
  const toolId = stepTypeToToolId(step.type);
  if (!toolId) {
    return {
      success: false,
      error: createValidationError(step.type, `Unknown step type: ${step.type}`),
    };
  }

  // Check requirements
  if (toolRequiresMask(toolId) && !mask) {
    return {
      success: false,
      error: createValidationError(toolId, `Step "${step.name}" requires a mask. Please draw one first.`),
    };
  }

  if (toolRequiresPrompt(toolId) && !prompt) {
    return {
      success: false,
      error: createValidationError(toolId, `Step "${step.name}" requires a prompt. Please enter one first.`),
    };
  }

  const toolContext: ToolOperationContext = {
    image: currentImage,
    mask,
    prompt,
    structuredPrompt,
    referenceImage,
  };

  return executeToolOperation(toolId, toolContext);
}

/**
 * Execute a complete action workflow (all enabled steps)
 */
export async function executeWorkflow(
  workflow: ActionWorkflow,
  context: WorkflowExecutionContext
): Promise<WorkflowExecutionResult> {
  const startTime = Date.now();
  const errors: WorkflowStepError[] = [];
  const enabledSteps = workflow.steps.filter((step) => step.enabled);

  let currentImage = context.image;
  let stepsCompleted = 0;

  for (let i = 0; i < enabledSteps.length; i++) {
    const step = enabledSteps[i];

    // Report progress
    if (context.onProgress) {
      context.onProgress(i, enabledSteps.length, step.name);
    }

    try {
      const result = await executeStep(step, context, currentImage);

      if (context.onStepComplete) {
        context.onStepComplete(i, result);
      }

      if (result.success && result.resultUrl) {
        currentImage = result.resultUrl;
        stepsCompleted++;
      } else {
        errors.push({
          stepId: step.id,
          stepName: step.name,
          error: result.error?.userMessage || result.errorMessage || 'Unknown error',
          timestamp: Date.now(),
        });

        if (context.stopOnError) {
          break;
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unexpected error';
      errors.push({
        stepId: step.id,
        stepName: step.name,
        error: errorMessage,
        timestamp: Date.now(),
      });

      if (context.stopOnError) {
        break;
      }
    }
  }

  return {
    success: errors.length === 0,
    workflow,
    stepsCompleted,
    stepsTotal: enabledSteps.length,
    errors,
    resultImageUrl: currentImage !== context.image ? currentImage : undefined,
    duration: Date.now() - startTime,
  };
}

/**
 * Validate that a workflow can be executed with the given context
 */
export function validateWorkflowContext(
  workflow: ActionWorkflow,
  context: WorkflowExecutionContext
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const enabledSteps = workflow.steps.filter((step) => step.enabled);

  if (!context.image) {
    issues.push('No image provided');
  }

  for (const step of enabledSteps) {
    const toolId = stepTypeToToolId(step.type);

    if (toolId && toolRequiresMask(toolId) && !context.mask) {
      issues.push(`Step "${step.name}" requires a mask`);
    }

    if (toolId && toolRequiresPrompt(toolId) && !context.prompt) {
      issues.push(`Step "${step.name}" requires a prompt`);
    }

    if (['aperture', 'focus', 'contrast', 'apply-preset', 'fibo-refine'].includes(step.type)) {
      if (!context.structuredPrompt) {
        issues.push(`Step "${step.name}" requires a structured prompt`);
      }
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/**
 * Estimate execution time for a workflow (in ms)
 */
export function estimateExecutionTime(workflow: ActionWorkflow): number {
  const enabledSteps = workflow.steps.filter((step) => step.enabled);

  const timeEstimates: Record<string, number> = {
    'remove-bg': 3000,
    enhance: 5000,
    expand: 4000,
    erase: 3000,
    'gen-fill': 5000,
    'blur-bg': 2000,
    aperture: 4000,
    focus: 4000,
    contrast: 4000,
    'apply-preset': 5000,
    'fibo-refine': 5000,
    'fibo-inspire': 5000,
  };

  return enabledSteps.reduce((total, step) => {
    return total + (timeEstimates[step.type] || 3000);
  }, 0);
}

// =============================================================================
// Legacy Compatibility
// =============================================================================

/** @deprecated Use executeWorkflow instead */
export const executeAction = executeWorkflow;

/** @deprecated Use validateWorkflowContext instead */
export const validateActionContext = validateWorkflowContext;

/** @deprecated Use WorkflowExecutionContext instead */
export type ActionExecutionContext = WorkflowExecutionContext;
