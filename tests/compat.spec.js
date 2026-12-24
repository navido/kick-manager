// A save recorded by an earlier version must always load and stay playable.
// Never regenerate the fixtures to make this pass. A failure means real players lose progress.
// When the save format changes, add a new fixture next to the old ones.
const fs = require('fs');
const path = require('path');
const { test, expect, Game } = require('./support/game');

const dir = path.join(__dirname, 'fixtures');

for (const file of fs.readdirSync(dir).filter(f => /^save-.*\.json$/.test(f))) {
  const save = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));

  test(`old save ${file} loads and plays one more week`, async ({ page }) => {
    const game = new Game(page);
    await game.prepare({ save });
    await game.load();
    await page.waitForTimeout(1500); // story cards open shortly after loading
    await game.settle();

    const loaded = await game.state();
    for (const key of ['week', 'day', 'money', 'season', 'lvl', 'pts', 'club', 'kit']) {
      expect(loaded[key], key).toEqual(save[key]);
    }
    for (const key of Object.keys(save)) expect(loaded, `lost field "${key}"`).toHaveProperty(key);
    for (const key of Object.keys(save.up)) expect(loaded.up, `lost facility "${key}"`).toHaveProperty(key);
    expect(loaded.players.map(p => p.name)).toEqual(save.players.map(p => p.name));

    await game.toSaturday();
    await game.playMatch();
    await game.nextWeek();
    expect((await game.state()).week).toBe(save.week + 1);
    expect(game.errors).toEqual([]);
  });
}
