import { expect, test } from '@playwright/test';

test('convierte una postulación aceptada y abre el proyecto', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'admin', email: 'admin@example.test', fullName: 'Admin Prueba', roles: ['ADMIN'], permissions: ['APPLICATION_REVIEW', 'APPLICATION_CONVERT_TO_PROJECT', 'PROJECT_CREATE', 'PROJECT_READ'] } } },
      version: 0,
    }));
  });
  const applicationId = '0cee96fb-cadc-4213-915d-79c9cd3ad87b';
  const projectId = '18ae96fb-cadc-4213-915d-79c9cd3ad87b';
  const project = { id: projectId, name: 'Riego con sensores', status: 'DRAFT', members: [], stages: [] };
  let converted = false;
  let requestCount = 0;
  await page.route('**/api/v1/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    const application = {
      id: applicationId, title: project.name, status: converted ? 'CONVERTED_TO_PROJECT' : 'ACCEPTED',
      originType: 'OPEN_CALL', solution: 'Automatizar el riego.', campusCode: 'LIMA',
      innovationLineCode: 'SUSTAINABILITY', memberCount: 1, documentCount: 0, members: [], documents: [], reviews: [],
    };
    const dataPage = (content: unknown[]) => ({ content, page: 0, size: 10, totalElements: content.length, totalPages: 1, first: true, last: true });
    let data: unknown = dataPage([]);
    if (path.endsWith('/applications')) data = dataPage([application]);
    if (path.endsWith(`/applications/${applicationId}`)) data = application;
    if (path.endsWith(`/applications/${applicationId}/project`)) {
      if (route.request().method() === 'POST') {
        requestCount += 1;
        expect(route.request().postDataJSON()).toMatchObject({ name: project.name, visibility: 'INTERNAL' });
        converted = true;
      }
      data = { projectId };
    }
    if (path.endsWith(`/projects/${projectId}`)) data = project;
    return route.fulfill({ json: { success: true, data } });
  });

  await page.goto('/admin/postulaciones');
  await page.getByRole('button', { name: 'Revisar postulación', exact: true }).click();
  await page.getByRole('button', { name: 'Convertir en proyecto' }).click();
  const form = page.getByRole('dialog', { name: 'Convertir en proyecto' });
  await expect(form.locator('input').first()).toHaveValue(project.name);
  await expect(form).toHaveCSS('opacity', '1');
  await page.screenshot({ path: info.outputPath('convertir-postulacion.png') });
  await form.getByRole('button', { name: 'Crear proyecto' }).click();
  await expect(page).toHaveURL(new RegExp(projectId));
  await expect(page.getByRole('button', { name: 'Gestionar asignaciones' })).toBeVisible();

  await page.goto('/admin/postulaciones');
  await page.getByRole('button', { name: 'Revisar postulación', exact: true }).click();
  await page.getByRole('button', { name: 'Ver proyecto vinculado' }).click();
  await expect(page).toHaveURL(new RegExp(projectId));
  expect(requestCount).toBe(1);
  expect(errors).toEqual([]);
});
