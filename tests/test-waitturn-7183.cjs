/* Wait your turn 7.183: a man who finds a mate in the crossing ahead of him stops on his own legs (traverse.ts, the wait;
   locomotion.ts, the braking envelope), not at once.

   Shape and direction: a man running at a window another man is climbing through waits his turn; while he waits he
   slows no harder than his legs brake (his _lcap.brake), takes ground to stop (about v²/2a), and never stands in the
   window. A few seconds. node tests/test-waitturn-7183.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,TV=S.traverseModel,DT=1/30;
const tests=[];const test=(name,f)=>tests.push([name,f]);

/* test-traverse.cjs's village and window: open ground outside it and a room within. */
function village(seed){S.settings={mode:'battle',mapSize:240,environment:'winter'};const s=new S(seed||1);s.traverseSurvey();return s;}
function windowScene(s,back){
 for(const w of s._tvS.windows){
  const b=s.buildings[w.building];if(!b)continue;
  const thinX=w.w<=w.d,sg=thinX?Math.sign(b.x-w.x)||1:Math.sign(b.y-w.y)||1;
  const at=(k)=>thinX?{x:w.x+sg*k,y:w.y}:{x:w.x,y:w.y+sg*k};
  const out=at(-1.3),inn=at(2.5),far=at(-back);
  let clear=true;for(let k=1.3;k<=back;k+=.25){const p=at(-k);if(s.blocked(p.x,p.y,.35)||s.indoors&&s.indoors(p)){clear=false;break;}}
  if(!clear||s.blocked(inn.x,inn.y,.35)||s.indoors&&!s.indoors(inn))continue;
  return{w,thinX,sg,out,inn,far,at};
 }
 return null;
}
function soldier(s,at,not){
 const u=s.units.find(m=>m!==not&&!m.zombie&&m.alive&&!m.vehicle&&m.weapon==='RIFLE');
 Object.assign(u,{x:at.x,y:at.y,path:[],fatigue:0,suppression:0,memory:null,_tv:null,hp:100,_vx:0,_vy:0});
 if(s.postureNow)s.postureNow(u,'stand');
 return u;
}

test('a running man who finds the window taken brakes on his legs, takes ground to stop, and never stands in it',()=>{
 const s=village(1),sc=windowScene(s,7);assert(sc,'a window with 7 m of open ground before it');
 const a=soldier(s,sc.out);sc.w._tvGlass=0;
 a.path=s.pathTo(a,sc.inn);
 /* the first man into the window, and held there: the slot stays his while the second comes on */
 for(let i=0;i<120&&!(a._tv&&a._tv.go);i++){s.time+=DT;s.tick++;s.moveMan(a,DT);}
 assert(a._tv&&a._tv.go,'the first man is in the window');
 const b=soldier(s,sc.far,a);b.pace='run';b.paceOrder='run';
 const goal=sc.at(2.5+.6);b.path=s.pathTo(b,goal);
 let w0=null,b0=null,dmax=0,inside=false,v=0;const brake=()=>b._lcap?b._lcap.brake:0;
 for(let i=0;i<150;i++){
  const v0=Math.hypot(b._vx||0,b._vy||0),px=b.x,py=b.y;
  s.time+=DT;s.tick++;s.moveMan(b,DT);
  v=Math.hypot(b._vx||0,b._vy||0);
  const waiting=b._tv&&!b._tv.go;
  if(waiting&&!w0)w0={v:v0,x:b.x,y:b.y};
  if(w0&&!b0&&v0-v>.05)b0={v:v0,x:px,y:py};
  if(w0){dmax=Math.max(dmax,(v0-v)/DT);if(s.travCoverAt(b.x,b.y,.23)===3)inside=true;}
  if(w0&&v<.01)break;
 }
 assert(w0,'he waited his turn');
 assert(b0,'he braked');
 const run=Math.hypot(b.x-b0.x,b.y-b0.y),a_=brake(),need=b0.v*b0.v/(2*a_);
 console.log('  waits from '+w0.v.toFixed(2)+' m/s: hardest braking '+dmax.toFixed(1)+' m/s² (his legs '+a_.toFixed(1)+'); from '+b0.v.toFixed(2)+' m/s he stops in '+run.toFixed(2)+' m (v²/2a '+need.toFixed(2)+' m); now '+v.toFixed(2)+' m/s');
 assert(w0.v>1.5,'he was running when he saw it: '+w0.v.toFixed(2));
 assert(dmax<=a_*1.05+.1,'braked at '+dmax.toFixed(1)+' m/s², over his legs\' '+a_.toFixed(1));
 assert(run>=need*.8,'stopped in '+run.toFixed(2)+' m, short of the '+need.toFixed(2)+' m his legs need');
 assert(!inside,'he stood in the window while he waited');
 assert(v<.05,'he is still going at '+v.toFixed(2)+' m/s');
});

let n=0;for(const [name,f] of tests){f();n++;console.log('PASS '+name);}
console.log(n+' passed');
