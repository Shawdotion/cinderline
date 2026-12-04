/* GENERATED from src/mines.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Depth 2.6 — mines and wire, as things that are somewhere.

   Until now a minefield was "a wire zone with teeth" (campaign-battle.js said so, honestly): ground
   that was slow and expensive to route through. A mine is now an object in a place. It is triggered
   by somebody's foot or by a track, it goes off through the same blast and fragment model as
   everything else, and it is found in one of three ways — by an engineer with a detector sweeping
   slowly, by a man who happens to see it, or by a man who steps on it. Nobody's routing knows about a
   mine his side has not found.

   Three kinds. An ANTI-PERSONNEL BLAST mine is a small charge under a pressure plate: it takes the
   foot and the lower leg of the man who treads on it and throws dirt and a few fragments at the men
   next to him. A BOUNDING mine jumps to waist height before it bursts, and is what makes a minefield
   a place a section does not walk through. An ANTI-TANK mine ignores a man — it needs the weight of a
   vehicle — and breaks the track or the axle of whatever rolls onto it.

   Mines are laid in FIELDS. A field is a rectangle of ground with its mines in it, laid by a side
   that knows where it is, and usually marked — a wire fence and red triangles on the friendly side,
   which is how the other side finds out about it when it gets close enough to read one. A nuisance
   cluster on a track is not marked at all.

   WIRE is a belt of concertina, a line across ground with a width, and it is now a line rather than
   a circle. A man can get through it slowly and with his clothing in shreds; a tracked vehicle
   drives through it and leaves a gap; a wheeled one stops. Gaps are the belt's own lanes, known to
   the side that put it there, and the ones that are cut or crushed are gaps for everybody.

   What a side knows about any of this is its own: the fields it laid, the ones whose signs it has
   read, the mines it has found, and the ground around every strike, which is SUSPECT until somebody
   proves it. Routes are costed on that knowledge (the router's per-search slot 3), so a section
   that has lost a man to a mine goes round — once it has backed out the way it came in, on its own
   footprints, because those are the only steps on that ground known to be safe.

   Engineers clear lanes (the second half of this file): up to the edge, a slow sweep across on a
   metre and a half of front, each mine found lifted or blown in place, the wire cut, and the lane
   marked for their own side. Figures are a gameplay model in the right direction, not data about
   any real mine. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const setup=P.setup,step=P.step,move=P.movementFactor,routeCost=P.routeCost,think=P.thinkUnit;

const MINES     ={
 kinds:{
  AP: {label:'anti-personnel blast mine',trigger:.34,blastScale:.28,fragments:8,legs:1.75,z:.03,footMine:true},
  APB:{label:'bounding mine',trigger:.42,blastScale:.42,fragments:60,legs:.9,z:.95,footMine:true},
  AT: {label:'anti-tank mine',trigger:0,blastScale:3.2,fragments:22,z:.08,vehicleMine:true}
 },
 cell:4,                          // metres: the mine grid's bucket
 look:.5,                         // seconds between one side's looks for signs and mines
 signs:{day:48,night:14},         // metres at which a field's marking can be read
 spot:{range:3.2,perSecond:.16,night:.25,moving:.45,scout:1.7}, // seeing a mine on the surface
 detector:{range:1.7,perSecond:1.6}, // an engineer sweeping
 suspect:14,                      // metres round a strike that are suspect to the side it happened to
 freeze:4,                        // seconds a section stands still after a strike
 /* Route costs per metre. High enough that a section goes a long way round a field it knows about;
    not so high that the search, asked for a way out from inside one, floods the whole map looking for
    something cheaper and runs out of budget before it finds the lane beside it. */
 cost:{field:14,suspect:9,mine:60,wire:8,wireWheeled:40},
 wire:{w:1.7,slow:.07,wheeled:.18},
 trail:{step:1,keep:18},
 clear:[12,22],                   // seconds to lift or blow a mine an engineer has found
 cut:{ENGINEER:[12,20],other:[35,60]},
 lane:1.6                         // metres: the width of a cleared lane
};
S.mineModel=MINES;

/* ---- the objects ----------------------------------------------------------------------------- */

function onBelt(b     ,p     ,margin     ){
 const dx=b.x2-b.x1,dy=b.y2-b.y1,L=Math.hypot(dx,dy)||1;
 const t=((p.x-b.x1)*dx+(p.y-b.y1)*dy)/L;
 if(t<-margin||t>L+margin)return false;
 const off=Math.abs((p.x-b.x1)*dy-(p.y-b.y1)*dx)/L;
 if(off>b.w/2+margin)return false;
 for(const g of b.gaps)if(t>g[0]&&t<g[1])return false;
 return true;
}
function inField(f     ,p     ){
 const c=CinderDMath.cos(f.angle),s=CinderDMath.sin(f.angle),dx=p.x-f.x,dy=p.y-f.y;
 const a=dx*c+dy*s,b=-dx*s+dy*c;
 return Math.abs(a)<=f.length/2&&Math.abs(b)<=f.depth/2;
}
function inLane(l     ,p     ){
 const dx=l.x2-l.x1,dy=l.y2-l.y1,L2=dx*dx+dy*dy||1,t=clamp(((p.x-l.x1)*dx+(p.y-l.y1)*dy)/L2,0,1);
 return Math.hypot(l.x1+dx*t-p.x,l.y1+dy*t-p.y)<=l.w/2;
}
S.mineGeometry={onBelt,inField,inLane};

P.mineKey=function(x     ,y     ){return Math.floor(x/MINES.cell)+','+Math.floor(y/MINES.cell);};
P.indexMines=function(){
 const g=new Map();
 for(const m of this.mines)if(!m.gone){const k=this.mineKey(m.x,m.y);(g.get(k)||g.set(k,[]).get(k)).push(m);}
 this.mineGrid=g;
};
P.minesNear=function(p     ,r     ){
 const out       =[];if(!this.mineGrid)return out;
 const C=MINES.cell,x0=Math.floor((p.x-r)/C),x1=Math.floor((p.x+r)/C),y0=Math.floor((p.y-r)/C),y1=Math.floor((p.y+r)/C);
 for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){const l=this.mineGrid.get(x+','+y);if(l)for(const m of l)if(!m.gone&&dist(m,p)<=r)out.push(m);}
 return out;
};

/* A field: `at` its centre, `angle` the direction its long side runs, and the mines strewn through
   it in staggered rows — which is how they are laid, and why a lane straight across meets several. */
P.layMinefield=function(team     ,spec     ){
 const f={id:'MF'+((this.minefields||[]).length+1),team,x:spec.x,y:spec.y,angle:spec.angle||0,
  length:spec.length||30,depth:spec.depth||10,marked:spec.marked!==false,
  known:[team===0,team===1],lanes:[],laid:0,label:spec.label||null};
 (this.minefields??=[]).push(f);
 const c=CinderDMath.cos(f.angle),s=CinderDMath.sin(f.angle);
 const rows=Math.max(1,Math.round(f.depth/3.2));
 const want=spec.count||Math.round(f.length*f.depth/18);
 const mix=spec.mix||{AP:.7,APB:.3};
 let placed=0,tries=0;
 while(placed<want&&tries++<want*12){
  const row=placed%rows;
  const a=(this.random()-.5)*f.length;
  const b=-f.depth/2+(row+.5)*(f.depth/rows)+(this.random()-.5)*1.4;
  const x=f.x+a*c-b*s,y=f.y+a*s+b*c;
  if(x<3||y<3||x>this.map.w-3||y>this.map.h-3)continue;
  if(this.blocked(Math.round(x),Math.round(y),.3))continue;
  let r=this.random(),kind='AP';
  for(const [k,share] of (Object.entries(mix)       )){if(r<share){kind=k;break;}r-=share;}
  this.mines.push({id:'m'+(this.mines.length+1),kind,x,y,team,field:f.id,found:[team===0,team===1],gone:false,surface:this.random()<(spec.surface??.15)});
  placed++;
 }
 f.laid=placed;
 this.indexMines();
 return f;
};
/* A cluster on a track: a few mines, no marking, nobody told. */
P.layNuisance=function(team     ,at     ,count     ,r     ){
 const f=this.layMinefield(team,{x:at.x,y:at.y,angle:this.random()*Math.PI,length:(r||6)*2,depth:(r||6)*1.4,
  count:count||6,marked:false,mix:{AP:.8,APB:.2},surface:.05,label:'nuisance'});
 f.nuisance=true;
 return f;
};
P.layWireBelt=function(team     ,x1     ,y1     ,x2     ,y2     ,gaps     ){
 const L=Math.hypot(x2-x1,y2-y1);
 const b={id:'W'+((this.belts||[]).length+1),team,x1,y1,x2,y2,w:MINES.wire.w,
  gaps:(gaps||[]).map((t     )=>[t*L-1.4,t*L+1.4]),own:(gaps||[]).length};
 (this.belts??=[]).push(b);
 return b;
};

/* ---- setting out ground ------------------------------------------------------------------------ */

/* For a generated operation: ground that has been fought over before. Marked fields and wire on the
   approaches to the middle of the field, and a cluster or two that nobody marked. Laid by neither
   side, so neither side knows them until it reads a sign or finds a mine. */
P.layObstacles=function(level     ){
 const n=level==='heavy'?2:level==='some'?1:0;
 if(!n)return;
 const w=this.map.w,h=this.map.h;
 const axis=this.bases&&this.bases.length===2?Math.sign(this.bases[1]-this.bases[0])||1:1;
 const sectors=(this.sectors||[]).slice();
 const across=Math.PI/2;
 const clearOfBases=(p     )=>!this.bases||this.bases.every((b     )=>Math.abs(p.x-b)>24);
 const standable=(p     )=>this.standable?this.standable(p):p;
 const fields=[],belts=[];
 for(let i=0;i<n*2;i++){
  /* In front of a sector, from one side or the other, turned across the line of advance. */
  const sec=sectors.length?sectors[i%sectors.length]:{x:w/2,y:h/2};
  const side=i%2?1:-1;
  const p=standable({x:clamp(sec.x+side*axis*(16+this.random()*10),10,w-10),y:clamp(sec.y+(this.random()-.5)*20,10,h-10)});
  if(!clearOfBases(p))continue;
  fields.push(this.layMinefield(null,{x:p.x,y:p.y,angle:across+(this.random()-.5)*.5,length:24+this.random()*14,depth:8+this.random()*5,
   marked:true,mix:{AP:.65,APB:.25,AT:.1}}));
 }
 for(let i=0;i<n;i++){
  const p=standable({x:w*(.3+this.random()*.4),y:h*(.2+this.random()*.6)});
  if(clearOfBases(p))fields.push(this.layNuisance(null,p,5+Math.floor(this.random()*4),6));
 }
 for(let i=0;i<n*2;i++){
  const sec=sectors.length?sectors[(i+1)%sectors.length]:{x:w/2,y:h/2};
  const side=i%2?-1:1;
  const x=clamp(sec.x+side*axis*(10+this.random()*8),8,w-8),len=26+this.random()*18,y=clamp(sec.y+(this.random()-.5)*16,len/2+4,h-len/2-4);
  if(!clearOfBases({x,y}))continue;
  belts.push(this.layWireBelt(null,x,y-len/2,x,y+len/2,[.25+this.random()*.5]));
 }
 /* Neither side laid them: nobody starts knowing where they are. */
 for(const f of fields)f.known=[false,false];
 for(const m of this.mines)if(m.team==null)m.found=[false,false];
 this.obstacleLevel=level;
 this.log('GROUND','The ground has been fought over before: '+fields.filter(f=>!f.nuisance).length+' marked minefield'+
  (fields.filter(f=>!f.nuisance).length===1?'':'s')+', wire across the approaches, and '+
  (fields.some(f=>f.nuisance)?'mines nobody marked.':'no mines anybody knows of.'));
};

/* ---- what a side knows -------------------------------------------------------------------------- */

P.mineKnownTo=function(m     ,team     ){return !!(m.found&&m.found[team]);};
P.fieldKnownTo=function(f     ,team     ){return !!(f.known&&f.known[team]);};
/* The danger a side sees at a point: a known field (outside its cleared lanes), a found mine, a
   suspect patch. Returned as a route cost. */
P.obstacleCostAt=function(team     ,x     ,y     ,vehicle     ){
 let c=0;const p={x,y};
 if(this.belts)for(const b of this.belts)if(onBelt(b,p,.2)){c+=vehicle?(b.tracked?0:MINES.cost.wireWheeled):MINES.cost.wire;break;}
 if(!this.mines||!this.mines.length)return c;
 const t=team===1?1:0;
 for(const f of this.minefields||[]){
  if(!f.known[t]||!inField(f,p))continue;
  if(f.lanes.some((l     )=>(l.team==null||l.team===t)&&inLane(l,p)))continue;
  c+=MINES.cost.field;break;
 }
 for(const m of this.minesNear(p,1.3))if(m.found[t]&&(vehicle?true:!MINES.kinds[m.kind].vehicleMine||false)){c+=MINES.cost.mine;break;}
 for(const s of this.suspect?.[t]||[])if(dist(s,p)<s.r){c+=MINES.cost.suspect;break;}
 return c;
};
if(routeCost)P.routeCost=function(u     ,a     ,b     ,vehicle     ){
 const c=routeCost.call(this,u,a,b,vehicle);
 if(!(this.belts&&this.belts.length)&&!(this.mines&&this.mines.length))return c;
 const team=u&&u.team===1?1:0,veh=!!vehicle;
 const fns=this._obstacleFns||(this._obstacleFns=[0,1].map(t=>[false,true].map(v=>function(           x     ,y     ){return this.obstacleCostAt(t,x,y,v);})));
 const m=this._pathCell;
 return c+(m?m(3,b.x,b.y,fns[team][veh?1:0]):this.obstacleCostAt(team,b.x,b.y,veh));
};
/* The same, as a number for the cell stepped into, by what his side knows (Engine 6.0, operations.js). */
if(routeCost)P.routeCost.layer={inner:routeCost,prepare(u     ,vehicle     ){
 if(!(this.belts&&this.belts.length)&&!(this.mines&&this.mines.length))return null;
 const team=u&&u.team===1?1:0,veh=!!vehicle;
 return function(           x     ,y     ){return +this.obstacleCostAt(team,x,y,veh);};
}};

/* Looking for signs and for mines on the surface, and the engineers' detectors. */
P.lookForMines=function(){
 if(this.time<(this.mineLookAt||0))return;
 this.mineLookAt=this.time+MINES.look;
 const dark=this.isDark?this.isDark():false;
 const reach=dark?MINES.signs.night:MINES.signs.day;
 for(const f of this.minefields||[]){
  if(!f.marked)continue;
  for(const t of [0,1]){
   if(f.known[t])continue;
   const edge={x:f.x,y:f.y};
   const reader=this.units.find((u     )=>u.alive&&u.team===t&&!u.zombie&&!u.vehicle&&dist(u,edge)<reach+Math.max(f.length,f.depth)/2&&
    this.sight(u,{x:f.x,y:f.y,posture:'prone'}));
   if(!reader)continue;
   f.known[t]=true;
   this.log?.((reader.squad||'')+' / MINES','Minefield marking seen by '+(this.ensurePerson?.(reader)?.name||'a man of '+reader.squad)+': the ground ahead is mined.');
   this.commandEvent?.(t,'REPORT','MINEFIELD AT GRID '+Math.round(f.x)+' '+Math.round(f.y)+', MARKED, OVER');
  }
 }
 if(!this.mines||!this.mines.length)return;
 const dt=MINES.look;
 for(const u of this.units){
  if(!u.alive||u.zombie||u.vehicle||u.incapacitated||u.editorRemoved)continue;
  const t=u.team===1?1:0;
  const engineer=u.weapon==='ENGINEER'&&(u.sweeping||u.pace==='slow'||u.slotPace==='slow'||!(u.path&&u.path.length));
  const near=this.minesNear(u,engineer?MINES.detector.range:MINES.spot.range);
  for(const m of near){
   if(m.found[t])continue;
   let rate=0;
   if(engineer&&dist(u,m)<=MINES.detector.range)rate=MINES.detector.perSecond;
   else if(m.surface){
    rate=MINES.spot.perSecond*(dark?MINES.spot.night:1)*((u.path&&u.path.length)?MINES.spot.moving:1)*(u.weapon==='SCOUT'?MINES.spot.scout:1)*(.7+(this.skill?.(u,'observation')??.5)*.6);
   }
   if(rate>0&&this.random()<1-CinderDMath.exp(-rate*dt))this.mineFound(m,t,u);
  }
 }
};
P.mineFound=function(m     ,team     ,by     ){
 m.found[team]=true;
 const f=(this.minefields||[]).find((x     )=>x.id===m.field);
 if(f&&!f.nuisance)f.known[team]=true;
 if(by){
  this.shout?.(this.sectionState?.(by.squad),by,'MINE! STAND STILL!','flash');
  this.log?.((by.squad||'')+' / MINE FOUND',(this.ensurePerson?.(by)?.name||'A man')+(by.weapon==='ENGINEER'?' has a mine on his detector':' has seen a mine')+
   ' at grid '+Math.round(m.x)+' '+Math.round(m.y)+'.');
 }
 this.stats.minesFound=(this.stats.minesFound||0)+1;
};

/* ---- going off ---------------------------------------------------------------------------------- */

/* The shape of the crater a strike leaves is drawing, and it has its own stream, like a body's pose and a case's
   flight (bodies.js, casings.js). It used to take a number from the battle's dice, and only when the page's blast-fx.js
   had given the battle a scorch list, so a battle watched in the page was not the battle the tests and the digests
   fought: one Bangalore or one mine and they parted (Engine 6.0; the company landing on seed 2 parts at 45 s). */
P.scorchRandom=function(){
 this._scorchSeed??=((this.operationSeed||this.seed||1)^0x6a09e667)>>>0;
 this._scorchSeed=(Math.imul(this._scorchSeed,1664525)+1013904223)>>>0;
 return this._scorchSeed/4294967296;
};

P.mineStrike=function(m     ,u     ,vehicle     ){
 const K=MINES.kinds[m.kind];
 m.gone=true;this.indexMines();
 this.stats.mineStrikes=(this.stats.mineStrikes||0)+1;
 const g=this.heightAt?.(m.x,m.y)||0;
 const prior=this.damageSource;
 this.damageSource={owner:null,team:m.team,kind:'mine'};
 try{
  /* The man on it takes the charge through the foot and the leg before anything else happens. */
  if(u&&!vehicle&&K.legs&&this.addWound)this.addWound(u,'legs',K.legs*(.85+this.random()*.3),'blast',0,null);
  this.blast({x:m.x,y:m.y,z:g+K.z,owner:null,team:m.team,blastScale:K.blastScale,fragments:K.fragments,kind:'mine',mine:m.kind});
  if(vehicle)this.mineVehicle?.(vehicle,m);
 }finally{this.damageSource=prior;}
 /* The ground round it is suspect to the side it happened to, and a marked field it was in is now a
    field they know about. */
 const t=(u||vehicle)?.team===1?1:0;
 (this.suspect??=[[],[]])[t].push({x:m.x,y:m.y,r:MINES.suspect,time:this.time});
 const f=(this.minefields||[]).find((x     )=>x.id===m.field);
 if(f)f.known[t]=true;
 this.scorch?.push({x:m.x,y:m.y,r:K.vehicleMine?1.6:.7,born:this.time,seed:Math.floor(this.scorchRandom()*1e6)});
 /* Everybody near him stops where he is. */
 const who=u||vehicle;
 for(const v of this.units){
  if(!v.alive||v.team!==who.team||v.vehicle||v.incapacitated||dist(v,m)>30)continue;
  v.freezeUntil=this.time+MINES.freeze*(.8+this.random()*.5);v.path=[];v.mineOut=true;
 }
 const name=u?(this.ensurePerson?.(u)?.name||'A man'):(vehicle.name||'A vehicle');
 this.log?.((who.squad||'')+' / MINE',name+' has '+(vehicle?'run onto':'stepped on')+' an '+K.label+'.'+
  (f&&f.marked?' It is a marked field.':' Nobody knew it was there.'));
 this.commandEvent?.(t,'REPORT','CONTACT MINE, GRID '+Math.round(m.x)+' '+Math.round(m.y)+', CASUALTIES, OVER');
};
/* An anti-tank mine under a hull: the running gear and the floor, and whoever is sitting on it. */
P.mineVehicle=function(v     ,m     ){
 const tracked=v.vehicleClass==='tank'||v.vehicleClass==='carrier'||v.vehicleClass==='recce';
 this.ensureVehicle?.(v);
 const s=v.systems;
 /* The side it went off under loses its track or its wheels, and a wheeled hull its engine with
    them; the blast itself (armor.js) has already done whatever it does to the hull and the crew. */
 const a=-(v.angle||0),dx=m.x-v.x,dy=m.y-v.y,side=dx*CinderDMath.sin(a)+dy*CinderDMath.cos(a);
 if(s){
  if(side<0)s.tracksLeft=0;else s.tracksRight=0;
  s.suspension=Math.max(0,(s.suspension??1)-.6);
  if(!tracked)s.engine=Math.max(0,(s.engine??1)-.75);
 }
 v.hp=Math.max(0,(v.hp||0)-(v.maxHp||500)*(tracked?.18:.55));
 v.path=[];v.mineStruck=(v.mineStruck||0)+1;
 v.intent=tracked?'Track blown off: immobilised':'Mine strike';
};

/* Where men step. Checked against the grid of live mines every step for everybody who moved. */
P.stepMines=function(dt     ){
 if(this.belts&&this.belts.length)this.crushWire();
 if(!this.mines||!this.mines.length){this.lookForMines();return;}
 for(const u of this.units){
  if(!u.alive||u.zombie||u.vehicle||u.editorRemoved||u.embarkedUnit)continue;
  if(this.embarked?.(u))continue;
  const last=u._mineLast;
  u._mineLast={x:u.x,y:u.y};
  if(!last||(last.x===u.x&&last.y===u.y))continue;
  for(const m of this.minesNear(u,.6)){
   const K=MINES.kinds[m.kind];
   if(!K.footMine)continue;
   /* The swept step, not just where he ended it: at a run he covers half a metre a frame. */
   const dx=u.x-last.x,dy=u.y-last.y,L2=dx*dx+dy*dy||1,t=clamp(((m.x-last.x)*dx+(m.y-last.y)*dy)/L2,0,1);
   if(Math.hypot(last.x+dx*t-m.x,last.y+dy*t-m.y)<=K.trigger){this.mineStrike(m,u,null);break;}
  }
  /* His own footprints, for backing out the way he came — and not the steps he takes backing out on them (Shores 5.9):
     recorded too, they were the footprints he backed out on next, back into the field, and a man went in and out of
     the same field for ten minutes. */
  if(u.backingOut)continue;
  const tr=u.mineTrail||(u.mineTrail=[]);
  const tip=tr[tr.length-1];
  if(!tip||dist(tip,u)>=MINES.trail.step){tr.push({x:u.x,y:u.y});if(tr.length>MINES.trail.keep)tr.shift();}
 }
 for(const v of this.vehicles||[]){
  if(v.hp<=0||v.editorRemoved||v.departed)continue;
  const last=v._mineLast;v._mineLast={x:v.x,y:v.y};
  if(!last||(last.x===v.x&&last.y===v.y))continue;
  const r=Math.max(v.w||4,v.d||2.4)/2;
  for(const m of this.minesNear(v,r)){
   const K=MINES.kinds[m.kind];
   /* Anything under the hull: an anti-tank mine goes off; a man's mine goes off under a track and
      does nothing to it but mark the spot. */
   const a=-(v.angle||0),dx=m.x-v.x,dy=m.y-v.y,lx=dx*CinderDMath.cos(a)-dy*CinderDMath.sin(a),ly=dx*CinderDMath.sin(a)+dy*CinderDMath.cos(a);
   if(Math.abs(lx)>(v.w||4)/2||Math.abs(ly)>(v.d||2.4)/2)continue;
   this.mineStrike(m,null,v);
   if(K.vehicleMine)break;
  }
 }
 this.lookForMines();
};
/* A tracked vehicle through wire leaves a gap in it the width of its hull. */
P.crushWire=function(){
 for(const v of this.vehicles||[]){
  if(v.hp<=0||v.editorRemoved||v.departed)continue;
  const tracked=v.vehicleClass==='tank'||v.vehicleClass==='carrier'||v.vehicleClass==='recce';
  if(!tracked)continue;
  for(const b of this.belts)if(onBelt(b,v,.3)){
   const dx=b.x2-b.x1,dy=b.y2-b.y1,L=Math.hypot(dx,dy)||1,t=((v.x-b.x1)*dx+(v.y-b.y1)*dy)/L;
   const half=Math.max(v.w||4,v.d||2.4)/2;
   b.gaps.push([t-half,t+half]);b.crushed=(b.crushed||0)+1;
  }
 }
};

/* Crossing a belt without a gap. */
P.movementFactor=function(u     ){
 const f=move.call(this,u);
 if(!this.belts||!this.belts.length||u.vehicle)return f;
 for(const b of this.belts)if(onBelt(b,u,0))return f*MINES.wire.slow;
 return f;
};

/* After a strike: stand still, then back out along his own footprints until he is clear of the
   suspect ground, and only then let his section route him anywhere — round it, now. */
P.thinkUnit=function(u     ){
 if(u&&u.alive&&!u.zombie&&this.time<(u.freezeUntil||0)){this.perceive?.(u);u.path=[];u.intent='Mines: standing still';return;}
 if(u&&u.alive&&u.mineOut&&!u.vehicle){
  const t=u.team===1?1:0;
  const inside=(this.suspect?.[t]||[]).some((s     )=>dist(s,u)<s.r*.8);
  const trail=u.mineTrail||[];
  /* Once along his footprints, to where they start; still inside the suspect ground at the end of them, his section
     routes him out of it the cheapest way (the router knows what is suspect). */
  if(inside&&trail.length>1&&!(u.backingOut&&!u.path.length)){
   if(!u.backingOut){
    const back=trail.slice(0,-1).reverse();
    u.path=back.map((p     )=>({x:p.x,y:p.y}));u.backingOut=true;u.goal=back[back.length-1];
   }
   u.intent='Mines: backing out on his own footprints';u.posture='crouch';
   return;
  }
  if(u.backingOut)u.mineTrail=[];
  u.mineOut=false;u.backingOut=false;
 }
 const r=think.call(this,u);
 if(this.fusesLit&&this.fusesLit.length)this.fireInTheHole(u);
 return r;
};
/* "Fire in the hole": a man of the side that lit it, near enough to hear it, gets flat and stays flat until it goes — the
   man who lit it once he is back, and anybody still inside the danger once he is out of it. */
P.fireInTheHole=function(u     ){
 const B=BREACH.bangalore;
 if(!u.alive||u.incapacitated||u.vehicle||u.mounted)return;
 for(const f of this.fusesLit){
  if(this.time>f.until||u.team!==f.team)continue;
  const d=dist(u,f);if(d>B.hear)continue;
  if((u.id===f.by||d<B.clear)&&u.path&&u.path.length)continue;
  u.posture='prone';u.path=[];u.intent='Fire in the hole: flat, waiting for it to go';
  return;
 }
};

/* ---- breaching --------------------------------------------------------------------------------------

   A section whose way to its task runs across something its side knows is there — a marked field, a
   belt of wire, ground where a man has already been lost — and cannot sensibly go round, stops short
   of it and makes a lane. The section closes up in cover a little short of the edge with its rifles
   on whatever it knows about; its engineer goes forward on his own, sweeping a metre and a half of
   front at a crawl, lifts every mine his detector finds in it, cuts the wire, and marks the lane.
   Anything his detector missed, he finds the other way. Then the section goes through, and the lane
   is his side's from then on.

   Without an engineer a rifleman does it, without a detector: prodding, and far more slowly. */
const BREACH={sweep:.32,prod:.1,check:4,detour:1.7,waitShort:9,
 /* A Bangalore torpedo (Landfall 3.2): tube pushed under the wire along the line of the lane, a short fuse,
    back into cover, and it blows a gap through the wire and whatever mines lie along it. */
 bangalore:{place:[7,11],fuse:4.5,gap:2.4,lane:2.6,blastScale:1.5,fragments:5,reach:14,
  /* (Shores 5.9) Worked out against the man (explosions.js), a torpedo puts down everybody within three metres of it
     and one man in three standing at four; at ten, one in twenty-five standing and one in a hundred lying flat. So his
     own side is got back ten metres before he lights it — he waits for them a quarter of a minute at most — and at
     "fire in the hole" everybody who hears it gets flat until it goes. */
  clear:10,wait:15,hear:25}};
S.breachModel=BREACH;
/* Where a man lying flat would be hurt by the torpedo: near it, with nothing between them — the wall a man is lying under
   in the lee of, the bank, the hole he is in, all shield him as they shield him from a shell (explosions.js). */
const exposedTo=(sim     ,at     ,p     )=>dist(p,at)<BREACH.bangalore.clear&&!(sim.burstShielded&&
 sim.burstShielded({x:at.x,y:at.y,z:(sim.heightAt?sim.heightAt(at.x,at.y):0)+.15},{x:p.x,y:p.y,posture:'prone'}));
/* Where the torpedo is: under the first wire along the lane, or half-way along a lane through mines. */
const chargeAt=(sim     ,b     )=>{
 for(let s=0;s<=b.length;s+=.5){const p={x:b.entry.x+b.dir.x*s,y:b.entry.y+b.dir.y*s};if((sim.belts||[]).some((g     )=>onBelt(g,p,0)))return p;}
 return{x:b.entry.x+b.dir.x*b.length/2,y:b.entry.y+b.dir.y*b.length/2};
};

/* The first thing a side knows about across the line from a to b that it has no lane through. */
P.obstacleAcross=function(team     ,a     ,b     ){
 const t=team===1?1:0,L=dist(a,b);
 if(L<4)return null;
 const n=Math.ceil(L),dx=(b.x-a.x)/L,dy=(b.y-a.y)/L;
 const at=(i     )=>({x:a.x+dx*i,y:a.y+dy*i});
 const laned=(p     )=>(this.lanes||[]).some((l     )=>l.team===t&&inLane(l,p))||(this.minefields||[]).some((f     )=>f.lanes.some((l     )=>(l.team==null||l.team===t)&&inLane(l,p)));
 for(let i=1;i<n;i++){
  const p=at(i);
  for(const f of this.minefields||[]){
   if(!f.known[t]||!inField(f,p)||laned(p))continue;
   let j=i;while(j<n&&inField(f,at(j)))j++;
   return{kind:'field',ref:f,entry:at(Math.max(0,i-2)),exit:at(Math.min(n,j+2)),dir:{x:dx,y:dy}};
  }
  for(const g of this.belts||[]){
   if(!onBelt(g,p,.1))continue;
   return{kind:'wire',ref:g,entry:at(Math.max(0,i-2.5)),exit:at(Math.min(n,i+2.5)),dir:{x:dx,y:dy}};
  }
  for(const s of this.suspect?.[t]||[]){
   if(dist(s,p)>=s.r||laned(p))continue;
   let j=i;while(j<n&&dist(s,at(j))<s.r)j++;
   return{kind:'suspect',ref:s,entry:at(Math.max(0,i-2)),exit:at(Math.min(n,j+2)),dir:{x:dx,y:dy}};
  }
 }
 return null;
};
const routeLength=(r     )=>{let L=0;for(let i=1;i<r.length;i++)L+=Math.hypot(r[i].x-r[i-1].x,r[i].y-r[i-1].y);return L;};
/* Something a man cannot go through between a and b: a wall, a house, a rock. */
const lineBlocked=(sim     ,a     ,b     )=>{const L=dist(a,b),n=Math.max(1,Math.ceil(L/.4));
 for(let i=1;i<n;i++){const k=i/n;if(sim.blocked(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,.3))return true;}return false;};

P.sectionBreach=function(sec     ){
 const t=sec.task;
 if(!t||!['MOVE','ATTACK','SUPPORT','CLEAR','WITHDRAW'].includes(t.type)||sec.done){sec.breach=null;return null;}
 const men=this.sectionMembers(sec.key).filter((u     )=>u.alive&&!u.incapacitated&&!u.vehicle);
 if(!men.length){sec.breach=null;return null;}
 /* Who can make it: a man of this section who can walk and has not broken, one not already busy with a wounded man
    first (Shores 5.9). */
 const able=men.filter((u     )=>(!u.injury||u.injury.mobility==='walk')&&!u.broken),pool=able.length?able:men;
 const free=(u     )=>u.treating==null&&u.dragging==null,cand=[...pool.filter(free),...pool.filter((u     )=>!free(u))];
 if(!sec.breach){
  if(this.time<(sec.breachCheckAt||0))return null;
  sec.breachCheckAt=this.time+BREACH.check;
  const c=sec.centre||men[0];
  let obs=this.obstacleAcross(sec.team,c,t.at);
  if(!obs)return null;
  /* Going round is the first answer. It is not an answer when the route round still crosses it,
     or is a long way further. */
  const route=this.pathTo({x:c.x,y:c.y,team:sec.team},t.at);
  const tt=sec.team===1?1:0;
  const own=(p     )=>(this.lanes||[]).some((l     )=>l.team===tt&&inLane(l,p));
  const still=route.some((p     )=>!own(p)&&(obs.kind==='field'?inField(obs.ref,p):obs.kind==='wire'?onBelt(obs.ref,p,0):dist(obs.ref,p)<obs.ref.r));
  if(route.length&&!still&&routeLength(route)<BREACH.detour*dist(c,t.at))return null;
  /* A lane is a straight line a man crawls along. Where the straight way across runs into a wall — a house in the
     gully, a rock — it is laid along the way the section is going instead, a straight leg at a time: from where
     its route goes into the danger, as far along the route as is straight and clear from there; when that leg is
     open the section looks again, and the next leg starts where it ends. A lane laid through a house's wall had a
     man lying against the wall prodding at it for twenty minutes, and his section waiting on him (Shores 5.9). */
  if(route.length&&lineBlocked(this,obs.entry,obs.exit)){
   const bad=(p     )=>!own(p)&&(obs.kind==='field'?inField(obs.ref,p):obs.kind==='wire'?onBelt(obs.ref,p,0):dist(obs.ref,p)<obs.ref.r);
   const i0=route.findIndex(bad);
   if(i0>=0){
    let i1=i0;while(i1<route.length&&bad(route[i1]))i1++;
    const a=route[Math.max(0,i0-2)],last=Math.min(route.length-1,i1+2);
    let best=-1;
    for(let k=i0;k<=last;k++){if(lineBlocked(this,a,route[k]))break;best=k;}
    const e=best>=0?route[best]:null,L=e?dist(a,e):0;
    if(L>=1)obs={...obs,entry:{x:a.x,y:a.y},exit:{x:e.x,y:e.y},dir:{x:(e.x-a.x)/L,y:(e.y-a.y)/L}};
   }
  }
  /* A man carrying a Bangalore does it if there is one (Landfall 3.2), then the engineer, then a rifleman.
     The torpedoes a man who is down was carrying are taken off him by whoever goes forward. */
  this.takeUpBangalores?.(sec.key,men,c);
  const by=cand.find(u=>(u.bangalores||0)>0&&u.weapon==='ENGINEER')||cand.find(u=>(u.bangalores||0)>0&&!u.isCommander)||
   cand.find(u=>u.weapon==='ENGINEER')||cand.find(u=>u.weapon==='RIFLE'&&!u.isCommander)||cand[cand.length-1];
  sec.breach={kind:obs.kind,ref:obs.ref,entry:this.standable?this.standable(obs.entry):obs.entry,exit:obs.exit,dir:obs.dir,
   by:by.id,phase:'approach',since:this.time,s:0,length:dist(obs.entry,obs.exit),cleared:0,cut:0,clearing:null,cutting:null,team:tt};
  this.log?.(sec.key+' / BREACH',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+': '+
   (obs.kind==='wire'?'wire':'mines')+' across the way to the objective; '+(this.ensurePerson?.(by)?.name||'a man')+
   (by.weapon==='ENGINEER'?' is going forward to sweep a lane.':' is going forward to prod a lane, with no detector.'));
 }
 const b=sec.breach;
 let eng=this.unitById(b.by);
 /* He has to be one of this section's men who can still get forward: a man hit in the legs, or one who has gone to
    another section when what was left of his own was put together with it, is replaced — a section was left waiting
    the rest of the battle for a lane-maker who had gone off with another section (Shores 5.9). */
 if(!eng||!pool.includes(eng)){
  const next=cand.find(u=>(u.bangalores||0)>0&&!u.isCommander)||cand.find(u=>u.weapon==='ENGINEER')||cand.find(u=>!u.isCommander)||cand[0];
  if(!next){sec.breach=null;return null;}
  b.by=next.id;eng=next;b.phase='approach';
 }
 /* The rest of the section, short of the edge and in cover, rifles on the enemy — and where a torpedo is going in,
    nowhere it can reach them: a place in its reach with nothing between is moved back out of it (Shores 5.9). */
 const BG=BREACH.bangalore;
 const bang=b.phase==='charge'||b.phase==='fuse'||(eng.bangalores||0)>0&&(b.kind==='wire'||b.length<=BG.reach);
 const blastAt=bang?chargeAt(this,b):null;
 const hold={x:b.entry.x-b.dir.x*BREACH.waitShort,y:b.entry.y-b.dir.y*BREACH.waitShort};
 const threat=sec.threat;
 const taken=[];
 for(const u of men){
  if(u===eng)continue;
  const found     =threat?this.findCover(u,threat,hold,{radius:10,taken,fire:true}):null;
  const cov     =found&&!(blastAt&&exposedTo(this,blastAt,found))?found:null;
  let p     =cov||(this.standable?this.standable({x:hold.x+(taken.length%3-1)*2.2,y:hold.y+(Math.floor(taken.length/3)-1)*2.2}):hold);
  if(!cov&&blastAt&&exposedTo(this,blastAt,p)){
   const side=clamp(-(p.x-blastAt.x)*b.dir.y+(p.y-blastAt.y)*b.dir.x,-6,6),k=BG.clear+1;
   const q={x:blastAt.x-b.dir.x*k-b.dir.y*side,y:blastAt.y-b.dir.y*k+b.dir.x*side};p=this.standable?this.standable(q):q;
  }
  taken.push(p);
  this.setSlot?.(u,{x:p.x,y:p.y,posture:threat?'fire':'low',pace:'run',hold:true,
   fire:threat?{mode:'area',at:{x:threat.x,y:threat.y}}:{mode:'free'},face:threat||b.exit,why:'Waiting for the lane'});
 }
 const detector=eng.weapon==='ENGINEER';
 const lanePoint=(s     )=>({x:b.entry.x+b.dir.x*s,y:b.entry.y+b.dir.y*s});
 if(b.phase==='approach'){
  if(dist(eng,b.entry)<1.4){
   const B=BREACH.bangalore;
   /* Wire, or a short lane through mines: a torpedo is a dozen metres of tube at most. */
   if((b.kind==='wire'||b.length<=B.reach)&&(eng.bangalores||0)>0){b.phase='charge';b.chargeUntil=this.time+B.place[0]+this.random()*(B.place[1]-B.place[0]);
    this.shout?.(sec,eng,'BANGALORE GOING IN!','order');}
   else{b.phase='sweep';b.last=this.time;}
  }
  else{eng.errand={until:this.time+6,at:{x:b.entry.x,y:b.entry.y},why:'Going forward to the edge to make a lane'};
   this.setSlot?.(eng,{x:b.entry.x,y:b.entry.y,posture:'move',pace:'run',fire:{mode:'free'},face:b.exit,why:'Going forward to make a lane'});
   if(!eng.path.length||eng.path.at(-1)&&dist(eng.path.at(-1),b.entry)>1.5)eng.path=this.pathTo(eng,b.entry);return b;}
 }
 if(b.phase==='charge'||b.phase==='fuse')return this.bangaloreDrill(sec,b,eng,men);
 const now=this.time,elapsed=clamp(now-(b.last??now),0,1.5);b.last=now;
 eng.sweeping=detector;eng.pace='slow';
 /* Lifting a mine, or cutting the wire: he stays where he is. */
 if(b.clearing){
  if(now>=b.clearing.until){const m=b.clearing.mine;if(!m.gone){m.gone=true;this.indexMines();b.cleared++;}
   b.clearing=null;this.log?.(sec.key+' / BREACH',(this.ensurePerson?.(eng)?.name||'The sapper')+' has lifted a mine in the lane.');}
  eng.path=[];eng.errand={until:now+3,at:{x:eng.x,y:eng.y},stay:true,posture:'prone',why:'Lifting a mine in the lane'};
  return b;
 }
 if(b.cutting){
  if(now>=b.cutting.until){const g=b.cutting.belt,dx=g.x2-g.x1,dy=g.y2-g.y1,L=Math.hypot(dx,dy)||1,tt=((eng.x-g.x1)*dx+(eng.y-g.y1)*dy)/L;
   g.gaps.push([tt-MINES.lane,tt+MINES.lane]);g.cut=(g.cut||0)+1;b.cut++;b.cutting=null;
   this.log?.(sec.key+' / BREACH','The wire is cut.');}
  eng.path=[];eng.errand={until:now+3,at:{x:eng.x,y:eng.y},stay:true,posture:'crouch',why:'Cutting the wire'};
  return b;
 }
 /* A found mine just ahead in the lane: go to ground beside it and lift it. */
 const ahead=lanePoint(b.s+1.6);
 for(const m of this.minesNear(ahead,2.2)){
  if(!m.found[b.team])continue;
  const l={x1:b.entry.x,y1:b.entry.y,x2:b.exit.x,y2:b.exit.y,w:MINES.lane+.8};
  if(!inLane(l,m))continue;
  const along=(m.x-b.entry.x)*b.dir.x+(m.y-b.entry.y)*b.dir.y;
  if(along<b.s-.5||along>b.s+2.6)continue;
  const [lo,hi]=MINES.clear;b.clearing={mine:m,until:now+(lo+this.random()*(hi-lo))*(detector?1:1.6)};
  return b;
 }
 /* Wire in the lane. */
 for(const g of this.belts||[]){
  if(!onBelt(g,lanePoint(b.s+1),0))continue;
  const [lo,hi]=eng.weapon==='ENGINEER'?MINES.cut.ENGINEER:MINES.cut.other;
  b.cutting={belt:g,until:now+lo+this.random()*(hi-lo)};
  return b;
 }
 /* Otherwise forward, at the pace of the sweep, keeping to the line. */
 if(dist(eng,lanePoint(b.s))<1.2)b.s=Math.min(b.length,b.s+elapsed*(detector?BREACH.sweep:BREACH.prod));
 const next=lanePoint(b.s);
 eng.errand={until:now+4,at:next,why:detector?'Sweeping a lane':'Prodding a lane'};
 eng.path=[{x:next.x,y:next.y}];eng.posture=detector?'crouch':'prone';
 /* His place is the head of the lane, wherever the sweep has got to: when the errand lapses between
    looks, the drill must not walk him off across the field to where the section is going. */
 this.setSlot?.(eng,{x:next.x,y:next.y,posture:'low',pace:'slow',fire:{mode:'hold'},face:b.exit,why:detector?'Sweeping a lane':'Prodding a lane'});
 if(b.s>=b.length-.01&&dist(eng,b.exit)<2){
  /* Through. The lane is marked, and it is his side's. */
  const lane={x1:b.entry.x,y1:b.entry.y,x2:b.exit.x,y2:b.exit.y,w:MINES.lane,team:b.team,by:sec.key,time:now};
  for(const f of this.minefields||[])if(inField(f,{x:(lane.x1+lane.x2)/2,y:(lane.y1+lane.y2)/2})||b.ref===f)f.lanes.push(lane);
  if(b.kind==='suspect')(this.proven??=[]).push(lane);
  (this.lanes??=[]).push(lane);
  eng.sweeping=false;eng.pace='walk';eng.errand=null;
  this.stats.lanes=(this.stats.lanes||0)+1;
  this.log?.(sec.key+' / BREACH',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+': lane open — '+b.cleared+' mine'+(b.cleared===1?'':'s')+
   ' lifted'+(b.cut?', wire cut':'')+'. Going through.');
  sec.breach=null;sec.breachCheckAt=now+2;
  for(const u of men)u.slotMoved=true;
 }
 return b;
};
/* The Bangalore: on his belly at the edge, pushing the tube in under the wire a section at a time; then the
   fuse, and back into the cover the section is in; then the gap. What it blows is a lane like any other —
   the wire gone a couple of metres either side, and every mine along the tube gone with it — and it is his
   side's from then on. */
P.takeUpBangalores=function(key     ,men     ,near     ){
 if(men.some((u     )=>(u.bangalores||0)>0))return;
 const down=this.units.find((u     )=>u.squad===key&&(u.dead||u.incapacitated)&&(u.bangalores||0)>0&&dist(u,near)<25);
 if(!down)return;
 const to=men.find((u     )=>u.weapon==='ENGINEER')||men.find((u     )=>!u.isCommander&&u.weapon!=='MEDIC')||men[0];
 if(!to)return;
 to.bangalores=down.bangalores;down.bangalores=0;
};
P.bangaloreDrill=function(sec     ,b     ,eng     ,men     ){
 const B=BREACH.bangalore,now=this.time;
 if(b.phase==='charge'){
  eng.path=[];eng.errand={until:now+3,at:{x:eng.x,y:eng.y},stay:true,posture:'prone',why:'Pushing a Bangalore under the wire'};
  if(now>=b.chargeUntil){
   /* Before he lights it, his own side is clear of it. A man near enough to be hurt who can move is told to get back,
      and he waits for him — a little: under fire he cannot wait long. Four men of a section were put down by their own
      torpedo at two to four metres, lying where they had been waiting for it. A man who cannot move is where he is. */
   const at=chargeAt(this,b);
   const near=this.units.filter((u     )=>u!==eng&&u.team===eng.team&&u.alive&&!u.incapacitated&&!u.vehicle&&!u.mounted&&!u.pw&&
    (!u.injury||u.injury.mobility==='walk')&&exposedTo(this,at,u));
   b.ready??=now;
   if(near.length&&now<b.ready+B.wait){
    if(!b.warned){b.warned=true;this.shout?.(sec,eng,'BANGALORE! GET BACK FROM THE WIRE!','flash');}
    for(const u of near){
     const dx=u.x-at.x,dy=u.y-at.y,along=dx*b.dir.x+dy*b.dir.y,side=clamp(-dx*b.dir.y+dy*b.dir.x,-6,6),k=(along>1?1:-1)*(B.clear+2);
     const p={x:at.x+b.dir.x*k-b.dir.y*side,y:at.y+b.dir.y*k+b.dir.x*side},to=this.standable?this.standable(p):p;
     u.errand={until:now+3,at:to,why:'Back from the Bangalore'};
     if(!u.path.length||dist(u.path.at(-1),to)>1.5)u.path=this.pathTo(u,to);
    }
    return b;
   }
   b.phase='fuse';b.blowAt=now+B.fuse;b.at=at;eng.bangalores--;
   this.shout?.(sec,eng,'FIRE IN THE HOLE!','flash');
   (this.fusesLit??=[]).push({x:at.x,y:at.y,team:eng.team,by:eng.id,until:b.blowAt+.3});
   b.from={x:eng.x,y:eng.y};}
  return b;
 }
 /* The fuse is burning: back from it, to the nearest place it cannot reach him lying flat — behind the wall or the bank
    if there is one a few metres back, out of its reach in the open if not. */
 const from=b.at||chargeAt(this,b);
 if(!b.back){
  const pt=(k     )=>{const q={x:from.x-b.dir.x*k,y:from.y-b.dir.y*k};return this.standable?this.standable(q):q;};
  for(let k=3;k<=B.clear+1&&!b.back;k++){const q=pt(k);if(!exposedTo(this,from,q))b.back=q;}
  b.back=b.back||pt(B.clear+1);
 }
 const back=b.back;
 if(now<b.blowAt){
  eng.errand={until:now+2,at:back,why:'Back from the Bangalore: fuse burning'};
  this.setSlot?.(eng,{x:back.x,y:back.y,posture:'move',pace:'sprint',fire:{mode:'hold'},face:b.exit,why:'Back from the Bangalore: fuse burning'});
  if(!eng.path.length||dist(eng.path.at(-1),back)>1.5)eng.path=this.pathTo(eng,back);
  return b;
 }
 /* It goes. */
 const lanePoint=(s     )=>({x:b.entry.x+b.dir.x*s,y:b.entry.y+b.dir.y*s});
 const at=b.at||chargeAt(this,b);
 const prior=this.damageSource;
 this.damageSource={owner:eng.id,team:eng.team,kind:'explosive'};
 try{this.blast({x:at.x,y:at.y,z:(this.heightAt?.(at.x,at.y)||0)+.15,owner:eng.id,team:eng.team,blastScale:B.blastScale,fragments:B.fragments,kind:'bangalore'});}
 finally{this.damageSource=prior;}
 const lane={x1:b.entry.x,y1:b.entry.y,x2:b.exit.x,y2:b.exit.y,w:B.lane,team:b.team,by:sec.key,time:now,blown:true};
 let wire=0,gone=0;
 for(const g of this.belts||[]){
  const dx=g.x2-g.x1,dy=g.y2-g.y1,L=Math.hypot(dx,dy)||1;
  for(let s=0;s<=b.length;s+=.5){const p=lanePoint(s);if(!onBelt(g,p,0))continue;
   const tt=((p.x-g.x1)*dx+(p.y-g.y1)*dy)/L;g.gaps.push([tt-B.gap,tt+B.gap]);g.cut=(g.cut||0)+1;wire++;break;}
 }
 for(const m of this.mines||[])if(!m.gone&&inLane(lane,m)){m.gone=true;gone++;}
 if(gone)this.indexMines();
 for(const f of this.minefields||[])if(inField(f,{x:(lane.x1+lane.x2)/2,y:(lane.y1+lane.y2)/2})||b.ref===f)f.lanes.push(lane);
 (this.lanes??=[]).push(lane);
 this.scorch?.push({x:at.x,y:at.y,r:1.4,born:now,seed:Math.floor(this.scorchRandom()*1e6)});
 this.stats.lanes=(this.stats.lanes||0)+1;this.stats.bangalores=(this.stats.bangalores||0)+1;
 eng.errand=null;eng.pace='walk';
 this.log?.(sec.key+' / BREACH',(this.squadCallsign?this.squadCallsign(sec.key):sec.key)+': Bangalore — '+(wire?'the wire is blown':'a gap blown')+
  (gone?', '+gone+' mine'+(gone===1?'':'s')+' with it':'')+'. Going through.');
 sec.breach=null;sec.breachCheckAt=now+2;
 for(const u of men)u.slotMoved=true;
 return null;
};
/* A proven lane is clear ground for the side that proved it, in suspect ground as well as a field. */
const costAt=P.obstacleCostAt;
P.obstacleCostAt=function(team     ,x     ,y     ,vehicle     ){
 const c=costAt.call(this,team,x,y,vehicle);
 if(!c||!this.lanes||!this.lanes.length)return c;
 const t=team===1?1:0;
 return this.lanes.some((l     )=>l.team===t&&inLane(l,{x,y}))?Math.min(c,MINES.cost.wire*(this.belts&&this.belts.some((b     )=>onBelt(b,{x,y},.2))?1:0)):c;
};
/* Through a lane in single file. The drill spreads a moving section across its route, and on mined
   ground that puts men off the lane on either side of it: anybody whose place is somewhere his side
   knows to be dangerous is given the nearest safe point of the section's route instead, and the
   section goes through one behind another. */
P.fileThroughLanes=function(sec     ){
 if(sec.breach||!['TRAVEL','BOUND'].includes(sec.drill))return;
 const route=sec.route;if(!route||route.length<2)return;
 const t=sec.team===1?1:0;
 const danger=(p     )=>this.obstacleCostAt(t,p.x,p.y,false)>=MINES.cost.suspect;
 for(const u of this.sectionMembers(sec.key)){
  if(!u.alive||u.incapacitated||u.vehicle||!u.slot||!danger(u.slot))continue;
  let best=null,bd=Infinity;
  for(const p of route){if(danger(p))continue;const d=dist(p,u.slot)+Math.max(0,dist(p,sec.route[sec.route.length-1])-dist(u,sec.route[sec.route.length-1]))*.2;if(d<bd){bd=d;best=p;}}
  if(best)this.setSlot?.(u,{...u.slot,x:best.x,y:best.y,why:'Through the lane in single file'});
 }
};
/* The man making the lane is making the lane. His section is waiting on him, lying short of the edge under fire, and
   a wounded man is the next man's, or the medic's: a lane-maker who went off to every man hit near him left the
   section waiting for minutes while he dragged and bandaged (Shores 5.9, found in a cove's gully). The care that is
   more than stopping the bleeding — a splint, a man put on his side — is looked for after this (injuries.js), and
   asks the same question. */
P.makingLane=function(u     ){
 const sec=u&&this.sectionAI&&this.sectionAI[u.squad];
 return!!(sec&&sec.breach&&sec.breach.by===u.id&&u.weapon!=='MEDIC');
};
const baseFindCasualty=P.findCasualty;
if(baseFindCasualty)P.findCasualty=function(u     ){
 if(this.makingLane(u))return null;
 return baseFindCasualty.call(this,u);
};
const drill=P.drillSection;
if(drill)P.drillSection=function(sec     ){
 const r=drill.call(this,sec);
 if((this.minefields&&this.minefields.length)||(this.belts&&this.belts.length)||(this.suspect&&(this.suspect[0].length||this.suspect[1].length))){
  this.sectionBreach(sec);
  this.fileThroughLanes(sec);
 }
 return r;
};

/* ---- installation --------------------------------------------------------------------------------- */

P.setup=function(){
 setup.call(this);
 this.mines=[];this.minefields=[];this.belts=[];this.suspect=[[],[]];this.mineGrid=new Map();this.lanes=[];
 this._obstacleFns=null;this.mineLookAt=0;
 const level=S.settings?.obstacles;
 /* Not on a campaign's ground: its works are the ones the sector has dug (campaign-ops.js). The setup
    form's choice used to leak through a campaign deployment, and a nuisance mine went off under their
    reserve before our patrol had left its start line. */
 if(level&&level!=='none'&&this.mode==='skirmish'&&!this.scenario&&!this.compactLayout&&!S.settings?.campaign)this.layObstacles(level);
};
P.step=function(dt     ){
 if(this.result)return;
 step.call(this,dt);
 this.stepMines(dt);
 if(this.fusesLit&&this.fusesLit.length)this.fusesLit=this.fusesLit.filter((f     )=>this.time<=f.until);
 /* A Bangalore whose fuse is lit goes off, whatever has become of the section that lit it: one whose section was
    broken up while the fuse burned lay in the wire unexploded for the rest of the battle (Shores 5.9). */
 for(const q of this.squads||[]){
  if(!q.destroyed)continue;
  const sec=this.sectionAI?.[q.key],b=sec&&sec.breach;
  if(!b||b.phase!=='fuse'||this.time<b.blowAt)continue;
  this.bangaloreDrill(sec,b,{id:b.by,team:sec.team},[]);
 }
};
})(typeof globalThis!=='undefined'?globalThis:this);
