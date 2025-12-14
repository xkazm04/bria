/**
 * Product Photographer API Route
 * 
 * Creates professional product shots from a single image
 */

import { NextRequest, NextResponse } from 'next/server';
import { executeProductPhotographer } from '@/lib/ai/orchestrator';

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, presets } = await request.json();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    console.log('[AI] Product Photographer:', imageUrl.substring(0, 50) + '...');

    const result = await executeProductPhotographer(imageUrl, presets);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Product photography failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      images: result.images,
    });
  } catch (error) {
    console.error('[AI] Product Photographer error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Product photography failed' },
      { status: 500 }
    );
  }
}






