/* GENERATED from src/duel-yard.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The duel yard (MELEE-M1A-REVISED.md item 5: mode-duel.js, extended). Owner: M (the M1a build gave the yard to M;
   hands-0's stub named P). Under S.meleeModel; wraps mode-duel.js's setup and edits none of it.

   Pick any two fighters — body, skill, weapon, nerve, and who they are — and watch them in slow motion, the log narrating
   each exchange (melee-log.js writes each as a CLOSE QUARTERS line while the yard is open). The place to judge
   whether a claymore feels like a claymore. Nothing scripted: the two fight with the same model as everywhere else (the
   contact engine, melee-contact.js: against one of them, and here man against man too, each blow timed and physical;
   reading a blow and parrying it are M1b's, which the yard's first line says).

   THE BODY is a real one: a man of the population his side draws from (physique.js S.bodyDraw: soldiers today's US
   Army, officers US police, townsmen the US civilian population), the one nearest the stature, mass, strength and
   fitness asked for among a few hundred of that population's own draws (each drawn with the yard's own dice; never a
   standard man scaled). What he is asked for and what he got are both in the yard's first line.

   THE CONTRACT (hands-0's, kept):
   S.settings.duelYard = {a: fighter, b: fighter, slow (time scale, 1 = real time), yard {w, h} (m)}
     fighter = {body {stature (m), mass (kg), strength (index, 1 the standard man), fitness (index), age, sex} | a preset
                name, skill {strikes, grappling, edged, stick, bayonet, reading: 0..1} | a preset name, weapon (an
                S.meleeObjects key: 'fist', 'kitchenknife', 'fireaxe', 'riflebutt', 'katanadeco', ...), nerve 0..1 | a
                preset name, side ('army'|'police'|'civilian'|'walker'|'runner'|'brute')}
   S.duelArms.yard                  the arm set mode-duel.js offers (the page's DUEL ARMS gains it)
   S.duelYardPresets                the bodies, skills, nerves and weapons the page offers
   P.duelYardSetup(spec)            makes the two fighters from a spec (called from setup when the settings carry
                                    duelYard, or DUEL ARMS is the yard, and S.meleeModel is on)
   sim.timeScale                    the yard's slow motion, for the page's frame (request i-m1 to the integrator: the
                                    frame's clock is `acc += elapsed * speed` in game.js; until it reads sim.timeScale,
                                    the page's own 0.5x is the slow motion). */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,clamp}=root.CinderSim,P=S.prototype;
const ML=S.meleeModel||(S.meleeModel={on:true});
/* Fair yard 6.7.1: two men asked for alike are alike (a body from the yard side's people, here) and look for each other
   from their own sides of the yard (mode-duel.js nearSide). Off, the yard is 6.7's (and 6.6's: 6.7 left it alone). */
const FAIR=S.duelFairModel||(S.duelFairModel={on:true});
for(const L of [S.meleeSwitches,S.livingSwitches||(S.livingSwitches=[])])if(L&&!L.includes('duelFairModel'))L.push('duelFairModel');
const on=()=>ML.on===true;

const PRESETS     =S.duelYardPresets={
 body:{
  slight:{label:'Slight · 1.63 m, 55 kg',stature:1.63,mass:55},
  average:{label:'Average · 1.76 m, 82 kg',stature:1.76,mass:82},
  big:{label:'Big · 1.90 m, 102 kg, strong',stature:1.90,mass:102,strength:1.25},
  heavy:{label:'Heavy · 1.80 m, 118 kg',stature:1.80,mass:118},
  wiry:{label:'Wiry · 1.78 m, 70 kg, fit',stature:1.78,mass:70,fitness:1.25}
 },
 /* §4.16's components (melee-mind.js reads them as p.cqc). */
 skill:{
  untrained:{label:'Never fought',strikes:.06,grappling:.05,edged:.05,stick:.06,bayonet:0,reading:.08},
  brawler:{label:'Brawler',strikes:.35,grappling:.25,edged:.1,stick:.2,bayonet:0,reading:.25},
  trained:{label:'Trained (combatives, a year)',strikes:.4,grappling:.45,edged:.3,stick:.35,bayonet:.35,reading:.4},
  expert:{label:'Expert (instructor, a fighter)',strikes:.75,grappling:.8,edged:.7,stick:.7,bayonet:.65,reading:.8},
  /* Steel 6.6: the period's own (EST). harness is armoured fencing (half-swording, the murder stroke, the gaps); bayonet
     stands for the spear's drill, stick for the staff weapons' */
  militia:{label:'Militia (a little spear drill)',strikes:.25,grappling:.2,edged:.15,stick:.3,bayonet:.3,reading:.2,harness:0},
  manatarms:{label:'Man-at-arms (trained in harness)',strikes:.45,grappling:.55,edged:.6,stick:.6,bayonet:.55,reading:.55,harness:.5},
  knight:{label:'Knight (trained from boyhood)',strikes:.6,grappling:.75,edged:.8,stick:.75,bayonet:.6,reading:.75,harness:.8},
  master:{label:'Master (one of the few)',strikes:.75,grappling:.9,edged:.92,stick:.85,bayonet:.7,reading:.92,harness:.92}
 },
 nerve:{shaky:{label:'Shaky',v:.2},steady:{label:'Steady',v:.5},cold:{label:'Cold',v:.85}},
 /* M1a's objects (melee-arms.js's keys): what an American town has, and a soldier's rifle */
 weapon:['fist','kitchenknife','combatknife','folder','machete','hatchet','fellingaxe','fireaxe','halligan','batwood','batalu','crowbar',
  'hammer','sledge','baton','riflebutt','bayonet','katana','katanadeco','spade','etool','golfclub'],
 side:{army:'A soldier',police:'An officer',civilian:'A townsman',walker:'One of them: a walker',runner:'One of them: a runner',brute:'One of them: a brute',
  /* (The trial) a frame of the Foundry, the battle's own (machines.js), of a series */
  foundry3:'A frame of the Foundry, series 3',foundry5:'A frame of the Foundry, series 5',foundry7:'A frame of the Foundry, series 7'}
};
if(S.duelArms&&!S.duelArms.yard)S.duelArms.yard={label:'The duel yard',weapon:'RIFLE',gun:null,magazines:0,arm:'knife',
 note:'Any two fighters: body, skill, weapon, nerve. Each exchange is written down as it happens.'};

/* ---- the body: the nearest real one ----------------------------------------------------------------------------------- */
function lcg(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function nearestBody(pop     ,want     ,seed     ){
 let best=null,bs=Infinity;
 const sex=want.sex==='F'?'F':'M',age=want.age!=null?want.age:null;
 for(let i=0;i<400;i++){
  const r=S.bodyDraw(pop,sex,age,lcg((seed^Math.imul(i+1,2654435761))>>>0));
  let e=0,d;
  if(want.stature){d=(r.stature-want.stature)/.015;e+=d*d;}
  if(want.mass){d=(r.mass-want.mass)/1.5;e+=d*d;}
  if(want.strength){d=(r.strength.index-want.strength)/.05;e+=d*d;}
  if(want.fitness){d=(r.fitness.index-want.fitness)/.05;e+=d*d;}
  if(e<bs){bs=e;best=r;}
 }
 return best;
}
const popOf=(side     )=>side==='police'?'police':side==='civilian'?'usCiv':side==='walker'||side==='runner'||side==='brute'?'usCiv':'us2012';

/* ---- one fighter ----------------------------------------------------------------------------------------------------- */
/* The menu's name for an object: the table's own, which tells a wall-hanger from a real katana (the fighter does not). */
function menuName(k     ){
 const o=S.meleeObjects&&S.meleeObjects[k];if(o&&o.name)return o.name;
 const e=S.meleeObjEst?S.meleeObjEst(k):null;return e?e.name[0].toUpperCase()+e.name.slice(1):k;
}
function arm(sim     ,u     ,f     ,i     ,men     ){
 /* a man of the register (notables.js), by name: his own skills, nerve, kit and face, whatever else is asked, and the body
    of his own height and weight among the real ones of his age (his strength and wind are that body's) */
 const N=f&&f.person&&S.notable?S.notable(f.person):null;
 if(N)f=Object.assign({side:'army',weapon:N.kit&&N.kit.weapon,dress:N.kit&&N.kit.dress},f,
  {body:{stature:N.body.stature,mass:N.body.mass,age:S.notableAge(N),sex:N.sex},skill:Object.assign({},N.cqc),nerve:N.composure});
 /* (The trial) a man carried from another battle (carry.ts S.carrySnap: the trial's course): himself, his person, his body
    and what is wrong with him; the yard draws him no body and gives him no skill but the one asked for */
 const CR=f&&f.carried&&S.carryPut&&!/^foundry/.test(f.side||'')?S.carryPut(sim,u,f.carried):false;
 if(CR){u.dead=false;u.alive=true;u.path=[];u.goal=null;}
 const p=sim.ensurePerson?sim.ensurePerson(u):u.person;
 const side=f.side||'army';
 /* who he is: the infected are one of them (zombies.js), the rest a man of that side */
 if(side==='walker'||side==='runner'||side==='brute'){
  const T=S.zombieTypes&&S.zombieTypes[side];
  if(T){u.zombie=side;u.zhp=T.hp;u.zhpMax=T.hp;u.hp=100;u.noFirearm=true;u.rounds=0;u.magazines=[];u.meleeArm=null;u.meleeObj=null;u.duelArm=PRESETS.side[side];}
 }else{
  /* a townsman has nothing of the army's on him: no plate carrier, no helmet (Steel 6.6: he was struck as if he wore them) */
  if(side==='civilian'){u.duelCivilian=true;u.armour=null;u.helmet=null;u.headgear='none';}
  if(side==='police')u.duelPolice=true;
 }
 /* (The trial) a frame of the Foundry: the battle's own frame, made as the Foundry's issue makes one (machines.js
    issueKit): plated, no man's armour or helmet, its body its series' (P.frameBody: mass, strength, its actuators' speed),
    so the body asked for is not drawn. It fights with its hands as a man does, through the same blows (Blows). */
 const FR=/^foundry([357])$/.exec(side);
 if(FR)S.makeFrame(sim,u,+FR[1]);
 /* the body */
 const want=FR||CR?null:typeof f.body==='string'?PRESETS.body[f.body]:f.body;
 if(want&&S.bodyDraw&&p){
  const rec=nearestBody(popOf(side),want,(sim.diceSeed|0)^(0x6a11+i*7919));
  if(rec){
   rec._p=u.person;rec._nm=p.name;rec._pk=p.portraitKey;rec._tf=u.turnedFrom;rec._pid=u.pid;
   u.physique=rec;u.duelBodyAsked=want;
  }
 }else if(men&&S.bodyDraw&&p&&!u.zombie&&!FR&&!CR){
  /* Fair yard 6.7.1: a man of a yard of men with no body asked for is a man of his yard side's people too, the first of
     his own draws. He kept the body his army drew for the battle, and the two armies draw from different people (blue's
     the North Sea coasts, 180.5 cm; red's Zarechye, 176.5 cm and lighter): two soldiers asked for alike were not alike,
     and the bigger, stronger man won two fights in three. */
  const rec=nearestBody(popOf(side),{},(sim.diceSeed|0)^(0x6a11+i*7919));
  if(rec){rec._p=u.person;rec._nm=p.name;rec._pk=p.portraitKey;rec._tf=u.turnedFrom;rec._pid=u.pid;u.physique=rec;}
 }
 if(u.zombie)return;
 /* the skill and the nerve: the close-combat record melee-mind.js reads, and the 6.1 exchange's own (handling,
    composure) so the old exchange fights him as he is */
 const sk=typeof f.skill==='string'?PRESETS.skill[f.skill]:f.skill;
 if(p&&sk){
  p.cqc=Object.assign({},p.cqc||{},sk);delete p.cqc.label;
  if(p.skills){const best=Math.max(sk.strikes||0,sk.edged||0,sk.stick||0,sk.bayonet||0);p.skills.handling=clamp(.2+.75*best,0,1);p.skills.fieldcraft=clamp(.2+.6*(sk.reading||0),0,1);}
 }
 const nerve=typeof f.nerve==='string'?(PRESETS.nerve[f.nerve]||{}).v:f.nerve;
 if(p&&nerve!=null){p.traits=p.traits||{};p.traits.composure=clamp(nerve,0,1);if(p.skills)p.skills.composure=clamp(nerve,0,1);}
 /* the weapon: no gun, the object in his hands (a rifle's butt or its bayonet is the rifle, emptied) */
 /* how he is dressed for the film (Hands 6.4.4): a black jacket and hakama, bare-headed, nothing on him but the sword */
 if(f.dress==='hakama'){u.duelDress='hakama';u.headgear='none';u.armour=null;u.helmet=null;}
 const key=f.weapon==='hands'||!f.weapon?'fist':f.weapon,est=S.meleeObjEst?S.meleeObjEst(key):null;
 u.rounds=0;u.reserveRounds=0;u.magazines=[];u.sidearm=false;u.primaryWeapon=null;u.activeSlot='primary';u.noFirearm=true;
 u.meleeObj=key==='fist'?null:key;u.meleeArm=est?est.arm:'hands';u.bayonetFixed=key==='bayonet';
 u.duelArm=key==='fist'?'hands':est?est.name:key;
 /* his skill with it, as the contact engine reads it (melee-arms.js: u.cqcSkill wins) */
 if(p&&p.cqc&&est&&p.cqc[est.comp]!=null)u.cqcSkill=p.cqc[est.comp];
 /* Steel 6.6: what he wears (harness.js) and a shield on his other arm (melee-steel.js) */
 /* a man of the period (a harness, a weapon or a shield of Steel's, a dagger at his belt): nothing of today's on him, and he
    carries what he holds and his clothes (3 kg, EST), not a rifleman's fighting load */
 const SK=S.meleeSteelKeys||[],period=!!(f.harness||f.shield||f.sidearm||SK.includes(key));
 if(period&&sim.harnessWear)sim.harnessWear(u,f.harness||'none');
 if(period){const m=(k     )=>k&&S.meleeObjects&&S.meleeObjects[k]?S.meleeObjects[k].phys.m||0:0;u.duelLoad=3+m(key==='fist'?null:key)+m(f.shield)+m(f.sidearm);}
 if(f.shield&&S.meleeObjects&&S.meleeObjects[f.shield]&&S.meleeObjects[f.shield].kind==='shield')u.meleeShield=f.shield;
 if(f.sidearm&&S.meleeObjects&&S.meleeObjects[f.sidearm])u.meleeSidearm=f.sidearm;
 /* the register's man is himself: his name, his face, his seven skills (notables.js) */
 if(N&&p){
  p.name=N.name;p.portraitKey=N.portraitKey;p.notable=N.key;u.notable=N.key;
  if(N.skills&&p.skills)for(const k in N.skills)p.skills[k]=N.skills[k];
  if(u.physique){u.physique._nm=N.name;u.physique._pk=N.portraitKey;}
 }
}

/* the Hold (hold.js, Steel 6.6) arms its waves of the dead as the yard arms its fighters */
S.duelYardArm=arm;

P.duelYardSetup=function(spec     ){
 if(!on()||!spec||this.scenario!=='duel')return null;
 /* a side's fighter may be a list (Duel 6.4.3): its men in the order the duel set them out, each armed as his own
    fighter; a list shorter than the side lends its last fighter to the rest */
 const cap=S.settings&&S.settings.duelYardCap||S.duelYardCap||8,list=(f     )=>Array.isArray(f)?(f.length?f.slice(0,cap):[{}]):[f||{}];
 const FA=list(spec.a),FB=list(spec.b);
 const A=this.units.filter((u     )=>u.team===0),B=this.units.filter((u     )=>u.team===1);
 const a=A[0],b=B[0];
 if(!a||!b)return null;
 /* the yard's size, when it asks for another */
 const Y=spec.yard;
 if(Y&&Y.w>=8&&Y.h>=8&&(Y.w!==this.map.w||Y.h!==this.map.h)){
  const w=Y.w,h=Y.h;
  this.map={w,h};this.objects=[];
  this.object(w/2,.6,w,1.2,3.2,'brick',900);this.object(w/2,h-.6,w,1.2,3.2,'brick',900);
  this.object(.6,h/2,1.2,h,3.2,'brick',900);this.object(w-.6,h/2,1.2,h,3.2,'brick',900);
  if(w>=16&&h>=12)this.object(w/2,h/2,1.4,1.4,1.9,'concrete',400);
  this.objects.forEach((o     ,i     )=>o.id=i);
  this.sectors=[{name:'YARD',x:w/2,y:h/2,id:0,control:0,owner:-1,weight:1,contested:false}];
  this.bases=[3.5,w-3.5];
  for(const [S_,x,y0] of [[A,4,h/2-1.5],[B,w-4,h/2+1.5]])S_.forEach((u     ,k     )=>{u.x=x;u.y=clamp(y0+(k-(S_.length-1)/2)*1.5,2,h-2);});
 }
 /* each man's own dice for his body: the first of each side as the two-man yard drew them, the rest after; a yard of men
    only (no infected on either side) gives a man with no body asked for one of his side's people (Fair yard 6.7.1) */
 const inf=(F     )=>F.some((f     )=>f&&(f.side==='walker'||f.side==='runner'||f.side==='brute'));
 const menOnly=FAIR.on&&!inf(FA)&&!inf(FB);
 A.forEach((u     ,k     )=>arm(this,u,FA[Math.min(k,FA.length-1)]||{},2*k,menOnly));
 B.forEach((u     ,k     )=>arm(this,u,FB[Math.min(k,FB.length-1)]||{},2*k+1,menOnly));
 this.duelYard=spec;
 this.timeScale=clamp(+spec.slow||1,.05,1);
 if(this.rebuildSpatial)this.rebuildSpatial();
 const line=(u     )=>{
  const p=u.person,bd=this.bodyOf?this.bodyOf(u):null;
  const who=u.zombie?'one of them, a '+u.zombie:(p?p.name:'a man');
  return who+(bd&&!bd.std?' ('+bd.stature.toFixed(2)+' m, '+Math.round(bd.mass)+' kg, strength '+bd.strength.index.toFixed(2)+')':'')+
   (u.zombie?'':' with '+(u.duelArm==='hands'?'his hands':'the '+u.duelArm));
 };
 /* men against men fight in the contact engine here (melee-contact.js meleeAttack): every blow timed and physical, but
    neither man yet reads the other's blow or parries it, and the yard says so (the 6.4 review) */
 const men=!a.zombie&&!b.zombie;
 if(A.length>1||B.length>1){
  const side=(L     ,k     )=>(k?'Red':'Blue')+' ('+L.length+'): '+L.map(line).join('; ');
  this.log('DUEL YARD',side(A,0)+'. Against '+side(B,1)+'.'+(this.timeScale<1?' Slow motion: '+this.timeScale+' of real time.':''));
  return{a,b,sides:[A,B]};
 }
 this.log('DUEL YARD',line(a)+' against '+line(b)+'.'+(this.timeScale<1?' Slow motion: '+this.timeScale+' of real time.':'')+
  (men?(S.meleeMenModel&&S.meleeMenModel.on?' Man against man: each reads the other\'s blow, meets it with what he holds or steps out of it, binds, and keeps his distance.':' Man against man: each blow is timed and physical, but neither man reads the other\'s blow or parries it (Hands 6.4.4\'s "Men against men" is switched off).'):''));
 return{a,b,sides:[A,B]};
};

/* ---- the page's panel: two fighters (browser only) -------------------------------------------------------------------- */
/* Read by the page's settings builder (operation-controls.js launchOperation: S.settings.duelYard), never by the battle,
   so the page's duel and a headless one with the same settings are the same duel (test-engine-60-parity.cjs). */
S.duelYardPanelSpec=()=>{const sel     =typeof document!=='undefined'?document.getElementById('duelArms'):null;return sel&&sel.value==='yard'?panelSpec():null;};
function panelSpec(){
 if(typeof document==='undefined')return null;
 const q=(id     )=>{const e     =document.getElementById(id);return e?e.value:null;};
 if(!document.getElementById('dyA_side'))return null;
 /* (Harness 6.8) and what he wears: one of harness.js's presets (none leaves him as he is); the Steel weapons are offered too */
 const f=(k     )=>{const o     ={side:q('dy'+k+'_side'),body:q('dy'+k+'_body'),skill:q('dy'+k+'_skill'),weapon:q('dy'+k+'_weapon'),nerve:q('dy'+k+'_nerve')},h=q('dy'+k+'_harness');
  if(h&&h!=='none')o.harness=h;return o;};
 return{a:f('A'),b:f('B'),slow:+(q('dy_slow')||1)};
}
function buildPanel(){
 if(typeof document==='undefined')return;
 const sel     =document.getElementById('duelArms');if(!sel||document.getElementById('duelYardPanel'))return;
 if(![...sel.options].some(o=>o.value==='yard')){const o=document.createElement('option');o.value='yard';o.textContent='The duel yard · any two fighters';sel.appendChild(o);}
 const opts=(obj     ,pick     )=>Object.entries     (obj).map(([k,v])=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+(v.label||v)+'</option>').join('');
 const steel=(S.meleeSteelKeys||[]).filter((k     )=>S.meleeObjects&&S.meleeObjects[k]&&S.meleeObjects[k].kind!=='shield'&&!PRESETS.weapon.includes(k));
 const wopts=(pick     )=>PRESETS.weapon.concat(steel).map((k     )=>'<option value="'+k+'"'+(k===pick?' selected':'')+'>'+menuName(k)+'</option>').join('');
 const HK=S.harnessPresetKeys||Object.keys(S.harnessPresets||{none:1}),HP=S.harnessPresets||{};
 const hopts=()=>HK.map((k     )=>'<option value="'+k+'"'+(k==='none'?' selected':'')+'>'+(HP[k]?HP[k].label:k)+'</option>').join('');
 const col=(k     ,side     ,body     ,skill     ,weapon     ,nerve     )=>'<div style="flex:1;min-width:0"><b>'+(k==='A'?'BLUE':'RED')+'</b>'+
  '<select id="dy'+k+'_side">'+opts(PRESETS.side,side)+'</select><select id="dy'+k+'_body">'+opts(PRESETS.body,body)+'</select>'+
  '<select id="dy'+k+'_skill">'+opts(PRESETS.skill,skill)+'</select><select id="dy'+k+'_weapon">'+wopts(weapon)+'</select>'+
  '<select id="dy'+k+'_nerve">'+opts(PRESETS.nerve,nerve)+'</select><select id="dy'+k+'_harness" title="What he wears (harness.js)">'+hopts()+'</select></div>';
 const box=document.createElement('div');box.id='duelYardPanel';box.style.cssText='display:none;margin:.3em 0;font-size:11px';
 box.innerHTML='<div style="display:flex;gap:6px">'+col('A','army','average','trained','riflebutt','steady')+col('B','walker','average','untrained','fist','steady')+'</div>'+
  '<label class="setup-label">SLOW MOTION<select id="dy_slow"><option value="1">Real time</option><option value="0.5">Half speed</option><option value="0.25" selected>A quarter</option><option value="0.1">A tenth</option></select></label>';
 const label=document.getElementById('duelArmsLabel');(label&&label.parentNode?label.parentNode:document.body).insertBefore(box,label?label.nextSibling:null);
 const sync=()=>{const sc     =document.getElementById('scenario');box.style.display=sel.value==='yard'&&(!sc||sc.value==='duel')?'block':'none';};
 sel.addEventListener('change',sync);const sc=document.getElementById('scenario');if(sc)sc.addEventListener('change',sync);sync();
}
if(typeof document!=='undefined'&&document.addEventListener){
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildPanel);else buildPanel();
}

/* ---- setup: the duel, then the yard's fighters ------------------------------------------------------------------------ */
const baseSetup=P.setup;
P.setup=function(){
 const r=baseSetup.apply(this,arguments);
 const st=S.settings||{};
 if(on()&&this.scenario==='duel'&&(st.duelYard||st.duelArms==='yard'))this.duelYardSetup(st.duelYard||{a:{side:'army',weapon:'riflebutt'},b:{side:'walker'},slow:.25});
 return r;
};
})(typeof globalThis!=='undefined'?globalThis:this);
