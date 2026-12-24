// Saved games are the players' only data. These tests protect them.
const { test, expect, SAVE_KEY } = require('./support/game');

test('progress survives a reload', async ({ game }) => {
  await game.toSaturday();
  await game.playMatch();
  await game.nextWeek();
  await game.ev('save()');
  const before = await game.state();

  await game.reload();
  const after = await game.state();
  for (const key of ['week', 'day', 'slot', 'money', 'pts', 'up', 'teams', 'club', 'kit']) {
    expect(after[key], key).toEqual(before[key]);
  }
  expect(after.players.map(p => [p.id, p.name, p.a])).toEqual(before.players.map(p => [p.id, p.name, p.a]));
});

test('the save key and save version stay the same', async ({ game }) => {
  await game.ev('save()');
  const saved = await game.page.evaluate(k => JSON.parse(localStorage.getItem(k)), SAVE_KEY);
  expect(saved.v).toBe(5);
});
