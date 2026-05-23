const { chromium } = require('./node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 480, height: 960 });

  await page.goto('http://localhost:3000/laboratorio', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  // Screenshot completo (botonera)
  await page.screenshot({ path: 'ss-lab-botones.png', clip: { x:0, y:0, width:480, height:960 } });
  console.log('BOTONES OK');

  // Scroll para ver la zona de subida
  await page.evaluate(() => window.scrollTo(0, 1400));
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'ss-lab-upload.png', clip: { x:0, y:0, width:480, height:960 } });
  console.log('UPLOAD OK');

  await browser.close();
})().catch(e => { console.error(e.message); process.exit(1); });
