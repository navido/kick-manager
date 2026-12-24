# What the game does and how to check it

| Area | List |
|---|---|
| Money, transfers, shop, stadium, matchday income | [club.md](club.md) |
| Match, season, mini games, trophies | [match.md](match.md) |
| Training week, staff, buildings, squad life | [week.md](week.md) |
| Wizard, menu, 3D world, controls, offline app | [ui.md](ui.md) |

Each row has an ID. It names the test that checks it, or the steps for a manual check.
Test titles start with the same ID.

Tests that cross all areas:

| File | Checks |
|---|---|
| `tests/compat.spec.js` | A save from an earlier version loads and stays playable. |
| `tests/save.spec.js` | Progress survives a reload. |
| `tests/loop.spec.js` | One full week, including the match. |
| `tests/build.spec.js` | All source files are in the build and the code parses. |

## Known bugs

Each has a test marked `test.fail()`. The test passes while the bug exists.
When you fix a bug, remove the mark.

| ID | Bug |
|---|---|
| CLUB-41 | The season ticket price buttons set the price to `NaN`. In weeks 1–3 the cash can become `NaN` and is saved. |
| CLUB-12 | On deadline day, "Sell" sells the player without asking. |
| CLUB-42 | The tea hut price buttons open the matchday page and do not change the price. |
| CLUB-43 | The "Press conference" button does nothing. |
| MATCH-22 | With fewer than 11 fit players, the match view throws errors on every frame. |
| MATCH-20 | A sent-off goalkeeper keeps saving shots. |
| MATCH-38 | With a mouse, the Leave and Skip buttons of a mini game do nothing. |
| UI-42 | With a mouse, the Leave button of the bus drive does nothing. |
| UI-18 | "How to play" opened from the menu can leave the game running, depending on animation timing. |
| UI-27 | Tapping a point in the top bar shows no explanation. |
| WEEK-15 | A training wish deletes a "you play on Saturday" promise. |
| WEEK-16 | Some training stations allow evening training without floodlights. |
| WEEK-17 | A player asks for one training, but another one is promised. |
| WEEK-25 | The Tips list offers training on matchday, and it runs. |
