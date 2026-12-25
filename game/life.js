/* GENERATED from src/life.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the life of the place: the garrison and the town living their night; hearing, alarms, the officer, dogs
   (S.lifeModel, sim.life).

   Three trades 7.6 fought a garrison awake at its posts from the first second, an alarm that was one flag set by a
   trigger, help that came by a timer, and a `u.alert` that nothing read. A place at night is not like that. Here the
   other side is people with duties on a clock: the guard in its three reliefs, the corporal of the guard leading each
   relief round the posts, posts that answer the guardroom's checks, a patrol whose leader picks his round, the duty
   NCO and the orderly by the arms room, a company asleep in its bunks, the battery's duty crew, a drone crew, the
   dockers loading the barge under hooded lamps; and a town asleep, mostly, whose dogs are not.

   WHO IS A UNIT. A man awake and about is a unit (newInfantry, team 1; a townsman u.civilian and unarmed). A man asleep
   is a row: a record with his bed, his building and his person, and nothing the step has to think about (150 resting
   units cost the step 5.5 ms; a row costs nothing). He is made a unit at his bed when he wakes by the level of what
   reaches him, when one of ours comes within fifteen metres of his building, or when a round or a blast strikes his
   building near his room; and he goes back to being a row (parked, as a man aboard a vehicle is: extraction.js
   putAboard) when he is asleep again, or home and settled.

   HEARING (life.hear). Every sound of the battle is a level at a metre (sound-level.js); here it is heard per building:
   one level at each facade an event reaches, less the shell (closed brick 25 dB, a log house 20, an open or broken
   window 10: LIVING-PLAN's figures, town-contact.js), less a closed door to an inner room; against which each man in it
   holds his own threshold. Asleep, one draw of his own per event, six in ten at thirty decibels over the background
   (the town's calibrated rule, town-contact.js:672), moved by how deeply he sleeps and by what the sound means; awake,
   noticed from ten decibels over the background to certain at thirty (:673), the margin moved by how alert he is.
   Never through the sound field (P.eventLevelAt can stall on a loud source; measured on the airfield): the level
   function with the cell's coverage, events culled by their reach, coalesced to one a 16 m square a quarter of a
   second, and the steady sources (engines, rotors, the crane) polled a fifth of the buildings at a time. Low sounds
   carry further (0.001 dB a metre, ISO 9613-1 at 125-250 Hz) and over water better (EST).

   WHAT A MAN DOES (life.alarm). Each man's alarm 0..1, by what reached him: suspicious (.3) looks, puts his torch on and
   reports; alerted (.6) reports what and where, gets his weapon up, puts up a flare if he has one; fighting (.9) fights
   and shouts. A sentry's drill with a figure he cannot account for: "Стой, кто идёт?", "Стой, стрелять буду!", a
   warning shot upward (itself the guardroom's alarm), then fire. Reports go by the links men have (a field telephone,
   a radio, a voice, the exchange) with their delays, into the picture the guardroom and the duty officer hold. The
   chief of the guard sends the awake relief's pair to look at what is reported, and raises the alarm when the picture
   says the enemy is in the place; the company is woken by "Рота, подъём! Тревога!" and the siren at the level they
   reach, dresses, and queues at the arms-room door.

   THE OFFICER (life.hq). The duty officer plans from the picture only: the drone up over a report, the duty section to
   the place (in a lorry from the park over 400 m by road), the battery and the headquarters held, the ways to the water
   blocked or everyone sent to the first shots by his judgment, illumination and then the registered fire, the
   battalion told. The battalion decides by what it is told and sends its reserve by the east road. Nothing comes by a
   timer and nobody is invented for the battle: the battalion's reserve comes onto the map at its edge, from where it
   was.

   DOGS (life.dogs; drawn by dogs-fx.js). A dog smells a stranger downwind, hears his feet further than a man would,
   sees him move close; barks (95 dB, EST) while it lasts and a while after; others bark at its barking; and they bark
   at nothing, a bout an hour or so each, so barking is news only when it is unusual.

   THE TOWN (life.town). Households are Life's own rows, deciding through choose.js's one valuation (S.townValue,
   S.townTaste, S.townPick: the living town's arithmetic, softmax and dice) over HIDE, LOOK, LEAVE and CALL. The living
   town itself (town-register.js, town-day.js, town-lod.js) is built round a US town's plan of 100 m cells bound to the
   battle by a window, the outbreak's frames and the 911 centre; carrying Pristan's kit buildings onto that plan would
   bring in its event heap, its tiers and its promotion at the window's edge, which this build could not do cleanly.
   So the households are rows here, and the valuation is shared.

   Everything is gated on a Pristan battle with sim.life set (P.lifeStart) and S.lifeModel.on. Off, or anywhere else,
   every wrap here hands straight through. Figures are EST unless a source is named. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;

const LM     ={
 on:true,
 /* 51 N in early April, local solar time (EST): first light at nautical twilight, the eye's light at civil, sunrise. */
 twilight:{nautical:4*3600+25*60,civil:5*3600+5*60,sunrise:5*3600+40*60},
 reveille:6*3600,
 /* The guard (garrison and guard regulations, EST): mounted at 18:00, three reliefs of two hours; the resting relief woken
    ten minutes before its turn; the posts checked from the guardroom every half hour, called again after two minutes. */
 guard:{mount:18*3600,relief:7200,wake:600,check:1800,recheck:120,offset:[60,600],follow:3.5},
 patrol:{every:[45,90],pause:[20,50],torch:.35},
 sleep:{
  bed:[22.6,23.8],up:[5.9,6.6],late:.03,              // the town's hours (EST)
  depth:[-5,10],low:3,                              // dB his waking level moves by; deeper in the 03:00-05:00 low (EST)
  again:[420,900],                                  // s a man woken for nothing lies awake before he sleeps again (EST)
  /* s from the sound to awake (rouse): fast + slow x how deep (0..1) x e^(-dB over his threshold / fade), times his own
     draw in the spread (EST; see rouse) */
  rouse:{fast:2,slow:18,fade:15,spread:[.6,1.4]},
  dress:{soldier:[45,90],clothes:[15,35],town:[60,180]},
  inertia:[[180,2],[600,1.2],[1800,1]]              // r9 §6: deliberation x2 the first 3 min, x1.2 at 10, normal by 30
 },
 hear:{
  window:.25,slices:5,poll:.5,square:16,
  shell:{brick:25,stone:25,concrete:25,panel:25,masonry:25,wood:20,log:20,boards:18,frame:18,steel:15,sheet:15,clad:15,dugout:15,open:10},
  inner:15,deep:6,                                   // dB a closed inner door; a room with no window to the outside (EST)
  bg:{river:45,riverReach:60,work:52,workReach:90},
  wake:{margin:30,p:.6,loud:45,pLoud:.9},           // town-contact.js:672; a bang in the house wakes most (town-day.js; EST)
  notice:[10,30],                                    // town-contact.js:673
  vigil:{fresh:-2,tired:6},                          // dB the noticing margin moves by, a fresh relief to a tired sentry (EST)
  meaning:{alarm:-10,scream:-10,ownDog:-10,steady:5},
  lf:{air:.001,water:3,night:5,beyond:200},          // ISO 9613-1 at 125-250 Hz; over water; over cold water at night (EST)
  window2:10,                                        // s: a steady source is one event to a man this often
  ours:.7,                                           // our men listen hard, but are busy: their chance, scaled (EST)
  /* an aircraft heard coming down in the place: within this of the man (m); on its approach, under this over the ground
     (m, rotors.ts's flare height); in a hover, slower than this (m/s: the speed rotors.ts's ground fire calls slow), not
     still flying in to it: hovering, landing, on the ground or just lifting (EST) */
  landing:{near:500,low:34,slow:15}
 },
 levels:{bark:95,siren:128,bell:115,shout:90,engine:97,crane:103,rotor:128,door:62},
 alarm:{challenge:30,forget:[600,1200],again:120},
 /* Links (EST): a field telephone answered and spoken into, a radio, a voice; a relay from the guardroom to the duty
    officer; a call through the exchange, and how far its caller's "where" is off. */
 link:{phone:[15,30],radio:[6,12],voice:[1,3],relay:[20,40],exchange:[60,180],err:[50,150]},
 search:{ring:10,grow:8,time:[180,300],near:120},
 arms:[5,10],ready:.7,                                // s a man at the arms-room door; the share of a section that makes it ready
 /* (dismount: m short of the place the duty section's lorry puts it down, a street short; the reserve's, further: EST) */
 hq:{decide:[20,60],qrfByRoad:400,lorry:[60,90],ready:300,illum:[30,60],choir:[180,300],danger:200,dronePrep:[30,50],droneEvery:300,airRaid:[30,90],dismount:60},
 battalion:{decide:[120,300],turnout:[600,900],road:6000,kmh:40,men:28,lorries:3,speed:9,dismount:120,gap:14},
 dogs:{L1:95,every:[1,1.5],after:[20,60],chain:{p:.5,after:[10,25],over:20,rest:[180,360]},smell:{down:[40,80],up:[15,25]},move:30,
  rate:1.2,spont:[8,35],run:4,unusual:{many:3,manyFor:45,long:90,watch:20,chain:50}},
 town:{hear:[4,15],again:[120,300],look:[60,180],
  /* at the window (toWindow, EST): s to get there and how long he stays; the arc a window gives (rad either side of the
     pane's normal); his eyes over the floor and in front of the wall line (m); perceive's range for a man who is not a
     scout (weapons.js), a townsman's eye (observationFactor's untrained end); the nerve that shouts from it */
  window:{go:[5,20],stay:[40,150],cone:1.05,eye:1.5,out:.4,range:500,obs:.8,shout:.7}},
 /* A man taken quietly away from the people who expect him (a witness our side holds): when he is missed (s, EST: a
    household wakes to find him not back in ten to twenty minutes; a gang on the quay misses a docker within a few
    minutes of his not coming back with his load), and how near his own house a man is taken for his household to know
    of it already (m: at his door, as a man called out of it is taken nine metres off it, sof-plan.js). */
 missed:{resident:[600,1200],worker:[180,420],home:12},
 maxEvents:3000,
 sources:[],
 stats:{events:0,flushed:0,buildings:0,persons:0,woke:0,noticed:0,polls:0,heardOurs:0,promoted:0,parked:0}
};
S.lifeModel=LM;
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('lifeModel'))L.push('lifeModel');}

const live=(sim     )=>LM.on===true&&!!sim&&!!sim.life&&(sim.scenario==='pristan'||sim.life.camp!=null);
S.lifeOn=live;
/* (The base 7.92) what the garrison shouts, in its own tongue: Pristan's garrison Russian, a camp of ours English */
const WORDS     ={ru:{enemy:'Тревога! Противник!',company:'Рота, подъём! Тревога!',halt:'Стой, кто идёт?',fire:'Стой, стрелять буду!'},
 en:{enemy:'Stand to! Enemy!',company:'Stand to! Stand to!',halt:'Halt! Who goes there?',fire:'Halt or I fire!'}};
const words=(L     )=>WORDS[L.lang]||WORDS.ru;

/* The Choir: the Line's heavy guns off the map, by request up the chain (factions.js "the Choir decides"). A support asset
   of fire-support.js's shape, given to team 1 only by P.lifeStart; no package names it, so no other battle has it.
   Figures EST for a 152 mm battery: slower to ask for, heavier, wider. */
if(S.supportAssets&&!S.supportAssets.choir)S.supportAssets.choir={key:'choir',label:'the Choir (the Line\'s heavy guns)',call:'CHOIR',
 tubes:6,tof:[40,60],blast:3,dispersion:30,ranging:50,adjust:2,effect:12,effectSpread:8,minRange:500,maxRange:20000,danger:250,
 ready:[60,120],between:300,missions:3,note:'Off the map, by request through the battalion.'};

/* ---- dice and words ------------------------------------------------------------------------------------------------- */
/* A die of (the battle's seed, a, b, c): never the battle's own stream, so nothing here moves its dice. */
function mix(h     ){h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return(h^(h>>>16))>>>0;}
const die=(L     ,a     ,b     ,c     )=>mix((L.seed|0)^mix(((a|0)+0x9e3779b9)^mix(((b|0)+0x85ebca6b)^mix((c|0)+0xc2b2ae35))))/4294967296;
const pick=(L     ,band     ,a     ,b     ,c     )=>band[0]+die(L,a,b,c)*(band[1]-band[0]);
const strN=(s     )=>{let h=7;for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return h;};
const pad=(n     )=>(n<10?'0':'')+n;
const tod=(L     ,t     )=>(((L.start+t)%86400)+86400)%86400;
const hhmm=(L     ,t     )=>{const s=tod(L,t);return pad(Math.floor(s/3600))+':'+pad(Math.floor(s%3600/60));};
const log10=(x     )=>DM.log10(x);
const WHAT     ={rifle:'a shot',mg:'a burst of fire',pistol:'a pistol shot',suppressed:'a muffled shot',cannon:'heavy gunfire',blast:'an explosion',
 rocket:'an explosion',shout:'shouting',scream:'a scream',bark:'dogs barking',siren:'the siren',bell:'the battery\'s bell',engine:'an engine',
 outboard:'an engine on the river',paddles:'paddles in the water',rotor:'helicopters',crane:'the crane',door:'a door',breach:'a door being broken in',glass:'glass breaking',
 impact:'rounds striking',generator:'a generator',drone:'a drone overhead',lorry:'a lorry',phone:'the telephone',landing:'a helicopter coming down close by',
 missed:'a man missing'};
/* What a noise means to a man awake on duty: the alarm level it puts him at (0: routine, his own side's work). */
const SEV     ={rifle:.6,mg:.6,pistol:.6,cannon:.6,blast:.6,rocket:.6,breach:.6,suppressed:.3,scream:.3,glass:.3,door:.3,shout:.3,impact:.6,
 outboard:.3,paddles:.3,rotor:.3,drone:.3,engine:.3,lorry:0,crane:0,generator:0,bark:0,siren:.6,bell:.6,phone:.3};
/* (a helicopter come down in the place, `landing`, is men being put down here: the enemy alarm, as aircraft passing over
   are not; hearUnit) */
const HARD=new Set(['enemy','breach','down','empty','warning','fire','landing']);
/* ...and what is worth a look (the pair, the posts' eyes, the drone) but not yet the alarm */
/* ...and what goes on and on (an engine, aircraft, dogs): two men hearing it are one noise heard twice, never two reports
   that agree (the air-raid alarm is the answer to aircraft) */
const STEADY=new Set(['engine','outboard','paddles','rotor','drone','dogs','crane','generator','lorry']);
const SUSPECT=new Set(['figure','dogs','engine','outboard','paddles','missed','steps','call','suppressed','door','shout','glass','told','impact','shots']);

/* ---- levels ------------------------------------------------------------------------------------------------------- */
/* sound-level.js's function (to the bit, with lf and water off), with a low sound's air and the water's ground. */
function level(L1     ,r     ,B     ,lf     ,water     ,night     ){
 r=Math.max(1,r);const F=LM.hear.lf;
 let v=L1-20*log10(r)-(lf?F.air:.005)*r-Math.min(10,.1*(B||0)*r);
 v+=water?F.water:-3;
 if(water&&night&&r>F.beyond)v+=F.night;
 return v;
}
const reachMemo=new Map();
function reach(L1     ,B     ,T     ,lf     ,water     ,night     ){
 const k=Math.round(L1*4)+'|'+Math.round((B||0)*1000)+'|'+Math.round(T*4)+'|'+(lf?1:0)+(water?1:0)+(night?1:0);
 let r=reachMemo.get(k);if(r!==undefined)return r;
 if(level(L1,1,B,lf,water,night)<T)r=0;
 else{let lo=1,hi=20000;if(level(L1,hi,B,lf,water,night)>=T)r=hi;else{for(let i=0;i<40;i++){const m=(lo+hi)/2;if(level(L1,m,B,lf,water,night)>=T)lo=m;else hi=m;}r=lo;}}
 if(reachMemo.size>4096)reachMemo.clear();
 reachMemo.set(k,r);return r;
}
S.lifeLevel=level;
/* (The air aloft 7.38) An aircraft's level reaching (x, y) is the air's: by band through the air's absorption, its
   refraction and the ground, from where the aircraft was a travel time ago, A-weighted (sound-air.ts, the one every
   hearer of an aircraft asks). Anything else, and everything with S.soundAirModel off, by the function above. (No houses'
   average in an aircraft's way: its sound comes down over the roofs.) */
function levelAt(sim     ,e     ,L1o     ,d     ,x     ,y     ,B     ,lf     ,water     ,night     ){
 if(e.air!=null&&sim.rotorLevelAt){const v=sim.rotorLevelAt({id:e.air},x,y);if(v!=null)return v-(e.L1-L1o);}
 return level(L1o,d,B,lf,water,night);
}
const boxDist=(R     ,x     ,y     )=>{const dx=Math.max(R.x0-x,0,x-R.x1),dy=Math.max(R.y0-y,0,y-R.y1);return Math.hypot(dx,dy);};
const inBox=(R     ,x     ,y     ,pad      )=>x>R.x0-(pad||0)&&x<R.x1+(pad||0)&&y>R.y0-(pad||0)&&y<R.y1+(pad||0);

/* ---- the record ----------------------------------------------------------------------------------------------------- */
function say(sim     ,L     ,text     ,kind     ,extra      ){
 const e={t:Math.round(sim.time*10)/10,at:hhmm(L,sim.time),text,kind:kind||'life',...(extra||{})};
 L.events.push(e);if(L.events.length>LM.maxEvents)L.events.splice(0,L.events.length-LM.maxEvents);
 LM.stats.events++;
 return e;
}
/* A building as Life hears it: its box, its shell, its own quiet, and whose rows are in it. */
function bRec(sim     ,L     ,id     ){
 if(id==null||id<0)return null;
 let R=L.bIndex.get(id);if(R)return R;
 const b=sim.buildings&&sim.buildings[id];if(!b)return null;
 const fin=b.kind==='izba'||b.kind==='house'&&b.material==='wood'?'log':b.material||'brick';
 const H     =LM.hear;
 R={id,b,x0:b.x-b.w/2,y0:b.y-b.d/2,x1:b.x+b.w/2,y1:b.y+b.d/2,cx:b.x,cy:b.y,shell:H.shell[fin]??25,open:false,rows:[],n:0,
  rooms:b.rooms||[],deep:new Map(),river:false,i:L.B.length};
 /* By the water: the river's own noise at the bank (EST). Sampled once round the building. */
 if(sim.waterDepth){const r=H.bg.riverReach;for(let k=0;k<8&&!R.river;k++){const a=k*Math.PI/4,x=b.x+DM.cos(a)*r,y=b.y+DM.sin(a)*r;
  if(x>0&&y>0&&x<sim.map.w&&y<sim.map.h&&sim.waterDepth(x,y)>.3)R.river=true;}}
 /* A room with no window to the outside: a door further in. */
 for(const r of R.rooms)R.deep.set(r.id,(b.windows||[]).some((w     )=>w.room===r.id)?0:H.deep);
 L.bIndex.set(id,R);L.B.push(R);
 return R;
}
const roomAt=(R     ,x     ,y     )=>{for(const r of R.rooms)if(x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1)return r.id;return -1;};
/* The background a man in R (or at x, y) listens over (dB): the night's, the river at the bank, the work on the quay. */
function bgOf(sim     ,L     ,R     ,x      ,y      ){
 let bg=L.bg0;
 if(R&&R.river)bg=Math.max(bg,LM.hear.bg.river);
 const W=L.work;
 if(W&&W.on&&W.at){const px=R?R.cx:x,py=R?R.cy:y;if(Math.hypot(px-W.at.x,py-W.at.y)<LM.hear.bg.workReach)bg=Math.max(bg,LM.hear.bg.work);}
 return bg;
}

/* sim.life, from the map's record (B1's sim.pristanPlace.life) and the mission's settings (C1). See the report for its
   fields; everything absent is left out of the night. */
P.lifeStart=function(record     ){
 const rec=record||{};
 const seed=(rec.seed!=null?rec.seed:(this.operationSeed||this.seed||1))>>>0;
 const start=rec.start!=null?rec.start:Math.round((rec.hour!=null?rec.hour:3)*3600);
 const L     =this.life={seed,start,rec,readiness:rec.readiness||'normal',mood:rec.town||'asleep',team:rec.team??1,foe:rec.team!=null?1-rec.team:0,lang:rec.lang||'ru',camp:rec.camp??null,
  people:[],B:[],bIndex:new Map(),units:[],households:[],posts:[],reliefs:[[],[],[]],patrols:[],inv:[],
  picture:[],transit:[],alarm:null,airRaid:null,tasks:{},events:[],heard:[],pend:new Map(),seq:0,strikes:[],missing:[],surfacing:new Map(),surfaceNext:Infinity,watchers:[],
  sections:{},armsQ:[],armsNext:0,bg0:40,work:null,lights:{search:[]},siren:null,bell:null,rousing:null,
  hq:{decided:{},drone:null,qrf:null,orders:[],at:null,place:null},battalion:{told:[],reserve:null},reserveSeen:new Set(),
  hearState:{next:0,slice:0,sources:[],windowAt:{}},dogsAt:0,bark:{log:[],unusual:null},ours:[],others:[],
  tally:{woken:0,wokenBy:{},reports:0,alarmAt:null,alarmWhy:null,turnout:{firstWoken:null,firstArmed:null,armed:0,sections:{},company:null},
   fires:[],help:{qrf:null,reserve:null},drone:null,harm:{civilians:{killed:0,wounded:0,byTeam:[0,0,0]},dogs:0,list:[]},checks:{asked:0,missed:0},windows:{went:0,half:0,saw:0,shouted:0}},
  clock:{start,twilight:{...LM.twilight}}};
 const sim=this;L.clock.hour=()=>tod(L,sim.time)/3600;
 this.dogs=[];
 this.lifeLit=new Uint8Array(Math.max(1,(this.buildings||[]).length)*16);this.lifeLitSerial=0;
 /* The light of the hour (the day's turn, life.clock), set now. */
 dayTurn(this,L,true);
 /* The blackout behind the front: street lamps off by order; rooms behind curtains show a dim glow, not a pane (EST a
    third of the bulb at the window). */
 L.blackout=rec.blackout!==false;
 blackout(this,L);
 /* The battery's fire, and the Choir's above it, as fire-support.js's missions: the bastion's guns laid on the crossings
    (record.battery.targets), the Choir by request. Never registered through registerTargets: the duty officer decides,
    not registered-fire.js's eye on the numbers. */
 /* Team 1's fire is Life's: none is left on the side's books for fire-support.js's own directors (supportDirector,
    requestFire, droneSpotting) to spend on a cluster of reports; the duty officer holds the stock and asks for each
    mission himself (fires, below). */
 L.fireStock={gun:rec.battery?rec.battery.missions||6:0,choir:rec.battery?rec.battery.choirMissions||3:0};
 if(this.support&&this.support[L.team]&&rec.camp==null){
  const s=this.support[L.team];
  for(const k of Object.keys(s.available))s.available[k]=0;
  s.available.gun=0;s.available.choir=0;s.readyAt.gun=s.readyAt.gun||0;s.readyAt.choir=s.readyAt.choir||0;
  if(rec.battery&&rec.battery.post)s.battery={x:rec.battery.post.x,y:rec.battery.post.y};
 }
 L.targets=((rec.battery&&rec.battery.targets)||[]).map((t     ,i     )=>({id:t.key||('DF'+(i+1)),name:t.name||t.key||'a crossing',kind:t.kind||'gun',x:t.x,y:t.y,
  axis:t.axis||{x:0,y:1},width:t.width||100,fpf:!!t.fpf,called:-1e9,calls:0}));
 L.own=(rec.battery&&rec.battery.own)||rec.own||[];
 /* The work on the quay: its lamps, hooded and low (EST under a third of a work light's 3,000 cd). */
 if(rec.work){
  const W=rec.work;L.work={on:true,at:W.at||W.crane||W.wagon||null,crane:W.crane||null,wagon:W.wagon||null,gangway:W.gangway||null,cycle:W.cycle||[180,240],
   lifting:false,liftAt:0,men:[],lamps:[]};
  if(this.addLight)for(const p of W.lamps||[])L.work .lamps.push(this.addLight({x:p.x,y:p.y,z:p.z||4,kind:'work',I:p.I||900,team:L.team,extra:{lifeWork:true}}));
 }
 L.sirenAt=rec.siren||(rec.hq?{x:rec.hq.x,y:rec.hq.y}:null);
 L.bellAt=rec.battery&&rec.battery.post?{x:rec.battery.post.x,y:rec.battery.post.y}:null;
 say(this,L,'The night at '+hhmm(L,0)+': '+(L.readiness==='forewarned'?'the garrison has been warned to expect something':L.readiness==='relaxed'?'a quiet sector':'an ordinary night')+'.','clock');
 return L;
};

/* The blackout, once the battle's lights exist (power.js builds them at the first step): street lamps and floods off by
   order, rooms behind curtains (EST a third of the bulb shows at the window), and the rooms nobody of Life's is in dark.
   Life's own lights (the work's hooded lamps, the searchlights) are its to switch. */
function blackout(sim     ,L     ){
 const Pw=sim.power;if(!Pw||!Pw.lights||L.blacked||!L.blackout)return;
 L.blacked=true;
 for(const l of Pw.lights){
  if(l.lifeWork||l.lifeSearch)continue;
  if(l.kind==='street'||l.kind==='flood'||l.kind==='genset'||l.kind==='column'||l.kind==='sign')l.on=false;   // (Town lights 7.332) and the lit signs and the road's columns
  if(l.kind==='room'){
   if(!l.lifeDim){if(l.applied&&sim.applyPatch){sim.applyPatch(l,-1);l.applied=false;}l.lit=false;l.I=(l.I||150)*.35;l.lifeDim=true;l.patch=null;
    if(sim.interiorLampChanged)sim.interiorLampChanged(l);}
   if(l.building==null||!L.bIndex.has(l.building))l.on=false;}
 }
 Pw.dirty=true;
}

/* ---- people --------------------------------------------------------------------------------------------------------- */
/* A person's own record. The person (name and traits) is the faction's (factions.js makePerson), made for a row as it
   would be for a man, and carried onto his unit when he is made one: the same man asleep and awake. */
function newPerson(sim     ,L     ,o     ){
 const id=L.people.length;
 const was=sim._makingFor;sim._makingFor={team:L.team,id:'life'+id};
 let person;
 try{person=sim.makePerson?sim.makePerson('life:'+id):null;}finally{sim._makingFor=was;}
 if(!person)person={name:'A man',traits:{caution:.5,composure:.5,discipline:.5,empathy:.5},training:.5,stress:0};
 const p={id,key:o.key||null,role:o.role||'soldier',mil:!o.civ,civ:!!o.civ,weapon:o.weapon||(o.civ?null:'RIFLE'),squad:o.squad||null,
  order:o.order||0,b:o.b??-1,room:-1,bed:o.bed||null,hh:o.hh??-1,age:o.age||30,state:o.state||'asleep',u:null,
  sd:o.sd!=null?o.sd:pick(L,LM.sleep.depth,id,11,0),nerve:o.nerve!=null?o.nerve:clamp(.5+(die(L,id,12,0)-.5)*.7,0,1),
  alarm:0,alarmAt:-1e9,wokeAt:null,why:null,clothes:!!o.clothes,keeps:!!o.keeps,person,post:o.post||null,
  sleepAt:o.sleepAt??null,wakeAt:o.wakeAt??null,heardBark:-1e9,reported:{},lastNotice:{},name:person.name};
 if(o.train!=null)person.training=o.train;
 if(p.bed&&p.b>=0){const R=bRec(sim,L,p.b);if(R){p.room=roomAt(R,p.bed.x,p.bed.y);R.rows.push(id);R.n++;}}
 L.people.push(p);
 return p;
}
function squadOf(sim     ,key     ,name     ,type     ){
 let q=sim.squads.find((s     )=>s.key===key);
 if(!q){q={key,team:(sim.life?sim.life.team:1),type:type||'ASSAULT',initial:0,index:sim.squads.filter((s     )=>s.team===(sim.life?sim.life.team:1)).length,aggression:.8,flankSign:1,campaignName:name||key,life:true};sim.squads.push(q);}
 return q;
}
/* Beds in a building: the kit's (b.beds), else a free point every so often in its rooms. */
function bedsOf(sim     ,b     ,n     ){
 if(!b)return[];
 if(b.beds&&b.beds.length)return b.beds.slice(0,n||b.beds.length);
 const out=[];
 for(const r of b.rooms&&b.rooms.length?b.rooms:[{x0:b.x-b.w/2,y0:b.y-b.d/2,x1:b.x+b.w/2,y1:b.y+b.d/2,id:0}]){
  if(r.kind==='corridor')continue;
  for(let y=r.y0+1.5;y<=r.y1-1.4;y+=2.2)for(let x=r.x0+1.5;x<=r.x1-1.4;x+=1.6){
   if(sim.blocked&&sim.blocked(Math.round(x),Math.round(y),.3))continue;
   out.push({x,y,a:0,room:r.id});if(n&&out.length>=n)return out;}
 }
 return out;
}
const dutyOf=(p     )=>({guard:'guardroom',chief:'guardroom',corporal:'guardroom',patrol:'patrol-wait',dutyNco:'barracks',orderly:'barracks',officer:'hq',
 radio:'hq',runner:'hq',gunner:'battery',drone:'drone-wait',docker:'work',clerk:'work',foreman:'work',craneman:'work',watchman:'watch',resident:'home'}       )[p.role]||'awake';

/* lifePeople(spec): the garrison by its duties at the hour, the town, the workers, the dogs. Everything not given is
   read from the record (P.lifeStart). Returns a count of who was made. */
P.lifePeople=function(spec     ){
 const L=this.life;if(!L)return null;
 spec=spec||{};
 const rec=L.rec,sim=this,made={rows:0,units:0,dogs:0,households:0};
 const G=rec.guard||{},GR=G.guardroom||null;
 const mk=(o     )=>newPerson(sim,L,o);
 /* ---- the guard ---- */
 L.posts=(G.posts||[]).map((p     ,i     )=>({key:p.key||('post '+(i+1)),name:p.name||('the '+(p.key||('post '+(i+1)))+' post'),x:p.x,y:p.y,
  face:p.face&&p.face.x!=null?p.face:{x:p.x+DM.cos(p.face||0)*60,y:p.y+DM.sin(p.face||0)*60},men:p.men||1,phone:p.phone!==false,
  light:p.light||null,sentries:[],checkAt:0,missed:0,lastAnswer:null,i}));
 const grB=GR&&GR.b!=null?this.buildings[GR.b]:null;
 const grBeds=bedsOf(this,grB,40);let gb=0;
 const nextBed=()=>grBeds.length?grBeds[gb++%grBeds.length]:(GR?{x:GR.x,y:GR.y,a:0}:null);
 const relief=reliefNow(L,0);
 if(GR){
  squadOf(this,'GUARD','the guard','SUPPORT');
  L.chief=mk({key:'chief',role:'chief',squad:'GUARD',b:GR.b,bed:nextBed(),state:'awake',train:.65,keeps:true,clothes:true});
  L.corporal=mk({key:'corporal',role:'corporal',squad:'GUARD',b:GR.b,bed:nextBed(),state:'awake',train:.55,keeps:true,clothes:true});
  for(let r=0;r<3;r++)for(const post of L.posts)for(let k=0;k<post.men;k++){
   const onPost=r===relief.post,awake=r===relief.awake;
   const key='POST '+post.key.toUpperCase();if(onPost)squadOf(this,key,post.name,'SUPPORT');
   const p     =mk({role:'guard',squad:onPost?key:'GUARD',b:GR.b,bed:nextBed(),state:onPost||awake?'awake':'asleep',keeps:true,clothes:true,post:post.key,train:.4+die(L,r,k,post.i)*.3});
   p.relief=r;L.reliefs[r].push(p.id);
   if(onPost)post.sentries.push(p.id);
  }
 }
 /* the patrols: a leader and a man, from the guardroom, round their worries (record.guard.rounds) */
 for(const [i,R0] of (G.rounds||[]).entries()){
  const key='PATROL '+(i+1);squadOf(this,key,'the patrol'+(i?' '+(i+1):''),'SUPPORT');
  const men=[];for(let k=0;k<(R0.men||2);k++)men.push(mk({role:'patrol',squad:key,b:GR?GR.b:-1,bed:nextBed(),state:'awake',keeps:true,clothes:true,train:.5}).id);
  const every=R0.every||LM.patrol.every;
  L.patrols.push({key,name:R0.name||('the '+(R0.key||'patrol')),men,worries:R0.worries||[],every,state:'WAIT',
   nextAt:pick(L,[60,every[0]*60],i,21,0),route:[],leg:0,until:0,base:GR?{x:GR.x,y:GR.y}:null,rounds:0,i});
 }
 /* ---- the company asleep in its barracks ---- */
 const BK=rec.barracks||null;
 if(BK){
  const sections=spec.sections||BK.sections||3,size=spec.sectionSize||BK.sectionSize||9,duty=spec.dutySection!==false;
  const billets=(BK.billets||[{b:BK.b}]).map((x     )=>({b:x.b,beds:x.beds||bedsOf(this,this.buildings[x.b],400)}));
  const beds       =[];for(const x of billets)for(const bd of x.beds)beds.push({b:x.b,bed:bd});
  let k=0;
  const keys=[];for(let s=0;s<sections;s++)keys.push((s+1)+' SECTION');if(duty)keys.push('DUTY SECTION');
  keys.forEach((key,si)=>{
   const dutyS=key==='DUTY SECTION';
   squadOf(this,key,dutyS?'the duty section':'the '+(['first','second','third','fourth','fifth','sixth'][si]||(si+1)+'th')+' section','ASSAULT');
   for(let m=0;m<size;m++){
    const B0     =beds[k++%Math.max(1,beds.length)];
    mk({role:'soldier',squad:key,order:si,b:B0?B0.b:BK.b,bed:B0?B0.bed:null,state:rec.dayAwake?'awake':'asleep',weapon:m===1?'MG':m===2&&size>6?'AT':'RIFLE',keeps:dutyS||!!rec.keepsAll,clothes:dutyS,train:.35+die(L,si,m,31)*.4});
   }
  });
  squadOf(this,'BARRACKS','the barracks duty','SUPPORT');
  const b0=this.buildings[BK.b],door=BK.armsRoom&&BK.armsRoom.door||{x:b0.x,y:b0.y};
  L.barracks={b:BK.b,door,musters:BK.musters||rec.musters||{},armsRoom:BK.armsRoom||null};
  L.dutyNco=mk({key:'dutyNco',role:'dutyNco',squad:'BARRACKS',b:BK.b,bed:{x:door.x+1.2,y:door.y+1.2,a:0},state:'awake',keeps:true,clothes:true,train:.55});
  L.orderly=mk({key:'orderly',role:'orderly',squad:'BARRACKS',b:BK.b,bed:{x:door.x-1.2,y:door.y+1.2,a:0},state:'awake',keeps:true,clothes:true,train:.4});
 }
 /* ---- the headquarters: the duty officer, his signaller, a runner; the drone crew ---- */
 const HQ=rec.hq||null;
 if(HQ){
  squadOf(this,'HQ','the headquarters','SUPPORT');
  const hb=bedsOf(this,HQ.b!=null?this.buildings[HQ.b]:null,12);let hk=0;const hBed=()=>hb.length?hb[hk++%hb.length]:{x:HQ.x,y:HQ.y,a:0};
  L.officer=mk({key:'dutyOfficer',role:'officer',squad:'HQ',b:HQ.b??-1,bed:hBed(),state:'awake',keeps:true,clothes:true,train:spec.officerTraining??.6});
  if(spec.officerComposure!=null)L.officer.person.traits.composure=spec.officerComposure;
  L.signaller=mk({key:'signaller',role:'radio',squad:'HQ',b:HQ.b??-1,bed:hBed(),state:'awake',keeps:true,clothes:true,train:.5});
  L.runner=mk({key:'runner',role:'runner',squad:'HQ',b:HQ.b??-1,bed:hBed(),state:'awake',keeps:true,clothes:true,train:.4});
  L.hq.at={x:HQ.x,y:HQ.y};
  const D=rec.drones||{};
  if(spec.drone!==false){
   squadOf(this,'DRONE','the drone crew','SUPPORT');
   const st=spec.droneOnCall?'awake':'asleep';
   L.droneCrew=[mk({key:'pilot',role:'drone',squad:'DRONE',b:HQ.b??-1,bed:hBed(),state:st,keeps:true,clothes:true,train:.6}).id,
    mk({key:'observer',role:'drone',squad:'DRONE',b:HQ.b??-1,bed:hBed(),state:st,keeps:true,clothes:true,train:.5}).id];
   L.droneBase=D.base||{x:HQ.x,y:HQ.y};
  }
 }
 /* ---- the battery: one gun's crew and its duty officer awake; the rest and the launcher teams asleep in the billet ---- */
 const BT=rec.battery||null;
 if(BT&&BT.post){
  squadOf(this,'BATTERY','the battery\'s duty crew','SUPPORT');
  L.batteryOfficer=mk({key:'batteryOfficer',role:'officer',squad:'BATTERY',b:BT.post.b??-1,bed:{x:BT.post.x,y:BT.post.y,a:0},state:'awake',keeps:true,clothes:true,train:.6});
  const g0=(BT.guns||[])[0]||BT.post;
  for(let k=0;k<(spec.batteryCrew||5);k++)mk({role:'gunner',squad:'BATTERY',bed:{x:g0.x+(k%3-1)*1.6,y:g0.y+Math.floor(k/3)*1.6+2,a:0},state:'awake',keeps:true,clothes:true,train:.5});
  const BB=BT.billet||null;
  if(BB&&BB.b!=null){
   const bb=bedsOf(this,this.buildings[BB.b],80);let bk=0;
   squadOf(this,'BATTERY BILLET','the battery\'s gunners','SUPPORT');
   for(let k=0;k<(spec.batteryBillet??BB.men??15);k++)mk({role:'gunner',squad:'BATTERY BILLET',order:9,b:BB.b,bed:bb[bk++%Math.max(1,bb.length)],state:'asleep',train:.45});
   (spec.launchers||BT.launchers||[]).forEach((A     ,i     )=>{
    const key='AA '+(i+1);squadOf(this,key,'a launcher team','SUPPORT');
    for(let k=0;k<2;k++){const p     =mk({role:'aa',squad:key,order:10,b:BB.b,bed:bb[bk++%Math.max(1,bb.length)],state:'asleep',train:.5+die(L,i,k,41)*.3});
     if(k===0)p.aa={kind:A.kind||'old',tubes:A.tubes||2};}
   });
  }
 }
 /* ---- the work on the quay: dockers, the clerk, the foreman, the craneman; the barge's watchman (townsmen, unarmed) ---- */
 if(L.work&&rec.work){
  const W=rec.work,n=spec.dockers??W.dockers??8,at=L.work.at;
  const roles=[];for(let k=0;k<n;k++)roles.push('docker');roles.push('clerk','foreman','craneman');
  roles.forEach((r,k)=>{const p=mk({role:r,civ:true,state:'awake',bed:{x:at.x+(k%4-1.5)*2,y:at.y+Math.floor(k/4)*2-2,a:0},age:20+Math.floor(die(L,k,51,0)*40)});L.work.men.push(p.id);});
  if(W.watchman)L.watchman=mk({role:'watchman',civ:true,state:'awake',bed:{x:W.watchman.x,y:W.watchman.y,a:0},age:58});
 }
 /* ---- the town: households in their homes, asleep or awake by their own hours ---- */
 for(const [i,H] of (rec.homes||[]).entries()){
  const b=this.buildings[H.b];if(!b)continue;
  const n=H.size||1+Math.floor(die(L,i,61,0)*4),beds=H.beds||bedsOf(this,b,n);
  const hh     ={id:L.households.length,b:H.b,members:[],phone:H.phone!=null?!!H.phone:die(L,i,62,0)<.35,dog:null,dark:false,name:H.name||null,called:null};
  L.households.push(hh);made.households++;
  for(let k=0;k<n;k++){
   const age=k<2?25+Math.floor(die(L,i,63,k)*50):Math.floor(die(L,i,64,k)*17);
   const bed=beds[k%Math.max(1,beds.length)]||{x:b.x,y:b.y,a:0};
   const sleepAt=pick(L,LM.sleep.bed,i,65,k)*3600,wakeAt=pick(L,LM.sleep.up,i,66,k)*3600;
   const late=die(L,i,67,k)<LM.sleep.late;
   const p=mk({role:'resident',civ:true,b:H.b,bed,hh:hh.id,age,state:'asleep',sleepAt:late?sleepAt+3*3600:sleepAt,wakeAt});
   p.state=asleepAt(L,p,0)?'asleep':'awake';
   hh.members.push(p.id);
  }
 }
 /* the officers who live in town: the company commander, the battery commander (record.officers: [{key, home}]) */
 for(const O of rec.officers||[]){
  const hh=L.households.find((h     )=>h.b===O.home),b=this.buildings[O.home];if(!b)continue;
  const p=mk({key:O.key,role:'officer',squad:'HQ',b:O.home,bed:(bedsOf(this,b,1)[0])||{x:b.x,y:b.y,a:0},hh:hh?hh.id:-1,state:'asleep',keeps:true,train:O.training??.65});
  if(hh)hh.members.push(p.id);
  if(O.key)L[O.key]=p;
 }
 /* ---- the dogs ---- */
 for(const [i,D] of (rec.dogs||[]).entries()){
  const hh=D.home!=null?L.households.find((h     )=>h.b===D.home):null;
  const free=D.chain===null||!!D.fence;
  const d={id:i,x:D.x,y:D.y,heading:pick(L,[0,6.283],i,71,0),anchor:{x:D.x,y:D.y},chain:free?null:(D.chain||3.5),home:D.home??null,hh:hh?hh.id:-1,
   garrison:!!D.garrison,watch:!!D.watch,fence:D.fence||null,kennel:D.kennel||(free?null:{x:D.x,y:D.y}),
   state:'lying',alert:0,barkUntil:-1,nextBark:0,stim:null,since:-1e9,spontAt:pick(L,[60,3600/LM.dogs.rate],i,72,0),barked:0,dead:false,coat:i,
   size:D.size||(.45+die(L,i,73,0)*.3),moving:false};
  if(hh)hh.dog=i;
  this.dogs.push(d);made.dogs++;
 }
 /* (The base 7.92) a camp's sleepers lie on its tents' floors as men, not rows: a bomb on a tent finds them there */
 if(rec.unitsAsleep)for(const p of L.people)if(p.mil&&p.state==='asleep')promote(this,L,p,'asleep',null,false);
 /* ---- units for everyone awake and about; the posts' sentries at their posts, under their posts' task ---- */
 for(const p of L.people)if(p.state==='awake'&&p.role!=='resident')promote(this,L,p,'on duty',null,true);
 /* A sentry stands his post: his own, not a free man of a section (left to the section's drill, the fuel farm's sentry
    went to "a fighting position" 40 to 90 m off and then was borrowed to pitch field-medicine.js's aid tent, and his
    post missed every check of a quiet night). The alarm, a fight or his warning shot hands him to the drill. */
 for(const post of L.posts)post.sentries.forEach((pid     ,k     )=>{const u=unitOf(this,L.people[pid]);if(!u)return;placeAt(this,u,postSpot(this,post,k));
  u.lifeState.duty='post';u.lifeState.postAt=relief.next-LM.guard.relief;u.manual=true;u.posture='crouch';u.intent='On post: '+post.name;});
 if(L.watchman){const u=unitOf(this,L.watchman);if(u)u.lifeState.torch=true;}
 for(const p of L.people){if(p.state==='asleep')made.rows++;else if(p.u!=null)made.units++;}
 for(const q of this.squads)if(q.life)q.initial=Math.max(q.initial||0,L.people.filter((p     )=>p.squad===q.key).length);
 /* the guard's next relief; the posts' first checks staggered (the guardroom does not ring every post at once) */
 L.nextRelief=relief.next;
 for(const post of L.posts)post.checkAt=pick(L,LM.guard.offset,post.i,81,0);
 this.resetCommandNet?.();
 lights(this,L,true);
 groundOf(this,L);
 say(this,L,'The garrison: '+L.people.filter((p     )=>p.mil&&p.state!=='asleep').length+' awake, '+L.people.filter((p     )=>p.mil&&p.state==='asleep').length+' asleep; the town: '+
  L.people.filter((p     )=>p.role==='resident'&&p.state==='asleep').length+' asleep, '+L.people.filter((p     )=>p.role==='resident'&&p.state!=='asleep').length+' awake; '+made.dogs+' dogs.','clock');
 return made;
};
/* Where the garrison's men can walk: their side of the water, a coarse grid (8 m) flooded over `blocked` from the
   barracks (or the headquarters), made once in the setup (18 ms on Pristan's map). It asks about water, not walls: a
   cell's middle is all it tests, so it passes through buildings; what it keeps out is the island and the far bank. */
const GROUND={cell:8,ring:80};
function groundOf(sim     ,L     ){
 if(L.ground)return L.ground;
 const C=GROUND.cell,nx=Math.ceil(sim.map.w/C),ny=Math.ceil(sim.map.h/C),ok=new Uint8Array(nx*ny);
 const G=L.ground={C,nx,ny,ok,any:false};
 const from=L.barracks?L.barracks.door:L.hq.at||(L.rec.guard&&L.rec.guard.guardroom)||null;
 if(!from||!sim.blocked)return G;
 const free=new Uint8Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)free[j*nx+i]=sim.blocked(Math.round(Math.min(sim.map.w-2,i*C+C/2)),Math.round(Math.min(sim.map.h-2,j*C+C/2)),.3)?0:1;
 const i0=clamp(Math.floor(from.x/C),0,nx-1),j0=clamp(Math.floor(from.y/C),0,ny-1);
 let s0=-1;
 for(let r=0;r<4&&s0<0;r++)for(let dj=-r;dj<=r&&s0<0;dj++)for(let di=-r;di<=r;di++){const i=i0+di,j=j0+dj;if(i>=0&&j>=0&&i<nx&&j<ny&&free[j*nx+i]){s0=j*nx+i;break;}}
 if(s0<0)return G;
 const q=new Int32Array(nx*ny);let h=0,t=0;ok[s0]=1;q[t++]=s0;
 while(h<t){const k=q[h++],i=k%nx,j=(k-i)/nx;
  if(i>0&&!ok[k-1]&&free[k-1]){ok[k-1]=1;q[t++]=k-1;}
  if(i<nx-1&&!ok[k+1]&&free[k+1]){ok[k+1]=1;q[t++]=k+1;}
  if(j>0&&!ok[k-nx]&&free[k-nx]){ok[k-nx]=1;q[t++]=k-nx;}
  if(j<ny-1&&!ok[k+nx]&&free[k+nx]){ok[k+nx]=1;q[t++]=k+nx;}}
 G.any=true;
 return G;
}
/* The place itself where they can walk to it; else the nearest ground of theirs to it (for a boat on the backwater or
   a man on the island, the bank across from it). An officer sends men where they can go: sent to the island itself,
   every man of three sections and the battalion's reserve asked the route-finder for a way there once a second, and
   found none (measured: 302 steps over 100 ms in eight minutes of THE BARGE against 28 for a place on the quay). */
function reachable(sim     ,L     ,p     ){
 if(!p||p.x==null)return p;
 const G=groundOf(sim,L);if(!G.any)return p;
 const C=G.C,i0=clamp(Math.floor(p.x/C),0,G.nx-1),j0=clamp(Math.floor(p.y/C),0,G.ny-1);
 if(G.ok[j0*G.nx+i0])return p;
 for(let r=1;r<=GROUND.ring;r++){let best=null,bd=Infinity;
  for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di+=(Math.abs(dj)===r?1:2*r)){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=G.nx||j>=G.ny||!G.ok[j*G.nx+i])continue;
   const x=i*C+C/2,y=j*C+C/2,d=Math.hypot(x-p.x,y-p.y);if(d<bd){bd=d;best={x,y};}}
  if(best){const q=sim.standable?sim.standable(best):best;return{...p,x:q.x,y:q.y,across:Math.round(bd)};}}
 return p;
}
/* The relief on post, the one awake in the guardroom, the one resting; and when the next change is (s of battle time). */
function reliefNow(L     ,t     ){
 const s=tod(L,t),since=((s-LM.guard.mount)%86400+86400)%86400,k=Math.floor(since/LM.guard.relief);
 return{post:k%3,awake:(k+2)%3,rest:(k+1)%3,next:t+(LM.guard.relief-since%LM.guard.relief)};
}
function asleepAt(L     ,p     ,t     ){
 if(p.sleepAt==null||p.wakeAt==null)return p.state==='asleep';
 const s=tod(L,t),a=p.sleepAt%86400,b=p.wakeAt%86400;
 return a<b?(s>=a&&s<b):(s>=a||s<b);
}
function postSpot(sim     ,post     ,k     ){
 const a=DM.atan2(post.face.y-post.y,post.face.x-post.x)+Math.PI/2,o=k?1.4*(k%2?1:-1):0;
 const p={x:post.x+DM.cos(a)*o,y:post.y+DM.sin(a)*o};
 return sim.standable?sim.standable(p):p;
}

/* ---- units: made at the bed, parked again ----------------------------------------------------------------------------- */
const unitOf=(sim     ,p     )=>p&&p.u!=null?sim.unitById(p.u):null;
function placeAt(sim     ,u     ,at     ){u.x=at.x;u.y=at.y;u.path=[];u.goal=null;if(CinderSim.menMoved)CinderSim.menMoved();}
/* What a soldier asleep in a barracks has in his hands: nothing. His rifle is in the arms room. */
function disarm(u     ){
 if(u.lifeArms)return;
 u.lifeArms={rounds:u.rounds,reserveRounds:u.reserveRounds,magazines:u.magazines,spareMagazines:u.spareMagazines,grenades:u.grenades,sidearm:u.sidearm,
  grenadeLoad:u.grenadeLoad,meleeArm:u.meleeArm,noFirearm:u.noFirearm};
 u.rounds=0;u.reserveRounds=0;u.magazines=[];u.spareMagazines=[];u.grenades=0;u.sidearm=null;u.noFirearm=true;u.meleeArm='hands';
}
function arm(u     ){
 const A=u.lifeArms;if(!A)return;
 u.rounds=A.rounds;u.reserveRounds=A.reserveRounds;u.magazines=A.magazines;u.spareMagazines=A.spareMagazines;u.grenades=A.grenades;u.sidearm=A.sidearm;
 u.grenadeLoad=A.grenadeLoad;u.meleeArm=A.meleeArm;u.noFirearm=!!A.noFirearm;u.lifeArms=null;
}
function civilian(u     ){
 u.civilian=true;u.rounds=0;u.reserveRounds=0;u.magazines=[];u.spareMagazines=[];u.sidearm=null;u.noFirearm=true;u.meleeArm='hands';
 u.roe='hold';u.roeOrder='hold';u.grenadeLoad=null;u.grenades=0;u.routine={pose:'walk',unarmed:true,dress:'civilian',face:0};
}
/* A row made a unit at his bed (or at `at0`): lying there asleep, woken and getting up, or on his feet on duty. Made a
   unit again after being parked, the same unit is let off where he lay. */
function promote(sim     ,L     ,p     ,why     ,ev     ,awake     ,at0      ){
 let u=unitOf(sim,p),fresh=false;
 const at=at0||p.bed||L.hq.at||{x:sim.map.w/2,y:sim.map.h/2,a:0};
 const wasAsleep=p.state==='asleep'||p.state==='asleep-unit';
 if(u&&u.lifeState&&u.lifeState.parked){
  u.mounted=false;u.editorRemoved=false;u.aboardHost=null;u.alive=!u.dead&&!u.incapacitated;u.lifeState.parked=false;
  placeAt(sim,u,sim.standable?sim.standable(at):at);fresh=true;
 }else if(!u){
  const pos=sim.standable?sim.standable({x:at.x,y:at.y}):{x:at.x,y:at.y};
  const squad=p.civ?(p.role==='resident'?'TOWN':'WORK'):p.squad;
  u=sim.newInfantry(L.team,p.civ?'RIFLE':p.weapon||'RIFLE',squad,pos);
  p.u=u.id;u.person=p.person;
  if(p.civ)civilian(u);
  u.lifeState={pid:p.id,role:p.role,duty:null,sleep:false,parked:false,dressUntil:0,torch:false,look:null,woke:null,memAt:-1,drill:null,surprised:false};
  L.units.push(u.id);LM.stats.promoted++;
  if(!p.civ&&!p.keeps)disarm(u);
  L.dirtyNet=true;fresh=true;
 }
 if(fresh){u.manual=true;u.roe='hold';u.roeOrder='hold';u.paceOrder='walk';u.angle=at.a||0;}
 const S0=u.lifeState;
 if(wasAsleep&&!awake){S0.sleep=true;u.resting=true;u.posture='prone';u.intent='Asleep';u.path=[];p.state='asleep-unit';}
 else if(wasAsleep){
  /* woken: getting up and dressing, his head the wrong way first, his decisions slow for a while (r9 §6) */
  S0.sleep=false;u.resting=false;u.manual=true;u.path=[];
  const D=LM.sleep.dress,band=p.clothes?D.clothes:p.civ?D.town:D.soldier;
  S0.dressUntil=sim.time+pick(L,band,p.id,91,Math.floor(sim.time));S0.duty='dress';u.posture='prone';u.intent='Woken: getting up';
  S0.woke=sim.time;p.wokeAt=sim.time;
  if(ev&&ev.x!=null)S0.wrongWay={x:2*u.x-ev.x,y:2*u.y-ev.y,until:sim.time+1.2,then:{x:ev.x,y:ev.y},done:false};
  p.state='unit';
 }else{
  if(fresh){S0.sleep=false;u.resting=false;u.posture=p.role==='guard'||p.role==='gunner'?'crouch':'stand';u.intent=duties(p);if(!S0.duty)S0.duty=dutyOf(p);}
  p.state='unit';
 }
 return u;
}
const duties=(p     )=>({chief:'Chief of the guard',corporal:'Corporal of the guard',guard:'The guard: awake relief',patrol:'Waiting to go out on patrol',
 dutyNco:'Duty NCO, by the door',orderly:'Orderly, by the arms room',officer:'Duty officer',radio:'Signaller at the set',runner:'Runner',drone:'Drone crew, on call',
 gunner:'The battery\'s duty crew',docker:'Loading the barge',clerk:'Checking the wagon\'s load',foreman:'Foreman of the night shift',craneman:'At the crane',
 watchman:'Watchman on the barge',resident:'Out of his house'}       )[p.role]||'On duty';
/* A man going back to sleep, or a townsman home and settled: off the field again (alive false, aboard nothing), the same
   unit kept for the next time he is woken. */
function park(sim     ,L     ,u     ,p     ){
 if(!u||!u.alive||u.lifeState.parked)return;
 u.lifeState.parked=true;u.lifeState.sleep=false;u.lifeState.duty=null;u.lifeState.torch=false;u.lifeState.again=null;
 u.alive=false;u.mounted=true;u.editorRemoved=true;u.path=[];u.goal=null;u.intent='Asleep';
 p.state=p.role==='resident'&&!asleepAt(L,p,sim.time)?'awake':'asleep';
 LM.stats.parked++;if(CinderSim.menMoved)CinderSim.menMoved();
}

/* ---- the clock: the hour, the light, the guard's reliefs and checks, the patrols, the work, the town's hours ------------- */
function dayTurn(sim     ,L     ,first     ){
 /* (The base 7.92) a battle placed in the world keeps its own sky (the atlas's sun and light): Life reads its hour from it and turns nothing */
 if(L.rec&&L.rec.keepSky){L.bg0=sim.soundBackground?sim.soundBackground():40;return;}
 const s=tod(L,sim.time),T=LM.twilight;
 const want=s>=T.sunrise&&s<18*3600?'day':s>=T.civil&&s<T.sunrise?'dusk':s>=19.5*3600||s<T.civil?'night':'dusk';
 if(sim.timeOfDay!==want){
  const was=sim.timeOfDay;sim.timeOfDay=want;
  const O=S.environmentOptions;if(O)sim.visibility=S.nightLit&&S.nightLit()&&sim.skyVisibility?sim.skyVisibility():(O.weather[sim.weather]??1)*(O.timeOfDay[want]??1);
  if(sim.power)sim.power.dirty=true;
  if(!first&&was)say(sim,L,want==='dusk'?'First light: civil twilight.':want==='day'?'The sun is up.':'Night.','clock');
 }
 L.bg0=sim.soundBackground?sim.soundBackground():40;
}
const LIFE_CLOCK={name:'life.clock',reads:['life','units'],writes:['life.people','life.guard','timeOfDay'],every:1,when:live,run(sim     ){
 const L=sim.life,now=sim.time,s=tod(L,now);
 dayTurn(sim,L,false);
 if(!L.blacked)blackout(sim,L);
 /* our men, for the hearing and the dogs: read once a second */
 L.ours=[];for(const u of sim.units)if(u.team===L.foe&&u.alive&&!u.pw&&!u.mounted&&!u.editorRemoved)L.ours.push(u.id);
 /* ...and their men whom Life does not run, for their ears (hearEvent; their sightings are mode-pristan.js's to report) */
 L.others=[];for(const u of sim.units)if(u.team===L.team&&u.alive&&!u.lifeState&&!u.civilian&&!u.pw&&!u.editorRemoved)L.others.push(u.id);
 /* the resting relief woken ten minutes before its turn, by the chief: they sleep in their clothes */
 if(L.chief&&now>=L.nextRelief-LM.guard.wake&&!L.reliefWoken){L.reliefWoken=true;const r=reliefNow(L,L.nextRelief+1).post;let n=0;
  const cu=unitOf(sim,L.chief);
  if(cu&&cu.alive&&!cu.incapacitated)for(const id of L.reliefs[r]){const p=L.people[id];if(p.state==='asleep'||p.state==='asleep-unit'){wake(sim,L,p,null,'woken by the chief for his relief',0);n++;}}
  if(n)say(sim,L,'The chief of the guard wakes the resting relief: '+n+' men, their turn at '+hhmm(L,L.nextRelief)+'.','guard');}
 if(L.corporal&&now>=L.nextRelief&&!L.reliefOut&&!L.alarm)startRelief(sim,L);
 if(L.reliefOut)stepRelief(sim,L);
 /* the checks: the guardroom rings each post; no answer, again in two minutes; still nothing, the pair goes */
 if(!L.alarm)for(const post of L.posts)if(L.chief&&now>=post.checkAt)checkPost(sim,L,post);
 for(const P0 of L.patrols)stepPatrol(sim,L,P0);
 /* the work's cycle: the crane lifts a sling every few minutes (EST 3-4 min), the dockers go between the wagon and the
    gangway; on the air-raid alarm the lamps go out and the work stops */
 const W=L.work;
 if(W&&W.on){
  if(now>=W.liftAt){W.lifting=!W.lifting;W.liftAt=now+(W.lifting?pick(L,[60,90],1,101,Math.floor(now)):Math.max(30,pick(L,W.cycle,1,102,Math.floor(now))-75));}
  for(const id of W.men){const p=L.people[id],u=unitOf(sim,p);if(!u||!u.alive||u.lifeState.duty!=='work')continue;
   if(p.role==='clerk')u.lifeState.torch=true;
   if(p.role!=='docker'||u.path.length||now<(u.lifeState.until||0))continue;
   const leg=u.lifeState.leg=(u.lifeState.leg|0)+1,to=leg%2&&W.gangway?W.gangway:W.wagon||W.at;
   if(to)walk(sim,u,{x:to.x+(die(L,p.id,103,leg)-.5)*4,y:to.y+(die(L,p.id,104,leg)-.5)*4},'walk',leg%2?'Carrying to the barge':'Back to the wagon');
   u.lifeState.until=now+pick(L,[20,60],p.id,105,leg);}
 }else if(W&&!W.on)for(const id of W.men){const u=unitOf(sim,L.people[id]);if(u&&u.alive&&u.lifeState.duty==='work'){u.lifeState.duty='shelter';u.lifeState.torch=false;u.path=[];u.posture='crouch';u.intent='The work stopped: taking cover';}}
 /* the town's hours: bedtime and waking, each by his own clock; a man woken for nothing sleeps again after a while */
 if(Math.floor(now)%10===0)for(const p of L.people){
  if(p.role!=='resident'||p.alarm>=.3||p.u!=null&&p.state==='unit')continue;
  if(p.state==='awake'&&asleepAt(L,p,now)&&now-(p.wokeAt??-1e9)>pick(L,LM.sleep.again,p.id,106,0)){p.state='asleep';continue;}
  if(p.state==='asleep'&&!asleepAt(L,p,now)&&p.sleepAt!=null){p.state='awake';p.why='his hour';p.wokeAt=now;}
 }
 if(s>=LM.reveille&&s<LM.reveille+2&&!L.reveille){L.reveille=true;say(sim,L,'Reveille.','clock');
  for(const p of L.people)if(p.mil&&(p.state==='asleep'||p.state==='asleep-unit'))wake(sim,L,p,null,'reveille',0);}
}};
function walk(sim     ,u     ,to     ,pace     ,why     ){
 const at=sim.standable?sim.standable(to):to;
 /* upright about his duties; a man who believes the enemy is near goes crouched */
 const L=sim.life,p=u.lifeState&&u.lifeState.pid>=0&&L?L.people[u.lifeState.pid]:null;
 if(!p||p.alarm<.6||L.alarm&&u.lifeState.duty!=='fight'&&(u.suppression||0)<.2)u.posture='stand';
 u.manual=true;u.paceOrder=pace||'walk';u.goal={x:at.x,y:at.y};u.path=sim.pathTo?sim.pathTo(u,at):[];if(why)u.intent=why;
 return u.path.length>0||dist(u,at)<1.5;
}
/* The corporal leads the woken relief round the posts in order; each new sentry takes his post, each old one falls in
   behind him; back at the guardroom the old ones are the awake relief and the last awake relief goes to rest. Finding a
   post empty or its sentry down, he raises the alarm. */
function startRelief(sim     ,L     ){
 const R=reliefNow(L,L.nextRelief+1);
 const cu=unitOf(sim,L.corporal);
 if(!cu||!cu.alive||cu.incapacitated){L.nextRelief+=LM.guard.relief;L.reliefWoken=false;return;}
 const fresh=L.reliefs[R.post].map((id     )=>L.people[id]).filter((p     )=>{const u=unitOf(sim,p);return u&&u.alive&&!u.incapacitated&&!u.pw&&!u.lifeState.parked;});
 L.reliefOut={leg:0,fresh:fresh.map((p     )=>p.id),old:[],posts:L.posts.slice(),from:R,started:sim.time};
 cu.lifeState.duty='relief';
 for(const p of fresh){const u=unitOf(sim,p);u.lifeState.duty='relief';u.lifeState.dressUntil=0;arm(u);}
 say(sim,L,'The corporal of the guard takes the new relief out round the posts ('+fresh.length+' men).','guard');
}
function stepRelief(sim     ,L     ){
 const O=L.reliefOut,cu=unitOf(sim,L.corporal),now=sim.time;
 if(!cu||!cu.alive||cu.incapacitated||L.alarm){L.reliefOut=null;return;}
 const post=O.posts[O.leg];
 const column=O.fresh.concat(O.old).map((id     )=>unitOf(sim,L.people[id])).filter((u     )=>u&&u.alive);
 if(post){
  if(dist(cu,post)>4){if(!cu.path.length||now-(cu.lifeState.routeAt||0)>6){cu.lifeState.routeAt=now;walk(sim,cu,post,'walk','Leading the relief to '+post.name);}}
  else{
   /* at the post: who is there */
   const here=post.sentries.map((id     )=>L.people[id]).map((p     )=>({p,u:unitOf(sim,p)}));
   const ok=here.filter((x     )=>x.u&&x.u.alive&&!x.u.incapacitated&&!x.u.pw&&!x.u.surrendered&&dist(x.u,post)<20);
   if(ok.length<here.length||!here.length){
    const down=here.find((x     )=>x.u&&(x.u.incapacitated||x.u.dead));
    report(sim,L,L.corporal,cu,{kind:down?'down':'empty',what:down?'the sentry at '+post.name+' lying there':post.name+' empty',x:post.x,y:post.y,level:.6,via:'voice'});
    if(!L.alarm)sim.lifeAlarm('the corporal of the guard finds '+(down?'the sentry down at ':'nobody at ')+post.name,{x:post.x,y:post.y},'the corporal of the guard');
    return;
   }
   const newMen=O.fresh.filter((id     )=>L.people[id].post===post.key).slice(0,post.men);
   newMen.forEach((id     ,k     )=>{const u=unitOf(sim,L.people[id]);if(!u)return;u.squad='POST '+post.key.toUpperCase();u.lifeState.duty='post';u.lifeState.postAt=now;u.manual=true;u.intent='On post: '+post.name;placeAt(sim,u,postSpot(sim,post,k));});
   for(const x of ok){x.u.squad='GUARD';x.u.lifeState.duty='relief';x.u.manual=true;O.old.push(x.p.id);}
   O.fresh=O.fresh.filter((id     )=>!newMen.includes(id));
   if(newMen.length)post.sentries=newMen.slice();L.dirtyNet=true;
   O.leg++;
  }
 }else{
  const home=L.chief&&L.chief.bed||cu;
  if(dist(cu,home)>4){if(!cu.path.length)walk(sim,cu,home,'walk','Back to the guardroom with the old relief');}
  else{
   /* home: the old relief awake, the last awake relief to rest */
   for(const id of O.old){const u=unitOf(sim,L.people[id]);if(u){u.lifeState.duty='guardroom';walk(sim,u,L.people[id].bed,'walk','The guard: awake relief');}}
   for(const id of L.reliefs[O.from.rest])if(!O.old.includes(id)){const p=L.people[id],u=unitOf(sim,p);
    if(u&&u.alive&&!u.lifeState.parked&&u.lifeState.duty==='guardroom'){u.lifeState.duty='to-bed';u.lifeState.until=now+pick(L,[60,180],id,111,0);walk(sim,u,p.bed,'walk','Off to rest in his clothes');}}
   cu.lifeState.duty='guardroom';
   say(sim,L,'The relief is changed; the corporal is back in the guardroom.','guard');
   L.reliefOut=null;L.reliefWoken=false;L.nextRelief+=LM.guard.relief;
  }
 }
 /* the column follows the corporal */
 for(const u of column){if(u===cu)continue;if(dist(u,cu)>LM.guard.follow+2&&(!u.path.length||now-(u.lifeState.routeAt||0)>3)){u.lifeState.routeAt=now;
  const a=DM.atan2(u.y-cu.y,u.x-cu.x);walk(sim,u,{x:cu.x+DM.cos(a)*LM.guard.follow,y:cu.y+DM.sin(a)*LM.guard.follow},'walk','With the relief');}}
}
function checkPost(sim     ,L     ,post     ){
 const now=sim.time;
 const cu=unitOf(sim,L.chief);
 if(!cu||!cu.alive||cu.incapacitated){post.checkAt=now+LM.guard.check;return;}
 L.tally.checks.asked++;
 const ok=post.sentries.some((id     )=>{const u=unitOf(sim,L.people[id]);return u&&u.alive&&!u.incapacitated&&!u.pw&&!u.surrendered&&!u.lifeState.sleep&&!u.lifeState.parked&&dist(u,post)<25;});
 if(ok){post.missed=0;post.lastAnswer=now;post.checkAt=now+LM.guard.check;say(sim,L,'Check: '+post.name+' answers the guardroom.','check');return;}
 post.missed++;
 if(post.missed===1){post.checkAt=now+LM.guard.recheck;say(sim,L,'Check: '+post.name+' does not answer; the guardroom will call again.','check');return;}
 L.tally.checks.missed++;post.checkAt=now+LM.guard.check;
 say(sim,L,'Check: '+post.name+' still does not answer.','check');
 report(sim,L,L.chief,cu,{kind:'missed',what:post.name+' not answering',x:post.x,y:post.y,level:.3,via:'voice',post:post.key});
}
/* A patrol leaves on its round every 45-90 minutes (EST): its worries in an order and a direction of its own each time,
   a pause at each to look and listen, a torch now and then. */
function stepPatrol(sim     ,L     ,P0     ){
 const now=sim.time,men=P0.men.map((id     )=>unitOf(sim,L.people[id])).filter((u     )=>u&&u.alive&&!u.incapacitated&&!u.pw);
 if(!men.length)return;
 const lead=men[0];
 if(L.alarm||lead.lifeState.duty==='fight'||lead.manual===false)return;
 if(P0.state==='WAIT'){
  if(now<P0.nextAt)return;
  const W=P0.worries.slice(),n=W.length,k=Math.floor(die(L,P0.i,121,P0.rounds)*Math.max(1,n)),rev=die(L,P0.i,122,P0.rounds)<.5;
  P0.route=[];for(let j=0;j<n;j++)P0.route.push(W[(k+(rev?-j:j)+n*4)%n]);
  if(P0.base)P0.route.push({x:P0.base.x,y:P0.base.y,home:true});
  P0.leg=0;P0.state='OUT';P0.rounds++;
  for(const u of men)u.lifeState.duty='patrol';
  say(sim,L,P0.name.replace(/^./,(c     )=>c.toUpperCase())+' goes out on its round ('+n+' places, '+(rev?'the other way round':'the usual way')+').','patrol');
 }
 if(P0.state==='OUT'){
  const to=P0.route[P0.leg];
  if(!to){P0.state='WAIT';P0.nextAt=now+pick(L,P0.every,P0.i,123,P0.rounds)*60;for(const u of men)u.lifeState.duty='patrol-wait';say(sim,L,P0.name.replace(/^./,(c     )=>c.toUpperCase())+' is back from its round.','patrol');return;}
  if(dist(lead,to)<5){
   if(to.home){P0.leg++;return;}
   P0.state='PAUSE';P0.until=now+pick(L,LM.patrol.pause,P0.i,124,P0.leg);
   const torch=die(L,P0.i,125,P0.leg+P0.rounds*31)<LM.patrol.torch&&!!(sim.isDark&&sim.isDark())&&!L.airRaid;
   for(const u of men){u.lifeState.look={x:to.x,y:to.y,until:P0.until};u.lifeState.torch=torch;u.path=[];}
   return;
  }
  if(!lead.path.length||now-(lead.lifeState.routeAt||0)>8){lead.lifeState.routeAt=now;walk(sim,lead,to,'walk','On patrol');}
  for(let j=1;j<men.length;j++){const u=men[j];if(dist(u,lead)>5&&(!u.path.length||now-(u.lifeState.routeAt||0)>3)){u.lifeState.routeAt=now;walk(sim,u,{x:lead.x-2*j,y:lead.y},'walk','On patrol');}}
 }else if(P0.state==='PAUSE'&&now>=P0.until){P0.state='OUT';P0.leg++;for(const u of men){u.lifeState.torch=false;u.lifeState.look=null;}}
}

/* ---- hearing ------------------------------------------------------------------------------------------------------- */
/* Every sound the battle makes: coalesced by its 16 m square and kind for a quarter of a second, then heard. */
if(S.soundHearers)S.soundHearers.add('life',function(           ev     ){
 if(!live(this))return;
 const L=this.life;
 const shot=ev.kind==='rifle'||ev.kind==='mg'||ev.kind==='pistol'||ev.kind==='suppressed'||ev.kind==='cannon';
 const dogBy=typeof ev.by==='string'&&ev.by.startsWith('dog:')?ev.by:'';
 const k=Math.floor(ev.x/LM.hear.square)+':'+Math.floor(ev.y/LM.hear.square)+':'+(shot?'shot':ev.kind)+':'+dogBy;
 let e=L.pend.get(k);
 if(!e){e={kind:ev.kind,x:ev.x,y:ev.y,L1:ev.L1,indoor:ev.indoor,by:ev.by,t0:this.time,n:0,dog:dogBy?+dogBy.slice(4):null};L.pend.set(k,e);}
 if(ev.L1>=e.L1){e.L1=ev.L1;e.x=ev.x;e.y=ev.y;e.indoor=ev.indoor;e.by=ev.by;}
 if(shot&&(ev.kind==='mg'||ev.kind==='rifle'&&e.kind!=='mg'||ev.kind==='cannon'))e.kind=ev.kind;
 e.n++;
});
/* Who made it: a unit of either side, a dog, a side none of whose men on the field made it ('team:<n>': a door gun's
   burst, a shell, a rocket's burst; P.sound below), or nobody known. */
function teamOf(sim     ,by     ){if(typeof by==='number'){const u=sim.unitById(by);return u?u.team:null;}
 if(typeof by==='string'){if(by.startsWith('dog:'))return 1;if(by.startsWith('team:')){const t=+by.slice(5);return t>=0?t:null;}}return null;}
/* One event heard by everyone it reaches: the buildings' rows, Life's men, the dogs, and our men. `slice` (a steady
   source's poll) takes only that fifth of the buildings and the men. */
function hearEvent(sim     ,L     ,e     ,opts      ){
 const now=sim.time,night=!!(sim.isDark&&sim.isDark());
 const seq=++L.seq;LM.stats.flushed++;
 const B=sim.soundBAt?sim.soundBAt(clamp(e.x,0,sim.map.w-1),clamp(e.y,0,sim.map.h-1)):0,lf=!!e.lf,water=!!e.water;
 const team=e.team!==undefined?e.team:teamOf(sim,e.by);
 const L1o=e.L1-(e.indoor?10:0);
 /* (an aircraft's reach bounded by its level's, less nothing for the air and 6 dB more for the most its rays can crowd) */
 const Rout=reach(e.L1+(e.air!=null?6:0),B,L.bg0+10,lf,water,night);
 const inB=e.indoor?L.B.find((R     )=>inBox(R,e.x,e.y)):null;
 const what=e.what||WHAT[e.kind]||'a noise';
 /* their own work, engines, boats and aircraft are no news to them; nor their own guns' shells, the battery's and the
    Choir's (a side's, with no man of it on the field to have made it: the duty officer called them, and reported back as
    news they would count toward the next fire on the same place: fires). Their launch's diesel on its round is a sound
    the waterfront hears every night (until 7.10's fix it was news: the sentries reported their own launch, the chief
    sent his pair to look at it and the duty officer ordered the drone up over it). */
 const own=team===L.team&&(e.kind==='crane'||e.kind==='engine'||e.kind==='lorry'||e.kind==='generator'||e.kind==='bark'||e.kind==='drone'||e.kind==='rotor'||
  e.kind==='outboard'||e.kind==='paddles'||(e.kind==='blast'||e.kind==='rocket'||e.kind==='cannon')&&typeof e.by==='string');
 const sev=own?0:e.sev!=null?e.sev:SEV[e.kind]??.3;
 const ev={kind:e.kind,x:e.x,y:e.y,L1:e.L1,what,sev,team,seq,dog:e.dog??null,steady:!!e.steady,key:e.key||null,by:e.by,alarmWord:!!e.alarmWord,n:e.n||1,
  landing:e.landing||null};
 const slice=opts&&opts.slice!=null?opts.slice:-1,K=LM.hear.slices;
 /* the buildings */
 for(const R of L.B){
  if(!R.n)continue;
  if(slice>=0&&R.i%K!==slice)continue;
  const inside=inB===R,d=inside?0:boxDist(R,e.x,e.y);
  if(!inside&&d>Rout)continue;
  LM.stats.buildings++;
  const Lf=inside?0:levelAt(sim,e,L1o,Math.max(1,d),clamp(e.x,R.x0,R.x1),clamp(e.y,R.y0,R.y1),B,lf,water,night),shell=R.open?LM.hear.shell.open:R.shell;
  const bg=bgOf(sim,L,R);
  const ownDog=e.kind==='bark'&&ev.dog!=null&&sim.dogs[ev.dog]&&sim.dogs[ev.dog].home===R.id;
  for(const pid of R.rows){
   const p=L.people[pid];
   if(p.state!=='asleep'&&p.state!=='awake')continue;
   if(p.state==='awake'&&p.alarm>=.6)continue;
   let Lin;
   if(inside){const r=p.bed?Math.hypot(p.bed.x-e.x,p.bed.y-e.y):5;Lin=e.L1-20*log10(Math.max(1,r))-(roomAt(R,e.x,e.y)===p.room?0:LM.hear.inner);}
   else Lin=Lf-shell-(R.deep.get(p.room)||0);
   LM.stats.persons++;
   hearRow(sim,L,p,ev,Lin,bg,ownDog);
  }
 }
 /* Life's men on their feet, and those made units asleep */
 for(let i=0;i<L.units.length;i++){
  const uid=L.units[i];if(slice>=0&&uid%K!==slice)continue;
  const u=sim.unitById(uid);if(!u||!u.alive||u.lifeState.parked)continue;
  const p=L.people[u.lifeState.pid];
  if(p.alarm>=.9&&!u.lifeState.sleep)continue;
  const d=Math.hypot(u.x-e.x,u.y-e.y);if(d>Rout+30)continue;
  const R=p.b>=0?L.bIndex.get(p.b):null,inMine=!!R&&inBox(R,u.x,u.y);
  let Lin;
  if(inMine&&inB===R)Lin=e.L1-20*log10(Math.max(1,d));
  else{Lin=levelAt(sim,e,L1o,Math.max(1,inMine?boxDist(R,e.x,e.y):d),inMine?clamp(e.x,R.x0,R.x1):u.x,inMine?clamp(e.y,R.y0,R.y1):u.y,B,lf,water,night);if(inMine)Lin-=R.open?LM.hear.shell.open:R.shell;}
  hearUnit(sim,L,u,p,ev,Lin,bgOf(sim,L,inMine?R:null,u.x,u.y),d);
 }
 /* the dogs: barking set off by barking */
 /* (a dog that has just barked, or joined in a few minutes ago, has had enough of it for a while: EST 3-6 min) */
 if(e.kind==='bark'&&slice<0)for(const d of sim.dogs){
  if(d.dead||d.id===ev.dog||d.state==='barking'||now<(d.tiredUntil||0))continue;
  const r=Math.hypot(d.x-e.x,d.y-e.y);if(r>Rout)continue;
  if(level(e.L1,r,B,false,false,night)<L.bg0+LM.dogs.chain.over)continue;
  if(die(L,d.id,131,seq)<LM.dogs.chain.p)bark(sim,L,d,null,pick(L,LM.dogs.chain.after,d.id,132,seq),'another dog');
  d.tiredUntil=now+pick(L,LM.dogs.chain.rest,d.id,133,seq);
 }
 /* The men of theirs Life does not run (the island's post, a launch's crew, the battalion's reserve): what they hear
    over their own quiet (a crew over its own engine, three metres off) is a report by their link (lifeReport). Not
    their side's words, its own work or its alarm. */
 if(ev.sev>0&&L.others.length&&!ev.alarmWord&&e.kind!=='siren'&&e.kind!=='bell'&&!(team===L.team&&e.kind==='shout'))for(const id of L.others){
  if(slice>=0&&id%K!==slice)continue;
  const u=sim.unitById(id);if(!u||!u.alive||u.pw||u.dead||u.incapacitated)continue;
  /* (his own noise, his own boat's gun, a mate a few paces off: he knows who made it) */
  if(typeof e.by==='number'){if(e.by===id)continue;const v=team===L.team?sim.unitById(e.by):null;if(v&&(v.rcCraft!=null&&v.rcCraft===u.rcCraft||Math.hypot(v.x-u.x,v.y-u.y)<25))continue;}
  const d=Math.hypot(u.x-e.x,u.y-e.y);if(d>Rout+30)continue;
  let Lin=levelAt(sim,e,L1o,Math.max(1,d),u.x,u.y,B,lf,water,night);if(sim.indoors&&sim.indoors(u))Lin-=LM.hear.shell.open;
  let bg=bgOf(sim,L,null,u.x,u.y);
  const c=u.rcCraft!=null&&sim.rcById?sim.rcById(u.rcCraft):null,E0=c&&c.T&&c.T.engine&&!c.engineOut&&c.T.sound?c.T.sound[c.throttle]:null;
  if(E0!=null)bg=Math.max(bg,E0-20*log10(3));
  const N=LM.hear.notice,V=LM.hear.vigil,pr=clamp((Lin-bg-(N[0]+V.fresh+.2*(V.tired-V.fresh)))/(N[1]-N[0]),0,1);
  if(ev.steady){const w=Math.floor(now/LM.hear.window2),k='x'+id+':'+ev.key;if(L.hearState.windowAt[k]===w)continue;L.hearState.windowAt[k]=w;if(die(L,id,174,w*977+strN(ev.key||''))>=pr)continue;}
  else if(die(L,id,175,seq)>=pr)continue;
  const err=4+d*.13,a=die(L,id,176,seq)*6.283,r0=die(L,id,177,seq)*err;
  const shots=e.kind==='rifle'||e.kind==='mg'||e.kind==='pistol'||e.kind==='cannon',landing=e.kind==='rotor'&&!!ev.landing&&d<LM.hear.landing.near;
  sim.lifeReport(u,{text:landing?LANDING[ev.landing]:shots&&ev.n>=3?'firing':what,kind:landing?'landing':shots?'shots':e.kind,n:ev.n,level:landing?.6:ev.sev},
   {x:e.x+DM.cos(a)*r0,y:e.y+DM.sin(a)*r0},1,{heard:true});
 }
 /* our men: a sound of theirs (or a dog's) heard, kept for the planner, and a look at it */
 if(team!==L.foe)for(const id of L.ours){
  if(slice>=0&&id%K!==slice)continue;
  const u=sim.unitById(id);if(!u||!u.alive)continue;
  const d=Math.hypot(u.x-e.x,u.y-e.y);if(d>Rout)continue;
  let Lin=levelAt(sim,e,L1o,Math.max(1,d),u.x,u.y,B,lf,water,night);if(sim.indoors&&sim.indoors(u))Lin-=LM.hear.shell.open;
  const bg=bgOf(sim,L,null,u.x,u.y),N=LM.hear.notice;
  const pr=clamp((Lin-bg-N[0])/(N[1]-N[0]),0,1)*LM.hear.ours;
  if(ev.steady){const w=Math.floor(now/LM.hear.window2),k='o'+id+':'+ev.key;if(L.hearState.windowAt[k]===w)continue;L.hearState.windowAt[k]=w;if(die(L,id,141,w*977+strN(ev.key||''))>=pr)continue;}
  else if(die(L,id,142,seq)>=pr)continue;
  const err=4+d*.13,a=die(L,id,143,seq)*6.283,r0=die(L,id,144,seq)*err;
  L.heard.push({by:id,kind:e.kind,what,x:clamp(e.x+DM.cos(a)*r0,0,sim.map.w),y:clamp(e.y+DM.sin(a)*r0,0,sim.map.h),t:now,L:Math.round(Lin),d:Math.round(d)});
  if(L.heard.length>2000)L.heard.splice(0,L.heard.length-2000);
  LM.stats.heardOurs++;
  if(!ev.steady&&sim.startle)sim.startle(u,{x:e.x,y:e.y},'heard');
 }
}
/* A row in his building (or a man made a unit asleep): asleep, one draw of his own for the event (the town's rule);
   awake at home, noticed by how far it stands out. */
function hearRow(sim     ,L     ,p     ,ev     ,Lin     ,bg     ,ownDog     ){
 const now=sim.time;
 if(p.state==='asleep'||p.state==='asleep-unit'){
  const s=tod(L,now),M=LM.hear.meaning;
  let shift=p.sd+(s>=3*3600&&s<5*3600?LM.sleep.low:0);
  if(ownDog)shift+=M.ownDog;
  if(ev.kind==='siren'||ev.kind==='bell'||ev.alarmWord)shift+=M.alarm;
  if(ev.kind==='scream')shift+=M.scream;
  if(ev.steady&&Lin-bg<40)shift+=M.steady;
  const over=Lin-bg-shift,W=LM.hear.wake;
  if(over<W.margin)return;
  let k=ev.seq;
  if(ev.steady){const w=Math.floor(now/LM.hear.window2),key='r'+p.id+':'+ev.key;if(L.hearState.windowAt[key]===w)return;L.hearState.windowAt[key]=w;k=w*977+strN(ev.key||'');}
  if(die(L,p.id,151,k)>=(over>=W.loud?W.pLoud:W.p))return;
  const from=p.bed||ev;
  rouse(sim,L,p,ev,ev.what+' '+Math.round(Math.hypot(from.x-ev.x,from.y-ev.y))+' m off ('+Math.round(Lin)+' dB at his bed)',Lin,over-W.margin,
   p.sd+(s>=3*3600&&s<5*3600?LM.sleep.low:0));
  return;
 }
 /* awake at home */
 const N=LM.hear.notice,pr=clamp((Lin-bg-N[0])/(N[1]-N[0]),0,1);
 if(ev.steady){const w=Math.floor(now/LM.hear.window2),key='r'+p.id+':'+ev.key;if(L.hearState.windowAt[key]===w)return;L.hearState.windowAt[key]=w;if(die(L,p.id,152,w)>=pr)return;}
 else if(die(L,p.id,153,ev.seq)>=pr)return;
 if(ev.sev<=0)return;
 LM.stats.noticed++;
 if(p.civ)townHeard(sim,L,p,ev,Lin,null);
}
/* Waking is not a switch. A sleeper's own draw (hearRow) says whether a sound wakes him; this says when: from the sound
   to a man awake enough to know it, a second or two for a light sleeper to whom it is loud, up to twenty for a deep
   one to whom it is barely enough (EST, after the smoke-alarm waking studies: most adults roused within half a minute
   of a signal at the pillow, the deepest sleepers last), each at a draw of his own about that. A man already surfacing
   whom a louder sound reaches surfaces sooner. Before 7.10's fix everyone a sound woke woke in the step it was heard:
   the launch's DShK woke 345 to 513 people in one step, one of THE BARGE's slowest steps. */
function rouse(sim     ,L     ,p     ,ev     ,why     ,Lin     ,over     ,depth     ){
 const R=LM.sleep.rouse,D=LM.sleep.depth,now=sim.time;
 const deep=clamp((depth-D[0])/(D[1]+LM.sleep.low-D[0]),0,1);
 const at=now+(R.fast+R.slow*deep*DM.exp(-Math.max(0,over)/R.fade))*pick(L,R.spread,p.id,155,(ev&&ev.seq)|0);
 const q=L.surfacing.get(p.id);
 if(q&&q.at<=at)return;
 L.surfacing.set(p.id,{at,ev,why,Lin});
 if(at<L.surfaceNext)L.surfaceNext=at;
}
/* Those whose time to be awake has come (life.hear, every step), in the order they began to surface. */
function surface(sim     ,L     ){
 const now=sim.time;if(!L.surfacing.size||now<L.surfaceNext)return;
 let next=Infinity;
 for(const [pid,q] of L.surfacing){if(q.at>now){if(q.at<next)next=q.at;continue;}L.surfacing.delete(pid);wake(sim,L,L.people[pid],q.ev,q.why,q.Lin);}
 L.surfaceNext=next;
}
/* A man of Life's on his feet, or made a unit asleep. */
function hearUnit(sim     ,L     ,u     ,p     ,ev     ,Lin     ,bg     ,d     ){
 const now=sim.time;
 if(u.lifeState.sleep){hearRow(sim,L,p,ev,Lin,bg,false);return;}
 if(ev.team===L.team&&ev.sev<=0&&ev.kind!=='bark')return;
 const N=LM.hear.notice,V=LM.hear.vigil,vig=p.civ?1:vigil(sim,L,u,p);
 const margin=N[0]+V.fresh+(1-vig)*(V.tired-V.fresh);
 const pr=clamp((Lin-bg-margin)/(N[1]-N[0]),0,1);
 if(ev.steady){const w=Math.floor(now/LM.hear.window2),key='u'+u.id+':'+ev.key;if(L.hearState.windowAt[key]===w)return;L.hearState.windowAt[key]=w;if(die(L,u.id,161,w*977+strN(ev.key||''))>=pr)return;}
 else if(die(L,u.id,162,ev.seq)>=pr)return;
 LM.stats.noticed++;
 if(ev.kind==='bark'){p.heardBark=now;return;}
 if(ev.sev<=0)return;
 if(p.civ){townHeard(sim,L,p,ev,Lin,u);return;}
 /* his own side's words he knows for what they are, unless they are the alarm; and a noise one of his own made close
    by him, he knows who made it */
 if(ev.team===L.team&&ev.kind==='shout'&&!ev.alarmWord)return;
 if(ev.team===L.team&&typeof ev.by==='number'&&!ev.alarmWord&&ev.kind!=='rifle'&&ev.kind!=='mg'&&ev.kind!=='pistol'){const v=sim.unitById(ev.by);if(v&&dist(u,v)<25)return;}
 const indoor=!!(sim.indoors&&sim.indoors(u)),err=(4+d*.13)*(indoor?1.6:1),a=die(L,u.id,163,ev.seq)*6.283,r=die(L,u.id,164,ev.seq)*err;
 const cx=ev.x+DM.cos(a)*r,cy=ev.y+DM.sin(a)*r;
 let lvl=ev.sev;
 if(ev.kind==='suppressed'&&d<40)lvl=.6;
 /* the siren or the bell without the alarm is the air raid (life.hq): men to their posts and shelters, not the enemy in
    the place; the words of the alarm are the alarm */
 if(ev.kind==='siren'||ev.kind==='bell')lvl=L.alarm?Math.max(lvl,.6):.3;
 else if(ev.alarmWord)lvl=Math.max(lvl,L.alarm?.6:.3);
 /* Helicopters heard far off, or passing over, are the duty officer's, and his first act on them is the air-raid drill
    (life.hq), not the company's alarm: a garrison two or three kilometres behind the front hears its own side's
    helicopters and the enemy's all night. One heard close and low in the place, hovering, coming down, on the ground or
    lifting off it (steadySources), is men being put down here: that is the enemy in the place (HARD). */
 const landing=ev.kind==='rotor'&&!!ev.landing&&d<LM.hear.landing.near;
 if(landing)lvl=Math.max(lvl,.6);
 const shots=ev.kind==='rifle'||ev.kind==='mg'||ev.kind==='pistol'||ev.kind==='cannon';
 /* shots that go on (three in half a minute) are firing, whoever is counting */
 let n=ev.n;if(shots){const H=p.shotLog||(p.shotLog=[]);H.push(now);while(H.length&&now-H[0]>30)H.shift();n=Math.max(n,H.length);}
 stimulus(sim,L,u,p,{kind:shots?'shots':landing?'landing':ev.kind,what:n>=3&&shots?'firing':landing?LANDING[ev.landing]:ev.what,n,level:lvl,heard:true,
  x:clamp(cx,0,sim.map.w),y:clamp(cy,0,sim.map.h),cx,cy,d,report:!(ev.alarmWord||ev.kind==='siren'||ev.kind==='bell')});
}
const LANDING     ={hover:'a helicopter hovering close by',landing:'a helicopter coming down close by',ground:'a helicopter on the ground close by',
 lifting:'a helicopter lifting off close by'};
/* How alert a man on duty is, 0..1: a fresh relief scans well; ten to fifteen per cent of it is gone in the first half
   hour and the rest goes slowly (Mackworth; r9 §6); and the body's low between three and five (EST a tenth). */
function vigil(sim     ,L     ,u     ,p     ){
 if(p.alarm>=.3)return 1;
 const on=u.lifeState.postAt!=null?sim.time-u.lifeState.postAt:3600;
 let v=1-.15*(1-DM.exp(-on/900))-.1*Math.min(1,on/7200);
 const s=tod(L,sim.time);if(s>=3*3600&&s<5*3600)v-=.1;
 /* from first light the guard is on heightened alert (stand-to at nautical twilight, EST): eyes on the arc again */
 if(s>=LM.twilight.nautical&&s<LM.twilight.sunrise+3600)v=Math.max(v,.95);
 return clamp(v,.4,1);
}
/* The steady sources, polled: craft (A5's rcSoundSources), rotors, lorries on the move, the crane, generators, drones. */
function steadySources(sim     ,L     ){
 const out=[],L1=LM.levels;
 const water=(x     ,y     )=>!!(sim.waterDepth&&x>0&&y>0&&x<sim.map.w&&y<sim.map.h&&sim.waterDepth(x,y)>.3);
 /* each craft its own source, keyed by the craft (a man hears one boat's engine as one noise for ten seconds, whichever
    others start or stop: keyed by its place in the list, two boats swapped keys as one stopped); an engine is an engine
    on the river, paddles are paddles */
 if(sim.rcSoundSources)(sim.rcSoundSources()||[]).forEach((s     ,i     )=>out.push({key:'rc'+(s.craft??s.id??('#'+i)),kind:s.kind==='paddles'||s.kind==='oars'?'paddles':'outboard',
  x:s.x,y:s.y,L1:s.L1,lf:s.low!==false,water:true,team:s.team??null,steady:true}));
 /* the aircraft as rotors.ts gives them (its level by type and by its work: harder in the hover, idling on the ground),
    and whether it is low in the place (over the map, not beyond its edge): hovering, coming down under the flare height,
    on the ground, lifting off it (hearUnit) */
 const rs=sim.rotorSoundSources?sim.rotorSoundSources():(sim.rotors||[]).filter((h     )=>h.state!=='GONE'&&h.state!=='WAITING'&&h.state!=='DOWN')
  .map((h     )=>({x:h.x,y:h.y,L1:L1.rotor,id:h.id,team:h.team,state:h.state,h:h.h,speed:h.speed}));
 for(const s of rs){if(!(s.x>-6000&&s.x<sim.map.w+6000&&s.y>-6000&&s.y<sim.map.h+6000))continue;
  const over=s.x>=0&&s.y>=0&&s.x<=sim.map.w&&s.y<=sim.map.h,st=s.state,K=LM.hear.landing;
  const landing=!over?null:st==='HOVER'?((s.speed??0)<K.slow?'hover':null):st==='LANDED'||st==='UNLOADING'||st==='BOARDING'?'ground':st==='LIFTING'?'lifting':
   st==='APPROACH'&&(s.h??99)<K.low?'landing':null;
  out.push({key:'rotor'+s.id,kind:'rotor',x:s.x,y:s.y,L1:s.L1||L1.rotor,lf:true,water:water(s.x,s.y),team:s.team??0,steady:true,landing,air:s.id});}
 for(const t of sim.transports||[])if(t.hp>0&&t.path&&t.path.length&&!t.departed)out.push({key:'tr'+t.id,kind:t.team===L.team?'lorry':'engine',x:t.x,y:t.y,L1:L1.engine,lf:true,team:t.team,steady:true});
 for(const v of sim.vehicles||[])if(v&&v.hp>0&&v.x>0&&(v.speedNow>1||v.path&&v.path.length)&&!v.departed)out.push({key:'v'+v.id,kind:v.team===L.team?'lorry':'engine',x:v.x,y:v.y,L1:L1.engine,lf:true,team:v.team,steady:true});
 const W=L.work;if(W&&W.on&&W.lifting&&W.crane)out.push({key:'crane',kind:'crane',x:W.crane.x,y:W.crane.y,L1:L1.crane,lf:true,team:L.team,steady:true});
 if(sim.power)for(const n of sim.power.nodes)if((n.kind==='genset'||n.kind==='teamgen')&&n.live&&!n.dead)out.push({key:'g'+n.id,kind:'generator',x:n.x,y:n.y,L1:n.kind==='teamgen'?96:90,lf:true,team:n.team??1,steady:true});
 if(sim.drones)for(const d of sim.drones.list){if(d.state==='GONE'||d.state==='DOWN'||d.state==='RELOAD'||d.quiet)continue;const K=S.droneModel&&S.droneModel.kinds[d.kind];if(!K||!K.noise)continue;
  /* (Small things in the hand) struck, it is as loud as the propellers it has left (d.loud, their share; d.quiet, none: drone-body.ts) */
  out.push({key:'dr'+d.id,kind:'drone',x:d.x,y:d.y,L1:K.noise+12+(d.loud>0?10*log10(d.loud):0),team:d.team,steady:true});}
 /* and any other part's: S.lifeModel.sources, functions (sim) => [{key, kind, x, y, L1, lf, water, team}] */
 for(const f of LM.sources)for(const q of f(sim)||[])out.push({steady:true,...q});
 return out;
}
const LIFE_HEAR={name:'life.hear',reads:['sound.events','units','life.people'],writes:['life.people','life.heard'],after:['life.clock'],when:live,run(sim     ){
 const L=sim.life,now=sim.time;
 surface(sim,L);
 if(L.pend.size)for(const [k,e] of L.pend){if(now-e.t0<LM.hear.window)continue;L.pend.delete(k);hearEvent(sim,L,e);}
 const H=L.hearState,step=LM.hear.poll/LM.hear.slices;
 if(now>=H.next){
  H.next=Math.max(H.next+step,now-step);
  if(H.slice===0){H.sources=steadySources(sim,L);LM.stats.polls++;}
  for(const s of H.sources)hearEvent(sim,L,s,{slice:H.slice});
  H.slice=(H.slice+1)%LM.hear.slices;
  if(H.slice===0&&Object.keys(H.windowAt).length>20000)H.windowAt={};
 }
}};

/* ---- waking, noticing, reporting ----------------------------------------------------------------------------------- */
function wake(sim     ,L     ,p     ,ev     ,why     ,Lin     ){
 const now=sim.time;
 if(p.state!=='asleep'&&p.state!=='asleep-unit')return null;
 LM.stats.woke++;L.tally.woken++;const k=ev?ev.kind:why;L.tally.wokenBy[k]=(L.tally.wokenBy[k]||0)+1;
 if(L.tally.turnout.firstWoken==null&&L.alarm)L.tally.turnout.firstWoken=now;
 p.wokeAt=now;p.why=why;
 if(ev&&ev.sev>0){p.alarm=Math.max(p.alarm,ev.sev*.7);p.alarmAt=now;}
 const b=p.b>=0&&sim.buildings[p.b];
 const where=b?' in '+(b.label||(p.civ?'his house':'the '+(b.kind||'building'))):'';
 say(sim,L,(p.civ?'':(p.squad?p.squad.toLowerCase()+': ':''))+p.name+' wakes'+where+': '+why+'.','wake',{pid:p.id,cause:ev?ev.kind:'routine'});
 if(p.role==='resident'){
  p.state='awake';
  if(ev&&ev.sev>0)townHeard(sim,L,p,ev,Lin,null);
  else p.decideAt=now+pick(L,LM.town.hear,p.id,171,Math.floor(now))+thinkTown(L,p);
  return null;
 }
 const u=promote(sim,L,p,why,ev,true);
 if(u&&!L.alarm)u.lifeState.again=now+pick(L,LM.sleep.again,p.id,172,Math.floor(now));
 /* a soldier woken by shots tells the duty NCO, who rings it through; but not the garrison's own siren, bell or alarm
    shouted, which are no news to the guardroom (on the air raid's siren, for helicopters two kilometres off and nothing
    else, the men it woke reported it, and a report of it agreed with one of glass breaking: the enemy alarm at 218 s) */
 if(u&&!p.civ&&ev&&ev.sev>=.6&&ev.x!=null&&!L.alarm&&ev.kind!=='siren'&&ev.kind!=='bell'&&!ev.alarmWord)
  report(sim,L,p,u,{kind:ev.kind==='rifle'||ev.kind==='mg'||ev.kind==='pistol'?'shots':ev.kind,what:ev.what,level:ev.sev,x:ev.x,y:ev.y,heard:true,via:'phone'});
 return u;
}
/* Something reached him: his alarm rises to what it means, and he does what that level asks of a man in his job. */
function stimulus(sim     ,L     ,u     ,p     ,s     ){
 const now=sim.time,lvl=s.level||0;
 if(lvl<=0)return;
 const fresh=now-(p.lastNotice[s.kind]||-1e9)>LM.alarm.again,up=lvl>p.alarm+.05,more=(s.n||1)>=3&&(p.lastN||1)<3;
 if(!up&&!fresh&&!more)return;
 p.lastN=Math.max(p.lastN||1,s.n||1);
 p.lastNotice[s.kind]=now;
 p.alarm=Math.max(p.alarm,lvl);p.alarmAt=now;u.alert=p.alarm;
 u.lifeState.last={x:s.x,y:s.y,t:now,kind:s.kind};
 if(sim.startle&&s.x!=null)sim.startle(u,{x:s.x,y:s.y},s.heard?'heard':'seen');
 const dark=!!(sim.isDark&&sim.isDark());
 /* (not in the air raid's blackout: lights out is lights out) */
 if(p.alarm>=.3&&dark&&p.alarm<.9&&!L.airRaid)u.lifeState.torch=true;
 if(p.alarm>=.6&&(sim.postureWant?sim.postureWant(u):u.posture)==='stand'&&!p.civ)u.posture='crouch';
 /* a hand flare, where trained, over a place he cannot make out (flares.js) */
 if(p.alarm>=.6&&dark&&!p.civ&&sim.fireFlare&&u.flareKit&&u.flareKit.HAND>0&&s.x!=null&&dist(u,s)>25&&((p.person&&p.person.training)||.5)>.5&&now-(u.flareAt||-99)>60){
  sim.fireFlare(u,{x:s.x,y:s.y},'HAND');u.flareKit.HAND--;}
 say(sim,L,whoSays(L,p,u)+' '+(s.heard?'hears ':'sees ')+(s.what||s.kind)+(s.x!=null?', '+compass(u,s.cx!=null?{x:s.cx,y:s.cy}:s):'')+'.','notice',{pid:p.id,level:p.alarm,cause:s.kind});
 if(s.report!==false)report(sim,L,p,u,s);
 if(p.alarm>=.9&&!p.civ)fight(sim,L,u,p,s);
}
const postName=(L     ,key     )=>{const q=L.posts.find((x     )=>x.key===key);return q?q.name:key;};
const roleName=(p     )=>({chief:'The chief of the guard',corporal:'The corporal of the guard',guard:'A man of the awake relief',patrol:'The patrol',dutyNco:'The duty NCO',orderly:'The orderly',
 officer:'The duty officer',radio:'The signaller',runner:'The runner',drone:'The drone crew',gunner:'A gunner of the battery',docker:'A docker',clerk:'The clerk',foreman:'The foreman',
 craneman:'The craneman',watchman:'The barge\'s watchman',resident:'A townsman',soldier:'A soldier',aa:'A launcher gunner'}       )[p.role]||p.title||p.name;
const whoSays=(L     ,p     ,u     )=>p.post&&u&&u.lifeState.duty==='post'?'The sentry at '+postName(L,p.post):roleName(p);
function compass(u     ,s     ){
 const a=DM.atan2(s.y-u.y,s.x-u.x),k=((Math.round(a/(Math.PI/4))%8)+8)%8,d0=Math.hypot(s.y-u.y,s.x-u.x),d=d0>=1000?Math.round(d0/500)*500:Math.round(d0/10)*10;
 return(d<15?'close by to the ':d0>=1000?'far off, a few kilometres, to the ':'about '+d+' m to the ')+['east','south-east','south','south-west','west','north-west','north','north-east'][k];
}
/* A report, by his link: a post's field telephone or radio, a patrol's radio, a voice in the guardroom; on to the duty
   officer by the guardroom's telephone. A sentence about what he believes, with his error and its age. */
function report(sim     ,L     ,p     ,u     ,s     ){
 const now=sim.time,K=LM.link;
 const key=s.kind;if(now-(p.reported[key]||-1e9)<LM.alarm.again&&!((s.level||0)>=.6&&(p.reportedLevel||0)<.6)&&!((s.n||1)>=3&&(p.reportedN||1)<3))return null;
 p.reportedN=Math.max(p.reportedN||1,s.n||1);
 /* with the garrison stood to, the net is for where the enemy is, not for doors and dogs */
 if(L.alarm&&(s.level||0)<.6&&!WHERE.has(key))return null;
 /* two men side by side (a patrol, a post of two) send one report: the one who has the set or the handset */
 const sk=(p.squad||'')+':'+key,said=L.said||(L.said=new Map()),prev=said.get(sk);
 if(prev&&now-prev.t<60&&u&&Math.hypot(prev.x-u.x,prev.y-u.y)<15&&prev.by!==p.id)return null;
 if(u)said.set(sk,{t:now,x:u.x,y:u.y,by:p.id});
 p.reported[key]=now;p.reportedLevel=Math.max(p.reportedLevel||0,s.level||0);
 let via=s.via;
 if(!via){
  const post=p.post&&u&&u.lifeState.duty==='post'?L.posts.find((x     )=>x.key===p.post):null;
  via=post?(post.phone?'phone':'radio'):p.role==='patrol'?'radio':p.civ?'voice':p.role==='chief'?'chief':p.role==='corporal'||p.role==='guard'?'voice':
   p.role==='officer'||p.role==='radio'||p.role==='runner'||p.role==='drone'?'hq':'phone';
 }
 if(p.civ&&via==='voice'&&u){const near=nearestDuty(sim,L,u);if(!near||dist(near,u)>25)return null;}
 const f=Math.floor(now);
 /* (a runner: as long as he takes to run it, lifeReport; else EST a minute to three) */
 const d1=via==='phone'?pick(L,K.phone,p.id,181,f):via==='radio'?pick(L,K.radio,p.id,182,f):via==='hq'||via==='chief'?0:
  via==='runner'?(s.runFor??pick(L,[60,180],p.id,186,f)):pick(L,K.voice,p.id,183,f);
 const atGuard=now+d1,atHq=via==='hq'?now+pick(L,K.voice,p.id,184,f):atGuard+pick(L,K.relay,p.id,185,f);
 const conf=s.conf??(({enemy:.9,shots:.8,breach:.9,down:.95,empty:.9,missed:.6,figure:.5,dogs:.3,engine:.5,outboard:.5,rotor:.7,drone:.85,steps:.35,warning:.9,fire:.9,clear:.5,
  landing:.8}       )[s.kind]??.35);
 const r={id:++L.seq,kind:s.kind,what:s.what||WHAT[s.kind]||s.kind,x:s.x,y:s.y,t:now,atGuard,atHq,conf,by:p.id,byName:p.name,role:p.role,via,n:s.n||1,level:s.level||.3,heard:!!s.heard,post:s.post||null};
 L.transit.push(r);L.tally.reports++;
 say(sim,L,whoSays(L,p,u)+' reports '+r.what+(via==='phone'?' by field telephone':via==='radio'?' by radio':via==='hq'?'':via==='chief'?' to the duty officer by telephone':
  via==='runner'?' by a runner':' to the guardroom')+'.','report',{pid:p.id,report:r.id,cause:s.kind});
 return r;
}
/* Seen, and what he takes it for, by the rule a man of the garrison tells an enemy by (duty): a thing he has plainly in
   view (sure .9 and over) is the enemy when it is close (EST 12 m for a man, 40 m for a boat, near enough to see the
   men in it and what they carry), in good light, firing, or several men together; else, and anything half seen (.3 to
   .9), a figure he cannot account for: suspicion. Under .3 he has nothing to say. Returns the stimulus record or null. */
function sighting(sim     ,u     ,W     ,at     ,sure     ){
 const k=clamp(+sure||0,0,1);if(k<.3)return null;
 const n=W.n||1,d=Math.hypot(at.x-u.x,at.y-u.y),boat=W.kind==='boat';
 const lit=sim.lightLevelAt?sim.lightLevelAt({x:at.x,y:at.y})>.75:false;
 const told=k>=.9&&(W.kind==='enemy'||d<(boat?40:12)||lit||!!W.firing||n>=3);
 return{kind:told?'enemy':'figure',what:W.text||(told?(n>1?n+' armed men':'an armed man'):boat?'a shape on the water':'a figure he cannot make out'),
  level:told?.6:.3,x:clamp(at.x,0,sim.map.w),y:clamp(at.y,0,sim.map.h),n,heard:false};
}
/* A man of theirs whom Life does not run (the island's post, a launch's crew, the battalion's reserve): a record of his
   own in Life's people (never in its units: nobody here moves or wakes him), so that his reports carry his name, are
   not said twice, and are told apart from another man's (two reports that agree are two men's). */
function outsider(sim     ,L     ,u     ){
 const M=L.outsiders||(L.outsiders=new Map());let id=M.get(u.id);
 if(id!=null)return L.people[id];
 const c=u.rcCraft!=null&&sim.rcById?sim.rcById(u.rcCraft):null,cq=c?sim.squads.find((s     )=>s.key===c.callsign):null,q=sim.squads.find((s     )=>s.key===u.squad);
 const cap=(t     )=>t?t.replace(/^./,(ch     )=>ch.toUpperCase()):t;
 const title=c?'The crew of '+(cq&&cq.campaignName||'a boat of theirs'):cap(q&&q.campaignName)||'A soldier';
 id=L.people.length;
 const p={id,key:null,role:'other',mil:true,civ:false,weapon:u.weapon||null,squad:u.squad||null,order:0,b:-1,room:-1,bed:null,hh:-1,age:30,state:'unit',u:u.id,
  sd:0,nerve:.5,alarm:0,alarmAt:-1e9,wokeAt:null,why:null,clothes:true,keeps:true,person:u.person||null,post:null,sleepAt:null,wakeAt:null,heardBark:-1e9,
  reported:{},lastNotice:{},name:(u.person&&u.person.name)||title,title,outside:true};
 L.people.push(p);M.set(u.id,id);
 return p;
}
/* How a man Life does not run gets word to the guardroom (EST): a craft's crew and a man with a set by radio; a man a
   few paces from one of Life's on duty by his voice; else a runner, as long as the run takes him at night (3 m/s) to
   the nearest post or the guardroom. */
function linkOf(sim     ,L     ,u     ){
 if(u.rcCraft!=null||u.radio)return{via:'radio'};
 const v=nearestDuty(sim,L,u);if(v&&dist(u,v)<25)return{via:'voice'};
 let d=Infinity;for(const q of L.posts)d=Math.min(d,Math.hypot(q.x-u.x,q.y-u.y));
 const G=L.rec.guard&&L.rec.guard.guardroom;if(G)d=Math.min(d,Math.hypot(G.x-u.x,G.y-u.y));
 return{via:'runner',runFor:Number.isFinite(d)?Math.round(d/3):120};
}

/* What any man of theirs half-sees or hears, put to Life: a report by his link (radio, field telephone, runner, voice)
   that becomes suspicion, a look or the alarm by Life's own rules when it reaches the guardroom and the duty officer
   (chiefOfGuard, life.hq: a figure is a look, the pair sent and the posts told, the drone up; the enemy made out, or
   firing, or two reports that agree, is the alarm). For a man of Life's own it is what reached him (stimulus: his
   alarm, his torch, his report by his own link, his fight). For the men Life does not run, mode-pristan.js calls it.
     by     a man of theirs (a unit of team 1, or its id), or a craft of theirs (its first able man speaks for it)
     what   his words for it ('a boat on the backwater, men in it'), or {text, kind, n, firing}: kind 'boat' for a craft
            with men in it, 'enemy' when he can tell, a sound's kind when heard ('outboard', 'shots', 'shout'...)
     at     {x, y}: where he makes it out to be
     sure   0..1: how sure he is of it (the battle's own certainty: u.spotted, v.rcSpotted, c.spotted): under .3 he has
            nothing to say, .3 to .9 he half sees it, .9 and over he sees it plainly (sighting); for a sound, that he heard
     opts   {heard: true} for a sound; {via: 'radio'|'phone'|'runner'|'voice', runFor: s} to say his link; {n}
   Returns the report on its way ({atGuard, atHq}: when it reaches the guardroom and the duty officer), or null when he
   has nothing new to say (the same thing said in the last two minutes, unless he is now surer or sees more; with the
   garrison stood to, anything not about where the enemy is). Off, or outside a Life battle, it returns null. */
P.lifeReport=function(by     ,what     ,at     ,sure     ,opts     ){
 if(!live(this)||!at||at.x==null)return null;
 const L=this.life;opts=opts||{};
 let u=typeof by==='number'?this.unitById(by):by;
 if(u&&u.seats&&u.T){const c=u;u=null;for(const q of c.seats){if(q.id==null)continue;const v=this.unitById(q.id);if(v&&!v.dead&&!v.incapacitated&&!v.pw){u=v;break;}}}
 if(!u||u.team!==L.team||u.dead||u.incapacitated||u.pw||u.surrendered||u.civilian&&!u.lifeState)return null;
 const W=typeof what==='string'?{text:what}:{...(what||{})};if(opts.n!=null&&W.n==null)W.n=opts.n;
 let s     ;
 if(opts.heard||W.heard){if((+sure||0)<.3)return null;const kind=W.kind||'shout',lvl=W.level??SEV[kind]??.3;if(lvl<=0)return null;
  s={kind,what:W.text||WHAT[kind]||'a noise',level:lvl,x:clamp(at.x,0,this.map.w),y:clamp(at.y,0,this.map.h),n:W.n||1,heard:true};}
 else s=sighting(this,u,W,at,sure);
 if(!s)return null;
 const pid=u.lifeState?u.lifeState.pid:null,own=pid!=null&&pid>=0&&L.people[pid]&&L.people[pid].u===u.id;
 if(own&&(u.lifeState.sleep||u.lifeState.parked))return null;
 if(own){const n0=L.tally.reports;stimulus(this,L,u,L.people[pid],s);return L.tally.reports>n0?L.transit[L.transit.length-1]||null:null;}
 const p=outsider(this,L,u),link=opts.via?{via:opts.via,runFor:opts.runFor}:linkOf(this,L,u);
 s.via=link.via;if(link.runFor!=null)s.runFor=link.runFor;
 return report(this,L,p,u,s);
};
function nearestDuty(sim     ,L     ,u     ){let best=null,bd=Infinity;for(const id of L.units){const v=sim.unitById(id);if(!v||!v.alive||v.civilian||v.lifeState.parked||v.lifeState.sleep)continue;const d=dist(u,v);if(d<bd){bd=d;best=v;}}return best;}
/* Fighting: the section's drill (ai-section.js), a shout everybody within voice range hears, the alarm by radio. */
function fight(sim     ,L     ,u     ,p     ,s     ){
 if(u.lifeState.duty==='fight')return;
 u.lifeState.duty='fight';u.manual=false;u.manualUntil=0;u.roe='free';u.roeOrder=null;u.paceOrder='auto';u.lifeState.torch=false;
 shout(sim,L,u,words(L).enemy,true);
 if(!L.alarm)sim.lifeAlarm(whoSays(L,p,u).toLowerCase()+' in a fight',s&&s.x!=null?{x:s.x,y:s.y}:{x:u.x,y:u.y},p.name);
}
/* A man's words, heard as a shout by everyone it reaches (the level at a metre of a shout, sound-level.js), with what
   they mean: the challenge is the garrison's own, the alarm is the alarm. */
function shout(sim     ,L     ,u     ,words     ,alarm     ){
 const indoor=!!(sim.indoors&&sim.indoors(u));
 hearEvent(sim,L,{kind:'shout',x:u.x,y:u.y,L1:LM.levels.shout,indoor,by:u.id,team:L.team,what:'"'+words+'"',sev:alarm?.6:.3,alarmWord:!!alarm});
 u.lifeState.said={words,t:sim.time};
}

/* ---- the alarm ---------------------------------------------------------------------------------------------------- */
/* Raised by the chief of the guard or the duty officer when the picture says the enemy is in the place; also for the
   tests. The barracks woken by the duty NCO's shout and the siren at the level they reach, the battery's bell, the
   posts and patrols told by radio, the resting relief woken, the searchlights lit, the launchers watching the sky. */
P.lifeAlarm=function(why     ,at     ,by     ){
 const L=this.life;if(!L)return null;if(L.alarm)return L.alarm;
 const now=this.time;
 L.alarm={t:now,why:why||'the alarm',at:at?{x:at.x,y:at.y}:null,by:by||'the duty officer'};
 L.tally.alarmAt=now;L.tally.alarmWhy=L.alarm.why;
 say(this,L,'ALARM: '+L.alarm.why+'. "'+words(L).company+'"','alarm');
 if(this.log)this.log('THE ALARM / THEM',hhmm(L,now)+': '+L.alarm.why+'.');
 for(const id of L.units){const u=this.unitById(id);if(!u||!u.alive||u.lifeState.parked||u.lifeState.sleep)continue;const p=L.people[u.lifeState.pid];
  if(p.civ)continue;
  p.alarm=Math.max(p.alarm,.6);p.alarmAt=now;u.alert=p.alarm;u.roe='free';u.roeOrder=null;u.lifeState.torch=false;
  const D=u.lifeState.duty;
  if(D==='post'||D==='guardroom'||D==='patrol'||D==='patrol-wait'||D==='relief'||D==='investigate'||D==='battery'||D==='hq'||D==='barracks'){u.manual=false;u.paceOrder='auto';}
  if(D==='awake'&&!p.keeps){u.lifeState.duty='arms';if(this.life.barracks)walk(this,u,this.life.barracks.door,'walk','To the arms room');}
 }
 L.rousing={until:now+60,next:now};
 if(L.sirenAt)L.siren={until:now+90,next:now,at:L.sirenAt};
 if(L.bellAt)L.bell={until:now+45,next:now,at:L.bellAt};
 for(const r of L.reliefs)for(const id of r){const p=L.people[id];if(p.state==='asleep'||p.state==='asleep-unit')wake(this,L,p,null,'the guard stood to',0);}
 if(this.heat)this.heat.alert=true;
 return L.alarm;
};
function rousing(sim     ,L     ){
 const now=sim.time;
 const N=unitOf(sim,L.dutyNco)||unitOf(sim,L.orderly);
 if(L.rousing&&now<L.rousing.until&&now>=L.rousing.next&&N&&N.alive&&!N.incapacitated&&L.barracks){
  L.rousing.next=now+3;
  /* his voice in each room of the barracks in turn, the corridor's doors open */
  const R=L.bIndex.get(L.barracks.b),rooms=R?R.rooms.filter((r     )=>r.kind!=='corridor'):[];
  const room=rooms.length?rooms[Math.floor((now-L.alarm.t)/3)%rooms.length]:null;
  const at=room?{x:(room.x0+room.x1)/2,y:(room.y0+room.y1)/2}:{x:N.x,y:N.y};
  hearEvent(sim,L,{kind:'shout',x:at.x,y:at.y,L1:LM.levels.shout,indoor:true,by:N.id,team:L.team,what:'"'+words(L).company+'"',sev:.6,alarmWord:true});
 }
 for(const k of ['siren','bell']){const A=L[k];if(!A||now>=A.until||now<A.next)continue;A.next=now+2;
  if(sim.soundEvent)sim.soundEvent(k,A.at.x,A.at.y,{L1:k==='siren'?LM.levels.siren:LM.levels.bell,by:'team:'+L.team});}
}

/* ---- life.alarm: what each man makes of what reaches him, the guard's drills, the turn-out ------------------------------ */
const LIFE_ALARM={name:'life.alarm',reads:['units','life.people','life.picture'],writes:['life.people','units.task','life.picture'],every:.5,after:['life.hear'],when:live,run(sim     ){
 const L=sim.life,now=sim.time;
 rousing(sim,L);
 /* reports arriving at the guardroom, and into the company's picture (ai-picture.js) */
 if(L.transit.length){const keep=[];for(const r of L.transit){if(now>=r.atGuard){L.picture.push(r);intoCompany(sim,r);}else keep.push(r);}L.transit=keep;}
 for(let i=0;i<L.units.length;i++){const u=sim.unitById(L.units[i]);if(!u||u.lifeState.parked)continue;duty(sim,L,u,L.people[u.lifeState.pid]);}
 chiefOfGuard(sim,L);
 for(const I of L.inv)stepInvestigation(sim,L,I);
 L.inv=L.inv.filter((I     )=>I.phase!=='DONE');
 turnout(sim,L);
 nearSleepers(sim,L);
 strikes(sim,L);
 searchlights(sim,L);
 watchWindows(sim,L);
 if(L.dirtyNet){if(sim.refreshCommandStructure)sim.refreshCommandStructure();L.dirtyNet=false;}
}};
function intoCompany(sim     ,r     ){
 const co=sim.companyNode&&sim.companyNode(sim.life?sim.life.team:1);if(!co||r.x==null||!sim.mergeCommandReport||r.kind==='clear')return;
 sim.mergeCommandReport(co.reports,{id:null,x:r.x,y:r.y,time:r.t,source:r.heard?'sound':'sight',confidence:r.conf,kind:r.kind==='enemy'?'infantry':'unknown',by:null,team:(sim.life?sim.life.team:1),n:r.n});
}
/* One man of Life's, every half second. */
function duty(sim     ,L     ,u     ,p     ){
 const now=sim.time,S0=u.lifeState;
 if(S0.aboard)return;
 if(!u.alive||u.incapacitated||u.pw||u.surrendered){
  if(!p.downAt&&(u.incapacitated||u.dead||u.pw||u.surrendered)){p.downAt=now;p.state=u.dead?'dead':u.pw||u.surrendered?'taken':'down';
   if(p.state==='taken'&&p.civ)expectBack(sim,L,u,p);}
  return;
 }
 if(S0.sleep){u.path=[];return;}
 /* his head the wrong way first, then the right way */
 if(S0.wrongWay&&sim.startle){const W=S0.wrongWay;if(!W.done){sim.startle(u,W,'woke');W.done=true;}else if(now>=W.until){if(W.then)sim.startle(u,W.then,'heard');S0.wrongWay=null;}}
 if(S0.duty==='dress'){u.path=[];if(now<S0.dressUntil){u.intent=p.civ?'Woken: getting up':'Woken: dressing';return;}
  u.posture='crouch';afterDressing(sim,L,u,p);}
 /* back to sleep: woken for nothing, after a while */
 if(S0.duty==='awake'&&L.alarm&&!p.keeps&&L.barracks){S0.duty='arms';walk(sim,u,L.barracks.door,'walk','To the arms room');}
 if(S0.duty==='awake'&&!L.alarm&&p.alarm<.3&&now>=(S0.again||0)&&p.bed&&dist(u,p.bed)<3){park(sim,L,u,p);say(sim,L,p.name+' goes back to sleep.','wake',{pid:p.id});return;}
 if(S0.duty==='to-bed'&&now>=(S0.until||0)&&!L.alarm&&p.bed&&dist(u,p.bed)<3){park(sim,L,u,p);return;}
 if(p.civ){civilianDuty(sim,L,u,p);return;}
 /* What he sees. In a garrison town armed men walk the streets all night: a man seen is the enemy to him when he can
    tell (close, EST 12 m, or in good light), when he moves as an enemy moves (crouched, crawling, firing), or when there
    are several together; otherwise he is a figure to be challenged when he comes close. */
 let enemy=null,figure=null,nClear=0;
 for(const id of u.seen||[]){const v=sim.unitById(id);if(v&&v.team===L.foe&&v.alive)nClear++;}
 for(const id of u.seen||[]){const v=sim.unitById(id);if(!v||v.team!==L.foe||!v.alive)continue;const d=dist(u,v);
  const told=d<12||v.posture!=='stand'||now-(v.shotAt??-99)<3||nClear>=3||(sim.lightLevelAt?sim.lightLevelAt(v)>.75:false);
  if(told){if(!enemy||d<dist(u,enemy))enemy=v;}else if(!figure||d<dist(u,figure))figure=v;}
 if(!enemy&&!figure&&u.spotted)for(const k in u.spotted){const c=u.spotted[k];if(!(c>=.3&&c<.9))continue;const v=sim.unitById(+k);if(v&&v.team===L.foe&&v.alive&&dist(u,v)<200&&(!figure||dist(u,v)<dist(u,figure)))figure=v;}
 if(enemy)stimulus(sim,L,u,p,{kind:'enemy',what:nClear>1?nClear+' armed men':'an armed man, not one of ours',level:.6,x:enemy.x,y:enemy.y,n:nClear});
 else if(figure)stimulus(sim,L,u,p,{kind:'figure',what:(u.seen||[]).includes(figure.id)?'a man he cannot account for':'a figure he cannot make out',level:.3,x:figure.x,y:figure.y});
 /* A boat on the water he makes out (craft.js keeps it apart from a man's memory, in rcSpotted, so that his section does
    not lay its fire on the river bed): taken by the same rule (sighting). Before 7.10 Life's men looked at boats and
    made nothing of them; mode-pristan.js carried what they saw straight to the alarm. */
 if(u.rcSpotted&&sim.rcById){let best=null,bk=0;
  for(const k in u.rcSpotted){const c=u.rcSpotted[k];if(!(c>=.3)||c<=bk)continue;const o=sim.rcById(k);if(!o||o.team===L.team||o.state==='SUNK'||o.state==='GONE')continue;best=o;bk=c;}
  if(best){const n=(best.seats||[]).filter((q     )=>q.id!=null).length,s=sighting(sim,u,{kind:'boat',n,firing:sim.time-(best.shotAt??-99)<3,
    text:(best.kind==='socr'?'a gunboat':'a boat')+' on the water'+(n?', men in it':'')},best,bk);
   if(s){if(s.kind==='figure')s.what='something on the water';stimulus(sim,L,u,p,s);}}}
 const clear=enemy,half=figure;
 /* a sound memory from the battle's own ears (ai-picture.js hearShot, senses.js hearMovement): one model, a union */
 const m=u.memory;
 if(m&&m.source==='sound'&&now-m.time<1&&m.time>S0.memAt){S0.memAt=m.time;const steps=m.heard==='movement';
  stimulus(sim,L,u,p,{kind:steps?'steps':'shots',what:steps?'footsteps':'a shot',level:steps?.3:.6,heard:true,x:m.x,y:m.y});}
 if(u.suppression>.25||now-(u.shotAtAt??-99)<1)stimulus(sim,L,u,p,{kind:'fire',what:'rounds cracking past',level:.9,heard:true,x:m?m.x:u.x,y:m?m.y:u.y});
 /* a man of his own down, near and in sight (stealth.js fallSeen, from the finder's side) */
 if(now-(S0.downLook||-99)>=2){S0.downLook=now;
  for(let i=0;i<L.units.length;i++){const v=sim.unitById(L.units[i]);if(!v||v===u||v.lifeState.parked||v.lifeState.found||v.civilian||!(v.incapacitated||v.dead))continue;
   if(Math.abs(v.x-u.x)>25||Math.abs(v.y-u.y)>25||dist(u,v)>25||!sim.sight(u,v))continue;
   v.lifeState.found=now;stimulus(sim,L,u,p,{kind:'down',what:L.people[v.lifeState.pid].name+' down',level:.6,x:v.x,y:v.y});}}
 /* unusual barking, heard; but not where the guard knows its own are walking (a relief, the patrol, the pair) */
 if(L.bark.unusual&&now-p.heardBark<30&&p.alarm<.3&&L.bark.unusual.t>(p.barkSaid||-1)&&!ownAbout(sim,L,L.bark.unusual)){p.barkSaid=L.bark.unusual.t;
  stimulus(sim,L,u,p,{kind:'dogs',what:'dogs barking ('+L.bark.unusual.why+')',level:.3,heard:true,x:L.bark.unusual.x,y:L.bark.unusual.y});}
 if(p.role==='guard'&&S0.duty==='post')sentryDrill(sim,L,u,p,clear||half);
 if(S0.look&&now>(S0.look.until||Infinity))S0.look=null;
 /* suspicion fades when nothing more comes of it */
 if(p.alarm>0&&p.alarm<.6&&!L.alarm&&now-p.alarmAt>pick(L,LM.alarm.forget,p.id,191,0)){p.alarm=0;u.alert=0;S0.torch=false;}
}
function ownAbout(sim     ,L     ,at     ){
 for(const id of L.units){const v=sim.unitById(id);if(!v||!v.alive||v.lifeState.parked)continue;const D=v.lifeState.duty;
  if((D==='relief'||D==='patrol'||D==='investigate'||D==='sent')&&Math.hypot(v.x-at.x,v.y-at.y)<70)return true;}
 return false;
}
/* "Стой, кто идёт?" ... "Стой, стрелять буду!" ... a shot into the air ... then fire. A man with no nerve fires at once. */
function sentryDrill(sim     ,L     ,u     ,p     ,v     ){
 const now=sim.time,S0=u.lifeState;
 if(S0.drill&&S0.drill.stage>=3)return;
 if(!S0.drill){
  if(!v||dist(u,v)>LM.alarm.challenge||L.alarm)return;
  if(p.nerve<.2&&(u.seen||[]).includes(v.id)){say(sim,L,'The sentry at '+postName(L,p.post)+' opens fire without a word.','drill',{pid:p.id});S0.drill={stage:3,at:now};fight(sim,L,u,p,{x:v.x,y:v.y});return;}
  S0.drill={stage:1,at:now+3,who:v.id};shout(sim,L,u,words(L).halt,false);
  say(sim,L,'The sentry at '+postName(L,p.post)+': "'+words(L).halt+'"','drill',{pid:p.id});
  return;
 }
 const D=S0.drill;if(now<D.at)return;
 if(D.stage===1){D.stage=2;D.at=now+2.5;shout(sim,L,u,words(L).fire,false);say(sim,L,'The sentry at '+postName(L,p.post)+': "'+words(L).fire+'"','drill',{pid:p.id});return;}
 if(D.stage===2){D.stage=3;
  if(u.rounds>0&&sim.sound){u.rounds--;sim.sound('rifle',u);}
  say(sim,L,'The sentry at '+postName(L,p.post)+' fires a warning shot into the air.','drill',{pid:p.id});
  u.roe='free';u.roeOrder=null;u.manual=false;
  report(sim,L,p,u,{kind:'warning',what:'a warning shot at '+postName(L,p.post),level:.9,x:u.x,y:u.y,via:'voice'});
  if(!L.alarm)sim.lifeAlarm('a warning shot at '+postName(L,p.post),{x:u.x,y:u.y},'the sentry at '+postName(L,p.post));
 }
}
/* Up and dressed: the guard and the duty section have their weapons by them; the company goes to the arms room on the
   alarm; a man woken for nothing lies awake a while; the drone crew goes to its set. */
function afterDressing(sim     ,L     ,u     ,p     ){
 const S0=u.lifeState;
 S0.dressUntil=0;
 if(p.keeps||p.role==='guard'||p.role==='corporal'||p.role==='chief'){
  arm(u);u.intent=duties(p);
  S0.duty=p.role==='guard'?'guardroom':p.role==='drone'?'drone':p.squad==='DUTY SECTION'?'muster':p.role==='officer'?'hq':'ready';
  if(L.alarm){u.roe='free';u.roeOrder=null;if(S0.duty!=='muster'&&S0.duty!=='drone')u.manual=false;}
  return;
 }
 if(L.alarm||p.alarm>=.6){if(L.barracks){S0.duty='arms';walk(sim,u,L.barracks.door,'walk','To the arms room');}else{arm(u);S0.duty='ready';u.manual=false;}return;}
 S0.duty='awake';u.intent='Awake: '+(p.why||'something woke him');
}
/* The turn-out: the queue at the arms-room door, one man every 5-10 s by section, then each to his section's muster; a
   section is ready when most of its men are there (EST seven in ten). */
function turnout(sim     ,L     ){
 const now=sim.time,T=L.tally.turnout;
 if(!L.barracks)return;
 const door=L.barracks.door;
 for(let i=0;i<L.units.length;i++){
  const id=L.units[i],u=sim.unitById(id);if(!u||!u.alive||u.lifeState.parked)continue;const S0=u.lifeState,p=L.people[S0.pid];
  if(S0.duty==='arms'){const d=dist(u,door);
   if((d<2.2||d<7&&!u.path.length)&&!L.armsQ.includes(id)){L.armsQ.push(id);u.path=[];u.intent='Waiting at the arms-room door';}
   else if(!u.path.length&&d>=7&&now-(S0.routeAt||0)>3){S0.routeAt=now;walk(sim,u,door,'walk','To the arms room');}}
  if(S0.duty==='muster'){const at=musterOf(sim,L,p);
   if(dist(u,at)<6){S0.duty='ready';u.manual=false;u.intent='Mustered with '+(p.squad||'').toLowerCase();S0.readyAt=now;}
   else if(!u.path.length&&now-(S0.routeAt||0)>3){S0.routeAt=now;walk(sim,u,at,'walk','To the muster');}}
 }
 /* the orderly at the door hands out one rifle at a time, by section */
 const O=unitOf(sim,L.orderly),N=unitOf(sim,L.dutyNco),giver=O&&O.alive&&!O.incapacitated?O:N&&N.alive&&!N.incapacitated?N:null;
 if(L.armsQ.length&&giver){
  if(L.armsNext<now-1)L.armsNext=now;
  let guard=0;
  while(L.armsQ.length&&now>=L.armsNext&&guard++<40){
   L.armsQ.sort((a     ,b     )=>L.people[sim.unitById(a).lifeState.pid].order-L.people[sim.unitById(b).lifeState.pid].order||a-b);
   const id=L.armsQ.shift(),u=sim.unitById(id);if(!u||!u.alive)continue;
   const p=L.people[u.lifeState.pid];
   arm(u);T.armed++;if(T.firstArmed==null)T.firstArmed=now;
   L.armsNext=Math.max(L.armsNext,now-.5)+pick(L,LM.arms,id,201,T.armed);
   u.lifeState.duty='muster';u.lifeState.armedAt=now;u.roe='free';u.roeOrder=null;
   if(p.aa&&sim.manpadsArm)sim.manpadsArm(u,p.aa.kind,p.aa.tubes,L.alarm&&L.alarm.at||null);
   walk(sim,u,musterOf(sim,L,p),'walk','Armed: to the muster');
  }
 }
 /* sections ready */
 if(!L.alarm)return;
 for(const q of sim.squads){
  if(!q.life||q.team!==L.team||!/ SECTION$/.test(q.key)||L.sections[q.key])continue;
  const men=L.people.filter((p     )=>p.squad===q.key&&p.mil);if(!men.length)continue;
  const ready=men.filter((p     )=>{const u=unitOf(sim,p);return u&&u.alive&&!u.lifeState.parked&&u.lifeState.duty==='ready';});
  if(ready.length<Math.ceil(men.length*LM.ready))continue;
  L.sections[q.key]={readyAt:now,men:ready.length};T.sections[q.key]=Math.round(now-L.alarm.t);
  say(sim,L,q.campaignName.replace(/^./,(c     )=>c.toUpperCase())+' is turned out and mustered: '+ready.length+' of '+men.length+' men, '+Math.round(now-L.alarm.t)+' s after the alarm.','turnout');
  const all=sim.squads.filter((x     )=>x.life&&/^\d+ SECTION$/.test(x.key));
  if(T.company==null&&all.every((x     )=>L.sections[x.key])){T.company=Math.round(now-L.alarm.t);say(sim,L,'The company is turned out, '+T.company+' s after the alarm.','turnout');}
 }
}
function musterOf(sim     ,L     ,p     ){
 const M=L.barracks&&L.barracks.musters||{},m=M[p.squad]||M.default;
 if(m)return m;
 const d=L.barracks?L.barracks.door:p.bed,k=(p.order|0);
 return sim.standable?sim.standable({x:d.x+6+k*4,y:d.y+8}):{x:d.x+6+k*4,y:d.y+8};
}
/* The chief of the guard, from what has reached the guardroom: a pair to look at what is reported, the posts near it
   told to watch; the alarm when the picture says the enemy is here (a sighting, firing, a door broken in, a man found
   down, a post found empty, a warning shot, or two reports that agree). */
function chiefOfGuard(sim     ,L     ){
 const now=sim.time,cu=unitOf(sim,L.chief);
 if(!cu||!cu.alive||cu.incapacitated)return;
 for(const r of L.picture){
  if(r.chiefSaw||now<r.atGuard)continue;r.chiefSaw=true;
  if(r.kind==='clear')continue;
  /* one shot may be anything (a sentry's slip, a drunk): a look, and the posts told; firing is firing */
  const hard=HARD.has(r.kind)||r.kind==='shots'&&(r.n>=3||r.level>=.9);
  if(hard){if(!L.alarm)sim.lifeAlarm(r.byName+' reports '+r.what,{x:r.x,y:r.y},'the chief of the guard');continue;}
  /* two reports that agree: near each other, from two men, within four minutes, and of two things (two men who heard
     the one pane go are one noise, not two reports that agree) */
  const agree=r.x!=null&&!STEADY.has(r.kind)&&L.picture.find((o     )=>o!==r&&o.by!==r.by&&o.kind!=='clear'&&!STEADY.has(o.kind)&&o.conf>=.35&&r.conf>=.35&&now-o.t<240&&o.x!=null&&Math.hypot(o.x-r.x,o.y-r.y)<80&&
   (o.kind!==r.kind||Math.abs(o.t-r.t)>30));
  if(agree&&!L.alarm){sim.lifeAlarm('two reports agree: '+r.what+' and '+agree.what,{x:r.x,y:r.y},'the chief of the guard');continue;}
  if(L.alarm||r.x==null||r.kind==='rotor'||r.kind==='drone')continue;   // aircraft are the duty officer's (the air-raid alarm)
  if(L.inv.some((I     )=>Math.hypot((I.place||I.at).x-r.x,(I.place||I.at).y-r.y)<LM.search.near))continue;
  sendPair(sim,L,r);
  for(const post of L.posts){if(Math.hypot(post.x-r.x,post.y-r.y)>250)continue;
   for(const id of post.sentries){const u=unitOf(sim,L.people[id]);if(u&&u.alive)u.lifeState.look={x:r.x,y:r.y,until:now+300};}
   post.lookAt={x:r.x,y:r.y,until:now+300};}
 }
}
/* The awake relief's pair: down to the place, torches on, round it in widening rings (police-ai.js's search), and back. */
function sendPair(sim     ,L     ,r     ){
 const now=sim.time;
 const pool=L.units.map((id     )=>sim.unitById(id)).filter((u     )=>u&&u.alive&&!u.lifeState.parked&&u.lifeState.duty==='guardroom'&&L.people[u.lifeState.pid].role==='guard');
 if(pool.length<2){say(sim,L,'The chief of the guard has nobody to send to look at '+r.what+'.','guard');return null;}
 const men=pool.slice(0,2);
 /* to the place, or to the bank across from it (reachable): they look from there */
 const to=reachable(sim,L,r);
 const I={id:++L.seq,at:{x:to.x,y:to.y},place:{x:r.x,y:r.y},why:r.what+(to.across?' (from the bank across from it)':''),men:men.map((u     )=>u.id),phase:'GO',k:0,until:0,started:now,post:r.post||null};
 for(const u of men){u.lifeState.duty='investigate';u.lifeState.torch=!!(sim.isDark&&sim.isDark());arm(u);walk(sim,u,I.at,r.kind==='missed'?'run':'walk','Sent to look: '+r.what);}
 L.inv.push(I);
 say(sim,L,'The chief of the guard sends two men of the awake relief to look at '+r.what+'.','guard',{cause:r.kind});
 return I;
}
function stepInvestigation(sim     ,L     ,I     ){
 const now=sim.time,men=I.men.map((id     )=>sim.unitById(id)).filter((u     )=>u&&u.alive&&!u.incapacitated&&!u.pw);
 if(!men.length){I.phase='DONE';return;}
 if(L.alarm||men.some((u     )=>u.lifeState.duty==='fight')){for(const u of men)if(u.lifeState.duty==='investigate'){u.lifeState.duty='ready';u.manual=false;}I.phase='DONE';return;}
 const lead=men[0],lp=L.people[lead.lifeState.pid];
 if(I.phase==='GO'){
  if(dist(lead,I.at)<8){I.phase='SEARCH';I.until=now+pick(L,LM.search.time,I.id,211,0);
   /* a post that did not answer: who is there */
   if(I.post){const post=L.posts.find((q     )=>q.key===I.post);if(post){const ok=post.sentries.some((id     )=>{const u=unitOf(sim,L.people[id]);return u&&u.alive&&!u.incapacitated&&!u.pw&&dist(u,post)<25;});
    if(!ok){const dn=post.sentries.map((id     )=>unitOf(sim,L.people[id])).find((u     )=>u&&(u.incapacitated||u.dead)&&dist(u,post)<30);
     if(dn)dn.lifeState.found=now;
     report(sim,L,lp,lead,{kind:dn?'down':'empty',what:dn?'the sentry at '+post.name+' down':post.name+' empty: no sentry',level:.6,x:post.x,y:post.y,via:'radio'});}}}}
  else if(!lead.path.length&&now-(lead.lifeState.routeAt||0)>3){lead.lifeState.routeAt=now;walk(sim,lead,I.at,'walk','Going to look: '+I.why);}
 }
 if(I.phase==='SEARCH'){
  if(now>=I.until){I.phase='BACK';
   report(sim,L,lp,lead,{kind:'clear',what:'nothing at '+I.why,level:0,x:I.at.x,y:I.at.y,via:'radio'});
   say(sim,L,'The pair finds nothing at '+I.why+' and comes back.','guard');
   for(const u of men){walk(sim,u,L.people[u.lifeState.pid].bed||I.at,'walk','Back to the guardroom');u.lifeState.torch=false;}
  }else if(!lead.path.length){
   const ring=LM.search.ring*(1+Math.floor(I.k/LM.search.grow)),a=(I.k%8)/8*Math.PI*2+(I.id%2?Math.PI/8:0);I.k++;
   walk(sim,lead,{x:clamp(I.at.x+DM.cos(a)*ring,3,sim.map.w-3),y:clamp(I.at.y+DM.sin(a)*ring,3,sim.map.h-3)},'walk','Searching round '+I.why);
  }
  for(let j=1;j<men.length;j++){const u=men[j];if(dist(u,lead)>6&&!u.path.length)walk(sim,u,{x:lead.x+1.5,y:lead.y+1.5},'walk','Searching');}
  for(const id of L.units){const v=sim.unitById(id);if(!v||v.lifeState.parked||v.lifeState.found||v.civilian||!(v.incapacitated||v.dead))continue;
   if(men.some((u     )=>dist(u,v)<25&&sim.sight(u,v))){v.lifeState.found=now;
    report(sim,L,lp,lead,{kind:'down',what:L.people[v.lifeState.pid].name+' found down',level:.6,x:v.x,y:v.y,via:'radio'});}}
 }
 if(I.phase==='BACK'&&men.every((u     )=>!u.path.length)){for(const u of men)u.lifeState.duty='guardroom';I.phase='DONE';}
}
/* Men of ours close to a building of sleepers: they are made units at their beds, asleep, so that what happens next
   happens to men; and the men caught in their beds, or woken in the last twenty seconds, with two of ours over them,
   put their hands up, or fight where they are by their composure and discipline (campaign-weeks.js raidSurprise). */
function nearSleepers(sim     ,L     ){
 for(const id of L.ours){
  const v=sim.unitById(id);if(!v||!v.alive)continue;
  for(const R of L.B){
   if(!R.n||boxDist(R,v.x,v.y)>15)continue;
   for(const pid of R.rows){const p=L.people[pid];if(p.state==='asleep'&&!p.civ)promote(sim,L,p,'one of them near',null,false);}
  }
 }
 for(let i=0;i<L.units.length;i++){
  const u=sim.unitById(L.units[i]);if(!u||!u.alive||u.lifeState.parked||u.lifeState.surprised||u.civilian||u.pw)continue;
  const S0=u.lifeState;if(!S0.sleep&&!(S0.woke!=null&&sim.time-S0.woke<20))continue;
  let n=0;for(const id of L.ours){const v=sim.unitById(id);if(v&&v.alive&&!v.incapacitated&&dist(v,u)<12&&sim.sight(v,u)&&++n>=2)break;}
  if(n<2)continue;
  /* what he believes of his captors (the mission's setting, S.settings.pristan.captorBelief, EST): a man who believes
     prisoners are shot fights in his bed more often, one who believes they are kept puts his hands up more often */
  const belief=S.settings&&S.settings.pristan&&S.settings.pristan.captorBelief,bias=belief==='harsh'?-.12:belief==='fair'?.08:0;
  S0.surprised=true;const t=u.person&&u.person.traits||{composure:.5,discipline:.5},p=L.people[S0.pid];
  S0.sleep=false;u.resting=false;if(p.state==='asleep-unit')p.state='unit';
  if(t.composure*.5+t.discipline*.45>.72+bias){fight(sim,L,u,p,null);say(sim,L,p.name+' is caught in his bed and fights where he is.','surprise',{pid:p.id});continue;}
  if(sim.takePrisoner){sim.takePrisoner(u,L.foe,'surprised');p.state='taken';say(sim,L,p.name+' is caught in his bed and puts his hands up.','surprise',{pid:p.id});}
 }
}
/* Rounds and blasts striking a building wake the men near where they struck; a blast near it breaks its windows. */
function strikes(sim     ,L     ){
 if(!L.strikes.length)return;
 for(const s of L.strikes){
  const R=L.bIndex.get(s.b);if(!R)continue;
  if(s.blast)R.open=true;
  const ev={kind:'impact',sev:.6,what:s.blast?'an explosion against the building':'rounds striking the building',x:s.x,y:s.y};
  for(const pid of R.rows){const p=L.people[pid];if((p.state!=='asleep'&&p.state!=='asleep-unit')||!p.bed||Math.hypot(p.bed.x-s.x,p.bed.y-s.y)>(s.blast?12:6))continue;
   rouse(sim,L,p,ev,s.blast?'a blast against the building':'a round through the wall',90,90-bgOf(sim,L,R)-LM.hear.wake.margin,p.sd);}
 }
 L.strikes.length=0;
}

/* ---- searchlights: a power.js light whose patch is baked per ten degrees and kept, turned at most every half second ----- */
function searchlights(sim     ,L     ){
 const now=sim.time,dark=!!(sim.isDark&&sim.isDark()),Pw=sim.power;
 for(const post of L.posts){
  if(!post.light||!sim.addLight)continue;
  let S1=post.search;
  if(!S1){const l=sim.addLight({x:post.light.x??post.x,y:post.light.y??post.y,z:post.light.z||4,kind:'flood',I:S.beamModel&&S.beamModel.on?1:post.light.I||150000,half:post.light.half||.1,
    yaw:DM.atan2(post.face.y-post.y,post.face.x-post.x),on:false,team:L.team,extra:{lifeSearch:post.key}});
   S1=post.search={l,cache:new Map(),step:null,sweep:1,arc:post.light.arc||1.05,at:0};L.lights.search.push(S1);}
  const men=post.sentries.map((id     )=>unitOf(sim,L.people[id])).filter((u     )=>u&&u.alive&&!u.incapacitated&&!u.pw);
  const looking=!!(post.lookAt&&now<post.lookAt.until);
  const want=dark&&men.length>0&&(!!L.alarm||looking||men.some((u     )=>L.people[u.lifeState.pid].alarm>=.3))&&!L.airRaid;
  const l=S1.l;
  if(want!==l.on){l.on=want;if(Pw)Pw.dirty=true;}
  if(!want)continue;
  /* where it points: at what the post was told of or noticed, else sweeping its arc */
  const face=DM.atan2(post.face.y-post.y,post.face.x-post.x);
  const last=men.map((u     )=>u.lifeState.last).filter((x     )=>x&&now-x.t<120)[0];
  const tgt=looking?post.lookAt:last;
  let yaw;
  if(S.workBeam&&S.beamModel&&S.beamModel.on){
   /* worked (lamp-mounts.ts): over where whoever is looked for may have got to, else over its arc, and stopped by a shape half
      seen; held as long as its man has learnt to hold it */
   const man=men[0],mid=tgt?DM.atan2(tgt.y-l.y,tgt.x-l.x):face,d=tgt?Math.hypot(tgt.y-l.y,tgt.x-l.x):120,wide=tgt?S.workWide(d,now-(tgt.t??now)):S1.arc;
   let caught     =null;for(const u of men){const c=S.halfSeen(sim,u.spotted,l.x,l.y,mid,wide+.1);if(c!=null){caught=c;break;}}
   const w=S.workBeam(S1.work||(S1.work={}),now,'post',d,wide,sim.skill?sim.skill(man,'fieldcraft'):.5,caught);
   S1.want=yaw=mid+w.off;S1.far=tgt?d:0;l.yaw=yaw;continue;
  }
  if(tgt)yaw=DM.atan2(tgt.y-l.y,tgt.x-l.x);
  else{S1.at+=.17*S1.sweep;if(Math.abs(S1.at)>S1.arc){S1.sweep=-S1.sweep;S1.at=clamp(S1.at,-S1.arc,S1.arc);}yaw=face+S1.at;}
  /* (By their own light 7.422) the lamp is one of the battle's beams (beams.ts, below): turned by hand, not in steps, and stopped by walls */
  if(S.beamModel&&S.beamModel.on){S1.want=yaw;S1.far=tgt?Math.hypot(tgt.y-l.y,tgt.x-l.x):0;l.yaw=yaw;continue;}
  const step=Math.round(yaw/(Math.PI/18));
  if(step===S1.step||!Pw)continue;
  S1.step=step;
  if(l.applied){sim.applyPatch(l,-1);l.applied=false;}
  l.yaw=step*Math.PI/18;
  const c=S1.cache.get(step);
  l.patch=c&&c.version===(Pw.raster?Pw.raster.version:-1)&&c.src&&c.src[4]===l.yaw?c:null;
  if(l.lit){if(!l.patch)sim.bakeLight(l);S1.cache.set(step,l.patch);sim.applyPatch(l,1);l.applied=true;}
  Pw.changed=now;Pw.serial++;
 }
}

/* (By their own light 7.422) how far below the level a post's searchlight looks: at .8 m over the ground, or the water on it, where it
   is held, or 120 m out on the way it points */
function searchDip(sim     ,S1     ){
 const l=S1.l,far=S1.far>5?S1.far:120,x=l.x+DM.cos(S1.now)*far,y=l.y+DM.sin(S1.now)*far;
 return DM.atan2((sim.heightAt?sim.heightAt(x,y):0)+(sim.waterDepth?Math.max(0,sim.waterDepth(x,y)||0):0)+.8-l.z,far);
}
S.searchDip=searchDip;
/* (By their own light 7.422) the posts' searchlights for beams.ts: each turned toward where it is wanted at no more than a man swings one
   (1.2 rad/s, EST), laid on what it is held on, else on the water 120 m out */
if(S.beamModel&&S.beamModel.sources)S.beamModel.sources.push((sim     ,lamp     )=>{
 const L=sim.life;if(!L||!L.lights||!L.lights.search)return;
 for(const S1 of L.lights.search){
  const l=S1.l;if(!l.on||l.broken||l.lit===false||S1.want==null)continue;
  const dt=Math.min(.5,Math.max(0,sim.time-(S1.turnAt??sim.time)));S1.turnAt=sim.time;
  if(S1.now==null)S1.now=S1.want;
  let d=S1.want-S1.now;d-=2*Math.PI*Math.round(d/(2*Math.PI));S1.now+=clamp(d,-1.2*dt,1.2*dt);
  /* (l.z is its height over the sea's, the ground's counted: power.ts addLight) laid a man's waist over whatever lies out there */
  lamp('p'+S1.l.id,null,'post',l.x,l.y,l.z,S1.now,searchDip(sim,S1),1);
 }
});

/* ---- the officer, the fires, the drone, the battalion (life.hq) --------------------------------------------------------- */
const LIFE_HQ={name:'life.hq',reads:['life.picture','units'],writes:['life.tasks','support','drones','transports'],every:2,after:['life.alarm'],when:live,run(sim     ){
 const L=sim.life,now=sim.time,ou=unitOf(sim,L.officer),H=L.hq;
 /* (with him down, what he set going goes on: the duty section's lorry still lets its men off where it stops) */
 if(!ou||!ou.alive||ou.incapacitated){if(L.alarm)qrf(sim,L);battalion(sim,L);return;}
 const po=L.officer,skill=clamp(((po.person&&po.person.training)||.5)*.6+((po.person&&po.person.traits&&po.person.traits.composure)||.5)*.4,0,1);
 const delay=(k     )=>pick(L,LM.hq.decide,po.id,221+k,0)*(1.6-skill)*inertia(sim,ou);
 droneWatch(sim,L);
 for(const r of L.picture){
  if(r.hqSaw||now<r.atHq)continue;r.hqSaw=true;
  if(r.kind==='clear'){say(sim,L,'The duty officer hears that '+r.what+'.','hq');continue;}
  if(!L.alarm&&(HARD.has(r.kind)||r.kind==='shots'&&(r.n>=3||r.level>=.9)))sim.lifeAlarm(r.byName+' reports '+r.what,{x:r.x,y:r.y},'the duty officer');
  if(r.kind==='rotor'){if(!L.airRaid&&!H.airRaidAt)H.airRaidAt=now+pick(L,LM.hq.airRaid,po.id,231,0)*(1.6-skill);tellBattalion(sim,L,r);}
  if(r.x!=null&&!L.alarm&&SUSPECT.has(r.kind))orderDrone(sim,L,{x:r.x,y:r.y},r.what);
  if(L.alarm&&(r.kind==='rotor'||r.kind==='shots'||r.kind==='fire'||r.kind==='enemy'||r.kind==='landing'))tellBattalion(sim,L,r);
 }
 /* the air-raid alarm: aircraft heard, and he decides it: lights out, the work stopped */
 if(H.airRaidAt&&now>=H.airRaidAt&&!L.airRaid){L.airRaid={t:now};H.airRaidAt=null;say(sim,L,'The duty officer sounds the air-raid alarm: lights out, the work stops.','hq');
  if(L.work){L.work.on=false;for(const l of L.work.lamps)l.on=false;if(sim.power)sim.power.dirty=true;}
  for(const id of L.units){const v=sim.unitById(id);if(v&&v.lifeState)v.lifeState.torch=false;}
  if(L.sirenAt&&!L.siren)L.siren={until:now+40,next:now,at:L.sirenAt};}
 stepDrone(sim,L);
 if(L.alarm){
  const since=now-L.alarm.t;
  if(!H.decided.plan&&since>=delay(0))plan(sim,L,ou,skill);
  if(H.fetch)for(const F of H.fetch)fetchOfficer(sim,L,F);
  if(H.decided.plan)fires(sim,L,ou,skill);
  if(!H.decided.told&&since>=delay(1)*.5)tellBattalion(sim,L,{kind:'alarm',what:L.alarm.why,x:L.alarm.at&&L.alarm.at.x,y:L.alarm.at&&L.alarm.at.y});
  qrf(sim,L);
  reserveTasks(sim,L);
 }
 battalion(sim,L);
}};
/* An officer fetched from his house: rung through the exchange (and rung again if he does not wake), or the runner sent
   to knock; once up and dressed he walks to the headquarters. */
function fetchOfficer(sim     ,L     ,F     ){
 const now=sim.time,p=F.p,hq=L.hq.at;if(!hq||F.state==='DONE')return;
 const b=sim.buildings[p.b],door=b?((b.doors||[]).find((d     )=>d.exterior)||{x:b.x,y:b.y}):p.bed;
 if(F.state==='START'){
  if(F.how==='phone'){F.state='RING';F.at=now+pick(L,LM.link.exchange,p.id,601,0)*.5;say(sim,L,'The duty officer has the exchange ring '+p.name+' at home.','hq');}
  else{const ru=unitOf(sim,L.runner);if(!ru||!ru.alive){F.state='DONE';return;}F.state='RUN';ru.lifeState.duty='sent';walk(sim,ru,door,'run','Running to fetch '+p.name);say(sim,L,'The duty officer sends the runner for '+p.name+'.','hq');}
 }
 if(F.state==='RING'&&now>=F.at){if(sim.lifePhone(p,'the alarm'))F.state='UP';else{F.at=now+60;say(sim,L,'No answer from the telephone at '+p.name+'\'s; the exchange rings again.','hq');}}
 if(F.state==='RUN'){const ru=unitOf(sim,L.runner);if(!ru||!ru.alive){F.state='DONE';return;}
  if(dist(ru,door)<4){wake(sim,L,p,{kind:'door',sev:.6,what:'the runner knocking',x:door.x,y:door.y},'the runner at his door',80);F.state='UP';walk(sim,ru,hq,'walk','Back to the headquarters');}}
 if(F.state==='UP'){const u=unitOf(sim,p);if(u&&u.alive&&!u.lifeState.parked&&u.lifeState.duty!=='dress'){u.lifeState.duty='sent';walk(sim,u,hq,'walk','To the headquarters: the alarm');F.state='GO';F.left=now;
   say(sim,L,p.name+' leaves his house for the headquarters.','hq');}}
 if(F.state==='GO'){const u=unitOf(sim,p);if(u&&u.alive&&dist(u,hq)<10){F.state='DONE';u.lifeState.duty='hq';(L.tally.officers||(L.tally.officers={}))[F.key]=Math.round(now-L.alarm.t);
   say(sim,L,p.name+' is at the headquarters, '+Math.round(now-L.alarm.t)+' s after the alarm.','hq');}}
}
function inertia(sim     ,u     ){
 const S0=u&&u.lifeState;if(!S0||S0.woke==null)return 1;
 const t=sim.time-S0.woke;for(const [s,k] of LM.sleep.inertia)if(t<s)return k;return 1;
}
/* The freshest strong thing the picture holds about where they are. */
const WHERE=new Set(['enemy','shots','fire','warning','down','empty','drone','figure','told','call','breach','missed','suppressed','landing']);
function where(L     ,now     ,within      ){
 let best=null,score=-Infinity;
 for(const r of L.picture){if(r.x==null||now<r.atHq||now-r.t>(within||900)||!WHERE.has(r.kind))continue;
  const s=r.conf*2-(now-r.t)/300+(r.kind==='enemy'||r.kind==='shots'||r.kind==='fire'||r.kind==='landing'?1:0);if(s>score){score=s;best=r;}}
 return best;
}
function order(sim     ,L     ,key     ,t     ){
 const now=sim.time;L.tasks[key]=t;
 const node=sim.commandNet&&sim.commandNet.squads&&sim.commandNet.squads[key];
 if(node)node.order={squad:key,intent:t.type,task:t,objective:null,goal:{x:t.at.x,y:t.at.y},issued:now,commander:null,received:now,brief:true};
 L.hq.orders.push({t:now,key,type:t.type,reason:t.reason});
}
const task=(L     ,type     ,at     ,extra     )=>S._newTask?S._newTask(type,at,extra):{id:'lt'+(++L.seq),type,at:{x:at.x,y:at.y},...(extra||{})};
/* His plan, once, when he has thought it through: the guard holds, the battery and the headquarters held, the duty
   section to the place; a good officer keeps a section back and blocks the way to the water, a poor one sends everyone
   to the first shots (EST: his training and composure). */
function plan(sim     ,L     ,ou     ,skill     ){
 const now=sim.time,H=L.hq;H.decided.plan=now;
 const r=where(L,now)||{x:L.alarm.at?L.alarm.at.x:ou.x,y:L.alarm.at?L.alarm.at.y:ou.y,what:L.alarm.why};
 H.place={x:r.x,y:r.y,what:r.what};
 /* where men are sent: the place, or the nearest ground of theirs to it (reachable); the drone flies to the place */
 const to=reachable(sim,L,r),sa=(p     )=>sim.standable?sim.standable(p):p;
 /* (The base 7.92) in a camp: the guard holds its sangars, the CP is held, every section stands to on its own stretch of the
    wall, as its standing orders say (camp.ts: rec.stands), and the duty section goes to the stretch nearest what was
    reported, the quick reaction force. A good officer keeps it back if the report is vague (EST, as a poor one does not). */
 if(L.camp!=null){
  for(const post of L.posts)order(sim,L,'POST '+post.key.toUpperCase(),task(L,'DEFEND',sa(post),{face:post.face,reason:'Holding '+post.name}));
  if(H.at)order(sim,L,'HQ',task(L,'DEFEND',H.at,{reason:'Holding the CP',allRound:true}));
  const st=L.rec.stands||{};let near=null,nd=Infinity;
  for(const key of Object.keys(st)){const p=st[key];if(key!=='DUTY SECTION')order(sim,L,key,task(L,'DEFEND',sa(p),{face:p.face,reason:'Standing to on '+p.name}));
   const d=Math.hypot(p.x-r.x,p.y-r.y);if(d<nd){nd=d;near=p;}}
  const vague=!r.conf||r.conf<.5;
  if(near&&!(skill>=.55&&vague))order(sim,L,'DUTY SECTION',task(L,'DEFEND',sa(near),{face:near.face,reason:'The quick reaction force, to '+near.name}));
  else if(H.at)order(sim,L,'DUTY SECTION',task(L,'RESERVE',H.at,{reason:'The quick reaction force, held at the CP'}));
  H.qrf=null;L.tally.help.qrf={sent:Math.round(now-L.alarm.t)};
  say(sim,L,'The duty officer\'s plan: the guard holds its sangars; every section stands to on its own stretch of the wall; the quick reaction force '+(near&&!(skill>=.55&&vague)?'to '+near.name:'held at the CP')+'.','hq');
  if(sim.refreshCommandStructure)sim.refreshCommandStructure();
  return;
 }
 const good=skill>=.55;
 for(const post of L.posts)order(sim,L,'POST '+post.key.toUpperCase(),task(L,'DEFEND',sa(post),{face:post.face,reason:'Holding '+post.name}));
 if(H.at)order(sim,L,'HQ',task(L,'DEFEND',H.at,{reason:'Holding the headquarters',allRound:true}));
 const bp=L.rec.battery&&L.rec.battery.post;
 if(bp){order(sim,L,'BATTERY',task(L,'DEFEND',bp,{reason:'Holding the battery',allRound:true}));
  if(sim.squads.some((q     )=>q.key==='BATTERY BILLET'))order(sim,L,'BATTERY BILLET',task(L,'DEFEND',bp,{reason:'Holding the battery',allRound:true}));}
 const secs=sim.squads.filter((q     )=>q.life&&/^\d+ SECTION$/.test(q.key)).map((q     )=>q.key);
 const water=L.rec.water||L.rec.blocks||[];
 secs.forEach((key     ,i     )=>{
  if(good){
   if(i===0&&water.length)order(sim,L,key,task(L,'DEFEND',sa(water[0]),{reason:'Blocking the way to the water',face:{x:r.x,y:r.y}}));
   else if(i===secs.length-1&&secs.length>1)order(sim,L,key,task(L,'RESERVE',H.at||(L.barracks&&L.barracks.door)||ou,{reason:'The officer\'s reserve'}));
   else order(sim,L,key,task(L,'ATTACK',sa(to),{reason:'Searching toward '+(r.what||'the report')}));
  }else order(sim,L,key,task(L,'ATTACK',sa(to),{reason:'To the shots'}));
 });
 H.qrf={sent:now,to:{x:to.x,y:to.y},state:'MUSTER',lorry:null};
 /* and eyes over the place: the drone, if it is not up already */
 orderDrone(sim,L,{x:r.x,y:r.y},r.what||'the place');
 /* the officers who sleep in town fetched: by telephone through the exchange where the house has one, else the runner */
 H.fetch=[];
 for(const key of ['companyCommander','batteryCommander']){const q=L[key];if(!q||q.state==='unit'||q.state==='dead')continue;
  const hh=q.hh>=0?L.households[q.hh]:null;H.fetch.push({p:q,key,how:hh&&hh.phone?'phone':'runner',state:'START',at:now});}
 L.tally.help.qrf={sent:Math.round(now-L.alarm.t)};
 say(sim,L,'The duty officer\'s plan: the guard holds its posts; '+(good?'a section blocks the way to the water and one is kept back':'every section to the shots')+'; the duty section to '+(r.what||'the report')+'.','hq',{good});
 if(sim.refreshCommandStructure)sim.refreshCommandStructure();
}
function qrf(sim     ,L     ){
 const H=L.hq,Q=H.qrf;if(!Q)return;
 const now=sim.time,T=L.tally.help.qrf;
 const men=L.people.filter((p     )=>p.squad==='DUTY SECTION').map((p     )=>unitOf(sim,p)).filter((u     )=>u&&!u.lifeState.parked&&!u.incapacitated&&!u.dead&&(u.alive||u.lifeState.aboard));
 if(Q.state==='MUSTER'){
  const ready=men.filter((u     )=>u.alive&&(u.lifeState.duty==='ready'||u.lifeState.duty==='muster'));
  if(!men.length||ready.length<Math.ceil(men.length*LM.ready)&&now-Q.sent<LM.hq.ready)return;
  if(!ready.length)return;
  const from=L.barracks?L.barracks.door:ready[0];
  /* by road, as its driver would go, from the park to a street short of the place (lorryWay) */
  const V=L.rec.vehicles,park=V&&(V.park||V.lorries&&V.lorries[0]);
  const way=park&&sim.transports&&sim.putAboard?lorryWay(sim,park,Q.to,LM.hq.dismount):null;
  if(way&&way.len>LM.hq.qrfByRoad){
   Q.state='MOUNT';Q.go=now+pick(L,LM.hq.lorry,1,241,0);Q.park=park;Q.way=way;
   for(const u of ready){u.lifeState.duty='mount';walk(sim,u,park,'walk','To the lorry');}
   say(sim,L,'The duty section goes to the vehicle park: '+Math.round(way.len)+' m by road to '+(way.short<15?'the place':'a street '+Math.round(way.short)+' m from it')+'.','hq');
  }else{
   const len=way?way.len:1.3*Math.hypot(Q.to.x-from.x,Q.to.y-from.y);
   Q.state='FOOT';
   for(const u of ready){u.lifeState.duty='qrf';u.manual=false;u.paceOrder='auto';}
   T.how='foot';T.left=Math.round(now-L.alarm.t);
   order(sim,L,'DUTY SECTION',task(L,'ATTACK',sim.standable?sim.standable(Q.to):Q.to,{reason:'The duty section, sent to the place'}));
   say(sim,L,'The duty section goes on foot to the place ('+Math.round(len)+' m'+(way||!park?'':'; no road from the park goes near it')+').','hq');
  }
 }
 if(Q.state==='MOUNT'){
  for(const u of men){if(u.alive&&(u.lifeState.duty==='ready'||u.lifeState.duty==='muster')&&u.lifeState.dressUntil===0){u.lifeState.duty='mount';walk(sim,u,Q.park,'walk','To the lorry');}
   if(u.alive&&u.lifeState.duty==='mount'&&dist(u,Q.park)<7){u.lifeState.duty='aboard';u.lifeState.aboard=true;sim.putAboard(u,null);}}
  /* it goes when it is started and most of the section is in it, or, with whoever is, when it can wait no longer */
  const aboardN=men.filter((u     )=>u.lifeState.aboard).length;
  if(now>=Q.go&&(aboardN>=Math.ceil(men.length*LM.ready)||now-Q.go>180&&aboardN>0)){
   const aboard=men.filter((u     )=>u.lifeState.aboard);
   /* (it waits where it puts them down, its driver with it: reinforcements.js would otherwise send an empty lorry home
      by a search that, from the lower town, finds no way and is asked again every step: unloadAt never comes) */
   const t={id:'transport-life-qrf',team:L.team,x:Q.park.x,y:Q.park.y,z:0,w:7.2,d:2.45,h:2.9,material:'steel',hp:260,maxHp:260,transport:true,angle:Q.park.a||0,navRadius:1.35,
    roles:[],cargoVehicle:null,cargoKey:null,key:'support',state:'ARRIVING',path:Q.way.path.map((p     )=>({x:p.x,y:p.y})),entry:{x:Q.park.x,y:Q.park.y},drop:{...Q.way.drop},
    unloadAt:Infinity,departed:false,squad:'DUTY SECTION',speed:LM.battalion.speed,lifeRide:aboard.map((u     )=>u.id)};
   sim.transports.push(t);Q.lorry=t;Q.state='DRIVE';Q.lorryAt=now;for(const u of aboard)u.aboardHost=t;
   /* the men who did not get there in time go on foot */
   for(const u of men)if(u.alive&&u.lifeState.duty==='mount'){u.lifeState.duty='qrf';u.manual=false;}
   T.how='lorry';T.left=Math.round(now-L.alarm.t);
   say(sim,L,'The duty section\'s lorry leaves the park with '+aboard.length+' men.','hq');
  }
 }
 if(Q.state==='DRIVE'&&Q.lorry){
  const got=drive(sim,L,Q.lorry,Q.lorryAt);
  if(got==='hit'){Q.state='HIT';say(sim,L,'The duty section\'s lorry is hit on the road.','hq');}
  else if(got==='noway'){Q.state='OFF';T.noWay=Math.round(now-L.alarm.t);say(sim,L,'The duty section\'s lorry can find no way: they go on on foot.','hq');}
  else if(got==='held'){Q.state='OFF';T.held=Math.round(now-L.alarm.t);say(sim,L,'The duty section\'s lorry is held up in the road: they get down and go on on foot.','hq');}
  else if(got==='there'){Q.state='OFF';T.arrived=Math.round(now-L.alarm.t);
   say(sim,L,'The duty section is off its lorry '+(Q.way&&Q.way.short>=15?Math.round(Q.way.short)+' m short of the place':'at the place')+', '+T.arrived+' s after the alarm.','hq');}
 }
 if(Q.state==='FOOT'&&T.arrived==null&&men.some((u     )=>u.alive&&dist(u,Q.to)<40)){T.arrived=Math.round(now-L.alarm.t);say(sim,L,'The duty section reaches the place on foot, '+T.arrived+' s after the alarm.','hq');}
}
/* A lorry's way, as its driver goes: out of where it stands to the nearest road (the route-finder, a short search), then
   by the roads (police-cars.js's road graph, carRoadRoute) to the nearest point to the place of a road they lead to, and
   stopped `short` of the place on the way in: a section is put down a street short of where it is sent, not driven
   into what it was sent to (EST). Returns {path, drop, len (m), short (m from the drop to the place)}, or null.
   Found: the route-finder alone gave up on every way from the park on the plateau to the lower town (its search floods
   the plateau before it will pay for the ramp's slope; measured on THE BARGE's map, nothing to the quay, the port gate
   or the beaches even with 150,000 cells), so in every run the duty section's lorry "found no way" twenty seconds out of
   the park and its men walked a kilometre; and the battalion's reserve, by the same search from the east edge, never
   got off its lorries. */
function lorryWay(sim     ,from     ,place     ,short     ){
 if(!sim.carRoadRoute||!sim.roadPointNear||!sim.pathTo||!place)return null;
 const g0=sim.roadPointNear(from);if(!g0)return null;
 const B=(S.carFixModel&&S.carFixModel.budget)||{perMetre:100,most:150000};
 /* out to the road */
 let lead=[];
 if(Math.hypot(g0.x-from.x,g0.y-from.y)>3){
  const probe={id:-1,x:from.x,y:from.y,team:(sim.life?sim.life.team:1),navRadius:1.35,w:7.2,d:2.45,path:[]};
  lead=sim.pathTo(probe,g0,true,{budget:Math.min(B.most,Math.max(12000,Math.round(Math.hypot(g0.x-from.x,g0.y-from.y)*B.perMetre)))})||[];
  if(!lead.length)return null;
 }
 /* the roads: each road's nearest point to the place, nearest first, until one the roads from here lead to (a map's
    roads need not all join: on Pristan's, nothing leads from the plateau to the quay road or the north street) */
 const ends=[];
 for(const r of sim.roads||[]){const pts=r.points||[];let best=null;
  for(let i=1;i<pts.length;i++){const ax=pts[i-1][0],ay=pts[i-1][1],dx=pts[i][0]-ax,dy=pts[i][1]-ay,l2=dx*dx+dy*dy||1;
   const k=clamp(((place.x-ax)*dx+(place.y-ay)*dy)/l2,0,1),x=ax+dx*k,y=ay+dy*k,d=Math.hypot(x-place.x,y-place.y);if(!best||d<best.d)best={x,y,d};}
  if(best)ends.push(best);}
 ends.sort((a,b)=>a.d-b.d);
 let road=null;
 for(const e of ends){const q=sim.carRoadRoute(g0,{x:clamp(e.x,3,sim.map.w-3),y:clamp(e.y,3,sim.map.h-3)});if(q&&q.length){road=q;break;}}
 if(!road)return null;
 /* stopped short: back along the way from its end while it is within `short` of the place */
 const pts=lead.concat(road);
 let k=pts.length-1;while(k>0&&Math.hypot(pts[k].x-place.x,pts[k].y-place.y)<(short||0))k--;
 const path=pts.slice(0,k+1);
 let len=Math.hypot(path[0].x-from.x,path[0].y-from.y);for(let i=1;i<path.length;i++)len+=Math.hypot(path[i].x-path[i-1].x,path[i].y-path[i-1].y);
 const end=path[path.length-1];
 return{path,drop:{x:end.x,y:end.y},len,short:Math.hypot(end.x-place.x,end.y-place.y)};
}
/* Out of a lorry of Life's where it stopped: the duty section (Life's men) or the battalion's reserve (the battalion's). */
function dismount(sim     ,L     ,t     ){
 const n=(t.lifeRide||[]).length;
 (t.lifeRide||[]).forEach((id     ,i     )=>{const u=sim.unitById(id);if(!u||u.aboardHost!==t)return;
  if(sim.letOff)sim.letOff(u,t);else{u.mounted=false;u.editorRemoved=false;u.aboardHost=null;u.alive=!u.dead;}
  if(u.lifeState){u.lifeState.aboard=false;u.lifeState.duty='qrf';}
  u.manual=false;u.paceOrder='auto';
  const a=i/Math.max(1,n)*Math.PI*2;placeAt(sim,u,sim.standable?sim.standable({x:t.x+DM.cos(a)*3.5,y:t.y+DM.sin(a)*3.5}):{x:t.x,y:t.y});});
 t.lifeRide=[];t.roles=[];
 if(t.lifeReserve){if(sim.planAt!=null)sim.planAt=0;}
 else if(L.hq.qrf)order(sim,L,'DUTY SECTION',task(L,'ATTACK',sim.standable?sim.standable(L.hq.qrf.to):L.hq.qrf.to,{reason:'The duty section, sent to the place'}));
 L.dirtyNet=true;
}
/* A lorry of Life's on its way: its riders carried with it; let off where it stops, or where it is hit, or where its way
   gives out, or where it has been held up (men in the road, a lorry stopped ahead of it: EST twenty seconds and they get
   down and go on; with the island reported, the duty section's lorry sat for good behind the reserve's at the end of
   the same street). Returns what happened ('hit', 'noway', 'held', 'there') or null while it drives. */
function drive(sim     ,L     ,t     ,since     ){
 const now=sim.time;
 for(const id of t.lifeRide||[]){const u=sim.unitById(id);if(u&&u.aboardHost===t){u.x=t.x;u.y=t.y;}}
 if(!t.lifeMoved||Math.hypot(t.x-t.lifeMoved.x,t.y-t.lifeMoved.y)>1)t.lifeMoved={x:t.x,y:t.y,t:now};
 if(t.hp<=0||t.state==='DESTROYED'){dismount(sim,L,t);return'hit';}
 if(t.state==='UNLOADING'||t.drop&&dist(t,t.drop)<4){dismount(sim,L,t);return'there';}
 if(!t.path.length&&now-since>20&&dist(t,t.drop)>4){dismount(sim,L,t);return'noway';}
 if(t.path.length&&now-since>20&&now-t.lifeMoved.t>20){t.path=[];t.drop={x:t.x,y:t.y};dismount(sim,L,t);return'held';}
 return null;
}
/* Fires: illumination over the place first, then the registered fire the picture points at, never HE inside the danger
   distance of their own (the quay, the barge, their own men); the Choir by request when the battery cannot. */
function fires(sim     ,L     ,ou     ,skill     ){
 const now=sim.time,H=L.hq,bp=L.rec.battery&&L.rec.battery.post;
 if(!bp)return;
 const crew=L.people.filter((p     )=>p.squad==='BATTERY'&&p.role==='gunner').map((p     )=>unitOf(sim,p)).filter((u     )=>u&&u.alive&&!u.incapacitated&&!u.pw);
 const r=where(L,now,240);
 if(!r)return;
 const dark=!!(sim.isDark&&sim.isDark());
 if(dark&&crew.length&&H.illumAt==null&&sim.fireFlare)H.illumAt=now+pick(L,LM.hq.illum,1,251,0);
 if(H.illumAt!=null&&now>=H.illumAt&&!H.illumFired&&sim.fireFlare){H.illumFired=now;sim.fireFlare(null,{x:r.x,y:r.y},'MORTAR');
  L.tally.fires.push({t:Math.round(now),kind:'illumination',at:{x:Math.round(r.x),y:Math.round(r.y)},sinceAlarm:Math.round(now-L.alarm.t)});
  say(sim,L,'The battery puts illumination over '+(r.what||'the place')+'.','fires');}
 if(!L.targets.length||!sim.callForFire)return;
 /* the place lit first, if it can be: the HE waits for the light to show what it is laid on */
 if(H.illumAt!=null&&(!H.illumFired||now-H.illumFired<30))return;
 if(now-(H.dfLook||-99)<4)return;H.dfLook=now;
 /* the registered target the picture points at: reports on its line, fresh */
 let best=null,bn=0;
 for(const t of L.targets){if(now-t.called<120)continue;let n=0;
  for(const q of L.picture){if(q.x==null||now<q.atHq||now-q.t>180||q.kind==='clear'||q.kind==='call'||q.kind==='dogs')continue;
   const dx=q.x-t.x,dy=q.y-t.y,along=Math.abs(dx*t.axis.x+dy*t.axis.y),across=Math.abs(-dx*t.axis.y+dy*t.axis.x);
   if(along<t.width/2+20&&across<60)n+=q.conf;}
  if(n>=.8&&n>bn){bn=n;best=t;}}
 if(!best)return;
 /* never onto his own: their own ground and their own men within the danger distance (EST 200 m for the 122 mm) */
 const own=L.own.some((o     )=>Math.hypot(o.x-best.x,o.y-best.y)<(o.r||0)+LM.hq.danger)||sim.units.some((u     )=>u.team===L.team&&u.alive&&!u.civilian&&Math.hypot(u.x-best.x,u.y-best.y)<LM.hq.danger*.6);
 if(own){if(!best.refused){best.refused=now;say(sim,L,'The duty officer will not put HE on '+best.name+': their own are too close.','fires');}return;}
 const S1=sim.support&&sim.support[L.team];if(!S1)return;
 const ready=(k     )=>L.fireStock[k]>0&&now>=(S1.readyAt[k]||0)&&!S1.missions.some((m     )=>m.state!=='COMPLETE'&&m.kind===k);
 const kind=crew.length&&ready('gun')?'gun':ready('choir')?'choir':null;
 if(!kind)return;
 if(kind==='choir'){if(H.choirAt==null){H.choirAt=now+pick(L,LM.hq.choir,1,252,0);say(sim,L,'The duty officer asks the battalion for the Choir on '+best.name+'.','fires');return;}if(now<H.choirAt)return;}
 if(!ou.radio)ou.radio=true;
 /* the one mission he asks for, and only that: the stock is his, the Choir fires from off the map */
 const was=S1.battery;if(kind==='choir')S1.battery={x:sim.map.w+8000,y:sim.map.h/2};
 S1.available[kind]=1;let no;
 try{no=sim.callForFire(1,kind,{x:best.x,y:best.y},ou,{force:true,registered:best});}finally{S1.available[kind]=0;S1.battery=was;}
 if(no==null)L.fireStock[kind]--;
 if(no==null){best.called=now;best.calls++;L.tally.fires.push({t:Math.round(now),kind,target:best.id,name:best.name,sinceAlarm:Math.round(now-L.alarm.t)});
  say(sim,L,(kind==='gun'?'The battery fires':'The Choir fires')+' on '+best.id+', '+best.name+'.','fires');}
 else if(best.why!==no){best.why=no;say(sim,L,'The fire on '+best.name+' cannot be had: '+no,'fires');}
}
/* The drone: the crew woken (if it sleeps), the quad readied, up over the place; its picture on the officer's screen. */
function orderDrone(sim     ,L     ,at     ,why     ){
 const H=L.hq,now=sim.time;
 if(!L.droneCrew||!sim.drones||!sim.launchDrone)return;
 if(H.drone&&(H.drone.state!=='DONE'||now-H.drone.at<LM.hq.droneEvery)){if(H.drone.state==='UP'&&H.drone.d){H.drone.d.watch={x:at.x,y:at.y};H.drone.to={x:at.x,y:at.y};}return;}
 if(sim.dronesGrounded&&sim.dronesGrounded())return;
 H.drone={state:'WAKE',at:now,to:{x:at.x,y:at.y},why,d:null};
 for(const id of L.droneCrew){const p=L.people[id];if(p.state==='asleep'||p.state==='asleep-unit')wake(sim,L,p,null,'the duty officer wants the drone up',0);
  const u=unitOf(sim,p);if(u&&u.lifeState.duty!=='dress')u.lifeState.duty='drone';}
 H.drone.readyAt=now+pick(L,LM.hq.dronePrep,1,261,Math.floor(now));
 say(sim,L,'The duty officer orders the drone up over '+why+'.','drone');
}
function stepDrone(sim     ,L     ){
 const H=L.hq,D=H.drone,now=sim.time;if(!D)return;
 const crew=(L.droneCrew||[]).map((id     )=>unitOf(sim,L.people[id])).filter((u     )=>u&&u.alive&&!u.incapacitated&&!u.pw);
 if(D.state==='WAKE'){
  if(!crew.length){D.state='DONE';return;}
  if(crew.some((u     )=>u.lifeState.duty==='dress'))return;
  if(now<D.readyAt)D.readyAt=Math.max(D.readyAt,now);
  if(D.prepFrom==null){D.prepFrom=now;D.readyAt=now+pick(L,LM.hq.dronePrep,1,261,Math.floor(D.at));}
  if(now<D.readyAt)return;
  const d=sim.launchDrone(L.team,'isr',null),B=L.droneBase;
  d.x=B.x;d.y=B.y;d.z=(sim.heightAt?sim.heightAt(B.x,B.y):0)+2;d.home={x:B.x,y:B.y};d.watch={x:D.to.x,y:D.to.y};d.state='TRANSIT';
  d.thermal=die(L,1,262,Math.floor(D.at))<.5;d.until=now+((S.droneCrewModel&&S.droneCrewModel.endurance.isr)||1500)*.85;d.lifeDrone=true;d.pilot=crew[0].id;
  D.d=d;D.state='UP';D.launched=now;
  L.tally.drone={ordered:Math.round(D.at),launched:Math.round(now),thermal:d.thermal,why:D.why};
  say(sim,L,'The drone is up from the headquarters'+(d.thermal?' with its thermal camera':'')+', '+Math.round(now-D.at)+' s after the order.','drone');
 }
 if(D.state==='UP'){
  const d=D.d;
  if(!crew.some((u     )=>u.id===d.pilot)&&d.state!=='RTB'&&d.state!=='GONE'){d.state='RTB';say(sim,L,'The drone\'s pilot is down: it flies itself home.','drone');}
  if(d.state==='STATION'&&D.to&&Math.hypot(d.watch.x-D.to.x,d.watch.y-D.to.y)>60)
   d.watch={x:D.to.x+(die(L,2,263,Math.floor(now/20))-.5)*40,y:D.to.y+(die(L,2,264,Math.floor(now/20))-.5)*40};
  if(d.state==='GONE'||d.state==='DOWN'){D.state='DONE';D.at=now;}
 }
}
/* What the drone's camera has found is on the duty officer's screen, with its age. */
function droneWatch(sim     ,L     ){
 const D=L.hq.drone;if(!D||D.state!=='UP'||!sim.droneContacts)return;
 const now=sim.time;
 for(const c of sim.droneContacts(1,12)){if(c.vehicle)continue;const k='dr'+c.id;if(L.hq[k]&&now-L.hq[k]<120)continue;L.hq[k]=now;
  const r={id:++L.seq,kind:'drone',what:'the drone sees a man '+(c.still?'lying still':'moving'),x:c.x,y:c.y,t:c.time,atGuard:now,atHq:now,conf:.85,by:-1,byName:'The drone',role:'drone',via:'video',n:1,level:.6,heard:false};
  L.picture.push(r);L.tally.reports++;
  say(sim,L,'The drone\'s camera shows a man '+(c.still?'lying still':'moving')+' at '+Math.round(c.x)+', '+Math.round(c.y)+'.','drone',{cause:'drone'});
  if(!L.alarm)sim.lifeAlarm('the drone sees men in the place',{x:c.x,y:c.y},'the duty officer');
 }
}
/* The battalion: told by radio; its duty officer decides by what he is told: helicopters or firing, the reserve; a noise,
   questions. The reserve (a platoon in three lorries) turns out and drives the six kilometres to the east edge. */
function tellBattalion(sim     ,L     ,r     ){
 const now=sim.time,B=L.battalion;
 L.hq.decided.told=L.hq.decided.told||now;
 if(B.told.some((x     )=>x.kind===r.kind&&now-x.t<300))return;
 B.told.push({t:now,kind:r.kind,what:r.what});
 say(sim,L,'The duty officer reports to the battalion by radio: '+r.what+'.','battalion');
 const serious=r.kind==='rotor'||r.kind==='shots'||r.kind==='fire'||r.kind==='enemy'||r.kind==='warning'||r.kind==='drone'||r.kind==='landing'||
  r.kind==='alarm'&&/shot|fight|fire|helicopter|armed|drone|down|empty/.test(r.what);
 if(!B.reserve&&serious&&!(L.camp!=null&&!L.rec.reserve)){B.reserve={decideAt:now+pick(L,LM.battalion.decide,1,271,0),state:'DECIDE',why:r.what};L.tally.help.reserve={asked:Math.round(now)};}
 else if(!B.reserve&&!B.asked){B.asked=now;say(sim,L,'The battalion asks questions and waits.','battalion');}
}
function battalion(sim     ,L     ){
 const B=L.battalion,R=B.reserve,now=sim.time;if(!R)return;
 const K=LM.battalion,T=L.tally.help.reserve;
 if(R.state==='DECIDE'&&now>=R.decideAt){R.state='TURNOUT';R.rollAt=now+pick(L,K.turnout,1,272,0);T.decided=Math.round(now);
  say(sim,L,'The battalion sends its reserve: a platoon in lorries by the east road.','battalion');}
 if(R.state==='TURNOUT'&&now>=R.rollAt){R.state='ROAD';R.enterAt=now+K.road/(K.kmh/3.6);T.rolled=Math.round(now);}
 if(R.state==='ROAD'&&now>=R.enterAt){
  R.state='IN';T.entered=Math.round(now);
  const E=L.rec.edges&&(L.rec.edges.east||L.rec.edges[0])||{x:sim.map.w-2,y:sim.map.h/2};
  const r=where(L,now,1200)||L.hq.place||L.hq.at||{x:sim.map.w/2,y:sim.map.h/2};
  /* where the picture says, by the roads and stopped short of it on the way in (EST 120 m), or at the headquarters if
     that is near; the three lorries in a column fourteen metres apart (EST), the first stopping furthest on */
  const toHq=L.hq.at&&Math.hypot(r.x-L.hq.at.x,r.y-L.hq.at.y)<300;
  const way=lorryWay(sim,E,toHq?L.hq.at:reachable(sim,L,r),toHq?0:K.dismount),pts=way?way.path:[],step=Math.max(1,Math.round(K.gap/2));
  R.drop=way?way.drop:null;R.inAt=now;R.lorries=[];
  const per=Math.ceil(K.men/K.lorries);
  if(!sim.transports)sim.transports=[];
  for(let i=0;i<K.lorries;i++){
   const key='RESERVE '+(i+1);squadOf(sim,key,'the battalion\'s reserve','ASSAULT');
   /* its place in the column: the first lorry starts and stops furthest along the way */
   const back=(K.lorries-1-i)*step,a=Math.min(Math.max(0,pts.length-1),back),b=Math.max(a+1,pts.length-i*step);
   const path=pts.slice(a,b).map((p     )=>({x:p.x,y:p.y})),at=pts.length?pts[a]:{x:clamp(E.x-i*K.gap,2,sim.map.w-2),y:E.y},end=path.length?path[path.length-1]:at;
   /* its men aboard from the start, let off by Life where it stops (dismount), as the duty section is; an empty lorry
      waits there (unloadAt never comes: sent home by reinforcements.js, its search from the lower town back to the edge
      finds no way and is asked again every step) */
   const t     ={id:'transport-life-reserve-'+i,team:L.team,x:at.x,y:at.y,z:0,w:7.2,d:2.45,h:2.9,material:'steel',hp:260,maxHp:260,transport:true,
    angle:path.length>1?DM.atan2(path[1].y-at.y,path[1].x-at.x):Math.PI,
    navRadius:1.35,roles:[],cargoVehicle:null,cargoKey:null,key:'support',state:'ARRIVING',path,entry:{x:E.x,y:E.y},drop:{x:end.x,y:end.y},unloadAt:Infinity,departed:false,
    squad:key,speed:K.speed,lifeReserve:true,lifeRide:[]};
   for(let k=0;k<per;k++){const u=sim.newInfantry(L.team,k===1?'MG':k===2?'AT':'RIFLE',key,{x:at.x,y:at.y});if(sim.putAboard)sim.putAboard(u,t);t.lifeRide.push(u.id);}
   sim.transports.push(t);R.lorries.push(t);
  }
  L.dirtyNet=true;
  say(sim,L,'The battalion\'s reserve comes in by the east road: '+K.lorries+' lorries'+(way?', '+Math.round(way.len)+' m by road to '+(toHq?'the headquarters':'a street '+Math.round(way.short)+' m from the place'):', with no road to the place')+'.','battalion');
 }
 if(R.state==='IN'&&R.lorries)for(const t of R.lorries){if(t.lifeDone)continue;
  const got=drive(sim,L,t,R.inAt);if(!got)continue;t.lifeDone=got;
  if(got==='hit')say(sim,L,'A lorry of the battalion\'s reserve is hit on the road.','battalion');
  else if(got==='noway')say(sim,L,'A lorry of the battalion\'s reserve can find no way: its men go on on foot.','battalion');
  else if(got==='held')say(sim,L,'A lorry of the battalion\'s reserve is held up in the road: its men get down.','battalion');
  if(!R.arrived){R.arrived=now;T.arrived=Math.round(now);
   say(sim,L,'The battalion\'s reserve is off its lorries'+(L.alarm?', '+Math.round(now-L.alarm.t)+' s after the alarm':'')+'.','battalion');}}
}
function reserveTasks(sim     ,L     ){
 const now=sim.time;
 for(const u of sim.units){if(u.team!==L.team||!/^RESERVE/.test(u.squad||'')||L.reserveSeen.has(u.id))continue;
  L.reserveSeen.add(u.id);
  if(L.tasks[u.squad])continue;
  const r=where(L,now,900)||L.hq.place,to=reachable(sim,L,r);
  if(r)order(sim,L,u.squad,task(L,'ATTACK',sim.standable?sim.standable(to):to,{reason:'The battalion\'s reserve: toward '+(r.what||'the report')}));
 }
}

/* The company commander's plan for team 1 is Life's: each section the task its duty or the officer gave it. */
(S.missionHooks??=[]).push(function(           team     ){
 if(!live(this)||team!==this.life.team||this.life.camp!=null&&this.evac&&this.evac.phase!=='holding')return null;
 const L=this.life,sim=this;
 return{type:'CUSTOM',plan(t     ,free     ,picture     ,tasks     ,why     ){
  for(const q of free){
   let tk=L.tasks[q.key];
   if(!tk){
    const post=L.posts.find((p     )=>'POST '+p.key.toUpperCase()===q.key);
    tk=L.tasks[q.key]=post?task(L,'DEFEND',sim.standable?sim.standable(post):post,{face:post.face,reason:'The sentry at '+post.name}):task(L,'DEFEND',q.at,{reason:'Holding'});
   }
   tasks[q.key]=tk;
  }
  why.push(L.alarm?'The garrison stood to: '+L.alarm.why:'The garrison\'s night');
 }};
});

/* ---- dogs ---------------------------------------------------------------------------------------------------------- */
/* Whether a man is a stranger to a dog: anybody not of its household; for the garrison's dogs, anybody not the garrison's;
   for the boatyard's, anybody but its watchman and the foreman. */
function stranger(L     ,d     ,u     ){
 if(u.team===L.foe)return true;
 const p=u.lifeState&&u.lifeState.pid>=0?L.people[u.lifeState.pid]:null;
 if(d.garrison)return!!(u.civilian||!p);
 if(d.hh>=0)return!(p&&p.hh===d.hh);
 if(d.watch)return!(p&&(p.role==='watchman'||p.role==='foreman'));
 return true;
}
function bark(sim     ,L     ,d     ,stim     ,secs     ,why     ){
 const now=sim.time;
 if(d.dead)return;
 if(d.state!=='barking'){d.since=now;d.barked++;L.bark.log.push({id:d.id,t:now,x:d.x,y:d.y,why,watch:d.watch});if(L.bark.log.length>400)L.bark.log.splice(0,200);}
 d.state='barking';d.barkUntil=Math.max(d.barkUntil,now+secs);if(stim)d.stim=stim;d.why=why;
 if(d.nextBark<now)d.nextBark=now;
}
const LIFE_DOGS={name:'life.dogs',reads:['units','weather.wind'],writes:['dogs','sound.events'],after:['life.clock'],before:['life.hear'],when:live,run(sim     ,dt     ){
 const L=sim.life,now=sim.time,D=LM.dogs;
 if(!sim.dogs||!sim.dogs.length)return;
 const sense=now>=L.dogsAt;if(sense)L.dogsAt=now+.5;
 const W=sim.wind||{x:0,y:0},ws=Math.hypot(W.x,W.y),night=!!(sim.isDark&&sim.isDark());
 const carry=sim.soundCarry?sim.soundCarry()/(1+(sim.battleNoise?sim.battleNoise():0)*.35):1;
 const steps=S.senseModel?S.senseModel.steps:22;
 for(const d of sim.dogs){
  if(d.dead)continue;
  if(sense){
   /* strangers it can smell, hear or see */
   let best=null,bs=0;
   for(const u of sim.units){
    if(!u.alive||u.mounted||u.pw||Math.abs(u.x-d.x)>90||Math.abs(u.y-d.y)>90||!stranger(L,d,u))continue;
    const dx=d.x-u.x,dy=d.y-u.y,r=Math.hypot(dx,dy);if(r>90)continue;
    let s=0;
    /* the nose: downwind of him much further than upwind (EST 40-80 m against 15-25) */
    const down=ws>.4?(dx*W.x+dy*W.y)/(Math.max(.01,r)*ws):0;
    const band=down>.3?D.smell.down:down<-.3?D.smell.up:[(D.smell.down[0]+D.smell.up[0])/2,(D.smell.down[1]+D.smell.up[1])/2];
    const smell=pick(L,band,d.id,281,u.id);if(r<smell)s=Math.max(s,.2+.35*(1-r/smell));
    /* his feet: senses.js's reach for a man, times a dog's ears */
    const moving=(u._speed||0)>.25;
    if(moving){const pace=u.posture==='prone'?.3:(({sprint:1.7,run:1.35,walk:1,slow:.45}       )[u.slotPace||u.pace||'walk']||1);
     const R=steps*LM.hear.ears*pace*carry;if(r<R)s=Math.max(s,.55*(1-r/R));}
    /* seeing him move close */
    if(moving&&r<D.move&&sim.sight({x:d.x,y:d.y,posture:'prone'},u))s=Math.max(s,night?.5:.8);
    if(s>bs){bs=s;best=u;}
   }
   if(best&&die(L,d.id,282,Math.floor(now*2))<bs){
    d.alert=Math.min(1,d.alert+.5);d.heading=DM.atan2(best.y-d.y,best.x-d.x);
    if(d.state==='lying'||d.state==='quiet'){d.state='up';d.since=now;d.stim={x:best.x,y:best.y,id:best.id};}
    else bark(sim,L,d,{x:best.x,y:best.y,id:best.id},pick(L,D.after,d.id,283,Math.floor(now)),'a stranger');
   }else if(d.state==='up'&&now-d.since>20){d.alert=Math.max(0,d.alert-.1);if(d.alert<=0){d.state='lying';d.stim=null;}}
   /* the base rate: cats, a drunk, each other (EST a bout an hour or so a dog) */
   if(now>=d.spontAt){d.spontAt=now+pick(L,[.4,1.6],d.id,284,Math.floor(now))*3600/D.rate;if(d.state!=='barking')bark(sim,L,d,null,pick(L,D.spont,d.id,285,Math.floor(now)),'nothing much');}
   if(d.state==='barking'&&now>=d.barkUntil){d.state='up';d.since=now;d.alert=.5;d.tiredUntil=Math.max(d.tiredUntil||0,now+pick(L,LM.dogs.chain.rest,d.id,287,Math.floor(now)));}
  }
  /* barking: a sound a second or so while it lasts */
  if(d.state==='barking'&&now>=d.nextBark){d.nextBark=now+pick(L,D.every,d.id,286,Math.floor(now*3));
   d.lastBark=now;if(sim.soundEvent)sim.soundEvent('bark',d.x,d.y,{L1:D.L1-6*(1-Math.min(1,d.size/.6)),by:'dog:'+d.id});}
  /* moving: to the end of its chain toward what it is barking at, or along its fence; back to its place after */
  const tgt=d.stim&&(d.state==='barking'||d.state==='up')?d.stim:null;
  let goal=d.anchor;
  if(tgt){const a=DM.atan2(tgt.y-d.anchor.y,tgt.x-d.anchor.x),far=Math.hypot(tgt.x-d.anchor.x,tgt.y-d.anchor.y);
   const reach0=d.chain!=null?Math.min(d.chain,far):Math.min(40,far-2);
   goal={x:d.anchor.x+DM.cos(a)*Math.max(0,reach0),y:d.anchor.y+DM.sin(a)*Math.max(0,reach0)};
   if(d.fence)goal={x:clamp(goal.x,d.fence.x0+.5,d.fence.x1-.5),y:clamp(goal.y,d.fence.y0+.5,d.fence.y1-.5)};}
  const gx=goal.x-d.x,gy=goal.y-d.y,gl=Math.hypot(gx,gy);
  if(gl>.3){const v=Math.min(gl,(tgt?D.run:1)*dt);d.x+=gx/gl*v;d.y+=gy/gl*v;d.moving=true;if(!tgt)d.heading=DM.atan2(gy,gx);}else d.moving=false;
  if(tgt)d.heading=DM.atan2(tgt.y-d.y,tgt.x-d.x);
 }
 /* is it news? many at once, one that will not stop, the boatyard's dogs, a chain moving toward the barracks */
 if(sense){
  const U=D.unusual,barking=sim.dogs.filter((d     )=>d.state==='barking'&&!d.dead);
  let why=null,at=null;
  /* a street's dogs set each other off at a cat and stop: many at once is news when it goes on (EST 45 s) */
  if(barking.length>=U.many){if(L.bark.manySince==null)L.bark.manySince=now;}else L.bark.manySince=null;
  if(L.bark.manySince!=null&&now-L.bark.manySince>=U.manyFor){why=barking.length+' dogs at once, and not stopping';at=centre(barking);}
  else{const long=barking.find((d     )=>now-d.since>U.long);if(long){why='a dog that will not stop';at=long;}
   else{const w=barking.find((d     )=>d.watch&&now-d.since>U.watch);if(w){why='the boatyard\'s dogs';at=w;}}}
  /* a chain that walks: yard after yard over half a minute and more (a cat's cascade goes round a street in seconds) */
  if(!why){const recent=L.bark.log.filter((b     )=>now-b.t<120&&b.why!=='nothing much');
   if(recent.length>=3){const a=recent[0],b=recent[recent.length-1],goal=L.barracks?L.barracks.door:L.hq.at;
    if(goal&&b.t-a.t>=30&&Math.hypot(b.x-a.x,b.y-a.y)>U.chain&&Math.hypot(b.x-goal.x,b.y-goal.y)<Math.hypot(a.x-goal.x,a.y-goal.y)-U.chain*.6){why='barking going from yard to yard toward the barracks';at=b;}}}
  if(why){if(!L.bark.unusual||now-L.bark.unusual.t>90||L.bark.unusual.why!==why)L.bark.unusual={why,x:at.x,y:at.y,t:now};}
  else if(L.bark.unusual&&now-L.bark.unusual.t>90)L.bark.unusual=null;
 }
}};
function centre(list     ){let x=0,y=0;for(const d of list){x+=d.x;y+=d.y;}return{x:x/list.length,y:y/list.length};}

/* ---- the town: households deciding, witnesses, calls, lights, harm ------------------------------------------------------ */
/* The valuation's columns for Life's own rows, so that choose.js's arithmetic (S.townValue, S.townTaste, S.townPick,
   S.townThinkingTime) is asked exactly as the living town asks it: nerve, empathy, trust, alarm, each person's dice. */
function townCols(L     ){
 if(L.cols&&L.cols.n===L.people.length)return L.cols;
 const n=L.people.length,old=L.cols?L.cols.reg.persons.dice:null;
 const cols={nerve:new Float32Array(n),empathy:new Float32Array(n),social:new Float32Array(n),trust:new Float32Array(n),
  skills:new Uint8Array(n),alarm:new Float32Array(n),dice:new Uint32Array(n)};
 if(old)cols.dice.set(old.subarray(0,Math.min(old.length,n)));
 for(const p of L.people){cols.nerve[p.id]=p.nerve;cols.empathy[p.id]=p.person&&p.person.traits?p.person.traits.empathy:.5;cols.social[p.id]=.5;cols.trust[p.id]=.55;}
 L.cols={n,seed:(L.seed^0x11fe)|0,reg:{persons:cols}};
 return L.cols;
}
function thinkTown(L     ,p     ){
 const T=townCols(L);T.reg.persons.alarm[p.id]=p.alarm;
 return S.townThinkingTime?S.townThinkingTime(T,p.id,4):8;
}
/* A townsman noticing something: his alarm by what it is, and a decision due after his own latency. */
function townHeard(sim     ,L     ,p     ,ev     ,Lin     ,u     ){
 const now=sim.time;
 /* (a helicopter come down close by is news to him as it is to the garrison's men: hearUnit) */
 const me=u||p.bed||ev,landing=ev.kind==='rotor'&&!!ev.landing&&Math.hypot(me.x-ev.x,me.y-ev.y)<LM.hear.landing.near;
 const a=landing?.5:ev.kind==='rifle'||ev.kind==='mg'||ev.kind==='blast'||ev.kind==='pistol'||ev.kind==='cannon'||ev.kind==='impact'?.55:ev.kind==='scream'||ev.kind==='breach'||ev.kind==='siren'?.5:ev.kind==='bark'?.05:.25;
 if(a<=p.alarm&&now-p.alarmAt<120)return;
 p.alarm=Math.max(p.alarm,a);p.alarmAt=now;p.heardWhat=landing?LANDING[ev.landing]:ev.what;p.heardKind=landing?'landing':ev.kind;p.heardAt={x:ev.x,y:ev.y,t:now};
 if(p.decideAt==null||p.decideAt>now+60)p.decideAt=now+pick(L,LM.town.hear,p.id,301,Math.floor(now))+thinkTown(L,p);
 /* at home, he goes to a window to look (toWindow) */
 if(!u&&p.role==='resident'&&p.state==='awake'&&ev.x!=null)toWindow(sim,L,p,ev);
 /* a worker on the quay who hears shooting takes cover where he is; seeing strangers is another thing (witness, below) */
 if(u&&p.role!=='resident'&&ev.sev>=.6&&u.lifeState.duty==='work'){u.lifeState.duty='shelter';u.path=[];u.posture='crouch';u.intent='Taking cover: '+ev.what;}
}
/* HIDE, LOOK, LEAVE, CALL and staying as he is, valued by choose.js's one valuation and chosen on his own dice. */
function decide(sim     ,L     ,p     ){
 const now=sim.time,T=townCols(L),hh=p.hh>=0?L.households[p.hh]:null;
 T.reg.persons.alarm[p.id]=p.alarm;
 p.decideAt=null;
 if(!S.townValue||!S.townPick)return null;
 const home=p.bed||{x:0,y:0},H=p.heardAt;
 const risk=p.alarm*(H?clamp(1-Math.hypot(H.x-home.x,H.y-home.y)/400,.1,1):.5);
 const adult=p.age>=16,know=Math.max(0,p.alarm*(p.calledAt?0:1));
 const ctx={town:T,pid:p.id,t:now,view:{alarm:p.alarm},stay:risk*.45};
 const vals       =[];
 const add=(name     ,terms     )=>{const code=S.townOptionCode?S.townOptionCode(name):-1;vals.push({name,code,V:S.townValue(ctx,terms,{name})+(S.townTaste&&code>=0?S.townTaste(T,p.id,code):0),terms});};
 add('ROUTINE',{riskSelf:risk*.45,relief:p.alarm<.2?.3:0});
 if(p.alarm>.2)add('HIDE',{riskSelf:risk*.45*.6,effort:.05});
 if(adult&&p.alarm>.08&&p.alarm<.65&&H)add('LOOK',{riskSelf:risk*.9,relief:.5*(know+.15),effort:.12+.04*Math.min(10,Math.hypot(H.x-home.x,H.y-home.y)/100)});
 if(adult&&p.alarm>.45)add('LEAVE',{riskSelf:risk*.6+.05,hope:.25*risk,effort:.45});
 /* (nobody rings the garrison to tell it its own siren is sounding) */
 if(adult&&hh&&hh.phone&&!p.calledAt&&p.alarm>=.25&&!hh.called&&(p.saw||p.heardKind!=='siren'&&p.heardKind!=='bell'))add('CALL_911',{riskSelf:risk*.45,relief:.03*p.alarm+(p.saw?.6:0),hope:.29*(p.saw?.3+.7*risk:risk),effort:.25});
 const cur     =vals.find(v=>v.name===(p.plan||'ROUTINE'));if(cur)cur.V+=(S.chooseModel&&S.chooseModel.inertia)||.15;
 const choice     =S.townPick(T,p.id,vals);
 if(p.alarm>.3)p.decideAt=now+pick(L,LM.town.again,p.id,311,Math.floor(now));
 if(!choice)return null;
 const was=p.plan;p.plan=choice.name;
 if(choice.name===was)return choice.name;
 if(choice.name==='HIDE'){if(hh&&!hh.dark){hh.dark=true;say(sim,L,'A household at '+bName(sim,hh.b)+' puts its lights out and keeps from the windows.','town',{pid:p.id,cause:'decided'});}}
 else if(choice.name==='CALL_911'&&hh){hh.called=now;p.calledAt=now;callGarrison(sim,L,p);}
 else if(choice.name==='LOOK')goOut(sim,L,p,'look');
 else if(choice.name==='LEAVE')goOut(sim,L,p,'leave');
 return choice.name;
}
const bName=(sim     ,b     )=>{const B=sim.buildings[b];return B?(B.label||'the house at '+Math.round(B.x)+', '+Math.round(B.y)):'a house';};
/* A call through the exchange to the garrison: a report of what he believes, placed 50-150 m off, after 1-3 minutes. */
function callGarrison(sim     ,L     ,p     ){
 const now=sim.time,at=p.saw||p.heardAt||p.bed||{x:0,y:0},f=Math.floor(now);
 const e=pick(L,LM.link.err,p.id,321,f),a=die(L,p.id,322,f)*6.283,delay=pick(L,LM.link.exchange,p.id,323,f);
 const what=p.saw?'strangers in the street':p.heardWhat||'a noise';
 /* what he rings about is what the garrison takes it for: a helicopter come down in the street is a landing, a man of the
    house not back is missed, aircraft, engines and dogs are what it hears itself (two calls about the same helicopters
    are one noise heard twice, as two men's reports of them are: STEADY), anything else a call */
 const hk=p.heardKind,kind=p.saw?'call':hk==='landing'||hk==='missed'||STEADY.has(hk)?hk:'call';
 const r={id:++L.seq,kind,what:'a call from the town: '+what,x:clamp(at.x+DM.cos(a)*e,0,sim.map.w),y:clamp(at.y+DM.sin(a)*e,0,sim.map.h),
  t:now,atGuard:now+delay,atHq:now+delay,conf:.4,by:p.id,byName:p.name,role:'resident',via:'exchange',n:1,level:.3,heard:!p.saw};
 L.transit.push(r);L.tally.reports++;
 say(sim,L,p.name+' telephones the garrison through the exchange: '+what+'.','town',{pid:p.id,cause:'call'});
}
/* At the window. A householder a noise has woken, or who hears one awake, goes to a window and looks out, as people do
   at a noise in the night; the rest of the house stays where it is (one at a window a house, EST). He is there in a few
   seconds and stays a minute or two (EST), at the window of his storey that looks most toward the noise (his own room's
   if it has one that way), and sees what that window gives him: our men in its arc (EST sixty degrees either side of
   the pane), by the battle's own arithmetic of seeing (weapons.js perceive: the range by the light at the man and how
   low he keeps, a shape made out faster close to and in good light), along a clear line from his eyes at the pane over
   whatever stands between. He stays a row the whole time: no door is opened. What he makes out he acts on through the
   one valuation (decide): strangers in the street make ringing the garrison, hiding or getting out likelier; a bold man
   shouts from the window. Before 7.10 a townsman only heard, and LOOK took him out of his door. */
function windowsOf(sim     ,L     ,R     ,k     ){
 const C=R.win||(R.win=[]);if(C[k])return C[k];
 const b=R.b,out=[];
 if(k===0)for(const w of b.windows||[]){if(w.x==null||w.y==null)continue;
  const n=w.axis==='h'?{x:0,y:Math.abs(w.y-R.y0)<Math.abs(w.y-R.y1)?-1:1}:{x:Math.abs(w.x-R.x0)<Math.abs(w.x-R.x1)?-1:1,y:0};
  out.push({x:w.x,y:w.y,nx:n.x,ny:n.y,room:w.room,z0:0});}
 else{const F=b.storeyPlan&&b.storeyPlan[k];if(F)for(const w of F.windows||[]){const s=w.side;
  out.push({x:s==='n'||s==='s'?R.x0+w.at:s==='w'?R.x0:R.x1,y:s==='w'||s==='e'?R.y0+w.at:s==='n'?R.y0:R.y1,nx:s==='w'?-1:s==='e'?1:0,ny:s==='n'?-1:s==='s'?1:0,room:w.room,z0:F.z0||0});}}
 return C[k]=out;
}
/* The storey a bed is on: the ground's (the building's own beds), else the first upper storey whose recorded beds hold
   it (a block's storeys share one plan, so a flat higher up is taken for the first floor: reported to the map). */
function storeyOf(R     ,bed     ){
 if(!bed)return 0;
 const same=(q     )=>q&&Math.abs(q.x-bed.x)<.05&&Math.abs(q.y-bed.y)<.05,F=R.b.storeyPlan||[];
 if((R.b.beds||[]).some(same))return 0;
 for(let k=1;k<F.length;k++)if((F[k].beds||[]).some(same))return k;
 return 0;
}
function toWindow(sim     ,L     ,p     ,at     ){
 const now=sim.time,hh=p.hh>=0?L.households[p.hh]:null;
 if(p.role!=='resident'||p.age<14||p.state!=='awake'||p.window||!at||at.x==null||hh&&hh.dark)return;
 if(hh&&hh.watcher!=null&&L.people[hh.watcher].window)return;
 const R=L.bIndex.get(p.b);if(!R)return;
 const W=windowsOf(sim,L,R,storeyOf(R,p.bed));if(!W.length)return;
 const bx=p.bed?p.bed.x:R.cx,by=p.bed?p.bed.y:R.cy;
 let best=null,bs=-Infinity;
 for(const w of W){const dx=at.x-w.x,dy=at.y-w.y,dl=Math.hypot(dx,dy)||1,s=(dx*w.nx+dy*w.ny)/dl+(p.bed&&w.room===p.bed.room?.3:0)-Math.hypot(w.x-bx,w.y-by)/100;
  if(s>bs){bs=s;best=w;}}
 const T=LM.town.window,f=Math.floor(now),g=sim.heightAt?sim.heightAt(best.x,best.y):0,from=now+pick(L,T.go,p.id,361,f);
 p.window={x:best.x+best.nx*T.out,y:best.y+best.ny*T.out,z:g+best.z0+T.eye,nx:best.nx,ny:best.ny,from,until:from+pick(L,T.stay,p.id,362,f),last:null,spot:new Map()};
 if(hh)hh.watcher=p.id;
 L.watchers.push(p.id);L.tally.windows.went++;
}
function watchWindows(sim     ,L     ){
 if(!L.watchers.length)return;
 const now=sim.time,T=LM.town.window,cosA=DM.cos(T.cone),vis=sim.visibility||1,dark=!!(sim.ambientLight&&sim.ambientLight()<.9);
 for(let i=0;i<L.watchers.length;i++){
  const p=L.people[L.watchers[i]],W=p.window,hh=p.hh>=0?L.households[p.hh]:null;
  /* done: his minute or two up, gone out of his door, gone back to bed, or the house gone dark and from its windows */
  if(!W||now>W.until||p.state!=='awake'||hh&&hh.dark){p.window=null;if(hh&&hh.watcher===p.id)hh.watcher=null;L.watchers.splice(i--,1);continue;}
  if(now<W.from)continue;
  const el=W.last==null?.5:clamp(now-W.last,0,1);W.last=now;
  for(const id of L.ours){const v=sim.unitById(id);if(!v||!v.alive)continue;
   const dx=v.x-W.x,dy=v.y-W.y,d=Math.hypot(dx,dy);let c=W.spot.get(id)||0;
   const profile=v.posture==='prone'?.55:v.posture==='crouch'?.8:1,dr=dark&&sim.darkRate?sim.darkRate(v):1;
   let clear=false;
   if(d>.5&&(dx*W.nx+dy*W.ny)/d>=cosA){
    const low=dark&&profile<1?Math.pow(profile,2-dr):profile,range=T.range*vis*low*(sim.lightFactor?sim.lightFactor(v):1)*(sim.groveAt&&sim.groveAt(v)?.5:1);
    if(d<range){const g=sim.heightAt?sim.heightAt(v.x,v.y):0;clear=!sim.losBlocked({x:W.x,y:W.y,z:W.z},{x:v.x,y:v.y,z:g+(v.posture==='prone'?.4:v.posture==='crouch'?.95:1.4)},null,null);}}
   c=clamp(c+(clear?el*T.obs/(.45+d/150)*(sim.conspicuity?sim.conspicuity(v):1)*dr:-el*.8),0,1);
   if(c>0)W.spot.set(id,c);else W.spot.delete(id);
   if(clear&&c>=.3)fromWindow(sim,L,p,v,c);
  }
 }
}
function fromWindow(sim     ,L     ,p     ,v     ,c     ){
 const now=sim.time,W=p.window,T=LM.town.window;
 if(c>=.9){
  if(p.saw&&now-p.saw.t<120)return;
  p.saw={x:v.x,y:v.y,t:now};p.alarm=Math.max(p.alarm,.5);p.alarmAt=now;p.heardWhat='strangers in the street';p.heardKind='figure';p.heardAt={x:v.x,y:v.y,t:now};
  p.decideAt=Math.min(p.decideAt??Infinity,now+thinkTown(L,p));L.tally.windows.saw++;
  say(sim,L,p.name+' sees strangers in the street from a window of '+bName(sim,p.b)+'.','window',{pid:p.id,cause:'window'});
  if(p.nerve>=T.shout&&!W.shouted){W.shouted=now;L.tally.windows.shouted++;
   hearEvent(sim,L,{kind:'shout',x:W.x,y:W.y,L1:LM.levels.shout,indoor:false,by:null,what:'"Эй! Кто там?" from a window',sev:.3});
   say(sim,L,p.name+' shouts from the window: "Эй! Кто там?"','window',{pid:p.id,cause:'window'});}
 }else if(p.alarm<.3){
  p.alarm=.3;p.alarmAt=now;p.heardWhat='someone moving in the street';p.heardKind='figure';p.heardAt={x:v.x,y:v.y,t:now};
  if(p.decideAt==null||p.decideAt>now+30)p.decideAt=now+thinkTown(L,p);L.tally.windows.half++;
  say(sim,L,p.name+' makes out someone moving in the street from a window of '+bName(sim,p.b)+'.','window',{pid:p.id,cause:'window'});
 }
}
/* Out of his door: a unit at his door, to look (toward the noise and back) or to leave (away from it). Home and settled,
   a row again. */
function goOut(sim     ,L     ,p     ,why     ){
 const b=sim.buildings[p.b];if(!b)return;
 const door=(b.doors||[]).find((d     )=>d.exterior)||{x:b.x,y:b.y+b.d/2};
 const u=promote(sim,L,p,'out',null,true,{x:door.x,y:door.y,a:0});
 const H=p.heardAt||{x:b.x,y:b.y};
 /* (where he set out for is what his household knows of where he is: expectBack) */
 p.outTo=why==='look'?{x:door.x+(H.x-door.x)*.5,y:door.y+(H.y-door.y)*.5}:L.rec.refuge||{x:door.x-(H.x-door.x),y:door.y-(H.y-door.y)};
 if(why==='look'){u.lifeState.duty='look';walk(sim,u,p.outTo,'walk','Going to see what it is');u.lifeState.until=sim.time+pick(L,LM.town.look,p.id,331,0);}
 else{u.lifeState.duty='leave';walk(sim,u,p.outTo,'run','Getting away from it');}
 say(sim,L,p.name+(why==='look'?' goes out to see what it is.':' leaves the house, away from it.'),'town',{pid:p.id,cause:'decided'});
}
/* A townsman or a worker who sees strangers: freezes, hides, shouts, or runs to the post, by his nerve. */
function witness(sim     ,L     ,u     ,p     ,at     ){
 const now=sim.time;if(u.lifeState.witnessed&&now-u.lifeState.witnessed<120)return;
 u.lifeState.witnessed=now;p.saw={x:at.x,y:at.y,t:now};p.alarm=Math.max(p.alarm,.5);p.alarmAt=now;
 const n=p.nerve;
 if(n<.25){u.path=[];u.posture='crouch';u.lifeState.duty='frozen';u.lifeState.until=now+pick(L,[20,60],p.id,341,0);say(sim,L,roleName(p)+' sees strangers and freezes.','witness',{pid:p.id});}
 else if(n<.5){const b=p.b>=0?sim.buildings[p.b]:null;walk(sim,u,b?{x:b.x,y:b.y}:{x:u.x-(at.x-u.x),y:u.y-(at.y-u.y)},'run','Hiding');u.lifeState.duty='hide';say(sim,L,roleName(p)+' sees strangers and hides.','witness',{pid:p.id});}
 else if(n<.75){shout(sim,L,u,'Эй! Кто там?',false);say(sim,L,roleName(p)+' sees strangers and shouts.','witness',{pid:p.id});}
 else{const post=nearestPost(L,u);if(post){walk(sim,u,post,'run','Running to the post');u.lifeState.duty='tell';u.lifeState.tell={post:post.key,at:{x:at.x,y:at.y}};say(sim,L,roleName(p)+' sees strangers and runs to '+post.name+'.','witness',{pid:p.id});}}
}
function nearestPost(L     ,u     ){let best=null,bd=Infinity;for(const p of L.posts){const d=Math.hypot(p.x-u.x,p.y-u.y);if(d<bd){bd=d;best=p;}}return best;}
function civilianDuty(sim     ,L     ,u     ,p     ){
 const now=sim.time,S0=u.lifeState;
 for(const id of u.seen||[]){const v=sim.unitById(id);if(v&&v.team===L.foe&&v.alive&&!v.civilian){witness(sim,L,u,p,v);break;}}
 if(S0.duty==='tell'&&S0.tell){const post=L.posts.find((x     )=>x.key===S0.tell.post);if(post&&dist(u,post)<6){
   const s=unitOf(sim,L.people[post.sentries[0]]);
   if(s&&s.alive)report(sim,L,L.people[s.lifeState.pid],s,{kind:S0.tell.kind||'told',what:S0.tell.what||'strangers in the street (a townsman says)',x:S0.tell.at.x,y:S0.tell.at.y,level:.3,conf:.5});
   S0.tell=null;S0.duty='home';}}
 if(S0.duty==='frozen'&&now>=S0.until){S0.duty='hide';const b=p.b>=0?sim.buildings[p.b]:null;if(b)walk(sim,u,{x:b.x,y:b.y},'walk','Going home');}
 if(S0.duty==='look'&&now>=S0.until){S0.duty='home';const b=sim.buildings[p.b];if(b)walk(sim,u,{x:b.x,y:b.y},'walk','Going home');}
 if((S0.duty==='home'||S0.duty==='hide')&&p.role==='resident'){const R=L.bIndex.get(p.b);if(R&&inBox(R,u.x,u.y,1)&&!u.path.length&&p.alarm<.6)park(sim,L,u,p);}
}
/* A townsman or a worker taken quietly where those who expect him do not see it (a witness our side holds): when he will
   be missed, by whom, and where they will think him. Taken at his own door, his household heard it; a sentry taken is
   the guard's to find (its checks and its reliefs). */
function expectBack(sim     ,L     ,u     ,p     ){
 const R=p.b>=0?L.bIndex.get(p.b):null,M=LM.missed,W=L.work;
 const worker=!!(W&&W.men.includes(p.id))||p===L.watchman;
 const who=p.role==='resident'&&p.hh>=0&&!(R&&boxDist(R,u.x,u.y)<M.home)?'household':worker?'work':null;
 if(!who||p.missAt!=null)return;
 p.missAt=sim.time+pick(L,who==='work'?M.worker:M.resident,p.id,611,0);p.missWho=who;
 /* where they think him: where he said he was going (lifeSend, goOut), the noise he went out to see, the strangers he
    saw; or where he worked; or his house */
 const went=who==='work'?W&&(W.at||W.wagon):p.outTo||p.heardAt||p.saw;
 p.wentTo=went?{x:went.x,y:went.y}:{x:R?R.cx:u.x,y:R?R.cy:u.y};
 (L.missing||(L.missing=[])).push(p.id);
}
/* The missed (mode-trades.js's pump man, generalised: his post went down the track to look for him). The first grown-up
   of his house who is at home wakes to find him not back, and rings the garrison through the exchange where the house has
   a telephone, else goes out to look where he went; the gang on the quay finds him gone, and the foreman, or whoever of it
   is left, goes to tell the nearest post. Either is a report of a man missing, which Life takes as it takes any: the
   guard's pair sent to look (chiefOfGuard), the drone (life.hq). */
function missing(sim     ,L     ){
 const now=sim.time;
 for(let i=0;i<L.missing.length;i++){
  const p=L.people[L.missing[i]];
  if(now<p.missAt)continue;
  L.missing.splice(i--,1);
  const u=unitOf(sim,p);if(u&&u.alive&&!u.pw)continue;   // back, or let go
  p.missed=now;
  const at=p.wentTo,what=p.name+' has not come back';
  if(p.missWho==='household'){
   const hh=L.households[p.hh],q=hh?hh.members.map((id     )=>L.people[id]).find((q     )=>q!==p&&q.age>=16&&(q.state==='asleep'||q.state==='awake')):null;
   if(!q)continue;
   const ev={kind:'missed',sev:0,what,x:at.x,y:at.y};
   if(q.state==='asleep')wake(sim,L,q,ev,'wakes to find '+p.name+' not back',0);
   q.alarm=Math.max(q.alarm,.5);q.alarmAt=now;q.heardWhat=what;q.heardKind='missed';q.heardAt={x:at.x,y:at.y,t:now};
   say(sim,L,'At '+bName(sim,hh.b)+', '+q.name+' finds that '+p.name+' has not come back.','town',{pid:q.id,cause:'missed'});
   if(hh.phone&&!hh.called){hh.called=now;q.calledAt=now;q.plan='CALL_911';callGarrison(sim,L,q);}
   else{q.plan='LOOK';q.decideAt=null;goOut(sim,L,q,'look');}
  }else{
   const W=L.work,ids=(W?W.men:[]).concat(L.watchman?[L.watchman.id]:[]).filter((id     )=>id!==p.id);
   const gang=ids.map((id     )=>({q:L.people[id],u:unitOf(sim,L.people[id])})).filter((x     )=>x.u&&x.u.alive&&!x.u.pw&&!x.u.lifeState.parked&&x.u.lifeState.duty!=='tell');
   const by=gang.find((x     )=>x.q.role==='foreman')||gang[0],post=by?nearestPost(L,by.u):null;
   if(!post)continue;
   walk(sim,by.u,post,'walk','To '+post.name+': '+what);
   by.u.lifeState.duty='tell';by.u.lifeState.tell={post:post.key,at:{x:at.x,y:at.y},kind:'missed',what:what+' to the work ('+roleName(by.q).toLowerCase()+' says)'};
   say(sim,L,roleName(by.q)+' finds '+p.name+' gone from the work and goes to tell '+post.name+'.','town',{pid:by.q.id,cause:'missed'});
  }
 }
}
const LIFE_TOWN={name:'life.town',reads:['life.people','units'],writes:['life.people','lifeLit','power.lights'],every:1,after:['life.alarm'],when:live,run(sim     ){
 const L=sim.life,now=sim.time;
 for(const p of L.people){
  if(p.role!=='resident')continue;
  if(p.alarm>0&&p.alarm<.6&&now-p.alarmAt>pick(L,LM.alarm.forget,p.id,191,0))p.alarm=0;
  if(p.decideAt==null||now<p.decideAt||p.state!=='awake')continue;
  decide(sim,L,p);
 }
 /* the air-raid wardens' word puts the town's windows out, house by house over a few minutes (EST) */
 if(L.airRaid)for(const hh of L.households)if(!hh.dark&&now-L.airRaid.t>pick(L,[30,240],hh.id,351,0))hh.dark=true;
 if(L.missing&&L.missing.length)missing(sim,L);
 harm(sim,L);
 lights(sim,L,false);
}};
/* Who was hurt, by whose rounds (the last impact on him names its owner), and the dogs killed. */
function harm(sim     ,L     ){
 const H=L.tally.harm;
 for(const id of L.units){const u=sim.unitById(id);if(!u||!u.civilian||u.lifeState.harmed)continue;
  /* whose round: the last hit he took (combat-options.js keeps each with its owner) */
  if(u.dead||u.incapacitated){u.lifeState.harmed=true;const I=u.impactHistory,last=I&&I.length?I[I.length-1]:null,o=last&&last.owner!=null?sim.unitById(last.owner):null,t=o?o.team:2;if(u.dead)H.civilians.killed++;else H.civilians.wounded++;H.civilians.byTeam[t==null?2:t]++;
   H.list.push({t:Math.round(sim.time),pid:u.lifeState.pid,name:L.people[u.lifeState.pid].name,dead:!!u.dead,by:t});
   say(sim,L,L.people[u.lifeState.pid].name+(u.dead?' is killed':' is hurt')+(t===0?' by our side\'s fire':t===1?' by the garrison\'s fire':'')+'.','harm');}}
}
/* The lit share of each building's storeys for the drawing (sim.lifeLit, uNight), and the battle's own room lights
   (power.js) where a room has one: on where somebody is awake in it; out in a household gone dark or on the air raid. */
function lights(sim     ,L     ,force     ){
 const n=sim.buildings.length;
 if(sim.lifeLit.length<n*16){const a=new Uint8Array(n*16);a.set(sim.lifeLit);sim.lifeLit=a;}
 const awakeIn=new Map(),roomOn=new Set();
 for(const p of L.people){
  if(p.b<0)continue;
  let x,y;
  if(p.state==='awake'){if(p.hh>=0&&L.households[p.hh].dark)continue;x=p.bed?p.bed.x:0;y=p.bed?p.bed.y:0;}
  else if(p.state==='unit'){const u=unitOf(sim,p);if(!u||!u.alive||u.lifeState.parked||u.lifeState.sleep)continue;x=u.x;y=u.y;
   const R0=L.bIndex.get(p.b);if(!R0||!inBox(R0,x,y))continue;if(p.hh>=0&&L.households[p.hh].dark)continue;}
  else continue;
  awakeIn.set(p.b,(awakeIn.get(p.b)||0)+1);
  const R=L.bIndex.get(p.b);if(R){const r=roomAt(R,x,y);if(r>=0)roomOn.add(p.b+':'+r);}
 }
 let changed=false;
 for(const R of L.B){
  const k=awakeIn.get(R.id)||0,share=L.airRaid?0:Math.round(255*clamp(k/Math.max(1,R.rooms.length),0,1));
  if(sim.lifeLit[R.id*16]!==share||force){sim.lifeLit[R.id*16]=share;changed=true;}
 }
 if(changed)sim.lifeLitSerial++;
 if(sim.power&&sim.power.lights){let dirty=false;
  for(const l of sim.power.lights){if(l.kind!=='room'||l.building==null||!L.bIndex.has(l.building))continue;
   const on=!L.airRaid&&roomOn.has(l.building+':'+l.room);if(l.on!==on){l.on=on;dirty=true;}}
  if((dirty||force)&&sim.energise)sim.energise();}
}

/* ---- the engine's systems ------------------------------------------------------------------------------------------ */
if(typeof CinderEngine!=='undefined'&&CinderEngine.system)for(const sys of [LIFE_CLOCK,LIFE_HEAR,LIFE_ALARM,LIFE_HQ,LIFE_DOGS,LIFE_TOWN])CinderEngine.system(sys);

/* ---- seams (legal ones only; each hands straight through outside a Life battle) ----------------------------------------- */
/* Thinking: a man asleep at his bed does nothing; a man with something to look at on his duty looks at it; a tired
   sentry's eyes linger (on his mate, the lamp, the ground at his feet) between looks at his arc. Where he does look he
   sees as well as ever: vigilance is where his eyes are, never a factor on what he sees. */
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(!u||!u.lifeState||!live(this))return baseThink.call(this,u);
 const S0=u.lifeState;
 if(S0.sleep||S0.parked){u.path=[];if(S0.sleep)u.posture='prone';return;}
 const r=baseThink.call(this,u);
 if(S0.duty==='dress')u.path=[];
 const L=this.life,p=S0.pid>=0?L.people[S0.pid]:null;
 if(!p||u._lookKind==='aim'||u._lookKind==='startle'||u._lookKind==='threat')return r;
 if(S0.look&&this.time<(S0.look.until||Infinity)){u._lookAt={x:S0.look.x,y:S0.look.y};u._look=null;u._lookOff=this.sweep?this.sweep(u,.35):0;u._lookKind='duty';return r;}
 if(S0.duty==='post'&&p.alarm<.3){
  const v=vigil(this,L,u,p),n=typeof u.id==='number'?u.id:0,seg=Math.floor(this.time/4);
  if(die(L,n,401,seg)>v){
   const post=L.posts.find((q     )=>q.key===p.post),mate=post?post.sentries.map((id     )=>unitOf(this,L.people[id])).find((m     )=>m&&m!==u&&m.alive):null;
   const k=die(L,n,402,seg),lamp=post&&post.light?post.light:L.chief&&L.chief.bed;
   const at=k<.4&&mate?{x:mate.x,y:mate.y}:k<.75&&lamp?{x:lamp.x??post.x,y:lamp.y??post.y}:{x:u.x+DM.cos(u.facing||0)*.8,y:u.y+DM.sin(u.facing||0)*.8};
   u._lookAt=at;u._look=null;u._lookOff=0;u._lookKind='linger';
  }
 }
 return r;
};
/* A man of Life's at his ease goes out by the door: over a kerb or a log, never through a window (traverse.js's
   townsman at his ease, for the garrison on its rounds as well). With the alarm up, or in a fight, he takes what the
   route-finder gives him. (Found in the quiet night: the pair sent to look at barking dogs left the guardroom by its
   window, two men heard the glass, and their two reports agreeing stood the garrison to.) */
const baseTrav=P.travSearch;
if(baseTrav)P.travSearch=function(u     ){
 if(u&&u.lifeState&&live(this)&&atEase(this,u))return null;
 return baseTrav.apply(this,arguments);
};
function atEase(sim     ,u     ){
 const L=sim.life,S0=u.lifeState,p=S0.pid>=0?L.people[S0.pid]:null;
 if(!p||L.alarm&&!p.civ)return false;
 return S0.duty!=='fight'&&S0.duty!=='qrf'&&S0.duty!=='leave'&&p.alarm<.6&&(u.suppression||0)<.2;
}
/* Not moving while asleep or dressing. */
const baseMove=P.movementFactor;
if(baseMove)P.movementFactor=function(u     ){
 if(u&&u.lifeState&&(u.lifeState.sleep||u.lifeState.duty==='dress')&&live(this))return 0;
 return baseMove.apply(this,arguments);
};
/* A torch: a man of Life's who has one on for his duty (the patrol now and then, the clerk's lamp, a suspicious man). */
const baseTorch=P.torchWanted;
P.torchWanted=function(u     ,night     ,today     ){
 if(u&&u.lifeState&&u.lifeState.torch&&night&&!u.lifeState.sleep&&live(this))return true;
 return baseTorch?baseTorch.apply(this,arguments):today;
};
/* Deliberation slower for a man woken in the last half hour (r9 §6). */
const baseThinking=P.thinkingTime;
if(baseThinking)P.thinkingTime=function(u     ,kind     ,size     ){
 const t=baseThinking.apply(this,arguments);
 if(!u||!u.lifeState||!live(this))return t;
 return t*inertia(this,u);
};
/* The sounds the battle makes but hands to the hearers only in the outbreak and the police battles: gunfire, bursts. Each
   is put down to whoever made it, where that can be known: the man firing; the man whose round or charge it was (its
   owner: the breacher who set the charge on a door, the swimmer who put one on a hull); else his side, when no man of it
   on the field made it (a door gun's burst, a rocket from the air, a shell: 'team:<n>', teamOf). Put down to nobody, our
   own door guns and our own charge on a door were the enemy's to our men's ears (lifeHeard), and the garrison's own
   shells were news to the garrison. */
const byOf=(p     )=>p.weapon!==undefined&&typeof p.id==='number'?p.id:typeof p.owner==='number'?p.owner:typeof p.team==='number'&&p.team>=0?'team:'+p.team:null;
const baseSound=P.sound;
P.sound=function(type     ,p     ){
 const r=baseSound.call(this,type,p);
 if(!p||!live(this)||!this.soundEvent||!this.soundSourceLevel)return r;
 if(type==='rifle'||type==='mg'||type==='cannon'||type==='rocket'||type==='blast'){const s=this.soundSourceLevel(type,p);
  if(s)this.soundEvent(s.kind,p.x,p.y,{L1:s.L1,indoor:s.indoor,by:byOf(p)});}
 return r;
};
/* A door: opened, kicked, rammed, shot or blown (breach.js's levels), heard by the place. */
const baseLeaf=P.leafNoise;
if(baseLeaf)P.leafNoise=function(rec     ,kind     ,by     ){
 const r=baseLeaf.apply(this,arguments);
 if(rec&&rec.door&&live(this)&&this.soundEvent){const lv=S.doorLeafModel&&S.doorLeafModel.level&&S.doorLeafModel.level[kind];
  this.soundEvent(kind==='open'?'door':'breach',rec.door.x,rec.door.y,{L1:lv||(kind==='open'?LM.levels.door:126),indoor:false,by:by&&typeof by.id==='number'?by.id:null});}
 return r;
};
/* Where a round strikes a building (a sleeper near it is woken), and a dog a round finds. */
const baseResist=P.materialResistance;
if(baseResist)P.materialResistance=function(o     ,p     ,hit     ){
 if(o&&o.lifeDog&&live(this))return dogStruck(this,o,p);
 const r=baseResist.apply(this,arguments);
 if(o&&o.building!=null&&p&&p.ignored instanceof Set&&live(this)){const L=this.life;if(L.bIndex.has(o.building)&&L.strikes.length<64)L.strikes.push({b:o.building,x:p.x,y:p.y,t:this.time});}
 return r;
};
const baseBlast=P.blast;
P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 if(p&&live(this)){const L=this.life,reachB=30*Math.max(.5,p.blastScale||1);for(const R of L.B)if(boxDist(R,p.x,p.y)<reachB&&L.strikes.length<64)L.strikes.push({b:R.id,x:p.x,y:p.y,t:this.time,blast:true});}
 return r;
};
/* The dogs as bodies a round can find (rotors.ts's way: marks handed to the round loop, never sim.objects). */
const baseCands=P.collisionCandidates;
/* Whether a stretch can meet the dogs at all, and whether it passes within 0.7 m of this one: the wrapper and its quiet
   test (below) ask the same question here. */
const dogsAsked=(sim     ,a     ,b     )=>!!(sim.dogs&&sim.dogs.length&&live(sim)&&a.z!=null&&b.z!=null);
function dogNear(d     ,a     ,b     ){
 if(d.dead)return false;
 const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1;
 const t=clamp(((d.x-a.x)*dx+(d.y-a.y)*dy)/l2,0,1),px=a.x+dx*t-d.x,py=a.y+dy*t-d.y;
 return !(px*px+py*py>.5);
}
if(baseCands){P.collisionCandidates=function(a     ,b     ){
 const out=baseCands.call(this,a,b);
 if(!dogsAsked(this,a,b))return out;
 for(const d of this.dogs){
  if(!dogNear(d,a,b))continue;
  const h=d.state==='lying'?.25:.55*d.size/.6;
  out.push({id:'dog:'+d.id,x:d.x,y:d.y,z:0,w:.7*d.size/.6,d:.3,h,material:'wood',hp:1e9,lifeDog:d});
 }
 return out;
};
/* Clear sight 7.37.21 (sim-fastpath.js plainCandidates): no dog near the stretch, nothing added, and it says so. */
P.collisionCandidates.inner=baseCands;
P.collisionCandidates.quiet=function(a     ,b     ){
 if(!dogsAsked(this,a,b))return true;
 for(const d of this.dogs)if(dogNear(d,a,b))return false;
 return true;
};}
function dogStruck(sim     ,o     ,p     ){
 const d=o.lifeDog;if(!(p&&p.ignored instanceof Set))return .2;
 if(!d.dead){d.dead=true;d.state='dead';const L=sim.life;L.tally.harm.dogs++;say(sim,L,'A dog is shot'+(d.hh>=0?' in a yard':d.watch?' in the boatyard':'')+'.','harm');}
 return .2;
}
/* The rules for our side: an unarmed townsman is nobody's target (mode-trades.js's filter, for every man of ours in a
   Pristan battle), and nobody's to strike; rounds and fragments still find him. */
const baseSelect=P.selectTarget;
P.selectTarget=function(u     ,candidates     ){
 if(u&&u.team===0&&candidates&&live(this)&&candidates.some((v     )=>v&&v.civilian&&v.noFirearm))candidates=candidates.filter((v     )=>!(v&&v.civilian&&v.noFirearm));
 return baseSelect?baseSelect.call(this,u,candidates):candidates&&candidates[0];
};
const baseMelee=P.meleeAttack;
if(baseMelee)P.meleeAttack=function(a     ,d     ){
 if(a&&d&&a.team===0&&d.civilian&&d.noFirearm&&live(this))return;
 return baseMelee.apply(this,arguments);
};

/* ---- what Life says ------------------------------------------------------------------------------------------------ */
/* Our side's sound memories, for the planner (sof-plan.js reads these, never the truth): u a man of ours (his own), or
   nothing (all of ours); since a battle time (default the last ten minutes). Each {by, kind, what, x, y (where he placed
   it), t, age, L (dB at him), d}. */
P.lifeHeard=function(u     ,since     ){
 const L=this.life;if(!L)return[];
 const t0=since!=null?since:this.time-600,id=u&&typeof u==='object'?u.id:null;
 return L.heard.filter((h     )=>h.t>=t0&&(id==null||h.by===id)).map((h     )=>({...h,age:Math.round(this.time-h.t)}));
};
P.lifeTally=function(){
 const L=this.life;if(!L)return null;
 const by=(f     )=>{let n=0;for(const p of L.people)if(f(p))n++;return n;},T=L.tally;
 return{hour:hhmm(L,this.time),
  awake:{garrison:by((p     )=>p.mil&&!p.outside&&(p.state==='unit'||p.state==='awake')),town:by((p     )=>p.civ&&(p.state==='unit'||p.state==='awake'))},
  asleep:{garrison:by((p     )=>p.mil&&(p.state==='asleep'||p.state==='asleep-unit')),town:by((p     )=>p.civ&&p.state==='asleep')},
  units:L.units.filter((id     )=>{const u=this.unitById(id);return u&&u.alive&&!u.lifeState.parked;}).length,
  alarm:{at:T.alarmAt,why:T.alarmWhy,levels:{suspicious:by((p     )=>p.alarm>=.3&&p.alarm<.6),alerted:by((p     )=>p.alarm>=.6&&p.alarm<.9),fighting:by((p     )=>p.alarm>=.9)}},
  woken:T.woken,wokenBy:{...T.wokenBy},reports:T.reports,picture:L.picture.length,checks:{...T.checks},
  turnout:{...T.turnout,sections:{...T.turnout.sections}},fires:T.fires.slice(),drone:T.drone,help:JSON.parse(JSON.stringify(T.help)),
  harm:JSON.parse(JSON.stringify(T.harm)),dogs:{n:this.dogs.length,barking:this.dogs.filter((d     )=>d.state==='barking').length,bouts:this.dogs.reduce((s     ,d     )=>s+d.barked,0)},
  orders:L.hq.orders.slice(),events:L.events.length,windows:{...T.windows,now:L.watchers.length},surfacing:L.surfacing.size,
  outsiders:L.outsiders?L.outsiders.size:0};
};
/* For C1 and tests: a person of Life's by his key; send him somewhere (made a unit if he is a row, woken if he sleeps);
   ring him through the exchange (a telephone in the house wakes him seven times in ten: town-day.js). */
P.lifePerson=function(key     ){const L=this.life;return L?L.people.find((p     )=>p.key===key)||null:null;};
P.lifeSend=function(p     ,to     ,why     ,pace     ){
 const L=this.life;if(!L||!p)return null;
 if(p.state==='asleep'||p.state==='asleep-unit')wake(this,L,p,null,why||'sent for',0);
 const u=unitOf(this,p)&&!unitOf(this,p).lifeState.parked?unitOf(this,p):promote(this,L,p,why,null,true);if(!u)return null;
 u.lifeState.duty='sent';u.lifeState.dressUntil=0;
 ownDoor(this,L,p,u,to);p.outTo=to?{x:to.x,y:to.y}:null;
 walk(this,u,to,pace||'walk',why||'Sent');
 say(this,L,p.name+' is sent: '+(why||'on an errand')+'.','hq',{pid:p.id});
 return u;
};
/* A man going out of his own house, every outside door of it shut (breach.js's leaves), unlocks his own door and opens
   it: he has the key, and it is the latch's small sound (62 dB), not a door broken in. The door is the one on his way
   out; a barricaded one is left (it is not his to clear in passing). Sent out through a locked door before, he stood
   inside with no way out (B3's call-out opened the door for him). */
function ownDoor(sim     ,L     ,p     ,u     ,to     ){
 const b=p.b>=0?sim.buildings[p.b]:null,R=b?L.bIndex.get(p.b):null;
 if(!b||!R||!sim.leafOn||!sim.openLeaf||!to||inBox(R,to.x,to.y,.5)||!inBox(R,u.x,u.y,1))return null;
 const outs=(b.doors||[]).filter((d     )=>d.exterior).map((d     )=>({d,rec:sim.leafOn(d)}));
 if(!outs.length||outs.some((o     )=>!o.rec))return null;
 const way=(o     )=>Math.hypot(o.d.x-u.x,o.d.y-u.y)+Math.hypot(o.d.x-to.x,o.d.y-to.y);
 const o=outs.filter((q     )=>!q.rec.barricade).sort((a     ,c     )=>way(a)-way(c))[0];if(!o)return null;
 o.rec.locked=false;sim.openLeaf(o.rec,'open',u.id);
 if(sim.leafNoise)sim.leafNoise(o.rec,'open',u);
 say(sim,L,p.name+' unlocks his door and goes out.','town',{pid:p.id});
 return o.rec;
}
P.lifePhone=function(p     ,why     ){
 const L=this.life;if(!L||!p)return false;
 if((p.state==='asleep'||p.state==='asleep-unit')&&die(L,p.id,501,Math.floor(this.time))<.7){
  wake(this,L,p,{kind:'phone',sev:.3,what:'the telephone',x:p.bed?p.bed.x:0,y:p.bed?p.bed.y:0},'the telephone: '+(why||'a call'),70);return true;}
 return p.state!=='asleep'&&p.state!=='asleep-unit';
};
})();
