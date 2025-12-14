/**
 * Pipeline Presets
 *
 * Built-in pipeline presets for common image editing workflows.
 * These demonstrate the power of composable operations.
 */

import type { PipelinePreset } from './types';
import { generateId } from './factory';

// ==================== Built-in Presets ====================

/**
 * Professional product photography preset
 * Removes background, enhances quality, expands canvas
 */
export const PRODUCT_PHOTO_PRESET: PipelinePreset = {
  id: 'preset-product-photo',
  name: 'Product Photo Polish',
  description: 'Professional product photography: remove background, enhance, and expand',
  category: 'product',
  icon: 'camera',
  template: {
    name: 'Product Photo Polish',
    description: 'Professional product photography: remove background, enhance, and expand',
    steps: [
      {
        id: generateId(),
        name: 'Remove Background',
        params: { type: 'remove-bg' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Enhance Quality',
        params: { type: 'enhance' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Expand Canvas',
        params: {
          type: 'expand',
          expandUp: 0.1,
          expandDown: 0.1,
          expandLeft: 0.1,
          expandRight: 0.1,
        },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'product',
    tags: ['product', 'ecommerce', 'professional'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

/**
 * Portrait enhancement preset
 * Enhance + Aperture adjustment for bokeh
 */
export const PORTRAIT_PRESET: PipelinePreset = {
  id: 'preset-portrait',
  name: 'Portrait Enhancement',
  description: 'Professional portrait: enhance and add beautiful bokeh effect',
  category: 'portrait',
  icon: 'user',
  template: {
    name: 'Portrait Enhancement',
    description: 'Professional portrait: enhance and add beautiful bokeh effect',
    steps: [
      {
        id: generateId(),
        name: 'Enhance Quality',
        params: { type: 'enhance' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Blur Background',
        params: { type: 'blur-bg', blurLevel: 'medium' },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'portrait',
    tags: ['portrait', 'headshot', 'bokeh'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

/**
 * Social media ready preset
 * Enhance + Expand for proper aspect ratio
 */
export const SOCIAL_MEDIA_PRESET: PipelinePreset = {
  id: 'preset-social-media',
  name: 'Social Media Ready',
  description: 'Optimize for social media: enhance and expand to 1:1 ratio',
  category: 'social',
  icon: 'share',
  template: {
    name: 'Social Media Ready',
    description: 'Optimize for social media: enhance and expand to 1:1 ratio',
    steps: [
      {
        id: generateId(),
        name: 'Enhance Quality',
        params: { type: 'enhance' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Expand to Square',
        params: {
          type: 'expand',
          expandUp: 0.25,
          expandDown: 0.25,
          expandLeft: 0,
          expandRight: 0,
        },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'social',
    tags: ['social', 'instagram', 'square'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

/**
 * Clean and enhance preset
 * Simple quality improvement
 */
export const QUICK_ENHANCE_PRESET: PipelinePreset = {
  id: 'preset-quick-enhance',
  name: 'Quick Enhance',
  description: 'Simple one-click enhancement for any image',
  category: 'basic',
  icon: 'sparkles',
  template: {
    name: 'Quick Enhance',
    description: 'Simple one-click enhancement for any image',
    steps: [
      {
        id: generateId(),
        name: 'Enhance Quality',
        params: { type: 'enhance' },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'basic',
    tags: ['basic', 'enhance', 'quick'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

/**
 * Background swap preset
 * Remove background + FIBO generate new background
 */
export const BACKGROUND_SWAP_PRESET: PipelinePreset = {
  id: 'preset-background-swap',
  name: 'Background Swap',
  description: 'Remove background and generate a new one with AI',
  category: 'creative',
  icon: 'image-plus',
  template: {
    name: 'Background Swap',
    description: 'Remove background and generate a new one with AI',
    steps: [
      {
        id: generateId(),
        name: 'Remove Background',
        params: { type: 'remove-bg' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Replace Background',
        params: {
          type: 'replace-bg',
          prompt: 'Professional studio background with soft gradient',
        },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'creative',
    tags: ['background', 'creative', 'studio'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

/**
 * Cinematic look preset
 * FIBO Inspire + Refine with mood adjustment
 */
export const CINEMATIC_PRESET: PipelinePreset = {
  id: 'preset-cinematic',
  name: 'Cinematic Look',
  description: 'Transform image with dramatic cinematic styling',
  category: 'style',
  icon: 'film',
  template: {
    name: 'Cinematic Look',
    description: 'Transform image with dramatic cinematic styling',
    steps: [
      {
        id: generateId(),
        name: 'Analyze Style',
        params: { type: 'fibo-inspire' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Apply Cinematic Mood',
        params: {
          type: 'fibo-refine',
          instruction: 'Transform to dramatic cinematic look with moody lighting, film grain, and desaturated color palette',
        },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Enhance Details',
        params: { type: 'enhance' },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'style',
    tags: ['cinematic', 'mood', 'film', 'style'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

/**
 * Golden hour preset
 * FIBO refinement for warm lighting
 */
export const GOLDEN_HOUR_PRESET: PipelinePreset = {
  id: 'preset-golden-hour',
  name: 'Golden Hour',
  description: 'Apply warm golden hour lighting effect',
  category: 'style',
  icon: 'sun',
  template: {
    name: 'Golden Hour',
    description: 'Apply warm golden hour lighting effect',
    steps: [
      {
        id: generateId(),
        name: 'Analyze Image',
        params: { type: 'fibo-inspire' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Apply Golden Hour',
        params: {
          type: 'fibo-refine',
          instruction: 'Transform lighting to golden hour with warm orange tones, soft shadows, and romantic atmosphere',
        },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'style',
    tags: ['golden-hour', 'warm', 'lighting', 'style'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

/**
 * Magazine cover preset
 * Full production pipeline
 */
export const MAGAZINE_COVER_PRESET: PipelinePreset = {
  id: 'preset-magazine-cover',
  name: 'Magazine Cover',
  description: 'Full production pipeline for magazine-quality results',
  category: 'professional',
  icon: 'book-open',
  template: {
    name: 'Magazine Cover',
    description: 'Full production pipeline for magazine-quality results',
    steps: [
      {
        id: generateId(),
        name: 'Remove Background',
        params: { type: 'remove-bg' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Analyze Style',
        params: { type: 'fibo-inspire' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Professional Background',
        params: {
          type: 'replace-bg',
          prompt: 'Elegant magazine cover background with subtle gradient and professional lighting',
        },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Enhance Quality',
        params: { type: 'enhance' },
        status: 'pending',
        enabled: true,
      },
      {
        id: generateId(),
        name: 'Expand for Layout',
        params: {
          type: 'expand',
          expandUp: 0.3,
          expandDown: 0.05,
          expandLeft: 0.1,
          expandRight: 0.1,
        },
        status: 'pending',
        enabled: true,
      },
    ],
    executionMode: 'sequential',
    category: 'professional',
    tags: ['magazine', 'cover', 'professional', 'editorial'],
  },
  isBuiltIn: true,
  usageCount: 0,
};

// ==================== Preset Registry ====================

/**
 * All built-in presets
 */
export const BUILT_IN_PRESETS: PipelinePreset[] = [
  QUICK_ENHANCE_PRESET,
  PRODUCT_PHOTO_PRESET,
  PORTRAIT_PRESET,
  SOCIAL_MEDIA_PRESET,
  BACKGROUND_SWAP_PRESET,
  CINEMATIC_PRESET,
  GOLDEN_HOUR_PRESET,
  MAGAZINE_COVER_PRESET,
];

/**
 * Get a preset by ID
 */
export function getPresetById(id: string): PipelinePreset | undefined {
  return BUILT_IN_PRESETS.find((p) => p.id === id);
}

/**
 * Get presets by category
 */
export function getPresetsByCategory(category: string): PipelinePreset[] {
  return BUILT_IN_PRESETS.filter((p) => p.category === category);
}

/**
 * Get all preset categories
 */
export function getPresetCategories(): string[] {
  return [...new Set(BUILT_IN_PRESETS.map((p) => p.category))];
}

/**
 * Search presets by name or tags
 */
export function searchPresets(query: string): PipelinePreset[] {
  const lowerQuery = query.toLowerCase();
  return BUILT_IN_PRESETS.filter(
    (p) =>
      p.name.toLowerCase().includes(lowerQuery) ||
      p.description?.toLowerCase().includes(lowerQuery) ||
      p.template.tags?.some((t) => t.toLowerCase().includes(lowerQuery))
  );
}

// ==================== Category Display Info ====================

export const PRESET_CATEGORIES = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'Simple one-click improvements',
    icon: 'sparkles',
  },
  {
    id: 'product',
    name: 'Product',
    description: 'E-commerce and product photography',
    icon: 'package',
  },
  {
    id: 'portrait',
    name: 'Portrait',
    description: 'People and headshots',
    icon: 'user',
  },
  {
    id: 'social',
    name: 'Social Media',
    description: 'Optimized for social platforms',
    icon: 'share',
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Artistic transformations',
    icon: 'palette',
  },
  {
    id: 'style',
    name: 'Style',
    description: 'Mood and atmosphere effects',
    icon: 'wand-2',
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Full production pipelines',
    icon: 'award',
  },
];
