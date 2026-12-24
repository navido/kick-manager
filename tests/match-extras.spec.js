// Mini games, rivals, statistics, trophies, the other team and the season calendar.
// One game is booted per worker and reset to the same fresh club before every test.
const base = require('@playwright/test');
const { Game, expect } = require('./support/game');

const test = base.test.extend({
  world: [async ({ browser }, use) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const game = new Game(await context.newPage());
    await game.prepare();
    await game.load();
    await game.newClub();
    game.snap = await game.ev(`JSON.stringify(S)`);
    await use(game);
    await context.close();
  }, { scope: 'worker', timeout: 120_000 }],
  game: async ({ world: game }, use) => {
    await game.ev(`(()=>{ if(MG.on)mgEnd(); if(CINE)endCine(true); M=null; $('#match').classList.remove('on');
      $('#hud').classList.remove('hide'); $('#dock').classList.remove('hide'); FL.q.length=0; TRQ.length=0; })()`);
    await game.closeSheet();
    await game.page.waitForTimeout(150);
    await game.ev(`S=JSON.parse(${JSON.stringify(game.snap)}); applyForm(); R=rng(7); PAUSE=false; LSEL=-1`);
    game.errors.length = 0;
    await use(game);
    expect(game.errors, 'uncaught errors in the game').toEqual([]);
  },
});

/** Kick off directly. Mini games are switched off so that the engine alone decides. */
async function kickOff(game, setup = '') {
  await game.ev(`${setup}; S.lineup=S.lineup||autoLineup(); startMatch()`);
  await game.waitFor('!!M');
  // sp=0: the clock only moves when a test calls mstep(), so results do not depend on frame timing.
  await game.ev(`M.spA=[99]; M.spK=99; M.sp=0`);
}
/** Set a full-time score without playing, then book the result. */
const book = (game, h, a) => game.ev(`(M.h=${h},M.a=${a},M.min=90,M.done=true,finishMatch(),true)`);
/** Advance a running mini game by hand until the condition holds. */
const tickUntil = (game, cond) => game.ev(`(()=>{const g=MG.on;let n=0;while(MG.on===g&&!(${cond})&&n++<600)g.tick(.05);return n<600})()`);
const shootGame = game => game.ev(`mgShoot({who:mgTaker()}),true`);

test('MATCH-23 the action bar picks a training session without a second dialog', async ({ game }) => {
  const acts = await game.ev(`ctxFor({kind:'site',key:'pitch'}).acts.map(a=>a[0])`);
  expect(acts).toEqual(expect.arrayContaining(['qt:k', 'qt:t', 'qt:d', 'qt:c', 'qi']));
  expect(acts).not.toContain('train');
  const int = await game.ev(`(TR.int=1, doAct('qi'), TR.int)`);
  expect(int).toBe(2);
});

test('MATCH-30 free kick practice takes a swiped shot and Leave ends it', async ({ game }) => {
  await shootGame(game);
  await game.waitFor(`!!MG.on && MG.on.st==='aim'`);
  expect(await game.page.textContent('#mgo .mgtt small')).toBe('Shooting practice');
  await game.page.waitForFunction(() => !!document.elementFromPoint(195, 700)?.closest('#mgo'));
  await game.page.mouse.move(195, 700);
  await game.page.mouse.down();
  await game.page.mouse.move(215, 500, { steps: 4 });
  await game.page.mouse.move(235, 300, { steps: 4 });
  await game.page.mouse.up();
  await game.waitFor(`MG.on.st!=='aim' || MG.on.i>0`);
  expect(await tickUntil(game, 'g.i===1')).toBe(true);
  expect(await game.ev(`[MG.on.res.length, ['goal','saved','wall','post','over','wide'].includes(MG.on.hit||'goal'), PAUSE]`)).toEqual([1, true, true]);
  await game.page.tap('#mgo .mgq');
  await game.waitFor(`!MG.on`);
  expect(await game.ev(`PAUSE`)).toBe(false);
});

// BUG: the mini game layer captures every pointer, also one that starts on its button.
// With a mouse the click then goes to the layer, so Leave, Skip and
// "Let the driver do it" do nothing on a desktop computer. Touch works.
test('MATCH-38 the Leave button of a mini game also works with a mouse', async ({ game }) => {
  test.fail();
  await game.ev(`mgRondo(),true`);
  await game.page.waitForTimeout(800);
  await game.page.click('#mgo .mgq');
  expect(await game.ev(`!!MG.on`)).toBe(false);
});

test('MATCH-31 five practice shots end with a score and a record', async ({ game }) => {
  await shootGame(game);
  await game.ev(`(()=>{const g=MG.on;g.res=[true,true,true,false,false];g.finish()})()`);
  expect(await game.ev(`({on:!!MG.on,best:S.mg.best.shoot})`)).toEqual({ on: false, best: 3 });
  await game.waitFor(`!!FL.on`);
  expect(await game.ev(`FL.on.title`)).toBe('3 of 5 scored');
});

test('MATCH-32 practice gives points only once a day', async ({ game }) => {
  const r = await game.ev(`(()=>{const m0=S.moral;FL.q.length=0;FL.on=null;mgPay('keep','d',1,'a','b');const d=Object.assign({},S.mg.day),m1=S.moral;mgPay('keep','d',1,'a','b');
    return {first:m1-m0,second:S.moral-m1,gains:(FL.q[0]||{}).gains,rows:(FL.q[0]||{}).rows,d}})()`);
  expect(r.first).toBe(1);
  expect(r.second).toBe(0);
  expect(r.gains).toBeFalsy();
  expect(r.rows[0][0]).toContain('once a day');
  expect(r.d.keep).toBeGreaterThan(0);
});

test('MATCH-33 in goalkeeper practice the right dive saves and the wrong one concedes', async ({ game }) => {
  await game.ev(`mgKeep({}),true`);
  const dive = right => game.ev(`(()=>{const g=MG.on,i=g.i;g.z=2.5;g.y=1.2;g.st='fly';g.q=0;g.dv=null;g.T=1;g.dive(${right}?[g.z,g.y]:[-3,1.2]);while(g.st!=='res')g.tick(.05);const r=g.res[i];while(g.i===i)g.tick(.05);return r})()`);
  expect(await dive(true)).toBe(true);
  expect(await dive(false)).toBe(false);
  await game.ev(`MG.on.quit()`);
  expect(await game.ev(`!!MG.on`)).toBe(false);
});

test('MATCH-34 the rondo scores a pass to a free team-mate and ends on a tackle', async ({ game }) => {
  await game.ev(`mgRondo(),true`);
  const score = await game.ev(`(()=>{const g=MG.on;g.d.forEach(d=>d.G.position.set(100,0,100));const j=g.p.findIndex((e,i)=>i!==g.h&&g.open(i));
    const [x,y]=toScreen(g.p[j].x,.9,g.p[j].z);g.q=0;g.ptr('d',x,y);while(g.st==='pass')g.tick(.05);return {s:g.score,h:g.h===g.to,st:g.st}})()`);
  expect(score).toEqual({ s: 1, h: true, st: 'hold' });
  const lost = await game.ev(`(()=>{const g=MG.on,h=g.p[g.h];g.d[0].G.position.set(h.x,0,h.z);g.tick(.001);const st=g.st;while(MG.on===g)g.tick(.1);return {st,best:S.mg.best.rondo}})()`);
  expect(lost).toEqual({ st: 'end', best: 1 });
});

test('MATCH-35 a penalty or free kick in the match can be taken by hand', async ({ game }) => {
  await kickOff(game);
  await game.ev(`M.decN=4; M.min=20; M.ps=0; M.z=3; M.spA=[12,99]`);
  const before = await game.ev(`({h:M.h,shots:M.shots[0],res:act()})`);
  expect(before.res).toBe('dec');
  await game.waitFor(`!!MG.on`);
  const kind = await game.ev(`MG.on.who.name`);
  expect(kind.length).toBeGreaterThan(3);
  await game.ev(`MG.on.quit()`);
  const after = await game.ev(`({h:M.h,shots:M.shots[0],taken:stS().pen[0]+stS().fk[0],scored:stS().pen[1]+stS().fk[1],mg:!!MG.on})`);
  expect(after.mg).toBe(false);
  expect(after.shots).toBe(before.shots + 1);
  expect(after.taken).toBe(1);
  expect(after.h - before.h).toBe(after.scored);
});

test('MATCH-36 a penalty against us puts the keeper in your hands', async ({ game }) => {
  await kickOff(game);
  await game.ev(`M.decN=4; M.min=20; M.ps=1; M.z=3; M.spK=12; act()`);
  await game.waitFor(`!!MG.on && MG.on.kind==='keep'`);
  await game.ev(`MG.on.quit()`);
  const r = await game.ev(`({a:M.a,taken:stS().sv[0],saved:stS().sv[1],shots:M.shots[1]})`);
  expect(r.taken).toBe(1);
  expect(r.shots).toBe(1);
  expect(r.a + r.saved).toBe(1);
});

test('MATCH-37 skipping a match never opens a mini game', async ({ game }) => {
  await kickOff(game);
  await game.ev(`M.spA=[5,6,7]; M.spK=5; runToEnd()`);
  expect(await game.ev(`({mg:!!MG.on,done:M.done,taken:stS().pen[0]+stS().fk[0]+stS().sv[0]})`)).toEqual({ mg: false, done: true, taken: 0 });
});

test('MATCH-40 each season has a rival from your league, shown in an intro card', async ({ game }) => {
  const r = await game.ev(`(rvPick(), {name:S.rivals.name,season:S.rivals.season,others:S.teams.slice(1).map(t=>t.n)})`);
  expect(r.others).toContain(r.name);
  expect(r.season).toBe(1);
  await game.ev(`rvIntro()`);
  await game.page.waitForSelector('#rvb.on');
  const txt = await game.page.textContent('#rvb');
  expect(txt).toContain('Meet your rival');
  expect(txt).toContain(r.name);
  await game.page.click('#rvb .rvgo');
  expect(await game.ev(`$('#rvb').classList.contains('on')`)).toBe(false);
});

test('MATCH-41 a derby moves fans, morale and press more than a normal match', async ({ game }) => {
  const play = async (derby, h, a) => {
    await game.ev(`M=null; S=JSON.parse(${JSON.stringify(game.snap)}); R=rng(7); S.rivals={name:${derby ? 'opp().n' : "'nobody'"},season:1,h2h:[],hist:[]}`);
    await kickOff(game);
    await book(game, h, a);
    return game.ev(`({fans:S.fans,moral:S.moral,media:S.media,h2h:S.rivals.h2h.map(x=>x.res),log:S.log.join('|')})`);
  };
  const win = await play(false, 2, 0), dwin = await play(true, 2, 0), loss = await play(false, 0, 2), dloss = await play(true, 0, 2);
  expect([dwin.fans - win.fans, dwin.moral - win.moral, dwin.media - win.media]).toEqual([7, 8, 3]);
  expect([dloss.fans - loss.fans, dloss.moral - loss.moral, dloss.media - loss.media]).toEqual([-6, -7, -2]);
  expect(dwin.h2h).toEqual(['w']);
  expect(dwin.log).toContain('Derby won');
  expect(win.h2h).toEqual([]);
});

test('MATCH-42 the league table marks the rival', async ({ game }) => {
  await game.ev(`rvPick(); liga()`);
  const marked = await game.page.$$eval('#card table tr', l => l.filter(r => r.querySelector('.rvtag')).map(r => r.children[1].textContent));
  expect(marked).toEqual([await game.ev(`S.rivals.name+'Rival'`)]);
});

test('MATCH-43 other results are shown live and match the final table', async ({ game }) => {
  await kickOff(game);
  await game.ev(`M.decN=4; while(M.min<20)mstep(); renderMatch()`);
  expect(await game.page.textContent('#rvlive .rvlab')).toBe('Live');
  const fx = await game.ev(`(runToEnd(), M.rv.fx.map(f=>[[f.x.n,f.gx,f.gy,f.x.G,f.x.A],[f.y.n,f.gy,f.gx,f.y.G,f.y.A]]))`);
  expect(fx).toHaveLength(4);
  for (const [n, gf, ga, G, A] of fx.flat()) expect([G, A], n).toEqual([gf, ga]);
  expect(await game.page.textContent('#rvlive .rvlab')).toBe('Final');
});

test('MATCH-44 the season review says who finished higher, us or the rival', async ({ game }) => {
  await game.ev(`rvPick(); const me=S.teams[0]; me.P=60; seasonEnd()`);
  await game.page.waitForSelector('#card .rvstory.win');
  expect(await game.ev(`S.rivals.hist.map(h=>({s:h.season,above:h.above,pos:h.pos}))`)).toEqual([{ s: 1, above: true, pos: 1 }]);
});

test('MATCH-50 results are counted on the statistics page', async ({ game }) => {
  await kickOff(game);
  await book(game, 3, 1);
  expect(await game.ev(`({h:S.st.g.h,last:[S.st.last[0].h,S.st.last[0].a],ws:S.st.ws,cs:S.st.cs})`)).toEqual({ h: [1, 0, 0, 3, 1], last: [3, 1], ws: 1, cs: 0 });
  await game.ev(`M=null; $('#match').classList.remove('on'); statPage('res')`);
  const txt = await game.page.textContent('#card');
  expect(txt).toContain('Win rate100 %');
});

test('MATCH-51 the money book adds up to the change in cash', async ({ game }) => {
  const d = await game.ev(`(ldS(), weekTick(), ldGet())`);
  expect(d.cost.Wages).toBeGreaterThan(0);
  expect(d.ti).toBeGreaterThan(0);
  expect(Math.abs(d.ch - (d.ti - d.tc))).toBeLessThanOrEqual(200);
  expect(d.ch).toBe(await game.ev(`ldCash()-S.led[S.season].m0`));
});

test('MATCH-52 every statistics tab opens', async ({ game }) => {
  await game.ev(`statPage('money')`);
  for (const [tab, word] of [['money', 'Season 1 so far'], ['res', 'Series and records'], ['sea', 'Season 1'], ['pl', 'Average rating'], ['you', 'On the ball yourself']]) {
    await game.page.click(`#card [data-stt="${tab}"]`);
    await expect(game.page.locator('#card'), tab).toContainText(word);
  }
});

test('MATCH-53 each level built makes the next building dearer', async ({ game }) => {
  const cost = () => game.ev(`UP.passwand.cost(0)`);
  await game.page.waitForTimeout(200);
  const base = await cost();
  await game.ev(`S.up.torwand=3; S.up.gym=2`);
  await game.page.waitForTimeout(200);
  const later = await cost();
  for (const k of Object.keys(base)) expect(later[k], k).toBeGreaterThan(base[k]);
});

test('MATCH-60 the first win earns a trophy, once', async ({ game }) => {
  await kickOff(game);
  await book(game, 1, 0);
  await game.ev(`M.done=true; trMatch()`);
  expect(await game.ev(`S.trophies.list.filter(x=>x.id==='m_win1').length`)).toBe(1);
  expect(await game.ev(`S.trophies.car[M.xi[0].p.id].apps`)).toBeGreaterThan(0);
});

test('MATCH-61 winning the league adds a title, a promotion and a history entry', async ({ game }) => {
  await game.ev(`S.teams[0].P=60; seasonEnd(); trSeason()`);
  const t = await game.ev(`({ids:S.trophies.list.map(x=>x.id),hist:S.trophies.hist.map(h=>[h.s,h.lv,h.pos,h.pts,h.champ])})`);
  expect(t.ids).toEqual(expect.arrayContaining(['t_1', 'p_1', 'm_season1']));
  expect(t.hist).toEqual([[1, 5, 1, 60, true]]);
});

test('MATCH-62 the trophy room shows four tabs and closes again', async ({ game }) => {
  await game.ev(`trophyRoom()`);
  await game.page.waitForSelector('#trx.on');
  for (const [tab, word] of [['cabinet', 'Milestones'], ['history', 'Season one'], ['records', 'Club records'], ['legends', 'Legends']]) {
    await game.page.click(`#trx [data-tr="tab:${tab}"]`);
    await expect(game.page.locator('#trx'), tab).toContainText(word);
  }
  await game.page.click('#trx [data-tr="close"]');
  expect(await game.ev(`({on:TRX.on,pause:PAUSE})`)).toEqual({ on: false, pause: false });
});

test('MATCH-70 switching to the women’s team changes names and looks, not ability', async ({ game }) => {
  const snap = () => game.ev(`S.players.map(p=>[p.name,p.w||0,JSON.stringify(p.a),p.name.split(' ').slice(1).join(' ')])`);
  const men = await snap();
  await game.ev(`wmTurn('w')`);
  const women = await snap();
  expect(women.every(p => p[1] === 1)).toBe(true);
  expect(women.map(p => [p[2], p[3]])).toEqual(men.map(p => [p[2], p[3]]));
  expect(await game.ev(`S.players.every(p=>WF.includes(p.name.split(' ')[0]))`)).toBe(true);
  await game.ev(`wmTurn('m')`);
  expect((await snap()).map(p => p[0])).toEqual(men.map(p => p[0]));
});

test('MATCH-71 the other team plays one game per matchday', async ({ game }) => {
  await kickOff(game);
  await book(game, 1, 1);
  const t = await game.ev(`({me:S.t2.me,sp:S.t2.teams.map(x=>x.Sp),g:S.t2.g,last:S.t2.last,again:t2Play(),gf:S.t2.teams.reduce((a,x)=>a+x.G,S.t2.me.G),ga:S.t2.teams.reduce((a,x)=>a+x.A,S.t2.me.A)})`);
  expect(t.me.Sp).toBe(1);
  expect(t.sp).toEqual(Array(9).fill(1));
  expect(t.gf).toBe(t.ga);
  expect(t.g[0] + t.g[1] + t.g[2]).toBe(1);
  expect(t.last.sc).toHaveLength(t.last.h);
  expect(t.again).toBeNull();
});

test('MATCH-72 support for the other team changes its weekly cost', async ({ game }) => {
  await game.ev(`kader('w')`);
  await game.page.click('#card [data-t2="0"]');
  expect(await game.ev(`[S.t2.bud,t2Cost()]`)).toEqual([0, 0]);
  await game.page.click('#card [data-t2="3"]');
  const cost = await game.ev(`t2Cost()`);
  expect(cost).toBeGreaterThan(0);
  const fin = await game.ev(`(weekTick(), {c:S.fin.cost['Women’s team'],i:S.fin.inc['Women’s team gate']})`);
  expect(fin.c).toBe(-cost);
  expect(fin.i).toBeGreaterThan(0);
});

test('MATCH-73 with a women’s team the game says she and her', async ({ game }) => {
  await game.ev(`wmTurn('w'); openSheet('<p id="wmt">He keeps his place.</p>')`);
  await expect(game.page.locator('#wmt')).toHaveText('She keeps her place.');
  expect(await game.ev(`wmTx('The chairman and his dog')`), 'staff keep their words').toBe('The chairman and his dog');
});

test('MATCH-80 the season has 18 Saturdays from August to May and a calendar strip', async ({ game }) => {
  const days = await game.ev(`[...Array(SEASON_MD)].map((_,i)=>{const d=seDate(5,0,i+1);return [d.getTime(),d.getDay(),d.getMonth(),d.getFullYear()]})`);
  expect(days.every(d => d[1] === 6)).toBe(true);
  for (let i = 1; i < 18; i++) expect(days[i][0]).toBeGreaterThan(days[i - 1][0]);
  expect(days[0].slice(2)).toEqual([7, 2026]);
  expect(days[17].slice(2)).toEqual([4, 2027]);
  expect(await game.ev(`(hud(), $('#wsub').textContent)`)).toMatch(/^\d+ Aug · /);
  const strip = await game.ev(`(()=>{const e=document.createElement('div');e.innerHTML=seStrip();return [...e.querySelectorAll('.sed')].map(x=>x.querySelector('span').textContent)})()`);
  expect(strip).toEqual([...Array(18)].map((_, i) => i % 2 ? 'Away' : 'Home'));
});
