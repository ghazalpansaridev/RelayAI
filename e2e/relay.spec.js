import { test, expect } from '@playwright/test';

test('RELAY flow reaches threat heading', async ({ page, context }) => {
  await context.grantPermissions(['camera', 'microphone', 'geolocation']);
  await context.setGeolocation({ longitude: 48.858455, latitude: 2.294474 });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.getByRole('button', { name: /continue to relay/i }).click();
  await page.getByRole('button', { name: /start emergency relay/i }).click();
  await expect(page.getByRole('heading', { name: /threat:/i })).toBeVisible({ timeout: 20000 });
});
