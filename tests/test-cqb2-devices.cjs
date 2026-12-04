/* Close Quarters 2, Stage 1 — devices (devices.js; design/CQB2.md §6.1, §10.4). Shape and direction, not golden numbers.

   A small house is built on open ground for each check: a 5 x 5 m room behind a brick wall with a door on its west side
   and a window on its north, and a frame partition (drywall on studs) between it and a 4 m room to the east.
   - the gates hold (no stun device before 1977; townspeople none; militias fragmentation only; a modern rifleman going
     into buildings carries enough for the job);
   - a trained thrower refuses a FRAG with a mate behind the frame partition; an untrained one throws; and the fragments
     come through it (deviceModel.materials) where 6.3.4 stopped all but a sandbag's share;
   - a post from beside the door lands inside nearly always; a 9 m lob at the window misses far more often;
   - an expected burst (our own, "FRAG OUT!" heard) leaves nobody flat under it; the same burst unexpected does;
   - a briefed room nobody has seen or heard anything in gets no lethal device; a hot one does, but not where civilians
     may be;
   - a grenade at a drilled man's feet: he does something about it; at an untrained, terrified man's: he freezes.
   Off is proven by the 11-battle proof (SWITCHES_OFF=@cqb2, harness/proofall.cjs). node tests/test-cqb2-devices.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,P=S.prototype,DM=S.deviceModel;
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name);};
const inA=g=>g.x>60.15&&g.x<64.85&&g.y>60.15&&g.y<64.85;

/* The house, on a cleared skirmish map: everybody but the men asked for removed. */
/* (Snow 7.77) the house on bare ground: the winter's snow as the wind laid it (S.snowModel) lies 25 cm round it on this
   seed, deep enough to take a grenade at his feet out of his sight and to change which fragments graze it; the house is
   what is tested */
function house(seed,men){
 S.settings={mode:'skirmish',squads:4,mapSize:180,environment:'winter',fireSupport:'none',fires:'off',timeOfDay:'day'};
 const SN=S.snowModel,snWas=SN&&SN.on;if(SN)SN.on=false;
 let s;try{s=new S(seed||11);}finally{if(SN)SN.on=snWas;}
 s.companyPlan=function(){};s.beginAftermath=function(){};s.resolveObjectives=function(){};s.checkCulmination=function(){};s.checkBreakOff=function(){};
 s.objects.length=0;s.buildings.length=0;s.heightAt=()=>0;
 const W=(x,y,w,d,h,m,z)=>{const o=s.object(x,y,w,d,h,m,m==='frame'?50:300,z||0);o.building=0;return o;};
 W(60,60.95,.3,2.2,3,'brick');W(60,64.05,.3,2.2,3,'brick');W(60,62.5,.3,1.2,.85,'brick',2.15);     // west, the door at y 62.5
 W(60.85,60,2.3,.3,3,'brick');W(66.15,60,6.3,.3,3,'brick');W(62.5,60,1.3,.3,.95,'brick');W(62.5,60,1.3,.3,.95,'brick',2.05); // north, the window at x 62.5
 W(64.5,65,9.3,.3,3,'brick');W(69,62.5,.3,5,3,'brick');
 W(65,62.5,.1,5,2.9,'frame').partition=true;
 s.buildings.push({id:0,x:64.5,y:62.5,w:9,d:5,kind:'house',complex:true,ceiling:2.8,
  rooms:[{id:0,x0:60,y0:60,x1:65,y1:65,cx:62.5,cy:62.5,area:16,kind:'room'},{id:1,x0:65,y0:60,x1:69,y1:65,cx:67,cy:62.5,area:12,kind:'room'}],
  doors:[{axis:'v',x:60,y:62.5,w:1.2,rooms:[-1,0],exterior:true}],windows:[{axis:'h',x:62.5,y:60,room:0}]});
 s.rebuildSpatial();
 const keep=[];
 for(const [team,x,y,face] of men){const u=s.units.find(v=>v.team===team&&v.alive&&!keep.includes(v)&&!v.vehicle);keep.push(u);
  Object.assign(u,{x,y,path:[],slot:null,goal:null,posture:'crouch',suppression:0,angle:face??0,manual:true});}
 for(const u of s.units)if(!keep.includes(u)){u.alive=false;u.editorRemoved=true;}
 for(const v of s.vehicles||[])v.editorRemoved=true;
 s.issueGrenades();
 return{s,men:keep};
}
/* A man's knowledge for one check: what FORCES' record will answer (cqb-know.js); the contract's stub is the drilled man. */
function knowing(A,stressS,fn){
 const a=P.cqbAvail,st=P.cqbStress;
 P.cqbAvail=function(){return A;};P.cqbStress=function(){return stressS;};
 try{return fn();}finally{P.cqbAvail=a;P.cqbStress=st;}
}

test('the gates: no stun device before 1977, none for townspeople, fragmentation only for militias; enough for the job',()=>{
 const {s,men:[u]}=house(11,[[0,58,62.5]]);
 assert.equal(s.deviceGate(u,'FLASH'),true,'a modern soldier may carry a stun device');
 const ky=P.kitYear;
 try{
  P.kitYear=()=>1944;
  assert.equal(s.deviceGate(u,'FLASH'),false,'a stun device in 1944');
  assert(s.deviceOf(u,'FRAG')&&s.deviceOf(u,'FRAG').years[0]<1945,'a 1944 FRAG is of its year: '+s.deviceOf(u,'FRAG').label);
  P.kitYear=()=>1985;
  assert.equal(s.deviceGate(u,'FLASH'),false,'general issue of a stun device before the mid-1990s');
  u.operator=true;assert.equal(s.deviceGate(u,'FLASH'),true,'a specialist has one from 1977');u.operator=false;
 }finally{P.kitYear=ky;}
 u.civ=true;for(const k of ['FRAG','HE','FLASH'])assert.equal(s.deviceGate(u,k),false,'a townsman carries a '+k);u.civ=false;
 const fo=s.factionOf;s.factionOf=()=>({key:'militia'});
 assert.equal(s.deviceGate(u,'FRAG'),true);assert.equal(s.deviceGate(u,'HE'),false);assert.equal(s.deviceGate(u,'FLASH'),false);
 s.factionOf=fo;
 s._grenadeContext={mode:'skirmish',cqc:true,trench:false,survival:false};
 u.weapon='RIFLE';const L=s.grenadeIssue(u);
 assert(L.FLASH>=2&&L.HE>=1&&L.FRAG>=2,'a modern rifleman going into buildings: '+JSON.stringify(L));
});

test('a trained thrower will not throw a FRAG with a mate behind a frame partition; an untrained one will, and it comes through',()=>{
 /* (the chassis 7.27) the house as it stood when this was written: the street's graded road bed (S.roadBeds) reaches its
    plot and moves the floor's ground by centimetres, and with it which fragments of ten bursts graze the ground short of
    the mate (9 through, not 10); the partition is what is tested */
 const RB=S.roadBeds,rbWas=RB&&RB.on;if(RB)RB.on=false;
 let built;try{built=house(11,[[0,59.3,61.4],[0,66.4,62.5]]);}finally{if(RB)RB.on=rbWas;}
 const {s,men:[t,mate]}=built;
 const at={x:62.6,y:62.5};
 const tr=knowing(1,0,()=>s.burstSafety(t,'FRAG',at,null));
 const un=knowing(0,0,()=>s.burstSafety(t,'FRAG',at,null));
 assert.equal(tr.ok,false,'trained: '+JSON.stringify(tr));
 assert.equal(un.ok,true,'untrained: '+JSON.stringify(un));
 assert(tr.worst&&tr.worst.id===mate.id,'the mate behind the partition is what stops him');
 /* ...and the physics: fragments through the partition, counted on the mate (he is not hurt by the counting). */
 const hits={on:0,off:0},base=P.applyProjectileHit;
 try{
  for(const mode of ['off','on']){
   DM.materials=mode==='on';
   P.applyProjectileHit=function(u,p){if(u===mate&&p.kind==='fragment'){hits[mode]++;return;}return base.call(this,u,p);};
   for(let i=0;i<10;i++){mate.alive=true;mate.dead=false;s.detonateGrenade({kind:'FRAG',x:at.x,y:at.y,z:.1,owner:t.id,team:0});}
  }
 }finally{DM.materials=true;P.applyProjectileHit=base;}
 assert(hits.on>=10&&hits.on>=4*Math.max(1,hits.off),'fragments through the frame partition, ten bursts: '+JSON.stringify(hits));
});

test('a post from beside the door lands inside nearly always; a lob at the window from 9 m misses far more often',()=>{
 const land=(x,y,face,N)=>{
  const {s,men:[u]}=house(11,[[0,x,y,face]]);
  DM.landed=false;
  let inside=0,how={};
  try{
   for(let i=0;i<N;i++){
    u.grenadeLoad.FRAG=1;u.grenadeAt=0;u.suppression=0;u.x=x;u.y=y;
    const before=s.grenades.length;
    if(!s.throwGrenade(u,{x:62.6,y:62.5},'FRAG'))continue;
    const g=s.grenades[s.grenades.length-1];g.fuseAt=Infinity;how[g._how]=(how[g._how]||0)+1;
    for(let k=0;k<240&&!g.rest;k++)s.stepGrenades(1/30);
    if(inA(g))inside++;
    s.grenades.length=before;
   }
  }finally{DM.landed=true;}
  return{inside,N,how};
 };
 const post=land(59.3,61.4,0,60),lob=land(62.5,51,Math.PI/2,60);
 console.log('  post',JSON.stringify(post),' lob',JSON.stringify(lob));
 assert(post.how.post>=55,'he posts from beside the door: '+JSON.stringify(post.how));
 assert(post.inside/post.N>=.9,'a post lands inside: '+post.inside+'/'+post.N);
 assert(lob.how.lob>=55,'from 9 m he lobs');
 assert(post.N-post.inside<(lob.N-lob.inside)/2,'a lob misses far more often than a post: '+JSON.stringify({post,lob}));
});

test('an expected burst leaves nobody flat under it; the same burst unexpected does',()=>{
 const run=expected=>{
  const {s,men:[t,a,b]}=house(11,[[0,59.3,61.4],[0,59.2,60.4],[0,58.6,59.6]]);
  DM.expected=expected;
  try{
   t.grenadeLoad.HE=1;
   assert(s.throwGrenade(t,{x:62.6,y:62.5},'HE'),'the HE is thrown');
   const g=s.grenades[s.grenades.length-1],how={};
   for(let i=0;i<30*7;i++){s.step(1/30);if(s.grenades.includes(g))for(const u of [a,b]){const r=s.landedReaction(u,g);if(r&&r.how)how[u.id]=r.how;}}
   return[a,b].map(u=>({flat:u.posture==='prone',down:/shellfire/.test(u.intent||''),exp:!!u._lastBurstExpected,burst:u.lastBurstNear!=null,how:how[u.id]||null}));
  }finally{DM.expected=true;}
 };
 const on=run(true),off=run(false);
 console.log('  expected',JSON.stringify(on),' unexpected',JSON.stringify(off));
 /* Flat only by his own choice, for a grenade he saw land where it could reach him; never pinned or "under the
    shellfire" by our own. */
 assert(on.every(m=>m.burst&&m.exp&&!m.down&&(!m.flat||m.how==='drop'||m.how==='cover')),'expected: '+JSON.stringify(on));
 assert(off.some(m=>m.down||m.flat),'unexpected: somebody goes flat: '+JSON.stringify(off));
});

test('a briefed room nobody has seen into gets no lethal device; a hot one does, but not where civilians may be',()=>{
 const {s,men:[t,m2]}=house(11,[[0,59.3,61.4],[0,59.2,60.4]]);
 const b=s.buildings[0],door=b.doors[0],room=b.rooms[0];
 const briefed=s.deviceFor([t,m2],door,room,{b,briefed:true});
 assert(briefed&&briefed.kind!=='HE'&&briefed.kind!=='FRAG','briefed: '+JSON.stringify(briefed&&{kind:briefed.kind,why:briefed.why,p:briefed.p}));
 t.memory={x:62.5,y:62.5,time:s.time,id:null,source:'sight'};
 const hot=s.deviceFor([t,m2],door,room,{b,briefed:true});
 assert(hot&&(hot.kind==='HE'||hot.kind==='FRAG'),'hot, high-intensity: '+JSON.stringify(hot&&{kind:hot.kind,why:hot.why}));
 const civ=s.units.find(u=>!u.alive&&u.editorRemoved);Object.assign(civ,{alive:true,editorRemoved:false,civ:true,x:20,y:20,team:2});
 s._civRulesAt=null;
 const prec=s.deviceFor([t,m2],door,room,{b,briefed:true});
 assert(prec&&prec.kind!=='HE'&&prec.kind!=='FRAG','precision: '+JSON.stringify(prec&&{kind:prec.kind,why:prec.why}));
});

test('a grenade at his feet: the drilled man does something about it; the untrained, terrified man freezes',()=>{
 const run=(A,st)=>knowing(A,st,()=>{
  const {s,men:[u,e]}=house(11,[[0,62,62.5,0],[1,80,80]]);
  s.grenades.push({kind:'FRAG',x:62.8,y:62.5,z:.08,vx:0,vy:0,vz:0,fuseAt:s.time+3.2,owner:e.id,team:1,bounces:0,rest:true,warned:false,born:s.time-1,spin:0});
  const g=s.grenades[s.grenades.length-1];
  let r=null;for(let i=0;i<30*3&&s.grenades.includes(g);i++){s.step(1/30);r=s.landedReaction(u,g)||r;}
  return{how:r&&r.how,aware:r&&r.aware,hurt:!!(u.dead||u.incapacitated||(u.wounds&&u.wounds.length)),dist:+Math.hypot(u.x-62.8,u.y-62.5).toFixed(2)};
 });
 const drilled=run(1,0),frozen=run(0,1);
 console.log('  drilled',JSON.stringify(drilled),' frozen',JSON.stringify(frozen));
 assert(drilled.aware==='see','he saw it');
 assert(['kick','back','cover','away','drop'].includes(drilled.how),'the drilled man: '+JSON.stringify(drilled));
 assert.equal(frozen.how,'freeze','the untrained, terrified man: '+JSON.stringify(frozen));
});

console.log(n+' passed');
