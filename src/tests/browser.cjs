const { chromium } = require('playwright-core');
const webpack = require('webpack'),
  path = require('node:path'),
  fs = require('node:fs');
const { setup, cat, raw } = require('./guided-fixture.cjs');
const assert = require('node:assert/strict');
const { enqueue, drive, jobStatus } = require('../.rest-build/src/background');
const out = fs.mkdtempSync('/tmp/bench-ui-');
const evidence = path.resolve('evidence/browser');
fs.mkdirSync(evidence, { recursive: true });
for (const file of ['index.html', 'styles.css'])
  fs.copyFileSync('static/bench/' + file, out + '/' + file);
async function run() {
  await new Promise((ok, fail) =>
    webpack(
      {
        mode: 'production',
        optimization: { minimize: false },
        context: path.resolve('static/bench'),
        entry: './main.js',
        output: { path: out, filename: 'main.js' },
        resolve: { alias: { '@forge/bridge': path.resolve('tests/browser-bridge.cjs') } },
      },
      (e, s) => (e || s.hasErrors() ? fail(e || s.toString()) : ok()),
    ),
  );
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: ['--no-sandbox'],
  });
  try {
    // Embed the project build in a fixed-size frame to exercise loading, access failures and unsupported input.
    const host = await browser.newPage({ viewport: { width: 1360, height: 800 } });
    fs.writeFileSync(
      out + '/host.html',
      '<iframe width="920" height="600" src="index.html"></iframe>',
    );
    let deny = true;
    await host.exposeFunction('benchInvoke', async (p) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return deny
        ? { error: 'Project access unavailable.' }
        : p.op === 'list'
          ? { revisions: [], plans: [] }
          : { types: [] };
    });
    await host.goto('file://' + out + '/host.html');
    const frame = host.frameLocator('iframe');
    await frame.getByText('Checking Jira…').waitFor({ timeout: 3000 });
    await frame.getByRole('alert').waitFor();
    await host.screenshot({ path: evidence + '/frame-access.png' });
    deny = false;
    await frame.getByRole('button', { name: 'Reload' }).click();
    await frame.getByRole('alert').waitFor({ state: 'hidden' });
    await frame.getByRole('button', { name: 'Automation Versions', exact: true }).click();
    await frame.getByText('Checking Jira…').waitFor({ state: 'hidden' });
    await frame.locator('input[type=file]').setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{}'),
    });
    await frame.getByRole('alert').waitFor();
    await host.screenshot({ path: evidence + '/frame-unsupported.png' });
    await host.close();
    // Check the responsive switch in a cross-origin frame with synthetic project metadata.
    const clipboard = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const outer = await clipboard.newPage();
    await outer.route('https://host.test/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<iframe width="1020" height="620" allow="clipboard-write; clipboard-read" src="https://bench.test/index.html"></iframe>',
      }),
    );
    await outer.route('https://bench.test/**', (route) =>
      route.fulfill({ path: path.join(out, path.basename(route.request().url())) }),
    );
    let saved;
    await outer.exposeFunction('benchInvoke', async (p) =>
      saved
        ? p.action === 'discover-types'
          ? { types: [{ id: '12', label: 'Bug' }] }
          : p.action === 'discover-fields'
            ? { catalogue: cat }
            : saved.call(p)
        : p.op === 'list'
          ? { revisions: [], plans: [], scope: { projectKey: 'LAB' } }
          : { types: [], projectName: 'Sandbox' },
    );
    await outer.goto('https://host.test/');
    const app = outer.frameLocator('iframe');
    await app.getByText('Sandbox · LAB').waitFor({ timeout: 10000 });
    await app.getByRole('navigation').waitFor();
    await outer.locator('iframe').evaluate((el) => (el.width = '390'));
    await app.locator('.compactNav select').waitFor();

    await Promise.all(
      [380, 920, 1120].map(async (width) => {
        let calls = 0;
        const page = await browser.newPage({ viewport: { width, height: 650 } }),
          s = setup(),
          errors = [];
        page.setDefaultTimeout(6000);
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('dialog', (dialog) => dialog.accept());
        await page.exposeFunction('benchInvoke', async (p) => {
          calls++;
          if (p.action === 'discover-types')
            return {
              types: [
                { id: '10', label: 'Epic' },
                { id: '12', label: 'Bug' },
              ],
            };
          if (p.action === 'discover-fields')
            return { catalogue: p.issueTypeId === '10' ? { ...cat, fields: [] } : cat };
          if (p.op === 'admit') {
            await s.call(p);
            await enqueue(
              s.db,
              { n: p.n, revision: p.revision, scope: {}, owner: 'test' },
              'private',
              async (d) => {
                await drive(
                  s.db,
                  d,
                  async (job) =>
                    s.call({ op: 'tick', jobId: d.id, revision: job.revision, n: p.n }),
                  async () => {},
                  async (ms) => {
                    const events = [...s.rows].filter(([k]) => k.includes(':event:'));
                    events.at(-1)[1].time -= ms;
                  },
                );
              },
            );
            return {};
          }
          if (p.op === 'view') return { ...(await s.call(p)), ...(await jobStatus(s.db, p.n)) };
          try {
            return await s.call(p);
          } catch (e) {
            console.log(e.message);
            return { error: e.message };
          }
        });
        await page.addInitScript(() => {
          Object.defineProperty(navigator, 'clipboard', {
            value: {
              write: async (items) => {
                window.copied = await (await items[0].getType('text/plain')).text();
              },
              writeText: async (text) => {
                window.copied = text;
              },
            },
          });
          window.open = (path) => {
            window.lastPath = path;
          };
        });
        await page.goto('file://' + out + '/index.html');
        const button = (name) => page.getByRole('button', { name, exact: true }).first();
        const click = async (name) =>
          width === 380 && ['Automation Versions', 'Test Environment'].includes(name)
            ? page.locator('.compactNav select').selectOption({ label: name })
            : button(name).click({ timeout: 12000 });
        const shot = async (name) => {
          await page.waitForTimeout(150);
          assert.deepEqual(errors, []);
          assert.equal(await page.locator('[role=alert]').count(), 0);
          assert.ok(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            name + ' overflow',
          );
          await page.screenshot({
            path: evidence + '/' + width + '-' + name + '.png',
            fullPage: true,
          });
        };
        await button('Continue to Automation Versions →').waitFor({ timeout: 12000 });
        await page.keyboard.press('Tab');
        await shot('overview');
        const before = calls;
        await click('Try sample investigation');
        await shot('sample-original');
        await click('See the regression →');
        await shot('sample');
        await click('Chained change');
        const arrow = async () => {
          await page.waitForTimeout(200);
          return page
            .locator('.outcomes .arrow')
            .first()
            .evaluate((el) => getComputedStyle(el).transform);
        };
        assert.equal(await arrow(), 'none');
        await page.locator('.investigation summary').first().click();
        assert.notEqual(await arrow(), 'none');
        await shot('history');
        await page.locator('.investigation summary').first().click();
        assert.equal(await arrow(), 'none');
        await click('See the recovery →');
        await page.getByRole('heading', { name: 'Tested expectations satisfied' }).waitFor();
        await page.locator('.outcomes summary').last().click();
        await shot('sample-recovery');
        const sampleReport = page.waitForEvent('download');
        await click('Export change review');
        assert.match(
          fs.readFileSync(await (await sampleReport).path(), 'utf8'),
          /Independent native replay/,
        );
        assert.equal(calls, before);
        assert.equal(s.writes.length, 0);
        await click('Back to workspace');
        await click('Test Environment');
        await shot('environment');
        await click('Clear session');
        await click('Confirm reset');
        assert.equal(await page.getByRole('button', { name: 'Move project to trash' }).count(), 0);
        await click('Automation Versions');
        await shot('upload');
        if (!process.env.UPLOAD_ONLY) {
          const input = JSON.parse(raw),
            [rule, receiver] = input.rules;
          const condition = structuredClone(receiver.components[1]);
          const measure = structuredClone(rule.components[0]);
          measure.value.operations[0].value = { type: 'SMART', value: '{{issue.priority.name}}' };
          const arm = (conditions, action) => ({
            type: 'jira.condition.if.block',
            value: { conditionMatchType: 'ALL' },
            conditions,
            children: [action],
          });
          rule.components = [
            {
              type: 'jira.condition.container.block',
              value: null,
              children: [arm([condition], measure), arm([], rule.components[0])],
            },
          ];
          input.rules = [rule];
          await page.locator('input[type=file]').setInputFiles({
            name: 'branch.json',
            mimeType: 'application/json',
            buffer: Buffer.from(JSON.stringify(input)),
          });
          await page.locator('.rule-list input').first().check();
          await click('Check compatibility');
          await page.getByLabel('Match conditions').selectOption('ANY');
          await page
            .locator('.nativeEditor textarea')
            .first()
            .fill('{{#if(issue.duedate)}}Low{{else}}High{{/}}');
          await shot('branch');
          await click('Save revision');
          await page.getByText('Version saved').waitFor();
          const tree = JSON.parse(s.rows.get('guided:revision:1').raw).rules[0].components[0];
          assert.equal(tree.children[0].value.conditionMatchType, 'ANY');
          assert.match(
            tree.children[0].children[0].value.operations[0].value.value,
            /issue.duedate/,
          );
          assert.equal(tree.children.length, 2);
          assert.equal(s.writes.length, 0);
          s.rows.clear();
          await page.reload();
          await click('Automation Versions');
        }
        if (width === 380) {
          const chooser = page.waitForEvent('filechooser');
          await button('Choose JSON file').press('Enter');
          await (
            await chooser
          ).setFiles({ name: 'test.json', mimeType: 'application/json', buffer: Buffer.from(raw) });
        } else {
          const dataTransfer = await page.evaluateHandle((raw) => {
            const dt = new DataTransfer();
            dt.items.add(new File([raw], 'test.json', { type: 'application/json' }));
            return dt;
          }, raw);
          await page.locator('.upload').dispatchEvent('dragover', { dataTransfer });
          await page.locator('.upload').dispatchEvent('drop', { dataTransfer });
        }
        await page.getByLabel('Search rules').waitFor({ timeout: 12000 });
        await page.locator('.rule-list input').first().check();
        await page.getByRole('button', { name: /Include related rules/ }).click();
        await click('Check compatibility');
        await page.getByLabel('Revision name').waitFor({ timeout: 12000 });
        await click('Test Environment');
        assert.equal(
          await page.getByLabel('Work type', { exact: false }).first().inputValue(),
          '12',
        );
        await click('Automation Versions');
        if (process.env.UPLOAD_ONLY) {
          await page.close();
          console.log(width + 'px upload passed');
          return;
        }
        await page.getByLabel('Revision name').fill('Delivery checks ' + 'wide'.repeat(25));
        await click('Save revision');
        await click('Edit baseline as candidate');
        await page.locator('article').nth(1).getByText('Remove', { exact: true }).nth(1).click();
        await page.getByLabel('Revision name').fill('Simplify approval');
        await shot('editor');
        await click('Save revision');
        await shot('versions');
        await page.getByText('Version library', { exact: false }).first().click();
        await page.getByLabel('New display name').fill('Delivery checks ' + 'wide'.repeat(25));
        await click('Rename');
        await page
          .locator('option')
          .filter({ hasText: 'v2 · ' })
          .first()
          .waitFor({ state: 'attached' });
        await page.getByText('Version library', { exact: false }).first().click();
        await page.locator('.coverage select').first().selectOption('pairwise');
        await page.getByLabel('Test budget').selectOption('3');
        await click('Generate tests →');
        await button('Review test plan →').waitFor();
        assert.equal(await page.locator('.grid.choices button').count(), 3);
        await shot('pairwise');
        if (width === 1120) {
          for (let i = 3; i < 49; i++) await button('+ New test case').evaluate((el) => el.click());
          assert.equal(await page.locator('.choices button').count(), 49);
          await click('+ New test case');
          const picker = page
            .locator('select')
            .filter({ has: page.locator('option[value="49"]') })
            .first();
          await picker.selectOption('0');
          assert.equal(await picker.locator('option').count(), 50);
          await shot('large-picker');
        }
        await page.locator('.coverage select').first().selectOption('focused');
        await page.getByLabel('Test budget').selectOption('16');
        await click('Regenerate');
        await click('Discard changes');
        await click('Generate tests');
        await button('Review test plan →').waitFor({ timeout: 12000 });
        await shot('scenarios');
        await click('Dismiss suggestions');
        await click('Show suggestions');
        await click('Use expectation');
        const expected = page.getByLabel('Required expectation');
        assert.equal(await expected.inputValue(), 'forbid');
        const status = page.getByLabel('Status value');
        assert.equal(await status.inputValue(), '10001');
        await status.selectOption('10009');
        assert.equal(await status.inputValue(), '10009');
        await expected.selectOption('observe');
        if (width === 920) {
          await page.evaluate(() => window.scrollTo(0, 120));
          await page
            .getByRole('button', { name: 'Test Plans', exact: true })
            .evaluate((el) => el.click());
          await page
            .getByRole('button', { name: 'Test Cases', exact: true })
            .evaluate((el) => el.click());
          await page.waitForFunction(() => window.scrollY === 120);
        }
        await click('Review test plan →');
        await click('None');
        await page.locator('.card input[type=checkbox]').first().check();
        await shot('suites');
        const positions = await page
          .locator('.planRow > button')
          .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().left));
        assert.equal(new Set(positions).size, 1);
        await click('Save plan and prepare execution →');
        await button('Run baseline').waitFor({ timeout: 12000 });
        await shot('runs');
        await click('Open global automation ↗');
        assert.equal(
          await page.evaluate(() => window.lastPath),
          '/jira/settings/automation#/rule-list',
        );
        for (const lane of ['baseline', 'candidate']) {
          await button('Run ' + lane).waitFor({ timeout: 14000 });
          if (lane === 'candidate')
            await page
              .getByText('Original run complete — awaiting candidate activation', { exact: true })
              .waitFor();
          await page.getByRole('checkbox').check();
          await click('Run ' + lane);
        }
        await page.getByText('Unchanged', { exact: true }).waitFor({ timeout: 14000 });
        await shot('results');
        await click('Copy timeline');
        await page.waitForFunction(() => window.copied?.includes('LAB-2'));
        assert.ok(!(await page.evaluate(() => window.copied)).includes('Regression Bench '));
        await click('Copy investigation');
        await page.waitForFunction(() => window.copied?.includes('Human review'));
        await page.evaluate(() => {
          navigator.clipboard.write = navigator.clipboard.writeText = async () => {
            throw Error();
          };
          document.execCommand = () => false;
        });
        await click('Copy timeline');
        await page.locator('textarea[aria-label="Copy timeline"]').waitFor();
        await click('Close');
        await page.locator('.outcomes summary').first().click();
        await click('LAB-1 ↗');
        assert.equal(await page.evaluate(() => window.lastPath), '/browse/LAB-1');
        assert.equal(s.writes.length, 4);
        const download = page.waitForEvent('download');
        await click('Export change review');
        assert.match(
          fs.readFileSync(await (await download).path(), 'utf8'),
          /test.invalid\/browse\/LAB-1/,
        );
        await click('Prepare recovery check');
        await page.getByRole('checkbox').check();
        await click('Run recovery');
        await page.getByText('Matches original', { exact: true }).waitFor({ timeout: 13000 });
        if (width === 1120) saved = s;
        assert.equal(s.writes.length, 6);
        await shot('recovery');
        await page.close();
        console.log(width + 'px passed');
      }),
    );
    if (saved) {
      await outer.locator('iframe').evaluate((el) => (el.width = '1020'));
      await outer.reload();
      await outer.bringToFront();
      await app.getByRole('button', { name: 'Results', exact: true }).click();
      for (const [label, needle] of [
        ['Copy timeline', 'LAB-3'],
        ['Copy investigation', 'Human review'],
      ]) {
        const button = app.getByRole('button', { name: label, exact: true });
        await button.click();
        await button.locator('..').getByText('Copied', { exact: true }).waitFor({ timeout: 6000 });
        assert.ok((await outer.evaluate(() => navigator.clipboard.readText())).includes(needle));
        console.log(label + ' verified in cross-origin Chromium iframe');
      }
    }
    await clipboard.close();
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
