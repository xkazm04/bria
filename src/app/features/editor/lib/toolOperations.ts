/**
 * Tool Operations
 *
 * Maps toolbar tools to their corresponding API operations.
 * Uses typed error system for graceful failure handling.
 */

import type { ToolId } from '../components/BottomToolbar';
import type { FIBOStructuredPrompt } from '@/lib/types';
import * as api from './api';
import {
  ApiOperationError,
  transformError,
  createValidationError,
} from './errors';

export interface ToolOperationResult {
  success: boolean;
  resultUrl?: string;
  error?: ApiOperationError;
  /** @deprecated Use error.userMessage instead */
  errorMessage?: string;
}

export interface ToolOperationContext {
  image: string;
  mask?: string;
  prompt?: string;
  structuredPrompt?: FIBOStructuredPrompt;
  referenceImage?: string;
}

/**
 * Execute a tool operation based on the tool ID.
 * Returns typed errors with user-friendly messages and retry capabilities.
 */
export async function executeToolOperation(
  toolId: ToolId,
  context: ToolOperationContext
): Promise<ToolOperationResult> {
  const { image, mask, prompt, structuredPrompt, referenceImage } = context;

  try {
    switch (toolId) {
      // Camera group tools - use FIBO refine
      case 'aperture':
        if (!structuredPrompt) {
          return {
            success: false,
            error: createValidationError(toolId, 'Please analyze the image first to enable aperture adjustment.'),
          };
        }
        const apertureResult = await api.refineImage(
          image,
          structuredPrompt,
          'Adjust depth of field to create bokeh effect',
          { guidanceScale: 5 }
        );
        if (!apertureResult.success) {
          return {
            success: false,
            error: transformError(toolId, apertureResult.error),
            errorMessage: apertureResult.error,
          };
        }
        return {
          success: true,
          resultUrl: apertureResult.image?.url,
        };

      case 'focus':
        if (!structuredPrompt) {
          return {
            success: false,
            error: createValidationError(toolId, 'Please analyze the image first to enable focus adjustment.'),
          };
        }
        const focusResult = await api.refineImage(
          image,
          structuredPrompt,
          'Adjust focus to sharpen the subject',
          { guidanceScale: 5 }
        );
        if (!focusResult.success) {
          return {
            success: false,
            error: transformError(toolId, focusResult.error),
            errorMessage: focusResult.error,
          };
        }
        return {
          success: true,
          resultUrl: focusResult.image?.url,
        };

      case 'contrast':
        if (!structuredPrompt) {
          return {
            success: false,
            error: createValidationError(toolId, 'Please analyze the image first to enable contrast adjustment.'),
          };
        }
        const contrastResult = await api.refineImage(
          image,
          structuredPrompt,
          'Enhance contrast and tonal range',
          { guidanceScale: 5 }
        );
        if (!contrastResult.success) {
          return {
            success: false,
            error: transformError(toolId, contrastResult.error),
            errorMessage: contrastResult.error,
          };
        }
        return {
          success: true,
          resultUrl: contrastResult.image?.url,
        };

      // Edit group tools - use Bria
      case 'erase':
        if (!mask) {
          return {
            success: false,
            error: createValidationError(toolId, 'Please draw a mask over the area you want to erase.'),
          };
        }
        const eraseResult = await api.eraseFromImage(image, mask);
        if (!eraseResult.success) {
          return {
            success: false,
            error: transformError(toolId, eraseResult.error),
            errorMessage: eraseResult.error,
          };
        }
        return {
          success: true,
          resultUrl: eraseResult.resultUrl,
        };

      case 'blend':
        if (!mask || !prompt) {
          return {
            success: false,
            error: createValidationError(
              toolId,
              !mask
                ? 'Please draw a mask where you want to blend content.'
                : 'Please provide a description of what to blend.'
            ),
          };
        }
        const blendResult = await api.genFillImage(image, {
          mask,
          prompt,
          referenceImage,
        });
        if (!blendResult.success) {
          return {
            success: false,
            error: transformError(toolId, blendResult.error),
            errorMessage: blendResult.error,
          };
        }
        return {
          success: true,
          resultUrl: blendResult.resultUrl,
        };

      case 'expand':
        const expandResult = await api.expandImage(image, {
          expandUp: 0.2,
          expandDown: 0.2,
          expandLeft: 0.2,
          expandRight: 0.2,
        });
        if (!expandResult.success) {
          return {
            success: false,
            error: transformError(toolId, expandResult.error),
            errorMessage: expandResult.error,
          };
        }
        return {
          success: true,
          resultUrl: expandResult.resultUrl,
        };

      // AI Operations group tools - use Bria
      case 'remove-bg':
        const removeBgResult = await api.removeBackground(image);
        if (!removeBgResult.success) {
          return {
            success: false,
            error: transformError(toolId, removeBgResult.error),
            errorMessage: removeBgResult.error,
          };
        }
        return {
          success: true,
          resultUrl: removeBgResult.resultUrl,
        };

      case 'enhance':
        const enhanceResult = await api.enhanceImage(image);
        if (!enhanceResult.success) {
          return {
            success: false,
            error: transformError(toolId, enhanceResult.error),
            errorMessage: enhanceResult.error,
          };
        }
        return {
          success: true,
          resultUrl: enhanceResult.resultUrl,
        };

      case 'gen-fill':
        if (!mask || !prompt) {
          return {
            success: false,
            error: createValidationError(
              toolId,
              !mask
                ? 'Please draw a mask for the area to fill.'
                : 'Please describe what you want to generate.'
            ),
          };
        }
        const genFillResult = await api.genFillImage(image, {
          mask,
          prompt,
          referenceImage,
        });
        if (!genFillResult.success) {
          return {
            success: false,
            error: transformError(toolId, genFillResult.error),
            errorMessage: genFillResult.error,
          };
        }
        return {
          success: true,
          resultUrl: genFillResult.resultUrl,
        };

      default:
        return {
          success: false,
          error: createValidationError(toolId, `Unknown tool: ${toolId}`),
        };
    }
  } catch (err) {
    // Catch any unexpected errors (network failures, etc.)
    const error = transformError(toolId, err);
    return {
      success: false,
      error,
      errorMessage: error.userMessage,
    };
  }
}

/**
 * Check if a tool requires a mask
 */
export function toolRequiresMask(toolId: ToolId): boolean {
  return ['erase', 'blend', 'gen-fill'].includes(toolId);
}

/**
 * Check if a tool requires a prompt
 */
export function toolRequiresPrompt(toolId: ToolId): boolean {
  return ['blend', 'gen-fill'].includes(toolId);
}

/**
 * Check if a tool uses FIBO (requires structured prompt)
 */
export function toolUsesFibo(toolId: ToolId): boolean {
  return ['aperture', 'focus', 'contrast'].includes(toolId);
}

/**
 * Get human-readable name for a tool
 */
export function getToolDisplayName(toolId: ToolId): string {
  const names: Record<ToolId, string> = {
    aperture: 'Aperture Adjustment',
    focus: 'Focus Adjustment',
    contrast: 'Contrast Enhancement',
    erase: 'Erase Object',
    blend: 'Blend Content',
    expand: 'Expand Canvas',
    'remove-bg': 'Remove Background',
    enhance: 'Enhance (2x Upscale)',
    'gen-fill': 'Generative Fill',
  };
  return names[toolId] || toolId;
}

/**
 * Tool operation with recording support
 * Wraps executeToolOperation to optionally record the operation for action macros
 */
export interface RecordableToolOperationOptions {
  /** Whether to record this operation */
  record?: boolean;
  /** Callback to record the step */
  onRecord?: (toolId: ToolId, name: string, params?: Record<string, unknown>) => void;
}

export async function executeToolOperationWithRecording(
  toolId: ToolId,
  context: ToolOperationContext,
  options: RecordableToolOperationOptions = {}
): Promise<ToolOperationResult> {
  const { record = false, onRecord } = options;

  // Execute the operation
  const result = await executeToolOperation(toolId, context);

  // Record if requested and successful
  if (record && result.success && onRecord) {
    const name = getToolDisplayName(toolId);
    const params: Record<string, unknown> = {};

    // Capture relevant params based on tool type
    if (toolId === 'expand') {
      params.expandUp = 0.2;
      params.expandDown = 0.2;
      params.expandLeft = 0.2;
      params.expandRight = 0.2;
    }

    if (context.prompt && toolRequiresPrompt(toolId)) {
      params.prompt = context.prompt;
    }

    onRecord(toolId, name, Object.keys(params).length > 0 ? params : undefined);
  }

  return result;
}
