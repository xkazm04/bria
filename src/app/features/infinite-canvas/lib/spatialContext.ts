/**
 * Spatial AI Context System
 * Analyzes spatial relationships between artboards and suggests AI operations
 */

import type {
  Artboard,
  SpatialRelationship,
  AICompositeContext,
  StoryboardContext,
  CharacterReference,
  Point,
} from './types';
import type { FIBOStructuredPrompt } from '@/lib/types';

// ==================== Spatial Analysis ====================

/**
 * Analyzes the spatial relationship between two artboards
 */
export function analyzeSpatialRelationship(
  artboardA: Artboard,
  artboardB: Artboard
): SpatialRelationship {
  const centerA = {
    x: artboardA.transform.position.x + artboardA.size.width / 2,
    y: artboardA.transform.position.y + artboardA.size.height / 2,
  };
  const centerB = {
    x: artboardB.transform.position.x + artboardB.size.width / 2,
    y: artboardB.transform.position.y + artboardB.size.height / 2,
  };

  const dx = centerB.x - centerA.x;
  const dy = centerB.y - centerA.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  // Check for overlap
  const aLeft = artboardA.transform.position.x;
  const aRight = aLeft + artboardA.size.width;
  const aTop = artboardA.transform.position.y;
  const aBottom = aTop + artboardA.size.height;
  const bLeft = artboardB.transform.position.x;
  const bRight = bLeft + artboardB.size.width;
  const bTop = artboardB.transform.position.y;
  const bBottom = bTop + artboardB.size.height;

  const overlapping =
    aLeft < bRight && aRight > bLeft && aTop < bBottom && aBottom > bTop;

  // Determine spatial type
  let spatialType: SpatialRelationship['spatialType'];

  if (overlapping) {
    spatialType = 'overlapping';
  } else if (distance < 200) {
    spatialType = 'near';
  } else if (distance > 800) {
    spatialType = 'far';
  } else if (angle > -45 && angle <= 45) {
    spatialType = 'right';
  } else if (angle > 45 && angle <= 135) {
    spatialType = 'below';
  } else if (angle > -135 && angle <= -45) {
    spatialType = 'above';
  } else {
    spatialType = 'left';
  }

  // Infer intent based on roles
  let suggestedIntent: SpatialRelationship['suggestedIntent'];

  const roleA = artboardA.metadata.role;
  const roleB = artboardB.metadata.role;

  if (
    (roleA === 'character' && roleB === 'background') ||
    (roleA === 'background' && roleB === 'character')
  ) {
    suggestedIntent = 'composite';
  } else if (roleA === 'reference' || roleB === 'reference') {
    suggestedIntent = 'reference';
  } else if (roleA === 'storyboard' && roleB === 'storyboard') {
    suggestedIntent = 'sequence';
  } else if (distance < 300) {
    suggestedIntent = 'compare';
  }

  return {
    sourceId: artboardA.id,
    targetId: artboardB.id,
    spatialType,
    distance,
    suggestedIntent,
  };
}

/**
 * Analyzes all spatial relationships in a set of artboards
 */
export function analyzeAllSpatialRelationships(
  artboards: Artboard[]
): SpatialRelationship[] {
  const relationships: SpatialRelationship[] = [];

  for (let i = 0; i < artboards.length; i++) {
    for (let j = i + 1; j < artboards.length; j++) {
      relationships.push(analyzeSpatialRelationship(artboards[i], artboards[j]));
    }
  }

  return relationships;
}

// ==================== Composite Context ====================

/**
 * Builds an AI composite context from selected artboards
 */
export function buildCompositeContext(
  artboards: Artboard[],
  targetPosition?: Point
): AICompositeContext | null {
  const characters = artboards.filter((a) => a.metadata.role === 'character');
  const backgrounds = artboards.filter((a) => a.metadata.role === 'background');
  const props = artboards.filter((a) => a.metadata.role === 'prop');
  const references = artboards.filter((a) => a.metadata.role === 'reference');

  // Need at least a character or background
  if (characters.length === 0 && backgrounds.length === 0) {
    return null;
  }

  const characterArtboard = characters[0];
  const backgroundArtboard = backgrounds[0];

  // Calculate scale ratio based on artboard sizes
  let scaleRatio: number | undefined;
  if (characterArtboard && backgroundArtboard) {
    // Assume character should be about 1/3 of background height
    const targetHeight = backgroundArtboard.size.height * 0.4;
    scaleRatio = targetHeight / characterArtboard.size.height;
  }

  return {
    characterArtboard,
    backgroundArtboard,
    propArtboards: props,
    referenceArtboards: references,
    targetPosition,
    scaleRatio,
    lightingMatch: true,
    perspectiveMatch: true,
  };
}

/**
 * Suggests the best composite configuration based on spatial layout
 */
export function suggestCompositeFromLayout(
  artboards: Artboard[],
  relationships: SpatialRelationship[]
): AICompositeContext | null {
  // Find the best character-background pair
  const compositeCandidates = relationships.filter(
    (r) => r.suggestedIntent === 'composite' && r.distance < 600
  );

  if (compositeCandidates.length === 0) {
    return null;
  }

  // Sort by distance (closer is better)
  compositeCandidates.sort((a, b) => a.distance - b.distance);

  const best = compositeCandidates[0];
  const artboardA = artboards.find((a) => a.id === best.sourceId);
  const artboardB = artboards.find((a) => a.id === best.targetId);

  if (!artboardA || !artboardB) return null;

  const characterArtboard =
    artboardA.metadata.role === 'character' ? artboardA : artboardB;
  const backgroundArtboard =
    artboardA.metadata.role === 'background' ? artboardA : artboardB;

  // Calculate target position based on spatial relationship
  let targetPosition: Point;
  switch (best.spatialType) {
    case 'left':
      targetPosition = {
        x: backgroundArtboard.size.width * 0.25,
        y: backgroundArtboard.size.height * 0.5,
      };
      break;
    case 'right':
      targetPosition = {
        x: backgroundArtboard.size.width * 0.75,
        y: backgroundArtboard.size.height * 0.5,
      };
      break;
    case 'above':
      targetPosition = {
        x: backgroundArtboard.size.width * 0.5,
        y: backgroundArtboard.size.height * 0.3,
      };
      break;
    case 'below':
      targetPosition = {
        x: backgroundArtboard.size.width * 0.5,
        y: backgroundArtboard.size.height * 0.7,
      };
      break;
    default:
      targetPosition = {
        x: backgroundArtboard.size.width * 0.5,
        y: backgroundArtboard.size.height * 0.5,
      };
  }

  return {
    characterArtboard,
    backgroundArtboard,
    propArtboards: [],
    referenceArtboards: artboards.filter((a) => a.metadata.role === 'reference'),
    targetPosition,
    scaleRatio: (backgroundArtboard.size.height * 0.5) / characterArtboard.size.height,
    lightingMatch: true,
    perspectiveMatch: true,
  };
}

// ==================== Storyboard Context ====================

/**
 * Builds a storyboard context from frame artboards
 */
export function buildStoryboardContext(
  artboards: Artboard[],
  characterRefs: CharacterReference[]
): StoryboardContext {
  // Filter and sort storyboard frames
  const frames = artboards
    .filter((a) => a.metadata.role === 'storyboard')
    .sort((a, b) => {
      // Sort by frameIndex if available, otherwise by position
      if (
        a.metadata.frameIndex !== undefined &&
        b.metadata.frameIndex !== undefined
      ) {
        return a.metadata.frameIndex - b.metadata.frameIndex;
      }
      return a.transform.position.x - b.transform.position.x;
    });

  // Calculate consistency score
  let consistencyScore = 1.0;
  if (frames.length > 1 && characterRefs.length > 0) {
    // Check how many frames contain characters
    const framesWithCharacters = frames.filter((f) =>
      characterRefs.some((c) => c.artboardIds.includes(f.id))
    ).length;
    consistencyScore = framesWithCharacters / frames.length;
  }

  // Generate narrative flow description
  const narrativeFlow = frames
    .map((f, i) => `Frame ${i + 1}: ${f.metadata.label}`)
    .join(' → ');

  return {
    frameArtboards: frames,
    characterRefs,
    narrativeFlow,
    consistencyScore,
  };
}

// ==================== Lighting Analysis ====================

/**
 * Extracts lighting information from a structured prompt
 */
export function extractLightingInfo(
  prompt: FIBOStructuredPrompt | null
): {
  conditions: string;
  direction: string;
  shadows: string;
  intensity: 'low' | 'medium' | 'high';
} {
  if (!prompt) {
    return {
      conditions: 'natural',
      direction: 'front',
      shadows: 'soft',
      intensity: 'medium',
    };
  }

  const { lighting } = prompt;

  // Estimate intensity based on conditions
  let intensity: 'low' | 'medium' | 'high' = 'medium';
  if (
    lighting.conditions === 'dramatic' ||
    lighting.conditions === 'hard' ||
    lighting.conditions === 'studio'
  ) {
    intensity = 'high';
  } else if (lighting.conditions === 'soft' || lighting.shadows === 'soft') {
    intensity = 'low';
  }

  return {
    conditions: lighting.conditions,
    direction: lighting.direction,
    shadows: lighting.shadows,
    intensity,
  };
}

/**
 * Calculates lighting compatibility between two artboards
 */
export function calculateLightingCompatibility(
  artboardA: Artboard,
  artboardB: Artboard
): number {
  const lightingA = extractLightingInfo(artboardA.structuredPrompt);
  const lightingB = extractLightingInfo(artboardB.structuredPrompt);

  let score = 0;

  // Direction compatibility
  if (lightingA.direction === lightingB.direction) {
    score += 0.4;
  } else if (
    (lightingA.direction.includes('side') &&
      lightingB.direction.includes('side')) ||
    (lightingA.direction === 'front' && lightingB.direction === 'front')
  ) {
    score += 0.2;
  }

  // Conditions compatibility
  if (lightingA.conditions === lightingB.conditions) {
    score += 0.3;
  } else if (
    (lightingA.conditions === 'natural' || lightingA.conditions === 'soft') &&
    (lightingB.conditions === 'natural' || lightingB.conditions === 'soft')
  ) {
    score += 0.15;
  }

  // Intensity compatibility
  if (lightingA.intensity === lightingB.intensity) {
    score += 0.3;
  } else if (
    Math.abs(
      ['low', 'medium', 'high'].indexOf(lightingA.intensity) -
        ['low', 'medium', 'high'].indexOf(lightingB.intensity)
    ) === 1
  ) {
    score += 0.15;
  }

  return score;
}

// ==================== Perspective Analysis ====================

/**
 * Extracts camera/perspective information from a structured prompt
 */
export function extractPerspectiveInfo(
  prompt: FIBOStructuredPrompt | null
): {
  angle: string;
  focalLength: string;
  depthOfField: string;
} {
  if (!prompt) {
    return {
      angle: 'eye-level',
      focalLength: '50mm',
      depthOfField: 'moderate',
    };
  }

  const { photographic_characteristics } = prompt;

  return {
    angle: photographic_characteristics.camera_angle,
    focalLength: photographic_characteristics.lens_focal_length,
    depthOfField: photographic_characteristics.depth_of_field,
  };
}

/**
 * Calculates perspective compatibility between two artboards
 */
export function calculatePerspectiveCompatibility(
  artboardA: Artboard,
  artboardB: Artboard
): number {
  const perspA = extractPerspectiveInfo(artboardA.structuredPrompt);
  const perspB = extractPerspectiveInfo(artboardB.structuredPrompt);

  let score = 0;

  // Camera angle compatibility
  if (perspA.angle === perspB.angle) {
    score += 0.5;
  } else {
    // Some angles are more compatible than others
    const compatibleAngles: Record<string, string[]> = {
      'eye-level': ['eye-level', 'low-angle'],
      'low-angle': ['eye-level', 'low-angle', 'worms-eye'],
      'high-angle': ['high-angle', 'birds-eye'],
      'birds-eye': ['high-angle', 'birds-eye'],
      'worms-eye': ['low-angle', 'worms-eye'],
      'dutch-angle': ['dutch-angle'],
    };
    if (compatibleAngles[perspA.angle]?.includes(perspB.angle)) {
      score += 0.25;
    }
  }

  // Focal length compatibility (parse numeric value)
  const focalA = parseInt(perspA.focalLength) || 50;
  const focalB = parseInt(perspB.focalLength) || 50;
  const focalDiff = Math.abs(focalA - focalB);
  if (focalDiff < 10) {
    score += 0.3;
  } else if (focalDiff < 25) {
    score += 0.15;
  }

  // Depth of field compatibility
  if (perspA.depthOfField === perspB.depthOfField) {
    score += 0.2;
  }

  return score;
}

// ==================== Composite Instructions ====================

/**
 * Generates AI instructions for compositing based on context
 */
export function generateCompositeInstructions(
  context: AICompositeContext
): string {
  const instructions: string[] = [];

  // Base instruction
  instructions.push(
    'Composite the character into the background scene naturally.'
  );

  // Position instruction
  if (context.targetPosition) {
    const positionDesc =
      context.targetPosition.x < context.backgroundArtboard!.size.width * 0.4
        ? 'left side'
        : context.targetPosition.x > context.backgroundArtboard!.size.width * 0.6
        ? 'right side'
        : 'center';
    const verticalDesc =
      context.targetPosition.y < context.backgroundArtboard!.size.height * 0.4
        ? 'upper portion'
        : context.targetPosition.y > context.backgroundArtboard!.size.height * 0.6
        ? 'lower portion'
        : 'middle';
    instructions.push(`Place the character in the ${positionDesc}, ${verticalDesc} of the scene.`);
  }

  // Scale instruction
  if (context.scaleRatio) {
    if (context.scaleRatio < 0.3) {
      instructions.push(
        'Scale the character to appear distant or small in the scene.'
      );
    } else if (context.scaleRatio > 0.7) {
      instructions.push(
        'Scale the character to be a prominent, close-up presence.'
      );
    } else {
      instructions.push('Scale the character to a natural, medium size.');
    }
  }

  // Lighting instruction
  if (context.lightingMatch && context.backgroundArtboard?.structuredPrompt) {
    const lighting = extractLightingInfo(context.backgroundArtboard.structuredPrompt);
    instructions.push(
      `Match the character's lighting to the scene's ${lighting.conditions} lighting from the ${lighting.direction}.`
    );
  }

  // Perspective instruction
  if (context.perspectiveMatch && context.backgroundArtboard?.structuredPrompt) {
    const persp = extractPerspectiveInfo(context.backgroundArtboard.structuredPrompt);
    instructions.push(
      `Adjust the character's perspective to match the ${persp.angle} camera angle.`
    );
  }

  // Reference instruction
  if (context.referenceArtboards.length > 0) {
    instructions.push(
      'Use the reference images for style and mood consistency.'
    );
  }

  return instructions.join(' ');
}

/**
 * Generates a prompt modifier for character consistency
 */
export function generateCharacterConsistencyModifier(
  character: CharacterReference
): string {
  const modifiers: string[] = [];

  if (character.consistencyFeatures.faceDescription) {
    modifiers.push(character.consistencyFeatures.faceDescription);
  }
  if (character.consistencyFeatures.clothingDescription) {
    modifiers.push(`wearing ${character.consistencyFeatures.clothingDescription}`);
  }
  if (character.consistencyFeatures.distinctiveFeatures?.length) {
    modifiers.push(
      `with ${character.consistencyFeatures.distinctiveFeatures.join(', ')}`
    );
  }

  return modifiers.join(', ');
}
