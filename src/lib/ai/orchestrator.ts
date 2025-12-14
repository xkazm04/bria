/**
 * AI Pipeline Orchestrator
 * 
 * Coordinates multi-step AI workflows combining LLM analysis with image APIs
 */

import { getLLMClient } from './llm-client';
import type {
  SceneAnalysis,
  ProductAnalysis,
  CleanupAnalysis,
  MoodTransformation,
  VariationPlan,
} from './types';

// ==================== API Helpers ====================

/**
 * Get the base URL for API calls.
 * In browser: use relative URLs (empty string)
 * In server: use NEXT_PUBLIC_APP_URL or construct from headers
 */
function getBaseUrl(): string {
  // If we're in the browser, use relative URLs
  if (typeof window !== 'undefined') {
    return '';
  }
  
  // Server-side: use environment variable or default
  return process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
}

async function callAPI(endpoint: string, body: Record<string, unknown>) {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}${endpoint}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `API call failed: ${response.status}`);
  }

  return response.json();
}

// ==================== Scene Director ====================

export async function analyzeScene(description: string): Promise<SceneAnalysis> {
  const llm = getLLMClient();

  if (!llm.isAvailable()) {
    // Fallback: Create a basic analysis without LLM
    return createFallbackSceneAnalysis(description);
  }

  return llm.generateJSON<SceneAnalysis>(
    `You are an expert cinematographer and image generation specialist.
    Analyze scene descriptions and break them down into detailed specifications.`,
    `Analyze this scene description and provide a detailed breakdown:

"${description}"

Return a JSON object with:
{
  "mainSubjects": ["list of main subjects/characters"],
  "environment": "detailed environment description",
  "timeOfDay": "specific time (e.g., 'golden hour', 'midnight', 'overcast afternoon')",
  "weather": "weather conditions",
  "mood": "emotional atmosphere",
  "style": "visual style (e.g., 'cinematic', 'photorealistic', 'artistic')",
  "keyElements": ["must-have visual elements"],
  "suggestedAspectRatio": "16:9 or 1:1 or 9:16 etc based on scene type",
  "enhancedPrompt": "detailed, optimized prompt for image generation",
  "refinementSteps": [
    { "instruction": "specific refinement to apply", "priority": 1-3 }
  ]
}`
  );
}

function createFallbackSceneAnalysis(description: string): SceneAnalysis {
  return {
    mainSubjects: [],
    environment: description,
    timeOfDay: 'daylight',
    weather: 'clear',
    mood: 'neutral',
    style: 'photorealistic',
    keyElements: [],
    suggestedAspectRatio: '1:1',
    enhancedPrompt: description,
    refinementSteps: [],
  };
}

export async function executeSceneDirector(
  description: string,
  aspectRatio?: string
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  try {
    // Step 1: Analyze the scene
    const analysis = await analyzeScene(description);

    // Step 2: Generate base image
    const generateResult = await callAPI('/api/fibo/generate', {
      prompt: analysis.enhancedPrompt,
      aspectRatio: aspectRatio || analysis.suggestedAspectRatio,
      steps: 50,
      guidanceScale: 5,
    });

    if (!generateResult.success) {
      throw new Error('Base generation failed');
    }

    let currentImage = generateResult.image?.url;
    let currentPrompt = generateResult.structuredPrompt;

    // Step 3: Apply refinements (limit to top 2)
    const topRefinements = analysis.refinementSteps
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 2);

    for (const refinement of topRefinements) {
      try {
        const refineResult = await callAPI('/api/fibo/refine', {
          imageUrl: currentImage,
          structuredPrompt: currentPrompt,
          instruction: refinement.instruction,
        });

        if (refineResult.success && refineResult.image?.url) {
          currentImage = refineResult.image.url;
          currentPrompt = refineResult.structuredPrompt;
        }
      } catch (e) {
        console.warn('[SceneDirector] Refinement failed:', e);
        // Continue with current image
      }
    }

    // Step 4: Enhance
    try {
      const enhanceResult = await callAPI('/api/bria/enhance', {
        image: currentImage,
      });
      if (enhanceResult.success && enhanceResult.resultUrl) {
        currentImage = enhanceResult.resultUrl;
      }
    } catch (e) {
      console.warn('[SceneDirector] Enhancement failed:', e);
    }

    return { success: true, imageUrl: currentImage };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Scene direction failed',
    };
  }
}

// ==================== Product Photographer ====================

export async function analyzeProduct(imageUrl: string): Promise<ProductAnalysis> {
  const llm = getLLMClient();

  if (!llm.isAvailable()) {
    return createFallbackProductAnalysis();
  }

  // Since we can't do vision analysis without vision model, we'll ask LLM to suggest generic product photography setups
  return llm.generateJSON<ProductAnalysis>(
    `You are an expert product photographer. Suggest optimal photography setups.`,
    `Suggest professional product photography setups. Return JSON:
{
  "productCategory": "general product",
  "keyFeatures": ["professional lighting", "clean presentation"],
  "targetMarket": "e-commerce",
  "suggestedBackgrounds": [
    { "id": "white", "name": "E-commerce White", "prompt": "pure white gradient background, soft shadows, professional product photography", "lighting": "soft diffused studio lighting" },
    { "id": "lifestyle", "name": "Lifestyle", "prompt": "modern desk scene with plants and natural light, lifestyle product photography", "lighting": "natural window light" },
    { "id": "premium", "name": "Premium Dark", "prompt": "dark marble surface with dramatic lighting, luxury product photography", "lighting": "dramatic side lighting with rim light" },
    { "id": "studio", "name": "Studio Gradient", "prompt": "smooth gray gradient background, professional studio setup", "lighting": "three-point studio lighting" }
  ],
  "optimalLighting": "soft diffused lighting with subtle shadows",
  "bestAngles": ["45-degree hero shot", "straight-on", "slight overhead"]
}`
  );
}

function createFallbackProductAnalysis(): ProductAnalysis {
  return {
    productCategory: 'general product',
    keyFeatures: ['product'],
    targetMarket: 'e-commerce',
    suggestedBackgrounds: [
      { id: 'white', name: 'E-commerce White', prompt: 'pure white background, soft shadows, professional product photography', lighting: 'soft studio' },
      { id: 'lifestyle', name: 'Lifestyle', prompt: 'modern desk with natural light', lighting: 'natural' },
      { id: 'premium', name: 'Premium Dark', prompt: 'dark marble surface, dramatic lighting', lighting: 'dramatic' },
      { id: 'studio', name: 'Studio', prompt: 'gray gradient background', lighting: 'studio' },
    ],
    optimalLighting: 'soft diffused',
    bestAngles: ['hero shot'],
  };
}

export async function executeProductPhotographer(
  imageUrl: string,
  presets?: string[]
): Promise<{ success: boolean; images?: { url: string; label: string }[]; error?: string }> {
  try {
    const analysis = await analyzeProduct(imageUrl);
    const selectedBackgrounds = presets 
      ? analysis.suggestedBackgrounds.filter(bg => presets.includes(bg.id))
      : analysis.suggestedBackgrounds;

    // Step 1: Remove background
    const removeBgResult = await callAPI('/api/bria/remove-bg', {
      image: imageUrl,
    });

    if (!removeBgResult.success) {
      throw new Error('Background removal failed');
    }

    const productCutout = removeBgResult.resultUrl;

    // Step 2: Generate backgrounds in parallel
    const backgroundPromises = selectedBackgrounds.map(async (bg) => {
      try {
        // Generate background
        const bgResult = await callAPI('/api/fibo/generate', {
          prompt: bg.prompt,
          aspectRatio: '1:1',
        });

        if (!bgResult.success) {
          return { url: '', label: bg.name };
        }

        // Use gen-fill to composite (simplified - in production would need actual compositing)
        const compositeResult = await callAPI('/api/fibo/refine', {
          imageUrl: bgResult.image?.url,
          structuredPrompt: bgResult.structuredPrompt,
          instruction: `Place the product in the center of this ${bg.name} scene, ${bg.lighting}`,
        });

        return {
          url: compositeResult.success ? compositeResult.image?.url : bgResult.image?.url,
          label: bg.name,
        };
      } catch (e) {
        console.error(`[ProductPhotographer] Failed for ${bg.name}:`, e);
        return { url: '', label: bg.name };
      }
    });

    const results = await Promise.all(backgroundPromises);
    const validResults = results.filter(r => r.url);

    if (validResults.length === 0) {
      // Fallback: return the cutout
      return {
        success: true,
        images: [{ url: productCutout, label: 'Product Cutout' }],
      };
    }

    return { success: true, images: validResults };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Product photography failed',
    };
  }
}

// ==================== Cleanup Wizard ====================

export async function analyzeForCleanup(imageDescription: string): Promise<CleanupAnalysis> {
  const llm = getLLMClient();

  if (!llm.isAvailable()) {
    return { detectedIssues: [], removalOrder: [], estimatedSteps: 0 };
  }

  return llm.generateJSON<CleanupAnalysis>(
    `You are an expert photo editor. Identify elements that could be cleaned up in images.`,
    `Based on this image description, suggest what could be cleaned up:

"${imageDescription}"

Return JSON:
{
  "detectedIssues": [
    {
      "id": "issue-1",
      "type": "object|artifact|inconsistency",
      "description": "what the issue is",
      "severity": "low|medium|high",
      "suggestedFill": "what should replace it"
    }
  ],
  "removalOrder": ["issue-1", "issue-2"],
  "estimatedSteps": 3
}`
  );
}

export async function executeCleanupWizard(
  imageUrl: string,
  maskDataUrl?: string,
  fillPrompt?: string
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  try {
    if (maskDataUrl) {
      // User provided a mask - use erase or gen-fill
      if (fillPrompt) {
        const result = await callAPI('/api/bria/gen-fill', {
          image: imageUrl,
          mask: maskDataUrl,
          prompt: fillPrompt,
        });
        return { success: result.success, imageUrl: result.resultUrl };
      } else {
        const result = await callAPI('/api/bria/erase', {
          image: imageUrl,
          mask: maskDataUrl,
        });
        return { success: result.success, imageUrl: result.resultUrl };
      }
    }

    // No mask - just enhance the image
    const result = await callAPI('/api/bria/enhance', {
      image: imageUrl,
    });
    return { success: result.success, imageUrl: result.resultUrl };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Cleanup failed',
    };
  }
}

// ==================== Mood Transformer ====================

export async function analyzeMoodTransform(
  currentMood: string,
  targetMood: string
): Promise<MoodTransformation> {
  const llm = getLLMClient();

  if (!llm.isAvailable()) {
    return createFallbackMoodTransform(targetMood);
  }

  return llm.generateJSON<MoodTransformation>(
    `You are an expert colorist and cinematographer. Translate mood descriptions into technical image adjustments.`,
    `Transform the mood from "${currentMood}" to "${targetMood}".

Return JSON with technical specifications:
{
  "originalMood": "${currentMood}",
  "targetMood": "${targetMood}",
  "technicalSpecs": {
    "lighting": "describe lighting changes needed",
    "colorGrade": "describe color grading (warm/cool, tint, etc)",
    "atmosphere": "fog, haze, clarity, etc",
    "contrast": "high/medium/low",
    "saturation": "saturated/desaturated/specific adjustments"
  },
  "refinementInstructions": [
    "First refinement instruction",
    "Second refinement instruction",
    "Third refinement instruction"
  ],
  "suggestedAspectRatio": "2.35:1 for cinematic, 1:1 for intimate, etc or null"
}`
  );
}

function createFallbackMoodTransform(targetMood: string): MoodTransformation {
  const moodMap: Record<string, Partial<MoodTransformation['technicalSpecs']>> = {
    'cinematic': { lighting: 'dramatic', colorGrade: 'teal and orange', contrast: 'high' },
    'noir': { lighting: 'high contrast', colorGrade: 'desaturated with cool shadows', contrast: 'high' },
    'romantic': { lighting: 'soft golden', colorGrade: 'warm tones', contrast: 'low' },
    'mysterious': { lighting: 'low key', colorGrade: 'cool with dark shadows', atmosphere: 'foggy' },
    'vibrant': { colorGrade: 'saturated colors', contrast: 'medium', saturation: 'high' },
  };

  const specs = moodMap[targetMood.toLowerCase()] || {};

  return {
    originalMood: 'neutral',
    targetMood,
    technicalSpecs: {
      lighting: specs.lighting || 'adjust to match mood',
      colorGrade: specs.colorGrade || 'adjust colors',
      atmosphere: specs.atmosphere || 'clear',
      contrast: specs.contrast || 'medium',
      saturation: specs.saturation || 'normal',
    },
    refinementInstructions: [
      `Transform to ${targetMood} mood with appropriate lighting`,
      `Apply ${specs.colorGrade || targetMood} color grading`,
    ],
  };
}

export async function executeMoodTransformer(
  imageUrl: string,
  targetMood: string,
  structuredPrompt?: unknown
): Promise<{ success: boolean; imageUrl?: string; error?: string }> {
  try {
    // Step 1: Analyze mood transformation
    const transform = await analyzeMoodTransform('current', targetMood);

    // Step 2: Get structured prompt if not provided
    let currentPrompt = structuredPrompt;
    if (!currentPrompt) {
      const inspireResult = await callAPI('/api/fibo/inspire', {
        imageUrl,
      });
      currentPrompt = inspireResult.structuredPrompt;
    }

    // Step 3: Apply refinements
    let currentImage = imageUrl;

    for (const instruction of transform.refinementInstructions.slice(0, 3)) {
      try {
        const refineResult = await callAPI('/api/fibo/refine', {
          imageUrl: currentImage,
          structuredPrompt: currentPrompt,
          instruction,
        });

        if (refineResult.success && refineResult.image?.url) {
          currentImage = refineResult.image.url;
          currentPrompt = refineResult.structuredPrompt;
        }
      } catch (e) {
        console.warn('[MoodTransformer] Refinement failed:', e);
      }
    }

    return { success: true, imageUrl: currentImage };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Mood transformation failed',
    };
  }
}

// ==================== Variations Generator ====================

export async function planVariations(
  sceneDescription: string,
  category: string
): Promise<VariationPlan> {
  const llm = getLLMClient();

  if (!llm.isAvailable()) {
    return createFallbackVariationPlan(category);
  }

  return llm.generateJSON<VariationPlan>(
    `You are an expert photographer. Create diverse but coherent variations of scenes.`,
    `Create 6 variations for this scene: "${sceneDescription}"
Category: ${category}

Return JSON:
{
  "sceneType": "landscape|portrait|product|urban|etc",
  "preserveElements": ["list", "of", "elements", "to", "keep"],
  "variations": [
    {
      "id": "var-1",
      "name": "Variation Name",
      "description": "Brief description",
      "refinementPrompt": "Full instruction for FIBO refine API",
      "changes": {
        "lighting": "description or null",
        "colorScheme": "description or null",
        "atmosphere": "description or null",
        "timeOfDay": "description or null",
        "weather": "description or null"
      }
    }
  ]
}`
  );
}

function createFallbackVariationPlan(category: string): VariationPlan {
  const categoryVariations: Record<string, VariationPlan['variations']> = {
    time: [
      { id: '1', name: 'Sunrise', description: 'Early morning golden light', refinementPrompt: 'Transform to sunrise, golden morning light, mist, warm colors', changes: { timeOfDay: 'sunrise', lighting: 'golden' } },
      { id: '2', name: 'Midday', description: 'Bright daylight', refinementPrompt: 'Bright midday sun, clear sky, sharp shadows', changes: { timeOfDay: 'noon', lighting: 'bright' } },
      { id: '3', name: 'Golden Hour', description: 'Warm evening light', refinementPrompt: 'Golden hour sunset, warm orange light, long shadows', changes: { timeOfDay: 'golden hour', lighting: 'warm' } },
      { id: '4', name: 'Blue Hour', description: 'Twilight ambiance', refinementPrompt: 'Blue hour twilight, cool blue tones, city lights starting', changes: { timeOfDay: 'blue hour', lighting: 'cool blue' } },
      { id: '5', name: 'Night', description: 'Nighttime scene', refinementPrompt: 'Night scene with moonlight, stars, artificial lights', changes: { timeOfDay: 'night', lighting: 'moonlight' } },
      { id: '6', name: 'Overcast', description: 'Cloudy diffused light', refinementPrompt: 'Overcast sky, soft diffused lighting, no harsh shadows', changes: { weather: 'overcast', lighting: 'diffused' } },
    ],
    weather: [
      { id: '1', name: 'Sunny', description: 'Clear and bright', refinementPrompt: 'Clear sunny day, blue sky, bright lighting', changes: { weather: 'clear' } },
      { id: '2', name: 'Cloudy', description: 'Overcast atmosphere', refinementPrompt: 'Overcast cloudy sky, soft even lighting', changes: { weather: 'cloudy' } },
      { id: '3', name: 'Rainy', description: 'Rain and wet surfaces', refinementPrompt: 'Rainy weather, wet reflective surfaces, rain drops', changes: { weather: 'rainy', atmosphere: 'wet' } },
      { id: '4', name: 'Foggy', description: 'Misty atmosphere', refinementPrompt: 'Dense fog, mysterious atmosphere, reduced visibility', changes: { weather: 'foggy', atmosphere: 'misty' } },
      { id: '5', name: 'Stormy', description: 'Dramatic storm', refinementPrompt: 'Stormy sky, dramatic clouds, moody lighting', changes: { weather: 'stormy', atmosphere: 'dramatic' } },
      { id: '6', name: 'Snowy', description: 'Winter snow', refinementPrompt: 'Snow falling, winter scene, cold blue tones', changes: { weather: 'snowy', colorScheme: 'cool' } },
    ],
    styles: [
      { id: '1', name: 'Cinematic', description: 'Movie-like quality', refinementPrompt: 'Cinematic film look, 2.35:1 framing feel, dramatic lighting, color graded', changes: { atmosphere: 'cinematic' } },
      { id: '2', name: 'Vintage', description: 'Retro film look', refinementPrompt: 'Vintage film photography, faded colors, light leaks, film grain', changes: { colorScheme: 'vintage' } },
      { id: '3', name: 'Noir', description: 'Black and white drama', refinementPrompt: 'Film noir style, high contrast black and white, dramatic shadows', changes: { colorScheme: 'noir', lighting: 'dramatic' } },
      { id: '4', name: 'Dreamy', description: 'Soft ethereal', refinementPrompt: 'Dreamy ethereal atmosphere, soft focus, pastel colors, glowing', changes: { atmosphere: 'dreamy', colorScheme: 'pastel' } },
      { id: '5', name: 'HDR', description: 'High dynamic range', refinementPrompt: 'HDR style, enhanced details in shadows and highlights, vibrant', changes: { colorScheme: 'vibrant' } },
      { id: '6', name: 'Minimalist', description: 'Clean and simple', refinementPrompt: 'Minimalist style, clean composition, reduced distractions, simple', changes: { atmosphere: 'minimal' } },
    ],
    seasons: [
      { id: '1', name: 'Spring', description: 'Fresh blooming', refinementPrompt: 'Spring season, cherry blossoms, fresh green, soft light', changes: { atmosphere: 'spring', colorScheme: 'fresh greens' } },
      { id: '2', name: 'Summer', description: 'Warm and vibrant', refinementPrompt: 'Summer vibes, bright sun, lush greenery, warm tones', changes: { atmosphere: 'summer', lighting: 'bright warm' } },
      { id: '3', name: 'Autumn', description: 'Fall colors', refinementPrompt: 'Autumn fall colors, orange red yellow leaves, warm light', changes: { atmosphere: 'autumn', colorScheme: 'fall colors' } },
      { id: '4', name: 'Winter', description: 'Cold and snowy', refinementPrompt: 'Winter scene, snow covered, bare trees, cool blue tones', changes: { atmosphere: 'winter', colorScheme: 'cool blue' } },
      { id: '5', name: 'Early Morning', description: 'Dewy fresh', refinementPrompt: 'Early morning dew, mist, fresh awakening, soft golden light', changes: { timeOfDay: 'dawn', atmosphere: 'misty' } },
      { id: '6', name: 'Dusk', description: 'Evening calm', refinementPrompt: 'Dusk settling in, warm fading light, peaceful evening', changes: { timeOfDay: 'dusk', atmosphere: 'peaceful' } },
    ],
    smart: [
      { id: '1', name: 'Dramatic', description: 'High impact', refinementPrompt: 'Dramatic version with high contrast, bold lighting, intense atmosphere', changes: { lighting: 'dramatic', atmosphere: 'intense' } },
      { id: '2', name: 'Peaceful', description: 'Calm serene', refinementPrompt: 'Peaceful serene version, soft light, calm atmosphere, muted colors', changes: { atmosphere: 'peaceful', colorScheme: 'muted' } },
      { id: '3', name: 'Energetic', description: 'Dynamic vibrant', refinementPrompt: 'Energetic dynamic version, vibrant colors, dynamic lighting', changes: { atmosphere: 'energetic', colorScheme: 'vibrant' } },
      { id: '4', name: 'Mysterious', description: 'Enigmatic mood', refinementPrompt: 'Mysterious moody version, shadows, fog, enigmatic atmosphere', changes: { atmosphere: 'mysterious', lighting: 'low key' } },
      { id: '5', name: 'Romantic', description: 'Warm intimate', refinementPrompt: 'Romantic warm version, soft golden light, intimate atmosphere', changes: { atmosphere: 'romantic', lighting: 'warm soft' } },
      { id: '6', name: 'Epic', description: 'Grand scale', refinementPrompt: 'Epic grand scale version, dramatic sky, sense of awe, powerful', changes: { atmosphere: 'epic', lighting: 'dramatic' } },
    ],
  };

  return {
    sceneType: 'general',
    preserveElements: ['main subject', 'composition'],
    variations: categoryVariations[category] || categoryVariations.smart,
  };
}

export async function executeVariationsGenerator(
  imageUrl: string,
  category: string = 'smart',
  count: number = 6,
  structuredPrompt?: unknown
): Promise<{ success: boolean; images?: { url: string; label: string; description: string }[]; error?: string }> {
  try {
    // Step 1: Plan variations
    const plan = await planVariations('scene from image', category);

    // Step 2: Get structured prompt if not provided
    let currentPrompt = structuredPrompt;
    if (!currentPrompt) {
      try {
        const inspireResult = await callAPI('/api/fibo/inspire', {
          imageUrl,
        });
        currentPrompt = inspireResult.structuredPrompt;
      } catch {
        // Continue without structured prompt
      }
    }

    // Step 3: Generate variations in parallel (limit to count)
    const selectedVariations = plan.variations.slice(0, count);
    
    const variationPromises = selectedVariations.map(async (variation) => {
      try {
        const refineResult = await callAPI('/api/fibo/refine', {
          imageUrl,
          structuredPrompt: currentPrompt,
          instruction: variation.refinementPrompt,
        });

        return {
          url: refineResult.success ? refineResult.image?.url : '',
          label: variation.name,
          description: variation.description,
        };
      } catch (e) {
        console.error(`[Variations] Failed for ${variation.name}:`, e);
        return { url: '', label: variation.name, description: variation.description };
      }
    });

    const results = await Promise.all(variationPromises);
    const validResults = results.filter(r => r.url);

    if (validResults.length === 0) {
      throw new Error('All variation generations failed');
    }

    return { success: true, images: validResults };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Variations generation failed',
    };
  }
}






