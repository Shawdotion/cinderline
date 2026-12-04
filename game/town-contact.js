/* GENERATED from src/town-contact.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — contact off the map: how the infection moves between people who are not on the battle's map (LIVING-PLAN
   §5, §3.5, §8.3 D; living-population.md §4). Owner: D.

   NOTHING HERE IS A RATE TABLE. The infected and the living are in places (a dwelling, a site, a street cell). Where a
   hunting infected and living people are in one place, it reaches one of them at the rate the place's geometry gives
   (LIVING-PLAN §5.1): rate ≈ 2·r·v·n / A, with r the contact radius (0.7 m from stature), or in the street the sight
   radius times the light because it must find them first; v its speed for its kind; n the living there; A the place's
   area from the plan. In a lit room where it sees them it walks straight at one (v over half the room's width). So a
   15 m² room gives about 0.13 a second, a 100 m street at night about 0.013 for each infected, and the rate moves with
   the room and the light.

   Each reach is a STRUGGLE (§5.2), made of the near tier's quantities: where it bites (Marr, Beck & Lugo 1979: 61.2 % to
   the upper limb), what covers that part (pyjamas at home at night are bare arms) and whether the skin breaks
   (infection.js's S.biteSkinOdds, A's, when it is loaded; the same table until then), whether the helpers' pull
   (infection.js's S.holdersPull; 250-350 N a helper) beats what its feet hold (μ·m·g, about 340 N at μ 0.5), and shots
   by the struggle table (struggle-table.js: head and trunk hits per shot by weapon, skill, range, light and stress,
   from the men's own spread chain). Helpers come from ties: the household and kin almost always try (Mawson), staff
   restrain a violent person as their work, strangers less often, and fewer once they believe the bitten turn (Fischer et
   al. 2011). Two of them on one person, or nobody to pull it off, can kill.

   THE BITTEN go where people go, by their own decisions (choose.js): home to wash it, to the emergency department, out
   in the car. They turn on the turn clock (S.livingParams.turnClock, FICTION; infection.js's on the map) into a type from
   their body (LIVING-PLAN §3.4: young and fit run, old and frail walk, big and strong are brutes). The dead the infected
   killed get up (OB.rise's 35-110 s).

   THE INFECTED ROWS between places (Tier 2) hear by the level function (LIVING-PLAN §3.3, with B from the plan's cell),
   walk the street grid toward what they heard at their kind's pace, and calm down when nothing comes (FICTION 45-90 s).
   One standing in a street notices a lit house with people moving in it (EST about eight minutes, the prototype's) and
   seldom a dark, quiet one; it breaks in by an opening, which takes minutes, longer through a barricade (groups.js bars
   doors), and a house that falls has its cause written down (the breach at an opening, unbarred or broken). Movement on
   the county's block graph is horde-county.js's (B) when it is loaded: it sets S.townInfectedMover, and these rows then
   walk by its rules; what is left here is what happens in places.

   INDEX CASES are people from Tier 3 (LIVING-PLAN §3.5): the first is a resident coming home on the 20:00 bus, bitten on
   the platform by a man who stayed aboard; further arrivals are one FICTION knob (bitten travellers an hour). FIRST
   NIGHT's evening brings four or five, by the bus, the highway and the ambulance (Living 1b, S.townArrivalsModel, below).

   LANE. Contact every 5 s only in places where hunting infected and living meet; everything else is events.
   COST. Prototype 0.17-0.66 µs a person a simulated minute (a floor, R33; this file's own in UPDATE-LIVING-D.md).

   S.townContactModel.on is the switch (in S.livingSwitches). Off, nobody off the map is bitten, turns or is broken in on. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

const CON     ={
 on:true,
 dt:5,
 reach:.7,                       // m: contact radius (EST from stature)
 sight:22,                        // m: the street sight radius a hunter finds people within, times the light (LIVING-PLAN §5.1)
 streetArea:2400,                 // m²: a 100 m cell's two crossing streets, 12 m wide (EST)
 walk:1.4,                        // m/s: a rifleman's walk, which the types' speeds are relative to (zombies.js TYPES)
 /* Where bites land (Marr, Beck & Lugo 1979: 61.2 % upper limb; the rest EST). */
 parts:[['arm',.612],['face',.13],['trunk',.17],['leg',.088]],
 /* P(skin breaks) by cover (precinct.md §2.3, EST) — used only until infection.js (A) gives S.biteSkinOdds. */
 skin:{bare:.9,shirt:.7,jacket:.45,leather:.25,aramid:.02,plate:0},
 land:{asleep:.9,night:.85,day:.65},  // the bite lands once it has hold, if nobody pulls it off (EST; the prototype's)
 pull:300,mu:.5,                  // N a helper; friction under its feet (precinct.md §2.3)
 helpers:{household:.9,staff:.9,band:.6,stranger:.3,strangerKnows:.12,max:3},   // band: one of his own band of strangers (O1, request k-o1; EST)
 helperBite:.14,                  // a helper's own chance of a bite on his hands and forearms (EST; the prototype's)
 kill:{two:.12,alone:.015,helped:.005},   // killed in the struggle (EST; the prototype's)
 flee:.7,                         // the bitten and loose get out of the room (EST)
 shotsPerEngagement:6,            // rounds a householder fires before he stops to look (EST)
 /* A hunter in a street notices a house: per second, lit with people awake; dark with people awake; dark and asleep
    (EST: about eight minutes for a lit, awake house, the prototype's; the dark ones by chance passing a door). */
 notice:{litAwake:1/480,darkAwake:1/2400,darkAsleep:1/9600},
 /* Breaking in, seconds (FICTION: they do not work a handle). A locked door; a window (glass, then climbing in). A
    barricade adds its hit points at the type's breaking rate (zombies.js TYPES.breach a bite, every .rate s). Pressing
    a barred opening this long, it goes round to the next. */
 breach:{door:[150,420],window:[60,150]},press:[60,140],circle:30,
 calm:[45,90],                    // the infected's calm time constant (outbreak.js OB.calm, FICTION)
 rise:[35,110],                   // a man they killed gets up (outbreak.js OB.rise)
 arrivalsPerHour:0,               // FICTION: further bitten travellers on the region's links an hour (the first is the seed)
 stats:{reaches:0,exposures:0,turned:0,killed:0,putDown:0,rose:0,breaches:0,falls:0,shots:0,noticed:0}
};
S.townContactModel=CON;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('townContactModel'))L.push('townContactModel');}

const PK=S.townPlaceKinds,ST=S.townStates,R=S.townRoles,SK=S.townSkills,FR=S.townFrameCode;
/* Stage 2, K1 (S.talkModel): what the struggle, the shots and the doors teach the people there (the further lessons; the
   head weighed by what they saw, as on the map: beliefs.js). Off, Stage 1's. */
const talkOn=()=>!!(S.talkModel&&S.talkModel.on);
/* A body hit that did not stop it, at Tier 2: Bayes' rule against a person (beliefs.js's q), by how plainly he saw it
   (the place's range and light), on his row's own count. */
function bodyPiece(town     ,j     ,range     ,light     ,watched     ){
 const F=S.lessonsModel&&S.lessonsModel.further;if(!F)return;
 const c=(range<=F.reach?1:Math.max(.05,1-Math.min(1,(range-F.reach)/F.fade))*(.4+.6*light))*(watched?F.watched:1);
 const a=S.townLessonAB(town,j,'head')[0],L=1+c*(1/F.q-1);
 S.townEvidence(town,j,'head',Math.min(F.pieceCap,a*(L-1)));
 S.townEvidence(town,j,'people',F.people.bodyHit*c);
}
const ZK=S.townInfectedKinds;
const hour=(t     )=>((t%86400)+86400)%86400/3600;
const night=(t     )=>{const h=hour(t);return h>=21||h<6;};
/* The light outdoors: day, dusk, or a lit street at night (EST: streetlights about .3 of what a hunter needs). */
const outdoorLight=(t     )=>{const h=hour(t);return h>=7&&h<19?1:h>=19&&h<21||h>=6&&h<7?.55:.3;};

/* ---- per-town state (pure data, in the town) ---- */
function stateOf(town     ){
 return town.contact||(town.contact={active:{},breach:{},trunk:{},callCtx:{},cellPlaces:null,
  stats:{coPresence:{household:0,stranger:0},exposures:{household:0,stranger:0,helper:0},house:{litAwake:[0,0],darkAwake:[0,0],darkAsleep:[0,0]},
   firstTurn:null,firstTurnWhere:null,exposedBefore:0,falls:[],shots:0,headStops:0}});
}
S.townContactState=stateOf;
function cellPlaces(town     ){
 const C=stateOf(town);if(C.cellPlaces)return C.cellPlaces;
 const plan=town.plan,out     =[];for(let c=0;c<plan.cw*plan.ch;c++)out.push([]);
 for(const d of plan.dwellings)if(d.household>=0)out[plan.buildings[d.building].cell].push(S.townPlace(PK.dwelling,d.id));
 for(const s of plan.sites)out[s.cell].push(S.townPlace(PK.site,s.id));
 return C.cellPlaces=out;
}
S.townCellPlaces=cellPlaces;

/* ---- the one sight function's far form, and speeds ---- */
const typeOf=(town     ,z     )=>S.zombieTypes[ZK[town.reg.persons.infKind[z]]]||S.zombieTypes.walker;
const speedOf=(town     ,z     )=>typeOf(town,z).speed*CON.walk;
/* What kind of infected a person becomes, from his body (LIVING-PLAN §3.4; FICTION mapping): young, fit and light run;
   old or frail walk; big and strong are brutes; a rare screamer. Crawlers come from destroyed legs, bloaters from days. */
function kindFromBody(town     ,pid     ){
 const P=town.reg.persons,a=P.age[pid],f=P.fit[pid],m=P.mass[pid];
 if(S.townRand(town,pid)<.03)return ZK.indexOf('screamer');
 if(a<35&&f>.78&&m<95)return ZK.indexOf('runner');
 if((S.bodySizeModel&&S.bodySizeModel.on&&S.bodyTownLean?S.bodyTownLean(m,P.stature[pid],a,P.sex[pid])>=80:m>105)&&f>.5&&P.sex[pid])return ZK.indexOf('brute');
 return ZK.indexOf('walker');
}
S.townKindFromBody=kindFromBody;

/* ---- activity: places where hunting infected and living meet ---- */
function activate(town     ,key     ,t     ){
 const C=stateOf(town);if(C.active[key]!=null)return;
 C.active[key]=t;S.townAt(town,t+CON.dt*(.2+.8*S.townRandKey(town,'act'+key)),'contact',key,null);
}
S.townActivate=activate;
function placeArea(town     ,key     ){
 const k=S.townPlaceKind(key),id=S.townPlaceId(key);
 if(k===PK.dwelling)return Math.max(25,town.plan.dwellings[id].area||90);
 if(k===PK.site)return Math.max(40,town.plan.sites[id].area||200);
 return CON.streetArea;
}
function placeLit(town     ,key     ,t     ){
 const k=S.townPlaceKind(key),id=S.townPlaceId(key);
 if(k===PK.dwelling){const d=town.plan.dwellings[id];const hh=d.household>=0?town.reg.households[d.household]:null;return hh?hh.lit:0;}
 if(k===PK.site)return 1;
 return outdoorLight(t)>.5?1:0;
}
/* The rate one hunter reaches somebody in a place, per second (LIVING-PLAN §5.1). */
function reachRate(town     ,key     ,z     ,n     ,t     ){
 const v=speedOf(town,z),A=placeArea(town,key),k=S.townPlaceKind(key);
 if(k===PK.cell){const r=Math.max(CON.reach,CON.sight*outdoorLight(t));return Math.min(1,2*r*v*n/A);}
 const gas=2*CON.reach*v*n/A;
 const seen=placeLit(town,key,t)?v/(.5*Math.sqrt(A)):0;
 return Math.max(gas,seen);
}
S.townReachRate=reachRate;

S.townOn('contact',(town     ,ev     ,out     )=>{
 const key=ev.a,C=stateOf(town),P=town.reg.persons,t=ev.t;
 if(!CON.on){delete C.active[key];return;}
 const occ=S.townOcc(town,key).slice();
 const living=[],hunters       =[],dormant       =[];
 for(const j of occ){if(P.tier[j]!==2)continue;if(C.isoUntil&&C.isoUntil[j]>t)continue;if(P.state[j]<=ST.exposed){if(P.trip[j]<0||S.townPlaceKind(key)===PK.cell)living.push(j);}else if(P.state[j]===ST.infected){(P.hunt[j]?hunters:dormant).push(j);}}
 /* A dormant one in a place somebody has come into notices him (EST: within twenty seconds or so). */
 if(living.length)for(const z of dormant)if(S.townRand(town,z)<1-CinderDMath.exp(-.05*CON.dt)){wake(town,z,t,1,-1);hunters.push(z);}
 if(!living.length||!hunters.length){delete C.active[key];return;}
 /* Co-presence, for the test that household exposures outrun strangers' per hour together. */
 for(const v of living){const fam=hunters.some(z=>P.hh[z]>=0&&P.hh[z]===P.hh[v]);C.stats.coPresence[fam?'household':'stranger']+=CON.dt;}
 hunters.sort((a,b)=>a-b);
 for(const z of hunters){
  if(P.state[z]!==ST.infected||S.townPlaceOf(town,z)!==key)continue;
  const alive=S.townOcc(town,key).filter((j     )=>P.state[j]<=ST.exposed&&P.tier[j]===2);if(!alive.length)break;
  const p=1-CinderDMath.exp(-reachRate(town,key,z,alive.length,t)*CON.dt);
  if(S.townRand(town,z)<p)struggle(town,z,key,alive,t,out);
 }
 S.townAt(town,t+CON.dt,'contact',key,null);
});

/* ---- the struggle (LIVING-PLAN §5.2) ---- */
function coverOf(town     ,v     ,key     ,t     ){
 const P=town.reg.persons,k=S.townPlaceKind(key);
 if(k===PK.dwelling&&(P.asleep[v]||hour(t)>=22||hour(t)<7))return'bare';
 if(k===PK.dwelling||k===PK.site)return'shirt';
 return night(t)?'jacket':'shirt';
}
function skinOdds(part     ,cover     ){
 /* infection.js names a long-sleeved shirt a sleeve (the same 0.7); any name it does not know it reads as bare skin. */
 if(S.biteSkinOdds)return S.biteSkinOdds(part,cover==='shirt'?'sleeve':cover);
 return CON.skin[cover]??.7;
}
/* The helpers' pull on the infected z, N. infection.js's S.holdersPull(holders, body) is the one function: it gives the
   pull less what the pulled body's feet hold, so the hold is added back to compare with it below (the same μ). */
function pullOf(town     ,helpers     ,v     ,z     ){
 const P=town.reg.persons;
 if(S.holdersPull){const m=P.mass[z]||80;return S.holdersPull(helpers.map((h     )=>({grip:Math.min(1,.5+P.fit[h]*.7)})),{mass:m})+holdOf(m);}
 let s=0;for(const h of helpers)s+=CON.pull*Math.min(1.3,.5+P.fit[h]*.7);return s;
}
function holdOf(m     ){const IM=S.infectionModel;return(IM&&IM.pull?IM.pull.mu:CON.mu)*m*9.81;}
function struggle(town     ,z     ,key     ,alive     ,t     ,out     ){
 const P=town.reg.persons,C=stateOf(town);CON.stats.reaches++;
 const v=alive[Math.floor(S.townRand(town,z)*alive.length)];
 const k=S.townPlaceKind(key),cell=S.townPlaceCell(town,key);
 const site=k===PK.site?town.plan.sites[S.townPlaceId(key)]:null;
 /* In the street a person who sees it coming and is faster gets away (People 5.5's own speeds); only the one who did
    not see it in time, or cannot outrun it, is caught. */
 if(k===PK.cell&&evades(town,z,v,t)){
  S.townLog(town,t,v,'fled',z,key,1,-1);
  S.townLearn(town,v,{kind:'attack',cell,n:1,frame:Math.max(S.townFrameOf(town,v),FR.crime),conf:1,channel:'eye',from:-1,about:z,alarm:.8},t);
  if(P.trip[v]<0)flee(town,v,key,t,out);
  return;
 }
 const believes=(j     )=>S.townLesson(town,j,'bite')>.5;
 /* The asleep in the room wake to it, mostly; the victim wakes with it on him. */
 if(P.asleep[v]){P.asleep[v]=0;}
 for(const j of alive)if(j!==v&&P.asleep[j]&&S.townRand(town,j)<.8){P.asleep[j]=0;S.townLog(town,t,j,'woke',z,key,1,-1);}
 S.townLightsAt(town,v);
 /* Who helps (Mawson; Fischer et al. 2011). */
 const helpers=[];
 for(const j of alive){
  if(j===v||P.asleep[j]||P.age[j]<12||helpers.length>=CON.helpers.max)continue;
  const fam=P.hh[j]>=0&&P.hh[j]===P.hh[v];
  const staff=site&&(site.kind==='hospital'||site.kind==='care')&&(P.role[j]===R.hospitalStaff||P.role[j]===R.careStaff);
  const band=!fam&&!!(S.townBandmates&&S.townBandmates(town,j,v));
  const h=fam?CON.helpers.household:(staff||(P.skills[j]&SK.police))?CON.helpers.staff:band?CON.helpers.band:believes(j)?CON.helpers.strangerKnows:CON.helpers.stranger;
  if(S.townRand(town,j)<h){helpers.push(j);S.townLog(town,t,j,'helped',v,key,-1,-1);
   /* The first to pull it off was seen to (organized M3; groups.js). */
   if(S.townWitnessed)S.townWitnessed(town,j,'fight',.1,helpers.length===1);}
 }
 /* Where it bites, and through what. */
 let x=S.townRand(town,z),part     ='arm';for(const [pt,w] of CON.parts){x-=w;if(x<=0){part=pt;break;}}
 const cover=coverOf(town,v,key,t);
 const pull=pullOf(town,helpers,v,z),hold=holdOf(P.mass[z]||80);
 const base=P.asleep[v]?CON.land.asleep:night(t)?CON.land.night:CON.land.day;
 const lands=base*(pull>hold?hold/pull:1);
 const fam=P.hh[z]>=0&&P.hh[z]===P.hh[v];
 const sl=S.townLog(town,t,z,'struggle',v,key,helpers.length,-1);
 if(S.townRand(town,z)<lands&&S.townRand(town,v)<skinOdds(part,cover)){
  expose(town,v,z,key,t,CON.parts.findIndex((p     )=>p[0]===part),sl);C.stats.exposures[fam?'household':'stranger']++;
 }
 for(const h of helpers)if(S.townRand(town,h)<CON.helperBite*skinOdds('arm',cover)){expose(town,h,z,key,t,0,sl);C.stats.exposures.helper++;}
 /* Killed: two of them on one person, or nobody pulling it off one on the ground (EST). */
 const hunters=S.townOcc(town,key).filter((j     )=>P.state[j]===ST.infected&&P.hunt[j]&&P.tier[j]===2).length;
 const pk=hunters>1?CON.kill.two:helpers.length?CON.kill.helped:CON.kill.alone;
 if(P.state[v]<=ST.exposed&&S.townRand(town,v)<pk)kill(town,v,z,key,t,sl);
 /* Everybody awake there saw it: a man (or a woman they know) attacking somebody, and what they first make of it
    (normalcy: an assault, a man on drugs; a fit, if it is one of the family). */
 const story=S.townNewStory(town);
 const words=fam?'household':k===PK.dwelling?'breakin':site&&site.kind==='bar'?'bar':'attack';
 for(const j of alive){
  if(P.state[j]>ST.exposed||P.asleep[j])continue;
  const kinOf=P.hh[j]>=0&&P.hh[j]===P.hh[z];
  let f=Math.max(S.townFrameOf(town,j),kinOf?FR.sick:FR.crime),conf=1,nn=hunters;
  /* K1: what he makes of it is his reading (agents M10, know.js): one of them to a man who believes in them (his frame,
     or that the bitten turn or the dead get up), a man attacking people to one who does not; plainer in a lit room at
     arm's length than in a dark street; and the count his eye gives. */
  if(talkOn()&&S.knowRead){const d=k===PK.dwelling?3:k===PK.site?6:15,lt=k===PK.cell?outdoorLight(t):placeLit(town,key,t)?.8:.15;
   const rd=S.knowRead({d,light:lt,attacking:true,frame:S.townFrameOf(town,j),bite:S.townLesson(town,j,'bite'),rise:S.townLesson(town,j,'rise')});
   if(!kinOf&&rd.frame>f)f=rd.frame;conf=rd.conf;nn=S.countEstimate(hunters,S.knowObserver(town,j,1-lt));}
  C.callCtx[j]={kind:j===v||kinOf?(kinOf?'household':words):words,about:z,cell,t};
  S.townLearn(town,j,{story,kind:'attack',cell,n:nn,frame:f,conf,channel:'eye',from:-1,about:z,alarm:.95,cause:sl,kin:P.hh[v]===P.hh[j]&&j!==v?v:-1,kinState:P.state[v]===ST.exposed?3:2},t);
 }
 /* A scream is a sound: the neighbours hear it through their walls, the infected in the street come to it. */
 sound(town,'scream',cell,t,{place:key});
 /* Shots: anybody there with a gun to hand (his own at home; an off-duty officer's) who is not the one it is on. */
 const shooters=alive.filter((j     )=>j!==v&&P.state[j]<=ST.exposed&&!P.asleep[j]&&P.age[j]>=16&&(P.gun[j]>0&&(k===PK.dwelling&&S.townPlaceId(key)===P.home[j]||k!==PK.dwelling)||(P.skills[j]&SK.police)&&k===PK.dwelling&&S.townPlaceId(key)===P.home[j]));
 for(const s of shooters){if(P.state[z]!==ST.infected)break;shoot(town,s,z,key,t,sl);}
 /* The bitten and loose get out; the rest who are not holding somebody get out too. */
 for(const j of alive){
  if(P.state[j]>ST.exposed||j===z)continue;
  const holding=helpers.includes(j);
  if(j===v?S.townRand(town,j)<CON.flee:!holding&&S.townRand(town,j)<.5)flee(town,j,key,t,out);
  S.townScheduleDecision(town,j,'attacked',t,1);
 }
}
S.townStruggle=struggle;
function evades(town     ,z     ,v     ,t     ){
 const P=town.reg.persons;if(P.asleep[v])return false;
 const seen=Math.min(.97,(P.alarm[v]>.2?.75:.4)+.2*outdoorLight(t));
 if(S.townRand(town,v)>=seen)return false;
 const carried=P.age[v]<8;let run=carried?1.4:S.peopleSpeed?S.peopleSpeed({fit:P.fit[v],wind:1},'run'):2.5;
 /* K1: one who believes they cannot run lets it come closer before he goes, and walks: he gives away a share of his
    lead (agents M13 'slow': how close he lets them come; whether he walks or runs). EST up to 30 %. */
 if(talkOn()&&!carried){const sl=S.townLesson(town,v,'slow');if(sl>.5)run*=1-.3*Math.min(1,(sl-.5)*2);}
 const away=run>speedOf(town,z)*1.15;
 /* What it teaches him: outrun by one that runs; one that only walked, he left behind. */
 if(talkOn()){const F=S.lessonsModel&&S.lessonsModel.further;if(F){if(!away&&speedOf(town,z)>2)S.townEvidence(town,v,'slow',F.witness.outrun.slow);else if(away&&speedOf(town,z)<1.6)S.townEvidence(town,v,'slow',F.witness.walked.slow);}}
 return away;
}
function expose(town     ,v     ,z     ,key     ,t     ,part     ,cause     ){
 const P=town.reg.persons;if(P.state[v]!==ST.well)return;
 if(P.tier[v]!==2)return;
 CON.stats.exposures++;
 P.state[v]=ST.exposed;P.expAt[v]=t;P.part[v]=part<0?0:part;P.bitBy[v]=z;
 const T=S.livingParam('turnClock');
 P.turnAt[v]=t+Math.max(60,S.townLognormal(town,v,T.median,T.sigma));
 P.expLog[v]=S.townLog(town,t,v,'exposed',z,key,part,cause);
 const C=stateOf(town);if(!town.firstAttended)C.stats.exposedBefore++;
 S.townAt(town,P.turnAt[v],'inf:turn',v,P.turnAt[v]);
}
S.townExpose=expose;
function kill(town     ,v     ,z     ,key     ,t     ,cause     ){
 const P=town.reg.persons;CON.stats.killed++;
 if(P.trip[v]>=0)S.townTripLeave(town,v);
 const bitten=true;
 P.state[v]=ST.dead;P.deadAt[v]=t;P.asleep[v]=0;
 const li=S.townLog(town,t,v,'died',z,key,-1,cause);
 if(bitten)S.townAt(town,t+CON.rise[0]+S.townRand(town,v)*(CON.rise[1]-CON.rise[0]),'inf:rise',v,li);
}
function putDown(town     ,z     ,by     ,key     ,t     ,cause     ){
 const P=town.reg.persons;CON.stats.putDown++;
 P.state[z]=ST.putDown;P.hunt[z]=0;P.E[z]=0;
 S.townLog(town,t,z,'putDown',by,key,-1,cause);
 if(by>=0&&S.townWitnessed)S.townWitnessed(town,by,'fight',.1,false);
}
S.townPutDown=putDown;
/* One person fires at one of them, by the struggle table (head or trunk, per shot), until it is down, his rounds or
   his nerve run out. Every shot is a sound; a trunk hit that does not stop it teaches him (and those who saw) the head. */
function shoot(town     ,s     ,z     ,key     ,t     ,cause     ){
 const P=town.reg.persons,TB=S.struggleTable;if(!TB||!TB.on||!TB.data)return;
 const C=stateOf(town),hh=S.townHousehold(town,s);
 const police=!!(P.skills[s]&SK.police);
 const weapon=police?'handgun':P.gun[s]===2?'shotgun':P.gun[s]===3?'rifle':'handgun';
 let rounds=police?15:hh?Math.min(hh.rounds||0,CON.shotsPerEngagement):0;
 if(rounds<=0)return;
 const skill=police?.62:(P.skills[s]&SK.exmil)?.62:(P.skills[s]&SK.hunter)?.55:.35;
 const k=S.townPlaceKind(key),range=k===PK.dwelling?3:k===PK.site?6:10;
 const light=k===PK.cell?outdoorLight(t):placeLit(town,key,t)?.8:.15;
 const stress=Math.min(1,P.alarm[s]*(1.1-P.nerve[s]));
 const kind=ZK[P.infKind[z]]||'walker';
 const need=TB.hitsToStop(weapon,kind);
 const cell=S.townPlaceCell(town,key);
 let fired=0;
 while(rounds-->0&&P.state[z]===ST.infected){
  fired++;CON.stats.shots++;C.stats.shots++;
  if(hh&&!police)hh.rounds=Math.max(0,hh.rounds-1);
  const aimHead=S.townRand(town,s)<S.townLesson(town,s,'head');
  const p=TB.shot(weapon,skill,range,light,stress,aimHead);
  const x=S.townRand(town,s);
  if(x<p.head&&TB.headStops(weapon)){C.stats.headStops++;putDown(town,z,s,key,t,cause);
   /* K1: a head hit dropping one, seen by the man who made it and those with him (+0.5, beliefs.js's table): Stage 1 let
      this pass unheard off the map, where a householder fires at three metres. */
   if(talkOn())for(const j of S.townOcc(town,key))if(P.state[j]<=ST.exposed&&!P.asleep[j]&&P.tier[j]===2)S.townEvidence(town,j,'head',S.lessonsModel.evidence.headDrop);
   break;}
  if(x<p.head+p.trunk){
   const n=C.trunk[z]=(C.trunk[z]||0)+1;
   if(n>=need){putDown(town,z,s,key,t,cause);break;}
   /* Hit, and it comes on: what he learns, and whoever saw it. K1: every such round, weighed by how plainly each saw it. */
   if(talkOn()){for(const j of S.townOcc(town,key))if(P.state[j]<=ST.exposed&&!P.asleep[j]&&P.tier[j]===2)bodyPiece(town,j,range,light,j!==s);}
   else if(n>=2)for(const j of S.townOcc(town,key))if(P.state[j]<=ST.exposed&&!P.asleep[j]&&P.tier[j]===2)S.townEvidence(town,j,'head',j===s?1.5:.8);
  }
 }
 if(fired){S.townLog(town,t,s,'shot',z,key,fired,cause);sound(town,weapon==='rifle'?'rifle':weapon==='shotgun'?'shotgun':'pistol',cell,t,{n:fired,place:key});}
}
/* Out of the place he is in: from a room of his own house to the street; from anywhere else, home or to kin. */
function flee(town     ,j     ,key     ,t     ,out     ){
 const P=town.reg.persons;if(P.trip[j]>=0||P.tier[j]!==2||P.state[j]>ST.exposed)return;
 if(P.age[j]<8){/* a small child is carried by whoever of the household is leaving: he goes with the first */return;}
 const home=S.townHomeKey(town,j),hh=S.townHousehold(town,j);
 let to;
 if(key!==home&&home>=0)to=home;
 else if(hh&&hh.nb.length){const o=town.reg.households[hh.nb[Math.floor(S.townRand(town,j)*hh.nb.length)]];to=S.townPlace(PK.dwelling,o.dwelling);}
 else if(hh&&hh.kin.length){const o=town.reg.households[hh.kin[Math.floor(S.townRand(town,j)*hh.kin.length)]];to=S.townPlace(PK.dwelling,o.dwelling);}
 else to=S.townPlace(PK.cell,S.townPlaceCell(town,key));
 /* The household's small children go with him. */
 const kids=S.townOcc(town,key).filter((c     )=>c!==j&&P.hh[c]===P.hh[j]&&P.hh[j]>=0&&P.age[c]<8&&P.state[c]<=ST.exposed&&P.trip[c]<0&&P.tier[c]===2);
 S.townLog(town,t,j,'fled',-1,key,-1,-1);
 if(to===S.townPlace(PK.cell,S.townPlaceCell(town,key))){for(const c of [j,...kids])S.townMove(town,c,to);activate(town,to,t);return;}
 S.townTrip(town,[j,...kids],to,{t,car:false,why:'fled',out,purpose:-1});
}

/* ---- turning and rising ---- */
S.townOn('inf:turn',(town     ,ev     ,out     )=>{
 const v=ev.a,P=town.reg.persons;if(P.state[v]!==ST.exposed||P.turnAt[v]!==ev.b)return;
 if(P.tier[v]!==2)return;   // on the map: infection.js turns the unit, and the row follows it (town-lod.js)
 turnRow(town,v,ev.t,out,P.expLog[v]);
});
function turnRow(town     ,v     ,t     ,out     ,cause     ){
 const P=town.reg.persons,C=stateOf(town);CON.stats.turned++;
 if(P.trip[v]>=0)S.townTripLeave(town,v);
 P.state[v]=ST.infected;P.asleep[v]=0;P.infKind[v]=kindFromBody(town,v);P.hunt[v]=1;P.E[v]=1;
 P.calmAt[v]=t+CON.calm[0]+S.townRand(town,v)*(CON.calm[1]-CON.calm[0]);
 const key=S.townPlaceOf(town,v);
 const li=S.townLog(town,t,v,'turned',-1,key,P.infKind[v],cause);
 if(C.stats.firstTurn==null){C.stats.firstTurn=t;C.stats.firstTurnWhere=S.townPlaceKind(key)===PK.dwelling&&S.townPlaceId(key)===P.home[v]?'home':S.townPlaceKind(key)===PK.cell?'street':S.townPlaceKind(key)===PK.site?town.plan.sites[S.townPlaceId(key)].kind:'other';}
 S.townLightsAt(town,v);
 witnessTurn(town,v,key,t,li,'turn');
 /* O2 (request k-o4): one his household isolated in a room of his own, barred from outside (groups.js), turns behind its
    door. They hear it; the struggle waits for the door to give: an inner door at a quarter of a locked front door's
    time, and the bar's 250 hit points at his rate (EST, as breachTime). Off, or not isolated: as before, no die drawn. */
 let hold=0;
 if(S.holdoutFullModel&&S.holdoutFullModel.on===true&&S.townIsolated&&S.townIsolated(town,v)){
  const T=typeOf(town,v),B=CON.breach.door;
  hold=.25*(B[0]+S.townRandKey(town,'iso'+v)*(B[1]-B[0]))+250/Math.max(.5,T.breach/Math.max(.2,T.rate));
  (C.isoUntil||(C.isoUntil={}))[v]=t+hold;S.townAt(town,t+hold,'inf:doorGives',v,key);
 }
 if(!hold)activate(town,key,t);
 stepSoon(town,v,t+hold+1+S.townRand(town,v)*3);
 /* On the map's window, the row is the battle's now (town-lod.js makes it a unit). */
 if(out&&town.windowLive&&S.townKeyInWindow&&S.townKeyInWindow(town,key))out.push({kind:'person:turned',pid:v,key});
}
S.townTurnRow=turnRow;
/* The isolated room's door gives (k-o4, above): he is among them now. */
S.townOn('inf:doorGives',(town     ,ev     )=>{const C=stateOf(town),P=town.reg.persons;if(C.isoUntil)delete C.isoUntil[ev.a];if(P.state[ev.a]===ST.infected&&S.townPlaceOf(town,ev.a)===ev.b)activate(town,ev.b,ev.t);});
function witnessTurn(town     ,v     ,key     ,t     ,li     ,kind     ){
 const P=town.reg.persons,cell=S.townPlaceCell(town,key),story=S.townNewStory(town);
 for(const j of S.townOcc(town,key)){
  if(j===v||P.state[j]>ST.exposed||P.tier[j]!==2)continue;
  if(P.asleep[j]&&S.townRand(town,j)<.7)P.asleep[j]=0;
  if(P.asleep[j])continue;
  /* That he was bitten they know if he is family (they saw the wound, or he told them), or if he told them. */
  const knew=P.hh[j]>=0&&P.hh[j]===P.hh[v]||P.conceal[v]===2;
  S.townLearn(town,j,{story,kind,cell,n:1,frame:kind==='rise'?FR.dead:FR.sick,conf:1,channel:'eye',from:-1,about:v,alarm:1,bitten:knew,cause:li,kin:P.hh[j]===P.hh[v]?v:-1,kinState:4},t);
  stateOf(town).callCtx[j]={kind:P.hh[j]===P.hh[v]?'household':'attack',about:v,cell,t};
 }
}
S.townOn('inf:rise',(town     ,ev     ,out     )=>{
 const v=ev.a,P=town.reg.persons;if(P.state[v]!==ST.dead||P.tier[v]!==2)return;
 CON.stats.rose++;
 P.state[v]=ST.infected;P.infKind[v]=kindFromBody(town,v);P.hunt[v]=1;P.E[v]=1;
 P.calmAt[v]=ev.t+CON.calm[0]+S.townRand(town,v)*(CON.calm[1]-CON.calm[0]);
 const key=S.townPlaceOf(town,v);
 const li=S.townLog(town,ev.t,v,'rose',-1,key,P.infKind[v],ev.b);
 witnessTurn(town,v,key,ev.t,li,'rise');
 activate(town,key,ev.t);stepSoon(town,v,ev.t+2);
 if(out&&town.windowLive&&S.townKeyInWindow&&S.townKeyInWindow(town,key))out.push({kind:'person:turned',pid:v,key});
});

/* ---- the infected rows between places ---- */
function stepSoon(town     ,z     ,t     ){const C=stateOf(town);if(C.stepAt&&C.stepAt[z]!=null&&C.stepAt[z]<=t)return;(C.stepAt||(C.stepAt={}))[z]=t;S.townAt(town,t,'inf:step',z,t);}
S.townInfectedStepSoon=stepSoon;
function wake(town     ,z     ,t     ,E     ,cell     ){
 const P=town.reg.persons;
 const was=P.hunt[z];P.hunt[z]=1;P.E[z]=Math.max(P.E[z],E);
 if(cell!=null&&cell>=0)P.tgt[z]=cell;
 P.calmAt[z]=t+CON.calm[0]+S.townRand(town,z)*(CON.calm[1]-CON.calm[0]);
 if(!was)stepSoon(town,z,t+1+S.townRand(town,z)*4);
}
S.townWakeInfected=wake;
S.townOn('inf:step',(town     ,ev     ,out     )=>{
 const z=ev.a,P=town.reg.persons,C=stateOf(town),t=ev.t;
 if(C.stepAt&&C.stepAt[z]!==ev.b)return;
 if(C.stepAt)delete C.stepAt[z];
 if(!CON.on||P.state[z]!==ST.infected||P.tier[z]!==2)return;
 if(S.townInfectedMover&&S.townInfectedMover(town,z,t,out))return;
 const key=S.townPlaceOf(town,z),k=S.townPlaceKind(key),cell=S.townPlaceCell(town,key);
 /* Calming: with nothing to go for, it settles where it is (FICTION time constant). */
 const occ=S.townOcc(town,key);
 const living=occ.some((j     )=>P.state[j]<=ST.exposed&&P.tier[j]===2);
 if(living){activate(town,key,t);stepSoon(town,z,t+10);return;}
 if(t>P.calmAt[z]&&P.tgt[z]<0&&!C.breach[z]){P.hunt[z]=0;P.E[z]=0;S.townLog(town,t,z,'calm',-1,key,-1,-1);S.townAt(town,t+60,'inf:idle',z,null);return;}
 if(C.breach[z]){return;}   // at a door: 'inf:breach' carries on
 if(k===PK.dwelling||k===PK.site){
  /* Nobody here: out to the street. Out of a house of the battle's window, it comes out of its door on the map (its own
     act: LIVING-PLAN §2.2; town-lod.js). */
  if(town.windowLive&&S.townKeyInWindow&&S.townKeyInWindow(town,key)){out.push({kind:'infected:out',pid:z,key});return;}
  S.townMove(town,z,S.townPlace(PK.cell,cell));stepSoon(town,z,t+20);return;
 }
 if(k!==PK.cell){stepSoon(town,z,t+10);return;}
 /* In the street: a house it notices, the place it heard, or a wander. */
 const noticed=noticeHouse(town,z,cell,t,15);
 if(noticed!=null){startBreach(town,z,noticed,t,out);return;}
 const v=speedOf(town,z);
 let to=cell;
 if(P.tgt[z]>=0&&P.tgt[z]!==cell){const path=S.townCellPath(town.plan,cell,P.tgt[z],S.townRand(town,z)<.5);to=path[0];if(path.length===1)P.tgt[z]=-1;}
 else{P.tgt[z]=-1;const G=town.plan.cw,x=cell%G+Math.round((S.townRand(town,z)-.5)*2),y=Math.floor(cell/G)+Math.round((S.townRand(town,z)-.5)*2);if(x>=0&&y>=0&&x<G&&y<town.plan.ch)to=y*G+x;}
 if(to!==cell){
  /* Into the battle's window: it becomes a unit at the edge (horde-county.js's countyEnter when it is loaded). */
  if(town.windowLive&&S.townCellInWindow&&S.townCellInWindow(town,to)){out.push({kind:'infected:enter',pid:z,cell:to,from:cell});return;}
  S.townMove(town,z,S.townPlace(PK.cell,to));
  if(S.townOcc(town,S.townPlace(PK.cell,to)).some((j     )=>P.state[j]<=ST.exposed&&P.tier[j]===2))activate(town,S.townPlace(PK.cell,to),t);
 }
 stepSoon(town,z,t+(to!==cell?100/v:15));
});
/* Does a hunter in a street cell notice a house there with people in it (per its step's seconds)? */
function noticeHouse(town     ,z     ,cell     ,t     ,dt     ){
 const P=town.reg.persons,C=stateOf(town);
 let best=null;
 for(const key of cellPlaces(town)[cell]){
  if(S.townPlaceKind(key)!==PK.dwelling)continue;
  const d=town.plan.dwellings[S.townPlaceId(key)];if(d.household<0)continue;
  const hh=town.reg.households[d.household];
  const occ=S.townOcc(town,key);let home=0,awake=0;for(const j of occ)if(P.state[j]<=ST.exposed){home++;if(!P.asleep[j])awake++;}
  if(!home)continue;
  const st=hh.lit&&awake?'litAwake':awake?'darkAwake':'darkAsleep';
  C.stats.house[st][0]+=dt;
  const rate=CON.notice[st]*(night(t)||st==='litAwake'?1:1.5);
  if(S.townRand(town,z)<1-CinderDMath.exp(-rate*dt)){C.stats.house[st][1]++;CON.stats.noticed++;S.townLog(town,t,z,'noticed',-1,key,['litAwake','darkAwake','darkAsleep'].indexOf(st),-1);if(best==null)best=key;}
 }
 return best;
}
S.townHouseStats=(town     )=>stateOf(town).stats.house;
/* A dormant one standing in a street still sees into lit windows where people are moving about (the prototype's rule;
   the slow lane: once a minute). */
S.townOn('inf:idle',(town     ,ev     ,out     )=>{
 const z=ev.a,P=town.reg.persons;if(!CON.on||P.state[z]!==ST.infected||P.tier[z]!==2||P.hunt[z])return;
 const key=S.townPlaceOf(town,z);
 if(S.townPlaceKind(key)===PK.cell){const h=noticeHouse(town,z,S.townPlaceId(key),ev.t,60);if(h!=null){wake(town,z,ev.t,.7,-1);startBreach(town,z,h,ev.t,out);return;}}
 S.townAt(town,ev.t+60,'inf:idle',z,null);
});

/* ---- breaking in ---- */
/* A house's openings: front door, back door, a ground-floor window or two (a flat: its door). groups.js bars them. */
function openings(town     ,hh     ){
 if(hh.openings)return hh.openings;
 const d=town.plan.dwellings[hh.dwelling],b=town.plan.buildings[d.building];
 const o=[{kind:0,hp:0,braced:0,locked:1}];
 if(b.kind==='house'){o.push({kind:1,hp:0,braced:0,locked:1});o.push({kind:3,hp:0,braced:0,locked:1});}
 return hh.openings=o;
}
S.townOpenings=openings;
function breachTime(town     ,z     ,o     ){
 const T=typeOf(town,z),B=o.kind===3?CON.breach.window:CON.breach.door;
 const base=B[0]+S.townRand(town,z)*(B[1]-B[0]);
 const rate=T.breach/Math.max(.2,T.rate);       // hit points a second it takes off a barricade
 return base*(o.locked?1:.25)+(o.hp*(o.braced?2:1))/Math.max(.5,rate);
}
function startBreach(town     ,z     ,key     ,t     ,out     ){
 const P=town.reg.persons,C=stateOf(town),d=town.plan.dwellings[S.townPlaceId(key)],hh=town.reg.households[d.household];
 const O=openings(town,hh);
 const B=C.breach[z]={key,opening:0,since:t,until:0,tries:0};
 tryOpening(town,z,B,O,t);
 /* They hear it: glass, the door. Asleep, most wake; awake, they know someone is breaking in. */
 const cell=S.townPlaceCell(town,key),story=S.townNewStory(town);
 for(const j of S.townOcc(town,key)){
  if(P.state[j]>ST.exposed||P.tier[j]!==2)continue;
  if(P.asleep[j]&&S.townRand(town,j)<.75){P.asleep[j]=0;S.townLog(town,t,j,'woke',z,key,2,-1);}
  if(P.asleep[j])continue;
  C.callCtx[j]={kind:'breakin',about:-1,cell,t};
  S.townLearn(town,j,{story,kind:'breakin',cell,n:1,frame:Math.max(S.townFrameOf(town,j),FR.crime),conf:1,channel:'ear',from:-1,alarm:.8},t);
  /* K1: they kept dark and quiet, and it found them anyway (still -1). */
  if(talkOn()&&!hh.lit&&S.lessonsModel.further)S.townEvidence(town,j,'still',S.lessonsModel.further.witness.stillFound.still);
 }
 S.townRefreshLights(town,hh.id);
 sound(town,'banging',cell,t,{place:key});
}
S.townStartBreach=startBreach;
function tryOpening(town     ,z     ,B     ,O     ,t     ){
 const o=O[B.opening%O.length];
 B.until=t+breachTime(town,z,o);
 /* At a barred opening it presses a while, then goes round to the next (EST). */
 const press=o.hp>0?CON.press[0]+S.townRand(town,z)*(CON.press[1]-CON.press[0]):Infinity;
 B.at=o.kind;
 if(B.until>t+press&&O.length>1){S.townAt(town,t+press,'inf:circle',z,B.since);}
 S.townAt(town,B.until,'inf:breach',z,B.since);
}
S.townOn('inf:circle',(town     ,ev     )=>{
 const z=ev.a,C=stateOf(town),B=C.breach[z],P=town.reg.persons;if(!B||B.since!==ev.b||P.state[z]!==ST.infected)return;
 const d=town.plan.dwellings[S.townPlaceId(B.key)],hh=town.reg.households[d.household],O=openings(town,hh);
 /* K1: the barred opening it pressed held, and it went round (doors +1, a household's first two times). */
 if(talkOn()&&O[B.opening%O.length].hp>0&&(hh._doorHeld=(hh._doorHeld|0)+1)<=2&&S.lessonsModel.further)
  for(const j of S.townOcc(town,B.key))if(P.state[j]<=ST.exposed&&!P.asleep[j]&&P.tier[j]===2)S.townEvidence(town,j,'doors',S.lessonsModel.further.witness.doorHeld.doors);
 B.opening++;B.tries++;B.since=ev.t;
 /* Round the house to the next opening. */
 B.until=ev.t+CON.circle;
 const o=O[B.opening%O.length];
 const next=ev.t+CON.circle+breachTime(town,z,o);
 B.until=next;B.at=o.kind;
 const press=o.hp>0?CON.press[0]+S.townRand(town,z)*(CON.press[1]-CON.press[0]):Infinity;
 if(next>ev.t+CON.circle+press&&O.length>1&&B.tries<O.length*3)S.townAt(town,ev.t+CON.circle+press,'inf:circle',z,B.since);
 S.townAt(town,next,'inf:breach',z,B.since);
});
S.townOn('inf:breach',(town     ,ev     ,out     )=>{
 const z=ev.a,C=stateOf(town),B=C.breach[z],P=town.reg.persons;
 if(!B||B.since!==ev.b)return;
 delete C.breach[z];
 if(P.state[z]!==ST.infected||P.tier[z]!==2)return;
 const d=town.plan.dwellings[S.townPlaceId(B.key)],hh=town.reg.households[d.household],O=openings(town,hh),o=O[B.opening%O.length];
 CON.stats.breaches++;
 /* Why it fell: the opening, whether it was barred, and the barring's own record (groups.js). */
 const why=o.hp>0?(o.barLog??-1):(hh.forgot&&hh.forgot.includes(o.kind)?hh.forgotLog??-1:-1);
 const li=S.townLog(town,ev.t,z,'breach',-1,B.key,o.kind,why,o.hp>0?'barricade broken':hh.barred?'not barred':'no barricade');
 o.hp=0;o.locked=0;
 S.townMove(town,z,B.key);
 const inside=S.townOcc(town,B.key).filter((j     )=>P.state[j]<=ST.exposed&&P.tier[j]===2);
 /* K1: the door gave (doors -1.5 for those awake inside). */
 if(talkOn()&&S.lessonsModel.further)for(const j of inside)if(!P.asleep[j])S.townEvidence(town,j,'doors',S.lessonsModel.further.witness.breach.doors);
 if(inside.length){
  CON.stats.falls++;
  const lead=hh.group>=0&&town.reg.groups[hh.group]?town.reg.groups[hh.group].leader:inside[0];
  const fl=S.townLog(town,ev.t,lead>=0?lead:inside[0],'fell',z,B.key,o.kind,li);
  C.stats.falls.push({t:ev.t,hh:hh.id,opening:o.kind,barred:!!hh.barred,log:fl,breach:li});
  if(S.townHouseFell)S.townHouseFell(town,hh,ev.t,fl,out);
 }
 activate(town,B.key,ev.t);stepSoon(town,z,ev.t+10);
});

/* ---- walking into a street with something in it (town-day.js calls this) ---- */
S.townEnteredCell=function(town     ,pids     ,cell     ,t     ){
 const P=town.reg.persons,key=S.townPlace(PK.cell,cell);
 let inf=0;
 for(const j of S.townOcc(town,key))if(P.state[j]===ST.infected&&P.tier[j]===2){
  inf++;
  /* A dormant one sees people walking past by the light (the one sight function's far form: base reach × light). */
  if(!P.hunt[j]){const sight=typeOf(town,j).sense*outdoorLight(t),p=Math.min(1,sight/50);if(S.townRand(town,j)<p)wake(town,j,t,.8,cell);}
 }
 if(inf)activate(town,key,t);
};
/* Looking (choose.js LOOK): what is there he now knows with his own eyes. */
S.townLookAround=function(town     ,pid     ,cell     ,t     ){
 const P=town.reg.persons,key=S.townPlace(PK.cell,cell);let n=0;
 for(const j of S.townOcc(town,key))if(P.state[j]===ST.infected)n++;
 for(const k of cellPlaces(town)[cell])for(const j of S.townOcc(town,k))if(P.state[j]===ST.infected&&P.hunt[j])n++;
 if(n)S.townLearn(town,pid,{kind:'seen',cell,n,frame:Math.max(S.townFrameOf(town,pid),FR.sick),conf:1,channel:'eye',from:-1,alarm:.85},t);
 else S.townLearn(town,pid,{kind:'seen',cell,n:0,frame:-1,conf:.8,channel:'eye',from:-1,alarm:P.alarm[pid]*.7},t);
};

/* ---- sound at Tier 2: the one level function (LIVING-PLAN §3.3), with B from the plan ---- */
const SOURCE     ={rifle:144,pistol:139,shotgun:141,mg:147,suppressed:120,grenade:165,blast:165,siren:128,engine:97,shout:90,scream:95,
 glass:100,banging:95,dragging:82,groan:75,carAlarm:115};
S.townSourceLevels=SOURCE;
const bgOf=(t     )=>{const h=hour(t);return h>=7&&h<21?55:40;};
function level(L1     ,r     ,B     ){
 if(S.prototype.receivedLevel&&S.prototype.receivedLevel!==levelFallback)try{return S.prototype.receivedLevel(L1,r,B);}catch(e){}
 return levelFallback(L1,r,B);
}
function levelFallback(L1     ,r     ,B     ){r=Math.max(1,r);return L1-20*CinderDMath.log10(r)-.005*r-Math.min(10,.1*B*r)-3;}
S.townLevel=level;
/* How far a level carries above a floor (metres), by halving. */
function reachOf(L1     ,B     ,floor     ){let lo=1,hi=6000;if(level(L1,lo,B)<floor)return 0;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(level(L1,m,B)>=floor)lo=m;else hi=m;}return lo;}
function sound(town     ,kind     ,cell     ,t     ,opts     ){
 if(!CON.on||cell<0)return;
 const L1=(SOURCE[kind]??90)+(opts&&opts.n>1?10*CinderDMath.log10(opts.n):0);
 S.townSound(town,L1,cell,t,{kind,...(opts||{})});
}
S.townSoundKind=sound;
/* A level L1 (dB at 1 m) at a cell's middle, at town time t: the infected rows in reach wake and turn to it; households
   hear it through their walls; people in the street hear it. */
/* A level L1 (dB at 1 m) at a cell's middle, at town time t: the infected rows in reach wake and turn to it; households
   hear it through their walls; people in the street hear it. It travels at the speed of sound, ring by ring of cells
   (100 m in 0.29 s), so a shot a kilometre off arrives three seconds later, and the town's hearing of one loud noise is
   spread over the seconds it really takes. A faint sound is not always noticed: just above the background a person
   awake indoors registers it seldom, thirty decibels above it always (EST). */
S.townSound=function(town     ,L1     ,cell     ,t     ,opts     ){
 const plan=town.plan,bg=bgOf(t),margin=S.livingParam('wakeMargin'),Bs=plan.cells.B[cell];
 const rc=Math.ceil(reachOf(L1,Bs,bg+margin)/100),rh=Math.ceil(reachOf(L1,Bs,bg+10)/100);
 const R=Math.max(rc,Math.min(rh,20));
 const data     ={L1,cell,kind:opts&&opts.kind||'noise',home:opts&&opts.place!=null?opts.place:-1,story:S.townNewStory(town),t0:t,R};
 /* K2 (S.tier1Model): a sound of the battle is heard by the window's households at their own facades (town-lod.js). */
 if(opts&&opts.battle)data.battle=true;
 for(let k=0;k<=R;k++)S.townAt(town,t+k*100/343,'sound:ring',k,data);
};
S.townOn('sound:ring',(town     ,ev     )=>{
 const k=ev.a,D=ev.b,t=D.t0;
 const P=town.reg.persons,plan=town.plan,G=plan.cw,bg=bgOf(t),margin=S.livingParam('wakeMargin');
 const cell=D.cell,L1=D.L1,Bs=plan.cells.B[cell],cx=cell%G,cy=Math.floor(cell/G),src=S.townCellXY(plan,cell);
 const kind=D.kind,home=D.home,story=D.story,shell=S.livingParam('shellLoss');
 /* The battle's level function names its reports (sound-level.js): a machine gun and a suppressed rifle are shots too. */
 const shots=kind==='pistol'||kind==='rifle'||kind==='shotgun'||kind==='mg'||kind==='suppressed';
 const frame=kind==='scream'||kind==='banging'||kind==='glass'||shots?FR.crime:-1;
 for(let dy=-k;dy<=k;dy++)for(let dx=-k;dx<=k;dx++){
  if(Math.max(Math.abs(dx),Math.abs(dy))!==k)continue;
  const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=G||y>=plan.ch)continue;
  const c=y*G+x,p=S.townCellXY(plan,c),d=Math.max(5,Math.hypot(p.x-src.x,p.y-src.y)),B=(Bs+plan.cells.B[c])/2;
  const L=level(L1,d,B),now=ev.t;
  /* The infected rows in the street. */
  if(L>=bg+margin){
   for(const j of S.townOcc(town,S.townPlace(PK.cell,c)))if(P.state[j]===ST.infected&&P.tier[j]===2){
    const err=Math.round((S.townRand(town,j)-.5)*2*d*.1/100);
    const tc=Math.max(0,Math.min(G-1,cx+err))+Math.max(0,Math.min(plan.ch-1,cy+err))*G;
    wake(town,j,now,Math.min(1,(L-bg-margin)/20+.3),tc);
   }
  }
  if(L-shell.windowsOpen>=bg+10||L>=bg+margin-10)for(const key of cellPlaces(town)[c]){
   const pk=S.townPlaceKind(key),id=S.townPlaceId(key);
   if(D.battle&&pk===PK.dwelling&&windowSeat(town,id))continue;
   const occ=S.townOcc(town,key);if(!occ.length)continue;
   const open=pk===PK.dwelling&&id%5<2&&hour(now)>=19&&hour(now)<23;
   const Lin=key===home?L1-20:L-(open?shell.windowsOpen:shell.closedBrick);
   if(Lin<bg+margin-10&&Lin<bg+10)continue;
   for(const j of occ){
    if(P.state[j]===ST.infected&&P.tier[j]===2&&Lin>=bg+margin-10&&key!==home){wake(town,j,now,.5,cell);continue;}
    if(P.state[j]>ST.exposed||P.tier[j]!==2||key===home)continue;
    if(Lin<bg+10)continue;
    if(P.asleep[j]){if(Lin-bg>=30&&S.townRand(town,j)<.6){P.asleep[j]=0;S.townLog(town,now,j,'woke',-1,key,3,-1);S.townLightsAt(town,j);}else continue;}
    else if(S.townRand(town,j)>=Math.min(1,(Lin-bg-10)/20))continue;
    S.townLearn(town,j,{story,kind,cell,n:1,frame,conf:.5,channel:'ear',from:-1,alarm:Math.min(.8,.25+(Lin-bg-10)/40)},now);
    if(shots)stateOf(town).callCtx[j]=stateOf(town).callCtx[j]||{kind:'shots',about:-1,cell,t:now};
   }
  }
  /* People walking in the street hear it with no wall between. */
  if(L>=bg+10)for(const j of S.townOcc(town,S.townPlace(PK.cell,c)))if(P.state[j]<=ST.exposed&&P.tier[j]===2&&S.townRand(town,j)<Math.min(1,(L-bg-10)/20))
   S.townLearn(town,j,{story,kind,cell,n:1,frame:kind==='scream'?FR.crime:-1,conf:.5,channel:'ear',from:-1,alarm:Math.min(.8,.25+(L-bg-10)/40)},now);
 }
});

const windowSeat=(town     ,d     )=>{const W=town.plan.window;return!!(town.windowLive&&W&&W.bind&&W.bind.dwellings[d]);};
/* K2 (S.tier1Model) — A HOUSEHOLD OF THE WINDOW HEARS THE BATTLE AT ITS OWN FACADE. f: {d (dwelling), L (dB at the facade,
   outdoors), inside (the sound was in their building), kind, x, y (battle metres), saw (what a look out of each face of
   the building showed: {n, x, y, d, light, att}) or none}. The same people, the same rules as the ring's (asleep, woken by
   thirty decibels over the background six times in ten; awake, noticed by how far it stands above it), at the level
   their own walls let in; one who noticed it looked out, and what he saw is his own eyes' claim (K1's reading and count). */
S.townFacadeHeard=function(town     ,f     ,t     ){
 if(!CON.on)return;
 const P=town.reg.persons,key=S.townPlace(PK.dwelling,f.d),occ=S.townOcc(town,key);if(!occ.length)return;
 const bg=bgOf(t),shell=S.livingParam('shellLoss'),open=f.d%5<2&&hour(t)>=19&&hour(t)<23;
 const Lin=f.inside?f.L:f.L-(open?shell.windowsOpen:shell.closedBrick);
 if(Lin<bg+10)return;
 const shots=f.kind==='pistol'||f.kind==='rifle'||f.kind==='shotgun'||f.kind==='mg'||f.kind==='suppressed'||f.kind==='shot';
 const frame=f.kind==='scream'||f.kind==='banging'||f.kind==='glass'||shots?FR.crime:-1;
 const toT=(x     ,y     )=>S.townCellAt(town.plan,x+town.plan.window.x,y+town.plan.window.y);
 const cell=toT(f.x,f.y),story=S.townNewStory(town),seen=f.saw?S.townNewStory(town):-1;
 for(const j of occ.slice()){
  if(P.state[j]>ST.exposed||P.tier[j]!==2)continue;
  if(P.asleep[j]){if(Lin-bg>=30&&S.townRand(town,j)<.6){P.asleep[j]=0;S.townLog(town,t,j,'woke',-1,key,3,-1);S.townLightsAt(town,j);}else continue;}
  else if(S.townRand(town,j)>=Math.min(1,(Lin-bg-10)/20))continue;
  S.townLearn(town,j,{story,kind:f.kind,cell,n:1,frame,conf:.5,channel:'ear',from:-1,alarm:Math.min(.8,.25+(Lin-bg-10)/40)},t);
  if(shots)stateOf(town).callCtx[j]=stateOf(town).callCtx[j]||{kind:'shots',about:-1,cell,t};
  if(f.saw&&f.saw.n>0){
   const w=f.saw;let fr=FR.sick,conf=1,n=w.n;
   if(talkOn()&&S.knowRead){const v=S.townView(town,j,t);const rd=S.knowRead({d:w.d,light:w.light,attacking:!!w.att,groan:w.d<12,frame:v.frame,bite:v.bite,rise:v.rise});fr=rd.frame>=0?rd.frame:frame;conf=rd.conf;
    n=S.countEstimate(w.n,S.knowObserver(town,j,1-w.light));}
   S.townLearn(town,j,{story:seen,kind:'infected',cell:toT(w.x,w.y),n,frame:fr,conf,channel:'eye',from:-1,alarm:Math.min(.95,.55+.1*Math.min(4,w.n))},t);
  }
 }
};
/* K2: a walker (Tier 1) hears as a man in the street does: no wall between. h: {pid, L, kind, x, y}. */
S.townWalkerHeard=function(town     ,h     ,t     ){
 const P=town.reg.persons,j=h.pid;if(!CON.on||P.tier[j]!==1||P.state[j]>ST.exposed)return;
 const bg=bgOf(t);if(h.L<bg+10||S.townRand(town,j)>=Math.min(1,(h.L-bg-10)/20))return;
 const cell=S.townCellAt(town.plan,h.x+town.plan.window.x,h.y+town.plan.window.y);
 S.townLearn(town,j,{kind:h.kind,cell,n:1,frame:h.kind==='scream'?FR.crime:-1,conf:.5,channel:'ear',from:-1,alarm:Math.min(.8,.25+(h.L-bg-10)/40)},t);
};

/* ---- the first case (Tier 3), and the rest of the knob ---- */
/* opts: {kind:'traveller', gun: true|false to set the household's guns (a test's counterfactual)}. Returns his id. */
S.townSeedOutbreak=function(town     ,opts     ){
 opts=opts||{};
 const P=town.reg.persons,plan=town.plan,t=town.clock.t,bus=plan.sites.find((s     )=>s.kind==='bus');
 if(!CON.on||!bus)return-1;
 const adults=[];
 for(let i=0;i<town.reg.count;i++)if(P.role[i]===R.worker&&P.hh[i]>=0&&town.reg.households[P.hh[i]].members.length>=(opts.minHousehold||3)&&P.age[i]<60)adults.push(i);
 if(!adults.length)return-1;
 const p0=adults[Math.floor(S.townRandKey(town,'seed')*adults.length)];
 const hh=town.reg.households[P.hh[p0]];
 if(opts.gun===true&&!hh.guns){hh.guns=1;hh.rounds=Math.max(hh.rounds,50);const a=hh.members.find((i     )=>P.age[i]>=18&&i!==p0);if(a!=null)P.gun[a]=2;}
 if(opts.gun===false){hh.guns=0;hh.rounds=0;for(const m of hh.members)P.gun[m]=0;}
 if(P.trip[p0]>=0)S.townTripLeave(town,p0);
 S.townMove(town,p0,S.townPlace(PK.site,bus.id));P.asleep[p0]=0;P.plan[p0]=0;
 const li=S.townLog(town,t,p0,'arrival',-1,S.townPlace(PK.site,bus.id),0,-1,'the 20:00 bus');
 P.state[p0]=ST.exposed;P.expAt[p0]=t;P.part[p0]=0;P.bitBy[p0]=-1;
 const T=S.livingParam('turnClock');
 P.turnAt[p0]=t+(opts.turnIn!=null?opts.turnIn:Math.max(60,S.townLognormal(town,p0,T.median,T.sigma)));
 P.expLog[p0]=S.townLog(town,t,p0,'exposed',-1,S.townPlace(PK.site,bus.id),0,li);
 S.townAt(town,P.turnAt[p0],'inf:turn',p0,P.turnAt[p0]);
 /* He says little: nobody knows yet what a bite is. Home on foot after a couple of minutes. */
 S.townAt(town,t+120,'day:home',p0,null);
 town.seedPerson=p0;
 if(CON.arrivalsPerHour>0)S.townAt(town,t+3600/CON.arrivalsPerHour*(.5+S.townRandKey(town,'arr')),'tier3:arrival',0,null);
 /* FIRST NIGHT's further index cases: the evening's arrivals (below), when the night asks for them. */
 if(opts.arrivals&&ARR.on)S.townSeedArrivals(town,p0,t);
 /* Stage 2, K3: and they keep coming through the night, at the region's rate (below). */
 if(ARR3.on)S.townArrivalsKeepComing(town,t);
 return p0;
};
S.townOn('tier3:arrival',(town     ,ev     )=>{
 if(!(CON.arrivalsPerHour>0))return;
 const P=town.reg.persons,bus=town.plan.sites.find((s     )=>s.kind==='bus');
 for(let tries=0;tries<200;tries++){
  const i=Math.floor(S.townRandKey(town,'arr')*town.reg.count);
  if(P.state[i]!==ST.well||P.tier[i]!==2||P.age[i]<18||P.home[i]<0||P.trip[i]>=0)continue;
  S.townMove(town,i,S.townPlace(PK.site,bus.id));P.asleep[i]=0;
  const li=S.townLog(town,ev.t,i,'arrival',-1,S.townPlace(PK.site,bus.id),1,-1);
  P.state[i]=ST.exposed;P.expAt[i]=ev.t;const T=S.livingParam('turnClock');P.turnAt[i]=ev.t+Math.max(60,S.townLognormal(town,i,T.median,T.sigma));
  P.expLog[i]=S.townLog(town,ev.t,i,'exposed',-1,S.townPlace(PK.site,bus.id),0,li);S.townAt(town,P.turnAt[i],'inf:turn',i,P.turnAt[i]);
  S.townAt(town,ev.t+120,'day:home',i,null);break;
 }
 S.townAt(town,ev.t+3600/CON.arrivalsPerHour*(.5+S.townRandKey(town,'arr')),'tier3:arrival',0,null);
});

/* ---- FIRST NIGHT's index cases: the evening's arrivals (Living 1b) ----
   One traveller off the 20:00 bus, found early, is an outbreak that fizzles, and FIRST NIGHT did on every night measured
   (UPDATE-LIVING-1.md §6): the first case was put down, or stayed the only one. The plan's arrival points (LIVING-PLAN
   §3.5; living-population.md §10.1) are brought forward into the first night: what came in on the town's links that
   evening, each a person of the register with his own bite and his own clock, at the place a traveller on that link
   really arrives. Nothing after the arrival is decided for him.
   - THE BUS: the traveller, and one or two more passengers bitten aboard in the same scuffle in the last minutes before
     it came in ("three bitten passengers off the evening bus, several unrelated households"). Each walks home from the
     station when his own evening says (town-day.js's passengers).
   - THE HIGHWAY: a resident who works out of town, bitten at a roadside on the way home, drives in where the arterial
     leaves the town, a quarter of an hour to an hour after eight, and home.
   - THE WARD: a patient brought in by ambulance after a fight in the next town, bitten, into the hospital's beds. A town
     too small for a hospital (under 12,000, town-plan.js) sends its own to the next town's: one of its care home's
     residents comes back from there by ambulance, bitten on its ward.
   The bite was some minutes before the arrival. The clock is the turn clock (S.livingParams.turnClock) from the bite,
   drawn for a person who has not turned by the time he arrives: a draw from the clock conditioned on outlasting the
   journey (drawn again until it does), since one who turned on the way never came into the county (Tier 3's).
   How many, where and when are FICTION, a STARTING CONDITION in the band of precinct.md §3.1 (three to six index cases):
   four or five, at three places. Whether the night then grows by contact, or is stopped where it starts by good police
   work, is the town's and the shift's. No further arrivals come on (CON.arrivalsPerHour stays the knob for that), so a
   night can be stopped.
   S.townArrivalsModel.on is the switch (in S.livingSwitches): off, the traveller alone, as before. */
const ARR={
 on:true,
 bus:{more:[1,2],aboard:[120,720]},      // others bitten aboard: how many; seconds before eight (FICTION)
 road:{at:[900,3300],leg:[480,1500]},     // in off the highway: seconds after eight; bitten this long before (FICTION)
 ward:{at:[1200,4800],leg:[720,1800]},    // the ambulance in: seconds after eight; bitten this long before (FICTION)
 tries:40,                                // draws of the clock for one who has not turned when he arrives
 stats:{seeded:0,arrived:0,byPoint:{bus:0,road:0,ward:0,care:0}}
};
S.townArrivalsModel=ARR;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('townArrivalsModel'))L.push('townArrivalsModel');}
const between=(x     ,a     )=>a[0]+x*(a[1]-a[0]);
/* His clock from the bite, for one still himself at the arrival: the turn clock, drawn again (his own dice) until it
   outlasts the journey and the first minute in town. */
function arrivalClock(town     ,i     ,bite     ,arrive     ){
 const T=S.livingParam('turnClock');
 let turn=-Infinity;
 for(let k=0;k<ARR.tries&&!(turn>arrive+60);k++)turn=bite+Math.max(60,S.townLognormal(town,i,T.median,T.sigma));
 return turn>arrive+60?turn:arrive+60+S.townRand(town,i)*T.median;   // (forty draws short: about one in a million)
}
/* He arrives at `place`, bitten at `bite`: exposed from then, on his own clock, logged as an arrival (item: 0 the bus, 2
   the highway, 3 the hospital, 4 the care home). */
function arrive(town     ,i     ,bite     ,t     ,place     ,item     ,text     ,list      ){
 const P=town.reg.persons;
 P.state[i]=ST.exposed;P.expAt[i]=bite;P.bitBy[i]=-1;
 let x=S.townRand(town,i),part=0;for(let k=0;k<CON.parts.length;k++){x-=CON.parts[k][1];if(x<=0){part=k;break;}}
 P.part[i]=part;
 P.turnAt[i]=arrivalClock(town,i,bite,t);
 const li=S.townLog(town,t,i,'arrival',-1,place,item,-1,text);
 P.expLog[i]=S.townLog(town,t,i,'exposed',-1,place,part,li);
 S.townAt(town,P.turnAt[i],'inf:turn',i,P.turnAt[i]);
 ARR.stats.arrived++;
 /* The town's list of its index cases: one still on his way (due) is his now. */
 const A=town[list||'arrivals']||(town[list||'arrivals']=[]),a=A.find((x     )=>x.pid===i&&x.due);
 if(a){a.due=false;a.t=t;a.item=item;a.turnAt=P.turnAt[i];}else A.push({pid:i,t,item,turnAt:P.turnAt[i],due:false});
}
/* The arrivals for a town seeded at t (S.townSeedOutbreak with opts.arrivals): the bus's at once, the others scheduled. */
S.townSeedArrivals=function(town     ,p0     ,t     ){
 const P=town.reg.persons,plan=town.plan,n=town.reg.count;
 const bus=plan.sites.find((s     )=>s.kind==='bus');
 const used=new Set([P.hh[p0]]);
 (town.arrivals||(town.arrivals=[])).push({pid:p0,t,item:0,turnAt:P.turnAt[p0],due:false});
 const adultAtHome=(i     )=>P.state[i]===ST.well&&P.tier[i]===2&&P.trip[i]<0&&P.age[i]>=18&&P.age[i]<70&&P.hh[i]>=0&&!used.has(P.hh[i])&&
  P.home[i]>=0&&S.townPlaceOf(town,i)===S.townPlace(PK.dwelling,P.home[i]);
 /* The bus: the passengers at the station at eight (town-day.js), from other households; another resident if too few. */
 if(bus){
  const key=S.townPlace(PK.site,bus.id);
  const k=ARR.bus.more[0]+Math.floor(S.townRandKey(town,'arr:bus')*(ARR.bus.more[1]-ARR.bus.more[0]+1));
  const aboard=S.townOcc(town,key).filter((i     )=>i!==p0&&P.state[i]===ST.well&&P.age[i]>=16&&P.hh[i]>=0&&!used.has(P.hh[i])).sort((a     ,b     )=>a-b);
  for(let m=0;m<k;m++){
   let i=-1;
   while(aboard.length&&i<0){const j=aboard.splice(Math.floor(S.townRandKey(town,'arr:bus')*aboard.length),1)[0];if(!used.has(P.hh[j]))i=j;}
   for(let tries=0;i<0&&tries<400;tries++){const j=Math.floor(S.townRandKey(town,'arr:bus')*n);if(adultAtHome(j)){i=j;S.townMove(town,i,key);P.asleep[i]=0;S.townAt(town,t+between(S.townRand(town,i),[8*60,45*60]),'day:home',i,null);S.townLightsAt(town,i);}}
   if(i<0)break;
   used.add(P.hh[i]);
   arrive(town,i,t-between(S.townRand(town,i),ARR.bus.aboard),t,key,0,'the 20:00 bus');
   ARR.stats.seeded++;ARR.stats.byPoint.bus++;
  }
 }
 /* The highway: a resident who works out of town and drives, not home yet: out of town until he comes in. */
 {
  const cand=[];
  for(let i=0;i<n;i++){if(!adultAtHome(i)||P.role[i]!==R.worker||P.work[i]>=0||P.age[i]>=65)continue;const hh=town.reg.households[P.hh[i]];if(hh&&hh.cars>0)cand.push(i);}
  if(cand.length){
   const i=cand[Math.floor(S.townRandKey(town,'arr:road')*cand.length)];used.add(P.hh[i]);
   S.townMove(town,i,S.townPlace(PK.gone,0));P.asleep[i]=0;S.townRefreshLights(town,P.hh[i]);
   const at=t+between(S.townRandKey(town,'arr:road'),ARR.road.at),leg=between(S.townRandKey(town,'arr:road'),ARR.road.leg);
   S.townAt(town,at,'arr:road',i,leg);ARR.stats.seeded++;
   town.arrivals.push({pid:i,t:at,item:2,turnAt:null,due:true});
  }
 }
 /* The ward: a patient of the hospital brought in, or, with none, a resident of the care home brought back. */
 {
  const hosp=plan.sites.find((s     )=>s.kind==='hospital'),care=plan.sites.find((s     )=>s.kind==='care'),site=hosp||care;
  if(site){
   const role=hosp?R.patient:R.careResident,cand=[];
   for(let i=0;i<n;i++)if(P.role[i]===role&&P.inst[i]===site.id&&P.state[i]===ST.well&&P.tier[i]===2&&P.trip[i]<0)cand.push(i);
   if(cand.length){
    const i=cand[Math.floor(S.townRandKey(town,'arr:ward')*cand.length)];
    S.townMove(town,i,S.townPlace(PK.gone,0));P.asleep[i]=0;
    const at=t+between(S.townRandKey(town,'arr:ward'),ARR.ward.at),leg=between(S.townRandKey(town,'arr:ward'),ARR.ward.leg);
    S.townAt(town,at,'arr:ward',i,leg);ARR.stats.seeded++;
    town.arrivals.push({pid:i,t:at,item:hosp?3:4,turnAt:null,due:true});
   }
  }
 }
 return town.arrivals;
};
/* In off the highway: where Main Street or Station Road leaves the town (town-plan.js's arterials), and home by car. */
S.townOn('arr:road',(town     ,ev     ,out     )=>{
 const i=ev.a,P=town.reg.persons;
 if(!CON.on||P.state[i]!==ST.well||P.placeK[i]!==PK.gone||P.tier[i]!==2)return;
 const plan=town.plan,G=plan.cw,cx=Math.round((G-1)/2),cy=Math.round((plan.ch-1)/2);
 const ends=[cy*G,cy*G+G-1,cx,(plan.ch-1)*G+cx];
 const edge=ends[Math.floor(S.townRandKey(town,'arr:edge')*ends.length)];
 const key=S.townPlace(PK.cell,edge);
 S.townMove(town,i,key);
 arrive(town,i,ev.t-ev.b,ev.t,key,2,'the highway');ARR.stats.byPoint.road++;
 const home=S.townHomeKey(town,i);
 if(home>=0)S.townTrip(town,[i],home,{t:ev.t,car:true,why:'home',out});
});
/* Brought in by ambulance: to the ward of the hospital (the staff know the bite: it is what he came in with), or back
   to the care home. */
S.townOn('arr:ward',(town     ,ev     )=>{
 const i=ev.a,P=town.reg.persons;
 if(!CON.on||P.state[i]!==ST.well||P.placeK[i]!==PK.gone||P.tier[i]!==2)return;
 const s=town.plan.sites[P.inst[i]];if(!s)return;
 const key=S.townPlace(PK.site,s.id),hosp=s.kind==='hospital';
 S.townMove(town,i,key);P.asleep[i]=0;
 arrive(town,i,ev.t-ev.b,ev.t,key,hosp?3:4,hosp?'a transfer to the hospital':'back to the care home');
 if(hosp)P.conceal[i]=2;
 ARR.stats.byPoint[hosp?'ward':'care']++;
});

/* ---- Stage 2, K3: TIER 3 ARRIVALS KEEP COMING (STAGE2-PLAN D-S2-9; LIVING-PLAN §3.5, "the same knob running on") ----
   After the evening's arrivals (or with them off), bitten people keep coming into the town on its links, each a person
   of the register on his own clock, at the place a traveller on that link really arrives, logged with it:
   - EACH ARTERIAL at S.livingParams.tier3Rate.arterialPerHour (FICTION: how loose the outbreak is in the region),
     shared by its two ends: a resident who was out of town this evening drives in where the road enters and goes home;
     between 06:00 and 23:00 some come on the bus instead (EST 15 %), at the next bus on the hour, into the bus station;
     in visiting hours (10:00-20:00, EST) some go first to the care home to see somebody there (EST 5 %);
   - THE HOSPITAL'S TRANSFERS at one every tier3Rate.hospitalEveryH hours: a patient brought in bitten (a town with no
     hospital: one of the care home's residents brought back to it).
   Who comes is chosen when the last on that link came: he is out of town from then until he arrives (the town's dice
   by link, 'arr3:<link>'; nobody bound to the battle's window). They are listed in town.arrivals3, apart from the
   evening's index cases (town.arrivals). The motel on the strip waits for a register with guests
   (G's). Nothing after the arrival is decided for him. With both rates at 0 nothing is scheduled and no die is drawn,
   so the night is Living 1b-S's. S.arrivalsModel.on is the switch (S.living2Switches). */
const ARR3=Object.assign(S.arrivalsModel||(S.arrivalsModel={on:true}),{
 bus:{share:.15,hours:[6,23]},visit:{share:.05,hours:[10,20],stay:[1200,3600]},
 leg:{road:[480,2700],bus:[600,3600],ward:[720,1800]},
 stats:{links:0,scheduled:0,arrived:0,byPoint:{road:0,bus:0,visit:0,ward:0,care:0},gone:0}
});
function arr3Links(town     ){
 const plan=town.plan,G=plan.cw,cx=Math.round((G-1)/2),cy=Math.round((plan.ch-1)/2),R3=S.livingParam('tier3Rate'),L=[];
 if(R3.arterialPerHour>0)for(const [id,cell] of [['w',cy*G],['e',cy*G+G-1],['n',cx],['s',(plan.ch-1)*G+cx]])L.push({id,kind:'road',cell,rate:R3.arterialPerHour/2/3600});
 const hosp=plan.sites.find((s     )=>s.kind==='hospital'),care=plan.sites.find((s     )=>s.kind==='care');
 if(R3.hospitalEveryH>0&&(hosp||care))L.push({id:'ward',kind:'ward',site:(hosp||care).id,rate:1/(R3.hospitalEveryH*3600)});
 return L;
}
S.townArrivalsKeepComing=function(town     ,t     ){
 if(!ARR3.on||!CON.on||!town.plan||!town.plan.sites)return 0;
 const L=arr3Links(town);ARR3.stats.links+=L.length;if(L.length)town.arr3=true;
 for(const link of L)arr3Next(town,link,t);
 return L.length;
};
/* The next on a link: when, and who (taken out of town from now until then). */
function arr3Next(town     ,link     ,t     ){
 const P=town.reg.persons,n=town.reg.count,key='arr3:'+link.id;
 let at=t-CinderDMath.ln(1-S.townRandKey(town,key)*.999999)/link.rate,i=-1,mode=link.kind;
 if(link.kind==='ward'){
  const s=town.plan.sites[link.site],role=s.kind==='hospital'?R.patient:R.careResident;
  for(let k=0;k<400&&i<0;k++){const j=Math.floor(S.townRandKey(town,key)*n);if(P.role[j]===role&&P.inst[j]===s.id&&P.state[j]===ST.well&&P.tier[j]===2&&P.trip[j]<0)i=j;}
 }else{
  const h=hour(at),B=ARR3.bus,bus=town.plan.sites.find((s     )=>s.kind==='bus');
  if(bus&&h>=B.hours[0]&&h<B.hours[1]&&S.townRandKey(town,key)<B.share){mode='bus';at=Math.ceil(at/3600)*3600;}
  else{const V=ARR3.visit,care=town.plan.sites.find((s     )=>s.kind==='care');if(care&&h>=V.hours[0]&&h<V.hours[1]&&S.townRandKey(town,key)<V.share)mode='visit';}
  for(let k=0;k<400&&i<0;k++){
   const j=Math.floor(S.townRandKey(town,key)*n);
   if(P.state[j]!==ST.well||P.tier[j]!==2||P.trip[j]>=0||P.age[j]<18||P.age[j]>75||P.home[j]<0||S.townPlaceOf(town,j)!==S.townPlace(PK.dwelling,P.home[j]))continue;
   if(windowSeat(town,P.home[j])||town.word&&town.word.em.pid===j)continue;
   if(mode!=='bus'&&!(town.reg.households[P.hh[j]]&&town.reg.households[P.hh[j]].cars>0))continue;
   i=j;
  }
 }
 if(i<0)return;
 S.townMove(town,i,S.townPlace(PK.gone,0));P.asleep[i]=0;if(P.hh[i]>=0&&S.townRefreshLights)S.townRefreshLights(town,P.hh[i]);
 ARR3.stats.scheduled++;ARR3.stats.gone++;
 const leg=ARR3.leg[mode==='visit'?'road':mode];
 S.townAt(town,at,'arr3:in',i,{link,mode,leg:between(S.townRandKey(town,key),leg)});
 (town.arrivals3||(town.arrivals3=[])).push({pid:i,t:at,item:mode==='bus'?6:mode==='visit'?5:mode==='ward'?(town.plan.sites[link.site].kind==='hospital'?3:4):2,turnAt:null,due:true,link:link.id});
}
S.townOn('arr3:in',(town     ,ev     ,out     )=>{
 const i=ev.a,P=town.reg.persons,B=ev.b,link=B.link;
 ARR3.stats.gone--;
 if(ARR3.on&&CON.on&&P.state[i]===ST.well&&P.placeK[i]===PK.gone&&P.tier[i]===2){
  const plan=town.plan,bite=ev.t-B.leg;
  if(B.mode==='ward'){
   const s=plan.sites[link.site],hosp=s.kind==='hospital',key=S.townPlace(PK.site,s.id);
   S.townMove(town,i,key);
   arrive(town,i,bite,ev.t,key,hosp?3:4,hosp?'a transfer to the hospital':'back to the care home','arrivals3');
   if(hosp)P.conceal[i]=2;ARR3.stats.byPoint[hosp?'ward':'care']++;
  }else if(B.mode==='bus'){
   const bus=plan.sites.find((s     )=>s.kind==='bus'),key=S.townPlace(PK.site,bus.id);
   S.townMove(town,i,key);
   arrive(town,i,bite,ev.t,key,6,'a later bus','arrivals3');ARR3.stats.byPoint.bus++;
   S.townAt(town,ev.t+between(S.townRand(town,i),[8*60,45*60]),'day:home',i,null);
  }else if(B.mode==='visit'){
   const care=plan.sites.find((s     )=>s.kind==='care'),key=S.townPlace(PK.site,care.id);
   S.townMove(town,i,key);
   arrive(town,i,bite,ev.t,key,5,'a visit to the care home','arrivals3');ARR3.stats.byPoint.visit++;
   S.townAt(town,ev.t+between(S.townRand(town,i),ARR3.visit.stay),'day:home',i,null);
  }else{
   const key=S.townPlace(PK.cell,link.cell);
   S.townMove(town,i,key);
   arrive(town,i,bite,ev.t,key,2,'the highway','arrivals3');ARR3.stats.byPoint.road++;
   const home=S.townHomeKey(town,i);
   if(home>=0)S.townTrip(town,[i],home,{t:ev.t,car:true,why:'home',out});
  }
  ARR3.stats.arrived++;
 }
 if(ARR3.on)arr3Next(town,link,ev.t);
});
})();
