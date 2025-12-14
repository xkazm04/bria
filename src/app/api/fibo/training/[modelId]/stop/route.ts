/**
 * Stop Training API Route
 * 
 * Stops an in-progress training job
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
    console.log('[Training] Stopping training for model:', modelId);

    const response = await fetch(
      `${BRIA_API_BASE}/tailored-gen/models/${modelId}/stop_training`,
      {
        method: 'POST',
        headers: {
          'api_token': apiToken,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Training] Stop failed:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to stop training' },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, status: 'Stopping' });
  } catch (error) {
    console.error('[Training] Error stopping training:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to stop training' },
      { status: 500 }
    );
  }
}







