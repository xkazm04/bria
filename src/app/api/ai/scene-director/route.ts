/**
 * Scene Director API Route
 * 
 * Analyzes scene descriptions and generates polished images
 */

import { NextRequest, NextResponse } from 'next/server';
import { executeSceneDirector } from '@/lib/ai/orchestrator';

export async function POST(request: NextRequest) {
  try {
    const { description, aspectRatio } = await request.json();

    if (!description) {
      return NextResponse.json(
        { error: 'Scene description is required' },
        { status: 400 }
      );
    }

    console.log('[AI] Scene Director:', description.substring(0, 50) + '...');

    const result = await executeSceneDirector(description, aspectRatio);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Scene direction failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      images: [{ url: result.imageUrl, label: 'Scene Director Result' }],
    });
  } catch (error) {
    console.error('[AI] Scene Director error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Scene direction failed' },
      { status: 500 }
    );
  }
}






