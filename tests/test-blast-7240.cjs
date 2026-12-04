/* The blast 7.240: shapes and directions. The ear's knee takes more off a louder bang and nothing under 127 dB; a close
   shot's place is lifted and a far one's is not; the ear's threshold stays raised after a loud shot, more after two, and
   comes back; the ground answers a shot two metres off a few milliseconds later and not one far along the ground; a wall
   ten metres off answers, and not through a house; a man's ears in a house are in it; each rifle's reload is its own,
   loudest at the end, an AK's not an M4's.
   node tests/test-blast-7240.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,G=CinderGunAudio;
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,
 shotKey:(type,p)=>G.PRESETS[p.soundKey]?p.soundKey:'m4a1_556'});
for(const f of ['soundscape.js','sound-worker.js','sound-tap.js','rounds.js','gun-report.js'])require(base+f);
const SS=CinderSoundscape,GR=CinderReport;
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};

/* a context that remembers what each gain was asked to move to */
const param=v=>({value:v,targets:[],setTargetAtTime(x){this.targets.push(x);},setValueAtTime(x){this.value=x;},cancelScheduledValues(){},linearRampToValueAtTime(x){this.targets.push(x);},setValueCurveAtTime(){}});
const node=o=>Object.assign({connect(){},disconnect(){}},o);
const gains=[];
const ctx={currentTime:0,sampleRate:48000,destination:{},
 createGain:()=>{const g=node({gain:param(1)});gains.push(g);return g;},createBiquadFilter:()=>node({type:'',frequency:param(1),Q:param(1),gain:param(0)}),
 createStereoPanner:()=>node({pan:param(0)}),createDelay:()=>node({delayTime:param(0)}),
 createDynamicsCompressor:()=>node({threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)}),
 createOscillator:()=>node({type:'',frequency:param(0),start(){},stop(){}}),createConvolver:()=>node({buffer:null,normalize:true}),
 createBuffer:(c,n,sr)=>({numberOfChannels:c,length:n,sampleRate:sr,duration:n/sr,copyToChannel(){},getChannelData:()=>new Float32Array(n)}),
 createBufferSource:()=>node({buffer:null,loop:false,playbackRate:param(1),start(){},stop(){},onended:null})};

ok('the ear takes more off a louder bang, nothing under the knee',()=>{
 assert.equal(G.earCut(126),0);
 const a=G.earCut(140),b=G.earCut(145),c=G.earCut(155);
 assert.ok(a<0&&b<a&&c<b,`${a} ${b} ${c}`);
 assert.ok(b<-12&&b>-14.5,'145 dB loses about 13 dB: '+b);
});

ok('a close shot\'s place is lifted as the ear lets go; a far one\'s is not',()=>{
 const pl=new G.Player(ctx,{});const buf=ctx.createBuffer(1,4800,48000);
 const lifted=db=>{gains.length=0;pl.play(buf,{distance:2,db,env:'open'},'shot');
  return gains.some(g=>g.gain.targets.some(t=>g.gain.value>0&&t>g.gain.value*3));};
 assert.ok(lifted(150),'a 150 dB arrival lifts its send');
 assert.ok(!lifted(110),'a 110 dB arrival does not');
});

ok('the threshold stays raised after a loud shot, more after two, and comes back',()=>{
 const pl=new G.Player(ctx,{});
 pl.expose(150,0);const one=pl.tts;
 pl.expose(150,0);const two=pl.tts;
 assert.ok(one>0&&two>one,`${one} ${two}`);
 pl.expose(141,120);                                   // two minutes later, a shot barely over: most of it gone
 assert.ok(pl.tts<two*.4,'recovered: '+pl.tts);
 const quiet=new G.Player(ctx,{});quiet.expose(135,0);assert.equal(quiet.tts,0);
});

/* a small battle to stand the soundscape on */
S.settings={mode:'sandbox',aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',environment:'barren',mapSize:200,squads:0,armour:'none',transport:'none',fireSupport:'none',fires:'off',drones:0,trees:'none'};
globalThis.sim=new S(7);sim.zones=[];sim.roads=[];
const L0={x:50,y:102,z:(sim.heightAt?sim.heightAt(50,102):0)+1.62,head:true,right:{x:0,y:1}};
const shotAt={x:50,y:100,z:(sim.heightAt?sim.heightAt(50,100):0)+1.45,angle:0};

ok('the ground answers a shot two metres off a few ms later, not one far along the ground',()=>{
 const T=SS.groundTaps(shotAt,{listener:L0,distance:2});
 assert.ok(T&&T.length===1,'one tap');
 assert.ok(T[0][0]>.004&&T[0][0]<.0055,'delay '+T[0][0]);
 assert.ok(T[0][1]>.15&&T[0][1]<.6,'gain '+T[0][1]);
 const far={x:150,y:100,z:shotAt.z,angle:0},Lf=Object.assign({},L0,{x:50,y:100});
 assert.equal(SS.groundTaps(far,{listener:Lf,distance:100}),null);
});

ok('a wall ten metres off answers, and not through a house',()=>{
 globalThis.CinderGL={pov:{on:false}};
 const w=sim.object(50,90,40,.3,3.4,'concrete',9000);
 const T=SS.echoTaps(shotAt,{listener:L0,distance:2,inside:null});
 assert.ok(T&&T.length,'the wall answers');
 const t=T[0];assert.ok(t[0]>.05&&t[0]<.065,'57 ms or so: '+t[0]);
 assert.ok(t[1]>.03&&t[1]<.12,'about 20 dB under: '+t[1]);
 sim.buildings.push({id:sim.buildings.length,x:50,y:95,w:20,d:4,ceiling:3});
 const T2=SS.echoTaps(shotAt,{listener:L0,distance:2,inside:null});
 assert.ok(!T2||!T2.some(q=>Math.abs(q[0]-t[0])<.002),'hidden behind the house');
 sim.objects.splice(sim.objects.indexOf(w),1);
});

/* buildings are only added in this file: the tap's grid of them is kept by the list's length, so one taken away and
   another put in its place would be looked for where the first stood */
ok('a man\'s ears in a house are in it',()=>{
 const b={id:sim.buildings.length,x:120,y:120,w:10,d:8,ceiling:3,rooms:[{id:0,x0:115,y0:116,x1:125,y1:124}]};
 sim.buildings.push(b);
 globalThis.CinderGL={pov:{on:true,eye:{x:121,y:121,z:(sim.heightAt?sim.heightAt(121,121):0)+1.62},yaw:0}};
 const L=SS.listener();
 assert.equal(L.inside,b,'inside the house');
 globalThis.CinderGL.pov.eye={x:150,y:150,z:1.62};
 assert.ok(!SS.listener().inside,'out of it outside');
 globalThis.CinderGL={pov:{on:false}};
});

ok('each rifle\'s reload is its own, loudest late',()=>{
 const kA=GR.keyFor('ak74',null,false),kM=GR.keyFor('m4a1',null,false);
 assert.equal(GR.reloadKey(kA),kA);assert.equal(GR.reloadKey(kM),kM);
 assert.equal(G.PRESETS[kA].reload.kind,'ak');assert.equal(G.PRESETS[kM].reload.kind,'ar');
 const a=G.renderReload(kA,{seed:13}),m=G.renderReload(kM,{seed:13});
 const loudestAt=x=>{let k=0,top=0;for(let i=0;i<x.length;i+=480){let e=0;for(let j=i;j<Math.min(x.length,i+480);j++)e+=x[j]*x[j];if(e>top){top=e;k=i;}}return k/x.length;};
 assert.ok(loudestAt(a)>.6,'the AK\'s carrier home is its loudest: '+loudestAt(a).toFixed(2));
 assert.ok(loudestAt(m)>.6,'the M4\'s bolt catch: '+loudestAt(m).toFixed(2));
 assert.notEqual(a.length,m.length,'their own reload times');
});

console.log(pass+' of 7 passed');
