/* Quick word 7.388: shapes and directions. A flick's eighth of a turn is the way the mouse went; every order on the
   rings is a sentence the order line reads whole. "There" is a place only to the men who see his arm: in the open they
   do, and a man lying in long grass is not seen pointing, so his men ask "Where?"; with a range in it the words alone
   carry it. By hand with no words, a signal or nothing. Through trees the section's shape comes from how far a man is
   seen in that wood, and is put back when the move is over; through houses each file keeps to a wall; a street is
   cleared house by house, out to the next door when one is clear.
   node tests/test-quickword-7388.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,W=S.wordModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(biome,seed){
 S.settings={mode:'skirmish',squads:2,mapSize:900,fires:'off',biome};
 const s=new S(seed||23);s.setAutoplay(false);s.setControl('blue');
 for(let i=0;i<60;i++)s.step(1/30);
 const sec=s.squads.filter(q=>q.team===0).sort((a,b)=>s.sectionMembers(b.key).length-s.sectionMembers(a.key).length)[0];
 const u=s.unitById(s.commandNet.squads[sec.key].leader);s.possess(u);
 return{s,u,key:sec.key,men:s.sectionMembers(sec.key).filter(v=>v!==u)};
}
/* the man in the player's hands keeps the posture the player gives him (the page's POV holds it; headless, a halt would
   lay him down) */
const run=(b,sec,posture,until)=>{for(let i=0;i<Math.round(sec*30);i++){b.u.posture=posture||'stand';b.u.stanceOrder=b.u.posture;b.s.step(1/30);if(until&&until())return true;}return false;};
const thickest=(s)=>{let best=null,bs=0;for(const t of s.trees){let n=0;for(const q of s.trees)if(Math.hypot(q.x-t.x,q.y-t.y)<18)n++;if(n>bs){bs=n;best=t;}}return best;};
const village=(s)=>{let best=null,bn=0;for(const h of s.buildings){if(!h||h.ruined||!(s.planOf(h)?.rooms?.length))continue;let n=0;
 for(const g of s.buildings)if(g&&!g.ruined&&g!==h&&Math.hypot(g.x-h.x,g.y-h.y)<60&&s.planOf(g)?.rooms?.length)n++;if(n>bn){bn=n;best=h;}}return best;};
/* the section halted round its leader, 14 m behind them, in the open or in the thickest wood */
function halted(biome,inWood,posture){
 const b=battle(biome),{s,u,men}=b;
 let cx=0,cy=0;for(const v of men){cx+=v.x;cy+=v.y;}cx/=men.length;cy/=men.length;
 if(inWood){const t=thickest(s),dx=t.x+3-cx,dy=t.y+3-cy;for(const v of [...men,u]){v.x+=dx;v.y+=dy;v.path=[];}cx+=dx;cy+=dy;}
 const f=Math.atan2(cy-u.y,cx-u.x);u.x=cx-Math.cos(f)*14;u.y=cy-Math.sin(f)*14;u.facing=u.head=f;u.path=[];for(const v of men)v.path=[];
 if(CinderSim.menMoved)CinderSim.menMoved();
 const R=s.readOrder(u,'halt',{at:null,yaw:f});s.sayOrders(u,R.orders.map(r=>r.o));run(b,4,posture);
 b.face=f;return b;
}
function pointed(b,text,posture,opts){
 const {s,u}=b,side=b.face+Math.PI/2,at={x:u.x+Math.cos(side)*60,y:u.y+Math.sin(side)*60};
 const R=s.readOrder(u,text,{at,yaw:side,...(opts||{})});const ok=R.orders.filter(r=>!r.error);
 assert.ok(ok.length,text+': '+JSON.stringify(R.orders.map(r=>r.error)));
 s.sayOrders(u,ok.map(r=>r.o));const q=s._wordQ.find(q=>q.o.by===u.id&&q.o.kind==='move');
 const t0=s.time,when=new Map();
 run(b,8,posture,()=>{for(const id of q.heard)if(!when.has(id))when.set(id,s.time-t0);return false;});
 return{q,when,R:ok[0]};
}

test('a flick is the eighth of a turn the mouse went, clockwise from up; short of 24 px it is a tap',()=>{
 assert.equal(S.quickSlot(0,-30),0);assert.equal(S.quickSlot(30,0),2);assert.equal(S.quickSlot(0,30),4);assert.equal(S.quickSlot(-30,0),6);
 assert.equal(S.quickSlot(26,-22),1);   // 34 px at 49.8 degrees: up-right
 assert.equal(S.quickSlot(10,10),-1);
});
test('every order on every ring is a sentence the order line reads whole',()=>{
 const {s,u}=battle('summer'),at={x:u.x+40,y:u.y};
 /* (the ride row is said from a seat: on foot there is no driver to name) */
 for(const [ctx,row] of Object.entries(W.quick.rings))if(ctx!=='ride')for(const p of [...row.ring,typeof row.tap==='string'?row.tap:null]){
  if(!p)continue;const R=s.readOrder(u,p,{at,yaw:0});
  /* read whole: an order of a kind, or one the ground here does not allow (no houses that way, no wagon), never words
     the line could not place */
  assert.ok(R.orders.length&&R.orders.every(r=>r.o&&r.o.kind||r.error&&!/What are they to do/.test(r.error)),ctx+': "'+p+'" read as nothing');
  assert.deepEqual(R.rest,[],ctx+': "'+p+'" left words over');
 }
});
test('in the open his men see where he points, each in his own time; said with a range, they all have it as it is said',()=>{
 const a=pointed(halted('summer',false),'move there');
 assert.equal(a.when.size,a.q.saw?a.q.heard.size:a.when.size);
 assert.ok(a.when.size>=5,'saw it: '+a.when.size);
 const T=[...a.when.values()];assert.ok(Math.max(...T)-Math.min(...T)>.3,'one moment for all: '+T);
 const b=pointed(halted('summer',false),'sixty, right, move there');
 const U=[...b.when.values()];assert.ok(U.length>=5&&Math.max(...U)-Math.min(...U)<.05,'not as said: '+U);
});
test('a leader lying in long grass is not seen pointing: his men ask "Where?"',()=>{
 const b=halted('woodland',true,'prone'),g=b.s.swardAt(b.u.x,b.u.y);
 assert.ok(g&&g.height>.5,'grass '+(g&&g.height));
 const a=pointed(b,'move there','prone');
 assert.equal(a.when.size,0);
 assert.ok(a.q.whereBy!=null,'nobody asked');
});
test('by hand there is a signal or nothing: a point goes without a word, an assault does not go at all',()=>{
 const {s,u}=battle('summer'),at={x:u.x+40,y:u.y};
 const R=s.readOrder(u,'move there',{at,yaw:0,quiet:true});
 assert.ok(!R.orders[0].error&&/points/.test(R.orders[0].said),R.orders[0].said);
 const C=s.readOrder(u,'assault there',{at,yaw:0,quiet:true});
 assert.match(C.orders[0].error||'',/no signal/);
});
/* the place said in words, so that all have it as it is said: in the thickest wood the trunks stand on the lines to his
   arm as often as not (they ask "Where?"), and this is a test of the shape, not of the trunks */
test('through the trees the shape is the wood\'s, and goes back when the move is done with',()=>{
 const b=halted('woodland',true),{s,u}=b,sec=s.sectionState(b.key),was=sec.word&&sec.word.shape||null;
 const to={x:u.x+Math.cos(b.face)*60,y:u.y+Math.sin(b.face)*60};
 const R=s.readOrder(u,'through the trees, sixty, right',{at:to,yaw:b.face});assert.ok(R.orders[0].o&&R.orders[0].o.via==='woods',JSON.stringify(R.orders[0].error));
 s.sayOrders(u,R.orders.map(r=>r.o));
 run(b,14,'stand',()=>!!(sec.word&&sec.word.via));
 const v=sec.word&&sec.word.via;assert.ok(v&&v.see>0,'no way kept: '+JSON.stringify(s.wordLast&&{whole:s.wordLast.whole,heard:s.wordLast.heard}));
 assert.equal(sec.word.shape,v.see<W.via.woods.thick?'file':'stagger');
 assert.ok(sec.word.spread<=1);
 const H=s.readOrder(u,'halt',{at:null,yaw:b.face});s.sayOrders(u,H.orders.map(r=>r.o));
 run(b,6,'stand',()=>!sec.word.via);
 assert.equal(sec.word.via,null);assert.equal(sec.word.shape,was);
});
test('a street, house by house: the houses on the way, nearest first; out to the next door when one is clear',()=>{
 const b=battle('summer'),{s,u}=b,h=village(s),sec=s.sectionState(b.key);
 const start=s.standable({x:h.x-50,y:h.y}),to={x:h.x+45,y:h.y};
 let i=0;for(const v of [u,...b.men]){const p=s.standable({x:start.x-i*1.5,y:start.y+(i%2?1.5:-1.5)});v.x=p.x;v.y=p.y;v.path=[];i++;}
 if(CinderSim.menMoved)CinderSim.menMoved();
 const R=s.readOrder(u,'clear the houses to there',{at:to,yaw:0}),o=R.orders[0].o;
 assert.ok(!R.orders[0].error&&o.street&&o.houses.length>=2,JSON.stringify(R.orders[0].error));
 const along=o.houses.map(id=>s.buildings.find(x=>x&&x.id===id)).map(x=>(x.x-u.x)*(to.x-u.x)+(x.y-u.y)*(to.y-u.y));
 assert.ok(along.every((a,k)=>!k||a>=along[k-1]),'not nearest first');
 s.sayOrders(u,[o]);
 assert.ok(run(b,8,'stand',()=>!!(sec.word&&sec.word.street&&sec.task&&sec.task.id===sec.word.street.task)),'never taken up');
 const st=sec.word.street;assert.equal(sec.task.type,'CLEAR');assert.equal(sec.task.building,o.houses[0]);
 /* the first house reported clear by its own clearing: the next task is to its neighbour's door */
 assert.ok(run(b,4,'stand',()=>!!(sec.cqc&&sec.cqc.task===st.task)),'no clearing begun');
 sec.status='BUILDING CLEAR';s.step(1/30);
 assert.equal(st.i,1);assert.equal(st.phase,'move');
 const g=s.commandNet.squads[b.key].order.task,nb=s.buildings.find(x=>x&&x.id===o.houses[1]);
 assert.equal(g.type,'MOVE');assert.ok(Math.hypot(g.at.x-nb.x,g.at.y-nb.y)<Math.max(nb.w||0,nb.d||0)+6,'not at the next house');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n   ',e&&e.message);}}
console.log(failed?failed+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
