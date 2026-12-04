/* Kit 6.7.3 — the battle's side (kit.js, hands.js's new acts): the checks. Shapes and directions, not golden numbers.

   Everything a man carries has a site on him; a grenade leaves his hand only once it is out and armed; a casualty's
   magazines and a mate's come across one at a time, the elite quicker; a weapon off the ground is his after the lift,
   a strange one slower to check; a dead man's rifle lands beside him; an engineer's spade is his once it is off his
   pack; the first-aid kit comes out before the care; off, every one of these is 6.7.2's instant.
   node tests/test-kit-673.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation,KM=S.kitModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
 mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
/* men of one side alone, their skill set */
function scene(skill,weapon){
 const s=new S(7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);
 const u=s.units.find(v=>v.team===0&&v.alive&&v.weapon===(weapon||'RIFLE')&&v.sidearm);
 for(const v of s.units)if(v.team!==u.team)v.alive=false;
 const set=(v,k)=>{const p=s.ensurePerson(v);for(const q in p.skills)p.skills[q]=k;p.training=k;p.stress=0;if(p.quirks)p.quirks.length=0;
  v.hold=()=>{v.suppression=0;v.seen=[];v.path=[];v.weaponOverrideUntil=1e9;};v.hold();};
 set(u,skill);
 const mate=s.units.find(v=>v!==u&&v.team===u.team&&v.alive&&v.weapon==='RIFLE');set(mate,skill);
 return{s,u,mate,set};
}
const step=(s,men,sec)=>{for(let i=0;i<Math.round(sec*30);i++){for(const m of men)m.hold();s.step(1/30);}};
const until=(s,men,u)=>{let k=0;while(u.hands&&k++<3000){for(const m of men)m.hold();s.step(1/30);}};
const sites=S.handsSites;

test('Everything a rifleman carries is at a site on him, with no NaN: six pouches, grenades, knife, kit, canteen',()=>{
 const {u}=scene(.5);
 const K=S.kitOf(u);
 for(const it of K){assert(it.site==='handR'||it.site==='handL'||sites[it.site],'site '+it.site);for(const q of ['n','size','slot'])assert(Number.isFinite(it[q]),it.kind+' '+q);}
 assert.equal(K.filter(x=>x.kind==='mag'&&/^magPouch/.test(x.site)).length,6);
 for(const k of ['long','pistol','grenade','knife','ifak','tourniquet','canteen'])assert(K.some(x=>x.kind===k),k);
 assert.equal(K.find(x=>x.kind==='long').state,'hand');
 assert.equal(u.kit,undefined,'reading writes nothing');
});

test('A grenade is out and armed before it is thrown: none in the air until the act ends; the elite is quicker',()=>{
 const T=k=>{const {s,u,mate}=scene(k);s.initGrenades(u);u.posture='stand';const at={x:u.x+14,y:u.y};
  assert(s.throwGrenade(u,at,'FRAG'));const h=u.hands;assert(h&&h.act==='grenade');
  assert(s.grenadeInHand(u),'in his hand: what the stack and the trench rush wait on');
  assert.deepEqual(h.steps.map(x=>x.ph).slice(-4),['reach','out','pin','cock']);
  const n0=(s.grenades||[]).length,T1=h.T1;let early=false;
  while(u.hands){u.hold();mate.hold();s.step(1/30);if(s.time<T1-.04&&(s.grenades||[]).length>n0)early=true;}
  assert(!early,'nothing thrown before the act ends');assert.equal((s.grenades||[]).length,n0+1,'thrown at its end');
  assert(!s.grenadeInHand(u),'out of his hand once thrown');
  return T1-h.T0;};
 const e=T(.95),r=T(.1);assert(e<r,'elite '+e.toFixed(2)+' < untrained '+r.toFixed(2));
});

test('A casualty is stripped knelt, one magazine at a time; the elite is quicker; off, all at once',()=>{
 const T=k=>{const {s,u,mate}=scene(k);
  mate.x=u.x+.8;mate.y=u.y;s.incapacitate(mate,true,'test');
  const have=u.magazines.length,there=mate.magazines.filter(m=>m.rounds>0).length;assert(there>=3);
  assert(s.kitStripStart(u,mate)>0);const h=u.hands;assert.equal(h.act,'strip');
  u.ammoState='RED';u.ammoSeekAt=0;assert.equal(s.seekAmmunition(u),false,'mid-strip, no walk to the boxes');assert(!u.path.length);
  const counts=new Set();while(u.hands){u.hold();s.step(1/30);counts.add(u.magazines.length);}
  assert.equal(u.magazines.length,have+there);assert(counts.size>=there,'they came one by one');
  assert(h.steps.some(x=>x.stoop===1),'knelt');
  return h.T1-h.T0;};
 const e=T(.95),r=T(.1);assert(e<r,'elite '+e.toFixed(1)+' s < untrained '+r.toFixed(1)+' s');
 KM.on=false;try{const {s,u,mate}=scene(.5);mate.x=u.x+.8;s.incapacitate(mate,true,'test');const have=u.magazines.length;
  assert(s.stripCasualty(u,mate)>0&&u.magazines.length>have&&!u.hands,'off: at once, no act');}finally{KM.on=true;}
});

test('Magazines handed across: the giver loses them and the taker gains them one at a time, both busy',()=>{
 const {s,u,mate}=scene(.5);mate.x=u.x+1;mate.y=u.y;
 const g0=mate.magazines.length,t0=u.magazines.length;
 assert(s.kitPassStart(mate,u,2)>0);assert.equal(mate.hands.act,'pass');assert.equal(u.hands.act,'pass');
 let mid=false;while(mate.hands||u.hands){u.hold();mate.hold();s.step(1/30);if(u.magazines.length===t0+1)mid=true;}
 assert.equal(mate.magazines.length,g0-2);assert.equal(u.magazines.length,t0+2);assert(mid);
});

test('A dead man\'s rifle lands beside him; a man whose own is broken puts it down and takes it up (a strange one slower to check); a dry man with the same rifle takes its magazine',()=>{
 const P=(foreign)=>{const {s,u,mate}=scene(.5);
  mate.x=u.x+.9;mate.y=u.y;mate.rounds=17;s.incapacitate(mate,true,'test');
  const it=S.groundItemsOf(s).find(x=>x.kind==='long'&&x.from===mate.id);assert(it&&it.n===17,'his gun on the ground, with its rounds');
  it.x=u.x+.8;it.y=u.y;if(foreign)it.weaponId=Object.keys(S.weaponProfiles).find(k=>{const w=S.weaponProfiles[k];return w.caliber&&w.caliber!==S.weaponProfiles[u.weaponId].caliber&&w.magazine===30&&!w.pistol&&!w.natures;});
  u.rounds=0;u.magazines=[];u.sidearm=false;u.primaryBroken=true;
  assert(s.kitSeekGun(u,'broken'));const h=u.hands;assert.equal(h.act,'pickup');
  const chk=h.steps.find(x=>x.ph==='check').T;
  until(s,[u],u);
  assert.equal(u.weaponId,it.weaponId);assert.equal(u.rounds,17);assert(!S.groundItemsOf(s).includes(it));
  assert(S.groundItemsOf(s).some(x=>x.from===u.id&&x.state==='broken'),'his broken one on the ground');assert.equal(u.primaryBroken,false);
  return chk;};
 const own=P(false),strange=P(true);assert(strange>own,'strange '+strange.toFixed(2)+' > own '+own.toFixed(2));
 const {s,u,mate}=scene(.5);mate.x=u.x+.9;mate.y=u.y;mate.rounds=17;s.incapacitate(mate,true,'test');
 const it=S.groundItemsOf(s).find(x=>x.kind==='long');it.x=u.x+.8;it.y=u.y;u.rounds=0;u.magazines=[];u.sidearm=false;const w0=u.weaponId;
 assert(s.kitSeekGun(u,'dry'));assert.equal(u.hands.act,'mags');until(s,[u],u);
 assert.equal(u.weaponId,w0);assert.equal(u.magazines.reduce((a,m)=>a+m.rounds,0),17);assert.equal(it.n,0);
});

test('An engineer swings his spade only once it is off his pack and open',()=>{
 const {s,u}=scene(.5,'ENGINEER');s.kitInit(u);
 assert.notEqual(s.meleeWeapon(u),S.meleeArms.spade,'on his pack');
 assert(s.handsStart(u,'spade')>0);until(s,[u],u);
 assert.equal(s.meleeWeapon(u),S.meleeArms.spade);
 assert(S.kitOf(u).some(x=>x.kind==='spade'&&x.site==='handR'));
 u.kit.blowAt=-99;assert(s.handsStart(u,'stow',{what:'spade'})>0);until(s,[u],u);
 assert.equal(u.kit.hand,null);assert.equal(S.handsHeld(u).long,'hand','his rifle back in his hands');
});

test('The first-aid kit is out before the care starts; the pose says what is in his hand and how far he stoops',()=>{
 const {s,u,mate}=scene(.5);mate.x=u.x+1;mate.y=u.y;
 const w=s.addWound?(s.addWound(mate,'legs',.9,'test'),true):false;
 if(w){mate.vitals.bleed=Math.max(mate.vitals.bleed,.003);u.careAt=0;u.hold();s.casualtyCare(u);}
 if(!(u.hands&&u.hands.act==='aid')){u.treating=mate.id;u.treatUntil=s.time+10;s.handsStart(u,'aid',{self:false,tq:true,patient:mate.id});}
 const h=u.hands;assert.equal(h.act,'aid');
 let sawItem=false,maxStoop=0;
 while(u.hands){u.hold();s.step(1/30);const p=S.handsPoseAt(s,u,s.time);if(p){assert(Number.isFinite(p.stoop));if(p.item)sawItem=true;maxStoop=Math.max(maxStoop,p.stoop);}}
 assert(sawItem&&maxStoop>.9,'the kit in his hand, knelt by his mate');
 if(w)assert(u.treatUntil>h.T1,'the care runs on after the act');
});

test('Hands on nothing: no magazine into a rifle on the ground, no rifle up mid-care, the screening smoke before the carry',()=>{
 {const {s,u}=scene(.5);s.kitInit(u).longDown=-1;u.rounds=0;s.reloadWeapon(u);
  assert(!u.hands&&u.rounds===0,'no reload into the rifle on the ground');}
 {const {s,u,mate}=scene(.5);assert(!u.kit,'most men have no kit record');
  u.treating=mate.id;u.treatUntil=s.time+5;u._handsHeld={long:'hang',pistol:'holster'};(s._handsAway||(s._handsAway=[])).push(u);
  let up=false;for(let i=0;i<60;i++){u.hold();u.treating=mate.id;s.step(1/30);if(u.hands)up=true;}   // held at it: his mate has no wound to end it
  assert(!up,'his rifle stays hanging while he treats');}
 {const {s,u,mate}=scene(.5);mate.x=u.x+1;mate.y=u.y;s.incapacitate(mate,false,'test');
  const threat={x:u.x+60,y:u.y,time:s.time,source:'sight'};u.memory=threat;
  const P=S.prototype,uo=P.underObservation,sa=P.smokeAlready;P.underObservation=()=>true;P.smokeAlready=()=>false;
  try{s.initGrenades(u);u.grenadeLoad.SMOKE=1;u.smokeCharges=1;u.grenadeAt=0;
   const sp=s.screenPoint(mate,threat,mate);u.facing=u.angle=Math.atan2(sp.y-u.y,sp.x-u.x);u.posture='stand';
   assert.equal(s.beginDrag(u,mate),false,'not taken hold of yet');assert(s.grenadeInHand(u),'the smoke first');
   until(s,[u],u);assert.equal(u.grenadeLoad.SMOKE,0,'the smoke thrown');}finally{P.underObservation=uo;P.smokeAlready=sa;}}
});

console.log(n+' checks passed');
