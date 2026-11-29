import { expect, test } from '@playwright/test';

test('define la contraseña desde el enlace de activación y vuelve al inicio de sesión', async ({ page }) => {
  await page.route('**/api/v1/auth/password/reset', (route) => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toEqual({
      token: 'activation-test-token',
      newPassword: 'PruebaActivacion123',
    });
    return route.fulfill({ json: { success: true, data: null } });
  });
  await page.goto('/auth/reset-password?token=activation-test-token');
  await page.getByLabel('NUEVA CONTRASEÑA').fill('Corta123');
  await page.getByLabel('CONFIRMAR CONTRASEÑA').fill('Corta123');
  await page.getByRole('button', { name: 'RESTABLECER CONTRASEÑA' }).click();
  await expect(page.getByText(/Mínimo 10 caracteres/)).toBeVisible();
  await page.getByLabel('NUEVA CONTRASEÑA').fill('PruebaActivacion123');
  await page.getByLabel('CONFIRMAR CONTRASEÑA').fill('PruebaActivacion123');
  await page.getByRole('button', { name: 'RESTABLECER CONTRASEÑA' }).click();
  await expect(page.getByText('Contraseña actualizada')).toBeVisible();
  await page.getByRole('button', { name: 'Iniciar sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
