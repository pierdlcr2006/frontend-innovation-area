import { expect, test } from '@playwright/test';
import ExcelJS from 'exceljs';

function examplePdf() {
  const stream = '0.2 0.5 0.1 rg 20 35 145 65 re f';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 260] /Resources << >> /Contents 4 0 R >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let body = '%PDF-1.5\n';
  const offsets = objects.map((object, index) => {
    const offset = body.length;
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const start = body.length;
  return body + `xref\n0 5\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
}

test('pliega la biblioteca derecha y conserva el archivo activo', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('cdi-ui-storage', JSON.stringify({
      state: { completedOnboardingTours: ['admin.documents'] },
      version: 0,
    }));
    sessionStorage.setItem('cdi-auth-session', JSON.stringify({
      state: { session: { accessToken: 'test', refreshToken: 'test', tokenType: 'Bearer', expiresIn: 3600, expiresAt: Date.now() + 3_600_000, user: { id: 'admin', email: 'admin@example.test', fullName: 'Admin Prueba', roles: ['ADMIN'], permissions: ['USER_READ', 'PROJECT_MEMBER_MANAGE'] } } },
      version: 0,
    }));
  });
  const id = '0cee96fb-cadc-4213-915d-79c9cd3ad87b';
  const project = { id, name: 'Sistema de Riego Inteligente', status: 'DRAFT' };
  const documents = ['Montaje.png', 'Resultados.xlsx', 'Protocolo.pdf'].map((fileName, index) => ({
    id: String(index), fileName, fileUrl: `/api/files/project-documents/demo/${fileName}`, size: 3250, uploadedAt: '2026-11-28T13:00:00Z',
  }));
  await page.route('**/api/v1/**', route => {
    const path = new URL(route.request().url()).pathname;
    const data = path.endsWith('/projects') ? { content: [project], totalElements: 1, size: 30, page: 0 }
      : path.endsWith('/documents') ? documents : [];
    return route.fulfill({ json: { success: true, data } });
  });
  await page.route('**/api/files/project-documents/demo/Montaje.png', route => {
    expect(route.request().headers().authorization).toBe('Bearer test');
    return route.fulfill({
    contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/n2QAAAAASUVORK5CYII=', 'base64'),
    });
  });
  const workbook = new ExcelJS.Workbook();
  workbook.addWorksheet('Resultados').addRow(['Humedad', '28 %']);
  const sheetBytes = Buffer.from(await workbook.xlsx.writeBuffer());
  await page.route('**/api/files/project-documents/demo/Resultados.xlsx', route => route.fulfill({ body: sheetBytes }));
  await page.route('**/api/files/project-documents/demo/Protocolo.pdf', route => route.fulfill({ body: examplePdf(), contentType: 'application/pdf' }));
  await page.goto('/admin/projects/documents');
  const library = page.getByRole('complementary', { name: 'Biblioteca de documentos' });
  const preview = page.getByRole('img', { name: 'Montaje.png' });
  await expect(preview).toBeVisible();
  await expect(library.getByText('Humedad')).toBeVisible();
  const pdfCard = library.getByRole('button', { name: /^Protocolo.pdf/ });
  await pdfCard.scrollIntoViewIfNeeded();
  await expect(pdfCard.locator('img[src^="data:image/png"]')).toBeVisible();
  await page.screenshot({ path: info.outputPath('miniaturas-documentos.png'), fullPage: true });
  await page.getByRole('searchbox', { name: 'Buscar archivos' }).fill('Montaje');
  await page.getByRole('button', { name: 'Ocultar documentos' }).click();
  await expect(library).toBeHidden();
  await expect(preview).toBeVisible();
  await page.screenshot({ path: info.outputPath('biblioteca-plegada.png'), fullPage: true });
  await page.getByRole('button', { name: 'Mostrar documentos' }).click();
  await expect(page.getByRole('searchbox', { name: 'Buscar archivos' })).toHaveValue('Montaje');
  await expect(library.getByRole('button', { name: /Montaje/ }).first()).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: info.outputPath('biblioteca-visible.png'), fullPage: true });
  expect(errors).toEqual([]);
});
