/* Hands 6.4, the review's must-fix five (UPDATE-HANDS-M1A.md "The review"). Few checks, one seed, seconds:
   - a blow lands where its striking point is: a walker that stepped back out of the fire axe's path is missed, one that
     stood is struck where body.js's drawn point meets it;
   - in the duel yard man against man is the contact engine's race, not 6.1's dice;
   - a friend with nothing to strike with hauls the holder off by its collar, a force that loads its hand until it slips;
   - a held arm reaches its mouth only where its pull and his put it: pulled in, out of reach; given up, the hand;
   - a man whose friend is held inside where his round could go checks his fire; one well clear of it, he does not.
   node tests/test-hands-64-review.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
const order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,D=CinderDMath;
/* (Breaking trail 7.82) the duel yard takes its own biome, and on some seeds it is winter: since Snow 7.77 its mat lies under
   the district's 25 cm of snow, and the fighters now wade it (trail.ts), which takes seed 3's bind away. These are the
   fighters' hands on the ground they were written for; the walk in snow is test-trail's. */
if(S.trailModel)S.trailModel.on=false;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);

function lab(seed){
 S.settings={mode:'survival',mapSize:180,environment:'summer'};
 const s=new S(seed);s.setAutoplay(true);s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 for(const u of s.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];u.cooldown=1e9;}
 s.step(1/30);return s;
}
const s=lab(3),men=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie);
function openSpot(){for(let x=20;x<160;x+=3)for(let y=20;y<160;y+=3){let ok=true;for(let dx=-5;dx<=5&&ok;dx++)for(let dy=-5;dy<=5&&ok;dy++)if(s.blocked(x+dx,y+dy,.4))ok=false;if(ok)return{x,y};}throw new Error('no open ground');}
const O=openSpot();
function place(u,x,y,a){u.x=x;u.y=y;u.angle=a||0;u.path=[];u.posture='stand';u._vx=0;u._vy=0;delete u.mbal;u.downUntil=0;if(s.menMoved)s.menMoved(u);}
function park(){men.forEach((u,i)=>place(u,O.x-60+i*.01,O.y-60+i*1.5));}
function zAt(x,y,a){const z=s.zRaise({x,y},'walker','IDLE');z.angle=a||0;z.think=1e9;s.zBody(z);return z;}
const gone=z=>{if(z){s.releaseGrips&&s.releaseGrips(z,'test');z.alive=false;z.dead=true;z.editorRemoved=true;}};
function contacts(f){const ev=[],was=s.meleeEvent;s.meleeEvent=function(e){ev.push(e);if(was)return was.call(this,e);};try{f();}finally{s.meleeEvent=was;}return ev.filter(e=>e.kind==='contact');}

test('A blow lands where its striking point is: stepped back out of its path, missed; stood, struck where the drawn point meets it',()=>{
 const one=move=>{
  park();const u=men[0];place(u,O.x,O.y,0);u.meleeObj='fireaxe';u.cqcSkill=.5;u.suppression=0;
  const z=zAt(O.x+1.05,O.y,Math.PI);
  let plan=null,drawn=null;
  const ev=contacts(()=>{
   const p=s.meleeEngage(u,z,'engage');
   for(let i=0;i<60&&!plan;i++){s.step(1/30);plan=p.plans[u.id]||null;}
   assert(plan,'he swings');
   if(move){z.x+=move;if(z.isRow&&s.zMoved)s.zMoved(z);}
   for(let i=0;i<45;i++){s.step(1/30);if(!drawn&&s.time>=plan.tContact){const r=s.bodyPointAt(u,plan.tContact);drawn=r&&r.p;}}
  });
  gone(z);u.meleeObj=null;
  return{ev:ev.find(e=>e.a===u.id),drawn,plan};
 };
 const stood=one(0),back=one(.9);
 assert(stood.ev&&stood.ev.out!=='miss','stood: struck ('+(stood.ev&&stood.ev.out)+', '+(stood.ev&&stood.ev.part)+')');
 assert(stood.drawn&&Math.hypot(stood.ev.x-stood.drawn[0],stood.ev.y-stood.drawn[1])<.35,'where the drawn axe is: '+
  JSON.stringify({ev:[+stood.ev.x.toFixed(2),+stood.ev.y.toFixed(2)],drawn:stood.drawn&&stood.drawn.map(x=>+x.toFixed(2))}));
 assert(back.ev&&back.ev.out==='miss','stepped back 0.9 m as it came: missed ('+(back.ev&&back.ev.out)+')');
});

test('The duel yard: man against man is the contact engine\'s race, not 6.1\'s dice',()=>{
 S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',mapSize:180,environment:'summer',timeOfDay:'day',
  duelYard:{a:{side:'army',weapon:'fireaxe',skill:'trained',body:'average',nerve:'steady'},b:{side:'civilian',weapon:'batwood',skill:'brawler',body:'big',nerve:'steady'},slow:1}};
 const y=new S(11);y.setAutoplay(true);
 const [a,b]=y.units;a.x=y.map.w/2-.6;b.x=y.map.w/2+.6;a.y=b.y=y.map.h/2-3;a.angle=0;b.angle=Math.PI;
 const ev=[],was=y.meleeEvent;y.meleeEvent=function(e){ev.push(e);if(was)return was.call(this,e);};
 for(let i=0;i<20*30&&!y.result;i++)y.step(1/30);
 const hits=ev.filter(e=>e.kind==='contact'&&!y.entity(e.b).zombie);
 assert(y.events.some(e=>e.title==='DUEL YARD'&&/Man against man/.test(e.text||e.message||JSON.stringify(e))),'the yard says what is not in it yet');
 assert(hits.length>0,'blows between the two men in the contact engine: '+hits.length);
 assert(![a,b].some(u=>/: (hit|parried|countered|knocked down)$/.test(u.intent||'')),'no 6.1 outcome on either man');
 console.log('     yard: '+hits.map(e=>(e.a===a.id?'axe ':'bat ')+e.out+(e.part?' '+e.part:'')+(e.E!=null?' '+e.E+' J':'')).join('; ')+(y.result?' -> '+y.endReason:''));
});

test('A friend with nothing to strike with hauls the holder off by its collar: a force on its hand, until it slips',()=>{
 park();const w=men[1],u=men[2];place(w,O.x,O.y,0);
 const z=zAt(O.x+.65,O.y,Math.PI);z.zb.jaw=true;                 // its jaw broken: only the hold is tested
 s.grip(z,w,'chest',2,'collar');
 place(u,O.x+1.4,O.y,Math.PI);u.meleeObj=null;u.meleeArm='hands';u.rounds=0;u.magazines=[];u.reserveRounds=0;u.sidearm=false;u.noFirearm=true;
 const M=S.meleeModel,hauled0=M.mind?M.mind.stats.hauled:0;
 const rel=[],was=s.meleeEvent;s.meleeEvent=function(e){if(e.kind==='release')rel.push(e);if(was)return was.call(this,e);};
 let haul=false;
 for(let i=0;i<90&&s.gripsOn(w).some(g=>g.holder===z.id);i++){s.meleeMind(u);s.step(1/30);if(s.gripsOn(z).some(g=>g.holder===u.id))haul=true;}
 s.meleeEvent=was;
 assert(haul,'he has it by the collar');
 assert(!s.gripsOn(w).some(g=>g.holder===z.id),'its hand slipped: '+rel.map(e=>e.why).join(','));
 assert(rel.some(e=>e.why==='hauled off'),'hauled off, by force');
 if(M.mind)assert.equal(M.mind.stats.hauled,hauled0,'not by the old roll');
 gone(z);
});

test('A held arm reaches its mouth only where its pull and his put it: pulled in, out of reach; given up, the hand',()=>{
 const one=pull=>{
  park();const u=men[3];place(u,O.x,O.y,0);u.civilian=true;u.cqcSkill=.05;u.suppression=0;u._grArm=null;
  const z=zAt(O.x+.72,O.y,Math.PI);
  const g=s.grip(z,u,'rEl',2,'sleeve');
  /* the bodies kept at arm's length (the gap's own model is not under test): only the arm moves */
  for(let i=0;i<30;i++){u._grNext=1e9;u._grAct=pull?{kind:'pull',on:null,n:0,t0:s.time-1,at:s.time-1,until:Infinity,hands:2}:{kind:'shove',at:s.time-1,t0:s.time-1,until:Infinity};g.d=.72;s.step(1/30);g.d=.72;}
  const a=s.gripArm(u,g),st=u._grArm&&u._grArm.R;
  if(st)a.F=Math.round(st.Fs)+' N in, '+Math.round(st.Fm)+' N back';
  s.releaseGrips(u,'test');gone(z);delete u.civilian;u._grAct=null;
  return a;
 };
 const pulled=one(true),given=one(false);
 assert(pulled.part===null,'pulling it in, out of its mouth\'s reach: '+JSON.stringify(pulled));
 assert(given.part==='hand'||given.part==='forearm','his arms on something else, it has his hand to its mouth: '+JSON.stringify(given));
 assert(pulled.e<given.e,'folded against straight');
});

test('A friend held inside where his round could go: he checks fire and goes to him; well clear of it, he fires',()=>{
 const one=off=>{
  park();const u=men[4],w=men[5];place(u,O.x,O.y,0);
  const z=zAt(O.x+10,O.y,Math.PI);place(w,O.x+10-.2,O.y+off,0);
  s.grip(z,w,off>.9?'lEl':'chest',2,off>.9?'sleeve':'collar');
  u.seen=[z.id];u.cooldown=0;u.think=1e9;u.rounds=Math.max(u.rounds||0,10);u.meleeIntent=null;u.errand=null;u.intent='';
  const c0=S.meleeModel.mind.stats.checkHeld;s.time+=.01;u._zfp=null;s.shoot(u,z);
  const checked=S.meleeModel.mind.stats.checkHeld>c0;
  const went=!!(u.meleeIntent&&u.meleeIntent.kind==='help')||!!(u.errand&&u.errand.victim===w.id);
  s.releaseGrips(w,'test');gone(z);u.meleeIntent=null;u.errand=null;u.path=[];
  return{checked,went};
 };
 const near=one(.45),clear=one(1.2);
 assert(near.checked&&near.went,'his friend half a metre off the mark at 10 m: '+JSON.stringify(near));
 assert(!clear.checked,'his friend 1.2 m off the line: his fire is his own to decide: '+JSON.stringify(clear));
});

const t0=Date.now();
for(const [name,f] of tests){
 try{f();n++;console.log('ok   '+name);}
 catch(e){console.log('FAIL '+name+'\n     '+(e&&e.stack||e).toString().split('\n').slice(0,4).join('\n     '));process.exitCode=1;}
}
console.log(n+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
