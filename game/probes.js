/* GENERATED from src/probes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The probes — the TASER on the battle's own discharge (stroke.ts records, current.ts's man, rhythm.ts's heart).

   WHAT IT WAS. police-arms.ts drew where the two probes landed on its dice, a winter coat stopped each one time in four,
   and both in at least 10 cm apart put the man down for five seconds by a rule. No current went anywhere: not through his
   muscles, not near his heart, not on anybody's radio.

   THE CARTRIDGE (the patrol's 25 ft, an X26-class weapon): two probes leave at 55 m/s, the top one along the line he lays,
   the bottom one 8 degrees under it (San Diego PD 1.07: a foot of spread for every seven feet), each on its own wire 7.6 m
   long, each with a barb 9 mm long (the standard probe).

   WHERE THEY LAND. Each probe's line from his hands, with his own error laid on it as a shot's is (the battle's spread),
   falls 8 cm over 7 m, and is met by whatever comes first along it: a man's own body boxes (wounds.ts bodyVolumes, his
   region), a wall, the ground. The spread between the two is where they landed, not a number.

   WHAT IS BETWEEN A BARB AND HIS SKIN. Where it landed: a summer shirt or trousers, a couple of millimetres; in winter his
   coat, his own 15 to 40 mm of it (seeded by his name, as his other variation is); and on his trunk his carrier where he
   wears one (body-armour.ts: its stack, 3.5 cm with plates in, the cummerbund at his sides). A barb that does not reach the
   skin leaves an air gap, and a pulse crosses both gaps only if together they are under 5 cm (a 50 kV source across a
   point to skin, about 1 MV a metre, EST; Axon's "two inches of clothing combined"). Then it arcs: a blue spark at the
   probe on every pulse.

   THE CIRCUIT: 19 pulses a second for the five-second cycle, each a regulated 100 uC (X26) between the probes through what
   lies between them, given to current.ts strokeDose as a path of its own:
   - his muscles: a pulse of more than 20 uC along the long muscles locks them (current.ts). Between probes close together
     only the muscle between them is in the path, so the share of the long muscles it reaches grows with the spread: none
     at 5 cm, all of it at 30 (EST, after Axon's four-inch minimum): close together it is pain and no lockout, a drive
     stun's. Both probes in one arm lock that arm only: he cannot hold a weapon, and stands.
   - his heart: the current spreads from a probe, its density falling as the square of the distance, so the heart takes
     (3 cm / d)^2 of the path's charge (EST, after the swine studies: fibrillation with a probe within a few centimetres of
     the heart), d from the nearer probe to his heart under his chest wall (thinner on a thin man). Each pulse meets his
     own beat at its own moment (rhythm.ts), so a probe over the heart of a thin, frightened man is the dangerous one,
     and no other is.
   - his head: a probe in his face or head puts the current through it (phosphenes; current.ts's seizure needs far more).
   The infected (FICTION: their motor nerves work, since they move) lock as men do and go down by their own body
   (zbody.ts taserCycle); nothing reaches a heart that the fiction keeps going.

   ONE WORLD. Every pulse is a record on sim.strokes (kind 'taser'): the radios hear the wires' clicks as sferics, a set
   near one hears 19 a second, the page draws the wires and the arcs. The officer's drill (bring-in.ts) cycles the trigger
   again through the same probes while the wires hold. */
(function(){
'use strict';
const {Simulation:S,segmentBox,clamp}=CinderSim,P=S.prototype,DM=CinderDMath;
const PR     ={
 on:true,
 speed:55,                 // m/s (Axon X26: 160 ft/s)
 angle:8*Math.PI/180,      // the bottom probe under the top
 wire:7.6,                 // m: the 25 ft cartridge's wires
 barb:.009,                // m: the standard probe's barb
 arc:.05,                  // m of air the pulse crosses in all (EST)
 hz:19,cycle:5,q:100e-6,   // pulses a second, s, C a pulse (X26)
 peak:2,                   // A at a pulse's peak (a 600 ohm load: some 1.2 kV)
 cloth:{summer:.0015,mild:.003,coat:[.015,.04]},   // m between barb and skin: a shirt, a jacket, his own coat
 spread:[.05,.3],          // m: the spread from which the long muscles are in the path, and at which all of them are
 heart:{d0:.03,cap:1.6,wall:[.015,.04]}            // m; the most of the path's charge at the heart; chest wall thin to thick
};
S.probesModel=PR;
if(S.soldierShape)S.soldierShape.fields.push('_taser');
const fnv=(s        )=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const unit=(h        )=>((h>>>0)%1000003)/1000003;
const nameOf=(sim     ,u     )=>{const p=sim.ensurePerson?sim.ensurePerson(u):null;return(p&&p.name)||String(u.id);};
const cold=(sim     )=>sim.environment==='winter'||sim.weather==='SNOWFALL'||!!(sim.biome&&/winter|snow/.test(String(sim.biome.key||sim.biome)));
/* What lies between a barb landing on region `reg` of u (facing `side`: 'front', 'back' or 'side') and his skin. */
function clothAt(sim     ,u     ,reg        ,side        ){
 let t=reg==='brain'?0:cold(sim)&&reg!=='legs'?PR.cloth.coat[0]+(PR.cloth.coat[1]-PR.cloth.coat[0])*unit(fnv(nameOf(sim,u)+'|coat')):sim.timeOfDay==='night'?PR.cloth.mild:PR.cloth.summer;
 let armour=false;
 if((reg==='chest'||reg==='abdomen')&&S.carrierWorn){
  const CW=S.carrierWorn(u,sim,null,true),CD=CW===true&&S.carrierStd?S.carrierStd():CW;
  if(CD&&typeof CD==='object'){const k=side==='side'?CD.cumber:side==='back'?CD.back:CD.front;if(k>0){t+=k;armour=CD.plates&&side!=='side';}}
 }
 return{t,armour};
}
/* Where his heart is, in the battle's frame: under his chest wall, a little to his left of his middle, a third of the way
   down his chest box. */
function heartOf(sim     ,u     ,chest     ){
 const b=sim.bodyOf?sim.bodyOf(u):null,bmi=b&&b.mass&&b.stature?b.mass/(b.stature*b.stature):24;
 const wall=clamp(PR.heart.wall[0]+(bmi-19)/14*(PR.heart.wall[1]-PR.heart.wall[0]),PR.heart.wall[0],PR.heart.wall[1]);
 const a=u.facing??u.angle??0,fx=DM.cos(a),fy=DM.sin(a),lx=fy,ly=-fx;   // his front, and his left
 const half=(chest.w||.24)/2;   // the box's w is along his facing (his depth), d across him
 return{x:chest.x+fx*(half-wall-.03)+lx*.03,y:chest.y+fy*(half-wall-.03)+ly*.03,z:chest.z+chest.h*.62,wall};
}
/* One probe's flight: from `a` along `d` (unit), falling as it goes, to the first thing it meets within the wire. */
function fly(sim     ,a     ,d     ,shooter     ,target      ){
 const L=PR.wire,tf=L/PR.speed,drop=.5*9.81*tf*tf;
 const b={x:a.x+d.x*L,y:a.y+d.y*L,z:a.z+d.z*L-drop};
 let best     =null;
 const r=sim.ray?sim.ray(a,b,null):null;
 if(r)best={kind:r.o&&r.o.terrain?'ground':'thing',t:r.t};
 const near=sim.menAlong?sim.menAlong(a.x,a.y,b.x,b.y,2,NEAR):null,us=sim.units,list=near||us.map((_     ,i        )=>i);
 /* the man aimed at as well as whoever the men's index finds along the line (one put down this step is not in it yet) */
 const cand       =[];for(let q=0;q<list.length;q++)cand.push(us[list[q]]);
 if(target&&!cand.includes(target))cand.push(target);
 for(const m of cand){
  if(!m||m===shooter||m.editorRemoved||m.vehicle||m.dead&&!m.zombie)continue;
  for(const box of sim.bodyVolumes(m)){const h=segmentBox(a,b,box);if(h&&(!best||h.t<best.t))best={kind:'man',t:h.t,u:m,region:box.region,box};}
 }
 if(!best)return{kind:'air'};
 best.x=a.x+(b.x-a.x)*best.t;best.y=a.y+(b.y-a.y)*best.t;best.z=a.z+(b.z-a.z)*best.t;
 return best;
}
const NEAR       =[];
/* which face of him it came in on, by its line against the way he faces */
function sideOf(u     ,d     ){
 const a=u.facing??u.angle??0,c=-(d.x*DM.cos(a)+d.y*DM.sin(a))/(Math.hypot(d.x,d.y)||1);
 return c>.35?'front':c<-.35?'back':'side';
}

/* ---- the pull ---------------------------------------------------------------------------------------------------- */
/* Both probes from his hands (his own spread, as a shot's: sim.js shoot), flown, landed, and the circuit made if it can be.
   Returns what police-arms.ts's taserFire returned: {fired, hit, lockout, why}, and the circuit on the man. */
P.probesFire=function(u     ,t     ){
 const T=u&&u.police&&u.police.taser;
 const g=this.heightAt?this.heightAt(u.x,u.y)||0:0;
 const a={x:u.x,y:u.y,z:g+(u.posture==='crouch'?.95:1.3)};
 const boxes=this.bodyVolumes(t)||[],chest=boxes.find((b     )=>b.region==='chest')||{x:t.x,y:t.y,z:(this.heightAt?this.heightAt(t.x,t.y)||0:0)+1,h:.4};
 /* He aims the pair, as he is taught: the two probes' middle on the middle of the man, so the top one goes up by half the
    spread he expects at this range (a foot for every seven), held under his collarbones; close in that is his chest. */
 let lo=Infinity,hi=-Infinity;for(const b of boxes){lo=Math.min(lo,b.z);hi=Math.max(hi,b.z+b.h);}
 if(!isFinite(lo)){lo=chest.z-.8;hi=chest.z+chest.h+.3;}
 const dist0=Math.hypot(chest.x-a.x,chest.y-a.y),half=dist0*Math.tan(PR.angle)/2,top=chest.z+chest.h*.85;
 const aim={x:chest.x,y:chest.y,z:Math.min(top,Math.max(chest.z+chest.h*.5,(lo+hi)/2+half))};
 const s=(this.expectedSpread?this.expectedSpread(u,t):.03)*(.9+.2*this.random());
 const yaw=DM.atan2(aim.y-a.y,aim.x-a.x)+(this.random()*2-1)*s,dh=Math.hypot(aim.x-a.x,aim.y-a.y)||1;
 const pit=Math.atan2(aim.z-a.z,dh)+(this.random()*2-1)*s;
 const dirOf=(y        ,p        )=>{const c=DM.cos(p);return{x:DM.cos(y)*c,y:DM.sin(y)*c,z:DM.sin(p)};};
 const dA=dirOf(yaw,pit),dB=dirOf(yaw+(this.random()*2-1)*s*.35,pit-PR.angle+(this.random()*2-1)*s*.35);
 const A=fly(this,a,dA,u,t),B=fly(this,a,dB,u,t);
 const st=this.stats.taser||(this.stats.taser={fired:0,hits:0,lockouts:0,misses:0,rose:0,uses:[]});
 const onHim=(p     )=>p.kind==='man'&&p.u===t;
 if(!onHim(A)&&!onHim(B)){st.misses++;return{fired:true,hit:false,lockout:false,why:'both probes missed'+(A.kind==='man'||B.kind==='man'?' him (one in somebody else)':'')};}
 if(!onHim(A)||!onHim(B))return{fired:true,hit:false,lockout:false,why:'one probe missed'};
 st.hits++;
 const cA=clothAt(this,t,A.region,sideOf(t,dA)),cB=clothAt(this,t,B.region,sideOf(t,dB));
 /* a barb on a plate is on a plate: an arc does not go through ceramic or steel, and round its edge is too far */
 const gA=cA.armour?Infinity:Math.max(0,cA.t-PR.barb),gB=cB.armour?Infinity:Math.max(0,cB.t-PR.barb),spread=Math.hypot(A.x-B.x,A.y-B.y,A.z-B.z);
 if(cA.armour||cB.armour)return{fired:true,hit:true,lockout:false,why:'no circuit: a probe on the plate of his carrier'};
 if(gA+gB>PR.arc)return{fired:true,hit:true,lockout:false,why:'no circuit: '+Math.round((gA+gB)*1000)+' mm of clothes between the barbs and his skin'};
 /* the path between them */
 const sameArm=A.region==='arms'&&B.region==='arms'&&Math.hypot(A.x-B.x,A.y-B.y)<.35;
 const m=clamp((spread-PR.spread[0])/(PR.spread[1]-PR.spread[0]),0,1);
 const H=heartOf(this,t,chest);
 const front=(p     ,c     )=>(p.region==='chest'||p.region==='abdomen')&&sideOf(t,p===A?dA:dB)==='front'&&!c.armour;
 let dHeart=Infinity;
 for(const [p,c] of [[A,cA],[B,cB]]         )if(front(p,c))dHeart=Math.min(dHeart,Math.hypot(p.x-H.x,p.y-H.y,p.z-H.z));
 const F=t.zombie?0:Math.min(PR.heart.cap,Math.pow(PR.heart.d0/Math.max(.005,dHeart),2));
 const head=A.region==='brain'||B.region==='brain'?1:0;
 const L={head,heart:F>0?1:0,F:F||0,muscle:sameArm?1:m,lock:sameArm?'arm':'all',
  path:'between the probes ('+A.region+' and '+B.region+', '+Math.round(spread*100)+' cm apart'+(isFinite(dHeart)?', '+Math.round(dHeart*100)+' cm from his heart':'')+')'};
 const lockout=!sameArm&&PR.q*L.muscle>=(S.currentModel?S.currentModel.nmi:20e-6);
 t._taser={by:u.id,t0:this.time,k:0,n:Math.round(PR.cycle*PR.hz),L,gA,gB,spread,dHeart,
  A:{dx:A.x-t.x,dy:A.y-t.y,z:A.z-(this.heightAt?this.heightAt(t.x,t.y)||0:0),region:A.region},B:{dx:B.x-t.x,dy:B.y-t.y,z:B.z-(this.heightAt?this.heightAt(t.x,t.y)||0:0),region:B.region},
  posture:t.posture,hand:{x:a.x,y:a.y,z:a.z},lockout};
 if(lockout)st.lockouts++;
 cycle(this,t,this.time);
 return{fired:true,hit:true,lockout,why:lockout?null:sameArm?'both probes in one arm: that arm locked':'the probes '+Math.round(spread*100)+' cm apart: pain, no lockout',circuit:t._taser};
};
/* Another cycle through the same probes, while the wires hold (bring-in.ts's recycle). */
P.taserRecycle=function(t     ){
 const C=t&&t._taser;if(!C||C.gone)return false;
 const u=this.unitById?this.unitById(C.by):null;
 if(!u||u.dead||Math.hypot(u.x-t.x,u.y-t.y)>PR.wire){C.gone=true;return false;}
 C.t0=this.time;C.k=0;
 cycle(this,t,this.time);
 return true;
};

/* ---- the cycle, pulse by pulse ------------------------------------------------------------------------------------- */
function cycle(sim     ,t     ,until        ){
 const C=t._taser;if(!C||C.gone)return;
 const by=sim.unitById?sim.unitById(C.by):null;
 while(C.k<C.n&&C.t0+C.k/PR.hz<=until+1e-9){
  /* the wires part if he gets further off than they are long */
  if(!by||by.dead||Math.hypot(by.x-t.x,by.y-t.y)>PR.wire||t.dead&&!t.zombie){C.gone=true;break;}
  pulse(sim,t,C,C.t0+C.k/PR.hz);
  C.k++;
 }
 if(C.k>=C.n)C.done=true;
}
function pulse(sim     ,t     ,C     ,at        ){
 const g=sim.heightAt?sim.heightAt(t.x,t.y)||0:0;
 const rec     ={kind:'taser',t:at,owner:C.by,team:(sim.unitById?sim.unitById(C.by):null)?.team,ax:t.x+C.A.dx,ay:t.y+C.A.dy,az:g+C.A.z,bx:t.x+C.B.dx,by:t.y+C.B.dy,bz:g+C.B.z,
  L:PR.wire,q:PR.q,I:PR.peak,tau:PR.q/PR.peak,V:PR.peak*600,E:PR.q*PR.peak*600,Ech:0,Eload:PR.q*PR.peak*600,burst:C.t0,k:C.k,rise:1e-6,u:t.id,on:'man',arcs:C.gA>0||C.gB>0};
 (sim.strokes||(sim.strokes=[])).push(rec);
 if(C.k===0)sim.effects.push({type:'taserArc',x:rec.ax,y:rec.ay,z:rec.az,bx:rec.bx,by:rec.by,bz:rec.bz,life:PR.cycle,max:PR.cycle,owner:C.by,u:t.id,arcs:rec.arcs});
 if(t.zombie){if(C.lockout&&sim.taserCycle&&C.k===0)sim.taserCycle(t,2);return;}
 if(sim.strokeDose)sim.strokeDose(t,C.L,rec);
 if(C.k===0&&rec.what)C.first=rec.what;
}

if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'taser.cycle',
 reads:['units.position'],writes:['units._taser','strokes','units.injury'],
 phase:'end',
 when:(sim     )=>PR.on===true&&sim.units.some((u     )=>u._taser&&!u._taser.done&&!u._taser.gone),
 run(sim     ){for(const t of sim.units)if(t._taser&&!t._taser.done&&!t._taser.gone)cycle(sim,t,sim.time);}
});
})();
