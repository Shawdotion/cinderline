/* A mate's hands 7.251 (the outfit, piece four: mate-hands.ts, kit-use.ts, breach.ts, kit.ts): what a man cannot reach on
   himself, a mate gets for him. Shapes and directions, headless. node tests/test-mateshands-7251.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require('../game/'+f);}
const S=CinderSim.Simulation,MH=S.mateHandsModel,KU=S.kitUseModel,HM=S.handlingModel;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
 mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none',factions:['coalition','baseline']};
/* two riflemen of one section, nobody of the enemy about, their skill and training set: a, and his mate b `gap` m behind him */
function pair(skill,gap,role){
 const s=new S(7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);
 const ours=s.units.filter(v=>v.team===0&&v.alive&&!v.vehicle&&v.weapon==='RIFLE');
 const a=ours.find(v=>s.units.some(w=>w!==v&&w.team===0&&w.alive&&!w.vehicle&&w.squad===v.squad)),b=s.units.find(v=>v!==a&&v.team===0&&v.alive&&!v.vehicle&&!v.mech&&v.squad===a.squad);
 for(const v of s.units)if(v.team!==a.team)v.alive=false;
 for(const v of s.units)if(v.team===a.team&&v!==a&&v!==b){v.x=a.x+30;v.y=a.y+30;}
 if(role)a.weapon=role;
 for(const u of [a,b]){const p=s.ensurePerson(u);for(const k in p.skills)p.skills[k]=skill;p.training=skill;p.stress=0;if(p.quirks)p.quirks.length=0;}
 a.angle=0;b.angle=0;b.x=a.x-(gap==null?.9:gap);b.y=a.y+.15;
 /* held still where they were put, facing the same way (a test bed: nothing else moves them) unless free is asked for b */
 const ax=a.x,ay=a.y,bx=b.x,by=b.y;let pinB=true;
 const hold=()=>{for(const u of [a,b]){u.suppression=0;u.bpm=80;u.bpmWork=0;u.weaponOverrideUntil=1e9;u.seen=[];u._lastSeenAt=-1e9;u.shotAtAt=-1e9;u.nearMissAt=-1e9;if(!u.hands){u.posture='stand';u.stanceOrder='stand';}}
  if(!a.hands){a.x=ax;a.y=ay;a.angle=0;a.facing=0;a.path=[];}if(pinB&&!b.hands&&!b.errand){b.x=bx;b.y=by;b.angle=0;b.facing=0;b.path=[];}};
 hold.free=()=>{pinB=false;};
 hold();return{s,a,b,hold};
}
const until=(s,us,hold,cap)=>{let k=0;while(us.some(u=>u.hands)&&k++<(cap||2400)){hold();s.step(1/30);}};
const inPackN=u=>u.magazines.filter(m=>m&&m.inPack).length,pouchedN=u=>u.magazines.filter(m=>m&&!m.inPack).length;
/* his pouches one short, the magazine in his pack */
function oneShort(s,a){for(const m of a.magazines)if(!m.inPack){a.magazines.splice(a.magazines.indexOf(m),1);break;}s.kitSettleMags(a);}

test('A mate\'s reach into another man\'s pack is timed to where it is on that man: farther behind him, longer',()=>{
 const {s,a,b}=pair(.6,.9),A=HM.api;
 const near=S.mateHandsPlaceIn(s,b,a,'pack','charge'),m=A.manOf(s,b);
 assert(near&&near.P[0]>0&&near.d<MH.reach,'his pack within the mate\'s reach: '+(near&&near.d.toFixed(2))+' m');
 assert(near.P[2]>1.2&&near.P[2]<1.8,'at the height of the man\'s shoulders in the mate\'s frame: '+near.P[2].toFixed(2));
 const t0=A.motorTo(m,'side',near.P).T;b.x-=.4;
 const far=S.mateHandsPlaceIn(s,b,a,'pack','charge'),t1=A.motorTo(m,'side',far.P).T;
 assert(far.d>near.d+.35&&t1>t0,'0.4 m farther back: '+t0.toFixed(3)+' s then '+t1.toFixed(3)+' s');
 /* the plans: the mate's hand-overs, and the man's takes waiting on them */
 const pp=S.mateHandsPair(s,b,a,{what:'mags',box:'pack',n:2,own:5,rounds:30});
 assert(pp&&pp.varg.ends.length===2&&pp.varg.ends[1]>pp.varg.ends[0],'two hand-overs: '+JSON.stringify(pp&&pp.varg.ends.map(x=>+x.toFixed(2))));
 const vs=s.handsPlan(a,'mateTake',pp.varg);let c=0;const takes=[];for(const st of vs){c+=st.T;if(st.ph==='take')takes.push(c);}
 assert(Math.abs(takes[0]-pp.varg.ends[0])<.02,'his hand closes on the first as the mate\'s gets to his side: '+takes[0].toFixed(3)+' / '+pp.varg.ends[0].toFixed(3));
});

test('Topping up with his pack on: a mate free beside him gets the magazine out; his pack stays on, he never kneels, and it is quicker',()=>{
 const {s,a,b,hold}=pair(.6,.9);for(let i=0;i<300;i++){hold();s.step(1/30);}
 oneShort(s,a);const k0=inPackN(a),p0=pouchedN(a);assert(k0>=1,'a magazine in his pack');
 const arg={n:1,off:true,on:true,own:p0,rounds:30},Tself=s.handsPlanT(a,'topUp',arg);
 S.kitUseLook(s,a);
 assert(b.hands&&b.hands.act==='mateGet'&&a.hands&&a.hands.act==='mateTake','the pair: '+(b.hands&&b.hands.act)+' / '+(a.hands&&a.hands.act));
 const T=Math.max(b.hands.T1,a.hands.T1)-s.time;
 assert(T<Tself,'the pair '+T.toFixed(2)+' s against his own '+Tself.toFixed(2)+' s');
 let knelt=false,off=false,k=0;while((a.hands||b.hands)&&k++<900){hold();s.step(1/30);const st=a.hands&&a.hands.steps[a.hands.i];if(st&&st.stoop>0)knelt=true;if(!S.packOn(a))off=true;}
 assert(!knelt&&!off,'standing, his pack on his back throughout');
 assert.equal(inPackN(a),k0-1);assert.equal(pouchedN(a),p0+1);
 assert(MH.stats.topUps>=1&&MH.stats.mags>=1);
});

test('Who does it comes from their states: a mate who sees the enemy, is frightened, never learnt the drill or is busy does not; the man does it himself',()=>{
 const cases={seen:(s,b)=>{b.seen=[999];},fear:(s,b)=>{b.suppression=.9;},untrained:(s,b)=>{s.ensurePerson(b).training=.05;},busy:(s,b)=>{b.treating=12345;}};
 for(const k in cases){
  const {s,a,b,hold}=pair(.6,.9);for(let i=0;i<300;i++){hold();s.step(1/30);}
  oneShort(s,a);cases[k](s,b);
  const g=S.mateHandsMate(s,a,0);assert(g!==b,k+': not this mate');
  S.kitUseLook(s,a);
  assert(!b.hands||b.hands.act!=='mateGet',k+': the mate stays at what he is at');
  assert(a.hands&&a.hands.act==='topUp',k+': his own top-up, his pack off: '+(a.hands&&a.hands.act));
  b.treating=null;
 }
});

test('A mate a few steps off comes over first, and the act starts when he is there',()=>{
 const {s,a,b,hold}=pair(.6,3);for(let i=0;i<200;i++){hold();s.step(1/30);}hold.free();
 oneShort(s,a);
 /* nobody under the player's hand comes over: his men walk only where they are told */
 S.kitUseLook(s,a);assert(!S.mateHandsPending(s,a)&&a.hands&&a.hands.act==='topUp','the player\'s mate stays; his own top-up');
 s.handsAbort(a);
 /* the mate under the battle's own commanders (a test bed: the rest of the section stays the player's) */
 const ai=s.aiControls;s.aiControls=function(u){return u===b||ai.call(this,u);};
 S.kitUseLook(s,a);
 assert(S.mateHandsPending(s,a)&&b.errand&&/^Coming to get/.test(b.errand.why),'he is on his way: '+(b.errand&&b.errand.why));
 let k=0;while(!b.hands&&k++<300){hold();s.step(1/30);}
 assert(b.hands&&b.hands.act==='mateGet','started on arrival after '+(k/30).toFixed(1)+' s, '+Math.hypot(b.x-a.x,b.y-a.y).toFixed(2)+' m from him');
 assert(!b.errand,'his errand over');
});

test('Cut short: the mate shot mid-act, the man\'s act ends too and the magazine out of the pack falls between them',()=>{
 const {s,a,b,hold}=pair(.6,.9);for(let i=0;i<300;i++){hold();s.step(1/30);}
 oneShort(s,a);const n0=a.magazines.length,g0=(s.groundItems||[]).filter(i=>i.kind==='mag').length;
 S.kitUseLook(s,a);assert(b.hands&&b.hands.act==='mateGet');
 /* to just after his hand closes on it in the pack */
 let k=0;while(b.hands&&b.hands.steps[b.hands.i].ph!=='give'&&k++<600){hold();s.step(1/30);}
 b.alive=false;hold();s.step(1/30);
 assert(!a.hands||a.hands.act!=='mateTake','his act is over');
 assert.equal(a.magazines.length,n0-1);
 assert.equal((s.groundItems||[]).filter(i=>i.kind==='mag').length,g0+1,'on the ground');
});

test('A door\'s charge comes out of where it rides before it goes on: a mate in the stack, or his own pack off; none without either',()=>{
 /* his pack on, a mate behind him: the mate's hands */
 {const {s,a,b,hold}=pair(.7,.9);a.breach={skill:.7,charge:true};a.charges=2;
  assert.equal(s.chargeOut(a,[a,b]),'busy');assert(b.hands&&b.hands.act==='mateGet'&&a.hands.act==='mateTake');
  until(s,[a,b],hold);assert.equal(s.chargeOut(a,[a,b]),'held');assert.equal(a.charges,1);assert.equal(s.chargeCount(a),2);
  assert(s.chargeUsed(a)&&!s.chargeHeld(a)&&s.chargeCount(a)===1,'on the door, out of his hand');}
 /* alone, his pack on: his own hands, the pack off and on again */
 {const {s,a,b,hold}=pair(.7,.9);b.alive=false;a.breach={skill:.7,charge:true};a.charges=2;
  assert.equal(s.chargeOut(a,[a]),'busy');assert.equal(a.hands.act,'chargeOut');
  let off=false,k=0;while(a.hands&&k++<900){hold();s.step(1/30);if(!S.packOn(a))off=true;}
  assert(off&&S.packOn(a),'his pack off and on again');assert.equal(s.chargeOut(a,[a]),'held');}
 /* no pack: his charges on his back panel, high: a mate's, and alone none */
 {const {s,a,b,hold}=pair(.7,.9);b.alive=false;a.breach={skill:.7,charge:true};a.charges=2;a.teamKit={pack:false};
  assert.equal(S.outfitReach(a,s,'pack','charge'),'mate');
  assert.equal(s.chargeOut(a,[a]),'busy');assert(!a.hands,'he cannot get at it');
  let r='busy',k=0;while(r==='busy'&&k++<600){hold();s.step(1/30);r=s.chargeOut(a,[a]);}
  assert.equal(r,'none','after '+(k/30).toFixed(1)+' s waiting for a mate');}
});

test('A medic\'s wound packing comes out of his bag: his pack off beside the casualty, or off his back panel; with his bag left behind, his own aid kit',()=>{
 const {s,a,b,hold}=pair(.6,.9,'MEDIC');a.medical=6;
 assert.equal(S.outfitReach(a,s,'aidBag','ifak'),'pack','on his pack\'s face');
 const T=s.bagCareStart(a,{self:false,tq:false,patient:b.id});
 assert(T>0&&a.hands.act==='bag'&&a.hands.arg.how==='off','his pack off: '+(a.hands&&a.hands.arg.how));
 until(s,[a],hold);
 assert(S.packAway(a),'his pack down beside him');assert(S.medicBagWith(s,a),'his bag with him');
 assert(s.bagCareStart(a,{self:false,tq:false,patient:b.id})>0&&a.hands.arg.how==='lying','the next from the pack lying there');until(s,[a],hold);
 a.x+=6;assert(!S.medicBagWith(s,a),'6 m from it: not with him');
 /* no pack issued: on his back panel, low, his own */
 {const q=pair(.6,.9,'MEDIC');q.a.medical=6;q.a.teamKit={pack:false};
  assert.equal(S.outfitReach(q.a,q.s,'aidBag','ifak'),'own');
  assert(q.s.bagCareStart(q.a,{self:false,tq:false,patient:q.b.id})>0&&q.a.hands.arg.how==='own');}
});

test('Off: his own top-up with his pack off, a charge on the door as it comes, the medic\'s own aid kit',()=>{
 MH.on=false;
 try{
  const {s,a,b,hold}=pair(.6,.9);for(let i=0;i<300;i++){hold();s.step(1/30);}
  oneShort(s,a);S.kitUseLook(s,a);assert(a.hands&&a.hands.act==='topUp'&&!b.hands);
  s.handsAbort(a);a.breach={skill:.7,charge:true};a.charges=2;assert.equal(s.chargeOut(a,[a,b]),'held');
  assert(s.chargeUsed(a)&&a.charges===1);
  a.weapon='MEDIC';assert.equal(s.bagCareStart(a,{patient:b.id}),0);
 }finally{MH.on=true;}
});

console.log(n+' passed');
