import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1024, height: 768 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 812 },
];

test.describe('Landing Page', () => {
  for (const vp of VIEWPORTS) {
    test(`renders cleanly without horizontal overflow at ${vp.name} (${vp.width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');

      await expect(
        page.getByRole('heading', { name: /less chaos\.\s*more progress\./i }),
      ).toBeVisible();
      await expect(page.getByText(/sample preview/i)).toBeVisible();

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);
    });
  }

  test('supports navigation links, mobile menu, and CTA routing', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const menuButton = page.getByRole('button', {
      name: /toggle navigation menu/i,
    });
    await menuButton.click();
    await expect(
      page.getByRole('navigation', { name: /mobile navigation/i }),
    ).toBeVisible();
    await menuButton.click();

    await page.getByRole('link', { name: /get started free/i }).click();
    await expect(page).toHaveURL(/\/register$/);
  });
});
