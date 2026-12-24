/* GENERATED from src/outbreak.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Outbreak 5.0 — the infected, as a place you have to go into.

   The only fight with the infected was the siege: a handful of survivors round a headquarters and waves that
   knew where they were from the moment they appeared, and came. The infected are a different problem from that
   when you have to go among them. Most of them are standing about. They see a little way, and less at night,
   and they hear a great deal — a rifle across the town, an explosion across the map, a man running in the next
   street — and what one of them is doing the others near it start doing. A team that is quiet can go a long
   way; a team that is not brings the town down on itself. And there is always somewhere to get to, and a way
   out that is not where you came in.

   SEVEN MISSIONS, from one man to a battalion, each the size it is:

     LAST MAN OUT          one man (or two), at night, across the town to the evacuation point. He calls
                           the aircraft when he is close; it lands, waits, and goes.
     PLANT IT AND GET OUT  a team of two to six, at night, into the building at the heart of it — a lab, a
                           pumping station, whatever it is — to set the charges. Forty seconds of work inside,
                           a long fuse, and the bang brings everything in the town to it. Out to the aircraft
                           before then.
     BRING THEM OUT        a section, at dusk, to the house where people have been holding out for days. Found,
                           they follow — slowly, and when the infected come close they run. Out to the aircraft
                           with as many as it can save.
     THE DOWNED CREW       a fire team to a helicopter that came down in the zone: two men, one with a broken
                           leg, holding out by the wreck with their pistols. Bring them home.
     HOLD THE RELAY        a platoon to the relay mast in the middle of the town, to hold it while it sends —
                           six minutes, which is long enough for the noise of holding it to bring the town in —
                           and then out by air, a lift at a time.
     BURN OUT THE NESTS    a company into the blocks where they breed: three buildings that put out more of
                           them every half minute until somebody is inside with nothing left alive in there, for
                           long enough to set it alight.
     EVACUATE THE TOWN     a battalion's worth if you have it: a perimeter round the square while the people of
                           the town are brought in from their houses and lifted out, fifteen at a time, with the
                           whole county coming at the noise. The last lift goes; the perimeter walks out.

   THE INFECTED here are the siege's infected (zombies.js) — walkers, runners, brutes, crawlers, screamers,
   bloaters, their bodies and their bites — with senses. Dormant, a man has to be seen (by daylight at the
   distance the type sees; at dusk three quarters of it; at night half; a man lying still a little more than
   a third, moving faster than walking a third again) or heard: a rifle carries a hundred and eighty metres, a
   suppressed one forty-five, a burst four hundred, boots running sixteen. What hears it goes to look; what sees
   a man hunts him, groaning, and what is near a hunter joins in. Nothing knows where anybody is that it has not
   seen or heard: the horde's way to the living is the shared field of what it has found out. And the dead rise:
   a man the infected killed, left where he fell, gets up again within two minutes.

   The aircraft is an aircraft (battle-air.js draws it): in from the edge, down at the landing site, the doors
   open for the time it can wait, and anybody of ours inside its rotor disc is aboard — the hurt carried on by
   whoever has them — and it lifts when it is full, when it has waited long enough, or when the infected are at
   the doors.

   Figures are plausible values for a fiction, chosen to order these things against each other.

   LIVING 1 (B; LIVING-PLAN §3, §8.3 B). This file is the outbreak's, and the seams the living town hangs on it are here:

   MISSION PLUG-INS. OB.missions[key].plugin = {setup(sim, O, r, men, force), step(sim, O, dt), resolve(sim, O),
     task(sim, O, team)}. setup is called after the common ground (our force, the landing site, the people and the
     infected the mission places); step at the end of each step's work; resolve before the missions' own endings (it
     sets sim.result and sim.endReason, or leaves them); task is the mission hook (S.missionHooks: what the team is to
     do, as those return). A mission (or its plug-in) with side:'police' has no military insertion: nobody is put at
     an insertion point, nobody given goggles, a suppressor or the quiet team's orders, and the plug-in places its own.
   THE TOWN'S HOOKS. addCivilian(p, b, pid): the person's register id on him (u.pid). spawnInfected(p, kind, mode,
     state): state {E, target, tau, stage, pid, row, cause, dice} carried into the infected's mind; dice (a function
     giving numbers in [0,1)) instead of the mission's stream. P.civilianPlan(u, ctx), if defined (town-lod.js or
     choose.js), is asked in thinkCivilian after the reflexes (running from one on top of him, getting inside, cowering)
     and before the escort and the square: it answers null (no plan of his own this think), true (he follows his own
     plan: u.path is the plan's), or {to, mode ('walk' | 'hurry' | 'jog' | 'run' | 'stand'), why, face}. ctx is
     {threat, td, fear, panic, cower, met, lead}.
   RISING. P.infectionOwns(what) answers whether infection.js has taken 'rise' (the bitten turning, the dead getting
     up) or 'burst' (bloaters) for every mode; when it has, the outbreak's own 30-second rule and the siege's burst
     step aside. Here it answers false.
   What the infected sense and do with the living models on is infected-mind.js; the county beyond the edge, and what
   replaces the waves, horde-county.js; levels, sound-level.js. With every living switch off this file fights 6.1's
   battles: every new path asks its switch where it decides. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
const base={setup:P.setup,think:P.thinkUnit,step:P.step,sound:P.sound,resolve:P.resolveObjectives,shoot:P.shoot,
 move:P.movementFactor,incap:P.incapacitate,wound:P.addWound,find:P.findCasualty};

const OB     ={
 missions:{
  lone:{title:'Last man out',men:[1,2,1],tod:'night',map:300,density:1,limit:1500,ground:'SHATTERED VILLAGE',
   line:'One man, at night, across an infected town to the evacuation point. Quiet is the only weapon that works.'},
  demolish:{title:'Plant it and get out',men:[2,6,4],tod:'night',map:300,density:1.15,limit:1500,plant:40,fuse:120,ground:'FACTORY BELT',
   line:'A small team into the building at the heart of the town to set the charges — forty seconds inside — and out to the aircraft before the bang brings everything in the town to it.'},
  rescue:{title:'Bring them out',men:[4,12,8],tod:'dusk',map:280,density:1.05,limit:1500,civilians:[6,10],need:.6,ground:'SHATTERED VILLAGE',
   line:'A section to the house where people have been holding out. Found, they follow; frightened, they run. Out by air with as many as you can save.'},
  recover:{title:'The downed crew',men:[3,8,5],tod:'dusk',map:300,density:.95,limit:1500,ground:'RAIL QUARTER',
   line:'A helicopter came down in the zone. Two of its crew are alive by the wreck, one with a broken leg. Get to them and bring them home.'},
  hold:{title:'Hold the relay, then out',men:[12,32,20],tod:'day',map:300,density:1.25,limit:1800,hold:360,waves:true,ground:'WALLED DISTRICT',
   line:'A platoon to the relay mast in the middle of the town, to hold it for six minutes while it sends — long enough for the noise to bring the town in — and then out by air.'},
  nest:{title:'Burn out the nests',men:[18,60,36],tod:'day',map:340,density:1.3,limit:2100,nests:3,brood:[22,36],broodSize:[24,40],burn:25,ground:'BURNT TOWN',
   line:'A company into the blocks where they breed: three buildings putting out more of them every half minute, until somebody is inside with nothing alive in there long enough to set it alight.'},
  evacuate:{title:'Evacuate the town',men:[40,120,72],tod:'day',map:380,density:1.4,limit:2400,civilians:[30,60],need:.7,waves:true,lift:15,every:80,ground:'WALLED DISTRICT',
   line:'A perimeter round the square while the people of the town are brought in from their houses and lifted out fifteen at a time — with everything in the county coming at the noise. The last lift goes, and the perimeter walks out.'}
 },
 /* What a dormant one sees: of its type's distance, by the light, by how a man is lying and whether he moves. */
 sight:{day:1,dusk:.75,night:.5,posture:{prone:.38,crouch:.68,stand:1},moving:1.3,still:.8,indoors:.6,alerted:1.3,
  /* (By their own light 7.422) a lit lamp draws it from this many times as far as a man does by day (EST), if it would draw an eye from there at all (lamp-kit.ts lampSeen) */
  lamp:6},
 /* Seeing is not being sure: inside `sure` of what it can see, at once; at the edge of it, `edge` seconds of
    looking (times `alerted` for one already looking for something). What it half saw it forgets at `forget` a
    second, and goes to look at if it got past `look`. A man going quietly freezes when one is past `freeze`. */
 notice:{sure:.35,edge:5,alerted:.5,forget:.2,look:.5,freeze:.12},
 /* Stop, look, listen: a quiet section halts on a knee when the creeping has tired somebody past `at`, for long
    enough to get back to `to` at the rate a man still gets his breath back (`rest` a second), `least` to `most`. */
 halt:{at:.5,to:.2,rest:.025,least:5,most:20},
 /* How far a sound carries to them, metres. */
 hearing:{rifle:180,mg:230,suppressed:45,blast:420,rocket:300,cannon:400,pistol:120,run:16,scream:70,groan:12,heli:240,breach:30},
 calm:[45,90],               // seconds an alerted one goes on looking before it settles
 contagion:{r:11,p:.4},      // a hunter's groans: how far, and the chance a dormant one near it joins
 known:18,                   // seconds what they found out keeps drawing them
 rise:[35,110],              // seconds before a man they killed gets up
 waves:{every:[55,80],size:[8,18],grow:2.5,cap:420},
 /* The aircraft: how fast, how high, how long it waits and for how many; when it lifts for the infected at its
    doors; how close a man on his own gets before he calls it; how many times it will come back for somebody
    after a landing site it could not use; and the door gunner. */
 /* (One fleet 7.194: the aircraft's speed, height and descent are its own type's, rotors.ts) */
 heli:{wait:75,capacity:14,disc:9,hot:7,hotFor:5,retry:60,call:45,tries:3,escort:90,lastCall:10,
  gun:{range:70,burst:5,every:1.1,spread:.02,speed:830,mass:.0095,low:25}},
 mix:{walker:.58,runner:.14,crawler:.1,brute:.06,screamer:.07,bloater:.05},
 section:8,                // the most men in one of our sections here
 dangerMax:4,              // the most a cell of ground near them adds to a quiet team's route, metres
 reach:2.5,                // metres: one this close is on top of a man, asleep or not
 screamEvery:30,           // seconds before a screamer that has screamed screams again
 searchBudget:36000,       // cells the route search may open for a quiet team (the battle's own is 12000)
 fetch:90,                 // metres a man goes for somebody lying hurt that the team came for, if nobody else is
 workClear:9,              // metres round the men setting charges that must be clear of the infected
 gather:{r:45,secs:60,at:12} // a rescue looks this far round the house, for this long once it is within `at` of it
};
S.outbreakModel=OB;

function rngFrom(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
/* Neighbouring seeds started straight into that generator give nearly the same first draws: mixed first. */
function mixSeed(s     ){s=Math.imul(s^(s>>>16),2246822519)>>>0;s=Math.imul(s^(s>>>13),3266489917)>>>0;return(s^(s>>>16))>>>0;}
const live=(u     )=>u&&u.alive&&!u.editorRemoved&&!u.lifted;
const ours=(sim     )=>sim.units.filter((u     )=>u.team===0&&live(u)&&!u.zombie);
const soldiers=(sim     )=>sim.units.filter((u     )=>u.team===0&&live(u)&&!u.zombie&&!u.civilian&&!u.incapacitated);
/* Living 1: the switches this file asks (each its owner's table; absent is off). */
const on=(n     )=>{const m=S[n];return!!(m&&m.on===true);};
const mindsOn=()=>on('infectedMindModel');
const levelsOn=()=>on('soundLevelModel');
const countyOn=()=>on('hordeCountyModel');
/* The evacuation's walk-out (Living 1, until Stage 4's last lift): a man is out when he is near our edge anywhere
   along it, not only near its middle; and once the perimeter has been pulling back for `after` seconds, the men who
   are out end it if they are `least` of those still standing — a draw, not a victory, with more than a fifth of them
   cut off behind. */
const WALKOUT={on:true,edge:30,after:240,least:.5};
S.walkOutModel=WALKOUT;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('walkOutModel'))L.push('walkOutModel');}
/* Living 1b — THE OUTBREAK'S STAGE: how far it has gone, a STARTING CONDITION the player chooses (DECISIONS, Living town
   Stage 1). Every army mission was fought in one town "lost for a week", whatever its story: the same share of its people
   turned, standing where a week had left them, and the same county beyond the edge. Every one of them was lost (UPDATE-
   LIVING-1.md §5). How far the outbreak has gone is where a mission's story starts, so it is chosen with the mission (the
   hub's cards, the House's form), and each mission's default is its own story:
     EARLY        the second day. One in twenty of the town's people has turned. Most of them are still where they turned,
                  in the rooms of their own houses, with nothing yet to draw them out; none has been dead long enough to
                  bloat (LIVING-PLAN §3.4); most of the living are still at home.
     ESTABLISHED  a week: the town lost. The missions as they have been fought until now (40 % turned: the county's 400 a
                  km², the map's own count, the week's mix, and where a week has left them standing).
     OVERRUN      three weeks. Three in four of the town's people up and walking, out in the streets and gathered round
                  where the living were; few of the living left in their houses.
   Every figure follows from the one share turned (FICTION, between FIRST NIGHT's few per cent and a town with nobody left,
   of the plan's town of 1,000 people a km² and more, precinct.md §2.4) and is labelled as a starting condition. Nothing
   after the start is decided by it:
   - the county beyond the edge (horde-county.js): the turned share of 1,000 a km², times the mission's own density, as the
     week's 400 always was;
   - the infected on the map: the mission's count in the same proportion, and where they stand: in the rooms of the houses,
     round the work (where the living drew them), or anywhere in the streets;
   - the people at home to be brought in (the evacuation): the town's living still in their houses, in proportion to the
     week's;
   - early, no bloaters: they are days dead.
   The defaults, from each story: the people holding out in a house, and the building at the heart of it to be blown, early;
   the last man out of a town given up, the downed crew, the relay, the evacuation and the House's street, established; the
   nests, where the dead have gathered, overrun. FIRST NIGHT is its own first night, and the siege's waves keep their own
   logic. S.outbreakStageModel.on is the switch: off, every mission is fought in the week-old town, as before. */
const STAGE     ={on:true,
 order:['early','established','overrun'],
 people:1000,               // the army's town, people a km² (precinct.md §2.4: 1,000-1,500); the week's 400 is 40 % of it
 stages:{
  early:{label:'Early',when:'the second day',turned:.05,home:.6,where:{work:.15,rooms:.7},bloat:false},
  established:{label:'Established',when:'a week',turned:.4,home:.5,where:{work:.35,rooms:.25},bloat:true},
  overrun:{label:'Overrun',when:'three weeks',turned:.75,home:.2,where:{work:.45,rooms:.1},bloat:true}
 },
 reference:'established',   // the stage the missions' own figures (their density, their people) were written for
 defaults:{lone:'established',demolish:'early',rescue:'early',recover:'established',hold:'established',nest:'overrun',evacuate:'established',house:'established'}
};
S.outbreakStageModel=STAGE;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('outbreakStageModel'))L.push('outbreakStageModel');}
/* The stage a battle is fought in: the settings' choice (outbreak.stage, or outbreakStage for the House), else the
   mission's own story. Null with the switch off. */
S.outbreakStageKey=function(settings     ,mission     ){
 if(STAGE.on!==true)return null;
 const set=settings||{},k=(set.outbreak&&set.outbreak.stage)||set.outbreakStage;
 return STAGE.stages[k]?k:(STAGE.defaults[mission]||STAGE.reference);
};
/* What a stage makes of the reference's figures, each as a multiple of the week's: the turned (the county, the infected
   on the map) and the living at home. The reference is exactly 1 of each. */
S.outbreakStageScale=function(key     ){
 const s=STAGE.stages[key],r=STAGE.stages[STAGE.reference];
 if(!s)return null;
 return{key,stage:s,turned:s.turned/r.turned,living:(1-s.turned)*s.home/((1-r.turned)*r.home)};
};
/* Living 1b — A CREWMAN WHO CANNOT WALK IS CARRIED. The downed crew's pilot has a broken shin (the setup below). In 6.1
   the pain put him down within the first minute, and the team carried him to the aircraft as a man lying hurt that it
   came for (P.findCasualty's fetch, medical.js's drag). With area A's bodies he stays awake: down on the ground with a
   leg he cannot stand on (injuries.js mobility 'crawl'), firing his pistol. Nothing then carries him: the outbreak's
   fetch is for the lying, medical.js reads a leg by its wound and not by the bone, and injuries.js carries only in a
   lull, which the infected never give. Found measuring the early stage: the team reached the crew in five of six
   battles, walked the other crewman to the aircraft, and flew out without the pilot (crewtrace, UPDATE-LIVING-1B-S.md
   §4). Once the team has them, a crewman who cannot walk is a man to be carried out, as campaign-retreat.js's
   withdrawal has it: put down to be carried, and carried. While he is carried he does not fight. The switch is .on. */
const CREWCARRY={on:true,stats:{carried:0}};
S.crewCarryModel=CREWCARRY;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('crewCarryModel'))L.push('crewCarryModel');}
/* Who of ours is on his feet, once a step (the people's and the quiet team's question; Living 1 with the minds on). */
P.soldiersNow=function(){
 if(this._soldiersT===this.tick&&this._soldiers)return this._soldiers;
 this._soldiersT=this.tick;return this._soldiers=soldiers(this);
};
if(!P.infectionOwns)P.infectionOwns=function(){return false;};

/* ---- setting it up -------------------------------------------------------------------------------- */

P.setup=function(){
 base.setup.call(this);
 const set=S.settings||{};
 if(set.scenario!=='outbreak')return;
 const key=OB.missions[set.outbreak&&set.outbreak.mission]?set.outbreak.mission:'lone';
 const M=OB.missions[key];
 const r=rngFrom(((this.operationSeed||this.seed||1)^0x0b5e1)>>>0);
 const men=clamp(Math.round((set.outbreak&&set.outbreak.men)||M.men[2]),M.men[0],M.men[1]);
 this.scenario='outbreak';
 const left=this.bases[0]<this.bases[1],W=this.map.w,Hm=this.map.h;
 const X=(f     )=>left?W*f:W*(1-f);
 /* Stage 2 (G1b): on a grown town the mission's object (town-raise.js P.townWindowFor, D-S2-11), where the work is.
    It exists only on a grown window; without it every line below draws the same dice in the same order. */
 const TW=this._townWindow&&this._townWindow.key===key&&this._townWindow.obj||null;
 /* Nobody else's war: no other army, no vehicles, no guns. */
 for(const u of this.units)if(u.team===1){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
 this.squads=this.squads.filter((q     )=>q.team===0);
 for(const v of this.vehicles||[]){v.editorRemoved=true;v.alive=false;}
 this.vehicles=[];this.tank=null;this.transports=[];
 if(this.support)for(const side of this.support){side.available={};side.missions=[];}
 /* Ours: as many as the mission is going with. */
 /* A small team is picked for the work: riflemen, scouts and marksmen before a machine gunner with his belts or a
    man carrying a launcher. A larger force is the sections as they come. */
 const pref     ={SCOUT:0,RIFLE:1,MARKSMAN:2,MEDIC:3,ENGINEER:4,GRENADIER:5,MG:6,AT:7};
 const all=this.units.filter((u     )=>u.team===0&&!u.editorRemoved&&!u.zombie);
 if(men<=6)all.sort((a     ,b     )=>(pref[a.weapon]??5)-(pref[b.weapon]??5)||a.id-b.id);
 all.forEach((u     ,i     )=>{if(i>=men){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}});
 const force=all.slice(0,men);
 /* Raise more if the generator did not make enough (a battalion's evacuation). */
 if(force.length<men&&this.addSections){
  const made=this.addSections(0,Math.ceil((men-force.length)/7),{x:X(.05),y:Hm/2},{spread:Hm*.35,prefix:'BLUE'});
  for(const s of made)for(const u of s.men)if(force.length<men)force.push(u);else{u.alive=false;u.editorRemoved=true;u.unmanned=true;}
 }
 /* Sections the size the work wants: one of up to eight, or as many sevens and eights as it takes — not the
    generator's section of seven and a man left over from the next one. The men stay in the order they came, so
    the men of a section mostly stay together; the command net is started again on the sections as they now are. */
 const k=men<=OB.section?1:Math.ceil(men/OB.section);
 const keys=[...new Set(force.map((u     )=>u.squad))];
 const spare=['ALPHA','BRAVO','CHARLIE','DELTA','ECHO','FOXTROT','GOLF','HOTEL','INDIA','JULIET','KILO','LIMA','MIKE','NOVEMBER','OSCAR','PAPA','QUEBEC','ROMEO','SIERRA','TANGO'];
 while(keys.length<k){
  const key=spare.find(s=>!this.squads.some((q     )=>q.key===s))||('BLUE '+(this.squads.length+1));
  const like=this.squads.find((q     )=>q.team===0)||{type:'ASSAULT'};
  this.squads.push({key,team:0,type:like.type,initial:0,index:this.squads.length,aggression:1,flankSign:this.squads.length%2?1:-1});
  keys.push(key);
 }
 const per=Math.floor(men/k),extra=men%k;
 let at=0;
 for(let s=0;s<k;s++){const n=per+(s<extra?1:0);for(let j=0;j<n;j++){const u=force[at++];if(u&&u.squad!==keys[s]){u.squad=keys[s];u.slot=null;u.path=[];}}}
 this.squads=this.squads.filter((q     )=>q.team!==0||force.some((u     )=>u.squad===q.key));
 /* What each section is now is what it starts as: one man is a whole section of one, not the wreck of six. */
 for(const q of this.squads)if(q.team===0)q.initial=force.filter((u     )=>u.squad===q.key).length;
 this.resetCommandNet?.();
 const O     =this.outbreak={mission:key,M,men,phase:'GO',start:this.time,known:[],noise:[],helicopters:[],heliSerial:0,
  lifted:{soldiers:0,civilians:0,crew:0},civilians:[],crew:[],nests:[],relay:null,target:null,lz:null,exit:null,
  planted:0,plantedAt:null,blownAt:null,held:0,heliCalled:false,rose:0,woke:0,waveAt:null,wave:0,log:[],r};
 /* Living 1: who the force is. The army comes in by its insertion; a police plug-in brings its own by road. */
 const plugin=M.plugin||null;
 O.side=M.side||plugin&&plugin.side||'army';
 const army=O.side!=='police';
 /* Living 1b: how far the outbreak has gone (the army's missions; a plug-in's town brings its own). */
 O.stage=army&&!plugin?S.outbreakStageKey(set,key):null;
 const SC=O.stage?S.outbreakStageScale(O.stage):null;
 O.stageScale=SC;
 /* Where we come in, and the landing site we go out by. */
 const insert={x:X(.06),y:Hm*(.35+r()*.3)};
 O.lz=this.openGround({x:X(key==='evacuate'?.48:key==='hold'?.42:.9),y:Hm*(.3+r()*.4)},key==='evacuate'?14:9)||{x:X(.9),y:Hm/2};
 if(key==='rescue'||key==='recover')O.lz=this.openGround({x:X(.12),y:Hm*(.25+r()*.5)},9)||O.lz;
 O.exit={x:X(.02),y:Hm/2};
 /* The work. */
 if(key==='demolish'){const y=Hm*(.3+r()*.4);O.target=TW&&TW.b!=null&&this.buildings[TW.b]?Object.assign(this.buildings[TW.b],{label:'THE WORKS'}):this.pickBuilding(TW?TW.x:X(.62),TW?TW.y:y,18,'THE PUMPING STATION');}
 if(key==='rescue'){const y=Hm*(.25+r()*.5);O.target=TW&&TW.b!=null&&this.buildings[TW.b]?Object.assign(this.buildings[TW.b],{label:'THE HOUSE'}):this.pickBuilding(TW?TW.x:X(.68),TW?TW.y:y,14,'THE HOUSE');}
 if(key==='hold'){const y=Hm*(.35+r()*.3),p=this.openGround({x:TW?TW.x:X(.56),y:TW?TW.y:y},6)||{x:X(.56),y:Hm/2};O.relay={x:p.x,y:p.y,r:15,name:'THE RELAY'};}
 if(key==='recover'){const y=Hm*(.25+r()*.5),p=this.openGround({x:TW?TW.x:X(.74),y:TW?TW.y:y},8)||{x:X(.74),y:Hm/2};O.crash={x:p.x,y:p.y,name:'THE CRASH SITE'};
  /* The aircraft for the crew comes down as near the wreck as it can, on the side we come from: they are carried
     to it, not across the town. */
  for(let i=0;i<8;i++){const a=(left?Math.PI:0)+(r()-.5)*1.6,d=30+r()*15;
   const q=this.openGround({x:clamp(p.x+CinderDMath.cos(a)*d,12,W-12),y:clamp(p.y+CinderDMath.sin(a)*d,12,Hm-12)},9);
   if(q&&dist(q,p)>18){O.lz=q;break;}}}
 if(key==='nest'){
  const used=new Set();
  /* on a grown town the first nest is the place the dead gathered (the hospital or the care home) */
  for(let i=0;i<M.nests;i++){
   const x=X(.5+i*.15+r()*.06),y=Hm*(.2+((i*.37+r()*.2)%1)*.6),b=this.pickBuilding(TW&&i===0?TW.x:x,TW&&i===0?TW.y:y,10,'NEST '+(i+1),used);
   if(b){used.add(b.id);O.nests.push({b,name:'NEST '+(i+1),alive:true,burn:0,spawnAt:this.time+10+r()*20,brood:Math.round(M.broodSize[0]+r()*(M.broodSize[1]-M.broodSize[0]))});}
  }
 }
 if(key==='evacuate'){
  const sq=this.openGround({x:TW?TW.x:X(.48),y:TW?TW.y:Hm/2},16)||{x:X(.48),y:Hm/2};   // the high school's field on a grown town
  O.square={x:sq.x,y:sq.y,r:26,name:'THE SQUARE'};O.lz={x:sq.x,y:sq.y};
 }
 /* Ours, at the start: in from our edge in a loose file — the lone man in a building on our side. */
 if(!army){}
 else if(key==='lone'){
  const b=this.pickBuilding(X(.14),Hm*(.3+r()*.4),6);
  const room=b&&b.rooms&&b.rooms.length?b.rooms[Math.floor(r()*b.rooms.length)]:null;
  force.forEach((u     ,i     )=>{const p=this.standable(room?{x:room.cx+i*.8,y:room.cy}:{x:insert.x,y:insert.y+i});u.x=p.x;u.y=p.y;u.path=[];u.posture='crouch';});
 }else{
  force.forEach((u     ,i     )=>{const p=this.standable({x:insert.x+(i%4)*1.6*(left?-1:1),y:insert.y+(Math.floor(i/4)-(Math.ceil(force.length/4)-1)/2)*2.2});u.x=p.x;u.y=p.y;u.path=[];u.posture='crouch';u.angle=left?0:Math.PI;});
 }
 /* At night the teams going in carry goggles; suppressors where they have them. The small teams go quietly: a
    cautious walk, weapons tight until something has them, and no grenades for the teams whose whole chance is
    not being heard. */
 O.stealth=army&&(key==='lone'||key==='demolish'||key==='rescue'||key==='recover');
 /* A quiet team's way across the town is long, and goes round them: the route search may look further for it. */
 if(O.stealth)this.pathBudget=Math.max(this.pathBudget||0,OB.searchBudget);
 if(army)for(const u of force){
  if(M.tod==='night')u.nightSight=true;
  if(key==='lone'||key==='demolish')this.fitSuppressor?.(u,true);
  if(O.stealth){u.paceOrder='slow';u.roeOrder='hold';u.roe='hold';u.stanceOrder='crouch';u.posture='crouch';}
  if(key==='lone'||key==='demolish'){u.noGrenades=true;u.grenadeLoad={};u.grenades=0;u.charges=0;u.smokeCharges=0;}
 }
 /* The people. */
 if(key==='rescue'){
  const n=M.civilians[0]+Math.floor(r()*(M.civilians[1]-M.civilians[0]+1));
  const b     =O.target;
  for(let i=0;i<n;i++){const room     =b&&b.rooms[i%b.rooms.length];this.addCivilian(room?{x:room.cx+(r()-.5)*2,y:room.cy+(r()-.5)*2}:{x:b?b.x:X(.68),y:b?b.y:Hm/2},b);}
 }
 if(key==='evacuate'){
  let n=M.civilians[0]+Math.floor(r()*(M.civilians[1]-M.civilians[0]+1));
  /* Living 1b: the town's living still at home, by the stage (the week's are the mission's own figure), in as many houses
     as hold them at the week's few to a house. */
  if(SC)n=Math.max(1,Math.round(n*SC.living));
  const houses=CinderDSort.sort(this.buildings.filter((b     )=>b.rooms&&b.rooms.length&&dist(b,O.square)>30&&dist(b,O.square)<120),()=>r()-.5).slice(0,SC?Math.max(8,Math.ceil(n/7.5)):8);
  for(let i=0;i<n;i++){const b=houses[i%houses.length];const room=b?b.rooms[Math.floor(r()*b.rooms.length)]:null;
   this.addCivilian(room?{x:room.cx+(r()-.5)*2,y:room.cy+(r()-.5)*2}:{x:O.square.x+(r()-.5)*60,y:O.square.y+(r()-.5)*60},b);}
 }
 if(key==='recover'){
  for(let i=0;i<2;i++){
   const p=this.standable({x:O.crash.x+(i?2.2:-1.4),y:O.crash.y+(i?-1.5:1.2)});
   const u=this.newInfantry(0,i?'RIFLE':'MEDIC','CREW',p);
   u.crew=true;u.posture='crouch';u.intent='Holding out by the wreck';
   if(u.activeSlot!=='secondary'&&u.sidearm&&this.switchWeapon)this.switchWeapon(u,'secondary');
   u.weaponOverrideUntil=1e9;
   if(i===0&&this.breakBone){this.addWound(u,'legs',.15,'blunt',600,null);if(!u.injury.bones.length)this.breakBone(u,u.injury,{side:'L'},'legs',{site:'shin',bone:'tibia',meet:1},700,true);
    for(const w of u.wounds)if(w.bleed>0){w.control=1;w.bleed=0;}this.refreshBleeding?.(u);}
   O.crew.push(u.id);
  }
 }
 /* The infected, dormant, in the streets and the houses: thicker round the work. (Living 1b: as many as the stage has
    turned, and standing where it has left them: early, most still in the rooms they turned in.) */
 const area=W*Hm,count=Math.round(M.density*area/900*(SC?SC.turned:1));
 const hot=[O.target,O.relay,O.crash,O.square,...O.nests.map((n     )=>n.b)].filter(Boolean);
 const WH=SC?SC.stage.where:{work:.35,rooms:.25};
 let placed=0,tries=0;
 while(placed<count&&tries<count*12){
  tries++;
  let p;
  if(hot.length&&r()<WH.work){const h=hot[Math.floor(r()*hot.length)];p={x:h.x+(r()-.5)*70,y:h.y+(r()-.5)*70};}
  else if(r()<WH.rooms&&this.buildings.length){const b=this.buildings[Math.floor(r()*this.buildings.length)];const room=b.rooms&&b.rooms.length?b.rooms[Math.floor(r()*b.rooms.length)]:null;p=room?{x:room.cx,y:room.cy}:{x:b.x,y:b.y};}
  else p={x:4+r()*(W-8),y:4+r()*(Hm-8)};
  if(Math.abs(p.x-insert.x)<45&&Math.abs(p.y-insert.y)<60)continue;
  /* ...and not on top of where anybody of ours actually starts. */
  if(force.some((u     )=>Math.abs(u.x-p.x)<32&&Math.abs(u.y-p.y)<32))continue;
  if(O.lz&&dist(p,O.lz)<25&&key!=='evacuate')continue;
  /* ...nor in the rooms where people have been holding out: they have lived this long because none got in. */
  if(O.civilians.some((id     )=>{const c=this.unitById(id);return c&&Math.abs(c.x-p.x)<8&&Math.abs(c.y-p.y)<8;}))continue;
  if(this.blocked(p.x,p.y,.4))continue;
  const group=1+Math.floor(r()*r()*5);
  for(let g=0;g<group&&placed<count;g++){
   const q={x:clamp(p.x+(r()-.5)*4,3,W-3),y:clamp(p.y+(r()-.5)*4,3,Hm-3)};
   if(this.blocked(q.x,q.y,.35))continue;
   const kind0=this.rollInfected(r);
   /* Stage 2 (Z3): as long dead as the STARTING CONDITION has it, on its own dice, and a bloater only in its days
      (infected-stage.js); with the switch off no age is drawn and the kind is the roll's. */
   const age=this.zStartAge?this.zStartAge():null,kind=age!=null?S.zStageKind(kind0,age):kind0;
   /* Living 1, with the infected's own minds (STARTING CONDITION, kept consistent with them): the people holding out
      in the house and the crew by the wreck are alive because nothing that could see them stands where it would.
      One of the dormant is not placed inside the distance its type would make one of them out at, in this light, as
      he is (infected-mind.js's sight: sense x light x posture, indoors, standing still). */
   if(mindsOn()&&this.seenAtStart&&this.seenAtStart(q,kind,age))continue;
   const z=this.spawnInfected(q,kind,'IDLE');if(age!=null)this.zSetAge(z,age);placed++;
  }
 }
 /* Living 1: the mission's own, on the common ground. */
 if(plugin&&plugin.setup)plugin.setup(this,O,r,men,force);
 this.meleeFoe={0:true};
 this.operationLimit=M.limit;
 this.sectors=[];
 for(const o of [O.target&&{name:O.target.label,x:O.target.x,y:O.target.y},O.relay,O.crash,O.square,...O.nests.map((n     )=>({name:n.name,x:n.b.x,y:n.b.y}))].filter(Boolean))
  this.sectors.push({name:o.name,x:o.x,y:o.y,id:this.sectors.length,control:0,owner:-1,weight:1,contested:false});
 this.sectors.push({name:'EVACUATION',x:O.lz .x,y:O.lz .y,id:this.sectors.length,control:0,owner:-1,weight:1,contested:false});
 this.rebuildSpatial?.();
 this.resetCommandNet?.();
 this.sectionAI={};this.plans={};
 if(key==='hold')O.waveAt=this.time+90;
 if(key==='evacuate')O.waveAt=this.time+60;
 this.log('OUTBREAK',M.title+': '+M.line+' '+men+' of ours, '+placed+' of them in the town.'+(SC?' The outbreak: '+SC.stage.label.toLowerCase()+' ('+SC.stage.when+').':''));
};
/* A building for the work: the nearest with rooms to a point, not one already used. */
P.pickBuilding=function(x     ,y     ,minArea     ,label     ,used     ){
 const list=this.buildings.filter((b     )=>b.rooms&&b.rooms.length&&b.w*b.d>=minArea*4&&!(used&&used.has(b.id)));
 const b=list.sort((a     ,q     )=>Math.hypot(a.x-x,a.y-y)-Math.hypot(q.x-x,q.y-y))[0]||null;
 if(b&&label)b.label=label;
 return b;
};
/* A clear piece of ground near a point, `r` metres of it. */
P.openGround=function(p     ,r     ){
 for(let ring=0;ring<12;ring++)for(let a=0;a<12;a++){
  const t=a/12*Math.PI*2+ring*.3,q={x:clamp(p.x+CinderDMath.cos(t)*ring*6,r+2,this.map.w-r-2),y:clamp(p.y+CinderDMath.sin(t)*ring*6,r+2,this.map.h-r-2)};
  let ok=true;
  for(let k=0;k<8&&ok;k++){const s=k/8*Math.PI*2;if(this.blocked(q.x+CinderDMath.cos(s)*r*.8,q.y+CinderDMath.sin(s)*r*.8,.5))ok=false;}
  if(ok&&!this.blocked(q.x,q.y,.6))return q;
 }
 return null;
};
P.seenAtStart=function(q     ,kind     ,age     ){
 const O=this.outbreak;if(!O)return false;
 const ids=O.mission==='recover'?O.crew||[]:O.mission==='rescue'?O.civilians||[]:[];if(!ids.length)return false;
 const T=S.zombieTypes[kind]||S.zombieTypes.walker,SG     =OB.sight,zIn=this.indoors?this.indoors(q):false;
 for(const id of ids){
  const c=this.unitById(id);if(!c||!c.alive)continue;
  const light=this.infectedLight?this.infectedLight(c):1;
  const k=(SG.posture[c.posture]||1)*SG.still*(this.indoors&&this.indoors(c)&&!zIn?SG.indoors:1);
  /* Stage 2 (Z3): by its eyes, as long dead as it is (a person holding out keeps still) */
  const eyes=age!=null&&S.infectedSight?S.infectedSight({turnedAt:this.time-age},true,this.time):1;
  const reach=T.sense*S.infectedEye(light,T.sense)*k*eyes,d=Math.hypot(c.x-q.x,c.y-q.y);
  /* Walls are not counted: what is in reach of a window or a door of theirs has been at it already. */
  if(d<reach)return true;
 }
 return false;
};
P.rollInfected=function(r     ){
 const night=(S.settings&&S.settings.timeOfDay)==='night';
 let x=r()*1,acc=0;
 for(const [k,w] of Object.entries     (OB.mix)){acc+=w*(k==='runner'&&night?1.5:1);if(x<=acc)return k==='bloater'&&this.outbreakNoBloat()?'walker':k;}
 return'walker';
};
/* Living 1b: early in the outbreak nobody has been dead long enough to bloat (LIVING-PLAN §3.4): the roll's bloater is a
   walker (the same draw, so nothing else moves). */
P.outbreakNoBloat=function(){const O=this.outbreak,SC=O&&O.stageScale;return!!(SC&&!SC.stage.bloat);};
/* Stage 2: the infected that may be within r of (x, y), for a question asked of a place: with the store, from its
   squares (z-access.js), in row order; without it, every one the battle holds, as before (the caller keeps its own test
   of distance and of alive either way). */
function zNear(sim     ,x     ,y     ,r     ){
 if(!(sim.Z&&sim.Z.open))return sim.infectedAll();
 const out       =[];sim.forInfectedNear(x,y,r,(z     )=>{out.push(z);});return out;
}
P.spawnInfected=function(p     ,kind     ,mode     ,state     ){
 const T=S.zombieTypes[kind]||S.zombieTypes.walker;
 /* Stage 2: with the store (z-store.js), a row of it, and its handle, which carries what the unit carried. */
 if(this.zWanted&&this.zWanted())return this.spawnInfectedRow(T,p,kind,mode,state);
 const u=this.newInfantry(1,'RIFLE','HORDE',this.standable?this.standable(p,.3):p);
 u.zombie=kind;u.roe='hold';u.stanceOrder='stand';u.cooldown=0;
 u.zhp=T.hp;u.zhpMax=T.hp;u.hp=100;u.posture=T.prone?'prone':'stand';
 /* Living 1: one that comes with a state of its own (the county's rows, the town's turned) draws its own dice for
    where it faces and when it first thinks, not the mission's stream and never Math.random. */
 const dice=state&&typeof state.dice==='function'?state.dice:null;
 u.angle=(dice?dice():this.outbreak?this.outbreak.r():Math.random())*Math.PI*2;
 u.zs={mode:mode||'IDLE',home:{x:u.x,y:u.y},until:0,target:null,lastSeen:-99,idleAt:0};
 u.think=(dice?dice():this.outbreak?this.outbreak.r():.4)*.8;
 if(state){
  const zs=u.zs;
  if(state.pid!=null)u.pid=state.pid;
  if(state.row!=null)u.zrow=state.row;
  if(state.stage!=null)u.zstage=state.stage;
  if(state.turnedAt!=null)u.turnedAt=+state.turnedAt;
  if(state.target){zs.target={x:clamp(state.target.x,2,this.map.w-2),y:clamp(state.target.y,2,this.map.h-2)};zs.tS=state.strength!=null?state.strength:null;zs.tT=this.time;}
  if(state.E!=null){zs.E=+state.E;zs.Et=this.time;}
  if(state.tau!=null)zs.tau=+state.tau;
  if(state.cause)zs.cause=state.cause;
  /* With the old minds: an excited one goes on looking as long as its excitation would last (to 0.05). */
  if(state.E>.05&&zs.target){const tau=zs.tau||(OB.calm[0]+OB.calm[1])/2;zs.until=this.time+tau*CinderDMath.ln(state.E/.05);if(!mode)zs.mode='ALERT';}
 }
 return u;
};
/* The same, as a row of the store (STAGE2-PLAN §4.6): where it stands, which way it faces and when it first thinks drawn
   as the unit's were, from the same dice in the same order, and its state on its handle as the unit's was on it. The
   first think is the row's own timer (z-store.js), at the unit's first. */
/* Stage 2 (Z3): one of the town's own coming in (the hold's from the edge, a nest's brood), as long dead as the STARTING
   CONDITION has the town (infected-stage.js); with the switch off, spawnInfected as it was. */
P.spawnTownInfected=function(p     ,kind     ,mode     ){
 const a=this.zStartAge?this.zStartAge():null;
 if(a==null)return this.spawnInfected(p,kind,mode);
 return this.zSetAge(this.spawnInfected(p,S.zStageKind(kind,a),mode),a);
};
P.spawnInfectedRow=function(T     ,p     ,kind     ,mode     ,state     ){
 const Z=this.Z&&this.Z.open?this.Z:this.zOpen({rows:256});
 const q=this.standable?this.standable(p,.3):p;
 const dice=state&&typeof state.dice==='function'?state.dice:null;
 const angle=(dice?dice():this.outbreak?this.outbreak.r():0)*Math.PI*2;
 const think=(dice?dice():this.outbreak?this.outbreak.r():.4)*.8;
 const r=Z.add({x:q.x,y:q.y,kind,angle});
 Z.c.think[r]=this.time+think;
 const u=Z.handle(r);
 u.posture=T.prone?'prone':'stand';
 /* (One layout 7.40.2) the mind's state made as the store makes it, every field it will carry declared (z-store.js) */
 u.zs=S.zMindState?S.zMindState(mode||'IDLE',u.x,u.y):{mode:mode||'IDLE',home:{x:u.x,y:u.y},until:0,target:null,lastSeen:-99,idleAt:0};
 if(state){
  const zs=u.zs;
  if(state.pid!=null)u.pid=state.pid;
  if(state.row!=null)u.zrow=state.row;
  if(state.stage!=null)u.zstage=state.stage;
  if(state.turnedAt!=null&&u.r>=0)Z.c.turnedAt[u.r]=+state.turnedAt;
  if(state.target){zs.target={x:clamp(state.target.x,2,this.map.w-2),y:clamp(state.target.y,2,this.map.h-2)};zs.tS=state.strength!=null?state.strength:null;zs.tT=this.time;}
  if(state.E!=null){zs.E=+state.E;zs.Et=this.time;}
  if(state.tau!=null)zs.tau=+state.tau;
  if(state.cause)zs.cause=state.cause;
  if(state.E>.05&&zs.target){const tau=zs.tau||(OB.calm[0]+OB.calm[1])/2;zs.until=this.time+tau*CinderDMath.ln(state.E/.05);if(!mode)zs.mode='ALERT';}
 }
 if(this.bodyRowMass)this.bodyRowMass(u);Z.syncMind(u);   // Bodies (physique.js): its mass and reach from the body it kept
 return u;
};
P.addCivilian=function(p     ,b     ,pid     ){
 const u=this.newInfantry(0,'RIFLE','CIVILIANS',this.standable?this.standable(p,.3):p);
 u.civilian=true;u.vip=true;u.rounds=0;u.reserveRounds=0;u.magazines=[];u.spareMagazines=[];u.sidearm=null;
 /* Nothing in his hands to hit with: grabbed, he fights with them (melee.js) — not with a rifle butt. */
 u.meleeArm='hands';
 u.roe='hold';u.roeOrder='hold';u.posture='crouch';u.intent='Hiding';u.grenadeLoad=null;u.grenades=0;
 /* Who this person is (People 5.5): how fit — most people are middling, some are old or small and cannot run at
    all, a few are young and fast — and how steady. From dice of their own, seeded from the operation and the person,
    so the same town has the same people in it and the town itself is laid out as it was. */
 const r=rngFrom(mixSeed(((this.operationSeed||this.seed||1)^Math.imul(u.id+1,0x9e3779b1))>>>0)),k=r();
 const fit=k<.15?.3+r()*.25:k<.85?.55+r()*.4:.95+r()*.2;
 u.civ={state:'HIDING',home:b?b.id:null,leader:null,pathAt:0,fit,nerve:.15+r()*.7,fear:.25,wind:1,speed:0,pace:'walk'};
 /* Drawn as what they are: their own clothes, nothing in their hands (places-fx.js). */
 u.routine={pose:'walk',unarmed:true,dress:'civilian',face:0};
 /* Living 1: the person he is in the town's register, when there is one. */
 if(pid!=null){u.pid=pid;u.civ.pid=pid;
  /* (6.3.3, S.oneNameModel, town-register.js) ...and called by his name in the register, which the town's log and cards
     use, not a soldier's name of the battle's own (people.js): one man, one name, on the Field Inspector as everywhere.
     What the battle dealt him under the other (talent, heart, body) stays his: nameKey. */
  const T=this.town,R=T&&T.reg,p=S.oneNameModel&&S.oneNameModel.on===true&&this.ensurePerson?this.ensurePerson(u):null;
  if(p&&R&&R.persons&&!Array.isArray(R.persons)&&pid>=0&&pid<R.count&&S.townName){p.nameKey??=p.name;p.name=S.townName(T,pid);}}
 this.outbreak.civilians.push(u.id);
 return u;
};

/* ---- what they sense ---------------------------------------------------------------------------------- */

/* Somebody of ours was found at a place: the horde's shared knowledge, and what the field is seeded from. */
P.outbreakKnown=function(x     ,y     ,strength     ){
 const O=this.outbreak;if(!O)return;
 for(const k of O.known)if(Math.abs(k.x-x)<6&&Math.abs(k.y-y)<6){k.until=this.time+OB.known;k.s=Math.max(k.s,strength);k.x=x;k.y=y;return;}
 if(O.known.length>40)O.known.shift();
 O.known.push({x,y,until:this.time+OB.known,s:strength});
};
/* A noise: everything dormant within reach of it goes to look, and it draws the field for a while. */
P.outbreakNoise=function(x     ,y     ,reach     ,kind     ){
 const O=this.outbreak;if(!O||!(reach>0))return;
 const r2=reach*reach;
 let woke=0;
 for(const u of this.infectedAll()){
  if(!u.zombie||!u.alive||!u.zs)continue;
  const dx=u.x-x,dy=u.y-y,d2=dx*dx+dy*dy;
  if(d2>r2)continue;
  const d=Math.sqrt(d2),zs=u.zs;
  /* Further off, the less exactly it knows where it was. */
  const err=Math.min(25,d*.12);
  if(zs.mode==='IDLE'){zs.mode='ALERT';woke++;}
  if(zs.mode!=='HUNT'){zs.target={x:clamp(x+(O.r()-.5)*err*2,2,this.map.w-2),y:clamp(y+(O.r()-.5)*err*2,2,this.map.h-2)};
   zs.until=this.time+OB.calm[0]+O.r()*(OB.calm[1]-OB.calm[0]);}
 }
 if(woke)O.woke+=woke;
 if(reach>=40)this.outbreakKnown(x,y,clamp(reach/300,.2,1));
 if(O.noise.length>32)O.noise.shift();
 O.noise.push({x,y,r:reach,kind,at:this.time});
};
P.sound=function(type     ,p     ){
 base.sound.call(this,type,p);
 if(!this.outbreak||!p)return;
 /* Living 1: a level at a metre, by the weapon's report, through the one function every hearer asks (sound-level.js). */
 if(levelsOn()&&this.soundEvent){const s=this.soundSourceLevel(type,p);if(s)this.soundEvent(s.kind,p.x,p.y,s);return;}
 const H=OB.hearing;
 const shooter=p.weapon!==undefined?p:null;
 let reach=0;
 if(type==='rifle'||type==='mg'){
  const pistol=shooter&&(shooter.activeSlot==='secondary'||shooter.weapon==='PISTOL');
  reach=shooter&&shooter.suppressor?H.suppressed:pistol?H.pistol:type==='mg'?H.mg:H.rifle;
 }
 else if(type==='blast')reach=H.blast*clamp(p.blastScale||1,.4,2);
 else if(type==='rocket')reach=H.rocket;else if(type==='cannon')reach=H.cannon;
 else if(type==='scream')reach=H.scream;
 if(reach&&this.indoors&&this.indoors(p))reach*=.75;
 if(reach)this.outbreakNoise(p.x,p.y,reach,type);
};
/* A noise of the outbreak's own (boots running, the aircraft, the charge going up): with the living levels, a level
   at a metre through the one function; without, the radius it always had. */
P.outbreakSound=function(kind     ,x     ,y     ,reach     ,L1     ){
 if(levelsOn()&&this.soundEvent){this.soundEvent(kind,x,y,{L1,indoor:false});return;}
 this.outbreakNoise(x,y,reach,kind);
};
/* With the living levels on and the old minds (infected-mind.js off): each one that hears it as above the
   background and the margin goes to look, as outbreakNoise always had them do, to within the reach at which it hears. */
if(S.soundHearers)S.soundHearers.add('outbreak-old',function(           ev     ){
 if(!this.outbreak||mindsOn())return;
 const T=this.soundThreshold(),B=this.soundBAt(ev.x,ev.y),reach=this.soundReach(ev.L1-(ev.indoor?10:0),B,T);
 if(reach>0)this.outbreakNoise(ev.x,ev.y,reach,ev.kind);
});
/* The people hear the town's noise as they always did (O.noise: what startles them), whichever minds the infected
   have; only the outbreak-old hearer above already puts it there. */
const STARTLE_KIND     ={rifle:'rifle',mg:'mg',pistol:'pistol',suppressed:'suppressed',blast:'blast',rocket:'rocket',cannon:'cannon',scream:'scream',run:'run',heli:'heli',breach:'breach'};
if(S.soundHearers)S.soundHearers.add('outbreak-people',function(           ev     ){
 const O=this.outbreak;if(!O||!mindsOn())return;
 const k=STARTLE_KIND[ev.kind];if(!k)return;
 if(O.noise.length>32)O.noise.shift();
 O.noise.push({x:ev.x,y:ev.y,r:OB.hearing[k]||OB.hearing.rifle,kind:k==='suppressed'||k==='pistol'?'rifle':k,at:this.time});
});
/* The quiet team, with the infected's minds their own (Living 1): a man reads what he sees of them. One that has kept
   coming at him — three and a half metres nearer in the last three seconds, within twenty metres, seen or close enough
   to hear — or anything at arm's length, and he is found; one standing still with its face turned to him, that he can
   see, and he goes still and low until it looks away. Not what it is after, nor whether it has made him out: those are
   in its head. (Coming at him is kept up, not a step: the dormant shuffle a few metres now and then, any way at all.) */
const QUIET={closing:3.5};
/* Living 1 — BREAKING CONTACT (S.breakContactModel). A quiet team's man who has had to fire knows what his shot did:
   it told everything in earshot where he is, and they come to the place it came from, not to wherever he goes next
   (infected-mind.js: a sound's target is where it seemed to come from). Staying on that spot to fight what comes is
   what got the lone man and the small teams killed (traced: the first shot, then a minute of the town arriving at the
   place he still stood). So, once nothing is on him, he gets off it: thirty-odd metres at a run, away from what he has
   seen of them and toward where he is going, then quiet again (the quiet reads above put him back to the creep when
   the contact has gone). Only a man who believes they come to noise does it (beliefs.js's noise: a soldier knows it,
   an officer learns it); the player's own man is his. */
const BC={on:true,after:5,dist:32,time:14,dirs:12,stats:{moves:0,none:0}};
S.breakContactModel=BC;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('breakContactModel'))L.push('breakContactModel');}
P.breakContactPoint=function(u     ){
 const O=this.outbreak,goal=this.outbreakGoal?this.outbreakGoal():null,from=u.lastShotPos||{x:u.x,y:u.y};
 const seen=[];
 if(O&&O.sightings)for(const s of O.sightings.values())if(this.time-s.t<30&&Math.abs(s.x-u.x)<80&&Math.abs(s.y-u.y)<80)seen.push(s);
 for(const id of u.seen||[]){const z=this.entity(id);if(z&&z.zombie&&z.alive)seen.push(z);}
 /* Stage 2 (z-percept.js): a crowd he sees weighs as what he counts of it, its middle once for every ten of the mass
    behind the figures he made out (at the least once). None with no store or the percepts off. */
 if(this.crowdsOf)for(const p of this.crowdsOf(u))for(let k=Math.max(1,Math.round(p.rest/10));k>0;k--)seen.push({x:p.x,y:p.y});
 let best=null,bs=-Infinity;
 for(let i=0;i<BC.dirs;i++){
  const a=i/BC.dirs*Math.PI*2,q={x:clamp(u.x+CinderDMath.cos(a)*BC.dist,3,this.map.w-3),y:clamp(u.y+CinderDMath.sin(a)*BC.dist,3,this.map.h-3)};
  const p=this.standable?this.standable(q,.35):q;
  if(!p||this.blocked(p.x,p.y,.35)||dist(p,u)<BC.dist*.5)continue;
  /* Away from them, away from the spot, toward the work; a building's wall between him and the spot counts. */
  let s=Math.min(dist(p,from),BC.dist*1.5)*.5;
  for(const z of seen){const d=dist(p,z);s-=60/(d+4);}
  if(goal)s+=(dist(u,goal)-dist(p,goal))*.6;
  if(this.ray&&this.ray({x:from.x,y:from.y,z:1.5},{x:p.x,y:p.y,z:1.5}))s+=8;
  if(s>bs){bs=s;best=p;}
 }
 return best;
};
P.quietTeamReads=function(dt     ){
 const O=this.outbreak,t=this.time,team=this.soldiersNow(),HL=OB.halt;
 const halt=new Map();
 for(const u of team){
  if(u.manual||u.possessed||u.dashing||u.roeOrder!=='hold'||t<=(u.quietAt||0)||!u.path.length||(u.fatigue||0)<=HL.at)continue;
  const was=halt.get(u.squad)||0;halt.set(u.squad,Math.max(was,u.fatigue));
 }
 for(const u of team){
  const f=halt.get(u.squad);
  if(f==null||u.manual||u.possessed||u.errand&&(u.errand.care!=null||u.errand.why==='freeze'||u.errand.why==='halt'))continue;
  u.path=[];u.errand={until:t+clamp((f-HL.to)/HL.rest,HL.least,HL.most),at:{x:u.x,y:u.y},stay:true,posture:'crouch',why:'halt'};
  u.intent='Stop, look, listen';
 }
 const near=this._quietNear||(this._quietNear=[]);
 for(const u of team){
  let threat=false,looked=false;
  const idx=this.menNear?this.menNear(u.x,u.y,30,near):null;
  let list=idx?idx.map((i     )=>this.units[i]):this.units;
  /* Stage 2: the infected are not in the men index (they are rows of the store): those near him too. */
  if(this.Z){if(list===this.units)list=list.slice();this.forInfectedNear(u.x,u.y,30,(z     )=>{list.push(z);});}
  /* What he has watched of each one near him: its distance, a sample each half second, the last three seconds. */
  const watch=u._watchZ||(u._watchZ=new Map()),keep=new Set();
  for(const z of list){
   if(!z||!z.zombie||!z.alive||z.editorRemoved)continue;
   const dx=u.x-z.x,dy=u.y-z.y,d=Math.hypot(dx,dy);
   if(d<OB.reach){threat=true;break;}
   if(d>30)continue;
   const sp=z._speed||0;
   if(d<22){
    keep.add(z.id);
    let w=watch.get(z.id);if(!w)watch.set(z.id,w=[]);
    while(w.length&&t-w[0].t>3.05)w.shift();
    const first=w.length?w[0]:null;w.push({t,d});
    if(first&&t-first.t>=.9&&first.d-d>=QUIET.closing*Math.min(1,(t-first.t)/3)&&(d<8||this.sight(u,z))){threat=true;break;}
   }
   if(!looked&&sp<.3){
    const a=z.facing!=null?z.facing:z.angle||0,cos=(CinderDMath.cos(a)*dx+CinderDMath.sin(a)*dy)/(d||1);
    if(cos>.94&&this.sight(u,z))looked=true;
   }
  }
  for(const id of [...watch.keys()])if(!keep.has(id))watch.delete(id);
  if(threat){if(u.roeOrder==='hold'){u.roeOrder='free';u.paceOrder='walk';u.stanceOrder='auto';}u.quietAt=t+12;}
  else if(t>(u.quietAt||0)&&u.roeOrder!=='hold'){u.roeOrder='hold';u.paceOrder='slow';u.stanceOrder='crouch';}
  if(!threat&&looked&&!u.dashing&&!u.manual&&!u.possessed&&u.roeOrder==='hold'&&!(u.errand&&u.errand.care!=null)){
   u.path=[];u.errand={until:t+3,at:{x:u.x,y:u.y},stay:true,posture:'prone',why:'freeze'};
   u.posture='prone';u.intent='Still: one of them is looking this way';
  }
  /* Breaking contact: he has fired, nothing is on him now, and he believes they come to noise. */
  if(BC.on&&!threat&&u.lastShotAt!=null&&t-u.lastShotAt<BC.after&&u.displacedFor!==u.lastShotAt&&!u.manual&&!u.possessed&&!u.incapacitated&&!(u.errand&&u.errand.care!=null)&&(this.lessonPeek?this.lessonPeek(u,'noise'):.9)>=.5){
   u.displacedFor=u.lastShotAt;
   const p=this.breakContactPoint(u);
   if(p){u.path=[];u.errand={until:t+BC.time,at:p,stay:false,posture:'crouch',why:'displace'};u.paceOrder='run';u.intent='Off the spot he fired from: they will come to it';BC.stats.moves++;}
   else BC.stats.none++;
  }
 }
};
/* Who a dormant or searching one can see: by its type's distance, the light, and how the man is. */
P.infectedPrey=function(u     ,T     ,zs     ){
 if(mindsOn()&&this.mindPrey)return this.mindPrey(u,T,zs);
 const S_     =OB.sight,tod=(S.settings&&S.settings.timeOfDay)||'day';
 let light=S_[tod]??1;
 if(this.ambientLight)light=clamp(this.ambientLight()*1.1,S_.night,1);
 const reach=T.sense*light*(zs.mode==='IDLE'?1:S_.alerted);
 /* The plainest to see of the men it can see: how far into what it can see of him he is, as `zs.q`. */
 let best=null,bq=1;
 for(const v of this.units){
  if(!v.alive||v.zombie||v.team!==0||v.editorRemoved||v.lifted)continue;
  const dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>reach*1.4||Math.abs(dy)>reach*1.4)continue;
  const d=Math.hypot(dx,dy);
  const moving=(v._speed||0)>.3||!!(v.path&&v.path.length);
  const running=moving&&(v.pace==='run'||v.pace==='sprint');
  const k=(S_.posture[v.posture]||1)*(running?S_.moving:moving?1:S_.still)*(this.indoors&&this.indoors(v)&&!(this.indoors(u))?S_.indoors:1);
  const q=d/(reach*k);
  if(q>=bq)continue;
  if(!this.sight(u,v))continue;
  best=v;bq=q;
 }
 zs.q=bq;
 return best;
};

/* ---- what they do ---------------------------------------------------------------------------------------- */

P.thinkUnit=function(u     ){
 const O=this.outbreak;
 if(!O)return base.think.call(this,u);
 if(u.zombie)return this.thinkInfected(u);
 if(u.civilian)return this.thinkCivilian(u);
 if(u.crew&&!u.crewJoined)return this.thinkCrew(u);
 return base.think.call(this,u);
};
P.thinkInfected=function(u     ){
 if(mindsOn()&&this.mindThinkInfected)return this.mindThinkInfected(u);
 if(!u.alive)return;
 const T=this.zombieHealth?this.zombieHealth(u):S.zombieTypes.walker,zs=u.zs||(u.zs={mode:'IDLE',home:{x:u.x,y:u.y},until:0,lastSeen:-99,idleAt:0});
 u.suppression=0;
 if(this.time<(u.staggerUntil||0)){u.path=[];return;}
 const N=OB.notice,now=this.time,since=clamp(now-(zs.lookedAt??now),0,1.5);zs.lookedAt=now;
 const prey=this.infectedPrey(u,T,zs);
 /* Not sure at once. Close by, it is; a shape at the edge of what it can see takes it seconds of looking, and
    while it looks it stands and stares at it — and a man who goes still and low in that time may not be there
    to see when it has done looking. What it half saw it goes to look at. */
 if(prey&&zs.mode!=='HUNT'){
  const need=zs.q<N.sure?0:N.edge*(zs.q-N.sure)/(1-N.sure)*(zs.mode==='ALERT'?N.alerted:1);
  zs.aware=need<=0?1:Math.min(1,(zs.aware||0)+since/need);
  zs.suspect={x:prey.x,y:prey.y};zs.looking=prey.id;
  if(zs.aware<1){u.path=[];u.angle=CinderDMath.atan2(prey.y-u.y,prey.x-u.x);u.intent='Something there';return;}
 }else if(!prey&&zs.aware>0){
  zs.aware=Math.max(0,zs.aware-since*N.forget);zs.looking=null;
  if(zs.mode==='IDLE'&&zs.aware>N.look&&zs.suspect&&dist(u,zs.suspect)>2){this.hordeSteer(u,zs.suspect.x,zs.suspect.y,.2);u.intent='Going to look';return;}
 }
 if(prey){
  if(zs.mode!=='HUNT'){
   zs.mode='HUNT';
   /* Its groan brings the ones near it. */
   this.outbreakGroan(u);
   /* A screamer screams when it finds somebody — not every time it catches sight of him again round a corner. */
   if(T.scream&&this.time>(u.screamAt||0)){u.screamAt=this.time+OB.screamEvery;this.sound('scream',{x:u.x,y:u.y,indoor:this.indoors&&this.indoors(u),voice:'zombie'});}
  }
  zs.lastSeen=this.time;zs.target={x:prey.x,y:prey.y};
  this.outbreakKnown(prey.x,prey.y,.9);
  /* The siege's attack and chase, which is what a hunting one does — and on towards him if the siege's own
     look at the street did not find him (it sees less far than one that has been alerted). */
  base.think.call(this,u);
  if((!u.path||!u.path.length)&&dist(u,prey)>1.6)this.hordeSteer(u,prey.x,prey.y,.3);
  return;
 }
 if(zs.mode==='HUNT'){
  if(this.time-zs.lastSeen<8){
   /* Lost him a moment ago: on to where he was, then the field. */
   const step=this.hordeGradient?this.hordeGradient(u.x,u.y):null;
   if(zs.target&&dist(u,zs.target)>2.5)this.hordeSteer(u,zs.target.x,zs.target.y,.4);
   else if(step)this.hordeSteer(u,step.x,step.y);
   u.intent='Hunting';return;
  }
  zs.mode='ALERT';zs.until=this.time+OB.calm[0]+this.outbreak.r()*(OB.calm[1]-OB.calm[0]);
 }
 if(zs.mode==='ALERT'){
  if(this.time>zs.until){zs.mode='IDLE';zs.home={x:u.x,y:u.y};u.path=[];u.intent='Dormant';return;}
  const fresh=this.outbreak.known.some((k     )=>k.until>this.time);
  const step=fresh&&this.hordeGradient?this.hordeGradient(u.x,u.y):null;
  if(zs.target&&dist(u,zs.target)>3)this.hordeSteer(u,zs.target.x,zs.target.y,.7);
  else if(step)this.hordeSteer(u,step.x,step.y);
  else u.path=[];
  u.intent='Drawn by a noise';
  return;
 }
 /* Dormant: standing about, a step now and then. */
 if(this.time>(zs.idleAt||0)){
  const r=this.outbreak.r;
  zs.idleAt=this.time+4+r()*9;
  if(r()<.4){const a=r()*Math.PI*2,d=1+r()*4;const p={x:clamp(zs.home.x+CinderDMath.cos(a)*d,2,this.map.w-2),y:clamp(zs.home.y+CinderDMath.sin(a)*d,2,this.map.h-2)};
   if(!this.blocked(p.x,p.y,.3))u.path=[p];}
  else u.path=[];
 }
 u.intent='Dormant';
};
/* A hunter's groan: the ones near it, more often than not, come too. */
P.outbreakGroan=function(u     ){
 const C=OB.contagion,r2=C.r*C.r;
 for(const v of this.infectedAll()){
  if(!v.zombie||!v.alive||v===u||!v.zs||v.zs.mode!=='IDLE')continue;
  const dx=v.x-u.x,dy=v.y-u.y;if(dx*dx+dy*dy>r2)continue;
  if(this.outbreak.r()<C.p){v.zs.mode='ALERT';v.zs.target={x:u.x,y:u.y};v.zs.until=this.time+OB.calm[0];this.outbreak.woke++;}
 }
};
/* ---- the people (People 5.5) -----------------------------------------------------------------------------

   A person is not a soldier without a rifle. He carries nothing, so when he has to he goes faster than any loaded
   man; he has had no training, so he does what frightened people do. He keeps close behind whoever looks as if they
   know what they are doing. A gun going off near him puts him down on his heels with his hands over his head for a
   moment — less each time, as people get used to anything. One of the infected coming at him and he runs, as fast
   as he is able and for as long as his breath lasts: to the men with rifles if they are not the way it is coming
   from, and straight away from it if they are.

   Each of them is somebody (addCivilian): how fit, and how steady. Fear rises with what they see and hear and falls
   with time and with soldiers beside them; it sets the pace, and past the edge of a person's nerve, with one of them
   near, it is panic. A section with people in tow is an escort (stepPeople): it goes at a pace they can keep, and
   when they fall behind it waits for them.

   The figures are ordinary human ones: a walk of a metre and a quarter to a metre and a half a second, a jog of two
   and a half to three, a run of up to five for the fit — for ten seconds or so, before the breath gives out. They
   used to walk at the pace of a loaded soldier slowed by a fifth, and whatever their own logic asked for, the
   soldiers' pace logic set them back to a walk, or to a cautious one indoors: people running from the infected at
   0.8 m/s, and falling fifty metres behind the section taking them out. */
const PEOPLE={
 walk:[1.15,.35],                 // walking, m/s: base + fit × this
 hurry:1.3,                       // a brisk walk, times his walk
 jog:[1.9,1.1],                   // jogging, m/s
 run:[2.6,2.3],                   // running flat out, m/s — for anybody fitter than `slow`
 slow:.55,
 wind:{run:.1,jog:.028,back:.06}, // breath spent a second running, jogging; got back a second walking or standing
 see:{day:28,dusk:18,night:10},   // metres a person makes out one of the infected, with a line to it (less indoors)
 feel:4,                          // ...and this close, line or not
 startle:{gun:14,suppressed:5,blast:45,scream:22},   // metres from a sound inside which it makes him flinch
 cower:[.4,2],                    // seconds down after a startle: steady to shaky
 fear:{close:.35,seen:.45,gun:.22,blast:.4,decay:.08,company:.1},
 panic:.7,                        // fear (moved ± by nerve) past which a person runs from one he can see near him
 calm:6,                          // seconds a panic lasts after the last thing that fed it
 follow:{gap:2.2,row:1.2,side:.7,stop:1.2,hurry:3.5,jog:8,repath:.8},
 escort:{slow:3,wait:9,go:1,patience:20}   // metres behind his place in the file: slow down, stop and wait, go on
};
S.peopleModel=PEOPLE;
S.peopleSpeed=(c     ,mode     )=>peopleSpeed(c,mode);
function peopleSpeed(c     ,mode     ){
 if(mode==='stand')return 0;
 const walk=PEOPLE.walk[0]+PEOPLE.walk[1]*c.fit,hurry=walk*PEOPLE.hurry;
 if(mode==='walk')return walk;
 if(mode==='hurry'||c.wind<=.05)return hurry;
 const jog=PEOPLE.jog[0]+PEOPLE.jog[1]*c.fit;
 if(mode==='jog'||c.wind<=.2||c.fit<PEOPLE.slow)return jog;
 return PEOPLE.run[0]+PEOPLE.run[1]*c.fit;
}
/* Somewhere to get into: the nearest room of a standing building close by that is not the way the thing he ran from
   is, with none of them in it. A person who has run from them does not go on running round the town until his
   breath gives out; he gets inside, and gets down. */
P.peopleHideout=function(u     ,from     ){
 let best=null,bs=Infinity;
 for(const b of this.buildings||[]){
  if(b.ruined||Math.abs(b.x-u.x)>40||Math.abs(b.y-u.y)>40)continue;
  const plan=this.planOf?this.planOf(b):null;
  for(const r of plan&&plan.rooms||[]){
   if(r.kind==='corridor')continue;
   const dr=Math.hypot(r.cx-u.x,r.cy-u.y);if(dr>32)continue;
   const away=from?Math.hypot(r.cx-from.x,r.cy-from.y)-Math.hypot(u.x-from.x,u.y-from.y):0;
   if(away<-2)continue;
   let taken=false;
   /* Living 1: a room he has seen one of them in lately, not one he cannot know is taken. */
   if(mindsOn()){const seen=u.civ&&u.civ.seenZ;if(seen)for(const s of seen)if(this.time-s.t<30&&Math.abs(s.x-r.cx)<5&&Math.abs(s.y-r.cy)<5){taken=true;break;}}
   else for(const z of this.infectedAll())if(z.zombie&&z.alive&&Math.abs(z.x-r.cx)<5&&Math.abs(z.y-r.cy)<5){taken=true;break;}
   if(taken)continue;
   const s=dr-away*.5;
   if(s<bs){bs=s;best=r;}
  }
 }
 if(!best)return null;
 return this.floorIn?this.floorIn(best,{x:best.cx,y:best.cy}):{x:best.cx,y:best.cy};
};
/* Somewhere to run to, away along (ax, ay): the first of a fan of places that is not inside a wall. */
P.peopleAway=function(u     ,ax     ,ay     ,r     ){
 const a=CinderDMath.atan2(ay,ax);
 for(const off of [0,.5,-.5,1,-1,1.6,-1.6]){
  const p={x:clamp(u.x+CinderDMath.cos(a+off)*r,2,this.map.w-2),y:clamp(u.y+CinderDMath.sin(a+off)*r,2,this.map.h-2)};
  if(!this.blocked(Math.round(p.x),Math.round(p.y),.35))return p;
 }
 return{x:clamp(u.x+ax*3,2,this.map.w-2),y:clamp(u.y+ay*3,2,this.map.h-2)};
};
P.thinkCivilian=function(u     ){
 if(!u.alive||u.lifted)return;
 const c=u.civ,O=this.outbreak,F     =PEOPLE,now=this.time;
 if(c.fit==null){c.fit=.75;c.nerve=.5;c.fear=c.fear??.25;c.wind=1;}
 const dt=clamp(now-(c.thoughtAt??now),0,1.5);c.thoughtAt=now;
 /* His breath and his nerve are his own (below), not a loaded soldier's fatigue or a soldier's pinning. */
 u.fatigue=0;u.suppression=0;
 const minds=mindsOn();
 const me=minds?this.soldiersNow():soldiers(this);
 const near=(list     ,r     )=>{let b=null,bd=r;for(const v of list){const d=dist(u,v);if(d<bd){bd=d;b=v;}}return b;};
 /* Found: somebody of ours is with them — hiding still, or already running from the ones that got in first. */
 if(!c.met){
  const s=near(me,7);
  if(s){c.met=true;c.leader=s.id;if(c.state==='HIDING')c.state='FOLLOW';c.fear=Math.max(0,c.fear-.2);
   if(!O.found){O.found=true;this.log('OUTBREAK','The people in '+(O.target&&O.target.label?O.target.label.toLowerCase():'the houses')+' have been found.');}}
 }
 /* What he sees: the nearest of the infected he has a line to, as far as the light lets him see — or one so close
    he knows it is there without one. The nearest few are looked at, nearest first. */
 const tod=(S.settings&&S.settings.timeOfDay)||'day',seeR=(F.see[tod]??F.see.day)*(this.indoors&&this.indoors(u)?.6:1);
 const cand       =[];
 const consider=(z     )=>{
  if(!z.zombie||!z.alive||z.editorRemoved)return;
  const dx=z.x-u.x,dy=z.y-u.y;if(Math.abs(dx)>seeR||Math.abs(dy)>seeR)return;
  const d=Math.hypot(dx,dy);if(d<seeR)cand.push([d,z]);
 };
 /* Living 1: from the men index's squares near him (the same ones, in the same order, as asking every unit). */
 if(minds&&this.menNear){const idx=this.menNear(u.x,u.y,seeR,this._civNear||(this._civNear=[]));for(let i=0;i<idx.length;i++)consider(this.unitById(idx[i]));}
 else for(const z of this.units)consider(z);
 /* Stage 2: the infected are rows of the store, not in the men index. */
 if(this.Z)this.forInfectedNear(u.x,u.y,seeR,consider);
 cand.sort((a,b)=>a[0]-b[0]);
 let threat=null,td=Infinity;
 for(let i=0;i<cand.length&&i<5;i++){const [d,z]       =cand[i];if(d<=F.feel||this.sight(u,z)){threat=z;td=d;break;}}
 /* What he has seen of them (Living 1): where, and when, and how fast the one he is watching is coming at him. */
 let closing=0;
 if(minds&&threat){
  const s=c.seenZ||(c.seenZ=[]);s.push({x:threat.x,y:threat.y,t:now});if(s.length>6)s.shift();
  const w=c.watch;
  if(w&&w.id===threat.id&&now>w.t)closing=(w.d-td)/(now-w.t);
  c.watch={id:threat.id,d:td,t:now};
 }else if(minds)c.watch=null;
 /* What he has heard since he last thought: a gun close by, a blast, a scream. */
 let startle=0,big=false;
 for(const n of O.noise){
  if(n.at<now-dt-.05)continue;
  const blast=n.kind==='blast'||n.kind==='rocket'||n.kind==='cannon';
  const R=blast?F.startle.blast:n.kind==='scream'?F.startle.scream:n.r<=OB.hearing.suppressed?F.startle.suppressed:F.startle.gun;
  const d=Math.hypot(n.x-u.x,n.y-u.y);
  if(d<R){startle=Math.max(startle,1-d/R);big=big||blast;}
 }
 /* Fear: what is near feeds it; time, and soldiers beside him, take it away — the steadier he is, the faster. */
 const nerve=c.nerve;
 let f=c.fear||0;
 if(threat)f+=(td<6?F.fear.close:0)+F.fear.seen*clamp(1-td/seeR,0,1)*dt;
 if(startle)f+=(big?F.fear.blast:F.fear.gun)*startle*(1-.5*(c.used||0));
 let company=0;for(const s of me)if(Math.abs(s.x-u.x)<6&&Math.abs(s.y-u.y)<6&&++company>=3)break;
 f-=dt*(F.fear.decay+F.fear.company*company)*(.6+.8*nerve);
 c.fear=f=clamp(f,0,1);
 /* Panic: one of them on top of him, or coming for him, whatever his nerve — or, out in the open, one close by and
    his fear past the edge of his nerve. Hidden, a person who sees one go by keeps still and quiet: that is what has
    kept him alive this long. */
 const edge=F.panic+.25*(nerve-.5);
 /* Living 1: he cannot read what it is after; he sees it coming at him (closing faster than a stroll). */
 const hunted=minds?closing>.8:!!(threat&&threat.zs&&threat.zs.mode==='HUNT'&&threat.zs.target&&Math.hypot(threat.zs.target.x-u.x,threat.zs.target.y-u.y)<3);
 const hidden=!c.met&&c.state==='HIDING';
 /* Living 1: in the evacuation, where the people are being taken is what a soldier told him — one who met him, or one
    who came within call of him on the way through — not something everybody knows. */
 if(minds&&!c.told&&(c.met||O.mission==='evacuate'&&near(me,15)))c.told=true;
 if(threat&&(td<=F.feel||hunted&&td<12||!hidden&&f>=edge&&td<14)){
  c.panicUntil=now+F.calm*(1.2-.5*nerve);c.from={x:threat.x,y:threat.y};
  /* In the evacuation everybody knows where the people are being taken: one who has broken cover goes there. */
  if(!c.met&&O.mission==='evacuate'&&(!minds||c.told))c.state='OUT';
 }
 const panic=now<(c.panicUntil||0);
 /* A startle: down on his heels with his hands over his head, longer the shakier he is, and less each time. Not
    with one of them on top of him: then he runs. */
 /* The flinch is at the first shot after quiet, or a blast — not at every round of a fight going on beside him, which
    keeps him frightened and hunched but moving. With soldiers round him it is shorter: the man beside him firing is
    the reason he is safe. */
 if(startle>.15&&!(threat&&td<6)){
  if(now-(c.bangAt??-99)>2.5||big){
   const k=(F.cower[0]+(F.cower[1]-F.cower[0])*(1-nerve))*clamp(startle*1.4,.35,1)*(1-.75*(c.used||0))*(1-.15*company)*(.7+.6*this.random());
   c.cowerUntil=Math.max(c.cowerUntil||0,now+k);c.used=Math.min(1,(c.used||0)+.22);
  }
  c.bangAt=now;
 }else c.used=Math.max(0,(c.used||0)-dt*.03);
 const cower=now<(c.cowerUntil||0)&&!(threat&&td<6);
 const heli=O.helicopters.find((h     )=>(h.state==='DOWN'||h.state==='LANDING')&&!h.soldiersOnly);
 let lead=this.unitById(c.leader);
 if(c.met&&(!live(lead)||lead.incapacitated)){lead=near(me,60);c.leader=lead?lead.id:null;}
 /* With an escort he stays with it until the aircraft is close enough to run for; on his own he goes for it. */
 const escorted=c.met&&lead&&dist(u,lead)<30;
 let mode='stand',to=null,face=null,why,own=false,plan     =null;
 /* Running: while one of them is close, or while he still has the breath to put distance between them. */
 const flee=panic&&(c.met||threat&&td<10||c.wind>.3&&!c.hide);
 /* Living 1: his own plan (the town's people: D's civilianPlan), asked only when no reflex has him. */
 const planned=()=>{
  if(typeof this.civilianPlan!=='function')return false;
  plan=this.civilianPlan(u,{threat,td,fear:f,panic,cower,met:!!c.met,lead});
  if(plan===true){own=true;mode=c.planMode||'walk';why=c.planWhy||u.intent||'Going his own way';return true;}
  if(plan&&typeof plan==='object'){to=plan.to||null;mode=plan.mode||(to?'walk':'stand');why=plan.why||'Going his own way';face=plan.face||null;return true;}
  return false;
 };
 if(!panic&&c.ran&&!c.met&&c.state!=='OUT'){c.ran=false;c.hide=this.peopleHideout(u,c.from)||null;}
 if(flee){
  /* To the soldiers, unless they are the way it is coming from; then straight away from it. */
  const ax=u.x-c.from.x,ay=u.y-c.from.y,l=Math.hypot(ax,ay)||1;
  let s=null,sd=36;
  for(const v of me){const d=dist(u,v);if(d>=sd)continue;const bx=v.x-u.x,by=v.y-u.y,bl=Math.hypot(bx,by)||1;if(-(bx*ax+by*ay)/(bl*l)>.35)continue;s=v;sd=d;}
  to=s?{x:s.x+ax/l*1.6,y:s.y+ay/l*1.6}:this.peopleAway(u,ax/l,ay/l,12);
  mode='run';why=s?'Running to the soldiers':'Running from them';c.ran=true;
 }else if(panic&&!c.met&&c.state!=='OUT'){
  /* Out of breath, or with a little room: inside, and down. */
  if(!c.hide||now>(c.hideAt||0)){c.hide=this.peopleHideout(u,c.from)||{x:u.x,y:u.y};c.hideAt=now+8;}
  to=c.hide;mode=dist(u,c.hide)<1.2?'stand':'jog';why='Getting inside';c.ran=true;
 }else if(cower){
  why='Down, hands over his head';
 }else if(planned()){
  /* (set by his plan above) */
 }else if(!c.met&&c.state==='HIDING'&&c.hide&&dist(u,c.hide)>1.2){
  to=c.hide;mode=f>.5?'jog':'hurry';why='Getting inside';
 }else if(!c.met&&c.state==='HIDING'){
  c.hide=null;why='Hiding';
 }else if(c.met&&heli&&dist(u,heli.lz)<220&&(!escorted||dist(u,heli.lz)<35)){
  to=heli.lz;mode=dist(u,heli.lz)<40&&f>.4?'jog':'hurry';why='To the aircraft';
 }else if(O.square&&dist(u,O.square)<O.square.r){
  why='Waiting for the next lift';
 }else if(O.square&&(O.mission==='evacuate'&&(c.met||c.state==='OUT')||lead&&dist(lead,O.square)<O.square.r+20)){
  /* A place of his own in the square, chosen once: not everybody walking to the same middle and jostling there. */
  if(!c.spot){const r=O.square.r*.8,a=this.random()*Math.PI*2,k=Math.sqrt(this.random())*r;c.spot={x:O.square.x+CinderDMath.cos(a)*k,y:O.square.y+CinderDMath.sin(a)*k};}
  to=c.spot;mode=f>.45?'jog':'hurry';why='Making for the square';
 }else if(c.met&&lead){
  /* With the escort: a place of his own behind its last man (stepPeople), at the pace that keeps him in it. */
  const E=O.escorts&&O.escorts[lead.squad];
  const spot=E&&E.slots.get(u.id)||{x:lead.x,y:lead.y};
  const d=dist(u,spot);
  to=spot;mode=d<F.follow.stop?'stand':d<F.follow.hurry?'walk':d<F.follow.jog?'hurry':'jog';
  if(mode==='jog'&&f>edge&&d>16)mode='run';
  if(E)face={x:u.x+E.hx,y:u.y+E.hy};
  why='With '+(this.ensurePerson?.(lead)?.name||'the soldiers');
 }else if(!c.met){
  /* Not found yet, and nothing after him now: in hiding again, wherever he is. */
  if(c.state!=='OUT')c.state='HIDING';why='Hiding';
 }else why='Lost: hiding where he is';
 /* His breath: spent running and jogging, got back walking or standing still. */
 c.wind=clamp(c.wind-dt*(mode==='run'?F.wind.run:mode==='jog'?F.wind.jog:-F.wind.back),0,1);
 c.speed=peopleSpeed(c,mode);
 /* Drawn at the gait that goes with the speed: a walk, a jog, a run (gl-world.js). */
 c.pace=c.speed>3.4?'sprint':c.speed>2.1?'run':'walk';u.pace=c.pace;
 /* Down when he cowers, when he is hiding, and when he is standing still and badly frightened; up to move. */
 u.posture=cower||!((to||own&&u.path.length)&&c.speed>0)&&(!c.met&&c.state==='HIDING'||f>.6)?'crouch':'stand';
 /* Living 1 (FIRST NIGHT's opening, town-lod.js): his plan may say how he is, calm at home — sat in the living room,
    lying in bed, stood at the sink (drawn by places-fx.js from u.routine.pose). No other plan says it; and a think his
    plan did not have (a flinch, a run from one of them) has him up and about. */
 if(plan&&typeof plan==='object'){if(plan.posture)u.posture=plan.posture;if(plan.pose&&u.routine)u.routine.pose=plan.pose;}
 else if(u.routine&&u.routine.pose!=='walk')u.routine.pose='walk';
 /* His own plan has laid his way already (u.path): it is not undone here. */
 if(own){u.intent=why;return;}
 if(to&&c.speed>0){
  if(!c.goal||Math.hypot(c.goal.x-to.x,c.goal.y-to.y)>1.2||!u.path.length||now>(c.pathAt||0)){
   c.goal={x:to.x,y:to.y};c.pathAt=now+(panic?.6:F.follow.repath*2);
   const p=this.standable?this.standable(to,.3):to;
   /* Close and in the open, straight there; anywhere else by the route-finder. */
   u.path=dist(u,p)<3&&!(this.ray&&this.ray({x:u.x,y:u.y,z:1},{x:p.x,y:p.y,z:1}))?[p]:this.pathTo(u,p);
  }
 }else{u.path=[];c.goal=null;}
 if(face&&!u.path.length)u.angle=CinderDMath.atan2(face.y-u.y,face.x-u.x);
 u.intent=why;
};
/* The escorts: for each section with people in tow, which way it is going, its last man, a place for each of them
   behind him — two abreast, a pace apart — and whether it must slow down, or stop and wait, for them to keep up.
   In the evacuation the people make for the square on their own once found, and nobody waits. */
P.stepPeople=function(){
 const O=this.outbreak;
 if(!O||!O.civilians.length||O.mission==='evacuate')return;
 if(this.time<(O.peopleAt||0))return;O.peopleAt=this.time+.2;
 const groups=new Map();
 for(const id of O.civilians){
  const u=this.unitById(id);
  if(!live(u)||u.incapacitated||!u.civ||!u.civ.met)continue;
  const lead=this.unitById(u.civ.leader);
  if(!live(lead)||lead.incapacitated)continue;
  (groups.get(lead.squad)||groups.set(lead.squad,[]).get(lead.squad)).push(u);
 }
 const E=O.escorts||(O.escorts={}),F=PEOPLE.follow,X=PEOPLE.escort;
 for(const k of Object.keys(E))if(!groups.has(k))delete E[k];
 for(const [sq,people] of groups){
  const men       =[];for(const v of this.units)if(v.squad===sq&&live(v)&&!v.civilian&&!v.zombie&&!v.incapacitated)men.push(v);
  if(!men.length)continue;
  let cx=0,cy=0;for(const v of men){cx+=v.x;cy+=v.y;}cx/=men.length;cy/=men.length;
  const e=E[sq]||(E[sq]={wait:false,slow:false,hx:1,hy:0,cx,cy,slots:new Map(),lag:0,since:0,patient:0});
  /* Which way it is going: the way the middle of it has been moving, steadied, and kept while it stands — not the
     way each man's next few metres point, which in a fight is every way at once. */
  const mx=cx-e.cx,my=cy-e.cy,ml=Math.hypot(mx,my);
  if(ml>.25){const hx=e.hx*.75+mx/ml*.25,hy=e.hy*.75+my/ml*.25,hl=Math.hypot(hx,hy)||1;e.hx=hx/hl;e.hy=hy/hl;}
  e.cx=cx;e.cy=cy;
  /* Its tail: as far back along that way as its last man. */
  let rk=0;for(const v of men){const k=(v.x-cx)*e.hx+(v.y-cy)*e.hy;if(k<rk)rk=k;}
  const tail={x:cx+e.hx*rk,y:cy+e.hy*rk};
  people.sort((a     ,b     )=>a.id-b.id);
  let lag=0;
  people.forEach((p     ,i     )=>{
   const back=F.gap+F.row*Math.floor(i/2),side=i===people.length-1&&i%2===0?0:i%2?F.side:-F.side;
   let s={x:clamp(tail.x-e.hx*back-e.hy*side,1.5,this.map.w-1.5),y:clamp(tail.y-e.hy*back+e.hx*side,1.5,this.map.h-1.5)};
   if(this.blocked(Math.round(s.x),Math.round(s.y),.3))s=this.standable?this.standable(s,.3):{x:tail.x,y:tail.y};
   e.slots.set(p.id,s);
   /* How far behind he is: from the nearest of the men he is with. */
   let near=Infinity;for(const v of men){const d=dist(p,v);if(d<near)near=d;}
   lag=Math.max(lag,near);
  });
  for(const id of [...e.slots.keys()])if(!people.some((p     )=>p.id===id))e.slots.delete(id);
  /* Measured against how long the file of them is: the last pair of ten is seven metres back, and in its place. */
  const room=F.gap+F.row*Math.ceil(people.length/2);
  e.lag=lag;e.slow=lag>room+X.slow;
  /* Stopped for them — but not for ever for somebody who cannot get through: after a while it goes on, and does
     not stop again for a while. */
  if(!e.wait&&lag>room+X.wait&&this.time>=e.patient){e.wait=true;e.since=this.time;}
  else if(e.wait&&(lag<room+X.go||this.time-e.since>X.patience)){if(lag>=room+X.go)e.patient=this.time+X.patience;e.wait=false;}
 }
};
/* The crew by the wreck: holding out where they are, firing at what comes, until somebody of ours reaches them —
   then they are part of his section, and go where it goes. */
P.thinkCrew=function(u     ){
 if(!u.alive)return;
 const me=soldiers(this).filter((v     )=>!v.crew);
 const s=me.find((v     )=>dist(v,u)<8);
 if(s){u.crewJoined=true;u.squad=s.squad;this.resetCommandNet?.();
  if(!this.outbreak.crewFound){this.outbreak.crewFound=true;this.log('OUTBREAK','The crew are found. Now home with them.');}
  return base.think.call(this,u);}
 this.perceive?.(u);
 u.path=[];u.posture=u.injury&&u.injury.mobility!=='walk'?'prone':'crouch';u.intent='Holding out by the wreck';
 /* Reckoning 6.7.2: aircrew are taught to survive until they are reached — fire only at what is on them, and say on the
    survival radio what is happening (reckon.js). */
 if(this.reckonCrew)this.reckonCrew(u);
};
/* The people do not fight; the crew fire their pistols. A townsman with his own gun in his hands does, when
   civ-arms.js (S.civArmsModel) is on: until then the guns group-plan.js put in their hands never fired. */
P.shoot=function(u     ,target     ){
 if(u&&u.civilian&&!(u.cvArms&&S.civArmsModel&&S.civArmsModel.on===true))return;
 return base.shoot.call(this,u,target);
};
P.movementFactor=function(u     ){
 const b=base.move.call(this,u);
 if(!u)return b;
 if(u.civilian){
  /* His own speed (thinkCivilian) over the ground as it is: what the ground, the slope, the water and his wounds do
     to a man are in `b`, and a loaded soldier's weapon and pace are taken back out of it. Only the weapon's .move
     is read (weapons.js, Engine 6.0). */
  const c=u.civ;if(!c)return b;
  const strip=Math.max(.05,(this.weaponSpec?this.weaponSpec(u,'move').move:1)*((S.paces&&S.paces[u.pace]&&S.paces[u.pace].factor)||1));
  return b/strip*(c.speed||0)/1.7;
 }
 /* A section waiting for the people it is taking out stands (stepPeople) — all but a man fetching somebody. */
 const O=this.outbreak,e=O&&O.escorts&&u.team===0&&!u.zombie?O.escorts[u.squad]:null;
 if(e&&e.wait&&!u.errand&&u.dragging==null)return 0;
 return b;
};
/* The people's pace is theirs (thinkCivilian), not the soldiers' pace logic's — which set every one of them back to
   a walk, or a cautious one indoors, whatever was coming at them. A section with people falling behind it slows to
   a cautious walk, and says why it has stopped when it waits for them. */
const choosePace=P.choosePace;
if(choosePace)P.choosePace=function(u     ){
 if(u&&u.civilian&&this.outbreak){u.pace=u.civ&&u.civ.pace||'walk';return;}
 choosePace.call(this,u);
 const O=this.outbreak,e=O&&O.escorts&&u&&u.team===0&&!u.zombie?O.escorts[u.squad]:null;
 if(!e||u.errand)return;
 if(e.wait)u.intent='Waiting for the people to catch up';
 else if(e.slow&&(u.pace==='walk'||u.pace==='run'))u.pace='slow';
};
/* Casualty care is for our men; nobody is sent to carry a civilian, but a man treats one he is next to. */
P.findCasualty=function(u     ){
 const O=this.outbreak;
 let v;
 /* Nobody crosses open ground in sight of the enemy for a man who is not bleeding out (medical.js): that rule is
    about being shot, and the infected do not shoot. With only them in view, a man goes as if nobody were. */
 if(O&&u&&u.team===0&&u.seen&&u.seen.length&&u.seen.every((id     )=>{const e=this.entity(id);return!!(e&&e.zombie);})){
  const seen=u.seen;u.seen=[];
  try{v=base.find.call(this,u);}finally{u.seen=seen;}
 }else v=base.find.call(this,u);
 if(v&&v.civilian&&dist(u,v)>3&&!(v.civ&&v.civ.met))return null;
 if(v||!O||!u||u.team!==0||u.incapacitated||u.dragging!=null||u.civilian||this.makingLane?.(u))return v;
 /* Nobody they came for is left lying — the crew, the people they found, a man of their own — further than a man
    would ordinarily go for a casualty, as long as nobody else is going. */
 const taken=new Set();
 for(const x of this.units){if(x===u||!x.alive||x.team!==0)continue;if(x.treating!=null)taken.add(x.treating);if(x.fetching!=null)taken.add(x.fetching);if(x.errand&&x.errand.care!=null)taken.add(x.errand.care);}
 let best=null,bd=OB.fetch;
 for(const w of this.units){
  if(w.team!==0||w.zombie||w.dead||!w.incapacitated||w.lifted||w.editorRemoved||w.draggedBy!=null||w.carriedBy!=null||taken.has(w.id))continue;
  if(w.civilian&&!(w.civ&&w.civ.met)||w.crew&&!w.crewJoined)continue;
  if(Math.abs(w.x-u.x)>bd||Math.abs(w.y-u.y)>bd)continue;
  const d=dist(u,w);if(d<bd){best=w;bd=d;}
 }
 return best;
};

/* ---- the dead rise ---------------------------------------------------------------------------------------- */

P.addWound=function(u     ,region     ,severity     ,cause     ,energy     ,owner     ){
 /* The bitten mark stays with infection.js's rising too: only the 30-second rule below reads it for rising, and the
    police (police-ai.js, mission-firstnight.js) read it as "one of them has just been at him". */
 if(this.outbreak&&u&&!u.zombie&&owner!=null){const o=this.entity(owner);if(o&&o.zombie)u.bittenAt=this.time;}
 return base.wound.call(this,u,region,severity,cause,energy,owner);
};
P.incapacitate=function(u     ,dead     ,reason     ){
 base.incap.call(this,u,dead,reason);
 if(this.outbreak&&dead&&u&&!u.zombie&&u.bittenAt!=null&&this.time-u.bittenAt<30&&!u.riseAt&&!this.infectionOwns('rise')){
  u.riseAt=this.time+OB.rise[0]+this.outbreak.r()*(OB.rise[1]-OB.rise[0]);
 }
};

/* ---- the aircraft ------------------------------------------------------------------------------------------- */

/* One rotor (the rotor road, piece 2): the aircraft is an aircraft of parts, sent (rotorSend), flown in and down by its
   pilot (rotor-pilot.ts); this file keeps its rules (who goes first, how long it waits, when the pilot goes, another for
   the rest) in a record that reads the aircraft each step. Its people board it at its own doors, and those aboard when
   it leaves the map are out. (One fleet 7.194) Always: the aircraft of 7.107 that S.oneRotorModel off gave back (a point
   that slid in, sank, took whoever stood in its disc straight off the ground and slid out) is gone. */

P.callHelicopter=function(why     ,opts     ){
 const O=this.outbreak;opts=opts||{};
 const from={x:O.lz.x<this.map.w/2?-140:this.map.w+140,y:O.lz.y+(O.r()-.5)*120};
 /* (the battle's aircraft are rotors.ts's: without it, none comes) */
 const R=this.rotorSend?this.rotorSend(0,{x:O.lz.x,y:O.lz.y},{within:40,task:'rescue',callsign:'EVAC '+(O.heliSerial+1),delay:opts.delay||0,
  from:{x:from.x<0?from.x-860:from.x+860,y:from.y}}):null;
 if(!R)return null;
 const h={id:'heli'+(++O.heliSerial),rotor:R.id,state:'INBOUND',x:R.x,y:R.y,z:R.h,from,lz:{x:R.lz.x,y:R.lz.y},angle:R.angle,wait:opts.wait||OB.heli.wait,
  capacity:Math.min(opts.capacity||OB.heli.capacity,R.type.seats),aboard:0,civiliansFirst:!!opts.civiliansFirst,soldiersOnly:!!opts.soldiersOnly,
  hotSince:null,downAt:null,arriveAt:this.time+(opts.delay||0),opts};
 O.helicopters.push(h);
 if(why)this.log('OUTBREAK',why);
 return h;
};
P.stepHelicopters=function(dt     ){
 for(const h of this.outbreak.helicopters)if(h.state!=='GONE')this.outbreakRotorStep(h,dt);
};
/* (One rotor) The outbreak's aircraft as an aircraft of parts: the record is the mission's view of it, its place and state
   read from the aircraft each step. Inbound and landing it is flown (rotors.ts, rotor-pilot.ts), heard by the town as it
   comes, its door gunner on the infected below as it settles; down, everybody of ours near it who is going out is sent to
   the nearer of its doors and gets in there, a carried man first and then whoever brought him, the people first if it says
   so; it lifts on the same rules as before (full, waited its time, or the pilot's own reading), and another is called for
   the rest; off the map, those aboard are out. Down itself (rotors.ts), it is gone, and whoever was in it is on the ground. */
P.outbreakRotorStep=function(h     ,dt     ){
 const O=this.outbreak,H=OB.heli,R=this.rotorById(h.rotor);
 if(!R||R.state==='GONE'){
  if(R)for(const id of R.men.slice()){const u=this.unitById(id);if(u&&!u.lifted)this.liftOff(u);}
  h.state='GONE';return;
 }
 if(R.state==='DOWN'||R.state==='FALLING'){
  if(!h.lostSaid){h.lostSaid=true;this.log('OUTBREAK','The aircraft is down'+(R.men.length?', with '+R.men.length+' aboard':'')+'.');}
  if(R.state==='DOWN')h.state='GONE';
  return;
 }
 h.x=R.x;h.y=R.y;h.z=R.h;h.angle=R.angle;
 if(h.state==='LIFT')return;
 const lvl=S.soundLevelModel?S.soundLevelModel.levels.rotor:128;
 if(R.state==='WAITING'||R.state==='ENROUTE'||R.state==='APPROACH'){
  const d=Math.hypot(R.lz.x-R.x,R.lz.y-R.y);
  h.state=R.state==='APPROACH'&&d<60&&R.h<12?'LANDING':'INBOUND';
  if(R.state!=='WAITING'&&Math.floor(this.time/3)!==Math.floor((this.time-dt)/3))this.outbreakSound('heli',h.x,h.y,OB.hearing.heli*.5,lvl);
  if(h.state==='LANDING'&&R.h<H.gun.low)this.heliGunner(h);
  return;
 }
 if(R.state!=='LANDED'&&R.state!=='BOARDING')return;
 if(h.state!=='DOWN'){
  h.state='DOWN';h.downAt=this.time;R.state='BOARDING';
  this.outbreakSound('heli',R.x,R.y,OB.hearing.heli,lvl);this.log('OUTBREAK','The aircraft is down at the landing site.');
 }
 /* its doors, where a man steps up into it */
 const doors=R.type.doors.map((D     )=>this.rotorToWorld(R,[D.out[0],D.out[1],0]));
 const doorOf=(u     )=>doors.reduce((b     ,p     )=>!b||dist(u,p)<dist(u,b)?p:b,null);
 /* (Every man aboard: in at its door in his own time, a carried man first) */
 const atDoor=!!this.rotorBoardAtDoor;
 const want=this.units.filter((u     )=>u.team===0&&!u.zombie&&!u.lifted&&!u.editorRemoved&&!u.aboardHost&&dist(u,R)<30&&(!u.dead||u.draggedBy!=null||u.carriedBy!=null));
 want.sort((a     ,b     )=>(h.civiliansFirst?(b.civilian?1:0)-(a.civilian?1:0):0)||dist(a,R)-dist(b,R));
 const coming=this.units.some((u     )=>u.team===0&&!u.zombie&&!u.lifted&&!u.editorRemoved&&!u.dead&&!u.aboardHost&&
  (u.civilian&&u.civ&&u.civ.met||u.crew&&u.crewJoined)&&dist(u,R)<H.escort&&dist(u,R)>=30);
 const lastCall=this.time-h.downAt>h.wait-H.lastCall||(PILOT.on?!!h.lastCall:h.hotSince!=null&&this.time-h.hotSince>H.hotFor-2);
 for(const u of want){
  if(h.aboard>=h.capacity||!R.seats.some((q     )=>q==null))break;
  if(h.soldiersOnly&&u.civilian)continue;
  if(coming&&!lastCall&&!u.civilian&&!u.crew&&!u.incapacitated&&!u.dead)continue;
  if(u.dead||u.incapacitated)continue;   /* brought to the door by whoever has him (below) */
  if(atDoor){
   const c=u.dragging!=null?this.unitById(u.dragging):u.carrying!=null?this.unitById(u.carrying):null;
   if(c&&!c.aboardHost){const r=this.rotorBoardAtDoor(R,c,{go:false});if(r==='aboard')h.aboard++;if(r!=='going')continue;}
   const was=u.aboardHost===R;if(this.rotorBoardAtDoor(R,u,{pace:'run'})==='aboard'&&!was)h.aboard++;
   continue;
  }
  const door=doorOf(u);
  if(dist(u,door)>2.6){
   if(this.time>=(u.toDoorAt||0)){u.toDoorAt=this.time+1.5;u.goal=this.standable?this.standable(door):door;u.path=this.pathTo?this.pathTo(u,u.goal):[];u.paceOrder='run';u.intent='To the aircraft: in at the door';}
   continue;
  }
  /* a man he is carrying or dragging goes in first */
  const c=u.dragging!=null?this.unitById(u.dragging):u.carrying!=null?this.unitById(u.carrying):null;
  if(c&&!c.aboardHost&&R.seats.some((q     )=>q==null)){this.dropCasualty?.(u,null);if(this.rotorBoard(R,c))h.aboard++;}
  if(R.seats.some((q     )=>q==null)&&this.rotorBoard(R,u))h.aboard++;
 }
 this.heliGunner(h);
 const zombies=zNear(this,R.x,R.y,H.hot).some((z     )=>z.zombie&&z.alive&&dist(z,R)<H.hot);
 if(zombies){h.hotSince??=this.time;}else h.hotSince=null;
 let hot=h.hotSince!=null&&this.time-h.hotSince>H.hotFor,hotWhy=' — the infected are at the doors';
 if(PILOT.on){const p=this.pilotReads(h);hot=p.go;hotWhy=p.why||hotWhy;h.lastCall=p.soon;}
 if(!(h.aboard>=h.capacity||this.time-h.downAt>h.wait||hot))return;
 h.state='LIFT';
 this.rotorLift(R,[{x:R.x+(h.from.x<R.x?-160:160),y:R.y},{x:h.from.x<R.x?-900:this.map.w+900,y:h.from.y}],'out',{task:'out'});
 this.log('OUTBREAK','The aircraft lifts'+(hot?hotWhy:'')+' with '+h.aboard+' aboard.');
 if(PILOT.on)PILOT.stats[hot?'hot':'lifts']++;
 const waiting=soldiers(this).length+this.units.filter((u     )=>u.team===0&&!u.zombie&&!u.dead&&!u.lifted&&!u.editorRemoved&&!u.aboardHost&&
  (u.civilian&&u.civ&&u.civ.met||u.crew&&u.crewJoined)).length;
 if(h.aboard&&h.opts.retry!==false&&waiting&&O.recallAt==null){O.recallAt=this.time+H.retry;O.recallOpts=h.opts;this.log('OUTBREAK','Another aircraft is coming for the rest: about a minute.');}
 if(!h.aboard&&h.opts.retry!==false&&waiting&&O.recallAt==null){
  O.heliTries=(O.heliTries||0)+1;
  if(O.heliTries<H.tries){
   O.recallAt=this.time+H.retry;O.recallOpts=h.opts;
   const team=soldiers(this),key=O.mission;
   const c=team.length?{x:team.reduce((s     ,u     )=>s+u.x,0)/team.length,y:team.reduce((s     ,u     )=>s+u.y,0)/team.length}:O.lz;
   const p=key!=='evacuate'&&key!=='hold'?this.alternateLZ(c):null;
   if(p)O.lz={x:p.x,y:p.y};
   this.log('OUTBREAK','The landing site is no good. The aircraft will try '+(p?'another, '+Math.round(dist(c,p))+' metres from them,':'again')+' in about a minute.');
  }else this.log('OUTBREAK','The aircraft is out of fuel to try again.');
 }
};
/* Living 1b — THE DOOR GUNNER CHECKS HIS LINE. He fired his burst at the nearest of them whatever stood between: the people
   walking out to the aircraft, the crew, our own men. Found tracing an early rescue lost with "too many of the people
   dead" (UPDATE-LIVING-1B-S.md §6): the three who died were shot by the door gun at 805-813 s, walking to the aircraft
   with a walker 33 m behind them. A gunner does not fire through his own people. Now a burst goes only where none of
   ours, the people or the crew stands in its way: within a metre of the line (and the burst's own spread as it opens),
   at a height the rounds still have there, from the door to the target and on past it as far as a miss carries before
   it comes down (40 m at most). With the nearest blocked he takes the nearest he has a clear line to, and with none he
   holds. Nothing else of the gun changes. S.doorGunLineModel.on is the switch (in S.livingSwitches): off, as before. */
const DOORLINE={on:true,clear:1,beyond:40,stats:{held:0,shifted:0}};
S.doorGunLineModel=DOORLINE;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('doorGunLineModel'))L.push('doorGunLineModel');}
/* The 6.2 review — WHERE A MISS FROM THE DOOR COMES DOWN (S.doorGunCarryModel). The line was checked 40 m past the mark,
   "as far as a miss carries before it comes down": from the air, steeply, that is so. From an aircraft standing on the
   ground the door is a metre and a half up and the mark a metre: the line is all but level, and a miss (or a round
   through) is still at a man's height a hundred metres on. Found tracing an early rescue with the pilot waiting for the
   people (S.pilotLiftModel): three of them killed by the door gun at 702-713 s, 59 m from the aircraft, firing at a
   walker 9.6 m from it, 50 m short of them. The line is now followed as far as its highest round (the burst's spread
   up) still has to come down to the ground at the mark, and no further than a few hundred metres (EST: past that, who
   is behind it is not his to judge). Off: 40 m. */
const DOORCARRY={on:true,far:300};
S.doorGunCarryModel=DOORCARRY;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('doorGunCarryModel'))L.push('doorGunCarryModel');}
/* Is anybody of ours in the way of a burst from the door (at height z) at v (aim height tz)? */
function doorLineBlocked(sim     ,h     ,z     ,v     ,tz     ,G     ){
 const dx=v.x-h.x,dy=v.y-h.y,D=Math.hypot(dx,dy)||1,ux=dx/D,uy=dy/D,slope=(tz-z)/D;
 let beyond=DOORLINE.beyond;
 if(DOORCARRY.on){
  const gz=sim.heightAt?sim.heightAt(v.x,v.y):0,hi=slope+G.spread;
  beyond=hi>=0?DOORCARRY.far:Math.min(DOORCARRY.far,Math.max(DOORLINE.beyond,(z-gz)/-hi-D));
 }
 for(const f of sim.units){
  if(f.team!==0||f.zombie||f.dead||f.lifted||f.editorRemoved||f.vehicle)continue;
  const fx=f.x-h.x,fy=f.y-h.y,along=fx*ux+fy*uy;
  if(along<.5||along>D+beyond)continue;
  const side=Math.abs(fx*uy-fy*ux);
  if(side>DOORLINE.clear+2*G.spread*along)continue;
  /* The round's height over his ground there, with the burst's spread in elevation: under his head, it can hit him. */
  const gz=sim.heightAt?sim.heightAt(f.x,f.y):0,zb=z+slope*along-gz,open=2*G.spread*along;
  const tall=f.incapacitated||f.posture==='prone'?.5:f.posture==='crouch'?1.3:1.85;
  if(zb+open<0||zb-open>tall)continue;
  return true;
 }
 return false;
}
/* The door gunner: bursts at what is coming for the aircraft, from the door, while it is low or down. Over the
   roofs when it is high enough to be; the burst carries to everything in the town. */
P.heliGunner=function(h     ){
 const G=OB.heli.gun,O=this.outbreak;
 if(this.time<(h.gunAt||0))return;
 const z=(this.heightAt?this.heightAt(h.x,h.y):0)+h.z+1.4;
 let best=null,bd=G.range;
 for(const v of zNear(this,h.x,h.y,G.range)){
  if(!v.zombie||!v.alive||Math.abs(v.x-h.x)>bd||Math.abs(v.y-h.y)>bd)continue;
  const d=Math.hypot(v.x-h.x,v.y-h.y);if(d>=bd)continue;
  if(h.z<10&&this.ray&&this.ray({x:h.x,y:h.y},{x:v.x,y:v.y}))continue;
  best=v;bd=d;
 }
 /* Living 1b: not through our own (S.doorGunLineModel, above): the nearest with a clear line, or none. */
 const aimZ=(v     )=>(this.heightAt?this.heightAt(v.x,v.y):0)+(S.zombieTypes[v.zombie]?.prone?.3:1.2);
 if(best&&DOORLINE.on&&doorLineBlocked(this,h,z,best,aimZ(best),G)){
  const c=[];
  for(const v of zNear(this,h.x,h.y,G.range)){
   if(!v.zombie||!v.alive||v===best||Math.abs(v.x-h.x)>G.range||Math.abs(v.y-h.y)>G.range)continue;
   const d=Math.hypot(v.x-h.x,v.y-h.y);if(d>=G.range)continue;
   if(h.z<10&&this.ray&&this.ray({x:h.x,y:h.y},{x:v.x,y:v.y}))continue;
   c.push([d,v]);
  }
  c.sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id);
  best=null;
  for(const [,v] of c)if(!doorLineBlocked(this,h,z,v,aimZ(v),G)){best=v;break;}
  if(best)DOORLINE.stats.shifted++;else{DOORLINE.stats.held++;h.gunAt=this.time+.5;h.gunHeldAt=this.time;return;}
 }
 if(!best){h.gunAt=this.time+.5;return;}
 h.gunFiredAt=this.time;
 const tz=(this.heightAt?this.heightAt(best.x,best.y):0)+(S.zombieTypes[best.zombie]?.prone?.3:1.2);
 const dx=best.x-h.x,dy=best.y-h.y,dz=tz-z,L=Math.hypot(dx,dy,dz)||1;
 for(let i=0;i<G.burst;i++){
  const a=(O.r()-.5)*2*G.spread,e=(O.r()-.5)*2*G.spread,ca=CinderDMath.cos(a),sa=CinderDMath.sin(a);
  const ux=(dx*ca-dy*sa)/L,uy=(dx*sa+dy*ca)/L,uz=dz/L+e;
  const p     ={x:h.x+ux*.8,y:h.y+uy*.8,z,vx:ux*G.speed,vy:uy*G.speed,vz:uz*G.speed,team:0,owner:null,kind:'bullet',energy:.5*G.mass*G.speed*G.speed,mass:G.mass,drag:0,
   penetration:0,round:null,blastScale:1,muzzle:G.speed,life:1.2,ignored:new Set(),bounces:0,doorGun:true};
  p.px=p.x;p.py=p.y;p.pz=p.z;
  this.projectiles.push(p);
 }
 h.gunAt=this.time+G.every*(.8+O.r()*.4);
 h.rounds=(h.rounds||0)+G.burst;
 this.sound('mg',{x:h.x,y:h.y});
};
/* The 6.2 review — THE LIFT IS THE PILOT'S, ON WHAT HE SEES; THE CALL IS THE LEADER'S, ON WHEN THEY CAN BE THERE
   (S.pilotLiftModel).

   6.1's rule lifted the aircraft when any of them stood within 7 m of the landing site for 5 s (H.hot, H.hotFor). Under
   the county's hearing the rotor (128 dB) draws the town to that spot, and the call was fired the moment the people or
   the crew were found, to a site 150-175 m from them. With the switches off the rescues lifted 11 times, none hot; on,
   31 lifts in 13 battles, 22 hot, 15 of those with nobody or one aboard. Traced (an early rescue): down at 516 s, gone
   at 584 s "at the doors" with nobody aboard because a walker or two came near, while the team was 54-101 m out on its
   way and the people 94-101 m; two rescues were lost to lift after lift like it.
   A pilot with a gunner in his door and people running to him holds while the gunner keeps them off the doors. He goes
   when one is at the doors (inside the reach of the fuselage, EST), or when more are closing than his gunner can take
   one after another before they are there (two bursts each, EST, at the gun's own rate; with no line for the gunner,
   nothing is being kept off), or when his time on the ground is up. With nobody on the way to him within the escort
   radius, 6.1's rule stands (there is nobody to wait for). The 7 m and the 5 s are not touched.
   And the leader calls the aircraft for the people or the crew when the slowest of his party can be at the site within
   the time it takes to come in and wait (the streets' length over the straight line, EST; the people at their own pace,
   a carried man at a carrier's), once they are on their way; not the moment they are found, a minute or more before
   they leave the house, to sit on the ground drawing the town to the way out. S.pilotLiftModel.on is the switch
   (S.livingSwitches): off, as before. */
const PILOT={on:true,doors:3,bursts:2,closing:.2,route:1.3,walk:1.3,carry:.8,stats:{reads:0,hot:0,lifts:0,held:0,calls:0,waited:0}};
S.pilotLiftModel=PILOT;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('pilotLiftModel'))L.push('pilotLiftModel');}
/* {go, why, soon}: whether he lifts now, and whether he is about to (the men waiting on the ground get on). */
P.pilotReads=function(h     ){
 const H=OB.heli,lz=h.lz;PILOT.stats.reads++;
 const ring=[];
 for(const z of this.infectedAll()){
  if(!z.zombie||!z.alive||z.dead||z.editorRemoved)continue;
  const dx=z.x-lz.x,dy=z.y-lz.y;if(Math.abs(dx)>H.hot||Math.abs(dy)>H.hot)continue;
  const d=Math.hypot(dx,dy);if(d<H.hot)ring.push({z,d});
 }
 /* Anybody of ours, the people or the crew on the way to him: inside the escort radius, outside the doors. The people
    and the crew the team came for count lying down too (the boarding rule above counts them so): they are what he
    came for, and the men go back for them. */
 const onWay=this.units.some((u     )=>u.team===0&&!u.zombie&&!u.lifted&&!u.editorRemoved&&!u.dead&&
  (u.alive||u.draggedBy!=null||u.carriedBy!=null||u.civilian&&u.civ&&u.civ.met||u.crew&&u.crewJoined)&&
  (!u.civilian||u.civ&&u.civ.met)&&Math.abs(u.x-lz.x)<H.escort&&Math.abs(u.y-lz.y)<H.escort&&dist(u,lz)<H.escort&&dist(u,lz)>=H.disc);
 if(!onWay){
  const go=h.hotSince!=null&&this.time-h.hotSince>H.hotFor;
  return{go,why:' — the infected are at the doors',soon:h.hotSince!=null&&this.time-h.hotSince>H.hotFor-2};
 }
 if(!ring.length)return{go:false,soon:false};
 ring.sort((a,b)=>a.d-b.d||a.z.id-b.z.id);
 if(ring[0].d<PILOT.doors)return{go:true,why:' — one of them is at the doors',soon:true};
 /* His gunner takes them one after another, in the order they would be at the doors (one lying where it fell, or
    going nowhere near them, is not coming: it does not take his gunner's time first): has he a line (he fired in the
    last two seconds, and has not been holding for want of one since)? */
 const gun=h.gunFiredAt!=null&&this.time-h.gunFiredAt<2&&!(h.gunHeldAt!=null&&h.gunHeldAt>h.gunFiredAt);
 const each=gun?PILOT.bursts*H.gun.every:Infinity;
 const when=(r     )=>{const z=r.z,sp=z._speed||0,a=z._travel!=null?z._travel:z.angle||0,bx=lz.x-z.x,by=lz.y-z.y,bl=Math.hypot(bx,by)||1;
  const v=sp*(CinderDMath.cos(a)*bx+CinderDMath.sin(a)*by)/bl;return v>PILOT.closing?Math.max(0,r.d-PILOT.doors)/v:Infinity;};
 const coming=ring.map(r=>({r,t:when(r)})).filter(c=>c.t<Infinity).sort((a,b)=>a.t-b.t||a.r.z.id-b.r.z.id);
 for(let i=1;i<coming.length;i++)if(coming[i].t<i*each)return{go:true,why:' — more of them at the doors than the gunner can hold',soon:true};
 PILOT.stats.held++;
 return{go:false,soon:ring[0].d<PILOT.doors+2};
};
/* Seconds for the slowest of the party to be at the landing site: the team, and the people or the crew with it. */
P.partyReach=function(lz     ){
 const O=this.outbreak;let worst=0;
 const t=(u     ,sp     )=>{const s=dist(u,lz)*PILOT.route/Math.max(.3,sp);if(s>worst)worst=s;};
 for(const u of soldiers(this))t(u,u.dragging!=null||u.carrying!=null?PILOT.carry:PILOT.walk);
 const ids=O.mission==='rescue'?O.civilians:O.mission==='recover'?O.crew||[]:[];
 for(const id of ids){
  const u=this.unitById(id);
  if(!u||u.dead||u.lifted||u.editorRemoved)continue;
  if(u.civilian&&!(u.civ&&u.civ.met))continue;
  if(u.crew&&!u.crewJoined)continue;
  /* One who cannot walk goes at a carrier's pace. */
  t(u,!u.alive?PILOT.carry:u.civ&&S.peopleSpeed?S.peopleSpeed(u.civ,'hurry'):PILOT.walk);
 }
 return worst;
};
/* How long an aircraft called now takes to be down at the site (callHelicopter's own figures). */
P.heliInbound=function(lz     ,delay     ){
 if(!this.rotorSendTime)return(delay||0)+90;
 const O=this.outbreak,key=Math.round(lz.x/10)+':'+Math.round(lz.y/10),C=O?(O._inbound||(O._inbound={})):{};
 if(C[key]==null){const from={x:lz.x<this.map.w/2?-1000:this.map.w+1000,y:lz.y};C[key]=this.rotorSendTime(0,{x:lz.x,y:lz.y},{within:40,task:'rescue',from});}
 return(delay||0)+C[key];
};
/* Another landing site, near the men waiting for one: open ground with the fewest of them about it. */
P.alternateLZ=function(near     ){
 const O=this.outbreak,cands=[];
 for(let i=0;i<10;i++){
  const a=i/10*Math.PI*2+O.r()*.3,d=30+O.r()*40;
  const p=this.openGround({x:clamp(near.x+CinderDMath.cos(a)*d,12,this.map.w-12),y:clamp(near.y+CinderDMath.sin(a)*d,12,this.map.h-12)},8);
  if(p)cands.push(p);
 }
 const crowd=(p     )=>{let n=0;for(const z of zNear(this,p.x,p.y,30))if(z.zombie&&z.alive&&Math.abs(z.x-p.x)<30&&Math.abs(z.y-p.y)<30&&dist(z,p)<30)n++;return n;};
 cands.sort((a,b)=>crowd(a)-crowd(b)||dist(a,near)-dist(b,near));
 return cands[0]||null;
};
P.liftOff=function(u     ){
 const O=this.outbreak;
 const dead=!!u.dead;
 u.lifted=true;u.editorRemoved=true;u.alive=false;u.path=[];u.draggedBy=null;u.dragging=null;
 if(dead){O.lifted.bodies=(O.lifted.bodies||0)+1;return;}
 if(u.civilian)O.lifted.civilians++;else if(u.crew)O.lifted.crew++;else O.lifted.soldiers++;
};

/* ---- the step ------------------------------------------------------------------------------------------------- */

P.step=function(dt     ){
 const O=this.outbreak;
 if(O&&!this.result){
  const H=this.hordeState?this.hordeState():null;
  /* Living 1: with their own minds there is no field of what the horde has found out (infected-mind.js). */
  if(H&&!mindsOn()&&this.time>=(H.nextField||0)){H.nextField=this.time+clamp(H.n/26000,.35,1.1);O.known=O.known.filter((k     )=>k.until>this.time);this.outbreakField();}
  /* Stage 2: with the store the body core spaces them (its contacts) and z-access.js finds them near a place by its
     squares: the 4 m buckets are not made. */
  if(this.hordeCrowd&&!(this.Z&&this.Z.open))this.hordeCrowd();
  this.stepOutbreak(dt);
  this.stepPeople();
 }
 base.step.call(this,dt);
};
/* The field the horde follows: seeded from what it has found out, not from where everybody is. */
P.outbreakField=function(){
 const H=this.hordePassability(),fw=H.fw,fh=H.fh,cost=H.cost,pass=H.pass,buckets=H.buckets;
 const CELL=2,ORTHO=10,DIAG=14,B=buckets.length,INF=0x7fffffff;
 cost.fill(INF);for(let i=0;i<B;i++)buckets[i].length=0;
 let n=0;
 for(const k of this.outbreak.known){
  if(k.until<=this.time)continue;
  const gx=Math.floor(k.x/CELL),gy=Math.floor(k.y/CELL);if(gx<0||gy<0||gx>=fw||gy>=fh)continue;
  const i=gy*fw+gx;if(!pass[i])continue;
  const c=Math.round((1-k.s)*30)*ORTHO;
  if(c<cost[i]){cost[i]=c;buckets[c%B].push(i);n++;}
 }
 H.sources=n;
 if(!n)return H;
 let current=0,scanned=0;
 while(scanned<=B){
  const bucket=buckets[current];
  if(!bucket.length){current=(current+1)%B;scanned++;continue;}
  scanned=0;
  while(bucket.length){
   const i=bucket.pop(),c=cost[i];
   if(c%B!==current)continue;
   const gx=i%fw,gy=(i-gx)/fw;
   for(let d=0;d<8;d++){
    const dx=d===0?1:d===1?-1:d===2?0:d===3?0:d===4?1:d===5?1:d===6?-1:-1;
    const dy=d===0?0:d===1?0:d===2?1:d===3?-1:d===4?1:d===5?-1:d===6?1:-1;
    const nx=gx+dx,ny=gy+dy;if(nx<0||ny<0||nx>=fw||ny>=fh)continue;
    const j=ny*fw+nx;if(!pass[j])continue;
    if(dx&&dy&&!pass[gy*fw+nx]&&!pass[ny*fw+gx])continue;
    const nc=c+(dx&&dy?DIAG:ORTHO);
    if(nc<cost[j]){cost[j]=nc;buckets[nc%B].push(j);}
   }
  }
  current=(current+1)%B;scanned++;
 }
 return H;
};
P.stepOutbreak=function(dt     ){
 const O=this.outbreak,M=O.M,key=O.mission,t=this.time;
 /* Quiet until found: a man nothing is hunting walks carefully with his weapon tight; the moment something has
    him — hunting within twenty metres, or anything on top of him — he fights, and moves as fast as he needs to. */
 if(O.stealth&&Math.floor(t*2)!==Math.floor((t-dt)*2)&&mindsOn())this.quietTeamReads(dt);
 else if(O.stealth&&Math.floor(t*2)!==Math.floor((t-dt)*2)){
  const hunters=this.infectedAll().filter((z     )=>z.zombie&&z.alive&&z.zs&&(z.zs.mode==='HUNT'||z.zs.mode==='ALERT'));
  const team=soldiers(this),HL=OB.halt;
  /* A section halts together, for its most tired man, and only a section going quietly with nothing on it. */
  const halt=new Map();
  for(const u of team){
   if(u.manual||u.possessed||u.dashing||u.roeOrder!=='hold'||t<=(u.quietAt||0)||!u.path.length||(u.fatigue||0)<=HL.at)continue;
   const was=halt.get(u.squad)||0;halt.set(u.squad,Math.max(was,u.fatigue));
  }
  for(const u of team){
   const f=halt.get(u.squad);
   if(f==null||u.manual||u.possessed||u.errand&&(u.errand.care!=null||u.errand.why==='freeze'||u.errand.why==='halt'))continue;
   u.path=[];u.errand={until:t+clamp((f-HL.to)/HL.rest,HL.least,HL.most),at:{x:u.x,y:u.y},stay:true,posture:'crouch',why:'halt'};
   u.intent='Stop, look, listen';
  }
  for(const u of team){
   /* Found: something hunting within twenty metres, or anything at arm's length. One standing asleep a few metres
      off is not a reason to fire — it is a reason to be still, and go round. */
   const threat=hunters.some((z     )=>z.zs.mode==='HUNT'&&Math.abs(z.x-u.x)<22&&Math.abs(z.y-u.y)<22&&dist(z,u)<22)||
    zNear(this,u.x,u.y,OB.reach).some((z     )=>z.zombie&&z.alive&&Math.abs(z.x-u.x)<OB.reach&&Math.abs(z.y-u.y)<OB.reach&&dist(z,u)<OB.reach);
   if(threat){if(u.roeOrder==='hold'){u.roeOrder='free';u.paceOrder='walk';u.stanceOrder='auto';}u.quietAt=t+12;}
   else if(t>(u.quietAt||0)&&u.roeOrder!=='hold'){u.roeOrder='hold';u.paceOrder='slow';u.stanceOrder='crouch';}
   /* One of them looking his way and not yet sure: he goes still and low where he is until it looks away. */
   /* (A man the player is moving himself is the player's to stop.) */
   if(!threat&&!u.dashing&&!u.manual&&!u.possessed&&u.roeOrder==='hold'&&!(u.errand&&u.errand.care!=null)&&
    this.infectedAll().some((z     )=>z.zombie&&z.alive&&z.zs&&z.zs.mode!=='HUNT'&&z.zs.looking===u.id&&z.zs.aware>OB.notice.freeze)){
    u.path=[];u.errand={until:t+3,at:{x:u.x,y:u.y},stay:true,posture:'prone',why:'freeze'};
    u.posture='prone';u.intent='Still: one of them is looking this way';
   }
  }
 }
 /* Boots running carry; a man running on stone is heard in the next street. */
 if(Math.floor(t*2)!==Math.floor((t-dt)*2)){
  for(const u of this.units){
   if(u.team!==0||!live(u)||u.zombie)continue;
   if(((u._speed||0)>2.4)||u.pace==='run'||u.pace==='sprint')this.outbreakSound('run',u.x,u.y,OB.hearing.run,S.soundLevelModel?S.soundLevelModel.levels.run:80);
  }
 }
 /* The dead rising (unless infection.js has the rising, everywhere: Living 1). */
 const ownRise=this.infectionOwns('rise');
 for(const u of this.units){
  if(ownRise||!u.riseAt||t<u.riseAt||u.risen||!u.dead||u.lifted)continue;
  if(u.laidOut){u.riseAt=null;continue;}
  u.risen=true;u.editorRemoved=true;
  const z=this.spawnInfected({x:u.x,y:u.y},'walker','ALERT');
  z.zs.until=t+OB.calm[1];O.rose++;
  this.log('OUTBREAK',(this.ensurePerson?.(u)?.name||'One of the dead')+' has got up again.');
 }
 /* Waves at the noise, from the edges that are not ours. (Living 1: with the county, there are no waves: what comes
    in is the town beyond the edge that heard it, horde-county.js.) */
 if(M.waves&&O.waveAt!=null&&t>=O.waveAt&&(key!=='hold'||O.phase!=='GO'||O.held>0)&&!(countyOn()&&this.county)){
  O.wave++;
  const W=OB.waves;
  O.waveAt=t+W.every[0]+O.r()*(W.every[1]-W.every[0]);
  const alive=this.infectedAll().filter((u     )=>u.zombie&&u.alive).length;
  const n=Math.min(Math.round(W.size[0]+O.r()*(W.size[1]-W.size[0])+O.wave*W.grow*(key==='evacuate'?2:1)),Math.max(0,W.cap-alive));
  const left=this.bases[0]<this.bases[1];
  const goal=O.square||O.relay||O.lz;
  for(let i=0;i<n;i++){
   const side=O.r();
   const p=side<.5?{x:left?this.map.w-4:4,y:4+O.r()*(this.map.h-8)}:{x:this.map.w*(left?.35:.0)+O.r()*this.map.w*.65,y:side<.75?4:this.map.h-4};
   if(this.blocked(p.x,p.y,.4))continue;
   const z=this.spawnTownInfected(p,this.rollInfected(O.r),'ALERT');
   z.zs.target={x:goal.x+(O.r()-.5)*30,y:goal.y+(O.r()-.5)*30};z.zs.until=t+240;
  }
  if(n)this.log('OUTBREAK','More of them coming in from the edge of the town: about '+n+'.');
 }
 /* The nests: more of them, every half minute, until burned. */
 for(const n of O.nests){
  if(!n.alive)continue;
  const inside=(u     )=>u.x>n.b.x-n.b.w/2&&u.x<n.b.x+n.b.w/2&&u.y>n.b.y-n.b.d/2&&u.y<n.b.y+n.b.d/2;
  const usIn=this.units.some((u     )=>u.team===0&&live(u)&&!u.zombie&&!u.civilian&&!u.incapacitated&&inside(u));
  /* What is down there comes up a few at a time — and there is only so much of it; and nothing comes up past men
     holding the inside of the place. */
  if(t>=n.spawnAt&&n.brood>0&&!usIn){
   n.spawnAt=t+M.brood[0]+O.r()*(M.brood[1]-M.brood[0]);
   const k=Math.min(n.brood,3+Math.floor(O.r()*4));n.brood-=k;
   for(let i=0;i<k;i++){const room=n.b.rooms[Math.floor(O.r()*n.b.rooms.length)];const z=this.spawnTownInfected({x:room.cx,y:room.cy},this.rollInfected(O.r),'ALERT');
    /* Living 1: what comes up knows nothing of where the men were found; stirred, it looks and listens for itself. */
    if(mindsOn()){z.zs.target=null;z.zs.E=.4;z.zs.Et=t;z.zs.cause='nest';}else{z.zs.target=O.known.length?{x:O.known[O.known.length-1].x,y:O.known[O.known.length-1].y}:null;z.zs.until=t+120;}}
   if(!n.brood)this.log('OUTBREAK',n.name+' is spent: what was in it is in the streets now.');
  }
  const themIn=this.infectedAll().some((u     )=>u.zombie&&u.alive&&inside(u));
  if(usIn&&!themIn){
   n.burn+=dt;
   if(n.burn>=M.burn){
    n.alive=false;
    for(const room of n.b.rooms.slice(0,3))this.startFire?.(room.cx,room.cy,null,'demolition');
    this.sound('blast',{x:n.b.x,y:n.b.y,blastScale:.8});
    this.log('OUTBREAK',n.name+' is burning.');
   }
  }
 }
 /* The work, by mission. */
 const team=soldiers(this);
 if(key==='lone'){
  /* (One rotor) the time he is given is the aircraft's own, flown ahead (heliInbound): from a kilometre out it is nearer a minute */
  if(!O.heliCalled&&O.recallAt==null&&team.some((u     )=>dist(u,O.lz)<OB.heli.call)){O.heliCalled=true;const eta=this.heliInbound(O.lz,8),say=eta<45?'about half a minute':eta<75?'about a minute':'about '+Math.round(eta/30)/2+' minutes';this.callHelicopter('He calls the aircraft: it will be at the landing site in '+say+'.',{delay:8,wait:90});}
 }
 /* Another try, somewhere else: the landing site moves to open ground near them with the fewest of the infected
    about it. A man on his own calls it again when he is close to the new one; anybody else's comes straight in. */
 if(O.recallAt!=null&&t>=O.recallAt){
  O.recallAt=null;
  if(key==='lone')O.heliCalled=false;
  else this.callHelicopter('The aircraft is coming round again.',{...O.recallOpts,delay:20});
 }
 /* An aircraft coming down for them: everybody making for it runs the last of it. */
 const landing=O.helicopters.find((h     )=>h.state==='LANDING'||h.state==='DOWN');
 if(Math.floor(t*2)!==Math.floor((t-dt)*2)){
  const going=key==='lone'||O.phase==='OUT'||key==='rescue'&&O.found||key==='recover'&&O.crewFound||!!(O.abort&&S.wayOutModel&&S.wayOutModel.on===true);
  for(const u of team){
   const dash=!!(landing&&going&&dist(u,landing.lz)<150);
   if(dash){u.paceOrder='run';u.dashing=true;u.stanceOrder='auto';if(u.roeOrder==='hold')u.roeOrder='free';u.errand&&u.errand.why==='freeze'&&(u.errand=null);}
   else if(u.dashing){u.dashing=false;const quiet=O.stealth&&u.roeOrder==='hold';u.paceOrder=quiet?'slow':'walk';u.stanceOrder=quiet?'crouch':'auto';}
  }
 }
 if(key==='demolish'){
  const b=O.target;
  const inside=(u     )=>b&&u.x>b.x-b.w/2&&u.x<b.x+b.w/2&&u.y>b.y-b.d/2&&u.y<b.y+b.d/2;
  if(O.plantedAt==null){
   /* Setting the charges: men inside, and nothing of theirs on top of the work. A quiet team in a building of a
      dozen rooms watches the doors of the one it is working in; it does not clear every room of it first, and it
      works with one asleep through the wall — it is one awake near the work, or anything at arm's length, that
      stops it. */
   const at=team.filter(inside);
   const working=at.length&&!this.infectedAll().some((z     )=>{
    if(!z.zombie||!z.alive||!inside(z))return false;
    const r=z.zs&&z.zs.mode!=='IDLE'?OB.workClear:OB.reach;
    return at.some((s     )=>Math.abs(s.x-z.x)<r&&Math.abs(s.y-z.y)<r&&dist(s,z)<r);
   });
   if(working){O.planted+=dt;if(Math.floor(O.planted)%10===0&&Math.floor(O.planted-dt)%10!==0)this.log('OUTBREAK','Setting the charges: '+Math.round(O.planted)+' of '+M.plant+' seconds.');}
   if(O.planted>=M.plant){O.plantedAt=t;O.phase='OUT';this.log('OUTBREAK','The charges are set: '+M.fuse+' seconds. Out!');
    this.callHelicopter('The aircraft is called: it will be at the landing site before the bang.',{delay:Math.max(0,M.fuse-70),wait:110});}
  }else if(O.blownAt==null&&t>=O.plantedAt+M.fuse){
   O.blownAt=t;
   this.blast?.({x:b.x,y:b.y,z:1,blastScale:3.2,owner:null,team:0});
   for(const room of b.rooms.slice(0,4))this.startFire?.(room.cx,room.cy,null,'demolition');
   this.outbreakSound('blast',b.x,b.y,OB.hearing.blast*1.4,(S.soundLevelModel?S.soundLevelModel.levels.blast:165)+10*CinderDMath.log10(3.2*1.4));
   this.log('OUTBREAK',(b.label||'The target')+' has gone up. Everything in the town heard it.');
  }
 }
 /* Reached: the people, the crew — standing, or down where they fell holding out. Somebody of ours beside one of
    them is enough; the hurt are his section's casualties from then on. */
 const finders=team.filter((s     )=>!s.crew);
 const reached=(ids     ,r     )=>ids.map((id     )=>this.unitById(id)).filter((u     )=>u&&!u.dead&&!u.lifted&&!u.editorRemoved)
  .filter((u     )=>finders.some((s     )=>Math.abs(s.x-u.x)<r&&Math.abs(s.y-u.y)<r&&dist(s,u)<r));
 /* A person reached is a person found — hiding, running, or lying hurt where they fell (who does not think, and
    so cannot find anybody himself): with whoever reached him from then on. */
 if(O.civilians.length)for(const u of reached(O.civilians,7)){
  const c=u.civ;if(!c||c.met)continue;
  const s=finders.slice().sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
  c.met=true;c.leader=s?s.id:null;if(c.state==='HIDING')c.state='FOLLOW';
 }
 if(key==='rescue'&&!O.found&&O.civilians.some((id     )=>this.unitById(id)&&this.unitById(id).civ&&this.unitById(id).civ.met)){O.found=true;O.foundAt=t;this.log('OUTBREAK','The people in '+(O.target&&O.target.label?O.target.label.toLowerCase():'the houses')+' have been found.');}
 /* Gathered: nobody still alive in the house that has not been reached — or the time for looking is up. Then out.
    Until then a man goes to each of them that nobody has reached yet, the way a section clearing a house sends
    men into the rooms: the nearest man not already busy, one to each. */
 if(key==='rescue'&&O.found&&!O.gathered){
  const left=O.civilians.map((id     )=>this.unitById(id)).filter((u     )=>u&&!u.dead&&!u.lifted&&!u.editorRemoved&&u.civ&&!u.civ.met&&dist(u,O.target)<OB.gather.r);
  if(left.length&&Math.floor(t)!==Math.floor(t-dt)){
   const busy=new Set(finders.filter((s     )=>s.errand&&s.errand.gather!=null).map((s     )=>s.errand.gather));
   for(const v of left){
    if(busy.has(v.id))continue;
    const s=finders.filter((x     )=>!x.errand&&x.dragging==null&&x.treating==null&&!x.manual&&!x.possessed).sort((a     ,b     )=>dist(a,v)-dist(b,v))[0];
    if(!s||dist(s,v)>OB.gather.r*1.5)continue;
    s.errand={until:t+25,at:{x:v.x,y:v.y},why:'Going to fetch them',gather:v.id};s.path=this.pathTo(s,v);s.goal={x:v.x,y:v.y};
    s.intent='Going to the people in the next room';busy.add(v.id);
   }
  }
  /* The time for looking runs from when they are at the house, not from meeting the first of the people out in
     the street running from it. */
  if(O.atHouseAt==null&&finders.some((s     )=>dist(s,O.target)<OB.gather.at))O.atHouseAt=t;
  if(!left.length||O.atHouseAt!=null&&t-O.atHouseAt>OB.gather.secs){O.gathered=true;this.log('OUTBREAK',left.length?'Out now, with the people they have: '+left.length+' could not be got to.':'Everybody in the house is with them. Out to the aircraft.');}
 }
 if(key==='recover'&&!O.crewFound){
  const got=reached(O.crew,8);
  if(got.length){
   O.crewFound=true;
   for(const id of O.crew){const u=this.unitById(id);if(!u||u.dead||u.crewJoined)continue;const s=finders.slice().sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];u.crewJoined=true;if(s)u.squad=s.squad;}
   this.resetCommandNet?.();
   this.log('OUTBREAK','The crew are found. Now home with them.');
  }
 }
 /* Living 1b: once the team has them, a crewman who cannot walk is to be carried out (S.crewCarryModel, above). */
 if(key==='recover'&&O.crewFound&&CREWCARRY.on)for(const id of O.crew){
  const u=this.unitById(id);
  if(!u||!u.alive||u.dead||u.incapacitated||u.lifted||u.editorRemoved||!u.crewJoined||!u.injury||!u.injury.mobility||u.injury.mobility==='walk')continue;
  this.incapacitate(u,false,'cannot walk: to be carried out');CREWCARRY.stats.carried++;
 }
 /* A lift for everybody: the section and the people with it (a bigger aircraft than the one that takes a team). */
 /* (S.pilotLiftModel: called when they are on their way and the slowest can be there while it waits; once a second.) */
 const callNow=(ready     )=>{
  if(!PILOT.on)return true;
  if(!ready||Math.floor(t)===Math.floor(t-dt))return false;
  const ok=this.partyReach(O.lz)<=this.heliInbound(O.lz,60)+120;
  if(ok)PILOT.stats.calls++;else PILOT.stats.waited++;
  return ok;
 };
 if(key==='rescue'&&O.found&&!O.heliCalled&&callNow(O.gathered)){O.heliCalled=true;
  const all=team.length+O.civilians.map((id     )=>this.unitById(id)).filter((u     )=>u&&!u.dead&&!u.lifted).length;
  this.callHelicopter(PILOT.on?'They are on their way out with the people: the aircraft is called, about ninety seconds out.':'The people are found: the aircraft is called, about ninety seconds out.',{delay:60,wait:120,civiliansFirst:true,capacity:Math.max(OB.heli.capacity,all)});}
 if(key==='recover'&&O.crewFound&&!O.heliCalled&&callNow(true)){O.heliCalled=true;this.callHelicopter('The aircraft is called for the crew: about ninety seconds.',{delay:60,wait:120});}
 if(key==='hold'&&O.relay){
  const near=team.filter((u     )=>dist(u,O.relay)<O.relay.r).length;
  const pressed=zNear(this,O.relay.x,O.relay.y,6).filter((z     )=>z.zombie&&z.alive&&dist(z,O.relay)<6).length;
  if(O.phase==='GO'&&near>0&&pressed<near){O.held+=dt;if(O.held>=M.hold){O.phase='OUT';
   this.log('OUTBREAK','The relay has sent. Out by air, a lift at a time.');
   const lifts=Math.ceil(O.men/OB.heli.capacity);
   for(let i=0;i<lifts;i++)this.callHelicopter(i?null:'The first aircraft is called.',{delay:30+i*75,wait:70,retry:false});}}
 }
 if(key==='evacuate'){
  /* A lift every so often for the people in the square; when they are out, or the time is nearly gone, the
     perimeter walks out by our own edge. */
  const civ=O.civilians.map((id     )=>this.unitById(id)).filter(Boolean);
  const waiting=civ.filter((u     )=>live(u)&&O.square&&dist(u,O.square)<O.square.r+6).length;
  const flying=O.helicopters.some((h     )=>h.state!=='GONE');
  if(O.phase==='GO'&&!flying&&waiting>=Math.min(8,Math.max(1,civ.filter(live).length))&&t>(O.nextLift||45)){
   O.nextLift=t+M.every;
   this.callHelicopter('A lift is coming in for the people in the square.',{delay:20,wait:60,capacity:M.lift,civiliansFirst:true,retry:false});
  }
  const left=civ.filter(live).length;
  if(O.phase==='GO'&&(left===0&&t>120||t>M.limit*.82)){O.phase='OUT';O.outAt=t;this.log('OUTBREAK','The last of them are out. The perimeter is pulling back to our edge.');}
 }
 /* Living 1: the mission's own work, after the common. */
 if(M.plugin&&M.plugin.step)M.plugin.step(this,O,dt);
};

/* ---- what each side is told -------------------------------------------------------------------------------- */

/* Outfix 6.7.6 — THE PLATOON ROUND THE MAST (S.relayRingModel). Held, the relay was one DEFEND position, and the company's
   planner gives one position to one section (ai-company.js planDefence): the nearest section took the mast all round and
   the others were told to hold where they stood, in the streets 30-60 m off, each alone, when the first man touched
   the ring. Traced (6.7.5 with the way out off, seed 2): the platoon's centre 43 m from the mast while it was "held", two
   to seven men of nineteen inside its 15 m, and the men went down out there in crowds of 15-50, a section at a time.
   A platoon commander (the reckoner's own measure, q) holds it as a perimeter once he has read it so: every section
   on its own arc round the mast, the men spread along it about 8 m out (inside the 15 m the relay needs, EST: room to
   shoot one coming in before it is on the man, and nobody across a mate's line), facing out; the first arc toward where
   most of them have been seen, the arcs kept to their sections while those last. Until he has, he does what the order
   said: the first section there takes the mast and the rest hold where they are, as before. (Tried and left out: keeping the perimeter
   once the mast has sent, or the job is called off by air, until the aircraft is coming down. Moving at once lost men in
   the open; waiting lost more in the run through a crowd that had grown: seed 2, 12 of 20 out by air against 5.) */
/* (Fixes 6.7.6 review.) The ring is not a cut at q 0.5 but a reading that takes time: how long after the relay is first
   held a leader sees that his sections are each alone in the streets and lays the perimeter, see·(1 − q)/q s (EST: 3 s
   for a commander of q 0.9, half a minute at 0.5, two minutes at 0.2, nine at 0.1; until then the order as it was);
   and how much of the ground round each arc he reads when he sites the men on it (lanes: the bearings he weighs, from
   one a man for the least to two a man and one more for the best). Each man goes where he sees furthest out along his
   bearing, outdoors, inside the relay's ring and in sight of the mast (a man behind a house from it is cut off from the
   others and from it); a wall a few metres in front of a bearing closes it, and the men go to the bearings that are
   open (as ringSlots sites a man against the dead: sight is everything). The section's gun takes the arc's middle. */
const RING={on:true,r:8,see:30,lane:10,stats:{plans:0,novice:0,sited:0,plain:0}};
S.relayRingModel=RING;
{const L=S.outFixSwitches||(S.outFixSwitches=[]);if(!L.includes('relayRingModel'))L.push('relayRingModel');}
/* the n places on one arc (centre bearing a, width span), the first the gun's */
function arcSpots(sim     ,R     ,a     ,span     ,n     ,q     ){
 const C=CinderDMath,eyeAt=(p     )=>(sim.heightAt?sim.heightAt(p.x,p.y)||0:0)+1.5,mast={x:R.x,y:R.y,z:eyeAt(R)};
 const plain=(b     )=>{const p={x:R.x+C.cos(b)*RING.r,y:R.y+C.sin(b)*RING.r};return sim.standable(p)||p;};
 const m=n+Math.round(clamp(q,0,1)*(n+1)),cands=[];
 /* on each bearing he weighs, the best place outdoors: in sight of the mast before not, then the longest view out */
 for(let j=0;j<m;j++){
  const b=a+(j-(m-1)/2)*span/m;let best=null,bs=-Infinity;
  for(const dr of [0,-2,2,4]){
   const r=clamp(RING.r+dr,3,(R.r||15)-1),p=sim.standable({x:R.x+C.cos(b)*r,y:R.y+C.sin(b)*r});
   if(!p||sim.indoors&&sim.indoors(p))continue;
   const sees=!(sim.ray&&sim.ray({x:p.x,y:p.y,z:eyeAt(p)},mast));
   const view=sim.viewAlong?sim.viewAlong(p,b,60):60,s=(sees?100:0)+view-Math.abs(dr)*.8;
   if(s>bs){bs=s;best={x:p.x,y:p.y,b,view,sees};}
  }
  if(best)cands.push(best);
 }
 /* the open bearings in sight of the mast first, longest view first; then the shut ones; then those out of its sight;
    two metres apart, then closer if the ground leaves no more; then the plain circle */
 const rank=(c     )=>(c.sees?0:2)+(c.view>=RING.lane?0:1);
 cands.sort((x,y)=>rank(x)-rank(y)||y.view-x.view||x.b-y.b);
 const got       =[];
 for(const gap of [2,1.2])for(const c of cands){if(got.length>=n)break;if(!got.includes(c)&&!got.some(g=>dist(g,c)<gap))got.push(c);}
 RING.stats[got.length?'sited':'plain']++;
 for(let j=0;got.length<n;j++){const b=a+(j-(n-1)/2)*span/n,p=plain(b);got.push({x:p.x,y:p.y,b});}
 got.sort((x,y)=>x.b-y.b);
 const mid=got.splice(Math.floor((got.length-1)/2),1)[0];
 return[mid,...got].map(g=>({x:g.x,y:g.y}));
}
P.relayRing=function(O     ){
 const lead=this.rkLeader?this.rkLeader():null,q=lead&&S.reckonQuality?S.reckonQuality(this,lead):null;
 if(q==null)return null;
 /* from the moment it was first held (O.held counts only the seconds it is held unpressed, which in a fight at the mast
    can be a third of them) */
 const G0=O.ring||(O.ring={k:0,th0:null,of:{},at:{},first:null});if(G0.first==null)G0.first=this.time;
 if(!(this.time-G0.first>=RING.see*(1-q)/Math.max(q,.05))){RING.stats.novice++;return null;}
 const R=O.relay,sim=this;
 return{type:'CUSTOM',plan(team     ,free     ,picture     ,tasks     ,why     ){
  const keys=free.map((q2     )=>q2.key).filter((k     )=>sim.sectionMembers&&sim.sectionMembers(k).some((u     )=>u.alive&&!u.incapacitated));
  if(!keys.length)return;
  const G=O.ring||(O.ring={k:0,th0:null,of:{},at:{},first:null});
  /* the first arc toward where most of them have been seen near the mast (what the sections have reported): of the
     infected still on their feet, seen in the last half minute, as the rally reads them (the relay's sightings are never
     pruned, and summed whole they pulled the first arc round to the way the platoon came in, toward the dead it shot on
     the way); with none fresh, all of them, as before */
  if(G.th0==null||G.k!==keys.length){
   const t=sim.time;let sx=0,sy=0,fx=0,fy=0;
   if(O.sightings)for(const [id,s] of O.sightings){const d=dist(s,R);if(!(d<80&&d>1))continue;sx+=(s.x-R.x)/d;sy+=(s.y-R.y)/d;
    if(t-s.t<30){const z=sim.entity?sim.entity(id):null;if(z&&z.alive&&!z.incapacitated){fx+=(s.x-R.x)/d;fy+=(s.y-R.y)/d;}}}
   if(fx||fy){sx=fx;sy=fy;}
   G.th0=sx||sy?CinderDMath.atan2(sy,sx):0;G.k=keys.length;G.of={};G.at={};
  }
  const k=keys.length,arcs=[...Array(k).keys()],cen=(key     )=>{const m=sim.sectionMembers(key).filter((u     )=>u.alive);let x=0,y=0;for(const u of m){x+=u.x;y+=u.y;}return m.length?{x:x/m.length,y:y/m.length}:R;};
  /* each section keeps its arc; a section without one takes the nearest free */
  const used=new Set();for(const key of keys){const i=G.of[key];if(i!=null&&i<k&&!used.has(i))used.add(i);else G.of[key]=null;}
  for(const key of keys){if(G.of[key]!=null)continue;const c=cen(key);let best=null,bd=Infinity;
   for(const i of arcs){if(used.has(i))continue;const a=G.th0+2*Math.PI*i/k,p={x:R.x+CinderDMath.cos(a)*RING.r,y:R.y+CinderDMath.sin(a)*RING.r},d=dist(c,p);if(d<bd){bd=d;best=i;}}
   G.of[key]=best;used.add(best);}
  for(const key of keys){
   const i=G.of[key],a=G.th0+2*Math.PI*i/k,men=sim.sectionMembers(key).filter((u     )=>u.alive&&!u.incapacitated),n=Math.max(1,men.length),span=2*Math.PI/k;
   /* sited once for the arc and the men on it (a man down, or a new arc, sites it again) */
   const Gat=G.at||(G.at={}),was=Gat[key];
   const spots=was&&was.i===i&&was.n===n?was.spots:(Gat[key]={i,n,spots:arcSpots(sim,R,a,span,n,q)}).spots;
   tasks[key]=S._newTask('DEFEND',{x:R.x+CinderDMath.cos(a)*RING.r,y:R.y+CinderDMath.sin(a)*RING.r},{id:'relay-arc-'+i,objectiveId:0,
    face:{x:R.x+CinderDMath.cos(a)*60,y:R.y+CinderDMath.sin(a)*60},positions:spots,reason:'Holding the relay: his arc of the perimeter'});
  }
  RING.stats.plans++;
  why.push('The relay held all round: '+k+' section'+(k>1?'s':'')+' on '+k+' arc'+(k>1?'s':''));
 }};
};

(S.missionHooks??=[]).push(function(           team     ){
 const O=this.outbreak;
 if(!O||this.result)return null;
 /* Living 1: a plug-in's mission says what each side is told, if it says anything. */
 if(O.M&&O.M.plugin&&O.M.plugin.task){const m=O.M.plugin.task(this,O,team);if(m!==undefined)return m;}
 if(team!==0)return null;
 const key=O.mission;
 /* Getting somewhere is a move, not an attack. The landing site, the house, the wreck are not positions to be
    taken with rushes from an assault position — and a man on his own has no other team to cover him while he
    bounds. In file, at the pace the mission goes at, keeping on through whatever is met on the way. */
 const move=(p     ,label     )=>({type:'CUSTOM',plan(           team     ,free     ,picture     ,tasks     ,why     ){
  const quiet=O.stealth&&O.phase==='GO';
  /* (Reckoning 6.7.2: a section its leader believes found walks: reckon.js's P.rkComp.) */
  for(const q of free)tasks[q.key]=S._newTask('MOVE',p,{reason:'Making for '+label,label,pace:quiet&&!(this.rkComp&&this.rkComp(q.key))?'slow':'walk',arrive:4,pressOn:true,bound:'never'});
  why.push('Making for '+label);
 }});
 /* Into a building is to a room of it, not to the middle of its roof. */
 const inside=(b     )=>{const r=b&&b.rooms&&b.rooms.length?b.rooms.slice().sort((a     ,c     )=>Math.hypot(a.cx-b.x,a.cy-b.y)-Math.hypot(c.cx-b.x,c.cy-b.y))[0]:null;return r?{x:r.cx,y:r.cy}:b;};
 const out=()=>move(O.lz,'the landing site');
 if(key==='lone'||O.phase==='OUT'&&key!=='evacuate'&&key!=='nest')return out();
 if(key==='demolish')return move(inside(O.target),O.target.label||'the target');
 /* In the house, to whoever has not been reached yet — the nearest of them — until everybody is, then out. */
 if(key==='rescue'){
  if(O.gathered)return out();
  if(O.found){
   const c=this.units.filter((u     )=>u.team===0&&live(u)&&!u.zombie&&!u.civilian&&!u.incapacitated);
   const at=c.length?{x:c.reduce((s     ,u     )=>s+u.x,0)/c.length,y:c.reduce((s     ,u     )=>s+u.y,0)/c.length}:O.target;
   const next=O.civilians.map((id     )=>this.unitById(id)).filter((u     )=>u&&!u.dead&&!u.lifted&&!u.editorRemoved&&u.civ&&!u.civ.met&&dist(u,O.target)<OB.gather.r)
    .sort((a     ,b     )=>dist(a,at)-dist(b,at))[0];
   if(next)return move({x:next.x,y:next.y},'the people still hiding');
  }
  return move(inside(O.target),O.target.label||'the house');
 }
 if(key==='recover')return O.crewFound?out():move(O.crash,'the crash site');
 if(key==='hold'&&O.held>0&&RING.on===true){const m=this.relayRing(O);if(m)return m;}
 if(key==='hold')return O.held>0?{type:'DEFEND',reserve:false,positions:[{id:0,x:O.relay.x,y:O.relay.y,weight:1,name:'the relay',allRound:true,radius:12}]}:
  move(O.relay,'the relay');
 if(key==='nest'){const left=O.nests.filter((n     )=>n.alive);return left.length?{type:'SEIZE',objectives:left.map((n     ,i     )=>({id:i,x:n.b.x,y:n.b.y,r:12,weight:1,owner:-1,name:n.name.toLowerCase()})),press:{ordered:true},efforts:Math.min(3,left.length)}:{type:'HOLD'};}
 if(key==='evacuate'){
  if(O.phase==='OUT')return{type:'WITHDRAW',at:O.exit,reason:'The people are out: back to our edge'};
  /* The perimeter: a ring round the square, facing out, and a few sections sent to bring people in. */
  const ring=[];const n=8;
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;ring.push({id:i,x:clamp(O.square.x+CinderDMath.cos(a)*O.square.r*1.6,4,this.map.w-4),y:clamp(O.square.y+CinderDMath.sin(a)*O.square.r*1.6,4,this.map.h-4),weight:1,name:'the perimeter',face:{x:O.square.x+CinderDMath.cos(a)*200,y:O.square.y+CinderDMath.sin(a)*200}});}
  return{type:'DEFEND',reserve:true,reserveAt:{x:O.square.x,y:O.square.y},positions:ring};
 }
 return null;
});
/* In the evacuation, sections in reserve go house to house for the people still hiding (ai-company keeps them
   in the square otherwise). */
const issue=P.issueTasks;
if(issue)P.issueTasks=function(team     ,tasks     ,why     ){
 const O=this.outbreak;
 if(O&&O.mission==='evacuate'&&team===0&&O.phase==='GO'){
  const hiding=O.civilians.map((id     )=>this.unitById(id)).filter((u     )=>live(u)&&u.civ&&u.civ.state==='HIDING');
  let k=0;
  for(const key in tasks){
   const t=tasks[key];if(!t||t.type!=='RESERVE'||k>=hiding.length)continue;
   const c=hiding[k++];
   tasks[key]=S._newTask('MOVE',{x:c.x,y:c.y},{reason:'House to house: bringing the people in'});
  }
 }
 return issue.call(this,team,tasks,why);
};

/* ---- how it ends ---------------------------------------------------------------------------------------------- */

P.resolveObjectives=function(dt     ){
 const O=this.outbreak;
 if(!O)return base.resolve.call(this,dt);
 if(this.result)return;
 this.stepHelicopters(dt);
 const key=O.mission,M=O.M,t=this.time;
 const team=soldiers(this);
 const civ=O.civilians.map((id     )=>this.unitById(id)).filter(Boolean);
 const civDead=civ.filter((u     )=>u.dead||u.risen).length;
 const crew=O.crew.map((id     )=>this.unitById(id)).filter(Boolean);
 const flying=O.helicopters.some((h     )=>h.state!=='GONE');
 const out=O.lifted.soldiers;
 let r=null,why=null;
 const allDown=!team.length&&!flying;
 /* Living 1: the mission's own ending, read from the state, before the army's. */
 if(M.plugin&&M.plugin.resolve){M.plugin.resolve(this,O);if(this.result)return;}
 /* Progress, for the interface. */
 this.capture=key==='horde'?(this.capture||0):key==='hold'?clamp(O.held/M.hold,0,1):key==='demolish'?(O.blownAt?1:clamp(O.planted/M.plant,0,1)*.6):
  key==='rescue'||key==='evacuate'?clamp(O.lifted.civilians/Math.max(1,civ.length),0,1):key==='recover'?O.lifted.crew/2:
  key==='nest'?O.nests.filter((n     )=>!n.alive).length/Math.max(1,O.nests.length):out?1:0;
 /* Reckoning 6.7.2: a mission its leader has called off ends when the men are out (reckon.js P.rkAbortEnd), or at the
    clock; the work's own endings are for a mission still being done. */
 if(O.abort&&S.wayOutModel&&S.wayOutModel.on===true&&this.rkAbortEnd){
  const e=this.rkAbortEnd(O,team,flying);
  if(e){r=e.r;why=e.why;}
  else if(t>=this.operationLimit){r='DEFEAT';why='Out of time, getting out';}
  if(!r)return;
  this.result=r;this.endReason=why;this.log('OUTBREAK',why+'.');
  return;
 }
 if(key==='lone'){if(out){r='VICTORY';why='Out of the town alive';}else if(allDown){r='DEFEAT';why='He did not make it';}}
 if(key==='demolish'){
  if(O.blownAt&&out&&!flying){r='VICTORY';why=(O.target.label||'The target')+' destroyed; '+out+' out by air';}
  /* (Stage 2, S.fuseOutModel; M5) Every man of the team out by air with the charge set and its fuse still burning is
     not a team lost: the charge goes when its fuse says, and then they have done it. Found at M5: the team lifted out
     unhurt 40-70 s before the bang, and the battle ended a defeat. */
  else if(allDown&&S.fuseOutModel&&S.fuseOutModel.on&&O.plantedAt!=null&&!O.blownAt&&out>0){}
  else if(allDown){r='DEFEAT';why=O.blownAt?'The target is down, and so is everybody who set it':'The team is lost';}
 }
 if(key==='rescue'){
  const need=Math.ceil(civ.length*M.need);
  if(O.lifted.civilians>=need&&!flying){r='VICTORY';why=O.lifted.civilians+' of '+civ.length+' people saved';}
  else if(civ.length-civDead<need){r='DEFEAT';why='Too many of the people are dead';}
  else if(allDown){r='DEFEAT';why=out?'Out by air with '+O.lifted.civilians+' of the '+civ.length+' people; '+need+' were needed':'The section is lost';}
 }
 if(key==='recover'){
  if(O.lifted.crew>=1&&!flying&&crew.every((u     )=>u.lifted||u.dead)){r='VICTORY';why='The crew are home ('+O.lifted.crew+' of 2)';}
  else if(crew.every((u     )=>u.dead||u.risen)){r='DEFEAT';why='The crew are dead';}
  else if(allDown&&!crew.some((u     )=>live(u))){r='DEFEAT';why=out?'Out by air without the crew':'Nobody is left to bring them home';}
 }
 if(key==='hold'){
  if(O.phase==='OUT'&&!flying&&O.helicopters.length&&O.helicopters.every((h     )=>h.state==='GONE')){r=out>=O.men*.5?'VICTORY':'DRAW';why='The relay sent; '+out+' of '+O.men+' out by air';}
  else if(team.length<O.men*.25&&!flying){r='DEFEAT';why='The platoon has been overrun';}
 }
 if(key==='nest'){
  if(O.nests.every((n     )=>!n.alive)){r='VICTORY';why='Every nest is burning';}
  else if(team.length<O.men*.3){r='DEFEAT';why='The company cannot go on';}
 }
 if(key==='evacuate'){
  const saved=O.lifted.civilians,need=Math.ceil(civ.length*M.need);
  if(O.phase==='OUT'&&WALKOUT.on){
   /* Living 1: out is anywhere along our edge; and after a long pull-back, those out are enough if they are half. */
   const edgeX=O.exit.x,home=team.filter((u     )=>Math.abs(u.x-edgeX)<WALKOUT.edge).length;
   const long=O.outAt!=null&&t-O.outAt>WALKOUT.after;
   if(!flying&&(team.length===0||home>=team.length*.8||long&&home>=team.length*WALKOUT.least)){r=saved>=need&&home>=team.length*.8?'VICTORY':'DRAW';
    why=saved+' of '+civ.length+' people lifted out; '+home+' of '+O.men+' walked out'+(home<team.length?', '+(team.length-home)+' cut off':'');}
  }
  else if(O.phase==='OUT'){
   const home=team.filter((u     )=>dist(u,O.exit)<30).length;
   if(!flying&&(team.length===0||home>=team.length*.8)){r=saved>=need?'VICTORY':'DRAW';why=saved+' of '+civ.length+' people lifted out; '+(team.length)+' of '+O.men+' walked out';}
  }
  if(!r&&team.length<O.men*.2){r='DEFEAT';why='The perimeter is overrun';}
 }
 if(!r&&t>=this.operationLimit){r=key==='hold'&&O.phase==='OUT'||key==='nest'&&O.nests.filter((n     )=>!n.alive).length>=2?'DRAW':'DEFEAT';why='Out of time';}
 if(!r)return;
 this.result=r;this.endReason=why;
 this.log('OUTBREAK',why+'.');
};

/* A dormant one standing in the next street is not a contact for a team going quietly: it is a thing to go round.
   The man still sees it — the route-finder is told (below) — but his section does not stop and fight it. */
const perceive=P.perceive;
if(perceive)P.perceive=function(u     ){
 const r=perceive.call(this,u);
 const O=this.outbreak;
 /* ...but he has seen it, and so has whoever is commanding him: it is drawn (gl-world.js counts `sighted`). */
 if(u&&u.sighted)u.sighted=null;
 if(O&&O.stealth&&u&&u.team===0&&!u.zombie&&u.seen&&u.seen.length&&u.roeOrder==='hold'){
  const kept       =[],quiet       =[];
  for(const id of u.seen){const e=this.entity(id);(e&&e.zombie&&e.zs&&e.zs.mode!=='HUNT'&&dist(e,u)>OB.reach?quiet:kept).push(id);}
  u.seen=kept;u.sighted=quiet.length?quiet:null;
 }
 /* The infected are not an enemy that shoots: a section that sees them does not go to ground in cover and return
    fire — there is nothing cover is for. It goes on, and each man stops to shoot what comes at him. (A contact the
    section already knows about is not a new one: ai-section.js reacts only to the new.) */
 /* Living 1: what the team has seen of them, and where, is what its route goes round (outbreakDanger). */
 if(O&&u&&u.team===0&&!u.zombie&&mindsOn()){
  const m=O.sightings||(O.sightings=new Map());
  for(const list of [u.seen,u.sighted])if(list)for(const id of list){const e=this.entity(id);if(e&&e.zombie)m.set(id,{x:e.x,y:e.y,t:this.time});}
 }
 if(O&&u&&u.team===0&&!u.zombie&&u.seen&&u.seen.length){
  const sec=this.sectionAI&&this.sectionAI[u.squad];
  if(sec&&sec.known)for(const id of u.seen){const e=this.entity(id);if(e&&e.zombie)sec.known.add(id);}
 }
 return r;
};
/* Nobody puts up an aid tent in an infected town, and the wounded are not dragged back the way the team came:
   they go where the way out is. */
const aidSite=P.aidSiteFor;
if(aidSite)P.aidSiteFor=function(team     ){if(this.outbreak&&team===0)return null;return aidSite.call(this,team);};
/* Where the team is making for now: the work while it is going in, the landing site when it is coming out. The
   wounded are gathered there — carried on with the team, not back the way it came. */
P.outbreakGoal=function(){
 const O=this.outbreak;if(!O)return null;
 const key=O.mission,room=(b     )=>{const r=b&&b.rooms&&b.rooms.length?b.rooms.slice().sort((a     ,c     )=>Math.hypot(a.cx-b.x,a.cy-b.y)-Math.hypot(c.cx-b.x,c.cy-b.y))[0]:null;return r?{x:r.cx,y:r.cy}:b;};
 /* Reckoning 6.7.2: called off, the way out first (the landing site itself, which the run to the aircraft knows by its
    identity, or our edge), so the wounded are gathered on it and carried. */
 if(O.abort&&S.wayOutModel&&S.wayOutModel.on===true)return O.abort.how==='air'?O.lz:O.exit;
 if(key==='lone'||O.phase==='OUT'&&key!=='evacuate'&&key!=='nest')return O.lz;
 if(key==='demolish')return room(O.target);
 if(key==='rescue')return O.gathered?O.lz:room(O.target);
 if(key==='recover')return O.crewFound?O.lz:O.crash;
 if(key==='hold')return O.relay;
 if(key==='evacuate')return O.square;
 return null;
};
const ccp=P.collectionPoint;
if(ccp)P.collectionPoint=function(team     ,near     ){
 const g=this.outbreak&&team===0?this.outbreakGoal():null;
 if(g)return{x:g.x,y:g.y};
 return ccp.call(this,team,near);
};
/* Where the infected are that ours could know about, as a cost on the ground, so a quiet team's route goes round
   them rather than past them. Rebuilt once a second. */
P.outbreakDanger=function(){
 const O=this.outbreak;if(!O||!O.stealth)return null;
 if(O.danger&&this.time<O.dangerAt)return O.danger;
 O.dangerAt=this.time+1;
 const C=4,w=Math.ceil(this.map.w/C),h=Math.ceil(this.map.h/C);
 const g=O.danger&&O.danger.length===w*h?O.danger.fill(0):new Float32Array(w*h);O.dangerW=w;
 const team=soldiers(this);
 /* Living 1: where the team has seen them lately, not where they are. */
 const believed     =mindsOn()?[]:null;
 if(believed&&O.sightings)for(const [id,s] of O.sightings){if(this.time-s.t>30){O.sightings.delete(id);continue;}believed.push(s);}
 for(const z of believed||this.units){
  if(!believed&&(!z.zombie||!z.alive))continue;
  let near=false;for(const s of team)if(Math.abs(s.x-z.x)<70&&Math.abs(s.y-z.y)<70){near=true;break;}
  if(!near)continue;
  const gx=Math.floor(z.x/C),gy=Math.floor(z.y/C);
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
   const x=gx+dx,y=gy+dy;if(x<0||y<0||x>=w||y>=h)continue;
   const d=Math.hypot(dx,dy)*C;if(d>11)continue;g[y*w+x]=Math.min(OB.dangerMax,g[y*w+x]+(d<6?3:1.2));
  }
 }
 O.danger=g;return g;
};
const routeCost=P.routeCost;
if(routeCost)P.routeCost=function(u     ,a     ,b     ,vehicle     ){
 const c=routeCost.call(this,u,a,b,vehicle);
 const O=this.outbreak;
 if(!O||!O.stealth||this._noDanger||!u||u.team!==0||u.zombie)return c;
 const g=this.outbreakDanger();if(!g)return c;
 return c+(g[Math.floor(b.y/4)*O.dangerW+Math.floor(b.x/4)]||0);
};
/* The same, as a number for the cell stepped into (Engine 6.0, operations.js). Prepared at the first edge priced, when
   the chain would first have asked, so the danger is rebuilt on the second it always was. */
if(routeCost)P.routeCost.layer={inner:routeCost,prepare(u     ,vehicle     ){
 const O=this.outbreak;
 if(!O||!O.stealth||this._noDanger||!u||u.team!==0||u.zombie)return null;
 const g=this.outbreakDanger();if(!g)return null;
 const dw=O.dangerW;
 return function(x     ,y     ){return g[Math.floor(y/4)*dw+Math.floor(x/4)]||0;};
}};
/* Round them if there is a way round; through them if there is not — a route the search could not find for the
   cost of going round is no reason to stand still. */
const pathTo=P.pathTo;
P.pathTo=function(u     ,target     ,vehicle     ,opts     ){
 const p=pathTo.call(this,u,target,vehicle,opts);
 if(p.length||this._noDanger||!this.outbreak||!this.outbreak.stealth||!u||u.team!==0)return p;
 this._noDanger=true;
 try{return pathTo.call(this,u,target,vehicle,opts);}finally{this._noDanger=false;}
};

/* Nobody here is beaten by having lost the other army's men — there is no other army — and no mission ends in a
   company's aftermath on a field it holds: it ends when the work is done, or cannot be. */
const breakOff=P.checkBreakOff;
if(breakOff)P.checkBreakOff=function(){if(this.outbreak)return;return breakOff.call(this);};
/* The posture rule weighs one army against another: here there is a team and the dead. And a team going quietly
   does not light the street it is in. */
const posture=P.updatePosture;
if(posture)P.updatePosture=function(){if(this.outbreak)return;return posture.call(this);};
const flare=P.sectionFlare;
if(flare)P.sectionFlare=function(sec     ){if(this.outbreak&&this.outbreak.stealth)return null;return flare.call(this,sec);};
const aftermathApplies=P.aftermathApplies;
if(aftermathApplies)P.aftermathApplies=function(){if(this.outbreak)return false;return aftermathApplies.call(this);};
/* Nobody surrenders to the infected, and nobody of theirs to us: the round-up model has nothing to do here. */
const surrender=P.resolveSurrender;
if(surrender)P.resolveSurrender=function(){if(this.outbreak)return;return surrender.call(this);};

/* There is no other army: the other side, in every report and readout, is the infected. */
const sideName=P.sideName;
if(sideName)P.sideName=function(team     ,form     ){if(this.outbreak&&team===1)return form==='short'?'Infected':'The infected';return sideName.call(this,team,form);};

/* For the interface. */
P.outbreakReport=function(){
 const O=this.outbreak;if(!O)return null;
 const M=O.M,civ=O.civilians.map((id     )=>this.unitById(id)).filter(Boolean);
 const alive=this.infectedAll().filter((u     )=>u.zombie&&u.alive);
 return{mission:O.mission,title:M.title,phase:O.phase,men:O.men,standing:soldiers(this).length,stage:O.stage||null,
  infected:alive.length,hunting:alive.filter((u     )=>u.zs&&u.zs.mode==='HUNT').length,alert:alive.filter((u     )=>u.zs&&u.zs.mode==='ALERT').length,
  civilians:civ.length,saved:O.lifted.civilians,civDead:civ.filter((u     )=>u.dead).length,out:O.lifted.soldiers,crew:O.lifted.crew,
  planted:O.planted,plant:M.plant,blown:!!O.blownAt,fuse:O.plantedAt!=null&&!O.blownAt?Math.max(0,Math.ceil(O.plantedAt+M.fuse-this.time)):null,
  held:O.held,hold:M.hold,nests:O.nests.map((n     )=>({name:n.name,alive:n.alive,burn:n.burn})),rose:O.rose,wave:O.wave,
  ...(O.rk?{abort:O.abort?{at:O.abort.at,by:O.abort.by,why:O.abort.why,how:O.abort.how}:null,rk:{pull:O.rk.pull||null,pulls:O.rk.pulls||0,ask:O.rk.ask||null,verdict:O.rk.verdict||null}}:{}),
  helicopters:O.helicopters.filter((h     )=>h.state!=='GONE').map((h     )=>({state:h.state,aboard:h.aboard,eta:h.state==='INBOUND'?Math.max(0,Math.ceil((h.arriveAt>this.time?h.arriveAt-this.time:0)+dist(h,h.lz)/((this.rotorById(h.rotor)||{type:{cruise:40}}).type.cruise))):null,
   wait:h.state==='DOWN'?Math.max(0,Math.ceil(h.downAt+h.wait-this.time)):null}))};
};
})(typeof globalThis!=='undefined'?globalThis:this);
