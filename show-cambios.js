// Capturas de las pantallas nuevas/modificadas
const { chromium } = require('playwright');
const path = require('path');

const BASE = 'http://localhost:3002';
const OUT  = 'c:/Users/DELL/proyectosIA/aplicacion abogados/';

async function ss(page, name) {
  await page.screenshot({ path: OUT + name, fullPage: false });
  console.log('✓', name);
}

(async () => {
  const browser = await chromium.launch();
  const ctx     = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page    = await ctx.newPage();

  // 1. Pantalla de inicio
  await page.goto(BASE);
  await page.waitForLoadState('networkidle');
  await ss(page, 'cambio-01-home.png');

  // ── FINIQUITO ──────────────────────────────────────────────────────────────

  // 2. Click en Finiquito
  await page.click('button:has-text("Calcular Finiquito")');
  await page.waitForTimeout(600);
  await ss(page, 'cambio-02-fin-upload.png');

  // 3. Saltar upload → tipo contrato
  await page.click('button:has-text("Continuar sin documentos")');
  await page.waitForTimeout(400);
  await ss(page, 'cambio-03-fin-contrato.png');

  // 4. Seleccionar indefinido y avanzar
  await page.selectOption('select', 'indefinido');
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // 5. Fechas
  await page.fill('input[type="date"]:first-of-type', '2020-03-01');
  await page.fill('input[type="date"]:last-of-type', '2025-05-10');
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // 6. Causal → avanzar varias pantallas hasta horas extra
  await page.selectOption('select', '161_1');
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // 7. Recibió carta
  await page.click('button:has-text("No")');
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // vacaciones
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // remuneración
  const inputs = await page.$$('input[type="number"], input[placeholder*="650"]');
  if (inputs[0]) await inputs[0].fill('800000');
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // 8. Pantalla horas extra CON minutos
  await ss(page, 'cambio-04-fin-horas-extra-minutos.png');

  // Activar horas extra fijas y sueltas
  const siButtons = await page.$$('button:has-text("Sí")');
  if (siButtons[0]) await siButtons[0].click();
  await page.waitForTimeout(200);
  if (siButtons[1]) await siButtons[1].click();
  await page.waitForTimeout(200);
  await ss(page, 'cambio-05-fin-horas-con-minutos.png');

  // Llenar horas y minutos
  const numInputs = await page.$$('input[type="number"]');
  for (let i = 0; i < numInputs.length && i < 4; i++) {
    const ph = await numInputs[i].getAttribute('placeholder');
    if (ph === '0') await numInputs[i].fill(i % 2 === 0 ? '10' : '30');
  }
  await ss(page, 'cambio-06-fin-horas-minutos-lleno.png');

  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // beneficios, prevision, finiquito firmado, planillas
  for (let i = 0; i < 4; i++) {
    await page.click('button:has-text("Continuar")');
    await page.waitForTimeout(300);
    if (i === 1) {
      await page.selectOption('select:first-of-type', 'Capital');
      await page.waitForTimeout(200);
    }
  }

  // 9. Paso nuevo: planillas (irregularidades)
  await ss(page, 'cambio-07-fin-planillas.png');
  await page.click('button:has-text("Sí, hay irregularidades")');
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(300);

  // 10. NUEVO paso: ¿ya le pagaron los días del último mes?
  await ss(page, 'cambio-08-fin-remuneracion-pagada.png');

  await browser.close();

  // ── LIQUIDACIÓN ────────────────────────────────────────────────────────────
  const browser2 = await chromium.launch();
  const ctx2     = await browser2.newContext({ viewport: { width: 390, height: 844 } });
  const page2    = await ctx2.newPage();

  await page2.goto(BASE);
  await page2.waitForLoadState('networkidle');
  await page2.click('button:has-text("Verificar Liquidación")');
  await page2.waitForTimeout(600);

  await page2.click('button:has-text("Continuar sin documentos")');
  await page2.waitForTimeout(400);

  // Contrato
  await page2.selectOption('select', 'indefinido');
  await page2.click('button:has-text("Continuar")');
  await page2.waitForTimeout(300);

  // Remuneración
  const sBase = await page2.$('input[placeholder*="650"]');
  if (sBase) await sBase.fill('700000');
  await page2.click('button:has-text("Continuar")');
  await page2.waitForTimeout(300);

  // 11. Pantalla extras CON minutos
  await ss(page2, 'cambio-09-liq-extras-minutos.png');

  const extraInputs = await page2.$$('input[type="number"]');
  if (extraInputs[0]) await extraInputs[0].fill('3');   // horas
  if (extraInputs[1]) await extraInputs[1].fill('45');  // minutos
  await ss(page2, 'cambio-10-liq-extras-minutos-lleno.png');
  await page2.click('button:has-text("Continuar")');
  await page2.waitForTimeout(300);

  // 12. Beneficios — sin alertas
  await ss(page2, 'cambio-11-liq-beneficios.png');

  // Poner movilización alta para ver alerta
  const movInput = await page2.$('input[placeholder="0"]:first-of-type');
  if (movInput) await movInput.fill('60000');
  await page2.waitForTimeout(400);
  await ss(page2, 'cambio-12-liq-beneficios-alerta-mov.png');

  // Responder preguntas de movilización
  const noBtn = await page2.$('button:has-text("No, trabajo en la misma región")');
  if (noBtn) { await noBtn.click(); await page2.waitForTimeout(300); }
  await ss(page2, 'cambio-13-liq-beneficios-alerta-50k.png');
  await page2.click('button:has-text("Continuar")');
  await page2.waitForTimeout(300);

  // Previsión
  await page2.selectOption('select:first-of-type', 'Capital');
  await page2.waitForTimeout(200);
  await page2.click('button:has-text("Continuar")');
  await page2.waitForTimeout(300);

  // 13. NUEVO paso: anticipos
  await ss(page2, 'cambio-14-liq-anticipos.png');
  await page2.click('button:has-text("Sí, recibí un anticipo")');
  await page2.waitForTimeout(300);
  await ss(page2, 'cambio-15-liq-anticipos-monto.png');
  const anticipo = await page2.$('input[placeholder*="100"]');
  if (anticipo) await anticipo.fill('50000');
  await page2.click('button:has-text("No", { exact: false })'); // otros descuentos = No
  await page2.waitForTimeout(300);
  await ss(page2, 'cambio-16-liq-anticipos-lleno.png');
  await page2.click('button:has-text("Continuar")');
  await page2.waitForTimeout(300);

  // 14. NUEVO paso: asignación familiar
  await ss(page2, 'cambio-17-liq-asignacion.png');
  await page2.click('button:has-text("Sí, recibo asignación familiar")');
  await page2.waitForTimeout(300);
  const cargas = await page2.$('input[placeholder*="2"]');
  if (cargas) await cargas.fill('2');
  await page2.waitForTimeout(400);
  await ss(page2, 'cambio-18-liq-asignacion-calculada.png');
  await page2.click('button:has-text("Continuar")');
  await page2.waitForTimeout(300);

  // Líquido
  const liq = await page2.$('input[placeholder*="820"]');
  if (liq) await liq.fill('580000');
  await page2.click('button:has-text("Calcular")');
  await page2.waitForTimeout(800);

  // 15. Resultado liquidación simplificado
  await ss(page2, 'cambio-19-liq-resultado-simple.png');

  await browser2.close();

  console.log('\n✅ Todas las capturas guardadas.');
})().catch(e => { console.error(e); process.exit(1); });
