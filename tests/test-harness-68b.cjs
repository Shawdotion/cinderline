/* Harness 6.8, part H2 (the body in harness): shapes and directions; about a minute.
   - the switches: the group names its models; off, nothing is written on a man and every factor is 1
   - the visor: a man taught to fight in harness lifts it to breathe with nobody near and brings it down as one comes;
     one never taught waits until he is gasping and judges a coming man by his pace now; up, his face is bare and he sees
     wide; down, his breath comes back slower; the act is his hand's and takes about half a second to a second
   - the rise: in harness one never taught gets up more slowly than one who was taught, both more slowly than in his shirt
   - the throw and the ground: a knight in plate against a brawler in plate closes, throws him, comes down on him and
     works his dagger at a gap; in the lists with blunts a throw ends the bout
   - the drawing: the bascinet and the sallet with the visor up show his face; a helm knocked round is turned on his head
   node tests/test-harness-68b.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const settings=(a,b,yard)=>({mode:'skirmish',scenario:'duel',duelArms:'yard',squads:3,mapSize:'small',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,
 obstacles:'none',biome:'summer',country:'off',compactLayout:'',landingPrep:{},factions:['coalition','federation'],duelYard:{a,b,slow:1,yard:yard||{w:14,h:12}}});
const knight={side:'army',body:'average',skill:'knight',weapon:'longsword',nerve:'cold',harness:'plate',sidearm:'rondel'};
const green={side:'army',body:'average',skill:'untrained',weapon:'longsword',nerve:'shaky',harness:'plate',sidearm:'rondel'};
const brawler={side:'army',body:'average',skill:'brawler',weapon:'longsword',nerve:'steady',harness:'plate',sidearm:'rondel'};
const make=(a,b,seed,yard)=>{S.settings=settings(a,b,yard);const s=new S(seed);s.setAutoplay(true);return s;};
const ev=s=>{const L=[];const be=s.meleeEvent;s.meleeEvent=function(e){L.push(e);return be.apply(this,arguments);};return L;};

test('The switches: the group names its models; off, nothing is written on a man and every factor is 1',()=>{
 for(const n of ['visorModel','harnessRiseModel','wrestleModel','plateTouchModel'])assert(S.harnessBodySwitches.includes(n)&&S[n]&&S[n].on===true,n);
 const was=S.harnessBodySwitches.map(n=>S[n].on);let L;
 try{
  for(const n of S.harnessBodySwitches)S[n].on=false;
  const s=make(knight,brawler,1);L=ev(s);for(let i=0;i<20*30&&!s.result;i++)s.step(1/30);
  for(const u of s.units){assert(u._hb===undefined&&u._wr===undefined,'nothing of his own on '+u.id);assert(!u.harness||!u.harness.visorUp,'his visor as harness.js put it, down');
   assert.equal(s.harnessRiseK(u),1);assert.equal(s.bodyRecoverK(u),1);}
  assert(!L.some(e=>e.kind==='throw'||e.kind==='ground'||e.tech==='visor'),'no throw, no visor');
 }finally{S.harnessBodySwitches.forEach((n,i)=>S[n].on=was[i]);}
});

test('The visor: weighed by what he knows; up, his face is bare and he sees wide; down, his breath comes back slower',()=>{
 const s=make([knight,green],{side:'army',body:'average',skill:'brawler',weapon:'longsword',nerve:'steady'},2,{w:40,h:12});
 const [K,U]=s.units.filter(u=>u.team===0),Z=s.units.find(u=>u.team===1);
 const at=(d)=>{Z.x=K.x+d;Z.y=K.y;Z._vx=0;Z._vy=0;U.x=K.x;U.y=K.y+1.2;K.angle=0;U.angle=0;};
 for(const u of [K,U]){u.fatigue=.7;u._fatWas=.7;}
 at(20);const k20=s.visorWeigh(K),u20=s.visorWeigh(U);
 assert(k20.open<.05,'nobody near: an open face costs the knight nothing ('+k20.open.toFixed(3)+')');
 assert(k20.closed>k20.open+.08,'blown, he would lift it ('+k20.closed.toFixed(2)+')');
 assert(u20.closed<.05,'the man never taught does not feel his breath going yet ('+u20.closed.toFixed(2)+')');
 /* a man with a sword standing still 3.5 m off: the knight allows him the pace he could come at, the green man the pace he has now (none) */
 at(3.5);let ko=0,uo=0;for(let i=0;i<20;i++){ko+=s.visorWeigh(K).open;uo+=s.visorWeigh(U).open;}
 assert(ko>uo*1.5&&ko/20>s.visorWeigh(K).closed,'a man standing 3.5 m off: the knight brings it down, the green man would not ('+(ko/20).toFixed(2)+' against '+(uo/20).toFixed(2)+')');
 /* the act: his hand to the visor and up */
 at(30);const T=s.visorAct(K,true);
 assert(T>.3&&T<1.3,'lifting it takes his hand '+T.toFixed(2)+' s');
 const base=s.mcSeeing(K,{x:K.x+3*Math.cos(1),y:K.y+3*Math.sin(1)});
 for(let i=0;i<Math.ceil((T+.2)*30);i++){s.step(1/30);at(30);}
 assert.equal(K.harness.visorUp,true,'it is up');
 assert.equal(s.coverAt(K,'eye',null,'eye'),'bare','his eyes are bare (his bevor still covers his chin and mouth: harness.js\'s pieces)');
 assert(s.mcSeeing(K,{x:K.x+3*Math.cos(1),y:K.y+3*Math.sin(1)})>base,'he sees what is off to his side');
 assert.equal(s.bodyRecoverK(K),1,'his breath comes back as it would');
 assert(s.bodyRecoverK(U)<1,'with his down, more slowly');
 assert.equal(s.coverAt(U,'face',null,'face'),'helm','the other man\'s face is steel');
});

test('Getting up: in harness one never taught rises more slowly than one who was, both more slowly than in his shirt',()=>{
 const rise=f=>{const s=make(f,{side:'army',body:'average',skill:'untrained',weapon:'fist',nerve:'shaky'},1,{w:40,h:12});
  const u=s.units[0],o=s.units[1];o.x=38;u.x=4;u.path=[];o.path=[];for(let i=0;i<15;i++){s.step(1/30);u.path=[];}
  s.manImpulse(u,{x:-s.locoMass(u)*6,y:0},s.time,'test');let td=null;
  for(let i=0;i<20*30;i++){s.step(1/30);u.path=[];const b=u.mbal;if(td==null&&b&&b.mode==='down')td=s.time;if(td!=null&&b&&b.mode==='steady')return s.time-td;}
  return Infinity;};
 const shirt=rise(Object.assign({},knight,{harness:'none'})),kn=rise(knight),gr=rise(green);
 assert(gr>kn&&kn>shirt,'never taught '+gr.toFixed(2)+' s, a knight '+kn.toFixed(2)+' s, in his shirt '+shirt.toFixed(2)+' s');
});

test('The throw and the ground: a knight closes on a brawler in plate, throws him and works his dagger at a gap',()=>{
 let thrown=0,mounts=0,presses=0,through=0;
 for(const seed of [1,2,3]){const s=make(knight,brawler,seed),L=ev(s);for(let i=0;i<40*30&&!s.result;i++)s.step(1/30);
  for(const e of L){if(e.kind==='throw'&&e.out==='thrown'&&e.a===0)thrown++;if(e.kind==='ground'&&e.tech==='mount')mounts++;
   if(e.kind==='contact'&&/^press/.test(e.why||'')){presses++;if(/^press:/.test(e.why)&&e.out!=='glanced')through++;}}}
 assert(thrown>=2&&mounts>=2,'thrown '+thrown+', came down on him '+mounts);
 assert(presses>=2&&through>=1,'presses '+presses+', through a gap '+through);
 /* in the lists with blunts a man thrown has lost the bout (household.js's own record of the bout, its least) */
 const s=make(Object.assign({},knight,{sidearm:undefined}),Object.assign({},brawler,{sidearm:undefined}),1);
 s.household={kind:'lists',arms:'blunts',control:0,wn:{},ev:{},threat:new Set(),queue:[],waves:0,next:null,beaten:0,opp:[]};
 for(let i=0;i<40*30&&!s.result;i++)s.step(1/30);
 assert(s.result==='VICTORY'&&/throws/.test(s.endReason||''),'the bout: '+s.result+' '+s.endReason);
});

test('The drawing: with the visor up his face shows; a helm knocked round is turned on his head',()=>{
 require(base+'head-mesh.js');require(base+'head-style-toynose.js');
 const HM=globalThis.CinderHeadMesh;let tris=[];
 const K={tri(a,b,c,col){tris.push([a,b,c,col]);},quad(){},disc(){},seg(){},shade:c=>c,MAT_CLOTH:8,SEG_ROUND:1,SEG_SHADED:4};
 const draw=(gear,visorUp,askew)=>{tris=[];HM.draw(K,{c:[10,20,1.6],up:[0,0,1],fwd:[1,0,0],r:.11,skin:1,hair:2,gear,visor:true,visorUp,askew,gearCol:3,gearCol2:4,
  face:{at:[10.06,20,1.57],r:.075,col:1},neckFrom:[10,20,1.42],neckR:.04});
  let skin=0,tip=null,far=-1;for(const t of tris){if(t[3]===1)skin++;for(const p of t.slice(0,3)){assert(p.every(Number.isFinite),'finite');const d=Math.hypot(p[0]-10,p[1]-20);if(d>far){far=d;tip=p;}}}
  return{skin,tip};};
 for(const g of ['bascinet','sallet']){
  assert.equal(draw(g,false,0).skin,0,g+': down, his face is steel');
  assert(draw(g,true,0).skin>50,g+': up, his face shows');
  assert(Math.abs(draw(g,false,.5).tip[1]-20)>.05,g+': knocked round, the visor points off to his side');
 }
});

let fail=0;
for(const [n,f] of tests){try{const t0=Date.now();f();console.log('ok   '+n+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+n+'\n     '+(e&&e.message));}}
console.log(tests.length-fail+'/'+tests.length+' passed');
process.exit(fail?1:0);
