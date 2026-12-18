/* zfix (after Neighbourhood 6.3.2) — the infected going down, drawn in every picture; and the panels counting them.

   Seen in "Evacuate the town" overrun: the infected going down turned invisible, then appeared on the ground. A row
   killed is flagged DEAD and taken off ON (z-store.js Z.kill), and z-draw.js skipped every row without ON before it
   asked whether it was dead, until compaction (up to a second) put it in Z.dead; there it was drawn only if one of ours
   still had it in his eyes, which let go of it at their next look, or knew of the corpse. And the casualty panel and the
   battle statistics counted the infected from sim.units, which with the store holds none of them.

   Over a real firefight with the store on (z-draw.js's own functions, a kit that records the head of each figure):
   - every row our side saw on its feet when it went down is drawn in every picture after, at each tier (near, six parts,
     one stroke), through compaction;
   - six parts and one stroke: a row that was standing falls (its head from standing height down to the ground, never
     up again, by the fall's clock), and no figure's head jumps more than half a metre between two pictures;
   - z-draw.js's tally (what trauma-ui.js and ui-shell.js now add on the infected's side) equals the store's own count
     (sim.infectedCount), and what sim.infectedAll holds, alive, out and killed; with no store it adds nothing. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,MODEL=S.zStoreModel;
const ZD=require(process.env.ZDRAW||base+'z-draw.js');   // ZDRAW: another copy, to try the test on
const SEED=+(process.env.SEED||1),WARM=+(process.env.WARM||240),SECS=+(process.env.SECS||40);

function outbreak(mission,men,seed,stage){
 const M=S.outbreakModel.missions[mission];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission,men,stage},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,
  weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,
  compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);return s;
}
/* gl-world.js's kit, keeping only the head of the figure last drawn: the head disc at six parts, the top of the stroke
   at one; a whole figure or a body has none (NaN). Its height over the ground under the head (hz: a man lying on a bank
   lies with his head on the bank), and where it is (za, to be measured from the row's own ground: rootG, below). */
function kit(o){
 const top=(x,y,z)=>{K.za=z;K.hz=z-(s.heightAt(x,y)||0);};
 const K={hz:NaN,za:NaN,
  seg(ax,ay,az,bx,by,bz){top(bx,by,bz);},disc(x,y,z){top(x,y,z);},decalCS(){},groundDecal(){},
  /* the ground as gl-world.js has it (sim.heightAt): a figure is stood on it and a solid body is drawn where it is in the
     world (Flesh and bone), so with the ground taken as level at nought one going from the one to the other jumped by the
     ground's height (2026-12-17: three such on a slope, 0.6 to 0.9 m) */
  hAt:(x,y)=>s.heightAt(x,y)||0,col:x=>x,shade:(c,f)=>c*f,inView:()=>true,
  ZTONE:{type:{},cloth:[11,12,13],skin:[21,22],hair:[31]},SHADOW:7,SEG_ROUND:1,SEG_SHADED:4,DISC_SHADED:4,
  dT:()=>o.t,bodies:new Map(),get view(){return{k:o.k};},dpr:1,POV:{on:false},
  sees:id=>o.seen.has(id),focus:()=>o.focus,
  glZombie(){K.hz=NaN;},glBody(){K.hz=NaN;}};
 return K;
}
const ALIVE=new Set(['A','C','D','gC','gD']),DEAD=new Set(['B','fC','fD','lC','lD']);

const t0=Date.now();
const s=outbreak('evacuate',40,SEED,'overrun');
/* the battle up to its first kills, undrawn */
while(s.time<WARM&&!s.result&&!(s.Z&&MODEL.stats.killed>3))s.step(1/30);
assert(s.Z&&s.Z.open,'the store is open: the infected are rows');
const Z=s.Z;
const o={t:s.time,k:6,seen:new Set(),focus:{x:s.map.w/2,y:s.map.h/2}},K=kit(o);
/* The ground where a row is (the store's place for it, alive or dead; a falling figure is stood on it): a fall is judged
   by its head's height over that, as a dead row still sliding up a bank on its last step's speed carries its figure up
   with the ground (2026-12-17: 7 mm a picture at the foot of a bank, while the fall itself only went down). */
const DRR={},deadBy=new Map();
function rootG(z){
 const i=Z.rowOf(z);if(i>=0){Z.drawRow(i,DRR);return s.heightAt(DRR.x,DRR.y)||0;}
 if(deadBy.size!==Z.dead.length){deadBy.clear();for(const e of Z.dead)deadBy.set(e.zid,e);}
 const e=deadBy.get(z);return e?s.heightAt(e.x,e.y)||0:NaN;
}
const rec={map:null,set(z,code){this.map.set(z,{code,hz:K.hz,hr:K.za-rootG(z)});K.hz=K.za=NaN;}};
const passes=[{name:'near',k:30},{name:'six parts',k:6},{name:'one stroke',k:.6}].map(p=>Object.assign(p,{
 prev:new Map(),must:new Set(),missing:0,checks:0,falls:new Map(),fell:0,fallFrames:0,badFall:[],jumps:[],seenDying:0}));
ZD.reset();ZD.trace(rec);
const killedAt=z=>Z.deathT.has(z)||Z.deadById.has(z);
let frames=0,maxRows=0;
const end=s.time+SECS;
while(s.time<end&&!s.result){
 s.step(1/30);frames++;
 /* who our side sees, as gl-world.js friendlySees has it (not the observer's all-seeing autoplay) */
 o.seen.clear();for(const v of s.units)if(v.alive&&v.team===0){for(const id of v.seen||[])o.seen.add(id);for(const id of v.sighted||[])o.seen.add(id);}
 o.t=s.time;maxRows=Math.max(maxRows,Z.n);
 for(const P of passes){
  o.k=P.k;rec.map=new Map();ZD.world(s,K);const now=rec.map;
  /* a row drawn on its feet in the last picture that is dead now must be drawn, now and in every picture after */
  for(const [z,d] of P.prev)if(ALIVE.has(d.code)&&killedAt(z)&&!P.must.has(z)){P.must.add(z);P.seenDying++;
   if(P.k===6&&d.code==='C'&&d.hz>1)P.falls.set(z,{last:d.hz,lastR:d.hr,first:null,done:false});}
  for(const z of P.must){P.checks++;const d=now.get(z);if(!d||!DEAD.has(d.code))P.missing++;}
  /* six parts: the fall from standing height to the ground, never up again; and no head jumps */
  if(P.k===6){
   for(const [z,F] of P.falls){
    const d=now.get(z);if(!d||F.done)continue;
    if(F.first==null){F.first=d.hz;if(!(d.hz>1))P.badFall.push('zid '+z+' first dead picture head at '+d.hz.toFixed(2)+' (standing it was '+F.last.toFixed(2)+')');}
    else if(d.hr>F.lastR+1e-6)P.badFall.push('zid '+z+' head rose from '+F.lastR.toFixed(3)+' to '+d.hr.toFixed(3));
    if(d.code==='fC')P.fallFrames++;
    if(d.code==='lC'){F.done=true;P.fell++;if(!(d.hz<.4))P.badFall.push('zid '+z+' lies with its head at '+d.hz.toFixed(2));}
    F.last=d.hz;F.lastR=d.hr;
   }
   for(const [z,d] of now){const q=P.prev.get(z);if(q&&Number.isFinite(q.hz)&&Number.isFinite(d.hz)&&Math.abs(d.hz-q.hz)>.5)P.jumps.push('zid '+z+' '+q.code+' '+q.hz.toFixed(2)+' -> '+d.code+' '+d.hz.toFixed(2));}
  }
  P.prev=now;
 }
}
ZD.trace(null);
let fail=0;
console.log('seed '+SEED+': '+frames+' pictures to '+s.time.toFixed(0)+' s of battle, up to '+maxRows+' rows; '+MODEL.stats.killed+' killed in all ('+((Date.now()-t0)/1000).toFixed(0)+' s)');
for(const P of passes){
 console.log('  '+P.name+': '+P.seenDying+' seen going down, '+P.checks+' row-pictures after, '+P.missing+' undrawn'+
  (P.k===6?'; '+P.falls.size+' from their feet, '+P.fell+' fallen to lying over '+P.fallFrames+' falling pictures; '+P.badFall.length+' bad falls, '+P.jumps.length+' heads jumping':''));
 if(P.missing){fail++;console.log('FAIL  '+P.name+': a body went undrawn');}
 if(P.badFall.length){fail++;console.log('FAIL  '+P.badFall.slice(0,5).join('; '));}
 if(P.jumps.length){fail++;console.log('FAIL  '+P.jumps.slice(0,5).join('; '));}
}
const C=passes[1];
if(!(C.seenDying>=5&&C.fell>=3&&C.fallFrames>=10)){fail++;console.log('FAIL  too few falls watched to judge ('+C.seenDying+' seen, '+C.fell+' fell)');}

/* the counts: z-draw.js's tally against the store's own */
{
 const t=Object.assign({},ZD.tally(s));
 const all=s.infectedAll().filter(u=>!(u.isRow&&Z.gone.has(u.zid)));
 const alive=all.filter(u=>u.alive).length,down=all.filter(u=>!u.alive&&u.incapacitated&&!u.dead).length,killed=all.filter(u=>!u.alive).length-down;
 const units=s.units.filter(u=>u.zombie).length;
 try{
  assert.equal(units,0,'no infected unit in sim.units with the store');
  assert.equal(t.alive,s.infectedCount(),'on their feet: the store\'s count');
  assert.equal(t.alive,alive,'on their feet: infectedAll');
  assert.equal(t.down,down,'out: infectedAll');assert.equal(t.killed,killed,'killed: infectedAll');
  assert.equal(t.down+t.killed,MODEL.stats.killed,'every kill the store took');
  assert.equal(t.all,t.alive+t.down+t.killed);
  const none=ZD.tally({Z:undefined});assert.equal(none.alive+none.down+none.killed+none.all,0,'no store: nothing added');
  console.log('  counts: '+t.alive+' on their feet, '+t.down+' out, '+t.killed+' killed (sim.units holds '+units+' of them)');
 }catch(e){fail++;console.log('FAIL  counts: '+e.message);}
}
console.log(fail?'FAILED '+fail:'ok: every body drawn from its feet to the ground, and the counts are the store\'s');
process.exitCode=fail?1:0;
