import { test, expect } from '@playwright/test';

const demoUsers = [
  { email: 'admin@mediflow.ai', role: 'admin' },
  { email: 'doctor@mediflow.ai', role: 'doctor' },
  { email: 'patient@mediflow.ai', role: 'patient' },
  { email: 'receptionist@mediflow.ai', role: 'receptionist' },
  { email: 'staff@mediflow.ai', role: 'staff' },
];
const PASSWORD = 'MediflowDemo2026!';
const roleRoutes: Record<string, string[]> = {
  admin: [
    '/admin/dashboard', '/admin/doctors', '/admin/patients', '/admin/departments',
    '/admin/appointments', '/admin/billing', '/admin/users', '/admin/settings', '/admin/profile',
  ],
  doctor: [
    '/doctor/dashboard', '/doctor/appointments', '/doctor/patients', '/doctor/medical-records',
    '/doctor/prescriptions', '/doctor/prescriptions/create', '/doctor/profile', '/doctor/schedule',
    '/doctor/messages', '/doctor/analytics',
  ],
  patient: [
    '/patient/dashboard', '/patient/book', '/patient/appointments', '/patient/medical-records',
    '/patient/prescriptions', '/patient/lab-reports', '/patient/profile', '/patient/assistant',
  ],
  receptionist: [
    '/receptionist/dashboard', '/receptionist/appointments', '/receptionist/patients',
    '/receptionist/billing', '/receptionist/assistant',
  ],
  staff: ['/staff/dashboard', '/staff/users', '/staff/departments', '/staff/billing'],
};

test.describe('E2E login & role-based redirect', () => {
  for (const { email, role } of demoUsers) {
    test(`logs in as ${role} and redirects to /${role}/dashboard`, async ({ page }) => {
      await page.goto('/login');


      await page.waitForSelector('input[type="email"]');

      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', PASSWORD);
      await page.click('button:has-text("Sign in")');


      await page.waitForURL(`**/${role}/dashboard`);
      await expect(page).toHaveURL(new RegExp(`/${role}/dashboard$`));


      await expect(page.locator('body')).not.toBeEmpty();
    });

    test(`loads all ${role} pages without API or runtime errors`, async ({ page }) => {
      test.setTimeout(60_000);
      const apiErrors: string[] = [];
      const pageErrors: string[] = [];

      await page.goto('/login');
      await page.waitForSelector('input[type="email"]');
      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', PASSWORD);
      await page.click('button:has-text("Sign in")');
      await page.waitForURL(`**/${role}/dashboard`);

      page.on('response', (response) => {
        if (response.url().includes('/api/v1/') && response.status() >= 400) {
          apiErrors.push(`${response.status()} ${response.request().method()} ${response.url()}`);
        }
      });
      page.on('pageerror', (error) => pageErrors.push(error.message));

      for (const route of roleRoutes[role]) {
        await page.goto(route);
        await expect(page).toHaveURL(new RegExp(`${route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
        await expect(page.locator('main')).toBeVisible();
        await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
      }

      const accountNames: Record<string, string> = {
        admin: 'Admin User',
        doctor: 'Dr. Sharma',
        patient: 'Rahul Patient',
        receptionist: 'Receptionist Desk',
        staff: 'Staff Member',
      };
      await page.getByRole('button', { name: new RegExp(accountNames[role]) }).click();
      const profileLink = page.getByRole('link', { name: 'Profile' });
      if (role === 'admin' || role === 'doctor' || role === 'patient') {
        await expect(profileLink).toHaveAttribute('href', `/${role}/profile`);
      } else {
        await expect(profileLink).toHaveCount(0);
      }

      expect(apiErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }

  test('register page loads and accepts submission', async ({ page }) => {
    let userId: string | undefined;
    let patientId: string | undefined;
    await page.goto('/register');
    await page.waitForSelector('input[name="name"]');
    await expect(page.locator('select')).toHaveCount(2);
    await expect(page.getByText('Patient account', { exact: true })).toBeVisible();

    await page.fill('input[name="name"]', 'E2E Test User');
    await page.fill('input[name="email"]', `e2e-${Date.now()}@mediflow.ai`);
    await page.fill('input[name="password"]', 'Test123456');
    await page.fill('input[name="dateOfBirth"]', '1990-05-10');
    await page.selectOption('select[name="gender"]', 'other');
    await page.selectOption('select[name="bloodGroup"]', 'O+');
    await page.fill('input[name="address"]', '12 Test Street');
    await page.fill('input[name="city"]', 'Test City');
    await page.fill('input[name="state"]', 'Test State');
    await page.fill('input[name="pincode"]', '12345');
    await page.fill('input[name="emergencyContactName"]', 'Test Contact');
    await page.fill('input[name="emergencyContactPhone"]', '5550100100');

    const registrationPromise = page.waitForResponse(
      (response) => response.url().endsWith('/api/v1/auth/register') && response.request().method() === 'POST'
    );
    await page.click('button:has-text("Create account")');
    const registrationResponse = await registrationPromise;
    const registration = await registrationResponse.json();
    expect(registrationResponse.ok()).toBe(true);
    userId = registration.data.user.id;

    try {
      await page.waitForURL('**/patient/dashboard');
      await expect(page).toHaveURL(/\/patient\/dashboard$/);
      const profilesResponse = await page.request.get('http://localhost:5000/api/v1/patients', {
        headers: { Authorization: `Bearer ${registration.data.tokens.accessToken}` },
      });
      const profiles = await profilesResponse.json();
      expect(profilesResponse.ok()).toBe(true);
      expect(profiles.data.items).toHaveLength(1);
      patientId = profiles.data.items[0]._id;
    } finally {
      const adminLogin = await page.request.post('http://localhost:5000/api/v1/auth/login', {
        data: { email: 'admin@mediflow.ai', password: PASSWORD },
      });
      expect(adminLogin.ok()).toBe(true);
      const admin = await adminLogin.json();
      const headers = { Authorization: `Bearer ${admin.data.tokens.accessToken}` };
      if (patientId) {
        const patientDelete = await page.request.delete(`http://localhost:5000/api/v1/patients/${patientId}`, { headers });
        expect(patientDelete.ok()).toBe(true);
      }
      if (userId) {
        const userDelete = await page.request.delete(`http://localhost:5000/api/v1/users/${userId}`, { headers });
        expect(userDelete.ok()).toBe(true);
      }
    }
  });

  test('login page shows error for wrong credentials', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[type="email"]');

    await page.fill('input[type="email"]', 'nonexistent@mediflow.ai');
    await page.fill('input[type="password"]', 'WrongPassword123!');
    await page.click('button:has-text("Sign in")');


    await page.waitForTimeout(1000);
    await expect(page).toHaveURL(/\/login$/);
  });
});
