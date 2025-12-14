/**
 * API Route for AI-powered image compositing
 * Composites a character into a background with matched lighting and perspective
 */

import { NextRequest, NextResponse } from 'next/server';
import { getBriaClient } from '@/lib/bria/client';
import { getFiboClient } from '@/lib/fibo/client';

interface CompositeRequest {
  characterImage: string;        // Base64 or URL
  backgroundImage: string;       // Base64 or URL
  targetPosition?: {
    x: number;                   // 0-1 normalized position
    y: number;
  };
  scaleRatio?: number;           // How much to scale the character
  matchLighting?: boolean;
  matchPerspective?: boolean;
  lightingDescription?: string;  // From background's structured prompt
  perspectiveDescription?: string;
  characterDescription?: string; // For consistency
}

export async function POST(request: NextRequest) {
  try {
    const body: CompositeRequest = await request.json();

    const {
      characterImage,
      backgroundImage,
      targetPosition = { x: 0.5, y: 0.5 },
      scaleRatio = 0.5,
      matchLighting = true,
      matchPerspective = true,
      lightingDescription,
      perspectiveDescription,
      characterDescription,
    } = body;

    if (!characterImage || !backgroundImage) {
      return NextResponse.json(
        { error: 'Both characterImage and backgroundImage are required' },
        { status: 400 }
      );
    }

    const briaClient = getBriaClient();
    const fiboClient = getFiboClient();

    if (!briaClient.isAvailable()) {
      return NextResponse.json(
        { error: 'Bria API is not configured' },
        { status: 503 }
      );
    }

    // Step 1: Remove background from character
    console.log('[Composite] Step 1: Removing character background...');
    const characterBase64 = characterImage.startsWith('data:')
      ? characterImage.replace(/^data:image\/\w+;base64,/, '')
      : await briaClient.imageUrlToBase64(characterImage);

    const removeBgResult = await briaClient.removeBackground(characterBase64);
    const characterNoBg = removeBgResult.result_url;

    // Step 2: Create a mask at the target position for gen-fill
    // For now, we'll use a simple approach with gen-fill
    console.log('[Composite] Step 2: Preparing composite...');

    // Build the prompt for gen-fill
    const promptParts: string[] = [];

    if (characterDescription) {
      promptParts.push(characterDescription);
    } else {
      promptParts.push('a person or character');
    }

    if (matchLighting && lightingDescription) {
      promptParts.push(`lit with ${lightingDescription}`);
    }

    if (matchPerspective && perspectiveDescription) {
      promptParts.push(`from ${perspectiveDescription} perspective`);
    }

    promptParts.push('naturally integrated into the scene');
    promptParts.push('matching the environment and atmosphere');

    const compositePrompt = promptParts.join(', ');

    // Step 3: Use gen-fill to composite
    // First, we need to create a mask for the target area
    // The mask should be at the position where we want to place the character
    console.log('[Composite] Step 3: Generating composite...');

    // For a more sophisticated approach, we would:
    // 1. Create a canvas with the background
    // 2. Overlay the character at the target position
    // 3. Use gen-fill to blend edges

    // Simplified approach: Use FIBO refine to create a composite scene
    const backgroundBase64 = backgroundImage.startsWith('data:')
      ? backgroundImage.replace(/^data:image\/\w+;base64,/, '')
      : await briaClient.imageUrlToBase64(backgroundImage);

    // Create composite using FIBO with the background as base
    // and instructing it to add the character
    const compositeInstruction = `Add ${compositePrompt}. Position the subject at approximately ${Math.round(targetPosition.x * 100)}% from the left and ${Math.round(targetPosition.y * 100)}% from the top of the image. Scale the subject to occupy about ${Math.round(scaleRatio * 100)}% of the image height. Blend naturally with existing lighting and perspective.`;

    let result;

    // Try to use FIBO for intelligent compositing
    if (fiboClient.isAvailable()) {
      try {
        // Use inspire mode on background to get its structured prompt
        const inspireResult = await fiboClient.inspire(backgroundImage);

        if (inspireResult.structured_prompt) {
          // Modify the prompt to include the character
          const modifiedPrompt = {
            ...inspireResult.structured_prompt,
            short_description: `${inspireResult.structured_prompt.short_description}. ${characterDescription || 'A person'} is positioned in the scene.`,
            objects: [
              ...inspireResult.structured_prompt.objects,
              {
                relationship: 'main subject',
                description: characterDescription || 'a person',
                location: `${targetPosition.x < 0.5 ? 'left' : 'right'} side of the frame`,
                relative_size: scaleRatio > 0.6 ? 'large' : scaleRatio < 0.3 ? 'small' : 'medium',
              },
            ],
          };

          // Generate with the modified prompt
          const generateResult = await fiboClient.generateWithStructuredPrompt(modifiedPrompt, {
            seed: Math.floor(Math.random() * 999999),
          });

          result = {
            success: true,
            compositeUrl: generateResult.image.url,
            method: 'fibo-generate',
            structuredPrompt: modifiedPrompt,
          };
        }
      } catch (fiboError) {
        console.warn('[Composite] FIBO approach failed, falling back to Bria:', fiboError);
      }
    }

    // Fallback: Use Bria's gen-fill or expand with the character overlay
    if (!result) {
      // Simple fallback: return background with instruction for manual composite
      result = {
        success: true,
        compositeUrl: backgroundImage,
        characterUrl: characterNoBg,
        method: 'manual',
        instruction: compositeInstruction,
        note: 'Full AI composite not available. Use the character image with removed background and manually position it.',
      };
    }

    return NextResponse.json(result);

  } catch (error) {
    console.error('[Composite] Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Composite operation failed' },
      { status: 500 }
    );
  }
}
