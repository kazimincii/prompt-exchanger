import { test, expect } from '@playwright/test';

test.describe('Navigation', () => {
  test('should load home page', async ({ page }) => {
    await page.goto('/');
    
    // Check that page loads
    await expect(page).toHaveTitle(/FLUX|Prompt/i);
    
    // Check for main navigation elements
    await expect(page.getByRole('navigation')).toBeVisible();
  });

  test('should navigate to explore page', async ({ page }) => {
    await page.goto('/');
    
    // Click explore link
    const exploreLink = page.getByRole('link', { name: /explore|keşfet/i });
    if (await exploreLink.isVisible()) {
      await exploreLink.click();
      await expect(page).toHaveURL(/explore/);
    }
  });

  test('should navigate to marketplace', async ({ page }) => {
    await page.goto('/');
    
    const marketplaceLink = page.getByRole('link', { name: /marketplace/i });
    if (await marketplaceLink.isVisible()) {
      await marketplaceLink.click();
      await expect(page).toHaveURL(/marketplace/);
    }
  });

  test('should navigate to pricing page', async ({ page }) => {
    await page.goto('/pricing');
    
    // Check pricing page content
    await expect(page.getByText(/pricing|fiyat/i)).toBeVisible();
  });

  test('should navigate to support page', async ({ page }) => {
    await page.goto('/support');
    
    // Check support page content
    await expect(page.getByText(/support|destek/i)).toBeVisible();
  });

  test('should navigate to guide page', async ({ page }) => {
    await page.goto('/guide');
    
    // Check guide page content
    await expect(page.getByText(/guide|kılavuz/i)).toBeVisible();
  });

  test('should display 404 for unknown routes', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    
    // Check for 404 content
    await expect(page.getByText(/404|not found|bulunamadı/i)).toBeVisible();
  });
});

test.describe('Theme Toggle', () => {
  test('should toggle theme', async ({ page }) => {
    await page.goto('/');
    
    // Find theme toggle button
    const themeToggle = page.getByRole('button', { name: /theme|tema/i });
    
    if (await themeToggle.isVisible()) {
      // Get initial theme
      const initialTheme = await page.evaluate(() => 
        document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      );
      
      // Click toggle
      await themeToggle.click();
      
      // Wait for theme change
      await page.waitForTimeout(500);
      
      // Check theme changed
      const newTheme = await page.evaluate(() => 
        document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      );
      
      expect(newTheme).not.toBe(initialTheme);
    }
  });
});

test.describe('Responsive Design', () => {
  test('should show mobile navigation on small screens', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Check for mobile menu button
    const mobileMenuButton = page.getByRole('button', { name: /menu/i });
    await expect(mobileMenuButton).toBeVisible();
  });

  test('should hide mobile navigation on large screens', async ({ page }) => {
    // Set desktop viewport
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    
    // Mobile menu should not be visible
    const mobileMenuButton = page.getByRole('button', { name: /menu/i });
    await expect(mobileMenuButton).not.toBeVisible();
  });
});
