// Dock, name tags, camera and walking (j_main.js, f_ui.js, z_control.js, k_nav.js, y_ride.js).
const { test, expect } = require('./ui-helpers');

/** Screen position of a point in the 3D world. */
const screen = (game, x, y, z) => game.ev(`(()=>{T.cam.updateMatrixWorld();const [sx,sy,ok]=toScreen(${x},${y},${z});return {x:sx,y:sy,ok}})()`);
async function drag(page, from, to) {
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(from[0] + (to[0] - from[0]) * i / 6, from[1] + (to[1] - from[1]) * i / 6);
  await page.mouse.up();
}
/** Put only the manager on an empty spot and the camera over it. */
const alone = game => game.ev(`T.ents.forEach(e=>{if(e!==T.me)e.G.visible=false}); __g.tp(8,6); CAM.home=[8,6]; CAM.focus=null; CAM.zoom=CAM.vz=CAM.uz=.45`);

test('UI-20 the dock opens Plan, Squad, Build and Club', async ({ game }) => {
  const { page } = game;
  await page.click('#dock [data-nav="kal"]');
  await expect(page.locator('#sheet.on #card h2')).toBeVisible();
  expect(await game.ev(`PAUSE`)).toBe(true);
  await game.closeSheet();
  await page.click('#dock [data-nav="kader"]');
  await expect(page.locator('#sheet.on #card h2')).toHaveText('Squad');
  await game.closeSheet();
  await page.click('#dock [data-nav="ausbau"]');
  await expect(page.locator('#tree.on')).toBeVisible();
  await page.click('#tree [data-tclose]');
  await game.waitFor(`!PAUSE`);
  await page.click('#dock [data-nav="club"]');
  await expect(page.locator('#cbx.on')).toBeVisible();
});

test('UI-21 the top bar shows day, week, money, position and the four points', async ({ game }) => {
  const { page } = game;
  await game.ev(`S.money=1234567; Object.assign(S.pts,{d:11,k:22,t:33,c:44}); hud()`);
  await expect(page.locator('#dname')).toHaveText('Monday');
  await expect(page.locator('#wsub')).toHaveText('3 Aug · Morning');
  expect(await page.locator('#money').innerText()).toContain(await game.ev(`fmt(1234567)`));
  await expect(page.locator('#pos')).toContainText('Division Five');
  for (const [k, v] of [['d', '11'], ['k', '22'], ['t', '33'], ['c', '44']]) await expect(page.locator(`#p-${k} b`)).toHaveText(v);
});

test('UI-27 tapping a point in the top bar explains it', async ({ game }) => {
  // BUG: z_statlook.js listens for taps on #ptsbar, but the whole top bar has
  // pointer-events:none, so a tap goes to the map and the explanation never opens.
  test.fail();
  await game.ev(`const n=$('#rvb'); if(n)n.classList.remove('on')`); // rival news lies over the bar
  await game.page.waitForTimeout(700);
  const box = await game.page.locator('#p-d').boundingBox();
  await game.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(game.page.locator('#stInfo')).toContainText('Defence stops goals', { timeout: 2000 });
});

test('UI-22 dragging moves the map, the wheel zooms within limits and Recenter returns', async ({ game }) => {
  const { page } = game;
  const home = () => game.ev(`CAM.home.slice()`);
  const before = await home();
  await drag(page, [200, 420], [320, 420]);
  const after = await home();
  expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeGreaterThan(5);

  await page.mouse.move(200, 420);
  for (let i = 0; i < 30; i++) await page.mouse.wheel(0, 400);
  await game.waitFor(`CAM.zoom === 2.6`);
  for (let i = 0; i < 40; i++) await page.mouse.wheel(0, -400);
  await game.waitFor(`CAM.zoom === 0.35`);

  await game.ev(`CAM.vel=null; CAM.home=[200,-100]`); // far out, at the stadium
  await expect(page.locator('#recenter')).toHaveText('◎ Back to the grounds');
  await page.click('#recenter');
  await game.waitFor(`CAM.home[0] === -27 && CAM.home[1] === 6`);
  await expect(page.locator('#recenter')).toBeHidden();
});

test('UI-23 tapping the manager offers Control, a drag walks, Escape stops', async ({ game }) => {
  const { page } = game;
  await alone(game);
  await expect.poll(async () => Math.abs((await screen(game, 8, 1.1, 6)).x - 195)).toBeLessThan(40);
  await game.waitFor(`Math.abs(CAM.tx-8)<.2 && Math.abs(CAM.tz-6)<.2`);
  const p = await screen(game, 8, 1.1, 6);
  await expect(page.locator('#tags')).toContainText('You');
  await page.mouse.click(p.x, p.y);
  await expect(page.locator('#ctx .ctx-h small')).toHaveText('That is you');
  await page.click('#ctx [data-act="ctl"]');
  await expect(page.locator('#ctlBar')).toContainText('You control');
  await expect(page.locator('#ctlBar')).toContainText('Alex Hartley');
  expect(await game.ev(`CTL.e === T.me`)).toBe(true);

  const x0 = await game.ev(`T.me.x`);
  await page.mouse.move(150, 500);
  await page.mouse.down();
  await page.mouse.move(250, 500, { steps: 4 });
  await expect(page.locator('#joy')).toBeVisible();
  await game.waitFor(`T.me.x > ${x0} + 1.5`);
  await page.mouse.up();
  await expect(page.locator('#joy')).toBeHidden();

  await page.keyboard.press('Escape');
  expect(await game.ev(`CTL.e`)).toBeNull();
  await expect(page.locator('#ctlBar')).toBeHidden();
});

test('UI-24 the groundsman can be taken over to start and park the mower', async ({ game }) => {
  const { page } = game;
  await game.ev(`const e=T.st.wart; e.away=false; e.G.visible=true; ctlStart(e)`);
  await page.click('#ctlAct [data-ctl="mow"]');
  expect(await game.ev(`!!CTL.mow && !T.st.wart.G.visible`)).toBe(true);
  await expect(page.locator('#ctlPc')).toHaveText('0 %');
  await page.click('#ctlAct [data-ctl="park"]');
  expect(await game.ev(`!CTL.mow && T.st.wart.G.visible`)).toBe(true);
  await page.click('#ctlBar [data-ctl="stop"]');
  expect(await game.ev(`CTL.e`)).toBeNull();
});

test('UI-25 walking paths go around buildings', async ({ game }) => {
  const r = await game.ev(`(()=>{
    const b=T.solid.filter(b=>b[2]-b[0]>5&&b[3]-b[1]>5)[0];
    const cz=(b[1]+b[3])/2, a=[b[0]-4,cz], z=[b[2]+4,cz];
    const path=findPath(...a,...z);
    let prev=a, inside=0;
    for(const q of path){ for(let t=0;t<=1;t+=.01){const x=prev[0]+(q[0]-prev[0])*t, y=prev[1]+(q[1]-prev[1])*t;
      if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3])inside++} prev=q }
    return {blockedMiddle:navBlocked((b[0]+b[2])/2,cz), steps:path.length, end:path[path.length-1], want:z, inside};
  })()`);
  expect(r.blockedMiddle).toBe(true);
  expect(r.steps).toBeGreaterThan(1);
  expect(r.inside).toBe(0);
  expect(r.end).toEqual(r.want);
});

test('UI-26 the manager takes a bike for long ways and gets off on arrival', async ({ game }) => {
  await game.ev(`__g.tp(8,6); T.me.speed=2.6; T.me.go(9,6)`);
  expect(await game.ev(`T.me.ride || null`)).toBeNull();
  await game.ev(`T.me.go(48,40)`);
  expect(await game.ev(`[T.me.ride, T.me.speed]`)).toEqual(['bike', 6.5]);
  await game.waitFor(`!T.me.ride`, 90_000);
  expect(await game.ev(`T.me.speed`)).toBe(2.6);
});
