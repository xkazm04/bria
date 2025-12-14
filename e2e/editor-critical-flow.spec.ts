import { test, expect } from '@playwright/test';

const IMG_1PX =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAOq3qX0AAAAASUVORK5CYII=';

function mockStructuredPrompt(short: string) {
  return {
    short_description: short,
    objects: [{ relationship: 'subject', description: 'subject' }],
    background_setting: 'studio',
    photographic_characteristics: {
      camera_angle: 'eye-level',
      lens_focal_length: '50mm',
      depth_of_field: 'moderate',
      focus: 'sharp',
    },
    lighting: {
      conditions: 'studio',
      direction: 'front',
      shadows: 'soft',
    },
    aesthetics: {
      composition: 'center',
      color_scheme: 'neutral',
      mood_atmosphere: 'clean',
    },
    style_medium: 'photo',
    context: 'e2e',
    artistic_style: 'realistic',
    text_render: [],
  };
}

test('generate → artifact → drag/drop → refine', async ({ page }) => {
  // Mock generate
  await page.route('**/api/fibo/generate', async (route) => {
    const body = (await route.request().postDataJSON()) as any;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        image: { url: IMG_1PX, width: 1, height: 1 },
        structuredPrompt: mockStructuredPrompt(body?.prompt || 'test'),
      }),
    });
  });

  // Mock refine
  await page.route('**/api/fibo/refine', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        success: true,
        image: { url: IMG_1PX + '#refined', width: 1, height: 1 },
        structuredPrompt: mockStructuredPrompt('refined'),
      }),
    });
  });

  await page.goto('/editor/light');

  // Generate from AI tab
  await page.getByTestId('sidebar-tab-assistant').click();
  await page.getByPlaceholder('Describe your image...').fill('a test image');
  await page.getByRole('button', { name: 'Generate' }).click();

  // Artifact should show up
  const artifactTile = page.locator('[data-testid^="artifact-drag-"]').first();
  await expect(artifactTile).toBeVisible();

  // Drag artifact to Canvas B drop area
  await expect(page.getByTestId('canvas-drop-area-B')).toBeVisible();
  await artifactTile.dragTo(page.getByTestId('canvas-drop-area-B'));

  const countAfterDrop = await page.locator('[data-testid^="artifact-drag-"]').count();

  // Now select tool (aperture) and apply via the AI tab apply button
  await page.getByTestId('tool-btn-aperture').click();
  await page.getByTestId('sidebar-tab-assistant').click();
  const refineReq = page.waitForRequest('**/api/fibo/refine');
  await page.getByTestId('ai-assistant-apply-btn').click();
  await refineReq;

  // Verify refine request impacted outputs (at least another artifact tile exists)
  const artifactTiles = page.locator('[data-testid^="artifact-drag-"]');
  await expect.poll(async () => artifactTiles.count()).toBeGreaterThan(countAfterDrop);
});

test('API health endpoint responds', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.ok()).toBeTruthy();
  const json = await res.json();
  expect(json.ok).toBeTruthy();
});


