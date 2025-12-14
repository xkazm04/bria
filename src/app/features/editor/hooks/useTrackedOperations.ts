/**
 * useTrackedOperations Hook
 *
 * Provides tracked API operations that automatically create artifacts
 * with full provenance chain. Every image-producing operation returns
 * both the result and the created artifact.
 *
 * Usage:
 * ```tsx
 * const { trackedBria, trackedFibo, trackedAI, trackUpload } = useTrackedOperations();
 *
 * // All operations return the artifact along with the result
 * const result = await trackedBria.removeBackground(imageUrl, {
 *   sourceArtifactId: parentArtifact.id,
 *   sourceCanvas: 'A',
 * });
 * // result.artifact is now available with full provenance
 * ```
 */

import { useCallback, useMemo } from 'react';
import { useArtifactStore } from '@/lib/artifact/store';
import {
  trackedBlurBackground,
  trackedRemoveBackground,
  trackedEnhanceImage,
  trackedExpandImage,
  trackedEraseFromImage,
  trackedGenFillImage,
  trackedGenerateImage,
  trackedInspireFromImage,
  trackedRefineImage,
  trackedSceneDirector,
  trackedProductPhotographer,
  trackedCleanupWizard,
  trackedMoodTransformer,
  trackedVariationsGenerator,
  trackExternalImage,
  trackMultipleImages,
  type TrackingContext,
  type ExpandOptions,
  type GenFillOptions,
  type GenerateOptions,
} from '@/lib/artifact/tracked-api';
import type { FIBOStructuredPrompt } from '@/lib/types';
import type { ArtifactSourceOperation, Artifact } from '@/lib/artifact/types';

interface UseTrackedOperationsOptions {
  /** Default canvas for all operations */
  defaultCanvas?: 'A' | 'B';
  /** Default tags to add to all artifacts */
  defaultTags?: string[];
  /** Auto-select newly created artifacts */
  autoSelect?: boolean;
}

export function useTrackedOperations(options: UseTrackedOperationsOptions = {}) {
  const { defaultCanvas, defaultTags, autoSelect = false } = options;
  const selectArtifact = useArtifactStore((s) => s.selectArtifact);
  const getArtifactById = useArtifactStore((s) => s.getArtifactById);

  // Helper to merge default context with provided context
  const mergeContext = useCallback(
    (context: TrackingContext = {}): TrackingContext => ({
      ...context,
      sourceCanvas: context.sourceCanvas || defaultCanvas,
      tags: [...(context.tags || []), ...(defaultTags || [])],
    }),
    [defaultCanvas, defaultTags]
  );

  // Helper to auto-select after operation
  const maybeSelect = useCallback(
    (artifact: Artifact | undefined) => {
      if (autoSelect && artifact) {
        selectArtifact(artifact.id);
      }
    },
    [autoSelect, selectArtifact]
  );

  // ==================== Bria Operations ====================

  const trackedBria = useMemo(
    () => ({
      blurBackground: async (
        image: string,
        blurLevel: 'low' | 'medium' | 'high' = 'medium',
        context?: TrackingContext
      ) => {
        const result = await trackedBlurBackground(image, blurLevel, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },

      removeBackground: async (image: string, context?: TrackingContext) => {
        const result = await trackedRemoveBackground(image, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },

      enhanceImage: async (image: string, context?: TrackingContext) => {
        const result = await trackedEnhanceImage(image, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },

      expandImage: async (
        image: string,
        expandOptions?: ExpandOptions,
        context?: TrackingContext
      ) => {
        const result = await trackedExpandImage(image, expandOptions, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },

      eraseFromImage: async (image: string, mask: string, context?: TrackingContext) => {
        const result = await trackedEraseFromImage(image, mask, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },

      genFillImage: async (
        image: string,
        fillOptions: GenFillOptions,
        context?: TrackingContext
      ) => {
        const result = await trackedGenFillImage(image, fillOptions, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },
    }),
    [mergeContext, maybeSelect]
  );

  // ==================== FIBO Operations ====================

  const trackedFibo = useMemo(
    () => ({
      generate: async (
        prompt: string,
        genOptions?: GenerateOptions,
        context?: TrackingContext
      ) => {
        const result = await trackedGenerateImage(prompt, genOptions, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },

      inspire: async (
        imageUrl: string,
        genOptions?: GenerateOptions,
        context?: TrackingContext
      ) => {
        const result = await trackedInspireFromImage(imageUrl, genOptions, mergeContext(context));
        maybeSelect(result.artifact);
        return result;
      },

      refine: async (
        imageUrl: string,
        structuredPrompt: FIBOStructuredPrompt,
        instruction: string,
        genOptions?: GenerateOptions,
        context?: TrackingContext
      ) => {
        const result = await trackedRefineImage(
          imageUrl,
          structuredPrompt,
          instruction,
          genOptions,
          mergeContext(context)
        );
        maybeSelect(result.artifact);
        return result;
      },
    }),
    [mergeContext, maybeSelect]
  );

  // ==================== AI Magic Operations ====================

  const trackedAI = useMemo(
    () => ({
      sceneDirector: async (
        description: string,
        aspectRatio?: string,
        context?: TrackingContext
      ) => {
        const result = await trackedSceneDirector(description, aspectRatio, mergeContext(context));
        // Auto-select first image if multiple
        if (result.images?.[0]?.artifact) {
          maybeSelect(result.images[0].artifact);
        }
        return result;
      },

      productPhotographer: async (
        imageUrl: string,
        presets?: string[],
        context?: TrackingContext
      ) => {
        const result = await trackedProductPhotographer(imageUrl, presets, mergeContext(context));
        return result;
      },

      cleanupWizard: async (
        imageUrl: string,
        mask?: string,
        fillPrompt?: string,
        context?: TrackingContext
      ) => {
        const result = await trackedCleanupWizard(
          imageUrl,
          mask,
          fillPrompt,
          mergeContext(context)
        );
        if (result.images?.[0]?.artifact) {
          maybeSelect(result.images[0].artifact);
        }
        return result;
      },

      moodTransformer: async (
        imageUrl: string,
        targetMood: string,
        structuredPrompt?: FIBOStructuredPrompt,
        context?: TrackingContext
      ) => {
        const result = await trackedMoodTransformer(
          imageUrl,
          targetMood,
          structuredPrompt,
          mergeContext(context)
        );
        if (result.images?.[0]?.artifact) {
          maybeSelect(result.images[0].artifact);
        }
        return result;
      },

      variations: async (
        imageUrl: string,
        category?: string,
        count?: number,
        structuredPrompt?: FIBOStructuredPrompt,
        context?: TrackingContext
      ) => {
        const result = await trackedVariationsGenerator(
          imageUrl,
          category,
          count,
          structuredPrompt,
          mergeContext(context)
        );
        return result;
      },
    }),
    [mergeContext, maybeSelect]
  );

  // ==================== Manual Tracking ====================

  /**
   * Track an uploaded image as an artifact
   */
  const trackUpload = useCallback(
    (imageUrl: string, context?: Omit<TrackingContext, 'sourceArtifactId'>) => {
      const artifact = trackExternalImage(imageUrl, 'upload', {
        ...mergeContext(context),
        label: context?.label || 'Uploaded Image',
      });
      maybeSelect(artifact);
      return artifact;
    },
    [mergeContext, maybeSelect]
  );

  /**
   * Track a copied image as an artifact
   */
  const trackCopy = useCallback(
    (imageUrl: string, context?: TrackingContext) => {
      const artifact = trackExternalImage(imageUrl, 'copy', {
        ...mergeContext(context),
        label: context?.label || 'Copied Image',
      });
      maybeSelect(artifact);
      return artifact;
    },
    [mergeContext, maybeSelect]
  );

  /**
   * Track a swap between canvases
   */
  const trackSwap = useCallback(
    (imageUrl: string, fromCanvas: 'A' | 'B', context?: TrackingContext) => {
      const toCanvas = fromCanvas === 'A' ? 'B' : 'A';
      const artifact = trackExternalImage(imageUrl, 'swap', {
        ...mergeContext(context),
        label: context?.label || `Swap ${fromCanvas} → ${toCanvas}`,
        description: `Image swapped from Canvas ${fromCanvas} to Canvas ${toCanvas}`,
      });
      maybeSelect(artifact);
      return artifact;
    },
    [mergeContext, maybeSelect]
  );

  /**
   * Track an external image with custom operation type
   */
  const trackExternal = useCallback(
    (
      imageUrl: string,
      operation: ArtifactSourceOperation,
      context?: TrackingContext & {
        params?: Record<string, unknown>;
        structuredPrompt?: FIBOStructuredPrompt;
        width?: number;
        height?: number;
      }
    ) => {
      const artifact = trackExternalImage(imageUrl, operation, mergeContext(context));
      maybeSelect(artifact);
      return artifact;
    },
    [mergeContext, maybeSelect]
  );

  /**
   * Track multiple images at once (e.g., batch operations)
   */
  const trackBatch = useCallback(
    (
      images: Array<{ url: string; label?: string; description?: string }>,
      operation: ArtifactSourceOperation,
      context?: TrackingContext
    ) => {
      return trackMultipleImages(images, operation, mergeContext(context));
    },
    [mergeContext]
  );

  // ==================== Provenance Helpers ====================

  /**
   * Get the provenance chain for an artifact
   */
  const getProvenance = useCallback(
    (artifactId: string): Artifact[] => {
      const store = useArtifactStore.getState();
      return store.getArtifactHistory(artifactId);
    },
    []
  );

  /**
   * Find the source artifact for a given artifact
   */
  const getSourceArtifact = useCallback(
    (artifactId: string): Artifact | undefined => {
      const artifact = getArtifactById(artifactId);
      if (artifact?.source.sourceArtifactId) {
        return getArtifactById(artifact.source.sourceArtifactId);
      }
      return undefined;
    },
    [getArtifactById]
  );

  /**
   * Get all descendants of an artifact
   */
  const getDescendants = useCallback(
    (artifactId: string): Artifact[] => {
      const store = useArtifactStore.getState();
      const descendants: Artifact[] = [];
      const queue = [artifactId];

      while (queue.length > 0) {
        const currentId = queue.shift()!;
        const children = store.artifacts.filter(
          (a) => a.source.sourceArtifactId === currentId
        );
        descendants.push(...children);
        queue.push(...children.map((c) => c.id));
      }

      return descendants;
    },
    []
  );

  return {
    // Tracked operations (auto-create artifacts)
    trackedBria,
    trackedFibo,
    trackedAI,

    // Manual tracking
    trackUpload,
    trackCopy,
    trackSwap,
    trackExternal,
    trackBatch,

    // Provenance helpers
    getProvenance,
    getSourceArtifact,
    getDescendants,
  };
}

export default useTrackedOperations;
