/* GENERATED from src/chatter.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Chatter 7.316 — what men say to each other that is not a drill word: the register they speak in, and what a fight and a
   wait bring out of them.

   Men in a fight talk. One who drops an enemy says so; one who has had a round crack past his ear says, once the fire
   eases, that it was close, and the man beside him answers; after a contact the section commander asks if everyone is
   all right and each man answers for himself; in a long wait men grumble about the cold, the weight and the waiting, and
   a section commander who thinks the enemy may be near tells them to shut up. Until now the battle's men said the
   drill's words, the net's procedure and their oaths, and nothing else. Each of these is modelled on the man as the
   oaths are (oaths.js), from what the battle already knows of him; the battle says what was said, why, how loud and to
   whom, and the words are the page's, in his tongue (voice-tongue.js VT.chatter).

     THE REGISTER  how loosely he speaks, x from 0 (by the book) to 1 (fragments), read for every line he says on the net
                   and to his mates (voice-tongue.js VT.loosen):
                       x = clamp(h + 0.7 q, 0, 1)
                   h his habit: 0.35 (1 - training) + 0.15 d, and 0.15 more in a militia; d a draw seeded by his name.
                   q how pressed he feels: the time he feels he has before waiting costs him (frame-of-mind.js mindRead T),
                   on a log scale from 8 s (q = 0, unhurried) to 0.35 s (q = 1, frantic):
                       q = ln(8 / T) / ln(8 / 0.35)
                   With no fresh reading of his mind (under 2 s old), 0.8 x his suppression. Bands: book under 0.3, easy to
                   0.55, pressed to 0.8, frantic above. Read only, so the page may ask it.
     HIS RUNG      what a word he need not say must pass (CLOSE, a gripe): 0.25 + 0.5 x training x composure, so the
                   trained, composed man says least; twice that for a gripe when he believes the enemy near.
     GOT HIM       the man whose round put an enemy down sees him fall if he is within 400 m x the square root of the
                   light there (cry.js seeMate's law; he was looking at him to shoot); within 1.5 s of the wound he says so
                   to his mates: "TARGET DOWN" by the book, "GOT HIM" looser. Not again for 20 s.
     CLOSE         a startle of strength 0.45 or more (startle.js: a crack at his ear, a shell close) is remembered; 1.5 to 6
                   s after it, once his suppression is under 0.35 and he is not pinned, he says it was close if the
                   startle passes his rung; if the fire has not eased by then, the moment has gone. Not again inside a
                   minute, and inside four minutes only for a crack clearly closer (0.15 stronger); not if a mate within
                   12 m has said it in the last 4 s (one burst cracks past a whole section, and one man speaks for it).
                   The nearest mate within 5 m may answer (more likely the less trained he is).
     THE HEAD CHECK  12 to 90 s after a section's contact has gone quiet (ai-section.js lastContactAt), once none of his
                   men has fired for 4 s (EST), its commander, not pinned, asks if everyone is all right; each man within
                   35 m who heard it (cqb-calls.js) answers in turn, 0.9 s apart, from himself: good, hit and where (a
                   scratch is said so), low on ammunition, his last magazine, out. After the round he calls by name, once, each man he has not heard from (one who
                   did not hear the question, or whose answer did not reach him), who answers if his name reaches him.
                   A man down whom the commander did not know of is called by name, and then he knows (cry.js
                   knowDown, 'missing').
     AMMUNITION    a man whose ammunition gets worse, to red (ammunition.js: under a quarter of his load) or black (none),
                   says so to his mates: low, his last magazine or belt, out.
     GRIPES        a man halted, with a halted mate within 6 m, whose section has had no contact for 150 s, grumbles every
                   1.5 to 5.5 minutes (seeded) about what he feels most: cold or heat (the battle's air at his place, CinderAir),
                   wet (cold.js), tired (his fatigue), the waiting; or wants a smoke (a third of men smoke, by name). Each
                   weighs each complaint by his own lean, 0.75 to 1.25 (seeded by his name): one feels the cold, another
                   the waiting, so a section does not all say the same thing. He grumbles if the discomfort, 0.3 + 0.7 x
                   the worst of them, passes his rung (twice it when he believes the enemy within 300 m, expectation.ts);
                   at no more than a normal voice (62 dB at a metre), quietly (56) when the enemy may be near. A mate may
                   answer. One who has heard a mate within 10 m grumble in the last 20 s answers it or keeps quiet rather
                   than start his own.
     THE SHUSH     his section commander, if within 15 m, trained (0.55 and over) and believing the enemy within 600 m or
                   in the dark, tells him to shut up, and the section says nothing more of that kind for 4 minutes.
     HOW LOUD      as loud as the man he says it to needs, and no louder: the least of the battle's voices (quiet 56,
                   normal 62, raised 68, loud 75, shouted 82 dB at a metre) that reaches him over what he must hear it
                   above (cqb-calls.js cqbCallThreshold: the background where he stands, his ears, his pulse) by 3 dB,
                       L1 >= T + 20 log10 d + 3,
                   up to what the moment allows: quiet when he believes the enemy near; a gripe no louder than normal; a
                   word the listener would not hear even so is not said.
     HEARD         each as a call (cqb-calls.js P.cqbCall) at its level: every listener in reach registers it or not by his
                   ears and the din, the enemy too, who turns to the voice. Nobody says these to an empty field: each needs
                   a mate of his own within 30 m (the drill's rule).

   EST throughout. S.chatterModel.on is the switch; S.chatterModel.stats counts each kind said, and for gripes why one
   was not (not quiet, hushed, moving, alone, heard a mate's, kept to himself, too far to be heard). */
(function(root     ){
'use strict';
const SIM=root.CinderSim;if(!SIM)return;
const {Simulation:S,clamp}=SIM,P=S.prototype;
const CHAT     =S.chatterModel={on:true,
 every:.25,                                     // s between looks
 habit:{untrained:.35,own:.15,militia:.15},     // h = .35 (1 - training) + .15 d (+ .15 in a militia)
 press:{k:.7,calm:8,frantic:.35,fresh:2},       // q on ln T from 8 s to 0.35 s (frame-of-mind.js's words' ends); a reading kept 2 s
 levels:{book:.3,easy:.55,pressed:.8},          // the register's bands
 rung:{lo:.25,span:.5},                         // .25 + .5 x training x composure
 mates:30,                                      // m: a mate of his within it, or nothing is said
 margin:3,                                      // dB over what the listener must hear it above
 got:{see:400,within:1.5,again:20},             // m in full light; s since the wound; s before he says it again
 close:{floor:.45,from:1.5,to:6,eased:.35,answer:5,again:60,recall:240,closer:.15,heard:12,heardFor:4},
 check:{quiet:12,within:90,lull:4,reach:35,first:.6,gap:.9,fire:60,again:180},
 gripe:{quiet:150,mate:6,lo:90,span:240,enemy:300,smokers:.33,answer:.55,cold:5,coldSpan:15,hot:27,hotSpan:10,wait:600,
  waitTop:.8,smokeTop:.6,plain:[.25,.25],lean:[.75,.5],heard:10,heardFor:20},
 shush:{reach:15,enemy:600,trained:.55,dark:.2,hold:240},
 stats:{looks:0}};
if(S.soldierShape)S.soldierShape.fields.push('_chat');

function hash(s        ){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const keyOf=(u     )=>{const p=u&&u.person;return String(p&&(p.nameKey??p.name)||u&&u.name||u&&u.id||'?');};
const draw01=(k        )=>(hash(k)%100000)/100000;
const dist=(a     ,b     )=>Math.hypot(a.x-b.x,a.y-b.y);
function able(u     ){return!!u&&u.alive&&!u.incapacitated&&!u.zombie&&!u.civilian&&!u.townPerson&&!u.mech&&!u.vehicle&&!u.mounted&&!u.editorRemoved&&!u.pw;}
const trainingOf=(u     )=>{const p=u&&u.person;return clamp(p&&p.training!=null?p.training:.5,0,1);};
const composureOf=(u     )=>{const p=u&&u.person;return clamp(p&&p.traits&&p.traits.composure!=null?p.traits.composure:.5,0,1);};
const meOf=(u     )=>u._chat||(u._chat={got:-1e9,close:-1,closeAt:-1e9,closeS:0,gripe:null,ammo:null,down:false});
/* What his mates call him: his callsign if he has one, else his surname (oaths.js heyFor's). */
const nameOf=(v     )=>{const p=v&&v.person;return p&&(p.alias||String(p.name||'').trim().split(/\s+/).pop())||null;};
const count=(k        )=>{CHAT.stats[k]=(CHAT.stats[k]||0)+1;};

/* ---- the register (read only: the page asks it for every line) ----------------------------------------------------- */
P.netRegister=function(u     ){
 const L=CHAT.levels;
 if(!u)return{x:0,level:'book',h:0,q:0};
 const H=CHAT.habit,Q=CHAT.press;
 let militia=false;try{militia=!!this.factionKey&&this.factionKey(u.team)==='militia';}catch(e){}
 const h=H.untrained*(1-trainingOf(u))+H.own*draw01(keyOf(u)+':talk')+(militia?H.militia:0);
 const m=u.mind;
 const q=m&&m.T>0&&this.time-(m.at??-1e9)<Q.fresh?clamp(Math.log(Q.calm/m.T)/Math.log(Q.calm/Q.frantic),0,1):clamp(u.suppression||0,0,1)*.8;
 const x=clamp(h+Q.k*q,0,1);
 return{x:+x.toFixed(3),level:x<L.book?'book':x<L.easy?'easy':x<L.pressed?'pressed':'frantic',h:+h.toFixed(3),q:+q.toFixed(3)};
};
P.chatterRung=function(u     ){return CHAT.rung.lo+CHAT.rung.span*trainingOf(u)*composureOf(u);};

/* Said: a call at its level, an English gloss for the log, and what the page needs to say it in his tongue. */
P.chatterSay=function(u     ,kind        ,gloss        ,o      ){
 if(typeof this.cqbCall!=='function'||!able(u))return null;
 o=o||{};
 const reg=this.netRegister(u);
 const chatter={kind,k:(this._chatN=(this._chatN||0)+1),level:reg.level,x:reg.x,what:o.what??null,to:o.to??null,name:o.name??null,
  region:o.region??null,ammo:o.ammo??null,n:o.n??null,belt:!!o.belt,
  /* a man of mild words (oaths.js: his reserve over .75) keeps them clean here too */
  mild:o.mild!=null?!!o.mild:(this.oathReserve?this.oathReserve(u)>.75:false)};
 const c=this.cqbCall(u,gloss,{effort:o.effort||'raised',chatter});
 if(c)count(kind);
 return c;
};

/* A mate of his to say it to; the nearest one within r m (null if none). */
function mateNear(sim     ,u     ,r        ){
 let best     =null,bd=r;
 for(const v of sim.units){
  if(v===u||v.team!==u.team||!able(v))continue;
  const dx=v.x-u.x,dy=v.y-u.y;if(Math.abs(dx)>bd||Math.abs(dy)>bd)continue;
  const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=v;}
 }
 return best;
}
const sectionOf=(sim     ,u     )=>sim.sectionAI&&u.squad!=null?sim.sectionAI[u.squad]:null;
/* On a task done unheard (a patrol, a sneak: ai-section.js t.quiet), what he says, he says quietly. */
const quietTask=(sim     ,u     )=>{const s=sectionOf(sim,u),t=s&&s.task;return!!(t&&t.quiet);};
/* Whether he believes the enemy within r m: a belief of his (expectation.ts) likely still there whose place, as wide as it
   has grown, comes within r; or an enemy he can see; without beliefs, his last sight or sound of one in the last 5 min. */
function enemyNear(sim     ,u     ,r        ){
 for(const id of u.seen||[]){const e=sim.entity?sim.entity(id):null;if(e&&e.team!==u.team&&dist(e,u)<r)return true;}
 if(u.expect&&sim.expectations){
  for(const b of sim.expectations(u))if((b.stay??1)>=.3&&Math.hypot(b.x-u.x,b.y-u.y)-(b.spread||0)<r)return true;
  return false;
 }
 const m=u.memory;return!!(m&&sim.time-(m.time??-1e9)<300&&Math.hypot(m.x-u.x,m.y-u.y)<r);
}
/* Mags with rounds in them, the one in his weapon too. */
function magsLeft(u     ){return(u.rounds>0?1:0)+(u.magazines||[]).filter((m     )=>m.rounds>0).length;}
/* What he would say of himself: hit (and where; a scratch is said so), and his ammunition. */
function himself(sim     ,u     ){
 let worst     =null;
 for(const w of u.wounds||[])if(!w.treated&&(!worst||w.severity>worst.severity))worst=w;
 const n=magsLeft(u),ammo=u.ammoState==='BLACK'||n<=0?'out':n===1?'last':u.ammoState==='RED'?'low':null;
 if(worst)return{what:worst.severity<.15?'scratch':'hit',region:worst.region==='arms'?'arm':worst.region==='legs'?'leg':'body',ammo,n};
 return{what:'good',region:null,ammo,n};
}
/* The least voice that reaches him (HOW LOUD), up to 'most'; null if even that would not. */
const VOICES=['quiet','normal','raised','loud','shouted'];
function effortFor(sim     ,u     ,v     ,most        ){
 const L=S.cqbCallLevels||{},d=Math.max(1,dist(u,v));
 let T=46;try{if(sim.cqbCallThreshold)T=sim.cqbCallThreshold(v,{drill:false,team:u.team});}catch(e){}
 const need=T+20*Math.log10(d)+CHAT.margin;
 for(const e of VOICES){if(L[e]!=null&&L[e]>=need)return e;if(e===most)break;}
 return null;
}
function queue(sim     ,q     ){(sim._chatQ||(sim._chatQ=[])).push(q);}
const byId=(sim     ,id     )=>id==null?null:sim.unitById?sim.unitById(id):sim.entity?sim.entity(id):null;

/* ---- each look ----------------------------------------------------------------------------------------------------- */
P.chatterLook=function(){
 const now=this.time;CHAT.stats.looks++;
 const Q=this._chatQ;
 if(Q&&Q.length)for(let i=0;i<Q.length;){const q=Q[i];if(q.at>now){i++;continue;}Q.splice(i,1);due(this,q);}
 gotLook(this,now);
 for(const u of this.units){
  if(!able(u))continue;
  closeLook(this,u,now);
  ammoLook(this,u,now);
  gripeLook(this,u,now);
 }
 checkLook(this,now);
};

/* GOT HIM: each man newly down, once. */
function gotLook(sim     ,now        ){
 const G=CHAT.got;
 for(const v of sim.units){
  if(v.alive&&!v.incapacitated||v.mech||v.vehicle||v.civilian||v.zombie)continue;
  const mv=meOf(v);if(mv.down)continue;mv.down=true;
  const w=v.wounds&&v.wounds[v.wounds.length-1];
  if(!w||w.by==null||now-w.time>G.within)continue;
  const u=sim.entity?sim.entity(w.by):null;
  if(!able(u)||u.team===v.team)continue;
  const me=meOf(u);if(now-me.got<G.again)continue;
  let light=1;try{light=sim.levelAtCached?clamp(sim.levelAtCached(v),0,1):1;}catch(e){light=1;}
  if(dist(u,v)>G.see*Math.sqrt(Math.max(.02,light))||!mateNear(sim,u,CHAT.mates))continue;
  me.got=now;
  const book=sim.netRegister(u).level==='book';
  const m=mateNear(sim,u,CHAT.mates),quiet=quietTask(sim,u);
  const e=quiet?effortFor(sim,u,m,'quiet'):(u.suppression||0)>.3?'shouted':effortFor(sim,u,m,'shouted')||'shouted';
  if(e)sim.chatterSay(u,'got',book?'TARGET DOWN':'GOT HIM',{effort:e,what:v.dead?'dead':'down',to:m.id});
 }
}
/* CLOSE: a startle he has had, once the fire eases. */
function closeLook(sim     ,u     ,now        ){
 const st=u.startle,C=CHAT.close;
 if(!st||!(st.s>=C.floor))return;
 const me=meOf(u);if(me.close===st.t0)return;
 const dt=now-st.t0;
 if(dt<C.from)return;
 if(dt>C.to){me.close=st.t0;return;}
 if((u.suppression||0)>=C.eased||u.pinned)return;
 me.close=st.t0;
 /* not every crack is worth a word: a minute after the last, and inside four minutes only one clearly closer; and not
    if a mate beside him has just said it (one burst cracks past a whole section) */
 if(now-me.closeAt<C.again||now-me.closeAt<C.recall&&st.s<me.closeS+C.closer)return;
 const R=sim._chatClose||(sim._chatClose=[]);
 while(R.length&&now-R[0].t>C.heardFor)R.shift();
 if(R.some((r     )=>r.team===u.team&&Math.hypot(r.x-u.x,r.y-u.y)<C.heard))return;
 const rung=sim.chatterRung(u);
 if(st.s<rung||!mateNear(sim,u,CHAT.mates))return;
 me.closeAt=now;me.closeS=st.s;R.push({t:now,x:u.x,y:u.y,team:u.team});
 const m=mateNear(sim,u,CHAT.mates),e=quietTask(sim,u)?effortFor(sim,u,m,'quiet'):effortFor(sim,u,m,'raised')||'raised';
 if(!e)return;
 const c=sim.chatterSay(u,'close','THAT WAS CLOSE',{effort:e,what:st.kind||null,to:m.id});
 if(!c)return;
 const v=mateNear(sim,u,C.answer);
 if(v&&draw01(keyOf(v)+':answer:'+c.id)<.5+.5*(1-trainingOf(v)))queue(sim,{at:c.t1+.3,kind:'closeAnswer',by:v.id,to:u.id});
}
/* AMMUNITION: worse than when he last said so. */
function ammoLook(sim     ,u     ,now        ){
 const st=u.ammoState;if(!st)return;
 const me=meOf(u);
 if(me.ammo==null){me.ammo=st;return;}
 if(st===me.ammo)return;
 const was=me.ammo;me.ammo=st;
 if(!(st==='BLACK'||st==='RED'&&was!=='BLACK')||!mateNear(sim,u,CHAT.mates))return;
 const belt=sim.magazineSize?sim.magazineSize(u)>=100:false,n=magsLeft(u),what=st==='BLACK'||n<=0?'out':n===1?'last':'low';
 sim.chatterSay(u,'ammo',what==='out'?'I AM OUT':what==='last'?(belt?'LAST BELT':'LAST MAGAZINE'):'LOW ON AMMUNITION',
  {effort:(u.suppression||0)>.3?'shouted':effortFor(sim,u,mateNear(sim,u,CHAT.mates),'shouted')||'shouted',what,belt,n});
}
/* THE HEAD CHECK: once a contact has gone quiet. */
function checkLook(sim     ,now        ){
 const A=sim.sectionAI;if(!A)return;
 const C=CHAT.check,done=sim._chatCheck||(sim._chatCheck={});
 for(const key in A){
  const sec=A[key];if(!sec||sec.lastContactAt==null)continue;
  const quiet=now-sec.lastContactAt;
  const D=done[key]||(done[key]={contact:null,at:-1e9});
  if(quiet<C.quiet||quiet>C.within||D.contact===sec.lastContactAt)continue;
  const all=sim.sectionMembers?sim.sectionMembers(key):[];
  /* he waits for his own men's lull: a question shouted over their rifles is lost under them (cqb-calls.js masking),
     and no commander asks one while his section is still firing; if it fires on past the window, he does not ask */
  if(all.some((v     )=>v&&now-(v.shotAt??-1e9)<C.lull))continue;
  D.contact=sec.lastContactAt;
  /* a contact worth asking after: the section fired or was fired on in it (seeing the enemy go by is not one), and not
     inside three minutes of the last time he asked */
  const t0=sec.lastContactAt-C.fire;
  if(now-D.at<C.again||!all.some((v     )=>v&&((v.shotAt??-1e9)>=t0||(v.shotAtAt??-1e9)>=t0||v.wounds&&v.wounds.some((w     )=>w.time>=t0))))continue;
  const lead=sim.sectionLeader?sim.sectionLeader(key):null;
  if(!able(lead)||lead.pinned||(lead.suppression||0)>.35)continue;
  const men=all.filter((v     )=>v&&v!==lead&&!v.mech&&!v.vehicle&&dist(v,lead)<=C.reach);
  if(!men.length)continue;
  D.at=now;
  const far=men.reduce((a     ,v     )=>dist(v,lead)>dist(a,lead)?v:a,men[0]);
  const e=quietTask(sim,lead)?effortFor(sim,lead,far,'normal')||'normal':effortFor(sim,lead,far,'shouted')||'shouted';
  const c=sim.chatterSay(lead,'ask','EVERYONE ALL RIGHT?',{effort:e});
  if(!c)continue;
  men.sort((a     ,b     )=>dist(a,lead)-dist(b,lead));
  let i=0;const at=c.t1+C.first,K=lead.knowDown||{},round     ={n:0,end:0};
  for(const v of men)if(able(v))queue(sim,{at:at+C.gap*i++,kind:'answer',by:v.id,to:lead.id,ask:c,round});
  for(const v of men)if(!able(v)&&!v.mounted&&!K[v.id])queue(sim,{at:at+C.gap*i+++.4,kind:'missing',by:lead.id,about:v.id});
  /* after the round, the names of men he has not heard from, one at a time */
  round.end=at+C.gap*i+.4;
 }
}
/* GRIPES: when his turn comes round in a quiet spell. */
function gripeLook(sim     ,u     ,now        ){
 const G=CHAT.gripe,me=meOf(u),k=keyOf(u);
 if(me.gripe==null){me.gripe=now+G.lo+G.span*draw01(k+':gripe:0');return;}
 if(now<me.gripe)return;
 me.gripe=now+G.lo+G.span*draw01(k+':gripe:'+Math.floor(now));
 const sec=sectionOf(sim,u),quiet=now-(sec&&sec.lastContactAt!=null?sec.lastContactAt:-1e9);
 const hush=sim._chatHush&&u.squad!=null?sim._chatHush[u.squad]:null;
 count('gripeDue');
 if(quiet<G.quiet||now-(u.shotAt??-1e9)<G.quiet||now-(u.shotAtAt??-1e9)<G.quiet){count('gripeNotQuiet');return;}
 if(hush!=null&&now<hush){count('gripeHushed');return;}
 if((u.path&&u.path.length)||(u.suppression||0)>.05||u.pinned){count('gripeMoving');return;}
 let v     =null,bd=G.mate;
 for(const w of sim.units){if(w===u||w.team!==u.team||!able(w)||(w.path&&w.path.length))continue;const d=dist(w,u);if(d<bd){bd=d;v=w;}}
 if(!v){count('gripeAlone');return;}
 /* what he feels most */
 const F     ={tired:clamp(u.fatigue||0,0,1),wait:G.waitTop*clamp((Math.min(quiet,now)-G.quiet)/G.wait,0,1),
  plain:G.plain[0]+G.plain[1]*draw01(k+':plain')};
 try{const A=root.CinderAir;if(A&&A.airOf&&sim.heightAt){const T=A.airOf(sim,(sim.heightAt(u.x,u.y)||0)+1.5).T-273.15;
  F.cold=clamp((G.cold-T)/G.coldSpan,0,1);F.heat=clamp((T-G.hot)/G.hotSpan,0,1);}}catch(e){}
 if(u.cold&&u.cold.wet>0)F.wet=clamp(u.cold.wet,0,1);
 if(draw01(k+':smokes')<G.smokers)F.smoke=G.smokeTop*clamp(quiet/G.wait,0,1);
 /* each man has his own lean to each complaint (seeded by his name): one feels the cold, another the waiting */
 let topic='plain',top=0;
 for(const t in F){const f=F[t]*(G.lean[0]+G.lean[1]*draw01(k+':lean:'+t));if(f>top){top=f;topic=t;}}
 /* a mate beside him has just grumbled: he has heard it, and answers it or keeps quiet, rather than start his own */
 const R=sim._chatGripe||(sim._chatGripe=[]);
 while(R.length&&now-R[0].t>G.heardFor)R.shift();
 if(R.some((r     )=>r.team===u.team&&Math.hypot(r.x-u.x,r.y-u.y)<G.heard)){count('gripeHeard');return;}
 const near=enemyNear(sim,u,G.enemy),rung=sim.chatterRung(u)*(near?2:1),drive=.3+.7*top;
 if(drive<rung){count('gripeKept');return;}
 const e=effortFor(sim,u,v,near?'quiet':'normal');
 if(!e){count('gripeTooFar');return;}
 const c=sim.chatterSay(u,'gripe',topic==='cold'?'FREEZING':topic==='heat'?'TOO HOT':topic==='wet'?'SOAKED':topic==='tired'?'TIRED':
  topic==='wait'?'WHAT ARE WE WAITING FOR':topic==='smoke'?'ANYONE GOT A SMOKE':'THIS IS SHIT',
  {effort:e,what:topic,to:v.id});
 if(!c)return;
 R.push({t:now,x:u.x,y:u.y,team:u.team});
 /* the answer: his section commander's, to shut up, if he is near, trained and thinks the enemy may be about; else the mate's */
 const S2=CHAT.shush,lead=sim.sectionLeader&&u.squad!=null?sim.sectionLeader(u.squad):null;
 let dark=false;try{dark=sim.levelAtCached?sim.levelAtCached(u)<S2.dark:false;}catch(e){}
 if(lead&&lead!==u&&able(lead)&&dist(lead,u)<=S2.reach&&trainingOf(lead)>=S2.trained&&(dark||enemyNear(sim,lead,S2.enemy))){
  queue(sim,{at:c.t1+.4,kind:'shush',by:lead.id,to:u.id,squad:u.squad});
 }else if(draw01(keyOf(v)+':gripe-answer:'+c.id)<G.answer)queue(sim,{at:c.t1+.5,kind:'gripeAnswer',by:v.id,to:u.id,what:topic});
}

/* What was waiting is said now, if the man can still say it. */
function due(sim     ,q     ){
 const u=byId(sim,q.by);if(!able(u))return;
 if(q.kind==='answer'){
  /* he answers what reached him (cqb-calls.js heard): in the din a shout carries a dozen metres or so, and a man
     beyond it neither heard the question nor answers it; his commander, hearing nothing from him, calls his name */
  if(q.ask&&!(q.ask.heard||[]).includes(u.id)){
   count('answerUnheard');
   if(!q.named&&q.round)queue(sim,{at:Math.max(sim.time,q.round.end)+CHAT.check.gap*q.round.n++,kind:'name',by:q.to,about:u.id,round:q.round});
   return;
  }
  const h=himself(sim,u);
  const a=sim.chatterSay(u,'answer',h.what==='good'?(h.ammo?'OK, '+h.ammo.toUpperCase()+' ON AMMUNITION':'OK'):h.what==='scratch'?'JUST A SCRATCH':'I AM HIT',
   {effort:effortFor(sim,u,byId(sim,q.to)||u,'shouted')||'shouted',what:h.what,region:h.region,ammo:h.ammo,n:h.n,to:q.to});
  /* and whether his commander heard the answer: if not, he too is called by name */
  if(a&&!q.named&&q.round)queue(sim,{at:a.t1+.1,kind:'heardFrom',by:q.to,about:u.id,call:a,round:q.round});
 }else if(q.kind==='heardFrom'){
  if(!(q.call.heard||[]).includes(u.id)){
   count('answerLost');
   queue(sim,{at:Math.max(sim.time,q.round.end)+CHAT.check.gap*q.round.n++,kind:'name',by:u.id,about:q.about,round:q.round});
  }
 }else if(q.kind==='name'){
  /* once: if he hears his name he answers it; if not, the commander has no word from him */
  const v=byId(sim,q.about);if(!v)return;
  const name=nameOf(v);
  const c=sim.chatterSay(u,'missing',(name||'YOU')+'?',{effort:effortFor(sim,u,v,'shouted')||'shouted',name,to:v.id});
  count('named');
  if(c&&able(v))queue(sim,{at:c.t1+CHAT.check.first,kind:'answer',by:v.id,to:u.id,ask:c,named:true});
 }else if(q.kind==='missing'){
  const v=byId(sim,q.about);if(!v||able(v))return;
  const name=nameOf(v);
  const c=sim.chatterSay(u,'missing',(name||'YOU')+'?',{effort:effortFor(sim,u,v,'shouted')||'shouted',name,to:v.id});
  /* now he knows: a man who does not answer is down (cry.js keeps what each man knows of the fallen) */
  if(c){const K=u.knowDown||(u.knowDown={});if(!K[v.id])K[v.id]={x:v.x,y:v.y,t:sim.time,how:'missing'};}
 }else if(q.kind==='closeAnswer'){
  const t=byId(sim,q.to),e=t?effortFor(sim,u,t,'raised'):null;
  if(e)sim.chatterSay(u,'closeAnswer','LUCKY',{effort:e,to:q.to});
 }else if(q.kind==='gripeAnswer'){
  const t=byId(sim,q.to),e=t?effortFor(sim,u,t,'normal'):null;
  if(e)sim.chatterSay(u,'gripeAnswer','TELL ME ABOUT IT',{effort:e,to:q.to,what:q.what});
 }else if(q.kind==='shush'){
  const t=byId(sim,q.to),c=t?sim.chatterSay(u,'shush','QUIET',{effort:effortFor(sim,u,t,'raised')||'raised',to:q.to}):null;
  if(c&&q.squad!=null)(sim._chatHush||(sim._chatHush={}))[q.squad]=sim.time+CHAT.shush.hold;
 }
}

if(root.CinderEngine&&root.CinderEngine.system)root.CinderEngine.system({
 name:'voice.chatter',
 reads:['units.wounds','units.startle','units.suppression','units.pinned','units.ammoState','units.magazines','units.person',
  'units.mind','units.expect','units.memory','units.seen','units.fatigue','units.path','units.cold','sections.lastContactAt','units.knowDown','calls.heard'],
 writes:['units._chat','units.knowDown','calls.queue'],
 every:CHAT.every,
 when:(sim     )=>CHAT.on===true&&typeof sim.cqbCall==='function',
 run(sim     ){sim.chatterLook();}
});
})(typeof globalThis!=='undefined'?globalThis:this);
