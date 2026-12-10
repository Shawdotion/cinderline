/* GENERATED from src/horde.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Horde 7.0.5 — a horde coming in from one side of the town, and the time before it gets here.

   THE SITUATION. A town (district-gen.js draws it from the seed, at the size asked for), a few people or a platoon in the
   middle of it, and a horde of the infected walking towards it across the country from one side: hundreds or thousands,
   strung out over hundreds of metres, the fast ones ahead. Nothing about the horde is a wave or a timer. It is rows of
   the county (horde-county.js) at a real distance, each walking at its own speed, coming in at the road mouths on that
   side, and on the map each is a row of the store (z-store.js) with its own mind (infected-mind.js): it walks on across
   the town the way it was going, and what it hears and what it sees draws it. A horde that meets nobody it notices goes
   on across the town and out of the far side, and is gone.

   THE TIME BEFORE IT. The defenders have what the horde's distance gives them: the player chooses how long until the
   first of them (the fast ones) reach the edge of the town; the body of it comes after. In that time their leader reads
   the ground and they get ready: a building to hold, its doors and windows barred with what is in it (holdout.js carries
   and places it), a line outside in front of it with wire and mines where they brought them, and a way back in for the
   line. What the leader knows sets how well he does it, and nothing else does.

   THE READING (P.hordeRead). Every building he can look at in the time — what is near him if he knows nothing, a few
   hundred metres round if he knows to look — is measured from the ground as it stands: its outer doors and its windows
   (the infected come in at a low window as at a door: traverse.js), its room for them, the field of fire from its
   windows over the way the horde comes, a door on the far side to go out by, the furniture in it to bar with, the walk,
   and whether it stands right at the edge they will come in by. He weighs what he knows to weigh. Everybody weighs being
   near and a building big enough, and a man who knows nothing is drawn to a big one because it feels safe (a school has
   thirty windows). Counting the doors comes early, the windows later, the field of fire and the way out with training,
   the furniture and how many openings a man can hold last. Nobody misjudges by chance: a man is wrong where he does not
   know what to look at.

   THE POSTS (P.hordeKeepPlan, in the holdout's own records). A trained leader posts a man at a window on every side that
   has one and the rest on the side they come from, keeps a few back in an inner room to go where it breaks, bars every
   door and the windows nobody holds, a low piece under the windows that are held, the way out barred so that it can be
   opened, the lights out, a man on watch first. An untrained one puts everybody at the windows facing the way they will
   come, the others crowded in behind them, bars the door nearest the trouble and another opening only when somebody sees
   one of them at it (the holdout's naive method, carried over to windows): the forgotten kitchen window is not scripted,
   it is what nobody thought of. Between them is everybody, by the same weights.

   THE LINE (a trained leader, six men or more): posts behind the cover in front of the building — cars, garden walls,
   rubble, containers — facing the way, wire across the way in front of it and mines in front of that where the kit has
   them, laid by the men in the time it takes. It falls back into the building when the leader judges it cannot stop what
   is coming before it closes: a trained man early, by the numbers he can see; one less trained when they are on it. The
   door it goes in by is barred and opened again ready, and barred behind it.

   NOISE. Every shot is heard across the county. A leader who knows it orders the fire held while the horde is only going
   by (FICTION: as the town's infected hear); each man holds it as long as his own discipline lets him, until one of them
   is coming at them or is close. An untrained man shoots at the first one he sees, and the horde comes to the shot.

   S.hordeModel.on is the switch (S.livingSwitches). Nothing outside an outbreak battle with the mission 'horde' is touched
   by it. Deterministic: no Math.random; every variation is a hash of the seed and an id. */
(function(){
'use strict';
if(typeof CinderSim==='undefined')return;
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const OB=S.outbreakModel;if(!OB)return;
const HD=S.hordeModel||(S.hordeModel={on:true});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('hordeModel'))L.push('hordeModel');}
Object.assign(HD,{
 limit:2700,                // s: the battle's clock
 muster:.6,                 // where the defenders are when it starts: this share of the way across from the horde's edge
 live:1000,                 // the horde on the map at once, unless chosen (600-1500); the rest wait at the edge (a bound on cost)
 country:{quiet:0,some:25,many:70},   // infected a km² in the country round about, dormant (STARTING CONDITION)
 /* The herd (FICTION): a loose column, a body every 30 m² or so, across most of the side it comes from; on the move it
    does not settle (its excitation's time constant is long), and it walks on past the far edge. */
 herd:{density:.033,width:[.55,.85],tau:1500,E:.8,beyond:260},
 pass:7,                    // m from the far edge: one still walking the way the horde was going is off the map
 read:{near:60,far:260,detour:1.3,piece:75},   // m he looks round, from a man who knows nothing to one who knows it all; the
                            // walk; s a pair takes to bring and set a piece (EST, measured: 60-90 s)
 /* The work (EST): ten metres of single concertina by two men, from the untrained to the drilled; a mine laid; the wire
    laid in pieces of so many metres. */
 work:{wire:[150,55],mine:[70,25],piece:5},
 line:{min:6,front:[7,38],gap:2.6,wire:16,mines:30,depth:7},
 /* The line's fall back (the leader's judgement): so many within so many metres of the line, or the many he can see
    coming, against the men on it; the magazines a man has left. */
 fall:{close:8,closeShare:.5,near:80,many:[4,1.5],mags:1.5},   // 80 m: the time to get in and bar the door behind them
 hold:{near:[20,40],hunt:150,ours:40},   // m: a man holding fire fires at one this close (by his discipline), or one coming for
                            // one of us (its target within `ours` of him) anywhere within `hunt`
 flat:60,                   // row-seconds pressed into two metres of wire before the bodies have it flat (FICTION)
 build:1.5,                 // a piece set by a man who knows how is so much stronger, at his level (EST)
 spent:.3,                  // a horde with no more than this share of it left in the town, scattered and far off, is spent
 /* (The road out 7.323) THE CITY'S EDGE on country kilometres across: a window of the world with a city's last streets
    at one side, its road out down the middle and the motorway's junction behind the line (country-scale.ts
    W.cityEdgeOf). size: the window's side (m); forward: how far towards the city from the junction the line stands,
    the junction and its slip roads behind it (STARTING CONDITION); road: from the road's middle to the first position
    either side of it, the road itself the tanks'; gap: between positions (m); off: the set piece on its old 520 m
    district. */
 edge:{on:true,size:2000,forward:230,road:11,gap:7.5},
 stats:{battles:0,reads:0,lines:0,fallbacks:0,wire:0,mines:0,rowMines:0,flattened:0,passed:0,standTo:0,held:0}
});
const on=(sim     )=>HD.on===true&&!!(sim&&sim.outbreak&&sim.outbreak.mission==='horde'&&sim.outbreak.hd);
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const ramp=(k     ,a     ,b     )=>clamp((k-a)/(b-a),0,1);
const alive=(u     )=>!!(u&&u.alive&&!u.dead&&!u.editorRemoved&&!u.zombie&&!u.lifted);
const able=(u     )=>alive(u)&&!u.incapacitated;
const lerp=(a     ,b     ,t     )=>a+(b-a)*clamp(t,0,1);

/* ---- who holds it, and with what --------------------------------------------------------------------------------- */
const QUALITY     ={untrained:{label:'Untrained',level:.15},some:{label:'A little',level:.33},trained:{label:'Trained',level:.55},
 veteran:{label:'Veteran',level:.72},elite:{label:'Elite',level:.88}};
S.hordeQuality=QUALITY;
const PLATE={plate:{limit:3300,front:.82,belly:.2,side:.1},helmet:{limit:900,cover:.55}},SOFT={soft:{limit:1416,cover:.55}};
/* Each man takes the next list down the kit's column: his long gun first, then a sidearm. doc is what the kind was ever
   taught of holding a place (a reservist once, a rifleman often); the quality sets how well each man does all of it. */
S.hordeDefenders={
 survivors:{label:'Survivors',n:8,max:30,q:'some',doc:0,horde:80,faction:'militia',civvy:true,arch:['civ','civGun','civGun','civ','civVet'],
  kits:{light:{guns:[['r870'],['glock17'],['sw686'],['hunting308'],['m1911a1']],mags:.7,frag:0,timber:0},
   standard:{guns:[['r870','glock17'],['hunting308'],['ar15p'],['r870'],['glock17'],['hunting308','sw686']],mags:1,frag:0,timber:6},
   heavy:{guns:[['ar15p','glock17'],['r870','glock17'],['hunting308','m1911a1'],['akm'],['ar15p'],['r870']],mags:1.5,frag:0,timber:12}},
  note:'Townspeople with what they had at home: pump guns, hunting rifles, pistols, a rifle or two. Nobody has done this before; one of them may have, long ago.'},
 police:{label:'Police officers',n:8,max:24,q:'trained',doc:.3,horde:220,faction:'police',arch:['pol12','polRookie','pol12'],armour:SOFT,
  kits:{light:{guns:[['g17'],['g17'],['r870','g17']],mags:.8,frag:0,timber:0},
   standard:{guns:[['m4a1','g17'],['r870','g17'],['g17'],['m4a1','g17']],mags:1,frag:0,timber:4},
   heavy:{guns:[['m4a1','g17'],['m4a1','g17'],['r870','g17'],['m110','g17']],mags:1.6,frag:0,timber:8}},
  note:'Patrol rifles and pump guns from the cars, duty pistols, soft armour. They know buildings and doors, not holding them.'},
 guard:{label:'Guardsmen',n:12,max:40,q:'trained',doc:.55,horde:350,faction:'coalition',arch:['infRecruit','infRegular','infRecruit'],armour:PLATE,
  kits:{light:{guns:[['m4a1'],['m4a1'],['m9']],mags:.7,frag:0,timber:0},
   standard:{guns:[['m4a1'],['m4a1'],['m249'],['m4a1']],mags:1,frag:1,timber:6,wire:2},
   heavy:{guns:[['m4a1'],['m249'],['m4a1'],['m240b'],['m4a1'],['m110']],mags:1.5,frag:2,timber:10,wire:4,mines:8}},
  note:'Reservists: rifles, a light machine gun, a grenade or two, some wire. Trained once, a while ago.'},
 infantry:{label:'Infantry',n:16,max:48,q:'veteran',doc:.75,horde:450,faction:'coalition',arch:['infRegular'],armour:PLATE,
  kits:{light:{guns:[['m4a1'],['m4a1'],['m249']],mags:.8,frag:1,timber:0},
   standard:{guns:[['m4a1'],['m4a1'],['m249'],['m4a1'],['m240b'],['m110']],mags:1,frag:2,timber:8,wire:4,mines:6},
   heavy:{guns:[['m4a1'],['m249'],['m4a1'],['m240b'],['m4a1'],['m110']],mags:1.8,frag:3,timber:14,wire:8,mines:16}},
  note:'A rifle platoon: rifles, light and medium machine guns, a marksman, grenades, wire and mines.'},
 elite:{label:'Special forces',n:8,max:24,q:'elite',doc:.9,horde:300,faction:'coalition',arch:['sf'],armour:PLATE,nvg:true,
  kits:{light:{guns:[['carbineSuppressed','g19'],['carbineSuppressed','g19'],['m249']],mags:.9,frag:1,timber:0},
   standard:{guns:[['carbineSuppressed','g19'],['carbineSuppressed','g19'],['m249','g19'],['m110','g19']],mags:1.2,frag:2,timber:8,wire:4,mines:10},
   heavy:{guns:[['carbineSuppressed','g19'],['m249','g19'],['carbineSuppressed','g19'],['m110','g19'],['m240b','g19']],mags:2,frag:4,timber:14,wire:8,mines:20}},
  note:'Operators: suppressed carbines, goggles, machine guns, a marksman rifle; the most of everything, and the training to use it.'}
};
S.hordeDefenders.army={label:'A rifle company',n:48,max:80,q:'trained',doc:.7,horde:10000,faction:'coalition',arch:['infRegular','infRecruit','infRegular'],armour:PLATE,
 kits:{light:{guns:[['m4a1'],['m4a1'],['m249'],['m4a1']],mags:.8,frag:1,timber:0},
  standard:{guns:[['m4a1'],['m4a1'],['m249'],['m4a1'],['m4a1'],['m240b'],['m4a1'],['m110']],mags:1,frag:2,timber:8},
  heavy:{guns:[['m4a1'],['m249'],['m4a1'],['m240b'],['m4a1'],['m110']],mags:1.5,frag:3,timber:14,wire:8,mines:16}},
 note:'A company of today\'s infantry: rifles, light and medium machine guns, marksmen, grenades. Trained for an enemy that ducks.'};
const KITS={light:'Light: little ammunition, nothing to build with',standard:'What they would have',heavy:'Heavy: more of everything, wire and mines where they have them'};
S.hordeKits=KITS;
const MAPS     ={small:{label:'Small (220 m)',size:220},medium:{label:'Medium (300 m)',size:300},large:{label:'Large (400 m)',size:400},huge:{label:'Very large (520 m)',size:520}};
S.hordeMaps=MAPS;
const GROUNDS=['SHATTERED VILLAGE','TOWN','WALLED DISTRICT','RAIL QUARTER','FACTORY BELT','BURNT TOWN','OPEN FIELDS'];
S.hordeGrounds=GROUNDS;
/* The city's edge (the set piece): the open ground, parks and yards where a town gives out towards a city, a highway
   through it from the city side. A district style of its own (district-gen.js reads the table). */
if(S.districtModel&&S.districtModel.styles&&!S.districtModel.styles['CITY EDGE'])
 S.districtModel.styles['CITY EDGE']={open:.34,park:.2,houses:.2,apartment:.12,office:.06,yard:.08};
/* The kind of horde (FICTION): the slow dead most of all; the town's own mix (outbreak.js), with its runners, which come
   on ahead of the rest at a run and are what overruns a house before it has fired a shot; or a horde of the fast. */
const MIX     ={slow:{label:'The slow dead (walkers, a few crawling)',mix:{walker:.88,crawler:.08,brute:.04}},mixed:{label:'As the town has them (some runners ahead)',mix:null},
 fast:{label:'Many runners',mix:{walker:.45,runner:.35,crawler:.06,brute:.06,screamer:.05,bloater:.03}}};
S.hordeMixes=MIX;
const SIDES=['east','west','north','south'];
const DEF={who:'survivors',n:null,quality:'auto',kit:'standard',horde:null,mix:'slow',side:'random',prep:2,map:'medium',ground:'random',
 timeOfDay:'day',country:'some',live:null,seed:null};
S.hordeDefaults=DEF;
/* What the page and the harness launch: the settings of a battle from its spec. */
S.hordeSettings=function(spec     ,seed     ){
 const s={...DEF,...(spec||{})};
 const K=S.hordeDefenders[s.who]||S.hordeDefenders.survivors;
 s.who=S.hordeDefenders[s.who]?s.who:'survivors';
 s.n=clamp(Math.round(s.n||K.n),1,K.max);
 s.horde=clamp(Math.round(s.horde||K.horde),20,20000);
 s.prep=clamp(+s.prep||DEF.prep,.5,30);s.live=clamp(Math.round(+s.live||HD.live),300,3000);
 const sd=((seed|0)||(s.seed|0)||1)>>>0;
 s.ground=s.ground==='random'||!GROUNDS.includes(s.ground)?GROUNDS[Math.floor(hash(sd,0x6e0)*GROUNDS.length)]:s.ground;
 if(s.variant==='edge'){s.ground='CITY EDGE';if(!SIDES.includes(s.side))s.side='south';}
 if(!SIDES.includes(s.side))s.side=SIDES[Math.floor(hash(sd,0x51de)*4)];
 const size=(MAPS[s.map]||MAPS.medium).size;
 const set     ={mode:'skirmish',scenario:'outbreak',outbreak:{mission:'horde',men:s.n},horde:s,squads:Math.max(3,Math.ceil(s.n/6)),mapSize:size,
  timeOfDay:s.timeOfDay,weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',
  districtStyle:s.ground,compactLayout:'',landingPrep:{},factions:[K.faction,'federation']};
 /* (The road out 7.323) the city's edge is fought on a window of the world: a real city, its road out, the motorway */
 if(s.variant==='edge'&&HD.edge.on===true&&S.compactLayouts&&S.compactLayouts.country){
  set.mapSize=HD.edge.size;set.compactLayout='country';set.groundPlace='cityedge';s.scale=true;}
 return set;
};

/* ---- the mission, as a plug-in of the outbreak's ------------------------------------------------------------------ */
const plugin={
 county:false,     // the county is this file's: the horde and the country round, not the town's 400 a km²
 setup(sim     ,O     ,r     ,men     ,force     ){if(HD.on===true)sim.hordeSetup(O,force);},
 step(sim     ,O     ,dt     ){if(on(sim))sim.hordeStep(O,dt);},
 resolve(sim     ,O     ){if(on(sim))sim.hordeResolve(O);},
 task(sim     ,O     ,team     ){
  if(!on(sim))return undefined;
  if(team!==0)return null;
  const X=O.hd,b=X.keep!=null?sim.buildings[X.keep]:null;
  return{type:'DEFEND',reserve:false,positions:[{id:'keep',x:b?b.x:X.muster.x,y:b?b.y:X.muster.y,owner:0,weight:1,name:'the house',face:X.from}]};
 }
};
OB.missions.horde={title:'The Horde',men:[1,80,8],tod:'day',map:300,density:0,limit:HD.limit,ground:'SHATTERED VILLAGE',hub:false,county:false,
 line:'A horde coming in from one side of the town, and the time before it gets here.',plugin};

/* ---- setting it up ------------------------------------------------------------------------------------------------- */
const SKILLS=['marksmanship','fieldcraft','discipline','composure','leadership','fitness','observation','acquisition','handling','tactics'];
/* A point at share f of the way across from the horde's edge, and share l along it. */
function at(X     ,W     ,H     ,f     ,l     ){const s=X.side;return s==='east'?{x:W*(1-f),y:H*l}:s==='west'?{x:W*f,y:H*l}:s==='north'?{x:W*l,y:H*f}:{x:W*l,y:H*(1-f)};}
/* (The road out 7.323) How far in from the horde's edge a point of the ground is, as a share of the way across. */
function inFrom(side     ,W     ,H     ,p     ){return side==='east'?(W-p.x)/W:side==='west'?p.x/W:side==='north'?p.y/H:(H-p.y)/H;}
P.hordeSetup=function(O     ,force     ){
 const set=S.settings||{},spec={...DEF,...(set.horde||{})};
 const K=S.hordeDefenders[spec.who]||S.hordeDefenders.survivors;
 const kit=K.kits[spec.kit]||K.kits.standard;
 const Q=QUALITY[spec.quality]||QUALITY[K.q];
 const seed=(this.operationSeed||this.seed||1)>>>0;
 const W=this.map.w,H=this.map.h;
 /* (The road out 7.323) at the city's edge the horde comes from the city: the side of the window the city is on */
 const CE=spec.variant==='edge'&&this.countryWorld&&this.countryWorld.edge||null;
 const side=CE?CE.side:SIDES.includes(spec.side)?spec.side:SIDES[Math.floor(hash(seed,0x51de)*4)];
 const dir=side==='east'?{x:-1,y:0}:side==='west'?{x:1,y:0}:side==='north'?{x:0,y:1}:{x:0,y:-1};
 /* ...and everything is laid about the road out: across the side, where the junction is */
 const lat=CE?clamp((side==='north'||side==='south'?CE.junction.x/W:CE.junction.y/H),.2,.8):.5+(hash(seed,0x1a7)-.5)*.3;
 const X     =O.hd={ground:CE,spec,who:spec.who,kitKey:spec.kit,q:Q.level,side,dir,lat,phase:'PREP',standAt:null,leader:null,k:0,read:null,keep:null,hid:null,
  line:null,wire:[],mines:[],events:[],ids:force.map((u     )=>u.id),horde:spec.horde,muster:null,from:null,timber:[],fire:'free',
  herd:null,passed:0,quietSince:null,startRounds:0,rows:null,report:null};
 /* at the city's edge they are where the junction is: the headquarters by the bridge, the line forward of it */
 X.muster=this.standable(at(X,W,H,CE?inFrom(side,W,H,CE.junction):HD.muster,lat),.4);
 X.from=at(X,W,H,-.6,lat);
 HD.stats.battles++;
 /* the men: who they are, what they carry, where they are when it starts */
 force.forEach((u     ,i     )=>{
  this.hordeDress(u,K,kit,Q,i,seed);
  const a=i*2.39996,r=1.2+1.1*Math.sqrt(i);
  const p=this.standable({x:X.muster .x+DM.cos(a)*r,y:X.muster .y+DM.sin(a)*r},.35);
  u.x=p.x;u.y=p.y;u.path=[];u.posture='stand';u.angle=DM.atan2(-dir.y,-dir.x);
 });
 X.startRounds=force.reduce((s     ,u     )=>s+this.hordeRounds(u),0);
 /* A way across the town and round its gardens is a long search: as far as the quiet missions' (outbreak.js). */
 this.pathBudget=Math.max(this.pathBudget||0,OB.searchBudget||36000);
 /* what they brought to build with (timber from a yard) comes with them to the house they choose (below) */
 X.timberN=kit.timber||0;
 /* the leader: the one the rest would follow */
 const lead=force.slice().sort((a     ,c     )=>this.hordeLeadScore(c)-this.hordeLeadScore(a)||a.id-c.id)[0]||null;
 X.leader=lead?lead.id:null;X.k=lead?this.hordeKnow(lead):0;
 this.sectors=[];
 this.rebuildSpatial?.();
 /* his reading, and what they do with it */
 X.read=this.hordeRead(O,force);HD.stats.reads++;
 this.hordePlan(O,force,spec.variant==='edge'?{setPiece:true}:null);
 if(spec.variant==='edge')this.hordeSetPiece(O,force);
 this.operationLimit=HD.limit;
 const lp=lead?this.ensurePerson?.(lead):null;
 this.hordeEvent('start',K.label+', '+force.length+': the horde, '+spec.horde+' of them, is coming from the '+side+'. The first of them in about '+
  (spec.prep<1?Math.round(spec.prep*60)+' seconds':Math.round(spec.prep)+' minutes')+'. '+(lp&&lp.name?lp.name:'The leader')+' looks over the ground.');
};
P.hordeLeadScore=function(u     ){
 const p=this.ensurePerson?this.ensurePerson(u):null;if(!p||!p.skills)return 0;
 const xp=({Civilian:0,Recruit:.08,Regular:.16,Veteran:.26}       )[p.experience]||0;
 return p.skills.leadership+xp+(p.skills.composure||0)*.2;
};
/* What he knows of holding a place: his tactics most, his fieldcraft, his leadership, and what his kind was ever taught. */
P.hordeKnow=function(u     ){
 const p=this.ensurePerson?this.ensurePerson(u):null,sk=p&&p.skills||{};
 return clamp(.5*(sk.tactics||0)+.2*(sk.fieldcraft||0)+.1*(sk.leadership||0)+.2*(u.hdDoc||0),0,1);
};
P.hordeRounds=function(u     ){
 let n=(u.rounds||0)+(u.reserveRounds||0);
 for(const m of u.magazines||[])n+=m.rounds||0;
 return n;
};
P.hordeDress=function(u     ,K     ,kit     ,Q     ,i     ,seed     ){
 const key=(seed*31+i)|0,arch=K.arch[i%K.arch.length];
 const p=this.ensurePerson?this.ensurePerson(u):null;
 const level=clamp(Q.level+(hash(key,1)-.5)*.16,.05,.98);
 if(p){
  p.skills=p.skills||{};
  SKILLS.forEach((k,j)=>{p.skills[k]=clamp(level+(hash(key,j+11)-.5)*.2,.03,.98);});
  /* an old soldier among the townspeople: his tactics and his eye came back with him */
  if(arch==='civVet'){p.skills.tactics=clamp(p.skills.tactics+.3,0,.95);p.skills.fieldcraft=clamp(p.skills.fieldcraft+.2,0,.95);p.skills.marksmanship=clamp(p.skills.marksmanship+.15,0,.95);}
  p.skillsAtStart={...p.skills};
  p.traits={...(p.traits||{}),composure:clamp(level+(hash(key,7)-.5)*.3,.05,.98),discipline:clamp(level+(hash(key,9)-.5)*.2,.05,.98)};
  p.experience=K.civvy?(arch==='civVet'?'Veteran':'Civilian'):level>.8?'Veteran':level>.5?'Regular':'Recruit';
  p.training=K.civvy?(arch==='civVet'?.5:.05):level;p.serviceMonths=K.civvy?(arch==='civVet'?36:0):Math.round(level*120);p.quirks=[];
 }
 u.kitIssued=true;u.faction=K.faction;
 if(this.cqbDress)this.cqbDress(u,arch,'hd-'+seed+'-'+i);
 const guns=kit.guns[i%kit.guns.length];
 if(this.strongholdGuns)this.strongholdGuns(u,guns);
 /* the magazines the kit gives him: fewer with little, more with a lot */
 const f=kit.mags||1;
 if(u.magazines&&u.magazines.length){const want=Math.max(1,Math.round(u.magazines.length*f));const proto=u.magazines[0];
  while(u.magazines.length>want)u.magazines.pop();while(u.magazines.length<want)u.magazines.push({...proto,rounds:proto.size||proto.rounds});this.syncReserve?.(u);}
 else if(u.reserveRounds)u.reserveRounds=Math.max(2,Math.round(u.reserveRounds*f));
 u.grenadeLoad={FRAG:kit.frag||0};u.grenades=kit.frag||0;u.smokeCharges=0;u.noGrenades=!kit.frag;
 u.armour=K.armour?JSON.parse(JSON.stringify(K.armour)):null;u.headgear=K.armour&&K.armour.helmet?'helmet':K.civvy?'bare':'cap';
 u.nightSight=!!K.nvg||!K.civvy&&K.doc>=.5&&(S.settings&&S.settings.timeOfDay)==='night';
 if(K.civvy)u.routine={pose:'walk',unarmed:false,dress:'civilian',face:0};
 u.hdDoc=K.doc;u.hdLevel=level;
 u.roe='free';u.roeOrder='free';u.stanceOrder='auto';u.morale=1;u.suppression=0;u.path=[];u.goal=null;u.slot=null;
};
P.hordeEvent=function(kind     ,text     ){
 const X=this.outbreak&&this.outbreak.hd;if(!X)return;
 X.events.push({t:Math.round(this.time*10)/10,kind,text});if(X.events.length>200)X.events.shift();
 this.log?.('THE HORDE',text);
};

/* ---- the reading ------------------------------------------------------------------------------------------------- */
function inRoom(b     ,x     ,y     ){for(const r of b.rooms||[])if(x>r.x0&&x<r.x1&&y>r.y0&&y<r.y1)return r;return null;}
function insideOf(b     ,o     ){const n=o.axis==='v'?{x:1,y:0}:{x:0,y:1};return inRoom(b,o.x+n.x*.8,o.y+n.y*.8)?n:{x:-n.x,y:-n.y};}
/* The ways in: the outer doors and the windows in the outer walls, each with the way in, the way out, and how squarely it
   faces the way the horde comes (1 straight at it, -1 away). */
P.hordeOpenings=function(b     ,dir     ){
 const doors=(b.doors||[]).filter((d     )=>d.exterior).map((d     )=>({kind:'door',x:d.x,y:d.y,axis:d.axis,w:d.w||1.2}));
 const wins=(b.windows||[]).filter((w     )=>Math.abs(w.x-b.x)>b.w/2-.6||Math.abs(w.y-b.y)>b.d/2-.6).map((w     )=>({kind:'window',x:w.x,y:w.y,axis:w.axis,w:w.w||1.3,room:w.room}));
 for(const o of doors.concat(wins)){o.in=insideOf(b,o);o.out={x:-o.in.x,y:-o.in.y};o.facing=-(o.out.x*dir.x+o.out.y*dir.y);}
 return{doors,wins};
};
/* The field of fire from a window over the way they come: rays out through it, what share of 90 m is clear. */
P.hordeField=function(w     ,dir     ){
 const p={x:w.x+w.in.x*1.2,y:w.y+w.in.y*1.2,z:1.5};
 let sum=0,n=0;
 const base=DM.atan2(w.out.y,w.out.x);
 for(const da of [-.5,-.25,0,.25,.5]){
  const a=base+da,ux=DM.cos(a),uy=DM.sin(a),toward=-(ux*dir.x+uy*dir.y);
  if(toward<=0)continue;
  let clear=0;
  for(const r of [20,45,90]){if(this.ray(p,{x:p.x+ux*r,y:p.y+uy*r,z:1.2}))break;clear=r;}
  sum+=toward*clear/90;n++;
 }
 return n?sum/n:0;
};
P.hordeMeasure=function(b     ,X     ,n     ,men     ){
 const ops=this.hordeOpenings(b,X.dir),m=X.muster;
 let area=0;for(const r of b.rooms)area+=r.area||(r.x1-r.x0)*(r.y1-r.y0);
 let field=0,face=0;
 let ports=0;
 for(const w of ops.wins){if(w.facing>-.2)ports++;if(w.facing>.2){face++;field+=this.hordeField(w,X.dir)*w.facing;}}
 const fur=this.objects.filter((o     )=>o.building===b.id&&o.furniture&&o.hp>0&&!o.barricade).length+(X.timberN||0);
 const openings=ops.doors.length+ops.wins.length;
 /* how far it stands from the edge they come in by */
 const fromEdge=X.side==='east'?this.map.w-(b.x+b.w/2):X.side==='west'?b.x-b.w/2:X.side==='north'?b.y-b.d/2:this.map.h-(b.y+b.d/2);
 const t={
  walk:Math.hypot(b.x-m.x,b.y-m.y)*HD.read.detour,
  cramped:Math.max(0,1-area/(3.5*n)),
  big:clamp(area/(10*n),0,1.5),
  doors:ops.doors.length,windows:ops.wins.length,
  field:clamp(field/3,0,1),face,
  out:ops.doors.some((d     )=>d.facing<-.35)?1:0,
  fur:clamp(fur/Math.max(1,openings*1.2-Math.min(face,n)),0,1),
  hold:Math.max(0,openings/n-1),
  ports:Math.max(0,1-ports/(n*.5)),
  thin:(()=>{const spare=Math.max(0,(X.spec.prep*60-Math.hypot(b.x-m.x,b.y-m.y)*HD.read.detour/1.3))/HD.read.piece*Math.max(1,n/2);
   const open=Math.max(0,openings-Math.min(fur,spare));return Math.max(0,1-n/(2*Math.max(1,open)));})(),
  edge:clamp((70-fromEdge)/35,0,1)
 };
 return{b:b.id,kind:b.kind,material:b.material,area:Math.round(area),openings,ports,t,score:0};
};
/* The weights a man of knowledge k puts on each of those (EST): what he knows to look at, and how much it matters to him. */
S.hordeWeights=function(k     ){
 return{walk:-(1.3-.8*k)/100,cramped:-2,big:.6-.5*k,doors:-ramp(k,.12,.45)*.45,windows:-ramp(k,.3,.65)*.22,field:ramp(k,.35,.7)*2.2,
  face:ramp(k,.25,.55)*.25,out:ramp(k,.5,.8)*.7,fur:ramp(k,.45,.8)*.8,hold:-ramp(k,.45,.8)*1.4,ports:-ramp(k,.4,.75)*1.2,thin:-ramp(k,.45,.8)*2,edge:-ramp(k,.4,.7)*1.5};
};
P.hordeRead=function(O     ,men     ){
 const X=O.hd,k=X.k,n=Math.max(1,men.length),m=X.muster;
 const R=lerp(HD.read.near,HD.read.far,k),Wt=S.hordeWeights(k);
 const cands=[];
 for(const b of this.buildings){
  if(!b.rooms||!b.rooms.length||b.ruined||!(b.doors||[]).some((d     )=>d.exterior))continue;
  if(Math.hypot(b.x-m.x,b.y-m.y)>R+Math.max(b.w,b.d)/2)continue;
  const c=this.hordeMeasure(b,X,n,men);
  let s=0;const parts     ={};
  for(const key in Wt){const v=Wt[key]*(key==='face'?Math.min(c.t.face,n):c.t[key]);parts[key]=v;s+=v;}
  c.score=s;c.parts=parts;cands.push(c);
 }
 cands.sort((a,c)=>c.score-a.score||a.b-c.b);
 return{k,R:Math.round(R),weights:Wt,cands:cands.slice(0,8),seen:cands.length,keep:cands.length?cands[0].b:null};
};
/* The reading in words, for the tally: what he chose and what made it, and what he did not look at. */
S.hordeReadingWords=function(sim     ){
 const X=sim.outbreak&&sim.outbreak.hd;if(!X||!X.read||!X.read.cands.length)return null;
 const c=X.read.cands[0],t=c.t,k=X.k,said=[];
 said.push('the '+(c.kind||'building')+' '+Math.round(t.walk/HD.read.detour)+' m away, '+c.area+' m² of rooms, '+t.doors+' door'+(t.doors===1?'':'s')+' and '+t.windows+' window'+(t.windows===1?'':'s'));
 /* a part is a reason for it where it scores better than the next best did, and against it where worse */
 const c2=X.read.cands[1];
 const rel=Object.entries     (c.parts).map(([key,v])=>[key,v-(c2&&c2.parts?c2.parts[key]||0:0)]);
 const FOR     ={walk:'it is near',cramped:'room for them all',big:'it is big and feels safe',doors:'few doors',windows:'few windows',field:'it looks down the way they will come',face:'windows facing them',
  out:'a door out at the back',fur:'furniture enough to bar it',ports:'windows enough to fight from',hold:'openings enough for every man to hold',edge:'it is not at the edge they come in by',thin:'few ways in for the men there are'};
 const AGAINST     ={walk:'a walk',cramped:'cramped',big:'',doors:'more doors',windows:'more windows',field:'a poorer view of the way',face:'',out:'',fur:'less to bar it with',ports:'fewer windows to fight from',hold:'more openings than men',edge:'near the edge',thin:'more ways in than they can hold'};
 const top=rel.filter(([,v]     )=>v>.03).sort((a     ,b     )=>b[1]-a[1]).slice(0,3).map(([key])=>FOR[key]).filter(Boolean);
 const though=rel.filter(([,v]     )=>v<-.03).sort((a     ,b     )=>a[1]-b[1]).slice(0,2).map(([key])=>AGAINST[key]).filter(Boolean);
 const missed=[];
 if(ramp(k,.3,.65)<.2)missed.push('the windows');if(ramp(k,.35,.7)<.2)missed.push('the field of fire');if(ramp(k,.5,.8)<.2)missed.push('a way out');
 if(ramp(k,.45,.8)<.2)missed.push('how many openings a man can hold');if(ramp(k,.4,.75)<.2)missed.push('windows to fight from');
 return{chose:said[0],why:top,though,missed,looked:X.read.seen,R:X.read.R,k:Math.round(k*100)/100};
};

/* ---- the plan: the house, the posts, the line, the wire and the mines -------------------------------------------- */
P.hordePlan=function(O     ,men     ,opt     ){
 const X=O.hd,k=X.k,dir=X.dir;
 const b=X.read.keep!=null?this.buildings.find((q     )=>q.id===X.read.keep):null;
 if(!b){this.hordeEvent('plan','Nowhere to hold: they stand where they are.');return;}
 X.keep=b.id;
 /* the line: a trained leader with men enough puts some of them out in front, behind what cover there is */
 const n=men.length,lineWanted=k>=.55&&n>=HD.line.min&&!(opt&&opt.setPiece);
 let lineMen=[],spots=[];
 if(lineWanted){
  const ports=this.hordeOpenings(b,dir).wins.filter((w     )=>w.facing>-.2).length;
  const keepN=clamp(ports+1+Math.round(n*.12),2,n-2);
  const want=Math.max(2,n-keepN);
  spots=this.hordeLineSpots(X,b,want);
  if(spots.length>=2&&want>=4){
   /* the machine guns and the best shots go out; the rest hold the house */
   const order=men.slice().sort((a     ,c     )=>((c.weapon==='MG')       )-((a.weapon==='MG')       )||(c.hdLevel||0)-(a.hdLevel||0)||a.id-c.id);
   lineMen=order.slice(0,Math.min(want,spots.length+Math.floor(want/3)));
  }
 }
 /* at the city's edge the house is the headquarters' and the medics' (a tenth of the company): the plan is sized for them */
 const keepMen=opt&&opt.setPiece?men.slice(0,clamp(Math.round(n*.1),2,n)):men.filter((u     )=>!lineMen.includes(u));
 /* the house, in the holdout's own records (holdout.js carries and places; the plan is this file's) */
 const ops=this.hordeOpenings(b,dir);
 const list=this.holdouts||(this.holdouts=[]);
 const id=list.length;
 const doors=ops.doors.concat(ops.wins).map((o     ,i     )=>({i,kind:o.kind,x:o.x,y:o.y,axis:o.axis,w:o.w,exterior:true,in:o.in,out:o.out,facing:o.facing,room:o.room,pieces:[],barred:false,breached:false,maxHp:0}));
 const windows=doors.filter((o     )=>o.kind==='window').map((o     ,j     )=>({i:j,kind:'window',x:o.x,y:o.y,axis:o.axis,room:o.room,in:o.in,out:o.out,post:null,bar:o.i,facing:o.facing}));
 const H     ={id,gid:null,b:b.id,method:'horde',threat:{x:X.from.x,y:X.from.y},members:keepMen.map((u     )=>u.id),doors,windows,posts:[],watcher:null,log:[],
  used:new Set(),said:{},startedAt:this.time,lightsOut:false,horde:true,k,want:[],reserve:[],wayIn:null,wayOut:null,postOrder:[]};
 list.push(H);X.hid=id;
 for(const u of keepMen)u.hold={hid:id,task:null};
 /* the way out, and the way in for the line */
 const ds=doors.filter((o     )=>o.kind==='door');
 const away=ds.slice().sort((a     ,c     )=>a.facing-c.facing||a.i-c.i)[0];
 if(away&&away.facing<-.2&&ramp(k,.5,.8)>0)H.wayOut=away.i;
 if(lineMen.length){const toward=ds.filter((o     )=>o.i!==H.wayOut).sort((a     ,c     )=>c.facing-a.facing||a.i-c.i)[0]||ds[0];H.wayIn=toward?toward.i:null;}
 /* the posts: a trained leader covers every side with windows, then the side they come from; an untrained one the side
    they come from only. A watch first if he knows to post one. */
 const sides=new Map();
 for(const w of windows){const key=Math.round(w.out.x)+','+Math.round(w.out.y);if(!sides.has(key))sides.set(key,[]);sides.get(key).push(w);}
 const byFacing=(a     ,c     )=>c.facing-a.facing||a.i-c.i;
 let order=[];
 const allRound=ramp(k,.4,.75);
 if(allRound>.5&&keepMen.length>=2){
  const firsts=[...sides.values()].map(l=>l.slice().sort(byFacing)[0]).sort(byFacing);
  order=firsts.concat(windows.filter((w     )=>!firsts.includes(w)&&w.facing>-.2).sort(byFacing));
 }else order=windows.filter((w     )=>w.facing>.2).sort(byFacing);
 if(!order.length)order=windows.slice().sort(byFacing);
 H.postOrder=order.map((w     )=>w.i);
 /* how many he keeps back in an inner room to go where it breaks */
 H.reserveN=Math.round(keepMen.length*.25*ramp(k,.5,.85));
 /* what to bar, in order: the doors by the side they come from first (all of them, if he knows to count them), the
    windows nobody will hold (if he knows they are ways in), and a low piece under the held ones (if he knows that too) */
 const held=new Set(order.slice(0,Math.max(0,keepMen.length-H.reserveN)).map((w     )=>w.bar));
 const nearest=(o     )=>Math.hypot(o.x-X.muster.x,o.y-X.muster.y);
 const want=[];
 const doorsToBar=ramp(k,.12,.45)>.5?ds.slice():ds.filter((o     )=>o.facing>.2).sort((a     ,c     )=>c.facing-a.facing).slice(0,1);
 if(!doorsToBar.length&&ds.length)doorsToBar.push(ds.slice().sort((a     ,c     )=>nearest(a)-nearest(c))[0]);
 const ordered=k>=.35?doorsToBar.sort((a     ,c     )=>c.facing-a.facing||a.i-c.i):doorsToBar.sort((a     ,c     )=>nearest(a)-nearest(c)||a.i-c.i);
 for(const o of ordered)want.push({i:o.i,n:o.i===H.wayOut?1:(k>=.45?2:1),kind:'full'});
 if(ramp(k,.3,.65)>.5)for(const o of doors.filter((x     )=>x.kind==='window'&&!held.has(x.i)).sort((a     ,c     )=>c.facing-a.facing||a.i-c.i))want.push({i:o.i,n:1,kind:'full'});
 if(ramp(k,.55,.8)>.5)for(const w of order.slice(0,held.size))want.push({i:w.bar,n:1,kind:'low'});
 H.want=want;
 /* the line's own work and posts */
 if(lineMen.length){
  X.line={men:lineMen.map((u     )=>u.id),spots,fallAt:null,inAt:null,closed:false};
  HD.stats.lines++;
  const kit=(S.hordeDefenders[X.who]||{}).kits?.[X.kitKey]||{};
  const c=spots.reduce((s     ,p     )=>({x:s.x+p.x/spots.length,y:s.y+p.y/spots.length}),{x:0,y:0});
  if(kit.wire)X.wire=this.hordeWireSpec(X,c,kit.wire*10);
  if(kit.mines&&k>=.6)X.mines=this.hordeMineSpec(X,c,kit.mines,X.wire);
  lineMen.forEach((u     ,j     )=>{
   const s=spots[j%spots.length],off=j>=spots.length?{x:dir.y*(1.6*(1+Math.floor(j/spots.length))),y:-dir.x*(1.6*(1+Math.floor(j/spots.length)))}:{x:0,y:0};
   const p=j>=spots.length?this.standable({x:s.x+off.x,y:s.y+off.y},.35):s;
   u.hd={task:null,post:{x:p.x,y:p.y,face:{x:p.x-dir.x*40,y:p.y-dir.y*40},cover:s.cover},line:true};
  });
  /* the work goes to the line's men: two to each piece of wire, then the mines, two by two */
  const pairs       =[];for(let j=0;j<lineMen.length;j+=2)pairs.push(lineMen.slice(j,j+2));
  let pi=0;
  X.wire.forEach((seg     ,j     )=>{const pr       =pairs[pi++%pairs.length];for(const u of pr)(u.hd.jobs||(u.hd.jobs=[])).push({kind:'wire',seg:j});});
  for(let j=0;j<X.mines.length;j++){const pr=pairs[(pi+j)%pairs.length];pr[0].hd.jobs=pr[0].hd.jobs||[];pr[0].hd.jobs.push({kind:'mine',mine:j});}
 }
 X.fire=k>=.55?'hold':'free';
 if(!(opt&&opt.setPiece))this.hordeEvent('plan',this.hordePlanWords(X,b,H));
 else this.hordeEvent('plan','The house behind the line, to fall back on: '+(S.hordeReadingWords(this)||{chose:'a house'}).chose+'.');
};
P.hordePlanWords=function(X     ,b     ,H     ){
 const w=S.hordeReadingWords(this);
 let s='He chooses '+(w?w.chose:'the '+(b.kind||'building'))+(w&&w.why.length?': '+w.why.join(', '):'')+(w&&w.though.length?' (though '+w.though.join(', ')+')':'')+'.';
 if(w&&w.missed.length)s+=' He does not think to count '+w.missed.join(', ')+'.';
 const bars=H.want.filter((x     )=>x.kind==='full').length,lows=H.want.filter((x     )=>x.kind==='low').length;
 s+=' '+(bars?bars+' opening'+(bars===1?'':'s')+' to bar':'Nothing barred')+(lows?', a low piece under '+lows+' of the windows they hold':'')+'.';
 if(X.line)s+=' A line of '+X.line.men.length+' out in front'+(X.wire.length?', wire across the way':'')+(X.mines.length?', '+X.mines.length+' mines':'')+'; back into the house when it cannot hold.';
 if(X.fire==='hold')s+=' Hold your fire while they are only going by.';
 return s;
};
/* Posts behind the cover in front of the house, facing the way: over the top of what a man can shoot over, at the side of
   what he cannot. */
P.hordeLineSpots=function(X     ,b     ,n     ){
 const dir=X.dir,cands=[];
 const hard=new Set(['brick','concrete','steel','sand','stone']);
 for(const o of this.objects){
  if(!(o.hp>0)||o.building!=null||o.furniture||o.leaf||o.hdTimber||!o.h||o.h<.8||o.h>2.8)continue;
  const dx=o.x-b.x,dy=o.y-b.y,ahead=-(dx*dir.x+dy*dir.y),lat=dx*dir.y-dy*dir.x;
  if(ahead<HD.line.front[0]+Math.max(b.w,b.d)/2||ahead>HD.line.front[1]+Math.max(b.w,b.d)/2)continue;
  if(Math.abs(lat)>Math.max(b.w,b.d)*.5+22)continue;
  const ext=Math.abs(dir.x)>.5?o.w/2:o.d/2,side=Math.abs(dir.x)>.5?o.d/2:o.w/2;
  let p;
  if(o.h<=1.45)p={x:o.x+dir.x*(ext+.6),y:o.y+dir.y*(ext+.6)};
  else{const s=lat>0?-1:1;p={x:o.x+dir.x*(ext*.3)+s*dir.y*(side+.6),y:o.y+dir.y*(ext*.3)-s*dir.x*(side+.6)};}
  p=this.standable(p,.35);
  if(this.blocked(p.x,p.y,.3)||inRoom(b,p.x,p.y)||Math.min(p.x,p.y,this.map.w-p.x,this.map.h-p.y)<6)continue;
  let clear=0;
  for(const r of [15,30,50]){if(this.ray({x:p.x,y:p.y,z:1.5},{x:p.x-dir.x*r,y:p.y-dir.y*r,z:1.2},o))break;clear=r;}
  if(clear<15)continue;
  cands.push({x:p.x,y:p.y,cover:o.id,score:clear/50+(hard.has(o.material)?.5:.2)-ahead/90});
 }
 cands.sort((a,c)=>c.score-a.score||a.x-c.x||a.y-c.y);
 const out       =[];
 for(const c of cands){if(out.length>=n)break;if(out.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<HD.line.gap))continue;out.push(c);}
 return out;
};
/* Wire across the way in front of the line: from the line's middle, out to each side until a wall or a building stops it,
   no longer than the wire they brought, in pieces laid one at a time. */
P.hordeWireSpec=function(X     ,c     ,metres     ){
 const dir=X.dir,px={x:dir.y,y:-dir.x};
 const mid={x:c.x-dir.x*HD.line.wire,y:c.y-dir.y*HD.line.wire};
 /* past a car or a heap of rubble, as wire is run; it ends at a building, a long wall, or the edge */
 const reach=(s     )=>{let L=0,run=0;for(let d=1;d<=30;d++){const q={x:mid.x+px.x*s*d,y:mid.y+px.y*s*d};if(q.x<3||q.y<3||q.x>this.map.w-3||q.y>this.map.h-3)break;
  if(this.blocked(Math.round(q.x),Math.round(q.y),.4)){if(++run>=3)break;}else{run=0;L=d;}}return L;};
 let a=reach(1),b=reach(-1);
 while(a+b>metres){if(a>b)a--;else b--;}
 if(a+b<4)return[];
 const out=[],piece=HD.work.piece;
 for(let t=-b;t<a;t+=piece){const t1=Math.min(a,t+piece);const seg     ={x1:mid.x+px.x*t,y1:mid.y+px.y*t,x2:mid.x+px.x*t1,y2:mid.y+px.y*t1,laid:false,by:null};
  const m={x:(seg.x1+seg.x2)/2+dir.x*1.2,y:(seg.y1+seg.y2)/2+dir.y*1.2};seg.at=this.standable(m,.3);
  if(this.hordeReach(c,seg.at))out.push(seg);}
 return out;
};
/* Can a man get from a to b on foot (the route search, as a man of ours)? */
P.hordeReach=function(a     ,b     ){
 if(Math.hypot(a.x-b.x,a.y-b.y)<1.5)return true;
 const p=this.pathTo({x:Math.round(a.x),y:Math.round(a.y),team:0,id:-1},{x:Math.round(b.x),y:Math.round(b.y)});
 if(!p||!p.length)return false;
 const e=p[p.length-1];return Math.hypot(e.x-b.x,e.y-b.y)<2;
};
/* Mines in front of the wire, staggered across the way. */
P.hordeMineSpec=function(X     ,c     ,count     ,wire     ){
 const dir=X.dir,px={x:dir.y,y:-dir.x};
 const mid={x:c.x-dir.x*HD.line.mines,y:c.y-dir.y*HD.line.mines};
 const L=wire.length?wire.reduce((s     ,w     )=>s+Math.hypot(w.x2-w.x1,w.y2-w.y1),0):20;
 const out=[];
 for(let j=0;j<count;j++){
  const t=((j+.5)/count-.5)*L,d=((j%3)-1)*HD.line.depth/3;
  const p={x:mid.x+px.x*t-dir.x*d,y:mid.y+px.y*t-dir.y*d};
  if(this.blocked(Math.round(p.x),Math.round(p.y),.3))continue;
  /* he lays it from a metre on his own side of it, and never walks back over one he has laid */
  const kneel=this.standable({x:p.x+dir.x*1.1,y:p.y+dir.y*1.1},.3);
  if(Math.hypot(kneel.x-p.x,kneel.y-p.y)<.8||!this.hordeReach(c,kneel))continue;
  out.push({x:p.x,y:p.y,kneel,laid:false,far:-(( p.x-c.x)*dir.x+(p.y-c.y)*dir.y)});
 }
 return out.sort((a,b2)=>b2.far-a.far);
};

/* ---- THE CITY'S EDGE: the set piece ---------------------------------------------------------------------------------
   A city given up behind, a town at its edge, and the army's stand across the highway out of it: what Max Brooks's World
   War Z tells of the Battle of Yonkers, as a situation, not a script. A company dug in overnight across the road and the
   open ground either side of it (STARTING CONDITION: its fighting positions are built when the battle opens), tanks and
   carriers in the line, a battery and mortars on call and aircraft once, the press behind the line with their vans, and
   the last of the refugees still coming up the road. Then the horde: thousands, slow, up the highway and across the open
   ground. The company fights it as it was trained to fight an army: fire at the longest range, the guns on the mass,
   rounds into the body. Nothing here decides how that goes. The dead stop only when the brain does (zombies.js), a burst
   that would break a section of men tears a few of them and leaves the rest walking or crawling (zbody.js), every shot
   is heard across the county and draws the rest, the rounds are what the men carry, and men are men. */
const baseGen=P.generateDistrict;
if(baseGen)P.generateDistrict=function(){
 const sp=S.settings&&S.settings.horde;
 if(HD.on===true&&sp&&sp.variant==='edge'&&S.settings.scenario==='outbreak'&&this.roads&&this.roads.length){
  /* the highway: the road along the way they come that runs nearest the middle, widened to a divided road */
  const along=sp.side==='north'||sp.side==='south';
  let best=null,bd=Infinity;
  for(const r of this.roads){const a=r.points[0],b=r.points[r.points.length-1];
   const vertical=Math.abs(a[0]-b[0])<.5,horizontal=Math.abs(a[1]-b[1])<.5;
   if(along?!vertical:!horizontal)continue;
   const d=along?Math.abs(a[0]-this.map.w/2):Math.abs(a[1]-this.map.h/2);if(d<bd){bd=d;best=r;}}
  if(best){best.width=16;best.highway=true;}
 }
 return baseGen.call(this);
};
P.hordeSetPiece=function(O     ,force     ){
 const X=O.hd,dir=X.dir,W=this.map.w,H=this.map.h,px={x:dir.y,y:-dir.x};
 const ns=X.side==='north'||X.side==='south';
 const hw=(this.roads||[]).find((r     )=>r.highway);
 const mid0=hw?(ns?hw.points[0][0]:hw.points[0][1]):(ns?W/2:H/2),front=ns?W:H;
 /* the line: where the town gives out, two fifths of the way in, across the road and the open ground */
 const at=(f     ,l     )=>X.side==='east'?{x:W*(1-f),y:l}:X.side==='west'?{x:W*f,y:l}:X.side==='north'?{x:l,y:H*f}:{x:l,y:H*(1-f)};
 /* (The road out 7.323) on the world's ground the line stands HD.edge.forward metres towards the city from the
    junction, across the road out where the road is there (the road bends: its own point nearest, not the junction's
    place across the map) */
 const G=X.ground,depth=ns?H:W;
 const fL=G?clamp(inFrom(X.side,W,H,G.junction)-HD.edge.forward/depth,.15,.85):.4;
 let mid=mid0;
 if(G){
  const c=at(fL,ns?G.junction.x:G.junction.y);let bd=60;
  for(const r of this.roads||[]){if(!(r.width<20)||!r.points)continue;
   for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy||1;
    const t=clamp(((c.x-a[0])*vx+(c.y-a[1])*vy)/L2,0,1),qx=a[0]+vx*t,qy=a[1]+vy*t,d=Math.hypot(qx-c.x,qy-c.y);
    if(d<bd){bd=d;mid=ns?qx:qy;}}}
  if(bd>=60)mid=ns?G.junction.x:G.junction.y;
 }
 const nPos=Math.ceil(force.length/2),span=Math.min(front-24,40+nPos*5.5);
 const posts       =[];
 for(let i=0;i<nPos;i++){
  /* (The road out 7.323) on the world's ground the road is left to the tanks: the positions stand either side of it,
     the first HD.edge.road metres from its middle and one every HD.edge.gap after (a tank parked across a wall of
     bags kept every bag of it awake and falling, a third of the battle's cost before a shot was fired) */
  const l=G?clamp(mid+(i%2?1:-1)*(HD.edge.road+(i>>1)*HD.edge.gap),12,front-12):clamp(mid+(nPos>1?(i/(nPos-1)-.5)*span:0),12,front-12);
  let p=at(fL,l),ok=false;
  for(const d of [0,4,-4,8,-8,12]){const q={x:p.x-dir.x*d,y:p.y-dir.y*d};if(!this.blocked(Math.round(q.x),Math.round(q.y),1.4)&&!(this.indoors&&this.indoors(q))){p=q;ok=true;break;}}
  if(!ok)continue;
  /* a fighting position: sandbags chest high across the front, the men a metre behind */
  const o=Math.abs(dir.x)>.5?this.object(p.x,p.y,.7,3,1,'sand',220):this.object(p.x,p.y,3,.7,1,'sand',220);
  o.fixture='sandbags';o.hdPos=true;
  for(const sd of [-.8,.8])posts.push({x:p.x+dir.x*1.1+px.x*sd,y:p.y+dir.y*1.1+px.y*sd,face:{x:p.x-dir.x*60,y:p.y-dir.y*60},cover:o.id});
 }
 this.rebuildSpatial&&this.rebuildSpatial();
 /* the keep party (the company's headquarters and its medics) is the house's; everybody else is in the line */
 const H0=this.holdouts&&this.holdouts[X.hid],keepIds=H0?H0.members.slice():[];
 const line=force.filter((u     )=>!keepIds.includes(u.id));
 line.forEach((u     ,j     )=>{const p     =posts[j%Math.max(1,posts.length)];if(!p)return;const q=this.standable(p,.3);u.x=q.x;u.y=q.y;u.angle=DM.atan2(-dir.y,-dir.x);
  u.hd={task:null,post:{x:q.x,y:q.y,face:p.face,cover:p.cover},line:true};u.posture='stand';});
 X.line={men:line.map((u     )=>u.id),spots:posts,fallAt:null,inAt:null,closed:false,setPiece:true,mid,front};
 X.wire=[];X.mines=[];
 /* doctrine: the enemy is engaged at the longest range there is */
 X.fire='free';
 /* armour in the line: tanks on the road, carriers on the flanks */
 const veh=[];
 const vp=(l     ,back     )=>{const p=at(fL,clamp(l,10,front-10));return this.standable({x:p.x+dir.x*back,y:p.y+dir.y*back},2);};
 /* ...and the carriers beyond the last position on either flank */
 const flank=G?HD.edge.road+Math.ceil(nPos/2)*HD.edge.gap+4:span*.42;
 for(const [cls,l,back] of [['tank',mid-5,4],['tank',mid+5,4],['carrier',mid-flank,5],['carrier',mid+flank,5]]         ){
  const p=vp(l,back);
  if(this.blocked(Math.round(p.x),Math.round(p.y),2.2))continue;
  /* each its own name: made at the first tick, two tanks were both tank-0-0, and whatever looked one up found the other */
  try{const v     =this.makeVehicle(0,cls,{x:p.x,y:p.y,angle:DM.atan2(-dir.y,-dir.x)},'hd-'+cls+'-'+veh.length);v.hdLine=true;veh.push(v);}catch(e){}
 }
 X.vehicles=veh.map(v=>v.id);
 /* the guns: a battery and mortars on call, aircraft once */
 const A=S.supportAssets||{};
 if(this.support&&this.support[0]){const s0=this.support[0];s0.available={};s0.readyAt={};
  for(const [k,n] of [['mortar',A.mortar?A.mortar.missions:6],['gun',A.gun?A.gun.missions:6],['air',1]])if(A[k]){s0.available[k]=n;s0.readyAt[k]=0;}}
 /* the press behind the line, by their vans */
 X.press=[];X.refugees=[];
 const pr=at(fL,mid+span*.18);
 for(let i=0;i<2;i++){const p=this.standable({x:pr.x+dir.x*(24+i*7)+px.x*(8+i*3),y:pr.y+dir.y*(24+i*7)+px.y*(8+i*3)},2.5);
  const o=Math.abs(dir.x)>.5?this.object(p.x,p.y,5.2,2.1,2.4,'steel',260):this.object(p.x,p.y,2.1,5.2,2.4,'steel',260);o.fixture='van';o.label='TV';}
 for(let i=0;i<4;i++){const p=this.standable({x:pr.x+dir.x*(14+i%2*3)+px.x*(4+i*2.5),y:pr.y+dir.y*(14+i%2*3)+px.y*(4+i*2.5)},.4);
  const u=this.addCivilian(p,null);u.hdPress={at:{x:p.x,y:p.y},face:{x:p.x-dir.x*40,y:p.y-dir.y*40}};u.intent='Filming the line';X.press.push(u.id);}
 /* the last of the refugees, up the road towards the line and through it; a few of them bitten and saying nothing */
 const seed=(this.operationSeed||this.seed||1)>>>0;
 for(let i=0;i<22;i++){
  const f=.04+.33*hash(seed,i,0x3ef),l=mid+(hash(seed,i,0x3f0)-.5)*14;
  const p=this.standable(at(f,clamp(l,6,front-6)),.4);
  const u=this.addCivilian(p,null);
  u.hdRefugee={to:this.standable(at(.985,clamp(l+(hash(seed,i,0x3f1)-.5)*30,6,front-6)),.4)};
  if(u.civ)u.civ.fear=.7;
  if(hash(seed,i,0x3f2)<.18&&this.exposeBite){const e=this.exposeBite(u,'forearm',null);if(e){e.turnAt=this.time+90+hash(seed,i,0x3f3)*420;e.signsAt=this.time+30;}u.hdBitten=true;}
  X.refugees.push(u.id);
 }
 this.rebuildSpatial&&this.rebuildSpatial();
 this.hordeEvent('setpiece',(G?'The company is dug in across the road out of '+G.city+', '+HD.edge.forward+' m forward of the motorway junction: ':'The company is dug in across the highway at the edge of the town: ')+Math.round(posts.length/2)+' fighting positions'+(veh.length?', '+veh.filter(v=>v.vehicleClass==='tank').length+' tanks and '+veh.filter(v=>v.vehicleClass==='carrier').length+' carriers in the line':'')+
  ', a battery and mortars on call and aircraft once. The press are behind the line. The last of the refugees are still coming up the road.');
};
/* The refugees walk on through the line and out of the far side; the press stay by their cameras until the dead are on
   them (outbreak.js thinkCivilian asks this after the reflexes, which still send any of them running). */
const baseCivPlan=P.civilianPlan;
P.civilianPlan=function(u     ,ctx     ){
 if(on(this)&&u){
  if(u.hdRefugee){const t=u.hdRefugee.to;
   if(Math.hypot(u.x-t.x,u.y-t.y)<5){u.lifted=true;u.alive=false;u.editorRemoved=true;const X=this.outbreak.hd;X.refOut=(X.refOut||0)+1;return{to:t,mode:'stand',why:'Gone on, away from the city'};}
   /* his own way, laid once in a while (asked for every few tenths of a second by the people's own step, a road three
      hundred metres long was most of the cost of the battle before the horde came) */
   const R=u.hdRefugee;
   if(!u.path||!u.path.length||this.time>(R.pathAt||0)){R.pathAt=this.time+15;u.path=this.pathTo(u,t)||[];}
   if(u.civ){u.civ.planMode=ctx&&ctx.panic?'run':'hurry';u.civ.planWhy='Up the road, away from the city';}
   return true;}
  if(u.hdPress&&!(ctx&&ctx.threat&&ctx.td<30))return{to:u.hdPress.at,mode:'stand',why:'Filming the line',face:u.hdPress.face};
 }
 return typeof baseCivPlan==='function'?baseCivPlan.call(this,u,ctx):null;
};

/* ---- the horde, in the county, once the county is there ------------------------------------------------------------ */
const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 const O=this.outbreak;
 if(!O||O.mission!=='horde'||!O.hd||HD.on!==true)return;
 /* the house on the map's list of places (outbreak.js lays its own, an evacuation the horde has none of, after the
    mission's setup) */
 const keep=O.hd.keep!=null?this.buildings[O.hd.keep]:null;
 if(keep)this.sectors=[{name:'THE HOUSE',x:keep.x,y:keep.y,id:0,control:0,owner:0,weight:1,contested:false}];
 this.hordeRaise(O);
};
P.hordeRaise=function(O     ){
 const X=O.hd,spec=X.spec,C=this.county||this.countyEnsure?.('outbreak');
 if(!C)return;
 const seed=(this.operationSeed||this.seed||1)>>>0,W=this.map.w,H=this.map.h;
 C.budget=clamp(Math.round(+spec.live||HD.live),300,3000);
 /* A horde across open country comes in along its whole front, where each of it is: the town's rows come in by the
    roads (the county's mouths, 80 m), and a column of thousands funnelled so into four road ends stood jammed at the
    edge of the map in heaps, which the guns had only to find; given the highway's mouth alone, ten thousand of them
    piled their own dead across it until nothing more could come in at all. */
 C.mouths=[];
 /* the country round about: a few of them, dormant, that the noise may bring in from anywhere (STARTING CONDITION) */
 const bg=HD.country[spec.country]??HD.country.some;
 if(bg>0&&this.countySeed)this.countySeed(C,bg,2500,0,false);
 /* the herd: a loose column beyond its edge, across most of it, the first of them as far out as the time before them */
 const across=X.side==='east'||X.side==='west',front=across?H:W;
 const mix=(MIX[spec.mix]||MIX.mixed).mix||OB.mix;
 const runners=(mix.runner||0)>.02;
 const vHead=runners?(2.6+3.6)/2/1.3:(1.2+1.6)/2/1.3;
 const d0=Math.max(15,spec.prep*60*vHead);
 /* (The road out 7.323) out of a city the herd is as broad as the city is, and comes from where the city is: its
    breadth the city's own across the window's side (what of it the window's side spans), its middle the city's */
 const G=X.ground,gl=G?(across?G.place.y:G.place.x):0;
 const g0=G?clamp(gl-G.place.r,0,front):0,g1=G?clamp(gl+G.place.r,0,front):0;
 const width=G&&g1-g0>200?g1-g0:front*lerp(HD.herd.width[0],HD.herd.width[1],hash(seed,0x77d));
 const axis=G&&g1-g0>200?(g0+g1)/2:front*clamp(X.lat+(hash(seed,0x77e)-.5)*.2,.25,.75);
 const depth=spec.horde/(HD.herd.density*width);
 const pick=(r     )=>{let acc=0;for(const [k,w] of Object.entries     (mix)){acc+=w;if(r<=acc)return k;}return'walker';};
 const i0=C.n;
 for(let i=0;i<spec.horde;i++){
  const u=hash(seed,i,0x4e1),v=hash(seed,i,0x4e2),kind=pick(hash(seed,i,0x4e3));
  const along=axis+(v-.5)*width,out=d0+u*depth;
  let x,y,tx,ty;
  /* its target the far edge of the town, inside it: a row at the edge with the town full waits there (the county holds a
     row only while what it wants is in the window, horde-county.js; with the target past the far edge it walked on across
     the town as a row nobody could see, and never came in). hordePass sends it on past the edge once it gets there. */
  const fe=3;
  if(X.side==='east'){x=W+out;y=along;tx=fe;ty=along;}
  else if(X.side==='west'){x=-out;y=along;tx=W-fe;ty=along;}
  else if(X.side==='north'){x=along;y=-out;tx=along;ty=H-fe;}
  else{x=along;y=H+out;tx=along;ty=fe;}
  const r=S.countyAddRow(C,{x:x+C.ox,y:y+C.oy,kind,E:HD.herd.E,t:this.time,tx:tx+C.ox,ty:ty+C.oy,tau:HD.herd.tau});
  C.tS[r]=0;C.tT[r]=this.time;
 }
 X.herd={i0,i1:C.n,d0:Math.round(d0),depth:Math.round(depth),width:Math.round(width),axis:Math.round(axis)};
};

/* ---- the men's work, before their own think ------------------------------------------------------------------------ */
function inDanger(sim     ,u     ){
 if(u.melee&&u.melee.grappledBy!=null)return true;
 let hit=false;
 if(sim.Z&&sim.forInfectedNear)sim.forInfectedNear(u.x,u.y,3,(v     )=>{if(hit||!v.alive)return;const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy<9)hit=true;});
 return hit;
}
function goTo(sim     ,u     ,p     ,why     ,pace      ){
 if(Math.hypot(u.x-p.x,u.y-p.y)<=.8){u.path=[];return false;}
 if(!u.path||!u.path.length||sim.time>(u._hdPathAt||0)){u._hdPathAt=sim.time+2;u.path=sim.pathTo(u,{x:p.x,y:p.y});}
 u.paceOrder=pace||'walk';u.intent=why;return true;
}
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(!u||!u.alive||u.zombie||!u.hd&&!(u.hold&&u.hold.task&&(u.hold.task.kind==='reserve'||u.hold.task.kind==='bunch'||u.hold.task.kind==='close'||u.hold.task.kind==='isolate'||u.hold.task.kind==='second'))||!on(this))
  return this.hordeFire(u,this.hordeTether(u,baseThink.call(this,u)));
 if(u.incapacitated||inDanger(this,u))return this.hordeFire(u,this.hordeTether(u,baseThink.call(this,u)));
 const X=this.outbreak.hd;
 /* the house's own tasks this file adds to the holdout's: kept back, crowded in, the door closed behind the line */
 if(u.hold&&u.hold.task){
  const t=u.hold.task;
  if(t.kind==='close'){
   const H=this.holdouts[u.hold.hid],d=H&&H.doors.find((o     )=>o.i===t.door);
   if(!d||!d.open&&!d.pieces.some((id     )=>{const p=this.objects[id];return p&&p.hp>0&&p.barricade&&p.barricade.open;})){u.hold.task=null;return this.hordeFire(u,baseThink.call(this,u));}
   if(Math.hypot(u.x-t.at.x,u.y-t.at.y)>1.6&&goTo(this,u,t.at,'To the door, to bar it behind them')){if(this.hordeStuck(u)){t.at={x:u.x,y:u.y};}return;}
   t.since??=this.time;u.intent='Barring the door behind them';
   if(this.time-t.since>=6){this.holdoutOpen(H,d,false);u.hold.task=null;if(X.line)X.line.closed=true;this.hordeEvent('closed','The door is barred behind them.');}
   return;
  }
  const say=({reserve:['To the inner room, kept back','Kept back, ready to go where it breaks'],bunch:['In with the others','Crowded in behind the window'],second:['To a window beside the man at it','The second gun at a window'],isolate:['To a room of his own: he is bitten','In a room of his own: bitten']}       )[t.kind];
  if(goTo(this,u,t.at,say[0]))return;
  const r=this.hordeTether(u,baseThink.call(this,u));u.path=[];
  if(!(u.seen&&u.seen.length))u.angle=DM.atan2(t.face.y-u.y,t.face.x-u.x);
  u.intent=say[1];
  return this.hordeFire(u,r);
 }
 const h=u.hd;
 /* back through the town and off its far side: the line at the city's edge falling back (by the road if there is no way
    straight back) */
 if(h.task&&h.task.kind==='away'){
  const t=h.task.to;
  if(Math.hypot(u.x-t.x,u.y-t.y)<4){u.lifted=true;u.editorRemoved=true;u.alive=false;u.path=[];u.goal=null;u.intent='Gone back through the town';X.away=(X.away||0)+1;HD.stats.away=(HD.stats.away||0)+1;return;}
  if(goTo(this,u,t,'Falling back through the town','run')&&this.hordeStuck(u)&&t!==h.task.road){h.task.to=h.task.road;u._hdNoWay=0;}
  return;
 }
 /* back into the house: the line falling back */
 if(h.task&&h.task.kind==='in'){
  const H=this.holdouts[X.hid],b=this.buildings[X.keep],d=H&&H.doors.find((o     )=>o.i===h.task.door);
  if(!H||!b||!d){u.hd=null;return baseThink.call(this,u);}
  const inside=inRoom(b,u.x,u.y);
  if(inside){u.hd=null;u.hold={hid:H.id,task:null};if(!H.members.includes(u.id))H.members.push(u.id);u.path=[];return baseThink.call(this,u);}
  const pass=this.hordeDoorPassable(d),p=pass?{x:d.x+d.in.x*1.6,y:d.y+d.in.y*1.6}:{x:d.x-d.in.x*1.4,y:d.y-d.in.y*1.4};
  goTo(this,u,p,pass?'Back into the house':'At the door, waiting for it to open','run');
  return;
 }
 /* the work first, in the time before them: wire, then mines */
 if(X.phase==='PREP'&&h.jobs&&h.jobs.length){
  const j=h.jobs[0];
  if(j.kind==='wire'){
   const s=X.wire[j.seg];if(!s||s.laid){h.jobs.shift();return;}
   if(goTo(this,u,s.at,'Out to lay the wire')){if(this.hordeStuck(u))h.jobs.shift();return;}
   s.work=s.work||{t:0};const now=this.time,was=u._hdWorkAt;u._hdWorkAt=now;if(was!=null&&now-was<2)s.work.t+=now-was;
   u.intent='Laying wire';u.posture='crouch';u.angle=DM.atan2(-X.dir.y,-X.dir.x);
   const need=lerp(HD.work.wire[0],HD.work.wire[1],u.hdLevel||.3)*(Math.hypot(s.x2-s.x1,s.y2-s.y1)/10);
   /* two men at it go at twice the rate: the time is the pair's */
   if(s.work.t>=need*2){s.laid=true;s.belt=this.layWireBelt?.(0,s.x1,s.y1,s.x2,s.y2,[]);HD.stats.wire++;h.jobs.shift();
    if(X.wire.every((q     )=>q.laid))this.hordeEvent('wire','The wire is across the way.');}
   return;
  }
  if(j.kind==='mine'){
   const m=X.mines[j.mine];if(!m||m.laid){h.jobs.shift();return;}
   if(goTo(this,u,m.kneel||m,'Out to lay a mine')){if(this.hordeStuck(u))h.jobs.shift();return;}
   {const now=this.time,was=u._hdWorkAt;u._hdWorkAt=now;if(was!=null&&now-was<2)m.t=(m.t||0)+(now-was);}u.intent='Laying a mine';u.posture='crouch';
   if(m.t>=lerp(HD.work.mine[0],HD.work.mine[1],u.hdLevel||.3)){
    m.laid=true;HD.stats.mines++;h.jobs.shift();
    if(this.layMinefield){const f=this.layMinefield(0,{x:m.x,y:m.y,angle:0,length:1.2,depth:1.2,count:1,marked:false,mix:{AP:.5,APB:.5},surface:0,label:'horde'});f.hd=true;}
    if(X.mines.every((q     )=>q.laid))this.hordeEvent('mines','The mines are in, '+X.mines.length+' of them.');
   }
   return;
  }
  h.jobs.shift();return;
 }
 /* the line's post: behind its cover, facing the way; fights from it and stays */
 if(h.post){
  if(goTo(this,u,h.post,'To his post in the line'))return;
  const r=this.hordeTether(u,baseThink.call(this,u));u.path=[];
  if(!(u.seen&&u.seen.length))u.angle=DM.atan2(h.post.face.y-u.y,h.post.face.x-u.x);
  u.intent=X.phase==='PREP'?'In the line, waiting for them':'In the line';
  return this.hordeFire(u,r);
 }
 return this.hordeFire(u,baseThink.call(this,u));
};
/* The section's slot (ai-soldier.js executeSlot) is not his while he has work or a post of this file's or the house's:
   it put every man flat on his section's position at the first think and cleared his route each time it was asked, and
   the platoon crawled the hundred metres to its house in six minutes. On his feet, with nothing on top of him. */
const baseSlot=P.executeSlot;
P.executeSlot=function(u     ){
 if(u&&on(this)&&(u.hd||u.hold&&u.hold.hid===this.outbreak.hd.hid)&&this.outbreak.hd.ids.indexOf(u.id)>=0){
  if((this.postureWant?this.postureWant(u):u.posture)==='prone'&&!u.incapacitated)u.posture='stand';
  return;
 }
 return baseSlot.call(this,u);
};
/* Nobody of the house goes out of it to a man lying outside while they are about the house: drawn in the elite's fights,
   two of eight walked out of a barred house to a mate down by the wall and died beside him, and the house held with five.
   A man down inside it is still seen to (medical.js, injuries.js). */
{const b0=P.findCasualty;if(b0)P.findCasualty=function(u     ){
 const c=b0.call(this,u);
 if(!c||!on(this)||!u||u.team!==0)return c;
 const X=this.outbreak.hd,b=X.keep!=null?this.buildings[X.keep]:null;
 if(!b||X.phase==='PREP'||!inRoom(b,u.x,u.y)||inRoom(b,c.x,c.y))return c;
 let near=false;if(this.forInfectedNear)this.forInfectedNear(c.x,c.y,25,(z     )=>{if(z.alive)near=true;});
 return near?null:c;
};}
/* A man whose route search finds no way to where his job is gives the job up rather than stand there trying. */
P.hordeStuck=function(u     ){
 if(u.path&&u.path.length){u._hdNoWay=0;return false;}
 u._hdNoWay=(u._hdNoWay||0)+1;
 return u._hdNoWay>=4;
};
/* A man with a post fights from it: going quiet on one of them (melee-mind.js) is for the one within reach of where he
   stands, not one he must walk out to. Drawn at the city's edge: a dozen men of the line walked a hundred metres out
   towards the horde with their rifle butts, one crawler each, and back. */
P.hordeTether=function(u     ,r     ){
 const I=u&&u.meleeIntent;if(!I||!on(this))return r;
 /* Nor does a man of a house his leader has told to hold go out of it to a mate held outside (melee-mind.js's help):
    drawn, seven men of a platoon's house went out through a window to one of the line held at the door, and the house
    went with them. Men nobody has told stay with the one they can see (an untrained house goes out to him). */
 if(I.kind==='help'){
  const X=this.outbreak.hd,kb=X.keep!=null?this.buildings[X.keep]:null,w=this.entity?this.entity(I.w):null;
  if(kb&&X.k>=.5&&w&&inRoom(kb,u.x,u.y)&&!inRoom(kb,w.x,w.y)){u.meleeIntent=null;u.path=[];u.goal=null;HD.stats.stayed=(HD.stats.stayed||0)+1;}
  return r;
 }
 if(I.kind!=='quiet')return r;
 const post=u.hd&&u.hd.post||u.hold&&u.hold.task&&u.hold.task.at;if(!post)return r;
 const v=this.entity?this.entity(I.on):null;
 if(!v||Math.hypot(v.x-post.x,v.y-post.y)>(I.reach||1)+1.5){u.meleeIntent=null;u.path=[];u.goal=null;HD.stats.tethered=(HD.stats.tethered||0)+1;}
 return r;
};
/* ...and the choice to go quiet is made at the trigger (melee-mind.js's shoot): one out of reach of his post he shoots. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 if(u&&target&&target.zombie&&!u.zombie&&on(this)&&this.outbreak.hd.ids.indexOf(u.id)>=0){
  const post=u.hd&&u.hd.post||u.hold&&u.hold.task&&u.hold.task.at;
  if(post&&Math.hypot(target.x-post.x,target.y-post.y)>3){
   const I=u.meleeIntent;if(I&&I.kind==='quiet'){u.meleeIntent=null;u.path=[];u.goal=null;}
   u._mqAt=Math.max(u._mqAt||0,this.time+.5);
  }
 }
 return baseShoot.apply(this,arguments);
};
/* Fire held while they are only going by: each man holds as long as his discipline lets him, until one of them is close or
   is coming at them. Read after his think, so it governs his next shot. */
P.hordeFire=function(u     ,r     ){
 if(!u||!u.alive||u.zombie||!on(this))return r;
 const X=this.outbreak.hd;
 if(X.fire!=='hold'||X.ids.indexOf(u.id)<0){return r;}
 const p=this.ensurePerson?this.ensurePerson(u):null,disc=p&&p.traits&&p.traits.discipline!=null?p.traits.discipline:.5;
 const near=lerp(HD.hold.near[1],HD.hold.near[0],disc),kb=X.keep!=null?this.buildings[X.keep]:null;
 let fire=false;
 if(this.Z&&this.forInfectedNear){
  /* one that has found us (its target is one of us, or near us) is coming whatever we do: fire at it as far out as he
     can hit it; one only going by is let go by unless it comes close */
  for(const sid of u.seen||[]){
   const z=this.entity?.(sid);if(!z||!z.zombie||!z.alive)continue;
   const zs=z.zs,t=zs&&zs.target;
   /* hunting one of us, or drawn to where we are by what it heard: either way it is coming here */
   if(zs&&(zs.mode==='HUNT'||zs.mode==='ALERT')&&t&&(Math.hypot(t.x-u.x,t.y-u.y)<HD.hold.ours||kb&&Math.hypot(t.x-kb.x,t.y-kb.y)<HD.hold.ours+Math.max(kb.w,kb.d)/2)&&Math.hypot(z.x-u.x,z.y-u.y)<HD.hold.hunt){fire=true;break;}
  }
  if(!fire)this.forInfectedNear(u.x,u.y,near,(z     )=>{if(!fire&&z.alive&&Math.hypot(z.x-u.x,z.y-u.y)<near)fire=true;});
 }
 if(fire){if(u.roe==='hold'){u.roe='free';u.roeOrder='free';}}
 else if(u.roe!=='hold'){u.roe='hold';u.roeOrder='hold';HD.stats.held++;}
 return r;
};

/* A grenade among their own: a man of the house or the line knows where his mates are, and throws no fragmentation
   grenade where one of them is within eight metres of it with nothing but air or a window between (brick at a man's legs
   and at his chest: as the Stronghold's holders learnt, mode-stronghold.js). Thrown anyway from the church's windows into
   the crowd under them, they came back in off the frames. */
const baseThrow=P.throwGrenade;
if(baseThrow)P.throwGrenade=function(u     ,at     ,kind     ){
 /* ...and nothing at all from inside the house: thrown out of a window at the crowd under it, a grenade's scatter puts it
    on the frame often enough, and the platoon's own fragmentation grenade killed three of it in its inner room */
 if(u&&u.team===0&&on(this)&&!(u.hands&&u.hands.act==='grenade')&&this.outbreak.hd.ids.indexOf(u.id)>=0){
  const kb=this.outbreak.hd.keep!=null?this.buildings[this.outbreak.hd.keep]:null;
  if(kb&&inRoom(kb,u.x,u.y)){HD.stats.ownGrenade=(HD.stats.ownGrenade||0)+1;return false;}
 }
 if(u&&at&&u.team===0&&on(this)&&!(u.hands&&u.hands.act==='grenade')&&(kind==null||kind==='FRAG'||kind==='HE')&&this.outbreak.hd.ids.indexOf(u.id)>=0){
  const hard=(a     ,c     ,h     )=>{for(const o of this.collisionCandidates?this.collisionCandidates({x:a.x,y:a.y,z:h},{x:c.x,y:c.y,z:h}):[]){
   if(o.hp<=0||!CinderMaterials.of(o).stopsFrags||(o.z||0)>h)continue;
   if(CinderSim.segmentBox({x:a.x,y:a.y,z:h},{x:c.x,y:c.y,z:h},o))return true;}return false;};
  for(const id of this.outbreak.hd.ids){const v=this.units[id];if(!v||!v.alive||v===u)continue;
   if(Math.hypot(v.x-at.x,v.y-at.y)<8&&!(hard(at,v,.8)&&hard(at,v,1.5))){HD.stats.ownGrenade=(HD.stats.ownGrenade||0)+1;return false;}}
  if(Math.hypot(u.x-at.x,u.y-at.y)<8&&!(hard(at,u,.8)&&hard(at,u,1.5)))return false;
 }
 return baseThrow.call(this,u,at,kind);
};

/* ---- the house: the holdout's plan, this file's way --------------------------------------------------------------- */
/* A piece's weight: its box times the fill of a piece of its material (materials.js `pieceKg`, holdout.js the same). */
const massOf=(o     )=>o.w*o.d*o.h*(CinderMaterials.of(o).pieceKg??CinderMaterials.DEFAULT.pieceKg) ;
const handsFor=(kg     )=>kg<40?1:kg<90?2:kg<150?3:0;
const basePlan=P.holdoutPlan;
P.holdoutPlan=function(H     ){
 if(!H||!H.horde||!on(this))return basePlan.call(this,H);
 return this.hordeKeepPlan(H);
};
/* The house's own tasks (kept back, crowded in, the second gun, the bitten man's room, the door behind the line) are this
   file's. The holdout's work knows posts, watches and carries, took any other for a carry of nothing, and cleared it the
   moment he got there: a man kept back was kept back for one think, and a bitten man left his room again. */
const HOUSE_KINDS=new Set(['reserve','bunch','second','isolate','close']);
const baseWork=P.holdoutWork;
P.holdoutWork=function(u     ){
 const t=u&&u.hold&&u.hold.task,H=t&&this.holdouts&&this.holdouts[u.hold.hid];
 if(H&&H.horde&&on(this)){
  if(HOUSE_KINDS.has(t.kind))return false;
  if(t.kind==='carry'&&!t.helper&&t.phase==='bring'&&this.hordeCarryStuck(H,u,t))return false;
 }
 return baseWork.call(this,u);
};
/* A carrier who has got no nearer the door for a quarter of a minute sets the piece down and is free again (the holdout's
   carry has no end but the door: traced, a platoon's man stood two metres from a doorway with a cupboard across it from a
   minute in to the end, and nobody was posted while he did). The piece is spent; another is fetched if the door still
   wants one. */
P.hordeCarryStuck=function(H     ,u     ,t     ){
 const d=H.doors.find((o     )=>o.i===t.door);if(!d)return false;
 const r=Math.hypot(u.x-d.x,u.y-d.y);
 if(t._hdBest==null||r<t._hdBest-.3){t._hdBest=r;t._hdBestAt=this.time;return false;}
 if(this.time-t._hdBestAt<15)return false;
 this.holdoutDone(H,u);u.path=[];
 said(this,H,'set down',{at:d.i});HD.stats.setDown=(HD.stats.setDown||0)+1;
 return true;
};
P.hordePieces=function(H     ,b     ,to     ,kind     ){
 const X=this.outbreak.hd,k=X.k,out=[];
 for(const o of this.objects){
  if(!o.furniture||!(o.hp>0)||o.barricade||H.used.has(o.id))continue;
  let extra=0;
  if(o.building===b.id){}
  else if(o.hdTimber)extra=10;
  else if(k>=.4&&o.building!=null&&Math.hypot(o.x-b.x,o.y-b.y)<30+Math.max(b.w,b.d)/2)extra=18;
  else continue;
  if(kind==='low'&&o.h>1.0&&!o.hdTimber)continue;
  const kg=massOf(o),n=handsFor(kg);if(!n)continue;
  out.push({o,kg,n,d:Math.hypot(o.x-to.x,o.y-to.y)+extra+(kind==='full'&&o.h<.9?6:0)});
 }
 return out.sort((a,c)=>a.d-c.d||a.o.id-c.o.id);
};
const freeMan=(u     )=>u&&able(u)&&u.hold&&!u.hold.task;
P.hordeKeepPlan=function(H     ){
 const O=this.outbreak,X=O.hd,b=this.buildings.find((q     )=>q.id===H.b);if(!b)return;
 const men=H.members.map((id     )=>this.entity?.(id)).filter(able);
 if(!men.length)return;
 const k=X.k,stand=X.phase!=='PREP';
 /* A window whose man is gone from it (dead, down, turned, or sent elsewhere) is unheld again, and its second gun the same:
    nothing else gave a window back, and one whose man was killed stayed his to the end, with nobody at it. */
 const holds=(id     ,kinds     ,w     )=>{const v=this.entity?.(id);return able(v)&&v.hold&&v.hold.hid===H.id&&v.hold.task&&kinds.includes(v.hold.task.kind)&&v.hold.task.window===w.i;};
 for(const w of H.windows){
  if(w.post!=null&&!holds(w.post,['post','watch'],w)){const id=w.post;w.post=null;H.posts=H.posts.filter((p     )=>!(p.unit===id&&p.window===w.i));}
  if(w.second!=null&&!holds(w.second,['second'],w))w.second=null;
 }
 if(H.watcher!=null){const v=this.entity?.(H.watcher);if(!able(v)||!v.hold||!v.hold.task||v.hold.task.kind!=='watch'&&v.hold.task.kind!=='post')H.watcher=null;}
 /* the timber they brought, set down inside by the first of them in */
 if(X.timberN>0&&!X.timberIn&&men.some((u     )=>inRoom(b,u.x,u.y)))this.hordeTimberIn(X,b);
 /* the lights out, if he knows to */
 if(!H.lightsOut&&k>=.45&&this.power){H.lightsOut=true;for(const l of this.power.lights)if(l.kind==='room'&&l.building===b.id&&l.on){l.on=false;l.offBy=men[0].id;if(l.lit){l.lit=false;this.lightChanged?.(l);}}}
 /* an untrained house bars what it sees them at (the naive method, for windows as for doors) */
 if(k<.45){
  const seen=[];for(const u of men)for(const sid of u.seen||[]){const z=this.entity?.(sid);if(z&&z.zombie&&z.alive)seen.push(z);}
  for(const o of H.doors){
   if(o.barred||o.breached||H.want.some((w     )=>w.i===o.i))continue;
   if(o.kind==='window'&&H.windows.some((w     )=>w.bar===o.i&&w.post!=null))continue;
   if(seen.some(z=>Math.hypot(z.x-o.x,z.y-o.y)<10)){H.want.unshift({i:o.i,n:1,kind:'full',seen:true});said(this,H,'seen',{at:o.i});}
  }
 }
 /* the carrying (in the time before them; once they are here, only what is already in somebody's hands) */
 if(stand){
  for(const u of men){const t=u.hold.task;if(t&&t.kind==='carry'&&!t.seen&&(t.phase==='go'||!inRoom(b,u.x,u.y)))this.holdoutDone(H,u);}
 }
 const coming=(w     )=>men.filter((u     )=>u.hold&&u.hold.task&&u.hold.task.kind==='carry'&&u.hold.task.door===w.i&&!u.hold.task.helper).length;
 if(!stand||H.want.some((w     )=>w.seen)){
  /* the watch first, from the window that looks furthest down the way */
  if(!stand&&k>=.4&&H.watcher==null){
   const w=H.windows.slice().sort((a     ,c     )=>c.facing-a.facing||a.i-c.i)[0];
   const u=w?men.filter(freeMan).sort((a     ,c     )=>Math.hypot(a.x-w.x,a.y-w.y)-Math.hypot(c.x-w.x,c.y-w.y)||a.id-c.id)[0]:null;
   if(w&&u){this.holdoutPost(H,u,w,'watch');H.watcher=u.id;}
  }
  for(const w of H.want){
   const o=H.doors.find((d     )=>d.i===w.i);if(!o||o.breached)continue;
   if(stand&&!w.seen)continue;
   const live=o.pieces.filter((id     )=>{const p=this.objects[id];return p&&p.hp>0;}).length;
   let need=w.n-live-coming(w);
   while(need>0){
    const free=men.filter(freeMan).filter((u     )=>u.id!==H.watcher);
    if(!free.length)break;
    const pk=this.hordePieces(H,b,{x:o.x,y:o.y},w.kind)[0];if(!pk)break;
    free.sort((a     ,c     )=>Math.hypot(a.x-pk.o.x,a.y-pk.o.y)-Math.hypot(c.x-pk.o.x,c.y-pk.o.y)||a.id-c.id);
    const crew=free.slice(0,pk.n);if(crew.length<pk.n)break;
    H.used.add(pk.o.id);
    const lift=S.holdoutModel.lift.base+S.holdoutModel.lift.perKg*pk.kg/Math.sqrt(crew.length);
    const task={kind:'carry',obj:pk.o.id,door:o.i,phase:'go',lift,crew:crew.map((u     )=>u.id),lead:crew[0].id,at:{x:pk.o.x,y:pk.o.y},repair:false,seen:!!w.seen};
    for(const u of crew)u.hold.task=Object.assign({},task,{helper:u!==crew[0]});
    need--;
   }
  }
 }
 /* posts: once the work is done, or once they are here */
 const working=men.some((u     )=>u.hold.task&&u.hold.task.kind==='carry');
 if(stand||!working){
  if(stand&&H.watcher!=null){const w=this.entity?.(H.watcher);if(w&&w.hold&&w.hold.task&&w.hold.task.kind==='watch')w.hold.task.kind='post';}
  const order=H.postOrder.map((i     )=>H.windows.find((w     )=>w.i===i)).filter((w     )=>w&&w.post==null&&!this.hordeBlocked(H,w));
  const free=men.filter(freeMan);
  const keepBack=H.reserveN-men.filter((u     )=>u.hold.task&&u.hold.task.kind==='reserve').length;
  const toPost=free.slice(0,Math.max(0,free.length-Math.max(0,keepBack)));
  for(const u of toPost){
   const w=order.shift();if(!w)break;
   this.holdoutPost(H,u,w,'post');
  }
  const rest=men.filter(freeMan);
  if(rest.length){
   const inner=this.hordeInner(b,H);
   const front=H.windows.filter((w     )=>w.post!=null).sort((a     ,c     )=>c.facing-a.facing)[0];
   /* a trained leader keeps back what he means to keep back, and puts the rest beside the men at the windows facing them
      (a window takes two guns, one each side of it): drawn, a platoon of sixteen in a house of five windows stood twelve
      men deep in its inner room, "kept back", while the horde came over the wall at four */
   let back=Math.max(0,H.reserveN-men.filter((u     )=>u.hold.task&&u.hold.task.kind==='reserve').length);
   const seconds=k>=.5?H.windows.filter((w     )=>w.post!=null&&w.second==null).sort((a     ,c     )=>c.facing-a.facing||a.i-c.i):[];
   rest.forEach((u     ,j     )=>{
    if(k>=.5&&inner&&back>0){back--;const p=this.floorIn(inner,{x:inner.cx+(j%2?.6:-.6),y:inner.cy+(j>>1)*.7});u.hold.task={kind:'reserve',at:p,face:{x:X.from.x,y:X.from.y}};return;}
    const w=seconds.shift();
    if(w){const room=b.rooms.find((r     )=>r.id===w.room)||b.rooms[0],lat=w.axis==='v'?{x:0,y:.75}:{x:.75,y:0};
     const p=this.floorIn(room,{x:w.x+w.in.x*1.5+lat.x,y:w.y+w.in.y*1.5+lat.y});w.second=u.id;
     u.hold.task={kind:'second',at:p,face:{x:w.x-w.in.x*30,y:w.y-w.in.y*30},window:w.i};return;}
    if(k>=.5&&inner){const p=this.floorIn(inner,{x:inner.cx+(j%2?.6:-.6),y:inner.cy+(j>>1)*.7});u.hold.task={kind:'reserve',at:p,face:{x:X.from.x,y:X.from.y}};}
    else{const room=front&&b.rooms.find((r     )=>r.id===front.room)||inner||b.rooms[0];const p=this.floorIn(room,{x:room.cx+(j%3-1)*.6,y:room.cy+Math.floor(j/3)*.6});
     u.hold.task={kind:'bunch',at:p,face:front?{x:front.x-front.in.x*30,y:front.y-front.in.y*30}:{x:X.from.x,y:X.from.y}};}
   });
  }
 }
 /* Where they are: a window nobody holds with them outside it gets a man, the nearest of those crowded in or kept back
    (anybody goes to the window they are coming at; the trained also keep their posts). Found drawing the fights: the
    horde walks past the house and the noise turns it, and it came at the back of a house held only at the front while
    five men stood crowded in one room behind two windows. */
 if(stand&&this.Z&&this.forInfectedNear){
  for(const w of H.windows){
   if(w.post!=null||this.hordeBlocked(H,w))continue;
   let n=0;this.forInfectedNear(w.x-w.in.x*7,w.y-w.in.y*7,10,(z     )=>{if(z.alive)n++;});
   if(!n)continue;
   const spare=men.filter((u     )=>u.hold.task&&(u.hold.task.kind==='bunch'||u.hold.task.kind==='reserve'||u.hold.task.kind==='second')).sort((a     ,c     )=>Math.hypot(a.x-w.x,a.y-w.y)-Math.hypot(c.x-w.x,c.y-w.y)||a.id-c.id)[0];
   if(!spare)break;
   this.holdoutPost(H,spare,w,'post');HD.stats.reposted=(HD.stats.reposted||0)+1;
  }
 }
 /* The bitten. The house knows when he tells it (a steady man does), or when it shows (infection.js: the signs at a third of
    his clock). A leader who knows what a bite means has him in a room of his own away from the rest; one who does not keeps
    him among them, and when he turns he turns in the middle of them. */
 if(k>=.35){
  for(const u of men){
   const e=u.exposure;if(!e||u._hdIso||u.melee&&u.melee.grappledBy!=null||!inRoom(b,u.x,u.y))continue;
   const p=this.ensurePerson?this.ensurePerson(u):null,tr=p&&p.traits||{};
   if(!(e.signs||(tr.composure||0)+(tr.discipline||0)>=.9))continue;
   u._hdIso=true;HD.stats.isolated=(HD.stats.isolated||0)+1;
   if(u.hold.task&&u.hold.task.kind==='post'){const w=H.windows.find((x     )=>x.i===u.hold.task.window);if(w)w.post=null;}
   if(H.watcher===u.id)H.watcher=null;
   const room=this.hordeIsoRoom(b,H,men);
   u.hold.task={kind:'isolate',at:this.floorIn(room,{x:room.cx,y:room.cy}),face:{x:room.cx,y:room.cy}};
   this.hordeEvent('bitten','One of them is bitten: he goes into a room of his own, away from the rest.');
  }
 }
 /* a breach: the men kept back go to it */
 for(const o of H.doors){
  if(!o.breached||o._hdSent)continue;
  o._hdSent=true;
  const rs=men.filter((u     )=>u.hold.task&&u.hold.task.kind==='reserve');
  for(const u of rs)u.hold.task={kind:'reserve',at:this.floorIn(inRoom(b,o.x+o.in.x*1.2,o.y+o.in.y*1.2)||b.rooms[0],{x:o.x+o.in.x*2,y:o.y+o.in.y*2}),face:{x:o.x,y:o.y}};
  if(rs.length)this.hordeEvent('breach','They are through the '+(o.kind==='window'?'window':'door')+': the men kept back go to it.');
 }
};
function said(sim     ,H     ,kind     ,data     ){H.log.push({t:Math.round(sim.time*10)/10,kind,...(data||{})});}
/* Along the wall of the biggest room furthest from its doors, a board every 0.3 m, standing. */
P.hordeTimberIn=function(X     ,b     ){
 X.timberIn=true;
 const r=b.rooms.slice().sort((a     ,c     )=>(c.area||0)-(a.area||0)||a.id-c.id)[0];if(!r)return;
 const ds=(b.doors||[]).filter((d     )=>(d.rooms||[]).includes(r.id));
 const walls=[{x0:r.x0+.6,y0:r.y0+.3,x1:r.x1-.6,y1:r.y0+.3,ax:'h'},{x0:r.x0+.6,y0:r.y1-.3,x1:r.x1-.6,y1:r.y1-.3,ax:'h'},{x0:r.x0+.3,y0:r.y0+.6,x1:r.x0+.3,y1:r.y1-.6,ax:'v'},{x0:r.x1-.3,y0:r.y0+.6,x1:r.x1-.3,y1:r.y1-.6,ax:'v'}];
 const far=(w     )=>Math.min(9,...ds.map((d     )=>Math.hypot((w.x0+w.x1)/2-d.x,(w.y0+w.y1)/2-d.y)));
 walls.sort((a,c)=>far(c)-far(a));
 let n=0;
 for(const w of walls){
  const L=Math.hypot(w.x1-w.x0,w.y1-w.y0);
  for(let t=0;t<=L&&n<X.timberN;t+=.3){const x=w.x0+(w.x1-w.x0)*(L?t/L:0),y=w.y0+(w.y1-w.y0)*(L?t/L:0);
   const o=w.ax==='h'?this.object(x,y,.08,1.3,1.05,'wood',120):this.object(x,y,1.3,.08,1.05,'wood',120);
   o.furniture='boards';o.hdTimber=true;o.building=b.id;X.timber.push(o.id);n++;}
  if(n>=X.timberN)break;
 }
 this.rebuildSpatial?.();
 this.hordeEvent('timber','The timber they brought is inside: '+n+' boards.');
};
/* Boards under a held window are nailed across its lower half, not stood up across all of it: a man shoots out over them. */
/* And what they set is as strong as its weight and their know-how make it (EST): a heavy piece is harder to shove, and
   men who know how wedge it, nail it to the frame and brace it, where people who do not lean it there. */
const basePlace=P.holdoutPlace;
P.holdoutPlace=function(H     ,b     ,door     ,o     ,repair     ){
 if(!H||!H.horde||!on(this))return basePlace.call(this,H,b,door,o,repair);
 if(o&&o.hdTimber&&door&&door.kind==='window'&&H.want.some((w     )=>w.i===door.i&&w.kind==='low'))o.h=.9;
 const kg=massOf(o),hp0=o.hp;
 const ok=basePlace.call(this,H,b,door,o,repair);
 if(ok&&!o._hdSet){o._hdSet=true;const lead=this.outbreak.hd.ids.map((id     )=>this.units[id]).find((u     )=>u&&u.hold&&u.hold.task&&u.hold.task.obj===o.id);
  const lv=lead?lead.hdLevel||.3:this.outbreak.hd.q;
  const f=(1+Math.min(kg,150)/80)*(1+HD.build*lv);o.hp=Math.round(o.hp*f);o.maxHp=Math.max(o.maxHp||0,o.hp);
  door.maxHp=door.pieces.reduce((s2     ,id     )=>{const p=this.objects[id];return s2+(p&&p.hp>0?(p.maxHp||p.hp):0);},0);void hp0;}
 return ok;
};
/* A doorway a man can get through: nothing standing across it (a piece moved aside, or never brought, is no barrier). */
P.hordeDoorPassable=function(d     ){
 return !d.pieces.some((id     )=>{const p=this.objects[id];return p&&p.hp>0&&!(p.barricade&&p.barricade.open);});
};
/* A window with a full piece across it cannot be held from: nobody can stand at it. */
P.hordeBlocked=function(H     ,w     ){
 const o=H.doors.find((d     )=>d.i===w.bar);if(!o)return false;
 return o.pieces.some((id     )=>{const p=this.objects[id];return p&&p.hp>0&&p.h>1.0;});
};
/* A room for the bitten: as far from where the others are as the house allows, not the inner room. */
P.hordeIsoRoom=function(b     ,H     ,men     ){
 const inner=this.hordeInner(b,H),c=men.reduce((s2     ,u     )=>({x:s2.x+u.x/men.length,y:s2.y+u.y/men.length}),{x:0,y:0});
 let best=null,bs=-Infinity;
 for(const r of b.rooms){if(r===inner&&b.rooms.length>1)continue;const s2=Math.hypot(r.cx-c.x,r.cy-c.y);if(s2>bs){bs=s2;best=r;}}
 return best||b.rooms[0];
};
/* The inner room: the fewest doors and furthest from the outer ones. */
P.hordeInner=function(b     ,H     ){
 let best=null,bs=-Infinity;
 for(const r of b.rooms){
  const doors=(b.doors||[]).filter((d     )=>(d.rooms||[]).includes(r.id)).length,wins=(b.windows||[]).filter((w     )=>w.room===r.id).length;
  let far=Infinity;for(const o of H.doors)if(o.kind==='door')far=Math.min(far,Math.hypot(o.x-r.cx,o.y-r.cy));
  const s=(isFinite(far)?far:0)-doors*1.5-wins*2+Math.min(r.area||0,12)*.1;
  if(s>bs){bs=s;best=r;}
 }
 return best;
};

/* ---- the battle, each step ------------------------------------------------------------------------------------------- */
P.hordeStep=function(O     ,dt     ){
 const X=O.hd;this._hdDt=dt;
 /* mines under the rows: the store's bodies are not this.units, which is all mines.js looks under */
 if(this.mines&&this.mines.length&&this.Z&&this.Z.open&&this.forInfectedNear&&this.mineStrike){
  const MK=S.mineModel.kinds;
  for(const m of this.mines){
   if(m.gone||!MK[m.kind]||!MK[m.kind].footMine)continue;
   let hit     =null;const tr=MK[m.kind].trigger+.05;
   this.forInfectedNear(m.x,m.y,.8,(z     )=>{if(hit||!z.alive||z.dead)return;if(Math.hypot(z.x-m.x,z.y-m.y)<=tr)hit=z;});
   if(hit){this.mineStrike(m,hit,null);HD.stats.rowMines++;X.mineHits=(X.mineHits||0)+1;}
  }
 }
 if(X.report&&X.report.total)this.capture=clamp((X.report.down+X.report.passed)/X.report.total,0,1);
 const sec=Math.floor(this.time),last=X._sec;
 if(sec===last)return;
 X._sec=sec;
 const C=this.county;
 /* the horde: how far its head is, how many are on the map, waiting, past, down */
 if(C&&X.herd)X.report=this.hordeFate(O);
 /* stand to: one of them seen, or the first of them in the town */
 if(X.phase==='PREP'){
  const seen=X.ids.some((id     )=>{const u=this.units[id];return able(u)&&(u.seen||[]).some((sid     )=>{const z=this.entity?.(sid);return z&&z.zombie&&z.alive;});});
  if(seen||X.report&&X.report.on>0){
   X.phase='FIGHT';X.standAt=this.time;HD.stats.standTo++;
   this.hordeEvent('stand','STAND TO: '+(seen?'they are in sight':'the first of them are in the town')+'.');
   if(X.line)for(const id of X.line.men){const u=this.units[id];if(u&&u.hd)u.hd.jobs=[];}
   const H=this.holdouts&&this.holdouts[X.hid];if(H)this.hordeKeepPlan(H);
  }
 }
 const H=this.holdouts&&this.holdouts[X.hid];
 /* the line's fall back */
 if(X.line&&X.line.fallAt==null&&X.phase!=='PREP')this.hordeFallJudge(O);
 if(X.line&&X.line.fallAt!=null&&!X.line.closed&&H&&H.wayIn!=null){
  const out=X.line.men.map((id     )=>this.units[id]).filter((u     )=>able(u)&&u.hd&&u.hd.task&&u.hd.task.kind==='in');
  const d=H.doors.find((o     )=>o.i===H.wayIn);
  const at=d&&this.Z?(()=>{let n=0;this.forInfectedNear(d.x,d.y,5,(z     )=>{if(z.alive)n++;});return n;})():0;
  /* one closer at a time, and a dead or downed one is no closer (his task is never cleared) */
  if(d&&this.hordeDoorPassable(d)&&(!out.length||this.time-X.line.fallAt>40||at>=3)&&!H.members.some((id     )=>{const u=this.entity?.(id);return able(u)&&u.hold&&u.hold.task&&u.hold.task.kind==='close';})){
   const men=H.members.map((id     )=>this.entity?.(id)).filter(freeMan);
   const u=men.sort((a     ,c     )=>Math.hypot(a.x-d.x,a.y-d.y)-Math.hypot(c.x-d.x,c.y-d.y)||a.id-c.id)[0]||H.members.map((id     )=>this.entity?.(id)).filter(able)[0];
   if(u&&u.hold){if(u.hold.task&&u.hold.task.kind==='post'){const w=H.windows.find((x     )=>x.i===u.hold.task.window);if(w)w.post=null;}
    u.hold.task={kind:'close',door:d.i,at:this.standable({x:d.x+d.in.x*1.6,y:d.y+d.in.y*1.6},.3)};}
  }
 }
 /* the horde going on: one still walking the way it was going, at the far edge, is off the map and on its way */
 if(C&&this.Z&&this.Z.open)this.hordePass(O,C);
 /* the herd's way again, for those a noise drew off and left */
 if(C&&this.Z&&this.Z.open&&X.herd)this.hordeWalkOn(X);
 /* wire pressed flat under the bodies */
 this.hordeFlatten(X);
 /* quiet: nothing of them near anybody standing */
 const standing=X.ids.map((id     )=>this.units[id]).filter(able);
 let near=false;
 if(this.Z&&this.forInfectedNear)for(const u of standing){this.forInfectedNear(u.x,u.y,50,(z     )=>{if(z.alive)near=true;});if(near)break;}
 if(near)X.quietSince=null;else if(X.quietSince==null)X.quietSince=this.time;
};
/* The leader's judgement: whether the line can stop what is coming before it closes. A trained man goes by the numbers he
   can see coming; one less trained when they are on the line. Grabbed men, or rounds running out, settle it. */
P.hordeFallJudge=function(O     ){
 const X=O.hd,L=X.line,men=L.men.map((id     )=>this.units[id]).filter(able);
 const k=X.k;
 if(!men.length){L.fallAt=this.time;return;}
 let close=0,many=0;
 const c=men.reduce((s     ,u     )=>({x:s.x+u.x/men.length,y:s.y+u.y/men.length}),{x:0,y:0});
 if(this.Z&&this.forInfectedNear){
  this.forInfectedNear(c.x,c.y,HD.fall.near+12,(z     )=>{
   if(!z.alive)return;
   /* the many coming: in reach and on their way to us (hunting, or drawn here), not those going by */
   const d=Math.hypot(z.x-c.x,z.y-c.y),zs=z.zs,t=zs&&zs.target;
   if(d<HD.fall.near&&(d<25||t&&Math.hypot(t.x-c.x,t.y-c.y)<45))many++;
   for(const u of men)if(Math.hypot(z.x-u.x,z.y-u.y)<HD.fall.close){close++;break;}
  });
 }
 const grabbed=L.men.filter((id     )=>{const u=this.units[id];return u&&u.alive&&u.melee&&u.melee.grappledBy!=null;}).length;
 const mags=men.reduce((s     ,u     )=>s+(u.magazines?u.magazines.filter((m     )=>m.rounds>0).length:1),0)/men.length;
 const seesMany=many>=men.length*lerp(HD.fall.many[0],HD.fall.many[1],ramp(k,.55,.9));
 const onIt=close>=Math.max(2,men.length*HD.fall.closeShare);
 /* A company dug in at the city's edge is there to stop all of it, and sees all of it from the first: it goes back for
    what is on it (men taken out of the line, the line reached, the rounds gone), never for how many are coming. */
 const sp=!!L.setPiece;
 const why=sp?(grabbed>=Math.max(3,men.length*.1)?grabbed+' men of the line taken':onIt?'they are on the line':mags<HD.fall.mags?'the line is running out of rounds':null):
  grabbed?'one of them has a man of the line':onIt?'they are on the line':seesMany&&k>=.55?many+' of them coming at '+men.length+' men':mags<HD.fall.mags?'the line is running out of rounds':null;
 if(!why)return;
 L.fallAt=this.time;HD.stats.fallbacks++;
 /* The line at the city's edge has nowhere near to go: a house with five windows takes a section, not a company. It goes
    back through the town and out of the far side of it, each man the way he is, and the house behind it holds what it can. */
 if(sp){
  const W=this.map.w,Hh=this.map.h,s=X.side;
  const far=(l     )=>{const q=s==='east'?{x:2,y:l}:s==='west'?{x:W-2,y:l}:s==='north'?{x:l,y:Hh-2}:{x:l,y:2};return this.standable(q,.4);};
  for(const id of L.men){const u=this.units[id];if(!u||!u.alive||!u.hd)continue;
   const l=s==='east'||s==='west'?u.y:u.x;
   u.hd={task:{kind:'away',to:far(l),road:far(L.mid)},line:true};}
  this.hordeEvent('fall','FALL BACK: '+why+'. The line breaks back through the town.');
  return;
 }
 const H=this.holdouts[X.hid],d=H&&H.doors.find((o     )=>o.i===H.wayIn);
 /* the men inside pull what is in the doorway aside as the line runs back (holdoutOpen moves every piece still across it) */
 if(d)this.holdoutOpen(H,d,true);
 for(const id of L.men){const u=this.units[id];if(u&&u.alive&&u.hd)u.hd={task:{kind:'in',door:H?H.wayIn:null},line:true};}
 this.hordeEvent('fall','FALL BACK: '+why+'. The line goes back into the house.');
};
/* The horde's own walk off the far side: a row at the far edge that is still going where the horde was going. */
P.hordePass=function(O     ,C     ){
 const X=O.hd,W=this.map.w,H=this.map.h,s=X.side,e=HD.pass,out       =[];
 const farAt=(z     )=>s==='east'?z.x<e:s==='west'?z.x>W-e:s==='north'?z.y>H-e:z.y<e;
 this.Z.forRows((z     )=>{
  if(!z.alive||z.zrow==null||z.zrow<X.herd.i0||z.zrow>=X.herd.i1||!farAt(z))return;
  const zs=z.zs,t=zs&&zs.target;if(!zs||zs.mode==='HUNT'||(zs.cause&&zs.cause!=='county'&&zs.cause!=='follow'))return;
  /* going the horde's way: where it is going is the far edge too (one that came in at the far side, or turned back for a
     noise, is not passing) */
  if(!t||!farAt({x:t.x,y:t.y}))return;
  out.push(z);
 });
 for(const z of out){
  const i=z.zrow;
  if(!this.countyLeave(z))continue;
  const d=X.dir;
  /* outside the town as it goes (countyLeave left it where its body was, inside the edge: a noise would have walked it
     about the town where nobody could see it) */
  if(s==='east')C.x[i]=-2+C.ox;else if(s==='west')C.x[i]=W+2+C.ox;else if(s==='north')C.y[i]=H+2+C.oy;else C.y[i]=-2+C.oy;
  C.tx[i]=C.x[i]+d.x*HD.herd.beyond*2;C.ty[i]=C.y[i]+d.y*HD.herd.beyond*2;C.arrived[i]=0;C.tT[i]=this.time;
  C.E[i]=Math.max(C.E[i],.5);C.Et[i]=this.time;
  (X.gone||(X.gone=new Set())).add(i);X.passed++;HD.stats.passed++;
 }
};
/* The herd's way. One of the herd that a noise drew off walks on the way the herd was going once it has got there and
   found nothing (a while after, each its own), or once the noise is a minute and more old and it is still not there
   (packed in a crowd round where a shell burst, it never would be). infected-mind.js has one stand where it got to until
   another noise, or the others moving, take it on: at the city's edge every shell called the dead to where it burst,
   which was where they were, and a thousand of them stood packed at the town's edge out of the line's sight for a
   quarter of an hour while the rest of the horde waited behind them for room. Any noise draws it off again. */
P.hordeWalkOn=function(X     ){
 const W=this.map.w,H=this.map.h,s=X.side,fe=3,t=this.time;
 this.Z.forRows((z     )=>{
  if(!z.alive||z.zrow==null||z.zrow<X.herd.i0||z.zrow>=X.herd.i1)return;
  const zs=z.zs;if(!zs||zs.mode==='HUNT'||zs.follow||!zs.target||zs.cause==='county')return;
  const wait=10+20*hash(z.zrow,0x3a1);
  if(!(zs.reachedAt!=null&&t-zs.reachedAt>wait||t-(zs.tT??t)>60+wait))return;
  zs.target=s==='east'?{x:fe,y:z.y}:s==='west'?{x:W-fe,y:z.y}:s==='north'?{x:z.x,y:H-fe}:{x:z.x,y:fe};
  zs.tS=0;zs.tT=t;zs.cause='county';zs.reachedAt=null;zs.tkey=null;
  HD.stats.walkOn=(HD.stats.walkOn||0)+1;
 });
};
/* Concertina under a press of bodies goes flat where they press, and the rest walk over it (FICTION). */
P.hordeFlatten=function(X     ){
 if(!this.belts||!this.Z||!this.forInfectedNear)return;
 const G=S.mineGeometry;if(!G)return;
 for(const b of this.belts){
  if(b.team!==0)continue;
  const L=Math.hypot(b.x2-b.x1,b.y2-b.y1);if(!(L>0))continue;
  const cx=(b.x1+b.x2)/2,cy=(b.y1+b.y2)/2;
  b.press=b.press||[];
  this.forInfectedNear(cx,cy,L/2+2,(z     )=>{
   if(!z.alive||!G.onBelt(b,z,.3))return;
   const t=((z.x-b.x1)*(b.x2-b.x1)+(z.y-b.y1)*(b.y2-b.y1))/L,bin=clamp(Math.floor(t/2),0,Math.ceil(L/2));
   b.press[bin]=(b.press[bin]||0)+1;
   if(b.press[bin]>=HD.flat){b.press[bin]=-1e9;b.gaps.push([bin*2-.2,bin*2+2.2]);HD.stats.flattened++;X.flat=(X.flat||0)+1;}
  });
 }
};
/* Where the horde is: still coming, waiting at the edge, in the town, put down, gone on past. */
P.hordeFate=function(O     ){
 const X=O.hd,C=this.county,h=X.herd;if(!C||!h)return null;
 const ST=S.countyStates,W=this.map.w,H=this.map.h;
 let coming=0,waiting=0,on=0,down=0,passed=0,head=Infinity;
 for(let i=h.i0;i<h.i1;i++){
  const s=C.state[i];
  if(s===ST.OFF){
   if(X.gone&&X.gone.has(i)){passed++;continue;}
   coming++;
   const x=C.x[i]-C.ox,y=C.y[i]-C.oy,d=X.side==='east'?x-W:X.side==='west'?-x:X.side==='north'?-y:y-H;
   if(d<head)head=d;
  }
  else if(s===ST.HELD)waiting++;
  else if(s===ST.ON)on++;
  else if(s===ST.GONE)down++;
 }
 return{coming,waiting,on,down,passed,head:isFinite(head)?Math.max(0,Math.round(head)):null,total:h.i1-h.i0};
};

/* ---- how it ends ---------------------------------------------------------------------------------------------------- */
P.hordeResolve=function(O     ){
 if(this.result)return;
 const X=O.hd,men=X.ids.map((id     )=>this.units[id]).filter(Boolean);
 const standing=men.filter(able);
 const f=X.report||this.hordeFate(O)||{coming:0,waiting:0,on:0,down:0,passed:0};
 this.capture=f.total?clamp((f.down+f.passed)/f.total,0,1):0;
 let r=null,why=null;
 if(!standing.length&&this.time>3){r='DEFEAT';why=X.away?'The line broke; '+X.away+' of them got back through the town, and nobody is left standing at the edge of it':men.some((u     )=>u.turned||u.risen)?'Nobody is left standing; some of them are among the horde now':'Nobody is left standing';}
 /* spent: nothing more coming, what is left of it a few stragglers wandering the town, and nothing of them near anybody of
    ours for a while (those few would keep a battle going for ever without anything happening in it) */
 else if(X.phase!=='PREP'&&f.coming+f.waiting===0&&f.on<=Math.max(8,(f.total||0)*HD.spent)&&X.quietSince!=null&&this.time-X.quietSince>=60){
  r='VICTORY';why=f.passed>f.down?'The horde has gone by':'The horde is put down';
 }
 /* held to the end: half of them or more still on their feet when the time is up is a house held */
 else if(this.time>=this.operationLimit){const held=standing.length>=men.length*.5;r=held?'VICTORY':'DRAW';
  why=(held?'Held to the end':'Still holding when the time ran out')+', with '+(f.coming+f.waiting+f.on)+' of the horde still about';}
 if(!r)return;
 this.result=r;this.endReason=why;
 X.tally=this.hordeTally(why);
 this.hordeEvent('end',why+'. '+X.tally.line);
};
P.hordeTally=function(why     ){
 const X=this.outbreak.hd,men=X.ids.map((id     )=>this.units[id]).filter(Boolean),f=this.hordeFate(this.outbreak)||{};
 const T     ={why,time:Math.round(this.time),horde:f.total||0,down:f.down||0,passed:f.passed||0,left:(f.coming||0)+(f.waiting||0)+(f.on||0),
  men:men.length,standing:men.filter(able).length,dead:men.filter((u     )=>u.dead).length,away:X.away||0,turned:men.filter((u     )=>u.turned||u.risen).length,
  hurt:men.filter((u     )=>able(u)&&(u.wounds||[]).length).length,bitten:men.filter((u     )=>able(u)&&(u.bitten||u.infection)).length,
  rounds:men.reduce((s     ,u     )=>s+this.hordeRounds(u),0),startRounds:X.startRounds,mineHits:X.mineHits||0,flat:X.flat||0,
  fellBack:X.line&&X.line.fallAt!=null?Math.round(X.line.fallAt):null,standTo:X.standAt!=null?Math.round(X.standAt):null};
 const H=this.holdouts&&this.holdouts[X.hid];
 if(H){T.barred=H.doors.filter((o     )=>o.barred).length;T.breached=H.doors.filter((o     )=>o.breached).length;T.openings=H.doors.length;}
 T.line=T.standing+' of '+T.men+' standing'+(T.dead?', '+T.dead+' dead':'')+(T.away?', '+T.away+' fell back through the town':'')+(T.turned?', '+T.turned+' turned':'')+'; '+T.down+' of the '+T.horde+' put down'+(T.passed?', '+T.passed+' went by':'')+
  '; '+Math.max(0,T.startRounds-T.rounds)+' rounds fired';
 return T;
};
/* What the interface needs to say. */
P.hordeStatus=function(){
 const O=this.outbreak,X=O&&O.mission==='horde'&&O.hd;if(!X)return null;
 const men=X.ids.map((id     )=>this.units[id]).filter(Boolean);
 const f=X.report||this.hordeFate(O)||{};
 const H=this.holdouts&&this.holdouts[X.hid];
 const eta=X.phase==='PREP'&&f.head!=null?Math.round(f.head/((MIX[X.spec.mix]||MIX.mixed).mix&&!((MIX[X.spec.mix].mix.runner||0)>.02)?1.08:2.4)):null;
 return{phase:X.phase,side:X.side,who:X.who,k:X.k,leader:X.leader,fire:X.fire,eta,head:f.head,horde:f,
  men:men.length,standing:men.filter(able).length,dead:men.filter((u     )=>u.dead).length,
  keep:X.keep,barred:H?H.doors.filter((o     )=>o.barred).length:0,openings:H?H.doors.length:0,breached:H?H.doors.filter((o     )=>o.breached).length:0,
  posts:H?H.windows.filter((w     )=>w.post!=null).length:0,line:X.line?{men:X.line.men.length,fallAt:X.line.fallAt,closed:!!X.line.closed}:null,
  wire:X.wire.filter((s     )=>s.laid).length+'/'+X.wire.length,mines:X.mines.filter((m     )=>m.laid).length+'/'+X.mines.length,events:X.events.slice(-8),reading:S.hordeReadingWords(this)};
};
})();
