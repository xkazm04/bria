/**
 * AI Blend Prompt Generator API Route
 *
 * Uses vision AI to analyze source and target images and generate
 * context-aware blend prompts for optimal gen-fill results.
 *
 * Instead of generic prompts like "seamlessly blend the object into the scene",
 * this generates prompts like "blend the person naturally into the forest scene,
 * matching the golden hour lighting and soft shadows".
 */

import { NextRequest, NextResponse } from 'next/server';

export interface BlendPromptResult {
  prompt: string;
  sourceDescription: string;
  targetDescription: string;
  lightingMatch: string;
  confidence: number;
}

const SYSTEM_PROMPT = `You are an expert image compositor and visual effects artist.
Your task is to analyze two images and generate an optimal blend prompt for AI-powered generative fill.

You will receive:
1. A SOURCE image (or object to be inserted)
2. A TARGET image (the scene where the object will be placed)

Analyze both images and generate a detailed, context-aware blend prompt that will help the AI seamlessly integrate the source into the target.

Consider:
- The lighting conditions in both images (direction, color temperature, intensity)
- Shadow characteristics (hard vs soft, direction, color)
- Color palette and atmosphere of the target scene
- Scale and perspective relationships
- Environmental factors (fog, haze, reflections)
- Style consistency (photorealistic, artistic, etc.)

Respond with ONLY valid JSON in this exact format:
{
  "prompt": "A detailed blend instruction that considers lighting, shadows, and atmosphere. E.g., 'Blend the subject naturally into the scene, matching the warm golden hour lighting from the upper left, with soft diffused shadows on the grass. Ensure the subject's colors are slightly warmed to match the ambient orange tones, and add subtle rim lighting on the right edge to match the backlight in the scene.'",
  "sourceDescription": "Brief description of what's in the source image (the object/subject being inserted)",
  "targetDescription": "Brief description of the target scene's environment, lighting, and atmosphere",
  "lightingMatch": "Specific lighting adjustments needed to match source to target",
  "confidence": 0.85
}

The prompt should be specific and actionable, not generic. Reference actual visual elements you observe.`;

function buildImageContent(imageUrl: string) {
  const isBase64 = imageUrl.startsWith('data:');

  if (isBase64) {
    const matches = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!matches) {
      throw new Error('Invalid base64 image format');
    }
    return {
      type: 'image' as const,
      source: {
        type: 'base64' as const,
        media_type: matches[1] as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
        data: matches[2],
      },
    };
  }

  return {
    type: 'image' as const,
    source: {
      type: 'url' as const,
      url: imageUrl,
    },
  };
}

export async function POST(request: NextRequest) {
  try {
    const { sourceImage, targetImage, operationType = 'object_transfer' } = await request.json();

    if (!sourceImage || !targetImage) {
      return NextResponse.json(
        { error: 'Both sourceImage and targetImage are required' },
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

    console.log('[AI] Generating blend prompt for', operationType);

    let sourceImageContent;
    let targetImageContent;

    try {
      sourceImageContent = buildImageContent(sourceImage);
      targetImageContent = buildImageContent(targetImage);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Invalid image format' },
        { status: 400 }
      );
    }

    const userPrompt = operationType === 'blend'
      ? 'Analyze these two images. The first is an overlay image that will be blended into the second (base) image. Generate an optimal blend prompt.'
      : 'Analyze these two images. The first is a source image containing an object to be extracted and placed into the second (target) image. Generate an optimal blend prompt for inserting the source object into the target scene.';

    // Call Anthropic Vision API with both images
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
              {
                type: 'text',
                text: 'SOURCE IMAGE:',
              },
              sourceImageContent,
              {
                type: 'text',
                text: 'TARGET IMAGE:',
              },
              targetImageContent,
              {
                type: 'text',
                text: userPrompt + ' Return ONLY the JSON response.',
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

    let result: BlendPromptResult;
    try {
      result = JSON.parse(jsonStr);
    } catch {
      console.error('[AI] Failed to parse blend prompt JSON:', jsonStr);
      // Return a fallback if parsing fails
      return NextResponse.json({
        success: true,
        result: {
          prompt: 'Seamlessly blend the object into the scene, matching the lighting and shadows',
          sourceDescription: 'Source object',
          targetDescription: 'Target scene',
          lightingMatch: 'Match ambient lighting',
          confidence: 0.5,
        },
        fallback: true,
      });
    }

    // Validate and ensure required fields exist
    if (!result.prompt || typeof result.prompt !== 'string') {
      result.prompt = 'Seamlessly blend the object into the scene, matching the lighting and shadows';
    }
    if (!result.sourceDescription) {
      result.sourceDescription = 'Source object';
    }
    if (!result.targetDescription) {
      result.targetDescription = 'Target scene';
    }
    if (!result.lightingMatch) {
      result.lightingMatch = 'Match ambient lighting';
    }
    result.confidence = Math.max(0, Math.min(1, result.confidence || 0.8));

    console.log('[AI] Blend prompt generated:', {
      promptLength: result.prompt.length,
      confidence: result.confidence,
    });

    return NextResponse.json({
      success: true,
      result,
    });
  } catch (error) {
    console.error('[AI] Blend prompt generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate blend prompt' },
      { status: 500 }
    );
  }
}
