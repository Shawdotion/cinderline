/* The Horde 7.0.5: shapes and directions. What the leader knows sets the house he chooses and how he posts it; the horde
   comes in from the side it was set on, the fast ones first; a mine goes off under one of the store's rows and wire slows
   them; a grenade with its pin out is never just gone; goggles are up at dusk and down at night; off, nothing is made.
   node tests/test-horde-705.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,HD=S.hordeModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(spec,seed){S.settings=JSON.parse(JSON.stringify(S.hordeSettings(spec,seed)));const s=new S(seed);s.setAutoplay(true);return s;}
const sides=(s)=>{const X=s.outbreak.hd,H=s.holdouts[X.hid];return new Set(H.postOrder.map(i=>{const w=H.windows.find(x=>x.i===i);return Math.round(w.out.x)+','+Math.round(w.out.y);})).size;};

test('what the leader knows sets what he weighs, the house he takes and how he posts it',()=>{
 const lo=S.hordeWeights(.1),hi=S.hordeWeights(.9);
 assert.ok(lo.windows===0,'a man who knows nothing does not count the windows');
 assert.ok(hi.windows<0&&hi.thin<0&&hi.field>0,'a trained one counts them, the ways in he cannot hold, and the field of fire');
 assert.ok(lo.big>hi.big,'the untrained are drawn to a big building');
 let allRound=0,fewer=0,n=0;
 for(const seed of [41,42,43]){
  const a=battle({who:'survivors',quality:'untrained',horde:60,prep:5,ground:'TOWN',side:'east'},seed);
  const b=battle({who:'survivors',quality:'elite',horde:60,prep:5,ground:'TOWN',side:'east'},seed);
  const ka=a.outbreak.hd.k,kb=b.outbreak.hd.k;
  assert.ok(kb>ka+.3,'the elite leader knows more ('+ka.toFixed(2)+' against '+kb.toFixed(2)+')');
  const ca=a.outbreak.hd.read.cands[0],cb=b.outbreak.hd.read.cands[0];
  n++;if(cb.t.thin<=ca.t.thin)fewer++;if(sides(b)>=sides(a))allRound++;
  assert.ok(b.outbreak.hd.read.R>a.outbreak.hd.read.R,'and looks further round');
 }
 assert.ok(fewer>=2,'his house leaves no more ways in open for the men he has, in most towns');
 assert.ok(allRound>=2,'and his posts cover as many sides or more');
});

test('the horde comes in from its own side, the fast ones first, and walks on across the town',()=>{
 const s=battle({who:'survivors',horde:120,mix:'mixed',prep:.5,side:'east',map:'small',country:'quiet'},44);
 const X=s.outbreak.hd;
 let first=null;
 for(let i=0;i<30*120&&!first;i++){s.step(1/30);if(s.Z&&s.Z.open&&s.Z.n){s.Z.forRows(z=>{if(!first&&z.alive)first=z;});}}
 assert.ok(first,'some of them came in');
 assert.ok(first.x>s.map.w*.75,'at the east edge ('+Math.round(first.x)+' of '+s.map.w+')');
 assert.equal(first.zombie,'runner','the first in is one of the fast ones');
 assert.ok(first.zs&&first.zs.target&&first.zs.target.x<s.map.w*.25,'walking on to the far side, not to the men');
 assert.ok(X.report&&X.report.total===120,'the horde is counted');
});

test('a dead man\'s window is given back, and a man kept back stays kept back',()=>{
 const s=battle({who:'infantry',horde:30,prep:5,side:'east',map:'small',country:'quiet'},41);
 const X=s.outbreak.hd,H=s.holdouts[X.hid];
 const [u,v]=H.members.map(id=>s.units[id]);
 const w=H.windows[0];
 s.holdoutPost(H,u,w,'post');
 assert.equal(w.post,u.id,'he is at the window');
 u.alive=false;u.dead=true;
 s.hordeKeepPlan(H);
 assert.notEqual(w.post,u.id,'killed, the window is not his any more');
 /* the holdout's work knows posts, watches and carries; the house's own tasks are left to the house */
 v.hold.task={kind:'reserve',at:{x:v.x,y:v.y},face:{x:0,y:0}};
 assert.equal(s.holdoutWork(v),false);
 assert.equal(v.hold.task&&v.hold.task.kind,'reserve','kept back, he is still kept back when he gets there');
});

test('a mine goes off under one of the store\'s rows, and wire slows them',()=>{
 const s=battle({who:'infantry',kit:'heavy',horde:30,prep:5,side:'west',map:'small',country:'quiet'},45);
 const y=s.map.h/2,x=s.map.w/2;
 const m0=(s.mines||[]).length;
 s.layMinefield(0,{x,y,angle:0,length:1,depth:1,count:1,marked:false,mix:{AP:1},surface:0});
 const mine=s.mines[s.mines.length-1];mine.x=x;mine.y=y;s.indexMines();
 /* one of them stepping onto it (put there: one walking would as likely be drawn off by the men in sight) */
 const z=s.spawnInfected({x:x-3,y},'walker','IDLE');
 for(let i=0;i<10;i++)s.step(1/30);
 z.x=mine.x+.1;z.y=mine.y;if(s.Z.indexStale)s.Z.indexStale();
 const before=HD.stats.rowMines;
 for(let i=0;i<5&&!mine.gone;i++)s.step(1/30);
 assert.ok(mine.gone,'the mine went off');assert.ok(HD.stats.rowMines>before,'under a row');
 assert.ok(s.mines.length>m0);
 /* wire across a row's way: its pace falls to the belt's */
 const s2=battle({who:'infantry',kit:'heavy',horde:30,prep:5,side:'west',map:'small',country:'quiet'},46);
 const by=s2.map.h/2,bx=s2.map.w/2;
 s2.layWireBelt(0,bx,by-6,bx,by+6,[]);
 const z2=s2.spawnInfected({x:bx-.2,y:by},'walker','ALERT',{E:.9,target:{x:bx+40,y:by},tau:600});
 assert.ok(s2.movementFactor(z2)<.2,'on the wire it barely moves ('+s2.movementFactor(z2).toFixed(2)+')');
 void z;
});

test('a grenade with its pin out is never just gone',()=>{
 const s=battle({who:'infantry',horde:30,prep:5,side:'west',map:'small',country:'quiet'},47);
 const u=s.units[s.outbreak.hd.ids[0]];
 u.grenadeLoad={FRAG:2};u.grenades=2;
 const h={act:'grenade',arg:{kind:'FRAG',at:{x:u.x+400,y:u.y}},kitOut:true,armed:true,steps:[],i:0};
 u.alive=false;
 const n0=(s.grenades||[]).length;
 s.kitStepEnd(u,h,{fx:'throw',ph:'cock',t0:s.time,t1:s.time});
 assert.equal((s.grenades||[]).length,n0+1,'a dead man\'s armed grenade falls live at his feet');
 assert.ok(s.grenades[s.grenades.length-1].fuseAt>s.time,'and its fuse is burning');
 u.alive=true;const h2={act:'grenade',arg:{kind:'FRAG',at:{x:u.x+400,y:u.y}},kitOut:true,armed:true,steps:[],i:0,tries:3};
 const pin=S.liveDropModel.stats.pinBack;
 s.kitStepEnd(u,h2,{fx:'throw',ph:'cock',t0:s.time,t1:s.time});
 assert.equal(S.liveDropModel.stats.pinBack,pin+1,'a man who cannot get it away puts the pin back');
});

test('goggles are up at dusk and down at night',()=>{
 const s=battle({who:'elite',horde:30,prep:5,timeOfDay:'dusk',map:'small',country:'quiet'},48);
 const u=s.units[s.outbreak.hd.ids[0]];u.nightSight=true;
 const out=(()=>{for(let i=0;i<40;i++){const p=s.standable({x:5+i*3,y:5});if(!s.indoors(p))return p;}return{x:5,y:5};})();
 u.x=out.x;u.y=out.y;
 assert.equal(s.gogglesOn(u),false,'outdoors at dusk the eye is better than the tube');
 s.timeOfDay='night';assert.equal(s.gogglesOn(u),true,'at night they are down');
 s.timeOfDay='dusk';S.gogglesDuskModel.on=false;
 try{assert.equal(s.gogglesOn(u),true,'off: down whenever it is not full day, as before');}finally{S.gogglesDuskModel.on=true;}
});

test('off, the horde mode makes nothing',()=>{
 HD.on=false;
 try{const s=battle({who:'survivors',horde:50},49);assert.ok(!s.outbreak.hd,'no plan, no horde');}finally{HD.on=true;}
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){failed++;console.log('FAIL -',n,'\n  ',e.message);}}
console.log(failed?failed+' failed':'all '+tests.length+' pass');
process.exit(failed?1:0);
