/* GENERATED from src/radio-voice.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cinderline radio voice — synthesised speech, and then the radio it comes out of.

   Every other sound in this game is generated from an explicit parameter set rather than
   recorded, and voice is no exception: there are no samples here, no recorded words, no
   licence obligations and no voice actors. What there is, is a formant synthesiser.

   How it works, in the order the signal travels:

   1. TEXT to PHONEMES. Radio traffic has a closed vocabulary — procedure words, the phonetic
      alphabet, numbers, and a couple of hundred military nouns — so pronunciation comes from
      a dictionary rather than from letter-to-sound rules, which is both more accurate and far
      smaller. Anything not in the dictionary (a surname, a map name) falls through to a rule
      set that is deliberately crude; it only has to be plausible through a radio.

   2. PHONEMES to FRAMES. A phoneme is not a sound, it is a target. Real speech spends most of
      its time in transit between targets, so each phone contributes a target and the frames
      between targets are interpolated — which is what coarticulation is, and it is most of
      the difference between speech and a sequence of noises. Stops get a real closure: the
      vocal tract shuts, there is silence, then a burst.

   3. FRAMES to SOUND. A Klatt-style cascade: a glottal pulse train with jitter and shimmer
      drives four resonators; frication and aspiration enter through their own path so that an
      /s/ is noise at the teeth rather than noise at the larynx. Pitch follows a phrase
      contour — declination across the phrase, a rise on a question, a hard fall on the last
      stressed syllable — and rises with the speaker's stress.

   4. SOUND to RADIO. The channel is the point. A combat net is a 300-3400 Hz passband, a
      compander that lifts every quiet consonant to the same level as the vowels, a transmit
      chain driven hard enough to clip, hiss whose level depends on the link, and the
      punctuation of the medium: the click of a pressel switch, the tail of squelch closing,
      and on a bad link, dropouts and fading that eat whole syllables. Voice carried by a
      relay is worse than voice carried direct, because it has been through the chain twice.

   None of the acoustic numbers are measured from a particular radio or a particular person.
   The formant frequencies are the textbook adult male vowel positions, everything else is a
   parameter chosen to sound plausible, and this is a synthesiser, not a voice recording. */
(function(root){
'use strict';
const TAU=Math.PI*2,clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ------------------------------------------------------------------ primitives */
function mulberry32(a     ){a|=0;return function(){a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function peak(b     ){let m=0;for(let i=0;i<b.length;i++){const v=Math.abs(b[i]);if(v>m)m=v;}return m;}
function norm(b     ,to     ){const m=peak(b);if(m>1e-9){const g=(to===undefined?1:to)/m;for(let i=0;i<b.length;i++)b[i]*=g;}return b;}

/* Loudness, not peak. Normalising a transmission to a peak of 0.9 sets its level from its single
   loudest plosive, which is why the old voice measured "full scale" and was still inaudible
   under a firefight: its average was a fifth of that. This measures the RMS of the part that is
   actually above the noise floor, scales to a target, and soft-limits whatever that pushes over
   one — which is exactly what a radio's own limiter does anyway. */
function loudness(b     ,target     ,sr     ){
 /* Measured in twenty-millisecond blocks, and the level taken from the LOUD blocks rather than
    from the mean. Taking the mean over the whole transmission counts the gaps between words,
    which is most of a sentence, and lands the voice about eight decibels quieter than intended.
    The seventieth percentile of speaking blocks is close to what a listener calls "the level
    this man is talking at". */
 const block=Math.max(32,Math.round((sr||16000)*.02));
 const levels=[];
 for(let i=0;i+block<=b.length;i+=block){
  let sum=0;
  for(let j=0;j<block;j++){const v=b[i+j];sum+=v*v;}
  levels.push(Math.sqrt(sum/block));
 }
 if(!levels.length)return b;
 const loud=levels.slice().sort((x,y)=>x-y);
 const floor=loud[Math.floor(loud.length*.15)]||0;
 const speaking=levels.filter(v=>v>Math.max(floor*2.2,1e-5)).sort((x,y)=>x-y);
 const level=speaking.length?speaking[Math.floor(speaking.length*.7)]:loud[loud.length-1];
 if(!level||level<1e-6)return b;
 const g=Math.min(14,(target===undefined?.22:target)/level);
 for(let i=0;i<b.length;i++){
  const v=b[i]*g;
  b[i]=Math.abs(v)>.78?Math.sign(v)*(.78+.22*Math.tanh((Math.abs(v)-.78)/.22)):v;
 }
 return b;
}

/* Klatt resonator: one pole pair, coefficients recomputed whenever the target moves. */
function resonator(){
 return{a1:0,a2:0,b0:1,y1:0,y2:0,
  set(f     ,bw     ,sr     ){const r=Math.exp(-Math.PI*bw/sr),th=TAU*Math.min(f,sr*.48)/sr;
   this.a1=2*r*Math.cos(th);this.a2=-r*r;this.b0=1-this.a1-this.a2;},
  run(x     ){const y=this.b0*x+this.a1*this.y1+this.a2*this.y2;this.y2=this.y1;this.y1=y;return y;}};
}
/* Anti-resonance, for nasals: a zero pair where the nasal cavity cancels energy. */
function antiresonator(){
 return{b0:1,b1:0,b2:0,x1:0,x2:0,
  set(f     ,bw     ,sr     ){const r=Math.exp(-Math.PI*bw/sr),th=TAU*Math.min(f,sr*.48)/sr;
   const a1=2*r*Math.cos(th),a2=-r*r;this.b0=1/(1-a1-a2);this.b1=-a1*this.b0;this.b2=-a2*this.b0;},
  run(x     ){const y=this.b0*x+this.b1*this.x1+this.b2*this.x2;this.x2=this.x1;this.x1=x;return y;}};
}
function onepole(){return{y:0,run(x     ,a     ){this.y+=a*(x-this.y);return this.y;}};}

/* ------------------------------------------------------------------ phone inventory

   f: formant targets. bw: bandwidths. dur: nominal duration in ms at normal rate.
   type: vowel | stop | fric | nasal | approx | aspirate | silence.
   voiced: whether the glottis is running. Stops carry a `burst` centre frequency and a
   `locus`, which is where F2 points during the transition into and out of the closure —
   the locus is why /b/, /d/ and /g/ are distinguishable at all, since the burst itself is
   two milliseconds long. */
const PH     ={
 IY:{type:'vowel',f:[270,2290,3010,3300],bw:[60,90,150],dur:110},
 IH:{type:'vowel',f:[390,1990,2550,3300],bw:[60,90,150],dur:80},
 EH:{type:'vowel',f:[530,1840,2480,3300],bw:[70,100,160],dur:95},
 AE:{type:'vowel',f:[660,1720,2410,3300],bw:[80,110,170],dur:120},
 AA:{type:'vowel',f:[730,1090,2440,3300],bw:[90,110,170],dur:120},
 AO:{type:'vowel',f:[570,840,2410,3300],bw:[80,100,170],dur:115},
 UH:{type:'vowel',f:[440,1020,2240,3300],bw:[70,100,160],dur:75},
 UW:{type:'vowel',f:[300,870,2240,3300],bw:[60,90,150],dur:105},
 AH:{type:'vowel',f:[640,1190,2390,3300],bw:[80,110,170],dur:85},
 AX:{type:'vowel',f:[500,1400,2400,3300],bw:[80,110,170],dur:55},   // schwa
 ER:{type:'vowel',f:[490,1350,1690,3300],bw:[70,100,120],dur:110},
 EY:{type:'vowel',f:[440,2040,2620,3300],bw:[70,100,160],dur:130,glide:'IY'},
 AY:{type:'vowel',f:[730,1090,2440,3300],bw:[90,110,170],dur:140,glide:'IY'},
 AW:{type:'vowel',f:[730,1090,2440,3300],bw:[90,110,170],dur:140,glide:'UW'},
 OW:{type:'vowel',f:[540,900,2400,3300],bw:[80,100,170],dur:130,glide:'UW'},
 OY:{type:'vowel',f:[570,840,2410,3300],bw:[80,100,170],dur:145,glide:'IY'},

 P:{type:'stop',voiced:false,burst:900,locus:800,f:[400,1000,2200,3300],dur:75,aspirate:38},
 B:{type:'stop',voiced:true,burst:700,locus:800,f:[300,900,2100,3300],dur:60,aspirate:6},
 T:{type:'stop',voiced:false,burst:4200,locus:1750,f:[400,1700,2600,3300],dur:72,aspirate:40},
 D:{type:'stop',voiced:true,burst:3400,locus:1750,f:[300,1700,2600,3300],dur:58,aspirate:7},
 K:{type:'stop',voiced:false,burst:2300,locus:1900,f:[400,1900,2500,3300],dur:78,aspirate:44},
 G:{type:'stop',voiced:true,burst:2000,locus:1900,f:[300,1900,2400,3300],dur:60,aspirate:8},

 F :{type:'fric',voiced:false,noise:[1400,.6],f:[400,1100,2200,3300],dur:90,amp:.17},
 V :{type:'fric',voiced:true ,noise:[1400,.6],f:[300,1100,2200,3300],dur:65,amp:.12},
 TH:{type:'fric',voiced:false,noise:[2600,.5],f:[400,1600,2500,3300],dur:85,amp:.13},
 DH:{type:'fric',voiced:true ,noise:[2600,.5],f:[300,1600,2500,3300],dur:55,amp:.1},
 S :{type:'fric',voiced:false,noise:[5600,1.4],f:[400,1700,2600,3300],dur:110,amp:.55},
 Z :{type:'fric',voiced:true ,noise:[5000,1.4],f:[300,1700,2600,3300],dur:80,amp:.36},
 SH:{type:'fric',voiced:false,noise:[2900,1.1],f:[400,1900,2500,3300],dur:115,amp:.6},
 ZH:{type:'fric',voiced:true ,noise:[2700,1.1],f:[300,1900,2500,3300],dur:80,amp:.4},
 HH:{type:'aspirate',voiced:false,f:[500,1400,2400,3300],dur:60,amp:.2},

 CH:{type:'affricate',stop:'T',fric:'SH',dur:130},
 JH:{type:'affricate',stop:'D',fric:'ZH',dur:110},

 M :{type:'nasal',voiced:true,f:[280,1100,2300,3300],zero:1000,dur:80},
 N :{type:'nasal',voiced:true,f:[280,1500,2500,3300],zero:1600,dur:75},
 NG:{type:'nasal',voiced:true,f:[280,2000,2600,3300],zero:2000,dur:80},

 L :{type:'approx',voiced:true,f:[400,1200,2600,3300],dur:70},
 R :{type:'approx',voiced:true,f:[350,1100,1600,3300],dur:75},
 W :{type:'approx',voiced:true,f:[300,700,2200,3300],dur:65},
 Y :{type:'approx',voiced:true,f:[280,2200,3000,3300],dur:60},
 _ :{type:'silence',dur:120}                                     // pause
};

/* ------------------------------------------------------------------ pronunciation

   A closed dictionary for the vocabulary a combat net actually uses. Written by hand because
   the alternative — English letter-to-sound rules — is larger than this whole file and gets
   "niner", "sierra" and half the surnames wrong anyway. */
const LEX     ={
 // Phonetic alphabet
 alfa:'AE L F AX',alpha:'AE L F AX',bravo:'B R AA V OW',charlie:'CH AA R L IY',
 delta:'D EH L T AX',echo:'EH K OW',foxtrot:'F AA K S T R AA T',golf:'G AA L F',
 hotel:'HH OW T EH L',india:'IH N D IY AX',juliet:'JH UW L IY EH T',kilo:'K IY L OW',
 lima:'L IY M AX',mike:'M AY K',november:'N OW V EH M B ER',oscar:'AA S K ER',
 papa:'P AX P AA',quebec:'K EH B EH K',romeo:'R OW M IY OW',sierra:'S IY EH R AX',
 tango:'T AE NG G OW',uniform:'Y UW N IH F AO R M',victor:'V IH K T ER',
 whiskey:'W IH S K IY',xray:'EH K S R EY',yankee:'Y AE NG K IY',zulu:'Z UW L UW',
 kestrel:'K EH S T R AX L',basilisk:'B AE Z IH L IH S K',hawk:'HH AO K',
 // Numbers, in the form they are actually spoken on a net
 zero:'Z IY R OW',one:'W AH N',two:'T UW',three:'TH R IY',four:'F AO R',five:'F AY V',
 six:'S IH K S',seven:'S EH V AX N',eight:'EY T',nine:'N AY N',niner:'N AY N ER',
 ten:'T EH N',hundred:'HH AH N D R AX D',thousand:'TH AW Z AX N D',
 // Procedure
 over:'OW V ER',out:'AW T',roger:'R AA JH ER',wilco:'W IH L K OW',copy:'K AA P IY',
 say:'S EY',again:'AX G EH N',standby:'S T AE N D B AY',break:'B R EY K',
 this:'DH IH S',is:'IH Z',message:'M EH S IH JH',follows:'F AA L OW Z',
 negative:'N EH G AX T IH V',affirmative:'AX F ER M AX T IH V',correction:'K ER EH K SH AX N',
 acknowledge:'AE K N AA L IH JH',how:'HH AW',read:'R IY D',
 // Contact and situation
 contact:'K AA N T AE K T',enemy:'EH N AX M IY',infantry:'IH N F AX N T R IY',
 armour:'AA R M ER',armor:'AA R M ER',vehicle:'V IY HH IH K AX L',truck:'T R AH K',
 tank:'T AE NG K',squad:'S K W AA D',section:'S EH K SH AX N',platoon:'P L AX T UW N',
 strength:'S T R EH NG TH',bearing:'B EH R IH NG',range:'R EY N JH',
 metres:'M IY T ER Z',meters:'M IY T ER Z',grid:'G R IH D',position:'P AX Z IH SH AX N',
 north:'N AO R TH',south:'S AW TH',east:'IY S T',west:'W EH S T',
 // Orders and states
 move:'M UW V',moving:'M UW V IH NG',hold:'HH OW L D',holding:'HH OW L D IH NG',
 advance:'AX D V AE N S',advancing:'AX D V AE N S IH NG',withdraw:'W IH DH D R AO',
 withdrawing:'W IH DH D R AO IH NG',suppress:'S AX P R EH S',suppressing:'S AX P R EH S IH NG',
 flank:'F L AE NG K',flanking:'F L AE NG K IH NG',assault:'AX S AO L T',
 secure:'S IH K Y UH R',defend:'D IH F EH N D',rally:'R AE L IY',
 engaged:'EH N G EY JH D',engaging:'EH N G EY JH IH NG',pinned:'P IH N D',
 clear:'K L IH R',ready:'R EH D IY',set:'S EH T',
 // Logistics and casualties
 ammunition:'AE M Y UW N IH SH AX N',ammo:'AE M OW',low:'L OW',black:'B L AE K',
 resupply:'R IY S AX P L AY',request:'R IH K W EH S T',need:'N IY D',
 casualty:'K AE ZH UW AX L T IY',casualties:'K AE ZH UW AX L T IY Z',
 wounded:'W UW N D IH D',down:'D AW N',medic:'M EH D IH K',man:'M AE N',
 // Fire support
 fire:'F AY ER',mission:'M IH SH AX N',artillery:'AA R T IH L ER IY',
 mortar:'M AO R T ER',air:'EH R',support:'S AX P AO R T',splash:'S P L AE SH',
 shot:'SH AA T',rounds:'R AW N D Z',target:'T AA R G IH T',adjust:'AX JH AH S T',
 left:'L EH F T',right:'R AY T',add:'AE D',drop:'D R AA P',danger:'D EY N JH ER',
 close:'K L OW S',repeat:'R IY P IY T',effect:'IH F EH K T',inbound:'IH N B AW N D',
 // Small words
 the:'DH AX',a:'AX',to:'T UW',at:'AE T',on:'AA N',in:'IH N',of:'AH V',and:'AX N D',
 we:'W IY',are:'AA R',i:'AY',my:'M AY',
 no:'N OW',yes:'Y EH S',now:'N AW',all:'AO L',from:'F R AH M',have:'HH AE V',
 lost:'L AO S T',taking:'T EY K IH NG',good:'G UH D',bad:'B AE D',
 sector:'S EH K T ER',building:'B IH L D IH NG',street:'S T R IY T',relay:'R IY L EY',
 leader:'L IY D ER',command:'K AX M AE N D',sunray:'S AH N R EY',
 // Police (Living 1, police.js and dispatch.js): the car's callsign, the dispatcher, the ten words a patrol net lives on
 adam:'EY D AX M',lincoln:'L IH NG K AX N',dispatch:'D IH S P AE CH',officer:'AO F IH S ER',officers:'AO F IH S ER Z',
 assistance:'AX S IH S T AX N S',needs:'N IY D Z',shots:'SH AA T S',fired:'F AY ER D',code:'K OW D',
 en:'AA N',route:'R UW T',scene:'S IY N',show:'SH OW',me:'M IY',arrived:'AX R AY V D',
 aim:'EY M',head:'HH EH D',body:'B AA D IY',stopping:'S T AA P IH NG',them:'DH EH M',they:'DH EY',
 units:'Y UW N IH T S',unit:'Y UW N IH T',be:'B IY',advised:'AE D V AY Z D',subject:'S AH B JH EH K T',
 subjects:'S AH B JH EH K T S',suspect:'S AH S P EH K T',bitten:'B IH T AX N',bite:'B AY T',biting:'B AY T IH NG',
 taser:'T EY Z ER',deployed:'D IH P L OY D',backup:'B AE K AH P',perimeter:'P ER IH M AX T ER',staging:'S T EY JH IH NG',
 sergeant:'S AA R JH AX N T',ambulance:'AE M B Y AX L AX N S',welfare:'W EH L F EH R',check:'CH EH K',
 not:'N AA T',dont:'D OW N T',go:'G OW',up:'AH P',getting:'G EH T IH NG',more:'M AO R',coming:'K AH M IH NG',
 mutual:'M Y UW CH UW AX L',aid:'EY D',responding:'R IH S P AA N D IH NG',call:'K AO L',
 house:'HH AW S',people:'P IY P AX L',inside:'IH N S AY D',attacked:'AX T AE K T',attacking:'AX T AE K IH NG'
};

/* Fallback. Crude by design: it exists so an unknown surname produces something sayable. */
const RULES     =[
 [/^tion/,'SH AX N'],[/^ch/,'CH'],[/^sh/,'SH'],[/^th/,'TH'],[/^ph/,'F'],[/^ck/,'K'],
 [/^qu/,'K W'],[/^ng/,'NG'],[/^ee|^ea/,'IY'],[/^oo/,'UW'],[/^ou|^ow/,'AW'],
 [/^ai|^ay/,'EY'],[/^oa/,'OW'],[/^ie/,'IY'],[/^igh/,'AY'],[/^wh/,'W'],
 [/^a/,'AE'],[/^b/,'B'],[/^c/,'K'],[/^d/,'D'],[/^e/,'EH'],[/^f/,'F'],[/^g/,'G'],
 [/^h/,'HH'],[/^i/,'IH'],[/^j/,'JH'],[/^k/,'K'],[/^l/,'L'],[/^m/,'M'],[/^n/,'N'],
 [/^o/,'AA'],[/^p/,'P'],[/^r/,'R'],[/^s/,'S'],[/^t/,'T'],[/^u/,'AH'],[/^v/,'V'],
 [/^w/,'W'],[/^x/,'K S'],[/^y/,'Y'],[/^z/,'Z']
];
function spell(word     ){
 let rest=word.toLowerCase().replace(/[^a-z]/g,''),out=[];
 while(rest.length){
  let matched=false;
  for(const [re,ph] of RULES){const m=rest.match(re);if(m){out.push(...ph.split(' '));rest=rest.slice(m[0].length);matched=true;break;}}
  if(!matched)rest=rest.slice(1);
 }
 // A trailing silent e is not a vowel.
 if(/e$/.test(word.toLowerCase())&&out.length>2&&out[out.length-1]==='EH')out.pop();
 // English doubles letters, not sounds: "Bennett" has one N and one T.
 return out.filter((p,i)=>p!==out[i-1]);
}

function wordPhones(word     ){
 const key=word.toLowerCase().replace(/[^a-z0-9]/g,'');
 if(!key)return[];
 if(LEX[key])return LEX[key].split(' ');
 if(/^\d+$/.test(key))return key.split('').flatMap((d     )=>LEX[['zero','one','two','three','four','five','six','seven','eight','niner'][+d]].split(' '));
 return spell(key);
}

/* Text to a phone stream, with stress and pause marks. Capitalised words are read as
   callsigns — emphasised, and slightly slower — which is how they are actually said. */
function phonemes(text     ){
 const out=[];
 const tokens=String(text).split(/(\s+|[,.;:!?—-]+)/).filter(t=>t&&!/^\s+$/.test(t));
 for(const token of tokens){
  if(/^[,.;:!?—-]+$/.test(token)){out.push({phone:'_',stress:0,pause:/[.!?]/.test(token)?1:.5});continue;}
  const emphatic=/^[A-Z0-9]{2,}$/.test(token);
  const phones=wordPhones(token);
  let vowelIndex=0;
  for(const p of phones){
   if(!PH[p])continue;
   const vowel=PH[p].type==='vowel';
   // First vowel of the word carries the lexical stress; good enough for radio English.
   out.push({phone:p,stress:vowel&&vowelIndex++===0?(emphatic?1:.6):0,emphatic});
  }
  out.push({phone:'_',stress:0,pause:emphatic?.28:.14});          // inter-word gap
 }
 while(out.length&&out[out.length-1].phone==='_')out.pop();
 return out;
}

/* ------------------------------------------------------------------ voices

   A voice is a vocal tract length (which scales every formant), a pitch, how much the pitch
   moves, a speaking rate and how rough the glottis is. Derived from an id so the same man
   always sounds like himself. */
function voiceFor(id     ,opt      ){
 opt=opt||{};
 const r=mulberry32(hash('voice:'+id));
 const female=opt.female||false;
 const base=female?192:108;
 return{
  id:String(id),
  f0:base*(.86+r()*.3),
  range:.5+r()*.9,                    // how much the pitch moves across a phrase
  scale:(female?1.16:1)*(.94+r()*.13),// formant scaling: vocal tract length
  rate:.9+r()*.28,                    // speaking rate multiplier
  rough:.15+r()*.4,                   // jitter and shimmer
  breath:.1+r()*.35,
  clipped:r()<.4                      // some people bark; some do not
 };
}

/* ------------------------------------------------------------------ frames */

const FRAME=.005;   // seconds per control frame

function target(phone     ){
 const p=PH[phone];
 if(!p)return null;
 if(p.type==='affricate')return target(p.stop);
 return p;
}

/* Build the control track: one frame every 5 ms, with formants interpolated between phone
   targets. Everything downstream reads only this. */
function buildFrames(phones     ,voice     ,opt     ){
 opt=opt||{};
 /* 1.15 is the procedural pace: voice procedure is deliberate, but not as deliberate as the
    phone durations on their own produce. Stress speeds people up further. */
 const rate=voice.rate*1.15*(opt.rate||1)*(1+(opt.stress||0)*.22);
 const frames       =[];
 let f=[500,1400,2400,3300],bw=[80,110,170];
 const push=(n     ,fill     )=>{for(let i=0;i<n;i++)frames.push(fill(i/Math.max(1,n-1)));};

 for(let index=0;index<phones.length;index++){
  const item=phones[index],p=PH[item.phone];
  if(!p)continue;
  const next=phones[index+1]&&target(phones[index+1].phone);
  const previous=phones[index-1]&&target(phones[index-1].phone);
  if(p.type==='silence'){
   const n=Math.max(1,Math.round((p.dur*(item.pause||.4))/1000/FRAME/rate));
   push(n,()=>({f:f.slice(),bw:bw.slice(),voice:0,asp:0,fric:0,silent:true}));
   continue;
  }
  if(p.type==='affricate'){
   phones.splice(index+1,0,{phone:p.stop,stress:item.stress},{phone:p.fric,stress:0});
   continue;
  }
  const dur=p.dur*(1+item.stress*.25)/1000/rate;
  const n=Math.max(2,Math.round(dur/FRAME));

  if(p.type==='stop'){
   // Closure: the tract is shut, F2 is pulled to the locus, and there is silence.
   const hold=Math.max(1,Math.round(n*.45));
   const shut=[f[0]*.55,p.locus,p.f[2],p.f[3]];
   push(hold,(t     )=>({
    f:f.map((v,i)=>v+(shut[i]-v)*t),bw:[120,140,200],
    voice:p.voiced?.12*(1-t):0,asp:0,fric:0,silent:!p.voiced}));
   f=shut.slice();
   // Burst: a few milliseconds of noise at the place of articulation.
   const burstFrames=Math.max(1,Math.round(.008/FRAME));
   push(burstFrames,()=>({f:f.slice(),bw:[200,180,240],voice:0,asp:0,
    fric:{centre:p.burst,q:1.1,amp:.5},silent:false}));
   // Aspiration: the gap before voicing resumes, which is what makes /p/ not /b/.
   const aspFrames=Math.max(0,Math.round((p.aspirate/1000)/FRAME/rate));
   // A pause has no formant target, so a stop before one relaxes toward where it already is.
   const to=next&&next.f?next.f:f;
   push(aspFrames,(t     )=>({f:f.map((v,i)=>v+((to[i]||v)-v)*t*.7),bw:[150,160,220],
    voice:0,asp:.32,fric:0,silent:false}));
   f=f.map((v,i)=>v+((to[i]||v)-v)*.7);
   continue;
  }
  const to=p.f;
  const startF=f.slice();
  push(n,(t     )=>{
   // Formants slide from wherever the last phone left them to this phone's target, and a
   // diphthong keeps sliding, to its glide target, for the second half.
   let aim=to;
   if(p.glide&&t>.45){const g=PH[p.glide].f,k=(t-.45)/.55;aim=to.map((v     ,i     )=>v+(g[i]-v)*k);}
   const cur=startF.map((v,i)=>v+((aim[i]||v)-v)*Math.min(1,t*1.8));
   const frame     ={f:cur,bw:(p.bw||bw).slice(),voice:0,asp:0,fric:0,silent:false};
   if(p.type==='vowel'){frame.voice=1;}
   else if(p.type==='approx'){frame.voice=.85;}
   else if(p.type==='nasal'){frame.voice=.75;frame.zero=p.zero;frame.bw=[200,200,240];}
   else if(p.type==='fric'){frame.voice=p.voiced?.35:0;frame.fric={centre:p.noise[0],q:p.noise[1],amp:p.amp};}
   else if(p.type==='aspirate'){frame.asp=p.amp;}
   return frame;
  });
  f=(p.glide?PH[p.glide].f:to).slice();
  bw=(p.bw||bw).slice();
 }
 return frames;
}

/* ------------------------------------------------------------------ synthesis */

function renderSpeech(text     ,opt     ){
 opt=opt||{};
 if(!opt.formantOnly&&root.CinderVoiceBank?.ready)return root.CinderVoiceBank.render(text,opt,renderSpeech);
 const sr=opt.sampleRate||48000;
 const voice=opt.voice||voiceFor(opt.id||'default',opt);
 const phones=phonemes(text);
 const frames=buildFrames(phones,voice,opt);
 if(!frames.length)return new Float32Array(0);
 const perFrame=Math.round(FRAME*sr),n=frames.length*perFrame;
 const out=new Float32Array(n);
 const rnd=mulberry32(hash(text)+ (opt.seed||0));

 const R=[resonator(),resonator(),resonator(),resonator()];
 const nasal=antiresonator(),fricRes=resonator(),fricRes2=resonator();
 let period=sr/voice.f0,phase=period,shimmer=1;
 const stress=clamp(opt.stress||0,0,1);
 /* Pitch: a phrase starts high and declines; the speaker's stress lifts the whole phrase and
    widens the movement; the last stressed frames fall hard, which is what makes a statement
    sound finished rather than interrupted. */
 const f0Base=voice.f0*(1+stress*.28);
 let sample=0;
 for(let fi=0;fi<frames.length;fi++){
  const fr=frames[fi],u=fi/frames.length;
  const declination=1.13-u*.3;
  const terminal=u>.86?1-(u-.86)*1.1:1;
  const f0=f0Base*declination*terminal*(1+voice.range*.06*Math.sin(u*9.1));
  // Vocal tract length scales every formant together: it is most of why one man does not
  // sound like another saying the same word.
  for(let i=0;i<4;i++)R[i].set((fr.f[i]||3300)*voice.scale,(fr.bw&&fr.bw[i])||(i?150:90),sr);
  if(fr.zero)nasal.set(fr.zero,300,sr);
  if(fr.fric){fricRes.set(fr.fric.centre,fr.fric.centre/Math.max(.3,fr.fric.q),sr);
   fricRes2.set(fr.fric.centre*1.6,fr.fric.centre,sr);}
  for(let k=0;k<perFrame;k++,sample++){
   let source=0;
   if(fr.voice>0){
    // Glottal pulse train with jitter (period) and shimmer (amplitude).
    if(phase>=period){
     phase-=period;
     shimmer=1+(rnd()*2-1)*voice.rough*.28;
     period=sr/Math.max(50,f0*(1+(rnd()*2-1)*voice.rough*.022));
    }
    phase++;
    const x=phase/period;
    // Asymmetric pulse: slow open phase, fast closure. The closure is what has the energy.
    source=(x<.42?.5-.5*Math.cos(Math.PI*x/.42):-Math.exp(-(x-.42)*9)*.85)*shimmer*fr.voice;
    // A pressed, barking delivery is a harder glottal closure, not a louder one.
    if(voice.clipped)source=Math.tanh(source*2.1)*.62;
    source+= (rnd()*2-1)*voice.breath*.05*fr.voice;               // breathiness
   }
   let y=0;
   if(fr.voice>0){
    let v=source;
    if(fr.zero)v=nasal.run(v);
    for(let i=0;i<4;i++)v=R[i].run(v);
    y+=v;
   }
   if(fr.asp>0){
    let a=(rnd()*2-1)*fr.asp;
    a=R[0].run(a)*.35+R[1].run(a)*.5;
    y+=a;
   }
   if(fr.fric){
    const nz=(rnd()*2-1)*fr.fric.amp;
    y+=(fricRes.run(nz)+fricRes2.run(nz)*.5)*1.6;
   }
   out[sample]=y;
  }
 }
 // Radiation: first difference, which is the 6 dB/octave lift real lips apply.
 for(let i=out.length-1;i>0;i--)out[i]=out[i]-out[i-1]*.94;
 return norm(out,.8);
}

/* ------------------------------------------------------------------ the radio

   `quality` 0..1. 1 is a strong direct link; a relay sits around .5; below about .25 the
   traffic is losing whole syllables and the listener is asking for a repeat. */
function radioChannel(input     ,opt     ){
 opt=opt||{};
 const sr=opt.sampleRate||48000;
 const quality=clamp(opt.quality===undefined?.8:opt.quality,0,1);
 const rnd=mulberry32((opt.seed||7)*2654435761);
 const click=opt.click===false?0:1;
 const pre=Math.round(sr*.09*click),post=Math.round(sr*.16*click);
 const n=input.length+pre+post;
 const out=new Float32Array(n);
 for(let i=0;i<input.length;i++)out[pre+i]=input[i];
 /* (7.316) a datalink's modem feeds the set's data port, past the speech processing: no compander, no clipper */
 const data=opt.channel==='datalink';

 /* Companding: a radio's limiter drags quiet parts up so that consonants survive. This is
    most of why radio voice sounds the way it does, far more than the bandwidth does. */
 const attack=Math.exp(-1/(sr*.002)),release=Math.exp(-1/(sr*.12));
 let env=0;
 for(let i=0;i<(data?0:n);i++){
  const a=Math.abs(out[i]);
  env=a>env?a+(env-a)*attack:a+(env-a)*release;
  const gain=env>.002?Math.min(9,.38/env):1;
  out[i]*=1+(gain-1)*(.7+quality*.2);
 }
 // Passband. Two poles each side, applied twice for a steeper skirt, on a worse link the
 // passband is narrower still.
 const aviation=opt.channel==='aviation',intercom=opt.channel==='intercom';
 const low=(intercom?180:aviation?350:300)+(1-quality)*280,high=(intercom?4200:aviation?2850:3400)-(1-quality)*1100;
 biquad(out,bq('hp',low,.8,sr),2);
 biquad(out,bq('lp',high,.8,sr),2);
 // A sharp peak around 2 kHz: the transducer in a handset is not flat and never was.
 biquad(out,bq('peak',2100,1.1,sr,6),1);
 biquad(out,bq('peak',700,.9,sr,-4),1);

 // Transmit clipping.
 const drive=1.6+(1-quality)*2.4;
 if(!data)for(let i=0;i<n;i++)out[i]=Math.tanh(out[i]*drive)/Math.tanh(drive);
 /* Splatter filter. A speech clipper generates products across the whole spectrum, and every
    real transmitter puts a filter after it, because those products are what would otherwise
    land in the adjacent channel. Without it the clipper hands back the low end the passband
    just removed, and a bad link comes out WIDER than a good one, which is backwards. */
 biquad(out,bq('hp',low,.8,sr),1);
 biquad(out,bq('lp',high,.8,sr),1);

 /* Dropouts. A weak link loses fragments; a relayed one fades in slow cycles as well. The
    dropout rate is what actually communicates "bad link" to a listener — hiss alone just
    sounds like a mix problem. */
 if(quality<.85){
  const chance=(1-quality)*.11;
  let i=pre;
  while(i<n-post){
   if(rnd()<chance){
    const len=Math.round(sr*(.02+rnd()*.13));
    for(let k=0;k<len&&i+k<n;k++){
     const w=Math.min(1,Math.min(k,len-k)/(sr*.004));
     out[i+k]*=1-w*(.75+rnd()*.25);
    }
    i+=len;
   }
   i+=Math.round(sr*.02);
  }
 }
 if(opt.relay){
  // Fading: a slow amplitude cycle, plus a second, weaker copy of the whole transmission
  // arriving a few milliseconds late, because it has been retransmitted.
  const delay=Math.round(sr*.004);
  for(let i=n-1;i>=delay;i--)out[i]+=out[i-delay]*.35;
  for(let i=0;i<n;i++)out[i]*=.75+.25*Math.sin(i/sr*TAU*1.7);
 }

 // Hiss, and the noise floor opening and closing with the squelch.
 const hiss=(1-quality)*(aviation?.11:.085)+(aviation?.014:.006);
 const noise=new Float32Array(n);
 for(let i=0;i<n;i++)noise[i]=(rnd()*2-1);
 biquad(noise,bq('hp',900,.7,sr),1);
 biquad(noise,bq('lp',3600,.7,sr),1);
 for(let i=0;i<n;i++){
  const open=i<pre?Math.min(1,i/(sr*.01)):i>n-post?Math.max(0,1-(i-(n-post))/(sr*.09)):1;
  out[i]+=noise[i]*hiss*open;
  // AM aircraft reception fades with the carrier; ground FM is quieter until it breaks up.
  if(aviation)out[i]*=.92+.08*Math.sin(i/sr*TAU*47);
 }
 if(click){
  // Pressel: a short transient at key-down, and the squelch tail at key-up.
  for(let i=0;i<Math.round(sr*.012);i++){
   const e=Math.exp(-i/(sr*.0022));
   out[i]+=(rnd()*2-1)*.20*e;
  }
  const tailAt=n-post;
  for(let i=0;i<post;i++){
   const e=Math.exp(-i/(sr*.03));
   /* The squelch tail is the receiver's noise blanker opening as the carrier drops, so a weak
      link's tail is noisier than a good one's. Kept at strength: it is the pressel at key-DOWN
      that was drowning the voice, not this. */
   out[tailAt+i]+=(rnd()*2-1)*.19*e*(1-quality*.55);
  }
 }
 /* Loudness-normalised, with the peak held down by the soft limiter inside `loudness`. A
    transmission has to sit ON TOP of the battle, not underneath it. */
 return loudness(out,.235,sr);
}

/* Minimal biquad support, kept local so this file does not depend on the weapon synthesiser
   being loaded first. */
function bq(type     ,f0     ,Q     ,sr     ,dbGain      ){
 const w=TAU*clamp(f0,10,sr*.49)/sr,c=Math.cos(w),s=Math.sin(w),A=Math.pow(10,(dbGain||0)/40),al=s/(2*Math.max(.05,Q));
 let b0,b1,b2,a0,a1,a2;
 if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=b0;a0=1+al;a1=-2*c;a2=1-al;}
 else if(type==='hp'){b0=(1+c)/2;b1=-(1+c);b2=b0;a0=1+al;a1=-2*c;a2=1-al;}
 else if(type==='bp'){b0=al;b1=0;b2=-al;a0=1+al;a1=-2*c;a2=1-al;}
 else{b0=1+al*A;b1=-2*c;b2=1-al*A;a0=1+al/A;a1=-2*c;a2=1-al/A;}
 return{b0:b0/a0,b1:b1/a0,b2:b2/a0,a1:a1/a0,a2:a2/a0};
}
function biquad(b     ,c     ,passes     ){
 for(let p=0;p<(passes||1);p++){let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<b.length;i++){const x=b[i],y=c.b0*x+c.b1*x1+c.b2*x2-c.a1*y1-c.a2*y2;x2=x1;x1=x;y2=y1;y1=y;b[i]=y;}}
 return b;
}

/* ------------------------------------------------------------------ the datalink (7.316)

   The Foundry's frames talk over a datalink, not a voice net (machines-mind.ts), and what a set tuned to it puts out is
   a modem's burst. A serial-tone modem of the kind data nets use (MIL-STD-188-110's family): 8-PSK on an 1800 Hz
   carrier at 2400 symbols a second, each symbol a raised-cosine pulse, so the burst keeps inside the voice channel. It
   opens with a preamble, a known run of 32 symbols said fifteen times in each of three segments (the far modem's
   lock), whose repeat 75 times a second gives it a rough pitch; then frames of 32 data symbols and 16 known probe
   symbols (the far modem's measure of the channel), whose repeat 50 times a second is the rattle in the buzz. The
   data are the message's own bytes, rate-half coded (the K=7 code such modems use) and scrambled, so a long tasking is
   a long burst and no two sound alike. Each set's oscillator is a few hertz off and its phase wanders, as a real
   one's does. */
const BURST={baud:2400,fc:1800,rolloff:.35,probe:16,data:32,pre:32,preReps:45,tail:96};
/* the raised-cosine pulse, x in symbols from its centre */
function rcPulse(x        ,b        ){
 if(Math.abs(x)<1e-9)return 1;
 const sinc=Math.sin(Math.PI*x)/(Math.PI*x),d=1-(2*b*x)*(2*b*x);
 return Math.abs(d)<1e-6?sinc*Math.PI/4:sinc*Math.cos(Math.PI*b*x)/d;
}
function renderBurst(text     ,opt     ){
 const sr=opt.sampleRate||16000,B=BURST,rnd=mulberry32(hash(String(opt.id||'')+'|'+text));
 /* the message's bits, coded at rate one half (K=7, generators 133 and 171 octal), three to a symbol */
 const bytes=Array.from(String(text)).map((c        )=>c.charCodeAt(0)&255),bits          =[];
 let reg=0;
 const par=(v        )=>{v^=v>>4;v^=v>>2;v^=v>>1;return v&1;};
 for(const by of bytes)for(let k=7;k>=0;k--){reg=((reg<<1)|((by>>k)&1))&127;bits.push(par(reg&0o133),par(reg&0o171));}
 for(let k=0;k<12;k++){reg=(reg<<1)&127;bits.push(par(reg&0o133),par(reg&0o171));}   // flushed to zero
 /* the scrambler: a 12-stage shift register, three of its bits added to each symbol (so the probes, zeros scrambled,
    are known to the far end and still spread over the band) */
 let lf=0xBAD;
 const scr=()=>{let v=0;for(let k=0;k<3;k++){const fb=((lf>>11)^(lf>>5)^(lf>>3)^lf)&1;lf=((lf<<1)|fb)&0xFFF;v=(v<<1)|fb;}return v;};
 const GRAY=[0,1,3,2,7,6,4,5],syms          =[];
 /* the preamble: one run of 32 symbols, each segment the run fifteen times over */
 const run          =[];for(let k=0;k<B.pre;k++)run.push(scr());
 for(let k=0;k<B.preReps;k++)syms.push(...run);
 let d=0;
 while(d<bits.length){
  for(let k=0;k<B.data;k++,d+=3){const tri=(bits[d]||0)<<2|(bits[d+1]||0)<<1|(bits[d+2]||0);syms.push((GRAY[tri]+scr())&7);}
  for(let k=0;k<B.probe;k++)syms.push(scr());
 }
 for(let k=0;k<B.tail;k++)syms.push(scr());            // the end of message: known symbols while the far end flushes
 /* the burst itself: each symbol a pulse on the carrier, the set's offset and wander on the phase */
 const sps=sr/B.baud,n=Math.ceil((syms.length+4)*sps),out=new Float32Array(n);
 const off=(rnd()*2-1)*7,span=5;
 let ph=rnd()*TAU,wander=0;
 for(let i=0;i<n;i++){
  const ts=i/sps-2,k0=Math.floor(ts);
  let re=0,im=0;
  for(let k=k0-span;k<=k0+span;k++){
   if(k<0||k>=syms.length)continue;
   const p=rcPulse(ts-k,B.rolloff),a=syms[k]*Math.PI/4;
   re+=p*Math.cos(a);im+=p*Math.sin(a);
  }
  wander+=(rnd()*2-1)*.004;wander*=.9995;
  ph+=TAU*(B.fc+off)/sr;
  out[i]=re*Math.cos(ph+wander)-im*Math.sin(ph+wander);
 }
 /* the transmitter coming up and going down (a few milliseconds' ramp, not a click of the modem's own) */
 const ramp=Math.round(sr*.006);
 for(let i=0;i<ramp&&i<n;i++){const g=i/ramp;out[i]*=g;out[n-1-i]*=g;}
 return norm(out,.5);
}

/* ------------------------------------------------------------------ cut off (7.347)

   What reaches his microphone after his words stop, when he goes down keying it (comms.ts radioCutLine: struck, breath,
   hold): the length of the hold, silence but for these, the set adding the place round him as it does under any words
   (radio-chain.ts). ref is his dry voice's speech level, so each is set against his own words at the capsule. A handset
   is a few centimetres from his mouth; what struck him is a few tens of centimetres from it and far louder than any
   voice, so the set's compressor and clipper take it as they take any overload, and the receiver hears a burst at full
   deviation, not the sound itself. EST, at the capsule over his speech:
     a round     the crack of the round's shock wave going by (a step of a few samples, ~+35 dB) and the thump of his body
                 and kit taking it (a falling tone near 170 to 80 Hz over 90 ms, ~+18 dB), the rattle of kit after
     a blast     the burst's overpressure: the capsule driven hard for a tenth of a second and more (~+40 dB), the rumble
                 under it, then debris
     a blow      a dull thump, the handset knocked (~+20 dB), and handling noise
     a grunt     the breath a strike drives out of a man through a throat closing as he braces (an expiratory reflex,
                 some 50 to 100 ms after it): voiced, short, an "uh" (F1 600, F2 1250, F3 2500 Hz) at his pitch, falling
                 as it goes; at the capsule a few dB over his words
     a gasp      a chest open to the air (cry.ts cryBreathless): no voice to speak of, the breath rushing in and out
                 through the throat and what is in it, a wet rattle (the noise of it, 1 to 3 kHz, beaten at some 20 Hz)
   Each is his own from seed (the line's id and his), never dice; the one for the same line is the same. */
function cutSounds(sr        ,plan     ,seed        ,f0         ,ref         ){
 const n=Math.max(Math.round(sr*.02),Math.round(sr*(plan&&plan.hold||0))),x=new Float32Array(n),rnd=mulberry32((seed>>>0)||1),R=ref||.22;
 const S=plan&&plan.struck;
 if(S==='round'){
  const A=R*56;
  for(let i=0;i<3&&i<n;i++)x[i]+=A*(i===0?1:i===1?.7:-.5);
  const th=Math.min(n,Math.round(sr*.09));let ph=0;
  for(let i=0;i<th;i++){const t=i/sr,f=170-90*t/.09;ph+=TAU*f/sr;x[i]+=A*.14*Math.exp(-t/.025)*Math.sin(ph);}
  const rt=Math.min(n,Math.round(sr*.06));let lp=0;
  for(let i=0;i<rt;i++){lp+=.45*((rnd()*2-1)-lp);x[i]+=A*.05*lp*Math.exp(-i/sr/.014);}
 }else if(S==='blast'){
  const A=R*100,len=Math.min(n,Math.round(sr*.6));let lp=0,lp2=0;
  for(let i=0;i<len;i++){const t=i/sr,w=rnd()*2-1;lp+=.06*(w-lp);lp2+=.5*(w-lp2);
   x[i]+=A*(t<.0015?1:Math.exp(-t/.09)*(lp*4)+Math.exp(-t/.25)*lp2*.04);}
 }else if(S==='blow'){
  const A=R*10,len=Math.min(n,Math.round(sr*.14));
  for(let i=0;i<len;i++){const t=i/sr;x[i]+=A*Math.exp(-t/.03)*(Math.sin(TAU*95*t)+.5*(rnd()*2-1)*Math.exp(-t/.01));}
 }
 const B=plan&&plan.breath;
 if(B==='grunt'){
  /* glottal pulses at his pitch, jittered, through the three resonances of an open "uh", a little breath with them */
  const at=Math.round(sr*(.05+.05*rnd())),len=Math.round(sr*(.17+.08*rnd())),F0=(f0||110+30*rnd()),v=new Float32Array(len);
  let next=0;
  for(let i=0;i<len;i++){const t=i/sr,f=F0*(1-.22*t/(len/sr));
   if(i>=next){v[i]+=1;next=i+Math.max(2,Math.round(sr/f*(1+(rnd()*2-1)*.03)));}
   v[i]+=(rnd()*2-1)*.06;}
  const a=Float32Array.from(v),b=Float32Array.from(v),c=Float32Array.from(v);
  biquad(a,bq('bp',600,5,sr),1);biquad(b,bq('bp',1250,7,sr),1);biquad(c,bq('bp',2500,8,sr),1);
  let pk=1e-9;const y=new Float32Array(len);
  for(let i=0;i<len;i++){y[i]=a[i]+.55*b[i]+.25*c[i];pk=Math.max(pk,Math.abs(y[i]));}
  for(let i=0;i<len&&at+i<n;i++){const t=i/len,e=Math.min(1,i/(sr*.012))*(t<.6?1:Math.exp(-(t-.6)*9));x[at+i]+=R*2.4*y[i]/pk*e;}
 }else if(B==='gasp'){
  const at=Math.round(sr*(.08+.06*rnd())),len=Math.round(sr*(.26+.12*rnd())),a=new Float32Array(len);
  for(let i=0;i<len;i++)a[i]=rnd()*2-1;
  const b=Float32Array.from(a);biquad(a,bq('bp',1300,1.3,sr),1);biquad(b,bq('bp',2500,2,sr),1);
  let pk=1e-9,ph=rnd()*TAU,f=18+10*rnd();const y=new Float32Array(len);
  for(let i=0;i<len;i++){if(rnd()<.002)f=16+14*rnd();ph+=TAU*f/sr;y[i]=(a[i]+.6*b[i])*(1+.75*Math.sin(ph));pk=Math.max(pk,Math.abs(y[i]));}
  for(let i=0;i<len&&at+i<n;i++){const t=i/len,e=Math.min(1,i/(sr*.05))*Math.exp(-t*2.2);x[at+i]+=R*1.3*y[i]/pk*e;}
 }
 return x;
}
/* (Cut off 7.347) The plan's place in a line as it is played: the share of its words said (frac) over the time its words
   take, or, none said, the share of its switch's lead (lead) over the time before them. */
function cutAt(plan     ,start        ,before        ,words        ){
 return plan.frac>0?start+before+Math.min(1,plan.frac)*words:start+before*clamp(plan.lead??1,0,1);
}
/* Cut a line the old way said (a formant voice, radioChannel): his voice off at its place, then the ending through the
   same channel, its own key-down under his last tenth of a second and its squelch after. */
function cutOld(sp     ,out     ,L     ,plan     ){
 if(out.cutDone||!plan)return;out.cutDone=true;
 const ctx=sp.ctx,now=ctx.currentTime,pre=.09,post=.16;
 const tc=cutAt(plan,out.at,pre,Math.max(.05,L.b.duration-pre-post)),T=Math.max(tc,now+.015);
 try{L.g.gain.cancelScheduledValues(0);L.g.gain.setValueAtTime(L.gain,Math.max(now,T-.01));L.g.gain.linearRampToValueAtTime(0,T);L.src.stop(T+.03);}catch(e){}
 const opt=L.opt,dry=cutSounds(sp.sr,plan,(plan.seed>>>0)^0x2545f491,undefined,.22);
 const wet=radioChannel(dry,{sampleRate:sp.sr,quality:opt.quality,relay:opt.relay,seed:plan.seed,channel:opt.channel});
 const b2=ctx.createBuffer(1,wet.length,sp.sr);b2.copyToChannel(wet,0);
 const t0=T-pre,at2=Math.max(t0,now+.01),off=at2-t0;
 const src=ctx.createBufferSource();src.buffer=b2;const g=ctx.createGain();
 g.gain.setValueAtTime(0,at2);g.gain.setValueAtTime(0,Math.max(at2,T-.01));g.gain.linearRampToValueAtTime(L.gain,Math.max(at2+.001,T));
 const offR=sp.route?sp.route(sp,g,opt):null;if(!offR)g.connect(sp.gain);
 src.connect(g);sp.sources.add(src);
 src.onended=()=>{sp.sources.delete(src);src.disconnect();g.disconnect();if(offR)offR();};
 src.start(at2,off);
 const end=at2+b2.duration-off;
 if(sp.playingUntil<=out.at+L.b.duration+1e-6)sp.playingUntil=end;
 if(out.env){const hz=LEVEL.hz,k=Math.max(0,Math.floor((T-out.at)*hz)),e2=levelTrack(wet,sp.sr),j=Math.floor((T-t0)*hz),m=new Float32Array(k+Math.max(0,e2.length-j));
  m.set(out.env.subarray(0,Math.min(k,out.env.length)));if(j<e2.length)m.set(e2.subarray(j),k);out.env=m;}
 out.duration=end-out.at;out.cutAt=T;
}

/* One complete transmission: the man, what he said, and the link it came over. (7.316) A datalink's is a modem's burst. */
function renderTransmission(text     ,opt     ){
 opt=opt||{};
 const speech=opt.channel==='datalink'?renderBurst(text,opt):renderSpeech(text,opt);
 if(opt.quality===null)return speech;                 // face to face: no radio at all
 return radioChannel(speech,{sampleRate:opt.sampleRate,quality:opt.quality,
  relay:opt.relay,seed:hash(text),click:opt.click,channel:opt.channel});
}

/* ------------------------------------------------------------------ playback */

/* Renders lazily, caches per (text, voice, quality) and plays one transmission at a time —
   a net where two people talk over each other is a net nobody can read. */
class Speaker{                                                                                                                                                                                                                                 
 constructor(ctx     ,destination     ,opt     ){
  opt=opt||{};
  /* Rendering runs at 16 kHz, not at the context rate. The channel is band-limited to
     3.4 kHz, so everything above 8 kHz is empty by construction, and synthesising a third of
     the samples is the difference between a transmission costing a frame and costing three.
     The AudioBuffer carries its own rate and the browser resamples it on playback. */
  this.ctx=ctx;this.sr=opt.sampleRate||16000;
  this.gain=ctx.createGain();this.gain.gain.value=opt.volume===undefined?.9:opt.volume;
  this.gain.connect(destination||ctx.destination);
  this.cache=new Map();this.queue=[];this.playingUntil=0;this.maxCache=60;
  this.current=null;this.sources=new Set();
  root.CinderVoiceBank?.load(ctx);
 }
 buffer(text     ,opt     ){
  const key=text+'|'+(opt.id||'')+'|'+Math.round((opt.quality===null?-1:opt.quality)*10)+'|'+(opt.relay?'r':'')+'|'+Math.round((opt.stress||0)*4)+'|'+(opt.channel||'ground')+'|'+!!root.CinderVoiceBank?.ready;
  let b=this.cache.get(key);
  if(!b){
   const data=renderTransmission(text,{...opt,sampleRate:this.sr,voice:opt.voice||voiceFor(opt.id||'default')});
   if(!data.length)return null;
   b=this.ctx.createBuffer(1,data.length,this.sr);
   b.copyToChannel(data,0);
   if(this.cache.size>=this.maxCache)this.cache.delete(this.cache.keys().next().value);
   this.cache.set(key,b);
  }
  return b;
 }
 /* Queued, not mixed: transmissions wait their turn, with a short gap between them. (Spoken 7.279) In the live voice
    when it is ready (voice-live.js speak: the line keeps its turn here while the worker says it). */
 say(text     ,opt     ){
  opt=opt||{};
  const LV=root.CinderVoiceLive;
  if(LV&&LV.ready&&opt.live!==false&&opt.channel!=='datalink')return LV.speak(this,text,opt);   // a burst is no man's voice
  const now=this.ctx.currentTime;
  const at=Math.max(now+.02,this.playingUntil+.12);
  // Traffic that would have to wait longer than this is stale by the time it is heard.
  if(at-now>(opt.maxWait??12))return null;
  const b=this.buffer(text,opt);
  if(!b)return null;
  const src=this.ctx.createBufferSource();
  src.buffer=b;
  const g=this.ctx.createGain();
  g.gain.value=opt.gain===undefined?1:opt.gain;
  /* (Both ears 7.300) a speaker given a route (radio-ears.js) puts a line said with a place in its place */
  const off=this.route?this.route(this,g,opt):null;if(!off)g.connect(this.gain);
  src.connect(g);
  this.sources.add(src);
  src.onended=()=>{this.sources.delete(src);src.disconnect();g.disconnect();if(off)off();};
  src.start(at);
  this.playingUntil=at+b.duration;
  /* (Keyed 7.327) with the line's level as it sounds (levelTrack), kept with its sound */
  const env=(b       )._env||((b       )._env=levelTrack(b.getChannelData(0),b.sampleRate));
  /* (Cut off 7.347) and the way to cut it if its man goes down as he says it (comms-ui.ts) */
  const out     ={at,duration:b.duration,env};
  out.cut=(plan     )=>cutOld(this,out,{src,g,b,opt,gain:g.gain.value},plan);
  return out;
 }
 setVolume(v     ){try{this.gain.gain.setTargetAtTime(clamp(v,0,1),this.ctx.currentTime,.02);}catch(e){this.gain.gain.value=clamp(v,0,1);}}
 stop(){for(const src of this.sources){try{src.stop();}catch(e){}src.disconnect();}this.sources.clear();this.playingUntil=0;
  (this       )._gen=((this       )._gen|0)+1;(this       )._live=null;(this       )._liveEnd=0;}   // live lines still being said are not played
 dispose(){this.stop();try{this.gain.disconnect();}catch(e){}}
}

/* (Keyed 7.327) A line's level as it is heard, fifty times a second, 0 to 1: the sound's own strength in each 20 ms (its
   root mean square, in dB under full scale), from LEVEL.from dB (nothing) to LEVEL.to (all of it). Made once a line from
   the samples the speaker plays, so what follows it (the Pulse's green cap, director.ts) moves with the voice in the
   player's ears: its syllables, its pauses, a shout, the set's hiss between the words. */
const LEVEL={hz:50,from:-50,to:-14};
function levelTrack(data     ,sr        ){
 const n=Math.max(1,Math.round(sr/LEVEL.hz)),out=new Float32Array(Math.ceil(data.length/n));
 for(let i=0;i<out.length;i++){let s=0;const a=i*n,b=Math.min(data.length,a+n);for(let j=a;j<b;j++)s+=data[j]*data[j];
  const db=10*Math.log10(s/Math.max(1,b-a)+1e-12);out[i]=clamp((db-LEVEL.from)/(LEVEL.to-LEVEL.from),0,1);}
 return out;
}
const API={PH,LEX,phonemes,wordPhones,spell,voiceFor,buildFrames,renderSpeech,radioChannel,cutSounds,cutAt,
 renderTransmission,renderBurst,BURST,Speaker,hash,levelTrack,LEVEL};
root.CinderRadioVoice=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
