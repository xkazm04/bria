/**
 * useTrackedAIMagic Hook
 *
 * Wraps useAIMagic with automatic artifact tracking.
 * Every AI Magic operation automatically creates artifacts with full provenance.
 *
 * Usage:
 * ```tsx
 * const { executeVariations, results, isLoading } = useTrackedAIMagic();
 *
 * // Results now include artifacts
 * const variations = await executeVariations(imageUrl, 'smart', 6);
 * // Each result in variations has an artifact property
 * ```
 */

import { useState, useCallback } from 'react';
import { useArtifactStore } from '@/lib/artifact/store';
import type { Artifact, ArtifactSourceOperation } from '@/lib/artifact/types';
import type { FIBOStructuredPrompt } from '@/lib/types';

export type AIFeatureId =
  | 'scene-director'
  | 'product-photographer'
  | 'cleanup-wizard'
  | 'mood-transformer'
  | 'variations';

interface TrackedAIResult {
  url: string;
  label?: string;
  description?: string;
  artifact: Artifact;
}

interface TrackedAIState {
  isLoading: boolean;
  error: string | null;
  results: TrackedAIResult[];
  activeFeature: AIFeatureId | null;
}

interface TrackingContext {
  sourceArtifactId?: string;
  sourceCanvas?: 'A' | 'B';
  tags?: string[];
}

export function useTrackedAIMagic(defaultContext?: TrackingContext) {
  const [state, setState] = useState<TrackedAIState>({
    isLoading: false,
    error: null,
    results: [],
    activeFeature: null,
  });

  const addArtifact = useArtifactStore((s) => s.addArtifact);

  const setActiveFeature = useCallback((feature: AIFeatureId | null) => {
    setState((prev) => ({ ...prev, activeFeature: feature, error: null }));
  }, []);

  const clearResults = useCallback(() => {
    setState((prev) => ({ ...prev, results: [], error: null }));
  }, []);

  // Helper to create artifact from result
  const trackResult = useCallback(
    (
      url: string,
      operation: ArtifactSourceOperation,
      options: {
        label?: string;
        description?: string;
        params?: Record<string, unknown>;
        context?: TrackingContext;
      }
    ): Artifact => {
      const ctx = { ...defaultContext, ...options.context };
      return addArtifact(url, operation, {
        sourceArtifactId: ctx.sourceArtifactId,
        sourceCanvas: ctx.sourceCanvas,
        label: options.label,
        description: options.description,
        params: options.params,
        apiEndpoint: `/api/ai/${operation}`,
        tags: ctx.tags,
      });
    },
    [addArtifact, defaultContext]
  );

  // Scene Director
  const executeSceneDirector = useCallback(
    async (
      description: string,
      aspectRatio?: string,
      context?: TrackingContext
    ): Promise<TrackedAIResult[] | undefined> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null, activeFeature: 'scene-director' }));

      try {
        const response = await fetch('/api/ai/scene-director', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description, aspectRatio }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Scene direction failed');
        }

        // Track the result
        if (data.imageUrl) {
          const artifact = trackResult(data.imageUrl, 'scene-director', {
            label: 'Scene Director',
            description,
            params: { sceneDescription: description, aspectRatio },
            context,
          });

          const trackedResults: TrackedAIResult[] = [
            { url: data.imageUrl, label: 'Scene Director', artifact },
          ];

          setState((prev) => ({
            ...prev,
            isLoading: false,
            results: trackedResults,
          }));

          return trackedResults;
        }

        setState((prev) => ({ ...prev, isLoading: false, results: [] }));
        return [];
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed';
        setState((prev) => ({ ...prev, isLoading: false, error: message }));
        throw error;
      }
    },
    [trackResult]
  );

  // Product Photographer
  const executeProductPhotographer = useCallback(
    async (
      imageUrl: string,
      presets?: string[],
      context?: TrackingContext
    ): Promise<TrackedAIResult[] | undefined> => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        activeFeature: 'product-photographer',
      }));

      try {
        const response = await fetch('/api/ai/product-photographer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl, presets }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Product photography failed');
        }

        // Track all results
        const trackedResults: TrackedAIResult[] = (data.images || []).map(
          (img: { url: string; label?: string }) => {
            const artifact = trackResult(img.url, 'product-photographer', {
              label: img.label || 'Product Photo',
              params: { presets },
              context,
            });
            return { ...img, artifact };
          }
        );

        setState((prev) => ({
          ...prev,
          isLoading: false,
          results: trackedResults,
        }));

        return trackedResults;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed';
        setState((prev) => ({ ...prev, isLoading: false, error: message }));
        throw error;
      }
    },
    [trackResult]
  );

  // Cleanup Wizard
  const executeCleanupWizard = useCallback(
    async (
      imageUrl: string,
      mask?: string,
      fillPrompt?: string,
      context?: TrackingContext
    ): Promise<TrackedAIResult[] | undefined> => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        activeFeature: 'cleanup-wizard',
      }));

      try {
        const response = await fetch('/api/ai/cleanup-wizard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl, mask, fillPrompt }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Cleanup failed');
        }

        // Track the result
        if (data.imageUrl) {
          const artifact = trackResult(data.imageUrl, 'cleanup-wizard', {
            label: 'Cleanup Wizard',
            description: fillPrompt,
            params: { hasMask: !!mask, fillPrompt },
            context,
          });

          const trackedResults: TrackedAIResult[] = [
            { url: data.imageUrl, label: 'Cleaned', artifact },
          ];

          setState((prev) => ({
            ...prev,
            isLoading: false,
            results: trackedResults,
          }));

          return trackedResults;
        }

        setState((prev) => ({ ...prev, isLoading: false, results: [] }));
        return [];
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed';
        setState((prev) => ({ ...prev, isLoading: false, error: message }));
        throw error;
      }
    },
    [trackResult]
  );

  // Mood Transformer
  const executeMoodTransformer = useCallback(
    async (
      imageUrl: string,
      targetMood: string,
      structuredPrompt?: FIBOStructuredPrompt,
      context?: TrackingContext
    ): Promise<TrackedAIResult[] | undefined> => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        activeFeature: 'mood-transformer',
      }));

      try {
        const response = await fetch('/api/ai/mood-transformer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl, targetMood, structuredPrompt }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Mood transformation failed');
        }

        // Track the result
        if (data.imageUrl) {
          const artifact = trackResult(data.imageUrl, 'mood-transformer', {
            label: `Mood: ${targetMood}`,
            description: `Transformed to ${targetMood} mood`,
            params: { targetMood },
            context,
          });

          const trackedResults: TrackedAIResult[] = [
            { url: data.imageUrl, label: targetMood, artifact },
          ];

          setState((prev) => ({
            ...prev,
            isLoading: false,
            results: trackedResults,
          }));

          return trackedResults;
        }

        setState((prev) => ({ ...prev, isLoading: false, results: [] }));
        return [];
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed';
        setState((prev) => ({ ...prev, isLoading: false, error: message }));
        throw error;
      }
    },
    [trackResult]
  );

  // Variations Generator
  const executeVariations = useCallback(
    async (
      imageUrl: string,
      category: string = 'smart',
      count: number = 6,
      structuredPrompt?: FIBOStructuredPrompt,
      context?: TrackingContext
    ): Promise<TrackedAIResult[] | undefined> => {
      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        activeFeature: 'variations',
      }));

      try {
        const response = await fetch('/api/ai/variations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl, category, count, structuredPrompt }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Variations generation failed');
        }

        // Track all variations
        const trackedResults: TrackedAIResult[] = (data.images || []).map(
          (img: { url: string; label?: string; description?: string }) => {
            const artifact = trackResult(img.url, 'variations', {
              label: img.label || 'Variation',
              description: img.description,
              params: { variationCategory: category, variationLabel: img.label },
              context: { ...context, tags: [...(context?.tags || []), category] },
            });
            return { ...img, artifact };
          }
        );

        setState((prev) => ({
          ...prev,
          isLoading: false,
          results: trackedResults,
        }));

        return trackedResults;
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed';
        setState((prev) => ({ ...prev, isLoading: false, error: message }));
        throw error;
      }
    },
    [trackResult]
  );

  return {
    ...state,
    setActiveFeature,
    clearResults,
    executeSceneDirector,
    executeProductPhotographer,
    executeCleanupWizard,
    executeMoodTransformer,
    executeVariations,
  };
}

export default useTrackedAIMagic;
