import { test, expect } from '@playwright/test';

test.describe('SMOKE', () => {
  test('Home page opens', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/practicesoftwaretesting\.com/);
  });
});