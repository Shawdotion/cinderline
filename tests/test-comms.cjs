/* The net: traffic that corresponds to real messages, and the synthesiser that speaks it. */
const assert=require('node:assert/strict');
const V=require('../game/radio-voice.js');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','people','zombies','armor','vehicles','medical','environment','combat-options','fieldcraft','ai-net','ai-picture','ai-section','ai-company','ai-soldier','ai-orders','ai-vehicles','reinforcements','trucks','experience','comms'])require('../game/'+f+'.js');
const S=CinderSim.Simulation,{dist}=CinderSim;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
function make(seed){S.settings={squads:4,mapSize:180,mode:'skirmish'};const s=new S(seed||741);s.setAutoplay(true);return s;}
function run(s,seconds){for(let i=0;i<Math.ceil(seconds*30);i++)s.step(1/30);return s;}

/* ---- traffic ---------------------------------------------------------------------------- */

test('Callsigns identify the side, the section and the man',()=>{
 const s=make();
 const node=Object.values(s.commandNet.squads)[0];
 const leader=s.units[node.leader],member=s.units.find(u=>u.squad===node.key&&u!==leader);
 assert.match(s.callsign(leader),/^(HAWK|SHRIKE) [A-Z]+$/);
 assert.match(s.callsign(member),/^(HAWK|SHRIKE) [A-Z]+ [A-Z]+$/);
 assert.notEqual(s.callsign(leader),s.callsign(member));
 const red=s.units.find(u=>u.team===1);
 assert(s.callsign(red).startsWith('SHRIKE'));
});

test('A grid keeps its leading zero, and numbers are read digit by digit',()=>{
 const s=make();
 assert.equal(s.digits('0604'),'ZERO SIX ZERO FOUR');
 assert.equal(s.digits(85),'EIGHT FIVE');
 assert.equal(s.digits(9),'NINER');
 assert.match(s.gridOf({x:6,y:s.map.h-40}),/^\d{4}$/);
});

test('Every transmission corresponds to a message the command model sent',()=>{
 /* Every kind that went out over the whole run: the log keeps only the last 240, and on a busy net routine
    traffic — the sitreps — gets on early and then gives way to contact reports, as it would. */
 const s=make(),kinds=new Set(),put=s.transmit.bind(s);
 s.transmit=function(m){const r=put(m);if(r)kinds.add(r.type);return r;};
 run(s,150);
 for(const want of ['CONTACT','SITREP','ORDER','CASUALTY'])
  assert(kinds.has(want),'expected '+want+' traffic, saw '+[...kinds].join(','));
 for(const r of s.radioLog){
  /* A shout inside a section is not radio procedure — GRENADE! is the whole of it — but it is still
     in capitals and still something that happened. */
  assert((r.type==='SHOUT'?r.text.length>3:r.text.length>8)&&r.text===r.text.toUpperCase().replace(/[a-z]/g,''),'voice procedure is spoken in clear: '+r.text);
  assert(r.quality===null||(r.quality>0&&r.quality<=1));
  assert(['routine','priority','flash'].includes(r.priority));
 }
});

test('A net carries one station at a time, and precedence decides who waits',()=>{
 const s=make();
 const a=s.units[0],b=s.units[1];
 a.x=b.x=20;a.y=b.y=20;                                    // in earshot: a voice link
 const first=s.transmit({from:a,to:b,type:'TEST',priority:'routine',text:'ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT'});
 assert(first);
 const second=s.transmit({from:a,to:b,type:'TEST',priority:'routine',text:'NINER'});
 assert(second,'a routine call waits for a gap rather than vanishing');
 assert(second.time>first.time,'and it goes out after the first has finished');
 const flash=s.transmit({from:a,to:b,type:'TEST',priority:'flash',text:'MAN DOWN'});
 assert.equal(flash.time,s.time,'a flash message breaks in immediately');
});

test('Traffic waiting for a gap has not been heard yet',()=>{
 const s=make();
 const a=s.units[0],b=s.units[1];a.x=b.x=20;a.y=b.y=20;
 s.transmit({from:a,to:b,type:'TEST',priority:'routine',text:'ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINER'});
 const queued=s.transmit({from:a,to:b,type:'TEST',priority:'routine',text:'TEN'});
 assert(queued.time>s.time);
 assert(!s.radioTraffic('all').includes(queued),'it is on the log but not yet on the air');
 s.time=queued.time+.1;
 assert(s.radioTraffic('all').includes(queued));
});

test('No link, no traffic — it does not happen more quietly',()=>{
 const s=make();
 const a=s.units[0],b=s.units.find(u=>u.team===0&&u!==s.units[0]);
 a.x=5;a.y=5;b.x=170;b.y=120;a.radio=false;b.radio=false;
 assert.equal(s.linkQuality(a,b),null);
 assert.equal(s.transmit({from:a,to:b,type:'TEST',text:'ANYONE'}),null);
});

test('A relayed call is worse than a direct one, and rain is worse than clear',()=>{
 const s=make();
 const a=s.units[0],b=s.units.find(u=>u.team===0&&u.squad!==s.units[0].squad);
 a.radio=b.radio=true;a.radioBattery=b.radioBattery=1;
 a.x=10;a.y=40;b.x=70;b.y=40;
 const direct=s.linkQuality(a,b);
 assert(direct&&direct.kind==='radio');
 s.weather='RAIN';
 assert(s.linkQuality(a,b).quality<direct.quality,'weather erodes the link');
 s.weather='CLEAR';
 a.radioBattery=.2;
 assert(s.linkQuality(a,b).quality<direct.quality,'so does a flat battery');
});

test('Scopes select all traffic, one side, one section or one man',()=>{
 const s=run(make(),120);
 const all=s.radioTraffic('all'),blue=s.radioTraffic(0),red=s.radioTraffic(1);
 assert.equal(blue.length+red.length,all.length);
 assert(blue.every(r=>r.team===0)&&red.every(r=>r.team===1));
 const squad=s.squads[0].key;
 const section=s.radioTraffic('squad:'+squad);
 assert(section.length&&section.every(r=>r.net==='SQUAD:'+squad||s.units[r.from].squad===squad));
 const speaker=all[0].from;
 assert(s.radioTraffic('unit:'+speaker).every(r=>r.from===speaker||r.to===speaker));
});

/* ---- the voice -------------------------------------------------------------------------- */

test('Procedure words come from the dictionary; unknown words still come out sayable',()=>{
 assert.deepEqual(V.wordPhones('bravo'),['B','R','AA','V','OW']);
 assert.deepEqual(V.wordPhones('niner'),['N','AY','N','ER']);
 assert.deepEqual(V.wordPhones('7'),['S','EH','V','AX','N']);
 const unknown=V.wordPhones('Kowalski');
 assert(unknown.length>3&&unknown.every(p=>V.PH[p]),'every produced phone must be renderable');
 assert.deepEqual(V.spell('Bennett'),['B','EH','N','EH','T'],'doubled letters are one sound');
});

test('A phrase becomes phones, stress and pauses',()=>{
 const stream=V.phonemes('HAWK TWO, contact. Over.');
 assert(stream.some(p=>p.phone==='_'),'pauses are marked');
 assert(stream.some(p=>p.stress>0),'something is stressed');
 assert(stream.every(p=>V.PH[p.phone]));
});

test('Speech is audio, and a sibilant lives above an open vowel',()=>{
 const s=V.renderSpeech('sss',{id:'a',sampleRate:16000});
 const a=V.renderSpeech('ah',{id:'a',sampleRate:16000});
 assert(s.length>800&&a.length>800);
 const energy=b=>{let e=0;for(const v of b)e+=v*v;return Math.sqrt(e/b.length);};
 assert(energy(s)>.01&&energy(a)>.01,'both produce signal');
 // Zero crossings are a cheap proxy for spectral centre.
 const zc=b=>{let c=0;for(let i=1;i<b.length;i++)if((b[i]<0)!==(b[i-1]<0))c++;return c/b.length;};
 assert(zc(s)>zc(a)*1.5,'/s/ is far higher than /a/: '+zc(s).toFixed(3)+' vs '+zc(a).toFixed(3));
});

test('Two people do not sound the same, and one person always does',()=>{
 const a=V.voiceFor('alpha'),b=V.voiceFor('bravo');
 assert.deepEqual(a,V.voiceFor('alpha'));
 assert(a.f0!==b.f0||a.scale!==b.scale);
 assert(a.f0>80&&a.f0<160&&a.scale>.9&&a.scale<1.1);
});

test('The radio channel band-limits, adds a tail, and a worse link is a worse signal',()=>{
 const speech=V.renderSpeech('HAWK TWO ONE, CONTACT, OVER.',{id:'a',sampleRate:16000});
 const good=V.radioChannel(speech.slice(),{sampleRate:16000,quality:.95});
 const bad=V.radioChannel(speech.slice(),{sampleRate:16000,quality:.15});
 assert(good.length>speech.length,'the pressel click and squelch tail are added');
 /* A weak link is not a quieter one, and since the channel's output is levelled the way a
    receiver's AGC levels it, it is not a quieter one at the output either. What separates the
    two is the ratio between the man talking and the noise underneath him, so that is what is
    measured: the hiss while the carrier is up, against the speech in the same transmission. */
 const sr=16000,pre=Math.round(sr*.09),post=Math.round(sr*.16);
 const rms=(b,from,to)=>{let e=0;const a=Math.max(0,from|0),z=Math.min(b.length,to|0);
  for(let i=a;i<z;i++)e+=b[i]*b[i];return Math.sqrt(e/Math.max(1,z-a));};
 // The 40 ms of open carrier before the speaker starts: hiss, and nothing else.
 const snr=b=>rms(b,pre,b.length-post)/Math.max(1e-6,rms(b,Math.round(sr*.04),pre));
 assert(snr(bad)<snr(good)/1.5,'a weak link hisses: SNR '+snr(bad).toFixed(2)+' vs '+snr(good).toFixed(2));
 /* Dropouts can increase envelope modulation now that vowels actually voice. Measure
    signal fidelity instead of requiring an unphysical fixed envelope ratio. */
 const correlation=(a,b)=>{let xy=0,xx=0,yy=0;for(let i=pre;i<a.length-post;i++){xy+=a[i]*b[i];xx+=a[i]*a[i];yy+=b[i]*b[i];}return xy/Math.sqrt(xx*yy);};
 const weakAgain=V.radioChannel(speech.slice(),{sampleRate:16000,quality:.15,seed:19});
 assert(correlation(good,bad)<.95,'a weak channel loses speech information');
 assert(correlation(bad,weakAgain)<.99,'fades and noise vary with the reception seed');
 // Nothing leaves the channel above full scale or non-finite.
 for(const b of [good,bad])for(const v of b)assert(Number.isFinite(v)&&Math.abs(v)<=1.001);
});

test('Every transmission arrives at a level a listener can actually hear',()=>{
 /* The channel used to normalise to a peak of 0.9, which sets the level from the single
    loudest plosive in the phrase and left the speaking level around a twelfth of full scale —
    inaudible under any amount of firing. It levels by loudness now, the way a receiver's AGC
    does, so a short call and a long one and a good link and a bad one all arrive at roughly
    the same level, and none of them clips. */
 const sr=16000;
 const phrases=['CONTACT, WAIT OUT.',
  'ZERO, THIS IS HAWK TWO ONE, CONTACT, GRID ZERO FOUR ONE ONE, TEN ENEMY INFANTRY, OVER.',
  'ROGER, OUT.'];
 const levels=[];
 for(const text of phrases)for(const quality of [.95,.6,.25]){
  const b=V.renderTransmission(text,{id:'a',sampleRate:sr,quality});
  /* Measured over the blocks in which somebody is actually talking. A percentile of every
     block measures how much of the phrase is gaps, which is a property of the phrase, not of
     the level it was sent at: "ROGER, OUT." is mostly silence however loudly it is said. */
  const block=Math.round(sr*.02),blocks=[];
  for(let i=0;i+block<=b.length;i+=block){
   let e=0;for(let j=0;j<block;j++)e+=b[i+j]*b[i+j];
   blocks.push(Math.sqrt(e/block));
  }
  blocks.sort((x,y)=>x-y);
  const floor=blocks[Math.floor(blocks.length*.15)];
  const voiced=blocks.filter(v=>v>Math.max(floor*2.2,1e-5));
  const speaking=voiced.length?voiced[Math.floor(voiced.length*.7)]:blocks[blocks.length-1];
  levels.push(speaking);
  let peak=0;for(const v of b)peak=Math.max(peak,Math.abs(v));
  assert(peak<=1.001,'nothing leaves the channel above full scale: '+peak.toFixed(3));
  assert(speaking>.15,'"'+text.slice(0,18)+'" at quality '+quality+' is audible: '+speaking.toFixed(3));
 }
 const lo=Math.min(...levels),hi=Math.max(...levels);
 assert(hi/lo<1.3,'and every station sits at about the same level: '+lo.toFixed(3)+'..'+hi.toFixed(3));
});

test('Face to face is not radio at all',()=>{
 const voice=V.renderTransmission('GET DOWN',{id:'a',quality:null,sampleRate:16000});
 const radio=V.renderTransmission('GET DOWN',{id:'a',quality:.8,sampleRate:16000});
 assert(radio.length>voice.length,'the radio adds click and squelch; a shout does not');
});

test('Rendering a transmission is fast enough to do between frames',()=>{
 const text='HAWK TWO ONE, THIS IS HAWK TWO, CONTACT. ENEMY INFANTRY, GRID ZERO SIX ZERO TWO, RANGE EIGHT FIVE METRES. OVER.';
 V.renderTransmission(text,{id:'warm',quality:.6,sampleRate:16000});
 const t=Date.now();
 V.renderTransmission(text+' ONE',{id:'warm',quality:.6,sampleRate:16000});
 const ms=Date.now()-t;
 assert(ms<160,'a transmission took '+ms+' ms to synthesise');
});

test('A long operation keeps the log bounded and every record well formed',()=>{
 const s=run(make(9001),420);
 assert(s.radioLog.length<=240);
 for(const r of s.radioLog){
  assert(Number.isFinite(r.time)&&r.time>=0);
  assert(typeof r.fromCall==='string'&&r.fromCall.length);
  assert(typeof r.voiceId==='string'&&r.voiceId.length);
 }
});

console.log(n+' comms and voice checks passed');
