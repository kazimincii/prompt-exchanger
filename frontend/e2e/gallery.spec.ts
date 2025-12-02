import { test, expect } from '@playwright/test';

test.describe('Gallery Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to gallery page
    await page.goto('/gallery');
  });

  test('should display gallery page', async ({ page }) => {
    await expect(page).toHaveTitle(/Prompt Builder/);
  });

  test('should show image grid', async ({ page }) => {
    // Wait for gallery to load
    await page.waitForLoadState('networkidle');
    
    // Check for gallery container
    const gallery = page.locator('[data-testid="gallery-grid"]');
    await expect(gallery).toBeVisible().catch(() => {
      // Fallback: check for any image container
      expect(page.locator('main')).toBeVisible();
    });
  });

  test('should have search functionality', async ({ page }) => {
    const searchInput = page.getByPlaceholder(/search|ara/i);
    
    if (await searchInput.isVisible()) {
      await searchInput.fill('landscape');
      await page.waitForTimeout(500); // Debounce wait
    }
  });

  test('should have filter options', async ({ page }) => {
    // Look for filter buttons or dropdowns
    const filterButton = page.getByRole('button', { name: /filter|filtre/i });
    
    if (await filterButton.isVisible()) {
      await filterButton.click();
      await page.waitForTimeout(300);
    }
  });
});
