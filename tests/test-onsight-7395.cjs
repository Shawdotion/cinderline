/* On sight 7.395: the marks and the minds they make, contact fought on sight, the danger first, a wounded man at his own
   wounds covered and taken, and the developer's monitor that is not there in a player's game and never changes a
   battle. Shape and direction, on the yard's village, eight a side; about two minutes.
   node tests/test-onsight-7395.cjs */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert'),{execFileSync}=require('node:child_process');
globalThis.CINDER_DEV=true;   // the monitor is a developer's instrument (why-layers.ts): this test is the developer
const log=console.log;console.log=()=>{};
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
console.log=log;
const S=CinderSim.Simulation,P=S.prototype;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const arena=(seed,minds)=>{S.settings=Object.assign({},S.arenaLaunch({floor:'yard',problem:'village',match:'8:8',tiers:['regular','regular'],arms:'rifles',lights:'on'}),{aiProfile:'tactical'},minds?{minds}:{});
 const s=new S(seed);s.setAutoplay(true);return s;};
const men=(s,t)=>s.units.filter(u=>u.team===t&&!u.vehicle&&!u.zombie&&!u.civilian);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

test('the marks: three, all 7.395; a side is fought without one; each man is asked his own side\'s mind',()=>{
 for(const k of ['onsight','danger','cover']){const M=S.mindMarks[k];assert(M&&M.edition==='7.395'&&M.model&&M.label,k);}
 const m=S.mindParse('new -danger');assert(m.edition===null&&m.minus.has('danger')&&!m.minus.has('cover'));
 assert.deepStrictEqual(S.mindEditions().slice(0,2),['before','7.395']);   // (a later edition may add marks of its own)
 let s=arena(1,['new','7.393']);
 const b=men(s,0)[0],r=men(s,1)[0];
 assert(s.mindHas(b,'onsight')&&!s.mindHas(r,'onsight')&&!s.mindHas(r,'cover'),'blue new, red 7.393');
 s=arena(1,['new -cover','new']);
 assert(!s.mindHas(men(s,0)[0],'cover')&&s.mindHas(men(s,0)[0],'onsight')&&s.mindHas(men(s,1)[0],'cover'),'blue without cover');
});

test('the danger first: a man with his muzzle on him, further off, outweighs a nearer one looking away',()=>{
 const s=arena(1,null),u=men(s,0)[0],[a,b]=men(s,1);
 a.x=u.x+20;a.y=u.y;a.facing=Math.PI;a.raise=1;
 b.x=u.x;b.y=u.y+12;b.facing=Math.PI/2;b.raise=0;b.shotAt=-99;a.shotAt=-99;
 const da=s.dangerOf(u,a,20,s.time),db=s.dangerOf(u,b,12,s.time);
 assert(da>2*db,'on him at 20 m '+da.toFixed(1)+', looking away at 12 m '+db.toFixed(1));
});

test('contact on sight: the newest mind reacts sooner and puts more down than 7.393, either side of the yard',()=>{
 const react=[[],[]],down=[0,0];
 for(const minds of [['new','7.393'],['7.393','new']]){
  const s=arena(1,minds);while(s.time<150&&!s.result)s.step(1/30);
  const R=s.arenaRecord();
  for(const k in R.men){const m=R.men[k],side=minds[m.team]==='new'?0:1;
   if(m.sightAt!=null&&m.reactAt!=null)react[side].push(m.reactAt-m.sightAt);
   if(m.downAt!=null)down[1-side]++;}
 }
 const med=x=>{const y=[...x].sort((p,q)=>p-q);return y.length?y[y.length>>1]:Infinity;};
 assert(med(react[0])<med(react[1]),'median reaction new '+med(react[0]).toFixed(1)+' s, 7.393 '+med(react[1]).toFixed(1)+' s');
 assert(down[0]>down[1],'put down: new '+down[0]+', 7.393 '+down[1]);
});

/* one red man, a bleeding arm, in the open in front of the blue section; every other red off the field */
function wounded(minds,secs){
 const s=arena(3,minds);while(s.time<1)s.step(1/30);
 const blue=men(s,0),red=men(s,1),R=red[0];
 const c={x:blue.reduce((a,u)=>a+u.x,0)/blue.length,y:blue.reduce((a,u)=>a+u.y,0)/blue.length};
 const e={x:red.reduce((a,u)=>a+u.x,0)/red.length,y:red.reduce((a,u)=>a+u.y,0)/red.length};
 const D=dist(c,e),ux=(e.x-c.x)/D,uy=(e.y-c.y)/D;
 for(const u of red)if(u!==R){u.editorRemoved=true;u.alive=false;u.x=-500;u.y=-500;u.path=[];}
 let at=null;for(let k=40;k<D&&!at;k+=2){const x=c.x+ux*k,y=c.y+uy*k;if(!s.blocked(Math.round(x),Math.round(y),.4))at={x,y};}
 R.x=at.x;R.y=at.y;R.path=[];R.posture='prone';s.addWound(R,'arms',.6,'gunshot');
 /* rounds that left a gun at him, not asks to fire: most asks are refused while a weapon comes up (raise.ts) */
 let at_=0,covered=0,holds=new Set();const sh=s.shoot;s.shoot=function(u,v){const b=this.stats.shots;const r=sh.apply(this,arguments);if(v===R)at_+=this.stats.shots-b;return r;};
 while(s.time<secs&&!s.result){s.step(1/30);for(const u of blue)if(u.coverOn===R.id&&s.time-(u.coverAt??-99)<.8){covered++;holds.add(u.coverHold);}}
 return{s,R,rounds:at_,covered,holds};
}
test('a man at his own wounds: 7.393 shoots him; the newest mind holds its fire, covers him and takes him',()=>{
 const old=wounded(['7.393','7.393'],45),now=wounded(['new','new'],60);
 assert(old.rounds>0,'7.393 fired '+old.rounds+' rounds at him');
 assert.strictEqual(now.rounds,0,'the newest mind fired at him');
 assert(now.covered>0&&[...now.holds].every(h=>['aim','high','low'].includes(h)),'somebody covered him, weapon '+[...now.holds].join('/'));
 assert(now.R.pw||now.R.alive||now.R.incapacitated,'taken, or still there');
});

test('called on, alone, he answers by the overrun\'s own weighing; with his own about him he is not asked; at his wounds the overrun waits',()=>{
 const s=arena(3,null);while(s.time<1)s.step(1/30);
 const blue=men(s,0),red=men(s,1),R=red[0],B=blue[0];
 for(const u of red)if(u!==R){u.editorRemoved=true;u.alive=false;u.x=-500;u.y=-500;}
 R.x=B.x+20;R.y=B.y;s.addWound(R,'arms',.6,'gunshot');s.addWound(R,'legs',.4,'gunshot');
 /* his own man beside him: not asked */
 const M=red[1];M.editorRemoved=false;M.alive=true;M.x=R.x+3;M.y=R.y;
 for(const v of blue.slice(1))v.x=B.x-60;
 s.callOn(B,R);assert.strictEqual(R.coverCall.answer,'not alone');assert(!R.pw);
 M.alive=false;M.editorRemoved=true;M.x=-500;
 /* at his wounds, two of them standing over him: the overrun waits for his dressing */
 blue[1].x=R.x-6;blue[1].y=R.y;blue[2].x=R.x+6;blue[2].y=R.y;B.x=R.x;B.y=R.y-6;
 R.treating=R.id;R.corneredDecision=false;R.lastStand=false;
 s.resolveSurrender();assert(!R.pw&&!R.corneredDecision,'decided with his hands on a tourniquet');
 R.treating=null;
 s.callOn(B,R);assert(['gave','fought'].includes(R.coverCall.answer),'answered '+R.coverCall.answer);
 assert(R.coverCall.answer==='gave'?!!R.pw:R.lastStand===true,'and his answer stands');
});

test('the monitor: nothing installed in a player\'s game; watched or not, the battle is the same to the bit',()=>{
 const child=(env)=>execFileSync(process.execPath,['-e',`
  const fs=require('fs'),path=require('path'),G=${JSON.stringify(GAME)};
  if(process.env.DEV)globalThis.CINDER_DEV=true;
  const log=console.log;console.log=()=>{};
  for(const [,f] of fs.readFileSync(path.join(G,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(G,f));}
  console.log=log;const S=CinderSim.Simulation;
  S.settings=Object.assign({},S.arenaLaunch({floor:'yard',problem:'village',match:'8:8',tiers:['regular','regular'],arms:'rifles',lights:'on'}),{aiProfile:'tactical'});
  const s=new S(5);s.setAutoplay(true);
  if(process.env.WATCH){s.whyWatchAll(true);s.whyWatch(s.units.find(u=>!u.vehicle),true);}
  while(s.time<40&&!s.result)s.step(1/30);
  let h=2166136261>>>0;const b=new Float64Array(1),c=new Uint8Array(b.buffer);
  for(const u of s.units)for(const x of [u.x,u.y,u.hp,u.rounds]){b[0]=+x||0;for(let i=0;i<8;i++){h^=c[i];h=Math.imul(h,16777619)>>>0;}}
  log(JSON.stringify({dev:!!S.whyDev,watch:typeof S.prototype.whyWatch,hash:h}));`],{env:Object.assign({},process.env,env),encoding:'utf8'}).trim().split('\n').pop();
 const off=JSON.parse(child({DEV:'',WATCH:''})),idle=JSON.parse(child({DEV:'1',WATCH:''})),all=JSON.parse(child({DEV:'1',WATCH:'1'}));
 assert(!off.dev&&off.watch==='undefined','a player\'s game has no monitor');
 assert(idle.dev&&all.watch==='function');
 assert(off.hash===idle.hash&&idle.hash===all.hash,'hashes '+off.hash+' '+idle.hash+' '+all.hash);
});

let fails=0;const t0=Date.now();
for(const [n,f] of tests){const t=Date.now();try{f();log('ok   '+n+' ('+(Date.now()-t)+' ms)');}catch(e){fails++;log('FAIL '+n+'\n    '+(e&&e.message||e));}}
log(fails?fails+' failed':'all '+tests.length+' passed',(Date.now()-t0)+' ms');
process.exit(fails?1:0);
