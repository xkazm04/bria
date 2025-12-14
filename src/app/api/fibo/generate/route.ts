import { withFiboClient, successResponse } from '@/lib/api/middleware';
import type { AspectRatio } from '@/lib/types';

export const POST = withFiboClient({
  operationName: 'Generate image',
  requiredFields: ['prompt'],
}, async ({ client, body }) => {
  const result = await client.generate(body.prompt as string, {
    seed: body.seed as number | undefined,
    steps: (body.steps as number) || 50,
    aspectRatio: (body.aspectRatio as AspectRatio) || '1:1',
    guidanceScale: (body.guidanceScale as number) || 5,
    negativePrompt: body.negativePrompt as string | undefined,
  });

  return successResponse({
    image: result.image,
    structuredPrompt: result.structured_prompt,
  });
});
