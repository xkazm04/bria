/**
 * Tracked API Client
 *
 * Wraps all image-producing API calls to automatically create artifacts
 * with full provenance tracking. Every generated image becomes a first-class
 * artifact with operation metadata, parameters, and parent links.
 */

import type { AspectRatio, FIBOStructuredPrompt } from '../types';
import type { ArtifactSourceOperation, Artifact } from './types';
import { useArtifactStore } from './store';

// ==================== Response Types ====================

export interface TrackedBriaResponse {
  success: boolean;
  resultUrl?: string;
  seed?: number;
  artifact?: Artifact;
  error?: string;
}

export interface TrackedFiboResponse {
  success: boolean;
  image?: {
    url: string;
    width: number;
    height: number;
  };
  structuredPrompt?: FIBOStructuredPrompt;
  artifact?: Artifact;
  error?: string;
}

export interface TrackedAIMagicResponse {
  success: boolean;
  images?: Array<{
    url: string;
    label?: string;
    description?: string;
    artifact?: Artifact;
  }>;
  error?: string;
}

// ==================== Tracking Context ====================

export interface TrackingContext {
  /** ID of the source artifact (parent for provenance chain) */
  sourceArtifactId?: string;
  /** Canvas where operation was applied */
  sourceCanvas?: 'A' | 'B';
  /** Custom label for the artifact */
  label?: string;
  /** Additional description */
  description?: string;
  /** Tags to add to artifact */
  tags?: string[];
}

// ==================== Internal Helpers ====================

function createArtifactFromResult(
  imageUrl: string,
  operation: ArtifactSourceOperation,
  context: TrackingContext & {
    params?: Record<string, unknown>;
    structuredPrompt?: FIBOStructuredPrompt;
    width?: number;
    height?: number;
    apiEndpoint?: string;
  }
): Artifact {
  const store = useArtifactStore.getState();
  return store.addArtifact(imageUrl, operation, {
    sourceArtifactId: context.sourceArtifactId,
    sourceCanvas: context.sourceCanvas,
    label: context.label,
    description: context.description,
    params: context.params,
    structuredPrompt: context.structuredPrompt,
    width: context.width,
    height: context.height,
    apiEndpoint: context.apiEndpoint,
    tags: context.tags,
  });
}

// ==================== Tracked Bria API ====================

export async function trackedBlurBackground(
  image: string,
  blurLevel: 'low' | 'medium' | 'high' = 'medium',
  context: TrackingContext = {}
): Promise<TrackedBriaResponse> {
  const response = await fetch('/api/bria/blur', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, blurLevel }),
  });
  const data = await response.json();

  if (data.success && data.resultUrl) {
    const artifact = createArtifactFromResult(data.resultUrl, 'blur', {
      ...context,
      params: { blurLevel },
      apiEndpoint: '/api/bria/blur',
      label: context.label || `Blur Background (${blurLevel})`,
    });
    return { ...data, artifact };
  }

  return data;
}

export async function trackedRemoveBackground(
  image: string,
  context: TrackingContext = {}
): Promise<TrackedBriaResponse> {
  const response = await fetch('/api/bria/remove-bg', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image }),
  });
  const data = await response.json();

  if (data.success && data.resultUrl) {
    const artifact = createArtifactFromResult(data.resultUrl, 'remove-bg', {
      ...context,
      apiEndpoint: '/api/bria/remove-bg',
      label: context.label || 'Remove Background',
    });
    return { ...data, artifact };
  }

  return data;
}

export async function trackedEnhanceImage(
  image: string,
  context: TrackingContext = {}
): Promise<TrackedBriaResponse> {
  const response = await fetch('/api/bria/enhance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image }),
  });
  const data = await response.json();

  if (data.success && data.resultUrl) {
    const artifact = createArtifactFromResult(data.resultUrl, 'enhance', {
      ...context,
      apiEndpoint: '/api/bria/enhance',
      label: context.label || 'Enhance (2x Upscale)',
    });
    return { ...data, artifact };
  }

  return data;
}

export interface ExpandOptions {
  expandUp?: number;
  expandDown?: number;
  expandLeft?: number;
  expandRight?: number;
}

export async function trackedExpandImage(
  image: string,
  options: ExpandOptions = {},
  context: TrackingContext = {}
): Promise<TrackedBriaResponse> {
  const response = await fetch('/api/bria/expand', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, ...options }),
  });
  const data = await response.json();

  if (data.success && data.resultUrl) {
    const artifact = createArtifactFromResult(data.resultUrl, 'expand', {
      ...context,
      params: options as Record<string, unknown>,
      apiEndpoint: '/api/bria/expand',
      label: context.label || 'Expand/Outpaint',
    });
    return { ...data, artifact };
  }

  return data;
}

export async function trackedEraseFromImage(
  image: string,
  mask: string,
  context: TrackingContext = {}
): Promise<TrackedBriaResponse> {
  const response = await fetch('/api/bria/erase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, mask }),
  });
  const data = await response.json();

  if (data.success && data.resultUrl) {
    const artifact = createArtifactFromResult(data.resultUrl, 'erase', {
      ...context,
      params: { hasMask: true },
      apiEndpoint: '/api/bria/erase',
      label: context.label || 'Erase Object',
    });
    return { ...data, artifact };
  }

  return data;
}

export interface GenFillOptions {
  mask: string;
  prompt: string;
  referenceImage?: string;
  seed?: number;
}

export async function trackedGenFillImage(
  image: string,
  options: GenFillOptions,
  context: TrackingContext = {}
): Promise<TrackedBriaResponse> {
  const response = await fetch('/api/bria/gen-fill', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image, ...options }),
  });
  const data = await response.json();

  if (data.success && data.resultUrl) {
    const artifact = createArtifactFromResult(data.resultUrl, 'gen-fill', {
      ...context,
      params: { prompt: options.prompt, seed: options.seed },
      apiEndpoint: '/api/bria/gen-fill',
      description: options.prompt,
      label: context.label || 'Generative Fill',
    });
    return { ...data, artifact };
  }

  return data;
}

// ==================== Tracked FIBO API ====================

export interface GenerateOptions {
  seed?: number;
  steps?: number;
  aspectRatio?: AspectRatio;
  guidanceScale?: number;
  negativePrompt?: string;
}

export async function trackedGenerateImage(
  prompt: string,
  options: GenerateOptions = {},
  context: TrackingContext = {}
): Promise<TrackedFiboResponse> {
  const response = await fetch('/api/fibo/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, ...options }),
  });
  const data = await response.json();

  if (data.success && data.image?.url) {
    const artifact = createArtifactFromResult(data.image.url, 'fibo-generate', {
      ...context,
      params: { prompt, ...options },
      structuredPrompt: data.structuredPrompt,
      width: data.image.width,
      height: data.image.height,
      apiEndpoint: '/api/fibo/generate',
      description: prompt,
      label: context.label || 'FIBO Generate',
    });
    return { ...data, artifact };
  }

  return data;
}

export async function trackedInspireFromImage(
  imageUrl: string,
  options: GenerateOptions = {},
  context: TrackingContext = {}
): Promise<TrackedFiboResponse> {
  const response = await fetch('/api/fibo/inspire', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, ...options }),
  });
  const data = await response.json();

  if (data.success && data.image?.url) {
    const artifact = createArtifactFromResult(data.image.url, 'fibo-inspire', {
      ...context,
      params: options as Record<string, unknown>,
      structuredPrompt: data.structuredPrompt,
      width: data.image.width,
      height: data.image.height,
      apiEndpoint: '/api/fibo/inspire',
      label: context.label || 'FIBO Inspire',
    });
    return { ...data, artifact };
  }

  return data;
}

export async function trackedRefineImage(
  imageUrl: string,
  structuredPrompt: FIBOStructuredPrompt,
  instruction: string,
  options: GenerateOptions = {},
  context: TrackingContext = {}
): Promise<TrackedFiboResponse> {
  const response = await fetch('/api/fibo/refine', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, structuredPrompt, instruction, ...options }),
  });
  const data = await response.json();

  if (data.success && data.image?.url) {
    const artifact = createArtifactFromResult(data.image.url, 'fibo-refine', {
      ...context,
      params: { instruction, ...options },
      structuredPrompt: data.structuredPrompt,
      width: data.image.width,
      height: data.image.height,
      apiEndpoint: '/api/fibo/refine',
      description: instruction,
      label: context.label || 'FIBO Refine',
    });
    return { ...data, artifact };
  }

  return data;
}

// ==================== Tracked AI Magic API ====================

export async function trackedSceneDirector(
  description: string,
  aspectRatio?: string,
  context: TrackingContext = {}
): Promise<TrackedAIMagicResponse> {
  const response = await fetch('/api/ai/scene-director', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description, aspectRatio }),
  });
  const data = await response.json();

  if (data.success && data.imageUrl) {
    const artifact = createArtifactFromResult(data.imageUrl, 'scene-director', {
      ...context,
      params: { sceneDescription: description, aspectRatio },
      apiEndpoint: '/api/ai/scene-director',
      description,
      label: context.label || 'Scene Director',
    });
    return {
      success: true,
      images: [{ url: data.imageUrl, label: 'Scene Director', artifact }],
    };
  }

  return data;
}

export async function trackedProductPhotographer(
  imageUrl: string,
  presets?: string[],
  context: TrackingContext = {}
): Promise<TrackedAIMagicResponse> {
  const response = await fetch('/api/ai/product-photographer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, presets }),
  });
  const data = await response.json();

  if (data.success && data.images?.length > 0) {
    const trackedImages = data.images.map((img: { url: string; label?: string }) => {
      const artifact = createArtifactFromResult(img.url, 'product-photographer', {
        ...context,
        params: { presets },
        apiEndpoint: '/api/ai/product-photographer',
        label: context.label || img.label || 'Product Photo',
      });
      return { ...img, artifact };
    });
    return { success: true, images: trackedImages };
  }

  return data;
}

export async function trackedCleanupWizard(
  imageUrl: string,
  mask?: string,
  fillPrompt?: string,
  context: TrackingContext = {}
): Promise<TrackedAIMagicResponse> {
  const response = await fetch('/api/ai/cleanup-wizard', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, mask, fillPrompt }),
  });
  const data = await response.json();

  if (data.success && data.imageUrl) {
    const artifact = createArtifactFromResult(data.imageUrl, 'cleanup-wizard', {
      ...context,
      params: { hasMask: !!mask, fillPrompt },
      apiEndpoint: '/api/ai/cleanup-wizard',
      description: fillPrompt,
      label: context.label || 'Cleanup Wizard',
    });
    return {
      success: true,
      images: [{ url: data.imageUrl, label: 'Cleaned', artifact }],
    };
  }

  return data;
}

export async function trackedMoodTransformer(
  imageUrl: string,
  targetMood: string,
  structuredPrompt?: FIBOStructuredPrompt,
  context: TrackingContext = {}
): Promise<TrackedAIMagicResponse> {
  const response = await fetch('/api/ai/mood-transformer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, targetMood, structuredPrompt }),
  });
  const data = await response.json();

  if (data.success && data.imageUrl) {
    const artifact = createArtifactFromResult(data.imageUrl, 'mood-transformer', {
      ...context,
      params: { targetMood },
      apiEndpoint: '/api/ai/mood-transformer',
      description: `Mood: ${targetMood}`,
      label: context.label || `Mood: ${targetMood}`,
    });
    return {
      success: true,
      images: [{ url: data.imageUrl, label: targetMood, artifact }],
    };
  }

  return data;
}

export async function trackedVariationsGenerator(
  imageUrl: string,
  category: string = 'smart',
  count: number = 6,
  structuredPrompt?: FIBOStructuredPrompt,
  context: TrackingContext = {}
): Promise<TrackedAIMagicResponse> {
  const response = await fetch('/api/ai/variations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageUrl, category, count, structuredPrompt }),
  });
  const data = await response.json();

  if (data.success && data.images?.length > 0) {
    const trackedImages = data.images.map((img: { url: string; label?: string; description?: string }) => {
      const artifact = createArtifactFromResult(img.url, 'variations', {
        ...context,
        params: { variationCategory: category, variationLabel: img.label },
        apiEndpoint: '/api/ai/variations',
        description: img.description,
        label: context.label || img.label || 'Variation',
        tags: [...(context.tags || []), category],
      });
      return { ...img, artifact };
    });
    return { success: true, images: trackedImages };
  }

  return data;
}

// ==================== Batch Operations ====================

/**
 * Track an externally created image as an artifact.
 * Use this when you have an image URL from an operation that
 * wasn't made through the tracked API functions.
 */
export function trackExternalImage(
  imageUrl: string,
  operation: ArtifactSourceOperation,
  context: TrackingContext & {
    params?: Record<string, unknown>;
    structuredPrompt?: FIBOStructuredPrompt;
    width?: number;
    height?: number;
  } = {}
): Artifact {
  return createArtifactFromResult(imageUrl, operation, context);
}

/**
 * Track multiple images at once (e.g., from batch operations).
 * Returns array of created artifacts.
 */
export function trackMultipleImages(
  images: Array<{
    url: string;
    label?: string;
    description?: string;
  }>,
  operation: ArtifactSourceOperation,
  context: TrackingContext = {}
): Artifact[] {
  return images.map((img) =>
    createArtifactFromResult(img.url, operation, {
      ...context,
      label: img.label || context.label,
      description: img.description || context.description,
    })
  );
}

// ==================== Export All ====================

export const trackedApi = {
  // Bria
  blurBackground: trackedBlurBackground,
  removeBackground: trackedRemoveBackground,
  enhanceImage: trackedEnhanceImage,
  expandImage: trackedExpandImage,
  eraseFromImage: trackedEraseFromImage,
  genFillImage: trackedGenFillImage,

  // FIBO
  generateImage: trackedGenerateImage,
  inspireFromImage: trackedInspireFromImage,
  refineImage: trackedRefineImage,

  // AI Magic
  sceneDirector: trackedSceneDirector,
  productPhotographer: trackedProductPhotographer,
  cleanupWizard: trackedCleanupWizard,
  moodTransformer: trackedMoodTransformer,
  variationsGenerator: trackedVariationsGenerator,

  // Utilities
  trackExternalImage,
  trackMultipleImages,
};

export default trackedApi;
