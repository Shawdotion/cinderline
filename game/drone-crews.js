/* GENERATED from src/drone-crews.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drone Crews 4.7 — the men who fly them, on the field, and what is done about them.

   Until now a side's drones came from nowhere: launched forty-five metres off the edge of the map, as many as the
   setting said, for as long as the battle lasted, by nobody. A drone is two or three men, a case of kit and an
   antenna, and the men are the thing to kill.

   THE CREWS. Each is its own small team, at the back of its side's ground, under a roof or under trees:

     RECONNAISSANCE   a pilot and an observer. Two quads (one up, one spare), batteries for the day. The picture goes
                      to the company commander's tablet (drones.js), which is what most of the drone war is.
     BOMBER           a pilot and a loader. A heavier quad, a box of grenades; up, drop, home, reload, up again.
     FPV              a pilot in his goggles, a navigator beside him watching the reconnaissance picture and the
                      ground round them both, and a technician fitting the next warhead while this one flies. An FPV
                      launched is gone: the crew has what it brought, six or so for a day.

   How many crews a side has follows the DRONES setting and its army's habits; what each has with it follows its
   army's supply. The fixed-wing reconnaissance drone is the one exception: it is the brigade's, launched from a
   catapult tens of kilometres back, and its crew is not on any company's field. In a landing, the force coming in
   from the sea flies its drones from the ships.

   THE CYCLE. The technician (or the loader, or the observer) gets the next one ready — a battery, a warhead armed,
   the video checked — while the last one flies: half a minute for a quad's battery, a minute or two for an FPV. The
   pilot flies one at a time. A quad comes home when its battery says so and lands where it took off; the crew swaps
   the battery and it goes again. A bomber comes home to be loaded. An FPV that finds nothing comes back if it can.

   THE PILOT is the drone's link. Hit, pinned, running, or with his antenna down, and the link goes with him: a quad
   flies itself home, as they are built to; an FPV, its pilot gone from the goggles, flies on into the ground. While
   he flies an FPV he sees what it sees and nothing round him — his navigator is his eyes — and he holds his fire.

   BEING FOUND. A pilot's controller transmits for as long as he is flying, and an army that has direction-finders
   — a set with the company and the battalion's own — gets a bearing on it from more than one place, and after a
   minute or two of it, a fix: where the antenna is, give or take a few metres. A crew that keeps its antenna on a
   cable twenty metres off has the fix put on the antenna, not on them. A commercial quad still broadcasts its pilot's
   position for anybody with the receiver to read, within seconds of its launch. A fibre-optic FPV transmits nothing.
   And a quad coming home leads whoever is watching it to where it lands.

   WHAT IS DONE ABOUT IT. A fix is in the company commander's picture, and it is a target like no other: the mortars
   are called onto it, and the side's own FPVs and bombers go for it. A crew moves — packs up, carries everything to
   another site, puts the antenna up again, minutes in all — after so many sorties from one place, when rounds land
   near it, or when an enemy drone has sat over it; and moving is minutes nothing flies.

   Figures — times, stocks, how long a fix takes — are plausible values from what crews and the people who hunt them
   have described, chosen to order these things correctly against one another, not measurements. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const DR=S.droneModel;if(!DR)return;

const CREW     ={
 /* Crews a side has by the DRONES setting (0 to 3): reconnaissance, bomber, FPV. A swarm (4, a side's own: The draw
    7.11) is a side whose drones are its main arm: three crews looking, two dropping and four flying FPVs. */
 crews:[[0,0,0],[1,0,0],[1,1,1],[2,1,2],[3,2,4]],
 jobs:{isr:['pilot','observer'],drop:['pilot','loader'],fpv:['pilot','navigator','technician']},
 /* What a crew brings for the day, before its army's supply. */
 stock:{isr:{airframes:2,batteries:6,munitions:0},drop:{airframes:2,batteries:8,munitions:14},fpv:{airframes:6,batteries:6,munitions:6}},
 /* Seconds to get the next one ready; longer for a man doing it on his own. */
 prep:{isr:[30,50],drop:[55,95],fpv:[70,140]},alone:1.7,
 /* Seconds of flight on a battery, loaded; it starts home on what is left. */
 endurance:{isr:1500,drop:900,fpv:480},reserve:.85,
 climb:.8,                    // of its height, climbed over the crew before a quad goes anywhere
 charge:900,                  // seconds the crew's generator takes to put a battery back
 /* Where it sits: metres in from its own edge of the field; the antenna's cable run; apart from the next crew. */
 site:{from:[5,18],cable:[12,22],spacing:30,clear:14},
 /* The pilot loses the link pinned this hard, or on the move. */
 link:{suppression:.7,moving:.35},
 /* (Sounders aboard) Seconds from the battery in to the take-off: a hobby airframe's speed controllers play their start-up,
    its flight controller finds its gyro and the pilot arms it; a camera quad boots and finds its link (EST). */
 power:{isr:20,drop:6,fpv:5},
 /* Being found: seconds of transmitting before a direction-finding fix (divided by the finder's skill); its error; a
    commercial quad's broadcast read; the chance a quad landing in view of an enemy drone shows it where. */
 df:{fix:[70,150],error:[5,12]},broadcast:[8,25],home:{chance:.2,reach:.55},
 /* What makes a crew move, and what moving costs. */
 /* A move is to a site already picked out, the cable already run: grab the cases, go, get the mast up. */
 move:{shells:15,watched:25,min:30,pack:[30,50],setup:[40,80],after:{coalition:4,federation:6,legion:3,militia:8,baseline:5}},
 mast:{h:4.2,hit:3.2},
 /* With no roof and no crown over the site, a hole and a camouflage net over it: what a drone's camera sees of the men
    under it, as under a tree's crown. Not a thermal camera at night, mostly. */
 net:.75,
 fire:{every:40,stale:300},
 threat:45                    // metres: an enemy seen this close and the crew stops working and fights
};
S.droneCrewModel=CREW;

/* What each army calls its crews on the net, out of the same customs as its sections (colours.js): the Compact by a
   sea area, as it names everything; Zarechye by a word, OSA, the wasp; the Fifth by a bell — the squilla is the small
   one that rings the hours; the Whistle by the pit, and in a pit the thing that flies is the canary; the
   Establishment by its stationery. */
const FAMILY     ={coalition:'FORTIES',federation:'OSA',legion:'SQUILLA',militia:'KANAREYKA',baseline:'FOLIO'};
const ORD=['ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT'];
const KIND     ={isr:'reconnaissance',drop:'bomber',fpv:'FPV'};
const JOB     ={pilot:'pilot',observer:'observer',loader:'loader',navigator:'navigator',technician:'technician'};

function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const fit=(u     )=>!!(u&&u.alive&&!u.incapacitated&&!u.pw&&!u.editorRemoved&&!u.dead);
const between=(r     ,a     )=>a[0]+r()*(a[1]-a[0]);

P.crewsOf=function(team     ){return(this.droneCrews||[]).filter((c     )=>c.team===team);};
P.crewOf=function(u     ){return u&&u.droneCrew?(this.droneCrews||[]).find((c     )=>c.id===u.droneCrew.crew)||null:null;};
P.crewMen=function(c     ){return c.men.map((id     )=>this.unitById(id)).filter(Boolean);};
/* Who is flying: the pilot, or — with the pilot down — whoever of the crew is left; they are all trained on it. */
P.crewPilot=function(c     ){
 const men=this.crewMen(c);
 return men.find((u     )=>u.droneCrew.job==='pilot'&&fit(u))||men.find((u     )=>fit(u))||null;
};
P.crewHelper=function(c     ,pilot     ){return this.crewMen(c).find((u     )=>u!==pilot&&fit(u))||null;};

/* ---- raising them -------------------------------------------------------------------------------------------- */
/* Somewhere with a front and a back to it, and not where a mode runs its own war; not a party of named men on a job
   of its own — a patrol, a raid, a night's work on the beach, a special operation — and not a sandbox, whose men are
   the ones that were put there. */
const NO_CREWS=new Set(['lab','sandbox','survival','economy','hq']);
P.crewsAllowed=function(){
 if(NO_CREWS.has(this.mode)||this.aiAuthoredScene?.()||this.drill||this.exercise||this.beachOp)return false;
 const camp=S.settings&&S.settings.campaign;
 if(camp&&camp.onlyOrbat||this.campaignOp&&this.campaignOp.special)return false;
 const b=this.bases;
 return !!(b&&b[0]!=null&&b[1]!=null&&Math.abs(b[0]-b[1])>60&&this.map&&this.map.w>=100);
};
P.raiseDroneCrews=function(){
 const D=this.drones;
 if(!D||!D.level||this.droneCrews&&this.droneCrews.length||!this.crewsAllowed())return;
 this.droneCrews=[];
 D.crewRng??=rngOf(((this.operationSeed||this.seed||1)^0xc2e3)>>>0);
 for(const team of [0,1]){
  if(this.landing&&team===0)continue;
  const F=this.factionOf?this.factionOf(team):null,H=F&&F.drones||{};
  /* (The draw 7.11) the side's own level where it has one */
  const L=this.droneLevel?this.droneLevel(team):D.level;
  const plan=(CREW.crews[L]||CREW.crews[0]).slice();
  /* An army that does not fly bombers has no bomber crew; one that leans on FPVs has its second FPV crew a level
     sooner. */
  if((H.drop??.2)<.12)plan[1]=0;
  if((H.fpv??.3)>=.35&&L===2)plan[2]++;
  if((H.use??1)<.8&&plan[0]>1)plan[0]--;
  let n=0;
  ['isr','drop','fpv'].forEach((kind,k)=>{for(let j=0;j<plan[k];j++)this.raiseCrew(team,kind,n++);});
 }
 if(this.droneCrews.length){
  /* Onto the net as it stands: rebuilding it wiped whatever orders the operation had already given — a defence's
     standing orders to hold, every section's. */
  if(this.refreshCommandStructure&&this.commandNet)this.refreshCommandStructure();else this.resetCommandNet?.();
  for(const c of this.droneCrews)this.log?.('DRONES',(c.team?'Their':'Our')+' '+KIND[c.kind]+' crew '+this.crewCall(c)+' is set up at grid '+(this.gridOf?this.gridOf(c.site):Math.round(c.site.x)+','+Math.round(c.site.y))+
   (c.team?'':': '+this.crewStockText(c))+'.');
 }
};
P.raiseCrew=function(team     ,kind     ,index     ){
 const D=this.drones,r=D.crewRng;
 const F=this.factionOf?this.factionOf(team):null,H=F&&F.drones||{};
 const site=this.crewSite(team,this.crewsOf(team).map((c     )=>c.site),null);
 if(!site)return null;
 const key=(team?'RED ':'')+'DRONES '+(index+1);
 const jobs=CREW.jobs[kind];
 this.squads.push({key,team,type:'DRONES',initial:jobs.length,index:90+index,aggression:.3,flankSign:1,droneCrew:true,noMerge:true});
 const id='crew-'+team+'-'+index;
 const mul=H.stock??1,st=CREW.stock[kind];
 const crew     ={id,team,kind,key,index,men:[],site,antenna:null,launch:null,
  remote:r()<(H.remote??.5),commercial:kind!=='fpv'&&r()<(H.commercial??.2),
  stock:{airframes:Math.max(1,Math.round(st.airframes*mul)),batteries:Math.max(1,Math.round(st.batteries*mul)),munitions:Math.round(st.munitions*mul)},
  state:'READY',ready:false,prep:null,powerAt:null,drone:null,sorties:0,here:0,onAir:0,flying:0,fixAt:null,idAt:null,fixedBy:[false,false],
  moved:0,move:null,watched:0,chargeAt:this.time+CREW.charge,lost:0,expended:0,recovered:0,said:-99};
 jobs.forEach((job     ,i     )=>{
  const at=this.standable({x:site.x+(i===1?1.2:i===2?-1.2:0),y:site.y+(i===2?1.1:0)});
  const u=this.newInfantry(team,'RIFLE',key,at);
  u.droneCrew={crew:id,job};u.attached='drones';u.posture='crouch';u.path=[];
  u.intent='Drone crew ('+JOB[job]+'): setting up';
  /* Under a sky with the other side's drones in it a crew at the back is what their cameras are looking for: their
     army's thermal ponchos go to them first (Air Guard 4.5). */
  const cd=H.cd;if(cd&&D.level&&r()<Math.min(1,(cd.poncho||0)*1.2))u.thermalPoncho=true;
  crew.men.push(u.id);
 });
 this.crewAntenna(crew);
 crew.net=!this.droneCover||this.droneCover(site)<.7;
 this.droneCrews.push(crew);
 return crew;
};
/* Where a crew sits: at the very back of its side's ground, under a roof if there is one — a crew in a cellar or a
   ground floor room is what a drone over it cannot see — or under trees; clear of its own side's sections, whose
   positions are what the other side's mortars are laid on; well apart from the other crews, so that one fix and one
   fire mission are not all of them; not where it has just been found. */
P.crewSite=function(team     ,others     ,away     ){
 const left=this.bases[team]<this.map.w/2,W=this.map.w,Hh=this.map.h;
 const [a,b]=CREW.site.from;
 const ours=this.units.filter((u     )=>u.team===team&&u.alive&&!u.droneCrew&&!u.vehicle&&!u.zombie&&!u.editorRemoved&&Math.abs((left?u.x:W-u.x))<b+CREW.site.clear);
 let best=null,bs=-Infinity;
 for(let dx=a;dx<=b;dx+=2)for(let y=8;y<Hh-8;y+=3){
  const x=left?dx:W-dx;
  if(this.blocked(x,y,.35))continue;
  const p={x,y};
  let s=this.droneCover?this.droneCover(p)*10:0;
  for(const o of others||[]){const d=dist(o,p);if(d<CREW.site.spacing)s-=(CREW.site.spacing-d)*3;}
  for(const u of ours){const d=dist(u,p);if(d<CREW.site.clear)s-=(CREW.site.clear-d)*.6;}
  if(away&&dist(away,p)<CREW.move.min)s-=40;
  s-=Math.abs(y-Hh/2)/Hh*2;
  s+=(((x*73856093)^(y*19349663))>>>0)%97/400;
  if(s>bs){bs=s;best=p;}
 }
 return best?{x:best.x,y:best.y}:null;
};
/* The antenna: up on its mast at the site, or on a cable run out into the open towards the front, which is where the
   drones are and where the fixes will fall. The quads go up and come down beside it. */
P.crewAntenna=function(c     ){
 const r=this.drones.crewRng;
 const toward=this.bases[c.team]<this.map.w/2?1:-1;
 let at=null;
 if(c.remote){
  for(let k=0;k<14&&!at;k++){
   const L=between(r,CREW.site.cable),a=(r()-.5)*1.6;
   const p={x:clamp(c.site.x+CinderDMath.cos(a)*L*toward,4,this.map.w-4),y:clamp(c.site.y+CinderDMath.sin(a)*L,6,this.map.h-6)};
   if(!this.blocked(p.x,p.y,.4)&&(!this.droneCover||this.droneCover(p)<.5))at=p;
  }
 }
 c.remote=!!at;
 c.antenna=at||{x:c.site.x,y:c.site.y};
 c.mastUp=true;
 const l={x:c.antenna.x+2.2*toward,y:c.antenna.y+1.2};
 c.launch=this.blocked(l.x,l.y,.4)?{x:c.antenna.x,y:c.antenna.y}:l;
};
P.crewCall=function(c     ){
 const key=this.factionKey?this.factionKey(c.team):'baseline';
 return (FAMILY[key]||'FOLIO')+' '+(ORD[c.index]||String(c.index+1));
};
const many=(n     ,one     ,more     )=>n+' '+(n===1?one:more);
P.crewStockText=function(c     ){
 const S_=c.stock;
 return c.kind==='fpv'?many(S_.airframes,'FPV','FPVs'):c.kind==='drop'?many(S_.airframes,'quad','quads')+', '+many(S_.munitions,'grenade','grenades'):many(S_.airframes,'quad','quads')+', '+many(S_.batteries,'battery','batteries');
};

/* ---- the cycle ---------------------------------------------------------------------------------------------------- */
/* Whether the side wants this crew's drone up: a reconnaissance crew always — eyes are most of it; a bomber or an
   FPV when there is something worth one in the side's picture. */
P.crewWants=function(c     ){
 const D=this.drones;
 if(!D.level||this.dronesGrounded())return false;
 if(c.kind==='isr')return true;
 const t=this.droneTargets(c.team);
 if(c.kind==='drop')return t.some((x     )=>!x.vehicle||x.still);
 return t.length>0;
};
P.crewCanFly=function(c     ){
 if(c.state==='MOVING'||c.state==='OUT'||!c.mastUp)return false;
 if(c.stock.batteries<=0||c.stock.airframes<=0)return false;
 if(c.kind==='drop'&&c.stock.munitions<=0)return false;
 return true;
};
P.crewThreatened=function(c     ){
 for(const u of this.crewMen(c)){
  if(!fit(u))continue;
  if(u.suppression>.55)return true;
  for(const id of u.seen||[]){const e=this.entity(id);if(e&&!e.vehicle&&e.alive&&e.team!==c.team&&dist(e,u)<CREW.threat)return true;}
 }
 return false;
};
P.stepDroneCrews=function(dt     ){
 const D=this.drones;
 for(const c of this.droneCrews){
  const pilot=this.crewPilot(c);
  if(!pilot){if(c.state!=='OUT'){c.state='OUT';this.crewSay(c,(c.team?'Their':'Our')+' drone crew '+this.crewCall(c)+' is out of it: nobody left to fly.');}continue;}
  /* Out of it, and one of them has come round or is back on his feet (Theatre 5.0, injuries.js: a man knocked down by
     a burst is not always a man lost): a crew again, the next one to be got ready from the start. */
  if(c.state==='OUT'){
   c.state='READY';c.ready=false;c.prep=null;
   this.crewSay(c,(c.team?'Their':'Our')+' drone crew '+this.crewCall(c)+' is back: '+(this.ensurePerson?.(pilot)?.name||'one of them')+' has come round.');
  }
  /* The generator puts a battery back now and then. */
  if(this.time>=c.chargeAt){c.chargeAt=this.time+CREW.charge;if(c.stock.batteries<CREW.stock[c.kind].batteries*2)c.stock.batteries++;}
  const d=c.drone?D.list.find((x     )=>x.id===c.drone):null;
  if(c.drone&&!d)c.drone=null;
  const airborne=d&&d.state!=='RELOAD'&&d.state!=='GONE'&&d.state!=='DOWN';
  c.flying=airborne?1:0;
  if(airborne&&!d.fiber){c.onAir+=dt;c.airTime=(c.airTime||0)+dt;}
  if(c.state==='MOVING'){this.stepCrewMove(c,dt);continue;}
  const threatened=this.crewThreatened(c);
  /* Somebody has come for them: the navigator has the goggles off the pilot and a rifle in his hands. A quad is put on
     its way home; an FPV goes where it was pointed. */
  if(threatened&&airborne&&d.state!=='RTB'&&d.state!=='LOST'){
   if(d.kind==='fpv'){d.state='LOST';d.lostAt=this.time;d.pilotLost=true;}else{d.state='RTB';d.failsafe=true;}
   this.crewSay(c,(c.team?'Their':'Our')+' drone crew '+this.crewCall(c)+' is in contact at its site.');
  }
  /* The company is breaking off: the crew packs up and goes with it. */
  if(this.retreat&&!this.retreat.done&&this.retreat.team===c.team){c.ready=false;c.prep=null;continue;}
  /* Getting the next one ready: whoever is not flying, if nobody is shooting at them. */
  if(!c.ready&&!threatened&&this.crewCanFly(c)){
   if(!c.prep){const helper=this.crewHelper(c,pilot);c.prep={until:this.time+between(D.crewRng,CREW.prep[c.kind])*(helper?1:CREW.alone)*(airborne&&!helper?2:1)};}
   else if(this.time>=c.prep.until){c.ready=true;c.prep=null;}
  }else if(threatened)c.prep=null;
  /* Up, once its battery is in (Sounders aboard): plugged in as they decide to go, away when its speed controllers have
     played their start-up and it is armed (CREW.power, EST); wanted no more or threatened first, unplugged again. */
  const go=c.ready&&!c.drone&&!threatened&&this.crewCanFly(c)&&this.crewWants(c)&&(pilot.suppression||0)<CREW.link.suppression*.8;
  if(!go)c.powerAt=null;
  else if(c.powerAt==null)c.powerAt=this.time;
  else if(this.time-c.powerAt>=CREW.power[c.kind])this.crewLaunch(c,pilot);
  /* Time to move: the sorties from here, or the alarm. */
  const after=CREW.move.after[this.factionKey?this.factionKey(c.team):'baseline']||5;
  /* Rounds landing on them: now, whatever is up — the quad flies itself home, the FPV goes where it was pointed.
     Anything else waits for what is up to come down. */
  if(c.alarm==='shelled'||c.alarm&&!airborne||!c.drone&&c.here>=after){this.crewMoveStart(c,c.alarm||'sorties');c.alarm=null;}
 }
};
P.crewLaunch=function(c     ,pilot     ){
 c.powerAt=null;
 const D=this.drones,K=DR.kinds[c.kind];
 const d=this.launchDrone(c.team,c.kind);
 const g=this.heightAt?this.heightAt(c.launch.x,c.launch.y):0;
 d.crew=c.id;d.pilot=pilot.id;d.home={x:c.launch.x,y:c.launch.y};d.x=c.launch.x;d.y=c.launch.y;d.z=g+.4;
 d.heading=this.bases[c.team]<this.map.w/2?0:Math.PI;
 if(c.kind!=='fpv')d.until=this.time+CREW.endurance[c.kind]*CREW.reserve;
 if(c.kind==='drop'){d.bombs=Math.min(d.bombs||2,c.stock.munitions);c.stock.munitions-=d.bombs;}
 c.stock.batteries--;c.stock.airframes--;
 c.drone=d.id;c.ready=false;c.sorties++;c.here++;
 if(c.fixAt==null){const F=this.factionOf?this.factionOf(1-c.team):null,df=F&&F.drones&&F.drones.df||0;c.fixAt=df>0?between(D.crewRng,CREW.df.fix)/df:Infinity;}
 c.idAt=c.commercial?between(D.crewRng,CREW.broadcast):Infinity;
 c.flightFrom=this.time;
 this.crewHomeSeen(c);
 return d;
};
/* Packing up, carrying it all to the next site, and putting the antenna up again. */
P.crewMoveStart=function(c     ,why     ){
 const D=this.drones,r=D.crewRng;
 const to=this.crewSite(c.team,this.crewsOf(c.team).filter((o     )=>o!==c).map((o     )=>o.site),c.site);
 if(!to){c.here=0;return;}
 c.state='MOVING';c.ready=false;c.prep=null;
 c.move={phase:'pack',until:this.time+between(r,CREW.move.pack),to,why};
 c.moved++;
 this.crewSay(c,(c.team?'Their':'Our')+' drone crew '+this.crewCall(c)+' is moving'+(why==='shelled'?': rounds landing on it':why==='watched'?': an enemy drone has been over it':why==='mast'?': its antenna has been hit':' after '+c.here+' sorties from one place')+'.');
};
P.stepCrewMove=function(c     ,dt     ){
 const m=c.move,men=this.crewMen(c).filter(fit);
 if(m.phase==='pack'){if(this.time>=m.until){m.phase='go';c.mastUp=false;}return;}
 if(m.phase==='go'){
  if(men.every((u     )=>dist(u,m.to)<4)||this.time>(m.giveUp??(m.giveUp=this.time+120))){
   m.phase='setup';m.until=this.time+between(this.drones.crewRng,CREW.move.setup);
   c.site={x:m.to.x,y:m.to.y};this.crewAntenna(c);c.mastUp=false;c.net=this.droneCover?this.droneCover(c.site)<.7:true;
  }
  return;
 }
 if(m.phase==='setup'&&this.time>=m.until){
  c.state='READY';c.move=null;c.mastUp=true;c.here=0;c.onAir=0;c.fixAt=null;c.fixedBy=[false,false];c.watched=0;
  this.crewSay(c,(c.team?'Their':'Our')+' drone crew '+this.crewCall(c)+' is up again at grid '+(this.gridOf?this.gridOf(c.site):'')+'.');
 }
};
P.crewSay=function(c     ,text     ){
 this.log?.('DRONES',text);
 if(c.team===0)this.commandEvent?.(0,'REPORT',this.crewCall(c)+': '+text.toUpperCase().replace(/\.$/,'')+', OVER');
};

/* ---- the link, and coming home -------------------------------------------------------------------------------- */
const baseStepDrone=P.stepDrone;
P.stepDrone=function(d     ,dt     ){
 const c=d.crew&&this.droneCrews?this.droneCrews.find((x     )=>x.id===d.crew):null;
 /* Up over its own side first: a quad climbs to its height over the crew before it goes anywhere — crossing low is
    crossing in reach of every rifle on the way. Off the map it came in at height; from a site on the field it would
    otherwise set off at head height. */
 if(c&&(d.kind==='isr'||d.kind==='drop')&&d.state==='TRANSIT'&&d.z<(d.alt||60)*CREW.climb&&!d.failsafe){
  const g=this.heightAt?this.heightAt(d.x,d.y):0;
  if(d.z-g<(d.alt||60)*CREW.climb){d.z+=6*dt;d.speed=0;return;}
 }
 if(c&&d.state!=='RTB'&&d.state!=='RELOAD'&&d.state!=='GONE'&&d.state!=='DOWN'&&d.state!=='LOST'){
  const u=this.unitById(d.pilot);
  const moving=u&&u.path&&u.path.length&&(u._speed||0)>CREW.link.moving;
  const lost=!fit(u)||u.suppression>CREW.link.suppression||moving||c.state==='MOVING'||!c.mastUp;
  if(lost){
   if(d.kind==='fpv'){d.state='LOST';d.lostAt=this.time;d.pilotLost=true;this.droneSay(d,(d.team?'Their':'Our')+' FPV has lost its pilot and is flying on into the ground.');}
   else{d.state='RTB';d.failsafe=true;this.droneSay(d,(d.team?'Their':'Our')+' '+DR.kinds[d.kind].short.toLowerCase()+' has lost its pilot and is flying itself home.');}
  }
 }
 const was=d.state;
 baseStepDrone.call(this,d,dt);
 if(c&&was==='RTB'&&(d.state==='RELOAD'||d.state==='GONE'))this.crewLanded(c,d);
 /* A drone that came down because its pilot did is not one the jammers took (drones.js counts every lost link as
    jamming). */
 if(was==='LOST'&&d.state==='DOWN'&&d.pilotLost){const L=this.drones.stats[d.team].lost;L.jammed=Math.max(0,L.jammed-1);L.pilot=(L.pilot||0)+1;}
};
/* Home and down beside the antenna. A quad's airframe is the crew's again; a bomber is loaded and a battery put in; an
   FPV that came back is the crew's to use again. Whoever was watching it come in has seen where they are. */
P.crewLanded=function(c     ,d     ){
 const K=DR.kinds[d.kind];
 this.crewHomeSeen(c);
 if(d.kind==='drop'&&d.state==='RELOAD'){
  const want=Math.max(0,(K.bombs?K.bombs[1]:3)-d.bombs),take=Math.min(want,c.stock.munitions);
  d.bombs+=take;c.stock.munitions-=take;
  if(d.bombs>0&&c.stock.batteries>0&&!this.crewThreatened(c)&&c.state!=='MOVING'){
   c.stock.batteries--;
   const helper=this.crewHelper(c,this.crewPilot(c));
   d.reloadAt=this.time+(K.reload?between(this.drones.crewRng,K.reload):120)*(helper?1:CREW.alone);
   d.until=d.reloadAt+CREW.endurance.drop*CREW.reserve;c.here++;c.sorties++;
   return;
  }
  c.stock.munitions+=d.bombs;d.bombs=0;d.state='GONE';
 }
 if(d.state==='GONE'){c.stock.airframes++;c.recovered++;if(c.drone===d.id)c.drone=null;}
};
/* An airframe lost: shot down, flown into the ground, gone off on its target. */
const baseDetonate=P.droneDetonate;
P.droneDetonate=function(d     ,at     ,t     ){
 const r=baseDetonate.apply(this,arguments);
 const c=d.crew&&this.droneCrews?this.droneCrews.find((x     )=>x.id===d.crew):null;
 if(c){c.expended++;if(c.drone===d.id)c.drone=null;}
 return r;
};

/* ---- being found ---------------------------------------------------------------------------------------------- */
P.stepCrewDetection=function(){
 for(const c of this.droneCrews){
  if(!c.flying||c.state==='MOVING')continue;
  const d=c.drone?this.drones.list.find((x     )=>x.id===c.drone):null;
  if(!d||d.fiber)continue;
  const E=1-c.team,F=this.factionOf?this.factionOf(E):null,H=F&&F.drones||{};
  if(!c.fixedBy[E]&&(H.df||0)>0&&c.onAir>=c.fixAt)this.crewFix(c,E,'df');
  if(!c.fixedBy[E]&&H.idrx&&c.commercial&&this.time-(c.flightFrom||0)>=c.idAt)this.crewFix(c,E,'broadcast');
 }
 /* Sat over by one of theirs: the crew knows a drone that holds over it has found it. */
 const D=this.drones;
 for(const c of this.droneCrews){
  if(c.state==='MOVING'||c.state==='OUT')continue;
  const over=D.list.some((d     )=>d.team!==c.team&&(d.kind==='isr'||d.kind==='drop')&&d.state!=='GONE'&&d.state!=='DOWN'&&d.state!=='RTB'&&Math.hypot(d.x-c.site.x,d.y-c.site.y)<45);
  c.watched=over?c.watched+1:Math.max(0,c.watched-2);
  if(c.watched>=CREW.move.watched&&!c.alarm){c.alarm='watched';c.watched=0;}
 }
};
/* A quad seen going up or coming down by one of theirs watching shows where the crew is — if the camera is on that
   bit of ground when it happens, which over the whole of a field it mostly is not; and not from under trees. */
P.crewHomeSeen=function(c     ){
 const D=this.drones;
 if(c.kind==='fpv'||this.droneCover&&this.droneCover(c.launch)>=.7)return;
 for(const d of D.list){
  if(d.team===c.team||c.fixedBy[d.team]||(d.kind!=='isr'&&d.kind!=='wing')||(d.state!=='STATION'&&d.kind!=='wing'))continue;
  if(d.state==='DOWN'||d.state==='GONE'||d.struck)continue;   // (Small things in the hand) one that is down, or knocked out of the air and falling, watches nobody
  const K=DR.kinds[d.kind];
  if(Math.hypot(d.x-c.launch.x,d.y-c.launch.y)>K.see*CREW.home.reach)continue;
  if(D.crewRng()<CREW.home.chance)this.crewFix(c,d.team,'home');
  break;
 }
};
P.crewFix=function(c     ,E     ,how     ){
 const r=this.drones.crewRng;
 const pilot=this.crewPilot(c);
 const at=how==='broadcast'&&pilot?pilot:how==='home'?c.launch:c.antenna;
 const e=how==='df'?between(r,CREW.df.error):1+r()*2,a=r()*Math.PI*2;
 const fix={id:'fix-'+(++this.drones.serial),team:E,crew:c.id,how,x:clamp(at.x+CinderDMath.cos(a)*e,2,this.map.w-2),y:clamp(at.y+CinderDMath.sin(a)*e,2,this.map.h-2),time:this.time,fired:0,struck:0};
 (this.crewFixes??=[[],[]])[E].push(fix);
 c.fixedBy[E]=true;
 const co=this.companyNode?.(E);
 if(co&&co.reports&&this.mergeCommandReport)this.mergeCommandReport(co.reports,{x:fix.x,y:fix.y,time:this.time,id:null,kind:'drone crew',source:how==='df'?'df':'drone',by:how});
 const where=this.gridOf?this.gridOf(fix):Math.round(fix.x)+','+Math.round(fix.y);
 this.log?.('DRONES / FOUND',(E?'They have':'We have')+' a '+(how==='df'?'direction-finding fix on a drone '+(c.remote?'crew\'s antenna':'crew'):how==='broadcast'?'commercial quad\'s broadcast: its pilot is':'drone crew: their quad was watched home to')+' at grid '+where+'.');
 if(E===0)this.commandEvent?.(0,'CONTACT',(how==='df'?'DF FIX':how==='broadcast'?'DRONE PILOT':'DRONE LAUNCH SITE')+' GRID '+where+', OVER');
 return fix;
};
P.crewFixesFor=function(team     ){
 const L=this.crewFixes&&this.crewFixes[team];if(!L)return[];
 return L.filter((f     )=>this.time-f.time<CREW.fire.stale);
};

/* ---- doing something about it ---------------------------------------------------------------------------------- */
/* The mortars, onto the newest fix that has not had them. A drone crew is the one target a company will spend its
   fire on before it is shooting at it. */
P.stepCrewCounterFire=function(){
 if(!this.support||!this.callForFire)return;
 for(const team of [0,1]){
  if(this.time<((this.crewFireAt||(this.crewFireAt=[0,0]))[team]))continue;
  const fix=this.crewFixesFor(team).filter((f     )=>!f.fired).sort((a     ,b     )=>b.time-a.time)[0];
  if(!fix)continue;
  for(const kind of ['mortar','gun']){
   if(!this.supportAvailable||!this.supportAvailable(team,kind))continue;
   const res=this.callForFire(team,kind,{x:fix.x,y:fix.y},null,{});
   if(res===null){
    fix.fired=this.time;this.crewFireAt[team]=this.time+CREW.fire.every;
    (this.drones.crewFire??=[0,0])[team]++;
    this.log?.('DRONES / COUNTER-FIRE',(team?'Their':'Our')+' '+kind+'s are firing on the drone crew at grid '+(this.gridOf?this.gridOf(fix):'')+'.');
    break;
   }
  }
 }
};
/* ...and the side's own drones go for it: a fix is a target, worth more than anything but a vehicle. */
const baseTargets=P.droneTargets;
P.droneTargets=function(team     ){
 const out=baseTargets.call(this,team);
 for(const f of this.crewFixesFor(team)){
  if(f.struck>=2)continue;
  if(this.units.some((u     )=>u.alive&&u.team===team&&Math.abs(u.x-f.x)<25&&Math.abs(u.y-f.y)<25&&Math.hypot(u.x-f.x,u.y-f.y)<25))continue;
  out.push({id:'fix:'+f.id,x:f.x,y:f.y,time:f.time,kind:'drone crew',vehicle:false,still:true,point:true,fix:f.id,score:11});
 }
 return out.sort((a     ,b     )=>b.score-a.score);
};
const baseTrack=P.droneTrack;
P.droneTrack=function(d     ){
 const t=d.target;
 if(t&&t.point){
  const f=(this.crewFixes&&this.crewFixes[d.team]||[]).find((x     )=>x.id===t.fix);
  if(!f||this.time-f.time>CREW.fire.stale)return null;
  return{x:f.x,y:f.y,point:true,fix:f};
 }
 return baseTrack.call(this,d);
};
const baseImpact=P.droneImpact;
P.droneImpact=function(d     ,t     ){
 if(t&&t.point&&t.fix)t.fix.struck++;
 return baseImpact.apply(this,arguments);
};
const baseDrop=P.droneDrop;
P.droneDrop=function(d     ,t     ){
 if(t&&t.point&&t.fix)t.fix.struck++;
 return baseDrop.apply(this,arguments);
};
/* Rounds landing near a crew move it; one on its mast brings the mast down. */
const baseBlast=P.blast;
P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 if(this.droneCrews&&p&&p.x!=null){
  /* Shells, bombs and a drone's charge: fire that is meant for somewhere near them. A rocket or a grenade aimed at
     somebody else twenty metres off is the fight going on round them, not a reason to pack up. */
  const indirect=p.supportKind==='artillery'||p.supportKind==='mortar'||p.supportKind==='air'||p.supportKind==='drone'||p.droneKind;
  for(const c of this.droneCrews){
   if(c.state==='OUT'||p.team===c.team)continue;
   if(c.mastUp&&Math.hypot(p.x-c.antenna.x,p.y-c.antenna.y)<CREW.mast.hit*(p.blastScale||1)){c.mastUp=false;c.mastDown=this.time;if(!c.alarm)c.alarm='mast';}
   if(indirect&&(Math.hypot(p.x-c.site.x,p.y-c.site.y)<CREW.move.shells||Math.hypot(p.x-c.antenna.x,p.y-c.antenna.y)<CREW.move.shells))if(!c.alarm)c.alarm='shelled';
  }
 }
 return r;
};
/* Air Guard 4.5's "seen: move" is the crew's own drill for a crew (above), not a section's. */
const baseDisplace=P.airDisplace;
if(baseDisplace)P.airDisplace=function(key     ,men     ,c     ){
 const crew=(this.droneCrews||[]).find((x     )=>x.key===key);
 if(crew){if(!crew.alarm&&crew.state!=='MOVING')crew.alarm='watched';return true;}
 return baseDisplace.apply(this,arguments);
};

/* Under the net at their site, the crew is as hidden from above as under a crown (drones.js). Taken down to move. */
const baseCover=P.droneCover;
P.droneCover=function(u     ){
 const v=baseCover.call(this,u);
 if(v>=CREW.net||!u||!u.droneCrew||!this.droneCrews)return v;
 const c=this.crewOf(u);
 if(c&&c.net&&c.state!=='MOVING'&&Math.hypot(u.x-c.site.x,u.y-c.site.y)<3.2)return CREW.net;
 return v;
};

/* A crew does not shoot at drones: its rifles firing at a quad climbing out from the far side of the field are the one
   thing that shows a drone over it where it is. Only an FPV coming in at it, or a bomber hanging over it, is fired on —
   that is the crew defending itself (Air Guard 4.5's drill decides how). */
const baseFire=P.droneFire;
if(baseFire)P.droneFire=function(u     ,d     ){
 if(u&&u.droneCrew){
  const h=Math.hypot(u.x-d.x,u.y-d.y);
  const attacking=d.kind==='fpv'&&(d.state==='STRIKE'||d.state==='TERMINAL')&&h<30||d.kind==='drop'&&(d.state==='HOVER'||d.state==='APPROACH')&&h<16;
  if(!attacking)return;
 }
 return baseFire.apply(this,arguments);
};

/* ---- the men ------------------------------------------------------------------------------------------------------ */
/* At their work, until somebody comes for them: then they fight from where they are, as any section does. */
P.crewPlace=function(c     ,u     ){
 const job=u.droneCrew.job,pilot=this.crewPilot(c);
 if(c.state==='MOVING')return c.move.phase==='go'||c.move.phase==='setup'?c.move.to:c.site;
 if(u===pilot)return c.site;
 const busyAtLaunch=c.prep&&(job==='technician'||job==='loader'||job==='observer')||c.kind==='drop'&&job==='loader'&&c.drone;
 if(busyAtLaunch)return c.launch;
 return{x:c.site.x+(job==='navigator'||job==='observer'?1.1:-1.1),y:c.site.y+.6};
};
P.crewWork=function(u     ,c     ){
 if(c.state==='OUT'||u.manual||this.retreat&&!this.retreat.done&&this.retreat.team===c.team)return false;
 const pilot=this.crewPilot(c);
 const flyingFpv=u===pilot&&c.flying&&c.kind==='fpv';
 if(u.suppression>.6||u.pinned)return false;
 /* The man in the goggles sees what his FPV sees, and nothing else: whoever is beside him sees for him. */
 if(!flyingFpv&&this.crewThreatened(c))return false;
 const place=this.crewPlace(c,u);
 const far=dist(u,place)>1.6;
 if(far){
  if(!u.path.length||this.time>(u.crewRouteAt||0)){u.crewRouteAt=this.time+2;u.path=this.pathTo(u,place);u.goal={x:place.x,y:place.y};}
  u.slotPace=c.state==='MOVING'?'walk':'run';u.posture=c.state==='MOVING'?'stand':'crouch';
  u.intent=c.state==='MOVING'?'Drone crew: carrying the kit to the new site':'Drone crew: to his place';
  return true;
 }
 u.path=[];u.posture='crouch';
 const job=u.droneCrew.job,K=KIND[c.kind];
 if(u===pilot&&c.flying){u.roe='hold';u.intent=c.kind==='fpv'?'Flying the FPV, in his goggles':c.kind==='drop'?'Flying the bomber':'Flying the reconnaissance quad: the picture to the company commander';}
 else{
  u.roe=u.roeOrder||'free';
  u.intent=c.state==='MOVING'?(c.move.phase==='pack'?'Drone crew: packing up':'Drone crew: putting the antenna up'):
   c.prep&&u!==pilot?(c.kind==='fpv'?'Fitting a warhead and arming the next FPV':c.kind==='drop'?'Loading grenades and changing the battery':'Changing the quad\'s battery'):
   c.flying&&(job==='navigator'||job==='observer')?(job==='navigator'?'Navigating for the pilot: the picture, and the ground round them':'Watching the picture and the sky'):
   !this.crewCanFly(c)?(c.stock.airframes<=0?'Drone crew: nothing left to fly':!c.mastUp?'Drone crew: the antenna is down':'Drone crew: waiting on a battery'):
   'Drone crew ('+JOB[job]+'): '+(c.ready?'ready, waiting for something worth it':'getting the next one ready');
 }
 return true;
};
const baseThink=P.aiThink;
P.aiThink=function(u     ){
 if(u&&u.droneCrew&&u.alive&&!u.incapacitated&&this.droneCrews){
  const c=this.crewOf(u);
  if(c&&this.crewWork(u,c))return;
 }
 return baseThink.call(this,u);
};
/* Their section drill: at their site, in cover, rifles on whoever has come for them. */
const baseDrill=P.drillSection;
P.drillSection=function(sec     ){
 const c=(this.droneCrews||[]).find((x     )=>x.key===sec.key);
 if(!c)return baseDrill.call(this,sec);
 const men=this.sectionMembers(sec.key);
 sec.status=c.state==='OUT'?'OUT OF DRONES':c.state==='MOVING'?'MOVING':c.flying?'FLYING':c.ready?'READY':'PREPARING';
 const threat=sec.threat||this.primaryContact?.(this.sectionPicture(sec.key),c.site)||null;
 for(const u of men){
  const p=this.crewPlace(c,u);
  this.setSlot?.(u,{x:p.x,y:p.y,posture:threat?'fire':'low',pace:'run',hold:true,fire:threat?{mode:'free'}:{mode:'free'},face:threat||null,why:'Drone crew: defending the site'});
 }
};
/* Not the company's to send anywhere. */
const baseSections=P.companySections;
P.companySections=function(team     ){
 const out=baseSections.call(this,team);
 if(!this.droneCrews||!this.droneCrews.length)return out;
 return out.filter((q     )=>!(q.squad&&q.squad.droneCrew));
};
const baseCall=P.squadCallsign;
P.squadCallsign=function(key     ){
 const c=(this.droneCrews||[]).find((x     )=>x.key===key);
 return c?this.crewCall(c):baseCall.call(this,key);
};
const baseLabel=P.sectionLabel;
if(baseLabel)P.sectionLabel=function(key     ){
 const c=(this.droneCrews||[]).find((x     )=>x.key===key);
 return c?this.crewCall(c)+' ('+KIND[c.kind]+' drone crew)':baseLabel.call(this,key);
};

/* Its own reins: a crew is attached from the battalion and runs itself — the company's plan does not task it, and a
   section's orders mean nothing to two men and an antenna. */
const baseReins=P.reinsOf;
if(baseReins)P.reinsOf=function(key     ,team     ){
 if(this.droneCrews&&this.droneCrews.length&&this.droneCrews.some((c     )=>c.key===key))return'auto';
 return baseReins.call(this,key,team);
};
/* What its card says (ux-sections.js): what it is doing, and what it has left. */
P.crewCard=function(key     ){
 const c=(this.droneCrews||[]).find((x     )=>x.key===key);if(!c)return null;
 const r=this.droneCrewsReport(c.team).find((x     )=>x.id===c.id);
 const doing=c.state==='OUT'?'Out of it: nobody left to fly':c.state==='MOVING'?(c.move&&c.move.phase==='pack'?'Packing up to move':c.move&&c.move.phase==='go'?'Moving to a new site':'Putting the antenna up'):
  r.state==='flying'?'Flying the '+(c.kind==='isr'?'reconnaissance quad':c.kind==='drop'?'bomber':'FPV'):
  !this.crewCanFly(c)?(c.stock.airframes<=0?'Nothing left to fly':!c.mastUp?'The antenna is down':'Waiting on a battery'):
  r.state==='ready'?'Ready: waiting for something worth it':'Getting the next one ready';
 const found=r.fixed?' · found '+r.fixed+(r.fixed===1?' time':' times'):'';
 return{call:this.crewCall(c),doing:'Drone crew — '+doing,why:KIND[c.kind].charAt(0).toUpperCase()+KIND[c.kind].slice(1)+' · '+this.crewStockText(c)+(c.kind==='isr'?'':', '+many(c.stock.batteries,'battery','batteries'))+found};
};

/* ---- launching: by the crews, now -------------------------------------------------------------------------------- */
/* A side with crews puts up what its crews put up. The brigade's fixed-wing still comes as it did. */
const baseTasking=P.droneTasking;
P.droneTasking=function(team     ){
 if(!this.droneCrews||!this.crewsOf(team).length)return baseTasking.call(this,team);
 const D=this.drones,F=this.factionOf?this.factionOf(team):null,mix=F&&F.drones||{wing:.1};
 if((this.droneLevel?this.droneLevel(team):D.level)>=2&&(mix.wing||0)>0&&!D.list.some((d     )=>d.team===team&&d.kind==='wing'&&d.state!=='GONE')&&D.rng()<mix.wing*1.5)return'wing';
 return null;
};

/* ---- every step --------------------------------------------------------------------------------------------------- */
const baseSetup=P.setup;
P.setup=function(){
 baseSetup.call(this);
 this.droneCrews=[];this.crewFixes=[[],[]];
 this.raiseDroneCrews();
};
const baseLevel=P.droneSetLevel;
if(baseLevel)P.droneSetLevel=function(level     ){
 const r=baseLevel.apply(this,arguments);
 if(this.drones&&this.drones.level&&!(this.droneCrews&&this.droneCrews.length))this.raiseDroneCrews();
 return r;
};
const baseStep=P.step;
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.droneCrews||!this.droneCrews.length||this.result)return;
 const D=this.drones;
 if(this.time>=(D.crewAt||0)){
  const step=this.time-(D.crewLast??this.time);D.crewLast=this.time;D.crewAt=this.time+.5;
  this.stepDroneCrews(step||.5);
 }
 if(this.time>=(D.crewLookAt||0)){D.crewLookAt=this.time+1;this.stepCrewDetection();}
 if(this.time>=(D.crewFireLook||0)){D.crewFireLook=this.time+2;this.stepCrewCounterFire();}
};

/* For the interface. */
P.droneCrewsReport=function(team     ){
 return this.crewsOf(team).map((c     )=>{
  const men=this.crewMen(c);
  return{id:c.id,call:this.crewCall(c),kind:c.kind,label:KIND[c.kind],state:c.state==='READY'?(c.flying?'flying':c.ready?'ready':c.prep?'preparing':'idle'):c.state.toLowerCase(),
   up:men.filter(fit).length,men:men.length,stock:{...c.stock},sorties:c.sorties,moved:c.moved,remote:c.remote,commercial:c.commercial,
   fixed:(this.crewFixes&&this.crewFixes[1-c.team]||[]).filter((f     )=>f.crew===c.id).length,site:this.gridOf?this.gridOf(c.site):null,mast:c.mastUp};
 });
};
})();
