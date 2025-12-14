/**
 * Built-in Workflow Presets
 *
 * Unified collection of recipe and action presets
 */

import type { RecipeWorkflow, ActionWorkflow, Workflow, WorkflowStep } from './types';

// =============================================================================
// ID Generators
// =============================================================================

function generateBuiltInId(type: 'recipe' | 'action', name: string): string {
  return `builtin_${type}_${name.toLowerCase().replace(/\s+/g, '_')}`;
}

function generateStepId(): string {
  return `step_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// =============================================================================
// Built-in Recipe Workflows
// =============================================================================

export const BUILTIN_RECIPES: RecipeWorkflow[] = [
  // Product Photography Recipes
  {
    id: generateBuiltInId('recipe', 'clean_product_shot'),
    workflowType: 'recipe',
    name: 'Clean Product Shot',
    description: 'Professional white background product photography with soft studio lighting. Perfect for e-commerce listings.',
    icon: 'package',
    category: 'product',
    tags: ['ecommerce', 'white-background', 'studio', 'professional'],
    aiFeatureSettings: {
      featureId: 'product-photographer',
      presets: ['white', 'studio'],
    },
    fiboPresets: {
      lightingPreset: 'studio_soft',
      cameraPreset: 'eye_level',
      moodPreset: 'professional',
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 156,
      averageRating: 4.7,
      downloads: 2340,
      favorites: 89,
    },
  },
  {
    id: generateBuiltInId('recipe', 'lifestyle_product'),
    workflowType: 'recipe',
    name: 'Lifestyle Product',
    description: 'Natural lifestyle setting for products with warm ambient lighting and shallow depth of field.',
    icon: 'home',
    category: 'product',
    tags: ['lifestyle', 'warm', 'natural', 'bokeh'],
    aiFeatureSettings: {
      featureId: 'product-photographer',
      presets: ['lifestyle', 'premium'],
    },
    fiboPresets: {
      lightingPreset: 'natural_daylight',
      cameraPreset: 'close_up',
      moodPreset: 'warm',
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'intermediate',
    communityStats: {
      totalRatings: 98,
      averageRating: 4.5,
      downloads: 1567,
      favorites: 67,
    },
  },
  // Cinematic/Portrait Recipes
  {
    id: generateBuiltInId('recipe', 'cinematic_portrait'),
    workflowType: 'recipe',
    name: 'Cinematic Portrait',
    description: 'Hollywood-style portrait with dramatic lighting and shallow depth of field for that movie poster look.',
    icon: 'film',
    category: 'cinematic',
    tags: ['portrait', 'dramatic', 'hollywood', 'cinematic'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'cinematic',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'studio_dramatic',
      cameraPreset: 'cinematic',
      moodPreset: 'dramatic',
    },
    styleDNAKeywords: ['cinematic color grading', 'film grain', 'anamorphic lens flares'],
    styleDNAStrength: 0.7,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'intermediate',
    communityStats: {
      totalRatings: 234,
      averageRating: 4.8,
      downloads: 3456,
      favorites: 178,
    },
  },
  {
    id: generateBuiltInId('recipe', 'golden_hour_portrait'),
    workflowType: 'recipe',
    name: 'Golden Hour Magic',
    description: 'Warm, dreamy portrait with golden hour lighting. Perfect for outdoor portraits and romantic photos.',
    icon: 'sun',
    category: 'portrait',
    tags: ['golden-hour', 'warm', 'dreamy', 'outdoor'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'romantic',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'golden_hour',
      cameraPreset: 'close_up',
      moodPreset: 'warm',
    },
    styleDNAKeywords: ['warm tones', 'lens flare', 'soft glow'],
    styleDNAStrength: 0.6,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 312,
      averageRating: 4.9,
      downloads: 4521,
      favorites: 234,
    },
  },
  // Creative Recipes
  {
    id: generateBuiltInId('recipe', 'noir_mystery'),
    workflowType: 'recipe',
    name: 'Noir Mystery',
    description: 'Classic film noir style with high contrast, deep shadows, and moody atmosphere.',
    icon: 'moon',
    category: 'creative',
    tags: ['noir', 'black-white', 'dramatic', 'shadows', 'mystery'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'noir',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'low_key',
      cameraPreset: 'dutch_angle',
      moodPreset: 'mysterious',
    },
    styleDNAKeywords: ['high contrast', 'film noir', 'shadows', 'desaturated'],
    styleDNAStrength: 0.8,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'advanced',
    communityStats: {
      totalRatings: 145,
      averageRating: 4.6,
      downloads: 1890,
      favorites: 112,
    },
  },
  {
    id: generateBuiltInId('recipe', 'neon_cyberpunk'),
    workflowType: 'recipe',
    name: 'Neon Cyberpunk',
    description: 'Futuristic cyberpunk aesthetic with neon lighting and vibrant colors.',
    icon: 'zap',
    category: 'creative',
    tags: ['cyberpunk', 'neon', 'futuristic', 'vibrant', 'night'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'vibrant',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'neon',
      cameraPreset: 'wide_shot',
      moodPreset: 'energetic',
    },
    styleDNAKeywords: ['neon glow', 'cyberpunk', 'purple and cyan', 'rain'],
    styleDNAStrength: 0.85,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'advanced',
    communityStats: {
      totalRatings: 189,
      averageRating: 4.7,
      downloads: 2678,
      favorites: 156,
    },
  },
  {
    id: generateBuiltInId('recipe', 'ethereal_dreams'),
    workflowType: 'recipe',
    name: 'Ethereal Dreams',
    description: 'Soft, dreamy aesthetic with pastel tones and gentle diffused lighting.',
    icon: 'cloud',
    category: 'creative',
    tags: ['dreamy', 'pastel', 'soft', 'ethereal', 'romantic'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'dreamy',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'overcast',
      cameraPreset: 'close_up',
      moodPreset: 'ethereal',
    },
    styleDNAKeywords: ['soft focus', 'pastel colors', 'dreamy', 'glow'],
    styleDNAStrength: 0.65,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 267,
      averageRating: 4.8,
      downloads: 3234,
      favorites: 189,
    },
  },
  // Social Media Recipes
  {
    id: generateBuiltInId('recipe', 'instagram_perfect'),
    workflowType: 'recipe',
    name: 'Instagram Perfect',
    description: 'Optimized for Instagram with vibrant colors, good contrast, and that trendy aesthetic.',
    icon: 'share-2',
    category: 'social-media',
    tags: ['instagram', 'social-media', 'vibrant', 'trendy'],
    aiFeatureSettings: {
      featureId: 'cleanup-wizard',
      mode: 'enhance',
    },
    fiboPresets: {
      lightingPreset: 'natural_daylight',
      cameraPreset: 'eye_level',
      moodPreset: 'energetic',
    },
    styleDNAKeywords: ['vibrant', 'saturated', 'clean'],
    styleDNAStrength: 0.5,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 456,
      averageRating: 4.5,
      downloads: 6789,
      favorites: 345,
    },
  },
  // Landscape Recipes
  {
    id: generateBuiltInId('recipe', 'epic_landscape'),
    workflowType: 'recipe',
    name: 'Epic Landscape',
    description: 'Dramatic landscape enhancement with vivid colors and high dynamic range look.',
    icon: 'mountain',
    category: 'landscape',
    tags: ['landscape', 'nature', 'hdr', 'dramatic', 'epic'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'epic',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'golden_hour',
      cameraPreset: 'wide_shot',
      moodPreset: 'dramatic',
    },
    styleDNAKeywords: ['high dynamic range', 'vivid colors', 'majestic'],
    styleDNAStrength: 0.7,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'intermediate',
    communityStats: {
      totalRatings: 198,
      averageRating: 4.6,
      downloads: 2890,
      favorites: 156,
    },
  },
  {
    id: generateBuiltInId('recipe', 'serene_nature'),
    workflowType: 'recipe',
    name: 'Serene Nature',
    description: 'Calm, peaceful nature photography with soft colors and gentle tones.',
    icon: 'leaf',
    category: 'landscape',
    tags: ['nature', 'peaceful', 'calm', 'soft', 'zen'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: null,
      customMood: 'peaceful and serene',
    },
    fiboPresets: {
      lightingPreset: 'overcast',
      cameraPreset: 'wide_shot',
      moodPreset: 'serene',
    },
    styleDNAKeywords: ['muted colors', 'peaceful', 'minimal'],
    styleDNAStrength: 0.5,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 123,
      averageRating: 4.7,
      downloads: 1567,
      favorites: 89,
    },
  },
  // Scene Director Recipes
  {
    id: generateBuiltInId('recipe', 'studio_backdrop'),
    workflowType: 'recipe',
    name: 'Studio Backdrop',
    description: 'Generate a professional studio backdrop with controlled lighting.',
    icon: 'camera',
    category: 'product',
    tags: ['studio', 'backdrop', 'professional', 'clean'],
    aiFeatureSettings: {
      featureId: 'scene-director',
      description: 'Professional photography studio with white seamless backdrop, soft diffused lighting from large softboxes, clean minimal environment',
      aspectRatio: '4:3',
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 87,
      averageRating: 4.4,
      downloads: 1234,
      favorites: 56,
    },
  },
  // Variations Recipes
  {
    id: generateBuiltInId('recipe', 'seasonal_variations'),
    workflowType: 'recipe',
    name: 'Seasonal Variations',
    description: 'Generate variations of your image across different seasons - spring, summer, fall, winter.',
    icon: 'calendar',
    category: 'creative',
    tags: ['variations', 'seasons', 'spring', 'summer', 'fall', 'winter'],
    aiFeatureSettings: {
      featureId: 'variations',
      category: 'seasons',
      count: 4,
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 178,
      averageRating: 4.6,
      downloads: 2456,
      favorites: 134,
    },
  },
  {
    id: generateBuiltInId('recipe', 'time_of_day'),
    workflowType: 'recipe',
    name: 'Time of Day Magic',
    description: 'Transform your image across different times of day - dawn, day, dusk, night.',
    icon: 'clock',
    category: 'creative',
    tags: ['variations', 'time', 'day', 'night', 'golden-hour'],
    aiFeatureSettings: {
      featureId: 'variations',
      category: 'time',
      count: 4,
    },
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    difficulty: 'beginner',
    communityStats: {
      totalRatings: 145,
      averageRating: 4.5,
      downloads: 1890,
      favorites: 98,
    },
  },
];

// =============================================================================
// Sample Community Recipes
// =============================================================================

export const SAMPLE_COMMUNITY_RECIPES: RecipeWorkflow[] = [
  {
    id: 'community_vintage_film',
    workflowType: 'recipe',
    name: 'Vintage Film Look',
    description: 'Authentic vintage film aesthetic with grain, faded colors, and light leaks.',
    icon: 'film',
    category: 'creative',
    tags: ['vintage', 'film', 'retro', 'grain', 'analog'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'vintage',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'natural_daylight',
      cameraPreset: 'eye_level',
      moodPreset: null,
    },
    styleDNAKeywords: ['film grain', 'vintage', 'faded', 'light leaks'],
    styleDNAStrength: 0.75,
    createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
    isBuiltIn: false,
    usageCount: 567,
    difficulty: 'intermediate',
    author: {
      id: 'user_123',
      name: 'PhotoPro',
      avatarUrl: undefined,
    },
    communityStats: {
      totalRatings: 89,
      averageRating: 4.8,
      downloads: 567,
      favorites: 45,
    },
  },
  {
    id: 'community_dramatic_sky',
    workflowType: 'recipe',
    name: 'Dramatic Sky Enhancement',
    description: 'Make skies pop with dramatic clouds and enhanced colors.',
    icon: 'cloud',
    category: 'landscape',
    tags: ['sky', 'clouds', 'dramatic', 'landscape', 'hdr'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: null,
      customMood: 'dramatic sky with vivid clouds',
    },
    fiboPresets: {
      lightingPreset: 'golden_hour',
      cameraPreset: 'low_angle',
      moodPreset: 'dramatic',
    },
    styleDNAKeywords: ['dramatic clouds', 'vivid sky', 'high contrast'],
    styleDNAStrength: 0.7,
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
    isBuiltIn: false,
    usageCount: 234,
    difficulty: 'beginner',
    author: {
      id: 'user_456',
      name: 'SkyMaster',
      avatarUrl: undefined,
    },
    communityStats: {
      totalRatings: 56,
      averageRating: 4.6,
      downloads: 234,
      favorites: 23,
    },
  },
  {
    id: 'community_food_photo',
    workflowType: 'recipe',
    name: 'Food Photography Pro',
    description: 'Make your food photos look professionally shot with warm, appetizing colors.',
    icon: 'utensils',
    category: 'product',
    tags: ['food', 'restaurant', 'appetizing', 'warm', 'professional'],
    aiFeatureSettings: {
      featureId: 'product-photographer',
      presets: ['lifestyle', 'premium'],
    },
    fiboPresets: {
      lightingPreset: 'natural_daylight',
      cameraPreset: 'high_angle',
      moodPreset: 'warm',
    },
    styleDNAKeywords: ['warm tones', 'appetizing', 'shallow depth of field'],
    styleDNAStrength: 0.6,
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
    isBuiltIn: false,
    usageCount: 890,
    difficulty: 'intermediate',
    author: {
      id: 'user_789',
      name: 'FoodieShots',
      avatarUrl: undefined,
    },
    communityStats: {
      totalRatings: 123,
      averageRating: 4.9,
      downloads: 890,
      favorites: 78,
    },
  },
  {
    id: 'community_real_estate',
    workflowType: 'recipe',
    name: 'Real Estate Hero Shot',
    description: 'Professional real estate photography with wide angle and balanced exposure.',
    icon: 'home',
    category: 'product',
    tags: ['real-estate', 'architecture', 'interior', 'wide-angle', 'professional'],
    aiFeatureSettings: {
      featureId: 'cleanup-wizard',
      mode: 'enhance',
    },
    fiboPresets: {
      lightingPreset: 'natural_daylight',
      cameraPreset: 'wide_shot',
      moodPreset: 'professional',
    },
    styleDNAKeywords: ['balanced exposure', 'clean', 'bright'],
    styleDNAStrength: 0.4,
    createdAt: Date.now() - 10 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 10 * 24 * 60 * 60 * 1000,
    isBuiltIn: false,
    usageCount: 456,
    difficulty: 'beginner',
    author: {
      id: 'user_101',
      name: 'RealEstatePhotog',
      avatarUrl: undefined,
    },
    communityStats: {
      totalRatings: 67,
      averageRating: 4.5,
      downloads: 456,
      favorites: 34,
    },
  },
  {
    id: 'community_moody_portrait',
    workflowType: 'recipe',
    name: 'Moody Editorial Portrait',
    description: 'Editorial-style portrait with moody lighting and sophisticated tones.',
    icon: 'user',
    category: 'portrait',
    tags: ['editorial', 'moody', 'fashion', 'sophisticated', 'portrait'],
    aiFeatureSettings: {
      featureId: 'mood-transformer',
      selectedMood: 'mysterious',
      customMood: '',
    },
    fiboPresets: {
      lightingPreset: 'rim_light',
      cameraPreset: 'close_up',
      moodPreset: 'cool',
    },
    styleDNAKeywords: ['editorial', 'desaturated', 'moody shadows'],
    styleDNAStrength: 0.65,
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    updatedAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
    isBuiltIn: false,
    usageCount: 345,
    difficulty: 'advanced',
    author: {
      id: 'user_202',
      name: 'EditorialMaster',
      avatarUrl: undefined,
    },
    communityStats: {
      totalRatings: 78,
      averageRating: 4.7,
      downloads: 345,
      favorites: 56,
    },
  },
];

// =============================================================================
// Built-in Action Workflows
// =============================================================================

export const BUILTIN_ACTIONS: ActionWorkflow[] = [
  {
    id: generateBuiltInId('action', 'product_cleanup'),
    workflowType: 'action',
    name: 'Product Shot Cleanup',
    description: 'Remove background, enhance quality, and expand canvas for product photos',
    icon: 'package',
    category: 'product',
    steps: [
      {
        id: generateStepId(),
        type: 'remove-bg',
        name: 'Remove Background',
        enabled: true,
        order: 0,
      },
      {
        id: generateStepId(),
        type: 'enhance',
        name: 'Enhance Quality (2x)',
        enabled: true,
        order: 1,
      },
      {
        id: generateStepId(),
        type: 'expand',
        name: 'Expand Canvas',
        params: {
          expandUp: 0.1,
          expandDown: 0.1,
          expandLeft: 0.1,
          expandRight: 0.1,
        },
        enabled: true,
        order: 2,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    tags: ['product', 'cleanup', 'e-commerce'],
  },
  {
    id: generateBuiltInId('action', 'cinematic_portrait'),
    workflowType: 'action',
    name: 'Cinematic Portrait',
    description: 'Apply cinematic depth of field and dramatic lighting to portraits',
    icon: 'film',
    category: 'portrait',
    steps: [
      {
        id: generateStepId(),
        type: 'aperture',
        name: 'Shallow Depth of Field',
        enabled: true,
        order: 0,
      },
      {
        id: generateStepId(),
        type: 'apply-preset',
        name: 'Apply Cinematic Style',
        params: {
          presetId: 'cinematic',
        },
        enabled: true,
        order: 1,
      },
      {
        id: generateStepId(),
        type: 'contrast',
        name: 'Enhance Contrast',
        enabled: true,
        order: 2,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    tags: ['portrait', 'cinematic', 'depth'],
  },
  {
    id: generateBuiltInId('action', 'quick_enhance'),
    workflowType: 'action',
    name: 'Quick Enhance',
    description: 'Fast enhancement with upscaling and sharpening',
    icon: 'zap',
    category: 'enhancement',
    steps: [
      {
        id: generateStepId(),
        type: 'enhance',
        name: 'Enhance & Upscale',
        enabled: true,
        order: 0,
      },
      {
        id: generateStepId(),
        type: 'focus',
        name: 'Sharpen Focus',
        enabled: true,
        order: 1,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    tags: ['quick', 'enhance', 'upscale'],
  },
  {
    id: generateBuiltInId('action', 'bg_blur_pro'),
    workflowType: 'action',
    name: 'Background Blur Pro',
    description: 'Professional background blur with depth enhancement',
    icon: 'aperture',
    category: 'portrait',
    steps: [
      {
        id: generateStepId(),
        type: 'blur-bg',
        name: 'Blur Background',
        params: {
          blurLevel: 'high',
        },
        enabled: true,
        order: 0,
      },
      {
        id: generateStepId(),
        type: 'aperture',
        name: 'Enhance Depth',
        enabled: true,
        order: 1,
      },
      {
        id: generateStepId(),
        type: 'enhance',
        name: 'Final Enhancement',
        enabled: true,
        order: 2,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    tags: ['blur', 'portrait', 'depth'],
  },
  {
    id: generateBuiltInId('action', 'social_ready'),
    workflowType: 'action',
    name: 'Social Media Ready',
    description: 'Expand and enhance images for social media platforms',
    icon: 'share-2',
    category: 'creative',
    steps: [
      {
        id: generateStepId(),
        type: 'expand',
        name: 'Expand for Square',
        params: {
          expandUp: 0.2,
          expandDown: 0.2,
          expandLeft: 0.2,
          expandRight: 0.2,
        },
        enabled: true,
        order: 0,
      },
      {
        id: generateStepId(),
        type: 'enhance',
        name: 'Enhance Quality',
        enabled: true,
        order: 1,
      },
      {
        id: generateStepId(),
        type: 'apply-preset',
        name: 'Apply Vibrant Style',
        params: {
          presetId: 'artistic',
        },
        enabled: true,
        order: 2,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    tags: ['social', 'expand', 'vibrant'],
  },
  {
    id: generateBuiltInId('action', 'clean_erase'),
    workflowType: 'action',
    name: 'Clean Erase Pipeline',
    description: 'Remove objects and intelligently fill the area',
    icon: 'eraser',
    category: 'cleanup',
    steps: [
      {
        id: generateStepId(),
        type: 'erase',
        name: 'Erase Selection',
        enabled: true,
        order: 0,
      },
      {
        id: generateStepId(),
        type: 'enhance',
        name: 'Enhance Result',
        enabled: true,
        order: 1,
      },
    ],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isBuiltIn: true,
    usageCount: 0,
    tags: ['erase', 'cleanup', 'remove'],
  },
];

// =============================================================================
// All Built-in Workflows
// =============================================================================

export const BUILTIN_WORKFLOWS: Workflow[] = [
  ...BUILTIN_RECIPES,
  ...BUILTIN_ACTIONS,
];

// =============================================================================
// Helper Functions
// =============================================================================

export function getBuiltInWorkflow(id: string): Workflow | undefined {
  return BUILTIN_WORKFLOWS.find((w) => w.id === id);
}

export function getBuiltInRecipe(id: string): RecipeWorkflow | undefined {
  return BUILTIN_RECIPES.find((r) => r.id === id);
}

export function getBuiltInAction(id: string): ActionWorkflow | undefined {
  return BUILTIN_ACTIONS.find((a) => a.id === id);
}

export function getBuiltInWorkflowsByCategory(category: string): Workflow[] {
  return BUILTIN_WORKFLOWS.filter((w) => w.category === category);
}

export function getBuiltInRecipesByCategory(category: string): RecipeWorkflow[] {
  return BUILTIN_RECIPES.filter((r) => r.category === category);
}

export function getBuiltInActionsByCategory(category: string): ActionWorkflow[] {
  return BUILTIN_ACTIONS.filter((a) => a.category === category);
}
