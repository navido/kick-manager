// Two whole seasons through newWeek, seasonEnd and newSeason, then a reload.
// Shortcut: weekdays are skipped and matches are simulated without animation.
const { test, expect } = require('./support/game');

/** Every number in the game state must be a real number. */
const badNumbers = game => game.ev(`(()=>{const bad=[],seen=new Set(),walk=(o,p)=>{if(typeof o==='number'){if(!Number.isFinite(o))bad.push(p)}else if(o&&typeof o==='object'&&!seen.has(o)){seen.add(o);for(const k in o)walk(o[k],p+'.'+k)}};walk(S,'S');return bad.slice(0,10)})()`);

/** Like game.settle(), and also closes the full-screen scenes a season brings up (youth intake, deadline day). */
async function settle(game) {
  await game.waitFor(`(()=>{ if(CINE){endCine(true);return false} if(WK.on){wkClose();return false} if(DD.on){ddEnd();return false}
    closeSheet(); return !PAUSE && !CINE })()`);
}

async function invariants(game, matchday) {
  const s = await game.state();
  const where = `season ${s.season}, matchday ${matchday}`;
  expect(s.teams, where).toHaveLength(10);
  expect(new Set(s.teams.map(t => t.n)).size, where).toBe(10);
  expect(s.teams[0].n, where).toBe(s.club.name);
  for (const t of s.teams) {
    expect(t.Sp, `${where} ${t.n}`).toBe(matchday);
    expect(t.F, `${where} ${t.n}`).toHaveLength(matchday);
    expect(t.P, `${where} ${t.n}`).toBe(t.F.reduce((a, f) => a + { S: 3, U: 1, N: 0 }[f], 0));
  }
  expect(s.teams.reduce((a, t) => a + t.G, 0), where).toBe(s.teams.reduce((a, t) => a + t.A, 0));
  const ids = [...s.players, ...s.youth].map(p => p.id);
  expect(new Set(ids).size, where).toBe(ids.length);
  expect(s.players.length, where).toBeGreaterThanOrEqual(11);
  for (const p of s.players) for (const k of ['k', 't', 'd', 'c']) expect(p.a[k], `${where} ${p.name}`).toBeGreaterThan(0);
  expect(await game.ev(`new Set(autoLineup()).size`), where).toBe(11);
  expect(await badNumbers(game), where).toEqual([]);
}

async function matchday(game) {
  await game.ev(`S.players.forEach(p=>p.inj=null); S.day=5; S.played=false; S.lineup=autoLineup(); startMatch()`);
  await game.waitFor('!!M');
  await game.ev(`M.spA=[99]; M.spK=99; runToEnd(); leaveMatch()`);
  await game.waitFor('!M && S.day===6');
}

/** Play all 18 matchdays and open the season review. `finish` can change the table before it. */
async function season(game, finish) {
  for (let md = 1; md <= 18; md++) {
    expect(await game.ev('md()')).toBe(md);
    await matchday(game);
    if (md === 1 || md === 9 || md === 18) await invariants(game, md);
    if (md === 18) break;
    await game.ev('newWeek()');
    await settle(game);
    expect(await game.ev('({d:S.day,p:S.played})')).toEqual({ d: 0, p: false });
  }
  await game.ev(finish);
  await game.ev('newWeek()');
  await game.page.waitForSelector('#card [data-newseason]');
}

async function startNext(game, number) {
  await game.page.click('#card [data-newseason]');
  await game.waitFor(`S.season===${number} && !S.seasonRes`);
  await settle(game);
}

test('MATCH-81 two seasons with promotion and relegation keep the game consistent', async ({ game }) => {
  test.setTimeout(600_000);
  // Trophy, youth intake and deadline day scenes can open at any moment and cover the
  // buttons, mostly on slow machines. A player closes them, so the test does too.
  for (const [scene, close] of [['#trrev.on', 'trNext()'], ['#wkx.on', 'wkClose()'], ['#ddx.on', 'ddShut(),ddEnd()']]) {
    await game.page.addLocatorHandler(game.page.locator(scene), () => game.ev(close));
  }

  // Season 1: the club wins the league.
  await season(game, `S.teams[0].P+=100`);
  const one = await game.state();
  expect(one.seasonRes).toMatchObject({ season: 1, lv: 5, pos: 1, res: 'up', champ: true });
  expect(await game.ev(`$('#card h2').textContent`)).toBe('Champions and promoted!');
  const rival = await game.ev(`table()[1].n`);
  const money = one.money;
  await startNext(game, 2);
  const two = await game.state();
  expect(two.lvl).toBe(4);
  expect(two.money).toBe(money + one.seasonRes.prize);
  expect(two.hist).toEqual([{ season: 1, lvl: 5, pos: 1, res: 'up' }]);
  expect(await game.ev('({md:md(),d:S.day,last:S.last})')).toEqual({ md: 1, d: 0, last: '' });
  expect(two.teams.every(t => t.P === 0 && t.Sp === 0 && t.G === 0 && t.F.length === 0)).toBe(true);
  expect(two.teams.map(t => t.n), 'the other promoted club comes with us').toContain(rival);

  // Season 2: the club finishes last and goes back down.
  await season(game, `S.teams.forEach((t,i)=>{if(i)t.P+=100})`);
  const end = await game.state();
  expect(end.seasonRes).toMatchObject({ season: 2, lv: 4, pos: 10, res: 'down', champ: false });
  expect(await game.ev(`$('#card h2').textContent`)).toBe('Relegated');
  await startNext(game, 3);
  await game.ev('t2S(),true'); // the other team closes its season when it is next looked at
  const three = await game.state();
  expect(three.lvl).toBe(5);
  expect(three.hist.map(h => [h.season, h.res])).toEqual([[1, 'up'], [2, 'down']]);
  expect(three.trophies.hist.map(h => h.s)).toEqual([1, 2]);
  expect(three.st.rows.map(r => r.s)).toEqual([1, 2]);
  expect(three.t2.hist.map(h => h.s)).toEqual([1, 2]);
  expect(new Set(three.teams.map(t => t.n)).size).toBe(10);
  expect(await badNumbers(game)).toEqual([]);

  // The save loads again as it was.
  await game.ev('save()');
  const before = await game.state();
  await game.reload();
  const after = await game.state();
  for (const k of ['season', 'week', 'ss', 'lvl', 'money', 'teams', 'hist', 'trophies', 'st', 'led', 't2', 'players']) {
    expect(after[k], k).toEqual(before[k]);
  }
});

test('MATCH-82 a middle finish keeps the club in the league', async ({ game }) => {
  await game.ev(`S.teams.forEach((t,i)=>{t.P=i===0?30:i<5?40:20}); seasonEnd()`);
  expect(await game.ev(`[S.seasonRes.res,S.seasonRes.pos,$('#card h2').textContent]`)).toEqual(['stay', 5, 'Season complete']);
  const prize = await game.ev('S.seasonRes.prize');
  expect(prize).toBe(12000);
  await startNext(game, 2);
  expect(await game.ev(`[S.lvl,S.teams.length,S.hist[0].res]`)).toEqual([5, 10, 'stay']);
});

test('MATCH-83 the season review cannot be closed before the next season starts', async ({ game }) => {
  await game.ev(`seasonEnd()`);
  await game.page.waitForSelector('#card [data-newseason]');
  await game.ev(`closeSheet()`);
  await game.page.waitForSelector('#card [data-newseason]');
  expect(await game.ev(`[S.season,!!S.seasonRes]`)).toEqual([1, true]);
});
