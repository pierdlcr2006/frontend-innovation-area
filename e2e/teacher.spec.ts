import { expect, test, type Page } from '@playwright/test';

const ok = (data: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data }) });

const projectId = '0cee96fb-cadc-4213-915d-79c9cd3ad87b';
const project = { projectId, projectName: 'EcoLab Sostenible', status: 'INCUBATION', completedPercentage: 40, totalStages: 5, completedStages: 2, overdueStages: 1, upcomingStages: 1, nextDueDate: '2026-11-27', lastFeedback: 'Buen avance', teamName: 'Los Verdes' };
const session = { id: 'da9e7cf6-0cde-41dd-9ef3-18ab128fc028', projectId, projectName: project.projectName, startsAt: '2026-11-26T20:30:00Z', modality: 'ONLINE', durationMinutes: 45, status: 'SCHEDULED', agenda: 'Revisar avances del prototipo' };
const milestone = { id: 'c788d4c6-7a6c-4ef1-9b2c-215cce24abfb', projectId, projectName: project.projectName, stageName: 'Validación del prototipo', dueDate: '2026-11-27' };
const evaluation = { id: 'bab6b083-c100-4517-8a56-e0067669912e', projectId, projectName: project.projectName, stageName: 'Informe de pruebas', submittedAt: '2026-11-25T16:00:00Z', status: 'SUBMITTED', revision: 1, fileName: 'informe.pdf' };
const invitation = { id: '42bb583b-378d-4a2b-a731-455e86b0dcfa', projectId, projectName: 'Energía circular', mentorId: 'u-teacher', assignedBy: 'adm', status: 'PENDING', assignedAt: '2026-11-25T10:00:00Z' };

async function mockTeacher(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 't', refreshToken: 'r', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'u-teacher', email: 'docente@tecsup.edu.pe', fullName: 'Docente Prueba', roles: ['TEACHER'], permissions: [] } } },
      version: 0,
    }));
  });
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.replace(/^.*\/api/, '');
    if (path.endsWith('/mentors/me/dashboard')) return route.fulfill(ok({
      activeProjects: 1, upcomingDeliveries: [], alerts: [], upcomingSessions: 1, pendingEvaluations: 1, unavailableMetrics: [],
      work: { nextSession: session, pendingEvaluation: evaluation, pendingInvitation: invitation, overdueMilestone: null, upcomingMilestones: [milestone] },
    }));
    if (path.endsWith('/cover')) return route.fulfill({ status: 404 });
    if (path.endsWith('/mentors/me/projects')) return route.fulfill(ok([project]));
    if (path.endsWith('/mentors/me/assignments')) return route.fulfill(ok([invitation]));
    if (path.endsWith('/mentors/me/sessions')) return route.fulfill(ok([session]));
    if (path.endsWith('/deliverables')) return route.fulfill(ok([evaluation]));
    if (path.endsWith('/mentoring')) return route.fulfill(ok({
      projectId, projectName: project.projectName, status: project.status, mentors: [], feedback: [],
      stages: [{ id: milestone.id, name: milestone.stageName, endDate: milestone.dueDate, completed: false }],
    }));
    if (path.includes('/notifications')) return route.fulfill(ok({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0, first: true, last: true }));
    return route.fulfill(ok([]));
  });
}

test.describe('perfil docente (API simulada)', () => {
  test.beforeEach(async ({ page }) => mockTeacher(page));

  test('el dashboard dirige al entregable, la asesoría, la invitación y el hito correctos', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/dashboard');
    await expect(page.getByText('Próxima asesoría')).toBeVisible();
    await expect(page.getByText('Informe de pruebas')).toBeVisible();
    await expect(page.getByText('Responder invitación')).toBeVisible();
    await expect(page.getByText('Revisar hito vencido')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Próximas entregas' })).toBeVisible();
    await page.getByRole('link', { name: 'Abrir evaluación' }).click();
    const selectedDeliverable = page.locator(`#mentor-deliverable-${evaluation.id}`);
    await expect(selectedDeliverable).toBeFocused();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await selectedDeliverable.getByRole('button', { name: 'Evaluar', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Evaluar: Informe de pruebas' })).toBeVisible();
    await page.goBack();
    await page.getByRole('link', { name: 'Ver sesión', exact: true }).click();
    await expect(page.locator(`#mentor-session-${session.id}`)).toBeFocused();
    await page.goBack();
    await page.getByRole('link', { name: 'Ver invitación' }).click();
    await expect(page.locator(`#mentor-assignment-${invitation.id}`)).toBeFocused();
    await page.goBack();
    await page.getByRole('link', { name: 'Ver hito: Validación del prototipo' }).click();
    await expect(page.getByTestId('project-follow-up')).toBeVisible();
    await expect(page.locator(`#mentor-stage-${milestone.id}`)).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('muestra la agenda y solicita su portada cuando no hay una próxima asesoría', async ({ page }) => {
    const coverRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().endsWith('/cover')) coverRequests.push(request.url());
    });
    await page.route('**/api/v1/mentors/me/dashboard', (route) => route.fulfill(ok({
      work: { nextSession: null, pendingEvaluation: evaluation, upcomingMilestones: [milestone] },
    })));
    await page.goto('/dashboard');
    await expect(page.getByRole('link', { name: 'Abrir evaluación' })).toBeVisible();
    await expect(page.getByText('Próxima asesoría')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Sin asesorías programadas' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver sesiones', exact: true })).toHaveAttribute('href', '/teacher/sessions');
    await expect.poll(() => [...new Set(coverRequests.map((url) => new URL(url).pathname))])
      .toEqual(['/api/v1/mentors/me/dashboard/cover']);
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
