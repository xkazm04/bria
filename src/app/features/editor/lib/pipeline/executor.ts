/**
 * Pipeline Executor
 *
 * Executes operation pipelines step by step, handling errors,
 * progress reporting, and cancellation.
 */

import type { FIBOStructuredPrompt } from '@/lib/types';
import type {
  Pipeline,
  PipelineStep,
  PipelineExecutionResult,
  PipelineExecutionOptions,
  StepExecutionResult,
  PipelineExecutionStatus,
  OperationParams,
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
} from './types';
import * as api from '../api';
import { transformError, ApiOperationError } from '../errors';

// ==================== Step Executors ====================

/**
 * Execute a single operation step
 */
async function executeStep(
  step: PipelineStep,
  inputUrl: string,
  structuredPrompt: FIBOStructuredPrompt | undefined,
  signal?: AbortSignal
): Promise<StepExecutionResult> {
  const startTime = Date.now();

  try {
    // Check for cancellation
    if (signal?.aborted) {
      throw new Error('Pipeline execution cancelled');
    }

    const result = await executeOperation(
      step.params,
      inputUrl,
      structuredPrompt
    );

    return {
      stepId: step.id,
      success: result.success,
      resultUrl: result.resultUrl,
      structuredPrompt: result.structuredPrompt,
      error: result.error,
      duration: Date.now() - startTime,
    };
  } catch (error) {
    return {
      stepId: step.id,
      success: false,
      error: transformError(`pipeline.${step.params.type}`, error),
      duration: Date.now() - startTime,
    };
  }
}

/**
 * Execute an operation based on its parameters
 */
async function executeOperation(
  params: OperationParams,
  inputUrl: string,
  structuredPrompt?: FIBOStructuredPrompt
): Promise<{
  success: boolean;
  resultUrl?: string;
  structuredPrompt?: FIBOStructuredPrompt;
  error?: ApiOperationError;
}> {
  switch (params.type) {
    // Basic Bria operations
    case 'remove-bg':
      return executeRemoveBg(inputUrl);

    case 'enhance':
      return executeEnhance(inputUrl);

    case 'expand':
      return executeExpand(inputUrl, params);

    case 'erase':
      return executeErase(inputUrl, params);

    case 'gen-fill':
      return executeGenFill(inputUrl, params);

    case 'blur-bg':
      return executeBlurBg(inputUrl, params);

    case 'replace-bg':
      return executeReplaceBg(inputUrl, params);

    // FIBO operations
    case 'fibo-generate':
      return executeFiboGenerate(params);

    case 'fibo-refine':
      return executeFiboRefine(inputUrl, params, structuredPrompt);

    case 'fibo-inspire':
      return executeFiboInspire(inputUrl, params);

    // Camera adjustments
    case 'aperture':
    case 'focus':
    case 'contrast':
      return executeCameraAdjust(inputUrl, params);

    // AI Magic operations
    case 'mood-transformer':
      return executeMoodTransformer(inputUrl, params, structuredPrompt);

    // Complex AI Magic operations delegate to API routes
    case 'scene-director':
    case 'product-photographer':
    case 'cleanup-wizard':
    case 'variations':
      return executeAIMagicOperation(inputUrl, params, structuredPrompt);

    default:
      return {
        success: false,
        error: transformError('pipeline.unknown', `Unknown operation type`),
      };
  }
}

// ==================== Individual Operation Executors ====================

async function executeRemoveBg(inputUrl: string) {
  const result = await api.removeBackground(inputUrl);
  if (!result.success) {
    return {
      success: false,
      error: transformError('remove-bg', result.error),
    };
  }
  return { success: true, resultUrl: result.resultUrl };
}

async function executeEnhance(inputUrl: string) {
  const result = await api.enhanceImage(inputUrl);
  if (!result.success) {
    return {
      success: false,
      error: transformError('enhance', result.error),
    };
  }
  return { success: true, resultUrl: result.resultUrl };
}

async function executeExpand(inputUrl: string, params: ExpandParams) {
  const result = await api.expandImage(inputUrl, {
    expandUp: params.expandUp,
    expandDown: params.expandDown,
    expandLeft: params.expandLeft,
    expandRight: params.expandRight,
  });
  if (!result.success) {
    return {
      success: false,
      error: transformError('expand', result.error),
    };
  }
  return { success: true, resultUrl: result.resultUrl };
}

async function executeErase(inputUrl: string, params: EraseParams) {
  const result = await api.eraseFromImage(inputUrl, params.mask);
  if (!result.success) {
    return {
      success: false,
      error: transformError('erase', result.error),
    };
  }
  return { success: true, resultUrl: result.resultUrl };
}

async function executeGenFill(inputUrl: string, params: GenFillParams) {
  const result = await api.genFillImage(inputUrl, {
    mask: params.mask,
    prompt: params.prompt,
    referenceImage: params.referenceImage,
    seed: params.seed,
  });
  if (!result.success) {
    return {
      success: false,
      error: transformError('gen-fill', result.error),
    };
  }
  return { success: true, resultUrl: result.resultUrl };
}

async function executeBlurBg(inputUrl: string, params: BlurBgParams) {
  const result = await api.blurBackground(inputUrl, params.blurLevel);
  if (!result.success) {
    return {
      success: false,
      error: transformError('blur-bg', result.error),
    };
  }
  return { success: true, resultUrl: result.resultUrl };
}

async function executeReplaceBg(inputUrl: string, params: ReplaceBgParams) {
  // Replace background uses remove-bg + FIBO generate for background
  // For now, use the gen-fill approach with full image mask
  const response = await fetch('/api/bria/replace-bg', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image: inputUrl,
      prompt: params.prompt,
      negativePrompt: params.negativePrompt,
      seed: params.seed,
    }),
  });
  const result = await response.json();
  if (!result.success) {
    return {
      success: false,
      error: transformError('replace-bg', result.error),
    };
  }
  return { success: true, resultUrl: result.resultUrl };
}

async function executeFiboGenerate(params: FiboGenerateParams) {
  const result = await api.generateImage(params.prompt, {
    aspectRatio: params.aspectRatio,
    steps: params.steps,
    guidanceScale: params.guidanceScale,
    negativePrompt: params.negativePrompt,
    seed: params.seed,
  });
  if (!result.success) {
    return {
      success: false,
      error: transformError('fibo-generate', result.error),
    };
  }
  return {
    success: true,
    resultUrl: result.image?.url,
    structuredPrompt: result.structuredPrompt,
  };
}

async function executeFiboRefine(
  inputUrl: string,
  params: FiboRefineParams,
  existingPrompt?: FIBOStructuredPrompt
) {
  const prompt = params.structuredPrompt || existingPrompt;
  if (!prompt) {
    return {
      success: false,
      error: transformError(
        'fibo-refine',
        'Structured prompt required for FIBO Refine. Run FIBO Inspire first.'
      ),
    };
  }

  const result = await api.refineImage(inputUrl, prompt, params.instruction, {
    guidanceScale: params.guidanceScale,
    seed: params.seed,
  });
  if (!result.success) {
    return {
      success: false,
      error: transformError('fibo-refine', result.error),
    };
  }
  return {
    success: true,
    resultUrl: result.image?.url,
    structuredPrompt: result.structuredPrompt,
  };
}

async function executeFiboInspire(inputUrl: string, params: FiboInspireParams) {
  const result = await api.inspireFromImage(inputUrl, {
    aspectRatio: params.aspectRatio,
    seed: params.seed,
  });
  if (!result.success) {
    return {
      success: false,
      error: transformError('fibo-inspire', result.error),
    };
  }
  return {
    success: true,
    resultUrl: result.image?.url,
    structuredPrompt: result.structuredPrompt,
  };
}

async function executeCameraAdjust(
  inputUrl: string,
  params: CameraAdjustParams
) {
  const instructions: Record<string, string> = {
    aperture: 'Adjust depth of field to create bokeh effect',
    focus: 'Adjust focus to sharpen the subject',
    contrast: 'Enhance contrast and tonal range',
  };

  const result = await api.refineImage(
    inputUrl,
    params.structuredPrompt,
    instructions[params.type],
    { guidanceScale: 5, seed: params.seed }
  );
  if (!result.success) {
    return {
      success: false,
      error: transformError(params.type, result.error),
    };
  }
  return {
    success: true,
    resultUrl: result.image?.url,
    structuredPrompt: result.structuredPrompt,
  };
}

async function executeMoodTransformer(
  inputUrl: string,
  params: MoodTransformerParams,
  existingPrompt?: FIBOStructuredPrompt
) {
  const response = await fetch('/api/ai/mood-transformer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageUrl: inputUrl,
      targetMood: params.targetMood,
      structuredPrompt: params.structuredPrompt || existingPrompt,
    }),
  });
  const result = await response.json();
  if (!result.success) {
    return {
      success: false,
      error: transformError('mood-transformer', result.error),
    };
  }
  return {
    success: true,
    resultUrl: result.imageUrl,
    structuredPrompt: result.structuredPrompt,
  };
}

async function executeAIMagicOperation(
  inputUrl: string,
  params: OperationParams,
  structuredPrompt?: FIBOStructuredPrompt
) {
  const endpoint = `/api/ai/${params.type}`;
  const body: Record<string, unknown> = {
    imageUrl: inputUrl,
    structuredPrompt,
    ...params,
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!result.success) {
    return {
      success: false,
      error: transformError(params.type, result.error),
    };
  }
  return {
    success: true,
    resultUrl: result.imageUrl || result.images?.[0]?.url,
    structuredPrompt: result.structuredPrompt,
  };
}

// ==================== Pipeline Executor ====================

/**
 * Execute a complete pipeline
 */
export async function executePipeline(
  pipeline: Pipeline,
  options: PipelineExecutionOptions
): Promise<PipelineExecutionResult> {
  const {
    inputUrl,
    structuredPrompt: initialPrompt,
    onStepComplete,
    onProgress,
    signal,
    stopOnError = true,
  } = options;

  const startTime = Date.now();
  const stepResults: StepExecutionResult[] = [];
  let currentUrl = inputUrl;
  let currentPrompt = initialPrompt;
  let status: PipelineExecutionStatus = 'running';

  // Filter enabled steps
  const enabledSteps = pipeline.steps.filter((step) => step.enabled);
  const totalSteps = enabledSteps.length;

  // Report initial progress
  onProgress?.(0, totalSteps, 'running');

  for (let i = 0; i < enabledSteps.length; i++) {
    const step = enabledSteps[i];

    // Check for cancellation
    if (signal?.aborted) {
      status = 'cancelled';
      break;
    }

    // Execute step
    const result = await executeStep(step, currentUrl, currentPrompt, signal);
    stepResults.push(result);

    // Notify step completion
    onStepComplete?.(result, step);

    // Update progress
    onProgress?.(i + 1, totalSteps, result.success ? 'running' : 'failed');

    if (result.success) {
      // Update current URL and prompt for next step
      if (result.resultUrl) {
        currentUrl = result.resultUrl;
      }
      if (result.structuredPrompt) {
        currentPrompt = result.structuredPrompt;
      }
    } else {
      // Handle failure
      if (stopOnError) {
        status = 'failed';
        break;
      }
    }
  }

  // Determine final status
  if (status === 'running') {
    const hasFailures = stepResults.some((r) => !r.success);
    status = hasFailures ? 'failed' : 'completed';
  }

  // Report final progress
  onProgress?.(enabledSteps.length, totalSteps, status);

  // Find the last successful result
  const lastSuccess = [...stepResults].reverse().find((r) => r.success);

  return {
    pipelineId: pipeline.id,
    status,
    inputUrl,
    outputUrl: lastSuccess?.resultUrl || inputUrl,
    structuredPrompt: currentPrompt,
    stepResults,
    totalDuration: Date.now() - startTime,
    error: stepResults.find((r) => !r.success)?.error,
  };
}

/**
 * Execute a single step in isolation (for preview mode)
 */
export async function executeStepPreview(
  step: PipelineStep,
  inputUrl: string,
  structuredPrompt?: FIBOStructuredPrompt
): Promise<StepExecutionResult> {
  return executeStep(step, inputUrl, structuredPrompt);
}

/**
 * Validate a pipeline before execution
 */
export function validatePipeline(pipeline: Pipeline): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const enabledSteps = pipeline.steps.filter((s) => s.enabled);

  if (enabledSteps.length === 0) {
    errors.push('Pipeline has no enabled steps');
  }

  // Check first step requirements
  const firstStep = enabledSteps[0];
  if (firstStep) {
    const needsImage =
      firstStep.params.type !== 'fibo-generate' &&
      firstStep.params.type !== 'scene-director';
    if (needsImage) {
      // First step requires an input image
      // This will be validated at runtime
    }
  }

  // Check for mask/prompt requirements
  for (const step of enabledSteps) {
    const params = step.params;
    switch (params.type) {
      case 'erase':
        if (!params.mask) {
          errors.push(`Step "${step.name}" requires a mask`);
        }
        break;
      case 'gen-fill':
        if (!params.mask) {
          errors.push(`Step "${step.name}" requires a mask`);
        }
        if (!params.prompt) {
          errors.push(`Step "${step.name}" requires a prompt`);
        }
        break;
      case 'fibo-generate':
        if (!params.prompt) {
          errors.push(`Step "${step.name}" requires a prompt`);
        }
        break;
      case 'fibo-refine':
        if (!params.instruction) {
          errors.push(`Step "${step.name}" requires an instruction`);
        }
        break;
      case 'replace-bg':
        if (!params.prompt) {
          errors.push(`Step "${step.name}" requires a background prompt`);
        }
        break;
      case 'mood-transformer':
        if (!params.targetMood) {
          errors.push(`Step "${step.name}" requires a target mood`);
        }
        break;
      case 'scene-director':
        if (!params.description) {
          errors.push(`Step "${step.name}" requires a description`);
        }
        break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
