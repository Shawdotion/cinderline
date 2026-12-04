/* GENERATED from src/pristan-cold.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — COLD WATER: DAGGER 22 going into the backwater at the thaw, and its crew brought out (a mission registered
   with mode-pristan.js).

   THE JOB. DAGGER 22, a special operations H-60, took a burst on a low pass over the backwater. The battle opens twenty to
   forty seconds before it goes in. What fails (the second engine starving after the first was shot out, or the tail
   rotor's drive shaft letting go), how high and how fast it is flying then, and so where it comes down and how hard, are the
   fall's own (rotors.ts rotorFall and rotorGround); each man's injuries come from the impact by his seat, and from a round
   that found him in the burst. It sinks, and what floats out of it drifts. Four crew in water a degree or two over
   freezing.

   THE CREW decide for themselves (cold.js's swimmer): the cold shock first, then a mate whose face is in the water, then a
   bank their arms will still reach. What this file adds is what aircrew bring with them: an evasion plan written before
   the flight (the island, away from the town; the willows on the bank below the stage), from which a man who keeps his
   head takes the place the current will carry him to, and a man of little nerve the nearest bank; ashore, he gets into
   cover and lies up; his survival radio every two minutes while his hands work, with or without an answer to the questions
   that prove who he is (cold.js survivalCall); his strobe when our aircraft are near, out when theirs are close; found at
   arm's length by armed men, alone, hurt or with nothing to fight with, he gives himself up.

   THE RESCUE goes on what our side knows: the Mayday, the radio calls (each with its error and its age), a strobe seen
   through a crew's goggles, a head in the water seen from the air. JOLLY 11 and 12, HH-60s on airborne alert behind the
   river, turn in when the rescue's commander has had a minute with the Mayday; a man of the trade rides the hoist down
   (rotors.ts rotorHoist: the penetrator, or a litter for a man who cannot hold himself or has been in the cold half an
   hour), issued a drysuit and fins whatever his trade. Each man located is given to whoever will reach him first: an
   aircraft (its flight, and the lifts ahead of him) or the SOC-R with its CRRC and their boat crews, holding on the main
   river and sent down the backwater as the second way. A man ashore is lifted only once he has proved who he is: a voice
   from the enemy's bank may be the enemy's. The second aircraft covers, its door guns held until it is fired on, and lifts
   too when a man is nearer it. An aircraft hit hard between lifts breaks off with what it has; one with men aboard and
   nobody left it could lift goes home. The armed H-60s are a knob (st.daps): two on a stand-off orbit, weapons tight, called
   by a JOLLY's crew onto a man, or a boat, they see firing near them. Men of the rescue a lost aircraft or boat puts down are
   brought out as the crew are; nothing of the rescue left to come for men still out there, they are left behind.

   THE OTHER SIDE is Life's (life.js): it heard the aircraft, and it hears it go in (a helicopter coming down close by: the
   enemy in the place, the alarm); what it does then is its own: the launch out with its light and its gun free, the duty
   section to the bank, the drone up, fire on the island if its picture puts the crew there.

   THE MEASURES: the crew alive at the end (out with the rescue: the hospital), each man's core temperature and blood, his
   time in the water, how he came out of it (upright on the hoist or in a litter, into a boat, waded, up a ladder), the
   rescuers lost, the crew taken; the garrison's night beside it.

   Figures EST unless a source is named. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const PM=S.pristanMissions;if(!PM||!PM.register)return;

const CW     ={
 /* DAGGER 22's pass: when it goes in (s after the battle opens: the design's twenty to forty), how high over the water it
    flies (m: a night low pass, EST) and how fast (m/s: under its one-engine limit, rotors.ts flies 0.6 of its top speed on
    one), the share of passes on which it is the tail rotor's drive that goes rather than the second engine, and a round's
    work on the crew before it (the chance a pilot behind his armoured seat, or a man at a cabin window, was hit in the
    burst, and how hard: rotors.ts's crew hurt, under 1) */
 pass:{inAt:[20,40],over:[15,30],v:[32,42],tail:.3,hits:{pilot:.08,cabin:.22},hurt:[.25,.8]},
 /* the map's places where it would come down mid-stream (B1's) that leave this much of the backwater below them on the
    map (m): the current carries a man in the shock and then swimming 150 to 300 m, and the battle has nothing of the river
    beyond its edge (from (184, 880) the crew were at the edge in four minutes) */
 below:450,
 /* the noise of it going in (dB at 1 m, EST: the blades striking the water and the airframe hitting it) */
 crashL1:125,
 /* the evasion plan's places (written before the flight from the imagery): a shore to come out on, as a span of the water's
    edge; a man takes the point of it his crossing brings him to (the current sets him down), if his arms will take him
    that far by his own sense of it (cold.js coldReach, which keeps two-fifths in hand; times this); the island first,
    away from the town and its people (the survival school's first rule), the willows below the stage if the island is
    beyond him; the island's north end left out of the plan when the post there is in the picture it was written from. A
    man of less nerve than this makes for the nearest bank (cold.js). */
 epa:[{key:'island',label:'the island',x:117,y:[90,980],postY:150},
      {key:'willows',label:'the willows south of the stage',x:261,y:[812,992]}],
 spare:1,nerve:.35,aimEvery:2,
 /* ashore: cover within this of where he came out (m); a man who has not got there in this long lies up where he is (s);
    found: armed men of theirs this near who see him (m) */
 hide:60,hideFor:90,found:12,
 /* the rescue: the Mayday went out this long before the battle opened (s, as it was hit), the commander's decision to
    commit (s, EST: a witnessed loss with a Mayday and its position), the JOLLYs' airborne alert behind the river (m west of
    the map: EST, a package covering a night's special operations holds a few minutes' flight away), the initial point over
    the main channel abreast of the place (m west of the map's edge), the circles they hold and look on (m); the cover's
    circle, off to the west of where it went in (m) over the island and the near half of the water, away from the town's
    guns (a circle over the quay at sixty metres was hit three times in a minute by the company turned out, and broke off),
    and its height (m) */
 mayday:[4,12],decide:[45,90],alert:[12000,18000],ip:-260,ipR:300,coverOff:-150,coverR:150,coverH:60,searchR:150,searchH:35,
 /* the hoist: the hover over him (m); a lift upright and in a litter (s, rotors.ts's measure: about 160 and 320), a call's
    worth (s: a man in the water drifts with the current, 0.8 m/s); how far a crew's goggles and the aircraft's imager find a
    head in the water (m, EST: a man in cold water is warm against it); how near another man may be to go on the same job */
 hoistH:30,lift:160,litter:320,fresh:240,see:300,group:600,together:150,
 /* an aircraft hit this many times in this long is too hot to hold a hover (EST): it breaks off */
 hot:3,hotFor:20,
 /* the SOC-R and its CRRC: holding on the main river (m above the backwater's mouth, EST) at full throttle (m/s), into the
    backwater at its north end and down to a point on the island's side above where the aircraft went in (m), and picking
    men out of the water as THE BARGE's does (stand off on the stream's side, drift with him, call him in, a line on a man
    who cannot swim) */
 soc:{far:[3000,5000],v:20.6,at:{x:152,y:10},exit:{x:140,y:8},wait:{x:150,up:80},stand:12,mid:186,pick:25,call:120,line:9},
 /* the armed H-60s (the knob): their orbit off the place (m east of it, over the lower town), its radius, height, and how
    long between calls (s) */
 dap:{r:450,h:120,off:430,every:30},
 /* the rescue's men by trade, in each aircraft: its leader, who stays at the door with the crew, and the man who rides the
    hoist down (a pararescueman; of another trade, its medic) */
 roles:{pj:['MEDIC','MEDIC'],seal:['RIFLE','MEDIC'],ranger:['RIFLE','MEDIC'],infantry:['RIFLE','MEDIC'],delta:['RIFLE','MEDIC'],cct:['RIFLE','MEDIC'],swcc:['RIFLE','MEDIC']}
};
PM.cold=CW;

/* A draw of the battle's own from what it is about, never its dice: mode-pristan.js's mixing, finished with murmur3's
   avalanche (without it seeds 11, 12 and 13 drew 0.68, 0.67 and 0.78 for the same question, and put DAGGER 22 down at the
   same place, the same way, with the same failure, in all three). */
function hash(...a       ){let h=2166136261;for(const v of a){h^=(v|0)+0x9e3779b9;h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;}
 h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)/4294967296;}
const band=(b     ,...a       )=>b[0]+hash(...a)*(b[1]-b[0]);
const mine=(sim     )=>!!(sim&&sim.pristan&&sim.pristan.mission==='cold'&&sim.pristan.job&&S.pristanOn&&S.pristanOn(sim));
const gone=(c     )=>!c||c.state==='SUNK'||c.state==='GONE';
const nameOf=(sim     ,u     )=>u?(sim.ensurePerson?sim.ensurePerson(u).name:'a man'):'a man';
const tell=(sim     ,src     ,what     ,kind      ,age      )=>sim.sofTell?sim.sofTell(src,what,age||0,kind||'air'):null;
const flying=(sim     ,h     )=>!!h&&sim.rotorLive(h)&&h.state!=='FALLING';
/* A boat that can still go anywhere: afloat, and a man of its crew alive and able in a crew's seat (craft.js lets any of
   them take the helm). A boat whose crew are dead drifts, and reaches nobody. */
const drives=(sim     ,c     )=>!!c&&!gone(c)&&c.seats.some((q     )=>{if(q.id==null||q.role==='pax')return false;const u=sim.unitById(q.id);return!!u&&!u.dead&&!u.incapacitated;});
const theirs=(J     ,id     )=>J.crew.includes(id)||J.downed.includes(id);
function event(sim     ,J     ,text     ){J.log.push({t:Math.round(sim.time),at:sim.pristanClock(),text});if(J.log.length>200)J.log.shift();sim.pristanEvent('cold',text);}

/* ---- DAGGER 22 going in ------------------------------------------------------------------------------------------- */

/* The fall run ahead, to lay the pass so that it goes in at its time: rotors.ts's fall as it flies it (fallOnto's speed
   into the water; rotorsStep's FALLING: its height lost at six-tenths of that and two metres a second at least, its way
   lost at 3 m/s each second, forward at no more than the fall's own speed). Its seconds and its metres. */
function fallAhead(how     ,H     ,wet     ,v     ){
 const vz=how==='autorotates'?(H>120||v>25&&H>8?3.4:Math.sqrt(19.62*H*.55+4)):2.6;
 const sink=Math.max(1,H>.4?Math.max(2,vz*.6):1),fs=how==='autorotates'?Math.min(v,22):Math.min(v,30),dt=1/30;
 let h=H,s=v,d=0,t=0;
 while(h>wet&&t<120){h-=sink*dt;s=Math.max(0,s-3*dt);d+=Math.min(s,fs)*dt;t+=dt;}
 return{t,d};
}
/* The pass, laid along the backwater through one of the map's places where it would come down mid-stream (B1's), so that
   the second failure comes at its time and the fall ends there; and the burst's work before the battle opened. */
function pass(sim     ,M     ,J     ){
 const seed=M.seed,Pl=sim.pristanPlace,C=CW.pass;
 let ditch=(Pl.ditch||[]).filter((p     )=>sim.map.h-p.y>=CW.below);if(!ditch.length)ditch=Pl.ditch&&Pl.ditch.length?Pl.ditch:[{x:184,y:500}];
 const D=ditch[Math.floor(hash(seed,901)*ditch.length)%ditch.length];
 const south=hash(seed,902)<.5,dir=south?1:-1;
 const inAt=band(C.inAt,seed,903),over=band(C.over,seed,904),v=band(C.v,seed,905);
 const tail=hash(seed,906)<C.tail,how=tail?'runs on':'autorotates',wet=sim.waterDepth(D.x,D.y)||5;
 const F=fallAhead(how,over+wet,wet,v);
 /* (the failure is looked for each half second: it is put on one) */
 const failAt=Math.max(2,Math.round((inAt-F.t)*2)/2),back=v*failAt+F.d,H=over+wet;
 const h=sim.rotorMake('h60',0,{x:D.x,y:D.y-dir*back,angle:dir*Math.PI/2,h:H,speed:v,state:'ENROUTE',callsign:'DAGGER 22',skill:.88});
 /* (on to a hold far down the river, not 'out': rotors.ts counts an aircraft more than 150 m off the map on its way out as
    gone, and the pass may begin further off than that) */
 sim.rotorFly(h,[{x:D.x,y:D.y,h:H,v},{x:D.x,y:D.y+dir*2000,h:H,v}],'hold',{hold:{x:D.x,y:D.y+dir*2000,r:300},task:'pass'});
 h.damaged=true;h.why='hit on a low pass over the backwater';h.wantsOut=true;
 if(tail)h.parts.tailShaft.hp=Math.round(h.parts.tailShaft.hp*.12);
 else{h.parts.engineR.lost=true;h.parts.engineR.hp=0;h.power=.5;h.leak=.3;}
 h.crew.forEach((c     ,i     )=>{if(hash(seed,907,i)<(i<2?C.hits.pilot:C.hits.cabin))c.hurt=band(C.hurt,seed,908,i);});
 sim.rotorSay(h,tail?'Hit: the tail rotor\'s drive shaft is shaking itself apart.':'Hit: number two engine out, fuel streaming; number one losing pressure.');
 /* its crew's hands are on the emergency and its gunners braced for the water: the door guns hold unless it is fired on
    again (rotors.ts's hold, lifted by a hit or a man seen firing at it) */
 if(sim.rotorGuns)sim.rotorGuns(h,true,'an emergency: the crew braced for the water');
 J.dagger=h.id;
 J.pass={ditch:{x:D.x,y:D.y},heading:south?'south':'north',over:Math.round(over),speed:Math.round(v),fails:tail?'the tail rotor drive':'the second engine',how,failAt,
  inAt:Math.round(inAt),part:tail?'tailShaft':'engineL',crewHit:h.crew.filter((c     )=>c.hurt>0).map((c     )=>c.role)};
}
/* The second failure at its time: the part goes, and the fall is rotors.ts's (rotorFail). */
function failing(sim     ,J     ){
 const h=sim.rotorById(J.dagger),Pa=J.pass;
 if(!h||J.failed!=null||sim.time<Pa.failAt||h.state==='DOWN'||h.state==='FALLING')return;
 J.failed=Math.round(sim.time*10)/10;
 h.parts[Pa.part].lost=true;h.parts[Pa.part].hp=0;
 sim.rotorFail(h,Pa.part,Pa.part==='engineL'?'Number one engine flames out: both gone.':'The tail rotor\'s drive shaft parts.');
 tell(sim,'DAGGER 22',Pa.part==='engineL'?'both engines gone: autorotating, going in on the water':'tail rotor gone: running it on to the water');
}
/* In the water: where, and how hard; and the noise of it, which the town and the garrison hear by Life's own ears
   (sound-level.js, the one way a sound goes: to them a helicopter coming down close by, which is the enemy in the place). */
function crashed(sim     ,J     ,h     ){
 if(h.id===J.dagger){
  J.crash={x:Math.round(h.x),y:Math.round(h.y),t:Math.round(sim.time*10)/10,at:sim.pristanClock(),v:+(h.impactV||0).toFixed(1),how:h.fallHow||null,
   wet:!!h.sink,depth:h.sink?+h.sink.depth.toFixed(1):0};
  event(sim,J,'DAGGER 22 goes into the backwater at '+J.crash.v+' m/s'+(h.sink?', and is sinking':''));
 }else event(sim,J,h.callsign+' is down'+(h.sink?' in the water':''));
 if(sim.soundEvent)sim.soundEvent('landing',h.x,h.y,{L1:CW.crashL1,by:'team:0'});
}

/* ---- the crew ----------------------------------------------------------------------------------------------------- */

/* Ours in it now, to be brought out: DAGGER 22's crew, and anyone of ours a lost aircraft or boat put in the water (where he
   went in is known: the boat or the aircraft going down is on our net, or seen from the other aircraft). */
function survivors(sim     ,J     ){
 for(const u of sim.units)if(u.team===0&&u.swimmer&&!u.dead&&!theirs(J,u.id)){J.downed.push(u.id);downAt(sim,J,u);
  event(sim,J,nameOf(sim,u)+' of '+(u.squad||'the rescue')+' is in the water');}
 const out=[];
 for(const id of J.crew.concat(J.downed)){const u=sim.unitById(id);if(u&&!u.dead&&!u.pw&&!u.surrendered&&!u.aboardHost&&!u.onCable&&!u.extractedOff)out.push(u);}
 return out;
}
/* A place of his evasion plan: the point of its shore his crossing comes to with the current setting him down, or null if
   the place is beyond what his arms will do. */
function aimFor(sim     ,u     ,A     ){
 const cur=sim.coldCurrentAt(u.x,u.y),pace=Math.max(.15,sim.coldPace(u,true)||.4),reach=sim.coldReach(u)*CW.spare;
 const y=u.y+cur.y*Math.abs(A.x-u.x)/pace;
 if(y>A.y[1]+20)return null;
 const p={x:A.x,y:clamp(y,A.believedPost?Math.max(A.y[0],A.postY):A.y[0],A.y[1]),label:A.label,key:A.key};
 return Math.hypot(p.x-u.x,p.y-u.y)<=reach?p:null;
}
function crewWater(sim     ,J     ,u     ,k     ){
 if(u.swimmer.by==='order'||sim.time<(k.aimAt||0))return;
 k.aimAt=sim.time+CW.aimEvery;
 const p=sim.ensurePerson?sim.ensurePerson(u):null,nerve=p&&p.traits&&p.traits.composure!=null?p.traits.composure:.5;
 let ev=null;
 if(nerve>=CW.nerve&&sim.coldSere(u))for(const A of J.epa){ev=aimFor(sim,u,A);if(ev)break;}
 u.evasion=ev;
 /* (said once for each place he swims for, once cold.js has him swimming for it: his plan's, or the nearest way out) */
 const Sw=u.swimmer,swim=Sw.mode==='swim'&&!!Sw.goal&&!!Sw.why;
 const going=!swim?null:ev&&Sw.why===ev.label?ev.key:Sw.why;
 if(going&&going!==k.said){k.said=going;k.plan=ev&&going===ev.key?ev.key:'nearest';
  event(sim,J,nameOf(sim,u)+' swims for '+(ev&&going===ev.key?ev.label+', his evasion plan\'s place':Sw.why+(nerve<CW.nerve?', the nearest way out':'')));}
}
function foesNear(sim     ,u     ,r     ){const out=[];for(const v of sim.units)if(v.team===1&&v.alive&&!v.civilian&&!v.noFirearm&&!v.aboardHost&&Math.abs(v.x-u.x)<r&&Math.abs(v.y-u.y)<r&&dist(u,v)<r)out.push(v);return out;}
function crewNear(sim     ,J     ,u     ){return J.crew.some((id     )=>{const v=sim.unitById(id);return v&&v!==u&&v.alive&&!v.aboardHost&&dist(u,v)<15;});}
/* Ashore: into cover and down; the radio while his hands work, his strobe for our aircraft; found, he gives himself up. */
function crewAshore(sim     ,J     ,u     ,k     ){
 const now=sim.time;
 if(!k.ashore){
  const C=u.cold||{};
  k.ashore={t:Math.round(now),at:sim.pristanClock(),x:Math.round(u.x),y:Math.round(u.y),how:C.how||'wade'};
  const A=J.epa.find((A     )=>Math.abs(A.x-u.x)<40&&u.y>=A.y[0]-30&&u.y<=A.y[1]+30);
  k.where=A?A.label:'the '+(u.x<186?'island':'town')+'\'s bank';
  let best=null,bd=CW.hide;
  for(const z of sim.zones||[]){if(z.type!=='grove'||!z.willow)continue;const d=Math.hypot(z.x-u.x,z.y-u.y);if(d<bd&&sim.waterDepth(z.x,z.y)<.1){bd=d;best=z;}}
  k.hide=best&&sim.standable?sim.standable({x:best.x,y:best.y}):{x:u.x,y:u.y};
  u.manual=true;u.manualUntil=0;u.roe='hold';u.roeOrder='hold';u.stanceOrder='crouch';u.paceOrder='walk';
  u.path=best&&u.alive&&sim.pathTo?sim.pathTo(u,k.hide):[];u.goal=k.hide;
  if(u.alive)u.intent='Ashore: making for cover';
  event(sim,J,nameOf(sim,u)+' is out of the water on '+k.where+' ('+k.ashore.how+')');
 }
 if(!u.alive)return;
 if(!k.hidden&&(dist(u,k.hide)<2.5||now-k.ashore.t>CW.hideFor||!u.path.length&&now-k.ashore.t>5)){
  k.hidden=Math.round(now);u.path=[];u.goal=null;u.stanceOrder='prone';u.posture='prone';
  u.intent='Lying up in cover on '+k.where+': waiting for the rescue';
 }
 /* the radio, as in the water (cold.js coldSignals): every two minutes while his hands still work */
 const R=u.survivalRadio,C=u.cold;
 if(R&&R.ok&&(!C||C.hands>=.35)&&(R.lastCall==null||now-R.lastCall>=120))sim.survivalCall(u);
 /* the strobe: on once he has called and one of our aircraft is near enough to be looking for it; out with theirs close */
 const foe=foesNear(sim,u,60);
 if(u.irStrobe===false&&R&&R.calls>0&&!foe.length&&(sim.rotors||[]).some((h     )=>h.team===0&&flying(sim,h)&&Math.hypot(h.x-u.x,h.y-u.y)<1500)){u.irStrobe=true;event(sim,J,nameOf(sim,u)+' switches on his strobe');}
 else if(u.irStrobe===true&&foe.length){u.irStrobe=false;event(sim,J,nameOf(sim,u)+' puts his strobe out: men of theirs close by');}
 /* found: armed men of theirs at arm's length who see him, and he alone, hurt or with nothing to fight with */
 const close=foe.filter(v=>dist(u,v)<CW.found&&(v.seen||[]).includes(u.id));
 if(close.length&&(close.length>=2||u.noFirearm||(u.wounds||[]).length||!crewNear(sim,J,u))){
  if(sim.takePrisoner)sim.takePrisoner(u,1,'surrendered');else u.surrendered=true;
  J.taken.push({id:u.id,t:Math.round(now),at:sim.pristanClock()});
  event(sim,J,nameOf(sim,u)+' is found on '+k.where+' and gives himself up');
 }
}
/* A man's strobe as a light (jtac.js): seen through any goggles with a line to it, ours and theirs, and by our crews from
   the air. cold.js switches u.irStrobe on in the water, and this file ashore; this makes it shine. */
function strobe(sim     ,u     ){
 if(!sim.jtacStrobe)return;
 const on=u.irStrobe===true&&!u.dead&&!u.aboardHost&&!u.onCable&&!u.pw&&!u.surrendered;
 const L=sim.jtac&&sim.jtac.lights.find((l     )=>l.of===u.id&&l.kind==='strobe');
 if(on&&!(L&&L.on))sim.jtacStrobe(u,true,{shroud:false});
 else if(!on&&L&&L.on)sim.jtacSwitch(L,false);
}
/* Out with the rescue: by whom, how (out of the water upright or in a litter, into a boat; or lifted from the bank where he
   lay up), and his core and blood as he came aboard. */
function pickedUp(sim     ,J     ,u     ,k     ){
 const H=u.aboardHost,C=u.cold||{};
 k.out={by:H.callsign||null,at:sim.pristanClock(),t:Math.round(sim.time),from:k.cable?k.cable.wet?'the water':'the bank':H.T?'the water':'the bank',
  how:k.cable?(k.cable.litter?'hoist, in the litter':'hoist, upright'):H.T?'into the boat':'aboard',core:u.coreT!=null?+u.coreT.toFixed(2):null,blood:u.vitals?+u.vitals.blood.toFixed(2):null,
  water:C.how||null};
 event(sim,J,nameOf(sim,u)+' is aboard '+(H.callsign||'')+' ('+k.out.how+' from '+k.out.from+'; core '+(k.out.core??'-')+' °C, blood '+(k.out.blood??'-')+')');
}
function crewMind(sim     ,J     ){
 for(const id of J.crew.concat(J.downed)){
  const u=sim.unitById(id);if(!u)continue;
  const k=J.man[id]||(J.man[id]={});
  strobe(sim,u);
  if(u.swimmer)k.wetAt=sim.time;
  if(u.onCable&&!k.cable)k.cable={litter:!!u.onCable.litter,wet:k.wetAt!=null&&sim.time-k.wetAt<3};
  /* (not one of the rescue still in his own aircraft as it goes down) */
  if(u.aboardHost&&!k.out&&!u.dead&&u.aboardHost.state!=='FALLING'&&u.aboardHost.state!=='DOWN')pickedUp(sim,J,u,k);
  if(u.dead||u.pw||u.surrendered||u.aboardHost||u.onCable)continue;
  /* an aircraft in the hover for him: he cracks a chemlight on its lanyard and shows it (survival school's last signal, for
     the man on the hook coming down; any goggles see it) */
  if(u.alive&&!k.chem&&(u.chemlights||0)>0&&sim.jtacLight&&(sim.rotors||[]).some((h     )=>h.team===0&&h.state==='HOVER'&&h.hover&&h.hover.track===u.id&&Math.hypot(h.x-u.x,h.y-u.y)<80)){
   u.chemlights--;k.chem=Math.round(sim.time);sim.jtacLight('chemlight',null,{team:0,of:u.id,by:u.id,on:true});}
  if(u.swimmer){if(u.alive&&J.crew.includes(id))crewWater(sim,J,u,k);continue;}
  if(J.crew.includes(id)&&u.cold&&u.cold.out!=null&&(u.alive||u.incapacitated))crewAshore(sim,J,u,k);
 }
}

/* ---- what our side knows of them ---------------------------------------------------------------------------------- */

function know(J     ,id     ){return J.know[id]||(J.know[id]={x:null,y:null,t:-1e9,src:null,auth:false,authAt:null,calls:0,fails:0,wet:true,first:null,light:null});}
function locate(sim     ,J     ){
 const now=sim.time,calls=sim.survivalCalls||[];
 while(J.callsRead<calls.length){
  const c=calls[J.callsRead++];if(c.team!==0)continue;
  const u=sim.unitById(c.by),k=know(J,c.by);
  k.x=c.x;k.y=c.y;k.t=c.t;k.src='radio';k.wet=c.inWater;k.calls++;
  if(c.auth){if(!k.auth)k.authAt=c.t;k.auth=true;}else k.fails++;
  if(k.first==null)k.first=c.t;
  tell(sim,nameOf(sim,u)+' ('+(u&&u.squad?u.squad.replace(/ CREW$/,''):'DAGGER 22')+')','on the survival radio: '+c.text+(c.auth?'':'; he cannot answer the authentication')+'; a fix good to '+c.err+' m','radio');
 }
 for(const b of J.birds.concat(J.daps)){
  const h=sim.rotorById(b.id);if(!flying(sim,h))continue;
  /* strobes through the crew's goggles */
  if(sim.irLightsSeenFromAir)for(const s of sim.irLightsSeenFromAir(h,0)){
   const u=s.light.of!=null?sim.unitById(s.light.of):null;if(!u||u.aboardHost||u.dead)continue;
   const k=know(J,u.id);
   k.x=u.x;k.y=u.y;k.t=now;k.src='strobe';k.wet=!!u.swimmer;if(k.first==null)k.first=now;
   if(k.light==null){k.light=Math.round(now);tell(sim,b.callsign,'an IR '+(s.light.kind==='strobe'?'strobe':'chemlight')+' in sight: '+(u.swimmer?'a man in the water':'a man on the bank'));}
  }
  /* a head in the water, low and near: goggles and the aircraft's imager */
  const base=sim.rotorBase(h),cx=clamp(h.x,0,sim.map.w),cy=clamp(h.y,0,sim.map.h);
  if(base-(sim.heightAt(cx,cy)+sim.waterDepth(cx,cy))>150)continue;
  const eye={x:h.x,y:h.y,z:base+1.6};let fresh=0;
  for(const u of survivors(sim,J)){
   if(!u.swimmer||u.swimmer.under||u.swimmer.covered)continue;
   const k=know(J,u.id);if(now-k.t<2)continue;
   if(Math.abs(u.x-h.x)>CW.see||Math.abs(u.y-h.y)>CW.see||Math.hypot(u.x-h.x,u.y-h.y)>CW.see)continue;
   if(sim.rotorLine&&!sim.rotorLine(eye,{x:u.x,y:u.y,z:u.swimmer.surface+.15}))continue;
   if(k.src!=='eyes'&&k.src!=='strobe'||now-k.t>30)fresh++;
   k.x=u.x;k.y=u.y;k.t=now;k.src='eyes';k.wet=true;if(k.first==null)k.first=now;
  }
  if(fresh)tell(sim,b.callsign,(fresh>1?fresh+' men':'a man')+' in the water in sight');
 }
}
/* One of the rescue down: known where he went down, and one to lift from then on (the place is the net's; the hover finds
   him there, or where the current has taken him). */
function downAt(sim     ,J     ,u     ){
 if(J.downAt[u.id]!=null)return;
 J.downAt[u.id]=sim.time;
 const k=know(J,u.id);k.x=u.x;k.y=u.y;k.t=sim.time;k.src='seen';k.wet=!!u.swimmer;if(k.first==null)k.first=sim.time;
}
/* Where we would look for him now: the last we had, carried on by the current since (a man in the water). */
function believedAt(sim     ,J     ,u     ){
 const k=J.know[u.id];if(!k||k.x==null)return null;
 if(!k.wet)return{x:k.x,y:k.y};
 const c=sim.coldCurrentAt(k.x,k.y),age=sim.time-k.t;
 return{x:k.x+c.x*age,y:clamp(k.y+c.y*age,0,sim.map.h)};
}
/* Lifted on what we know: located lately (a strobe in sight now is enough); ashore, only once he has proved who he is. One
   of the rescue down is one to lift from the moment he went down (downAt). */
function liftable(sim     ,J     ,u     ){
 if(J.downAt[u.id]!=null)return true;
 const k=J.know[u.id];if(!k||k.x==null)return false;
 if(sim.time-k.t>CW.fresh)return false;
 return!!u.swimmer||k.auth;
}

/* ---- the rescue ----------------------------------------------------------------------------------------------------- */

function makeBirds(sim     ,M     ,J     ){
 const tr=M.trade,R=CW.roles[tr]||CW.roles.pj,y0=J.pass.ditch.y,far=band(CW.alert,M.seed,911);
 ['JOLLY 11','JOLLY 12'].forEach((cs,i)=>{
  const h=sim.rotorMake('h60',0,{x:-far-i*300,y:y0+(i?-250:0),angle:0,h:60,speed:55,state:'WAITING',callsign:cs,skill:.86});
  const men=R.map((role     ,k     )=>sim.pristanMan(tr,role,cs+' TEAM',{x:3,y:clamp(y0,3,sim.map.h-3)},300+i*10+k,{lead:k===0,name:cs+'\'s rescue team'}));
  /* the man who rides the hoist down, whatever his trade, in a drysuit and fins: the Vir at the thaw */
  sim.sofKit(men[1],{swimmer:true});
  /* (aboard an aircraft still on its alert, off the map: held at its edge until it flies, as rotors.ts then carries them) */
  for(const u of men){sim.rotorBoard(h,u);u.x=3;u.y=clamp(y0,3,sim.map.h-3);u.coldRescue=true;}
  J.birds.push({id:h.id,callsign:cs,low:i===0,men:men.map((u     )=>u.id),phase:'ALERT',lifts:0,jobs:0,broke:null,home:null,inAt:null,orbitAt:null,hits:0,hitLog:[]});
  J.team.push(...men.map((u     )=>u.id));
 });
 if(M.st.daps){
  ['VIPER 31','VIPER 32'].forEach((cs,i)=>{
   const h=sim.rotorMake('dap',0,{x:-far-600-i*300,y:y0+(i?300:150),angle:0,h:80,speed:60,state:'WAITING',callsign:cs,skill:.88});
   if(sim.jtacTight)sim.jtacTight(h,true);
   J.daps.push({id:h.id,callsign:cs,phase:'ALERT',callAt:-1e9,calls:0});
  });
 }
}
/* The second way: the SOC-R down the backwater from the main river, its crew of four boat crewmen, the CRRC in tow with two
   more. Made when it comes in at the north end; down to wait above the place on the island's side. Weapons free (never on
   a townsman, craft.js): it comes into water already alarmed, for men the other side is out looking for, and an armed boat
   or man of theirs is the threat to them (on THE BARGE's 'return', for a covert run, it held its fire at the island's point
   while the patrol launch's DShK killed three of its crew in a second at eighty metres). */
function makeBoat(sim     ,M     ,J     ){
 const A=CW.soc.at;
 const crew=['HELM','GUN','GUN','GUN'].map((r,i)=>sim.pristanMan('swcc',r,'SOC-R',A,600+i,{lead:i===0,name:'the SOC-R\'s crew'}));
 const bc=['HELM','RIFLE'].map((r,i)=>sim.pristanMan('swcc',r,'CRRC',A,610+i,{lead:i===0,name:'the CRRC\'s crew'}));
 for(const u of crew.concat(bc)){if(!u.lpu)u.lpu='vest';u.immersion='drysuit';}
 const soc=sim.rcLaunch('socr',A,{team:0,crew,callsign:'SOC-R',roe:'free',angle:Math.PI/2,throttle:'full'});
 if(!soc)return null;
 const rb=sim.rcLaunch('crrc',{x:A.x,y:A.y-6},{team:0,crew:bc,callsign:'CRRC',roe:'free',angle:Math.PI/2,throttle:'drift'});
 if(rb)sim.rcTow(soc,rb);
 J.boat={id:soc.id,crrc:rb?rb.id:null,crew:crew.concat(bc).map(u=>u.id),inAt:Math.round(sim.time),out:null,picked:[],pickLast:null,lineOn:[],crrcOut:null,crrcFor:null,lost:null};
 J.team.push(...J.boat.crew);
 const y=J.crash?J.crash.y:J.pass.ditch.y;
 sim.rcTo(soc,{x:CW.soc.wait.x,y:clamp(y-CW.soc.wait.up,40,sim.map.h-40)},{throttle:'half'});
 if(sim.refreshCommandStructure&&sim.commandNet)sim.refreshCommandStructure();
 if(CinderSim.menMoved)CinderSim.menMoved();
 tell(sim,'SOC-R','into the backwater from the north, the CRRC in tow','boat');
 return soc;
}
/* Who will reach him first (s, EST): an aircraft by its flight and the lifts already ahead of him; the boat by its run (a
   man ashore by the CRRC, run in to the bank and walked down to). */
function eta(sim     ,J     ,u     ,b     ){
 const now=sim.time,at=believedAt(sim,J,u)||u;
 if(b){
  const h=sim.rotorById(b.id);if(!h||b.phase==='HOME'||b.broke!=null||!flying(sim,h)&&h.state!=='WAITING')return Infinity;
  const q=Object.values(J.assign).filter(a=>a===b.id).length,wait=b.phase==='ALERT'?Math.max(0,J.launchAt-now):0;
  return wait+Math.hypot(at.x-h.x,at.y-h.y)/(b.phase==='ON'?35:55)+q*CW.lift+60;
 }
 const B=J.boat;
 if(!B)return J.boatMade?Infinity:Math.max(0,J.socAt-now)+Math.hypot(at.x-CW.soc.at.x,at.y-CW.soc.at.y)/10+60;
 const c=sim.rcById(B.id);if(gone(c)||B.out!=null)return Infinity;
 /* (a man in the water by the SOC-R, one ashore by the CRRC: each only while someone in it can drive it) */
 if(u.swimmer?!drives(sim,c):!(B.crrc&&drives(sim,sim.rcById(B.crrc))))return Infinity;
 const q=Object.values(J.assign).filter(a=>a==='boat').length;
 return Math.hypot(at.x-c.x,at.y-c.y)/(u.swimmer?10:5)+(u.swimmer?60:150)+q*60;
}
/* Each man located to whoever will reach him first, kept while it still can; a man near one already given to an aircraft
   goes on its job (its penetrator takes three together, and two aircraft do not hover over one place). Said on the net
   when it changes. */
function assign(sim     ,J     ,wanted     ){
 const who=(a     )=>a==='boat'?null:J.birds.find((b     )=>b.id===a);
 for(const id of Object.keys(J.assign)){
  const u=sim.unitById(+id),a=J.assign[id];
  if(!u||!wanted.includes(u)||!Number.isFinite(eta(sim,J,u,who(a))))delete J.assign[id];
 }
 for(const u of wanted){
  if(J.assign[u.id]!=null)continue;
  let best=null,bt=Infinity;
  const at=believedAt(sim,J,u)||u;
  for(const id of Object.keys(J.assign)){const a=J.assign[id],v=sim.unitById(+id);if(a!=='boat'&&v&&Math.hypot(v.x-at.x,v.y-at.y)<CW.together){const t=eta(sim,J,u,who(a));if(Number.isFinite(t)){best=a;bt=t;break;}}}
  if(best==null){
   for(const b of J.birds){const t=eta(sim,J,u,b);if(t<bt){bt=t;best=b.id;}}
   const tb=eta(sim,J,u,null);if(tb<bt){bt=tb;best='boat';}
  }
  if(best==null||!Number.isFinite(bt))continue;
  J.assign[u.id]=best;
  const k=J.know[u.id]||{},m=J.man[u.id]||(J.man[u.id]={});
  /* (the rescue's commander rides in the first aircraft still on the net) */
  const rmc=(J.birds.find((b     )=>b.lost==null&&b.gone==null)||J.birds[0]).callsign;
  if(m.toldTo!==best){m.toldTo=best;
   tell(sim,rmc,nameOf(sim,u)+' ('+((k.x!=null?k.wet===false:!u.swimmer)?'ashore':'in the water')+(k.auth?', authenticated':'')+'): '+(best==='boat'?'the SOC-R':who(best).callsign)+' to get him, about '+Math.max(1,Math.round(bt/60))+' min');}
 }
}
function home(sim     ,J     ,b     ,h     ){
 b.phase='HOME';b.home=Math.round(sim.time);
 for(const id of Object.keys(J.assign))if(J.assign[id]===b.id)delete J.assign[id];
 const n=h.men.filter((id     )=>theirs(J,id)).length,y=clamp(h.y,0,sim.map.h);
 sim.rotorFly(h,[{x:-400,y},{x:-1200,y}],'out',{task:'home'});
 tell(sim,b.callsign,n?'going home with '+n+' aboard':'going home');
}
/* One aircraft's turn. */
function bird(sim     ,J     ,b     ){
 const h=sim.rotorById(b.id),now=sim.time;
 if(!h)return;
 if(h.state==='GONE'){if(b.gone==null){b.gone=Math.round(now);event(sim,J,b.callsign+' is out'+(b.phase==='ALERT'?' (never sent)':', with '+h.men.filter((id     )=>theirs(J,id)).length+' of ours from the water aboard'));}return;}
 /* down: its own team, aboard as it came down, are men to bring out as its crew are (rotors.ts makes those; the other
    aircraft saw it go in) */
 if(h.state==='DOWN'||h.state==='FALLING'){if(b.lost==null){b.lost=Math.round(now);
   for(const id of b.men){const u=sim.unitById(id);if(!u)continue;if(!theirs(J,id))J.downed.push(id);downAt(sim,J,u);}event(sim,J,b.callsign+' is lost');}return;}
 if(h.hitsTaken>b.hits){for(let i=b.hits;i<h.hitsTaken;i++)b.hitLog.push(now);b.hits=h.hitsTaken;}
 while(b.hitLog.length&&now-b.hitLog[0]>CW.hotFor)b.hitLog.shift();
 if(b.phase==='ALERT'){
  /* nobody left for it to come for before it was sent: it stays where it is, out of it */
  if(J.crash&&!survivors(sim,J).length&&J.crew.length){b.phase='HOME';h.state='GONE';return;}
  if(now<J.launchAt)return;
  b.phase='INBOUND';
  const y=J.pass.ditch.y+(b.low?0:-200);
  if(sim.rotorGuns)sim.rotorGuns(h,true,'the rescue: fire only if fired on');
  sim.rotorFly(h,[{x:CW.ip-900,y,v:58},{x:CW.ip,y}],'hold',{hold:{x:CW.ip,y,r:CW.ipR},task:'csar'});
  tell(sim,b.callsign,'turning in for DAGGER 22 from airborne alert, '+Math.round(Math.hypot(h.x-CW.ip,h.y-y)/1000)+' km out');
  return;
 }
 if(b.phase==='INBOUND'){if(h.x<CW.ip-250)return;b.phase='ON';b.inAt=Math.round(now);event(sim,J,b.callsign+' is over the main channel abreast of the place');tell(sim,b.callsign,'on scene');}
 if(b.phase==='HOME')return;
 const Q=h.hoist,lifting=!!Q&&Q.phase!=='DONE';
 /* hit hard between lifts: too hot to hold a hover */
 if(b.broke==null&&b.hitLog.length>=CW.hot&&(!lifting||Q.phase==='POSITION'&&!Q.hung.length)){
  b.broke=Math.round(now);if(lifting)Q.phase='DONE';
  const n=h.men.filter((id     )=>theirs(J,id)).length;
  event(sim,J,b.callsign+' is hit hard and breaks off'+(n?' with '+n+' of ours from the water aboard':''));
  tell(sim,b.callsign,'taking hits: breaking off');
  home(sim,J,b,h);return;
 }
 const want=Object.keys(J.assign).filter(id=>J.assign[id]===b.id).map(id=>sim.unitById(+id)).filter(u=>u&&!u.aboardHost&&!u.onCable&&!u.dead);
 if(lifting){
  /* a man given to it while it works goes on the same job, if he is near enough */
  for(const u of want)if(!Q.targets.includes(u.id)&&Math.hypot(u.x-h.x,u.y-h.y)<CW.group)Q.targets.push(u.id);
  if(Q.lifted.length>b.lifts){b.lifts=Q.lifted.length;const L=Q.lifts[Q.lifts.length-1];
   tell(sim,b.callsign,(L&&L.men>1?L.men+' up':'one up')+(L&&L.litter?' in the litter':' on the penetrator')+(L?', '+Math.round(L.total)+' s':''));}
  return;
 }
 if(want.length){
  /* nearest first, then each nearest the last */
  const order=[],left=want.slice();let at={x:h.x,y:h.y};
  while(left.length){left.sort((a,c)=>Math.hypot(a.x-at.x,a.y-at.y)-Math.hypot(c.x-at.x,c.y-at.y));const u=left.shift();order.push(u.id);at=u;}
  const back={x:CW.ip,y:clamp(h.y,0,sim.map.h)};
  const rider=[b.men[1],b.men[0]].map(id=>sim.unitById(id)).find(u=>u&&!u.dead&&!u.incapacitated&&u.aboardHost===h);
  if(sim.rotorHoist(h,order,{rider:rider?rider.id:undefined,height:CW.hoistH,device:'penetrator',after:{route:[back],then:'hold',opts:{hold:{x:back.x,y:back.y,r:CW.ipR}}}})){
   b.lifts=0;b.jobs++;if(b.firstHoist==null)b.firstHoist=Math.round(now);b.orbitAt=null;
   tell(sim,b.callsign,'committing: the hoist for '+order.length+(order.length>1?' men':' man'));
  }
  return;
 }
 /* nobody of its own to lift: home with whoever it has once nobody is left out there, or another aircraft on scene or the
    boat can reach every man still out there (the men it has need the hospital); else it stays, covering and looking */
 const aboard=h.men.filter((id     )=>theirs(J,id)).length,left=survivors(sim,J);
 if(!left.length){home(sim,J,b,h);return;}
 if(aboard){
  const other=J.birds.some((o     )=>o!==b&&o.phase==='ON'&&o.broke==null&&flying(sim,sim.rotorById(o.id)));
  if(other||left.every(u=>Number.isFinite(eta(sim,J,u,null)))){home(sim,J,b,h);return;}
 }
 /* cover, or look: over where a man not yet found would be now; else over the water where the rest are */
 const lost=left.filter(u=>!J.know[u.id]||J.know[u.id].x==null||now-J.know[u.id].t>CW.fresh);
 let c=null,r=CW.coverR;
 /* (where the first of them was last known, carried on by the current; with nothing known of any, where the aircraft went
    in, carried on) */
 const seek=lost.map(u=>believedAt(sim,J,u)).find(p=>!!p);
 if(lost.length&&seek){c={x:clamp(seek.x,40,sim.map.w-40),y:clamp(seek.y,40,sim.map.h-40)};r=CW.searchR;}
 else if(lost.length&&J.crash){const cur=sim.coldCurrentAt(J.crash.x,J.crash.y);c={x:J.crash.x,y:clamp(J.crash.y+cur.y*(now-J.crash.t)*.9,40,sim.map.h-40)};r=CW.searchR;}
 else if(J.crash)c={x:J.crash.x+CW.coverOff,y:J.crash.y+(b.low?60:-60)};
 if(c&&(!b.orbitAt||Math.hypot(c.x-b.orbitAt.x,c.y-b.orbitAt.y)>80||h.state==='HOLDING')){
  b.orbitAt=c;
  /* (the low bird under the high one by forty metres, both the same way round) */
  sim.rotorFly(h,[{x:c.x-r,y:c.y}],'orbit',{orbit:{x:c.x,y:c.y,r,h:lost.length?CW.searchH:CW.coverH+(b.low?-20:20),dir:1,speed:lost.length?22:30},task:lost.length?'search':'cover'});
 }
}
/* The boat's turn: men in the water given to it, picked out as THE BARGE's SOC-R picks them; a man ashore by the CRRC, in at
   the bank by him; up the river and out once nothing is left for it. */
function boat(sim     ,J     ){
 const B=J.boat,now=sim.time;
 if(!B){if(now>=J.socAt&&!J.boatMade){J.boatMade=true;makeBoat(sim,null,J);}return;}
 const c=sim.rcById(B.id),rb=B.crrc?sim.rcById(B.crrc):null,S0=CW.soc;
 if(gone(c)){if(c&&c.state==='SUNK'&&B.lost==null){B.lost=Math.round(now);event(sim,J,'The SOC-R is sunk');}return;}
 const aboard=J.crew.concat(J.downed).filter((id     )=>{const u=sim.unitById(id);return u&&u.aboardHost&&(u.aboardHost===c||u.aboardHost===rb);});
 if(aboard.length>B.picked.length){for(const id of aboard)if(!B.picked.includes(id)){B.picked.push(id);tell(sim,'SOC-R',nameOf(sim,sim.unitById(id))+' aboard','boat');}B.pickLast=now;}
 if(B.out!=null){
  /* (the CRRC off the tow and out under its own engine: a boat on a tow line is left behind on the map when the craft
     towing it goes off the edge, craft.js) */
  if(rb&&!gone(rb)&&rb.towedBy!=null)sim.rcCastOff(c,rb,{throttle:'full'});
  if(!c.task||c.task.done||!c.task.leave)sim.rcTo(c,S0.exit,{throttle:'half',leave:true});
  if(rb&&!gone(rb)&&(!rb.task||rb.task.done||!rb.task.leave))sim.rcTo(rb,{x:S0.exit.x+8,y:S0.exit.y},{throttle:'full',leave:true});
  return;
 }
 const want=Object.keys(J.assign).filter(id=>J.assign[id]==='boat').map(id=>sim.unitById(+id)).filter(u=>u&&!u.aboardHost&&!u.dead);
 const wet=want.filter(u=>u.swimmer),dry=want.filter(u=>!u.swimmer);
 /* a man ashore: the CRRC off the tow and in to the bank by him; he comes down to it once it is in */
 if(rb&&!gone(rb)&&dry.length){
  const u=dry[0];
  if(rb.towedBy!=null){sim.rcCastOff(c,rb,{throttle:'half'});B.crrcOut=Math.round(now);}
  if(B.crrcFor!==u.id){B.crrcFor=u.id;sim.rcCall(rb,{x:u.x,y:u.y},{throttle:'half',by:u.id});tell(sim,'CRRC','in to the bank for '+nameOf(sim,u),'boat');}
  if((rb.state==='BEACHED'||rb.state==='ALONGSIDE')&&!u.rcBoard&&u.alive)sim.rcEmbark(rb,[u]);
 }
 if(!wet.length){
  if(!dry.length&&!survivors(sim,J).some(u=>J.assign[u.id]==null&&liftable(sim,J,u))&&(aboard.length||!survivors(sim,J).length)){
   B.out=Math.round(now);tell(sim,'SOC-R','nothing more for us: up the river'+(aboard.length?' with '+aboard.length+' aboard':''),'boat');
  }
  return;
 }
 const u=wet.sort((a,d)=>dist(a,c)-dist(d,c))[0],f=sim.rcCurrent?sim.rcCurrent(u.x,u.y):{x:0,y:0},d=dist(u,c);
 const side=Math.sign(S0.mid-u.x)||1,off={x:u.x+side*Math.min(S0.stand,Math.abs(S0.mid-u.x)),y:u.y};
 if(u.incapacitated&&d<S0.line){if(sim.rcSeat(c,u,'pax')&&!B.lineOn.includes(u.id))B.lineOn.push(u.id);}
 else if(d<S0.pick+(u.incapacitated?0:S0.stand)&&!u.incapacitated){
  for(const v of wet)if(!v.incapacitated&&!v.rcBoard&&dist(v,c)<S0.call)sim.rcEmbark(c,[v]);
  if(!(c.task&&c.task.kind==='to'&&c.task.drift))sim.rcTo(c,{x:c.x+f.x*120,y:c.y+f.y*120},{drift:true,paddleAt:0});
 }
 else if(!c.task||c.task.kind!=='to'||c.task.drift||dist(c.task.at,off)>12)
  sim.rcTo(c,u.incapacitated?{x:off.x-side*(S0.stand-S0.line+3)+f.x*3,y:off.y+f.y*3}:{x:off.x+f.x*8,y:off.y+f.y*8},{throttle:d<40?'slow':'half'});
}
/* The armed aircraft: out to their orbit with the JOLLYs; called onto a man of theirs a JOLLY's crew sees firing on it, or a
   boat of theirs whose gun is (its flashes: fired in the last three seconds, a clear line from the aircraft to it; a man in
   a boat is aboard it, off the field, and is looked for as the boat). */
function daps(sim     ,J     ){
 if(!J.daps.length||sim.time<J.launchAt)return;
 const now=sim.time,c=J.crash||J.pass.ditch;
 for(const g of J.daps){
  const h=sim.rotorById(g.id);
  if(g.phase==='ALERT'){g.phase='OUT';const O={x:c.x+CW.dap.off,y:c.y,r:CW.dap.r,h:CW.dap.h,dir:1,speed:40};sim.rotorFly(h,[{x:CW.ip-600,y:c.y},{x:O.x-O.r,y:O.y}],'orbit',{orbit:O,task:'cover'});continue;}
  if(!flying(sim,h)||now-g.callAt<CW.dap.every)continue;
  for(const b of J.birds){
   const r=sim.rotorById(b.id);if(!flying(sim,r)||!b.hitLog.length||now-b.hitLog[b.hitLog.length-1]>6)continue;
   const eye={x:r.x,y:r.y,z:sim.rotorBase(r)+1.6};
   let shooter=null,bd=700;
   for(const v of sim.units){if(v.team!==1||!v.alive||now-(v.shotAt??-99)>3)continue;const d=Math.hypot(v.x-r.x,v.y-r.y);if(d>=bd)continue;
    if(sim.rotorLine&&!sim.rotorLine(eye,{x:v.x,y:v.y,z:sim.heightAt(v.x,v.y)+1.2}))continue;bd=d;shooter=v;}
   for(const c of sim.riverCraft||[]){if(c.team!==1||gone(c)||now-(c.firedAt??-99)>3)continue;const d=Math.hypot(c.x-r.x,c.y-r.y);if(d>=bd)continue;bd=d;shooter=c;}
   if(!shooter)continue;
   g.callAt=now;g.calls++;
   const m=sim.rotorCall(h,shooter.T?{x:shooter.x,y:shooter.y,label:'the boat firing on '+b.callsign}:{x:shooter.x,y:shooter.y,unit:shooter.id,label:'the gun firing on '+b.callsign});
   tell(sim,b.callsign,g.callsign+': fire on the gun firing on us, '+Math.round(bd)+' m from us'+(m===false?' (refused)':''));
   break;
  }
 }
}

/* ---- the mission ------------------------------------------------------------------------------------------------------ */

/* rotors.ts's hook for a downed aircraft's crew made men (aircrew by trades.js: life vests, radios, strobes among their
   kit): here they are this mission's to bring out. */
const baseMade=P.rotorCrewMade;
P.rotorCrewMade=function(h     ,u     ,c     ){
 if(baseMade)baseMade.apply(this,arguments);
 if(!mine(this))return;
 const J=this.pristan.job;
 if(h.id===J.dagger){if(!J.crew.includes(u.id))J.crew.push(u.id);}
 else if(h.team===0&&!theirs(J,u.id)){J.downed.push(u.id);downAt(this,J,u);}
};
const baseCrashed=P.rotorCrashed;
P.rotorCrashed=function(h     ){
 const r=baseCrashed?baseCrashed.apply(this,arguments):undefined;
 if(mine(this)&&h&&h.team===0)crashed(this,this.pristan.job,h);
 return r;
};

/* Our side's rally point and its casualties' collection point, which the battle's company planner and medicine send men to:
   for men in this place they are where each man is. Our side's lines are across the river beyond the map, and the crew
   are evaders: a section of them out of ammunition (their pouches went with their carriers in the water) was sent to a
   rally point on the map's east edge, across the backwater from the island, and asked its way there fifty times every few
   seconds (2 s steps); a hurt man is the rescue's to lift where he lies up, not to walk to an aid post nobody has. */
const baseRally=P.rallyFor;
P.rallyFor=function(team     ,from     ){
 if(team===0&&from&&mine(this))return{x:clamp(from.x,1,this.map.w-1),y:clamp(from.y,1,this.map.h-1)};
 return baseRally?baseRally.apply(this,arguments):null;
};
const baseCollect=P.collectionPoint;
if(baseCollect)P.collectionPoint=function(team     ,near     ){
 if(team===0&&near&&mine(this))return{x:clamp(near.x,1,this.map.w-1),y:clamp(near.y,1,this.map.h-1)};
 return baseCollect.apply(this,arguments);
};

const fateOf=(sim     ,u     )=>sim.pristanFate(u);
PM.register('cold',{
 title:'Cold water',kind:'Personnel recovery',weight:'light',trade:'pj',trades:['pj','seal','ranger','infantry'],hour:5,limit:2400,
 line:'DAGGER 22 is hit on a low pass over the backwater and going in, its four crew into water a degree or two over freezing. JOLLY 11 and 12 and the SOC-R come for them.',

 setup(sim     ,M     ){
  /* our side's record of the night (the traffic the panel reads): sof-plan.js makes it for a raid with a plan; a mission
     without one keeps the same shape */
  if(!sim.sof)sim.sof={plans:[],plan:null,traffic:[],tasks:{},captives:[],witnesses:[],lead:[],heardAt:-1e9,jtacN:0,seenIds:{},serial:0,believed:[]};
  const J     ={dagger:null,pass:null,failed:null,crash:null,crew:[],downed:[],downAt:{},man:{},know:{},callsRead:0,birds:[],daps:[],team:[],boat:null,boatMade:false,
   assign:{},taken:[],log:[],launchAt:0,socAt:0,maydayAt:0,epa:[],outAt:null,lit:null};
  pass(sim,M,J);
  const op=(M.believed&&M.believed.posts||[]).some((p     )=>p.key==='island');
  J.epa=CW.epa.map((A     )=>({...A,believedPost:A.key==='island'&&op}));
  /* the Mayday as it was hit; the commander's minute; the JOLLYs' turn-in; the SOC-R sent from the main river with them */
  J.maydayAt=-Math.round(band(CW.mayday,M.seed,921));
  J.launchAt=Math.round(J.maydayAt+band(CW.decide,M.seed,922));
  J.socAt=Math.round(J.maydayAt+band(CW.decide,M.seed,923)+band(CW.soc.far,M.seed,924)/CW.soc.v);
  makeBirds(sim,M,J);
  /* their launch, at the landing stage */
  sim.pristanLaunch();
  tell(sim,'DAGGER 22','Mayday, Mayday: hit on the pass over the backwater, '+(J.pass .part==='engineL'?'number two engine out, fuel streaming':'the tail rotor drive shaking')+'; heading '+J.pass .heading+' along it','air',-J.maydayAt);
  return J;
 },
 plan(){return null;},
 step(sim     ,M     ){
  const J=M.job;if(!J)return;
  failing(sim,J);
  locate(sim,J);
  crewMind(sim,J);
  const L=sim.life;if(J.lit==null&&L&&L.lights&&(L.lights.search||[]).some((s     )=>s.l&&s.l.on))J.lit=Math.round(sim.time);
  if(!J.crash)return;
  assign(sim,J,survivors(sim,J).filter(u=>liftable(sim,J,u)));
  for(const b of J.birds)bird(sim,J,b);
  boat(sim,J);
  daps(sim,J);
 },
 /* Over when every man of the crew is out, dead or taken and every rescuer is out or lost; or at the clock. */
 end(sim     ,M     ,atLimit     ){
  const J=M.job,now=sim.time;if(!J)return null;
  const crew=J.crew.map((id     )=>sim.unitById(id)).filter(Boolean),f     ={in:0,out:0,dead:0,taken:0};
  for(const u of crew)f[fateOf(sim,u)]++;
  const rescIn=J.team.filter((id     )=>{const u=sim.unitById(id);return u&&fateOf(sim,u)==='in';});
  /* (and over when men of ours are still out there but nothing of the rescue is left on its way or at work: every aircraft
     lost or gone, the boat sunk, gone or with nobody left alive in it to drive it; they are left behind, and the verdict
     says so) */
  const active=J.birds.some((b     )=>{const h=sim.rotorById(b.id);return!!h&&h.state!=='GONE'&&h.state!=='DOWN';})||!J.boatMade||
   !!J.boat&&(drives(sim,sim.rcById(J.boat.id))||!!J.boat.crrc&&drives(sim,sim.rcById(J.boat.crrc)));
  const decided=!!J.crash&&crew.length>0&&(f.in===0&&!rescIn.length||!active);
  if(decided&&J.outAt==null)J.outAt=Math.round(now);
  if(!decided&&!atLimit)return null;
  const saved=crew.filter((u     )=>fateOf(sim,u)==='out'&&!u.dead).length;
  const lostR=J.team.filter((id     )=>{const u=sim.unitById(id);return u&&(u.dead||u.pw||u.surrendered);}).length+J.birds.filter((b     )=>b.lost!=null).length+(J.boat&&J.boat.lost!=null?1:0);
  const left=rescIn.length;
  const n=crew.length,res=n>0&&saved===n&&!lostR&&!left?'VICTORY':saved>0?'DRAW':'DEFEAT';
  const why=saved+' of '+n+' of DAGGER 22\'s crew out alive'+(f.dead?', '+f.dead+' dead':'')+(f.taken?', '+f.taken+' taken':'')+(f.in?', '+f.in+' still out there':'')+
   (lostR?'; rescuers lost: '+lostR:'')+(left?'; '+left+' of the rescue left behind':'')+(M.alarmSeen?'; the garrison stood to at '+M.alarmSeen.at:'')+
   (atLimit&&!decided?'; the operation\'s clock ran out at '+sim.pristanClock():'');
  return{res,why};
 },
 tally(sim     ,M     ){
  const J=M.job,clock=(t     )=>t==null?null:sim.pristanClock(t),L=sim.life,lt=L&&sim.lifeTally?sim.lifeTally():null;
  const crew=J.crew.map((id     )=>{const u=sim.unitById(id);if(!u)return null;const C=u.cold||{},k=J.know[id]||{},m=J.man[id]||{},v=u.vitals||{};
   const mins=(C.minutes||0)+(u.swimmer&&C.since!=null?(sim.time-C.since)/60:0);
   return{name:nameOf(sim,u),role:u.crewRole||null,fate:fateOf(sim,u),dead:!!u.dead,why:u.dead?u.intent:null,core:u.coreT!=null?+u.coreT.toFixed(2):null,minCore:C.minT!=null?+C.minT.toFixed(2):null,
    blood:v.blood!=null?+v.blood.toFixed(2):null,inWater:+mins.toFixed(1),outOfWater:C.how||null,collapse:C.lifted?C.lifted.risk:null,rescued:m.out||null,chemlight:clock(m.chem),
    plan:m.plan||null,ashore:m.ashore||null,where:m.where||null,
    hidden:clock(m.hidden),calls:u.survivalRadio?u.survivalRadio.calls:0,radio:u.survivalRadio?!!u.survivalRadio.ok:null,auth:!!k.auth,located:clock(k.first),lightSeen:clock(k.light),
    shed:(C.shed||[]).slice(),hurt:(u.wounds||[]).map((w     )=>w.region+' '+(+(w.severity??w.sev??0)).toFixed(2))};}).filter(Boolean);
  const birds=J.birds.map((b     )=>{const h=sim.rotorById(b.id),Q=h&&h.hoist;return{callsign:b.callsign,phase:b.phase,state:h?h.state:null,on:clock(b.inAt),firstHoist:clock(b.firstHoist),jobs:b.jobs,
   lifts:Q?Q.lifts.map((q     )=>({men:q.men,litter:q.litter,total:Math.round(q.total||0)})):[],broke:clock(b.broke),home:clock(b.home),lost:clock(b.lost),hits:h?h.hitsTaken:0};});
  const team=J.team.map((id     )=>sim.unitById(id)).filter(Boolean),LT=lt||{};
  return{
   pass:J.pass,crash:J.crash,failedAt:J.failed,
   crew,
   rescue:{mayday:clock(J.maydayAt),launch:clock(J.launchAt),birds,
    boat:J.boat?{in:clock(J.boat.inAt),picked:J.boat.picked.length,line:J.boat.lineOn.length,crrcOut:clock(J.boat.crrcOut),out:clock(J.boat.out),lost:clock(J.boat.lost)}:{due:clock(J.socAt)},
    daps:J.daps.map((g     )=>({callsign:g.callsign,state:(sim.rotorById(g.id)||{}).state,calls:g.calls})),
    lost:{men:team.filter((u     )=>u.dead||u.pw||u.surrendered).length,hurt:team.filter((u     )=>!u.dead&&(u.wounds||[]).length).length,aircraft:J.birds.filter((b     )=>b.lost!=null).length,boat:J.boat&&J.boat.lost!=null?1:0,
     who:team.filter((u     )=>u.dead||u.pw||u.surrendered).map((u     )=>u.squad+': '+(u.dead?u.intent:'taken'))}},
   taken:J.taken,
   garrison:L?{alarm:L.alarm?{at:clock(L.alarm.t),why:L.alarm.why}:null,airRaid:L.airRaid?clock(L.airRaid.t):null,searchlights:clock(J.lit),
    launch:M.launch?{out:clock(M.launch.out),lost:clock(M.launch.lost)}:null,drone:LT.drone||null,fires:(LT.fires||[]).map((f     )=>({at:clock(f.t),on:f.name,kind:f.kind})),qrf:LT.help&&LT.help.qrf||null}:null,
   log:J.log.slice(-30)
  };
 }
});
})();
