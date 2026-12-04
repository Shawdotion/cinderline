const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require('../game/'+f);}
const V=require('../game/radio-voice.js'),S=CinderSim.Simulation,W=CinderWar;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
const rms=b=>Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length);
test('Formant fallback has a periodic voiced source, not just breath noise',()=>{
 const b=V.renderSpeech('aaaa',{id:'a',sampleRate:16000,voice:{...V.voiceFor('a'),breath:0,rough:0}});let peak=0;
 for(let lag=48;lag<250;lag++){let xy=0,xx=0,yy=0;for(let i=lag;i<b.length;i++){xy+=b[i]*b[i-lag];xx+=b[i]*b[i];yy+=b[i-lag]*b[i-lag];}peak=Math.max(peak,xy/Math.sqrt(xx*yy));}
 assert(rms(b)>.02,'a vowel voices even without breath noise');assert(peak>.25,'voicing periodicity '+peak);
});
test('Offline voice atlases have valid, non-silent ranges for every phrase',()=>{
 const m=JSON.parse(fs.readFileSync(GAME+'/assets/radio/manifest.json'));
 for(const v of m.voices){const b=fs.readFileSync(GAME+'/assets/radio/'+v.file);assert.equal(b.toString('ascii',0,4),'RIFF');
  for(const i of Object.values(m.phrases)){const [a,z]=v.ranges[i];assert(z>a&&44+z*2<=b.length);let e=0;for(let k=a;k<z;k++)e+=Math.abs(b.readInt16LE(44+k*2));assert(e>10000);}}
});
test('Ground and aviation use distinct bounded channels',()=>{
 const speech=V.renderSpeech('TALON ONE CHECKING IN',{sampleRate:16000});
 const a=V.radioChannel(speech,{sampleRate:16000,quality:.8,channel:'ground'}),b=V.radioChannel(speech,{sampleRate:16000,quality:.8,channel:'aviation'});
 assert(rms(a)>.05&&rms(b)>.05);assert(a.some((x,i)=>Math.abs(x-b[i])>.05));for(const x of [...a,...b])assert(Number.isFinite(x)&&Math.abs(x)<=1);
});
test('Radio off stops both current and scheduled sources; a busy net does not synthesize discarded speech',()=>{
 const sources=[],param={value:1,setTargetAtTime(){}};
 const ctx={currentTime:0,destination:{},createGain:()=>({gain:{...param},connect(){},disconnect(){}}),createBufferSource:()=>{const s={connect(){},disconnect(){},start(){},stop(){this.stopped=true;}};sources.push(s);return s;}};
 const speaker=new V.Speaker(ctx);let renders=0;speaker.buffer=()=>{renders++;return{duration:3};};
 speaker.say('one');speaker.say('two');assert.equal(speaker.say('late',{maxWait:1}),null);assert.equal(renders,2);
 speaker.stop();assert(sources.every(s=>s.stopped));assert.equal(speaker.playingUntil,0);assert.equal(speaker.sources.size,0);
});
const kin=f=>()=>{const M=S.airAttackModel,was=M&&M.on;if(M)M.on=false;try{f();}finally{if(M)M.on=was;}};
function sim(){S.settings={squads:2,mapSize:300,mode:'skirmish',fireSupport:'air'};const s=new S(741);s.supportDirector=()=>{};return s;}
test('A flat observer radio cannot spend the supporting allocation',()=>{
 const s=sim();for(const u of s.units)u.radioBattery=0;
 assert.match(s.callForFire(0,'air',{x:150,y:150},null,{force:true}),/No station/);assert.equal(s.support[0].available.air,2);
});
test('A pass aborts for friendlies entering the target after the call',kin(()=>{
 const s=sim(),o=s.bestObserver(0,{x:150,y:150});o.radioBattery=1;
 const m={id:123,kind:'air',team:0,observer:o.id,aim:{x:150,y:150},target:{x:150,y:150},opened:0};s.support[0].missions.push(m);s.launchAircraft(m);
 o.x=150;o.y=150;const p=s.aircraft[0];p.x=145;p.y=150;p.angle=0;s.updateAircraft(.01);
 assert(p.aborted&&!p.released);assert.equal(m.state,'ABORTED');assert.equal(s.incoming.length,0);
}));
test('Released ordnance takes time to arrive and remains finite',kin(()=>{
 const s=sim(),o=s.bestObserver(0,{x:150,y:150});o.radioBattery=1;
 const m={id:123,kind:'air',team:0,observer:o.id,aim:{x:150,y:150},target:{x:150,y:150},opened:0,dangerClose:true};s.support[0].missions.push(m);s.launchAircraft(m);
 const p=s.aircraft[0];p.x=145;p.y=150;p.angle=0;const before=s.stats.blasts;s.updateAircraft(.01);
 assert.equal(s.stats.blasts,before);assert.equal(s.descending.length,1);assert(s.descending[0].z>0);
 for(let i=0;i<12;i++){s.time+=.05;s.updateAircraft(.05);}assert.equal(p.rounds,S.supportAssets.air.effect);assert.equal(s.descending.length,S.supportAssets.air.effect);
 assert(s.radioLog.some(r=>r.channel==='aviation'&&r.fromCall==='TALON'));
}));
/* (the two checks above are 7.10's kinematic pass, run with In hot's flown pass off: the flown pass's abort and its bombs are test-inhot-712's) */
const make=()=>{const w=W.newWar({seed:41741,size:'small',scale:'light',player:0,air:'carrier'});w.weather.kind='CLEAR';return w;};
test('Retasking does not replenish stores and turnaround aircraft refuse new tasks',()=>{
 const w=make(),a=w.air.aircraft.find(a=>a.team===0&&a.type==='navy'),b=W.airBase(w,a.base),fuel=W.stock(b,'fuel');
 assert(W.task(w,a,{kind:'recon',target:{x:b.x+100,y:b.y}},'player'));assert(W.stock(b,'fuel')<fuel);
 a.state='transit';a.mun=1;a.fuel=30;assert(W.task(w,a,{kind:'recon',target:{x:4000,y:4000}},'player'));assert.equal(a.mun,1);assert.equal(a.fuel,30);
 a.state='turnaround';assert.equal(W.task(w,a,{kind:'recon',target:{x:4000,y:4000}},'player'),false);
});
test('Weapons are expended once, with no free extra strike after retasking',()=>{
 const w=make(),a=w.air.aircraft.find(a=>a.team===0&&a.type==='navy');a.state='station';a.mun=1;a.passes=0;a.mission={kind:'strike',what:'road',target:{x:a.x,y:a.y}};
 const old=W.airDefence;W.airDefence=()=>false;
 try{W.onStation(w,a);assert.equal(a.mun,0);const p=a.passes;W.onStation(w,a);assert.equal(a.passes,p);}finally{W.airDefence=old;}
});
test('An aircraft driven off by damage cannot make its attack that minute',()=>{
 const w=make(),a=w.air.aircraft.find(a=>a.team===0&&a.type==='navy');a.state='station';a.mun=2;a.passes=0;a.mission={kind:'strike',what:'road',target:{x:a.x,y:a.y}};
 const def=W.airDefence,owner=W.ownerAt;W.ownerAt=()=>1;W.airDefence=(_,a)=>{a.state='rtb';return false;};
 try{W.onStation(w,a);assert.equal(a.mun,2);assert.equal(a.passes,0);}finally{W.airDefence=def;W.ownerAt=owner;}
});
test('Fuel exhaustion cannot teleport an aircraft home or award an enemy kill',()=>{
 const w=make(),a=w.air.aircraft.find(a=>a.team===0&&a.type==='navy');a.state='rtb';a.fuel=0;const kills=w.air.kills[1];W.airMinute(w);
 assert.equal(a.state,'down');assert.equal(w.air.kills[1],kills);const loss=w.air.losses[0];W.shootDown(w,a,()=>.5,'ground fire');assert.equal(w.air.losses[0],loss);
});
test('Rescued pilots stay aboard until landing is complete',()=>{
 const w=make(),a=w.air.aircraft.find(a=>a.team===0&&a.type==='lift'),d={id:'test-down',team:0,pilot:a.pilot,name:'Pilot',aircraft:'Test',state:'evading',x:a.x,y:a.y,since:w.time};w.air.downed.push(d);
 a.state='station';a.since=w.time-3;a.mission={kind:'csar',ref:d.id,target:{x:d.x,y:d.y}};W.airLift(w,a,a.mission);assert.equal(d.state,'aboard');
 a.state='landing';a.until=w.time;a.fuel=30;W.airMinute(w);assert.equal(d.state,'safe');assert.equal(a.state,'turnaround');
});
console.log(n+' radio and aircraft checks passed');
