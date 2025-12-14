/**
 * ControlNet API Route
 * 
 * Generates images with ControlNet spatial conditioning
 */

import { NextRequest, NextResponse } from 'next/server';

const BRIA_API_BASE = 'https://engine.prod.bria-api.com/v1';

type ControlNetMode = 'canny' | 'depth' | 'recoloring' | 'pose' | 'hybrid' | 'background' | 'background_replace';

const CONTROLNET_ENDPOINTS: Record<string, string> = {
  canny: '/text-to-image/base/2.3?guidance_method=controlnet_canny',
  depth: '/text-to-image/base/2.3?guidance_method=controlnet_depth',
  recoloring: '/text-to-image/base/2.3?guidance_method=controlnet_recoloring',
  pose: '/text-to-image/base/2.3?guidance_method=controlnet_pose',
};

export async function POST(request: NextRequest) {
  const briaToken = process.env.BRIA_API_TOKEN;
  const falKey = process.env.FAL_KEY;

  if (!briaToken) {
    return NextResponse.json(
      { error: 'BRIA_API_TOKEN not configured' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { mode, ...options } = body as { mode: ControlNetMode } & Record<string, unknown>;

    let result;

    switch (mode) {
      case 'canny':
      case 'depth':
      case 'recoloring':
      case 'pose':
        result = await generateWithControlNet(briaToken, mode, options);
        break;

      case 'hybrid':
        result = await generateHybrid(briaToken, falKey, options);
        break;

      case 'background':
        result = await generateBackground(briaToken, options);
        break;

      case 'background_replace':
        result = await replaceBackground(briaToken, options);
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid mode' },
          { status: 400 }
        );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('[ControlNet] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Generation failed' },
      { status: 500 }
    );
  }
}

// ==================== ControlNet Generation ====================

async function generateWithControlNet(
  apiToken: string,
  controlType: 'canny' | 'depth' | 'recoloring' | 'pose',
  options: Record<string, unknown>
) {
  const endpoint = CONTROLNET_ENDPOINTS[controlType];
  
  const response = await fetch(`${BRIA_API_BASE}${endpoint}`, {
    method: 'POST',
    headers: {
      'api_token': apiToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt: options.prompt,
      image_url: options.imageUrl,
      control_strength: options.controlStrength || 0.7,
      seed: options.seed || Math.floor(Math.random() * 999999),
      aspect_ratio: options.aspectRatio || '1:1',
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ControlNet generation failed: ${response.status} - ${errorText}`);
  }

  return response.json();
}

// ==================== Hybrid FIBO + ControlNet ====================

async function generateHybrid(
  briaToken: string,
  falKey: string | undefined,
  options: Record<string, unknown>
) {
  if (!falKey) {
    throw new Error('FAL_KEY not configured for hybrid mode');
  }

  // Step 1: Extract structured prompt from reference image
  const extractResponse = await fetch('https://fal.run/bria/fibo/generate/structured_prompt', {
    method: 'POST',
    headers: {
      'Authorization': `Key ${falKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_url: options.referenceImageUrl,
    }),
  });

  let structuredPrompt = null;
  if (extractResponse.ok) {
    const extractData = await extractResponse.json();
    structuredPrompt = extractData.structured_prompt;
  }

  // Step 2: Merge with FIBO settings if provided
  if (options.fiboSettings && structuredPrompt) {
    // Apply lighting, camera, mood presets to structured prompt
    // This is a simplified merge - in production you'd use the presets module
    if ((options.fiboSettings as Record<string, unknown>).lightingPreset) {
      structuredPrompt.lighting = {
        ...structuredPrompt.lighting,
        conditions: 'preset lighting applied',
      };
    }
  }

  // Step 3: Generate with FIBO
  const generateResponse = await fetch('https://fal.run/bria/fibo/generate', {
    method: 'POST',
    headers: {
      'Authorization': `Key ${falKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_url: options.referenceImageUrl,
      prompt: options.prompt || '',
      structured_prompt: structuredPrompt ? JSON.stringify(structuredPrompt) : undefined,
      seed: options.seed || Math.floor(Math.random() * 999999),
      sync_mode: true,
    }),
  });

  if (!generateResponse.ok) {
    const errorText = await generateResponse.text();
    throw new Error(`Hybrid generation failed: ${generateResponse.status} - ${errorText}`);
  }

  return generateResponse.json();
}

// ==================== Background Generation ====================

async function generateBackground(
  apiToken: string,
  options: Record<string, unknown>
) {
  const response = await fetch(`${BRIA_API_BASE}/image/background/generate`, {
    method: 'POST',
    headers: {
      'api_token': apiToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_url: options.foregroundImageUrl,
      prompt: options.backgroundPrompt,
      seed: options.seed,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Background generation failed: ${response.status} - ${errorText}`);
  }

  return response.json();
}

// ==================== Background Replacement ====================

async function replaceBackground(
  apiToken: string,
  options: Record<string, unknown>
) {
  const response = await fetch(`${BRIA_API_BASE}/image/background/replace`, {
    method: 'POST',
    headers: {
      'api_token': apiToken,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      image_url: options.foregroundImageUrl,
      reference_image_url: options.referenceBackgroundUrl,
      seed: options.seed,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Background replacement failed: ${response.status} - ${errorText}`);
  }

  return response.json();
}







