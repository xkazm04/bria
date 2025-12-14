/**
 * Mood Transformer API Route
 * 
 * Transforms image mood based on natural language description
 */

import { NextRequest, NextResponse } from 'next/server';
import { executeMoodTransformer } from '@/lib/ai/orchestrator';

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, targetMood, structuredPrompt } = await request.json();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    if (!targetMood) {
      return NextResponse.json(
        { error: 'Target mood is required' },
        { status: 400 }
      );
    }

    console.log('[AI] Mood Transformer:', targetMood);

    const result = await executeMoodTransformer(imageUrl, targetMood, structuredPrompt);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Mood transformation failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      images: [{ url: result.imageUrl, label: targetMood }],
    });
  } catch (error) {
    console.error('[AI] Mood Transformer error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Mood transformation failed' },
      { status: 500 }
    );
  }
}






