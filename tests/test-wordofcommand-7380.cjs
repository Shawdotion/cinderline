/* Word of command 7.380: shapes and directions. Which sides are the player's is one switch (watch, blue, red, both); in
   a man's body the ears are his own sets; an order said from the man in the player's hands is a call, heard by those it
   reaches (and, beyond his voice, by those whose own sets hear it on the section's net) and acted on by them, spacing
   and shape included; and that man gets into a vehicle by his own door, sits, and gets out again, still in the
   player's hands. The order line: typed words read into who, what, where, how and when (nothing said until he says it);
   hold fire and get down are each man's own, said to a fire team and kept by that team alone; an order on his word
   waits in the men who heard it until "go" reaches them, one on his shot until his report does, and a shot fired before
   the words were out of his mouth is not the one they wait for.
   node tests/test-wordofcommand-7380.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function battle(seed){
 S.settings={mode:'skirmish',squads:2,mapSize:900,fires:'off',biome:'summer'};
 const s=new S(seed);s.setAutoplay(false);s.setControl('blue');
 for(let i=0;i<60;i++)s.step(1/30);
 return s;
}
const run=(s,sec,until)=>{for(let i=0;i<Math.round(sec*30);i++){s.step(1/30);if(until&&until())return true;}return false;};
const moved=()=>{if(CinderSim.menMoved)CinderSim.menMoved();};
/* where his look ends: k metres the way he faces */
const look=(u,k)=>{const f=u.facing||0;return{at:{x:u.x+Math.cos(f)*k,y:u.y+Math.sin(f)*k},yaw:f};};
/* his held order of that kind ('word' or 'shot'), as the battle keeps it */
const held=(s,u,on)=>(s._wordQ||[]).find(q=>q.o.by===u.id&&q.o.trigger===on);
/* blue's largest section, its leader in the player's hands */
function take(s){
 const sec=s.squads.filter(q=>q.team===0).sort((a,b)=>s.sectionMembers(b.key).length-s.sectionMembers(a.key).length)[0];
 const node=s.commandNet&&s.commandNet.squads[sec.key];
 const u=s.unitById(node&&node.leader)||s.sectionMembers(sec.key)[0];
 s.possess(u);return {u,key:sec.key};
}

test('one switch says which sides are the player\'s, and watching holds neither',()=>{
 const s=battle(23);
 for(const [name,blue,red] of [['watch',false,false],['blue',true,false],['red',false,true],['both',true,true],['blue',true,false]]){
  assert.equal(s.setControl(name),name);
  assert.equal(s.playerHolds(0),blue,name+': blue');
  assert.equal(s.playerHolds(1),red,name+': red');
  assert.equal(!!s.autoplay,name==='watch',name+': autoplay');
 }
});

test('in a man\'s body his ears are his own: not the other side\'s net, not his own voice, not a word said face to face',()=>{
 const s=battle(23);const {u}=take(s);
 assert.equal(s.radioManHears({team:1-u.team,from:-1,quality:.9,net:'SQUAD:x'},u).why,'net');
 assert.equal(s.radioManHears({team:u.team,from:u.id,quality:.9,net:'SQUAD:'+u.squad},u).why,'self');
 assert.equal(s.radioManHears({team:u.team,from:-1,quality:null},u).why,'face');
 run(s,20);
 const r=(s.radioTraffic?s.radioTraffic(u.team,0):[]).find(x=>x.team===u.team&&x.from!==u.id&&x.quality!=null);
 if(r){const h=s.radioManHears(r,u);assert.equal(typeof h.heard,'boolean');assert.ok(['','weak','net','set'].includes(h.why),'why '+h.why);}
});

test('an order said aloud reaches the men a voice carries to; a man beyond it has it only from his own set, after its air time',()=>{
 const W=S.wordModel,was=W.radio;
 try{
  for(const radio of [false,true]){
   W.radio=radio;
   const s=battle(23);const {u,key}=take(s);
   const men=s.sectionMembers(key).filter(v=>!v.possessed);
   const far=men[men.length-1];
   far.x=Math.min(s.map.w-5,u.x+90);far.y=u.y;far.path=[];moved();
   const t0=s.time,r=s.sayOrder(u,{kind:'hold'});
   assert.ok(r&&r.said,'not said: '+JSON.stringify(r));
   let at=null;run(s,5,()=>{if(at==null&&s.wordLast.ids.includes(far.id))at=s.time-t0;return false;});
   const L=s.wordLast;
   assert.ok(L.heard>=1&&L.heard<=L.of,'heard '+L.heard+' of '+L.of);
   if(!radio){assert.equal(at,null,'with no radio, a man 90 m off heard a call that carries about 30 m');continue;}
   assert.ok(r.radio,'a man 90 m off and a set on him: the order should go on the air');
   const rec=s.radioLog.filter(x=>x.from===u.id&&x.type==='ORDER').pop();
   assert.ok(rec&&rec.net==='SQUAD:'+key,'not on his section\'s net');
   assert.ok(at!=null,'his own set did not bring it');
   assert.ok(at>=rec.seconds-.05,'heard on the air at '+at.toFixed(2)+' s, before its '+rec.seconds.toFixed(2)+' s were said');
  }
 }finally{W.radio=was;}
});

test('spacing and shape said aloud change the section\'s own spacing and shape',()=>{
 const s=battle(23);const {u,key}=take(s);
 let r=s.sayOrder(u,{kind:'spread',spread:'wide'});assert.ok(r&&r.said,JSON.stringify(r));
 run(s,3);
 assert.ok(s.sectionAI[key].word&&s.sectionAI[key].word.spread>1,'spread '+JSON.stringify(s.sectionAI[key].word));
 r=s.sayOrder(u,{kind:'spread',spread:'close'});run(s,3);
 assert.ok(s.sectionAI[key].word.spread<1,'closed up '+JSON.stringify(s.sectionAI[key].word));
 r=s.sayOrder(u,{kind:'shape',shape:'file'});run(s,3);
 assert.equal(s.sectionAI[key].word.shape,'file');
});

test('the man in the player\'s hands gets in by his own door, sits, and gets out again, still the player\'s',()=>{
 const s=battle(23);
 const v=(s.vehicles||[]).find(x=>x.team===0&&x.hp>0&&(s.vehicleClass(x).seats||0)>0);
 assert.ok(v,'no blue vehicle with seats');
 const u=s.units.filter(x=>x.team===0&&x.alive&&!x.vehicle).sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y))[0];
 s.possess(u);
 const a=v.angle||0,half=(v.d||s.vehicleClass(v).d||2)/2;
 u.x=v.x-Math.sin(a)*(half+1.2);u.y=v.y+Math.cos(a)*(half+1.2);u.path=[];
 u.ctrl.yaw=Math.atan2(v.y-u.y,v.x-u.x);u.facing=u.ctrl.yaw;moved();
 assert.equal(s.boardableNear(u),v,'the vehicle beside him is not offered');
 const crew=(v.crew||[]).filter(c=>!c.passenger&&!c.dismounted).length;
 let r=s.boardByHand(u,v);
 if(r.error&&r.at){u.x=r.at.x;u.y=r.at.y;moved();r=s.boardByHand(u,v);}
 assert.ok(r.said,'E did nothing: '+JSON.stringify(r));
 assert.ok(run(s,20,()=>u.mounted!=null),'not in his seat after 20 s');
 assert.ok(u.possessed,'let go as he sat');
 run(s,2);
 r=s.getOutByHand(u);assert.ok(r&&r.said,'E in the seat did nothing: '+JSON.stringify(r));
 assert.ok(run(s,25,()=>u.alive&&u.mounted==null&&!u.board),'not out after 25 s');
 assert.ok(u.possessed,'let go getting out');
 assert.equal((v.crew||[]).filter(c=>!c.passenger&&!c.dismounted).length,crew,'the crew got out with him');
});

test('the order line reads who, what, where, how and when from his words, and says nothing until he says it',()=>{
 const s=battle(23);const {u,key}=take(s);
 const all=s.sectionMembers(key).filter(v=>v!==u).length,said=S.wordModel.stats.said,last=s.wordLast;
 let R=s.readOrder(u,'A team, rapid fire there, on my shot',look(u,80));
 assert.equal(R.orders.length,1,JSON.stringify(R.orders));
 let o=R.orders[0];
 assert.ok(!o.error,o.error);
 assert.ok(/A team/.test(o.who)&&o.men>=1&&o.men<all,'to '+o.who+' ('+o.men+' of '+all+')');
 assert.equal(o.what,'rapid fire');assert.equal(o.o.trigger,'shot');assert.ok(/on my shot/i.test(o.said),o.said);
 R=s.readOrder(u,'spread to eight metres, single file, move there',look(u,80));o=R.orders[0];
 assert.equal(o.o.kind,'move');assert.ok(/8 m between men/.test(o.how)&&/single file/.test(o.how),'how '+o.how);
 R=s.readOrder(u,'B team, left flanking, on my word',look(u,80));o=R.orders[0];
 assert.equal(o.o.kind,'flank');assert.equal(o.o.side,'left');assert.equal(o.o.trigger,'word');
 assert.ok(o.o.to.every(id=>!s.readOrder(u,'A team, halt',look(u,80)).orders[0].o.to.includes(id)),'A and B team share a man');
 R=s.readOrder(u,'go',look(u,80));assert.ok(R.orders[0].error,'"go" with nothing waiting should not be an order');
 assert.equal(S.wordModel.stats.said,said,'reading a line said something');assert.equal(s.wordLast,last);
});

test('hold fire and get down said to a fire team are each of its men\'s own, and nobody else\'s',()=>{
 const s=battle(23);const {u,key}=take(s);
 const R=s.readOrder(u,'A team, get down, hold fire',look(u,60));
 const os=R.orders.filter(o=>!o.error).map(o=>o.o),to=new Set(os[0].to);
 assert.ok(to.size>=1,'to nobody');
 s.sayOrders(u,os);run(s,6);
 for(const v of s.sectionMembers(key).filter(v=>v!==u)){
  if(to.has(v.id)){assert.equal(v.stanceOrder,'prone','man '+v.id+' of the team: posture');assert.equal(v.roeOrder,'hold','man '+v.id+' of the team: fire');}
  else{assert.notEqual(v.stanceOrder,'prone','man '+v.id+', not of the team, got down');assert.notEqual(v.roeOrder,'hold','man '+v.id+', not of the team, holds fire');}
 }
});

test('on his word the men wait until "go" reaches them; on his shot until his report does, and not a shot before the words',()=>{
 let s=battle(23);let {u}=take(s);
 let r=s.sayOrders(u,[s.readOrder(u,'B team, move there, on my word',look(u,70)).orders[0].o])[0];
 run(s,r.t1-s.time+1);
 let q=held(s,u,'word');
 assert.ok(q&&q.waiting.size>=1,'nobody waiting for the word');
 const B=[...q.waiting].map(id=>s.entity(id));
 assert.ok(B.every(v=>!(v.path||[]).length),'a man went before the word');
 s.sayOrders(u,s.readOrder(u,'go',look(u,70)).orders.map(x=>x.o));
 assert.ok(run(s,4,()=>q.gone.size>=1),'"go" released nobody');
 assert.ok(B.some(v=>(v.path||[]).length),'released, and nobody moved');
 s=battle(23);({u}=take(s));
 const V=look(u,120);
 r=s.sayOrders(u,[s.readOrder(u,'A team, rapid fire there, on my shot',V).orders[0].o])[0];
 run(s,1);
 assert.ok(s.playerFire(u,V.at,{}).fired,'his first shot did not fire');
 run(s,r.t1-s.time+.5);
 q=held(s,u,'shot');
 assert.ok(q&&q.waiting.size>=1,'nobody waiting for his shot');
 assert.equal(q.gone.size,0,'a shot fired while he was still saying it released them');
 assert.ok(s.playerFire(u,V.at,{}).fired,'his second shot did not fire');
 assert.ok(run(s,2,()=>q.gone.size>=1),'his shot released nobody');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n      '+(e&&e.message));}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
