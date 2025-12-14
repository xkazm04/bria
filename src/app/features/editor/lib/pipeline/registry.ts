/**
 * Operation Registry
 *
 * Provides metadata and configuration for all supported pipeline operations.
 * Used by the pipeline builder UI and execution engine.
 */

import type {
  PipelineOperationType,
  OperationMetadata,
  OperationRegistry,
  OperationCategory,
} from './types';

// ==================== Operation Metadata ====================

/**
 * Complete registry of all available operations with their metadata
 */
export const OPERATION_REGISTRY: OperationRegistry = {
  // Basic Bria operations
  'remove-bg': {
    type: 'remove-bg',
    name: 'Remove Background',
    description: 'Remove the background from an image',
    icon: 'wand-2',
    category: 'basic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'remove-bg' },
  },
  enhance: {
    type: 'enhance',
    name: 'Enhance (2x Upscale)',
    description: 'Upscale and enhance image quality',
    icon: 'sparkles',
    category: 'basic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'enhance' },
  },
  expand: {
    type: 'expand',
    name: 'Expand Canvas',
    description: 'Extend image boundaries with AI outpainting',
    icon: 'maximize-2',
    category: 'basic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: {
      type: 'expand',
      expandUp: 0.2,
      expandDown: 0.2,
      expandLeft: 0.2,
      expandRight: 0.2,
    },
  },
  erase: {
    type: 'erase',
    name: 'Erase Object',
    description: 'Remove objects from image using a mask',
    icon: 'eraser',
    category: 'edit',
    requiresImage: true,
    requiresMask: true,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'erase', mask: '' },
  },
  'gen-fill': {
    type: 'gen-fill',
    name: 'Generative Fill',
    description: 'Fill masked area with AI-generated content',
    icon: 'image',
    category: 'edit',
    requiresImage: true,
    requiresMask: true,
    requiresPrompt: true,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'gen-fill', mask: '', prompt: '' },
  },
  'blur-bg': {
    type: 'blur-bg',
    name: 'Blur Background',
    description: 'Apply blur effect to the background',
    icon: 'circle-dot',
    category: 'basic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'blur-bg', blurLevel: 'medium' },
  },
  'replace-bg': {
    type: 'replace-bg',
    name: 'Replace Background',
    description: 'Replace background with AI-generated content',
    icon: 'image-plus',
    category: 'edit',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: true,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'replace-bg', prompt: '' },
  },

  // FIBO operations
  'fibo-generate': {
    type: 'fibo-generate',
    name: 'FIBO Generate',
    description: 'Generate image from text prompt using FIBO',
    icon: 'wand-sparkles',
    category: 'fibo',
    requiresImage: false,
    requiresMask: false,
    requiresPrompt: true,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'fibo-generate', prompt: '' },
  },
  'fibo-refine': {
    type: 'fibo-refine',
    name: 'FIBO Refine',
    description: 'Refine image with specific instructions',
    icon: 'sliders',
    category: 'fibo',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: true,
    requiresStructuredPrompt: true,
    defaultParams: { type: 'fibo-refine', instruction: '' },
  },
  'fibo-inspire': {
    type: 'fibo-inspire',
    name: 'FIBO Inspire',
    description: 'Extract structured prompt from image',
    icon: 'lightbulb',
    category: 'fibo',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'fibo-inspire' },
  },

  // Camera adjustments
  aperture: {
    type: 'aperture',
    name: 'Aperture Adjustment',
    description: 'Adjust depth of field / bokeh effect',
    icon: 'aperture',
    category: 'camera',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: true,
    defaultParams: { type: 'aperture', strength: 0.5 },
  },
  focus: {
    type: 'focus',
    name: 'Focus Adjustment',
    description: 'Sharpen or soften focus on subject',
    icon: 'focus',
    category: 'camera',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: true,
    defaultParams: { type: 'focus', strength: 0.5 },
  },
  contrast: {
    type: 'contrast',
    name: 'Contrast Enhancement',
    description: 'Enhance tonal range and contrast',
    icon: 'contrast',
    category: 'camera',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: true,
    defaultParams: { type: 'contrast', strength: 0.5 },
  },

  // AI Magic operations
  'scene-director': {
    type: 'scene-director',
    name: 'Scene Director',
    description: 'Generate polished scene from description',
    icon: 'clapperboard',
    category: 'ai-magic',
    requiresImage: false,
    requiresMask: false,
    requiresPrompt: true,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'scene-director', description: '' },
  },
  'product-photographer': {
    type: 'product-photographer',
    name: 'Product Photographer',
    description: 'Professional product photography presets',
    icon: 'camera',
    category: 'ai-magic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'product-photographer' },
  },
  'cleanup-wizard': {
    type: 'cleanup-wizard',
    name: 'Cleanup Wizard',
    description: 'Remove unwanted elements intelligently',
    icon: 'eraser',
    category: 'ai-magic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'cleanup-wizard' },
  },
  'mood-transformer': {
    type: 'mood-transformer',
    name: 'Mood Transformer',
    description: 'Transform mood and atmosphere',
    icon: 'palette',
    category: 'ai-magic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: true,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'mood-transformer', targetMood: '' },
  },
  variations: {
    type: 'variations',
    name: 'Generate Variations',
    description: 'Create multiple variations of image',
    icon: 'refresh-cw',
    category: 'ai-magic',
    requiresImage: true,
    requiresMask: false,
    requiresPrompt: false,
    requiresStructuredPrompt: false,
    defaultParams: { type: 'variations', category: 'smart', count: 6 },
  },
};

// ==================== Utility Functions ====================

/**
 * Get metadata for a specific operation type
 */
export function getOperationMetadata(
  type: PipelineOperationType
): OperationMetadata {
  return OPERATION_REGISTRY[type];
}

/**
 * Get all operations in a specific category
 */
export function getOperationsByCategory(
  category: OperationCategory
): OperationMetadata[] {
  return Object.values(OPERATION_REGISTRY).filter(
    (op) => op.category === category
  );
}

/**
 * Get all operation types
 */
export function getAllOperationTypes(): PipelineOperationType[] {
  return Object.keys(OPERATION_REGISTRY) as PipelineOperationType[];
}

/**
 * Get operations that don't require an input image (generators)
 */
export function getGeneratorOperations(): OperationMetadata[] {
  return Object.values(OPERATION_REGISTRY).filter((op) => !op.requiresImage);
}

/**
 * Get operations that transform an existing image
 */
export function getTransformOperations(): OperationMetadata[] {
  return Object.values(OPERATION_REGISTRY).filter((op) => op.requiresImage);
}

/**
 * Check if an operation can follow another in a pipeline
 * (e.g., generators can only be first, transforms need an image)
 */
export function canChainOperations(
  first: PipelineOperationType,
  second: PipelineOperationType
): boolean {
  const secondMeta = OPERATION_REGISTRY[second];
  const firstMeta = OPERATION_REGISTRY[first];

  // If second operation requires an image, first must produce one
  if (secondMeta.requiresImage) {
    // All operations produce images in our system
    return true;
  }

  // If second is a generator and first produced an image, they can't chain
  // (generators start fresh)
  if (!secondMeta.requiresImage && firstMeta) {
    return false;
  }

  return true;
}

/**
 * Get a human-readable description of why two operations can't chain
 */
export function getChainIncompatibilityReason(
  first: PipelineOperationType,
  second: PipelineOperationType
): string | null {
  if (canChainOperations(first, second)) {
    return null;
  }

  const firstMeta = OPERATION_REGISTRY[first];
  const secondMeta = OPERATION_REGISTRY[second];

  if (!secondMeta.requiresImage) {
    return `"${secondMeta.name}" generates a new image and cannot follow "${firstMeta.name}"`;
  }

  return `"${secondMeta.name}" cannot follow "${firstMeta.name}"`;
}

/**
 * Categories with display information
 */
export const OPERATION_CATEGORIES: Array<{
  id: OperationCategory;
  name: string;
  description: string;
}> = [
  {
    id: 'basic',
    name: 'Basic Operations',
    description: 'Simple one-click image transformations',
  },
  {
    id: 'camera',
    name: 'Camera Adjustments',
    description: 'Photography-related adjustments',
  },
  {
    id: 'edit',
    name: 'Edit Operations',
    description: 'Manual editing with masks and prompts',
  },
  {
    id: 'ai-magic',
    name: 'AI Magic',
    description: 'Advanced AI-powered features',
  },
  {
    id: 'fibo',
    name: 'FIBO Operations',
    description: 'Direct FIBO API operations',
  },
];
