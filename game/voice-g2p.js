/* GENERATED from src/voice-g2p.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Spoken 7.279 — the words as the voice model needs them: text to phonemes, phonemes to the model's tokens.

   The voice (voice-model.js) is Kokoro-82M, and Kokoro learnt English from phonemes that one program made: misaki
   (hexgrad, Apache-2.0), with its two dictionaries (gold, checked by hand; silver, less so), its rules for the endings
   a dictionary leaves out (-s, -ed, -ing, from the stem's own last sound), its rules for the words that change with
   the next one (THE before a vowel is "thee", TO is "tuh" before a consonant), and its stress: which syllable of a word
   carries the beat, and which word of a hyphenated group gives its beat up. Phonemes made any other way are a accent
   the model never heard, so this is misaki's English, ported line for line (misaki/en.py, the Lexicon and G2P classes).

   misaki leans on spaCy for two things the page does not have: cutting a line into tokens, and tagging each token's
   part of speech. Radio English needs little of either. The tokens are cut by spaCy's own rules for English as far as
   radio text uses them (punctuation off the ends, contractions off their stems, hyphens between letters). The tags
   matter only where misaki asks: A, AN and THE are determiners, TO is TO, IN a preposition, I a pronoun, a line's
   punctuation its punctuation; every other word takes its dictionary's DEFAULT reading, which is the common one (a
   dictionary entry by part of speech, like CLOSE, READ or WIND, is read as the noun or adjective a radio means).

   The battle writes its radio lines in capitals (comms.js, jtac.js). misaki reads a word in capitals as a proper name
   to be stressed, and one it does not know as letters to spell, so a line with no small letters is first folded to
   sentence case, with the abbreviations a man spells (IR, TV, LZ) kept as they are: fold().

   Words neither dictionary has: the game's own list (lexicon.json 'game', made by tools/voice/lexicon.py with misaki
   and espeak-ng over every word the game says), then the radio voice's spelling rules (radio-voice.js spell), their
   phonemes mapped to misaki's.

   Nothing here touches the battle. It runs in the voice worker and in the tests, and gives the same phonemes for the
   same line in each. */
(function(root){
'use strict';
const G     =root.CinderVoiceG2P={ready:false};

const PRIMARY='ˈ',SECONDARY='ˌ',STRESSES='ˌˈ';
const VOWELS=new Set('AIOQWYaiuæɑɒɔəɛɜɪʊʌᵻ');
const CONSONANTS=new Set('bdfhjklmnpstvwzðŋɡɹɾʃʒʤʧθ');
const DIPHTHONGS=new Set('AIOQWYʤʧ');
const US_TAUS=new Set('AIOWYiuæɑəɛɪɹʊʌ');
const PUNCTS=new Set(';:,.!?—…"“”');
const NON_QUOTE_PUNCTS=new Set(';:,.!?—…');
const SUBTOKEN_JUNKS=new Set("',-._‘’/");
const PUNCT_TAGS=new Set(['.',',','-LRB-','-RRB-','``','""',"''",':','$','#','NFP']);
const PUNCT_TAG_PHONEMES     ={'-LRB-':'(','-RRB-':')','``':'“','""':'”',"''":'”'};
const SYMBOLS     ={'%':'percent','&':'and','+':'plus','@':'at'};
const ADD_SYMBOLS     ={'.':'dot','/':'slash'};
const ORDINALS=['st','nd','rd','th'];
const isAlpha=(s        )=>s.length>0&&/^\p{L}+$/u.test(s);
const isDigit=(s        )=>/^[0-9]+$/.test(s);
const capitalize=(s        )=>s?s[0].toUpperCase()+s.slice(1).toLowerCase():s;
const last=(a       )=>a[a.length-1];
const stressWeight=(ps     )=>ps?[...ps].reduce((n,c)=>n+(DIPHTHONGS.has(c)?2:1),0):0;

/* A stress mark stands just before the vowel it falls on: moved there from wherever a rule put it. */
function restress(ps        ){
 const ips                   =[...ps].map((p,i)=>[i,p]);
 for(let i=0;i<ips.length;i++)if(STRESSES.includes(ips[i][1])){
  for(let k=i;k<ips.length;k++)if(VOWELS.has(ips[k][1])){ips[i]=[k-.5,ips[i][1]];break;}
 }
 return ips.sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:a[1]>b[1]?1:0)).map(x=>x[1]).join('');
}
/* stress: below -1 none at all; -1 (or 0 with a primary) every primary down to a secondary; 0..1 a secondary added to
   a word that has none; 1 and over a secondary raised; over 1 a primary added to a word that has none. */
function applyStress(ps     ,stress     ){
 if(stress==null||ps==null)return ps;
 const has=(c        )=>ps.includes(c),voweled=()=>[...ps].some(c=>VOWELS.has(c));
 if(stress< -1)return ps.split(PRIMARY).join('').split(SECONDARY).join('');
 if(stress===-1||((stress===0||stress===-.5)&&has(PRIMARY)))return ps.split(SECONDARY).join('').split(PRIMARY).join(SECONDARY);
 if((stress===0||stress===.5||stress===1)&&!has(PRIMARY)&&!has(SECONDARY))return voweled()?restress(SECONDARY+ps):ps;
 if(stress>=1&&!has(PRIMARY)&&has(SECONDARY))return ps.split(SECONDARY).join(PRIMARY);
 if(stress>1&&!has(PRIMARY)&&!has(SECONDARY))return voweled()?restress(PRIMARY+ps):ps;
 return ps;
}
function parentTag(tag     ){
 if(tag==null)return tag;
 if(tag.startsWith('VB'))return'VERB';
 if(tag.startsWith('NN'))return'NOUN';
 if(tag.startsWith('ADV')||tag.startsWith('RB'))return'ADV';
 if(tag.startsWith('ADJ')||tag.startsWith('JJ'))return'ADJ';
 return tag;
}

/* ---- numbers, as num2words says them (misaki reads a number by num2words, then each word from the dictionary) ---- */
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function cardinal(n        )        {
 if(n<20)return ONES[n];
 if(n<100)return TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
 if(n<1000)return ONES[Math.floor(n/100)]+' hundred'+(n%100?' and '+cardinal(n%100):'');
 for(const [v,w] of [[1e9,'billion'],[1e6,'million'],[1e3,'thousand']]                     )
  if(n>=v){const r=n%v;return cardinal(Math.floor(n/v))+' '+w+(r?(r<100?' and ':', ')+cardinal(r):'');}
 return String(n);
}
const ORD_IRREG     ={one:'first',two:'second',three:'third',five:'fifth',eight:'eighth',nine:'ninth',twelve:'twelfth'};
function ordinal(n        ){
 const c=cardinal(n),m=c.match(/^(.*?)([a-z]+)$/);if(!m)return c;
 const w=m[2];const o=ORD_IRREG[w]||(w.endsWith('y')?w.slice(0,-1)+'ieth':w+'th');
 return m[1]+o;
}
function year(n        ){
 if(n%1000<10&&n>=2000)return cardinal(n);
 const hi=Math.floor(n/100),lo=n%100;
 return lo===0?cardinal(hi)+' hundred':cardinal(hi)+' '+(lo<10?'oh-'+ONES[lo]:cardinal(lo));
}

/* ---- the lexicon ------------------------------------------------------------------------------------------------- */
class Lexicon{
 golds                 ;silvers                 ;game                 ;british         ;
 /* british: misaki's British reading (its gb dictionaries; BUSES and WAITED with ɪ, no tapped t) */
 constructor(data     ,british          ){
  this.golds=Lexicon.grow(data.gold);this.silvers=Lexicon.grow(data.silver);
  this.game=new Map(Object.entries(data.game||{}));this.british=!!british;
 }
 /* Each word also under its capitalised spelling, and a capitalised one under its small one (misaki grow_dictionary) */
 static grow(d     ){
  const m=new Map            ();
  for(const k of Object.keys(d)){
   if(k.length<2)continue;
   if(k===k.toLowerCase()){if(k!==capitalize(k))m.set(capitalize(k),d[k]);}
   else if(k===capitalize(k))m.set(k.toLowerCase(),d[k]);
  }
  for(const k of Object.keys(d))m.set(k,d[k]);
  return m;
 }
 getNNP(word        )           {
  const ps          =[];
  for(const c of word)if(isAlpha(c)){const p=this.golds.get(c.toUpperCase());if(typeof p!=='string')return[null,null];ps.push(p);}
  let s=applyStress(ps.join(''),0);
  const k=s.lastIndexOf(SECONDARY);if(k>=0)s=s.slice(0,k)+PRIMARY+s.slice(k+1);
  return[s,3];
 }
 special(word        ,tag     ,stress     ,ctx     )           {
  if(tag==='ADD'&&ADD_SYMBOLS[word])return this.lookup(ADD_SYMBOLS[word],null,-.5,ctx);
  if(SYMBOLS[word])return this.lookup(SYMBOLS[word],null,null,ctx);
  const inner=word.replace(/^\.+|\.+$/g,'');
  if(inner.includes('.')&&isAlpha(word.replace(/\./g,''))&&Math.max(...word.split('.').map(s=>s.length))<3)return this.getNNP(word);
  if(word==='a'||word==='A')return[tag==='DT'?'ɐ':'ˈA',4];
  if(word==='am'||word==='Am'||word==='AM'){
   if(tag&&tag.startsWith('NN'))return this.getNNP(word);
   if(ctx.futureVowel==null||word!=='am'||(stress&&stress>0))return[this.golds.get('am'),4];
   return['ɐm',4];
  }
  if(word==='an'||word==='An'||word==='AN'){if(word==='AN'&&tag&&tag.startsWith('NN'))return this.getNNP(word);return['ɐn',4];}
  if(word==='I'&&tag==='PRP')return[SECONDARY+'I',4];
  if((word==='by'||word==='By'||word==='BY')&&parentTag(tag)==='ADV')return['bˈI',4];
  if(word==='to'||word==='To'||(word==='TO'&&(tag==='TO'||tag==='IN')))return[ctx.futureVowel==null?this.golds.get('to'):ctx.futureVowel?'tʊ':'tə',4];
  if(word==='in'||word==='In'||(word==='IN'&&tag!=='NNP'))return[(ctx.futureVowel==null||tag!=='IN'?PRIMARY:'')+'ɪn',4];
  if(word==='the'||word==='The'||(word==='THE'&&tag==='DT'))return[ctx.futureVowel===true?'ði':'ðə',4];
  if(tag==='IN'&&/^vs\.?$/i.test(word))return this.lookup('versus',null,null,ctx);
  if(word==='used'||word==='Used'||word==='USED'){const u=this.golds.get('used');return[(tag==='VBD'||tag==='JJ')&&ctx.futureTo?u.VBD:u.DEFAULT,4];}
  return[null,null];
 }
 isKnown(word        ,tag     ){
  if(this.golds.has(word)||SYMBOLS[word]||this.silvers.has(word)||this.game.has(word.toLowerCase()))return true;
  if(!isAlpha(word)||![...word].every(c=>/[A-Za-z'-]/.test(c)))return false;
  if(word.length===1)return true;
  if(word===word.toUpperCase()&&this.golds.has(word.toLowerCase()))return true;
  return word.slice(1)===word.slice(1).toUpperCase();
 }
 lookup(word        ,tag     ,stress     ,ctx     )           {
  let isNNP     =null;
  if(word===word.toUpperCase()&&!this.golds.has(word)){word=word.toLowerCase();isNNP=tag==='NNP';}
  let ps=this.golds.get(word),rating=4;
  if(ps==null&&!isNNP){ps=this.silvers.get(word);rating=3;}
  if(ps==null&&this.game.has(word.toLowerCase())){ps=this.game.get(word.toLowerCase());rating=3;}
  if(ps!=null&&typeof ps==='object'){
   if(ctx&&ctx.futureVowel==null&&('None' in ps))tag='None';
   else if(!(tag!=null&&tag in ps))tag=parentTag(tag);
   ps=tag!=null&&tag in ps?ps[tag]:ps.DEFAULT;
  }
  if(ps==null||(isNNP&&!ps.includes(PRIMARY))){const r=this.getNNP(word);if(r[0]!=null)return r;}
  if(ps==null)return[null,null];
  return[applyStress(ps,stress),rating];
 }
 /* The endings, from the stem's last sound (Wiktionary's -s, -ed, -ing): CAT+s, DOG+z, BUS+iz; WALK+t, CALL+d, WAIT+id */
 _s(stem     ){if(!stem)return null;const c=last([...stem]);if('ptkfθ'.includes(c))return stem+'s';if('szʃʒʧʤ'.includes(c))return stem+(this.british?'ɪ':'ᵻ')+'z';return stem+'z';}
 stemS(word        ,tag     ,stress     ,ctx     )           {
  if(word.length<3||!word.endsWith('s'))return[null,null];
  let stem;
  if(!word.endsWith('ss')&&this.isKnown(word.slice(0,-1),tag))stem=word.slice(0,-1);
  else if((word.endsWith("'s")||(word.length>4&&word.endsWith('es')&&!word.endsWith('ies')))&&this.isKnown(word.slice(0,-2),tag))stem=word.slice(0,-2);
  else if(word.length>4&&word.endsWith('ies')&&this.isKnown(word.slice(0,-3)+'y',tag))stem=word.slice(0,-3)+'y';
  else return[null,null];
  const [s,r]=this.lookup(stem,tag,stress,ctx);return[this._s(s),r];
 }
 _ed(stem     ){
  if(!stem)return null;const p=[...stem],c=last(p);
  if('pkfθʃsʧ'.includes(c))return stem+'t';
  if(c==='d')return stem+(this.british?'ɪ':'ᵻ')+'d';
  if(c!=='t')return stem+'d';
  if(this.british||p.length<2)return stem+'ɪd';
  if(US_TAUS.has(p[p.length-2]))return p.slice(0,-1).join('')+'ɾᵻd';
  return stem+'ᵻd';
 }
 stemEd(word        ,tag     ,stress     ,ctx     )           {
  if(word.length<4||!word.endsWith('d'))return[null,null];
  let stem;
  if(!word.endsWith('dd')&&this.isKnown(word.slice(0,-1),tag))stem=word.slice(0,-1);
  else if(word.length>4&&word.endsWith('ed')&&!word.endsWith('eed')&&this.isKnown(word.slice(0,-2),tag))stem=word.slice(0,-2);
  else return[null,null];
  const [s,r]=this.lookup(stem,tag,stress,ctx);return[this._ed(s),r];
 }
 _ing(stem     ){
  if(!stem)return null;const p=[...stem];
  if(this.british){if('əː'.includes(last(p)))return null;}
  else if(p.length>1&&last(p)==='t'&&US_TAUS.has(p[p.length-2]))return p.slice(0,-1).join('')+'ɾɪŋ';
  return stem+'ɪŋ';
 }
 stemIng(word        ,tag     ,stress     ,ctx     )           {
  if(word.length<5||!word.endsWith('ing'))return[null,null];
  let stem;
  if(word.length>5&&this.isKnown(word.slice(0,-3),tag))stem=word.slice(0,-3);
  else if(this.isKnown(word.slice(0,-3)+'e',tag))stem=word.slice(0,-3)+'e';
  else if(word.length>5&&/([bcdgklmnprstvxz])\1ing$|cking$/.test(word)&&this.isKnown(word.slice(0,-4),tag))stem=word.slice(0,-4);
  else return[null,null];
  const [s,r]=this.lookup(stem,tag,stress,ctx);return[this._ing(s),r];
 }
 getWord(word        ,tag     ,stress     ,ctx     )           {
  const sc=this.special(word,tag,stress,ctx);if(sc[0]!=null)return sc;
  const wl=word.toLowerCase();
  if(word.length>1&&isAlpha(word.replace(/'/g,''))&&word!==wl&&(tag!=='NNP'||word.length>7)&&!this.golds.has(word)&&!this.silvers.has(word)
   &&(word===word.toUpperCase()||word.slice(1)===word.slice(1).toLowerCase())
   &&(this.golds.has(wl)||this.silvers.has(wl)||this.stemS(wl,tag,stress,ctx)[0]||this.stemEd(wl,tag,stress,ctx)[0]||this.stemIng(wl,tag,stress,ctx)[0]))word=wl;
  if(this.isKnown(word,tag))return this.lookup(word,tag,stress,ctx);
  if(word.endsWith("s'")&&this.isKnown(word.slice(0,-2)+"'s",tag))return this.lookup(word.slice(0,-2)+"'s",tag,stress,ctx);
  if(word.endsWith("'")&&this.isKnown(word.slice(0,-1),tag))return this.lookup(word.slice(0,-1),tag,stress,ctx);
  let r=this.stemS(word,tag,stress,ctx);if(r[0]!=null)return r;
  r=this.stemEd(word,tag,stress,ctx);if(r[0]!=null)return r;
  r=this.stemIng(word,tag,stress==null?.5:stress,ctx);if(r[0]!=null)return r;
  return[null,null];
 }
 static isNumber(word        ,isHead         ){
  if(![...word].some(c=>isDigit(c)))return false;
  for(const s of ['ing',"'d",'ed',"'s",...ORDINALS,'s'])if(word.endsWith(s)){word=word.slice(0,-s.length);break;}
  return [...word].every((c,i)=>isDigit(c)||c===','||c==='.'||(isHead&&i===0&&c==='-'));
 }
 /* A number as misaki reads one standing alone: cardinal, ordinal by its suffix, a four-figure year; then each word. */
 getNumber(word        )           {
  const sm=word.match(/[a-z']+$/),suffix=sm?sm[0]:null;
  if(suffix)word=word.slice(0,-suffix.length);
  const out             =[];
  if(word.startsWith('-')){out.push(this.lookup('minus',null,null,null));word=word.slice(1);}
  const ext=(words        )=>{for(const w of words.split(/[^a-z]+/))if(w&&w!=='and')out.push(this.lookup(w,null,w==='point'?-2:null,null));};
  const plain=word.replace(/,/g,'');
  if(isDigit(word)&&suffix&&ORDINALS.includes(suffix))ext(ordinal(+word));
  else if(word.length===4&&isDigit(word))ext(year(+word));
  else if(isDigit(plain))ext(cardinal(+plain));
  else if(/^\d*\.\d+$/.test(plain)){const [a,b]=plain.split('.');ext((a?cardinal(+a):'')+' point '+[...b].map(d=>ONES[+d]).join(' '));}
  else return[null,null];
  if(!out.length||out.some(x=>x[0]==null))return[null,null];
  let res=out.map(x=>x[0]).join(' ');const rating=Math.min(...out.map(x=>x[1]));
  if(suffix==='s'||suffix==="'s")return[this._s(res),rating];
  if(suffix==='ed'||suffix==="'d")return[this._ed(res),rating];
  if(suffix==='ing')return[this._ing(res),rating];
  return[res,rating];
 }
 call(tk     ,ctx     )           {
  let word=String(tk.alias==null?tk.text:tk.alias).replace(/[‘’]/g,"'").normalize('NFKC');
  const stress=word===word.toLowerCase()?null:word===word.toUpperCase()?2:.5;
  let [ps,rating]=this.getWord(word,tk.tag,stress,ctx);
  if(ps!=null)return[applyStress(ps,tk.stress),rating];
  if(Lexicon.isNumber(word,tk.isHead)){[ps,rating]=this.getNumber(word);return[applyStress(ps,tk.stress),rating];}
  return[null,null];
 }
}

/* ---- tokens ------------------------------------------------------------------------------------------------------ */
function token(text        ,tag     ,ws        ){
 return{text,tag,ws,ph:null       ,alias:null       ,stress:null       ,isHead:true,prespace:false,rating:null       ,currency:null       ,numFlags:''};
}
const CONTRACTION=/^(.*?[A-Za-z])(n't|N'T|'re|'RE|'ve|'VE|'ll|'LL|'d|'D|'m|'M|'s|'S)$/;
const KEEP_WHOLE=new Set(["o'clock","O'clock","O'CLOCK","ma'am","Ma'am","y'all"]);
/* spaCy's English tokenizer as radio text uses it: brackets and quotes off the front, punctuation off the back (a run
   of dots stays whole), a contraction off its stem (WE'RE = WE + 'RE, DON'T = DO + N'T, as spaCy cuts them), a
   hyphen between letters on its own; and the tags misaki asks for. */
function tokenize(text        ){
 const out       =[];
 const chunks=[...String(text).matchAll(/(\S+)(\s*)/g)];
 for(const m of chunks){
  let s=m[1];const ws=m[2]?' ':'';
  const pre       =[],post       =[];
  while(s.length>1&&/^[("“‘\[{«]/.test(s)){pre.push(s[0]);s=s.slice(1);}
  for(;;){
   let k     =null;
   if(/\.\.\.$/.test(s)&&s.length>3)k='...';
   else if(s.length>1&&/[,.!?;:)\]}"”’…]$/.test(s)&&!/^[A-Z]\.$|^([A-Za-z]\.)+$/.test(s))k=s.slice(-1);
   else if(s.length>1&&/'$/.test(s)&&!/s'$/i.test(s))k="'";
   if(!k)break;
   post.unshift(k);s=s.slice(0,-k.length);
  }
  const pieces          =[];
  if(s){
   const n=s.replace(/’/g,"'");
   const c=!KEEP_WHOLE.has(n)&&n.match(CONTRACTION);
   if(c&&!/^[A-Z]$/.test(c[1])&&c[1].length>0)pieces.push(...[s.slice(0,c[1].length),s.slice(c[1].length)]);
   else if(c&&/^[A-Z]$/.test(c[1]))pieces.push(s.slice(0,1),s.slice(1));
   else pieces.push(s);
  }
  const words          =[];
  for(const p of pieces)words.push(...p.split(/(?<=[\p{L}0-9])(-)(?=\p{L})/u).filter(x=>x!==''));
  const all=[...pre,...words,...post];
  all.forEach((t,i)=>out.push(token(t,tagOf(t,i>=pre.length&&i<pre.length+words.length&&words.length>1&&t==='-'),i===all.length-1?ws:'')));
 }
 return tagLine(out);
}
/* The parts of speech misaki's dictionaries ask about, from the words around (spaCy's tagger is not here): a word in
   capitals is a name (spelt if the dictionary has no reading of it in capitals); THAT and THIS before a word point
   at it (THAT POSITION, stressed); a word standing alone on its line, or between a determiner and the end of its
   phrase, is a noun (MISFIRE, THE OVERLOOK); a word after TO is a verb (TO RECORD). Every other word takes its
   dictionary's DEFAULT. */
const DETERMINERS=new Set(['a','an','the','this','that','these','those','my','your','our','their','his','her','its','no','every','each']);
/* the noun reading of these is not radio English (CLOSE as "the close of day"): their dictionary DEFAULT unless a verb */
const ADJECTIVE_FIRST=new Set(['close']);
function tagLine(toks       ){
 const word=(t     )=>t&&t.tag!=='HYPH'&&!PUNCT_TAGS.has(t.tag)&&/\p{L}/u.test(t.text);
 const next=(i        )=>i+1<toks.length?toks[i+1]:null;
 const prev=(i        )=>i>0?toks[i-1]:null;
 const words=toks.filter(word).length;
 toks.forEach((t,i)=>{
  const l=t.text.toLowerCase(),n=next(i),p=prev(i);
  if((l==='that'||l==='this'||l==='these'||l==='those')&&word(n)){t.tag='DT';return;}
  if(t.tag||!word(t))return;
  if(t.text.length>1&&/^\p{Lu}+$/u.test(t.text)){t.tag='NNP';return;}
  if(p&&p.tag==='TO'){t.tag='VB';return;}
  if(ADJECTIVE_FIRST.has(l))return;
  if(words===1){t.tag='NN';return;}
  if(p&&DETERMINERS.has(p.text.toLowerCase())&&(!n||!word(n)||n.tag==='IN')){t.tag='NN';return;}
 });
 return toks;
}
function tagOf(t        ,infix         ){
 if(infix)return'HYPH';
 if(t===',')return',';
 if(/^[.!?]+$/.test(t))return'.';
 if(/^[:;]$/.test(t)||/^[—–-]+$/.test(t)||t==='...'||t==='…')return':';
 if(t==='"'||t==='“')return'``';
 if(t==='”')return"''";
 if(t==='('||t==='[')return'-LRB-';
 if(t===')'||t===']')return'-RRB-';
 if(/^[0-9][0-9,.]*$/.test(t))return'CD';
 const l=t.toLowerCase();
 if(l==='a'||l==='an'||l==='the')return'DT';
 if(l==='to')return'TO';
 if(l==='in'||l==='by')return'IN';
 if(t==='I')return'PRP';
 return null;
}
const SUBTOKEN=/^['‘’]+|\p{Lu}(?=\p{Lu}\p{Ll})|(?:^-)?(?:\d?[,.]?\d)+|[-_]+|['‘’]{2,}|\p{L}*?(?:['‘’]\p{L})*?\p{Ll}(?=\p{Lu})|\p{L}+(?:['‘’]\p{L})*|[^-_\p{L}'‘’\d]|['‘’]+$/gu;
function mergeTokens(tks       ,unk      ){
 const stress=new Set(tks.filter(t=>t.stress!=null).map(t=>t.stress));
 let ph     =null;
 if(unk!=null){ph='';for(const t of tks){if(t.prespace&&ph&&!/\s$/.test(ph)&&t.ph)ph+=' ';ph+=t.ph==null?unk:t.ph;}}
 let best=tks[0],bw=-1;
 for(const t of tks){const w=[...t.text].reduce((n,c)=>n+(c===c.toLowerCase()?1:2),0);if(w>bw){bw=w;best=t;}}
 const m=token(tks.slice(0,-1).map(t=>t.text+t.ws).join('')+last(tks).text,best.tag,last(tks).ws);
 m.ph=ph;m.isHead=tks[0].isHead;m.stress=stress.size===1?[...stress][0]:null;m.prespace=tks[0].prespace;
 return m;
}
function retokenize(tokens       ){
 const words       =[];
 tokens.forEach(tok=>{
  const tks=tok.alias==null&&tok.ph==null?(tok.text.match(SUBTOKEN)||[]).map((t        )=>{const x=token(t,tok.tag,'');x.stress=tok.stress;x.numFlags=tok.numFlags;return x;}):[tok];
  if(!tks.length)return;
  last(tks).ws=tok.ws;
  tks.forEach((tk     ,j        )=>{
   if(tk.alias!=null||tk.ph!=null){}
   else if(tk.tag===':'&&(tk.text==='-'||tk.text==='–')){tk.ph='—';tk.rating=3;}
   else if(PUNCT_TAGS.has(tk.tag)&&![...tk.text].every(c=>{const o=c.toLowerCase().charCodeAt(0);return o>=97&&o<=122;})){
    tk.ph=PUNCT_TAG_PHONEMES[tk.tag]!=null?PUNCT_TAG_PHONEMES[tk.tag]:[...tk.text].filter(c=>PUNCTS.has(c)).join('');tk.rating=4;}
   else if(j>0&&j<tks.length-1&&tk.text==='2'&&isAlpha(last([...tks[j-1].text])+tks[j+1].text[0]))tk.alias='to';
   if(tk.alias!=null||tk.ph!=null)words.push(tk);
   else if(words.length&&Array.isArray(last(words))&&!last(last(words)).ws){tk.isHead=false;last(words).push(tk);}
   else words.push(tk.ws?tk:[tk]);
  });
 });
 return words.map(w=>Array.isArray(w)&&w.length===1?w[0]:w);
}
function tokenContext(ctx     ,ps     ,tok     ){
 let vowel=ctx.futureVowel;
 if(ps)for(const c of ps)if(VOWELS.has(c)||CONSONANTS.has(c)||NON_QUOTE_PUNCTS.has(c)){vowel=NON_QUOTE_PUNCTS.has(c)?null:VOWELS.has(c);break;}
 const t=tok.text;
 return{futureVowel:vowel,futureTo:t==='to'||t==='To'||(t==='TO'&&(tok.tag==='TO'||tok.tag==='IN'))};
}
/* A group with no spaces in it (TWO-ONE): the pieces join with no space, and if most of them carry a primary stress
   the lighter half give theirs up, so the group has one beat where a speaker puts it. */
function resolveTokens(tks       ){
 const text=tks.slice(0,-1).map(t=>t.text+t.ws).join('')+last(tks).text;
 const cls=new Set([...text].filter(c=>!SUBTOKEN_JUNKS.has(c)).map(c=>isAlpha(c)?0:isDigit(c)?1:2));
 const prespace=text.includes(' ')||text.includes('/')||cls.size>1;
 tks.forEach((t,i)=>{
  if(t.ph==null){
   if(i===tks.length-1&&NON_QUOTE_PUNCTS.has(t.text)){t.ph=t.text;t.rating=3;}
   else if([...t.text].every(c=>SUBTOKEN_JUNKS.has(c))){t.ph='';t.rating=3;}
  }else if(i>0)t.prespace=prespace;
 });
 if(prespace)return;
 const idx=tks.map((t,i)=>[t.ph&&t.ph.includes(PRIMARY)?1:0,stressWeight(t.ph),i]).filter(x=>tks[x[2]].ph);
 if(idx.length===2&&tks[idx[0][2]].text.length===1){const i=idx[1][2];tks[i].ph=applyStress(tks[i].ph,-.5);return;}
 if(idx.length<2||idx.reduce((n,x)=>n+x[0],0)<=Math.floor((idx.length+1)/2))return;
 for(const x of idx.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]).slice(0,Math.floor(idx.length/2)))tks[x[2]].ph=applyStress(tks[x[2]].ph,-.5);
}

/* ---- capitals -------------------------------------------------------------------------------------------------- */
/* Spelt letter by letter on a net, so kept in capitals when a line is folded. */
const SPELT=new Set(('AA AAA AEW AO AP BDA CAS CO CP DZ EOD ETA EW EWO FAC FCO FOB FM GPS HLZ HQ ICS IED IFF IP IR ISR KIA LZ '+
 'MG MIA NCO NVG OP POW QRF RPG RTB SAM TIC TOT TV UAV UHF VHF WIA XO').split(' '));
/* A line with no small letters, as the battle writes its radio lines, in sentence case: misaki reads a word in
   capitals as a name, and spells one it does not know. I and its contractions stay I; the spelt abbreviations stay. */
/* Numbers as a man on a net says them, before misaki reads them (it reads 8000 as a year, EIGHTY HUNDRED, and 150 as
   ONE HUNDRED FIFTY): three figures not round as ONE FIFTY (ONE OH FIVE), round hundreds and thousands as they are,
   anything else of four figures or more figure by figure, NINER for nine (a grid, a frequency, a code). */
const RADIO_DIGIT=['zero','one','two','three','four','five','six','seven','eight','niner'];
G.numbers=function(text        ){
 return String(text).replace(/\b\d[\d,]*\b/g,(m        )=>{
  const d=m.replace(/,/g,''),n=+d;
  if(d.length<=2||!isFinite(n))return m;
  if(d.length===3&&d[0]!=='0'){
   if(d.endsWith('00'))return m;
   return cardinal(+d[0])+' '+(d[1]==='0'?'oh '+ONES[+d[2]]:cardinal(+d.slice(1)));
  }
  if(d[0]!=='0'&&d.length<=6&&/000$|[1-9]00$/.test(d)&&(n%1000===0||n%100===0))return cardinal(n).replace(/ and /g,' ').replace(/,/g,'');
  return [...d].map(c=>RADIO_DIGIT[+c]).join(' ');
 });
};
G.fold=function(text        ){
 const caps=!/[a-z]/.test(String(text))&&/[A-Z]/.test(String(text)),s=G.numbers(String(text));
 if(!caps)return s;
 let out=s.replace(/[A-Z][A-Z'’]*/g,(w        )=>{
  const bare=w.replace(/['’]/g,'');
  if(SPELT.has(bare))return w;
  if(/^I(['’][A-Z]+)?$/.test(w))return'I'+w.slice(1).toLowerCase();
  return w.toLowerCase();
 });
 out=out.replace(/(^\s*|[.!?]\s+)([a-z])/g,(m        ,a        ,b        )=>a+b.toUpperCase());
 return out;
};

/* ---- a word no list has ----------------------------------------------------------------------------------------- */
/* Read as words the dictionaries do have, joined, the fewest pieces of three letters or more (TREELINE = TREE + LINE,
   GUNLINE = GUN + LINE): the first keeps its beat and the rest give theirs up to a lighter one, as English compounds
   are said. A word that will not part that way (a name: SVIST, KOTEL, OKAFOR) is read by the letter network
   (g2pnet.onnx: letters to phonemes, learnt from misaki's own two dictionaries, 180,000 words; it reads 71 % of words
   it never saw exactly as the dictionaries do, and gets 5 % of their sounds wrong), as a man reads a name he has not
   met: by how such letters are said. The network runs where the model does (voice-model.js reads a line's new words
   before it says the line) and what it read is kept here, `learnt`. Only where it has not run is a word spelt, letter
   by letter, as misaki spells a name it lacks. */
G.learnt=new Map               ();
/* the word as the network takes it: small letters, the accents off (as it learnt them), an apostrophe or a hyphen */
G.key=function(text        ){
 const w=String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return /^[a-z][a-z'-]*$/.test(w)&&w.length>1?w:null;
};
/* the words of a line that no list has and that will not part into words it has: what the network is to read */
G.unknown=function(text        ){
 text=String(text).replace(/‹[^›]*›?/g,' ').replace(/[⁅⁆]/g,' ').replace(/\S*\p{Script=Cyrillic}\S*/gu,' ');   // (7.322) German is read by its own rules
 const miss=new Set        (),keep=G.fallback;
 G.fallback=function(tk     )           {
  if(G.compound(tk.text)[0]==null){const k=G.key(tk.text);if(k&&!G.learnt.has(k))miss.add(k);}
  return keep(tk);
 };
 try{G.phonemize(text);}finally{G.fallback=keep;}
 return[...miss];
};
/* The network's answer for one word: for each of its 3 slots a letter, the likeliest symbol; repeats merged and the
   blanks (0) dropped (CTC's greedy reading). logp: [slots x (symbols + 1)] */
G.readNet=function(logp              ,slots        ,V        ,phonemes        ){
 let out='',prev=0;
 for(let t=0;t<slots;t++){
  let best=0,bv=-Infinity;for(let k=0;k<V;k++){const v=logp[t*V+k];if(v>bv){bv=v;best=k;}}
  if(best!==prev&&best!==0)out+=phonemes[best-1];
  prev=best;
 }
 return out;
};
function plain(lex         ,w        ){
 let p=lex.golds.get(w);if(p==null)p=lex.silvers.get(w);if(p==null)p=lex.game.get(w);
 if(p!=null&&typeof p==='object')p=p.DEFAULT;
 return typeof p==='string'?p:null;
}
G.compound=function(text        )           {
 const lex=G.lex,w=String(text).toLowerCase().replace(/[^a-z]/g,'');
 if(w.length<6)return[null,null];
 const best       =new Array(w.length+1).fill(null);best[0]={k:0,parts:[]};
 for(let i=0;i<w.length;i++){
  if(!best[i])continue;
  for(let j=i+3;j<=w.length;j++){
   const ps=plain(lex,w.slice(i,j));if(!ps)continue;
   const c={k:best[i].k+1,parts:[...best[i].parts,ps]};
   if(!best[j]||c.k<best[j].k)best[j]=c;
  }
 }
 const b=best[w.length];
 if(!b||b.k<2)return[null,null];
 return[b.parts.map((p        ,i        )=>i===0?applyStress(p,2):applyStress(p,-1)).join(''),2];
};
G.fallback=function(tk     )           {
 const c=G.compound(tk.text);if(c[0]!=null)return c;
 const k=G.key(tk.text);if(k&&G.learnt.has(k))return[G.learnt.get(k),1];
 const us=k&&G.lexGB&&plain(G.lex,k);if(us)return[us,2];             // a British reader's word only America's lists have
 return /\p{L}/u.test(tk.text)?G.lex.getNNP(tk.text):[null,null];
};

/* ---- the whole line -------------------------------------------------------------------------------------------- */
G.load=function(data     ,vocab     ){
 G.lex=new Lexicon(data);G.vocab=vocab||G.vocab||null;G.ready=true;return G;
};
/* (voice-tongue.js) the British dictionaries, for a man taught his English British */
G.loadGB=function(data     ){G.lexGB=new Lexicon(data,true);if(G.lex)G.lexGB.game=G.lex.game;return G;};   // the game's own words too
/* text -> {ps: the phoneme string, tokens: [{text, ph, ws}]} as misaki makes them */
G.phonemize=function(text        ,opt      ){
 if(!G.lex)throw Error('CinderVoiceG2P.load first');
 opt=opt||{};
 const lex=opt.lex||G.lex,unk=opt.unk!=null?opt.unk:'',fallback=opt.fallback===false?null:G.fallback;
 const words=retokenize(tokenize(opt.fold===false?text:G.fold(text)));
 let ctx     ={futureVowel:null,futureTo:false};
 for(let i=words.length-1;i>=0;i--){
  const w=words[i];
  if(!Array.isArray(w)){
   if(w.ph==null)[w.ph,w.rating]=lex.call(w,ctx);
   if(w.ph==null&&fallback)[w.ph,w.rating]=fallback(w);
   ctx=tokenContext(ctx,w.ph,w);continue;
  }
  let left=0,right=w.length,fall=false;
  while(left<right){
   const span=w.slice(left,right);
   const tk=span.some((t     )=>t.alias!=null||t.ph!=null)?null:mergeTokens(span);
   const [ps,rating]=tk==null?[null,null]:lex.call(tk,ctx);
   if(ps!=null){
    w[left].ph=ps;w[left].rating=rating;for(const x of w.slice(left+1,right)){x.ph='';x.rating=rating;}
    ctx=tokenContext(ctx,ps,tk);right=left;left=0;
   }else if(left+1<right)left++;
   else{
    right--;const t=w[right];
    if(t.ph==null){
     if([...t.text].every((c        )=>SUBTOKEN_JUNKS.has(c))){t.ph='';t.rating=3;}
     else if(fallback){fall=true;break;}
    }
    left=0;
   }
  }
  if(fall){const tk=mergeTokens(w);[w[0].ph,w[0].rating]=fallback(tk);for(let j=1;j<w.length;j++)w[j].ph='';}
  else resolveTokens(w);
 }
 const toks=words.map(t=>Array.isArray(t)?mergeTokens(t,unk):t);
 if(!lex.british)for(const t of toks)if(t.ph)t.ph=t.ph.replace(/ɾ/g,'T').replace(/ʔ/g,'t');
 return{ps:toks.map(t=>(t.ph==null?unk:t.ph)+t.ws).join('').trim(),tokens:toks.map(t=>({text:t.text,ph:t.ph,ws:t.ws}))};
};
/* phonemes -> the model's token ids, with the pads either end; and for each word the span of ids it was said in */
G.encode=function(ps        ){
 const V=G.vocab;if(!V)throw Error('no vocab');
 const ids=[0];for(const c of ps){const id=V[c];if(id!=null)ids.push(id);}ids.push(0);
 return ids;
};
/* text -> {ps, ids, words: [{text, from, to}]}: each word's span of ids, so its time can be read off the lengths the
   model gives each id (the caption's word times). The ids are the phoneme string's characters the model has, in order
   (as kokoro's KModel takes them), between the two pads. opt.tongue (voice-tongue.js): the man's own language and his
   accent, a line in Russian or Ukrainian read by its letters. */
G.say=function(text        ,opt      ){
 const VT=root.CinderVoiceTongue,tg=opt&&opt.tongue;
 const r=VT&&(tg||/[\p{Script=Cyrillic}‹]/u.test(text))?VT.tokens(text,tg,G,opt&&opt.model):G.phonemize(text,opt);
 const raw=r.tokens.map((t     )=>(t.ph||'')+t.ws).join(''),lead=raw.length-raw.trimStart().length,ps=raw.trim();
 const ids=[0],at=new Int32Array(ps.length+1);
 for(let i=0;i<ps.length;i++){at[i]=ids.length;const id=G.vocab[ps[i]];if(id!=null)ids.push(id);}
 at[ps.length]=ids.length;ids.push(0);
 const words       =[];let off=-lead;
 for(const t of r.tokens){
  const n=(t.ph||'').length;
  if(t.ph&&/[\p{L}\d]/u.test(t.text)){const a=Math.max(0,off),b=Math.min(ps.length,off+n);if(b>a)words.push({text:t.text,from:at[a],to:at[b]});}
  off+=n+t.ws.length;
 }
 return{ps,ids,words};
};
G._test={applyStress,tokenize,retokenize,cardinal,ordinal,Lexicon};
if(typeof module!=='undefined'&&module.exports)module.exports=G;
})(typeof globalThis!=='undefined'?globalThis:this);
