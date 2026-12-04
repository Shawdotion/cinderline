/* Weight 6.1 — the battery (PLAN-61 §7.1). W6, the integrator, owns this file.

   Every stage of 6.1 changes how men move, shoot, tire and hear, and every stream has to show that its change made
   battles the shape it meant, compared with the stage before it, on the same seeds — never with 5.9's or 6.0's
   numbers. That needs the same battles fought on every tree and written down in one form that every stream can read.
   This is it: one set of battles, depot drills and a short campaign, fought headless on a tree, with each stage's
   model switch on and off, and recorded.

   WHAT IS FOUGHT (the full set)
     the company landing, battle360 and sk360        12 seeds each, 60 s
     Zombie Siege (`survival`)                        12 seeds, 180 s: its first wave lands at about 30 s and its
                                                      second at about 90 s, so 60 s would hold almost no infected
     night240                                         4 seeds, 60 s
     battles to their end                             the company landing (to 1,505 s) and battle360 (to 900 s), 4 seeds
                                                      each, recorded lightly: do battles still end? Each is fought to
                                                      the end of its own day: battle360's is 900 s (modes.js), the
                                                      landing's 1,500 s (landing.js BEACH.limit), when a landing
                                                      not lost is called a draw, "a beachhead, not the landing won"
                                                      (the 5 s over are for that call). Until the M1 merge the landing
                                                      was cut off at 600 s, and a landing still being fought there
                                                      was counted as one that does not end (traced at the merge: three
                                                      such landings, each a draw at 1,500 s)
     the depot range                                  grouping, application and night firing (drills.js), six men of
                                                      skill .25 to .95 a lane, 6 seeds, fought as the game fights them
                                                      (personnel.js drillRun, 1/60 s)
     a short campaign                                 two operations of a new company, each fought to its result or for
                                                      300 s, then recorded into the campaign (applyOutcome)
   `--set=quick` fights a few seconds of each (test-battery-61.cjs uses it in the ordinary suite).

   A battle is fought exactly as the proof harness fights it (1/30 s, the same settings, `setAutoplay(true)`), and its
   digest is the harness's (`proof.cjs`: every man, vehicle and object hashed every 5 s), so a recorded battle can be
   compared bit for bit with a proof, with another tree, or with the same tree's switches off. The recorder only
   watches: it wraps a few methods at the outermost link (the shot, the hit, the wound, the route search, the crack,
   the startle) and reads men's fields after each step; it draws no dice, calls nothing that changes anything, and
   hangs nothing on the battle's objects. test-battery-61.cjs checks that a recorded battle is the battle fought
   without the recorder. The one change to what is loaded: `operations.js` is read with one statement added at the
   head of the route search's loop (it counts the cells taken off the heap, the expansions); if that place is not
   found, searches are counted and expansions are not (`routes.expCounted` false).

   WHAT A RECORDING HOLDS (one .json.gz per battle; tables are columns: {name:[values]})
     head      format, kind, case, seed, seconds, settings, tree, variant, switches found and switched off, steps,
               battle time, result, wall and setup ms, step ms (mean, p50, p95, max), men, man-steps, digest
     metrics   worked out in the process over every man on his feet, every step:
               kin      speed (moving) and |a| histograms, trunk and head rate histograms, velocity jumps (vector and
                        scalar |dv|/dt > 12 m/s^2, 0 -> 2.5 m/s and back in one step, excluding placements
                        (`_placedAt`), teleports (> 1.5 m in a step) and the crowding pass's steps (tick % 6)), stand to
                        prone in one step, turns over 30 degrees a moving step, degrees turned a metre walked
               routes   searches on foot and by vehicle, cells opened (expansions), bounded searches (Move's local
                        search), reference searches, search ms
               stuck    man-seconds with a route and under 0.1 m made in the second, intervals of 2 s and more; a
                        second in which his body was getting up or going down by itself (6.1 Move's `_ph` moving,
                        not a placement) is not stuck: it is counted apart (`body`), since a man given a route
                        while lying down spends the first part of it getting onto a knee (traced at the M1 merge:
                        every such second was followed by progress)
               nan      non-finite numbers in any man's position, health, fatigue, suppression, morale, facing, head,
                        blood or the kinematic fields below (count and the first)
               zombies  infected-steps, pairs closer than 0.3 m, pairs closer than that for over 2 s, the longest
               fire     rounds, rounds aimed at men and how many struck the man aimed at, under fire (suppression over
                        .3 or shot at in the last 3 s) and not, the same at the infected, fire at a place and how far
                        it was laid from the nearest enemy gun, friendly hits
               ears     startles, cracks felt (`shotAtAt`), crack calls, sound fixes and their error, first sights,
                        first contact by side
               vitals   fatigue and heart rate at the end
     outcome   by side: men, standing, incapacitated, dead, wounded; the infected; casualty and fire statistics; every
               wounded man with whether he was treated and whether he died
     events    shots (time, firer, side, section, weapon, what was aimed at (`tk`: 0 a man, 1 a vehicle, 2 a place,
               4 one of the infected), range, target's stance and movement, the firer's suppression, time since he was
               shot at, stance, speed, skills, training, rounds, what it struck, where, friendly; for fire at a place,
               the place and its distance from the nearest enemy who had fired in the last 3 s, `gunD`), hits,
               wounds (region, severity, cause), startles, felt (shotAtAt), ear (_startleAt), cracks,
               fixes, sights, suppression crossings (.3, .65), pinned, stuck intervals
     series    each second, by side: standing, incapacitated, dead, mean suppression, men over .3 and pinned, mean
               fatigue and heart rate, men moving, rounds fired and hits, men seeing an enemy, searches
     vitals    each second, every man (not in a light recording): fatigue, bpm, suppression, blood, hp
     kin       every 10th man (in the order men first appear), every step: step index, x, y, facing, head, stance
               class, placed, on his feet, and the 6.1 fields when a stream has filled them (`_ph`, `_pw`, `_gait`,
               `_stride`, `_strideHz`, `_vx`, `_vy`, `_ax`, `_ay`, `_locoPower`, `motor.T`, `motor.H`, `motor.Hp`,
               `motor.mount`; BATTERY61_KIN=a,b.c adds more)
   A depot recording holds each drill's outcome and score for every man, with his shots and hits; a campaign
   recording holds each operation's settings, result, outcome and the campaign after it, with each battle's shots and
   hits. `manifest.json` beside them is every recording's head, metrics and outcome without the tables.

   USE
     node tests/battery61.cjs record <tree> --out=<root> --stage=<name> [--off=a,b] [--alloff] [--set=full|quick]
                                      [--par=4] [--only=regex] [--resume]
         writes <root>/<stage>/on/ (every switch as the tree has it), /off/ (the named switches off: the stage before)
         and /alloff/ (every 6.1 switch off: the 6.0 battle), and <root>/<stage>/meta.json
     node tests/battery61.cjs report <root>/<stage> [--vs=<root>/<stage>] [--wide]
         the stage's key figures by case and variant, beside another stage's (--wide: one table, a row a case and
         variant, of the figures most stages are judged on, for UPDATE files)
     node tests/battery61.cjs plain <tree> <case> <seed> <seconds> [--off=a,b]
         the same battle with nothing watching it: its digest only
   From code: `const B=require('./battery61.cjs'); const st=B.open(dir); st.runs('on',{case:'sk360'});
   const rec=st.load('on',row); B.rows(rec.events.shots)` and the rest exported below (test-battery-61.cjs). */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),vm=require('node:vm');
const {spawn,execFileSync}=require('node:child_process');
const CASES=require('./cases61.cjs');
const FORMAT=1,DT=1/30,CHECK_EVERY=150;
/* The 6.1 model switches (PLAN-61 §1.2). With every one off, a 6.1 tree fights the 6.0 battle. */
const SWITCHES=['bodyClockModel','effortModel','locomotionModel','motorModel','earModel'];
const SETS={
 full:{
  battles:[{case:'landing',seeds:12,secs:60},{case:'battle360',seeds:12,secs:60},{case:'sk360',seeds:12,secs:60},
   {case:'survival',seeds:12,secs:180},{case:'night240',seeds:4,secs:60}],
  ends:[{case:'landing',seeds:4,cap:1505},{case:'battle360',seeds:4,cap:900}],
  depot:{seeds:6,practices:['grouping','application','night'],levels:[.25,.4,.55,.7,.85,.95]},
  campaign:{seeds:[5],ops:2,cap:300,strength:64}
 },
 quick:{
  battles:[{case:'landing',seeds:1,secs:20},{case:'survival',seeds:1,secs:100},{case:'battle360',seeds:1,secs:15},
   {case:'night240',seeds:1,secs:10},{case:'sk360',seeds:1,secs:10}],
  ends:[],
  depot:{seeds:1,practices:['grouping','application'],levels:[.25,.95]},
  campaign:{seeds:[5],ops:1,cap:20,strength:64}
 }
};
/* What a job costs, roughly, in seconds of one core (for packing the slowest first). */
const COST={campaign:140,ends_battle360:60,ends_landing:50,sk360:30,night240:20,battle360:10,landing:9,depot:20,survival:5};
const KIN_PATHS=['_ph','_pw','_gait','_stride','_strideHz','_vx','_vy','_ax','_ay','_locoPower','motor.T','motor.H','motor.Hp','motor.mount']
 .concat((process.env.BATTERY61_KIN||'').split(',').filter(Boolean));

/* ---- small helpers --------------------------------------------------------------------------------------------- */
const r3=v=>typeof v==='number'?(Number.isFinite(v)?Math.round(v*1000)/1000:null):v==null?null:v;
const r4=v=>typeof v==='number'?(Number.isFinite(v)?Math.round(v*1e4)/1e4:null):v==null?null:v;
const wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI;};
const POST={stand:0,crouch:1,prone:2};
const postCode=p=>POST[p]??3;
function pathGet(o,p){if(p.indexOf('.')<0)return o[p];let v=o;for(const k of p.split('.')){if(v==null)return undefined;v=v[k];}return v;}
/* A table kept as columns. */
class Table{
 constructor(names){this.names=names;this.c=names.map(()=>[]);this.n=0;this.ix={};names.forEach((k,i)=>this.ix[k]=i);}
 add(...v){for(let i=0;i<this.c.length;i++)this.c[i].push(v[i]===undefined?null:v[i]);return this.n++;}
 set(row,name,v){this.c[this.ix[name]][row]=v;}
 get(row,name){return this.c[this.ix[name]][row];}
 toJSON(){const o={};this.names.forEach((k,i)=>o[k]=this.c[i]);return o;}
}
/* A histogram of fixed bins (bin width w, n bins, and what fell beyond). */
class Hist{
 constructor(w,n){this.w=w;this.b=new Array(n).fill(0);this.over=0;this.count=0;this.sum=0;}
 add(v){if(!(v>=0))return;this.count++;this.sum+=v;const i=Math.floor(v/this.w);if(i<this.b.length)this.b[i]++;else this.over++;}
 toJSON(){return{w:this.w,bins:this.b,over:this.over,count:this.count,mean:this.count?r4(this.sum/this.count):null};}
}
/* A quantile from a histogram as recorded (the bin's middle). */
function histQ(h,q){if(!h||!h.count)return null;const want=q*h.count;let acc=0;for(let i=0;i<h.bins.length;i++){acc+=h.bins[i];if(acc>=want)return r3((i+.5)*h.w);}return r3(h.bins.length*h.w);}
function quantile(a,q){const v=a.filter(x=>typeof x==='number'&&Number.isFinite(x)).sort((x,y)=>x-y);if(!v.length)return null;const i=(v.length-1)*q,lo=Math.floor(i),hi=Math.ceil(i);return v[lo]+(v[hi]-v[lo])*(i-lo);}
const mean=a=>{const v=a.filter(x=>typeof x==='number'&&Number.isFinite(x));return v.length?v.reduce((s,x)=>s+x,0)/v.length:null;};
const sum=a=>a.reduce((s,x)=>s+(typeof x==='number'&&Number.isFinite(x)?x:0),0);
/* Rows of a column table, as objects. */
function rows(tab){if(!tab)return[];const k=Object.keys(tab),n=k.length?tab[k[0]].length:0,out=new Array(n);for(let i=0;i<n;i++){const o={};for(const c of k)o[c]=tab[c][i];out[i]=o;}return out;}
function args(list){const o={_:[]};for(let i=0;i<list.length;i++){const a=list[i];if(a.startsWith('--')){const eq=a.indexOf('=');if(eq>0)o[a.slice(2,eq)]=a.slice(eq+1);else o[a.slice(2)]=true;}else o._.push(a);}return o;}
function editionOf(tree){try{const m=fs.readFileSync(path.join(tree,'edition.js'),'utf8').match(/EDITION\s*=\s*'([^']+)'/);return m?m[1]:null;}catch(e){return null;}}
function headOf(tree){try{return execFileSync('git',['-C',tree,'rev-parse','--short','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}catch(e){return null;}}

/* ---- loading a tree ------------------------------------------------------------------------------------------- */
/* The battle's files, in index.html's order, up to the page's first (portraits.js), as the harness loads them.
   operations.js is read with one statement added at the head of the route search's loop, counting the cells it
   takes off the heap (the same text in 6.0 and since). */
const PROBE_FIND='while(hn&&loops++<budget){';
const PROBE_PUT='while(hn&&loops++<budget){if(globalThis.__B61R)globalThis.__B61R.exp++;';
function loadTree(tree,instrument){
 const html=fs.readFileSync(path.join(tree,'index.html'),'utf8');
 let probed=false;
 for(const [,f] of html.matchAll(/<script src="([^"]+)"/g)){
  if(f==='portraits.js')break;
  const full=path.join(tree,f);
  if(instrument&&f==='operations.js'){
   const src=fs.readFileSync(full,'utf8');
   if(src.split(PROBE_FIND).length===2){
    /* Exactly as Node loads a CommonJS file, with the one statement added. */
    const fn=vm.runInThisContext('(function(exports,require,module,__filename,__dirname){'+src.replace(PROBE_FIND,PROBE_PUT)+'\n})',{filename:full});
    const m={exports:{}};fn.call(m.exports,m.exports,require,m,full,path.dirname(full));
    probed=true;continue;
   }
  }
  require(full);
 }
 return{S:globalThis.CinderSim.Simulation,probed};
}
function applySwitches(S,off){
 const found=SWITCHES.filter(n=>S[n]&&typeof S[n]==='object');
 const list=off==='all'?SWITCHES:off||[],done=[];
 for(const n of list)if(S[n]&&typeof S[n]==='object'){S[n].on=false;done.push(n);}
 return{found,off:done};
}
/* The proof harness's digest (harness/proof.cjs), mixed in the same order. */
function digester(s){
 const f64=new Float64Array(1),u32=new Uint32Array(f64.buffer);let h=0x811c9dc5;
 const mixU=v=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 const mixS=v=>{const str=String(v);for(let i=0;i<str.length;i++)mixU(str.charCodeAt(i));mixU(0x7f);};
 const mixN=v=>{if(typeof v!=='number'){mixS(String(v));return;}f64[0]=v;mixU(u32[0]);mixU(u32[1]);};
 const out=[];
 return{out,check(){
  for(const u of s.units){mixN(u.x);mixN(u.y);mixN(u.hp);mixN(u.facing);mixN(u.head);mixN(u.fatigue);mixN(u.suppression);
   mixS(u.alive);mixS(u.posture);mixS(u.intent);mixS(u.aimTarget);}
  for(const v of s.vehicles||[]){mixN(v.x);mixN(v.y);mixN(v.angle);mixN(v.hp);}
  for(const o of s.objects)mixN(o.hp);
  mixN((s.projectiles||[]).length);mixN(s.units.length);mixN(s.objects.length);
  out.push(Math.round(s.time)+':'+h.toString(16));
 }};
}

/* ---- the recorder ---------------------------------------------------------------------------------------------- */
const REC={cur:null};
globalThis.__B61R={exp:0};
/* Wrap a method at the outermost link: the recorder sees a call only for the battle it is recording, and the call
   goes on exactly as it would have. */
function wrap(P,name,make){const base=P[name];if(typeof base!=='function')return false;P[name]=make(base);return true;}
let installed=null;
function install(S){
 if(installed)return installed;
 const P=S.prototype,has={};
 has.shoot=wrap(P,'shoot',base=>function(u,target){const r=REC.cur;return r&&r.s===this?r.onShoot(base,arguments,u,target):base.apply(this,arguments);});
 has.hit=wrap(P,'applyProjectileHit',base=>function(u,p){const r=REC.cur;return r&&r.s===this?r.onHit(base,arguments,u,p):base.apply(this,arguments);});
 has.wound=wrap(P,'addWound',base=>function(u,region,severity,cause,energy,owner){const r=REC.cur;if(r&&r.s===this)r.onWound(u,region,severity,cause,owner);return base.apply(this,arguments);});
 has.path=wrap(P,'pathTo',base=>function(u,target,vehicle,opts){const r=REC.cur;return r&&(r.s===this||r.s===null)?r.onPath(this,base,arguments,vehicle,opts):base.apply(this,arguments);});
 has.ref=wrap(P,'pathToReference',base=>function(){const r=REC.cur;if(r&&(r.s===this||r.s===null))r.refSearches++;return base.apply(this,arguments);});
 has.crackPass=wrap(P,'crackPass',base=>function(){const r=REC.cur;if(r&&r.s===this)r.crackSegments++;return base.apply(this,arguments);});
 has.crackHeard=wrap(P,'crackHeard',base=>function(v,shooter){const r=REC.cur;if(r&&r.s===this&&v&&shooter)r.ev.cracks.add(r3(this.time),v.id,shooter.id,r3(Math.hypot(v.x-shooter.x,v.y-shooter.y)));return base.apply(this,arguments);});
 has.startle=wrap(P,'startle',base=>function(u,at,kind){const r=REC.cur;if(r&&r.s===this&&u)r.ev.startles.add(r3(this.time),u.id,kind==null?null:String(kind));return base.apply(this,arguments);});
 installed=has;return has;
}
const isMan=o=>!!o&&!!o.constructor&&o.constructor.name==='Soldier';
/* Not on the field is not dead: a man in a landing craft, a vehicle or lifted out has `alive` false until he is off it. */
const offField=u=>!!(u.embarkedUnit||u.mounted||u.landingCraft||u.editorRemoved);
const isDead=u=>!!u.dead||!u.alive&&!offField(u);
const onFoot=u=>!u.vehicle&&!u.mounted&&!u.landingCraft&&!u.editorRemoved&&!u.carried&&!u.draggedBy&&!u.zombie;
class Recorder{
 constructor(opt){
  this.s=null;this.light=!!opt.light;this.dt=opt.dt||DT;this.step=0;
  this.men=new Map();this.ordinal=0;this.kin=[];
  this.pmap=new WeakMap();this.targets=[];this.curHit=null;this.pathDepth=0;
  this.routes={foot:0,vehicle:0,footExp:0,vehicleExp:0,bounded:0,setup:0,searchNs:0};this.refSearches=0;this.crackSegments=0;
  this.nan={count:0,first:null};
  this.k={manSteps:0,moving:0,clean:0,metres:0,turnDeg:0,turn30:0,turnPairs:0,jumpVec12:0,jumpScal12:0,start0to25:0,stop25to0:0,
   standToProne:0,placed:0,teleports:0,shoveSteps:0,speed:new Hist(.1,120),acc:new Hist(1,100),trunk:new Hist(10,300),head:new Hist(10,300)};
  this.stuck={manSeconds:0,body:0,bodies:false,runs:new Map()};
  this.zomb={steps:0,maxAlive:0,pairSteps:0,over2:0,longest:0,open:new Map()};
  this.ev={
   shots:new Table(['t','firer','fk','team','squad','weapon','tk','target','range','tpost','tmov','supp','since','post','speed','skM','skH','skA','trn','dm','rounds','hit','on','region','ff','tx','ty','gunD']),
   hits:new Table(['t','victim','vteam','vz','owner','shot','region','kind','ff']),
   wounds:new Table(['t','man','team','region','sev','cause','owner','fromHit']),
   startles:new Table(['t','man','kind']),
   felt:new Table(['t','man','supp']),
   ear:new Table(['t','man','mag']),
   cracks:new Table(['t','man','shooter','d']),
   fixes:new Table(['t','man','team','errFirer','dFirer','errAny']),
   sights:new Table(['t','man','team','n','firer']),
   supp:new Table(['t','man','level']),
   pinned:new Table(['t','man','on']),
   stuck:new Table(['man','t0','t1','intent','x','y'])
  };
  this.series=new Table(['t','team','standing','incap','dead','aboard','suppMean','supp30','pinned','fatMean','bpmMean','moving','shots','hits','seeing','searches']);
  this.vitals=this.light?null:new Table(['t','man','team','fat','bpm','supp','blood','hp']);
  this.sec=-1;this.secShots=[0,0];this.secHits=[0,0];this.secSearches=0;
  this.firstContact=[null,null];
 }
 attach(s){this.s=s;}
 /* A round fired: the rounds that left are this shot's (a shot made of other shots leaves them theirs). */
 onShoot(base,a,u,target){
  const s=this.s,n0=s.projectiles.length,shots0=s.stats.shots;
  const res=base.apply(s,a);
  if(s.stats.shots===shots0)return res;
  const ps=s.projectiles;let fresh=0;
  for(let i=n0;i<ps.length;i++)if(!this.pmap.has(ps[i]))fresh++;
  if(!fresh)return res;
  const man=isMan(u),tman=isMan(target),veh=!man,st=man?this.men.get(u):null;
  const tk=tman?(target.zombie?4:0):target&&(s.vehicles||[]).includes(target)?1:target&&target.vehicle?1:2;
  const range=target&&typeof target.x==='number'?Math.hypot(target.x-u.x,target.y-u.y):null;
  const tst=tman?this.men.get(target):null;
  const sk=man&&u.person&&u.person.skills||null;
  /* Fire at a place (a suppress order's goal, a remembered position): where it was laid, and how far that is from
     the nearest enemy who had fired in the last 3 s, the gun it is most likely meant for. */
  let tx=null,ty=null,gunD=null;
  if(tk===2&&target&&typeof target.x==='number'){
   tx=r3(target.x);ty=r3(target.y);let best=Infinity;
   for(const v of s.units)if(v.alive&&!v.zombie&&v.team!==u.team&&v.shotAt!=null&&s.time-v.shotAt<=3){const d=Math.hypot(v.x-target.x,v.y-target.y);if(d<best)best=d;}
   for(const v of s.vehicles||[])if(v.hp>0&&v.team!==u.team&&v.shotAt!=null&&s.time-v.shotAt<=3){const d=Math.hypot(v.x-target.x,v.y-target.y);if(d<best)best=d;}
   if(best<Infinity)gunD=r3(best);
  }
  const row=this.ev.shots.add(r3(s.time),u.id,veh?1:0,u.team,u.squad??null,u.weaponId||u.weapon||null,tk,tman||tk===1?target.id:null,r3(range),
   tman?postCode(target.posture):null,tst?(tst.v>.2?1:0):null,man?r3(u.suppression):null,man?r3(Math.min(99,s.time-(u.shotAtAt??-99))):null,
   man?postCode(u.posture):null,st?r3(st.v):null,sk?r3(sk.marksmanship):null,sk?r3(sk.handling):null,sk?r3(sk.acquisition):null,
   man&&u.person?r3(u.person.training):null,u.drillMan?u.drillMan.id:null,fresh,null,null,null,null,tx,ty,gunD);
  this.targets[row]=target;
  for(let i=n0;i<ps.length;i++)if(!this.pmap.has(ps[i]))this.pmap.set(ps[i],row);
  if(u.team===0||u.team===1)this.secShots[u.team]++;
  return res;
 }
 onHit(base,a,u,p){
  const s=this.s,row=this.pmap.has(p)?this.pmap.get(p):-1;
  const prev=this.curHit;this.curHit={region:null};
  try{return base.apply(s,a);}
  finally{
   const region=this.curHit.region||p.hitRegion||null;this.curHit=prev;
   const ff=p.team===u.team?1:0;
   this.ev.hits.add(r3(s.time),u.id,u.team,u.zombie?1:0,p.owner??null,row,region,p.kind||null,ff);
   if(row>=0){const sh=this.ev.shots;if(sh.get(row,'hit')==null){sh.set(row,'hit',u.id);sh.set(row,'on',this.targets[row]===u?1:0);sh.set(row,'region',region);sh.set(row,'ff',ff);}}
   if(p.team===0||p.team===1)this.secHits[p.team]++;
  }
 }
 onWound(u,region,severity,cause,owner){
  if(this.curHit&&this.curHit.region==null)this.curHit.region=region;
  this.ev.wounds.add(r3(this.s.time),u.id,u.team,region,r3(severity),cause==null?null:String(cause),owner??null,this.curHit?1:0);
 }
 onPath(sim,base,a,vehicle,opts){
  if(this.pathDepth)return base.apply(sim,a);
  this.pathDepth++;const e0=globalThis.__B61R.exp,t0=process.hrtime.bigint();
  try{return base.apply(sim,a);}
  finally{
   this.pathDepth--;const e=globalThis.__B61R.exp-e0,R=this.routes;
   R.searchNs+=Number(process.hrtime.bigint()-t0);
   if(!this.s){R.setup++;}
   else if(vehicle){R.vehicle++;R.vehicleExp+=e;}
   else{R.foot++;R.footExp+=e;if(opts&&(opts.budget!=null||opts.box!=null))R.bounded++;this.secSearches++;}
  }
 }
 manState(u){
  let st=this.men.get(u);
  if(!st){
   st={ord:this.ordinal++,kin:null,px:u.x,py:u.y,vx:0,vy:0,v:0,vOk:false,pf:u.facing,ph:u.head,post:postCode(u.posture),foot:onFoot(u),
    tick:this.s.tick,shotAtAt:u.shotAtAt,startleAt:u._startleAt,mem:u.memory,memT:u.memory?u.memory.time:null,seenN:u.seen?u.seen.length:0,
    supp:u.suppression||0,pinned:!!u.pinned,sx:u.x,sy:u.y,stuckFrom:null,bh:u._ph,bodyMoved:false};
   if(!this.light&&st.ord%10===0){st.kin={id:u.id,team:u.team,ord:st.ord,i:[],x:[],y:[],f:[],h:[],post:[],placed:[],foot:[],extra:{}};this.kin.push(st.kin);}
   this.men.set(u,st);
  }
  return st;
 }
 /* After every step: what every man is doing, read from his fields. */
 afterStep(){
  const s=this.s,t=s.time,tick=s.tick,dt=this.dt,K=this.k,E=this.ev,step=this.step++;
  if(this.tickOff==null)this.tickOff=tick-step;
  const shove=tick%6===0;
  let firers=null,idMap=null;
  const firersNow=()=>{if(firers)return firers;firers=[];for(const v of s.units)if(v.alive&&!v.zombie&&v.shotAt!=null&&t-v.shotAt<=3)firers.push(v);for(const v of s.vehicles||[])if(v.hp>0&&v.shotAt!=null&&t-v.shotAt<=3)firers.push(v);return firers;};
  const idOf=()=>{if(idMap)return idMap;idMap=new Map();for(const v of s.units)idMap.set(v.id,v);for(const v of s.vehicles||[])if(!idMap.has(v.id))idMap.set(v.id,v);return idMap;};
  const zs=[];
  for(const u of s.units){
   if(!u.alive)continue;
   if(u.zombie){zs.push(u);this.nanCheck(u,true);continue;}
   const st=this.manState(u);
   this.nanCheck(u,false);
   /* Events read from his fields. */
   if(u.shotAtAt!=null&&u.shotAtAt!==st.shotAtAt)E.felt.add(r3(t),u.id,r3(u.suppression));
   st.shotAtAt=u.shotAtAt;
   if(u._startleAt!=null&&u._startleAt!==st.startleAt)E.ear.add(r3(t),u.id,r3(u._startleMag));
   st.startleAt=u._startleAt;
   const m=u.memory;
   if(m&&(m!==st.mem||m.time!==st.memT)&&m.source==='sound'){
    let ef=null,df=null,ea=null,best=Infinity;
    for(const v of firersNow())if(v.team!==u.team){const d=Math.hypot(v.x-m.x,v.y-m.y);if(d<best){best=d;ef=d;df=Math.hypot(v.x-u.x,v.y-u.y);}}
    best=Infinity;for(const v of s.units)if(v.alive&&!v.zombie&&v.team!==u.team){const d=Math.hypot(v.x-m.x,v.y-m.y);if(d<best){best=d;ea=d;}}
    E.fixes.add(r3(t),u.id,u.team,r3(ef),r3(df),r3(ea));
   }
   st.mem=m;st.memT=m?m.time:null;
   const n=u.seen?u.seen.length:0;
   if(n&&!st.seenN){let firer=0;const ids=idOf();for(const id of u.seen){const v=ids.get(id);if(v&&v.shotAt!=null&&t-v.shotAt<=3){firer=1;break;}}
    E.sights.add(r3(t),u.id,u.team,n,firer);if((u.team===0||u.team===1)&&this.firstContact[u.team]==null)this.firstContact[u.team]=r3(t);}
   st.seenN=n;
   const sp=u.suppression||0;
   if(sp>.3&&st.supp<=.3)E.supp.add(r3(t),u.id,.3);
   if(sp>.65&&st.supp<=.65)E.supp.add(r3(t),u.id,.65);
   st.supp=sp;
   const pin=!!u.pinned;if(pin!==st.pinned)E.pinned.add(r3(t),u.id,pin?1:0);st.pinned=pin;
   /* How he moved this step. */
   const foot=onFoot(u),dx=u.x-st.px,dy=u.y-st.py,d=Math.hypot(dx,dy),pc=postCode(u.posture);
   if(foot&&st.foot&&st.tick===tick-1){
    if(d>1.5){K.teleports++;st.vOk=false;}
    else{
     const vx=dx/dt,vy=dy/dt,v=d/dt,placed=u._placedAt===tick;
     K.manSteps++;
     if(placed)K.placed++;
     const trunk=Math.abs(wrapA((u.facing??0)-(st.pf??0)))/dt*180/Math.PI,headR=Math.abs(wrapA((u.head??0)-(st.ph??0)))/dt*180/Math.PI;
     if(!placed){K.trunk.add(trunk);K.head.add(headR);}
     if(v>.2){K.moving++;K.speed.add(v);K.metres+=d;}
     if(st.vOk&&!placed){
      if(shove||(tick-1)%6===0)K.shoveSteps++;
      else{
       K.clean++;
       const a=Math.hypot(vx-st.vx,vy-st.vy)/dt,as=Math.abs(v-st.v)/dt;
       K.acc.add(a);if(a>12)K.jumpVec12++;if(as>12)K.jumpScal12++;
       if(st.v<.1&&v>2.5)K.start0to25++;if(st.v>2.5&&v<.1)K.stop25to0++;
       if(v>.5&&st.v>.5){K.turnPairs++;const dd=Math.abs(wrapA(Math.atan2(vy,vx)-Math.atan2(st.vy,st.vx)));K.turnDeg+=dd*180/Math.PI;if(dd>Math.PI/6)K.turn30++;}
      }
     }
     if(st.post===0&&pc===2)K.standToProne++;
     st.vx=vx;st.vy=vy;st.v=v;st.vOk=!placed;
    }
   }else{st.vOk=false;st.v=0;}
   st.px=u.x;st.py=u.y;st.pf=u.facing;st.ph=u.head;st.post=pc;st.foot=foot;st.tick=tick;
   /* His body's height moving by itself this second (getting up, going down), for the stuck measure; a placement (a
      man knocked flat, a scene) moves it at once and is not his body at work. Undefined with the body off. */
   const bh=u._ph;if(bh!==undefined)this.stuck.bodies=true;
   if(bh!==st.bh){if(bh!==undefined&&st.bh!==undefined&&u._placedAt!==tick)st.bodyMoved=true;st.bh=bh;}
   if(st.kin){const k=st.kin;k.i.push(step);k.x.push(r3(u.x));k.y.push(r3(u.y));k.f.push(r4(u.facing));k.h.push(r4(u.head));k.post.push(pc);
    k.placed.push(u._placedAt===tick?1:0);k.foot.push(foot?1:0);
    for(const p of KIN_PATHS){const v=pathGet(u,p);if(v===undefined&&!k.extra[p])continue;const col=k.extra[p]||(k.extra[p]=new Array(k.i.length-1).fill(null));
     col.push(typeof v==='number'?r4(v):typeof v==='string'||typeof v==='boolean'?v:null);}
    for(const p in k.extra)if(k.extra[p].length<k.i.length)k.extra[p].push(null);}
  }
  if(zs.length)this.zombieStep(zs,t);
  /* Once a second. */
  const sec=Math.floor(t+1e-9);
  if(sec!==this.sec){this.sec=sec;this.perSecond(t);}
 }
 nanCheck(u,z){
  const bad=k=>{this.nan.count++;if(!this.nan.first)this.nan.first={t:r3(this.s.time),man:u.id,field:k};};
  const chk=(k,v)=>{if(typeof v==='number'&&!Number.isFinite(v))bad(k);};
  chk('x',u.x);chk('y',u.y);if(z)return;
  chk('hp',u.hp);chk('fatigue',u.fatigue);chk('suppression',u.suppression);chk('morale',u.morale);chk('facing',u.facing);chk('head',u.head);
  if(u.vitals)chk('blood',u.vitals.blood);
  for(const p of KIN_PATHS)chk(p,pathGet(u,p));
 }
 zombieStep(zs,t){
  const Z=this.zomb;Z.steps+=zs.length;if(zs.length>Z.maxAlive)Z.maxAlive=zs.length;
  const cell=new Map(),C=.5,key=(a,b)=>a*100003+b;
  for(const u of zs){const k=key(Math.floor(u.x/C),Math.floor(u.y/C));let l=cell.get(k);if(!l)cell.set(k,l=[]);l.push(u);}
  const now=new Set();
  for(const u of zs){const cx=Math.floor(u.x/C),cy=Math.floor(u.y/C);
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=cell.get(key(cx+a,cy+b));if(!l)continue;
    for(const v of l){if(v===u||!(String(u.id)<String(v.id)))continue;if(Math.hypot(u.x-v.x,u.y-v.y)<.3){const pk=u.id+'|'+v.id;now.add(pk);Z.pairSteps++;if(!Z.open.has(pk))Z.open.set(pk,t);}}}}
  for(const [pk,t0] of Z.open)if(!now.has(pk)){this.closePair(t-t0);Z.open.delete(pk);}
 }
 closePair(d){const Z=this.zomb;if(d>Z.longest)Z.longest=d;if(d>2)Z.over2++;}
 perSecond(t){
  const s=this.s;
  const agg=[0,1].map(()=>({standing:0,incap:0,dead:0,aboard:0,supp:0,supp30:0,pinned:0,fat:0,fatN:0,bpm:0,bpmN:0,moving:0,seeing:0}));
  for(const u of s.units){
   if(u.zombie||!(u.team===0||u.team===1))continue;const a=agg[u.team];
   if(!u.alive){if(isDead(u))a.dead++;else a.aboard++;continue;}
   if(u.incapacitated)a.incap++;else a.standing++;
   const sp=u.suppression||0;a.supp+=sp;if(sp>.3)a.supp30++;if(sp>.65||u.pinned)a.pinned++;
   if(typeof u.fatigue==='number'){a.fat+=u.fatigue;a.fatN++;}
   if(typeof u.bpm==='number'){a.bpm+=u.bpm;a.bpmN++;}
   const st=this.men.get(u);if(st&&st.v>.2)a.moving++;
   if(u.seen&&u.seen.length)a.seeing++;
   if(this.vitals)this.vitals.add(Math.round(t),u.id,u.team,r3(u.fatigue),typeof u.bpm==='number'?Math.round(u.bpm):null,r3(u.suppression),u.vitals?r3(u.vitals.blood):null,r3(u.hp));
   /* Stuck: a route to follow and under 0.1 m made in the second, his body not getting up or down in it (that second
      is counted apart: he is doing what he decided, at the rate his body does it). */
   if(st){
    const has=!!(u.path&&u.path.length)&&onFoot(u)&&!u.incapacitated;
    const moved=Math.hypot(u.x-st.sx,u.y-st.sy);
    if(has&&moved<.1&&!st.bodyMoved){this.stuck.manSeconds++;if(st.stuckFrom==null)st.stuckFrom=Math.round(t)-1;}
    else{if(has&&moved<.1)this.stuck.body++;if(st.stuckFrom!=null)this.closeStuck(u,st,Math.round(t)-1);}
    st.sx=u.x;st.sy=u.y;st.bodyMoved=false;
   }
  }
  for(const team of [0,1]){const a=agg[team],n=a.standing+a.incap;
   this.series.add(Math.round(t),team,a.standing,a.incap,a.dead,a.aboard,n?r3(a.supp/n):null,a.supp30,a.pinned,a.fatN?r3(a.fat/a.fatN):null,a.bpmN?Math.round(a.bpm/a.bpmN):null,
    a.moving,this.secShots[team],this.secHits[team],a.seeing,team===0?this.secSearches:null);}
  this.secShots=[0,0];this.secHits=[0,0];this.secSearches=0;
 }
 closeStuck(u,st,t1){if(t1-st.stuckFrom>=2)this.ev.stuck.add(u.id,st.stuckFrom,t1,u.intent==null?null:String(u.intent).slice(0,60),r3(u.x),r3(u.y));st.stuckFrom=null;}
 /* The end: what is still open is closed, and the battle summed up. */
 finish(){
  const s=this.s,t=s.time;
  for(const [u,st] of this.men)if(st.stuckFrom!=null)this.closeStuck(u,st,Math.round(t));
  for(const [,t0] of this.zomb.open)this.closePair(t-t0);this.zomb.open.clear();
  const K=this.k,R=this.routes,manSec=K.manSteps*this.dt;
  const sh=this.ev.shots,col=k=>sh.c[sh.ix[k]];
  const tk=col('tk'),on=col('on'),hit=col('hit'),supp=col('supp'),since=col('since'),ff=col('ff'),fk=col('fk'),gunD=col('gunD');
  let atMen=0,onT=0,uf=0,ufOn=0,calm=0,calmOn=0,anyHit=0,ffHits=0,atZ=0,onZ=0,area=0;const areaD=[];
  for(let i=0;i<sh.n;i++){
   if(hit[i]!=null)anyHit++;if(ff[i]===1)ffHits++;
   if(fk[i]!==0)continue;
   if(tk[i]===4){atZ++;if(on[i]===1)onZ++;continue;}
   if(tk[i]===2){area++;if(gunD[i]!=null)areaD.push(gunD[i]);continue;}
   if(tk[i]!==0)continue;atMen++;const o=on[i]===1?1:0;onT+=o;
   if((supp[i]||0)>.3||(since[i]!=null&&since[i]<=3)){uf++;ufOn+=o;}else{calm++;calmOn+=o;}
  }
  const fx=this.ev.fixes.c[this.ev.fixes.ix.errFirer];
  const fin=[0,1].map(team=>{const a=[],b=[];for(const u of s.units)if(u.alive&&!u.zombie&&u.team===team){if(typeof u.fatigue==='number')a.push(u.fatigue);if(typeof u.bpm==='number')b.push(u.bpm);}return{fatMean:r3(mean(a)),fatP90:r3(quantile(a,.9)),bpmMean:r3(mean(b))};});
  return{
   kin:{manSteps:K.manSteps,moving:K.moving,clean:K.clean,metres:Math.round(K.metres),placed:K.placed,teleports:K.teleports,shoveSteps:K.shoveSteps,
    jumpVec12:K.jumpVec12,jumpScal12:K.jumpScal12,start0to25:K.start0to25,stop25to0:K.stop25to0,standToProne:K.standToProne,
    turn30:K.turn30,turnPairs:K.turnPairs,turnDegPerMetre:K.metres?r3(K.turnDeg/K.metres):null,
    speed:K.speed.toJSON(),acc:K.acc.toJSON(),trunk:K.trunk.toJSON(),head:K.head.toJSON()},
   routes:{foot:R.foot,vehicle:R.vehicle,footExp:R.footExp,vehicleExp:R.vehicleExp,bounded:R.bounded,setup:R.setup,reference:this.refSearches,
    searchMs:r3(R.searchNs/1e6),expCounted:!!this.probed,footPerManSecond:manSec?r4(R.foot/manSec):null,footExpPerManSecond:manSec?r3(R.footExp/manSec):null},
   /* `body` only where men have one (6.1 Move), so a recording with the body off reads as 6.0's did */
   stuck:{manSeconds:this.stuck.manSeconds,...(this.stuck.bodies?{body:this.stuck.body}:{}),intervals:this.ev.stuck.n,over10:rows(this.ev.stuck.toJSON()).filter(r=>r.t1-r.t0>10).length},
   nan:this.nan,
   zombies:{steps:this.zomb.steps,maxAlive:this.zomb.maxAlive,pairSteps:this.zomb.pairSteps,over2:this.zomb.over2,longest:r3(this.zomb.longest)},
   fire:{shots:sh.n,atMen,onTarget:onT,hitShare:atMen?r4(onT/atMen):null,underFire:{n:uf,on:ufOn,share:uf?r4(ufOn/uf):null},calm:{n:calm,on:calmOn,share:calm?r4(calmOn/calm):null},
    atInfected:atZ,onInfected:onZ,hitShareInfected:atZ?r4(onZ/atZ):null,area:{n:area,withGun:areaD.length,gunDP50:r3(quantile(areaD,.5))},
    struck:anyHit,friendly:ffHits,hitsAll:this.ev.hits.n,crackSegments:this.crackSegments},
   ears:{startles:this.ev.startles.n,felt:this.ev.felt.n,ear:this.ev.ear.n,cracks:this.ev.cracks.n,fixes:this.ev.fixes.n,fixErrFirerP50:r3(quantile(fx,.5)),
    sights:this.ev.sights.n,firstContact:this.firstContact,suppOver30:this.ev.supp.c[2].filter(l=>l===.3).length,suppOver65:this.ev.supp.c[2].filter(l=>l===.65).length},
   vitals:{end:fin}
  };
 }
 tables(){const o={};for(const k in this.ev)o[k]=this.ev[k].toJSON();return o;}
 /* `i` is the step's number in the recording; the battle's tick is i + tickOff (the crowding pass runs on ticks
    that are multiples of six). */
 kinJSON(){return this.kin.map(k=>({id:k.id,team:k.team,ord:k.ord,tickOff:this.tickOff??0,i:k.i,x:k.x,y:k.y,f:k.f,h:k.h,post:k.post,placed:k.placed,foot:k.foot,extra:k.extra}));}
}
/* What became of every side, and of every wounded man. */
function outcomeOf(s,rec){
 const sides=[0,1].map(team=>{let men=0,standing=0,incap=0,dead=0,aboard=0,wounded=0;
  for(const u of s.units){if(u.zombie||u.team!==team)continue;men++;if(!u.alive){if(isDead(u))dead++;else aboard++;}else if(u.incapacitated)incap++;else standing++;if(u.wounds&&u.wounds.length)wounded++;}
  return{men,standing,incap,dead,aboard,wounded};});
 let zs=0,za=0;for(const u of s.units)if(u.zombie){zs++;if(u.alive)za++;}
 const first=new Map();if(rec){const w=rec.ev.wounds;for(let i=0;i<w.n;i++){const m=w.get(i,'man');if(!first.has(m))first.set(m,w.get(i,'t'));}}
 const wounded=new Table(['man','team','wounds','treated','dead','incap','firstT']);
 for(const u of s.units)if(!u.zombie&&u.wounds&&u.wounds.length)wounded.add(u.id,u.team,u.wounds.length,u.wounds.some(w=>w&&w.treated)?1:0,isDead(u)?1:0,u.alive&&u.incapacitated?1:0,first.get(u.id)??null);
 return{result:s.result||null,time:r3(s.time),sides,zombies:{fielded:zs,alive:za,down:zs-za},casualtyStats:s.casualtyStats||null,stats:s.stats||null,wounded:wounded.toJSON()};
}

/* ---- the jobs (one per child process) -------------------------------------------------------------------------- */
function stepStats(ms){ms.sort((a,b)=>a-b);const n=ms.length;return n?{mean:r3(ms.reduce((a,b)=>a+b,0)/n),p50:r3(ms[Math.floor(n*.5)]),p95:r3(ms[Math.floor(n*.95)]),max:r3(ms[n-1])}:null;}
function runBattle(S,job,probed){
 const settings=CASES[job.case]||JSON.parse(job.case);
 S.settings=JSON.parse(JSON.stringify(settings));
 const rec=new Recorder({light:!!job.light,dt:DT});rec.probed=probed;
 REC.cur=rec;
 const t0=Date.now();
 const s=new S(+job.seed);s.setAutoplay(true);
 const setupMs=Date.now()-t0;
 rec.attach(s);
 const dg=digester(s),ms=[];
 const steps=Math.round((job.cap||job.secs)*30);
 const men0=s.units.filter(u=>!u.zombie).length;
 let i=0;const t1=Date.now();
 for(;i<steps&&!s.result;i++){
  const a=process.hrtime.bigint();s.step(DT);ms.push(Number(process.hrtime.bigint()-a)/1e6);
  rec.afterStep();
  if(i%CHECK_EVERY===CHECK_EVERY-1)dg.check();
 }
 const wallMs=Date.now()-t1;
 REC.cur=null;
 const metrics=rec.finish();
 return{head:{kind:job.cap?'ends':'battle',case:job.case,seed:+job.seed,secs:job.secs||null,cap:job.cap||null,settings,steps:i,simTime:r3(s.time),
  result:s.result||null,ended:!!s.result,setupMs,wallMs,stepMs:stepStats(ms),men:{start:men0,end:s.units.filter(u=>!u.zombie).length},
  manSteps:rec.k.manSteps,digest:dg.out.join(' ')},
  metrics,outcome:outcomeOf(s,rec),events:rec.tables(),series:rec.series.toJSON(),vitals:rec.vitals?rec.vitals.toJSON():null,kin:job.light?null:rec.kinJSON()};
}
const SKILL_KEYS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];
function rangeMan(id,level){const skills={};for(const k of SKILL_KEYS)skills[k]=level;return{id,name:'Level '+level,skills,traits:{caution:.5,composure:.5,discipline:.5,empathy:.5}};}
function runDepot(S,job,probed){
 const C=globalThis.CinderCampaign,set=SETS[job.set].depot,drills=[];
 const shots=[],hits=[];
 for(let seed=1;seed<=set.seeds;seed++)for(const practice of set.practices){
  const spec={id:'B'+seed+practice,kind:'range',practice,label:practice,seed:7000+seed*101+set.practices.indexOf(practice),night:practice==='night',
   men:set.levels.map(l=>rangeMan('L'+Math.round(l*100),l))};
  const saved=S.settings;
  S.settings=C.drillSettings(spec);
  const rec=new Recorder({light:true,dt:1/60});rec.probed=probed;REC.cur=rec;
  const t0=Date.now();
  const s=new S(spec.seed);s.setAutoplay(true);rec.attach(s);
  const limit=(s.operationLimit||300)+10;
  for(let i=0;i<limit*60&&!s.result;i++){s.step(1/60);rec.afterStep();}
  if(!s.result&&s.finishDrill)s.finishDrill('Time.');
  REC.cur=null;S.settings=saved;
  const out=s.drillOutcome?s.drillOutcome():null;
  const metrics=rec.finish();
  drills.push({seed,practice,drillSeed:spec.seed,wallMs:Date.now()-t0,simTime:r3(s.time),duration:out?r3(out.duration):null,
   men:out&&out.men?out.men.map(m=>({id:m.id,level:+String(m.id).slice(1)/100,mean:m.mean??null,best:m.best??null,groups:m.groups?m.groups.map(g=>g.size):null,
    hits:m.hits??null,exposures:m.exposures??null,shots:m.shots??null,firstShot:m.firstShot??null,score:C.drillScore?C.drillScore(out,m):null})):null,
   fire:metrics.fire,nan:metrics.nan});
  shots.push({seed,practice,shots:rec.ev.shots.toJSON()});hits.push({seed,practice,hits:rec.ev.hits.toJSON()});
 }
 const nan=drills.reduce((a,d)=>a+d.nan.count,0);
 return{head:{kind:'depot',case:'depot',seed:0,set:job.set,drills:drills.length,simTime:r3(sum(drills.map(d=>d.simTime)))},
  metrics:{nan:{count:nan,first:(drills.find(d=>d.nan.first)||{nan:{}}).nan.first||null},fire:{shots:sum(drills.map(d=>d.fire.shots)),atMen:sum(drills.map(d=>d.fire.atMen)),onTarget:sum(drills.map(d=>d.fire.onTarget))}},
  outcome:{drills},events:{shots,hits}};
}
function runCampaign(S,job,probed){
 const C=globalThis.CinderCampaign,set=SETS[job.set].campaign;
 const c=C.newCampaign({seed:+job.seed,strength:set.strength});
 const ops=[];let error=null,nan=0,nanFirst=null;
 try{
  for(let op=0;op<set.ops;op++){
   const st=C.operationSettings(c);
   S.settings={...st,campaignState:c};
   const rec=new Recorder({light:true,dt:DT});rec.probed=probed;REC.cur=rec;
   const t0=Date.now();
   const s=new S((c.seed+c.operation*7919)>>>0);s.setAutoplay(true);rec.attach(s);
   let i=0;for(;i<set.cap*30&&!s.result;i++){s.step(DT);rec.afterStep();}
   REC.cur=null;
   const metrics=rec.finish();nan+=metrics.nan.count;nanFirst=nanFirst||metrics.nan.first;
   const out=s.campaignOutcome();
   const states={};for(const m of out.soldiers||[])states[m.state]=(states[m.state]||0)+1;
   const before={operation:c.operation,front:c.front,available:C.available(c).length};
   C.applyOutcome(c,out);
   ops.push({op,settings:{mode:st.mode,scenario:st.scenario||null,mapSize:st.mapSize,squads:st.squads,kind:c.operationKind||null},
    units:s.units.length,result:s.result||null,capped:!s.result,simTime:r3(s.time),wallMs:Date.now()-t0,
    outcome:{result:out.result,states,enemyKilled:out.enemyKilled??null,enemyCaptured:out.enemyCaptured??null,expenditure:out.expenditure||null},
    before,after:{operation:c.operation,front:c.front,available:C.available(c).length,history:(c.history||[]).length},
    metrics:{fire:metrics.fire,routes:metrics.routes,stuck:metrics.stuck},outcomeSides:outcomeOf(s,rec).sides,shots:rec.ev.shots.toJSON(),hits:rec.ev.hits.toJSON()});
  }
 }catch(e){error=String(e&&e.stack||e).split('\n').slice(0,6).join('\n');}
 return{head:{kind:'campaign',case:'campaign',seed:+job.seed,set:job.set,ops:ops.length,planned:set.ops,completes:!error&&ops.length===set.ops,error},
  metrics:{nan:{count:nan,first:nanFirst}},outcome:{ops:ops.map(o=>({...o,shots:undefined,hits:undefined}))},events:{ops:ops.map(o=>({op:o.op,shots:o.shots,hits:o.hits}))}};
}
function child(job){
 const t0=Date.now();
 const {S,probed}=loadTree(job.tree,true);
 const loadMs=Date.now()-t0;
 const has=install(S);
 const sw=applySwitches(S,job.off);
 const body=job.kind==='depot'?runDepot(S,job,probed):job.kind==='campaign'?runCampaign(S,job,probed):runBattle(S,job,probed);
 const rec={format:FORMAT,...body.head,tree:job.tree,stage:job.stage,variant:job.variant,switchesFound:sw.found,switchedOff:sw.off,
  loadMs,wrapped:has,probed,kinPaths:KIN_PATHS,metrics:body.metrics,outcome:body.outcome,events:body.events,series:body.series||null,vitals:body.vitals||null,kin:body.kin||null};
 fs.mkdirSync(path.dirname(job.out),{recursive:true});
 fs.writeFileSync(job.out,zlib.gzipSync(JSON.stringify(rec)));
 return summaryOf(rec,path.basename(job.out));
}
/* A recording's head, metrics and outcome: what the manifest keeps. */
function summaryOf(rec,file){
 const o={file};
 for(const k in rec)if(!['events','series','vitals','kin'].includes(k))o[k]=rec[k];
 if(o.outcome&&o.outcome.wounded){const w=rows(o.outcome.wounded);o.outcome={...o.outcome,wounded:undefined,
  woundedSummary:{n:w.length,treated:w.filter(r=>r.treated).length,treatedDead:w.filter(r=>r.treated&&r.dead).length,untreatedDead:w.filter(r=>!r.treated&&r.dead).length}};}
 return o;
}
/* A battle with nothing watching it, loaded as the harness loads it: its digest. */
function plain(tree,cs,seed,secs,off){
 const html=fs.readFileSync(path.join(tree,'index.html'),'utf8');
 for(const [,f] of html.matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(tree,f));}
 const S=globalThis.CinderSim.Simulation;const sw=applySwitches(S,off);
 S.settings=JSON.parse(JSON.stringify(CASES[cs]||JSON.parse(cs)));
 const s=new S(+seed);s.setAutoplay(true);const dg=digester(s);
 const steps=Math.round(+secs*30);let i=0;
 for(;i<steps&&!s.result;i++){s.step(DT);if(i%CHECK_EVERY===CHECK_EVERY-1)dg.check();}
 return{case:cs,seed:+seed,secs:+secs,steps:i,result:s.result||null,switchedOff:sw.off,digest:dg.out.join(' ')};
}

/* ---- recording a tree ------------------------------------------------------------------------------------------ */
function jobsFor(tree,root,stage,setName,variants,only){
 const set=SETS[setName],jobs=[];
 for(const [variant,off] of variants){
  const dir=path.join(root,stage,variant);
  const base={tree,stage,variant,off,set:setName};
  for(const b of set.battles)for(let seed=1;seed<=b.seeds;seed++)
   jobs.push({...base,kind:'battle',case:b.case,seed,secs:b.secs,out:path.join(dir,b.case+'-s'+seed+'-'+b.secs+'.json.gz'),cost:COST[b.case]||10});
  for(const b of set.ends)for(let seed=1;seed<=b.seeds;seed++)
   jobs.push({...base,kind:'ends',case:b.case,seed,cap:b.cap,light:true,out:path.join(dir,'ends-'+b.case+'-s'+seed+'-'+b.cap+'.json.gz'),cost:COST['ends_'+b.case]||30});
  if(set.depot)jobs.push({...base,kind:'depot',out:path.join(dir,'depot.json.gz'),cost:COST.depot});
  for(const seed of set.campaign?set.campaign.seeds:[])jobs.push({...base,kind:'campaign',seed,out:path.join(dir,'campaign-s'+seed+'.json.gz'),cost:COST.campaign});
 }
 return jobs.filter(j=>!only||new RegExp(only).test(path.basename(j.out))).sort((a,b)=>b.cost-a.cost);
}
function runJobs(jobs,par,onDone){
 return new Promise(resolve=>{
  let next=0,running=0,done=0;
  if(!jobs.length)return resolve();
  const launch=()=>{
   while(running<par&&next<jobs.length){
    const j=jobs[next++];running++;
    const ch=spawn(process.execPath,['--max-old-space-size=4096',__filename,'child',JSON.stringify(j)],{stdio:['ignore','pipe','pipe']});
    let out='',err='';ch.stdout.on('data',d=>out+=d);ch.stderr.on('data',d=>err+=d);
    ch.on('close',code=>{
     running--;done++;
     let row;try{row=JSON.parse(out.trim().split('\n').pop());}catch(e){row={file:path.basename(j.out),error:(err||out).split('\n').slice(-14).join('\n'),code};}
     onDone(j,row,done,jobs.length);
     if(done===jobs.length)resolve();else launch();
    });
   }
  };
  launch();
 });
}
async function record(argv){
 const a=args(argv);
 /* A full battery is about 8 MB a variant: it is written where it is asked for, never into a tree by default. */
 if(!a._[0]||!a.out||a.out===true)throw new Error('record <tree> --out=<root> is needed (recordings are kept outside the tree)');
 const tree=path.resolve(a._[0]),root=path.resolve(a.out),stage=a.stage||editionOf(tree)||'stage';
 const setName=a.set||'full',par=+(a.par||4);
 if(!SETS[setName])throw new Error('no set '+setName);
 const variants=[];
 if(!a['no-on'])variants.push(['on',[]]);
 if(a.off&&a.off!==true)variants.push(['off',String(a.off).split(',').filter(Boolean)]);
 if(a.alloff)variants.push(['alloff','all']);
 let jobs=jobsFor(tree,root,stage,setName,variants,a.only);
 const manifests={};for(const [v] of variants)manifests[v]=readManifest(path.join(root,stage,v))||{};
 if(a.resume)jobs=jobs.filter(j=>{const m=manifests[j.variant][path.basename(j.out)];return!(m&&!m.error&&fs.existsSync(j.out));});
 const t0=Date.now();
 console.log('battery61: '+jobs.length+' jobs on '+tree+' -> '+path.join(root,stage)+' ('+setName+', '+par+' at a time)');
 await runJobs(jobs,par,(j,row,done,n)=>{
  manifests[j.variant][path.basename(j.out)]=row;
  writeManifest(path.join(root,stage,j.variant),manifests[j.variant]);
  console.log(String(done).padStart(3)+'/'+n+' '+j.variant.padEnd(6)+' '+path.basename(j.out).padEnd(34)+(row.error?' ERROR '+row.error.split('\n')[0]:' '+(row.wallMs!=null?row.wallMs+' ms':'')+(row.result?' '+row.result:'')));
 });
 const first=Object.values(manifests).flatMap(m=>Object.values(m)).find(r=>r&&!r.error);
 const meta={format:FORMAT,stage,tree,head:headOf(tree),edition:editionOf(tree),set:setName,
  variants:Object.fromEntries(variants.map(([v,off])=>[v,off==='all'?SWITCHES:off])),switchesFound:first?first.switchesFound:null,
  probed:first?first.probed:null,node:process.version,recordedAt:new Date().toISOString(),wallMs:Date.now()-t0};
 const old=(()=>{try{return JSON.parse(fs.readFileSync(path.join(root,stage,'meta.json'),'utf8'));}catch(e){return null;}})();
 if(old&&old.variants)meta.variants={...old.variants,...meta.variants};
 fs.mkdirSync(path.join(root,stage),{recursive:true});
 fs.writeFileSync(path.join(root,stage,'meta.json'),JSON.stringify(meta,null,1));
 const bad=Object.values(manifests).flatMap(m=>Object.values(m)).filter(r=>r.error).length;
 console.log('battery61: done in '+Math.round((Date.now()-t0)/1000)+' s'+(bad?', '+bad+' failed':''));
 return bad?1:0;
}
function readManifest(dir){try{return JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));}catch(e){return null;}}
function writeManifest(dir,m){fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(m));}

/* ---- reading a recorded stage ---------------------------------------------------------------------------------- */
/* open(<root>/<stage>): the stage's meta, its variants, their runs (manifest rows) and the recordings themselves. */
function open(dir){
 dir=path.resolve(dir);
 let meta=null;try{meta=JSON.parse(fs.readFileSync(path.join(dir,'meta.json'),'utf8'));}catch(e){}
 const variants={};
 for(const v of fs.existsSync(dir)?fs.readdirSync(dir):[]){const m=readManifest(path.join(dir,v));if(m)variants[v]=m;}
 const cache=new Map();
 const st={dir,meta,variants:Object.keys(variants),
  has:v=>!!variants[v],
  /* Manifest rows of a variant, filtered by any of {kind, case, seed, secs}. */
  runs(v,f){const m=variants[v];if(!m)return[];return Object.values(m).filter(r=>!f||Object.keys(f).every(k=>r[k]===f[k])).sort((a,b)=>String(a.case).localeCompare(String(b.case))||(a.seed-b.seed));},
  errors(v){return Object.values(variants[v]||{}).filter(r=>r.error);},
  /* The whole recording of a run (a manifest row or a file name). */
  load(v,r){const file=typeof r==='string'?r:r.file,k=v+'/'+file;if(cache.has(k))return cache.get(k);
   const rec=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir,v,file))).toString('utf8'));if(cache.size>24)cache.delete(cache.keys().next().value);cache.set(k,rec);return rec;}
 };
 return st;
}
/* A sampled man's motion, step by step, from his kinematic columns: speed (m/s), |a| (m/s^2, null across a
   placement, a teleport, a crowding step or a gap), trunk and head rates (rad/s), and the columns as recorded. */
function kinematics(rec,man){
 const dt=rec.kind==='depot'?1/60:DT,out=[];
 for(const k of man?[man]:rec.kin||[]){
  const n=k.i.length,speed=new Array(n).fill(null),acc=new Array(n).fill(null),trunk=new Array(n).fill(null),head=new Array(n).fill(null);
  for(let j=1;j<n;j++){
   if(k.i[j]!==k.i[j-1]+1||!k.foot[j]||!k.foot[j-1])continue;
   const dx=k.x[j]-k.x[j-1],dy=k.y[j]-k.y[j-1],d=Math.hypot(dx,dy);if(d>1.5)continue;
   speed[j]=d/dt;trunk[j]=Math.abs(wrapA(k.f[j]-k.f[j-1]))/dt;head[j]=Math.abs(wrapA(k.h[j]-k.h[j-1]))/dt;
   const tick=k.i[j]+(k.tickOff||0);
   if(j>1&&speed[j-1]!=null&&!k.placed[j]&&!k.placed[j-1]&&tick%6!==0&&(tick-1)%6!==0){
    const vx=dx/dt,vy=dy/dt,px=(k.x[j-1]-k.x[j-2])/dt,py=(k.y[j-1]-k.y[j-2])/dt;acc[j]=Math.hypot(vx-px,vy-py)/dt;}
  }
  out.push({id:k.id,team:k.team,i:k.i,speed,acc,trunk,head,cols:k});
 }
 return man?out[0]:out;
}

/* ---- the report ------------------------------------------------------------------------------------------------ */
/* The key figures of a variant's runs of one case, averaged over the seeds. */
function keyFigures(rs){
 const ok=rs.filter(r=>!r.error);if(!ok.length)return null;
 const m=f=>mean(ok.map(f)),S_=f=>sum(ok.map(f));
 const manSec=S_(r=>(r.manSteps||0)*DT);
 const atMen=S_(r=>r.metrics.fire?r.metrics.fire.atMen:0),onT=S_(r=>r.metrics.fire?r.metrics.fire.onTarget:0);
 const uf=S_(r=>r.metrics.fire&&r.metrics.fire.underFire?r.metrics.fire.underFire.n:0),ufOn=S_(r=>r.metrics.fire&&r.metrics.fire.underFire?r.metrics.fire.underFire.on:0);
 const calm=S_(r=>r.metrics.fire&&r.metrics.fire.calm?r.metrics.fire.calm.n:0),calmOn=S_(r=>r.metrics.fire&&r.metrics.fire.calm?r.metrics.fire.calm.on:0);
 const k=r=>r.metrics.kin||{};
 const clean=S_(r=>k(r).clean||0);
 const cas=r=>r.outcome&&r.outcome.sides?sum(r.outcome.sides.map(s=>s.dead+s.incap)):0;
 return{runs:ok.length,men:r3(m(r=>r.men?r.men.start:null)),msStep:r3(m(r=>r.stepMs?r.stepMs.mean:null)),ended:ok.filter(r=>r.ended).length,
  shots:r3(m(r=>r.metrics.fire?r.metrics.fire.shots:null)),hitShare:atMen?r4(onT/atMen):null,hitUnderFire:uf?r4(ufOn/uf):null,hitCalm:calm?r4(calmOn/calm):null,
  casualties:r3(m(cas)),roundsPerCas:(()=>{const c=S_(cas);return c?r3(S_(r=>r.metrics.fire?r.metrics.fire.shots:0)/c):null;})(),
  searchesPerManS:manSec?r4(S_(r=>r.metrics.routes?r.metrics.routes.foot:0)/manSec):null,expPerManS:manSec?r3(S_(r=>r.metrics.routes?r.metrics.routes.footExp:0)/manSec):null,
  stuckManS:r3(m(r=>r.metrics.stuck?r.metrics.stuck.manSeconds:null)),
  jumpsPer1k:clean?r3(1000*S_(r=>k(r).jumpVec12||0)/clean):null,jumpsScalPer1k:clean?r3(1000*S_(r=>k(r).jumpScal12||0)/clean):null,
  speedP50:r3(m(r=>histQ(k(r).speed,.5))),speedP90:r3(m(r=>histQ(k(r).speed,.9))),
  pinnedEvents:r3(m(r=>r.metrics.ears?r.metrics.ears.suppOver65:null)),startles:r3(m(r=>r.metrics.ears?r.metrics.ears.startles:null)),
  felt:r3(m(r=>r.metrics.ears?r.metrics.ears.felt:null)),fixes:r3(m(r=>r.metrics.ears?r.metrics.ears.fixes:null)),fixErrP50:r3(m(r=>r.metrics.ears?r.metrics.ears.fixErrFirerP50:null)),
  contact:r3(m(r=>{const fc=r.metrics.ears&&r.metrics.ears.firstContact?r.metrics.ears.firstContact.filter(x=>x!=null):[];return fc.length?Math.min(...fc):null;})),
  fatigueEnd:r3(m(r=>r.metrics.vitals?mean(r.metrics.vitals.end.map(e=>e.fatMean)):null)),bpmEnd:r3(m(r=>r.metrics.vitals?mean(r.metrics.vitals.end.map(e=>e.bpmMean)):null)),
  hitShareInfected:(()=>{const a=S_(r=>r.metrics.fire&&r.metrics.fire.atInfected||0);return a?r4(S_(r=>r.metrics.fire.onInfected||0)/a):null;})(),
  areaShots:r3(m(r=>r.metrics.fire&&r.metrics.fire.area?r.metrics.fire.area.n:null)),areaGunDP50:r3(m(r=>r.metrics.fire&&r.metrics.fire.area?r.metrics.fire.area.gunDP50:null)),
  /* Of the wounded, the share who died, treated and not (the manifest's woundedSummary). */
  diedTreated:(()=>{const w=ok.map(r=>r.outcome&&r.outcome.woundedSummary).filter(Boolean),n=sum(w.map(x=>x.treated));return n?r3(sum(w.map(x=>x.treatedDead))/n):null;})(),
  diedUntreated:(()=>{const w=ok.map(r=>r.outcome&&r.outcome.woundedSummary).filter(Boolean),n=sum(w.map(x=>x.n-x.treated));return n?r3(sum(w.map(x=>x.untreatedDead))/n):null;})(),
  zombiePairsOver2:S_(r=>r.metrics.zombies?r.metrics.zombies.over2:0),nan:S_(r=>r.metrics.nan?r.metrics.nan.count:0)};
}
const FIG_ORDER=['runs','men','msStep','ended','shots','hitShare','hitUnderFire','hitCalm','hitShareInfected','areaShots','areaGunDP50','casualties','roundsPerCas',
 'diedTreated','diedUntreated','searchesPerManS','expPerManS','stuckManS','jumpsPer1k','jumpsScalPer1k','speedP50','speedP90','pinnedEvents','startles','felt','fixes',
 'fixErrP50','contact','fatigueEnd','bpmEnd','zombiePairsOver2','nan'];
/* The figures most stages are judged on, for the wide table (a row a case and a variant). */
const WIDE=['men','msStep','shots','hitShare','hitUnderFire','casualties','roundsPerCas','searchesPerManS','expPerManS','stuckManS','jumpsPer1k','speedP50','speedP90',
 'pinnedEvents','fixes','contact','fatigueEnd','bpmEnd'];
function report(argv){
 const a=args(argv),stages=[open(a._[0])];if(a.vs&&a.vs!==true)stages.push(open(a.vs));
 const cols=[];for(const st of stages)for(const v of st.variants)cols.push({label:(st.meta&&st.meta.stage||path.basename(st.dir))+'/'+v,st,v});
 const groups=new Map();
 for(const c of cols)for(const r of c.st.runs(c.v))if(r.kind==='battle'||r.kind==='ends'){const g=r.kind==='ends'?'ends '+r.case:r.case+' '+r.secs+' s';if(!groups.has(g))groups.set(g,true);}
 const groupOf=r=>r.kind==='ends'?'ends '+r.case:r.case+' '+r.secs+' s';
 if(a.wide){
  console.log('\n| case | stage | '+WIDE.join(' | ')+' |');console.log('|---|---|'+WIDE.map(()=>'---').join('|')+'|');
  for(const g of groups.keys())for(const c of cols){const f=keyFigures(c.st.runs(c.v).filter(r=>(r.kind==='battle'||r.kind==='ends')&&groupOf(r)===g));
   if(f)console.log('| '+g+' | '+c.label+' | '+WIDE.map(k=>f[k]!=null?f[k]:'–').join(' | ')+' |');}
 }
 else for(const g of groups.keys()){
  console.log('\n### '+g+'\n');
  console.log('| figure | '+cols.map(c=>c.label).join(' | ')+' |');console.log('|---|'+cols.map(()=>'---').join('|')+'|');
  const figs=cols.map(c=>keyFigures(c.st.runs(c.v).filter(r=>(r.kind==='ends'?'ends '+r.case:r.case+' '+r.secs+' s')===g)));
  for(const f of FIG_ORDER)console.log('| '+f+' | '+figs.map(x=>x&&x[f]!=null?x[f]:'–').join(' | ')+' |');
 }
 for(const c of cols){
  const dep=c.st.runs(c.v,{kind:'depot'})[0];
  if(dep){const rec=c.st.load(c.v,dep);console.log('\n### depot, '+c.label+'\n');
   const by={};for(const d of rec.outcome.drills)for(const m of d.men||[]){const k=d.practice+' '+m.level;(by[k]||(by[k]=[])).push(m);}
   console.log('| practice, level | mean group cm | hits / exposures | first round s | score |');console.log('|---|---|---|---|---|');
   for(const k of Object.keys(by).sort()){const l=by[k];console.log('| '+k+' | '+(r3(mean(l.map(m=>m.mean)))??'–')+' | '+(sum(l.map(m=>m.hits||0))+' / '+sum(l.map(m=>m.exposures||0)))+' | '+(r3(mean(l.map(m=>m.firstShot)))??'–')+' | '+(r3(mean(l.map(m=>m.score)))??'–')+' |');}}
  const camp=c.st.runs(c.v,{kind:'campaign'});
  for(const r of camp){console.log('\n### campaign s'+r.seed+', '+c.label+': '+(r.completes?'completes':'DOES NOT COMPLETE '+(r.error||'')));
   for(const o of r.outcome.ops||[])console.log('- op '+o.op+': '+o.settings.mode+' '+o.settings.mapSize+' m, '+o.units+' units, '+(o.result||'capped at '+o.simTime+' s')+'; states '+JSON.stringify(o.outcome.states)+'; front '+o.before.front+' -> '+o.after.front);}
 }
}

/* ---- command line ---------------------------------------------------------------------------------------------- */
if(require.main===module){
 const [cmd,...rest]=process.argv.slice(2);
 if(cmd==='child'){const job=JSON.parse(rest[0]);console.log(JSON.stringify(child(job)));}
 else if(cmd==='record')record(rest).then(code=>process.exit(code),e=>{console.error(e);process.exit(2);});
 else if(cmd==='plain'){const a=args(rest);console.log(JSON.stringify(plain(path.resolve(a._[0]),a._[1],a._[2],a._[3],a.off===true?[]:a.off==='all'?'all':String(a.off||'').split(',').filter(Boolean))));}
 else if(cmd==='report')report(rest);
 else{console.log('usage: node tests/battery61.cjs record <tree> --out=<root> --stage=<name> [--off=a,b] [--alloff] [--set=full|quick] [--par=4] [--only=re] [--resume]\n'+
  '       node tests/battery61.cjs report <root>/<stage> [--vs=<root>/<stage>] [--wide]\n       node tests/battery61.cjs plain <tree> <case> <seed> <seconds> [--off=a,b]');process.exit(cmd?2:0);}
}
module.exports={FORMAT,DT,SWITCHES,SETS,CASES,KIN_PATHS,open,rows,kinematics,keyFigures,histQ,quantile,mean,sum,record,plain,jobsFor,summaryOf,
 stats:{mean,sum,quantile,histQ}};
