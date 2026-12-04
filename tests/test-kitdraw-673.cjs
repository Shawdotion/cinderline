/* Kit 6.7.3 — the drawing of what a man carries (kit-draw.js; ragdoll.js stoopPose; gl-world.js, melee-figure.js): the
   checks. Shapes and directions, headless: the posing and the site arithmetic, not the GPU.

   Every item S.kitOf lists lands at its site on the posed body, finite; a pouch emptied by the battle shows open; an act's
   item rides in the hand that went for it; bent down to the ground the hand gets there; the same sites land on the
   close-combat figure and on a dead man; off, nothing is drawn and the pose is 6.7.2's.
   node tests/test-kitdraw-673.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='portraits.js')break;require(base+f);}
require(base+'ragdoll.js');require(base+'kit-draw.js');require(base+'melee-figure.js');
const S=CinderSim.Simulation,RD=CinderRagdoll,KD=CinderKitDraw,J=RD.J,MJ=KD.jointsRD(J);
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',
 compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
const sim=new S(7);sim.setAutoplay&&sim.setAutoplay(false);sim.step(1/30);
const rifleman=sim.units.find(v=>v.team===0&&v.alive&&v.weapon==='RIFLE'&&v.sidearm);
const fin=a=>a.every(Number.isFinite);
/* a recording put: every part, and the guns */
function rec(){const r={segs:[],guns:[]};r.seg=(a,b,w,c)=>r.segs.push({a:[...a],b:[...b],w,c});r.gun=(b,d,it)=>r.guns.push({b:[...b],d:[...d],it});return r;}
function pose(extra){const out=new Float32Array(RD.JOINTS*3);RD.livingPose(out,Object.assign({x:10,y:20,g:1,facing:.7,posture:'stand',weapon:'RIFLE',weaponId:'m4a1'},extra||{}));return out;}
const d3=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

test('Loaded where it belongs: kit-draw.js after ragdoll.js and before both figures; the switch is in @kit and @living',()=>{
 const at=f=>order.indexOf(f);
 assert(at('kit-draw.js')>at('ragdoll.js')&&at('kit-draw.js')<at('gl-world.js')&&at('kit-draw.js')<at('melee-figure.js'));
 assert(at('kit-draw.js')>at('portraits.js'),'a drawing file: a headless battle never loads it');
 assert(S.kitSwitches.includes('kitPoseModel')&&S.livingSwitches.includes('kitPoseModel'));
 assert.equal(typeof S.kitOf,'function');assert.equal(typeof S.groundItemsOf,'function');
});

test('Every item on a rifleman lands at its site on his posed body, finite; his own guns are left to the figure',()=>{
 const items=S.kitOf(rifleman),p=pose(),r=rec();
 const drawn=KD.drawMan(rifleman,p,MJ,r,{});
 assert(drawn>=8,'items drawn '+drawn);
 for(const s of r.segs)assert(fin(s.a)&&fin(s.b)&&s.w>0,'a finite part');
 assert.equal(r.guns.length,0,'his rifle and pistol are the figure\'s');
 /* each pouch: a part within 9 cm of where its site is on him */
 const R=KD.frameOf(p,MJ,{});
 for(const it of items.filter(x=>x.kind==='mag'&&/^magPouch/.test(x.site))){
  const at=KD.siteOn(R,it.site,[0,0,0]);
  assert(r.segs.some(s=>d3(s.a,at)<.09||d3(s.b,at)<.09),it.site+' drawn at its site');
  /* in front of his belly: forward of the spine, below the chest */
  const c=R.chest,f=(at[0]-c[0])*R.F[0]+(at[1]-c[1])*R.F[1]+(at[2]-c[2])*R.F[2];assert(f>.1&&at[2]<c[2]);
 }
 console.log('  rifleman: '+items.length+' listed, '+drawn+' drawn, '+r.segs.length+' parts');
});

test('The count follows the battle: a magazine gone is one more empty pouch, its flap open and no magazine top in it',()=>{
 const p=pose(),tops=()=>{const r=rec();KD.drawMan(rifleman,p,MJ,r,{});return r.segs.filter(s=>s.c==='mag').length;};
 const keep=rifleman.magazines.slice();
 /* four left: the pack's spares are gone and two pouches already empty */
 rifleman.magazines=keep.slice(0,4);
 const before=tops(),empties=S.kitOf(rifleman).filter(x=>x.state==='empty').length;
 rifleman.magazines.pop();
 try{
  assert.equal(tops(),before-1);
  assert.equal(S.kitOf(rifleman).filter(x=>x.state==='empty').length,empties+1);
 }finally{rifleman.magazines=keep;}
});

test('Far off, the small things are not drawn (under 3 px); close, all are',()=>{
 const p=pose(),near=KD.drawMan(rifleman,p,MJ,rec(),{px:400}),far=KD.drawMan(rifleman,p,MJ,rec(),{px:15});
 assert(far<near&&far>=0,'near '+near+' far '+far);
});

/* An act built by hand in the contract's step shape: the left hand to the grenade on the vest, out to the chest, the pin. */
function act(steps,t){
 let c=0;for(const s of steps){s.t0=c;c+=s.T;s.t1=c;Object.assign(s,Object.assign({look:false,n:0,held:null,commit:false,gun:['hold','hold']},s));}
 return{act:steps.act||'grenade',steps,i:0,T0:0,T1:c,commit:-1};
}
test('An act\'s item rides in the hand that went for it, between the two sites, and the figure is finite throughout',()=>{
 const u=Object.assign(Object.create(Object.getPrototypeOf(rifleman)),rifleman);
 u.hands=act([{ph:'reach',T:.3,R:['grip','grip'],L:['grip','grenadeL']},{ph:'out',T:.3,R:['grip','grip'],L:['grenadeL','compress'],item:{kind:'grenade',n:1}},
  {ph:'pin',T:.2,R:['grip','compress'],L:['compress','compress'],item:{kind:'grenade',n:1}}]);
 for(let t=0;t<=.8;t+=.05){
  u.hands.i=t<.3?0:t<.6?1:2;const H=S.handsPoseAt(sim,u,t),p=pose({hands:H,hc:'act'});
  assert(fin([...p]),'finite at '+t.toFixed(2));
  const ai=KD.actItem(u,H);
  if(t<.3-1e-9){assert.equal(ai,null,'nothing in his hand on the way to the pouch');continue;}
  assert.equal(ai.hand,'L','the left hand took it');
  const r=rec();assert.equal(KD.drawAct(u,p,MJ,r,ai),1);
  const h=[p[J.lHa*3],p[J.lHa*3+1],p[J.lHa*3+2]];assert(r.segs.some(s=>d3(s.a,h)<.06),'the grenade in the left hand');
 }
 /* through his own eyes: the grenade low in front of the eye on the left, the fist round it */
 {u.hands.i=1;const H=S.handsPoseAt(sim,u,.45),ai=KD.actItem(u,H),r=rec(),cam={x:0,y:0,z:1.6,yaw:.3,pitch:-.1};
  assert(KD.drawPov(ai,cam,H.down,r)>=2&&r.segs.every(s=>fin(s.a)&&fin(s.b)&&d3(s.a,[0,0,1.6])<.5));
  const fwd=r.segs[1].a[0]*Math.cos(.3)+r.segs[1].a[1]*Math.sin(.3);assert(fwd>.2,'in front of the eye');}
 /* mid-way out, the hand is between the pouch and the chest */
 u.hands.i=1;const H=S.handsPoseAt(sim,u,.45),p=pose({hands:H,hc:'act'}),R=KD.frameOf(p,MJ,{});
 const a=KD.siteOn(R,'grenadeL',[0,0,0]),b=KD.siteOn(R,'compress',[0,0,0]),h=[p[J.lHa*3],p[J.lHa*3+1],p[J.lHa*3+2]];
 assert(d3(h,a)<d3(a,b)+.05&&d3(h,b)<d3(a,b)+.05,'between the sites');
});

test('Bent to the ground for a magazine: the hips drop, the right hand reaches the ground beside him, knelt lower still',()=>{
 const u=Object.assign(Object.create(Object.getPrototypeOf(rifleman)),rifleman);
 u.hands=act([{ph:'down',T:.5,R:['grip','ground'],L:['grip','side'],stoop:.5},{ph:'kneel',T:.4,R:['ground','ground'],L:['side','side'],stoop:1,item:{kind:'mag',n:30}}]);
 const ctx={x:10,y:20,f:.7,hAt:()=>1,pose:()=>null,unit:()=>null,groundAt:()=>null};
 const stand=pose();let last=null;
 for(const [i,t] of [[0,.5],[1,.9]]){
  u.hands.i=i;const H=S.handsPoseAt(sim,u,t),k=KD.stoopOf(u,H),p=pose({hands:H,hc:'act',stoop:k});
  assert(Math.abs(k-[.5,1][i])<1e-9,'stoop '+k);
  assert.equal(KD.reachWorld(u,p,MJ,H,ctx),1,'the right hand is put on the ground');
  assert(fin([...p]));
  const hz=p[J.rHa*3+2];assert(hz<1.2,'the hand down near the ground: '+(hz-1).toFixed(2)+' m');
  assert(p[J.pelvis*3+2]<stand[J.pelvis*3+2]-.05,'the hips lower');
  if(last)assert(p[J.pelvis*3+2]<last,'knelt lower than stooped');last=p[J.pelvis*3+2];
  /* the feet stay on the ground */
  assert(p[J.lFo*3+2]<1.15&&p[J.rFo*3+2]<1.15);
 }
});

test('A hand into a dead man\'s pouch goes to that pouch on his drawn body',()=>{
 const body=new RD.Ragdoll(pose({x:10.6,y:20.5,facing:2}),{heightAt:()=>1,facing:2,seed:3});for(let i=0;i<600;i++)body.step(RD.SUB);
 const bp=Float32Array.from(body.p.subarray(0,RD.JOINTS*3));assert(fin([...bp]),'a lying body');
 assert(bp[J.chest*3+2]<1.45,'lying, not standing');
 /* he is knelt beside it: the body moved (as it lies) until its pouch is half a metre in front of him */
 {const at=KD.siteOn(KD.frameOf(bp,MJ,{}),'magPouch2',[0,0,0]),dx=10+Math.cos(.7)*.45-at[0],dy=20+Math.sin(.7)*.45-at[1];for(let j=0;j<RD.JOINTS;j++){bp[j*3]+=dx;bp[j*3+1]+=dy;}}
 const u=Object.assign(Object.create(Object.getPrototypeOf(rifleman)),rifleman);
 u.hands=act([{ph:'reach',T:.5,R:['grip','body:99:magPouch2'],L:['grip','side'],stoop:1}]);
 const H=S.handsPoseAt(sim,u,.5),p=pose({hands:H,hc:'act',stoop:KD.stoopOf(u,H)});
 const ctx={x:10,y:20,f:.7,hAt:()=>1,pose:id=>id===99?{p:bp,M:MJ}:null,unit:()=>null,groundAt:()=>null};
 KD.reachWorld(u,p,MJ,H,ctx);
 const at=KD.siteOn(KD.frameOf(bp,MJ,{}),'magPouch2',[0,0,0]),h=[p[J.rHa*3],p[J.rHa*3+1],p[J.rHa*3+2]];at[2]=Math.max(at[2],1.05);
 /* as far as his own arm goes along the line to it */
 const sh=[p[J.rSh*3],p[J.rSh*3+1],p[J.rSh*3+2]],el=[p[J.rEl*3],p[J.rEl*3+1],p[J.rEl*3+2]],short=Math.max(0,d3(sh,at)-d3(sh,el)-d3(el,h));
 assert(fin(at)&&d3(h,at)<short+.02&&short<.1,'at his pouch: '+d3(h,at).toFixed(3)+' m, '+short.toFixed(3)+' m beyond his arm');
 /* and the dead man's own kit is drawn on him where he lies, finite */
 const r=rec();KD.drawMan(rifleman,bp,MJ,r,{});assert(r.segs.length>0&&r.segs.every(s=>fin(s.a)&&fin(s.b)));
});

test('The close-combat figure: the same sites on its own joints; the Hold\'s man has his scabbard and his dagger at his hip',()=>{
 const MF=CinderMeleeFigure,u=Object.assign(Object.create(Object.getPrototypeOf(rifleman)),rifleman);
 const fig=MF.build(u,sim),O=MF.pose(fig,u,1,{x:0,y:0,g:0,f:0,t:0,ground:()=>0});
 const r=rec(),k=KD.drawMan(u,O,KD.jointsMF(MF.J),r,{});
 assert(k>=8&&r.segs.every(s=>fin(s.a)&&fin(s.b)),'kit on the figure: '+k);
 const R=KD.frameOf(O,KD.jointsMF(MF.J),{}),p=KD.siteOn(R,'magPouch2',[0,0,0]);
 assert(p[0]>R.chest[0]+.1&&p[2]<R.chest[2],'in front of his belly (facing +x)');
 /* a man of the Hold: sword in his hand, dagger sheathed */
 const key=Object.keys(S.meleeObjects||{}).find(x=>/arming/.test(x)),dag=Object.keys(S.meleeObjects||{}).find(x=>/rondel|dagger/.test(x));
 if(key&&dag){
  const h=Object.assign({},u,{noFirearm:true,meleeObj:key,meleeSidearm:dag,magazines:[],grenadeLoad:{},weapon:null,sidearm:null,primaryWeapon:null});
  const kinds=S.kitOf(h).map(x=>x.kind+':'+x.state);
  assert(kinds.includes('sword:hand')&&kinds.includes('dagger:stowed'),kinds.join(' '));
  const r2=rec();KD.drawMan(h,O,KD.jointsMF(MF.J),r2,{});
  assert(r2.segs.some(s=>s.c==='leather'),'the scabbard');assert(r2.segs.some(s=>s.c==='steel'),'the dagger\'s hilt');
 }
});

test('Drawn once and where it is (6.7.5): one empty scabbard by a drawn sword; the close-combat figure\'s own knife; a hand passed to; a gun on the ground',()=>{
 const MF=CinderMeleeFigure,u=Object.assign(Object.create(Object.getPrototypeOf(rifleman)),rifleman),MM=KD.jointsMF(MF.J);
 const fig=MF.build(u,sim),O=MF.pose(fig,u,1,{x:0,y:0,g:0,f:0,t:0,ground:()=>0});
 const key=Object.keys(S.meleeObjects||{}).find(x=>/arming/.test(x));
 if(key){
  const h=Object.assign({},u,{noFirearm:true,meleeObj:key,meleeSidearm:null,magazines:[],grenadeLoad:{},weapon:null,sidearm:null,primaryWeapon:null});
  const r=rec();KD.drawMan(h,O,MM,r,{from:'melee'});const at=KD.siteOn(KD.frameOf(O,MM,{}),'scabbard',[0,0,0]);
  const near=r.segs.filter(s=>d3(s.a,at)<.4&&(s.c==='leather'||s.c==='steel'));
  assert.equal(near.length,1,'the scabbard once and no hilt in it: '+near.map(s=>s.c+':'+s.w).join(' '));
 }
 /* a knife in his hand is the close-combat figure's own object; the map's figure has it from the kit */
 const k=Object.assign(Object.create(Object.getPrototypeOf(rifleman)),rifleman,{kit:Object.assign({},sim.kitInit(Object.assign({},rifleman,{kit:null})),{hand:'knife'})});
 const wr=[O[MF.J.rWr*3],O[MF.J.rWr*3+1],O[MF.J.rWr*3+2]],at=o=>{const r=rec();KD.drawMan(k,O,MM,r,o);return r.segs.filter(s=>d3(s.a,wr)<.05).length;};
 assert.equal(at({from:'melee'}),0);assert(at({})>0);
 /* a magazine passed hand to hand goes to the mate's hand as it is drawn; with no drawn pose, out in front at hand height */
 const g=pose({x:10,y:20,facing:0}),m=pose({x:11,y:20,facing:Math.PI}),R=KD.frameOf(g,MJ,{});
 const ctx={x:10,y:20,f:0,hAt:()=>1,pose:id=>id===2?{p:m,M:MJ}:null,unit:()=>({x:11,y:20,angle:Math.PI,posture:'stand'})};
 const w=KD.worldSite('body:2:handL','L',g,MJ,R,ctx,[0,0,0]);assert(d3(w,[m[J.lHa*3],m[J.lHa*3+1],m[J.lHa*3+2]])<1e-6);
 const w2=KD.worldSite('body:2:handR','R',g,MJ,R,Object.assign({},ctx,{pose:()=>null}),[0,0,0]);assert(w2[2]-1>.9&&w2[0]<11,'at hand height in front of him');
 /* his gun put down for another: empty hands at his sides, and none on the close-combat figure's back */
 const p=pose({hc:'none'});assert(fin([...p])&&p[J.rHa*3+2]<p[J.pelvis*3+2]+.05,'his right hand at his side');
 const v=Object.assign(Object.create(Object.getPrototypeOf(rifleman)),rifleman,{_handsHeld:{long:'none',pistol:'holster'}});
 const mk=MF.kitOf(v);assert(!mk||!mk.long);
});

test('Off: nothing drawn, no stoop asked for, and a pose with stoop 0 is 6.7.2\'s to the bit',()=>{
 const was=S.kitPoseModel.on;
 try{
  S.kitPoseModel.on=false;
  assert.equal(KD.on(),false);assert.equal(KD.drawMan(rifleman,pose(),MJ,rec(),{}),0);
 }finally{S.kitPoseModel.on=was;}
 const a=pose(),b=pose({stoop:0});assert.deepEqual([...a],[...b]);
});

test('Draw cost: 100 men\'s kit (kitOf, sites, parts) in under 2 ms, and the items per man',()=>{
 const men=sim.units.filter(v=>!v.vehicle&&!v.zombie&&v.alive).slice(0,20),P=men.map(()=>pose()),nul={seg(){},gun(){}};
 let items=0;for(let k=0;k<5;k++)for(let i=0;i<men.length;i++)KD.drawMan(men[i],P[i],MJ,nul,{});
 const reps=50,t0=process.hrtime.bigint();
 for(let k=0;k<reps;k++)for(let i=0;i<men.length;i++)items+=KD.drawMan(men[i],P[i],MJ,nul,{});
 const ms=Number(process.hrtime.bigint()-t0)/1e6/(reps*men.length)*100;
 console.log('  '+ms.toFixed(3)+' ms per 100 men; '+(items/(reps*men.length)).toFixed(1)+' items a man');
 assert(ms<2,ms+' ms');
});
console.log(n+' passed');
