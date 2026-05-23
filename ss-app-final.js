const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 480, height: 900 });

  // Home
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'app-01-home.png', fullPage: true });
  console.log('HOME OK');

  // Click Verificar Liquidación
  const btns = await page.$$('button');
  await btns[1].click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'app-02-liq-foto.png', fullPage: true });
  console.log('LIQ FOTO OK');

  // Skip foto -> ir al form
  const skipBtn = await page.$('button:has-text("manualmente")');
  if (skipBtn) { await skipBtn.click(); await page.waitForTimeout(400); }
  await page.screenshot({ path: 'app-03-liq-form.png', fullPage: true });
  console.log('LIQ FORM OK');

  // Finiquito wizard paso 1
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const btns2 = await page.$$('button');
  await btns2[0].click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'app-04-fin-step1.png', fullPage: true });
  console.log('FIN STEP1 OK');

  // Planillas
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const btns3 = await page.$$('button');
  await btns3[2].click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'app-05-pla.png', fullPage: true });
  console.log('PLA OK');

  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
