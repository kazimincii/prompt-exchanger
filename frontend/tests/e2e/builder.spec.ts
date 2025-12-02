import { test, expect } from '@playwright/test';

test.describe('Builder Page', () => {
  test.beforeEach(async ({ page }) => {
    // Builder requires auth, so we might be redirected
    await page.goto('/builder');
  });

  test('should load builder page or redirect to login', async ({ page }) => {
    // Either on builder or redirected to login
    const url = page.url();
    expect(url).toMatch(/builder|login/);
  });
});

test.describe('Builder Functionality (Authenticated)', () => {
  // These tests would require authentication setup
  // Using test.skip for now as they need auth fixtures
  
  test.skip('should display prompt input', async ({ page }) => {
    await page.goto('/builder');
    
    // Check for prompt input
    await expect(page.getByPlaceholder(/prompt/i)).toBeVisible();
  });

  test.skip('should display style options', async ({ page }) => {
    await page.goto('/builder');
    
    // Check for style selection
    await expect(page.getByText(/style|stil/i)).toBeVisible();
  });

  test.skip('should generate prompt preview', async ({ page }) => {
    await page.goto('/builder');
    
    // Enter a prompt
    await page.getByPlaceholder(/prompt/i).fill('A beautiful sunset');
    
    // Check for preview
    await expect(page.getByText(/preview|önizleme/i)).toBeVisible();
  });
});
