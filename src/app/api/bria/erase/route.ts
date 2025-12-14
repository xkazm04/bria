import { withBriaClient, successResponse } from '@/lib/api/middleware';

export const POST = withBriaClient({
  operationName: 'Erase object',
  requiredFields: ['image', 'mask'],
  base64Fields: ['image', 'mask'],
}, async ({ client, body }) => {
  const result = await client.erase(body.image as string, body.mask as string);
  return successResponse({ resultUrl: result.result_url, seed: result.seed });
});
