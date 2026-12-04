/* GENERATED from src/stroke.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The hall 7.192 — the stroke: a laser-guided discharge, the arm that makes it, and where it strikes.

   WHAT IT IS. A "plasma" arm as the research lines that exist would make one (the US Army's Laser-Induced Plasma Channel,
   2012; the laser lightning rod at the Santis, Nature Photonics 2023; Theberge's hybrid channel, Sci. Rep. 2017): an
   ultrashort laser pulse lays a thin ionised filament along the line the man laid, at the speed of light; the filament
   leaves a hot, thin channel of air behind it for milliseconds; a high-voltage pre-pulse turns it into a conductor (in
   Theberge's channel 0.5 to 0.95 ohm a centimetre, 4,800 K); a capacitor then discharges down it, a small guided lightning
   stroke, through whatever it strikes and back through the earth. The plasma is the channel and the arc. Nothing flies:
   free plasma in air cools and recombines in microseconds, so there is no bolt to watch cross a room, only the stroke.

   FICTION (one property, named): the Lab's pre-pulse holds a channel open to SK.channel.reach (60 m) from a carried
   source. Real guided discharges need megavolts for a few metres (0.75 MV for 3.8 m guided). Everything after the
   channel (the current, the man, the light, the sound, the field) is ordinary physics.

   WHERE IT STRIKES (the electrogeometric model of lightning protection, scaled down). The pre-pulse's leader runs down
   the channel from the muzzle; wherever an earthed conductor comes within its striking distance, a streamer leaves the
   channel for it, and the first such along the channel takes the stroke. Striking distance = the tip's voltage over the
   field a streamer needs off the channel (SK.pre): 300 kV over 1.5 MV/m is 0.2 m. So a near miss on a man standing on
   earth strikes him, steel cover takes strokes that pass its edges, a mate 15 cm from the line takes the one meant past
   him, and a channel laid low goes to the floor. What the laser met (a wall, a man, the ground) takes it otherwise; past
   the reach it fizzles as a brush in the air.

   THE PULSE (a capacitor discharge, SK.arms): q = C V while the arc burns; the arc goes out when the current falls under
   SK.pulse.ext, and the charge left behind stays in the capacitor. I peak = V / (R channel + R load), the time constant
   R C, the energy shared out in proportion to the resistances: most of it heats the channel (its light, its crack), the
   rest goes into what it struck (current.ts says what it does to a man). A burst of pulses is drawn from a bank the cell
   fills at SK.bank.W: a man who fires before the bank is full fires every pulse of the burst at a lower voltage.

   ONE WORLD. The arm is a row in the battle's weapons (S.weaponProfiles); the pull is the battle's own shoot (57 wraps
   see it: the aim, the hold, the friend in the line, the gate), whose round is lifted out and laid as the channel; men
   are met by their own body boxes (wounds.ts bodyVolumes), things by the battle's ray, metal by materials.ts's own
   conductivity. A stroke is a record (sim.strokes) that the light, the eye, the ears, the radio and the page read. */
(function(){
const {Simulation:S,segmentBox,clamp}=CinderSim,P=S.prototype,W=S.weaponProfiles;
const DM=CinderDMath;
const SK     ={
 on:true,
 channel:{ohmPerM:70,          // ohm a metre: Theberge 2017, 0.5 to 0.95 ohm/cm
  reach:60},                   // m (FICTION: see above)
 pre:{kV:300,side:1.5e6},      // the pre-pulse's tip and the field a streamer needs to leave the channel (V/m), EST from
                               // 0.5 MV/m (positive streamers) to 3 MV/m (inception): striking distance 0.2 m
 pulse:{ext:.5,                // A: below this the arc in a hot channel goes out (EST, short air arcs 0.1 to 1 A)
  root:2},                     // ohm: the arc's roots at each end (EST)
 earth:{metal:2,ground:40,wall:600},   // ohm from a struck thing to earth: steel's bond to what it stands on, soil (an
                               // arc's root broken down over a patch 0.4 m across: rho / (2 pi a)), a concrete wall's surface
 /* (The hall floor) the ground the current goes into. Soil of 100 ohm m (EST: moist loam 30-100, dry ground to 1,000); a
    current I into it at a point raises the surface round it to rho I / (2 pi r), so whatever touches the ground in two
    places at different distances from it has a voltage across it: a man's feet (his soles insulate: harmless), a man
    lying with his head toward it (his clothes do not: the lightning rule, never lie flat near a strike). A floor laid
    over a bonded grid (the Lab's hall, sim.floors earth) is one potential from end to end: no voltage between any two
    points of it. */
 soil:{rho:100,reach:3},
 track:.25,                    // s: how soon a man holding the trigger lays the line again onto where his mark is now
 /* The arms. C the pulse capacitor; a setting is the voltage, the pulses and their rate. The hall carbine's STUN is a
    held burst because every seizure threshold measured (electroconvulsive therapy, head-only stunning) is a train of
    pulses over a second or more; nothing reliable exists for one stroke (current.ts). */
 /* (Full) FULL: one heavy pulse from a second bank (its own C), then a follow current the arm holds down the hot channel
    for longer than a heartbeat (`follow`: I amperes for dur seconds, from a source of V volts, so less down a long channel
    or through a big load): a current that spans a whole beat meets the heart's vulnerable period for certain (rhythm.ts
    rhythmVulnerableDuring), and its heat at the arc's roots on skin burns deep. The Lab never issues it in the hall.
    THE LANCE (the Foundry's P-9, machines-arms.ts): the design sheet's 9 kJ a shot is the heavy bank (20 uF at 30 kV);
    a frame carries a laser of its own, 40 J a pulse (FICTION with the hall's channel: a frame's power, not a man's), so
    its channel reaches 400 m by the same budget (SK.laser.perM). Its own `reach` and `laserJ`. `off` true: the old bolt. */
 arms:{
  hall:{C:75e-9,set:'stun',sets:{mark:{kV:12,n:1,hz:1},stun:{kV:30,n:40,hz:80},flash:{laser:true,n:10,hz:10},
   full:{kV:30,n:1,hz:1,C:2e-6,follow:{I:1.5,dur:1.2,V:1e4}}},bankW:450},
  custody:{C:3e-9,set:'hold',sets:{hold:{kV:10,n:100,hz:20}},bankW:60},
  lance:{C:20e-6,set:'full',sets:{full:{kV:30,n:1,hz:1,follow:{I:2,dur:.5,V:2e4}}},bankW:2.6e4,laserJ:40,reach:400}
 },
 /* A man waits for the bank before he pulls (his training: an untrained man pulls when the gun lets him); a man with a
    mark close on him pulls at once. */
 wait:{close:6},
 /* The laser itself (FICTION with the channel: a carried picosecond laser of a few joules a pulse; the lab's are tonnes).
    Guiding costs it 60-100 mJ a metre of channel (Comtois 2000); smoke and dust take it as e^-tau (the battle's own smoke,
    smoke-field.ts depth); below a few millijoules a pulse there is no filament and no channel. So smoke is armour against a
    stroke: where the laser runs out the stroke fizzles in the air. Laser obscurants are the standing answer to lasers. */
 laser:{J:4.8,perM:.08,min:.005},
 /* FLASH: the laser alone, focused on whatever it meets, ablates its surface into a small plasma: a flash and a bang there
    (the Pulsed Energy Projectile's idea, JNLWD). No current goes through anyone. Each pulse's bang and flash reach the
    men within flash.R by how near they are: deafened, suppressed, and dazzled if the flash was in their sight. */
 flash:{R:5,share:.04,L1:130},
 keep:4                         // s a stroke stays on sim.strokes for the light, the ears and the page
};
S.strokeModel=SK;

/* The arms, as the battle's weapons. "speed" is the light's: laySolution's time of flight is then nothing and the line
   he lays is the line to his mark with his own error up, down and across. The cell is the magazine: bursts in a cell. */
Object.assign(W,{
 hallcarbine:{name:'Hall carbine (laser-guided discharge)',caliber:'discharge',mass:2e-17,drag:0,speed:3e8,range:55,cyclic:null,
  magazine:110,reserve:110,reload:5,spread:.95,aim:.55,burst:1,pause:.7,move:.9,sound:'stroke',report:'stroke',stroke:'hall'},
 custodystunner:{name:'Custody stunner (laser-guided discharge)',caliber:'discharge',mass:2e-17,drag:0,speed:3e8,range:8,cyclic:null,
  magazine:60,reserve:60,reload:4,spread:1.1,aim:.45,burst:1,pause:1,move:.95,sound:'stroke',report:'stroke',stroke:'custody'}
});
if(S.soldierShape)S.soldierShape.fields.push('strokeBank','strokeBurst','strokeSet');
if(Array.isArray(S.battleShape))S.battleShape.push('strokes','_strokeStats','_strokePull');

/* Who carries one: a man the hall (or any mode) issues it to by name of the arm, u.strokeArm; the battle's own equip
   then takes it (weapons.ts equipWeapon asks this list). */
const baseOptions=P.weaponOptions;
P.weaponOptions=function(u     ){if(u&&u.strokeArm&&W[u.strokeArm])return[u.strokeArm];return baseOptions.call(this,u);};
if(S.soldierShape)S.soldierShape.fields.push('strokeArm');
const armOf=(u     )=>{const w=u&&W[u.weaponId];return w&&w.stroke?SK.arms[w.stroke]:null;};
P.strokeArm=function(u     ){return armOf(u);};
const setOf=(u     ,A     )=>A.sets[u.strokeSet&&A.sets[u.strokeSet]?u.strokeSet:A.set];
/* a burst's draw on the bank: the pulses' charge, or for FLASH the laser's pulses at a quarter wall-plug efficiency (EST) */
const burstJ=(A     ,st     )=>st.laser?st.n*SK.laser.J*4:st.n*.5*(st.C||A.C)*(st.kV*1e3)*(st.kV*1e3)+(st.follow?st.follow.I*st.follow.V*st.follow.dur*.25:0);
P.strokeBankFull=function(u     ){const A=armOf(u);return A?burstJ(A,setOf(u,A)):0;};

/* ---- the bank and the wait ------------------------------------------------------------------------------------------ */
function bankStep(sim     ,dt        ){
 for(const u of sim.units){
  if(u.dead||u.vehicle)continue;
  const A=armOf(u);if(!A)continue;
  const full=burstJ(A,setOf(u,A));
  if(u.strokeBank==null)u.strokeBank=full;
  if(!u.strokeBurst&&u.strokeBank<full&&(u.rounds||0)>0)u.strokeBank=Math.min(full,u.strokeBank+A.bankW*dt);
 }
}
/* How full he lets the bank get before he pulls: his training (the battle's own skill average), unless a man is on him. */
function waitsFor(sim     ,u     ,target     ){
 const p=sim.ensurePerson?sim.ensurePerson(u):null,tr=p&&p.training!=null?clamp(p.training,0,1):.5;
 const d=target?Math.hypot(target.x-u.x,target.y-u.y):99;
 if(d<SK.wait.close)return 0;
 return .95*tr;
}

/* ---- the pull --------------------------------------------------------------------------------------------------------- */
/* The battle's shoot lays the line, checks the friend in it and the gate, counts the round; the round it pushed is taken
   out again and becomes the burst's first channel. Its rifle report and its orange flash are taken out with it: the
   stroke makes its own (sim.strokes; the ears and the page). */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){
 const A=SK.on===true&&u&&!u.vehicle?armOf(u):null;
 if(!A||A.off||!target)return baseShoot.call(this,u,target);
 if(u.strokeBurst)return;                                     // a burst already held on him
 const st=setOf(u,A),full=burstJ(A,st);
 if(u.strokeBank==null)u.strokeBank=full;
 if(u.strokeBank<full*waitsFor(this,u,target)){u.intent='Waiting for the bank ('+Math.round(u.strokeBank/full*100)+'%)';return;}
 const n0=this.projectiles.length,e0=this.effects.length,s0=this.stats.shots;
 this._strokePull=u;
 try{baseShoot.call(this,u,target);}finally{this._strokePull=null;}
 if(this.stats.shots===s0)return;
 let p     =null;
 for(let i=this.projectiles.length-1;i>=n0;i--){const q=this.projectiles[i];if(q.owner===u.id){p=q;this.projectiles.splice(i,1);break;}}
 for(let i=this.effects.length-1;i>=e0;i--){const e=this.effects[i];if(e.type==='muzzle'&&e.owner===u.id){this.effects.splice(i,1);break;}}
 if(!p)return;
 const v=Math.hypot(p.vx,p.vy,p.vz)||1,tz=aimZ(this,target);
 /* His error is kept as two angles off the true line, so that when he lays it again (SK.track) onto where his mark has
    gone, his hands are where they were. */
 const yawTrue=DM.atan2(target.y-p.y,target.x-p.x),dh=Math.hypot(target.x-p.x,target.y-p.y)||1;
 const yaw=DM.atan2(p.vy,p.vx),pitch=Math.asin(clamp(p.vz/v,-1,1));
 const kV=st.laser?0:st.kV*Math.sqrt(clamp(u.strokeBank/full,0,1));
 u.strokeBurst={t0:this.time,next:this.time,k:0,n:st.n,hz:st.hz,kV,C:st.C||A.C,tid:target.id,laser:!!st.laser,follow:st.follow||null,reach:A.reach||SK.channel.reach,laserJ:A.laserJ||SK.laser.J,
  ey:wrap(yaw-yawTrue),ep:pitch-Math.atan2(tz-p.z,dh),laid:this.time,ox:p.x,oy:p.y,oz:p.z,dx:p.vx/v,dy:p.vy/v,dz:p.vz/v,hits:0,q:0};
 u.strokeBank=0;
 this.strokeStats().bursts++;
 burstStep(this,u,this.time);
};
/* The rifle's report from the pull is not this arm's: the stroke's crack is its report (sound 'stroke', below). */
const baseSound=P.sound;
P.sound=function(type     ,p     ){
 if(this._strokePull&&p===this._strokePull&&(type==='rifle'||type==='mg'||type==='pistol'))return;
 return baseSound.apply(this,arguments       );
};
const wrap=(a        )=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
function aimZ(sim     ,t     ){
 const g=sim.heightAt?sim.heightAt(t.x,t.y)||0:0;
 const k=sim.bodyK?sim.bodyK(t):1;
 return g+(t.posture==='prone'?.4:t.posture==='crouch'?.9:1.2)*k;
}

/* ---- the burst, pulse by pulse -------------------------------------------------------------------------------------- */
/* Run at the end of every step for every man holding the trigger: each pulse due in the step is fired at its own time.
   He lets go when the burst is done, when he is down, or when his mark is gone. */
function burstStep(sim     ,u     ,until        ){
 const B=u.strokeBurst;if(!B)return;
 while(B&&B.k<B.n&&B.next<=until+1e-9){
  if(u.dead||u.incapacitated||!u.alive){end(sim,u);return;}
  const tgt=sim.unitById?sim.unitById(B.tid):null;
  if(B.next-B.laid>=SK.track&&tgt&&!tgt.editorRemoved)relay(sim,u,B,tgt);
  pulse(sim,u,B,B.next);
  B.k++;B.next=B.t0+B.k/B.hz;
 }
 if(B.k>=B.n)end(sim,u);
}
function end(sim     ,u     ){
 const B=u.strokeBurst;if(!B)return;
 u.strokeBurst=null;
 sim.strokeStats().pulses+=B.k;
 /* the bank fills again from the cell: the charger's whine, for as long as that takes */
 const A=armOf(u);if(A&&(u.rounds||0)>0){const full=burstJ(A,setOf(u,A)),secs=(full-(u.strokeBank||0))/A.bankW;
  if(secs>.2)sim.sound('strokeCharge',{x:u.x,y:u.y,z:(sim.heightAt?sim.heightAt(u.x,u.y)||0:0)+1.1,secs,owner:u.id});}
}
/* He lays the line again from where his muzzle is now onto where his mark is now, his hands' error kept. */
function relay(sim     ,u     ,B     ,t     ){
 const ox=B.ox,oy=B.oy,oz=B.oz,dh=Math.hypot(t.x-ox,t.y-oy)||1;
 const yaw=DM.atan2(t.y-oy,t.x-ox)+B.ey,pitch=Math.atan2(aimZ(sim,t)-oz,dh)+B.ep;
 const c=DM.cos(pitch);
 B.dx=DM.cos(yaw)*c;B.dy=DM.sin(yaw)*c;B.dz=DM.sin(pitch);B.laid=B.next;
 u.angle=yaw;
}

/* ---- the channel and the strike ------------------------------------------------------------------------------------- */
const NEAR       =[];
const metal=(o     )=>{const M     =globalThis.CinderMaterials,r     =M&&M.of?M.of(o):null;return!!(r&&r.elec&&r.elec[2]>=1e6);};
/* The distance from a point to a box (the battle's boxes: centre x,y, bottom z, turned by yaw). */
function toBox(px        ,py        ,pz        ,b     ){
 const dx=px-b.x,dy=py-b.y,c=b.yc==null?1:b.yc,s=b.ys||0;
 const lx=dx*c+dy*s,ly=-dx*s+dy*c,lz=pz-(b.z+b.h/2);
 const ex=Math.max(0,Math.abs(lx)-b.w/2),ey=Math.max(0,Math.abs(ly)-b.d/2),ez=Math.max(0,Math.abs(lz)-b.h/2);
 return Math.sqrt(ex*ex+ey*ey+ez*ez);
}
/* The point of the channel nearest a box's middle, as a share of the channel. */
function along(a     ,b     ,bx     ){
 const vx=b.x-a.x,vy=b.y-a.y,vz=b.z-a.z,l2=vx*vx+vy*vy+vz*vz||1;
 return clamp(((bx.x-a.x)*vx+(bx.y-a.y)*vy+(bx.z+bx.h/2-a.z)*vz)/l2,0,1);
}
/* How far the laser can lay a channel along this line: its pulse energy, less e^-tau of the smoke on the way, must still
   pay the 80 mJ a metre the channel costs and keep a filament. Found by halving over the line when smoke is in it. */
/* (Weather and the laser) the air the laser goes through is the battle's own for light (light-seen.ts depth: the clear
   air, rain or snow, fog, and the smoke), so fog takes the channel as smoke does: droplets far bigger than the laser's
   micron scatter it as they scatter the eye's light (EST: the same extinction). Without that model, the smoke alone. */
function laserReach(sim     ,a     ,d     ,reach        ,J0         ){
 const F=sim.smokeField,SF=(globalThis       ).CinderSmokeField,LSN=(globalThis       ).CinderLightSeen,L=SK.laser,J=J0||L.J;
 const air=!!(LSN&&LSN.depth&&!(LSN.model&&LSN.model.on===false));
 const tauOf=(s        )=>{const b={x:a.x+d.x*s,y:a.y+d.y*s,z:a.z+d.z*s};
  if(air){const o=LSN.depth(sim,a,b);return o&&o.tau>0?o.tau:0;}
  return F&&SF&&SF.depth?SF.depth(F,a.x,a.y,a.z,b.x,b.y,b.z):0;};
 const ok=(s        )=>J*Math.exp(-tauOf(s))-L.perM*s>=L.min;
 const free=Math.min(reach,(J-L.min)/L.perM);
 if(!air&&(!F||!SF))return free;
 if(ok(free))return free;
 let lo=0,hi=free;for(let i=0;i<12;i++){const m=(lo+hi)/2;if(ok(m))lo=m;else hi=m;}
 sim.strokeStats().smoked=(sim.strokeStats().smoked||0)+1;
 return Math.max(.5,lo);
}
/* Lay the channel from the muzzle along the line and find what takes the stroke: {kind, t (share of the reach), x,y,z,
   u and region (a man), o (a thing), direct (the laser met it) or gap (m it jumped)}. */
P.strokeLay=function(a     ,d     ,reach        ,shooter     ,laserJ         ){
 reach=laserReach(this,a,d,reach,laserJ);
 const b={x:a.x+d.x*reach,y:a.y+d.y*reach,z:a.z+d.z*reach};
 const ds=SK.pre.kV*1e3/SK.pre.side;
 let best     ={kind:'air',t:1,direct:false};
 const r=this.ray?this.ray(a,b,null):null;
 if(r){best={kind:r.o&&r.o.terrain?'ground':metal(r.o)?'metal':'wall',t:r.t,o:r.o,direct:true};}
 /* men: the laser's own hit, or a jump to one within the striking distance */
 const reachMen=(S.menIndexModel?S.menIndexModel.bodyReach:3)+ds;
 const near=this.menAlong?this.menAlong(a.x,a.y,b.x,b.y,reachMen,NEAR):null;
 const us=this.units,list=near||us.map((_     ,i        )=>i);
 for(let q=0;q<list.length;q++){
  const m=us[list[q]];if(!m||m===shooter||m.editorRemoved||m.vehicle||m.zombie&&m.dead)continue;
  /* (Full) a frame of the Foundry is a steel body on its feet: the stroke goes over its shell to the earth, as into any
     earthed steel, and nothing in it is in the path (its shell is its screen) */
  const kindOf=m.mech?'metal':'man';
  for(const box of this.bodyVolumes(m)){
   const h=segmentBox(a,b,box);
   if(h){if(h.t<best.t)best={kind:kindOf,t:h.t,u:kindOf==='man'?m:null,o:kindOf==='metal'?m:null,region:box.region,direct:true,gap:0};continue;}
   const s=along(a,b,box);
   if(s>=best.t)continue;
   const g=toBox(a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*s,a.z+(b.z-a.z)*s,box);
   if(g<=ds)best={kind:kindOf,t:s,u:kindOf==='man'?m:null,o:kindOf==='metal'?m:null,region:box.region,direct:false,gap:g};
  }
 }
 /* earthed metal near the line (bonded steel cover, a frame, a vehicle's hull) */
 if(this.collisionCandidates)for(const o of this.collisionCandidates(a,b)){
  if(!metal(o))continue;
  const bx=this.worldBox?this.worldBox(o):o,s=along(a,b,bx);
  if(s>=best.t)continue;
  const g=toBox(a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*s,a.z+(b.z-a.z)*s,bx);
  if(g<=ds)best={kind:'metal',t:s,o,direct:false,gap:g};
 }
 /* the earth under a channel laid low */
 if(this.heightAt){
  const L=reach*best.t,n=Math.max(1,Math.ceil(L));
  for(let i=1;i<=n;i++){const s=best.t*i/n,x=a.x+(b.x-a.x)*s,y=a.y+(b.y-a.y)*s,z=a.z+(b.z-a.z)*s;
   if(z-(this.heightAt(x,y)||0)<=ds&&s<best.t){best={kind:'ground',t:s,direct:false,gap:Math.max(0,z-(this.heightAt(x,y)||0))};break;}}
 }
 best.x=a.x+(b.x-a.x)*best.t;best.y=a.y+(b.y-a.y)*best.t;best.z=a.z+(b.z-a.z)*best.t;
 best.L=reach*best.t;
 return best;
};

/* ---- the earth under a point ---------------------------------------------------------------------------------------
   (The hall floor) What the ground at a place is to a current: R (ohm, from a contact there to the stroke's return), rho
   (ohm m, the surface's resistivity, which sets the voltages the current raises round where it goes in) and grid (the
   whole floor one potential). A floor laid over the ground says what it is (sim.floors, earth: the Lab's hall over its
   bonded copper grid, 0.5 ohm from anywhere on it); anywhere else it is soil. */
const SOIL     ={R:40,rho:100,grid:false,label:'soil'};
P.earthAt=function(x        ,y        ){
 const FL=this.floors;
 if(FL)for(let i=0;i<FL.length;i++){const f=FL[i];if(f.earth&&x>=f.x0&&x<=f.x1&&y>=f.y0&&y<=f.y1)return f.earth;}
 SOIL.R=SK.earth.ground;SOIL.rho=SK.soil.rho;return SOIL;
};
/* The current into the ground at `at`: the surface round it at rho I / (2 pi r) (r no closer than the root's own patch,
   a = rho / (2 pi R), so that at its edge it is I R). Every man near it who touches the ground in two places at
   different distances from it has that difference across him: his feet (through his soles), or his head and his feet
   lying (through his clothes); the harness's suit, lying, is a conductor along him and carries it round him. What goes
   through him is the battle's dose (current.ts strokeDose) on its own path: foot to foot crosses no heart worth the name
   (IEC 60479-1's heart-current factor 0.04), head to feet does. On a grid there is no difference anywhere. */
function groundCurrent(sim     ,rec     ,at     ,skip     ){
 const E=sim.earthAt(at.x,at.y);
 if(E.grid||!(E.rho>0)||!(rec.I>0)||!(rec.tau>0)||!sim.strokeDose||!sim.groundContacts)return;
 /* (Lightning strikes) how far out: a hall stroke's few metres, or as far as a stroke's current still reaches a heart (rec.reach) */
 const k0=E.rho*rec.I/(2*Math.PI),a=E.rho/(2*Math.PI*Math.max(1e-3,E.R)),CU=S.currentModel,reach=rec.reach||SK.soil.reach;
 const phi=(x        ,y        )=>k0/Math.max(a,Math.hypot(x-at.x,y-at.y));
 const near=sim.menAlong?sim.menAlong(at.x,at.y,at.x,at.y,reach,NEAR2):null,us=sim.units,list=near||us.map((_     ,i        )=>i);
 for(let q=0;q<list.length;q++){
  const m=us[list[q]];
  if(!m||m===skip||m.dead||m.vehicle||m.editorRemoved||m.perchZ>0||Math.hypot(m.x-at.x,m.y-at.y)>reach)continue;
  const c=sim.groundContacts(m);
  if(c.lying&&m.hallKit&&m.hallKit.on)continue;                         // the suit carries it round him
  const f=DM.cos(m.angle||0),s=DM.sin(m.angle||0),K=sim.currentThresholds?sim.currentThresholds(m).R:1,G=CU.seg;
  let dV        ,Rp        ,L     ;
  if(c.lying){
   /* head toward the front of him, feet behind: 0.85 m each way of his middle */
   dV=Math.abs(phi(m.x+f*.85,m.y+s*.85)-phi(m.x-f*.85,m.y-s*.85));
   Rp=2*(CU.lying+E.rho/(4*.15))+(G.head+G.neck+G.trunk+G.leg)*K;
   L={head:1,heart:1,muscle:1,F:1,path:'head to feet: the ground\'s current, lying'};
  }else if(c.feet>=2){
   /* his feet a shoulder's width apart across his facing */
   dV=Math.abs(phi(m.x-s*.15,m.y+f*.15)-phi(m.x+s*.15,m.y-f*.15));
   /* (Lightning strikes) his soles wet with sweat or the rain; an issue boot's welt flashes over at a kilovolt or so (current.ts
      CU.boot), the Lab's insulated soles are what they are */
   const sw=clamp(Math.max(m.sweat||0,rec.wet||0),0,1),H=CU.harness,sole=!m.hallKit&&dV>=1e3?CU.boot:H.soleDry*Math.pow(H.soleWet/H.soleDry,sw);
   Rp=2*(sole+E.rho/(4*.08))+2*G.leg*K;
   L={head:0,heart:1,muscle:1,F:CU.F.legs,path:'foot to foot: the step voltage'};
  }else continue;
  const I=dV/Rp,qb=I*rec.tau;
  if(qb<1e-6)continue;
  const rb     ={t:rec.t,q:qb,I,V:dV,owner:rec.owner,Eload:qb*dV/2,tau:rec.tau,dur:rec.dur||0,lightning:rec.kind==='lightning'?'ground':undefined};
  sim.strokeDose(m,L,rb);
  (rec.ground||(rec.ground=[])).push({u:m.id,q:qb,V:Math.round(dV),path:L.path,what:rb.what});
 }
}
const NEAR2       =[];
/* the same, asked from outside (a test, a probe): rec {t, I (A peak), tau (s), owner}; returns who it went through */
P.strokeGround=function(rec     ,at     ,skip     ){groundCurrent(this,rec,at,skip||null);return rec.ground||[];};

/* One pulse: lay the channel, find the strike, work out the discharge, give it to what it struck, keep the record. */
function pulse(sim     ,u     ,B     ,t        ){
 const a={x:B.ox,y:B.oy,z:B.oz},hit=sim.strokeLay(a,{x:B.dx,y:B.dy,z:B.dz},B.reach||SK.channel.reach,u,B.laserJ);
 if(B.laser)return flashPulse(sim,u,B,a,hit,t);
 const V=B.kV*1e3,C=B.C,Rch=SK.channel.ohmPerM*hit.L+SK.pulse.root;
 /* What the struck thing puts in the circuit: a man's own path (current.ts, strokeLoad), or a thing's to earth: steel by
    its bond to what it stands on, the ground by what it is there (earthAt). */
 let load     =null,Rl        ;
 hit.V=V;hit.Rch=Rch;
 if(hit.kind==='man'&&sim.strokeLoad){load=sim.strokeLoad(hit.u,hit,t);Rl=load.R;}
 else Rl=hit.kind==='metal'?SK.earth.metal+sim.earthAt(hit.o?hit.o.x:hit.x,hit.o?hit.o.y:hit.y).R:hit.kind==='ground'?sim.earthAt(hit.x,hit.y).R:hit.kind==='wall'?SK.earth.wall:Infinity;
 let rec     ;
 if(load&&load.floating){
  /* A man touching nothing (the flight of a running stride): the pulse charges his body's capacitance and no more. */
  const q=(S.currentModel?S.currentModel.body:150e-12)*V;
  rec={kind:'man',q,I:0,tau:0,E:.5*C*V*V,Eload:.5*q*V};
 }else if(!isFinite(Rl)){
  /* Nothing to strike within the reach: the pulse spends itself as a brush at the channel's end. */
  rec={kind:'air',q:0,I:0,tau:0,E:.5*C*V*V,Eload:0};
 }else{
  const R=Rch+Rl,Vext=Math.min(V,SK.pulse.ext*R),q=C*(V-Vext),E=.5*C*(V*V-Vext*Vext);
  rec={kind:hit.kind,q,I:V/R,tau:R*C,E,Eload:E*Rl/R};
 }
 rec.Ech=rec.E-rec.Eload;
 rec.t=t;rec.owner=u.id;rec.team=u.team;rec.ax=a.x;rec.ay=a.y;rec.az=a.z;rec.bx=hit.x;rec.by=hit.y;rec.bz=hit.z;rec.L=hit.L;
 rec.El=hit.L>0?rec.Ech/hit.L:0;              // J a metre of channel: what sets the crack (Few's R0) and the light
 rec.direct=hit.direct;rec.gap=hit.gap||0;rec.burst=B.t0;rec.k=B.k;rec.V=V;
 rec.on=hit.kind==='man'?'man':hit.kind==='metal'?((hit.o&&hit.o.material)||'steel'):hit.kind;
 if(hit.u){rec.u=hit.u.id;rec.region=hit.region;}
 /* (The hall floor) the thing it struck, for what it leaves on it (gore-fx.ts strokeMark) */
 if(hit.o&&hit.o.id!=null)rec.oid=hit.o.id;
 if(hit.kind==='man'&&load&&sim.strokeDose)sim.strokeDose(hit.u,load,rec);
 /* where its current goes into the ground: the struck man's feet, the steel's footing, the strike's own root */
 if(rec.q>0&&rec.kind!=='air')
  groundCurrent(sim,rec,hit.kind==='man'?{x:hit.u.x,y:hit.u.y}:hit.kind==='metal'&&hit.o?{x:hit.o.x,y:hit.o.y}:{x:hit.x,y:hit.y},hit.kind==='man'?hit.u:null);
 const St=sim.strokeStats();St.byKind[rec.kind]=(St.byKind[rec.kind]||0)+1;
 if(hit.kind==='man'){B.hits++;B.q+=rec.q;if(hit.u.team===u.team)St.friends++;}
 (sim.strokes||(sim.strokes=[])).push(rec);
 sim.effects.push({type:'stroke',x:hit.x,y:hit.y,z:hit.z,ax:a.x,ay:a.y,az:a.z,life:.12,max:.12,I:rec.I,E:rec.E,Ech:rec.Ech,on:rec.on,owner:u.id,team:u.team,burst:B.t0});
 if(B.k===0)sim.sound('stroke',{x:a.x,y:a.y,z:a.z,bx:hit.x,by:hit.y,bz:hit.z,n:B.n,hz:B.hz,El:rec.El,owner:u.id,stroke:rec});
 const E=globalThis.CinderEngine;if(E&&E.emit)E.emit(sim,'stroke',rec);
 if(B.follow&&rec.q>0&&rec.kind!=='air'&&!(load&&load.floating))follow(sim,u,B,hit,load,rec,Rl,t);
 u.shotAt=t;
}
/* (Full) the follow current down the hot channel: I from a source of V, less if the channel and the load are more than V
   drives it through, for dur; through the man by his own path (the pulse's load), its heat at the roots on his skin, and
   into the ground; a record of its own, as long as it flows. */
function follow(sim     ,u     ,B     ,hit     ,load     ,pr     ,Rl        ,t        ){
 const F=B.follow,Rch=hit.Rch||(SK.channel.ohmPerM*(hit.L||0)+SK.pulse.root),R=Rch+Rl,I=Math.min(F.I,F.V/Math.max(1,R)),dur=F.dur,q=I*dur;
 const rec     =Object.assign({},pr,{t:t+pr.tau*3,q,I,tau:dur,dur,V:I*Rl,E:I*I*R*dur,Eload:I*I*Rl*dur,Ech:I*I*Rch*dur,follow:true,rise:1e-3});
 rec.El=hit.L>0?rec.Ech/hit.L:0;
 delete rec.what;delete rec.ground;delete rec.qHead;delete rec.qHeart;
 (sim.strokes||(sim.strokes=[])).push(rec);
 if(hit.kind==='man'&&load&&sim.strokeDose)sim.strokeDose(hit.u,load,rec);
 if(rec.kind!=='air')groundCurrent(sim,rec,hit.kind==='man'?{x:hit.u.x,y:hit.u.y}:hit.o?{x:hit.o.x,y:hit.o.y}:{x:hit.x,y:hit.y},hit.kind==='man'?hit.u:null);
 sim.effects.push({type:'stroke',x:hit.x,y:hit.y,z:hit.z,ax:pr.ax,ay:pr.ay,az:pr.az,life:Math.min(1,dur),max:Math.min(1,dur),I:Math.max(10,I*20),E:rec.E,Ech:rec.Ech,on:pr.on,owner:u.id,team:u.team,burst:B.t0});
 sim.strokeStats().follows=(sim.strokeStats().follows||0)+1;
}

/* ---- FLASH: the laser alone, a flash and a bang where it lands ------------------------------------------------------ */
/* A few per cent of the pulse's energy goes into the blast of the plasma it raises on the surface (SK.flash.share), heard
   about as a cap pistol is (SK.flash.L1 at a metre); the flash is a point of plasma a centimetre across, bright enough to
   leave an afterimage in an eye that sees it from close by. Each man within the reach takes it by his distance (the
   stun grenade's own effects, grenades.ts: deafened, suppressed, dazzled if he saw it): a burst of ten keeps him so for
   a second, harried, half-deaf and blinking, but nothing goes through him. */
function flashPulse(sim     ,u     ,B     ,a     ,hit     ,t        ){
 const E=SK.laser.J,R=SK.flash.R,at={x:hit.x,y:hit.y,z:hit.z},hits       =[];
 if(hit.kind!=='air')for(const m of sim.units){
  if(m.dead||m.editorRemoved||m.vehicle||m===u)continue;
  const ez=(sim.heightAt?sim.heightAt(m.x,m.y)||0:0)+(m.posture==='prone'?.3:m.posture==='crouch'?1.1:1.65);
  const d=Math.hypot(m.x-at.x,m.y-at.y,ez-at.z);if(d>R)continue;
  const sev=clamp((1-d/R)*(hit.u===m?1.3:1),0,1);
  m.deafUntil=Math.max(m.deafUntil||0,t+.4+sev*2.5);
  m.suppression=clamp(Math.max(m.suppression||0,.2+sev*.5),0,1);
  const eye=sim.eyeAt?sim.eyeAt(m,{x:0,y:0,z:0}):{x:m.x,y:m.y,z:ez};
  const seen=sim.ray?!sim.ray({x:at.x+(eye.x-at.x)*.02,y:at.y+(eye.y-at.y)*.02,z:at.z+(eye.z-at.z)*.02},eye):true;
  if(seen&&sev>.3)m.dazzleUntil=Math.max(m.dazzleUntil||0,t+.5+sev*2);
  hits.push(m.id);
 }
 const rec     ={kind:'flash',t,owner:u.id,team:u.team,ax:a.x,ay:a.y,az:a.z,bx:at.x,by:at.y,bz:at.z,L:hit.L,q:0,I:0,E,Eload:E*SK.flash.share,Ech:0,
  on:hit.kind==='man'?'man':hit.kind,u:hit.u?hit.u.id:null,region:hit.region||null,burst:B.t0,k:B.k,V:0,near:hits};
 if(hit.o&&hit.o.id!=null)rec.oid=hit.o.id;
 (sim.strokes||(sim.strokes=[])).push(rec);
 const St=sim.strokeStats();St.flashes=(St.flashes||0)+1;
 /* (The hall floor) for whoever reads it later: what the laser's ablation leaves where it lands (gore-fx.ts) */
 {const EN=(globalThis       ).CinderEngine;if(EN&&EN.emit)EN.emit(sim,'laserflash',rec);}
 sim.effects.push({type:'laserflash',x:at.x,y:at.y,z:at.z,ax:a.x,ay:a.y,az:a.z,life:.08,max:.08,E,on:rec.on,owner:u.id,team:u.team,burst:B.t0});
 if(B.k===0&&hit.kind!=='air')sim.sound('laserflash',{x:at.x,y:at.y,z:at.z,n:B.n,hz:B.hz,owner:u.id,stroke:rec});
 u.shotAt=t;
}

/* ---- the light the battle reads ------------------------------------------------------------------------------------- */
/* Each pulse is a short line of light. The eye adds up a flash's light over about a tenth of a second (Bloch's law), so a
   pulse is an exposure, lux-seconds: from a straight channel of luminous energy Q' a metre (lm s/m), at a point a
   distance r off its line, H = Q'/(4 pi r) (sin a2 - sin a1), the angles to the channel's two ends. Q' is the share of the
   channel's own energy that leaves as visible light: under one per cent radiates at all (lightning's optical power is
   about a hundredth of its electromagnetic), at about 60 lm/W (SK.light, EST). A man looks every .35-.5 s, so a flash he
   would have seen since his last look still counts at his next: the battle keeps strokes of the last SK.light.look s. */
SK.light={vis:.005,lmPerW:60,eye:.1,look:.4};
function strokeLux(sim     ,p     ){
 const L=sim.strokes;if(!L||!L.length)return 0;
 const t0=sim.time-SK.light.look;let H=0;
 for(let i=L.length-1;i>=0;i--){const r=L[i];if(r.t<t0)break;if(!(r.Ech>0)||!(r.L>.1))continue;
  const vx=r.bx-r.ax,vy=r.by-r.ay,vz=r.bz-r.az,len=Math.hypot(vx,vy,vz)||1,ux=vx/len,uy=vy/len,uz=vz/len;
  const px=p.x-r.ax,py=p.y-r.ay,pz=(p.z??1.2)-r.az,s=px*ux+py*uy+pz*uz;
  const d=Math.max(.3,Math.hypot(px-s*ux,py-s*uy,pz-s*uz));
  const a1=Math.atan2(-s,d),a2=Math.atan2(len-s,d);
  const Q=r.Ech/len*(r.vis||SK.light.vis)*SK.light.lmPerW;   // (Arc flash) a record's own visible share, a copper arc's far more
  H+=Q/(4*Math.PI*d)*(Math.sin(a2)-Math.sin(a1));
 }
 return H/SK.light.eye;
}
P.strokeLux=function(p     ){return strokeLux(this,p);};
const baseLux=P.luxAt;
if(baseLux)P.luxAt=function(p     ,skipFlares     ){const b=baseLux.call(this,p,skipFlares);return this.strokes&&this.strokes.length?b+strokeLux(this,p):b;};
const baseLocal=P.hasLocalLight;
if(baseLocal)P.hasLocalLight=function(){const L=this.strokes;if(L&&L.length&&L[L.length-1].t>=this.time-SK.light.look)return true;return baseLocal.call(this);};

/* ---- the field: sferics on the radio ----------------------------------------------------------------------------- */
/* Each pulse is a fast current along a straight wire of plasma: a small spark transmitter (Marconi's first sets were
   spark gaps). Far from it, the field it radiates is E(f) = mu0 L I f-shaped: flat at mu0 L I / (2 pi r) per hertz up to
   the corner its rise time sets, 1/(2 pi tau_r), and falling as 1/f above it. Its pulses come at a rate nu; their
   power density in any receiver's band is 2 nu |E(f)|^2, which ITU-R P.372's relation for a short monopole turns into
   a noise factor over kT0: Fa = 10 log10(S) + 215.5 - 20 log10(f MHz). One source on the radio's own noise list
   (radio.ts LOCAL_NOISE): AM and HF sets hear a crash on every pulse, a VHF set some way off a crackle. */
SK.emf={rise:50e-9,near:5,window:1.5};
let SIMNOW     =null;
function sferics(E     ,fMHz        ,t     ){
 const sim=SIMNOW;if(!sim||!sim.strokes||!sim.strokes.length||!E||E.x==null)return-Infinity;
 const tn=t!=null&&isFinite(t)&&t<=sim.time+1?t:sim.time,t0=tn-SK.emf.window,f=fMHz*1e6;
 let S2=0;
 for(let i=sim.strokes.length-1;i>=0;i--){const r=sim.strokes[i];if(r.t<t0)break;if(r.t>tn||!(r.I>0))continue;
  const mx=(r.ax+r.bx)/2,my=(r.ay+r.by)/2,d=Math.max(SK.emf.near,Math.hypot(E.x-mx,E.y-my));
  /* (Lightning strikes) each record's own rise: a hall stroke's 50 ns, lightning's microseconds (its spectrum turns down far lower) */
  const fc=1/(2*Math.PI*(r.rise||SK.emf.rise));
  /* (Under a roof) a screen between the receiver and the record (hall-roof.ts: a steel hall's skin), in dB */
  const Ef=4e-7*Math.PI*r.L*r.I/(2*Math.PI*d)*Math.min(1,fc/f)*(SK.screen?Math.pow(10,-SK.screen(sim,E,r)/20):1);
  S2+=Ef*Ef;
 }
 if(!(S2>0))return-Infinity;
 return 10*Math.log10(2*S2/SK.emf.window)+215.5-20*Math.log10(fMHz);
}
P.strokeSferics=function(E     ,fMHz        ){SIMNOW=this;return sferics(E,fMHz,this.time);};
/* What a receiver at rx (a G90-class HF set: tuned to fMHz, a bandwidth bwHz, its own noise as Fa over kT0) can take out
   of the strokes since t0: each burst it heard, as the burst's own numbers would give them to a careful listener.
   - heard: a pulse through a filter of bandwidth B peaks at about |E(f)| 2B, against the noise E_n in B (ITU-R P.372:
     E_n = Fa + 20 log f + 10 log B - 95.5 dB(uV/m)); its signal-to-noise falls 20 dB for every tenfold distance.
   - when, how many, how fast: the crashes' own times (80 a second is a carbine's STUN, 20 its custody cousin); a burst
     cut short is a shooter who let go or whose mark went down.
   - how strong: E is mu0 L I over 2 pi d, so with a carbine's usual L I the strength gives the range (a weak bank or a
     short channel reads as further off: the listener's error, not the battle's).
   - which way: a small loop's null turned onto it (the bearing itself, from north, the battle being x east and y
     south; a careful operator holds it to a few degrees).
   FLASH puts no current anywhere and is not heard at all. */
P.strokeIntercept=function(rx     ,fMHz        ,t0        ,opts      ){
 const o=opts||{},B=o.bwHz||2700,Fa=o.Fa!=null?o.Fa:40,f=fMHz*1e6,fc0=1/(2*Math.PI*SK.emf.rise);
 const En=Math.pow(10,(Fa+20*Math.log10(fMHz)+10*Math.log10(B)-95.5)/20)*1e-6;
 const LI=o.LI||14*24,bursts=new Map();
 for(const r of this.strokes||[]){
  if(r.t<t0||r.kind==='flash'||!(r.I>0))continue;
  const mx=(r.ax+r.bx)/2,my=(r.ay+r.by)/2,d=Math.max(SK.emf.near,Math.hypot(mx-rx.x,my-rx.y));
  /* (Lightning strikes) lightning's own rise, and its strokes come through the channel's foot (where it met the ground) */
  const fc=r.rise?1/(2*Math.PI*r.rise):fc0;
  const Ef=4e-7*Math.PI*r.L*r.I/(2*Math.PI*d)*Math.min(1,fc/f)*(SK.screen?Math.pow(10,-SK.screen(this,rx,r)/20):1),pk=Ef*2*B,snr=20*Math.log10(pk/En);
  if(snr<6)continue;
  const k=r.kind==='lightning'?'L:'+r.flash:r.owner+':'+r.burst;let b=bursts.get(k);
  if(!b){b={owner:r.owner,team:r.team,start:r.t,end:r.t,n:0,snr:0,pk:0,brg:Math.atan2(my-rx.y,mx-rx.x),d,sky:r.kind==='lightning'};bursts.set(k,b);}
  b.n++;b.end=r.t;b.snr=Math.max(b.snr,snr);b.pk=Math.max(b.pk,pk);
 }
 const out       =[];
 for(const b of bursts.values()){
  const rate=b.n>1?(b.n-1)/Math.max(1e-6,b.end-b.start):0;
  const est=4e-7*Math.PI*LI/(2*Math.PI)*Math.min(1,fc0/f)*2*B/b.pk;   // the range a carbine's usual pulse would be at
  out.push({start:b.start,pulses:b.n,rate:Math.round(rate),as:b.sky?'lightning':rate>50?'carbine STUN':rate>12?'custody stunner':b.n===1?'single pulse':'slow burst',
   snr:Math.round(b.snr),rangeEst:Math.round(est),rangeTrue:Math.round(b.d),bearing:Math.round(((90+b.brg*180/Math.PI)%360+360)%360),owner:b.owner,team:b.team});
 }
 return out.sort((a     ,b     )=>a.start-b.start);
};
/* S.radio first: in the page comms-ui takes window.CinderRadio for its voice queue */
{const R     =S.radio||(globalThis       ).CinderRadio,LN=R&&R.localNoise;if(LN&&!LN.includes(sferics)){(sferics       ).key='strokes';LN.push(sferics);}}

/* ---- the men's ears ------------------------------------------------------------------------------------------------ */
/* What the battle's men hear (sound-level.ts): a stroke's crack at a metre (lab sparks of about a joule: 136-139 dB peak at
   1 m; taken a little under, EST) and the charger's whine (a camera flash charging, EST). With a level, a stroke is heard,
   located, startles and masks words as any report does. */
SK.voice={L1:128,whine:55};
const baseLevel=P.soundSourceLevel;
if(baseLevel)P.soundSourceLevel=function(type     ,p     ){
 if(type==='stroke'||type==='strokeCharge'||type==='laserflash'){if(!p)return null;const indoor=!!(p.indoor!=null?p.indoor:this.indoors&&this.indoors(p));return{kind:type,L1:type==='stroke'?SK.voice.L1:type==='laserflash'?SK.flash.L1:SK.voice.whine,indoor};}
 return baseLevel.call(this,type,p);
};

/* ---- counts --------------------------------------------------------------------------------------------------------------- */
P.strokeStats=function(){return this._strokeStats||(this._strokeStats={bursts:0,pulses:0,byKind:{},friends:0});};
/* The strokes still in the air's memory (SK.keep): the light, the eye and the page read them. */
P.strokesSince=function(t        ){const L=this.strokes||[];let i=L.length;while(i>0&&L[i-1].t>=t)i--;return L.slice(i);};

if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'stroke.burst',
 reads:['units.position','units.weapon'],writes:['units.strokeBurst','units.strokeBank','strokes'],
 phase:'end',
 when:(sim     )=>SK.on===true,
 run(sim     ,dt     ){
  SIMNOW=sim;
  bankStep(sim,dt);
  for(const u of sim.units)if(u.strokeBurst)burstStep(sim,u,sim.time);
  const L=sim.strokes;if(L&&L.length&&L[0].t<sim.time-SK.keep){let i=0;while(i<L.length&&L[i].t<sim.time-SK.keep)i++;L.splice(0,i);}
 }
});
})();
