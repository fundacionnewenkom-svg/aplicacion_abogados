const { chromium } = require('playwright');
const OUT = 'c:/Users/DELL/proyectosIA/aplicacion abogados/';

async function ss(page, name) {
  await page.screenshot({ path: OUT + name });
  console.log('✓', name);
}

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

  // Contrato
  await p.selectOption('select', 'indefinido');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Remuneración
  await p.locator('input[type="number"]').first().fill('700000');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Extras — horas y minutos
  const nums = await p.locator('input[type="number"]').all();
  if (nums[0]) await nums[0].fill('3');
  if (nums[1]) await nums[1].fill('45');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Beneficios — movilización > 50k
  await p.locator('input[type="number"]').first().fill('60000');
  await p.waitForTimeout(500);
  await p.click('button:has-text("No, trabajo en la misma región")');
  await p.waitForTimeout(400);
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Previsión — seleccionar por texto label
  const selects = await p.locator('select').all();
  if (selects[0]) await selects[0].selectOption('Capital');
  await p.waitForTimeout(200);
  if (selects[1]) await selects[1].selectOption('fonasa');
  await p.waitForTimeout(200);
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // NUEVO: Anticipos
  await ss(p, 'cambio-17-liq-anticipos.png');
  await p.click('button:has-text("Sí, recibí un anticipo")');
  await p.waitForTimeout(400);
  await ss(p, 'cambio-18-liq-anticipo-monto.png');
  await p.locator('input[type="number"]').last().fill('80000');
  await p.click('button:has-text("No"):nth-of-type(1)');
  await p.waitForTimeout(300);
  // Otros descuentos = No (el segundo par de botones)
  const noBtns = await p.locator('button:has-text("No")').all();
  if (noBtns.length > 0) await noBtns[noBtns.length - 1].click();
  await p.waitForTimeout(300);
  await ss(p, 'cambio-19-liq-anticipos-lleno.png');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // NUEVO: Asignación familiar
  await ss(p, 'cambio-20-liq-asignacion.png');
  await p.click('button:has-text("Sí, recibo asignación familiar")');
  await p.waitForTimeout(400);
  await p.locator('input[type="number"]').first().fill('2');
  await p.waitForTimeout(500);
  await ss(p, 'cambio-21-liq-asignacion-calculada.png');
  await p.click('button:has-text("Continuar")');
  await p.waitForTimeout(400);

  // Líquido
  await p.locator('input[type="number"]').first().fill('520000');
  await p.click('button:has-text("Calcular")');
  await p.waitForTimeout(1000);

  // Resultado liquidación simplificado
  await ss(p, 'cambio-22-liq-resultado-simple.png');

  await b.close();
  console.log('\n✅ Capturas restantes guardadas.');
})().catch(e => { console.error(e); process.exit(1); });
