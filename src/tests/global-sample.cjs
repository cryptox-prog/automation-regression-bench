const { chromium } = require('playwright-core');
const path = require('node:path'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--no-sandbox'],
  });
  try {
    for (const width of [380, 1120]) {
      const page = await browser.newPage({ viewport: { width, height: 840 } });
      const requests = [],
        errors = [];
      page.on('request', (r) => {
        if (!r.url().startsWith('file:')) requests.push(r.url());
      });
      page.on('pageerror', (e) => errors.push(e.message));
      page.setDefaultTimeout(5000);
      await page.goto('file://' + path.resolve('static/bridge-probe/dist/index.html'));
      await page.getByRole('button', { name: 'Try sample investigation' }).press('Enter');
      await page.getByRole('heading', { name: 'Only accepted tasks reached Done' }).waitFor();
      await page.getByRole('button', { name: 'See the regression →' }).press('Enter');
      await page.getByRole('heading', { name: 'Regression detected' }).waitFor();
      await page.locator('.outcomes summary').last().press('Enter');
      await page.getByText('Unchanged', { exact: true }).waitFor();
      await page.getByRole('button', { name: 'See the recovery →' }).press('Enter');
      await page.getByRole('heading', { name: 'Tested expectations satisfied' }).waitFor();
      assert.equal(await page.locator('.outcomes summary').count(), 2);
      await page.locator('.outcomes summary').last().press('Enter');
      await page
        .locator('.outcomes details[open]')
        .getByText(/Captured .* after the edit response/)
        .waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.getByRole('button', { name: 'Regression', exact: true }).click();
      await page.getByRole('heading', { name: 'Regression detected' }).waitFor();
      await page.getByRole('button', { name: 'Back to overview' }).click();
      await page.getByText('Test your own automation').waitFor();
      assert.deepEqual(requests, []);
      assert.deepEqual(errors, []);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.screenshot({ path: 'evidence/browser/' + width + '-global.png', fullPage: true });
      console.log(width + 'px standalone sample passed, zero remote requests');
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
