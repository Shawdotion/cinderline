/* Working parts 7.7.1: shapes and directions of what moves on a gun (actions.js), on stand-in men and the battle's own
   weapon figures. Each self-loader's stroke is its own (a rifle's carrier seen for more frames than a pistol's slide, an
   AK's for more than an M4's); a turn-bolt and a pump are worked by hand after the shot, in order and in the man's own
   time; hammers by the gun's system; the belt a link a shot; nothing written to the man. A few seconds.
   node tests/test-parts-771.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const A=require(base+'actions.js');
const tests=[];const test=(n,f)=>tests.push([n,f]);
/* A man with a gun, and the battle's clock: `shoot` takes a round and stamps the time, as the battle's shoot does. */
function man(id,role,o={}){
 const u={weaponId:id,weapon:role,shotAt:-1e9,rounds:o.rounds??10,cooldown:9,person:{skills:{handling:o.hands??.6}},...(o.set||{})};
 const sim={time:0};
 return{u,sim,shoot(t){sim.time=t;u.rounds--;u.shotAt=t;},at(t,key){sim.time=t;return A.partsOf(u,t,sim,key);}};
}
/* Frames at 60 a second after a shot at an awkward moment: in how many is the part away from home. */
function framesOff(id,role,part){
 const M=man(id,role);M.at(0);M.shoot(.1003);let n=0;
 for(let i=1;i<40;i++){const P=M.at(.1+i/60);if(P[part]>.05)n++;}
 return n;
}

test('Each self-loader strokes on its own cycle: an M4 is seen moving for more frames than a pistol, an AK for more than an M4',()=>{
 const p=framesOff('beretta92','PISTOL','stroke'),m4=framesOff('m4a1','RIFLE','stroke'),ak=framesOff('ak74','RIFLE','stroke');
 assert.ok(p>=2&&p<=3,'a pistol\'s slide: '+p+' frames');assert.ok(m4>p,'an M4 '+m4+' over a pistol '+p);assert.ok(ak>m4,'an AK '+ak+' over an M4 '+m4);
 /* the slide is thrown back quicker than it comes home (a 1911: 9 ms back, 48 in battery) */
 const s=A.systemOf('m1911a1');assert.equal(s.kind,'slide');assert.ok(s.out<.3&&s.cycle>.035&&s.cycle<.05);
 /* the handle rides the carrier on a Kalashnikov, a Dragunov and the M1014, not on an AR, a G3 or an MP5 */
 for(const id of ['ak74','svd','shotgun','m14'])assert.ok(A.systemOf(id).rides,id+' rides');
 for(const id of ['m4a1','g3','mp5'])assert.ok(!A.systemOf(id).rides,id+' stays put');
 assert.ok(A.systemOf('svd').open,'the Dragunov holds open on its follower');
});

test('A turn-bolt is worked by hand after the shot: to the handle, lifted, back (the case out), home, down; a novice slower than an expert',()=>{
 const run=hands=>{const M=man('sniper338','SNIPER',{hands});M.at(0);M.shoot(1);const seq=[];let thrown=null;
  for(let t=1;t<4;t+=1/60){const P=M.at(t);seq.push([t,P.hand,P.lift,P.back]);if(thrown==null&&P.thrown>0)thrown=t;}
  const first=(k,v)=>{const r=seq.find(s=>s[k]>=v);return r?r[0]:null;},done=seq.filter(s=>s[1]>0||s[2]>0||s[3]>0).pop()[0];
  return{hand:first(1,.99),lift:first(2,.99),back:first(3,.99),thrown,done};};
 const T=run(.6),E=run(.9),N=run(.3);
 assert.ok(T.hand<T.lift&&T.lift<T.back,'in order: hand '+T.hand+', lifted '+T.lift+', back '+T.back);
 assert.ok(T.thrown>=T.back-.02&&T.thrown<T.back+.15,'the case leaves at the end of the back stroke');
 assert.ok(T.done-1>.6&&T.done-1<1.6,'a trained man\'s whole stroke: '+(T.done-1).toFixed(2)+' s');
 assert.ok(E.done<T.done&&T.done<N.done,'an expert '+(E.done-1).toFixed(2)+' s, trained '+(T.done-1).toFixed(2)+', a novice '+(N.done-1).toFixed(2));
 assert.ok(N.done-1<3.6,'and even a novice\'s is done before the .338\'s next shot (its pause, 3.6 s)');
 /* the last round: the bolt is left open and his hand goes back to the grip; the reload closes it at the end */
 const M=man('sniper338','SNIPER',{rounds:1});M.at(0);M.shoot(1);const open=M.at(3);assert.ok(open.back===1&&open.lift===1,'left open on an empty magazine');
 assert.equal(open.hand,0,'and his hand back on the grip, not left on the bolt');
 M.u.reloadUntil=8;M.at(4);assert.equal(M.at(5).back,1,'open while the rounds go in');assert.equal(M.at(7.99).back,0,'home at the end');
 /* a novice with a deer rifle (the battle may fire it again 0.85 of its 1.6 s pause later): his stroke is hurried to end first */
 const D=man('hunting308','RIFLE',{hands:.2});D.at(0);D.shoot(1);let end=0;for(let t=1;t<4;t+=1/60){const P=D.at(t);if(P.hand||P.lift||P.back)end=t;}
 assert.ok(end-1<1.6*.85,'done '+(end-1).toFixed(2)+' s after the shot, before the next can come');
 /* a gun just taken up has not fired: a pistol shot, then a Kar 98k drawn, is not worked */
 const K=man('m9','PISTOL');K.at(0);K.shoot(1);K.u.weaponId='kar98';K.u.weapon='RIFLE';const k=K.at(1.5);assert.ok(!k.hand&&!k.back,'the rifle is not worked for the pistol\'s shot');
});

test('A pump is racked after the shot, back and home, the hull out at the back; a hammer goes by the gun\'s system',()=>{
 const M=man('r870','SHOTGUN');M.at(0);M.shoot(1);let peak=0,tPeak=0,thrown=0;
 for(let t=1;t<2;t+=1/120){const P=M.at(t);if(P.back>peak){peak=P.back;tPeak=t;}if(!thrown&&P.thrown>0)thrown=t;}
 assert.equal(peak,1,'fully back');assert.ok(tPeak-1>.15&&tPeak-1<.5,'back by '+(tPeak-1).toFixed(2)+' s');assert.equal(M.at(2).back,0,'and home');
 assert.ok(thrown>0&&thrown<=tPeak+.02,'the hull leaves as the stroke ends');
 /* hammers: a 1911 carried cocked; a Beretta cocked after a shot and let down after the battle's lull; a striker none */
 const sa=man('m1911a1','PISTOL');assert.equal(sa.at(0).sys.hammer,'sa');assert.ok(sa.at(1).hammer>=1,'a 1911\'s hammer is cocked between shots');
 const da=man('beretta92','PISTOL');da.at(0);da.shoot(1);assert.ok(da.at(2).hammer>=1,'a Beretta\'s, after a shot');assert.equal(da.at(8).hammer,0,'let down after the lull');
 da.u.rounds=0;da.u.reloadUntil=12;assert.equal(da.at(10).hammer,0,'and a magazine changed with rounds left does not cock it');
 assert.equal(man('glock17','PISTOL').at(0).sys.hammer,null,'the duty Glock is a Glock, not a Beretta');
 assert.equal(man('g17','PISTOL').at(0).sys.hammer,null,'a Glock has none to see');
 /* the slide pushes a cocked hammer a little past full cock as it goes back */
 sa.at(4);sa.shoot(4.0003);assert.ok(sa.at(4.009).hammer>1,'pushed past full cock by the slide');
});

test('A revolver\'s hammer comes back and its cylinder turns with the pull as his next shot comes due, and falls on the shot',()=>{
 const M=man('sw686','PISTOL');M.at(0);M.shoot(1);
 M.u.cooldown=.5;const rest=M.at(1.2);assert.equal(rest.hammer,0,'down between shots');
 M.u.cooldown=.1;const mid=M.at(1.4);assert.ok(mid.hammer>.3&&mid.hammer<1,'coming back in the pull: '+mid.hammer.toFixed(2));
 M.u.cooldown=.01;const late=M.at(1.5);assert.equal(late.cyl,1,'the cylinder turned and locked before the hammer falls');
 /* the frame that holds the shot shows the hammer at full cock as it was let go, the next one fallen */
 const shots=M.at(1.5).shots;M.shoot(1.51);M.u.cooldown=.5;assert.equal(M.at(1.517).hammer,1,'released in the frame of the shot');
 const after=M.at(1.533);assert.equal(after.hammer,0,'fallen');assert.equal(after.shots,shots+1,'a chamber more');
 /* the player's own revolver is not pulled for him ahead of his click */
 const Pl=man('sw686','PISTOL',{set:{possessed:true}});Pl.at(0);Pl.shoot(1);Pl.u.cooldown=.05;assert.equal(Pl.at(1.4).hammer,0);
 /* a pull that locks the cylinder and is let go without a shot leaves it turned: it does not wind back */
 const Lg=man('sw686','PISTOL');Lg.at(0);Lg.shoot(1);Lg.u.cooldown=-.1;const L1=Lg.at(1.3),turned=L1.shots+L1.cyl;Lg.u.cooldown=-2;const L2=Lg.at(2.5);
 assert.ok(L2.hammer===0&&L2.shots+L2.cyl===turned,'let go: the hammer down and the cylinder where the pull left it ('+turned+')');
});

test('A belt moves a link a shot on the carrier\'s way back; the RPG-7 is cocked only to fire; a missile does not cycle a rifle; a magazine change does not lock an AR back',()=>{
 const B=man('m249','MG',{rounds:100});B.at(0);B.shoot(1);const s=A.systemOf('m249');
 assert.ok(B.at(1+s.cycle*s.out*.5).feed>.3,'drawn across as the bolt goes back');assert.equal(B.at(1+s.cycle+.01).feed,0,'and a link on, alike');
 const R=man('rpg7','AT',{rounds:1});assert.equal(R.at(1).hammer,0,'loaded, hammer down');R.u.aimTarget=7;assert.equal(R.at(2).hammer,1,'thumbed back as he lays it on a target');
 R.shoot(3);assert.equal(R.at(3.1).hammer,0,'fallen, the tube empty');
 /* a shoulder-fired missile stamps the shot's time and leaves the rifle's rounds alone */
 const F=man('m4a1','RIFLE',{rounds:20});F.at(0);F.sim.time=5;F.u.shotAt=5;assert.equal(F.at(5.02).stroke,0,'the rifle does not cycle for a missile');
 /* the hands' magazine change empties u.rounds until the seat (hands.js): a tactical change does not lock it back */
 const T=man('m4a1','RIFLE',{rounds:12});T.at(0);T.u.rounds=0;T.u.reloadUntil=4;assert.equal(T.at(1).stroke,0,'not locked back with rounds left');
 const E=man('m4a1','RIFLE',{rounds:1});E.at(0);E.shoot(.5);E.at(1);E.u.reloadUntil=4;assert.equal(E.at(1.5).stroke,1,'locked back when it was empty');
});

test('Presentation only: nothing is written to the man, and no drawing table the battle reads is touched',()=>{
 const u=new Proxy({weaponId:'sniper338',weapon:'SNIPER',shotAt:1,rounds:3,cooldown:1,person:{skills:{handling:.6}}},{set(){throw new Error('a write to the man');},defineProperty(){throw new Error('a write to the man');}});
 for(let t=0;t<3;t+=.05)A.partsOf(u,t,{time:t});
 const gl=fs.readFileSync(base+'gl-world.js','utf8'),src=fs.readFileSync(base+'../src/actions.ts','utf8');
 assert.ok(!/sim\.[a-zA-Z]+\s*\(/.test(src.replace(/\/\*[\s\S]*?\*\//g,'')),'actions.ts calls nothing of the battle\'s');
 assert.ok(!/RD\.GUNS\[[^\]]+\]\s*=(?!=)/.test(gl.slice(gl.indexOf('const MODEL_ALIAS'))),'no gun is added to the pose\'s table, which the battle reads (malfunctions.js)');
 /* (Muzzles 7.30 moved ragdoll.js, which actions.js stood before, among the battle's scripts: what is kept is the rule,
    actions.js loaded with the drawing, after the battle's last script) */
 const order=[...fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 assert.ok(order.indexOf('portraits.js')>=0&&order.indexOf('actions.js')>order.indexOf('portraits.js'),'loaded with the drawing, after the battle');
});

let fail=0;for(const [n,f] of tests){try{f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;
