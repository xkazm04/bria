/**
 * Variations Generator API Route
 * 
 * Generates multiple variations of an image
 */

import { NextRequest, NextResponse } from 'next/server';
import { executeVariationsGenerator } from '@/lib/ai/orchestrator';

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, category = 'smart', count = 6, structuredPrompt } = await request.json();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    console.log('[AI] Variations Generator:', category, 'x', count);

    const result = await executeVariationsGenerator(
      imageUrl,
      category,
      Math.min(count, 6), // Limit to 6
      structuredPrompt
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Variations generation failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      images: result.images,
    });
  } catch (error) {
    console.error('[AI] Variations Generator error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Variations generation failed' },
      { status: 500 }
    );
  }
}






