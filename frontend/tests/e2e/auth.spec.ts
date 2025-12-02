import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/login');
    
    // Check page title
    await expect(page).toHaveTitle(/Login|Giriş/);
    
    // Check form elements
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password|şifre/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /login|giriş/i })).toBeVisible();
  });

  test('should show validation errors for empty form', async ({ page }) => {
    await page.goto('/login');
    
    // Click submit without filling form
    await page.getByRole('button', { name: /login|giriş/i }).click();
    
    // Check for validation messages
    await expect(page.getByText(/required|gerekli/i)).toBeVisible();
  });

  test('should navigate to forgot password', async ({ page }) => {
    await page.goto('/login');
    
    // Click forgot password link
    await page.getByRole('link', { name: /forgot|unuttum/i }).click();
    
    // Should be on forgot password page
    await expect(page).toHaveURL(/forgot-password/);
  });

  test('should redirect unauthenticated users from protected routes', async ({ page }) => {
    await page.goto('/dashboard');
    
    // Should redirect to login
    await expect(page).toHaveURL(/login/);
  });
});

test.describe('Registration', () => {
  test('should display registration form', async ({ page }) => {
    await page.goto('/login');
    
    // Look for register link/tab
    const registerLink = page.getByRole('link', { name: /register|kayıt|sign up/i });
    if (await registerLink.isVisible()) {
      await registerLink.click();
    }
    
    // Check for registration form elements
    await expect(page.getByLabel(/email/i)).toBeVisible();
  });
});
