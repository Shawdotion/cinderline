/* B's checks for melee M1a (melee.md §4.2, §4.3, §4.9, §15.3 B1; MELEE-M1A-REVISED.md item 1). Few checks, seconds:
   - the body that fights: for the same man a claymore's swing is slower to arrive and slower to recover than a
     katana's, and a katana's than a knife's; a stronger man swings the same object faster; a skilled man's endpoint
     error and telegraph are smaller; a strike in the middle of a heavy swing waits for it to be braked;
   - men's balance: a punch sways him, a bat to the face staggers him a step back, a tackle with his legs wrapped puts
     him down, and he gets up through his legs; a body underfoot trips the stagger into a fall; a push his feet cannot hold drives him, and with
     a wall behind him puts him down, while the same push from both sides holds him up; a fall reaches the comrade in
     front of it;
   - switched off, every entry does nothing.
   The objects here are test inputs (EST, the shapes of the things), not the table: melee-arms.js (C) holds that.
   node tests/test-men-balance.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
const order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);

/* EST shapes: mass (kg), length (m), point of balance from the leading hand (m), moment of inertia about it (kg·m²),
   where it strikes (m), hands. A claymore of about 2.4 kg and 1.37 m; a katana of 1.1 kg; a kitchen knife of 0.2 kg. */
const OBJ={
 claymore:{key:'claymore',phys:{m:2.4,L:1.37,pob:.17,Ig:.32,hit:.85,hands:2,edge:{sharp:.6}}},
 katana:{key:'katana',phys:{m:1.1,L:1.0,pob:.15,Ig:.09,hit:.55,hands:2,edge:{sharp:.9}}},
 knife:{key:'knife',phys:{m:.2,L:.32,pob:.02,Ig:.003,hit:.16,hands:1,edge:{sharp:.8},point:{sharp:.9}}}
};
function lab(seed){
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const s=new S(seed);s.setAutoplay(true);s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 for(const u of s.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];}
 s.step(1/30);return s;
}
const s=lab(3),men=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie);
/* an open place, the men put there between steps (a placement), facing +x */
function openSpot(){for(let x=20;x<160;x+=3)for(let y=20;y<160;y+=3){let ok=true;for(let dx=-4;dx<=4&&ok;dx++)for(let dy=-4;dy<=4&&ok;dy++)if(s.blocked(x+dx,y+dy,.4))ok=false;if(ok)return{x,y};}throw new Error('no open ground');}
const O=openSpot();
/* (Rush 7.132) his grip and his legs read for the ground he is put on now: they are read on his body's 5 Hz tick, so a push
   in the step he is placed was met with the grip of where he stood before, or not, as the test's clock fell */
/* (Flesh and bone) and the solid body he had is let go of (flesh-men.ts fleshForget): placed standing, a man whose body
   was still going over from the check before was pushed as that falling body, and no stagger came of it */
function place(u,x,y){u.x=x;u.y=y;u.angle=0;u.path=[];u.posture='stand';u._vx=0;u._vy=0;delete u.mbal;u.downUntil=0;if(s.fleshForget)s.fleshForget(u);if(s.menMoved)s.menMoved(u);if(s.locoCaps)s.locoCaps(u);}
function park(){men.forEach((u,i)=>place(u,O.x-60+i*.01,O.y-60+i*1.5));}
const run=secs=>{for(let i=0;i<Math.round(secs*30);i++)s.step(1/30);};

test('The body that fights: heavier and further-weighted is slower to arrive and to stop; strength and skill as they should',()=>{
 const u=men[0];park();place(u,O.x,O.y);
 const T={x:O.x+1.3,y:O.y,z:1.5};
 const sw=k=>{delete u._bp;return s.bodyIntent(u,'strike',{obj:OBJ[k],tech:'swing',target:T,skill:.5,fear:0});};
 const c=sw('claymore'),k=sw('katana'),kn=sw('knife');
 for(const p of [c,k,kn])assert(p&&p.T>0&&p.v>0&&p.recover>0,'a plan');
 assert(c.T>k.T&&k.T>kn.T,`to contact: claymore ${c.T.toFixed(3)} > katana ${k.T.toFixed(3)} > knife ${kn.T.toFixed(3)} s`);
 assert(c.recover>k.recover&&k.recover>kn.recover,`to recover: ${c.recover.toFixed(3)} > ${k.recover.toFixed(3)} > ${kn.recover.toFixed(3)} s`);
 assert(c.E>kn.E,'the claymore carries more energy than the knife');
 /* a stronger man (the same man, his strength index raised by 40%): the same object faster */
 const weak=sw('katana');const bo=s.bodyOf;
 s.bodyOf=function(v){const b=bo.call(this,v);return v===u?Object.assign({},b,{strength:Object.assign({},b.strength,{index:b.strength.index*1.4})}):b;};
 const strong=sw('katana');s.bodyOf=bo;
 assert(strong.T<weak.T&&strong.v>weak.v,`strength: ${strong.T.toFixed(3)} s at ${strong.v.toFixed(1)} m/s against ${weak.T.toFixed(3)} at ${weak.v.toFixed(1)}`);
 /* skill buys a tighter endpoint and less to read, never strength */
 const lo=(delete u._bp,s.bodyIntent(u,'strike',{obj:OBJ.katana,tech:'swing',target:T,skill:.1,fear:0}));
 const hi=(delete u._bp,s.bodyIntent(u,'strike',{obj:OBJ.katana,tech:'swing',target:T,skill:.9,fear:0}));
 assert(hi.err<lo.err&&hi.telegraph<lo.telegraph,`skill: error ${hi.err.toFixed(3)} < ${lo.err.toFixed(3)} m, telegraph ${hi.telegraph.toFixed(3)} < ${lo.telegraph.toFixed(3)} s`);
 const scared=(delete u._bp,s.bodyIntent(u,'strike',{obj:OBJ.katana,tech:'swing',target:T,skill:.5,fear:1}));
 const calm=(delete u._bp,s.bodyIntent(u,'strike',{obj:OBJ.katana,tech:'swing',target:T,skill:.5,fear:0}));
 assert(scared.err>calm.err&&scared.lat>calm.lat,'fear spoils fine control first and starts him late');
 /* commitment: a parry asked in the middle of the claymore's stroke waits for it to be braked */
 delete u._bp;const big=s.bodyIntent(u,'strike',{obj:OBJ.claymore,tech:'swing',target:T,skill:.5,fear:0,at:s.time});
 const mid=s.bodyIntent(u,'parry',{line:'high',skill:.5,fear:0,at:big.tContact-.01});
 delete u._bp;const free=s.bodyIntent(u,'parry',{obj:OBJ.claymore,line:'high',skill:.5,fear:0});
 assert(mid.lat>free.lat+.05,`committed: the parry starts ${mid.lat.toFixed(3)} s late against ${free.lat.toFixed(3)}`);
 /* the plan reaches its target moving, as the physics says: the striking point at contact */
 delete u._bp;const p=s.bodyIntent(u,'strike',{obj:OBJ.katana,tech:'swing',target:T,skill:.5,fear:0});
 const at=s.bodyPointAt(u,p.tContact),sp=Math.sqrt(at.v[0]**2+at.v[1]**2+at.v[2]**2);
 assert(Math.abs(sp-p.v)/p.v<.08,`speed at contact ${sp.toFixed(2)} against the plan's ${p.v.toFixed(2)} m/s`);
 delete u._bp;
 console.log(`   claymore ${(c.T*1000|0)} ms / ${c.v.toFixed(1)} m/s / ${c.E|0} J, back in ${(c.recover*1000|0)} ms;`+
  ` katana ${(k.T*1000|0)} / ${k.v.toFixed(1)} / ${k.E|0}, ${(k.recover*1000|0)}; knife ${(kn.T*1000|0)} / ${kn.v.toFixed(1)} / ${kn.E|0}, ${(kn.recover*1000|0)}`);
});

test('Balance: a punch sways, a bat to the face staggers, a tackle round the legs puts him down, he gets up on his legs',()=>{
 const u=men[1];park();place(u,O.x,O.y);
 s.bodyImpulse(u,'chest',{x:10,y:0,z:0});run(1/30);
 assert.equal(u.mbal.mode,'sway','a punch to the chest');
 run(1);place(u,O.x,O.y);
 s.bodyImpulse(u,'head',{x:-19,y:0,z:0});run(1/30);
 assert.equal(u.mbal.mode,'stagger','a bat to the face, from in front');
 const x0=u.x;run(.8);
 assert(u.x<x0-.05&&u.mbal.mode!=='stagger','he stepped back with it ('+(x0-u.x).toFixed(2)+' m) and caught himself');
 /* a tackle: 300 N·s at his hips with his legs wrapped (a grip on them: grapple.js's record) */
 const tackled=()=>{
  place(u,O.x,O.y);
  const go=s.gripsOn;s.gripsOn=v=>v===u?[{holder:-1,held:u.id,part:'lKn',by:'hands'}]:go.call(s,v);
  s.manImpulse(u,{x:300,y:0},s.time,'tackle');run(1/30);s.gripsOn=go;
  assert.equal(u.mbal.mode,'falling','his legs held: no step to take');
  /* (Flesh and bone) the fall is his body's: a step on he is still going over, not lying, and he lies (his body under a
     third of his stature) when his body has come down, within about a second */
  const solid=S.fleshModel&&S.fleshModel.on;
  if(solid)assert(u.posture!=='prone'&&u._ph>.6,'still going over a step later ('+u.posture+', body height '+(+u._ph).toFixed(2)+')');
  else assert.equal(u.posture,'prone');
  const t0=s.time;let up=null,low=solid?null:0;
  for(let i=0;i<30*12&&up==null;i++){s.step(1/30);if(low==null&&u._ph<.34)low=s.time-t0;if(u.mbal.mode==='steady'&&u._ph>=.78)up=s.time-t0;}
  assert(low!=null&&low<1.5,'lying '+(low==null?'never':low.toFixed(2)+' s')+' after the tackle');
  return up;
 };
 /* (From life 7.336) With nothing pressing him a man takes his own time over getting up (locomotion.js post.ease: from
    lying to the knee 2.6 s, up off it 1.3 s), and nobody is near this one. The quickest his body does it is what the
    first bound is for, so that is measured with the ease off; then his own time: longer, and up all the same. */
 const E=S.locomotionModel&&S.locomotionModel.post&&S.locomotionModel.post.ease,was=E&&E.on;
 if(E)E.on=false;
 let up;try{up=tackled();}finally{if(E)E.on=was;}
 /* (Flesh and bone) with his solid body the whole of it is his body's: 5.4 s at a 30th of a second, 5.8 at a 60th
    (2026-12-17: 1.4 s going over and sliding to rest on the snow, 0.6 s to orient, 2.8 s up through his hands, his foot
    and his legs, 0.5 s straightening). A fit man's quickest is nearer 3 to 4 s: the movement's phases each begin and end
    at rest, where a man's run into one another. That is open (notes/updates/UPDATE-FLESHBONE-7387.md); what is checked
    here is that he lies first and is up on his own legs */
 const solid=S.fleshModel&&S.fleshModel.on;
 assert(up!=null&&up>1.4&&up<(solid?8:4.5),'down and up again on his own legs in '+(up&&up.toFixed(2))+' s');
 if(E&&was!==false){
  run(1);const own=tackled();
  /* unhurried, by his solid body: 6.9 s at a 30th, 6.7 at a 60th (2026-12-17) */
  assert(own!=null&&own>up&&own<(solid?12:8),'unhurried, in his own time: '+(own&&own.toFixed(2))+' s against '+up.toFixed(2));
 }
});

test('Balance: a body underfoot, a push he cannot hold, a wall, both sides, and the comrade in front of a fall',()=>{
 const u=men[2],v=men[3];park();place(u,O.x,O.y);
 v.alive=true;place(v,O.x-.3,O.y);v.posture='prone';v.incapacitated=true;   // a man down behind him
 s.bodyImpulse(u,'head',{x:-19,y:0,z:0});run(1/30);
 assert.equal(u.mbal.mode,'falling','the stagger lands on a body: he goes over it');
 v.incapacitated=false;park();place(u,O.x,O.y);
 /* a sustained push from his left: driven a stumble at a time in the open; down with a wall at his right */
 const push=()=>s.manForce(u,{x:0,y:-420},'crowd');
 push();run(1/30);assert.equal(u.mbal.mode,'stagger','driven');assert(u.mbal.driven);
 park();place(u,O.x,O.y);const bl=s.blocked;
 s.blocked=function(x,y,r){return y<O.y-.2||bl.call(this,x,y,r);};
 push();run(1/30);s.blocked=bl;
 assert.equal(u.mbal.mode,'falling','no room to step');
 park();place(u,O.x,O.y);
 s.manForce(u,{x:0,y:-420},'crowd');s.manForce(u,{x:0,y:420},'crowd');run(1/30);
 assert.equal(u.mbal.push.y,0);
 assert(u.mbal.mode==='steady'||u.mbal.mode==='sway','held up between them ('+u.mbal.mode+')');
 /* and the same push straight back at him while he faces it: backing under it, he goes over */
 park();place(u,O.x,O.y);s.manForce(u,{x:-420,y:0},'crowd');run(1/30);
 assert.equal(u.mbal.mode,'falling','pushed straight back');
 /* a man knocked over forward falls into the comrade in front of him */
 park();place(u,O.x,O.y);place(v,O.x+.8,O.y);
 const go=s.gripsOn;s.gripsOn=w=>w===u?[{holder:-1,held:u.id,part:'rAn',by:'hands'}]:go.call(s,w);
 s.manImpulse(u,{x:320,y:0},s.time,'tackle');run(1/30);s.gripsOn=go;
 assert.equal(u.mbal.mode,'falling','tackled round the ankle');run(1);
 assert(v.mbal&&v.mbal.ex>.02,'the comrade in front was pushed along the fall ('+(v.mbal&&v.mbal.ex)+' m)');
 assert(S.menBalanceModel.stats.comrades>0);
});

test('Off, nothing: no plan, no balance, no state',()=>{
 const u=men[4];park();place(u,O.x,O.y);
 S.menBalanceModel.on=false;
 try{
  assert.equal(s.bodyIntent(u,'strike',{obj:OBJ.knife}),null);
  s.bodyImpulse(u,'head',{x:0,y:-50,z:0});s.manImpulse(u,{x:400,y:0});s.manForce(u,{x:900,y:0});
  run(1/30);
  assert.equal(u.mbal,undefined);assert.equal(u._bp,undefined);assert.equal(s.manBalance(u),null);assert.equal(u.cqc,undefined);
 }finally{S.menBalanceModel.on=true;}
});

for(const [name,f] of tests){const t0=Date.now();f();n++;console.log('ok '+name+' ('+(Date.now()-t0)+' ms)');}
console.log(n+' passed');
