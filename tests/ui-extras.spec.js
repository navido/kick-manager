// Settings, looks and travel: z_sound, z_look, z_crest, z_arch, z_secure, z_airport,
// z_bus, m_cine, z_snow, z_analyst, z_treeskin.
const { test, expect } = require('./ui-helpers');

test('UI-30 the Sound switch is remembered after a reload', async ({ game }) => {
  const { page } = game;
  await page.click('#menuBtn');
  await page.click('#drawer [data-sound]');
  await expect(page.locator('#drawer [data-sound]')).toContainText('Sound: off');
  await game.reload();
  expect(await game.ev(`[SND.on, localStorage.getItem('km-sound')]`)).toEqual([false, 'off']);
});

test('UI-31 the Simple graphics switch is kept in the save', async ({ game }) => {
  const { page } = game;
  await page.click('#menuBtn');
  await page.click('#drawer [data-gfx]');
  await expect(page.locator('#drawer [data-gfx]')).toHaveAttribute('aria-pressed', 'true');
  expect((await game.stored()).gfx).toBe(1);
  await page.click('#drawer [data-gfx]');
  expect((await game.stored()).gfx).toBe(0);
});

test('UI-32 the crest has 11 shapes and 28 different emblems, and a new choice is saved', async ({ game }) => {
  const pics = await game.ev(`(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
    const draw=(sh,em)=>{g.clearRect(0,0,64,64);drawCrest(g,32,33,56,'#1d2a5a','#f4f4f2',{sh,em},'Test Town');return c.toDataURL()};
    return {shapes:CREST_SH.map((n,i)=>draw(i,0)), emblems:CREST_EM.map((n,i)=>draw(0,i))}})()`);
  expect(pics.shapes).toHaveLength(11);
  expect(new Set(pics.shapes).size).toBe(11);
  expect(pics.emblems).toHaveLength(28);
  expect(new Set(pics.emblems).size).toBe(28);

  await game.ev(`crestSheet()`);
  await game.page.click('#card [data-csh="8"]');
  await game.page.click('#card [data-cem="20"]');
  expect((await game.stored()).club.crest).toEqual({ sh: 8, em: 20 });
});

test('UI-33 building style: first change is free, later changes cost 50,000', async ({ game }) => {
  const { page } = game;
  await game.ev(`S.money=60000; arPage()`);
  await page.click('#card [data-ar="set:2"]');
  expect(await game.ev(`[S.arch, S.money, arStyle()]`)).toEqual([2, 60000, 2]);
  await game.waitFor(`!sheet.classList.contains('on')`);
  await game.ev(`arPage()`);
  await page.click('#card [data-ar="set:1"]');
  expect(await game.ev(`[S.arch, S.money]`)).toEqual([1, 10000]);
  await game.waitFor(`!sheet.classList.contains('on')`);
  await game.ev(`arPage()`);
  await expect(page.locator('#card [data-ar="set:3"]')).toBeDisabled();
  expect((await game.stored()).arch).toBe(1);
});

test('UI-34 fence, gate, cameras and VIP car park grow with the division', async ({ game }) => {
  const at = lvl => game.ev(`S.lvl=${lvl}; buildDynamic(); ({gate:!!T.sites.gate, cameras:SEC.cams?SEC.cams.n:0, garage:!!T.sites.garage})`);
  expect(await at(5)).toEqual({ gate: false, cameras: 0, garage: false });
  expect(await at(3)).toEqual({ gate: true, cameras: 0, garage: false });
  expect(await at(2)).toEqual({ gate: true, cameras: 6, garage: false });
  expect(await at(1)).toEqual({ gate: true, cameras: 12, garage: true });
});

test('UI-35 the day change scene can be skipped', async ({ game }) => {
  await game.ev(`window.__done=0; dayCine(()=>{window.__done=1})`);
  expect(await game.ev(`[CINE.kind, PAUSE]`)).toEqual(['day', true]);
  await game.page.click('#cineSkip');
  expect(await game.ev(`[CINE, PAUSE, window.__done]`)).toEqual([null, false, 1]);
  await expect(game.page.locator('#cineSkip')).toBeHidden();
});

test('UI-36 a lower division drives to the match by coach and the trip can be skipped', async ({ game }) => {
  // The second matchday is an away game.
  await game.ev(`S.week=(S.ss||1)+1; window.__done=0; travelCine(()=>{window.__done=1})`);
  await game.waitFor(`CINE && CINE.kind==='trip'`);
  await game.page.click('#cineSkip');
  expect(await game.ev(`[CINE, window.__done]`)).toEqual([null, 1]);
});

test('UI-37 the top two divisions fly to away games and the flight can be skipped', async ({ game }) => {
  await game.ev(`S.lvl=2; S.week=(S.ss||1)+1; window.__done=0; buildDynamic(); travelCine(()=>{window.__done=1})`);
  await game.waitFor(`CINE && CINE.kind==='air'`);
  await expect(game.page.locator('#app')).toContainText('Away game · Division Two');
  await game.page.click('#cineSkip');
  expect(await game.ev(`[CINE, window.__done]`)).toEqual([null, 1]);
  await expect(game.page.locator('#hud')).not.toHaveClass(/hide/);
});

test('UI-38 "Drive yourself" hands the team bus to the player, Leave ends the drive', async ({ game }) => {
  const { page } = game;
  await game.ev(`S.week=(S.ss||1)+1; window.__done=0; travelCine(()=>{window.__done=1})`);
  await page.click('#cineDrive');
  expect(await game.ev(`MG.on.kind`)).toBe('bus');
  await expect(page.locator('#mgo')).toContainText('overslept');
  await game.waitFor(`T.busG.position.z === 66`); // the drive starts outside the car park
  await page.mouse.move(195, 500);
  await page.mouse.down();
  await page.mouse.move(195, 580, { steps: 4 }); // push towards the bottom of the screen
  await game.waitFor(`T.busG.position.z > 71`);
  await page.mouse.up();
  await page.tap('#mgo .mgq');
  await game.waitFor(`!MG.on && !CINE`);
  expect(await game.ev(`window.__done`)).toBe(1);
});

test('UI-42 the Leave button of the bus drive works with a mouse', async ({ game }) => {
  // BUG: #mgo captures the pointer on pointerdown (z_mini.js, mgEl), also when the
  // pointer is on the button. With a mouse the click then goes to #mgo, not the button.
  // Touch works, see UI-38.
  test.fail();
  await game.ev(`S.week=(S.ss||1)+1; travelCine(()=>{})`);
  await game.page.click('#cineDrive');
  await game.waitFor(`MG.on && T.busG.position.z === 66`);
  await game.page.click('#mgo .mgq');
  await expect.poll(() => game.ev(`!!MG.on`), { timeout: 3000 }).toBe(false);
});

test('UI-39 winter snow: training clears the pitch first', async ({ game }) => {
  const found = await game.ev(`(()=>{S.day=0;S.slot=0;for(let w=1;w<=40;w++){S.week=w;delete S.snow;if(snOn())return w}return 0})()`);
  expect(found, 'a snowy week exists').toBeGreaterThan(0);
  expect(await game.ev(`ctxFor(T.sites.pitch).sub`)).toBe('Snow on the pitch');
  expect(await game.ev(`ctxFor(T.sites.pitch).acts.map(a=>a[0])`)).toContain('snow');
  await game.ev(`startTraining('d')`);
  expect(await game.ev(`[S.snow === snKey(), snOn()]`)).toEqual([true, false]);
  await expect(game.page.locator('#toast')).toHaveText('Kowalski clears the snow first. 20 % fewer points.');
});

test('UI-40 an analyst gives a tip for the line-up and his formation can be taken over', async ({ game }) => {
  const html = () => game.ev(`S.assist=false; lsTactics(opp())`);
  expect(await html()).not.toContain('They play');
  await game.ev(`(S.bk=S.bk||{}).st=S.bk.st||{}; S.bk.st.an={n:'Ada Byron',s:2}`);
  const r = await game.ev(`(()=>{const nx=opp(), a=anOpp(nx); return {a, b:anOpp(nx), pick:asstPick(nx), counter:anCounter(nx), known:Object.keys(FORMS)}})()`);
  expect(r.a).toEqual(r.b); // the same opponent always looks the same
  expect(r.known).toContain(r.a.form);
  expect(r.known).toContain(r.counter.form);
  expect(r.pick.why).toContain(`Ada's report: they play ${r.a.form}.`);
  await game.ev(`S.form=Object.keys(FORMS).find(f=>f!=='${r.counter.form}')`);
  expect(await html()).toContain(`They play ${r.a.form}`);
  expect(await html()).toContain(`data-lform="${r.counter.form}">`);
  await game.ev(`S.form='${r.counter.form}'`);
  expect(await html()).toContain('is a good answer.');
});

test('UI-41 the upgrade board has four tabs and a card for the tapped upgrade', async ({ game }) => {
  const { page } = game;
  await game.ev(`openTree()`);
  await expect(page.locator('#tree.on .tsk-tabs button')).toHaveCount(4);
  for (const tab of await game.ev(`Object.keys(TREE)`)) {
    await page.click(`#tree [data-ttab="${tab}"]`);
    await expect(page.locator(`#tree [data-ttab="${tab}"]`)).toHaveClass('on');
    const nodes = page.locator('#tree .tsk-board [data-tnode]');
    expect(await nodes.count(), tab).toBeGreaterThan(3);
    const id = await nodes.first().getAttribute('data-tnode');
    await nodes.first().dispatchEvent('click');
    expect(await game.ev(`TV.sel`)).toBe(id);
    await expect(page.locator('#tree .tsk-card b.n')).not.toBeEmpty();
  }
  await page.click('#tree [data-tclose]');
  await game.waitFor(`!PAUSE`);
});
