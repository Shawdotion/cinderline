/* GENERATED from src/mode-house.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* One man, one house, and everything else inside it.

   A deliberately small scenario, built to exercise the parts of this simulation that the
   company-scale battles never reach: a single named soldier, rooms measured in metres, an
   ammunition state that matters after the fourth magazine, and hand-to-hand combat as the
   thing that actually happens rather than an edge case.

   The shape: he starts at the south door of a nine-room house and has to reach the north
   stair. The house already has occupants. More come in through the windows while he is
   working through it, and they come faster the deeper in he goes, because noise draws them.

   Why it is hard rather than merely dense:

   - He carries five magazines. The house holds more infected than that, so at some point the
     rifle is a club, and the melee model is what decides the rest of it.
   - A doorway is a fight he cannot avoid and cannot flank. Reach wins the first exchange, so
     going through a door with a bayonet is survivable and going through one with a pistol is
     usually not.
   - Being grabbed is the thing that kills him. One infected holding him is a problem; the
     second one arriving while he is held is the end. Every fight is therefore about not
     letting a second one reach him, which means fighting in doorways and corners on purpose.
   - Nothing regenerates. The bleeding, shock and treatment model is the same one the
     battalion battles use, and there is nobody to treat him.

   The horde machinery, flow field and infected types are all zombies.js, unchanged; this is a
   scenario laid on top of survival mode, not a second horde implementation. */
(function(root){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,resolve=P.resolveObjectives,director=P.survivalDirector,step=P.step;

const RULES={
 w:42,h:36,
 magazines:5,
 initial:9,            // infected already in the house
 outside:6,            // and in the grounds
 trickle:13,           // seconds between arrivals once he is inside
 pressure:.55          // how much the trickle accelerates as he gets deeper
};
S.houseRules=RULES;

/* The house: nine rooms over two ranges with a hall down the middle, a back kitchen and a
   stair at the north end. Every internal door is a real gap; every window is a real gap at
   window height, which is how the infected get in. */
function buildHouse(sim     ){
 const wall=(x1     ,y1     ,x2     ,y2     ,opt     )=>{
  opt=opt||{};
  const material=opt.material||'brick',h=opt.h===undefined?2.9:opt.h,t=opt.t===undefined?.42:opt.t,
        hp=opt.hp===undefined?280:opt.hp,z=opt.z||0;
  const horizontal=Math.abs(x2-x1)>=Math.abs(y2-y1);
  const from=horizontal?Math.min(x1,x2):Math.min(y1,y2),to=horizontal?Math.max(x1,x2):Math.max(y1,y2);
  const gaps=(opt.gaps||[]).slice().sort((a     ,b     )=>a[0]-b[0]);
  let cursor=from;const runs=[];
  for(const [centre,width] of gaps){
   if(centre-width/2>cursor)runs.push([cursor,centre-width/2]);
   cursor=Math.max(cursor,centre+width/2);
  }
  if(cursor<to)runs.push([cursor,to]);
  for(const [a,b] of runs){
   if(b-a<.12)continue;
   const o=horizontal?sim.object((a+b)/2,y1,b-a,t,h,material,hp,z)
                     :sim.object(x1,(a+b)/2,t,b-a,h,material,hp,z);
   o.building=0;
  }
 };
 // A window: sill below, lintel above, gap between. Boarded ones are the full height.
 const windows=(x1     ,y1     ,x2     ,y2     ,spots     )=>{
  for(const [centre,width,boarded] of spots){
   const horizontal=Math.abs(x2-x1)>=Math.abs(y2-y1);
   const a=centre-width/2,b=centre+width/2;
   if(boarded){
    if(horizontal)sim.object(centre,y1,width,.42,2.9,'wood',95).building=0;
    else sim.object(x1,centre,.42,width,2.9,'wood',95).building=0;
   }else{
    if(horizontal){
     sim.object(centre,y1,width,.42,.92,'brick',260,0).building=0;
     sim.object(centre,y1,width,.42,.75,'brick',240,2.15).building=0;
    }else{
     sim.object(x1,centre,.42,width,.92,'brick',260,0).building=0;
     sim.object(x1,centre,.42,width,.75,'brick',240,2.15).building=0;
    }
   }
  }
 };
 const x=21,y=18,w=22,d=20;
 sim.buildings.push({id:0,x,y,w,d});
 // Shell. One door south (the way in), one door north (the way out).
 wall(x-w/2,y+d/2,x+w/2,y+d/2,{gaps:[[x,1.3]]});
 wall(x-w/2,y-d/2,x+w/2,y-d/2,{gaps:[[x+6,1.3]]});
 wall(x-w/2,y-d/2,x-w/2,y+d/2,{gaps:[]});
 wall(x+w/2,y-d/2,x+w/2,y+d/2,{gaps:[]});
 // Windows: three a side, two of them boarded, which is where they come through.
 windows(x-w/2,y-d/2,x-w/2,y+d/2,[[y-6,1.5,false],[y,1.5,true],[y+6,1.5,false]]);
 windows(x+w/2,y-d/2,x+w/2,y+d/2,[[y-6,1.5,false],[y+5,1.5,true]]);
 windows(x-w/2,y+d/2,x+w/2,y+d/2,[[x-7,1.6,false]]);
 // The hall, running south to north, with the stair at the top.
 wall(x-2.6,y-d/2+1,x-2.6,y+d/2,{material:'wood',h:2.7,hp:75,gaps:[[y+5,1.1],[y-3,1.1]]});
 wall(x+2.6,y-d/2+1,x+2.6,y+d/2,{material:'wood',h:2.7,hp:75,gaps:[[y+6,1.1],[y-1,1.1]]});
 // West range: three rooms.
 wall(x-w/2,y+3,x-2.6,y+3,{material:'wood',h:2.7,hp:75,gaps:[[x-8,1.1]]});
 wall(x-w/2,y-3,x-2.6,y-3,{material:'wood',h:2.7,hp:75,gaps:[[x-5,1.1]]});
 // East range: three rooms, offset, so the two halves never line up.
 wall(x+2.6,y+5,x+w/2,y+5,{material:'wood',h:2.7,hp:75,gaps:[[x+8,1.1]]});
 wall(x+2.6,y-1,x+w/2,y-1,{material:'wood',h:2.7,hp:75,gaps:[[x+5,1.1]]});
 wall(x+2.6,y-6,x+w/2,y-6,{material:'wood',h:2.7,hp:75,gaps:[[x+9,1.1]]});
 // The stair well at the north end: a solid box with one way past it.
 wall(x-1.4,y-d/2+1,x+1.4,y-d/2+1,{material:'concrete',h:2.9,hp:420});
 // Furniture. Every room has something to be trapped against.
 for(const [px,py,pw,pd,ph] of [
  [x-7,y+6,1.9,.9,1.1],[x-8,y+1,1.6,1.6,.95],[x-6,y-6,1.8,.8,1.15],
  [x+7,y+8,2,.9,1.05],[x+6,y+2,1.5,1.5,.9],[x+8,y-4,1.7,.9,1.1],[x+7,y-8,1.4,1.4,1.2],
  [x,y+7,1.2,.8,1.05],[x-.5,y-5,1.6,.9,1]])sim.object(px,py,pw,pd,ph,'wood',70);
 // Outside: a yard wall and a couple of vehicles, so the approach is not bare either.
 sim.object(6,30,8,.5,1.2,'brick',220);
 sim.object(36,8,.5,9,1.2,'brick',220);
 sim.object(34,30,3.2,2,1.5,'steel',320);
 sim.object(7,7,2.6,1.8,1.3,'concrete',320);
 /* He starts INSIDE the south door, not in the yard. The house is what is surrounded; a man
    who begins three metres outside it is simply standing in the open with seven of them
    walking toward him, which is not the scenario. */
 return{entry:{x,y:y+d/2-1.6},exit:{x,y:y-d/2-2.6}};
}

P.setup=function(){
 setup.call(this);
 if((S.settings&&S.settings.scenario)!=='house'||this.mode!=='survival')return;
 this.scenario='house';
 this.map={w:RULES.w,h:RULES.h};
 this.objects=[];this.buildings=[];this.zones=[];this.relief=[];this.roads=[];
 this.vehicles=[];this.transports=[];this.sites=[];this.facilityProjects=[];
 const places=buildHouse(this);
 this.objects.forEach((o     ,i     )=>o.id=i);
 this.houseExit=places.exit;
 this.houseEntry=places.entry;
 this.sectors=[{name:'HOUSE',x:21,y:18,id:0,control:0,owner:-1,weight:1,contested:false}];

 /* One man. Everybody else on his side is removed before anything else looks at them, so
    there is no section to fall back on and no medic. */
 const survivor=this.units.find((u     )=>u.team===0&&!u.zombie)||this.units[0];
 this.units=[survivor];
 survivor.id=0;survivor.x=places.entry.x;survivor.y=places.entry.y;
 survivor.squad='LONE';survivor.path=[];survivor.goal=null;survivor.angle=-Math.PI/2;
 survivor.roe='free';survivor.stanceOrder='auto';survivor.manual=false;
 this.squads=[{key:'LONE',team:0,type:'ASSAULT',initial:1,index:0,aggression:1,flankSign:1}];
 if(this.equipWeapon)this.equipWeapon(survivor,'m4a1');
 if(this.initAmmunition){survivor.magazines=null;this.initAmmunition(survivor);
  survivor.magazines=survivor.magazines.slice(0,RULES.magazines);this.syncReserve(survivor);}
 /* The HQ the survival rules want is the stair he is trying to reach. It is also what the
    flow field uses as a fallback attractor, which is correct: they converge on the house. */
 this.hqs=[];
 const stair=this.object(places.exit.x,places.exit.y,2.2,1.6,2.4,'concrete',4000);
 stair.fixture='hq';stair.team=0;this.hqs[0]=stair;
 /* (Stage 2, S.houseLureModel; O's request i-o2) ...but the stair is where HE is going, not where anybody is: in the
    siege the HQ is where the living are, here nobody is at it. An occupant who has sensed nothing stands where it is;
    what draws them is him. Off, they walk toward his way out from the first second and meet him in the hall. */
 if(S.houseLureModel&&S.houseLureModel.on)stair.lure=false;
 this.modeState.maxWaves=99;this.modeState.nextWave=RULES.trickle;
 /* No economy in this scenario: there is nobody to buy anything from and nowhere for a truck
    to drive to on a forty-metre map. */
 this.modeState.aiAt=Infinity;this.modeState.queues=[[],[]];this.modeState.credits=[0,0];
 this.rebuildSpatial();
 this.resetCommandNet?.();

 // The occupants: inside the rooms, and a few in the grounds.
 this.housePopulate();
 this.operationLimit=900;
 this.log('THE HOUSE','One rifle, '+RULES.magazines+' magazines, nine rooms. Reach the north stair.');
};

/* The 6.2 review — THE HOUSE'S OWN STARTING CONDITION (S.houseStartModel). The occupants stood at fixed points, one of them
   in the hall four metres in front of where he steps in, and houseSpawn's re-place for a blocked point could put one
   anywhere, once 0.3 m from him. Over 24 seeds the nearest at the start was 0.3-5.2 m off in clear sight on every seed,
   and with the living switches on 12 of 24 were lost within 30 s, "dragged down inside the house" before the man had
   done anything (8 and 6 with them off: the stage does not touch the interior). The integrator's rule for the rescue's
   house and the crew's wreck (outbreak.js seenAtStart: they have lived this long because nothing that could see them
   stands where it would) is the house's too: no occupant starts where its type would see him at the door (its sight in
   this light, siege rules: zombies.js hordeSees, and a clear line to him), and none within a few metres of him whatever
   is between. The same nine are in the house, in its rooms; the grounds and the trickle are as they were, and a body
   re-placed off a blocked point never lands beside him. A STARTING CONDITION, not a difficulty: what happens after is
   the house's. S.houseStartModel.on is the switch (S.livingSwitches): off, as before. */
const HSTART={on:true,near:5,tries:40,stats:{moved:0,placed:0}};
S.houseStartModel=HSTART;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('houseStartModel'))L.push('houseStartModel');}
const houseKind=(index     )=>index%9===4?'brute':index%3===0&&index>=50?'runner':'walker';
/* Would one of this kind at p see him where he stands (or be on top of him)? */
P.houseSeesHim=function(p     ,kind     ){
 const man=this.units[0];if(!man)return false;
 const d=Math.hypot(p.x-man.x,p.y-man.y);
 if(d<HSTART.near)return true;
 const T=S.zombieTypes&&S.zombieTypes[kind]||{sense:22};
 let light=1;try{light=this.infectedLight?this.infectedLight(man):1;}catch(e){light=1;}
 if(!(d<T.sense*light))return false;
 return !!this.sight({x:p.x,y:p.y,posture:'stand',id:-1},man);
};
const INSIDE=[[13,24],[13,13],[28,25],[29,20],[28,11],[21,22],[21,12],[14,19],[27,15],[17,9],[25,8]];
/* Each occupant that would see him where he stands (or is beside him) goes to the next room's point that would not, else
   anywhere in the house that would not. Before the first step, on the sealed house. */
P.houseStartPlace=function(){
 const first=this._houseFirst;this._houseFirst=null;if(!first)return;
 for(const {u,i} of first){
  if(!u||!u.alive||!this.houseSeesHim(u,u.zombie||houseKind(i)))continue;
  let p=null;
  for(let k=1;k<=HSTART.tries&&!p;k++){
   const c=k<INSIDE.length?INSIDE[(i+k)%INSIDE.length]:[11+this.random()*20,9+this.random()*18];
   const q={x:clamp(c[0]+(this.random()-.5)*1.6,3,RULES.w-3),y:clamp(c[1]+(this.random()-.5)*1.6,3,RULES.h-3)};
   if(!this.blocked(q.x,q.y,.35)&&!this.houseSeesHim(q,u.zombie||houseKind(i)))p=q;
  }
  if(!p)p={x:25,y:8};
  u.x=p.x;u.y=p.y;u.path=[];HSTART.stats.moved++;
 }
 HSTART.stats.placed+=first.length;
};
P.housePopulate=function(){
 const inside=INSIDE;
 for(let i=0;i<RULES.initial;i++){
  const p=inside[i%inside.length];
  const u=this.houseSpawn({x:clamp(p[0]+(this.random()-.5)*1.6,3,RULES.w-3),
                   y:clamp(p[1]+(this.random()-.5)*1.6,3,RULES.h-3)},i);
  /* (S.houseStartModel: looked at again once the house is built and sealed, before the first step: what can see
     him is moved then. A line of sight read during setup reads walls not yet seated: seat.js.) */
  if(HSTART.on)(this._houseFirst||(this._houseFirst=[])).push({u,i});
 }
 /* Outside, and never within twelve metres of where he steps off: being grabbed before he
    has taken a pace is not a scenario, it is a bug. */
 for(let i=0;i<RULES.outside;i++){
  let p=null;
  for(let tries=0;tries<30&&!p;tries++){
   const a=this.random()*Math.PI*2,r=13+this.random()*7;
   const q={x:clamp(21+CinderDMath.cos(a)*r,3,RULES.w-3),y:clamp(18+CinderDMath.sin(a)*r,3,RULES.h-3)};
   if(dist(q,this.houseEntry)>12)p=q;
  }
  this.houseSpawn(p||{x:5,y:5},i+50);
 }
};

P.houseSpawn=function(p     ,index     ){
 /* (S.houseStartModel: a re-placed body never lands within a few metres of him.) */
 const man=HSTART.on?this.units[0]:null;
 const beside=(q     )=>!!(man&&!man.zombie&&man.alive&&Math.hypot(q.x-man.x,q.y-man.y)<HSTART.near);
 for(let tries=0;(this.blocked(p.x,p.y,.35)||tries>0&&beside(p))&&tries<25;tries++){
  p={x:clamp(3+this.random()*(RULES.w-6),3,RULES.w-3),y:clamp(3+this.random()*(RULES.h-6),3,RULES.h-3)};
 }
 const u=this.newInfantry(1,'RIFLE','HORDE',p);
 /* Mostly walkers indoors — a runner in a corridor is not a fight, it is an ambush — with a
    brute every fifth and a runner every third outside. */
 u.zombie=index%9===4?'brute':index%3===0&&index>=50?'runner':'walker';
 u.roe='hold';u.stanceOrder='stand';u.cooldown=0;u.rounds=0;
 return u;
};

/* Pressure rather than waves: one at a time, faster the further in he is, so the house gets
   worse as he commits to it. */
P.survivalDirector=function(m     ){
 if(this.scenario!=='house')return director.call(this,m);
 const survivor=this.units[0];
 if(!survivor)return;
 const depth=clamp(1-(dist(survivor,this.houseExit)/28),0,1);
 const gap=RULES.trickle*(1-RULES.pressure*depth);
 if(this.time>=m.nextWave){
  m.nextWave=this.time+gap;
  m.wave++;
  const a=this.random()*Math.PI*2,r=17+this.random()*7;
  this.houseSpawn({x:clamp(21+CinderDMath.cos(a)*r,3,RULES.w-3),y:clamp(18+CinderDMath.sin(a)*r,3,RULES.h-3)},m.wave+50);
 }
 for(const u of this.infectedAll())if(u.zombie&&!u.alive&&!u.rewarded){u.rewarded=true;m.kills++;}
};

P.resolveObjectives=function(dt     ){
 if(this.scenario!=='house')return resolve.call(this,dt);
 const survivor=this.units[0];
 const standing=this.infectedAll().filter((u     )=>u.zombie&&u.alive).length;
 this.capture=survivor&&survivor.alive?clamp(1-dist(survivor,this.houseExit)/26,0,1):0;
 if(!survivor||!survivor.alive){
  this.result='DEFEAT';
  this.endReason=survivor&&survivor.dead?'Killed in the house':'Dragged down inside the house';
 }else if(dist(survivor,this.houseExit)<2.4){
  this.result='VICTORY';
  this.endReason='Reached the stair with '+(survivor.reserveRounds+survivor.rounds)+
   ' rounds left and '+standing+' still standing';
 }else if(this.time>=this.operationLimit){
  this.result='DEFEAT';
  this.endReason='Still in the house when the light went. '+standing+' of them still standing';
 }
};

/* His mission is the stair, not a perimeter round it: getting there is the win, and a man in a
   house full of the dead does not stop to wait for orders when one comes through a door. */
(S.missionHooks??=[]).push(function(           team     ){
 if(this.scenario!=='house'||team!==0||!this.houseExit)return null;
 const exit=this.houseExit;
 return{type:'CUSTOM',plan(team     ,free     ,picture     ,tasks     ,why     ){
  /* `arrive`: the stair itself, not fighting positions near it — the win is within 2.4 m. */
  for(const q of free)tasks[q.key]=S._newTask('MOVE',{x:exit.x,y:exit.y},{pressOn:true,arrive:1.2,label:'the north stair',reason:'Get to the north stair'});
  why.push('Making for the north stair');
 }};
});

P.step=function(dt     ){if(this.result)return;if(this._houseFirst&&HSTART.on)this.houseStartPlace();step.call(this,dt);};
})(typeof globalThis!=='undefined'?globalThis:this);
