/**
 * Cleanup Wizard API Route
 * 
 * Cleans up images by removing unwanted elements
 */

import { NextRequest, NextResponse } from 'next/server';
import { executeCleanupWizard } from '@/lib/ai/orchestrator';

export async function POST(request: NextRequest) {
  try {
    const { imageUrl, mask, fillPrompt } = await request.json();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    console.log('[AI] Cleanup Wizard:', imageUrl.substring(0, 50) + '...');

    const result = await executeCleanupWizard(imageUrl, mask, fillPrompt);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Cleanup failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      images: [{ url: result.imageUrl, label: 'Cleaned Image' }],
    });
  } catch (error) {
    console.error('[AI] Cleanup Wizard error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Cleanup failed' },
      { status: 500 }
    );
  }
}






