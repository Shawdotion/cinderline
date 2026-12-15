/* On air 7.296: shapes and directions. A camera listens unless the player picked the ear, and settings kept from before
   there was a choice take the camera; the top bar's icon sits by the gear and swaps that same setting both ways; who is
   on the air is the net's own rule (a transmission is on from its time for its length), the director's look-back finds
   every one of them, and the opening's reports put several of a side's stations on at once (why the radio lamp's tip
   lists them); the Pulse's lamps read the battle's own records, no names hang over the battle (the tags came down,
   decided 2026-12-06: they covered the top bar's buttons), and the radio says which lines it is playing.
   node tests/test-onair-7296.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
globalThis.window=globalThis;
globalThis.document={readyState:'complete',querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({})};
Object.assign(globalThis,{playSound(){},enableAudio(){},updateVehicleAudio(){},audio:null,audioOn:true,W:1280,H:800,rotation:0,
 shotKey:()=>'m4a1_556'});
let pass=0;const ok=(name,fn)=>{fn();pass++;console.log('ok  ',name);};

/* the soundscape as a page loads it, over what this browser kept */
const load=(kept)=>{const store={};if(kept)store['cinderline.sound']=JSON.stringify(kept);
 globalThis.localStorage={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v);},removeItem:k=>{delete store[k];}};
 delete require.cache[require.resolve(base+'soundscape.js')];require(base+'soundscape.js');return{SS:CinderSoundscape,store};};

ok('a camera listens unless the player picked the ear; settings kept from before the choice take the camera',()=>{
 assert.equal(load(null).SS.prefs.hearAs,'camera','nothing kept');
 assert.equal(load({hearAs:'ear',wind:.5}).SS.prefs.hearAs,'camera','the old default, never chosen');
 assert.equal(load({hearAs:'ear',wind:.5}).SS.prefs.wind,.5,'the rest of what was kept stays');
 assert.equal(load({hearAs:'ear',picked:true}).SS.prefs.hearAs,'ear','an ear the player picked');
 const {SS,store}=load(null);SS.setPrefs({hearAs:'ear'});
 assert.equal(JSON.parse(store['cinderline.sound']).picked,true,'a choice is kept as a choice');
 assert.equal(load(JSON.parse(store['cinderline.sound'])).SS.prefs.hearAs,'ear','and holds on the next load');
});

/* a page small enough for the SOUND panel's file: the header's level, and elements that keep their classes */
function el(tag){const set=new Set(),e={tag,id:'',title:'',children:[],attrs:{},style:{},dataset:{},listeners:{},parentNode:null,value:'',checked:false,textContent:'',
 classList:{toggle(c,on){(on===undefined?!set.has(c):on)?set.add(c):set.delete(c);},contains:c=>set.has(c),add:c=>set.add(c),remove:c=>set.delete(c)},
 setAttribute(k,v){this.attrs[k]=String(v);},getAttribute(k){return this.attrs[k];},
 addEventListener(t,f){(this.listeners[t]=this.listeners[t]||[]).push(f);},dispatchEvent(){},
 appendChild(c){this.children.push(c);c.parentNode=this;return c;},
 insertBefore(c,ref){const i=this.children.indexOf(ref);this.children.splice(i<0?this.children.length:i,0,c);c.parentNode=this;return c;},
 querySelector(){return el('input');},click(){for(const f of this.listeners.click||[])f({});}};
 Object.defineProperty(e,'className',{get:()=>[...set].join(' '),set:v=>{set.clear();String(v).split(/\s+/).filter(Boolean).forEach(c=>set.add(c));}});
 return e;}

ok('the top bar\'s icon sits by the gear and swaps the same setting both ways',()=>{
 const {SS}=load(null),globals=el('div'),volume=globals.appendChild(el('input'));
 globalThis.document={querySelector:s=>s==='#volume'?volume:null,querySelectorAll:()=>[],createElement:el,addEventListener(){},head:el('head'),body:el('body')};
 globalThis.Event=function(t){this.type=t;};
 delete require.cache[require.resolve(base+'sound-settings.js')];require(base+'sound-settings.js');
 const ids=globals.children.map(c=>c.id);
 assert.deepEqual(ids,['','hearBtn','soundBtn'],'the level, the icon, the gear: '+ids.join(' | '));
 const hear=globals.children[1];
 assert.equal(hear.getAttribute('aria-pressed'),'true','lit: a camera');
 hear.click();
 assert.equal(SS.prefs.hearAs,'ear');assert.equal(hear.getAttribute('aria-pressed'),'false');assert.match(hear.title,/^Hearing as an ear/);
 hear.click();
 assert.equal(SS.prefs.hearAs,'camera');assert.equal(hear.getAttribute('aria-pressed'),'true');assert.match(hear.title,/^Hearing through a camera/);
 assert.equal(SS.prefs.picked,true,'the icon\'s choice is the player\'s');
});

ok('who is on the air: the net\'s own rule; the director\'s look-back finds every one; the opening puts several of a side on at once',()=>{
 /* the director's own function, as the page has it */
 const src=fs.readFileSync(base+'director.js','utf8'),m=/function onAir\(s[^)]*\)\{[\s\S]*?\n\}\n/.exec(src);
 assert.ok(m,'onAir is in director.js');
 const onAir=new Function('return '+m[0])();
 const S=CinderSim.Simulation;S.settings={squads:4,mapSize:180,mode:'skirmish'};
 const s=new S(4242);s.setAutoplay(true);
 let most=[0,0],checks=0;
 for(let i=1;i<=30*12;i++){s.step(1/30);if(i%15)continue;
  /* (Cut off 7.347) a line leaves the air when its key is up: after its last word, or the hold of one cut as its man went down */
  const end=r=>S.airEnd?S.airEnd(r):r.time+(r.seconds||1),T=s.time,all=(s.radioLog||[]).filter(r=>r.time<=T&&T<end(r));
  const seen=onAir(s);checks++;
  assert.deepEqual(seen.map(r=>r.id).sort((a,b)=>a-b),all.map(r=>r.id).sort((a,b)=>a-b),'at '+T.toFixed(1)+' s');
  for(const sd of [0,1])most[sd]=Math.max(most[sd],all.filter(r=>(r.team===1?1:0)===sd).length);}
 for(const r of s.radioLog){const w=r.text.trim().split(/\s+/).length;
  assert.ok(Math.abs(r.seconds-Math.min(9,Math.max(.8,.38*w+.55)))<1e-9,r.text+': '+r.seconds+' s for '+w+' words');}
 assert.ok(s.radioLog.length>=8,'traffic in the first 12 s: '+s.radioLog.length);
 assert.ok(Math.max(...most)>=2,'stations of one side on the air at once, at most: '+most.join(' and '));
 console.log('     '+checks+' moments, '+s.radioLog.length+' transmissions, at most '+most.join(' (blue) and ')+' (red) on at once');
});

ok('the lamps read the battle\'s own records; no names over the battle; the radio says which lines it is playing',()=>{
 const d=fs.readFileSync(base+'director.js','utf8');
 assert.doesNotMatch(d,/dirAir/,'no on-air tags hung over the battle');
 assert.match(d,/function lampTip[\s\S]*?g\.kind==='mic'[\s\S]*?g\.onAir/,'who is on the air is in the radio lamp\'s tip');
 for(const k of ['mic','air','wing','isr','drop','fpv','mortar','gun','veh'])assert.match(d,new RegExp("KIT_ORDER=\\[[^\\]]*'"+k+"'"),'a lamp for '+k);
 for(const rec of ['droneCrews','drones','support','incoming','aircraft','vehicles','radioLog'])assert.match(d,new RegExp('s\\.'+rec+'\\b'),'reads s.'+rec);
 assert.match(d,/R\.saying\(\)/,'the director asks the radio what it is playing');
 const c=fs.readFileSync(base+'comms-ui.js','utf8'),v=fs.readFileSync(base+'voice-live.js','utf8');
 assert.match(c,/window\.CinderRadio=\{.*\bsaying\b.*\};/,'the radio says it');
 assert.match(c,/o\.at<=t&&t<o\.at\+o\.duration/,'by the line\'s own start and length on the speaker\'s clock');
 assert.match(v,/pending:true/);assert.match(v,/out\.at=start;out\.duration=said;out\.pending=false;/,'a live line\'s times are its own once it starts');
});

console.log(pass+' checks passed');
