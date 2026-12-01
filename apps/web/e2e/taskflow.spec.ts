import { expect, test } from '@playwright/test';

test('user can register, log in, create a task, reload, and log out', async ({
  page,
}) => {
  const uniqueEmail = `e2e-${Date.now()}@taskflow.test`;
  const password = 'e2e-secure-password-1234';

  await page.goto('/register');
  await page.getByLabel(/full name/i).fill('E2E User');
  await page.getByLabel(/^email$/i).fill(uniqueEmail);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole('button', { name: /create account/i }).click();

  await expect(page).toHaveURL(/\/login\?registered=1/);

  await page.getByLabel(/^email$/i).fill(uniqueEmail);
  await page.getByLabel(/^password$/i).fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await page.getByRole('link', { name: /manage tasks/i }).click();
  await expect(page).toHaveURL(/\/tasks/);

  await page.getByRole('button', { name: /new task/i }).click();
  await page.getByLabel(/^title$/i).fill('Playwright E2E Task');
  await page.getByLabel(/due date/i).fill('2026-12-05');
  await page.getByRole('button', { name: /create task/i }).click();

  await expect(page.getByText('Playwright E2E Task')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Playwright E2E Task')).toBeVisible();

  await page.getByRole('button', { name: /sign out/i }).click();
  await expect(page).toHaveURL(/\/login/);
});
