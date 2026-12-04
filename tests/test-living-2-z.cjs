/* Stage 2 (Z1a, Z1b) — the infected as a population: the packed store, its handles, its timer, and the men in the crowd
   (z-store.js, z-access.js's backend; STAGE2-PLAN §4.1-§4.6, §4.11, §10).

   Z1a's checks open the store beside real battles (sim.zOpen) with rows of their own making, the battle's own infected
   kept as units (legacy(): the store opens in no battle while they run): the handles, compaction and the dead, growth
   by re-layout, the questions of the accessors, the walk raster, the think cadence, touches and reaches, the one writer
   of heading, men pushed back by mass share and not pillars, and what a dormant row costs against a unit. Z1b's take
   real outbreak battles whose infected are rows: none ever in this.units, no array an id of theirs could stretch, the
   pure-view rule over a battle, their own minds on their own timer, reaching men. Shape and direction over several
   seeds, by majority; time only relatively, in one process. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,P=S.prototype,D=globalThis.CinderDMath;
const Zs=globalThis.CinderZSchema,ZST=globalThis.CinderZStore;
const {ci,ki,FLAG}=Zs;
const MODEL=S.zStoreModel;
S.cores.debug=true;
const tests=[];let n=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
/* Z1a's scenes: the battle's own infected stay units, and a store is only what the test opens beside them. */
const legacy=f=>()=>{const was=MODEL.opensInBattle;MODEL.opensInBattle=false;try{return f();}finally{MODEL.opensInBattle=was;}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function outbreak(mission,men,seed,tod){
 const M=S.outbreakModel.missions[mission];men=men||M.men[2];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission,men},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:tod||M.tod,
  weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,
  compactLayout:'',landingPrep:{},factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);return s;
}
function siege(seed){
 S.settings={aiProfile:'tactical',mode:'survival',scenario:'none',squads:4,mapSize:240,timeOfDay:'day',weather:'seeded',lighting:'natural',
  environment:'barren',survivors:6,waves:10,biome:'auto',country:'auto',armour:'auto',transport:'seeded',fireSupport:'none',
  obstacles:'none',drones:1,factions:['coalition','federation']};
 const s=new S(seed);s.setAutoplay(true);return s;
}
const run=(s,secs,each)=>{const end=s.time+secs;while(s.time<end-1e-9&&!s.result){s.step(1/30);if(each)each(s);}return s;};
/* An open place: a w x h box with nothing a body would stand against (fixedAt's rule at 0.4 m, every 0.5 m). */
function openBox(s,w,h,from){
 const W=s.map.w,H=s.map.h,xs=[],ys=[];
 for(let x=6;x<=W-w-6;x+=3)xs.push(x);for(let y=6;y<=H-h-6;y+=3)ys.push(y);
 const nx=xs.length,ny=ys.length,off=Math.floor((from||0)*7.31)%Math.max(1,nx*ny);
 for(let k=0;k<nx*ny;k++){
  const q=(k+off)%(nx*ny),x0=xs[q%nx],y0=ys[Math.floor(q/nx)];
  let ok=true;
  for(let x=x0;x<=x0+w&&ok;x+=1)for(let y=y0;y<=y0+h&&ok;y+=1)if(s.blocked(x,y,.7))ok=false;
  if(ok)return{x:x0,y:y0};
 }
 return null;
}
const zids=Z=>{const c=Z.c,out=[];for(let i=0;i<Z.n;i++)out.push(c.zid[i]);return out;};
/* Everything a battle is, as numbers: every unit's place, health and life, the clock, and the store. */
function battleDigest(s){
 let h=0x811c9dc5;const mix=v=>{const b=new Float64Array([v]),u=new Uint32Array(b.buffer);h=Math.imul(h^u[0],0x01000193);h=Math.imul(h^u[1],0x01000193);};
 for(const u of s.units){mix(u.x);mix(u.y);mix(u.hp||0);mix(u.alive?1:0);}
 mix(s.time);if(s.Z)mix(s.Z.digest());
 return h>>>0;
}

test('Rows and their handles: ids above 2^24 that entity finds, columns behind the fields, and nobody in this.units',legacy(()=>{
 const s=outbreak('hold',20,1,'day'),Z=s.zOpen({rows:100});
 const c0=s.outbreak.relay,box=openBox(s,20,20,1);assert(box,'an open place');
 const rows=[];for(let i=0;i<60;i++)rows.push(Z.add({x:box.x+1+(i%8)*2.4,y:box.y+1+Math.floor(i/8)*2.4,kind:i%5===0?'runner':'walker',E:.5,target:{x:c0.x,y:c0.y}}));
 assert.equal(Z.n,60);assert.deepEqual(rows,[...Array(60).keys()],'rows in the order added');
 assert.equal(Z.handlesMade,0,'adding makes no handle');
 const h=Z.handle(7),id=h.id;
 assert(id>=S.Z_BASE&&typeof id==='number','an id at or above 2^24');
 assert.equal(s.entity(id),h,'entity finds it');assert.equal(s.unitById(id),h,'and unitById');assert.equal(s.zEntity(id),h);
 assert.equal(Z.handle(7),h,'one handle a row, kept');
 /* drawing makes none */
 const made=Z.handlesMade,out={};for(let i=0;i<Z.n;i++)Z.drawRow(i,out);
 assert.equal(Z.handlesMade,made,'drawRow makes no handle');Z.drawRow(7,out);assert.equal(out.h,h,'and hands the one there is');
 Z.drawRow(8,out);assert.equal(out.h,null);

 assert.equal(h.x,Z.c.x[7]);assert.equal(h.zombie,'walker');assert.equal(h.team,1);assert(h.alive);
 assert.equal(Z.handle(5).zombie,'runner');
 h.x=h.x+1;assert.equal(Z.c.x[7],h.x,'a write is the column');
 h.path=[{x:3,y:4}];assert(Z.c.flag[7]&FLAG.DESIRE);assert.deepEqual(h.path,[{x:3,y:4}],'the path is its desire');
 h.path=[];assert(!(Z.c.flag[7]&FLAG.DESIRE),'an empty path stops it');
 h.angle=1;assert(Z.c.flag[7]&FLAG.LOOK,'a facing is a wish: its look');assert(Math.abs(Z.c.lx[7]-D.cos(1))<1e-6);
 h.posture='prone';assert(Z.c.flag[7]&FLAG.LOW);h.posture='stand';assert(!(Z.c.flag[7]&FLAG.LOW));
 /* the accessors */
 const all=s.infectedAll();assert(all.includes(h)&&all.filter(u=>u.isRow).length===60,'infectedAll holds the rows');
 assert.equal(s.infectedCount(),s.units.filter(u=>u.zombie&&u.alive&&!u.editorRemoved).length+60);
 let near=[];s.forInfectedNear(h.x,h.y,3,z=>near.push(z));assert(near.includes(h),'forInfectedNear finds it');
 assert(near.every(z=>Math.abs(z.x-h.x)<=3+16+2+1e-9),'from the squares near it');
 const along=s.infectedAlong(h.x-5,h.y,h.x+5,h.y,1,[]);assert(along.includes(h),'a round\'s segment through it finds it');
 let inb=[];s.infectedInBlast(h.x,h.y,4,z=>inb.push(z));assert(inb.includes(h),'a burst over it finds it');
 const man=s.units.find(u=>u.alive&&!u.zombie);assert(s.perceptionCandidates(man).includes(h),'a man may see it');
 /* a battle with the store: no row is ever in this.units, nor read from it by an id above 2^24 */
 Z.thinker=function(z){const m=man;if(m.alive)this.hordeSteer(z,m.x,m.y,.7);};
 let bad=0;run(s,8,()=>{for(const u of s.units)if(u.isRow||u.id>=S.Z_BASE)bad++;});
 assert.equal(bad,0,'nobody in this.units is a row');
}));

test('Compaction keeps row order; the dead go to Z.dead with their handles frozen; entity still finds them; the gone are gone',legacy(()=>{
 const s=outbreak('hold',20,2,'day'),Z=s.zOpen(),box=openBox(s,24,24,2);
 for(let i=0;i<80;i++)Z.add({x:box.x+1+(i%10)*2.2,y:box.y+1+Math.floor(i/10)*2.2});
 Z.thinker=()=>{};
 const h3=Z.handle(3),h40=Z.handle(40),h41=Z.handle(41),id3=h3.id,x3=h3.x;
 h3.alive=false;Z.kill(10);Z.remove(20,'county');
 assert.equal(Z.n,80,'nothing leaves until the barrier');assert(!h3.alive&&h3.x===x3,'dead, where it fell');
 run(s,1.2);
 assert.equal(Z.n,77,'the dead and the gone are compacted away');
 const z=zids(Z);assert(z.every((v,i)=>!i||v>z[i-1]),'rows stay in zid order (the order they came in)');
 assert(!z.includes(3)&&!z.includes(10)&&!z.includes(20));
 assert.equal(h40.r,Z.rowOf(40));assert.equal(Z.handle(h40.r),h40,'a moved row keeps its handle');assert.equal(h41.r,h40.r+1);
 assert.equal(Z.dead.length,2,'two bodies');
 const d3=Z.dead.find(d=>d.zid===3);assert(d3&&d3.h===h3&&d3.x===x3,'its record holds the handle and where it fell');
 assert.equal(h3.r,-1);assert.equal(h3.x,x3,'the handle is frozen at its record');assert(!h3.alive);
 assert.equal(s.entity(id3),h3,'entity still finds a dead one');
 const d10=s.entity(S.Z_BASE+10);assert(d10&&!d10.alive&&d10.x===Z.dead.find(d=>d.zid===10).x,'one that never had a handle gets one from its record');
 assert.equal(s.entity(S.Z_BASE+20),undefined,'the gone are nobody\'s');
}));

test('Growth by re-layout: a store started at 64 rows and 4 men grows between steps and fights the same battle',legacy(()=>{
 const make=caps=>{
  const s=outbreak('hold',20,3,'day'),Z=s.zOpen({caps});const box=openBox(s,30,30,3);const man=s.units.find(u=>u.alive&&!u.zombie);
  Z.thinker=function(z){if(man.alive)this.hordeSteer(z,man.x,man.y,.7);};
  let k=0;const add=m=>{for(let i=0;i<m;i++,k++)Z.add({x:box.x+1+(k%14)*2,y:box.y+1+Math.floor(k/14)%14*2,E:.5,target:{x:man.x,y:man.y},mode:'ALERT'});};
  add(40);run(s,2);add(150);run(s,2);add(150);run(s,3);
  return{d:battleDigest(s),relayouts:S.cores.stats.zcrowd.relayouts,room:S.cores.stats.zcrowd.room,cap:Z.cap};
 };
 const small=make({rows:64,men:4}),large=make({rows:2048,men:256});
 console.log('  started at 64 rows: '+small.relayouts+' re-layouts to '+small.cap+'; started at 2,048: '+large.relayouts);
 assert(small.relayouts>0,'it grew');assert.equal(small.room,0,'no list was ever full');assert.equal(large.room,0);
 assert.equal(small.d,large.d,'the same battle');
}));

test('The pure-view rule: a handle for every row every step fights the same battle',legacy(()=>{
 const make=force=>{
  MODEL.forceHandles=force;
  const s=outbreak('hold',20,4,'day'),Z=s.zOpen(),box=openBox(s,24,24,4);const men=s.units.filter(u=>u.alive&&!u.zombie);
  Z.thinker=function(z,dt,dormant){const m=men[z.zid%men.length];if(m.alive&&!dormant)this.hordeSteer(z,m.x,m.y,Math.min(1,Math.max(0,(dist(z,m)-4)/12)));};
  for(let i=0;i<150;i++)Z.add({x:box.x+1+(i%12)*2,y:box.y+1+Math.floor(i/12)*1.8,E:i%3?.5:0,target:i%3?{x:men[0].x,y:men[0].y}:null,mode:i%3?'ALERT':null});
  run(s,10);
  const r={d:battleDigest(s),h:Z.handlesMade};MODEL.forceHandles=false;return r;
 };
 const lazy=make(false),forced=make(true);
 assert(forced.h>=lazy.h,'every row had its handle from the first step');
 assert.equal(forced.d,lazy.d,'and nothing a battle reads changed');
}));

test('The walk raster: fixedAt\'s rule at every cell, patched where the ground changes; no row ever stands in it',legacy(()=>{
 const s=outbreak('hold',20,5,'day'),Z=s.zOpen(),c=Z.c,rgw=c.ctrl[ci.rgw],rgh=c.ctrl[ci.rgh];
 let bad=0,blocked=0;for(let k=0;k<4000;k++){const cx=(k*7919)%rgw,cy=(k*104729)%rgh,b=ZST.walkBlocked(s,(cx+.5)*.5,(cy+.5)*.5);if(b)blocked++;if((c.blk[cy*rgw+cx]!==0)!==b)bad++;}
 assert.equal(bad,0,'every cell is the rule\'s');assert(blocked>100,'there are walls ('+blocked+' of 4000 cells)');
 /* a piece of cover destroyed: its cells open at the next step */
 const o=s.solids().find(o=>o.hp>0&&(o.z||0)<1.8&&o.w>1&&o.d>.4&&o.w<6&&o.material!=='concrete'&&!o.fixture&&o.x>10&&o.y>10&&o.x<s.map.w-10&&o.y<s.map.h-10);
 assert(o,'a piece to break');
 const cx=Math.floor(o.x/.5),cy=Math.floor(o.y/.5);assert(c.blk[cy*rgw+cx],'its cell was blocked');
 o.hp=0;if(s.requestGridRebuild)s.requestGridRebuild();else s.rebuildSpatial();
 run(s,.2);
 assert.equal(Z.c.blk[cy*rgw+cx],ZST.walkBlocked(s,(cx+.5)*.5,(cy+.5)*.5)?1:0,'patched to the rule after the edit');
 /* rows pressed on a man through the streets never stand in a wall */
 const man=s.units.find(u=>u.alive&&!u.zombie);
 for(let i=0;i<300;i++){const a=i*2.399,d=12+(i%20)*1.5;const x=man.x+Math.cos(a)*d,y=man.y+Math.sin(a)*d;if(x>3&&y>3&&x<s.map.w-3&&y<s.map.h-3&&!ZST.walkBlocked(s,x,y))Z.add({x,y,E:.6,mode:'ALERT',target:{x:man.x,y:man.y}});}
 Z.thinker=function(z){if(man.alive)this.hordeSteer(z,man.x,man.y,.7);};
 let inWall=0;run(s,10,()=>{const c=Z.c;for(let i=0;i<Z.n;i++){if(!(c.flag[i]&FLAG.ON))continue;const cx=Math.floor(c.x[i]/.5),cy=Math.floor(c.y[i]/.5);if(c.blk[cy*rgw+cx])inWall++;}});
 assert.equal(inWall,0,'no row in a wall at any step');
}));

test('The timer: awake rows think every 0.35-0.5 s on their own dice, dormant rows once a second; a touched row is woken',legacy(()=>{
 const s=outbreak('hold',20,6,'day'),Z=s.zOpen(),box=openBox(s,20,20,6);
 for(let i=0;i<60;i++)Z.add({x:box.x+1+(i%8)*2.4,y:box.y+1+Math.floor(i/8)*2.4,E:i<30?.6:0,mode:i<30?'ALERT':null,target:i<30?{x:box.x,y:box.y}:null});
 const at=new Map();
 Z.thinker=function(z,dt,dormant){const l=at.get(z.zid)||at.set(z.zid,[]).get(z.zid);l.push({t:this.time,dormant});};
 run(s,12);
 const awake=[],dorm=[];
 for(const [zid,l] of at)for(let k=1;k<l.length;k++)(zid<30?awake:dorm).push(l[k].t-l[k-1].t);
 const dt=1/30;
 assert(awake.length>500,'the awake think ('+awake.length+')');
 assert(awake.every(g=>g>=.35-dt-1e-9&&g<=.5+dt+1e-9),'every 0.35-0.5 s: '+Math.min(...awake).toFixed(3)+'..'+Math.max(...awake).toFixed(3));
 const mean=awake.reduce((a,b)=>a+b,0)/awake.length;assert(mean>.39&&mean<.46,'a mean near 0.425 s ('+mean.toFixed(3)+')');
 assert(dorm.length>200&&dorm.every(g=>Math.abs(g-1)<dt+1e-6),'the dormant once a second');
 /* a man walked into a dormant row wakes it in the same step */
 const man=s.units.find(u=>u.alive&&!u.zombie),r=29+1;
 const c=Z.c;man.x=c.x[r]+.3;man.y=c.y[r];s.menMoved(man);
 assert(!(c.flag[r]&FLAG.AWAKE));
 s.step(1/30);
 const t=Z.touched.get(Z.c.zid[Z.rowOf(30)]);
 assert(t&&t.man===man.id&&t.t===s.time-1/30,'the contact is a touch on the row');
 assert(Z.c.flag[Z.rowOf(30)]&FLAG.AWAKE,'and wakes it');
}));

test('One writer of heading: over a minute of steering, looking and steps, only the body phase changes it',legacy(()=>{
 MODEL.watchHeading=true;const w0=MODEL.stats.headingWrites;
 const s=outbreak('hold',20,7,'day'),Z=s.zOpen(),box=openBox(s,24,24,7);const men=s.units.filter(u=>u.alive&&!u.zombie);
 for(let i=0;i<120;i++)Z.add({x:box.x+1+(i%11)*2,y:box.y+1+Math.floor(i/11)*2,E:.5,mode:'ALERT',target:{x:men[0].x,y:men[0].y}});
 Z.thinker=function(z,dt){const m=men[z.zid%men.length];if(!m.alive)return;if(z.zid%4===0){z.path=[];z.angle=D.atan2(m.y-z.y,m.x-z.x);}else this.hordeSteer(z,m.x,m.y,.7);};
 /* a row standing with a look faces it */
 let faced=0,looked=0,alive=0;
 run(s,3);
 {const c=Z.c;for(let i=0;i<Z.n;i++){if(c.flag[i]&FLAG.ON)alive++;if(!(c.flag[i]&FLAG.LOOK)||Math.hypot(c.vx[i],c.vy[i])>.1)continue;looked++;if(Math.abs(c.hx[i]*c.lx[i]+c.hy[i]*c.ly[i]-Math.hypot(c.lx[i],c.ly[i]))<1e-4)faced++;}}
 assert(looked>3&&faced===looked,'standing, they face their look ('+faced+'/'+looked+' of '+alive+')');
 run(s,57);
 MODEL.watchHeading=false;
 assert.equal(MODEL.stats.headingWrites-w0,0,'nothing wrote a heading between the body\'s steps');
}));

test('Reach: every reach of the infected for a man goes through P.zReach, and it is the same exchange',()=>{
 /* Hands 6.4: with the contact engine on (S.meleeModel) the reach's answer is grapple.js's lurch and grip (P.zGrab),
    not the old exchange (melee.md D-S2-12: zReach's Stage 2 body is the old exchange until M1 replaces it); one answer
    a reach either way, and none around it */
 let reach=0,viaReach=0,direct=0;
 for(const make of [()=>siege(3),()=>outbreak('hold',20,3,'day')]){
  const s=make();
  const zr=s.zReach,ma=s.meleeAttack,zg=s.zGrab;let inReach=false;
  s.zReach=function(h,man,ev){reach++;inReach=true;try{return zr.call(this,h,man,ev);}finally{inReach=false;}};
  s.meleeAttack=function(a,b){if(a&&a.zombie){if(inReach)viaReach++;else direct++;}return ma.call(this,a,b);};
  if(zg)s.zGrab=function(h,man){if(inReach)viaReach++;else direct++;return zg.call(this,h,man);};
  /* a few hunting at arm's length of a man, so the exchange comes at once */
  const men=s.units.filter(u=>u.alive&&!u.zombie&&u.team===0);
  for(let k=0;k<6;k++){const m=men[k%men.length],a=k*1.1;const u=s.spawnInfected({x:m.x+Math.cos(a)*1.2,y:m.y+Math.sin(a)*1.2},'walker','HUNT');if(u.zs){u.zs.E=1;u.zs.Et=s.time;}}
  run(s,20);
 }
 console.log('  the siege and the relay, 20 s each: '+reach+' reaches, '+viaReach+' exchanges through zReach, '+direct+' around it');
 assert(reach>0,'they reached');assert.equal(direct,0,'none around it');assert.equal(viaReach,reach,'each reach one exchange');
});

/* ---- the men in the crowd (D-S2-16) ---------------------------------------------------------------------------------- */
/* A man ordered at a walk across an open place, through a standing pack of 200 bodies (4.5 m in radius, centred 9 m ahead
   and 1.2 m to one side of his line, so he wades through it off its middle, as a man would meet a real one):
   as units (the Stage 1 crowding pass), as rows of the store, or with nothing there (his free walk). Nobody fires
   (hold), nothing else is near. */
function packScene(seed,mode){
 const s=outbreak('hold',20,seed,'day');
 const clear=()=>{for(const u of s.units)if(u.zombie&&!u.editorRemoved&&!u._ours){u.alive=false;u.dead=false;u.editorRemoved=true;}};
 clear();s.setAutoplay(false);
 const men=s.units.filter(u=>u.alive&&!u.zombie);for(const u of men){u.roe='hold';u.roeOrder='hold';}
 const box=openBox(s,30,12,seed*11);if(!box)return null;
 const man=men[0],p0={x:box.x+1,y:box.y+6},p1={x:box.x+29,y:box.y+6};
 man.x=p0.x;man.y=p0.y;man.path=[];man.stanceOrder='stand';s.menMoved(man);
 for(const u of men)if(u!==man&&dist(u,p0)<40){u.x=Math.min(s.map.w-3,u.x+45);s.menMoved(u);}   // the rest stand off
 const pack=[];
 for(let i=0;pack.length<200&&i<2000;i++){const a=i*2.39996,d=Math.sqrt(i/200)*4.5;const q={x:p0.x+9+Math.cos(a)*d,y:p0.y+1.2+Math.sin(a)*d};if(q.y<box.y+.5||q.y>box.y+11.5)continue;pack.push(q);}
 let Z=null;
 if(mode==='rows'){Z=s.zOpen({rows:pack.length});Z.thinker=()=>{};for(const q of pack)Z.add({x:q.x,y:q.y});}
 else if(mode==='units')for(const q of pack){const u=s.spawnInfected(q,'walker','IDLE');u.think=1e9;u._ours=true;u.x=q.x;u.y=q.y;}
 if(s.setPace)s.setPace([man.id],'walk');
 s.command([man.id],'move',p1);
 return{s,man,p0,p1,Z,clear};
}
function walkThrough(seed,mode,secs){
 const sc=packScene(seed,mode);if(!sc)return null;
 const {s,man,p0}=sc;let inWall=0,inPack=0,packSteps=0;const traj=[];
 for(let k=0;k<secs*30&&!s.result;k++){
  const x=man.x;s.step(1/30);sc.clear();man.roe='hold';
  traj.push([man.x,man.y]);if(s.blocked(man.x,man.y,.2))inWall++;
  if(man.x>p0.x+4.5&&man.x<p0.x+13.5){inPack+=man.x-x;packSteps++;}
 }
 return{progress:man.x-p0.x,traj,inWall,packSpeed:packSteps?inPack/(packSteps/30):null};
}
/* how far from his free path he was put: at each place he reached, the free walk's nearest point across */
function offPath(r,f){let m=0;for(const [x,y] of r.traj){let best=null,bd=Infinity;for(const q of f.traj){const d=Math.abs(q[0]-x);if(d<bd){bd=d;best=q;}}if(best&&bd<.3)m=Math.max(m,Math.abs(y-best[1]));}return m;}
test('Men are not pillars: a man wading into a pack of 200 is slowed and shouldered aside, and gets no further than through units',legacy(()=>{
 const res=[];
 for(const seed of [1,2,3,4,5,6]){
  const f=walkThrough(seed,'free',10),u=walkThrough(seed,'units',10),r=walkThrough(seed,'rows',10);if(!f||!u||!r)continue;
  res.push({seed,free:+(f.progress/10).toFixed(2),units:+u.progress.toFixed(2),rows:+r.progress.toFixed(2),freeDist:+f.progress.toFixed(2),
   packSpeed:r.packSpeed!=null?+r.packSpeed.toFixed(2):null,unitsPackSpeed:u.packSpeed!=null?+u.packSpeed.toFixed(2):null,off:+offPath(r,f).toFixed(2),inWall:r.inWall});
 }
 console.log('  '+JSON.stringify(res));
 assert(res.length>=5,'scenes found');
 const maj=f=>res.filter(f).length>res.length/2;
 assert(maj(r=>r.rows<=r.units+.05),'no further through rows than through units, by majority');
 assert(maj(r=>r.packSpeed!=null&&r.packSpeed<.5*r.free),'in the pack under half his free walk');
 /* (4 cm: with bodies, physique.js, he and the pack are each their own weight; 5-8 cm, where the standard men gave 5-7) */
 assert(maj(r=>r.off>.04),'shouldered off his line (he keeps it by stepping, and pushes the standing aside)');
 assert(res.every(r=>r.inWall===0),'never pushed into a wall');
}));
test('A man standing while fifty walk past him is moved by them',legacy(()=>{
 const moved=[];
 for(const seed of [1,2,3]){
  const s=outbreak('hold',20,seed,'day');
  for(const u of s.units)if(u.zombie){u.alive=false;u.editorRemoved=true;}
  s.setAutoplay(false);const men=s.units.filter(u=>u.alive&&!u.zombie);for(const u of men){u.roe='hold';u.roeOrder='hold';}
  const box=openBox(s,30,12,seed*7);const man=men[0];man.x=box.x+15;man.y=box.y+6;man.path=[];s.menMoved(man);
  for(const u of men)if(u!==man&&dist(u,man)<30){u.x=Math.min(s.map.w-3,u.x+40);s.menMoved(u);}
  const Z=s.zOpen();Z.thinker=()=>{};
  for(let i=0;i<50;i++)Z.add({x:box.x+1+(i%5)*1.1,y:box.y+3.5+Math.floor(i/5)*.55,target:{x:box.x+29,y:box.y+6+(i%5-2)*.4},E:.5,mode:'ALERT',drift:.5});
  const at={x:man.x,y:man.y};let inWall=0;
  /* every man-row contact the step listed is a touch on that row, in the same step */
  let listed=0,untouched=0;
  run(s,14,()=>{for(const u of s.units)if(u.zombie&&u.alive)u.editorRemoved=true;if(s.blocked(man.x,man.y,.2))inWall++;
   const c=Z.c,nct=c.ctrl[ci.nct],t0=s.time-1/30;
   for(let q=0;q<nct;q++){listed++;const t=Z.touched.get(c.zid[c.crow[q]]);if(!t||Math.abs(t.t-t0)>1e-9)untouched++;}});
  assert(listed>0&&untouched===0,'every contact a touch in its step ('+listed+' listed, '+untouched+' not)');
  moved.push({seed,moved:+dist(man,at).toFixed(2),inWall});
 }
 console.log('  '+JSON.stringify(moved));
 assert(moved.filter(m=>m.moved>.2).length>=2,'they move him');
 assert(moved.every(m=>m.inWall===0),'never into a wall');
}));

test('Cost, relative in one process: a dormant row\'s own work (its body, its lane, its place in the store) is under a tenth of a dormant unit',legacy(()=>{
 const now=()=>Number(process.hrtime.bigint())/1e6;
 const scene=(kind,N)=>{
  const s=outbreak('hold',20,8,'night');s.setAutoplay(false);
  for(const u of s.units)if(u.zombie){u.alive=false;u.editorRemoved=true;}
  for(const u of s.units)if(!u.zombie){u.roe='hold';}
  const box=openBox(s,60,60,8)||{x:20,y:20};
  const T={step:0,store:0,eyes:0};
  if(kind==='rows'){const Z=s.zOpen({rows:N});Z.thinker=()=>{};for(let i=0;i<N;i++)Z.add({x:box.x+1+(i%30)*2,y:box.y+1+Math.floor(i/30)*2});
   const st=Z.step;Z.step=function(dt){const t0=now();try{return st.call(this,dt);}finally{T.store+=now()-t0;}};}
  else if(kind==='units')for(let i=0;i<N;i++){const u=s.spawnInfected({x:box.x+1+(i%30)*2,y:box.y+1+Math.floor(i/30)*2},'walker','IDLE');u.x=box.x+1+(i%30)*2;u.y=box.y+1+Math.floor(i/30)*2;}
  const pc=s.perceive;s.perceive=function(u){const t0=now();try{return pc.call(this,u);}finally{T.eyes+=now()-t0;}};
  for(let k=0;k<30;k++)s.step(1/30);
  T.step=0;T.store=0;T.eyes=0;
  const t0=now();for(let k=0;k<90;k++)s.step(1/30);T.step=now()-t0;
  return{step:T.step/90,store:T.store/90,eyes:T.eyes/90};
 };
 const best=(kind,N)=>{let b=null;for(let r=0;r<3;r++){const x=scene(kind,N);if(!b||x.step<b.step)b=x;}return b;};
 const none=best('none',0),units=best('units',400),rows=best('rows',400);
 const per=(x,k)=>Math.max(0,x[k]-none[k])/400*1000;
 const unit=per(units,'step'),rowAll=per(rows,'step'),rowOwn=rows.store/400*1000,rowEyes=per(rows,'eyes'),unitEyes=per(units,'eyes');
 console.log('  a step '+none.step.toFixed(2)+' ms. A dormant unit: '+unit.toFixed(2)+' µs a step ('+unitEyes.toFixed(2)+' of it men looking at it). A dormant row: '+rowAll.toFixed(2)+' µs a step, '+rowOwn.toFixed(3)+' of it its own (the store\'s step), '+rowEyes.toFixed(2)+' men looking at it (V\'s crowd percepts, M5). Own/unit '+(rowOwn/unit).toFixed(3));
 assert(unit>0,'a unit costs something');
 assert(rowOwn<unit/10,'a dormant row\'s own work under a tenth of a dormant unit');
 assert(rowAll<unit,'and with the men looking at it, still less than a unit');
}));

/* ---- Z1b: the infected of a battle are rows ------------------------------------------------------------------------- */
/* The guard of the entry gate (as harness/z-guard.cjs, inline so the file runs wherever the tree is): every battle made while
   it is installed keeps a units list that throws on a read by an id at or above S.Z_BASE. */
const G={stats:{throws:0},install(S){const st=G.stats,base=S.Z_BASE,Pp=S.prototype,had=Object.getOwnPropertyDescriptor(Pp,'units');
 const wrap=a=>Array.isArray(a)?new Proxy(a,{get(t,k,r){if(typeof k==='string'&&k.length&&k.charCodeAt(0)>=48&&k.charCodeAt(0)<=57&&+k>=base){st.throws++;throw new Error('units['+k+'] read by a row id');}return Reflect.get(t,k,r);}}):a;
 Object.defineProperty(Pp,'units',{configurable:true,get(){return this.__zU;},set(v){this.__zU=wrap(v);}});
 return()=>{if(had)Object.defineProperty(Pp,'units',had);else delete Pp.units;};}};
/* Every array reachable from the battle within three steps of it (its own fields, theirs, theirs): the longest. */
function longestArray(s){
 let best=0,where='';const seen=new Set();
 const walk=(o,d,at)=>{
  if(!o||typeof o!=='object'||seen.has(o))return;seen.add(o);
  if(Array.isArray(o)||ArrayBuffer.isView(o)){if(o.length>best){best=o.length;where=at;}if(!Array.isArray(o))return;}
  if(d>=3)return;
  if(o instanceof Map){for(const [k,v] of o)walk(v,d+1,at+'.get('+String(k).slice(0,20)+')');return;}
  if(Array.isArray(o)){for(let i=0;i<Math.min(o.length,4096);i++)walk(o[i],d+1,at+'['+i+']');return;}
  for(const k of Object.keys(o))walk(o[k],d+1,at+'.'+k);
 };
 walk(s,0,'sim');
 return{best,where};
}
test('A battle\'s infected are rows: none in this.units at any step, none read from it by their ids, no array an id of theirs stretched',()=>{
 const un=G.install(S);
 try{
  for(const seed of [1,2]){
   const s=outbreak('hold',20,seed,'day');
   assert(s.Z&&s.Z.open&&s.Z.n>40,'the store opened with the mission\'s infected ('+(s.Z&&s.Z.n)+')');
   let bad=0,steps=0;const t0=G.stats.throws;
   run(s,60,()=>{steps++;for(const u of s.units)if(u.zombie||u.isRow)bad++;});
   const all=s.infectedAll(),L=longestArray(s);
   console.log('  seed '+seed+': '+steps+' steps, '+all.length+' infected ('+all.filter(z=>!z.alive).length+' put down, '+s.county.stats.entered+' in from the county), the longest array '+L.best+' ('+L.where+')');
   assert.equal(bad,0,'no infected in this.units at any step');
   assert.equal(G.stats.throws-t0,0,'nothing read this.units by a row\'s id');
   assert(all.length>40&&all.every(z=>z.isRow&&z.id>=S.Z_BASE),'every infected a row');
   assert(L.best<S.Z_BASE,'no array as long as 2^24');
  }
 }finally{un();}
});
test('The pure-view rule over a battle: a handle made for every row every step fights the same battle, the dead included',()=>{
 const make=force=>{MODEL.forceHandles=force;try{const s=outbreak('hold',20,3,'day');run(s,25);return{d:battleDigest(s),n:s.Z.n,dead:s.Z.dead.length};}finally{MODEL.forceHandles=false;}};
 const a=make(false),b=make(true);
 console.log('  '+a.n+' rows, '+a.dead+' dead: '+a.d+' / '+b.d);
 assert.equal(a.d,b.d,'the same battle');
});
test('Their own minds on their own timer: roused rows think every 0.35-0.5 s, the dormant once a second, and hunters reach the men',()=>{
 const res=[];
 for(const seed of [1,2,3]){
  const s=outbreak('hold',20,seed,'day'),Z=s.Z;
  const gaps={awake:[],dorm:[]},last=new Map();
  const tr=Z.thinkRow;Z.thinkRow=function(h){const p=last.get(h.zid),dorm=!(Z.c.flag[h.r]&FLAG.AWAKE);if(p!=null)(dorm?gaps.dorm:gaps.awake).push(s.time-p);last.set(h.zid,s.time);return tr.call(this,h);};
  let reach=0;const zr=s.zReach;s.zReach=function(h,m){if(h.isRow)reach++;return zr.apply(this,arguments);};
  /* six hunting at arm's length of the men, so the exchange comes at once */
  const men=s.units.filter(u=>u.alive&&!u.zombie&&u.team===0&&!u.civilian);
  for(let k=0;k<6;k++){const m=men[k%men.length],a=k*1.1;const u=s.spawnInfected({x:m.x+Math.cos(a)*1.2,y:m.y+Math.sin(a)*1.2},'walker','HUNT');u.zs.E=1;u.zs.Et=s.time;}
  run(s,30);
  const mean=a=>a.reduce((x,y)=>x+y,0)/(a.length||1);
  res.push({seed,awake:+mean(gaps.awake).toFixed(3),aMin:+Math.min(...gaps.awake).toFixed(3),dorm:+mean(gaps.dorm).toFixed(2),dMin:+Math.min(...gaps.dorm).toFixed(2),reach});
 }
 console.log('  '+JSON.stringify(res));
 const dt=1/30;
 assert(res.every(r=>r.aMin>=.35-dt-1e-9),'none thinks sooner than its timer');
 assert(res.every(r=>r.awake>.36&&r.awake<.52),'the roused every 0.35-0.5 s, as the units did');
 assert(res.every(r=>r.dorm>.9),'the dormant about once a second');
 assert(res.filter(r=>r.reach>0).length>=2,'hunters at arm\'s length reach the men, by majority');
});

/* ---- Z3: eyes by stage, the body as the days go, the bloater's rupture (infected-stage.js, infection.js) ---------- */
test('Fire reaches the rows: a fire\'s heat, a petrol bomb\'s splash, thermite and white phosphorus burn the infected',()=>{
 let ok=0,tries=0;const lines=[];
 for(const seed of [1,2]){
  const s=outbreak('hold',20,seed);run(s,3);
  assert(s.Z,'the store is open');
  const rows=s.infectedList().filter(z=>z.alive&&!z.dead).slice(0,8);
  const trunk=z=>+s.zBody(z).trunk,burn=z=>+(s.zBody(z).burn||0);
  const [a,b,c,d]=[rows.slice(0,2),rows.slice(2,4),rows.slice(4,6),rows.slice(6,8)];
  const t0=new Map(rows.map(z=>[z,trunk(z)])),b0=new Map(rows.map(z=>[z,burn(z)]));
  for(const z of b)s.petrolBomb({x:z.x,y:z.y,owner:null});
  for(const z of d)s.phosphorus({x:z.x,y:z.y,owner:null});
  const splashed=[...b,...d].filter(z=>z.dead||trunk(z)<t0.get(z)).length;
  for(const z of c)(s.thermites??=[]).push({x:z.x,y:z.y,until:s.time+5,owner:null});
  s.stepThermite(1);
  const thermite=c.filter(z=>z.dead||burn(z)>b0.get(z)).length;
  for(const z of a)s.startFire(z.x,z.y,null,'test');
  run(s,4);
  const heat=a.filter(z=>z.dead||burn(z)>b0.get(z)).length;
  lines.push('seed '+seed+': heat '+heat+'/2, splash and phosphorus '+splashed+'/4, thermite '+thermite+'/2');
  tries++;if(heat>=1&&splashed>=3&&thermite>=1)ok++;
 }
 console.log('  '+lines.join('; '));
 assert(ok===tries,'fire passed rows by: '+lines.join('; '));
});

const HOUR=3600,DAY=86400;
/* A man standing still in the open and a row of the given age `d` metres from him: does it make him out (mindPrey)? */
function sees(s,man,h,age,d,moving){
 h.x=man.x+d;h.y=man.y;s.Z.indexStale();
 s.Z.c.turnedAt[h.r]=s.time-age;
 man.path=moving?[{x:man.x,y:man.y+40}]:[];man._speed=moving?1.4:0;man.posture='stand';
 const zs={mode:'IDLE'},T=S.zombieTypes[h.zombie]||S.zombieTypes.walker;
 return s.mindPrey(h,T,zs)===man;
}
test('Eyes by stage: a fresh one makes out a still man further than one three days dead; a week-old town misses him at ten metres',()=>{
 const res=[];
 for(const seed of [1,2]){
  const s=outbreak('hold',12,seed,'day');
  const box=openBox(s,26,4,seed);assert(box,'an open place');
  const man=s.units.find(u=>u.alive&&!u.zombie&&u.team===0&&!u.civilian);man.x=box.x+1;man.y=box.y+2;
  const h=s.spawnInfected({x:box.x+11,y:box.y+2},'walker','IDLE');
  /* how far each stage makes out a still man: the furthest of 2..20 m it sees him at */
  const far=age=>{let f=0;for(let d=2;d<=20;d+=1)if(sees(s,man,h,age,d,false))f=d;return f;};
  const fresh=far(HOUR*.5),clouding=far(12*HOUR),opaque=far(2*DAY),decayed=far(5*DAY);
  /* moving, a fresh one sees him at 15 m; a decayed one does not */
  const mv=[sees(s,man,h,HOUR*.5,15,true),sees(s,man,h,5*DAY,15,true)];
  /* the week's town: its STARTING CONDITION's ages, and the share that would make out a still man at ten metres */
  let seeing=0;const N=200,ages=[];for(let i=0;i<N;i++){const a=s.zStartAge();ages.push(a);if(sees(s,man,h,a,10,false))seeing++;}
  res.push({seed,fresh,clouding,opaque,decayed,mv,seeing:seeing/N,stage:s.outbreak.stage,maxAgeD:+(Math.max(...ages)/DAY).toFixed(2)});
 }
 console.log('  '+JSON.stringify(res));
 assert(res.every(r=>r.fresh>r.opaque&&r.opaque>=r.decayed),'fresh further than three days, three days no less than a week');
 assert(res.every(r=>r.fresh>=10&&r.clouding<10),'a fresh one sees him at ten metres, a clouded one not');
 assert(res.every(r=>r.mv[0]&&!r.mv[1]),'moving at fifteen metres: the fresh see him, the decayed not');
 assert(res.every(r=>r.seeing<.1&&r.maxAgeD>5&&r.maxAgeD<=7.01),'the week-old town misses him at ten metres');
 /* off: no age is drawn and every factor is 1 */
 const was=S.zStageModel.on;S.zStageModel.on=false;
 try{const s=outbreak('hold',12,1,'day');assert.equal(s.zStartAge(),null);assert.equal(S.infectedSight({turnedAt:-5*DAY},true,0),1);assert.equal(S.infectedMuscle({turnedAt:-9*DAY},0),1);}
 finally{S.zStageModel.on=was;}
});
test('The body as the days go: legs 5 % a day from the first; bloaters only from the second day to the seventh',()=>{
 const s=outbreak('hold',12,3,'day');
 const h=s.spawnInfected({x:s.map.w/2,y:s.map.h/2},'walker','IDLE');
 const mf=age=>{s.Z.c.turnedAt[h.r]=s.time-age;return s.movementFactor(h);};
 const f0=mf(HOUR),f1=mf(DAY),f5=mf(5*DAY),f30=mf(30*DAY);
 console.log('  movement factor fresh '+f0.toFixed(3)+', a day '+f1.toFixed(3)+', five days '+f5.toFixed(3)+', a month '+f30.toFixed(3));
 assert.equal(f1,f0,'nothing lost in the first day');
 assert(Math.abs(f5/f0-Math.pow(.95,4))<1e-9,'four days of 5 %');
 assert(Math.abs(f30/f0-S.zStageModel.muscle.least)<1e-9,'never below the floor');
 assert.equal(S.zStageKind('bloater',DAY),'walker');assert.equal(S.zStageKind('bloater',4*DAY),'bloater');assert.equal(S.zStageKind('bloater',10*DAY),'walker');
 /* the battle's own: every bloater of the STARTING CONDITION in its days */
 let bl=0,bad=0;s.forInfected(u=>{if(u.zombie!=='bloater'||!u.alive)return;const a=S.infectedAge(u,s.time);bl++;if(a!=null&&(a<2*DAY||a>7*DAY))bad++;});
 assert.equal(bad,0,bad+' of '+bl+' bloaters outside their days');
});
test('A bloater ruptures at a few kPa: no blast and no wound; a splash of one to three metres that can carry it, a stench, at most a stagger',()=>{
 const res=[];
 for(const seed of [1,2,3]){
  const s=outbreak('hold',12,seed,'day');
  const box=openBox(s,14,6,seed+3);assert(box,'an open place');
  const men=s.units.filter(u=>u.alive&&!u.zombie&&u.team===0&&!u.civilian).slice(0,3);
  const at=[.5,2.5,4];const cx=box.x+2,cy=box.y+3;
  men.forEach((m,i)=>{m.x=cx+at[i];m.y=cy;m.angle=Math.PI;m.posture='stand';m.path=[];});
  const b=s.spawnInfected({x:cx,y:cy},'bloater','ALERT');
  const w0=men.map(m=>m.wounds.length);
  let blasts=0;const bl=s.blast;s.blast=function(){blasts++;return bl.apply(this,arguments);};
  const recs=[];let splashed0=0,exposed=0;
  try{for(let k=0;k<40;k++){for(const m of men){m.exposure=null;m.reactionUntil=0;m.x=cx+at[men.indexOf(m)];m.y=cy;}
   const r=s.zRupture(b);recs.push(r);if(r.splashed)splashed0++;exposed+=r.exposed;}}
  finally{s.blast=bl;}
  res.push({seed,blasts,wounds:men.map((m,i)=>m.wounds.length-w0[i]),Jmax:Math.max(...recs.map(r=>r.J)),reach:[Math.min(...recs.map(r=>r.reach)),Math.max(...recs.map(r=>r.reach))],
   splashed:splashed0/40,exposed:exposed/40,gagged:recs.reduce((a,r)=>a+r.gagged,0)/40,staggered:recs.reduce((a,r)=>a+r.staggered,0)/40,standing:men.every(m=>m.alive&&!m.incapacitated)});
 }
 console.log('  '+JSON.stringify(res));
 assert(res.every(r=>r.blasts===0&&r.wounds.every(n=>n===0)),'no blast, no wound');
 assert(res.every(r=>r.Jmax<10&&r.reach[0]>=1&&r.reach[1]<=3),'a few joules; a metre to three');
 assert(res.every(r=>r.splashed>.6&&r.splashed<=1),'the man at arm\'s length is splashed nearly always (only he is in reach)');
 assert(res.every(r=>r.exposed>0&&r.exposed<.6),'and sometimes it carries it');
 assert(res.every(r=>r.gagged>.5&&r.staggered>.9&&r.staggered<=1&&r.standing),'the stench; at most a stagger');
 /* off: 6.1's blast */
 const was=S.bloaterBurstModel.on;S.bloaterBurstModel.on=false;
 try{const s=outbreak('hold',12,1,'day');const b=s.spawnInfected({x:s.map.w/2,y:s.map.h/2},'bloater','ALERT');let k=0;const bl=s.blast;s.blast=function(){k++;return bl.apply(this,arguments);};s.zBurst(b);s.blast=bl;assert.equal(k,1,'off: a blast');}
 finally{S.bloaterBurstModel.on=was;}
});

/* ---- Z4: siege herds (zombies.js, horde-county.js) ----------------------------------------------------------------- */
/* The countryside driven by a garrison firing as it does (each man a round every two seconds, as the STARTING
   CONDITION's past), the county alone, second by second: rows that reach the wire, cumulative each minute. */
function herdDrive(seed,g,tod,secs){
 S.settings={aiProfile:'tactical',mode:'survival',scenario:'none',squads:4,mapSize:180,timeOfDay:tod,weather:'seeded',lighting:'natural',
  environment:'barren',survivors:g,waves:10,biome:'auto',country:'auto',armour:'auto',transport:'seeded',fireSupport:'none',
  obstacles:'none',drones:0,factions:['coalition','federation']};
 const s=new S(seed),C=s.county,H=S.siegeHerdModel,HELD=S.countyStates.HELD,GONE=S.countyStates.GONE;
 assert(C&&C.mode==='siege','the siege has its countryside');
 const men=s.units.filter(u=>u.team===0&&!u.zombie).length,hq=s.hqs[0];
 const L=144+10*Math.log10(Math.max(1,men*H.past.rate));
 const seen=new Set();let n=0;const at=[];
 for(let i=0;i<C.n;i++)if(C.state[i]===HELD){seen.add(i);n++;}
 for(let k=1;k<=secs;k++){
  s.time=k;
  const out=s.countyStep(C,k,[{x:hq.x+C.ox,y:hq.y+C.oy,L1:L,indoor:0,kind:'rifle'}]);
  for(const o of out)if(o.kind==='enter'&&C.state[o.id]===HELD&&!seen.has(o.id)){seen.add(o.id);n++;C.state[o.id]=GONE;}
  if(k%60===0)at.push(n);
 }
 return{men,at};
}
test('Siege herds: the first arrivals at least twice the garrison; a doubled garrison draws more; arrivals grow while the firing goes on',()=>{
 const res=[];
 for(const seed of [5,6,7]){const a=herdDrive(seed,6,'day',600),b=herdDrive(seed,12,'day',600),n=herdDrive(seed,6,'night',600);res.push({seed,g:a.men,day:a.at,day2g:b.at,night:n.at});}
 for(const r of res)console.log('  seed '+r.seed+': by the minute, '+r.g+' men by day '+r.day.join(',')+'; twice as many '+r.day2g.join(',')+'; at night '+r.night.join(','));
 assert(res.filter(r=>r.day[2]>=2*r.g).length>=2,'the first three minutes bring at least twice the garrison, by majority');
 assert(res.filter(r=>r.day2g[9]>r.day[9]).length>=2,'a doubled garrison draws more, by majority');
 assert(res.every(r=>r.day[4]>r.day[1]&&r.night[9]>r.night[4]&&r.night[4]>r.night[1]),'arrivals keep growing while the firing goes on');
 assert(res.filter(r=>r.night[9]>r.day[9]).length>=2,'the night\'s quiet carries the same fire further');
});
test('Siege herds in a battle: no waves and no trickle, the watches kept; nothing comes in within 30 m of a defender',()=>{
 const near=[];let queued=0,watch=0;
 for(const seed of [1,2]){
  const s=siege(seed);const m=s.modeState,seen=new Set();
  run(s,150,()=>{queued+=s.hordeQueue||0;s.forInfected(u=>{if(u.zEntered==null||seen.has(u.id))return;seen.add(u.id);
   let d=Infinity;for(const v of s.units)if(v.team===0&&!v.zombie&&v.alive&&!v.incapacitated)d=Math.min(d,dist(u,v));near.push(d);});});
  watch+=m.wave;
 }
 console.log('  '+near.length+' came in over two sieges of 150 s; nearest '+Math.min(...near).toFixed(1)+' m; watches '+watch);
 assert.equal(queued,0,'nothing sent');
 assert(watch>=4,'the watches change on the waves\' clock');
 assert(near.length>=10,'they came: '+near.length);
 assert(near.every(d=>d>=29.5),'one stood up within 30 m of a defender');
});

test('Cars meet the rows: a patrol car stops for three of them in its road, and none of them ever stands inside its hull',()=>{
 /* FIRST NIGHT small, seed 1: the first car on its way, three put in its road 9-11 m ahead; twelve seconds. With the store
    the car's look (police-cars.js) and the hull's push (operations.js P.hullRows) meet rows as they meet units without. */
 const scene=store=>{
  const was=MODEL.on;MODEL.on=store;
  try{
   S.settings=S.firstNightSettings('small');
   const s=new S(1);s.setAutoplay(true);let car=null;
   for(let i=0;i<30*120&&!car;i++){s.step(1/30);car=(s.vehicles||[]).find(v=>v.police&&v.police.route&&v.police.route.length>=3&&!v.police.parked&&v.hp>0)||null;}
   assert(car,'a car on its way');
   /* "Ahead" is the road the car will drive: since 6.3.1 (police-cars.js) a road route starts where the car stands, so
      its first point gave no direction and the three were put on the car (this failed on v6.3.1 too). */
   const r=car.police.route.find(p=>dist(p,car)>3)||car.police.route[0],l=dist(r,car)||1,ux=(r.x-car.x)/l,uy=(r.y-car.y)/l,zs=[];
   for(const k of [0,1,2])zs.push(s.spawnInfected({x:car.x+ux*(9+k*1.2)-uy*(k-1)*.8,y:car.y+uy*(9+k*1.2)+ux*(k-1)*.8},'walker','IDLE',{}).id);
   let held=null,inside=0;const t0=s.time;
   for(let i=0;i<30*12;i++){
    s.step(1/30);
    if(held==null&&car.police.heldSince!=null)held=s.time-t0;
    const a=car.angle||0,c=D.cos(a),sn=D.sin(a);
    for(const id of zs){const z=s.unitById(id);if(!z||!z.alive)continue;const dx=z.x-car.x,dy=z.y-car.y;
     if(Math.abs(dx*c+dy*sn)<car.w/2&&Math.abs(-dx*sn+dy*c)<car.d/2)inside++;}
   }
   /* One put inside the hull (half a metre ahead of its middle) is out of it within two seconds. */
   const z=s.unitById(s.spawnInfected({x:car.x,y:car.y},'walker','IDLE',{}).id),a=car.angle||0;
   z.x=car.x+D.cos(a)*.5;z.y=car.y+D.sin(a)*.5;if(s.Z)s.Z.indexStale();
   for(let i=0;i<60;i++)s.step(1/30);
   const dx=z.x-car.x,dy=z.y-car.y,out=!(Math.abs(dx*D.cos(a)+dy*D.sin(a))<car.w/2&&Math.abs(-dx*D.sin(a)+dy*D.cos(a))<car.d/2);
   return{rows:!!s.Z,held,inside,out};
  }finally{MODEL.on=was;}
 };
 const on=scene(true),off=scene(false);
 console.log('  rows: held at '+(on.held==null?'-':on.held.toFixed(2))+' s, inside the hull '+on.inside+' steps; units: held at '+(off.held==null?'-':off.held.toFixed(2))+' s, inside '+off.inside);
 assert(on.rows&&!off.rows,'rows with the store, units without');
 /* (the chassis 7.27) a car that is a body slows from what it sees 9-11 m ahead and is held where it stops short of them,
    as its brakes and its driver allow: 2.3 s for the rows and 2.2 for units on seed 1, against the instant stop of a
    car that was set down where it was going (under 2 s) */
 const heldIn=S.chassisModel&&S.chassisModel.on?3:2;
 assert(on.held!=null&&on.held<heldIn,'the car stops for the rows in its road');
 assert(off.held!=null&&off.held<heldIn,'and for units, as before');
 assert.equal(on.inside,0,'no row inside the hull');
 assert(on.out&&off.out,'one put inside a hull is out of it within two seconds (rows '+on.out+', units '+off.out+')');
});

(async()=>{
 for(const [name,f] of tests){const t0=Date.now();await f();console.log('PASS '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');n++;}
 console.log(n+' Stage 2 Z (the store) checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
