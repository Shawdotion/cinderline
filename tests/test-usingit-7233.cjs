/* Using it 7.233 (the outfit, piece three: outfit.ts, hands.ts, kit-use.ts, ammunition.ts): a man uses his kit by where it
   is on him. Shapes and directions, headless. node tests/test-usingit-7233.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation,OM=S.outfitModel,HM=S.handlingModel,A=HM.api,DP=S.dumpDrillModel,KU=S.kitUseModel;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
 mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none',factions:['coalition','baseline']};
/* one rifleman alone, his skill and training set, nothing of the enemy about */
function man(skill,seed){
 const s=new S(seed||7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);
 const u=s.units.find(v=>v.team===0&&v.alive&&v.weapon==='RIFLE');
 for(const v of s.units)if(v.team!==u.team)v.alive=false;
 const p=s.ensurePerson(u);for(const k in p.skills)p.skills[k]=skill;p.training=skill;p.stress=0;if(p.quirks)p.quirks.length=0;
 u.hold=()=>{u.suppression=0;u.bpm=80;u.bpmWork=0;u.path=[];u.weaponOverrideUntil=1e9;u.seen=[];};u.hold();
 return{s,u};
}
const until=(s,u,cap)=>{let k=0;while(u.hands&&k++<(cap||2400)){u.hold();s.step(1/30);}};
const pouchedN=u=>u.magazines.filter(m=>!m.inPack).length,inPackN=u=>u.magazines.filter(m=>m.inPack).length;

test('His reaches are timed to his own places: the tourniquet on his right strap, the handset on its clip; off, the standard man\'s',()=>{
 const {s,u}=man(.6),T=S.outfitSites(u,s);
 assert(T&&T.sites.tq&&T.sites.handset,'his table');
 assert(T.sites.tq[1]<0&&S.handsSites.tq[1]>0,'his tourniquet on his right strap, the old table\'s on his left');
 const m=A.manOf(s,u);assert.equal(m.sites,T);
 const own=A.motor(m,'grip','tq').T;m.sites=null;const std=A.motor(m,'grip','tq').T;
 assert(own<std,'nearer his firing hand: '+own.toFixed(3)+' s against '+std.toFixed(3));
 OM.hands=false;try{assert.equal(A.manOf(s,u).sites,null);}finally{OM.hands=true;}
 /* the drawn arm is given the same places the battle timed (S.handsPoseAt's sites) */
 assert(s.handsStart(u,'aid',{self:true,tq:true})>0);const pose=S.handsPoseAt(s,u,s.time+.3);
 assert(pose&&pose.sites&&pose.sites.tq[0]==='pelvis','the act carries his own places to the drawing');
});

test('What is on his back panel or in his pack is not his own to reach; his belt and his pack\'s side are',()=>{
 const {s,u}=man(.6);
 assert.equal(S.outfitReach(u,s,'ifak'),'own');assert.equal(S.outfitReach(u,s,'magPouch0'),'own');
 assert.equal(S.outfitReach(u,s,'radio'),'pack','his radio in his pack\'s lid');
 assert.equal(S.outfitReach(u,s,'etool'),'own','a spade on the pack\'s side');
 u.teamKit={pack:false};try{assert.equal(S.outfitReach(u,s,'radio'),'mate','on his back panel, high: a mate gets it');}finally{u.teamKit=undefined;}
});

test('An empty kept in a lull goes into his dump pouch, and the change takes longer; under fire the same man lets it fall',()=>{
 const run=(fire)=>{const {s,u}=man(.6);for(let i=0;i<300;i++){u.hold();s.step(1/30);}
  if(fire)u.shotAtAt=s.time-.3;
  const g0=(s.groundItems||[]).filter(i=>i.kind==='mag').length,kg0=S.outfitKg(u,s);
  u.rounds=0;s.reloadWeapon(u);const h=u.hands,T=h?h.T1-h.T0:0;until(s,u);
  return{T,kept:u.dumped?u.dumped.length:0,ground:(s.groundItems||[]).filter(i=>i.kind==='mag').length-g0,keep:!!(h&&h.keep),dkg:S.outfitKg(u,s)-kg0,u,s};};
 const lull=run(false),fire=run(true);
 assert(lull.keep&&lull.kept===1&&lull.ground===0,'kept: '+JSON.stringify({k:lull.kept,g:lull.ground}));
 assert(!fire.keep&&fire.kept===0&&fire.ground===1,'fell: '+JSON.stringify({k:fire.kept,g:fire.ground}));
 assert(lull.T>fire.T+.3,'the keeping costs his hands time: '+lull.T.toFixed(2)+' s against '+fire.T.toFixed(2));
 /* the rounds fired are off him either way; the man who kept it carries one empty magazine more */
 assert(Math.abs((lull.dkg-fire.dkg)-OM.kg.mag['5.56×45 mm'])<.005,'kept, he carries its empty: '+(lull.dkg-fire.dkg).toFixed(3)+' kg');
});

test('Not by a man too frightened for fine work, nor one who never learnt the drill, nor into a full pouch',()=>{
 {const {s,u}=man(.6);for(let i=0;i<300;i++){u.hold();s.step(1/30);}u.suppression=.8;
  const m=A.manOf(s,u);assert(m.fear>=DP.fear);u.rounds=0;s.reloadWeapon(u);assert(u.hands&&!u.hands.keep,'frightened: it falls');}
 {const {s,u}=man(.1);for(let i=0;i<300;i++){u.hold();s.step(1/30);}u.rounds=0;s.reloadWeapon(u);assert(u.hands&&!u.hands.keep,'untrained: it falls');}
 {const {s,u}=man(.6);for(let i=0;i<300;i++){u.hold();s.step(1/30);}u.dumped=[1,2,3,4,5].map(()=>({rounds:0,size:30,w:u.weaponId}));
  u.rounds=0;s.reloadWeapon(u);assert(u.hands&&!u.hands.keep,'full: it falls');}
});

test('A change reaches into his pouches only: the magazine more than they hold is in his pack until his hands take it out',()=>{
 const {s,u}=man(.6);
 assert.equal(inPackN(u),u.magazines.length-S.pouchesOf(u),'the seventh in his pack');
 for(const m of u.magazines)if(!m.inPack)m.rounds=0;
 u.rounds=0;s.reloadWeapon(u);
 assert(!(u.rounds>0)&&!u.hands,'nothing out of the pack by itself');
 assert(u.magsWanted!=null&&/pack/.test(u.intent),'not out of ammunition: '+u.intent);
});

test('In a lull he tops up his pouches from his pack, an act of his hands with his pack off and on; with an enemy in sight, not',()=>{
 const {s,u}=man(.6);u.magazines.splice(0,2);s.kitSettleMags(u);
 const p0=pouchedN(u),k0=inPackN(u);assert(k0>0&&p0<S.pouchesOf(u));
 u.seen=[1];s.time+=60;S.kitUseLook(s,u);assert(!u.hands,'not with something in sight');u.seen=[];
 S.kitUseLook(s,u);assert(u.hands&&u.hands.act==='topUp','in a lull: '+(u.hands&&u.hands.act));
 const h=u.hands,T=h.T1-h.T0,W=S.doorWayModel.pack;
 assert(T>W[0]+W[1]+1,'the pack off and on, the lid, the magazine: '+T.toFixed(1)+' s');
 let seenDown=false;while(u.hands){u.hold();s.step(1/30);if(u.packOff&&u.packOff.where==='ground')seenDown=true;}
 assert(seenDown,'his pack on the ground while he works at it');
 assert.equal(inPackN(u),k0-1);assert.equal(pouchedN(u),p0+1);assert(S.packOn(u),'on his back again');
});

test('PACKS OFF: a trained leader calls it in the last cover; each man\'s pack on the ground, his load lighter by it; taken up again, as it was',()=>{
 const s=new S(11);s.setAutoplay&&s.setAutoplay(false);for(let i=0;i<30;i++)s.step(1/30);
 let sec=null,L=null;for(const k in s.sectionAI||{}){const l=s.sectionLeader&&s.sectionLeader(k);if(l&&l.team===0&&!l.hands){sec=s.sectionAI[k];L=l;break;}}
 for(const v of s.units)if(v.team!==L.team)v.alive=false;
 const men=s.sectionMembers(sec.key).filter(v=>v.alive);
 for(const v of men){const p=s.ensurePerson(v);p.training=.8;v.hold=()=>{v.suppression=0;v.path=[];v.seen=[];};}
 const kg0=new Map(men.map(v=>[v,S.outfitKg(v,s)]));
 sec.phase='assemble';
 for(let i=0;i<30*20;i++){for(const v of men)v.hold();sec.phase='assemble';s.step(1/30);}
 const down=men.filter(v=>v.packOff&&v.packOff.where==='ground');
 assert(down.length>=2,'packs down: '+down.length+' of '+men.length);
 const v=down[0],t=v.packOff.thing;
 assert(t&&s.things.includes(t)&&t.K&&t.K.name==='Assault pack','a thing on the ground');
 assert(!S.packOn(v)&&kg0.get(v)-S.outfitKg(v,s)>5,'lighter by his pack and what is in it: '+(kg0.get(v)-S.outfitKg(v,s)).toFixed(1)+' kg');
 S.kitUsePackUp(s,v);assert(!s.things.includes(t)&&S.packOn(v),'taken up');
 assert(Math.abs(S.outfitKg(v,s)-kg0.get(v))<.6,'his load as it was, less what he has used');
});

test('At the boxes his kept empties are filled first, and come out of his dump pouch',()=>{
 const {s,u}=man(.6);u.dumped=[{rounds:0,size:30,w:u.weaponId},{rounds:0,size:30,w:u.weaponId}];u.magazines.splice(0,3);
 const n0=u.magazines.length;s.resupplyAt(u,{fixture:'test',rounds:1000,x:u.x,y:u.y});
 assert.equal(u.dumped.length,0,'none left empty');assert(u.magazines.length>=n0+2);
});

test('Switched off: every empty falls, nothing is in a pack, nobody tops up',()=>{
 const was=[DP.on,OM.packMags,KU.on];DP.on=false;OM.packMags=false;KU.on=false;
 try{const {s,u}=man(.6);for(let i=0;i<300;i++){u.hold();s.step(1/30);}u.rounds=0;s.reloadWeapon(u);assert(u.hands&&!u.hands.keep);}
 finally{[DP.on,OM.packMags,KU.on]=was;}
});
console.log(n+' passed');
