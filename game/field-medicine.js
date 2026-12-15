/* GENERATED from src/field-medicine.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — the aid post, the collection point, and the road back.

   Every operation used to begin with a brick first-aid building a side, already standing near each start
   line, wherever the battle was: a thing that is there because the game put it there. Nobody fights on
   ground that comes with a hospital on it. And the wounded who reached it, or reached the collection
   point, were set down wherever the man carrying them happened to stop, and the dead stayed where they
   fell for the rest of the battle.

   THE AID POST is put up. A company's medics — or whoever can be spared, if there is no medic free — pitch
   a tent behind the line, somewhere the enemy cannot see, when there is a moment to do it: early, if a
   section is waiting with its medic; at once, if there are already men down. It takes two men about half
   a minute and one man a minute, and it is not done under fire. Until it is up, the wounded are brought
   to the place it is going: the COLLECTION POINT.

   THE COLLECTION POINT is laid out, as a real one is. Behind the tent, away from the enemy, in rows: the
   men who will die without an operation nearest the tent (URGENT), then those who can wait (DELAYED), then
   the walking wounded (MINOR); and the dead on their own, further back, laid straight and covered. Each
   man is put in his place, not dropped where his bearer stopped. Once the tent is up the men in the rows
   are at the aid post: their bleeding is controlled surgically and the ones who can go back to the line
   do.

   THE ROAD BACK. The ones who need an operation go to a surgeon, which is not here. A vehicle with seats
   that is not fighting — a lorry waiting out of sight for a lift, a gun truck in reserve — comes to the
   collection point when there are urgent cases in it, the bearers carry them to its doors, and it drives
   them off the field to the rear. They are evacuated, not dead, and the campaign's hospital gets them.

   THE DEAD are brought in when it is quiet: nobody leaves cover in a firefight to drag a body, but in a
   lull men go back for their own, one at a time, and lay them in the row.

   Deterministic, and every decision is one a medic or a section leader makes from what he can see. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseDest=P.dragDestination,baseCcp=P.collectionPoint,
 baseAt=P.atAidPost,basePlan=P.planVehicle,baseRide=P.stepTransportAI,baseReturn=P.returnToDuty,
 baseFind=P.findCasualty,baseThink=P.aiThink,baseMove=P.movementFactor;

const MED     ={
 /* The tent: a ridge tent of the size a platoon aid post uses. Seconds of one man's work to put up; a
    second man takes most of the rest off it. */
 tent:{w:4.6,d:3.2,h:2.3,hp:70,work:62,helper:.85},
 /* Where it goes: behind the company, out of sight of what is known of the enemy. */
 site:{search:30,step:3,from:[12,48],start:18},
 /* The rows, in metres behind the tent's rear wall, and the spacing along them. */
 rows:{urgent:1.8,delayed:3.6,minor:5.4,dead:9.5},
 spacing:1.35,perRow:12,
 /* Bringing in the dead: how quiet it has to be, how far men go for a body, how many at once. */
 dead:{quiet:45,search:42,atOnce:2,every:3,pace:.42},
 /* Casualty evacuation by vehicle. */
 casevac:{every:4,urgent:1,any:2,range:220,load:75,edge:5,back:35},
 resupply:{every:15,to:6}
};
S.fieldMedicineModel=MED;

/* ---- the service ------------------------------------------------------------------------------------ */

P.medService=function(team     ){
 this.medical??={teams:[null,null]};
 return this.medical.teams[team]??=({team,site:null,tent:null,pitch:null,slots:new Map(),
  rows:{urgent:[],delayed:[],minor:[],dead:[]},casevac:null,evacuated:0,bodies:0,next:0});
};
/* An aid post a side already has (the stronghold's, a scenario's own) is its aid post from the start. */
P.adoptAidPosts=function(){
 for(const team of [0,1]){
  const svc=this.medService(team);
  const post=this.objects.find((o     )=>o.hp>0&&o.fixture==='aid'&&o.team===team);
  if(!post)continue;
  const b=this.enemyBearing?this.enemyBearing(team,post):0;
  svc.site={x:post.x,y:post.y,angle:b,why:'the aid post already here'};svc.tent=post.id;
 }
};
P.tentOf=function(svc     ){const o=svc&&svc.tent!=null?this.objects[svc.tent]:null;return o&&o.hp>0&&o.fixture==='aid'?o:null;};

/* ---- where ------------------------------------------------------------------------------------------- */

/* Behind the company, level with where its men are (and its wounded, if there are any), in ground the
   enemy it knows about cannot see a man standing in, with room for the tent and the rows. */
P.aidSiteFor=function(team     ){
 const own=this.units.filter((u     )=>u.alive&&u.team===team&&!u.zombie&&!u.vehicle&&!u.mounted&&!u.editorRemoved);
 if(!own.length)return null;
 const base=this.bases&&this.bases[team]!=null?this.bases[team]:this.map.w/2;
 const b=this.enemyBearing?this.enemyBearing(team,{x:base,y:this.map.h/2}):0;
 const fx=CinderDMath.cos(b),fy=CinderDMath.sin(b);
 const hurt=this.units.filter((u     )=>u.team===team&&!u.dead&&u.incapacitated&&!u.editorRemoved);
 const who=hurt.length?hurt:own;
 const cy=who.reduce((s     ,u     )=>s+u.y,0)/who.length;
 /* How far forward the company is, and the post a third of the way up from the start line to it. */
 const front=Math.max(0,...own.map((u     )=>(u.x-base)*Math.sign(fx||1)));
 const along=clamp(front*.35,MED.site.from[0],MED.site.from[1]);
 const anchor={x:clamp(base+Math.sign(fx||1)*along,6,this.map.w-6),y:clamp(cy,8,this.map.h-8)};
 const threats=[];
 for(const r of this.picture?this.picture(team):[])if(this.time-r.time<120)threats.push(r);
 const far={x:anchor.x+fx*90,y:anchor.y+fy*90};threats.push(far);
 let best=null;
 const R=MED.site.search,st=MED.site.step;
 for(let dx=-R;dx<=R;dx+=st)for(let dy=-R;dy<=R;dy+=st){
  const p={x:Math.round(anchor.x+dx),y:Math.round(anchor.y+dy)};
  if(p.x<6||p.y<6||p.x>this.map.w-6||p.y>this.map.h-6)continue;
  if(this.blocked(p.x,p.y,2.9))continue;
  /* Room behind it for the rows, and for a vehicle to come alongside them — not backed against the edge
     of the map. */
  const bx=Math.round(p.x-fx*5),by=Math.round(p.y-fy*5),ex=p.x-fx*14,ey=p.y-fy*14;
  if(ex<4||ey<4||ex>this.map.w-4||ey>this.map.h-4)continue;
  if(this.blocked(bx,by,1.2))continue;
  let seen=0;for(const t of threats)if(!this.protectedAt(p,t,'stand'))seen+=t===far?.6:1;
  const hidden=this.concealedAt?this.concealedAt(p,far,'stand'):0;
  const cost=seen*18-hidden*6+Math.hypot(dx,dy)*.35+((p.x-anchor.x)*fx+(p.y-anchor.y)*fy>0?6:0);
  if(!best||cost<best.cost)best={x:p.x,y:p.y,cost,seen};
 }
 if(!best)return null;
 return{x:best.x,y:best.y,angle:b,why:best.seen<.5?'out of sight of the enemy':'as far out of sight as the ground allows'};
};

/* ---- the rows ---------------------------------------------------------------------------------------- */

/* Which row: the dead; the men who will not live without surgery soon; the men who can wait; the men who
   can walk. */
P.triageOf=function(u     ){
 if(u.dead)return'dead';
 const v=u.vitals||{};
 if(u.incapacitated&&((v.bleed||0)>.0012||(v.blood??1)<.76||(v.shock||0)>.6||(v.chest||0)>.5||(v.abdomen||0)>.5))return'urgent';
 if(u.incapacitated)return'delayed';
 if(this.conscious&&this.conscious(u)&&(v.legs||0)<1.1)return'minor';
 return'delayed';
};
P.slotPoint=function(svc     ,row     ,i     ){
 const site=svc.site,a=site.angle,bx=-CinderDMath.cos(a),by=-CinderDMath.sin(a),sx=-by,sy=bx;
 const back=(svc.tent!=null||svc.pitch?MED.tent.d/2:0)+MED.rows[row];
 const off=(i%2?1:-1)*Math.ceil(i/2)*MED.spacing;
 const x=site.x+bx*back+sx*off,y=site.y+by*back+sy*off;
 if(x<3||y<3||x>this.map.w-3||y>this.map.h-3)return null;
 if(this.blocked(x,y,.32))return null;
 /* Laid across the row, heads the same way. */
 return{x:Math.round(x*10)/10,y:Math.round(y*10)/10,angle:a};
};
P.ccpSlot=function(svc     ,u     ){
 const row=this.triageOf(u);
 let s=svc.slots.get(u.id);
 if(s&&(s.row===row||row!=='dead'&&s.row!=='dead'&&u.draggedBy==null))return s;
 if(s)this.freeSlot(svc,u);
 const list=svc.rows[row];
 for(let i=0;i<MED.perRow;i++){
  if(list[i]!=null&&list[i]!==u.id)continue;
  const p=this.slotPoint(svc,row,i);
  if(!p)continue;
  list[i]=u.id;s={row,i,x:p.x,y:p.y,angle:p.angle};svc.slots.set(u.id,s);u.triage=row;
  return s;
 }
 return null;
};
P.freeSlot=function(svc     ,u     ){
 const s=svc.slots.get(u.id);if(!s)return;
 if(svc.rows[s.row][s.i]===u.id)svc.rows[s.row][s.i]=null;
 svc.slots.delete(u.id);u.laidOut=null;u.atCcp=false;
};
/* In his place in the rows (and so at the aid post, once there is one). */
P.inRows=function(u     ){
 const svc=this.medical&&this.medical.teams[u.custody!=null?u.custody:u.team];if(!svc)return false;
 const s=svc.slots.get(u.id);
 return !!(s&&Math.hypot(u.x-s.x,u.y-s.y)<1.2&&u.draggedBy==null);
};

/* ---- the medical chain, rewired ------------------------------------------------------------------------ */

/* Where casualties are gathered: this side's collection point, once it has one. */
P.collectionPoint=function(team     ,near     ){
 if(this.patrol&&team===0)return baseCcp.call(this,team,near);
 const svc=this.medical&&this.medical.teams[team];
 if(svc&&svc.site)return{x:svc.site.x,y:svc.site.y};
 return baseCcp.call(this,team,near);
};
/* Where a carry takes him: to his own place in the rows. Everything that says otherwise — a withdrawal
   taking the wounded out with it, a helicopter on the ground, a man dragged into the nearest cover
   under fire — still says it. */
P.dragDestination=function(u     ,patient     ){
 const to=baseDest.call(this,u,patient);
 if(!to||to.override||to.exit||to.cover)return to;
 if(this.patrol&&u.team===0)return to;
 if(!(to.post||to.ccp))return to;
 const svc=this.medService(u.team);
 if(!svc.site)return to;
 const slot=this.ccpSlot(svc,patient);
 if(!slot)return to;
 if(Math.hypot(patient.x-slot.x,patient.y-slot.y)<1.2)return null;
 return{x:slot.x,y:slot.y,ccp:true,rear:true,slot:true};
};
/* At the aid post: at its tent, or in his place in its rows once the tent is up. */
P.atAidPost=function(u     ){
 if(baseAt.call(this,u))return true;
 const svc=this.medical&&this.medical.teams[u.custody!=null?u.custody:u.team];
 return !!(svc&&this.tentOf(svc)&&this.inRows(u));
};
/* A man lying in his row who has stopped bleeding is where he should be: nobody walks over to him again. */
P.findCasualty=function(u     ){
 const v=baseFind.call(this,u);
 if(v&&this.inRows(v)&&!(v.vitals&&v.vitals.bleed>.0009))return null;
 return v;
};
P.returnToDuty=function(u     ){
 const ok=baseReturn.call(this,u);
 if(ok){const svc=this.medical&&this.medical.teams[u.team];if(svc)this.freeSlot(svc,u);}
 return ok;
};

/* ---- putting up the tent ------------------------------------------------------------------------------ */

/* Who can be spared: a man not fighting and not busy, in a section that is holding, waiting or in
   reserve, with nothing in view. A medic first. */
const QUIET_DRILLS=new Set(['HOLD','DEFEND','RESERVE','CONSOLIDATE']);
/* An enemy he can see inside this many metres. */
P.enemyClose=function(u     ,r     ){for(const id of u.seen||[]){const e=this.entity(id);if(e&&!e.vehicle&&dist(e,u)<r||e&&e.vehicle&&dist(e,u)<r*2)return true;}return false;};
P.spareMan=function(u     ){
 if(!u||!u.alive||u.zombie||u.vehicle||u.mounted||u.editorRemoved||u.incapacitated||u.pw||u.vip)return false;
 if(u.dragging!=null||u.carryingFor!=null||u.treating!=null||u.buildSite||u.bodyCarry||u.facilityWork)return false;
 if(u.errand&&u.errand.pitch==null)return false;
 if(this.enemyClose(u,80)||u.suppression>.2||u.manual)return false;
 const sec=this.sectionAI?.[u.squad];
 /* A section whose task needs every man in it — a close protection — has nobody to spare. */
 if(sec&&sec.task&&sec.task.keepTogether)return false;
 if(sec&&!(sec.waiting||!sec.task||QUIET_DRILLS.has(sec.drill)))return false;
 if(sec&&this.time-(sec.lastContactAt??-99)<20)return false;
 return true;
};
/* Men already at the collection point — the bearers who have just brought somebody in, a man who walked
   in with a light wound — are the natural party for the tent: they are there, and their sections are
   somewhere else fighting without them anyway. Anybody else must be spare. */
P.atThePoint=function(u     ,site     ){
 if(!u||!u.alive||u.zombie||u.vehicle||u.mounted||u.editorRemoved||u.incapacitated||u.pw||u.vip)return false;
 if(u.dragging!=null||u.carryingFor!=null||u.treating!=null||u.buildSite||u.bodyCarry||u.manual)return false;
 if(u.errand&&u.errand.pitch==null)return false;
 if(this.enemyClose(u,80)||u.suppression>.2)return false;
 const sec=this.sectionAI?.[u.squad];
 if(sec&&(sec.drill==='ASSAULT'||sec.phase==='assault'||sec.task&&sec.task.keepTogether))return false;
 return dist(u,site)<22;
};
P.pitchParty=function(svc     ){
 const team=svc.team,site=svc.site;
 const cands=this.units.filter((u     )=>u.team===team&&(this.spareMan(u)&&dist(u,site)<140||this.atThePoint(u,site)));
 cands.sort((a     ,b     )=>((b.weapon==='MEDIC')       )-((a.weapon==='MEDIC')       )||((a.weapon==='MG'||a.weapon==='AT')       )-((b.weapon==='MG'||b.weapon==='AT')       )||dist(a,site)-dist(b,site)||a.id-b.id);
 const party=[];
 for(const u of cands){
  if(party.length>=2)break;
  /* Two men, and not two of the same section's last three. */
  if(party.length&&party[0].squad===u.squad&&this.units.filter((v     )=>v.alive&&v.squad===u.squad&&!v.incapacitated).length<5)continue;
  party.push(u);
 }
 return party;
};
P.workPoint=function(svc     ,k     ){
 const s=svc.site,a=s.angle,bx=-CinderDMath.cos(a),by=-CinderDMath.sin(a),sx=-by,sy=bx;
 return this.standable({x:s.x+bx*(MED.tent.d/2+.9)+sx*(k?1.6:-1.6),y:s.y+by*(MED.tent.d/2+.9)+sy*(k?1.6:-1.6)});
};
P.stepPitch=function(svc     ,dt     ){
 const P0=svc.pitch;
 if(!P0)return;
 const men=P0.by.map((id     )=>this.unitById(id)).filter((u     )=>u&&u.alive&&!u.incapacitated&&u.errand&&u.errand.pitch===svc.team);
 /* Nobody left on it, or nobody getting there: it is given up, and tried again with whoever is free. */
 if(!men.length||this.time-P0.since>120&&P0.progress<.05){for(const u of men){u.errand=null;u.slotMoved=true;}svc.pitched=Math.max(svc.pitched||0,P0.progress);svc.pitch=null;return;}
 P0.by=men.map((u     )=>u.id);
 let working=0;
 men.forEach((u     ,k     )=>{
  const at=P0.work[k%2];
  u.errand.until=this.time+20;
  /* A man a long way off is not a reason to stop: fire, or an enemy close, is. */
  const close=(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&dist(e,u)<80;});
  if(dist(u,at)<1.8&&u.suppression<.35&&!close){working+=working?MED.tent.helper:1;u.path=[];u.posture='crouch';u.intent='Putting up the aid tent';
   u.angle=CinderDMath.atan2(svc.site.y-u.y,svc.site.x-u.x);}
  else if(u.suppression>=.35||close){u.errand=null;u.slotMoved=true;}
 });
 P0.progress+=dt*working/MED.tent.work;
 if(P0.progress>=1){
  const s=svc.site,along=Math.abs(CinderDMath.cos(s.angle))>=Math.abs(CinderDMath.sin(s.angle));
  /* Not over a vehicle or a man: the last of it waits until the ground is clear. */
  const tw=(along?MED.tent.d:MED.tent.w)/2+.4,td=(along?MED.tent.w:MED.tent.d)/2+.4;
  if((this.vehicles||[]).some((v     )=>v.hp>0&&!v.editorRemoved&&Math.abs(v.x-s.x)<tw+(v.w||4)/2&&Math.abs(v.y-s.y)<td+(v.d||2)/2)){P0.progress=.999;return;}
  /* ...and anybody standing where it goes steps off the spot. */
  for(const u of this.units)if(!u.dead&&!u.editorRemoved&&Math.abs(u.x-s.x)<tw&&Math.abs(u.y-s.y)<td){
   const ax=u.x-s.x,ay=u.y-s.y;const k=Math.abs(ax)/tw>Math.abs(ay)/td?{x:s.x+Math.sign(ax||1)*(tw+.4),y:u.y}:{x:u.x,y:s.y+Math.sign(ay||1)*(td+.4)};
   if(!this.blocked(k.x,k.y,.25)){u.x=k.x;u.y=k.y;}
  }
  /* The ridge across the way the enemy is: its long side to him. */
  const o=this.object(s.x,s.y,along?MED.tent.d:MED.tent.w,along?MED.tent.w:MED.tent.d,MED.tent.h,'canvas',MED.tent.hp);
  o.fixture='aid';o.team=svc.team;o.tent=true;o.why='Aid post, '+s.why;
  svc.tent=o.id;svc.pitch=null;
  for(const u of men){u.errand=null;u.slotMoved=true;}
  this.rebuildSpatial();
  /* The rows are laid again against the tent now that it is up. */
  for(const [id,sl] of [...svc.slots]){const u=this.unitById(id);if(!u)continue;this.freeSlot(svc,u);}
  this.log('AID POST',(svc.team?'Red':'Our')+' aid post is up at grid '+(this.gridOf?this.gridOf(s):Math.round(s.x)+','+Math.round(s.y))+', '+s.why+'.');
  this.commandEvent?.(svc.team,'MEDICAL','AID POST OPEN AT '+(this.gridOf?this.gridOf(s):'')+', SEND CASUALTIES, OVER');
 }
};

/* ---- the dead ---------------------------------------------------------------------------------------- */

P.quietFor=function(u     ){
 if((u.seen||[]).length||u.suppression>.08)return false;
 const sec=this.sectionAI?.[u.squad];
 if(sec&&this.time-(sec.lastContactAt??-99)<MED.dead.quiet)return false;
 for(const r of this.picture?this.picture(u.team):[])if(this.time-r.time<MED.dead.quiet&&dist(r,u)<90)return false;
 return true;
};
P.bodyToFetch=function(u     ,svc     ){
 let best=null,bd=MED.dead.search;
 for(const v of this.units){
  if(!v.dead||v.team!==u.team||v.editorRemoved||v.lifted||v.zombie||v.carriedBy!=null||v.bodyFetchBy!=null)continue;
  const s=svc.slots.get(v.id);
  if(s&&s.row==='dead'&&Math.hypot(v.x-s.x,v.y-s.y)<1.2)continue;
  const d=dist(u,v);if(d<bd){bd=d;best=v;}
 }
 return best;
};
P.startBodyCarry=function(u     ,v     ,svc     ){
 const slot=this.ccpSlot(svc,v);if(!slot)return false;
 u.bodyCarry={id:v.id,phase:'go',since:this.time};v.bodyFetchBy=u.id;
 u.path=this.pathTo(u,v);u.goal={x:v.x,y:v.y};u.slot=null;
 const name=this.ensurePerson?.(v)?.name||'the dead man';
 u.intent='Going back for the body of '+name;
 return true;
};
P.stopBodyCarry=function(u     ,why     ){
 const B=u.bodyCarry;if(!B)return;
 const v=this.unitById(B.id);
 if(v){v.bodyFetchBy=null;if(v.carriedBy===u.id)v.carriedBy=null;}
 u.bodyCarry=null;u.path=[];u.slotMoved=true;if(why)u.intent=why;
};
P.continueBodyCarry=function(u     ){
 const B=u.bodyCarry,v=this.unitById(B.id);
 const svc=this.medService(u.team);
 if(!v||!v.dead||v.editorRemoved||!svc.site){this.stopBodyCarry(u,null);return false;}
 if(u.suppression>.3||(u.seen||[]).length){this.stopBodyCarry(u,'Under fire: the body is left');return false;}
 const slot=this.ccpSlot(svc,v);if(!slot){this.stopBodyCarry(u,null);return false;}
 if(B.phase==='go'){
  if(dist(u,v)<1.5){B.phase='drag';B.since=this.time;v.carriedBy=u.id;u.path=this.pathTo(u,slot);u.posture='crouch';}
  else{if(!u.path.length||this.time-B.since>60){if(this.time-B.since>60){this.stopBodyCarry(u,null);return false;}u.path=this.pathTo(u,v);}u.posture='crouch';}
  return true;
 }
 /* Dragging him: by the collar, backwards, low. */
 if(Math.hypot(u.x-slot.x,u.y-slot.y)<1.4){
  v.x=slot.x;v.y=slot.y;v.carriedBy=null;v.bodyFetchBy=null;v.laidOut={x:slot.x,y:slot.y,angle:slot.angle,at:this.time};
  u.bodyCarry=null;u.path=[];u.slotMoved=true;svc.bodies++;
  u.intent='Brought in the body of '+(this.ensurePerson?.(v)?.name||'a dead man');
  this.recordPersonal?.(u,'Brought in a body');
  return true;
 }
 if(!u.path.length){u.path=this.pathTo(u,slot);if(!u.path.length){this.stopBodyCarry(u,'No way back with him');return false;}}
 u.posture='crouch';u.intent='Bringing in the body of '+(this.ensurePerson?.(v)?.name||'a dead man');
 return true;
};
/* The man first: a body is brought in by a man with nothing more pressing to do, when it is quiet. */
P.aiThink=function(u     ){
 if(u&&u.alive&&u.bodyCarry){if(this.continueBodyCarry(u))return;}
 /* Putting up the aid tent is his until it is done, whoever is holding his section's reins. */
 if(u&&u.alive&&u.errand&&u.errand.pitch!=null&&this.errand&&this.errand(u))return;
 if(u&&u.alive&&!u.bodyCarry&&this.time>=(u.bodyCheckAt||0)&&!u.zombie&&!u.vehicle){
  u.bodyCheckAt=this.time+MED.dead.every+(u.id%7)*.3;
  const svc=this.medical&&this.medical.teams[u.team];
  if(svc&&svc.site&&this.spareMan(u)&&this.quietFor(u)){
   let busy=0;for(const w of this.units)if(w.team===u.team&&w.alive&&w.bodyCarry)busy++;
   if(busy<MED.dead.atOnce){
    const v=this.bodyToFetch(u,svc);
    if(v&&this.startBodyCarry(u,v,svc))return;
   }
  }
 }
 return baseThink.call(this,u);
};
P.movementFactor=function(u     ){
 const base=baseMove.call(this,u);
 if(u&&u.bodyCarry&&u.bodyCarry.phase==='drag')return base*MED.dead.pace;
 return base;
};

/* ---- the road back ------------------------------------------------------------------------------------ */

/* The patients waiting in the rows for a vehicle, worst first. */
P.awaitingEvacuation=function(svc     ,anywhere     ){
 const out=[];
 for(const [id,s] of svc.slots){
  const u=this.unitById(id);
  if(!u||u.dead||u.lifted||u.editorRemoved||!u.incapacitated||u.loadingInto||u.draggedBy!=null)continue;
  if(s.row!=='urgent'&&s.row!=='delayed')continue;
  if(!anywhere&&Math.hypot(u.x-s.x,u.y-s.y)>2.5)continue;
  out.push({u,s});
 }
 out.sort((a,b)=>(a.s.row==='urgent'?0:1)-(b.s.row==='urgent'?0:1)||(b.u.vitals?.bleed||0)-(a.u.vitals?.bleed||0));
 return out;
};
P.casevacVehicle=function(svc     ){
 let best=null;
 for(const v of this.vehicles||[]){
  if(v.team!==svc.team||v.editorRemoved||v.hp<=0||v.knockedOut||v.destroyed||v.departed||v.lift||v.casevac)continue;
  const seats=(this.vehicleClass(v).seats||0);if(seats<=0)continue;
  if(this.vehicleUnderAI&&!this.vehicleUnderAI(v))continue;
  if((this.vehicleMobility?this.vehicleMobility(v):1)<.3)continue;
  if((v.occupants||[]).some((o     )=>!o.dismounted&&o.passenger))continue;
  /* (Wheels and tracks 7.344) free to carry by the lift's own rule (embark.js liftFree): a Mule between lifts is up on a
     gun job now, and comes for the wounded unless it is in a fight */
  const job=v.task&&v.task.type;
  if(this.liftFree?!this.liftFree(v):job&&!['STANDBY','RESERVE'].includes(job))continue;
  if((v.seen||[]).length)continue;
  const d=dist(v,svc.site);if(d>MED.casevac.range)continue;
  if(!best||d<best.d)best={v,d};
 }
 return best&&best.v;
};
/* Where the vehicle stops: beside the rows, on ground it fits on, and not on the tent or the men lying in them. */
P.casevacPoint=function(svc     ,v     ){
 const s=svc.site,a=s.angle,bx=-CinderDMath.cos(a),by=-CinderDMath.sin(a),sx=-by,sy=bx,r=(v.navRadius||1.6)+.4;
 const back=MED.tent.d/2+MED.rows.delayed,side=MED.perRow/2*MED.spacing+(v.w||4.5)/2+1.5;
 let best=null;
 for(const k of [1,-1])for(const extra of [0,3,6]){
  const p={x:Math.round(s.x+bx*back+sx*k*(side+extra)),y:Math.round(s.y+by*back+sy*k*(side+extra))};
  if(p.x<6||p.y<6||p.x>this.map.w-6||p.y>this.map.h-6||this.blocked(p.x,p.y,r,true))continue;
  const d=dist(p,v);if(!best||d<best.d)best={...p,d};
 }
 return best?{x:best.x,y:best.y}:null;
};
P.stepCasevac=function(svc     ){
 if(!svc.site)return;
 if(!svc.casevac){
  const waiting=this.awaitingEvacuation(svc);
  const urgent=waiting.filter((w     )=>w.s.row==='urgent').length;
  if(urgent<MED.casevac.urgent&&waiting.length<MED.casevac.any)return;
  const v=this.casevacVehicle(svc);if(!v)return;
  const at=this.casevacPoint(svc,v);if(!at)return;
  svc.casevac={v:v.id,phase:'go',since:this.time,at,loaded:[],lifting:[],doorFree:{}};
  v.casevac=true;v.path=this.routeNear?this.routeNear(v,at):this.pathTo(v,at,true);
  v.intent='Casualty evacuation: to the aid post';
  this.log('CASEVAC',(this.vehicleClass(v).name||'A vehicle')+' is coming to the collection point for '+waiting.length+(waiting.length===1?' casualty.':' casualties.'));
  return;
 }
 const C=svc.casevac,v=(this.vehicles||[]).find((x     )=>x.id===C.v);
 /* A run that took nobody is not tried again at once. */
 const done=(why     )=>{if(v){v.casevac=false;v.path=[];if(why)v.intent=why;}if(!C.loaded.length)svc.casevacCheck=this.time+40;svc.casevac=null;};
 if(!v||v.hp<=0||v.knockedOut||v.destroyed||v.editorRemoved){svc.casevac=null;return;}
 if(C.phase==='go'){
  if(dist(v,C.at)<5||!v.path.length&&dist(v,C.at)<12){C.phase='load';C.since=this.time;v.path=[];v.intent='Casualty evacuation: loading';return;}
  if(!v.path.length){v.path=this.routeNear?this.routeNear(v,C.at):this.pathTo(v,C.at,true);if(!v.path.length&&this.time-C.since>20)done('No way through to the aid post');}
  if(this.time-C.since>90)done('Could not reach the aid post');
  return;
 }
 if(C.phase==='load'){
  v.path=[];
  const seats=this.vehicleClass(v).seats||0;
  const used=(C.loaded.length+C.lifting.length)*2;
  const doors=this.boardingDoors?this.boardingDoors(v):[{i:0,x:v.x,y:v.y}];
  const nearDoor=(u     )=>doors.reduce((d     ,door     )=>Math.min(d,dist(u,door)),Infinity);
  /* The lift through the door: a stretcher takes its seconds, one to a door at a time. */
  C.lifting=C.lifting.filter((x     )=>{
   if(this.time<x.until)return true;
   const c=x.u;
   if(!c.dead){
    c.lifted=true;c.editorRemoved=true;c.alive=false;c.evacIn=v.id;c.loadingInto=null;
    C.loaded.push(c.id);this.freeSlot(svc,c);
    this.log('CASEVAC',(this.ensurePerson?.(c)?.name||'A casualty')+' is aboard the '+(this.vehicleClass(v).name||'vehicle')+'.');
   }else c.loadingInto=null;
   return false;
  });
  const waiting=this.awaitingEvacuation(svc,true);
  if(used<seats){
   for(const door of doors){
    if(this.time<(C.doorFree[door.i]||0))continue;
    const w=waiting.find((w     )=>!w.u.loadingInto&&nearDoor(w.u)<3.5);
    if(!w)continue;
    const t=this.boardingTime?this.boardingTime(v,'in',null,'casualty'):5;
    w.u.loadingInto=v;w.u.x=door.x;w.u.y=door.y;CinderSim.menMoved();
    C.lifting.push({u:w.u,until:this.time+t});C.doorFree[door.i]=this.time+t;
   }
   /* Bearers: the next men to the doors, carried by whoever at the aid post has his hands free. */
   let bearers=0;for(const u of this.units)if(u.team===svc.team&&u.alive&&u.dragging!=null&&u.aidPostOverride)bearers++;
   for(const w of waiting){
    if(bearers>=2||(C.loaded.length+C.lifting.length+bearers)*2>=seats)break;
    if(w.u.loadingInto||nearDoor(w.u)<3.5||w.u.draggedBy!=null)continue;
    const helper=this.units.filter((u     )=>u.team===svc.team&&(this.spareMan(u)&&dist(u,w.u)<40||this.atThePoint(u,svc.site))&&!u.bodyCarry)
     .sort((a     ,b     )=>((b.weapon==='MEDIC')       )-((a.weapon==='MEDIC')       )||dist(a,w.u)-dist(b,w.u))[0];
    if(!helper)break;
    const door=doors.slice().sort((p     ,q     )=>dist(p,w.u)-dist(q,w.u))[0];
    helper.aidPostOverride={x:door.x,y:door.y};
    if(this.beginDrag&&this.beginDrag(helper,w.u))bearers++;else helper.aidPostOverride=null;
   }
  }
  /* Nobody free to carry them: the crew get out and do it themselves, slower, for the ones near the vehicle. */
  if(used<seats&&!C.lifting.length&&this.time-C.since>10&&!this.units.some((u     )=>u.team===svc.team&&u.dragging!=null&&u.aidPostOverride)){
   const w=waiting.find((w     )=>!w.u.loadingInto&&w.u.draggedBy==null&&nearDoor(w.u)<16);
   if(w){const door=doors.slice().sort((p     ,q     )=>dist(p,w.u)-dist(q,w.u))[0];const t=(this.boardingTime?this.boardingTime(v,'in',null,'casualty'):5)*1.6+dist(door,w.u)/.8;
    w.u.loadingInto=v;C.lifting.push({u:w.u,until:this.time+t,crew:true});C.doorFree[door.i]=this.time+t;v.intent='Casualty evacuation: the crew are carrying them in';}
  }
  if(C.at&&dist(v,C.at)>12){done('Casualty evacuation abandoned');return;}
  const full=(C.loaded.length+C.lifting.length)*2>=seats;
  const nothingLeft=!C.lifting.length&&!waiting.length&&!this.units.some((u     )=>u.team===svc.team&&u.dragging!=null&&u.aidPostOverride);
  if(C.loaded.length&&!C.lifting.length&&(full||nothingLeft||this.time-C.since>MED.casevac.load)){
   const edge=this.homeEdge?this.homeEdge(svc.team).at:(this.bases[svc.team]<this.map.w/2?0:this.map.w);
   C.exit={x:clamp(edge+(edge<this.map.w/2?MED.casevac.edge:-MED.casevac.edge),4,this.map.w-4),y:clamp(v.y,6,this.map.h-6)};
   C.phase='out';C.since=this.time;v.path=this.routeNear?this.routeNear(v,C.exit):this.pathTo(v,C.exit,true);
   v.intent='Casualty evacuation: to the rear with '+C.loaded.length+(C.loaded.length===1?' casualty':' casualties');
  }else if(!C.loaded.length&&!C.lifting.length&&(nothingLeft&&this.time-C.since>8||this.time-C.since>MED.casevac.load))done('Nobody to take');
  return;
 }
 if(C.phase==='out'){
  if(dist(v,C.exit)<6||!v.path.length&&this.time-C.since>40){
   this.evacuated=(this.evacuated||0)+C.loaded.length;svc.evacuated+=C.loaded.length;
   this.log('CASEVAC',C.loaded.length+(C.loaded.length===1?' casualty is':' casualties are')+' on the way to the surgeons.');
   C.phase='back';C.since=this.time;
   const home=this.rearAnchor?this.rearAnchor(v):svc.site;
   v.path=this.routeNear?this.routeNear(v,home):this.pathTo(v,home,true);
   v.intent='Casualty evacuation: coming back';
   for(const id of C.loaded){const c=this.unitById(id);if(c)c.evacuatedAt=this.time;}
   return;
  }
  if(!v.path.length)v.path=this.routeNear?this.routeNear(v,C.exit):this.pathTo(v,C.exit,true);
  return;
 }
 if(C.phase==='back'){
  if(!v.path.length||this.time-C.since>MED.casevac.back)done(null);
 }
};
/* A vehicle on a casualty run is not the company's to plan for, nor a lift for anybody. */
if(basePlan)P.planVehicle=function(v     ){if(v&&v.casevac)return;return basePlan.call(this,v);};
if(baseRide)P.stepTransportAI=function(){
 const marked=[];
 for(const v of this.vehicles||[])if(v.casevac&&!v.lift){v.lift={phase:'casevac'};marked.push(v);}
 try{return baseRide.apply(this,arguments);}finally{for(const v of marked)if(v.lift&&v.lift.phase==='casevac')v.lift=null;}
};

/* ---- each step ------------------------------------------------------------------------------------------ */

P.setup=function(){
 baseSetup.call(this);
 this.medical={teams:[null,null]};
 this.adoptAidPosts();
};
P.step=function(dt     ){
 if(this.result&&!this.aftermath)return baseStep.call(this,dt);
 baseStep.call(this,dt);
 /* Not on a range or in the shoot house: a drill has no wounded to gather and no aid post to put up. Nor in the duel
    yard (the Hold's churchyard apart) or on the trial's course (The trial): two men walled in to fight do not go off to
    pitch a tent. In the yard both did, 18 s in (MED.site.start), before either had seen the other. */
 /* ...nor in a round in the arena (The arena 7.189): the hall's own people see to the hurt once it is over (aftermath.ts); its
    holders walked out of the kill house and the box 18 s in to pitch a tent */
 if(!this.medical||this.drill||this.aiAuthoredScene&&this.aiAuthoredScene()||this.scenario==='duel'&&!this.hold||this.scenario==='trial'||this.scenario==='arena')return;
 for(const team of [0,1]){
  const svc=this.medService(team);
  if(svc.pitch)this.stepPitch(svc,dt);
  if(this.time<svc.next)continue;
  svc.next=this.time+2+team*.37;
  /* The place: at once when there are men down, or when the battle has settled enough for somebody
     to be spared for it. */
  const tent=this.tentOf(svc);
  if(svc.tent!=null&&!tent){svc.tent=null;this.log('AID POST',(team?'Red':'Our')+' aid post has been destroyed.');}
  const down=this.units.some((u     )=>u.team===team&&!u.dead&&u.incapacitated&&!u.editorRemoved&&!u.lifted);
  if(!svc.site&&(down||this.time>MED.site.start)){
   const site=this.aidSiteFor(team);
   if(site){svc.site=site;this.log('AID POST',(team?'Red':'Our')+' casualty collection point is at grid '+(this.gridOf?this.gridOf(site):Math.round(site.x)+','+Math.round(site.y))+', '+site.why+'.');}
  }
  if(svc.site&&!this.tentOf(svc)&&!svc.pitch&&!this.objects.some((o     )=>o.hp>0&&o.fixture==='aid'&&o.team===team&&dist(o,svc.site)<30)){
   const party=this.pitchParty(svc);
   if(party.length){
    svc.pitch={by:party.map((u     )=>u.id),progress:svc.pitched||0,work:[this.workPoint(svc,0),this.workPoint(svc,1)],since:this.time};
    party.forEach((u     ,k     )=>{
     const at=svc.pitch.work[k%2];
     u.errand={until:this.time+40,at:{x:at.x,y:at.y},why:'Going to put up the aid tent',pitch:team,stay:true,posture:'crouch'};
     u.path=this.pathTo(u,at);u.goal={x:at.x,y:at.y};u.slot=null;
    });
   }
  }
  /* The rows: everybody who has been brought in is laid in his place; a man who has died in the rows
     is moved to the row of the dead when somebody can do it (above). */
  for(const [id,s] of svc.slots){
   const u=this.unitById(id);
   if(!u||u.editorRemoved||u.lifted){if(u)this.freeSlot(svc,u);else svc.slots.delete(id);continue;}
   if(u.alive&&!u.incapacitated&&s.row!=='minor'){this.freeSlot(svc,u);continue;}
   if(u.draggedBy==null&&u.carriedBy==null&&!u.loadingInto&&Math.hypot(u.x-s.x,u.y-s.y)<3.2&&Math.hypot(u.x-s.x,u.y-s.y)>.02){
    u.x=s.x;u.y=s.y;u.atCcp=true;CinderSim.menMoved();
    if(u.dead&&s.row==='dead')u.laidOut={x:s.x,y:s.y,angle:s.angle,at:this.time};
   }
  }
  /* The medics restock their bags at the aid post. */
  if(tent)for(const u of this.units)if(u.alive&&u.team===team&&u.weapon==='MEDIC'&&dist(u,tent)<6&&this.time>(u.resupplyAt||0)){
   u.medical=Math.min(MED.resupply.to,(u.medical||0)+2);u.resupplyAt=this.time+MED.resupply.every;
  }
 }
 /* The vehicle runs, every step once one is under way. */
 for(const team of [0,1]){const svc=this.medical.teams[team];if(svc&&(svc.casevac||this.time>=(svc.casevacCheck||0))){if(!svc.casevac)svc.casevacCheck=this.time+MED.casevac.every;this.stepCasevac(svc);}}
 /* A body being dragged follows the man dragging it. */
 for(const u of this.units){
  if(!u.alive||!u.bodyCarry||u.bodyCarry.phase!=='drag')continue;
  const v=this.unitById(u.bodyCarry.id);if(!v||v.carriedBy!==u.id)continue;
  const a=u.angle||0,x=u.x-CinderDMath.cos(a)*.8,y=u.y-CinderDMath.sin(a)*.8;
  if(!this.blocked(x,y,.2)){v.x=x;v.y=y;}
  v.laidOut=null;
 }
};
/* What the medical chain has done, for the debrief and the interface. */
P.medicalReport=function(team=0){
 const svc=this.medical&&this.medical.teams[team];
 if(!svc)return null;
 const count=(row     )=>svc.rows[row].filter((id     )=>id!=null).length;
 return{site:svc.site?{x:svc.site.x,y:svc.site.y,why:svc.site.why}:null,tent:!!this.tentOf(svc),pitching:svc.pitch?Math.round(svc.pitch.progress*100):null,
  urgent:count('urgent'),delayed:count('delayed'),minor:count('minor'),dead:count('dead'),evacuated:svc.evacuated,bodies:svc.bodies,
  casevac:svc.casevac?{phase:svc.casevac.phase,loaded:svc.casevac.loaded.length}:null};
};
})();
