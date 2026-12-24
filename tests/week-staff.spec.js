// Staff, kitchen, medical centre and the back room.
const { test, expect } = require('./support/game');

const card = game => game.page.locator('#card');

test('WEEK-40 staff can be hired, sent on a course and released', async ({ game }) => {
  await game.ev(`bkStaff('coach')`);
  const c = await game.ev(`({w:bkS().off.fit[0].w,s:bkS().off.fit[0].s,money:S.money})`);
  await card(game).locator('[data-bk="hire:fit:0"]').click();
  expect(await game.ev('[S.bk.st.fit.s,S.money]')).toEqual([c.s, c.money - c.w * 2]);
  await card(game).locator('[data-bk="course:co"]').click(); // the free coach: 2 to 3 stars
  expect(await game.ev('[S.bk.st.co.s,S.money]')).toEqual([3, c.money - c.w * 2 - 30000]);
  const wages = await game.ev('(weekFinance(),S.fin.cost.Staff)');
  expect(wages).toBe(-c.w);
  await card(game).locator('[data-bk="sack:fit"]').click();
  expect(await game.ev('[!!S.bk.st.fit,S.money]')).toEqual([false, c.money - c.w * 2 - 30000 - c.w * 3]);
});

test('WEEK-41 the kitchen menu costs money and feeds the squad', async ({ game }) => {
  await game.ev('S.lvl=3;S.up.kitchen=2;bkStaff();kitPage()');
  await card(game).locator('[data-bk="kset:steak"]').click();
  expect(await game.ev('bkS().menu.d[0]')).toBe('steak');
  const r = await game.ev(`(()=>{weekFinance();const cost=-S.fin.cost.Kitchen,rest=S.fin.inc.Restaurant;
    const p=S.players.find(q=>shFav(q)!=='steak');p.fit=50;shEat(0);return {cost,rest,fit:p.fit,calc:shFoodCost()}})()`);
  expect(r.cost).toBe(r.calc);
  expect(r.cost).toBeGreaterThan(0);
  expect(r.rest).toBeGreaterThan(0);
  expect(r.fit).toBeCloseTo(52.2, 5); // steak: +2, restaurant level makes dishes 10 % better
});

test('WEEK-42 the medical centre treats, checks and brings players back early', async ({ game }) => {
  await game.ev('S.up.medic=2;S.players[0].inj=3;S.players[1].inj=6;S.players[2].fit=30;medPage()');
  const money = await game.ev('S.money');
  await card(game).locator('[data-bk="mplan:1:treat"]').click();
  expect(await game.ev('S.players[1].tp')).toBe('treat');
  await card(game).locator('[data-bk="mback:0"]').click();
  expect(await game.ev('[S.players[0].inj,S.players[0].early]')).toEqual([0, 3]);
  await card(game).locator('[data-bk="mcheck"]').click();
  expect(await game.ev('S.players[2].fit')).toBe(42);
  await expect(card(game).locator('[data-bk="mcheck"]')).toBeDisabled();
  // The check-up is billed with the week, not at once.
  const check = await game.ev('medChkC()');
  expect(await game.ev('(weekFinance(),[S.money,-S.fin.cost.Medical])')).toEqual([money, check]);
});

test('WEEK-43 bar prices, gym programme, ice bath and video insight', async ({ game }) => {
  await game.ev('S.up.clubhaus=1;S.up.icebath=1;allPlayers().forEach(p=>p.fit=50);bkBar(null)');
  const inc = await game.ev('bkBarInc()');
  await card(game).locator('[data-bk="bprice:1"]').click();
  expect(await game.ev('S.bk.bar.p')).toBe(3);
  expect(await game.ev('bkBarInc()')).toBeGreaterThan(inc);
  await game.ev('closeSheet()');
  await game.ev('bkGym(null)');
  await card(game).locator('[data-bk="gym:DF:str"]').click();
  expect(await game.ev('S.bk.gym.DF')).toBe('str');
  await card(game).locator('[data-bk="ice"]').click();
  expect(await game.ev('[S.players[0].fit,bkIceOk()]')).toEqual([62, false]);
  await game.ev('closeSheet()');
  await game.ev('bkVideo(null)');
  await expect(card(game).locator('[data-bk="ins:2"]')).toBeDisabled(); // needs an analyst
  await card(game).locator('[data-bk="ins:0"]').click();
  expect(await game.ev('[S.bk.vid.i,S.bk.vid.md]')).toEqual([0, 1]);
});
