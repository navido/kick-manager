// Match day: line-up, engine, live view, substitutions, tactics and in-match decisions.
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
    await game.ev(`(()=>{ if(MG.on)mgEnd(); if(CINE)endCine(true); M=null; $('#match').classList.remove('on'); if($('#lslots'))lineupEnd();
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
const click = (game, sel) => game.page.click(sel);
const openLineup = async game => {
  await game.ev(`preMatch()`);
  await game.page.waitForSelector('#card [data-kick]');
};

test('MATCH-01 the best eleven follows the formation and leaves out injured players', async ({ game }) => {
  for (const form of ['4-4-2', '4-3-3', '3-5-2', '5-3-2', '4-2-3-1']) {
    const r = await game.ev(`(()=>{S.form='${form}';applyForm();const x=autoLineup();return {n:x.length,u:new Set(x).size,slots:SLOTPOS.slice(),pos:x.map(id=>findP(id).pos)}})()`);
    expect(r.n, form).toBe(11);
    expect(r.u, form).toBe(11);
    expect(r.pos[0]).toBe('GK');
    expect(r.slots.filter(s => s === 'ST').length, form).toBe(Number(form.split('-').pop()));
    expect(r.slots.filter(s => s === 'DF').length, form).toBe(Number(form.split('-')[0]));
  }
  const out = await game.ev(`(()=>{S.form='4-4-2';const p=findP(autoLineup()[9]);p.inj=3;return {id:p.id,xi:autoLineup()}})()`);
  expect(out.xi).not.toContain(out.id);
  expect(out.xi).toHaveLength(11);
});

test('MATCH-02 the line-up screen swaps a player with one from the bench', async ({ game }) => {
  await openLineup(game);
  const before = await game.ev(`S.lineup.slice()`);
  await game.ev(`LSEL=5; lineupSheet()`);
  const incoming = await game.page.$eval('#card [data-lin]:not([disabled])', b => Number(b.dataset.lin));
  expect(before).not.toContain(incoming);
  await click(game, `#card [data-lin="${incoming}"]`);
  const after = await game.ev(`S.lineup.slice()`);
  expect(after[5]).toBe(incoming);
  expect(after.filter((id, i) => id !== before[i])).toHaveLength(1);
  await click(game, '#card [data-autol]');
  expect(await game.ev(`S.lineup.slice()`)).toEqual(await game.ev(`autoLineup()`));
});

test('MATCH-03 formation, approach and pressing can be chosen before kick-off', async ({ game }) => {
  await openLineup(game);
  await click(game, '#card [data-lst="f"]');
  await click(game, '#card [data-lform="4-3-3"]');
  await click(game, '#card [data-lst="a"]');
  await click(game, '#card [data-ltac="2"]');
  await click(game, '#card [data-lst="p"]');
  await click(game, '#card [data-lpress="0"]');
  expect(await game.ev(`({f:S.form,t:S.tac,p:S.press,st:SLOTPOS.filter(s=>s==='ST').length})`)).toEqual({ f: '4-3-3', t: 2, p: 0, st: 3 });
});

test('MATCH-04 the assistant coach sets formation, approach and pressing for the opponent', async ({ game }) => {
  const strong = await game.ev(`(()=>{const o=opp();o.str=3;return asstPick(o)})()`);
  const weak = await game.ev(`(()=>{const o=opp();o.str=30;return asstPick(o)})()`);
  expect(strong).toMatchObject({ form: '4-3-3', tac: 2, press: 2 });
  expect(weak).toMatchObject({ form: '5-3-2', tac: 0, press: 0 });
  await openLineup(game);
  await game.ev(`opp().str=30; lineupSheet()`);
  await click(game, '#card [data-lassist]');
  expect(await game.ev(`({on:S.assist,f:S.form,t:S.tac,p:S.press})`)).toEqual({ on: true, f: '5-3-2', t: 0, p: 0 });
  await click(game, '#card [data-lst="a"]');
  await click(game, '#card [data-ltac="2"]');
  expect(await game.ev(`({on:S.assist,t:S.tac})`), 'choosing yourself switches the assistant off').toEqual({ on: false, t: 2 });
});

test('MATCH-05 the line-up shows who is out of position and the match punishes it', async ({ game }) => {
  expect(await game.ev(`[posFit('DF','DF'),posFit('DF','MF'),posFit('DF','ST'),posFit('MF','GK')]`)).toEqual([2, 1, 0, 0]);
  await kickOff(game);
  const clean = await game.ev(`({os:M.os,miss:M.xi.filter(s=>posFit(s.p.pos,SLOTPOS[s.sl])<2).length})`);
  expect(clean.miss).toBe(0);
  await game.ev(`M=null`);
  // Put the reserve keeper up front: a wrong position costs 1.5.
  await kickOff(game, `S.lineup=autoLineup(); S.lineup[10]=S.players.find(p=>p.pos==='GK'&&!S.lineup.includes(p.id)).id`);
  const bad = await game.ev(`({os:M.os,log:M.log.map(l=>l[1]).join(' ')})`);
  expect(bad.os - clean.os).toBeCloseTo(1.5, 5);
  expect(bad.log).toContain('out of position');
});

test('MATCH-06 kick-off opens the match screen and play, pause and speed work', async ({ game }) => {
  await openLineup(game);
  await click(game, '#card [data-kick]');
  await game.waitFor('!!M && !!$("#match [data-mplay]")');
  await game.ev(`M.spA=[99]; M.spK=99; M.decN=4`);
  expect(await game.ev(`({min:M.min,score:$('#msc').textContent,txt:$('#mmin').textContent,on:$('#match').classList.contains('on'),n:M.xi.length})`))
    .toEqual({ min: 0, score: '0 : 0', txt: 'Before kick-off', on: true, n: 11 });
  await click(game, '#match [data-msp="4"]');
  expect(await game.ev('M.sp')).toBe(4);
  await click(game, '#match [data-mplay]');
  await game.waitFor('M.min>=3');
  await click(game, '#match [data-mplay]');
  const min = await game.ev('M.min');
  await game.page.waitForTimeout(500);
  expect(await game.ev('M.min'), 'paused').toBe(min);
});

test('MATCH-07 the End button plays the rest of the match at once', async ({ game }) => {
  await kickOff(game);
  await click(game, '#match [data-mskip]');
  await game.waitFor('M && M.done');
  expect(await game.ev(`({min:M.min,leave:!!$('#match [data-leave]'),txt:$('#mmin').textContent})`)).toEqual({ min: 90, leave: true, txt: 'Full time' });
});

test('MATCH-08 a finished match has a consistent score, shots, ratings and points', async ({ game }) => {
  const before = await game.ev(`({money:S.money,pts:Object.assign({},S.pts)})`);
  await kickOff(game);
  const r = await game.ev(`(runToEnd(), {h:M.h,a:M.a,gl:M.gl.map(g=>[g.s,g.m]),pg:[...M.xi,...M.outs].reduce((t,s)=>t+s.g,0),shots:M.shots,xg:M.xg,
    rt:M.rat.map(x=>x.rt),note:M.note,pay:M.pay,inc:M.inc,money:S.money,sh:M.sh,shown:M.shown,
    last:[...M.xi].map(s=>[s.p.last,s.rt,s.p.fit]),res:S.res.m[1],me:S.teams[0],opp:M.opp,played:S.played})`);
  expect(r.gl.filter(g => g[0] === 0)).toHaveLength(r.h);
  expect(r.gl.filter(g => g[0] === 1)).toHaveLength(r.a);
  expect(r.gl.every(g => g[1] >= 1 && g[1] <= 90)).toBe(true);
  expect(r.pg).toBe(r.h);
  expect(r.shots[0]).toBeGreaterThanOrEqual(r.h);
  expect(r.shots[1]).toBeGreaterThanOrEqual(r.a);
  expect(r.rt.every(x => x >= 3 && x <= 10)).toBe(true);
  expect(r.rt).toEqual([...r.rt].sort((a, b) => b - a));
  expect(r.note).toBeGreaterThanOrEqual(1);
  expect(r.note).toBeLessThanOrEqual(10);
  for (const k of ['k', 't', 'd', 'c']) expect(r.pay[k], k).toBeGreaterThanOrEqual(0);
  expect(r.shown).toEqual(r.sh);
  expect(r.inc).toBeGreaterThan(0);
  expect(r.money - before.money).toBeGreaterThanOrEqual(r.inc);
  for (const [last, rt, fit] of r.last) { expect(last).toBe(rt); expect(fit).toBe(75); }
  expect(r.res).toEqual([r.h, r.a]);
  expect(r.played).toBe(true);
  expect(r.me).toMatchObject({ Sp: 1, G: r.h, A: r.a, P: r.h > r.a ? 3 : r.h === r.a ? 1 : 0 });
  expect(r.opp).toMatchObject({ Sp: 1, G: r.a, A: r.h });
});

test('MATCH-09 every club plays once per matchday and the table adds up', async ({ game }) => {
  await kickOff(game);
  const t = await game.ev(`(runToEnd(), S.teams)`);
  expect(t).toHaveLength(10);
  expect(t.map(x => x.Sp)).toEqual(Array(10).fill(1));
  expect(t.reduce((a, x) => a + x.G, 0)).toBe(t.reduce((a, x) => a + x.A, 0));
  for (const x of t) {
    expect(x.F).toHaveLength(1);
    expect(x.P, x.n).toBe({ S: 3, U: 1, N: 0 }[x.F[0]]);
  }
});

test('MATCH-10 up to three substitutions, and nobody comes back on', async ({ game }) => {
  await kickOff(game);
  await click(game, '#match [data-msub]');
  await click(game, '#match [data-subout="9"]');
  const off = await game.ev(`M.xi[9].p.id`);
  const on = await game.page.$eval('#match [data-subin]', b => Number(b.dataset.subin));
  await click(game, `#match [data-subin="${on}"]`);
  expect(await game.ev(`({id:M.xi[9].p.id,e:M.xi[9].e,subs:M.subs,outs:M.outs.map(s=>s.p.id),sl:M.xi[9].sl})`)).toEqual({ id: on, e: 100, subs: 1, outs: [off], sl: 9 });
  await click(game, '#match [data-msub]');
  await click(game, '#match [data-subout="8"]');
  const offered = await game.page.$$eval('#match [data-subin]', l => l.map(b => Number(b.dataset.subin)));
  expect(offered).not.toContain(off);
  expect(offered).not.toContain(on);
  await click(game, '#match [data-subx]');
  expect(await game.ev('M.subs'), 'cancel makes no change').toBe(1);
  await game.ev(`for(const i of [8,7,6]){const used=new Set([...M.xi,...M.outs].map(s=>s.p.id));doSub(i,S.players.find(p=>!used.has(p.id)&&!p.inj).id)} renderMatch()`);
  expect(await game.ev(`({subs:M.subs,outs:M.outs.length,btn:$('#match [data-msub]').disabled})`)).toEqual({ subs: 3, outs: 3, btn: true });
});

test('MATCH-11 a shout lasts ten minutes and can be used again after 35', async ({ game }) => {
  await kickOff(game);
  await game.ev(`M.decN=4; M.min=1`);
  await click(game, '#match [data-mcmd="press"]');
  expect(await game.ev(`({c:M.cmd,end:M.cmdEnd,cd:M.cd.press})`)).toEqual({ c: 'press', end: 11, cd: 36 });
  const r = await game.ev(`(()=>{ while(M.min<10)mstep(); const at10=M.cmd; mstep(); const at11=M.cmd;
    while(M.min<35)mstep(); cmd('press'); const blocked=M.cmd; mstep(); cmd('press'); return {at10,at11,blocked,again:M.cmd} })()`);
  expect(r).toEqual({ at10: 'press', at11: null, blocked: null, again: 'press' });
});

test('MATCH-12 high pressing, attacking play and the Press shout cost more energy', async ({ game }) => {
  await kickOff(game);
  const drain = (tac, press, cmd) => game.ev(`(()=>{M.decN=4;S.press=${press};M.tac=${tac};M.cmd=${cmd};M.cmdEnd=999;M.xi.forEach(s=>s.e=100);mstep();return 100-M.xi[1].e})()`);
  const calm = await drain(0, 0, null);
  expect(await drain(0, 2, null)).toBeGreaterThan(calm);
  expect(await drain(2, 0, null)).toBeGreaterThan(calm);
  expect(await drain(0, 0, `'press'`)).toBeGreaterThan(calm);
  await game.ev(`renderMatch()`);
  await click(game, '#match [data-mtac="2"]');
  expect(await game.ev(`({t:M.tac,log:M.log[0][1]})`)).toEqual({ t: 2, log: 'New approach: Attacking.' });
});

test('MATCH-13 half time stops the match and the team talk starts it again', async ({ game }) => {
  await kickOff(game);
  await game.ev(`M.decN=4; M.run=true; while(M.min<45)mstep()`);
  expect(await game.ev(`({ht:M.ht,run:M.run,min:M.min,n:$$('#match [data-talkht]').length})`)).toEqual({ ht: true, run: false, min: 45, n: 3 });
  await game.ev(`M.xi.forEach(s=>s.e=50)`);
  await click(game, '#match [data-talkht="1"]');
  const r = await game.ev(`(M.run=false, {ht:M.ht,flow:M.flow,e:M.xi.map(s=>s.e)})`);
  expect(r.ht).toBe(false);
  expect(r.e, 'energy +12').toEqual(Array(11).fill(62));
});

test('MATCH-14 key moments stop the match and each choice has a result', async ({ game }) => {
  await kickOff(game);
  for (const key of ['shot', 'pass', 'cross', 'hold']) {
    await game.ev(`M.run=true; openDec(M.xi[9],9,3); renderMatch()`);
    expect(await game.page.$$eval('#match [data-dec]', l => l.map(b => b.dataset.dec))).toEqual(['shot', 'pass', 'cross', 'hold']);
    const before = await game.ev(`({shots:M.shots[0],n:M.log.length})`);
    await click(game, `#match [data-dec="${key}"]`);
    const after = await game.ev(`(()=>{const r={dec:M.dec,shots:M.shots[0],run:M.run,z:M.z,log:M.log.length};M.run=false;return r})()`);
    expect(after.dec, key).toBeNull();
    expect(after.run, 'play goes on').toBe(true);
    expect(after.log, key).toBeGreaterThan(before.n);
    if (key === 'shot') expect(after.shots).toBe(before.shots + 1);
    if (key === 'hold') expect(after).toMatchObject({ shots: before.shots, z: 2 });
  }
});

test('MATCH-15 an unanswered key moment is decided by itself after 15 seconds', async ({ game }) => {
  await kickOff(game);
  await game.ev(`openDec(M.xi[9],9,3); renderMatch()`);
  const left = await game.ev(`M.dec.until-performance.now()`);
  expect(left).toBeGreaterThan(14_000);
  expect(left).toBeLessThanOrEqual(15_000);
  await game.ev(`M.dec.until=performance.now()-1`);
  await game.waitFor('!M.dec');
});

test('MATCH-16 the training walls add the Chip and One-two choices', async ({ game }) => {
  await kickOff(game, `S.up.torwand=2`);
  expect(await game.ev(`(openDec(M.xi[9],9,3), M.dec.opts.map(o=>o.k))`)).toContain('chip');
  await game.ev(`M.dec=null; S.up.torwand=0; S.up.passwand=2`);
  expect(await game.ev(`(openDec(M.xi[9],9,3), M.dec.opts.map(o=>o.k))`)).toContain('one2');
});

test('MATCH-17 the ticker, line-up and stats tabs show the match data', async ({ game }) => {
  await kickOff(game);
  await game.ev(`M.decN=4; while(M.min<30)mstep(); renderMatch()`);
  expect(await game.page.$$eval('#mtk li', l => l.length)).toBe(await game.ev('M.log.length'));
  await click(game, '#match [data-mview="lu"]');
  expect(await game.page.$$eval('#mlu .lu', l => l.length)).toBe(11);
  await click(game, '#match [data-mview="st"]');
  const txt = await game.page.textContent('#mst');
  for (const word of ['Momentum', 'Possession', 'Expected Goals', 'Shots', 'Points mix']) expect(txt).toContain(word);
});

test('MATCH-18 Back to the grounds leaves the match and moves on to Sunday', async ({ game }) => {
  await game.ev(`S.day=5`);
  await kickOff(game);
  await game.ev(`runToEnd()`);
  await click(game, '#match [data-leave]');
  await game.waitFor(`!M && S.day===6`);
  expect(await game.ev(`({on:$('#match').classList.contains('on'),pause:PAUSE,slot:S.slot,saved:JSON.parse(localStorage.getItem('km-gelaende-5')).day})`))
    .toEqual({ on: false, pause: false, slot: 0, saved: 6 });
  await game.waitFor(`!!FL.on && !!FL.on.res`);
  expect(await game.ev(`FL.on.rows.map(r=>r[0]).join('|')`)).toMatch(/place\|Rating \d/);
});

test('MATCH-19 half time continues after 20 seconds and full time after 30', async ({ game }) => {
  await game.page.evaluate(() => { const now = performance.now.bind(performance); window.__skew = 0; performance.now = () => now() + window.__skew; });
  await game.ev(`S.day=5`);
  await kickOff(game);
  await game.ev(`M.decN=4; while(M.min<45)mstep()`);
  await game.page.waitForSelector('#match [data-talkht="2"] .as-cd');
  await game.page.evaluate(() => { window.__skew += 21_000; });
  await game.waitFor(`M && !M.ht`);
  await game.ev(`M.run=false; runToEnd()`);
  await game.page.waitForSelector('#match [data-leave] .as-cd');
  await game.page.evaluate(() => { window.__skew += 31_000; });
  await game.waitFor(`!M && S.day===6`);
});

// BUG: a second yellow card can hit the goalkeeper (mstep picks any of the eleven).
// oppShot() still reads M.xi[0], so the sent-off keeper keeps saving shots.
test('MATCH-20 a sent-off goalkeeper takes no more part in the match', async ({ game }) => {
  test.fail();
  await kickOff(game);
  const r = await game.ev(`(()=>{M.xi[0].red=1;const n=M.xi[0].p.name;for(let i=0;i<40;i++)oppShot(4);return M.log.filter(l=>l[1].includes(n+' saves')).length})()`);
  expect(r).toBe(0);
});

test('MATCH-21 a sent-off outfield player takes no more part and loses rating', async ({ game }) => {
  await kickOff(game);
  const r = await game.ev(`(()=>{const s=M.xi[5];s.red=1;const e=s.e,n=[...Array(200)].map(()=>actor(2)[1]);M.decN=4;mstep();renderMatch();M.subUI={w:false};renderMatch();
    const offer=$$('#match [data-subout]').map(b=>+b.dataset.subout);M.subUI=null;const red=rating(s);s.red=0;return {picked:n.includes(5),same:s.e===e,offer,diff:rating(s)-red}})()`);
  expect(r.picked).toBe(false);
  expect(r.same).toBe(true);
  expect(r.offer).not.toContain(5);
  expect(r.diff).toBeGreaterThan(0);
});

// BUG: players can be released from their profile with no minimum squad size.
// With fewer than eleven fit players the match starts with a short line-up and the
// match view then throws "Cannot read properties of undefined (reading 'red')" on every frame.
test('MATCH-22 a match can be played with fewer than eleven fit players', async ({ game }) => {
  test.fail();
  await game.ev(`S.players.filter(p=>p.pos!=='GK').slice(0,7).forEach(p=>tmReleaseOk(p.id))`);
  await game.closeSheet();
  expect(await game.ev(`S.players.length`)).toBe(9);
  await kickOff(game);
  await game.page.waitForTimeout(2000);
  expect(game.errors).toEqual([]);
});
