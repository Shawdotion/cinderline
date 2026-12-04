/* Report 7.0.16: shapes and directions. Each anchor's own load gives back its preset to the sample; more powder is a
   longer shock and a lower blast; a rifle is quieter and darker behind its muzzle, a brake's lobe behind the side beats
   its front, a recoilless rifle is as loud behind as in front; every gun and every round has a report of its own, and
   the belt links, the pistol's report and the carbine that were played for the wrong guns are gone; in the page a shot
   reaches the Player as its own gun's, carried by its level and aimed by its muzzle, and the readers leave the battle
   as it was.
   node tests/test-report-716.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,G=CinderGunAudio,OLD={};for(const id in S.weaponProfiles)OLD[id]=S.weaponProfiles[id].sound;

/* just enough of the page for soundscape.js, the tap and this edition (as test-tap-713.cjs has it) */
const param=v=>({value:v,setTargetAtTime(){},setValueAtTime(x){this.value=x;},cancelScheduledValues(){},linearRampToValueAtTime(x){this.value=x;}});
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
for(const f of ['soundscape.js','sound-worker.js','sound-tap.js','rounds.js','gun-report.js'])require(base+f);
const TAP=globalThis.CinderTap,R=globalThis.CinderReport;

const tests=[];const test=(n,f)=>tests.push([n,f]);
const render=(key,v)=>G.renderShot(key,{sampleRate:48000,seed:1+v*97,variation:v});

test('each anchor\'s own load gives back its preset to the sample; the new anchors are their guns\' own',()=>{
 for(const [k,gun,nat] of [['m4a1_556','m4a1'],['m110_762','m110'],['m240b_762','m240b'],['m2hb_127','m2hb'],['shotgun_12','r870'],
  ['falconet_30','falconet30','ap'],['culverin_120','culverin120','ap']]){
  const r=R.gunReport(R.loadOf(gun,nat),k);G.PRESETS.__anchor=r.preset;let mx=0;
  for(let v=0;v<5;v++){const a=render(k,v),b=render('__anchor',v);assert.equal(a.length,b.length,k+': a take of another length');for(let i=0;i<a.length;i++)mx=Math.max(mx,Math.abs(a[i]-b[i]));}
  assert.ok(mx<1e-6,k+': max |diff| '+mx);
  assert.equal(R.keyFor(gun,nat,false),k,gun+' is not played by its anchor');
 }
 delete G.PRESETS.__anchor;
 for(const [gun,P] of [['rpg7',R.presets.ROCKET],['launcher',R.presets.RECOILLESS],['gl40',R.presets.HIGHLOW]]){
  const k=R.keyFor(gun,null,false),q=G.PRESETS[k];
  for(const f of ['dur','shock','hi','body','sub','modes','tail','sat','bright','lpFloor','motor'])assert.deepEqual(q[f],P[f],gun+': '+f);
 }
});

test('more powder is a longer shock and a lower blast; a rifle is quieter and darker behind; a brake\'s lobe beats its front',()=>{
 const L=R.loadOf('m110'),a=R.gunReport(L).preset,b=R.gunReport(Object.assign({},L,{charge:L.charge*2})).preset;
 assert.ok(b.shock.T>a.shock.T*1.2&&b.body.f<a.body.f&&b.sub.tau>a.sub.tau,'twice the powder: shock '+b.shock.T+' against '+a.shock.T+', body '+b.body.f+' against '+a.body.f);
 const lv=R.gunReport(Object.assign({},L,{charge:L.charge*2})).L-R.gunReport(L).L;assert.ok(Math.abs(lv-3.01)<.05,'twice the powder is 3 dB: '+lv);
 const deg=d=>d*Math.PI/180,P=R.pattern;
 assert.ok(Math.abs(P(0,'rifle').dL)<1e-12);assert.ok(Math.abs(P(deg(180),'rifle').dL+10)<1e-9&&Math.abs(P(deg(180),'rifle').cut-.5)<1e-9&&Math.abs(P(deg(180),'rifle').shelf+6)<1e-9,'a rifle behind: 10 dB down, its top a further 6 dB, the air an octave darker');
 assert.ok(P(deg(180),'can').dL>-4.01&&P(deg(180),'can').dL>P(deg(180),'rifle').dL+5,'a can is rounder than a rifle');
 const front=P(0,'brake').dL;for(const th of [125,135,145])assert.ok(P(deg(th),'brake').dL>front,'a brake at '+th+'° does not beat its front');
 assert.ok(P(deg(135),'brake').dL>P(deg(135),'rifle').dL+10,'the lobe is a lobe');
 assert.ok(Math.abs(P(deg(180),'rear').dL-P(0,'rear').dL)<1e-9&&P(deg(90),'rear').dL<-5,'a recoilless rifle: as loud behind as in front, least at the side');
 /* a big gun carries further: the curve's half-loudness distance by the level */
 assert.equal(R.reference(157),18);assert.ok(R.reference(188)>600&&R.reference(154)<13,'the 120 mm carries, the pistol does not');
});

test('every gun and every round has a report of its own, and what each was given for another gun is gone',()=>{
 const W=S.weaponProfiles,keys=new Map(),old=new Set(Object.values(OLD));
 for(const id in W){const N=W[id].natures?Object.keys(W[id].natures):[null];
  for(const n of N){const k=R.keyFor(id,n,false);assert.ok(k&&G.PRESETS[k],id+(n?'.'+n:'')+' has no report');
   assert.ok(!keys.has(k),id+(n?'.'+n:'')+' shares '+k+' with '+keys.get(k));keys.set(k,id+(n?'.'+n:''));}}
 assert.equal(old.size,34);assert.ok(keys.size>=60,'own report keys: '+keys.size);
 assert.equal(R.keyFor('m870',null,false),'shotgun_12','the breach\'s shotgun is the 870');
 for(const id of ['ak103','g3','akm','bar']){assert.equal(G.PRESETS[OLD[id]].links.count,4,id+' had the M240\'s links');assert.equal(G.PRESETS[R.keyFor(id)].links,null,id+' still ticks links');}
 const m=G.PRESETS[R.keyFor('shotgun')];assert.equal(OLD.shotgun,'m9_9mm');assert.equal(R.REG.get(R.keyFor('shotgun')).anchor,'shotgun_12','the M1014 is not a 12-gauge');
 assert.ok(m.mech.t<.05&&m.body.f<G.PRESETS.m9_9mm.body.f*.6,'the M1014: its gas action at the shot, a 12-gauge\'s blast');
 for(const id of ['hunting308','kar98','sniper338','amr127'])assert.ok(G.PRESETS[R.keyFor(id)].mech.t>.3,id+' clacks at the shot like a gas gun');
 assert.equal(R.REG.get(R.keyFor('amr127')).anchor,'m2hb_127');assert.equal(R.REG.get(R.keyFor('amr127')).dir,'brake');
 const c120=G.PRESETS.culverin_120;for(const k of ['g_saker75.ap','g_snapper75.he'])assert.ok(G.PRESETS[k].body.f>c120.body.f*1.3&&G.PRESETS[k].dur<c120.dur&&R.REG.get(k).L<188-5,k+' is not smaller than the 120 mm');
 assert.ok(R.REG.get('g_culverin120.he').L>188&&G.PRESETS['g_culverin120.he'].dur>c120.dur,'the 120 mm\'s high explosive, more powder for a heavier shell, is not its dart');
 assert.equal(R.REG.get(R.keyFor('launcher')).dir,'rear');assert.equal(R.REG.get(R.keyFor('carbineSuppressed')).dir,'can');
 const can=G.PRESETS[R.keyFor('m4a1',null,true)];assert.ok(can.shock.amp<G.PRESETS.m4a1_556.shock.amp*.06&&can.mech.amp>G.PRESETS.m4a1_556.mech.amp,'the can: the shock down, the action as loud');
});

test('in the page a shot reaches the Player as its own gun\'s, carried by its level and aimed by its muzzle; the readers leave the battle as it was',()=>{
 S.settings={mode:'battle',mapSize:180,environment:'winter'};
 const s=new S(3);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);
 globalThis.sim=s;
 const u=s.units.find(x=>x.alive&&!x.vehicle&&x.weapon==='RIFLE'&&x.posture!=='prone');u.weaponId='g3';u.suppressor=false;
 let L={x:u.x+50,y:u.y};globalThis.scale=()=>60;globalThis.unproject=()=>({x:L.x,y:L.y});
 const ac=fakeContext();globalThis.audio={ac,player:new CinderGunAudio.Player(ac,{maxVoices:44,variations:5})};TAP.attach(audio.player);
 const got=[],P=audio.player,emit=P.emit.bind(P);P.emit=(k,kind,o)=>{if(kind==='shot'||kind==='reload')got.push({k,kind,o});return emit(k,kind,o);};
 s.onSound=playSound;
 s.faceNow(u,0);
 const fire=(at)=>{L=at;got.length=0;s.sound('rifle',u);const e=got.find(x=>x.kind==='shot');assert.ok(e,'no shot reached the Player');return e;};
 const front=fire({x:u.x+50,y:u.y}),back=fire({x:u.x-50,y:u.y});
 assert.equal(front.k,'g_g3','the G3 played '+front.k);
 assert.ok(Math.abs(front.o.reference-R.reference(R.REG.get('g_g3').L))<1e-9&&front.o.reference>18,'its carry is its level\'s');
 assert.ok(front.o.report.dL>-.5&&back.o.report.dL<-9&&back.o.report.cut<.55,'front '+front.o.report.dL.toFixed(2)+' dB, behind '+back.o.report.dL.toFixed(2)+' dB');
 assert.ok(Math.abs(front.o.db-back.o.db)<.5,'the level at the ear is the gun\'s own either side');
 const g0=s.heightAt?s.heightAt(u.x,u.y)||0:0;u.posture='prone';fire({x:u.x+50,y:u.y});assert.ok(Math.abs(R.now.zs-(g0+.3))<1e-9,'a man prone is heard from his muzzle near the ground');
 /* the breach's shotgun and the stronghold's stray pistol shot (sent with no man in it): their own guns */
 got.length=0;s.sound('rifle',{x:u.x+1,y:u.y,weaponId:'m870',angle:0,team:0});assert.equal(got[0].k,'shotgun_12','the breach played '+got[0].k);
 const pis=s.units.find(x=>x!==u&&x.alive&&!x.vehicle);pis.weaponId='g17';
 got.length=0;s.sound('rifle',{x:pis.x,y:pis.y,weaponId:'g17',angle:0,team:pis.team});assert.equal(got[0].k,'p_g17','the stronghold\'s pistol played '+got[0].k);
 /* a cold can's first round, and the next */
 const v=s.units.find(x=>x!==u&&x!==pis&&x.alive&&!x.vehicle&&x.weapon==='RIFLE');v.weaponId='g3';v.suppressor=true;
 const shoot=()=>{L={x:v.x+50,y:v.y};got.length=0;s.sound('rifle',v);return got.find(x=>x.kind==='shot');},first=shoot(),second=shoot();
 assert.equal(first.k,'g_g3~can');assert.ok(Math.abs(first.o.db-second.o.db-4)<1e-9,'the first round from a cold can pops 4 dB');
 /* the can is heard once: its 24 dB is in its level, its carry and its take, and the soundscape's hush (the voice at
    0.8) is not on it a second time */
 v.suppressor=false;const open=shoot();v.suppressor=true;
 assert.ok(Math.abs(second.o.volume/open.o.volume-1)<.01,'the can is hushed twice: its voice at '+(second.o.volume/open.o.volume).toFixed(3)+' of the open rifle\'s');
 /* a reload is played one key a kind (they are the same takes to the bit), and a battle primes no borrowed report.
    (The blast 7.240) a gun the battle says how it works plays its own reload (its action, its feed, its reload time and
    its receiver make it): the G3 its own, the M60 its own belt; the rest one key a kind as before */
 const reload=id=>{u.weaponId=id;L={x:u.x+5,y:u.y};got.length=0;s.sound('reload',u);return(got.find(x=>x.kind==='reload')||{}).k;};
 assert.equal(reload('g3'),R.keyFor('g3',null,false));assert.equal(reload('m60'),R.keyFor('m60',null,false));u.weaponId='g3';
 const F=R.fieldedKeys(s),RL=R.reloadKeys(F);
 assert.ok(F.has('m4a1_556')&&!F.has('launcher_placeholder')&&[...RL].every(k=>k==='m4a1_556'||k==='m240b_762'||G.PRESETS[k].revolver||G.PRESETS[k].reload),'fielded '+[...F]+', reloads '+[...RL]);
 globalThis.audio=null;
 /* the readers on every sound of a battle (this edition's writes only the page's own copy of each), and the battle is
    the battle fought without them: gun-report.js puts no method on the battle, so test-engine-60-parity.cjs does not
    load it */
 const fight=on=>{const b=new S(5);b.setAutoplay(true);if(on)b.onSound=TAP.earFor(()=>{});else b.onSound=()=>{};let h=0;
  for(let i=0;i<900;i++){b.step(1/30);if(i%150===149)for(const m of b.units){h=(h*31+Math.round(m.x*1e6)+Math.round(m.hp*1e3))%2147483647;}}return[h,b.stats.shots];};
 const shots0=R.stats.shots,a=fight(false),b=fight(true);
 assert.deepEqual(b,a,'the battle with the readers on is not the battle');assert.ok(a[1]>50,'too few shots to prove anything');
});

(async()=>{let fail=0;for(const [n,f] of tests){try{await f();console.log('ok -',n);}catch(e){fail++;console.log('FAIL -',n,'\n ',e.message);}}
console.log(fail?fail+' failed':'all '+tests.length+' pass');process.exitCode=fail?1:0;})();
