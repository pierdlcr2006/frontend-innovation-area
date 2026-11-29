import { expect, test } from '@playwright/test';

const sessionId = 'd034961e-b0f7-4d37-aead-f27726ce6ac3';
const notice = {
  id: 'avisos-1', eventType: 'SESSION_SCHEDULED', referenceType: 'MENTOR_SESSION', referenceId: sessionId,
  title: 'Nueva sesión de asesoría', body: 'Sesión programada para 2026-11-28T15:00:00Z (UTC).',
  createdAt: '2026-11-28T10:00:00Z', read: false, archived: false,
};
const session = {
  session: { id: sessionId, projectId: 'p1', status: 'SCHEDULED', modality: 'ONLINE', startsAt: '2026-11-28T15:00:00Z', durationMinutes: 30, agenda: 'Revisar el prototipo', meetingUrl: 'https://example.test/reunion' },
  projectName: 'Sistema de riego',
};

for (const role of ['ADMIN', 'TEACHER', 'STUDENT'] as const) {
  test(`campana y centro de notificaciones para ${role}`, async ({ page }, info) => {
    let read = false;
    let archived = false;
    let enabled = true;
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript((role) => {
      sessionStorage.setItem('cdi-auth-session', JSON.stringify({
        state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'demo', email: 'demo@example.test', fullName: 'Usuario de prueba', roles: [role], userType: role, permissions: ['PROJECT_READ'] } } },
        version: 0,
      }));
    }, role);
    await page.route('**/api/v1/**', (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      if (path.endsWith('/stream')) return route.fulfill({ status: 204 });
      if (path.endsWith('/read') || path.endsWith('/read-all')) read = true;
      if (path.endsWith('/archive')) archived = true;
      if (path.includes('/preferences/') && request.method() !== 'GET') enabled = Boolean(request.postDataJSON().enabled);
      const result = { content: [{ ...notice, read, archived }], totalElements: 1, unreadCount: Number(!read && !archived), page: 0, size: 15, hasNext: false };
      const data = path.endsWith('/notifications/history') ? { ...result, content: archived ? result.content : [] }
        : path.endsWith('/notifications') ? { ...result, content: archived ? [] : result.content }
        : path.endsWith('/preferences') ? [{ eventType: 'SESSION_SCHEDULED', enabled }]
        : path.endsWith('/mentors/me/sessions/page') ? { content: [session], totalPages: 1, totalElements: 1 }
        : path.endsWith(sessionId) ? session
        : [];
      return route.fulfill({ json: { success: true, data } });
    });
    await page.goto('/notifications');
    const list = page.getByTestId('notification-list');
    await expect(list.getByText(/hora de Lima/)).toBeVisible();
    await expect(page.getByRole('switch', { name: /Sesiones de asesoría/ })).toBeChecked();
    await page.getByRole('switch', { name: /Sesiones de asesoría/ }).click();
    await expect.poll(() => enabled).toBe(false);

    const bell = page.getByTestId('notification-bell');
    await bell.click();
    const panel = page.getByRole('dialog', { name: 'Notificaciones recientes' });
    await expect(panel.getByRole('button', { name: notice.title })).toBeVisible();
    await page.screenshot({ path: info.outputPath('campana.png'), animations: 'disabled' });
    await panel.getByRole('button', { name: notice.title }).press('Enter');
    await expect.poll(() => read).toBe(true);
    if (role === 'TEACHER') {
      await expect(page).toHaveURL(new RegExp(`/teacher/sessions\\?sessionId=${sessionId}`));
    } else {
      await expect(page).toHaveURL(new RegExp(`/notifications/sessions/${sessionId}`));
      await expect(page.getByText('Revisar el prototipo')).toBeVisible();
      await expect(page.getByRole('link', { name: 'Abrir enlace de la sesión' })).toBeVisible();
    }
    await page.goto('/notifications');
    await list.getByRole('button', { name: 'Archivar' }).click();
    await expect.poll(() => archived).toBe(true);
    await page.getByRole('tab', { name: 'Historial' }).click();
    await expect(list.getByRole('button', { name: notice.title })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
