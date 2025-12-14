/**
 * Generate with Trained Model API Route
 * 
 * Generates images using a trained tailored model
 */

import { NextRequest, NextResponse } from 'next/server';

const BRIA_API_BASE = 'https://engine.prod.bria-api.com/v1';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ modelId: string }> }
) {
  const apiToken = process.env.BRIA_API_TOKEN;

  if (!apiToken) {
    return NextResponse.json(
      { error: 'BRIA_API_TOKEN not configured' },
      { status: 500 }
    );
  }

  try {
    const { modelId } = await params;
    const body = await request.json();
    const {
      prompt,
      seed,
      aspectRatio = '1:1',
      includeGenerationPrefix = true,
    } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    console.log('[Training] Generating with model:', modelId);

    const response = await fetch(
      `${BRIA_API_BASE}/text-to-image/tailored/${modelId}`,
      {
        method: 'POST',
        headers: {
          'api_token': apiToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          seed: seed || Math.floor(Math.random() * 999999),
          aspect_ratio: aspectRatio,
          include_generation_prefix: includeGenerationPrefix,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Training] Generation failed:', response.status, errorText);
      return NextResponse.json(
        { error: 'Generation failed' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    return NextResponse.json({
      imageUrl: data.result_url,
      seed: data.seed,
      requestId: data.request_id,
    });
  } catch (error) {
    console.error('[Training] Error generating:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Generation failed' },
      { status: 500 }
    );
  }
}







