/* GENERATED from src/town-log.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — the town's story log (LIVING-PLAN §2.1 town.log, §2.10; living-population.md §9.5). Owner: D.

   Everything that happens to anybody in the town, and why: an append-only list of events, each with its time (town
   seconds), the person, its kind, the other party, the place, an item and the event that caused it. Nothing is ever
   taken out, so any outcome can be walked back to its root ("why did the Okafors' house fall?" -> the breach at the back
   door -> the door nobody barred -> the leader who forgot it with the infected at the front). The person card and the
   cause chain read it; nothing in the simulation reads it to decide anything.

   Pure data, as the town is: parallel typed arrays grown by doubling (t Float64, pid/other/place/item/cause Int32, kind
   Uint8), so a structured clone carries it and a worker could keep it. A place is a place key (town-register.js:
   S.townPlace), an item is what the kind says (an option's code, an opening, a channel), a cause is the index of the
   log entry that led to this one, or -1.

   The switch is the register's (S.townRegister): the log is written whenever the town lives. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

/* The kinds, in the order their codes are given. Adding one at the end keeps old logs readable. */
const KINDS=['none','arrival','exposed','turned','died','rose','putDown','learned','told','decided','moved','arrived','called',
 'callBlocked','callAnswered','callAbandoned','barred','breach','fell','joined','led','left','promoted','demoted','shot','woke',
 'concealed','disclosed','helped','fled','noticed','sound','gone','doubled','forgot','order','vacant','struggle','calm','spot',
 'gave','tier',
 /* O1's groups (O's request k-3): a band formed, a refusal at the door, a member who went his own way, one lost to a
    decision, a keynote (O2's card), a group that could not agree, and one gone home to his own. */
 'merged','refused','split','lost','keynote','milled','rejoined',
 /* K3's town word (town-word.js): the newsroom broke in, the manager was told, his alert, a text, a post, one read. */
 'brokeIn','notified','alert','texted','posted','read'];
const CODE     ={};KINDS.forEach((k,i)=>CODE[k]=i);
S.townLogKinds=KINDS;S.townLogCode=CODE;

function newLog(cap      ){
 cap=cap||4096;
 return{n:0,cap,t:new Float64Array(cap),pid:new Int32Array(cap),kind:new Uint8Array(cap),other:new Int32Array(cap),
  place:new Int32Array(cap),item:new Int32Array(cap),cause:new Int32Array(cap),text:{}};
}
S.townNewLog=newLog;
function grow(L     ){
 const cap=L.cap*2;
 for(const k of ['t','pid','kind','other','place','item','cause']){const a=new L[k].constructor(cap);a.set(L[k]);L[k]=a;}
 L.cap=cap;
}
/* Append one event; returns its index (to be a later event's cause). `text`, rarely given, is kept beside the arrays
   for the few events whose words matter (a call's words). */
S.townLog=function(town     ,t     ,pid     ,kind     ,other     ,place     ,item     ,cause     ,text     ){
 let L=town.log;
 if(!L||Array.isArray(L))L=town.log=newLog();
 if(L.n>=L.cap)grow(L);
 const i=L.n++,c=typeof kind==='number'?kind:CODE[kind];
 if(c==null)throw new Error('town log: no kind '+kind);
 L.t[i]=t;L.pid[i]=pid??-1;L.kind[i]=c;L.other[i]=other??-1;L.place[i]=place??-1;L.item[i]=item??-1;L.cause[i]=cause??-1;
 if(text)L.text[i]=text;
 return i;
};
/* One entry as a plain record. */
S.townLogEntry=function(town     ,i     ){
 const L=town.log;if(!L||i<0||i>=L.n)return null;
 return{i,t:L.t[i],pid:L.pid[i],kind:KINDS[L.kind[i]],other:L.other[i],place:L.place[i],item:L.item[i],cause:L.cause[i],text:L.text[i]||null};
};
/* Every entry of a person (his, or where he is the other party), in time order. */
S.townLogOf=function(town     ,pid     ,opts     ){
 const L=town.log,out       =[];if(!L)return out;
 const both=!(opts&&opts.ownOnly);
 for(let i=0;i<L.n;i++)if(L.pid[i]===pid||both&&L.other[i]===pid)out.push(S.townLogEntry(town,i));
 return out;
};
/* Entries of some kinds, as records (tests, the after-action). */
S.townLogFind=function(town     ,kinds     ,fn     ){
 const L=town.log,out       =[];if(!L)return out;
 const want=new Set((Array.isArray(kinds)?kinds:[kinds]).map(k=>CODE[k]));
 for(let i=0;i<L.n;i++)if(want.has(L.kind[i])){const e=S.townLogEntry(town,i);if(!fn||fn(e))out.push(e);}
 return out;
};
/* The chain of causes behind one entry, root first. */
S.townCauseChain=function(town     ,i     ){
 const out=[],seen=new Set();
 while(i>=0&&!seen.has(i)){seen.add(i);const e=S.townLogEntry(town,i);if(!e)break;out.unshift(e);i=e.cause;}
 return out;
};
/* A digest of the log up to a time (determinism tests): every field of every entry before tMax. */
S.townLogDigest=function(town     ,tMax     ){
 const L=town.log;if(!L)return'0';
 let h=0x811c9dc5;const f=new Float64Array(1),u=new Uint32Array(f.buffer);
 const mix=(v     )=>{h^=v;h=Math.imul(h,16777619)>>>0;};
 for(let i=0;i<L.n;i++){if(tMax!=null&&L.t[i]>=tMax)continue;f[0]=L.t[i];mix(u[0]);mix(u[1]);mix(L.pid[i]);mix(L.kind[i]);mix(L.other[i]);mix(L.place[i]);mix(L.item[i]);}
 return h.toString(16);
};

/* ---- the story, in words (the person card; living-population.md §9.5) ---------------------------------------- */
const hhmm=(t     )=>{const s=((t%86400)+86400)%86400;const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');};
S.townClockText=hhmm;
S.townStory=function(town     ,pid     ){
 const name=(p     )=>p>=0&&S.townName?S.townName(town,p):'somebody';
 const where=(k     )=>k>=0&&S.townPlaceText?S.townPlaceText(town,k):'';
 const opt=(c     )=>S.townOptionName?S.townOptionName(c):String(c);
 const lines=[];
 for(const e of S.townLogOf(town,pid)){
  const me=e.pid===pid,o=me?e.other:e.pid,at=hhmm(e.t)+' ',w=where(e.place);
  let s=null;
  switch(e.kind){
   case'arrival':s=e.item===5?'came to visit at the care home, bitten':e.item===6?'came in on a later bus, bitten':e.item===2?'drove in off the highway, bitten':e.item===3?'was brought into the hospital, bitten':e.item===4?'was brought back to the care home, bitten':'came in on the bus, bitten';break;
   case'exposed':s=me?'was bitten'+(o>=0?' by '+name(o):'')+(w?' at '+w:''):'bit '+name(e.pid);break;
   case'turned':s=me?'turned'+(w?' at '+w:''):null;break;
   case'died':s=me?'was killed'+(w?' at '+w:''):null;break;
   case'rose':s=me?'got up again':null;break;
   case'putDown':s=me?'was put down'+(o>=0?' by '+name(o):''):'put down '+name(e.pid);break;
   case'learned':s=me?'heard something was wrong'+(o>=0?' from '+name(o):'')+(e.text?' ('+e.text+')':''):null;break;
   case'told':s=me?'told '+name(e.other)+(e.text?': "'+e.text+'"':''):null;break;
   case'decided':s=me?'decided: '+opt(e.item).toLowerCase().replace(/_/g,' ')+(e.text?' ('+e.text+')':''):null;break;
   case'moved':s=me?'set out'+(w?' for '+w:''):null;break;
   case'arrived':s=me?'reached '+(w||'where he was going'):null;break;
   case'called':s=me?'phoned '+(e.item===911?'911':name(e.other)):null;break;
   case'callBlocked':s=me?'could not get through':null;break;
   case'callAnswered':s=me?'got through to 911'+(e.text?': "'+e.text+'"':''):null;break;
   case'callAbandoned':s=me?'gave up waiting for 911':null;break;
   case'barred':s=me?'barred the '+(['front door','back door','side door','window'][e.item]||'door'):null;break;
   case'breach':s='they broke in by the '+(['front door','back door','side door','window'][e.item]||'door');break;
   case'fell':s=me?'the house fell':null;break;
   case'joined':s=me?'joined '+name(e.other)+"'s household":null;break;
   case'led':s=me?'took charge':null;break;
   case'left':s=me?'drove out of town':null;break;
   case'shot':s=me?'fired':null;break;
   case'concealed':s=me?'kept the bite to himself':null;break;
   case'disclosed':s=me?'showed them the bite':null;break;
   case'helped':s=me?'pulled one off '+name(e.other):null;break;
   case'fled':s=me?'ran':null;break;
   case'promoted':s=null;break;
   case'merged':s=me?'banded together with '+(e.item>2?e.item-1+' others':name(e.other))+(w?' at '+w:''):null;break;
   case'refused':s=me?'would not take '+name(e.other)+' in':'was turned away by '+name(e.pid);break;
   case'split':s=me?'went his own way':null;break;
   case'lost':s=me?name(e.other)+' was lost to what he decided':'was lost to what '+name(e.pid)+' decided';break;
   case'milled':s=me?'nobody could agree what to do':null;break;
   case'rejoined':s=me?'was home with his own again':null;break;
   case'notified':s=me?"was called out as the county's emergency manager"+(e.text?' ('+e.text+')':''):null;break;
   case'alert':s=me?(e.item===2?'had the sirens sounded':'sent the emergency alert'+(e.item===1?' and had the sirens sounded':'')):null;break;
   case'texted':s=me?'texted '+name(e.other):null;break;
   case'posted':s=me?'posted what he knew':null;break;
   case'read':s=me?(e.item===1?'read a post by ':'read a text from ')+name(e.other):null;break;
   default:s=null;
  }
  if(s)lines.push(at+name(pid)+' '+s+'.');
 }
 return lines;
};
})();
