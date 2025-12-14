import { withBriaClient, successResponse, extractBase64 } from '@/lib/api/middleware';

export const POST = withBriaClient({
  operationName: 'Gen fill',
  requiredFields: ['image', 'mask', 'prompt'],
  base64Fields: ['image', 'mask'],
}, async ({ client, body }) => {
  const referenceBase64 = body.referenceImage
    ? extractBase64(body.referenceImage as string)
    : undefined;

  const result = await client.genFill(body.image as string, {
    mask: body.mask as string,
    prompt: body.prompt as string,
    referenceImage: referenceBase64,
    seed: body.seed as number | undefined,
  });

  return successResponse({ resultUrl: result.result_url, seed: result.seed });
});
