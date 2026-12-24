// The 3D world must build and draw with the real renderer, for every club setup.
// Structure only, no pixel snapshots.
const { test, expect } = require('./ui-helpers');

/** Draw one real frame and describe the scene. */
const frame = game => game.ev(`(()=>{
  const gl=T.r.getContext();
  while(gl.getError()); // forget older errors
  updateCam(.016); T.sc.updateMatrixWorld(true);
  T.r.info.autoReset=false; T.r.info.reset();
  window.__realRender(T.sc,T.cam);
  const info={calls:T.r.info.render.calls, triangles:T.r.info.render.triangles}; T.r.info.autoReset=true;
  let meshes=0, broken=0;
  T.sc.traverse(o=>{ if(!o.isMesh&&!o.isInstancedMesh)return; meshes++;
    const p=o.geometry.attributes.position; if(!p||!p.count||!o.matrixWorld.elements.every(Number.isFinite)) broken++ });
  return {...info, meshes, broken, glError:gl.getError(), lost:gl.isContextLost(),
    sites:Object.keys(T.sites).sort(), people:T.ents.length, merged:BAKE.stat.before-BAKE.stat.after};
})()`);

function healthy(s, label) {
  expect(s.lost, label).toBe(false);
  expect(s.glError, `${label}: WebGL error`).toBe(0);
  expect(s.broken, `${label}: meshes without geometry or with invalid position`).toBe(0);
  expect(s.calls, label).toBeGreaterThan(20);
  expect(s.triangles, label).toBeGreaterThan(20_000);
  expect(s.people, label).toBeGreaterThan(20);
  for (const site of ['heim', 'kabine', 'pitch', 'stadium', 'bus', 'wart', 'kiosk']) expect(s.sites, label).toContain(site);
}

test('UI-50 the world of a fresh club builds and draws a frame', async ({ game }) => {
  const s = await frame(game);
  healthy(s, 'fresh club');
  expect(s.merged, 'static meshes were merged to save draw calls').toBeGreaterThan(100);
});

test('UI-51 the fully built world draws in all four building styles', async ({ freshGame: game }) => {
  test.setTimeout(240_000);
  await game.page.click('#wiz [data-wz="go:7"]');
  await game.page.click('#wiz [data-wz="mode:built"]');
  await game.page.click('#wiz .hwbtn [data-found]');
  await game.waitFor(`!WZ && !PAUSE`); // the test mode skips How to play
  const seen = new Set();
  for (let arch = 0; arch < 4; arch++) {
    await game.ev(`S.lvl=1; arSet(${arch})`);
    const s = await frame(game);
    healthy(s, `style ${arch}`);
    expect(s.sites).toContain('gate');
    expect(await game.ev(`[...new Set(Object.values(AR.st).map(a=>a.st))]`)).toEqual([arch]);
    seen.add(s.triangles);
  }
  expect(seen.size, 'each style has its own geometry').toBe(4);
});
