// Transfer market, own-squad view, selling, transfer windows and Deadline day.
const { test, expect } = require('./support/game');

/** Rich club, no wage limit, open market. Returns a pool player who belongs to a club. */
async function target(game) {
  await game.ev(`tmEnsure(); S.money=5e7; S.fans=100; S.tm.capBase=1e7`);
  return game.ev(`(()=>{const p=S.tm.pool.filter(p=>p.club&&tmInterest(p)>=45)[0];return {id:p.id,name:p.name,val:p.val}})()`);
}
const tm = (page, v) => page.click(`#tmx [data-tm="${v}"]`);

test('CLUB-01 the market lists players, filters by position and opens a profile', async ({ game }) => {
  const { page } = game;
  await game.ev(`transferHub('market')`);
  const all = await page.locator('#tmx .tmc').count();
  expect(all).toBeGreaterThan(10);
  await tm(page, 'pos:GK');
  const gks = await game.ev(`S.tm.pool.filter(p=>p.pos==='GK').length`);
  await expect(page.locator('#tmx .tmc')).toHaveCount(Math.min(30, gks));
  await page.locator('#tmx .tmc').first().click();
  await expect(page.locator('#tmx .tmhero h1')).toBeVisible();
  await expect(page.locator('#tmx .tmfoot .tmcta')).toHaveText('Make an offer');
  await tm(page, 'tab:market'); // back arrow of the profile
  await tm(page, 'close');
  await game.waitFor(`!TMX.on && !PAUSE`);
});

test('CLUB-02 agreeing a fee and terms signs the player and books both fees', async ({ game }) => {
  const { page } = game;
  const t = await target(game);
  const before = await game.ev(`({money:S.money,n:S.players.length})`);
  await game.ev(`tmProfile(${t.id})`);
  await tm(page, `nego:${t.id}`);
  await page.fill('#tmx #tmFeeN', String(t.val * 3));
  await tm(page, `offer:${t.id}`);
  expect(await game.ev(`S.tm.neg.stage`)).toBe('agent');
  const deal = await game.ev(`({fee:S.tm.neg.fee,afee:S.tm.neg.afee,ask:S.tm.neg.ask})`);
  const wage = deal.ask * 3;
  await tm(page, 'yrs:3');
  await tm(page, 'role:rot');
  await page.fill('#tmx #tmWageN', String(wage));
  await tm(page, `terms:${t.id}`);
  await expect(page.locator('#tmx .tmok')).toHaveText('Signed');
  const after = await game.ev(`({money:S.money,n:S.players.length,p:findP(${t.id}),pool:S.tm.pool.some(p=>p.id===${t.id})})`);
  expect(after.n).toBe(before.n + 1);
  expect(after.money).toBe(before.money - deal.fee - deal.afee);
  expect(after.p).toMatchObject({ sal: wage, cy: 3, role: 'rot', club: null });
  expect(after.pool).toBe(false);
});

test('CLUB-03 lowball offers end the talks and walking away cancels them', async ({ game }) => {
  const { page } = game;
  const t = await target(game);
  const money = await game.ev('S.money');
  await game.ev(`tmNego(${t.id})`);
  await tm(page, `walk:${t.id}`);
  expect(await game.ev('S.tm.neg')).toBe(null);
  await game.ev(`tmNego(${t.id})`);
  for (let i = 0; i < 2; i++) {
    await page.fill('#tmx #tmFeeN', '1000');
    await tm(page, `offer:${t.id}`);
  }
  await expect(page.locator('#tmx .tmmsg h1')).toHaveText('Talks are off');
  expect(await game.ev('S.tm.neg')).toBe(null);
  expect(await game.ev('S.money')).toBe(money);
});

test('CLUB-04 the budget, the wage cap and the squad limit block a signing', async ({ game }) => {
  const t = await target(game);
  const n = await game.ev('S.players.length');
  await game.ev(`S.money=0; tmNego(${t.id}); S.tm.neg.fee=1000000; tmOffer(${t.id})`);
  expect(await game.ev('S.tm.neg.say')).toContain('have the money');
  const terms = `S.tm.neg.stage='agent'; S.tm.neg.fee=0; S.tm.neg.ask=100; S.tm.neg.afee=0; S.tm.neg.wage=1000000; tmTerms(${t.id})`;
  await game.ev(`S.money=5e7; S.tm.capBase=1; ${terms}`);
  expect(await game.ev('S.tm.neg.say')).toContain('wages');
  await game.ev(`S.tm.capBase=1e9; while(S.players.length<24){const q=mkPlayer(900+S.players.length);q.id=900+S.players.length;S.players.push(q)} ${terms}`);
  expect(await game.ev('S.tm.neg.say')).toContain('squad is full (24)');
  expect(await game.ev('S.players.length')).toBe(24);
  expect(await game.ev('S.money')).toBe(5e7);
  expect(n).toBeLessThan(24);
});

test('CLUB-05 a bid can be looked at, kept or accepted for exactly the offered sum', async ({ game }) => {
  const { page } = game;
  await game.ev(`tmEnsure(); S.tm.bids=S.players.slice(0,2).map((p,i)=>({id:p.id,club:'Test Town',lv:5,amt:123000+i*1000})); transferHub('offers')`);
  const [a, b] = await game.ev('S.tm.bids.map(x=>x.id)');
  const money = await game.ev('S.money');
  await tm(page, 'bacc:0');
  await expect(page.locator('#sqx')).toContainText('After the sale');
  await page.click('#sqx .sqf [data-sqx="back"]');
  expect(await game.ev(`[S.money,!!findP(${a}),S.tm.bids.length]`)).toEqual([money, true, 2]);
  await tm(page, 'bacc:0');
  await page.click('#sqx [data-sqx="ok"]');
  expect(await game.ev(`[S.money,!!findP(${a})]`)).toEqual([money + 123000, false]);
  await game.ev(`transferHub('offers')`);
  await tm(page, 'brej:0');
  expect(await game.ev(`[S.money,!!findP(${b}),S.tm.bids.length]`)).toEqual([money + 123000, true, 0]);
});

test('CLUB-06 asking 25 percent more either sells at the higher price or loses the bid', async ({ game }) => {
  await game.ev(`tmEnsure()`);
  for (const [roll, sold] of [[0.1, true], [0.9, false]]) {
    const r = await game.ev(`(()=>{R=()=>${roll};const p=S.players[0],m=S.money;S.tm.bids=[{id:p.id,club:'Test Town',lv:5,amt:100000}];
      transferHub('offers');tmSell(0,'ctr');return {d:S.money-m,has:!!findP(p.id),bids:S.tm.bids.length}})()`);
    expect(r).toEqual({ d: sold ? 125000 : 0, has: !sold, bids: 0 });
  }
});

test('CLUB-07 the profile can list a player and release him for 8 weeks of wages', async ({ game }) => {
  const { page } = game;
  await game.ev(`tmEnsure()`);
  const p = await game.ev(`(()=>{const p=S.players[2];return {id:p.id,sal:p.sal}})()`);
  await game.ev(`profile(findP(${p.id}))`);
  await page.click(`#sheet [data-tm="list:${p.id}"]`);
  await game.waitFor(`findP(${p.id}).listed===true`);
  const money = await game.ev('S.money');
  await page.click(`#sheet [data-tm="rel:${p.id}"]`);
  await expect(page.locator('#sqx .sqtop')).toContainText('Release? Costs');
  await page.click('#sqx [data-sqx="ok"]');
  await game.waitFor(`!findP(${p.id})`);
  expect(await game.ev('S.money')).toBe(money - 8 * p.sal);
});

test('CLUB-08 the squad tab counts positions against the formation and flags gaps', async ({ game }) => {
  const { page } = game;
  await game.ev(`const g=S.players.filter(p=>p.pos==='GK'); S.players=S.players.filter(p=>p.pos!=='GK'); transferHub('market')`);
  await expect(page.locator('#tmx .sqs')).toContainText('GK 1 missing');
  await tm(page, 'tab:squad');
  await expect(page.locator('#tmx .sqr')).toHaveCount(await game.ev('S.players.length'));
  await expect(page.locator('#tmx .sqg')).toHaveText('Find a goalkeeper');
});

test('CLUB-09 outside the window no talks or sales happen and no bids arrive', async ({ game }) => {
  const { page } = game;
  const t = await target(game);
  await game.ev(`S.week=S.ss+5`);
  expect(await game.ev('[twOpen(),twNext()]')).toEqual([false, 3]);
  await game.ev(`tmProfile(${t.id})`);
  await expect(page.locator('#tmx .tmfoot .tmcta')).toHaveText('Window closed · opens in 3 wks');
  await game.ev(`tmNego(${t.id})`);
  await expect(page.locator('#tmx .tmmsg h1')).toHaveText('Window closed');
  const r = await game.ev(`(()=>{const m=S.money,n=S.players.length;S.tm.bids=[{id:S.players[0].id,club:'X',lv:5,amt:5000}];tmSell(0,'acc');
    const sold=S.money!==m||S.players.length!==n; R=()=>0; tmWeek(); return {sold,bids:S.tm.bids.length}})()`);
  expect(r).toEqual({ sold: false, bids: 0 });
});

test('CLUB-10 the weekly market keeps a full pool and can bring bids while open', async ({ game }) => {
  const r = await game.ev(`(()=>{tmEnsure();R=rng(5);S.players.forEach(p=>p.listed=true);tmWeek();
    return {pool:S.tm.pool.length,bids:S.tm.bids.length,news:S.tm.news.length}})()`);
  expect(r.pool).toBeGreaterThanOrEqual(34);
  expect(r.bids).toBeGreaterThan(0);
  expect(r.bids).toBeLessThanOrEqual(4);
  expect(r.news).toBeGreaterThan(0);
});

/** Friday of the last window week, clock stopped, no random calls. */
async function deadlineDay(game) {
  await game.ev(`tmEnsure(); S.money=5e7; S.fans=100; S.week=S.ss+3; S.day=4; transferHub('market')`);
  await game.page.click('#ddx [data-dd="go"]');
  await game.ev('DD.spd=0; DD.ev=[]; DD.nextTick=1e9');
}

test('CLUB-11 deadline day handles calls and bids and then shuts the window', async ({ game }) => {
  const { page } = game;
  await deadlineDay(game);
  const before = await game.ev('[S.money, S.players.length]');
  await game.ev('ddBid(); ddCalls()');
  await page.click('#ddCalls [data-dd^="keep:"]');
  expect(await game.ev('[DD.calls.length, S.money, S.players.length]')).toEqual([0, ...before]);
  // An agent call: answering it opens talks.
  await game.ev('ddPhone(); ddCalls()');
  await page.click('#ddCalls [data-dd^="ans:"]');
  expect(await game.ev('[DD.hid, !!S.tm.neg, TMX.view]')).toEqual([true, true, 'nego']);
  // Back to deadline day, look at the squad, speed up and let the clock run out.
  await page.click('#tmx [data-dd="back"]');
  await page.click('#ddx [data-dd="squad"]');
  expect(await game.ev('[DD.hid, TMV.tab]')).toEqual([true, 'squad']);
  await page.click('#tmx [data-dd="back"]');
  await game.ev('DD.spd=1');
  await page.click('#ddFF');
  expect(await game.ev('DD.spd')).toBe(3);
  await game.ev('DD.t=DD.tot');
  await game.waitFor(`DD.ph==='sum'`);
  await expect(page.locator('#ddx .ddsum')).toContainText('Window closed');
  await page.click('#ddx [data-dd="end"]');
  expect(await game.ev('[DD.on, twOpen(), S.tm.neg]')).toEqual([false, false, null]);
});

test('CLUB-12 on deadline day "Sell …" asks for confirmation before the player leaves', async ({ game }) => {
  // BUG: the click handler in z_deadline.js is registered first (capture phase) and sells at once,
  // so the confirmation screen from z_squad.js never opens.
  test.fail();
  await deadlineDay(game);
  await game.ev('ddBid(); ddCalls()');
  const n = await game.ev('S.players.length');
  await game.page.click('#ddCalls [data-dd^="sell:"]');
  expect(await game.ev(`[S.players.length, !!document.querySelector('#sqx')]`)).toEqual([n, true]);
});
