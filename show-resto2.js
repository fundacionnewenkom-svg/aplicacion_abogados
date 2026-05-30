const { chromium } = require('playwright');
const OUT = 'c:/Users/DELL/proyectosIA/aplicacion abogados/';
async function ss(p, n) { await p.screenshot({ path: OUT + n }); console.log('✓', n); }

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.setDefaultTimeout(15000);
  await p.setViewportSize({ width: 390, height: 844 });

  await p.goto('http://localhost:3002');
  await p.waitForLoadState('networkidle');
  await p.click('button:has-text("Verificar Liquidación")');
  await p.waitForTimeout(600);
  await p.click('text=Ingresar datos manualmente');
  await p.waitForTimeout(500);

  await p.selectOption('select', 'indefinido');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  await p.locator('input[type="number"]').first().fill('700000');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  const nums = await p.locator('input[type="number"]').all();
  if (nums[0]) await nums[0].fill('3');
  if (nums[1]) await nums[1].fill('45');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  await p.locator('input[type="number"]').first().fill('60000');
  await p.waitForTimeout(500);
  await p.click('button:has-text("No, trabajo en la misma región")');
  await p.waitForTimeout(400);
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  const sels = await p.locator('select').all();
  if (sels[0]) await sels[0].selectOption('Capital');
  await p.waitForTimeout(200);
  if (sels[1]) await sels[1].selectOption('fonasa');
  await p.waitForTimeout(200);
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Anticipos — capturar y llenar
  await ss(p, 'cambio-17-liq-anticipos.png');
  await p.click('button:has-text("Sí, recibí un anticipo")');
  await p.waitForTimeout(400);
  await p.locator('input[type="number"]').last().fill('80000');
  // Otros descuentos: clic en el segundo botón "No"
  await p.locator('button').filter({ hasText: /^No$/ }).last().click();
  await p.waitForTimeout(400);
  await ss(p, 'cambio-19-liq-anticipos-lleno.png');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Asignación familiar
  await ss(p, 'cambio-20-liq-asignacion.png');
  await p.click('button:has-text("Sí, recibo asignación familiar")');
  await p.waitForTimeout(400);
  await p.locator('input[type="number"]').first().fill('2');
  await p.waitForTimeout(600);
  await ss(p, 'cambio-21-liq-asignacion-calculada.png');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Líquido y calcular
  await p.locator('input[type="number"]').first().fill('520000');
  await p.click('button:has-text("Calcular")');
  await p.waitForTimeout(1000);
  await ss(p, 'cambio-22-liq-resultado-simple.png');

  await b.close();
  console.log('\n✅ Listo.');
})().catch(e => { console.error(e); process.exit(1); });
