// Reads the original browser game and writes two files for the Godot port:
//   data/game_data.json      tables (facilities, leagues, events, ...)
//   tests/reference.json     results of the original rules for fixed seeds
// Run from anywhere: node godot/tools/extract_reference.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', '..'), out = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

// A stub that accepts every DOM and three.js call.
const stub = new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : stub,
  apply: () => stub, construct: () => stub, set: () => true, has: () => true
});

const jm = read('j_main.js');
const found = jm.slice(jm.indexOf('let SETUP='), jm.indexOf('function boot()'));
const src = [
  ...['c_core.js', 'd_world.js', 'd2_town.js', 'e_chars.js', 'f_ui.js', 'g_actions.js', 'h_match.js', 'i_mview.js', 'l_club.js', 'm_cine.js', 'w_transfer.js', 'x_stadium.js'].map(read),
  found, read('z_balance.js'), harness.toString().replace(/^function harness\(\) \{/, '').replace(/\}$/, ''), '})()'
].join('\n');

function harness() {
  /* View code has no effect here. Later function declarations replace earlier ones. */
  function closeSheet() { return { then: f => { f(); return stub; } }; }
  function openSheet() {} function hud() {} function toast() {} function bump() {}
  function renderMatch() {} function updMatch() {} function updDec() {} function mfx() {}
  function slotFx() {} function setLight() {} function applyLight() {} function placeForSlot() {} function hideCtx() {}
  function eveningDepartures() {} function buildDynamic() {} function respawnPlayers() {} function respawnYouth() {}
  function dayCine(f) { if (f) f(); } function simRequest(k, f) { f(); }
  function newWeekEggs() {} function ensurePCars() {} function trPop() {} function flPop() {}
  function gain(k, v) { S.pts[k] += v; } function gainAt(e, k, v) { S.pts[k] += v; }
  function seTxt() { return ''; }
  function tmWeek() {} /* The transfer market is not part of the port yet. */

  T.ents = []; T.st = T.pl = T.me = T.sites = stub;

  const data = {
    UP: Object.fromEntries(Object.entries(UP).map(([k, u]) => [k, { tab: u.tab, n: u.n, cat: u.cat, where: u.where, lv: u.lv, cost: u.lv.map((_, l) => u.cost(l)) }])),
    FIRST, LAST, SKIN, HAIR, POSL, CHAR, OPP, LEAGUES, TCOLS, FORMS, FORM_INFO, PRESS_INFO, MIX, CMDS, TOPICS, WISHQ, EV2, PQ, PAL,
    SPN, QUIRKS, SLOTS, CAMPS, LVLN, UNIT, LIGHT, CAT, STAFF: STAFF.map(s => ({ id: s.id, name: s.name, role: s.role, look: s.look, x: s.x, z: s.z }))
  };

  const snap = () => ({
    week: S.week, season: S.season, lvl: S.lvl, day: S.day, money: S.money, pts: CK.map(k => S.pts[k]), fans: S.fans, media: S.media, moral: S.moral,
    table: table().map(t => [t.n, t.Sp, t.P, t.G, t.A]),
    players: [...S.players, ...S.youth].map(p => [p.name, p.pos, ...CK.map(k => p.a[k]), ...CK.map(k => p.xp[k]), p.fit, p.heart, p.wish, p.inj || 0, p.last])
  });

  function run(cfg) {
    R = rng(cfg.seed); S = newState(); S.season = 1; S.ss = 1; S.lvl = 5; S.hist = [];
    S.tm = { pool: [1], neg: null, news: [], short: [], bids: [], nextId: 2000, gen: 0 };
    SETUP = { name: 'Hotham Bees', nick: 'The Swarm', stadium: 'Honey Lane', c1: '#f2c200', c2: '#111111', crest: { sh: 3, em: 12 }, kit: { pat: 'plain', c1: '#f2c200', c2: '#111111', sh: '#111111' }, mgr: { name: 'Alex Hartley' }, lvl: cfg.lvl };
    foundClub();
    const weeks = [], start = snap();
    for (let w = 0; w < cfg.weeks; w++) {
      R = rng(cfg.seed + w * 17 + 1);
      cfg.buy.forEach(k => { const u = UP[k], l = S.up[k]; if (l < u.lv.length && canPay(u.cost(l))) { pay(u.cost(l)); S.up[k]++; } });
      if (w === 1) { OFFSLOT = ['main']; sign(0); }
      if (w === 2) startCamp('flyer');
      // Monday to Wednesday by hand, the rest by the assistant
      for (let n = 0; n < 9 && S.day < 3; n++) {
        const cat = CK[(n + w) % 4]; TR.int = n % 3; EV = null;
        startTraining(cat); TR.queue.forEach(q => S.pts[cat] += q.v); TR.on = false; UPS = null;
        endSlot();
        if (EV) evAnswer((n + w) % EV.o.length);
      }
      const p0 = { ...S.pts }; const ups = UPS; autoWeek();
      { // autoWeek pays its points through an animation, so add them here
        const o = autoTot(); CK.forEach(k => S.pts[k] = p0[k] + o[k]); UPS = null; }
      const xg = [], F = Object.keys(FORMS);
      if (w % 3 === 0) asstApply(opp()); else { S.form = F[w % F.length]; S.tac = w % 3; S.press = (w + 1) % 3; applyForm(); S.lineup = autoLineup(); }
      const nx = opp().n; startMatch(); let g = 0;
      while (!M.done && g++ < 400) {
        if (M.dec) { const o = M.dec.opts; resolveDec(o[(M.decN + w) % o.length].k); continue; }
        if (M.ht) { const a = w % 3; M.xi.forEach(s => { s.e = Math.min(100, s.e + (a === 2 ? 18 : 12)); }); if (a === 1) M.flow = .6; if (a === 0) M.chem = Math.min(1, M.chem + .08); M.ht = false; mlog('Half-time talk.'); }
        if (M.min === 12) cmd(CMDS[w % 5].k); if (M.min === 55) cmd(CMDS[(w + 2) % 5].k);
        if (M.min === 60 && !M.subs) { const used = new Set(M.xi.map(s => s.p.id)), b = S.players.find(p => !used.has(p.id) && !p.inj); if (b) doSub(9, b.id); }
        mstep();
      }
      CK.forEach(k => S.pts[k] += M.pay[k]);
      const match = { opp: nx, h: M.h, a: M.a, xg: M.xg.slice(), shots: M.shots.slice(), pa: M.pa.slice(), sh: { ...M.sh }, note: M.note, pay: CK.map(k => M.pay[k]), inc: M.inc, gl: M.gl.map(x => [x.m, x.s, x.n || '']), log: M.log.length, mom: M.mom.reduce((a, b) => a + b, 0) };
      M = null; S.day = 6; newWeek(); if (S.seasonRes) newSeason();
      weeks.push({ match, after: snap() });
    }
    return { cfg, start, weeks };
  }

  let AT = null;
  function autoTot() { return AT; }
  { // Record the totals that autoWeek works out
    const g = xpGain; let on = false; const aw = autoWeek;
    autoWeek = function () { AT = { k: 0, t: 0, d: 0, c: 0 }; on = true; aw(); on = false; };
    xpGain = function (p, k, v) { if (on) AT[k] += Math.round(v / 1.2); return g(p, k, v); };
  }
  const r = rng(12345), rngOut = Array.from({ length: 20 }, () => r());
  const r2 = rng(4000000000), rng2 = Array.from({ length: 5 }, () => r2());
  globalThis.__out = { data, ref: { rng: rngOut, rng2, runs: [
    run({ seed: 11, lvl: 5, weeks: 40, buy: ['passwand', 'gym', 'rasen'] }),
    run({ seed: 77, lvl: 2, weeks: 24, buy: ['torwand', 'dummies', 'lounge', 'clubhaus', 'tribuene', 'marketing', 'fanshop'] })
  ] } };
}

const ctx = { console, stub, document: stub, window: stub, THREE: stub, navigator: {}, performance: { now: () => 0 }, setTimeout: () => 0, clearTimeout: () => 0, setInterval: () => 0,
  requestAnimationFrame: () => 0, addEventListener: () => 0, localStorage: { getItem: () => null, setItem: () => 0, removeItem: () => 0 }, devicePixelRatio: 1, Image: stub, matchMedia: stub, getComputedStyle: stub, location: {}, innerWidth: 390, innerHeight: 844 };
vm.createContext(ctx);
vm.runInContext(src, ctx, { filename: 'kick-manager.js' });
const o = ctx.__out || vm.runInContext('globalThis.__out', ctx);
fs.writeFileSync(path.join(out, 'data', 'game_data.json'), JSON.stringify(o.data, null, 1) + '\n');
fs.writeFileSync(path.join(out, 'tests', 'reference.json'), JSON.stringify(o.ref) + '\n');
console.log('runs:', o.ref.runs.map(r => r.weeks.map(w => w.match.h + ':' + w.match.a).join(' ')).join('\n      '));
