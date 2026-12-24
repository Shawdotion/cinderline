/* GENERATED from src/jtac.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — the controllers: combat controllers marking landing zones, talking the aircraft in, and calling and
   clearing the armed helicopters' fire (S.jtacModel).

   A combat controller is an air traffic controller who goes in on the ground (r9 §5): he surveys a landing zone, marks
   it, and talks the aircraft onto it; and he is a joint terminal attack controller, who brings the armed aircraft's fire
   down near his own side without bringing it down on them. Both jobs are made of steps that take time, and what the
   aircraft can do depends on what its crew can see. So here:

     IR LIGHTS        strobes, chemlights and panels in the near infrared: nothing to the naked eye, a point of light to
                      any man of EITHER side looking through goggles within the tube's field (40 degrees for the green
                      monocular, 97 for the four-tube set) with a line to it, and to the aircraft's crews on theirs.
                      A strobe can be shrouded so that it shows only upward (a cone 60 degrees about the vertical, EST):
                      then a man on the ground does not see it unless he looks down on it from well above, and a
                      helicopter coming in low does not see it either. So the controller unshrouds what a low aircraft
                      must see, and switches each light on only when a pickup or a fire mission needs it. A Zarechye
                      sentry with goggles (three in ten have them: factions.js) who sees one has found us: a strobe on a
                      man is the man.
     LANDING ZONES    the controller goes to the zone, reads the ground (the rotor clear, the slope, wires near it,
                      anything standing, water, the enemy his side knows of), walks to the touchdown point he chose and
                      looks round it, lays an inverted Y of IR chemlights and stakes a strobe on the touchdown point when
                      the aircraft is a few minutes out, and gives the crew the zone on the net. The crew land on the
                      grid they were given until they see the marks, then on the marks. An aircraft without a
                      controller lands on what it sees (rotors.ts rotorSpot: clear of what stands, blind to a slope or a
                      wire).
     CALLS FOR FIRE   asked for by the ground commander (or the controller himself), with the friendlies marked: the
                      check for danger close first (EST 75 m for the 30 mm, 150 m for rockets): inside it the call is
                      refused unless the ground commander accepts the risk by his initials. Then the brief on the net and
                      the crew's readback; the talk-on, until the crew holds the target in its own sight from where it
                      flies; the friendlies checked again; the crew's "in" and the controller's "cleared hot"; then the
                      crew's own run (rotors.ts rotorCall and rotorGunship, which still refuse a run with our men inside
                      their own minimum). The time from the request to the first round is the sum of those steps: the
                      words on the net (comms.js transmit: one station at a time, so a busy net costs time), the crew's
                      search, and the run in. Nothing in it is a timer. An armed aircraft put under the controllers is
                      weapons tight: on its own it fires only in its own defence and at what it was briefed on. What is
                      worth a call is read from our side's picture, never the truth (jtacTargets).

   Every figure here is an estimate (EST) unless a source is named: the strobes' and chemlights' reach through goggles are
   halved makers' claims, the brief is JFIRE's five-line rotary-wing brief in its order, the times are what the words and
   the walking take.

   Gated on a Pristan battle (sim.scenario==='pristan') and S.jtacModel.on: elsewhere nothing here runs, and every wrapper
   passes straight through. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const RT=()=>(globalThis.CinderRotors&&globalThis.CinderRotors.model)||{};

const JT=S.jtacModel||(S.jtacModel={on:true});
if(JT.on===undefined)JT.on=true;
{const L=S.pristanSwitches||(S.pristanSwitches=[]);if(!L.includes('jtacModel'))L.push('jtacModel');}
Object.assign(JT,{
 /* What each mark is, through goggles on a clear night. `range` (m): a strobe of the MS-2000 class is claimed at three
    to five miles; a 12-hour IR chemlight at about a mile; a panel (IR glint or a reflective marker) is seen only by what
    light reaches it (EST, halved claims). `build` (s): how long a man looking at it takes to be sure of it (a strobe
    flashes about fifty times a minute: one flash or two). `period`/`flash`: the strobe's beat (drawn by jtac-fx.js). */
 kinds:{
  strobe:{range:4000,build:1.2,period:1.2,flash:.08,height:.5,label:'IR strobe'},
  chemlight:{range:1500,build:2.5,height:.12,label:'IR chemlight'},
  panel:{range:600,build:4,height:.05,label:'IR panel'}
 },
 /* A shrouded strobe shows within this of the vertical (rad, EST: the design's cone of 60 degrees about the vertical),
    so it is seen only from more than 30 degrees above it. */
 shroud:60*Math.PI/180,
 /* The weather's share of a light's reach (EST): rain and snow scatter it, fog takes most of it. */
 weather:{CLEAR:1,RAIN:.55,SNOWFALL:.4,FOG:.18},
 /* The goggles' fields (nvg.js's tubes): the green monocular's forty degrees, the four-tube set's ninety-seven. */
 tube:{green:40*Math.PI/180,white:97*Math.PI/180},
 /* A man's line to a light is asked again after this (s); a light behind crowns is lost when this little of it is left
    (trees.js hide per metre of crown). */
 lineEvery:.5,leafLost:.2,
 /* Where a strobe sits on a man (m above the ground, standing), and the water a man swims in rather than wades (m). */
 helmet:1.75,swim:1.2,
 /* Landing zones. A single helicopter's touchdown points at least `spacing` apart (EST, a little over two discs); the
    steepest ground it lands on (a grade, EST 0.12: Pathfinder practice is to land on up to about seven degrees and
    hover beyond); a wire this near the disc closes a point, and this near it is said in the brief (m, EST); the
    controller's look round the touchdown point (s, EST, by his observation); a light placed (s: crack, shake, lay; a
    stake for the strobe); he lays the marks when the aircraft is this many seconds out, so they do not burn long before;
    his place at the edge (m off the point); the Y's arms (m back, m out) and stem (m on); the enemy this near the zone
    and this fresh makes it hot; a called-in aircraft's entry point this far out on the landing line (m); on short final,
    this near the point (m), he clears it to land or sends it round. Once the aircraft is away and he is still on the ground,
    he takes up his marks (a light taken up, s: the strobe's stake pulled, a chemlight pocketed), those within this of him
    (m: he does not walk back across the field for the rest, which burn on where they lie, twelve hours for a chemlight). */
 lz:{spacing:50,grade:.12,wireClear:6,wireNear:40,look:[35,70],place:{chemlight:3,strobe:6,panel:4},markBefore:180,
  edge:16,armY:[-7,5],stem:[7,14],hot:300,hotAge:90,approach:900,final:600,pick:2,gather:60},
 /* Calls for fire. Danger close (m, the design's EST: inside it the ground commander must accept the risk). The crew's
    search (s, EST) for a lorry, men in the open, men by buildings or trees, a point, scaled by its skill and slower
    without our mark in sight; a further talk-on line after this many seconds without a tally; given up after `noJoy`;
    a friendly within `near` of the target is marked; friendlies inside danger close are waited on this long; a pause
    between one transmission and the answer (s); a holding aircraft is brought over the fight on this orbit (m). */
 fire:{danger:{cannon:75,rocket:150},search:{vehicle:4,open:8,cover:14,point:10},noMark:1.6,again:15,noJoy:120,near:400,
  hold:30,think:.6,orbitR:800,orbitH:45},
 /* The man walking his work: how hard he may be pressed before he stops to fight, how near is there, how long without
    getting nearer before he takes where he is. */
 walk:{suppressed:.45,near:1.3,stuck:8},
 stats:{lights:0,seen:0,lzs:0,landed:0,calls:0,refused:0,cleared:0,fired:0,aborted:0}
});

/* ---- small things ------------------------------------------------------------------------------------------------- */

const live=(sim     )=>JT.on===true&&!!sim&&sim.scenario==='pristan';
const able=(u     )=>!!u&&u.alive&&!u.dead&&!u.incapacitated&&!u.pw&&!u.surrendered&&!u.editorRemoved;
/* out of it for good (killed, down, taken), as against only aboard an aircraft or a boat for now, when his work waits */
const downed=(u     )=>!u||!!(u.dead||u.incapacitated||u.pw||u.surrendered)||!u.alive&&!u.aboardHost&&!u.mounted&&!u.embarkedUnit;
const gAt=(sim     ,x     ,y     )=>sim.heightAt?sim.heightAt(clamp(x,0,sim.map.w),clamp(y,0,sim.map.h)):0;
const rotorLive=(h     )=>!!h&&h.state!=='GONE'&&h.state!=='DOWN'&&h.state!=='WAITING'&&h.state!=='FALLING';
const crewIn=(h     )=>!!h&&!(h.crew&&h.crew[0]&&h.crew[0].out&&h.crew[1]&&h.crew[1].out);
/* the guns an aircraft lays by pointing itself: its cannon and its rockets */
const gunOf=(h     ,rocket     )=>{const T=h.type;for(let i=0;i<(T.guns||[]).length;i++){const g=T.guns[i];if(g.fixed&&!!g.rocket===rocket)return{g,G:h.guns[i],i};}return null;};
const armed=(h     )=>rotorLive(h)&&crewIn(h)&&[gunOf(h,false),gunOf(h,true)].some(x=>x&&x.G&&x.G.ammo>0);
/* a deterministic share in [0,1) of a few numbers: the battle's dice are never drawn here */
function hash01(...k       ){let h=0x811c9dc5;for(const v of k){h^=(v|0);h=Math.imul(h,16777619)>>>0;h^=h>>>13;}return(h>>>0)/4294967296;}
/* a compass word for a direction in the map's frame (x east, y south) */
const WORDS=['NORTH','NORTH-EAST','EAST','SOUTH-EAST','SOUTH','SOUTH-WEST','WEST','NORTH-WEST'];
const bearing=(dx     ,dy     )=>{let b=DM.atan2(dx,-dy)*180/Math.PI;if(b<0)b+=360;return b;};
const word=(dx     ,dy     )=>WORDS[Math.round(bearing(dx,dy)/45)%8];
function stamp(sim     ){
 const c=sim.life&&sim.life.clock,base=c&&typeof c.start==='number'?c.start:null;
 const t=Math.max(0,Math.round(sim.time));
 if(base==null)return'+'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 const s=Math.floor(base+t)%86400;return String(Math.floor(s/3600)).padStart(2,'0')+':'+String(Math.floor(s/60)%60).padStart(2,'0');
}
/* A sentence of the night's air work, numbered (n): the list keeps the last 400, so a reader keeps the number it has read
   to, not a place in the list (a place shifts by one with every sentence once the list is full). */
function say(sim     ,text     ,side      ,kind      ){
 const J=sim.jtac;if(!J)return;
 J.events.push({n:++J.said,t:sim.time,at:stamp(sim),text,side:side||'ours',kind:kind||'note'});
 if(J.events.length>400)J.events.shift();
 if(sim.log&&side!=='theirs')sim.log('CONTROL',text);
}
const num=(sim     ,n     )=>sim.digits?sim.digits(Math.max(0,Math.round(n))):String(Math.max(0,Math.round(n)));
/* A grid read out at ten metres, three figures each way (comms.js gridOf has two, and stops at a kilometre). */
const grid=(sim     ,p     )=>{const g=String(clamp(Math.round(p.x/10),0,999)).padStart(3,'0')+String(clamp(Math.round((sim.map.h-p.y)/10),0,999)).padStart(3,'0');return sim.digits?sim.digits(g):g;};

/* ---- the record ---------------------------------------------------------------------------------------------------- */

P.jtacStart=function(){
 if(!live(this))return null;
 if(this.jtac)return this.jtac;
 return this.jtac={lights:[],lzs:[],missions:[],seen:[],events:[],said:0,stations:{},serial:0,lit:0,busy:0,auto:0};
};
P.jtacIsController=function(u     ){return !!u&&(u.trade==='cct'||!!u.jtacQualified);};
/* A controller: a set to the aircraft, and his strobes (a combat controller carries them whatever else he was issued).
   opts.auto {protect:[points], reach, every}: he calls for fire himself on what threatens them (autoCall). */
P.jtacTake=function(u     ,opts     ){
 const J=this.jtacStart();if(!J||!u)return null;
 u.radio=true;if(u.radioBattery==null)u.radioBattery=1;
 if(this.jtacIsController(u)&&!u.irStrobe)u.irStrobe=true;
 u.jtacCtl=Object.assign(u.jtacCtl||{},opts||{});
 J.auto=this.units.filter((v     )=>v.jtacCtl&&v.jtacCtl.auto).length;
 return u.jtacCtl;
};

/* ---- the lights ---------------------------------------------------------------------------------------------------- */

/* A light laid at a point (a chemlight, a staked strobe, a panel), or carried on a man (opts.of). */
P.jtacLight=function(kind     ,at     ,opts     ){
 const J=this.jtacStart();if(!J||!JT.kinds[kind])return null;
 const o=opts||{},K=JT.kinds[kind];
 const L={id:'ir'+(++J.serial),kind,team:o.team??0,x:at?at.x:0,y:at?at.y:0,h:o.h??K.height,on:false,shroud:!!o.shroud,
  of:o.of??null,lz:o.lz??null,by:o.by??null,placedAt:this.time,onAt:null,offAt:null,seenBy:0,firstSeen:null};
 J.lights.push(L);JT.stats.lights++;
 if(o.on)this.jtacSwitch(L,true,o.shroud);
 return L;
};
P.jtacSwitch=function(L     ,on     ,shroud     ){
 const J=this.jtac;if(!J||!L)return L;
 if(shroud!==undefined)L.shroud=!!shroud;
 if(!!on!==L.on){L.on=!!on;if(on)L.onAt=this.time;else L.offAt=this.time;}
 J.lit=J.lights.reduce((n     ,l     )=>n+(l.on?1:0),0);
 return L;
};
/* A man's own strobe on or off. He has to carry one (u.irStrobe: the trades' kit, or a controller's own). */
P.jtacStrobe=function(u     ,on     ,opts     ){
 const J=this.jtacStart();if(!J||!u||!u.irStrobe)return null;
 let L=J.lights.find((l     )=>l.of===u.id&&l.kind==='strobe');
 if(!L){if(!on)return null;L=this.jtacLight('strobe',null,{team:u.team,of:u.id,by:u.id});}
 return this.jtacSwitch(L,on,opts&&opts.shroud!==undefined?opts.shroud:L.shroud);
};
/* Where a light is now: a man's on his helmet as he stands, crouches or lies, or on his life vest's shoulder just out of
   the water when he is swimming (deep water: waters.js); a laid one where it was put. A man aboard an aircraft or off the
   field shows nothing. */
function lightPos(sim     ,L     ){
 if(L.of!=null){
  const u=sim.unitById(L.of);
  if(!u||u.editorRemoved||u.aboardHost||u.mounted)return null;
  const g=gAt(sim,u.x,u.y),wd=sim.waterDepth?sim.waterDepth(u.x,u.y):0;
  if(wd>JT.swim)return{x:u.x,y:u.y,z:g+wd+.15};
  const k=u.posture==='prone'?.3:u.posture==='crouch'?1.15:JT.helmet;
  return{x:u.x,y:u.y,z:g+k*(sim.bodyK?sim.bodyK(u):1)};
 }
 return{x:L.x,y:L.y,z:gAt(sim,L.x,L.y)+L.h};
}
P.jtacLightAt=function(L     ){return this.jtac&&L?lightPos(this,L):null;};
/* Whether a light shows to an eye at a point: within its reach in this weather, above the shroud's edge if it has one,
   and a line to it past the walls, the ground, the smoke and the crowns. `air`: the eye is an aircraft's (its own parts
   and its fellows' are not in the way). Returns the distance, or -1. */
function shows(sim     ,L     ,eye     ,air     ){
 const p=lightPos(sim,L);if(!p)return -1;
 const K=JT.kinds[L.kind],dx=p.x-eye.x,dy=p.y-eye.y,hd=Math.hypot(dx,dy),dz=eye.z-p.z,d=Math.hypot(hd,dz);
 if(d>K.range*(JT.weather[sim.weather]??1))return -1;
 if(L.shroud&&L.kind==='strobe'&&DM.atan2(dz,hd)<Math.PI/2-JT.shroud)return -1;
 if(air){if(sim.rotorLine&&!sim.rotorLine(eye,p))return -1;}
 else if(sim.losBlocked&&sim.losBlocked(eye,p,null,null))return -1;
 /* the ground between, where there is relief to stand in the way (the bluff over the lower town) */
 if(sim.groundHit&&(air||sim.relief&&sim.relief.length)&&sim.groundHit(eye,p))return -1;
 if(sim.smokeClear&&!sim.smokeClear(eye,p))return -1;
 if(sim.foliageAlong&&sim.foliage&&sim.foliage.length){
  const path=sim.foliageAlong(eye,p,0),hide=(S.treeModel&&S.treeModel.hide)||1.15;
  if(DM.exp(-hide*path)<JT.leafLost)return -1;
 }
 return d;
}
P.irShows=function(L     ,eye     ,air     ){return this.jtac&&L?shows(this,L,eye,!!air):-1;};
/* An aircraft's crew on their goggles: from the cockpit. */
function crewEye(sim     ,h     ){return{x:h.x,y:h.y,z:(sim.rotorBase?sim.rotorBase(h):h.h)+1.6};}
P.irSeenFromAir=function(h     ,L     ){return this.jtac&&L&&rotorLive(h)&&crewIn(h)&&L.on?shows(this,L,crewEye(this,h),true):-1;};
/* Shrouded or not, for the aircraft that must see it: shrouded if each of them is high enough over it to see it so. */
function shroudFor(sim     ,p     ,air     ){
 const edge=Math.PI/2-JT.shroud+.08;
 return air.length>0&&air.every((h     )=>{const hd=Math.hypot(h.x-p.x,h.y-p.y),dz=(sim.rotorBase?sim.rotorBase(h):h.h)-gAt(sim,p.x,p.y);return DM.atan2(dz,hd)>edge;});
}

/* ---- who sees them: a goggled man's look (perceive, a legal seam) -------------------------------------------------- */

/* After his ordinary look, a man with his goggles down looks at the lights of the other side in his tube's field. A
   strobe on a man shows the man; a light on the ground is something there, and he has seen it (u.irSeen, sim.jtac.seen,
   the engine's 'jtac.irSeen' event: for Life to read). Our own lights tell our own men nothing they did not know. */
const basePerceive=P.perceive;
P.perceive=function(u     ){
 const J=this.jtac;
 if(!J||!J.lit||!u||!u.nightSight||u.vehicle||!live(this))return basePerceive.apply(this,arguments);
 const prev=u.lastPerception;
 const r=basePerceive.apply(this,arguments);
 if(u.alive&&(this.gogglesOn?this.gogglesOn(u):this.isDark&&this.isDark()))irLook(this,u,prev);
 return r;
};
function irLook(sim     ,u     ,prev     ){
 const J=sim.jtac,elapsed=clamp(sim.time-(prev??sim.time-.4),0,1);
 if(elapsed<=0)return;
 const half=(u.isOperator||u.tradeTube==='white'?JT.tube.white:JT.tube.green)/2,cosHalf=DM.cos(half);
 const a0=u.head??u.facing??u.angle??0,hx=u._hx??DM.cos(a0),hy=u._hy??DM.sin(a0);
 const eye=sim.eyeAt(u,{x:0,y:0,z:0});   // his eye (operations.js eyeAt; lying, at his head)
 const obs=sim.observationFactor?sim.observationFactor(u):1;
 const spot=u.irSpot||(u.irSpot={}),lines=u._irLine||(u._irLine={});
 for(const L of J.lights){
  if(!L.on||L.team===u.team){if(spot[L.id])spot[L.id]=0;continue;}
  const p=lightPos(sim,L);
  if(!p){if(spot[L.id])spot[L.id]=Math.max(0,spot[L.id]-elapsed*.8);continue;}
  const dx=p.x-u.x,dy=p.y-u.y,hd=Math.hypot(dx,dy)||1;
  /* only inside the tube: the naked eye round it sees nothing in the near infrared */
  let d=-1;
  if((dx*hx+dy*hy)/hd>=cosHalf&&hd<JT.kinds[L.kind].range){
   const c=lines[L.id];
   if(c&&sim.time-c.t<JT.lineEvery)d=c.d;
   else{d=shows(sim,L,eye,false);lines[L.id]={t:sim.time,d};}
  }
  if(d<0){if(spot[L.id])spot[L.id]=Math.max(0,spot[L.id]-elapsed*.8);continue;}
  const was=spot[L.id]||0;
  spot[L.id]=Math.min(1,was+elapsed*obs/JT.kinds[L.kind].build);
  if(spot[L.id]<1)continue;
  if(was<1)sawLight(sim,u,L,p,d);
  /* a strobe on a man: where the light is, he is */
  if(L.of!=null){
   const w=sim.unitById(L.of);
   if(w&&w.alive&&w.team!==u.team){
    u.spotted[w.id]=Math.max(u.spotted[w.id]||0,.95);
    if(!u.seen.includes(w.id)){
     if(!u.seen.length)u.memory={x:w.x,y:w.y,time:sim.time,id:w.id,vehicle:false,source:'sight'};
     u.seen.push(w.id);
    }
   }
  }
 }
}
function sawLight(sim     ,u     ,L     ,p     ,d     ){
 const J=sim.jtac;
 const rec={t:sim.time,by:u.id,team:u.team,light:L.id,kind:L.kind,x:p.x,y:p.y,d:Math.round(d),of:L.of,lz:L.lz};
 J.seen.push(rec);if(J.seen.length>400)J.seen.shift();
 L.seenBy++;if(!L.firstSeen)L.firstSeen={t:sim.time,by:u.id,d:Math.round(d)};
 u.irSeen={light:L.id,kind:L.kind,x:p.x,y:p.y,t:sim.time,of:L.of,lz:L.lz};
 JT.stats.seen++;
 if(globalThis.CinderEngine&&globalThis.CinderEngine.emit)globalThis.CinderEngine.emit(sim,'jtac.irSeen',rec);
 say(sim,'A man with goggles sees an '+JT.kinds[L.kind].label+' '+Math.round(d)+' m off'+(L.of!=null?', on a man':L.lz?', at a landing zone':'')+'.','theirs','irSeen');
}

/* ---- the net ------------------------------------------------------------------------------------------------------- */

/* An aircraft on the net is a station (comms.js: no line on the map is measured for it). */
function station(sim     ,h     ){
 const J=sim.jtac,s=J.stations[h.id]||(J.stations[h.id]={station:true,id:h.id+':air',callsign:h.callsign||h.label||'AIRCRAFT',team:h.team,alive:true});
 s.alive=rotorLive(h)&&crewIn(h)||h.state==='WAITING';
 (J.craftOf||(J.craftOf=new Map())).set(s.id,h);
 return s;
}
/* Words on the air net: the call's own record. A net busy with something as important waits; dropped (comms.js drops what
   would wait too long), the caller tries again (null). When it has been said is asked of the record, each time it matters
   (comms.ts S.saidAt): his hands may be at a magazine when he comes to key, and then nobody knows yet. (Hands full 7.410:
   the time was read once, as the call was made. A man asked for his position while the controller was still asking had
   Infinity for it, and the mission waited for ever.) */
function tx(sim     ,from     ,text     ,opts      ){
 const o=opts||{};
 if(!sim.transmit){const w=text.trim().split(/\s+/).length,s=clamp(w*.38+.55,.8,9);return{time:sim.time,seconds:s};}
 /* (7.316) an aircraft's words in the voice of the man who talks for it (aircrew.js talker), not a nobody's */
 const AC=(globalThis       ).CinderAircrew,h=from.station&&sim.jtac&&sim.jtac.craftOf?sim.jtac.craftOf.get(from.id):null;
 const rec=sim.transmit({from,by:h&&AC&&AC.talker?AC.talker(sim,h):undefined,to:o.to||null,net:o.net||'AIR:'+from.team,type:o.type||'AIR',priority:o.priority||'priority',text,channel:o.net?undefined:'aviation'});
 return rec&&S.saidAt(rec)!=null?rec:null;
}
/* The mission's next step waits for the end of this call, and `pause` after it. from: the state it was said in, taken up
   again if it is never said; out: the mission's times that are the end of it (briefOut: the start); step: its line in the
   mission's account, taken out again if it is never said. */
function waitFor(m     ,r     ,from     ,pause     ,out      ,step      ){
 m.said={r,from,pause,out:out||[],step:step||null,held:false,least:0};
 said(m,0);
}
/* What is known of that call now. True: the mission may go on, once its time (m.wait) has come. */
function said(m     ,t     ){
 const w=m.said,at=S.saidAt(w.r);
 if(at===Infinity){
  w.held=true;
  /* the crew goes on looking while he finds a hand for the next line of the talk-on */
  if(w.from==='talk'){m.lastTalk=Infinity;m.wait=t;return true;}
  return false;
 }
 if(at==null)return false;
 for(const k of w.out)m.times[k]=k==='briefOut'?w.r.time:at;
 if(w.held&&w.step)w.step.t=w.r.time;
 if(w.from==='talk')m.lastTalk=at;
 m.wait=Math.max(at+w.pause,w.least);
 if(t>=at)m.said=null;
 return true;
}
/* Never said: the mission is back where it was, and he says it again, as when the net would not take it. */
function neverSaid(sim     ,m     ){
 const w=m.said,t=sim.time;
 if(w.from==='request'&&w.ask){
  /* the man asking for the fire: the controller has heard nothing yet */
  const by=sim.unitById(m.by),ctl=sim.unitById(m.ctl);
  if(downed(by)){abort(sim,m,'the man asking went down before he had said it');return;}
  const r=able(by)?tx(sim,by,w.ask,{to:ctl,net:'COMMAND:'+m.team}):null;
  if(r)w.r=r;
  return;
 }
 m.said=null;for(const k of w.out)delete m.times[k];
 const i=w.step?m.steps.indexOf(w.step):-1;if(i>=0)m.steps.splice(i,1);
 if(w.from==='clear')JT.stats.cleared--;
 if(w.from==='talk')m.lastTalk=t+1;
 m.asked=null;m.state=w.from;m.wait=t+1;
}
const csOf=(sim     ,u     )=>sim.callsign?sim.callsign(u):String(u&&u.id);

/* ---- landing zones ------------------------------------------------------------------------------------------------- */

/* The controller's job on one zone. lz {key, x, y, r}; opts: aircraft (the ones that will land, as records or ids), go
   (walk there himself, default true: a planner moving his element sends false and brings him), callIn (bring a waiting
   or holding aircraft in when the zone is ready), markNow (lay the marks at once). */
P.jtacLz=function(ctl     ,lz     ,opts     ){
 const J=this.jtacStart();if(!J||!ctl||!lz)return null;
 this.jtacTake(ctl);
 const o=opts||{},ids=(o.aircraft||[]).map((h     )=>typeof h==='string'?h:h&&h.id).filter(Boolean);
 const z={key:lz.key||('LZ '+(J.lzs.length+1)),x:lz.x,y:lz.y,r:lz.r||40,team:ctl.team,ctl:ctl.id,state:'go',
  ac:ids.map((id     )=>({id,point:null,briefed:false,tx:null,word:null,seen:null,down:null,lifted:null,called:false,lz:null})),
  callIn:!!o.callIn,markNow:!!o.markNow,go:o.go!==false,touch:null,points:[],pattern:[],lights:[],strobe:null,survey:null,work:0,
  heading:null,mark:0,placing:null,times:{assigned:this.time},why:null,hot:false};
 J.lzs.push(z);JT.stats.lzs++;J.busy++;
 say(this,csOf(this,ctl)+' has '+z.key+' to open.');
 return z;
};

/* The reading of the ground: a touchdown point for each aircraft, the nearest to the middle where the rotor (the biggest
   of them, with rotors.ts's margin) is clear of everything standing, the ground is dry and level enough, and no wire runs
   near the disc. What closed the other points is kept for the controller's report. Wires are the power network's spans
   (power.js) and any the map records (sim.pristanPlace.wires: {x0,y0,x1,y1,h}). */
function wiresOf(sim     ){
 const out=[],Pw=sim.power;
 if(Pw&&Pw.spans&&Pw.nodes)for(const s of Pw.spans){
  if(s.underground)continue;const a=Pw.nodes[s.a],b=Pw.nodes[s.b];
  if(!a||!b||a.dead||b.dead)continue;
  /* (The grid 7.303) on the network as built, the lowest its conductors sag to (power-grid.ts gridWireLow) */
  out.push({x0:a.x,y0:a.y,x1:b.x,y1:b.y,h:Pw.mvOrder&&sim.gridWireLow?sim.gridWireLow(s):Math.min(a.z||7.5,b.z||7.5)});
 }
 const pl=sim.pristanPlace;
 if(pl&&pl.wires)for(const w of pl.wires)out.push({x0:w.x0,y0:w.y0,x1:w.x1,y1:w.y1,h:w.h||8});
 return out;
}
function segDist(x     ,y     ,w     ){const dx=w.x1-w.x0,dy=w.y1-w.y0,l2=dx*dx+dy*dy||1,t=clamp(((x-w.x0)*dx+(y-w.y0)*dy)/l2,0,1);return Math.hypot(w.x0+dx*t-x,w.y0+dy*t-y);}
function gradeAt(sim     ,x     ,y     ,r     ){
 const c=gAt(sim,x,y);let m=0;
 for(let k=0;k<8;k++){const a=k*Math.PI/4,g=gAt(sim,x+DM.cos(a)*r,y+DM.sin(a)*r);m=Math.max(m,Math.abs(g-c)/r);}
 return m;
}
function survey(sim     ,z     ){
 const types=z.ac.map((a     )=>sim.rotorById(a.id)).filter(Boolean).map((h     )=>h.type);
 const CR=globalThis.CinderRotors,T=types.length?types.reduce((a     ,b     )=>b.rotorR>a.rotorR?b:a):CR&&CR.TYPES.h60;
 const R=(T?T.rotorR:8.2)+(RT().lzMargin||3.5),wires=wiresOf(sim),L=JT.lz,n=Math.max(1,z.ac.length);
 const why={edge:0,water:0,standing:0,slope:0,wire:0},points       =[];let hover=null;
 for(let rr=0;rr<=z.r&&points.length<n;rr+=6){
  const k=rr?Math.max(6,Math.round(rr*Math.PI*2/6)):1;
  for(let i=0;i<k&&points.length<n;i++){
   const a=i/k*Math.PI*2,x=z.x+DM.cos(a)*rr,y=z.y+DM.sin(a)*rr;
   if(x<R||y<R||x>sim.map.w-R||y>sim.map.h-R){why.edge++;continue;}
   if(points.some(p=>Math.hypot(p.x-x,p.y-y)<Math.max(L.spacing,R*2)))continue;
   if(sim.waterDepth&&sim.waterDepth(x,y)>0){why.water++;continue;}
   if(sim.rotorClear&&!sim.rotorClear(x,y,R)){why.standing++;continue;}
   if(wires.some(w=>segDist(x,y,w)<R+L.wireClear)){why.wire++;continue;}
   const gr=gradeAt(sim,x,y,Math.min(6,R*.6));
   if(gr>L.grade){why.slope++;if(!hover)hover={x,y,grade:gr};continue;}
   points.push({x,y,grade:gr});
  }
 }
 /* the nearest wire to the first point, as the brief says it: which way, and how far */
 let wireAt=null;
 if(points.length)for(const w of wires){
  const p=points[0],dx=w.x1-w.x0,dy=w.y1-w.y0,t=clamp(((p.x-w.x0)*dx+(p.y-w.y0)*dy)/(dx*dx+dy*dy||1),0,1);
  const x=w.x0+dx*t,y=w.y0+dy*t,d=Math.hypot(x-p.x,y-p.y);
  if(d<R+L.wireNear&&(!wireAt||d<wireAt.d))wireAt={x,y,d,h:w.h};
 }
 return{R,points,why,hover,wiresNear:wireAt?1:0,wireAt,type:T?T.label:'H-60'};
}
/* What our side knows of the enemy near it: the controller's own eyes and the company's picture. */
function hotNear(sim     ,z     ,ctl     ){
 const reps=[...(sim.observationsOf?sim.observationsOf(ctl):[]),...(sim.picture?sim.picture(z.team):[])];
 return reps.some(r=>r&&sim.time-(r.time??sim.time)<JT.lz.hotAge&&Math.hypot(r.x-z.x,r.y-z.y)<JT.lz.hot);
}
/* The landing direction: into the wind when there is one to speak of, else along the way the aircraft comes. */
function landHeading(sim     ,z     ,from     ){
 const w=sim.wind;
 if(w&&w.speed>2.5)return DM.atan2(-w.y,-w.x);
 if(from&&Math.hypot(z.touch.x-from.x,z.touch.y-from.y)>1)return DM.atan2(z.touch.y-from.y,z.touch.x-from.x);
 return 0;
}
/* The inverted Y as the pilot sees it coming in: the arms near him either side of the touchdown point, the stem on
   ahead of it (the Pathfinders' night pattern for one helicopter; spacing EST); a chemlight on each further point; the
   strobe staked on the touchdown point, last, so that he lays the pattern from it and comes back to it. */
function patternOf(z     ){
 const c=DM.cos(z.heading),s=DM.sin(z.heading),T=z.touch,at=(f     ,l     )=>({x:T.x+c*f-s*l,y:T.y+s*f+c*l});
 const [back,side]=JT.lz.armY,out=[{...at(back,-side),kind:'chemlight'},{...at(back,side),kind:'chemlight'}];
 for(const f of JT.lz.stem)out.push({...at(f,0),kind:'chemlight'});
 for(const p of z.points.slice(1))out.push({x:p.x,y:p.y,kind:'chemlight'});
 out.push({x:T.x,y:T.y,kind:'strobe',touch:true}       );
 return out;
}
/* How long the aircraft has to come to the zone, if it is on its way to it. */
function eta(z     ,h     ){
 if(!h||!rotorLive(h))return Infinity;
 const tgt=h.lz||h.route&&h.route[h.route.length-1];
 if(!tgt||Math.hypot(tgt.x-z.x,tgt.y-z.y)>z.r+120)return Infinity;
 if(h.state!=='ENROUTE'&&h.state!=='APPROACH')return Infinity;
 return Math.hypot(h.x-z.x,h.y-z.y)/Math.max(20,h.speed||0);
}
const waiting=(h     )=>!!h&&(h.state==='WAITING'||h.state==='HOLDING'||h.state==='ORBIT');

/* The man walks his work (thinkUnit, a legal seam): to a point, by the battle's own routes, upright inside the zone his
   element holds, kneeling to work; the work waits while he fights, and after a fight he takes up the walk again from
   where the fight left him. He is given a route and walks it as any man walks his. */
function walkTo(u     ,p     ,why     ,kneel     ){
 const W=u.jtacWalk;
 if(W&&Math.abs(W.x-p.x)<.01&&Math.abs(W.y-p.y)<.01){W.why=why;return W;}
 u.jtacWalk={x:p.x,y:p.y,why,kneel:!!kneel,pathAt:null,best:Infinity,bestAt:null,arrived:null,own:false};
 return u.jtacWalk;
}
const fighting=(u     )=>!!(u.seen&&u.seen.length)||(u.suppression||0)>JT.walk.suppressed;
const baseThink=P.thinkUnit;
P.thinkUnit=function(u     ){
 const W=u&&u.jtacWalk;
 if(!W||!this.jtac)return baseThink.apply(this,arguments);
 if(!live(this)||!able(u)){u.jtacWalk=null;return baseThink.apply(this,arguments);}
 const fight=()=>{W.own=false;W.bestAt=null;W.best=Infinity;return baseThink.apply(this,arguments);};
 if(fighting(u))return fight();
 if(this.perceive)this.perceive(u);
 if(fighting(u))return fight();
 const d=Math.hypot(W.x-u.x,W.y-u.y);
 if(d<W.best-.3){W.best=d;W.bestAt=this.time;}else if(W.bestAt==null)W.bestAt=this.time;
 u.intent=W.why;
 if(d<=JT.walk.near||W.arrived!=null||this.time-W.bestAt>JT.walk.stuck){
  /* there, or as near as he can get */
  if(W.arrived==null)W.arrived=this.time;
  u.path=[];u.goal=null;if(W.kneel)u.posture='crouch';
  return;
 }
 /* a route of his own: at once for a new point or after a fight (the route he has is somebody else's: his section's
    slot, the fight's), else when the last is walked out */
 if(!W.own||(!u.path||!u.path.length)&&(W.pathAt==null||this.time-W.pathAt>2)){
  const g=this.standable?this.standable({x:W.x,y:W.y}):{x:W.x,y:W.y};
  u.goal=g;u.path=this.pathTo?this.pathTo(u,g)||[]:[g];W.pathAt=this.time;W.own=true;
 }
 u.posture='stand';u.paceOrder='walk';
};
const arrived=(u     )=>!!u.jtacWalk&&u.jtacWalk.arrived!=null;

/* A zone's job ended: done (the aircraft away), refused (no point to land on) or failed (the controller down, or the job
   given up from outside: P.jtacEndLz). Closed once, however many ask: the count of work in hand (busy) is what keeps the
   controllers' system running, so a second close must not take one more off it. The controller's walk ends with it,
   unless he has another zone still open. */
function endLz(sim     ,z     ,state     ,why      ){
 if(z.state==='done'||z.state==='refused'||z.state==='failed')return z;
 z.state=state;if(why)z.why=why;z.times[state]=sim.time;sim.jtac.busy=Math.max(0,sim.jtac.busy-1);
 const u=sim.unitById(z.ctl),open=sim.jtac.lzs.some((q     )=>q!==z&&q.ctl===z.ctl&&q.state!=='done'&&q.state!=='refused'&&q.state!=='failed');
 if(u&&!open)u.jtacWalk=null;
 return z;
}
/* For the planner and the missions: close a zone's job from outside (a planner whose controller is not at the zone when
   the aircraft must come calls them in itself), the same way the job closes here: its state 'done', or 'failed' by
   default, with why; the controller freed. Returns the job, or null outside a controllers' battle. */
P.jtacEndLz=function(z     ,why     ,state     ){
 if(!this.jtac||!z)return null;
 return endLz(this,z,state==='done'?'done':'failed',why||null);
};
/* Sent round: she hears it and goes, over the point and back along her way in. (One he had no hand free to say in time:
   she is down by then, and it is said to nobody.) */
function sendRound(sim     ,z     ,a     ,h     ,at     ){
 if(h.state!=='APPROACH')return;
 const c=DM.cos(z.heading),s=DM.sin(z.heading),k=JT.lz.approach;
 const ahead={x:clamp(a.point.x+c*600,10,sim.map.w-10),y:clamp(a.point.y+s*600,10,sim.map.h-10)},entry={x:clamp(a.point.x-c*k,10,sim.map.w-10),y:clamp(a.point.y-s*k,10,sim.map.h-10)};
 sim.rotorFly(h,[ahead,entry],'land',{lz:{x:h.lz?h.lz.x:a.point.x,y:h.lz?h.lz.y:a.point.y},unload:!!h.unload,task:'land on '+z.key});
 a.round=(a.round||0)+1;a.goneRoundTx=at;say(sim,csOf(sim,station(sim,h))+' sent round: '+z.key+' fouled.');
}
function lzStep(sim     ,z     ,dt     ){
 if(z.state==='done'||z.state==='refused'||z.state==='failed')return;
 const u=sim.unitById(z.ctl),t=sim.time;
 if(downed(u)){if(z.state==='gather'){endLz(sim,z,'done');return;}endLz(sim,z,'failed','the controller is down');say(sim,z.key+': the controller is down; the zone is not ready.');return;}
 if(!able(u))return;
 const work=fighting(u)?0:dt;
 switch(z.state){
  case 'go':{
   if(Math.hypot(u.x-z.x,u.y-z.y)>Math.max(8,z.r*.5)){if(z.go)walkTo(u,{x:z.x,y:z.y},'Going to '+z.key,false);break;}
   z.times.arrive=t;z.survey=survey(sim,z);
   const S_=z.survey;
   if(!S_.points.length){
    endLz(sim,z,'refused',S_.hover?'no point to land on: the ground is too steep (a hover only)':'no point clear of what stands, wires and water');
    JT.stats.refused++;say(sim,z.key+' will not take a landing: '+z.why+'.');
    const ac=sim.rotorById(z.ac[0]&&z.ac[0].id);
    if(ac)tx(sim,u,csOf(sim,station(sim,ac))+', THIS IS '+csOf(sim,u)+', '+z.key.toUpperCase()+' IS NO GOOD FOR LANDING, '+(S_.hover?'HOVER ONLY':'OBSTRUCTED')+'. OVER.');
    return;
   }
   z.points=S_.points;z.touch=S_.points[0];z.ac.forEach((a     ,i     )=>{a.point=S_.points[Math.min(i,S_.points.length-1)];});
   const obs=sim.skill?sim.skill(u,'observation'):.6;
   z.work=JT.lz.look[0]+(JT.lz.look[1]-JT.lz.look[0])*clamp(1-obs,0,1)+10*(z.points.length-1);
   z.state='check';walkTo(u,z.touch,'Checking '+z.key+': the touchdown point',true);
   say(sim,csOf(sim,u)+' at '+z.key+': checking the touchdown point.');
   break;
  }
  case 'check':{
   if(!arrived(u))break;
   z.work-=work;
   if(z.work>0)break;
   z.hot=hotNear(sim,z,u);z.times.checked=t;z.state='checked';u.jtacWalk=null;
   const S_=z.survey,names     ={standing:'things standing',slope:'slope',wire:'wires',water:'water',edge:'the edge'};
   const closed=Object.entries     (S_.why).filter(([,n])=>n>0).map(([k])=>names[k]);
   say(sim,z.key+' checked: '+(z.hot?'HOT':'cold')+', '+z.points.length+' point'+(z.points.length>1?'s':'')+(closed.length?'; points closed by '+closed.join(', '):'')+(S_.wiresNear?'; wires near':'')+'.');
   break;
  }
  case 'checked':{
   const ac=z.ac.map((a     )=>sim.rotorById(a.id));
   const soon=ac.some((h     )=>eta(z,h)<JT.lz.markBefore)||z.callIn&&ac.some(waiting);
   if(!(z.markNow||soon))break;
   z.heading=landHeading(sim,z,ac.find(Boolean)||null);
   z.pattern=patternOf(z);z.mark=0;z.state='mark';z.times.markFrom=t;
   say(sim,csOf(sim,u)+' lays the marks on '+z.key+'.');
   break;
  }
  case 'mark':{
   const p=z.pattern[z.mark];
   if(!p){
    z.state='marked';z.times.marked=t;
    const c=DM.cos(z.heading+Math.PI/2),s=DM.sin(z.heading+Math.PI/2);
    walkTo(u,{x:z.touch.x+c*JT.lz.edge,y:z.touch.y+s*JT.lz.edge},'At the edge of '+z.key+', clear of the rotor',true);
    say(sim,z.key+' marked: an inverted Y of IR chemlights, a strobe staked on the touchdown point.');
    break;
   }
   walkTo(u,p,'Marking '+z.key+(p.touch?': the strobe on the touchdown point':': a chemlight'),true);
   if(!arrived(u))break;
   if(z.placing==null)z.placing=JT.lz.place[p.kind]||3;
   z.placing-=work;
   if(z.placing>0)break;
   z.placing=null;
   /* where he could get to, if he could not get to the point itself */
   const at=Math.hypot(u.x-p.x,u.y-p.y)>3?{x:u.x,y:u.y}:p;
   const L=sim.jtacLight(p.kind,at,{team:z.team,by:u.id,lz:z.key,on:p.kind!=='strobe'});
   z.lights.push(L.id);if(p.touch)z.strobe=L.id;
   /* on to the next at once: a look between two lights with no work of his own is his section's, and takes him off */
   z.mark++;const q=z.pattern[z.mark];
   if(q)walkTo(u,q,'Marking '+z.key+(q.touch?': the strobe on the touchdown point':': a chemlight'),true);
   else{const c=DM.cos(z.heading+Math.PI/2),s=DM.sin(z.heading+Math.PI/2);walkTo(u,{x:z.touch.x+c*JT.lz.edge,y:z.touch.y+s*JT.lz.edge},'At the edge of '+z.key+', clear of the rotor',true);}
   break;
  }
  case 'marked':case 'talk':case 'landing':case 'down':{
   const strobe=sim.jtac.lights.find((l     )=>l.id===z.strobe);
   for(const a of z.ac){
    const h=sim.rotorById(a.id);
    if(!h||h.state==='GONE'||h.state==='DOWN')continue;
    /* what he has told this crew and not yet said out (Hands full 7.410): one never said, he says again */
    if(a.tx&&S.saidAt(a.tx)==null)a.tx=null;
    if(a.word){
     const at=S.saidAt(a.word.r);
     if(at==null)a.word=null;
     else if(at<Infinity){const w=a.word;a.word=null;if(w.round)sendRound(sim,z,a,h,at);else a.cleared=at;}
    }
    /* the brief, once, when it is near or waiting on his word */
    if(!a.briefed){
     if(!(eta(z,h)<JT.lz.markBefore||z.callIn&&waiting(h)))continue;
     if(!a.tx){
      /* the strobe on now that it is needed: unshrouded for a helicopter coming in low (shroudFor) */
      if(strobe&&!strobe.on)sim.jtacSwitch(strobe,true,shroudFor(sim,strobe,[h]));
      const S_=z.survey,w=sim.wind,kt=w?Math.round(w.speed*1.94):0;
      const text=csOf(sim,station(sim,h))+', THIS IS '+csOf(sim,u)+', '+z.key.toUpperCase()+' GRID '+grid(sim,a.point)+', '+(z.hot?'HOT':'COLD')+
       ', MARKED BY IR STROBE AND INVERTED Y, LAND '+word(DM.cos(z.heading),DM.sin(z.heading))+', WIND '+(kt>2?word(-w.x,-w.y)+' '+num(sim,kt)+' KNOTS':'CALM')+
       (S_.wireAt&&a.point===z.touch?', WIRES '+word(S_.wireAt.x-a.point.x,S_.wireAt.y-a.point.y)+' '+num(sim,S_.wireAt.d)+' METRES':'')+'. OVER.';
      const r=tx(sim,u,text);if(!r)continue;
      a.tx=r;if(z.times.briefOut==null&&r.time<Infinity)z.times.briefOut=r.time;if(z.state==='marked'){z.state='talk';z.times.talk=t;}
      continue;
     }
     if(z.times.briefOut==null&&a.tx.time<Infinity)z.times.briefOut=a.tx.time;
     if(t<S.saidAt(a.tx))continue;
     if(a.rbEnd==null){
      const r=tx(sim,station(sim,h),csOf(sim,u)+', '+csOf(sim,station(sim,h))+', COPY '+z.key.toUpperCase()+', '+(z.callIn&&waiting(h)?'INBOUND':'CALLING THE STROBE')+'. OUT.');
      if(r)a.rbEnd=S.saidAt(r);
      continue;
     }
     if(t<a.rbEnd)continue;
     a.briefed=true;a.briefedAt=t;
     /* until the crew sees the marks it lands on the grid it was given, on what it sees there */
     const g={x:Math.round(a.point.x/10)*10,y:Math.round(a.point.y/10)*10};
     a.lz=(sim.rotorSpot&&sim.rotorSpot(g,h.type,30))||g;
     if(z.callIn&&waiting(h)){
      const c=DM.cos(z.heading),s=DM.sin(z.heading),back=JT.lz.approach;
      const entry={x:clamp(a.point.x-c*back,10,sim.map.w-10),y:clamp(a.point.y-s*back,10,sim.map.h-10)};
      sim.rotorFly(h,[entry],'land',{lz:{x:a.lz.x,y:a.lz.y},unload:!!(h.men&&h.men.length),task:'land on '+z.key});
      a.called=true;a.calledAt=t;
     }else if(h.lz&&Math.hypot(h.lz.x-z.x,h.lz.y-z.y)<z.r+120)h.lz={x:a.lz.x,y:a.lz.y};
     if(z.state!=='down')z.state='landing';
     continue;
    }
    /* the crew sees the marks: from then on it lands on them */
    if(a.seen==null&&(h.state==='ENROUTE'||h.state==='APPROACH')){
     let d=-1;
     for(const id of z.lights){const L=sim.jtac.lights.find((l     )=>l.id===id);if(L&&L.on){d=shows(sim,L,crewEye(sim,h),true);if(d>=0)break;}}
     if(d>=0){
      a.seen={t,d:Math.round(d)};a.lz={x:a.point.x,y:a.point.y};
      if(h.lz&&Math.hypot(h.lz.x-z.x,h.lz.y-z.y)<z.r+120)h.lz={x:a.point.x,y:a.point.y};
      say(sim,csOf(sim,station(sim,h))+' has the marks on '+z.key+' at '+Math.round(d)+' m.');
     }
    }
    /* short final: the point clear, he clears it to land; a man or a lorry on the point, he sends it round (twice at
       most: then the crew puts down where it can, as crews do) */
    if(a.cleared==null&&!a.word&&h.state==='APPROACH'&&t>=(a.goneRoundTx||0)&&Math.hypot(h.x-a.point.x,h.y-a.point.y)<JT.lz.final){
     const R=z.survey.R,on=sim.units.some((m     )=>m.alive&&!m.aboardHost&&!m.editorRemoved&&Math.hypot(m.x-a.point.x,m.y-a.point.y)<R)||
      (sim.transports||[]).some((v     )=>v.hp>0&&!v.departed&&Math.hypot(v.x-a.point.x,v.y-a.point.y)<R+4);
     if(on&&(a.round||0)<2){
      const r=tx(sim,u,csOf(sim,station(sim,h))+', GO AROUND, '+z.key.toUpperCase()+' FOULED.',{priority:'flash'});
      if(r){const at=S.saidAt(r);if(at<Infinity)sendRound(sim,z,a,h,at);else a.word={r,round:true};}
     }else{
      const r=tx(sim,u,csOf(sim,station(sim,h))+', '+z.key.toUpperCase()+', CLEARED TO LAND.');
      if(r){const at=S.saidAt(r);if(at<Infinity)a.cleared=at;else a.word={r,round:false};}
     }
    }
    if(a.down==null&&(h.state==='LANDED'||h.state==='UNLOADING'||h.state==='BOARDING')&&Math.hypot(h.x-z.x,h.y-z.y)<z.r+40){
     a.down={t,off:Math.round(Math.hypot(h.x-a.point.x,h.y-a.point.y)*10)/10};JT.stats.landed++;
     say(sim,csOf(sim,station(sim,h))+' down on '+z.key+', '+a.down.off+' m from the touchdown point.');
    }
    if(a.down&&a.lifted==null&&(h.state==='LIFTING'||h.state==='ENROUTE'))a.lifted=t;
   }
   const gone=(a     )=>{const h=sim.rotorById(a.id);return !h||h.state==='GONE'||h.state==='DOWN';};
   /* every aircraft down: the strobe off (it has done its work, and it shows to any goggles that look) */
   if(z.ac.length&&z.state==='landing'&&z.ac.every((a     )=>a.down||gone(a))){
    if(strobe&&strobe.on)sim.jtacSwitch(strobe,false);
    z.state='down';z.times.down=t;
   }
   if(z.ac.length&&z.ac.every((a     )=>a.lifted!=null||gone(a))){
    if(strobe&&strobe.on)sim.jtacSwitch(strobe,false);
    say(sim,z.key+': the aircraft is away.');
    /* still on the ground (the zone put others down, or he waits for the next lift): his marks taken up on his way off it */
    if(able(u)&&!u.aboardHost&&marksLeft(sim,z,u).length){z.state='gather';z.times.gather=t;z.placing=null;break;}
    endLz(sim,z,'done');
   }
   break;
  }
  case 'gather':{
   /* an aircraft of his coming to the zone again: the marks stay for it; aboard, the rest stay where they lie */
   const inbound=(sim.rotors||[]).some((h     )=>h.team===z.team&&rotorLive(h)&&(h.state==='ENROUTE'||h.state==='APPROACH')&&h.then==='land'&&h.lz&&Math.hypot(h.lz.x-z.x,h.lz.y-z.y)<z.r+120);
   const left=marksLeft(sim,z,u);
   if(inbound||u.aboardHost||!left.length){
    endLz(sim,z,'done');
    const lit=z.lights.map((id     )=>sim.jtac.lights.find((l     )=>l.id===id)).filter((L     )=>L&&L.on).length;
    say(sim,z.key+': '+(z.taken?z.taken+' mark'+(z.taken>1?'s':'')+' taken up':'no marks taken up')+(lit?', '+lit+' left burning'+(inbound?' for the aircraft coming in':''):'')+'.');
    break;
   }
   const L=left[0];
   walkTo(u,{x:L.x,y:L.y},'Taking up the marks on '+z.key,true);
   if(!arrived(u))break;
   if(z.placing==null)z.placing=JT.lz.pick;
   z.placing-=work;
   if(z.placing>0)break;
   z.placing=null;sim.jtacSwitch(L,false);L.taken=t;z.taken=(z.taken||0)+1;
   break;
  }
 }
}
/* The marks of a zone still lying within the controller's reach (JT.lz.gather), nearest first: the chemlights burning, and his
   strobe whether on or off (it is his kit). */
function marksLeft(sim     ,z     ,u     ){
 return z.lights.map((id     )=>sim.jtac.lights.find((l     )=>l.id===id)).filter((L     )=>L&&(L.on||L.kind==='strobe')&&L.of==null&&L.taken==null&&Math.hypot(L.x-u.x,L.y-u.y)<JT.lz.gather)
  .sort((a     ,b     )=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y));
}

/* ---- calls for fire ------------------------------------------------------------------------------------------------ */

/* The aircraft that could take a call: of the controller's side, armed, its crew in, flying; the nearest first. */
P.jtacAirFor=function(ctl     ){
 return(this.rotors||[]).filter((h     )=>h.team===ctl.team&&armed(h)&&(h.type.role==='gunship'||(h.type.guns||[]).some((g     )=>g.fixed)))
  .sort((a     ,b     )=>Math.hypot(a.x-ctl.x,a.y-ctl.y)-Math.hypot(b.x-ctl.x,b.y-ctl.y));
};
/* Where the target is, and the point of it an eye looks for: a lorry's roof (a line to its middle ends in its own box), a
   man's body. */
function targetPos(sim     ,T     ){
 if(T.transport!=null){const v=(sim.transports||[]).find((q     )=>q.id===T.transport);if(v)return{x:v.x,y:v.y,z:gAt(sim,v.x,v.y)+(v.h||2.9)+.4,alive:v.hp>0&&!v.departed,v};}
 if(T.unit!=null){const v=sim.unitById(T.unit);if(v)return{x:v.x,y:v.y,z:gAt(sim,v.x,v.y)+(v.posture==='prone'?.3:1),alive:v.alive&&!v.dead,v};}
 return{x:T.x,y:T.y,z:gAt(sim,T.x,T.y)+1,alive:true,v:null};
}
/* Our men on the ground nearest the target: how near, and who. */
function friendsNear(sim     ,team     ,p     ,r     ){
 const out=[];
 for(const u of sim.units){if(!u.alive||u.team!==team||u.editorRemoved||u.aboardHost)continue;const d=Math.hypot(u.x-p.x,u.y-p.y);if(d<r)out.push({u,d});}
 return out.sort((a,b)=>a.d-b.d);
}
/* What the target is, as a crew looks for it. */
function kindOf(sim     ,T     ,p     ){
 if(T.transport!=null||p.v&&p.v.vehicle)return'vehicle';
 if(T.unit!=null&&p.v)return sim.indoors&&sim.indoors(p.v)||sim.groveAt&&sim.groveAt(p.v)?'cover':'open';
 return'point';
}
function describe(T     ,p     ){
 if(T.label)return T.label.toUpperCase();
 if(T.transport!=null){const n=p.v&&p.v.path&&p.v.path[0];return'ONE LORRY ON THE ROAD'+(n?', MOVING '+word(n.x-p.x,n.y-p.y):'');}
 if(T.unit!=null)return p.v&&p.v.weapon==='MG'?'A MACHINE GUN':'ENEMY INFANTRY';
 return'THE POINT';
}
/* What the controller sees the run did: a lorry burning or stopped where it was hit, a man down, or nothing. */
function effectOn(T     ,p     ){
 const v=p.v;
 if(T.transport!=null&&v){
  if(v.hp<=0)return'destroyed';
  if(v.hp<(v.maxHp||260)&&(!v.path||!v.path.length||v.state==='UNLOADING'))return'hit and stopped';
  return v.hp<(v.maxHp||260)?'hit':'no effect seen';
 }
 if(T.unit!=null&&v)return!v.alive||v.incapacitated?'down':v.wounds&&v.wounds.length?'hit':'no effect seen';
 return'no effect seen';
}
/* A call: ctl the controller; target {x, y} or {transport: id} or {unit: id}, with a label; opts: by (the man asking,
   the ground commander; default the controller), air (the aircraft or its id), weapon ('cannon'|'rocket'; by default
   rockets for a lorry when the aircraft has them and our men are outside their danger close, the gun otherwise), accept
   (true: the ground commander accepts danger close, by his initials; 'judge': he decides when asked). Returns the
   mission, refused at once when it must be. */
P.jtacCall=function(ctl     ,target     ,opts     ){
 const J=this.jtacStart();if(!J||!ctl||!target)return null;
 this.jtacTake(ctl);
 const o=opts||{},by=o.by||ctl,t=this.time;
 const air=o.air?(typeof o.air==='string'?this.rotorById(o.air):o.air):this.jtacAirFor(ctl)[0]||null;
 const p=targetPos(this,target);
 let weapon=o.weapon==='rocket'||o.weapon==='cannon'?o.weapon:'cannon';
 if(!o.weapon&&air&&target.transport!=null){const r=gunOf(air,true);if(r&&r.G&&r.G.ammo>0&&!friendsNear(this,ctl.team,p,JT.fire.danger.rocket).length)weapon='rocket';}
 const m     ={id:'cf'+(++J.serial),ctl:ctl.id,by:by.id,team:ctl.team,air:air?air.id:null,target:{...target},weapon,
  accept:o.accept??null,state:'request',why:null,wait:t,steps:[],times:{request:t},danger:null,type:null,marks:[],look:0,need:0,talks:0,rounds:0,
  call:null,orbit0:null,effect:null,kind:null,grid:null,said:null,asked:null};
 J.missions.push(m);JT.stats.calls++;J.busy++;
 if(!air||!armed(air))return refuse(this,m,'no armed aircraft on station');
 /* the request on the net, when it is not the controller's own: from the man asking to him */
 if(by!==ctl){
  const link=this.radioLink?this.radioLink(by,ctl):null;
  if(!link)return refuse(this,m,'no link from '+csOf(this,by)+' to the controller');
  const ask=csOf(this,ctl)+', THIS IS '+csOf(this,by)+', REQUEST FIRE ON '+describe(m.target,p)+', '+word(p.x-by.x,p.y-by.y)+' OF ME '+num(this,Math.hypot(p.x-by.x,p.y-by.y))+' METRES. OVER.',r=tx(this,by,ask,{to:ctl,net:'COMMAND:'+ctl.team});
  m.wait=t+(link.delay||1);
  if(r){m.said={r,from:'request',pause:0,out:[],step:null,held:false,least:m.wait,ask};said(m,t);}
 }
 m.steps.push({step:'request',t,text:csOf(this,by)+' asks for fire on '+describe(m.target,p).toLowerCase()+'.'});
 say(this,csOf(this,by)+' asks for fire on '+describe(m.target,p).toLowerCase()+'.');
 /* danger close, at once: inside it the call goes no further unless the ground commander has accepted the risk */
 const fr=friendsNear(this,ctl.team,p,JT.fire.danger[m.weapon]);
 m.danger={dist:JT.fire.danger[m.weapon],nearest:fr.length?Math.round(fr[0].d):null,inside:fr.length>0,accepted:false,by:null,initials:null};
 if(m.danger .inside){
  if(m.accept==='judge')m.accept=judge(this,m,by,p,fr);
  if(m.accept!==true)return refuse(this,m,'danger close: our men '+m.danger .nearest+' m from it, inside '+m.danger .dist+' m, and the ground commander has not accepted the risk');
  const pe=this.ensurePerson?this.ensurePerson(by):null,ini=pe&&pe.name?pe.name.split(/\s+/).map((w     )=>w[0]).join('.')+'.':'';
  m.danger .accepted=true;m.danger .by=by.id;m.danger .initials=ini;
  m.steps.push({step:'danger',t,text:'Danger close accepted by '+csOf(this,by)+(ini?' ('+ini+')':'')+': our men '+m.danger .nearest+' m from the target.'});
 }
 return m;
};
/* The ground commander asked to accept danger close decides by what he has: the target hitting his men now, and our men
   outside the crew's own minimum for the weapon (rotors.ts), by more the more cautious he is (EST). */
function judge(sim     ,m     ,by     ,p     ,fr     ){
 const GS=RT().gunship||{danger:{cannon:28,rocket:70}},own=(GS.danger||{})[m.weapon]||28;
 const pe=sim.ensurePerson?sim.ensurePerson(by):null,caution=pe&&pe.traits&&pe.traits.caution!=null?pe.traits.caution:.5;
 const firing=p.v&&sim.time-(p.v.shotAt??-99)<10||m.target.transport!=null&&fr.length&&fr[0].d<120;
 return !!firing&&fr[0].d>own+10+20*caution;
}
function refuse(sim     ,m     ,why     ){
 m.state='refused';m.why=why;m.times.refused=sim.time;JT.stats.refused++;sim.jtac.busy--;
 m.steps.push({step:'refused',t:sim.time,text:why});
 say(sim,'Call for fire refused: '+why+'.');
 return m;
}
function abort(sim     ,m     ,why     ,flash      ){
 if(m.state==='done'||m.state==='refused'||m.state==='aborted')return m;
 const h=sim.rotorById(m.air),u=sim.unitById(m.ctl);
 if(h){
  if(h.calls)h.calls=h.calls.filter((c     )=>c.jtac!==m.id);
  if(h.attack&&h.attack.call&&h.attack.call.jtac===m.id&&sim.rotorBreak)sim.rotorBreak(h);
  restoreOrbit(sim,m,h);
 }
 if(flash&&able(u)&&h)tx(sim,u,csOf(sim,station(sim,h))+', ABORT, ABORT, ABORT.',{priority:'flash'});
 lightsDown(sim,m);
 m.state='aborted';m.why=why;m.times.aborted=sim.time;JT.stats.aborted++;sim.jtac.busy--;
 m.steps.push({step:'aborted',t:sim.time,text:why});
 say(sim,'Fire mission aborted: '+why+'.');
 return m;
}
P.jtacAbort=function(m     ,why     ){return this.jtac&&m?abort(this,m,why||'called off',true):m;};
function lightsDown(sim     ,m     ){for(const id of m.marks){const L=sim.jtac.lights.find((l     )=>l.id===id);if(L&&L.on)sim.jtacSwitch(L,false);}}
function restoreOrbit(sim     ,m     ,h     ){
 if(!m.orbit0||!h||!rotorLive(h))return;
 const o=m.orbit0;m.orbit0=null;
 if(o.kind==='hold'&&sim.rotorFly)sim.rotorFly(h,[{x:o.x,y:o.y}],'hold',{hold:o.hold});
}
/* Whether the crew holds the target from where it flies: the man (rotors.ts rotorSees), or a line to the lorry or the
   point. */
function crewHas(sim     ,h     ,T     ,p     ){
 const eye=crewEye(sim,h);
 if(T.unit!=null&&p.v)return sim.rotorSees?sim.rotorSees(h,p.v,eye):true;
 if(sim.rotorLine&&!sim.rotorLine(eye,p))return false;
 if(sim.groundHit&&sim.groundHit(eye,p))return false;
 return true;
}
/* A lorry closing on our men: inside the rockets' danger close but outside the gun's, the controller changes the weapon on
   the net rather than abort (and a crew already running in changes with him: rotorGunship reads A.weapon). */
function toGun(sim     ,m     ,h     ,p     ,ctl     ,ac     ){
 if(m.weapon!=='rocket'||m.danger.accepted)return false;
 const g=gunOf(h,false);
 if(!g||!g.G||g.G.ammo<=0||!friendsNear(sim,m.team,p,JT.fire.danger.rocket).length||friendsNear(sim,m.team,p,JT.fire.danger.cannon).length)return false;
 m.weapon='cannon';m.danger.dist=JT.fire.danger.cannon;
 if(m.call)m.call.weapon='cannon';
 if(h.attack&&h.attack.call&&h.attack.call.jtac===m.id)h.attack.weapon='cannon';
 tx(sim,ctl,ac+', FRIENDLIES INSIDE ONE FIVE ZERO, CHANGE TO GUN.',{priority:'flash'});
 m.steps.push({step:'gun',t:sim.time,text:'Our men inside the rockets\' danger close: changed to the gun.'});
 return true;
}
/* What the gun and the pods have fired since the call was handed over (weapons tight: the call's). */
function firedSince(h     ,m     ){
 if(!m.ammo0)return 0;
 let n=0;for(const k of [0,1]){const g=gunOf(h,k===1);if(g&&g.G&&m.ammo0[k]!=null)n+=Math.max(0,m.ammo0[k]-g.G.ammo);}
 return n;
}
/* Our marks near the target, as the crew sees them. */
function marksSeen(sim     ,m     ,h     ){
 for(const id of m.marks){const L=sim.jtac.lights.find((l     )=>l.id===id);if(L&&L.on&&shows(sim,L,crewEye(sim,h),true)>=0)return true;}
 return false;
}

function missionStep(sim     ,m     ,dt     ){
 if(m.state==='done'||m.state==='refused'||m.state==='aborted')return;
 const t=sim.time,ctl=sim.unitById(m.ctl),h=sim.rotorById(m.air);
 if(downed(ctl))return abort(sim,m,'the controller is down');
 if(!able(ctl))return;
 if(!h||!rotorLive(h)||!crewIn(h))return abort(sim,m,'the aircraft is not flying');
 const T=m.target,p=targetPos(sim,T),me=csOf(sim,ctl),ac=csOf(sim,station(sim,h));
 const step=(name     ,text     )=>{const s={step:name,t:sim.time,text};m.steps.push(s);return s;};
 if(!p.alive&&m.state!=='run'&&m.state!=='fired'){m.effect='gone before the run';return abort(sim,m,'the target is gone');}
 /* the last call: said, or waiting for his hands, or never to be said and so to be said again */
 if(m.said){if(S.saidAt(m.said.r)==null){neverSaid(sim,m);return;}if(!said(m,t))return;}
 if(t<m.wait)return;
 const next=(s     ,r     ,pause     ,out      ,st      )=>{const from=m.state;m.state=s;waitFor(m,r,from,pause??JT.fire.think,out,st);};
 switch(m.state){
  case 'request':{
   m.times.heard=t;
   /* friendlies marked: the men of the element asking and every man of ours near the target put on their strobes
      (those who carry them), shrouded only if the aircraft is high enough over them to see them so */
   const by=sim.unitById(m.by),mark=new Set(friendsNear(sim,m.team,p,JT.fire.near).map(f=>f.u));
   if(by)for(const u of sim.units)if(u.alive&&u.team===m.team&&u.squad===by.squad&&!u.aboardHost)mark.add(u);
   for(const u of mark){
    if(!u.irStrobe)continue;const L=sim.jtacStrobe(u,true);if(!L)continue;
    sim.jtacSwitch(L,true,shroudFor(sim,lightPos(sim,L)||u,[h]));if(!m.marks.includes(L.id))m.marks.push(L.id);
   }
   /* a crew that is holding is brought over the fight first, where its runs are flown from */
   if(h.state==='HOLDING'&&sim.rotorOrbit){
    m.orbit0=h.hold?{kind:'hold',x:h.hold.x,y:h.hold.y,hold:h.hold}:null;
    const fr=friendsNear(sim,m.team,p,2000),c=fr.length?{x:(p.x+fr[0].u.x)/2,y:(p.y+fr[0].u.y)/2}:{x:p.x,y:p.y};
    sim.rotorOrbit(h,c,JT.fire.orbitR,JT.fire.orbitH);
   }
   const d=Math.hypot(p.x-ctl.x,p.y-ctl.y);
   const r=tx(sim,ctl,ac+', THIS IS '+me+', FIVE LINE. MY POSITION GRID '+grid(sim,ctl)+', MARKED BY IR STROBE. TARGET '+word(p.x-ctl.x,p.y-ctl.y)+' '+num(sim,d)+' METRES. OVER.');
   if(!r){m.wait=t+1;break;}
   next('brief2',r,.3,['briefOut'],step('brief','Five-line brief, lines 1-3: '+me+' to '+ac+'.'));
   break;
  }
  case 'brief2':{
   const fr=friendsNear(sim,m.team,p,2000),f0=fr[0];
   m.grid=grid(sim,p);
   const text=describe(T,p)+', GRID '+m.grid+'. MARK, NONE. FRIENDLIES '+(f0?word(f0.u.x-p.x,f0.u.y-p.y)+' '+num(sim,f0.d)+' METRES':'NONE')+
    '. '+(m.weapon==='rocket'?'ROCKETS':'GUN')+(m.danger&&m.danger.accepted?', DANGER CLOSE, INITIALS '+(m.danger.initials||'').replace(/\./g,' '):'')+'. OVER.';
   const r=tx(sim,ctl,text);if(!r){m.wait=t+1;break;}
   next('readback',r,.4,null,step('brief','Lines 4-5: the target and the friendlies, '+(m.weapon==='rocket'?'rockets':'the gun')+(m.danger&&m.danger.accepted?', danger close':'')+'.'));
   break;
  }
  case 'readback':{
   const r=tx(sim,station(sim,h),me+', '+ac+', READBACK, TARGET GRID '+m.grid+', FRIENDLIES '+(m.danger&&m.danger.nearest!=null?num(sim,m.danger.nearest)+' METRES':'CLEAR')+(m.danger&&m.danger.accepted?', DANGER CLOSE':'')+'. LOOKING.');
   if(!r){m.wait=t+1;break;}
   const rb=step('readback',ac+' reads it back.');
   /* what the crew has to find, and how long finding it takes it (EST): the target's kind, its own skill; a share of it
      from a hash, never the battle's dice */
   const K=kindOf(sim,T,p);
   m.need=JT.fire.search[K]*(1.6-(h.skill??.75))*(.8+.4*hash01(sim.operationSeed|0,+m.id.slice(2)));
   m.kind=K;m.look=0;m.talk0=m.lastTalk=S.saidAt(r);next('talk',r,0,['readback'],rb);
   break;
  }
  case 'talk':{
   const has=crewHas(sim,h,T,p),mark=marksSeen(sim,m,h);
   if(has)m.look+=dt*(mark?1:1/JT.fire.noMark);
   if(m.look>=m.need){
    const r=tx(sim,station(sim,h),me+', '+ac+', TALLY TARGET'+(mark?', CONTACT STROBE':'')+'.');if(!r){m.wait=t+.5;break;}
    m.marked=mark;next('friendlies',r,.3,['tally'],step('tally',ac+' has the target'+(mark?' and our strobe':'')+' after '+(S.saidAt(r)-m.talk0).toFixed(1)+' s of looking.'));break;
   }
   if(t-m.talk0>JT.fire.noJoy)return abort(sim,m,'the crew never found it (no joy)',false);
   if(t-m.lastTalk>JT.fire.again){
    /* another line of the talk-on, from the strobe nearest it or from the controller */
    const L0=m.marks.length?sim.jtac.lights.find((l     )=>l.id===m.marks[0]):null,ref=L0&&lightPos(sim,L0)||ctl;
    const r=tx(sim,ctl,ac+', FROM '+(ref===ctl?'MY POSITION':'THE STROBE')+', '+num(sim,Math.hypot(p.x-ref.x,p.y-ref.y))+' METRES '+word(p.x-ref.x,p.y-ref.y)+', '+describe(T,p)+'. HOW COPY?');
    m.talks++;
    if(r)waitFor(m,r,'talk',0,null,step('talk-on','Talk-on '+m.talks+': '+(has?'the crew has a line, still looking':'the crew has no line to it yet')+'.'));
    else m.lastTalk=m.wait=t+1;
   }
   break;
  }
  case 'friendlies':{
   toGun(sim,m,h,p,ctl,ac);
   /* the friendlies again, where they are now: inside danger close and not accepted, he holds, then aborts */
   const fr=friendsNear(sim,m.team,p,m.danger.dist);
   if(fr.length&&!m.danger.accepted){
    if(m.held==null)m.held=t;
    if(t-m.held>JT.fire.hold)return abort(sim,m,'our men moved inside danger close ('+Math.round(fr[0].d)+' m) and nobody accepted it',true);
    m.wait=t+1;break;
   }
   /* (one of our own aircraft in the burst or across the line: the crew's own rule, rotors.ts) */
   if(sim.rotorFriendsInFire&&sim.rotorFriendsInFire(h,p,m.weapon==='rocket'?170:70)){m.wait=t+1;break;}
   /* he knows where the men near it are: by his own eyes when they are by him, else on the net from their leader */
   const far=friendsNear(sim,m.team,p,JT.fire.near).filter(f=>f.u!==ctl&&Math.hypot(f.u.x-ctl.x,f.u.y-ctl.y)>40);
   let r=null;
   if(far.length){
    /* asked already, when his hands let him: now the answer */
    const was=m.asked!=null?far.find(f=>f.u.id===m.asked):null,lead=(was||far[0]).u;m.asked=null;
    if(!was){
     r=tx(sim,ctl,csOf(sim,lead)+', THIS IS '+me+', CONFIRM YOUR POSITION, AIRCRAFT INBOUND. OVER.',{net:'COMMAND:'+m.team});
     /* his hands are at something: nobody answers what has not been asked */
     if(r&&S.saidAt(r)===Infinity){m.asked=lead.id;waitFor(m,r,'friendlies',0);break;}
    }
    if(was||r){const r2=tx(sim,lead,me+', '+csOf(sim,lead)+', '+word(lead.x-p.x,lead.y-p.y)+' OF TARGET '+num(sim,Math.hypot(lead.x-p.x,lead.y-p.y))+' METRES. OUT.',{net:'COMMAND:'+m.team});if(r2)r=r2;}
   }
   if(!r)m.times.friendlies=t+2;
   /* the type of control: he sees the aircraft and the target himself (Type 1), or not (Type 2) */
   const eye={x:ctl.x,y:ctl.y,z:gAt(sim,ctl.x,ctl.y)+1.6},aeye=crewEye(sim,h);
   const seesT=!(sim.losBlocked&&sim.losBlocked(eye,p,null,null)),seesA=!(sim.rotorLine&&!sim.rotorLine(eye,aeye));
   m.type=seesT&&seesA?1:2;
   const fc=step('friendlies','Friendlies checked'+(far.length?' with '+csOf(sim,far[0].u):' by eye')+'; Type '+m.type+' control.');
   if(r)next('in',r,.3,['friendlies'],fc);else{m.state='in';m.wait=m.times.friendlies+.3;}
   break;
  }
  case 'in':{
   const r=tx(sim,station(sim,h),me+', '+ac+', IN FROM THE '+word(h.x-p.x,h.y-p.y)+'.');if(!r){m.wait=t+.5;break;}
   next('clear',r,.2,null,step('in',ac+' calls in.'));
   break;
  }
  case 'clear':{
   toGun(sim,m,h,p,ctl,ac);
   const fr=friendsNear(sim,m.team,p,m.danger.dist);
   if(fr.length&&!m.danger.accepted)return abort(sim,m,'friendlies inside danger close at the clearance',true);
   const r=tx(sim,ctl,ac+', CLEARED HOT.',{priority:'flash'});if(!r){m.wait=t+.5;break;}
   JT.stats.cleared++;next('handed',r,0,['cleared'],step('cleared',me+': cleared hot.'));
   break;
  }
  case 'handed':{
   /* the crew's own run from here (rotors.ts): the call with the target where it is now, the weapon asked for, the lorry
      or the man to follow, and the ground commander's acceptance of danger close (then the crew keeps only the gunships'
      own minimum: rotors.ts dangerOf) */
   const c={x:p.x,y:p.y,label:describe(T,p).toLowerCase(),weapon:m.weapon,jtac:m.id,dangerClose:!!m.danger.accepted,transport:T.transport??null,unit:T.unit??null};
   if(sim.rotorCall)sim.rotorCall(h,c);
   m.call=h.calls?h.calls.find((q     )=>q.jtac===m.id)||null:null;
   /* what the gun or the pods hold now: what they have fired when the call is done is this mission's (weapons tight) */
   m.ammo0=[0,1].map(k=>{const g=gunOf(h,k===1);return g&&g.G?g.G.ammo:null;});
   m.times.handed=t;m.state='run';
   break;
  }
  case 'run':case 'fired':{
   toGun(sim,m,h,p,ctl,ac);
   const A=h.attack,mine=!!(A&&A.call&&A.call.jtac===m.id),GS=RT().gunship||{danger:{cannon:28,rocket:70},callPasses:2,callLife:90};
   /* the crew's own minimum: its type's (the DAP's danger close) unless the risk was accepted, then the gunships' */
   const typeD=h.type.danger,own=(m.danger.accepted||!typeD?GS.danger&&GS.danger[m.weapon]:typeD[m.weapon])||28;
   /* the crew holds what it tallied: while the call waits it is where the target is; taken, the run follows the lorry
      or the man by the gunship's own following (rotorGunship reads A.transport and A.unit) */
   if(m.call&&!mine&&p.alive){m.call.x=p.x;m.call.y=p.y;}
   if(mine){
    if(T.transport!=null&&A.transport==null)A.transport=T.transport;
    else if(T.unit!=null&&A.unit==null&&p.alive)A.unit=T.unit;
    if(m.times.runIn==null)m.times.runIn=t;
    if((A.fired||0)>m.rounds)m.rounds=A.fired;
    m.rounds=Math.max(m.rounds,firedSince(h,m));
    /* he watches the run: our men inside the crew's own minimum, or inside danger close that nobody accepted: abort */
    const fr=friendsNear(sim,m.team,p,m.danger.accepted?own:Math.max(own,m.danger.dist));
    if(fr.length)return abort(sim,m,'our men in the target area during the run ('+Math.round(fr[0].d)+' m)',true);
   }
   if(m.rounds>0&&m.times.firstRound==null){
    m.times.firstRound=t;m.state='fired';JT.stats.fired++;
    step('first round','First round '+(t-m.times.request).toFixed(1)+' s after the request.');
    say(sim,'Fire on '+describe(T,p).toLowerCase()+': first round '+(t-m.times.request).toFixed(1)+' s after the request.');
   }
   const c=m.call,over=!c||!(h.calls||[]).includes(c)||c.passes>=(GS.callPasses||2)||t-c.at>(GS.callLife||90);
   if(over&&!mine){
    if(m.state==='run'){m.effect='never fired';return abort(sim,m,'the crew made its passes without firing',false);}
    m.rounds=Math.max(m.rounds,firedSince(h,m));
    m.effect=effectOn(T,p);
    const r=tx(sim,ctl,ac+', '+(({destroyed:'GOOD EFFECTS, TARGET DESTROYED',down:'GOOD EFFECTS, TARGET DOWN','hit and stopped':'GOOD EFFECTS, TARGET STOPPED',hit:'TARGET HIT, STILL MOVING'}       )[m.effect]||'NO EFFECT, TARGET STILL THERE')+'. OUT.');
    lightsDown(sim,m);restoreOrbit(sim,m,h);
    m.state='done';m.times.done=r&&r.time<Infinity?S.saidAt(r):t;sim.jtac.busy--;
    step('done','Effects: '+m.effect+'.');
   }
   break;
  }
 }
}
/* Weapons tight: an armed aircraft working for the controllers (jtacTight) fires on its own only at men firing at it and
   at the targets it was briefed on before it took off (h.plan); everything else waits for a call from the ground (a
   controller's, cleared hot, or one a mission makes itself through rotorCall). Its choice is still its own (rotors.ts
   rotorGunshipTarget): what is not allowed is not taken. Elsewhere, and for an aircraft left free, the choice passes
   straight through. */
P.jtacTight=function(h     ,on     ){if(this.jtacStart()&&h)h.jtacTight=on!==false;return h;};
const baseTarget=P.rotorGunshipTarget;
if(baseTarget)P.rotorGunshipTarget=function(h     ){
 const pick=baseTarget.apply(this,arguments);
 if(!pick||!h||!h.jtacTight||!this.jtac||!live(this))return pick;
 if(pick.call||pick.plan)return pick;
 if(pick.unit!=null){const u=this.unitById(pick.unit);if(u&&u.rotorAim===h.id)return pick;}
 return null;
};
/* The ground commander accepts danger close on a call still going (friendlies who have since moved in): a refused call is
   not re-opened; his acceptance goes with a new call, as it does on the net. */
P.jtacAccept=function(m     ,yes     ,by     ){
 if(!m||!m.danger||m.state==='refused'||m.state==='aborted'||m.state==='done')return m;
 if(yes){m.danger.accepted=true;m.danger.by=by?by.id:m.by;}
 return m;
};

/* ---- what our side knows that is worth a call --------------------------------------------------------------------- */

/* Our side's picture read for targets (the planner asks, and a controller on his own: jtacTake's `auto`): what the company
   has been told (ai-picture.js picture, with its age) and the lorries our men can see now (a lorry is not a man the
   look counts: an eye on our side with a line to its roof, within what the light allows: EST 600 m by night with
   goggles, 250 without, 1,500 by day). Each with how near it is to what it threatens (`protect`: points of the plan, or
   our nearest men) and whether it is closing. Never the truth of where they are. */
const LORRY_SEEN={night:{goggles:600,eye:250},day:1500};
P.jtacTargets=function(team     ,opts     ){
 if(!this.jtacStart())return[];
 const o=opts||{},t=this.time,out=[],ours=this.units.filter((u     )=>u.alive&&u.team===team&&!u.aboardHost&&!u.editorRemoved);
 const protect=o.protect&&o.protect.length?o.protect:ours;
 const nearest=(p     )=>protect.reduce((a     ,q     )=>Math.min(a,Math.hypot(q.x-p.x,q.y-p.y)),Infinity);
 for(const r of this.picture?this.picture(team):[]){
  if(r.id==null||t-r.time>(o.age||60)||r.kind==='crowd')continue;
  const v=this.entity?this.entity(r.id):null;if(v&&v.team===team)continue;
  out.push({x:r.x,y:r.y,unit:v&&!v.vehicle?r.id:null,kind:r.kind,label:r.kind==='MG'?'a machine gun':r.kind==='AT'?'an anti-tank team':r.kind==='vehicle'?'a vehicle':'enemy infantry',age:Math.round(t-r.time),near:nearest(r),closing:false});
 }
 const dark=this.isDark&&this.isDark();
 for(const v of this.transports||[]){
  if(v.team===team||v.hp<=0||v.departed)continue;
  const p={x:v.x,y:v.y,z:gAt(this,v.x,v.y)+(v.h||2.9)+.4};
  const by=ours.find((u     )=>{
   const reach=dark?(u.nightSight?LORRY_SEEN.night.goggles:LORRY_SEEN.night.eye):LORRY_SEEN.day;
   if(Math.hypot(u.x-v.x,u.y-v.y)>reach)return false;
   const eye=this.eyeAt(u,{x:0,y:0,z:0});   // his eye (operations.js eyeAt)
   return !(this.losBlocked&&this.losBlocked(eye,p,null,null));
  });
  if(!by)continue;
  const n=v.path&&v.path[0],d0=nearest(v),closing=!!n&&nearest(n)<d0;
  out.push({x:v.x,y:v.y,transport:v.id,kind:'vehicle',label:'a lorry',age:0,near:d0,closing,by:by.id});
 }
 /* the nearest to what it threatens first, a closing lorry before men who are holding */
 return out.sort((a,b)=>(a.near-(a.closing?200:0))-(b.near-(b.closing?200:0)));
};
/* A controller left to call for himself (jtacTake(u, {auto:{protect, reach, every}})): when nothing of his is running,
   the nearest threat inside `reach` of what he protects (EST 700 m) that is closing, or a gun near our men, is asked for
   by him; danger close goes to his ground commander's judgment ('judge'). */
function autoCall(sim     ,u     ){
 const A=u.jtacCtl&&u.jtacCtl.auto;if(!A||!able(u))return;
 if(sim.time<(A.next||0))return;A.next=sim.time+(A.every||10);
 if(sim.jtac.missions.some((m     )=>m.ctl===u.id&&m.state!=='done'&&m.state!=='refused'&&m.state!=='aborted'))return;
 if(!sim.jtacAirFor(u).length)return;
 const reach=A.reach||700,tg=sim.jtacTargets(u.team,{protect:A.protect}).find((c     )=>c.near<reach&&(c.closing||c.kind==='MG'||c.kind==='AT'));
 if(!tg)return;
 /* not the same thing again while a call on it was refused a short while ago */
 const key=tg.transport||tg.unit||Math.round(tg.x/20)+':'+Math.round(tg.y/20);
 if(A.refused&&A.refused[key]>sim.time)return;
 /* nor while a call on it was given up a short while ago: a man of theirs already down is still where the picture last put
    him, and he was asked for again as soon as the last call was aborted (THE BOOK: a request and an abort every four
    seconds through the exfil) */
 if(sim.jtac.missions.some((m     )=>m.ctl===u.id&&m.autoKey===key&&m.state==='aborted'&&sim.time-m.times.aborted<60))return;
 const m=sim.jtacCall(u,{x:tg.x,y:tg.y,transport:tg.transport??undefined,unit:tg.unit??undefined},{accept:'judge'});
 if(m)m.autoKey=key;
 if(m&&m.state==='refused')(A.refused||(A.refused={}))[key]=sim.time+60;
}
/* The lights an aircraft's crew sees now (a rescue's crew finding men in the water by their strobes): [{light, d}]. */
P.irLightsSeenFromAir=function(h     ,team     ){
 const J=this.jtac;if(!J||!rotorLive(h)||!crewIn(h))return[];
 const eye=crewEye(this,h),out=[];
 for(const L of J.lights){if(!L.on||team!=null&&L.team!==team)continue;const d=shows(this,L,eye,true);if(d>=0)out.push({light:L,d:Math.round(d)});}
 return out;
};

/* ---- the engine's system ------------------------------------------------------------------------------------------- */

if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'jtac.work',
 reads:['units','rotors','transports','objects','trees','power','radio'],writes:['jtac','rotors.calls','rotors.lz','units.jtacWalk','radio'],
 every:.1,after:['rotors.fly','manpads.act'],
 when:(sim     )=>JT.on===true&&sim.scenario==='pristan'&&!!sim.jtac&&(sim.jtac.busy>0||sim.jtac.auto>0),
 run(sim     ,dt     ){
  const J=sim.jtac;
  for(const z of J.lzs)lzStep(sim,z,dt);
  for(const m of J.missions)missionStep(sim,m,dt);
  if(J.auto>0)for(const u of sim.units)if(u.jtacCtl&&u.jtacCtl.auto&&u.team!=null)autoCall(sim,u);
 }
});

/* ---- what happened ------------------------------------------------------------------------------------------------- */

P.jtacTally=function(){
 const J=this.jtac;if(!J)return null;
 const r1=(x     )=>x==null?null:Math.round(x*10)/10;
 return{
  lights:{placed:J.lights.length,on:J.lit,taken:J.lights.filter((l     )=>l.taken!=null).length,seenByThem:J.seen.length,first:J.seen.length?{t:r1(J.seen[0].t),d:J.seen[0].d,kind:J.seen[0].kind}:null,
   longest:J.seen.reduce((a     ,s     )=>Math.max(a,s.d),0)},
  lzs:J.lzs.map((z     )=>({key:z.key,state:z.state,why:z.why,hot:z.hot,points:z.points.length,
   times:Object.fromEntries(Object.entries     (z.times).map(([k,v])=>[k,r1(v-z.times.assigned)])),
   aircraft:z.ac.map((a     )=>({id:a.id,seen:a.seen,down:a.down,called:a.called}))})),
  missions:J.missions.map((m     )=>({id:m.id,state:m.state,why:m.why,type:m.type,danger:m.danger,rounds:m.rounds,effect:m.effect,
   times:Object.fromEntries(Object.entries     (m.times).map(([k,v])=>[k,r1(v-m.times.request)])),steps:m.steps.map((s     )=>({step:s.step,t:r1(s.t-m.times.request)}))}))
 };
};
})();
