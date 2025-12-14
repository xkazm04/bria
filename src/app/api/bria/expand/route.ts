import { withBriaClient, successResponse } from '@/lib/api/middleware';
import type { ExpandOptions } from '@/lib/types';

export const POST = withBriaClient({
  operationName: 'Expand image',
  requiredFields: ['image'],
  base64Fields: ['image'],
}, async ({ client, body }) => {
  const options: ExpandOptions = {
    expand_up: (body.expandUp as number) ?? 0.2,
    expand_down: (body.expandDown as number) ?? 0.2,
    expand_left: (body.expandLeft as number) ?? 0.2,
    expand_right: (body.expandRight as number) ?? 0.2,
  };

  const result = await client.expand(body.image as string, options);
  return successResponse({ resultUrl: result.result_url, seed: result.seed });
});
