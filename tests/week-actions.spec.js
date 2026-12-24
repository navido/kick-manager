// Talking to players, training, squad and profile screens, weekly events.
const { test, expect } = require('./support/game');

// Random weekly events would open sheets in the middle of a test.
const quiet = game => game.ev('maybeEvent=function(){}');
const select = (game, id) => game.ev(`showCtx(T.pl[${id}])`);
const sheetBtn = (game, sel) => game.page.click(`#card ${sel}`);
const slotIs = (game, n) => game.waitFor(`S.slot===${n}`);

test('WEEK-01 talking and praising change trust, each once per day', async ({ game }) => {
  {
    await quiet(game);
    await game.ev('S.players[0].wish=-1;S.players[0].heart=5');
    await select(game, 0);
    await game.page.click('[data-act="talk"]');
    // Player 0 on Monday of week 1 gets the "Manchester" topic: answer 1 is +1.5 trust.
    await sheetBtn(game, '[data-ans="0"]');
    await game.waitFor('S.players[0].talked===dayKey()');
    expect(await game.ev('S.players[0].heart')).toBe(6.5);
    await select(game, 0);
    await expect(game.page.locator('[data-act="talk"]')).toBeDisabled();
  }
  {
    await quiet(game);
    await game.ev('S.players[1].heart=5');
    await select(game, 1);
    await game.page.click('[data-act="praise"]');
    expect(await game.ev('[S.players[1].heart, S.players[1].praised===dayKey()]')).toEqual([6, true]);
    await expect(game.page.locator('[data-act="praise"]')).toBeDisabled();
  }
});

test('WEEK-03 a training wish that is promised and kept raises trust', async ({ game }) => {
  await quiet(game);
  await game.ev('S.players[0].wish=3;S.players[0].heart=5');
  await select(game, 0);
  await game.page.click('[data-act="talk"]');
  await sheetBtn(game, '[data-ans="0"]');
  await game.waitFor('S.players[0].promise===3');
  expect(await game.ev('S.players[0].heart')).toBe(5.5);
  await game.ev('startTraining("c")');
  await game.waitFor('TR.on && S.players[0].promise===null');
  expect(await game.ev('[S.players[0].heart, S.players[0].wish]')).toEqual([7.5, -1]);
});

test('WEEK-04 team training gives points, costs fitness and uses one slot', async ({ game }) => {
  await quiet(game);
  await game.ev('showCtx(T.sites.passwand)');
  await game.page.click('[data-act="qt:k"]');
  await game.waitFor('TR.on && TR.queue.length>0');
  const expected = await game.ev('TR.queue.reduce((a,q)=>a+q.v,0)');
  const fit = await game.ev('S.players.map(p=>p.fit)');
  expect(fit).toEqual(Array(16).fill(90)); // normal intensity: -10
  await game.page.waitForTimeout(1000);
  await game.ev('nextBtn()'); // second tap finishes the session
  await slotIs(game, 1);
  await game.waitFor(`S.pts.k>=60+${expected}-1`);
  expect(await game.ev('S.plan["1_0_0"]')).toBe('k');
});

test('WEEK-06 one-on-one training trains one player, never past the potential', async ({ game }) => {
  {
    await quiet(game);
    await select(game, 1);
    await game.page.click('[data-act="solo"]');
    const before = await game.ev('S.players.map(p=>p.a.k*100+p.xp.k)');
    await game.page.click('[data-act="qs:k"]');
    await slotIs(game, 1);
    const after = await game.ev('S.players.map(p=>p.a.k*100+p.xp.k)');
    expect(after[1]).toBeGreaterThan(before[1]);
    expect(after.filter((v, i) => v !== before[i])).toHaveLength(1);
    expect(await game.ev('S.plan["1_0_0"]')).toBe('k');
  }
  {
    const r = await game.ev(`(()=>{const p=S.players[2];p.a.k=10;p.pot=11;p.xp.k=0;p.push=0;
      xpGain(p,'k',5000);return {a:p.a.k,xp:p.xp.k}})()`);
    expect(r).toEqual({ a: 11, xp: 19 });
  }
});

test('WEEK-08 squad screen, profile and the coach to-do on it', async ({ game }) => {
  await game.ev('kader()');
  await expect(game.page.locator('#card .pcard')).toHaveCount(16);
  await sheetBtn(game, '[data-ktab="j"]');
  await expect(game.page.locator('#card')).toContainText('Build the youth pitch first');
  await expect(game.page.locator('#card .pcard')).toHaveCount(3);
  await sheetBtn(game, '[data-ktab="a"]');
  await sheetBtn(game, '[data-prof="3"]');
  const name = await game.ev('S.players[3].name');
  await expect(game.page.locator('#card h2')).toHaveText(name);
  await expect(game.page.locator('#card')).toContainText('Potential');

  await game.closeSheet();
  await game.ev('S.players[0].heart=2;profile(S.players[0])');
  await expect(game.page.locator('#card .pa-box')).toContainText('He is unhappy.');
  await sheetBtn(game, '[data-pact="talk:0"]');
  await expect(game.page.locator('#card [data-ans="0"]')).toBeVisible();
});

test('WEEK-10 a weekly event answer applies exactly its effects', async ({ game }) => {
  // Event 0 of the list: the mattress sponsor (+£40,000, fans -4).
  await game.ev('EV=EVENTS[0];EV.pl=S.players[0];openSheet(`<button data-ev="0">Accept</button>`)');
  const before = await game.ev('[S.money,S.fans]');
  await sheetBtn(game, '[data-ev="0"]');
  expect(await game.ev('[S.money,S.fans]')).toEqual([before[0] + 40000, before[1] - 4]);
  expect(await game.ev('S.log[0]')).toContain('Accept');
});

test('WEEK-11 recovery, sponsor appointment and budget request', async ({ game }) => {
  {
    await quiet(game);
    await game.ev('allPlayers().forEach(p=>p.fit=40);showCtx(T.sites.kabine)');
    await game.page.click('[data-act="regen"]');
    expect(await game.ev('[...new Set(S.players.map(p=>p.fit))]')).toEqual([68]);
    await slotIs(game, 1);
  }
  {
    await quiet(game);
    await slotIs(game, 1);
    const { money, fans } = await game.ev('({money:S.money,fans:S.fans})');
    await game.ev('sponsor()');
    expect(await game.ev('[S.money,S.slot]')).toEqual([money + 12000 + fans * 300, 2]);
  }
  {
    await game.ev('S.fans=60;S.teams[0].P=99');
    const money = await game.ev('S.money');
    await game.ev('budget()');
    expect(await game.ev('S.money')).toBe(money + 25000);
    const moral = await game.ev('S.moral');
    await game.ev('budget()');
    expect(await game.ev('[S.money,S.moral]')).toEqual([money + 25000, moral - 3]);
  }
});

test('WEEK-14 no training from the context bar on matchday', async ({ game }) => {
  await game.ev('S.day=5;showCtx(T.sites.pitch)');
  await expect(game.page.locator('[data-act="qt:k"]')).toBeDisabled();
  await select(game, 1);
  await expect(game.page.locator('[data-act="solo"]')).toBeDisabled();
});

test('WEEK-15 a "you play on Saturday" promise survives a training wish', async ({ game }) => {
  // BUG: training the wished skill clears any promise, also the promise to start.
  // Reachable: promise a start, the player gets a new training wish later that week.
  test.fail();
  await quiet(game);
  await game.ev(`S.players[0].promise='play';S.players[0].wish=3;startTraining('c')`);
  await game.waitFor('TR.on && S.players[0].wish===-1');
  expect(await game.ev('S.players[0].promise')).toBe('play');
});

test('WEEK-16 training stations are closed in the evening without floodlights', async ({ game }) => {
  // BUG: the training pitch and the week plan need floodlights for evenings,
  // but the passing, shooting, duel and small-pitch stations do not.
  test.fail();
  await game.ev('S.slot=2;showCtx(T.sites.passwand)');
  await expect(game.page.locator('[data-act="qt:k"]')).toBeDisabled();
});

test('WEEK-17 the training a player asks for is the training that is promised', async ({ game }) => {
  // BUG: the question texts are ordered Passing, Shooting, Duels, Team play, but a
  // wish number is read as Duels, Passing, Shooting, Team play (CK). A player who
  // asks for passing drills is only satisfied by duel training.
  test.fail();
  await quiet(game);
  await game.ev('S.players[0].wish=0');
  await select(game, 0);
  await game.page.click('[data-act="talk"]');
  await expect(game.page.locator('#card .say')).toContainText('passing drills');
  await sheetBtn(game, '[data-ans="0"]');
  await game.waitFor('typeof S.players[0].promise==="number"');
  expect(await game.ev('CK[S.players[0].promise]')).toBe('k');
});
