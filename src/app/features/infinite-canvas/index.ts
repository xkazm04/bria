/**
 * Infinite Canvas Feature Exports
 */

// Components
export { InfiniteCanvas } from './components/InfiniteCanvas';
export { Artboard as ArtboardComponent } from './components/Artboard';
export { ArtboardConnection } from './components/ArtboardConnection';
export { CanvasToolbar } from './components/CanvasToolbar';
export { CanvasMinimap } from './components/CanvasMinimap';
export { CharacterPanel } from './components/CharacterPanel';

// Types - exported with 'type' to avoid conflicts
export type {
  Point,
  Size,
  Transform,
  Viewport,
  ArtboardRole,
  ArtboardStatus,
  ArtboardMetadata,
  Artboard,
  Connection,
  ConnectionType,
  CharacterReference,
  SpatialRelationship,
  AICompositeContext,
  StoryboardContext,
  InfiniteCanvasState,
  CanvasTool,
  AddArtboardOptions,
  CompositeOptions,
  StyleTransferOptions,
  CanvasEvent,
} from './lib/types';

// Constants
export {
  DEFAULT_ARTBOARD_SIZE,
  ARTBOARD_ROLE_COLORS,
  ARTBOARD_ROLE_LABELS,
} from './lib/types';

// Store
export {
  useInfiniteCanvasStore,
  useActiveArtboard,
  useArtboardsArray,
  useConnectionsArray,
  useCharacterRefsArray,
} from './lib/store';

// Spatial Context utilities
export {
  analyzeSpatialRelationship,
  analyzeAllSpatialRelationships,
  buildCompositeContext,
  suggestCompositeFromLayout,
  buildStoryboardContext,
  extractLightingInfo,
  calculateLightingCompatibility,
  extractPerspectiveInfo,
  calculatePerspectiveCompatibility,
  generateCompositeInstructions,
  generateCharacterConsistencyModifier,
} from './lib/spatialContext';
