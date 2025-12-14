/**
 * Canvas Transfer Operations
 *
 * Operations for transferring content between Canvas A and Canvas B
 * Enhanced with AI-powered blend prompt optimization for better gen-fill results.
 */

import * as api from './api';
import type { FIBOStructuredPrompt } from '@/lib/types';

export interface TransferResult {
  success: boolean;
  resultUrl?: string;
  structuredPrompt?: FIBOStructuredPrompt;
  blendPromptInfo?: {
    prompt: string;
    sourceDescription: string;
    targetDescription: string;
    lightingMatch: string;
    confidence: number;
    wasAIGenerated: boolean;
  };
  error?: string;
}

export interface TransferOptions {
  /** If true, use AI to generate an optimized blend prompt (default: true) */
  useAIPrompt?: boolean;
  /** Custom blend prompt to use instead of AI-generated one */
  customPrompt?: string;
}

/**
 * Transfer object from source canvas to target canvas
 * 1. Remove background from source
 * 2. Generate AI-optimized blend prompt analyzing both images
 * 3. Use GenFill to blend object into target scene
 *
 * The AI analyzes lighting, shadows, atmosphere, and scene characteristics
 * to generate context-aware prompts like "blend the person naturally into
 * the forest scene, matching the golden hour lighting and soft shadows".
 */
export async function transferObject(
  sourceImage: string,
  targetImage: string,
  targetMask: string,
  options: TransferOptions = {}
): Promise<TransferResult> {
  const { useAIPrompt = true, customPrompt } = options;

  try {
    // Step 1: Remove background from source
    const removeBgResult = await api.removeBackground(sourceImage);
    if (!removeBgResult.success || !removeBgResult.resultUrl) {
      return { success: false, error: removeBgResult.error || 'Failed to remove background' };
    }

    // Step 2: Generate optimized blend prompt using AI
    let blendPrompt = customPrompt || 'seamlessly blend the object into the scene';
    let blendPromptInfo: TransferResult['blendPromptInfo'] | undefined;

    if (useAIPrompt && !customPrompt) {
      console.log('[Transfer] Generating AI-optimized blend prompt...');
      const promptResult = await api.generateBlendPrompt(
        sourceImage,
        targetImage,
        'object_transfer'
      );

      if (promptResult.success && promptResult.result) {
        blendPrompt = promptResult.result.prompt;
        blendPromptInfo = {
          ...promptResult.result,
          wasAIGenerated: !promptResult.fallback,
        };
        console.log('[Transfer] AI prompt generated:', {
          confidence: promptResult.result.confidence,
          fallback: promptResult.fallback,
        });
      }
    } else if (customPrompt) {
      blendPromptInfo = {
        prompt: customPrompt,
        sourceDescription: 'User-provided prompt',
        targetDescription: 'User-provided prompt',
        lightingMatch: 'User-provided prompt',
        confidence: 1.0,
        wasAIGenerated: false,
      };
    }

    // Step 3: Use GenFill to blend into target
    const genFillResult = await api.genFillImage(targetImage, {
      mask: targetMask,
      prompt: blendPrompt,
      referenceImage: removeBgResult.resultUrl,
    });

    if (!genFillResult.success || !genFillResult.resultUrl) {
      return { success: false, error: genFillResult.error || 'Failed to blend object' };
    }

    return {
      success: true,
      resultUrl: genFillResult.resultUrl,
      blendPromptInfo,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Transfer failed',
    };
  }
}

/**
 * Transfer style from source canvas to target canvas
 * 1. Use FIBO Inspire to extract style from source
 * 2. Apply style to target using FIBO Refine
 */
export async function transferStyle(
  sourceImageUrl: string,
  targetImageUrl: string,
  targetStructuredPrompt?: FIBOStructuredPrompt
): Promise<TransferResult> {
  try {
    // Step 1: Extract style from source using Inspire
    const inspireResult = await api.inspireFromImage(sourceImageUrl);
    if (!inspireResult.success || !inspireResult.structuredPrompt) {
      return { success: false, error: inspireResult.error || 'Failed to extract style' };
    }

    const sourceStyle = inspireResult.structuredPrompt;

    // Step 2: If target has a structured prompt, merge styles
    const mergedPrompt: FIBOStructuredPrompt = targetStructuredPrompt
      ? {
          ...targetStructuredPrompt,
          // Transfer style-related properties
          style_medium: sourceStyle.style_medium,
          artistic_style: sourceStyle.artistic_style,
          lighting: sourceStyle.lighting,
          aesthetics: {
            ...targetStructuredPrompt.aesthetics,
            color_scheme: sourceStyle.aesthetics.color_scheme,
            mood_atmosphere: sourceStyle.aesthetics.mood_atmosphere,
          },
        }
      : sourceStyle;

    // Step 3: Apply style to target using Refine
    const refineResult = await api.refineImage(
      targetImageUrl,
      mergedPrompt,
      'Apply the style and mood from the reference image while keeping the subject and composition',
      { guidanceScale: 6 }
    );

    if (!refineResult.success || !refineResult.image) {
      return { success: false, error: refineResult.error || 'Failed to apply style' };
    }

    return {
      success: true,
      resultUrl: refineResult.image.url,
      structuredPrompt: refineResult.structuredPrompt,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Style transfer failed',
    };
  }
}

/**
 * Blend two images together using GenFill with AI-optimized prompts
 *
 * The AI analyzes both images to generate context-aware blend prompts
 * that consider lighting, shadows, color palette, and atmosphere for
 * seamless compositing results.
 */
export async function blendImages(
  baseImage: string,
  overlayImage: string,
  mask: string,
  options: TransferOptions = {}
): Promise<TransferResult> {
  const { useAIPrompt = true, customPrompt } = options;

  try {
    // Generate optimized blend prompt using AI
    let blendPrompt = customPrompt || 'naturally blend the images together';
    let blendPromptInfo: TransferResult['blendPromptInfo'] | undefined;

    if (useAIPrompt && !customPrompt) {
      console.log('[Blend] Generating AI-optimized blend prompt...');
      const promptResult = await api.generateBlendPrompt(
        overlayImage,
        baseImage,
        'blend'
      );

      if (promptResult.success && promptResult.result) {
        blendPrompt = promptResult.result.prompt;
        blendPromptInfo = {
          ...promptResult.result,
          wasAIGenerated: !promptResult.fallback,
        };
        console.log('[Blend] AI prompt generated:', {
          confidence: promptResult.result.confidence,
          fallback: promptResult.fallback,
        });
      }
    } else if (customPrompt) {
      blendPromptInfo = {
        prompt: customPrompt,
        sourceDescription: 'User-provided prompt',
        targetDescription: 'User-provided prompt',
        lightingMatch: 'User-provided prompt',
        confidence: 1.0,
        wasAIGenerated: false,
      };
    }

    const result = await api.genFillImage(baseImage, {
      mask,
      prompt: blendPrompt,
      referenceImage: overlayImage,
    });

    if (!result.success || !result.resultUrl) {
      return { success: false, error: result.error || 'Failed to blend images' };
    }

    return {
      success: true,
      resultUrl: result.resultUrl,
      blendPromptInfo,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Blend failed',
    };
  }
}

/**
 * Copy canvas content to another canvas
 */
export function copyCanvas(sourceImage: string): string {
  return sourceImage;
}

/**
 * Swap canvas contents
 */
export function swapCanvases(
  canvasAImage: string | null,
  canvasBImage: string | null
): { newA: string | null; newB: string | null } {
  return {
    newA: canvasBImage,
    newB: canvasAImage,
  };
}

// ============================================
// Compare Mode Utilities
// ============================================

export type CompareViewMode = 'split' | 'side-by-side' | 'overlay' | 'diff';

export interface CompareState {
  /** Current view mode */
  mode: CompareViewMode;
  /** Split position (0-100) for split mode */
  splitPosition: number;
  /** Whether auto-pan animation is active */
  isAutoPanning: boolean;
  /** Auto-pan animation direction: 1 for right, -1 for left */
  panDirection: 1 | -1;
  /** Auto-pan speed (pixels per frame) */
  panSpeed: number;
  /** Overlay opacity for overlay mode (0-1) */
  overlayOpacity: number;
  /** Whether comparison is locked (prevents editing) */
  isLocked: boolean;
}

export interface CompareModeConfig {
  /** Initial split position (default: 50) */
  initialPosition?: number;
  /** Auto-pan speed in pixels per frame (default: 0.5) */
  autoPanSpeed?: number;
  /** Animation duration for smooth transitions in ms (default: 300) */
  animationDuration?: number;
  /** Minimum split position (default: 5) */
  minPosition?: number;
  /** Maximum split position (default: 95) */
  maxPosition?: number;
}

const DEFAULT_CONFIG: Required<CompareModeConfig> = {
  initialPosition: 50,
  autoPanSpeed: 0.5,
  animationDuration: 300,
  minPosition: 5,
  maxPosition: 95,
};

/**
 * Create initial compare state
 */
export function createCompareState(config: CompareModeConfig = {}): CompareState {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config };
  return {
    mode: 'split',
    splitPosition: mergedConfig.initialPosition,
    isAutoPanning: false,
    panDirection: 1,
    panSpeed: mergedConfig.autoPanSpeed,
    overlayOpacity: 0.5,
    isLocked: false,
  };
}

/**
 * Update split position with clamping
 */
export function updateSplitPosition(
  state: CompareState,
  position: number,
  config: CompareModeConfig = {}
): CompareState {
  const { minPosition, maxPosition } = { ...DEFAULT_CONFIG, ...config };
  const clampedPosition = Math.min(Math.max(position, minPosition), maxPosition);
  return {
    ...state,
    splitPosition: clampedPosition,
  };
}

/**
 * Toggle auto-pan animation
 */
export function toggleAutoPan(state: CompareState): CompareState {
  return {
    ...state,
    isAutoPanning: !state.isAutoPanning,
    // Reset direction to right when starting
    panDirection: !state.isAutoPanning ? 1 : state.panDirection,
  };
}

/**
 * Calculate next position during auto-pan animation
 * Returns null when animation completes a full cycle
 */
export function calculateAutoPanPosition(
  state: CompareState,
  config: CompareModeConfig = {}
): { position: number; direction: 1 | -1 } {
  const { minPosition, maxPosition } = { ...DEFAULT_CONFIG, ...config };

  let newPosition = state.splitPosition + (state.panSpeed * state.panDirection);
  let newDirection = state.panDirection;

  // Bounce at boundaries
  if (newPosition >= maxPosition) {
    newPosition = maxPosition;
    newDirection = -1;
  } else if (newPosition <= minPosition) {
    newPosition = minPosition;
    newDirection = 1;
  }

  return {
    position: newPosition,
    direction: newDirection,
  };
}

/**
 * Set compare view mode
 */
export function setCompareMode(state: CompareState, mode: CompareViewMode): CompareState {
  return {
    ...state,
    mode,
    // Stop auto-pan when switching modes
    isAutoPanning: mode === 'split' ? state.isAutoPanning : false,
  };
}

/**
 * Update overlay opacity for overlay mode
 */
export function setOverlayOpacity(state: CompareState, opacity: number): CompareState {
  return {
    ...state,
    overlayOpacity: Math.min(Math.max(opacity, 0), 1),
  };
}

/**
 * Toggle comparison lock
 */
export function toggleCompareLock(state: CompareState): CompareState {
  return {
    ...state,
    isLocked: !state.isLocked,
  };
}

/**
 * Reset compare state to initial values
 */
export function resetCompareState(config: CompareModeConfig = {}): CompareState {
  return createCompareState(config);
}
