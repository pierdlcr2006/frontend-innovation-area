import { expect, test, type Page } from '@playwright/test';

const ok = (data: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data }) });

const projectId = '0cee96fb-cadc-4213-915d-79c9cd3ad87b';
const project = { projectId, projectName: 'EcoLab Sostenible', status: 'INCUBATION', completedPercentage: 40, totalStages: 5, completedStages: 2, overdueStages: 1, upcomingStages: 1, nextDueDate: '2026-11-27', lastFeedback: 'Buen avance', teamName: 'Los Verdes' };
const session = { id: 'da9e7cf6-0cde-41dd-9ef3-18ab128fc028', projectId, projectName: project.projectName, startsAt: '2026-11-26T20:30:00Z', modality: 'ONLINE', durationMinutes: 45, status: 'SCHEDULED', agenda: 'Revisar avances del prototipo' };
const milestone = { id: 'c788d4c6-7a6c-4ef1-9b2c-215cce24abfb', projectId, projectName: project.projectName, stageName: 'Validación del prototipo', dueDate: '2026-11-27' };
const rubric = { id: 'rub-1', name: 'Rúbrica', maxScore: 10, criteria: [{ id: 'criterion-1', name: 'Calidad técnica', weightPercent: 100, maxScore: 10 }] };
const evaluation = { id: 'bab6b083-c100-4517-8a56-e0067669912e', projectId, projectName: project.projectName, stageName: 'Informe de pruebas', submittedAt: '2026-11-25T16:00:00Z', status: 'SUBMITTED', revision: 1, fileName: 'informe.pdf', rubricId: rubric.id };
const evaluationPath = `/teacher/deliverables/${projectId}/${evaluation.id}/evaluate`;
const invitation = { id: '42bb583b-378d-4a2b-a731-455e86b0dcfa', projectId, projectName: 'Energía circular', mentorId: 'u-teacher', assignedBy: 'adm', status: 'PENDING', assignedAt: '2026-11-25T10:00:00Z' };
const followUpPath = `/teacher/projects/${projectId}/follow-up`;
const projectPage = (content: typeof project[], page = 0, totalElements = content.length) => ({
  content, page, size: 4, totalElements, totalPages: Math.ceil(totalElements / 4), first: page === 0, last: page >= Math.ceil(totalElements / 4) - 1,
});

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
    if (path.endsWith(`/assignments/${invitation.id}/project`)) return route.fulfill(ok({ summary: 'Panel para monitorear el consumo eléctrico.' }));
    if (path.endsWith('/cover')) return route.fulfill({ status: 404 });
    if (path.endsWith('/mentors/me/projects')) return route.fulfill(ok([project]));
    if (path.endsWith('/mentors/me/projects/page')) return route.fulfill(ok(projectPage([project])));
    if (path.endsWith('/mentors/me/assignments/page')) return route.fulfill(ok({ content: [invitation], page: 0, size: 10, totalElements: 1, totalPages: 1, first: true, last: true }));
    if (path.endsWith('/mentors/me/assignments')) return route.fulfill(ok([invitation]));
    if (path.endsWith('/mentors/me/sessions/page')) return route.fulfill(ok({ content: [{ session, projectName: project.projectName }], page: 0, size: 10, totalElements: 1, totalPages: 1, first: true, last: true }));
    if (path.endsWith('/mentors/me/sessions')) return route.fulfill(ok([session]));
    if (path.endsWith('/deliverables/page')) return route.fulfill(ok({ content: [evaluation], page: 0, size: 4, totalElements: 1, totalPages: 1, first: true, last: true }));
    if (path.endsWith(`/rubrics/${rubric.id}`)) return route.fulfill(ok(rubric));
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

  test('filtra referidos, muestra observaciones y envía un proyecto', async ({ page }, info) => {
    const editionId = '93a3a273-8573-4d5f-8402-c42d49b02c07';
    const observed = { id: '35167b65-7741-4e02-8be0-f54cb233bac1', title: 'Riego automático', status: 'OBSERVED', eventEditionId: editionId, editionName: 'Pitch 2026', submittedAt: '2026-11-28T12:30:00Z' };
    const accepted = { ...observed, id: '82709d2f-fbeb-49f9-9f8e-78d018cb71fe', title: 'Agenda docente', status: 'ACCEPTED' };
    const dataPage = (content: unknown[]) => ({ content, page: 0, size: 50, totalElements: content.length, totalPages: 1, first: true, last: true });
    let created = false;
    await page.route('**/api/v1/applications/referrals/me**', (route) => route.fulfill(ok(dataPage(
      created ? [{ ...accepted, id: 'new', title: 'Control de energía', status: 'SUBMITTED' }, observed, accepted] : [observed, accepted],
    ))));
    await page.route(`**/api/v1/applications/referrals/${observed.id}`, (route) => route.fulfill(ok({
      ...observed, solution: 'Monitoreo por sensores.', documents: [], members: [],
      reviews: [{ id: 'review', decision: 'OBSERVED', comments: 'Adjuntar el presupuesto detallado.', reviewedAt: '2026-11-28T14:00:00Z' }],
    })));
    await page.route('**/api/v1/event-editions/public**', (route) => route.fulfill(ok(dataPage([{ id: editionId, name: 'Pitch 2026', status: 'OPEN' }]))));
    await page.route('**/applications/member-candidates**', (route) => route.fulfill(ok(dataPage([{ id: 'student-1', fullName: 'Ana Ramos' }]))));
    await page.route('**/applications/pitch-competition/teacher-referral', async (route) => {
      const body = route.request().postDataBuffer()?.toString() ?? '';
      expect(body).toContain('Control de energía');
      expect(body).toContain('student-1');
      expect(body).toContain('propuesta.pdf');
      created = true;
      await route.fulfill(ok({ ...accepted, title: 'Control de energía' }));
    });

    await page.goto('/teacher/referrals');
    await expect(page.getByText('Riego automático', { exact: true })).toBeVisible();
    if (info.project.name === 'desktop') {
      const header = page.getByRole('columnheader', { name: 'Proyecto', exact: true }).locator('..');
      await expect(header).toHaveCSS('background-image', /linear-gradient/);
    }
    await page.screenshot({ path: info.outputPath('proyectos-referidos.png') });
    await page.getByRole('searchbox', { name: 'Buscar proyecto' }).fill('automatico');
    await expect(page.getByText('Agenda docente', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Revisar observación' }).click();
    await expect(page.getByText('Adjuntar el presupuesto detallado.')).toBeVisible();
    await page.screenshot({ path: info.outputPath('observacion.png') });
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Referir proyecto', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Referir proyecto' });
    const selector = dialog.getByRole('combobox', { name: 'Convocatoria' });
    await expect(selector).toHaveCSS('border-bottom-width', '1px');
    const clearance = await selector.evaluate((element) =>
      (element.closest('[data-modal-shell]')?.getBoundingClientRect().bottom ?? 0) - element.getBoundingClientRect().bottom);
    expect(clearance).toBeGreaterThanOrEqual(8);
    await page.screenshot({ path: info.outputPath('selector-convocatoria.png') });
    await selector.click();
    await page.getByRole('option', { name: 'Pitch 2026' }).click();
    await dialog.getByLabel('Título', { exact: true }).fill('Control de energía');
    await dialog.getByLabel('Solución', { exact: true }).fill('Medir el consumo semanal.');
    await dialog.getByLabel('Documento de propuesta').setInputFiles({ name: 'propuesta.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4') });
    await dialog.getByPlaceholder('Buscar por nombre o correo...').fill('Ana');
    await dialog.getByRole('button', { name: 'Ana Ramos' }).click();
    await dialog.getByRole('button', { name: 'Enviar referido' }).click();
    await expect(page.getByText('El proyecto se refirió a la convocatoria.')).toBeVisible();
    await expect(page.getByText('Control de energía', { exact: true })).toBeVisible();
  });

  test('las asignaciones muestran detalle y envían los filtros al servidor', async ({ page }) => {
    await page.goto('/teacher/assignments');
    await page.getByRole('button', { name: 'Ver detalle' }).click();
    const detail = page.getByRole('dialog', { name: 'Detalle de la asignación' });
    await expect(detail.getByText(invitation.projectName)).toBeVisible();
    await expect(detail.getByText('Panel para monitorear el consumo eléctrico.')).toBeVisible();
    await expect(detail.getByRole('button', { name: 'Aceptar', exact: true })).toBeVisible();
    await expect(detail.getByText('Sin respuesta registrada')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(detail).toBeHidden();

    await page.getByRole('searchbox', { name: 'Buscar proyecto' }).fill('energía');
    const request = page.waitForRequest((request) => {
      const url = new URL(request.url());
      return url.pathname.endsWith('/assignments/page') && url.searchParams.get('q') === 'energía';
    });
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await request;

    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Ver detalle' }).click();
    await expect(detail).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('combina listado con filtros de servidor y agenda semanal', async ({ page }) => {
    await page.goto('/teacher/sessions');
    await expect(page.getByText(session.agenda)).toBeVisible();
    const filtered = page.waitForRequest(req => req.url().includes('/sessions/page?q=EcoLab'));
    await page.getByRole('searchbox', { name: 'Buscar proyecto o tema' }).fill('EcoLab');
    await filtered;
    await expect(page.getByRole('button', { name: 'Buscar', exact: true })).toHaveCount(0);
    const week = page.waitForRequest(req => req.url().includes('/mentors/me/sessions?from='));
    await page.getByRole('button', { name: 'Agendar sesión', exact: true }).click();
    await week;
    await expect(page.getByRole('tab', { name: 'Agenda semanal' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('complementary', { name: 'Pendientes de asesoría' })).toHaveCount(0);
    const next = page.waitForRequest(req => req.url().includes('/mentors/me/sessions?from='));
    await page.getByRole('button', { name: 'Semana siguiente' }).click();
    await next;
    await page.getByRole('button', { name: /^Agendar el / }).first().click();
    const form = page.getByRole('dialog', { name: 'Agendar sesión de asesoría' });
    await expect(form.getByLabel('Fecha y hora (Lima)')).toHaveValue(/T\d\d:\d\d/);
    await page.keyboard.press('Escape');
    await page.getByRole('tab', { name: 'Listado' }).click();
    await expect(page.getByRole('searchbox', { name: 'Buscar proyecto o tema' })).toHaveValue('EcoLab');
  });

  test('cierra una sesión en su propia página y muestra el acta registrada', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-11-27T18:00:00Z'));
    const minutes = {
      status: 'DONE',
      attendeeNotes: 'Docente y equipo',
      minutesText: 'Revisamos el prototipo.',
      agreements: 'Validar los sensores.',
      commitments: 'El equipo registrará las pruebas.',
      followUpDate: '2026-12-04',
    };
    let saved = false;
    await page.route(`**/api/v1/projects/${projectId}/sessions/${session.id}`, async (route) => {
      expect(route.request().method()).toBe('PATCH');
      expect(route.request().postDataJSON()).toEqual(minutes);
      saved = true;
      await route.fulfill(ok({ ...session, ...minutes }));
    });
    await page.route('**/api/v1/mentors/me/sessions/page**', (route) => route.fulfill(ok({
      ...projectPage([]),
      content: [{ session: saved ? { ...session, ...minutes } : session, projectName: project.projectName }],
      totalElements: 1, totalPages: 1, first: true, last: true,
    })));
    await page.goto('/teacher/sessions');
    await page.getByRole('button', { name: 'Cerrar con acta', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Acta de asesoría' })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Guardar y cerrar' })).toBeDisabled();
    await page.getByLabel('Asistentes', { exact: true }).fill(minutes.attendeeNotes);
    await page.getByLabel('Desarrollo de la sesión', { exact: true }).fill(minutes.minutesText);
    await page.getByLabel('Acuerdos', { exact: true }).fill(minutes.agreements);
    await page.getByLabel('Compromisos y responsables', { exact: true }).fill(minutes.commitments);
    await page.getByLabel('Próximo seguimiento', { exact: true }).fill(minutes.followUpDate);
    await page.getByRole('button', { name: 'Guardar y cerrar' }).click();
    await expect(page.getByText('Sesión cerrada con su acta.')).toBeVisible();
    await page.getByRole('button', { name: 'Ver acta', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Acta de la sesión' });
    await expect(dialog.getByText('No hay archivo de acta subido para esta sesión.')).toBeVisible();
    await expect(dialog.getByText(minutes.commitments)).toBeVisible();
  });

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
    await expect(page).toHaveURL(evaluationPath);
    await expect(page.getByRole('heading', { level: 1, name: evaluation.stageName })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.goBack();
    await page.goBack();
    await page.getByRole('link', { name: 'Ver sesión', exact: true }).click();
    await expect(page.locator(`#mentor-session-${session.id}`)).toBeFocused();
    await page.goBack();
    await page.getByRole('link', { name: 'Ver invitación' }).click();
    await expect(page.locator(`#mentor-assignment-${invitation.id}`)).toBeFocused();
    await page.goBack();
    await page.getByRole('link', { name: 'Ver hito: Validación del prototipo' }).click();
    await expect(page).toHaveURL(`${followUpPath}?stageId=${milestone.id}`);
    await expect(page.getByRole('heading', { name: project.projectName, level: 1 })).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator(`#mentor-stage-${milestone.id}`)).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('la evaluación de página valida los campos y registra la decisión', async ({ page }) => {
    let payload: unknown;
    await page.route(`**/deliverables/${evaluation.id}/evaluations`, (route) => {
      payload = route.request().postDataJSON();
      return route.fulfill(ok({ id: 'evaluation-1' }));
    });
    await page.goto(evaluationPath);
    const submit = page.getByRole('button', { name: 'Registrar evaluación' });
    await submit.click();
    await expect(page.getByRole('alert')).toContainText('Califica');
    await page.getByRole('spinbutton', { name: /Puntaje de Calidad técnica/ }).fill('8');
    await page.getByRole('textbox', { name: 'Comentario general' }).fill('La evidencia está completa.');
    await submit.click();
    await expect(page.getByText('Evaluación registrada.')).toBeVisible();
    expect(payload).toMatchObject({ decision: 'APPROVED', rubricId: rubric.id, criteria: [{ criterionId: 'criterion-1', score: 8 }] });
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

  test('el informe separa sesiones realizadas y programadas y conserva las próximas entregas', async ({ page }) => {
    await page.route('**/api/v1/mentors/me/sessions/page**', (route) => route.fulfill(ok({
      content: [
        { session, projectName: project.projectName },
        { session: { ...session, id: 'done', status: 'DONE', durationMinutes: 90 }, projectName: project.projectName },
        { session: { ...session, id: 'cancelled', status: 'CANCELLED', durationMinutes: 120 }, projectName: project.projectName },
      ],
      page: 0, size: 50, totalElements: 3, totalPages: 1, first: true, last: true,
    })));
    await page.goto('/teacher/report');
    await expect(page.getByLabel(/1 realizadas, 1 programadas/)).toBeVisible();
    await expect(page.getByText(/1[.,]5 h/)).toBeVisible();
    await expect(page.getByRole('img', { name: 'Completados: 2, Pendientes sin vencer: 2, Vencidos: 1' })).toBeVisible();
    await expect(page.getByRole('link', { name: milestone.stageName })).toHaveAttribute('href', `${followUpPath}?stageId=${milestone.id}`);
    const request = page.waitForRequest((req) => new URL(req.url()).searchParams.get('to') === '2026-11-28T00:00:00.000Z');
    await page.getByLabel('Hasta', { exact: true }).fill('2026-11-27');
    await request;
  });

  test('no hay scroll horizontal en las páginas del docente', async ({ page }) => {
    for (const path of ['/dashboard', '/teacher/projects', followUpPath, '/teacher/deliverables', '/teacher/chat', '/teacher/report', '/teacher/assignments', '/teacher/sessions', '/teacher/referrals']) {
      await page.goto(path);
      await page.waitForTimeout(800);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });

  test('los entregables mantienen sus campos y aprovechan el ancho disponible', async ({ page }, testInfo) => {
    await page.route((url) => url.pathname.endsWith('/deliverables/page'), (route) => {
      const secondPage = new URL(route.request().url()).searchParams.get('page') === '1';
      const content = secondPage ? [{ ...evaluation, stageName: 'Segundo informe' }] : [
        { ...evaluation, revision: 3, latestEvaluation: { totalScore: 8, revision: 1 } },
        { id: milestone.id, projectId, stageName: milestone.stageName, dueDate: milestone.dueDate, status: 'PENDING', revision: 0 },
      ];
      return route.fulfill(ok({ content, page: Number(secondPage), size: 4, totalElements: 5, totalPages: 2, first: !secondPage, last: secondPage }));
    });
    await page.goto('/teacher/deliverables');
    const cards = page.getByRole('list', { name: 'Entregables del proyecto' });
    await expect(cards.getByRole('article')).toHaveCount(2);
    const submitted = cards.getByRole('article', { name: evaluation.stageName });
    const pending = cards.getByRole('article', { name: milestone.stageName });
    await expect(submitted.getByText(project.projectName, { exact: true })).toBeVisible();
    await expect(pending.getByText(project.projectName, { exact: true })).toBeVisible();
    await expect(submitted.getByText('Revisión: 3', { exact: true })).toBeVisible();
    await expect(submitted.getByText('Archivo: informe.pdf', { exact: true })).toBeVisible();
    await expect(submitted.getByText('Nota anterior: 8/10')).toBeVisible();
    await expect(submitted.getByText('(Revisión 1)')).toBeVisible();
    await expect(submitted.getByText(/^Recibido:/).locator('time')).toHaveAttribute('datetime', evaluation.submittedAt);
    await expect(submitted.getByRole('button', { name: 'Evaluar' })).toBeVisible();
    await expect(pending.getByText('Revisión: Sin revisión', { exact: true })).toBeVisible();
    await expect(pending.getByText('Archivo: Sin archivo', { exact: true })).toBeVisible();
    await expect(pending.getByText('Nota: Sin evaluación', { exact: true })).toBeVisible();
    await expect(pending.getByText(/^Fecha límite:/).locator('time')).toHaveAttribute('datetime', milestone.dueDate);
    await expect(pending.getByText('Recibido: Aún no entregado', { exact: true })).toBeVisible();
    await expect(pending.getByText('Sin entregar', { exact: true })).toBeVisible();
    await expect(pending.getByRole('button', { name: 'Evaluar' })).toHaveCount(0);
    await expect.poll(async () => {
      const [submittedBox, pendingBox] = await Promise.all([submitted.boundingBox(), pending.boundingBox()]);
      if (!submittedBox || !pendingBox) return null;

      return {
        sameWidth: Math.abs(submittedBox.width - pendingBox.width) <= 1,
        sameHeight: Math.abs(submittedBox.height - pendingBox.height) <= 1,
        sideBySide: Math.abs(submittedBox.y - pendingBox.y) <= 1
          && pendingBox.x > submittedBox.x + submittedBox.width,
      };
    }).toEqual({ sameWidth: true, sameHeight: true, sideBySide: testInfo.project.name === 'desktop' });
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await expect(cards.getByRole('article', { name: 'Segundo informe' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });

  test('la tarjeta abre el seguimiento y actualiza el avance al completar un hito', async ({ page }) => {
    let completed = false;
    await page.route((url) => url.pathname.endsWith('/mentors/me/projects/page'), (route) => route.fulfill(ok(projectPage([{
      ...project, totalStages: 1, completedStages: Number(completed), overdueStages: 0,
      nextDueDate: completed ? null : milestone.dueDate,
    }]))));
    await page.route(`**/api/v1/projects/${projectId}/mentoring`, (route) => route.fulfill(ok({
      projectId, projectName: project.projectName, status: project.status, mentors: [], feedback: [],
      stages: [{ id: milestone.id, name: milestone.stageName, endDate: milestone.dueDate, completed }],
    })));
    await page.route(`**/api/v1/projects/${projectId}/stages/${milestone.id}/complete`, (route) => {
      completed = true;
      return route.fulfill(ok(null));
    });

    await page.goto('/teacher/projects');
    const list = page.getByRole('list', { name: 'Proyectos asesorados' });
    await expect(list.getByRole('heading', { name: project.projectName })).toBeVisible();
    await expect(list.getByText(project.teamName, { exact: true })).toBeVisible();
    await expect(list.getByText('0 de 1 hito completado')).toBeVisible();
    await list.getByRole('link', { name: 'Ver seguimiento' }).click();
    await expect(page).toHaveURL(followUpPath);
    await expect(page.getByRole('heading', { name: project.projectName, level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Completar' }).click();
    await expect(page.getByText('1 de 1 completado')).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar alerta' }).click();
    const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
    if (await breadcrumb.isVisible()) {
      await breadcrumb.getByRole('link', { name: 'Mis proyectos asesorados' }).click();
    } else {
      await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
      await page.getByRole('complementary').getByRole('link', { name: 'Mis proyectos asesorados' }).click();
    }
    await expect(list.getByText('1 de 1 hito completado')).toBeVisible();
    await expect(list.getByText('Sin próxima entrega')).toBeVisible();
  });

  test('el listado de proyectos envía la búsqueda y pagina con la respuesta del servidor', async ({ page }) => {
    await page.route((url) => url.pathname.endsWith('/mentors/me/projects/page'), (route) => {
      const query = new URL(route.request().url()).searchParams;
      const index = Number(query.get('page'));
      const name = query.get('q') === 'Equipo' ? 'Coincidencia del servidor' : index === 1 ? 'Proyecto siguiente' : project.projectName;
      return route.fulfill(ok(projectPage([{ ...project, projectName: name }], index, query.get('q') ? 1 : 5)));
    });
    await page.goto('/teacher/projects');
    await page.getByRole('button', { name: 'Siguiente' }).click();
    await expect(page.getByRole('heading', { name: 'Proyecto siguiente' })).toBeVisible();
    await page.getByRole('searchbox', { name: 'Buscar proyecto' }).fill('Equipo');
    await page.getByRole('button', { name: 'Buscar', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Coincidencia del servidor' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Anterior' })).toBeDisabled();
  });

  test('los enlaces guardados conservan el hito y el formulario permite enviar feedback', async ({ page }) => {
    const content = 'Revisar la calibración de los sensores.';
    await page.route(`**/api/v1/projects/${projectId}/mentoring`, (route) => route.fulfill(ok({
      projectId, projectName: project.projectName, status: project.status,
      mentors: [{ id: 'm1', userId: 'u-teacher', role: 'MENTOR', joinedAt: '2026-11-01', active: true }],
      stages: [{ id: milestone.id, name: milestone.stageName, endDate: milestone.dueDate, completed: false }],
      feedback: [],
    })));
    await page.route(`**/api/v1/projects/${projectId}/mentoring/feedback`, (route) => {
      expect(route.request().postDataJSON()).toEqual({ content });
      return route.fulfill(ok({ id: 'f1', authorId: 'u-teacher', content, createdAt: '2026-11-27T15:00:00Z' }));
    });

    await page.goto(`/teacher/projects?projectId=${projectId}&stageId=${milestone.id}`);
    await expect(page).toHaveURL(`${followUpPath}?stageId=${milestone.id}`);
    await expect(page.locator(`#mentor-stage-${milestone.id}`)).toBeFocused();
    await page.getByRole('button', { name: 'Nuevo feedback', exact: true }).click();
    const field = page.getByRole('textbox', { name: 'Nuevo feedback para el equipo' });
    await expect(field).toBeFocused();
    await field.fill(content);
    await page.getByRole('button', { name: 'Enviar feedback' }).click();
    await expect(page.getByText(content, { exact: true })).toBeVisible();
  });

  test('un participante no entra a rutas del docente', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('cdi-auth-session', JSON.stringify({ state: { session: { accessToken: 't', refreshToken: 'r', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'u2', email: 'a@b.pe', fullName: 'Alumno', roles: ['PARTICIPANT'], permissions: [] } } }, version: 0 }));
    });
    await page.goto(followUpPath);
    await expect(page).not.toHaveURL(/\/teacher\/projects/);
  });
});

test('el docente consulta los documentos independientes desde seguimiento', async ({ page }) => {
  await mockTeacher(page);
  await page.route(`**/api/v1/projects/${projectId}/documents`, (route) => route.fulfill(ok([
    { id: 'doc-1', fileName: 'guia.pdf', fileUrl: 'https://example.test/guia.pdf' },
    { id: 'doc-2', fileName: 'adjunto.pdf', fileUrl: 'https://example.test/adjunto.pdf', feedbackId: 'feedback-1' },
  ])));
  await page.goto(followUpPath);
  await page.getByRole('button', { name: 'Ver documentos del proyecto' }).click();
  await expect(page.getByRole('link', { name: 'Abrir guia.pdf' })).toHaveAttribute('href', 'https://example.test/guia.pdf');
  await expect(page.getByText('adjunto.pdf', { exact: true })).toHaveCount(0);
});
