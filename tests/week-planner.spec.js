// The week planner, Next, Skip to Saturday and the Tips list.
const { test, expect } = require('./support/game');

const quiet = game => game.ev('maybeEvent=function(){}');

test('WEEK-20 the week plan can be edited and templates applied', async ({ game }) => {
  await game.ev('showCtx(T.st.co)');
  await game.page.click('[data-act="twplan"]');
  const card = game.page.locator('#card');
  const picker = game.page.locator('#twpk');
  await expect(card).toContainText('Training week');
  await expect(card.locator('[data-tw^="cell:"]')).toHaveCount(15);
  await card.locator('[data-tw="cell:0"]').click();
  await picker.locator('[data-tw="int:2"]').click();
  await picker.locator('[data-tw="set:t"]').click();
  expect(await game.ev('S.tw.g[0]')).toEqual({ k: 't', i: 2 });
  // Evenings need floodlights, video needs the video room.
  await card.locator('[data-tw="cell:2"]').click();
  await expect(picker.locator('[data-tw="set:k"]')).toBeDisabled();
  await expect(picker.locator('[data-tw="set:vid"]')).toBeDisabled();
  await picker.locator('.twhd [data-tw="x"]').click();
  await card.locator('[data-tw="tpl:light"]').click();
  expect(await game.ev('[S.tw.g[0],S.tw.g[2]]')).toEqual([{ k: 'k', i: 0 }, { k: 'free' }]);
});

test('WEEK-21 Next runs the planned slot', async ({ game }) => {
  await quiet(game);
  await game.ev(`allPlayers().forEach(p=>p.fit=40);twS().g[0]={k:'rec'};hud()`);
  await expect(game.page.locator('#nextBtn')).toContainText('Recovery');
  await game.page.click('#nextBtn');
  await game.waitFor('S.slot===1');
  expect(await game.ev('[...new Set(S.players.map(p=>p.fit))]')).toEqual([60]);
  expect(await game.ev('S.plan["1_0_0"]')).toBe('rec');
});

test('WEEK-22 Skip to Saturday runs the whole plan and pays out points', async ({ game }) => {
  await quiet(game);
  const before = await game.ev('({money:S.money,pts:Object.assign({},S.pts),xp:S.players.reduce((a,p)=>a+CK.reduce((b,k)=>b+p.a[k]*20+p.xp[k],0),0)})');
  await game.page.click('#skipSat');
  await game.waitFor('S.day===5 && !SIM.pending');
  await game.waitFor('CK.every(k=>S.pts[k]>60)', 30_000);
  const after = await game.ev('({money:S.money,slot:S.slot,done:S.tw.done.filter(Boolean).length,xp:S.players.reduce((a,p)=>a+CK.reduce((b,k)=>b+p.a[k]*20+p.xp[k],0),0)})');
  expect(after).toMatchObject({ money: before.money, slot: 0, done: 15 });
  expect(after.xp).toBeGreaterThan(before.xp);
});

test('WEEK-23 family day, outing, load warnings and away travel', async ({ game }) => {
  const r = await game.ev(`(()=>{
    S.moral=50;S.fans=50;const tot={d:0,k:0,t:0,c:0};twDo({k:'fam'},tot);const fam=[S.moral,S.fans,tot.c];
    const money=S.money;twDo({k:'out'},tot);const out=money-S.money;
    twS().g.fill({k:'k',i:2});S.up.flutlicht=1;const heavy=twLoadTxt(twLoad())[0];
    twS().g.fill({k:'rec'});const easy=twLoadTxt(twLoad())[0];
    const home1=[home(),twBlock(13)];S.week=2;S.lvl=2;const away=[home(),twBlock(13).n,twBlock(14).n];
    return {fam,out,heavy,easy,home1,away}})()`);
  expect(r).toEqual({ fam: [56, 51, 20], out: 800, heavy: 'Too much', easy: 'Easy',
    home1: [true, null], away: [false, 'Flight', 'Hotel'] });
});

test('WEEK-24 the Tips list opens, a tip can be put off and Go opens the right screen', async ({ game }) => {
  await game.page.click('#tipsBtn');
  const card = game.page.locator('#card');
  await expect(card).toContainText('What to do next');
  const first = await game.ev('TIPS_CUR[0].id');
  await card.locator('[data-tiphide="0"]').click();
  expect(await game.ev(`[S.tipHide["${first}"], TIPS_CUR.some(x=>x.id==="${first}")]`)).toEqual([1, false]);
  const i = await game.ev(`TIPS_CUR.findIndex(x=>x.id==='shop')`);
  await card.locator(`[data-tipgo="${i}"]`).click();
  await expect(game.page.locator('#tree')).toHaveClass(/on/);
});

test('WEEK-25 the Tips list offers no training on matchday', async ({ game }) => {
  // BUG: with three tired players the tip "Pick light training" opens the training
  // sheet on Saturday and Sunday too. The session then really runs, again and again,
  // because no slot is used up after Friday.
  test.fail();
  await game.ev('S.day=5;S.players.slice(0,3).forEach(p=>p.fit=40);hud()');
  await game.page.click('#tipsBtn');
  const i = await game.ev(`TIPS_CUR.findIndex(x=>x.id==='tired')`);
  await game.page.click(`#card [data-tipgo="${i}"]`);
  await game.page.click('#card [data-train="k"]');
  await game.page.waitForTimeout(1500);
  expect(await game.ev('TR.on')).toBe(false);
});
