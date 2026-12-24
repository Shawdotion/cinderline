/* In the flash 7.73: the light of a flash, a torch and the night, and the eye that sees it. Shape-and-direction checks:
   the drawn night has the battle's own light; the eye follows the battle's own eye's times and never adapts below the
   rods' floor; a flash's light falls as the square of the distance and a room hands it round by the integrating sphere;
   the drawn weapon light is the battle's own beam. node tests/test-flash-773.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const read = f => fs.readFileSync(path.join(GAME, f), 'utf8');
const ctx = { console, Math, Float32Array }; ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(read('skylight.js'), ctx);
const SL = ctx.CinderSkylight;
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('PASS ' + m); };

/* 1. The night drawn is the battle's night: off the atlas, a moon whose phase puts the battle's 0.05 lux on level ground */
{
  const spec = { el: -30, h: 1.6, air: { visKm: 30 }, cover: 0, tau: 15, moon: { el: 38, az: 240, illum: .9 } };
  const il = SL.moonFor(spec, 0.05), lux = SL.light(Object.assign({}, spec, { moon: Object.assign({}, spec.moon, { illum: il }) })).lux.all;
  ok(il > .3 && il < 1 && Math.abs(lux - .05) / .05 < .01, 'the moon off the atlas is fitted to the battle\'s night: phase ' + il.toFixed(3) + ' gives ' + lux.toFixed(4) + ' lux (0.05)');
  const dim = SL.moonFor(spec, 1e-6);
  ok(dim < .05, 'a night darker than the stars alone has the least moon there is (' + dim.toFixed(3) + ')');
}

/* 2. The eye: at once where it is put; the cones back in a tenth of a second; the dark by the battle's own times; a floor */
{
  const SENSE_UP = 1.5, SENSE_DOWN = 60, ROOM_UP = 1.1, ROOM_DOWN = 9;
  const e = {}; SL.eyeStep(e, 3000, 0, ROOM_UP, ROOM_DOWN);
  /* by day, from the street into a room a fiftieth as bright: after 9 s the dark part is 1 - 1/e of the way, in decades */
  let L = 0; for (let k = 0; k < 900; k++) L = SL.eyeStep(e, 60, .01, ROOM_UP, ROOM_DOWN);
  const done = (Math.log10(3000) - Math.log10(L)) / (Math.log10(3000) - Math.log10(60));
  ok(Math.abs(done - (1 - Math.exp(-1))) < .01, 'into a room by day the eye takes the battle\'s 9 s (' + (done * 100).toFixed(1) + '% of the way after 9 s)');
  const f = {}; SL.eyeStep(f, 1e-4, 0, SENSE_UP, SENSE_DOWN);
  const inFlash = SL.eyeStep(f, 20, 1 / 60, SENSE_UP, SENSE_DOWN);
  ok(Math.abs(inFlash - 20) / 20 < 1e-9, 'in a flash the cones are adapted to it at once (' + inFlash + ' cd/m2)');
  let after = 0; for (let k = 0; k < 6; k++) after = SL.eyeStep(f, 1e-4, 1 / 60, SENSE_UP, SENSE_DOWN);
  ok(after < 20 && after > 1e-4 * 1.5, 'a tenth of a second after it the eye has given back most of it and kept a little of the dark lost (' + after.toPrecision(3) + ' cd/m2)');
  const g = {}; const black = SL.eyeStep(g, 1e-9, 0, SENSE_UP, SENSE_DOWN);
  ok(black === SL.EYE_FLOOR && SL.EYE_FLOOR === 2e-5, 'no eye adapts below the rods\' dark light, 2e-5 cd/m2');
  ok(SL.adapt(1e-3) > SL.adapt(1) && SL.adapt(1) > SL.adapt(1000), 'the darker the light it is adapted to, the more the picture is opened up');
}

/* 3. The shaders and the drawing: the flash's light by the square of the distance and the face's cosine; the room's fill by
      the integrating sphere with the battle's own reflectance; the beam the battle's own torch */
{
  const core = read('gl-core.js'), world = read('gl-world.js'), power = read('power.js'), il = read('interior-light.js');
  ok(core.includes('float e=c/max(d2,.25);') && core.includes('float c=surface?(dot(n,l)+wrap)/(1.+wrap):.8;'), 'a point is lit by candela over the distance squared, by the cosine of how it is turned');
  ok(world.includes('const E=l.flux*rho/(A*(1-rho))') && world.includes('S.interiorLightModel.rho') && /rho:\.45/.test(il), 'a room hands a flash round as interior-light.js hands round its windows: Phi rho / (A (1 - rho)), rho 0.45');
  /* (By their own light) every lamp's beam is one bell, I0 / (1 + (th / al)^n)^4, and the picture is handed the battle's own two figures for it */
  const law = read('beams.js');
  ok(/DM\.pow\(th \/ L\.al, L\.n\)/.test(law) && world.includes('[1/L.al,L.n,') && core.includes('float y=1.+pow(th*K.x,K.y);'), 'the weapon light drawn is the battle\'s own beam: the same bell from the same two figures (beams.js candela)');
  /* the beam's line packed in a float and unpacked as the shader does, to within a twentieth of a degree */
  let worst = 0;
  for (let k = 0; k < 2000; k++) {
    const a = (k * 2.399963) % (2 * Math.PI), z = Math.cos(k * 1.7) * .99, h = Math.sqrt(1 - z * z), ax = h * Math.cos(a), ay = h * Math.sin(a);
    const A = ((Math.atan2(ay, ax) * 180 / Math.PI) + 360) % 360, E = Math.asin(z) * 180 / Math.PI;
    const w = Math.fround(1 + Math.min(3600, Math.round(A * 10)) + 3601 * Math.round((E + 90) * 10));
    const kk = w - 1, ei = Math.floor(kk / 3601), ai = kk - ei * 3601, A2 = ai * .1 * Math.PI / 180, E2 = (ei * .1 - 90) * Math.PI / 180;
    const d = [Math.cos(E2) * Math.cos(A2), Math.cos(E2) * Math.sin(A2), Math.sin(E2)];
    worst = Math.max(worst, Math.acos(Math.min(1, d[0] * ax + d[1] * ay + d[2] * z)) * 180 / Math.PI);
  }
  ok(worst < .08, 'a beam\'s line survives its packing into one float: worst ' + worst.toFixed(3) + ' degrees off');
  ok(core.includes('float flashShadow(vec3 p,vec3 n)') && world.includes('function flashMapDraw()') && world.includes("S0.oneLightModel={on:true,byDefault:true,night:true"), 'the flash casts its own shadows (its depth cube), and the night is drawn in the one light');
}
console.log(n + ' In the flash checks passed');
