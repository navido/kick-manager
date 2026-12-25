// Start wizard (z_wizard.js): every step and choice has to reach the save.
const { test, expect } = require('./ui-helpers');

const wz = (page, action) => page.click(`#wiz [data-wz="${action}"]`);
const stepNo = page => page.locator('#wiz .hwn').innerText();

/** Walk to the last step and press "Found club". */
async function found(game) {
  await game.page.click('#wiz [data-wz="go:7"]');
  await game.page.click('#wiz .hwbtn [data-found]');
  await game.waitFor(`!WZ && !!S.club`);
}

test('UI-01 the wizard has eight steps with Next, Back and step dots', async ({ freshGame: { page } }) => {
  const titles = ['Which team do you manage?', 'What is it called?', 'Raise the flag', 'How should it look?', 'Hand out the kit', 'Who is the gaffer?', 'Name the stadium', 'Where do you begin?'];
  for (let i = 0; i < titles.length; i++) {
    expect(await stepNo(page)).toBe(`${i + 1} / 8`);
    await expect(page.locator('#wiz h2')).toHaveText(titles[i]);
    if (i < titles.length - 1) await wz(page, 'next');
  }
  await expect(page.locator('#wiz .hwbtn [data-found]')).toHaveText('Found club');
  await expect(page.locator('#wiz .hwx')).toHaveCount(0); // no Skip on the last step
  await wz(page, 'back');
  expect(await stepNo(page)).toBe('7 / 8');
  await wz(page, 'go:2');
  expect(await stepNo(page)).toBe('3 / 8');
});

test('UI-02 every wizard choice is in the saved game after Found club', async ({ freshGame: game }) => {
  const { page } = game;
  await wz(page, 'gen:w');
  await wz(page, 'next');
  await page.fill('#su-name', 'Quill "Town" <b>');
  await page.fill('#su-nick', 'The Quills');
  await wz(page, 'next');
  await wz(page, 'c1:#d62d20');
  await wz(page, 'tab:flag:c2');
  await wz(page, 'c2:#f4f4f2');
  await wz(page, 'tab:flag:sh');
  await wz(page, 'sh:9');
  await wz(page, 'tab:flag:em');
  await wz(page, 'em:13');
  await wz(page, 'next');
  await wz(page, 'arch:2');
  await wz(page, 'next');
  await wz(page, 'pat:hoops');
  await wz(page, 'swap');
  await wz(page, 'shorts:#111111');
  await wz(page, 'next');
  await page.fill('#su-mgr', 'Pat Vogel');
  await wz(page, 'm.w:1');
  await wz(page, 'tab:mgr:skin');
  await wz(page, 'm.skin:#8d5a3b');
  for (const [tab, action] of [['hair', 'm.hair:#b5462a'], ['hs', 'm.hs:4'], ['be', 'm.be:2'], ['fit', 'm.fit:1'], ['ex', 'm.ex:1']]) {
    await wz(page, `tab:mgr:${tab}`);
    await wz(page, action);
  }
  await wz(page, 'next');
  await page.fill('#su-st', 'Inkpot Park');
  await wz(page, 'next');
  await wz(page, 'lvl:3');
  await page.click('#wiz .hwbtn [data-found]');
  await game.waitFor(`!WZ && !!S.club`);

  const save = await game.stored();
  expect(save.club).toEqual({ name: 'Quill "Town" <b>', nick: 'The Quills', stadium: 'Inkpot Park', c1: '#d62d20', c2: '#f4f4f2', crest: { sh: 9, em: 13 } });
  expect(save.kit).toEqual({ pat: 'hoops', c1: '#f4f4f2', c2: '#d62d20', sh: '#111111' });
  expect(save.mgr).toEqual({ name: 'Pat Vogel', w: 1, skin: '#8d5a3b', hair: '#b5462a', hs: 4, be: 2, fit: 1, ex: 1 });
  expect(save.arch).toBe(2);
  expect(save.gen).toBe('w');
  expect(save.players.every(p => p.w)).toBe(true);
  expect(save.lvl).toBe(3);
  expect(save.teams[0].n).toBe('Quill "Town" <b>');
});

test('UI-03 Skip founds a club with the preset names, Division Five and an empty ground', async ({ freshGame: game }) => {
  await game.page.click('#wiz .hwx[data-found]');
  await game.waitFor(`!WZ && !!S.club`);
  const s = await game.state();
  expect(s.club.name).toBe('Hotham Bees');
  expect(s.club.stadium).toBe('Honey Lane');
  expect(s.mgr.name).toBe('Alex Hartley');
  expect(s.lvl).toBe(5);
  expect(s.arch).toBe(0);
  expect(s.cheat).toBeFalsy();
  expect(s.gen || 'm').toBe('m'); // men is the default
  expect(await game.ev(`Object.keys(UP).filter(k => S.up[k] !== ((BAL_STAD[5] || {})[k] || 0))`)).toEqual([]);
});

test('UI-04 empty name fields fall back to default names', async ({ freshGame: game }) => {
  const { page } = game;
  await wz(page, 'go:1');
  await page.fill('#su-name', '   ');
  await page.fill('#su-nick', '');
  await wz(page, 'go:5');
  await page.fill('#su-mgr', '');
  await wz(page, 'go:6');
  await page.fill('#su-st', '');
  await found(game);
  const s = await game.state();
  expect(s.club.name).toBe('Hotham Bees');
  expect(s.club.nick).toBe('The Swarm');
  expect(s.club.stadium).toBe('Honey Lane');
  expect(s.mgr.name).toBe('Alex Hartley');
});

test('UI-05 Suggest fills club, nickname, stadium and manager names', async ({ freshGame: game }) => {
  const { page } = game;
  await wz(page, 'go:1');
  await wz(page, 'dice');
  await expect(page.locator('#su-name')).toHaveValue('Ashdown Rovers');
  await expect(page.locator('#su-nick')).toHaveValue('The Rovers');
  await wz(page, 'go:5');
  await wz(page, 'dice');
  const mgrName = await page.inputValue('#su-mgr');
  expect(mgrName).not.toBe('Alex Hartley');
  await wz(page, 'go:6');
  await wz(page, 'dice');
  await expect(page.locator('#su-st')).toHaveValue('Lakeside Park'); // third suggestion in the list
  await found(game);
  const s = await game.state();
  expect([s.club.name, s.club.nick, s.club.stadium, s.mgr.name]).toEqual(['Ashdown Rovers', 'The Rovers', 'Lakeside Park', mgrName]);
});

test('UI-06 choosing the other flag colour swaps the two colours', async ({ freshGame: game }) => {
  const { page } = game;
  await wz(page, 'go:2');
  const before = await game.ev(`[SETUP.c1, SETUP.c2]`);
  await wz(page, `c1:${before[1]}`);
  expect(await game.ev(`[SETUP.c1, SETUP.c2]`)).toEqual([before[1], before[0]]);
  expect(await game.ev(`[CC[0], CC[1]]`)).toEqual([before[1], before[0]]);
});

test('UI-07 starting in the top division gives its money, bonus points and league', async ({ freshGame: game }) => {
  await wz(game.page, 'go:7');
  await wz(game.page, 'lvl:1');
  await found(game);
  const s = await game.state();
  expect(s.lvl).toBe(1);
  expect(s.money).toBe(2000000);
  // Each step above Division Five adds 40 points of every colour.
  for (const k of ['d', 'k', 't', 'c']) expect(s.pts[k]).toBeGreaterThanOrEqual(160);
});

test('UI-08 "Fully built (test)" starts with every upgrade and unlimited money', async ({ freshGame: game }) => {
  await wz(game.page, 'go:7');
  await wz(game.page, 'mode:built');
  await found(game);
  const s = await game.state();
  expect(await game.ev(`Object.keys(UP).filter(k => S.up[k] !== UP[k].lv.length)`)).toEqual([]);
  expect(s.cheat).toBe(true);
  expect(s.money).toBe(1e9);
  expect(s.pts.d).toBe(9999);
});

test('UI-09 after founding, How to play welcomes the manager and the wizard does not come back', async ({ freshGame: game }) => {
  const { page } = game;
  await wz(page, 'go:5');
  await page.fill('#su-mgr', 'Pat Vogel');
  await found(game);
  await expect(page.locator('#howto h2')).toContainText('Welcome, Vogel.');
  await expect(page.locator('#wiz')).not.toHaveClass(/on/);
  await game.reload();
  expect(await game.ev(`!!WZ`)).toBe(false);
  expect(await game.ev(`S.mgr.name`)).toBe('Pat Vogel');
  await expect(page.locator('#howto.on')).toHaveCount(0);
});
