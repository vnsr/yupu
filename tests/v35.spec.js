// 3.5 "Friendlier": fixes and small helpers found in a UX review.
const { test, expect } = require('@playwright/test');
const { sampleState, openApp, tabTo, H, DAY } = require('./helpers');

// A fixed afternoon, so naps, ruler labels and "yesterday" don't depend on when the tests run.
const NOON = () => { const d = new Date(); d.setHours(15, 20, 0, 0); return d.getTime(); };
async function at(page, ts) { await page.clock.install({ time: ts }); }

test('the diaper tray is brought into view above the tab bar', async ({ page }) => {
  await at(page, NOON());
  await openApp(page, sampleState());
  await page.click('#main [data-act="tray"]');
  const tray = page.locator('#main .tray');
  await expect(tray).toBeVisible();
  await page.waitForTimeout(700);
  const tb = await tray.boundingBox(), nav = await page.locator('#tabs').boundingBox();
  expect(tb.y + tb.height).toBeLessThanOrEqual(nav.y + 1);
});

test('while a timer runs, the quick buttons come before the day ring', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  await openApp(page, sampleState({ active: { nurse: null, sleep: { id: 'run', start: n - 30 * 6e4 } } }));
  const order = await page.evaluate(() => { const m = document.querySelector('#main'); return [m.querySelector('.acts'), m.querySelector('.ring-wrap')].map(el => [...m.children].indexOf(el)); });
  expect(order[0]).toBeLessThan(order[1]);
});

test('nap hint says a nap is due once the usual time has passed', async ({ page }) => {
  const n = NOON(), d0 = new Date(n); d0.setHours(0, 0, 0, 0);
  const ev = [];
  for (let k = 0; k < 7; k++) {
    const day = d0.getTime() - k * DAY;
    ev.push({ id: `a${k}`, type: 'sleep', start: day + 7 * H, end: day + 9 * H, data: {} });
    ev.push({ id: `b${k}`, type: 'sleep', start: day + 11 * H, end: day + 12 * H, data: {} });
    if (k) ev.push({ id: `c${k}`, type: 'sleep', start: day + 14 * H, end: day + 15 * H, data: {} });
  }
  await at(page, n);
  await openApp(page, sampleState({ events: ev }));
  // Awake since 12:00, usually naps after about 2h: due since 14:00.
  await expect(page.locator('.since .hint.due')).toContainText('nap due: usually naps after about 2h 00m');
});

test('Today totals use the singular for one', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  await openApp(page, sampleState({ events: [
    { id: 'w', type: 'diaper', start: n - H, data: { kind: 'wet' } },
    { id: 'd', type: 'diaper', start: n - 2 * H, data: { kind: 'dirty' } },
    { id: 's', type: 'solids', start: n - 3 * H, data: { food: 'Pear' } },
  ] }));
  const tot = page.locator('.totals');
  await expect(tot).toContainText('wet diaper');
  await expect(tot).not.toContainText('wet diapers');
  await expect(tot).toContainText('dirty diaper, 1 solids meal');
});

test('recent foods are chips that fill the food and its last amount', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  await openApp(page, sampleState({ events: [{ id: 'f1', type: 'solids', start: n - DAY, data: { food: 'Avocado', amount: 3, unit: 'tbsp', reaction: 'loved' } }] }));
  await page.evaluate(() => openEditor('solids'));
  await page.click('#sheet [data-act="food-name"][data-v="Avocado"]');
  await expect(page.locator('#f-food')).toHaveValue('Avocado');
  await expect(page.locator('#f-amt')).toHaveValue('3');
  await expect(page.locator('#f-unit')).toHaveValue('tbsp');
});

test('a new bottle starts from the last bottle on either phone', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  await openApp(page, sampleState({ events: [{ id: 'b1', type: 'bottle', start: n - H, by: 'Phone B', data: { ml: 160, kind: 'formula' } }] }));
  await page.evaluate(() => openEditor('bottle'));
  await expect(page.locator('#f-ml')).toHaveValue('160');
  await expect(page.locator('#f-kind')).toHaveValue('formula');
});

test('History shows how long the baby was awake before each sleep', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  await openApp(page, sampleState({ events: [
    { id: 's1', type: 'sleep', start: n - 6 * H, end: n - 5 * H, data: {} },
    { id: 's2', type: 'sleep', start: n - 3 * H, end: n - 2 * H, data: {} },
  ] }));
  await tabTo(page, 'history');
  await expect(page.locator('[data-key="s2"] .wake')).toHaveText('awake 2h 00m before');
});

test('Foods → Recent names the day for older entries', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  await openApp(page, sampleState({ events: [{ id: 'f1', type: 'solids', start: n - DAY, data: { food: 'Pear' } }] }));
  await tabTo(page, 'foods');
  await expect(page.locator('[data-key="f1"] time')).toContainText('Yesterday');
});

test('Growth shows the change since the previous measurement', async ({ page }) => {
  const n = NOON(), dob = new Date(n - 120 * DAY).toISOString().slice(0, 10);
  await at(page, n);
  const s = sampleState({ events: [
    { id: 'g1', type: 'growth', start: n - 50 * DAY, data: { kg: 5.4 } },
    { id: 'g2', type: 'growth', start: n - 22 * DAY, data: { kg: 6.0 } },
  ] });
  s.settings.dob = dob;
  await openApp(page, s);
  await tabTo(page, 'growth');
  await expect(page.locator('.gvel')).toContainText('+600 g in 4 weeks (about 150 g a week)');
});

test('the time ruler keeps the "now" label clear', async ({ page }) => {
  await at(page, NOON());
  await openApp(page, sampleState());
  await page.evaluate(() => openEditor('bottle'));
  // 15:20 now; 15:15 is too close to "now" for its own label.
  await expect(page.locator('#sheet .ruler .tk span', { hasText: '15:15' })).toHaveCount(0);
  await expect(page.locator('#sheet .ruler .tk span', { hasText: '15:00' })).toHaveCount(1);
});

test('Settings save as you go: name, text size and language, with section jumps', async ({ page }) => {
  await at(page, NOON());
  await openApp(page, sampleState());
  await page.click('#gearBtn');
  await expect(page.locator('#sheet [data-act="set-save"]')).toHaveCount(0);
  await page.fill('#s-name', 'Newname');
  await page.locator('#s-name').blur();
  await expect(page.locator('#hdrName')).toHaveText('Newname');
  await page.click('#sheet [data-act="seg"][data-group="s-text"][data-val="l"]');
  await expect(page.locator('html')).toHaveAttribute('data-text', 'l');
  await page.click('#sheet [data-act="set-jump"][data-to="sx-night"]');
  await expect(page.locator('#sx-night')).toBeInViewport();
  await page.click('#sheet [data-act="seg"][data-group="s-lang"][data-val="de"]');
  await expect(page.locator('#sheet h2').first()).toHaveText('Einstellungen');
  // Typed and closed without leaving the field still counts.
  await page.fill('#s-dev', 'Phone Z');
  await page.keyboard.press('Escape');
  await page.evaluate(() => closeSheet());
  expect(await page.evaluate(() => S.settings.device)).toBe('Phone Z');
});

test('German covers the 3.5 strings', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  const s = sampleState({ events: [
    { id: 's1', type: 'sleep', start: n - 6 * H, end: n - 5 * H, data: {} },
    { id: 's2', type: 'sleep', start: n - 3 * H, end: n - 2 * H, data: {} },
    { id: 'w', type: 'diaper', start: n - H, data: { kind: 'wet' } },
  ] });
  s.settings.lang = 'de';
  await openApp(page, s);
  await expect(page.locator('.totals')).toContainText('nasse Windel');
  await tabTo(page, 'history');
  await expect(page.locator('[data-key="s2"] .wake')).toHaveText('davor 2h 00m wach');
});

test('rolling digits are clipped to their line', async ({ page }) => {
  const n = NOON();
  await at(page, n);
  await openApp(page, sampleState({ active: { nurse: null, sleep: { id: 'run', start: n - 30 * 6e4 } } }));
  await page.clock.runFor(1000);
  const clip = await page.locator('.timer-big .rc:has(> .ro)').first().evaluate(el => getComputedStyle(el).clipPath);
  expect(clip).toContain('inset');
});
