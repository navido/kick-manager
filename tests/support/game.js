// Shared test fixture: serves the built index.html without any network access,
// makes randomness repeatable and fails a test on any uncaught page error.
const fs = require('fs');
const path = require('path');
const base = require('@playwright/test');

const ROOT = path.join(__dirname, '..', '..');
const ORIGIN = 'http://kick.test/';
const SAVE_KEY = 'km-gelaende-5';

class Game {
  constructor(page) {
    this.page = page;
    this.errors = [];
    this.blocked = [];
  }

  async prepare({ save, seed = 1, startScreen = false, dayClock = false } = {}) {
    this.dayClock = dayClock;
    const page = this.page;
    page.on('pageerror', e => this.errors.push(e.stack || e.message));
    page.on('console', m => { if (m.type() === 'error') this.errors.push('console: ' + m.text()); });
    await page.route('**/*', route => {
      const url = route.request().url();
      if (url === ORIGIN) return route.fulfill({ contentType: 'text/html', path: path.join(ROOT, 'index.html') });
      if (url.endsWith('/three.min.js')) return route.fulfill({ contentType: 'application/javascript', path: require.resolve('three/build/three.min.js') });
      if (url.startsWith('https://fonts.googleapis.com/')) return route.fulfill({ contentType: 'text/css', body: '' });
      this.blocked.push(url);
      return route.abort();
    });
    await page.addInitScript(({ seed, save, key, startScreen }) => {
      // "game" is the game's own flag for: pass the start screen without a tap.
      if (!startScreen) sessionStorage.setItem('km-intro', 'game');
      let s = seed;
      Math.random = () => {
        s |= 0; s = s + 0x6D2B79F5 | 0;
        let t = Math.imul(s ^ s >>> 15, 1 | s);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
      // Only on the first load, so that reload() keeps what the game saved.
      if (save && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(key, save);
        sessionStorage.setItem('seeded', '1');
      }
    }, { seed, save: save ? JSON.stringify(save) : null, key: SAVE_KEY, startScreen });
    this.startScreen = startScreen;
    this.seed = seed;
  }

  async load() {
    await this.page.goto(ORIGIN);
    await this.afterLoad();
  }

  async reload() {
    await this.page.reload();
    await this.afterLoad();
  }

  async afterLoad() {
    await this.page.waitForFunction(() => window.__g && window.__g.T && window.__g.T.r, null, { timeout: 90_000 });
    // The start screen covers the game while it loads.
    if (!this.startScreen) await this.page.waitForFunction(() => !document.getElementById('intro'), null, { timeout: 90_000 });
    // The day runs by itself in 40 seconds. Tests move time themselves.
    if (!this.dayClock) await this.page.evaluate(() => __g.ev('dcTick = function () {}'));
    // Drawing is slow without a GPU. Tests check game state and DOM, not pixels.
    await this.page.evaluate(seed => {
      window.__realRender = __g.T.r.render.bind(__g.T.r);
      __g.T.r.render = () => {};
      __g.ev(`R=rng(${seed})`);
    }, this.seed);
  }

  /** Run code inside the game closure. All game functions and variables are visible. */
  ev(code) {
    return this.page.evaluate(c => __g.ev(c), code);
  }

  state() {
    return this.page.evaluate(() => JSON.parse(JSON.stringify(__g.S())));
  }

  waitFor(code, timeout = 60_000) {
    return this.page.waitForFunction(c => __g.ev(c), code, { timeout });
  }

  async closeSheet() {
    await this.ev(`closeSheet()`);
  }

  /** Dismiss camera scenes and story screens, then wait until the game accepts input again. */
  async settle() {
    await this.waitFor(`(()=>{
      if (CINE) { endCine(true); return false }
      if (DD.wait) return false;                              // Deadline Day is about to open
      if (DD.on) { ddShut(); ddEnd(); return false }          // Deadline Day
      if (WK.on) { wkClose(); return false }                  // youth story card
      return true })()`);
    await this.closeSheet();
    await this.waitFor(`!PAUSE && !CINE`);
  }

  /** From any weekday to Saturday, with the planned training run automatically. */
  async toSaturday() {
    for (let i = 0; i < 8 && (await this.ev('S.day')) < 5; i++) {
      await this.settle();
      await this.ev(`autoWeek()`);
      await this.waitFor(`S.day >= 5 || (!SIM.pending && !PAUSE)`);
      await this.page.waitForTimeout(300);
    }
    base.expect(await this.ev('S.day'), 'reached Saturday').toBe(5);
    await this.settle();
  }

  /** Line-up, kick-off, full match without animation, back to the grounds. */
  async playMatch() {
    await this.ev(`preMatch()`);
    await this.waitFor(`!!S.lineup`);
    await this.ev(`startMatch()`);
    await this.waitFor(`!!M`);
    const result = await this.ev(`(runToEnd(), {done: M.done, h: M.h, a: M.a})`);
    await this.ev(`leaveMatch()`);
    await this.waitFor(`!M && S.day === 6`);
    await this.page.waitForTimeout(400);
    await this.settle();
    return result;
  }

  /** From Sunday to Monday of the next week, or to the season end after the last match. */
  async nextWeek() {
    await this.ev(`newWeek()`);
    await this.page.waitForTimeout(400);
    await this.settle();
  }

  /** Leave the start wizard with its "Skip" button and wait until the game is playable. */
  async newClub() {
    await this.page.click('button[data-found]');
    await this.waitFor(`!WZ && !!S.club`);
    // The "How to play" card opens shortly after the wizard. Close it.
    await this.waitFor(`!!HT`);
    await this.ev(`howEnd()`);
    await this.waitFor(`!PAUSE`);
  }
}

const test = base.test.extend({
  /** A loaded game, still in the start wizard. */
  freshGame: async ({ page }, use) => {
    const game = new Game(page);
    await game.prepare();
    await game.load();
    await use(game);
    base.expect(game.errors, 'uncaught errors in the game').toEqual([]);
  },
  /** A loaded game with a founded club, on Monday of week 1. */
  game: async ({ freshGame }, use) => {
    await freshGame.newClub();
    await use(freshGame);
  },
});

module.exports = { test, expect: base.expect, Game, ROOT, ORIGIN, SAVE_KEY };
