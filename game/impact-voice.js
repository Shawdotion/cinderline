/* GENERATED from src/impact-voice.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Strike 7.0.14 — every round lands somewhere you can hear.

   Rounds into the earth are the commonest sound of a firefight, and the page made none: a round that ends in the ground
   (ballistics.js, the ground's own end) calls no sound at all, and of the 193 strikes in ninety seconds of the default
   battle 66 were heard. The rest of what was heard was one take a material, a 9 mm and a .50 alike, a door opened by
   its handle the same blow on wood as a door kicked in.

   This file hears every strike from the battle's own record of it and voices it from impact-audio.js's physics:

     WHERE IT COMES FROM  Read-only wrappers on the battle's strikes: a surface (recordSurfaceImpact), a vehicle's armour
                          (vehicleImpact), a lorry's parts (truckImpact), a man (applyProjectileHit), a door struck
                          (leafNoise); and the tap's onRoundEnd for the rounds that end in the ground, at their own
                          segment's end time, each timed from its round's report (the tap's report's step). Each is
                          noted as the battle has it at that moment (the energy it came with, its velocity, the face it
                          met), and what it came to (stopped, through, off it) is read after:
                          from the battle's own sound call where there is one, otherwise from what the round did next.
                          Fragments are strikes too, though the battle never sounds them. Only the battle being heard
                          (the page's `sim`) is noted: one fought unheard beside it is left alone.
     THE CLAIM            The `impact` and `ricochet` sounds of a strike noted here are this file's (the tap's claims);
                          any other (a tree felled, trees.js) goes on to the soundscape as it always has. A door's blow is
                          voiced by what was done to it: opened, the latch and the hinge; kicked, a boot on the panel and
                          the frame; rammed or struck any other way, a heavy blow on the leaf.
     PER STRIKE           impact-audio.js: the energy given up, how square it came, the contact's length, the level at a
                          metre (ten decibels a decade of energy). Placed and heard by the soundscape (soundscape.js
                          heard(): the cheap gate first, then the line to the ear), played at the strike's own battle time
                          on the tap's clock, cut where its ring falls under the noise of the place, and given its voice by
                          the tap's ledger like any other.
     THE GRAINS           Fragments, buckshot and strikes far off are many and small: they go to one grain player (an
                          AudioWorklet with its own bank of takes, counted under the takes' cap), each at its own time,
                          level and pan, and take one of the ledger's voices for each tenth of a second they play in. A
                          hundred fragments are one voice.
     THE WHINE            A round off a face whines away at the spin it kept (rounds.js: the muzzle speed over the
                          twist), its pitch the Doppler of its departure along its new line (CinderTap.doppler at the
                          retarded time, as a playback rate, ramped every 10 ms): higher as it comes, lower as it goes.
   Nothing here writes to the battle; headless it is not loaded, and in the page's parity test its wrappers are fought
   and its readers run. */
(function(root){
'use strict';
const T=root.CinderTap;if(!T||!root.CinderSim)return;
const {Simulation:S}=CinderSim,P=S.prototype;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const A=()=>root.CinderImpactAudio||null;
const Z_BASE=16777216;
/* Tunings. far: metres beyond which a strike is a grain (EST: past it a strike is heard as part of a fight's patter, not
   as a thing of its own); window: s a grain voice holds; slope: the share of the level's rise heard at the ear's own
   display curve, as the reports' (a .50 into a wall 5 dB over a 5.56; a tank's dart into it 12 at most); bone: J given
   up into a limb, the chest or the head above which a bone breaks (EST, about a rifle round's temporary cavity against
   a long bone); whines: at most a frame; cap, metalCap: bytes of takes kept (strikes, the grain player's copies among
   them; metal at 24 kHz); bank: bytes of copies the grain player holds, inside cap. */
const STRIKE     ={far:50,window:.1,slope:.5,most:4,least:.12,bone:350,whines:4,air:.006,ricochet:112,cap:2.5e6,metalCap:4.5e6,bank:1e6,
 region:{brain:.72,chest:.6,abdomen:.55,arms:.24,legs:.3},ram:540,leafLevel:{open:62,kick:120,ram:126}};
const ST     ={stats:{strikes:0,ground:0,surfaces:0,men:0,vehicles:0,doors:0,vdoors:0,voiced:0,grained:0,inaudible:0,refused:0,waiting:0,
  silent:0,old:0,whines:0,whinesCut:0,passed:0,renders:0,mainRenders:0,mainMs:0,workerRenders:0,primed:0,bytes:0,bankBytes:0},
 log:[],logging:false,model:STRIKE,listen:null};
root.CinderStrike=ST;
/* The log of what was voiced is for the gallery and the tests, which turn it on (`logging`, or a listener): in a game a
   big fight has hundreds of strikes a second, and none of them should cost an object nobody reads. Trimmed by half when
   it is twice its length, so the trim is paid once in three thousand strikes, not on every one. */
const LOG_MAX=3000;
const logging=()=>ST.logging||!!ST.listen;
function logIt(e     ){ST.log.push(e);if(ST.log.length>=2*LOG_MAX)ST.log.splice(0,LOG_MAX);if(ST.listen)try{ST.listen(e);}catch(err){}}
function logStrike(n     ,ph     ,at     ,how     ,when      ){if(logging())logIt(entry(n,ph,at,how,when));}

/* ---- the battle's side: notes, and nothing else ---------------------------------------------------------------- */
const player=()=>typeof audio!=='undefined'&&audio&&audio.player?audio.player:null;
const audible=()=>typeof audioOn!=='undefined'&&!!audioOn&&!!player();
const heardSim=()=>typeof sim!=='undefined'?sim:null;
/* Noted only while something can hear it, and only in the battle being heard: other battles are fought on the page's
   thread with nobody listening (an academy exercise's fight, a coast's run, the household's trials, the sandbox's
   tests), and a strike of theirs placed against this battle's ear would land in the live sound within the second. The
   parity test's stub ear notes every battle, to prove the notes leave each alone. */
const on=(sm     )=>T.enabled&&(!!T.stub||audible()&&sm===heardSim());
const NOTES       =[],LAST=new Map();
/* When the round met it: the end of the newest segment of the ring that ends where the round now is (ballistics.js
   writes the segment before it handles the strike), else the step's end; then moved on by the round's shift from its
   report (sound-tap.js, the report's step: a man's round is flown a step before its report), as its crack is, so a
   round never lands before it is fired, nor its crack after it lands (7.0.17). */
function segOf(sm     ,p     ){
 const R=sm.segmentRing;
 if(R)for(let q=R.seq-1;q>=0&&q>=R.seq-8;q--){const i=q%R.cap;if(R.bx[i]===p.x&&R.by[i]===p.y)return[R.t1[i],q];}
 return[sm.time,-1];
}
function note(sm     ,p     ,info     ){
 const [t,q]=segOf(sm,p),v=Math.hypot(p.vx||0,p.vy||0,p.vz||0)||1;
 /* (As it stands 7.97) a hull's plate as it stands: the share of the round's speed along the face's own outward normal */
 const ax=info.axis,c=info.nx!==undefined&&ax!=='z'?Math.abs((p.vx||0)*info.nx+(p.vy||0)*info.ny)/v:ax?Math.abs(p['v'+ax]||0)/v:info.c!=null?info.c:.9;
 const n=Object.assign({p,t:t+T.roundShift(p),q,tick:sm.tick|0,x:p.x,y:p.y,z:p.z,E0:Math.max(0,p.energy||0),v0:v,m:p.mass||.004,kind:p.kind,
  bounces:p.bounces|0,c,outcome:null,Edep:null,E1:null,next:null,mat:null},info);
 const was=LAST.get(p);if(was)was.next=n;
 LAST.set(p,n);NOTES.push(n);ST.stats.strikes++;
 return n;
}
/* Watched at the battle's outlet (outlet.js; One way 7.247: these were wrappers): a strike is noted as the battle's call
   begins (before()), so that the battle's own sound of it, made inside the call, finds its note (below); what the
   battle made of it is read as the call ends (after()). */
const OUT=S.outlet,HAS=(k     )=>typeof P[k]==='function';
if(OUT&&HAS('recordSurfaceImpact'))OUT.watch('recordSurfaceImpact',{before(sm     ,a     ){
 const o=a[0],p=a[1],h=a[2];
 if(on(sm)&&p&&o&&p.kind!=='rocket'){const n=note(sm,p,{o,axis:h&&h.axis});if(o.transport)n.truck=true;ST.stats.surfaces++;}
}});
if(OUT&&HAS('truckImpact'))OUT.watch('truckImpact',{after(sm     ,a     ,r     ,_     ,threw     ){
 const t=a[0],p=a[1];
 if(!threw&&r&&p){const n=LAST.get(p);if(n&&n.o===t)n.region=r.region;}
}});
if(OUT&&HAS('vehicleImpact'))OUT.watch('vehicleImpact',{
 before(sm     ,a     ){const v=a[0],p=a[1],hit=a[2];
  return on(sm)&&p&&v&&p.kind!=='rocket'?note(sm,p,{o:v,vehicle:true,axis:hit&&hit.axis,nx:hit?hit.nx:undefined,ny:hit?hit.ny:undefined}):null;},
 after(sm     ,a     ,r     ,n     ,threw     ){if(!threw&&n){n.vrec=r?r.outcome:null;ST.stats.vehicles++;}}});
if(OUT&&HAS('applyProjectileHit'))OUT.watch('applyProjectileHit',{
 before(sm     ,a     ){
  const u=a[0],p=a[1];
  if(!on(sm)||!u||!p||u.dead||p.stoppedBy)return null;
  return{E0:Math.max(0,p.energy||0),v0:Math.hypot(p.vx||0,p.vy||0,p.vz||0)||1,logN:u.armourLog?u.armourLog.length:0};
 },
 after(sm     ,a     ,r     ,k     ,threw     ){
  if(threw||!k)return;
  const u=a[0],p=a[1],E0=k.E0,v0=k.v0,logN=k.logN;
  ST.stats.men++;
  /* what met it, read once the battle has dealt with it (the round's place is not moved by it): a marking round leaves
     paint; a drill's figure is a board; armour stopped it; or it went through a layer into him; or straight into him,
     giving up its region's share (ballistics.js takes it off after this call) */
  const base={u,c:.9,man:true,E0,v0};
  /* A frame of the Foundry (machines.js) is metal, and rings as the vehicles' armour rings (impact-audio.js's metal
     family): a round its plate stopped is a strike on hard plate (`armor`); one that went through gave the plate and the
     frame behind it what it lost on the way (`steel`, thinner, brighter). Never flesh, so never silenced with the gore. */
  if(u.mech&&!p.training&&!u.drillTarget){
   const E1=Math.max(0,p.energy||0),stop=p.stoppedBy==='frame'||E1<=1e-3;
   note(sm,p,Object.assign(base,{man:false,frame:true,mat:stop?'armor':'steel',outcome:stop?'stop':'through',Edep:stop?E0:Math.max(0,E0-E1),E1:stop?0:E1}));
   return;
  }
  if(p.training)note(sm,p,Object.assign(base,{mat:'paint',outcome:'stop',Edep:E0}));
  else if(u.drillTarget)note(sm,p,Object.assign(base,{mat:'board',outcome:'through',Edep:Math.min(E0,60),E1:Math.max(0,E0-60)}));
  else if(p.stoppedBy)note(sm,p,Object.assign(base,{mat:p.stoppedBy==='helmet'?'helmet':p.stoppedBy==='plate'?'plate':'soft',outcome:'stop',Edep:E0,E1:0}));
  else{
   const L=u.armourLog,last=L&&L.length>logN?L[L.length-1]:null,E1=Math.max(0,p.energy||0);
   if(last&&last.through)note(sm,p,Object.assign({},base,{mat:last.layer==='helmet'?'helmet':last.layer==='plate'?'plate':'soft',outcome:'through',Edep:Math.max(0,E0-E1),E1}));
   const imp=u.lastImpulse&&u.lastImpulse.time===sm.time?u.lastImpulse:null,region=imp&&imp.region||p.hitRegion||'chest';
   const dep=E1*(STRIKE.region[region]||.5);
   note(sm,p,Object.assign(base,{E0:E1,v0:E0>0?v0*Math.sqrt(E1/E0):v0,mat:'flesh',outcome:'through',Edep:dep,E1:E1-dep,region,
    flags:dep>STRIKE.bone&&region!=='abdomen'?'b':undefined}));
  }
 }});
/* a door or a gate worked: while the battle's call lasts, the impact it sounds is the door's */
const DOOR     ={cur:null};
if(OUT&&HAS('leafNoise'))OUT.watch('leafNoise',{
 before(sm     ,a     ){const rec=a[0],kind=a[1],was=DOOR.cur;DOOR.cur=on(sm)&&rec&&rec.door?{kind,x:rec.door.x,y:rec.door.y,sim:sm}:null;return{was};},
 after(sm     ,a     ,r     ,k     ){DOOR.cur=k?k.was:null;}});

/* ---- what each came to ------------------------------------------------------------------------------------------- */
/* The battle's own sound of a strike says what it came to, with the round as it is just after: off the face (it keeps a
   quarter of its energy), through (what the face cost it), or stopped (all of it). */
T.onSound((type     ,pl     ,raw     )=>{
 if((type!=='impact'&&type!=='ricochet')||!raw)return;
 const n=LAST.get(raw);if(!n||n.outcome)return;
 const E1=Math.max(0,raw.energy||0);
 if(type==='ricochet'){n.outcome='bounce';n.E1=E1;n.Edep=Math.max(0,n.E0-E1);n.dep={vx:raw.vx,vy:raw.vy,vz:raw.vz};}
 else if(!n.vehicle&&E1<n.E0*(1-1e-9)){n.outcome='through';n.E1=E1;n.Edep=n.E0-E1;}
 else{n.outcome='stop';n.E1=0;n.Edep=n.E0;}
 n.heard=true;
});
/* A round that left the battle in this step at a strike already noted ended there; any other ended in the ground. A
   warhead that armed burst (Burst's, not this file's); a dud is a heavy thing landing. */
T.onRoundEnd((p     ,t     ,sm     ,q     ,shift     )=>{
 if(!on(sm))return;
 const n=LAST.get(p);
 if(n&&n.x===p.x&&n.y===p.y){n.ended=true;return;}
 if(p.kind==='rocket'){const a=p._armAt;if(!a||Math.hypot(p.x-(p._ax||0),p.y-(p._ay||0))>=a)return;}
 const g=note(sm,p,{ground:true,c:groundC(sm,p),t:t+(shift||0),q});
 g.outcome='stop';g.Edep=g.E0;g.ended=true;ST.stats.ground++;
});
/* How square to the ground: the ground's normal from its slope (heightAt, the one read of the battle allowed). */
function groundC(sm     ,p     ){
 if(!sm.heightAt)return Math.abs(p.vz||0)/(Math.hypot(p.vx||0,p.vy||0,p.vz||0)||1);
 const d=.5,hx=(sm.heightAt(p.x+d,p.y)-sm.heightAt(p.x-d,p.y))/(2*d),hy=(sm.heightAt(p.x,p.y+d)-sm.heightAt(p.x,p.y-d))/(2*d);
 const nl=Math.hypot(hx,hy,1),v=Math.hypot(p.vx||0,p.vy||0,p.vz||0)||1;
 return Math.abs((-hx*(p.vx||0)-hy*(p.vy||0)+(p.vz||0))/nl)/v;
}
/* What a strike the battle did not sound came to (a fragment), read from what the round did next: off the face if it
   bounced since, stopped if it ended there, through otherwise, with what it had at its next strike or now. */
function settle(n     ,live     ){
 if(n.outcome)return;
 const nx=n.next,b1=nx?nx.bounces:n.p.bounces|0;
 if(b1>n.bounces){n.outcome='bounce';n.E1=nx?nx.E0:Math.max(0,n.p.energy||0);n.Edep=Math.max(0,n.E0-n.E1);return;}
 if(!nx&&(n.ended||!live.has(n.p))){n.outcome='stop';n.E1=0;n.Edep=n.E0;return;}
 n.outcome='through';n.E1=nx?nx.E0:Math.max(0,n.p.energy||0);n.Edep=Math.max(0,n.E0-n.E1);
}
/* What it struck, as impact-audio.js names it. */
function materialOf(n     ){
 if(n.mat)return n.mat;
 const o=n.o;
 if(n.ground){const SS=root.CinderSoundscape,s=SS&&SS.surfaceAt?SS.surfaceAt(n.x,n.y):'grass';
  return s==='snow'?'snow':s==='mud'?'mud':s==='water'?'water':s==='hard'?'concrete':s==='floor'?'plank':s==='rubble'?'brick':s==='sand'?'sand':'earth';}
 if(n.vehicle){const C=S.vehicleClasses&&(S.vehicleClasses[o.vehicleClass]||S.vehicleClasses.carrier),M=S.metalSoundModel;
  return!M||M.on!==true||!C?'armor':((C.armor||{}).side??1)<=M.sheet?'metal':'armor';}
 /* a lorry's cab (and its radiator's grille) is trimmed sheet; its body, its tank and its steps bare sheet (7.0.19) */
 if(n.truck)return n.region==='glass'?'glass':n.region==='tyre'?'tyre':n.region==='engine'?'steel':n.region==='cab'||n.region==='radiator'?'cab':'metal';
 if(!o)return'concrete';
 if(o.leaf)return'door';
 if(o.carBody||o.fixture==='car')return'car';
 if(o.clad||o.fixture==='container')return'metal';
 const m=o.material;
 if(m==='steel')return'steel';
 if(m==='wood')return o.fixture==='tree'||o.fixture==='log'||o.fixture==='stump'?'trunk':'plank';
 if(m==='frame')return'stud';
 if(m==='brick')return o.fabric==='stone'?'stone':'brick';
 if(m==='concrete')return o.fixture==='boulder'?'stone':'concrete';
 if(m==='sand')return'sandbag';
 const AI=A();return AI&&AI.MAT[m]?m:'concrete';
}
/* A frame wall's stud: what the round lost against what the sheathing alone takes (town-raise.js's own figures). */
function studMet(n     ){
 const F=S.townRaiseModel&&S.townRaiseModel.frame;if(!F||!n.o||n.outcome!=='through')return false;
 const r=n.Edep*Math.max(.15,n.c);return r>=(n.o.partition?F.partition:F.sheath)+F.stud*.5;
}
/* One of the pellets of a shot of buckshot (arsenal.js), or a shotgun's: grains, all together. */
function pellet(n     ,sm     ){
 if(n.kind!=='bullet'||typeof n.p.owner!=='number'||n.p.owner>=Z_BASE)return false;
 const u=sm.units&&sm.units[n.p.owner],R=root.CinderRounds,e=u&&R?R.of(u.weaponId):null;
 return!!(e&&e.pellets>1);
}

/* ---- after each step: every strike settled, then voiced ------------------------------------------------------- */
const LIVE=new Set();
T.afterStep((sm     )=>{
 if(!NOTES.length)return;
 LIVE.clear();for(const p of sm.projectiles||[])LIVE.add(p);
 /* voiced only in the battle being heard (the stub ear notes every battle, and voices none of another's) */
 const pl=audible()&&sm===heardSim()?player():null;
 for(const n of NOTES){
  settle(n,LIVE);
  n.mat=materialOf(n);
  if(n.mat==='stud'&&studMet(n))n.flags=(n.flags||'')+'t';
  if(pl)try{voice(n,pl,sm);}catch(e){if(!(voice       ).warned){(voice       ).warned=true;console.warn('Cinderline strike:',e);}}
  else if(A()&&ST.listen){n.ph=A().strike(n);logIt(entry(n,n.ph,null,'noted'));}   // a tool listening with no ear (the gallery)
 }
 NOTES.length=0;LAST.clear();LIVE.clear();
 if(pl)flushGrains(pl);
});

/* ---- the takes ---------------------------------------------------------------------------------------------------- */
/* A key's takes, kept where the player keeps its own (as 'strike:<key>', so the gallery's microphone names them), made
   in the sound worker and stood in for by the nearest made meanwhile: the same thing at the nearest bands, else the
   same family, else 7.0.13's own take for the thing struck. Struck metal at its commonest band (a rifle round's short
   contact, not flat) is 7.0.12's own takes. A cap on what is kept, the grain player's copies of them counted in it: the
   least lately used goes first, and its copies with it. */
function store(pl     ){return pl.__strike||(pl.__strike={bytes:0,metal:0,order:new Map(),pending:new Set(),grains:null,cut:false});}
const SW=()=>root.CinderSoundWorker||null;
function keep(pl     ,key     ,datas     ){
 const st=store(pl),id='strike:'+key,AI=A();
 const list=datas.filter((d     )=>d&&d.length).map((d     )=>{const b=pl.ctx.createBuffer(1,d.length,AI.SR);b.copyToChannel(d,0);b.__strike=id;return b;});
 if(!list.length)return list;
 const bytes=list.reduce((a     ,b     )=>a+b.length*4,0),metal=AI.MAT[key.split('|')[0]]&&AI.MAT[key.split('|')[0]].fam==='metal';
 pl.cache.set(id,list);st.order.set(id,[bytes,metal]);if(metal)st.metal+=bytes;else st.bytes+=bytes;
 trim(pl,id);
 return list;
}
function trim(pl     ,id     ){
 const st=store(pl);
 for(const [k,[b,m]] of st.order){
  if(st.bytes<=STRIKE.cap&&st.metal<=STRIKE.metalCap)break;
  if(k===id)continue;
  if(m?st.metal>STRIKE.metalCap:st.bytes>STRIKE.cap){st.order.delete(k);st.bytes-=unbank(pl,pl.cache.get(k));pl.cache.delete(k);if(m)st.metal-=b;else st.bytes-=b;}
 }
 ST.stats.bytes=st.bytes+st.metal;
}
function want(pl     ,key     ){
 const st=store(pl),id='strike:'+key,W=SW(),AI=A();
 /* made: moved to the back of the queue the cap takes from */
 if(pl.cache.has(id)){const o=st.order.get(id);if(o){st.order.delete(id);st.order.set(id,o);}return pl.cache.get(id);}
 if(st.pending.has(id))return null;
 if(!W||W.sync||!W.start()){
  const t0=typeof performance!=='undefined'?performance.now():Date.now();
  const list=keep(pl,key,AI.renderJob({key,sampleRate:AI.SR,seed:pl.seed|0}));
  ST.stats.renders++;if(!W||!W.sync){ST.stats.mainRenders++;ST.stats.mainMs+=(typeof performance!=='undefined'?performance.now():Date.now())-t0;}
  return list;
 }
 st.pending.add(id);
 W.request({kind:'strike',key,sampleRate:AI.SR,seed:pl.seed|0}).then((out     )=>{st.pending.delete(id);if(!pl.cache.has(id))keep(pl,key,out);ST.stats.renders++;ST.stats.workerRenders++;},
  ()=>{st.pending.delete(id);});
 return null;
}
/* Each kind of key is compared by the parts it has: a whine by its band, a door's own blow (`leaf|open`, `leaf|kick`) by
   what was done to it and then a blow on a door, a strike by its material or family and then its bands. */
function nearest(pl     ,key     ){
 const k=key.split('|'),AI=A(),kind=k[0]==='whine'||k[0]==='leaf'?k[0]:'strike',fam=AI.MAT[k[0]]&&AI.MAT[k[0]].fam;
 let best=null,bd=Infinity;
 for(const id of store(pl).order.keys()){
  const j=id.slice(7).split('|'),jk=j[0]==='whine'||j[0]==='leaf'?j[0]:'strike';let d;
  if(kind==='whine')d=jk==='whine'?Math.abs(+j[1]-+k[1]):Infinity;
  else if(kind==='leaf')d=jk==='leaf'?(j[1]===k[1]?0:1):j[0]==='door'?2:Infinity;
  else if(jk!=='strike')d=Infinity;
  else{d=j[0]===k[0]?0:AI.MAT[j[0]]&&AI.MAT[j[0]].fam===fam?100:Infinity;
   if(d<Infinity)d+=Math.abs(+j[1]-+k[1])*3+Math.abs(+j[2]-+k[2])+(j[3]===k[3]?0:4)+Math.abs((+j[4]||0)-(+k[4]||0))+((j[5]||'')===(k[5]||'')?0:2);}
  if(d<bd){const l=pl.cache.get(id);if(l&&l.length){bd=d;best=l;}}
 }
 return best;
}
/* The last stand-in: 7.0.13's take for the thing struck (the soundscape's name for it), which the worker in its turn
   stands in for by the nearest of its kind it has made. So a strike is silent only where 7.0.13 was too: before anything
   of the kind has been made at all. */
const OLD     ={stone:'concrete',veneer:'brick',plate:'concrete',plank:'wood',door:'wood',trunk:'wood',board:'wood',stud:'wood',
 canvas:'wood',hedge:'wood',sandbag:'sand',paint:'flesh',soft:'flesh',tyre:'flesh',helmet:'steel'};
function oldTakes(pl     ,mat     ,kind     ){const l=pl.buffers(OLD[mat]||mat,kind);if(l&&l.length){ST.stats.old++;return l;}return null;}
function takes(pl     ,ph     ){
 if(ph.fam==='metal'&&ph.tb<=2&&ph.cb!=='g'){const l=pl.buffers(ph.mat,'impact');return l&&l.length?l:null;}
 const have=want(pl,ph.key);if(have&&have.length)return have;
 return nearest(pl,ph.key);
}
/* A battle's commonest strikes asked for when it is made: rounds from the rifle and the machine gun into its ground (as
   its surface is at a few places), walls, a man, his plate, fragments into the ground; square, at an angle and flat; a
   round glancing off steel, the whines of the guns it fields most, a door opened, kicked and rammed. Each is the
   stand-in for its kind until its own band is made, so the first of a kind in the battle is not the old take. */
function prime(pl     ,sm     ){
 const AI=A(),SS=root.CinderSoundscape;if(!AI||!pl)return;
 const grounds=new Set(['earth']);
 if(SS&&SS.surfaceAt&&sm&&sm.map)for(const [fx,fy] of [[.5,.5],[.25,.3],[.75,.7],[.3,.75],[.7,.25]]){
  try{const s=SS.surfaceAt(sm.map.w*fx,sm.map.h*fy);grounds.add(s==='snow'?'snow':s==='mud'?'mud':s==='water'?'water':s==='hard'?'concrete':s==='sand'?'sand':s==='rubble'?'brick':'earth');}catch(e){}}
 let n=0;const askKey=(key     )=>{if(!pl.cache.has('strike:'+key)){want(pl,key);n++;}},ask=(o     )=>askKey(AI.strike(o).key);
 for(const mat of grounds)for(const c of [.9,.5,.1]){ask({mat,Edep:1500,m:.004,v0:860,c,outcome:'stop'});ask({mat,Edep:1500,m:.003,v0:1000,c,outcome:'stop'});}
 for(const mat of ['concrete','brick','plank'])for(const c of [.9,.5])ask({mat,Edep:1500,m:.004,v0:860,c,outcome:'stop'});
 ask({mat:'flesh',Edep:800,m:.004,v0:860,c:.9,outcome:'stop',flags:'b'});ask({mat:'plate',Edep:1500,m:.004,v0:860,c:.9,outcome:'stop'});
 ask({mat:'steel',Edep:1160,m:.004,v0:860,c:.1,outcome:'bounce'});
 askKey('leaf|open');askKey('leaf|kick');askKey(AI.strike({mat:'door',Edep:STRIKE.ram,m:30,v0:6,c:1,outcome:'stop'}).key);
 /* (Mount up 7.150) a vehicle door's latch, drawn and caught, and a utility's door shut */
 if(sm&&sm.vehicles&&sm.vehicles.length){askKey('vdoor|draw');askKey('vdoor|catch');ask({mat:'cab',Edep:12,m:40,v0:1.3,c:1,outcome:'stop'});}
 /* the whines of its two commonest guns (a band is 0.2 MB: the rest are stood in for by these until they are made) */
 const R=root.CinderRounds,bands=new Map();
 if(R&&sm&&sm.units)for(const u of sm.units){
  const f=u&&u.alive!==false&&u.weaponId?R.spin(u.weaponId):0;if(f>0){const k=AI.whineKey(f*AI.WHINE.kept);bands.set(k,(bands.get(k)||0)+1);}
 }
 if(!bands.size)bands.set(AI.whineKey(860/.178*AI.WHINE.kept),1);     // a 5.56's, when no gun says
 for(const [key] of [...bands].sort((a,b)=>b[1]-a[1]).slice(0,2))askKey(key);
 ST.stats.primed+=n;
 /* and the grain player's module, so the opening exchange is grains already: loaded at the first grain, the strikes
    before it came were one-shots in the grains' two voices, and most were refused (armour 24 of its first 30) */
 grainOn(pl);
}

/* ---- voicing -------------------------------------------------------------------------------------------------- */
const levels=()=>{const SS=root.CinderSoundscape;return SS&&SS.levels&&SS.levels.impact||null;};
const goreOff=()=>!!(root.CinderGore&&root.CinderGore.level==='off');
function seedOf(n     ){let h=Math.imul((n.q>=0?n.q:0)+1,2654435761)^Math.imul(n.tick+7,40503);h=Math.imul(h^(h>>>15),2246822519);return(h^(h>>>13))>>>0;}
/* The share of its level a strike is played at: the level's rise over the material's figure at 1.7 kJ, at the ear's
   display curve's slope (STRIKE.slope), so a bigger round is louder, a smaller quieter, and nothing is pushed into the
   limiter by a tank's dart. */
const volumeOf=(ph     ,a     )=>.5*a*clamp(Math.pow(10,STRIKE.slope*(ph.L1-ph.L)/20),STRIKE.least,STRIKE.most);
function voice(n     ,pl     ,sm     ){
 const AI=A(),SS=root.CinderSoundscape;if(!AI||!SS||!SS.heard)return;
 if(n.mat==='flesh'&&goreOff()){ST.stats.silent++;logStrike(n,null,null,'silent');return;}
 const ph=n.ph=AI.strike({mat:n.mat,Edep:n.Edep,m:n.m,v0:n.v0,v1:n.E1>0&&n.E0>0?n.v0*Math.sqrt(n.E1/n.E0):0,c:n.c,outcome:n.outcome,flags:n.flags},levels());
 const ground=sm.heightAt?sm.heightAt(n.x,n.y)||0:0,z=Math.max(ground+.05,Number.isFinite(n.z)?n.z:ground+.05);
 const at=SS.heard({x:n.x,y:n.y},ph.L1,STRIKE.air,z,'sound');
 /* A round off the face whines whatever became of its strike's voice (unheard, refused, not made yet): the whine is a
    sound of its own, heard by its own level. */
 const w=n.outcome==='bounce'&&n.kind!=='fragment'&&n.dep?whinePlan(n,pl,sm):null;
 if(!at){ST.stats.inaudible++;logStrike(n,ph,null,'inaudible');if(!w)return;}
 const when=T.mapTime(n.t,pl.ctx.currentTime);
 /* a battle's first ricochet, before the worker has made the strike or any whine: 7.0.13's ricochet, the strike and the
    whine in one take, is both */
 const both=at?strikeVoice(n,pl,sm,ph,at,when,!!(w&&!w.list)):false;
 if(w&&!both)whine(n,pl,w,when);
}
function strikeVoice(n     ,pl     ,sm     ,ph     ,at     ,when     ,noWhine     ){
 const grain=n.kind==='fragment'||pellet(n,sm)||at.distance>STRIKE.far;
 let list=takes(pl,ph),both=false;const old=!list;
 if(!list&&noWhine){list=oldTakes(pl,n.mat,'ricochet');both=!!list;}
 if(!list)list=oldTakes(pl,n.mat,'impact');
 if(!list){ST.stats.waiting++;logStrike(n,ph,at,'waiting');return false;}
 const buf=list[seedOf(n)%list.length],vol=volumeOf(ph,at.audible);
 if(grain&&grainOn(pl)){addGrain(pl,n,ph,at,buf,when,vol);return both;}
 const heardFor=heardForOf(buf,at.db-at.floor);
 const opt=Object.assign({},at,{when,volume:vol,slot:ph.fam==='metal'?Math.min(heardFor,.5):heardFor,cutAt:heardFor<buf.duration-.005?heardFor:null,rate:1,cat:grain?'grains':undefined});
 shaperOn(pl);
 const src=pl.play(buf,opt,'impact');
 if(!src){ST.stats.refused++;logStrike(n,ph,at,'refused');return both;}
 if(grain)ST.stats.grained++;else ST.stats.voiced++;
 if(logging()){const e     =entry(n,ph,at,grain?'grain':'voice',when);if(old)e.old=true;logIt(e);}
 return both;
}
function entry(n     ,ph     ,at     ,how     ,when      ){
 return{t:+n.t.toFixed(4),x:+n.x.toFixed(2),y:+n.y.toFixed(2),z:+(n.z||0).toFixed(2),mat:n.mat,fam:ph?ph.fam:null,kind:n.kind,
  outcome:n.outcome,E0:Math.round(n.E0),Edep:Math.round(n.Edep||0),c:+n.c.toFixed(3),tau:ph?+(ph.tau*1e3).toFixed(4):null,
  L1:ph?+ph.L1.toFixed(1):null,db:at?+at.db.toFixed(1):null,dist:at?+at.distance.toFixed(1):null,key:ph?ph.key:null,how,
  when:when!=null?+when.toFixed(5):null,ground:!!n.ground,man:!!n.man,vehicle:!!n.vehicle,who:typeof n.p.owner==='number'?n.p.owner:null};
}
/* The cut: a strike's voice goes silent over 12 ms where its ring has fallen to the noise of the place. A shaper of the
   player's (gunaudio.js play: the nodes a voice passes before its pan), on every player this file has voiced on. */
function cutShaper(ctx     ,opt     ,prop     ,tail     ,at     ){
 if(opt.cutAt==null||at==null)return null;
 const g=ctx.createGain(),end=at+opt.cutAt;
 try{g.gain.setValueAtTime(1,Math.max(at,end-.012));g.gain.linearRampToValueAtTime(0,end);}catch(e){return null;}
 tail.connect(g);return g;
}
/* How long a take is heard with `margin` dB between what reaches the ear and the noise of the place: to the last 5 ms of
   it within that much of its peak. The take's own envelope, worked out once and kept on it: each family decays at its
   own damping, and a louder strike is heard longer only because its ring takes longer to fall under the floor. */
function envOf(buf     ){
 if(buf.__env)return buf.__env;
 const d=buf.getChannelData(0),w=Math.max(1,Math.round(buf.sampleRate*.005)),n=Math.ceil(d.length/w),e=new Float32Array(n);let pk=1e-9;
 for(let i=0;i<n;i++){let m=0;for(let j=i*w,k=Math.min(d.length,j+w);j<k;j++){const v=Math.abs(d[j]);if(v>m)m=v;}e[i]=m;if(m>pk)pk=m;}
 for(let i=0;i<n;i++)e[i]=20*Math.log10(Math.max(e[i],1e-9)/pk);
 return buf.__env=e;
}
function heardForOf(buf     ,margin     ){const e=envOf(buf);for(let i=e.length-1;i>=0;i--)if(e[i]>=-margin)return clamp((i+1)*.005,.01,buf.duration);return .01;}
ST.heardFor=heardForOf;
function shaperOn(pl     ){const st=store(pl);if(!st.cut){st.cut=true;(pl.shapers||(pl.shapers=[])).push(cutShaper);}}

/* ---- the whine ---------------------------------------------------------------------------------------------------- */
let whinesThisFrame=0;
/* The note: the rifling's spin (rounds.js spin, by the firer's gun) less what the strike took; failing the gun, its
   muzzle speed over the twist a bullet of its mass is usually given (5.56 1:7 to .50 1:15, EST). */
function spinOf(n     ,sm     ){
 const R=root.CinderRounds,o=n.p.owner,u=typeof o==='number'&&o<Z_BASE&&sm.units?sm.units[o]:null;
 const f=u&&R&&u.weaponId?R.spin(u.weaponId):0;if(f>0)return f;
 const tw=n.m<.006?.178:n.m<.011?.28:n.m<.02?.33:.38;
 return(n.p.muzzle||n.v0*1.6)/tw;
}
/* Whether it is heard, its band, and its take or the nearest band's (null if none is made yet). */
function whinePlan(n     ,pl     ,sm     ){
 const AI=A(),SS=root.CinderSoundscape;
 if(whinesThisFrame>=STRIKE.whines){ST.stats.whinesCut++;return null;}
 const at=SS.heard({x:n.x,y:n.y},SS.levels.ricochet||STRIKE.ricochet,.012,n.z,'sound');if(!at)return null;
 const key=AI.whineKey(spinOf(n,sm)*AI.WHINE.kept),list=want(pl,key)||nearest(pl,key);
 return{at,key,list:list&&list.length?list:null};
}
/* No whine made at all yet: 7.0.13's ricochet for the thing struck, pitched as the whine is. */
function whine(n     ,pl     ,w     ,when     ){
 const AI=A(),at=w.at,key=w.key,list=w.list||oldTakes(pl,n.mat,'ricochet');
 if(!list){ST.stats.waiting++;return;}
 const buf=list[seedOf(n)%list.length],L=at.listener,dep=n.dep;
 /* the rate for each 10 ms of the take: the tap's rate, c / (c - v·û) with the ear's own speed nothing (a camera), û
    from where the round was when it sent what arrives then, on its straight new line (a second of drop and drag is not
    in it). The retarded time is solved here to well under a microsecond (bisection on t + |L - S(t)|/c = now): the
    tap's two passes of tau = r(t - tau)/c (CinderTap.doppler) are close for a vehicle, but a ricochet leaves at half
    the speed of sound, and they were 0.9% off near the pass. */
 const r=T.offline?T.offline.speed:T.clock&&T.clock.r>0?T.clock.r:1;
 const z0=n.z||0,d0=Math.hypot(n.x-L.x,n.y-L.y,z0-L.z),c=343;
 const rateAt=(u     )=>{const now=(u+d0/c)*r;let lo=0,hi=now;
  for(let k=0;k<40;k++){const t=(lo+hi)/2;if(t+Math.hypot(L.x-n.x-dep.vx*t,L.y-n.y-dep.vy*t,L.z-z0-dep.vz*t)/c>now)hi=t;else lo=t;}
  const dx=L.x-n.x-dep.vx*lo,dy=L.y-n.y-dep.vy*lo,dz=L.z-z0-dep.vz*lo,d=Math.hypot(dx,dy,dz)||1;
  return clamp(c/(c-(dep.vx*dx+dep.vy*dy+dep.vz*dz)/d),.25,4);};
 const r0=rateAt(0);
 whinesThisFrame++;
 const src=pl.play(buf,Object.assign({},at,{when,volume:.55*at.audible,rate:r0,cat:undefined}),'ricochet');
 if(!src)return;
 ST.stats.whines++;
 const startAt=when+at.distance/c,log=logging(),rates     =log?[r0]:null;
 try{const pr=src.playbackRate;pr.cancelScheduledValues(startAt);pr.setValueAtTime(r0,startAt);
  for(let u=.01;u<=buf.duration+1e-9;u+=.01){const v=rateAt(u);if(log)rates.push(v);pr.linearRampToValueAtTime(v,startAt+u);}}catch(e){}
 if(log)logIt({t:+n.t.toFixed(4),x:+n.x.toFixed(2),y:+n.y.toFixed(2),how:'whine',key,old:!w.list||undefined,f:+(AI.parse(key).f).toFixed(0),r0:+r0.toFixed(5),
  rates:rates.map((v     )=>+v.toFixed(5)),start:+startAt.toFixed(5),dep:{vx:+dep.vx.toFixed(2),vy:+dep.vy.toFixed(2),vz:+dep.vz.toFixed(2)},
  ear:{x:+L.x.toFixed(2),y:+L.y.toFixed(2),z:+L.z.toFixed(2)},speed:r});
}

/* ---- the grains ---------------------------------------------------------------------------------------------------- */
/* One AudioWorklet node a player: a bank of takes copied to it once, and a ring of 256 grains, each with its own start
   (in frames), level each side, the air's one-pole cut and the take's rate. Made in a module from this text (a Blob), so
   the page needs no file of its own for it; the gallery's microphone loads it into its offline context (the tap's
   worklet list). A grain holds its own take from when it is handed over, so a take given up from the bank (`drop`, its
   place then free for another) still finishes the grains already playing it. */
const GRAIN_CODE=`class CinderGrains extends AudioWorkletProcessor{
 constructor(){super();this.bank=[];this.v=[];this.port.onmessage=e=>{const d=e.data;
  if(d.add!=null)this.bank[d.add]=d.data;
  if(d.play)for(const g of d.play){g.d=this.bank[g.b];if(g.d&&this.v.length<256)this.v.push(g);}
  if(d.drop)for(const b of d.drop)this.bank[b]=null;
  if(d.cut!=null)this.v=this.v.filter(g=>g.w!==d.cut);};}
 process(inp,out){const L=out[0][0],R=out[0][1]||out[0][0],n=L.length,t0=currentFrame;
  for(let i=this.v.length-1;i>=0;i--){const g=this.v[i],b=g.d;
   let k=Math.max(0,Math.ceil(g.at-t0));if(k>=n)continue;
   let pos=(t0+k-g.at)*g.step;const end=b.length-1;
   while(k<n&&pos<end){const j=pos|0,x=b[j]+(b[j+1]-b[j])*(pos-j);g.y+=g.a*(x-g.y);L[k]+=g.y*g.gl;R[k]+=g.y*g.gr;k++;pos+=g.step;}
   if(pos>=end)this.v.splice(i,1);}
  return true;}}
registerProcessor('cinder-grains',CinderGrains);`;
let GRAIN_URL     =null;
if(typeof document!=='undefined'&&typeof Blob==='function'&&typeof URL!=='undefined'&&URL.createObjectURL&&typeof AudioWorkletNode!=='undefined'){
 try{GRAIN_URL=URL.createObjectURL(new Blob([GRAIN_CODE],{type:'text/javascript'}));T.worklet(GRAIN_URL);}catch(e){GRAIN_URL=null;}
}
function grains(pl     ){const st=store(pl);return st.grains||(st.grains={node:null,state:'none',bank:new Map(),free:[],drops:[],next:0,bytes:0,win:new Map(),queue:[],send:null});}
/* The bank's copies: up to STRIKE.bank bytes, the least lately played given up first, and counted under the strikes'
   cap, so what the grain player holds is paid for by the takes the cache keeps. A ring of metal (7.0.12's 48 kHz takes,
   0.2-0.4 MB) is banked as any other: a fragment's patter on a car is grains like a fragment's on a wall. */
function bankOf(pl     ,g     ,buf     ){
 const have=g.bank.get(buf);if(have){g.bank.delete(buf);g.bank.set(buf,have);return have.b;}
 const st=store(pl),b=g.free.length?g.free.pop():g.next++,bytes=buf.length*4;
 g.bank.set(buf,{b,bytes});g.bytes+=bytes;st.bytes+=bytes;
 g.node.port.postMessage({add:b,data:buf.getChannelData(0).slice()});
 for(const [k,e] of g.bank){if(g.bytes<=STRIKE.bank)break;if(k===buf)continue;g.bank.delete(k);g.drops.push(e.b);g.bytes-=e.bytes;st.bytes-=e.bytes;}
 ST.stats.bankBytes=g.bytes;
 trim(pl,buf.__strike);
 return b;
}
/* A take given up by the cap leaves the bank with it. Its place is given up after this step's grains are handed over
   (flushGrains), so a grain of this step that plays it is not handed the next take put there; the bytes it held. */
function unbank(pl     ,list     ){
 const g=pl.__strike&&pl.__strike.grains;if(!g||!list||!g.bank.size)return 0;let freed=0;
 for(const buf of list){const e=g.bank.get(buf);if(!e)continue;g.bank.delete(buf);g.drops.push(e.b);g.bytes-=e.bytes;freed+=e.bytes;}
 ST.stats.bankBytes=g.bytes;
 return freed;
}
/* The node, once its module is in the player's context (its one send into the player's own space is that space's ratio
   at 10 m, EST, the grains' every range sharing one send; Reverb 7.33, the space's response now of energy one): the offline microphone's has it loaded already; a live context
   is asked for it when a battle's strikes are first asked for (prime), and grains are voices of their own (the ledger's
   grain budget, two) until it comes. */
function grainOn(pl     ){
 const g=grains(pl);
 if(g.state==='ready')return true;
 if(g.state!=='none'||!GRAIN_URL||!pl.ctx.audioWorklet)return false;
 const make=()=>{const node=new AudioWorkletNode(pl.ctx,'cinder-grains',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
  node.connect(pl.bus);g.send=pl.ctx.createGain();g.send.gain.value=CinderGunAudio.reverberant?CinderGunAudio.reverberant(pl.environment,10,null):.35;node.connect(g.send);g.send.connect(pl.envBus(pl.environment));g.node=node;g.state='ready';};
 try{make();return true;}catch(e){}
 g.state='loading';
 pl.ctx.audioWorklet.addModule(GRAIN_URL).then(()=>{try{make();}catch(e){g.state='failed';}},()=>{g.state='failed';});
 return false;
}
function addGrain(pl     ,n     ,ph     ,at     ,buf     ,when     ,vol     ){
 const g=grains(pl),G=CinderGunAudio,sr=pl.ctx.sampleRate;
 const prop=G.propagation(at.distance||0,{occluded:at.occluded,indoor:at.indoor,muffled:at.muffled,reference:at.reference});
 const start=when+prop.delay,w=Math.floor(start/STRIKE.window);
 let slot=g.win.get(w);
 /* A window refused, or given up to a louder sound, is kept as the level it was refused at, and a louder grain of it
    asks again: kept as plain no, one quiet strike's refusal turned away every later one of its tenth of a second, a
    70 dB ring on metal among them (7.0.18's integration review). */
 if(slot===undefined||typeof slot==='number'&&at.db>slot){
  const H=pl.hooks||{},was=typeof slot==='number'?slot:-Infinity;
  /* the voice is held for its own tenth of a second, from its start, so two windows never hold one voice's time between
     them; the grains' tails ring on in the one node past it */
  slot=H.admit?H.admit({db:at.db,dx:at.dx,dy:at.dy,cat:'grains'},(w+1)*STRIKE.window,w*STRIKE.window,'grain'):true;
  if(slot&&slot!==true){const rec=slot;rec.src={stop:()=>{g.win.set(w,rec.db);g.queue=g.queue.filter((q     )=>q.w!==w);if(g.node)g.node.port.postMessage({cut:w});}};}
  g.win.set(w,slot||Math.max(was,at.db));
  if(g.win.size>64)for(const k of g.win.keys()){if(k<w-20)g.win.delete(k);else break;}
 }
 if(!slot||typeof slot==='number'){ST.stats.refused++;logStrike(n,ph,at,'refused');return;}
 if(slot!==true&&at.db>slot.db)slot.db=at.db;          // the window's voice is as loud as its loudest grain
 const b=bankOf(pl,g,buf);
 /* (One ear) on the ear's range, by the grain's loudest (gunaudio.js Player.rangedGain) */
 const pan=clamp(at.pan||0,-1,1),x=(pan+1)*Math.PI/4,gain=pl.rangedGain?pl.rangedGain(prop.gain*vol,buf):prop.gain*vol;
 g.queue.push({b,at:start*sr,gl:Math.cos(x)*gain,gr:Math.sin(x)*gain,a:1-Math.exp(-2*Math.PI*clamp(prop.cutoff,200,sr*.45)/sr),step:buf.sampleRate/sr,w,y:0});
 ST.stats.grained++;logStrike(n,ph,at,'grain',when);
}
function flushGrains(pl     ){
 const g=pl.__strike&&pl.__strike.grains;if(!g||!g.node||!g.queue.length&&!g.drops.length)return;
 g.node.port.postMessage({play:g.queue,drop:g.drops});
 for(const b of g.drops)g.free.push(b);
 g.queue=[];g.drops=[];
}
ST.grainsOf=(pl     )=>pl&&pl.__strike?pl.__strike.grains:null;

/* ---- a door's blow ------------------------------------------------------------------------------------------------ */
/* At the battle's own level for each (breach.js: opened 62 dB at a metre, kicked 120, rammed 126), at the moment it is
   made (the tap's clock for the sound in hand). */
function voiceDoor(d     ,pl     ){
 const AI=A(),SS=root.CinderSoundscape;if(!AI||!SS)return;
 ST.stats.doors++;
 const LM=S.doorLeafModel&&S.doorLeafModel.level||STRIKE.leafLevel,lvl=Number.isFinite(LM[d.kind])?LM[d.kind]:LM.ram||126;
 const ground=d.sim&&d.sim.heightAt?d.sim.heightAt(d.x,d.y)||0:0;
 /* opened or kicked, its own take; rammed (or any other blow), a heavy blow on the leaf: 30 kg at 6 m/s, a few ms long */
 const key=d.kind==='open'||d.kind==='kick'?'leaf|'+d.kind:AI.strike({mat:'door',Edep:STRIKE.ram,m:30,v0:6,c:1,outcome:'stop'}).key;
 const at=SS.heard({x:d.x,y:d.y},lvl,STRIKE.air,ground+1,'sound');
 if(!at){if(logging())logIt({t:d.sim?d.sim.time:0,x:d.x,y:d.y,how:'inaudible',door:d.kind,key});return;}
 /* its own take, else the nearest door's, else 7.0.13's blow on wood */
 const own=want(pl,key)||nearest(pl,key),list=own&&own.length?own:oldTakes(pl,'door','impact');
 if(!list){ST.stats.waiting++;if(logging())logIt({t:d.sim?d.sim.time:0,x:d.x,y:d.y,how:'waiting',door:d.kind,key});return;}
 const vol=.5*at.audible*clamp(Math.pow(10,STRIKE.slope*(lvl-(AI.MAT.door.L))/20),.05,STRIKE.most);
 const src=pl.play(list[(d.sim?d.sim.tick|0:0)%list.length],Object.assign({},at,{volume:vol,rate:1}),'impact');
 if(logging())logIt({t:d.sim?+d.sim.time.toFixed(4):0,x:d.x,y:d.y,how:src?'voice':'refused',door:d.kind,key,old:list!==own||undefined,L1:lvl,db:+at.db.toFixed(1),dist:+at.distance.toFixed(1)});
}

/* ---- the claims -------------------------------------------------------------------------------------------------- */
/* A strike noted above is voiced after its step; a door's blow now; anything else (a tree felled) as it always was. */
function claimPlay(type     ,pl     ,raw     ){
 if(raw&&LAST.has(raw))return;
 const d     =DOOR.cur,p=player();
 if(type==='impact'&&d&&raw&&raw.x===d.x&&raw.y===d.y&&p){voiceDoor(d,p);return;}
 ST.stats.passed++;
 const base=T.soundscapePlay&&T.soundscapePlay();if(base)base(type,pl);
}
T.claim('impact','strike',claimPlay);
T.claim('ricochet','strike',claimPlay);

/* ---- (Mount up 7.150) a vehicle's doors ---------------------------------------------------------------------------
   The battle's doors (doors.ts) say what happened at a leaf and with how much (raw: its kind, the energy it came with,
   its mass, its material, where). A strike (shut, ajar, a tap on the frame, the check strap's stop, a ramp's edge on the
   ground, a tailgate on its chains) is the leaf's own material struck at that energy, through impact-audio.js's physics as
   every strike is: a 27 J slam of a utility's door is its sheet's thump some 18 dB under the material's figure at 1.7 kJ.
   The latch is its own small take on top: drawn when the handle is pulled, caught when it shuts, ajar or pushed to. */
const VDL     ={draw:66,catch:76};
function voiceVDoor(r     ,pl     ,sm     ){
 const AI=A(),SS=root.CinderSoundscape;if(!AI||!SS||!SS.heard||!r)return;
 ST.stats.vdoors++;
 const kind=r.kind,E=Math.max(0,+r.energy||0),z=Number.isFinite(r.z)?r.z:(sm&&sm.heightAt?(sm.heightAt(r.x,r.y)||0)+1:1);
 const when=T.mapTime?T.mapTime(sm?sm.time:0,pl.ctx.currentTime):undefined;
 if(kind!=='latch'&&kind!=='click'&&E>.03){
  const mat=AI.MAT[r.material]?r.material:'car',m=Math.max(1,+r.mass||30);
  const ph=AI.strike({mat,Edep:E,m,v0:Math.max(.3,Math.sqrt(2*E/m)*1.7),c:1,outcome:'stop'},levels());
  const at=SS.heard({x:r.x,y:r.y},ph.L1,STRIKE.air,z,'sound');
  const list=at?takes(pl,ph):null;
  if(at&&list){pl.play(list[(sm?sm.tick|0:0)%list.length],Object.assign({},at,{when,volume:volumeOf(ph,at.audible),rate:1}),'impact');}
  if(logging())logIt({t:sm?+sm.time.toFixed(4):0,x:r.x,y:r.y,how:at?list?'voice':'waiting':'inaudible',vdoor:kind,key:ph.key,E:+E.toFixed(2),L1:+ph.L1.toFixed(1)});
 }
 const latch=kind==='latch'?'draw':kind==='shut'||kind==='ajar'||kind==='click'?'catch':null;
 if(!latch)return;
 const key='vdoor|'+latch,lvl=VDL[latch]+(kind==='click'?-6:0),at=SS.heard({x:r.x,y:r.y},lvl,STRIKE.air,z,'sound');
 if(!at)return;
 const list=want(pl,key);if(!list||!list.length)return;
 pl.play(list[(sm?sm.tick|0:0)%list.length],Object.assign({},at,{when,volume:.5*at.audible*clamp(Math.pow(10,STRIKE.slope*(lvl-AI.MAT.door.L)/20),.05,STRIKE.most),rate:1}),'impact');
}
T.claim('vdoor','doors',(type     ,pl     ,raw     ,sm     )=>{const p=player();if(p&&raw)try{voiceVDoor(raw,p,sm);}catch(e){}});

/* ---- once a frame: a new battle's strikes asked for, the whines' count, the bank's places given up -------------- */
let lastSim     =null,lastPlayer     =null;
T.onFrame((sm     )=>{
 whinesThisFrame=0;
 const pl=player();
 if(pl&&(sm!==lastSim||pl!==lastPlayer)){lastSim=sm;lastPlayer=pl;try{prime(pl,sm);}catch(e){}}
 if(pl)flushGrains(pl);
});
if(SW())SW().register('impact-audio.js');
ST.prime=prime;ST.materialOf=materialOf;ST.voiceDoor=voiceDoor;ST.voiceVDoor=voiceVDoor;ST.grainCode=GRAIN_CODE;
if(typeof module!=='undefined'&&module.exports)module.exports=ST;
})(typeof window!=='undefined'?window:globalThis);
