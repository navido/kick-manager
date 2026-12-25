// Game menu, title screen, How to play, save export and import (u_menu.js).
const fs = require('fs');
const { test, expect } = require('./ui-helpers');

const openMenu = async game => {
  await game.page.click('#menuBtn');
  await expect(game.page.locator('#drawer [data-gm="resume"]')).toBeInViewport();
};
const menuClosed = game => game.waitFor(`!MENU && !PAUSE`);

test('UI-10 the menu pauses the game, shows the club and Continue closes it', async ({ game }) => {
  const { page } = game;
  await openMenu(game);
  expect(await game.ev(`[MENU, PAUSE]`)).toEqual([true, true]);
  await expect(page.locator('#drawer .dh b')).toHaveText('Hotham Bees');
  await expect(page.locator('#drawer .dh small')).toContainText('Division Five · Pos.');
  await expect(page.locator('#drawer .df')).toHaveText(/^Manager: Alex HartleyWeek 1 · Monday · Season 1Version \S+/);
  await page.click('#drawer [data-gm="resume"]');
  await menuClosed(game);
});

test('UI-11 Save in the menu writes the current game', async ({ game }) => {
  await game.ev(`S.money = 123456`);
  await openMenu(game);
  await game.page.click('#drawer [data-gm="save"]');
  await expect(game.page.locator('#toast')).toHaveText('Game saved');
  expect((await game.stored()).money).toBe(123456);
  await menuClosed(game);
});

test('UI-12 test mode gives unlimited money and switching it off caps the money', async ({ game }) => {
  const { page } = game;
  await openMenu(game);
  await page.click('#drawer [data-cheat="menu"]');
  expect((await game.stored()).cheat).toBe(true);
  await expect(page.locator('#money')).toContainText('£ ∞');
  await page.click('#drawer [data-cheat="menu"]');
  const save = await game.stored();
  expect(save.cheat).toBe(false);
  expect(save.money).toBe(250000);
});

test('UI-13 How to play walks through five steps and returns to the game', async ({ game }) => {
  const { page } = game;
  await openMenu(game);
  await page.click('#drawer [data-gm="help"]');
  const n = page.locator('#howto .hwn');
  await expect(n).toHaveText('1 / 5');
  await expect(page.locator('#howto h2')).toHaveText('Three slots a day'); // no welcome line when reopened
  await page.click('#howto [data-hw="next"]');
  await expect(n).toHaveText('2 / 5');
  await page.click('#howto [data-hw="back"]');
  await expect(n).toHaveText('1 / 5');
  await page.click('#howto [data-hw="4"]');
  await expect(n).toHaveText('5 / 5');
  await page.click('#howto .btn[data-hw="next"]'); // "Let’s go"
  await game.waitFor(`!HT && !PAUSE`);
  await expect(page.locator('#howto')).not.toHaveClass(/on/);
});

test('UI-14 Quit shows the title screen and Continue goes back', async ({ game }) => {
  const { page } = game;
  await openMenu(game);
  await page.click('#drawer [data-gm="quit"]');
  await expect(page.locator('#title h1')).toHaveText('Kick Manager');
  await expect(page.locator('#title p')).toHaveText('Hotham Bees · Division Five · Week 1');
  // Continue saves and loads the page again, by way of the start screen.
  await Promise.all([page.waitForEvent('load'), page.click('#title [data-tt="go"]')]);
  await game.afterLoad();
  await expect(page.locator('#title')).toHaveCount(0);
  await game.waitFor(`!PAUSE`);
  expect(await game.ev(`PAUSE`)).toBe(false);
});

test('UI-15 New game asks first: Cancel keeps the save, Yes starts the wizard again', async ({ game }) => {
  const { page } = game;
  await game.ev(`showTitle()`);
  await page.click('#title [data-tt="new"]');
  await expect(page.locator('#card h2')).toHaveText('Reset game?');
  await page.click('#card [data-close]');
  await game.waitFor(`!PAUSE`);
  expect((await game.stored()).club.name).toBe('Hotham Bees');

  await openMenu(game);
  await page.click('#drawer [data-gm="reset"]');
  await Promise.all([page.waitForEvent('load'), page.click('#card [data-reset="2"]')]);
  await game.afterLoad();
  expect(await game.ev(`!!WZ && WZ.i === 0`)).toBe(true);
  expect(await game.stored()).toBeNull();
});

test('UI-16 Export save downloads the game and Import save brings it back', async ({ game }) => {
  const { page } = game;
  await game.ev(`S.money = 77777`);
  await game.ev(`showTitle()`);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#title [data-tt="exp"]')]);
  expect(download.suggestedFilename()).toMatch(/^kick-manager-.*week1\.json$/);
  const file = fs.readFileSync(await download.path(), 'utf8');
  const exported = JSON.parse(file);
  expect(exported).toMatchObject({ v: 5, money: 77777 });
  expect(exported.club.name).toBe('Hotham Bees');

  // A file that is not a save is refused and nothing changes.
  const upload = (name, text) => page.setInputFiles('#importSave', { name, mimeType: 'application/json', buffer: Buffer.from(text) });
  await upload('bad.json', 'not json');
  await expect(page.locator('#toast')).toHaveText('That file is not a Kick Manager save');
  await upload('old.json', JSON.stringify({ ...exported, v: 4, money: 1 }));
  await game.page.waitForTimeout(300);
  expect((await game.stored()).money).toBe(77777);

  // Importing the exported file replaces the running game.
  await game.ev(`S.money = 5; save()`);
  await Promise.all([page.waitForEvent('load'), upload('good.json', file)]);
  await game.afterLoad();
  expect(await game.ev(`[S.money, S.club.name, !!WZ]`)).toEqual([77777, 'Hotham Bees', false]);
});

test('UI-17 swiping from the left edge opens the menu', async ({ game }) => {
  const { page } = game;
  await page.mouse.move(8, 400);
  await page.mouse.down();
  for (let x = 40; x <= 320; x += 40) await page.mouse.move(x, 400);
  await page.mouse.up();
  await game.waitFor(`MENU && DRW.x > 300`);
});

test('UI-18 the game stays paused under How to play opened from the menu', async ({ game }) => {
  // BUG: menuAct() opens How to play (and the title screen) 380 ms after closing the drawer.
  // The drawer animation ends later than that and drwSettled() sets PAUSE=false again.
  // The player can then also swipe the menu open on top of How to play.
  // Real devices can end the animation before or after 380 ms. Force the late case.
  test.fail();
  await openMenu(game);
  await game.ev(`drwSpring = () => setTimeout(() => { DRW.x = DRW.target; drwSettled() }, 900)`);
  await game.page.click('#drawer [data-gm="help"]');
  await game.waitFor(`!!HT && !MENU`);
  expect(await game.ev(`PAUSE`)).toBe(true);
});
