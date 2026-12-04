/* GENERATED from src/cqb-know.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2, Stage 1 — what a man knows of rooms, and what fear leaves him of it (FORCES; design/CQB2.md §7.1-§7.7,
   design-work/cqb2/design-forces.md §3-§6).

   There is no "close-quarters skill". A man knows some of the things the drill is made of — read the room from outside,
   never stop in the doorway, the hard corner first, go opposite the man ahead — and not others, and how well he knows each
   is three numbers, every one of them something real about him:

     k   KNOWS IT: what he was taught of it, and how well it took (his wits and drive). Rules are remembered for years: half
         of it never goes, the rest fades over about five years [E].
     a   HAS DRILLED IT: how automatic it is, from the rooms he has done it in, by the power law of practice (Newell and
         Rosenbloom 1981; Heathcote, Brown and Mewhort 2000): a = 1 - (1 + N/50)^-0.5 [E constants]. Rooms drilled fade with
         time since he last practised, more slowly for a man who drilled more (Arthur et al. 1998; Driskell, Willis and
         Copper 1992 on overlearning).
     s   AFRAID: one stress load, read from the heart once (heart.js's arousal, which already holds the fire he is under,
         the strain, the enemy in sight, his pain, and his composure, training and nerve), plus a startle or a surprise,
         plus fatigue. Nothing here multiplies by nerve a second time.

   What he can use of a tenet under fear is A = k·(a + (1 - a)·(1 - s)): fear takes the part he knows but has not drilled,
   and leaves the drilled part (attentional control theory: Eysenck et al. 2007; Nieuwenhuys and Oudejans 2012). That is
   the whole of the spread from the townsman to the operator, and everything between: a sharp regular, a corporal back
   from a staff job whose team drills have gone stale, a 12-year patrolman who reads a doorway from outside better than a
   first-year SWAT man and cannot move as a team at all.

   EVERY DECISION IS A RACE. He acts when evidence reaches 1; each cue that has reached him adds to it after the plain
   reaction time for its sense (touch about 0.15 s, sight about 0.25 s, a call its air time and 0.3 s). The drilled cue
   weighs A, the naive one 1 - A; practice sets how fast evidence builds when calm. The go at the door, the doorway
   decision, the hand to the handle and the muzzle off a friend are all this one race. THE FREEZE is a race that does not
   finish — fear high, nothing drilled, too much newly in view — and it ends on a cue: a touch, a "MOVE!" heard, being shot
   at, or his heart coming down. Nobody rolls a freeze; the 7% of officers who report one (Artwohl and Christensen 1997)
   are the tail of s and a across men.

   THE WEIGHTS handed to the core (P.cqbWeights): where his eyes go, where he stops, what "clear" means to him, what a
   light costs him, how he reads a figure. Drilled terms are weighted by A and naive ones by 1 - A, so there are no
   cliffs anywhere.

   THE RECORD (p.cqb) is plain JSON, so a campaign save keeps it; drawn lazily from a hash of who he is, as talent.js draws
   talent, the first time anything asks, and never rolled in a battle. Townspeople's come from the register's know-how.

   S.cqbKnowModel off: every man is the fully drilled, calm man (A = 1, the practised latency, the drilled weights), so the
   core can be proven alone and this file's effect is exactly its difference. Deterministic: hashes of (man, tenet), the
   kit's transcendentals (CinderDMath), no dice. All figures are EST unless a source is named. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const KM=S.cqbKnowModel||(S.cqbKnowModel={on:true,learn:true,familiarity:true,hardWay:true,wrongLessons:true});
const pw=(x     ,y     )=>x>0?DM.exp(y*DM.ln(x)):0;
const log2=(x     )=>DM.ln(x)/DM.ln(2);
function hash(s     ){let n=2166136261;s=String(s);for(let i=0;i<s.length;i++){n^=s.charCodeAt(i);n=Math.imul(n,16777619);}
 n^=n>>>16;n=Math.imul(n,0x21f0aaad);n^=n>>>15;n=Math.imul(n,0x735a2d97);n^=n>>>15;return n>>>0;}
const h01=(s     )=>hash(s)/4294967296;

/* ---- the figures (all EST unless named) ----------------------------------------------------------------------------- */
Object.assign(KM,{
 rev:1,                          // the record's version: an older one is drawn again
 N0:50,alpha:.5,                 // a = 1 - (1 + N_eff/N0)^-alpha (the power law of practice)
 keep:.5,forget:1825,            // k: the share never forgotten, and the rest's time constant in days (five years)
 floor:.05,                      // N: the "savings" that never fade
 tau0:{man:180,team:90,leader:365},   // days before overlearning; tau = tau0·(1 + .5·ln(1 + N/N0))
 n0:10,                          // a taught tenet is a firm belief: its Beta count
 /* The stress load: s = B + .6·St + .25·Fa, B from the heart's arousal between the zones "alert" (115) and "tunnel vision"
    (175) (heart.js). */
 bpm:[115,60],startle:.6,fatigue:.25,
 startleTau:[.25,.6],            // s: a startle fades in .25 + .6·(1 - inoculation)
 surpriseTau:[1,2],              // s: a surprise takes longer to reframe (Landman et al. 2017)
 /* Sensed reactions (doctrine §17; Lewinski and Hudson 2003): touch, sight (more in poor light), sound after its air. */
 sense:{touch:.15,sight:.25,dark:.6,sound:.3},
 /* The doorway decision, Hick-Hyman as an analogy (Hick 1952; Hyman 1953; Mowbray and Rhoades 1959) [E]. */
 t0:.25,slope:[.02,.18],
 /* Age (Der and Deary 2006 [verify]): simple reaction from 30, choice from 25, a little a year. */
 age:{simple:[30,.004],choice:[25,.01]},
 fam:{R0:100,most:.35},          // familiarity R/(R + R0) shortens team latencies by up to 35% (Cannon-Bowers et al. 1993)
 frozenBelow:.25,                // a race is LABELLED frozen when its drift is under this share of his calm drift (the label only)
 inocI0:40,                      // inoculation: inoc <- 1 - (1 - inoc)·exp(-e/I0)
 stats:{records:0,dressed:0,races:0,freezes:0,ends:0}
});

/* ---- the 26 tenets (§7.1), in the contract's order ------------------------------------------------------------------
   lat: [unpractised, fully drilled] seconds of the reaction the tenet times, where it times one [E; anchors in
   design-forces.md §4.6]. read: what in the core reads it. */
const T=(key     ,layer     ,lat     ,read     )=>({key,layer,group:layer,lat:lat||null,read});
S.cqbTenets=[
 T('outside','man',null,'the pre-read from outside; pieSteps'),
 T('funnel','man',null,'the stationary share of the doorway decision; forced'),
 T('corner','man',[.8,.1],'eyes to the hard corner; the muzzle leads'),
 T('wall','man',null,'his point: along the wall, out of the door\'s line'),
 T('muzzle','man',[1,.15],'the muzzle off a friend; finger'),
 T('safety','man',[1,.2],'the selector'),
 T('longgun','man',null,'the pie radius; reachExposed'),
 T('deadspace','man',null,'danger weights; the tolerance for clear'),
 T('hands','man',null,'the cue weight on the hands; the criterion'),
 T('light','man',[1,.2],'the light\'s cost; bursts'),
 T('door','man',[2,.4],'the hand to the handle; behind the leaf'),
 T('breach','man',[3,.6],'the blow point; the method'),
 T('device','man',[2,.5],'which device and when (deviceFor)'),
 T('bang','man',[.8,.15],'in on the bang; eyes away'),
 T('cover','man',null,'what stops rounds and fragments (burstSafety)'),
 T('byfire','man',null,'fire into likely places under high-intensity rules'),
 T('cook','man',null,'cooking off a grenade'),
 T('hold','man',[1.5,.4],'the defender\'s point; posts'),
 T('buildings','man',null,'the plan from the kind of building'),
 T('stack','team',null,'stack places and spacing; affiliation'),
 T('heels','team',[1.2,.2],'the go cue'),
 T('opposite','team',[1,.2],'the side weight'),
 T('sectors','team',[1.5,.3],'sector weight; hand-over'),
 T('size','team',[1.5,.3],'the wanted count; SHORT ROOM'),
 T('calls','team',[1.5,.3],'vocabulary; handshakes'),
 T('modes','leader',null,'the mode; MINDS.door')
];
const NT=S.cqbTenets.length;
const IDX     ={};S.cqbTenets.forEach((t     ,i     )=>{IDX[t.key]=i;t.i=i;});
S.cqbTenetIndex=IDX;
const LAYERS=['man','team','leader'];

/* ---- what each force teaches, and how its men practise (§6.1 of design-forces.md; all EST, with the anchors there) ----
   k: what the force teaches of each tenet (an average man's k at year 0); gain/cap: what years in add to it, by layer;
   school, perYear, real: rooms drilled at the start, a year in training, a year of real rooms (quality .7: nobody gives
   feedback, Ericsson et al. 1993); days: since his last practice, by layer, a range across men; inoc and inocYear:
   stress inoculation. */
const K=(def     ,over     )=>{const o     ={};for(const t of S.cqbTenets)o[t.key]=def[t.layer]??0;return Object.assign(o,over||{});};
const CUR     ={
 civ:{label:'townsperson',k:K({man:0,team:0,leader:0},{door:.2}),gain:{},cap:{},school:{},perYear:{},real:{},days:{man:[0,0],team:[0,0],leader:[0,0]},inoc:0,inocYear:0},
 /* Hunter education's four rules (treat it as loaded, a safe direction, sure of the target and beyond, finger off) [P]. */
 civGun:{label:'gun owner',k:K({man:0,team:0,leader:0},{muzzle:.6,safety:.6,hands:.4,cover:.1,door:.2}),gain:{},cap:{},school:{man:30},perYear:{},real:{},
  days:{man:[30,365],team:[0,0],leader:[0,0]},inoc:0,inocYear:0},
 /* Patrol: academy about 840 h with 71 h of firearms (BJS CLETA 2013 [verify]); building searches are weekly real work;
    team entries come at a yearly in-service (ALERRT Level I, 16 h [P]). */
 police:{label:'patrol officer',k:K({man:.5,team:.3,leader:.6},{outside:.75,funnel:.6,corner:.55,wall:.5,muzzle:.75,safety:.8,longgun:.3,deadspace:.7,
   hands:.8,light:.7,door:.8,breach:.2,device:0,bang:0,cover:.5,byfire:0,cook:0,hold:.5,buildings:.35,calls:.6,modes:.7}),
  gain:{man:.0083,team:.004,leader:.008},cap:{man:.1,team:.05,leader:.1},school:{man:40,team:10,leader:10},perYear:{man:30,team:1.7,leader:2},real:{},
  days:{man:[30,120],team:[120,365],leader:[60,365]},inoc:.1,inocYear:.017},
 /* SWAT: selected from patrol, a basic school, then 16 h a month (NTOA TROS 2023, 192 h a year [verify]); team entries
    dominate the training. */
 swat:{label:'SWAT officer',k:K({man:.87,team:.88,leader:.85},{device:.85,bang:.87,breach:.8,byfire:.3,cook:0,longgun:.9,hold:.75,buildings:.6}),
  gain:{man:.011,team:.011,leader:.011},cap:{man:.09,team:.09,leader:.1},school:{man:300,team:600,leader:200},perYear:{man:670,team:630,leader:150},real:{},
  days:{man:[0,30],team:[0,30],leader:[0,30]},inoc:.2,inocYear:.036},
 /* 1944: FM 31-50 and the battle schools [verify the course length]; grenade first, pairs, no light. */
 inf1944:{label:'1944 rifleman',k:K({man:.25,team:.2,leader:.7},{outside:.2,funnel:.3,corner:.2,wall:.2,muzzle:.3,safety:.3,longgun:.2,deadspace:.3,hands:.1,
   light:0,door:.3,breach:.3,device:.6,bang:0,cover:.3,byfire:.6,cook:.5,hold:.4,buildings:.2,stack:.4,heels:.3,opposite:0,sectors:.1,size:.2,calls:.3,modes:.7}),
  gain:{man:.02,team:.01,leader:.01},cap:{man:.05,team:.05,leader:.05},school:{man:30,team:20,leader:20},perYear:{},real:{man:150,team:60,leader:40},
  days:{man:[30,120],team:[30,120],leader:[30,120]},inoc:0,inocYear:0},
 /* Battle Drill 6 (FM 7-8; ATP 3-21.8): a few days a year in garrison, a week or two before a deployment. */
 infModern:{label:'modern infantryman',k:K({man:.62,team:.72,leader:.6},{outside:.62,funnel:.68,corner:.68,wall:.62,muzzle:.72,safety:.72,longgun:.66,deadspace:.58,
   hands:.5,light:.55,door:.52,breach:.42,device:.62,bang:.56,cover:.42,byfire:.45,cook:.15,hold:.52,buildings:.32,calls:.74,modes:.62}),
  gain:{man:.04,team:.04,leader:.03},cap:{man:.12,team:.1,leader:.12},school:{man:80,team:80,leader:40},perYear:{man:90,team:90,leader:30},real:{},
  days:{man:[30,180],team:[30,180],leader:[60,365]},inoc:.05,inocYear:.06},
 /* Special forces: the Killing House tradition (doctrine §1) [H]. */
 sof:{label:'special forces',k:K({man:.95,team:.96,leader:.95},{byfire:.7,cook:.3,bang:.97,device:.95,breach:.9,light:.97}),
  gain:{man:.005,team:.004,leader:.005},cap:{man:.03,team:.03,leader:.03},school:{man:3000,team:3000,leader:1000},perYear:{man:1500,team:1500,leader:300},real:{},
  days:{man:[0,14],team:[0,14],leader:[0,30]},inoc:.6,inocYear:0}
};
/* The Cold War rifleman learnt it all again at Hue from FM 31-50: as 1944 (doctrine §16). */
CUR.infCold={...CUR.inf1944,label:'1960s rifleman'};
S.cqbCurricula=CUR;

/* Faction modifiers on modern infantry, from what factions.js already says of each (its people's months are already in
   their service, so not counted again here). */
S.cqbFactionMods={
 coalition:{why:'careful (stance)'},
 federation:{rooms:.6,kMul:{light:.7},why:'conscripts (stance mass): fewer rooms; little light kit to practise with'},
 legion:{rooms:1.5,why:'assault battalions: more rooms'},
 militia:{rooms:.5,team:.3,k:{hold:.7,byfire:.5},inoc:.4,why:'seven years of house fighting: holds well, clears badly'},
 baseline:{why:'the median'}
};

/* The archetypes (§7.6): a force at so many years, and what else is true of him. The continuum's order is the harness's
   (design-work/cqb2/run2/jobs.cjs ARCH), so continuum:N draws the same archetype in both. */
S.cqbArchetypes={
 civ:{force:'civ',years:0,label:'untrained townsperson'},
 civGun:{force:'civGun',years:0,label:'gun owner or hunter'},
 civVet:{force:'civVet',base:'infModern',years:4,out:20,label:'army veteran, twenty years out'},
 polRookie:{force:'police',years:.5,label:'patrol officer, rookie'},
 pol12:{force:'police',years:12,label:'patrol officer, twelve years'},
 swat1:{force:'swat',years:.5,label:'SWAT, first year'},
 swat8:{force:'swat',years:8,label:'SWAT, eight years'},
 i44repl:{force:'inf1944',years:.3,label:'1944 replacement'},
 /* What the hard way taught at Aachen (MacDonald 1963) [H]: the funnel, the corner and dead space, for real. */
 i44vet:{force:'inf1944',years:1,realYears:1,k:{funnel:.65,corner:.6,deadspace:.65},days:[0,14],inoc:.5,label:'1944 veteran'},
 i66:{force:'infCold',years:1,label:'1960s rifleman'},
 infRecruit:{force:'infModern',years:.3,label:'modern infantry, recruit'},
 infRegular:{force:'infModern',years:2.5,label:'modern infantry, regular'},
 sf:{force:'sof',years:8,label:'special forces'}
};
S.cqbArchetypeOrder=['civ','civGun','civVet','polRookie','pol12','swat1','swat8','i44repl','i44vet','i66','infRecruit','infRegular','sf'];
/* The harness's levels (CQB2.md §11.1): CIV, POL (a 12-year veteran first or alone, a rookie second), I44, I66, INF (modern
   Compact regulars), ELITE (eight-year SWAT for pairs and the lone man; special forces for a section). */
S.cqbLevels={CIV:'civ',POL:['pol12','polRookie'],I44:'i44repl',I66:'i66',INF:'infRegular',ELITE:'swat8'};

/* ---- who he is -------------------------------------------------------------------------------------------------- */

const eraYear={'1944':1944,cold:1965};
/* The era his side fights in: the battle's setting (S.settings.era, a later stage's), else the landing's doctrine, else
   today. */
P.cqbEra=function(){
 const set=S.settings||{};
 if(set.era==='1944'||set.era==='cold'||set.era==='modern')return set.era;
 const D=this.landingDoctrine?this.landingDoctrine():null;
 if(D&&(D.era==='1944'||D.era==='cold'))return D.era;
 return'modern';
};
/* The key a man's dice are dealt under: his talent's (talent.js), so his record follows him as his talent does. */
function personKey(sim     ,u     ){
 if(u&&u.pid!=null&&sim.town&&!u.police&&(u.civilian||u.townsperson))return'town:'+(sim.town.seed||0)+':'+u.pid;
 const p=sim.ensurePerson?sim.ensurePerson(u):u&&u.person;
 if(!p)return u?'#'+u.id:'#';
 if(p.portraitKey)return p.portraitKey;
 const t=sim.talentOf?sim.talentOf(u):null;
 return t?t.key:(p.nameKey??p.name??'')+':'+p.id;
}
P.cqbPersonKey=function(u     ){return personKey(this,u);};
/* His force, era and years, as the battle knows him. */
P.cqbForceOf=function(u     ){
 if(!u||u.zombie||u.vehicle||u.drillTarget)return null;
 const p=this.ensurePerson?this.ensurePerson(u):u.person;
 const years=p&&p.serviceMonths!=null?p.serviceMonths/12:1;
 if(u.police)return{force:u.police.role==='swat'?'swat':'police',era:'modern',years:Math.max(.25,years)};
 const town=this.town;
 if(u.civilian||(u.pid!=null&&town&&!u.squad)){
  let force='civ',base=null,out=0;
  if(u.pid!=null&&town&&S.townKnowhow){
   const B=S.knowhowModel&&S.knowhowModel.bits||{},bits=S.townKnowhow(town,u.pid);
   const age=town.reg&&town.reg.persons&&town.reg.persons.age?town.reg.persons.age[u.pid]:40;
   if(bits&B.police)return{force:'police',era:'modern',years:clamp((age-22)*.6,.5,25)};
   if(bits&B.soldier){force='civVet';base='infModern';const served=3+3*h01('vet:'+town.seed+':'+u.pid);out=Math.max(0,age-18-served);return{force,base,era:'modern',years:served,out};}
   if(bits&B.firearms)force='civGun';
  }
  return{force,era:'modern',years:0};
 }
 const era=this.cqbEra();
 const F=this.factionOf?this.factionOf(u.team):null;
 return{force:era==='1944'?'inf1944':era==='cold'?'infCold':'infModern',era,years:Math.max(.1,years),faction:F?F.key:null};
};

/* ---- the record ----------------------------------------------------------------------------------------------------
   p.cqb = {v, force, era, arch, t:[k, n, N, d] per tenet (a plain array), peak:[N], inoc, real, mates:{}, src, asOf, rev}. */
function absorbOf(sim     ,u     ){
 const t=sim.talentOf?sim.talentOf(u):null;
 if(!t)return 1;
 return clamp(1+.9*(t.attr.wits-.5)+.55*(t.attr.drive-.5),.55,1.3);
}
function build(sim     ,u     ,spec     ,key     ){
 const arch=spec.arch?S.cqbArchetypes[spec.arch]:null;
 const fk=spec.base||spec.force,F=CUR[fk]||CUR.civ;
 const years=spec.years??(arch?arch.years:0),realYears=spec.realYears??(arch&&arch.realYears)??0;
 const mod=spec.faction&&(fk==='infModern')?S.cqbFactionMods[spec.faction]:null;
 const absorb=spec.absorb??absorbOf(sim,u);
 const out=spec.out??(arch&&arch.out)??0;
 const t=new Array(NT*4),peak=new Array(NT);
 const dayOf     ={};
 for(const g of LAYERS){
  const r=(arch&&arch.days)||F.days[g]||[0,0];
  dayOf[g]=Math.round(r[0]+(r[1]-r[0])*h01(key+':cqb:days:'+g))+out*365;
 }
 for(const T0 of S.cqbTenets){
  const i=T0.i,g=T0.group;
  let k0=F.k[T0.key]||0;
  if(mod&&g==='team'&&mod.team!=null)k0=mod.team;
  if(mod&&mod.k&&mod.k[T0.key]!=null)k0=mod.k[T0.key];
  if(mod&&mod.kMul&&mod.kMul[T0.key]!=null)k0*=mod.kMul[T0.key];
  if(k0>0)k0+=Math.min(F.cap[g]||0,(F.gain[g]||0)*years);
  if(arch&&arch.k&&arch.k[T0.key]!=null)k0=Math.max(k0,arch.k[T0.key]);
  /* How it took with him: his wits and drive, and the tenet itself (some things stick with one man and not another),
     on the log-odds, so men taught the same thing spread widely in the middle and narrowly near the top [E]. */
  const k=k0>0?clamp(1/(1+DM.exp(-(DM.ln(clamp(k0,.01,.995)/(1-clamp(k0,.01,.995)))+1.6*(absorb-1)+(h01(key+':cqb:k:'+i)-.5)))),0,.99):0;
  let N=0;
  if(k0>0){
   N=((F.school[g]||0)+years*(F.perYear[g]||0)+realYears*(F.real[g]||0)*.7)*(mod&&mod.rooms||1);
   N=N*(.8+.4*h01(key+':cqb:N:'+i));
  }
  t[i*4]=Math.round(k*1000)/1000;t[i*4+1]=KM.n0;t[i*4+2]=Math.round(N*10)/10;t[i*4+3]=dayOf[g];
  peak[i]=t[i*4+2];
 }
 let inoc=spec.inoc??(arch&&arch.inoc)??clamp((F.inoc||0)+years*(F.inocYear||0),0,.9);
 if(mod&&mod.inoc!=null)inoc=Math.max(inoc,mod.inoc);
 const p=sim.ensurePerson?sim.ensurePerson(u):u.person;
 /* Real fighting inoculates (Saunders et al. 1996): an hour under fire counts a good deal [E]. */
 if(p&&p.combatSeconds>0)inoc=1-(1-inoc)*DM.exp(-p.combatSeconds/3600/2.5);
 inoc=clamp(inoc+.08*(h01(key+':cqb:inoc')-.5),0,.95);
 KM.stats.records++;
 return{v:1,rev:KM.rev,force:spec.force,base:spec.base||null,era:spec.era||'modern',arch:spec.arch||null,faction:spec.faction||null,years:Math.round(years*100)/100,
  t,peak,inoc:Math.round(inoc*1000)/1000,real:Math.round(realYears*((F.real.man)||0)),mates:{},src:spec.src||'drawn',asOf:0,key,ver:0};
}
/* His record: carried (a campaign's), dressed (a drill's or the harness's), or drawn now from who he is. */
P.cqbOf=function(u     ){
 if(!u||u.zombie||u.vehicle||u.drillTarget)return null;
 const p=this.ensurePerson?this.ensurePerson(u):u.person;
 if(!p)return null;
 if(p.cqb&&p.cqb.v===1&&p.cqb.rev===KM.rev&&Array.isArray(p.cqb.t))return p.cqb;
 const f=this.cqbForceOf(u);if(!f)return null;
 const key=personKey(this,u);
 return p.cqb=build(this,u,{...f,src:'drawn'},key);
};

/* What his record gives him now: k (decayed by time) and a (rooms drilled, decayed), per tenet. Cached by the record's
   own version: within a battle neither changes unless he practises. */
const KNOW=new WeakMap();
function knowOf(rec     ){
 let c=KNOW.get(rec);
 if(c&&c.ver===rec.ver)return c;
 const ke=new Array(NT),a=new Array(NT);
 for(let i=0;i<NT;i++){
  const k=rec.t[i*4],N=rec.t[i*4+2],d=Math.max(0,rec.t[i*4+3]),g=S.cqbTenets[i].group;
  ke[i]=k*(KM.keep+(1-KM.keep)*DM.exp(-d/KM.forget));
  const tau=KM.tau0[g]*(1+.5*DM.ln(1+N/KM.N0));
  const Ne=N*(KM.floor+(1-KM.floor)*DM.exp(-d/tau));
  a[i]=1-pw(1+Ne/KM.N0,-KM.alpha);
 }
 KNOW.set(rec,c={ver:rec.ver,ke,a});
 return c;
}

/* ---- fear: one stress load ------------------------------------------------------------------------------------------ */
const on=()=>KM.on===true;
P.cqbStressParts=function(u     ){
 if(!u||!on())return{s:0,B:0,St:0,Fa:0};
 const bpm=this.arousalBpm?this.arousalBpm(u):0;
 const B=clamp((bpm-KM.bpm[0])/KM.bpm[1],0,1);
 const rec=this.cqbOf(u),inoc=rec?rec.inoc:0;
 let St=0;
 /* The startle (KIT's, from Stage 2, in the reserved fields) and the surprise (a figure first seen close that his read did
    not predict; a friend hit beside him), each fading at its own pace. */
 if(u._startleAt!=null&&u._startleMag>0){const tau=KM.startleTau[0]+KM.startleTau[1]*(1-inoc),dt=this.time-u._startleAt;if(dt>=0)St=u._startleMag*DM.exp(-dt/tau);}
 if(u._surpriseAt!=null&&u._surpriseMag>0){const tau=KM.surpriseTau[0]+KM.surpriseTau[1]*(1-inoc),dt=this.time-u._surpriseAt;if(dt>=0)St=Math.max(St,u._surpriseMag*DM.exp(-dt/tau));}
 const Fa=clamp(u.fatigue||0,0,1);
 return{s:clamp(B+KM.startle*St+KM.fatigue*Fa,0,1),B,St,Fa};
};
/* A surprise: recorded as a startle of its own kind (§7.2). mag 0..1. */
P.cqbSurprise=function(u     ,mag     ){
 if(!u||!on())return;
 const now=this.cqbStressParts(u).St;
 u._surpriseAt=this.time;u._surpriseMag=clamp(Math.max(mag??1,now),0,1);
 if(u._cqbK)u._cqbK.t=-1;
};
/* His load and what it leaves him of every tenet, once a moment. */
function stateOf(sim     ,u     ){
 let c=u._cqbK;
 if(c&&c.t===sim.time)return c;
 const rec=sim.cqbOf(u);
 if(!c)c=u._cqbK={t:0,s:0,rec:null,A:new Array(NT),w:null};
 c.t=sim.time;c.rec=rec;c.w=null;
 if(!rec){c.s=0;for(let i=0;i<NT;i++)c.A[i]=0;return c;}
 const s=sim.cqbStressParts(u).s,K0=knowOf(rec);
 c.s=s;
 for(let i=0;i<NT;i++){const a=K0.a[i];c.A[i]=K0.ke[i]*(a+(1-a)*(1-s));}
 return c;
}
P.cqbStress=function(u     ){if(!u||!on())return 0;return stateOf(this,u).s;};
const ix=(key     )=>typeof key==='number'?key:IDX[key];
/* What he can use of a tenet now. */
P.cqbAvail=function(u     ,tenet     ){
 if(!on())return 1;
 const i=ix(tenet);if(i==null||!u)return 0;
 return stateOf(this,u).A[i];
};
/* How automatic it is, and what he knows of it (neither moved by fear). */
P.cqbAuto=function(u     ,tenet     ){
 if(!on())return 1;
 const i=ix(tenet),rec=u?this.cqbOf(u):null;if(i==null||!rec)return 0;
 return knowOf(rec).a[i];
};
P.cqbKnows=function(u     ,tenet     ){
 if(!on())return 1;
 const i=ix(tenet),rec=u?this.cqbOf(u):null;if(i==null||!rec)return 0;
 return knowOf(rec).ke[i];
};

/* ---- time: practice, age, familiarity ------------------------------------------------------------------------------- */
function ageOf(sim     ,u     ){
 if(u&&u.pid!=null&&sim.town&&sim.town.reg&&sim.town.reg.persons&&sim.town.reg.persons.age)return sim.town.reg.persons.age[u.pid];
 const p=sim.ensurePerson?sim.ensurePerson(u):u&&u.person;
 if(p&&p.age)return p.age;
 return sim.heartOf?sim.heartOf(u).age:28;
}
/* A fifty-year-old veteran is a little slower than he was: choice more than simple reaction. */
P.cqbAgeFactor=function(u     ,kind     ){
 if(!on()||!u)return 1;
 const A=KM.age[kind==='simple'?'simple':'choice'],age=ageOf(this,u);
 return 1+A[1]*Math.max(0,age-A[0]);
};
/* Familiarity with a mate: rooms done together, seeded from time in the same section and buddy pairs. */
P.cqbFam=function(u     ,v     ){
 if(!on())return 1;
 if(KM.familiarity===false||!u||!v||u===v)return 0;
 const a=this.cqbOf(u),b=this.cqbOf(v);if(!a||!b)return 0;
 let R=a.mates[b.key];
 if(R==null){
  R=0;
  if(u.squad!=null&&u.squad===v.squad){
   const nt=(r     )=>r.t[IDX.heels*4+2]||0;
   R=Math.min(nt(a),nt(b))*.3;
   const pu=this.ensurePerson?this.ensurePerson(u):u.person;
   if(pu&&pu.buddyId===v.id)R+=30;
  }
  R=Math.round(R);
 }
 return R/(R+KM.fam.R0);
};
/* Rooms done together: every pair's count rises (at most twelve mates kept). */
P.cqbRoomTogether=function(men     ){
 if(!on()||KM.familiarity===false||KM.learn===false)return;
 const recs=men.map((u     )=>this.cqbOf(u)).filter(Boolean);
 for(const a of recs)for(const b of recs){
  if(a===b)continue;
  if(a.mates[b.key]==null){
   const keys=Object.keys(a.mates);
   if(keys.length>=12){let lo=keys[0];for(const k of keys)if(a.mates[k]<a.mates[lo])lo=k;delete a.mates[lo];}
   a.mates[b.key]=0;
  }
  a.mates[b.key]++;
 }
};
/* Practice (Stage 1 records rooms done): ΔN = quality · learning · attention · savings (§7.7). An instructed drill is
   quality 1, a real room .7 (no feedback). "Stress is not a teacher": attention as experience.js reads it. */
P.cqbPractise=function(u     ,keys     ,quality     ,real     ){
 if(!on()||KM.learn===false)return;
 const rec=this.cqbOf(u);if(!rec)return;
 const t=this.talentOf?this.talentOf(u):null,learning=t?t.learning:1;
 const p=this.ensurePerson?this.ensurePerson(u):u.person;
 const attention=clamp(1.1-.9*Math.max(p&&p.stress||0,this.cqbStress(u)),.15,1);
 for(const key of keys||[]){
  const i=ix(key);if(i==null||!(rec.t[i*4]>0))continue;
  const N=rec.t[i*4+2],pk=rec.peak[i];
  const savings=1+2*Math.max(0,pk-N)/(pk+KM.N0);
  rec.t[i*4+2]=Math.round((N+(quality??1)*learning*attention*savings)*10)/10;
  rec.t[i*4+3]=0;
  if(rec.t[i*4+2]>pk)rec.peak[i]=rec.t[i*4+2];
 }
 if(real)rec.real++;
 rec.ver++;
 if(u._cqbK)u._cqbK.t=-1;
};
/* Inoculation: a real room under fire 1, shot at indoors .5, a force-on-force room .3, a lane stand with thunderflashes
   .15 (Saunders et al. 1996; Oudejans 2008). */
P.cqbInoculate=function(u     ,e     ){
 if(!on()||KM.learn===false)return;
 const rec=this.cqbOf(u);if(!rec)return;
 rec.inoc=Math.round((1-(1-rec.inoc)*DM.exp(-(e||0)/KM.inocI0))*1000)/1000;
 rec.ver++;
};

/* ---- the races (§7.3) -------------------------------------------------------------------------------------------- */
/* The plain reaction to a cue by its sense (doctrine §17): touch, sight (slower in the dark), or a call (its air time
   first). */
P.cqbSensed=function(u     ,sense     ,o     ){
 const A=this.cqbAgeFactor(u,'simple');
 if(sense==='touch')return KM.sense.touch*A;
 if(sense==='sound')return((o&&o.air)||0)+KM.sense.sound*A;
 return KM.sense.sight*(1+KM.sense.dark*clamp((o&&o.dark)||0,0,1))*A;
};
/* His practised time for a reaction tenet: τ(a) = τ∞ + (τ1 − τ∞)·(1 − a); shorter with a familiar mate for team tenets. */
P.cqbTau=function(u     ,tenet     ,mate     ){
 const i=ix(tenet),T0=i!=null?S.cqbTenets[i]:null;
 if(!T0||!T0.lat)return 0;
 if(!on())return T0.lat[1];
 const a=this.cqbAuto(u,i);
 let tau=T0.lat[1]+(T0.lat[0]-T0.lat[1])*(1-a);
 if(T0.layer==='team'&&mate)tau*=1-KM.fam.most*this.cqbFam(u,mate);
 return tau*this.cqbAgeFactor(u,'choice');
};
/* The trained cue alone: how long after it he acts (Infinity when he does not know it at all). */
P.cqbLatency=function(u     ,tenet     ,mate     ){
 const A=this.cqbAvail(u,tenet);
 return A>0?this.cqbTau(u,tenet,mate)/A:Infinity;
};
/* The general race, all cues known: E(t) = Σ w_c · max(0, t − (at_c + r_c)) / τ; the moment E reaches 1, and the cue that
   carried most of it. cues: [{at, w, sense, air, dark, kind}]. */
P.cqbRace=function(u     ,cues     ,tau     ){
 const L=[];
 for(const c of cues||[]){if(!(c&&c.w>0)||c.at==null||!isFinite(c.at))continue;L.push({s:c.at+this.cqbSensed(u,c.sense||'sight',c),w:c.w,kind:c.kind||null});}
 if(!L.length)return{at:Infinity,by:null};
 L.sort((a,b)=>a.s-b.s||b.w-a.w);
 tau=Math.max(1e-3,tau||1e-3);
 let E=0,W=0,t=L[0].s,j=0;
 while(true){
  while(j<L.length&&L[j].s<=t){W+=L[j].w;j++;}
  const next=j<L.length?L[j].s:Infinity;
  const need=(1-E)*tau/W;
  if(t+need<=next){
   const at=t+need;let by=null,bw=-1;
   for(const c of L)if(c.s<at){const part=c.w*(at-c.s);if(part>bw){bw=part;by=c.kind;}}
   KM.stats.races++;
   return{at,by};
  }
  E+=W*(next-t)/tau;t=next;
 }
};
/* The go cue at the door (heels, §7.3). o: {moved (the man ahead moved), touch (felt within 0.6 m), through (he is through
   and unhurt), dark}. The trained cue is the man ahead moving; the calm naive cue is his being through and all right; the
   frightened naive cue is "go with him", same side, clinging (affiliation: Mawson 2005; Schachter 1959). */
P.cqbGoAt=function(u     ,ahead     ,o     ){
 o=o||{};
 const A=this.cqbAvail(u,'heels'),s=this.cqbStress(u),As=this.cqbAvail(u,'stack');
 const tau=Math.max(.05,this.cqbTau(u,'heels',ahead));
 const sense=o.touch?'touch':'sight';
 const cues=[{at:o.moved,w:A,sense,dark:o.dark,kind:'trained'},
  {at:o.through,w:(1-A)*(1-s),sense:'sight',dark:o.dark,kind:'calm'},
  {at:o.moved,w:(1-A)*s*(1-As),sense,dark:o.dark,kind:'cling'}];
 const r=this.cqbRace(u,cues,tau);
 return{at:r.at,by:r.by,cling:r.by==='cling'};
};
/* The doorway decision (§7.3): T(n) = t0 + b(a)·log2(n + 1) over what is newly in view less what his read from outside
   already covered, plus surprises; evidence drifts at (1 − s·(1 − a)) / T; the share of T with his feet stopped is
   1 − A_funnel (Beilock et al. 2002). a is the automaticity of outside, funnel and corner. */
P.cqbDecide=function(u     ,nNew     ,nPre     ,nUnexpected     ){
 const n=Math.max(0,(nNew||0)-(nPre||0))+Math.max(0,nUnexpected||0);
 if(!on()){const T=KM.t0+KM.slope[0]*log2(n+1);return{n,T,drift:1/T,stationary:0,a:1,s:0,frozen:false};}
 const a=(this.cqbAuto(u,'outside')+this.cqbAuto(u,'funnel')+this.cqbAuto(u,'corner'))/3;
 const s=this.cqbStress(u);
 const T=KM.t0*this.cqbAgeFactor(u,'simple')+(KM.slope[0]+KM.slope[1]*(1-a))*this.cqbAgeFactor(u,'choice')*log2(n+1);
 const drift=(1-s*(1-a))/T;
 return{n,T,drift,stationary:1-this.cqbAvail(u,'funnel'),a,s,frozen:drift*T<KM.frozenBelow};
};
/* A race run step by step, for a decision whose cues arrive while it runs (the doorway, and anything else that can
   freeze). R = P.cqbRaceBegin(u, 'doorway', {n}) ; each step P.cqbRaceStep(u, R, dt) until it returns true ; a cue as it
   reaches him: P.cqbRaceCue(u, R, kind, {sense, air}) — 'touch', 'command' ("MOVE!", a one-alternative order), 'shot',
   'hit', 'threat' (the threat acting). A cue narrows him to one alternative and adds its own drift, which fear does not
   scale: that is what ends a freeze (Roelofs 2017). So does his heart coming down, through s, every step. The race is
   LABELLED frozen while its drift is under a quarter of his calm drift; the label changes nothing. */
P.cqbRaceBegin=function(u     ,kind     ,o     ){
 o=o||{};
 return{kind:kind||'doorway',t0:this.time,E:0,n:o.n??1,nPre:o.nPre||0,nUn:o.nUnexpected||0,cues:[],done:false,at:null,frozen:false,frozenAt:null,
  endedBy:null,stationary:null,by:null};
};
P.cqbRaceCue=function(u     ,R     ,kind     ,o     ){
 if(!R||R.done)return;
 const sense=o&&o.sense||(kind==='touch'?'touch':kind==='command'?'sound':'sight');
 R.cues.push({kind,from:this.time+this.cqbSensed(u,sense,o)});
 R.n=1;R.nPre=0;R.nUn=0;
};
P.cqbRaceStep=function(u     ,R     ,dt     ){
 if(!R||R.done)return true;
 const D=this.cqbDecide(u,R.n,R.nPre,R.nUn);
 if(R.stationary==null)R.stationary=D.stationary;
 let drift=D.drift,cue=0,by=null;
 if(R.cues.length){
  const T1=this.cqbDecide(u,0,0,0).T;
  for(const c of R.cues)if(this.time>=c.from){cue+=1/T1;by=c.kind;}
 }
 const calm=on()?1/(KM.t0+(KM.slope[0]+KM.slope[1]*(1-D.a))*log2(R.n+1)):drift;
 const frozen=drift+cue<KM.frozenBelow*calm;
 if(frozen&&!R.frozen){R.frozen=true;R.frozenAt=this.time;KM.stats.freezes++;this.cqbEmit&&this.cqbEmit('cqb:freeze',u.id,R.kind);}
 else if(!frozen&&R.frozen){R.frozen=false;R.endedBy=by||'calmer';KM.stats.ends++;this.cqbEmit&&this.cqbEmit('cqb:freeze-end',u.id,R.endedBy);}
 R.E+=(drift+cue)*dt;
 if(R.E>=1){R.done=true;R.at=this.time;R.by=cue>drift?by:'read';if(R.frozen){R.frozen=false;R.endedBy=R.by;KM.stats.ends++;this.cqbEmit&&this.cqbEmit('cqb:freeze-end',u.id,R.by);}return true;}
 return false;
};

/* ---- the weights handed to the core (§7.5) ------------------------------------------------------------------------
   Drilled against naive, mixed by A, cached per man per moment. The naive danger weights are "what frightens rather than
   what is dangerous": the deep and the dark high, beside and behind the door and low behind furniture low. */
const NAIVE_DANGER     ={hardCorner:.2,behindLeaf:.05,lowBehind:.1,leg:.5,concealed:.3,seesUs:.5,nearOpening:.4,window:.3,deep:1,dark:1,centre:.8,salient:1};
S.cqbNaiveDanger=NAIVE_DANGER;
/* Which tenet mixes which feature. */
const FEATURE_BY     ={hardCorner:'corner',behindLeaf:'deadspace',lowBehind:'deadspace',leg:'deadspace',concealed:'deadspace',seesUs:'corner',nearOpening:'corner',
 window:'deadspace',deep:'corner',dark:'deadspace',centre:'corner',salient:'corner'};
P.cqbWeights=function(u     ){
 if(!on()||!u)return S.cqbDrilledWeights;
 const c=stateOf(this,u);
 if(c.w)return c.w;
 const A=(k     )=>c.A[IDX[k]],D=S.cqbDrilledWeights,s=c.s;
 const danger     ={};
 for(const f of S.cqbFeatures){const a=A(FEATURE_BY[f]||'corner');danger[f]=a*D.danger[f]+(1-a)*NAIVE_DANGER[f];}
 const Ah=A('hands');
 c.w={
  danger,
  tolerance:.02+.2*(1-A('deadspace')),
  point:{exposure:A('wall'),doorLine:A('wall'),friendLine:A('muzzle'),ownSector:A('sectors'),centrality:1-A('wall'),follow:1-A('opposite'),
   affiliation:s*(1-A('stack'))},
  lightCost:A('light'),
  readK:1.35-.6*Ah,
  /* FORCES' parts of SEE's identification (Stage 2 reads them): the criterion holds under fear for a man with `hands`. */
  criterion:clamp(.5+.35*Ah-.3*s*(1-Ah),.15,.9),
  muzzleLead:A('corner')*A('sectors'),
  salienceGain:1+.5*s,
  forced:A('funnel'),
  s
 };
 return c.w;
};

/* ---- views of the record ------------------------------------------------------------------------------------------ */
/* FLOW's and SEE's view: every tenet's A, a and k now, by name. */
P.cqbKnowOf=function(u     ){
 if(!on()||!u)return null;
 const c=stateOf(this,u),rec=c.rec;if(!rec)return null;
 const K0=knowOf(rec),A     ={},a     ={},k     ={};
 for(const t of S.cqbTenets){A[t.key]=c.A[t.i];a[t.key]=K0.a[t.i];k[t.key]=K0.ke[t.i];}
 return{force:rec.force,era:rec.era,arch:rec.arch,inoc:rec.inoc,s:c.s,A,a,k};
};
const knowsWord=(x     )=>x>=.85?'thoroughly':x>=.65?'well':x>=.4?'in part':x>=.15?'a little':'not at all';
const drillWord=(x     )=>x>=.85?'until it is automatic':x>=.6?'often':x>=.35?'now and then':x>=.1?'rarely':'never';
/* In plain words, for the card, the inspector and the Director. */
P.cqbDescribe=function(u     ){
 if(!on()||!u)return'';
 const rec=this.cqbOf(u);if(!rec)return'';
 const K0=knowOf(rec),C=CUR[rec.base||rec.force]||CUR.civ;
 const arch=rec.arch&&S.cqbArchetypes[rec.arch];
 const who=arch?arch.label:(C.label+(rec.years>=1?', '+Math.round(rec.years)+' years':''));
 const avg=(layer     ,f     )=>{let n=0,x=0;for(const t of S.cqbTenets)if(t.layer===layer&&rec.t[t.i*4]>0){x+=f(t.i);n++;}return n?x/n:0;};
 const km=avg('man',(i     )=>K0.ke[i]),am=avg('man',(i     )=>K0.a[i]),kt=avg('team',(i     )=>K0.ke[i]),at=avg('team',(i     )=>K0.a[i]);
 if(km<.05&&kt<.05)return who+': knows nothing of clearing rooms; under fear he will do what people do.';
 const stale=S.cqbTenets.filter((t     )=>t.layer==='team'&&rec.t[t.i*4]>0).some((t     )=>rec.t[t.i*4+3]>270);
 let best=null,bv=-1;for(const t of S.cqbTenets){const v=K0.ke[t.i]*K0.a[t.i];if(v>bv){bv=v;best=t.key;}}
 return who+': knows the room drill '+knowsWord(km)+' and has drilled it '+drillWord(am)+'; the team drill '+(kt<.05?'not at all':knowsWord(kt)+', drilled '+drillWord(at))+
  (stale?' (months since a team room)':'')+'; his best: '+best+(rec.inoc>=.4?'; steady under fire.':rec.inoc<.1?'; never been shot at in a building.':'.');
};

/* ---- dressing: the harness's who= and the drills' men (CQB2.md §11.1) ---------------------------------------------
   who: a level (CIV, POL, I44, I66, INF, ELITE), 'continuum:N', an archetype key, or {arch | force, years, era, out,
   realYears, inoc, faction}. key: the person key his record is drawn from (the same man every run). */
P.cqbDress=function(u     ,who     ,key     ){
 if(!on()||!u)return null;
 const p=this.ensurePerson?this.ensurePerson(u):u.person;if(!p)return null;
 key=key||personKey(this,u);
 let spec=null;
 if(who&&typeof who==='object'){
  const a=who.arch&&S.cqbArchetypes[who.arch];
  spec={...(a||{}),...who,arch:who.arch||null,force:who.force||(a&&a.force)||'civ'};
 }else{
  let w=String(who||'INF'),arch=null;
  if(w.startsWith('continuum:')){const n=Math.abs(parseInt(w.slice(10),10)||0);arch=S.cqbArchetypeOrder[n%S.cqbArchetypeOrder.length];}
  else if(S.cqbLevels[w]!=null){
   const L=S.cqbLevels[w];
   if(Array.isArray(L)){const m=/(\d+)$/.exec(key);arch=L[(m?+m[1]:0)%L.length];}
   else arch=L;
   /* ELITE: special forces for a section, eight-year SWAT for a pair or a man alone. */
   if(w==='ELITE'&&u.squad!=null&&this.units.filter((v     )=>v.squad===u.squad&&v.alive&&!v.zombie).length>=3)arch='sf';
  }else if(S.cqbArchetypes[w])arch=w;
  if(!arch)return null;
  const a=S.cqbArchetypes[arch];
  spec={...a,arch,faction:w==='INF'?'coalition':null};
 }
 if(spec.force==='civVet'&&!spec.base)spec.base='infModern';
 if(!spec.era)spec.era=spec.force==='inf1944'?'1944':spec.force==='infCold'?'cold':'modern';
 KM.stats.dressed++;
 p.cqb=build(this,u,{...spec,src:'dressed'},key);
 if(u._cqbK)u._cqbK.t=-1;
 return p.cqb;
};

if(S.soldierShape)S.soldierShape.fields.push('_cqbK','_surpriseAt','_surpriseMag');
})();
