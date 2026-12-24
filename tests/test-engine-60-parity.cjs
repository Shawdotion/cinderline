/* Engine 6.0 — the battle in the page is the battle headless.

   The page loads files the tests do not: casualty-fx.js, gore-fx.js and blast-fx.js wrap the battle's own methods,
   and the page sets onSound. None of that may change what happens. It did, three ways: a crater's shape took a number
   from the battle's dice, but only once blast-fx.js had given the battle a scorch list (mines.js); a wounded man's cry
   went through the battle's own hearing, so the dead in a survival battle followed noise that only the page made
   (casualty-fx.js); and the marks blood leaves took numbers from the stream that decides how a man lands, which decides
   whether a man who is out keeps his airway (bodies.js). And one battle file read the page itself (paratroopers.js).

   Exactness, not shape: every check here is the same battle fought twice, bit for bit — once as the tests fight it,
   once with the page's files loaded (stubbed where they reach for the page), sound on, and everything the page's
   panels ask of the battle asked of everybody. A mine and a Bangalore are made to go off, and a landing, a survival
   battle and a skirmish are fought through; the battle also runs in a worker thread, where there is no page, no
   storage and no window, and fights the same. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
const scripts=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const battleFiles=scripts.slice(0,scripts.indexOf('portraits.js'));
for(const f of battleFiles)require(base+f);
const S=CinderSim.Simulation,P=S.prototype;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}

/* ---- the battles ------------------------------------------------------------------------------------------------ */

const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
const BATTLES={
 /* A mine goes off under a man twelve seconds in, on ground with mines laid across it. */
 mine:{settings:{...tac,drones:0,environment:'woodland',mode:'skirmish',mapSize:240,squads:6,armour:'none',transport:'none',
  fireSupport:'none',obstacles:'heavy'},seed:11,steps:420,
  script(s,i){if(i!==60)return;const m=s.mines.find(x=>!x.gone),u=s.units.find(x=>x.alive&&x.team===0&&!x.vehicle);s.mineStrike(m,u,null);}},
 /* An engineer blows a lane through the beach wire with a Bangalore (as test-landfall-32.cjs sets it up). */
 bangalore:{settings:{...tac,drones:1,environment:'urban',squads:4,mapSize:240,armour:'none',transport:'none',fireSupport:'mortars',mode:'skirmish',
  scenario:'landing',compactLayout:'beach',landingPrep:{}},seed:11,steps:600,
  script(s,i){
   if(i===0){
    const q=s.squads.find(x=>x.team===0),men=s.units.filter(u=>u.squad===q.key);
    for(const u of men)s.leaveCraft(u,s.landing.craft.find(c=>c.men.includes(u.id))||{});
    const belt=s.belts[0],eng=men.find(u=>u.bangalores>0),sec=s.sectionState(q.key);
    sec.task=S._newTask('MOVE',{x:110,y:60},{});sec.done=false;
    const entry={x:80,y:60},exit={x:92,y:60};
    sec.breach={kind:'wire',ref:belt,entry,exit,dir:{x:1,y:0},by:eng.id,phase:'charge',chargeUntil:s.time,since:s.time,s:0,length:12,cleared:0,cut:0,team:0};
    Object.assign(eng,{x:entry.x,y:entry.y,alive:true});
    s.mines.push({x:86,y:60,kind:'AP',team:1,found:[false,false],field:null,gone:false});
    s.indexMines?.();
    s._parityKey=q.key;
   }
   const sec=s.sectionState(s._parityKey);if(sec&&sec.breach&&i<360)s.sectionBreach(sec);
  }},
 /* The company landing that parted at 45 s: a mine under a landing vehicle, and the wounded on the sand. With bodies
    under the men (Move 6.1) this seed's landing no longer reaches the belt in fifty seconds, so if nobody has trodden on
    a mine by thirty, one goes off under the man ashore nearest one: a mine under the landing is what this battle is here
    to prove the page over, whoever's dice put a man on it. (Thirty, not forty: of the eighteen ashore by 24 s, a dozen
    are on their feet at thirty, and by forty one was left on 7.233 and none since Right-handed 7.234.) */
 landing:{settings:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',
  fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}},seed:2,steps:1500,
  script(s,i){
   if(i!==900||(s.stats.mineStrikes||0)>0)return;
   let m0=null,u0=null,bd=Infinity;
   for(const u of s.units){if(!u.alive||u.team!==0||u.vehicle||u.embarkedUnit||u.landedAt==null)continue;
    for(const m of s.mines||[]){if(m.gone)continue;const d=Math.hypot(u.x-m.x,u.y-m.y);if(d<bd){bd=d;m0=m;u0=u;}}}
   if(m0)s.mineStrike(m0,u0,null);
  }},
 /* Survival: men crying out where the dead can hear them, had the cries been the battle's. */
 /* ...and if nobody is down by thirty seconds (with bodies under them, Move 6.1, this seed's men keep the dead off
    them), one is put down, hit in the legs: a man lying wounded among the dead is what this battle is here to prove the
    page over, whoever's dice put him there. */
 survival:{settings:{mode:'survival',mapSize:180,environment:'winter'},seed:4,steps:2250,
  script(s,i){
   if(i!==900||s.units.some(u=>!u.zombie&&!u.vehicle&&(u.incapacitated||u.dead)))return;
   /* Living 1: the siege's horde comes in at the edge now, not on the men, and nobody need be hurt in 75 s. He cries out
      as the battle has him cry (cry.js, The wheat 7.30.2: his pain, his mask, his breath), in both runs alike; the page
      only plays it. (Until 7.242 this called the page's own cry here, which has stood down since the cry became the
      battle's, so the line did nothing in either run.) */
   const u=s.units.find(x=>x.alive&&!x.zombie&&!x.vehicle);if(u)s.addWound(u,'legs',1.5,'projectile',0,null);
  }},
 /* A skirmish in the open, for the queries the panels make. */
 skirmish:{settings:{mode:'battle',mapSize:240,environment:'winter'},seed:1,steps:600}
};

/* Every bit of the battle: what proof.cjs hashes (each man, vehicle and object, the rounds in flight), and the things
   the couplings reached — how each fallen man lies, the dead's noise sources, the airborne element. */
const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);
function hasher(){
 let h=0x811c9dc5;
 const U=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const N=v=>{if(typeof v!=='number'){T(String(v));return;}f64[0]=v;U(u32[0]);U(u32[1]);};
 const T=v=>{const s=String(v);for(let i=0;i<s.length;i++)U(s.charCodeAt(i));U(0x7f);};
 return{N,T,get:()=>h.toString(16)};
}
function snapshot(s,H){
 for(const u of s.units){H.N(u.x);H.N(u.y);H.N(u.hp);H.N(u.facing);H.N(u.head);H.N(u.fatigue);H.N(u.suppression);
  H.T(u.alive);H.T(u.posture);H.T(u.intent);H.T(u.aimTarget);H.N(u.rounds);
  if(u.body){H.T(u.body.settle);H.N(u.body.lie);H.N(u.body.twist);H.N(u.body.side);}}
 for(const v of s.vehicles||[]){H.N(v.x);H.N(v.y);H.N(v.angle);H.N(v.hp);}
 for(const o of s.objects)H.N(o.hp);
 for(const z of s._horde?.noise||[]){H.N(z.x);H.N(z.y);H.N(z.until);H.N(z.seed);}
 H.N(s.airborne?.available??-1);
 H.N((s.projectiles||[]).length);H.N(s.units.length);H.N(s.objects.length);H.N(s.seed);
}
function fight(key,o={}){
 const B=BATTLES[key];
 S.settings=JSON.parse(JSON.stringify(B.settings));
 const s=new S(B.seed);s.setAutoplay(true);
 /* In the page this is the battle on the screen, the one the readers voice (PAGE_READERS). */
 if(PAGE.loaded)globalThis.sim=s;
 /* In the page the tap's readers hear each sound before the page does (sound-tap.js): the stub ear, in front. */
 if(o.sound)s.onSound=globalThis.CinderTap&&CinderTap.stub?CinderTap.earFor(o.sound):o.sound;
 const H=hasher(),marks=[];
 for(let i=0;i<B.steps&&!s.result;i++){
  B.script?.(s,i);
  s.step(1/30);if(PAGE.loaded)PAGE.clock+=1/30;
  /* (Watched 7.242) In the page, once a frame (every fourth step, as the stub ear's frames), the page's sound of the world
     as game.js's frame asks for it (soundscape.js updateWorld): the listener placed, the weather and the loops, and the
     men whose boots are listened for chosen, so that soundscape.js's reader after each step has feet to hear. Without
     it that reader was loaded in every page run and never heard a foot. */
  if(PAGE.loaded&&i%4===3&&typeof globalThis.updateVehicleAudio==='function')globalThis.updateVehicleAudio();
  o.look?.(s,i);
  if(i%150===149){snapshot(s,H);marks.push(Math.round(s.time)+':'+H.get());}
 }
 return{s,digest:marks.join(' ')};
}
function same(a,b,what){
 const x=a.split(' '),y=b.split(' ');
 const k=x.findIndex((v,i)=>v!==y[i]);
 assert(x.length>0&&x.length===y.length,what+': the runs are not the same length');
 assert.equal(k,-1,what+': a different battle from '+(k<0?'':x[k]+' (headless) against '+y[k]+' (page)'));
}

/* ---- headless, first: nothing of the page is loaded yet ------------------------------------------------------- */

const plain={};
test('Headless, the battles are fought (and a mine and a Bangalore go off)',()=>{
 for(const key in BATTLES){plain[key]=fight(key);}
 assert(plain.mine.s.stats.mineStrikes>=1,'the mine did not go off');
 assert(plain.bangalore.s.stats.bangalores>=1,'the Bangalore did not go off');
 assert(plain.landing.s.stats.mineStrikes>=1,'nothing went off under the landing, so it proves less than it should');
 /* (One way 7.247) What a fight leaves on the ground is the battle's (ground-marks.js), headless as much as watched: the
    mine's crater and the burst's scorch, the landing's blood. Until then blast-fx.js and casualty-fx.js laid them, so
    headless there were none, and the scorch list the page made is what had tempted the crater into the dice (6.0). */
 assert(plain.mine.s.scorch&&plain.mine.s.scorch.length>=1,'headless, the mine left no mark on the ground');
 assert((plain.landing.s.decals||[]).length>20,'headless, the landing left hardly any blood on the ground');
});

test('With sound on and nothing else, the battle is the same',()=>{
 for(const key of ['landing','skirmish'])same(plain[key].digest,fight(key,{sound:()=>{}}).digest,key+' with sound');
});

test('A hit\'s spray of blood is drawn as it was, number for number; a landing\'s takes the blood\'s stream (bodies.js, shadowed)',()=>{
 /* bodies.js as Shores 5.9 had it, beside the one that replaced it. */
 const BODY=S.bodyModel,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=(sim,[a,b])=>a+sim.bodyRandom()*(b-a);
 function before(u,region,severity,dir,landing){
  if(u.zombie||!this.effects)return;
  const n=Math.round(BODY.spray.count[0]+(BODY.spray.count[1]-BODY.spray.count[0])*clamp(severity,0,1.2));
  const height=landing?.08:u.posture==='prone'?.3:region==='brain'?1.6:region==='legs'?.5:1.1;
  const base=(this.heightAt?.(u.x,u.y)||0);
  for(let i=0;i<n;i++){
   const a=dir?Math.atan2(dir.y,dir.x)+(this.bodyRandom()-.5)*1.1:this.bodyRandom()*Math.PI*2;
   const speed=pick(this,BODY.spray.speed)*(landing?.45:1);
   this.effects.push({x:u.x,y:u.y,z:base+height,type:'blood',vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
    vz:landing?.6+this.bodyRandom()*.9:(this.bodyRandom()-.2)*2.2,life:pick(this,BODY.spray.life),max:BODY.spray.life[1],r:.012+this.bodyRandom()*.02});
  }
 }
 S.settings={mode:'battle',mapSize:240,environment:'winter'};
 const s=new S(7);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);
 let compared=0;
 for(const u of s.units.filter(x=>!x.vehicle).slice(0,12))for(const region of ['brain','chest','legs','arms'])for(const sev of [.2,.6,1.3])for(const dir of [null,{x:.6,y:-.8}]){
  const seed=s._bodySeed,blood=s._bloodSeed,len=s.effects.length;
  before.call(s,u,region,sev,dir,false);const a=s.effects.splice(len),seedA=s._bodySeed;
  s._bodySeed=seed;
  s.bloodSpray(u,region,sev,dir,false);const b=s.effects.splice(len),seedB=s._bodySeed;
  assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i++)for(const k of Object.keys(a[i])){assert(Object.is(a[i][k],b[i][k]),'the spray differs at '+k);compared++;}
  assert(Object.is(seedA,seedB),'the pose stream moved differently');assert(Object.is(s._bloodSeed,blood),'a hit\'s spray took from the blood');
 }
 assert(compared>1000,'compared only '+compared);
 /* A landing (made only when casualty-fx.js says the wound bleeds onto the ground) leaves how men land alone. */
 const u=s.units.find(x=>!x.vehicle),seed=s._bodySeed,len=s.effects.length;
 s.bloodSpray(u,'chest',.45,null,true);
 assert(s.effects.length>len&&Object.is(s._bodySeed,seed),'a landing spray took from the stream that decides how men land');
});

test('Sound does not re-arm a man: the report of his gun is looked up, not ensured (weapons.js)',()=>{
 S.settings={mode:'battle',mapSize:240,environment:'winter'};
 const s=new S(3);s.setAutoplay(true);
 const u=s.units.find(x=>x.alive&&!x.vehicle&&x.weapon!=='MG');
 u.rounds=7;u.weapon='MG';                    // his role has changed and his gun has not caught up yet
 let heard=null;s.onSound=(t,p)=>{heard=p;};
 s.sound('rifle',u);
 assert.equal(u.rounds,7,'a sound with the page listening reloaded him');
 assert.equal(heard.weaponId,u.weaponId);
});

test('The airborne element comes in with the settings, not off the page (paratroopers.js)',()=>{
 const was=globalThis.document;
 globalThis.document={querySelector:sel=>sel==='#airborneHeld'?{value:'12'}:null,querySelectorAll:()=>[]};
 try{
  S.settings={mode:'battle',mapSize:180,environment:'winter',airborneHeld:6};
  assert.equal(new S(5).airborne.available,6,'the settings\' held section was not held');
  S.settings={mode:'battle',mapSize:180,environment:'winter',airborneHeld:0};
  assert.equal(new S(5).airborne.available,0,'a form on the page gave a battle that asked for none a held section');
  S.settings={mode:'battle',mapSize:180,environment:'winter',airborne:{count:4},airborneHeld:6};
  assert.equal(new S(5).airborne.available,4,'the campaign\'s own airborne element did not win');
 }finally{if(was===undefined)delete globalThis.document;else globalThis.document=was;}
});

test('Nothing is fired on an inspection, and that is the battle\'s rule (possess.js)',()=>{
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(2);s.setAutoplay(true);
 const u=s.units.find(x=>x.alive&&!x.vehicle&&x.team===0);
 s.possess(u);
 const shots=s.stats.shots,foe=s.units.find(x=>x.alive&&x.team===1);
 s.inspecting=true;
 const r=s.playerFire(u,{x:foe.x,y:foe.y,z:1.4});
 assert.equal(r.fired,false);assert.equal(r.why,'it is over');
 assert.equal(s.stats.shots,shots);
});

/* ---- what the page puts into the battle, and what the battle reads of the page ----------------------------------- */

/* Each page file's own methods put on the battle: assignments to the Simulation's prototype however the file names it
   (P.x=, S.prototype.x=, Object.assign(P, ...)), and to the battle in hand (sim.x=function). Found by reading the
   files, not by a list of names: all three ways the page parted from the headless battle came in through such a
   method, and a new page file that wraps one must be fought below before this passes. */
const esc=s=>s.replace(/[$]/g,'\\$');
function pageWrappers(src){
 /* (One way 7.247) every name a file gives CinderSim (CS=root.CinderSim), the Simulation (S=CS.Simulation; SIM=typeof
    window!=='undefined'&&window.CinderSim&&CinderSim.Simulation) and its prototype (P=S.prototype): until then the scan
    followed only CinderSim by its own name, and three page files that put methods on the battle through other names
    (atlas-place.js, director-stream.js, run-on.js) were never seen, never fought here, and one of them was a coupling */
 const cs=new Set(['CinderSim']);
 for(const m of src.matchAll(/\b([\w$]+)\s*=\s*(?:[\w$]+\.)?CinderSim\b(?![.\w$])/g))cs.add(m[1]);
 const csl=[...cs].map(esc).join('|');
 const sims=new Set(['Simulation']);
 for(const m of src.matchAll(new RegExp('\\b([\\w$]+)\\s*=\\s*[^;,]*?(?:'+csl+')\\.Simulation\\b(?!\\.)','g')))sims.add(m[1]);
 for(const m of src.matchAll(new RegExp('\\{[^}]*\\bSimulation\\s*:\\s*([\\w$]+)[^}]*\\}\\s*=\\s*(?:[\\w$]+\\.)?(?:'+csl+')\\b','g')))sims.add(m[1]);
 const sl=[...sims].map(esc).join('|'),protos=new Set(),out=new Set();
 for(const m of src.matchAll(new RegExp('(?<![\\w$.])([\\w$]+)\\s*=\\s*(?:(?:[\\w$]+\\.)?(?:'+csl+')\\.)?(?:'+sl+')\\.prototype\\b','g')))protos.add(m[1]);
 if(protos.size){const pl=[...protos].map(esc).join('|');
  for(const m of src.matchAll(new RegExp('(?<![\\w$.])(?:'+pl+')\\.([\\w$]+)\\s*(?:\\?\\?|\\|\\||&&)?=(?!=)','g')))out.add(m[1]);
  for(const m of src.matchAll(new RegExp('(?<![\\w$.])(?:'+pl+')\\[\\s*([\\w$\'"]+)\\s*\\]\\s*=(?!=)','g')))out.add('['+m[1]+']');
  for(const m of src.matchAll(new RegExp('Object\\.(assign|defineProperty|defineProperties)\\(\\s*(?:'+pl+')\\b','g')))out.add('Object.'+m[1]);}
 for(const m of src.matchAll(new RegExp('(?<![\\w$.])(?:(?:[\\w$]+\\.)?(?:'+csl+')\\.)?(?:'+sl+')\\.prototype\\.([\\w$]+)\\s*(?:\\?\\?|\\|\\||&&)?=(?!=)','g')))out.add(m[1]);
 for(const m of src.matchAll(/(?<![\w$.])(?:window\.)?sim\.([\w$]+)\s*=\s*(?:function\b|async\s+function\b|\([^)]*\)\s*=>|[\w$]+\s*=>)/g))out.add('sim.'+m[1]);
 return [...out].sort();
}
/* (One way 7.247) None. Until then seven page files put thirty-five methods on the battle, each wrapping the battle's own
   (gore-fx.js, casualty-fx.js, blast-fx.js, sound-tap.js, impact-voice.js, voices-out.js, machines-fx.js), and a wrap can
   do whatever the battle can: hand it something else, return something else, keep it from running. The page now watches
   the battle at its outlet (outlet.js), at the points the battle lists, before and after each call; the blood and the
   scorch those files laid are the battle's (ground-marks.js), and the page's own dice for a man's cry are gone (the cry
   has been the battle's since The wheat 7.30.2). A page file that puts a method on the battle fails here. */
const PAGE_WRAPPERS={
 /* ...but for three, found when the scan learnt to follow other names for the battle (above), each reviewed here, each
    loaded and fought in the page runs below, and each the next to be moved off the battle:
    - atlas-place.js (The atlas): round the setup, the place and the day a launch asks for (settings.atlas 'shape', the
      page's quick starts) set into the settings before the battle sets up; otherwise a record of where the battle might
      have been, for the page's ledger, put on the battle (atlasRecord) and read through atlasOf. A battle file read it:
      camp.ts took the camp's hour from atlasOf, so a watched camp battle's day and night duty could follow the page's
      record and the same battle headless its time of day. Fixed in the battle (One way 7.247): camp.ts reads the
      battle's own placing (sim.atlas). No battle fought here asks to be shaped.
    - director-stream.js (the Battle Director): thirteen wrappers (shoot, addWound, zInjure, incapacitate, meleeAttack,
      exposeBite, sound, policeErrand, policeSound, log, bringInSay, huntSay, narrate) put on in a loop (P[name]), each
      calling through and noting what happened beside the battle; read-only by its own review, and test-director.cjs
      fights the same battles with and without it.
    - run-on.js: after a result, a battle watched runs on for up to a minute (the wounded fall, a body settles) with its
      result kept, where a battle headless ends; every comparison here stops at the result. */
 'atlas-place.js':['atlasOf','setup'],
 'director-stream.js':['[name]'],
 'run-on.js':['step']
};
/* Reviewed (7.0.18): every page file that reads the battle through the tap (sound-tap.js), with the readers it puts on
   it: after each step, of each sound, of each round's end, of each frame, of the segment ring. A reader puts nothing on
   the battle, so the scan above never finds one; the sound editions of 7.0.14-7.0.18 are all readers. Each is loaded in
   the page runs below with what it plays through (PAGE_SOUND, soundscape.js and the files the readers render with) and
   a fake audio context's Player on the tap as the page's own, so it does its full work, hearing, placing, rendering and
   voicing, in every battle fought there; a file added here must be. The tap's own readers are the stub ear's. */
const PAGE_READERS={
 /* (One way 7.247) and the points each watches at the battle's outlet (watch:<point>), each what that file's wrapper had
    done before or after the battle's call, moved into before() and after(): the tap's raw record of a sound, its readers
    after each step and the rounds' report and end (sound-tap.js); the strikes noted as they begin and read as they end
    (impact-voice.js); a call's and a shout's radio record kept for them while they last (voices-out.js); a frame's
    plate, piece and line (machines-fx.js); the gore's queue (gore-fx.js); a burst's flash and smoke (blast-fx.js). */
 'sound-tap.js':['watch:sound','watch:step','watch:updateProjectiles'],
 'impact-voice.js':['afterStep','onFrame','onRoundEnd','onSound','watch:applyProjectileHit','watch:leafNoise','watch:recordSurfaceImpact','watch:truckImpact','watch:vehicleImpact'],
 'voices-out.js':['afterStep','onFrame','onSound','watch:cqbCall','watch:cryCall','watch:cryTell','watch:meleeShout','watch:shout','watch:transmit'],
 'gore-fx.js':['watch:applyProjectileHit','watch:blast','watch:recordSurfaceImpact','watch:updateProjectiles','watch:vehicleImpact'],
 'machines-fx.js':['watch:mechLeak','watch:mechPartLeft','watch:mechPlateStruck'],
 'blast-fx.js':['watch:blast','watch:setup'],
 /* (Gunsmoke 7.405) a burst's place and time, kept for the next picture: it throws the air the guns' smoke hangs in */
 'gunsmoke-fx.js':['watch:blast'],
 'gun-report.js':['onSound'],
 'vehicle-voice.js':['onFrame'],
 'crack-field.js':['afterStep','ringReader'],
 /* (Incoming 7.264) the rush: after each step, the rounds coming in (sim.incoming, on their arcs: shellArc, a pure read of
    the round's own numbers and heightAt), the bombs falling and the rockets flying (sim.descending, sim.projectiles: each
    flown forward on a copy by flight.js's own rule, its air and wind read where the copy is, never the battle's dice),
    a drone's grenades (sim.drones.munitions), each heard once; it renders and voices, and writes nothing to the battle */
 'rush.js':['afterStep'],
 /* (Reviewed at 7.242) Underfoot 7.187's boots: after each step, the strides of the men listened for (chosen once a frame,
    fight() above) and, as a stride nears its turn, the ground under the coming foot (footing.js P.footingAt, a pure
    read: the caches it may fill, the sward's grid on the battle and the day's ground beside it, are made from the
    battle's own seed and state, never from its dice, and the snow's shared answer (chassis-ground.js FOOT) is copied
    at once, after the step, when nothing of the battle's is holding it). (Reviewed at 7.246, Clicks) And a change of
    magazine's moves: the reader of the sound ties the page's own copy of a reload to the man behind it (a mark on the
    copy, never on him), and the reader after each step reads his hands' moves (hands.ts u.hands: its steps, their times,
    keep and retention), a pure read, to voice each move as it ends. */
 'soundscape.js':['afterStep','onSound']
};
/* (Watched) step-voice.js gives the Player its footfall (Underfoot 7.187): without it soundscape.js's boots reader chose
   its men and read the ground under their feet, but every footfall stopped at "no voice to play it with", unplaced. */
const PAGE_SOUND=['soundscape.js','rounds.js','sound-worker.js','step-voice.js','impact-audio.js','voice-source.js'];
const TAP_READS=/\.(afterStep|onSound|onRoundEnd|onFrame|ringReader)\s*\(/g;
function tapReaders(f,src){
 const r=new Set();
 if(f!=='sound-tap.js'&&/\bCinderTap\b/.test(src))for(const m of src.matchAll(TAP_READS))r.add(m[1]);
 /* (One way 7.247) the points a file watches at the battle's outlet (outlet.js) */
 for(const m of src.matchAll(/\.watch\(\s*['"]([\w$]+)['"]/g))r.add('watch:'+m[1]);
 return [...r].sort();
}
/* What a battle file reads of the page: the document, storage, the browser, the address. Headless, a read under a
   `typeof document` guard reads nothing and the default, so it passes every check made without a page: that is how
   paratroopers.js gave the page's battle an airborne section the headless one never had. Reviewed, each harmless:
   gunaudio.js finds its own address to start its sound worker; campaign.js and captives.js keep a campaign and a cage
   in storage, guarded (the worker test below); sight-workers.js counts the cores and checks the page is served,
   which decides who answers the sight lines, never what the answers are (test-engine-60-sight.cjs); wasm-core.js
   (Hybrid H0) checks whether the page was opened from a file, which decides only where a compiled core's bytes come
   from (the server or the embed), and a core or its twin give the same bits (test-hybrid-switch.cjs, -page.cjs);
   town-worker.js (K4) checks whether the page was opened from a file, which decides only whether FIRST NIGHT's pre-roll
   runs in a worker or inline, and the two give the same town (test-living-2-know.cjs). Reviewed at 6.4: personnel-db.js
   (6.3.4's) makes a link to save the database, never read by a battle; melee-log.js puts the SCENES panel on the result
   screen and registers its card layer, drawing only; duel-yard.js builds the duel yard's panel and reads it for the
   page's settings (operation-controls.js: S.settings.duelYard), and its setup reads only S.settings, so the page's duel
   and the headless one are the same duel. */
const PAGE_READS=/(?<![\w$])(?<![^.]\.)(?:(?:window|globalThis|self|root)\.)?(?:(document|navigator)\s*\.\s*([\w$]+)|(localStorage|sessionStorage)\b|location\s*\.\s*(href|search|hash|protocol|host|hostname|pathname|origin)\b)|(?<![\w$])(?<![^.]\.)window\.((?!Cinder)[\w$]+)/g;
const BATTLE_READS={
 'gunaudio.js':['document.querySelectorAll'],
 'campaign.js':['localStorage'],
 'captives.js':['localStorage'],
 /* Reviewed at 7.0.13 (it was reading it unlisted since the Old Coast): the coast's own save, kept in storage behind a
    guard, read only when a coast campaign is loaded; headless it reads nothing and no battle reads the save. */
 'coast.js':['localStorage'],
 /* (location.href reviewed at 7.242) a battle fought in the battle worker starts its sight workers from a blob that says
    where the game is: where a worker's code comes from, never what it answers */
 'sight-workers.js':['location.href','location.protocol','navigator.hardwareConcurrency'],
 /* (Reviewed at 7.242) the logbook's card puts its look in the page's head (drawing only); the trial's card is built
    in the page and draws the battle's book, and its RING button starts a battle of its own, as any player's order:
    neither reads anything back into a battle */
 'logbook.js':['document.createElement','document.getElementById','document.head'],
 'trial.js':['document.addEventListener','document.body','document.createElement','document.readyState'],
 'wasm-core.js':['location.protocol'],
 'town-worker.js':['location.protocol'],
 /* (Reviewed at the Long way down) the man's skin (The rig 7.349) is read from its file, or from the copy embedded
    beside it when the game is opened from the disk, where a fetch is refused: where its bytes come from, never what
    the battle does with them; headless it reads nothing */
 'rig-skin.js':['location.protocol'],
 'personnel-db.js':['document.body','document.createElement'],
 'melee-log.js':['document.addEventListener','document.createElement','document.querySelector'],
 'duel-yard.js':['document.addEventListener','document.body','document.createElement','document.getElementById','document.readyState']
};
function battleReads(src){const r=new Set();for(const m of src.matchAll(PAGE_READS))r.add(m[1]?m[1]+'.'+m[2]:m[3]?m[3]:m[4]?'location.'+m[4]:'window.'+m[5]);return [...r].sort();}

test('Every page file that puts a method on the battle, or reads it through the tap, is one this test fights the battles with, and no battle file reads the page but those reviewed',()=>{
 const page=scripts.slice(scripts.indexOf('portraits.js')),found={},readers={},reads={};
 for(const f of page){const src=fs.readFileSync(base+f,'utf8'),w=pageWrappers(src),t=tapReaders(f,src);if(w.length)found[f]=w;if(t.length)readers[f]=t;}
 for(const f of battleFiles){const r=battleReads(fs.readFileSync(base+f,'utf8'));if(r.length)reads[f]=r;}
 /* The scans themselves: they would have found the three couplings this edition put right. */
 assert.deepEqual(pageWrappers('const {Simulation:S}=CinderSim,P=S.prototype;const b=P.blast;P.blast=function(p){b.call(this,p);this.random();};'),['blast']);
 assert.deepEqual(pageWrappers("const CS=root.CinderSim;const S=CS.Simulation,P=S.prototype;const b=P.setup;P.setup=function(){b.call(this);};"),['setup']);
 assert.deepEqual(pageWrappers("const SIM=typeof window!=='undefined'&&window.CinderSim&&CinderSim.Simulation;const P=SIM.prototype,base=P.step;P.step=function(dt){};"),['step']);
 assert.deepEqual(pageWrappers("const S=CinderSim.Simulation,P=S.prototype;function wrap(name,make){P[name]=make(P[name]);}"),['[name]']);
 assert.deepEqual(battleReads('else if(!spec&&typeof document!==\'undefined\'){const held=Number(document.querySelector(\'#airborneHeld\')?.value||0);}'),['document.querySelector']);
 const sorted=o=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]]));
 assert.deepEqual(tapReaders('x.js','const TAP=()=>root.CinderTap;TAP().onFrame(f);T.afterStep(g);root.CinderTap.onSound(h);if(!T.ringReader)return;'),['afterStep','onFrame','onSound']);
 assert.deepEqual(sorted(found),sorted(PAGE_WRAPPERS),'a page file puts a method on the battle (or no longer does): watch the battle at its outlet instead (outlet.js), where it cannot hand the battle anything else, return anything else or keep it from running');
 assert.deepEqual(sorted(readers),sorted(PAGE_READERS),'a page file reads the battle through the tap (or no longer does): fight the battles below with it, then add it to PAGE_READERS');
 assert.deepEqual(sorted(reads),sorted(BATTLE_READS),'a battle file reads the page (or no longer does): headless it reads nothing, so it can part the page\'s battle from the tests\' without a sound');
 console.log('  '+Object.keys(found).length+' page files put '+Object.values(found).flat().length+' methods on the battle and '+Object.keys(readers).length+' read it through the tap, all fought below; '+Object.keys(reads).length+' battle files read the page, as reviewed');
});

/* ---- the page's files, loaded over the battle as the page loads them ------------------------------------------ */

async function loadPage(){
 const noop=()=>{};
 const elt=()=>({style:{},classList:{add:noop,remove:noop,toggle:noop},append:noop,appendChild:noop,addEventListener:noop,
  setAttribute:noop,insertAdjacentHTML:noop,querySelector:()=>null,querySelectorAll:()=>[],closest:()=>null});
 globalThis.window=globalThis;
 globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],getElementById:()=>null,createElement:elt,createTextNode:()=>({}),
  addEventListener:noop,body:elt(),head:elt()};
 globalThis.addEventListener=noop;
 /* What the sound reads of the page (game.js's globals, as test-crack-717.cjs sets them): the camera over the middle
    of the battle being fought, a little closer than the opening view, and sound on. */
 Object.assign(globalThis,{playSound:noop,enableAudio:noop,updateVehicleAudio:noop,audio:null,audioOn:true,W:1280,H:800,rotation:0,
  speed:1,simRate:1,scale:()=>12,unproject:()=>{const s=globalThis.sim;return s&&s.map?{x:s.map.w/2,y:s.map.h/2}:{x:0,y:0};},
  shotKey:(type,p)=>CinderGunAudio.PRESETS[p.soundKey]?p.soundKey:type==='rocket'?'launcher_placeholder':type==='mg'?'m249_556':'m4a1_556'});
 /* Every page file that puts a method on the battle or reads it through the tap (found above), and what the readers
    play through, in the page's order. */
 const page=scripts.slice(scripts.indexOf('portraits.js')),src=f=>fs.readFileSync(base+f,'utf8');
 /* (Watched 7.242) loaded as the scans find them, reviewed or not: a list behind the files fails the inventory check
    above, and never stops the comparisons below. Until 7.242 a list one file behind stopped every one of them here, and
    from 7.233 to 7.241 none ran. */
 const wrappers=page.filter(f=>pageWrappers(src(f)).length),readers=page.filter(f=>tapReaders(f,src(f)).length);
 for(const f of page.filter(f=>wrappers.includes(f)||readers.includes(f)||PAGE_SOUND.includes(f))){
  require(base+f);
 }
 /* A fake audio context's Player, on the tap, as the page's own: the readers place, render (on this thread: there is
    no worker here) and voice into it. Its nodes go nowhere, and a buffer keeps what is written to it. */
 const param=v=>({value:v,setValueAtTime(x){this.value=x;},linearRampToValueAtTime(x){this.value=x;},setTargetAtTime(x){this.value=x;},
  cancelScheduledValues:noop});
 const node=o=>Object.assign({connect(n){return n;},disconnect:noop},o);
 const ac={get currentTime(){return PAGE.clock;},sampleRate:48000,destination:{},
  createGain:()=>node({gain:param(1)}),createBiquadFilter:()=>node({type:'',frequency:param(1),Q:param(1),gain:param(0)}),
  createStereoPanner:()=>node({pan:param(0)}),createDelay:()=>node({delayTime:param(0)}),
  createDynamicsCompressor:()=>node({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
  createOscillator:()=>node({type:'',frequency:param(0),start:noop,stop:noop}),createConvolver:()=>node({buffer:null,normalize:true}),
  createBuffer:(c,n,sr)=>({numberOfChannels:c,length:n,sampleRate:sr,duration:n/sr,ch:[],
   copyToChannel(d,i){this.ch[i]=Float32Array.from(d);},getChannelData(i){return this.ch[i]||(this.ch[i]=new Float32Array(n));}}),
  createBufferSource:()=>node({buffer:null,loop:false,playbackRate:param(1),start:noop,stop:noop,onended:null})};
 const pl=new CinderGunAudio.Player(ac,{maxVoices:44,variations:5});CinderTap.attach(pl);globalThis.audio={ac,player:pl};PAGE.player=pl;
 /* The tap (sound-tap.js) with a reader on every reader it has, reading what each is given: the stub ear. */
 if(globalThis.CinderTap&&CinderTap.stubEar)CinderTap.stubEar();
 PAGE.loaded=true;
}
/* The audio clock runs on with the battles the page fights, a step at a time, so voices end and engines are updated. */
const PAGE={loaded:false,player:null,clock:0};
/* What the page's panels and views ask of the battle — every query a page file makes, of everybody, three times a
   second — read from the page files themselves, so a new panel is covered when it is written. */
const COMMANDS=new Set(['command','setAutoplay','setStance','groupOrder','setReins','setAllReins','mountUp','debus','formationOrder',
 'orderWithdrawal','orderHunt','orderRepair','callForFire','requestDrop','startBuild','cancelBuild','purchase','cancelPurchase','sandboxApply',
 'setPace','switchWeapon','setFireMap','droneSetLevel','crewPilot','placeSetHour','placeSetSpeed','stationCrew','takeWheel','leaveWheel','possess',
 'release','playerReload','playerThrow','playerSwitch','playerLean','playerMove','playerAim','playerFire','playerStance','playerSectionOrder',
 'starCasualty','step','readClick','crewCall','log','huntTarget','flushBirds','vehicleDriven','stepFlock','onSound','randomSkirmish','hqPanelFor',
 /* (Watched 7.242) the hands' own acts on the man the player is in (grasp.ts, How to carry anything 7.220): he takes hold
    of a thing or a man and holds it; asked of everybody three times a second they took hold of everything, and a hold on
    the number 1 put it in the battle's list of bodies in the air (blast-throw.js stepThrownBodies). Found by halving the
    page's 265 questions against the plain skirmish (the other 263 leave it the same to the bit). */
 'handGrab','handHold',
 /* (Watched) the player taking and leaving an aircraft's stick (stick.js; cockpit.js calls them as he does): asked of
    everybody, leaveStick cleared the hands of every man who had a hand act going (the same field, h.hands). Found by
    halving the questions over the skirmish's whole 600 steps once the three above were out: it alone parted it. */
 'takeStick','leaveStick']);
/* (Watched 7.242) A question that writes its answer into an object it is handed: the argument that object is, so the
   check hands it an object of its own there, as the page does, and never a man of the battle. eyeAt(a, o) writes the eye
   of a into o (sight-view.js: sim.eyeAt(u,{x:0,y:0,z:0})); asked of two men it moved the second to the first's eye. */
const OUT_ARGS={eyeAt:1};
function pageQueries(){
 const names=new Set();
 for(const f of scripts.slice(scripts.indexOf('portraits.js'))){
  const src=fs.readFileSync(base+f,'utf8');
  for(const m of src.matchAll(/(?<![\w$.])(?:window\.)?(?:sim|s)\.(\w+)\s*\(/g))names.add(m[1]);
 }
 return [...names].filter(q=>!COMMANDS.has(q)&&typeof P[q]==='function').sort();
}
function looker(queries){
 return(s,i)=>{
  if(i%10)return;
  const men=s.units.filter(u=>!u.editorRemoved),vs=s.vehicles||[];
  for(const q of queries){
   const fn=s[q];
   for(const a of [[],[0],[1]])try{fn.apply(s,a);}catch(e){}
   for(const u of men)try{fn.call(s,u);}catch(e){}
   for(const v of vs)try{fn.call(s,v);}catch(e){}
   for(let k=1;k<men.length;k+=7)try{fn.call(s,men[k-1],OUT_ARGS[q]===1?{x:0,y:0,z:0}:men[k]);}catch(e){}
  }
 };
}

/* How many craters mines.js marked: it marks one only where the page's scorch list is there to take it. */
function craters(key){
 const base=P.scorchRandom;let k=0;
 P.scorchRandom=function(){k++;return base.call(this);};
 try{return{r:fight(key,{sound:()=>{}}),marked:()=>k};}finally{P.scorchRandom=base;}
}

test('In the page, with sound on, a mine going off is the same battle (its crater has its own stream)',()=>{
 const {r,marked}=craters('mine');
 assert(r.s.scorch&&marked()>=1,'the strike left no crater, so the page\'s scorch list was not there to tempt it');
 same(plain.mine.digest,r.digest,'mine');
});

test('In the page, a Bangalore going off is the same battle',()=>{
 const {r,marked}=craters('bangalore');
 assert(r.s.stats.bangalores>=1&&marked()>=1,'no Bangalore crater');
 same(plain.bangalore.digest,r.digest,'bangalore');
});

test('In the page, the landing is the same battle: the men who fall lie as they lay headless',()=>{
 const r=fight('landing',{sound:()=>{}});
 assert((r.s.decals||[]).length>20,'hardly any blood: the marks that used to take from the pose stream were not made');
 assert(r.s.units.some(u=>u.body&&u.body.settled),'nobody went down');
 same(plain.landing.digest,r.digest,'landing');
});

test('In the page, a survival battle is the same: a cry is the player\'s to hear, not the dead\'s',()=>{
 let cries=0;
 const r=fight('survival',{sound:(t,p)=>{if(t==='scream'&&p.voice!=='zombie')cries++;}});
 assert(cries>0,'nobody cried out, so this proves nothing');
 same(plain.survival.digest,r.digest,'survival');
});

/* (Watched 7.242; One way 7.247) A man's cry is the battle's (cry.js, The wheat 7.30.2): his pain, his mask and his breath
   decide it, his mates and the enemy hear it, and it reaches the page's ear straight from the battle, as the battle's own
   sound of a scream would hand it. Until 7.242 this check waited for the page's own cry (casualty-fx.js), which had stood
   down since the cry became the battle's: "one of the two did not sound". Those dice are gone (One way 7.247): one cry,
   the battle's, and the page plays it. */
test('In the page, a cry is the battle\'s and sounds as the battle\'s own sound of a scream; the page has no cry of its own (cry.js)',()=>{
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(5);s.setAutoplay(true);
 const got=[];s.onSound=(t,p)=>got.push([t,p]);
 const u=s.units.find(x=>x.alive&&!x.vehicle);
 assert.equal(typeof s.cryOut,'undefined','the page still has a cry of its own');
 /* (Cut off 7.347) marked as his, for the page to stop it when he can no longer make it */
 const asScream=(voice,volume)=>{got.length=0;s.sound('scream',{x:u.x,y:u.y,indoor:s.indoors(u),voice,rate:s.voiceRate(u),volume,by:u.id});return got.slice();};
 const pairs=[];
 for(const kind of ['scream','gasp','moan']){
  got.length=0;s.cryRaise(u,{kind,L1:90,push:.7,len:.8,drive:1});
  const cry=got.filter(g=>g[0]==='scream');
  assert.equal(cry.length,1,'the battle\'s '+kind+' did not reach the page\'s ear once');
  pairs.push([...asScream(cry[0][1].voice,cry[0][1].volume),cry[0]]);
 }
 for(const p of pairs){
  assert.equal(p.length,2,'one of the two did not sound');
  const [a,b]=[p[0][1],p[1][1]];
  assert.equal(p[0][0],p[1][0]);assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort());
  for(const k in a)assert(Object.is(a[k],b[k]),'the page hears a different '+k+': '+a[k]+' against '+b[k]);
 }
 console.log('  the battle\'s scream, gasp and moan each sound as the battle\'s own sound of a scream');
});

/* (One way 7.247) The page's watchers sit at the battle's outlet, outermost of the battle's own wraps of each point, and
   nothing of the page is on the battle: a point wrapped again after the outlet took it would have a watcher see the call
   from inside another's wrapper, as the page's own wrappers once saw each other's. */
test('In the page, every watcher sits at the battle\'s outlet, outermost, at the points the page reads',()=>{
 const O=S.outlet,w=O.watched();
 /* ...but where a page file still listed above wraps a point after the outlet took it, the outlet sits just inside it:
    director-stream.js the sound, run-on.js the step, atlas-place.js the setup. Only those, until they are moved. */
 const STILL={sound:'director-stream.js',step:'run-on.js',setup:'atlas-place.js'},covered=O.covered();
 assert.deepEqual(covered.filter(k=>!STILL[k]),[],'a watched point was wrapped again after the outlet took it, by no page file listed: '+covered);
 for(const k of ['sound','step','updateProjectiles','applyProjectileHit','recordSurfaceImpact','vehicleImpact','blast','setup','transmit','cqbCall','shout','meleeShout','cryCall','cryTell','mechPlateStruck'])
  assert(w[k]>0,'nobody watches '+k+': a page file that read it no longer does');
 console.log('  '+Object.keys(w).length+' points watched by '+Object.values(w).reduce((a,b)=>a+b,0)+' watchers: '+Object.entries(w).map(([k,n])=>k+(n>1?' x'+n:'')).join(', '));
});

test('In the page, everything the panels ask of everybody, three times a second, changes nothing',()=>{
 const queries=pageQueries();
 assert(queries.length>60&&queries.includes('ensurePerson')&&queries.includes('sight'),'the page\'s queries were not found: '+queries.length);
 same(plain.skirmish.digest,fight('skirmish',{sound:()=>{},look:looker(queries)}).digest,'skirmish, looked at');
});

test('In the page, the tap\'s stub ear heard the battles above: their sounds, every step, the segments, the rounds\' ends and the frames',()=>{
 const st=globalThis.CinderTap&&CinderTap.stub;
 assert(st&&st.sounds>100&&st.steps>1000&&st.segments>100&&st.ends>50&&st.frames>100,'the stub ear heard too little to prove anything: '+JSON.stringify(st));
 /* what it was handed is what the tap says it hands (its round's end in its step, its shift the report's step): a
    reader's throw is only warned of, so the stub keeps the first wrong thing it saw */
 assert.equal(st.bad,null,'the stub ear was handed something wrong');
 console.log('  the stub ear: '+st.sounds+' sounds, '+st.steps+' steps, '+st.segments+' segments, '+st.ends+' rounds\' ends, '+st.frames+' frames');
 /* ...and the readers (PAGE_READERS) did their full work in them, voicing into the page's Player */
 const SK=globalThis.CinderStrike,CF=globalThis.CinderCrack,VV=globalThis.CinderVehicleVoice,VO=globalThis.CinderVoicesOut,GR=globalThis.CinderReport;
 /* (7.242) the boots (soundscape.js, Underfoot 7.187): footfalls placed by its reader after each step, heard or not */
 const FT=globalThis.CinderSoundscape&&CinderSoundscape.feet&&CinderSoundscape.feet.model.stats,W=VO&&VO.stats.world||{};
 const did={strikes:SK?SK.stats.voiced+SK.stats.grained:0,cracks:CF?CF.stats.played:0,engines:VV?VV.stats.voices:0,words:VO?VO.stats.placed:0,
  feet:FT?FT.heard+FT.unheard:0,shots:GR&&GR.stats?GR.stats.shots:null,downs:(W.HELP||0)+(W.CASUALTY||0)};
 assert(did.strikes>0&&did.cracks>0&&did.engines>0&&did.words>0&&did.feet>0,'a reader did no work in the page runs, so this proves less than it says: '+JSON.stringify(did));
 console.log('  the readers: '+did.strikes+' strikes and '+did.cracks+' cracks voiced, '+did.engines+' engines heard, '+did.words+' lines placed ('+
  did.downs+' of them calls for help and MAN DOWN), '+did.feet+' footfalls');
});

/* ---- off the page altogether ----------------------------------------------------------------------------------- */

test('In a worker thread — no page, no window, no storage — the battle is the same, and a save says it was not kept',async()=>{
 const {Worker}=require('node:worker_threads');
 const code=`
  const {parentPort,workerData}=require('node:worker_threads');
  for(const f of workerData.files)require(workerData.base+f);
  const S=CinderSim.Simulation;
  S.settings=workerData.settings;
  const s=new S(workerData.seed);s.setAutoplay(true);
  const out=[];for(let i=0;i<workerData.steps&&!s.result;i++){s.step(1/30);if(i%150===149)out.push(s.units.map(u=>u.x+','+u.y+','+u.hp+','+u.alive).join(';'));}
  const C=globalThis.CinderCampaign,K=globalThis.CinderCaptives;
  const camp=C.newCampaign({seed:3,strength:12});
  const kept={campaign:C.save(camp),loaded:C.load(),cage:K.commit()};
  const store={};globalThis.cinderStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
  kept.lent=C.save(camp);kept.back=!!C.load();kept.cageLent=K.commit();
  parentPort.postMessage({out,kept,hasWindow:typeof window!=='undefined',hasStorage:typeof localStorage!=='undefined'});`;
 const B=BATTLES.survival;
 const w=new Worker(code,{eval:true,workerData:{base,files:battleFiles,settings:JSON.parse(JSON.stringify(B.settings)),seed:B.seed,steps:600}});
 const got=await new Promise((res,rej)=>{w.on('message',res);w.on('error',rej);});
 await w.terminate();
 assert(!got.hasWindow&&!got.hasStorage,'the worker had a page after all');
 /* The same battle here, with the page's files loaded on this thread by now: the worker has none of them. */
 S.settings=JSON.parse(JSON.stringify(B.settings));
 const s=new S(B.seed);s.setAutoplay(true);s.onSound=()=>{};
 const out=[];for(let i=0;i<600&&!s.result;i++){s.step(1/30);if(i%150===149)out.push(s.units.map(u=>u.x+','+u.y+','+u.hp+','+u.alive).join(';'));}
 assert.deepEqual(got.out,out,'the battle in the worker is not the battle in the page');
 assert.equal(got.kept.campaign,false,'with nowhere to keep it, the campaign said it was saved');
 assert.equal(got.kept.loaded,null);
 assert.equal(got.kept.cage,false,'with nowhere to keep it, the cage said it was saved');
 assert(got.kept.lent&&got.kept.back&&got.kept.cageLent,'storage lent to the worker was not used');
});

(async()=>{
 for(const [name,f] of tests){
  if(/^In the page|^In a worker/.test(name)&&!globalThis.document?.createElement)await loadPage();
  await f();console.log('PASS '+name);n++;
 }
 console.log(n+' Engine 6.0 parity checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
