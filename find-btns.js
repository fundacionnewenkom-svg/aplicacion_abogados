const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.setDefaultTimeout(10000);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto('http://localhost:3002');
  await p.waitForLoadState('networkidle');
  await p.click('button:has-text("Calcular Finiquito")');
  await p.waitForTimeout(1000);
  const btns = await p.locator('button, a').allTextContents();
  console.log(JSON.stringify(btns));
  await b.close();
})();
