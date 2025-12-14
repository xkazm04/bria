import { withFiboClient, successResponse } from '@/lib/api/middleware';

export const POST = withFiboClient({
  operationName: 'Get structured prompt',
  requiredFields: ['prompt'],
}, async ({ client, body }) => {
  const result = await client.getStructuredPrompt(body.prompt as string);

  return successResponse({
    structuredPrompt: result.structured_prompt,
  });
});
