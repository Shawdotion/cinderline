/* Swinging on a hill 6.5.1 (UPDATE-HILLSIDE-651.md). Shapes and directions; about twenty seconds.
   - on the highest open ground of a Zombie Siege map the wind-up has room (it read as none from nought); on flat ground
     the arc is what it was
   - Zombie Siege seed 22: man 2, 1.74 m up beside the HQ, strikes at the one coming up at him and is not taken hold of;
     with the model off he has no swing and is held (6.5)
   - off, a duel's roof is still stood on (6.5's rule kept); the switch is in the melee and living lists
   node tests/test-hillside-651.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,AG=S.meleeArcGroundModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const siege=seed=>{S.settings={mode:'survival',mapSize:180,environment:'winter'};const s=new S(seed);s.setAutoplay(true);return s;};
const arcBoth=(s,u)=>{AG.on=false;const off=s.meleeArc(u,'riflebutt','butt','diag',s.time,null);AG.on=true;const on=s.meleeArc(u,'riflebutt','butt','diag',s.time,null);return{off,on};};

test('On the highest open ground the wind-up has room; on flat ground the arc is what it was',()=>{
 const s=siege(22),u=s.units.find(w=>!w.zombie&&w.alive);
 const open=(x,y)=>!s.objects.some(o=>{const b=s.worldBox(o);return Math.abs(x-b.x)<b.w/2+2.5&&Math.abs(y-b.y)<b.d/2+2.5;})&&!s.units.some(w=>w!==u&&Math.hypot(w.x-x,w.y-y)<2.5);
 let hi=null,flat=null;
 for(let x=4;x<s.map.w-4;x+=1)for(let y=4;y<s.map.h-4;y+=1){const h=s.heightAt(x,y);if(!open(x,y))continue;
  if(!hi||h>hi.h)hi={x,y,h};if(!flat&&Math.abs(h)<1e-6)flat={x,y,h};}
 assert(hi&&hi.h>1.8,'no rise above a shoulder on this map');
 Object.assign(u,{x:hi.x,y:hi.y,angle:.7,posture:'stand'});
 const H=arcBoth(s,u);
 assert(H.off<.3,'from nought the hill closed the arc ('+H.off+')');
 assert(H.on>1.2,'over his ground the arc is open ('+H.on+')');
 Object.assign(u,{x:flat.x,y:flat.y});
 const F=arcBoth(s,u);
 assert.equal(F.on,F.off,'flat ground: the same arc');
});

test('Zombie Siege seed 22: man 2 on the rise strikes and is not held; off, he has no swing and is held',()=>{
 /* the 6.5 battle this was found in: with Kit 6.7.3 (kit.js) man 2, an engineer, takes his spade off his pack first, and
    the seed is another battle; the check is the arc's, so it runs with the kit off */
 const K=S.kitModel,kw=K&&K.on;
 const run=on=>{AG.on=on;if(K)K.on=false;const s=siege(22),H=S.meleeEventKinds,hc=H.contact;let blows=0,held=false,g=0;
  H.contact=function(e){if(e.b&&e.b.by===2)blows++;return hc.call(this,e);};
  try{for(let i=0;i<112*30&&!s.result;i++){s.step(1/30);const m=s.units[2];if(s.time>100){g=Math.max(g,s.heightAt(m.x,m.y));if(/^Held/.test(m.intent||''))held=true;}}}
  finally{H.contact=hc;AG.on=true;if(K)K.on=kw;}
  return{blows,held,g};};
 const on=run(true),off=run(false);
 assert(on.g>1.5&&off.g>1.5,'man 2 is not up on the rise');
 assert(on.blows>0&&!on.held,'with the arc over his ground he strikes and is not held: '+JSON.stringify(on));
 assert(off.blows===0&&off.held,'from nought he has no swing and is held (6.5): '+JSON.stringify(off));
});

test('Off, a duel\'s roof is still stood on; the switch is in the melee and living lists',()=>{
 const A=S.duelArenas.rooftop,man={side:'army',body:'average',skill:'trained',weapon:'katana',nerve:'steady',dress:'hakama'};
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',duelYard:{a:man,b:man,arena:'rooftop',footing:'dry',slow:1},timeOfDay:'dusk',weather:'CLEAR',...(A.env?{environment:A.env}:{})};
 const s=new S(36);s.setAutoplay(true);const u=s.units[0];
 assert(s.heightAt(u.x,u.y)>15,'not on the roof');
 AG.on=false;const off=s.meleeArc(u,'katana','cut','diag',0,s.units[1].id);AG.on=true;const on=s.meleeArc(u,'katana','cut','diag',0,s.units[1].id);
 assert(off!=null&&off>1.2&&off===on,'the roof\'s arc, off '+off+', on '+on);
 assert(S.meleeSwitches.includes('meleeArcGroundModel')&&S.livingSwitches.includes('meleeArcGroundModel'));
});

let ok=0;const t0=Date.now();
for(const [n,f] of tests){try{f();ok++;console.log('ok  ',n);}catch(e){console.log('FAIL',n,'\n     ',e.message);}}
console.log(ok+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exitCode=ok===tests.length?0:1;
