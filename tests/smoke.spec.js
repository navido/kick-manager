const { test, expect } = require('./support/game');

test('start wizard opens on a clean browser', async ({ freshGame }) => {
  await expect(freshGame.page.getByRole('button', { name: 'Skip' })).toBeVisible();
});

test('skipping the wizard founds a club and starts the career', async ({ game }) => {
  const s = await game.state();
  expect(s).toMatchObject({ week: 1, day: 0, slot: 0, season: 1, money: 250000 });
  expect(s.players).toHaveLength(16);
  expect(game.blocked, 'unexpected network requests').toEqual([]);
});
