// Checks on the source files. No browser needed.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { test, expect, ROOT } = require('./support/game');

const parts = () => {
  const src = fs.readFileSync(path.join(ROOT, 'build.py'), 'utf8');
  return src.match(/parts=\[([^\]]*)\]/)[1].match(/'[^']+'/g).map(s => s.slice(1, -1));
};

test('every source file is part of the build, exactly once', () => {
  // 0_lang.js and 0_intro.html are not parts. build.py puts them at the top of the page.
  const listed = [...parts(), '0_lang.js', '0_intro.html'];
  const onDisk = fs.readdirSync(ROOT).filter(f => /^[a-z0-9]+_.*\.(js|html)$/.test(f));
  expect([...listed].sort()).toEqual(onDisk.sort());
  expect(new Set(listed).size).toBe(listed.length);
});

test('the game code parses as one script', () => {
  const js = parts().slice(2).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('');
  execFileSync(process.execPath, ['--check', '-'], { input: js });
});

test('index.html is built from the current sources', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  // build.py fills in two placeholders: the version and the translations.
  const version = html.match(/<span id="gmVer">Version ([^<]*)<\/span>/)[1];
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace('@@VERSION@@', () => version);
  // The start screen goes in right after <body>, so that file is checked in two halves.
  for (const f of [...parts().slice(1), '0_intro.html'])
    for (const half of read(f).split('<body>\n')) expect(html.includes(half), `${f}: run "npm run build"`).toBe(true);
  const [before, after] = read('0_lang.js').split('/*DICT*/{}');
  expect(html.includes(before) && html.includes(after), '0_lang.js: run "npm run build"').toBe(true);
});
