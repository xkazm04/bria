/**
 * Operation Recommendations Engine
 *
 * Intelligent suggestion system that recommends next operations based on:
 * 1. Completed operation type (workflow-based recommendations)
 * 2. Image content analysis (ML-based recommendations)
 *
 * @module editor/lib/recommendations
 */

import type { ToolId } from '../components/BottomToolbar';

// ==================== Types ====================

export interface OperationRecommendation {
  /** The recommended tool ID */
  toolId: ToolId;
  /** Display label for the recommendation */
  label: string;
  /** Brief description of why this is recommended */
  reason: string;
  /** Priority score (higher = more relevant) */
  priority: number;
  /** Optional icon override */
  icon?: string;
  /** Category for grouping */
  category: 'workflow' | 'enhancement' | 'creative';
}

export interface ImageContentAnalysis {
  /** Whether a human face/portrait is detected */
  hasPortrait: boolean;
  /** Whether the image appears to be a product shot */
  hasProduct: boolean;
  /** Whether there's a clear subject with background */
  hasSubjectWithBackground: boolean;
  /** Whether the image appears low resolution */
  isLowResolution: boolean;
  /** Whether the image has a busy/cluttered background */
  hasBusyBackground: boolean;
  /** Image aspect ratio category */
  aspectRatio: 'portrait' | 'landscape' | 'square';
  /** Detected dominant content type */
  contentType: 'portrait' | 'product' | 'landscape' | 'abstract' | 'mixed';
}

// ==================== Workflow Recommendations ====================

/**
 * Workflow-based recommendations: After completing operation X, suggest operation Y
 * These are deterministic and based on professional editing workflows
 */
const WORKFLOW_RECOMMENDATIONS: Record<ToolId, OperationRecommendation[]> = {
  'remove-bg': [
    {
      toolId: 'gen-fill',
      label: 'Replace Background',
      reason: 'Add a new background to your cutout',
      priority: 95,
      category: 'workflow',
    },
    {
      toolId: 'enhance',
      label: 'Enhance Image',
      reason: 'Upscale and improve image quality',
      priority: 70,
      category: 'enhancement',
    },
    {
      toolId: 'expand',
      label: 'Expand Canvas',
      reason: 'Add more space around your subject',
      priority: 60,
      category: 'creative',
    },
  ],
  'enhance': [
    {
      toolId: 'expand',
      label: 'Expand Canvas',
      reason: 'Extend the enhanced image boundaries',
      priority: 80,
      category: 'workflow',
    },
    {
      toolId: 'aperture',
      label: 'Apply Aperture Blur',
      reason: 'Add professional depth-of-field effect',
      priority: 75,
      category: 'creative',
    },
    {
      toolId: 'contrast',
      label: 'Adjust Contrast',
      reason: 'Fine-tune tonal range after enhancement',
      priority: 70,
      category: 'enhancement',
    },
  ],
  'expand': [
    {
      toolId: 'gen-fill',
      label: 'Fill Expanded Area',
      reason: 'Generate content for the new canvas area',
      priority: 90,
      category: 'workflow',
    },
    {
      toolId: 'erase',
      label: 'Clean Up Edges',
      reason: 'Remove any artifacts from expansion',
      priority: 75,
      category: 'enhancement',
    },
    {
      toolId: 'enhance',
      label: 'Enhance Result',
      reason: 'Upscale the expanded image',
      priority: 65,
      category: 'enhancement',
    },
  ],
  'erase': [
    {
      toolId: 'gen-fill',
      label: 'Add New Element',
      reason: 'Fill the erased area with something new',
      priority: 85,
      category: 'creative',
    },
    {
      toolId: 'blend',
      label: 'Blend Surroundings',
      reason: 'Smooth the area where object was removed',
      priority: 80,
      category: 'workflow',
    },
    {
      toolId: 'enhance',
      label: 'Enhance Image',
      reason: 'Improve overall image quality',
      priority: 60,
      category: 'enhancement',
    },
  ],
  'gen-fill': [
    {
      toolId: 'erase',
      label: 'Refine Result',
      reason: 'Touch up any imperfections',
      priority: 80,
      category: 'workflow',
    },
    {
      toolId: 'blend',
      label: 'Blend Edges',
      reason: 'Seamlessly integrate generated content',
      priority: 85,
      category: 'workflow',
    },
    {
      toolId: 'enhance',
      label: 'Enhance Final',
      reason: 'Upscale and polish the result',
      priority: 70,
      category: 'enhancement',
    },
  ],
  'blend': [
    {
      toolId: 'erase',
      label: 'Clean Up Details',
      reason: 'Remove any remaining imperfections',
      priority: 80,
      category: 'workflow',
    },
    {
      toolId: 'contrast',
      label: 'Match Tones',
      reason: 'Adjust contrast for consistent look',
      priority: 75,
      category: 'enhancement',
    },
    {
      toolId: 'enhance',
      label: 'Enhance Image',
      reason: 'Final quality boost',
      priority: 65,
      category: 'enhancement',
    },
  ],
  'aperture': [
    {
      toolId: 'focus',
      label: 'Sharpen Subject',
      reason: 'Enhance focus on main subject',
      priority: 85,
      category: 'workflow',
    },
    {
      toolId: 'contrast',
      label: 'Boost Contrast',
      reason: 'Enhance depth separation',
      priority: 80,
      category: 'enhancement',
    },
    {
      toolId: 'enhance',
      label: 'Enhance Image',
      reason: 'Final quality improvement',
      priority: 65,
      category: 'enhancement',
    },
  ],
  'focus': [
    {
      toolId: 'contrast',
      label: 'Adjust Contrast',
      reason: 'Enhance visual impact of focused area',
      priority: 85,
      category: 'workflow',
    },
    {
      toolId: 'aperture',
      label: 'Add Depth Effect',
      reason: 'Blur background for more focus on subject',
      priority: 80,
      category: 'creative',
    },
    {
      toolId: 'enhance',
      label: 'Enhance Image',
      reason: 'Upscale for maximum sharpness',
      priority: 70,
      category: 'enhancement',
    },
  ],
  'contrast': [
    {
      toolId: 'enhance',
      label: 'Enhance Image',
      reason: 'Final polish and upscaling',
      priority: 80,
      category: 'enhancement',
    },
    {
      toolId: 'aperture',
      label: 'Add Depth',
      reason: 'Create artistic depth-of-field',
      priority: 75,
      category: 'creative',
    },
    {
      toolId: 'focus',
      label: 'Sharpen Details',
      reason: 'Crisp up important elements',
      priority: 70,
      category: 'enhancement',
    },
  ],
};

// ==================== Content-Based Recommendations ====================

/**
 * Get content-based recommendations based on image analysis
 */
export function getContentBasedRecommendations(
  analysis: ImageContentAnalysis
): OperationRecommendation[] {
  const recommendations: OperationRecommendation[] = [];

  // Portrait-specific recommendations
  if (analysis.hasPortrait || analysis.contentType === 'portrait') {
    recommendations.push({
      toolId: 'aperture',
      label: 'Portrait Blur',
      reason: 'Add professional bokeh effect',
      priority: 90,
      category: 'creative',
    });
    recommendations.push({
      toolId: 'focus',
      label: 'Sharpen Face',
      reason: 'Enhance facial details',
      priority: 85,
      category: 'enhancement',
    });
    recommendations.push({
      toolId: 'remove-bg',
      label: 'Studio Background',
      reason: 'Remove background for studio look',
      priority: 80,
      category: 'creative',
    });
  }

  // Product-specific recommendations
  if (analysis.hasProduct || analysis.contentType === 'product') {
    recommendations.push({
      toolId: 'remove-bg',
      label: 'Clean Background',
      reason: 'Isolate product for e-commerce',
      priority: 95,
      category: 'workflow',
    });
    recommendations.push({
      toolId: 'enhance',
      label: 'Product Enhancement',
      reason: 'Upscale for high-quality display',
      priority: 85,
      category: 'enhancement',
    });
    recommendations.push({
      toolId: 'erase',
      label: 'Remove Imperfections',
      reason: 'Clean up product details',
      priority: 75,
      category: 'enhancement',
    });
  }

  // Low resolution recommendations
  if (analysis.isLowResolution) {
    recommendations.push({
      toolId: 'enhance',
      label: '2x Upscale',
      reason: 'Improve image resolution',
      priority: 100, // Highest priority for low-res images
      category: 'enhancement',
    });
  }

  // Busy background recommendations
  if (analysis.hasBusyBackground && analysis.hasSubjectWithBackground) {
    recommendations.push({
      toolId: 'aperture',
      label: 'Blur Background',
      reason: 'Separate subject from busy background',
      priority: 85,
      category: 'creative',
    });
    recommendations.push({
      toolId: 'remove-bg',
      label: 'Remove Background',
      reason: 'Clean slate for new background',
      priority: 80,
      category: 'creative',
    });
  }

  // Landscape-specific recommendations
  if (analysis.aspectRatio === 'landscape' && analysis.contentType === 'landscape') {
    recommendations.push({
      toolId: 'expand',
      label: 'Panoramic Expand',
      reason: 'Create panoramic view',
      priority: 80,
      category: 'creative',
    });
    recommendations.push({
      toolId: 'contrast',
      label: 'Dramatic Contrast',
      reason: 'Enhance landscape drama',
      priority: 75,
      category: 'enhancement',
    });
  }

  return recommendations;
}

// ==================== Main Recommendation Engine ====================

/**
 * Get operation recommendations after completing a specific operation
 */
export function getWorkflowRecommendations(
  completedOperation: ToolId
): OperationRecommendation[] {
  return WORKFLOW_RECOMMENDATIONS[completedOperation] || [];
}

/**
 * Get combined recommendations (workflow + content-based)
 * Deduplicates and sorts by priority
 */
export function getCombinedRecommendations(
  completedOperation: ToolId,
  contentAnalysis?: ImageContentAnalysis,
  maxRecommendations: number = 3
): OperationRecommendation[] {
  // Get workflow recommendations
  const workflowRecs = getWorkflowRecommendations(completedOperation);

  // Get content-based recommendations if analysis available
  const contentRecs = contentAnalysis
    ? getContentBasedRecommendations(contentAnalysis)
    : [];

  // Combine and deduplicate (prefer workflow over content for same toolId)
  const seenToolIds = new Set<ToolId>();
  const combined: OperationRecommendation[] = [];

  // Workflow recommendations first
  for (const rec of workflowRecs) {
    if (!seenToolIds.has(rec.toolId)) {
      seenToolIds.add(rec.toolId);
      combined.push(rec);
    }
  }

  // Add content-based that aren't duplicates
  for (const rec of contentRecs) {
    if (!seenToolIds.has(rec.toolId)) {
      seenToolIds.add(rec.toolId);
      combined.push(rec);
    }
  }

  // Sort by priority (highest first) and limit
  return combined
    .sort((a, b) => b.priority - a.priority)
    .slice(0, maxRecommendations);
}

/**
 * Check if an operation typically triggers recommendations
 */
export function shouldShowRecommendations(operation: ToolId): boolean {
  return operation in WORKFLOW_RECOMMENDATIONS;
}

/**
 * Get recommendation category display info
 */
export function getCategoryInfo(category: OperationRecommendation['category']): {
  label: string;
  color: string;
} {
  switch (category) {
    case 'workflow':
      return { label: 'Suggested Next', color: 'blue' };
    case 'enhancement':
      return { label: 'Improve Quality', color: 'green' };
    case 'creative':
      return { label: 'Creative Option', color: 'violet' };
    default:
      return { label: 'Suggestion', color: 'gray' };
  }
}
