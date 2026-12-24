// The core loop: training week -> Saturday match -> Sunday -> next week.
const { test, expect } = require('./support/game');

test('one full week moves the calendar, the table and the money', async ({ game }) => {
  await game.toSaturday();
  const before = await game.state();
  const result = await game.playMatch();
  expect(result.done).toBe(true);

  const after = await game.state();
  const me = after.teams[0];
  expect(me.Sp).toBe(1);
  expect(me.G).toBe(result.h);
  expect(me.A).toBe(result.a);
  expect(me.P).toBe(result.h > result.a ? 3 : result.h === result.a ? 1 : 0);

  await game.nextWeek();
  const next = await game.state();
  expect(next).toMatchObject({ week: 2, day: 0, slot: 0 });
  expect(next.money).not.toBe(before.money);
});
