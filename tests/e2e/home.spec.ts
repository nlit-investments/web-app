import { test, expect } from '@playwright/test';

test.describe('Home / Landing page', () => {
  test('should render landing page with correct title and hero section', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/No Mind Long-term Investment Tracker/);

    const heading = page.getByRole('heading', { level: 1 }).first();
    await expect(heading).toBeVisible();
    await expect(heading).toContainText(/Long-term investing, without the noise/);
  });

  test('should display primary CTAs and navigate to login on click', async ({
    page,
  }) => {
    await page.goto('/');

    const demoCta = page.getByRole('link', { name: /view demo/i });
    const loginCta = page.getByRole('link', { name: /sign in/i }).first();

    await expect(demoCta).toBeVisible();
    await expect(loginCta).toBeVisible();

    await loginCta.click();
    await page.waitForURL(/\/login/);
    await expect(page.getByRole('heading', { level: 2, name: /welcome back/i })).toBeVisible();
  });

  test('should render feature cards with correct content', async ({ page }) => {
    await page.goto('/');

    const featureTitles = [
      /portfolio planning/i,
      /confidence and control/i,
      /steady growth/i,
      /allocation visibility/i,
      /goal-based tracking/i,
      /simple operational flow/i,
    ];

    for (const title of featureTitles) {
      await expect(page.getByText(title).first()).toBeVisible();
    }
  });

  test('theme toggle should be interactive', async ({ page }) => {
    await page.goto('/');

    const themeToggle = page.getByLabel(/toggle theme/i).first();
    await expect(themeToggle).toBeVisible();
    await themeToggle.click();

    const darkOption = page.getByRole('menuitem', { name: /dark/i });
    await expect(darkOption).toBeVisible();
  });

  test('should render footer with links', async ({ page }) => {
    await page.goto('/');

    const docsLink = page.getByRole('link', { name: /docs/i });
    const githubLink = page.getByRole('link', { name: /github/i });

    await expect(docsLink).toBeVisible();
    await expect(githubLink).toBeVisible();
  });
});

test.describe('API Health endpoint', () => {
  test('GET /api/health returns 200 and healthy payload', async ({
    request,
  }) => {
    const response = await request.get('/api/health');
    expect(response.ok()).toBe(true);

    const data = await response.json();
    expect(data.status).toBe('ok');
    expect(data.services.api).toBe('operational');
    expect(data.services.web).toBe('operational');
    expect(new Date(data.timestamp).toString()).not.toBe('Invalid Date');
  });
});
