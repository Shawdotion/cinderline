/* The phrase bank (assets/radio): the procedure's clauses and the world's calls, said once by the game's own neural voice
   and packed into one PCM atlas a man. Run: node scripts/make-radio-assets.cjs. Runtime playback needs only the files
   it writes.

   (Own throats 7.340) The bank was Windows' offline voices (Microsoft David and Zira, System.Speech), the one part of a
   man's speech still not the battle's own voice: until the live voice has loaded (voice-live.js; the first time, its
   134 MB) every line was said by David, and then by Kokoro, so a man's voice changed under him a minute in.
   Now the bank is said by the same network the live voice is (Kokoro-82M, voice-model.js), by three of its British men:
   the procedure is the British army's (SUNRAY, NINER, ARMOUR), and the live voice draws its British-taught men from the
   same four (voice-live.js basesGB). The radio's clauses are said as a trained man says them on the net, level and
   unhurried; the world's (the drill's calls, the shouts) with a raised voice, as they are shouted. Zira, whom nothing
   chose since the bank was picked by sex (a soldier is a man), is not carried.

   Needs onnxruntime-web where Node can find it: ORT=<its folder> (the design bench's by default, as tools/voice). */
const fs=require('node:fs'),path=require('node:path');
const GAME=path.join(__dirname,'..','game'),out=path.join(GAME,'assets','radio');fs.mkdirSync(out,{recursive:true});
const ORT=process.env.ORT||path.resolve(__dirname,'..','..','cinderline-builds','design-work','voices-human','web','node_modules','onnxruntime-web');
const clauses=`THIS IS|ALL STATIONS|CONTACT|ENEMY INFANTRY|ENEMY ARMOUR|GRID|RANGE|METRES|OVER|OUT|ROGER|WILCO|ACKNOWLEDGE|SITREP|EFFECTIVE|AMMUNITION GREEN|AMMUNITION AMBER|AMMUNITION BLACK|ENGAGED AND PINNED|ENGAGED|NO CONTACT|MAN DOWN|WOUNDED|NEED MEDIC|SUNRAY DOWN|I HAVE COMMAND|MOVING NOW|BOUND BY PAIRS|HOLD YOUR ARCS|NOBODY MOVES|RAPID FIRE ON THAT POSITION|KEEP THEIR HEADS DOWN|BREAK RIGHT AND GO|WE HAVE YOU COVERED|ASSAULT NOW|MOVE|BREAK CONTACT|FALL BACK ON ME|ARMOUR FRONT|GET THE LAUNCHER UP|TAKE COVER|RETURN FIRE|ON THE OBJECTIVE|ALL ROUND DEFENCE|GO TO GROUND HERE|WAIT FOR THE WORD|FIRE MISSION|DANGER CLOSE|SHOT|SPLASH|FIRE FOR EFFECT|END OF MISSION|EFFECTS UNCONFIRMED|UNOBSERVED|INBOUND|HEADS DOWN|ADD|DROP|LEFT|RIGHT|SECTOR|ADVANCE|DEFEND|SUPPRESS|FLANK|ASSAULT|WITHDRAW|SECURE|RESERVE|ATTACK|CENTRE|NORTH|SOUTH|EAST|WEST|HAWK|SHRIKE|SUNRAY|TUBES|STEEL|TALON|HAMMER|BASILISK|KESTREL|ZERO|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|NINER|TEN|VIPER|LANCER|SABER|SPEAR|RAPTOR|HORNET|RANGER|HOG|TUSK|ROOK|FROG|REAPER|VIKING|HIND|MAMBA|DUSTOFF|HIP|HALO|SHADOW|OVERLOOK|OWL|WATCHER|GROUND|TOWER|PADDLES|BOSS|PLANE CAPTAIN|REQUEST START|START APPROVED|THUMBS UP|START THEM|READY TO TAXI|TAXI TO RUNWAY|VIA ALPHA|HOLD SHORT|WIND|AT|RUNWAY|CLEARED FOR TAKE OFF|CLEARED TO LAND|FIVE MILES FINAL|GEAR DOWN|THREE QUARTER MILE|CALL THE BALL|BALL|ROGER BALL|ROTORS TURNING|CLEARED FOR DEPARTURE|IN FROM THE WEST|RIFLES|IM HIT=I'm hit|EJECTING|RADIO CHECK|LOUD AND CLEAR|GROUND NET|AIR NET|READ YOU FIVE|STANDING BY|REQUEST AIR SUPPORT|TARGET GRID|CHECKING IN|ON STATION|IN HOT|WEAPONS AWAY|OFF TARGET|RETURNING TO BASE|ABORT|FRIENDLIES IN THE TARGET AREA|UNABLE TO CONTACT OBSERVER|NO JOY|TARGET NOT VISUAL|CONTINUE|AIRBORNE|BINGO FUEL|WINCHESTER|MAYDAY|TAKING FIRE|RETURNING DAMAGED|TAXIING|ON FINAL|LANDED|SHUTTING DOWN|UNABLE|WEATHER|MISSION COMPLETE|HOLDING|CLEARED HOT|ATTACK COMPLETE|NO RELEASE|RESCUE|PILOT ABOARD|LIFTING|TRANSPORT|CHECKS COMPLETE|PREPARING FOR DEPARTURE|MISSION CANCELLED|CARRIER|REQUEST RECOVERY|ALPHA|BRAVO|CHARLIE|DELTA|ECHO|FOXTROT|CONTROL|UNKNOWN|AT THE ASSIGNED GRID|HEADING|DEGREES|RELEASE COMPLETE|FUEL EXHAUSTED|EMERGENCY LANDING|THE|IS|AND|TO|FROM|NOW|FOR|IN|A|OF|ON|WITH|READY|TARGET|MISSION|SUPPORT|REQUEST|BACK|HOME|HOLD|POSITION|NO|MEDIC`;
/* The world's words (Out loud, 7.0.15): what men say out loud rather than over the net, the drill's calls, the shouts,
   a mate's contact call and the numbers of its range. KEY=words where the bank's key (its tokens: no apostrophes or
   hyphens) is not what the voice should read. After the radio's phrases, so the clauses keep their places. CLOSE alone
   is read as the verb, so it is given a spelling read as the adjective. */
const world=`UP|GO|SHORT ROOM|CLEAR|ROOM CLEAR|BUILDING CLEAR|DOOR LEFT|DOOR RIGHT|HALLWAY|COMING IN|COME IN|COMING OUT|COME OUT|COMING THROUGH|LAST MAN|STACKED|STATUS|RELOADING|GUN DOWN|FRAG OUT|BANG OUT|SMOKE OUT|GRENADE|GET DOWN|GOING BACK|FIRE IN THE HOLE|WILLIE PETE|FIRE|POLICE|SHOW ME YOUR HANDS|IM ARMED=I'm armed|IVE CALLED THE POLICE=I've called the police|WHOS THERE=who's there|HELP|INCOMING|FIX BAYONETS|MISFIRE|STOPPAGE|CHANGING BARREL|ON ME|PEEL BACK|ALPHA TEAM|BRAVO TEAM|COVERING|CONTACT FRONT|CONTACT LEFT|CONTACT RIGHT|CONTACT REAR|CLOSE=cloce|ENEMY|ARMOUR|MACHINE GUN|ANTI TANK=anti-tank|SNIPER|VEHICLE|FIRING|THERE|THEYRE SHOOTING AT US=they're shooting at us|PASS IT ON|BY THE BUILDING|BY THE TREE|BY THE SANDBAGS|BY THE FENCE|BY THE WRECK|BY THE WALL|ONE OCLOCK=one o'clock|TWO OCLOCK=two o'clock|THREE OCLOCK=three o'clock|FOUR OCLOCK=four o'clock|FIVE OCLOCK=five o'clock|SIX OCLOCK=six o'clock|SEVEN OCLOCK=seven o'clock|EIGHT OCLOCK=eight o'clock|NINE OCLOCK=nine o'clock|TEN OCLOCK=ten o'clock|ELEVEN OCLOCK=eleven o'clock|TWELVE OCLOCK=twelve o'clock|ELEVEN|TWELVE|THIRTEEN|FOURTEEN|FIFTEEN|SIXTEEN|SEVENTEEN|EIGHTEEN|NINETEEN|TWENTY|TWENTY FIVE|THIRTY|FORTY|FIFTY|SIXTY|SEVENTY|SEVENTY FIVE|EIGHTY|NINETY|HUNDRED|THOUSAND|O=oh|MOVING|GET BACK|GET BACK FROM THE WIRE|BANGALORE|HALL CLEAR|DOOR|THE DOOR|CHARGE ON|BREACHING|STAND BY|COPS|THEYRE HERE=they're here|THEYRE COMING IN=they're coming in`;
const seen=new Set(),phrases=[];
const nRadio=clauses.split('|').length;
for(const [i,c] of (clauses+'|'+world).split('|').entries()){const [key,say]=c.split('=');if(!seen.has(key)){seen.add(key);phrases.push({key,say:say||key.toLowerCase(),shout:i>=nRadio});}}
/* (Own throats 7.340) The men: Kokoro's British men, each said as himself (one base voice for his sound and his tune,
   his own pitch, no tract scaling, no hoarseness), with British readings and no accent of another tongue. */
const MEN=['bm_george','bm_lewis','bm_daniel'];
/* The moment each kind is said in (voice-model.js: E effort dB over a normal voice, A arousal, D want of breath, C
   composure). On the net: a trained man's level voice. Out loud: the drill's calls and shouts are raised, 14 dB (EST: a
   raised to loud voice, 6 to 18 dB over normal, Pearsons et al. 1977), not yet the rough shout of 15 dB and more that
   rasp begins at for a hoarse man (none of these is hoarse). */
const NET={effort:2,arousal:.15,breath:0,composure:.85},LOUD={effort:14,arousal:.45,breath:.1,composure:.6};
const gate=Math.pow(10,-45/20);                                     // trim: below -45 dB of full scale is the silence round a word
const SOURCE="Kokoro-82M (hexgrad, Apache-2.0), the game's live voice model, run offline by scripts/make-radio-assets.cjs; British men "+MEN.join(', ')+'. No recordings of people, no voice cloned.';
/* Each phrase is said as a line of its own: a full stop on the net, a bang out loud. (Own throats 7.340) A second form
   said before a comma, for a phrase where the line goes on, was tried and dropped: the pitch curve the model gives a
   short phrase does not fall at its end either way (its last 250 ms within a semitone of the phrase, alone, before a
   comma and cut from a longer line, 20 phrases; tools/voice: the curve as given, not a tracker's reading), so it made
   the atlases twice the size for nothing. FORMS takes another form if one is ever wanted. */
const FORMS={end:(p)=>p.say+(p.shout?'!':'.')};
const TMP=path.resolve(__dirname,'..','..','cinderline-builds','tmp','radio-bank');   // its working files: beside the builds, where Windows' storage clean-up does not empty them as it does %TEMP%
const [man,form]=process.argv.slice(2);
/* With no man named: each man's each form said in a process of its own, all at once (a line takes a second or two on
   three threads, and there are some three hundred and forty a form), then each man's atlas and the manifest. */
if(!man){
 const cp=require('node:child_process'),t0=Date.now();fs.mkdirSync(TMP,{recursive:true});
 const jobs=MEN.flatMap((m)=>Object.keys(FORMS).map((f)=>[m,f]));
 Promise.all(jobs.map(([m,f])=>new Promise((ok,no)=>{
  const c=cp.spawn(process.execPath,[__filename,m,f],{stdio:['ignore','pipe','inherit']});
  c.stdout.on('data',(d)=>process.stdout.write(String(d)));
  c.on('exit',(code)=>code===0?ok():no(Error(m+' '+f+' failed ('+code+')')));
 }))).then(()=>{
  const manifest={source:SOURCE,sampleRate:24000,phrases:Object.fromEntries(phrases.map((p,i)=>[p.key,i])),voices:[]};
  MEN.forEach((m,k)=>{
   const got={};
   for(const f of Object.keys(FORMS)){
    const lens=JSON.parse(fs.readFileSync(path.join(TMP,`${m}-${f}.json`),'utf8')),raw=fs.readFileSync(path.join(TMP,`${m}-${f}.f32`));
    const x=new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
    let at=0;got[f]=lens.map((n)=>{const a=x.subarray(at,at+n);at+=n;return a;});
   }
   /* One gain for the whole atlas: the model gives every line the same level (voice-model.js K.level) and the battle
      sets how loud he is when he says it, so a shout is told by its pitch and its brightness here, not its level */
   let peak=0;for(const f in got)for(const a of got[f])for(const v of a)peak=Math.max(peak,Math.abs(v));
   const g=.95/Math.max(peak,1e-6),n=Object.values(got).flat().reduce((s,a)=>s+a.length,0),pcm=Buffer.alloc(n*2),spans={};let at=0;
   for(const f of Object.keys(FORMS)){spans[f]=[];for(const a of got[f]){spans[f].push([at,at+a.length]);for(const v of a){pcm.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v*g))*32767),at*2);at++;}}}
   const head=Buffer.alloc(44);head.write('RIFF');head.writeUInt32LE(pcm.length+36,4);head.write('WAVEfmt ',8);head.writeUInt32LE(16,16);head.writeUInt16LE(1,20);head.writeUInt16LE(1,22);head.writeUInt32LE(24000,24);head.writeUInt32LE(48000,28);head.writeUInt16LE(2,32);head.writeUInt16LE(16,34);head.write('data',36);head.writeUInt32LE(pcm.length,40);
   const name=`voice-${k}.wav`;fs.writeFileSync(path.join(out,name),Buffer.concat([head,pcm]));
   manifest.voices.push({file:name,sourceRate:24000,sex:'male',base:m,ranges:spans.end});
   console.log(name+' ('+m+'): '+(pcm.length/1e6).toFixed(2)+' MB, '+(n/24000).toFixed(0)+' s');
  });
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest));
  try{fs.unlinkSync(path.join(out,'phrases.json'));}catch(e){}
  fs.rmSync(TMP,{recursive:true,force:true});
  console.log(phrases.length+' phrases, the radio and the world, in '+MEN.length+' of Kokoro\'s British men, '+((Date.now()-t0)/60000).toFixed(1)+' min');
 },(e)=>{console.error(e);process.exit(1);});
}else (async()=>{
 const ort=await import('file:///'+path.join(ORT,'dist','ort.node.min.mjs').replace(/\\/g,'/'));
 for(const f of ['voice-g2p.js','voice-tongue.js','voice-model.js','voice-live.js'])require(path.join(GAME,f));
 const VM=globalThis.CinderVoiceModel,VT=globalThis.CinderVoiceTongue;
 const file=u=>path.join(GAME,'assets','voice',u);
 const get=async u=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(file(u),'utf8')),arrayBuffer:async()=>{const b=fs.readFileSync(file(u));return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}});
 await VM.load({ort,base:'',ep:'wasm',threads:3,fetch:get});
 const tongue=Object.assign(VT.of({},null,man),{l1:'en',region:null,base:'gb',strength:0,english:1});
 const voice={key:man,timbre:[[man,1]],prosody:[[man,1]],hz:null,pace:1,pauses:1,range:1,breathy:.3,click:0,rasp:0,tract:null,tongue};
 const clips=[];
 for(const [i,p] of phrases.entries()){
  const r=await VM.render(FORMS[form](p),voice,p.shout?LOUD:NET,{seed:i,lead:false});
  let a=r.audio,first=0,last=a.length-1;
  while(first<last&&Math.abs(a[first])<gate)first++;while(last>first&&Math.abs(a[last])<gate)last--;
  first=Math.max(0,first-240);last=Math.min(a.length,last+480);           // 10 ms before, 20 ms after, as the old clips kept
  a=a.slice(first,last);
  for(let k=0;k<96&&k<a.length/2;k++){a[k]*=k/96;a[a.length-1-k]*=k/96;}   // 4 ms fades: no click at a seam
  clips.push(a);
  if(i%50===49)console.log(man+' '+form+' '+(i+1)+'/'+phrases.length);
 }
 const all=new Float32Array(clips.reduce((s,a)=>s+a.length,0));let at=0;for(const a of clips){all.set(a,at);at+=a.length;}
 fs.mkdirSync(TMP,{recursive:true});fs.writeFileSync(path.join(TMP,`${man}-${form}.f32`),Buffer.from(all.buffer));
 fs.writeFileSync(path.join(TMP,`${man}-${form}.json`),JSON.stringify(clips.map((a)=>a.length)));
 process.exit(0);
})().catch(e=>{console.error(e);process.exit(1);});
