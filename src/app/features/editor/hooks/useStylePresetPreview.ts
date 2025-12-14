/**
 * Hook for generating live style preset previews with debouncing
 *
 * This hook generates low-res previews of how an image would look
 * with a specific style preset applied, using debouncing to prevent
 * excessive API calls during rapid hover events.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { refineImage, type FiboApiResponse } from '../lib/api';
import { getPresetById, applyPresetToPrompt } from '../lib/stylePresets';
import type { FIBOStructuredPrompt } from '@/lib/types';

export interface PreviewState {
  presetId: string | null;
  imageUrl: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface UseStylePresetPreviewOptions {
  /** Debounce delay in milliseconds */
  debounceMs?: number;
  /** Use low quality preview for faster generation */
  lowQuality?: boolean;
}

export interface UseStylePresetPreviewReturn {
  /** Current preview state */
  previewState: PreviewState;
  /** Request a preview for a specific preset */
  requestPreview: (presetId: string) => void;
  /** Cancel any pending preview request */
  cancelPreview: () => void;
  /** Clear the current preview */
  clearPreview: () => void;
  /** Check if preview is available for a preset */
  isPreviewCached: (presetId: string) => boolean;
}

// Simple in-memory cache for generated previews
const previewCache = new Map<string, { imageUrl: string; timestamp: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function getCacheKey(sourceImage: string, presetId: string): string {
  // Use a hash of the source image URL + preset ID
  const hash = sourceImage.slice(-20) + '_' + presetId;
  return hash;
}

export function useStylePresetPreview(
  sourceImageUrl: string | null,
  structuredPrompt: FIBOStructuredPrompt | null,
  options: UseStylePresetPreviewOptions = {}
): UseStylePresetPreviewReturn {
  const { debounceMs = 500, lowQuality = true } = options;

  const [previewState, setPreviewState] = useState<PreviewState>({
    presetId: null,
    imageUrl: null,
    isLoading: false,
    error: null,
  });

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const pendingPresetRef = useRef<string | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const isPreviewCached = useCallback((presetId: string): boolean => {
    if (!sourceImageUrl) return false;
    const cacheKey = getCacheKey(sourceImageUrl, presetId);
    const cached = previewCache.get(cacheKey);
    if (!cached) return false;
    // Check if cache is still valid
    return Date.now() - cached.timestamp < CACHE_TTL_MS;
  }, [sourceImageUrl]);

  const generatePreview = useCallback(async (presetId: string) => {
    if (!sourceImageUrl || !structuredPrompt) {
      setPreviewState(prev => ({
        ...prev,
        presetId,
        imageUrl: null,
        isLoading: false,
        error: 'No source image or prompt available',
      }));
      return;
    }

    // Check cache first
    const cacheKey = getCacheKey(sourceImageUrl, presetId);
    const cached = previewCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      setPreviewState({
        presetId,
        imageUrl: cached.imageUrl,
        isLoading: false,
        error: null,
      });
      return;
    }

    const preset = getPresetById(presetId);
    if (!preset) {
      setPreviewState(prev => ({
        ...prev,
        presetId,
        imageUrl: null,
        isLoading: false,
        error: 'Preset not found',
      }));
      return;
    }

    // Abort any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setPreviewState({
      presetId,
      imageUrl: null,
      isLoading: true,
      error: null,
    });

    try {
      // Apply preset to the structured prompt
      const modifiedPrompt = applyPresetToPrompt(structuredPrompt, presetId);

      // Generate preview with lower quality for speed
      const result: FiboApiResponse = await refineImage(
        sourceImageUrl,
        modifiedPrompt,
        `Apply ${preset.name} style`,
        {
          steps: lowQuality ? 15 : preset.generationSettings.steps,
          guidanceScale: preset.generationSettings.guidanceScale,
        }
      );

      // Check if this request was aborted
      if (pendingPresetRef.current !== presetId) {
        return;
      }

      if (result.success && result.image?.url) {
        // Cache the result
        previewCache.set(cacheKey, {
          imageUrl: result.image.url,
          timestamp: Date.now(),
        });

        setPreviewState({
          presetId,
          imageUrl: result.image.url,
          isLoading: false,
          error: null,
        });
      } else {
        setPreviewState({
          presetId,
          imageUrl: null,
          isLoading: false,
          error: result.error || 'Failed to generate preview',
        });
      }
    } catch (error) {
      // Don't update state if request was aborted
      if (pendingPresetRef.current !== presetId) {
        return;
      }

      setPreviewState({
        presetId,
        imageUrl: null,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to generate preview',
      });
    }
  }, [sourceImageUrl, structuredPrompt, lowQuality]);

  const requestPreview = useCallback((presetId: string) => {
    // Clear any existing debounce timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    pendingPresetRef.current = presetId;

    // Check if we have a cached version - show immediately
    if (sourceImageUrl) {
      const cacheKey = getCacheKey(sourceImageUrl, presetId);
      const cached = previewCache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        setPreviewState({
          presetId,
          imageUrl: cached.imageUrl,
          isLoading: false,
          error: null,
        });
        return;
      }
    }

    // Set loading state immediately for UX
    setPreviewState(prev => ({
      ...prev,
      presetId,
      isLoading: true,
      error: null,
    }));

    // Debounce the actual API call
    debounceTimerRef.current = setTimeout(() => {
      generatePreview(presetId);
    }, debounceMs);
  }, [sourceImageUrl, debounceMs, generatePreview]);

  const cancelPreview = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    pendingPresetRef.current = null;
  }, []);

  const clearPreview = useCallback(() => {
    cancelPreview();
    setPreviewState({
      presetId: null,
      imageUrl: null,
      isLoading: false,
      error: null,
    });
  }, [cancelPreview]);

  return {
    previewState,
    requestPreview,
    cancelPreview,
    clearPreview,
    isPreviewCached,
  };
}

// Export a function to manually clear the cache if needed
export function clearStylePresetPreviewCache(): void {
  previewCache.clear();
}
