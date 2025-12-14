import { withBriaClient, successResponse } from '@/lib/api/middleware';

export const POST = withBriaClient({
  operationName: 'Enhance image',
  requiredFields: ['image'],
  base64Fields: ['image'],
}, async ({ client, body }) => {
  const result = await client.enhance(body.image as string);
  return successResponse({ resultUrl: result.result_url, seed: result.seed });
});
