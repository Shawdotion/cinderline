/* Out loud 7.0.15: shapes and directions. The same line said louder comes out higher and brighter, with its consonants
   a smaller share of it; no shout reaches the headset, and two men with no radios shouting across a street are voiced
   where the net had nothing to carry; at one SNR the caption makes out a drill word and loses a free one; through a man's
   eyes a mate in his room is heard in the room; the phrase bank gives a soldier a man's voice whatever his id; and a
   line being said is cut off only by a flash word, the contact reports read out leaving the calls their voices. And
   (7.0.19) the old voice is the default: the world's lines are said wholly by the bank's recorded man, its words timed
   as they are said and sooner when he speaks faster, and it is made in the sound worker, as the page would make it.
   node tests/test-outloud-715.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
globalThis.addEventListener=()=>{};
for(const f of ['sound-worker.js','sound-tap.js','voice-bank.js','radio-voice.js','voice-source.js','voices-out.js'])require(base+f);
const VS=globalThis.CinderVoiceSource,VO=globalThis.CinderVoicesOut,B=globalThis.CinderVoiceBank;
const tests=[];const test=(n,f)=>tests.push([n,f]);

/* median f0 by autocorrelation over 40 ms frames, and the share of the energy above 1 kHz (a two-pole high pass, twice) */
function f0Of(x,sr){
 const win=Math.round(sr*.04),hop=Math.round(sr*.01),out=[];let peak=0;
 for(let i=0;i+win<x.length;i+=hop){let e=0;for(let j=0;j<win;j++)e+=x[i+j]*x[i+j];peak=Math.max(peak,e);}
 for(let i=0;i+win<x.length;i+=hop){let e0=0;for(let j=0;j<win;j++)e0+=x[i+j]*x[i+j];if(e0<peak*.05)continue;
  let best=0,lag=0;for(let L=Math.round(sr/400);L<=Math.round(sr/60);L++){let r=0,e1=0;for(let j=0;j+L<win;j++){r+=x[i+j]*x[i+j+L];e1+=x[i+j+L]*x[i+j+L];}const c=r/Math.sqrt(e0*e1+1e-12);if(c>best){best=c;lag=L;}}
  if(best>.6)out.push(sr/lag);}
 out.sort((a,b)=>a-b);return out[out.length>>1];
}
function highShare(x,sr){
 const w=2*Math.PI*1000/sr,c=Math.cos(w),al=Math.sin(w)/Math.SQRT2,a0=1+al,b=[(1+c)/2/a0,-(1+c)/a0,(1+c)/2/a0],a=[-2*c/a0,(1-al)/a0];
 let y=Float64Array.from(x);for(let p=0;p<2;p++){let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<y.length;i++){const v=b[0]*y[i]+b[1]*x1+b[2]*x2-a[0]*y1-a[1]*y2;x2=x1;x1=y[i];y2=y1;y1=v;y[i]=v;}}
 let e=0,h=0;for(let i=0;i<x.length;i++){e+=x[i]*x[i];h+=y[i]*y[i];}return h/e;
}
test('the same line said louder: f0 and the top of the spectrum rise, and the consonants\' share falls',()=>{
 const line="CONTACT, TWO O'CLOCK, ONE FIFTY, BY THE WALL, MACHINE GUN!",rows=[];
 for(const e of ['normal','raised','loud','shouted']){
  const P=VS.plan(line,{effort:e,id:'u12'}),x=VS.render(line,{effort:e,id:'u12',plan:P,sampleRate:24000});
  rows.push({e,f0:f0Of(x,24000),hf:highShare(x,24000),cv:P.cv,dur:P.seconds});
 }
 for(let i=1;i<rows.length;i++){
  assert(rows[i].f0>rows[i-1].f0,'f0 did not rise from '+rows[i-1].e+' to '+rows[i].e+': '+rows.map(r=>r.f0.toFixed(0)));
  assert(rows[i].hf>rows[i-1].hf,'the top did not rise from '+rows[i-1].e+' to '+rows[i].e+': '+rows.map(r=>(r.hf*100).toFixed(1)));
  assert(rows[i].cv<rows[i-1].cv,'the consonants\' share did not fall from '+rows[i-1].e+' to '+rows[i].e);
  assert(rows[i].dur>rows[i-1].dur,'a louder line is not longer');
 }
 /* shouted against normal: well over half an octave up (0.45 semitone a dB over 20 dB is 9), the top three times */
 assert(rows[3].f0/rows[0].f0>1.45&&rows[3].hf/rows[0].hf>2.5,'the shout is not shaped enough: '+JSON.stringify(rows.map(r=>[r.f0|0,+(r.hf*100).toFixed(1)])));
 console.log('  f0 '+rows.map(r=>r.f0.toFixed(0)).join(' / ')+' Hz; above 1 kHz '+rows.map(r=>(r.hf*100).toFixed(1)).join(' / ')+' %; consonants '+rows.map(r=>r.cv.toFixed(3)).join(' / '));
});

test('no shout reaches the headset, and two men with no radios shouting across a street are voiced',()=>{
 S.settings={mode:'skirmish',mapSize:120,squads:2,armour:'none',transport:'none',fireSupport:'none',environment:'woodland'};
 const s=new S(3);s.setAutoplay(true);s.onSound=()=>{};
 for(let i=0;i<30;i++)s.step(1/30);
 const sq=s.squads.find(q=>s.units.filter(u=>u.alive&&u.squad===q.key&&!u.vehicle).length>=3).key;
 const men=s.units.filter(u=>u.alive&&u.squad===sq&&!u.vehicle),sec=s.sectionState(sq);
 const [a,b]=men;for(const u of men.slice(2))Object.assign(u,{x:a.x+70,y:a.y});      // the rest of the section far off
 /* within a voice's reach: the net carries it face to face, and the headset refuses it */
 Object.assign(b,{x:a.x+8,y:a.y});
 const n0=s.radioLog.length,r1=s.shout(sec,a,'CONTACT LEFT!','flash');
 assert(r1&&r1.type==='SHOUT'&&r1.quality===null,'the near shout did not go on the net face to face');
 assert.equal(VO.takes(r1),true,'a shout reached the headset');
 /* across a street with no radios: the net has no link (comms.js transmit returns null), and the man still shouts */
 Object.assign(b,{x:a.x+26,y:a.y});a.radio=false;b.radio=false;
 const before=VO.stats.world['SHOUT, not carried']||0,r2=s.shout(sec,a,'MOVE!','flash');
 assert.equal(r2,null,'the net carried a shout between two men without radios');
 assert.equal(VO.stats.world['SHOUT, not carried'],before+1,'the shout the net could not carry was not said in the world');
 /* real radio stays in the headset */
 const radio=s.radioLog.slice(n0).concat(s.radioLog).find(r=>r.quality!==null&&r.type!=='SHOUT');
 if(radio)assert.equal(VO.takes(radio),false,'real radio was taken out of the headset');
 assert.equal(VO.takes({type:'CONTACT',quality:.8}),false);assert.equal(VO.takes({type:'ORDER',quality:null}),true);
});

test('at one SNR the caption makes out a drill word and loses a free one; a number needs more than a drill word',()=>{
 const call={drill:false};
 assert.equal(VO.kindOf('STACKED!',call),'drill');assert.equal(VO.kindOf('WALL,',call),'free');assert.equal(VO.kindOf('FIFTY',call),'number');
 assert.equal(VO.madeOut(-4,VO.kindOf('STACKED!',call)),true,'a drill word at −4 dB was lost');
 assert.equal(VO.madeOut(-4,VO.kindOf('WALL,',call)),false,'a free word at −4 dB was made out');
 assert.equal(VO.madeOut(-4,'number'),false);assert.equal(VO.madeOut(-2,'number'),true);
 /* face to face the procedure goes and a range is said as a man says it */
 assert.equal(VO.sayable('HAWK ONE, THIS IS HAWK ONE TWO, CONTACT. ENEMY INFANTRY, RANGE 150 METRES. OVER.',{fromCall:'HAWK ONE TWO',toCall:'HAWK ONE'}),
  'CONTACT. ENEMY INFANTRY, RANGE ONE FIFTY METRES.');
 /* the long maps call ranges past a kilometre, in hundreds (this once recursed without end and lost the line) */
 assert.equal(VO.sayable('CONTACT LEFT! 1500, ENEMY!'),'CONTACT LEFT! FIFTEEN HUNDRED, ENEMY!');
 assert.equal(VO.spoken(1005),'TEN O FIVE');assert.equal(VO.spoken(2000),'TWO THOUSAND');
});

test('through a man\'s eyes in a house, a mate in his room is heard in the room, and the next room through its door',()=>{
 /* a 10 x 6 m house: two rooms with a door between and a door to the street; the ear as soundscape.js gives a man's own */
 const b={id:7,x:50,y:50,w:10,d:6,rooms:[{id:0,x0:45,x1:50,y0:47,y1:53},{id:1,x0:50,x1:55,y0:47,y1:53}],doors:[{rooms:[0,1]},{rooms:[0,-1]}],windows:[]};
 const fake={buildings:[b],objects:[{building:7,x:50,y:50,w:.2,d:6,hp:100,material:'frame'},{building:7,x:45,y:50,w:.2,d:6,hp:100,material:'brick'}],
  gridVersion:1,heightAt:()=>0};
 const loss=(ear,extra)=>VO.speechLoss({sim:fake,x:47,y:50},{listener:{z:1.6,ground:0,...ear,...extra},occluded:false});
 assert.equal(loss({x:48,y:50.5}),0,'a mate beside him in his own room came through a wall');
 assert.equal(loss({x:53,y:50}),loss({x:53,y:50},{inside:b}),'his own ear and the camera\'s in the next room disagree');
 assert(loss({x:53,y:50})>0,'the next room lost nothing');
 /* the high camera over the house hears him from outside, through the door to the street */
 assert(loss({x:48,y:50.5,z:20})>0,'the camera 20 m up heard him as if in the room');
});

test('the phrase bank gives a soldier a man\'s voice, whatever his id (by the id alone, half were Zira)',()=>{
 /* (Own throats 7.340) the bank's atlases are all men's now (Kokoro's British men); the pick by sex is kept, and shown
    here on a man and a woman made up for it */
 const m={voices:[{sex:'male',sourceRate:16000},{sex:'female',sourceRate:16000}]};
 const one=v=>({...v,data:new Float32Array(4000).fill(v.sex==='male'?.5:-.5),sampleRate:16000,ranges:[[0,3000]]});
 B.voices=m.voices.map(one);B.entries=[{key:'GO',words:['GO'],index:0}];B.byFirst=new Map([['GO',B.entries]]);B.ready=true;
 let men=0;for(let i=0;i<60;i++){const d=B.render('GO',{id:'p'+i,sampleRate:16000},()=>new Float32Array(1));if(d[100]>0)men++;}
 assert.equal(men,60,'a soldier spoke in a woman\'s voice');
 const her=B.render('GO',{id:'p1',sex:'female',sampleRate:16000},()=>new Float32Array(1));assert(her[100]<0,'a woman asked for was not given');
});

test('a line being said is not cut off by a louder one, only by a flash word; and contact reports read out leave the calls their voices',()=>{
 /* the six voices of speech (sound-tap.js): before 7.0.18's integration review a louder line took a playing one's voice
    with a 10 ms fade, and grid read-outs took all six */
 const T=globalThis.CinderTap,L=new T.Ledger(44),stopped=[];
 const say=(db,o)=>{const s=L.admit(Object.assign({db,dx:1,dy:0,cat:'speech'},o||{}),5,0,'speech',0);
  if(s){s.src={stop(){stopped.push(db);}};s.g=null;}return s;};
 assert.ok(say(60,{sub:'report'})&&say(61,{sub:'report'})&&say(62,{sub:'report'}),'three contact reports');
 assert.equal(say(80,{sub:'report'}),null,'a fourth contact report was read out over the calls\' voices');
 assert.ok(say(50)&&say(51)&&say(52),'a call, an order and a mate\'s word were refused beside three reports');
 assert.equal(say(75),null,'a louder line cut a line being said');assert.deepEqual(stopped,[]);
 assert.ok(say(70,{flash:true}),'GRENADE was refused');assert.deepEqual(stopped,[50],'the flash word took the quietest line\'s voice');
});

/* 7.0.19: the old voice is the world's again (the player found the LF voice worse), so it must have the world's words,
   time them as it says them, and be made where the new one is, off the page's thread */
const pcm=f=>{const b=fs.readFileSync(f),n=b.readUInt32LE(40),x=new Float32Array(n/2);for(let i=0;i<x.length;i++)x[i]=b.readInt16LE(44+i*2)/32768;return x;};
const ATLAS=base+'assets/radio/',MAN=JSON.parse(fs.readFileSync(ATLAS+'manifest.json','utf8'));
test('the old voice until the live one is up: a shout, a call and a mate\'s word said wholly by the recorded man, each word timed as it is said',()=>{
 /* Spoken 7.283: the live voice is the world's (voice-live.js), and the old one speaks until it is up and wherever it
    fails: as here, in node, where it never starts */
 assert.equal(VO.source,'live');assert.ok(!(globalThis.CinderVoiceLive&&globalThis.CinderVoiceLive.ready),'the live voice was up in node');
 B.voices=MAN.voices.map(v=>({...v,data:pcm(ATLAS+v.file),sampleRate:v.sourceRate}));
 B.entries=Object.keys(MAN.phrases).map(k=>({key:k,words:B.tokens(k),index:MAN.phrases[k]})).sort((a,b)=>b.words.length-a.words.length);
 B.byFirst=new Map();for(const e of B.entries){const k=e.words[0];if(!B.byFirst.has(k))B.byFirst.set(k,[]);B.byFirst.get(k).push(e);}B.ready=true;
 /* before the world's words were in the bank two in five words of a shout were the formant voice's, nearly a fifth above him */
 for(const line of ["CONTACT, TWELVE O'CLOCK, ONE FIFTY, BY THE WALL, MACHINE GUN!",'CONTACT FRONT! CLOSE, ANTI-TANK!','STACKED!','ROOM CLEAR!',
  'BRAVO TEAM, COVERING!','GRENADE! GET DOWN!','ASSAULT! GO, GO, GO!',"THEY'RE SHOOTING AT US! THERE!"]){
  let formant=0;const times=[],x=B.render(line,{id:'u12',sampleRate:16000,times},w=>{formant++;return new Float32Array(160);});
  assert.equal(formant,0,'"'+line+'" fell to the formant voice');
  const W=VO.wordsFrom({text:line},times);
  assert(W&&W.length===line.split(/\s+/).length,'"'+line+'": its words were not timed');
  for(let i=1;i<W.length;i++)assert(W[i].t0>=W[i-1].t1-1e-9,'"'+line+'": a word began before the one before it ended');
  /* the line ends with its last word and the pause of its full stop or bang (0.18 s, and the bank's two 25 ms gaps) */
  assert(W[W.length-1].t1<=x.length/16000+1e-6&&W[W.length-1].t1>x.length/16000-.25,'"'+line+'": its last word does not end with the line');
  /* played a fifth faster at a shout, its words come a fifth sooner */
  const R=VO.atRate(W,1.2);assert(Math.abs(R[R.length-1].t1-W[W.length-1].t1/1.2)<1e-9);
 }
});
test('the old voice is made in the sound worker, the same samples and words as the page would make',async()=>{
 const SW=globalThis.CinderSoundWorker;
 assert(SW.cores.indexOf('voice-bank.js')>=0&&SW.cores.indexOf('voice-bank.js')<SW.cores.indexOf('voice-source.js'),'the worker does not load the bank before the voice');
 /* the worker's scripts in a context of their own (importScripts, postMessage, no document), the atlases read from disk */
 const vm=require('node:vm'),posted=[];
 const ctx={console,setTimeout,Date,Promise,URL,importScripts(){},postMessage(m){posted.push(m);},
  fetch:async u=>{const f=ATLAS+String(u).split('/').pop(),b=fs.readFileSync(f);return{ok:true,status:200,json:async()=>JSON.parse(b),arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};}};
 ctx.self=ctx.globalThis=ctx;vm.createContext(ctx);
 for(const f of ['gunaudio.js','sound-worker.js','radio-voice.js','voice-bank.js','voice-source.js'])vm.runInContext(fs.readFileSync(base+f,'utf8'),ctx,{filename:f});
 const line="CONTACT, TWO O'CLOCK, SEVENTY FIVE, SNIPER!",opt={id:'u31',seed:1,sampleRate:16000};
 ctx.onmessage({data:{id:7,job:{kind:'speech',source:'old',text:line,bank:'http://localhost/assets/radio/',opt}}});
 for(let i=0;i<200&&!posted.length;i++)await new Promise(r=>setTimeout(r,10));
 const m=posted[0];assert(m&&!m.error,'the worker said nothing: '+(m&&m.error));
 assert.equal(ctx.CinderVoiceBank.voices.length,MAN.voices.filter(v=>v.sex==='male').length,'the worker did not read the men\'s atlases');
 const page=globalThis.CinderRadioVoice.renderSpeech(line,opt);
 assert.equal(m.out[0].length,page.length);for(let i=0;i<page.length;i+=97)assert(Math.abs(m.out[0][i]-page[i])<1e-6,'the worker\'s samples differ from the page\'s');
 assert.equal(VO.wordsFrom({text:line},m.out[1]).length,line.split(/\s+/).length,'the worker\'s words were not timed');
});

let n=0;
(async()=>{for(const [name,f] of tests){await f();console.log('ok - '+name);n++;}console.log('all '+n+' pass');})().catch(e=>{console.error(e);process.exit(1);});
