// Club screen: kit, crest, sponsors, marketing, fans, press and the weekly money.
const { test, expect } = require('./support/game');

async function build(game, ups) {
  await game.ev(`Object.assign(S.up, ${JSON.stringify(ups)}); buildDynamic(); applyLight(LCUR.v); hud()`);
}
async function hub(game, key) {
  await game.page.click('[data-nav="club"]');
  await game.page.locator(`#cbx [data-hub="${key}"]`).first().click();
}

test('CLUB-13 a new kit is applied to the team and lifts the fans', async ({ game }) => {
  const { page } = game;
  const fans = await game.ev('S.fans');
  await hub(game, 'kit');
  await page.click('#sheet [data-kpat="hoops"]');
  await page.click('#sheet [data-kc1="#2b59c3"]');
  await page.click('#sheet [data-kc2="#f2c200"]');
  await page.click('#sheet [data-ksh="#111111"]');
  expect(await game.ev('S.kit.c1')).not.toBe('#2b59c3'); // only a draft so far
  await page.click('#sheet [data-kapply]');
  expect(await game.ev('[S.kit.pat,S.kit.c1,S.kit.c2,S.kit.sh,S.teams[0].c1,S.fans]'))
    .toEqual(['hoops', '#2b59c3', '#f2c200', '#111111', '#2b59c3', Math.min(100, fans + 2)]);
});

test('CLUB-14 the crest shape and emblem can be changed and are saved', async ({ game }) => {
  await game.ev('crestSheet()');
  await game.page.click('#sheet [data-csh="3"]');
  await game.page.click('#sheet [data-cem="5"]');
  expect(await game.ev('S.club.crest')).toEqual({ sh: 3, em: 5 });
  expect(await game.ev(`JSON.parse(localStorage.getItem('km-gelaende-5')).club.crest`)).toEqual({ sh: 3, em: 5 });
});

test('CLUB-15 signing a sponsor adds its weekly fee, boards and naming need upgrades', async ({ game }) => {
  const { page } = game;
  await hub(game, 'spons');
  await expect(page.locator('#sheet')).toContainText('Upgrade pitchside boards first');
  await expect(page.locator('#sheet')).toContainText('Naming rights from Business club');
  const before = await game.ev('weeklySponsor()');
  await page.click('#sheet [data-offers="main"]');
  await expect(page.locator('#sheet [data-sign]')).toHaveCount(3);
  const offer = await game.ev(`offers('main')[0]`);
  await page.click('#sheet [data-sign="0"]');
  expect(await game.ev('S.spons.main')).toMatchObject({ n: offer.n, w: offer.w, weeks: offer.weeks });
  expect(await game.ev('weeklySponsor()')).toBeGreaterThanOrEqual(before + offer.w);
  await expect(page.locator('#sheet [data-offers="main"]')).toHaveCount(0);
  await build(game, { banden: 1, slounge: 2 });
  await game.ev('sponsorSheet()');
  await expect(page.locator('#sheet [data-offers^="board:"]')).toHaveCount(4);
  await page.click('#sheet [data-offers="board:0"]');
  await page.click('#sheet [data-sign="0"]');
  expect(await game.ev('S.spons.boards.length')).toBe(1);
  await expect(page.locator('#sheet [data-offers="naming"]')).toHaveCount(1);
});

test('CLUB-16 a sponsor contract counts down, then ends or renews', async ({ game }) => {
  const run = (roll) => game.ev(`(()=>{R=()=>${roll};S.spons.main={n:'Test Pies',w:1000,weeks:2,qt:'x'};weekTick();const left=S.spons.main.weeks;weekTick();
    return {left,after:S.spons.main&&{n:S.spons.main.n,more:S.spons.main.weeks>0}}})()`);
  expect(await run(0.999)).toEqual({ left: 1, after: null });
  expect(await run(0)).toEqual({ left: 1, after: { n: 'Test Pies', more: true } });
});

test('CLUB-17 a campaign costs money, runs for its weeks and adds fans', async ({ game }) => {
  const { page } = game;
  await hub(game, 'mkt');
  await expect(page.locator('#sheet [data-camp="social"]')).toBeDisabled();
  const money = await game.ev('S.money');
  await page.click('#sheet [data-camp="flyer"]');
  expect(await game.ev('[S.money,S.camp]')).toEqual([money - 3000, [{ k: 'flyer', left: 2 }]]);
  await expect(page.locator('#sheet [data-camp="flyer"]')).toBeDisabled();
  expect(await game.ev('(weekTick(), S.camp)')).toEqual([{ k: 'flyer', left: 1 }]);
  expect(await game.ev('(weekTick(), S.camp)')).toEqual([]);
  // Office level 3 gives 25 % off.
  await build(game, { marketing: 3 });
  const m2 = await game.ev('S.money');
  expect(await game.ev(`(startCamp('tv'), S.money)`)).toBe(m2 - 67500);
});

test('CLUB-18 a fan action uses a slot and lifts fans or morale', async ({ game }) => {
  const { page } = game;
  await hub(game, 'fans');
  await expect(page.locator('#sheet [data-fan="sign"]')).toBeDisabled();
  await expect(page.locator('#sheet [data-fan="pub"]')).toBeDisabled();
  const [fans, slot] = await game.ev('[S.fans,S.slot]');
  await page.click('#sheet [data-fan="open"]');
  expect(await game.ev('S.fans')).toBe(Math.min(100, fans + 4));
  await game.waitFor(`S.slot===${slot + 1}`);
  await game.ev('cbClose(true)');
  await build(game, { fanshop: 1 });
  const r = await game.ev(`(()=>{const m=S.money,f=S.fans;fanAct('sign');return {gain:S.money-m,fans:S.fans-f,want:1500+S.fans*80}})()`);
  expect(r.fans).toBe(3);
  expect(r.gain).toBe(r.want);
});

test('CLUB-19 interviews need the press cabin and an exclusive lifts media and fans', async ({ game }) => {
  const { page } = game;
  await hub(game, 'press');
  await expect(page.locator('#sheet [data-pr="interview"]')).toBeDisabled();
  await expect(page.locator('#sheet [data-act="press"]')).toBeDisabled(); // Sundays only
  await build(game, { presse: 2 });
  await game.ev('S.media=50; S.fans=40; pressSheet()');
  await page.click('#sheet [data-pr="exclusive"]');
  expect(await game.ev('[S.media,S.fans]')).toEqual([60, 43]);
});

test('CLUB-20 the Sunday press conference asks three questions and counts once', async ({ game }) => {
  const { page } = game;
  await game.ev('S.day=6; S.media=50; S.fans=50; S.moral=50');
  await game.ev(`doAct('press')`); // the "Press" button on the clubhouse
  for (let i = 0; i < 3; i++) await page.click(`#sheet [data-pc="${i}:0"]`);
  const r = await game.ev('({week:S.week,pressed:S.pressed,now:[S.fans,S.media,S.moral],tot:S.pcTot})');
  expect(r.pressed).toBe(r.week);
  expect(r.now).toEqual([50 + r.tot.fans, 50 + r.tot.media, 50 + r.tot.moral]);
});

test('CLUB-21 the finance screen lists income and costs that add up to the balance', async ({ game }) => {
  await build(game, { clubhaus: 1, fanshop: 1 });
  await hub(game, 'fin');
  const r = await game.ev(`(()=>{const n=weekFinance();return {n,inc:S.fin.inc,cost:S.fin.cost,wages:wageBill(),upkeep:maint()}})()`);
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  expect(r.n).toBe(sum(r.inc) + sum(r.cost));
  expect(r.cost.Wages).toBe(-r.wages);
  expect(r.cost.Upkeep).toBe(-r.upkeep);
  expect(r.inc['Clubhouse bar']).toBe(3000);
  await expect(game.page.locator('#sheet table tr')).toHaveCount(Object.keys(r.inc).length + Object.keys(r.cost).length + 1);
});

test('CLUB-22 at the week change the cash moves by exactly the booked lines', async ({ game }) => {
  const r = await game.ev(`(()=>{S.spons.main={n:'Test Pies',w:5000,weeks:9,qt:'x'};S.ticketsWeek=2000;S.money+=0;const m=S.money;weekTick();
    return {d:S.money-m,inc:S.fin.inc,cost:S.fin.cost,left:S.ticketsWeek,tickets:2000}})()`);
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  // Ticket money was already paid on matchday, so it is not paid twice.
  expect(r.d).toBe(sum(r.inc) + sum(r.cost) - r.tickets);
  expect(r.inc.Sponsors).toBeGreaterThanOrEqual(5000);
  expect(r.left).toBe(0);
});

test('CLUB-23 morale drifts back to normal and a higher start division comes with a stadium', async ({ freshGame: game }) => {
  await game.ev('SETUP.lvl=1');
  await game.newClub();
  expect(await game.ev('[S.lvl,S.money,S.up.st_main,S.up.st_back,S.up.st_west,S.up.st_wall,S.up.stadlights]')).toEqual([1, 2e6, 1, 1, 1, 1, 1]);
  expect(await game.ev('(S.moral=0, weekTick(), S.moral)')).toBe(15);
});

test('CLUB-24 every tile on the club screen opens its page', async ({ game }) => {
  const { page } = game;
  const open = { spons: 'Sponsorship', kit: 'Kit', mkt: 'Marketing', fans: 'Fans', press: 'Press', fin: 'Finances' };
  await page.click('[data-nav="club"]');
  for (const [key, title] of Object.entries(open)) {
    await page.locator(`#cbx [data-hub="${key}"]`).first().click();
    await expect(page.locator('#sheet h2').first()).toHaveText(title);
    await page.click('#sheet [data-cbback]');
    await game.waitFor(`!sheet.classList.contains('on')`);
  }
  await page.click('#cbx [data-cb="close"]');
  await game.waitFor(`!CBX.on && !PAUSE`);
});

test('CLUB-43 the "Press conference" button on the press page starts the conference', async ({ game }) => {
  // BUG: the button goes through doAct(), which does nothing while a sheet is open (PAUSE).
  test.fail();
  await game.ev('S.day=6');
  await hub(game, 'press');
  await game.page.click('#sheet [data-act="press"]');
  await expect(game.page.locator('#sheet [data-pc="0:0"]')).toBeVisible({ timeout: 3000 });
});
