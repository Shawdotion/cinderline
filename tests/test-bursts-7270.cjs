/* Bursts 7.270: shape and direction.
   - the FDC fuzes its fire for effect by what its observer sees: men in the open VT, which bursts some 7 m up and digs
     nothing; its ranging rounds quick, on the ground
   - a delayed round goes into the ground first: a 500 lb bomb two metres down digs far more than one on the ground, with
     its fragments and most of its blast kept in the earth; a shell deep in soft ground digs nothing (a camouflet)
   - a burst's dust gets to the battle's smoke as its skirt gets there (none at 0.68 of its reach at once, some there a
     few tenths later), and its cloud rises as a thermal, as the square root of the time
   - the ground it tore is bare earth on the battle's grass (footing 'soil', no grass standing); beyond it, the meadow
   - off: no burst in the air the battle knows, every round quick
   node tests/test-bursts-7270.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
let n=0,bad=0;const test=(name,f)=>{try{f();console.log('ok   '+name);n++;}catch(e){bad++;console.log('FAIL '+name+'\n     '+(e&&e.message||e));}};
const field=(seed)=>{S.settings={mode:'skirmish',environment:'woods',mapSize:180,squads:2,fires:'off',fireSupport:'full',weather:'CLEAR'};const s=new S(seed);
 for(const u of s.units){u.x=6+u.team*3;u.y=6;u.manual=true;}s.supportDirector=function(){};return s;};
const meadow=(s)=>{for(let r=0;r<60;r+=3)for(let a=0;a<12;a++){const x=90+Math.cos(a)*r,y=66+Math.sin(a)*r,f=s.footingAt(x,y);if((f.ground==='meadow'||f.ground==='grass')&&!s.buildingAt?.(x,y))return{x,y};}};
const kb=Math.pow(103/.8,1/2.2),bomb={vx:200*Math.cos(35*Math.PI/180),vy:0,vz:-200*Math.sin(35*Math.PI/180)};
const shellFall={angle:40*Math.PI/180,bearing:Math.PI,speed:300};

test('the FDC fuzes men in the open VT: it bursts some 7 m up and digs nothing; its ranging round bursts on the ground',()=>{
 const s=field(2262),A=meadow(s),ob=s.units.find(u=>u.team===0),foe=s.units.find(u=>u.team===1);
 foe.x=A.x+4;foe.y=A.y;
 /* the observer where he sees the man (the meadow's grass and the woods hide him from some places) */
 let seen=false;
 for(const d of [8,15,25,40,60])for(const a of [0,1.57,3.14,4.71]){if(seen)break;ob.x=foe.x+Math.cos(a)*d;ob.y=foe.y+Math.sin(a)*d;for(const k of ['facing','angle'])if(k in ob)ob[k]=a+Math.PI;seen=!!s.sight(ob,foe);}
 assert.ok(seen,'somewhere the observer sees him');
 const m={id:9001,team:0,kind:'gun',aim:{...A},target:{...A},observer:ob.id,state:'SHOT',rounds:0,nextAt:Infinity,adjustments:0,opened:0};
 s.support[0].missions.push(m);
 s.scheduleShell(m,{x:A.x,y:A.y},2.4);
 assert.equal(s.incoming[s.incoming.length-1].fuze,'quick','the ranging round quick');
 m.state='EFFECT';s.scheduleShell(m,{x:A.x,y:A.y},2.4);
 const sh=s.incoming[s.incoming.length-1];
 assert.equal(sh.fuze,'vt','the fire for effect on a man in the open: '+sh.fuze);
 const p=S.fuzeBurst(s,{fuze:'vt'},{x:A.x,y:A.y,z:s.heightAt(A.x,A.y)+.4,blastScale:2.4,team:0,fall:shellFall},'shell');
 const hob=p.z-s.heightAt(p.x,p.y),dug=(s.craters||[]).length;
 assert.ok(hob>5&&hob<10,'VT bursts '+hob.toFixed(1)+' m up');
 s.blast(p);
 assert.equal((s.craters||[]).length,dug,'and digs nothing');
 assert.equal(s.bursts[s.bursts.length-1].air,true,'a burst in the air');
});

test('a delayed bomb two metres down digs far more than on the ground, its fragments kept; a deep shell digs nothing',()=>{
 const one=(fuze,k,cls,fall)=>{const s=field(2262),A=meadow(s);const p=S.fuzeBurst(s,{fuze},{x:A.x,y:A.y,z:s.heightAt(A.x,A.y)+.4,blastScale:k,team:0,fall},cls);s.blast(p);
  return{p,c:(s.craters||[]).find(c=>c.at===s.time)||null};};
 const q=one('quick',kb,'bomb',bomb),d=one('delay',kb,'bomb',bomb);
 assert.ok(d.p.dob>1&&d.p.dob<4,'the bomb bursts '+d.p.dob.toFixed(2)+' m down');
 assert.ok(d.c.D>1.8*q.c.D&&d.c.H>1.8*q.c.H,'its crater '+d.c.D.toFixed(1)+' x '+d.c.H.toFixed(1)+' m against '+q.c.D.toFixed(1)+' x '+q.c.H.toFixed(1)+' on the ground');
 assert.ok(d.p.fragments<1&&d.p.blastScale<.5*kb,'its fragments ('+d.p.fragments.toFixed(2)+') and most of its blast kept in the earth');
 const deep=one('delay',2.4,'shell',shellFall);
 assert.ok(deep.p.dob/Math.cbrt(deep.p.charge)>1.7&&!deep.c,'a 122 mm shell '+deep.p.dob.toFixed(1)+' m down in a meadow digs nothing');
});

test('the skirt\'s dust gets to the smoke as the skirt does, and the cloud rises as the square root of the time',()=>{
 const s=field(2262),A=meadow(s),g=s.heightAt(A.x,A.y);
 s.blast({x:A.x,y:A.y,z:g+.4,blastScale:2.4,team:0,fall:shellFall});
 const b=s.bursts[s.bursts.length-1],W=s.burstFeeds.slice();
 assert.ok(W.length>0&&W.every(f=>f.at>s.time-1e-9),'its rings wait for the skirt ('+W.length+' lumps of dust)');
 const far=W.reduce((p,f)=>Math.hypot(f.x-A.x,f.y-A.y)>Math.hypot(p.x-A.x,p.y-A.y)?f:p),rf=Math.hypot(far.x-A.x,far.y-A.y),tf=-b.tau0*Math.log(1-rf/b.Rg);
 assert.ok(Math.abs(far.at-b.at-tf)<.02,'the outer ring at '+rf.toFixed(1)+' m laid at '+(far.at-b.at).toFixed(3)+' s, as r = Rg (1 - e^(-t / tau0)) says ('+tf.toFixed(3)+')');
 while(s.time<far.at-.05)s.step(1/30);
 assert.ok(s.burstFeeds.includes(far),'not yet at '+(s.time-b.at).toFixed(2)+' s');
 while(s.time<far.at+.05)s.step(1/30);
 assert.ok(!s.burstFeeds.includes(far),'laid by '+(s.time-b.at).toFixed(2)+' s');
 const cap=()=>{const T=s.aloft.trails.find(tr=>tr.kind==='burst'&&tr.th&&tr.th.f===1);return T&&T.puffs[0].z-b.z;};
 while(s.time<b.at+2)s.step(1/30);const z2=cap();
 while(s.time<b.at+8)s.step(1/30);const z8=cap();
 assert.ok(z8/z2>1.7&&z8/z2<2.3,'the cap '+z2.toFixed(1)+' m up at 2 s and '+z8.toFixed(1)+' at 8 s (twice: sqrt 4)');
});

test('the ground it tore is bare earth on the battle\'s grass; beyond it, the meadow',()=>{
 const s=field(2262),A=meadow(s),G0=s.swardGrid(),i=Math.floor(A.x/G0.c),j=Math.floor(A.y/G0.c),h0=G0.hgt[j*G0.w+i];
 s.blast({x:A.x,y:A.y,z:s.heightAt(A.x,A.y)+.4,blastScale:2.4,team:0,fall:shellFall});
 const c=s.craters[s.craters.length-1],G=s.swardGrid(),q=Math.floor((c.cy)/G.c)*G.w+Math.floor((c.cx)/G.c);
 assert.equal(s.footingAt(c.cx,c.cy).ground,'soil','the bowl\'s footing is bare earth');
 assert.equal(G.hgt[q],0,'no grass stands in it (it stood '+h0+' cm)');
 const far=s.footingAt(c.cx+c.reach+3,c.cy).ground;
 assert.ok(far!=='soil'||s.footingAt(c.cx+c.reach+6,c.cy).ground!=='soil','beyond its reach the ground is its own ('+far+')');
});

test('off: no burst in the air the battle knows, and every round quick',()=>{
 S.burstModel.on=false;S.fuzeModel.on=false;
 try{const s=field(2262),A=meadow(s);
  const p=S.fuzeBurst(s,{fuze:'vt'},{x:A.x,y:A.y,z:s.heightAt(A.x,A.y)+.4,blastScale:2.4,team:0,fall:shellFall},'shell');
  assert.ok(Math.abs(p.z-(s.heightAt(A.x,A.y)+.4))<1e-9,'a VT fuze off bursts on the ground');
  s.blast(p);assert.equal((s.bursts||[]).length,0,'no burst kept');assert.equal((s.burstFeeds||[]).length,0,'nothing for the smoke');
 }finally{S.burstModel.on=true;S.fuzeModel.on=true;}
});
console.log(bad?bad+' FAILED, '+n+' passed':'all '+n+' passed');
process.exit(bad?1:0);
