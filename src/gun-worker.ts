/* gun-worker.ts: the guns' models made off the page's thread, so that no picture waits for one. gl-guns.ts asks for a gun by
   its row (pov-weapons.ts order: plain numbers and words), nearest need first; here the same builders make it as would have
   made it there, and it goes back with its corners handed over, not copied. */
(function () {
  'use strict';
  const W = self as any;
  let trouble = '';
  try { W.importScripts('gun-shapes.js', 'gun-mesh.js', 'gun-parts.js', 'gun-sights.js', 'gun-rifles.js', 'gun-belts.js', 'gun-scoped.js', 'gun-rollers.js', 'gun-heavy.js', 'gun-plasma.js', 'gun-pistols.js', 'gun-kit.js', 'lamp-shapes.js'); }
  catch (e: any) { trouble = String(e && e.message || e); }
  W.onmessage = (e: any) => {
    const q = e.data; let m: any = null, why = trouble; const t = performance.now();
    if (!why) try { m = W.CinderGunMesh.make(q.row.make, q.row, q.far); if (m) m.order = q.row; } catch (x: any) { why = String(x && x.stack || x); }
    W.postMessage({ key: q.key, far: q.far, m, why, broken: !!trouble, ms: performance.now() - t }, m ? [m.buf, m.idx.buffer] : []);
  };
})();
