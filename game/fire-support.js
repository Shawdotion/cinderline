/* GENERATED from src/fire-support.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Indirect fire and air support.

   The interesting part of supporting fire is not the explosion. It is the procedure: somebody
   who can see the target asks for it, a battery that cannot see anything at all shoots at a
   grid, the first round lands somewhere near, and the man who can see it corrects. That loop
   is what this file is.

   A mission runs: REQUESTED, the observer passes the target over the net and the battery
   works out its data; SHOT, one ranging round is in the air, with a real time of flight and a
   real dispersion; the observer watches it land — IF HE CAN SEE WHERE IT LANDED — and sends a
   correction; two adjustments at most, then FIRE FOR EFFECT, and the battery puts its whole
   allocation down in a sheaf. Then END OF MISSION.

   Consequences that fall out of that rather than being scripted:

   - Fire arrives late. Between the request and the first burst is the better part of a
     minute, and infantry move. Shooting at where somebody was is the normal outcome.
   - An observer who loses sight of the impact cannot adjust, and the mission stays wide.
   - Danger close is a real refusal. An observer will not bring fire onto his own people, and
     if friendly troops move into the beaten zone between the request and the effect, that is
     what happens to them.
   - The allocation is finite. A battery is not a button.

   Air support is a different shape: no adjustment, one pass along a run-in axis, a short and
   violent delivery, and the aircraft is then gone for a long time.

   Everything is opt-in per operation, because an operation with artillery is a different game
   from one without. None of the ballistic or lethality figures are calibrated; they are
   scenario parameters chosen so that the different natures behave differently from each
   other in the right direction. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step;

const ASSETS     ={
 mortar:{key:'mortar',label:'81 mm mortar section',call:'TUBES',
  tubes:3,tof:[17,25],blast:1.0,dispersion:11,ranging:26,
  adjust:2,effect:6,effectSpread:3.4,minRange:70,maxRange:4500,danger:75,
  ready:[14,24],between:70,missions:6,
  note:'Fast, light, short-ranged. What a company actually has.'},
 gun:{key:'gun',label:'122 mm gun battery',call:'STEEL',
  tubes:4,tof:[28,42],blast:2.4,dispersion:17,ranging:38,
  adjust:2,effect:8,effectSpread:5.5,minRange:180,maxRange:15000,danger:160,
  ready:[35,60],between:150,missions:4,
  note:'Slow, heavy, and it will flatten what it lands on.'},
 air:{key:'air',label:'Ground-attack pass',call:'TALON',
  tubes:1,tof:[0,0],blast:1.7,dispersion:9,ranging:0,
  adjust:0,effect:4,effectSpread:7,minRange:120,maxRange:20000,danger:140,
  ready:[70,120],between:240,missions:2,
  note:'One run along an axis. No adjustment, no second look.'}
};
S.supportAssets=ASSETS;

/* Which assets an operation has at all. Chosen in the setup panel; 'none' is the default so
   the existing operations are unchanged. */
S.supportPackages={
 none:[],mortars:['mortar'],guns:['gun'],air:['air'],
 combined:['mortar','gun'],full:['mortar','gun','air']
};

/* A side's own supporting arms (The draw 7.11, random-start.js): `settings.sides[team]` may name its own package
   (`fireSupport`) and how many of each asset it has (`batteries`, a number for all of them or one per asset). Two
   batteries are two missions' worth at a time: twice the allocation, and ready again in half the wait, the way the
   beach's guns are counted (shore-defence.js). A side that says nothing has the operation's package, one of each,
   exactly as before. */
const sideOf=(team     )=>{const s=S.settings&&S.settings.sides;return s&&s[team]||null;};
P.setup=function(){
 setup.call(this);
 const pack=S.supportPackages[S.settings?.fireSupport]||[];
 this.supportPackage=S.settings?.fireSupport||'none';
 this.incoming=[];this.aircraft=[];this.missionSerial=0;
 this.support=[0,1].map(team=>{
  const own=sideOf(team),mine=own&&own.fireSupport!=null?S.supportPackages[own.fireSupport]||[]:pack;
  const n=(k     )=>{const b=own&&own.batteries;return b==null?1:Math.max(1,Math.round(typeof b==='number'?b:b[k]||1));};
  const s     ={
   team,
   available:Object.fromEntries(mine.map((k     )=>[k,ASSETS[k].missions*n(k)])),
   readyAt:Object.fromEntries(mine.map((k     )=>[k,0])),
   missions:[],
   /* The guns are off the map. Their notional position is behind that side's baseline, which
      is where the report of them firing comes from and which is why it is a distant thump. */
   battery:{x:this.bases[team]<this.map.w/2?-900:this.map.w+900,y:this.map.h*.5}
  };
  for(const k of mine)if(n(k)>1)s.between={...(s.between||{}),[k]:ASSETS[k].between/n(k)};
  return s;
 });
 this.supportAt=8;
};

P.supportAvailable=function(team     ,kind     ){
 const s=this.support&&this.support[team];
 return!!(s&&s.available[kind]>0&&this.time>=s.readyAt[kind]);
};

/* Would this mission land on our own people? Measured against the beaten zone the asset
   actually produces, not against a fixed radius. */
P.dangerClose=function(team     ,point     ,kind     ){
 const asset=ASSETS[kind];
 const near=this.units.filter((u     )=>u.alive&&u.team===team&&dist(u,point)<asset.danger);
 return near.length?near.sort((a     ,b     )=>dist(a,point)-dist(b,point))[0]:null;
};

/* Open a mission. `observer` must be able to talk to somebody; whether he can SEE the target
   is a separate question, and the answer changes how well the mission goes. */
P.callForFire=function(team     ,kind     ,point     ,observer     ,opt     ){
 opt=opt||{};
 if(!this.support)return'No fire support in this operation.';
 const asset=ASSETS[kind];
 if(!asset)return'Unknown asset.';
 const s=this.support[team];
 /* The specific refusal first. Checking availability before this one made the "already has a
    mission" message unreachable — a battery that has just taken a mission is also inside its
    own reload interval, so it always answered with the vaguer of the two. */
 if(s.missions.some((m     )=>m.state!=='COMPLETE'&&m.kind===kind))return asset.label+' already has a mission running.';
 if(!this.supportAvailable(team,kind))
  return asset.label+(s.available[kind]>0?' is reloading.':' has nothing left.');
 const range=dist(s.battery,point);
 if(range<asset.minRange)return'Inside minimum range.';
 if(range>asset.maxRange)return'Outside maximum range.';
 const blocked=this.dangerClose(team,point,kind);
 if(blocked&&!opt.force)return'Danger close: friendly troops within '+asset.danger+' m.';
 if(!observer)observer=this.bestObserver(team,point);
 if(!observer)return'No station able to observe or transmit.';
 if(!observer.alive||observer.team!==team||!observer.radio||(observer.radioBattery??1)<.1)return'Observer has no working radio.';

 s.available[kind]--;
 /* A side can have its own figures for an asset: aircraft of the war's already over the fight are a talk-on
    and a run-in away, not a launch and a transit (war-battle.js, Hunters 4.2). */
 /* A registered target (registered-fire.js, Factions 4.3) is a number the tubes are already laid on: seconds, not
    the better part of a minute, and no ranging round. */
 const R=opt.registered&&S.registeredFireModel;
 const ready=R?R.ready[kind]||asset.ready:(s.ready&&s.ready[kind])||asset.ready,between=(s.between&&s.between[kind])??asset.between;
 s.readyAt[kind]=this.time+between;
 const wait=ready[0]+this.random()*(ready[1]-ready[0]);
 const mission={
  id:this.missionSerial++,team,kind,observer:observer.id,
  target:{x:point.x,y:point.y},aim:{x:point.x,y:point.y},
  state:'REQUESTED',nextAt:this.time+wait,adjustments:0,rounds:0,
  opened:this.time,observed:null,blind:false,player:!!opt.player,
  /* Risk accepted knowingly. The rounds are not made safer by saying it; what it changes is
     that the men near the target are warned, and that the log records who accepted it. */
  dangerClose:!!(blocked&&opt.force),
  registered:R?opt.registered.id:null,
  /* A registered target is fired as a linear sheaf, at the rapid rate (registered-fire.js). */
  sheaf:R?{axis:opt.registered.axis||{x:0,y:1},width:opt.registered.width||70}:null,
  effectRounds:R?Math.round(asset.effect*(opt.registered.fpf?R.rounds.fpfMul:R.rounds.dfMul)):null
 };
 if(R){
  /* Where it was registered, give or take what a fired point is off. */
  const e=(R.error[kind]||5)*Math.sqrt(this.random()),a=this.random()*Math.PI*2;
  mission.aim={x:clamp(point.x+CinderDMath.cos(a)*e,1,this.map.w-1),y:clamp(point.y+CinderDMath.sin(a)*e,1,this.map.h-1)};
 }
 s.missions.push(mission);
 this.transmitFireMission(mission,'request');
 return null;
};

/* The best man to observe: he has to be able to see the target and to reach the net. A
   leader with a radio is preferred, because he is the one who will be listened to. */
P.bestObserver=function(team     ,point     ){
 const candidates=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&u.radio&&(u.radioBattery??1)>=.1);
 const scored=candidates.map((u     )=>({u,
  sees:dist(u,point)<600*this.visibility&&this.sight(u,{x:point.x,y:point.y}),
  d:dist(u,point)}));
 const seeing=scored.filter((c     )=>c.sees).sort((a     ,b     )=>a.d-b.d);
 if(seeing.length)return seeing[0].u;
 return scored.sort((a     ,b     )=>a.d-b.d)[0]?.u||null;
};

/* The gun position is a station, not a man on the map: it answers on the net from several
   kilometres away, and the SHOT and SPLASH calls come from it rather than from the observer,
   because that is who is actually saying them. */
P.supportStation=function(team     ,kind     ){
 const s=this.support[team];
 s.stations??={};
 return s.stations[kind]??={id:'battery:'+team+':'+kind,station:true,team,alive:true,
  x:s.battery.x,y:s.battery.y,callsign:ASSETS[kind].call};
};

/* (7.316) The man at the battery's set, whose voice its SHOT and SPLASH are in: one of its crew where its tubes stand on the
   field (tubes.js), else its signaller at the gun line off the map, a man of the side made as aircrew are (aircrew.js
   makeAside: his own name list, none of the battle's dice), the same man all battle. */
function batteryMan(sim     ,team     ,kind     ){
 const B=sim.standingBattery?sim.standingBattery(team,kind):null;
 if(B)for(const T of B.tubes||[])for(const id of T.crew||[]){const u=sim.unitById(id);if(u&&u.alive&&!u.incapacitated)return u;}
 const AC=(root       ).CinderAircrew,s=sim.support&&sim.support[team];
 if(!AC||!AC.makeAside||!s)return null;
 const men=s.men||(s.men={});
 if(men[kind]===undefined)men[kind]=AC.makeAside(sim,team,'battery:'+team+':'+kind+':signaller')||null;
 return men[kind];
}
P.transmitFireMission=function(mission     ,phase     ){
 if(!this.transmit)return;
 const observer=this.unitById(mission.observer);
 if(!observer||!observer.alive)return;
 const asset=ASSETS[mission.kind];
 const net=this.commandNet&&this.commandNet.platoons.find((p     )=>p.squads.includes(observer.squad));
 const to=net&&this.unitById(net.leader)!==observer?this.unitById(net.leader):
  this.units.find((u     )=>u.alive&&u.team===observer.team&&u!==observer);
 if(!to)return;
 const grid=this.digits(this.gridOf(mission.aim));
 const text=({
  request:`${asset.call}, THIS IS ${this.callsign(observer)}, FIRE MISSION. GRID ${grid}, ENEMY INFANTRY IN THE OPEN${mission.dangerClose?', DANGER CLOSE':''}. OVER.`,
  shot:`${this.callsign(observer)}, THIS IS ${asset.call}, SHOT. OVER.`,
  splash:`${this.callsign(observer)}, THIS IS ${asset.call}, SPLASH. OVER.`,
  adjust:`${asset.call}, THIS IS ${this.callsign(observer)}, ${mission.correction||'ADD FIVE ZERO'}. OVER.`,
  effect:`${asset.call}, THIS IS ${this.callsign(observer)}, FIRE FOR EFFECT. OVER.`,
  end:`${asset.call}, THIS IS ${this.callsign(observer)}, END OF MISSION, EFFECTS UNCONFIRMED. OUT.`,
  blind:`${asset.call}, THIS IS ${this.callsign(observer)}, UNOBSERVED, FIRE FOR EFFECT. OVER.`,
  inbound:`ALL STATIONS ${this.callsign(observer)}, ${asset.call} INBOUND, GRID ${grid}, HEADS DOWN. OUT.`
 }       )[phase];
 if(!text)return;
 // SHOT and SPLASH are the battery's words; everything else is the observer's.
 const battery=['shot','splash'].includes(phase);
 this.transmit({
  from:battery?this.supportStation(mission.team,mission.kind):observer,by:battery?batteryMan(this,mission.team,mission.kind):undefined,
  to:battery?observer:to,net:'SUPPORT:'+mission.team,type:'FIRE MISSION',
  quality:battery?.58:undefined,
  priority:phase==='splash'||phase==='inbound'?'flash':'priority',text});
};

/* A shell in the air. `at` is when it lands; the whistle starts a couple of seconds before,
   which is exactly as much warning as anybody gets. */
P.scheduleShell=function(mission     ,point     ,scale     ){
 const asset=ASSETS[mission.kind];
 const tof=asset.tof[0]+this.random()*(asset.tof[1]-asset.tof[0]);
 this.incoming.push({
  x:point.x,y:point.y,at:this.time+tof,team:mission.team,kind:mission.kind,
  scale:scale===undefined?asset.blast:scale,mission:mission.id,
  whistleAt:this.time+tof-2.4,whistled:false
 });
 // The report of the battery firing, from wherever the battery is.
 const s=this.support[mission.team];
 this.sound('support-launch',{x:s.battery.x,y:s.battery.y,size:asset.blast,volume:.9});
 return tof;
};

/* Dispersion: a round goes where the gun is pointed plus an error. The ranging round gets the
   larger error because nobody has corrected anything yet. */
P.shellPoint=function(mission     ,spread     ){
 const a=this.random()*Math.PI*2,r=Math.sqrt(this.random())*spread;
 return{x:clamp(mission.aim.x+CinderDMath.cos(a)*r,1,this.map.w-1),
        y:clamp(mission.aim.y+CinderDMath.sin(a)*r,1,this.map.h-1)};
};

P.updateFireSupport=function(dt     ){
 if(!this.support)return;
 // Rounds already in the air.
 const live=[];
 for(const shell of this.incoming){
  if(!shell.whistled&&this.time>=shell.whistleAt){
   shell.whistled=true;
   this.sound('support-incoming',{x:shell.x,y:shell.y,size:ASSETS[shell.kind].blast,volume:1});
  }
  if(this.time>=shell.at){
   const at={x:shell.x,y:shell.y,z:(this.heightAt?.(shell.x,shell.y)||0)+.4,
    blastScale:shell.scale,owner:null,team:shell.team,supportKind:shell.kind==='air'?'air':'artillery',
    fall:shell.descent||null};   /* (7.264) the way it came down: the crater it digs runs on that way (craters.js) */
   /* (Bursts) where its fuze sets it off: on the ground, in it, or over it (fuzes.js) */
   this.blast(S.fuzeBurst?S.fuzeBurst(this,shell,at,shell.kind==='mortar'?'mortar':'shell'):at);
   // The observer notes where it actually fell, if he watched it fall.
   const mission=this.missionById(shell.mission);
   if(mission&&mission.state==='SHOT'){
    const observer=this.unitById(mission.observer);
    mission.observed=observer&&observer.alive&&this.sight(observer,shell)?{x:shell.x,y:shell.y}:null;
    mission.impactAt=this.time;
   }
   continue;
  }
  live.push(shell);
 }
 this.incoming=live;

 for(const s of this.support){
  for(const mission of s.missions){
   if(mission.state==='COMPLETE'||this.time<mission.nextAt)continue;
   const asset=ASSETS[mission.kind];
   const observer=this.unitById(mission.observer);
   if(!observer||!observer.alive){mission.state='COMPLETE';continue;}

   if(mission.state==='REQUESTED'){
    if(asset.key==='air'){this.launchAircraft(mission);continue;}
    /* Registered: straight to fire for effect. */
    if(mission.registered){
     mission.state='EFFECT';mission.rounds=0;mission.nextAt=this.time;
     this.transmitFireMission(mission,'effect');
     this.log('FIRE MISSION',asset.label+': '+mission.registered+', fire for effect');
     continue;
    }
    mission.state='SHOT';
    const tof=this.scheduleShell(mission,this.shellPoint(mission,asset.ranging),asset.blast);
    this.transmitFireMission(mission,'shot');
    mission.splashAt=this.time+tof-4;
    mission.nextAt=this.time+tof+3;
    mission.splashed=false;
    continue;
   }
   if(mission.state==='SHOT'){
    /* The correction. If he saw the fall of shot he moves the aim point back onto the
       target; if he did not, the mission goes to effect uncorrected and stays wide. */
    if(mission.observed){
     const dx=mission.target.x-mission.observed.x,dy=mission.target.y-mission.observed.y;
     mission.aim={x:mission.aim.x+dx*.85,y:mission.aim.y+dy*.85};
     const far=Math.hypot(dx,dy);
     mission.correction=(dx>0?'ADD ':'DROP ')+this.digits(Math.round(Math.abs(dx)/10)*10)+
      ', '+(dy>0?'RIGHT ':'LEFT ')+this.digits(Math.round(Math.abs(dy)/10)*10);
     mission.adjustments++;
     if(far>asset.dispersion&&mission.adjustments<=asset.adjust){
      this.transmitFireMission(mission,'adjust');
      const tof=this.scheduleShell(mission,this.shellPoint(mission,asset.ranging*.45),asset.blast);
      mission.nextAt=this.time+tof+3;
      mission.splashAt=this.time+tof-4;mission.splashed=false;
      continue;
     }
    }else mission.blind=true;
    mission.state='EFFECT';
    this.transmitFireMission(mission,mission.blind?'blind':'effect');
    mission.nextAt=this.time+2;
    mission.rounds=0;
    continue;
   }
   if(mission.state==='EFFECT'){
    if(mission.rounds>=(mission.effectRounds||asset.effect)){
     mission.state='COMPLETE';
     this.transmitFireMission(mission,'end');
     this.log('FIRE MISSION',asset.label+' complete at grid '+this.gridOf(mission.aim));
     continue;
    }
    const spread=asset.effectSpread*(mission.blind?2.4:1);
    let aim=mission.aim;
    if(mission.sheaf){
     /* Each tube on its own point along the line. */
     const k=mission.rounds%asset.tubes,along=(asset.tubes>1?k/(asset.tubes-1)-.5:0)*mission.sheaf.width;
     aim={x:clamp(aim.x+mission.sheaf.axis.x*along,1,this.map.w-1),y:clamp(aim.y+mission.sheaf.axis.y*along,1,this.map.h-1)};
    }
    this.scheduleShell(mission,this.shellPoint({aim},spread),asset.blast);
    mission.rounds++;
    mission.nextAt=this.time+.55+this.random()*.5;
    continue;
   }
  }
  s.missions=s.missions.filter((m     )=>m.state!=='COMPLETE'||this.time-m.opened<90);
 }
 // Splash warnings, which are separate from the mission clock.
 for(const s of this.support)for(const m of s.missions){
  if(m.splashAt&&!m.splashed&&this.time>=m.splashAt){m.splashed=true;this.transmitFireMission(m,'splash');}
 }
 this.updateAircraft(dt);
 if(this.time>=(this.supportAt||0)){this.supportAt=this.time+11;this.supportDirector();}
};

P.missionById=function(id     ){
 for(const s of this.support||[])for(const m of s.missions)if(m.id===id)return m;
 return null;
};

/* ---- air ---------------------------------------------------------------------------------

   An aircraft is not a shell with a longer fuse. It comes in along an axis, it is audible
   before it is dangerous, it delivers over a few seconds, and then it is gone — and the noise
   of it is most of its effect on the people underneath. */
P.launchAircraft=function(mission     ){
 const asset=ASSETS.air;
 const from=this.bases[mission.team]<this.map.w/2?-1:1;
 const axis=CinderDMath.atan2((this.random()-.5)*.6,from>0?-1:1);
 const plane={
  mission:mission.id,team:mission.team,kind:'attack',
  x:mission.aim.x-CinderDMath.cos(axis)*700,y:mission.aim.y-CinderDMath.sin(axis)*700,
  id:'attack:'+mission.id,z:120,angle:axis,speed:165,released:false,rounds:0,nextAt:0,
  target:{x:mission.aim.x,y:mission.aim.y},gone:false
 };
 this.aircraft.push(plane);
 mission.state='INBOUND';mission.rounds=0;mission.nextAt=Infinity;
 this.transmitFireMission(mission,'inbound');
 this.airCall(mission,'CHECKING IN. INBOUND.');
 this.log('AIR SUPPORT','Attack aircraft inbound on grid '+this.gridOf(mission.aim));
};

/* (7.316) The aircraft's words are its pilot's (aircrew.js talker: a jet's pilot, a gunship's), so the record has his
   name and the page his voice in his army's tongue; and it answers by its own callsign, the one the observer calls it by
   (passes.js obsCall). Every one had answered as TALON, in an American voice, whichever side it flew for. */
function airCraftOf(sim     ,mission     ){
 for(const p of sim.aircraft||[])if(p.mission===mission.id)return p;
 for(const h of sim.rotors||[])if(h.warPass&&h.warPass.mission===mission.id)return h;
 return null;
}
P.airCall=function(mission     ,line     ,priority     ){
 const observer=this.unitById(mission.observer);
 if(!observer?.alive||!observer.radio||(observer.radioBattery??1)<.1)return;
 const craft=airCraftOf(this,mission),AC=(root       ).CinderAircrew;
 const call=craft&&craft.callsign?String(craft.callsign).split(' ')[0].toUpperCase():'TALON';
 const r=this.transmit({from:this.supportStation(mission.team,'air'),by:craft&&AC&&AC.talker?AC.talker(this,craft):null,
  to:observer,net:'AIR:'+mission.team,channel:'aviation',quality:.82,type:'AIR SUPPORT',priority:priority||'priority',
  text:`${this.callsign(observer)}, THIS IS ${call}, ${line} OVER.`});
 /* the record is the aircraft's, under the callsign it gives (the panel's, the datalink's): the side's one air station
    is only where its link comes from */
 if(r)r.fromCall=call;
};

P.updateAircraft=function(dt     ){
 if(!this.aircraft||!this.aircraft.length)return;
 const live=[];
 for(const plane of this.aircraft){
  const mission=this.missionById(plane.mission);
  plane.x+=CinderDMath.cos(plane.angle)*plane.speed*dt;
  plane.y+=CinderDMath.sin(plane.angle)*plane.speed*dt;
  const d=dist(plane,plane.target);
  // Engine, continuously, from wherever it currently is. Doppler is the audio module's job.
  if(this.tick%10===0)this.sound('support-aircraft',{id:plane.id,x:plane.x,y:plane.y,z:plane.z,volume:1,
   angle:plane.angle,speed:plane.speed});
  if(!plane.released&&!plane.aborted&&d<210){
   const observer=mission&&this.unitById(mission.observer);
   const link=observer?.alive&&observer.radio&&(observer.radioBattery??1)>=.1;
   const danger=mission&&!mission.dangerClose&&this.dangerClose(plane.team,plane.target,'air');
   if(!mission||!link||danger){
    plane.aborted=true;
    if(mission){mission.state='ABORTED';mission.abortReason=danger?'Friendlies in the target area':'Observer radio lost';this.airCall(mission,'ABORT. '+(danger?'FRIENDLIES IN THE TARGET AREA.':'UNABLE TO CONTACT OBSERVER.'),'flash');}
   }else{
   plane.released=true;
   mission.state='ATTACK';this.airCall(mission,'IN HOT.');
   this.sound('support-gunrun',{x:plane.x,y:plane.y,z:plane.z,volume:1,angle:plane.angle});
   }
  }
  if(plane.released&&plane.rounds<ASSETS.air.effect&&this.time>=plane.nextAt){
   plane.nextAt=this.time+.32;
   const along=plane.rounds/ASSETS.air.effect-.5;
   const point={
    x:clamp(plane.target.x+CinderDMath.cos(plane.angle)*along*46+(this.random()-.5)*ASSETS.air.effectSpread,1,this.map.w-1),
    y:clamp(plane.target.y+CinderDMath.sin(plane.angle)*along*46+(this.random()-.5)*ASSETS.air.effectSpread,1,this.map.h-1)};
   // Finite stores fly to their impact point; the aircraft does not create an instant blast.
   const flight=Math.hypot(plane.x-point.x,plane.y-point.y,plane.z)/400;
   this.incoming.push({...point,at:this.time+flight,team:plane.team,kind:'air',
    scale:ASSETS.air.blast,mission:plane.mission,whistleAt:Infinity,whistled:true});
   plane.rounds++;
   if(mission)mission.rounds=plane.rounds;
   if(plane.rounds===ASSETS.air.effect&&mission){mission.state='EGRESS';this.airCall(mission,'WEAPONS AWAY. OFF TARGET.');}
  }
  // Away, and off the map.
  if(plane.x<-900||plane.x>this.map.w+900||plane.y<-900||plane.y>this.map.h+900){
   if(mission){mission.state='COMPLETE';mission.nextAt=Infinity;this.airCall(mission,'RETURNING TO BASE.');}continue;
  }
  live.push(plane);
 }
 this.aircraft=live;
};

/* ---- who asks for it ----------------------------------------------------------------------

   The AI calls a mission on a cluster of contacts it has actually been told about, which
   means artillery is only ever as good as the reporting. A side that has lost its radios does
   not get artillery support; it gets a battery waiting for a call that never comes. */
P.supportDirector=function(){
 if(!this.commandNet||!this.support)return;
 for(const team of [0,1]){
  if(!(team===1||this.autoplay||this.sideRunsItself&&this.sideRunsItself(team)))continue; // the player asks for his own, unless his side runs itself (a camp's life, camp.ts)
  const kinds=Object.keys(this.support[team].available).filter(k=>this.supportAvailable(team,k));
  if(!kinds.length)continue;
  const reports=(this.picture?this.picture(team):this.commandNet.platoons.filter((p     )=>p.team===team)
   .flatMap((p     )=>p.reports)).filter((r     )=>this.time-r.time<25);
  if(reports.length<3)continue;
  // The densest cluster of reports is the target; one report is a man, three is a position.
  let best=null,bestCount=0;
  for(const r of reports){
   const near=reports.filter((o     )=>dist(o,r)<28);
   if(near.length>bestCount){bestCount=near.length;best={
    x:near.reduce((s     ,o     )=>s+o.x,0)/near.length,y:near.reduce((s     ,o     )=>s+o.y,0)/near.length};}
  }
  if(!best||bestCount<3)continue;
  /* Which asset suits the target. A handful of men in a hedgerow is a mortar target; a
     position eight or more contacts deep is worth the battery; armour, or something far
     enough back that the guns will be slow to reach it, is what the aircraft is for. */
  const armour=reports.some((r     )=>r.vehicle&&dist(r,best)<40);
  const ownCentre=this.units.filter((u     )=>u.alive&&u.team===team);
  const depth=ownCentre.length?dist(best,{x:ownCentre.reduce((a     ,u     )=>a+u.x,0)/ownCentre.length,
   y:ownCentre.reduce((a     ,u     )=>a+u.y,0)/ownCentre.length}):0;
  const order=armour?['air','gun','mortar']:bestCount>=6?['gun','mortar','air']:
   depth>120?['air','mortar','gun']:['mortar','gun','air'];
  kinds.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  for(const kind of kinds){
   let error=this.callForFire(team,kind,best,null,{});
   /* A commander whose men are pinned will accept risk he would otherwise refuse — but not
      unlimited risk: inside about half the danger distance the answer stays no. */
   if(error&&error.startsWith('Danger close')){
    const nearest=this.dangerClose(team,best,kind);
    const pressed=this.units.some((u     )=>u.alive&&u.team===team&&dist(u,best)<140&&u.suppression>.45);
    if(pressed&&nearest&&dist(nearest,best)>ASSETS[kind].danger*.55){
     error=this.callForFire(team,kind,best,null,{force:true});
     if(error===null)this.log('DANGER CLOSE','Supporting fire accepted inside the safety distance');
    }
   }
   if(error===null)break;
  }
 }
};

P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 this.updateFireSupport(dt);
};
})(typeof globalThis!=='undefined'?globalThis:this);
