/* GENERATED from src/foothold.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — the foothold: what a company has to do before it has any ground at all.

   A company that has passed out of the depot has trained; it has not yet got anywhere. The campaign
   proper — the theatre, its sectors and its weeks — starts from a beach the company has to take from the
   sea (landing.js), and until it has, there is nothing else to do: the week's choices are the landing,
   the work that makes the landing possible, or waiting.

   THE NIGHT'S WORK. Four operations on the same beach, each fought, at night, against the same garrison
   the landing will meet — asleep in its holes but for a sentry a section:

     SWIM THE BEACH   Four men, the best at moving quietly, come ashore from the water, lie up at the foot
                      of the wall in two places and watch the dunes, and swim back. What they saw is on
                      the map on the morning of the landing, and the bombardment falls on it.
     CLEAR A LANE     A party with the engineers goes in opposite the draw and works: the stakes, the
                      hedgehogs, the mines at the gap, the wire. If it finishes and gets away, the lane
                      is open on the morning — no obstacles, no mines, a gap in the wire to the draw.
     RAID THE GUN     Two sections come in by the creek on the far side, along the edge of the ground to the
                      back of the casemate, and one man puts a charge on the gun. It does not fire on the
                      landing.
     BLOW THE CAUSEWAY  A small party comes in by the creek on the far side, puts a charge under the
                      bridge their reserve would come over, and gets out. Their reserve does not come.

   Each goes wrong the way night work does: a sentry hears something, the position stands to, and a
   party that was working has to fight its way back to the water. A job not finished is not done; a party
   that was seen has told them something — they are more alert, and they dig in and bring more men up
   for every week that passes without a landing. Waiting has its uses (the wounded come back,
   replacements come up) and it has its price.

   THE LANDING. The whole company, from the sea, onto whatever the night's work has left there. Won, and
   the campaign begins from the beach. Lost, and the company pays for it — the dead, the wounded, the men
   who could not be got back off — and they repair what was done to them: the lane is mined again, a gun
   is brought up, the causeway is mended. What the swimmers saw is still true, mostly.

   Everything in the battles is the ordinary AI; the orders are what a commander would give. */
(function(root){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const FOOT     ={
 /* The night's jobs: who goes, how long they have, what they are after, what it usually costs. */
 ops:{
  beachrecon:{key:'recon',title:'Swim the beach by night',men:4,limit:1300,watch:30,cost:[0,.35],
   label:'SWIM IT →'},
  beachlane:{key:'lane',title:'Clear a lane opposite the draw',men:6,limit:1000,work:95,cost:[.1,.5],
   label:'CLEAR THE LANE →'},
  battery:{key:'battery',title:'Raid the coastal gun',men:12,limit:1000,work:18,cost:[.12,.45],
   label:'RAID THE GUN →'},
  causeway:{key:'causeway',title:'Blow the causeway',men:6,limit:1000,work:24,cost:[.05,.4],
   label:'BLOW IT →'}
 },
 /* How much more ready they are: for a job that was seen, for every week without a landing, for a
    landing they threw back. Each whole point is another section on the beach. */
 alert:{seen:.4,week:.15,repelled:.6,max:3},
 /* Seconds of fuse on a demolition charge: long enough to be well clear of it. */
 fuse:40,
 landingCost:[.25,.6],
 /* The men a landing needs: below this the company is not sent. */
 minLanding:12
};

/* ==== the campaign ================================================================================ */

const C=root.CinderCampaign;
if(C){
 C.footholdModel=FOOT;
 const isOp=(k     )=>!!FOOT.ops[k];
 const beachKind=(k     )=>k==='landing'||isOp(k);

 /* The foothold, from the moment the company passes out of the depot until it is ashore. A company that
    was raised any other way (a quick campaign, an old save well under way) starts from its theatre. */
 C.footholdOf=function(c     ){
  if(!c)return null;
  if(c.foothold)return c.foothold;
  if(!(c.founding&&c.founding.state==='RAISED')||(c.operation||0)>0||c.over)return null;
  c.foothold={state:'PENDING',prep:{recon:false,lane:false,battery:false,causeway:false},attempts:0,alert:0,weeks:0,log:[]};
  return c.foothold;
 };
 C.footholdPending=function(c     ){const f=C.footholdOf(c);return!!(f&&f.state==='PENDING');};
 /* Their garrison on the beach: what a company of ours would meet, and more for every point of alert. */
 C.footholdGarrison=function(c     ){
  const f=C.footholdOf(c);
  const sections=Math.max(1,Math.floor(C.available(c).length/6));
  const base=root.CinderSim&&root.CinderSim.Simulation.beachModel?root.CinderSim.Simulation.beachModel.garrison(Math.min(12,sections)):3;
  return clamp(base+Math.floor(f?f.alert:0),2,8);
 };

 /* Who goes on each job. */
 C.footholdParty=function(c     ,kind     ){
  const fit=C.available(c);
  const skill=(s     ,k     )=>((s.skills||{})[k]??s.training??.5);
  if(kind==='beachrecon'){
   if(C.reconPatrol)return C.reconPatrol(c,FOOT.ops.beachrecon.men).map((s     )=>s.id);
   return fit.slice(0,4).map((s     )=>s.id);
  }
  if(kind==='battery'&&C.raidParty){
   const party=C.raidParty(c);
   if(party.reduce((n     ,x     )=>n+x.men.length,0)>=8)return party.map((x     )=>x.men).flat().slice(0,FOOT.ops.battery.men);
  }
  /* The lane and the causeway: the engineers first, then the men who move best. */
  const n=FOOT.ops[kind].men;
  return fit.slice().sort((a     ,b     )=>((b.role==='ENGINEER')       )-((a.role==='ENGINEER')       )||skill(b,'fieldcraft')-skill(a,'fieldcraft')).slice(0,n).map((s     )=>s.id);
 };

 function estimate(c     ,kind     ,men     ){
  const share=kind==='landing'?FOOT.landingCost:FOOT.ops[kind].cost;
  const f=C.footholdOf(c),g=C.footholdGarrison(c);
  return{ours:men,theirs:g*6,known:!!(f&&f.prep.recon),prepared:clamp(.45+(f?f.alert:0)*.15,0,1),worksKnown:!!(f&&f.prep.recon),
   losses:[Math.round(men*share[0]),Math.max(1,Math.round(men*share[1]))]};
 }
 const done=(f     ,k     )=>!!f.prep[FOOT.ops[k].key];
 const WHY     ={
  beachrecon:'Four men — the best the company has at moving quietly — come ashore from the water at night, lie up at the foot of the wall in two places and watch the dunes, and swim back. What they see is on our map on the morning of the landing, and the bombardment falls on it instead of on sand.',
  beachlane:'A party with the engineers goes in opposite the draw and works on the obstacles, the mines at the gap and the wire, for as long as it is not seen. If it finishes and gets away, the landing has a lane to the draw: no obstacles, no mines, a gap in the wire.',
  battery:'Two sections come in by the creek on the far side, along the edge of the ground to the back of the casemate, and one man puts a charge on the gun while the other section covers him. If it works, the gun does not fire on the craft or the sand on the morning.',
  causeway:'A small party comes in by the creek on the far side, puts a charge under the bridge their reserve would come over, and gets out. If it goes, their reserve does not come down onto the beach.'
 };

 const baseChoices=C.weekChoices;
 C.weekChoices=function(c     ){
  const f=C.footholdOf(c);
  if(!f||f.state!=='PENDING'||c.over)return baseChoices?baseChoices.call(this,c):[];
  const out=[];
  const fit=C.available(c).length;
  for(const kind of Object.keys(FOOT.ops)){
   if(done(f,kind))continue;
   const party=C.footholdParty(c,kind);
   if(party.length<Math.min(3,FOOT.ops[kind].men))continue;
   out.push({kind,title:FOOT.ops[kind].title,why:WHY[kind],men:party.length,night:true,foothold:true,...estimate(c,kind,party.length)});
  }
  const ready=Object.values(f.prep).filter(Boolean).length;
  out.push({kind:'landing',title:'The landing',foothold:true,
   why:'The whole company, from the sea, in waves, onto the beach — '+(ready?'with '+['nothing','one','two','three','all four'][ready]+' of the night’s jobs done':'with nothing done beforehand')+
    '. Won, and the campaign begins from it; lost, and the company pays for it and they repair what was done to them.'+
    (f.attempts?' It has been tried '+f.attempts+' time'+(f.attempts>1?'s':'')+' already.':''),
   ...estimate(c,'landing',fit)});
  out.push({kind:'hold',title:'Wait a week',
   why:'Nobody goes anywhere. The wounded come back and replacements come up — and they dig in, and bring more men up to the beach.'});
  return out;
 };

 const baseKind=C.setOperationKind;
 C.setOperationKind=function(c     ,kind     ){
  if(C.footholdPending(c)&&beachKind(kind)){
   if(kind==='landing'&&C.available(c).length<FOOT.minLanding)return'There are not enough men fit to land: '+C.available(c).length+' of the '+FOOT.minLanding+' it needs at the least.';
   if(isOp(kind)&&done(C.footholdOf(c),kind))return'That has been done.';
   if(isOp(kind)&&C.footholdParty(c,kind).length<3)return'There are not enough men fit to go.';
   c.nextKind=kind;return null;
  }
  return baseKind?baseKind.call(this,c,kind):null;
 };

 C.extend({
  onSettings(c     ,settings     ){
   const f=C.footholdOf(c);
   if(!f||f.state!=='PENDING')return null;
   /* Nothing but the beach until the company is on it: DEPLOY on its own is the landing. */
   const kind=beachKind(c.nextKind)?c.nextKind:'landing';
   const garrison=C.footholdGarrison(c);
   const common={compactLayout:'beach',mode:'skirmish',armour:'none',transport:'none',biome:'woodland',
    fireSupport:settings.fireSupport==='none'?'none':'mortars'};
   if(kind==='landing'){
    return{...common,timeOfDay:'day',squads:Math.max(settings.squads||1,garrison),
     campaign:{...settings.campaign,kind:'landing',prep:{...f.prep},garrison,sectorName:'The beach',
      note:'The landing: get ashore, get off the sand, and take the draw.'}};
   }
   const ids=C.footholdParty(c,kind);
   /* The swimmers go as two pairs; everybody else in sections of up to six. */
   const per=kind==='beachrecon'?2:6;
   const members=[];for(let i=0;i<ids.length;i+=per)members.push(ids.slice(i,i+per));
   const names=kind==='beachrecon'?['The north pair','The south pair']:['The assault party','The covering party'];
   const orbat=members.map((m,i)=>({key:kind+'-'+i,name:members.length>1?names[i]||'Party '+(i+1):FOOT.ops[kind].title,members:m,cohesion:.6}));
   /* A party by night calls no fire: the first round would wake the beach it is trying to leave asleep. */
   return{...common,fireSupport:'none',timeOfDay:'night',squads:Math.max(orbat.length,garrison),
    campaign:{...settings.campaign,kind,prep:{...f.prep},garrison,orbat,onlyOrbat:true,fielded:ids.length,sectorName:'The beach',
     note:FOOT.ops[kind].title+': by night, and back before first light.'}};
  },
  onOutcome(c     ,outcome     ,report     ){
   const f=C.footholdOf(c);
   if(!f||f.state!=='PENDING')return;
   const kind=outcome.kind;
   if(outcome.result==='HOLD'&&!beachKind(kind)){
    f.weeks++;f.alert=clamp(f.alert+FOOT.alert.week,0,FOOT.alert.max);
    report.note=(report.note?report.note+' ':'')+'They have had another week to dig in.';
    return;
   }
   if(isOp(kind)&&outcome.beachop){
    const o=outcome.beachop,key=FOOT.ops[kind].key;
    f.weeks++;
    if(o.done)f.prep[key]=true;
    if(o.compromised)f.alert=clamp(f.alert+FOOT.alert.seen,0,FOOT.alert.max);
    f.alert=clamp(f.alert+FOOT.alert.week*.5,0,FOOT.alert.max);
    const lost=(outcome.soldiers||[]).filter((x     )=>x.state!=='FIT').length;
    f.log.push({op:report.operation,kind,done:!!o.done,compromised:!!o.compromised,lost,fielded:(outcome.soldiers||[]).length});
    report.foothold={kind,done:!!o.done,compromised:!!o.compromised,prep:{...f.prep},alert:f.alert};
    report.note=(o.done?FOOT.ops[kind].title+': done':FOOT.ops[kind].title+': not done')+
     (o.compromised?', and they know somebody was there':'')+'. '+(lost?lost+' of '+(outcome.soldiers||[]).length+' hurt, killed or missing.':'Everybody back.');
    return;
   }
   if(kind==='landing'&&outcome.landing){
    f.attempts++;
    if(outcome.landing.won){
     f.state='WON';f.wonAt=report.operation;
     report.foothold={won:true,attempts:f.attempts};
     report.note='The company is ashore. The campaign begins from the beach.';
    }else{
     f.alert=clamp(f.alert+FOOT.alert.repelled,0,FOOT.alert.max);
     /* What was done to them is repaired; what was seen is mostly still true. */
     f.prep.lane=false;f.prep.battery=false;f.prep.causeway=false;
     report.foothold={won:false,attempts:f.attempts};
     report.note='The landing has failed. They will mend what was done to them, and they will be waiting.';
    }
   }
  }
 });
}

/* ==== the battle: the night's work on the beach ==================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S,dist,clamp:cl}=Sim,P=S.prototype;
 const B=S.beachModel;
 if(!B)return;
 const baseSetup=P.setup,baseStep=P.step,baseResolve=P.resolveObjectives,baseOutcome=P.campaignOutcome,
  baseObserve=P.observationFactor,baseCcp=P.collectionPoint,baseAfter=P.aftermathApplies,baseBreak=P.checkBreakOff,baseCulm=P.checkCulmination;
 const OPS     =FOOT.ops;

 /* Where each group comes in, where it goes, what it does there, and where it goes back to. The swimmers
    go in as two pairs, one to each stretch of the dunes, rather than one party walking along the foot of
    the wall past the draw; the gun raid comes round the north end of the wall under the headland; the
    causeway party comes in by the creek on the far side. A job's point is a place a man can stand beside
    the thing, not the middle of it. */
 function groupsFor(sim     ,kind     ,keys     ){
  const F=sim.beachFeatures,line=(y     )=>B.line(y),at=(p     )=>sim.standable(p);
  if(kind==='beachrecon')return keys.map((key     ,i     )=>{
   const y=i%2?112:46,op=i%2?106:52;
   return{key,start:{x:line(y)-1.4,y},route:[],point:{x:B.wall-1.4,y:op,face:{x:104,y:i%2?118:42}},work:null};
  });
  if(kind==='beachlane')return keys.map((key     )=>({key,start:{x:line(79)-1.4,y:79},route:[],point:{x:60,y:79,face:{x:100,y:79}},work:{...at({x:66,y:79}),r:14,obj:null}}));
  if(kind==='battery'){
   /* In by the creek like the causeway party, along the north edge and in at the casemate's back door:
      the dunes positions are forty metres off that way, and right beside the way along the wall. */
   const gun=F.casemate.gun,wp=at({x:gun.x+.4,y:gun.y+1.9});
   return keys.map((key     ,i     )=>({key,start:{x:B.w-4,y:3+i*2.4},route:[{x:172,y:3+i*1.6}],
    point:i?{...at({x:164,y:10}),face:F.casemate}:{...at({x:159.5,y:21.5}),face:F.casemate},work:i?null:{...wp,r:3.2,obj:gun}}));
  }
  const bridge=F.causeway,wp=at({x:bridge.x+3.4,y:bridge.y});
  return keys.map((key     )=>({key,start:{x:B.w-4,y:3},route:[],point:{...at({x:bridge.x+8,y:bridge.y-2}),face:bridge},work:{...wp,r:3.4,obj:bridge}}));
 }

 P.setup=function(){
  baseSetup.call(this);
  if(this.compactLayout!=='beach')return;
  const camp=(S.settings||{}).campaign||{},kind=camp.kind;
  if(!OPS[kind])return;
  const prep=camp.prep||{};
  this.scenario=this.scenario||'beach-night';
  this.layBeachObstacles({lane:!!prep.lane});
  const F=this.beachFeatures;
  /* What an earlier night did is still done. */
  if(prep.battery&&F.casemate.gun)F.casemate.gun.hp=0;
  const bridge=this.objects.find((o     )=>o.fixture==='causeway');
  if(prep.causeway&&bridge)bridge.hp=0;
  const D     =this.beachNight={kind,posts:[],gunCrew:[]};
  this.deployBeachDefence(D);
  /* Night on the beach: a man awake in each section, the rest asleep in their holes. */
  for(const q of this.squads.filter((x     )=>x.team===1)){
   const men=this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved);
   men.forEach((u     ,i     )=>{const awake=i===0||u.manual&&!D.gunCrew.includes(u.id);u.resting=!awake;u.intent=awake?'On sentry':'Asleep in his position';});
  }
  this.alarm={raised:false,at:null,why:null};
  const keys=this.squads.filter((q     )=>q.team===0&&this.units.some((u     )=>u.squad===q.key&&u.alive&&!u.editorRemoved)).map((q     )=>q.key);
  /* A pair of swimmers is a pair, not a broken section to be folded into the other one (reorganisation.js). */
  for(const q of this.squads)if(q.team===0&&keys.includes(q.key))q.noMerge=true;
  const groups=groupsFor(this,kind,keys);
  for(const g of groups){
   Object.assign(g,{phase:'in',leg:0,watched:0,progress:0,returned:0});
   const men=this.units.filter((u     )=>u.squad===g.key&&u.alive&&!u.editorRemoved);
   const next=g.route[0]||g.point;
   men.forEach((u     ,i     )=>{
    const p=this.standable({x:g.start.x+(i%3-1)*.9,y:g.start.y+(Math.floor(i/3)-1)*1.3});
    Object.assign(u,{x:p.x,y:p.y,path:[],goal:null,posture:'crouch',angle:CinderDMath.atan2(next.y-p.y,next.x-p.x)});
    u.stanceOrder='crouch';u.roeOrder='hold';
    /* The company's suppressors go out on its night work (stealth.js). */
    this.fitSuppressor?.(u,true);
    if(kind==='beachlane'&&u.weapon==='ENGINEER')u.bangalores=0;       // a lane made quietly, by hand
   });
  }
  const O=OPS[kind],fielded=this.units.filter((u     )=>u.team===0&&u.alive&&!u.editorRemoved).length;
  this.beachOp={kind,groups,fielded,returned:0,done:false,compromised:false,seen:new Set(),limit:O.limit,left:0};
  this.operationLimit=O.limit;
  this.rebuildSpatial?.();
  this.resetCommandNet?.();
  this.log('NIGHT',O.title+': '+fielded+' men, by night. '+(kind==='beachrecon'?'Two pairs, one to each stretch of the dunes: watch from the foot of the wall, and come back.':'Do the job, and get back before they are awake.'));
 };
 const groupOf=(O     ,u     )=>O.groups.find((g     )=>g.key===u.squad);

 /* The alarm: a sentry who sees somebody, rounds, a man hit, a flare of ours. */
 function checkAlarm(sim     ){
  if(!sim.alarm||sim.alarm.raised)return;
  for(const u of sim.units){
   if(u.team!==1||!u.alive||u.editorRemoved)continue;
   if((u.seen||[]).length){sim.raiseAlarm?.('A sentry has seen movement on the beach');break;}
   /* Rounds cracking past a man who is awake; a man asleep is woken by more than a crack or two. */
   if(u.suppression>(u.resting?.5:.25)){sim.raiseAlarm?.('Firing on the position');break;}
   if(u.incapacitated&&sim.time-(sim.loudAt?.[0]??-99)<5){sim.raiseAlarm?.('A man hit on the position');break;}
  }
  if(!sim.alarm.raised&&(sim.flares||[]).some((f     )=>f.burning&&f.team===0))sim.raiseAlarm?.('A flare from our side');
 }
 /* A charge is placed with a fuse burning, and the party is on its way out when it goes. */
 function finish(sim     ,O     ,g     ){
  const W=g.work;
  if((O.kind==='battery'||O.kind==='causeway')&&W&&W.obj&&!O.fuse){
   O.fuse={at:sim.time+FOOT.fuse,g};
   for(const x of O.groups)x.phase='out';
   sim.log('NIGHT','The charge is placed and the fuse is burning: getting out.');
   return;
  }
  O.done=true;
  if(O.kind==='battery'&&W&&W.obj){
   sim.blast?.({x:W.obj.x,y:W.obj.y,z:(sim.heightAt?.(W.obj.x,W.obj.y)||0)+.8,owner:null,team:0,blastScale:1.4,fragments:6,kind:'demolition'});
   W.obj.hp=0;sim.rebuildSpatial?.();sim.raiseAlarm?.('The gun has gone up');
   sim.log('NIGHT','The charge is on the gun, and the gun is gone. Getting out.');
  }else if(O.kind==='causeway'&&W&&W.obj){
   sim.blast?.({x:W.obj.x,y:W.obj.y,z:(sim.heightAt?.(W.obj.x,W.obj.y)||0)+.5,owner:null,team:0,blastScale:1.6,fragments:4,kind:'demolition'});
   W.obj.hp=0;sim.rebuildSpatial?.();sim.raiseAlarm?.('The causeway has gone up');
   sim.log('NIGHT','The causeway is down. Getting out.');
  }else if(O.kind==='beachlane')sim.log('NIGHT','The lane is clear: stakes down, hedgehogs moved, the mines at the gap lifted, the wire cut. Back to the water.');
  for(const x of O.groups)x.phase='out';
 }

 P.step=function(dt     ){
  baseStep.call(this,dt);
  const O=this.beachOp;
  if(!O||this.result)return;
  checkAlarm(this);
  if(this.alarm&&this.alarm.raised&&!O.compromised){
   O.compromised=true;
   /* Found: the swimmers have nothing to fight with and come back; a party at a charge finishes it if
      it can, and everybody else goes. */
   for(const g of O.groups)if(g.phase!=='out'&&(O.kind==='beachrecon'||!g.work||g.phase!=='work'))g.phase='out';
   this.log('NIGHT','Seen: '+(O.kind==='beachrecon'?'the swimmers are coming back.':'getting out.'));
  }
  for(const g of O.groups){
   const men=this.units.filter((u     )=>u.squad===g.key&&u.alive&&!u.editorRemoved&&!u.incapacitated);
   /* Low on the sand and the dunes: crouched until they are close, then on their bellies. */
   if(!O.compromised)for(const u of men){
    const near=this.units.some((v     )=>v.team===1&&v.alive&&!v.editorRemoved&&dist(u,v)<70);
    u.stanceOrder=g.phase==='watch'||g.phase==='work'||near?'prone':'crouch';
   }else for(const u of men)if(u.stanceOrder==='prone'||u.stanceOrder==='crouch')u.stanceOrder='auto';
   if(g.phase==='in'){
    const next=g.route[g.leg];
    if(next&&men.some((u     )=>dist(u,next)<5))g.leg++;
    else if(!next&&men.some((u     )=>dist(u,g.point)<5)){
     g.phase=O.kind==='beachrecon'?'watch':g.work?'work':'cover';
     this.log('NIGHT',O.kind==='beachrecon'?'A pair lying up at the foot of the wall, watching.':g.work?'At the job.':'In position, covering the job.');
    }
   }
   if(g.phase==='watch'){
    if(men.some((u     )=>dist(u,g.point)<8)){
     g.watched+=dt;
     for(const u of men)for(const id of u.seen||[]){const e=this.entity(id);if(e&&e.team===1&&!e.vehicle)O.seen.add(id);}
    }
    if(g.watched>=OPS.beachrecon.watch){g.phase='out';g.saw=true;this.log('NIGHT','A pair has seen what there is to see: coming back.');}
   }
   if(g.phase==='work'&&g.work){
    const W=g.work;
    const workers=men.filter((u     )=>dist(u,W)<W.r);
    const need=O.kind==='beachlane'?2:1;
    const guarded=this.units.some((v     )=>v.team===1&&v.alive&&!v.resting&&!v.incapacitated&&!v.editorRemoved&&dist(v,W)<8);
    /* A man awake at the job is dealt with first, as quietly as a suppressed rifle at a few metres allows;
       then the charge. The rest of the party holds its fire. */
    if(guarded&&!O.compromised&&!g.taking){g.taking=true;for(const u of men)u.roeOrder=null;this.log('NIGHT','A man awake at the job: taking him first.');}
    else if(!guarded&&g.taking&&!O.compromised){g.taking=false;for(const u of men)u.roeOrder='hold';}
    if(workers.length>=need&&!guarded){
     const hands=workers.reduce((n     ,u     )=>n+(u.weapon==='ENGINEER'?1.6:1),0);
     const rate=(O.kind==='beachlane'?Math.min(2.5,hands/2):1)*(this.alarm&&this.alarm.raised?.5:1);
     g.progress=cl(g.progress+dt*rate/OPS[O.kind].work,0,1);
     for(const u of workers){u.intent=O.kind==='beachlane'?'Working on the obstacles':'Placing the charge';u.posture='prone';}
    }
    if(g.progress>=1&&!O.done&&!O.fuse)finish(this,O,g);
   }
  }
  if(O.fuse&&!O.done&&this.time>=O.fuse.at)finish(this,O,O.fuse.g);
  /* The swimmers' job is done when both pairs have seen their stretch. */
  if(O.kind==='beachrecon'&&!O.done&&O.groups.every((g     )=>g.saw))O.done=true;
  /* Home: a man back at the water (or the creek) he came from is out of it. */
  for(const g of O.groups){
   if(g.phase!=='out')continue;
   for(const u of this.units){
    if(u.team!==0||u.squad!==g.key||u.editorRemoved||u.dead||dist(u,g.start)>5)continue;
    const patient=u.dragging!=null?this.unitById(u.dragging):null;
    if(patient&&!patient.dead){this.dropCasualty?.(u,null);patient.alive=false;patient.editorRemoved=true;patient.withdrawnOff=true;patient.carriedOff=true;}
    if(u.incapacitated&&u.draggedBy!=null)continue;
    u.alive=false;u.editorRemoved=true;u.withdrawnOff=true;g.returned++;O.returned++;
   }
  }
 };

 /* How it ends. */
 P.resolveObjectives=function(dt     ){
  const O=this.beachOp;
  if(!O)return baseResolve.call(this,dt);
  if(this.result)return;
  const standing=this.units.filter((u     )=>u.team===0&&!u.editorRemoved&&!u.dead&&!u.incapacitated);
  const allOut=O.groups.every((g     )=>g.phase==='out');
  /* A burning fuse is waited for: the job is done when the charge goes, not when it is lit. */
  const over=(allOut&&!standing.length||!standing.length)&&(!O.fuse||O.done)||this.time>=O.limit;
  if(!over)return;
  /* First light: whoever is still out there, hurt or not, is the other side's. */
  let left=0;
  for(const u of this.units)if(u.team===0&&!u.editorRemoved&&!u.dead){u.surrendered=true;u.prisoner=true;left++;}
  O.left=left;
  this.result=O.done?'VICTORY':'DEFEAT';
  this.endReason=(this.time>=O.limit?'First light: ':'')+(O.done?OPS[O.kind].title+': done':OPS[O.kind].title+': not done')+'; '+O.returned+' of '+O.fielded+' back'+(left?', '+left+' left behind':'');
 };
 /* The night's work is not given up on points, and it is not followed by an aftermath: they go home. */
 if(baseBreak)P.checkBreakOff=function(){if(this.beachOp)return;return baseBreak.apply(this,arguments);};
 if(baseCulm)P.checkCulmination=function(){if(this.beachOp)return;return baseCulm.apply(this,arguments);};
 if(baseAfter)P.aftermathApplies=function(){return this.beachOp?false:baseAfter.call(this);};
 /* A sentry at three in the morning is one cold man listening as much as looking. */
 if(baseObserve)P.observationFactor=function(u     ){
  const f=baseObserve.call(this,u);
  return u&&u.team===1&&this.beachOp&&this.alarm&&!this.alarm.raised?f*.55:f;
 };
 /* ...and puts up no aid tent: its wounded go back to the water with it. */
 const baseAidSite=P.aidSiteFor;
 if(baseAidSite)P.aidSiteFor=function(team     ){if(this.beachOp&&team===0)return null;return baseAidSite.call(this,team);};
 /* The party goes without flares: the light that finds it is theirs. */
 const baseFlare=P.sectionFlare;
 if(baseFlare)P.sectionFlare=function(sec     ){if(sec.team===0&&this.beachOp)return null;return baseFlare.call(this,sec);};
 /* The party's wounded go back with it, to where it came in. */
 P.collectionPoint=function(team     ,near     ){
  if(this.beachOp&&team===0){
   const O=this.beachOp,g=near?O.groups.slice().sort((a     ,b     )=>dist(a.start,near)-dist(b.start,near))[0]:O.groups[0];
   return g?g.start:null;
  }
  return baseCcp?baseCcp.call(this,team,near):null;
 };

 /* The orders. Ours, group by group: in, low and slow, by the route, to the place to watch from or the
    job; the job; back where it came in. Theirs: asleep in their positions until the alarm, then holding
    them. */
 (S.missionHooks??=[]).push(function(           team     ){
  const O=this.beachOp;
  if(!O||this.result||this.aftermath)return null;
  const task=S._newTask;
  if(team===1){
   const posts=(this.beachNight&&this.beachNight.posts)||[];
   return{type:'CUSTOM',reason:'The beach at night',plan(           team     ,free     ,picture     ,tasks     ,why     ){
    for(const q of free){const p=posts.find((p     )=>p.key===q.key);tasks[q.key]=task('DEFEND',p||q.at,{face:p?p.face:{x:40,y:q.at.y},radius:p?p.radius:10,reason:'Holding the beach'});}
    why.push(this.alarm&&this.alarm.raised?'Stood to: holding the beach':'Asleep on the beach, a sentry to a section');
   }};
  }
  return{type:'CUSTOM',reason:OPS[O.kind].title,press:{attackRatio:.4},plan(team     ,free     ,picture     ,tasks     ,why     ){
   for(const q of free){
    const g=O.groups.find((x     )=>x.key===q.key);
    if(!g){tasks[q.key]=task('WITHDRAW',O.groups[0].start,{reason:'Back',by:'player'});continue;}
    if(g.phase==='out'){tasks[q.key]=task('WITHDRAW',g.start,{reason:O.compromised?'Seen: back the way we came':'Back the way we came',quiet:!O.compromised,by:'player'});continue;}
    if(g.phase==='watch'){tasks[q.key]=task('DEFEND',g.point,{reason:'Lying up at the foot of the wall, watching',face:g.point.face,radius:4,by:'player'});continue;}
    if(g.phase==='cover'){tasks[q.key]=task('DEFEND',g.point,{reason:'Covering the job',face:g.point.face,radius:6,by:'player'});continue;}
    if(g.phase==='work'){
     const W=g.work;
     tasks[q.key]=task('MOVE',{x:W.x,y:W.y},{reason:O.kind==='beachlane'?'Working on the obstacles':'To the charge',pace:'slow',arrive:Math.max(1.2,Math.min(W.r-1,6)),pressOn:true,bound:'never',face:g.point.face,by:'player',
      /* An order of its own: the job is a few metres from where they lay up, and the company does not
         resend an order for a move that short. */
      objectiveId:'job:'+g.key});
     continue;
    }
    const next=g.route[g.leg]||g.point;
    tasks[q.key]=task('MOVE',next,{reason:O.kind==='beachrecon'?'In from the water to where the dunes can be watched':'In to the job',pace:O.compromised?'run':'slow',arrive:3,pressOn:true,bound:'never',by:'player'});
   }
   why.push(OPS[O.kind].title+': '+O.groups.map((g     )=>g.phase).join(', '));
  }};
 });

 /* What the campaign reads back: not ground taken or lost — a week's job, done or not. */
 if(baseOutcome)P.campaignOutcome=function(){
  const out=baseOutcome.call(this);
  if(!out)return out;
  const camp=(S.settings||{}).campaign||{};
  if(this.beachOp){
   const O=this.beachOp;
   out.kind=O.kind;out.result='HOLD';out.success=!!O.done;out.duration=this.time;
   out.beachop={done:!!O.done,compromised:!!O.compromised,returned:O.returned,fielded:O.fielded,left:O.left||0,seen:O.seen.size,
    progress:Math.round(Math.max(0,...O.groups.map((g     )=>g.progress||0))*100)/100,alarm:this.alarm&&this.alarm.why||null};
  }else if(this.landing&&camp.kind==='landing'){
   const won=(this.decided?this.decided.result:this.result)==='VICTORY';
   out.kind='landing';out.result='HOLD';out.success=won;out.duration=this.time;
   out.landing={won,...(this.landingReport?this.landingReport():{})};
  }
  return out;
 };
}
})(typeof globalThis!=='undefined'?globalThis:this);
