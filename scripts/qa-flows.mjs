// Recorrido funcional de la demo: login, solicitud, aceptación, alta de
// donación, entregas, verificación y exportación. No usa la API de Oracle.
import { chromium } from 'playwright-core';

const BASE = 'http://localhost:5173';
let fallos = 0;

const check = (ok, label, extra = '') => {
  console.log(`${ok ? 'OK ' : 'FAIL'} ${label}${extra ? ` — ${extra}` : ''}`);
  if (!ok) fallos += 1;
};

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(String(err)));

const wait = (ms = 350) => page.waitForTimeout(ms);
const toast = async (text) => {
  await page.locator('.toast', { hasText: text }).first().waitFor({ state: 'visible', timeout: 4000 });
};
const loginAs = async (id, panel) => {
  await page.goto(`${BASE}/#/`);
  await page.evaluate((uid) => localStorage.setItem('replato.session.v1', JSON.stringify({ usuarioId: uid })), id);
  await page.reload();
  await wait(450);
  await page.goto(`${BASE}/#${panel}`);
  await wait(500);
};

// Base limpia
await page.goto(`${BASE}/#/`);
await page.evaluate(() => localStorage.clear());
await page.reload();
await wait(900);

// 1. Marketplace y filtros
const totalCards = await page.locator('.donation-card').count();
check(totalCards > 0, 'marketplace muestra donaciones', `${totalCards} tarjetas`);
await page.getByLabel('Buscar donaciones').fill('pollo');
await wait(250);
const filtered = await page.locator('.donation-card').count();
check(filtered > 0 && filtered < totalCards, 'búsqueda filtra el marketplace', `${filtered} resultados`);
await page.getByLabel('Buscar donaciones').fill('zzzz-no-existe');
await wait(250);
check((await page.locator('.donation-card').count()) === 0, 'búsqueda sin resultados muestra estado vacío');
await page.getByRole('button', { name: 'Limpiar filtros' }).click();
await wait(250);
check((await page.locator('.donation-card').count()) === totalCards, 'limpiar filtros restaura el listado');
await page.getByRole('button', { name: /Ver más donaciones/i }).click();
await wait(250);
check((await page.locator('.donation-card').count()) > totalCards, 'botón Ver más amplía el listado');

// 2. Detalle y aviso de sesión para solicitar
await page.locator('.donation-card-media').first().click();
await wait(450);
check((await page.locator('.detail-title').count()) === 1, 'detalle de donación abre');
await page.getByRole('button', { name: /Solicitar esta donación/i }).click();
await wait(250);
check((await page.locator('.inline-alert', { hasText: 'Necesitas una cuenta de organización' }).count()) === 1, 'visitante ve aviso de cuenta de organización');
await page.getByRole('button', { name: 'Cancelar', exact: true }).click();

// 3. Login por interfaz como donante
await page.goto(`${BASE}/#/ingresar`);
await wait(300);
await page.locator('.role-tab', { hasText: 'Donante' }).click();
await wait(200);
await page.locator('.account-row', { hasText: 'Supermercados El Trébol' }).click();
await wait(600);
check(page.url().includes('/panel/donante'), 'login por interfaz lleva al panel de donante');

// 4. Aceptar la solicitud pendiente del donante demo
await page.locator('.panel-tab', { hasText: 'Solicitudes recibidas' }).click();
await wait(250);
const pendingBefore = await page.locator('.request-record', { hasText: 'PENDIENTE' }).count();
check(pendingBefore >= 1, 'donante tiene solicitud pendiente para probar', `${pendingBefore} pendientes`);
await page.locator('.request-record', { hasText: 'PENDIENTE' }).first().getByRole('button', { name: /Aceptar/i }).click();
await wait(350);
await toast('Solicitud aceptada');
check(true, 'aceptar solicitud muestra confirmación');

// 5. Publicar una donación nueva
await page.locator('.panel-tab', { hasText: 'Nueva donación' }).click();
await wait(300);
await page.getByLabel('Dirección de recojo').fill('Av. Prueba 123, referencia demo');
await page.getByLabel('Cantidad').fill('12');
await page.getByLabel(/Peso \(kg\)/).fill('7.5');
await page.locator('.form-actions').getByRole('button', { name: /Publicar donación/i }).click();
await wait(500);
await toast('Donación publicada');
check((await page.locator('.donation-row', { hasText: 'Papa Yungay' }).count()) >= 1, 'donación nueva aparece en Mis donaciones');

// 6. Solicitud desde el detalle como organización
await loginAs(43, '/panel/organizacion');
await page.goto(`${BASE}/#/donacion/2`);
await wait(500);
await page.getByRole('button', { name: /Solicitar esta donación/i }).click();
await wait(300);
check((await page.locator('.request-items').count()) === 1, 'organización abre formulario de solicitud');
await page.getByRole('button', { name: /Enviar solicitud/i }).click();
await wait(500);
await toast('Solicitud enviada');
check(page.url().includes('/panel/organizacion'), 'solicitud enviada regresa al panel de organización');

// 7. Entregas: iniciar ruta, incidencia y completar
await page.locator('.panel-tab', { hasText: 'Entregas' }).click();
await wait(350);
const start = page.getByRole('button', { name: /Iniciar ruta/i }).first();
check((await start.count()) >= 1, 'hay una entrega programada para iniciar');
await start.click();
await wait(350);
await toast('Entrega en ruta');
check((await page.getByRole('button', { name: /Marcar entregada/i }).count()) >= 1, 'entrega pasa a en ruta');

await page.getByRole('button', { name: /Reportar incidencia/i }).first().click();
await wait(250);
await page.getByLabel('Descripción').fill('Prueba de incidencia durante el recorrido demo');
await page.getByRole('button', { name: /Registrar incidencia/i }).click();
await wait(400);
await toast('Incidencia registrada');
check(true, 'incidencia registrada en la entrega');

await page.getByRole('button', { name: /Marcar entregada/i }).first().click();
await wait(400);
await toast('Entrega completada');
check(true, 'entrega completada desde el panel');

// 8. Administración: verificar, stock, por vencer y CSV
await loginAs(1, '/panel/admin');
await wait(500);
check((await page.locator('.stat-card').count()) >= 6, 'panel de administración carga métricas');
await page.locator('.panel-tab', { hasText: 'Por vencer' }).click();
await wait(300);
const firstDays = (await page.locator('.expiry-days strong').first().innerText()).trim();
check(!firstDays.startsWith('-'), 'alertas de vencimiento no muestran días negativos', `primer valor: ${firstDays}`);
check((await page.locator('.expiry-row').count()) > 0, 'hay lotes próximos a vencer');

await page.locator('.panel-tab', { hasText: 'Resumen' }).click();
await wait(300);
const pendientes = await page.locator('.verify-row').count();
check(pendientes >= 1, 'hay verificaciones pendientes', `${pendientes} visibles`);
await page.locator('.verify-row .icon-button--ok').first().click();
await wait(300);
await toast('quedó verificada');
check(true, 'verificación de organización actualiza el estado');

await page.locator('.panel-tab', { hasText: 'Stock disponible' }).click();
await wait(300);
const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: /Exportar CSV/i }).click();
const download = await downloadPromise;
check(download.suggestedFilename().endsWith('.csv'), 'exportación CSV descarga un archivo', download.suggestedFilename());

// 9. Reset de la demo
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await wait(250);
await page.getByRole('button', { name: /Restaurar datos de demostración/i }).click();
await wait(600);
const sessionAfterReset = await page.evaluate(() => localStorage.getItem('replato.session.v1'));
check(sessionAfterReset === null, 'restaurar demo cierra la sesión');
check(errors.length === 0, 'sin errores de consola', errors.slice(0, 2).join(' | '));

await browser.close();
console.log(fallos ? `\n${fallos} comprobaciones fallaron.` : '\nTodas las comprobaciones pasaron.');
process.exit(fallos ? 1 : 0);
