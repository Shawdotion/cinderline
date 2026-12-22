/* In the smoke 7.309: in the one light (the page's light by day and, since In the flash 7.73, by night), smoke and dust
   are lit by the lamps and by the flashes, as everything else is. The smoke's walk (smoke-look.js) runs only in the
   page, so its lines are checked as text, and the arithmetic they do is worked here. Shape and direction:
   - each step of the walk takes the flashes' light (an arc, a muzzle, a burst) at that step, as a body takes it
     (pointLux, 1.2 as the battle's own light lights smoke), so the smoke by a flash takes more than the smoke away from it;
   - the walk's light ends with the lamps' light (staticLux and a room's fill) at its mean point, on the smoke's own colour;
   - the battle's own light (the plain night) is lit as it was;
   - a live line's arc as the page draws it (its eye's share of 318 J) lights the smoke a metre from it some sixteen
     times as much as the smoke four metres off, and more than a lit street's 40 lux does there.
   node tests/test-insmoke-7309.cjs   (TREE=<a game folder> for another copy) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path = require('node:path');
const TREE = path.resolve(process.env.TREE || GAME);
let pass = 0, fail = 0;
const check = (ok, what, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + what + (detail ? ' (' + detail + ')' : '')); ok ? pass++ : fail++; };
const text = require('./source-text.cjs');
const smoke = text(path.join(TREE, 'smoke-look.js')), world = text(path.join(TREE, 'gl-world.js'));

/* 1. Each step takes the flashes' light, in the one light only, and the smoke's colour is weighed as its light is */
check(smoke.includes('bool oneL=uLookFx.x>.5&&uLook.w>0.;') &&
  smoke.includes('if(oneL&&uLightCount>0)Lin+=pointLux(p,vec3(0.,0.,1.),0.,false)*1.2*uLookLux;') &&
  smoke.includes('ws+=wgt;tw+=wgt*tint.rgb;') && smoke.includes('ws+=wgt;tw+=wgt*tLast;'),
  'each step of the smoke\'s walk takes the flashes\' light where it is, in the one light');

/* 2. The lamps at the walk's mean point, on its colour; the battle's own light as before */
check(smoke.includes('if(oneL){vec3 E=staticLux(P,vec3(0.))+fillLux(P);c-=Ls/max(1.-T,1e-4)*(1.-cloudSunT(P));') && smoke.includes('c+=tw/ws*E*1.2*uLookLux;c=lookEnc(max(c,vec3(0.)));}else c=finish(c,bodyLux(P)*1.2);'),
  'the smoke takes the lamps\' light where its light comes from; the battle\'s own light lights it as it did');

/* 3. The numbers: the arc as the page draws it (gl-world.js lights: a twentieth of its eye's share as light at 60 lm/W
      over a tenth of a second, every way), and its light on the smoke as the walk takes it (pointLux, not a face: 0.8 of
      I / d^2, d held to half a metre and over) */
{
  const drawn = world.includes('const I=e.E?e.E*.05*60/.1/(4*Math.PI):90000');
  const I = 317.92 * .05 * 60 / .1 / (4 * Math.PI);
  const E = (d) => 1.2 * .8 * I / Math.max(d * d, .25);
  const e1 = E(1), e4 = E(4), lamps = 40 * 1.2;
  check(drawn && Math.abs(I - 759) < 1 && e1 / e4 > 15.9 && e1 / e4 < 16.1 && e1 > lamps * 10 && e4 < lamps,
    'the arc (759 cd) lights the smoke a metre off sixteen times as much as four metres off, and ten times a lit street',
    'I ' + I.toFixed(0) + ' cd; at 1 m ' + e1.toFixed(0) + ', at 4 m ' + e4.toFixed(1) + ', the lamps ' + lamps.toFixed(0) + ' (lux x 1.2)');
}

console.log(pass + ' of ' + (pass + fail) + ' passed');
process.exit(fail ? 1 : 0);
