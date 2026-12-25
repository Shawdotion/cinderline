/* GENERATED from src/drones.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Factions 4.3 — drones.

   The thing that has changed infantry fighting most in the last few years is the small drone, and none of it
   was here. Four kinds are, with what they actually do and what actually stops them:

     RECONNAISSANCE QUADCOPTER   a commercial-class quad a hundred metres up, hovering or creeping, nearly
                                 silent from the ground beyond a few tens of metres and a speck against the sky.
                                 What its camera sees goes to its side's company commander — a man in the open,
                                 a vehicle, a gun team — and it watches where the shells land, which is the
                                 difference between a mortar walking onto a trench and a mortar ploughing a field.
                                 By night only the ones with a thermal camera see anything.
     BOMBER QUADCOPTER           a heavier quad with grenades slung under it. It finds a man who is not moving —
                                 in a hole, behind a wall, wounded — hovers sixty to eighty metres over him and
                                 lets one go. Four seconds of fall: wind drift, his own movement and the
                                 operator's hover are the error, and a man who hears it and moves is missed. Back
                                 to reload, and again.
     FPV STRIKE DRONE            a racing quad with a warhead, flown through goggles by a pilot kilometres back:
                                 thirty metres a second, low, and a whine that carries two hundred metres. It goes
                                 for vehicles first and then for men. Its video link is analogue and a jammer near
                                 the target takes it away — the picture goes, and it flies on into the ground
                                 where it was pointing. The fibre-optic ones trail a cable and cannot be jammed,
                                 and are slower for it.
     FIXED-WING RECONNAISSANCE   a small aircraft a kilometre up, circling. Out of reach and out of hearing; it
                                 sees a wide circle and spots for the guns.

   What men do about them is what men do. A man who hears one looks for it. Under a reconnaissance drone men stop
   moving in the open, and go to ground under trees and roofs; from under a bomber they move; at an FPV coming in
   they dive for cover, go flat, or — with a shotgun, or a clear shot and nerve — shoot at it. Rifle fire at a
   drone a hundred metres up almost never hits it; a shotgun at an FPV inside twenty-five metres often does. A
   side's jammers — on a few men, by its army's habits — take FPVs out of the air near them.

   Off, a few, many, or saturated: `S.settings.drones` 0 to 3, times the army's habit (factions.js). A side can have
   its own (The draw 7.11: `settings.sides[team].drones`), and one more step than saturated, 4, a swarm: a side whose
   drones are its main arm, several crews of each kind and something always overhead. Since Drone
   Crews 4.7 every quad and FPV is flown by a crew on the field — two or three men, an antenna, a case of kit,
   what they brought and no more — from where it takes off and lands (drone-crews.js); the brigade's fixed-wing,
   catapulted from tens of kilometres back, is the one still launched from off the map. Rain, a storm and a strong
   wind keep small drones on the ground. Figures — speeds, ranges, hit chances, the jam — are plausible values chosen to order these
   things correctly against one another, not measurements. */
(function(root){
'use strict';
const Sim=root.CinderSim;if(!Sim)return;
const {Simulation:S,dist,clamp}=Sim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,basePicture=P.picture,baseBlast=P.blast;

const DR     ={
 /* How many of a side's drones are up at once, by the setting, before its army's habit. */
 up:[0,1.2,3,5.5,9],
 launchEvery:[25,70],                  // seconds between launches when a side is below what it keeps up
 firstLaunch:[8,30],
 grounded:{weather:['RAIN','STORM','SNOWFALL'],wind:11},
 kinds:{
  isr:{label:'reconnaissance quadcopter',short:'RECON QUAD',speed:13,alt:[85,130],stay:[300,700],hear:75,noise:68,see:210,spot:[.55,.22,.07],
   jam:.006,hit:{rifle:.0015,mg:.006,shotgun:0,marksman:.004},engage:.08,size:.38},
  drop:{label:'bomber quadcopter',short:'BOMBER',speed:11,alt:[55,80],stay:[240,420],hear:120,noise:78,see:150,spot:[.5,.2,.06],
   jam:.02,hit:{rifle:.004,mg:.015,shotgun:.004,marksman:.008},engage:.35,size:.6,bombs:[2,3],reload:[110,200],
   bomb:{blastScale:.3,fragments:46,cep:1.6,label:'a grenade dropped from a drone'}},
  fpv:{label:'FPV strike drone',short:'FPV',speed:31,fiberSpeed:21,alt:[6,22],hear:210,noise:88,see:120,spot:[.45,.18,.05],
   jam:.3,hit:{rifle:.012,mg:.02,shotgun:.12,marksman:.012},engage:.7,size:.3,
   warhead:{blastScale:.5,fragments:60,label:'an FPV drone'}},
  wing:{label:'fixed-wing reconnaissance drone',short:'FIXED-WING',speed:28,alt:[650,1100],stay:[600,1200],hear:0,noise:0,see:700,spot:[.45,.2,.06],
   jam:.002,hit:{},size:1.4}
 },
 jammerRadius:140,                     // metres round a man with a trench jammer
 hideFor:[10,22],                      // seconds a man stays under cover from a reconnaissance drone
 shootRange:{isr:110,drop:100,fpv:40,wing:0},
 thermal:{coalition:.7,federation:.5,legion:.6,militia:.15,baseline:.4},
 spotCall:22                           // seconds between a side's drone-spotted fire missions
};
S.droneModel=DR;

function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

P.setup=function(){
 baseSetup.call(this);
 let level=clamp(Math.round(Number(S.settings&&S.settings.drones)||0),0,3);
 /* Each side its own, where the settings give one (The draw 7.11); the battle's level is then the higher of the two,
    so that everything that asks only whether there are drones over the fight hears yes when either side flies. */
 const sides=S.settings&&S.settings.sides,own=(t     )=>sides&&sides[t]&&sides[t].drones!=null?clamp(Math.round(Number(sides[t].drones)||0),0,DR.up.length-1):null;
 const levels=own(0)!=null||own(1)!=null?[own(0)??level,own(1)??level]:null;
 if(levels)level=Math.max(levels[0],levels[1]);
 this.drones={level,list:[],munitions:[],serial:0,seen:[new Map(),new Map()],
  next:[0,0],spotAt:[0,0],stats:[0,1].map(()=>({launched:0,sorties:0,bombs:0,strikes:0,hits:0,kills:0,spotted:0,missions:0,
   lost:{shot:0,jammed:0,crashed:0,struck:0},shotDown:0})),
  /* (Small things in the hand) how many of them are loose bodies in the air just now (drone-body.ts) */
  loose:0,
  rng:rngOf(((this.operationSeed||this.seed||1)^0x5d1d)>>>0)};
 if(levels)this.drones.levels=levels;
 if(!level)return;
 const r=this.drones.rng;
 for(const team of [0,1])this.drones.next[team]=DR.firstLaunch[0]+r()*(DR.firstLaunch[1]-DR.firstLaunch[0]);
 /* The jammers: a man here and there carries one, by his army's habit and how many drones it expects. */
 for(const team of [0,1]){
  const F=this.factionOf?this.factionOf(team):null,ew=F&&F.drones?F.drones.ew:.4;
  /* One to a section at most: the section commander's, or the first man's. */
  const bySquad=new Map();
  for(const u of this.units){
   if(u.team!==team||u.zombie||u.vehicle||!u.squad)continue;
   if(!bySquad.has(u.squad))bySquad.set(u.squad,[]);
   bySquad.get(u.squad).push(u);
  }
  for(const [key,men] of bySquad){
   if(r()>=ew*.6)continue;
   const lead=men.find((u     )=>this.commandNet?.squads?.[key]?.leader===u.id)||men[0];
   lead.jammer=true;
  }
 }
};

/* ---- who is up ---------------------------------------------------------------------------------------- */
/* A side's level: its own where it has one (The draw 7.11), otherwise the battle's. */
P.droneLevel=function(team     ){
 const D=this.drones;if(!D)return 0;
 return D.levels?D.levels[team?1:0]:D.level;
};
P.droneAllowance=function(team     ){
 const D=this.drones;if(!D||!D.level)return 0;
 const L=this.droneLevel(team);if(!L)return 0;
 const F=this.factionOf?this.factionOf(team):null;
 return DR.up[L]*(F&&F.drones?F.drones.use:1);
};
P.dronesGrounded=function(){
 const w=this.weather||'CLEAR';
 if(DR.grounded.weather.includes(w))return true;
 return (this.wind&&this.wind.speed||0)>DR.grounded.wind;
};
P.droneHome=function(team     ){
 const left=(this.bases&&this.bases[team]!=null?this.bases[team]:team?this.map.w:0)<this.map.w/2;
 return{x:left?-45:this.map.w+45,y:this.map.h*(.25+this.drones.rng()*.5)};
};
P.launchDrone=function(team     ,kind     ,task     ){
 const D=this.drones,K=DR.kinds[kind],r=D.rng,F=this.factionOf?this.factionOf(team):null;
 const home=this.droneHome(team);
 const alt=K.alt[0]+r()*(K.alt[1]-K.alt[0]);
 const d={id:'dr'+(++D.serial),team,kind,state:kind==='fpv'||kind==='drop'?'HUNT':'TRANSIT',x:home.x,y:home.y,z:kind==='wing'?alt:Math.min(alt,40),alt,
  heading:home.x<0?0:Math.PI,speed:0,home,born:this.time,until:this.time+(K.stay?K.stay[0]+r()*(K.stay[1]-K.stay[0]):600),
  thermal:r()<((F&&DR.thermal[F.key])??.4),fiber:kind==='fpv'&&F&&F.drones?r()<F.drones.fiber:false,
  bombs:kind==='drop'?Math.round(K.bombs[0]+r()*(K.bombs[1]-K.bombs[0])):0,sorties:0,
  task:task||null,watch:null,targetId:null,hp:1,jammedFor:0,seed:Math.floor(r()*1e9),kills:0,
  /* (Small things in the hand) struck by a solid thing it is a loose body of the battle's until it has righted itself or
     lies where it fell (drone-body.ts): that thing's name; how the drone lies now, and how it lay and where it was at the
     step's start (quaternions, for the drawing); a bit for each motor whose propeller has gone, for each whose arm has, and
     for which way that arm hangs; whether its power is out, whether it has been brought down so, how much of it is still
     heard, and when it came to rest */
  loose:false,thing:null,q:null,q0:null,props:0,arms:0,bent:0,dark:false,struck:false,loud:null,quiet:false,fell:0};
 if(d.state==='HUNT')d.watch=this.droneSearchPoint(d);
 D.list.push(d);
 D.stats[team].launched++;
 return d;
};
/* What a side sends next: what it keeps up, by its army's mixture, and an FPV only when there is something worth
   one that its picture holds. */
P.droneTasking=function(team     ){
 const D=this.drones,F=this.factionOf?this.factionOf(team):null,mix=F&&F.drones||{isr:.4,drop:.2,fpv:.3,wing:.1};
 const L=this.droneLevel(team);
 const mine=D.list.filter((d     )=>d.team===team&&d.state!=='GONE'&&d.state!=='DOWN');
 if(mine.length>=Math.round(this.droneAllowance(team)+(D.rng()<this.droneAllowance(team)%1?1:0)))return null;
 const have=(k     )=>mine.filter((d     )=>d.kind===k).length;
 /* Eyes first: nothing is sent to strike what nobody has found. */
 if(!have('isr')&&!have('wing'))return mix.wing>0&&L>=2&&D.rng()<mix.wing*1.5?'wing':'isr';
 const targets=this.droneTargets(team);
 const r=D.rng()*(mix.isr+mix.drop+mix.fpv+(L>=2?mix.wing:0));
 let k=r<mix.isr?'isr':r<mix.isr+mix.drop?'drop':r<mix.isr+mix.drop+mix.fpv?'fpv':'wing';
 if(k==='wing'&&have('wing'))k='isr';
 if(k==='fpv'&&!targets.length)k=L>=2?'drop':'isr';
 if(k==='drop'&&L<2)k='isr';
 if(k==='fpv'&&L<2)k='isr';
 return k;
};

/* ---- seeing ------------------------------------------------------------------------------------------- */
/* How hidden a man is from above: under a roof, not at all to be seen; under a crown, mostly hidden by day and
   half by a thermal camera; in the open, by whether he is moving and how flat he is. */
/* Room: the crowns a man might be under are asked of a grid of 16 m squares laid over the trees, each square listing
   every tree whose crown reaches into it, not of every tree on the map: 20,040 of them on a 5 km map, for every man a
   drone looks at and every site a drone crew weighs. Any crown over him gives the same answer, so which is found first
   does not matter; whether a tree is felled is read as it is asked. The grid is laid again when the list is another
   list or another length (trees do not move, and a crown keeps its size). */
const DCV=S.droneCoverModel||(S.droneCoverModel={on:true,cell:16});
const crowned=(t     )=>t.crownR>1.2&&Number.isFinite(t.x)&&Number.isFinite(t.y);
function crownGrid(sim     ,T     ){
 const G=sim._crownGrid;
 if(G&&G.src===T&&G.n===T.length&&G.C===DCV.cell)return G;
 const C=DCV.cell;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
 for(const t of T)if(crowned(t)){x0=Math.min(x0,t.x-t.crownR);y0=Math.min(y0,t.y-t.crownR);x1=Math.max(x1,t.x+t.crownR);y1=Math.max(y1,t.y+t.crownR);}
 if(!(x1>=x0)){x0=y0=x1=y1=0;}
 const nx=Math.floor((x1-x0)/C)+1,ny=Math.floor((y1-y0)/C)+1,cells=new Array(nx*ny).fill(null);
 for(let n=0;n<T.length;n++){const t=T[n];if(!crowned(t))continue;
  const i0=Math.floor((t.x-t.crownR-x0)/C),i1=Math.floor((t.x+t.crownR-x0)/C),j0=Math.floor((t.y-t.crownR-y0)/C),j1=Math.floor((t.y+t.crownR-y0)/C);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=j*nx+i;(cells[c]||(cells[c]=[])).push(n);}}
 return(sim._crownGrid={src:T,n:T.length,C,x0,y0,nx,ny,cells});
}
P.droneCover=function(u     ){
 if(this.buildingAt&&this.buildingAt(u.x,u.y))return 1;
 const T=this.trees;
 if(DCV.on===true&&T&&T.length){
  const G=crownGrid(this,T),i=Math.floor((u.x-G.x0)/G.C),j=Math.floor((u.y-G.y0)/G.C);
  const L=i>=0&&j>=0&&i<G.nx&&j<G.ny?G.cells[j*G.nx+i]:null;
  if(L!==null)for(let k=0;k<L.length;k++){const t=T[L[k]];
   if(t.felled||!(t.crownR>1.2))continue;
   const dx=t.x-u.x,dy=t.y-u.y;
   if(Math.abs(dx)<t.crownR&&Math.abs(dy)<t.crownR&&dx*dx+dy*dy<t.crownR*t.crownR*.7)return .75;
  }
  return 0;
 }
 for(const t of this.trees||[]){
  if(t.felled||!(t.crownR>1.2))continue;
  const dx=t.x-u.x,dy=t.y-u.y;
  if(Math.abs(dx)<t.crownR&&Math.abs(dy)<t.crownR&&dx*dx+dy*dy<t.crownR*t.crownR*.7)return .75;
 }
 return 0;
};
P.droneLook=function(d     ){
 const K=DR.kinds[d.kind],D=this.drones;
 const dark=this.isDark?this.isDark():this.timeOfDay==='night';
 if(dark&&!d.thermal)return;
 const fog=this.weather==='FOG'?.4:1;
 const reach=K.see*fog*(dark?.7:1);
 const seen=D.seen[d.team];
 for(const v of this.units){
  if(!v.alive||v.team===d.team||v.zombie||v.editorRemoved||v.pw||v.mounted)continue;
  const h=Math.hypot(v.x-d.x,v.y-d.y);if(h>reach)continue;
  const cover=this.droneCover(v);if(cover>=1)continue;
  /* Drones 5.0: only what is in the camera's picture, and not behind a roof from where it is (drone-flight.js). */
  if(S.droneSees&&!S.droneSees(this,d,v))continue;
  const moving=(v._speed||0)>.3||!!(v.path&&v.path.length);
  const base=moving?K.spot[0]:v.posture==='prone'?K.spot[2]:K.spot[1];
  let p=base*(1-cover*(d.thermal&&dark?.5:1))*(1-h/reach*.5)*(d.thermal&&dark?1.25:1);
  /* Under a thermal poncho, still, at night, he is nearly cold to it (Air Guard 4.5). */
  if(dark&&d.thermal&&v.thermalPoncho&&!moving)p*=(S.airGuardModel?S.airGuardModel.poncho:.3);
  if(D.rng()<p){
   if(!seen.has(v.id))D.stats[d.team].spotted++;
   seen.set(v.id,{id:v.id,x:v.x,y:v.y,time:this.time,kind:this.contactKind?this.contactKind(v):'infantry',vehicle:false,
    weapon:v.weapon,still:!moving,prone:v.posture==='prone',by:d.id});
  }
 }
 for(const v of this.vehicles||[]){
  if(!v.alive&&!(v.hp>0)||v.team===d.team||v.editorRemoved||v.departed||v.knockedOut)continue;
  const h=Math.hypot(v.x-d.x,v.y-d.y);if(h>reach*1.2)continue;
  if(D.rng()<.7){
   if(!seen.has('v:'+v.id))D.stats[d.team].spotted++;
   seen.set('v:'+v.id,{id:v.id,x:v.x,y:v.y,time:this.time,kind:'vehicle',vehicle:true,still:(v.speed||0)<.5,by:d.id,veh:v});
  }
 }
};
/* What a side's drones have found, fresh. */
P.droneContacts=function(team     ,fresh     ){
 const D=this.drones;if(!D)return[];
 const out=[];
 for(const [k,c] of D.seen[team]){if(this.time-c.time>(fresh||14)){D.seen[team].delete(k);continue;}out.push(c);}
 return out;
};
/* The company commander has the drone's picture on a tablet: what it has found is in his. */
if(basePicture)P.picture=function(team     ){
 const out=basePicture.call(this,team);
 if(!this.drones||!this.drones.level)return out;
 for(const c of this.droneContacts(team,12)){
  if(out.some((r     )=>r.id===c.id&&!!r.vehicle===!!c.vehicle))continue;
  out.push({id:c.id,x:c.x,y:c.y,time:c.time,source:'drone',confidence:.85,kind:c.kind,vehicle:c.vehicle,by:null,team});
 }
 return out;
};
/* What is worth a strike: vehicles, then the crew-served weapons and the men who are not moving, then men. Never
   anything with our own men near it. */
P.droneTargets=function(team     ){
 const ours=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie);
 const out=[];
 for(const c of this.droneContacts(team,10)){
  const near=ours.some((u     )=>Math.abs(u.x-c.x)<25&&Math.abs(u.y-c.y)<25&&Math.hypot(u.x-c.x,u.y-c.y)<25);
  if(near)continue;
  const score=(c.vehicle?10:0)+(c.weapon==='MG'||c.weapon==='AT'?4:0)+(c.still?2:0)+(c.prone?.5:0)+((typeof c.id==='number'?c.id:0)%97)*1e-4;
  out.push({...c,score});
 }
 return out.sort((a,b)=>b.score-a.score);
};

/* ---- flying ------------------------------------------------------------------------------------------- */
function steer(d     ,to     ,speed     ,dt     ,alt     ){
 /* Drones 5.0: flown, with the inertia, the turn and the tilt of the thing (drone-flight.js), where that is loaded. */
 if(S.droneFly)return S.droneFly(d,to,speed,dt,alt);
 const dx=to.x-d.x,dy=to.y-d.y,h=Math.hypot(dx,dy);
 const step=Math.min(h,speed*dt);
 if(h>.01){d.x+=dx/h*step;d.y+=dy/h*step;d.heading=CinderDMath.atan2(dy,dx);}
 if(alt!=null)d.z+=clamp(alt-d.z,-6*dt,6*dt);
 d.speed=step/(dt||1);
 return h-step;
}
P.stepDrone=function(d     ,dt     ){
 const D=this.drones,K=DR.kinds[d.kind],r=D.rng;
 if(d.state==='GONE'||d.state==='DOWN')return;
 /* (The halter 7.330) a kind its own file steps (K.own) is left to it: its states are not these. */
 if(K.own)return;
 /* The weather has come in: small drones go home. */
 if(d.kind!=='wing'&&this.dronesGrounded()&&d.state!=='RTB'&&d.state!=='LOST'&&d.state!=='TERMINAL')d.state='RTB';
 /* Jammed: the link goes and it is flying itself (Factions 4.3 — a jammer near). */
 if(!d.fiber&&d.state!=='LOST'&&d.state!=='RTB'&&d.state!=='RELOAD'&&this.droneJammed(d)){
  d.jammedFor+=dt;
  /* A steady chance a second while it is inside a jammer's reach, a little worse the longer it stays: an FPV's
     analogue video goes in a few seconds, a reconnaissance quad's link a hundred metres up holds for minutes.
     (The sky wave 7.41: with radio-net.ts on, the link is radio.ts's, down by a jammer's power at its receiver or for
     want of signal, and the drone holds on for its failsafe's time; the chance is the rule only with it off.) */
  const failsafe=S.droneLinkFailsafe?S.droneLinkFailsafe(this,d):null;
  if(failsafe!=null?d.jammedFor>=failsafe:r()<K.jam*dt*(1+Math.min(d.jammedFor,20)*.05)){
   if(failsafe!=null&&S.droneLinkLost)S.droneLinkLost(this,d);
   if(d.kind==='fpv'){d.state='LOST';d.lostAt=this.time;this.droneSay(d,'Their FPV has lost its link and is flying itself into the ground.');}
   else d.state='RTB';
  }
 }else d.jammedFor=0;
 if(d.kind==='wing'){
  /* Circling, out of reach, until it is time to go. */
  const c={x:this.map.w/2,y:this.map.h/2},a=(this.time-d.born)*.03+d.seed%7;
  steer(d,{x:c.x+CinderDMath.cos(a)*this.map.w*.45,y:c.y+CinderDMath.sin(a)*this.map.h*.45},K.speed,dt,d.alt);
  if(this.time>d.until)d.state='GONE';
  return;
 }
 switch(d.state){
  case 'TRANSIT':{
   const to=d.watch||this.droneSearchPoint(d);d.watch=to;
   const left=steer(d,to,K.speed*(d.kind==='fpv'&&d.fiber?K.fiberSpeed/K.speed:1),dt,d.alt);
   if(left<6)d.state=d.kind==='fpv'?'HUNT':d.kind==='drop'?'HUNT':'STATION';
   break;
  }
  case 'STATION':{
   /* Hovering, or creeping between points over the ground its side wants looked at. */
   const left=steer(d,d.watch,4,dt,d.alt);
   if(left<2&&this.time>(d.moveAt||0)){d.moveAt=this.time+18+r()*30;d.watch=this.droneSearchPoint(d);}
   if(this.time>d.until)d.state='RTB';
   break;
  }
  case 'HUNT':{
   /* A bomber or an FPV with nothing assigned: the best thing its side's picture holds. */
   const t=this.droneTargets(d.team).find((c     )=>d.kind==='drop'?!c.vehicle||c.still:true);
   if(t){d.targetId=t.vehicle?'v:'+t.id:t.id;d.state=d.kind==='drop'?'APPROACH':'STRIKE';d.target={...t};break;}
   const left=steer(d,d.watch,d.kind==='fpv'?10:5,dt,d.kind==='fpv'?45:d.alt);
   if(left<3)d.watch=this.droneSearchPoint(d);
   if(this.time>d.until||d.kind==='fpv'&&this.time-d.born>420)d.state='RTB';
   break;
  }
  case 'APPROACH':case 'HOVER':{
   const t=this.droneTrack(d);
   if(!t){d.state='HUNT';d.target=null;break;}
   const left=steer(d,t,d.state==='HOVER'?3:K.speed,dt,d.alt);
   if(d.state==='APPROACH'&&left<4){d.state='HOVER';d.hoverAt=this.time;}
   if(d.state==='HOVER'&&this.time-d.hoverAt>3+r()*3){this.droneDrop(d,t);}
   break;
  }
  case 'STRIKE':case 'TERMINAL':{
   const t=this.droneTrack(d);
   if(!t){d.state='HUNT';d.target=null;break;}
   const h=Math.hypot(t.x-d.x,t.y-d.y);
   const g=this.heightAt?this.heightAt(t.x,t.y):0;
   const speed=d.fiber?K.fiberSpeed:K.speed;
   if(d.state==='STRIKE'&&h<60){d.state='TERMINAL';d.terminalAt=this.time;this.droneWarn(d,t);}
   const aimZ=d.state==='TERMINAL'?g+(t.vehicle?1.6:t.prone?.3:1.1):Math.max(g+8,d.alt);
   /* Drones 5.0: the dive flown, leading what moves, overshooting what it cannot turn for (drone-flight.js). */
   if(S.droneDive){if(S.droneDive(this,d,t,aimZ,speed,dt))this.droneImpact(d,t);break;}
   const dx=t.x-d.x,dy=t.y-d.y,dz=aimZ-d.z,l=Math.hypot(dx,dy,dz)||1,step=Math.min(l,speed*dt);
   d.x+=dx/l*step;d.y+=dy/l*step;d.z+=dz/l*step;d.heading=CinderDMath.atan2(dy,dx);d.speed=speed;
   if(l<1.4||d.z<=g+.25)this.droneImpact(d,t);
   break;
  }
  case 'LOST':{
   /* The picture has gone: it flies on as it was pointed, sinking, until it meets the ground. */
   d.x+=CinderDMath.cos(d.heading)*K.speed*dt*.8;d.y+=CinderDMath.sin(d.heading)*K.speed*dt*.8;d.z-=dt*4;
   const g=this.heightAt?this.heightAt(clamp(d.x,0,this.map.w),clamp(d.y,0,this.map.h)):0;
   if(d.z<=g+.2){
    d.state='DOWN';D.stats[d.team].lost.jammed++;
    if(d.kind==='fpv'&&r()<.55)this.droneDetonate(d,{x:d.x,y:d.y,z:g+.2},null);
   }
   break;
  }
  case 'RTB':{
   const left=steer(d,d.home,K.speed,dt,d.kind==='fpv'?d.alt:d.alt);
   if(left<5){
    if(d.kind==='drop'&&d.bombs>0&&!this.dronesGrounded()){d.state='RELOAD';d.reloadAt=this.time+K.reload[0]+r()*(K.reload[1]-K.reload[0]);}
    else d.state='GONE';
   }
   break;
  }
  case 'RELOAD':
   if(this.time>=d.reloadAt){d.state='TRANSIT';d.watch=null;d.until=this.time+K.stay[0]+r()*(K.stay[1]-K.stay[0]);}
   break;
 }
 /* Off the edge of the map: off the field. */
 if(d.state!=='GONE'&&d.state!=='RELOAD'&&d.state!=='DOWN'&&(d.x<-80||d.x>this.map.w+80)&&d.state==='RTB')d.state=d.kind==='drop'&&d.bombs>0?'RELOAD':'GONE';
};
/* Where to look: what the side is fighting for and what it last heard of, and otherwise the middle. */
P.droneSearchPoint=function(d     ){
 const r=this.drones.rng;
 const pic=(basePicture?basePicture.call(this,d.team):[]).filter((c     )=>this.time-c.time<40);
 if(pic.length&&r()<.65){const c=pic[Math.floor(r()*pic.length)];return{x:clamp(c.x+(r()-.5)*40,5,this.map.w-5),y:clamp(c.y+(r()-.5)*40,5,this.map.h-5)};}
 const obj=(this.sectors||[]).length?this.sectors[Math.floor(r()*this.sectors.length)]:null;
 if(obj&&r()<.5)return{x:clamp(obj.x+(r()-.5)*30,5,this.map.w-5),y:clamp(obj.y+(r()-.5)*30,5,this.map.h-5)};
 /* The enemy's half, more than our own. */
 const theirs=(this.bases&&this.bases[1-d.team]!=null?this.bases[1-d.team]:d.team?0:this.map.w);
 const x=clamp(this.map.w/2+(theirs-this.map.w/2)*(.2+r()*.6),5,this.map.w-5);
 return{x,y:5+r()*(this.map.h-10)};
};
/* Where the target is now — the man or the vehicle itself, if he is still a target. */
P.droneTrack=function(d     ){
 const t=d.target;if(!t)return null;
 if(t.vehicle){
  const v=(this.vehicles||[]).find((x     )=>x.id===t.id);
  if(!v||v.knockedOut||v.editorRemoved||v.departed||!(v.hp>0))return null;
  return{x:v.x,y:v.y,vehicle:true,veh:v};
 }
 const u=this.entity(t.id);
 if(!u||!u.alive||u.editorRemoved||u.pw)return null;
 if(this.droneCover(u)>=1&&d.kind!=='fpv')return null;
 return{x:u.x,y:u.y,prone:u.posture==='prone',unit:u};
};
P.droneJammed=function(d     ){
 for(const u of this.units){
  if(!u.jammer||!u.alive||u.team===d.team)continue;
  if(Math.abs(u.x-d.x)<DR.jammerRadius&&Math.abs(u.y-d.y)<DR.jammerRadius&&Math.hypot(u.x-d.x,u.y-d.y)<DR.jammerRadius)return true;
 }
 return false;
};

/* ---- what they do ------------------------------------------------------------------------------------- */
P.droneDrop=function(d     ,t     ){
 const K=DR.kinds.drop,r=this.drones.rng,w=this.wind||{x:0,y:0};
 const g=this.heightAt?this.heightAt(t.x,t.y):0;
 const fall=Math.sqrt(2*Math.max(1,d.z-g)/9.81);
 /* The error: the operator's hover, and the wind over four seconds of fall. The man moving is the rest. */
 const e=K.bomb.cep*(.4+r()*1.2),a=r()*6.283;
 /* Let go from a quad still drifting, it goes on with the quad's way on it (drone-flight.js flies them). */
 this.drones.munitions.push({x:d.x+CinderDMath.cos(a)*e+(w.x||0)*fall*.18,y:d.y+CinderDMath.sin(a)*e+(w.y||0)*fall*.18,z:d.z-.3,vz:0,vx:d.vx||0,vy:d.vy||0,team:d.team,
  from:d.id,born:this.time,blastScale:K.bomb.blastScale,fragments:K.bomb.fragments,label:K.bomb.label});
 d.bombs--;this.drones.stats[d.team].bombs++;
 d.state=d.bombs>0&&r()<.5?'HUNT':'RTB';d.target=null;d.hoverAt=null;
 if(d.state==='RTB')this.drones.stats[d.team].sorties++;
};
P.droneImpact=function(d     ,t     ){
 const r=this.drones.rng;
 /* The pilot's last metre: near enough is the warhead's business. A man going flat, a man who moved, a dive
    flown through bad video — the miss is wider. */
 const moving=t.unit&&((t.unit._speed||0)>.3||t.unit.path&&t.unit.path.length);
 /* ...and through a picture breaking up (drone-flight.js: the link), wider again. */
 const miss=(t.vehicle?r()*.8:(moving?1+r()*3:r()*1.6)*(t.prone?1.3:1))*(S.droneMissScale?S.droneMissScale(d):1);
 const a=r()*6.283,g=this.heightAt?this.heightAt(t.x,t.y):0;
 this.drones.stats[d.team].strikes++;
 this.droneDetonate(d,{x:t.x+CinderDMath.cos(a)*miss,y:t.y+CinderDMath.sin(a)*miss,z:g+(t.vehicle?1.2:.5)},t);
};
P.droneDetonate=function(d     ,at     ,t     ){
 const K=DR.kinds.fpv;
 d.state='DOWN';d.x=at.x;d.y=at.y;d.z=at.z;
 if(t&&t.vehicle&&t.veh){
  /* A shaped charge onto the top or the engine deck: a round the armour model resolves like any other. */
  const v=t.veh,sp=110;
  const p     ={x:v.x-CinderDMath.cos(d.heading)*2.2,y:v.y-CinderDMath.sin(d.heading)*2.2,z:at.z+2.2,vx:CinderDMath.cos(d.heading)*sp*.6,vy:CinderDMath.sin(d.heading)*sp*.6,vz:-sp*.8,
   team:d.team,owner:null,kind:'rocket',energy:300,mass:1,drag:0,penetration:.32,round:'heat',blastScale:K.warhead.blastScale,
   life:1,ignored:new Set(),bodyIgnored:new Set(),bounces:0,droneKind:'fpv'};
  p.px=p.x;p.py=p.y;p.pz=p.z;
  this.projectiles.push(p);
  this.drones.stats[d.team].hits++;
  this.droneSay(d,(d.team?'Their':'Our')+' FPV went into the '+(v.name||v.label||v.vehicleClass||'vehicle')+'.');
  return;
 }
 const before=this.units.filter((u     )=>u.alive&&u.team!==d.team).length;
 this.blast({x:at.x,y:at.y,z:at.z,blastScale:K.warhead.blastScale,fragments:K.warhead.fragments,owner:null,team:d.team,supportKind:'drone',droneKind:'fpv',kind:'grenade'});
 const after=this.units.filter((u     )=>u.alive&&u.team!==d.team).length;
 if(before>after){this.drones.stats[d.team].hits++;this.drones.stats[d.team].kills+=before-after;d.kills+=before-after;}
 if(t)this.droneSay(d,(d.team?'Their':'Our')+' FPV '+(before>after?'hit':'went in at')+' '+(t.unit?(this.ensurePerson?.(t.unit)?.name||'a man'):'a position')+(before>after?'.':', and missed.'));
};
/* Men under a burst from the sky. */
P.stepDroneMunitions=function(dt     ){
 const D=this.drones,live=[];
 for(const m of D.munitions){
  m.vz-=9.81*dt;m.z+=m.vz*dt;m.x+=(m.vx||0)*dt;m.y+=(m.vy||0)*dt;
  const g=this.heightAt?this.heightAt(m.x,m.y):0;
  /* Through a roof it does not go: it bursts on it. */
  const roof=this.buildingAt&&this.buildingAt(m.x,m.y),top=roof?(roof.top||3.2):0;
  if(m.z<=g+.15||roof&&m.z<=g+top){
   const before=this.units.filter((u     )=>u.alive&&u.team!==m.team).length;
   this.blast({x:m.x,y:m.y,z:roof?g+top-.1:g+.12,blastScale:m.blastScale,fragments:roof?8:m.fragments,owner:null,team:m.team,supportKind:'drone',droneKind:'drop',kind:'grenade',grenade:true});
   const after=this.units.filter((u     )=>u.alive&&u.team!==m.team).length;
   if(before>after){D.stats[m.team].hits++;D.stats[m.team].kills+=before-after;}
   continue;
  }
  live.push(m);
 }
 D.munitions=live;
};

/* ---- the men under them ------------------------------------------------------------------------------- */
/* Hearing one, calling it, and what a man does about it — the drill — are air-guard.js's (Air Guard 4.5): this
   file flies the drones. */
/* Somewhere above his head that a camera cannot see through: a room, a tree's crown. */
P.droneCoverNear=function(u     ,within     ){
 let best=null,bd=within;
 for(const b of this.buildings||[]){
  if(b.roofless||b.ruined)continue;
  const rooms=b.rooms&&b.rooms.length?b.rooms.filter((r     )=>r.roof!==false).map((r     )=>({x:r.cx,y:r.cy})):[{x:b.x,y:b.y}];
  for(const q of rooms){const d=Math.hypot(q.x-u.x,q.y-u.y);if(d<bd){bd=d;best={x:q.x,y:q.y};}}
 }
 for(const t of this.trees||[]){
  if(t.felled||!(t.crownR>1.5))continue;
  const d=Math.hypot(t.x-u.x,t.y-u.y);
  if(d<bd){bd=d;const k=Math.min(.8,t.crownR*.4)/(d||1);best={x:t.x+(u.x-t.x)*k,y:t.y+(u.y-t.y)*k};}
 }
 return best;
};
/* An FPV's last seconds, and who shoots at what: air-guard.js. */
P.droneSay=function(d     ,text     ){
 if(this.time-(this.drones.saidAt||-1e9)<4&&!/shot down|went into/.test(text))return;
 this.drones.saidAt=this.time;
 this.log?.('DRONES',text);
};

/* ---- the guns, spotted ---------------------------------------------------------------------------------- */
/* A drone over a target makes the mortar or the battery a seen mission: it calls the fire on what it finds, and it
   watches the first rounds land, which is what the adjustment needs. */
P.droneSpotting=function(team     ){
 const D=this.drones;
 if(!this.support||!this.callForFire||this.time<D.spotAt[team])return;
 D.spotAt[team]=this.time+DR.spotCall;
 const eyes=D.list.some((d     )=>d.team===team&&(d.kind==='isr'||d.kind==='wing')&&(d.state==='STATION'||d.kind==='wing'&&d.state!=='GONE'));
 if(!eyes)return;
 const t=this.droneTargets(team);
 /* A vehicle, or men together. */
 let pick=t.find((c     )=>c.vehicle);
 if(!pick)for(const c of t){const n=t.filter((o     )=>!o.vehicle&&Math.hypot(o.x-c.x,o.y-c.y)<18).length;if(n>=3){pick=c;break;}}
 if(!pick)return;
 for(const kind of ['gun','mortar']){
  if(!this.supportAvailable||!this.supportAvailable(team,kind))continue;
  const observer=this.units.find((u     )=>u.alive&&u.team===team&&u.radio&&(u.radioBattery??1)>.1);
  if(!observer)return;
  const res=this.callForFire(team,kind,{x:pick.x,y:pick.y},observer,{});
  if(res===null){
   D.stats[team].missions++;
   const m=this.support[team].missions[this.support[team].missions.length-1];
   if(m)m.droneObserved=true;
   this.droneSay({team},(team?'Their':'Our')+' drone has a '+(pick.vehicle?'vehicle':'group of men')+' at grid '+(this.gridOf?this.gridOf(pick):'')+': '+kind+'s called on it.');
   return;
  }
 }
};
/* The fall of shot, seen from above. */
P.droneAdjust=function(){
 if(!this.support)return;
 for(const team of [0,1]){
  const s=this.support[team];if(!s)continue;
  const eyes=this.drones.list.filter((d     )=>d.team===team&&(d.kind==='isr'&&d.state==='STATION'||d.kind==='wing'&&d.state!=='GONE'));
  if(!eyes.length)continue;
  for(const m of s.missions){
   if(m.state!=='SHOT'||m.observed||m.impactAt==null||this.time-m.impactAt>.5)continue;
   const fell=this.drones.lastImpact&&this.drones.lastImpact[team];
   if(!fell||Math.abs(fell.t-m.impactAt)>.6)continue;
   const sees=eyes.some((d     )=>Math.hypot(d.x-fell.x,d.y-fell.y)<DR.kinds[d.kind].see);
   if(sees){m.observed={x:fell.x,y:fell.y};m.droneObserved=true;}
  }
 }
};
if(baseBlast)P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 if(this.drones&&p&&(p.supportKind==='artillery'||p.supportKind==='air')&&p.team!=null)(this.drones.lastImpact??=[null,null])[p.team?1:0]={x:p.x,y:p.y,t:this.time};
 return r;
};

/* ---- every step ------------------------------------------------------------------------------------- */
P.step=function(dt     ){
 baseStep.call(this,dt);
 const D=this.drones;
 if(!D||this.result)return;
 /* Switched off, what is still up flies home; nothing more goes up. */
 if(!D.level&&!D.list.length&&!D.munitions.length)return;
 for(const team of [0,1]){
  /* (The draw 7.11) a side with none of its own sends nothing up, whatever the other flies */
  const L=D.levels?D.levels[team]:D.level;
  if(L&&this.time>=D.next[team]&&!this.dronesGrounded()){
   const k=this.droneTasking(team);
   if(k)this.launchDrone(team,k);
   /* The more a side flies, the more often something goes up: a saturated sky is a constant stream. */
   D.next[team]=this.time+(DR.launchEvery[0]+D.rng()*(DR.launchEvery[1]-DR.launchEvery[0]))/(1+(L-1)*.6);
  }
 }
 for(const d of D.list)this.stepDrone(d,dt);
 if(D.munitions.length)this.stepDroneMunitions(dt);
 /* Looking, hearing and shooting: a few times a second, not every step. */
 if(this.time>=(D.lookAt||0)){
  D.lookAt=this.time+.5;
  for(const d of D.list){
   if(d.state==='GONE'||d.state==='DOWN'||d.state==='RELOAD')continue;
   /* (Small things in the hand) a camera that is tumbling to the ground finds nobody */
   if(!d.struck&&(d.kind!=='fpv'||d.state==='HUNT'))this.droneLook(d);
   for(const u of this.units){
    if(!u.alive||u.team===d.team||u.zombie||u.editorRemoved||u.mounted||u.pw)continue;
    if(Math.abs(u.x-d.x)>260||Math.abs(u.y-d.y)>260)continue;
    if(!this.droneHeard(u,d))continue;
    this.droneReact(u,d);
    this.droneFire(u,d);
    if(d.state==='DOWN'||d.state==='LOST')break;
   }
  }
  for(const team of [0,1])this.droneSpotting(team);
 }
 this.droneAdjust();
 D.list=D.list.filter((d     )=>d.state!=='GONE'&&!(d.state==='DOWN'&&this.time-(d.downAt??(d.downAt=this.time))>20));
};

/* Changed in the middle of a fight (the DRONES panel): what each side keeps up from now on. Jammers are issued
   if there were none, since a side that had no drones over it had no reason to carry them. */
P.droneSetLevel=function(level     ){
 const D=this.drones;if(!D)return;
 const was=D.level;D.level=clamp(Math.round(level)||0,0,3);
 /* the panel's level is both sides' from now on, whatever each had of its own (The draw 7.11) */
 D.levels=null;
 if(S.settings)S.settings.drones=D.level;
 if(!was&&D.level){
  for(const team of [0,1]){
   D.next[team]=this.time+DR.firstLaunch[0]*.5;
   const F=this.factionOf?this.factionOf(team):null,ew=F&&F.drones?F.drones.ew:.4;
   const seen=new Set();
   for(const u of this.units){
    if(u.team!==team||u.zombie||u.vehicle||!u.squad||seen.has(u.squad))continue;
    seen.add(u.squad);
    if(D.rng()<ew*.6)u.jammer=true;
   }
  }
 }
 /* Off: what is up goes home. */
 if(!D.level)for(const d of D.list)if(d.state!=='DOWN'&&d.state!=='GONE'&&!d.struck)d.state=d.kind==='wing'?'GONE':'RTB';
 this.log?.('DRONES',['Drones: none.','Drones: a few, for reconnaissance.','Drones: many — reconnaissance, bombers and FPVs.','Drones: the sky is full of them.'][D.level]);
};

/* For the interface. */
P.dronesReport=function(){
 const D=this.drones;
 if(!D)return{level:0,up:[[],[]],stats:[null,null]};
 return{level:D.level,levels:D.levels||null,grounded:this.dronesGrounded(),
  /* (Small things in the hand: one struck down lies where it fell for good, and is not up) */
  up:[0,1].map(team=>D.list.filter((d     )=>d.team===team&&d.state!=='GONE'&&!(d.struck&&d.state==='DOWN')).map((d     )=>({id:d.id,kind:d.kind,label:DR.kinds[d.kind].label,state:d.state,
   x:Math.round(d.x),y:Math.round(d.y),z:Math.round(d.z),thermal:d.thermal,fiber:d.fiber,bombs:d.bombs}))),
  stats:D.stats.map((s     )=>({...s,lost:{...s.lost}})),jammers:[0,1].map(t=>this.units.filter((u     )=>u.jammer&&u.alive&&u.team===t).length)};
};
})(typeof globalThis!=='undefined'?globalThis:this);
