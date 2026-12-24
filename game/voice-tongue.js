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
 'Kleiland':'de','Haute-Grève':'fr'};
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
 rm:{english:[.35,.75],gb:.55,r:{r:.85,ɹ:.15}},
 /* (7.316) Haute-Grève: less English than the northern coasts learn, taught British at school, and the back r of French,
    which nearly all its speakers keep in English (rw: how commonly, over the .9 the others' r has) */
 fr:{english:[.4,.85],gb:.6,r:{ʁ:.85,ɹ:.15},rw:1.5}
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
  slang:+((army==='militia'||people==='basin'?.45:.15)+.35*r()).toFixed(2),
  /* (7.322) the language his section speaks inside itself, where it has one of its own (a Kleiland section: German) */
  among:p.sectionCoast&&COAST[p.sectionCoast]||null};
};
/* His pace, pauses and tune for a line: his English's, or his own language's when the line is in it. */
const TUNE     ={no:{range:1.2},rm:{range:1.15,pace:1.04},da:{range:.92},south:{pace:.92,range:1.12},newyork:{pace:1.06,range:1.08},
 sco:{range:1.05},nbe:{range:1.08},fr:{range:.92,pace:1.03}};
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
/* (7.316) A word's stress on its last full vowel (not ə or ᵻ; a vowel run's first), as a French speaker puts it; a word
   said with no stress of its own (the, of) is left so */
const FULL=/[AIOQWYaeiouyæɑɒɔɛɜɪʊʌɐœø]/;
function lastStress(ph        ){
 if(!/[ˈˌ]/.test(ph))return ph;
 const s=ph.replace(/[ˈˌ]/g,'');
 let at=-1;for(let i=s.length-1;i>=0;i--)if(FULL.test(s[i])){at=i;break;}
 if(at<0)return ph;
 while(at>0&&FULL.test(s[at-1]))at--;
 return s.slice(0,at)+'ˈ'+s.slice(at);
}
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
 /* (7.316) French (Haute-Grève): no TH (s and z for most, t and d for some), no h, no lax vowels (KIT as FLEECE, FOOT as
    GOOSE), TRAP as its a, STRUT and NURSE as its œ, FACE and GOAT single vowels, no tapped t, no long vowels, CH and J
    now and then as its own ʃ and ʒ, and the stress on the word's last full vowel (French stresses the end of a phrase,
    and its speakers carry that into English words) */
 fr:[[/θ/g,'s',.65],[/θ/g,'t',.3],[/ð/g,'z',.65],[/ð/g,'d',.4],[/h/g,'',1.1],[/ɪ/g,'i',.85],[/ᵻ/g,'i',.7],[/ʊ/g,'u',.8],
  [/æ/g,'a',.75],[/ʌ/g,'œ',.6],[/ɜ/g,'œ',.55],[/ɑ/g,'a',.5],[/ɒ/g,'ɔ',.6],[/A/g,'e',.7],[/[OQ]/g,'o',.7],[/T/g,'t',.95],
  [/ː/g,'',.6],[/ʧ/g,'ʃ',.3],[/ʤ/g,'ʒ',.35],[/^.+$/,lastStress,.9]],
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
 if(!L){L=[...(RULES[t.l1]||[]),...(RULES[t.region]||[])];if(t.r&&t.r!=='ɹ')L.push([/ɹ/g,t.r,(L1[t.l1]&&L1[t.l1].rw)||.9]);LIST.set(k,L);}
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
/* ---- (7.322) German, letter to sound ------------------------------------------------------------------------------ */
/* A stretch of German is written between ‹ and › in its own spelling and read here by the standard language's rules,
   into the symbols Thorsten-Voice/Kokoro was taught (its frontend's espeak-ng German as Kokoro writes it: ei I, au W,
   eu ɔø, z ʦ, tsch ʧ, short ü y, the r a back ʁ before a vowel and ɐ after one, long vowels with ː, no glottal stop):
     STRESS  on a word's first syllable, past a weak prefix marked off with · (ge·fecht, ver·wundet), or where + stands
             before the vowel (Gran+ate); of a compound's parts, marked off with = (Hand=granate), the first carries
             the word's stress and the rest a lesser one. The small words (der, mit, auf) have none of their own.
     LENGTH  a vowel is long doubled (Boot), before h (Ruhe), as ie (hier), before ß (Fuß), and stressed before one
             consonant (Tag, geben); short before two (Mann, Wort, Deckung) and before ch, sch, ck, tz, ng, x. A ː after
             a vowel makes it long where the rule would not (Eːrde).
     WEAK    unstressed e is ə (bitte), and with an r after it ɐ (Feuer, ver·); a weak er- is ɛɐ.
     VOICE   b d g lose their voice at a syllable's end (Hand hant, Tag taːk), and -ig is ɪç; s before a vowel is z; st
             and sp starting a word are ʃt and ʃp; ch after a o u au is x, else ç; v is f, w v, z ʦ, qu kv.
   A word the rules read wrongly is in DE_WORD as it is said (loanwords, mostly); the small words in DE_SMALL. */
const DE_VOW='aeiouäöüyøåæéèêàâôûîïë';
/* each vowel letter's sound long, short, and unstressed */
const DE_V     ={a:['aː','a','a'],e:['eː','ɛ','ə'],i:['iː','ɪ','i'],o:['oː','ɔ','o'],u:['uː','ʊ','u'],ä:['ɛː','ɛ','ɛ'],ö:['øː','œ','ø'],
 ü:['yː','y','y'],y:['yː','y','y'],
 /* a mate's name from another coast, as a German reads its letters */
 ø:['øː','œ','ø'],å:['oː','ɔ','o'],æ:['ɛː','ɛ','ɛ'],é:['eː','e','e'],è:['ɛː','ɛ','ɛ'],ê:['ɛː','ɛ','ɛ'],à:['aː','a','a'],â:['aː','a','a'],
 ô:['oː','ɔ','o'],û:['uː','ʊ','u'],î:['iː','ɪ','i'],ï:['iː','ɪ','i'],ë:['eː','ɛ','ə']};
const DE_DI     ={äu:'ɔø',eu:'ɔø',ei:'I',ai:'I',ey:'I',ay:'I',au:'W',ie:'iː',aa:'aː',ee:'eː',oo:'oː'};
const DE_C=['tsch','sch','chs','ch','ck','tz','ph','th','qu','pf','ng','dt','ss','ß'];
/* the consonants a vowel is short before, as before two */
const DE_SHORT=new Set(['ch','sch','tsch','ck','tz','ng','x','chs','ss','pf']);
const DE_WEAK=new Set(['be','ge','ver','zer','ent','emp','er']);
/* the small words, as they are said with no stress of their own */
const DE_SMALL     ={der:'dɛɐ',die:'diː',das:'das',den:'deːn',dem:'deːm',des:'dɛs',ein:'In',eine:'Inə',einen:'Inən',einem:'Inəm',einer:'Inɐ',
 zu:'ʦuː',zum:'ʦʊm',zur:'ʦuːɐ',im:'ɪm',am:'am',vom:'fɔm',ins:'ɪns',von:'fɔn',mit:'mɪt',auf:'Wf',aus:'Ws',in:'ɪn',an:'an',bei:'bI',
 nach:'naːx',vor:'foːɐ',für:'fyːɐ',und:'ʊnt',oder:'oːdɐ',aber:'aːbɐ',es:'ɛs',er:'eːɐ',sie:'ziː',wir:'viːɐ',ihr:'iːɐ',ich:'ɪç',du:'duː',
 mich:'mɪç',dich:'dɪç',sich:'zɪç',uns:'ʊns',euch:'ɔøç',ist:'ɪst',sind:'zɪnt',hat:'hat',bin:'bɪn',bist:'bɪst',war:'vaːɐ',wird:'vɪɐt',
 nicht:'nɪçt',noch:'nɔx',doch:'dɔx',schon:'ʃoːn',da:'daː',so:'zoː',wo:'voː',was:'vas',wer:'veːɐ',wie:'viː',man:'man',dann:'dan',
 wenn:'vɛn',denn:'dɛn',bis:'bɪs',ab:'ap',ob:'ɔp',hin:'hɪn',her:'heːɐ',mal:'maːl',ja:'jaː','geht\'s':'ɡeːts','gibt\'s':'ɡɪpts',
 mir:'miːɐ',dir:'diːɐ',hier:'hiːɐ'};
/* the words the rules would read wrongly, as they are said (a word given its stress where it is not the first syllable) */
const DE_WORD     ={weg:'vɛk',hoch:'hoːx',nach:'naːx',vierzig:'fɪɐʦɪç',vierzehn:'fɪɐʦeːn',nächste:'nɛːçstə',nächster:'nɛːçstɐ',
 munition:'muniʦjˈoːn',muni:'mˈʊni',position:'poziʦjˈoːn',stellung:'ʃtˈɛlʊŋ',infanterie:'ˈɪnfantəʁiː',sanitäter:'zanitˈɛːtɐ',
 sani:'zˈani',polizei:'poliʦˈI',kontakt:'kɔntˈakt',mg:'ɛmɡˈeː',okay:'okˈeː',patrone:'patʁˈoːnə',patronen:'patʁˈoːnən',
 magazin:'maɡaʦˈiːn',granate:'ɡʁanˈaːtə',sektoren:'zɛktˈoːʁən',sektor:'zˈɛktoːɐ',gebäude:'ɡəbˈɔødə',zurück:'ʦuʁˈyk',
 voraus:'foʁˈWs',vorne:'fˈɔɐnə',vorn:'fˈɔɐn',kamerad:'kaməʁˈaːt',kameraden:'kaməʁˈaːdən',rundum:'ʁʊntˈʊm',meldung:'mˈɛldʊŋ',
 fahrzeug:'fˈaːɐʦɔøk',feuer:'fˈɔøɐ',erde:'ˈeːɐdə',pferd:'pfˈeːɐt',jetzt:'jˈɛʦt',hilfe:'hˈɪlfə',alle:'ˈalə',alles:'ˈaləs',
 nebel:'nˈeːbəl',scheiße:'ʃˈIsə',platt:'plˈat',total:'totˈaːl',zigarette:'ʦiɡaʁˈɛtə',kippe:'kˈɪpə',
 verflucht:'fɐflˈuːxt',sniper:'snˈIpɐ',schütze:'ʃˈyʦə',eins:'ˈIns',null:'nˈʊl',zwo:'ʦvˈoː'};
const DE_VSYM=/[aeiouyøœɛɪʊɔəɐIWYAO]/;
/* a word's sounds with its stress where it falls (a word that says where, the lesser stress of a compound's later part) */
const stressAt=(ph        ,mark        )=>{
 if(/[ˈˌ]/.test(ph))return!mark?ph.replace(/[ˈˌ]/g,''):mark==='ˌ'?ph.replace('ˈ','ˌ'):ph;
 if(!mark)return ph;
 const i=ph.search(DE_VSYM);return i<0?ph:ph.slice(0,i)+mark+ph.slice(i);
};
/* One part of a word (no =), its stress mark (ˈ, ˌ, or none) */
function readDePart(w        ,mark        ){
 const T       =[];let plus=-1,pre=-1;
 for(let i=0;i<w.length;){
  const c=w[i];
  if(c==='+'){plus=T.length;i++;continue;}
  if(c==='·'){pre=T.length;i++;continue;}
  if(c==='ː'){for(let j=T.length-1;j>=0;j--)if(T[j].v){T[j].long=true;break;}i++;continue;}
  if(c==="'"||c==='’'){i++;continue;}
  if(DE_VOW.includes(c)){
   const two=w.slice(i,i+2);
   if(DE_DI[two]){T.push({v:two,di:DE_DI[two]});i+=2;continue;}
   T.push({v:c});i++;continue;
  }
  /* -tion: ʦj before its stressed o (Position, Munition) */
  if(w.startsWith('tion',i)){T.push({c:'ʦ',tion:true},{c:'j'});if(plus<0)plus=T.length;i+=2;continue;}
  let g='';for(const k of DE_C)if(w.startsWith(k,i)){g=k;break;}
  if(g){T.push({c:g});i+=g.length;continue;}
  const dbl=w[i+1]===c;T.push({c,dbl});i+=dbl?2:1;
 }
 const V=T.map((t,i)=>t.v?i:-1).filter(i=>i>=0);
 if(!V.length)return T.map(t=>t.c).join('');
 /* the stressed vowel: + marks it; past a weak prefix marked off; else the first */
 let st=plus>=0?V.find(i=>i>=plus)??V[0]:V[0];
 if(plus<0&&pre>0&&DE_WEAK.has(T.slice(0,pre).map(t=>t.v||t.c).join('')))st=V.find(i=>i>=pre)??V[0];
 const next=(i        )=>T[i+1],isV=(t     )=>!!(t&&t.v);
 /* what follows each vowel up to the next vowel */
 const after=(i        )=>{const out       =[];for(let j=i+1;j<T.length&&!T[j].v;j++)out.push(T[j]);return out;};
 let out='';
 for(let i=0;i<T.length;i++){
  const t=T[i];
  if(t.v){
   const cs=after(i),stressed=i===st,open=cs.length===0||cs.length===1&&!cs[0].dbl&&!DE_SHORT.has(cs[0].c)&&isV(T[i+2]);
   let s        ;
   if(t.di)s=t.di;
   else if(t.long||cs[0]&&cs[0].c==='h'&&i+1!==pre)s=DE_V[t.v][0];   // an h that opens the next part is said (ge·habt)
   else if(stressed){
    if(!cs.length)s=DE_V[t.v][0];
    else if(cs.length===1)s=cs[0].c==='ß'?DE_V[t.v][0]:DE_SHORT.has(cs[0].c)||cs[0].dbl||cs[0].c==='x'?DE_V[t.v][1]:DE_V[t.v][0];
    else s=cs[0].c==='ß'?DE_V[t.v][0]:DE_V[t.v][1];
   }
   else if(t.v==='e'){
    const r=cs[0]&&cs[0].c==='r'&&!isV(T[i+2]);
    /* a weak er- at the start, -er and ver- unstressed */
    if(r&&i===0)s='ɛɐ';else if(r)s='ɐ';else s='ə';
    if(r)cs[0].gone=true;
   }
   else s=open?DE_V[t.v][2]:DE_V[t.v][1];
   out+=(stressed?mark:'')+s;
   continue;
  }
  if(t.gone)continue;
  const c=t.c,n=next(i),p=T[i-1],start=i===0||i===pre;
  /* a syllable's end: before another consonant (not one it opens a syllable with: bl, dr, gr) or at the part's end */
  const onset=n&&(n.c==='l'||n.c==='r')&&isV(T[i+2]),coda=!n||!isV(n)&&!onset;
  let s='';
  switch(c){
   case'b':s=coda?'p':'b';break;
   case'd':s=coda?'t':'d';break;
   case'g':s=coda?(p&&p.v==='i'&&i-1!==st?'ç':'k'):'ɡ';break;
   case'h':s=isV(n)&&(start||!isV(p))?'h':'';break;
   case'r':s=isV(n)?'ʁ':'ɐ';break;
   case's':
    if(start&&n&&(n.c==='t'||n.c==='p'))s='ʃ';
    else s=isV(n)&&(start||isV(p)||p&&'lmnr'.includes(p.c))?'z':'s';
    break;
   case'ss':case'ß':s='s';break;
   case'sch':s='ʃ';break;case'tsch':s='ʧ';break;case'chs':s='ks';break;
   case'ch':s=start?(n&&(/^[aour]/.test(n.v||n.c||''))?'k':'ç'):p&&(p.v==='a'||p.v==='o'||p.v==='u'||p.di==='W')?'x':'ç';break;
   case'ck':s='k';break;case'tz':case'z':s='ʦ';break;case'x':s='ks';break;case'qu':s='kv';break;case'ph':s='f';break;
   case'th':case'dt':s='t';break;case'pf':s='pf';break;case'ng':s='ŋ';break;case'v':s='f';break;case'w':s='v';break;
   case'c':s=n&&/^[eiä]/.test(n.v||'')?'ʦ':'k';break;
   case'n':s=n&&n.c==='k'?'ŋ':'n';break;
   default:s=t.tion?'ʦ':c;
  }
  if(s&&out.endsWith(s)&&s.length===1&&!DE_VSYM.test(s))continue;   // the same sound twice where a part meets a part
  out+=s;
 }
 return out;
}
/* One German word as it is said, stressed (mark: ˈ) or not (a small word: ''). */
function readDe(word        ,small          ){
 const w=word.toLowerCase().replace(/[’]/g,"'"),bare=w.replace(/[+·=ː]/g,'');
 if(DE_SMALL[bare]!=null&&!w.includes('='))return small===false||w.includes('+')?stressAt(DE_SMALL[bare],'ˈ'):DE_SMALL[bare];
 const parts=w.split('=');
 let main=parts.findIndex(x=>x.includes('+'));if(main<0)main=0;
 return parts.map((x,k)=>{
  const b=x.replace(/[+·ː]/g,''),m=k===main?'ˈ':'ˌ';
  if(DE_WORD[b]!=null)return stressAt(DE_WORD[b],m);
  if(DE_SMALL[b]!=null&&parts.length>1)return k===main?stressAt(DE_SMALL[b],m):DE_SMALL[b];   // fünf=und=zwanzig
  return readDePart(x,m);
 }).join('');
}
/* A run of German (between ‹ and ›) as the model's tokens: [{text, ph, ws}] */
VT.readDe=function(text        ){
 const out       =[];
 const re=/([\p{L}+·=ː'’]+)|([,.!?;—…]+)|(\s+|-)/gu;let m;
 while((m=re.exec(text))){
  if(m[1]){out.push({text:m[1].replace(/[+·=ː]/g,''),ph:readDe(m[1]),ws:''});continue;}
  if(m[2]){out.push({text:m[2],ph:m[2][0]==='…'?'…':m[2][0],ws:''});continue;}
  if(out.length)out[out.length-1].ws=' ';
 }
 return out;
};
VT.deWord=readDe;
/* A line of German in the reader's marks, each clause between its own ‹ › (so an oath may come between two) */
const deLine=(s        )=>String(s).replace(/[^,.!?]+/g,(w        )=>{const x=w.trim();if(!x)return w;
 return(w.match(/^\s*/)       )[0]+'‹'+x+'›'+(w.match(/\s*$/)       )[0];});
VT.deLine=deLine;

/* A whole line, Latin and Cyrillic stretches each read their own way: the English through misaki (G) in his
   dictionary and then his accent, the Russian and Ukrainian here. Returns {tokens} as G.phonemize does. */
VT.tokens=function(text        ,t     ,G     ,model         ){
 /* Cyrillic outside the marks is Russian (VT.say marks the Ukrainian) */
 const lex=t&&t.base==='gb'&&G.lexGB?G.lexGB:G.lex,own='ru';
 /* (2 Dec) a word in braces is said as its sounds are written, his own r for R */
 const BR       =[];
 text=String(text).replace(/\{([^|{}]+)\|([^{}]+)\}/g,(_        ,w        ,ph        )=>{BR.push({text:w,ph:ph.replace(/R/g,(t&&t.r)||'ɹ')});return'\u0002'+(BR.length-1)+'\u0002';});
 const words=String(text).match(/\S+\s*/g)||[],runs       =[];
 let lang=own,de=false;
 for(const w of words){
  const bm=w.match(/^\u0002(\d+)\u0002(\S*?)(\s*)$/);
  if(bm){runs.push({brace:BR[+bm[1]],punct:bm[2],text:w});continue;}
  /* (7.322) a German stretch, between ‹ and › */
  if(w.includes('‹'))de=true;
  if(de){const top=runs[runs.length-1];if(top&&top.de&&!top.shut)top.text+=w;else runs.push({de:true,text:w});
   if(w.includes('›')){de=false;runs[runs.length-1].shut=true;}continue;}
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
  else if(r.de)tk=VT.readDe(body.replace(/[‹›]/g,' '));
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
 'TARGET DOWN':['Цель пораж+ена','Ціль ур+ажена'],      // (News 7.413) a man reported, and since seen to be down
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
 'SHOW ME YOUR HANDS':['Р+уки покаж+и','Пок+ажи р+уки'],"WHO'S THERE":['Кто там','Хто там'],
 /* (7.316) the company commander's brief at the start (side-picture.ts): the fixed clauses; the rest below (brief) */
 'ORDERS':['Сл+ушай прик+аз','Сл+ухай нак+аз'],'BREAK':['Д+алее','Д+алі'],'OUR TASK':['Н+аша зад+ача','Н+аше завд+ання'],
 'OUR TASK AS BRIEFED':['Зад+ача согл+асно прик+азу','Завд+ання зг+ідно з нак+азом'],
 'EXPECT HIM TO ADVANCE':['Предполож+ительно, перейдёт в наступл+ение','Ймов+ірно, перейд+е в н+аступ'],
 'EXPECT HIM TO HOLD':['Предполож+ительно, б+удет уд+ерживать поз+иции','Ймов+ірно, утр+имуватиме поз+иції'],
 'PATROL REPORTS NOTHING SEEN':['Разв+едка докл+адывает: прот+ивник не обнар+ужен','Розв+ідка доповід+ає: прот+ивника не в+иявлено'],
 'WITHIN THE HOUR':['Срок — час','Т+ермін — год+ина'],
 /* (7.316) a line said off the book (VT.loosen, below): the clauses a pressed man's net carries */
 'INFANTRY':['Пех+ота','Піх+ота'],'ALL QUIET':['Т+ихо','Т+ихо'],
 'AMMO GREEN':[['Бэк+а в н+орме','С патр+онами пор+ядок'],['Бек+а в н+ормі','З наб+оями пор+ядок']],
 'STILL THERE':['Всё ещё там','Д+осі там'],'ENEMY STILL THERE':['Прот+ивник всё ещё там','Прот+ивник д+осі там'],
 'TAKING FIRE':[['Под огнём','Раб+отают по нам'],['Під вогн+ем','Пр+ацюють по нас']],
 /* (7.316) a battery's words to its observer (fire-support.js): the round is away, the round is about to land */
 'SHOT':[['В+ыстрел','В+ыход'],['Постр+іл','В+ихід']],'SPLASH':['Подлёт','Підл+іт']
};
/* (At his elbow 7.418) a target shown to the man beside him, or shouted (mates-word.ts mateWords): by the clock, and what it is by.
   A Russian says it by the hours (two of them, five of them), a Ukrainian by which hour it is */
PH.THERE=['Вон там','Он там'];PH.SNIPER=['Сн+айпер','Сн+айпер'];
const HOUR     ={ONE:['час','п+ершу'],TWO:['два час+а','др+угу'],THREE:['три час+а','тр+етю'],FOUR:['чет+ыре час+а','четв+ерту'],
 FIVE:['пять час+ов',"п'+яту"],SIX:['шесть час+ов','ш+осту'],SEVEN:['семь час+ов','сь+ому'],EIGHT:['в+осемь час+ов','в+осьму'],
 NINE:['д+евять час+ов',"дев'+яту"],TEN:['д+есять час+ов','дес+яту'],ELEVEN:['од+иннадцать час+ов','один+адцяту'],
 TWELVE:['двен+адцать час+ов','дван+адцяту']};
const BESIDE     ={BUILDING:['у зд+ания','б+іля буд+івлі'],TREE:['у д+ерева','б+іля д+ерева'],SANDBAGS:['у мешк+ов','б+іля мішк+ів'],
 FENCE:['у заб+ора','б+іля парк+ану'],WRECK:['у подб+итой маш+ины','б+іля підб+итої маш+ини'],WALL:['у стен+ы','б+іля стін+и']};
/* An order's task (ai-net.js intent) and a sector's name */
const INTENT     ={ATTACK:['Атаков+ать','Атакув+ати'],ASSAULT:['Штурмов+ать','Штурмув+ати'],SEIZE:['Зан+ять','Зайн+яти'],
 HOLD:['Уд+ерживать','Утр+имувати'],DEFEND:['Оборон+ять','Оборон+яти'],SUPPORT:['Поддерж+ать','Підтр+имати'],OVERWATCH:['Прикр+ыть','Прикр+ити'],
 SCREEN:['Прикр+ыть фланг','Прикр+ити фланг'],RESERVE:['Рез+ерв','Рез+ерв'],STANDBY:['Ждать','Чек+ати'],WITHDRAW:['Отойт+и','Відійт+и'],
 COVER:['Прикр+ыть','Прикр+ити'],CLOSE:['Сбл+изиться','Зблиз+итися'],BATTLE:['В бой','У бій'],ADVANCE:['Выдвиг+аться','Висув+атися'],
 MOVE:['Выдвиг+аться','Висув+атися'],SUPPRESS:['Подав+ить','Придуш+ити'],FLANK:['Обойт+и','Обійт+и'],SECURE:['Закреп+иться','Закріп+итися'],
 CONSOLIDATE:['Закреп+иться','Закріп+итися'],CLEAR:['Зач+истить','Зач+истити'],RECON:['Разв+едка','Розв+ідка']};
const SECTOR     ={CENTRE:['Центр','Центр'],CENTER:['Центр','Центр'],NORTH:['С+евер','П+івніч'],SOUTH:['Юг','П+івдень'],EAST:['Вост+ок','Схід'],   // пі́вніч the north (півні́ч is midnight)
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
 KLYUCH:'Ключ',OSA:'Ос+а',KANAREYKA:'Канар+ейка',          // (2 Dec) and the drone crews' (drone-crews.js)
 /* (7.316) the war's aircraft by their names in his language (war-air.js: the Mi-24's Hind is its crews' crocodile) */
 HOG:'Каб+ан',TUSK:'Клык',ROOK:'Грач',FROG:'Ж+аба',REAPER:'Жнец',VIKING:'Вар+яг',HIND:'Крокод+ил',MAMBA:'М+амба',TALON:'К+оготь',
 /* and the batteries' (fire-support.js): the mortars a samovar, as the men who serve them call one */
 TUBES:'Самов+ар',STEEL:'Сталь'};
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

/* ---- (7.316) the brief: what the side knows, said at the start (side-picture.ts) ----------------------------------- */
/* The brief counts in words, as a sentence does (ONE THOUSAND FOUR HUNDRED, TWENTY ONE), where a grid goes digit by
   digit. In Russian and Ukrainian a count bends what it counts: one, two to four, five and more each take their own
   form of the noun (form), a feminine noun wants одна and две or дві, and "a minute ago" wants the accusative (одну). */
const EN_NUM     ={...EN_DIGIT,TEN:10,ELEVEN:11,TWELVE:12,THIRTEEN:13,FOURTEEN:14,FIFTEEN:15,SIXTEEN:16,SEVENTEEN:17,EIGHTEEN:18,
 NINETEEN:19,TWENTY:20,THIRTY:30,FORTY:40,FIFTY:50,SIXTY:60,SEVENTY:70,EIGHTY:80,NINETY:90};
function enNumber(words        ){
 let all=0,cur=0,any=false;
 for(const w of words.trim().split(/[\s-]+/)){
  if(w==='AND')continue;
  if(EN_NUM[w]!=null)cur+=EN_NUM[w];
  else if(w==='HUNDRED')cur=(cur||1)*100;
  else if(w==='THOUSAND'){all+=(cur||1)*1000;cur=0;}
  else return null;
  any=true;
 }
 return any?all+cur:null;
}
const fem=(n        ,lang        ,acc          )=>cardinal(n,lang).replace(/(^| )од\+ин$/,'$1'+(acc?'одн+у':'одн+а')).replace(/(^| )два$/,'$1'+(lang==='uk'?'дві':'две'));
/* a number and its noun, the noun in the form the number asks for: forms [one, two to four, five and more] */
const counted=(n        ,lang        ,forms          ,f          ,acc          )=>(f?fem(n,lang,acc):cardinal(n,lang))+' '+forms[form(n)];
/* each [Russian, Ukrainian] */
const BR     ={
 /* how many men, "up to" (до) a section, a platoon: the strength a report gives */
 strength:{'A TEAM':['до гр+уппы','до гр+упи'],'A SECTION':['до отдел+ения','до відд+ілення'],'TWO SECTIONS':['до двух отдел+ений','до двох відд+ілень'],
  'A PLATOON':['до взв+ода','до взв+оду'],'TWO PLATOONS':['до двух взв+одов','до двох взв+одів'],'A COMPANY':['до р+оты','до р+оти']},
 infantry:['пех+оты','піх+оти'],
 vehicle:[['един+ица т+ехники','един+ицы т+ехники','един+иц т+ехники'],['один+иця т+ехніки','один+иці т+ехніки','один+иць т+ехніки']],
 position:[['поз+иция','поз+иции','поз+иций'],['поз+иція','поз+иції','поз+ицій']],
 man:[['челов+ек','челов+ека','челов+ек'],['ос+оба','ос+оби','ос+іб']],
 km:[['килом+етр','килом+етра','килом+етров'],['кілом+етр','кілом+етри','кілом+етрів']],
 hour:[['час','час+а','час+ов'],['год+ина','год+ини','год+ин']],hourAgo:[['час','час+а','час+ов'],['год+ину','год+ини','год+ин']],
 minute:[['мин+ута','мин+уты','мин+ут'],['хвил+ина','хвил+ини','хвил+ин']],minuteAgo:[['мин+уту','мин+уты','мин+ут'],['хвил+ину','хвил+ини','хвил+ин']],
 point:{EAST:['вост+ок','схід'],'SOUTH-EAST':['+юго-вост+ок','п+івденний схід'],SOUTH:['юг','п+івдень'],'SOUTH-WEST':['+юго-з+апад','п+івденний з+ахід'],
  WEST:['з+апад','з+ахід'],'NORTH-WEST':['с+еверо-з+апад','п+івнічний з+ахід'],NORTH:['с+евер','п+івніч'],'NORTH-EAST':['с+еверо-вост+ок','п+івнічний схід']},
 /* which of two same-named places (N. ZORVILLE): a village is he, a hill (высота) she; as named, and as the task's object */
 side:{NORTH:[['С+еверный','С+еверная','С+еверную'],['П+івнічний','П+івнічна','П+івнічну']],SOUTH:[['+Южный','+Южная','+Южную'],['П+івденний','П+івденна','П+івденну']],
  EAST:[['Вост+очный','Вост+очная','Вост+очную'],['Сх+ідний','Сх+ідна','Сх+ідну']],WEST:[['З+ападный','З+ападная','З+ападную'],['З+ахідний','З+ахідна','З+ахідну']]},
 /* the task's verb where the brief's task differs from an order's (INTENT) */
 verb:{SECURE:['Вз+ять под контр+оль','Вз+яти під контр+оль'],WITHDRAW:['Отойт+и на','Відійт+и на']},
 thing:{'A VEHICLE':['одн+а един+ица т+ехники','одн+а один+иця т+ехніки'],'A MACHINE GUN':['пулемёт','кулем+ет'],
  'AN ANTI-TANK TEAM':['противот+анковый расчёт','протит+анковий розрах+унок'],'A MARKSMAN':['сн+айпер','сн+айпер']}
};
const andOf=(a          ,lang        )=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(lang==='uk'?' і ':' и ')+a[a.length-1];
/* A place as the net names it, as named or as the task's object: HILL 54 is высота 54 (высоту, the object); a name of
   the map's own (JORVILLE) stays as it is written, a foreign name said in his accent, as a man reads it off his map */
function placeSaid(p        ,lang        ,acc         )             {
 const i=lang==='uk'?1:0;let m;
 if((m=p.match(/^(NORTH|SOUTH|EAST|WEST) (.+)$/))){
  const rest=placeSaid(m[2],lang,acc);if(rest==null)return null;
  return BR.side[m[1]][i][/^HILL \d+$/.test(m[2])?(acc?2:1):0]+' '+rest.replace(/^[А-ЯЁІЇЄҐ]/,(c        )=>c.toLowerCase());
 }
 if((m=p.match(/^HILL (\d+)$/)))return(lang==='uk'?(acc?'вис+оту ':'вис+ота '):(acc?'выс+оту ':'выс+ота '))+cardinal(+m[1],lang);
 if(p==='THE OBJECTIVE')return lang==='uk'?"об'+єкт":'объ+ект';
 if(SECTOR[p])return SECTOR[p][i];
 return /^[A-Z][A-Z'-]*$/.test(p)?p:null;
}
function placesSaid(list        ,lang        ,acc         ){
 const out          =[];
 for(const p of list.split(/,? AND |, /)){const s=placeSaid(p.trim(),lang,acc);if(s==null)return null;out.push(s);}
 return andOf(out,lang);
}
/* ONE HOUR, TWO HOURS, TWENTY MINUTES: as long ago */
function agoSaid(s        ,lang        ){
 const m=s.match(/^(.+?) (HOURS?|MINUTES?)$/);if(!m)return null;
 const n=enNumber(m[1]);if(n==null)return null;
 const i=lang==='uk'?1:0,hour=m[2][0]==='H',forms=(hour?BR.hourAgo:BR.minuteAgo)[i];
 return(n===1?forms[0]:counted(n,lang,forms,lang==='uk'||!hour,true))+(lang==='uk'?' том+у':' наз+ад');
}
const vehiclesSaid=(s        ,lang        )=>{
 const m=s.match(/^(A|[A-Z -]+?) VEHICLES?$/),n=m?(m[1]==='A'?1:enNumber(m[1])):null;
 return n==null?null:counted(n,lang,BR.vehicle[lang==='uk'?1:0],true);
};
function thingSaid(s        ,lang        ){
 const i=lang==='uk'?1:0;if(BR.thing[s])return BR.thing[s][i];
 const m=s.match(/^(.+) (MAN|MEN)$/),n=m?enNumber(m[1]):null;
 return n==null?null:counted(n,lang,BR.man[i],lang==='uk');
}
/* The brief's clauses that change with what the side knows; null where the clause is not one of them */
function briefClause(c        ,lang        ){
 const i=lang==='uk'?1:0;let m;
 if((m=c.match(/^ABOUT (A TEAM|A SECTION|TWO SECTIONS|A PLATOON|TWO PLATOONS|A COMPANY)(?: AND (.+))?$/))){
  const v=m[2]?vehiclesSaid(m[2],lang):'';
  return v==null?null:BR.strength[m[1]][i]+' '+BR.infantry[i]+(v?', '+v:'');
 }
 if(/VEHICLES?$/.test(c))return vehiclesSaid(c,lang);
 if((m=c.match(/^(.+) POSITIONS?$/))){const n=enNumber(m[1]);return n==null?null:counted(n,lang,BR.position[i],true);}
 if(BR.point[c])return(lang==='uk'?'Напр+ямок ':'Направл+ение ')+BR.point[c][i];
 if((m=c.match(/^(.+) (METRES|KILOMETRES?)$/))){
  const n=enNumber(m[1]);if(n==null)return null;
  return(lang==='uk'?'Д+альність ':'Д+альность ')+(m[2]==='METRES'?cardinal(n,lang):counted(n,lang,BR.km[i]));   // metres understood, as on a net
 }
 if((m=c.match(/^(NO ENEMY )?SEEN FROM THE AIR (.+) AGO$/))){
  const a=agoSaid(m[2],lang);if(a==null)return null;
  if(m[1])return lang==='uk'?'З пов+ітря '+a+' прот+ивника не в+иявлено':'С в+оздуха '+a+' прот+ивник не обнар+ужен';
  return lang==='uk'?'В+иявлений з пов+ітря '+a:'Обнар+ужен с в+оздуха '+a;
 }
 if((m=c.match(/^PATROL REPORTS (.+)$/))){
  const t=m[1].split(/,? AND |, /).map(x=>thingSaid(x.trim(),lang));
  return t.some(x=>x==null)?null:(lang==='uk'?'Розв+ідка доповід+ає: ':'Разв+едка докл+адывает: ')+andOf(t            ,lang);
 }
 if((m=c.match(/^WITHIN (.+) (MINUTES?|HOURS?)$/))){
  const n=enNumber(m[1]);if(n==null)return null;const hour=m[2][0]==='H';
  return(lang==='uk'?'Т+ермін — ':'Срок — ')+counted(n,lang,(hour?BR.hour:BR.minute)[i],lang==='uk'||!hour);
 }
 return null;
}
/* The task and its places (OUR TASK, SEIZE JORVILLE, HILL 55 AND HILL 54): the verb, then each place as its object */
function taskSaid(c        ,lang        ){
 const m=c.match(/^([A-Z]+)(?: (.+))?$/),v=m&&(BR.verb[m[1]]||INTENT[m[1]]);if(!v)return null;
 const at=m [2]?placesSaid(m [2],lang,true):'';
 return at==null?null:v[lang==='uk'?1:0]+(at?' '+at:'');
}

/* One clause of English in his language, or null where the book has none. */
function clause(c        ,lang        ,pick                     )     {
 const i=lang==='uk'?1:0;
 const e=PH[c];if(e)return pick(e[i]);
 let m;
 if((m=c.match(/^GRID ([A-Z ]+)$/))){const d=digitsIn(m[1],lang);return d?(lang==='uk'?'Квадр+ат ':'Квадр+ат ')+d:null;}
 if((m=c.match(/^RANGE ([A-Z ]+) METRES$/))){const n=numberOf(m[1]);return n==null?null:(lang==='uk'?'Д+альність ':'Д+альность ')+cardinal(n,lang);}   // metres understood, as on a net
 if((m=c.match(/^([A-Z ]+) EFFECTIVE$/))){const n=numberOf(m[1]);return n==null?null:(lang==='uk'?'У стро+ю ':'В стро+ю ')+cardinal(n,lang);}
 if((m=c.match(/^(\d+)$/)))return cardinal(+m[1],lang);
 if((m=c.match(/^([A-Z]+) O'CLOCK$/))&&HOUR[m[1]])return'На '+HOUR[m[1]][i]+(i?' год+ину':'');
 if((m=c.match(/^BY THE ([A-Z]+)$/))&&BESIDE[m[1]])return BESIDE[m[1]][i];
 if((m=c.match(/^([A-Z-]+) SECTOR (.+)$/))){
  const a=INTENT[m[1]],s=SECTOR[m[2]];
  return(a?a[i]:m[1])+' '+(lang==='uk'?'с+ектор':'с+ектор')+' '+(s?s[i]:placeSaid(m[2],lang,false)??m[2]);
 }
 /* (7.316) a station called by itself, ahead of its task (UTYOS TWO, MOVE SECTOR ...) */
 const w=c.split(' ');
 if(w.some(x=>CALL[x]||x==='SUNRAY')&&w.every(x=>CALL[x]||x==='SUNRAY'||EN_DIGIT[x]!=null))return callsign(c,lang);
 const b=briefClause(c,lang)??thingSaid(c,lang);if(b!=null)return b;      // (News 7.413) how many he sees: TWO MEN
 if(INTENT[c])return INTENT[c][i];                                  // a task alone (RESERVE)
 return null;
}
/* ---- (7.316) the air net: an aircraft and the man who talks it onto its target ---------------------------------- */
/* Said on the aviation channel only (VT.say's air), where the ground's book would mishear a word (HIT is the aircraft
   hit, not the man). Russian procedure as an army aviation net has it: the controller permits the work (РАБОТУ
   РАЗРЕШАЮ), the pilot sees the target (ЦЕЛЬ ВИЖУ) and goes home to the point (НА ТОЧКУ); a target is given by its
   square, its side and its distance (ЦЕЛЕУКАЗАНИЕ), with no types of control and no five-line, which are NATO's. */
const AIR     ={
 'CHECKING IN':['Подхож+у к рай+ону','Підх+оджу до рай+ону'],'INBOUND':['Сл+едую в рай+он','Пряму+ю в рай+он'],
 'INBOUND TO STATION':['Сл+едую в з+ону ожид+ания','Пряму+ю в з+ону оч+ікування'],
 'ON STATION OVERHEAD':['В з+оне, над в+ами','В з+оні, над в+ами'],'READY FOR TALK-ON':['Гот+ов к навед+ению','Гот+овий до нав+едення'],
 'CONTACT TARGET':[['Цель в+ижу','В+ижу'],['Ціль б+ачу','Б+ачу']],'TALLY TARGET':[['Цель в+ижу','В+ижу'],['Ціль б+ачу','Б+ачу']],
 'CONTACT STROBE':['Ма+як в+ижу','Ма+як б+ачу'],'LOW':['На мал+ой','На мал+ій'],
 'IN HOT':[['Атак+ую','Раб+отаю'],['Атак+ую','Пр+ацюю']],'ABORT':['Отб+ой ат+аки','Відб+ій ат+аки'],
 'FRIENDLIES IN THE TARGET AREA':['Сво+и в рай+оне ц+ели','Сво+ї в рай+оні ц+ілі'],
 'OFF DRY':['В+ыход без примен+ения','В+ихід без застосув+ання'],'NO CLEARANCE':['Разреш+ения нет','Дозв+олу нем+ає'],
 'NO SOLUTION':['Не усп+ел прицел+иться','Не вст+иг приціл+итися'],'OFF':['В+ыход из ат+аки','В+ихід з ат+аки'],
 'WINCHESTER':[['Боекомпл+ект израсх+одован','Пуст+ой'],['Боєкомпл+ект в+итрачено','Пор+ожній']],
 'WEAPONS AWAY':['Сброс','Скид+ання'],'OFF TARGET':['Ухож+у от ц+ели','Відх+оджу від ц+ілі'],
 'RETURNING TO BASE':[['Возвращ+аюсь на аэродр+ом','Ухож+у на т+очку'],['Поверт+аюся на аеродр+ом','Йду на т+очку']],
 'HIT':['Подб+ит','Підб+итий'],'MAYDAY':['Терпл+ю б+едствие','Терпл+ю л+ихо'],'ENGINES OUT':['Отк+аз дв+игателей','Відм+ова двигун+ів'],
 'EJECTING':['Катапульт+ируюсь','Катапульт+уюся'],'MISSILE LAUNCH':['Пуск рак+еты','Пуск рак+ети'],'MISSILE WARNING':['Рак+ета','Рак+ета'],
 'MISSILE':['Рак+ета','Рак+ета'],'YOUR SIX':['Сз+ади','Поз+аду'],'FLARES':['Отстр+еливаю лов+ушки','Відстр+ілюю п+астки'],
 'BREAKING RIGHT':['Ухож+у впр+аво','Відх+оджу впр+аво'],'BREAKING LEFT':['Ухож+у вл+ево','Відх+оджу вл+іво'],
 'UNABLE TO CONTACT OBSERVER':['Нет св+язи с нав+одчиком',"Нем+ає зв'язк+у з нав+ідником"],
 /* the man on the ground */
 'TARGET VEHICLES':['Цель — т+ехника','Ціль — т+ехніка'],'TARGET TROOPS':['Цель — пех+ота','Ціль — піх+ота'],
 'FRIENDLIES NONE':['Сво+их нет','Сво+їх нем+ає'],'FRIENDLIES CLEAR':['Сво+их нет','Сво+їх нем+ає'],
 'CALL CONTACT':['Ув+идишь цель — докл+адывай','Поб+ачиш ціль — доповід+ай'],
 'TYPE 1':['Цель в+ижу','Ціль б+ачу'],'TYPE 2':['Ц+ели не в+ижу','Ц+ілі не б+ачу'],
 'CLEARED HOT':[['Раб+оту разреш+аю','Раб+отай'],['Роб+оту дозвол+яю','Пр+ацюй']],
 'NO OBSERVATION':['Результ+ат не наблюд+аю','Результ+ату не б+ачу'],'GOOD HITS':[['Хорош+о легл+и','Хорош+о'],['Д+обре лягл+и','Д+обре']],
 'REPEAT':['Повтор+и зах+од','Повтор+и з+ахід'],'END OF MISSION':['Раб+оту зак+ончили','Роб+оту зак+інчено'],
 'FROM YOUR HITS':['От тво+их разр+ывов','Від тво+їх розр+ивів'],
 'FIVE LINE':['Целеуказ+ание','Цілевказ+ання'],'MARKED BY IR STROBE':['Обозн+ачен инфракр+асным маяк+ом','Позн+ачений інфрачерв+оним маяк+ом'],
 'READBACK':['Повтор+яю','Повтор+юю'],'DANGER CLOSE':['Бл+изко к сво+им','Бл+изько до сво+їх'],
 'LOOKING':['Ищ+у','Шук+аю'],'HOW COPY':['Как п+онял','Як зрозум+ів'],'CONFIRM YOUR POSITION':['Подтверд+и своё м+есто','Підтверд+и сво+є м+ісце'],
 'AIRCRAFT INBOUND':['Борт на подх+оде','Борт на підль+оті'],'FROM MY POSITION':['От мен+я','Від м+ене'],'FROM THE STROBE':['От маяк+а','Від маяк+а'],
 'CHANGE TO GUN':['Раб+отай п+ушкой','Пр+ацюй гарм+атою'],'GOOD EFFECTS':['Хорош+о','Д+обре'],'TARGET DESTROYED':['Цель уничт+ожена','Ціль зн+ищена'],
 'TARGET DOWN':['Цель пораж+ена','Ціль ур+ажена'],'TARGET STOPPED':['Цель остан+овлена','Ціль зуп+инена'],'TARGET HIT':['Попад+ание','Влуч+ання'],
 'STILL MOVING':['Цель дв+ижется','Ціль р+ухається'],'NO EFFECT':['Без результ+ата','Без результ+ату'],'TARGET STILL THERE':['Цель на м+есте','Ціль на м+ісці'],
 'CLEARED TO LAND':['Пос+адку разреш+аю','Пос+адку дозвол+яю'],'GO AROUND':['Уход+и на втор+ой круг','Йди на др+уге к+оло'],
 'HOVER ONLY':['Т+олько в в+исении','Т+ільки в зав+исанні'],'OBSTRUCTED':['Преп+ятствия','Перешк+оди']
};
/* the eight sides of a compass as "from the west" (genitive) and "to the west" (a correction's, dative or на) */
const AFROM     ={NORTH:['с с+евера','з п+івночі'],'NORTH-EAST':['с с+еверо-вост+ока','з півн+ічного сх+оду'],EAST:['с вост+ока','зі сх+оду'],
 'SOUTH-EAST':['с +юго-вост+ока','з півд+енного сх+оду'],SOUTH:['с +юга','з півдн+я'],'SOUTH-WEST':['с +юго-з+апада','з півд+енного з+аходу'],
 WEST:['с з+апада','із з+аходу'],'NORTH-WEST':['с с+еверо-з+апада','з півн+ічного з+аходу']};
const ATO     ={NORTH:['к с+еверу','на п+івніч'],'NORTH-EAST':['к с+еверо-вост+оку','на півн+ічний схід'],EAST:['к вост+оку','на схід'],
 'SOUTH-EAST':['к +юго-вост+оку','на півд+енний схід'],SOUTH:['к +югу','на п+івдень'],'SOUTH-WEST':['к +юго-з+ападу','на півд+енний з+ахід'],
 WEST:['к з+ападу','на з+ахід'],'NORTH-WEST':['к с+еверо-з+ападу','на півн+ічний з+ахід']};
const metres=(n        ,lang        )=>{const f=form(n);return f===0?'метр':f===1?(lang==='uk'?'м+етри':'м+етра'):(lang==='uk'?'м+етрів':'м+етров');};
const bombs=(n        ,lang        )=>{const f=form(n);return fem(n,lang)+' '+(f===0?'б+омба':f===1?(lang==='uk'?'б+омби':'б+омбы'):'бомб');};
function airClause(c        ,lang        ,pick                     )     {
 const i=lang==='uk'?1:0,uk=lang==='uk';
 const e=AIR[c];if(e)return pick(e[i]);
 let m,n;
 /* a count in figures (8 KILOMETRES) or digit by digit as the net says it (FIVE ZERO METRES) */
 const num=(w        )=>/^\d+$/.test(w)?+w:numberOf(w)??enNumber(w);
 if((m=c.match(/^(\S+) KILOMETRES ([A-Z-]+)$/))&&AFROM[m[2]]&&(n=num(m[1]))!=null)return(uk?'В+ідстань ':'Удал+ение ')+cardinal(n,lang)+', '+AFROM[m[2]][i];
 if((m=c.match(/^IN FROM THE ([A-Z-]+)$/))&&AFROM[m[1]])return(uk?'Заходж+у ':'Захож+у ')+AFROM[m[1]][i];
 if((m=c.match(/^(\S+) REMAINING$/))&&(n=num(m[1]))!=null)return(uk?'Залиш+илось ':'Ост+алось ')+fem(n,lang);
 if((m=c.match(/^([A-Z]+) MK \d+$/))&&(n=enNumber(m[1]))!=null)return'На борт+у '+bombs(n,lang);
 if((m=c.match(/^([A-Z ]+) METRES ([A-Z-]+)$/))&&ATO[m[2]]&&(n=num(m[1]))!=null)return cardinal(n,lang)+' '+metres(n,lang)+' '+ATO[m[2]][i];
 if((m=c.match(/^TARGET ([A-Z-]+) ([A-Z ]+) METRES$/))&&ATO[m[1]]&&(n=num(m[2]))!=null)return(uk?'Ціль ':'Цель ')+ATO[m[1]][i]+', '+cardinal(n,lang)+' '+metres(n,lang);
 if((m=c.match(/^([A-Z-]+) OF TARGET ([A-Z ]+) METRES$/))&&ATO[m[1]]&&(n=num(m[2]))!=null)return cardinal(n,lang)+' '+metres(n,lang)+' '+ATO[m[1]][i]+(uk?' від ц+ілі':' от ц+ели');
 if((m=c.match(/^(TARGET|MY POSITION) GRID ([A-Z ]+)$/))){const d=digitsIn(m[2],lang);return d?(m[1]==='TARGET'?(uk?'Ціль, квадр+ат ':'Цель, квадр+ат '):(uk?'Я в квадр+аті ':'Я в квадр+ате '))+d:null;}
 if((m=c.match(/^FRIENDLIES ([A-Z ]+) METRES$/))&&(n=num(m[1]))!=null)return(uk?'Сво+ї — ':'Сво+и — ')+cardinal(n,lang)+' '+metres(n,lang);
 if((m=c.match(/^FRIENDLIES ([A-Z-]+) ([A-Z ]+)$/))&&ATO[m[1]]&&(n=num(m[2]))!=null)return(uk?'Сво+ї ':'Сво+и ')+ATO[m[1]][i]+', '+cardinal(n,lang)+' '+metres(n,lang);
 if((m=c.match(/^FRIENDLIES INSIDE ([A-Z ]+)$/))&&(n=num(m[1]))!=null)return(uk?'Сво+ї п+оруч, ':'Сво+и р+ядом, ')+cardinal(n,lang);
 if((m=c.match(/^(KA|MI)-(\d+)$/)))return(m[1]==='KA'?'Ка ':'Ми ')+cardinal(+m[2],lang);
 return null;
}
/* A callsign in his language, word by word; a word with no Russian (GAT, a station's name) stays as it is */
function callsign(c        ,lang        ){
 return c.trim().split(/\s+/).map(w=>CALL[w]||(w==='SUNRAY'?(lang==='uk'?'П+ерший':'П+ервый'):EN_DIGIT[w]!=null?DIGIT[lang][EN_DIGIT[w]]:w==='UNKNOWN'?(lang==='uk'?'Нев+ідомий':'Неизв+естный'):w)).join(' ');
}
/* ---- (7.322) out loud among his own: a Kleiland section's German ------------------------------------------------- */
/* What a man of a Kleiland section says out loud to it, in its own German (VT.of among: the language his section speaks
   inside itself): the Bundeswehr's words where it has them (Hemmung a stoppage, Rohrwechsel the barrel change, Nebel the
   smoke, Sani the medic, Sprung auf, Seitengewehr pflanzt auf, a contact as direction, range and target with the clock
   from his front and zwo for two), each clause in its spelling with the reader's marks (+ · =) and between its own ‹ ›.
   A clause with no German here stays the Compact's English, as a word of the working language slips into a man's own.
   The net's procedure, and a report made face to face up the chain (THIS IS, ALL STATIONS), stay English: they go to
   the platoon, which is not his section. */
const DE_SAY     ={'FRAG OUT':'Hand=granate',GRENADE:'Gran+ate','GET DOWN':'Runter','GOING BACK':'Werfe zu·rück',
 'SMOKE OUT':'Nebel','BANG OUT':'Blend=granate',FIRE:'Brand=satz','FIRE IN THE HOLE':'Sprengung','WILLIE PETE':'Phosphor',
 STOPPAGE:'Hemmung',MISFIRE:'Ver·sager','CHANGING BARREL':'Rohr=wechsel',RELOADING:'Nach=laden',
 'TAKE COVER':'Deckung',INCOMING:'Volle Deckung',GO:'Los',ASSAULT:'Sturm',MOVE:'Be·wegung','ON ME':'Zu m+ir',
 'PEEL BACK':'Ab=setzen',BACK:'Zu·rück','FIX BAYONETS':'Seiten=ge·wehr pflanzt +auf','PACKS OFF':'Ge·päck +ab',
 'STAND BY':'Be·reit=halten',STACKED:'In Posit+ion',BREACHING:'Ich öffne','ROOM CLEAR':'Raum frei','HALL CLEAR':'Flur frei',
 CLEAR:'Frei','SHORT ROOM':'Kleiner Raum','THAT HOUSE':'Das Haus d+a','WE CLEAR IT':'Wir räumen es',
 'MAN DOWN':'Ver·wundeter',MEDIC:'Sani',HELP:'Hilfe','HELP ME':'Hilfe',HIT:'Ge·troffen','I AM HIT':'Ich bin ge·troffen',
 'GOT HIM':'Hab ihn','I GOT HIM':'Ich hab ihn',THERE:'D+a',MINE:'Mine','STAND STILL':'Nicht be·wegen','OVER THE TOP':'Sprung +auf',
 QUESTIONS:'Fragen',"WE'RE COMING IN":'Wir kommen rein',"WE'RE HERE":'Wir sind h+ier',
 "THEY'RE SHOOTING AT US":'Die schießen auf uns',"DON'T SHOOT":'Nicht schießen','I GIVE UP':'Ich er·gebe mich',
 'NEED A BELT':'Brauche Gurt','LAST BELT':'Letzter Gurt','NEED AMMO':'Brauche Muni',AMMO:'Muni','LOW ON AMMO':'Muni wird knapp',
 'RUNNING LOW':'Muni wird knapp','LAST MAG':'Letztes Magaz+in','LAST MAGAZINE':'Letztes Magaz+in',"I'M OUT":'Leer',
 CONTACT:'Kontakt',ENEMY:'Feind',VEHICLE:'Fahrzeug','MACHINE GUN':'MG',SNIPER:'Scharf=schütze',ARMOUR:'Panzer',
 'ANTI-TANK':'Panzer=abwehr',FIRING:'Be·schuss',CLOSE:'Nah','PASS IT ON':'Weiter=sagen',COVERING:'Gebe Feuer=schutz',
 INFANTRY:'Infanter+ie','STILL THERE':'Noch d+a'};      // (At his elbow 7.418) and how many, below
const DE_HOUR     ={ONE:'+ein',TWO:'zwo',THREE:'drei',FOUR:'vier',FIVE:'fünf',SIX:'sechs',SEVEN:'sieben',EIGHT:'acht',NINE:'neun',
 TEN:'zehn',ELEVEN:'elf',TWELVE:'zwölf'};
const DE_QUAD     ={FRONT:'vorne',REAR:'hinten',LEFT:'links',RIGHT:'rechts'};
const DE_BY     ={'THE TREE':'Am Baum','THE SANDBAGS':'An den Sand=säcken','THE FENCE':'Am Zaun','THE WRECK':'Am Wrack',
 'THE WALL':'An der Mauer','THE BUILDING':'Am Ge·bäude'};
const DE_TEAM     ={ALPHA:'Erster Trupp',BRAVO:'Zweiter Trupp',CHARLIE:'Dritter Trupp',DELTA:'Vierter Trupp'};
const DE_ONES=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn',
 'fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'],DE_TENS=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig',
 'achtzig','neunzig'];
/* a count as a German says it, its parts marked off (zwei=hundert=dreißig), two said zwo where it stands alone */
function deNumber(n        )     {
 n=Math.round(n);if(n===2)return'zwo';if(!(n>=0&&n<1e6))return null;
 const under=(k        )=>k<20?DE_ONES[k]:(k%10?(k%10===1?'ein':DE_ONES[k%10])+'=und=':'')+DE_TENS[Math.floor(k/10)];
 const th=Math.floor(n/1000),h=Math.floor(n%1000/100),lo=n%100,w          =[];
 if(th)w.push((th===1?'ein':under(th))+'=tausend');
 if(h)w.push((h===1?'':DE_ONES[h]+'=')+'hundert');
 if(lo||!w.length)w.push(under(lo));
 return w.join('=');
}
function deClause(c        )     {
 if(DE_SAY[c]!=null)return DE_SAY[c];
 let m     ;
 if((m=c.match(/^([A-Z]+) O'CLOCK$/))&&DE_HOUR[m[1]])return DE_HOUR[m[1]]+' Uhr';
 if((m=c.match(/^CONTACT (FRONT|REAR|LEFT|RIGHT)$/)))return'Kontakt '+DE_QUAD[m[1]];
 if(/^\d+$/.test(c))return deNumber(+c);
 if((m=c.match(/^BY (THE [A-Z ]+)$/))&&DE_BY[m[1]])return DE_BY[m[1]];
 if((m=c.match(/^([A-Z]+) MEN$/))){const n=enNumber(m[1]);if(n!=null)return deNumber(n)+' Mann';}
 if((m=c.match(/^(ALPHA|BRAVO|CHARLIE|DELTA) TEAM$/)))return DE_TEAM[m[1]];
 return null;
}
/* The line in his section's German, clause by clause: {text, own (all of it German)}, or null where none of it is */
function sayAmongDe(text        ){
 const s=String(text).trim();
 if(/, THIS IS |^ALL STATIONS /.test(s))return null;
 let own=true,any=false;const out          =[];
 for(const part of s.split(/(?<=[.!?,])\s+/).filter(Boolean)){
  const core=part.replace(/[.!?,]+$/,'').trim(),punct=part.slice(part.replace(/[.!?,]+$/,'').length);
  const de=deClause(core);
  if(de==null){own=false;out.push(part);continue;}
  any=true;out.push('‹'+de+'›'+punct);
 }
 return any?{text:out.join(' '),own}:null;
}
const AMONG     ={de:sayAmongDe};
/* The line as he says it on the net or out loud: {text (what he says: his language, or English where it falls back),
   own (true: all of it in his language)}. Seeded by him and the clause, so he says a thing the same way each time. */
/* (7.316) loose: how much more often than his habit he reaches for the slang (VT.loosen: a pressed man's ПЛЮС); air: said
   on the aviation channel, where the air net's book comes first (AIR). (7.322) aloud: said out loud, where a man of a
   section with a language of its own says it in that language (AMONG, above) */
VT.say=function(text        ,t     ,loose         ,air          ,aloud          ){
 if(aloud&&t&&t.among&&t.among===t.l1&&AMONG[t.l1]){const r=AMONG[t.l1](text);if(r)return r;}
 if(!t||t.net==='en')return{text,own:false};
 const rr=(k        )=>rng(hash(t.key+'|'+k));
 const langOf=(k        )=>t.net==='ru'?'ru':rr(k+':uk')()<t.uk?'uk':'ru';
 const wrap=(s        ,lang        )=>lang==='uk'?'⁅'+s+'⁆':s;
 const pickFor=(k        )=>(alts     )=>Array.isArray(alts)?alts[rr(k+':slang')()<t.slang+(loose||0)?1:0]:alts;
 let s=String(text).trim(),head='',tail='',own=true,m;
 /* the call-up: A, THIS IS B -> A, я B (Russian procedure: the called station, then "I am" and his own) */
 if((m=s.match(/^(.+?), THIS IS (.+?), (.*)$/))){const L=langOf('callup');head=wrap(callsign(m[1],L)+', я '+callsign(m[2],L)+'.',L);s=m[3];}
 /* (7.316) to all stations, whether it ends the exchange (OUT) or goes on in a later part (the brief's BREAK) */
 else if((m=s.match(/^ALL STATIONS (.+?), (.*?)\s*(OUT\.?)?$/))){const L=langOf('callup');head=wrap((L==='uk'?'Ус+ім':'Всем')+', я '+callsign(m[1],L)+'.',L);s=m[2];tail=m[3]?'OUT.':'';}
 /* the network's special cases: a man down on the net is a dead man (the shout's MAN DOWN is a casualty) */
 if(head)s=s.replace(/MAN DOWN, WOUNDED, NEED MEDIC/,'\u0001WIA').replace(/MAN DOWN/,'\u0001KIA');
 const parts=(s+(tail?' '+tail:'')).split(/(?<=[.!?,])\s+/).filter(Boolean),out          =[];
 /* (7.316) a task runs on over commas (OUR TASK, SEIZE JORVILLE, HILL 55 AND HILL 54): what follows it is more places */
 let after='';
 for(const part of parts){
  const core=part.replace(/[.!?,]+$/,'').trim(),punct=part.slice(part.replace(/[.!?,]+$/,'').length)||'';
  const L=langOf(core);
  let tr     =null,kind='';
  if(core==='\u0001KIA')tr=L==='uk'?'У м+ене двохс+отий':'У мен+я двухс+отый';
  else if(core==='\u0001WIA')tr=L==='uk'?'У м+ене трьохс+отий, потр+ібен м+едик':'У мен+я трёхс+отый, н+ужен м+едик';
  else if(after&&!PH[core]&&(tr=taskSaid(core,L)??(after==='task'?placesSaid(core,L,true):null))!=null)kind='task';
  else{tr=(air?airClause(core,L,pickFor(core)):null)??clause(core,L,pickFor(core));if(core==='OUR TASK')kind='ourtask';}
  after=punct.includes(',')?kind:'';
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
 de:{oath:{'{Scheiße|ʃˈIsə}':6,'{Verdammt|fɐdˈamt}':3,'{Verdammte Scheiße|fɐdˈamtə ʃˈIsə}':2,'{Scheißdreck|ʃˈIsdʁɛk}':1,'{Mist|mˈɪst}':2,
  '{Kacke|kˈakə}':1,'{Fuck|fˈak}':1},jam:['{Scheißding|ʃˈIsdɪŋ}','{Komm schon|kɔm ʃˈoːn}'],pinned:['{Verdammte Scheiße|fɐdˈamtə ʃˈIsə}'],
  mild:['{Mist|mˈɪst}','{Mensch|mˈɛnʃ}'],hey:['{He|hˈeː}']},
 rm:{oath:{'{Gopfertammi|ɡˈɔpfəRtˌami}':4,'{Huere Siech|hˈuəRə zˈiəx}':3,'{Schiisse|ʃˈiːsə}':3,'{Diavel|diˈavəl}':1},
  jam:['{Huere Dräck|hˈuəRə dRˈɛk}'],pinned:['{Gopfertammi|ɡˈɔpfəRtˌami}'],mild:['{Herrgott|hˈɛRɡɔt}'],hey:['{He|hˈeː}','{Hoi|hˈY}']},
 /* (7.316) Haute-Grève: putain before anything, as French soldiers have it */
 fr:{oath:{'{Putain|pytˈɛ̃}':6,'{Merde|mˈɛʁd}':4,'{Bordel|bɔʁdˈɛl}':2,'{Putain de merde|pytɛ̃ də mˈɛʁd}':2,'{Bordel de merde|bɔʁdɛl də mˈɛʁd}':1,
  '{Fait chier|fɛ ʃjˈe}':1,'{Nom de Dieu|nɔ̃ də djˈø}':1},jam:['{Allez|alˈe}','{Saloperie|salɔpʁˈi}','{Putain de truc|pytɛ̃ də tʁˈyk}'],
  pinned:['{Putain de merde|pytɛ̃ də mˈɛʁd}','{On est cloués|ɔ̃n ɛ kluˈe}'],mild:['{Mince|mˈɛ̃s}','{Zut|zˈyt}','{Mon Dieu|mɔ̃ djˈø}'],
  hey:['{Hé|ˈe}','{Oh|ˈo}']}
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
  for(const ch of part){if(ch==='⁅'||ch==='‹')depth++;else if(ch==='⁆'||ch==='›')depth--;}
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
   "hey"), and the mate's name as that language says it; a mate with a callsign of the coal towns' by it. (7.322) A man of
   a section with a language of its own says its word (He, Feddersen!). */
VT.hey=function(t     ,name     ,key      ){
 const k=String(key??(t&&t.key)??'?'),r=rng(hash(k+'|hey|'+name));
 const cyr=t&&(t.net==='ru'||t.net==='mix'),among=!cyr&&t&&t.among&&t.among===t.l1&&OATHS[t.l1];
 const B=cyr?OATHS[t.l1==='uk'?'uk':'ru']:among?among:t&&t.l1==='en'?VT.oathBook(t):OATHS.us;
 const w=pickOf(B.hey,r);let n=String(name||'').trim();
 if(!n)return w+'!';
 if(cyr){n=CALL[n.toUpperCase()]||cyrName(n);if(/^⁅/.test(w))n='⁅'+n+'⁆';}
 return w+', '+n+'!';
};
/* ---- (7.316) men's own talk (chatter.js), and a line said off the book ---------------------------------------------- */
/* The books: an American's, a Briton's, the Aird's Scots, Fenmark's Northumbrian; the Line's Russian and the coal towns'
   Ukrainian; and the first languages a man of the Compact speaks with a mate of his own (German, Dutch, French: anyone
   else is spoken to in the coalition's English). Each kind is a list, or lists by register (book, easy, pressed, frantic: a
   looser one falls back on a tighter), by what it is about (a crack or a blast; cold, wet, the waiting), or by where he
   is hit. % is a name. A word a voice dictionary would not know is written in its sounds ({Wheesht|wˈiːʃt}; R his own r).
   EST, from how soldiers of each people talk in their own accounts and on film; the Russian and Ukrainian as their
   soldiers' trench and radio talk has it (трёхсотый a wounded man, минус one down, БК the ammunition). */
const CHATS     ={
 us:{got:{book:['TARGET DOWN','ENEMY DOWN'],easy:['GOT HIM',"HE'S DOWN",'GOT ONE'],pressed:['GOT HIM!',"HE'S DOWN!",'I GOT HIM!'],
   frantic:['GOT HIM! GOT THAT MOTHERFUCKER!',"HE'S DOWN! HE'S DOWN!"]},
  close:{crack:['THAT WAS CLOSE','THAT WAS TOO CLOSE','HOLY SHIT, THAT WAS CLOSE','FUCK ME, THAT WAS CLOSE','I HEARD THAT ONE GO BY'],
   blast:['THAT WAS CLOSE','HOLY SHIT','JESUS, THAT WAS CLOSE','THAT WAS RIGHT ON TOP OF US'],mild:['THAT WAS CLOSE','WHEW','THAT WAS TOO CLOSE']},
  closeAnswer:["YOU'RE GOOD",'NOT YOUR DAY','LUCKY','YOU OKAY?','STAY DOWN'],
  ask:{book:['SOUND OFF!','STATUS!'],easy:['EVERYBODY GOOD?','EVERYONE OKAY?','ANYBODY HIT?','YOU GUYS GOOD?']},
  good:{book:['UP','GOOD'],easy:['GOOD',"I'M GOOD",'GOOD TO GO',"I'M OKAY",'STILL HERE']},
  scratch:['JUST A SCRATCH',"I'M FINE, IT'S NOTHING","GRAZED ME, I'M GOOD"],
  hit:{arm:["I'M HIT, ARM",'TOOK ONE IN THE ARM'],leg:["I'M HIT, LEG",'HIT IN THE LEG'],body:["I'M HIT","I'M HIT, I'M HIT"]},
  add:{low:['LOW ON AMMO','RUNNING LOW'],last:['LAST MAG','ONE MAG LEFT'],out:['NO AMMO',"I'M OUT"]},
  missing:['%?','%! YOU OKAY?','%! TALK TO ME!',"WHERE'S %?"],
  ammo:{low:['RUNNING LOW!','LOW ON AMMO!'],last:['LAST MAG!','LAST MAGAZINE!'],out:["I'M OUT!",'NEED AMMO!','AMMO!'],beltLast:['LAST BELT!'],
   beltOut:["I'M OUT!",'NEED A BELT!']},
  gripe:{cold:['FUCKING FREEZING',"CAN'T FEEL MY FINGERS",'COLD AS SHIT'],heat:['HOT AS HELL',"I'M COOKING IN THIS SHIT",'SO FUCKING HOT'],
   wet:["I'M SOAKED","EVERYTHING'S WET"],tired:["I'M BEAT",'SO TIRED','I COULD SLEEP FOR A WEEK'],
   wait:['WHAT ARE WE WAITING FOR?','HOW LONG WE GONNA SIT HERE?','HURRY UP AND WAIT'],
   smoke:['ANYBODY GOT A SMOKE?','GOT A LIGHT?','I NEED A CIGARETTE'],plain:['THIS SUCKS','EMBRACE THE SUCK','WHAT A SHITSHOW']},
  gripeAnswer:['TELL ME ABOUT IT','YEAH','NO KIDDING','SHUT UP','QUIT BITCHING'],smokeAnswer:['HERE','LAST ONE','GET YOUR OWN'],
  shush:['KNOCK IT OFF','QUIET','PIPE DOWN','SHUT UP'],
  down:{book:['MAN DOWN!'],easy:["%'S HIT!","MAN DOWN! %'S HIT!"],pressed:["%'S HIT!","%'S DOWN!"],frantic:["%! %'S DOWN!",'THEY GOT %!']}},
 gb:{got:{book:['TARGET DOWN','ENEMY DOWN'],easy:['GOT HIM',"HE'S DOWN",'DROPPED HIM'],pressed:['GOT HIM!',"HE'S DOWN!"],
   frantic:['GOT THE BASTARD!',"HE'S DOWN! HE'S DOWN!"]},
  close:{crack:['THAT WAS CLOSE','FUCKING HELL, THAT WAS CLOSE','BLOODY HELL','THAT ONE WAS CLOSE'],
   blast:['THAT WAS CLOSE','FUCKING HELL','JESUS, THAT WAS CLOSE'],mild:['THAT WAS CLOSE','BLIMEY']},
  closeAnswer:["YOU'RE ALL RIGHT",'LUCKY SOD','NOT TODAY, MATE','YOU OK?'],
  ask:{book:['AMMO AND CASUALTIES!','SHOUT OUT!'],easy:['EVERYONE ALL RIGHT?','ALL RIGHT, LADS?','ANYONE HIT?']},
  good:{book:['OK','FINE'],easy:['FINE','ALL GOOD',"I'M ALL RIGHT",'YEAH, FINE']},
  scratch:['JUST A SCRATCH',"NICKED ME, I'M FINE"],
  hit:{arm:["I'M HIT, ARM",'TOOK ONE IN THE ARM'],leg:["I'M HIT, LEG",'IN THE LEG'],body:["I'M HIT"]},
  add:{low:['LOW ON AMMO'],last:['LAST MAG','ONE MAG LEFT'],out:['NO AMMO',"I'M OUT"]},
  missing:['%?','%! YOU ALL RIGHT?','%! SHOUT IF YOU CAN HEAR ME!'],
  ammo:{low:['LOW ON AMMO!'],last:['LAST MAG!'],out:["I'M OUT!",'AMMO!'],beltLast:['LAST BELT!'],beltOut:['NEED A BELT!']},
  gripe:{cold:['FUCKING FREEZING',"IT'S BITTER","CAN'T FEEL MY HANDS"],heat:["IT'S ROASTING",'I AM BOILING IN THIS'],
   wet:["I'M SOAKED THROUGH","EVERYTHING'S WET"],tired:["I'M KNACKERED","I'M HANGING","I'M DEAD ON MY FEET"],
   wait:['WHAT ARE WE WAITING FOR?','HOW LONG ARE WE STOPPING HERE?','HURRY UP AND WAIT'],smoke:['ANYONE GOT A SMOKE?','GOT A LIGHT?'],
   plain:['THIS IS SHIT','WHAT A SHAMBLES','THIS IS BOLLOCKS']},
  gripeAnswer:['TELL ME ABOUT IT','STAG ON','CRACK ON','YEAH','SHUT IT'],smokeAnswer:['HERE','LAST ONE, MATE','BUY YOUR OWN'],
  shush:['SHUT IT','KEEP IT DOWN','QUIET','WIND IT IN'],
  down:{book:['MAN DOWN!'],easy:["%'S HIT!","MAN DOWN! %'S HIT!"],pressed:["%'S HIT!","%'S DOWN!"],frantic:["%! %'S DOWN!","THEY'VE GOT %!"]}},
 ru:{got:{book:['Цель поражен+а'],easy:['Есть!','Гот+ов!','М+инус од+ин'],pressed:['Есть! Гот+ов!','М+инус!'],frantic:['Получ+и, с+ука!','Есть! Есть, гот+ов!']},
  close:{crack:['Чуть не зад+ело','Блин, бл+изко','Пронесл+о','Над голов+ой прошл+а'],blast:['Бл+изко легл+о','Чуть не накр+ыло','Пронесл+о'],
   mild:['Пронесл+о','Бл+изко']},
  closeAnswer:['В руб+ашке род+ился','Жив+ой?','Повезл+о теб+е'],
  ask:{book:['Долож+ить о пот+ерях!'],easy:['Все ц+елы?','Ж+ивы все?','Трёхс+отые есть?']},
  good:{book:['Цел','Н+орма'],easy:['Норм+ально','Пор+ядок','Жив+ой','Цел, норм+ально']},
  scratch:['Цар+апина','Ерунд+а, цар+апина'],
  hit:{arm:['Зад+ело, рук+а','Р+анен в р+уку'],leg:['Зад+ело, ног+а','Р+анен в н+огу'],body:['Я трёхс+отый','Р+анен']},
  add:{low:['патр+онов м+ало','бэк+а на исх+оде'],last:['посл+едний магаз+ин'],out:['патр+онов нет','пуст+ой']},
  missing:['%?','%, жив+ой?','%! Отзов+ись!'],
  ammo:{low:['Патр+оны конч+аются!'],last:['Посл+едний магаз+ин!'],out:['Пуст+ой!','Патр+оны!','Магаз+ин дай!'],beltLast:['Посл+едняя л+ента!'],
   beltOut:['Л+енту!','Л+енту дав+ай!']},
  gripe:{cold:['Х+олодно, с+ука','Дуб+ак','Замёрз как соб+ака'],heat:['Жар+ища','П+екло'],wet:['Пром+ок наскв+озь','Всё м+окрое'],
   tired:['Уст+ал как соб+ака','Сил нет'],wait:['Чег+о ждём?','Д+олго ещё сид+еть?','Ск+олько м+ожно ждать?'],
   smoke:['Закур+ить есть?','Сигар+еты есть?'],plain:['Задолб+ало всё','Ну и дыр+а']},
  gripeAnswer:['И не говор+и','Аг+а','Терп+и','Не ной'],smokeAnswer:['Держ+и','Посл+едняя','Сво+и н+адо им+еть'],
  shush:['Т+ихо!','Разгов+орчики!','Отст+авить разгов+оры!','Заткн+улись все!'],
  down:{book:['Трёхс+отый!'],easy:['% р+анен!'],pressed:['% р+анен!','% — трёхс+отый!'],frantic:['%! % уп+ал!']}},
 uk:{got:{book:['Ціль ур+ажено'],easy:['Є!','Гот+овий!','М+інус од+ин'],pressed:['Є! Гот+овий!','М+інус!'],frantic:['Отр+имуй, с+уко!','Є! Є, гот+овий!']},
  close:{crack:['Ледь не зачеп+ило','Б+ляха, бл+изько','Пронесл+о','Над голов+ою пройшл+а'],blast:['Бл+изько лягл+о','Ледь не накр+ило','Пронесл+о'],
   mild:['Пронесл+о','Бл+изько']},
  closeAnswer:['У сор+очці народ+ився','Жив+ий?','Пощаст+ило тоб+і'],
  ask:{book:['Доповіст+и про втр+ати!'],easy:['Всі ціл+і?','Жив+і всі?','Трьохс+оті є?']},
  good:{book:['Ціл+ий','Н+орма'],easy:['Норм+ально','Пор+ядок','Жив+ий','Ціл+ий, норм+ально']},
  scratch:['Подр+япина','Дурн+иця, подр+япина'],
  hit:{arm:['Зачеп+ило, рук+а','Пор+анений в р+уку'],leg:['Зачеп+ило, ног+а','Пор+анений у н+огу'],body:['Я трьохс+отий','Пор+анений']},
  add:{low:['наб+оїв м+ало','бек+а зак+інчується'],last:['ост+анній магаз+ин'],out:['наб+оїв нем+а','пуст+ий']},
  missing:['%?','%, жив+ий?','%! Озв+ися!'],
  ammo:{low:['Наб+ої зак+інчуються!'],last:['Ост+анній магаз+ин!'],out:['Пуст+ий!','Наб+ої!','Магаз+ин дай!'],beltLast:['Ост+ання стр+ічка!'],
   beltOut:['Стр+ічку!','Стр+ічку дав+ай!']},
  gripe:{cold:['Х+олодно, с+ука','Дуб+ак','Змерз як соб+ака'],heat:['Сп+ека','П+екло'],wet:['Пром+ок наскр+ізь','Все м+окре'],
   tired:['Втом+ився як соб+ака','Сил нем+а'],wait:['Чог+о чек+аємо?','Д+овго ще сид+іти?'],smoke:['Закур+ити є?','Циг+арки є?'],
   plain:['Задовб+ало все','Ну і дір+а']},
  gripeAnswer:['І не каж+и','Аг+а','Терп+и','Не ний'],smokeAnswer:['Трим+ай','Ост+ання','Сво+ї тр+еба м+ати'],
  shush:['Т+ихо!','Розм+ови!','Відст+авити розм+ови!','Заткн+улися всі!'],
  down:{book:['Трьохс+отий!'],easy:['% пор+анений!'],pressed:['% пор+анений!','% — трьохс+отий!'],frantic:['%! % впав!']}},
 /* with a mate of his own first language: what comes out of a man before the coalition's English. (7.322) German in
    the reader's marks (each line put between its ‹ › below), every kind: a Kleiland section says all of it to itself */
 de:{got:{book:['Treffer'],easy:['Hab ihn','Der liegt','Er·wischt'],pressed:['Hab ihn!','Der liegt!'],
   frantic:['Hab ihn! Der liegt!','Der liegt, der liegt!']},
  close:{crack:['Das war knapp','Scheiße, war das knapp','Die ging knapp vor+bei'],
   blast:['Das war knapp','Scheiße, das war nah','Das lag di+rekt neben uns'],mild:['Das war knapp','Puh, das war knapp']},
  closeAnswer:['Glück ge·haːbt','Alles klar?','Nicht dein Tag','Bleib unten'],
  ask:{book:['Ver·luste melden!','Meldung!'],easy:['Alle o·kay?','Alles klar bei euch?','Jemand ge·troffen?','Alle heil?']},
  good:{book:['Okay','Alles klar'],easy:['Alles gut',"Mir geht's gut",'Bin okay','Noch d+a']},
  scratch:['Nur ein Kratzer','Nichts Schlimmes, nur ge·streift'],
  hit:{arm:['Ge·troffen, am Arm','Treffer am Arm'],leg:['Ge·troffen, am Bein','Treffer am Bein'],
   body:['Ich bin ge·troffen','Ge·troffen, ich bin ge·troffen']},
  add:{low:['Muni wird knapp'],last:['letztes Magaz+in'],out:['keine Muni mehr','leer']},
  missing:['%?','%, alles klar?','%! Melde dich!','Wo ist %?'],
  ammo:{low:['Muni wird knapp!'],last:['Letztes Magaz+in!'],out:['Leer!','Brauche Muni!','Muni!'],beltLast:['Letzter Gurt!'],
   beltOut:['Leer!','Brauche Gurt!']},
  gripe:{cold:['Saukalt','Ich spür meine Finger nicht mehr','Arsch=kalt'],heat:['Ist das heiß','Ich koche in dem Zeug'],
   wet:['Ich bin klitsch=nass','Alles nass'],tired:['Ich bin total platt','Ich bin fix und fertig','Ich könnte eine Woche schlafen'],
   wait:['Wor+auf warten wir?','Wie lange sitzen wir hier noch?'],smoke:['Hast du mal Feuer?','Hat jemand eine Kippe?'],
   plain:['So ein Mist','Scheiß=laden','Ist das be·scheuert']},
  gripeAnswer:['Sag bloß','J+a','Halt die Klappe','Wem saːgst du das'],smokeAnswer:['H+ier','Meine letzte','Kauf dir selber welche'],
  shush:['Ruhe!','Klappe halten!','Schnauze!','Leise!'],
  down:{book:['Ver·wundeter!'],easy:['% ist ge·troffen!','Ver·wundeter! % ist ge·troffen!'],pressed:['% ist ge·troffen!',"% hat's er·wischt!"],
   frantic:['%! % ist ge·troffen!','Sani! % ist ge·troffen!']}},
 nl:{got:{book:['{Raak|Rˈaːk}'],easy:['{Hebbes|hˈɛbəs}','{Die ligt|diː lˈɪxt}']},
  close:{crack:['{Dat was dichtbij|dɑt vɑs dɪxtbˈɛi}','{Jezus, dat was krap|jˈeːzœs dɑt vɑs kRˈɑp}'],blast:['{Dat was dichtbij|dɑt vɑs dɪxtbˈɛi}'],
   mild:['{Dat was dichtbij|dɑt vɑs dɪxtbˈɛi}']},
  closeAnswer:['{Mazzel|mˈɑzəl}','{Gaat het|xaːt ˈət}?'],
  gripe:{cold:['{Steenkoud|stˈeːŋkWt}'],tired:['{Ik ben kapot|ɪk bɛŋ kaːpˈɔt}'],wait:['{Waar wachten we op|vaːR vˈɑxtən və ˈɔp}?'],
   smoke:['{Heb je een peuk|hɛp jə ən pˈøːk}?'],plain:['{Wat een klotezooi|vɑt ən klˈoːtəzˌoːj}']},
  gripeAnswer:['{Zeg dat wel|zɛx dɑt vˈɛl}','{Ja|jˈaː}','{Hou je bek|hW jə bˈɛk}'],smokeAnswer:['{Hier|hˈiːR}'],
  shush:['{Stil|stˈɪl}!','{Kop dicht|kɔp dˈɪxt}!']},
 /* (7.316) Haute-Grève's French: râler is what French soldiers are famous for, a clope a cigarette, avoir du bol luck */
 fr:{got:{book:['{Neutralisé|nøtʁalizˈe}'],easy:["{Je l'ai eu|ʒə le ˈy}",'{Il est tombé|il ɛ tɔ̃bˈe}','{Touché|tuʃˈe}']},
  close:{crack:['{Ça a sifflé|sa a siflˈe}',"{Putain|pytˈɛ̃}, {c'était moins une|setɛ mwɛ̃z ˈyn}","{C'est passé près|sɛ pase pʁˈɛ}"],
   blast:["{Putain|pytˈɛ̃}, {c'était près|setɛ pʁˈɛ}","{C'est tombé à côté|sɛ tɔ̃be a kotˈe}"],
   mild:["{C'était moins une|setɛ mwɛ̃z ˈyn}","{C'est passé près|sɛ pase pʁˈɛ}"]},
  closeAnswer:["{T'as eu du bol|ta y dy bˈɔl}","{T'es verni|te vɛʁnˈi}",'{Ça va|sa vˈa}?'],
  gripe:{cold:['{Je me les caille|ʒə mə le kˈaj}','{Il fait un froid de canard|il fɛt œ̃ fʁwa də kanˈaʁ}'],heat:['{On crève de chaud|ɔ̃ kʁɛv də ʃˈo}'],
   wet:['{Je suis trempé|ʒə sɥi tʁɑ̃pˈe}'],tired:['{Je suis crevé|ʒə sɥi kʁəvˈe}','{Je suis mort|ʒə sɥi mˈɔʁ}'],
   wait:['{On attend quoi, là|ɔ̃n atɑ̃ kwa lˈa}?'],smoke:["{T'as une clope|ta yn klˈɔp}?","{Quelqu'un a du feu|kɛlkœ̃ a dy fˈø}?"],
   plain:['{Ça me gonfle|sa mə ɡˈɔ̃fl}','{Fait chier|fɛ ʃjˈe}',"{C'est la merde|sɛ la mˈɛʁd}"]},
  gripeAnswer:["{M'en parle pas|mɑ̃ paʁl pˈa}",'{Ouais|wˈɛ}','{Arrête de râler|aʁɛt də ʁɑlˈe}','{Ferme-la|fɛʁm lˈa}'],
  smokeAnswer:['{Tiens|tjˈɛ̃}',"{C'est ma dernière|sɛ ma dɛʁnjˈɛʁ}",'{Achète tes clopes|aʃɛt te klˈɔp}'],
  shush:['{Silence|silˈɑ̃s}!','{Ta gueule|ta ɡˈœl}!','{Fermez-la|fɛʁme lˈa}!']}
};
/* (7.322) the German book's lines put between their marks */
const marked=(x     )     =>Array.isArray(x)?x.map(deLine):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,marked(v)])):x;
CHATS.de=marked(CHATS.de);
/* The Aird's and Fenmark's own over the British */
CHATS.sco={...CHATS.gb,
 closeAnswer:["{Ye're awright|jəR əRˈIt}",'LUCKY BASTARD','{No yer day|nˈO jəR dˈA}'],
 ask:{...CHATS.gb.ask,easy:['EVERYBODY {Awright|əRˈIt}?','ALL RIGHT, BOYS?']},
 good:{...CHATS.gb.good,easy:['AYE, FINE','AYE',"I'M FINE"]},
 gripe:{...CHATS.gb.gripe,cold:["IT'S BALTIC",'FREEZING, SO IT IS'],wet:['{Dreich|dRˈiːx}, THIS',"I'M {Drookit|dRˈʊkɪt}"],
  tired:["I'M {Puggled|pˈʌɡəld}","I'M {Knackert|nˈakəRt}"],plain:["I'M {Scunnered|skˈʌnəRd}",'THIS IS SHITE']},
 gripeAnswer:['AYE, TELL ME ABOUT IT','AYE','{Wheesht|wˈiːʃt}'],shush:['{Wheesht|wˈiːʃt}!','SHUT IT','QUIET']};
CHATS.nbe={...CHATS.gb,
 close:{...CHATS.gb.close,crack:['THAT WAS CLOSE','{Howay|hɐwˈA} MAN, THAT WAS CLOSE','BLOODY HELL']},
 closeAnswer:["YOU'RE ALL RIGHT, MAN",'{Canny|kˈani} LUCKY, THAT'],
 ask:{...CHATS.gb.ask,easy:['ALL RIGHT, LADS?','EVERYBODY ALL RIGHT?']},
 good:{...CHATS.gb.good,easy:['{Whey aye|wˌA ˈI}','AYE, FINE',"I'M {Canny|kˈani}"]},
 gripe:{...CHATS.gb.gripe,cold:["IT'S {Nithering|nˈɪðəRɪn}"],tired:["I'M {Knackered|nˈakəd}","I'M {Hanging|hˈaŋɪn}"],
  wait:['WHAT ARE WE WAITING FOR, MAN?'],plain:['THIS IS {Clarty|klˈɑːti}','THIS IS SHITE']},
 gripeAnswer:['{Howay|hɐwˈA} MAN','TELL ME ABOUT IT','{Hadaway|hˈadəwˌA}'],shush:['SHUT IT, MAN','QUIET']};
const RUDE=/FUCK|SHIT|BITCH|BASTARD|BOLLOCKS|SHITE|\bSOD\b|SUCK|с\+?ук|бл[яі]|пизд|заткн|Scheiß|Klappe|Schnauze|Arsch|bek\b|kloot|Putain|merde|chier|gueule|caille|Ferme/i;
/* His English book: his own people's if English is his first language, else as he was taught it. */
const englishOf=(t     )=>!t?'us':t.l1==='en'?(t.region==='sco'?'sco':t.region==='nbe'?'nbe':t.base==='gb'?'gb':'us'):t.base==='gb'?'gb':'us';
const BAND=['book','easy','pressed','frantic'];
/* A list by register: his, or the nearest tighter one the book has. */
function byLevel(E     ,level        ){
 if(Array.isArray(E))return E;
 for(let i=Math.max(0,BAND.indexOf(level));i>=0;i--)if(E[BAND[i]])return E[BAND[i]];
 return E.easy||E.book||[];
}
/* What a man says (chatter.js: {kind, k, level, what, region, ammo, mild, name}), in the language he says it in: the net's
   for the Line and the Whistle; his own first language with a mate who shares it (o.to, that mate's tongue) where the book
   has it, for what he says to that one man; else the coalition's English as his people speak it. (7.322) A man of a
   section with a language of its own says all of it in that language, to all of it. Seeded by him and the line, so a
   replay says the same. Returns {text, own} (own: in his own first language, for his pace). */
/* the book has what this kind of line needs */
const bookHas=(B     ,c     )=>!!B&&(c.kind==='answer'?!!B.good&&(c.what!=='hit'||!!B.hit)&&(c.what!=='scratch'||!!B.scratch)
 :c.kind==='gripe'?!!(B.gripe&&B.gripe[c.what]):!!B[c.kind]);
VT.chatter=function(t     ,c     ,key      ,o      ){
 c=c||{};o=o||{};
 const k=String(key??(t&&t.key)??'?'),r=rng(hash(k+'|chat|'+(c.k??0)+'|'+c.kind));
 const cyr=!!t&&(t.net==='ru'||t.net==='mix');
 let lang        ,own=false;
 const toOne=c.kind==='got'||c.kind==='close'||c.kind==='closeAnswer'||c.kind==='gripe'||c.kind==='gripeAnswer'||c.kind==='shush';
 if(cyr){lang=t.net==='ru'?'ru':rng(hash(k+'|chatuk|'+(c.k??0)))()<t.uk?'uk':'ru';own=true;}
 else if(t&&t.among&&t.among===t.l1&&bookHas(CHATS[t.l1],c)){lang=t.l1;own=true;}
 else if(toOne&&o.to&&t&&o.to.l1===t.l1&&CHATS[t.l1]&&CHATS[t.l1][c.kind]&&(c.kind!=='gripe'||CHATS[t.l1].gripe[c.what])){lang=t.l1;own=true;}
 else lang=englishOf(t);
 const B=CHATS[lang]||CHATS.us,en=!cyr&&!own;
 const pick=(list     )=>{let L=(list||[]).filter(Boolean);if(c.mild){const m=L.filter((x        )=>!RUDE.test(x));if(m.length)L=m;}
  return L.length?L[Math.floor(r()*L.length)%L.length]:'';};
 const nameSaid=(n     )=>{let s=String(n||'').trim();if(!s)return'';if(cyr)s=CALL[s.toUpperCase()]||cyrName(s);return en?s.toUpperCase():s;};
 let s='';
 switch(c.kind){
  case'got':s=pick(byLevel(B.got,c.level));break;
  case'close':s=pick(B.close[c.mild?'mild':/blast|burst|shell|bang|blow/i.test(String(c.what||''))?'blast':'crack']||B.close.crack);break;
  case'closeAnswer':s=pick(B.closeAnswer);break;
  case'ask':s=pick(byLevel(B.ask,c.level==='book'?'book':'easy'));break;
  case'answer':{
   const base=c.what==='hit'?pick(B.hit[c.region]||B.hit.body):c.what==='scratch'?pick(B.scratch):pick(byLevel(B.good,c.level==='book'?'book':'easy'));
   const add=c.ammo&&B.add[c.ammo]?pick(B.add[c.ammo]):'';
   s=add?base.replace(/[.!?]$/,'')+(en?'. ':', ')+add:base;break;}
  case'missing':s=pick(B.missing).split('%').join(nameSaid(c.name));break;
  case'ammo':s=pick(B.ammo[c.belt&&c.what!=='low'?(c.what==='out'?'beltOut':'beltLast'):c.what]||B.ammo.out);break;
  case'gripe':s=pick(B.gripe[c.what]||B.gripe.plain);break;
  case'gripeAnswer':s=pick(c.what==='smoke'&&B.smokeAnswer?B.smokeAnswer:B.gripeAnswer);break;
  case'shush':s=pick(B.shush);break;
  case'down':s=pick(byLevel(B.down,c.level)).split('%').join(nameSaid(c.name));break;
 }
 if(!s)return null;
 if(!/[.!?]$/.test(s))s+=c.kind==='ammo'||c.kind==='down'||c.kind==='shush'?'!':'.';
 if(lang==='uk')s='⁅'+s+'⁆';
 return{text:s,own,lang};
};

/* A line said off the book (chatter.js netRegister: book, easy, pressed, frantic). Easy: the call-up without THIS IS (in
   English; Russian procedure's own call-up is short already), a range said as a man says it, rounded, the
   ammunition's state as ammo, ROGER, WILCO as his people say it, and OVER or OUT half the time. Pressed: the station he
   calls and no more, the grid left out where there is a range, ENEMY INFANTRY as INFANTRY, no OVER or OUT, and TAKING
   FIRE when he is (his suppression over .4); the same contact again within a minute is STILL THERE. Frantic: no
   call-up, CONTACT twice, every clause shouted. Returns the English he says (VT.say puts it in his net's language) and how
   much more he reaches for the net's slang. Seeded by him, the take and the line. */
const ACKS     ={us:{easy:['ROGER THAT','COPY','COPY, WILCO'],pressed:['COPY','ROGER'],frantic:['ROGER']},
 gb:{easy:['ROGER','ROGER, WILCO'],pressed:['ROGER'],frantic:['ROGER']},sco:{easy:['AYE, ROGER','ROGER'],pressed:['AYE','ROGER']},
 nbe:{easy:['AYE, ROGER','ROGER'],pressed:['AYE','ROGER']},coast:{easy:['OKAY, ROGER','ROGER'],pressed:['OKAY','ROGER']}};
const ONES_EN=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN','FIFTEEN',
 'SIXTEEN','SEVENTEEN','EIGHTEEN','NINETEEN'],TENS_EN=['','','TWENTY','THIRTY','FORTY','FIFTY','SIXTY','SEVENTY','EIGHTY','NINETY'];
const under100=(n        )=>n<20?ONES_EN[n]:TENS_EN[Math.floor(n/10)]+(n%10?' '+ONES_EN[n%10]:'');
/* a range as said: the English way, in hundreds and pairs (TWO FIFTY, FIFTEEN HUNDRED); for the Russian net, in words
   its clause reads (TWO HUNDRED FIFTY) */
function rangeSaid(n        ,talk         ){
 if(n<100)return under100(n);
 const hi=Math.floor(n/100),lo=n%100;
 if(!talk){const th=Math.floor(n/1000),h=Math.floor(n%1000/100),w          =[];
  if(th)w.push(under100(th)+' THOUSAND');if(h)w.push(ONES_EN[h]+' HUNDRED');if(lo)w.push(under100(lo));return w.join(' ');}
 if(n<1000)return ONES_EN[hi]+' '+(lo?under100(lo):'HUNDRED');
 return lo?under100(hi)+' '+under100(lo):n%1000===0?under100(n/1000)+' THOUSAND':under100(hi)+' HUNDRED';
}
const roundRange=(n        )=>n<100?Math.round(n/10)*10:n<500?Math.round(n/50)*50:n<2000?Math.round(n/100)*100:Math.round(n/500)*500;
VT.loosen=function(text        ,t     ,reg     ,o      ){
 const lv=reg&&reg.level||'book';
 if(lv==='book'||!text)return{text,slang:0};
 o=o||{};
 const k=String(o.key??(t&&t.key)??'?'),r=rng(hash(k+'|loose|'+(o.take??0)+'|'+text)),en=!t||t.net==='en';
 const people=en?(t&&t.l1!=='en'?'coast':englishOf(t)):null;
 let s=String(text).trim(),head='',m     ;
 if((m=s.match(/^(.+?), THIS IS (.+?), (.*)$/))){s=m[3];head=lv==='easy'?m[1]+(en?', ':', THIS IS ')+m[2]+', ':lv==='pressed'?m[1]+', ':'';}
 else if((m=s.match(/^ALL STATIONS (.+?), (.*)$/))){s=m[2];head=lv==='easy'?'ALL STATIONS '+m[1]+', ':'';}
 /* an acknowledgement, as his people give it */
 if(/^ROGER(, WILCO)?\.?(\s*(OUT|OVER)\.?)?$/.test(s)){
  if(en){const A=ACKS[people||'gb']||ACKS.gb,L=A[lv]||A.pressed||A.easy;s=L[Math.floor(r()*L.length)%L.length]+'.';}
  else s=lv==='easy'?'ROGER, WILCO.':'ROGER.';
  return{text:head+s,slang:lv==='easy'?.15:lv==='pressed'?.3:.45};
 }
 const contact=/^CONTACT\b/.test(s),grid=(s.match(/\bGRID ([A-Z ]+?)[.,]/)||[])[1]||null,ranged=/\bRANGE\b/.test(s);
 const again=contact&&o.prev&&o.prev.grid&&grid===o.prev.grid&&o.t-o.prev.t<60&&o.t-o.prev.t>1;
 const shout=lv==='frantic',out          =[];
 for(const part of s.split(/(?<=[.!?,])\s+/).filter(Boolean)){
  let core=part.replace(/[.!?,]+$/,'').trim(),punct=part.slice(part.replace(/[.!?,]+$/,'').length)||'.';
  if(core==='OVER'||core==='OUT'){if(lv==='easy'&&r()<.5)out.push(part);continue;}
  if(/^GRID /.test(core)&&(lv!=='easy'&&ranged||again||shout))continue;
  if(core==='CONTACT'){if(again){out.push((lv==='easy'?'ENEMY STILL THERE':'STILL THERE')+(shout?'!':','));continue;}
   if(shout){out.push('CONTACT! CONTACT!');continue;}}
  if(again&&/^ENEMY /.test(core))continue;
  if((m=core.match(/^RANGE (.+) METRES$/))){const n=numberOf(m[1])??enNumber(m[1]);if(n!=null)core=rangeSaid(roundRange(n),en)+' METRES';}
  if(lv!=='easy'&&core==='ENEMY INFANTRY')core='INFANTRY';
  if(/^AMMUNITION (GREEN|AMBER|RED|BLACK)$/.test(core)&&(en||core==='AMMUNITION GREEN'))core=core.replace('AMMUNITION','AMMO');
  if(core==='NO CONTACT')core='ALL QUIET';
  out.push(core+(shout?'!':punct));
 }
 if(o.fire&&lv!=='easy'&&(contact||/SITREP/.test(s)&&!/NO CONTACT/.test(s)))out.push((people==='us'||people==='coast'?'TAKING FIRE':en?'UNDER FIRE':'TAKING FIRE')+(shout?'!':'.'));
 let body=out.join(' ').replace(/,$/,'.').trim();
 if(body&&!/[.!?]$/.test(body))body+='.';
 return{text:(head+body).trim(),slang:lv==='easy'?.15:lv==='pressed'?.3:.45,grid};
};
VT._test={readWord,cardinal,form,rulesOf,clause,callsign,RULES,L1,COAST,OATHS,cyrName,CHATS,DE_SAY,deNumber,deClause,sayAmongDe};
if(typeof module!=='undefined'&&module.exports)module.exports=VT;
})(typeof globalThis!=='undefined'?globalThis:this);
