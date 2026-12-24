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
  const listed = parts();
  const onDisk = fs.readdirSync(ROOT).filter(f => /^[a-z0-9]+_.*\.(js|html)$/.test(f));
  expect([...listed].sort()).toEqual(onDisk.sort());
  expect(new Set(listed).size).toBe(listed.length);
});

test('the game code parses as one script', () => {
  const js = parts().slice(2).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('');
  execFileSync(process.execPath, ['--check', '-'], { input: js });
});

test('index.html is built from the current sources', () => {
  const expected = parts().map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('') + '\n</script>\n</body>\n</html>\n';
  expect(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === expected, 'run "npm run build"').toBe(true);
});
