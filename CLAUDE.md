# Kick Manager

Browser football manager game for phones. No framework. `build.py` joins the parts into `index.html`.

## Verify every change

    npm ci
    npx playwright install chromium   # once, if no Chromium is installed
    npm test                          # builds, then runs all tests

For the offline app tests, first run `pip install pillow && python3 pwa/pwa.py`.

## Rules

- A new feature needs a test and a row in `docs/features/`. Start the test title with the row ID.
- A bug fix needs a test that fails before the fix.
- A test marked `test.fail()` is a known bug. When you fix it, remove the mark.
- Never regenerate `tests/fixtures/save-*.json` to make a test pass. They stand for players' saved games.
- `index.html` is generated. Do not edit it.
- A new source file must be added to `parts` in `build.py`.

## How the code is built

- All parts share one closure, so file order matters.
- Many later files replace earlier functions with wrappers, for example `finishMatch`, `newWeek` and `closeSheet`.
  Search all files for `name=function` before you change one.

## Writing tests

- Import `test` and `expect` from `tests/support/game.js`.
- Fixtures: `freshGame` (start wizard) and `game` (club founded, Monday of week 1).
- `game.ev(code)` runs code inside the game closure.
- Helpers: `settle()`, `toSaturday()`, `playMatch()`, `nextWeek()`, `reload()`.
- Tests do not draw the 3D world and use no network. Randomness is seeded.
- Tests pass the start screen, run in English and stop the day clock. `prepare({ startScreen, dayClock })` turns them on.
