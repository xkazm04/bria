/**
 * Artifact Module Exports
 *
 * Unified artifact system for tracking generated results with provenance.
 */

// Types
export type {
  Artifact,
  ArtifactSourceOperation,
  ArtifactSourceInfo,
  ArtifactParams,
  FIBOGenerationParams,
  BriaEditParams,
  AIMagicParams,
  ArtifactComparison,
  ArtifactActionType,
  ArtifactAction,
  ArtifactFilter,
  ArtifactSort,
  ArtifactSortField,
  ArtifactSortOrder,
} from './types';

// Utility functions
export {
  createArtifact,
  getOperationLabel,
  getOperationCategory,
  outputToArtifact,
  artifactToOutput,
} from './types';

// Store
export {
  useArtifactStore,
  useArtifacts,
  useSelectedArtifact,
  useComparisonArtifacts,
  useFilteredArtifacts,
  useFavoriteArtifacts,
  useRecentArtifacts,
} from './store';

// Tracked API Client (auto-creates artifacts for all operations)
export {
  trackedApi,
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
} from './tracked-api';

export type {
  TrackedBriaResponse,
  TrackedFiboResponse,
  TrackedAIMagicResponse,
  TrackingContext,
  ExpandOptions,
  GenFillOptions,
  GenerateOptions,
} from './tracked-api';
