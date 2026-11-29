import { expect, test } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

test('registra portada, visibilidad y etiquetas y muestra una acción por proyecto', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'admin', email: 'admin@example.test', fullName: 'Admin Prueba', roles: ['ADMIN'], permissions: ['PROJECT_READ', 'PROJECT_CREATE', 'PROJECT_MEMBER_MANAGE'] } } },
      version: 0,
    }));
  });
  const id = '0cee96fb-cadc-4213-915d-79c9cd3ad87b';
  const project = { id, name: 'Riego demostrativo', status: 'DRAFT', campusCode: 'LIMA' };
  let created = false;
  await page.route('**/api/v1/**', route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/cover')) {
      return route.fulfill({ contentType: 'image/jpeg', path: 'public/roadmap-covers/sustainability.jpg' });
    }
    if (path.endsWith('/projects') && request.method() === 'POST') {
      expect(request.headers()['content-type']).toContain('multipart/form-data; boundary=');
      expect(request.postData()).toContain('"visibility":"INTERNAL"');
      expect(request.postData()).toContain('"tags":["riego","sensores"]');
      expect(request.postData()).toContain('name="cover"');
      created = true;
      return route.fulfill({ status: 201, json: { success: true, data: project } });
    }
    const data = path.endsWith('/projects') ? { content: created ? [project] : [], totalElements: Number(created), size: 8, page: 0 } : [];
    return route.fulfill({ json: { success: true, data } });
  });

  await page.goto('/admin/projects');
  await page.getByRole('button', { name: 'Registrar proyecto' }).click();
  const form = page.getByRole('dialog');
  await form.getByPlaceholder(/EcoTech/).fill(project.name);
  await form.getByPlaceholder(/Describe el alcance/).fill('Prototipo para el uso eficiente del agua.');
  await form.getByPlaceholder(/Describe brevemente/).fill('Monitoreo de la humedad del suelo.');
  await form.getByRole('textbox', { name: 'Etiquetas' }).fill('riego, sensores');
  await form.getByLabel('Imagen de portada').setInputFiles('public/roadmap-covers/sustainability.jpg');
  await expect(form.getByRole('img', { name: 'Vista previa de portada' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('registro-con-portada.png'), fullPage: true });
  await form.getByRole('button', { name: 'Registrar proyecto' }).click();
  await expect(form).toBeHidden();
  await page.goto('/admin/projects/assignments');
  await expect(page.locator('img[src^="blob:"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Vincular equipo' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Gestionar asignación' })).toBeVisible();
  await page.waitForFunction(() => {
    const image = document.querySelector<HTMLImageElement>('img[src^="blob:"]');
    if (!image?.complete || !image.naturalWidth) return false;
    for (let element: HTMLElement | null = image; element; element = element.parentElement) {
      if (Number(getComputedStyle(element).opacity) < 0.99) return false;
    }
    return true;
  });
  await page.screenshot({ path: info.outputPath('asignacion-con-portada.png'), fullPage: true, animations: 'disabled' });
  await page.getByRole('button', { name: 'Gestionar asignación' }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Vincular equipo' })).toBeVisible();
  const panel = page.getByRole('dialog', { name: project.name });
  await expect(panel).toHaveAttribute('data-placement', 'right');
  await panel.getByRole('tab', { name: 'Recursos' }).click();
  for (const resource of ['Hoja de ruta', 'Documentos', 'Historial']) {
    await expect(panel.getByRole('button', { name: resource })).toBeVisible();
  }
  await panel.getByRole('tab', { name: 'Asignación' }).click();
  await page.screenshot({ path: info.outputPath('panel-asignacion.png'), animations: 'disabled' });
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', { name: 'Gestionar asignación' })).toBeFocused();
  expect(errors).toEqual([]);
});
