/**
 * Artifact Model Types
 *
 * Artifacts represent generated results with full provenance tracking.
 * They unify outputs across RightSidebar, AI cards, and ComparisonSlider.
 */

import type { FIBOStructuredPrompt, AspectRatio } from '../types';

// ==================== Artifact Source Types ====================

export type ArtifactSourceOperation =
  | 'fibo-generate'
  | 'fibo-inspire'
  | 'fibo-refine'
  | 'fibo-controlnet'
  | 'blur'
  | 'remove-bg'
  | 'enhance'
  | 'expand'
  | 'erase'
  | 'gen-fill'
  | 'replace-bg'
  | 'scene-director'
  | 'product-photographer'
  | 'cleanup-wizard'
  | 'mood-transformer'
  | 'variations'
  | 'recipe'
  | 'style-transfer'
  | 'composite'
  | 'upload'
  | 'copy'
  | 'swap'
  | 'unknown';

export interface ArtifactSourceInfo {
  /** The operation that created this artifact */
  operation: ArtifactSourceOperation;
  /** Human-readable label for the operation */
  operationLabel: string;
  /** ID of the source artifact (if derived from another artifact) */
  sourceArtifactId?: string;
  /** Canvas where the operation was applied */
  sourceCanvas?: 'A' | 'B';
  /** API endpoint used */
  apiEndpoint?: string;
}

// ==================== Artifact Parameters ====================

export interface FIBOGenerationParams {
  prompt?: string;
  structuredPrompt?: FIBOStructuredPrompt;
  seed?: number;
  steps?: number;
  aspectRatio?: AspectRatio;
  guidanceScale?: number;
  negativePrompt?: string;
}

export interface BriaEditParams {
  /** Source image URL */
  sourceImageUrl?: string;
  /** Mask used for the operation */
  maskUrl?: string;
  /** Prompt for generative operations */
  prompt?: string;
  /** Expand directions */
  expandUp?: number;
  expandDown?: number;
  expandLeft?: number;
  expandRight?: number;
}

export interface AIMagicParams {
  /** Scene description for Scene Director */
  sceneDescription?: string;
  /** Category for variations */
  variationCategory?: string;
  /** Product type for Product Photographer */
  productType?: string;
  /** Mood for Mood Transformer */
  targetMood?: string;
  /** Style keywords from Style DNA */
  styleKeywords?: string[];
  /** Brand Kit applied */
  brandKitId?: string;
}

export type ArtifactParams = FIBOGenerationParams | BriaEditParams | AIMagicParams | Record<string, unknown>;

// ==================== Core Artifact Interface ====================

export interface Artifact {
  /** Unique identifier */
  id: string;
  /** Image URL (can be data URL or remote URL) */
  imageUrl: string;
  /** Thumbnail URL (smaller version for gallery) */
  thumbnailUrl?: string;
  /** Timestamp when artifact was created */
  createdAt: number;
  /** Image dimensions */
  width?: number;
  height?: number;
  /** File size in bytes (if known) */
  fileSize?: number;
  /** MIME type */
  contentType?: string;
  /** User-provided label */
  label?: string;
  /** Description of the generation/operation */
  description?: string;
  /** Source/provenance information */
  source: ArtifactSourceInfo;
  /** Parameters used to create this artifact */
  params?: ArtifactParams;
  /** FIBO structured prompt (if applicable) */
  structuredPrompt?: FIBOStructuredPrompt;
  /** Whether this artifact is marked as favorite */
  isFavorite?: boolean;
  /** Tags for organization */
  tags?: string[];
}

// ==================== Artifact Comparison ====================

export interface ArtifactComparison {
  /** Before artifact */
  before: Artifact;
  /** After artifact */
  after: Artifact;
  /** Comparison mode */
  mode: 'slider' | 'side-by-side' | 'overlay';
}

// ==================== Artifact Actions ====================

export type ArtifactActionType =
  | 'preview'
  | 'download'
  | 'copy-to-canvas'
  | 'use-as-input'
  | 'compare'
  | 'favorite'
  | 'delete'
  | 'share'
  | 'view-provenance';

export interface ArtifactAction {
  type: ArtifactActionType;
  artifact: Artifact;
  targetCanvas?: 'A' | 'B';
  compareWith?: Artifact;
}

// ==================== Artifact Filter/Sort ====================

export type ArtifactSortField = 'createdAt' | 'label' | 'operation';
export type ArtifactSortOrder = 'asc' | 'desc';

export interface ArtifactFilter {
  operations?: ArtifactSourceOperation[];
  dateRange?: {
    start: number;
    end: number;
  };
  hasFavorite?: boolean;
  tags?: string[];
  searchText?: string;
}

export interface ArtifactSort {
  field: ArtifactSortField;
  order: ArtifactSortOrder;
}

// ==================== Utility Functions ====================

/**
 * Get a human-readable label for an operation
 */
export function getOperationLabel(operation: ArtifactSourceOperation): string {
  const labels: Record<ArtifactSourceOperation, string> = {
    'fibo-generate': 'FIBO Generate',
    'fibo-inspire': 'FIBO Inspire',
    'fibo-refine': 'FIBO Refine',
    'fibo-controlnet': 'FIBO ControlNet',
    'blur': 'Blur Background',
    'remove-bg': 'Remove Background',
    'enhance': 'Enhance (2x)',
    'expand': 'Expand',
    'erase': 'Erase',
    'gen-fill': 'Generative Fill',
    'replace-bg': 'Replace Background',
    'scene-director': 'Scene Director',
    'product-photographer': 'Product Photographer',
    'cleanup-wizard': 'Cleanup Wizard',
    'mood-transformer': 'Mood Transformer',
    'variations': 'Variations',
    'recipe': 'Recipe',
    'style-transfer': 'Style Transfer',
    'composite': 'Composite',
    'upload': 'Upload',
    'copy': 'Copy',
    'swap': 'Swap',
    'unknown': 'Unknown',
  };
  return labels[operation] || 'Unknown';
}

/**
 * Get the operation category for grouping
 */
export function getOperationCategory(operation: ArtifactSourceOperation): string {
  const fiboOps: ArtifactSourceOperation[] = ['fibo-generate', 'fibo-inspire', 'fibo-refine', 'fibo-controlnet'];
  const briaOps: ArtifactSourceOperation[] = ['blur', 'remove-bg', 'enhance', 'expand', 'erase', 'gen-fill', 'replace-bg'];
  const aiMagicOps: ArtifactSourceOperation[] = ['scene-director', 'product-photographer', 'cleanup-wizard', 'mood-transformer', 'variations'];
  const workflowOps: ArtifactSourceOperation[] = ['recipe', 'style-transfer', 'composite'];
  const basicOps: ArtifactSourceOperation[] = ['upload', 'copy', 'swap'];

  if (fiboOps.includes(operation)) return 'FIBO';
  if (briaOps.includes(operation)) return 'Bria Edit';
  if (aiMagicOps.includes(operation)) return 'AI Magic';
  if (workflowOps.includes(operation)) return 'Workflow';
  if (basicOps.includes(operation)) return 'Basic';
  return 'Other';
}

/**
 * Create a new artifact with sensible defaults
 */
export function createArtifact(
  imageUrl: string,
  operation: ArtifactSourceOperation,
  options?: Partial<Omit<Artifact, 'id' | 'imageUrl' | 'createdAt' | 'source'>> & {
    sourceArtifactId?: string;
    sourceCanvas?: 'A' | 'B';
    apiEndpoint?: string;
  }
): Artifact {
  const { sourceArtifactId, sourceCanvas, apiEndpoint, ...rest } = options || {};

  return {
    id: `artifact-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    imageUrl,
    createdAt: Date.now(),
    source: {
      operation,
      operationLabel: getOperationLabel(operation),
      sourceArtifactId,
      sourceCanvas,
      apiEndpoint,
    },
    ...rest,
  };
}

/**
 * Map legacy Output type to Artifact
 */
export function outputToArtifact(output: { id: string; imageUrl: string | null; timestamp: number }): Artifact | null {
  if (!output.imageUrl) return null;

  return {
    id: output.id,
    imageUrl: output.imageUrl,
    createdAt: output.timestamp,
    source: {
      operation: 'unknown',
      operationLabel: 'Unknown',
    },
  };
}

/**
 * Map Artifact to legacy Output type (for backwards compatibility)
 */
export function artifactToOutput(artifact: Artifact): { id: string; imageUrl: string | null; timestamp: number } {
  return {
    id: artifact.id,
    imageUrl: artifact.imageUrl,
    timestamp: artifact.createdAt,
  };
}
