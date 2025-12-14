/**
 * Artifact Types and Constants
 */

import type { Artifact, ArtifactActionType } from '@/lib/artifact';

// Legacy Output type for backwards compatibility
export interface Output {
  id: string;
  imageUrl: string | null;
  timestamp: number;
}

// Width constants
export const EXPANDED_WIDTH = 288;
export const COLLAPSED_WIDTH = 56;

// Drag data type
export const ARTIFACT_DRAG_TYPE = 'application/x-artifact';

export interface ArtifactDragData {
  artifactId: string;
  imageUrl: string;
}

export interface ArtifactContextMenuState {
  artifact: Artifact | null;
  position: { x: number; y: number } | null;
}



