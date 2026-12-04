/* GENERATED from src/police-arms.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 (First Night), area C — what the police carry, as data, and the less-lethal tools as acts
   (LIVING-PLAN §8.3 C; precinct.md §2.6; research: design-work/precinct/police §1-2, §7).

   THE GUNS (S.weaponProfiles; ballistics in the published band, handling as every profile in the game is):
     glock17     the duty pistol: 9 mm, 8.0 g at about 360 m/s (EST), about 520 J; 17 rounds (Glock; SAPD-309); singles
                 and pairs only (cyclic null: fire-modes.js). Its report is a pistol's.
     ar15p       the patrol rifle: 5.56 mm, 4.0 g at about 900 m/s from a 16-inch barrel (EST); magazines downloaded to
                 28 (Madison, SAPD); semi-automatic. In the car, chamber empty, until somebody goes and gets it.
     r870        the pump shotgun: nine 00 pellets of about 3.5 g at about 404 m/s, about 285 J each (Federal F127; mass by
                 geometry, kits notes §3.4); 4 in the tube and 1 chambered, 6 on the side-saddle; the pump cycles in
                 0.6-0.8 s (EST, trained). Each pellet is its own projectile with its own mass (arsenal.js, area A's fix).
     hunting308  a townsman's deer rifle: .308, 9.8 g at about 820 m/s (EST), 4 in the magazine. For the town's own guns.
   `report` says what the shot sounds like (pistol, rifle, shotgun), which is what the infected hear and what a man
   near it flinches at (line-of-fire.js and malfunctions.js read it, with the switch on).

   THE LESS-LETHAL TOOLS (acts, not projectiles):
     TASER       two probes at an 8 degree spread, roughly a foot of separation per seven feet (San Diego PD policy 1.07);
                 cartridges reach 15, 21 and 25 ft (Axon; LASD 2023): 4.6, 6.4 and 7.6 m. Muscle lockout only if both
                 probes land on the body at least 10 cm apart (EST) and neither is stopped by thick clothing (a winter
                 coat stops a probe with p .25, EST). One 5 s cycle. It works on the infected (FICTION: their motor
                 nerves work, since they move): the lockout puts both legs and both arms at nothing, so it falls (area A's
                 P.taserCycle when it is there; here, a fall and five seconds down), and then it gets up. LAPD's 53 %
                 effectiveness against people (LAist 2016) is not fitted; misses come from the probes.
     OC          a stream of 3-5 m (EST). Against men it disables most (156 of 174, NIJ NCJ 162358); against the infected,
                 nothing (FICTION: no pain).
     baton       an expandable baton (melee.js arms): blunt, its reach and the arm's, its mass about 0.5 kg (EST).

   THE LONG GUN is fetched (police-cars.js has the trunk): the officer re-equips with it and his duty pistol becomes his
   sidearm, with its own magazines (combat-options.js slots; this file keeps each gun's magazines with it).

   The switch is S.policeModel.on (police.js). The profiles are data: an entry nobody's role names changes no battle. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const W=S.weaponProfiles,POLICE=S.policeModel;

Object.assign(W,{
 glock17:{name:'Glock 17 duty pistol',caliber:'9×19 mm',mass:.008,drag:.0031,speed:360,range:50,cyclic:null,magazine:17,reserve:34,
  reload:2,spread:2.1,aim:.24,burst:1,pause:.36,move:1,sound:'m9_9mm',report:'pistol',police:true},
 ar15p:{name:'AR-15 patrol rifle',caliber:'5.56×45 mm',mass:.004,drag:.00135,speed:900,range:300,cyclic:null,magazine:28,reserve:28,
  reload:3,spread:1.1,aim:.65,burst:1,pause:.5,move:1,sound:'m4a1_556',report:'rifle',police:true},
 r870:{name:'Remington 870 pump shotgun',caliber:'12 gauge 00 buckshot',mass:.0035,drag:.0072,speed:404,range:45,cyclic:null,magazine:5,reserve:6,
  reload:4.8,spread:1,aim:.3,burst:1,pause:.7,move:1,sound:'shotgun_12',pellets:9,pattern:1.5,report:'shotgun',police:true,
  note:'Pump: each shell chambered by hand. Nine pellets, each with its own energy.'},
 hunting308:{name:'.308 hunting rifle',caliber:'7.62×51 mm',mass:.0098,drag:.001,speed:820,range:400,cyclic:null,magazine:4,reserve:16,
  reload:4.5,spread:.6,aim:1.2,burst:1,pause:1.6,move:.95,sound:'m110_762',report:'rifle'}
});

/* ---- the TASER ------------------------------------------------------------------------------------------------------ */
const TASER     ={
 ranges:[4.6,6.4,7.6],       // m: 15, 21 and 25 ft cartridges (Axon; LASD 2023); patrol carries the 25 ft
 range:7.6,least:1.2,        // closer than this the probes have no spread to speak of: a drive stun, which locks nothing
 spread:8*Math.PI/180,       // radians between the probes (San Diego PD 1.07)
 minSep:.1,                  // m between the probes for a lockout (EST)
 cycle:5,                    // s, one trigger pull
 draw:1.4,                   // s to holster or hand off the pistol and bring the TASER up (EST)
 coat:.25,                   // a probe stopped by a winter coat (EST); a summer night is shirtsleeves
 body:{stand:1.7,crouch:1.15,prone:.35},   // the height of the target a probe can land in, by posture (m)
 width:.42
};
S.taserModel=TASER;
const OC={reach:[3,5],infected:0};
S.ocModel=OC;

/* Fire the TASER at a target: both probes from his own hands (his own spread, as a shot would be: sim.js `shoot`),
   the separation from the spread, a coat for each probe, then the lockout. Returns {fired, hit, lockout, why}. */
P.taserFire=function(u     ,t     ){
 const T=u&&u.police&&u.police.taser;
 if(!POLICE.on||!T||!(T.cartridges>0)||!t||!t.alive)return{fired:false,why:'no cartridge'};
 const d=dist(u,t);
 if(d>TASER.range)return{fired:false,why:'out of range'};
 T.cartridges--;T.firedAt=this.time;
 const st=this.stats.taser||(this.stats.taser={fired:0,hits:0,lockouts:0,misses:0,rose:0,uses:[]});
 st.fired++;st.uses.push({t:Math.round(this.time),th:this.lesson?Math.round(this.lesson(u,'head')*100)/100:null});
 this.sound?.('taser',{x:u.x,y:u.y});
 /* (Probes) the probes flown on his aim, landed where his body and his clothes are, and the circuit made if the pulse can
    cross to his skin (probes.ts): its current, not a rule, puts him down. The dice below are the old way, its switch off. */
 if(S.probesModel&&S.probesModel.on===true&&this.probesFire){
  const r=this.probesFire(u,t);
  t.taserTried=(t.taserTried||0)+1;
  if(!r.hit||!r.lockout){t.taserDone=true;this.policeLog?.('TASER',u,(r.why||'no lockout')+' at '+d.toFixed(1)+' m');return{fired:true,hit:!!r.hit,lockout:false,why:r.why||'no lockout'};}
  t.taserUntil=this.time+TASER.cycle;t.taserBy=u.id;
  this.livingAt?.(this.time+TASER.cycle,'taserRise',t.id,u.id);
  this.policeLog?.('TASER',u,'both probes in at '+d.toFixed(1)+' m, '+Math.round(r.circuit.spread*100)+' cm apart: it goes down');
  return{fired:true,hit:true,lockout:true,why:null};
 }
 /* Where each probe goes: the aim point (the middle of the body) moved by his hands, the bottom probe 8 degrees below
    the top. */
 const s=(this.expectedSpread?this.expectedSpread(u,t):.03)*(.9+.2*this.random());
 const H=TASER.body[t.posture]||TASER.body.stand,sep=d*CinderDMath.tan(TASER.spread);
 const err=()=>(this.random()*2-1)*s*d;
 const topY=H*.7+err(),botY=topY-sep,x1=err(),x2=x1+err()*.35;
 const onBody=(y     ,x     )=>y>0&&y<H&&Math.abs(x)<TASER.width/2;
 const coat=(this.weather==='SNOWFALL'||this.environment==='winter')?TASER.coat:0;
 const top=onBody(topY,x1)&&this.random()>=coat,bottom=onBody(botY,x2)&&this.random()>=coat;
 let why;
 if(!top&&!bottom){st.misses++;why='both probes missed';}
 else if(!top||!bottom){why='one probe missed';}
 else if(sep<TASER.minSep||d<TASER.least){why='the probes too close together';}
 const hit=top&&bottom;
 if(hit)st.hits++;
 /* Tried: what comes of it is what the officers go on (police-know.js: the gun once it has been tried and it comes on). */
 t.taserTried=(t.taserTried||0)+1;
 if(!hit||why){t.taserDone=true;this.policeLog?.('TASER',u,why+' at '+d.toFixed(1)+' m (s '+s.toFixed(3)+', '+(t.posture)+(t.path&&t.path.length?', moving':'')+(u.path&&u.path.length?', he was moving':'')+')');return{fired:true,hit:false,lockout:false,why};}
 /* The lockout: area A's balance model when it is there; otherwise down for one cycle. */
 let locked=false;
 /* zbody.js's P.taserCycle(u, probes) counts the probes in: both are (a circuit), and the gap between them is checked above. */
 if(typeof this.taserCycle==='function')locked=!!this.taserCycle(t,2);
 else{
  locked=true;
  t.path=[];t.posture='prone';t.staggerUntil=this.time+TASER.cycle;
  if(t.zs)t.zs.lockedUntil=this.time+TASER.cycle;
 }
 if(locked){
  st.lockouts++;t.taserUntil=this.time+TASER.cycle;t.taserBy=u.id;
  /* Five seconds on, it gets up: what those watching make of that is beliefs.js's (police-know.js). */
  this.livingAt?.(this.time+TASER.cycle,'taserRise',t.id,u.id);
 }
 this.policeLog?.('TASER',u,locked?'both probes in at '+d.toFixed(1)+' m: it goes down':'probes in, no lockout');
 return{fired:true,hit:true,lockout:locked,why:locked?null:'no lockout'};
};
/* A cycle that has run out: the figure is free to get up, and (for the stand-in) stands. */
if(S.livingOn)S.livingOn('taserRise',function(           ev     ){
 const t=this.unitById(ev.a);
 if(!t||!t.alive)return;
 if(typeof this.taserCycle!=='function'&&t.zombie&&(this.postureWant?this.postureWant(t):t.posture)==='prone'&&!t.zcrawl&&!(S.zombieTypes[t.zombie]&&S.zombieTypes[t.zombie].prone))t.posture='stand';
 t.taserDone=true;
 const st=this.stats.taser;if(st)st.rose++;
 this.onTaserRise?.(t,ev.b);
});

/* OC: nothing on the infected (FICTION); the stream is noise and a cloud. Returns whether it did anything. */
P.ocSpray=function(u     ,t     ){
 if(!POLICE.on||!u||!u.police||!(u.police.oc>0)||!t)return false;
 const d=dist(u,t);if(d>OC.reach[1])return false;
 u.police.oc--;
 const st=this.stats.oc||(this.stats.oc={used:0,effect:0});st.used++;
 const effect=!t.zombie;
 if(effect)st.effect++;
 this.policeLog?.('OC',u,effect?'pepper spray in the face':'pepper spray: it does not even blink');
 return effect;
};

/* ---- the baton (melee.js) ------------------------------------------------------------------------------------------- */
if(S.meleeArms&&!S.meleeArms.baton)
 S.meleeArms.baton={label:'Expandable baton',reach:.75,speed:1.25,force:.8,edge:0,stagger:.6,tire:.055,
  regions:{arms:.45,chest:.22,abdomen:.18,brain:.15}};

/* ---- the long gun, and the pistol as his sidearm -------------------------------------------------------------------- */
/* An officer at his car's trunk takes the long gun it carries: the pistol, with its own magazines, becomes his sidearm
   (combat-options.js), and he has the rifle's two magazines or the shotgun's tube and side-saddle. */
P.policeArmUp=function(u     ,gun     ){
 if(!POLICE.on||!u||!u.police||!W[gun])return false;
 const w=W[gun];
 /* The pistol, as it is, into the holster. */
 if(u.activeSlot==='secondary'&&u.primaryWeapon)this.switchWeapon(u,'primary');
 const pistol={weapon:u.weapon,weaponId:u.weaponId,rounds:u.rounds,reserveRounds:u.reserveRounds,reloadUntil:0,cooldown:0,stowedAt:this.time,
  magazines:u.magazines,spareMagazines:u.spareMagazines||[]};
 u.weapon=gun==='r870'?'SHOTGUN':'RIFLE';
 u.weaponId=null;
 if(!this.equipWeapon(u,gun)){u.weapon=pistol.weapon;this.equipWeapon(u,pistol.weaponId);Object.assign(u,{rounds:pistol.rounds,magazines:pistol.magazines});return false;}
 if(gun==='r870'){u.rounds=w.magazine;u.magazines=[{rounds:5,size:5},{rounds:1,size:5}];}
 else{u.rounds=w.magazine;u.magazines=[{rounds:w.magazine,size:w.magazine}];}
 u.spareMagazines=[];
 this.syncReserve?.(u);
 u.sidearm=pistol;u.activeSlot='primary';u.primaryWeapon=null;
 u.meleeArm='butt';
 u.police.longGun=gun;
 u.aimTarget=null;u.burstRemaining=0;u.cooldown=Math.max(u.cooldown||0,.8);
 return true;
};
/* Each gun keeps its own magazines when he changes between them: an officer's pistol is not reloaded from his rifle's
   pouch. */
const baseSwitch=P.switchWeapon;
if(baseSwitch)P.switchWeapon=function(u     ,slot     ){
 if(!POLICE.on||!u||!u.police)return baseSwitch.call(this,u,slot);
 const mags=u.magazines,spare=u.spareMagazines,from=u.activeSlot;
 const next=slot==='primary'?u.primaryWeapon:u.sidearm;
 const nextMags=next&&next.magazines,nextSpare=next&&next.spareMagazines;
 const ok=baseSwitch.call(this,u,slot);
 if(!ok)return ok;
 /* The gun put away (the snapshot combat-options.js has just made) keeps its pouch; the gun taken up brings its own. */
 const stowed=from==='primary'?u.primaryWeapon:u.sidearm;
 if(stowed){stowed.magazines=mags;stowed.spareMagazines=spare;}
 u.magazines=nextMags||[];u.spareMagazines=nextSpare||[];
 this.syncReserve?.(u);
 return ok;
};
})();
