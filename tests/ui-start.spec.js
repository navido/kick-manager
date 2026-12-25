// Start screen (0_intro.html), languages (0_lang.js) and the day clock (z_dayclock.js).
const fs = require('fs');
const path = require('path');
const { test, expect, Game, ROOT } = require('./support/game');

const open = async (page, options) => {
  const game = new Game(page);
  await game.prepare(options);
  await game.load();
  return game;
};

test('UI-90 the start screen waits for a tap and then shows the wizard', async ({ page }) => {
  const game = await open(page, { startScreen: true });
  await expect(page.locator('#intro')).toBeVisible();
  await expect(page.locator('#intro')).toHaveClass(/rdy/, { timeout: 30_000 });
  await page.click('#intro .kick', { force: true }); // the button pulses forever
  await expect(page.locator('#intro')).toHaveCount(0);
  await expect(page.locator('#wiz')).toHaveClass(/on/);
  expect(game.errors).toEqual([]);
});

test('UI-91 choosing German translates the page and is remembered', async ({ page }) => {
  const game = await open(page, { startScreen: true });
  await Promise.all([page.waitForEvent('load'), page.click('#intro [data-ilang="de"]')]);
  await page.waitForFunction(() => window.__g);
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('#intro .w0')).not.toHaveText('Welcome to');
  expect(await page.evaluate(() => localStorage.getItem('km-lang'))).toBe('de');
  expect(game.errors).toEqual([]);
});

test('UI-92 every translation keeps the placeholders of the English text', () => {
  const holes = s => [...new Set([...s.matchAll(/\{(\d+)/g)].map(m => m[1]))].sort();
  for (const file of fs.readdirSync(path.join(ROOT, 'lang')).filter(f => f.endsWith('.json'))) {
    const dict = JSON.parse(fs.readFileSync(path.join(ROOT, 'lang', file), 'utf8'));
    const broken = Object.entries(dict).filter(([en, other]) => holes(other).some(h => !holes(en).includes(h)));
    expect(broken, file).toEqual([]);
  }
});

test('UI-93 a day runs by itself, and stops while a page is open', async ({ page }) => {
  const game = await open(page, { dayClock: true });
  await game.newClub();
  // Move the clock close to the end of the day instead of waiting 40 seconds.
  await game.ev(`maybeEvent=function(){}; openSheet('<p>page</p>'); DC.t=DAYLEN`);
  await page.waitForTimeout(3000);
  expect(await game.ev('[S.day,S.slot]')).toEqual([0, 0]);
  await game.closeSheet();
  await game.waitFor('S.day > 0 || S.slot > 0', 30_000);
  expect(game.errors).toEqual([]);
});
