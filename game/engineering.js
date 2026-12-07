/* GENERATED from src/engineering.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Honours 2.8 — the pioneer: what to dig, where, and which way it faces.

   An engineer used to build every twenty seconds while he could see nobody: sandbags or a barricade
   at random (an emplacement if his section was defending), three metres east or west of wherever he
   happened to be standing — and the sandbag wall was three metres long east-west, so against an
   enemy to the east or west, which is the usual case, it presented its end to him. Cover facing the
   wrong way, in places nobody was.

   A pioneer does not build at random. He looks at where his section is, where the enemy is and
   where he is going to be, and works down a list in the order that keeps men alive:

   THE THREAT, on three horizons, from what the side knows — never from where the enemy is:
     NOW     the positions reported in the last minute or so, and a briefed one; weighted by how
             sure the report is, how recent and how close.
     NEXT    the way they would come: the route from their side of the ground to this position,
             as their own route-finder would pick it — its last stretch is the approach.
     LATER   a counter-attack onto ground just taken, from where their side falls back to; or the
             direction the company has told the section to face.

   THE WORK, in order:
     1. HASTY COVER (temporary). A low sandbag wall a pace in front of each man who is lying in the
        open towards the threat that matters most to him — the gun first, then the section
        commander, then the rest. Seven seconds' work each, and what a section wants within the
        first minutes of stopping anywhere.
     2. FIGHTING POSITIONS (longer term). For the gun, an emplacement it can be braced in; for the
        others, where there is time, the hasty wall grown into a position with a return against
        the next threat round the flank (an L), because the second attack does not come from where
        the first one did.
     3. AN OBSTACLE ON THE APPROACH, only where the section's own fire covers it — an obstacle
        nobody is watching is a thing the enemy walks round at leisure: a barricade across the
        narrowest point of the way they would come, twenty to forty metres out. Hedgehogs on the
        road their armour would use, if armour has been seen.
     4. AN AID POST behind the position, in ground the enemy cannot see, when there are casualties
        or the section has been in contact.
   With the enemy in contact the list stops after the first item: nobody builds an obstacle forty
   metres out under fire.

   ORIENTATION. Works are axis-aligned boxes in this simulation, so a wall faces one of four ways:
   the long face is turned to the threat it is built against, and where the threat is off the
   diagonal the wall gets a return — an L — so that it still covers the man.

   Every site says what it is for ("Hasty cover for Pte Moore, facing the gun reported 140 m to the
   north-east"), on the ground and in the log. Deterministic: no dice. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const F=S.fixtures||(S.fixtures={});

/* Two works of its own. The hasty wall is small and quick on purpose; the fighting position is the
   hasty wall grown up. The existing fixtures (sandbags, barricade, hedgehog, emplacement, aid post)
   are the rest of the list, and a player still places any of them by hand. */
F.scrape={cost:5,time:7,w:2.2,d:.6,h:.85,material:'sand',hp:170};
F.position={cost:14,time:16,w:3,d:.7,h:1.05,material:'sand',hp:260};

const WORKS={
 every:6,                // seconds between one engineer's looks at the list
 replan:40,              // seconds a plan is kept while nothing about it has changed
 reach:38,               // metres from his section's centre an engineer builds
 inFront:1.15,           // metres in front of a man his hasty wall stands
 quiet:45,               // seconds without contact before the longer works start
 obstacle:[18,42],       // metres out an obstacle on the approach goes
 aidBack:[14,26],        // metres behind the line of an aid post
 merge:.42               // radians within which two threats are the same direction
};
S.worksModel=WORKS;

const COMPASS=['east','south-east','south','south-west','west','north-west','north','north-east'];
const compass=(from     ,to     )=>COMPASS[((Math.round(CinderDMath.atan2(to.y-from.y,to.x-from.x)/(Math.PI/4))%8)+8)%8];
const wrap=(a     )=>CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));

/* ---- the threat ----------------------------------------------------------------------------------- */

P.threatFan=function(sec     ,at     ){
 const team=sec.team,fan       =[];
 const add=(x     ,y     ,w     ,horizon     ,why     )=>{
  const d=Math.hypot(x-at.x,y-at.y);if(d<3)return;
  const a=CinderDMath.atan2(y-at.y,x-at.x);
  const same     =fan.find(f=>Math.abs(wrap(f.a-a))<WORKS.merge);
  if(same){same.w+=w;if(w>same.best){same.best=w;same.why=why;same.x=x;same.y=y;same.horizon=horizon;}return;}
  fan.push({a,x,y,w,best:w,why,horizon,d});
 };
 /* NOW: what has been reported. */
 for(const r of this.picture?this.picture(team):[]){
  const age=this.time-r.time,d=dist(r,at);
  if(age>90||d>450)continue;
  const what=r.vehicle?'armour':r.kind==='MG'?'the gun':r.kind==='AT'?'the anti-tank team':'the enemy';
  add(r.x,r.y,(r.source==='sight'?1:.6)*(1-age/120)*(d<160?1:.7),'now',what+' reported '+Math.round(d)+' m to the '+compass(at,r));
 }
 for(const b of this.briefedEnemy?this.briefedEnemy(team)||[]:[])add(b.x,b.y,.8,'now','the position in the brief, to the '+compass(at,b));
 /* NEXT: the way they would come. */
 const approach=this.enemyApproach(team,at);
 if(approach)add(approach.x,approach.y,.55,'next','the way they would come, from the '+compass(at,approach));
 /* LATER: a counter-attack onto ground just taken, or the way the company says to face. */
 const t=sec.task;
 if(t&&t.face)add(t.face.x,t.face.y,.45,'later','the way the company has us facing, '+compass(at,t.face));
 if(t&&t.type==='ATTACK'&&(sec.phase==='consolidate'||sec.drill==='CONSOLIDATE')){
  const b=this.enemyBearing?this.enemyBearing(team,at):0;
  add(at.x+CinderDMath.cos(b)*80,at.y+CinderDMath.sin(b)*80,.6,'later','a counter-attack from their side, to the '+compass(at,{x:at.x+CinderDMath.cos(b),y:at.y+CinderDMath.sin(b)}));
 }
 if(!fan.length){
  const b=this.enemyBearing?this.enemyBearing(team,at):0;
  add(at.x+CinderDMath.cos(b)*90,at.y+CinderDMath.sin(b)*90,.3,'later','their side of the ground, to the '+compass(at,{x:at.x+CinderDMath.cos(b),y:at.y+CinderDMath.sin(b)}));
 }
 fan.sort((p,q)=>q.w-p.w);
 return fan;
};
/* The route their men would take from their side of the ground to here, as their own route-finder
   would pick it: the point about thirty-five metres out along it is the approach, and the route is
   kept for siting an obstacle across it. */
P.enemyApproach=function(team     ,at     ,vehicle     ){
 const b=this.enemyBearing?this.enemyBearing(team,at):0;
 const from=this.standable?this.standable({x:clamp(at.x+CinderDMath.cos(b)*110,4,this.map.w-4),y:clamp(at.y+CinderDMath.sin(b)*110,4,this.map.h-4)}):{x:at.x,y:at.y};
 const route=this.pathTo({x:from.x,y:from.y,team:1-team,memory:null},at,!!vehicle);
 if(!route.length)return null;
 let pick=route[0];
 for(const p of route){if(dist(p,at)<=35){pick=p;break;}}
 return{x:pick.x,y:pick.y,route};
};

/* ---- the shape of a wall -------------------------------------------------------------------------- */

/* A wall in front of a man at `s`, against a threat in direction (ux,uy): its box, the side its
   builder works from, and — when the threat is well off the axis — the return that makes it an L. */
function wallFor(s     ,ux     ,uy     ,long     ,deep     ,gap     ){
 const along=Math.abs(ux)>=Math.abs(uy);
 const sx=Math.sign(ux)||1,sy=Math.sign(uy)||1;
 const main=along?{x:s.x+sx*gap,y:s.y,w:deep,d:long}:{x:s.x,y:s.y+sy*gap,w:long,d:deep};
 const off=along?Math.abs(uy):Math.abs(ux);
 const parts=[];
 if(off>.38){
  /* The return: along the other axis, at the end of the main wall on the threat's side. */
  if(along)parts.push({x:s.x+sx*gap*.45,y:s.y+sy*(long/2-.1),w:gap*1.1,d:deep});
  else parts.push({x:s.x+sx*(long/2-.1),y:s.y+sy*gap*.45,w:deep,d:gap*1.1});
 }
 /* He works from behind it: beside the man, on the side away from the threat. */
 const work=along?{x:s.x-sx*.35,y:s.y+(sy>0?-1.1:1.1)}:{x:s.x+(sx>0?-1.1:1.1),y:s.y-sy*.35};
 return{...main,parts,work};
}

/* ---- the plan -------------------------------------------------------------------------------------- */

P.worksPlan=function(sec     ,u     ){
 const men=this.sectionMembers(sec.key).filter((v     )=>v.alive&&!v.incapacitated&&!v.vehicle);
 if(!men.length)return null;
 const at=sec.centre||{x:men.reduce((a     ,v     )=>a+v.x,0)/men.length,y:men.reduce((a     ,v     )=>a+v.y,0)/men.length};
 const fan=this.threatFan(sec,at);
 const main=fan[0];
 const key=(sec.task?sec.task.id:'-')+':'+Math.round(at.x/8)+':'+Math.round(at.y/8)+':'+Math.round((main?main.a:0)/(Math.PI/8));
 const old=sec.works;
 if(old&&old.key===key&&this.time-old.at<WORKS.replan)return old;
 const plan     ={key,at:this.time,centre:{x:at.x,y:at.y},fan,jobs:[],done:old&&old.key===key?old.done:new Set()};
 const contact=this.time-(sec.lastContactAt??-99)<WORKS.quiet;
 const threatOf=(v     )=>{
  /* The threat that matters to this man: the heaviest one he is not already covered from. */
  for(const f of fan)if(!this.protectedAt(v.slot||v,f,'crouch'))return f;
  return null;
 };
 const name=(v     )=>(this.ensurePerson?.(v)?.name)||'the man there';
 /* 1. Hasty cover, the gun first, then the section commander, then the rest. */
 const node=this.commandNet?.squads?.[sec.key];
 const order=men.filter((v     )=>v.slot&&v.slot.posture!=='move').sort((a     ,b     )=>((b.weapon==='MG')       )-((a.weapon==='MG')       )||((b.id===node?.leader)       )-((a.id===node?.leader)       )||a.id-b.id);
 for(const v of order){
  const f=threatOf(v);if(!f)continue;
  const s=v.slot,d=Math.hypot(f.x-s.x,f.y-s.y)||1,ux=(f.x-s.x)/d,uy=(f.y-s.y)/d;
  const shape=wallFor(s,ux,uy,F.scrape.w,F.scrape.d,WORKS.inFront);
  plan.jobs.push({key:'cover:'+v.id,type:'scrape',...shape,label:'hasty cover',
   why:'Hasty cover for '+name(v)+', facing '+f.why,phase:'hasty'});
 }
 if(!contact){
  /* 2. The gun's emplacement: faced to the main threat, returned against the next one round. */
  const gun=men.find((v     )=>v.weapon==='MG'&&v.slot&&v.slot.posture!=='move');
  if(gun&&main){
   const s=gun.slot,d=Math.hypot(main.x-s.x,main.y-s.y)||1,ux=(main.x-s.x)/d,uy=(main.y-s.y)/d;
   const second=fan.find((f     )=>f!==main&&Math.abs(wrap(f.a-main.a))>.6);
   const shape=wallFor(s,ux,uy,F.emplacement.w,F.emplacement.d,1.25);
   if(second&&!shape.parts.length){
    const along=Math.abs(ux)>=Math.abs(uy),su=Math.sign(along?second.y-s.y:second.x-s.x)||1;
    shape.parts.push(along?{x:s.x+Math.sign(ux)*.55,y:s.y+su*(F.emplacement.w/2-.1),w:1.4,d:F.emplacement.d}:
     {x:s.x+su*(F.emplacement.w/2-.1),y:s.y+Math.sign(uy)*.55,w:F.emplacement.d,d:1.4});
   }
   plan.jobs.push({key:'emplacement',type:'emplacement',...shape,label:'gun position',
    why:'A position for the gun, facing '+main.why+(second?', with a return against '+second.why:''),phase:'deliberate'});
  }
  /* ...and the others' hasty walls grown into fighting positions against the second threat. */
  const second=fan.find((f     )=>main&&f!==main&&Math.abs(wrap(f.a-main.a))>.6);
  if(second)for(const v of order.slice(0,4)){
   if(v===gun)continue;
   const s=v.slot,d=Math.hypot(second.x-s.x,second.y-s.y)||1,ux=(second.x-s.x)/d,uy=(second.y-s.y)/d;
   if(this.protectedAt(s,second,'crouch'))continue;
   const shape=wallFor(s,ux,uy,F.scrape.w,F.scrape.d,WORKS.inFront);
   plan.jobs.push({key:'flank:'+v.id,type:'scrape',...shape,label:'flank cover',
    why:'Cover against '+second.why+' for '+name(v),phase:'deliberate'});
  }
  /* 3. An obstacle across their approach, where our fire covers it. */
  const approach=this.enemyApproach(sec.team,at);
  if(approach){
   const cand=[];
   for(let i=0;i<approach.route.length-1;i++){
    const p=approach.route[i],q=approach.route[i+1],dd=dist(p,at);
    if(dd<WORKS.obstacle[0]||dd>WORKS.obstacle[1])continue;
    const vx=q.x-p.x,vy=q.y-p.y,l=Math.hypot(vx,vy)||1,nx=-vy/l,ny=vx/l;
    let width=0;
    for(const side of [1,-1])for(let k=1;k<=7;k++){if(this.blocked(Math.round(p.x+nx*side*k),Math.round(p.y+ny*side*k),.3))break;width++;}
    const seen=men.some((v     )=>this.viewFrom(v.slot||v,p,'crouch'));
    if(!seen)continue;
    cand.push({p,vx,vy,width});
   }
   cand.sort((a,b)=>a.width-b.width);
   const best=cand[0];
   if(best){
    const across=Math.abs(best.vx)>=Math.abs(best.vy)?{w:F.barricade.d,d:F.barricade.w}:{w:F.barricade.w,d:F.barricade.d};
    const back=Math.hypot(best.vx,best.vy)||1;
    plan.jobs.push({key:'barricade',type:'barricade',x:best.p.x,y:best.p.y,...across,
     work:{x:best.p.x-best.vx/back*1.4,y:best.p.y-best.vy/back*1.4},label:'obstacle',
     why:'A barricade across the way they would come, '+Math.round(dist(best.p,at))+' m out to the '+compass(at,best.p)+', where our fire covers it',phase:'deliberate'});
   }
  }
  /* Hedgehogs on the road their armour would use, if armour has been seen. */
  const armour=(this.picture?this.picture(sec.team):[]).some((r     )=>r.vehicle&&this.time-r.time<180);
  if(armour){
   const road=this.enemyApproach(sec.team,at,true);
   if(road){
    const p=road.route.find((q     )=>{const d=dist(q,at);return d>25&&d<60;});
    if(p)plan.jobs.push({key:'hedgehog',type:'hedgehog',x:p.x,y:p.y,label:'anti-tank obstacle',
     why:'Hedgehogs on the ground their armour would use, '+Math.round(dist(p,at))+' m to the '+compass(at,p),phase:'deliberate'});
   }
  }
 }
 /* 4. An aid post behind the position, where the enemy cannot see it — when there are casualties, or
    when the position is being held and has been fought over. One serves the ground round it: a
    second within thirty-five metres of ours is not built. */
 const hurt=this.units.some((v     )=>v.team===sec.team&&!v.dead&&(v.incapacitated||v.vitals&&v.vitals.bleed>.001)&&dist(v,at)<45);
 const holding=sec.task&&(sec.task.type==='DEFEND'||sec.task.type==='SECURE')&&this.time-(sec.since||0)>60;
 /* ...nor where the side's medics already have one, or are putting one up (field-medicine.js). */
 const med=this.medical&&this.medical.teams&&this.medical.teams[sec.team];
 const served=this.objects.some((o     )=>o.hp>0&&o.team===sec.team&&(o.fixture==='aidpost'||o.fixture==='aid')&&dist(o,at)<35)||
  !!(med&&med.site&&dist(med.site,at)<90)||
  this.sites.some((s     )=>s.team===sec.team&&s.type==='aidpost'&&dist(s,at)<35);
 if(main&&!served&&(hurt||holding&&sec.lastContactAt!=null)){
  let best=null;
  for(const turn of [0,.5,-.5])for(const back of WORKS.aidBack){
   const a=main.a+Math.PI+turn,p=this.standable({x:at.x+CinderDMath.cos(a)*back,y:at.y+CinderDMath.sin(a)*back});
   if(p.x<5||p.y<5||p.x>this.map.w-5||p.y>this.map.h-5)continue;
   const seenBy=fan.filter((f     )=>f.horizon==='now'&&!this.protectedAt(p,f,'stand')).length;
   const s=seenBy*20+(this.groundExposure?this.groundExposure(sec.team,p.x,p.y):0)*5+Math.abs(back-18)*.2;
   if(!best||s<best.s)best={...p,s,seenBy};
  }
  if(best)plan.jobs.push({key:'aid',type:'aidpost',x:best.x,y:best.y,label:'aid post',urgent:hurt,
   why:'An aid post '+Math.round(dist(best,at))+' m behind the position'+(best.seenBy?'':', out of sight of '+main.why),phase:hurt?'hasty':'deliberate'});
 }
 /* A casualty bleeding near the position puts the aid post first. */
 plan.jobs.sort((a     ,b     )=>(b.urgent?1:0)-(a.urgent?1:0));
 if(contact)plan.jobs=plan.jobs.filter((j     )=>j.phase==='hasty');
 /* (The 6.2 review, S.infectedDrillsModel in ai-section.js: a scrape is cover from fire, and the infected have none.) */
 if(this.infectedDrillsAside&&this.infectedDrillsAside())plan.jobs=plan.jobs.filter((j     )=>j.phase!=='hasty');
 sec.works=plan;
 return plan;
};

/* One engineer, one look at the list. Called where the old random build was (battlefield.js). */
P.engineerWork=function(u     ){
 const sec=this.sectionAI?.[u.squad];
 if(!sec)return false;
 u.nextBuild=this.time+WORKS.every;
 /* (The same: nothing dug while the section lies up or moves off quiet, nor by a team that goes quietly.) */
 if(this.infectedDrillsAside&&this.infectedDrillsAside()&&(sec.wdLie||sec.wdFall||this.outbreak&&this.outbreak.stealth)){S.infectedDrillsModel.stats.works++;return false;}
 const plan=this.worksPlan(sec,u);
 if(!plan)return false;
 for(const job of plan.jobs){
  if(plan.done.has(job.key))continue;
  if(this.sites.some((s     )=>s.team===u.team&&s.key===job.key))continue;
  if(dist(job,plan.centre)>WORKS.reach){plan.done.add(job.key);continue;}
  /* An obstacle of ours already on this approach does the job of a second one. */
  if((job.type==='barricade'||job.type==='hedgehog')&&this.objects.some((o     )=>o.hp>0&&o.team===u.team&&o.fixture===job.type&&dist(o,job)<15)){plan.done.add(job.key);continue;}
  const f=F[job.type];
  if(!f||this.supplies[u.team]<f.cost)continue;
  /* Something of ours already stands there doing the job. */
  if(this.objects.some((o     )=>o.hp>0&&o.team===u.team&&(o.fixture===job.type||job.type==='scrape'&&(o.fixture==='sandbags'||o.fixture==='position'))&&Math.abs(o.x-job.x)<1.2&&Math.abs(o.y-job.y)<1.2)){plan.done.add(job.key);continue;}
  const ok=this.startBuild(u,job.type,{x:job.x,y:job.y,w:job.w,d:job.d,parts:job.parts&&job.parts.length?job.parts:undefined,
   work:job.work?this.standable(job.work):undefined,why:job.why,label:job.label,key:job.key,near:2.2});
  plan.done.add(job.key);
  if(ok){
   u.intent='Engineer: '+job.why.charAt(0).toLowerCase()+job.why.slice(1);
   this.log?.('ENGINEERING',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+': '+job.why+'.');
   return true;
  }
 }
 return false;
};

/* (7.310) HIS WORK STAYS, HE GOES. An engineer at a work thought of nothing but the work (battlefield.js thinkUnit) until
   fire stopped it, and his section's moving on did not: on a 1 km skirmish (seed 8) two engineers of a section sat over
   the first bag of a scrape in frozen ground (895 s a bag, sandbags.js) from the first minutes to the tenth, 65 m from
   their section and then 130, while it went into reserve and then into an attack without them. A section that has gone
   on (on the move, or its men's middle further from the work than an engineer builds from his section, WORKS.reach)
   takes its engineer with it: the work is set aside as it stands, what is done of it kept, and he goes back to it only
   when his section is by it again and still. */
P.sectionGone=function(u     ,at     ){
 const sec=this.sectionAI?.[u.squad];
 if(!sec||!at)return false;
 if(sec.drill==='TRAVEL'||sec.drill==='BOUND'||sec.drill==='ASSAULT')return true;
 let n=0,x=0,y=0;
 for(const v of this.units)if(v!==u&&v.squad===u.squad&&v.team===u.team&&v.alive&&!v.incapacitated&&!v.vehicle){n++;x+=v.x;y+=v.y;}
 return n>0&&Math.hypot(x/n-at.x,y/n-at.y)>WORKS.reach;
};
{
 const think0=P.thinkUnit,resume0=P.resumeWork;
 P.thinkUnit=function(u     ){
  const s=u&&u.buildSite;
  if(s&&u.alive&&!u.manual&&this.setWorkAside&&this.aiControls&&this.aiControls(u)&&this.sectionGone(u,s.work||s)){
   if(u.haul&&this.haulStop)this.haulStop(u,'His section is moving: the bag is put down');
   this.setWorkAside(u);u.intent='Engineer: leaving the '+s.type+' to go with his section';
  }
  return think0.call(this,u);
 };
 if(resume0)P.resumeWork=function(u     ){
  const s=u&&u.workAside;
  if(s&&this.sectionGone(u,s.work||s))return;
  return resume0.call(this,u);
 };
}

if(typeof module!=='undefined'&&module.exports)module.exports={WORKS};
})();
