/* GENERATED from src/observatory.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The hall 7.192 — the observatory: the staff who watch every match from the gallery over the floor, what they watch
   with, and what they do about it.

   WHO (lore bible 3.3, as posts; whoever holds one is a man of the battle with his own eyes, body and nerve):
   - the officer in charge, an Army Medical Department colonel posted by name: he signs each match's sheet;
   - two measurers, one to a side: they keep the sheets (who they saw, when, which bursts, what each did to whom);
   - the safety officer at the hall's address system: he calls CEASE FIRE when the monitors say a man has no pulse;
   - the Lab's physician with the defibrillator: down the gallery stairs and across the floor to him;
   - the intern, with his own G90, a loop on the sill and a laptop: trying to follow the match by radio alone.
   All six stand on the gallery (OB.perch above the floor), and see the floor with their own eyes from there: P.eyeAt
   puts a man's eye at the height of what he stands on (u.perchZ), so every line of sight the battle draws (the sight
   lines, the smoke) is drawn from up there.

   WHAT THEY WATCH WITH. The harness carries ECG electrodes; its telemetry comes to the gallery's monitors. A monitor
   waits a few seconds before it alarms on a rhythm with no organised beat (OB.alarm.delay). The safety officer then has
   the hall's address system; every man on the floor hears it by the battle's own ears (sound 'pa'), and a man who hears
   CEASE FIRE lets go of his trigger and holds (his roe) until the floor is clear. The intern's set reads the bursts as
   stroke.ts strokeIntercept says a set there would: when, how many, how fast, which way, how far by strength.

   THE COFFEE. The gallery's machine is the Lab's choice for a room of instruments: a thermoblock switched by a
   solid-state relay at the mains' zero crossings (no contact to arc, nothing to click on a receiver), on a filtered lead
   to its own circuit. So it puts nothing on the intern's set, and it is not on the radio's noise list. When the floor
   has been quiet long enough (OB.coffee.quiet), one of them makes a round of it.

   ONE WORLD. The staff are battle men (their eyes, their legs, their care); the alarm is the rhythm the battle keeps
   (rhythm.ts); the physician gives the battle's own care tiers (CPR, the shock); the cease fire is the men's own roe.
   The gallery's floor and walls are drawn with the hall's shell (the arena's scenery), not here. */
(function(){
const {Simulation:S,clamp}=CinderSim,P=S.prototype;
const OB     ={
 on:true,
 perch:4.5,                                  // m, the gallery's floor over the hall's (the arena's own gallery height)
 look:.5,                                    // s between a measurer's looks over his side's men
 alarm:{delay:4},                            // s a monitor waits on a rhythm with no organised beat before it alarms (EST)
 cease:{hold:120,L1:112},                    // s the floor holds; dB at a metre of the address system's horns (EST)
 stairs:9,                                   // s down the gallery stairs at a run (a gallery with no stair of its own)
 stair:{v:1},                                // m/s along a stair, going down it at a run: four steps a second on a 0.23 m
                                             // going (EST); his legs are held to it while he is on the stair
 coffee:{quiet:60,trip:45,every:600},        // s of a quiet floor before a round, s it takes, s at least between rounds
 intern:{every:2,fMHz:7.1,Fa:42,bwHz:2700}   // his set: 40 m band, an SSB filter, the noise of a quiet evening (EST)
};
S.observatoryModel=OB;
if(S.soldierShape)S.soldierShape.fields.push('perchZ','hallStaff','ceaseUntil');
if(Array.isArray(S.battleShape))S.battleShape.push('hallSheets','_obs');

/* ---- a man on what he stands on ------------------------------------------------------------------------------------- */
/* His eye and his body are as high as what he stands on (u.perchZ over the ground): the battle's sight lines are drawn from
   his eye, and the rounds and strokes that look for a man look for his body (wounds.ts bodyVolumes) up there, as
   traverse.ts lifts a man going over a wall. */
const baseEye=P.eyeAt;
P.eyeAt=function(a     ,o     ){const r=baseEye.call(this,a,o);if(a&&a.perchZ>0&&r)r.z+=a.perchZ;return r;};
const baseVol=P.bodyVolumes;
if(baseVol)P.bodyVolumes=function(u     ){
 const boxes=baseVol.call(this,u);
 if(!(u&&u.perchZ>0))return boxes;
 return boxes.map((b     )=>({...b,z:(b.z||0)+u.perchZ}));
};
/* How high a place on the gallery is, for a man who is up on it: the deck's height on the deck, and on the stair the height
   of the step under him (its going is even, so the height runs straight from the foot to the head). */
function perchAt(G     ,x        ,y        ){
 const s=G&&G.stair;
 if(s&&x>=s.x0-.3&&x<=s.x1+.3&&y>=s.y0&&y<=s.y1)return G.z*clamp((x-s.foot)/s.run,0,1);
 return G?G.z:OB.perch;
}

/* ---- opening the gallery ---------------------------------------------------------------------------------------------- */
/* spec: {at:{x,y}, face (rad, toward the floor), men:[the six battle men, in OB's order of posts], gallery (arena.ts
   galleryOf: the deck, its stair, the door onto the floor; none in a test bed)}. Each is made staff: no arms, his post,
   his place on the gallery a metre from the next. */
const POSTS=['officer','measurer','measurer','safety','physician','intern'];
P.observatoryOpen=function(spec     ){
 const at=spec.at,face=spec.face||0,men=spec.men||[],side={x:-Math.sin(face),y:Math.cos(face)};
 const O     =this._obs={at,face,men:[]         ,ids:new Set(),gallery:spec.gallery||null,cease:null,alarmSince:{},lastStroke:this.time,coffeeAt:-1e9,coffee:null,internAt:0,lookAt:0,doc:null};
 this.hallSheets={byMan:{},events:[],intern:[],ceaseFires:[],coffee:0,signed:[],lab:{},incidents:[],labAt:-1};
 men.forEach((u     ,i        )=>{
  if(!u)return;
  const post=POSTS[i]||'measurer',off=(i-(men.length-1)/2)*1.1;
  u.x=at.x+side.x*off;u.y=at.y+side.y*off;u.angle=face;u.path=[];u.posture='stand';
  u.civilian=true;u.rounds=0;u.reserveRounds=0;u.magazines=[];u.spareMagazines=[];u.grenades=0;u.sidearm=null;u.noFirearm=true;
  /* nothing of the field on them: no plates, no helmet (the battle's own kit: a civilian wears no carrier or pack, kit.ts) */
  u.armour={plate:null,soft:null,helmet:null,carrier:false};
  u.roe='hold';u.roeOrder='hold';u.perchZ=spec.gallery?spec.gallery.z:OB.perch;
  /* the battle's own orders for his legs: upright at the rail, walking (the stance and pace an 'auto' order would choose in
     a hall are a soldier's: low and slow) */
  u.stanceOrder='stand';u.paceOrder='walk';
  u.hallStaff={post,side:post==='measurer'?(men.slice(0,i).filter((m     )=>m&&m.hallStaff&&m.hallStaff.post==='measurer').length):null,home:{x:u.x,y:u.y},state:'post'};
  if(post==='physician')u.aed=1;
  O.men.push(u);O.ids.add(u.id);
  if(this.menMoved)this.menMoved(u);
 });
 return O;
};

/* ---- in the arena: the gallery staffed for the Lab's rounds ----------------------------------------------------------
   A round whose arms row asks for it (S.arenaArms.plasma: the Lab's carbines, under its protocol) has its gallery staffed:
   six of the men the skirmish made and the round did not take are the staff, set at the booth's front facing the floor.
   They are civilians on the blue side's list (as the airstrip's pilot is), in nobody's section; the round counts only its
   soldiers (arena.ts). */
const baseSides=P.arenaSides;
if(baseSides)P.arenaSides=function(nA        ,nB        ){
 const all=this.units.slice();
 const r=baseSides.call(this,nA,nB);
 const A=this.arena,G=A&&A.gallery;
 if(OB.on!==true||!G||!G.staffed)return r;
 const kept=new Set(this.units),spare=all.filter((u     )=>!kept.has(u)&&!u.vehicle&&!u.zombie&&!u.editorRemoved&&u.alive&&!u.dead).slice(0,POSTS.length);
 if(spare.length<POSTS.length)return r;
 for(const u of spare){u.id=this.units.length;this.units.push(u);u.team=0;u.squad='GALLERY';u.goal=null;u.manual=false;}
 const O=this.observatoryOpen({at:{x:(G.booth.x0+G.booth.x1)/2,y:G.y0+1.2},face:-Math.PI/2,men:spare,gallery:G});
 /* the coffee machine on its counter at the booth's west end (arena.ts draws it there) */
 O.machine={x:G.booth.x0+1.05,y:G.y0+1.2};
 return r;
};
/* The staff are not the battle's soldiers: their posts are their orders (the gallery's own system runs them), so the
   soldiers' minds leave them alone; their legs, eyes and bodies are the battle's. */
const baseAI=P.aiControls;
P.aiControls=function(u     ){if(u&&u.hallStaff)return false;return baseAI.call(this,u);};
/* Nor does the battle's general care send them anywhere (injuries.ts casualtyCare finds a man with a defibrillator a
   casualty and routes him to it): it routes on the ground, and the battle has one storey, so from the gallery it sent the
   physician under the deck and through the door without the stair. The safety officer's alarm names the man and the
   physician goes to him by the stair (below); the CPR and the shock are the battle's own care tiers. */
const baseCare=P.casualtyCare;
if(baseCare)P.casualtyCare=function(u     ){if(u&&u.hallStaff&&this._obs)return false;return baseCare.apply(this,arguments       );};
/* A man on the floor knows who is up on the gallery. He sees them (his eye, the light), but they are not in the fight, as
   a man on a range sees only his own lane's figures (drills.ts): they are no contact of his, and nobody's target. */
const basePerceive=P.perceive;
if(basePerceive)P.perceive=function(u     ){
 basePerceive.call(this,u);
 const O=this._obs;
 if(!O||!u||u.hallStaff)return;
 if(u.seen&&u.seen.length&&u.seen.some((id     )=>O.ids.has(id)))u.seen=u.seen.filter((id     )=>!O.ids.has(id));
 if(u.memory&&u.memory.id!=null&&O.ids.has(u.memory.id))u.memory=null;
};
const baseSelect=P.selectTarget;
if(baseSelect)P.selectTarget=function(u     ,list     ){
 const O=this._obs;
 if(O&&u&&!u.hallStaff&&list&&list.some&&list.some((v     )=>v&&v.hallStaff))list=list.filter((v     )=>!(v&&v.hallStaff));
 return baseSelect.call(this,u,list);
};

/* ---- the gallery's work, every step ------------------------------------------------------------------------------------ */
const fighters=(sim     )=>sim.units.filter((u     )=>!u.hallStaff&&!u.vehicle&&!u.editorRemoved&&!u.civilian);
function note(sim     ,who     ,what        ){
 const p=sim.ensurePerson?sim.ensurePerson(who):null;
 sim.hallSheets.events.push({t:+sim.time.toFixed(2),by:(p&&p.name)||who.id,post:who.hallStaff.post,what});
 if(sim.hallSheets.events.length>400)sim.hallSheets.events.shift();
}
function rowOf(sim     ,u     ){const B=sim.hallSheets.byMan;return B[u.id]||(B[u.id]={team:u.team,seenFirst:null,lastSeen:null,bursts:0,struck:0,outcomes:[]});}

function measure(sim     ,u     ){
 const O=sim._obs;
 for(const m of fighters(sim)){
  if(u.hallStaff.side!=null&&m.team!==u.hallStaff.side)continue;
  /* the instruments first: the Lab's carbines report every burst and the harnesses every pulse that reached them, by
     telemetry to the gallery, whether or not anybody up there was looking at the moment */
  const r=rowOf(sim,m);
  for(const s of sim.strokes||[]){
   if(s.t<=(u.hallStaff.seenTo||-1))continue;
   if(s.owner===m.id&&s.k===0)r.bursts++;
   if(s.u===m.id&&s.kind==='man')r.struck++;
  }
  /* his own eyes for the rest: who he can see from up here, and what has become of them */
  if(!sim.sight(u,m))continue;
  if(r.seenFirst==null)r.seenFirst=+sim.time.toFixed(2);
  r.lastSeen=+sim.time.toFixed(2);
  const I=m.injury,why=I&&I.out&&I.out.until>sim.time?I.out.why:null,rh=m.rhythm?'no pulse':null,now=rh||why;
  if(now&&r.outcomes[r.outcomes.length-1]!==now){r.outcomes.push(now);note(sim,u,'saw '+(sim.ensurePerson?.(m)?.name||m.id)+': '+now.replace('unconscious: ',''));}
 }
 u.hallStaff.seenTo=sim.time;
 const n=Object.values(sim.hallSheets.byMan).filter((r     )=>u.hallStaff.side==null||r.team===u.hallStaff.side).length;
 u.intent='Measuring: '+(u.hallStaff.side===0?'Blue':'Red')+' side, '+n+' men on the sheet';
 void O;
}

/* ---- the Lab's sheet ---------------------------------------------------------------------------------------------------
   (The Lab's sheet) What the Lab records of every man under its protocol, from its own instruments (the carbines' and the
   harnesses' telemetry, the monitors), as the human use committee's sheet asks: the bursts he fired, the pulses that
   reached him and the charge they put through his head against his own seizure threshold (the dose the protocol believes
   in is the reference man's; his is his own, current.ts), each seizure, jolt and lock, a stopped heart and its kind, when
   CPR began, the shocks, when a beat came back, or that it did not. A stopped heart is also a line in the incident log. */
function labRow(sim     ,id     ){const L=sim.hallSheets.lab;return L[id]||(L[id]={bursts:0,pulses:0,qHead:0,seize:null,seized:0,jolts:0,locks:0,arrest:null,cprFrom:null,shocks:0,back:null,died:null,breath:null});}
function labSheet(sim     ,t        ){
 const HS=sim.hallSheets,L=sim.strokes||[];
 for(const r of L){
  if(r.t<=HS.labAt)continue;
  if(r.owner!=null&&r.owner>=0&&r.k===0&&r.kind!=='lightning')labRow(sim,r.owner).bursts++;
  if(r.u==null||r.kind!=='man')continue;
  const w=labRow(sim,r.u);w.pulses++;w.qHead+=r.qHead||0;
  const what=String(r.what||'');
  if(/seizure/.test(what))w.seized++;else if(/jolt/.test(what))w.jolts++;
  if(/locked/.test(what))w.locks++;
 }
 if(L.length)HS.labAt=Math.max(HS.labAt,L[L.length-1].t);
 for(const m of fighters(sim)){
  if(!m.hallKit)continue;
  const w=labRow(sim,m.id);
  if(w.seize==null&&sim.currentThresholds)w.seize=sim.currentThresholds(m).seize;
  const R=m.rhythm;
  if(R&&!w.arrest){w.arrest={kind:R.kind,t:+R.since.toFixed(1)};
   HS.incidents.push({t:+t.toFixed(1),who:m.id,name:sim.ensurePerson?.(m)?.name||String(m.id),what:'cardiac arrest ('+(R.kind==='vf'?'ventricular fibrillation':'asystole')+') after '+R.why,log:'adverse event: the human use log'});}
  if(m.apnoea&&w.breath==null){w.breath=+t.toFixed(1);HS.incidents.push({t:+t.toFixed(1),who:m.id,name:sim.ensurePerson?.(m)?.name||String(m.id),what:'breathing stopped: '+m.apnoea.why,log:'adverse event: the human use log'});}
  if(R&&R.cpr>0&&w.cprFrom==null)w.cprFrom=+(t-R.cpr).toFixed(1);
  if(R)w.shocks=R.shocks||0;
  if(w.arrest&&!R&&!m.dead&&w.back==null){w.back=+t.toFixed(1);HS.incidents.push({t:+t.toFixed(1),who:m.id,name:sim.ensurePerson?.(m)?.name||String(m.id),what:'a beat back after '+(t-w.arrest.t).toFixed(0)+' s'});}
  if(m.dead&&w.died==null){w.died=+t.toFixed(1);HS.incidents.push({t:+t.toFixed(1),who:m.id,name:sim.ensurePerson?.(m)?.name||String(m.id),what:'died',log:'death under the protocol: the committee informed'});}
 }
}
P.labSheet=function(){return this.hallSheets?this.hallSheets.lab:null;};

function safety(sim     ,u     ,t        ){
 const O=sim._obs;
 for(const m of fighters(sim)){
  if(!m.hallKit||!m.hallKit.on)continue;
  /* (The Lab's sheet) a heart held still is no pulse on the monitor as surely as fibrillation is */
  if(m.rhythm&&(m.rhythm.kind==='vf'||m.rhythm.kind==='asystole')){O.alarmSince[m.id]??=t;}else delete O.alarmSince[m.id];
  if(O.alarmSince[m.id]!=null&&t-O.alarmSince[m.id]>=OB.alarm.delay&&!(O.cease&&O.cease.who===m.id)){
   O.cease={t,who:m.id,until:t+OB.cease.hold};
   sim.hallSheets.ceaseFires.push({t:+t.toFixed(2),who:m.id,why:'monitor: no pulse'});
   note(sim,u,'CEASE FIRE: the monitor shows no pulse on '+(sim.ensurePerson?.(m)?.name||m.id));
   sim.sound('pa',{x:u.x,y:u.y,z:(sim.heightAt?sim.heightAt(u.x,u.y)||0:0)+OB.perch+2,words:'CEASE FIRE',owner:u.id});
   for(const f of fighters(sim))if(!f.dead){f.ceaseUntil=O.cease.until;f.roe='hold';if(f.strokeBurst)f.strokeBurst.n=f.strokeBurst.k;f.intent='Cease fire: holding';}
   /* (The Lab's sheet) a stopped heart is an adverse event under the protocol: the officer in charge calls a medical stop,
      the round is over (the arena's resolve, below) and the floor holds while the physician works */
   if(!O.medical&&sim.arena&&sim.scenario==='arena'){O.medical={t,who:m.id};O.cease.until=Infinity;
    const off=O.men.find((x     )=>x.hallStaff&&x.hallStaff.post==='officer');
    if(off)note(sim,off,'MEDICAL STOP: the round is over; '+(sim.ensurePerson?.(m)?.name||m.id)+' has no pulse');
    sim.sound('pa',{x:u.x,y:u.y,z:(sim.heightAt?sim.heightAt(u.x,u.y)||0:0)+OB.perch+2,words:'MEDICAL STOP',owner:u.id});
    for(const f of fighters(sim))if(!f.dead)f.ceaseUntil=Infinity;}
  }
 }
 u.intent=O.cease&&t<O.cease.until?'At the address system: the floor held, the physician going down':'At the monitors: every harness beating';
}

/* the physician: along the deck to the stair, down it, through the door and across the floor, CPR, the defibrillator's
   shock, again until it takes or it is over. Every metre of it on his own legs (the battle's locomotion: his pace, his
   body, his routes round what stands on the floor); on the stair his height is the step under him and his legs are held
   to a stair's pace. A test bed with no gallery has no stair: there he is brought down in OB.stairs seconds. */
const go=(sim     ,u     ,to     )=>{u.path=sim.pathTo?sim.pathTo(u,to):[{x:to.x,y:to.y}];u.goal={x:to.x,y:to.y};u.paceOrder='run';};
function physician(sim     ,u     ,t        ,dt        ){
 const O=sim._obs,H=u.hallStaff,G=O.gallery,c=O.cease&&t<O.cease.until?sim.unitById(O.cease.who):null;
 if(H.state==='post'){
  if(c&&!c.dead&&c.rhythm){
   H.since=t;H.to=c.id;note(sim,u,'going down to '+(sim.ensurePerson?.(c)?.name||c.id)+' with the defibrillator');
   if(G&&G.stair){H.state='deck';go(sim,u,{x:G.stair.top+.4,y:G.y0+.5});}else H.state='stairs';
  }
  else{u.intent='The physician: on the gallery, the defibrillator by him';return;}
 }
 const p=sim.unitById(H.to);
 if(!p||p.dead){if(p&&p.dead&&H.state!=='done'){note(sim,u,'he is dead');H.state='done';}u._vCap=null;u.intent='The physician: done';return;}
 if(H.state==='deck'){
  u.intent='Along the gallery to the stair at a run';
  if(Math.hypot(u.x-(G.stair.top+.4),u.y-(G.y0+.5))<.6||!(u.path&&u.path.length)){
   H.state='stair';u.path=[{x:G.stair.top,y:(G.stair.y0+G.stair.y1)/2},{x:G.stair.foot-.2,y:(G.stair.y0+G.stair.y1)/2}];u.paceOrder='run';
  }
  return;
 }
 if(H.state==='stair'){
  u._vCap=OB.stair.v;u.perchZ=perchAt(G,u.x,u.y);u.intent='Down the gallery stair at a run';
  if(u.x<=G.stair.foot+.05||!(u.path&&u.path.length)){u.perchZ=0;u._vCap=null;H.state='run';H.pathAt=-1e9;}
  return;
 }
 if(H.state==='stairs'){
  u.perchZ=OB.perch*clamp(1-(t-H.since)/OB.stairs,0,1);u.intent='Down the gallery stairs at a run';
  if(t-H.since>=OB.stairs){u.perchZ=0;H.state='run';H.pathAt=-1e9;}
  return;
 }
 if(H.state==='run'){
  const d=Math.hypot(p.x-u.x,p.y-u.y);
  if(d>1.4){
   /* to him by the battle's own route (through the door, round whatever stands on the floor), asked again now and then */
   if(!(u.path&&u.path.length)||t-(H.pathAt??-1e9)>2){go(sim,u,{x:p.x,y:p.y});H.pathAt=t;}
   u.intent='Running to him across the floor';return;
  }
  /* on his knees beside him */
  u.path=[];u.goal=null;u.paceOrder='walk';u.stanceOrder='crouch';H.state='cpr';H.since=t;H.padsAt=t;
 }
 if(!p.rhythm){if(H.state!=='after'){H.state='after';note(sim,u,'his heart is beating; out to the aid post when he can be moved');}u.treating=null;u.treatTier=null;u.intent='With him: his heart going again';return;}
 /* CPR from the first second; the pads on, the analysis and the charge in the defibrillator's own seconds; then the shock */
 u.treating=p.id;u.treatTier='inj:cpr';u.intent='CPR, the pads on, the defibrillator analysing';
 const C=S.injuryModel&&S.injuryModel.care&&S.injuryModel.care.shock,secs=C?C.seconds:40,again=S.rhythmModel?S.rhythmModel.again:110;
 if(t-H.padsAt>=secs){
  H.padsAt=t+again-secs;          // the next analysis after a round of CPR
  sim.finishSpecialCare(u,p,'shock');
  note(sim,u,p.rhythm?'shocked him: no rhythm back; CPR again':'shocked him: a rhythm');
 }
}

function intern(sim     ,u     ,t        ){
 const O=sim._obs;
 if(t-O.internAt<OB.intern.every)return;
 const since=O.internAt;O.internAt=t;
 const got=sim.strokeIntercept?sim.strokeIntercept({x:u.x,y:u.y},OB.intern.fMHz,since,{Fa:OB.intern.Fa,bwHz:OB.intern.bwHz}):[];
 const log=sim.hallSheets.intern;
 for(const g of got){
  if(log.some((e     )=>e.owner===g.owner&&Math.abs(e.start-g.start)<.01))continue;
  log.push({t:+t.toFixed(2),start:+g.start.toFixed(3),pulses:g.pulses,rate:g.rate,as:g.as,snr:g.snr,bearing:g.bearing,range:g.rangeEst,owner:g.owner,team:g.team});
 }
 const last=log[log.length-1];
 u.intent=last?'On his G90, 7.1 MHz: '+log.length+' bursts logged; the last '+last.pulses+' crashes at '+last.rate+' a second, bearing '+last.bearing+', about '+last.range+' m':'On his G90, 7.1 MHz: the floor quiet, the band\'s own noise';
}

function coffee(sim     ,t        ){
 /* (The Lab's sheet) after a medical stop the floor stays held, but once the man is dealt with the hall is quiet */
 const O=sim._obs,quiet=t-O.lastStroke>=OB.coffee.quiet&&!(O.cease&&t<O.cease.until&&!(O.medical&&O.medical.settled!=null));
 if(O.coffee){
  const u=O.coffee.u,C=O.coffee;
  /* to the machine and back on his own legs; the round made once he is home with it */
  if(C.state==='to'&&!(u.path&&u.path.length))C.state='at';
  if(C.state==='at'&&t>=C.until){C.state='back';u.path=[{x:C.home.x,y:C.home.y}];}
  if(C.state==='back'&&!(u.path&&u.path.length)){O.coffee=null;sim.hallSheets.coffee++;note(sim,u,'a round of coffee made');return;}
  u.intent='Making coffee: the Lab\'s machine (zero-cross switching, a filtered lead: nothing on the intern\'s set)';
  return;
 }
 if(!quiet||t-O.coffeeAt<OB.coffee.every)return;
 const u=O.men.find((m     )=>m.hallStaff.post==='officer'&&!m.dead&&m.perchZ>0);if(!u)return;
 /* the machine stands on the gallery's counter, two metres along from his place */
 const side={x:-Math.sin(O.face),y:Math.cos(O.face)},at=O.machine||{x:u.hallStaff.home.x+side.x*2,y:u.hallStaff.home.y+side.y*2};
 O.coffeeAt=t;O.coffee={u,state:'to',until:t+OB.coffee.trip,home:{x:u.hallStaff.home.x,y:u.hallStaff.home.y}};
 u.path=[{x:at.x,y:at.y}];
}

if(globalThis.CinderEngine)globalThis.CinderEngine.system({
 name:'hall.gallery',
 reads:['units.position','units.rhythm','strokes'],writes:['units.intent','units.roe','hallSheets'],
 phase:'end',
 when:(sim     )=>OB.on===true&&!!sim._obs,
 run(sim     ,dt     ){
  const O=sim._obs,t=sim.time;
  const L=sim.strokes;if(L&&L.length)O.lastStroke=Math.max(O.lastStroke,L[L.length-1].t);
  const look=t-O.lookAt>=OB.look;if(look)O.lookAt=t;
  for(const u of O.men){
   if(u.dead||!u.hallStaff)continue;
   const post=u.hallStaff.post,busy=post==='physician'&&u.hallStaff.state!=='post'||O.coffee&&O.coffee.u===u;
   /* at his post: facing the floor; a man moved off it (a shove, a fall) walks back to it */
   if(!busy){
    const h=u.hallStaff.home;u.angle=O.face;
    if(Math.hypot(u.x-h.x,u.y-h.y)>.3){if(!(u.path&&u.path.length))u.path=[{x:h.x,y:h.y}];}else u.path=[];
   }
   if(post==='measurer'&&look)measure(sim,u);
   else if(post==='safety')safety(sim,u,t);
   else if(post==='physician')physician(sim,u,t,dt);
   else if(post==='intern')intern(sim,u,t);
   else if(post==='officer'&&!busy)u.intent='The officer in charge: watching, the sheets to sign';
  }
  /* (The Lab's sheet) the stopped man settled: his heart back, or dead */
  if(O.medical){const c=sim.unitById?sim.unitById(O.medical.who):null,st=!c||c.dead||!c.rhythm;if(st&&O.medical.settled==null)O.medical.settled=t;else if(!st)O.medical.settled=null;}
  coffee(sim,t);
  labSheet(sim,t);
  /* the floor's men hold while the cease fire stands, and take up again when it is lifted; the officer does not lift it
     while any of his staff is down on the floor (the physician with the man) */
  if(O.cease&&t>=O.cease.until&&O.men.some((m     )=>!m.dead&&m.hallStaff&&m.hallStaff.post==='physician'&&m.hallStaff.state!=='post'&&m.hallStaff.state!=='done'))
   for(const f of fighters(sim))if(!f.dead){O.cease.until=t+1;f.ceaseUntil=O.cease.until;}
  if(O.cease&&t>=O.cease.until){for(const f of fighters(sim))if(f.ceaseUntil&&f.ceaseUntil<=t){f.ceaseUntil=null;f.roe='free';}O.cease=null;}
 }
});
/* ---- the arena's arms: the hall carbines ------------------------------------------------------------------------------- */
/* On the arena's screen (arena-ui.ts lists every row of S.arenaArms): every man with the Lab's hall carbine on STUN and in
   the training harness, the section's drills as with rifles, no grenades. */
const ARMS=S.arenaArms;
if(ARMS&&P.arenaArm){
 ARMS.plasma={key:'plasma',label:'Hall carbines (plasma)',gallery:true,note:'The Lab\'s laser-guided discharge carbines on STUN, every man in the training harness: a hit usually knocks a man out through his head to the collar; a weak bank, a loose collar or sweat-soaked boots, sometimes far worse.'};
 const baseArm=P.arenaArm;
 P.arenaArm=function(u     ,arms        ){
  if(arms!=='plasma')return baseArm.call(this,u,arms);
  baseArm.call(this,u,'rifles');
  u.strokeArm='hallcarbine';if(this.equipWeapon)this.equipWeapon(u,'hallcarbine');
  if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);if(this.syncReserve)this.syncReserve(u);}
  u.hallKit={on:true};
 };
}
/* (The Lab's sheet) the round's end: a medical stop ends the contest at once (nobody wins it; the board says so) and the
   hall goes on while the physician works; the round's result is written two minutes after the man's heart has come back
   or he has died (the officer signing the sheet), or after ten minutes whatever. */
const baseResolve=P.resolveObjectives;
P.resolveObjectives=function(dt     ){
 const O=this._obs,A=this.arena;
 if(O&&O.medical&&A&&!this.result&&A.endedAt==null){
  A.medical=true;A.winner=-1;
  const m=this.unitById?this.unitById(O.medical.who):null;
  if(O.medical.settled!=null&&this.time-O.medical.settled>=120||this.time-O.medical.t>=600){
   this.result='MEDICAL STOP';A.endedAt=this.time;
   this.endReason='Medical stop at '+Math.round(O.medical.t)+' s: '+(this.ensurePerson?.(m)?.name||'a man')+' had no pulse on the monitor'+(m&&m.dead?'; he died.':m&&!m.rhythm?'; his heart came back.':'.');
  }
  return;
 }
 return baseResolve.call(this,dt);
};
/* A man under a cease fire does not pull. */
const baseShoot=P.shoot;
P.shoot=function(u     ,target     ){if(u&&u.ceaseUntil&&this.time<u.ceaseUntil)return;return baseShoot.call(this,u,target);};
/* The address system's horns: heard by the battle's ears like any loud voice. */
const baseLevel=P.soundSourceLevel;
if(baseLevel)P.soundSourceLevel=function(type     ,p     ){
 if(type==='pa'){if(!p)return null;return{kind:'pa',L1:OB.cease.L1,indoor:!!(this.indoors&&this.indoors(p))};}
 return baseLevel.call(this,type,p);
};
})();
