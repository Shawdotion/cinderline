/* Melee M1a "Quiet killing" (melee.md §4.3, §4.8, §4.11, §9; MELEE-M1A-REVISED.md). C's checks (M adds its own here).
   Few checks, seconds, shapes not figures:
   - a knife through the orbit ends one of them; the same stab at the vault of the skull stops on the bone;
   - a baseball bat seldom ends one in one blow (it breaks the skull and leaves it walking), as a middling man swings it;
   - a leather sleeve stops a kitchen knife's slash that opens a bare forearm to the tendons (and the hand lets go);
   - two of them holding one side pull a townsman down; one does not, nor two on opposite sides;
   - a slung rifle grabbed by the muzzle stays its owner's; an unslung one pulled harder than his hands hold is taken;
   - and the whole chain runs in a battle: one of them reaches, a man with a knife answers, and the log has it.
   The blows here are a man's own (P.meleeDerive from his body); the energies into a part are the contact's reduced mass.
   node tests/test-melee-m1a.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
const order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];const test=(name,f)=>tests.push([name,f]);

function lab(seed){
 S.settings={mode:'survival',mapSize:180,environment:'summer'};
 const s=new S(seed);s.setAutoplay(true);s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 for(const u of s.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];}
 s.step(1/30);return s;
}
const s=lab(3),men=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie);
function openSpot(){for(let x=20;x<160;x+=3)for(let y=20;y<160;y+=3){let ok=true;for(let dx=-4;dx<=4&&ok;dx++)for(let dy=-4;dy<=4&&ok;dy++)if(s.blocked(x+dx,y+dy,.4))ok=false;if(ok)return{x,y};}throw new Error('no open ground');}
const O=openSpot();
/* a man stood afresh: his balance, and (Flesh and bone) the body he fell with in the last trial, not taken with him */
function place(u,x,y,a){u.x=x;u.y=y;u.angle=a||0;u.path=[];u.posture='stand';u._vx=0;u._vy=0;delete u.mbal;u.downUntil=0;if(s.fleshForget)s.fleshForget(u);if(s.menMoved)s.menMoved(u);}
function park(){men.forEach((u,i)=>place(u,O.x-60+i*.01,O.y-60+i*1.5));}
const run=secs=>{for(let i=0;i<Math.round(secs*30);i++)s.step(1/30);};
const D=CinderDMath;
/* one of them, at a bearing from him (rad from his facing) and a distance */
function zAt(u,bear,d,kind){const z=s.zRaise({x:u.x+D.cos(bear)*d,y:u.y+D.sin(bear)*d},kind||'walker','IDLE');z.angle=bear+Math.PI;z.think=1e9;s.zBody(z);return z;}
/* the energy a blow puts into a part of a given mass: the reduced mass's share (melee.md §4.3) */
const into=(d,m,k)=>{const v=d.v*(k||1),mu=d.me*m/(d.me+m);return{E:.5*mu*v*v,v,mu,cosT:1,edgeErr:0};};

test('A knife through the orbit ends one; the same stab at the vault stops on the bone',()=>{
 park();const u=men[0];place(u,O.x,O.y);
 const st=s.meleeDerive(u,'combatknife','thrust');
 assert(st&&st.T>0&&st.T<.2,'a stab arrives in about a tenth of a second ('+st.T.toFixed(3)+' s)');
 const z=zAt(u,0,.8);
 const eye=s.meleeWound('combatknife','thrust',into(st,5),'eye','bare',{target:z});
 assert(eye.brain&&eye.boneName==='orbital roof',`through the orbit's roof into the brain (${eye.depth.toFixed(3)} m, ${eye.E.toFixed(0)} J)`);
 const vault=s.meleeWound('combatknife','thrust',into(st,5),'brain','bare',{target:z});
 assert(!vault.brain&&vault.boneStop,`the vault stops it (${vault.depth.toFixed(3)} m)`);
 s.zStrike(z,'eye',eye.E,eye,u.id);
 assert(z.dead,'it is ended');
});

test('A bat seldom ends one in one blow: it breaks the skull and leaves it walking',()=>{
 park();let blows=0,ended=0,broke=0;
 men.forEach((u,i)=>{place(u,O.x+i*3,O.y);
  const d=s.meleeDerive(u,'batwood','swing');
  for(const k of [.88,1,1.12]){
   const z=zAt(u,0,1.1),r=s.meleeWound('batwood','swing',into(d,5,k),'brain','bare',{target:z});
   blows++;if(r.brain)ended++;if(r.bone)broke++;
   z.alive=false;z.dead=true;z.editorRemoved=true;
  }});
 assert(blows>=12,'enough blows ('+blows+')');
 assert(ended/blows<=.2,`ended in one blow ${ended} of ${blows}`);
 assert(broke/blows>=.5,`the skull broken in ${broke} of ${blows}`);
 /* a claw hammer's small face: the first blow breaks the skull, a second ends it (melee.md D4) */
 const u=men[0];place(u,O.x,O.y);const hd=s.meleeDerive(u,'hammer','swing'),z=zAt(u,0,.8);
 const h1=s.meleeWound('hammer','swing',into(hd,5),'brain','bare',{target:z});s.zStrike(z,'brain',h1.E,h1,u.id);
 const h2=s.meleeWound('hammer','swing',into(hd,5),'brain','bare',{target:z});
 assert(h1.bone&&!h1.brain&&h2.brain,'the hammer: broken by the first, ended by the second');
});

test('A leather sleeve stops a slash that opens a bare forearm to the tendons, and the cut hand lets go',()=>{
 park();const u=men[0],v=men[1];place(u,O.x,O.y);place(v,O.x+.9,O.y,Math.PI);
 const d=s.meleeDerive(u,'kitchenknife','cut'),hit=into(d,1.6);
 const bare=s.meleeWound('kitchenknife','cut',hit,'forearm','bare',{target:v,side:'r'});
 const leather=s.meleeWound('kitchenknife','cut',hit,'forearm','leather',{target:v,side:'r'});
 assert(bare.tendon&&bare.depth>=.006&&!bare.coverStopped,`bare: ${bare.depth.toFixed(4)} m, the tendons`);
 assert(leather.coverStopped&&leather.depth===0,'leather: stopped');
 /* the bare cut into the men's chain (seam 1): the wound names its mechanism and part; his right hand drops its knife */
 v.meleeObj='kitchenknife';const nw=v.wounds.length;
 s.meleeWoundMan(v,bare,u.id,'kitchenknife');
 const w=v.wounds[nw];
 assert(w&&w.mech==='cut'&&w.part==='rEl'&&w.region==='arms','the wound: '+JSON.stringify(w&&{mech:w.mech,part:w.part,region:w.region}));
 assert(v.meleeObj==null&&v._mfLost&&v._mfLost.why==='hand','the knife falls from the hand');
});

test('Two of them on one side pull a townsman down; one does not, nor two on opposite sides',()=>{
 /* their hands those of a grown man (grip 51 kg, the standard), so each pulls the 300 N of precinct.md §2.3; jaws broken
    so that only the pull is tested */
 const bo=s.bodyOf,STD=S.bodyOf(null,null);
 const down=[];
 const trial=(bears)=>{
  park();const u=men[2];place(u,O.x,O.y,0);u.civilian=true;u.cqcSkill=.05;u.suppression=0;
  const zs=bears.map(b=>zAt(u,b,.65));
  s.bodyOf=function(x){return x&&x.zombie?STD:bo.call(this,x);};
  for(const z of zs){z.zb.jaw=true;s.grip(z,u,'lEl',2,'sleeve');}
  let fell=false;for(let i=0;i<30;i++){s.step(1/30);const b=s.manBalance(u);if(b&&(b.mode==='falling'||b.mode==='down'))fell=true;}
  s.bodyOf=bo;
  const F=u._grF?Math.hypot(u._grF.x,u._grF.y):0;
  s.releaseGrips(u,'test');for(const z of zs){z.alive=false;z.dead=true;z.editorRemoved=true;}
  delete u.civilian;
  return{fell,F};
 };
 const L=Math.PI*.78,L2=Math.PI*.83;
 const two=trial([L,L2]),one=trial([Math.PI/2]),opp=trial([Math.PI/2,-Math.PI/2]);
 assert(two.fell,`two on his left, behind the shoulder: down (${two.F.toFixed(0)} N)`);
 assert(!one.fell,`one at his side: not down (${one.F.toFixed(0)} N)`);
 assert(!opp.fell&&opp.F<100,`two on opposite sides: held up (${opp.F.toFixed(0)} N net)`);
});

test('A slung rifle grabbed by the muzzle stays its owner\'s; unslung and pulled past his hands, it is taken',()=>{
 park();const u=men[3];place(u,O.x,O.y,0);u.cqcSkill=.05;
 assert.equal(s.meleeObjOf(u),'riflebutt','a rifleman holds a long gun');
 const z=zAt(u,0,.75);
 const W=s.weaponGrab(z,u,'muzzle');
 assert(W&&W.sling&&W.grips.length===1,'a slung rifle held by the muzzle');
 run(.5);
 assert(W.custody==null&&!u._grDisarmed,'slung: it is still his');
 assert(u._grF||s.gripsOn(u).length,'and he is held through it');
 s.releaseGrips(u,'test');
 const W2=s.weaponGrab(z,u,'muzzle');W2.sling=false;
 const g=s._gr.grips.get(W2.grips[0]);
 /* pulled harder than his two hands hold the barrel (a brute's pull, EST) */
 const hb=s.bodyOf(u).strength.grip*9.81*.5*2*.8;
 g.F=hb*1.3;s.retainStep(1/30);
 assert(W2.custody===z.id&&u._grDisarmed,'unslung: taken');
 z.alive=false;z.dead=true;z.editorRemoved=true;
});

test('In a battle: one of them reaches, the man with the knife answers, and it all goes in the log',()=>{
 park();const u=men[4];place(u,O.x,O.y,0);u.meleeObj='combatknife';u.cqcSkill=.7;
 const ev=[];const was=s.meleeEvent;s.meleeEvent=function(e){ev.push(e);if(was)return was.call(this,e);};
 const z=zAt(u,0,1.2);z.think=0;
 for(let i=0;i<8*30&&!z.dead;i++){s.step(1/30);if(!u.alive)break;}
 s.meleeEvent=was;
 const kinds=new Set(ev.map(e=>e.kind));
 assert(kinds.has('contact'),'a blow landed: '+[...kinds].join(','));
 assert(z.dead||u.lastBite||s.gripsOn(u).length,'it ended one way or the other');
 const MM=S.meleeModel;
 assert(MM.contact.stats.contacts>0&&MM.grapple.stats.reaches+MM.contact.stats.plans>0,'the race ran');
});

test('Off: the old exchange runs and nothing of this is made',()=>{
 const was=S.meleeModel.on;S.meleeModel.on=false;
 try{
  const t=lab(5),m=t.units.find(x=>x.team===0&&x.alive&&!x.zombie);
  const z=t.zRaise({x:m.x+.8,y:m.y},'walker','IDLE');
  t.zReach(z,m);
  assert.equal(t._gr,undefined,'no grips');assert.deepEqual(t.gripsOn(m),[]);assert.deepEqual(t.meleePairs(),[]);
 }finally{S.meleeModel.on=was;}
});

const t0=Date.now();
for(const [name,f] of tests){
 try{f();n++;console.log('ok   '+name);}
 catch(e){console.log('FAIL '+name+'\n     '+(e&&e.stack||e).toString().split('\n').slice(0,4).join('\n     '));process.exitCode=1;}
}
console.log(n+' of '+tests.length+' passed in '+((Date.now()-t0)/1000).toFixed(1)+' s');
