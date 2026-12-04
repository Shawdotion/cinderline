/* Strike 7.0.14: shapes and directions. The level at a metre rises ten decibels a decade of energy given up; a round
   going into a thing is a longer pulse than one glancing off it, a heavier round at the same energy a lower strike, and
   a flat one's thud well under a square one's; a round into the ground is voiced, where before nothing was called at all;
   a burst's hundred fragments are one voice of the ledger's, not a hundred, and a voice not yet begun holds none; a door opened and a door kicked are two
   sounds, where the soundscape played one; an impact nobody wrapped (a tree felled) goes on to the soundscape as it was;
   and a ricochet's whine is pitched by its departure as the Doppler formula says, higher coming, lower going. Only the
   battle being heard is voiced, and with the worker answering later, as it does in the page, a first door, glance and
   whine still sound (the nearest take made, else 7.0.13's).
   node tests/test-strike-714.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;

/* ---- just enough of the page: a stub document, game.js's globals, an audio context whose nodes remember what they were
   told, and an AudioWorklet node that keeps what it is posted */
const param=v=>({value:v,ev:[],setTargetAtTime(){},setValueAtTime(x,t){this.value=x;this.ev.push(['set',x,t]);},cancelScheduledValues(){},linearRampToValueAtTime(x,t){this.value=x;this.ev.push(['ramp',x,t]);}});
const node=o=>Object.assign({connect(){},disconnect(){}},o);
const started=[];
function fakeContext(){
 return{currentTime:0,sampleRate:48000,destination:{},audioWorklet:{addModule:()=>Promise.resolve()},
  createGain:()=>node({gain:param(1)}),createBiquadFilter:()=>node({type:'',frequency:param(1),Q:param(1),gain:param(0)}),
  createStereoPanner:()=>node({pan:param(0)}),createDelay:()=>node({delayTime:param(0)}),
  createDynamicsCompressor:()=>node({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
  createOscillator:()=>node({type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>node({buffer:null,normalize:true}),
  createBuffer:(c,n,sr)=>{const d=new Float32Array(n);return{numberOfChannels:c,length:n,sampleRate:sr,duration:n/sr,copyToChannel(a){d.set(a.subarray(0,n));},getChannelData:()=>d};},
  createBufferSource:()=>node({buffer:null,loop:false,playbackRate:param(1),start(t){this.at=t;started.push(this);},stop(t){this.stopAt=t;},onended:null})};
}
const posted=[];
globalThis.AudioWorkletNode=class{constructor(ctx,name){this.name=name;this.port={postMessage:m=>posted.push(m)};}connect(){}disconnect(){}};
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,
 shotKey:(type,p)=>CinderGunAudio.PRESETS[p.soundKey]?p.soundKey:type==='rocket'?'launcher_placeholder':type==='mg'?'m249_556':'m4a1_556'});
for(const f of ['soundscape.js','rounds.js','sound-worker.js','sound-tap.js','impact-audio.js','impact-voice.js'])require(base+f);
const TAP=globalThis.CinderTap,STR=globalThis.CinderStrike,A=globalThis.CinderImpactAudio;
STR.logging=true;                       // the log of what was voiced, which a game does not keep

const tests=[];const test=(n,f)=>tests.push([n,f]);

/* A battle with nobody on the field and nothing built from x 60 to 160, y 30 to 70 (a range), the ear over (x, y) at the
   closest view, a player on the fake context. */
function field(x,y,seed){
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(seed||3);for(const u of s.units){u.alive=false;u.editorRemoved=true;}
 const out=b=>b.x+b.w/2<60||b.x-b.w/2>160||b.y+b.d/2<30||b.y-b.d/2>70;
 s.objects=s.objects.filter(out);s.buildings=s.buildings.filter(out);s.rebuildSpatial();
 globalThis.sim=s;s.onSound=playSound;
 globalThis.scale=()=>60;globalThis.unproject=()=>({x,y});
 const ac=fakeContext();globalThis.audio={ac,player:new CinderGunAudio.Player(ac,{maxVoices:44,variations:5})};TAP.attach(audio.player);
 STR.log.length=0;started.length=0;posted.length=0;
 return s;
}
const round=(s,o)=>{const p=Object.assign({px:o.x,py:o.y,pz:o.z,team:0,owner:-1,kind:'bullet',drag:0,penetration:0,round:null,blastScale:1,life:4,ignored:new Set(),bounces:0},o);
 p.energy=p.energy||.5*p.mass*(p.vx*p.vx+p.vy*p.vy+p.vz*p.vz);p.muzzle=p.muzzle||Math.hypot(p.vx,p.vy,p.vz);s.projectiles.push(p);return p;};
const run=(s,sec)=>{const n=Math.round(sec*60);for(let i=0;i<n;i++){s.step(1/60);audio.ac.currentTime+=1/60;}};

test('the level rises ten decibels a decade of energy given up; a way in is a longer pulse than a glance; a heavier round at the same energy is a lower strike; a flat one\'s thud is under a square one\'s',()=>{
 const L=E=>A.strike({mat:'concrete',Edep:E,m:.004,v0:900,c:1,outcome:'stop'}).L1;
 assert.ok(Math.abs(L(17000)-L(1700)-10)<1e-9&&Math.abs(L(170000)-L(1700)-20)<1e-9,'not ten decibels a decade');
 /* before, one figure for every round: the soundscape's 112 for concrete */
 assert.equal(CinderSoundscape.levels.impact.concrete,112);
 const through=A.strike({mat:'plank',Edep:225,m:.004,v0:900,v1:840,c:.9,outcome:'through'}),chip=A.strike({mat:'concrete',Edep:1200,m:.004,v0:900,c:.1,outcome:'bounce'});
 assert.ok(through.tau>3*chip.tau,'through a plank '+(through.tau*1e3).toFixed(3)+' ms against a glance '+(chip.tau*1e3).toFixed(3)+' ms');
 /* the spectral centroid of a square strike on concrete at 1.7 kJ: a 5.56, a 7.62 and a .50's bullet */
 const cent=x=>{let num=0,den=0;const N=Math.min(x.length,2048),sr=A.SR;for(let k=1;k<400;k++){const f=k*sr/2048;let re=0,im=0;for(let i=0;i<N;i++){const w=2*Math.PI*f*i/sr;re+=x[i]*Math.cos(w);im+=x[i]*Math.sin(w);}num+=f*(re*re+im*im);den+=re*re+im*im;}return num/den;};
 const c=[.004,.0095,.042].map(m=>{const ph=A.strike({mat:'concrete',Edep:1700,m,v0:Math.sqrt(3400/m),c:1,outcome:'stop'});return cent(A.render(ph.key,{seed:1}));});
 assert.ok(c[0]>c[1]&&c[1]>c[2],'centroids '+c.map(Math.round).join(', ')+' Hz do not fall with mass');
 /* the thud's band (below 300 Hz, its first 60 ms) of a flat strike against a square one into earth */
 const D=CinderGunAudio.dsp,lowE=key=>{const x=A.render(key,{seed:1}).slice(0,Math.round(.06*A.SR));D.filt(x,D.bq('lp',300,.7,A.SR),2);let e=0;for(const v of x)e+=v*v;return 10*Math.log10(e);};
 const sq=lowE(A.strike({mat:'earth',Edep:1500,m:.004,v0:880,c:.9,outcome:'stop'}).key),gr=lowE(A.strike({mat:'earth',Edep:1500,m:.004,v0:880,c:.15,outcome:'stop'}).key);
 assert.ok(sq-gr>=6,'a flat strike\'s thud is only '+(sq-gr).toFixed(1)+' dB under a square one\'s');
});

test('a round into the ground is voiced at its own segment\'s time; the soundscape was never called for it',()=>{
 const s=field(90,60);
 const calls=[];const sub=TAP.onSound((type,p,raw)=>{if(raw&&raw.vx!=null)calls.push(type);});
 const p=round(s,{x:80,y:60,z:1.5,vx:880,vy:0,vz:-60,mass:.004});
 run(s,.2);TAP.off(sub);
 const e=STR.log.find(x=>x.ground);
 assert.ok(e,'the ground strike was not noted');assert.equal(e.how,'voice','it was '+e.how);
 assert.deepEqual(calls,[],'the battle called a sound for it ('+calls.join(', ')+')');
 assert.ok(started.some(src=>src.buffer&&src.buffer.sampleRate===A.SR),'nothing of the strike\'s was started');
 assert.ok(Math.abs(e.when-(e.t-s.time+audio.ac.currentTime))<.2,'not on the battle clock');
});

test('a burst\'s hundred fragments take one of the ledger\'s voices a tenth of a second, through the grain player',()=>{
 const s=field(90,60);
 const led=audio.player.__ledger,admit=led.admit.bind(led);let grainVoices=0,others=0;
 led.admit=function(opt,end,at,kind,now){const r=admit(opt,end,at,kind,now);if(r){if(opt.cat==='grains')grainVoices++;else others++;}return r;};
 s.blast({x:90,y:60,z:.3,blastScale:1,fragments:100,owner:-1,team:1});
 run(s,1);
 const frags=STR.log.filter(e=>e.kind==='fragment'&&(e.how==='grain'||e.how==='voice'));
 /* about half strike something; the rest run out in the air (going up, or slowed under 2 J by it) or leave the map */
 assert.ok(frags.length>=30,'only '+frags.length+' fragments were heard');
 assert.ok(frags.every(e=>e.how==='grain'),'a fragment took a voice of its own');
 assert.ok(grainVoices>=1&&grainVoices<=3,grainVoices+' grain voices for '+frags.length+' fragments');
 assert.equal(posted.filter(m=>m.play).reduce((a,m)=>a+m.play.length,0),frags.length,'the grain player was not handed every one');
 /* the bank holds no take of this file's the cache has given up, and its copies are counted under the cap */
 const g=STR.grainsOf(audio.player);
 assert.ok(g.bank.size>0&&[...g.bank.keys()].every(b=>!b.__strike||(audio.player.cache.get(b.__strike)||[]).includes(b)),'the bank holds a take the cache has given up');
 assert.ok(STR.stats.bankBytes===g.bytes&&g.bytes<=STR.model.bank&&audio.player.__strike.bytes>=g.bytes,'the bank\'s copies are not counted');
 /* a voice is held from when its sound begins: two grain windows half a second on (strikes 150 m off) do not keep a
    near window out now, as they did before 7.0.18's integration review; two that overlap it do */
 /* (Every voice) the grains' budget is six, and a window over it comes in over the budget unless a louder one masks it:
    so overlapping windows are counted against it, and windows to come are not */
 const Lg=new TAP.Ledger(44),win=(db,a)=>Lg.admit({db,dx:1,dy:0,cat:'grains'},a+.1,a,'grain',0);
 for(let i=0;i<6;i++)assert.ok(win(40,.5+i*.01),'six windows to come');
 const o0=TAP.stats.over;
 assert.ok(win(30,0),'a window now was refused for windows that had not begun');
 assert.equal(TAP.stats.over,o0,'a window now was counted against windows that had not begun');
 assert.ok(win(30,.55),'a window overlapping the six to come was refused, not let in over their budget');
 assert.equal(TAP.stats.over,o0+1,'a window overlapping the six to come was not counted over their budget');
});

test('a door opened and a door kicked are two sounds, where the soundscape played one; a tree felled goes on to the soundscape',()=>{
 const s=field(90,60);
 const imp=[],pl=audio.player,base=pl.impact.bind(pl);pl.impact=(m,o)=>{imp.push(m);return base(m,o);};
 const rec={door:{x:90,y:50},log:[]};
 s.leafNoise(rec,'open',null);s.leafNoise(rec,'kick',null);
 const doors=STR.log.filter(e=>e.door);
 assert.equal(doors.length,2);assert.equal(doors[0].key,'leaf|open');assert.equal(doors[1].key,'leaf|kick');
 assert.ok(doors[1].db-doors[0].db>40,'kicked '+doors[1].db+' dB, opened '+doors[0].db+' dB at the ear');
 assert.deepEqual(imp,[],'the soundscape played a door');
 /* the direction: the soundscape's own player gives both the same blow on wood */
 const heard=[];const sub=TAP.onSound((type,p)=>{if(type==='impact')heard.push(p);});
 s.leafNoise(rec,'open',null);s.leafNoise(rec,'kick',null);TAP.off(sub);
 const old=TAP.soundscapePlay();for(const p of heard)old('impact',p);
 assert.deepEqual(imp,['wood','wood'],'before, both were the same wood strike');
 imp.length=0;s.sound('impact',{x:91,y:61,material:'wood'});
 assert.deepEqual(imp,['wood'],'a felled tree\'s impact did not reach the soundscape');
});

test('a ricochet whines away at its departure\'s Doppler: higher as it comes, lower as it goes, within half a per cent of the formula',()=>{
 const s=field(130,52);
 const plate=s.object(100,50,20,.3,2,'steel',5000);s.rebuildSpatial();
 /* a pistol round glancing off the plate (a twentieth of its speed into it): ballistics.js turns it back off the face
    with half its speed, 175 m/s, along a line that passes the ear */
 round(s,{x:85,y:49.1,z:1.2,vx:349,vy:18,vz:0,mass:.008,muzzle:350});
 run(s,.15);
 const w=STR.log.find(e=>e.how==='whine');assert.ok(w,'no whine');
 const st=STR.log.find(e=>e.mat==='steel'&&e.outcome==='bounce');assert.ok(st,'the strike was not a ricochet');
 const L=w.ear,c=343,v=w.dep,P0={x:w.x,y:w.y,z:1.2};
 /* the formula, solved here on its own: the received rate at audio time u after the whine's first arrival is
    c / (c - v·û), û from where the round was when it sent what arrives then (bisection on |L - S(t)| = c (now - t)) */
 const d0=Math.hypot(P0.x-L.x,P0.y-L.y,P0.z-L.z),at=t=>({x:P0.x+v.vx*t,y:P0.y+v.vy*t,z:P0.z+v.vz*t});
 const want=u=>{const now=u+d0/c;let lo=0,hi=now;for(let k=0;k<80;k++){const t=(lo+hi)/2,p=at(t),r=Math.hypot(L.x-p.x,L.y-p.y,L.z-p.z);if(t+r/c>now)hi=t;else lo=t;}
  const p=at(lo),r=Math.hypot(L.x-p.x,L.y-p.y,L.z-p.z)||1;return c/(c-(v.vx*(L.x-p.x)+v.vy*(L.y-p.y)+v.vz*(L.z-p.z))/r);};
 const got=w.rates,errs=got.map((r,i)=>Math.abs(r/want(i*.01)-1));
 assert.ok(Math.max(...errs)<.005,'the scheduled rate is off the formula by '+(Math.max(...errs)*100).toFixed(3)+'%');
 const first=got[0],last=got[got.length-1];
 assert.ok(first>1&&last<1,'not higher coming and lower going: '+first.toFixed(4)+' to '+last.toFixed(4));
 assert.ok(Math.abs(first/last/(want(0)/want((got.length-1)*.01))-1)<.005,'the approach-to-recession ratio is off the formula');
 /* and the scheduled curve is on the source as played */
 const src=started.find(x=>x.playbackRate.ev.length>10);assert.ok(src,'no rate was scheduled on the whine');
});

test('only the battle being heard is voiced; with the worker answering later, a first door, glance and whine still sound',async()=>{
 const s=field(130,52);
 /* a battle fought on the page's thread that nobody hears (an academy exercise's): its strikes are not noted */
 const h=new S(9);for(const u of h.units){u.alive=false;u.editorRemoved=true;}
 const ends=TAP.stats.strikes,noted=STR.stats.strikes;
 round(h,{x:80,y:60,z:1.5,vx:880,vy:0,vz:-60,mass:.004});for(let i=0;i<12;i++)h.step(1/60);
 assert.ok(TAP.stats.strikes>ends,'the hidden round struck nothing');
 assert.equal(STR.stats.strikes,noted,'a strike of a battle nobody hears was noted');assert.equal(started.length,0,'it was voiced');
 /* the page's worker: every take asked for comes back later, as it does live */
 const SW=CinderSoundWorker,was={start:SW.start,request:SW.request},Q=[];
 SW.start=()=>({});SW.request=job=>new Promise(res=>Q.push([job,res]));
 const answer=async()=>{while(Q.length){const [job,res]=Q.shift();res(job.kind==='strike'?A.renderJob(job):SW.render(job));}await new Promise(r=>setImmediate(r));};
 try{
  const pl=audio.player,rec={door:{x:130,y:45},log:[]},door=()=>STR.log.filter(e=>e.door).pop();
  pl.buffers('concrete','impact');await answer();          // the soundscape's own take, made in the page's first second
  /* a door kicked before any take of this file's has come: 7.0.13's blow on wood (its nearest made) stands in */
  s.leafNoise(rec,'kick',null);assert.ok(door().how==='voice'&&door().old,'the first door kicked was '+door().how);
  STR.prime(pl,s);await answer();                           // the battle's commonest, asked for when it is made
  s.object(100,50,20,.3,2,'steel',5000);s.rebuildSpatial();
  round(s,{x:85,y:49.1,z:1.2,vx:349,vy:18,vz:0,mass:.008,muzzle:350});
  run(s,.15);
  /* a pistol's glance and its whine are bands not made: the nearest made stands in for each */
  const st=STR.log.find(e=>e.mat==='steel'&&e.outcome==='bounce'),w=STR.log.find(e=>e.how==='whine');
  assert.ok(st&&st.how==='voice'&&!st.old,'the first glance was '+(st&&st.how));
  assert.ok(w&&!w.old&&started.some(x=>x.buffer&&x.buffer.__strike==='strike:whine|9'),'no whine of the nearest band');
  s.leafNoise(rec,'open',null);assert.ok(door().how==='voice'&&!door().old,'the door opened was '+door().how);
 }finally{Object.assign(SW,was);}
});

(async()=>{
 let n=0;for(const [name,f] of tests){await f();console.log('ok - '+name);n++;}
 console.log('all '+n+' pass');
})().catch(e=>{console.error(e);process.exit(1);});
