/**
 * Training Model API Routes
 * 
 * Get status, stop, or delete training models
 */

import { NextRequest, NextResponse } from 'next/server';

const BRIA_API_BASE = 'https://engine.prod.bria-api.com/v1';

// ==================== GET: Model Status ====================

export async function GET(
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
    const response = await fetch(
      `${BRIA_API_BASE}/tailored-gen/models/${modelId}`,
      {
        headers: {
          'api_token': apiToken,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Training] Status check failed:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to get model status' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    return NextResponse.json({
      modelId: data.id,
      status: data.status,
      progress: data.progress,
      generationPrefix: data.generation_prefix,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    console.error('[Training] Error checking status:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to check status' },
      { status: 500 }
    );
  }
}

// ==================== DELETE: Delete Model/Project ====================

export async function DELETE(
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
    const response = await fetch(
      `${BRIA_API_BASE}/tailored-gen/models/${modelId}`,
      {
        method: 'DELETE',
        headers: {
          'api_token': apiToken,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Training] Delete failed:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to delete model' },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Training] Error deleting model:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete model' },
      { status: 500 }
    );
  }
}







