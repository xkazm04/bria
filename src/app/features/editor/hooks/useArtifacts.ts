/**
 * useArtifacts Hook
 *
 * Provides a convenient interface to the Artifact system for editor workflows.
 * Handles artifact creation, comparison setup, and common operations.
 */

import { useCallback, useMemo } from 'react';
import { useArtifactStore, createArtifact } from '@/lib/artifact';
import type {
  Artifact,
  ArtifactSourceOperation,
  ArtifactActionType,
  FIBOGenerationParams,
  BriaEditParams,
  AIMagicParams,
} from '@/lib/artifact';
import type { FIBOStructuredPrompt } from '@/lib/types';

interface UseArtifactsOptions {
  /** Maximum artifacts to retain */
  maxArtifacts?: number;
  /** Auto-persist to localStorage */
  autoPersist?: boolean;
}

interface CreateArtifactOptions {
  label?: string;
  description?: string;
  sourceArtifactId?: string;
  sourceCanvas?: 'A' | 'B';
  structuredPrompt?: FIBOStructuredPrompt;
  params?: FIBOGenerationParams | BriaEditParams | AIMagicParams;
  width?: number;
  height?: number;
}

export function useArtifacts(options?: UseArtifactsOptions) {
  const {
    artifacts,
    addArtifact,
    updateArtifact,
    deleteArtifact,
    selectArtifact,
    selectedArtifactId,
    getSelectedArtifact,
    setComparisonArtifacts,
    comparisonArtifacts,
    clearComparison,
    toggleFavorite,
    getArtifactById,
    getArtifactsByOperation,
    getRecentArtifacts,
    getArtifactHistory,
    setMaxArtifacts,
    clearAllArtifacts,
  } = useArtifactStore();

  // Set max artifacts if provided
  useMemo(() => {
    if (options?.maxArtifacts) {
      setMaxArtifacts(options.maxArtifacts);
    }
  }, [options?.maxArtifacts, setMaxArtifacts]);

  /**
   * Create an artifact from a generation result
   */
  const createFromGeneration = useCallback(
    (
      imageUrl: string,
      operation: ArtifactSourceOperation,
      options?: CreateArtifactOptions
    ): Artifact => {
      return addArtifact(imageUrl, operation, {
        label: options?.label,
        description: options?.description,
        sourceArtifactId: options?.sourceArtifactId,
        sourceCanvas: options?.sourceCanvas,
        structuredPrompt: options?.structuredPrompt,
        params: options?.params,
        width: options?.width,
        height: options?.height,
      });
    },
    [addArtifact]
  );

  /**
   * Create artifact from FIBO generation
   */
  const createFIBOArtifact = useCallback(
    (
      imageUrl: string,
      params: FIBOGenerationParams,
      options?: Omit<CreateArtifactOptions, 'params'>
    ): Artifact => {
      return createFromGeneration(imageUrl, 'fibo-generate', {
        ...options,
        params,
        structuredPrompt: params.structuredPrompt,
        description: params.prompt,
      });
    },
    [createFromGeneration]
  );

  /**
   * Create artifact from Bria edit operation
   */
  const createBriaEditArtifact = useCallback(
    (
      imageUrl: string,
      operation: Extract<ArtifactSourceOperation, 'blur' | 'remove-bg' | 'enhance' | 'expand' | 'erase' | 'gen-fill'>,
      params: BriaEditParams,
      options?: Omit<CreateArtifactOptions, 'params'>
    ): Artifact => {
      return createFromGeneration(imageUrl, operation, {
        ...options,
        params,
      });
    },
    [createFromGeneration]
  );

  /**
   * Create artifact from AI Magic operation
   */
  const createAIMagicArtifact = useCallback(
    (
      imageUrl: string,
      operation: Extract<ArtifactSourceOperation, 'scene-director' | 'product-photographer' | 'cleanup-wizard' | 'mood-transformer' | 'variations'>,
      params: AIMagicParams,
      options?: Omit<CreateArtifactOptions, 'params'>
    ): Artifact => {
      return createFromGeneration(imageUrl, operation, {
        ...options,
        params,
      });
    },
    [createFromGeneration]
  );

  /**
   * Create artifact from upload
   */
  const createUploadArtifact = useCallback(
    (imageUrl: string, options?: CreateArtifactOptions): Artifact => {
      return createFromGeneration(imageUrl, 'upload', {
        ...options,
        label: options?.label || 'Uploaded Image',
      });
    },
    [createFromGeneration]
  );

  /**
   * Set up comparison between two artifacts
   */
  const compareArtifacts = useCallback(
    (beforeId: string, afterId: string) => {
      const before = getArtifactById(beforeId);
      const after = getArtifactById(afterId);
      if (before && after) {
        setComparisonArtifacts(before, after);
      }
    },
    [getArtifactById, setComparisonArtifacts]
  );

  /**
   * Compare artifact with its source (parent)
   */
  const compareWithSource = useCallback(
    (artifactId: string) => {
      const artifact = getArtifactById(artifactId);
      if (artifact?.source.sourceArtifactId) {
        const source = getArtifactById(artifact.source.sourceArtifactId);
        if (source) {
          setComparisonArtifacts(source, artifact);
        }
      }
    },
    [getArtifactById, setComparisonArtifacts]
  );

  /**
   * Get provenance chain for an artifact
   */
  const getProvenance = useCallback(
    (artifactId: string): Artifact[] => {
      return getArtifactHistory(artifactId);
    },
    [getArtifactHistory]
  );

  /**
   * Handle common artifact actions
   */
  const handleAction = useCallback(
    async (action: ArtifactActionType, artifact: Artifact): Promise<void> => {
      switch (action) {
        case 'preview':
          selectArtifact(artifact.id);
          break;
        case 'download':
          if (artifact.imageUrl) {
            const link = document.createElement('a');
            link.href = artifact.imageUrl;
            link.download = `bria-${artifact.source.operation}-${artifact.id.slice(-8)}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
          break;
        case 'favorite':
          toggleFavorite(artifact.id);
          break;
        case 'delete':
          deleteArtifact(artifact.id);
          break;
        case 'view-provenance':
          // Just select for now - UI component handles display
          selectArtifact(artifact.id);
          break;
        case 'compare':
          // If there's a source, compare with it
          if (artifact.source.sourceArtifactId) {
            compareWithSource(artifact.id);
          }
          break;
        default:
          break;
      }
    },
    [selectArtifact, toggleFavorite, deleteArtifact, compareWithSource]
  );

  /**
   * Get statistics about artifacts
   */
  const stats = useMemo(() => {
    const byOperation = new Map<ArtifactSourceOperation, number>();
    let favorites = 0;
    let withProvenance = 0;

    artifacts.forEach((a) => {
      byOperation.set(a.source.operation, (byOperation.get(a.source.operation) || 0) + 1);
      if (a.isFavorite) favorites++;
      if (a.source.sourceArtifactId) withProvenance++;
    });

    return {
      total: artifacts.length,
      favorites,
      withProvenance,
      byOperation: Object.fromEntries(byOperation),
    };
  }, [artifacts]);

  return {
    // State
    artifacts,
    selectedArtifactId,
    selectedArtifact: getSelectedArtifact(),
    comparisonArtifacts,
    stats,

    // Creation
    createFromGeneration,
    createFIBOArtifact,
    createBriaEditArtifact,
    createAIMagicArtifact,
    createUploadArtifact,

    // Queries
    getArtifactById,
    getArtifactsByOperation,
    getRecentArtifacts,
    getProvenance,

    // Selection & Comparison
    selectArtifact,
    compareArtifacts,
    compareWithSource,
    clearComparison,

    // Mutations
    updateArtifact,
    deleteArtifact,
    toggleFavorite,
    clearAllArtifacts,

    // Actions
    handleAction,
  };
}
