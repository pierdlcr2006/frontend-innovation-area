import { expect, test, type Page } from '@playwright/test';

const ok = (data: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data }) });

const project = { projectId: 'p1', projectName: 'EcoLab Sostenible', status: 'INCUBATION', completedPercentage: 40, totalStages: 5, completedStages: 2, overdueStages: 1, upcomingStages: 1, nextDueDate: '2026-11-05', lastFeedback: 'Buen avance', teamName: 'Los Verdes' };

async function mockTeacher(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 't', refreshToken: 'r', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'u-teacher', email: 'docente@tecsup.edu.pe', fullName: 'Docente Prueba', roles: ['TEACHER'], permissions: [] } } },
      version: 0,
    }));
  });
  const assignments = [
    { id: 'a1', projectId: 'p1', projectName: 'EcoLab Sostenible', mentorId: 'u-teacher', assignedBy: 'adm', status: 'PENDING', assignedAt: '2026-10-20T10:00:00Z' },
  ];
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace(/^.*\/api/, '');
    const method = route.request().method();
    if (path.endsWith('/mentors/me/dashboard')) return route.fulfill(ok({ activeProjects: 1, upcomingDeliveries: [{ projectId: 'p1', projectName: 'EcoLab Sostenible', nextDueDate: '2026-11-05', upcomingStages: 1 }], alerts: [{ projectId: 'p1', projectName: 'EcoLab Sostenible', overdueStages: 1 }], upcomingSessions: null, pendingEvaluations: null, unavailableMetrics: ['pendingEvaluations'] }));
    if (path.endsWith('/mentors/me/projects')) return route.fulfill(ok([project]));
    if (path.endsWith('/mentors/me/assignments')) return route.fulfill(ok(assignments));
    if (method === 'POST' && /\/projects\/p1\/mentor\/(accept|respond)/.test(path)) {
      assignments[0].status = 'ACCEPTED';
      return route.fulfill(ok(assignments[0]));
    }
    if (path.includes('/mentors/me/sessions')) return route.fulfill(ok([]));
    if (path.includes('/notifications')) return route.fulfill(ok({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0, first: true, last: true }));
    return route.fulfill(ok([]));
  });
}

test.describe('perfil docente (API simulada)', () => {
  test.beforeEach(async ({ page }) => mockTeacher(page));

  test('el dashboard muestra métricas y oculta las que el backend no calcula', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/dashboard');
    await expect(page.getByText('Proyectos activos')).toBeVisible();
    await expect(page.getByText('Alertas de seguimiento').first()).toBeVisible();
    await expect(page.getByText('Evaluaciones pendientes')).toHaveCount(0);
    await expect(page.getByText('Sesiones próximas')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('no hay scroll horizontal en las páginas del docente', async ({ page }) => {
    for (const path of ['/dashboard', '/teacher/projects', '/teacher/deliverables', '/teacher/chat', '/teacher/report', '/teacher/assignments', '/teacher/sessions', '/teacher/referrals']) {
      await page.goto(path);
      await page.waitForTimeout(800);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });

  test('la lista de proyectos abre el seguimiento', async ({ page }) => {
    await page.goto('/teacher/projects');
    await expect(page.getByText('EcoLab Sostenible')).toBeVisible();
    await page.getByRole('button', { name: 'Seguimiento' }).click();
    await expect(page.getByTestId('project-follow-up')).toBeVisible();
  });

  test('un participante no entra a rutas del docente', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('cdi-auth-session', JSON.stringify({ state: { session: { accessToken: 't', refreshToken: 'r', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'u2', email: 'a@b.pe', fullName: 'Alumno', roles: ['PARTICIPANT'], permissions: [] } } }, version: 0 }));
    });
    await page.goto('/teacher/projects');
    await expect(page).not.toHaveURL(/\/teacher\/projects/);
  });
});
