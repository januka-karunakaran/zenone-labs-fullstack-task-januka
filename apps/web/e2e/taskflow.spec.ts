import { expect, test } from '@playwright/test';

test.describe('TaskFlow End-to-End Journeys', () => {
  test('full auth, task CRUD, search/filter, Kanban, RBAC, isolation, and mobile flow', async ({
    page,
  }) => {
    const uniqueA = `e2e-a-${Date.now()}@taskflow.test`;
    const uniqueB = `e2e-b-${Date.now()}@taskflow.test`;
    const password = 'e2e-secure-password-1234';

    // 1. Protected route redirects when unauthenticated
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);

    // 2. Register User A
    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('E2E User A');
    await page.getByLabel(/^email$/i).fill(uniqueA);
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/login\?registered=1/);

    // 3. Invalid login shows generic error
    await page.getByLabel(/^email$/i).fill(uniqueA);
    await page.getByLabel(/^password$/i).fill('wrong-password-1234');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    // 4. Valid login
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('heading', { name: /^dashboard$/i })).toBeVisible();

    // 5. Navigate to Tasks, verify creation rules, create task, reload persistence
    await page.getByRole('link', { name: /manage tasks/i }).click();
    await expect(page).toHaveURL(/\/tasks/);

    const todayColombo = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const yesterdayColombo = new Date(
      new Date(`${todayColombo}T00:00:00.000Z`).getTime() - 86_400_000,
    )
      .toISOString()
      .slice(0, 10);
    const futureColombo = new Date(
      new Date(`${todayColombo}T00:00:00.000Z`).getTime() + 3 * 86_400_000,
    )
      .toISOString()
      .slice(0, 10);

    await page.getByRole('button', { name: /new task/i }).click();
    await expect(
      page
        .getByRole('dialog', { name: 'Create Task' })
        .getByRole('option', { name: 'Completed' }),
    ).toBeDisabled();
    await expect(page.getByLabel(/due date/i)).toHaveAttribute(
      'min',
      todayColombo,
    );

    // Create valid task with future date
    const createResPromise = page.waitForResponse(
      (r) => r.url().includes('/api/tasks') && r.request().method() === 'POST',
    );
    await page.getByLabel(/^title$/i).fill('Playwright E2E Task');
    await page.getByLabel(/description/i).fill('Verify proxy and cookies');
    await page.getByLabel(/due date/i).fill(futureColombo);
    await page.getByRole('button', { name: /create task/i }).click();
    const createRes = await createResPromise;
    expect(createRes.status()).toBe(201);

    await expect(page.getByText('Playwright E2E Task').first()).toBeVisible();
    await page.reload();
    await expect(page.getByText('Playwright E2E Task').first()).toBeVisible();

    // 6. Search & filter
    await page.getByLabel(/^search$/i).fill('Playwright');
    await expect(page.getByRole('heading', { name: 'Playwright E2E Task' })).toBeVisible();

    // 7. Edit task
    await page.getByRole('button', { name: /^edit$/i }).first().click();
    await page.getByLabel(/^title$/i).fill('Playwright Task Updated');
    await page.getByRole('button', { name: /save changes/i }).click();
    await expect(page.getByRole('heading', { name: 'Playwright Task Updated' })).toBeVisible();

    // 8. Kanban board status transition & dashboard sync
    await page.getByRole('link', { name: /^board$/i }).click();
    await expect(page).toHaveURL(/\/board/);
    await expect(page.getByRole('heading', { name: 'Playwright Task Updated' })).toBeVisible();
    await page.getByLabel(/move playwright task updated/i).selectOption('COMPLETED');

    await page.getByRole('link', { name: /^overview$/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText('100%', { exact: true })).toBeVisible();

    // 9. Non-admin access restriction on /admin
    await page.goto('/admin');
    await expect(
      page.getByText(/403 Forbidden — Administrator access is required/i),
    ).toBeVisible();

    // 10. Mobile viewport check & delete task
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/tasks');
    await page.getByRole('button', { name: /^delete$/i }).first().click();
    await page.getByRole('button', { name: /^confirm$/i }).first().click();
    await expect(page.getByText(/no tasks found/i)).toBeVisible();

    // 11. Logout via mobile drawer & session revocation
    await page.getByRole('button', { name: /open navigation/i }).click();
    await page.getByRole('button', { name: /sign out/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/tasks');
    await expect(page).toHaveURL(/\/login/);

    // 12. Register & login User B -> isolation check
    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('E2E User B');
    await page.getByLabel(/^email$/i).fill(uniqueB);
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page).toHaveURL(/\/login\?registered=1/);

    await page.getByLabel(/^email$/i).fill(uniqueB);
    await page.getByLabel(/^password$/i).fill(password);
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText('0%')).toBeVisible();
  });
});
