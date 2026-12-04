/* GENERATED from src/mode-hq.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Command Post — find their headquarters, and keep yours.

   Each side has a headquarters team: the company commander, his operations officer, a signaller,
   an electronic-warfare operator with a direction-finding set, and a runner. At the start they pick
   somewhere to work — a building with walls round it, or, with nothing suitable, a pit dug in the
   open — and set up a command post in it, piece by piece:

     RADIO STATION   Puts the company's net on the air from one place. With it the command post
                     relays: a section behind three streets of brick that could not reach the
                     commander on its own set reaches the station. Fire missions go to the guns
                     through it, and without it there are none.
     ANTENNA MAST    The station's reach, up above the roofs. It is also a thing on the skyline.
     COMMAND TABLE   The map. The commander plans at the pace the battle needs only standing at
                     it; away from it, or with it gone, he plans a third as often.
     GENERATOR       Power for the station at full output and for the computers. It can be heard.
     BATTLE MANAGEMENT  The computers. They fuse the direction-finding: with them the headquarters
                     turns bearings into fixes.

   Nothing here is a hit-point bar with a flag on it. A command post matters because of what it
   does to the rest of the simulation, and it is found the way command posts are found:

     IT TRANSMITS.   Every message that goes out over the air is an emission, and the enemy's
                     direction finders — their EW operator's set, and their own command post's
                     computers — take a bearing on it, with an error that grows through walls.
                     One bearing is a line. Two from far enough apart are a fix, with an error
                     ellipse; more of them tighten it. A command post that talks a lot, from one
                     place, with its mast up, is found. One that keeps radio discipline, sends by
                     runner, takes the mast down and moves every so often is hard to find — and
                     commands worse while it does. That is the whole trade.
     IT IS SEEN.     A mast on a roof is visible from a long way; men going in and out of a
                     building are men someone can see. A generator is heard.

   To win, destroy their command: overrun their command post — be in it with nobody of theirs
   there to stop you — or kill or capture both their commander and his operations officer. Lose
   yours the same way. Shelling a located command post wrecks what is in it, but the men in it can
   pick up what is left and set up somewhere else, and the enemy has to find them again. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,resolve=P.resolveObjectives,sendMessage=P.sendCommandMessage,
      radioLink=P.radioLink,companyPlan=P.companyPlan,companySections=P.companySections,
      aiControls=P.aiControls,callForFire=P.callForFire,blast=P.blast,refresh=P.refreshCommandStructure;

const HQ     ={
 team:[['commander','Company commander','CPT'],['ops','Operations officer','LT'],['signaller','Signaller','CPL'],
       ['ew','EW operator','CPL'],['runner','Runner','PTE']],
 fittings:{
  radio:    {label:'Radio station',    labour:40,hp:60,at:[1.2,-.8]},
  table:    {label:'Command table',    labour:25,hp:40,at:[0,.6]},
  generator:{label:'Generator',        labour:20,hp:90,outside:true},
  computers:{label:'Battle management',labour:45,hp:50,at:[-1.3,-.8],needs:'generator'},
  mast:     {label:'Antenna mast',     labour:30,hp:50,at:[1.2,-.8],needs:'radio',mast:true}
 },
 order:['radio','table','generator','computers','mast'],
 core:['radio','table'],       // what makes it a working command post
 pack:20,                      // seconds to take a working command post down to move it
 reach:6,                      // metres from the site a man is "in" the command post
 dig:{w:5.2,d:4,depth:1.35,labour:35},
 /* Detection ranges of an emission, in the open. The mast is above the roofs, so no wall is in
    the way of it; everything else loses range through every wall, as the net does. */
 range:{mast:1200,station:520,low:300,manpack:340},
 sigma:{ew:3,cp:5,wall:2},     // bearing error, degrees: EW set, command post, per wall
 bearingLife:150,chatterLife:25,fixEvery:3,minBaseline:20,minCut:12,keep:18,
 sightMast:180,sightMen:4,identify:70,heardGenerator:90,
 overrun:{reach:6,guard:10,hold:15},
 plan:{slow:24},
 decide:5,
 jump:{after:120,maxJumps:3,away:60,threat:110},
 strikeWithin:35,
 runner:{speed:2.2,base:8},
 limit:2400
};
S.hqModel=HQ;
const isHQ=(sim     )=>sim.mode==='hq';
const present=(u     )=>!!(u&&u.alive&&!u.zombie&&!u.editorRemoved&&!u.pw);
const standing=(u     )=>present(u)&&!u.incapacitated;
const deg=Math.PI/180;
function gauss(sim     ){let a=0;while(a===0)a=sim.random();const b=sim.random();return Math.sqrt(-2*CinderDMath.ln(a))*CinderDMath.cos(2*Math.PI*b);}
const wrap=(a     )=>CinderDMath.atan2(CinderDMath.sin(a),CinderDMath.cos(a));

/* ---- setting up ----------------------------------------------------------------------------- */

function freshIntel(){return{bearings:[],chatter:[],fix:null,sighted:null,heard:null,zones:[],cleared:[]};}

P.setup=function(){
 setup.call(this);
 if(!isHQ(this))return;
 /* No flags to race for, and no armour: this is infantry looking for each other in a town. */
 this.sectors=[];this.sectorScore=[0,0];
 this.vehicles=[];this.tank=null;this.transports=[];
 this.operationLimit=HQ.limit;
 this.hq={cp:[null,null],emcon:['free','restricted'],mast:[true,false],intel:[freshIntel(),freshIntel()],
  emissions:[],shelled:[-99,-99],decidedAt:[0,0],winner:null};
 for(const team of [0,1])this.raiseHQTeam(team);
 this.resetCommandNet();
 this.sectionAI={};this.plans={};this.planAt=0;
 for(const team of [0,1]){this.establish(team,this.chooseSite(team));this.searchZones(team);}
 this.rebuildSpatial?.();
 this.log('COMMAND POST','Both headquarters are setting up. Find theirs; keep yours. Every transmission is a bearing for their direction finders.');
};

P.raiseHQTeam=function(team     ){
 const key=team?'RED HQ':'HQ';
 this.squads.push({key,team,type:'HQ',initial:HQ.team.length,index:90,aggression:.35,flankSign:1,hq:true});
 const home=this.bases[team],dir=Math.sign(this.map.w/2-home)||1;
 HQ.team.forEach(([role,title,rank]     ,i     )=>{
  let p={x:home+dir*(4+i*1.4),y:this.map.h/2+(i-2)*1.6};
  for(let k=0;k<12&&this.blocked(p.x,p.y,.35);k++)p={x:p.x+dir*1.5,y:p.y+(this.random()-.5)*4};
  const u=this.newInfantry(team,'RIFLE',key,p);
  u.hqRole=role;u.hqTitle=title;u.rank=rank;u.radio=role!=='runner';
  u.stanceOrder='auto';u.posture='crouch';
  if(role==='commander')u.isCommander=true;
  this.ensurePerson?.(u);
 });
};
P.hqMen=function(team     ){return this.units.filter((u     )=>u.team===team&&u.hqRole);};
P.hqMan=function(team     ,role     ){return this.units.find((u     )=>u.team===team&&u.hqRole===role);};

/* Where to set up. A building in our own half, not on the edge of the map and not near the middle,
   big enough to work in and solid enough to stop a round; failing that, a pit in the open. */
P.chooseSite=function(team     ,avoid     ){
 const home=this.bases[team],mid=this.map.w/2,dir=Math.sign(mid-home)||1;
 const want=Math.abs(mid-home)*.3;
 const scored=[];
 for(const b of this.buildings||[]){
  const depth=(b.x-home)*dir;
  if(depth<12||depth>Math.abs(mid-home)*.6)continue;
  if(avoid&&dist(b,avoid)<HQ.jump.away)continue;
  if(!this.objects.some((o     )=>o.building===b.id&&o.hp>0))continue;
  scored.push({b,s:Math.min(b.w*b.d,130)*.05+(b.material==='concrete'?2:1)-Math.abs(depth-want)*.04-
   Math.abs(b.y-this.map.h/2)*.01+this.random()*.8});
 }
 scored.sort((a,b)=>b.s-a.s);
 /* ...and one the headquarters can actually get into: a room with no door wide enough to carry a
    set through is not a command post. */
 const walker=[this.hqMan(team,'commander'),this.hqMan(team,'ops'),...this.hqMen(team)].find(standing);
 for(const {b} of scored.slice(0,6)){
  const p=this.standable?this.standable({x:b.x,y:b.y}):{x:b.x,y:b.y};
  if(walker&&dist(walker,p)>2&&!this.pathTo(walker,p).length)continue;
  return{x:p.x,y:p.y,building:b.id,field:false};
 }
 let p={x:home+dir*Math.min(45,Math.abs(mid-home)*.35),y:this.map.h/2+(this.random()-.5)*30};
 if(avoid)for(let k=0;k<8&&dist(p,avoid)<HQ.jump.away;k++)p.y=clamp(p.y+(this.random()<.5?-1:1)*30,8,this.map.h-8);
 p=this.standable?this.standable(p):p;
 return{x:p.x,y:p.y,building:null,field:true};
};
/* A site from a point the player clicked: the building it is in, or open ground. */
P.siteAt=function(point     ){
 const b=(this.buildings||[]).find((b     )=>Math.abs(point.x-b.x)<b.w/2&&Math.abs(point.y-b.y)<b.d/2&&this.objects.some((o     )=>o.building===b.id&&o.hp>0));
 const p=this.standable?this.standable(b?{x:b.x,y:b.y}:point):point;
 return{x:p.x,y:p.y,building:b?b.id:null,field:!b};
};

P.establish=function(team     ,site     ,lost     ){
 const prev=this.hq.cp[team];
 const cp     ={team,site,state:'ESTABLISHING',since:this.time,openedAt:null,jumps:prev?prev.jumps+(prev.state==='MOVING'?0:1):0,
  dug:site.field?0:1,digProgress:0,fittings:{},overrun:0,next:null,packUntil:0};
 for(const k of HQ.order){
  const gone=lost&&lost.has(k);
  cp.fittings[k]={progress:0,hp:gone?0:HQ.fittings[k].hp,built:false,destroyed:!!gone};
 }
 this.hq.cp[team]=cp;
 this.hqErrands(team,true);
 return cp;
};

/* Where each fitting is. The generator goes outside, on the side away from the enemy. */
P.fittingAt=function(cp     ,key     ){
 const F=HQ.fittings[key],s=cp.site;
 if(F.outside){
  const dir=Math.sign(this.map.w/2-this.bases[cp.team])||1;
  const b=s.building!=null?this.buildings[s.building]:null;
  return{x:b?b.x-dir*(b.w/2+1.6):s.x-dir*4,y:s.y+1.5};
 }
 return{x:s.x+F.at[0],y:s.y+F.at[1]};
};
P.cpRoof=function(cp     ){
 const g=this.heightAt?.(cp.site.x,cp.site.y)||0;
 if(cp.site.building==null)return g;
 const walls=this.objects.filter((o     )=>o.building===cp.site.building);
 return g+(walls.length?Math.max(...walls.map((o     )=>o.h)):3);
};

/* ---- what a command post does --------------------------------------------------------------- */

P.fittingWorks=function(team     ,key     ){
 const cp=this.hq?.cp[team];
 if(!cp||!['OPEN','ESTABLISHING'].includes(cp.state))return false;
 const f=cp.fittings[key];
 if(!f||!f.built||f.destroyed)return false;
 if(key==='computers'&&!this.fittingWorks(team,'generator'))return false;
 return true;
};
P.cpStaffed=function(team     ){
 const cp=this.hq?.cp[team];
 return !!cp&&this.hqMen(team).some((u     )=>standing(u)&&dist(u,cp.site)<HQ.reach);
};
P.stationOnline=function(team     ){
 const cp=this.hq?.cp[team];
 return !!cp&&cp.state==='OPEN'&&this.fittingWorks(team,'radio')&&this.cpStaffed(team);
};
/* How loud the station is: the mast up and on generator power is a lot of range and a lot of
   signature; restricted is low power; with no generator it is on batteries. */
P.stationPower=function(team     ){
 if(this.hq.emcon[team]==='restricted')return'low';
 if(this.hq.mast[team]&&this.fittingWorks(team,'mast'))return'mast';
 return this.fittingWorks(team,'generator')?'station':'low';
};
P.commanderAtCP=function(team     ){
 const cp=this.hq?.cp[team],cdr=this.companyCommander?.(team);
 return !!(cp&&cdr&&dist(cdr,cp.site)<HQ.reach);
};
P.tableWorking=function(team     ){
 const cp=this.hq?.cp[team];
 return !!cp&&cp.state==='OPEN'&&this.fittingWorks(team,'table')&&this.commanderAtCP(team);
};
P.dfSites=function(team     ){
 const out=[];
 const ew=this.hqMan(team,'ew');
 if(standing(ew)&&!ew.path.length&&!ew.mounted)out.push({x:ew.x,y:ew.y,kind:'ew',unit:ew});
 const cp=this.hq.cp[team];
 if(cp&&cp.state==='OPEN'&&this.fittingWorks(team,'computers')&&this.cpStaffed(team))out.push({x:cp.site.x,y:cp.site.y,kind:'cp'});
 return out;
};

/* The commander plans properly only at his table. */
P.companyPlan=function(team     ){
 if(isHQ(this)&&this.hq&&!this.tableWorking(team)){
  const co=this.companyNode(team);
  if(co){if(this.time<(co.slowAt||0))return;co.slowAt=this.time+HQ.plan.slow;}
 }
 return companyPlan.call(this,team);
};
/* The headquarters team is not a fighting section for the company plan to send somewhere. */
P.companySections=function(team     ){
 const list=companySections.call(this,team);
 if(!isHQ(this))return list;
 return list.filter((q     )=>!q.squad.hq);
};
/* ...and it runs itself: setting up, working, moving. The player can still take any of them. */
P.aiControls=function(u     ){
 if(isHQ(this)&&u&&u.hqRole&&u.alive&&!u.editorRemoved&&!u.manual&&this.time>=(u.manualUntil||0))return true;
 return aiControls.call(this,u);
};
/* The company commander is the headquarters' commander, and if he goes, his operations officer. */
P.refreshCommandStructure=function(){
 refresh.call(this);
 if(!isHQ(this)||!this.commandNet)return;
 for(const team of [0,1]){
  const co=this.commandNet.company[team];if(!co)continue;
  const want=[this.hqMan(team,'commander'),this.hqMan(team,'ops')].find(present);
  if(!want||co.commander===want.id)continue;
  const was=this.unitById(co.commander);
  co.commander=want.id;
  want.commandRole='Company commander';
  if(was&&was.hqRole){co.handoverUntil=this.time+10+this.random()*10;
   this.commandEvent(team,'SUCCESSION',(want.person?.name||'The operations officer')+' has the company');}
 }
};

/* A relay: a section that cannot reach the commander on its own set can reach the station. */
P.stationRange=function(team     ){
 const power=this.stationPower(team);
 return power==='mast'?HQ.range.mast:power==='station'?HQ.range.station:HQ.range.low;
};
P.radioLink=function(from     ,to     ){
 const link=radioLink.call(this,from,to);
 if(link||!isHQ(this)||!this.hq||!present(from)||!present(to)||from.team!==to.team)return link;
 const team=from.team;
 if(!this.stationOnline(team)||!from.radio||!to.radio)return link;
 const cp=this.hq.cp[team],r=this.stationRange(team);
 const mast=this.stationPower(team)==='mast';
 /* (The sky wave 7.41: with radio-net.ts on, the station is a set at the post and the traffic two links through it) */
 if(this.radioNetOn&&this.radioNetOn()){
  const via=this.radioNetStation(from,to,cp.site,this.stationPower(team),team);
  return via?{...via,via:'cp',delay:1.6+(dist(from,cp.site)+dist(cp.site,to))/400+via.again}:link;
 }
 const reach=(u     )=>{const walls=mast?0:this.wallsBetween(u,cp.site);return dist(u,cp.site)<Math.min(r,S.netModel.radio)*Math.pow(S.netModel.throughWall,walls);};
 if(reach(from)&&reach(to))return{kind:'relay',via:'cp',delay:1.6+(dist(from,cp.site)+dist(cp.site,to))/400};
 return link;
};

/* Every message that goes out over the air is an emission. Radio discipline decides which do. */
P.sendCommandMessage=function(from     ,to     ,type     ,payload     ){
 if(!isHQ(this)||!this.hq)return sendMessage.call(this,from,to,type,payload);
 const team=from.team,emcon=this.hq.emcon[team];
 const link=this.radioLink(from,to);
 const byRunner=()=>{
  const q=this.commandNet.messages;if(q.length>=400)return false;
  q.push({from:from.id,to:to.id,type,payload,link:'runner',sent:this.time,at:this.time+HQ.runner.base+dist(from,to)/HQ.runner.speed});
  return true;
 };
 if(link&&link.kind==='voice')return sendMessage.call(this,from,to,type,payload);
 /* Silent: nothing goes out over the air. Orders go by runner; of the reports, only contact does,
    and slowly. */
 if(emcon==='silent'){
  if(type==='ORDER')return byRunner();
  if(type==='REPORT'&&this.time>=(from.runnerAt||0)){from.runnerAt=this.time+20;return byRunner();}
  return false;
 }
 if(!link)return type==='ORDER'?byRunner():false;
 /* Restricted: the routine returns go out at a third of the rate. */
 if(emcon==='restricted'&&(type==='SITREP'||type==='PLTREP')){
  if(this.time<(from.restrictedAt||0))return false;
  from.restrictedAt=this.time+12;
 }
 const ok=sendMessage.call(this,from,to,type,payload);
 if(ok)this.emitFrom(from,link);
 return ok;
};
P.emitFrom=function(from     ,link     ){
 const team=from.team,cp=this.hq.cp[team];
 const atCP=cp&&dist(from,cp.site)<HQ.reach&&this.stationOnline(team);
 if(atCP)this.emit(team,cp.site,this.stationPower(team),true);
 else this.emit(team,from,'manpack',false,link&&link.net);
 if(link&&link.via==='cp'&&!atCP)this.emit(team,cp.site,this.stationPower(team),true);
};
/* Fire missions go to the guns through the command post, or not at all — and they are heard. */
P.callForFire=function(team     ,kind     ,point     ,observer     ,opt     ){
 if(!isHQ(this)||!this.hq)return callForFire.call(this,team,kind,point,observer,opt);
 if(!this.stationOnline(team))return'The guns are on the command post’s net, and the command post is off the air.';
 if(!observer){const sig=this.hqMan(team,'signaller');observer=this.bestObserver?.(team,point)||(standing(sig)?sig:null);}
 const err=callForFire.call(this,team,kind,point,observer,opt);
 if(err===null)this.emit(team,this.hq.cp[team].site,this.stationPower(team),true);
 return err;
};

/* ---- the hunt: emissions and direction-finding ---------------------------------------------- */

P.emit=function(team     ,at     ,power     ,station     ,net     ){
 const e={team,x:at.x,y:at.y,power,station,time:this.time};
 const list=this.hq.emissions;list.push(e);if(list.length>300)list.splice(0,list.length-300);
 const enemy=1-team,intel=this.hq.intel[enemy];
 /* Section chatter is only drawn, one bearing a second, and nobody hunts it. */
 if(!station&&this.time<(intel.chatterAt||0))return;
 const weather=S.netModel.weather[this.weather]||1;
 /* (The sky wave 7.41: with radio-net.ts on, a finder hears the emission as a radio hears it, the emitter's set to its
    receiver over the ground and through the walls, and its bearing is as good as what it hears; the range by power,
    the weather's share and 0.45 a wall are the rule only with it off.) */
 const model=this.radioNetOn&&this.radioNetOn()&&this.radioNetHeard;
 for(const site of this.dfSites(enemy)){
  let walls,extra=0;
  if(model){
   const h=this.radioNetHeard(at,power,net||null,site,this.stationPower(enemy)==='mast');
   if(!h||!h.heard||dist(site,at)<3)continue;
   walls=Math.min(S.netModel.maxWalls,h.walls);extra=h.sigma;
  }else{
   walls=power==='mast'?0:Math.min(S.netModel.maxWalls,this.wallsBetween(site,at));
   const range=HQ.range[power]*weather*Math.pow(S.netModel.throughWall,walls);
   const d=dist(site,at);
   if(d>range||d<3)continue;
  }
  const sigma=(HQ.sigma[site.kind]+walls*HQ.sigma.wall+extra)*deg;
  const a=CinderDMath.atan2(at.y-site.y,at.x-site.x)+gauss(this)*sigma;
  const b={rx:site.x,ry:site.y,a,sigma,time:this.time,power,site:site.kind};
  if(station){intel.bearings.push(b);if(intel.bearings.length>60)intel.bearings.shift();}
  else{intel.chatter.push(b);intel.chatterAt=this.time+1;if(intel.chatter.length>30)intel.chatter.shift();}
 }
};

/* Bearings into a fix, the way a direction-finding cell does it: the point that best agrees with
   every bearing at once, each weighted by how far off it could be at the range it was taken — a
   bearing from a good set close in counts for more than one from a worse set far away. The error
   reported is what that solution is actually good to, from its own covariance: a short baseline
   gives a long thin ellipse, and the circle drawn round the fix says so. */
P.computeFix=function(team     ){
 const intel=this.hq.intel[team];
 intel.bearings=intel.bearings.filter((b     )=>this.time-b.time<HQ.bearingLife);
 intel.chatter=intel.chatter.filter((b     )=>this.time-b.time<HQ.chatterLife);
 const list=intel.bearings.slice(-HQ.keep*2);
 /* It takes two places, far enough apart and crossing at a wide enough angle. */
 let crossed=false;
 for(let i=0;i<list.length&&!crossed;i++)for(let j=i+1;j<list.length;j++){
  const A=list[i],B=list[j];
  if(Math.hypot(A.rx-B.rx,A.ry-B.ry)>=HQ.minBaseline&&Math.abs(CinderDMath.sin(A.a-B.a))>=CinderDMath.sin(HQ.minCut*deg)){crossed=true;break;}
 }
 if(!crossed){if(intel.fix&&this.time-intel.fix.time>HQ.bearingLife)intel.fix=null;return intel.fix;}
 /* A first guess from the crossings, then least squares on the perpendicular misses. */
 let x=0,y=0,k=0;
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const A=list[i],B=list[j];
  if(Math.hypot(A.rx-B.rx,A.ry-B.ry)<HQ.minBaseline)continue;
  const dx1=CinderDMath.cos(A.a),dy1=CinderDMath.sin(A.a),dx2=CinderDMath.cos(B.a),dy2=CinderDMath.sin(B.a),den=dx1*dy2-dy1*dx2;
  if(Math.abs(den)<CinderDMath.sin(HQ.minCut*deg))continue;
  const t1=((B.rx-A.rx)*dy2-(B.ry-A.ry)*dx2)/den,t2=((B.rx-A.rx)*dy1-(B.ry-A.ry)*dx1)/den;
  if(t1<=0||t2<=0)continue;
  x+=A.rx+dx1*t1;y+=A.ry+dy1*t1;k++;
 }
 if(!k){return intel.fix;}
 x/=k;y/=k;
 let cov     =null;
 for(let it=0;it<4;it++){
  let a11=0,a12=0,a22=0,b1=0,b2=0;
  for(const b of list){
   const nx=-CinderDMath.sin(b.a),ny=CinderDMath.cos(b.a);
   const r=Math.max(15,Math.hypot(x-b.rx,y-b.ry));
   const w=1/((r*b.sigma)**2+1);
   const c=nx*b.rx+ny*b.ry;
   a11+=w*nx*nx;a12+=w*nx*ny;a22+=w*ny*ny;b1+=w*nx*c;b2+=w*ny*c;
  }
  const det=a11*a22-a12*a12;
  if(det<=1e-12)return intel.fix;
  x=(a22*b1-a12*b2)/det;y=(a11*b2-a12*b1)/det;
  cov={xx:a22/det,xy:-a12/det,yy:a11/det};
 }
 if(!(x>0&&y>0&&x<this.map.w&&y<this.map.h))return intel.fix;
 /* Two and a half standard deviations along the worst axis of the ellipse: the ranges the weights
    were taken at come from the fix itself, so the solution always thinks it is a little better than
    it is. */
 const tr=cov.xx+cov.yy,dt=cov.xx*cov.yy-cov.xy*cov.xy;
 const major=Math.sqrt(Math.max(0,tr/2+Math.sqrt(Math.max(0,tr*tr/4-dt))));
 const err=clamp(2.5*major,6,250);
 intel.fix={x,y,err,time:Math.max(...list.map((b     )=>b.time)),n:list.length};
 return intel.fix;
};

/* Seeing it: the mast on the skyline, the headquarters' own men going in and out, the generator. */
P.hqSightings=function(team     ){
 const enemy=1-team,cp=this.hq.cp[enemy],intel=this.hq.intel[team];
 if(!cp||!['ESTABLISHING','OPEN','PACKING'].includes(cp.state))return;
 const mine=this.units.filter((u     )=>u.team===team&&standing(u)&&!u.mounted);
 const mastUp=this.hq.mast[enemy]&&this.fittingWorks(enemy,'mast');
 const top={x:cp.site.x,y:cp.site.y,z:this.cpRoof(cp)+5};
 const theirs=new Set(this.hqMen(enemy).filter((u     )=>standing(u)&&dist(u,cp.site)<HQ.reach+HQ.sightMen).map((u     )=>u.id));
 const gen=this.fittingWorks(enemy,'generator')?this.fittingAt(cp,'generator'):null;
 for(const u of mine){
  let how=null;
  /* Men near a building are men near a building. Men working at sets and a map table, close enough
     to see what they are doing, are a command post. */
  if(theirs.size&&dist(u,cp.site)<HQ.identify&&(u.seen||[]).some((id     )=>theirs.has(id)))how='their headquarters men seen at it';
  else if(mastUp&&dist(u,top)<HQ.sightMast){
   const eye=this.eyeAt(u,{x:0,y:0,z:0});   // his eye (operations.js eyeAt)
   if(!this.ray(eye,top))how='their mast seen on the skyline';
  }
  if(how){
   if(!intel.sighted||this.time-intel.sighted.time>20||dist(intel.sighted,cp.site)>8)
    this.log(team===0?'COMMAND POST / FOUND':'COMMAND POST / COMPROMISED',team===0?'Their command post has been located: '+how+'.':'Our command post has been seen: '+how+'.');
   intel.sighted={x:cp.site.x,y:cp.site.y,time:this.time,how,by:u.id};
   return;
  }
  if(gen&&dist(u,gen)<HQ.heardGenerator&&(!intel.heard||this.time-intel.heard.time>5)){
   intel.heard={x:gen.x+(this.random()-.5)*24,y:gen.y+(this.random()-.5)*24,err:20,time:this.time};
  }
 }
};

/* The search: their half cut into areas, and when we last had somebody through each. */
P.searchZones=function(team     ){
 const intel=this.hq.intel[team],enemyHome=this.bases[1-team],mid=this.map.w/2;
 const x0=Math.min(mid,enemyHome),x1=Math.max(mid,enemyHome);
 intel.zones=[];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)
  intel.zones.push({x:x0+(x1-x0)*(i+.5)/3,y:this.map.h*(j+.5)/3,searched:-999});
};
P.hqZones=function(team     ){
 const intel=this.hq.intel[team];
 const mine=this.units.filter((u     )=>u.team===team&&standing(u));
 for(const z of intel.zones)if(mine.some((u     )=>dist(u,z)<20))z.searched=this.time;
 /* A fix we have been to and found nothing at is a fix that is wrong: the command post has moved,
    or the bearings lied. It is set aside until a new fix disagrees with it. */
 /* Set aside on what the men there saw, which is nothing: it used to be kept whenever their command
    post was in fact within twenty metres of it, which nobody standing at the fix could know. */
 const f=intel.fix;
 if(f&&!intel.sighted&&mine.some((u     )=>dist(u,f)<8)&&!intel.cleared.some((c     )=>dist(c,f)<4))
  intel.cleared.push({x:f.x,y:f.y,time:this.time});
 intel.cleared=intel.cleared.filter((c     )=>this.time-c.time<HQ.bearingLife*2);
};

/* What the side believes about the enemy's command post, as one target with an error. */
P.huntTarget=function(team     ){
 const intel=this.hq.intel[team];
 if(intel.sighted&&this.time-intel.sighted.time<240)return{x:intel.sighted.x,y:intel.sighted.y,err:6,how:intel.sighted.how,time:intel.sighted.time};
 if(intel.heard&&this.time-intel.heard.time<120)return{x:intel.heard.x,y:intel.heard.y,err:intel.heard.err,how:'their generator heard',time:intel.heard.time};
 const f=intel.fix;
 if(f&&this.time-f.time<HQ.bearingLife&&!intel.cleared.some((c     )=>dist(c,f)<40))
  return{x:f.x,y:f.y,err:f.err,how:'direction-finding fix, ±'+Math.round(f.err)+' m',time:f.time};
 return null;
};

/* ---- the command post over time ------------------------------------------------------------- */

P.stepCP=function(team     ,dt     ){
 const cp=this.hq.cp[team];if(!cp)return;
 const men=this.hqMen(team).filter(standing);
 if(cp.state==='ESTABLISHING'||cp.state==='OPEN'){
  const workers=men.filter((u     )=>dist(u,cp.site)<HQ.reach&&u.suppression<.5&&!u.path.length).length;
  if(workers){
   if(!cp.dug){
    cp.digProgress+=dt*workers/HQ.dig.labour;
    if(cp.digProgress>=1){
     cp.dug=1;
     const {w,d,depth}=HQ.dig;
     this.addCut?.(cp.site.x-w/2,cp.site.y-d/2,cp.site.x+w/2,cp.site.y+d/2,depth,'cp');
     this.log('COMMAND POST',(team?'They have':'We have')+' dug in a field command post.');
    }
   }else{
    const next=HQ.order.find((k     )=>{const f=cp.fittings[k];const need=HQ.fittings[k].needs;
     return !f.built&&!f.destroyed&&(!need||cp.fittings[need].built&&!cp.fittings[need].destroyed);});
    if(next){
     const f=cp.fittings[next];
     f.progress=Math.min(1,f.progress+dt*workers/HQ.fittings[next].labour);
     if(f.progress>=1){f.built=true;
      if(team===0)this.log('COMMAND POST',HQ.fittings[next].label+' is up.');}
    }
   }
  }
  if(cp.state==='ESTABLISHING'&&HQ.core.every((k     )=>cp.fittings[k].built&&!cp.fittings[k].destroyed)){
   cp.state='OPEN';cp.openedAt=this.time;
   this.log(team===0?'COMMAND POST / OPEN':'COMMAND POST / THEIRS',team===0?'The command post is open: the station is on the air and the table is laid.':'Their net has come up from somewhere new.');
   this.commandEvent?.(team,'ORDER','COMMAND POST OPEN, ALL STATIONS REPORT, OVER');
  }
  if(cp.state==='OPEN'&&!HQ.core.some((k     )=>cp.fittings[k].built&&!cp.fittings[k].destroyed))cp.state='ESTABLISHING';
 }else if(cp.state==='PACKING'){
  if(this.time>=cp.packUntil){
   cp.state='MOVING';
   this.log('COMMAND POST',(team?'Their':'Our')+' command post is on the move.');
   this.hqErrands(team,true);
  }
 }else if(cp.state==='MOVING'){
  const arrived=men.filter((u     )=>dist(u,cp.next)<HQ.reach).length;
  if(arrived>=Math.min(2,men.length)&&men.length){
   const lost=new Set(HQ.order.filter((k     )=>cp.fittings[k].destroyed));
   this.establish(team,cp.next,lost);
  }
 }
 if(['ESTABLISHING','OPEN','PACKING'].includes(cp.state))this.checkOverrun(team,dt);
};

/* Overrun: their men in it, and nobody of ours there to stop them, for long enough to take it. */
P.checkOverrun=function(team     ,dt     ){
 const cp=this.hq.cp[team],O=HQ.overrun;
 const enemy=this.units.some((u     )=>u.team!==team&&standing(u)&&dist(u,cp.site)<O.reach);
 const ours=this.units.some((u     )=>u.team===team&&standing(u)&&dist(u,cp.site)<O.guard);
 cp.overrun=enemy&&!ours?cp.overrun+dt:0;
 if(cp.overrun>=O.hold){
  cp.state='OVERRUN';
  for(const k of HQ.order){cp.fittings[k].destroyed=true;cp.fittings[k].built=false;cp.fittings[k].hp=0;}
  this.log(team===0?'COMMAND POST / OVERRUN':'COMMAND POST / TAKEN',team===0?'Our command post has been overrun.':'Their command post is ours: the table, the sets and the papers.');
 }
};

/* Shelling and grenades wreck what is in a command post; walls between help. */
P.blast=function(p     ){
 blast.call(this,p);
 if(!isHQ(this)||!this.hq||!p)return;
 for(const team of [0,1]){
  const cp=this.hq.cp[team];
  if(!cp||!['ESTABLISHING','OPEN','PACKING'].includes(cp.state))continue;
  const r=(p.blastScale||1)*5;
  if(dist(p,cp.site)<r+20&&p.team!==team)this.hq.shelled[team]=this.time;
  for(const k of HQ.order){
   const f=cp.fittings[k];
   if(f.destroyed||!f.built&&f.progress<=0)continue;
   const at=this.fittingAt(cp,k);
   const d=dist(p,at);if(d>r)continue;
   const z=HQ.fittings[k].mast?this.cpRoof(cp)+2:(this.heightAt?.(at.x,at.y)||0)+.8;
   const shielded=this.ray({x:p.x,y:p.y,z:(p.z??0)+.3},{x:at.x,y:at.y,z})?.35:1;
   f.hp-=90*(1-d/r)*shielded;
   if(f.hp<=0){f.hp=0;f.destroyed=true;f.built=false;
    this.log(team===0?'COMMAND POST / HIT':'COMMAND POST / HIT THEM',(team===0?'Our ':'Their ')+HQ.fittings[k].label.toLowerCase()+' has been destroyed.');}
  }
 }
};

/* Moving the command post: take it down, carry it, set it up again. What was destroyed stays so. */
P.hqJump=function(team     ,point     ){
 const cp=this.hq?.cp[team];
 if(!cp)return'There is no command post.';
 if(cp.state==='OVERRUN')return'The command post has been overrun.';
 if(cp.state==='PACKING'||cp.state==='MOVING')return'The command post is already moving.';
 const next=point?this.siteAt(point):this.chooseSite(team,cp.site);
 if(dist(next,cp.site)<10)return'That is where it already is.';
 cp.next=next;
 cp.state=cp.state==='OPEN'||HQ.order.some((k     )=>cp.fittings[k].progress>0)?'PACKING':'MOVING';
 cp.packUntil=this.time+HQ.pack;
 for(const k of HQ.order){const f=cp.fittings[k];if(!f.destroyed){f.built=false;f.progress=0;}}
 if(cp.state==='MOVING')this.hqErrands(team,true);
 this.log(team===0?'COMMAND POST':'COMMAND POST / THEIRS',team===0?'Packing up the command post to move.':'Their net has gone quiet.');
 return null;
};
P.hqSetEmcon=function(team     ,mode     ){if(this.hq&&['free','restricted','silent'].includes(mode))this.hq.emcon[team]=mode;};
P.hqSetMast=function(team     ,up     ){if(this.hq)this.hq.mast[team]=!!up;};

/* Where the headquarters men should be. The EW operator goes out to one side: two direction
   finders a long way apart are what turn bearings into a fix. */
P.dfPosition=function(team     ){
 const cp=this.hq.cp[team];
 const base=cp?(cp.state==='MOVING'&&cp.next?cp.next:cp.site):{x:this.bases[team],y:this.map.h/2};
 const dir=Math.sign(this.map.w/2-this.bases[team])||1;
 const side=base.y<this.map.h/2?1:-1;
 return this.standable?this.standable({x:base.x+dir*12,y:clamp(base.y+side*Math.min(70,this.map.h*.3),6,this.map.h-6)}):base;
};
P.hqErrands=function(team     ,force     ){
 const cp=this.hq.cp[team];if(!cp)return;
 const target=cp.state==='MOVING'&&cp.next?cp.next:cp.site;
 const spots     ={commander:[0,1.4],ops:[-1.3,.2],signaller:[1.4,-.4],runner:[.2,-1.6]};
 for(const u of this.hqMen(team)){
  if(!standing(u)||u.manual||this.time<(u.manualUntil||0))continue;
  let at;
  if(u.hqRole==='ew'&&cp.state!=='MOVING')at=this.dfPosition(team);
  else{const o=spots[u.hqRole]||[0,0];at={x:target.x+o[0],y:target.y+o[1]};if(this.blocked(at.x,at.y,.3))at=this.standable?this.standable(at):target;}
  const there=dist(u,at)<1.6;
  if(!force&&(there||u.path.length))continue;
  if(!there)u.path=this.pathTo(u,at);
  u.errand={at,stay:true,until:this.time+9999,posture:'crouch',
   why:u.hqRole==='ew'?'Taking bearings on their transmissions':cp.state==='MOVING'?'Moving the command post':'Working in the command post'};
  u.intent=u.errand.why;
 }
};

/* A headquarters man with the enemy in sight close by stops working and fights: his section's
   drill — holding where they are — puts him in a fire position. */
const errand=P.errand;
P.errand=function(u     ){
 if(isHQ(this)&&u.hqRole&&(u.seen||[]).some((id     )=>{const v=this.entity(id);return v&&v.alive&&dist(u,v)<100;}))return false;
 return errand.call(this,u);
};

/* ---- the enemy commander's decisions about his own headquarters ------------------------------- */

P.hqDecisions=function(team     ){
 const cp=this.hq.cp[team];
 if(!cp||cp.state==='OVERRUN')return;
 const picture=this.picture?this.picture(team):[];
 const threat=picture.some((r     )=>this.time-r.time<30&&dist(r,cp.site)<HQ.jump.threat)||this.time-this.hq.shelled[team]<20;
 const lost=HQ.order.some((k     )=>cp.fittings[k].destroyed);
 if(cp.state==='OPEN'&&(threat||lost)&&this.time-cp.openedAt>HQ.jump.after&&cp.jumps<HQ.jump.maxJumps){
  /* Found, or about to be: go quiet, take it down and move. */
  this.hq.emcon[team]='silent';
  this.hqJump(team,null);
  return;
 }
 if(cp.state==='OPEN'){
  this.hq.emcon[team]='restricted';
  /* The mast stays down unless the net needs it: a section leader the commander cannot reach. */
  const cdr=this.companyCommander(team);
  const cut=cdr&&this.squads.some((q     )=>q.team===team&&!q.hq&&(()=>{const l=this.sectionLeader?.(q.key);return l&&!radioLink.call(this,cdr,l);})());
  this.hq.mast[team]=!!cut;
 }
 if(cp.state==='MOVING'||cp.state==='PACKING')this.hq.emcon[team]='silent';
 if(cp.state==='ESTABLISHING'&&this.hq.emcon[team]==='silent'&&this.time-cp.since>30)this.hq.emcon[team]='restricted';
};

/* ---- the company plan in this mode: guard, search, strike ------------------------------------ */

(S.missionHooks??=[]).push(function(           team     ){
 if(!isHQ(this)||!this.hq||this.aftermath||this.decided)return null;
 return{type:'CUSTOM',plan:this.planHunt};
});
P.searchPoints=function(team     ,target     ,n     ){
 const intel=this.hq.intel[team],out=[];
 if(target){
  const r=clamp(target.err*.7,10,60);
  out.push({x:target.x,y:target.y,label:'the suspected command post',reason:'Search where the fix puts their command post ('+target.how+')'});
  for(let i=0;i<3;i++){const a=i*2.1+.4;out.push({x:target.x+CinderDMath.cos(a)*r,y:target.y+CinderDMath.sin(a)*r,label:'round the suspected command post',reason:'Search round the fix on their command post'});}
  return out.slice(0,n);
 }
 /* One bearing and no second: search along the line of it, into their half. */
 const b=intel.bearings[intel.bearings.length-1];
 if(b&&this.time-b.time<60){
  for(const t of [60,110,160]){const p={x:b.rx+CinderDMath.cos(b.a)*t,y:b.ry+CinderDMath.sin(b.a)*t};
   if(p.x>4&&p.y>4&&p.x<this.map.w-4&&p.y<this.map.h-4)out.push({...p,label:'along the bearing',reason:'Search along a bearing on their station'});}
 }
 const zones=intel.zones.slice().sort((a     ,b     )=>a.searched-b.searched||dist(a,{x:this.bases[team],y:this.map.h/2})-dist(b,{x:this.bases[team],y:this.map.h/2}));
 for(const z of zones)out.push({x:z.x,y:z.y,label:'a search area',reason:'Searching their half for the command post'});
 return out.slice(0,n);
};
P.planHunt=function(team     ,free     ,picture     ,tasks     ,why     ,stance     ){
 const task=S._newTask,co=this.companyNode(team);
 const roles=(co.hunt??={roles:{}}).roles;
 const cp=this.hq.cp[team];
 const home=cp&&cp.state!=='OVERRUN'?(cp.state==='MOVING'&&cp.next?cp.next:cp.site):null;
 const dir=Math.sign(this.bases[1-team]-this.bases[team])||1;
 let pool=free.slice();
 const give=(q     ,t     )=>{const r=roles[q.key];const keep=r&&r.type===t.type&&dist(r.at,t.at)<20;tasks[q.key]=keep?r:t;roles[q.key]=tasks[q.key];pool=pool.filter((x     )=>x!==q);};
 const near=(p     )=>pool.slice().sort((a     ,b     )=>dist(a.at,p)-dist(b.at,p))[0];
 /* The guard. A command post nobody is guarding is one a patrol walks into. */
 if(home&&pool.length>=2){
  const threat=picture.some((r     )=>this.time-r.time<40&&dist(r,home)<120);
  const guards=threat&&pool.length>=4?2:1;
  for(let i=0;i<guards;i++){
   const face={x:home.x+dir*60,y:home.y};
   give(near(home),task('DEFEND',this.positionNear?this.positionNear(team,home,face,{radius:18}):home,{face,reason:'Guarding the command post'}));
  }
  why.push('Guarding our command post'+(threat?' against the enemy near it':''));
 }
 /* The strike, when we know where it is. */
 const target=this.huntTarget(team);
 if(target&&target.err<=HQ.strikeWithin&&pool.length){
  const from=pool.reduce((a     ,q     )=>({x:a.x+q.at.x/pool.length,y:a.y+q.at.y/pool.length}),{x:0,y:0});
  if(pool.length>=2){
   const sbf=pool.slice().sort((a     ,b     )=>b.mg-a.mg||dist(a.at,target)-dist(b.at,target))[0];
   give(sbf,task('SUPPORT',this.sbfPosition?this.sbfPosition(team,target,from,1):from,{target:{x:target.x,y:target.y},reason:'Fire onto their command post'}));
  }
  for(const q of pool.slice().sort((a     ,b     )=>dist(a.at,target)-dist(b.at,target)).slice(0,2))
   give(q,task('ATTACK',this.standable?this.standable(target):target,{label:'their command post',reason:'Raid their command post: '+target.how}));
  if(this.requestFire)this.requestFire(team,{x:target.x,y:target.y,name:'their command post'},{men:5,vehicles:0});
  why.push('Striking their command post: '+target.how);
 }
 /* Everybody else searches. */
 const points=this.searchPoints(team,target&&target.err>HQ.strikeWithin?target:null,pool.length);
 for(const q of pool.slice().sort((a     ,b     )=>a.key<b.key?-1:1)){
  if(!points.length)break;
  points.sort((a     ,b     )=>dist(a,q.at)-dist(b,q.at));
  const p=points.shift();
  give(q,task('MOVE',this.standable?this.standable(p):p,{bound:'auto',label:p.label,reason:p.reason}));
 }
 for(const q of pool.slice())give(q,task('RESERVE',home?(this.standable?this.standable({x:home.x+dir*25,y:home.y}):home):q.at,{reason:'Company reserve'}));
 if(!target)why.push('Searching for their command post');
 else if(target.err>HQ.strikeWithin)why.push('Closing on a fix: '+target.how);
};

/* ---- the clock and the result ---------------------------------------------------------------- */

P.step=function(dt     ){
 step.call(this,dt);
 if(!isHQ(this)||!this.hq||this.result||this.decided||this.aftermath)return;
 for(const team of [0,1])this.stepCP(team,dt);
 if(this.tick%30===0)for(const team of [0,1]){this.hqSightings(team);this.hqZones(team);}
 if(this.tick%(30*HQ.fixEvery)===0)for(const team of [0,1])this.computeFix(team);
 if(this.tick%(30*HQ.decide)===0)for(const team of [0,1]){
  this.hqErrands(team,false);
  if(team===1||this.autoplay)this.hqDecisions(team);
 }
};
P.hqDecapitated=function(team     ){
 return [this.hqMan(team,'commander'),this.hqMan(team,'ops')].every(u=>!standing(u));
};
P.resolveObjectives=function(dt     ){
 if(!isHQ(this)||!this.hq||this.aftermath)return resolve.call(this,dt);
 const t=this.huntTarget(0);
 this.capture=t?clamp(1-t.err/120,0,1):0;
 if(this.result||this.decided)return;
 const gone=(team     )=>{
  const cp=this.hq.cp[team];
  if(cp&&cp.state==='OVERRUN')return'overrun';
  if(this.hqDecapitated(team))return'decapitated';
  if(!this.units.some((u     )=>u.team===team&&standing(u)))return'destroyed';
  return null;
 };
 const lost=[gone(0),gone(1)];
 const say     ={overrun:'command post overrun',decapitated:'commander and operations officer both down',destroyed:'force destroyed'};
 if(lost[0]&&lost[1]){this.result='DRAW';this.endReason='Both commands destroyed: ours '+say[lost[0]]+', theirs '+say[lost[1]];}
 else if(lost[1]){this.result='VICTORY';this.endReason='Their command is destroyed: '+say[lost[1]];}
 else if(lost[0]){this.result='DEFEAT';this.endReason='Our command is destroyed: '+say[lost[0]];}
 else if(this.time>=this.operationLimit){this.result='DRAW';this.endReason='Out of time with both headquarters still working';}
};

/* What the interface needs. Only what our side knows about theirs. */
P.hqStatus=function(team     ){
 team=team||0;
 if(!isHQ(this)||!this.hq)return null;
 const cp=this.hq.cp[team];
 const recent=this.hq.emissions.filter((e     )=>e.team===team&&this.time-e.time<120);
 return{
  cp:cp&&{state:cp.state,site:cp.site,jumps:cp.jumps,field:cp.site.field,dug:cp.dug,digProgress:cp.digProgress,
   overrun:cp.overrun,next:cp.next,packIn:cp.state==='PACKING'?Math.max(0,Math.ceil(cp.packUntil-this.time)):null,
   fittings:HQ.order.map((k     )=>({key:k,label:HQ.fittings[k].label,progress:cp.fittings[k].progress,built:cp.fittings[k].built,
    destroyed:cp.fittings[k].destroyed,hp:cp.fittings[k].hp,max:HQ.fittings[k].hp,at:this.fittingAt(cp,k)}))},
  emcon:this.hq.emcon[team],mast:this.hq.mast[team],
  station:this.stationOnline(team),table:this.tableWorking(team),commanderAt:this.commanderAtCP(team),
  df:this.dfSites(team).map((s     )=>s.kind),
  sent:{station:recent.filter((e     )=>e.station).length,manpack:recent.filter((e     )=>!e.station).length},
  target:this.huntTarget(team),
  intel:this.hq.intel[team],
  officers:[this.hqMan(team,'commander'),this.hqMan(team,'ops')].map(u=>u?{title:u.hqTitle,name:u.person?.name||u.hqTitle,standing:standing(u)}:null)
 };
};
})(typeof globalThis!=='undefined'?globalThis:this);
