/**
 * Analyze Camera Settings API Route
 *
 * Uses vision AI to analyze an uploaded image and detect camera settings:
 * - Camera angle (eye-level, low-angle, high-angle, birds-eye, worms-eye, dutch-angle)
 * - Focal length estimate (14mm - 200mm)
 * - Depth of field (shallow, moderate, deep)
 * - Lighting condition (natural, studio, golden-hour, dramatic, soft, backlit, rim-light)
 */

import { NextRequest, NextResponse } from 'next/server';

interface CameraAnalysisResult {
  cameraAngle: 'eye-level' | 'low-angle' | 'high-angle' | 'birds-eye' | 'worms-eye' | 'dutch-angle';
  focalLength: number;
  depthOfField: 'shallow' | 'moderate' | 'deep';
  lightingCondition: 'natural' | 'studio' | 'golden-hour' | 'dramatic' | 'soft' | 'backlit' | 'rim-light';
  confidence: number;
  reasoning: {
    angle: string;
    focal: string;
    dof: string;
    lighting: string;
  };
}

const SYSTEM_PROMPT = `You are an expert photographer and cinematographer analyzing images.
Analyze the provided image and determine the following camera settings:

1. Camera Angle: Identify the shooting angle
   - eye-level: Standard viewing height, horizon at center
   - low-angle: Camera below subject looking up, subject appears powerful/imposing
   - high-angle: Camera above subject looking down, subject appears smaller/vulnerable
   - birds-eye: Extreme top-down view, directly overhead
   - worms-eye: Extreme low angle from ground level looking up
   - dutch-angle: Tilted frame creating diagonal lines for tension

2. Focal Length (mm): Estimate the lens focal length used
   - 14-24mm: Ultra-wide, visible distortion at edges, exaggerated perspective
   - 35mm: Wide, natural but expanded field of view
   - 50mm: Standard, most natural to human eye
   - 85mm: Short telephoto, flattering compression, good for portraits
   - 135-200mm: Telephoto, significant compression, distant subjects appear closer

3. Depth of Field: Analyze the focus characteristics
   - shallow: Strong background blur (bokeh), subject isolated
   - moderate: Some background blur but still readable
   - deep: Everything from foreground to background is sharp

4. Lighting Condition: Identify the primary lighting setup
   - natural: Outdoor daylight, even illumination
   - studio: Controlled artificial lighting, even and professional
   - golden-hour: Warm sunset/sunrise light, orange/golden tones
   - dramatic: High contrast, strong shadows, moody
   - soft: Diffused light, minimal shadows, gentle
   - backlit: Light source behind subject, silhouette or rim effect
   - rim-light: Edge lighting creating outline around subject

Respond with ONLY valid JSON in this exact format:
{
  "cameraAngle": "eye-level",
  "focalLength": 50,
  "depthOfField": "moderate",
  "lightingCondition": "natural",
  "confidence": 0.85,
  "reasoning": {
    "angle": "Brief explanation of angle detection",
    "focal": "Brief explanation of focal length estimate",
    "dof": "Brief explanation of depth of field analysis",
    "lighting": "Brief explanation of lighting detection"
  }
}`;

export async function POST(request: NextRequest) {
  try {
    const { imageUrl } = await request.json();

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Vision AI not configured. Please set ANTHROPIC_API_KEY.' },
        { status: 500 }
      );
    }

    console.log('[AI] Analyzing camera settings for image...');

    // Determine if it's a base64 image or URL
    const isBase64 = imageUrl.startsWith('data:');
    let imageContent;

    if (isBase64) {
      // Extract media type and base64 data
      const matches = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!matches) {
        return NextResponse.json(
          { error: 'Invalid base64 image format' },
          { status: 400 }
        );
      }
      imageContent = {
        type: 'image' as const,
        source: {
          type: 'base64' as const,
          media_type: matches[1] as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
          data: matches[2],
        },
      };
    } else {
      imageContent = {
        type: 'image' as const,
        source: {
          type: 'url' as const,
          url: imageUrl,
        },
      };
    }

    // Call Anthropic Vision API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: 'user',
            content: [
              imageContent,
              {
                type: 'text',
                text: 'Analyze this image and determine the camera settings. Return ONLY the JSON response.',
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[AI] Vision API error:', error);
      return NextResponse.json(
        { error: `Vision API error: ${response.status}` },
        { status: 500 }
      );
    }

    const data = await response.json();

    // Extract text content from response
    const textContent = data.content
      ?.filter((block: { type: string }) => block.type === 'text')
      .map((block: { text: string }) => block.text)
      .join('') || '';

    // Parse JSON response
    let jsonStr = textContent.trim();
    // Clean up markdown code blocks if present
    if (jsonStr.startsWith('```json')) {
      jsonStr = jsonStr.slice(7);
    } else if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.slice(3);
    }
    if (jsonStr.endsWith('```')) {
      jsonStr = jsonStr.slice(0, -3);
    }
    jsonStr = jsonStr.trim();

    let analysis: CameraAnalysisResult;
    try {
      analysis = JSON.parse(jsonStr);
    } catch {
      console.error('[AI] Failed to parse camera analysis JSON:', jsonStr);
      return NextResponse.json(
        { error: 'Failed to parse camera analysis response' },
        { status: 500 }
      );
    }

    // Validate and clamp values
    const validAngles = ['eye-level', 'low-angle', 'high-angle', 'birds-eye', 'worms-eye', 'dutch-angle'];
    const validDof = ['shallow', 'moderate', 'deep'];
    const validLighting = ['natural', 'studio', 'golden-hour', 'dramatic', 'soft', 'backlit', 'rim-light'];

    if (!validAngles.includes(analysis.cameraAngle)) {
      analysis.cameraAngle = 'eye-level';
    }
    if (!validDof.includes(analysis.depthOfField)) {
      analysis.depthOfField = 'moderate';
    }
    if (!validLighting.includes(analysis.lightingCondition)) {
      analysis.lightingCondition = 'natural';
    }

    // Clamp focal length to valid range
    analysis.focalLength = Math.max(14, Math.min(200, Math.round(analysis.focalLength)));

    // Clamp confidence to 0-1
    analysis.confidence = Math.max(0, Math.min(1, analysis.confidence));

    console.log('[AI] Camera analysis complete:', {
      angle: analysis.cameraAngle,
      focal: analysis.focalLength,
      dof: analysis.depthOfField,
      lighting: analysis.lightingCondition,
    });

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('[AI] Analyze camera error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to analyze camera settings' },
      { status: 500 }
    );
  }
}
