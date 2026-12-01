import { expect, test } from '@playwright/test';
import { resetDatabase } from './support/db';
import { openFinancialTab } from './support/financial';
import { brl } from './support/format';
import { openProductsPage } from './support/products';
import { addKnownItems, ensureFreshSale, selectedCustomer } from './support/sale';
import { CUSTOMER_NAME, PRODUCTS } from './support/seed-data';

// O que uma venda concluída muda fora do PDV: estoque, caixa e fiado. Os
// outros arquivos da frente de caixa só olham a própria tela; aqui cada teste
// conclui uma venda e confere o efeito na tela dona do dado. Cada teste usa
// um produto diferente, para não depender da ordem.
test.describe('efeitos da venda concluída', () => {
  test.beforeAll(() => resetDatabase());
  test.beforeEach(async ({ page }) => ensureFreshSale(page));

  test('venda em dinheiro baixa o estoque e entra no dinheiro esperado do caixa', async ({
    page,
  }) => {
    await addKnownItems(page, [{ code: PRODUCTS.skol.ean, quantity: 2 }]);
    await page.getByRole('button', { name: 'Pagamento Dinheiro' }).click();
    await page.getByLabel('Valor recebido').fill('1000');
    await page.getByRole('button', { name: 'Finalizar venda' }).click();
    await expect(page.getByRole('dialog', { name: 'Venda concluída ✓' })).toBeVisible();

    await openProductsPage(page);
    const row = page.locator('.s-tr').filter({ hasText: PRODUCTS.skol.name });
    await expect(row).toContainText(String(PRODUCTS.skol.stock - 2));

    // 100 (abertura do seed) + 7,00 (2 × 3,50). O troco não fica na gaveta.
    await openFinancialTab(page, 'Caixa');
    const expectedRow = page.locator('.s-kv').filter({ hasText: 'Dinheiro esperado na gaveta' });
    await expect(
      expectedRow.getByText(brl(100 + PRODUCTS.skol.salePrice * 2), { exact: true }),
    ).toBeVisible();
  });

  test('venda no fiado entra na lista de fiado em aberto do cliente', async ({ page }) => {
    await addKnownItems(page, [{ code: PRODUCTS.brahma.ean }]);
    await page.getByRole('button', { name: 'Pagamento Fiado' }).click();
    const customerDialog = page.getByRole('dialog', { name: 'Cliente do fiado (F8)' });
    await customerDialog.getByPlaceholder('Buscar cliente…').fill(CUSTOMER_NAME);
    await customerDialog.getByText(CUSTOMER_NAME, { exact: true }).click();
    await expect(selectedCustomer(page)).toHaveText(CUSTOMER_NAME);
    await page.getByRole('button', { name: 'Finalizar venda' }).click();
    await expect(page.getByRole('dialog', { name: 'Venda concluída ✓' })).toBeVisible();

    await openFinancialTab(page, 'Fiado (a receber)');
    await expect(page.getByText(brl(PRODUCTS.brahma.salePrice), { exact: true })).toBeVisible();
  });
});
