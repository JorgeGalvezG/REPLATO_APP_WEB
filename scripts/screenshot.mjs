import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://localhost:5173';
const OUT = 'shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push(String(err)));

const wait = (ms = 1800) => page.waitForTimeout(ms);

async function shot(name, fullPage = false) {
  await wait(1600);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
  console.log('shot', name);
}

await page.goto(`${BASE}/#/`);
await shot('01-home-top');
await page.screenshot({ path: `${OUT}/01b-home-full.png`, fullPage: true });
console.log('shot 01b-home-full');

await page.goto(`${BASE}/#/como-funciona`);
await shot('02-how');

await page.goto(`${BASE}/#/ingresar`);
await shot('03-login');

await page.goto(`${BASE}/#/donacion/2`);
await shot('04-detail');

async function loginAs(id, panel) {
  await page.goto(`${BASE}/#/`);
  await page.evaluate((uid) => localStorage.setItem('replato.session.v1', JSON.stringify({ usuarioId: uid })), id);
  await page.reload();
  await wait(600);
  await page.goto(`${BASE}/#${panel}`);
  await wait(1200);
}

await loginAs(43, '/panel/organizacion');
await page.screenshot({ path: `${OUT}/05-org-resumen.png`, fullPage: true });
console.log('shot 05-org-resumen');
await page.locator('.panel-tab', { hasText: 'Mis solicitudes' }).click();
await shot('06-org-solicitudes');
await page.locator('.panel-tab', { hasText: 'Entregas' }).click();
await page.screenshot({ path: `${OUT}/07-org-entregas.png`, fullPage: true });
console.log('shot 07-org-entregas');
await page.locator('.panel-tab', { hasText: 'Flota' }).click();
await shot('08-org-flota');

await loginAs(6, '/panel/donante');
await page.screenshot({ path: `${OUT}/09-donor-resumen.png`, fullPage: true });
console.log('shot 09-donor-resumen');
await page.locator('.panel-tab', { hasText: 'Nueva donación' }).click();
await shot('10-donor-nueva');
await page.locator('.panel-tab', { hasText: 'Solicitudes recibidas' }).click();
await shot('11-donor-solicitudes');

await loginAs(1, '/panel/admin');
await page.screenshot({ path: `${OUT}/12-admin-resumen.png`, fullPage: true });
console.log('shot 12-admin-resumen');
await page.locator('.panel-tab', { hasText: 'Stock disponible' }).click();
await shot('13-admin-stock');
await page.locator('.panel-tab', { hasText: 'Por vencer' }).click();
await shot('14-admin-caducidad');
await page.locator('.panel-tab', { hasText: 'Organizaciones' }).click();
await page.screenshot({ path: `${OUT}/15-admin-orgs.png`, fullPage: true });
console.log('shot 15-admin-orgs');

const mobile = await context.newPage();
await mobile.setViewportSize({ width: 390, height: 844 });
await mobile.goto(`${BASE}/#/`);
await mobile.waitForTimeout(2200);
await mobile.screenshot({ path: `${OUT}/16-mobile-home.png`, fullPage: true });
console.log('shot 16-mobile-home');

console.log('ERRORS', errors.length ? errors : 'none');
await browser.close();
