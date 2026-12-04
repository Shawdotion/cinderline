/* Reverb 7.33: shapes and directions. A place's answer to a sound is its own ratio of reverberant to direct energy at
   the range (16 pi r^2 / (Q A)), into a response of energy one in the octave at 500 Hz to 1 kHz, sharing the sound's
   level rather than adding to it; every loop has one; a room is the battle's room. Seconds, on a stand-in AudioContext.
   (tools/voice/reverb.cjs measures the full table, with the sounds' own samples.) */
'use strict';
const assert=require('assert');
const G=require('../game/gunaudio.js');
let failed=0;const test=(n,f)=>{try{f();console.log('ok   - '+n);}catch(e){failed++;console.log('FAIL - '+n+'\n       '+e.message);}};

function param(v){return{value:v,setTargetAtTime(x){this.value=x;},setValueAtTime(x){this.value=x;},linearRampToValueAtTime(x){this.value=x;},cancelScheduledValues(){}};}
function Ctx(sr){
 const ctx={sampleRate:sr,currentTime:0,nodes:[]};
 const node=(type,extra)=>{const n=Object.assign({type,out:[],connect(m){this.out.push(m);return m;},disconnect(){this.out=[];}},extra||{});ctx.nodes.push(n);return n;};
 ctx.destination=node('destination');
 ctx.createGain=()=>node('gain',{gain:param(1)});
 ctx.createBiquadFilter=()=>node('biquad',{frequency:param(350),Q:param(1)});
 ctx.createDynamicsCompressor=()=>node('comp',{threshold:param(0),knee:param(0),ratio:param(1),attack:param(0),release:param(0)});
 ctx.createOscillator=()=>node('osc',{frequency:param(440),start(){},stop(){}});
 ctx.createStereoPanner=()=>node('pan',{pan:param(0)});
 ctx.createDelay=()=>node('delay',{delayTime:param(0)});
 ctx.createConvolver=()=>node('conv',{buffer:null});
 ctx.createBufferSource=()=>node('src',{buffer:null,playbackRate:param(1),start(){},stop(){}});
 ctx.createBuffer=(ch,len,rate)=>{const d=[];for(let c=0;c<ch;c++)d.push(new Float32Array(len));return{length:len,sampleRate:rate,duration:len/rate,getChannelData:c=>d[c],copyToChannel(a,c){d[c].set(a);}};};
 return ctx;
}
function paths(n,bus,g,conv,out){
 if(n===bus){if(conv)out.wet+=g;else out.dry+=g;return;}
 const k=n.type==='gain'?n.gain.value:1;for(const m of n.out)paths(m,bus,g*k,n.type==='conv'?n:conv,out);
}
const SR=24000,ROOM={x0:0,y0:0,x1:5,y1:4};
/* dry and wet amplitudes of one voice, the wet as heard through a response of band energy one */
function voice(env,d,extra){
 const ctx=Ctx(SR),pl=new G.Player(ctx,{seed:1}),b=ctx.createBuffer(1,SR/10,SR),nb=ctx.nodes.length;
 pl.play(b,Object.assign({distance:d,env,wet:1,volume:1,rate:1},extra||{}),'shot');
 const src=ctx.nodes.slice(nb).find(n=>n.type==='src'),out={dry:0,wet:0};paths(src,pl.bus,1,null,out);
 out.wet*=Math.sqrt(G.irBandGain(pl.envs.get(env).conv.buffer.getChannelData(0),SR));     // as heard, in the band
 return out;
}
const dB=x=>20*Math.log10(x);

test('every place\'s response is brought to an energy of one in the octave at 500 Hz to 1 kHz',()=>{
 for(const env of ['open','street','room','hall','forest']){
  const ctx=Ctx(SR),pl=new G.Player(ctx,{seed:1});pl.envBus(env);const e=pl.envs.get(env);
  const k=e.send.gain.value*e.send.gain.value*G.irBandGain(e.conv.buffer.getChannelData(0),SR);
  assert.ok(Math.abs(10*Math.log10(k))<.05,env+': '+(10*Math.log10(k)).toFixed(2)+' dB');
 }
});
test('the ratio is the place\'s and the range\'s: 16 pi r^2 / (Q A), a room the battle\'s room constant',()=>{
 const r=3,S=2*20+2*9*2.6,R=S*.25/.75;
 assert.ok(Math.abs(G.reverberant('room',r,{room:ROOM})**2-16*Math.PI*r*r/R)<1e-9);
 const at=env=>dB(G.reverberant(env,10,{room:ROOM}));
 assert.ok(at('open')<at('forest')&&at('forest')<at('street')&&at('street')<at('room'),'open < wood < street < room at 10 m');
 assert.ok(dB(G.reverberant('street',25))-dB(G.reverberant('street',5))>13.5,'6 dB a doubling in the street');
 assert.ok(G.reverberant('street',400)===G.reverberant('street',50),'held past the space\'s reach');
});
test('heard: the open field\'s answer tens of dB down near a man; a small room\'s over the sound beyond its critical distance',()=>{
 const rd=v=>dB(v.wet/v.dry);
 const o1=rd(voice('open',1)),o25=rd(voice('open',25)),s25=rd(voice('street',25)),m4=rd(voice('room',4,{room:ROOM}));
 assert.ok(o1<-35&&o25<-10,'open 1 m '+o1.toFixed(1)+' dB, 25 m '+o25.toFixed(1)+' dB');
 assert.ok(s25>5&&m4>10,'street 25 m '+s25.toFixed(1)+' dB, room 4 m '+m4.toFixed(1)+' dB');
});
test('the place shares the sound\'s level and never makes it louder going away',()=>{
 let last=Infinity;
 for(const d of [1,3,10,30,100]){const v=voice('street',d),tot=v.dry*v.dry+v.wet*v.wet,g=G.propagation(d,{}).gain;
  assert.ok(Math.abs(tot-g*g)<1e-9,'total at '+d+' m is the distance\'s gain');assert.ok(tot<=last+1e-12);last=tot;}
});
test('a loop answers its place too, unasked',()=>{
 const ctx=Ctx(SR),pl=new G.Player(ctx,{seed:1}),v=pl.loop('e1','engine',{distance:20,env:'street',variant:'light'});
 assert.ok(v.send&&v.send.gain.value>1,'an engine 20 m down a street: send '+(v.send&&v.send.gain.value.toFixed(2)));
 const off=pl.loop('e2','engine',{distance:20,env:'street',variant:'light',wet:0});assert.ok(!off.send,'wet 0 is none');
});
console.log(failed?failed+' failed':'all passed');process.exitCode=failed?1:0;
