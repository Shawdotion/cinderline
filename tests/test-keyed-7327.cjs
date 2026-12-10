/* Keyed 7.327: shapes and directions. The net's account of a man talking (comms.ts airLevel) is silent outside his air
   time and while his switch is down before and after his words, rises and falls once a syllable, stops at a comma longer
   than between words, is louder and less even the harder he is pressed, and is the same number every time it is asked;
   a line's level track (radio-voice.ts levelTrack) follows the sound; and no jacket of an army's own list is packed
   see-through (gl-world.ts factionDress).
   node tests/test-keyed-7327.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};
const S=CinderSim.Simulation,M=S.airSpeech;
const rec=(text,stress,priority)=>{const words=text.trim().split(/\s+/).length;return{id:7,time:100,text,stress:stress||0,priority:priority||'routine',seconds:Math.min(9,Math.max(.8,words*.38+.55))};};
const track=(r,E)=>{const out=[];for(let t=r.time-.2;t<r.time+r.seconds+.2;t+=.005)out.push([t-r.time,S.airLevel(r,t,E)]);return out;};
const peaks=tr=>{let n=0;for(let i=1;i<tr.length-1;i++)if(tr[i][1]>tr[i-1][1]&&tr[i][1]>=tr[i+1][1]&&tr[i][1]>.05)n++;return n;};

ok('silent off the air, and while the switch is down before and after his words',()=>{
 const r=rec('Contact front, two hundred metres, enemy section in the tree line.'),tr=track(r);
 assert.equal(S.airLevel(r,r.time-.01),0);assert.equal(S.airLevel(r,r.time+r.seconds+.01),0);
 for(const [t,v] of tr){if(t<M.lead-.001||t>r.seconds-M.tail+.001)assert.equal(v,0,'at '+t.toFixed(2));assert.ok(v>=0&&v<=1);}
 assert.ok(Math.max(...tr.map(x=>x[1]))>.4,'and he is heard between');
});
ok('a rise and fall a syllable; a stop is a longer silence than the gap between words',()=>{
 assert.equal(peaks(track(rec('go go go'))),3);
 assert.equal(peaks(track(rec('enemy section moving'))),7,'en-e-my sec-tion mov-ing');
 const quiet=r=>track(r).filter(([t,v])=>t>M.lead&&t<r.seconds-M.tail&&v===0).length;
 assert.ok(quiet(rec('hold, hold, hold,'))>quiet(rec('hold hold hold'))*1.5);
});
ok('louder and less even the harder he is pressed; a flash louder than routine; an effort handed in is used',()=>{
 const text='Contact front, enemy section in the tree line, taking fire.';
 const top=tr=>Math.max(...tr.map(x=>x[1]));
 const calm=track(rec(text,0)),hard=track(rec(text,1));
 assert.ok(top(hard)>top(calm)+.15,top(calm).toFixed(2)+' -> '+top(hard).toFixed(2));
 assert.ok(top(track(rec(text,0,'flash')))>top(calm));
 assert.ok(top(track(rec(text,0),25))>top(track(rec(text,0),3))+.3);
 /* each syllable's own height, over the loudest: spread wider under stress */
 const heights=tr=>{const h=[];for(let i=1;i<tr.length-1;i++)if(tr[i][1]>tr[i-1][1]&&tr[i][1]>=tr[i+1][1]&&tr[i][1]>.05)h.push(tr[i][1]);const m=Math.max(...h);return 1-Math.min(...h)/m;};
 assert.ok(heights(hard)>heights(calm)*1.5,heights(calm).toFixed(2)+' -> '+heights(hard).toFixed(2));
});
ok('the same record at the same time gives the same level',()=>{
 const a=rec('Roger, moving now.',.4),b=rec('Roger, moving now.',.4);
 for(let t=100;t<102;t+=.03)assert.equal(S.airLevel(a,t),S.airLevel(b,t));
});
ok('a line\'s level track follows its sound, fifty times a second',()=>{
 const RV=globalThis.CinderRadioVoice||require(base+'radio-voice.js'),sr=16000,d=new Float32Array(sr);
 for(let i=0;i<sr;i++)d[i]=(i<sr/2?.3:.008)*Math.sin(i*.3);
 const e=RV.levelTrack(d,sr);
 assert.equal(e.length,50);assert.ok(e[10]>.9,'loud: '+e[10]);assert.ok(e[40]<.2&&e[40]>0,'quiet: '+e[40]);
 assert.equal(RV.levelTrack(new Float32Array(sr),sr)[5],0,'silence');
});
ok('no jacket of an army\'s own list is packed see-through',()=>{
 const src=fs.readFileSync(base+'gl-world.js','utf8');
 assert.ok(!/\.map\(col\)/.test(src),'map hands col the index as its alpha');
 const C=globalThis.CinderGLCore;
 if(C&&C.packColour)for(const [k,f] of Object.entries(S.factions||{}))for(const c of (f.dress&&f.dress.mixed)||[])assert.equal(C.packColour(c)>>>24,255,k+' '+c);
});
console.log(pass+' passed');
