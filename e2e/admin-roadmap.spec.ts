import { expect, test } from '@playwright/test';

test('permite navegar por el cronograma y añadir hitos', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('cdi-ui-storage', JSON.stringify({ state: { completedOnboardingTours: ['admin.roadmap'] }, version: 0 }));
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'admin', email: 'admin@example.test', fullName: 'Admin Prueba', roles: ['ADMIN'], permissions: ['USER_READ', 'PROJECT_MEMBER_MANAGE'] } } },
      version: 0,
    }));
  });
  await page.clock.setFixedTime(new Date('2026-11-28T15:00:00Z'));
  const id = '0cee96fb-cadc-4213-915d-79c9cd3ad87b';
  const project = { id, name: 'Sistema de Riego Inteligente', status: 'DRAFT', innovationLineId: 'SUSTAINABILITY', startDate: '2026-11-16', endDate: '2026-12-31', members: [] };
  const stages = [
    { id: 'stage-1', name: 'Diseño del prototipo', startDate: '2026-11-16', endDate: '2026-11-22', completed: true, orderIndex: 1 },
    { id: 'stage-2', name: 'Calibración de sensores', description: 'Validar la lectura de humedad.', startDate: '2026-11-20', endDate: '2026-11-25', completed: false, orderIndex: 2 },
    { id: 'stage-3', name: 'Pruebas en campo', startDate: '2026-12-02', endDate: '2026-12-18', completed: false, orderIndex: 3 },
  ];
  await page.route('**/api/v1/**', route => {
    const path = new URL(route.request().url()).pathname;
    let data: unknown = [];
    if (path.endsWith('/projects')) data = { content: [project], page: 0, size: 15, totalElements: 1, totalPages: 1, first: true, last: true };
    if (path.endsWith(`/projects/${id}`)) data = { ...project, stages };
    if (path.endsWith(`/projects/${id}/stages`) && route.request().method() === 'POST') {
      const payload = route.request().postDataJSON();
      expect(payload.orderIndex).toBe(4);
      stages.push({ ...payload, id: 'stage-4', completed: false });
      data = { ...project, stages };
    }
    return route.fulfill({ json: { success: true, data } });
  });
  await page.goto('/admin/projects/roadmap');
  const chart = page.getByRole('region', { name: 'Cronograma desplazable' });
  await expect(chart).toBeVisible();
  await expect(page.getByRole('img', { name: 'Sostenibilidad' })).toHaveCSS('mask-image', /sustainability.svg/);
  const cover = page.getByTestId('roadmap-milestone-photo');
  await expect(cover).toHaveAttribute('src', '/roadmap-covers/sustainability.jpg');
  expect(await cover.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalWidth))).toBeGreaterThan(0);
  await expect(page.getByText(/Vencido · 3 días/)).toBeVisible();
  const months = page.getByRole('group', { name: 'Meses del cronograma' });
  await expect(months.getByRole('button', { name: 'noviembre de 2026' })).toBeVisible();
  await expect(months.getByRole('button', { name: 'enero de 2027' })).toBeVisible();
  const width = await chart.evaluate((element) => element.scrollWidth);
  await page.getByRole('button', { name: 'Acercar cronograma' }).click();
  await expect.poll(() => chart.evaluate(element => element.scrollWidth)).toBeGreaterThan(width);
  await months.getByRole('button', { name: 'enero de 2027' }).click();
  await expect.poll(() => chart.evaluate(element => Math.abs(element.scrollWidth - element.clientWidth - element.scrollLeft))).toBeLessThan(2);
  await chart.getByRole('button', { name: 'Pruebas en campo, Pendiente' }).click();
  await expect(page.getByRole('heading', { name: 'Pruebas en campo' })).toBeVisible();
  await page.getByRole('button', { name: 'Cambiar proyecto' }).click();
  await expect(page.getByRole('dialog', { name: 'Seleccionar proyecto' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Añadir hito' }).click();
  const form = page.getByRole('dialog', { name: 'Añadir etapa del proyecto' });
  await expect(form).toBeVisible();
  await form.locator('input').first().fill('Informe final');
  await form.getByRole('button', { name: 'Añadir Etapa' }).click();
  await expect(chart.getByRole('button', { name: 'Informe final, Pendiente' })).toBeVisible();
  await expect.poll(() => chart.evaluate((element) => {
    for (let node: Element | null = element; node; node = node.parentElement) {
      if (getComputedStyle(node).opacity !== '1') return false;
    }
    return true;
  })).toBe(true);
  await page.screenshot({ path: info.outputPath('hoja-de-ruta.png'), fullPage: true });
  expect(errors).toEqual([]);
});
