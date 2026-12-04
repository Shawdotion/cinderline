/* P's drawn body (melee-figure.js, melee-pose.js; melee.md §4.19; MELEE-M1A-REVISED.md item 2). Three checks, seconds:
   - the figure is his own body: every segment S.bodyOf's, the bones of his standing pose those lengths, his height his
     stature, his skin the card's (portraits.js);
   - drawing writes nothing: two hundred pictures of a man in contact (a strike, a blow, a wound, an object) leave him and
     the battle as they were, with no draw from the battle's stream or Math.random;
   - the active ragdoll: a blow to the head moves the head and the muscles bring it back to the pose exactly; a knockout
     takes him to the ground and he gets up again.
   node tests/test-melee-pose.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
const order=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of order){if(f==='step-frame.js')break;require(base+f);}
require(base+'portraits.js');try{require(base+'ragdoll.js');}catch(e){}require(base+'melee-figure.js');
const S=CinderSim.Simulation,FIG=globalThis.CinderMeleeFigure,CP=globalThis.CinderPortraits;
const tests=[];const test=(name,f)=>tests.push([name,f]);

function lab(seed){
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const s=new S(seed);s.setAutoplay(true);s.modeState.nextWave=1e9;s.hordeTuning={trickleAt:1e9,startedAt:0};
 for(const u of s.units)if(!u.zombie){u.think=1e9;u.roe='hold';u.roeOrder='hold';u.path=[];}
 s.step(1/30);return s;
}
const d3=(L,a,b)=>Math.hypot(L[a*3]-L[b*3],L[a*3+1]-L[b*3+1],L[a*3+2]-L[b*3+2]);
const J=FIG.J;
function fakeApi(){
 const k={n:0,hAt:()=>0,col:c=>c,SEG_ROUND:1,SEG_SHADED:4,DISC_SHADED:2};
 k.seg=()=>{k.n++;};k.disc=()=>{k.n++;};k.groundDecal=()=>{k.n++;};
 return k;
}
/* What B's u.cqc looks like (body.js's contract), made here from his own standing joints: the test plays B. */
function cqcFor(fig,t){
 const L=FIG.standPose(fig,new Float32Array(FIG.JN.length*3),{}),J1=Float32Array.from(L);
 J1[J.rWr*3]+=.35;J1[J.rWr*3+2]+=.25;J1[J.rEl*3]+=.15;J1[J.rEl*3+2]+=.1;   // a hand going forward and up
 return{t,tech:'cut',phase:'strike',s:.5,side:'R',aim:'head',guard:'high',J:J1,J0:L,
  obj:{key:'machete',grip:[J1[J.rWr*3],J1[J.rWr*3+1],J1[J.rWr*3+2]],tip:[J1[J.rWr*3]+.45,J1[J.rWr*3+1],J1[J.rWr*3+2]+.1]},
  grips:[],hit:{joint:'head',J:[-14,0,0],at:t},wounds:[{joint:'lEl',kind:'cut',at:t}]};
}
function snap(o,depth=4,seen=new WeakSet()){
 if(o===null||typeof o!=='object')return typeof o==='function'?'fn':o;
 if(ArrayBuffer.isView(o))return Array.from(o);
 if(seen.has(o))return'#';seen.add(o);
 if(depth<=0)return'…';
 if(Array.isArray(o))return o.map(v=>snap(v,depth-1,seen));
 const r={};for(const k of Object.keys(o).sort())r[k]=snap(o[k],depth-1,seen);return r;
}

test('The figure is his own body: S.bodyOf\'s segments, his stature, the card\'s skin',()=>{
 const s=lab(5),men=s.units.filter(u=>u.team===0&&u.alive&&!u.zombie).slice(0,6);
 assert(men.length>=2);
 const H=[];
 for(const u of men){
  const b=s.bodyOf(u),sg=b.seg,fig=FIG.build(u,s);
  assert.equal(fig.body,b,'the record is the battle\'s own');assert(!b.std,'not the standard man');
  const L=n=>fig.segs.find(q=>q.name===n).len;
  for(const [n,k] of [['lUpperArm','upperArm'],['rForearm','forearm'],['lHand','hand'],['rThigh','thigh'],['lShank','shank'],['rFoot','foot'],['head','head']])
   assert.equal(L(n),sg[k],n+' is his '+k);
  const P=FIG.standPose(fig,new Float32Array(FIG.JN.length*3),{});
  for(const [a,c,k] of [['lSh','lEl','upperArm'],['rEl','rWr','forearm'],['lHip','lKn','thigh'],['rKn','rAn','shank']])
   assert(Math.abs(d3(P,J[a],J[c])-sg[k])<1e-5,a+'-'+c+' is '+k);
  const top=P[J.head*3+2]+sg.head/2;
  assert(Math.abs(top-b.stature)<.02*b.stature,'his height is his stature: '+top.toFixed(3)+' against '+b.stature.toFixed(3));
  H.push([b.stature,top]);
  assert.equal(fig.look.skin.base,CP.forUnit(u,u.person).skin.base,'the card\'s skin');
 }
 H.sort((a,b)=>a[0]-b[0]);
 assert(H[H.length-1][1]-H[0][1]>.5*(H[H.length-1][0]-H[0][0]),'a taller man is drawn taller');
});

test('Drawing writes nothing: two hundred pictures of a man in contact leave him and the battle as they were',()=>{
 const s=lab(7),u=s.units.find(v=>v.team===0&&v.alive&&!v.zombie);
 s.bodyOf(u);
 const fig=FIG.build(u,s);u.cqc=cqcFor(fig,s.time);
 u.wounds.push({region:'arms',side:'L',time:s.time,severity:.4,bleed:.01,mech:'cut',part:'lEl'});
 const me=()=>{const o=Object.assign({},u);delete o.cqc;return JSON.stringify(snap(o));};
 const before=me(),bs=JSON.stringify([s.time,s.units.length,s.units.map(v=>[v.x,v.y,v.hp,v.alive])]);
 const rnd=s.random;let draws=0;s.random=function(){draws++;return rnd.apply(this,arguments);};
 const mr=Math.random;let mdraws=0;Math.random=function(){mdraws++;return mr();};
 const K=fakeApi();let n=0,cq=null;
 try{
  for(let i=0;i<200;i++){
   const t=s.time+i/60;
   if(i===100){u.cqc.J0=u.cqc.J;u.cqc.obj=null;u.cqc.drop={key:'machete',at:t};}            // the object leaves his hand (the test playing B)
   if(i===101)cq=JSON.stringify(snap(u.cqc));
   const O=FIG.pose(fig,u,(i%4)/4,{x:u.x,y:u.y,g:0,f:u.angle||0,t,ground:()=>0});
   n+=FIG.draw(null,fig,O,{api:K,u,t});
  }
 }finally{s.random=rnd;Math.random=mr;}
 assert(n>200&&K.n>200,'he was drawn');
 assert(fig.st.drop,'the object he let go is drawn where it fell');
 assert.equal(draws,0,'no draw from the battle\'s stream');assert.equal(mdraws,0,'no Math.random');
 assert.equal(me(),before,'the man is as he was');
 assert.equal(JSON.stringify(snap(u.cqc)),cq,'his u.cqc is as B left it');
 assert.equal(JSON.stringify([s.time,s.units.length,s.units.map(v=>[v.x,v.y,v.hp,v.alive])]),bs,'the battle is as it was');
});

test('The active ragdoll: a blow moves the head and he comes back to the pose; a knockout puts him down and he gets up',()=>{
 const s=lab(9),u=s.units.find(v=>v.team===0&&v.alive&&!v.zombie);s.bodyOf(u);
 const fig=FIG.build(u,s),c=cqcFor(fig,1);c.J=c.J0;c.obj=null;c.hit=null;c.wounds=[];u.cqc=c;
 const at=t=>({x:10,y:10,g:0,f:0,t,ground:()=>0});
 let t=0;const run=(sec,a)=>{let O;for(let i=0;i<Math.round(sec*60);i++){t+=1/60;O=FIG.pose(fig,u,1,Object.assign(at(t),a||{}));}return O;};
 run(.5);
 c.hit={joint:'head',J:[-14,0,0],at:t};
 const h=J.head*3;let most=0;
 for(let i=0;i<18;i++){const O=run(1/60);most=Math.max(most,Math.hypot(O[h]-fig.Tw[h],O[h+1]-fig.Tw[h+1],O[h+2]-fig.Tw[h+2]));}
 assert(most>.03,'the head snaps back: '+most.toFixed(3)+' m');
 let O=run(3);
 assert(FIG.settled(fig),'at rest again');
 for(let i=0;i<O.length;i++)assert(Math.abs(O[i]-fig.Tw[i])<1e-3,'back on the pose');
 delete u.cqc;
 O=run(1.6,{ko:true});
 assert(O[J.pelvis*3+2]<.4,'knocked out, he is down: pelvis at '+O[J.pelvis*3+2].toFixed(2)+' m');
 assert.equal(fig.st.mode,'down');
 O=run(6);
 assert.equal(fig.st.mode,'up','he gets up');
 assert(O[J.pelvis*3+2]>.75*fig.body.seg.hipH,'on his feet again');
 /* the balance model's fall (B: phase 'fall'), drawn as the ragdoll; the rise on B's clock (phase 'getup', s) */
 u.cqc=c;c.hit=null;c.phase='fall';c.s=0;
 O=run(1.6);
 assert.equal(fig.st.mode,'down','B\'s fall puts him down');
 c.phase='getup';c.s=.3;O=run(.2);
 assert.equal(fig.st.mode,'getup','rising on B\'s word');const mid=O[J.pelvis*3+2];
 c.s=1;run(.05);c.phase='hold';O=run(1);
 assert.equal(fig.st.mode,'up');assert(O[J.pelvis*3+2]>mid&&O[J.pelvis*3+2]>.75*fig.body.seg.hipH,'up when B says he is');
});

test('Weapon retention drawn: a grabbed rifle on the simulation\'s line, each hand where it holds; a snatch at a holster',()=>{
 const s=lab(11),[a,b]=s.units.filter(v=>v.team===0&&v.alive&&!v.zombie);s.bodyOf(a);s.bodyOf(b);
 const fa=FIG.build(a,s),fb=FIG.build(b,s);
 const Oa=FIG.pose(fa,a,1,{x:10,y:10,g:0,f:0,t:1,ground:()=>0}),Ob=FIG.pose(fb,b,1,{x:10.8,y:10,g:0,f:Math.PI,t:1,ground:()=>0});
 const who=id=>id===a.id?{u:a,f:fa,O:Oa}:id===b.id?{u:b,f:fb,O:Ob}:null;
 const me=()=>JSON.stringify([a,b].map(v=>snap(Object.assign({},v))));const before=me();
 /* the test plays C: a's rifle, both his hands on it, b's fist at the muzzle end, on its sling */
 const held={id:7,weapon:'riflebutt',owner:a.id,grips:[1,2],at:{1:.3,2:.75},sling:true,holster:null,muzzle:{x:1,y:0,z:.4}};
 const grips=[{id:1,holder:a.id,held:a.id,part:'weapon',by:'hands',hands:2,weapon:7},{id:2,holder:b.id,held:a.id,part:'weapon',by:'hand',hands:1,weapon:7}];
 const line=FIG.retain(held,grips,who);
 assert(line&&!line.holstered,'placed');
 const m=Math.hypot(1,.4);for(const [i,v] of [[0,1/m],[1,0],[2,.4/m]])assert(Math.abs(line.d[i]-v)<1e-6,'along the muzzle\'s line');
 const on=k=>[0,1,2].map(i=>line.B[i]+line.d[i]*k),dist=(O,j,p)=>Math.hypot(O[j*3]-p[0],O[j*3+1]-p[1],O[j*3+2]-p[2]);
 const reach=(f,O,j,p)=>{const sh=j===J.rWr?J.rSh:J.lSh;return Math.max(.005,dist(O,sh,p)-(f.s.upperArm+f.s.forearm)+.005);};
 for(const [f,O,j,k,who2] of [[fa,Oa,J.rWr,.3,'his trigger hand'],[fa,Oa,J.lWr,.52,'his other hand'],[fb,Ob,J.rWr,.75,'the grabber\'s fist']])
  assert(dist(O,j,on(k))<=reach(f,O,j,on(k)),who2+' on the weapon where it holds: '+dist(O,j,on(k)).toFixed(3)+' m');
 assert(line.sling&&dist(Oa,J.lSh,line.sling[2])<1e-6,'the sling runs to his shoulder');
 /* a snatch at a Level III holster: the hand on the pistol in it */
 const h2={id:8,weapon:'pistol',owner:a.id,grips:[3],at:{3:.02},sling:false,holster:'duty3',muzzle:null};
 const l2=FIG.retain(h2,[{id:3,holder:b.id,held:a.id,part:'weapon',by:'hand',hands:1,weapon:8}],who);
 assert(l2&&l2.holstered,'still in its holster');
 assert(dist(Ob,J.rWr,l2.B)<=reach(fb,Ob,J.rWr,l2.B),'the snatching hand on the pistol\'s grip in the holster');
 const K=fakeApi();
 assert(FIG.drawHeld(K,line)>0&&FIG.draw(null,fa,Oa,{api:K,u:a,t:1})>0,'drawn');
 assert.equal(me(),before,'drawing it wrote nothing to either man');
});

let failed=0;
for(const [name,f] of tests){
 const t0=Date.now();
 try{f();console.log('ok   '+name+' ('+(Date.now()-t0)+' ms)');}
 catch(e){failed++;console.log('FAIL '+name+'\n     '+(e&&e.stack||e));}
}
console.log(failed?failed+' failed':'all '+tests.length+' passed');
process.exitCode=failed?1:0;
