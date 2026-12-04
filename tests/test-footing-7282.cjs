/* Footing 7.282: shapes and directions. On the atlas's pass in February (2 m of snow, the crags dusted rock): a man's grip
   on steep ground is his sole's on what is under it, more with crampons and more with his hands down; a man whose feet go on
   35 degree snow slides on past his hands' hold and is held by his axe; crampons go on by his hands, onto his feet, and
   weigh as weight on the feet does; his way prices a crag's face he would not cross, and a drill's place on one goes to
   ground he stands on; a scrambler's hands go to the slope; off, none of it.  node tests/test-footing-7282.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,SM=S.steepModel,RD=globalThis.CinderRagdoll;
let n=0;const ok=(name,fn)=>{fn();n++;console.log('ok  ',name);};
const raise=(seed)=>{const rec=AP.record({x:-45,y:-427,land:'vir',name:'the pass'},T.t(2026,2,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);return s;};
const s=raise(61941968),H=(x,y)=>s.heightAt(x,y),grad=(x,y)=>[(H(x+1,y)-H(x-1,y))/2,(H(x,y+1)-H(x,y-1))/2];
const tanAt=(x,y)=>Math.hypot(...grad(x,y)),deg=(t)=>(Math.atan(t)*57.3).toFixed(0);
/* the battle held still: nobody thinks, nobody is sent anywhere */
s.thinkUnit=function(){};for(const v of s.units)if(v.alive){v.roe='hold';v.path=[];}
const men=s.units.filter(v=>v.alive&&!v.vehicle&&v.team===0);
const place=(u,x,y,kit)=>{u.x=x;u.y=y;u.path=[];u.posture='stand';u.stanceOrder='stand';u.climbKit=kit?{crampons:true,axe:true,worn:false,axeOut:false,at:-99,axeAt:-99,steepAt:-99,...kit}:null;
 if(u.snowKit)u.snowKit.worn=false;u._foot=undefined;S.steepRead(s,u);};
/* a crag's face dusted with snow, 40 to 50 degrees */
let crag=null;
for(let y=60;y<1940&&!crag;y+=7)for(let x=60;x<1940&&!crag;x+=7){const t=tanAt(x,y);if(t<.84||t>1.19)continue;
 const f=s.footingAt(x,y,1.02);if(f.rock&&f.snow>.02&&f.snow<SM.thin)crag={x,y,t};}
assert.ok(crag,'no dusted crag on the pass');

ok('on a dusted crag, crampons hold more than boots, and his hands down more than his feet alone',()=>{
 const u=men[0];place(u,crag.x,crag.y,null);const [gx,gy]=grad(crag.x,crag.y),f=Math.hypot(gx,gy),hx=gx/f,hy=gy/f;
 const r=(hands)=>{const R=s.footHold(u,hx,hy,.12,hands);return{mu:R.mu,muH:R.muH,v:R.vKeep,m:R.m};};
 const boot=r(false),bootH=r(true);u.climbKit={crampons:true,axe:false,worn:true,axeOut:false,at:-99,axeAt:-99,steepAt:-99};
 const cr=r(false),crH=r(true);
 console.log('  '+deg(crag.t)+' degrees: grip boot '+boot.mu.toFixed(2)+', crampon '+cr.mu.toFixed(2)+', hands '+bootH.muH.toFixed(2)+
  '; pace kept: boot '+boot.v.toFixed(2)+', with hands '+bootH.v.toFixed(2)+', crampons '+cr.v.toFixed(2)+', with hands '+crH.v.toFixed(2)+' m/s');
 assert.ok(cr.mu>boot.mu,'crampons grip');assert.ok(bootH.v>boot.v&&crH.v>cr.v,'hands add');assert.ok(crH.v>bootH.v,'crampons with hands');
 assert.ok(boot.v<SM.vMin,'a boot walks up it');
});

ok('his way prices the crag by its best way over it (across, on its ledges), and a drill place on it goes to ground he stands on',()=>{
 const u=men[1];place(u,crag.x,crag.y,null);
 let flat=null;for(let r=2;r<300&&!flat;r+=3)for(let a=0;a<6.28&&!flat;a+=.3){const x=crag.x+Math.cos(a)*r,y=crag.y+Math.sin(a)*r;if(tanAt(x,y)<.2)flat={x,y};}
 const cc=S.steepCellCost(s,u,crag.x,crag.y),cf=S.steepCellCost(s,u,flat.x,flat.y);
 const q=s.standable({x:crag.x,y:crag.y}),moved=Math.hypot(q.x-crag.x,q.y-crag.y);
 console.log('  a cell of the crag adds '+cc.toFixed(0)+' m of flat walking a metre, the flat '+cf.toFixed(1)+'; a place on it moved '+moved.toFixed(1)+' m, to '+deg(tanAt(q.x,q.y))+' degrees');
 assert.ok(cc>1,'the crag priced '+cc);assert.equal(cf,0);
 assert.equal(S.canStandAt(s,crag.x,crag.y),false);assert.ok(moved>0&&moved<=SM.stand.reach+1.5&&S.canStandAt(s,q.x,q.y),'moved '+moved);
});

/* 33 to 37 degree snow, deep, with 30 m of it below and room across */
let slope=null;
for(let y=60;y<1940&&!slope;y+=11)for(let x=60;x<1940&&!slope;x+=11){const [gx,gy]=grad(x,y),f=Math.hypot(gx,gy);if(f<.65||f>.75)continue;
 const dx=-gx/f,dy=-gy/f;let good=true;
 for(let t=0;t<=30&&good;t+=3)for(const side of [-6,0,6]){const px=x+dx*t-dy*side,py=y+dy*t+dx*side,ff=tanAt(px,py);
  if(ff<.55||ff>.85||(S.snowFieldAt?S.snowFieldAt(s.snow,px,py):1)<.5){good=false;break;}}
 if(good)slope={x,y,f,dx,dy};}
assert.ok(slope,'no 35 degree snow slope on the pass');

ok('his feet go on 35 degree snow: his hands do not hold him, his axe does',()=>{
 const A=men[2],B=men[3];
 place(A,slope.x+slope.dy*4,slope.y-slope.dx*4,null);place(B,slope.x-slope.dy*4,slope.y+slope.dx*4,{axeOut:true});
 for(let i=0;i<30;i++)s.step(1/30);
 const a0={x:A.x,y:A.y,z:H(A.x,A.y)},b0={x:B.x,y:B.y,z:H(B.x,B.y)},slips=SM.stats.slips;
 S.footSlip(s,A);S.footSlip(s,B);
 assert.equal(SM.stats.slips,slips+2,'both slip');assert.ok(A.thrown&&B.thrown,'both down');
 let topA=0,topB=0,brA=0,brB=0;
 for(let i=0;i<25*30&&(A.thrown||B.thrown);i++){s.step(1/30);
  if(A.thrown){topA=Math.max(topA,Math.hypot(A.thrown.vx||0,A.thrown.vy||0));brA=Math.max(brA,A.thrown.brake||0);}
  if(B.thrown){topB=Math.max(topB,Math.hypot(B.thrown.vx||0,B.thrown.vy||0));brB=Math.max(brB,B.thrown.brake||0);}}
 const dA=Math.hypot(A.x-a0.x,A.y-a0.y),dB=Math.hypot(B.x-b0.x,B.y-b0.y);
 console.log('  '+deg(slope.f)+' degrees: his hands '+brA.toFixed(0)+' N at most, slid '+dA.toFixed(1)+' m (top '+topA.toFixed(1)+' m/s, down '+(a0.z-H(A.x,A.y)).toFixed(1)+' m); '+
  'his axe '+brB.toFixed(0)+' N, slid '+dB.toFixed(1)+' m (top '+topB.toFixed(1)+' m/s)');
 assert.ok(brB>brA,'the axe brakes harder');assert.ok(dB<dA*.6,'the axe holds him sooner: '+dB.toFixed(1)+' against '+dA.toFixed(1));
 assert.ok(dA>8,'hands hold him in '+dA.toFixed(1)+' m');
});

ok('his crampons go on by his hands, onto his feet, and weigh as weight on his feet does',()=>{
 const u=men[4];place(u,slope.x,slope.y,{axe:false});for(let i=0;i<15;i++)s.step(1/30);
 const kg0=S.footKg(u);assert.ok(s.handsStart(u,'crampOn'),'the act begins');
 let t=0;for(;t<300*30&&!u.climbKit.worn;t++)s.step(1/30);
 const it=S.outfitOf(u,s).items.find(q=>q.kind==='crampons'),dk=S.footKg(u)-kg0;
 console.log('  on in '+(t/30).toFixed(0)+' s (his craft '+S.mountainCraftOf(s,u).toFixed(2)+'): '+(it?it.what+' at his '+it.place:'not listed')+', his feet '+dk.toFixed(1)+' kg heavier as felt');
 assert.ok(u.climbKit.worn,'worn');assert.ok(it&&it.place==='feet','listed on his feet');assert.ok(Math.abs(dk-4)<1e-6,'felt '+dk);
});

ok('scrambling, his hands go to the slope and his trunk leans into it',()=>{
 const J=RD.J,N=Math.max(...Object.values(J))+1,P=new Float64Array(N*3),Q=new Float64Array(N*3);
 const a={x:0,y:0,g:0,facing:0,posture:'stand',moving:false,strideScale:0,pace:'walk',phase:1,feet:null,stepDir:null,weapon:'rifle',weaponId:null,hands:null,hc:'patrol',
  gait:{p:0},life:{t:0,seed:1,rate:1.6,sway:0},build:{h:1,seed:1,rate:1.6,steady:1},recoil:0,rise:0,shove:0,gunY:0,gunP:0,legs:0,headYaw:null,stoop:0,brace:null};
 /* up a 45 degree slope that rises ahead of him (facing east: his left is north, -y): his hands half a metre up it */
 RD.livingPose(P,a);const gf=1,pt=(f,l)=>[f,-l,gf*f+.04];const L=pt(.5,.24),R=pt(.5,-.24);
 RD.livingPose(Q,Object.assign({},a,{scramble:{lean:.88,side:0,sink:.18,back:.06,hands:[...L,...R],plane:[gf,0],slide:[1,1]}}));
 const onSlope=(j)=>Math.abs(Q[j*3+2]-(gf*Q[j*3]+.04));
 console.log('  chest forward '+(Q[J.chest*3]-P[J.chest*3]).toFixed(2)+' m, down '+(P[J.chest*3+2]-Q[J.chest*3+2]).toFixed(2)+' m; hands '+Q[J.lHa*3].toFixed(2)+' and '+
  Q[J.rHa*3].toFixed(2)+' m ahead of his feet, '+onSlope(J.lHa).toFixed(3)+' and '+onSlope(J.rHa).toFixed(3)+' m off the slope');
 assert.ok(Q[J.chest*3]-P[J.chest*3]>.2,'leaned');assert.ok(onSlope(J.lHa)<.02&&onSlope(J.rHa)<.02,'hands on the slope');
 assert.ok(Q[J.lHa*3]>.15&&Q[J.rHa*3]>.15,'hands ahead of him');
});

ok('off, the battle is as it was: no footing read, no climbing kit, no price on the crag',()=>{
 SM.on=false;try{const o=raise(61941968);for(let i=0;i<60;i++)o.step(1/30);
  assert.ok(o.units.every(v=>!v._foot&&!v.climbKit),'footing or kit read');assert.equal(S.steepCellCost(o,o.units[0],crag.x,crag.y),0);}
 finally{SM.on=true;}
});
console.log(n+' checks passed');
