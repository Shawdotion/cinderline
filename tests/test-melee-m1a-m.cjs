/* Melee M1a, part M (melee.md §4.17, §4.18, §4.21; MELEE-M1A-REVISED.md items 5-6). Few checks, seconds:
   - going quiet: a man who has not learnt what a shot brings shoots the lone walker; once he has (the noise lesson) and
     has seen the street fill, he takes it by hand; three abreast, or a runner, and he shoots;
   - a fight read back: the duel yard's soldier and walker, every exchange a plain sentence from the event's fields, and
     a clause whose field is missing left out;
   - a blow is a battle sound: heard by the level function a few metres off at night, where a shot carries across town.
   That the tree is 6.3.4 to the bit with the melee switches off is proofall's (SWITCHES_OFF=@melee).
   node tests/test-melee-m1a-m.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
const order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);

/* A night with nothing about but what the check puts there (the siege's herds off for it), on the ground as this was
   written (the chassis 7.27's graded road beds, S.roadBeds, move the street's ground under the walkers and the man) */
function night(seed){
 const herd=S.siegeHerdModel&&S.siegeHerdModel.on;if(S.siegeHerdModel)S.siegeHerdModel.on=false;
 const RB=S.roadBeds,rbWas=RB&&RB.on;if(RB)RB.on=false;
 S.settings={mode:'survival',mapSize:180,environment:'winter',timeOfDay:'night',survivors:6,waves:10};
 const s=new S(seed);s.setAutoplay(true);s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 s.step(1/30);
 if(S.siegeHerdModel)S.siegeHerdModel.on=herd;
 if(RB)RB.on=rbWas;
 return s;
}
/* One coming at him: hunting, his place its target (it is on its way after a few steps). */
function coming(s,u,kind,at){
 const z=s.spawnInfected(at,kind,'HUNT');
 z.zs.target={x:u.x,y:u.y};z.zs.mode='HUNT';z.zs.lastSeen=s.time;
 return z;
}
/* The men held still and their rifles quiet while the check sets the street up; then steps. */
const settle=(s,k)=>{for(const v of s.units)if(!v.zombie&&v.team===0){v.think=1e9;v.cooldown=1e9;v.path=[];}for(let i=0;i<k;i++)s.step(1/60);};

test('Going quiet: the shot until he has learnt what it brings; then the blade for a lone walker, the rifle for three abreast or a runner',()=>{
 for(const seed of [3,5]){
  const s=night(seed),u=s.units.find(v=>v.team===0&&v.alive&&!v.zombie);
  /* an officer on an ordinary night, as the beliefs have him (police priors: theta 0.2 for the noise) */
  u.duelPolice=true;u.lessonKind='police';
  /* 21 m off on the side with room (seed 5's man stands at the map's east edge: placed past it, the walker was put on
     top of him and had him by the collar before he weighed anything) */
  const w=coming(s,u,'walker',{x:u.x+21<s.map.w-2?u.x+21:u.x-21,y:u.y});settle(s,90);u.seen=[w.id];
  const g0=s.goQuiet(u);
  assert(g0&&g0.first.v===w,'he weighs the walker coming');
  assert.equal(g0.quiet,false,'untaught, with nothing seen, he shoots: '+JSON.stringify({Hf:g0.Hfire,Hq:g0.Hquiet,th:g0.theta}));
  /* he has watched the street fill after his shots (beliefs.js's noiseArrival), and seen twenty of them up the road
     (standing about, out of his reckoning's 60 m) */
  for(let i=0;i<12;i++)s.evidence(u,'noise',S.lessonsModel.evidence.noiseArrival*4,{why:'it came at the noise'});
  const far=[];for(let i=0;i<20;i++)far.push(s.spawnInfected({x:u.x+3*i,y:u.y+75},'walker','IDLE'));
  settle(s,1);u.seen=[w.id,...far.map(z=>z.id)];u._mpic=null;
  const g1=s.goQuiet(u);
  assert(g1.theta>.6,'the lesson is learnt: '+g1.theta);
  assert.equal(g1.quiet,true,'after it, the lone walker by hand: '+JSON.stringify({why:g1.why,Hf:g1.Hfire,Hq:g1.Hquiet}));
  assert(g1.Afire>20*g1.Aquiet,'a shot brings far more than a blow: '+g1.Afire+' against '+g1.Aquiet);
  /* three abreast: the next is on him before the first is down */
  const w2=coming(s,u,'walker',{x:w.x+.5,y:w.y+.9}),w3=coming(s,u,'walker',{x:w.x+.5,y:w.y-.9});settle(s,30);u.seen.push(w2.id,w3.id);
  const g2=s.goQuiet(u);
  assert.equal(g2.quiet,false,'three abreast, he shoots');assert.equal(g2.why,'next');
  /* a runner, alone */
  for(const z of [w,w2,w3]){z.alive=false;z.dead=true;}
  const r=coming(s,u,'runner',{x:u.x+30,y:u.y});settle(s,30);u.seen=[r.id,...far.map(z=>z.id)];
  const g3=s.goQuiet(u);
  assert.equal(g3.quiet,false,'a runner, he shoots');assert.equal(g3.why,'runner');
 }
});

test('A fight read back: the duel yard narrates each exchange from its fields, and leaves out what it does not know',()=>{
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',mapSize:180,environment:'summer',timeOfDay:'day',
  duelYard:{a:{side:'army',weapon:'riflebutt',skill:'trained',body:'average',nerve:'steady'},b:{side:'walker',body:'average'},slow:1}};
 const s=new S(7);s.setAutoplay(true);
 const [a,b]=s.units;
 assert.equal(a.meleeObj,'riflebutt');assert.equal(b.zombie,'walker');
 assert(s.events.some(e=>e.title==='DUEL YARD'),'the yard says who is in it');
 for(let i=0;i<60*60&&!s.result&&s.time<40;i++)s.step(1/60);
 const scs=s.meleeScenes();
 assert(scs.length>=1,'a scene');
 const lines=scs.flatMap(sc=>S.meleeSceneLines(s,sc));
 assert(lines.length>=4,'the fight read back: '+lines.length);
 const me=s.ensurePerson(a).name.split(' ').slice(-1)[0];
 assert(lines.some(l=>l.includes(me+' drives the butt at the walker')),'his butt strokes, by name: '+lines.slice(0,6).join(' | '));
 assert(lines.some(l=>/The walker (bites|grabs) at /.test(l)),'and the walker\'s');
 assert(lines.every(l=>/^\[\d+\.\d\d s\] [A-Z].*\.$/.test(l)),'each a sentence');
 assert(s.events.some(e=>e.title==='CLOSE QUARTERS'),'narrated as it happens');
 /* the narrator invents nothing: no part, no "on the"; a depth in centimetres */
 assert.equal(S.meleeNarrate({kind:'contact',a:a.id,b:b.id,tech:'swing',obj:'fireaxe',out:'landed',mech:'blunt'},s),me+' swings the fire axe at the walker; it lands.');
 assert.equal(S.meleeNarrate({kind:'contact',a:a.id,b:b.id,tech:'thrust',obj:'kitchenknife',out:'landed',mech:'stab',part:'eye',depth:.071},s),
  me+' stabs at the walker with the kitchen knife; the blade goes in at the eye, 7 cm.');
});

test('A blow is a battle sound: a club on a skull carries metres at night, a shot the town',()=>{
 const s=night(3),heard=[];
 S.soundHearers.add('m-test',ev=>{heard.push(ev);});
 try{
  s.meleeSound('blow',50,50,{mech:'blunt',struck:'brain',obj:'batwood'});
  s.meleeSound('blow',60,50,{mech:'stab',struck:'trunk',obj:'kitchenknife'});
 }finally{S.soundHearers.add('m-test',null);}
 assert.equal(heard.length,2,'both reach the hearers');
 const rClub=s.soundReach(heard[0].single),rKnife=s.soundReach(heard[1].single),rShot=s.soundReach(144);
 assert(rClub>2&&rClub<20,'a club at night: '+rClub.toFixed(1)+' m');
 assert(rKnife<rClub,'a knife quieter than a club');
 assert(rShot>50*rClub,'a carbine carries far further: '+rShot.toFixed(0)+' m');
});

for(const [name,f] of tests){f();console.log('PASS '+name);n++;}
console.log(n+' melee M1a (M) checks passed');
