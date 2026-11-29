import { expect, test } from '@playwright/test';

test.use({ reducedMotion: "reduce" });


const event = { id: 'event', type: 'PITCH_COMPETITION', name: 'Pitch Competition', active: true };
const edition = { id: 'edition', event, name: 'Edición de prueba', year: 2026, period: 'MID_YEAR', startDate: '2026-03-01', endDate: '2026-06-29', status: 'OPEN' };
const challengeEdition = { ...edition, id: 'challenge-edition', event: { ...event, type: 'INNOVATION_CHALLENGE' } };
const challenge = { id: 'reto', editionId: challengeEdition.id, title: 'Reto anterior', problemStatement: 'Problema original', status: 'DRAFT' };
const paging = (content: unknown[]) => ({ content, totalElements: content.length, page: 0, size: 10 });

test.beforeEach(async ({ page }, info) => {
  const role = info.title.includes('plazo') ? 'STUDENT' : 'ADMIN';
  await page.addInitScript((userRole) => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'demo', email: 'demo@example.test', fullName: 'Usuario de prueba', roles: [userRole], userType: userRole, permissions: ['EVENT_READ', 'EVENT_MANAGE', 'CALL_MANAGE', 'CHALLENGE_MANAGE'] } } },
      version: 0,
    }));
  }, role);
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    if (path.endsWith('/event-calls/call/cover')) {
      return route.fulfill({ contentType: 'image/jpeg', path: 'public/roadmap-covers/sustainability.jpg' });
    }
    if (path.endsWith('/cover')) return route.fulfill({ status: 404 });
    if (method === 'PATCH' && path.endsWith('/challenges/reto')) {
      expect(request.postDataJSON()).toMatchObject({ title: 'Reto actualizado', problemStatement: challenge.problemStatement });
    }
    if (method === 'POST' && (path.endsWith('/editions') || path.endsWith('/calls'))) {
      expect(request.headers()['content-type']).toContain('multipart/form-data');
      expect(request.postData()).toContain('name="cover"');
      expect(request.postData()).toContain('name="data"');
    }
    const data = path.endsWith('/events') ? [event]
      : path.endsWith('/event-editions') ? paging([edition, challengeEdition])
      : path.endsWith('/public') ? paging([edition])
      : path.endsWith('/requirements') ? { eligible: true, blockingReasons: [], callId: 'call', callTitle: 'Convocatoria', callStartDate: '2026-05-20', callEndDate: '2026-06-17', documentRequirements: [] }
      : path.endsWith('/applications') ? paging([{ id: 'app', title: 'Postulación de prueba', status: 'SUBMITTED', originType: 'OPEN_CALL', campusCode: 'LIMA' }])
      : path.endsWith('/innovation-lines') ? []
      : path.endsWith('/challenges/reto') ? challenge
      : path.endsWith('/challenge-edition/challenges') ? [challenge]
      : method === 'POST' ? edition
      : path.endsWith('/event-challenges') ? paging([{ ...challenge, status: 'OPEN' }])
      : path.endsWith('/event-calls') ? paging([])
      : [];
    return route.fulfill({ json: { success: true, data } });
  });
});

test('edición adjunta un JPEG y reto carga y guarda sus campos', async ({ page }, info) => {
  await page.goto('/admin/events/editions/new');
  await page.getByPlaceholder('Ej: Hackathon 2026 - Primera edición').fill('Edición con portada');
  const dates = page.locator('input[type=date]');
  await dates.nth(0).fill('2026-05-01');
  await dates.nth(1).fill('2026-06-01');
  await page.locator('input[type=number]').fill('2026');
  await page.getByLabel('Imagen de portada').setInputFiles('public/roadmap-covers/sustainability.jpg');
  await expect(page.getByRole('img', { name: 'Vista previa de portada' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('edicion-portada.png'), fullPage: true });
  await page.getByRole('button', { name: 'Crear edición', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/events\/editions$/);

  await page.goto('/admin/challenges/challenge-edition/reto/edit');
  const title = page.locator('input').filter({ visible: true }).first();
  await expect(title).toHaveValue(challenge.title);
  await title.fill('Reto actualizado');
  await page.screenshot({ path: info.outputPath('editar-reto.png'), fullPage: true });
  await page.getByRole('button', { name: 'Guardar cambios' }).press('Enter');
  await expect(page).toHaveURL(/\/admin\/challenges$/);
});

test('reto abierto distingue los iconos de editar y cerrar', async ({ page }, info) => {
  await page.goto('/admin/challenges');
  await expect(page.getByRole('button', { name: 'Editar reto', exact: true }).locator('svg.lucide-pencil')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cerrar reto', exact: true }).locator('svg.lucide-lock')).toBeVisible();
  await page.screenshot({ path: info.outputPath('acciones-reto.png'), animations: 'disabled' });
});

test('participante ve el plazo y la portada de su convocatoria', async ({ page }, info) => {
  await page.goto('/convocatorias/edition');
  await expect(page.getByText('17 de junio de 2026', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('29 de junio de 2026', { exact: false })).toHaveCount(0);
  await expect(page.locator('.conv-hero img[src^="blob:"]')).toBeVisible();
  await page.screenshot({ path: info.outputPath('plazo-convocatoria.png'), fullPage: true });
});

test('convocatoria guarda la portada junto con sus fechas', async ({ page }, info) => {
  await page.goto('/admin/calls/new');
  await page.getByRole('combobox').first().click();
  await page.getByRole('option', { name: /Edición de prueba/ }).click();
  await page.getByPlaceholder('Ej. Convocatoria Proyectos de Fin de Grado').fill('Convocatoria con portada');
  const dates = page.locator('input[type=date]');
  await dates.nth(0).fill('2026-05-20');
  await dates.nth(1).fill('2026-06-17');
  await page.getByLabel('Imagen de portada').setInputFiles('public/roadmap-covers/sustainability.jpg');
  await expect(page.getByRole('img', { name: 'Vista previa de portada' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('convocatoria-portada.png'), fullPage: true });
  await page.getByRole('button', { name: 'Crear convocatoria', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/calls$/);
});

test('postulaciones separa los filtros y usa la cabecera con relieve', async ({ page }, info) => {
  await page.goto('/admin/postulaciones');
  const search = page.getByRole('textbox', { name: 'Buscar postulaciones' });
  const filter = page.getByRole('combobox', { name: 'Filtrar por estado' });
  await expect(search).toBeVisible();
  await expect(filter).toBeVisible();
  const searchBox = (await search.boundingBox())!;
  const filterBox = (await filter.boundingBox())!;
  expect(filterBox.y).toBeGreaterThanOrEqual(searchBox.y + searchBox.height);
  await expect(page.getByText('Postulación de prueba')).toBeVisible();
  if (info.project.name === 'desktop') {
    await expect(page.getByRole('columnheader', { name: 'Postulación', exact: true }).locator('..')).toHaveCSS('background-image', /gradient/);
  }
  await page.screenshot({ path: info.outputPath('postulaciones.png'), animations: 'disabled' });
});
