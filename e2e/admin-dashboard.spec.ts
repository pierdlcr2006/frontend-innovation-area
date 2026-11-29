import { expect, test } from '@playwright/test';

test('presenta convocatorias activas y enlaza a la revisión de postulaciones', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'admin', email: 'admin@example.test', fullName: 'Admin Prueba', roles: ['ADMIN'], permissions: [] } } },
      version: 0,
    }));
  });
  const calls = [
    { id: 'call-1', editionId: 'edition-1', title: 'Hackatón Tecsup', endDate: '2026-12-02', status: 'OPEN' },
    { id: 'call-2', editionId: 'edition-2', title: 'Innovación aplicada', endDate: '2026-12-05', status: 'OPEN' },
  ];
  const emptyPage = { content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true };
  await page.route('**/api/v1/**', (route) => {
    const url = new URL(route.request().url());
    const data = url.pathname.endsWith('/event-calls')
      ? { ...emptyPage, content: calls, totalElements: calls.length, totalPages: 1 }
      : url.pathname.endsWith('/applications') && url.searchParams.get('size') === '1'
        ? { ...emptyPage, totalElements: url.searchParams.has('callId') ? 18 : 4 }
        : emptyPage;
    return route.fulfill({ json: { success: true, data } });
  });

  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { name: 'Hackatón Tecsup' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toHaveCount(0);
  await expect(page.getByText('18 postulaciones · Cierra el 2 de diciembre')).toBeVisible();
  await expect(page.getByText('4 postulaciones por revisar')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver convocatoria: Innovación aplicada' })).toHaveAttribute('href', '/admin/events/editions/edition-2/calls');
  expect(await page.locator('img[src$="admin-call-cover.jpg"]').evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(info.project.use.viewport!.width);
  await expect.poll(() => page.getByRole('heading', { name: 'Hackatón Tecsup' }).evaluate((heading) => {
    for (let element: Element | null = heading; element; element = element.parentElement) {
      if (getComputedStyle(element).opacity !== '1') return false;
    }
    return true;
  })).toBe(true);
  await page.screenshot({ path: info.outputPath('admin-dashboard.png'), fullPage: true });
  const reviewRequest = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return url.pathname.endsWith('/applications') && url.searchParams.get('status') === 'SUBMITTED';
  });
  await page.getByRole('button', { name: 'Revisar postulaciones' }).click();
  await expect(page).toHaveURL(/\/admin\/postulaciones\?status=SUBMITTED$/);
  await reviewRequest;
  expect(errors).toEqual([]);
});
