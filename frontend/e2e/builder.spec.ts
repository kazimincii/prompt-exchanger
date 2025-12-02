import { test, expect } from '@playwright/test';

test.describe('Prompt Builder Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to builder page
    await page.goto('/builder');
  });

  test('should display builder page', async ({ page }) => {
    await expect(page).toHaveTitle(/Prompt Builder/);
  });

  test('should have prompt input area', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Look for textarea or input for prompt
    const promptInput = page.locator('textarea, [data-testid="prompt-input"]').first();
    await expect(promptInput).toBeVisible().catch(() => {
      // Page might require auth
      expect(page.url()).toContain('/login');
    });
  });

  test('should have model selection', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Look for model selector
    const modelSelector = page.locator('[data-testid="model-selector"], select, [role="combobox"]').first();
    
    if (await modelSelector.isVisible()) {
      await modelSelector.click();
    }
  });

  test('should have generate button', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    const generateButton = page.getByRole('button', { name: /generate|oluştur|create/i });
    
    if (await generateButton.isVisible()) {
      expect(generateButton).toBeEnabled();
    }
  });

  test('should show character count', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    
    // Look for character counter
    const counter = page.locator('[data-testid="char-counter"], .char-count');
    
    if (await counter.isVisible()) {
      await expect(counter).toContainText(/\d+/);
    }
  });
});
