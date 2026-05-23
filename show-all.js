const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 480, height: 900 });

  // 1. HOME
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'show-01-home.png', fullPage: true });

  // 2. HOME hover Liquidacion (verde)
  const btns = await page.$$('button');
  await btns[1].hover();
  await page.waitForTimeout(350);
  await page.screenshot({ path: 'show-02-hover-liq.png', fullPage: true });

  // 3. Liquidacion foto
  await btns[1].click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'show-03-liq-foto.png', fullPage: true });

  // 4. Form manual
  await page.click('button:has-text("manualmente")');
  await page.waitForTimeout(400);
  const allInputs = await page.$$('input');
  await allInputs[0].fill('750000');
  const sels = await page.$$('select');
  await sels[0].selectOption('Capital');
  await sels[1].selectOption('fonasa');
  const allInputs2 = await page.$$('input');
  await allInputs2[allInputs2.length - 1].fill('680000');
  await page.screenshot({ path: 'show-04-liq-form.png', fullPage: true });

  // 5. Resultado liquidacion
  await page.click('button:has-text("Calcular")');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'show-05-liq-result.png', fullPage: true });

  // 6. Finiquito step 1
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.$$eval('button', bs => bs[0].click());
  await page.waitForTimeout(400);
  const dateInputs = await page.$$('input[type="date"]');
  await dateInputs[0].fill('2019-03-15');
  await dateInputs[1].fill('2024-05-10');
  const sels2 = await page.$$('select');
  await sels2[0].selectOption('despido_injustificado');
  await page.screenshot({ path: 'show-06-fin-step1.png', fullPage: true });

  // 7. Finiquito step 2
  await page.click('button:has-text("Continuar")');
  await page.waitForTimeout(400);
  const numInputs = await page.$$('input[type="number"]');
  await numInputs[0].fill('680000');
  await page.screenshot({ path: 'show-07-fin-step2.png', fullPage: true });

  // 8. Resultado finiquito
  await page.click('button:has-text("Calcular")');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'show-08-fin-result.png', fullPage: true });

  // 9. Planillas form
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.$$eval('button', bs => bs[2].click());
  await page.waitForTimeout(400);
  const ni = await page.$$('input[type="number"]');
  await ni[0].fill('820000');
  const sl = await page.$$('select');
  await sl[0].selectOption('Habitat');
  await sl[1].selectOption('fonasa');
  await ni[1].fill('75000');
  await ni[2].fill('52500');
  await sl[2].selectOption('si');
  await page.waitForTimeout(300);
  const di2 = await page.$$('input[type="date"]');
  if (di2[0]) await di2[0].fill('2024-04-01');
  await page.screenshot({ path: 'show-09-pla-form.png', fullPage: true });

  // 10. Resultado planillas
  await page.click('button:has-text("Calcular")');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'show-10-pla-result.png', fullPage: true });

  await browser.close();
  console.log('ALL DONE');
})().catch(e => { console.error(e.message); process.exit(1); });
