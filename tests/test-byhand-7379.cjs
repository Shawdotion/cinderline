/* By hand 7.37.9: a man's hands as a body moves them. Shape and direction, not golden numbers:
   - a reach goes round his body, not through it, and takes the longer way's time
   - a drilled man's chained strokes overlap (his draw does not stop at his chest); a novice's hardly
   - a load slows a stroke by what his shoulders can give it: the M249 more than the carbine, a weak or spent man more
     than a strong fresh one; an empty hand as quick as ever
   - the drawn hand misses its mark by the battle's error and comes back onto it
   - a call by radio is his hands' act: the words start when the handset is keyed, and what they carry arrives when said;
     a magazine change brings the handset down and the call is made after
   - a door is opened by his hand and swings on its hinges: a solid door is slower through than a hollow one
   node tests/test-byhand-7379.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
S.talkKitModel.on=false;   // (Press to talk 7.415: some armies' men have headsets now; these have handsets, which the radio's part here is about)
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const BASE={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',squads:2,scenario:'none',compactLayout:'',
 mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',trees:'none'};
function man(skill,weapon,o){
 S.settings=JSON.parse(JSON.stringify(BASE));
 const s=new S(7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);
 const u=s.units.find(v=>v.team===0&&v.alive&&v.weapon===(weapon||'RIFLE')&&v.sidearm);
 for(const v of s.units)if(v.team!==u.team)v.alive=false;
 const p=s.ensurePerson(u);for(const k in p.skills)p.skills[k]=skill;p.training=skill;p.stress=0;if(p.quirks)p.quirks.length=0;
 u.suppression=0;u.seen=[];u.path=[];u.posture='stand';u.fatigue=o&&o.fat||0;
 if(o&&o.str!=null){const b=s.bodyOf(u);b.strength.index=o.str;}
 return{s,u};
}
const T=(s,u,act,arg)=>{const st=s.handsPlan(u,act,arg);return st?st.reduce((a,x)=>a+x.T,0):0;};

test('A reach goes round his body, and takes the longer way',()=>{
 const W=S.handsWay,w=W('grip','ifak');
 assert.ok(w.pts.length>=3,'the first-aid kit at the back of his belt is reached round his side');
 const A=w.pts[0],B=w.pts[w.pts.length-1],straight=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]);
 assert.ok(w.len>straight*1.1,'the way round is longer: '+w.len.toFixed(2)+' > '+straight.toFixed(2));
 assert.ok(W('over','back').pts.length>=3,'over his head to his back goes round his head');
 assert.equal(W('grip','pouchChest').pts.length,2,'a pouch in front of him is straight there');
});

test('A drilled man\'s draw runs through his chest; a novice\'s stops there',()=>{
 const el=man(.95),nov=man(.15);
 const se=el.s.handsPlan(el.u,'switch','secondary'),sn=nov.s.handsPlan(nov.u,'switch','secondary');
 const oe=se.find(x=>x.ph==='draw').ov||0,on=sn.find(x=>x.ph==='draw').ov||0;
 assert.ok(oe>.05&&oe>3*on,'the elite overlaps '+oe.toFixed(3)+' s, the novice '+on.toFixed(3));
});

test('A load slows the stroke by what his shoulders can give it',()=>{
 const rifle=man(.5,'RIFLE'),mg=man(.5,'MG'),weak=man(.5,'MG',{str:.7}),spent=man(.5,'MG',{fat:1}),strong=man(.5,'MG',{str:1.2});
 for(const m of [rifle,mg,weak,spent,strong])m.u._handsHeld={long:'back',pistol:'holster'};
 const tr=T(rifle.s,rifle.u,'unsling'),tm=T(mg.s,mg.u,'unsling'),tw=T(weak.s,weak.u,'unsling'),tf=T(spent.s,spent.u,'unsling'),ts=T(strong.s,strong.u,'unsling');
 assert.ok(tm>tr,'the machine gun comes off his back slower than the carbine: '+tm.toFixed(2)+' > '+tr.toFixed(2));
 assert.ok(tw>tm&&tf>tm&&ts<tm,'weak '+tw.toFixed(2)+', spent '+tf.toFixed(2)+' > average '+tm.toFixed(2)+' > strong '+ts.toFixed(2));
 const a0=S.handReachA({k:1,mass:80,str:1,fat:0},0,1),aMag=S.handReachA({k:1,mass:80,str:1,fat:0},.5,1);
 assert.equal(a0,S.bodyMotor.reach.amax,'an empty hand is as quick as ever');assert.equal(aMag,a0,'and a magazine does not slow it');
 assert.ok(S.gunKg('m240b')>S.gunKg('m4a1')&&S.gunKg('g17')<1,'the guns weigh what they weigh');
});

test('The drawn hand misses its mark by the battle\'s error and comes back onto it',()=>{
 const {s,u}=man(.1,'RIFLE');u.suppression=.8;
 u.rounds=0;u.cooldown=0;s.reloadWeapon(u);const h=u.hands;
 const idx=h.steps.find(x=>x.ph==='index');assert.ok(idx&&idx.n>0&&idx.e>0,'a frightened novice corrects at the well');
 const mo=S.handsTrackOf(u,h),run=mo.L[0];
 const miss=run.strokes.find(x=>Array.isArray(x.b)&&x.b[0]==='rl:well'),back=run.strokes.find(x=>x.b==='rl:well'&&Array.isArray(x.a));
 assert.ok(miss&&back,'a stroke to beside the well, and corrections back onto it');
 const off=Math.hypot(miss.b[1],miss.b[2],miss.b[3]);assert.ok(Math.abs(off-idx.e)<1e-9,'off by the battle\'s own error');
 const P={'rl:fore':[0,0,0],'rl:well':[1,0,0],'rl:pouch':[0,1,0],'rl:seated':[1,0,.1],'rl:belt':[0,2,0],'rl:rack':[0,0,1],'rl:down':[1,0,-.2]};
 const res=n=>Array.isArray(n)?[P[n[0]][0]+n[1],P[n[0]][1]+n[2],P[n[0]][2]+n[3]]:P[n];
 const end=S.handsTrackAt(mo,'L',idx.t1-1e-6,res,null);assert.ok(Math.hypot(end[0]-1,end[1],end[2])<.02,'on the well by the end of the index');
});

test('A call by radio is his hands\' act; the words start keyed and arrive when said; a magazine brings the handset down',()=>{
 S.settings=JSON.parse(JSON.stringify(BASE));
 const s=new S(7);s.setAutoplay&&s.setAutoplay(false);s.step(1/30);for(const v of s.units)if(v.team!==0)v.alive=false;
 const R=s.units.filter(v=>v.team===0&&v.alive&&v.radio===true&&!v.vehicle);
 const u=R.find(v=>v.weapon==='RIFLE'&&R.some(w=>w!==v&&Math.hypot(w.x-v.x,w.y-v.y)>30)),to=R.find(w=>w!==u&&Math.hypot(w.x-u.x,w.y-u.y)>30);
 for(let i=0;i<30;i++)s.step(1/30);let k=0;while(u.hands&&k++<900)s.step(1/30);
 const m=s.sendCommandMessage(u,to,'REPORT',{x:u.x+150,y:u.y,vehicle:false,time:s.time,source:'sight',id:'t'});
 const h=u.hands,rec=s.radioLog[s.radioLog.length-1];
 assert.ok(h&&h.act==='radio','his hands take the handset');
 const key=h.steps.find(x=>x.key);assert.ok(rec.time>=key.t1-1e-9,'his words start once it is keyed');
 assert.ok(Math.abs(m.at-(rec.time+rec.seconds))<1e-9&&m.at-m.sent>rec.seconds,'what they carry arrives when said');
 u.rounds=0;u.cooldown=0;s.reloadWeapon(u);
 assert.equal(u.hands&&u.hands.act,'reload','the handset comes down for a magazine');
 assert.ok(!isFinite(rec.time)&&u._radioPend&&u._radioPend.includes(rec),'and the call waits for his hands');
 /* (In turn 7.412: the net may be busy when the magazine is in, and he waits for his gap with his hands free) */
 k=0;while(!(u.hands&&u.hands.act==='radio')&&k++<900)s.step(1/30);s.step(1/30);
 assert.ok(isFinite(rec.time)&&u.hands&&u.hands.act==='radio','then he makes it');
});

test('A door is opened by his hand and swings on its hinges: solid slower through than hollow',()=>{
 /* How hard a man shoves a door is his, so one seed's pair can fall either side of a ratio (seed 5 since One eye 7.47.1:
    1.47 s and 0.74 s; on 7.43.7 seeds 7 and 8 were 1.9 and 1.6 times). The claim over three seeds: the solid slower in
    each, and twice as slow in all. (Raise 7.124: the doors are asked of the first three seeds whose assault swings two of
    them in its minute; on seed 7 the gang now holds the house, or the entry, before the second door, the entry's weapons
    having to come to the sights and their swings to stop before a round: a defender's first shot.) */
 let act=false,sumS=0,sumH=0,s=null,solid=null,taken=0;
 for(const seed of [5,6,7,8,9,10]){
  if(taken>=3)break;
  const set=S.strongholdSettings({assault:'swat',holders:'gang'});set.stronghold.seed=seed;S.settings=JSON.parse(JSON.stringify(set));
  const b=new S(seed);b.setAutoplay(true);for(const r of b.leaves){r.locked=false;r.deadbolt=false;r.barricade=0;}
  for(let i=0;i<30*60&&!b.result;i++){b.step(1/30);if(b.units.some(v=>v.hands&&v.hands.act==='door'))act=true;if(b.leaves.filter(r=>r.swing).length>=2)break;}
  const sw=b.leaves.filter(r=>r.swing);if(sw.length<2)continue;assert.ok(sw.length>=2,'two doors swung, seed '+seed);taken++;
  const so=sw.find(r=>r.solid),ho=sw.find(r=>!r.solid);
  assert.ok(so&&ho&&so.swing.tPass>ho.swing.tPass,'seed '+seed+': solid '+(so&&so.swing.tPass.toFixed(2))+' s, hollow '+(ho&&ho.swing.tPass.toFixed(2))+' s');
  sumS+=so.swing.tPass;sumH+=ho.swing.tPass;if(!s){s=b;solid=so;}
 }
 assert.equal(taken,3,'three assaults that swung two doors');
 assert.ok(act,'a man\'s hand on the handle');
 assert.ok(sumS>sumH*2,'in all, solid '+sumS.toFixed(2)+' s, hollow '+sumH.toFixed(2)+' s');
 const r=solid,t=r.swing.t0;assert.ok(s.leafAngle(r,t+.1)<s.leafAngle(r,t+.5)&&s.leafAngle(r,t+20)<=Math.PI*.56,'it swings, and stops against the wall');
});

console.log(n+' passed');
