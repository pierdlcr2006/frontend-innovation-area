import { expect, test } from '@playwright/test';

test('conecta la asignación de asesor y los documentos del proyecto', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'admin', email: 'admin@example.test', fullName: 'Admin Prueba', roles: ['ADMIN'], permissions: ['USER_READ', 'PROJECT_MEMBER_MANAGE'] } } },
      version: 0,
    }));
  });
  const project = { id: '0cee96fb-cadc-4213-915d-79c9cd3ad87b', name: 'Proyecto de riego', status: 'DRAFT', members: [], stages: [] };
  const teacher = { id: '18ae96fb-cadc-4213-915d-79c9cd3ad87b', fullName: 'Ana Ramos', institutionalEmail: 'ana@example.test' };
  const dataPage = (content: unknown[]) => ({ content, page: 0, size: 8, totalElements: content.length, totalPages: 1, first: true, last: true });
  await page.route('**/api/v1/**', (route) => {
    const url = new URL(route.request().url());
    let data: unknown = [];
    if (url.pathname.endsWith('/projects')) data = dataPage([project]);
    if (url.pathname.endsWith('/mentor/candidates')) {
      expect(url.pathname).toContain(project.id);
      data = [teacher];
    }
    if (url.pathname.endsWith('/mentor')) {
      expect(route.request().method()).toBe('PUT');
      expect(route.request().postDataJSON()).toEqual({ mentorId: teacher.id });
      data = { projectId: project.id, status: 'PENDING' };
    }
    if (url.pathname.endsWith('/documents')) {
      data = [{ id: 'doc-1', fileName: 'guia-equipo.pdf', size: 1234, contentType: 'application/pdf', uploadedAt: '2026-11-28T13:00:00Z', fileUrl: 'https://example.test/guia.pdf', documentType: 'GENERAL' }];
    }
    return route.fulfill({ json: { success: true, data } });
  });

  await page.goto('/admin/projects/assignments');
  await page.getByRole('button', { name: 'Gestionar asignación' }).click();
  await page.getByRole('button', { name: 'Invitar asesor' }).click();
  const dialog = page.getByRole('dialog', { name: 'Invitar asesor' });
  await dialog.getByRole('combobox', { name: 'Docente asesor' }).click();
  await page.getByRole('option', { name: /Ana Ramos/ }).click();
  await page.screenshot({ path: info.outputPath('invitar-asesor.png') });
  await dialog.getByRole('button', { name: 'Enviar invitación' }).click();
  await expect(page.getByText(/Invitación enviada/)).toBeVisible();
  await page.getByRole('button', { name: 'Gestionar asignación' }).click();
  await page.getByRole('tab', { name: 'Recursos' }).click();
  await page.getByRole('button', { name: 'Documentos', exact: true }).click();
  await expect(page).toHaveURL(/projects\/documents$/);
  await expect(page.getByText('guia-equipo.pdf', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
