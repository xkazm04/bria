/**
 * Type definitions for Infinite Canvas with Spatial AI Context
 */

import type { FIBOStructuredPrompt, HistoryEntry } from '@/lib/types';

// ==================== Position & Transform ====================

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Transform {
  position: Point;
  scale: number;
  rotation: number;
}

export interface Viewport {
  center: Point;
  zoom: number;
  bounds: {
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
}

// ==================== Artboard ====================

export type ArtboardRole =
  | 'character'      // Primary subject/character
  | 'background'     // Background/scene
  | 'prop'           // Object/prop to composite
  | 'reference'      // Style/mood reference
  | 'output'         // Generated composite output
  | 'storyboard'     // Part of a storyboard sequence
  | 'generic';       // General purpose

export type ArtboardStatus = 'empty' | 'loading' | 'ready' | 'processing' | 'error';

export interface ArtboardMetadata {
  role: ArtboardRole;
  label: string;
  description?: string;
  tags: string[];
  frameIndex?: number;      // For storyboard sequences
  characterId?: string;     // For character consistency tracking
  zIndex: number;
}

export interface Artboard {
  id: string;
  transform: Transform;
  size: Size;
  image: string | null;
  originalImage: string | null;
  structuredPrompt: FIBOStructuredPrompt | null;
  metadata: ArtboardMetadata;
  status: ArtboardStatus;
  error?: string;
  history: HistoryEntry[];
  historyIndex: number;
  createdAt: number;
  updatedAt: number;
}

// ==================== Connections ====================

export type ConnectionType =
  | 'composite'       // Source will be composited into target
  | 'style-transfer'  // Style will be transferred from source to target
  | 'sequence'        // Storyboard sequence order
  | 'reference'       // Reference relationship
  | 'derived';        // Target was derived from source

export interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  type: ConnectionType;
  metadata: {
    label?: string;
    strength?: number;  // For style transfer, 0-1
    order?: number;     // For sequences
  };
  createdAt: number;
}

// ==================== Character Consistency ====================

export interface CharacterReference {
  id: string;
  name: string;
  description: string;
  referenceImages: string[];  // URLs or base64
  extractedPrompt?: Partial<FIBOStructuredPrompt>;
  consistencyFeatures: {
    faceDescription?: string;
    clothingDescription?: string;
    colorPalette?: string[];
    distinctiveFeatures?: string[];
  };
  artboardIds: string[];      // Artboards containing this character
  createdAt: number;
  updatedAt: number;
}

// ==================== Spatial AI Context ====================

export interface SpatialRelationship {
  sourceId: string;
  targetId: string;
  spatialType: 'above' | 'below' | 'left' | 'right' | 'overlapping' | 'near' | 'far';
  distance: number;           // Pixel distance between centers
  suggestedIntent?: 'composite' | 'compare' | 'sequence' | 'reference';
}

export interface AICompositeContext {
  characterArtboard?: Artboard;
  backgroundArtboard?: Artboard;
  propArtboards: Artboard[];
  referenceArtboards: Artboard[];
  targetPosition?: Point;     // Where to place character in background
  scaleRatio?: number;        // How to scale character relative to background
  lightingMatch?: boolean;    // Whether to match lighting
  perspectiveMatch?: boolean; // Whether to match perspective
}

export interface StoryboardContext {
  frameArtboards: Artboard[];   // Ordered by frameIndex
  characterRefs: CharacterReference[];
  narrativeFlow: string;        // AI-generated description of story flow
  consistencyScore: number;     // 0-1 how consistent are characters across frames
}

// ==================== Canvas State ====================

export interface InfiniteCanvasState {
  // Viewport
  viewport: Viewport;

  // Content
  artboards: Record<string, Artboard>;
  connections: Record<string, Connection>;
  characterRefs: Record<string, CharacterReference>;

  // Selection
  selectedArtboardIds: string[];
  activeArtboardId: string | null;

  // Interaction
  tool: CanvasTool;
  isProcessing: boolean;
  processingArtboardId: string | null;
  currentOperation: string | null;
  error: string | null;

  // Spatial Analysis
  spatialRelationships: SpatialRelationship[];
  lastAnalyzedAt: number | null;
}

export type CanvasTool =
  | 'select'
  | 'pan'
  | 'zoom'
  | 'add-artboard'
  | 'connect'
  | 'composite'
  | 'erase';

// ==================== Actions ====================

export interface AddArtboardOptions {
  position?: Point;
  size?: Size;
  role?: ArtboardRole;
  label?: string;
  image?: string;
}

export interface CompositeOptions {
  characterId: string;
  backgroundId: string;
  targetPosition?: Point;
  scaleRatio?: number;
  matchLighting?: boolean;
  matchPerspective?: boolean;
}

export interface StyleTransferOptions {
  sourceId: string;
  targetId: string;
  strength?: number;
  preserveContent?: boolean;
}

// ==================== Events ====================

export type CanvasEvent =
  | { type: 'artboard-created'; artboard: Artboard }
  | { type: 'artboard-updated'; artboard: Artboard }
  | { type: 'artboard-deleted'; artboardId: string }
  | { type: 'connection-created'; connection: Connection }
  | { type: 'connection-deleted'; connectionId: string }
  | { type: 'composite-completed'; outputArtboard: Artboard }
  | { type: 'character-extracted'; character: CharacterReference }
  | { type: 'spatial-analysis-completed'; relationships: SpatialRelationship[] };

// ==================== Presets ====================

export const DEFAULT_ARTBOARD_SIZE: Size = { width: 512, height: 512 };

export const ARTBOARD_ROLE_COLORS: Record<ArtboardRole, string> = {
  character: '#8B5CF6',    // Purple
  background: '#10B981',   // Green
  prop: '#F59E0B',         // Amber
  reference: '#6366F1',    // Indigo
  output: '#EC4899',       // Pink
  storyboard: '#3B82F6',   // Blue
  generic: '#6B7280',      // Gray
};

export const ARTBOARD_ROLE_LABELS: Record<ArtboardRole, string> = {
  character: 'Character',
  background: 'Background',
  prop: 'Prop',
  reference: 'Reference',
  output: 'Output',
  storyboard: 'Frame',
  generic: 'Artboard',
};
