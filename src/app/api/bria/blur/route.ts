import { withBriaClient, successResponse } from '@/lib/api/middleware';

export const POST = withBriaClient({
  operationName: 'Blur background',
  requiredFields: ['image'],
  base64Fields: ['image'],
}, async ({ client, body }) => {
  const blurLevel = (body.blurLevel as 'low' | 'medium' | 'high') || 'medium';
  const result = await client.blurBackground(body.image as string, blurLevel);
  return successResponse({ resultUrl: result.result_url, seed: result.seed });
});
