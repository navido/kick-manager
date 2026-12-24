// Matchday prices, tea hut, supporters club, fan zone and stadium capacity.
const { test, expect } = require('./support/game');

async function build(game, ups) {
  await game.ev(`Object.assign(S.up, ${JSON.stringify(ups)}); buildDynamic(); applyLight(LCUR.v); hud()`);
}

test('CLUB-32 stadium stands set the capacity and the matchday areas add up to it', async ({ game }) => {
  const caps = () => game.ev(`[stadCap(), mdCalc().cap, stadGate()]`);
  const seen = [];
  for (const ups of [{}, { st_main: 1, st_back: 1 }, { st_main: 2, st_back: 2, st_west: 1, st_wall: 1 }, { st_wall: 2, corners: 1 }]) {
    await build(game, ups);
    const [cap, md, gate] = await caps();
    expect(md, JSON.stringify(ups)).toBe(cap);
    expect(gate).toBeLessThanOrEqual(cap);
    seen.push(cap);
  }
  expect(seen).toEqual([4000, 10500, 33000, 54500]);
  expect(await game.ev('T.stadium.children.length')).toBeGreaterThan(5);
});

test('CLUB-33 ticket prices, away share and kids discount change the expected crowd and gate', async ({ game }) => {
  const { page } = game;
  await build(game, { st_main: 2, st_back: 2 });
  await game.ev('S.fans=10; MDX.tab="t"; mdPage()');
  const a = await game.ev('mdCalc()');
  await page.click('#sheet [data-md="p:seat:1"]');
  const b = await game.ev('mdCalc()');
  expect(b.A.seat.price).toBeGreaterThan(a.A.seat.price);
  expect(b.A.seat.n).toBeLessThan(a.A.seat.n);
  await page.click('#sheet [data-md="away:0.15"]');
  expect(await game.ev('mdCalc().A.away.cap')).toBeGreaterThan(a.A.away.cap);
  await page.click('#sheet [data-md="kids:1"]');
  expect(await game.ev('S.matchday.kids')).toBe(1);
  await page.click('#sheet [data-md="reset:t"]');
  expect(await game.ev('[S.matchday.p, mdCalc().A.seat.price]')).toEqual([{}, a.A.seat.price]);
});

test('CLUB-34 catering prices can be set within limits and change the spend', async ({ game }) => {
  const { page } = game;
  await game.ev('mdPage()');
  await page.click('#sheet [data-mdtab="c"]');
  const inc = await game.ev('mdCalc().cat.inc');
  for (let i = 0; i < 4; i++) await page.click('#sheet [data-md="f:beer:1"]');
  const r = await game.ev(`({p:S.matchday.f.beer, fair:mdFoodFair(MD_FOOD.find(i=>i.k==='beer'))})`);
  expect(r.p).toBe(r.fair + 2);
  expect(await game.ev(`(mdAct('f:beer:999'), S.matchday.f.beer)`)).toBe(r.fair * 3);
  expect(await game.ev('mdCalc().cat.inc')).toBeLessThan(inc);
  await page.click('#sheet [data-mdtab="r"]');
  await expect(page.locator('#sheet .mdp')).toContainText('No home game yet');
});

test('CLUB-35 a home match pays gate, catering, lounge, screen and fan zone and fills the report', async ({ game }) => {
  await build(game, { slounge: 1, screen: 1, fanzone: 1, fanclub: 1 });
  expect(await game.ev('home()')).toBe(true);
  await game.toSaturday();
  const money = await game.ev('S.money');
  const result = await game.playMatch();
  expect(result.done).toBe(true);
  const r = await game.ev('({money:S.money, last:S.matchday.last, st:S.matchday.st, catWeek:S.matchday.catWeek, pend:S.commercial.pend, fz:S.fz.pend})');
  expect(r.last.crowd).toBeGreaterThan(0);
  expect(r.last.tot).toBe(r.last.gate + r.last.cat);
  expect(r.catWeek).toBe(r.last.cat);
  expect(r.st.hold).toBeGreaterThan(0); // season tickets sold at the first home game
  expect(r.money).toBeGreaterThanOrEqual(money + r.st.inc + r.last.cat);
  expect(r.pend.h).not.toBe(0);
  expect(r.pend.s).toBeGreaterThan(0);
  // The pending amounts appear as their own lines in the weekly finances.
  const fin = await game.ev('(weekFinance(), {inc:S.fin.inc, cost:S.fin.cost})');
  expect(fin.inc['Hospitality']).toBe(r.pend.h);
  expect(fin.inc['Big screen ads']).toBe(r.pend.s);
  expect(fin.inc['Catering']).toBe(r.last.cat);
  expect(fin.inc['Fan zone'] ?? fin.cost['Fan zone']).toBe(r.fz);
});

test('CLUB-36 the tea hut daily special and ingredients change the weekly profit', async ({ game }) => {
  const { page } = game;
  await game.ev('kiPage()');
  await page.click('#sheet [data-ki="day:2"]');
  await page.click('#sheet [data-ki="sp:cake"]');
  expect(await game.ev('S.kiosk.sp[2]')).toBe('cake');
  const vis = await game.ev('kiCalc().vis');
  await page.click('#sheet [data-ki="q:2"]');
  expect(await game.ev('kiCalc().vis')).toBeGreaterThan(vis);
  await page.click('#sheet [data-ki="gos"]');
  const r = await game.ev('(weekFinance(), {k:kiCalc(), inc:S.fin.inc.Kiosk, cost:S.fin.cost["Kiosk supplies"]})');
  expect([r.inc, r.cost]).toEqual([r.k.rev, -r.k.cost]);
});

test('CLUB-37 the membership fee has limits and drives the expected members', async ({ game }) => {
  const { page } = game;
  await build(game, { fanclub: 1 });
  await game.ev('fcPage()');
  const [fee, tgt] = await game.ev('[S.fc.fee, fcTarget()]');
  await page.click('#sheet [data-fcfee="10"]');
  expect(await game.ev('S.fc.fee')).toBe(fee + 10);
  expect(await game.ev('fcTarget()')).toBeLessThan(tgt);
  expect(await game.ev('(S.fc.fee=240, fcPage(), 0)')).toBe(0);
  await page.click('#sheet [data-fcfee="10"]');
  expect(await game.ev('S.fc.fee')).toBe(240);
  const fin = await game.ev(`(S.fc.fee=60, weekFinance(), [S.fin.inc['Members’ fees'], Math.round(S.fc.mem*60/52)])`);
  expect(fin[0]).toBe(fin[1]);
});

test('CLUB-38 one supporters event a week costs money and level 2 unlocks more', async ({ game }) => {
  const { page } = game;
  await build(game, { fanclub: 1 });
  await game.ev('S.fans=40; fcPage()');
  await expect(page.locator('#sheet [data-fcev="tifo"]')).toBeDisabled();
  const [money, old] = await game.ev('[S.money, S.fc.g.old]');
  await page.click('#sheet [data-fcev="quiz"]');
  expect(await game.ev('[S.money, S.fc.g.old, S.fans, S.fc.ev.k]')).toEqual([money - 1200, old + 9, 41, 'quiz']);
  expect(await game.ev(`(fcBook('screen'), S.money)`)).toBe(money - 1200);
  await build(game, { fanclub: 2 });
  await game.ev('S.week++; fcPage()');
  await page.click('#sheet [data-fctd="2"]');
  await page.click('#sheet [data-fcev="tifo"]');
  expect(await game.ev('[S.fc.td, S.choreo, S.money]')).toEqual([2, 1, money - 5200]);
});

test('CLUB-39 the fan zone entry price stays in range and activities change cost and visitors', async ({ game }) => {
  const { page } = game;
  await build(game, { fanzone: 1 });
  await game.ev('fzPage()');
  const a = await game.ev('fzPlan()');
  await page.click('#sheet [data-fza="kids"]');
  const b = await game.ev('fzPlan()');
  expect(b.cost).toBe(a.cost + 1200);
  expect(b.n).toBeGreaterThan(a.n);
  await page.click('#sheet [data-fzp="1"]');
  expect(await game.ev('S.fz.price')).toBe(5);
  await game.ev('S.fz.price=20; fzPage()');
  await page.click('#sheet [data-fzp="1"]');
  expect(await game.ev('S.fz.price')).toBe(20);
});

test('CLUB-40 tapping a building offers the matching club page', async ({ game }) => {
  await build(game, { fanshop: 1, slounge: 1, museum: 1, screen: 1, fanclub: 1, fanzone: 1 });
  const acts = key => game.ev(`ctxFor({key:'${key}'}).acts.map(a=>a[0])`);
  for (const [key, act] of [['fanshop', 'shop'], ['slounge', 'cm_lounge'], ['museum', 'cm_museum'], ['screen', 'cm_screen'],
    ['fanclub', 'fcpage'], ['fanzone', 'fzpage'], ['stadium', 'matchday'], ['kiosk', 'kiosk']]) {
    expect(await acts(key), key).toContain(act);
  }
});

test('CLUB-41 the season ticket price buttons change the price and keep the cash a number', async ({ game }) => {
  // BUG: the buttons send "st:1" / "st:-1", but mdAct reads the direction from the third part,
  // so the price becomes NaN. During late sales (weeks 1-3) the next week change makes S.money NaN.
  test.fail();
  await game.ev('mdStWave(); MDX.tab="s"; mdPage()');
  const price = await game.ev('mdStPrice()');
  await game.page.click('#sheet [data-md="st:1"]');
  expect(await game.ev('[S.matchday.st.price, Number.isFinite(weekFinance())]')).toEqual([price + 5, true]);
});

test('CLUB-42 the tea hut price buttons change the price of a dish', async ({ game }) => {
  // BUG: mdStep renders data-md buttons, so "kp:pie:1" goes to the matchday handler:
  // the price stays and the screen jumps to the Matchday page.
  test.fail();
  await game.ev('kiPage()');
  const price = await game.ev('kiPrice(KI_ITEMS[0])');
  await game.page.click('#sheet [data-md="kp:pie:1"]');
  await expect(game.page.locator('#sheet h2').first()).toHaveText('Tea Hut', { timeout: 2000 });
  expect(await game.ev('S.kiosk.p.pie')).toBe(price + 0.5);
});
