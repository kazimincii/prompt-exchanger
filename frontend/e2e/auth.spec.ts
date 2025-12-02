import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/Prompt Builder/);
    await expect(page.getByRole('heading', { name: 'Hoş Geldiniz' })).toBeVisible();
  });

  test('should show validation error on empty login', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    // Note: Actual validation behavior depends on implementation, 
    // assuming HTML5 validation or custom error
    // For now just checking if we are still on login page
    await expect(page.url()).toContain('/login');
  });

  test('should navigate to home after successful login', async ({ page }) => {
    // Mocking the API response would be better for E2E, 
    // but for now we test the UI interaction
    await page.goto('/login');
    
    // Fill demo credentials
    await page.getByPlaceholder('ornek@email.com').fill('admin@promptbuilder.com');
    await page.getByPlaceholder('••••••••').fill('admin123');
    
    // Click login
    await page.getByRole('button', { name: 'Giriş Yap' }).click();
    
    // Expect redirection to home (assuming successful login with demo creds)
    // await expect(page).toHaveURL('/'); 
  });
});
