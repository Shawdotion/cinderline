/* GENERATED from src/birds.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the birds.

   Every field has had the same nothing over it. A real one has birds on it — what kind and how many is a
   matter of where and when — and they are part of the fighting in two ways everybody who has been in the
   field knows. The first shot of a fight puts up every bird for hundreds of metres in a clatter of wings,
   and they go, and the place is silent of them until it has been quiet a long while. And a flock going up
   when nobody has fired is a man moving where he thinks nobody can see him: soldiers are taught to watch
   for it, and stalkers to go round the rooks.

     WHO IS THERE    by the ground and the season (biomes.js): rooks and carrion crows over the farmland and
                     the woods, wood pigeons in the trees, feral pigeons and sparrows on the roofs and the
                     wires of a town, starlings on the wires and the stubble, larks over the steppe, lapwings
                     on wet fields, ravens and rock doves on stone, gulls on a coast; crows alone on ground
                     that has burned. By night they roost, silent, and an owl calls; at dawn they all sing.
     WHERE           on the roofs and the tops of walls, in the crowns of the trees, along the wires between
                     the poles, and on open ground feeding.
     PUT UP          by a shot or a burst within earshot — the report of a rifle carries far further than a
                     bird waits for — and by a man coming nearer than that kind will let him: its flight
                     distance, further for a man running, much less for a man crawling, further for a
                     vehicle. An alarm call first if there is time for one.
     WHERE TO        away from what put them up. Disturbed by a man, they circle and settle again a field
                     away; by gunfire, they leave, and come back only after a long quiet.
     NOTICED         a flock put up by a man — not by a shot, which everybody has heard — makes the men of
                     the other side who are within sight of it look there (senses.js startle). That is all
                     it does: whether they then see him is the ordinary business of their eyes.

   The birds draw on a random stream of their own, so the battle's does not move: a field with birds on it
   fights as it would have, except where somebody saw them go up. birds-fx.js draws and voices them.
   Figures are plausible values (flight initiation distances from field studies of these species near people,
   which are wide), not measurements. */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseSound=P.sound,baseBlast=P.blast;

const BIRD     ={
 /* Per kind: how many to a flock, how close a walking man may come (m), cruising speed (m/s), where it sits,
    what it sounds like, and how long after the last shot it is back (s). */
 kinds:{
  rook:     {name:'rooks',flock:[6,16],fid:45,speed:12,perch:['tree','ground','roof'],call:'rook',size:.45,col:'#1c1c20',back:[420,900],fields:true},
  crow:     {name:'carrion crows',flock:[2,5],fid:40,speed:12,perch:['roof','tree','wire','ground'],call:'crow',size:.47,col:'#18181b',back:[300,700]},
  raven:    {name:'ravens',flock:[1,3],fid:60,speed:13,perch:['roof','ground'],call:'raven',size:.62,col:'#121214',back:[600,1200]},
  woodpigeon:{name:'wood pigeons',flock:[3,10],fid:30,speed:16,perch:['tree','ground'],call:'woodpigeon',size:.4,col:'#7a7d86',back:[360,800],fields:true},
  pigeon:   {name:'feral pigeons',flock:[8,24],fid:12,speed:15,perch:['roof','wire','ground'],call:'pigeon',size:.33,col:'#6c707b',back:[240,600]},
  starling: {name:'starlings',flock:[15,45],fid:18,speed:16,perch:['wire','tree','ground'],call:'starling',size:.21,col:'#26262c',back:[300,700]},
  sparrow:  {name:'sparrows',flock:[4,12],fid:8,speed:10,perch:['roof','tree','ground'],call:'sparrow',size:.15,col:'#6d5c48',back:[180,420]},
  songbird: {name:'finches and tits',flock:[2,6],fid:9,speed:9,perch:['tree'],call:'song',size:.13,col:'#5f6a4a',back:[200,500]},
  lark:     {name:'skylarks',flock:[1,4],fid:18,speed:9,perch:['ground'],call:'lark',size:.17,col:'#8a7a5c',back:[300,700],open:true},
  lapwing:  {name:'lapwings',flock:[5,18],fid:60,speed:13,perch:['ground'],call:'lapwing',size:.3,col:'#2a3a34',back:[500,1000],open:true},
  rockdove: {name:'rock doves',flock:[4,14],fid:20,speed:16,perch:['roof','ground'],call:'pigeon',size:.33,col:'#7b7f88',back:[300,700]},
  gull:     {name:'gulls',flock:[4,14],fid:28,speed:12,perch:['ground','roof'],call:'gull',size:.5,col:'#d9dbdc',back:[300,800],shore:true}
 },
 /* What is there, by the ground. */
 places:{
  woodland:['rook','woodpigeon','songbird','songbird','crow','starling'],
  summer:['rook','starling','lark','sparrow','crow','woodpigeon'],
  thaw:['rook','lapwing','starling','crow','woodpigeon'],
  winter:['rook','crow','pigeon','sparrow','starling'],
  arid:['rockdove','raven','sparrow','crow'],
  ashen:['crow','raven'],
  tropical:['gull','gull','rockdove','starling'],
  town:['pigeon','sparrow','starling','crow'],
  coast:['gull','gull','crow','starling']
 },
 flocks:(a     )=>Math.round(clamp(a/5200,3,9)),   // flocks for a field this many square metres
 /* What puts them up: a report heard within this (m) — a suppressed one only close. */
 heard:{rifle:380,mg:420,cannon:700,rocket:600,blast:650,suppressed:55},
 man:{run:1.5,sprint:1.7,walk:1,slow:.75,crouch:.8,prone:.4,vehicle:1.6},
 alarm:[.4,1.6],            // seconds of alarm before a flock disturbed by a man goes
 settle:[60,150],           // metres off a flock disturbed by a man settles again
 quiet:200,                 // metres round home that must be quiet for them to come back
 noticed:280,               // metres within which men see a flock go up
 think:.25                  // seconds between looks
};
S.birdModel=BIRD;

function rngOf(seed     ){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}

P.setup=function(){
 baseSetup.call(this);
 this.placeBirds();
};

/* ---- where they are --------------------------------------------------------------------------------- */

P.birdPlace=function(){
 if(this.shore||this.compactLayout==='beach')return'coast';
 const k=this.biome&&this.biome.key||'summer';
 const town=(this.objects||[]).filter((o     )=>o.h>=2.5&&!o.fixture).length>40;
 if(town&&(k==='winter'||k==='thaw'))return'town';
 return BIRD.places[k]?k:'summer';
};
P.placeBirds=function(){
 this.birds=[];
 if(!this.map)return;
 const r=this._birdRng=rngOf(((this.operationSeed||this.seed||1)^0x9e3779b9)>>>0);
 const place=this.birdPlace(),pool=BIRD.places[place];
 const perches=this.birdPerches(r);
 const n=BIRD.flocks(this.map.w*this.map.h);
 /* Where a flock of a kind can sit is worked out once for the kind, and each perch's nearest man once (Engine 6.0):
    every flock asked every perch about every man, three seconds of setting up a forest at 2 km (130,000 perches in
    the trees). The same perches in the same order: the nearest man is inside a kind's distance exactly when some
    man is. */
 const units=this.units||[],nearest=new Float64Array(perches.length).fill(NaN),byKind=new Map();
 const nearestMan=(i     )=>{let d=nearest[i];if(d===d)return d;const p=perches[i];d=Infinity;
  for(const u of units)if(u.alive){const e=Math.hypot(u.x-p.x,u.y-p.y);if(e<d)d=e;}return nearest[i]=d;};
 const spotsFor=(K     )=>{let s=byKind.get(K);if(!s){s=[];for(let j=0;j<perches.length;j++)if(this.birdPerchSuits(perches[j],K)&&!(nearestMan(j)<K.fid*1.1))s.push(perches[j]);byKind.set(K,s);}return s;};
 for(let i=0;i<n;i++){
  const kind=pool[Math.floor(r()*pool.length)],K=BIRD.kinds[kind];
  const spots=spotsFor(K);
  if(!spots.length)continue;
  const home=spots[Math.floor(r()*spots.length)];
  const count=Math.round(K.flock[0]+r()*(K.flock[1]-K.flock[0]));
  this.birds.push({id:i,kind,n:count,home:{...home},at:{x:home.x,y:home.y,z:home.z},vel:{x:0,y:0,z:0},
   state:home.kind==='ground'?'FEEDING':'PERCHED',since:this.time,until:0,heading:r()*6.283,seed:Math.floor(r()*1e9),
   flushedAt:null,flushedBy:null,alarmAt:null,gone:false,lastLoud:-1e9,dest:null});
 }
};
/* Places to sit (Factions 4.3). A bird sits where a bird of its kind sits, and nowhere else.

     ROOFS       the eaves and the ridge line of a building that has a roof — along its edge, at its height —
                 not the tops of the walls under it, which are inside a house; a roofless ruin's walls are
                 walls in the open.
     WALLS       the tops of free-standing walls, fences and hedge banks a metre and more high and thin enough
                 to be a wall: a garden wall, a compound wall, a hedge on its bank. The flat top of a solid
                 thing out in the open — a container, a bunker, a block of rubble — is somewhere a crow stands.
     TREES       in the crown, of a standing tree that is not on fire.
     WIRES       the conductors between two poles, while the span is up.
     GROUND      open ground they can stand on: not a floor under a roof, not water, not the top of anything,
                 not burning. Larks and lapwings are birds of open fields and keep away from trees, buildings
                 and roads; rooks and wood pigeons feed in fields, not in the street; gulls keep to the shore.

   Nothing perches on a vehicle, a man, a floor indoors, the inside of a wall, a burning thing, or the air. */
P.birdOnRoad=function(x     ,y     ){
 for(const rd of this.roads||[]){
  const pts=rd.points||[],half=(rd.width||4)/2+.6;
  for(let i=1;i<pts.length;i++){
   const [ax,ay]=pts[i-1],[bx,by]=pts[i],dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1;
   const t=clamp(((x-ax)*dx+(y-ay)*dy)/l2,0,1);
   if(Math.hypot(x-(ax+dx*t),y-(ay+dy*t))<half)return true;
  }
 }
 return false;
};
P.birdNearFire=function(x     ,y     ,within     ){
 for(const f of this.fires||[])if((f.intensity??1)>.05&&Math.hypot((f.x??0)-x,(f.y??0)-y)<within)return true;
 return false;
};
P.birdGroundOk=function(x     ,y     ,K     ,spread     ){
 const m=4+(spread||0);
 if(x<m||y<m||x>this.map.w-m||y>this.map.h-m)return false;
 if(this.blocked&&this.blocked(x,y,1+(spread||0)))return false;
 if(this.buildingAt&&this.buildingAt(x,y))return false;
 if(this.seaDepth&&this.seaDepth(x,y)>.02)return false;
 if(this.waterDepth&&this.waterDepth(x,y)>.02)return false;
 if(this.birdNearFire(x,y,14))return false;
 if(K&&(K.open||K.fields)&&this.birdOnRoad(x,y))return false;
 if(K&&K.open){
  /* A bird of the open field: nothing tall near it that a hawk or a man could come from behind. */
  const clear=18;
  for(const t of this.trees||[])if(!t.felled&&Math.abs(t.x-x)<clear&&Math.abs(t.y-y)<clear&&Math.hypot(t.x-x,t.y-y)<clear)return false;
  for(const b of this.buildings||[])if(Math.abs(b.x-x)<b.w/2+clear&&Math.abs(b.y-y)<b.d/2+clear)return false;
 }
 if(K&&K.shore&&this.shore&&this.shoreLine){
  const edge=this.shoreLine(y);
  if(Math.abs(x-edge)>45)return false;
 }
 return true;
};
P.birdPerches=function(r     ){
 const out=[],g=(x     ,y     )=>this.heightAt?this.heightAt(x,y):0;
 /* Roofs: the edge of every building that has one, at the height of its walls. */
 const top=new Map();
 for(const o of this.objects||[])if(o.building!=null&&o.hp>0&&!o.editorRemoved)top.set(o.building,Math.max(top.get(o.building)||0,(o.z||0)+o.h));
 for(const b of this.buildings||[]){
  if(b.roofless||b.ruined||!top.has(b.id)||r()>.55)continue;
  if(this.birdNearFire(b.x,b.y,Math.max(b.w,b.d)/2+6))continue;
  const along=b.w>=b.d,side=r()<.5?-1:1,len=(along?b.w:b.d)*.8;
  /* The ridge or one of the eaves: the long edge, or the middle line. */
  const off=r()<.4?0:side*((along?b.d:b.w)/2-.15);
  const x=along?b.x:b.x+off,y=along?b.y+off:b.y;
  out.push({kind:'roof',x,y,z:g(b.x,b.y)+top.get(b.id),len,ang:along?0:Math.PI/2,building:b.id});
 }
 /* Walls in the open, and the flat tops of solid things. */
 for(const o of this.objects||[]){
  if(o.fixture||o.vehicle||o.hp<=0||o.editorRemoved||o.burning||!(o.h>=1.1))continue;
  if(o.building!=null){const b=(this.buildings||[]).find((x     )=>x.id===o.building);if(!b||!(b.roofless||b.ruined))continue;}
  else if(this.buildingAt&&this.buildingAt(o.x,o.y))continue;
  const thin=Math.min(o.w,o.d),long=Math.max(o.w,o.d);
  const wall=thin<=.8&&long>=1.5,block=thin>=1.6&&o.h<=4.5;
  if(!wall&&!block||r()>.3)continue;
  if(this.birdNearFire(o.x,o.y,10))continue;
  out.push({kind:'roof',x:o.x,y:o.y,z:(o.z||g(o.x,o.y))+o.h,len:wall?long*.8:Math.min(2.5,long*.6),ang:o.w>=o.d?0:Math.PI/2,object:o.id});
 }
 for(const t of this.trees||[]){
  if(t.felled||!(t.h>5)||r()>.4)continue;
  if(this.birdNearFire(t.x,t.y,10))continue;
  out.push({kind:'tree',x:t.x,y:t.y,z:g(t.x,t.y)+Math.max(t.crownZ+t.crownR*.9,t.h*.75),len:Math.max(1.5,t.crownR*1.4),ang:r()*6.283,tree:t.id});
 }
 const Pw=this.power;
 if(Pw&&Pw.spans)for(const s of Pw.spans){
  const a=Pw.nodes[s.a],b=Pw.nodes[s.b];
  if(!a||!b||a.kind!=='pole'||b.kind!=='pole'||s.underground||s.cut||a.cut||b.cut||r()>.5)continue;
  const t=.25+r()*.5;
  /* (The grid 7.303) on the network as built, on its top conductor where the battle hangs it (power-grid.ts gridWireAt) */
  if(Pw.mvOrder&&this.gridWires&&this.gridWires(s)){
   if(s.c==='lv'?b.lvCut:false)continue;
   const q=this.gridWireAt(s,this.gridWires(s).n-1,t,[0,0,0]);
   out.push({kind:'wire',x:q[0],y:q[1],z:q[2],len:Math.hypot(b.x-a.x,b.y-a.y)*.4,ang:CinderDMath.atan2(b.y-a.y,b.x-a.x),span:[s.a,s.b],t});
   continue;
  }
  const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,za=g(a.x,a.y)+(a.z||7.5)-.25,zb=g(b.x,b.y)+(b.z||7.5)-.25;
  out.push({kind:'wire',x,y,z:za+(zb-za)*t-4*t*(1-t)*.75,len:Math.hypot(b.x-a.x,b.y-a.y)*.4,ang:CinderDMath.atan2(b.y-a.y,b.x-a.x),span:[s.a,s.b],t});
 }
 /* Ground: tried at random, kept only where some kind could stand; each spot says which kinds. */
 for(let i=0;i<40;i++){
  const x=8+r()*(this.map.w-16),y=8+r()*(this.map.h-16);
  if(!this.birdGroundOk(x,y,null,1.5))continue;
  const open=this.birdGroundOk(x,y,{open:true},1.5),field=open||this.birdGroundOk(x,y,{fields:true},1.5);
  const shore=!this.shore||this.birdGroundOk(x,y,{shore:true},1.5);
  out.push({kind:'ground',x,y,z:g(x,y),len:3,ang:r()*6.283,open,field,shore});
 }
 return out;
};
/* Whether a perch suits this kind of bird. */
P.birdPerchSuits=function(p     ,K     ){
 if(!K.perch.includes(p.kind))return false;
 if(p.kind!=='ground')return true;
 if(K.open&&!p.open)return false;
 if(K.fields&&!p.field)return false;
 if(K.shore&&!p.shore)return false;
 return true;
};
/* Whether a perch is still there: the building standing, the wall up, the tree unfelled and not burning, the
   span not cut, the ground not on fire. */
P.birdPerchStands=function(p     ){
 if(!p)return false;
 if(p.kind==='wire'){
  const Pw=this.power;if(!Pw||!p.span)return true;
  const s=Pw.spans.find((x     )=>x.a===p.span[0]&&x.b===p.span[1]);
  return !!s&&!s.cut&&!Pw.nodes[s.a]?.cut&&!Pw.nodes[s.b]?.cut;
 }
 if(p.kind==='tree'){const t=(this.trees||[]).find((x     )=>x.id===p.tree);return !!t&&!t.felled&&!this.birdNearFire(t.x,t.y,10);}
 if(p.object!=null){const o=(this.objects||[]).find((x     )=>x.id===p.object);return !!o&&o.hp>0&&!o.editorRemoved&&!o.burning;}
 if(p.building!=null){
  const b=(this.buildings||[]).find((x     )=>x.id===p.building);
  return !!b&&!b.roofless&&!b.ruined&&!this.birdNearFire(b.x,b.y,Math.max(b.w,b.d)/2+6);
 }
 if(p.kind==='ground')return !this.birdNearFire(p.x,p.y,14)&&!(this.waterDepth&&this.waterDepth(p.x,p.y)>.02);
 return true;
};

/* ---- what puts them up -------------------------------------------------------------------------------- */

/* A report or a burst: every flock within earshot that is not already away goes. */
P.birdNoise=function(x     ,y     ,reach     ,why     ){
 if(!this.birds||!this.birds.length)return;
 for(const f of this.birds){
  const d=Math.hypot(f.at.x-x,f.at.y-y);
  if(d<BIRD.quiet+reach)f.lastLoud=this.time;
  if(d>reach||f.state==='FLUSHED'||f.state==='AWAY')continue;
  this.flushBirds(f,{x,y},{kind:'noise',why});
 }
};
P.sound=function(type     ,p     ){
 const r=baseSound.apply(this,arguments);
 if(p&&(type==='rifle'||type==='mg'||type==='cannon'||type==='rocket')){
  const reach=p.suppressor&&type==='rifle'?BIRD.heard.suppressed:BIRD.heard[type];
  this.birdNoise(p.x,p.y,reach,type);
 }
 return r;
};
if(baseBlast)P.blast=function(p     ){
 const r=baseBlast.apply(this,arguments);
 if(p)this.birdNoise(p.x,p.y,BIRD.heard.blast*Math.sqrt(Math.max(.3,p.blastScale||1)),'blast');
 return r;
};
/* Up they go: away from what put them up, climbing. */
P.flushBirds=function(f     ,from     ,by     ){
 const r=this._birdRng||Math.random,K=BIRD.kinds[f.kind];
 const a=CinderDMath.atan2(f.at.y-from.y,f.at.x-from.x)+(r()-.5)*.9;
 f.state='FLUSHED';f.since=this.time;f.flushedAt=this.time;f.flushedBy={...by,x:from.x,y:from.y};
 f.heading=a;f.vel={x:CinderDMath.cos(a)*K.speed*.7,y:CinderDMath.sin(a)*K.speed*.7,z:3.5+r()*2};
 f.alarmAt=null;
 /* Disturbed by a man: round and down again a field away. By gunfire: gone. */
 if(by.kind==='man'){
  /* Round and down a field away — on somewhere a bird of this kind would sit. The ground they come down on
     used to be wherever the arc ended: a floor indoors, a river, the middle of a road (Factions 4.3). */
  f.dest=null;
  const perches=this.birdPerches(r).filter((p     )=>this.birdPerchSuits(p,K));
  for(let tries=0;tries<8&&!f.dest;tries++){
   const d=BIRD.settle[0]+r()*(BIRD.settle[1]-BIRD.settle[0]),b=a+(r()-.5)*(tries<4?.6:2);
   const x=clamp(f.at.x+CinderDMath.cos(b)*d,6,this.map.w-6),y=clamp(f.at.y+CinderDMath.sin(b)*d,6,this.map.h-6);
   const near=perches.filter((p     )=>Math.hypot(p.x-x,p.y-y)<35);
   if(near.length)f.dest={...near[Math.floor(r()*near.length)]};
   else if(K.perch.includes('ground')&&this.birdGroundOk(x,y,K,1.5))f.dest={x,y,z:this.heightAt?this.heightAt(x,y):0,kind:'ground',len:3,ang:r()*6.283};
  }
  this.birdsNoticed(f,by);
  /* Nowhere near that suits them: they go, like a flock put up by a shot. */
 }else f.dest=null;
};
/* Men who see a flock go up that none of them put up look at where it went up from. */
P.birdsNoticed=function(f     ,by     ){
 const team=by.team;
 const seenBy=[];
 for(const u of this.units){
  if(!u.alive||u.zombie||u.vehicle||u.pw||u.team===team||u.mounted)continue;
  if(u.aimTarget!=null)continue;
  const d=Math.hypot(u.x-f.at.x,u.y-f.at.y);
  if(d>BIRD.noticed||d<4)continue;
  if(this.startle){this.startle(u,{x:f.at.x,y:f.at.y},'birds');seenBy.push(u);}
 }
 f.noticedBy=seenBy.length;
 if(seenBy.length&&team!==0&&this.log&&!(this.time-(this._birdLogged??-1e9)<90)){
  this._birdLogged=this.time;
  this.log('BIRDS',BIRD.kinds[f.kind].name.charAt(0).toUpperCase()+BIRD.kinds[f.kind].name.slice(1)+' went up '+this.birdBearing(f)+' with nothing fired: somebody is moving out there.');
 }
 /* The hunters' and the recovery teams' own men (hunters.js, extraction.js): they know when they have done it. */
 const by0=by.unit!=null?this.entity(by.unit):null;
 if(by0&&by0.isOperator&&this.hunt)for(const t of this.hunt.tasks)if(t.open&&t.team.includes(by0.id)&&this.huntSay)
  this.huntSay(t,'Put up '+BIRD.kinds[f.kind].name+' going in'+(seenBy.length?' — and they were seen to go':'')+'. Down, and still.');
};
P.birdBearing=function(f     ){
 const fx=this.map.w/2,fy=this.map.h/2,a=CinderDMath.atan2(f.at.y-fy,f.at.x-fx);
 const names=['in the east','in the south-east','in the south','in the south-west','in the west','in the north-west','in the north','in the north-east'];
 return names[((Math.round(a/(Math.PI/4))%8)+8)%8];
};

/* ---- every step --------------------------------------------------------------------------------------- */

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.birds||!this.birds.length)return;
 const think=this.time>=(this._birdThink||0);
 if(think)this._birdThink=this.time+BIRD.think;
 for(const f of this.birds)this.stepFlock(f,dt,think);
};
P.stepFlock=function(f     ,dt     ,think     ){
 const K=BIRD.kinds[f.kind],r=this._birdRng;
 if(f.state==='PERCHED'||f.state==='FEEDING'){
  if(f.alarmAt!=null&&this.time>=f.alarmAt.go){this.flushBirds(f,f.alarmAt.from,f.alarmAt.by);return;}
  if(!think||f.alarmAt)return;
  /* The perch gone from under them — the span cut, the tree down, the roof burning — or fire near: up. */
  if(this.time>=(f.standCheck||0)){
   f.standCheck=this.time+2;
   if(!this.birdPerchStands(f.perch||f.home)||this.birdNearFire(f.at.x,f.at.y,12)){
    f.lastLoud=this.time;this.flushBirds(f,{x:f.at.x+(r()-.5),y:f.at.y+(r()-.5)},{kind:'noise',why:'perch'});return;
   }
  }
  /* Anybody coming too near. */
  let worst=null,wk=0;
  for(const u of this.units){
   if(!u.alive||u.zombie&&u.zombie==='crawler'||u.mounted||u.editorRemoved)continue;
   const d=Math.hypot(u.x-f.at.x,u.y-f.at.y);if(d>K.fid*BIRD.man.sprint+5)continue;
   const moving=u._speed>.3||!!(u.path&&u.path.length);
   const pace=u.posture==='prone'?BIRD.man.prone:u.posture==='crouch'?BIRD.man.crouch:(BIRD.man[u.pace]||1);
   const reach=K.fid*pace*(moving?1:.55)*(f.state==='PERCHED'&&f.home.z-(this.heightAt?this.heightAt(f.at.x,f.at.y):0)>4?.7:1);
   if(d<reach&&reach/d>wk){wk=reach/d;worst=u;}
  }
  for(const v of this.vehicles||[]){
   if(!v.alive&&!(v.hp>0)||v.editorRemoved||v.departed)continue;
   const d=Math.hypot(v.x-f.at.x,v.y-f.at.y),reach=K.fid*BIRD.man.vehicle*((v.speed||0)>.5?1:.4);
   if(d<reach&&reach/d>wk){wk=reach/d;worst=v;}
  }
  if(worst){
   const by={kind:'man',team:worst.team,unit:worst.vehicle?null:worst.id,vehicle:!!worst.vehicle};
   /* A man close and coming: they go at once; further, an alarm call first. */
   const wait=wk>1.8?0:BIRD.alarm[0]+r()*(BIRD.alarm[1]-BIRD.alarm[0]);
   if(!wait)this.flushBirds(f,{x:worst.x,y:worst.y},by);
   else f.alarmAt={go:this.time+wait,from:{x:worst.x,y:worst.y},by,at:this.time};
  }
  return;
 }
 if(f.state==='FLUSHED'||f.state==='RETURNING'||f.state==='SETTLING'){
  const T=f.dest;
  if(f.state==='FLUSHED'&&!T){
   /* Gone: away until it has been quiet a long while. */
   f.vel.z=Math.max(0,f.vel.z-dt*1.2);
   f.at.x+=f.vel.x*dt;f.at.y+=f.vel.y*dt;f.at.z+=f.vel.z*dt;
   if(this.time-f.since>6&&(f.at.x<-80||f.at.y<-80||f.at.x>this.map.w+80||f.at.y>this.map.h+80||this.time-f.since>25)){
    f.state='AWAY';f.since=this.time;f.until=this.time+K.back[0]+r()*(K.back[1]-K.back[0]);
   }
   return;
  }
  const dest=T||f.home;
  const dx=dest.x-f.at.x,dy=dest.y-f.at.y,d=Math.hypot(dx,dy);
  const climb=f.state==='FLUSHED'&&this.time-f.since<2.5;
  if(!climb&&f.state==='FLUSHED')f.state='SETTLING';
  const g=this.heightAt?this.heightAt(f.at.x,f.at.y):0;
  const cruise=Math.max(dest.z,g)+(d>25?14:d*.5);
  const sp=K.speed*(d<20?Math.max(.25,d/20):1);
  const want={x:dx/(d||1)*sp,y:dy/(d||1)*sp,z:climb?4:clamp((cruise-f.at.z)*.8,-4,4)};
  const k=Math.min(1,dt*(climb?.6:1.4));
  f.vel.x+=(want.x-f.vel.x)*k;f.vel.y+=(want.y-f.vel.y)*k;f.vel.z+=(want.z-f.vel.z)*k;
  f.at.x+=f.vel.x*dt;f.at.y+=f.vel.y*dt;f.at.z+=f.vel.z*dt;
  if(Math.hypot(f.vel.x,f.vel.y)>1)f.heading=CinderDMath.atan2(f.vel.y,f.vel.x);
  if(!climb&&d<1.2&&Math.abs(f.at.z-dest.z)<1.5){
   f.at={x:dest.x,y:dest.y,z:dest.z};f.vel={x:0,y:0,z:0};
   f.state=dest.kind==='ground'?'FEEDING':'PERCHED';f.since=this.time;f.dest=null;
   if(T)f.perch={...T};else f.perch=null;
  }
  return;
 }
 if(f.state==='AWAY'){
  /* Back when it has been quiet round home long enough — from the side they went. */
  if(this.time<f.until)return;
  if(this.time-f.lastLoud<(K.back[0]*.6))return;
  if(!this.birdPerchStands(f.home)){
   const near=this.birdPerches(r).filter((p     )=>this.birdPerchSuits(p,K)).sort((p     ,q     )=>Math.hypot(p.x-f.home.x,p.y-f.home.y)-Math.hypot(q.x-f.home.x,q.y-f.home.y))[0];
   if(!near){f.until=this.time+K.back[0];return;}
   f.home={...near};
  }
  f.state='RETURNING';f.since=this.time;f.dest=null;f.perch=null;
  const a=f.heading,far=Math.max(this.map.w,this.map.h)*.6;
  f.at={x:f.home.x+CinderDMath.cos(a)*far,y:f.home.y+CinderDMath.sin(a)*far,z:(this.heightAt?this.heightAt(f.home.x,f.home.y):0)+30};
  f.at.x=clamp(f.at.x,-60,this.map.w+60);f.at.y=clamp(f.at.y,-60,this.map.h+60);
 }
};
/* For the interface and the tests. */
P.birdsReport=function(){
 const out     ={flocks:0,birds:0,up:0,away:0,place:this.birdPlace?this.birdPlace():null,kinds:{}};
 for(const f of this.birds||[]){
  out.flocks++;out.birds+=f.n;out.kinds[f.kind]=(out.kinds[f.kind]||0)+f.n;
  if(f.state==='AWAY')out.away+=f.n;else if(f.state!=='PERCHED'&&f.state!=='FEEDING')out.up+=f.n;
 }
 return out;
};
})();
