/* GENERATED from src/mode-escort.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Field Kit 3.1 — escorts: a VIP to get across the district alive, and a convoy to get through.

   Every battle so far was about ground: take it, hold it, clear it. An escort is about a person or a few
   lorries, and the ground only matters for what it does to them. Two scenarios, one idea.

   THE VIP. A staff officer, a minister, a correspondent — somebody who does not fight — has to be got from
   our side of the district to the extraction point on the far side, alive. One section is his close
   protection and he goes where it goes: in the middle of it, low when it is low, into cover with it when
   there is shooting. The rest of the company clears the way — an advance guard on the route ahead, a
   flank guard, a rear guard. Contact on the route and the close protection goes to ground round him while
   the others deal with it; then on. If he is hit, he is carried: a wounded principal brought out on a
   stretcher is still brought out. If he is killed, it is over.

   THE CONVOY. Three soft-skinned lorries have to get along the district's roads and off the far side. The
   escort goes ahead of them on foot and in whatever vehicles the operation has, and the lorries come on
   behind the leading section, never past it, closed up but not bunched. A lorry that runs into fire
   drives out of it rather than stopping in it; the ones behind stop short. Two of the three through is
   the job.

   THE ENEMY does not know the route, only that somebody is coming through. He lays ambushes where the
   likely routes cross good ground — a position overlooking the road, in cover, facing it — and waits.
   When he has seen what he is waiting for, it is what he goes for: the man in the middle of the escort,
   or the lorries.

   Nothing here is scripted beyond what an order would say. The escort plan is the company commander's,
   drawn from where the principal is and what has been reported; the enemy's ambush positions are read
   from the ground along the routes (an ambush order), and after that both sides are the ordinary general
   AI: section drills, fire and movement, cover, casualty care. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseResolve=P.resolveObjectives,baseStep=P.step,baseThink=P.aiThink,
 baseSections=P.companySections,baseConvoys=P.updateConvoys;

const ESCORT     ={
 vip:{limit:900,exit:6,hold:3},
 convoy:{trucks:3,need:2,limit:840,exit:8,gap:16,behind:14,halt:65,hit:10,open:25},
 /* Where along the routes the enemy waits, how far off them, and never nearer the start than `clear` —
    the start is our side of the district. */
 ambush:{at:[.34,.52,.7],out:[26,58],spacing:4,clear:140,
  /* An ambush does not need numbers, it needs the ground and the first shot: the party lying in wait is
     three sections for every four in the escort, never fewer than two. Fought as equals, the escort had
     to assault a force its own size dug in on ground of its choosing, and usually bled out doing it. */
  share:.75},
 principal:{follow:2.6,cover:6,titles:['Colonel','Brigadier','Minister','Ambassador','Correspondent','Dr.']},
 ahead:48,flank:24,rear:16,contact:90,quiet:22,step:22,stride:40,fresh:16,
 /* Seconds the close protection stays down round him before it takes him out of the killing ground at a
    run — unless the enemy is on the route ahead, or on top of them. */
 down:22,dash:28,onTop:25
};
S.escortModel=ESCORT;

function hash(n     ){n=Math.imul((n>>>0)^0x85ebca6b,2654435761)>>>0;n^=n>>>13;n=Math.imul(n,3266489909)>>>0;n^=n>>>16;return n>>>0;}
function rngFrom(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const segLen=(r     )=>{let L=0;for(let i=1;i<r.length;i++)L+=Math.hypot(r[i].x-r[i-1].x,r[i].y-r[i-1].y);return L;};
/* The point `metres` along a route, and the index it falls in. */
function along(route     ,metres     ){
 let left=metres;
 for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],d=Math.hypot(b.x-a.x,b.y-a.y);
  if(left<=d){const k=d?left/d:0;return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,i};}left-=d;}
 const e=route[route.length-1];return{x:e.x,y:e.y,i:route.length-1};
}
/* How far along a route a point is: its foot on the nearest stretch of it, and how far off it is. */
function progress(route     ,p     ){
 let best=0,bd=Infinity,acc=0,at=0;
 if(route.length===1)return{metres:0,index:0,off:Math.hypot(route[0].x-p.x,route[0].y-p.y)};
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);
  const t=L?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(L*L),0,1):0;
  const d=Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y);
  if(d<bd){bd=d;best=i;at=acc+L*t;}
  acc+=L;
 }
 return{metres:at,index:best,off:bd};
}
S.escortRoute={along,progress,segLen};

/* ---- setting it up ------------------------------------------------------------------------------ */

P.setup=function(){
 baseSetup.call(this);
 const kind=S.settings&&S.settings.scenario;
 if((kind!=='vip'&&kind!=='convoy')||this.mode!=='skirmish'||this.drill)return;
 this.scenario=kind;
 const r=rngFrom(hash((this.operationSeed||1)^0xe5c0));
 const left=this.bases[0]<this.bases[1];
 const W=this.map.w,H=this.map.h;
 const E     =this.escort={kind,start:null,exit:null,route:[],alt:[],ambush:[],cp:null,vip:null,trucks:[],
  through:0,lost:0,holdAt:null,contactAt:-99,decidedWhy:null};
 /* The road, if there is one running across the district, is the convoy's way — and the obvious way for
    anybody. */
 const across=(this.roads||[]).filter((rd     )=>{const p=rd.points||[];return p.length>=2&&Math.abs(p[0][1]-p[p.length-1][1])<2&&Math.abs(p[0][0]-p[p.length-1][0])>W*.6;})
  .sort((a     ,b     )=>Math.abs(a.points[0][1]-H/2)-Math.abs(b.points[0][1]-H/2));
 const roadY=across.length?across[Math.floor(r()*Math.min(2,across.length))].points[0][1]:H*(.35+r()*.3);
 const startX=left?6:W-6,exitX=left?W-5:5;
 E.start=this.standable({x:startX,y:roadY});
 E.exit=this.standable({x:exitX,y:kind==='convoy'?roadY:clamp(roadY+(r()-.5)*H*.4,10,H-10)});
 /* The routes: the straight one, and one that goes round — the enemy has to cover both. */
 const vehicle=kind==='convoy';
 E.route=this.escortPath(E.start,E.exit,vehicle);
 const mid=this.standable({x:W/2,y:clamp(roadY+(r()<.5?-1:1)*H*.28,10,H-10)});
 const a1=this.escortPath(E.start,mid,vehicle),a2=this.escortPath(mid,E.exit,vehicle);
 E.alt=a1.length>1&&a2.length>1?a1.concat(a2.slice(1)):E.route.slice();
 if(E.route.length<2)E.route=[{x:E.start .x,y:E.start .y},{x:E.exit .x,y:E.exit .y}];
 E.length=segLen(E.route);
 /* The convoy's route is a track: the trees are grown after this (trees.js), and keep off it. */
 if(vehicle)this.keepClear=[{points:E.route,width:5.5}];
 this.sectors=[{name:'EXTRACTION',x:E.exit .x,y:E.exit .y,id:0,control:0,owner:-1,weight:1,contested:false}];
 this.sectorScore=[0,0];
 const blueSections=(this.squads||[]).filter((q     )=>q.team===0).length;
 const theirs=[...new Set(this.units.filter((u     )=>u.team===1&&!u.zombie&&!u.editorRemoved).map((u     )=>u.squad))];
 const keep=Math.max(2,Math.floor(blueSections*ESCORT.ambush.share));
 if(theirs.length>keep){
  const drop=new Set(theirs.slice(keep));
  for(const u of this.units)if(u.team===1&&drop.has(u.squad)){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
  this.squads=this.squads.filter((q     )=>!drop.has(q.key));
 }
 this.layAmbushes(r);
 if(kind==='vip')this.makePrincipal(r);else this.makeConvoy(r);
 this.operationLimit=ESCORT[kind].limit;
 this.rebuildSpatial();
 this.resetCommandNet?.();
 this.log(kind==='vip'?'ESCORT':'CONVOY',kind==='vip'?
  'Get '+E.vip .title+' across the district to the extraction point, alive. '+(this.squads.find((q     )=>q.key===E.cp)?.key||'The first section')+' is the close protection.':
  'Get the convoy through: '+E.trucks.length+' lorries along the road and off the far side. '+ESCORT.convoy.need+' through is the job.');
};
/* A route across the district, found a leg at a time: one search across the whole map runs out of
   budget and comes back empty, and the escort was left to walk a straight line through the buildings. */
P.escortPath=function(from     ,to     ,vehicle     ){
 const out=[{x:from.x,y:from.y}];
 const legs=Math.max(1,Math.ceil(dist(from,to)/55));
 let at={x:from.x,y:from.y,navRadius:1.35,team:0,memory:null};
 for(let k=1;k<=legs;k++){
  const goal=k===legs?to:this.standable({x:from.x+(to.x-from.x)*k/legs,y:from.y+(to.y-from.y)*k/legs},vehicle?1.4:.32);
  const leg=this.pathTo(at,goal,vehicle);
  if(leg.length){for(const p of leg)out.push({x:p.x,y:p.y});at={...at,x:leg[leg.length-1].x,y:leg[leg.length-1].y};}
  else{out.push({x:goal.x,y:goal.y});at={...at,x:goal.x,y:goal.y};}
 }
 /* Thinned to a point every few metres: the plan reads it, nobody walks it step by step. */
 const thin=[out[0]];for(const p of out)if(Math.hypot(p.x-thin[thin.length-1].x,p.y-thin[thin.length-1].y)>=4)thin.push(p);
 const end=out[out.length-1];if(thin[thin.length-1]!==end)thin.push(end);
 /* No doubling back where two legs meet: a stretch that comes back to within a few metres of where it
    left is cut out, or a principal walking it would seem to go backwards along it. */
 for(let i=0;i<thin.length;i++)for(let j=thin.length-1;j>i+1;j--)if(Math.hypot(thin[j].x-thin[i].x,thin[j].y-thin[i].y)<4.5){thin.splice(i+1,j-i-1);break;}
 return thin;
};
/* The enemy's ambushes: on the likely routes, where the ground gives a view of the road from cover, a
   section to each, and the routes shared between them. */
P.layAmbushes=function(r     ){
 const E=this.escort;
 const red=(this.squads||[]).filter((q     )=>q.team===1);
 const spots       =[];
 red.forEach((q     ,i     )=>{
  const route=i%2&&E.alt.length>2?E.alt:E.route,L=segLen(route);
  const f=ESCORT.ambush.at[i%ESCORT.ambush.at.length]+(Math.floor(i/ESCORT.ambush.at.length))*.06;
  let m=L*clamp(f,.15,.85);
  while(m<L*.85&&dist(along(route,m),E.start)<ESCORT.ambush.clear)m+=5;
  const kz=along(route,m);
  /* A place overlooking the killing ground: in cover from the way the escort comes, with a view of it. */
  const back=along(route,Math.max(0,m-30));
  let best=null;
  for(const side of [1,-1])for(let k=0;k<10;k++){
   const d=ESCORT.ambush.out[0]+(ESCORT.ambush.out[1]-ESCORT.ambush.out[0])*r();
   const dx=kz.x-back.x,dy=kz.y-back.y,l=Math.hypot(dx,dy)||1;
   const nx=-dy/l*side,ny=dx/l*side;
   const p=this.standable({x:kz.x+nx*d+dx/l*(r()-.3)*20,y:kz.y+ny*d+dy/l*(r()-.3)*20});
   if(spots.some(s=>dist(s,p)<22)||dist(p,E.start)<ESCORT.ambush.clear*.9)continue;
   const view=this.viewFrom(p,kz,'crouch')?1:0;
   const cover=this.coverCandidates(p,5,back).length?1:0;
   const hidden=this.concealedAt?this.concealedAt(p,back,'crouch'):0;
   const score=view*3+cover*1.5+hidden*2-Math.abs(d-40)*.02;
   if(!best||score>best.score)best={...p,score,kz,face:{x:kz.x,y:kz.y}};
  }
  if(!best)return;
  spots.push(best);
  E.ambush.push({key:q.key,x:best.x,y:best.y,face:best.face,route:route===E.alt?'alt':'main'});
  /* The section is already there, spread along its position. */
  const men=this.units.filter((u     )=>u.squad===q.key&&u.alive);
  const a=CinderDMath.atan2(best.face.y-best.y,best.face.x-best.x),sx=-CinderDMath.sin(a),sy=CinderDMath.cos(a);
  men.forEach((u     ,j     )=>{const off=(j%2?1:-1)*Math.ceil(j/2)*ESCORT.ambush.spacing;
   const p=this.standable({x:best.x+sx*off,y:best.y+sy*off});u.x=p.x;u.y=p.y;u.angle=a;u.path=[];u.posture='crouch';});
 });
 /* Their vehicles wait out of the way, back from the ambushes: they are for what comes after. */
 for(const v of this.vehicles||[])if(v.team===1){
  const p=this.vehicleSlot?this.vehicleSlot({x:clamp(E.exit.x+(E.exit.x>this.map.w/2?-18:18),6,this.map.w-6),y:clamp(E.exit.y+(v.y>E.exit.y?20:-20),6,this.map.h-6),angle:v.angle},v.navRadius||1.6):null;
  if(p){v.x=p.x;v.y=p.y;}
 }
};
P.makePrincipal=function(r     ){
 const E=this.escort,B=ESCORT.principal;
 const title=B.titles[Math.floor(r()*B.titles.length)];
 const blue=(this.squads||[]).filter((q     )=>q.team===0).sort((a     ,b     )=>a.index-b.index);
 E.cp=blue.length?blue[0].key:null;
 /* The close protection starts round him at the start point, and so does the rest of the company. */
 const u=this.newInfantry(0,'RIFLE','VIP',{x:E.start.x,y:E.start.y});
 u.vip=true;u.weapon='PISTOL';this.equipWeapon?.(u,'m9');
 if(this.initAmmunition){u.magazines=null;this.initAmmunition(u);this.syncReserve?.(u);}
 u.noGrenades=true;u.grenadeLoad={};u.grenades=0;u.smokeCharges=0;u.roe='hold';u.stanceOrder='auto';
 const p=this.ensurePerson?.(u);
 if(p){p.name=title+' '+(p.name||'').split(' ').pop();p.rank=title;p.traits={...(p.traits||{}),caution:.8,composure:.35};}
 E.vip=u.id;E.title='the '+(title==='Dr.'?'doctor':title.toLowerCase());u.intent='With his close protection';
 this.squads.push({key:'VIP',team:0,type:'ASSAULT',initial:1,index:blue.length,aggression:0,flankSign:1,vipDetail:true,noMerge:true,campaignName:'The principal'});
 blue.forEach((q     ,i     )=>{
  const men=this.units.filter((v     )=>v.squad===q.key&&v.alive);
  const cx=E.start.x+(this.bases[0]<this.bases[1]?1:-1)*(i===0?0:-6-i*5),cy=E.start.y+(i===0?0:(i%2?1:-1)*14);
  men.forEach((v     ,j     )=>{const a=j/Math.max(1,men.length)*Math.PI*2,rr=i===0?3.2:4;const s=this.standable({x:cx+CinderDMath.cos(a)*rr,y:cy+CinderDMath.sin(a)*rr});v.x=s.x;v.y=s.y;});
 });
};
P.makeConvoy=function(r     ){
 const E=this.escort,C=ESCORT.convoy;
 const sign=this.bases[0]<this.bases[1]?1:-1;
 this.transports??=[];this.transportSerial??=0;
 for(let i=0;i<C.trucks;i++){
  const at=this.standable(along(E.route,Math.max(0,C.behind+(C.trucks-1-i)*C.gap)));
  const t={id:'convoy-'+(i+1),team:0,x:at.x,y:at.y,z:0,w:5.5,d:2.5,h:2.6,material:'steel',hp:260,maxHp:260,transport:true,
   angle:sign>0?0:Math.PI,navRadius:1.35,roles:[],cargoVehicle:null,cargoKey:null,key:'stores',state:'CONVOY',
   path:[],entry:{x:E.start.x,y:E.start.y},drop:{x:E.exit.x,y:E.exit.y},unloadAt:Infinity,departed:false,
   squad:'CONVOY '+(i+1),escortTruck:true,order:i,
   /* Two men in every cab: when the driver is hit, the other one takes the wheel. */
   codriver:1};
  this.ensureTruck?.(t);
  this.transports.push(t);E.trucks.push(t.id);(E.truckRefs??=[]).push(t);
 }
 /* The escort forms up ahead of the lorries on the road. */
 const blue=(this.squads||[]).filter((q     )=>q.team===0).sort((a     ,b     )=>a.index-b.index);
 E.cp=blue.length?blue[0].key:null;
 blue.forEach((q     ,i     )=>{
  const men=this.units.filter((v     )=>v.squad===q.key&&v.alive);
  const at=along(E.route,Math.max(0,C.behind+C.trucks*C.gap+8+i*9));
  men.forEach((v     ,j     )=>{const s=this.standable({x:at.x+(j%3-1)*2.5,y:at.y+(Math.floor(j/3)%2?3:-3)});v.x=s.x;v.y=s.y;});
 });
};

/* ---- who is who ------------------------------------------------------------------------------------- */

P.escortPrincipal=function(){const E=this.escort;return E&&E.vip!=null?this.unitById(E.vip):null;};
/* Every lorry the convoy set out with, including the ones already through and off the field. */
P.escortTrucks=function(){const E=this.escort;return E?(E.truckRefs||E.trucks.map((id     )=>(this.transports||[]).find((t     )=>t.id===id)).filter(Boolean)):[];};
/* What the escort is escorting, where it is along the route: the principal, or the leading lorry still
   on the road. */
P.escortHead=function(){
 const E=this.escort;if(!E)return null;
 if(E.kind==='vip'){const u=this.escortPrincipal();return u&&!u.dead?u:null;}
 const live=this.escortTrucks().filter((t     )=>t.hp>0&&!t.departed&&!t.through);
 if(!live.length)return null;
 return live.sort((a     ,b     )=>progress(E.route,b).metres-progress(E.route,a).metres)[0];
};
/* The VIP's detail is not a section the company tasks: he goes with his close protection. */
P.companySections=function(team     ){
 const out=baseSections.call(this,team);
 return this.escort?out.filter((q     )=>!q.squad.vipDetail):out;
};

/* ---- the company commander's escort plan ---------------------------------------------------------------- */

function escortPlan(           team     ,free     ,picture     ,tasks     ,why     ,stance     )     {
 const E=this.escort,task=S._newTask;
 const head=this.escortHead();
 if(!head){for(const q of free)tasks[q.key]=task('DEFEND',q.at,{reason:'Holding'});return;}
 /* How far along it is: never less than it has already got — a principal knocked back a few metres by a
    fight is not sent back down the road. */
 const route=E.route,here=E.best=Math.max(E.best||0,progress(route,head).metres);
 /* The nearest thing reported near what we are escorting, in the last half minute. */
 let contact=null,cd=ESCORT.contact;
 for(const r of picture)if(this.time-r.time<30){const d=dist(r,head);if(d<cd){cd=d;contact=r;}}
 if(contact){E.contactAt=this.time;E.contact={x:contact.x,y:contact.y,time:this.time};}
 const quiet=this.time-E.contactAt>ESCORT.quiet;
 /* Everything the company has goes onto an ambush that has the principal or the lorries under fire: the
    supporting fire it can call, on the ground the fire is coming from (Landfall 3.2 — the escort used to
    fight its ambushes with rifles alone while its mortars sat silent). */
 const est=contact&&this.estimateNear?this.estimateNear(picture,contact,30):null;
 if(contact&&cd<180&&est&&est.men>=2&&this.requestFire)this.requestFire(team,{x:contact.x,y:contact.y,name:'the ambush'},est);
 const at=(m     )=>this.standable(along(route,clamp(m,0,E.length)));
 /* The next point for a section already moving along the route: one it will take as a new order. The
    company keeps a section on its order when the new point is only a few metres from the old one, and
    where the route bends back on itself the next leg can land that close — so it is pushed on along
    the route until it is a new place to go. */
 const co=this.companyNode(team);
 const onward=(key     ,m     )=>{let p=at(m);const now=co.issued&&co.issued[key];
  if(now&&now.type==='MOVE'&&progress(route,now.at).metres<m-3)for(let k=0;k<12&&dist(p,now.at)<ESCORT.fresh&&m<E.length;k++){m+=5;p=at(m);}
  return p;};
 const lateral=(p     ,side     ,d     )=>{const q=along(route,clamp(here+ESCORT.ahead*.6,0,E.length)),b=along(route,clamp(here+ESCORT.ahead*.6+8,0,E.length));
  const dx=b.x-q.x,dy=b.y-q.y,l=Math.hypot(dx,dy)||1;return this.standable({x:p.x-dy/l*side*d,y:p.y+dx/l*side*d});};
 /* A close protection the company has written off as broken does not take him back to the start line
    with it: he goes to the strongest section still in it, which becomes his close protection. */
 if(E.kind==='vip'&&!free.some((q     )=>q.key===E.cp)&&free.length){
  const next=free.slice().sort((a     ,b     )=>b.men-a.men||dist(a.at,head)-dist(b.at,head))[0];
  if(next&&next.men>=2){this.log('ESCORT',(this.squadCallsign?this.squadCallsign(next.key):next.key)+' takes over as '+E.title+'’s close protection.');E.cp=next.key;}
 }
 const cp=free.find((q     )=>q.key===E.cp)||null;
 const rest=free.filter((q     )=>q!==cp).sort((a     ,b     )=>progress(route,b.at).metres-progress(route,a.at).metres);
 const vip=E.kind==='vip';
 /* Down round him while the enemy is close — but not for long. An escort that stays in a killing ground
    loses its principal in it: after a short spell down, if the enemy is not on the route ahead and not on
    top of them, the close protection takes him on out of it at a run while the others keep the enemy's
    heads down. Lying there until the last ambusher had been dug out, one escort spent ten minutes thirty
    metres from its start line. */
 const ahead=contact?progress(route,contact):null;
 const onRoute=!!(ahead&&ahead.metres>here+8&&ahead.off<45);
 /* The way ahead covered by the enemy and the other way round not: the escort goes round, once. The
    enemy covers both routes, so this is a bet on what has been seen, not a way out of every ambush. */
 if(vip&&onRoute&&ahead.metres-here<130&&!E.switched&&E.alt&&E.alt.length>2){
  const mid=E.alt[Math.floor(E.alt.length/2)];
  const clear=!picture.some((r     )=>this.time-r.time<60&&(dist(r,mid)<70||progress(E.alt,r).off<35&&progress(E.alt,r).metres>progress(E.alt,head).metres));
  if(clear&&dist(head,mid)>30){
   const a=this.escortPath(head,mid,false),b=this.escortPath(mid,E.exit,false);
   if(a.length>1&&b.length>1){
    E.route=a.concat(b.slice(1));E.length=segLen(E.route);E.best=0;E.switched=true;
    this.log('ESCORT','The route ahead is covered: '+E.title+' goes round by the back road.');
    return escortPlan.call(this,team,free,picture,tasks,why,stance);
   }
  }
 }
 if(!(vip&&contact&&cd<70))E.downAt=null;else E.downAt??=this.time;
 /* Under his own smoke he goes sooner: that is what it was thrown for. */
 const smoked=E.smokedAt!=null&&this.time-E.smokedAt<30;
 const dash=vip&&E.downAt!=null&&this.time-E.downAt>(smoked?ESCORT.down*.45:ESCORT.down)&&!onRoute&&cd>ESCORT.onTop;
 /* An ambush that has held the route ahead for a minute is gone round, wide of it on the side away from
    it, rather than waited on. */
 if(vip&&onRoute&&contact)E.blockedSince??=this.time;else if(!onRoute)E.blockedSince=null;
 let detour=null;
 if(vip&&onRoute&&contact&&this.time-(E.blockedSince??this.time)>60){
  const p=along(route,clamp(ahead.metres,0,E.length)),q2=along(route,clamp(ahead.metres+10,0,E.length));
  const dx=q2.x-p.x,dy=q2.y-p.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
  const side=((contact.x-p.x)*nx+(contact.y-p.y)*ny)>0?-1:1;
  detour=this.standable({x:p.x+nx*side*55+dx/l*25,y:p.y+ny*side*55+dy/l*25});
 }
 if(cp){
  const him=vip?this.escortPrincipal():null;
  const cpMen=this.units.filter((u     )=>u.squad===cp.key&&u.alive&&!u.incapacitated);
  const cpAt=cpMen.length?{x:cpMen.reduce((a     ,u     )=>a+u.x,0)/cpMen.length,y:cpMen.reduce((a     ,u     )=>a+u.y,0)/cpMen.length}:null;
  const title=String(E.title||'the principal').replace(/^the /,'');
  /* He is hit: everything the close protection is doing stops. Round him, facing out, smoke if it has
     any, the medic on him and then out with him on the drag — to the extraction point, not back to the
     start: a wounded principal brought out is brought out. (Landfall 3.2: one close protection went on
     round an ambush and left its ambassador bleeding in the road for most of a minute.) */
  if(him&&him.incapacitated&&!him.dead){
   if(contact&&(E.smokedAt==null||this.time-E.smokedAt>30)&&this.sectionSmoke&&this.sectionSmoke(cp.key,cpMen,him,contact,E.exit,'screening the principal, hit'))E.smokedAt=this.time;
   tasks[cp.key]=task('DEFEND',{x:him.x,y:him.y},{face:contact?{x:contact.x,y:contact.y}:null,allRound:true,radius:5,objectiveId:'cp-casualty',
    reason:'Close protection: the '+title+' is hit — round him, treat him, get him out',pressOn:true,keepTogether:true});
  }
  /* He has fallen behind — down in cover while they moved on, or left at a corner: they close back on him
     before they go on. A close protection is not ahead of its principal. */
  else if(him&&cpMen.length&&Math.min(...cpMen.map((u     )=>dist(u,him)))>12)tasks[cp.key]=task('DEFEND',{x:him.x,y:him.y},{face:contact?{x:contact.x,y:contact.y}:null,allRound:true,radius:4,objectiveId:'cp-close',
   reason:'Close protection: closing up on the '+title,pressOn:true,keepTogether:true});
  else if(detour&&dist(head,detour)>12)tasks[cp.key]=task('MOVE',detour,{reason:'Close protection: taking the '+E.title.replace(/^the /,'')+' round the ambush, wide of it',pace:'run',pressOn:true,escort:true,keepTogether:true,bound:'never',objectiveId:'detour'});
  else if(dash)tasks[cp.key]=task('MOVE',onward(cp.key,here+ESCORT.dash),{reason:'Close protection: getting the '+E.title.replace(/^the /,'')+' out of the killing ground',pace:'run',pressOn:true,escort:true,keepTogether:true,bound:'never'});
  else if(vip&&contact&&cd<70){
   /* Smoke between him and the fire, and into the nearest cover it does not see — not down round him
      wherever he happened to be standing when it started. */
   const men=this.units.filter((u     )=>u.squad===cp.key&&u.alive&&!u.incapacitated);
   if((E.smokedAt==null||this.time-E.smokedAt>40)&&this.sectionSmoke&&this.sectionSmoke(cp.key,men,head,contact,onward(cp.key,here+ESCORT.dash),'screening the principal'))E.smokedAt=this.time;
   const him=this.escortPrincipal?this.escortPrincipal():null;
   const safe=him&&this.findCover?this.findCover(him,contact,head,{radius:14,posture:'prone'}):null;
   tasks[cp.key]=task('DEFEND',safe?{x:safe.x,y:safe.y}:{x:head.x,y:head.y},{face:{x:contact.x,y:contact.y},allRound:true,radius:6,objectiveId:'cp-cover',
    reason:'Close protection: '+(safe?'into cover with the '+E.title.replace(/^the /,'')+', out of the fire':'down round the '+E.title.replace(/^the /,'')+' until it is dealt with'),pressOn:true,keepTogether:true});
  }
  /* Far enough ahead that each new leg is a new order: the company keeps a section on an order it is
     already carrying out when the new point is only a few metres from the old one. */
  /* It walks him on, not bounds: firing a hundred metres off, where the others are dealing with it, is
     not a reason to go cover to cover with him, and bounding at the pace of the slowest rush got one
     escort to within fifty metres of the way out when the time ran out. Close contact is handled above. */
  else tasks[cp.key]=task('MOVE',onward(cp.key,here+(vip?(quiet?ESCORT.stride:ESCORT.step):ESCORT.ahead*.5)),{reason:vip?'Close protection: moving with the principal':'Escort: leading the convoy',pace:'walk',pressOn:true,escort:true,keepTogether:vip,bound:vip&&!contact?'never':undefined});
 }
 /* The two sections nearest it deal with it — one fire, one closing — and the rest stay where they are
    guarding him: an escort that sends every section at the first ambush has nobody left round its
    principal for the second. Contact he has already passed is kept down, not attacked: he goes on. */
 const behind=!!(ahead&&ahead.metres<here-10);
 const engage=contact&&!quiet?rest.filter((q     )=>dist(q.at,contact)<160).sort((a     ,b     )=>dist(a.at,contact)-dist(b.at,contact)).slice(0,behind?1:2):[];
 const guards=rest.filter((q     )=>!engage.includes(q));
 for(const q of engage){
  const role=behind||engage.indexOf(q)===0?'SUPPORT':'ATTACK';
  tasks[q.key]=task(role,{x:contact.x,y:contact.y},{reason:behind?'Escort: fire on the contact behind while he goes on':role==='ATTACK'?'Escort: clearing the contact off the route':'Escort: fire on the contact while the others close',pressOn:true});
 }
 guards.forEach((q     ,i     )=>{
  if(i===0)tasks[q.key]=task('MOVE',onward(q.key,here+ESCORT.ahead),{reason:'Advance guard: clearing the route ahead',pace:'walk',pressOn:true,escort:true});
  else if(i===1)tasks[q.key]=task('MOVE',lateral(at(here+ESCORT.ahead*.6),i%2?1:-1,ESCORT.flank),{reason:'Flank guard: watching the ground beside the route',pace:'walk',pressOn:true,escort:true});
  else tasks[q.key]=task('MOVE',at(here-ESCORT.rear),{reason:'Rear guard',pace:'walk',pressOn:true,escort:true});
 });
 why.push(contact?'Escort: contact '+Math.round(cd)+' m from '+(vip?E.title:'the convoy')+', dealing with it':'Escort: moving on, '+Math.round(E.length-here)+' m to go');
}
/* The enemy: in ambush on the routes until he knows where the escort is, then after it — and, once he
   has lost too much, away: off to the side of the route, not back along it, where the escort is going. */
function hunt(           team     ){
 const E=this.escort,picture=this.picture?this.picture(team):[];
 if(E.redBroken)return{type:'CUSTOM',plan(           team     ,free     ,picture     ,tasks     ,why     ){
  const task=S._newTask,H=this.map.h;
  for(const q of free){
   const foot=along(E.route,progress(E.route,q.at).metres);
   /* To the edge of the district on his own side of the route. */
   const y=q.at.y<foot.y?8:H-8;
   tasks[q.key]=task('WITHDRAW',this.standable({x:q.at.x,y}),{reason:'Broken: getting away from the road'});
  }
  why.push('The ambush has failed: breaking contact, away from the route');
 }};
 let seen=null;
 for(const r of picture){
  if(this.time-r.time>40)continue;
  const e=r.id!=null?this.entity(r.id):null;
  if(E.kind==='vip'&&e&&e.vip)seen=r;
  if(E.kind==='convoy'&&e&&e.escortTruck&&!seen)seen=r;
 }
 if(seen){
  /* The sections within reach of him go for him; the rest stay on their ambushes, which are still on his
     way out. */
  const target={x:seen.x,y:seen.y},name=E.kind==='vip'?'the man they are escorting':'the lorries';
  return{type:'CUSTOM',plan(team     ,free     ,picture     ,tasks     ,why     ){
   const task=S._newTask;
   free.forEach((q     ,i     )=>{
    const a=E.ambush.find((x     )=>x.key===q.key);
    if(dist(q.at,target)<170)tasks[q.key]=task(i%2?'SUPPORT':'ATTACK',target,{reason:(i%2?'Fire on ':'Going for ')+name,pressOn:true});
    else if(a)tasks[q.key]=task('DEFEND',{x:a.x,y:a.y},{face:a.face,radius:8,reason:'Staying on the ambush: he may still come this way'});
    else tasks[q.key]=task('DEFEND',q.at,{reason:'Holding'});
   });
   why.push('Their '+(E.kind==='vip'?'principal':'convoy')+' has been seen: the nearest sections go for it');
  }};
 }
 return{type:'DEFEND',reason:'In ambush on the routes',reserve:false,
  positions:E.ambush.map((a     ,i     )=>({id:'ambush-'+i,x:a.x,y:a.y,face:a.face,radius:8,weight:1,name:'the ambush on the '+(a.route==='alt'?'back road':'main road')}))};
}
(S.missionHooks??=[]).push(function(           team     ){
 const E=this.escort;
 if(!E||this.aftermath||this.decided||this.result)return null;
 if(team===0)return{type:'CUSTOM',plan:escortPlan};
 return hunt.call(this,team);
});

/* Armour with the principal: alongside him on the side the fire is coming from, its bulk between him and
   it and its guns on it; ahead of him along the route when it is quiet. It re-sites as he moves. */
const baseVehicleTask=P.vehicleTask;
if(baseVehicleTask)P.vehicleTask=function(v     ){
 const E=this.escort;
 if(!E||E.kind!=='vip'||v.team!==0||this.result||this.aftermath||(v.vehicleClass||'carrier')==='utility')return baseVehicleTask.call(this,v);
 const head=this.escortHead?this.escortHead():null;
 if(!head)return baseVehicleTask.call(this,v);
 const here=E.best||0,threat=E.contact&&this.time-E.contact.time<30?E.contact:null;
 let anchor,look;
 if(threat){const dx=threat.x-head.x,dy=threat.y-head.y,l=Math.hypot(dx,dy)||1;anchor={x:head.x+dx/l*7,y:head.y+dy/l*7};look={x:threat.x,y:threat.y};}
 else{const p=along(E.route,clamp(here+14,0,E.length)),q=along(E.route,clamp(here+60,0,E.length));anchor={x:p.x,y:p.y};look={x:q.x,y:q.y};}
 return{type:'COVER',anchor:this.standable(anchor,1.4),look,name:E.title,
  key:'vip:'+Math.round(here/12)+(threat?':'+Math.round(threat.x/10)+','+Math.round(threat.y/10):'')};
};

/* The principal hit is the close protection's casualty before anybody's — and anybody near him will do if
   they cannot get to him — and he is carried to the extraction point, not back to where he started. */
const baseFindCas=P.findCasualty,baseDragTo=P.dragDestination;
if(baseFindCas)P.findCasualty=function(u     ){
 const E=this.escort;
 if(E&&E.kind==='vip'&&u&&u.team===0&&!u.vip){
  const him=this.escortPrincipal();
  if(him&&him.incapacitated&&!him.dead&&him.draggedBy==null&&(u.squad===E.cp||dist(u,him)<25)){
   const busy=this.units.some((w     )=>w!==u&&w.team===0&&w.alive&&(w.treating===him.id||w.dragging===him.id));
   if(!busy||u.squad===E.cp&&u.weapon==='MEDIC')return him;
  }
 }
 return baseFindCas.call(this,u);
};
if(baseDragTo)P.dragDestination=function(u     ,patient     ){
 const E=this.escort;
 if(E&&E.kind==='vip'&&patient&&patient.vip&&E.exit){
  const ahead=along(E.route,clamp((E.best||0)+30,0,E.length));
  const to=dist(patient,E.exit)<60?E.exit:ahead;
  return{x:to.x,y:to.y,override:true,ccp:false};
 }
 return baseDragTo.call(this,u,patient);
};

/* ---- the principal ------------------------------------------------------------------------------------ */

/* He goes where his close protection goes: a step behind its leader on the move, in the middle of it and
   down when it is down, into cover beside it when there is fire. He carries a pistol and uses it only on
   somebody very close. If his detail is gone he goes to whichever of ours is nearest. */
P.principalThink=function(u     ){
 const E=this.escort;
 const members=(key     )=>this.units.filter((v     )=>v.squad===key&&v.alive&&!v.incapacitated&&v!==u);
 let detail=members(E.cp);
 if(!detail.length){
  const near=this.units.filter((v     )=>v.team===u.team&&v.alive&&!v.incapacitated&&v!==u&&!v.vip&&!v.mounted).sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
  if(near){E.cp=near.squad;detail=members(near.squad);this.log('ESCORT',E.title.charAt(0).toUpperCase()+E.title.slice(1)+' has lost his close protection: '+near.squad+' has him now.');}
 }
 const lead=detail.find((v     )=>v.id===(this.commandNet?.squads?.[E.cp]?.leader))||detail[0];
 const threat=(u.seen||[]).map((id     )=>this.entity(id)).filter((e     )=>e&&e.alive).sort((a     ,b     )=>dist(a,u)-dist(b,u))[0]||
  (u.memory&&this.time-u.memory.time<8?u.memory:null);
 /* Down when he is under fire, when the enemy is close, or when his detail has gone to ground with the
    enemy in sight; otherwise he goes with them, bent low, whatever is being reported further off. */
 const detailDown=!!lead&&!(lead.path&&lead.path.length)&&(lead.posture==='prone'||(lead.seen||[]).length>0);
 const under=u.suppression>.2||threat&&dist(threat,u)<40||threat&&dist(threat,u)<120&&detailDown;
 u.roe=threat&&dist(threat,u)<14?'free':'hold';
 /* Nearly out: straight for the point, if it is quiet. */
 if(!under&&dist(u,E.exit)<24){if(!u.path.length||dist(u.goal||u,E.exit)>2){u.path=this.pathTo(u,E.exit);u.goal={...E.exit};}u.posture='crouch';u.intent='Making for the extraction point';return;}
 if(under){
  const from=threat||lead||u;
  if(this.time>=(u.coverAt||0)){
   u.coverAt=this.time+2.5;
   const c=this.findCover(u,from,lead||u,{radius:ESCORT.principal.cover,posture:'prone'});
   if(c&&dist(c,u)>.8){u.path=this.pathTo(u,c);u.goal={x:c.x,y:c.y};}
   else if(!u.path.length)u.path=[];
  }
  u.posture=u.path.length?'crouch':'prone';
  u.intent='Down with his close protection';
  return;
 }
 if(!lead){u.path=[];u.posture='crouch';u.intent='Waiting for somebody to take him on';return;}
 /* A step behind the leader, on the side away from the last trouble. */
 const a=lead.angle||0,want=this.standable({x:lead.x-CinderDMath.cos(a)*ESCORT.principal.follow,y:lead.y-CinderDMath.sin(a)*ESCORT.principal.follow});
 if(dist(u,want)>2.2&&this.time>=(u.followAt||0)){u.followAt=this.time+1.2;u.path=this.pathTo(u,want);u.goal=want;}
 else if(dist(u,want)<=1.2)u.path=[];
 /* Bent low whenever there is shooting anywhere near the escort, not only when he can see who is doing it:
    walking upright a hundred and thirty metres from an ambush, one principal was shot by a marksman he
    never saw. */
 const contact=this.time-(E.contactAt??-99)<20||detail.some((v     )=>(v.seen||[]).length||v.suppression>.2);
 u.posture=lead.posture==='prone'?'prone':threat||contact?'crouch':'stand';
 u.slotPace=lead.pace||'walk';
 u.intent='Moving with his close protection';
};
P.aiThink=function(u     ){
 if(u&&u.vip&&u.alive&&!u.incapacitated&&this.escort){this.principalThink(u);return;}
 return baseThink.call(this,u);
};

/* ---- the lorries ------------------------------------------------------------------------------------ */

/* Driven here, not by the delivery code: along the route, never past the leading section, closed up on
   the lorry ahead but not onto it, stopping short of trouble ahead — and driving on out of it if they
   are already in it. */
P.updateConvoys=function(dt     ){
 const mine=(this.transports||[]).filter((t     )=>t.escortTruck);
 if(!mine.length)return baseConvoys.call(this,dt);
 this.transports=this.transports.filter((t     )=>!t.escortTruck);
 try{baseConvoys.call(this,dt);}finally{this.transports=this.transports.concat(mine.filter((t     )=>!t.departed));}
 this.driveConvoy(mine,dt);
};
P.driveConvoy=function(trucks     ,dt     ){
 const E=this.escort;if(!E)return;
 const C=ESCORT.convoy,route=E.route;
 /* How far forward the escort's leading section is: the lorries come behind it. */
 let lead=0;
 for(const q of (this.squads||[]).filter((q     )=>q.team===0&&!q.vipDetail)){
  const men=this.units.filter((u     )=>u.squad===q.key&&u.alive&&!u.incapacitated&&!u.mounted);
  if(!men.length)continue;
  const c={x:men.reduce((s     ,u     )=>s+u.x,0)/men.length,y:men.reduce((s     ,u     )=>s+u.y,0)/men.length};
  const p=progress(route,c);if(p.off<40)lead=Math.max(lead,p.metres);
 }
 for(const v of this.vehicles||[])if(v.team===0&&v.hp>0&&!v.editorRemoved){const p=progress(route,v);if(p.off<30)lead=Math.max(lead,p.metres);}
 const picture=this.picture?this.picture(0):[];
 const order=trucks.filter((t     )=>t.hp>0&&!t.departed&&!t.through).sort((a     ,b     )=>progress(route,b).metres-progress(route,a).metres);
 let ahead=null;
 for(const t of order){
  const p=progress(route,t);
  if(t.driver&&!t.driver.able&&(t.codriver||0)>0&&this.time-(t.driver.hit||0)>5){
   t.driver.able=true;t.driver.hit=0;t.codriver--;
   this.log('CONVOY','The co-driver of '+t.squad.toLowerCase()+' has taken the wheel.');
  }
  const speed=this.truckSpeed?this.truckSpeed(t):4.2;
  /* Never past the leading section — until it is at the way out and holding it: then they drive through
     it and off. They used to stop fourteen metres behind the escort standing on the exit, and wait there. */
  let limit=lead>=E.length-C.open?Infinity:lead-C.behind;
  if(ahead)limit=Math.min(limit,progress(route,ahead).metres-C.gap);
  /* Fire: hit lately, it drives on out of it; the next ones stop short of where the trouble is. */
  const hit=this.time-(t.lastHitAt??-99)<C.hit;
  const trouble=picture.filter((r     )=>this.time-r.time<25).map((r     )=>progress(route,r)).filter((q     )=>q.off<C.halt&&q.metres>p.metres-10).sort((a     ,b     )=>a.metres-b.metres)[0];
  if(trouble&&!hit)limit=Math.min(limit,trouble.metres-C.halt*.6);
  if(t.x>0&&t.through!==true&&dist(t,E.exit)<C.exit){
   t.through=true;t.departed=true;E.through++;
   this.log('CONVOY',t.squad.toLowerCase().replace(/^\w/,(c     )=>c.toUpperCase())+' is through ('+E.through+' of '+E.trucks.length+').');
   ahead=t;continue;
  }
  /* ((the chassis 7.26, wave 3) its driver hit, on its wheels: nobody at the wheel until the co-driver has it, and it
     does as it was left, crew.js nobodyDriving: the battle's record of a vehicle nobody drives) */
  if(this.nobodyDriving&&this.nobodyDriving(t,dt)){t.state='HALTED';ahead=t;continue;}
  const go=(hit||p.metres<limit)&&speed>0;
  t.state=go?'CONVOY':'HALTED';
  /* (the chassis 7.26) on its wheels a lorry is driven by its driver (reinforcements.js chassisDrive): halted, he stands
     on the brakes; going, he is given the route from where he is to where he must stop (the leading section, the lorry
     ahead, the trouble) and keeps to it, braking to stop there in time; nothing here moves it */
  const body=this.chassisBody?this.chassisBody(t):null;
  if(!go){if(body)this.chassisDrive(t,[],{},dt);ahead=t;continue;}
  if(body){
   if(t.detour&&t.detour.length){if(dist(t,t.detour[0])<1.4)t.detour.shift();}
   let pts=t.detour&&t.detour.length?t.detour:null;
   if(!pts){
    const end=Math.min(E.length,hit?Infinity:limit,p.metres+90);pts=[];
    /* (from six metres on, as the old step aimed: a lorry a little off the track rejoins it ahead, not beside itself) */
    for(let m=p.metres+6;m<end;m+=2)pts.push(along(route,m));
    pts.push(along(route,Math.max(p.metres+.5,end)));
   }
   /* (somebody on his feet ahead: followed at a pace he can stop short of, and stopped for within a metre and a half) */
   const clear=this.inFrontOf?this.inFrontOf(t):Infinity,inWay=clear<1.5;
   const r=this.chassisDrive(t,pts,{top:Math.min(speed*(hit?1.15:1),S.manPace?S.manPace(clear):Infinity),stop:inWay,urgent:inWay},dt);
   if(r.state==='stuck'&&!(t.detour&&t.detour.length)){
    const way=this.pathTo({x:t.x,y:t.y,navRadius:1.35,team:t.team,memory:null},this.standable(along(route,Math.min(E.length,p.metres+18)),1.4),true);
    t.detour=way.length?way.map((q     )=>({x:q.x,y:q.y})):null;
   }
   ahead=t;continue;
  }
  /* The next point along the route from where it is, and on towards the exit — or round whatever has come
     down across it since the route was chosen: a tree felled by a shell, a wreck. */
  let next=along(route,Math.min(E.length,p.metres+6));
  if(t.detour&&t.detour.length){
   if(dist(t,t.detour[0])<1.4)t.detour.shift();
   if(t.detour.length)next=t.detour[0];
  }
  const d=dist(t,next);
  if(d>.2){
   const travel=Math.min(d,dt*speed*(hit?1.15:1));
   const nx=t.x+(next.x-t.x)/d*travel,ny=t.y+(next.y-t.y)/d*travel;
   t.angle=CinderDMath.atan2(next.y-t.y,next.x-t.x);
   const inWay=this.units.some((u     )=>u.alive&&!u.mounted&&Math.hypot(u.x-nx,u.y-ny)<t.w/2&&Math.hypot(u.x-t.x,u.y-t.y)>=Math.hypot(u.x-nx,u.y-ny));
   if(!inWay&&!this.blocked(nx,ny,1.1,true)){t.x=nx;t.y=ny;t.stuck=0;}
   else if(!inWay&&(t.stuck=(t.stuck||0)+dt)>1.5&&!(t.detour&&t.detour.length)){
    t.stuck=0;
    const way=this.pathTo({x:t.x,y:t.y,navRadius:1.35,team:t.team,memory:null},this.standable(along(route,Math.min(E.length,p.metres+18)),1.4),true);
    t.detour=way.length?way.map((q     )=>({x:q.x,y:q.y})):null;
   }
  }
  ahead=t;
 }
};
/* A lorry hit knows it (trucks.js resolves the damage). */
const baseTruckImpact=P.truckImpact;
if(baseTruckImpact)P.truckImpact=function(t     ,p     ,hit     ){if(t)t.lastHitAt=this.time;return baseTruckImpact.call(this,t,p,hit);};

/* ---- how it ends ---------------------------------------------------------------------------------------- */

P.resolveObjectives=function(dt     ){
 const E=this.escort;
 if(!E||this.aftermath)return baseResolve.call(this,dt);
 if(this.result)return;
 const blue=this.units.some((u     )=>u.alive&&u.team===0&&!u.vip&&!u.zombie);
 if(E.kind==='vip'){
  const u=this.escortPrincipal();
  if(!u||u.dead){this.result='DEFEAT';this.endReason=(E.title.charAt(0).toUpperCase()+E.title.slice(1))+' has been killed';return;}
  const out=dist(u,E.exit)<ESCORT.vip.exit;
  E.holdAt=out?(E.holdAt??this.time):null;
  this.capture=clamp(1-dist(u,E.exit)/Math.max(1,E.length),0,1);
  if(out&&this.time-E.holdAt>=ESCORT.vip.hold){this.result='VICTORY';this.endReason=(E.title.charAt(0).toUpperCase()+E.title.slice(1))+' is out'+(u.incapacitated?', wounded, on a stretcher':'');u.editorRemoved=true;return;}
  if(!blue&&u.draggedBy==null){this.result='DEFEAT';this.endReason='Nobody left to get him out';return;}
 }else{
  const trucks=this.escortTrucks();
  const alive=trucks.filter((t     )=>t.hp>0&&!t.through).length;
  E.lost=trucks.filter((t     )=>t.hp<=0).length;
  this.capture=clamp(E.through/ESCORT.convoy.need,0,1);
  if(E.through>=ESCORT.convoy.need&&(alive===0||E.through>=trucks.length)){this.result='VICTORY';this.endReason=E.through+' of '+trucks.length+' lorries got through';return;}
  if(E.through+alive<ESCORT.convoy.need){this.result='DEFEAT';this.endReason='The convoy has been stopped: '+E.lost+' lorr'+(E.lost===1?'y':'ies')+' lost';return;}
  if(!blue&&alive){this.result='DEFEAT';this.endReason='The escort has been destroyed';return;}
 }
 if(!this.units.some((u     )=>u.alive&&u.team===1&&!u.zombie)&&E.kind==='vip'){/* the way is clear: he still has to walk it */}
 if(this.time>=this.operationLimit){
  this.result=E.kind==='convoy'&&E.through>=ESCORT.convoy.need?'VICTORY':'DEFEAT';
  this.endReason=E.kind==='vip'?'Time: '+E.title+' did not get out':'Time: '+E.through+' lorr'+(E.through===1?'y':'ies')+' through';
 }
};
P.step=function(dt     ){if(this.result&&this.escort&&!this.aftermath)return;baseStep.call(this,dt);};
/* An escort is over when the principal is out or dead, or the lorries are through or stopped — not when
   one side has lost enough men to call it a day: the enemy breaking off does not walk the VIP out. */
const baseBreak=P.checkBreakOff,baseCulm=P.checkCulmination;
/* ...but men who have lost too much break contact: the ambushers pull out, and the escort still has to
   get where it is going. */
if(baseBreak)P.checkBreakOff=function(){
 if(!this.escort)return baseBreak.apply(this,arguments);
 if(this.escort.redBroken||this.time<30)return;
 /* (Head count 7.112) their rifles against their rifles' establishment, as their commander reckons them (ai-company.js
    commanderStrength): the establishment of every crew counted without its men, they broke off the sooner the more
    vehicles they had */
 let share;
 if(S.headCountModel&&S.headCountModel.on&&this.commanderStrength)share=this.commanderStrength(1).strength;
 else{
  const red=(this.squads||[]).filter((q     )=>q.team===1),start=red.reduce((n     ,q     )=>n+(q.initial||0),0)||1;
  const up=this.units.filter((u     )=>u.team===1&&u.alive&&!u.incapacitated&&!u.zombie).length;
  share=up/start;
 }
 if(share<.4){this.escort.redBroken=true;this.setStance?.(1,'withdraw');this.log('ESCORT','The enemy has had enough: the ambushers are breaking contact.');}
};
if(baseCulm)P.checkCulmination=function(){if(this.escort)return;return baseCulm.apply(this,arguments);};
/* For the interface. */
P.escortReport=function(){
 const E=this.escort;if(!E)return null;
 const head=this.escortHead();
 const done=head?progress(E.route,head).metres:0;
 if(E.kind==='vip'){const u=this.escortPrincipal();
  return{kind:'vip',title:E.title,name:u?(this.ensurePerson?.(u)?.name||'the VIP'):'',state:!u?'—':u.dead?'KILLED':u.incapacitated?'WOUNDED':u.suppression>.3?'UNDER FIRE':'MOVING',
   toGo:Math.max(0,Math.round(E.length-done)),cp:E.cp};}
 const trucks=this.escortTrucks();
 return{kind:'convoy',through:E.through,need:ESCORT.convoy.need,total:trucks.length,lost:trucks.filter((t     )=>t.hp<=0).length,
  halted:trucks.filter((t     )=>t.state==='HALTED'&&t.hp>0).length,toGo:Math.max(0,Math.round(E.length-done))};
};
})();
