import { withFiboClient, successResponse } from '@/lib/api/middleware';
import type { AspectRatio } from '@/lib/types';

export const POST = withFiboClient({
  operationName: 'Inspire from image',
  requiredFields: ['imageUrl'],
}, async ({ client, body }) => {
  const result = await client.inspire(body.imageUrl as string, {
    seed: body.seed as number | undefined,
    steps: (body.steps as number) || 50,
    aspectRatio: (body.aspectRatio as AspectRatio) || '1:1',
    guidanceScale: (body.guidanceScale as number) || 5,
  });

  return successResponse({
    image: result.image,
    structuredPrompt: result.structured_prompt,
  });
});
