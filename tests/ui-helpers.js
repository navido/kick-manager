// Fixtures for the ui-*.spec.js files.
// Same as tests/support/game.js, plus reading the stored save.
const base = require('@playwright/test');
const { Game, expect, SAVE_KEY, ORIGIN } = require('./support/game');

class UiGame extends Game {
  /** The save as it is in localStorage. */
  stored() {
    return this.page.evaluate(k => JSON.parse(localStorage.getItem(k)), SAVE_KEY);
  }
}

const test = base.test.extend({
  freshGame: async ({ page }, use) => {
    const game = new UiGame(page);
    await game.prepare();
    await game.load();
    await use(game);
    expect(game.errors, 'uncaught errors in the game').toEqual([]);
  },
  game: async ({ freshGame }, use) => {
    await freshGame.newClub();
    // The How to play card fades out for a moment and still catches clicks.
    await freshGame.waitFor(`!document.querySelector('#howto.on')`);
    await use(freshGame);
  },
});

module.exports = { test, expect, UiGame, SAVE_KEY, ORIGIN };
