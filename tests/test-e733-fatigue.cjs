/* 7.33, fatigue and the heard cry: shape and direction, quick.
   - the cost of going (effort.js): standing < walking < running < sprinting; a load and a climb cost more; a walk on the
     flat is under critical power and a loaded run over it;
   - the store: a man who sprints spends it, a man who then walks gets it back (he did not, before), the faster the
     easier he goes; off, sim.js's old rule;
   - the heard cry (cry.js casualtyPlace): a man who only heard a mate goes to where he heard him, not to him; there and
     not seeing him he searches; in reach he has him; a man who saw him fall goes to him.
   The measures (a sprint and ten minutes' walk, a loaded march, the PT run, the wheat mission's casualties) are in
   design-work/e733/reports/fatigue.md.
   node tests/test-e733-fatigue.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(path.join(GAME,f));
}
const S=CinderSim.Simulation,EM=S.effortModel,CRY=S.cryModel;
let n=0;
function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={mode:'skirmish',scenario:'wheat',compactLayout:'wheat',aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',
 fires:'off',drones:0,armour:'none',transport:'none',fireSupport:'none',squads:2,wheat:{date:{month:7,day:15}}};
const s=new S(3);s.setAutoplay(true);
const blue=s.units.filter(u=>u.team===0);
const u=blue[0];
const go=(V,L)=>{u._vx=V;u._vy=0;u._locoPower=0;u.posture='stand';u._pr='stand';const was=s.locoLoad;if(L!=null)s.locoLoad=()=>L;const M=s.effortPower(u,V>0);s.locoLoad=was;return M;};

test('the cost: standing < walking < running < sprinting; a load and a climb cost more; a walk is under CP, a loaded run over',()=>{
 const st=go(0,24),w=go(1.5,24),r=go(3,24),sp=go(4.2,24);
 assert.ok(st<w&&w<r&&r<sp,[st,w,r,sp].map(Math.round).join(' < '));
 assert.ok(w<EM.cp,'a walk at 1.5 m/s with 24 kg, '+Math.round(w)+' W, under CP '+EM.cp);
 assert.ok(r>EM.cp,'a run at 3 m/s with 24 kg, '+Math.round(r)+' W, over CP');
 assert.ok(go(1.5,40)>go(1.5,10),'a heavier load costs more');
 const hA=s.heightAt;s.heightAt=(x)=>x*.08;const up=go(1.5,24);s.heightAt=hA;
 assert.ok(up>w*1.3,'an 8% climb: '+Math.round(up)+' W against '+Math.round(w)+' W on the level');
 assert.ok(S.effortTau(st)<S.effortTau(w),'he gets it back faster standing than walking: tau '+S.effortTau(st).toFixed(0)+' s < '+S.effortTau(w).toFixed(0)+' s');
});

test('the store: a sprint spends it, a walk after gives it back; off, the old rule tires him walking',()=>{
 u.fatigue=0;go(4.2,24);for(let i=0;i<20;i++)s.effortStep(u,1,true);
 const spent=u.fatigue;assert.ok(spent>.1,'20 s sprinting: '+spent.toFixed(3));
 go(1.4,24);for(let i=0;i<600;i++)s.effortStep(u,1,true);
 assert.ok(u.fatigue<spent*.5,'ten minutes walking after: '+spent.toFixed(3)+' -> '+u.fatigue.toFixed(3));
 EM.on=false;u.fatigue=.2;for(let i=0;i<60;i++)s.effortStep(u,1,true);const old=u.fatigue;EM.on=true;
 assert.ok(old>.2,'off: a minute walking tires him by sim.js\'s rule ('+old.toFixed(3)+')');
});

test('the heard cry: he goes to where he heard the man, searches there, and has him only in reach or in sight',()=>{
 const [v,w]=blue;
 v.x=60;v.y=120;v.path=[];v.posture='prone';
 w.x=60;w.y=150;w.path=[];w.posture='stand';
 w.knowDown={};w._seek=null;w._unseenAt={};
 const now=s.time;w.cries={[v.id]:{x:66,y:126,t:now,kind:'moan',over:8,err:6}};
 const sm=s.seeMate;s.seeMate=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<=CRY.touch;   // the corn hides him past arm's reach
 try{
  const a=s.casualtyPlace(w,v);
  assert.ok(a!==v&&Math.abs(a.x-66)<.01&&Math.abs(a.y-126)<.01,'to the place he heard, not the man: '+a.x.toFixed(1)+','+a.y.toFixed(1));
  w.x=66;w.y=126;w._unseenAt={};
  const b=s.casualtyPlace(w,v);
  assert.ok(b&&b.searching&&Math.hypot(b.x-66,b.y-126)>1,'there and nobody: he searches round it');
  w.x=62;w.y=122;w._unseenAt={};
  assert.equal(s.casualtyPlace(w,v),v,'in reach: he has him');
  assert.equal(w.knowDown[v.id].how,'seen');
  w.x=60;w.y=150;
  assert.equal(s.casualtyPlace(w,v),v,'having seen him, he goes to him');
 }finally{s.seeMate=sm;}
});

console.log(n+' passed');
