// The build tree and what the buildings do.
const { test, expect } = require('./support/game');

const tree = game => game.page.locator('#tree');

test('WEEK-30 building from the tree costs points and money and reveals the next step', async ({ game }) => {
  await game.ev(`ausbau('passwand')`);
  await expect(tree(game).locator('[data-tbuild]')).toBeDisabled(); // 60 of 90 points
  await game.ev('S.pts.k=2000;renderTree()');
  const money = await game.ev('S.money');
  // Prices grow with every building (z_stats.js), so read the current one.
  const cost = await game.ev('UP.passwand.cost(0)');
  expect(cost.k).toBeGreaterThan(0);
  await tree(game).locator('[data-tbuild="passwand"]').click();
  await game.waitFor('S.up.passwand===1 && !PAUSE');
  expect(await game.ev('[S.pts.k,S.money]')).toEqual([2000 - cost.k, money - cost.m]);
  await game.ev(`ausbau('passwand')`);
  await expect(tree(game).locator('[data-tnode="passwand1"]')).toBeVisible();
  await tree(game).locator('[data-ttab="club"]').click();
  await expect(tree(game).locator('[data-tnode="clubhaus0"]')).toBeVisible();
  await tree(game).locator('[data-tclose]').click();
  await expect(tree(game)).not.toHaveClass(/on/);
});

test('WEEK-31 the top gym levels are locked until a higher league', async ({ game }) => {
  await game.ev(`S.up.gym=3;S.pts.d=99999;S.money=1e7;ausbau('gym')`);
  await expect(tree(game).locator('.bb')).toHaveText('Needs Division Four');
  await expect(tree(game).locator('.bb')).toBeDisabled();
  await game.ev('S.lvl=4;renderTree()');
  await expect(tree(game).locator('[data-tbuild="gym"]')).toBeEnabled();
});

test('WEEK-32 buildings change training, recovery, injuries, seats and weekly income', async ({ game }) => {
  const r = await game.ev(`(()=>{
    bkS();delete S.bk.st.physio; // the free physio heals by chance
    const p=S.players[0];
    const day=()=>{p.fit=40;S.day=0;newDay(true);return p.fit};
    const fit=[day()];S.up.gym=1;fit.push(day());S.up.gym=3;fit.push(day());S.up.recov=1;fit.push(day());S.up.gym=0;S.up.recov=0;
    p.inj=5;day();const slow=p.inj;p.inj=5;S.up.icebath=1;day();const ice=p.inj;p.inj=0;
    const mul=[twMul('k')];S.up.passwand=1;mul.push(twMul('k'));S.up.passwand=2;mul.push(twMul('k'));S.up.rasen=3;mul.push(twMul('k'));
    const seats=stadCap();S.up.st_main=1;const more=stadCap()-seats;
    const inc=()=>{weekFinance();return S.fin.inc['Clubhouse bar']};const bar=[inc()];S.up.clubhaus=1;bar.push(inc());
    const slots=[boardSlots()];S.up.banden=1;slots.push(boardSlots());
    const y=[allPlayers().length];S.up.jugend=1;y.push(allPlayers().length);
    return {fit,slow,ice,mul:mul.map(v=>+v.toFixed(3)),more,bar,slots,y}})()`);
  expect(r.fit).toEqual([52, 55, 58, 66]);
  expect([r.slow, r.ice]).toEqual([4, 3]);
  expect(r.mul).toEqual([1, 1.25, 1.665, 2.248]);
  expect(r.more).toBe(3500);
  expect(r.bar[0]).toBe(0);
  expect(r.bar[1]).toBeGreaterThan(0);
  expect(r.slots).toEqual([0, 4]);
  expect(r.y).toEqual([16, 19]);
});

test('WEEK-33 padel, basketball and museum pay out every week', async ({ game }) => {
  const r = await game.ev(`(()=>{
    const run=()=>{S.pts.c=60;S.media=45;const s=S.players.map(p=>p.heart);weekTick();return {c:S.pts.c,media:S.media}};
    R=rng(5);const a=run();S.up.padel=1;S.up.bball=1;S.up.museum=1;R=rng(5);const b=run();return {c:b.c-a.c,media:b.media-a.media}})()`);
  expect(r).toEqual({ c: 10, media: 1 });
});
