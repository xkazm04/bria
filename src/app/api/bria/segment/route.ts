import { withBriaClient, successResponse } from '@/lib/api/middleware';

export const POST = withBriaClient({
  operationName: 'Segment image',
  requiredFields: ['image'],
  base64Fields: ['image'],
}, async ({ client, body }) => {
  console.log('[API] Requesting mask segmentation from Bria...');
  const result = await client.getMasks(body.image as string);

  // Convert masks to data URLs for client consumption
  const masks = result.masks.map((maskBase64, index) => ({
    id: `mask-${index}`,
    maskDataUrl: maskBase64.startsWith('data:')
      ? maskBase64
      : `data:image/png;base64,${maskBase64}`,
  }));

  console.log(`[API] Segmentation complete: ${masks.length} masks found`);

  return successResponse({ masks, count: masks.length });
});
