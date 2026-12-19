import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:5174';

const demoUsers = [
  { email: 'admin@mediflow.ai', role: 'admin' },
  { email: 'doctor@mediflow.ai', role: 'doctor' },
  { email: 'patient@mediflow.ai', role: 'patient' },
  { email: 'receptionist@mediflow.ai', role: 'receptionist' },
  { email: 'staff@mediflow.ai', role: 'staff' },
];
const PASSWORD = 'MediflowDemo2026!';

test.describe('E2E login & role-based redirect', () => {
  for (const { email, role } of demoUsers) {
    test(`logs in as ${role} and redirects to /${role}/dashboard`, async ({ page }) => {
      await page.goto(`${BASE}/login`);

      // Wait for form to mount
      await page.waitForSelector('input[type="email"]');

      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', PASSWORD);
      await page.click('button:has-text("Sign in")');

      // Should redirect to role dashboard
      await page.waitForURL(`**/${role}/dashboard`);
      await expect(page).toHaveURL(`${BASE}/${role}/dashboard`);

      // Verify page loaded (has some content)
      await expect(page.locator('body')).not.toBeEmpty();
    });
  }

  test('register page loads and accepts submission', async ({ page }) => {
    await page.goto(`${BASE}/register`);
    await page.waitForSelector('input[name="name"]');
    await expect(page.locator('select')).toHaveCount(0);
    await expect(page.getByText('Patient', { exact: true })).toBeVisible();

    await page.fill('input[name="name"]', 'E2E Test User');
    await page.fill('input[name="email"]', `e2e-${Date.now()}@mediflow.ai`);
    await page.fill('input[name="password"]', 'Test123456');

    await page.click('button:has-text("Create account")');

    // Should redirect to patient dashboard after registration
    await page.waitForURL('**/patient/dashboard');
    await expect(page).toHaveURL(`${BASE}/patient/dashboard`);
  });

  test('login page shows error for wrong credentials', async ({ page }) => {
    await page.goto(`${BASE}/login`);
    await page.waitForSelector('input[type="email"]');

    await page.fill('input[type="email"]', 'nonexistent@mediflow.ai');
    await page.fill('input[type="password"]', 'WrongPassword123!');
    await page.click('button:has-text("Sign in")');

    // Should stay on login page (no redirect)
    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(`${BASE}/login`);
  });
});
