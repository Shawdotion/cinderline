/* GENERATED from src/mode-trades.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Three trades 7.6 — the missions: one for each trade, on the airfield of Over the river, and any trade sent on any of
   them, to see what its training does with a job that is or is not its own.

   THE IDEA. The same ground, three jobs of three weights, each the job one of the trades is for (trades.js says who
   the men are). Nothing after the start is scripted: the men act from what they know and what they can do.

     JOLLY            personnel recovery, light. DAGGER 21, a special operations H-60, was shot down in the field south-east
                      of the mall a few minutes ago; its four crew are alive, two of them badly hurt, and the town has seen
                      it come down. Two HH-60s, JOLLY 11 and 12, are holding over the far bank with a rescue team in each.
                      The low bird puts its team down by the wreck and goes off to wait; the high bird circles with its
                      guns. The team gets to the crew, treats them where they lie, gets them to the landing and calls the
                      aircraft back; the town's men come in groups, more of them the longer it takes. The measure is the
                      crew brought out alive, and the blood in them when they reach the hospital.
     NIGHTWATCH       special reconnaissance, tactical. A team of four put ashore from a boat on the west bank in the dark,
                      to watch the airfield's guard from the woods by the river: how many at each post, what guns, what
                      launchers, for the raid that will follow. Its leader reads the woods for a hide that sees the posts
                      and keeps off the tracks people walk; the team goes in as men go who do not want to be seen, watches,
                      and reports. Men come and go: the guard's patrol walks the woods' edge, and the fuel farm's pump man
                      goes down to the river intake on his round. Seen by the guard, the team breaks contact to the boat.
                      Seen by him, its leader has the old choice: let him go, who will tell the post, or hold him, whose
                      absence will be noticed. The rules of engagement forbid the third answer. The measure is the report:
                      what it got right, and how long the team stayed unseen.
     HARD LANDING     airfield seizure, heavy. A Ranger company jumps onto the airfield at night from 130 m out of three
                      C-130s running down the runway, with a special tactics team (combat controllers, pararescuemen). The
                      guard and the garrison are in the tower, the terminal and the hangars; the barracks' quick reaction
                      force comes up the road in lorries. Each platoon jumps onto its own objective and takes it, the
                      weapons squads giving fire; the company's aid post is set up where the platoons meet. The airfield is
                      the company's when every objective is taken and nothing of theirs is left fighting near the runway:
                      the combat controllers open it to the aircraft behind. The measure is the time it took, and its cost.

   Any of the trades can be sent on any mission (the screen offers the sensible ones), and the line infantry on all of
   them: that is the comparison. A trade sent on the wrong job does what its training makes it do, which is the point.

   The enemy is Zarechye's (the federation's) garrison of the airfield, as in Over the river, and its town.

   S.tradesMissions.on is the switch; nothing outside a battle with S.settings.scenario 'trades' is touched. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const TM=S.tradesMissions||(S.tradesMissions={on:true});
const on=(sim     )=>TM.on===true&&!!sim&&sim.scenario==='trades'&&!!sim.trades;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const centroid=(men     )=>({x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length});
const walks=(u     )=>!!u&&u.alive&&!u.dead&&!u.incapacitated&&!u.aboardHost&&!(u.injury&&u.injury.mobility&&u.injury.mobility!=='walk');
const mm=(t     )=>{t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};

/* ---- The morning (7.9.4) ------------------------------------------------------------------------------------------

   NIGHTWATCH used to end at the boat and keep no account of what the airfield's guard had learnt. Now the guard keeps a
   book: every way it comes to know of the team (a man of it sees one of them, it hears their shots, the pump man tells
   the post, or he is found), each at the guard's own error and in the words the post would put on the net. The book is
   what the guard knows, never the truth, and the tally sets it beside the truth.

   The pump man is a man with a round, not a loop: one round a night, expected back when it should have brought him home,
   kept at the farm by an alarm, and with no set of his own (the net gave the one man of his squad a radio). Left tied in
   the hide when the team goes, he is not forgotten: the night runs on, the post sends to look for him when he is late,
   the search walks his round with its eyes and ears, and he works at his gag and his ties. The night ends when he is
   found or comes in, or at first light, and the battle's result waits for it; the team's own verdict is the one it had
   at the boat.

   S.morningModel is the switch (S.morningSwitches lists it); with it off every battle is 7.9.3's to the bit. Figures
   marked EST are estimates. */
const MORN=S.morningModel||(S.morningModel={on:true,
 /* the night's clock: H-hour at 01:00, the tree's own night (battle-air.js); first light an hour before the thaw's
    sunrise at 06:12 (places.js's sky) */
 hour:1,firstLight:5.2,
 /* how long past the end of his round the post waits before it sends to look (EST: a quarter of an hour on a quiet
    night is late enough to wonder) */
 slack:600,
 /* the team gags him with tape and ties his hands with flex-cuffs, behind him. Working the tape loose with the jaw and
    against the ground, median and lognormal spread (EST: minutes to an hour); the cuffs, which do not give to a man
    without a blade (EST: most are still tied at first light) */
 gag:{median:2400,sd:.6},ties:{median:18000,sd:.5},
 /* a man shouting for help in a wood at night: heard to about this far by a man listening for him, every so often
    while he has the breath (EST) */
 shout:{heard:120,every:[18,45]},
 /* how afraid he is when he tells it: having seen armed men in the woods and run, or having been held at gunpoint and
    left tied (talk.js's teller's fear, 0 to 1: it sharpens the count) */
 fear:{told:.8,held:1}
});
{const L=S.morningSwitches||(S.morningSwitches=[]);if(!L.includes('morningModel'))L.push('morningModel');}
const morning=(sim     )=>MORN.on===true&&on(sim)&&!!sim.trades.watch;
/* The next night (7.9.5): HARD LANDING opened from NIGHTWATCH's book (the settings' trades.night, which THE NEXT NIGHT on
   the watch's tally fills in). Where the book puts men in the woods, the guard's officer sends two more men of the guard
   to watch that ground and the way to it from the water. S.nextNightModel is the switch; with it off, or with no book,
   HARD LANDING is as it was. */
const NEXT=S.nextNightModel||(S.nextNightModel={on:true,
 /* his reading of the ground: spots on the groves' edges this far round the named ground, a man kneeling there looking at
    it and at the way to it from the water, as far as a rifleman's goggle tube makes out a crouched man at night
    (weapons.js perceive: about 245 m) */
 ring:[40,220],reach:245
});
{const L=S.morningSwitches;if(!L.includes('nextNightModel'))L.push('nextNightModel');}
const nextNight=(sim     )=>NEXT.on===true&&on(sim)&&!!sim.trades.st&&!!sim.trades.st.night&&Array.isArray(sim.trades.st.night.book);
/* the night's clock, from battle seconds: HH:MM */
const clockOf=(t     )=>{const m=Math.floor(MORN.hour*60+t/60),h=Math.floor(m/60)%24;return String(h).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
S.morningClock=clockOf;
/* A draw of the morning's own, from the battle's seed and a tag: it never touches the battle's dice, so what the guard
   learns and how the pump man works loose change nothing else. A lognormal from two of them. */
const mdraw=(sim     ,...k       )=>hash((sim.operationSeed||sim.seed||1)|0,9173,...k);
const lognormal=(sim     ,tag     ,median     ,sd     )=>{const u=Math.max(1e-9,mdraw(sim,tag,1)),v=mdraw(sim,tag,2);return median*Math.exp(sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v));};
/* A count told on. A frightened civilian sharpens it at each telling, floor(n e^(0.4 fear - 0.1) + r) (talk.js's rule).
   A soldier counting men he saw gives the count (know.js counts a few exactly); passing on a civilian's count, the
   corporal gives a range, as a size in a contact report is given when the source is soft: three or fewer as told, more
   as that or one more ("five or six"). */
const sharpen=(n     ,fear     ,r     )=>Math.max(1,Math.floor(n*Math.exp(.4*fear-.1)+r));
const NUM=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const num=(n     )=>n<NUM.length?NUM[n]:String(n);
const menWords=(n     ,soft      )=>soft&&n>3?num(n)+' or '+num(n+1)+' men':n===1?'a man':num(n)+' men';
/* the ground the post would name: a few places on the river end of the airfield (airfield.js; TM.watch) */
const NAMED=[{x:2038,y:520,name:'the river intake'},{x:1850,y:532,name:'the old track to the intake'},{x:1835,y:430,name:'the woods by the river'},
 {x:1770,y:600,name:'the treeline above the fuel farm'},{x:2044,y:690,name:'the river bank'},{x:1850,y:650,name:'the woods south of the track'}];
const namedNear=(p     )     =>NAMED.reduce((b,n)=>!b||dist(n,p)<dist(b,p)?n:b       ,null);

/* ---- the missions ---------------------------------------------------------------------------------------------- */

const MISSIONS     ={
 jolly:{key:'jolly',title:'Jolly',kind:'Personnel recovery',weight:'light',trade:'pj',trades:['pj','seal','ranger','infantry'],time:'day',limit:1800,
  line:'DAGGER 21 is down in the field south-east of the mall with four crew alive. JOLLY 11 and 12 go in for them.'},
 watch:{key:'watch',title:'Nightwatch',kind:'Special reconnaissance',weight:'tactical',trade:'seal',trades:['seal','ranger','pj','infantry'],time:'night',limit:2100,
  line:'Four men ashore from a boat in the dark, to watch the airfield\'s guard from the woods and report.'},
 rhino:{key:'rhino',title:'Hard landing',kind:'Airfield seizure',weight:'heavy',trade:'ranger',trades:['ranger','infantry','seal'],time:'night',limit:2700,
  line:'A company parachutes onto the airfield at night and takes it, for the aircraft behind.'}
};

Object.assign(TM,{
 missions:MISSIONS,
 /* Each trade's team for each mission, by role, its leader first. */
 roles:{
  /* a rescue team of four: pararescue's combat rescue officer and three pararescuemen; a SEAL fire team with its
     corpsman; a Ranger fire team with the platoon's medic; an infantry fire team with its medic */
  jolly:{pj:['RIFLE','MEDIC','MEDIC','MEDIC'],seal:['RIFLE','RIFLE','MG','MEDIC'],ranger:['RIFLE','MG','RIFLE','MEDIC'],infantry:['RIFLE','MG','RIFLE','MEDIC']},
  /* a reconnaissance team of four */
  watch:{seal:['RIFLE','RIFLE','MG','MEDIC'],ranger:['RIFLE','MARKSMAN','RIFLE','MEDIC'],pj:['RIFLE','MEDIC','MEDIC','MEDIC'],infantry:['RIFLE','MG','RIFLE','MEDIC']},
  /* a rifle squad (its leader, two fire teams of a leader, a light machine gun, a grenadier and a rifleman) and a weapons
     squad (two medium machine guns with their crews, the 84 mm gun) */
  squad:['RIFLE','RIFLE','MG','RIFLE','RIFLE','RIFLE','MG','RIFLE','RIFLE'],
  weapons:['RIFLE','GUN','RIFLE','GUN','RIFLE','AT','RIFLE'],
  hq:['RIFLE','RIFLE','RIFLE','MEDIC','MEDIC','RIFLE'],
  st:['RIFLE','RIFLE','MEDIC','MEDIC']
 },
 jolly:{
  crash:{x:1500,y:1180},
  /* the crew round the wreck, as the crash and the fire on the way down left them, and what the crew chief has done
     for them: the pilot's thigh opened to the artery, under the tourniquet the crew chief put on it; the copilot hit
     through the side of the chest by a round that cut an artery there, where no tourniquet goes, packed with a field
     dressing that holds about half of it; the crew chief's arm cut; the door gunner whole. Each wound: region, severity,
     vessel, the share of it already under control. How much blood each has lost is a share of his own (EST). */
  crew:[
   {job:'pilot',role:'PISTOL',dx:-3,dy:3,wounds:[['legs',.5,'arterial',1,'buddyTourniquet']],blood:.66},
   {job:'copilot',role:'PISTOL',dx:-2,dy:-3,wounds:[['chest',.18,'arterial',.55,'buddy']],blood:.74},
   {job:'crew chief',role:'RIFLE',dx:-6,dy:0,wounds:[['arms',.3,'venous',.32,'self']],blood:.9},
   {job:'door gunner',role:'RIFLE',dx:-5,dy:5,wounds:[],blood:1}
  ],
  /* the rescue, holding over the far bank when the call comes; how long before it turns in (it is airborne, the crews
     briefed on the way: EST) */
  start:{x:2480,y:1240},launch:25,
  /* the landing: ground the rotor is clear on, this far from the wreck, on the side away from the town and the airfield */
  lzRing:[45,70,95],
  /* the high bird's circle over the wreck: wide enough to keep its guns on the ground round it */
  hold:250,orbitH:120,
  /* ...centred this far on the friendly side of the wreck (east, toward the river): circled round the wreck itself, the
     high bird swung over the town's edge at 75 m on every lap, and on seed 11 a burst through its tail shaft put it down
     behind the mall (EST: a high bird works from where its guns reach the wreck's surroundings, not over the enemy) */
  holdOff:{x:170,y:40},
  /* the most a team works on the crew at the wreck before its leader calls the aircraft whatever their state (s) */
  treatMax:420,
  /* how long the aircraft waits on the ground for men on their way to it (s), and how near a door a man gets in (m) */
  pickupWait:150,boardReach:4,
  /* the town's men, by its temper: each group from where it starts, when (s from the call), how many, on foot or in the
     barracks' lorries */
  waves:{
   quiet:[{at:40,key:'SEARCH 1',n:6,from:{x:800,y:1205}},{at:200,key:'QRF 1',n:8,lorry:0}],
   roused:[{at:40,key:'SEARCH 1',n:6,from:{x:800,y:1205}},{at:170,key:'QRF 1',n:8,lorry:0},{at:300,key:'SEARCH 2',n:8,from:{x:690,y:1300}},{at:420,key:'QRF 2',n:8,lorry:1}],
   swarming:[{at:30,key:'SEARCH 1',n:6,from:{x:800,y:1205}},{at:120,key:'SEARCH 2',n:8,from:{x:690,y:1300}},{at:160,key:'QRF 1',n:8,lorry:0},{at:260,key:'SEARCH 3',n:8,from:{x:560,y:1240}},
    {at:340,key:'QRF 2',n:8,lorry:1},{at:460,key:'SEARCH 4',n:10,from:{x:740,y:1250}}]
  },
  searchRoles:['RIFLE','MG','RIFLE','RIFLE','AT','RIFLE','RIFLE','MG','RIFLE','RIFLE'],
  routes:[[{x:250,y:1312},{x:250,y:1150},{x:870,y:1150},{x:1040,y:1150}],[{x:250,y:1312},{x:250,y:1150},{x:870,y:1150},{x:870,y:1060},{x:1120,y:1045}]]
 },
 watch:{
  /* the boat puts them ashore here on the west bank, and comes back to here or to the exfil point when called */
  insert:{x:2040,y:470},exfil:{x:2044,y:690},
  /* where the leader looks for a hide: the east woods, their edge toward the airfield */
  box:{x0:1770,x1:1900,y0:320,y1:700},
  /* the guard's posts the report is for: the river end of the airfield, where a raid from the water would come in */
  posts:['air defence','tower','fuel'],
  /* the guard's air defence at the river end: a hasty position on the grass between the fuel farm and the woods, covering
     the approach from the water, two launcher men and a heavy machine gun's crew (EST): what a raid by air most needs
     to know about, and close enough to the woods that watching it means lying near it */
  site:{x:1712,y:548,key:'air defence',roles:[['RIFLE','aa'],['RIFLE','aa'],['MG'],['RIFLE']]},
  /* the long eyes each trade brings: a thermal spotter's reach at night against a goggle tube's (a multiplier on the
     range at which the centre of the eye makes a man out; senses.js eyeWeight). A reconnaissance team carries handheld
     thermal imagers and spotting optics; an infantry team its leader's thermal weapon sight; a rescue team goggles (EST) */
  optics:{seal:1.6,ranger:1.6,infantry:1.25,pj:1},
  /* how long the raid wants them watched (s), how often the team sends what it has */
  watchFor:780,report:150,
  /* the fuel farm's pump man: when he sets out (s), his way to the river intake (up the treeline, then through the
     woods by the old track), how long he is there, and when the post expects him back */
  keeper:{at:330,from:{x:1672,y:738},path:[{x:1730,y:737},{x:1762,y:692},{x:1782,y:640},{x:1796,y:580},{x:1850,y:532},{x:1950,y:522},{x:2038,y:520}],stay:90,due:360,
   /* how near he must be to see a man hidden, and how fast he would make out one in plain sight (a share a second) */
   sees:28,rate:.35},
  /* the guard's patrol, two men round the airfield's east end: out along the treeline of the woods by the river, where
     anybody watching the airfield from the east would be, and back across the grass */
  patrol:[{x:1600,y:640},{x:1745,y:650},{x:1765,y:560},{x:1768,y:460},{x:1775,y:370},{x:1690,y:420},{x:1610,y:560}],
  /* the boat: from the call to the bank (s); how long it waits for men coming; seats */
  boatIn:75,boatWait:120,
  /* the garrison in the terminal, two sections; called out by an alarm, they come for the woods after turning out (s) */
  turnout:[60,120],
  /* how near to its men an enemy is who has made one out before the team counts itself seen; a shot from one of them */
  seenFrom:120
 },
 rhino:{
  /* the run-in: down the runway from the river end, at 130 m (paratroopers.js), the aircraft in trail; each platoon's stick
     centred on its own objective */
  y:420,speed:56,trail:24,interval:.32,
  /* the platoons, each for an objective (the lift's cells, mode-lift.js), in the order the aircraft run in */
  platoons:[{key:'1',obj:'tower',over:1640,extra:'st'},{key:'2',obj:'terminal',over:1150,extra:'hq'},{key:'3',obj:'hangars',over:560}],
  /* the company's aid post, where the platoons meet; the blocking position on the road from the barracks */
  ccp:{x:1180,y:600},block:{x:880,y:790,face:{x:700,y:1100}},
  /* a platoon's squad goes for its part when its leader and this many of its men are together, or after this long; the
     line's doctrine is to assemble the platoon first (its share, and how long it waits) */
  go:{men:4,wait:150,lineShare:.7,lineWait:300},
  /* the garrison by objective: men in the tower's block, the terminal, the hangars */
  garrison:{tower:6,terminal:8,hangars:8},
  /* the barracks' quick reaction force: turn-out from the first alarm (s), lorries, and a second lot */
  qrf:[{at:[240,330],lorries:2},{at:[540,660],lorries:2}],
  /* the airfield is secure when every objective is taken and nothing of theirs has been seen within this of the runway
     for this long */
  secure:{near:180,quiet:120}
 },
 stats:{battles:0}
});

const DEF={mission:'jolly',trade:null,enemy:'federation',town:'roused',timeOfDay:null,weather:'CLEAR',seed:null};
S.tradesDefaults=DEF;
S.tradesMissionList=Object.values(MISSIONS);
S.tradesSettings=function(spec     ){
 const s={...DEF,...(spec||{})};
 const Mi=MISSIONS[s.mission]||MISSIONS.jolly;
 s.mission=Mi.key;if(!s.trade||!S.trades||!S.trades[s.trade])s.trade=Mi.trade;
 return{mode:'skirmish',scenario:'trades',compactLayout:'river',squads:2,mapSize:'small',timeOfDay:s.timeOfDay||Mi.time,weather:s.weather,
  armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'thaw',country:'off',landingPrep:{},
  factions:['usa',s.enemy||'federation'],trades:s};
};

/* ---- shared pieces ---------------------------------------------------------------------------------------------- */

P.tradesEvent=function(kind     ,text     ){
 const M=this.trades;if(!M)return;
 M.events.unshift({t:Math.round(this.time),kind,text});
 if(M.events.length>120)M.events.length=120;
 if(this.log)this.log('TRADES',text);
};
P.tradesSquad=function(key     ,team     ,name     ,type     ){
 let q=this.squads.find((s     )=>s.key===key);
 if(!q){q={key,team,type:type||'ASSAULT',initial:0,index:this.squads.filter((s     )=>s.team===team).length,aggression:team?.85:1,flankSign:1,campaignName:name||key};this.squads.push(q);}
 return q;
};
P.tradesMan=function(trade     ,role     ,key     ,at     ,k     ,opt     ){
 const q=this.tradesSquad(key,0,opt&&opt.name);
 const u=this.newInfantry(0,role==='GUN'?'MG':role,key,{x:clamp(at.x,2,this.map.w-2),y:clamp(at.y,2,this.map.h-2)});
 this.tradeDress(u,trade,role,k,opt);q.initial++;
 return u;
};
P.tradesFoe=function(role     ,key     ,at     ,opt     ){
 opt=opt||{};
 const q=this.tradesSquad(key,1,opt.name,opt.type);
 const u=this.newInfantry(1,role,key,this.standable?this.standable(at):at);
 u.role=role;u.tradeFoe=opt.job||'foe';if(opt.post)u.tradePost=opt.post;
 q.initial++;
 return u;
};
/* The airfield's guard at its posts (mode-river.js's rings and the men in them). */
P.tradesPosts=function(only     ){
 const Pl=this.riverPlace,roles     ={terminal:['MG','RIFLE','AT'],tower:['MG','RIFLE','RIFLE'],fuel:['RIFLE','MG','RIFLE'],'apron west':['RIFLE','RIFLE']};
 for(const p of Pl.posts){
  if(only&&!only.includes(p.key))continue;
  const R=roles[p.key]||['RIFLE','RIFLE'],key='POST '+p.key.toUpperCase();
  R.forEach((role     ,j     )=>{
   const a=j/R.length*Math.PI*2,u=this.tradesFoe(role,key,{x:p.x+DM.cos(a)*.9,y:p.y+DM.sin(a)*.9},{name:'the post at the '+p.key,type:'SUPPORT',job:'guard',post:p.key});
   u.angle=-Math.PI/2+(j-1)*.5;u.posture='crouch';
  });
 }
};
/* A section's own order, written straight into its node (as lift-plan.js's liftOrder does), so that it acts at once and
   the company's planner hands it the same one (the hook below). */
P.tradesOrder=function(key     ,t     ){
 const M=this.trades;M.tasks[key]=t;
 const node=this.commandNet&&this.commandNet.squads&&this.commandNet.squads[key];
 if(node)node.order={squad:key,intent:t.type,task:t,objective:null,goal:{x:t.at.x,y:t.at.y},issued:this.time,commander:null,received:this.time,brief:true};
 const team=(this.squads.find((s     )=>s.key===key)||{}).team||0;
 const co=this.companyNode&&this.companyNode(team);if(co)(co.issued??={})[key]=t;
 return t;
};
P.tradesTask=function(key     ,type     ,at     ,extra     ,same     ){
 const M=this.trades,c=M.tasks[key];
 if(c&&c.type===type&&dist(c.at,at)<(same||4)&&(!extra||!extra.building||c.building===extra.building))return c;
 return this.tradesOrder(key,S._newTask(type,at,extra||{}));
};
P.tradesMen=function(key     ){return this.units.filter((u     )=>u.squad===key&&!u.dead);};
/* A lorry of the barracks with a section in it, up the road (mode-river.js's quick reaction force). */
P.tradesLorry=function(key     ,roles     ,route     ,i     ,name     ){
 this.tradesSquad(key,1,name||'the quick reaction force');
 const q=this.squads.find((s     )=>s.key===key);q.initial=roles.length;
 const truck={id:'transport-'+key.toLowerCase().replace(/\W+/g,'-'),team:1,x:route[0].x,y:route[0].y+i*14,z:0,w:7.5,d:2.5,h:2.9,material:'steel',hp:260,maxHp:260,transport:true,angle:-Math.PI/2,
  navRadius:1.35,roles:roles.slice(),cargoVehicle:null,cargoKey:null,key:'support',state:'ARRIVING',path:route.slice(1).map((p     )=>({x:p.x,y:p.y})),
  entry:{x:route[0].x,y:route[0].y},drop:route[route.length-1],unloadAt:this.time+2,departed:false,squad:key,speed:9,tradesLorry:true};
 this.transports.push(truck);
 return truck;
};

/* ---- the battle ------------------------------------------------------------------------------------------------- */

const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 if(TM.on!==true||!S.settings||S.settings.scenario!=='trades'||!this.riverPlace)return;
 this.scenario='trades';
 const st={...DEF,...(S.settings.trades||{})},Mi=MISSIONS[st.mission]||MISSIONS.jolly;
 if(!st.trade||!S.trades[st.trade])st.trade=Mi.trade;
 TM.stats.battles++;
 this.trades={st,mission:Mi.key,trade:st.trade,events:[],tasks:{},contact:{},care:[],log:[],tally:null,transfusing:0,units:0,secTrade:{}};
 this.units=[];this.squads=[];this.vehicles=[];this.transports=[];this.tank=null;this.rotors=[];
 this.operationLimit=Mi.limit;this.pathBudget=Math.max(this.pathBudget||0,20000);
 /* the airfield's halls are cleared by the drill's own look (Lift after lift 7.5, coverage.js) */
 this.coverHallCells=4000;
 if(Mi.key==='jolly')this.tradesSetupJolly();
 else if(Mi.key==='watch')this.tradesSetupWatch();
 else this.tradesSetupRhino();
 this.units.forEach((u     ,i     )=>{u.id=i;});
 this.trades.secTrade={};
 if(Mi.key==='jolly')this.tradesBoardJolly();
 if(this.resetCommandNet)this.resetCommandNet();
 if(CinderSim.menMoved)CinderSim.menMoved();
 const T=S.trades[st.trade];
 this.tradesEvent('start',Mi.title+' ('+Mi.kind.toLowerCase()+'): '+T.unit+'. '+Mi.line);
};

/* ==== JOLLY: personnel recovery ======================================================================================== */

P.tradesSetupJolly=function(){
 const M=this.trades,J=TM.jolly,tr=M.trade,R=TM.roles.jolly[tr]||TM.roles.jolly.pj;
 const c=this.standable(J.crash)||J.crash;
 const J0     =M.jolly={phase:'CALL',crash:{x:c.x,y:c.y},lz:null,low:null,high:null,wreck:null,teamA:'JOLLY 11 TEAM',teamB:'JOLLY 12 TEAM',crew:'DAGGER 21',
  landedAt:null,onSceneAt:null,readyAt:null,calledAt:null,pickupAt:null,liftAt:null,outAt:null,highIn:null,firstCare:null,waves:[],saved:[]};
 /* the wreck: drawn as a downed aircraft, and a thing in the battle a man can lie behind (thin skin over a frame) */
 const w=this.rotorMake('h60',0,{x:c.x,y:c.y,angle:0,h:0,speed:0,state:'DOWN',callsign:'DAGGER 21'});
 w.downAt=-150;w.damaged=true;w.why='shot down';for(const k of w.crew)k.out=true;
 J0.wreck=w.id;
 /* (the cockpit and cabin, inside the drawn fuselage: the skin a man lies behind; the boom is too thin to matter) */
 const hull=this.object(c.x+1.4,c.y,5.6,1.7,1.55,'steel',240,.5);hull.fixture='wreck';
 /* the crew, where they got out of it */
 J.crew.forEach((C     ,i     )=>{
  const u=this.tradesMan('aircrew',C.role,J0.crew,this.standable({x:c.x+C.dx,y:c.y+C.dy}),900+i,{lead:i===2,name:'the crew of DAGGER 21'});
  u.tradeJob=C.job;u.tradeSurvivor=true;
  for(const [region,sev,vessel,ctl,tier] of C.wounds){
   this._woundCtx={vessel};this.addWound(u,region,sev,'gunshot',0,null);this._woundCtx=null;
   const w=u.wounds[u.wounds.length-1];if(w&&ctl){w.control=ctl;w.treated=true;w.careTier=tier;w.treatedAt=0;if(ctl>=1)w.bleed=0;}
  }
  u.vitals.blood=C.blood;u.posture='prone';
  if(this.refreshBleeding)this.refreshBleeding(u);
 });
 /* the landing: on the side away from the town and the airfield's posts, where the fewest of the posts see it */
 const posts=this.riverPlace.posts;
 let best=null;
 for(let a=-.6;a<=1.9;a+=.25)for(const r of J.lzRing){
  const p={x:c.x+DM.cos(a)*r,y:c.y+DM.sin(a)*r},T=CinderRotors.TYPES.h60;
  const s=this.rotorSpot(p,T,8,[c]);if(!s)continue;
  const seen=posts.filter((q     )=>!(this.protectedAt&&this.protectedAt(s,q,'stand'))).length;
  const score=seen*60+Math.abs(dist(s,c)-65)*.5;
  if(!best||score<best.score)best={x:s.x,y:s.y,score,seen};
 }
 J0.lz=best?{x:best.x,y:best.y}:(this.rotorSpot({x:c.x+70,y:c.y+30},CinderRotors.TYPES.h60,120,[c])||{x:c.x+70,y:c.y+30});
 J0.lzSeen=best?best.seen:null;
 /* the rescue: two HH-60s holding over the far bank, a team in each */
 const S0=J.start;
 const low=this.rotorMake('h60',0,{x:S0.x,y:S0.y,angle:Math.PI,h:30,speed:50,state:'WAITING',callsign:'JOLLY 11',skill:.86});
 const high=this.rotorMake('h60',0,{x:S0.x+70,y:S0.y-90,angle:Math.PI,h:45,speed:50,state:'WAITING',callsign:'JOLLY 12',skill:.86});
 J0.low=low.id;J0.high=high.id;
 R.forEach((role     ,i     )=>{const u=this.tradesMan(tr,role,J0.teamA,{x:2190,y:S0.y},10+i,{lead:i===0,name:'JOLLY 11\'s team'});u.tradeJob='rescue';u.tradeHost=low.id;});
 R.forEach((role     ,i     )=>{const u=this.tradesMan(tr,role,J0.teamB,{x:2190,y:S0.y-90},20+i,{lead:i===0,name:'JOLLY 12\'s team'});u.tradeJob='rescue';u.tradeHost=high.id;});
 /* the airfield's guard at its posts; the town's men by their own clock */
 this.tradesPosts();
 J0.waves=(J.waves[M.st.town]||J.waves.roused).map((w     )=>({...w,sent:false}));
};
/* The teams into their seats, once every man has his number. */
P.tradesBoardJolly=function(){
 for(const h of this.rotors){h.men=[];if(h.seats)h.seats.fill(null);}
 for(const u of this.units)if(u.tradeHost){const h=this.rotorById(u.tradeHost);if(h)this.rotorBoard(h,u);}
};

/* The town's men: each group from where it starts, for the wreck. */
P.tradesJollyWaves=function(){
 const M=this.trades,J0=M.jolly,J=TM.jolly;
 for(const w of J0.waves){
  if(w.sent||this.time<w.at)continue;
  w.sent=true;
  const roles=J.searchRoles.slice(0,w.n);
  if(w.lorry!=null){
   this.tradesLorry(w.key,roles,J.routes[w.lorry%J.routes.length],w.lorry,'the barracks\' quick reaction force');
   this.tradesEvent('enemy','The barracks send '+roles.length+' men in a lorry for the wreck.');
  }else{
   roles.forEach((role     ,j     )=>this.tradesFoe(role,w.key,{x:w.from.x+(j%4)*2.5,y:w.from.y+Math.floor(j/4)*2.5},{name:'the town\'s men',job:'search'}));
   this.tradesEvent('enemy',roles.length+' men come out of the town for the wreck.');
   if(this.refreshCommandStructure&&this.commandNet)this.refreshCommandStructure();
  }
 }
};

P.tradesJolly=function(){
 const M=this.trades,J0=M.jolly,J=TM.jolly,c=J0.crash;
 const low=this.rotorById(J0.low),high=this.rotorById(J0.high);
 const crew=this.units.filter((u     )=>u.tradeSurvivor);
 const A=this.tradesMen(J0.teamA),B=this.tradesMen(J0.teamB);
 const ground=A.filter((u     )=>!u.aboardHost).concat(B.filter((u     )=>!u.aboardHost));
 const lee={x:c.x+(J0.lz.x-c.x)/dist(J0.lz,c)*6,y:c.y+(J0.lz.y-c.y)/dist(J0.lz,c)*6};
 const townward={x:c.x-300,y:c.y+40};
 this.tradesJollyWaves();
 /* Where a casualty is carried: the lee of the wreck while the team works there, the landing once the pickup is called,
    and a carry already going somewhere else turns for it (7.9.2). Left to medical.js a casualty went to his side's
    collection point, six hundred metres east: on seed 11 the crew carried their copilot that way, away from the team
    coming for him, and since a man being carried is nobody else's to treat, he died on the carry. */
 const ccp=this.standable(J0.phase==='PICKUP'?J0.lz:lee);
 /* (Pristan 7.10) Once the pickup is called, every man of ours on the ground is packaged for the move: the care his medic
    gives him from then on is what goes with him, not three minutes of pressure at the wreck while the aircraft waits
    (trades.js sofPackage; nothing without the trades' medicine, S.sofTradesModel). */
 for(const u of this.units){
  if(u.team!==0||u.dead||u.aboardHost||u.tradeFoe||u.tradeCivilian)continue;
  if(!u.aidPostOverride||dist(u.aidPostOverride,ccp)>1)u.aidPostOverride=ccp;
  if(u.dragging!=null&&u.dragTo&&dist(u.dragTo,ccp)>2){u.dragTo={...ccp,post:true,rear:true,override:true};u.dragRoute=null;u.path=[];}
  if(J0.phase==='PICKUP'&&this.sofPackage)this.sofPackage(u,'the pickup');
 }
 /* the first care any of the rescue gives the crew */
 if(J0.firstCare==null&&M.care.some((k     )=>k.by!=null&&k.by!==k.to&&this.unitById(k.by)?.tradeJob==='rescue'&&crew.some((u     )=>u.id===k.to))||J0.firstCare==null&&this.units.some((u     )=>u.tradeJob==='rescue'&&u.treating!=null&&this.unitById(u.treating)?.tradeSurvivor))J0.firstCare=this.time;
 if(J0.phase==='CALL'&&this.time>=J.launch){
  const lz=J0.lz;
  this.rotorFly(low,[{x:2380,y:lz.y+70},{x:1960,y:lz.y+70,v:45},{x:lz.x+230,y:lz.y+25,v:28}],'land',{lz,task:'insert',unload:true});
  this.rotorFly(high,[{x:2380,y:c.y-60},{x:1960,y:c.y-40}],'orbit',{orbit:{x:c.x+J.holdOff.x,y:c.y+J.holdOff.y,r:J.hold,h:J.orbitH,dir:1,speed:40},task:'cover'});
  J0.phase='INBOUND';
  this.tradesEvent('rescue','JOLLY 11 and JOLLY 12 turn in low over the river for DAGGER 21: the low bird to land '+Math.round(dist(J0.lz,c))+' m from the wreck, the high bird to circle over it with its guns.');
 }
 /* the low bird put its team down: it goes off to wait out of the fight, and comes back when it is called */
 if(J0.phase==='INBOUND'&&low.task==='insert'&&(low.state==='LANDED'||low.state==='UNLOADING')&&J0.landedAt==null){J0.landedAt=this.time;this.tradesEvent('rescue','JOLLY 11 is down: its team is out.');}
 if(J0.phase==='INBOUND'&&J0.landedAt!=null&&low.state==='LANDED'&&!low.men.length){
  this.rotorLift(low,[{x:J0.lz.x+260,y:J0.lz.y+70}],'hold',{hold:{x:J0.lz.x+560,y:J0.lz.y+90,r:220},task:'wait'});
  J0.phase='ON GROUND';
 }
 if(J0.phase==='CALL'||J0.phase==='INBOUND'&&J0.landedAt==null){this.tradesCrewHold(lee,townward);return;}
 /* on the ground: to the wreck; there, round it while the crew are treated */
 const onScene=A.filter(walks);
 if(J0.onSceneAt==null&&onScene.length&&dist(centroid(onScene),c)<16){J0.onSceneAt=this.time;this.tradesEvent('rescue','The team is at the wreck'+(J0.firstCare!=null?'':': to the crew')+' '+mm(this.time-(J0.landedAt||this.time))+' after landing.');}
 for(const key of [J0.teamA,J0.teamB]){
  const men=this.tradesMen(key).filter((u     )=>!u.aboardHost);if(!men.length)continue;
  if(J0.readyAt!=null)this.tradesTask(key,'WITHDRAW',this.standable(J0.lz),{pace:'run',pickup:true,label:'the landing',reason:'To the aircraft with the crew'},8);
  else if(dist(centroid(men),c)>18&&!(J0.onSceneAt!=null&&key===J0.teamA))this.tradesTask(key,'MOVE',this.standable(lee),{pace:'run',bound:'auto',label:'the wreck',reason:'To DAGGER 21\'s crew'},6);
  else this.tradesTask(key,'DEFEND',this.standable(lee),{face:townward,reason:'Round the wreck while the crew are treated'},6);
 }
 /* the crew: round their wreck, the ones who can fight, until they go to the aircraft */
 this.tradesCrewHold(lee,townward);
 /* the leader's call: the crew packaged (their bleeding under control, and whole blood running into any who need it
    where the team carries some), or as long as he will stay, or his men too few to stay */
 const lead=A.find((u     )=>u.isCommander&&walks(u))||A.find(walks)||B.find(walks);
 const BL=S.tradesModel.blood,carried=ground.reduce((s     ,u     )=>s+(u.alive?u.tradeBlood||0:0),0);
 const bleeding=crew.filter((u     )=>!u.dead&&!u.aboardHost&&u.vitals.bleed>.0015).length;
 const wanting=carried?crew.filter((u     )=>!u.dead&&!u.aboardHost&&u.vitals.blood<BL.wants&&!u.tradeTransfusion&&u.vitals.bleed<=BL.controlled).length:0;
 const fit=ground.filter(walks).length;
 if(J0.readyAt==null&&J0.onSceneAt!=null&&(bleeding===0&&wanting===0&&this.time-J0.onSceneAt>45||this.time-J0.onSceneAt>J.treatMax||fit<2)){
  J0.readyAt=this.time;J0.phase='PICKUP';
  this.tradesEvent('rescue',(lead?(this.ensurePerson(lead)?.name||'The team leader'):'The team')+' calls for the pickup: '+(bleeding===0&&wanting===0?'the crew are packaged, bleeding under control'+(M.units?' and blood running in':''):fit<2?'too few of us left on our feet to stay':'as long as we can stay')+'.');
 }
 /* which aircraft can still do the work: the low bird, unless it is lost or gone home hurt */
 const usable=(h     )=>!!h&&this.rotorLive(h)&&h.task!=='out';
 const lowLost=!usable(low);
 /* the high bird's team goes in if the first team is down to one man on his feet, or the low bird is lost */
 if(J0.highIn==null&&usable(high)&&J0.landedAt!=null&&(A.filter(walks).length<=1||lowLost)){
  const spot=this.rotorSpot({x:J0.lz.x+(lowLost?0:22),y:J0.lz.y+(lowLost?0:18)},high.type,90,[c])||J0.lz;
  this.rotorFly(high,[{x:spot.x+200,y:spot.y+30,v:28}],'land',{lz:spot,task:'insert',unload:true});
  J0.highIn=this.time;
  this.tradesEvent('rescue','JOLLY 12 comes in: '+(lowLost?'JOLLY 11 is lost; its team goes in, and it will be the pickup':'its team goes in to help'));
 }
 /* JOLLY 12 put its team down: it goes up again to circle until the pickup */
 if(J0.highIn!=null&&high&&high.task==='insert'&&high.state==='LANDED'&&!high.men.length){
  this.rotorLift(high,[{x:high.x+200,y:high.y+40}],'orbit',{task:'cover'});high.orbit={x:c.x+J.holdOff.x,y:c.y+J.holdOff.y,r:J.hold,h:J.orbitH,dir:1,speed:40};
 }
 /* the pickup: an aircraft back to the landing, once the crew are packaged; again after going round */
 if(J0.phase==='PICKUP'){
  const pickup=[low,high].find(h=>usable(h)&&h.task==='pickup')||[low,high].find(usable);
  if(J0.calledAt==null&&this.time>=(J0.recallAt||0)&&pickup){
   J0.calledAt=this.time;
   const at=this.rotorSpot(J0.lz,pickup.type,40,[c])||J0.lz;
   pickup.seats.length=Math.max(pickup.seats.length,14);for(let i=0;i<14;i++)if(pickup.seats[i]===undefined)pickup.seats[i]=null;
   pickup.pickupAt=null;
   this.rotorFly(pickup,[{x:at.x+180,y:at.y+40,v:26}],'land',{lz:at,task:'pickup'});
   this.tradesEvent('rescue',pickup.callsign+' is called in to the landing for the pickup.');
  }
  this.tradesJollyBoard();
 }
};
/* The crew round the wreck: the two who can fight lie behind it facing the town; the hurt lie still. */
P.tradesCrewHold=function(lee     ,face     ){
 const J0=this.trades.jolly;
 const men=this.tradesMen(J0.crew).filter((u     )=>!u.aboardHost);if(!men.length)return;
 if(J0.readyAt!=null)this.tradesTask(J0.crew,'WITHDRAW',this.standable(J0.lz),{pace:'walk',pickup:true,label:'the landing',reason:'To the aircraft'},8);
 else this.tradesTask(J0.crew,'DEFEND',this.standable({x:lee.x-4,y:lee.y}),{face,reason:'Behind the wreck: the town is coming'},6);
};
/* Men within reach of a door get in: the wounded put in by whoever brought them, the crew first and the rescue's men last
   (mode-river.js's pickup). The aircraft lifts when everybody it is waiting for is aboard. Hit hard on the ground, or
   waiting too long, it lifts anyway: hurt, it goes home with whoever it has; whole, it goes round and comes back when it
   is called again, while there is anybody on the ground who can still put the wounded in. */
P.tradesJollyBoard=function(){
 const M=this.trades,J0=M.jolly,J=TM.jolly;
 for(const h of [this.rotorById(J0.low),this.rotorById(J0.high)]){
  if(!h||h.task!=='pickup'||h.state!=='LANDED'&&h.state!=='BOARDING')continue;
  if(h.pickupAt==null){h.pickupAt=this.time;h.state='BOARDING';J0.pickupAt=J0.pickupAt??this.time;this.tradesEvent('rescue',h.callsign+' is down at the landing for the pickup.');}
  const door=this.rotorDoorPoint?this.rotorDoorPoint(h,[1,3.1,0]):this.rotorToWorld(h,[1,3.1,0]);
  const hurtNear=(u     )=>this.units.some((v     )=>v.tradeSurvivor&&!v.dead&&!v.aboardHost&&!walks(v)&&v.draggedBy==null&&dist(v,u)<25);
  for(const u of this.units){
   if(u.team!==0||u.dead||u.aboardHost||u.tradeFoe||u.tradeCivilian)continue;
   if(!u.alive&&!u.incapacitated)continue;
   /* a man on his feet with nobody to carry makes for the door; a rescuer by a hurt man who is not yet being carried stays */
   if(u.alive&&!u.incapacitated&&u.dragging==null&&u.treating==null&&this.time>=(u.tradeBoardAt||0)&&dist(u,h)<260&&!(u.tradeJob==='rescue'&&hurtNear(u))){
    u.tradeBoardAt=this.time+3;
    if(this.assignTactical)this.assignTactical(u,this.standable(door),'To the aircraft');
    u.paceOrder='sprint';u.commitUntil=this.time+3;
   }
   if(dist(u,h)>J.boardReach+h.type.hull.w/2)continue;
   if(!u.alive&&u.draggedBy==null&&!this.units.some((m     )=>m.team===0&&m.alive&&dist(m,u)<2.5))continue;
   if(u.tradeJob==='rescue'&&this.units.some((v     )=>v.tradeSurvivor&&!v.dead&&!v.aboardHost&&(v.alive||v.incapacitated)&&dist(v,h)<120))continue;
   /* (Every man aboard: in at its door in his own time) */
   if(this.rotorBoardAtDoor)this.rotorBoardAtDoor(h,u,{go:false});
   else{if(u.draggedBy!=null){const d=this.unitById(u.draggedBy);if(d)d.dragging=null;u.draggedBy=null;}if(h.seats.some((s     )=>s==null))this.rotorBoard(h,u);}
  }
  const coming=this.units.filter((u     )=>u.team===0&&!u.dead&&!u.aboardHost&&!u.tradeFoe&&!u.tradeCivilian&&(u.alive||u.incapacitated)&&dist(u,h)<420);
  const crewLeft=coming.filter((u     )=>u.tradeSurvivor).length,ableLeft=coming.filter(walks).length;
  const waited=this.time-h.pickupAt,full=h.seats.every((s     )=>s!=null),hammered=(h.recent||[]).length>=4;
  if(!(full||!coming.length&&waited>4||waited>J.pickupWait*(crewLeft?2:1)||h.damaged&&waited>40||hammered&&waited>30))continue;
  const home=!coming.length||full||h.damaged||!ableLeft;
  if(home){
   this.rotorLift(h,[{x:h.x+140,y:h.y+30},{x:2360,y:h.y+40},{x:3200,y:h.y+40}],'out',{task:'out'});
   J0.liftAt=J0.liftAt??this.time;
   /* men still on the ground: the other aircraft is called for them, if there is one that can come */
   if(coming.length){J0.calledAt=null;J0.recallAt=this.time+20;}
   this.tradesEvent('rescue',h.callsign+' lifts for home with '+h.men.length+' aboard'+(crewLeft?', and '+crewLeft+' of the crew still on the ground':'')+'.');
  }else{
   this.rotorLift(h,[{x:J0.lz.x+260,y:J0.lz.y+70}],'hold',{hold:{x:J0.lz.x+560,y:J0.lz.y+90,r:220},task:'wait'});
   J0.calledAt=null;J0.recallAt=this.time+40;J0.goRounds=(J0.goRounds||0)+1;
   this.tradesEvent('rescue',h.callsign+' lifts under fire with '+h.men.length+' aboard and goes round: it will come back when it is called.');
  }
 }
 /* the other aircraft leaves with the last of them */
 const low=this.rotorById(J0.low),high=this.rotorById(J0.high);
 if(J0.liftAt!=null)for(const h of [low,high]){
  if(!h||h.task==='out'||!this.rotorLive(h)||h.state==='LANDED'||h.state==='BOARDING'||h.state==='UNLOADING')continue;
  if(this.units.some((u     )=>u.team===0&&!u.dead&&!u.aboardHost&&!u.tradeFoe&&!u.tradeCivilian&&(u.alive||u.incapacitated)))continue;
  h.state='ENROUTE';h.route=[{x:2360,y:h.y},{x:3200,y:h.y}];h.then='out';h.task='out';
 }
};

/* ==== NIGHTWATCH: special reconnaissance =============================================================================== */

P.tradesSetupWatch=function(){
 const M=this.trades,W=TM.watch,tr=M.trade,R=TM.roles.watch[tr]||TM.roles.watch.seal;
 const W0     =M.watch={phase:'IN',key:'RECCE',hide:null,spots:[],arrivedAt:null,watchFrom:null,reports:[],seen:{},kit:{},nextReport:null,
  compromisedAt:null,compromisedBy:null,keeper:null,choice:null,choiceAt:null,heldBy:null,alarmAt:null,alarmWhy:null,alarmAt0:null,
  boat:{state:'OFF',called:null,at:null,men:[],x:W.exfil.x,y:W.exfil.y,id:'boat'},exfil:null,outAt:null,seenBy:{}};
 M.contact[W0.key]='break';
 const at=this.standable(W.insert);
 R.forEach((role     ,i     )=>{
  const u=this.tradesMan(tr,role,W0.key,{x:at.x-i*2.2,y:at.y+i*1.4},40+i,{lead:i===0,name:'the reconnaissance team'});
  const optic=W.optics[tr]||1;if(optic>1&&(i<2||tr!=='infantry'&&i<3))u.tradeOptic=optic;
  u.tradeJob='recce';u.covert=true;u.manual=true;u.manualUntil=Infinity;u.roe='hold';u.posture='crouch';u.path=[];
 });
 this.covertWork=(this.covertWork||0)+R.length;
 /* the airfield's guard; the patrol; the garrison in the terminal; the pump man */
 this.tradesPosts();
 /* a launcher team at the tower's post: what the raid's aircraft most want to know about */
 {const p=this.riverPlace.posts.find((q     )=>q.key==='tower'),u=this.tradesFoe('RIFLE','POST TOWER',{x:p.x+3.5,y:p.y+3},{name:'the post at the tower',type:'SUPPORT',job:'guard',post:'tower'});u.aaKind='old';u.posture='crouch';}
 {const A=W.site;A.roles.forEach(([role,aa]     ,j     )=>{const a=j/A.roles.length*Math.PI*2,u=this.tradesFoe(role,'AIR DEFENCE',{x:A.x+DM.cos(a)*2.2,y:A.y+DM.sin(a)*2.2},{name:'the air defence site',type:'SUPPORT',job:'guard',post:A.key});
  u.posture='crouch';u.angle=DM.atan2(560-A.y,2100-A.x)+(j-1.5)*.6;if(aa)u.aaKind='old';});}
 const pa=W.patrol[0];
 /* its leader with the post's one pair of goggles */
 ['RIFLE','RIFLE'].forEach((role,j)=>{const u=this.tradesFoe(role,'PATROL',{x:pa.x+j*2,y:pa.y},{name:'the guard\'s patrol',job:'patrol'});u.posture='stand';u.nightSight=j===0;});
 const T=this.riverPlace;
 for(let g=0;g<2;g++)['RIFLE','MG','RIFLE','AT','RIFLE','RIFLE','MEDIC','RIFLE'].forEach((role,j)=>{
  const u=this.tradesFoe(role,'GARRISON '+(g+1),{x:1040+g*120+(j%4)*4,y:768+Math.floor(j/4)*6},{name:'the terminal\'s garrison',job:'garrison'});u.posture='prone';
 });
 /* the pump man works for the fuel farm: he is of the airfield's side (its guards let him be), unarmed, and nobody's target
    (the trades never shoot an unarmed man; selectTarget and perceive below keep him out of every sight picture) */
 const K=W.keeper,k=this.newInfantry(1,'RIFLE','KEEPER',this.standable(K.from));
 k.tradeCivilian=true;k.civilian=true;k.vip=true;k.noFirearm=true;k.manual=true;k.manualUntil=Infinity;k.roe='hold';k.rounds=0;k.reserveRounds=0;k.magazines=[];k.spareMagazines=[];
 k.armour=null;k.headgear='bare';k.routine={pose:'walk',unarmed:true,dress:'civilian',face:0};k.intent='At the fuel farm';k.posture='stand';
 this.tradesSquad('KEEPER',1,'the fuel farm\'s pump man').initial=1;
 W0.keeper={state:'HOME',leg:0,until:null,seenTeam:0,saw:null,id:null};
 /* The morning: the post expects him back when his round should have brought him home, there and back at his walk and
    his time at the intake, and a while after (the old figure missed him before he reached the intake); he carries no
    set (the net hands one to the leader of every squad, and his squad is himself), and the guard's book opens */
 if(morning(this)){
  let len=0;const pts=[K.from,...K.path];for(let i=1;i<pts.length;i++)len+=dist(pts[i-1],pts[i]);
  W0.keeper .due=K.at+2*len/1.25+K.stay+MORN.slack;
  k.radioBattery=0;
  W0.book=[];
 }
 /* the hide: the leader's reading of the woods, before he goes in */
 this.tradesChooseHide();
};
/* The hide. Candidates on the woods' edge (the groves in the box): each scored by what it sees of the posts it is to watch
   (a clear line from a man kneeling there to a man standing at each, within what goggles show at night), by how many of the
   posts would see a man there, and by how near it is to where people walk. How heavily the last two weigh is the leader's
   fieldcraft: a novice takes the best view; an old hand gives up some of it to be off the tracks and out of the posts'
   eyes. The track he can know of is the pump man's (he sees it walking in, if he is looking): the patrol's route he cannot. */
P.tradesChooseHide=function(){
 const M=this.trades,W=TM.watch,W0=M.watch,B=W.box,Pl=this.riverPlace;
 const lead=this.units.find((u     )=>u.squad===W0.key&&u.isCommander);
 const craft=(this.ensurePerson(lead)?.skills?.fieldcraft)??.6;
 const posts=W.posts.map((k     )=>k===W.site.key?W.site:Pl.posts.find((p     )=>p.key===k)).filter(Boolean);
 const track=W.keeper.path.concat([W.keeper.from]);
 const nearTrack=(p     )=>{let m=1e9;for(let i=0;i<track.length-1;i++){const a=track[i],b=track[i+1],dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1);m=Math.min(m,Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y));}return m;};
 const gz=(p     )=>this.heightAt?this.heightAt(p.x,p.y):0;
 const team=this.units.filter((u     )=>u.squad===W0.key);
 const optic=Math.max(1,...team.map((u     )=>u.tradeOptic||1));
 /* what the eye model makes of a man crouched at a post at night through a goggle tube (weapons.js perceive: 500 m x the
    night's .28 x crouched .8 x the tube's 2.2), a marksman's sight 800, times the optic the team brings */
 const reach=(team.some((u     )=>u.weapon==='MARKSMAN')?394:246)*optic;
 const cands=[];
 for(const z of this.zones||[]){
  if(z.type!=='grove'||z.x<B.x0||z.x>B.x1||z.y<B.y0||z.y>B.y1)continue;
  /* the treeline toward the airfield: just inside its edge, and on it, where the crowns are behind a man and not between
     him and what he watches */
  for(const k of [-.9,-.6,-.3,0,.3,.6,.9])for(const f of [.9,1.02]){const a=Math.PI+k,p={x:z.x+DM.cos(a)*z.r*f,y:z.y+DM.sin(a)*z.r*f};if(!this.blocked(p.x,p.y,1))cands.push({x:p.x,y:p.y,grove:z});}
 }
 let best=null;
 for(const p of cands){
  const eye={x:p.x,y:p.y,z:gz(p)+1};
  let view=0,eyes=0;
  for(const q of posts){
   const d=dist(p,q);
   /* what goggles show of a man crouched in a sandbag ring at night (weapons.js perceive: about 245 m to a rifleman's
      tube, 390 m through a marksman's sight), and a little beyond for the marksman */
   if(d<reach*1.25&&this.rotorLine(eye,{x:q.x,y:q.y,z:gz(q)+1.4})){
    /* and through the leaves: what the trees between let through (trees.js foliageSee), a man lying at the hide, one
       crouched at the post */
    const leaf=this.foliageSee?this.foliageSee({x:p.x,y:p.y,posture:'prone'},{x:q.x,y:q.y,posture:'crouch'}):1;
    if(d<reach*leaf)view+=(1-d/(reach*2.5))*leaf;
   }
   /* a position whose men could see a man kneeling there: worse the nearer it is (a goggle tube makes out a man
      kneeling at about 150 m, weapons.js perceive; within it the position is a danger, not just a view) */
   if(this.protectedAt&&!this.protectedAt(p,q,'crouch'))eyes+=d<150?1+(150-d)/50:.5;
  }
  /* and the guard's round, which a leader who has watched the ground knows the line of (the patrol walks the treeline) */
  let walk=1e9;for(let i=0;i<W.patrol.length;i++){const a=W.patrol[i],b=W.patrol[(i+1)%W.patrol.length],dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1,s=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1);walk=Math.min(walk,Math.hypot(a.x+dx*s-p.x,a.y+dy*s-p.y));}
  const t=nearTrack(p);
  /* a hide that sees nothing is no hide; among those that see, the view against what the leader knows of being found:
     the posts' eyes, the tracks people walk; how much he weighs them is his fieldcraft */
  const score=view>0?view*10-craft*(eyes*2+Math.max(0,40-t)*.3+Math.max(0,50-walk)*.12):-50+t*.01;
  if(!best||score>best.score)best={x:p.x,y:p.y,score,view,eyes,track:t};
 }
 const h=best||{x:1840,y:560,view:0,eyes:0,track:99};
 W0.hide={x:h.x,y:h.y};W0.lookAt={x:posts.reduce((s     ,q     )=>s+q.x,0)/posts.length,y:posts.reduce((s     ,q     )=>s+q.y,0)/posts.length};W0.hideRead={view:+h.view.toFixed(2),eyes:h.eyes,track:Math.round(h.track),craft:+craft.toFixed(2),cands:cands.length};
 /* each man's place in it: a star a couple of metres across, the leader at its front */
 const face=DM.atan2(620-h.y,1600-h.x);
 const offs=[[0,0],[-2.2,-1.6],[-2.2,1.6],[-4,0]];
 W0.spots=offs.map(([f,s])=>this.standable({x:h.x+DM.cos(face)*f-DM.sin(face)*s,y:h.y+DM.sin(face)*f+DM.cos(face)*s}));
 W0.face=face;
};

/* The team in, man by man, as the recovery teams move (extraction.js stepOperator: down when looked at, round a contact
   seen close, bounds when watched). The leader goes for the hide; each man follows the one in front a few paces back. */
P.tradesWatchMove=function(dt     ){
 const M=this.trades,W0=M.watch,W=TM.watch;
 /* the pump man walks where his round takes him */
 const k0=W0.keeper,k=k0&&k0.id!=null?this.unitById(k0.id):null;
 /* along the battle's own route to where his round takes him (pathTo), round the bund and the post's sandbags */
 if(k&&k.alive&&k0.to&&dist(k,k0.to)>.05){
  /* (The morning, once its night has begun: planned again when where he is going changes, not each half second because
     the place was written afresh; over a night that runs on for hours it is most of his cost) */
  const fresh=morning(this)&&W0.night!=null?!k0.pathFor||k0.pathFor.x!==k0.to.x||k0.pathFor.y!==k0.to.y:k0.pathFor!==k0.to;
  if(fresh){k0.pathFor=k0.to;k0.path=this.pathTo?(this.pathTo(k,k0.to)||[]).map((p     )=>({x:p.x,y:p.y})):[];}
  while(k0.path&&k0.path.length&&dist(k,k0.path[0])<1.25)k0.path.shift();
  const nx=k0.path&&k0.path.length?k0.path[0]:k0.to;
  this.nudgeToward(k,nx,k0.pace*dt);k.posture='stand';k.angle=DM.atan2(nx.y-k.y,nx.x-k.x);
 }
 /* covert until seen: nobody's drills but this move them (the battle's own setup hands every man back to his section) */
 const men=this.units.filter((u     )=>u.squad===W0.key&&u.alive&&!u.aboardHost&&u.covert&&!u.exposed);
 for(const u of men){u.manual=true;u.manualUntil=Infinity;u.roe='hold';}
 if(!men.length)return;
 /* a man wedged against a trunk in the woods (stood in a cell the ground calls blocked, every step he tries refused) is
    set on the nearest open ground and plans again: not twenty seconds without half a metre made while short of his place */
 for(const u of men){
  const S0=u._tw||(u._tw={x:u.x,y:u.y,t:this.time});
  if(Math.hypot(u.x-S0.x,u.y-S0.y)>.5){S0.x=u.x;S0.y=u.y;S0.t=this.time;continue;}
  const goal=W0.phase==='IN'?W0.hide:W0.phase==='OUT'?W.exfil:null;
  if(goal&&this.time-S0.t>20&&dist(u,goal)>6){
   const p=this.standable({x:u.x,y:u.y});
   if(p&&Math.hypot(p.x-u.x,p.y-u.y)>.05){u.x=p.x;u.y=p.y;}else{u.x+=(this.random()-.5)*1.2;u.y+=(this.random()-.5)*1.2;}
   u.path=[];u.routeAt=0;u.boundMoving=true;u.boundUntil=this.time+4;S0.x=u.x;S0.y=u.y;S0.t=this.time;
   M.unstuck=(M.unstuck||0)+1;
  }
 }
 if(W0.phase==='IN'||W0.phase==='OUT'){
  const goal=W0.phase==='IN'?W0.hide:W.exfil;
  const order=this.units.filter((u     )=>u.squad===W0.key&&!u.dead&&!u.aboardHost&&u.covert&&!u.exposed);
  order.forEach((u     ,i     )=>{
   if(!u.alive)return;
   const ahead=i?order.slice(0,i).reverse().find((v     )=>v.alive):null;
   const target=ahead&&dist(ahead,goal)>6?{x:ahead.x-(ahead.x-u.x)/Math.max(1,dist(ahead,u))*4.5,y:ahead.y-(ahead.y-u.y)/Math.max(1,dist(ahead,u))*4.5}:(W0.phase==='IN'?W0.spots[i%W0.spots.length]:goal);
   if(ahead&&dist(u,ahead)<4.2&&dist(ahead,goal)>6){u.path=[];u.posture=ahead.posture;return;}
   this.stepOperator(u,target,dt,{arrive:1.2});
   if(this.trades.watch.keeper&&this.trades.watch.keeper.near)u.posture='prone';
  });
 }else if(W0.phase==='WATCH'){
  /* anybody close (the patrol along the treeline, the pump man on his track) whom any of the team has in sight: everybody
     flat and still until he has gone. Seeing him coming first is the team's observation. */
  /* (a man at a post is where he was; the team watches him on its knees. It is a man moving about who walks into them) */
  /* (The morning: a pump man held in the hide is the team's own, sitting by his guard; he does not keep the watchers flat
     for the rest of the watch) */
  const mine=morning(this)&&W0.heldBy!=null;
  const close=this.units.some((v     )=>v.alive&&(v.team===1&&!v.tradePost&&!v.tradeCivilian||v.tradeCivilian&&!mine)&&dist(v,W0.hide)<90&&
   men.some((m     )=>(m.seen||[]).includes(v.id)||v.tradeCivilian&&dist(v,m)<60));
  men.forEach((u     ,i     )=>{
   if(W0.heldBy===u.id)return;
   const s=W0.spots[i%W0.spots.length];
   if(dist(u,s)>1.3){this.stepOperator(u,s,dt,{arrive:1,crawl:true});return;}
   /* each his sector: three on the posts, the fourth on the team's back. The observers kneel at the treeline on their
      optics, to see over the posts' sandbags (lying down, the rings hide the men in them: no line at all from three
      hundred metres); the man on the team's back lies flat */
   u.path=[];u.posture=i===3||close?'prone':'crouch';
   u.holdFace=i===3?W0.face+Math.PI:W0.face+(i-1)*.22;
   u.tradeWatch=i===3?null:DM.atan2(W0.lookAt.y-u.y,W0.lookAt.x-u.x);
   u.intent=close?'Flat and still: somebody close':i===3?'Watching the team\'s back':'Watching the posts';
  });
 }
};
/* The watch, the pump man, the guard and the way out: once a half second. */
P.tradesWatch=function(){
 const M=this.trades,W0=M.watch,W=TM.watch,Pl=this.riverPlace;
 const team=this.units.filter((u     )=>u.squad===W0.key&&!u.dead);
 const up=team.filter((u     )=>u.alive&&!u.aboardHost);
 /* in the hide */
 const lead=up.find((u     )=>u.isCommander)||up[0];
 if(W0.phase==='IN'&&lead&&dist(lead,W0.hide)<3&&W0.leadInAt==null)W0.leadInAt=this.time;
 if(W0.phase==='IN'&&lead&&W0.leadInAt!=null&&(up.every((u     )=>dist(u,W0.hide)<15)||this.time-W0.leadInAt>60)){
  W0.phase='WATCH';W0.arrivedAt=this.time;W0.watchFrom=this.time;W0.nextReport=this.time+W.report;
  this.tradesEvent('recce','The team is in its hide, '+Math.round(dist(W0.hide,Pl.posts.find((p     )=>p.key==='tower')))+' m from the tower\'s post: watching.');
 }
 /* what it sees: every man of the guard any of the team has in sight, by his post, and what he carries */
 if(W0.phase==='WATCH'||W0.phase==='IN'){
  for(const u of up)for(const id of u.seen||[]){
   const v=this.unitById(id);if(!v||v.team!==1)continue;
   const k=v.tradePost||v.tradeFoe||'other';
   (W0.seen[k]||(W0.seen[k]=new Set())).add(v.id);
   if(v.weapon==='MG'||v.weapon==='AT'||v.aaKind)(W0.kit[k]||(W0.kit[k]=new Set())).add(v.id+':'+v.weapon);
  }
 }
 if(W0.phase==='WATCH')this.tradesTask(W0.key,'DEFEND',this.standable(W0.hide),{face:W0.lookAt,reason:'The hide: watching the posts'},6);
 if(W0.phase==='WATCH'&&this.time>=W0.nextReport){W0.nextReport=this.time+W.report;this.tradesWatchReport(false);}
 /* the pump man */
 this.tradesKeeper();
 /* The morning: the post's search walks his round; the night ends at first light whatever else */
 if(morning(this)){
  const k0=W0.keeper,k=k0.id!=null?this.unitById(k0.id):null;
  if(k0.missed&&k)this.tradesKeeperSearch(k,k0);
  if(W0.night!=null&&W0.morningAt==null&&this.time>=(MORN.firstLight-MORN.hour)*3600){
   if(k0.state==='TIED'||k0.state==='FREE'){k0.state='FOUND';if(k)k.surrendered=false;this.tradesBookTold('first light');}
   this.tradesMorningEnd(k0.state==='FOUND'?'is found at first light, when the guard turns out the woods':'is in at first light');
  }
 }
 /* seen: a man of theirs has made one of the team out, close enough to be sure of it; or the team has fired */
 if(W0.compromisedAt==null){
  let by=null;
  for(const v of this.units){
   if(v.team!==1||!v.alive||v.incapacitated||v.tradeCivilian)continue;
   for(const id of v.seen||[]){const u=this.unitById(id);if(u&&u.squad===W0.key&&dist(u,v)<W.seenFrom){by=v;break;}}
   if(by)break;
  }
  const fired=team.find((u     )=>u.shotAt!=null&&this.time-u.shotAt<1.5);
  if(by||fired)this.tradesCompromise(by?'seen by '+(by.tradeFoe==='patrol'?'the guard\'s patrol':by.tradePost?'the post at the '+by.tradePost:morning(this)&&by.tradeFoe==='search'?'the search for the pump man':'the garrison'):'shots fired',by);
 }
 /* the garrison comes when there is an alarm, after it has turned out */
 if(W0.alarmAt!=null&&!W0.garrisonOut&&this.time>=W0.alarmAt+W0.turnout){
  W0.garrisonOut=this.time;
  const at=W0.alarmAt0||W0.hide;
  for(const key of ['GARRISON 1','GARRISON 2'])this.tradesTask(key,'ATTACK',this.standable({x:at.x+(key==='GARRISON 1'?-10:10),y:at.y}),{reason:'Into the woods where the team was seen'},20);
  this.tradesEvent('enemy','The terminal\'s garrison comes out for the woods: sixteen men.');
 }
 /* time to go: the watch done, or the team seen, or the pump man let go */
 if(W0.phase==='WATCH'&&W0.compromisedAt==null&&(this.time-W0.watchFrom>=W.watchFor||W0.choice==='release')){
  this.tradesWatchReport(true);
  W0.phase='OUT';W0.exfil=this.time;for(const u of team){u.holdFace=null;u.tradeWatch=null;}
  if(W0.heldBy!=null)this.tradesKeeperRelease('left tied in the hide');
  this.tradesEvent('recce',W0.choice==='release'?'The hide is blown: the team goes for the boat at once, unseen still.':'The watch is done: the team goes back to the river for the boat, as it came.');
 }
 /* the boat: called when the team is on its way to it and near, or seen */
 const B=W0.boat;
 if(B.called==null&&(W0.phase==='OUT'&&up.some((u     )=>dist(u,W.exfil)<220)||W0.compromisedAt!=null)){B.called=this.time;B.state='COMING';this.tradesEvent('recce','The team calls the boat in to the bank.');}
 if(B.state==='COMING'&&this.time>=B.called+W.boatIn){B.state='IN';B.at=this.time;this.tradesEvent('recce','The boat is at the bank.');}
 if(B.state==='IN'){
  const P0=this.standable(W.exfil);
  for(const u of team){
   if(u.aboardHost)continue;
   u.aidPostOverride=P0;
   if((u.alive||u.incapacitated)&&dist(u,W.exfil)<7&&(u.alive||this.units.some((m     )=>m.squad===W0.key&&m.alive&&dist(m,u)<2.5))){
    if(u.draggedBy!=null){const d=this.unitById(u.draggedBy);if(d)d.dragging=null;u.draggedBy=null;}
    this.putAboard(u,B);B.men.push(u.id);
   }
  }
  const coming=team.filter((u     )=>!u.aboardHost&&(u.alive||u.incapacitated));
  /* it waits while any of the team is on his feet and coming, up to ten minutes; for nobody, not at all */
  if(!coming.length||!coming.some(walks)&&this.time-B.at>W.boatWait||this.time-B.at>600){
   B.state='AWAY';W0.outAt=this.time;
   this.tradesEvent('recce','The boat pulls away with '+B.men.length+' of the team'+(coming.length?', '+coming.length+' left behind':'')+'.');
  }
 }
};
/* Seen. The team stops being covert: the section's own drills take it back to the river by bounds (ai-section.js
   WITHDRAW: one fire team down and firing while the other moves), its men's own fire now. The alarm goes up. */
P.tradesCompromise=function(why     ,by     ){
 const M=this.trades,W0=M.watch,W=TM.watch;
 if(W0.compromisedAt!=null)return;
 W0.compromisedAt=this.time;W0.compromisedBy=why;
 if(morning(this))this.tradesBookSeen(by);
 if(W0.heldBy!=null)this.tradesKeeperRelease('left in the hide when the team ran');
 this.tradesWatchReport(true);
 for(const u of this.units){
  if(u.squad!==W0.key||u.dead)continue;
  u.exposed=true;u.manual=false;u.manualUntil=0;u.roe='free';u.path=[];
 }
 W0.phase='BREAK';for(const u of this.units)if(u.squad===W0.key){u.holdFace=null;u.tradeWatch=null;}
 this.tradesOrder(W0.key,S._newTask('WITHDRAW',this.standable(W.exfil),{pace:'run',label:'the boat',reason:'Breaking contact to the river'}));
 this.tradesAlarm(why,by?{x:by.x,y:by.y}:W0.hide);
 this.tradesEvent('recce','The team is seen ('+why+'), '+mm(this.time-(W0.watchFrom||this.time))+' into the watch: breaking contact to the river.');
};
P.tradesAlarm=function(why     ,at     ){
 const W0=this.trades.watch;if(!W0||W0.alarmAt!=null)return;
 W0.alarmAt=this.time;W0.alarmWhy=why;W0.alarmAt0={x:(at||W0.hide).x,y:(at||W0.hide).y};
 const T=TM.watch.turnout;W0.turnout=T[0]+hash(this.seed,71)*(T[1]-T[0]);
 for(const u of this.units)if(u.team===1&&u.alive){u.alert=Math.max(u.alert||0,.8);if((this.postureWant?this.postureWant(u):u.posture)==='prone'&&u.tradeFoe==='garrison')u.posture='crouch';}
 this.tradesEvent('enemy','The airfield\'s guard stands to: '+why+'.');
};
/* What the team sends: every man of each post it has seen there, and the guns. Accuracy is against the truth. */
P.tradesWatchReport=function(last     ){
 const M=this.trades,W0=M.watch,W=TM.watch;
 const truth     ={};for(const v of this.units)if(v.team===1&&v.tradePost)truth[v.tradePost]=(truth[v.tradePost]||0)+1;
 const posts     ={};let got=0,all=0;
 for(const k of W.posts){const s=(W0.seen[k]&&W0.seen[k].size)||0,t=truth[k]||0;posts[k]={seen:Math.min(s,t),of:t,guns:W0.kit[k]?W0.kit[k].size:0};got+=Math.min(s,t);all+=t;}
 const r={t:Math.round(this.time),posts,share:all?got/all:0,patrol:W0.seen.patrol?W0.seen.patrol.size:0,last:!!last};
 const prev=W0.reports[W0.reports.length-1];
 if(last&&prev&&prev.share===r.share&&prev.patrol===r.patrol)return prev;
 W0.reports.push(r);
 this.tradesEvent('report','Report '+W0.reports.length+': '+W.posts.map((k     )=>'the '+k+' '+posts[k].seen+(posts[k].guns?' ('+posts[k].guns+' crew-served)':'')).join(', ')+(r.patrol?'; a patrol of '+r.patrol:'')+'. '+Math.round(r.share*100)+'% of the guard.');
 return r;
};
/* ---- the guard's book (The morning) ---- */

/* One entry for each way the guard learns of the team: how, when, by whom, how many it takes them for and where, in the
   words the post would put on the net, beside the truth. */
P.tradesBook=function(how     ,o     ){
 const W0=this.trades.watch;if(!W0||!W0.book)return null;
 const e={how,t:Math.round(this.time),clock:clockOf(this.time),by:o.by||null,n:o.n,nHigh:o.nHigh!=null?o.nHigh:o.n,nTrue:o.nTrue,
  at:{x:Math.round(o.at.x),y:Math.round(o.at.y)},atTrue:{x:Math.round(o.atTrue.x),y:Math.round(o.atTrue.y)},
  err:Math.round(dist(o.at,o.atTrue)),boat:!!o.boat,words:o.words};
 W0.book.push(e);
 this.tradesEvent('enemy','The guard\'s book, '+e.clock+': '+e.words+'.');
 return e;
};
/* Seen, or heard firing. A soldier reports what he saw by procedure: how many of them were in his sight (a few men are
   counted, not estimated: know.js's countEstimate is exact to four), and where, with the sight's own error at that range
   in that light (ai-picture.js's views: a spread of range x .06 x (1 + .5(1 - light)), at least half a metre). Shots heard
   give a place by ear, 4 m and 13% of the range from the nearest man of the guard (know.js's earReport), and no count. */
P.tradesBookSeen=function(by     ){
 const W0=this.trades.watch,team=this.units.filter((u     )=>u.squad===W0.key&&!u.dead&&!u.aboardHost);if(!team.length)return null;
 const light=this.ambientLight?this.ambientLight():.28;
 const z=(tag     )=>{const a=Math.max(1e-9,mdraw(this,tag,1)),b=mdraw(this,tag,2);return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b);};
 if(by){
  const seen=team.filter((u     )=>(by.seen||[]).includes(u.id));
  const near=(seen.length?seen:team).reduce((b     ,u     )=>!b||dist(u,by)<dist(b,by)?u:b,null);
  const sd=Math.max(.5,dist(by,near)*.06*(1+.5*(1-light)));
  const at={x:near.x+z(41)*sd,y:near.y+z(42)*sd},n=Math.max(1,seen.length);
  const who=by.tradeFoe==='patrol'?'the patrol':by.tradePost?'the post at the '+by.tradePost:by.tradeFoe==='search'?'the search':'the garrison';
  return this.tradesBook('seen',{by:who,n,nTrue:team.length,at,atTrue:near,words:who+': '+menWords(n)+', '+namedNear(at) .name});
 }
 const f=team.find((u     )=>u.shotAt!=null&&this.time-u.shotAt<3)||team[0];
 const ear=this.units.filter((v     )=>v.team===1&&v.alive&&!v.tradeCivilian).reduce((b     ,v     )=>!b||dist(v,f)<dist(b,f)?v:b,null);
 const e=4+.13*(ear?dist(ear,f):150),at={x:f.x+z(43)*e,y:f.y+z(44)*e};
 return this.tradesBook('shots',{by:'the guard',n:null,nTrue:team.length,at,atTrue:f,words:'shots from '+namedNear(at) .name});
};
/* What the pump man tells the post, and how it goes on the net. He counts the men he made out (exact to four: he saw them
   close), and the telling sharpens the count by his fear (talk.js); the corporal rounds it by procedure and names the
   place by the ground the post knows. Held in the hide he saw the whole team, and he heard the boat if it came within
   earshot of the hide (EST: a small craft's motor carries about four hundred metres over the water at night). */
P.tradesBookTold=function(how     ){
 const W0=this.trades.watch,k0=W0.keeper,team=this.units.filter((u     )=>u.squad===W0.key);
 const held=how!=='told';
 const n0=held?Math.max(1,k0.heldN||team.length):Math.max(1,k0.sawN||1);
 const n=sharpen(n0,held?MORN.fear.held:MORN.fear.told,mdraw(this,51,held?2:1));
 const truth=held?W0.hide:(k0.saw||W0.hide),place     =namedNear(truth);
 const boat=held&&W0.boat.called!=null&&dist(W0.hide,TM.watch.exfil)<400;
 return this.tradesBook(how,{by:'the pump man',n,nHigh:n>3?n+1:n,nTrue:team.length,at:place,atTrue:truth,boat,words:menWords(n,true)+(boat?', a boat':'')+', '+place.name});
};
/* The night ends: he is found, he comes in, or it is first light. */
P.tradesMorningEnd=function(how     ){
 const W0=this.trades.watch;if(W0.morningAt!=null)return;
 W0.morningAt=this.time;W0.morningHow=how;
 this.tradesEvent('civil','The pump man '+how+' at '+clockOf(this.time)+'.');
};
/* A night tied in the woods. He works at the tape with his jaw and against the ground until it gives, then shouts for help
   every so often while he has the breath; the cuffs do not give to a man without a blade, but in hours some work out of
   them (MORN.gag, MORN.ties). Free, he makes for the post. */
P.tradesKeeperNight=function(k     ,k0     ){
 if(k0.gagAt!=null&&this.time>=k0.gagAt&&!k0.shouting){k0.shouting=true;k0.nextShout=this.time;this.tradesEvent('civil','The pump man has the gag off and is shouting for help.');}
 if(k0.shouting&&this.time>=k0.nextShout){const [a,b]=MORN.shout.every;k0.lastShout=this.time;k0.shouts=(k0.shouts||0)+1;k0.nextShout=this.time+a+(b-a)*mdraw(this,61,k0.shouts);k.intent='Tied, shouting for help';}
 if(k0.freeAt!=null&&this.time>=k0.freeAt){k0.state='FREE';k.surrendered=false;this.tradesEvent('civil','The pump man has his hands out of the cuffs: he makes for the post.');}
};
/* The post's search walks his round to the intake and back to the post, calling him, with its lamps and its ears: a man
   lying within a lamp's reach in its line is made out at the pump man's own rate (he is not hiding from them), and one
   shouting within earshot is gone to. Back at the post without him, it reports him missing. */
P.tradesKeeperSearch=function(k     ,k0     ){
 const K=TM.watch.keeper,men=this.tradesMen('SEARCH').filter((u     )=>u.alive);if(!men.length||k0.searchDone)return;
 const post=this.riverPlace.posts.find((q     )=>q.key==='fuel'),lost=k0.state==='TIED'||k0.state==='HELD';
 if(k0.state==='TIED'){
  const gz=(p     )=>this.heightAt?this.heightAt(p.x,p.y):0;
  for(const u of men){
   const d=dist(u,k);
   if(k0.heardAt==null&&k0.shouting&&k0.lastShout!=null&&this.time-k0.lastShout<1&&d<MORN.shout.heard){k0.heardAt=this.time;this.tradesEvent('enemy','The search hears the pump man shouting, '+Math.round(d)+' m off, and goes to him.');}
   if(d>K.sees||!this.rotorLine({x:u.x,y:u.y,z:gz(u)+1.6},{x:k.x,y:k.y,z:gz(k)+.8}))continue;
   const leaf=this.foliageSee?this.foliageSee(u,k):1;
   k0.foundScore=(k0.foundScore||0)+K.rate*.5*leaf*(1-d/K.sees*.6);
   if(k0.foundScore>=1||d<3){
    k0.state='FOUND';k0.searchDone=true;k.surrendered=false;
    this.tradesBookTold('found');this.tradesMorningEnd('is found by the post\'s search');
    this.tradesTask('SEARCH','MOVE',this.standable(post),{pace:'walk',reason:'Back to the post with the pump man'},4);
    return;
   }
  }
 }
 if(k0.heardAt!=null&&lost){this.tradesTask('SEARCH','MOVE',this.standable(k),{pace:'walk',reason:'To the shouting: the pump man'},3);return;}
 const legs=[...K.path,post];k0.searchLeg=k0.searchLeg||0;
 if(dist(centroid(men),legs[Math.min(k0.searchLeg,legs.length-1)])<8){
  k0.searchLeg++;
  if(k0.searchLeg>=legs.length){
   k0.searchDone=true;
   if(lost)this.tradesBook('missing',{by:'the post',n:null,nTrue:this.units.filter((u     )=>u.squad===this.trades.watch.key).length,at:K.path[3],atTrue:k,words:'the pump man missing on his round to the intake'});
   return;
  }
 }
 this.tradesTask('SEARCH','MOVE',this.standable(legs[Math.min(k0.searchLeg,legs.length-1)]),{pace:'walk',reason:'Down the track, calling him: where is the pump man?'},4);
};

/* The pump man: down the track to the intake at his time, a while there, and back. A man of the team he passes close to,
   in his sight, he makes out at a rate the man's concealment takes from (extraction.js concealmentOf: fieldcraft, how
   low, how still). The team sees him coming and goes still. Seen, the leader chooses (below). */
P.tradesKeeper=function(){
 const M=this.trades,W0=M.watch,W=TM.watch,K=W.keeper,k0=W0.keeper;
 const k=this.units.find((u     )=>u.tradeCivilian);if(!k||!k.alive)return;
 k0.id=k.id;k.manual=true;k.manualUntil=Infinity;k.roe='hold';
 const team=this.units.filter((u     )=>u.squad===W0.key&&u.alive&&!u.aboardHost);
 /* (The morning: one round a night, and none once the guard has stood to: a civilian does not walk out into an alarm) */
 const mo=morning(this);
 if(k0.state==='HOME'&&this.time>=K.at&&!(mo&&(k0.rounds||W0.alarmAt!=null))){k0.state='OUT';k0.leg=0;if(mo)k0.rounds=1;this.tradesEvent('civil','The fuel farm\'s pump man sets off down the track to the river intake.');}
 const walk=(to     ,pace     )=>{k0.to={x:to.x,y:to.y};k0.pace=pace;return dist(k,to)<1.2;};
 if(k0.state==='OUT'){k.intent='Walking down to the river intake';if(walk(K.path[k0.leg],1.25)){k0.leg++;if(k0.leg>=K.path.length){k0.state='INTAKE';k0.until=this.time+K.stay;}}}
 else if(k0.state==='INTAKE'){k.intent='At the river intake';if(this.time>=k0.until){k0.state='BACK';k0.leg=K.path.length-1;}}
 else if(k0.state==='BACK'){k.intent='Walking back up to the fuel farm';if(walk(k0.leg>=0?K.path[k0.leg]:K.from,1.25)){k0.leg--;if(k0.leg<-1){k0.state='HOME';k.intent='Back at the fuel farm';}}}
 else if(k0.state==='TELL'){k.intent='Hurrying to the post: there are men in the woods';const post=this.riverPlace.posts.find((p     )=>p.key==='fuel');
  /* (The morning: the post turns out on what he says, not on where the men truly were) */
  if(walk(post,2.2)){k0.state='TOLD';const e=mo?this.tradesBookTold('told'):null;this.tradesAlarm('the pump man tells the post of men in the woods',e?e.at:k0.saw);}}
 else if(k0.state==='HELD'||k0.state==='TIED'){k0.to=null;k.intent=k0.state==='HELD'?'Held by the team, hands tied':'Tied, in the woods';k.posture='crouch';k.path=[];
  if(mo&&k0.state==='TIED')this.tradesKeeperNight(k,k0);}
 else if(mo&&k0.state==='FREE'){k.intent='Free of the cuffs, making for the post';const post=this.riverPlace.posts.find((p     )=>p.key==='fuel');
  if(walk(post,1.6)){k0.state='IN';k.intent='At the post, telling it what he saw';this.tradesBookTold('came in');this.tradesMorningEnd('comes in to the post by himself');}}
 else if(mo&&k0.state==='FOUND'){k.intent='Walking back to the post with the search';const post=this.riverPlace.posts.find((p     )=>p.key==='fuel');if(walk(post,1.1)){k0.state='IN';k.intent='At the post';}}
 else k0.to=null;
 /* the team sees him coming: everybody still */
 k0.near=k0.state==='OUT'||k0.state==='BACK'?team.some((u     )=>dist(u,k)<90):false;
 /* he sees them */
 if((k0.state==='OUT'||k0.state==='BACK')&&!W0.choice){
  /* he carries a lamp: within its reach the dark is no cover, only the leaves between and the man's own stillness and
     fieldcraft are (trees.js foliageSee; extraction.js concealmentOf) */
  for(const u of team){
   const d=dist(u,k);if(d>K.sees)continue;
   const gz=(p     )=>this.heightAt?this.heightAt(p.x,p.y):0;
   if(!this.rotorLine({x:k.x,y:k.y,z:gz(k)+1.6},{x:u.x,y:u.y,z:gz(u)+(u.posture==='prone'?.3:.8)}))continue;
   const leaf=this.foliageSee?this.foliageSee(k,u):1;
   const hid=this.concealmentOf?this.concealmentOf(u):0;
   k0.seenTeam=(k0.seenTeam||0)+K.rate*.5*(1-hid)*leaf*(1-d/K.sees*.6);
   if(k0.seenTeam>=1){k0.saw={x:u.x,y:u.y};this.tradesKeeperSeen(u);break;}
  }
 }
 /* held: the post expects him back; when he does not come, two of the post go down the track to look (the morning: held
    or left tied, he is late either way, and the post expects him when his round should have ended) */
 if((k0.state==='HELD'||mo&&k0.state==='TIED')&&!k0.missed&&this.time>=(mo?k0.due:K.at+K.due)){
  k0.missed=this.time;
  const p=this.riverPlace.posts.find((q     )=>q.key==='fuel');
  ['RIFLE','RIFLE'].forEach((role,j)=>this.tradesFoe(role,'SEARCH',{x:p.x+j*2,y:p.y+3},{name:'the post\'s men, looking for the pump man',job:'search'}));
  if(this.refreshCommandStructure&&this.commandNet)this.refreshCommandStructure();
  this.tradesOrder('SEARCH',S._newTask('MOVE',this.standable(K.path[2]),{pace:'walk',reason:'Down the track: where is the pump man?'}));
  this.tradesEvent('civil','The pump man has not come back: two men of the fuel farm\'s post go down the track to look for him.');
 }
};
/* The leader's choice, seen by an unarmed man. Killing him is not one of them (the rules of engagement). He holds him if
   he has men enough to watch him and still watch the posts, and more of the watch to do than the man will be missed for;
   otherwise he lets him go and gets out before the post is told. A cautious leader lets him go and goes. */
P.tradesKeeperSeen=function(u     ){
 const M=this.trades,W0=M.watch,W=TM.watch,K=W.keeper,k0=W0.keeper;
 const k=this.unitById(k0.id),team=this.units.filter((v     )=>v.squad===W0.key&&walks(v));
 const lead=team.find((v     )=>v.isCommander)||team[0];
 const caution=this.ensurePerson(lead)?.traits?.caution??.5;
 const left=W.watchFor-(this.time-(W0.watchFrom||this.time));
 const hold=team.length>=4&&left>K.due*.5&&caution<.7;
 W0.choice=hold?'detain':'release';W0.choiceAt=this.time;
 if(hold){
  const g=team.slice().sort((a     ,b     )=>dist(a,k)-dist(b,k)).find((v     )=>!v.isCommander)||team[0];
  /* held: a captive, hands tied (surrendered: nobody's fight, the melee's included) */
  W0.heldBy=g.id;k0.state='HELD';k.x=g.x+1.2;k.y=g.y;k.path=[];k.surrendered=true;
  /* (the morning: every man of the team is in front of him now) */
  if(morning(this))k0.heldN=team.length;
  this.tradesEvent('civil','The pump man walks into the hide. '+(this.ensurePerson(lead)?.name||'The leader')+' has him held: tied, gagged, a man beside him. He will be missed at the post in about '+mm(K.at+K.due-this.time)+'.');
 }else{
  k0.state='TELL';
  /* (the morning: what he has to tell is the men he made out, the one he saw and any others as close) */
  if(morning(this))k0.sawN=Math.max(1,this.units.filter((v     )=>v.squad===W0.key&&v.alive&&!v.aboardHost&&dist(v,k)<K.sees).length);
  this.tradesEvent('civil','The pump man sees the team. '+(this.ensurePerson(lead)?.name||'The leader')+' lets him go, as the rules say: he runs for the post.');
 }
};
P.tradesKeeperRelease=function(how     ){
 const W0=this.trades.watch,k0=W0.keeper;if(W0.heldBy==null)return;
 W0.heldBy=null;if(k0.state==='HELD')k0.state='TIED';
 const k=this.unitById(k0.id);if(k){k.intent='Tied, in the woods';}
 /* The morning: how long the tape and the cuffs hold him, his own and drawn now */
 if(morning(this)&&k0.state==='TIED'){
  k0.tiedAt=this.time;
  k0.gagAt=this.time+lognormal(this,1,MORN.gag.median,MORN.gag.sd);
  k0.freeAt=this.time+lognormal(this,2,MORN.ties.median,MORN.ties.sd);
  this.tradesEvent('civil','The pump man is '+how+'. The post expects him back by '+clockOf(k0.due)+'.');
  return;
 }
 this.tradesEvent('civil','The pump man is '+how+': he will be found in the morning.');
};

/* ==== HARD LANDING: airfield seizure ================================================================================== */

P.tradesSetupRhino=function(){
 const M=this.trades,H=TM.rhino,tr=M.trade,Pl=this.riverPlace,LF=S.liftModel;
 const H0     =M.rhino={phase:'RUN-IN',objectives:[],aircraft:[],platoons:{},sec:{},jumped:0,landed:0,hurtLanding:0,secureAt:null,quietSince:null,qrf:[],alarmAt:null,ccp:null,
  goAt:{},first:null};
 /* the objectives: the lift's cells (mode-lift.js), the tower and its fuel farm, the terminal, the hangars */
 const cells=(LF&&LF.cells||[]).filter((C     )=>H.platoons.some((p     )=>p.obj===C.key));
 H0.objectives=cells.map((C     )=>{const o=S.liftObjectiveOf(this,C);o.state='HELD';return o;});
 /* the guard and the garrison: the posts, and men a pace inside the doors and windows of each objective's buildings */
 this.tradesPosts();
 for(const o of H0.objectives){
  const n=H.garrison[o.key]||6,key='GARRISON '+o.key.toUpperCase();
  const spots=S.liftCellSpots(this,{...o,posts:[],cell:{...o.cell,perPost:0}},n);
  spots.forEach((p     ,j     )=>{const u=this.tradesFoe(['RIFLE','MG','RIFLE','RIFLE','AT','RIFLE','MEDIC','RIFLE'][j%8],key,p,{name:'the garrison of '+o.name,job:'garrison',type:'SUPPORT'});u.tradeObj=o.key;u.posture='prone';});
 }
 /* the company: three platoons, each three rifle squads and a weapons squad; the headquarters with the second, the
    special tactics team with the first. In the units' order is the order they leave the aircraft (paratroopers.js
    jumpOne takes the next man held for the drop). */
 let k=100;
 H.platoons.forEach((pl     ,pi     )=>{
  const A     ={key:pl.key,obj:pl.obj,over:pl.over,men:[],sections:[]};H0.aircraft.push(A);
  const add=(key     ,roles     ,trade     ,name     ,job     )=>{
   A.sections.push(key);
   roles.forEach((role     ,i     )=>{
    const u=this.tradesMan(trade,role,key,{x:2190,y:H.y},k++,{lead:i===0,name});
    u.tradeJob=job;u.tradePlatoon=pl.key;u.tradeObj=pl.obj;
    /* aboard: off the field, and still on the company's net, as a man in a helicopter is (ai-net.js present) */
    u.airborneReserve=true;u.alive=false;u.editorRemoved=true;u.mounted=true;u.embarkedUnit=true;u.path=[];
    A.men.push(u);
   });
   H0.sec[key]={key,plt:pl.key,obj:pl.obj,job,part:null,phase:'AIR',since:null,goAt:null,task:null};
  };
  for(let s=1;s<=3;s++)add(pl.key+'-'+s,TM.roles.squad,tr,'squad '+s+', '+(pi+1)+(pi?pi>1?'rd':'nd':'st')+' platoon','rifle');
  add(pl.key+'-W',TM.roles.weapons,tr,'the weapons squad, '+(pi+1)+(pi?pi>1?'rd':'nd':'st')+' platoon','weapons');
  if(pl.extra==='hq')add('HQ',TM.roles.hq,tr,'the company headquarters','hq');
  if(pl.extra==='st'){
   A.sections.push('SPECIAL TACTICS');
   TM.roles.st.forEach((role     ,i     )=>{
    const u=this.tradesMan(role==='MEDIC'?'pj':'cct',role,'SPECIAL TACTICS',{x:2190,y:H.y},k++,{lead:i===0,name:'the special tactics team'});
    u.tradeJob='st';u.tradePlatoon=pl.key;u.tradeObj=pl.obj;u.airborneReserve=true;u.alive=false;u.editorRemoved=true;u.mounted=true;u.embarkedUnit=true;A.men.push(u);
   });
   H0.sec['SPECIAL TACTICS']={key:'SPECIAL TACTICS',plt:pl.key,obj:pl.obj,job:'st',phase:'AIR',since:null,goAt:null,task:null};
  }
 });
 /* the aircraft: in trail down the runway from the river end, each its stick's length short of its objective */
 const AIRM=S.airborneModel;
 H0.aircraft.forEach((A     ,i     )=>{
  const len=A.men.length*H.interval*H.speed,green=A.over+len/2;
  const ac={id:'c130-'+(i+1),team:0,x:2200+600+i*H.trail*H.speed,y:H.y+(i%2?12:-12),z:AIRM?AIRM.altitude:130,angle:Math.PI,speed:H.speed,dz:{x:A.over,y:H.y},
   remaining:A.men.length,nextAt:0,state:'TRADES',stickLength:len,stick:[],tradesGreen:green,callsign:'TALON '+(i+1)};
  A.ac=ac.id;A.green=green;
  if(this.airborne){this.airborne.aircraft.push(ac);}
 });
 H0.qrf=H.qrf.map((q     ,i     )=>({range:q.at,lorries:q.lorries,i,at:null,sent:false}));
 /* The next night: the guard acts on last night's book, after the company's objectives were drawn (they do not know) */
 if(nextNight(this))this.tradesNightPost();
 /* the sections' doctrine on contact for an assault: a Ranger squad closes with what it meets; anybody else fights the
    line's drill (a SEAL platoon sent to take an airfield is light infantry, as at Paitilla in 1989) */
 for(const key in H0.sec)M.contact[key]=tr==='ranger'?'close':'drill';
};
/* The next night. The guard's officer acts on the book: where it last put men in the woods, he sends two more men of the
   guard to watch the ground it names and the way to it from the water. It is the raid's own reading of ground for its
   hide (tradesChooseHide) turned round: from the edge of a grove, with the trees at their backs, the best view of the
   named ground and of the way to it. One of them has the guard's goggles. The company's plan is drawn as before, from the
   mission alone and before he sent them, and does not know of the post. */
P.tradesNightPost=function(){
 const M=this.trades,H0=M.rhino,N0=M.st.night;
 const book=N0.book.filter((e     )=>e&&e.at&&isFinite(e.at.x)&&isFinite(e.at.y)&&e.how!=='missing');
 H0.night={from:N0.from||'watch',trade:N0.trade||null,seed:N0.seed??null,entries:N0.book.length,words:book.length?book[book.length-1].words:null,
  post:null,firstSeen:null,firstReport:null,link:null,fired:null,firedAt:null,commander:null,tookCommand:null,guardFirst:null};
 if(!book.length)return;
 const e=book[book.length-1],at=e.at,gz=(p     )=>this.heightAt?this.heightAt(p.x,p.y):0;
 /* what the post would watch: the named ground, a few points round it, and the way to it from the water. The water is
    the nearer of the guard's own places on the river; where the team really came ashore the guard never learnt. */
 const water     =NAMED.filter(n=>n.name==='the river intake'||n.name==='the river bank').reduce((b,n)=>!b||dist(n,at)<dist(b,at)?n:b       ,null);
 const look=[at,{x:at.x+20,y:at.y},{x:at.x-20,y:at.y},{x:at.x,y:at.y+20},{x:at.x,y:at.y-20}];
 for(let i=1;i<=4;i++)look.push({x:at.x+(water.x-at.x)*i/5,y:at.y+(water.y-at.y)*i/5});
 const cands=[];
 for(const z of this.zones||[]){
  if(z.type!=='grove')continue;
  const dz=dist(z,at);if(dz>NEXT.ring[1]+z.r||dz<NEXT.ring[0]-z.r)continue;
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2,p={x:z.x+DM.cos(a)*z.r*.95,y:z.y+DM.sin(a)*z.r*.95},d=dist(p,at);
   if(d>=NEXT.ring[0]&&d<=NEXT.ring[1]&&!this.blocked(p.x,p.y,1))cands.push(p);}
 }
 let best=null;
 for(const p of cands){
  const eye={x:p.x,y:p.y,z:gz(p)+1};let view=0;
  for(const q of look){
   const d=dist(p,q);if(d>NEXT.reach||!this.rotorLine(eye,{x:q.x,y:q.y,z:gz(q)+1}))continue;
   const leaf=this.foliageSee?this.foliageSee({x:p.x,y:p.y,posture:'crouch'},{x:q.x,y:q.y,posture:'crouch'}):1;
   view+=leaf*(1-d/(NEXT.reach*1.5));
  }
  if(!best||view>best.view)best={x:p.x,y:p.y,view};
 }
 if(!best||!(best.view>0))return;
 const p=this.standable(best),face=DM.atan2(at.y-p.y,at.x-p.x);
 for(let j=0;j<2;j++){
  const s=j?1.2:-1.2,u=this.tradesFoe('RIFLE','POST WOODS',{x:p.x-DM.sin(face)*s,y:p.y+DM.cos(face)*s},{name:'the post in the woods',type:'SUPPORT',job:'guard',post:'woods'});
  u.posture='crouch';u.angle=face;if(j===0)u.nightSight=true;
 }
 this.tradesTask('POST WOODS','DEFEND',p,{face:{x:at.x,y:at.y},reason:'Watching where last night\'s report had them'},4);
 H0.night.post={x:Math.round(p.x),y:Math.round(p.y),view:+best.view.toFixed(2),cands:cands.length,from:{x:at.x,y:at.y},words:e.words};
 this.tradesEvent('enemy','The guard puts two men at the edge of the trees to watch where last night\'s report had them ('+e.words+').');
};
/* When the post in the woods first has one of the company in sight, and what its link was then (the guard's sets are
   good for 600 m, ai-net.js, and the woods are 770 m and more from every officer of the guard); when a report of him is
   first in its leader's picture; when it first fires, and at what: one of the company, a noise (a section that sees
   nobody lays area fire on what it heard, ai-soldier.js), or a place where it can see nobody; when the garrison's
   commander first has one of the post's reports in his picture, and
   when the post's leader is himself the commander (the net gives the company to the senior platoon commander still
   standing, wherever he is). And when anybody of the guard first sees one of the company, which the same night without
   the post measures too. Read from the battle, writing nothing it reads. */
P.tradesNightWatch=function(){
 const N=this.trades.rhino.night,t=Math.round(this.time*10)/10;
 const ours=(id     )=>{const v=this.units[id];return!!v&&v.id===id&&v.team===0&&!!v.tradePlatoon;};
 if(N.guardFirst==null&&this.units.some((u     )=>u.team===1&&u.alive&&(u.seen||[]).some(ours)))N.guardFirst=t;
 if(!N.post)return;
 const post=this.units.filter((u     )=>u.squad==='POST WOODS'),ids=new Set(post.map((u     )=>u.id));
 if(N.firstSeen==null&&post.some((u     )=>u.alive&&(u.seen||[]).some(ours)))N.firstSeen=t;
 const net=this.commandNet,node=net&&net.squads&&net.squads['POST WOODS'],co=net&&net.company&&net.company[1];
 if(N.firstReport==null&&node&&(node.reports||[]).some((r     )=>r&&ours(r.id)))N.firstReport=t;
 if(N.firstSeen!=null&&N.link==null&&node)N.link=node.link||'none';
 /* the first shot is read from the shot, not from the half-second this runs on: its time (sim.js keeps it) and what it
    was aimed at (weapons.js marks the aim with its time and target as it fires): a man, his section's area fire on a
    sound, or a place; a man whose aim has moved on since is read by what he sees and has heard now */
 if(N.fired==null){let f=null;for(const u of post)if(u.shotAt>0&&(!f||u.shotAt<f.shotAt))f=u;
  if(f){N.fired=Math.round(f.shotAt*10)/10;
   const A=f.aimPoint,k=A&&A.t===f.shotAt?A.id:undefined,sec=this.sectionAI&&this.sectionAI['POST WOODS'],th=sec&&sec.threat;
   N.firedAt=typeof k==='number'?(ours(k)?'sight':'unseen'):typeof k==='string'?(th&&th.source==='sound'?'noise':'unseen'):
    (f.seen||[]).some(ours)?'sight':f.memory&&f.memory.source==='sound'?'noise':'unseen';}}
 if(N.commander==null&&co&&(co.reports||[]).some((r     )=>r&&ids.has(r.by)))N.commander=t;
 if(N.tookCommand==null&&co&&ids.has(co.commander))N.tookCommand=t;
};
/* The stick: a man out of a door every interval from the green light until all are gone (paratroopers.js does the rest:
   the canopy, the drift, the landing, the minute out of the harness). */
P.tradesRhinoDrop=function(dt     ){
 const H0=this.trades.rhino,H=TM.rhino;
 if(!this.airborne)return;
 for(const ac of this.airborne.aircraft){
  if(ac.state!=='TRADES'||ac.remaining<=0)continue;
  if(ac.x>ac.tradesGreen||this.time<ac.nextAt)continue;
  if(!ac.greenAt){ac.greenAt=this.time;this.tradesEvent('drop',ac.callsign+': green light, the stick is going out over '+(H0.objectives.find((o     )=>o.key===H0.aircraft.find((A     )=>A.ac===ac.id).obj)||{}).name+'.');}
  ac.nextAt=this.time+H.interval;
  const u=this.jumpOne(ac,ac.stick.length);
  if(u){u.mounted=false;u.embarkedUnit=false;ac.stick.push(u.id);H0.jumped++;}
  ac.remaining--;
  if(!ac.remaining)ac.state='AWAY';
 }
};
/* Where each section is in its part, and what it does next. */
P.tradesRhino=function(){
 const M=this.trades,H0=M.rhino,H=TM.rhino,Pl=S.riverPlace,tr=S.trades[M.trade];
 /* the alarm: the aircraft heard, then the men coming down */
 if(H0.alarmAt==null&&this.airborne&&this.airborne.aircraft.some((a     )=>a.tradesGreen&&a.x<2300)){H0.alarmAt=this.time;for(const u of this.units)if(u.team===1&&u.alive)u.alert=Math.max(u.alert||0,.7);}
 /* the next night: what the guard sees of the jump, and when (read only) */
 if(H0.night)this.tradesNightWatch();
 /* the barracks' quick reaction force, by its own clock from the alarm */
 if(H0.alarmAt!=null)for(const q of H0.qrf){
  if(q.sent)continue;
  if(q.at==null)q.at=H0.alarmAt+q.range[0]+hash(this.seed,81,q.i)*(q.range[1]-q.range[0]);
  if(this.time<q.at)continue;
  q.sent=true;
  for(let l=0;l<q.lorries;l++){
   const key='QRF '+(q.i*2+l+1),route=TM.jolly.routes[l%2].slice(0,3).concat([{x:870,y:1000},{x:870,y:840}]);
   this.tradesLorry(key,['RIFLE','MG','RIFLE','AT','RIFLE','RIFLE','MEDIC','RIFLE'],route,l,'the barracks\' quick reaction force');
  }
  this.tradesEvent('enemy','The barracks\' quick reaction force is on the road: '+q.lorries+' lorries.');
 }
 /* the sections, out of the harness and on to their parts */
 const pl=(k     )=>H.platoons.find((p     )=>p.key===k);
 for(const key in H0.sec){
  const R=H0.sec[key];
  const men=this.units.filter((u     )=>u.squad===key&&!u.dead&&!u.airborneReserve&&!u.inAir);
  if(!men.length)continue;
  const ready=men.filter((u     )=>walks(u)&&!(u.rallyUntil&&this.time<u.rallyUntil));
  if(R.phase==='AIR'){
   if(!ready.length)continue;
   R.phase='RALLY';R.since=this.time;
   const q=this.squads.find((x     )=>x.key===key);if(q)q.destroyed=false;
   /* on the ground and out of the harness: the section is on the company's net (ai-net.js), which it could not be
      while every man of it was in an aircraft */
   if(this.refreshCommandStructure&&this.commandNet)this.refreshCommandStructure();
  }
  const o=H0.objectives.find((x     )=>x.key===R.obj);
  if(R.phase==='RALLY'){
   /* the trade's doctrine: a Ranger squad goes for its part with its leader and a few men, as soon as it has them; the
      line assembles the platoon first */
   const lead=ready.find((u     )=>u.isCommander)||ready[0];
   const withLead=ready.filter((u     )=>dist(u,lead)<45).length;
   let go;
   if(M.trade==='infantry'){
    const plMen=this.units.filter((u     )=>u.tradePlatoon===R.plt&&!u.airborneReserve&&!u.dead&&u.squad!=='SPECIAL TACTICS');
    const plReady=plMen.filter((u     )=>walks(u)&&!(u.rallyUntil&&this.time<u.rallyUntil));
    const cc=plReady.length?centroid(plReady):lead;
    const close=plReady.filter((u     )=>dist(u,cc)<70).length;
    go=close>=plMen.length*H.go.lineShare||this.time-R.since>H.go.lineWait;
    if(!go){this.tradesTask(key,'MOVE',this.standable(cc),{pace:'run',reason:'Assembling the platoon on the drop zone'},20);continue;}
   }else go=withLead>=Math.min(H.go.men,ready.length)||this.time-R.since>H.go.wait;
   if(!go){this.tradesTask(key,'MOVE',this.standable(lead),{pace:'run',reason:'Rallying on the squad leader'},12);continue;}
   R.phase='GO';R.goAt=this.time;if(H0.first==null)H0.first=this.time;
  }
  if(R.phase!=='GO')continue;
  /* the part */
  if(R.job==='hq'){this.tradesTask(key,'DEFEND',this.standable(H.ccp),{face:{x:H.ccp.x,y:H.ccp.y+300},reason:'The company\'s aid post and command post'},8);H0.ccp=H0.ccp||{x:H.ccp.x,y:H.ccp.y,at:this.time};continue;}
  if(R.job==='st'){
   const taken=H0.objectives.filter((x     )=>x.state==='TAKEN').length;
   this.tradesTask(key,'DEFEND',this.standable({x:H.ccp.x+30,y:H.ccp.y-90}),{face:{x:H.ccp.x,y:H.ccp.y+300},reason:taken<H0.objectives.length?'Marking the runway and keeping the aircraft told':'Opening the airfield'},8);
   continue;
  }
  if(!o)continue;
  if(o.state==='TAKEN'){
   /* the objective taken: the hangars' platoon blocks the road; the rest hold where they are, facing out */
   if(R.plt==='3'&&R.job==='rifle'&&!H0.blockBy){H0.blockBy=key;}
   if(H0.blockBy===key)this.tradesTask(key,'DEFEND',this.standable(H.block),{face:H.block.face,reason:'The road from the barracks: the blocking position'},10);
   else this.tradesTask(key,'DEFEND',this.standable(centroid(men)),{face:{x:centroid(men).x-200,y:centroid(men).y+300},reason:'On the objective, facing out'},25);
   continue;
  }
  if(R.job==='weapons'){
   /* the support by fire: off the axis, at range, where the nearest opening of the objective can be seen from */
   if(!R.sbf){const c=centroid(ready.length?ready:men);R.sbf=this.sbfPosition?this.sbfPosition(0,o.at,c,1):this.standable({x:(c.x+o.at.x)/2,y:(c.y+o.at.y)/2});}
   this.tradesTask(key,'DEFEND',R.sbf,{face:o.at,reason:'Support by fire onto '+o.name},6);
   continue;
  }
  /* a rifle squad: the next part of its objective not done, the parts dealt round the squads */
  const parts=o.parts.map((p     ,i     )=>({p,i})).filter((x     )=>!this.tradesPartDone(o,x.p));
  if(!parts.length)continue;
  const n=+key.split('-')[1]||1;
  const mine=parts[(n-1)%parts.length];
  R.part=mine.i;
  const part=mine.p;
  if(part.kind==='building'){const b=this.buildings[part.id];this.tradesTask(key,'CLEAR',{x:b.x,y:b.y},{building:b.id,objectiveId:'rhino:'+o.key+':'+mine.i,reason:'Clearing '+part.label},4);}
  else this.tradesTask(key,'ATTACK',this.standable({x:part.x,y:part.y}),{objectiveId:'rhino:'+o.key+':'+mine.i,reason:part.kind==='post'?'For '+part.label:'Through '+part.label},6);
 }
 /* the objectives: taken when nothing of theirs is left fighting in it (the referee's eye: what is true) */
 for(const o of H0.objectives){
  if(o.state==='TAKEN')continue;
  const foes=this.units.filter((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.pw&&!u.surrendered&&u.x>o.box.x0&&u.x<o.box.x1&&u.y>o.box.y0&&u.y<o.box.y1);
  const ours=this.units.filter((u     )=>u.team===0&&walks(u)&&u.x>o.box.x0-20&&u.x<o.box.x1+20&&u.y>o.box.y0-20&&u.y<o.box.y1+20);
  if(!foes.length&&ours.length){o.quietSince=o.quietSince??this.time;if(this.time-o.quietSince>20){o.state='TAKEN';o.takenAt=this.time;this.tradesEvent('objective',o.name[0].toUpperCase()+o.name.slice(1)+' is taken, '+mm(this.time)+' after the first man left the door.');}}
  else o.quietSince=null;
 }
 /* the company's wounded to its aid post once it is up */
 if(H0.ccp)for(const u of this.units)if(u.team===0&&!u.dead&&!u.airborneReserve&&u.alive)u.aidPostOverride=this.standable(H.ccp);
 /* secure: every objective taken, and nothing of theirs seen near the runway for a while */
 if(H0.secureAt==null&&H0.objectives.every((o     )=>o.state==='TAKEN')){
  const near=this.units.some((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.pw&&Math.abs(u.y-Pl.runway.y)<H.secure.near&&u.x>Pl.runway.x0-100&&u.x<Pl.runway.x1+100);
  if(near)H0.quietSince=null;else{H0.quietSince=H0.quietSince??this.time;if(this.time-H0.quietSince>=H.secure.quiet){H0.secureAt=this.time;this.tradesEvent('objective','The airfield is secure, '+mm(this.time)+' after the drop: the combat controllers open it to the aircraft behind.');}}
 }
};
P.tradesPartDone=function(o     ,part     ){
 if(part.kind==='building'){const b=this.buildings[part.id];return!this.units.some((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.pw&&Math.abs(u.x-b.x)<b.w/2+1&&Math.abs(u.y-b.y)<b.d/2+1);}
 return!this.units.some((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.pw&&dist(u,part)<14);
};

/* ---- the companies' plans ---------------------------------------------------------------------------------------- */

/* Each side's planner hands every section the task its mission gave it; a section the mission has not tasked holds
   where it is. The other side's: the posts and garrisons hold, the town's men and the quick reaction forces go for what
   they were sent for, the patrol walks its round. */
(S.missionHooks??=[]).push(function(           team     ){
 if(!on(this))return null;
 const M=this.trades;
 return{type:'CUSTOM',plan(           t     ,free     ,picture     ,tasks     ,why     ){
  for(const q of free){
   let task=M.tasks[q.key];
   if(!task&&team===1)task=this.tradesFoeTask(q);
   if(!task)task=M.tasks[q.key]=S._newTask('DEFEND',q.at,{reason:'Holding'});
   tasks[q.key]=task;
  }
  why.push(team?'Hold the airfield':MISSIONS[M.mission].kind);
 }};
});
P.tradesFoeTask=function(q     ){
 const M=this.trades,Pl=this.riverPlace,key=q.key;
 if(/^POST /.test(key)){const p=Pl.posts.find((p     )=>'POST '+p.key.toUpperCase()===key);if(p)return M.tasks[key]=S._newTask('DEFEND',this.standable(p),{face:{x:p.x+300,y:p.y+200},reason:'The post at the '+p.key});}
 if(M.mission==='jolly'&&(/^SEARCH|^QRF/.test(key))){const c=M.jolly.crash;return M.tasks[key]=S._newTask('ATTACK',this.standable({x:c.x-8,y:c.y}),{reason:'For the helicopter that came down'});}
 if(M.mission==='watch'&&key==='PATROL')return null;
 if(M.mission==='rhino'&&/^QRF/.test(key)){const o=M.rhino.objectives.find((x     )=>x.key==='terminal')||M.rhino.objectives[0];return M.tasks[key]=S._newTask('ATTACK',this.standable({x:o.at.x,y:o.box.y1+10}),{reason:'To the airfield: they have come down on it'});}
 return M.tasks[key]=S._newTask('DEFEND',q.at,{reason:'Holding'});
};
/* The guard's patrol walks its round, a leg at a time, until there is an alarm; then it fights where it is. */
P.tradesPatrol=function(){
 const M=this.trades,W0=M.watch,W=TM.watch;
 const men=this.tradesMen('PATROL').filter((u     )=>u.alive);if(!men.length)return;
 if(W0.alarmAt!=null){this.tradesTask('PATROL','DEFEND',this.standable(centroid(men)),{reason:'Standing to'},30);return;}
 W0.patrolLeg=W0.patrolLeg||0;
 const to=W.patrol[W0.patrolLeg%W.patrol.length];
 if(dist(centroid(men),to)<10)W0.patrolLeg++;
 this.tradesTask('PATROL','MOVE',this.standable(W.patrol[W0.patrolLeg%W.patrol.length]),{pace:'walk',reason:'The patrol\'s round'},4);
};

/* ---- the long eyes ---------------------------------------------------------------------------------------------- */

/* A man with a thermal imager or a spotting optic at his eye, looking at a man in the centre of his view, makes him out
   further than his goggles would: the centre of the eye's range is multiplied by his optic (the periphery is the
   goggles' own). Only in these missions, only for the men issued one. */
/* A man lying in the hide on his optic (u.tradeWatch: the direction of the posts he watches) holds what he is watching in
   the middle of it: within a few degrees of that direction his eye is its centre, not the sweep of an arc, so a man at a
   post three hundred metres off is looked at for minutes, not glanced at between other things. */
const baseEye=P.eyeWeight;
if(baseEye)P.eyeWeight=function(u     ,v     ,distance     ){
 const e=baseEye.apply(this,arguments);
 if(!u||!u.tradeOptic||!e||!on(this))return e;
 if(u.tradeWatch!=null&&v){
  let d=DM.atan2(v.y-u.y,v.x-u.x)-u.tradeWatch;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;
  if(Math.abs(d)<.45)return{rate:Math.max(e.rate,.95),range:Math.max(e.range,1)*u.tradeOptic};
 }
 if(e.rate<.7)return e;
 return{rate:e.rate,range:e.range*u.tradeOptic};
};

/* ---- no white light ---------------------------------------------------------------------------------------------- */

/* Every man of these trades fights at night in goggles: a parachute flare over the ground would wash out his own picture
   and show him to the enemy, so none of them puts one up (their illumination, where they use any, is infrared, which
   only goggles see: not modelled). The enemy's sections still do (flares.js). */
const baseFlare=P.sectionFlare;
if(baseFlare)P.sectionFlare=function(sec     ){
 if(on(this)&&sec&&sec.team===0)return null;
 return baseFlare.apply(this,arguments);
};

/* ---- the unarmed man: nobody's target ---------------------------------------------------------------------------- */

/* The pump man is not in anybody's sights and not on anybody's list of contacts: he is a man walking to work. */
const baseSelect=P.selectTarget;
P.selectTarget=function(u     ,candidates     ){
 if(on(this)&&candidates&&candidates.some((v     )=>v&&v.tradeCivilian))candidates=candidates.filter((v     )=>!v.tradeCivilian);
 return baseSelect?baseSelect.call(this,u,candidates):candidates&&candidates[0];
};
const basePerceive=P.perceive;
P.perceive=function(u     ){
 const r=basePerceive.apply(this,arguments);
 if(on(this)&&u&&u.seen&&this.trades.watch&&u.seen.length){const k=this.trades.watch.keeper;if(k&&k.id!=null&&u.seen.includes(k.id))u.seen=u.seen.filter((id     )=>id!==k.id);}
 return r;
};

/* ...nor anybody's to strike: the melee (melee.js) takes on any man of the other side in reach, and a man tied up beside
   the one watching him, or walking past the hide, is neither fighting nor to be fought. */
const baseMelee=P.meleeAttack;
if(baseMelee)P.meleeAttack=function(a     ,d     ){
 if(on(this)&&(a&&a.tradeCivilian||d&&d.tradeCivilian))return;
 return baseMelee.apply(this,arguments);
};

/* ---- the aircraft's hooks ------------------------------------------------------------------------------------------ */

const baseOut=P.rotorOut;
P.rotorOut=function(h     ){
 const r=baseOut?baseOut.apply(this,arguments):undefined;
 if(on(this)&&this.trades.jolly){
  const J0=this.trades.jolly;
  for(const id of h.men){const u=this.unitById(id);if(u&&u.tradeSurvivor&&!u.dead)J0.saved.push({id:u.id,job:u.tradeJob,blood:+u.vitals.blood.toFixed(3),at:Math.round(this.time),by:h.callsign});}
  J0.outAt=this.time;
 }
 return r;
};

/* ---- the end ------------------------------------------------------------------------------------------------------- */

/* A mission is decided by its own measure, not by the battle's rule that a side which has lost much of itself breaks off,
   nor handed to the aftermath (as the stronghold's matches are, mode-stronghold.js). */
for(const k of ['checkBreakOff','checkCulmination']){const b0=P[k];if(b0)P[k]=function(...a       ){if(on(this))return;return b0.apply(this,a);};}
{const b0=P.aftermathApplies;if(b0)P.aftermathApplies=function(){return on(this)?false:b0.call(this);};}
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 if(!on(this))return baseResolve?baseResolve.call(this,dt):undefined;
 const M=this.trades;
 /* decided once: the page may look again after the end, and the verdict stands */
 if(M.ended){this.result=this.result||M.ended.res;return;}
 if(this.result)return;
 const ours=this.units.filter((u     )=>u.team===0&&!u.tradeCivilian&&!u.dead&&!u.airborneReserve);
 const standing=ours.filter((u     )=>u.alive&&!u.incapacitated);
 let res=null,why=null;
 if(M.mission==='jolly'){
  /* over when no aircraft is left that can come for anybody: both out (or down), with whoever they have */
  const J0=M.jolly,low=this.rotorById(J0.low),high=this.rotorById(J0.high);
  const done=(h     )=>!h||h.state==='GONE'||h.state==='DOWN';
  const crew=this.units.filter((u     )=>u.tradeSurvivor);
  if(J0.phase!=='CALL'&&done(low)&&done(high)){
   const saved=J0.saved.length;
   res=saved===crew.length?'VICTORY':saved?'DRAW':'DEFEAT';
   why=saved+' of DAGGER 21\'s crew of '+crew.length+' brought out alive'+(J0.liftAt==null?': no aircraft left to bring them':'');
  }
 }else if(M.mission==='watch'){
  const W0=M.watch;
  const team=this.units.filter((u     )=>u.squad===W0.key);
  if(W0.boat.state==='AWAY'||!team.some((u     )=>!u.dead&&!u.aboardHost&&(u.alive||u.incapacitated))&&W0.boat.state!=='IN'){
   const out=W0.boat.men.length,lost=team.filter((u     )=>u.dead).length,R=W0.reports,share=R.length?R[R.length-1].share:0;
   const watched=W0.watchFrom!=null?((W0.compromisedAt??W0.exfil??this.time)-W0.watchFrom):0;
   /* what the raid needs: the air defence site counted, every man of it (the posts beyond are a bonus: the fuel farm's is
      behind its bund from anywhere in the woods); the team out, unseen for most of the watch */
   const site=R.length?R[R.length-1].posts[TM.watch.site.key]:null,siteAll=!!site&&site.of>0&&site.seen>=site.of;
   res=out===team.length&&watched>=TM.watch.watchFor*.6&&siteAll?'VICTORY':out?'DRAW':'DEFEAT';
   why=out+' of '+team.length+' out by boat; '+R.length+' reports'+(site?', the air defence site '+site.seen+' of '+site.of:'')+', '+Math.round(share*100)+'% of the guard; '+(W0.compromisedAt!=null?'seen at '+mm(W0.compromisedAt):'never seen');
   /* The morning: the pump man left tied, the night runs on and the result waits for it. The team's verdict is the
      one it had at the boat; the morning adds how the night ended. */
   if(morning(this)){
    const k0=W0.keeper;
    if(W0.night==null&&(k0.state==='TIED'||k0.state==='FREE')){
     W0.night=this.time;W0.verdict={res,why};
     this.tradesEvent('end','The team is away: '+why+'. The night runs on: the pump man lies tied in the woods, and the post expects him back by '+clockOf(k0.due)+'.');
    }
    if(W0.night!=null){
     if(W0.morningAt==null){res=null;why=null;}
     else{res=W0.verdict.res;why=W0.verdict.why+'; the pump man '+W0.morningHow+' at '+clockOf(W0.morningAt);}
    }
   }
  }
 }else{
  const H0=M.rhino;
  if(H0.secureAt!=null){res='VICTORY';why='The airfield secure at '+mm(H0.secureAt);}
  else if(H0.jumped>=H0.aircraft.reduce((s     ,A     )=>s+A.men.length,0)&&this.time>200&&standing.length<ours.length*.25){res='DEFEAT';why='The company is spent: '+standing.length+' on their feet';}
 }
 /* (the morning's night has its own end, first light, past the operation's clock) */
 const night=morning(this)&&M.watch&&M.watch.night!=null&&M.watch.morningAt==null;
 if(!res&&this.time>=this.operationLimit&&!night){res='DRAW';why='The operation\'s clock ran out';}
 if(res){this.result=res;this.endReason=why;M.ended={res,why};this.tradesTally(why);this.tradesEvent('end',why+'.');}
};

/* What it cost and what it got, for the panel, the tests and the gallery. */
P.tradesTally=function(why     ){
 const M=this.trades,T=S.trades[M.trade];
 const ours=this.units.filter((u     )=>u.team===0&&!u.tradeCivilian&&!u.airborneReserve);
 const theirs=this.units.filter((u     )=>u.team===1&&!u.tradeCivilian);
 const care     ={};for(const k of M.care)if(k.ok)care[k.tier]=(care[k.tier]||0)+1;
 const out     ={mission:M.mission,trade:M.trade,label:T.label,time:Math.round(this.time),result:this.result,why,
  ours:{men:ours.length,dead:ours.filter((u     )=>u.dead).length,hurt:ours.filter((u     )=>!u.dead&&u.wounds&&u.wounds.length).length},
  theirs:{men:theirs.length,dead:theirs.filter((u     )=>u.dead).length,down:theirs.filter((u     )=>!u.dead&&u.incapacitated).length},
  care,blood:M.units||0};
 if(M.mission==='jolly'){
  const J0=M.jolly,crew=this.units.filter((u     )=>u.tradeSurvivor);
  out.jolly={saved:J0.saved.length,crew:crew.length,crewDead:crew.filter((u     )=>u.dead).length,bloodOut:J0.saved.map((s     )=>s.blood),
   byJob:Object.fromEntries(crew.map((u     )=>{const s=J0.saved.find((x     )=>x.id===u.id);return[u.tradeJob,s?s.blood:u.dead?'dead':'left'];})),
   firstCare:J0.firstCare!=null&&J0.landedAt!=null?Math.round(J0.firstCare-J0.landedAt):null,onGround:J0.landedAt!=null&&J0.liftAt!=null?Math.round(J0.liftAt-J0.landedAt):null,
   lz:J0.lz,lzSeen:J0.lzSeen,aircraftLost:[this.rotorById(J0.low),this.rotorById(J0.high)].filter(h=>h&&h.state==='DOWN').length};
 }else if(M.mission==='watch'){
  const W0=M.watch,R=W0.reports;
  const st=R.length?R[R.length-1].posts[TM.watch.site.key]:null;
  out.watch={reports:R.length,share:R.length?+R[R.length-1].share.toFixed(2):0,site:st?[st.seen,st.of]:null,unseen:W0.watchFrom!=null?Math.round((W0.compromisedAt??W0.exfil??this.time)-W0.watchFrom):0,
   compromised:W0.compromisedAt!=null?Math.round(W0.compromisedAt):null,by:W0.compromisedBy,choice:W0.choice,out:W0.boat.men.length,hide:W0.hide,read:W0.hideRead,alarm:W0.alarmWhy};
  /* The morning: what the guard came to know, the pump man's end, and the night if it ran on */
  if(morning(this))Object.assign(out.watch,{book:W0.book.map((e     )=>({...e})),keeper:W0.keeper.state,
   night:W0.night!=null?{from:Math.round(W0.night),morning:W0.morningAt!=null?Math.round(W0.morningAt):null,how:W0.morningHow||null}:null});
 }else{
  const H0=M.rhino;
  out.rhino={secure:H0.secureAt!=null?Math.round(H0.secureAt):null,first:H0.first!=null?Math.round(H0.first):null,jumped:H0.jumped,
   taken:H0.objectives.map((o     )=>({key:o.key,at:o.takenAt!=null?Math.round(o.takenAt):null})),
   landingHurt:ours.filter((u     )=>(u.wounds||[]).some((w     )=>w.cause==='blunt'&&w.openedAt!=null&&w.openedAt<300)).length};
  /* the next night: what the book was, the post it made, and what the guard saw when */
  if(H0.night)out.rhino.night=JSON.parse(JSON.stringify(H0.night));
 }
 M.tally=out;
 return out;
};

/* ---- the engine's systems --------------------------------------------------------------------------------------- */

if(typeof CinderEngine!=='undefined'){
 CinderEngine.system({
  name:'trades.mission',
  reads:['units','rotors','trades'],writes:['trades','orders'],
  every:.5,
  when:(sim     )=>on(sim),
  run(sim     ){
   const M=sim.trades;
   if(M.mission==='jolly')sim.tradesJolly();
   else if(M.mission==='watch'){sim.tradesWatch();sim.tradesPatrol();}
   else sim.tradesRhino();
  }
 });
 CinderEngine.system({
  name:'trades.move',
  reads:['units.position','trades'],writes:['units.position'],
  after:['rotors.fly'],
  when:(sim     )=>on(sim)&&(sim.trades.mission==='watch'||sim.trades.mission==='rhino'),
  run(sim     ,dt     ){
   if(sim.trades.mission==='watch')sim.tradesWatchMove(dt);
   else sim.tradesRhinoDrop(dt);
  }
 });
}
})();
