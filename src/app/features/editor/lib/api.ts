/**
 * Editor API Helper Functions
 *
 * Client-side functions to call the Bria and FIBO API routes.
 * All functions transform errors using the typed error system.
 */

import type { AspectRatio, FIBOStructuredPrompt } from '@/lib/types';
import {
  ApiOperationError,
  transformError,
  createNetworkError,
} from './errors';

// ==================== Bria API Helpers ====================

export interface BriaApiResponse {
  success: boolean;
  resultUrl?: string;
  seed?: number;
  error?: string;
}

export async function blurBackground(
  image: string,
  blurLevel: 'low' | 'medium' | 'high' = 'medium'
): Promise<BriaApiResponse> {
  const response = await fetch('/api/bria/blur', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, blurLevel }),
  });
  return response.json();
}

export async function removeBackground(image: string): Promise<BriaApiResponse> {
  const response = await fetch('/api/bria/remove-bg', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image }),
  });
  return response.json();
}

export async function enhanceImage(image: string): Promise<BriaApiResponse> {
  const response = await fetch('/api/bria/enhance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image }),
  });
  return response.json();
}

export interface ExpandOptions {
  expandUp?: number;
  expandDown?: number;
  expandLeft?: number;
  expandRight?: number;
}

export async function expandImage(
  image: string,
  options: ExpandOptions = {}
): Promise<BriaApiResponse> {
  const response = await fetch('/api/bria/expand', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, ...options }),
  });
  return response.json();
}

export async function eraseFromImage(
  image: string,
  mask: string
): Promise<BriaApiResponse> {
  const response = await fetch('/api/bria/erase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, mask }),
  });
  return response.json();
}

export interface GenFillOptions {
  mask: string;
  prompt: string;
  referenceImage?: string;
  seed?: number;
}

export async function genFillImage(
  image: string,
  options: GenFillOptions
): Promise<BriaApiResponse> {
  const response = await fetch('/api/bria/gen-fill', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, ...options }),
  });
  return response.json();
}

// ==================== FIBO API Helpers ====================

export interface FiboApiResponse {
  success: boolean;
  image?: {
    url: string;
    width: number;
    height: number;
  };
  structuredPrompt?: FIBOStructuredPrompt;
  error?: string;
}

export interface GenerateOptions {
  seed?: number;
  steps?: number;
  aspectRatio?: AspectRatio;
  guidanceScale?: number;
  negativePrompt?: string;
}

export async function generateImage(
  prompt: string,
  options: GenerateOptions = {}
): Promise<FiboApiResponse> {
  const response = await fetch('/api/fibo/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, ...options }),
  });
  return response.json();
}

export async function inspireFromImage(
  imageUrl: string,
  options: GenerateOptions = {}
): Promise<FiboApiResponse> {
  const response = await fetch('/api/fibo/inspire', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, ...options }),
  });
  return response.json();
}

export async function refineImage(
  imageUrl: string,
  structuredPrompt: FIBOStructuredPrompt,
  instruction: string,
  options: GenerateOptions = {}
): Promise<FiboApiResponse> {
  const response = await fetch('/api/fibo/refine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, structuredPrompt, instruction, ...options }),
  });
  return response.json();
}

export async function getStructuredPrompt(
  prompt: string
): Promise<{ success: boolean; structuredPrompt?: FIBOStructuredPrompt; error?: string }> {
  const response = await fetch('/api/fibo/structured-prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  });
  return response.json();
}

// ==================== Camera Analysis API Helpers ====================

export interface CameraAnalysisResult {
  cameraAngle: 'eye-level' | 'low-angle' | 'high-angle' | 'birds-eye' | 'worms-eye' | 'dutch-angle';
  focalLength: number;
  depthOfField: 'shallow' | 'moderate' | 'deep';
  lightingCondition: 'natural' | 'studio' | 'golden-hour' | 'dramatic' | 'soft' | 'backlit' | 'rim-light';
  confidence: number;
  reasoning: {
    angle: string;
    focal: string;
    dof: string;
    lighting: string;
  };
}

export interface CameraAnalysisResponse {
  success: boolean;
  analysis?: CameraAnalysisResult;
  error?: string;
}

/**
 * Analyze an image to detect camera settings using vision AI.
 * Returns detected camera angle, focal length, depth of field, and lighting condition.
 * @param imageUrl - URL or base64 data URI of the image to analyze
 */
export async function analyzeImageCamera(imageUrl: string): Promise<CameraAnalysisResponse> {
  const response = await fetch('/api/ai/analyze-camera', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl }),
  });
  return response.json();
}

// ==================== AI Blend Prompt Generator ====================

export interface BlendPromptResult {
  prompt: string;
  sourceDescription: string;
  targetDescription: string;
  lightingMatch: string;
  confidence: number;
}

export interface BlendPromptResponse {
  success: boolean;
  result?: BlendPromptResult;
  fallback?: boolean;
  error?: string;
}

/**
 * Generate an optimized blend prompt by analyzing both source and target images.
 * Uses vision AI to craft context-aware prompts that consider lighting, shadows,
 * atmosphere, and scene characteristics for optimal gen-fill results.
 *
 * @param sourceImage - URL or base64 data URI of the source image (object to insert)
 * @param targetImage - URL or base64 data URI of the target image (scene to insert into)
 * @param operationType - Type of operation: 'object_transfer' or 'blend'
 * @returns Optimized blend prompt with descriptions and confidence score
 */
export async function generateBlendPrompt(
  sourceImage: string,
  targetImage: string,
  operationType: 'object_transfer' | 'blend' = 'object_transfer'
): Promise<BlendPromptResponse> {
  try {
    const response = await fetch('/api/ai/blend-prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sourceImage, targetImage, operationType }),
    });
    return response.json();
  } catch (error) {
    // Return fallback on network error
    return {
      success: true,
      result: {
        prompt: 'Seamlessly blend the object into the scene, matching the lighting and shadows',
        sourceDescription: 'Source object',
        targetDescription: 'Target scene',
        lightingMatch: 'Match ambient lighting',
        confidence: 0.3,
      },
      fallback: true,
      error: error instanceof Error ? error.message : 'Network error',
    };
  }
}

// ==================== Error-Aware API Wrapper ====================

/**
 * Result type for API calls with typed errors
 */
export interface ApiResult<T> {
  success: boolean;
  data?: T;
  error?: ApiOperationError;
}

/**
 * Wrapper for API calls that transforms errors into typed ApiOperationErrors.
 * Use this for new API integrations that need consistent error handling.
 *
 * @example
 * const result = await apiCallWithError('bria.blur', async () => {
 *   const response = await fetch('/api/bria/blur', { ... });
 *   return response.json();
 * });
 * if (!result.success) {
 *   // result.error is ApiOperationError with user-friendly message
 * }
 */
export async function apiCallWithError<T>(
  operationId: string,
  apiCall: () => Promise<{ success: boolean; error?: string } & T>
): Promise<ApiResult<T>> {
  try {
    const response = await apiCall();

    if (!response.success) {
      return {
        success: false,
        error: transformError(operationId, response.error),
      };
    }

    return {
      success: true,
      data: response,
    };
  } catch (err) {
    // Network error or unexpected failure
    if (err instanceof TypeError && err.message.includes('fetch')) {
      return {
        success: false,
        error: createNetworkError(operationId),
      };
    }

    return {
      success: false,
      error: transformError(operationId, err),
    };
  }
}

/**
 * Parse API response and extract error with status code
 */
export async function parseApiResponse<T>(
  operationId: string,
  response: Response
): Promise<ApiResult<T>> {
  try {
    const data = await response.json();

    if (!response.ok || data.error) {
      return {
        success: false,
        error: transformError(operationId, data.error || `HTTP ${response.status}`, response.status),
      };
    }

    return {
      success: true,
      data: data as T,
    };
  } catch (err) {
    return {
      success: false,
      error: transformError(operationId, err, response.status),
    };
  }
}
