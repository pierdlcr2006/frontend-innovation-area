import { expect, test } from '@playwright/test';

test('abre el entregable vinculado al proyecto y dirige al listado real de equipos', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: {
        session: {
          accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer',
          expiresIn: 3600, expiresAt: Date.now() + 3_600_000,
          user: { id: 'student', email: 'student@example.test', fullName: 'Estudiante Prueba', roles: ['STUDENT'], permissions: [] },
        },
      },
      version: 0,
    }));
  });

  const project = { id: 'p1', name: 'Proyecto de riego', status: 'ACTIVE', members: [], stages: [] };
  const content = [
    { id: 'd1', stageName: 'Informe de calibración', status: 'SUBMITTED' },
    { id: 'd2', stageName: 'Otro entregable', status: 'PENDING' },
  ];
  const requested = new Set<string | null>();
  await page.route('**/api/v1/**', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith('/projects/p1/cover')) return route.fulfill({ status: 204 });
    let data: unknown = [];
    if (url.pathname.endsWith('/teams')) {
      expect(url.searchParams.get('memberId')).toBe('student');
      data = { content: [], totalElements: 0, totalPages: 0, page: 0, size: 50 };
    }
    if (url.pathname.endsWith('/projects/p1')) data = project;
    if (url.pathname.endsWith('/projects/p1/deliverables/page')) {
      requested.add(url.searchParams.get('containing'));
      data = { content, totalElements: content.length, totalPages: 1, page: 0, size: 10 };
    }
    return route.fulfill({ json: { success: true, data } });
  });

  const coverResponse = page.waitForResponse((response) => response.url().endsWith('/projects/p1/cover'));
  await page.goto('/projects/p1/deliverables/d1');
  expect((await coverResponse).status()).toBe(204);
  await expect(page.locator('img[src="/admin-call-cover.jpg"]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Informe de calibración' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Otro entregable' })).toHaveCount(0);
  expect(requested.has('d1')).toBe(true);

  await page.goto('/projects/p1/deliverables/missing');
  await expect(page.getByText('Entregable no disponible en este proyecto.')).toBeVisible();

  await page.goto('/team/members');
  await expect(page).toHaveURL(/\/my-teams$/);
  await expect(page.getByText('Aún no perteneces a un equipo')).toBeVisible();
});
