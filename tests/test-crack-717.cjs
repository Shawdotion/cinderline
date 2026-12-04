/* Crack 7.0.17: shapes and directions. A round the battle flies past a listener cracks where and when a brute-force
   search of that flight's retarded times says its shock first reaches him, to a tenth of a millisecond: off the cone's
   edge, from the joint where it fell below Mach 1, and not at all from behind the muzzle, short of a strike, or below
   Mach 1 (a zip there instead). Whitham's N-wave grows with the body and the miss and weakens with the miss as it
   should, a dart's is shorter than a shell's of the same gun, and the take is anchored where the old crack was. And the
   battle heard by it is the battle fought without it. A man's own round never cracks at his ear, and a battle nobody
   hears is not heard (7.0.18's integration review).
   node tests/test-crack-717.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;

/* ---- just enough of the page (as test-tap-713.cjs): a stub document, game.js's globals, an audio context whose nodes
   remember when they were started; the clock is the gallery microphone's offline one, battle time less t0 a frame on */
const param=v=>({value:v,setTargetAtTime(){},setValueAtTime(x){this.value=x;},cancelScheduledValues(){},linearRampToValueAtTime(x){this.value=x;}});
const node=o=>Object.assign({connect(){},disconnect(){}},o);
const ac={currentTime:0,sampleRate:48000,destination:{},
 createGain:()=>node({gain:param(1)}),createBiquadFilter:()=>node({type:'',frequency:param(1),Q:param(1),gain:param(0)}),
 createStereoPanner:()=>node({pan:param(0)}),createDelay:()=>node({delayTime:param(0)}),
 createDynamicsCompressor:()=>node({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
 createOscillator:()=>node({type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>node({buffer:null,normalize:true}),
 createBuffer:(c,n,sr)=>({numberOfChannels:c,length:n,sampleRate:sr,duration:n/sr,copyToChannel(){}}),
 createBufferSource:()=>node({buffer:null,loop:false,playbackRate:param(1),start(t){this.at=t;},stop(){},onended:null})};
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,speed:1,simRate:1,
 shotKey:(type,p)=>CinderGunAudio.PRESETS[p.soundKey]?p.soundKey:type==='rocket'?'launcher_placeholder':type==='mg'?'m249_556':'m4a1_556',
 scale:()=>60,unproject:()=>({x:0,y:0})});
globalThis.CinderGL={pov:{on:true,eye:{x:0,y:0,z:0},yaw:0}};
for(const f of ['soundscape.js','rounds.js','sound-worker.js','sound-tap.js','crack-field.js'])require(base+f);
const TAP=globalThis.CinderTap,CF=globalThis.CinderCrack;
const player=new CinderGunAudio.Player(ac,{maxVoices:44,variations:5});TAP.attach(player);
const played=[];{const p=player.play.bind(player);player.play=(b,o,k)=>{const src=p(b,o,k);if(src&&k==='crack')played.push({at:src.at,o});return src;};}

const tests=[];const test=(n,f)=>tests.push([n,f]);
const W=S.weaponProfiles;
/* A round flown by the battle from a point high over a small map (clear of its walls and trees), along +x, and the
   listener; the segments it flew, from the ring, and what the crack field made of them. */
function fly(spec,listen,man){
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(4);s.setAutoplay(true);globalThis.sim=s;
 /* a man's crack is heard from his round's first segment: the ring is made by the first round to fly, and a reader
    first meets it a step late, so a round off the map's far edge makes it first */
 if(man)s.projectiles.push({x:179,y:10,z:30,px:179,py:10,pz:30,vx:900,vy:0,vz:0,team:0,owner:'warm',kind:'bullet',energy:1e3,mass:.004,drag:0,penetration:0,
  round:null,blastScale:1,life:1,ignored:new Set(),bodyIgnored:new Set(),bounces:0});
 for(let i=0;i<3;i++)s.step(1/60);
 const g=s.heightAt?s.heightAt(10,90)||0:0,z0=g+30;
 /* fired by a man (`man`: his posture), the round starts 0.45 m out from his middle, as sim.js starts it; he is taken out
    of the fight so that he stays as he is put */
 let who='probe';
 if(man){const u=s.units.find(v=>v.alive&&!v.vehicle&&v.weaponId===spec.id);Object.assign(u,{x:10-.45,y:90,facing:0,posture:man,editorRemoved:true,path:[]});who=u.id;}
 const p={x:10,y:90,z:z0,px:10,py:90,pz:z0,vx:spec.speed,vy:0,vz:spec.vz||0,team:0,owner:who,kind:'bullet',energy:.5*spec.mass*spec.speed*spec.speed,
  mass:spec.mass,drag:spec.drag,penetration:0,round:null,blastScale:1,life:3,ignored:new Set(),bodyIgnored:new Set(),bounces:0};
 const L=listen(z0,g);Object.assign(CinderGL.pov.eye,L);
 TAP.offline={t0:s.time,speed:1,lead:1/60};audio={ac,player};CF.log=[];played.length=0;
 const T0=s.time,q0=s.segmentRing?s.segmentRing.seq:0;s.projectiles.push(p);
 for(let n=0;n<400&&s.projectiles.includes(p);n++){ac.currentTime=s.time-T0;s.step(1/60);}
 for(let n=0;n<30;n++){ac.currentTime=s.time-T0;s.step(1/60);}
 const R=s.segmentRing,segs=[];for(let q=q0;q<R.seq;q++){const i=q%R.cap;if(R.who[i]===who)segs.push([R.ax[i],R.ay[i],R.az[i],R.bx[i],R.by[i],R.bz[i],R.t0[i],R.t1[i]]);}
 audio=null;TAP.offline=null;
 return{s,segs,L,z0,g,T0,log:CF.log.filter(e=>e.who===who)};
}
/* where the round was when it passed x */
const at=(segs,x)=>{for(const g of segs)if(g[0]<=x&&g[3]>=x){const f=(x-g[0])/(g[3]-g[0]);return{z:g[2]+(g[5]-g[2])*f,t:g[6]+(g[7]-g[6])*f};}return null;};

test('a round cracks where and when the brute force says, off the cone and from the joint where it fell below Mach 1; never from behind the muzzle or short of a strike',()=>{
 const m240={speed:W.m240b.speed,drag:W.m240b.drag,mass:W.m240b.mass};
 /* the cone's edge: 2 m off the M240's line at 100 m */
 const dry=fly(m240,(z0)=>({x:-50,y:90,z:z0}));
 const e=at(dry.segs,110);
 const A=fly(m240,()=>({x:110,y:92,z:e.z}));
 const bf=CF.brute(A.segs,A.L);const c=A.log.find(x=>x.how!=='zip');
 assert.ok(c&&c.how==='interior','a crack off the cone\'s edge ('+(c&&c.how)+')');
 assert.ok(Math.abs(c.arr-bf.t)<1e-4,'arrives '+((c.arr-bf.t)*1e3).toFixed(4)+' ms off the brute force');
 assert.ok(Math.hypot(c.x-bf.x,c.y-bf.y,c.z-bf.z)<.01,'sent from '+Math.hypot(c.x-bf.x,c.y-bf.y,c.z-bf.z).toFixed(3)+' m off where the brute force has it');
 assert.ok(c.x<110&&Math.abs(c.x-(110-2/Math.sqrt(c.M*c.M-1)))<.05,'s* = a - r/sqrt(M²-1): ahead of the listener\'s foot on the line, towards the shooter');
 assert.ok(A.log.filter(x=>x.how!=='zip').length===1,'one crack for one round');
 assert.equal(played.length,1,'and played once, through the Player');
 /* the joint: a pistol-like round slowing through Mach 1, heard 2 m off its line beyond where it went subsonic */
 const slow={speed:400,drag:.0031,mass:.008};
 const d2=fly(slow,(z0)=>({x:-50,y:90,z:z0}));
 let xs=null;for(const g of d2.segs){const v=Math.hypot(g[3]-g[0],g[4]-g[1],g[5]-g[2])/(g[7]-g[6]);if(v<343){xs=g[0];break;}}
 assert.ok(xs!=null,'the slow round went subsonic');
 const e2=at(d2.segs,xs+25),B=fly(slow,()=>({x:xs+25,y:92,z:e2.z}));
 const bf2=CF.brute(B.segs,B.L),c2=B.log.find(x=>x.how!=='zip');
 assert.ok(c2&&c2.how==='joint','beyond where it fell below Mach 1, the pop from the joint ('+(c2&&c2.how)+')');
 assert.ok(Math.abs(c2.arr-bf2.t)<1e-4,'the pop arrives '+((c2.arr-bf2.t)*1e3).toFixed(4)+' ms off the brute force');
 assert.ok(c2.T>c.T*1.4&&c2.dp<c.dp,'the pop is longer and weaker than the crack ('+(c2.T*1e3).toFixed(3)+' ms, '+c2.dp.toFixed(0)+' Pa)');
 /* behind the muzzle: the least is at the muzzle itself, not on the cone; no crack */
 const Cb=fly(m240,(z0)=>({x:5,y:93,z:z0}));const bf3=CF.brute(Cb.segs,Cb.L);
 assert.ok(Math.abs(bf3.te-Cb.segs[0][6])<1e-9,'behind the muzzle the first arrival is from the muzzle');
 assert.equal(Cb.log.filter(x=>x.how!=='zip').length,0,'and there is no crack');
 /* short of a strike: the round put into the ground 60 m before the listener; the least is at the strike; no crack */
 const D=fly(Object.assign({},m240,{vz:-30/(60/m240.speed)}),(z0,g)=>({x:110,y:92,z:g+1.6}));const last=D.segs[D.segs.length-1],bf4=CF.brute(D.segs,D.L);
 assert.ok(last[3]<80&&Math.abs(bf4.te-last[7])<1e-9,'the round struck short ('+last[3].toFixed(0)+' m) and the first arrival is from the strike');
 assert.equal(D.log.filter(x=>x.how!=='zip').length,0,'the cone never reached him: no crack');
 /* below Mach 1 all the way: no crack; close by, a zip */
 const sub={speed:300,drag:.0026,mass:.0042},d5=fly(sub,(z0)=>({x:-50,y:90,z:z0})),e5=at(d5.segs,60);
 const Z=fly(sub,()=>({x:60,y:91.5,z:e5.z}));
 assert.equal(Z.log.filter(x=>x.how!=='zip').length,0,'a subsonic round does not crack');
 assert.equal(Z.log.filter(x=>x.how==='zip').length,1,'it zips by, once');
});

test('the N-wave grows with the body and the miss and weakens with the miss as Whitham has it; a dart is shorter than a shell',()=>{
 const n=CF.nwave(.00762,.0285,2.4,5),n2=CF.nwave(2*.00762,.0285,2.4,5),n16=CF.nwave(.00762,.0285,2.4,80);
 assert.ok(Math.abs(n2.T/n.T-2)<1e-9,'T goes as d');
 assert.ok(Math.abs(n16.T/n.T-2)<1e-9,'T goes as r^1/4: sixteen times the miss, twice as long');
 assert.ok(Math.abs(n16.dp/n.dp-1/8)<1e-9,'Δp goes as r^-3/4: sixteen times the miss, an eighth');
 const R=globalThis.CinderRounds,c=W.culverin120.natures,ap=R.body('culverin120','ap'),he=R.body('culverin120','he');
 const tAP=CF.nwave(ap.d,ap.l,c.ap.speed/343,50).T,tHE=CF.nwave(he.d,he.l,c.he.speed/343,50).T;
 assert.ok(tAP<tHE/2,'the 120 mm dart '+(tAP*1e3).toFixed(2)+' ms against its HE shell '+(tHE*1e3).toFixed(2)+' ms at 50 m');
 assert.ok(tAP>3e-4&&tAP<8e-4&&tHE>2e-3&&tHE<3e-3,'in the bands the plan gives (0.4-0.7 ms, 2-3 ms)');
 /* the anchor: a 5.56 at 5 m plays at the peak the old crack had there (0.594), its bucket's takes as rendered */
 const a=CF.ANCHOR,k=CF.bucketT(a.T),ks=CF.renderKey('n'+k+'.'+CF.riseBand(CF.riseOf(a.dp)),48000,1);
 const pk=ks.reduce((m,x)=>{let p=0;for(const v of x)if(Math.abs(v)>p)p=Math.abs(v);return m+p/ks.length;},0);
 assert.ok(Math.abs(pk-a.take)<.01,'the anchor take\'s peak is '+pk.toFixed(3)+', the file says '+a.take);
 assert.ok(Math.abs(CF.LV.anchor*pk-.9*18/23*(1-5/32))<.01,'played at the old crack\'s 0.594');
});

test('the old crack is refused, the battle\'s own rounds crack through the ledger, and the battle heard is the battle fought without the ear',()=>{
 const digest=s=>{let h=0;const mix=v=>{h=(Math.imul(h^Math.round(v*1e6),16777619)+1)|0;};for(const u of s.units){mix(u.x);mix(u.y);mix(u.hp);mix(u.alive?1:0);mix(u.rounds||0);}mix(s.projectiles.length);mix(s.stats.shots);mix(s.random());return h;};
 const run=listen=>{
  S.settings={};const s=new S(12345);s.setAutoplay(true);globalThis.sim=s;s.onSound=playSound;
  TAP.offline={t0:s.time,speed:1,lead:1/60};audio=listen?{ac,player}:null;const T0=s.time;
  const man=s.units[25];
  for(let i=0;i<1500;i++){if(listen&&man.alive)Object.assign(CinderGL.pov.eye,{x:man.x,y:man.y,z:(s.heightAt?s.heightAt(man.x,man.y)||0:0)+1.6});ac.currentTime=s.time-T0;s.step(1/60);}
  audio=null;TAP.offline=null;return digest(s);
 };
 const st0=Object.assign({},CF.stats,{by:Object.assign({},CF.stats.by)});played.length=0;
 const heard=run(true),plain=run(false);
 assert.equal(heard,plain,'the battle with the crack field listening parted from the battle without it');
 assert.ok(CF.stats.refusedOld>st0.refusedOld,'the old crack was asked for and refused');
 assert.ok(CF.stats.played>st0.played&&played.length===CF.stats.played-st0.played,'the rounds cracked, each through the Player ('+played.length+')');
 assert.ok(played.every(p=>Number.isFinite(p.o.db)),'each with its level for the ledger');
 assert.ok(CF.stats.by.mount+CF.stats.by.vehicle>st0.by.mount+st0.by.vehicle,'a vehicle\'s or a mount\'s round cracked as its own gun');
 assert.equal(CF.stats.lost,st0.lost,'no segment lost from the ring');
});

test('a man\'s own round never cracks at his ear, and a mate 2 m ahead of him and 1 m off its line hears it; a battle nobody hears plays nothing, and costs the heard one none of its cracks',()=>{
 /* lying prone his eye is 0.66 m ahead of his middle and 0.17 m under his round's line (the page's own eye), ahead of
    where the battle starts his round: before 7.0.18's integration review it cracked, at the loudest a crack is played */
 const ak={id:'ak74',speed:W.ak74.speed,drag:W.ak74.drag,mass:W.ak74.mass};
 const eye=fly(ak,(z0)=>({x:10-.45+.66,y:90,z:z0-.17}),'prone');
 assert.equal(eye.log.filter(x=>x.how!=='zip').length,0,'his own round cracked at his ear');
 const mate=fly(ak,(z0)=>({x:10-.45+2,y:91,z:z0}),'prone');
 assert.equal(mate.log.filter(x=>x.how!=='zip').length,1,'the mate 2 m ahead and 1 m off the line heard no crack');
 /* a hidden battle (no ear, not `sim`) stepped alone, and stepped between the heard battle's steps */
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const A=new S(4),B=new S(5);for(const s of [A,B]){s.setAutoplay(true);for(let i=0;i<3;i++)s.step(1/60);}
 const m=W.m240b,probe=(s,tag)=>{const g=s.heightAt?s.heightAt(10,90)||0:0,z0=g+30;
  s.projectiles.push({x:10,y:90,z:z0,px:10,py:90,pz:z0,vx:m.speed,vy:0,vz:0,team:0,owner:tag,kind:'bullet',energy:.5*m.mass*m.speed*m.speed,
   mass:m.mass,drag:m.drag,penetration:0,round:null,blastScale:1,life:3,ignored:new Set(),bodyIgnored:new Set(),bounces:0});return z0;};
 globalThis.sim=A;audio={ac,player};CF.log=[];
 const z=probe(A,'heard');Object.assign(CinderGL.pov.eye,{x:110,y:92,z});
 TAP.offline={t0:A.time,speed:1,lead:1/60};const T0=A.time,p0=CF.stats.played;
 probe(B,'hidden');for(let n=0;n<60;n++)B.step(1/60);
 assert.equal(CF.stats.played,p0,'the hidden battle played into the heard one\'s sound');
 probe(B,'hidden, between');
 for(let n=0;n<60;n++){ac.currentTime=A.time-T0;A.step(1/60);B.step(1/60);}
 audio=null;TAP.offline=null;
 const by=tag=>CF.log.filter(e=>e.who===tag&&e.how!=='zip').length;
 assert.equal(by('heard'),1,'the heard battle\'s round lost its crack to the hidden one\'s steps');
 assert.equal(by('hidden')+by('hidden, between'),0,'a hidden battle\'s round cracked');
});

(async()=>{let fail=0;for(const [n,f] of tests){try{await f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;})();
