import { test, expect } from '@playwright/test';

test('debug page load', async ({ page }) => {
  await page.goto('http://localhost:5174/login');
  await page.waitForTimeout(2000);
  console.log('URL:', page.url());
  console.log('Title:', await page.title());
  const body = await page.locator('body').innerHTML();
  console.log('Body length:', body.length);
  console.log('Body:', body.substring(0, 500));
  const inputs = await page.locator('input').count();
  console.log('Input count:', inputs);
  await page.screenshot({ path: 'debug-login.png', fullPage: true });
});
