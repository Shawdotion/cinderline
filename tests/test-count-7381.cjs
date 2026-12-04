/* Those that count 7.38.1: shapes and directions. A man's fire plan against the infected and his reading of what is
   coming at his hands look only at the infected that can count (one he has made out, the one he fires at, one within
   arm's feel) instead of every one in a 120 m box, and his armed mates are counted asking first where each man stands;
   the plans are the ones the old walk made, plan for plan, and the battle is the same battle.
   node tests/test-count-7381.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,P=S.prototype,ZF=S.zFireModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* the play hub's evacuation, smaller: a platoon into an overrun town */
function outbreak(seed,men){const M=S.outbreakModel.missions.evacuate;
 S.settings={aiProfile:'tactical',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',scenario:'outbreak',
  outbreak:{mission:'evacuate',men,stage:'overrun'},squads:Math.max(3,Math.ceil(men/6)),mapSize:M.map,timeOfDay:M.tod,armour:'none',
  transport:'none',fireSupport:'none',drones:0,obstacles:'none',biome:'summer',country:'off',districtStyle:M.ground,compactLayout:'',
  landingPrep:{},factions:['coalition','federation'],season:'auto'};
 const s=new S(seed);s.setAutoplay(true);return s;}
const digest=s=>{const dv=new DataView(new ArrayBuffer(8));let H=0x811c9dc5;const mix=v=>{dv.setFloat64(0,+v||0);for(let i=0;i<8;i++)H=Math.imul(H^dv.getUint8(i),16777619)>>>0;};
 for(const u of s.units){mix(u.x);mix(u.y);mix(u.angle);mix(u.alive?1:0);mix(u.suppression);mix(u.morale);mix(u.hp);}
 const c=s.Z.c;for(let r=0;r<s.Z.n;r++){mix(c.x[r]);mix(c.y[r]);mix(c.flag[r]);}mix(s.stats.shots);mix(s.stats.hits);return H.toString(16);};
const armed=s=>s.units.filter(u=>u.alive&&u.team===0&&!u.zombie&&!u.civilian&&!u.vehicle&&!u.editorRemoved);
/* each man's plan at the nearest infected he has made out, asked afresh (the step's cache cleared) */
function plans(s){
 const out=[];
 for(const u of armed(s)){
  const id=(u.seen||[]).find(i=>typeof i==='number'&&i>=16777216);if(id==null)continue;
  const t=s.unitById(id);if(!t)continue;u._zfp=null;
  const p=s.zFirePlan(u,t);u._zfp=null;out.push(u.id+':'+JSON.stringify(p));
 }
 return out;}

/* one battle, 60 s in (the first infected are on the men by then): plans and threats, the walk as it was and is */
let s=null;
const late=()=>s||(s=(()=>{const b=outbreak(7,40);for(let i=0;i<30*60;i++)b.step(1/30);return b;})());

test('each man\'s fire plan is the one the whole walk made',()=>{
 const b=late();
 ZF.few=false;let was;try{was=plans(b);}finally{ZF.few=true;}
 const now=plans(b);
 assert.ok(now.length>=10,'men with an infected in sight to plan against ('+now.length+')');
 assert.deepEqual(now,was);
});

test('so is what he reads as coming at his hands',()=>{
 const b=late(),M=S.meleeModel&&S.meleeModel.mind;assert.ok(M,'the melee mind is loaded');
 const read=()=>armed(b).map(u=>u.id+':'+b.meleeThreats(u,1).map(th=>(th.v?th.v.id:'crowd')+'@'+th.t.toFixed(6)).join(','));
 M.few=false;let was;try{was=read();}finally{M.few=true;}
 const now=read();
 assert.ok(now.some(l=>l.includes('@')),'some men have something coming at them');
 assert.deepEqual(now,was);
});

test('a plan looks at a handful of the infected, not the whole box',()=>{
 const b=late();let visits=0;const near=P.forInfectedNear;
 const count=f=>{visits=0;P.forInfectedNear=function(x,y,r,fn){return near.call(this,x,y,r,v=>{visits++;fn(v);});};
  try{f();}finally{P.forInfectedNear=near;}return visits;};
 const on=count(()=>plans(b));
 ZF.few=false;let off;try{off=count(()=>plans(b));}finally{ZF.few=true;}
 assert.ok(on<off/2,'rows handed to the plans: '+on+' against '+off);
});

test('his armed mates are the ones the whole roll gives, up to five',()=>{
 const b=late(),dist=CinderSim.dist;let n=0,some=0;
 for(const u of armed(b)){
  const id=(u.seen||[]).find(i=>typeof i==='number'&&i>=16777216);if(id==null)continue;
  const t=b.unitById(id);if(!t)continue;u._zfp=null;const p=b.zFirePlan(u,t);u._zfp=null;
  /* the 7.38 count, word for word */
  let f=0;
  for(const v of b.units){if(f>=5)break;if(v===u||!v.alive||v.team!==u.team||v.zombie||v.civilian||v.vehicle||v.incapacitated||v.editorRemoved)continue;
   if(Math.abs(v.x-u.x)<12&&Math.abs(v.y-u.y)<12&&dist(v,u)<12&&((v.rounds||0)>0||(v.magazines||[]).some(m=>m.rounds>0)))f++;}
  assert.equal(p.friends,f,'man '+u.id);n++;if(f>0)some++;
 }
 assert.ok(n>=10&&some>0,'plans with mates beside them ('+some+' of '+n+')');
});

test('the battle is the same battle, the walk as it was or as it is',()=>{
 const run=few=>{ZF.few=few;const M=S.meleeModel&&S.meleeModel.mind;if(M)M.few=few;
  try{const b=outbreak(3,30);for(let i=0;i<30*30;i++)b.step(1/30);return digest(b)+' shots '+b.stats.shots;}finally{ZF.few=true;if(M)M.few=true;}};
 const on=run(true),off=run(false);
 assert.equal(on,off);
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n      '+(e&&e.message));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
