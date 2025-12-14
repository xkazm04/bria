/**
 * Training API Routes
 * 
 * Manages training projects and initiates training workflows
 */

import { NextRequest, NextResponse } from 'next/server';

const BRIA_API_BASE = 'https://engine.prod.bria-api.com/v1';

// ==================== GET: List Projects ====================

export async function GET(request: NextRequest) {
  const apiToken = process.env.BRIA_API_TOKEN;

  if (!apiToken) {
    return NextResponse.json(
      { error: 'BRIA_API_TOKEN not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${BRIA_API_BASE}/tailored-gen/projects`, {
      headers: {
        'api_token': apiToken,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Training] API Error:', response.status, errorText);
      return NextResponse.json(
        { error: `Failed to fetch projects: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({ projects: data.projects || data });
  } catch (error) {
    console.error('[Training] Error fetching projects:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}

// ==================== POST: Start Training ====================

export async function POST(request: NextRequest) {
  const apiToken = process.env.BRIA_API_TOKEN;

  if (!apiToken) {
    return NextResponse.json(
      { error: 'BRIA_API_TOKEN not configured' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const {
      projectName,
      datasetName,
      ipType,
      imageUrls,
      trainingVersion = 'light',
    } = body;

    // Validate required fields
    if (!projectName || !imageUrls || imageUrls.length < 5) {
      return NextResponse.json(
        { error: 'Project name and at least 5 images are required' },
        { status: 400 }
      );
    }

    // Step 1: Create project
    console.log('[Training] Creating project:', projectName);
    const projectResponse = await fetch(`${BRIA_API_BASE}/tailored-gen/projects`, {
      method: 'POST',
      headers: {
        'api_token': apiToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: projectName,
        ip_type: ipType || 'defined_character',
      }),
    });

    if (!projectResponse.ok) {
      const errorText = await projectResponse.text();
      console.error('[Training] Project creation failed:', errorText);
      return NextResponse.json(
        { error: 'Failed to create project' },
        { status: projectResponse.status }
      );
    }

    const project = await projectResponse.json();
    console.log('[Training] Project created:', project.id);

    // Step 2: Create dataset
    const datasetResponse = await fetch(`${BRIA_API_BASE}/tailored-gen/datasets`, {
      method: 'POST',
      headers: {
        'api_token': apiToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        project_id: project.id,
        name: datasetName || `${projectName}-dataset`,
      }),
    });

    if (!datasetResponse.ok) {
      const errorText = await datasetResponse.text();
      console.error('[Training] Dataset creation failed:', errorText);
      return NextResponse.json(
        { error: 'Failed to create dataset' },
        { status: datasetResponse.status }
      );
    }

    const dataset = await datasetResponse.json();
    console.log('[Training] Dataset created:', dataset.id);

    // Step 3: Generate caption prefix (optional but recommended)
    const sampleImages = imageUrls.slice(0, 6);
    let captionPrefix = '';
    
    try {
      const prefixResponse = await fetch(`${BRIA_API_BASE}/tailored-gen/generate_prefix`, {
        method: 'POST',
        headers: {
          'api_token': apiToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dataset_id: dataset.id,
          sample_images: sampleImages,
        }),
      });

      if (prefixResponse.ok) {
        const prefixData = await prefixResponse.json();
        captionPrefix = prefixData.caption_prefix || '';
        console.log('[Training] Caption prefix generated:', captionPrefix);
      }
    } catch (prefixError) {
      console.warn('[Training] Caption prefix generation failed, continuing without:', prefixError);
    }

    // Step 4: Upload images
    console.log('[Training] Uploading', imageUrls.length, 'images');
    for (const imageUrl of imageUrls) {
      try {
        await fetch(`${BRIA_API_BASE}/tailored-gen/datasets/${dataset.id}/images`, {
          method: 'POST',
          headers: {
            'api_token': apiToken,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            image_url: imageUrl,
          }),
        });
      } catch (uploadError) {
        console.error('[Training] Failed to upload image:', imageUrl, uploadError);
      }
    }

    // Step 5: Mark dataset as completed
    await fetch(`${BRIA_API_BASE}/tailored-gen/datasets/${dataset.id}`, {
      method: 'PATCH',
      headers: {
        'api_token': apiToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: 'completed',
        caption_prefix: captionPrefix,
      }),
    });

    // Step 6: Create model
    const modelResponse = await fetch(`${BRIA_API_BASE}/tailored-gen/models`, {
      method: 'POST',
      headers: {
        'api_token': apiToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        dataset_id: dataset.id,
        name: `${projectName}-model`,
        training_version: trainingVersion,
      }),
    });

    if (!modelResponse.ok) {
      const errorText = await modelResponse.text();
      console.error('[Training] Model creation failed:', errorText);
      return NextResponse.json(
        { error: 'Failed to create model' },
        { status: modelResponse.status }
      );
    }

    const model = await modelResponse.json();
    console.log('[Training] Model created:', model.id);

    // Step 7: Start training
    const startResponse = await fetch(`${BRIA_API_BASE}/tailored-gen/models/${model.id}/start_training`, {
      method: 'POST',
      headers: {
        'api_token': apiToken,
        'Content-Type': 'application/json',
      },
    });

    if (!startResponse.ok) {
      const errorText = await startResponse.text();
      console.error('[Training] Training start failed:', errorText);
      return NextResponse.json(
        { error: 'Failed to start training' },
        { status: startResponse.status }
      );
    }

    console.log('[Training] Training started for model:', model.id);

    return NextResponse.json({
      success: true,
      projectId: project.id,
      datasetId: dataset.id,
      modelId: model.id,
      status: 'training_started',
    });
  } catch (error) {
    console.error('[Training] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Training failed' },
      { status: 500 }
    );
  }
}







