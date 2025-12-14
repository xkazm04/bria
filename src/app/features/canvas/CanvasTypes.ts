/**
 * Canvas Type Definitions
 */

import type { FIBOStructuredPrompt, HistoryEntry } from '@/lib/types';

// ==================== Geometry ====================

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Transform {
  position: Point;
  scale: number;
  rotation: number;
}

export interface Viewport {
  center: Point;
  zoom: number;
}

// Alias for backwards compatibility with useCanvasInteractions
export type ViewportState = Viewport;

// ==================== Artboard ====================

export type ArtboardRole =
  | 'character'
  | 'background'
  | 'prop'
  | 'reference'
  | 'output'
  | 'storyboard'
  | 'generic';

export type ArtboardStatus = 'empty' | 'loading' | 'ready' | 'processing' | 'error';

export interface ArtboardMetadata {
  role: ArtboardRole;
  label: string;
  tags: string[];
  frameIndex?: number;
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
  | 'composite'
  | 'style-transfer'
  | 'sequence'
  | 'reference'
  | 'derived';

export interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  type: ConnectionType;
  metadata: {
    label?: string;
    strength?: number;
    order?: number;
  };
  createdAt: number;
}

// ==================== Interactions ====================

export interface PendingConnection {
  sourceId: string;
  sourceAnchor: Point;
  currentPosition: Point;
}

// ==================== Tools ====================

export type CanvasTool =
  | 'select'
  | 'pan'
  | 'zoom'
  | 'add-artboard'
  | 'connect'
  | 'composite'
  | 'erase';

// ==================== State ====================

export interface CanvasState {
  viewport: Viewport;
  artboards: Record<string, Artboard>;
  connections: Record<string, Connection>;
  selectedIds: string[];
  activeId: string | null;
  tool: CanvasTool;
  isProcessing: boolean;
}

// ==================== Constants ====================

export const DEFAULT_ARTBOARD_SIZE: Size = { width: 512, height: 512 };

export const ROLE_COLORS: Record<ArtboardRole, string> = {
  character: '#8B5CF6',
  background: '#10B981',
  prop: '#F59E0B',
  reference: '#6366F1',
  output: '#EC4899',
  storyboard: '#3B82F6',
  generic: '#6B7280',
};

export const ROLE_LABELS: Record<ArtboardRole, string> = {
  character: 'Character',
  background: 'Background',
  prop: 'Prop',
  reference: 'Reference',
  output: 'Output',
  storyboard: 'Frame',
  generic: 'Artboard',
};

export const CONNECTION_COLORS: Record<ConnectionType, string> = {
  composite: '#8B5CF6',
  'style-transfer': '#F59E0B',
  sequence: '#3B82F6',
  reference: '#6366F1',
  derived: '#10B981',
};

export const TOOL_SHORTCUTS: Record<CanvasTool, string> = {
  select: 'V',
  pan: 'H',
  zoom: 'Z',
  'add-artboard': 'A',
  connect: 'C',
  composite: 'W',
  erase: 'E',
};
