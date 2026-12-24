// Pitch care, courts, academy, travel, wonderkid, promises and easter eggs.
const { test, expect } = require('./support/game');

const card = game => game.page.locator('#card');
const click = (game, sel) => card(game).locator(sel).click();

test('WEEK-50 pitch care raises the condition and takes the groundsman\'s job', async ({ game }) => {
  await game.ev('gdS().cond=50;gdS().rain=false;gdPage()');
  await click(game, '[data-gd="care:water"]');
  expect(await game.ev('gdS().cond')).toBe(53);
  await click(game, '[data-gd="care:roll"]');
  expect(await game.ev('gdS().cond')).toBe(57);
  await expect(card(game).locator('[data-gd="care:feed"]')).toBeDisabled(); // one job per slot
  await click(game, '[data-gd="hire:head"]');
  const money = await game.ev('S.money');
  await click(game, '[data-gd="care:feed"]'); // the head of grounds allows a second job
  expect(await game.ev('[S.money,gdJobsLeft(),gdS().cond>57]')).toEqual([money - 2000, 0, true]);
  expect(await game.ev('(weekFinance(),S.fin.cost["Ground staff"])')).toBeLessThan(0);
});

test('WEEK-51 mowing changes the pitch pattern', async ({ game }) => {
  await game.ev('gdS().pat="stripes";gdPage()');
  const k = await game.ev(`GPAT.find(p=>p.k!=='stripes'&&(!p.lock||p.lock())).k`);
  await click(game, `[data-gd="pat:${k}"]`);
  await click(game, '[data-gd="mow"]');
  await game.page.click('#gdmw [data-gd="skip"]');
  expect(await game.ev('gdS().pat')).toBe(k);
});

test('WEEK-52 court challenge once a day and weekly prize', async ({ game }) => {
  await game.ev('S.up.padel=1;LZ.tab="ch";lzLeague()');
  await click(game, '[data-lz="sel:0"]');
  await click(game, '[data-lz="sel:1"]');
  const c = await game.ev('S.pts.c');
  await click(game, '[data-lz="challenge"]');
  expect(await game.ev('lzBond(0,1)')).toBe(1);
  expect(await game.ev(`S.pts.c-${c}===(lzS().last.win?5:3)`)).toBe(true);
  await expect(card(game).locator('[data-lz="challenge"]')).toBeDisabled();
  await game.ev('lzWeek();LZ.tab="pad";S.players.forEach(p=>p.heart=5);lzLeague(true)');
  const pid = await game.ev('lzS().prize.pid');
  await click(game, '[data-lz="prize:trophy"]');
  expect(await game.ev(`[findP(${pid}).heart,lzS().prize.done]`)).toEqual([6, 'trophy']);
});

test('WEEK-53 booking away travel and signing a youth trialist', async ({ game }) => {
  await game.ev('lzTravel()');
  await click(game, '[data-lz="mode:hotel"]');
  const t = await game.ev('({cost:lzTripFx(LZ.draft,lzAway()).cost,money:S.money})');
  await click(game, '[data-lz="trip"]');
  expect(await game.ev('[S.money,S.leisure.trip.mode]')).toEqual([t.money - t.cost, 'hotel']);
  await game.ev('closeSheet()');
  const id = await game.ev(`(()=>{const k=lzKid('local');lzS().ac.trial.push(k);lzAcademy();return k.id})()`);
  await click(game, '[data-lz="scout:region"]');
  expect(await game.ev('[S.money,lzS().ac.send.r]')).toEqual([t.money - t.cost - 5000, 'region']);
  await click(game, `[data-lz="sign:${id}"]`);
  expect(await game.ev(`[S.youth.some(p=>p.id===${id}),lzS().ac.trial.length]`)).toEqual([true, 0]);
});

test('WEEK-54 youth intake brings three kids and the wonderkid can be sold', async ({ game }) => {
  await game.ev('wkIntake()');
  expect(await game.ev('[S.youth.length,wkKid(wkS().st[0].id).pot]')).toEqual([6, 20]);
  await game.page.click('#wkx [data-wk="close"]');
  await game.waitFor('!PAUSE && !WK.on');
  await game.ev('wkS().st[0].step=4;wkBeat(wkS().st[0])');
  const s = await game.ev('({id:wkS().st[0].id,amt:wkS().st[0].amt,money:S.money})');
  await game.page.click('#wkx [data-wk="sell"]');
  expect(await game.ev(`[S.money,!!wkKid(${s.id}),wkS().st[0].end]`)).toEqual([s.money + s.amt, false, 1]);
});

test('WEEK-55 a player who was promised games complains and can be answered', async ({ game }) => {
  await game.ev(`S.players[0].role='start';S.players[0].heart=6;for(let i=0;i<3;i++)pmCount([])`);
  expect(await game.ev('[S.players[0].heart,pmInfo(S.players[0]).state]')).toEqual([4.5, 'broken']);
  await game.ev('pmS().q=[];pmOpen(0,"role")');
  await game.page.click('#pmx [data-pm="ok:start"]');
  expect(await game.ev('[S.players[0].heart,pmT(0).hard]')).toEqual([6, 1]);
  await game.page.click('#pmx [data-pm="done"]');
  await game.waitFor('!PMX.on && !PAUSE');
  // Benched again after the hard promise: the player wants to leave.
  expect(await game.ev('pmCount([])')).toEqual([{ id: 0, k: 'leave' }]);
});

test('WEEK-56 the Believe sign and the investor offer', async ({ game }) => {
  await game.ev('S.moral=80;eggWeek()');
  expect(await game.ev('S.believe')).toBe(1);
  const b = await game.ev('({c:S.pts.c,moral:S.moral})');
  await game.ev('believeTap();believeTap();believeTap()');
  await game.waitFor(`S.pts.c===${b.c + 15}`);
  expect(await game.ev('S.moral')).toBe(b.moral + 3);
  await game.ev('believeTap();believeTap();believeTap()'); // once a week only
  const money = await game.ev('S.money');
  await game.ev('S.invOffer=1;eggOffers()');
  await click(game, '[data-egg="inv1"]');
  expect(await game.ev('[S.money,S.invest,S.moral]')).toEqual([money + 3e6, 1, b.moral + 3]);
});
