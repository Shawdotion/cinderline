/* GENERATED from src/fieldcraft.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Entrance-aware construction, reservable building positions and radio maintenance. */
(function(){
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype,start=P.startBuild,step=P.step;
S.fixtures.radio={cost:32,time:24,w:1.2,d:1.2,h:2.8,material:'steel',hp:260};
P.buildingLayout=function(b     ){
 // Read surviving geometry, including rotated sandbox compounds and destroyed walls.
 const cache=b.layout;if(cache?.version===this.gridVersion)return cache;
 const entrances       =[],positions=[];
 for(const axis of ['x','y'])for(const sign of [-1,1]){
  const edge=axis==='x'?b.w/2:b.d/2,span=axis==='x'?b.d:b.w;
  for(let offset=-span/2+1;offset<=span/2-1;offset+=1){
   const p     ={x:b.x,y:b.y};p[axis]+=sign*(edge+.8);p[axis==='x'?'y':'x']+=offset;
   const inner     ={...p};inner[axis]-=sign*1.7;
   const middle={x:(p.x+inner.x)/2,y:(p.y+inner.y)/2};
   if(!this.blocked(p.x,p.y,.29)&&!this.blocked(inner.x,inner.y,.29)&&!this.blocked(middle.x,middle.y,.29)&&!entrances.some(e=>dist(e,p)<1.6))entrances.push({...p,inner});
  }
 }
 for(const fx of [-.34,0,.34])for(const fy of [-.34,0,.34]){const p={x:b.x+b.w*fx,y:b.y+b.d*fy};if(!this.blocked(p.x,p.y,.3))positions.push({...p,id:b.id+':'+fx+':'+fy});}
 return b.layout={version:this.gridVersion,entrances,positions};
};
P.reserveBuildingPosition=function(u     ,building     ,threat     ){
 const layout=this.buildingLayout(building);if(!layout.entrances.length)return null;
 this.buildingReservations??={};
 const options=layout.positions.filter((p     )=>{const r=this.buildingReservations[p.id];return !r||r.unit===u.id||r.until<this.time||!this.unitById(r.unit)?.alive;})
  .map((p     )=>({...p,score:dist(p,u)+(threat&&!this.sight({...u,...p,posture:'stand'},threat)?12:0)})).sort((a     ,b     )=>a.score-b.score);
 for(const p of options){const route=this.pathTo(u,p);if(route.length||dist(u,p)<1.5){this.buildingReservations[p.id]={unit:u.id,until:this.time+14};return{...p,route};}}
 return null;
};
P.startBuild=function(u     ,type     ,p     ){
 const f=S.fixtures[type];if(!f)return false;
 if(this.aiProfile==='tactical'){
  const heights=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([x,y])=>this.heightAt(p.x+x*f.w/2,p.y+y*f.d/2));
  if(Math.max(...heights)-Math.min(...heights)>1.2)return false;
  for(const b of this.buildings)if(dist(b,p)<Math.max(b.w,b.d)+5&&this.buildingLayout(b).entrances.some((e     )=>Math.abs(e.x-p.x)<(p.w||f.w)/2+1.7&&Math.abs(e.y-p.y)<(p.d||f.d)/2+1.7))return false;
  /* One of a kind within eight metres — except for works a pioneer planned, which his plan already
     keeps apart: a section line needs a wall in front of each man, not one per eight metres. */
  if(!p.key&&(this.sites.some((s     )=>s.team===u.team&&s.type===type&&dist(s,p)<8)||this.objects.some((o     )=>o.hp>0&&o.team===u.team&&o.fixture===type&&dist(o,p)<8)))return false;
 }
 return start.call(this,u,type,p);
};
P.relayOnline=function(o     ){return o.hp>0&&(o.fixture==='hq'||o.fixture==='radio'&&(o.service??1)>.2);};
P.fieldEngineering=function(u     ){
 if(u.weapon!=='ENGINEER'||u.buildSite||u.seen.length||u.suppression>.2||this.time<(u.fieldWorkAt||0))return false;
 u.fieldWorkAt=this.time+8;
 const damaged=this.objects.filter((o     )=>o.team===u.team&&o.fixture==='radio'&&o.hp>0&&((o.service??1)<.65||o.hp<o.maxHp*.8)&&dist(o,u)<25).sort((a     ,b     )=>dist(a,u)-dist(b,u))[0];
 if(damaged&&this.supplies[u.team]>=2){
  if(dist(damaged,u)<3){damaged.service=clamp((damaged.service??1)+.3,0,1);damaged.hp=Math.min(damaged.maxHp,damaged.hp+45);this.supplies[u.team]-=2;u.intent='Servicing radio relay';u.path=[];}
  else{u.commitUntil=0;this.assignTactical(u,{x:damaged.x+2,y:damaged.y},'Moving to maintain radio relay');}return true;
 }
 const plan=this.plans[u.squad];if(!plan||plan.state==='WITHDRAW')return false;
 let type=plan.link==='lost'?'radio':this.units.some((v     )=>v.team===u.team&&!v.dead&&v.incapacitated&&dist(v,u)<20)?'aidpost':plan.state==='DEFEND'?'emplacement':null;
 if(!type||this.supplies[u.team]<S.fixtures[type].cost+15)return false;
 for(const offset of [[3,0],[-3,0],[0,3],[0,-3]])if(this.startBuild(u,type,{x:u.x+offset[0],y:u.y+offset[1]}))return true;
 return false;
};
P.step=function(dt     ){if(this.result)return;step.call(this,dt);this.serviceRadios(dt);};
/* A relay set wears out of service in twenty minutes unless a man keeps it (a seam, 6.1 frame). The sets are read
   from the fixtures registry (fixtures.js) in the order they were made, when it is loaded. */
P.serviceRadios=function(dt     ){for(const o of (this.fixtureList?this.fixtureList('radio'):this.objects))if(o.fixture==='radio'&&o.hp>0)o.service=Math.max(0,(o.service??1)-dt/1200);};
})();
