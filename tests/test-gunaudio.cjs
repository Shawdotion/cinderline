const assert=require('node:assert/strict');
for(const f of ['sim','tactics','operations','wounds','ballistics','battlefield','modes','sandbox','weapons','armor','vehicles','medical'])require('../game/'+f+'.js');
const G=require('../game/gunaudio.js'),S=CinderSim.Simulation;
let n=0;function test(name,fn){fn();console.log('PASS '+name);n++;}
const SR=48000,finite=b=>b.every(Number.isFinite),peak=G.dsp.peak;
function rms(b){let e=0;for(let i=0;i<b.length;i++)e+=b[i]*b[i];return Math.sqrt(e/b.length);}
/* Energy inside a band, used to compare the spectral tilt of one caliber against another. */
function band(b,f0,f1){const c=b.slice();G.dsp.filt(c,G.dsp.bq('hp',f0,.7,SR));G.dsp.filt(c,G.dsp.bq('lp',f1,.7,SR));return rms(c);}
function make(){S.settings={mode:'sandbox',mapSize:180,environment:'barren'};const s=new S(441);s.sandboxApply({kind:'MG',x:20,y:30,team:0,weaponId:'m240b',behavior:'hold'});s.sandboxApply({kind:'RIFLE',x:120,y:30,team:1,behavior:'hold'});return s;}

test('Every weapon preset renders a finite, audible, headroom-limited buffer',()=>{
 for(const key of Object.keys(G.PRESETS)){const b=G.renderShot(key,{sampleRate:SR,seed:1});
  assert(finite(b),key+' produced non-finite samples');
  assert(b.length>SR*.2,key+' is too short to be a report');
  assert(peak(b)>.5&&peak(b)<=1,key+' peak out of range: '+peak(b));
  assert(rms(b)>.01,key+' is effectively silent');}});

test('Firearm onset is a transient, and the launcher is deliberately slower',()=>{
 /* A gun reaches essentially full level within its own blast's positive phase. If the
    low-frequency layer swells in instead, the waveform peaks late and normalisation buries
    the shock.

    The window is the positive phase, not a fixed two milliseconds. Two was right while every
    preset was small arms, whose positive phase is a quarter of a millisecond; a 120 mm gun's
    is four milliseconds, so a fixed 2 ms window asks a large-calibre blast to have finished
    rising before it has physically finished rising. Small arms are still held to 2 ms,
    because that is what their own shock duration works out to. */
 const window=key=>Math.max(.002,G.PRESETS[key].shock.T*2.5);
 const onset=key=>{const b=G.renderShot(key,{sampleRate:SR,seed:1});
  return peak(b.subarray(0,Math.round(window(key)*SR)))/peak(b);};
 for(const key of Object.keys(G.PRESETS)){
  if(key==='launcher_placeholder')continue;
  assert(onset(key)>.7,key+' has no sharp attack: '+onset(key).toFixed(3)+' of peak in '+(window(key)*1000).toFixed(1)+' ms');}
 // A shoulder-launched rocket builds over tens of milliseconds, not microseconds.
 assert(onset('launcher_placeholder')<onset('m4a1_556'),'the launcher should not snap like a carbine');});

test('Caliber changes the spectrum in the physically expected direction',()=>{
 const light=G.renderShot('m4a1_556',{sampleRate:SR,seed:1}),heavy=G.renderShot('m240b_762',{sampleRate:SR,seed:1});
 assert(band(heavy,40,250)>band(light,40,250),'7.62 should carry more low-frequency energy');
 assert(band(light,6000,16000)>band(heavy,6000,16000),'5.56 should be the brighter report');
 const launcher=G.renderShot('launcher_placeholder',{sampleRate:SR,seed:1});
 assert(launcher.length>heavy.length,'the launcher should be the longest event');});

test('Rendering is deterministic per seed and varies per variation',()=>{
 const a=G.renderShot('m4a1_556',{sampleRate:SR,seed:4,variation:0});
 const b=G.renderShot('m4a1_556',{sampleRate:SR,seed:4,variation:0});
 const c=G.renderShot('m4a1_556',{sampleRate:SR,seed:4,variation:1});
 assert.deepEqual(Array.from(a.subarray(0,200)),Array.from(b.subarray(0,200)));
 let diff=0;for(let i=0;i<a.length;i++)diff+=Math.abs(a[i]-c[i]);
 assert(diff/a.length>1e-4,'variations are indistinguishable');});

test('Distance model loses level and high frequency with range',()=>{
 const near=G.propagation(10),far=G.propagation(200);
 assert(far.gain<near.gain,'level must fall with distance');
 assert(far.cutoff<near.cutoff,'high frequencies must go first');
 assert(far.tail>near.tail,'reflected energy must dominate at range');
 assert.equal(G.propagation(343).delay,1);                      // 343 m/s, one second
 const clear=G.propagation(60),blocked=G.propagation(60,{occluded:true});
 assert(blocked.gain<clear.gain&&blocked.cutoff<clear.cutoff,'occlusion must attenuate and darken');});

test('Supersonic crack precedes the muzzle blast downrange',()=>{
 // Listener 100 m downrange, 6 m off the line of fire, 880 m/s round.
 const along=100,miss=6,speed=880,c=G.SPEED_OF_SOUND;
 const crack=along/speed+miss/c,blast=Math.hypot(along,miss)/c;
 assert(crack<blast,'the round must outrun its own report');
 const close=G.renderCrack({sampleRate:SR,miss:2}),wide=G.renderCrack({sampleRate:SR,miss:40});
 assert(finite(close)&&finite(wide));
 assert(band(close,6000,16000)>band(wide,6000,16000),'a close pass must be the sharper crack');});

test('Impacts, ricochets, explosions and reloads all render',()=>{
 for(const m of Object.keys(G.MATERIALS)){const b=G.renderImpact(m,{sampleRate:SR});
  assert(finite(b)&&peak(b)>.5,m+' impact failed');}
 assert(band(G.renderImpact('steel',{sampleRate:SR}),2000,9000)>band(G.renderImpact('earth',{sampleRate:SR}),2000,9000),
  'steel must ring brighter than earth');
 for(const b of [G.renderRicochet({sampleRate:SR}),G.renderExplosion({sampleRate:SR,size:1.4})])assert(finite(b)&&peak(b)>.5);
 const belt=G.renderReload('m240b_762',{sampleRate:SR}),mag=G.renderReload('m4a1_556',{sampleRate:SR});
 assert(belt.length>mag.length,'a belt reload should take longer than a magazine change');
 assert(peak(mag)<peak(G.renderShot('m4a1_556',{sampleRate:SR})),'handling must sit under the report');});

test('Impulse responses decay and differ by environment',()=>{
 for(const env of Object.keys(G.ENVIRONMENTS)){const ir=G.renderIR(env,{sampleRate:SR});
  assert(finite(ir));
  const head=rms(ir.subarray(0,Math.round(.05*SR))),tail=rms(ir.subarray(ir.length-Math.round(.05*SR)));
  assert(head>tail*4,env+' impulse response does not decay');}
 assert(G.renderIR('open',{sampleRate:SR}).length>G.renderIR('indoor',{sampleRate:SR}).length,
  'an open field must ring longer than a room');});

test('WAV export writes a well-formed 16-bit mono header',()=>{
 const samples=G.renderShot('m4a1_556',{sampleRate:SR,seed:1}),dv=new DataView(G.toWav(samples,SR));
 const tag=o=>String.fromCharCode(dv.getUint8(o),dv.getUint8(o+1),dv.getUint8(o+2),dv.getUint8(o+3));
 assert.equal(tag(0),'RIFF');assert.equal(tag(8),'WAVE');assert.equal(tag(36),'data');
 assert.equal(dv.getUint16(22,true),1);                         // mono
 assert.equal(dv.getUint32(24,true),SR);
 assert.equal(dv.getUint16(34,true),16);                        // bit depth
 assert.equal(dv.getUint32(40,true),samples.length*2);
 assert.equal(dv.byteLength,44+samples.length*2);});

test('Clipped input stays inside 16-bit range',()=>{
 const dv=new DataView(G.toWav(Float32Array.from([2,-2,0]),SR));
 assert.equal(dv.getInt16(44,true),32767);assert.equal(dv.getInt16(46,true),-32768);});

test('Sound events carry the geometry the audio layer needs',()=>{
 const s=make();let event;s.onSound=(type,p)=>event={type,...p};
 const u=s.units[0];u.angle=1.25;
 s.sound('mg',u);
 assert.equal(event.soundKey,'m240b_762');
 assert.equal(event.weaponId,'m240b');
 assert.equal(event.angle,1.25);                                // needed for the shock cone
 assert(G.PRESETS[event.soundKey],'every emitted sound key must have a synthesis preset');
 s.sound('impact',{x:1,y:2,material:'brick'});
 assert.equal(event.material,'brick');
 assert(G.MATERIALS[event.material],'every emitted material must have an impact preset');});

test('Live combat emits only sounds the generator can render',()=>{
 const s=make(),seen=new Set();
 s.onSound=(type,p)=>{seen.add(type);
  assert(Number.isFinite(p.x)&&Number.isFinite(p.y),'sound event without a position');
  if(p.soundKey&&p.soundKey!==type)assert(G.PRESETS[p.soundKey],'unrenderable key '+p.soundKey);
  if(p.material)assert(G.MATERIALS[p.material],'unrenderable material '+p.material);};
 for(let i=0;i<900;i++)s.step(1/30);
 assert(seen.has('mg')||seen.has('rifle'),'no weapon fired in 30 s');
 for(const type of seen)assert(['rifle','mg','rocket','blast','impact','ricochet','reload'].includes(type),'unhandled sound type '+type);});

/* ballistics.js replaces updateProjectiles wholesale. Emitting impact and ricochet sounds
   from the sim.js version alone leaves them silent in the running game, so exercise the
   override that actually runs. */
test('The live collision path emits impact and ricochet sounds with a material',()=>{
 const fire=(vx,vy,energy,wide)=>{
  S.settings={mode:'sandbox',mapSize:180,environment:'barren'};
  const s=new S(441);
  s.sandboxApply({kind:'MG',x:20,y:60,team:0,weaponId:'m240b',behavior:'hold'});
  s.sandboxApply({kind:'RIFLE',x:120,y:60,team:1,behavior:'hold'});
  wide?s.object(60,30,26,1,6,'concrete',900):s.object(60,30,1,14,6,'concrete',500);
  s.rebuildSpatial();
  const events=[];s.onSound=(type,p)=>events.push({type,material:p.material});
  s.projectiles.push({x:wide?48:50,y:wide?28.6:30,z:1.5,px:50,py:30,pz:1.5,vx,vy,vz:0,
   team:0,owner:0,kind:'bullet',energy,life:4,ignored:new Set(),bodyIgnored:new Set(),bounces:0});
  for(let i=0;i<60;i++)s.updateProjectiles(1/240);
  return events;};
 const through=fire(800,0,3400,false);
 assert.equal(through.length,1);
 assert.equal(through[0].type,'impact');
 assert.equal(through[0].material,'concrete');
 const stopped=fire(300,0,120,false);
 assert.equal(stopped[0]?.type,'impact','a round stopping in cover must still be heard');
 const glance=fire(900,40,300,true);
 assert.equal(glance[0]?.type,'ricochet','a shallow strike on concrete must ricochet audibly');
 assert.equal(glance[0].material,'concrete');
 assert(G.MATERIALS[glance[0].material],'ricochet material must have an impact preset');});

test('Blast fragments do not each fire their own impact',()=>{
 // One detonation throws 28 fragments; 28 discrete impacts is a rattle, not a detonation.
 S.settings={mode:'sandbox',mapSize:180,environment:'barren'};
 const s=new S(441);
 s.sandboxApply({kind:'MG',x:20,y:60,team:0,weaponId:'m240b',behavior:'hold'});
 s.sandboxApply({kind:'RIFLE',x:120,y:60,team:1,behavior:'hold'});
 s.object(30,30,20,1,6,'concrete',900);s.rebuildSpatial();
 const counts={};s.onSound=type=>{counts[type]=(counts[type]||0)+1;};
 s.blast({x:30,y:28,z:.4,owner:0,team:0});
 for(let i=0;i<120;i++)s.updateProjectiles(1/240);
 assert.equal(counts.blast,1);
 assert(!counts.impact,'fragment impacts should stay silent, got '+counts.impact);});

test('A firer is not an impact material',()=>{
 // Vehicles carry material:'steel'; that must not leak onto the shot events they emit.
 const s=make();let event;s.onSound=(type,p)=>event={type,...p};
 const u=s.units[0];u.material='steel';
 s.sound('mg',u);
 assert.equal(event.material,null,'a shot event must not claim an impact material');
 const vehicle=s.vehicles?.[0];
 if(vehicle){s.sound('mg',vehicle);assert.equal(event.material,null);}});

console.log(n+' gun audio checks passed');
