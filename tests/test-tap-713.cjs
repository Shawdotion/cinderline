/* Tap 7.0.13: shapes and directions. A burst's battle times come out as audio times in the sim's own spacing at double
   speed, after a slow frame and through the gallery's offline clock, where they used to land in clumps at the frame's
   moment; a full ledger gives a new loud sound the quietest voice and never a priority one; none of the six kinds that
   fell through to a gunshot reaches the Player's shot any more; a round fired and ended in one step is reported once, at
   its segment's end, and a round that ran out is not. And what the later editions stand on: a duck of its own, ring
   readers that come back from a silent prelude without its backlog, a room's reverberation from the worker's data.
   node tests/test-tap-713.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;

/* ---- just enough of the page for soundscape.js and the tap: a stub document, game.js's globals, an audio context
   whose nodes do nothing but remember when they were started */
const param=v=>({value:v,setTargetAtTime(x,t){(this.targets||(this.targets=[])).push([x,t]);},setValueAtTime(x){this.value=x;},cancelScheduledValues(){},linearRampToValueAtTime(x){this.value=x;}});
const node=o=>Object.assign({connect(){},disconnect(){}},o);
function fakeContext(){
 return{currentTime:0,sampleRate:48000,destination:{},
  createGain:()=>node({gain:param(1)}),createBiquadFilter:()=>node({type:'',frequency:param(1),Q:param(1),gain:param(0)}),
  createStereoPanner:()=>node({pan:param(0)}),createDelay:()=>node({delayTime:param(0)}),
  createDynamicsCompressor:()=>node({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
  createOscillator:()=>node({type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>node({buffer:null,normalize:true}),
  createBuffer:(c,n,sr)=>({numberOfChannels:c,length:n,sampleRate:sr,duration:n/sr,copyToChannel(){}}),
  createBufferSource:()=>node({buffer:null,loop:false,playbackRate:param(1),start(t){this.at=t;},stop(t){this.stopAt=t;},onended:null})};
}
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,
 shotKey:(type,p)=>CinderGunAudio.PRESETS[p.soundKey]?p.soundKey:type==='rocket'?'launcher_placeholder':type==='mg'?'m249_556':'m4a1_556'});
for(const f of ['soundscape.js','sound-worker.js','sound-tap.js'])require(base+f);
const TAP=globalThis.CinderTap;

const tests=[];const test=(n,f)=>tests.push([n,f]);

/* The page's frame loop as game.js runs it: each frame the clock owes the battle `elapsed × speed`, steps of h are taken
   while it is owed, then the drawn time is the newest step less what is still owed of the next. An M240 at 600 rounds a
   minute fires a round every few steps; each round is scheduled the moment its step runs. */
function burst(speed,frames,schedule,k,perWall){
 const h=1/60,K=TAP.clock;Object.assign(K,{ok:false,lead:.006,needs:[],minSlack:Infinity,last:-Infinity,lastWhen:-Infinity,raised:false,prevNow:NaN,sr0:0,srs:[]});
 Object.assign(TAP.pace,{w0:NaN,a0:NaN,wl:NaN,al:NaN,k:1,ks:[]});globalThis.speed=globalThis.simRate=speed;
 const s={time:0,stepSeconds:h};let acc=0,now=0,wall=0,cool=0;const out=[];
 for(const dt of frames){
  /* the audio clock at k of the wall's pace (k 1: a healthy machine); game.js's frame clamp and ten steps at most */
  wall+=dt;now+=dt*(k||1);acc+=Math.min(.08,dt)*speed;let first=true,n=0;
  while(acc>=h&&n<10){if(first){TAP.preStep(s,now);first=false;}s.time+=h;acc-=h;cool-=h;n++;
   if(cool<=0){cool=.1;out.push([s.time,schedule(s.time,now)]);}}
  if(acc>h)acc=h;
  TAP.clockFrame(now,s.time-(1-acc/h)*h,k&&!perWall?TAP.rateFor(s,now,wall):speed,false,s);
 }
 return out;
}
/* frame intervals as the page's were measured under load (p10 8, p50 16, p90 27 ms) */
function pageFrames(n,seed){let r=seed;const out=[];for(let i=0;i<n;i++){r=(Math.imul(r,1103515245)+12345)>>>0;const u=r/4294967296;
 out.push(u<.1?.006+u*.017:u<.5?.008+(u-.1)*.02:u<.9?.016+(u-.5)*.028:.027+(u-.9)*.2);}return out;}
const gaps=a=>a.slice(1).map((x,i)=>x[1]-a[i][1]);
test('a burst keeps its spacing at 2×, after a slow frame and offline; at the frame\'s moment it came in clumps',()=>{
 const jitter=i=>1/60+(i%7-3)*.0004;
 /* steady double speed: the sim's own spacing, to the millisecond; at the frame's moment, on the frames' grid */
 const steady=[];for(let i=0;i<240;i++)steady.push(jitter(i));
 const b0=burst(2,steady,(t,now)=>now).slice(5),a0=burst(2,steady,(t,now)=>TAP.mapTime(t,now)).slice(5),w0=gaps(b0.map(([t])=>[0,t/2]));
 assert.ok(gaps(b0).some((g,i)=>Math.abs(g-w0[i])>.005),'at the frame\'s moment the rounds sit on the frames\' grid');
 gaps(a0).forEach((g,i)=>assert.ok(Math.abs(g-w0[i])<.002,'round '+(i+6)+' is '+(g*1000).toFixed(1)+' ms after the last, the battle says '+(w0[i]*1000).toFixed(1)));
 /* one slow frame (80 ms, the longest game.js lets a frame be: ten steps at once): at the frame's moment a clump; through the clock no clump, one gap
    stretched across the stall at most, and the spacing straight after */
 const slow=steady.map((d,i)=>i===150?.08:d);
 const b1=burst(2,slow,(t,now)=>now).slice(5),a1=burst(2,slow,(t,now)=>TAP.mapTime(t,now)).slice(5),w1=gaps(b1.map(([t])=>[0,t/2]));
 assert.ok(gaps(b1).some((g,i)=>g<w1[i]/2),'the slow frame clumps the rounds at the frame\'s moment ('+gaps(b1).map(g=>Math.round(g*1000)).join(' ')+' ms)');
 const g1=gaps(a1),off=g1.filter((g,i)=>Math.abs(g-w1[i])>.006);
 g1.forEach((g,i)=>assert.ok(g>w1[i]-.006,'round '+(i+6)+' bunched: '+(g*1000).toFixed(1)+' ms against '+(w1[i]*1000).toFixed(1)));
 assert.ok(off.length<=1,'more than the one gap across the stall is off: '+off.map(g=>Math.round(g*1000)).join(' '));
 assert.ok(a1.every(([t,w],i)=>i===0||w>=a1[i-1][1]),'audio times run forwards');
 /* the gallery's offline clock: t - t0 over the speed, a frame ahead, never before the context's time */
 TAP.offline={t0:10,speed:2,lead:1/60};
 try{const ts=[10.1,10.2,10.3,10.4],w=ts.map(t=>TAP.mapTime(t,(t-10)/2));
  w.slice(1).forEach((x,i)=>assert.ok(Math.abs(x-w[i]-.05)<1e-9,'offline spacing'));assert.ok(w.every((x,i)=>x>=(ts[i]-10)/2),'never before now');}
 finally{TAP.offline=null;}
 /* a lone hitch (a quarter second at 1x) is not held: the sound is back with its picture within a second */
 const hitch=[];for(let i=0;i<600;i++)hitch.push(i===300?.25:1/60);
 const leads=[],cf=TAP.clockFrame;TAP.clockFrame=function(now){cf.apply(this,arguments);leads.push([now,TAP.clock.lead]);};
 try{burst(1,hitch,(t,now)=>TAP.mapTime(t,now));}finally{TAP.clockFrame=cf;}
 const late=leads.filter(([n])=>n>leads[300][0]+1);
 assert.ok(leads[300][1]<.09,'the hitch left a lead of the 80 ms its frame ran, not of the quarter second: '+(leads[300][1]*1000).toFixed(1)+' ms');
 assert.ok(late.every(([,l])=>l<.01),'a second after the hitch the lead is still '+(Math.max(...late.map(x=>x[1]))*1000).toFixed(1)+' ms');
 /* an audio clock at 0.73 of the wall's (as one was measured in the page in 2x play) under the page's frame spread: the
    slope taken per audio second keeps the rounds in order and on their beat; taken per wall second, as it was, the line
    ran ahead of the sound and was anchored again and again */
 const pf=pageFrames(600,7),wantLag=.1/2*.73;
 const lag=gaps(burst(2,pf,(t,now)=>TAP.mapTime(t,now),.73).slice(30));
 assert.ok(lag.every(g=>g>0),'a round before the one fired ahead of it');
 assert.ok(lag.filter(g=>Math.abs(g-wantLag)>.01).length<=2,'off the beat: '+lag.filter(g=>Math.abs(g-wantLag)>.01).map(g=>Math.round(g*1000)).join(' '));
 const d0=TAP.stats.drifts,wallLag=gaps(burst(2,pf,(t,now)=>TAP.mapTime(t,now),.73,true).slice(30));
 assert.ok(TAP.stats.drifts-d0>5&&wallLag.filter(g=>Math.abs(g-wantLag)>.01).length>10,'per wall second the lag was not felt ('+(TAP.stats.drifts-d0)+' drifts)');
});

test('a full ledger cuts a sound only for one that masks it, lets the rest in over the count first, and never takes a priority voice (Every voice)',()=>{
 const L=new TAP.Ledger(4),srcs=[];
 const give=(db,o)=>{const s=L.admit(Object.assign({db,dx:10,dy:0},o||{}),5,0,'shot',0);if(s){s.src={stop(t){this.stopped=t;}};s.g={gain:param(1)};srcs.push([db,s.src]);}return s;};
 give(40,{priority:true});give(50);give(60);give(70);
 const stolen0=TAP.stats.stolen,over0=TAP.stats.over,din0=TAP.din.reduce((a,b)=>a+b,0);
 assert.ok(give(72),'a louder sound that does not mask the quietest comes in over the count');
 assert.equal(TAP.stats.stolen,stolen0,'and nothing was cut for it');assert.equal(TAP.stats.over,over0+1);
 assert.ok(give(90),'a sound 40 dB over the quietest takes its voice');
 assert.equal(TAP.stats.stolen,stolen0+1);
 assert.ok(srcs.find(([db])=>db===50)[1].stopped!=null,'the 50 dB voice was the one taken');
 assert.equal(srcs.find(([db])=>db===40)[1].stopped,undefined,'the priority voice was left');
 give(75);
 assert.equal(give(45),null,'past one and a half times the count, a sound quieter than every voice it could take is refused');
 assert.ok(TAP.din.reduce((a,b)=>a+b,0)>din0,'what was given up and refused went to the din');
 /* a budget inside the count: nine cries, and a tenth takes the quietest cry's voice only if it masks it */
 const C=new TAP.Ledger(44);const cry=db=>C.admit({db,dx:1,dy:0},5,0,'scream',0);
 const first=cry(50);for(let i=0;i<8;i++)assert.ok(cry(60+i));
 const ten=cry(65);assert.ok(ten&&ten!==first,'the tenth cry, 15 dB over the quietest, comes in over the budget');
 assert.ok(cry(80)===first,'a cry 30 dB over the quietest takes its voice');
});

test('none of the six kinds that fell through to a gunshot reaches Player.shot; before the tap, every one did',()=>{
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(3);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);
 globalThis.sim=s;
 const u=s.units.find(x=>x.alive&&!x.vehicle&&x.weaponId);
 globalThis.scale=()=>60;globalThis.unproject=()=>({x:u.x,y:u.y});
 const ac=fakeContext();globalThis.audio={ac,player:new CinderGunAudio.Player(ac,{maxVoices:44,variations:5})};TAP.attach(audio.player);
 const shots=[],emits=[];const P=audio.player,shot=P.shot.bind(P),emit=P.emit.bind(P);
 P.shot=(k,o)=>{shots.push(k);return shot(k,o);};P.emit=(k,kind,o)=>{emits.push(kind);return emit(k,kind,o);};
 s.onSound=playSound;
 const events=[['siren',{x:u.x+3,y:u.y,vehicle:true,angle:0}],['ramp',{x:u.x+4,y:u.y}],['click',u],['taser',{x:u.x+2,y:u.y}],
  ['breach',{x:u.x+3,y:u.y+1}],['shout',{x:u.x+2,y:u.y+2,indoor:false}]];
 const heard=[],sub=TAP.onSound((type,p)=>heard.push([type,p]));
 for(const [type,p] of events)s.sound(type,p);
 TAP.off(sub);
 assert.deepEqual(shots,[],'a non-shot played as a shot: '+shots.join(', '));
 assert.ok(events.filter(([k])=>emits.includes(k)).length>=5,'the stand-ins sounded ('+emits.join(', ')+')');
 for(const k of ['siren','ramp','click','taser','breach','shout'])assert.equal(TAP.ownerOf(k),'tap');
 const unknown=TAP.stats.unknown;s.sound('bogus-kind',{x:u.x,y:u.y});assert.equal(TAP.stats.unknown,unknown+1);assert.deepEqual(shots,[],'an unknown kind played nothing');
 s.sound('rifle',u);assert.equal(shots.length,1,'a shot is still a shot');
 /* the direction: soundscape's own player, with no tap in front of it, plays each of them as a report */
 shots.length=0;const old=TAP.soundscapePlay();
 assert.equal(heard.length,6,'the tap\'s readers heard the six');
 for(const [type,p] of heard)old(type,p);
 assert.equal(shots.length,6,'before the tap each of the six was a shot ('+shots.join(', ')+')');
 globalThis.audio=null;
});

test('a round fired and ended in one step is reported once, at its segment\'s end; one that ran out is not',()=>{
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(4);s.setAutoplay(true);for(let i=0;i<10;i++)s.step(1/60);
 const g=s.heightAt?s.heightAt(60,60)||0:0;
 const shot={x:60,y:60,z:g+1.5,px:60,py:60,pz:g+1.5,vx:30,vy:0,vz:-800,team:0,owner:-1,kind:'bullet',energy:1500,mass:.004,drag:0,penetration:0,round:null,blastScale:1,life:2,ignored:new Set(),bounces:0};
 const spent={x:70,y:60,z:g+1.5,px:70,py:60,pz:g+1.5,vx:800,vy:0,vz:0,team:0,owner:-1,kind:'bullet',energy:1500,mass:.004,drag:0,penetration:0,round:null,blastScale:1,life:.001,ignored:new Set(),bounces:0};
 const got=[];const fn=TAP.onRoundEnd((p,t,sim,q)=>{if(p===shot||p===spent)got.push({p,t,q,now:sim.time});});
 s.projectiles.push(shot,spent);
 const exp0=TAP.stats.expired;
 s.step(1/60);s.step(1/60);
 assert.equal(got.filter(e=>e.p===shot).length,1,'the round into the ground reported once');
 assert.equal(got.filter(e=>e.p===spent).length,0,'the round that ran out is not a strike');
 assert.ok(TAP.stats.expired>exp0,'it was counted as run out');
 const e=got[0],R=s.segmentRing,i=e.q%R.cap;
 assert.ok(e.q>=0&&e.t===R.t1[i]&&R.bx[i]===shot.x,'at the end time of its own segment');
 assert.ok(e.t<e.now,'which is inside the step, before its end ('+e.t.toFixed(4)+' against '+e.now.toFixed(4)+')');
 TAP.off(fn);
 /* a ring reader through the microphone's silent prelude (the tap off): moved on with the ring, so it is handed what
    flew after, not the prelude's backlog */
 const rr=TAP.ringReader(),seen=[];const f2=TAP.afterStep(sim=>{rr.drain(sim,(R,i)=>seen.push(R.t1[i]));});
 const round=x=>Object.assign({},shot,{x,px:x,ignored:new Set()});
 s.step(1/60);const lost0=TAP.ring.lost;
 TAP.enabled=false;try{for(let i=0;i<20;i++){s.projectiles.push(round(40+i));s.step(1/60);}}finally{TAP.enabled=true;}
 const on=s.time;s.projectiles.push(round(30));s.step(1/60);TAP.off(f2);
 assert.ok(seen.length>0&&seen.every(t=>t>on-1e-9),'the reader was handed '+seen.filter(t=>t<=on-1e-9).length+' segments from the prelude');
 assert.equal(TAP.ring.lost,lost0,'the prelude counted as ring loss');
});

test('what the later editions stand on: a duck of its own, a room from the worker\'s data',async()=>{
 const ac=fakeContext(),pl=new CinderGunAudio.Player(ac,{maxVoices:44});ac.currentTime=1;
 assert.equal(typeof pl.duckFor,'function','the duck is a method, not hidden by the node');
 pl.duckFor(.5,1.2,.3);const tg=(pl.duck.gain.targets||[])[0];assert.ok(tg&&Math.abs(tg[0]-.5)<1e-9&&Math.abs(tg[1]-1.2)<1e-9,'the duck drew everything back by half, gliding there from its time (Every voice: not in one sample)');
 /* a place not yet built: the player's own room stands in while the worker renders it, then it is built from the
    worker's data, off the sound's call */
 const SW=CinderSoundWorker,w0=SW.worker,f0=SW.failed,asked=[];
 SW.worker={postMessage(m){asked.push(m);}};SW.failed=false;
 try{
  const stand=pl.envBus(pl.environment),r0=SW.stats.mainRenders;
  assert.equal(pl.envBus('forest'),stand,'until the worker answers, the player\'s own room stands in');
  const m=asked.find(x=>x.job.kind==='ir'&&x.job.key==='forest');assert.ok(m,'the wood was asked of the worker');
  const p=SW.waiting.get(m.id);SW.waiting.delete(m.id);p.resolve(SW.render(m.job));await new Promise(r=>setTimeout(r,60));
  const send=pl.envBus('forest');
  assert.ok(send!==stand&&pl.envs.has('forest'),'the wood built from the worker\'s data');
  assert.equal(SW.stats.mainRenders,r0,'nothing rendered on the page\'s thread');
 }finally{SW.worker=w0;SW.failed=f0;}
});

(async()=>{let fail=0;for(const [n,f] of tests){try{await f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;})();
