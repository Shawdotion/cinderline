/* Build portable radio voices with Windows' installed speech synthesis, then pack PCM atlases.
   Run: node scripts/make-radio-assets.cjs. Runtime playback needs only the generated files. */
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const out=path.join(__dirname,'..','game','assets','radio');fs.mkdirSync(out,{recursive:true});
const clauses=`THIS IS|ALL STATIONS|CONTACT|ENEMY INFANTRY|ENEMY ARMOUR|GRID|RANGE|METRES|OVER|OUT|ROGER|WILCO|ACKNOWLEDGE|SITREP|EFFECTIVE|AMMUNITION GREEN|AMMUNITION AMBER|AMMUNITION BLACK|ENGAGED AND PINNED|ENGAGED|NO CONTACT|MAN DOWN|WOUNDED|NEED MEDIC|SUNRAY DOWN|I HAVE COMMAND|MOVING NOW|BOUND BY PAIRS|HOLD YOUR ARCS|NOBODY MOVES|RAPID FIRE ON THAT POSITION|KEEP THEIR HEADS DOWN|BREAK RIGHT AND GO|WE HAVE YOU COVERED|ASSAULT NOW|MOVE|BREAK CONTACT|FALL BACK ON ME|ARMOUR FRONT|GET THE LAUNCHER UP|TAKE COVER|RETURN FIRE|ON THE OBJECTIVE|ALL ROUND DEFENCE|GO TO GROUND HERE|WAIT FOR THE WORD|FIRE MISSION|DANGER CLOSE|SHOT|SPLASH|FIRE FOR EFFECT|END OF MISSION|EFFECTS UNCONFIRMED|UNOBSERVED|INBOUND|HEADS DOWN|ADD|DROP|LEFT|RIGHT|SECTOR|ADVANCE|DEFEND|SUPPRESS|FLANK|ASSAULT|WITHDRAW|SECURE|RESERVE|ATTACK|CENTRE|NORTH|SOUTH|EAST|WEST|HAWK|SHRIKE|SUNRAY|TUBES|STEEL|TALON|HAMMER|BASILISK|KESTREL|ZERO|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|NINER|TEN|VIPER|LANCER|SABER|SPEAR|RAPTOR|HORNET|RANGER|HOG|TUSK|ROOK|FROG|REAPER|VIKING|HIND|MAMBA|DUSTOFF|HIP|HALO|SHADOW|OVERLOOK|OWL|WATCHER|GROUND|TOWER|PADDLES|BOSS|PLANE CAPTAIN|REQUEST START|START APPROVED|THUMBS UP|START THEM|READY TO TAXI|TAXI TO RUNWAY|VIA ALPHA|HOLD SHORT|WIND|AT|RUNWAY|CLEARED FOR TAKE OFF|CLEARED TO LAND|FIVE MILES FINAL|GEAR DOWN|THREE QUARTER MILE|CALL THE BALL|BALL|ROGER BALL|ROTORS TURNING|CLEARED FOR DEPARTURE|IN FROM THE WEST|RIFLES|IM HIT|EJECTING|RADIO CHECK|LOUD AND CLEAR|GROUND NET|AIR NET|READ YOU FIVE|STANDING BY|REQUEST AIR SUPPORT|TARGET GRID|CHECKING IN|ON STATION|IN HOT|WEAPONS AWAY|OFF TARGET|RETURNING TO BASE|ABORT|FRIENDLIES IN THE TARGET AREA|UNABLE TO CONTACT OBSERVER|NO JOY|TARGET NOT VISUAL|CONTINUE|AIRBORNE|BINGO FUEL|WINCHESTER|MAYDAY|TAKING FIRE|RETURNING DAMAGED|TAXIING|ON FINAL|LANDED|SHUTTING DOWN|UNABLE|WEATHER|MISSION COMPLETE|HOLDING|CLEARED HOT|ATTACK COMPLETE|NO RELEASE|RESCUE|PILOT ABOARD|LIFTING|TRANSPORT|CHECKS COMPLETE|PREPARING FOR DEPARTURE|MISSION CANCELLED|CARRIER|REQUEST RECOVERY|ALPHA|BRAVO|CHARLIE|DELTA|ECHO|FOXTROT|CONTROL|UNKNOWN|AT THE ASSIGNED GRID|HEADING|DEGREES|RELEASE COMPLETE|FUEL EXHAUSTED|EMERGENCY LANDING|THE|IS|AND|TO|FROM|NOW|FOR|IN|A|OF|ON|WITH|READY|TARGET|MISSION|SUPPORT|REQUEST|BACK|HOME|HOLD|POSITION|NO|MEDIC`;
/* The world's words (Out loud, 7.0.15): what men say out loud rather than over the net, the drill's calls, the shouts,
   a mate's contact call and the numbers of its range. Without them every shout and call mixed the recorded man with
   the four-resonator voice word by word, its words nearly a fifth above his (a median 6.2 semitones at each seam,
   7.0.19). KEY=words where the bank's key (its tokens: no apostrophes or hyphens) is not what the voice should read:
   CLOSE alone is read as the verb, so it is given the spelling read as the adjective. After the radio's phrases, so
   their clips and places in the atlases are what they were, to the byte (the synthesis repeats exactly). */
const world=`UP|GO|SHORT ROOM|CLEAR|ROOM CLEAR|BUILDING CLEAR|DOOR LEFT|DOOR RIGHT|HALLWAY|COMING IN|COME IN|COMING OUT|COME OUT|COMING THROUGH|LAST MAN|STACKED|STATUS|RELOADING|GUN DOWN|FRAG OUT|BANG OUT|SMOKE OUT|GRENADE|GET DOWN|GOING BACK|FIRE IN THE HOLE|WILLIE PETE|FIRE|POLICE|SHOW ME YOUR HANDS|IM ARMED=I'm armed|IVE CALLED THE POLICE=I've called the police|WHOS THERE=who's there|HELP|INCOMING|FIX BAYONETS|MISFIRE|STOPPAGE|CHANGING BARREL|ON ME|PEEL BACK|ALPHA TEAM|BRAVO TEAM|COVERING|CONTACT FRONT|CONTACT LEFT|CONTACT RIGHT|CONTACT REAR|CLOSE=cloce|ENEMY|ARMOUR|MACHINE GUN|ANTI TANK=anti-tank|SNIPER|VEHICLE|FIRING|THERE|THEYRE SHOOTING AT US=they're shooting at us|PASS IT ON|BY THE BUILDING|BY THE TREE|BY THE SANDBAGS|BY THE FENCE|BY THE WRECK|BY THE WALL|ONE OCLOCK=one o'clock|TWO OCLOCK=two o'clock|THREE OCLOCK=three o'clock|FOUR OCLOCK=four o'clock|FIVE OCLOCK=five o'clock|SIX OCLOCK=six o'clock|SEVEN OCLOCK=seven o'clock|EIGHT OCLOCK=eight o'clock|NINE OCLOCK=nine o'clock|TEN OCLOCK=ten o'clock|ELEVEN OCLOCK=eleven o'clock|TWELVE OCLOCK=twelve o'clock|ELEVEN|TWELVE|THIRTEEN|FOURTEEN|FIFTEEN|SIXTEEN|SEVENTEEN|EIGHTEEN|NINETEEN|TWENTY|TWENTY FIVE|THIRTY|FORTY|FIFTY|SIXTY|SEVENTY|SEVENTY FIVE|EIGHTY|NINETY|HUNDRED|THOUSAND|O=oh|MOVING|GET BACK|GET BACK FROM THE WIRE|BANGALORE|HALL CLEAR|DOOR|THE DOOR|CHARGE ON|BREACHING|STAND BY|COPS|THEYRE HERE=they're here|THEYRE COMING IN=they're coming in`;
const seen=new Set(),phrases=[];
for(const c of (clauses+'|'+world).split('|')){const [key,say]=c.split('=');if(!seen.has(key)){seen.add(key);phrases.push({key,say:say||key});}}
fs.writeFileSync(path.join(out,'phrases.json'),JSON.stringify(phrases.map(p=>p.say)));
const ps=`Add-Type -AssemblyName System.Speech
$ErrorActionPreference = 'Stop'
$folder = Join-Path $PSScriptRoot 'assets/radio'
$phrases = Get-Content -Raw -LiteralPath (Join-Path $folder 'phrases.json') | ConvertFrom-Json
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
$voices = @('Microsoft David Desktop','Microsoft Zira Desktop')
for ($v=0; $v -lt $voices.Count; $v++) {
 $s.SelectVoice($voices[$v]); $s.Rate = 1
 for ($i=0; $i -lt $phrases.Count; $i++) {
  $file = Join-Path $folder ('clip-'+$v+'-'+$i+'.wav')
  $s.SetOutputToWaveFile($file,$format)
  $s.Speak($phrases[$i].ToLowerInvariant())
  $s.SetOutputToNull()
 }
}
$s.Dispose()
`;
const script=path.join(__dirname,'build-radio-voices.ps1');fs.writeFileSync(script,ps);
cp.execFileSync('powershell.exe',['-NoProfile','-File',script],{stdio:'inherit'});
const manifest={source:'Windows System.Speech offline synthesis; no human recordings or imitated people.',sampleRate:16000,phrases:Object.fromEntries(phrases.map((p,i)=>[p.key,i])),voices:[]};
for(let v=0;v<2;v++){
 const chunks=[],ranges=[];let length=0;
 for(let i=0;i<phrases.length;i++){
  const file=path.join(out,`clip-${v}-${i}.wav`),b=fs.readFileSync(file);let data;
  for(let k=12;k+8<=b.length;){const n=b.readUInt32LE(k+4);if(b.toString('ascii',k,k+4)==='data'){data=b.subarray(k+8,k+8+n);break;}k+=8+n+(n%2);}
  if(!data)throw Error('Missing PCM '+file);
  let first=0,last=data.length/2-1;while(first<last&&Math.abs(data.readInt16LE(first*2))<180)first++;while(last>first&&Math.abs(data.readInt16LE(last*2))<180)last--;
  first=Math.max(0,first-160);last=Math.min(data.length/2,last+320);
  data=Buffer.from(data.subarray(first*2,last*2));
  for(let k=0;k<Math.min(64,data.length/4);k++){data.writeInt16LE(Math.round(data.readInt16LE(k*2)*k/64),k*2);const j=data.length-2-k*2;data.writeInt16LE(Math.round(data.readInt16LE(j)*k/64),j);}
  ranges.push([length,length+data.length/2]);length+=data.length/2;chunks.push(data);fs.unlinkSync(file);
 }
 const pcm=Buffer.concat(chunks),head=Buffer.alloc(44);head.write('RIFF');head.writeUInt32LE(pcm.length+36,4);head.write('WAVEfmt ',8);head.writeUInt32LE(16,16);head.writeUInt16LE(1,20);head.writeUInt16LE(1,22);head.writeUInt32LE(16000,24);head.writeUInt32LE(32000,28);head.writeUInt16LE(2,32);head.writeUInt16LE(16,34);head.write('data',36);head.writeUInt32LE(pcm.length,40);
 const file=`voice-${v}.wav`;fs.writeFileSync(path.join(out,file),Buffer.concat([head,pcm]));manifest.voices.push({file,sourceRate:16000,sex:['male','female'][v],ranges});
 console.log(file+': '+(pcm.length/1e6).toFixed(2)+' MB');
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest));
console.log(phrases.length+' phrases, the radio and the world, in two offline voices');
