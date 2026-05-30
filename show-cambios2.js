const { chromium } = require('playwright');
const OUT = 'c:/Users/DELL/proyectosIA/aplicacion abogados/';

async function ss(page, name) {
  await page.screenshot({ path: OUT + name });
  console.log('✓', name);
}

async function skip(page) {
  await page.click('text=Ingresar datos manualmente');
  await page.waitForTimeout(500);
}

async function next(page) {
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(400);
}

(async () => {
  // ── FINIQUITO ──────────────────────────────────────────────────────────────
  {
    const b   = await chromium.launch();
    const p   = await b.newPage();
    p.setDefaultTimeout(15000);
    await p.setViewportSize({ width: 390, height: 844 });

    // Home
    await p.goto('http://localhost:3002');
    await p.waitForLoadState('networkidle');
    await ss(p, 'cambio-01-home.png');

    // Entrar finiquito
    await p.click('button:has-text("Calcular Finiquito")');
    await p.waitForTimeout(600);
    await ss(p, 'cambio-02-fin-upload.png');

    // Skip upload
    await skip(p);
    await ss(p, 'cambio-03-fin-contrato.png');

    // Tipo contrato
    await p.selectOption('select', 'indefinido');
    await next(p);

    // Fechas
    const dates = await p.locator('input[type="date"]').all();
    await dates[0].fill('2020-03-01');
    await dates[1].fill('2025-05-10');
    await next(p);

    // Causal 161_1 (necesidades empresa)
    await p.selectOption('select', '161_1');
    await next(p);

    // Carta aviso (no → mes aviso aplica)
    await p.click('button:has-text("No")');
    await next(p);

    // Vacaciones (skip)
    await next(p);

    // Remuneración
    const sueldo = p.locator('input[type="number"]').first();
    await sueldo.fill('800000');
    await next(p);

    // ── Paso HORAS EXTRA (nuevo: campo minutos) ──────────────────────────
    await ss(p, 'cambio-04-fin-horas-extra.png');

    // Activar HE fijas
    const siBtns = await p.locator('button:has-text("Sí")').all();
    await siBtns[0].click();
    await p.waitForTimeout(300);
    await ss(p, 'cambio-05-fin-horas-con-campos-minutos.png');

    // Llenar horas y minutos fijas
    const allNum = await p.locator('input[type="number"]').all();
    if (allNum[0]) await allNum[0].fill('10');
    if (allNum[1]) await allNum[1].fill('30');

    // Activar HE sueltas
    const siBtns2 = await p.locator('button:has-text("Sí")').all();
    if (siBtns2[1]) await siBtns2[1].click();
    await p.waitForTimeout(300);
    const allNum2 = await p.locator('input[type="number"]').all();
    if (allNum2[2]) await allNum2[2].fill('5');
    if (allNum2[3]) await allNum2[3].fill('45');
    await ss(p, 'cambio-06-fin-horas-minutos-lleno.png');
    await next(p);

    // Beneficios
    const movInput = p.locator('input[type="number"]').first();
    await movInput.fill('25000');
    await next(p);

    // Previsión
    await p.selectOption('select', 'Capital');
    await p.waitForTimeout(200);
    await p.locator('select').last().selectOption('fonasa');
    await next(p);

    // Finiquito firmado
    await next(p);

    // Planillas — irregularidades
    await p.click('button:has-text("Sí, hay irregularidades")');
    await ss(p, 'cambio-07-fin-planillas-irr.png');
    await next(p);

    // ── NUEVO PASO: ¿ya le pagaron los días del último mes? ──────────────
    await ss(p, 'cambio-08-fin-remuneracion-pagada.png');
    await p.click('button:has-text("No — aún no me los han pagado")');
    await ss(p, 'cambio-09-fin-remuneracion-seleccion.png');
    await p.click('button:has-text("Calcular")');
    await p.waitForTimeout(800);

    // ── Resultado finiquito simplificado ─────────────────────────────────
    await ss(p, 'cambio-10-fin-resultado-simple.png');

    await b.close();
  }

  // ── LIQUIDACIÓN ────────────────────────────────────────────────────────────
  {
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
    await next(p);

    // Remuneración
    const sueldo = p.locator('input[type="number"]').first();
    await sueldo.fill('700000');
    await next(p);

    // ── Extras CON minutos ────────────────────────────────────────────────
    await ss(p, 'cambio-11-liq-extras-minutos.png');
    const nums = await p.locator('input[type="number"]').all();
    if (nums[0]) await nums[0].fill('3');   // horas
    if (nums[1]) await nums[1].fill('45');  // minutos
    await ss(p, 'cambio-12-liq-extras-minutos-lleno.png');
    await next(p);

    // ── Beneficios + alerta movilización ─────────────────────────────────
    await ss(p, 'cambio-13-liq-beneficios.png');

    // Poner movilización > 50k para ver alerta
    const inputs = await p.locator('input[type="number"]').all();
    await inputs[0].fill('60000');
    await p.waitForTimeout(500);
    await ss(p, 'cambio-14-liq-mov-alerta-aparece.png');

    // Responder: NO viajo a otra región → debe aparecer aviso > $50.000
    await p.click('button:has-text("No, trabajo en la misma región")');
    await p.waitForTimeout(400);
    await ss(p, 'cambio-15-liq-mov-aviso-50k.png');

    // Colación alta
    await inputs[1].fill('35000');
    await p.waitForTimeout(300);
    await ss(p, 'cambio-16-liq-colacion-alta.png');

    await next(p);

    // Previsión
    const prevSels = await p.locator('select').all();
    if (prevSels[0]) await prevSels[0].selectOption('Capital');
    await p.waitForTimeout(200);
    if (prevSels[1]) await prevSels[1].selectOption('fonasa');
    await p.waitForTimeout(200);
    await next(p);

    // ── NUEVO PASO: Anticipos / descuentos ────────────────────────────────
    await ss(p, 'cambio-17-liq-anticipos.png');
    await p.click('button:has-text("Sí, recibí un anticipo")');
    await p.waitForTimeout(400);
    await ss(p, 'cambio-18-liq-anticipo-monto.png');
    const anticipo = p.locator('input[type="number"]').last();
    await anticipo.fill('80000');
    await p.click('button:has-text("No"):last-of-type');
    await p.waitForTimeout(300);
    await ss(p, 'cambio-19-liq-anticipos-lleno.png');
    await next(p);

    // ── NUEVO PASO: Asignación familiar ──────────────────────────────────
    await ss(p, 'cambio-20-liq-asignacion.png');
    await p.click('button:has-text("Sí, recibo asignación familiar")');
    await p.waitForTimeout(400);
    const cargasInput = p.locator('input[type="number"]').first();
    await cargasInput.fill('2');
    await p.waitForTimeout(500);
    await ss(p, 'cambio-21-liq-asignacion-calculada.png');
    await next(p);

    // Líquido recibido
    const liq = p.locator('input[type="number"]').first();
    await liq.fill('520000');
    await p.click('button:has-text("Calcular")');
    await p.waitForTimeout(800);

    // ── Resultado liquidación simplificado ────────────────────────────────
    await ss(p, 'cambio-22-liq-resultado-simple.png');

    await b.close();
  }

  console.log('\n✅ Todas las capturas guardadas.');
})().catch(e => { console.error(e); process.exit(1); });
