/* GENERATED from src/mode-pristan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the missions at Pristan: the core every mission hangs on (S.pristanMissions; sim.pristan). THE BOOK, THE
   BARGE and COLD WATER are files of their own, each registered here.

   THE IDEA. Three trades fought its jobs on the airfield of Over the river against a garrison awake at its posts from the
   first second, with its help coming by a timer. A mission at Pristan starts inside a night that is already going on: the
   garrison at its duties and the town asleep (Life, life.js), our side outside the place with what it believes of it and
   a plan made from that belief and nothing else (the planner, sof-plan.js). From then on nothing is scripted. This file is
   what every mission shares, so that a mission's own file holds only its own job:

     THE SETTINGS   S.pristanSettings(spec): every key the battle reads, pinned, so that a battle started from the page and
                    one started headless are the same battle (the layout, the scenario, the sides, the light, the fire
                    support, and the mission's knobs: which mission, which trade, the seed, the hour, the moon, the
                    weather, the season, the garrison's readiness, the town, what a man of theirs believes of his captors).
     THE SETUP      the skirmish's own men and vehicles cleared off the place; the night started at the mission's hour from
                    the map's record of the garrison and the town; the island's observation post manned (Life keeps the
                    posts its guard relieves, and nobody walks a relief out to an island: its two men keep their post all
                    night); then the mission's own setup (our force by trade, their assets), our side's starting picture
                    with the age of each thing in it, and the plan made from that picture.
     THE TURN       one engine system, every half second: the plan run, what their men who are not Life's see carried up
                    their chain, their patrol launch on its round, and the mission's own step.
     THE END        the mission's own verdict, never the skirmish's: a side that has lost half its men breaks off, and a
                    field with nobody of one side on it is lost, and neither is the measure of a raid. Else the
                    operation's clock, or first light for a mission that asks for it.
     THE TALLY      P.pristanTally(): the clock; our side's traffic as it reached us (who said it, how old the news was);
                    what we believe of theirs and how old that is; the mission's measures; and once it is over, the
                    debrief set beside the truth (Life's own record of the night).

   A MISSION registers with S.pristanMissions.register(key, def). def: {title, kind, weight, trade (its own), trades (the
   screen's order), hour (h after midnight), limit (s), dawn (s after civil twilight a raid must be gone by; optional),
   line (a sentence for the screen); life(st) -> Life's lifePeople spec (optional); setup(sim, M) -> the mission's own
   record (kept as M.job; the night, the island's post and our starting picture, M.believed, are there already);
   believed(sim, M, B) -> B (optional: the picture changed, once the mission's assets are made); plan(sim, M) -> the
   planner's spec (the core fills believed, hour and place if it leaves them out), or null for a mission that does without
   the planner; loaded(sim, M, plan) (optional: after the plan, before its men are loaded); step(sim, M, dt) (every half
   second, after the plan's turn); end(sim, M, atLimit) -> null, or {res: 'VICTORY'|'DRAW'|'DEFEAT', why} once it is over
   (asked twice a second; at the operation's clock atLimit is true and an answer is expected); tally(sim, M) -> its block
   of measures}. M is sim.pristan, the core's record of the battle; every function is called with the battle as `this`
   as well. The core gives the missions P.pristanMan, P.pristanSquad, P.pristanEvent, P.pristanClock, P.pristanFate,
   P.pristanOurs and P.pristanLaunch.

   S.pristanMissions.on is the switch (made by sof-plan.js, which loads first; this file adds to it and never replaces
   it). Nothing outside a battle whose settings ask for the scenario 'pristan' is touched. Figures are EST unless a source
   is named. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const PM=S.pristanMissions||(S.pristanMissions={on:true});
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('pristanMissions'))L.push('pristanMissions');}
const live=(sim     )=>PM.on!==false&&!!sim&&sim.scenario==='pristan'&&!!sim.pristan;
S.pristanOn=live;
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}return(h>>>0)/4294967296;}
const band=(b     ,...a       )=>b[0]+hash(...a)*(b[1]-b[0]);
const pad=(n     )=>String(n).padStart(2,'0');
const TWI=()=>(S.lifeModel&&S.lifeModel.twilight)||{nautical:4*3600+25*60,civil:5*3600+5*60,sunrise:5*3600+40*60};

Object.assign(PM,{
 missions:PM.missions||{},
 order:PM.order||[],
 /* The water and the air by the season (EST): the Vir at the thaw a degree or two over freezing with floes in it, five
    degrees a few weeks on; the night air a little over the water. */
 season:{thaw:{tempC:1.5,airC:2.5,label:'the thaw'},late:{tempC:5,airC:6,label:'late spring'}},
 /* What our side believes at the start, and how old each thing is (s): a post we know of has been seen on the imagery or
    reported by a source in the last day or so; most are known, not all (the share missed, EST); a dog is a source's word
    or a yard seen by day; the billets and the vehicle park are old knowledge that does not change; a light is last night's
    imagery; the launch's round is two nights of watching. What a post is believed to have to see with at night (each a
    chance, which the planner reckons with at a quarter or more: sof-plan.js look): a sentry what we know of their issue
    (goggles on few: the enemy's own share, factions.js nvg); an observation post more (EST .9: the post whose whole work
    is watching the river is where a line company puts what night sights it has), and a thermal sight now and then (EST .15:
    a handheld imager is a battalion's, lent out); nobody of theirs is believed to have a thermal sight at a gate. */
 belief:{postMiss:.15,opMiss:.35,postAge:[6*3600,30*3600],dogKnown:.45,dogAge:[24*3600,4*86400],billetAge:[20*86400,60*86400],
  parkAge:[8*3600,20*3600],lightAge:[18*3600,30*3600],launchAge:[36*3600,60*3600],kit:{op:{goggles:.9,thermal:.15}}},
 /* Their links, for what a man who is not Life's reports (life.js's own figures): a radio set, a field telephone, a voice
    to a post close by. */
 link:{radio:[6,12],phone:[15,30],voice:[2,5]},
 /* Their patrol launch: a round of the backwater every 40-70 minutes (EST), slow, its searchlight swept at each turn of
    the round for 20-40 s and held on anything its crew half makes out; out at half throttle with the light on once the
    garrison stands to. */
 launch:{every:[40*60,70*60],first:[0,55*60],sweep:[20,40],look:30,half:[.3,.9]},
 /* The end: looked at twice a second (the verdict stands once given); how long the core waits, once nobody of ours is
    left in it, before giving its own verdict: a mission without an end of its own, a minute; one with, long enough for
    what it may be waiting on (a fuse of a quarter of an hour, a hull settling) */
 endEvery:.5,goneWait:60,goneWaitOwn:1500,
 stats:{battles:0,ended:0,alarms:0,reports:0}
});
/* A mission, by its key. Registering a key again replaces it (as CinderEngine.system does). */
PM.register=function(key     ,def     ){
 if(!key||!def||typeof def.setup!=='function')throw new Error('S.pristanMissions.register needs a key and a def with setup()');
 def.key=key;PM.missions[key]=def;
 if(!PM.order.includes(key))PM.order.push(key);
 return def;
};

/* ---- the settings --------------------------------------------------------------------------------------------------- */

const DEF={mission:null,trade:null,enemy:'federation',seed:null,hour:null,moon:'dark',weather:'CLEAR',season:'thaw',readiness:'normal',town:'asleep',
 captorBelief:'uncertain'};
S.pristanDefaults=DEF;
S.pristanMissionList=()=>PM.order.map((k     )=>PM.missions[k]);
/* The light of an hour (s after midnight), as Life's clock turns it (life.js dayTurn). */
function lightAt(s     ){const T=TWI();s=((s%86400)+86400)%86400;return s>=T.sunrise&&s<18*3600?'day':s>=T.civil&&s<T.sunrise?'dusk':s>=19.5*3600||s<T.civil?'night':'dusk';}
S.pristanSettings=function(spec     ){
 const s={...DEF,...(spec||{})};
 const Mi=PM.missions[s.mission]||PM.missions[PM.order[0]]||null;
 if(Mi){s.mission=Mi.key;if(!s.trade||!S.trades||!S.trades[s.trade])s.trade=Mi.trade;if(s.hour==null)s.hour=Mi.hour;}
 if(s.hour==null)s.hour=3;
 /* every key the battle reads (operation-controls.js launchOperation sets these from the page's own selects) */
 return{mode:'skirmish',scenario:'pristan',compactLayout:'pristan',squads:2,mapSize:'small',environment:'barren',aiProfile:'tactical',
  timeOfDay:lightAt(s.hour*3600),weather:s.weather||'CLEAR',lighting:s.moon==='moonlit'||s.moon==='full'?'moonlit':'natural',nightSky:s.moon==='moonlit'||s.moon==='full'?'full':'none',
  /* our side's fire is the aircraft a mission brings (rotors, called by the controllers); theirs is Life's: the battery
     and the Choir, asked for by the duty officer (life.js holds the stock; a package here would be spent by
     fire-support.js's own directors on any cluster of reports) */
  fireSupport:'none',drones:0,armour:'none',transport:'none',obstacles:'none',vehicleLoadout:'varied',power:'seeded',grid:'seeded',
  /* the layout's biome is read before the layout exists (biomes.js), so it is said here */
  biome:'thaw',country:'off',fires:'normal',landingPrep:{},airborneHeld:0,
  /* the film's light (drawing only: free-cam.js, gl-world.js): the place is the point of these battles */
  filmLight:true,
  factions:['usa',s.enemy||'federation'],pristan:s};
};

/* ---- shared pieces for the missions ------------------------------------------------------------------------------------ */

/* The clock: seconds after midnight at battle time t. */
const todOf=(sim     ,t     )=>{const M=sim.pristan;return(((M?M.start:3*3600)+(t??sim.time))%86400+86400)%86400;};
const clockOf=(sim     ,t      )=>{const s=Math.floor(todOf(sim,t));return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60);};
P.pristanClock=function(t     ){return clockOf(this,t);};
P.pristanEvent=function(kind     ,text     ){
 const M=this.pristan;if(!M)return;
 M.events.unshift({t:Math.round(this.time),at:clockOf(this),kind,text});
 if(M.events.length>160)M.events.length=160;
 if(this.log)this.log('PRISTAN',clockOf(this)+' '+text);
};
P.pristanSquad=function(key     ,team     ,name     ,type     ){
 let q=this.squads.find((s     )=>s.key===key);
 if(!q){q={key,team,type:type||'ASSAULT',initial:0,index:this.squads.filter((s     )=>s.team===team).length,aggression:team?.85:1,flankSign:1,campaignName:name||key};this.squads.push(q);}
 return q;
};
/* A man of ours of a trade (trades.js tradeDress), in a section of the mission's. The roles the battle does not know as a
   weapon carry as riflemen (the interpreter, the breacher, the helmsman); the gun crews' gun is a machine gun. */
const BASE_ROLE     ={INTERP:'RIFLE',BREACHER:'RIFLE',HELM:'RIFLE',GUN:'MG'};
P.pristanMan=function(trade     ,role     ,key     ,at     ,k     ,opt     ){
 opt=opt||{};
 const q=this.pristanSquad(key,0,opt.name);
 const u=this.newInfantry(0,BASE_ROLE[role]||role,key,{x:clamp(at.x,2,this.map.w-2),y:clamp(at.y,2,this.map.h-2)});
 this.tradeDress(u,trade,role,k,opt);q.initial++;
 return u;
};
/* The island's observation post: two men of the garrison in their dugout at the island's north end, watching up the main
   channel, with a radio and a field telephone. They are not Life's (life.js relieves the posts its guard can walk to, and
   nobody walks to an island at night): they keep their post all night, watch, and report what they make out (below,
   sightings). An observation post's men do not give themselves away: they hold their fire until the garrison stands to or
   rounds come at them. */
P.pristanOp=function(){
 const M=this.pristan,O=this.pristanPlace&&this.pristanPlace.op;if(!M||!O)return null;
 const key='ISLAND OP',q=this.pristanSquad(key,1,O.name||'the island observation post','SUPPORT');
 const a=DM.atan2(O.face.y-O.y,O.face.x-O.x),men=[];
 for(let k=0;k<(O.men||2);k++){
  const s=k%2?1:-1,at=this.standable?this.standable({x:O.x+DM.cos(a+Math.PI/2)*s*.9,y:O.y+DM.sin(a+Math.PI/2)*s*.9}):{x:O.x,y:O.y};
  const u=this.newInfantry(1,'RIFLE',key,at);
  u.angle=a;u.facing=a;u.posture='crouch';u.stanceOrder='crouch';u.roe='hold';u.roeOrder='hold';u.manual=true;u.pristanOp=true;u.radio=!!O.radio;
  u.intent='The island\'s observation post: watching the main channel';
  men.push(u.id);q.initial++;
 }
 M.op={key,name:O.name||'the island OP',men,at:{x:O.x,y:O.y},face:{x:O.face.x,y:O.face.y},radio:!!O.radio,phone:!!O.phone,freed:false};
 return M.op;
};
/* Their patrol launch, at its mooring off the landing stage with its crew of four, on its round every so often
   (PM.launch). A mission that wants it on the water calls this in its setup; the core's turn runs it. It lies off the
   stage, not alongside: laid alongside a deck, a twelve-metre hull is set at the angle of the way in to it and its side
   lies over the deck's edge, and it can never be got off again (craft.js putIn; reported). */
P.pristanLaunch=function(opts     ){
 const M=this.pristan;if(!M||!this.rcLaunch)return null;
 opts=opts||{};
 const R=this.pristanPlace.river||{},pts=(opts.round||R.patrol||[]).map((p     )=>({x:p.x,y:p.y}));
 const stage=(this.rcLandings?this.rcLandings():[]).find((L     )=>L.key===(opts.mooring||'the landing stage'))||null;
 const moor=stage?{x:Math.round(stage.wx+(stage.wx-stage.x)*2.5),y:Math.round(stage.wy+(stage.wy-stage.y)*2.5)}:pts[pts.length-1]||{x:180,y:780};
 const c=this.rcLaunch('patrol',moor,{team:1,crew:4,callsign:opts.callsign||'LAUNCH',roe:'hold',light:false,angle:-Math.PI/2});
 if(!c)return null;
 const q=this.squads.find((s     )=>s.key===c.callsign);if(q)q.campaignName='the patrol launch';
 /* the round: from the point nearest its mooring up the backwater to the island's point, back down past the stage to the
    beaches below it, and home */
 const near=pts.length?pts.reduce((b     ,p     ,i     )=>Math.hypot(p.x-moor.x,p.y-moor.y)<Math.hypot(pts[b].x-moor.x,pts[b].y-moor.y)?i:b,0):0;
 const round=[];for(let i=near;i>=0;i--)round.push(pts[i]);for(let i=1;i<pts.length;i++)round.push(pts[i]);
 M.launch={id:c.id,callsign:c.callsign,state:'HOME',mooring:{x:c.x,y:c.y,stage:stage?stage.key:null},round,rounds:0,legs:0,lastK:-1,
  nextAt:band(PM.launch.first,M.seed,701),sweepUntil:-1,look:null,out:null,saw:[],hits:0,lost:null};
 this.rcHold(c,M.launch.mooring,{throttle:'idle'});
 return c;
};
/* Where a man of ours is: still in it (on his feet, down, or aboard something still here), out (off the map, or aboard a
   craft or an aircraft that has left it), dead, or taken. */
function fate(u     ){
 if(u.dead)return'dead';
 if(u.pw||u.surrendered)return'taken';
 if(u.extractedOff||u.aboardHost&&u.aboardHost.state==='GONE')return'out';
 return'in';
}
P.pristanFate=function(u     ){return fate(u);};
const ours=(sim     )=>sim.units.filter((u     )=>u.team===0&&!u.civilian);
P.pristanOurs=function(){return ours(this);};

/* ---- the picture we start with ----------------------------------------------------------------------------------------- */

/* What our side believes of the place at H, built from the truth by what an intelligence picture of such a place would
   hold and miss (PM.belief), each thing with its age. A mission may change it (def.believed). The planner reads only
   this (and, later, what our own men see and hear). */
function believedAt(sim     ,M     ){
 const Bf=PM.belief,seed=M.seed,L=sim.life,rec=sim.pristanPlace.life||{},out     ={posts:[],dogs:[],billets:[],vehicles:[],lights:[],craft:[],missed:{posts:0,dogs:0}};
 const Fn=S.factions&&S.factions[M.st.enemy||'federation'],issue=Fn&&Fn.kit&&Fn.kit.nvg!=null?Fn.kit.nvg:.3;
 const age=(b     ,...k       )=>Math.round(band(b,seed,...k));
 const posts=(L&&L.posts&&L.posts.length?L.posts:(rec.guard&&rec.guard.posts)||[]);
 posts.forEach((p     ,i     )=>{
  if(hash(seed,301,i)<Bf.postMiss){out.missed.posts++;return;}
  const q     ={key:p.key,name:p.name,x:p.x,y:p.y,age:age(Bf.postAge,302,i),kit:{goggles:issue,thermal:0}};
  if(p.light)q.light=true;
  out.posts.push(q);
  if(p.light)out.lights.push({x:p.light.x??p.x,y:p.light.y??p.y,r:30,label:'the searchlight at '+(p.name||'a post'),age:age(Bf.lightAge,303,i)});
 });
 const O=sim.pristanPlace.op;
 if(O){if(hash(seed,304)<Bf.opMiss)out.missed.posts++;else out.posts.push({key:O.key||'island',name:O.name||'the island OP',x:O.x,y:O.y,age:age(Bf.postAge,305),kit:{...Bf.kit.op}});}
 /* dogs: a source's word of some of them, a yard seen by day; the boatyard's and the fuel farm's are known (they bark at
    the river every night) */
 (sim.dogs||[]).forEach((d     ,i     )=>{
  const known=d.watch||d.garrison||hash(seed,311,i)<Bf.dogKnown;
  if(!known){out.missed.dogs++;return;}
  out.dogs.push({x:Math.round(d.x),y:Math.round(d.y),label:d.watch?'a dog loose in the boatyard':d.garrison?'the fuel farm\'s dog':'a yard dog',age:age(Bf.dogAge,312,i)});
 });
 /* the billets: the barracks, the school's platoon, the battery's gunners */
 const BK=rec.barracks||{};
 for(const [i,bl] of (BK.billets||[]).entries())if(bl.b!=null)out.billets.push({b:bl.b,label:i===0?'the barracks':'the billet in the school',age:age(Bf.billetAge,321,i)});
 const BT=rec.battery||{};
 if(BT.billet&&BT.billet.b!=null)out.billets.push({b:BT.billet.b,label:'the battery\'s billet',age:age(Bf.billetAge,322)});
 const V=rec.vehicles&&rec.vehicles.park;
 if(V)out.vehicles.push({x:V.x,y:V.y,label:'the lorries in the vehicle park',age:age(Bf.parkAge,331)});
 /* the work's lamps, from last night's imagery (the barge was loading then too) */
 const W=rec.work;
 if(W&&W.lamps)W.lamps.forEach((l     ,i     )=>out.lights.push({x:l.x,y:l.y,r:25,label:'a hooded lamp on the quay',age:age(Bf.lightAge,341,i)}));
 return out;
}
/* Their launch, where a mission has put it on the water: two nights of watching its round. */
function launchBelief(sim     ,M     ,B     ){
 const K=M.launch;if(!K||!B)return;
 B.craft.push({kind:'patrol',crew:4,name:'their patrol launch at its mooring',label:'their patrol launch: a round of the backwater every hour or so, its searchlight now and then',
  x:Math.round(K.mooring.x),y:Math.round(K.mooring.y),every:[40,70],age:Math.round(band(PM.belief.launchAge,M.seed,351))});
}

/* ---- the battle --------------------------------------------------------------------------------------------------------- */

const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 if(PM.on===false||!S.settings||S.settings.scenario!=='pristan'||!this.pristanPlace)return;
 const st={...DEF,...(S.settings.pristan||{})};
 const def=PM.missions[st.mission]||PM.missions[PM.order[0]];
 if(!def)return;
 this.scenario='pristan';
 st.mission=def.key;
 if(!st.trade||!S.trades||!S.trades[st.trade])st.trade=def.trade;
 if(st.hour==null)st.hour=def.hour??3;
 PM.stats.battles++;
 const seed=((st.seed!=null?st.seed:(this.operationSeed||this.seed||1))>>>0)||1;
 /* the field: nothing of the skirmish's own. Every man from here on is made by newInfantry, whose id is his place in the
    list (unitById reads it so), and Life's rows, the craft's seats and the plan's elements hold those ids. */
 this.units=[];this.squads=[];this.vehicles=[];this.transports=[];this.tank=null;this.rotors=[];this.riverCraft=[];
 const M     =this.pristan={st,mission:def.key,def,title:def.title||def.key,trade:st.trade,seed,start:Math.round(st.hour*3600),
  events:[],job:null,plan:null,believed:null,sightings:[],pending:[],seenKeys:{},launch:null,op:null,limit:0,ended:null,tally:null,checkAt:0,
  firstSeen:null,firstHalf:null,alarmSeen:null,allGone:null,idsOk:true};
 /* Thirty steps a second whatever is on the field. battle-scale.js chooses sixty below 150 men and looks again every ten
    seconds; a night here can go from fifty men to two hundred in a minute as the garrison wakes, and the lower town's
    relief makes a sight line ten to twenty times dearer than the upper town's (B1's measure). It is pinned by never
    letting battle-scale.js look again: sim.bigBattle would pin it too, but campaign-tasks.js takes that for a
    battalion's set piece and fails on it (A5). */
 this.stepSeconds=1/30;this._stepCheckAt=1e9;
 /* the operation's clock; a raid that must be gone by first light asks for it (def.dawn: s after civil twilight) */
 this.operationLimit=def.limit||2700;
 if(def.dawn!=null){const left=((TWI().civil+def.dawn-M.start)%86400+86400)%86400;if(left>0&&left<this.operationLimit)this.operationLimit=left;}
 M.limit=this.operationLimit;
 this.pathBudget=Math.max(this.pathBudget||0,20000);
 /* the cathedral and the market hall are cleared by the drill's own look (coverage.js), as the airfield's halls are */
 this.coverHallCells=4000;
 /* the water and the night air by the season, before anybody is dressed (trades.js reads it for the boat crews' and the
    pararescuemen's drysuits) */
 const W=PM.season[st.season]||PM.season.thaw;
 this.coldWater={tempC:W.tempC,airC:W.airC,wind:this.wind?Math.round(Math.hypot(this.wind.x||0,this.wind.y||0)*10)/10:2,season:st.season};
 if(this.sofTradesBegin)this.sofTradesBegin();
 /* the night: the map's record of the garrison and the town, at the mission's hour, with its readiness and its town */
 if(this.lifeStart&&this.pristanPlace.life&&S.lifeModel&&S.lifeModel.on!==false){
  this.lifeStart({...this.pristanPlace.life,hour:st.hour,seed,readiness:st.readiness,town:st.town});
  this.lifePeople(def.life?def.life.call(this,st)||{}:{});
 }
 this.pristanOp();
 /* our side's picture at H (the mission's setup may read it: where a known post is, a boat is put off on the far side) */
 M.believed=believedAt(this,M);
 /* the mission's own: our force by trade, their assets */
 M.job=def.setup.call(this,this,M)||{};
 launchBelief(this,M,M.believed);
 if(def.believed)M.believed=def.believed.call(this,this,M,M.believed)||M.believed;
 /* the plan, from that picture */
 const spec=def.plan?def.plan.call(this,this,M):null;
 if(spec&&this.sofPlan){
  if(!spec.believed)spec.believed=M.believed;
  if(spec.hour==null)spec.hour=st.hour;
  if(!spec.place)spec.place=this.pristanPlace;
  M.plan=this.sofPlan(spec);
  if(def.loaded)def.loaded.call(this,this,M,M.plan);
  this.sofLoad(M.plan);
 }
 /* the ids are the list's places already (above); a mismatch would cut every record above from its men, so it is
    checked here, not renumbered */
 M.idsOk=this.units.every((u     ,i     )=>u.id===i);
 if(!M.idsOk&&this.log)this.log('PRISTAN','A man\'s id is not his place in the list: the records of the night will not find him.');
 if(this.resetCommandNet)this.resetCommandNet();
 if(CinderSim.menMoved)CinderSim.menMoved();
 /* the raid's first turn now, so that our company's planner hands its sections the plan's tasks from the first step */
 if(M.plan&&this.sofRun)this.sofRun(M.plan);
 const T=S.trades&&S.trades[st.trade];
 this.pristanEvent('start',(def.title||def.key)+' at '+clockOf(this,0)+': '+(T?T.unit:st.trade)+'. '+(def.line||''));
};

/* ---- the turn ----------------------------------------------------------------------------------------------------------- */

/* The link a man of theirs reports by: a post's telephone, a radio, a voice to someone near. */
function linkOf(sim     ,u     ,M     ){
 if(M.op&&M.op.men.includes(u.id))return M.op.radio?'radio':'phone';
 if(u.rcCraft!=null)return'radio';
 const L=sim.life,p=L&&u.lifeState&&u.lifeState.pid>=0?L.people[u.lifeState.pid]:null;
 if(p&&p.post&&u.lifeState.duty==='post'){const post=L.posts.find((q     )=>q.key===p.post);return post&&post.phone?'phone':'radio';}
 if(p&&p.role==='patrol')return'radio';
 return u.radio?'radio':'voice';
}
function whoOf(sim     ,u     ,M     ){
 if(M.op&&M.op.men.includes(u.id))return M.op.name;
 if(u.rcCraft!=null){const c=sim.rcById(u.rcCraft);return'the crew of '+(c&&c.team===1&&M.launch&&c.id===M.launch.id?'their launch':'a boat');}
 const L=sim.life,p=L&&u.lifeState&&u.lifeState.pid>=0?L.people[u.lifeState.pid]:null;
 if(p&&p.post&&u.lifeState.duty==='post'){const post=L.posts.find((q     )=>q.key===p.post);return'the sentry at '+(post?post.name:p.post);}
 if(p)return({patrol:'the patrol',chief:'the chief of the guard',corporal:'the corporal of the guard',guard:'a man of the guard',gunner:'a gunner',officer:'an officer'}       )[p.role]||'a soldier';
 return'a soldier';
}
/* What their men see of ours that Life does not carry up their chain itself: a boat of ours a man of theirs has made out
   (life.js reads the men a man sees; craft.js keeps a boat seen apart from a man's memory, in rcSpotted and seenBy, so
   that his section does not lay its fire on the river bed); and anything the men who are not Life's see (the island's
   observation post, the launch's crew). Each is put to Life as he has it (life.js lifeReport), as sure as he is of it (the
   battle's own certainty): a shape half made out on the water is a report that becomes a look, or suspicion, by the
   garrison's own rules, and the alarm only when the enemy is made out or two reports agree; Life keeps a man from saying
   the same thing twice. (Before Life could be told so, every first sighting was taken to the guardroom as the enemy, and
   a shape half seen raised the alarm.) The first plain sighting of ours is the truth's measure of when we were seen, the
   first half sighting of when something of ours was first made out, whatever our side believes. */
function sightings(sim     ,M     ){
 if(sim.lifeReport&&sim.life)return lifeSightings(sim,M);
 const now=sim.time,L=sim.life;
 const add=(u     ,key     ,what     ,at     ,kind     )=>{
  if(!u||M.seenKeys[key]!=null)return;
  M.seenKeys[key]=now;
  const via=linkOf(sim,u,M),delay=band(PM.link[via]||PM.link.voice,M.seed,u.id,Math.floor(now),811);
  const r={t:Math.round(now*10)/10,at:clockOf(sim),by:u.id,who:whoOf(sim,u,M),what,kind,x:Math.round(at.x),y:Math.round(at.y),via,due:now+delay,done:false,arrived:null,raised:false};
  M.sightings.push(r);M.pending.push(r);PM.stats.reports++;
  if(!M.firstSeen)M.firstSeen=r;
  sim.pristanEvent('seen',r.who+' makes out '+what+' ('+(via==='voice'?'a shout':'by '+via)+' to the guardroom).');
 };
 for(const c of sim.riverCraft||[]){
  if(c.state==='GONE'||c.state==='SUNK')continue;
  if(c.team===0){
   const s=c.seenBy&&c.seenBy[1];
   if(s&&now-s.t<1){const v=sim.unitById(s.by);if(v&&!v.civilian&&v.team===1)add(v,'boat:'+c.id+':'+v.id,(c.kind==='socr'?'a gunboat':'a boat')+' on the backwater, men in it',{x:c.x,y:c.y},'boat');}
  }else if(c.team===1){
   let crew=null;for(const q of c.seats){if(q.id==null)continue;const u=sim.unitById(q.id);if(u&&!u.dead&&!u.incapacitated){crew=u;break;}}
   if(!crew)continue;
   for(const id of c.seesCraft||[]){const o=sim.rcById(id);if(o&&o.team===0)add(crew,'boat:'+o.id+':'+c.id,(o.kind==='socr'?'a gunboat':'a boat')+' on the backwater',{x:o.x,y:o.y},'boat');}
   for(const id of c.sees||[]){const v=sim.unitById(id);if(v&&v.team===0)add(crew,'man:'+v.id+':'+c.id,v.swimmer?'a swimmer':'a man',{x:v.x,y:v.y},'man');}
  }
 }
 for(const u of sim.units){
  if(u.team!==1||!u.alive||u.lifeState||u.civilian||u.aboardHost)continue;
  for(const id of u.seen||[]){const v=sim.unitById(id);if(v&&v.team===0&&v.alive)add(u,'man:'+v.id+':'+u.id,v.swimmer?'a swimmer':'an armed man',{x:v.x,y:v.y},'man');}
 }
 for(const r of M.pending){
  if(r.done||now<r.due)continue;
  r.done=true;r.arrived=Math.round(now);
  if(L&&!L.alarm&&sim.lifeAlarm){sim.lifeAlarm(r.who+' reports '+r.what,{x:r.x,y:r.y},r.who);r.raised=true;PM.stats.alarms++;}
 }
 if(M.pending.length>40)M.pending=M.pending.filter((r     )=>!r.done);
 if(L&&L.alarm&&!M.alarmSeen)M.alarmSeen={t:Math.round(L.alarm.t),at:clockOf(sim,L.alarm.t),why:L.alarm.why,by:L.alarm.by};
}
function lifeSightings(sim     ,M     ){
 const now=sim.time,L=sim.life;
 const put=(u     ,what     ,at     ,sure     ,key     )=>{
  if(!u||!(sure>=.3))return;
  /* half made out, he says what he has (Life's words: a shape on the water, a figure); made out, what he saw */
  const r=sim.lifeReport(u,sure>=.9?what:{...what,text:undefined},at,sure);
  if(!r)return;
  const man=u.seats&&u.T?null:u;
  const rec={t:Math.round(now*10)/10,at:clockOf(sim),by:man?man.id:null,who:man?whoOf(sim,man,M):'the crew of '+(M.launch&&u.id===M.launch.id?'their launch':'a boat'),
   what:r.what,kind:r.kind,x:Math.round(at.x),y:Math.round(at.y),via:r.via,sure:Math.round(sure*100)/100,
   atGuard:Math.round(r.atGuard),atHq:Math.round(r.atHq),done:true,arrived:Math.round(r.atGuard),raised:false};
  M.sightings.push(rec);PM.stats.reports++;
  if(sure>=.9&&!M.firstSeen)M.firstSeen=rec;
  if(!M.firstHalf)M.firstHalf=rec;
  if(M.seenKeys[key]==null){M.seenKeys[key]=now;sim.pristanEvent('seen',rec.who+' '+(sure>=.9?'makes out ':'half makes out ')+rec.what+' ('+(rec.via==='voice'?'a shout':'by '+rec.via)+' to the guardroom).');}
 };
 const firing=(o     )=>now-(o.shotAt??-99)<3;
 /* our craft, as the men of theirs make them out (lookAtCraft's certainty, in each man's rcSpotted) */
 for(const v of sim.units){
  if(v.team!==1||!v.alive||v.civilian||v.aboardHost||!v.rcSpotted)continue;
  for(const c of sim.riverCraft||[]){
   if(c.team!==0||c.state==='GONE'||c.state==='SUNK')continue;
   const k=v.rcSpotted[c.id];if(!(k>=.3))continue;
   put(v,{text:(c.kind==='socr'?'a gunboat':'a boat')+' on the backwater, men in it',kind:'boat',firing:firing(c)},{x:c.x,y:c.y},k,'boat:'+c.id+':'+v.id);
  }
 }
 /* their craft's crews, as they make ours out (c.spotted): a boat, a man, a swimmer's head */
 for(const c of sim.riverCraft||[]){
  if(c.team!==1||c.state==='GONE'||c.state==='SUNK'||!c.spotted)continue;
  for(const [id,k] of c.spotted){
   if(!(k>=.3))continue;
   const o=typeof id==='string'?sim.rcById(id):sim.unitById(id);if(!o||o.team!==0)continue;
   if(o.seats&&o.T)put(c,{text:(o.kind==='socr'?'a gunboat':'a boat')+' on the backwater',kind:'boat',firing:firing(o)},{x:o.x,y:o.y},k,'boat:'+o.id+':'+c.id);
   else if(o.alive)put(c,{text:o.swimmer?'a swimmer':'a man',kind:'man',firing:firing(o)},{x:o.x,y:o.y},k,'man:'+o.id+':'+c.id);
  }
 }
 /* the men Life does not run (the island's post): our men in their sight, as sure as they are */
 for(const u of sim.units){
  if(u.team!==1||!u.alive||u.lifeState||u.civilian||u.aboardHost||!u.spotted)continue;
  for(const id in u.spotted){
   const k=u.spotted[id];if(!(k>=.3))continue;
   const v=sim.unitById(+id);if(!v||v.team!==0||!v.alive)continue;
   put(u,{text:v.swimmer?'a swimmer':'an armed man',kind:'man',firing:firing(v)},{x:v.x,y:v.y},k,'man:'+v.id+':'+u.id);
  }
 }
 if(L.alarm&&!M.alarmSeen){M.alarmSeen={t:Math.round(L.alarm.t),at:clockOf(sim,L.alarm.t),why:L.alarm.why,by:L.alarm.by};
  for(const r of M.sightings)if(r.atGuard<=L.alarm.t+1&&r.t<=L.alarm.t)r.raised=true;}
}
/* The island's post: holding its fire until the garrison stands to or rounds come at it. */
function opStep(sim     ,M     ){
 const O=M.op;if(!O||O.freed)return;
 const L=sim.life,men=O.men.map((id     )=>sim.unitById(id)).filter((u     )=>u&&u.alive);
 if(L&&L.alarm||men.some((u     )=>(u.suppression||0)>.3||u.lastHit&&sim.time-u.lastHit.time<2)){
  O.freed=Math.round(sim.time);for(const u of men){u.roe='free';u.roeOrder=null;}
  sim.pristanEvent('op',O.name+' is free to fire'+(L&&L.alarm?': the garrison has stood to':': rounds are coming at it')+'.');
 }
}
/* The launch: moored with its engine off; its round when its hour comes, slow, the light swept at each turn of the round
   and held on what its crew half makes out; home again. When the garrison stands to it goes out at half throttle with its
   light on and its gun free, round the whole backwater, until it is sunk or the night is over. */
function launchStep(sim     ,M     ){
 const K=M.launch;if(!K)return;
 const c=sim.rcById(K.id);
 if(!c||c.state==='SUNK'||c.state==='GONE'){if(c&&K.lost==null){K.lost=Math.round(sim.time);sim.pristanEvent('launch',K.callsign+' is '+(c.state==='SUNK'?'sunk':'gone')+'.');}return;}
 const now=sim.time,L=sim.life,F=PM.launch;
 if(c.hitsTaken>K.hits){K.hits=c.hitsTaken;if(c.roe==='hold'){sim.rcRoe(c,'free');sim.pristanEvent('launch',K.callsign+' is hit, and fires back.');}}
 if(L&&L.alarm&&K.state!=='OUT'){
  K.state='OUT';K.out=Math.round(now);sim.rcRoe(c,'free');
  sim.rcPatrol(c,K.round,{throttle:'half',light:true});
  sim.pristanEvent('launch',K.callsign+' casts off at half throttle, its searchlight on and its gun free: the garrison has stood to.');
  return;
 }
 if(K.state==='OUT'){if(c.light&&!c.light.on)sim.rcLight(c,true);return;}
 if(K.state==='HOME'){
  if(now>=K.nextAt){
   K.state='ROUND';K.rounds++;K.legs=0;K.lastK=-1;
   sim.rcPatrol(c,K.round,{throttle:'slow',light:false});
   sim.pristanEvent('launch',K.callsign+' goes out on its round of the backwater.');
  }
  return;
 }
 /* on its round */
 const t=c.task;
 if(t&&t.kind==='patrol'&&t.k!==K.lastK){
  K.lastK=t.k;K.legs++;
  if(K.legs>K.round.length){
   K.state='HOME';K.nextAt=now+band(F.every,M.seed,702,K.rounds);
   sim.rcHold(c,K.mooring,{throttle:'idle'});
   sim.rcLight(c,false);
   sim.pristanEvent('launch',K.callsign+' is back from its round.');
   return;
  }
  /* a sweep with the light where the round turns: up and down the banks */
  if(K.legs>1)K.sweepUntil=now+band(F.sweep,M.seed,703,K.rounds*31+K.legs);
 }
 /* something half made out: the light held on it */
 let half=null;
 for(const [id,k] of c.spotted||[]){if(k>=F.half[0]&&k<F.half[1]){const o=typeof id==='string'?sim.rcById(id):sim.unitById(id);if(o&&o.team!==c.team){half=o;break;}}}
 if(half){K.look={x:half.x,y:half.y,until:now+F.look};if(!K.saw.includes(half.id))K.saw.push(half.id);}
 const look=K.look&&now<K.look.until?K.look:null;
 const want=!!look||now<K.sweepUntil;
 if(want&&c.light&&(!c.light.on||look&&!c.light.fix))sim.rcLight(c,true,look?{at:look}:null);
 else if(!want&&c.light&&c.light.on)sim.rcLight(c,false);
}
if(typeof CinderEngine!=='undefined'&&CinderEngine.system)CinderEngine.system({
 name:'pristan.mission',
 reads:['units','riverCraft','rotors','life','sof'],writes:['pristan','sof','riverCraft.orders'],
 every:.5,
 after:['life.alarm','life.hq','rc.eyes','rc.guns','rc.hull','rotors.water','jtac.work','sof.lead'],
 when:live,
 run(sim     ,dt     ){
  const M=sim.pristan;
  if(M.ended)return;
  if(M.plan&&sim.sofRun)sim.sofRun(M.plan);
  sightings(sim,M);
  opStep(sim,M);
  launchStep(sim,M);
  if(M.def.step)M.def.step.call(sim,sim,M,dt);
 }
});

/* ---- the end ------------------------------------------------------------------------------------------------------------ */

/* A mission is decided by its own measure: not by the battle's rule that a side which has lost much of itself breaks off
   (Life's men parked asleep count as lost to it), nor handed to the aftermath (mode-trades.js does the same). */
for(const k of ['checkBreakOff','checkCulmination']){const b0=P[k];if(b0)P[k]=function(...a       ){if(live(this))return;return b0.apply(this,a);};}
{const b0=P.aftermathApplies;if(b0)P.aftermathApplies=function(){return live(this)?false:b0.call(this);};}
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 if(!live(this))return baseResolve?baseResolve.call(this,dt):undefined;
 const M=this.pristan;
 /* decided once: the page may look again after the end, and the verdict stands */
 if(M.ended){this.result=this.result||M.ended.res;return;}
 if(this.result||this.time<M.checkAt)return;
 M.checkAt=this.time+PM.endEvery;
 const atLimit=this.time>=this.operationLimit;
 let v=M.def.end?M.def.end.call(this,this,M,atLimit):null;
 if(!v&&atLimit)v={res:'DRAW',why:'The operation\'s clock ran out at '+clockOf(this)};
 if(!v){
  /* the core's own last word: nobody of ours left in it, and the mission has said nothing for a minute since */
  const all=ours(this);
  if(all.length&&all.every((u     )=>fate(u)!=='in')){if(M.allGone==null)M.allGone=this.time;if(this.time-M.allGone>(M.def.end?PM.goneWaitOwn:PM.goneWait))v={res:all.some((u     )=>fate(u)==='out')?'DRAW':'DEFEAT',why:'Nobody of ours is left in it'};}
  else M.allGone=null;
 }
 if(v){
  this.result=v.res;this.endReason=v.why;M.ended={res:v.res,why:v.why,t:Math.round(this.time),at:clockOf(this)};PM.stats.ended++;
  this.pristanEvent('end',v.why+'.');
  this.pristanTally();
 }
};

/* ---- the tally ---------------------------------------------------------------------------------------------------------- */

/* What we believe of theirs, now: the starting picture aged, and what our own side has made out since (the company's
   picture, each report with its time) and heard in the last minute. */
function beliefNow(sim     ,M     ){
 const B=M.believed||{},now=sim.time,ages=(list     )=>{const a=(list||[]).map((x     )=>(x.age||0)+now);return a.length?{n:a.length,newest:Math.round(Math.min(...a)),oldest:Math.round(Math.max(...a))}:{n:0};};
 const seen=(sim.picture?sim.picture(0)||[]:[]).filter((r     )=>r&&r.x!=null&&r.time!=null);
 return{posts:ages(B.posts),dogs:ages(B.dogs),billets:ages(B.billets),vehicles:ages(B.vehicles),lights:ages(B.lights),craft:ages(B.craft),
  seen:{n:seen.length,newest:seen.length?Math.round(now-Math.max(...seen.map((r     )=>r.time))):null,oldest:seen.length?Math.round(now-Math.min(...seen.map((r     )=>r.time))):null},
  heard:sim.lifeHeard?sim.lifeHeard(null,now-60).length:0};
}
/* For the panel, the tests and the gallery. Returns (and keeps, as sim.pristan.tally) the record below; once the battle is
   over it carries the debrief, set beside the truth. */
P.pristanTally=function(){
 const M=this.pristan;if(!M)return null;
 const now=this.time,def=M.def,X=this.sof,L=this.life,T=S.trades&&S.trades[M.trade];
 const all=ours(this),f={in:0,out:0,dead:0,taken:0};for(const u of all)f[fate(u)]++;
 const theirs=this.units.filter((u     )=>u.team===1&&!u.civilian);
 const out     ={mission:M.mission,title:M.title,trade:M.trade,label:T?T.label:M.trade,start:clockOf(this,0),clock:clockOf(this),time:Math.round(now),limit:M.limit,
  phase:M.plan?M.plan.phase:null,result:this.result||null,why:M.ended?M.ended.why:null,
  ours:{men:all.length,...f,hurt:all.filter((u     )=>!u.dead&&u.wounds&&u.wounds.length).length},
  theirs:{units:theirs.length,dead:theirs.filter((u     )=>u.dead).length,down:theirs.filter((u     )=>!u.dead&&u.incapacitated).length,taken:theirs.filter((u     )=>u.pw).length},
  traffic:X?X.traffic.slice(-14).map((l     )=>({at:l.at,source:l.source,what:l.what,age:l.age,old:Math.round(now-l.t+l.age),kind:l.kind})):[],
  believed:beliefNow(this,M),
  seen:{first:M.firstSeen?{at:M.firstSeen.at,t:M.firstSeen.t,who:M.firstSeen.who,what:M.firstSeen.what}:null,half:M.firstHalf?{at:M.firstHalf.at,t:M.firstHalf.t,who:M.firstHalf.who,what:M.firstHalf.what,sure:M.firstHalf.sure}:null,reports:M.sightings.length,alarm:M.alarmSeen},
  measures:def.tally?def.tally.call(this,this,M):null};
 if(M.ended){
  const lt=L&&this.lifeTally?this.lifeTally():null;
  out.debrief={plan:M.plan&&this.sofSays?this.sofSays(M.plan):[],sof:M.plan&&this.sofTally?this.sofTally(M.plan):null,
   truth:lt?{alarm:lt.alarm,woken:lt.woken,wokenBy:lt.wokenBy,reports:lt.reports,turnout:lt.turnout,fires:lt.fires,help:lt.help,harm:lt.harm,drone:lt.drone,dogs:lt.dogs}:null,
   night:L?L.events.slice(-60).map((e     )=>({at:e.at||clockOf(this,e.t),t:Math.round(e.t),text:e.text,kind:e.kind})):[],
   sightings:M.sightings.map((r     )=>({at:r.at,who:r.who,what:r.what,via:r.via,sure:r.sure,arrived:r.arrived,raised:r.raised})),
   launch:M.launch?{rounds:M.launch.rounds,out:M.launch.out,lost:M.launch.lost,saw:M.launch.saw.length}:null,
   cold:this.coldTally?this.coldTally():null,med:this.sofMedTally?this.sofMedTally():null,events:M.events.slice(0,40)};
 }
 M.tally=out;
 return out;
};
})();
