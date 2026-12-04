/* GENERATED from src/voice-tongue.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Spoken 7.279 — each man's tongue: the language he speaks on the net, and how his English sounds.

   Every man spoke the one American English the voice model learnt. Now he speaks as his people speak (peoples.js):

   THE NET'S LANGUAGE  by his army. Zarechye's nets are in Russian. The Whistle's are in the coal towns' own mix of
                       Russian and Ukrainian, each man with his own share of Ukrainian in it (0.2 to 0.7, seeded by his
                       name), so one says ПРИЁМ and the next ПРИЙОМ. Everyone else's are in English. A clause the
                       phrasebook below cannot put into his language stays English, said in his accent, as a man falls
                       back on the word he has; the transcript stays English, what the net carried, translated.
   HIS ACCENT          his first language's sounds put in place of English ones: a Russian has no TH, no W and no H, a
                       Dane no Z, a Dutchman's last consonant loses its voice, a man from the valleys drops his H and
                       adds a vowel after a final consonant. Each rule has a weight (how commonly speakers of that
                       language make it) and each man a strength (how much of his first language is left in his
                       English); the rule is made on a word with chance
                           p = weight x strength,
                       drawn on a stream keyed by the man and the word, so he says a word the same way every time and
                       his mates each their own way. A man reaching for his English speaks slower and stops more.
   HIS ENGLISH         British-taught or American as his schooling had it (misaki's two dictionaries), then his own
                       region's sounds where English is his first language: the Aird's Scots, Fenmark's Northumbrian;
                       a western man an American from somewhere, the South to New England.
   THE SOUNDS          Russian and Ukrainian are read here, letter to sound, in symbols the voice model learnt in its
                       other languages: the trill and tap of Spanish and Italian, the x of Spanish, the soft
                       consonants of Japanese (kʲ, ɲ) and Italian's soft l, ɨ and ʨ of Japanese and Mandarin. Russian's
                       vowels fade when unstressed (молоко: məlɐˈko), a consonant goes soft before е ё и ю я ь, and a
                       cluster takes the voicing of its last sound; Ukrainian keeps its vowels full, says г as h and a
                       closing в as w. The base voices are English throats, so the Russian is said as a man with that
                       throat would say it.

   HIS OATHS           (2 Dec) what he says when it goes wrong (oaths.js: a stoppage, a pinning, a flinch) is said in his
                       first language whatever his net speaks, as men swear: Russian mat, the coal towns' Russian with
                       Ukrainian in it, a Dutchman's godverdomme, a Dane's for helvede, an American's fuck. Each man has
                       two he reaches for first (seeded by his name) and says them again in a burst; a man who does not
                       swear says the mild ones. To get a mate's eye he says his people's word for it and the mate's name
                       as his own language would say it (a Russian's Сл+ышь, Сокол+ов: the name in Cyrillic, stressed
                       where such names are). A word in braces is said as its sounds are written in the voice model's
                       symbols ({Kut|kˈœt}; R his own r).

   Presentation only: nothing here moves the battle. It runs in the page (what a man says) and in the voice worker
   (how it sounds). */
(function(root){
'use strict';
const VT     =root.CinderVoiceTongue={};
function hash(s        ){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed        ){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const clamp=(x        ,a        ,b        )=>x<a?a:x>b?b:x;
function draw(table     ,r            ){let t=0;for(const k in table)t+=table[k];let x=r()*t;for(const k in table){x-=table[k];if(x<=0)return k;}return Object.keys(table)[0];}

/* ---- who speaks what ---------------------------------------------------------------------------------------------- */
/* The Compact's coasts: the Aird and Fenmark speak English as their own (Scots, Northumbrian); the rest learnt it. */
const COAST     ={'the Aird':'sco','Fenmark':'nbe','Nederwaard':'nl','Terpelân':'fy','Duinhoek':'vls','Klitmark':'da','Brattland':'no',
 'Kleiland':'de'};
/* Each first language: the band of English its men have (0 none, 1 his own), the share taught it British, and the r
   its men put where English has its own (the back r of Danish, of the Dutch west, of the German north; the tap of
   Norway's coast; the trill of Russian and of the valleys); EST from how those languages' speakers are heard. */
const L1     ={
 en:{english:[1,1],gb:0,r:{ɹ:1}},
 ru:{english:[.25,.65],gb:.5,r:{r:1}},
 uk:{english:[.25,.65],gb:.45,r:{r:1}},
 nl:{english:[.6,.95],gb:.35,r:{ʁ:.4,r:.25,ɹ:.35}},
 fy:{english:[.55,.9],gb:.35,r:{r:.6,ɹ:.4}},
 vls:{english:[.5,.9],gb:.45,r:{ɾ:.5,ʁ:.2,ɹ:.3}},
 da:{english:[.65,.97],gb:.4,r:{ʁ:.85,ɹ:.15}},
 no:{english:[.65,.97],gb:.4,r:{ɾ:.6,ʁ:.3,ɹ:.1}},
 de:{english:[.5,.9],gb:.55,r:{ʁ:.65,ɹ:.35}},
 rm:{english:[.35,.75],gb:.55,r:{r:.85,ɹ:.15}}
};
/* Where a western man's American is from (EST, roughly as many as live there) */
const US     ={general:.42,south:.18,midland:.1,inland:.1,newyork:.06,newengland:.05,west:.07,uppermidwest:.02};
const NET     ={federation:'ru',militia:'mix'};
/* p: the person (his people, coast, posting); army: his army's key; key: what keys him (his name). */
VT.of=function(p     ,army      ,key      ){
 p=p||{};
 const k=String(key??p.nameKey??p.name??'?'),r=rng(hash(k+':tongue'));
 const people=p.postedFrom||(p.people!=='contractors'?p.people:null)||null;
 let l1='en',region     =null;
 if(p.coast&&COAST[p.coast])l1=COAST[p.coast];
 else if(people==='northsea')l1='nl';
 else if(people==='slavic')l1='ru';
 else if(people==='valleys')l1='rm';
 /* the Basin: a man's share of Ukrainian, less for the Greek and Tatar villages, who came to Russian first */
 let uk=0;
 if(people==='basin'){uk=(p.origin&&p.origin!=='slav'?.05+.25*r():.2+.5*r());l1=r()<uk?'uk':'ru';}
 if(l1==='sco'||l1==='nbe'){region=l1;l1='en';}
 else if(l1==='en')region=draw(US,r);
 const T=L1[l1],e=T.english[0]+(T.english[1]-T.english[0])*r();
 const net=army!=null&&army!==''?NET[army]||'en':people==='slavic'?'ru':people==='basin'?'mix':'en';
 return{key:k,l1,region,net,uk:+uk.toFixed(2),english:+e.toFixed(2),
  /* how much of his first language (or his region) is in his English */
  strength:+(l1==='en'?.5+.5*r():clamp(1.1-e,.15,1)).toFixed(2),
  base:l1==='en'?(region==='nbe'?'gb':'us'):r()<T.gb?'gb':'us',
  r:draw(T.r,r),
  /* how often he reaches for the net's slang (ПЛЮС for ROGER) before its book words: the Whistle more than the Line */
  slang:+((army==='militia'||people==='basin'?.45:.15)+.35*r()).toFixed(2)};
};
/* His pace, pauses and tune for a line: his English's, or his own language's when the line is in it. */
const TUNE     ={no:{range:1.2},rm:{range:1.15,pace:1.04},da:{range:.92},south:{pace:.92,range:1.12},newyork:{pace:1.06,range:1.08},
 sco:{range:1.05},nbe:{range:1.08}};
VT.prosody=function(t     ,own         ){
 if(!t)return{pace:1,pauses:1,range:1};
 const e=own?1:t.english,k=(own?null:TUNE[t.l1]||TUNE[t.region])||{};
 return{pace:(.86+.14*e)*(k.pace||1),pauses:1+.5*(1-e),range:k.range||1};
};

/* ---- his English -------------------------------------------------------------------------------------------------- */
/* Each rule: [a sound in misaki's phonemes (a pattern), what his tongue says there, how commonly his first language's
   speakers do it, and (optional) a test of the word's letters]. Applied in order: a later rule sees what an earlier one
   left. A weight over 1 is a sound nearly all its speakers make: p = weight x strength reaches 1 for most of them. misaki's symbols: A I O Q W Y the diphthongs of FACE PRICE GOAT (US O, British Q) MOUTH CHOICE; T the American
   tapped t; ɹ English r; ᵻ the reduced vowel of -ED; ː a British long vowel. */
const DEV     ={b:'p',d:'t',ɡ:'k',v:'f',z:'s',ʒ:'ʃ',ʤ:'ʧ'};
const devoice=(w        )=>[/[bdɡvzʒʤ]$/,(c        )=>DEV[c],w];
const spelt=(re        )=>(w        )=>re.test(w);
const VOWEL='[AIOQWYaeiouæɑɒɔəɛɜɪʊʌᵻɐ]';
const RULES     ={
 /* Russian: no dental fricatives, no w, no h (x), no flap, a trilled r, five full vowels, no long ones, a final
    obstruent voiceless */
 ru:[[/θ/g,'s',.75],[/θ/g,'t',.6],[/ð/g,'z',.55],[/ð/g,'d',.8],[/w/g,'v',.75],[/h/g,'x',.85],[/ŋ$/,'nk',.35],[/ŋ/g,'nɡ',.5],
  [/T/g,'t',.95],[/æ/g,'ɛ',.8],[/ʌ/g,'a',.8],[/ɑ/g,'o',.75,spelt(/o/)],[/ɑ/g,'a',.6],[/ɒ/g,'o',.85],[/ɔ/g,'o',.75],
  [/ɪ/g,'i',.55],[/ᵻ/g,'i',.6],[/ʊ/g,'u',.7],[/[OQ]/g,'o',.75],[/A/g,'ej',.45],[/ɜ/g,'ø',.35],[/ə/g,'ɐ',.4],[/ː/g,'',.7],devoice(.75)],
 /* Ukrainian: the same, but h is its own (г), w is its в, and no final devoicing */
 uk:[[/θ/g,'s',.6],[/θ/g,'t',.6],[/ð/g,'d',.7],[/ð/g,'z',.5],[/w/g,'ʋ',.6],[/ŋ/g,'nɡ',.5],[/T/g,'t',.95],[/æ/g,'ɛ',.8],[/ʌ/g,'a',.8],
  [/ɑ/g,'o',.75,spelt(/o/)],[/ɑ/g,'a',.6],[/ɒ/g,'o',.85],[/ɔ/g,'o',.75],[/[OQ]/g,'o',.75],[/ʊ/g,'u',.6],[/ə/g,'a',.3],[/ː/g,'',.7]],
 /* Dutch: TH as t or s, w as their labiodental ʋ, BAD as BED, final devoicing, a z that starts a word voiceless */
 nl:[[/θ/g,'t',.6],[/θ/g,'s',.4],[/ð/g,'d',.75],[/w/g,'ʋ',.55],[/æ/g,'ɛ',.75],[/^z/,'s',.4],[/ʤ/g,'ʧ',.4],[/ɡ/g,'x',.12],[/T/g,'t',.8],
  [/ː/g,'',.3],devoice(.7)],
 fy:[[/θ/g,'t',.6],[/ð/g,'d',.75],[/w/g,'v',.35],[/w/g,'ʋ',.4],[/æ/g,'ɛ',.75],[/^z/,'s',.35],[/T/g,'t',.8],devoice(.65)],
 /* Flemish: Dutch, with the soft g and the west's dropped h */
 vls:[[/θ/g,'t',.6],[/ð/g,'d',.75],[/w/g,'ʋ',.5],[/æ/g,'ɛ',.75],[/ɡ/g,'ɣ',.3],[/h/g,'',.35],[/T/g,'t',.8],devoice(.65)],
 /* German: w as v, TH as s, final devoicing, j as ch */
 de:[[/w/g,'v',.7],[/θ/g,'s',.6],[/θ/g,'f',.2],[/ð/g,'z',.5],[/ð/g,'d',.6],[/ʤ/g,'ʧ',.6],[/æ/g,'ɛ',.8],[/ʌ/g,'a',.6],[/T/g,'t',.85],
  [/[OQ]/g,'o',.4],[/A/g,'e',.3],devoice(.8)],
 /* Danish: no z, ʒ or ʤ of its own, TH as t; a soft d it has */
 da:[[/z/g,'s',.75],[/ʒ/g,'ʃ',.6],[/ʤ/g,'ʧ',.5],[/ʤ/g,'j',.3],[/θ/g,'t',.45],[/θ/g,'s',.3],[/w/g,'v',.3],[/T/g,'t',.6],[/æ/g,'ɛ',.3],devoice(.4)],
 /* Norwegian: the same few gaps, and the tune (TUNE) */
 no:[[/z/g,'s',.75],[/ʒ/g,'ʃ',.6],[/ʤ/g,'j',.35],[/ʤ/g,'ʧ',.4],[/θ/g,'t',.4],[/ð/g,'d',.55],[/w/g,'v',.35],[/T/g,'t',.7],[/æ/g,'ɛ',.3]],
 /* the valleys (a Romance tongue): no h, TH as t and d, full vowels only, a trilled r, a vowel after a last consonant */
 rm:[[/h/g,'',.7],[/θ/g,'t',.7],[/ð/g,'d',.8],[/ɪ/g,'i',.8],[/ʊ/g,'u',.8],[/æ/g,'ɛ',.7],[/ʌ/g,'a',.8],[/ɑ/g,'a',.6],[/ɒ/g,'o',.8],
  [/ɔ/g,'o',.6],[/ə/g,'a',.35],[/ᵻ/g,'i',.6],[/[OQ]/g,'o',.7],[/A/g,'e',.6],[/T/g,'t',.9],[/ŋ/g,'nɡ',.5],[/ː/g,'',.5],
  [/([bdɡkptfvszmnlʃʧʤ])$/,'$1ə',.2]],
 /* Scots (the Aird): no tapped t (a glottal stop for some), the FACE and GOAT vowels single, TRAP and PALM one a, LOT
    an open o, FOOT as GOOSE, and NURSE split by its spelling (BIRD, WORD, HEARD) */
 sco:[[/T/g,'ʔ',.3],[/T/g,'t',2],[/A/g,'e',1.3],[/O/g,'o',1.3],[/æ/g,'a',1.3],[/ɑ/g,'ɔ',1.2,spelt(/o/)],[/ɑ/g,'a',1.2],[/ʊ/g,'u',1.1],
  [/ɜ(?=ɹ)/g,'ɪ',1.2,spelt(/ir/)],[/ɜ(?=ɹ)/g,'ʌ',1.2,spelt(/[uo]r/)],[/ɜ(?=ɹ)/g,'ɛ',1.2,spelt(/e(a)?r/)],[/ɹ/g,'ɾ',.75]],
 /* Northumbrian (Fenmark): no FOOT-STRUT split, a short BATH, the long single vowels of FACE and GOAT, a low final
    schwa, the glottal t between vowels, now and then the old burr and NURSE as NORTH */
 nbe:[[/ʌ/g,'ʊ',1.5],[/ɑː/g,'a',1.5,(w        )=>!/ar/.test(w)],[/A/g,'eː',.9],[/Q/g,'oː',.9],[/ə$/,'ɐ',1],[/ɜː/g,'ɔː',.3],
  [/W/g,'uː',.2],[new RegExp('(?<='+VOWEL+'ː?)t(?=[əɐɪiᵊ])','g'),'ʔ',.5],[/h/g,'',.4],[/ɪŋ$/,'ɪn',.6],[/ɹ/g,'ʁ',.1]],
 /* Americas: the South's PRICE before a voiced sound, PIN-PEN, -IN'; the Great Lakes' raised TRAP; New York's THOUGHT
    and its dropped r; Boston's dropped r; the West's and the upper Midwest's merged COT-CAUGHT */
 south:[[/I(?=[bdɡvzðʒʤmnŋlɹ]|$)/g,'aː',1.3],[/ɛ(?=[ˈˌ]?[nm])/g,'ɪ',1.1],[/ɪŋ$/,'ɪn',.8],[/W/g,'æʊ',.6]],
 midland:[[/ɔ/g,'ɑ',.7],[/ɪŋ$/,'ɪn',.3]],
 inland:[[/æ/g,'ɛə',.9],[/ɑ/g,'a',.7],[/ɔ/g,'ɑ',.7],[/ʌ/g,'ɔ',.35]],
 newyork:[[/ɔ(?!ɹ)/g,'ɔə',1],[/æ(?=[ˈˌ]?[nmfsθbdɡ])/g,'ɛə',.8],[/əɹ$/,'ə',.9],[/ɑɹ/g,'ɑː',.8],[/ɔɹ/g,'ɔə',.8],[/ð/g,'d',.4],
  [/θ/g,'t',.15]],
 newengland:[[/ɑɹ/g,'aː',1.2],[/ɔɹ/g,'ɔə',1],[/ɪɹ/g,'ɪə',1],[/ɛɹ/g,'ɛː',1],[/əɹ$/,'ə',1.1],[/ɑ/g,'ɒ',.6],[/ɔ/g,'ɒ',.6]],
 west:[[/ɔ/g,'ɑ',1.2]],
 uppermidwest:[[/O/g,'o',1.2],[/A/g,'e',1.2],[/æ(?=[ˈˌ]?ɡ)/g,'A',1.2],[/ɔ/g,'ɑ',.9]]
};
const LIST=new Map              ();
function rulesOf(t     ){
 const k=t.l1+'|'+t.region+'|'+t.r;let L=LIST.get(k);
 if(!L){L=[...(RULES[t.l1]||[]),...(RULES[t.region]||[])];if(t.r&&t.r!=='ɹ')L.push([/ɹ/g,t.r,.9]);LIST.set(k,L);}
 return L;
}
/* One word's phonemes as he says them. */
VT.accent=function(ph        ,word        ,t     ){
 if(!t||!ph)return ph;
 const w=String(word).toLowerCase(),r=rng(hash(t.key+'|'+w)),s=t.strength;
 for(const [re,to,wt,when] of rulesOf(t)){
  if(when&&!when(w,ph))continue;
  ph=ph.replace(re,(...m       )=>r()>=wt*s?m[0]:typeof to==='function'?to(...m):to.replace(/\$(\d)/g,(_        ,i        )=>m[+i]??''));
 }
 return ph;
};

/* ---- Russian and Ukrainian, letter to sound ---------------------------------------------------------------------- */
/* Stress is written '+' before the stressed vowel (ё is always stressed, a word of one vowel needs no mark); a
   Ukrainian stretch of a mixed line is written between ⁅ and ⁆. */
const VOW     ={ru:'аеёиоуыэюя',uk:'аеєиіїоуюя'};
const IOT     ={ru:'еёюя',uk:'єїюя'};
const SOFTEN     ={ru:'еёиюяь',uk:'єіїюяь'};
const CONS     ={б:'b',в:'v',г:'ɡ',ґ:'ɡ',д:'d',ж:'ʒ',з:'z',к:'k',л:'l',м:'m',н:'n',п:'p',р:'r',с:'s',т:'t',ф:'f',х:'x',ц:'ʦ',ч:'ʨ',ш:'ʃ',
 щ:'ɕː',й:'j'};
const TO_UNVOICED     ={b:'p',d:'t',ɡ:'k',v:'f',z:'s',ʒ:'ʃ'},TO_VOICED     ={p:'b',t:'d',k:'ɡ',f:'v',s:'z',ʃ:'ʒ'};
const UNVOICED=new Set(['p','t','k','f','s','ʃ','x','ʦ','ʨ','ɕː']),VOICED=new Set(['b','d','ɡ','z','ʒ']);   // в takes voicing, gives none
/* Words said with no stress of their own, leaning on the next: prepositions, conjunctions, particles */
const CLITIC     ={ru:new Set('в во к ко с со у о об на по за из от до и а но не ни же ли бы без над под при про'.split(' ')),
 uk:new Set('в у з із зі до на по за від і й та а але не ні же б би під над при про'.split(' '))};
function readWord(word        ,lang        ){
 const V=VOW[lang],uk=lang==='uk';
 let s=word.toLowerCase().replace(/[’ʼ]/g,"'");
 if(!uk){s=s.replace(/^что/,'што').replace(/[сз]ч/g,'щ').replace(/ть?ся$/,'ца');}
 const L          =[];let mark=-1;
 for(const c of s){if(c==='+'){mark=L.length;continue;}L.push(c);}
 const vowels=L.map((c,i)=>V.includes(c)?i:-1).filter(i=>i>=0);
 let stress=mark>=0&&V.includes(L[mark])?mark:L.indexOf('ё');
 if(stress<0)stress=CLITIC[lang].has(L.join(''))?-1:vowels.length?vowels[0]:-1;
 const sk=vowels.indexOf(stress);
 /* the sounds, each consonant with its softness, each vowel with what is before it */
 const seg       =[];
 for(let i=0;i<L.length;i++){
  const c=L[i],next=L[i+1],prev=L[i-1];
  if(c==='ь'||c==='ъ'||c==="'")continue;
  if(V.includes(c)){
   const k=vowels.indexOf(i),iot=IOT[lang].includes(c);
   if(iot&&(i===0||V.includes(prev)||prev==='ь'||prev==='ъ'||prev==="'")||c==='ї')seg.push({c:'j',soft:false,ctx:true});
   const before=seg[seg.length-1];
   seg.push({v:c,stress:i===stress,pre:sk>=0&&k===sk-1,first:k===0&&(!before||before.c==='j'&&seg.length===1),last:i===L.length-1,
    soft:!!before&&!!before.ctx,hard:before&&before.letter&&'жшц'.includes(before.letter)});
   continue;
  }
  let p=CONS[c];if(!p)continue;
  if(next===c)continue;                                              // a doubled letter is one sound
  if(uk&&c==='д'&&(next==='ж'||next==='з')){p=next==='ж'?'ʤ':'ʣ';i++;}
  const ahead=L[i+1];
  let soft=!!ahead&&SOFTEN[lang].includes(ahead);
  if('жшцчщй'.includes(c))soft=false;
  if(uk){
   if('бпвмф'.includes(c)&&ahead!=='ь')soft=false;                    // a Ukrainian labial is never soft
   if(c==='г')p='h';if(c==='ч')p='ʧ';if(c==='щ')p='ʃʧ';
   if(c==='в'){const a=ahead==="'"?L[i+2]:ahead;p=a&&V.includes(a)?'ʋ':'w';}
  }
  seg.push({c:p,soft,letter:c,ctx:soft||(!uk&&'чщй'.includes(c))||(uk&&c==='й')});
 }
 /* a cluster takes the voicing of its last obstruent; the last one in the word loses its voice (Russian) */
 if(!uk)for(let i=seg.length-1;i>=0;i--){
  const s0=seg[i];if(!s0.c)continue;
  const n=seg[i+1];
  if(!n){if(TO_UNVOICED[s0.c])s0.c=TO_UNVOICED[s0.c];continue;}
  if(!n.c)continue;
  if(UNVOICED.has(n.c)&&TO_UNVOICED[s0.c])s0.c=TO_UNVOICED[s0.c];
  else if(VOICED.has(n.c)&&TO_VOICED[s0.c])s0.c=TO_VOICED[s0.c];
 }
 let out='',was='';
 for(const g of seg){
  if(g.c){
   let p=g.c;
   if(g.soft){if(p==='l')p='ʎ';else if(p==='n')p='ɲ';else if(p!=='j')p+='ʲ';}
   if(p===was)continue;                                               // a doubled letter, one sound
   out+=p;was=p;continue;
  }
  out+=(g.stress?'ˈ':'')+(uk?ukVowel(g):ruVowel(g));was='';
 }
 return out;
}
/* Russian vowels: full when stressed; unstressed а and о open (ɐ) just before the stress and at the start, a schwa
   elsewhere; after a soft consonant or j, е я а close to ɪ (a schwa at the end); у and ю to ʊ */
function ruVowel(g     ){
 const l=g.v;
 if(g.stress){
  if(l==='а'||l==='я')return'a';if(l==='о'||l==='ё')return'o';if(l==='у'||l==='ю')return'u';if(l==='ы')return'ɨ';
  if(l==='э'||l==='е')return'e';return g.hard?'ɨ':'i';
 }
 if(l==='ё')return'o';                                             // ё off the main stress keeps its o (трёхсотый)
 if(l==='у'||l==='ю')return'ʊ';
 if(l==='ы')return'ɨ';
 if(l==='и')return g.hard?'ɨ':'ɪ';
 if(g.soft)return g.last&&l!=='и'?'ə':'ɪ';
 if(g.hard&&(l==='е'||l==='э'))return'ɨ';
 return g.pre||g.first?'ɐ':'ə';
}
/* Ukrainian vowels: full, stressed or not (an unstressed о a little closer) */
function ukVowel(g     ){
 const l=g.v;
 if(l==='а'||l==='я')return'a';if(l==='о')return g.stress?'ɔ':'o';if(l==='у'||l==='ю')return'u';
 if(l==='е'||l==='є')return g.stress?'ɛ':'e';if(l==='и')return'ɪ';return'i';
}
const CYR=/\p{Script=Cyrillic}/u;
/* A run of Russian or Ukrainian as the model's tokens: [{text, ph, ws}] */
/* (2 Dec) The same sounds in the symbols kokoro-ru was taught (its frontend's espeak-ng reading, normalised: soft л and н
   as lʲ and nʲ, ч as ʧ), for a man whose throat is that model (voice-model.js models) */
const RU_SYM                   =[[/ʨ/g,'ʧ'],[/ɲ/g,'nʲ'],[/ʎ/g,'lʲ']];
function toRu(ph        ){for(const [re,to] of RU_SYM)ph=ph.replace(re,to);return ph;}
VT.read=function(text        ,lang        ,base         ,model         ){
 const out       =[];let L=lang;base=base||lang;
 const re=/(⁅|⁆)|([\p{L}+'’ʼ]+)|([,.!?;:—…]+)|(\s+|-)/gu;let m;
 while((m=re.exec(text))){
  if(m[1]){L=m[1]==='⁅'?'uk':base;continue;}
  if(m[2]){let ph=CYR.test(m[2])?readWord(m[2],L):'';if(ph&&model==='ru')ph=toRu(ph);out.push({text:m[2].replace(/\+/g,''),ph,ws:''});continue;}
  if(m[3]){out.push({text:m[3],ph:m[3][0]==='…'?'…':m[3][0],ws:''});continue;}
  if(out.length)out[out.length-1].ws=' ';
 }
 return out;
};
/* A whole line, Latin and Cyrillic stretches each read their own way: the English through misaki (G) in his
   dictionary and then his accent, the Russian and Ukrainian here. Returns {tokens} as G.phonemize does. */
VT.tokens=function(text        ,t     ,G     ,model         ){
 /* Cyrillic outside the marks is Russian (VT.say marks the Ukrainian) */
 const lex=t&&t.base==='gb'&&G.lexGB?G.lexGB:G.lex,own='ru';
 /* (2 Dec) a word in braces is said as its sounds are written, his own r for R */
 const BR       =[];
 text=String(text).replace(/\{([^|{}]+)\|([^{}]+)\}/g,(_        ,w        ,ph        )=>{BR.push({text:w,ph:ph.replace(/R/g,(t&&t.r)||'ɹ')});return'\u0002'+(BR.length-1)+'\u0002';});
 const words=String(text).match(/\S+\s*/g)||[],runs       =[];
 let lang=own;
 for(const w of words){
  const bm=w.match(/^\u0002(\d+)\u0002(\S*?)(\s*)$/);
  if(bm){runs.push({brace:BR[+bm[1]],punct:bm[2],text:w});continue;}
  if(w.includes('⁅'))lang='uk';
  const cyr=CYR.test(w)||/^[⁅⁆]/.test(w)&&!/[A-Za-z]/.test(w),top=runs[runs.length-1];
  if(top&&top.cyr===cyr)top.text+=w;else runs.push({cyr,text:w,lang});
  if(w.includes('⁆'))lang=own;
 }
 const tokens       =[];
 for(const r of runs){
  const ws=(r.text.match(/\s*$/)||[''])[0],body=r.text.trim();if(!body)continue;
  let tk       ;
  if(r.brace){tk=[{text:r.brace.text,ph:r.brace.ph,ws:''}];if(r.punct)tk.push({text:r.punct,ph:r.punct[0]==='…'?'…':r.punct[0],ws:''});}
  else if(r.cyr)tk=VT.read(body,r.lang,own,model);
  else{
   tk=G.phonemize(body.replace(/[⁅⁆]/g,''),{lex}).tokens;
   if(t)for(const x of tk)if(x.ph&&/[A-Za-z]/.test(x.text))x.ph=VT.accent(x.ph,x.text,t);
  }
  if(tk.length)tk[tk.length-1].ws=ws?' ':'';
  tokens.push(...tk);
 }
 return{tokens};
};

/* ---- the phrasebook: the net's English in Russian and Ukrainian ------------------------------------------------- */
/* Each entry: [Russian, Ukrainian], or [[book word, slang], [book, slang]] where a man may say either. */
const PH     ={
 'OVER':['Приём','Прий+ом'],'OUT':['Кон+ец св+язи',"Кін+ець зв'язк+у"],
 'ROGER':[['П+онял','Плюс'],['Зрозум+ів','Плюс']],'WILCO':[['Выполн+яю','Раб+отаю'],['Вик+оную','Прац+юю']],
 'ACKNOWLEDGE':['Как п+онял?','Як зрозум+ів?'],
 'CONTACT':[['Наблюд+аю прот+ивника','Конт+акт'],['Б+ачу прот+ивника','Конт+акт']],
 'ENEMY INFANTRY':['Пех+ота','Піх+ота'],'ENEMY ARMOUR':[['Бронет+ехника','Брон+я'],['Бронет+ехніка','Брон+я']],
 'ENEMY':['Прот+ивник','Прот+ивник'],'ARMOUR':['Брон+я','Брон+я'],'MACHINE GUN':['Пулемёт','Кулем+ет'],'ANTI-TANK':['Гранатомётчик','Гранатом+етник'],
 'SITREP':['Докл+адываю','Доп+овідаю'],'NO CONTACT':['Прот+ивника не наблюд+аю','Прот+ивника не спостеріг+аю'],
 'ENGAGED':['Вед+у бой','Вед+у бій'],'ENGAGED AND PINNED':['Вед+у бой, приж+аты огнём','Вед+у бій, нас прит+иснули'],
 'AMMUNITION GREEN':['Бэк+а в н+орме','Бек+а в н+ормі'],'AMMUNITION AMBER':['Бэк+а полов+ина','Бек+а полов+ина'],
 'AMMUNITION BLACK':['Бэк+а на исх+оде','Бек+а зак+інчується'],
 'SUNRAY DOWN':['Команд+ир в+ыбыл','Команд+ир в+ибув'],'I HAVE COMMAND':['Пр+инял ком+андование','Прийн+яв ком+андування'],
 /* the section's orders (comms.js, ALL STATIONS) */
 'MOVING NOW':['Пошл+и','Пішл+и'],'BOUND BY PAIRS':['Перек+атами по дво+е','Перек+атами по дв+оє'],
 'HOLD YOUR ARCS':['Держ+ать сектор+а','Трим+ати с+ектори'],'NOBODY MOVES':['Ником+у не дв+игаться','Ніком+у не р+ухатись'],
 'RAPID FIRE ON THAT POSITION':['Б+еглый ог+онь по поз+иции','Шв+идкий в+огонь по поз+иції'],
 'KEEP THEIR HEADS DOWN':['Пусть не выс+овываются','Хай не вис+овуються'],
 'BREAK RIGHT AND GO':['Уход+и впр+аво, пошёл','Відх+одь впр+аво, піш+ов'],'WE HAVE YOU COVERED':['Прикрыв+аем','Прикрив+аємо'],
 'ASSAULT NOW':['Штурм','Штурм'],'MOVE':['Бег+ом','Біг+ом'],
 'BREAK CONTACT':['Вых+одим из бо+я','Вих+одимо з б+ою'],'FALL BACK ON ME':['Отх+одим ко мне','Відх+одимо до м+ене'],
 'ARMOUR FRONT':['Брон+я вперед+и','Брон+я поп+ереду'],'GET THE LAUNCHER UP':['Гранатомёт к бо+ю','Гранатом+ет до б+ою'],
 'TAKE COVER':['В укр+ытие','В укр+иття'],'RETURN FIRE':['Отв+етный ог+онь','В+огонь у в+ідповідь'],
 'ON THE OBJECTIVE':['На объ+екте',"На об'+єкті"],'ALL ROUND DEFENCE':['Кругов+ая обор+она','Кругов+а обор+она'],
 'GO TO GROUND HERE':['Зал+ечь здесь','Зал+ягти тут'],'WAIT FOR THE WORD':['Ждать ком+анды','Чек+ати ком+анди'],
 /* shouts */
 'MEDIC':['М+едика','М+едика'],'HELP':['Помог+ите','Допомож+іть'],'HELP ME':['Помог+ите','Допомож+іть'],'HIT':['Р+анен','Пор+анений'],
 'I AM HIT':['Мен+я задел+о','Мен+е зач+епило'],'MAN DOWN':['Трёхс+отый','Трьохс+отий'],'GRENADE':['Гран+ата','Гран+ата'],
 'GET DOWN':['Лож+ись','Ляг+ай'],'GOING BACK':['Отх+ожу','Відх+оджу'],'INCOMING':['Прилёт','Прил+іт'],'GO':['Пошёл','Піш+ов'],
 'GO, GO, GO':['Пошёл, пошёл, пошёл','Піш+ов, піш+ов, піш+ов'],'ASSAULT':['Штурм','Штурм'],'CHANGING BARREL':['Мен+яю ствол','Мін+яю ствол'],
 'MISFIRE':['Ос+ечка','Ос+ічка'],'STOPPAGE':['Зад+ержка','Затр+имка'],'ON ME':['Ко мне','До м+ене'],'PEEL BACK':['Отх+одим','Відх+одимо'],
 'ALPHA TEAM':['П+ервая гр+уппа','П+ерша гр+упа'],'BRAVO TEAM':['Втор+ая гр+уппа','Др+уга гр+упа'],'COVERING':['Прикрыв+аю','Прикрив+аю'],
 'MOVING':['Пошёл','Піш+ов'],'CLOSE':['Бл+изко','Бл+изько'],
 'CONTACT FRONT':['Прот+ивник вперед+и','Прот+ивник поп+ереду'],'CONTACT LEFT':['Прот+ивник сл+ева','Прот+ивник зл+іва'],
 'CONTACT RIGHT':['Прот+ивник спр+ава','Прот+ивник спр+ава'],'CONTACT REAR':['Прот+ивник сз+ади','Прот+ивник поз+аду'],
 'UP':['Гот+ов','Гот+овий'],'SHORT ROOM':['Мал+ая к+омната','Мал+а кімн+ата'],'CLEAR':['Ч+исто','Ч+исто'],
 'ROOM CLEAR':['К+омната чист+а','Кімн+ата ч+иста'],'BUILDING CLEAR':['Зд+ание ч+исто','Буд+івля ч+иста'],
 'DOOR LEFT':['Дверь сл+ева','Дв+ері зл+іва'],'DOOR RIGHT':['Дверь спр+ава','Дв+ері спр+ава'],'HALLWAY':['Корид+ор','Корид+ор'],
 'COMING IN':['Вхож+у','Зах+оджу'],'COME IN':['Заход+и','Заход+ь'],'COMING OUT':['Выхож+у','Вих+оджу'],'COME OUT':['Выход+и','Виход+ь'],
 'RELOADING':['Перезаряж+аю','Перезарядж+аю'],'GUN DOWN':['Отк+аз','Відм+ова'],'FRAG OUT':['Гран+ата','Гран+ата'],
 'BANG OUT':['Св+етошумовая','Світлошум+ова'],'STATUS':['Докл+ад','Доп+овідь'],'LAST MAN':['Посл+едний','Ост+анній'],
 'COMING THROUGH':['Прохож+у','Прох+оджу'],'STACKED':['На м+есте','На м+ісці'],'POLICE':['Пол+иция','Пол+іція'],
 'SHOW ME YOUR HANDS':['Р+уки покаж+и','Пок+ажи р+уки'],"WHO'S THERE":['Кто там','Хто там']
};
/* An order's task (ai-net.js intent) and a sector's name */
const INTENT     ={ATTACK:['Атаков+ать','Атакув+ати'],ASSAULT:['Штурмов+ать','Штурмув+ати'],SEIZE:['Зан+ять','Зайн+яти'],
 HOLD:['Уд+ерживать','Утр+имувати'],DEFEND:['Оборон+ять','Оборон+яти'],SUPPORT:['Поддерж+ать','Підтр+имати'],OVERWATCH:['Прикр+ыть','Прикр+ити'],
 SCREEN:['Прикр+ыть фланг','Прикр+ити фланг'],RESERVE:['Рез+ерв','Рез+ерв'],STANDBY:['Ждать','Чек+ати'],WITHDRAW:['Отойт+и','Відійт+и'],
 COVER:['Прикр+ыть','Прикр+ити'],CLOSE:['Сбл+изиться','Зблиз+итися'],BATTLE:['В бой','У бій'],ADVANCE:['Выдвиг+аться','Висув+атися'],
 MOVE:['Выдвиг+аться','Висув+атися'],SUPPRESS:['Подав+ить','Придуш+ити'],FLANK:['Обойт+и','Обійт+и'],SECURE:['Закреп+иться','Закріп+итися'],
 CONSOLIDATE:['Закреп+иться','Закріп+итися'],CLEAR:['Зач+истить','Зач+истити'],RECON:['Разв+едка','Розв+ідка']};
const SECTOR     ={CENTRE:['Центр','Центр'],CENTER:['Центр','Центр'],NORTH:['С+евер','Півн+іч'],SOUTH:['Юг','Півд+ень'],EAST:['Вост+ок','Схід'],
 WEST:['З+апад','З+ахід'],FARM:['Ф+ерма','Ф+ерма'],GATE:['Вор+ота','Вор+ота'],HOUSE:['Дом','Б+удинок'],YARD:['Двор',"Подв+ір'я"],DOCK:['Прич+ал','Прич+ал'],
 JUNCTION:['Перекрёсток','Перехр+естя'],HEDGE:['Изг+ородь','Жив+опліт'],TRACK:['Дор+ога','Дор+ога'],BASE:['Б+аза','Б+аза'],HILL:['Выс+ота','Вис+ота']};
/* Callsigns: the families, the Whistle's men by their own, the numbers, and the commander (SUNRAY: the First) */
const CALL     ={UTYOS:'Утёс',KEDR:'Кедр',TERRIKON:'Террик+он',SHAKHTA:'Ш+ахта',BASILISK:'Васил+иск',KESTREL:'Пустельг+а',
 TABAK:'Таб+ак',LOM:'Лом',MONAKH:'Мон+ах',GREK:'Грек',BIBLIOTEKAR:'Библиот+екарь',FONAR:'Фон+арь',KUM:'Кум',DYADYA:'Д+ядя',PESOK:'Пес+ок',
 ZUBILO:'Зуб+ило',KOTEL:'Котёл',SHTREK:'Штрек',LAVA:'Л+ава',MEDVED:'Медв+едь',TIKHIY:'Т+ихий',RYZHIY:'Р+ыжий',DOK:'Док',SEDOY:'Сед+ой',
 BETON:'Бет+он',KOMPAS:'К+омпас',BATYA:'Б+атя',VINT:'Винт',DIZEL:'Д+изель',BABAI:'Баб+ай',KHUDOZHNIK:'Худ+ожник',MUZYKANT:'Музык+ант',
 UCHITEL:'Уч+итель',POCHTALYON:'Почталь+он',KHOLOD:'Х+олод',KRAN:'Кран',UGOL:'+Уголь',OGONYOK:'Огонёк',DOMKRAT:'Домкр+ат',BOTSMAN:'Б+оцман',
 SHAMAN:'Шам+ан',GVOZD:'Гвоздь',PRORAB:'Прор+аб',LIS:'Лис',KOT:'Кот',TUMAN:'Тум+ан',VETER:'В+етер',SEVER:'С+евер',BARS:'Барс',
 KALINA:'Кал+ина',KOPOR:'К+опор',SVIST:'Свист',SKRIPACH:'Скрип+ач',STARIK:'Стар+ик',MALYI:'М+алый',PASTUKH:'Паст+ух',MAYAK:'Ма+як',
 KLYUCH:'Ключ',OSA:'Ос+а',KANAREYKA:'Канар+ейка'};          // (2 Dec) and the drone crews' (drone-crews.js)
const DIGIT     ={ru:['ноль','од+ин','два','три','чет+ыре','пять','шесть','семь','в+осемь','д+евять'],
 uk:['нуль','од+ин','два','три','чот+ири',"п'ять",'шість','сім','в+ісім',"д+ев'ять"]};
const EN_DIGIT     ={ZERO:0,ONE:1,TWO:2,THREE:3,FOUR:4,FIVE:5,SIX:6,SEVEN:7,EIGHT:8,NINE:9,NINER:9};
const TEENS     ={ru:['д+есять','од+иннадцать','двен+адцать','трин+адцать','чет+ырнадцать','пятн+адцать','шестн+адцать','семн+адцать',
 'восемн+адцать','девятн+адцать'],uk:['д+есять','од+инадцять','дван+адцять','трин+адцять','чотирн+адцять',"п'ятн+адцять",'шістн+адцять',
 'сімн+адцять','вісімн+адцять',"дев'ятн+адцять"]};
const TENS     ={ru:['','','дв+адцать','тр+идцать','с+орок','пятьдес+ят','шестьдес+ят','с+емьдесят','в+осемьдесят','девян+осто'],
 uk:['','','дв+адцять','тр+идцять','с+орок',"п'ятдес+ят",'шістдес+ят','сімдес+ят','вісімдес+ят',"дев'ян+осто"]};
const HUNDREDS     ={ru:['','сто','дв+ести','тр+иста','чет+ыреста','пятьс+от','шестьс+от','семьс+от','восемьс+от','девятьс+от'],
 uk:['','сто','дв+істі','тр+иста','чот+ириста',"п'ятс+от",'шістс+от','сімс+от','вісімс+от',"дев'ятс+от"]};
const THOUSAND     ={ru:['т+ысяча','т+ысячи','т+ысяч','две'],uk:['т+исяча','т+исячі','т+исяч','дві']};
/* the form a thousand takes after its number: one, two to four, five and more (and the teens) */
const form=(n        )=>{const a=n%100,b=n%10;return a>10&&a<20?2:b===1?0:b>=2&&b<=4?1:2;};
function cardinal(n        ,lang        )        {
 n=Math.max(0,Math.round(n));
 if(n<10)return DIGIT[lang][n];
 const out          =[];
 if(n>=1000){const k=Math.floor(n/1000);out.push(k===1?THOUSAND[lang][0]:(k===2?THOUSAND[lang][3]:cardinal(k,lang))+' '+THOUSAND[lang][form(k)]);n%=1000;}
 if(n>=100){out.push(HUNDREDS[lang][Math.floor(n/100)]);n%=100;}
 if(n>=20){out.push(TENS[lang][Math.floor(n/10)]);n%=10;if(n)out.push(DIGIT[lang][n]);}
 else if(n>=10)out.push(TEENS[lang][n-10]);
 else if(n>0)out.push(DIGIT[lang][n]);
 return out.join(' ');
}
const numberOf=(words        )=>{const d=words.trim().split(/\s+/).map(w=>EN_DIGIT[w]);return d.every(x=>x!=null)?+d.join(''):null;};
const digitsIn=(words        ,lang        )=>{const d=words.trim().split(/\s+/).map(w=>EN_DIGIT[w]);return d.every(x=>x!=null)?d.map(x=>DIGIT[lang][x]).join(' '):null;};

/* One clause of English in his language, or null where the book has none. */
function clause(c        ,lang        ,pick                     )     {
 const i=lang==='uk'?1:0;
 const e=PH[c];if(e)return pick(e[i]);
 let m;
 if((m=c.match(/^GRID ([A-Z ]+)$/))){const d=digitsIn(m[1],lang);return d?(lang==='uk'?'Квадр+ат ':'Квадр+ат ')+d:null;}
 if((m=c.match(/^RANGE ([A-Z ]+) METRES$/))){const n=numberOf(m[1]);return n==null?null:(lang==='uk'?'Д+альність ':'Д+альность ')+cardinal(n,lang);}   // metres understood, as on a net
 if((m=c.match(/^([A-Z ]+) EFFECTIVE$/))){const n=numberOf(m[1]);return n==null?null:(lang==='uk'?'У стро+ю ':'В стро+ю ')+cardinal(n,lang);}
 if((m=c.match(/^(\d+)$/)))return cardinal(+m[1],lang);
 if((m=c.match(/^([A-Z-]+) SECTOR (.+)$/))){
  const a=INTENT[m[1]],s=SECTOR[m[2]];
  return(a?a[i]:m[1])+' '+(lang==='uk'?'с+ектор':'с+ектор')+' '+(s?s[i]:m[2]);
 }
 return null;
}
/* A callsign in his language, word by word; a word with no Russian (GAT, a station's name) stays as it is */
function callsign(c        ,lang        ){
 return c.trim().split(/\s+/).map(w=>CALL[w]||(w==='SUNRAY'?(lang==='uk'?'П+ерший':'П+ервый'):EN_DIGIT[w]!=null?DIGIT[lang][EN_DIGIT[w]]:w==='UNKNOWN'?(lang==='uk'?'Нев+ідомий':'Неизв+естный'):w)).join(' ');
}
/* The line as he says it on the net or out loud: {text (what he says: his language, or English where it falls back),
   own (true: all of it in his language)}. Seeded by him and the clause, so he says a thing the same way each time. */
VT.say=function(text        ,t     ){
 if(!t||t.net==='en')return{text,own:false};
 const rr=(k        )=>rng(hash(t.key+'|'+k));
 const langOf=(k        )=>t.net==='ru'?'ru':rr(k+':uk')()<t.uk?'uk':'ru';
 const wrap=(s        ,lang        )=>lang==='uk'?'⁅'+s+'⁆':s;
 const pickFor=(k        )=>(alts     )=>Array.isArray(alts)?alts[rr(k+':slang')()<t.slang?1:0]:alts;
 let s=String(text).trim(),head='',tail='',own=true,m;
 /* the call-up: A, THIS IS B -> A, я B (Russian procedure: the called station, then "I am" and his own) */
 if((m=s.match(/^(.+?), THIS IS (.+?), (.*)$/))){const L=langOf('callup');head=wrap(callsign(m[1],L)+', я '+callsign(m[2],L)+'.',L);s=m[3];}
 else if((m=s.match(/^ALL STATIONS (.+?), (.*?)\s*OUT\.?$/))){const L=langOf('callup');head=wrap((L==='uk'?'Ус+ім':'Всем')+', я '+callsign(m[1],L)+'.',L);s=m[2];tail='OUT.';}
 /* the network's special cases: a man down on the net is a dead man (the shout's MAN DOWN is a casualty) */
 if(head)s=s.replace(/MAN DOWN, WOUNDED, NEED MEDIC/,'\u0001WIA').replace(/MAN DOWN/,'\u0001KIA');
 const parts=(s+(tail?' '+tail:'')).split(/(?<=[.!?,])\s+/).filter(Boolean),out          =[];
 for(const part of parts){
  const core=part.replace(/[.!?,]+$/,'').trim(),punct=part.slice(part.replace(/[.!?,]+$/,'').length)||'';
  const L=langOf(core);
  let tr     =null;
  if(core==='\u0001KIA')tr=L==='uk'?'У м+ене двохс+отий':'У мен+я двухс+отый';
  else if(core==='\u0001WIA')tr=L==='uk'?'У м+ене трьохс+отий, потр+ібен м+едик':'У мен+я трёхс+отый, н+ужен м+едик';
  else tr=clause(core,L,pickFor(core));
  if(tr==null){own=false;out.push(part);continue;}
  const q=core==='ACKNOWLEDGE'?'':punct;
  out.push(wrap(tr+q,L));
 }
 return{text:(head?head+' ':'')+out.join(' '),own};
};
/* ---- what he says when it goes wrong, and to get a mate's eye (2 Dec) --------------------------------------------- */
/* Each book: the oaths and how often its speakers reach for each (EST, from how they are heard), those a stoppage and
   a pinning bring out, the mild ones, and the word that gets a man's eye. The coal towns swear in Russian with their
   Ukrainian in it; the Aird and Fenmark in their own English. */
const OATHS     ={
 us:{oath:{'Fuck':6,'Shit':3,'Goddammit':2,'Motherfucker':2,'Son of a bitch':1,'Fuck me':1,'Jesus Christ':1},
  jam:['Come on','Piece of shit','Fucking thing','Not now'],pinned:['Holy shit','Jesus',"We're fucked"],
  mild:['Damn it','Christ','Come on','Oh God'],hey:['Hey']},
 gb:{oath:{'Fuck':6,'Fucking hell':3,'Shit':2,'Bollocks':2,"For fuck's sake":2,'Bastard':1,'Christ':1},
  jam:['Come on you bastard','Fucking thing'],pinned:['Fucking hell','Jesus Christ'],mild:['Bloody hell','Sod it','Christ'],hey:['Oi']},
 sco:{oath:{'Fuck':5,'Fuck sake':4,'{Shite|ʃˈIt}':3,'Ya bastard':2,'Christ':1},
  jam:['Come on ya bastard','Fucking thing'],pinned:['Fucking hell','Jesus'],mild:['Bloody hell','Christ'],hey:['Oi','{Haw|hˈɔː}']},
 nbe:{oath:{'Fuck':5,'{Fuckin|fˈʌkɪn} hell':3,'{Shite|ʃˈIt}':3,'Bastard':1},
  jam:['{Howay|hɐwˈA} man','Fucking thing'],pinned:['{Fuckin|fˈʌkɪn} hell','Jesus'],mild:['Bloody hell','{Howay|hɐwˈA}'],hey:['{Howay|hɐwˈA}','Oi']},
 ru:{oath:{'Бл+ядь':6,'С+ука':4,'Ёб тво+ю мать':2,'Пизд+ец':2,'Нах+уй':1,'Тво+ю мать':2,'Хуйн+я':1},
  jam:['Закл+инило','Да ёб тво+ю мать','С+ука, дав+ай'],pinned:['Пизд+ец','Нас приж+али'],mild:['Чёрт','Бл+ин','Чёрт возьм+и'],hey:['Эй','Сл+ышь']},
 uk:{oath:{'⁅К+урва⁆':4,'Бл+ядь':4,'С+ука':3,'Пизд+ец':2,'⁅Б+ляха⁆':2,'⁅Хр+ін⁆':1,'⁅Тр+ясця тво+їй м+атері⁆':1},
  jam:['⁅Закл+инило⁆','⁅Б+ляха м+уха⁆'],pinned:['⁅Нас прит+иснули⁆','Пизд+ец'],mild:['⁅Ч+орт⁆','⁅Д+ідько⁆'],hey:['⁅Гей⁆','Сл+ышь','⁅Сл+ухай⁆']},
 nl:{oath:{'{Godverdomme|xˌɔtfəRdˈɔmə}':4,'{Verdomme|fəRdˈɔmə}':3,'{Kut|kˈœt}':3,'{Shit|ʃˈɪt}':2,'{Tering|tˈeːRɪŋ}':2,'{Kanker|kˈɑŋkəR}':1,
  '{Klote|klˈoːtə}':1,'{Jezus|jˈeːzœs}':1},jam:['{Kutding|kˈœtdɪŋ}','{Kom op|kɔm ˈɔp}'],pinned:['{Jezus|jˈeːzœs}','{Godverdomme|xˌɔtfəRdˈɔmə}'],
  mild:['{Verdorie|fəRdˈoːRi}','{Jeetje|jˈeːtjə}'],hey:['{Hé|hˈeː}']},
 fy:{oath:{'{Godferdomme|ɣˌɔtfəRdˈɔmə}':4,'{Ferdomme|fəRdˈɔmə}':3,'{Stront|stRˈɔnt}':2,'{Kut|kˈœt}':2},
  jam:['{Kom op|kɔm ˈɔp}'],pinned:['{Godferdomme|ɣˌɔtfəRdˈɔmə}'],mild:['{Ferdoarje|fəRdwˈɑːRjə}'],hey:['{Hee|hˈeː}']},
 vls:{oath:{'{Godverdomme|hˌɔtfəRdˈɔmə}':4,'{Gotverdekke|hˌɔtfəRdˈɛkə}':3,'{Miljaar|mɪljˈaːR}':2,'{Kut|kˈœt}':1},
  jam:['{Allee|ɑlˈeː}'],pinned:['{Miljaar|mɪljˈaːR}'],mild:['{Verdekke|fəRdˈɛkə}'],hey:['{Hela|hˈeːlɑ}']},
 da:{oath:{'{For helvede|fʌ hˈɛlvəðə}':4,'{Fandens|fˈanəns}':3,'{Lort|lˈoɐd}':2,'{Pis|pˈis}':2,'{Satan|sˈæːtan}':1,'{Kraftedeme|kRˌɑftədˈeːmə}':1,
  '{Fuck|fˈɔk}':2},jam:['{Kom nu|kʌm nˈu}'],pinned:['{For helvede|fʌ hˈɛlvəðə}'],mild:['{Pokkers|pˈʌkɐs}','{Pokker|pˈʌkɐ}'],hey:['{Hey|hˈaj}','{Hallo|halˈo}']},
 no:{oath:{'{Faen|fˈɑːən}':5,'{Helvete|hˈɛlvətə}':2,'{Jævla|jˈɛːvlɑ}':2,'{Satan|sˈɑːtɑn}':1,'{Dritt|dRˈɪt}':2,'{Fy faen|fˈyː fˈɑːən}':2},
  jam:['{Kom igjen|kɔm ɪjˈɛn}'],pinned:['{Faen|fˈɑːən}'],mild:['{Pokker|pˈɔkəR}','{Søren|sˈøːRən}'],hey:['{Hei|hˈæɪ}']},
 de:{oath:{'{Scheiße|ʃˈIsə}':6,'{Verdammt|fɐdˈamt}':3,'{Verdammte Scheiße|fɐdˈamtə ʃˈIsə}':2,'{Scheißdreck|ʃˈIsdRɛk}':1,'{Mist|mˈɪst}':2,
  '{Kacke|kˈakə}':1,'{Fuck|fˈak}':1},jam:['{Scheißding|ʃˈIsdɪŋ}','{Komm schon|kɔm ʃˈoːn}'],pinned:['{Verdammte Scheiße|fɐdˈamtə ʃˈIsə}'],
  mild:['{Mist|mˈɪst}','{Mensch|mˈɛnʃ}'],hey:['{He|hˈeː}']},
 rm:{oath:{'{Gopfertammi|ɡˈɔpfəRtˌami}':4,'{Huere Siech|hˈuəRə zˈiəx}':3,'{Schiisse|ʃˈiːsə}':3,'{Diavel|diˈavəl}':1},
  jam:['{Huere Dräck|hˈuəRə dRˈɛk}'],pinned:['{Gopfertammi|ɡˈɔpfəRtˌami}'],mild:['{Herrgott|hˈɛRɡɔt}'],hey:['{He|hˈeː}','{Hoi|hˈY}']}
};
/* His book: his first language's; an Englishman's by where he is from. */
VT.oathBook=function(t     ){
 if(!t)return OATHS.us;
 if(t.l1==='en')return OATHS[t.region==='sco'?'sco':t.region==='nbe'?'nbe':t.base==='gb'?'gb':'us'];
 return OATHS[t.l1]||OATHS.us;
};
const pickOf=(list          ,r            )=>list[Math.floor(r()*list.length)%list.length];
/* An outburst (oaths.js: {kind, n, k, mild, level}): n oaths, his two favourites first and again, now and then what this
   trouble brings out. A man under fire says a short word over (fuck, fuck, fuck: three at most), never a long one; a run
   of one word is joined by commas, the next word comes after a stop. Seeded by him and the outburst, so a replay says
   the same. */
const short=(w        )=>!/\s/.test(w.replace(/\|[^}]*\}/,''));          // one word (a braced one's sounds aside)
const lowerFirst=(w        )=>w.replace(/^([{⁅]?)(.)/,(_        ,a        ,b        )=>a+b.toLowerCase());
VT.oaths=function(t     ,o     ,key      ){
 o=o||{};
 const B=VT.oathBook(t),k=String(key??(t&&t.key)??'?'),r=rng(hash(k+'|oath|'+(o.k??0))),f=rng(hash(k+':oaths'));
 const a=draw(B.oath,f);let b=draw(B.oath,f);for(let i=0;i<4&&b===a;i++)b=draw(B.oath,f);
 const n=Math.max(1,Math.min(o.mild?2:5,o.n|0||1)),own=B[o.kind]||null,stop=o.level==='raised'?'.':'!';
 let out='',last='',run=0;
 for(let i=0;i<n;i++){
  let w        ;
  if(o.mild)w=pickOf(B.mild,r);
  else if(i===0)w=own&&r()<.4?pickOf(own,r):a;
  else{const x=r();w=x<.45?last:x<.7?a:x<.85?b:draw(B.oath,r);}
  /* said over only if it is short, and three times at most */
  for(let j=0;j<6&&i>0&&w===last&&(!short(w)||run>=3);j++)w=o.mild?pickOf(B.mild,r):draw(B.oath,r);
  run=i>0&&w===last?run+1:1;
  out+=i===0?w:w===last?', '+lowerFirst(w):stop+' '+w;
  last=w;
 }
 return out+stop;
};
/* Oaths through a line said in fear (oaths.js oathPast: x, how far past his rung he is): at each pause between his
   clauses an oath with a chance that grows with x (from a quarter at his rung to four in five), his favourite where it
   is short, and he may start with one; a clause that ended is ended again on the oath (..., бл+ядь!), one that goes on
   carries it as a filler (..., бл+ядь, ...). Never inside his Ukrainian (the marks), and the mild words for a mild man.
   Seeded by him, the take and the line. */
VT.pepper=function(t     ,text        ,x        ,key      ,take      ,mild          ){
 if(!(x>=0)||!text)return text;
 const B=VT.oathBook(t),k=String(key??(t&&t.key)??'?'),r=rng(hash(k+'|pepper|'+(take??0)+'|'+text)),f=rng(hash(k+':oaths'));
 /* the short ones, as often as his people reach for each (the book's weights) */
 const W     ={};for(const w in B.oath)if(short(w))W[w]=B.oath[w];
 const list=mild?B.mild.filter(short):Object.keys(W),fav=draw(B.oath,f);
 if(!list.length)return text;
 const word=()=>mild?pickOf(list,r):short(fav)&&r()<.6?fav:draw(W,r);
 const p=clamp(.25+.35*x,0,.8),parts=String(text).split(/(?<=[.!?,])\s+/);
 let out=r()<clamp(.3+.4*x,0,.9)?word()+'! ':'',depth=0;
 for(let i=0;i<parts.length;i++){
  let part=parts[i];
  for(const ch of part){if(ch==='⁅')depth++;else if(ch==='⁆')depth--;}
  if(i<parts.length-1&&depth<=0&&r()<p){
   const m=part.match(/^(.*?)([.!?,]+)$/);
   if(m)part=m[2]===','?m[1]+', '+lowerFirst(word())+',':m[1]+', '+lowerFirst(word())+m[2];
  }
  out+=(i?' ':'')+part;
 }
 return out;
};
/* A name as a Russian says it: letter for letter into Cyrillic, stressed where such names are (-енко on its е; -ук,
   -ов, -ин on the last syllable; else the one before it). */
const LATIN                   =[[/shch/g,'щ'],[/zh/g,'ж'],[/kh/g,'х'],[/ch/g,'ч'],[/sh/g,'ш'],[/ts/g,'ц'],[/yu/g,'ю'],[/ya/g,'я'],[/yo/g,'ё'],
 [/ye/g,'е'],[/iy\b/g,'ий'],[/yy\b/g,'ый'],[/oo/g,'у'],[/ee/g,'и'],[/th/g,'т'],[/ck/g,'к'],[/ph/g,'ф'],[/c(?=[eiy])/g,'с'],[/qu/g,'кв'],
 [/x/g,'кс'],[/j/g,'дж'],[/w/g,'у'],[/^e/,'э'],[/y(?=[aeiou])/g,'й'],[/([^aeiou])y$/,'$1ий'],[/([aeiouаеиоуюяё])y/g,'$1й'],
 [/a/g,'а'],[/b/g,'б'],[/c/g,'к'],[/d/g,'д'],[/e/g,'е'],[/f/g,'ф'],[/g/g,'г'],[/h/g,'х'],[/i/g,'и'],[/k/g,'к'],[/l/g,'л'],[/m/g,'м'],
 [/n/g,'н'],[/o/g,'о'],[/p/g,'п'],[/q/g,'к'],[/r/g,'р'],[/s/g,'с'],[/t/g,'т'],[/u/g,'у'],[/v/g,'в'],[/y/g,'ы'],[/z/g,'з']];
function cyrName(name        ){
 let c=String(name).toLowerCase().replace(/[^a-z]/g,'');if(!c)return name;
 for(const [re,to] of LATIN)c=c.replace(re,to);
 const at          =[];for(let i=0;i<c.length;i++)if('аеёиоуыэюя'.includes(c[i]))at.push(i);
 if(at.length>1&&!c.includes('ё')){
  const i=/енко$/.test(c)?at[at.length-2]:/(ук|юк|ов|ев|ин|ын)$/.test(c)?at[at.length-1]:at[at.length-2];
  c=c.slice(0,i)+'+'+c.slice(i);
 }
 return c[0].toUpperCase()+c.slice(1);
}
/* To get a mate's eye: the word for it in the language the line is in (his net's: a Dane on an English net says
   "hey"), and the mate's name as that language says it; a mate with a callsign of the coal towns' by it. */
VT.hey=function(t     ,name     ,key      ){
 const k=String(key??(t&&t.key)??'?'),r=rng(hash(k+'|hey|'+name));
 const cyr=t&&(t.net==='ru'||t.net==='mix'),B=cyr?OATHS[t.l1==='uk'?'uk':'ru']:t&&t.l1==='en'?VT.oathBook(t):OATHS.us;
 const w=pickOf(B.hey,r);let n=String(name||'').trim();
 if(!n)return w+'!';
 if(cyr){n=CALL[n.toUpperCase()]||cyrName(n);if(/^⁅/.test(w))n='⁅'+n+'⁆';}
 return w+', '+n+'!';
};
VT._test={readWord,cardinal,form,rulesOf,clause,callsign,RULES,L1,COAST,OATHS,cyrName};
if(typeof module!=='undefined'&&module.exports)module.exports=VT;
})(typeof globalThis!=='undefined'?globalThis:this);
