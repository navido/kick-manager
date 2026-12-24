// Club shop (merchandise), sponsor lounge, museum and big screen.
const { test, expect } = require('./support/game');

async function build(game, ups) {
  await game.ev(`Object.assign(S.up, ${JSON.stringify(ups)}); buildDynamic(); applyLight(LCUR.v); hud()`);
}
const shop = (page, v) => page.click(`#sheet [data-shop="${v}"]`);

test('CLUB-25 shop prices stay inside limits and orders cost money and arrive', async ({ game }) => {
  const { page } = game;
  await build(game, { fanshop: 1 });
  await game.ev('shopPage()');
  await shop(page, 'open:home');
  const r0 = await game.ev(`({p:S.shop.it.home.p,fair:shopFair('home')})`);
  expect(r0.p).toBe(r0.fair);
  await shop(page, 'p:home:1');
  expect(await game.ev('S.shop.it.home.p')).toBe(r0.p + 1);
  expect(await game.ev(`(shopSetPrice('home',9999), S.shop.it.home.p)`)).toBe(Math.round(r0.fair * 2.2));
  expect(await game.ev(`(shopSetPrice('home',0), S.shop.it.home.p)`)).toBe(14);
  await game.ev('shopPage()');
  const [money, inc] = await game.ev('[S.money,S.shop.it.home.inc]');
  await shop(page, 'ord:home:200');
  expect(await game.ev('[S.money,S.shop.it.home.inc]')).toEqual([money - 3312, inc + 200]); // 200 x £18, 8 % off
});

test('CLUB-26 an order is refused without money or stockroom space', async ({ game }) => {
  await build(game, { fanshop: 1 });
  const stock = () => game.ev('[S.money,shopStock()]');
  await game.ev(`shopS(); S.money=10; shopPage()`);
  const a = await stock();
  await game.ev(`shopOrder('home',50)`);
  expect(await stock()).toEqual(a);
  await game.ev(`S.money=1e7; for(let i=0;i<10;i++) shopOrder('mug',500)`);
  expect(await game.ev('shopStock()')).toBeLessThanOrEqual(900);
});

test('CLUB-27 the shop sells stock in the week change and reports it', async ({ game }) => {
  await build(game, { fanshop: 1 });
  const r = await game.ev(`(()=>{const s=shopS();s.auto=false;const before=shopStock();weekTick();const h=s.h[s.h.length-1];
    return {before,after:shopStock(),h,booked:S.fin.inc['Club shop']}})()`);
  expect(r.h.u).toBeGreaterThan(0);
  expect(r.after).toBe(r.before - r.h.u);
  expect(r.booked).toBe(r.h.rev);
});

test('CLUB-28 auto restock, shop window choice, bigger-shop items and limited editions work', async ({ game }) => {
  const { page } = game;
  await build(game, { fanshop: 1 });
  await game.ev('shopPage()');
  expect(await game.ev(`shopKeys().includes('third')`)).toBe(false);
  await shop(page, 'auto');
  expect(await game.ev('S.shop.auto')).toBe(false);
  await shop(page, 'open:scarf');
  await shop(page, 'win:scarf');
  expect(await game.ev('S.shop.feat')).toBe('scarf');
  const money = await game.ev('S.money');
  await shop(page, 'com:anniv');
  expect(await game.ev('[S.money,S.shop.drop.k]')).toEqual([money - 5000, 'anniv']);
  expect(await game.ev(`(shopCommission('fan'), [S.money,S.shop.drop.k])`)).toEqual([money - 5000, 'anniv']);
  await build(game, { fanshop: 3 });
  expect(await game.ev(`(shopS(), ['third','retro','jacket','ball'].every(k=>shopKeys().includes(k)))`)).toBe(true);
});

test('CLUB-29 the lounge sets prices and catering, hosts sponsors and a networking evening', async ({ game }) => {
  const { page } = game;
  await build(game, { slounge: 1 });
  await game.ev(`S.spons.main={n:'Test Pies',w:5000,weeks:9,qt:'x'}; loungePage()`);
  const open = await game.ev(`Object.keys(CMH).filter(k=>cmCap(k)>0).length`);
  expect(open).toBeLessThan(3); // some packages need level 2
  await expect(page.locator('#sheet [data-cmr^="hp:"]')).toHaveCount(open);
  const sold = await game.ev(`cmSold('lunch')`);
  await game.ev(`const i=document.querySelector('[data-cmr="hp:lunch"]'); i.value=i.max; i.dispatchEvent(new Event('change',{bubbles:true}))`);
  expect(await game.ev(`cmSold('lunch')`)).toBeLessThan(sold);
  await page.click('#sheet [data-cm="cat:2"]');
  expect(await game.ev('S.commercial.hosp.cat')).toBe(2);
  const [money, mood] = await game.ev(`[S.money, cmMood('Test Pies')]`);
  await page.click('#sheet [data-cm="inv:Test Pies"]');
  expect(await game.ev(`[S.money, cmMood('Test Pies')]`)).toEqual([money - 1500, mood + 12]);
  await expect(page.locator('#sheet [data-cm="inv:Test Pies"]')).toBeDisabled();
  await page.click('#sheet [data-cm="net"]');
  expect(await game.ev('[!!S.commercial.net, S.log.some(l=>l.startsWith("Networking evening"))]')).toEqual([true, true]);
  await game.settle();
  await game.ev('loungePage()');
  await expect(page.locator('#sheet [data-cm="net"]')).toBeDisabled();
});

test('CLUB-30 museum exhibits cost money, raise the pull and add weekly income and costs', async ({ game }) => {
  const { page } = game;
  await build(game, { museum: 1 });
  await game.ev('museumPage()');
  const [money, pull] = await game.ev('[S.money, cmAttr()]');
  await page.click('#sheet [data-cm="ex:ball"]');
  expect(await game.ev('[S.money, cmAttr()]')).toEqual([money - 6000, pull + 6]);
  await expect(page.locator('#sheet [data-cm="ex:ball"]')).toHaveCount(0);
  await page.click('#sheet [data-cm="tours"]');
  await page.click('#sheet [data-cm="school"]');
  const r = await game.ev(`(weekFinance(), {m:cmMus(), inc:S.fin.inc.Museum, cost:S.fin.cost['Museum tours']})`);
  expect(r.m.sch).toBe(40);
  expect(r.inc).toBe(r.m.inc);
  expect(r.inc).toBeGreaterThan(0);
  expect(r.cost).toBe(-1200);
});

test('CLUB-31 big screen ad slots stay between 0 and 12 and the content changes the income', async ({ game }) => {
  const { page } = game;
  await build(game, { screen: 1 });
  await game.ev('S.fans=60; screenPage()');
  for (let i = 0; i < 9; i++) await page.click('#sheet [data-cm="sl:1"]');
  expect(await game.ev('S.commercial.scr.slots')).toBe(12);
  await page.click('#sheet [data-cm="mode:reel"]');
  const reel = await game.ev('cmScr()');
  await page.click('#sheet [data-cm="mode:kiss"]');
  const kiss = await game.ev('cmScr()');
  expect(reel.rev).toBeGreaterThan(kiss.rev);
  expect(kiss.fans).toBeGreaterThan(reel.fans);
  await game.ev('S.commercial.scr.slots=1; screenPage()');
  for (let i = 0; i < 3; i++) await page.click('#sheet [data-cm="sl:-1"]');
  expect(await game.ev('[S.commercial.scr.slots, cmScr().rev]')).toEqual([0, 0]);
});
