/* GENERATED from src/locomotion.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Weight 6.1 — Move (W1), stage M1: the body under him (design: 61-move.md §2 and §5; PLAN-61 §2.1, §2.7, §4 W1).

   Until 6.1 a man had no velocity. Each step he was put where the speed the movement chain allowed would take him,
   so he went from standing to a run, and from a run to a stop, between one step and the next; he went from standing
   to flat on his face in one step too, and his hit box, his turn rate and how he was seen all went with him. Now he
   has a body:

   - a velocity, which his legs change at what legs can do: a push-off that falls with speed (the force-velocity line
     of sprint running), set by his fitness, his legs and what he carries; braking harder than pushing off; his line
     bent only as far as his legs and the ground let him; all of it no more than the grip of the ground under him;
   - a body height `_ph` (prone 0.12, crouch 0.55, stand 1). `posture` reads the class he is in, so a man going down
     is a crouching target for part of the drop. He goes down at the rate men drop and gets up at the power his legs
     have to lift him and his kit;
   - a gait regime (forward, side-stepping, backwards) decided once, with hysteresis, for the pace and the drawing
     alike; a stride phase and frequency; the lean his acceleration gives him; and the mechanical power he is making.

   What he can keep up on this ground (the whole movementFactor chain, unchanged) is still the arbiter of his cruise
   speed. What is new is how he gets to it and how he loses it.

   THE PLACEMENT RULE (step-frame.js): a posture written while the battle is being stepped is a wish, which his body
   carries out; written between steps it is somebody placing him (a test, a scene, a drill laid out, a campaign
   visit) and holds at once. A man knocked down, hit, out of it, dead, a zombie, mounted or a drill target is
   whatever was written at once. Poses of a scene that are not postures (`sit`) are stored and read back as given.

   Everything that changes a battle is behind S.locomotionModel.on. Switched off, moveMan, gaitFactor and
   playerStance are the 6.0 ones and the posture accessor stores and gives back what is written: the 6.0 battle to
   the bit. Zombies keep the 6.0 mover (their body is a design of its own). Figures marked EST are estimates; the
   sourced ones are cited in 61-move.md §2.3 and §2.4. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const FRAME=S.stepFrame;
const baseMoveMan=P.moveMan,baseGait=P.gaitFactor,baseStance=P.playerStance;

const LOCO     ={
 on:true,
 body:80,                                   // kg, the man without his kit (EST)
 /* The fighting load by what he carries (EST). The US Army's Afghanistan survey put the average fighting load near
    29 kg (Dean 2004, CALL; memory). P5's effort reads it through locoMass. */
 load:{RIFLE:24,SCOUT:20,MEDIC:26,MARKSMAN:25,SNIPER:25,ENGINEER:30,AT:31,MG:34,ANTIMAT:36,PISTOL:12},
 loadDefault:24,
 /* (Carriers 7.179) The table is a soldier in his armour: Dean's men wore the Interceptor vest with its SAPI plates and a
    helmet, about 8.9 kg of it (EST). A man issued from the table carries his own armour in its place (body-armour.ts
    S.armourKg): a carrier without its plates is lighter by them, side plates and a heavier plate heavier. */
 armourRef:8.9,
 loadCivilian:3,                            // kg: a townsman's clothes and what is in his pockets, whatever the battle calls his weapon (EST)
 carry:40,                                  // kg more for a man carrying or dragging a man (EST)
 /* Push-off at a standstill, N per kg of body: 6.2 + 2.4·fitness (EST; elite sprinters about 8.4, own arithmetic
    from the group means of Samozino et al. 2016). It falls linearly to nothing at v0 (their force-velocity line). */
 f0:[6.2,2.4],
 v0:[7,2.5],                                // m/s unloaded theoretical top speed (EST; elite about 10.5)
 /* Load is mass to push and it spoils the lean the push comes from: push-off × (body/mass)^2 (EST). The 6 m bound
    then slows 0.7-0.9 % per kg; Hunt et al. 2016 measured 0.8-1.1 % per kg on 6 m bounds. */
 loadExp:2,
 brakeK:1.35,                               // braking over push-off (EST; decelerations are commoner and harder: Harper et al. 2019)
 latG:.65,                                  // g his legs turn him with on good ground (EST; the inside leg limits: Chang & Kram 2007)
 /* (From life 7.336) a man on the ground in his way: how far ahead he looks for one (m), the room he keeps between the man and
    his own middle (m: half his hips, a foot, and the reach of a stride as he turns round the man's end; at 0.2 a
    running man's ankle still met the fallen man's knee), and how often he looks (steps) */
 fallen:{on:true,look:2.2,room:.35,every:6,
  probe:.35},  // m: (From life 7.336) how often along the way round he looks for a wall (open): about a foot's length
 /* (Own pace 7.337) The pace a man goes at is his own. Every man at a walk cruised at the same 1.7 m/s to the hundredth
    for as long as nothing slowed him (his body and fitness reached only his top speed), so a file walked as one machine.
    People walk at about the same Froude number v²/(gL), so a man's own pace goes as the root of his leg (L, his hip
    height over the standard man's); beyond his legs, a habit of his own, kept with who he is (his talent's key), a
    log-normal spread of `habit` (EST: comfortable walking speed in young men 1.39 ± 0.15 m/s, Bohannon 1997, a CV near
    11 %; soldiers are a likelier lot and walk in step more, so about half of it). And no man holds a speed steady: it
    wanders round his own, pulled back to it (an Ornstein-Uhlenbeck drift on its logarithm), a spread of `sway` and a
    time of `swayT` seconds (EST: stride-to-stride speed varies 2-4 % in healthy walking, with fluctuations that last
    several strides, Hausdorff 2007, Dingwell & Cusumano 2010). The drift is drawn from his id and the step, so the same
    battle walks the same way. */
 own:{on:true,habit:.05,sway:.03,swayT:5},
 easy:{drive:1.8,brake:2.4},                // m/s² an unhurried man (Jian et al. 1993: 90 % of walking speed in the first step; Hase & Stein 1998: stops in under two)
 corner:.6,                                 // m: the most he cuts a corner (EST)
 cornerLook:2.5,                            // m of route a turn is read over, so a lattice route's 45° kinks are not corners (EST)
 lookPts:12,                                // route points read ahead at most (a bound on the work; at a metre apart, further than he needs to stop)
 creep:.35,                                 // m/s: the slowest he closes on a point he is short of (a shoulder from the next man undid a slower one)
 arrive:.18,                                // m: at the point (as the 6.0 mover)
 nudge:.4,                                  // m: moved this little by something else while he has a route, he keeps his way
 shuffle:1,                                 // m: the last of his route he steps without turning his body to it, unhurried (EST: a step or two)
 /* Posture as a body height: stand 1, crouch 0.55, prone 0.12, read as the class it is in. Down at 0.83 a second
    above crouch height and 1.02 below (stand to prone 0.96 s), 1.35 times quicker diving out of fire; up at
    1 / (0.4 + M·g·0.95 / P) per unit, P = (8 + 5·fitness)·body W, and below the kneel `push` seconds more a unit
    (prone to stand 1.5 s for a fit light man, 1.9 s for an unfit gunner). Anchors: the 3-5 s rush of FM 3-21.8 and
    about 2 s from prone to an athletic stance (Int J Exerc Sci 2022); and (Rush 7.132) footage counted frame by frame
    (cinder-vids): a rush onto a knee behind a barrel takes 0.54 s and 1.0 s from the first braking step to the knee
    on the ground (H3, 24 fps, frames 65-78 and 1364-1388), the knee to the chest low 0.42 s (1388-1398); a gunner
    getting up from his gun, hands planted to one knee under him 1.0-1.2 s (T5c, 25 fps, 250-276), and a man up off
    one knee in 0.56 s (F1, 266-280). The knee-to-ground rate is the quicker drop's (0.45 / 0.54 s); getting up
    from the ground is not a leg drive until a knee is under him but arms pushing and a knee drawn up, a time more
    than a power, which `push` is (0.43 of a unit at 0.83 s, 0.36 s: prone to the knee 1.0 s for a rifleman).
    (From life 7.336) Those are the quickest a man does each, and every man did each that fast whatever was going on.
    `ease` is what a man takes with nothing pressing him: the recorded man's own times (from-life-data.ts: onto a knee
    2.03 s, from the knee down flat 2.07 s, up off the knee 1.30 s, from lying to the knee 2.63 s). Between the two he
    gives a change of posture a share of the time he feels he has (frame-of-mind.ts, u.mind.T; a quarter, EST: at the
    8 s the frame of mind calls unhurried that is the recorded 2 s, and anything it calls quick or worse is the
    quickest); a man running or sprinting is hurrying already, and so is one getting away from a grenade or out from
    under a drone, which the frame of mind does not read. Never quicker than the quickest: stepPosture, takes(). */
 post:{h:{stand:1,crouch:.55,prone:.12},stand:.78,crouch:.34,down:[.83,1.02],dive:1.35,diveAt:.6,upBase:.4,upP:[8,5],push:.83,com:.95,pose:.45,
  ease:{on:true,share:.25,down:[2.03,2.07],up:[1.3,2.63]}},
 /* Going one way while facing another (senses.js `gait`): enter side-stepping above 0.8 rad off the trunk and leave
    below 0.6; enter walking backwards above 2.0 and leave below 1.8 (EST). Side-stepping and backing cap push-off and
    braking as they cap the pace (senses.js, 0.78 and 0.55). */
 gait:{side:[.8,.6],back:[2,1.8],travel:.25},
 /* Steps a second (EST, not yet scaled by stature): walking f = 1.0 + 0.55·v (1.8-1.95 Hz at 1.5-1.7 m/s, inside the
    1.8-2.0 Hz of Pachi & Ji 2005, memory); running f = 2.55 + 0.08·v, since runners go faster mostly by lengthening
    the stride (Cavanagh & Kram 1989, memory). He runs above 2.2 m/s and walks again below 1.95. */
 stride:{walk:[1,.55],run:[2.55,.08],runAt:2.2,walkAt:1.95,still:.15},
 lean:.15,                                  // s: the filter on the acceleration the lean is drawn from (EST)
 tick:5                                     // Hz his caps and his cruise speed are read at when no body clock says (PLAN-61 §2.7)
};
S.locomotionModel=LOCO;

/* The ground (PLAN-61 §2.6): grip mu (the most total acceleration it lets him make, mu·g) and the energy coefficient
   eta (P5's effort). eta: Soule & Goldman 1972 / Pandolf 1977 (memory): blacktop 1.0, heavy brush 1.5, swampy bog 1.8,
   loose sand 2.1; surf and wading EST. Every mu is EST (61-move §2.3); ordinary walking needs about 0.2 (Redfern et al.
   2001, memory), so every surface can be walked on, but sprint starts and cuts are capped on mud and in the surf.
   6.2's land classes add rows here. */
const SURF     ={dry:{mu:.8,eta:1},rubble:{mu:.55,eta:1.5},mud:{mu:.4,eta:1.8},sand:{mu:.5,eta:2.1},surf:{mu:.35,eta:2.5},wading:{mu:.45,eta:2.5}};
S.surfaceModel=SURF;
P.surfaceAt=function(x     ,y     ){
 let s='dry',mu=SURF.dry.mu;
 const W=S.waterModel;
 if(this._chanIndex&&this.waterDepth&&this.waterDepth(x,y)>=(W?W.wadeFrom:.25)){s='wading';mu=SURF.wading.mu;}
 const g=this.shoreAt?this.shoreAt(x,y):null;
 if((g==='surf'||g==='deep')&&SURF.surf.mu<mu){s='surf';mu=SURF.surf.mu;}else if(g==='sand'&&SURF.sand.mu<mu){s='sand';mu=SURF.sand.mu;}
 const Z=this.zones;
 if(Z)for(let i=0;i<Z.length;i++){const z=Z[i];if(z.type!=='mud'&&z.type!=='rubble')continue;
  const dx=x-z.x,dy=y-z.y;if(dx*dx+dy*dy>=z.r*z.r)continue;const m=SURF[z.type].mu;if(m<mu){s=z.type;mu=m;}}
 /* a bed of loose gravel laid on the ground (sim.grounds, a circuit's trap): his foot sinks and slides in it as in loose
    sand (EST: rounded gravel a quarter of a metre deep, Pandolf's loose-sand terrain factor) */
 if(this.groundLaidAt&&SURF.sand.mu<mu){const g=this.groundLaidAt(x,y);if(g&&g.bed>0){s='sand';mu=SURF.sand.mu;}}
 return s;
};

const H     =LOCO.post.h,TAU=Math.PI*2;
function cls(h     ){return h>=LOCO.post.stand?'stand':h>=LOCO.post.crouch?'crouch':'prone';}
function wrap(a     ){a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI;}
function idn(u     ){if(typeof u.id==='number')return u.id|0;let n=7;const s=String(u.id);for(let i=0;i<s.length;i++)n=n*31+s.charCodeAt(i)|0;return n<0?-n:n;}
/* A man whose posture is at once whatever is written, in a step or not. */
function atOnce(u     ,time     ){
 return !u.alive||u.dead||u.incapacitated||u.zombie||u.vehicle||u.mounted!=null&&u.mounted!==false||u.drillTarget||u.thrown||
  u.downUntil!=null&&time!=null&&time<u.downUntil;
}

/* ---- posture is a body height -------------------------------------------------------------------------------- */
/* `_pr` is what a read gives; `_pw` the posture he wants; `_ph` the height his body is at (undefined until his body is
   on: the first time he is stepped, or the first time he wants a posture in a step). With the switch off, a write is a
   plain field: _pr is what was written. */
const POSTURE={
 get(         )     {return this._pr;},
 set(           v     ){
  this._pw=v;
  const h=H[v];
  if(!LOCO.on){this._pr=v;return;}                    // switched off: a plain field
  /* A scene's pose (sitting, a prisoner held): as written, at once, with his body at about a kneeling man's height,
     so that getting up from it takes the time getting up takes. */
  if(h===undefined){this._pr=v;if(typeof v==='string')this._ph=LOCO.post.pose;return;}
  /* (Flesh and bone) off his feet, his body is where it is (flesh-men.ts): what is written is what he wants, whoever
     writes it and whenever. A casualty, or a man held and bitten whose reflex was to drop, was flat the step it was
     written, a whole fall before his body lay. */
  if(this._solid===2&&this._ph!==undefined){this._pr=cls(this._ph);return;}
  /* ...and a man put out or killed while his body is held on its feet is let go at the end of this step: until then
     he is as high as he stands (a round later in the step met a lying man who had not begun to fall) */
  if(this._solid===1&&this._ph!==undefined&&(this.dead||this.alive===false)){this._pr=cls(this._ph);return;}
  const sim=FRAME.depth>0?FRAME.sim:null;
  if(!sim||this._pr===undefined||atOnce(this,sim.time)){
   /* Placed: so at once, and stamped (step-frame.js markPlaced). Between steps the battle is not to hand, so the
      stamp waits for his next step (-1: placed before it; moveMan writes the tick). */
   if(this._pr!==v||this._ph!==h)this._placedAt=sim?sim.tick:-1;   // the same posture written again places nobody
   this._ph=h;this._pr=v;
   return;
  }
  /* A wish. His body is where his posture says, if it was not on yet; it gets there at its own rate (moveMan). */
  if(this._ph===undefined){const c=H[this._pr];this._ph=c===undefined?LOCO.post.pose:c;}
  if(H[this._pr]===undefined)this._pr=cls(this._ph);   // out of a scene's pose: he is at his body's height, getting up or down
 },
 enumerable:true,configurable:true};
if(S.soldierShape){S.soldierShape.accessors.posture=POSTURE;S.soldierShape.fields.push('_pr');}
function hasBody(u     ){const d=Object.getOwnPropertyDescriptor(u,'posture');return !!(d&&d.get===POSTURE.get);}
/* A man put into a posture now, whatever the clock says: a scene, a drill's start, a test. */
P.postureNow=function(u     ,v     ){
 if(!u)return;
 if(LOCO.on&&H[v]!==undefined&&hasBody(u)){u._pw=v;u._ph=H[v];u._pr=v;if(this.markPlaced)this.markPlaced(u);}
 else u.posture=v;
};
/* The posture he is going to: his wish while his body gets there, the posture he is in otherwise (and always, with
   the switch off). For code that means "keep his posture": written back, the class his body is passing through would
   cancel a drop or a rise on its way (audit-posture.cjs). */
P.postureWant=function(u     ){return LOCO.on&&u._ph!==undefined&&H[u._pw]!==undefined?u._pw:u.posture;};
/* A man who wants a posture, in a step or not: his body takes him there (the possessed man's controls). */
P.wantPosture=function(u     ,v     ){
 if(!u)return;
 if(!LOCO.on||H[v]===undefined||!hasBody(u)||u._pr===undefined||atOnce(u,this.time)){u.posture=v;return;}
 if(u._ph===undefined){const c=H[u._pr];u._ph=c===undefined?LOCO.post.pose:c;}
 u._pw=v;
 if(H[u._pr]===undefined)u._pr=cls(u._ph);
};
/* The possessed man's stance keys: a wish, so the player's own body goes down and gets up at its own rate. */
P.playerStance=function(u     ,posture     ){
 if(!LOCO.on)return baseStance.call(this,u,posture);
 if(!u||!u.possessed||!['stand','crouch','prone'].includes(posture))return;
 this.wantPosture(u,posture);u.stanceOrder=posture;
};

/* ---- what he carries, and what his legs can do ---------------------------------------------------------------- */
/* Bodies (physique.js, S.bodySizeModel): his own mass under the kit, not the standard man's 80 kg, so a load is a share
   of HIS body; the man he carries or drags weighs what that man weighs (the 40 kg was the standard casualty's share,
   EST, and is that share of him); and his legs push and lift as strong as they are for the mass they move. With the
   switch off, 80 kg, the 40 kg and factors of 1: the battle as it was. */
const BODY=()=>S.bodySizeModel;
function bodyW(sim     ,u     ){const B=BODY();return B&&B.on&&sim?sim.bodyOf(u).mass:LOCO.body;}
function carried(sim     ,u     ){
 const B=BODY();if(!B||!B.on||!sim)return 1;
 let id=u.dragging;
 if(id==null&&u.carryingFor!=null){const lead=sim.unitById?sim.unitById(u.carryingFor):sim.units[u.carryingFor];id=lead?lead.dragging:null;}
 const v=id!=null?(sim.unitById?sim.unitById(id):sim.units[id]):null;
 return v?sim.bodyOf(v).mass/B.std.mass:1;
}
function loadOf(u     ,sim     ){
 /* (The load 7.209) a man of an army's kit carries what his outfit weighs (outfit.ts S.outfitKg: his gun and every round,
    his magazines, grenades, armour, belt, pouches, clothes and boots, his pack and what is in it), and what he drags or
    holds as before: the role table's and his army's estimates were what that came to */
 if(S.outfitCarries&&S.outfitCarries(u))return S.outfitKg(u,sim)+(u.dragging!=null||u.carryingFor!=null?LOCO.carry*carried(sim,u):0)+(u.carryKg>0?u.carryKg:0);
 const tab=u.duelLoad==null&&!u.civilian&&!Number.isFinite(u.issuedLoadKg);
 const l=u.duelLoad!=null?u.duelLoad:u.civilian?LOCO.loadCivilian:Number.isFinite(u.issuedLoadKg)?u.issuedLoadKg:LOCO.load[u.weapon];
 /* (Carriers 7.179) a man of the table, armed by his army (P.issueKit), carries his own armour in place of the table's */
 const CM=S.carrierModel,ak=tab&&u.kitIssued&&!u.mech&&CM&&CM.on&&S.armourKg?S.armourKg(u,sim)-LOCO.armourRef:0;
 /* and his harness (harness.js, Steel 6.6: u.harnessKg; nought for every man without one) */
 return(l===undefined?LOCO.loadDefault:l)+ak+(u.harnessKg&&S.harnessModel&&S.harnessModel.on?u.harnessKg:0)+(u.dragging!=null||u.carryingFor!=null?LOCO.carry*carried(sim,u):0)+
  /* (Heave) a thing in his hands (handle.ts): what it weighs */
  (u.carryKg>0?u.carryKg:0);
}
P.locoLoad=function(u     ){return loadOf(u,this);};
P.locoMass=function(u     ){return bodyW(this,u)+loadOf(u,this);};
/* Due on his body's tick. The body clock (body-clock.js, Physio P1) owns the lanes; until it is merged, the same
   calls with the same meaning stand in for it here, and give way to it when it is there (it loads earlier): due on his
   own phase of the 5 Hz lane (tick + id, so the work is spread evenly over the steps), on the step an event said so
   (bodyNow), or at a moment he is waiting for (_bodyNext). */
let everyHz=0,everyDt=0,everyK=1,stepDt=0;     // stepDt: the step's length as the body last saw it (moveMan)
if(!P.bodyEvery)P.bodyEvery=function(hz     ){
 const dt=this._bodyDt||stepDt||1/30;
 if(hz!==everyHz||dt!==everyDt){everyHz=hz;everyDt=dt;everyK=Math.max(1,Math.round(1/(hz*dt)));}
 return everyK;
};
if(!P.bodyDue)P.bodyDue=function(u     ,hz     ){
 if(u._bodyNow===this.tick||u._bodyNext!=null&&this.tick>=u._bodyNext)return true;
 return(this.tick+idn(u))%this.bodyEvery(hz)===0;
};
if(!P.bodyNow)P.bodyNow=function(u     ){if(u)u._bodyNow=this.tick;};
function tickHz(){const C=S.bodyClockModel;return C&&C.tick||LOCO.tick;}
/* His caps, worked out on his tick, and at once when his legs or his load change (a leg wound takes his sprint start
   on the step it happens, not up to a fifth of a second later). `quick` is his talent for pace, on the same scale as
   it sets his pace (talent.js): his legs push and turn over that much better. */
function capsFor(sim     ,u     ,c     ){
 /* his fitness: the heart's (heart.js), or for one of the town's people his own (outbreak.js, People 5.5) */
 const h=u.civ&&u.civ.fit!=null?null:sim.heartOf?sim.heartOf(u):null;
 const fit=u.civ&&u.civ.fit!=null?clamp(u.civ.fit,0,1):h&&h.fitness!=null?h.fitness:.6;
 const t=sim.talentOf?sim.talentOf(u):null,quick=t&&t.attr?.93+.14*(t.attr.speed!=null?t.attr.speed:.5):1;
 const W=bodyW(sim,u),load=loadOf(u,sim),mass=W+load,r=W/mass;
 const legsW=u.vitals?u.vitals.legs||0:0,legs=clamp(1-legsW*.65,.08,1);
 const tired=1-(u.fatigue||0)*.35;
 /* his body: strength to mass against the standard man's (push-off and the power to get up), and his legs' length for
    his top speed (at the same Froude number speed goes as the root of leg length) and his cadence (physique.js) */
 let rel=1,vk=1,fr=1,built=null;
 const B=BODY();
 if(B&&B.on){const b=sim.bodyOf(u);if(!b.std){rel=b.strength.index/(b.mass/B.std.mass);const L=b.seg.hipH/(B.seg.hipH*B.std.stature);vk=Math.sqrt(L)*Math.sqrt(Math.sqrt(rel));fr=Math.sqrt(1/L);if(b.legs)built=b.legs;}}
 if(built){
  /* (Iron 7.72) A body that was built (a frame of the Foundry: physique.js S.bodyBuilt, machines.js): its legs' own
     line, not a man's worked from his fitness and his talent; what it carries and what its legs have lost to wounds as
     a man's. Its power to get up goes with its legs' peak power for each kilogram (F0·v0/4 on the line) over the
     standard man's: the same law that lifts him. */
  const F0s=LOCO.f0[0]+LOCO.f0[1]*.6,V0s=LOCO.v0[0]+LOCO.v0[1]*.6;
  c.a0=built.f0*Math.pow(r,LOCO.loadExp)*legs*tired;
  c.v0=built.v0*legs*r;
  c.liftW=(LOCO.post.upP[0]+LOCO.post.upP[1]*.6)*W*legs*tired*built.f0*built.v0/(F0s*V0s);
 }else{
  c.a0=(LOCO.f0[0]+LOCO.f0[1]*fit)*Math.pow(r,LOCO.loadExp)*quick*legs*tired*rel;
  c.v0=(LOCO.v0[0]+LOCO.v0[1]*fit)*quick*legs*r*vk;
  c.liftW=(LOCO.post.upP[0]+LOCO.post.upP[1]*fit)*W*legs*tired*rel;
 }
 c.brake=c.a0*LOCO.brakeK;
 c.lat=LOCO.latG*9.81*legs*Math.sqrt(r);
 c.surface=sim.surfaceAt(u.x,u.y);c.mu=SURF[c.surface].mu;
 c.mass=mass;c.load=load;c.legsW=legsW;c.fr=fr;
 /* (Own pace 7.337) his own pace: the root of his leg (fr is its inverse) and his habit, kept with who he is */
 {const O=LOCO.own;if(O&&O.on){const k=t&&t.key!=null?String(t.key):'#'+u.id;
  if(c.ownKey!==k){c.ownKey=k;c.habit=gauss(strHash(k),0x51ed27)*O.habit;}
  c.own=CinderDMath.exp(c.habit)/fr;}else c.own=1;}
 u._lcapAt=sim.tick;
 return c;
}
P.locoCaps=function(u     ){
 let c=u._lcap;if(!c)c=u._lcap=newCaps(u);
 return capsFor(this,u,c);
};
function newCaps(u     ){
 return{a0:0,v0:0,brake:0,lat:0,mu:.8,surface:'dry',mass:LOCO.body,load:0,legsW:0,liftW:1,fr:1,acc:hasBody(u),hard:false,movedAt:-1,
  /* the cruise speed's key: what makes the movement chain answer differently */
  mf:1,mfG:false,kAt:-1,kPace:null,kPost:null,kGait:-1,kCx:0,kCy:0,kP:null,kW:-1,kF:-1,kInj:null,
  /* (Own pace 7.337) his own pace over the standard man's, his habit (a log), whose it is, and his drift now (a log) */
  own:1,habit:0,ownKey:null,sway:0};
}
/* (Own pace 7.337) A string's hash (FNV-1a), and a near-normal draw from two numbers: four uniform hashes summed, less
   their mean, over their spread (√(4/12)), within ±3.5. Hashes, not the battle's dice, so a man's drift takes nothing
   from anything else's draws. */
function strHash(s        ){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h|0;}
function u01(a        ,b        ,j        ){let h=Math.imul(a^0x9e3779b9,2246822507)^Math.imul(b,3266489917)^Math.imul(j+1,668265263);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return (h>>>0)/4294967296;}
function gauss(a        ,b        ){return (u01(a,b,0)+u01(a,b,1)+u01(a,b,2)+u01(a,b,3)-2)*1.7320508075688772;}
/* his drift this step: pulled back towards nought over swayT, kicked by a draw, its spread staying `sway` */
let swDt=-1,swA=0,swK=0;
function swayOf(sim     ,u     ,c     ,dt        ){
 const O=LOCO.own;
 if(dt!==swDt){swDt=dt;swA=CinderDMath.exp(-dt/O.swayT);swK=O.sway*Math.sqrt(1-swA*swA);}
 c.sway=c.sway*swA+swK*gauss(u.id|0,sim.tick|0);
 return CinderDMath.exp(c.sway);
}

/* ---- the body's height ------------------------------------------------------------------------------------------ */
/* (From life 7.336) How many times the quickest he takes over one leg of a change of posture: 1 when something presses
   him, up to easy / quick when nothing does (LOCO.post.ease). quick and easy are that leg's two times, in seconds. */
function takes(sim     ,u     ,quick     ,easy     ){
 const E=LOCO.post.ease,m=u.mind;
 if(!E||E.on===false||!m||!(easy>quick)||!S.mindModel||S.mindModel.on!==true)return 1;   // no frame of mind read: as it was
 if(hurried(u)||u._gr&&sim.time<u._gr.until||u.airUntil>sim.time)return 1;   // running, under fire, a grenade, a drone: now
 const t=m.T*E.share;
 return t>=easy?easy/quick:t>quick?t/quick:1;
}
/* ...and how hurried that is, for the drawing (u._pq, from-life.ts): 1 at the quickest, 0 at a man's own time over it. */
const hurryOf=(k     ,quick     ,easy     )=>easy>quick?Math.max(0,Math.min(1,(easy-quick*k)/(easy-quick))):1;
/* ...and the same rule for anything else he does that has a quickest time and a time of his own: how long he takes over
   it, in seconds (the drawing's reach of his hands: gl-world.ts handsTime). Reads only. */
S.paceOver=function(sim     ,u     ,quick     ,easy     ){return quick*takes(sim,u,quick,easy);};
function stepPosture(sim     ,u     ,dt     ,c     ){
 if(!c.acc){const h=H[u.posture];if(h!==undefined)u._ph=h;return;}   // a man made some other way: as written, at once
 /* (Flesh and bone) off his feet, his height is his body's (flesh-men.ts writes it each step): he is as low as he has
    fallen, and no lower */
 if(u._solid===2){if(u._ph!==undefined)u._pr=cls(u._ph);return;}
 const w=u._pw,want=H[w];
 if(want===undefined)return;                 // a scene's pose
 const h=u._ph;
 if(h===want){if(u._pr!==w)u._pr=w;return;}
 if(atOnce(u,sim.time)){u._ph=want;u._pr=w;return;}
 let nh;
 if(want<h){
  /* Down: onto a knee, then onto his elbows; quicker diving out of fire. He keeps braking, so his way carries him
     forward as he drops. */
  const leg=h>H.crouch?0:1,q=LOCO.post.down[leg],E=LOCO.post.ease,qt=(leg?H.crouch-H.prone:H.stand-H.crouch)/q;
  const dive=(u.suppression||0)>LOCO.post.diveAt,k=E?takes(sim,u,qt,E.down[leg]):1,r=q*(dive?LOCO.post.dive:1)/k;
  u._pq=dive||!E?1:hurryOf(k,qt,E.down[leg]);
  nh=h-r*dt;if(nh<want)nh=want;
 }else{
  /* Up: lifting himself and what he carries, at the power his legs have. */
  /* Harness 6.8 (harness-body.js, S.harnessRiseModel): a man in harness rises by the way he knows (1 with it off) */
  const body=(LOCO.post.upBase+c.mass*9.81*LOCO.post.com/c.liftW)*(u.harness&&sim.harnessRiseK?sim.harnessRiseK(u):1);
  /* (From life 7.336) what his body can do is the quickest; with nothing pressing he takes a man's own time over it */
  const E=LOCO.post.ease,k0=E?takes(sim,u,body*(H.stand-H.crouch),E.up[0]):1,per=body*k0;
  /* (Rush 7.132) below the kneel his arms push him up and a knee comes under him first: that takes its own time */
  if(h<H.crouch){const lq=body+(LOCO.post.push||0),k1=E?takes(sim,u,lq*(H.crouch-H.prone),E.up[1]):1,lo=lq*k1;
   u._pq=E?hurryOf(k1,lq*(H.crouch-H.prone),E.up[1]):1;
   nh=h+dt/lo;if(nh>H.crouch)nh=H.crouch+(dt-(H.crouch-h)*lo)/per;}
  else{u._pq=E?hurryOf(k0,body*(H.stand-H.crouch),E.up[0]):1;nh=h+dt/per;}
  if(nh>want)nh=want;
 }
 u._ph=nh;u._pr=nh===want?w:cls(nh);
}

/* ---- the cruise speed: what he can keep up here ---------------------------------------------------------------- */
/* The movement chain (about twenty wrappers, about 10 µs a moving man-step) answers the same while nothing it reads
   has changed, so it is asked again on his tick and whenever what it reads moves: his pace, his posture class, his
   gait, his 2 m square, his next point, a wound, being knocked down or thrown, his injury. Flagged model change
   (PLAN-61 §2.7): what he can keep up may be held for up to a tick (0.2 s) or within a 2 m square; nothing about what
   he sees or decides waits on it. The one part of it that moves with every turn of his trunk, the gait (side-stepping
   and backing, senses.js), is taken out of what is held and asked every step: it is one multiplication in the chain,
   and the pace of a man side-stepping follows his trunk as it comes round, not a fifth of a second behind it. */
const STAT={vChecks:0,vErrSum:0,vErrMax:0,vCalls:0,vSteps:0};
LOCO.stat=STAT;
function gaitNow(sim     ,u     ,p     ){
 /* as senses.js puts it into the chain: walking `off` radians from his trunk to his next point, for a man with a trunk;
    going forwards it is 1 whatever the angle (this file's gaitFactor), so the angle is worked out only off the forward gait */
 if(u.facing===undefined||u.facing===null)return 1;
 if(!u._gait&&sim.gaitFactor===GAIT)return 1;
 return sim.gaitFactor(u,Math.abs(wrap(CinderDMath.atan2(p.y-u.y,p.x-u.x)-u.facing)));
}
function cruiseFactor(sim     ,u     ,c     ,p     ,tickNow     ){
 const cx=Math.floor(u.x*.5),cy=Math.floor(u.y*.5),nw=u.wounds?u.wounds.length:0,pace=u.pace,post=u._pr,g=u._gait|0;
 const fl=(u.thrown?1:0)|(u.downUntil>sim.time?2:0)|(u.stunUntil>sim.time?4:0)|(u.dragging!=null?8:0)|(u.carryingFor!=null?16:0)|(u.inAir?32:0);
 STAT.vSteps++;
 const gn=gaitNow(sim,u,p);
 if(tickNow||c.kAt<0||cx!==c.kCx||cy!==c.kCy||p!==c.kP||pace!==c.kPace||post!==c.kPost||g!==c.kGait||nw!==c.kW||fl!==c.kF||u.injury!==c.kInj){
  const f=sim.movementFactor?sim.movementFactor(u):1;STAT.vCalls++;
  c.mf=gn>1e-9?f/gn:f;c.mfG=gn>1e-9;
  c.kAt=sim.tick;c.kCx=cx;c.kCy=cy;c.kP=p;c.kPace=pace;c.kPost=post;c.kGait=g;c.kW=nw;c.kF=fl;c.kInj=u.injury;
  return f;
 }
 const held=c.mfG?c.mf*gn:c.mf;
 if(LOCO.checkV){
  /* For the report only (test-move-61): the held answer against a fresh one. Asking costs a little and may move a
     scene's pose (shores.js puts a man climbing a wall on his knees), so it is never on in a battle. */
  const f=sim.movementFactor?sim.movementFactor(u):1;STAT.vChecks++;
  const e=f>1e-9?Math.abs(held-f)/f:Math.abs(held-f);STAT.vErrSum+=e;if(e>STAT.vErrMax)STAT.vErrMax=e;
 }
 return held;
}

/* ---- the braking envelope ------------------------------------------------------------------------------------- */
/* The fastest he can be going now and still make each turn ahead of him and stop at the end of his route, read as far
   ahead as he would need to stop. A turn by θ is taken on an arc that starts a cut c (0.6 m) short of the corner, at
   v_c = √(a_lat·c / tan(θ/2)) (the arc's radius is c / tan(θ/2)), so he must be down to v_c that far short of it;
   from v he needs (v² − v_c²) / 2a_b to get there. A route on the metre lattice walks a bearing that is not one of its
   eight in 45° steps: the turn is read over 2.5 m of route either side of the point, so those kinks are not corners
   (M2's pulled routes take them out), while a real corner reads as the corner it is. The end of the route is a stop,
   unless it is only where the player is steering him (the possessed man's legs are sent a step and a half ahead of
   him each time he steers, possess.js). */
/* The turn is read from the cosine of the angle between the way in and the way out (tan(θ/2) = √((1 − cos θ)/(1 + cos θ)),
   so no angle is ever worked out: square roots only, cheap enough for every man on the move every step. */
const COS_TURN=CinderDMath.cos(.05),COS_BACK=CinderDMath.cos(3.1);
/* The stretch of route read this step, gathered as the reading below reaches it (not every point of a long route every
   step): where he is (0) and the points after him (i is path[i-1]), with the length of each leg up to a point (EL[i],
   from i-1 to i). */
const EN=64,EX=new Float64Array(EN),EY=new Float64Array(EN),EL=new Float64Array(EN);
let GM=0,GN=0,GP     =null;
function gather(){
 if(GM>GN||GM>=EN)return false;
 const a     =GP[GM-1],ex=a.x-EX[GM-1],ey=a.y-EY[GM-1];
 EX[GM]=a.x;EY[GM]=a.y;EL[GM]=Math.sqrt(ex*ex+ey*ey);GM++;
 return true;
}
function envelope(u     ,path     ,d     ,V     ,aB     ,lat     ,sp     ,steer     ){
 const n=path.length,K=n<LOCO.lookPts?n:LOCO.lookPts,need=sp*sp/(2*aB)+LOCO.corner+1,look=LOCO.cornerLook,cut=LOCO.corner;
 GP=path;GN=n;GM=1;EX[0]=u.x;EY[0]=u.y;EL[0]=0;
 let lim=V,along=d;
 for(let k=0;k<K;k++){
  const qi=k+1;
  while(GM<=qi+1&&gather()){}
  const qx=EX[qi],qy=EY[qi];
  if(k===n-1){if(!steer){const v2=Math.sqrt(2*aB*along);if(v2<lim)lim=v2;}break;}
  /* the way in, read back towards him; the way out, read on along the route */
  let back=0,bi=qi;
  while(bi>0){back+=EL[bi];bi--;if(back>=look)break;}
  let fwd=0,fi=qi;
  for(;;){if(fi+1>=GM&&!gather())break;fi++;fwd+=EL[fi];if(fwd>=look)break;}
  const ix=qx-EX[bi],iy=qy-EY[bi],ox=EX[fi]-qx,oy=EY[fi]-qy,li=ix*ix+iy*iy,lo=ox*ox+oy*oy;
  if(back>1e-6&&fwd>1e-6&&li>1e-12&&lo>1e-12){
   let cs=(ix*ox+iy*oy)/Math.sqrt(li*lo);
   if(cs<COS_TURN){
    if(cs<COS_BACK)cs=COS_BACK;
    const vc2=lat*cut/Math.sqrt((1-cs)/(1+cs)),s=along>cut?along-cut:0;
    const v2=Math.sqrt(vc2+2*aB*s);if(v2<lim)lim=v2;
   }
  }
  if(along>need)break;
  along+=EL[qi+1];
 }
 GP=null;
 return lim;
}

/* ---- the step ---------------------------------------------------------------------------------------------------- */
function d1(a     ,b     ){const x=a.x-b.x,y=a.y-b.y;return Math.sqrt(x*x+y*y);}
function hurried(u     ){const p=u.slotPace||u.pace;return p==='run'||p==='sprint'||p==='entry'||(u.suppression||0)>.5;}
let leanDt=0,leanK=0;
/* (From life 7.336) A man on the ground in his way: he goes round him. He walked straight through a man lying before him (the
   winner of a fight ran on through the man he had just put down, his feet in that man's chest). Where a man lies is the
   battle's (men-balance.ts groundBody: a line on the ground and a half-breadth), and the room he keeps from it is
   LOCO.fallen.room more. His legs turn him no faster than they can. */
const RF     ={x:0,y:0},GBO     ={},NEARF       =[];
function roundFallen(sim     ,u     ,dx     ,dy     ,d     ,tick     ,path     ){
 const FA=LOCO.fallen;
 if(!sim.groundBody||!sim.menNear)return false;
 if(u._gbT==null||tick<u._gbT||tick-u._gbT>=FA.every){
  const was=u._gbId;u._gbT=tick;u._gbId=-1;
  const look=Math.min(d,FA.look),ids=sim.menNear(u.x+dx*look*.5,u.y+dy*look*.5,look*.5+1.4,NEARF);let best=1e9;
  for(let i=0;i<ids.length;i++){
   const w=sim.unitById?sim.unitById(ids[i]):sim.units[ids[i]];
   /* not the man he drags or carries, who lies at his heels (a man pulling a casualty out was steered round him) */
   if(!w||w===u||w.draggedBy===u.id||w.carriedBy===u.id)continue;const g=sim.groundBody(w,GBO);if(!g)continue;
   const al=((g.x0+g.x1)*.5-u.x)*dx+((g.y0+g.y1)*.5-u.y)*dy;
   if(al>-1&&al<best){best=al;u._gbId=w.id;}
  }
  /* the way round is weighed again for another man; for the same one it stands (stepping over him, he walked into the
     room round him, was put out of it at the next look, and walked in again, in a doorway, for twenty seconds) */
  if(u._gbId!==was)u._gbWay=0;
 }
 if(!(u._gbId>=0))return false;
 const w=sim.unitById?sim.unitById(u._gbId):null,g=w?sim.groundBody(w,GBO):null;
 if(!g){u._gbId=-1;return false;}
 const R=g.r+FA.room,ax=g.x0-u.x,ay=g.y0-u.y,bx=g.x1-u.x,by=g.y1-u.y;
 const aA=ax*dx+ay*dy,aB=bx*dx+by*dy,sA=dx*ay-dy*ax,sB=dx*by-dy*bx;      // each end along his way, and across it
 if(Math.max(aA,aB)<-R*.5||Math.min(aA,aB)-R>Math.min(d,FA.look))return false;   // behind him, or beyond where he looks or goes
 const ex=bx-ax,ey=by-ay,el=ex*ex+ey*ey,tq=el>0?Math.max(0,Math.min(1,((dx*d-ax)*ex+(dy*d-ay)*ey)/el)):0;
 const qx=ax+ex*tq-dx*d,qy=ay+ey*tq-dy*d;
 /* where he is going lies on the man or right beside him: at the end of his way he is going to the man himself; a point
    along it is passed by going round (the next is his mark from the next step), if he can go straight on to the next:
    a man lying in a doorway took the doorway's point off a route, and the walker made for the next one through the wall */
 if(qx*qx+qy*qy<R*R){if(path&&path.length>1&&open(sim,u.x,u.y,path[1].x,path[1].y))path.shift();return false;}
 /* the man went down at his feet and he stands in that room now: out of it, and on as he gets clear */
 const tn=el>0?Math.max(0,Math.min(1,(-ax*ex-ay*ey)/el)):0,nx=-(ax+ex*tn),ny=-(ay+ey*tn),nd=Math.sqrt(nx*nx+ny*ny);
 if(nd<R){
  if(u._gbWay===2)return false;                  // no way round him: he is stepping over him, not to be put out again
  const k=nd/R,hx=(nd>1e-6?nx/nd:-dy)+dx*k,hy=(nd>1e-6?ny/nd:dx)+dy*k,hl=Math.sqrt(hx*hx+hy*hy)||1;
  RF.x=hx/hl;RF.y=hy/hl;return open(sim,u.x,u.y,u.x+RF.x*FA.probe,u.y+RF.y*FA.probe);
 }
 /* clear of it: the two ways past are the tangents to the room round each of his ends, the wider of the two on a side;
    his own way is between them if the man lies across it, and he takes the tangent that turns him least */
 const D=CinderDMath,LA=aA*aA+sA*sA,LB=aB*aB+sB*sB;
 const pA=D.atan2(sA,aA),pB=D.atan2(sB,aB),wA=D.atan2(R,Math.sqrt(Math.max(1e-9,LA-R*R))),wB=D.atan2(R,Math.sqrt(Math.max(1e-9,LB-R*R)));
 const hi=Math.max(pA+wA,pB+wB),lo=Math.min(pA-wA,pB-wB);
 if(hi<=0||lo>=0)return false;                                            // he does not lie across his way
 /* ...where there is room to go round, all the way: along the tangent to where it passes the man's end, and from there back
    onto his own way past him. In a doorway or a corridor the way round is a wall, and he steps over the man as he did
    before (u._gbWay 2). Turned aside each step without looking, a carrier was put into the wall by a doorway, and out of
    the room round a man he could not go round, and back, over and over: in four houses of ten he never got his hostage
    out. Weighed once a look (FA.every) and kept, so he does not change his mind from one step to the next. */
 if(!u._gbWay){
  const f=Math.min(d,Math.max(aA,aB)+R),qx2=u.x+dx*f,qy2=u.y+dy*f;
  const side=(th        ,L2        )=>{const c=D.cos(th),sn=D.sin(th),lt=Math.sqrt(Math.max(0,L2-R*R)),px=u.x+(dx*c-dy*sn)*lt,py=u.y+(dy*c+dx*sn)*lt;
   return open(sim,u.x,u.y,px,py)&&open(sim,px,py,qx2,qy2);};
  const Lhi=pA+wA>=pB+wB?LA:LB,Llo=pA-wA<=pB-wB?LA:LB,first=hi<-lo?1:-1;
  u._gbWay=side(first>0?hi:lo,first>0?Lhi:Llo)?first:side(first>0?lo:hi,first>0?Llo:Lhi)?-first:2;
 }
 if(u._gbWay===2)return false;
 const th=u._gbWay>0?hi:lo,c=D.cos(th),sn=D.sin(th);
 RF.x=dx*c-dy*sn;RF.y=dy*c+dx*sn;return true;
}
/* whether a man's body's breadth goes from one point to another without a wall (the mover's own wall test, below), looked
   at every LOCO.fallen.probe along it */
function open(sim     ,x0     ,y0     ,x1     ,y1     ){
 if(!sim.blocked)return true;
 const L=Math.hypot(x1-x0,y1-y0),n=Math.ceil(L/LOCO.fallen.probe);
 for(let i=1;i<=n;i++){const k=i/n;if(sim.blocked(x0+(x1-x0)*k,y0+(y1-y0)*k,.23))return false;}
 return true;
}
P.moveMan=function(u     ,dt     ){
 if(!LOCO.on||u.vehicle||u.zombie||!(dt>0))return baseMoveMan.call(this,u,dt);
 stepDt=dt;
 if(u._placedAt===-1)u._placedAt=this.tick-1;          // placed between the last step and this one
 let c=u._lcap;
 if(!c){
  c=u._lcap=newCaps(u);
  if(c.acc&&u._ph===undefined){const h=H[u._pr];u._ph=h===undefined?LOCO.post.pose:h;}
  u._vx=0;u._vy=0;u._lx=u.x;u._ly=u.y;u._ax=0;u._ay=0;u._gait=0;u._stride=0;u._strideHz=0;u._locoPower=0;
  capsFor(this,u,c);
 }
 const tickNow=this.bodyDue(u,tickHz());
 if(tickNow&&u._lcapAt!==this.tick||(u.vitals?u.vitals.legs||0:0)!==c.legsW||loadOf(u,this)!==c.load)capsFor(this,u,c);
 const ph0=u._ph;
 stepPosture(this,u,dt,c);
 if(dt!==leanDt){leanDt=dt;leanK=1-CinderDMath.exp(-dt/LOCO.lean);}
 /* Somebody else moved him since his last step. A nudge (men eased apart, a hull pushing him aside) is a nudge, and
    he keeps his way; carried, seated, thrown, placed, or walked by a mover of its own with no route of ours, that
    mover owns him and he has no way of his own. The step it was noticed is kept (_lcap.movedAt), so that measures of
    how smoothly his own legs move him can leave out the steps somebody else moved him. */
 let vx=u._vx,vy=u._vy;
 if(u.x!==u._lx||u.y!==u._ly){const e=Math.abs(u.x-u._lx)+Math.abs(u.y-u._ly);c.movedAt=this.tick;if(e>LOCO.nudge||!u.path.length){vx=0;vy=0;}}
 const vx0=vx,vy0=vy,ke0=vx*vx+vy*vy;
 let sp=Math.sqrt(ke0);
 const path=u.path,hadPath=path.length>0,hurry=hurried(u);
 /* At rest (no route, no way on, his body where he wants it, nobody moving him): what the whole step below comes to
    for him, and nothing else — his breath coming back, his lean easing off. About a third of the men in a battle are
    at rest on any step. */
 if(!hadPath&&vx===0&&vy===0&&u._ph===ph0){
  c.hard=hurry;this.effortStep(u,dt,false);
  u._gait=0;u._strideHz=0;u._ax-=u._ax*leanK;u._ay-=u._ay*leanK;u._locoPower=0;
  u._vx=0;u._vy=0;u._lx=u.x;u._ly=u.y;
  return;
 }
 const pw=H[u._pw],acc=c.acc&&pw!==undefined;
 /* On his way down to his elbows he has no push-off, and brakes; getting up from the ground he has none until he is
    on a knee. Lowering into a crouch he can keep going (a crouching run). */
 const going=acc&&u._pw==='prone'&&u._ph>pw+1e-9,rising=acc&&pw>u._ph+1e-9&&u._ph<LOCO.post.crouch;
 const gk=u._gait===1?S.senseModel.gait.side:u._gait===2?S.senseModel.gait.back:1;
 /* An unhurried man eases to a stop; a man going at a run stops as a runner does, whatever his pace now says (his
    route cleared, his pace is "walk" at once, but his legs are still running), and goes on stopping like one until he
    has stopped or is going easily again. */
 if(hurry||sp>LOCO.stride.runAt)c.hard=true;else if(sp<LOCO.stride.still)c.hard=false;
 const aB=(c.hard?c.brake:Math.min(c.brake,LOCO.easy.brake))*gk;
 let want=0,dx=0,dy=0,p=null;
 if(hadPath){
  p=path[0];let ex=p.x-u.x,ey=p.y-u.y,d=Math.sqrt(ex*ex+ey*ey);
  if(path.length>1){const lead=Math.max(LOCO.arrive,Math.min(LOCO.corner,sp*.3));if(d<lead){path.shift();p=path[0];ex=p.x-u.x;ey=p.y-u.y;d=Math.sqrt(ex*ex+ey*ey);}}
  else if(d<LOCO.arrive){path.shift();p=null;}
  if(p){
   const V=(u._pr==='prone'?.45:1.7)*(1-u.fatigue*.35)*(u.hp<40?.65:1)*cruiseFactor(this,u,c,p,tickNow)*(LOCO.own.on?c.own*swayOf(this,u,c,dt):1);
   u._V=V;
   if(V>0&&!going&&!rising){
    const lim=envelope(u,path,d,V,aB,c.lat,sp,!!(u.possessed&&u.ctrl&&u.ctrl.moving));
    want=Math.max(lim,Math.min(V,LOCO.creep));dx=ex/(d||1);dy=ey/(d||1);
    /* Close Quarters 2 (cqb-door.js): following a man through a door, no faster than the gap to him allows. */
    if(u._vCap!=null&&want>u._vCap)want=u._vCap;
    /* Fixes 6.7.6 (hands.js, S.actLegsModel): what his act lets his legs do this step: stand (knelt, a pass), go slowly */
    {const h=u.hands;if(h&&h.legV!=null&&want>h.legV)want=h.legV;}
    /* Heavy things (handle.ts): what he is carrying lets his legs go no faster than this (a drum walked on its rim, no
       faster than his hands roll it round) */
    {const C=u.carry;if(C&&C.legV!=null&&want>C.legV)want=C.legV;}
    if(LOCO.fallen.on&&want>0&&u._pr!=='prone'&&!u.possessed&&roundFallen(this,u,dx,dy,d,this.tick,path)){dx=RF.x;dy=RF.y;}
   }
  }
 }
 /* What he wants his velocity to be, and how far towards it his legs and the ground let him get this step. Going, he
    changes his speed (push-off falling with speed, braking) and his heading (as fast as his legs can turn him at that
    speed: lateral acceleration v·ω) separately, all of it within the grip of the ground; a turn of more than a right
    angle cannot be run round, and he brakes into it. Nearly still, he just steps off the way he wants. */
 const aD=(hurry?c.a0:Math.min(c.a0,LOCO.easy.drive))*gk;
 const brakeNow=going?Math.max(aB,c.brake):aB;let grip=c.mu*9.81;
 /* (Small things in the hand) with something of his in the air he steps off, turns and pulls up no harder than his hands can follow it (hand-play.ts): what is up
    keeps the way he had as he threw it. Sprinting he lets it fall. */
 {const o=u.ownHands,q=o&&o.play;if(q&&q.air.length&&u.pace!=='sprint'){const m=S.handPlayModel.steady(q,this.time||0);if(m<grip)grip=m;}}
 if(sp>.3){
  /* his heading as a unit vector; the turn he wants, from the cross and dot products with the way he wants to go */
  const ux=vx/sp,uy=vy/sp;
  let tgt=want,dh=0;
  if(want>0){const dt_=ux*dx+uy*dy;dh=CinderDMath.atan2(ux*dy-uy*dx,dt_);if(dt_<0)tgt=0;}
  let at=(tgt-sp)/dt,an=dh*sp/dt;
  if(an<-c.lat)an=-c.lat;else if(an>c.lat)an=c.lat;
  /* Legs pushing him round a turn are not pushing him on: what is left of his push-off for speeding up is what the
     turn leaves (a man holds his speed through a hard turn and runs on out of it). */
  const top=aD*Math.max(.05,1-sp/c.v0)*(1-Math.abs(an)/c.lat);
  if(at<-brakeNow)at=-brakeNow;else if(at>top)at=top;
  const am=Math.sqrt(at*at+an*an);if(am>grip){at*=grip/am;an*=grip/am;}
  let ns=sp+at*dt;if(ns<0)ns=0;
  const da=an/sp*dt,cs=CinderDMath.cos(da),sn=CinderDMath.sin(da);
  vx=ns*(ux*cs-uy*sn);vy=ns*(ux*sn+uy*cs);
 }else{
  let ax=(dx*want-vx)/dt,ay=(dy*want-vy)/dt;
  const lim=Math.min(Math.max(aD,brakeNow),grip),am=Math.sqrt(ax*ax+ay*ay);if(am>lim){ax*=lim/am;ay*=lim/am;}
  vx+=ax*dt;vy+=ay*dt;
 }
 if(!p&&vx*vx+vy*vy<1e-4){vx=0;vy=0;}
 let hd=0,hvx=NaN,hvy=NaN;                  // his heading, worked out once for his facing and his gait
 if(vx!==0||vy!==0){
  const nx=u.x+vx*dt,ny=u.y+vy*dt;
  /* Facing as the 6.0 mover: the way he is going (his velocity, once he is going), unless he is clearing a building
     with his muzzle where he was told to watch (cqc.js holdFace), or aiming at somebody. The last step or two onto his
     point he takes as he stands, without turning his body to his feet: a man shuffles the half metre onto his spot
     with his eyes and his rifle where they were (in 6.0 he arrived before it mattered; with a body his last metre
     takes long enough for his trunk to come round off his sector, and his attention after it). */
  let face=null;
  if(p){const s2=vx*vx+vy*vy;
   if(u.holdFace!=null)face=u.aimTarget!=null?u.angle:u.holdFace;
   else if(!(path.length===1&&d1(u,p)<LOCO.shuffle&&!hurry)){
    if(s2>LOCO.gait.travel*LOCO.gait.travel){hvx=vx;hvy=vy;hd=CinderDMath.atan2(vy,vx);face=hd;}
    else face=CinderDMath.atan2(p.y-u.y,p.x-u.x);}}
  const t=this.tank,bvx=vx,bvy=vy;let byTank=false;
  if(!this.blocked(nx,ny,.23)||p&&this.blocked(u.x,u.y,.23)&&!this.blocked(p.x,p.y,.23)){u.x=nx;u.y=ny;if(face!==null)u.angle=face;}
  /* Sliding along what is in the way (the jamb fix of the 6.0 mover): the part of his way into it is lost. */
  else if(Math.abs(nx-u.x)>1e-4&&!this.blocked(nx,u.y,.23)){u.x=nx;vy=0;if(face!==null)u.angle=face;}
  else if(Math.abs(ny-u.y)>1e-4&&!this.blocked(u.x,ny,.23)){u.y=ny;vx=0;if(face!==null)u.angle=face;}
  else if(t&&t.hp>0&&Math.abs(u.x-t.x)<t.w/2+.5&&Math.abs(u.y-t.y)<t.d/2+.5){u.y+=Math.sign(u.y-t.y||1)*dt*2;vx=0;vy=0;byTank=true;}
  /* (The trial) a man told to go through (contact.ts u.goThrough) is not routed round what stopped him: he keeps at it */
  else{vx=0;vy=0;if(p&&u.think>.34&&u.goal&&!u.goThrough)u.path=this.pathTo(u,u.goal);}
  /* (Contact 7.74) the way he lost against it is the meeting's speed (contact.ts reads it at the step's end): only a
     meeting mostly head on and faster than a touch, not a graze along a wall as the walker slides him; and only when he
     did not see it to stop for it (S.contactBlind: the player's body, a man told to go through, a man stepping sideways
     or backwards), since a man who sees his way stops short of a wall as the walker always stopped him */
  {const CM=S.contactModel;if(CM&&CM.on&&!byTank&&S.contactBlind&&S.contactBlind(u)){const lx=bvx-vx,ly=bvy-vy,l2=lx*lx+ly*ly,s2=bvx*bvx+bvy*bvy;
   if(l2>CM.min*CM.min&&l2>.36*s2)u._bump={vx:lx,vy:ly,x:u.x,y:u.y,r:.23,hull:null};
   /* pressing on it slower than a meeting: his push (contact.ts), if what he leans on can be moved */
   else if(l2>1e-4&&p)u._bump={vx:lx,vy:ly,x:u.x,y:u.y,r:.23,hull:null,press:true};}
   /* the battle's own vehicle he steps round (the 6.0 mover's tank): he met it first */
   else if(CM&&CM.on&&byTank&&S.contactBlind&&S.contactBlind(u)&&bvx*bvx+bvy*bvy>CM.min*CM.min)u._bump={vx:bvx,vy:bvy,x:u.x,y:u.y,r:.23,hull:t};}
 }
 /* What the going cost him (effort.js, P5, reads the power below). As the 6.0 mover: tired on the move, his breath
    back with no route; the step he reaches the end of his route, neither. */
 if(p)this.effortStep(u,dt,true);else if(!hadPath)this.effortStep(u,dt,false);
 /* Published for everybody else: velocity, gait regime, stride, lean and power. */
 const s1=Math.sqrt(vx*vx+vy*vy);
 if(c.hard&&!hurry&&s1<=LOCO.stride.runAt&&s1>=sp)c.hard=false;   // going easily again, not stopping
 if(u.facing!==undefined&&(s1>.1||p)){
  const tr=s1>LOCO.gait.travel?(vx===hvx&&vy===hvy?hd:CinderDMath.atan2(vy,vx)):p?CinderDMath.atan2(p.y-u.y,p.x-u.x):null;
  if(tr!==null){
   const off=Math.abs(wrap(tr-u.facing)),G=LOCO.gait;let g=u._gait|0;
   if(g===0){if(off>G.back[0])g=2;else if(off>G.side[0])g=1;}
   else if(g===1){if(off>G.back[0])g=2;else if(off<G.side[1])g=0;}
   else if(off<G.back[1])g=off<G.side[1]?0:1;
   u._gait=g;
  }
 }else u._gait=0;
 /* Froude scaling (physique.js): a man of leg L walks at the cadence the standard man has at the speed v·√(L0/L), times
    √(L0/L); and changes to a run at the same Froude number. fr is 1 for the standard man. */
 const ST=LOCO.stride,fr=c.fr,sv=s1*fr;
 const run=sv>ST.runAt||sv>ST.walkAt&&u._strideHz/fr>=ST.run[0];
 const hz=sv<ST.still?0:(run?ST.run[0]+ST.run[1]*sv:ST.walk[0]+ST.walk[1]*sv)*fr;
 u._strideHz=hz;if(hz>0){let ph=u._stride+hz*dt;ph-=Math.floor(ph);u._stride=ph;}
 u._ax+=((vx-vx0)/dt-u._ax)*leanK;u._ay+=((vy-vy0)/dt-u._ay)*leanK;
 const dke=.5*c.mass*(vx*vx+vy*vy-ke0)/dt,lift=c.mass*9.81*LOCO.post.com*(u._ph-ph0)/dt;
 u._locoPower=(dke>0?dke:0)+(lift>0?lift:0);
 u._vx=vx;u._vy=vy;u._lx=u.x;u._ly=u.y;
};
/* The gait (the seam in senses.js): one decision, made in moveMan with hysteresis from the way he is actually going,
   read here for the pace and by the drawing for the legs. Side-stepping blends down to 0.78 as 6.0 did; backwards is
   0.55. */
const GAIT=P.gaitFactor=function(u     ,off     ){
 if(!LOCO.on||u._gait===undefined)return baseGait.call(this,u,off);
 const G=S.senseModel.gait;
 if(u._gait===2)return G.back;
 if(u._gait===1){const f=1+(G.side-1)*(off-.8)/1.2;return f<G.side?G.side:f>1?1:f;}
 return 1;
};
/* The one way the world pushes his body along the ground (body.js bodyImpulse gives the translational part here):
   Δv = J / M. A balance margin for melee later goes on top. */
P.locoImpulse=function(u     ,Jx     ,Jy     ){
 if(!LOCO.on||!u||u.vehicle||u.zombie)return;
 const M=bodyW(this,u)+loadOf(u,this);u._vx=(u._vx||0)+Jx/M;u._vy=(u._vy||0)+Jy/M;
};
})();
