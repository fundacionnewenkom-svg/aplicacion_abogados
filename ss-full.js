const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 480, height: 900 });

  // 1. HOME
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'full-01-home.png', fullPage: true });
  console.log('1 HOME');

  // 2. HOME hover finiquito
  const btns = await page.$$('button');
  await btns[0].hover();
  await page.waitForTimeout(350);
  await page.screenshot({ path: 'full-02-home-hover.png', fullPage: true });
  console.log('2 HOME HOVER');

  // 3. DEMO - Finiquito
  await page.goto('http://localhost:3000/demo', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'full-03-demo-fin.png', fullPage: true });
  console.log('3 DEMO FIN');

  // 4. DEMO - Liquidacion
  const demoBtns = await page.$$('button');
  await demoBtns[1].click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'full-04-demo-liq.png', fullPage: true });
  console.log('4 DEMO LIQ');

  // 5. DEMO - Planillas
  await demoBtns[2].click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'full-05-demo-pla.png', fullPage: true });
  console.log('5 DEMO PLA');

  // 6. LABORATORIO - botonera
  await page.goto('http://localhost:3000/laboratorio', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'full-06-lab-top.png', fullPage: true });
  console.log('6 LAB');

  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
