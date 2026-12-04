/* GENERATED from src/captives.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the cage: the men taken alive, kept.

   A man the hunters bring off the field is not a number in a report. He has a name, a face, the skills he
   fought with, his temperament and his service, and he goes into the cage with all of it — in a campaign or
   not, from a skirmish, a fight in The War, a night on the beach. What happens to him then is partly ours
   and mostly his.

     HELD           He is a prisoner of war, and is treated as one: fed, his wounds seen to, nobody laying a
                    hand on him. Each week held his hostility eases a little; his wounds mend.
     INTERVIEWED    Once a week somebody sits down with him. What he says is what he knows — his unit, what
                    it was told, where it was — and how much of it is true depends on him; and every
                    conversation is rapport, which is the only lever there is. Nothing here coerces anybody
                    (the conduct the prisoners model keeps, prisoners.js).
     WILLING        Whether he will serve is his decision. Some men turn: conscripts more than regulars, men
                    of little discipline and a lot of doubt, men who have been treated well and talked to.
                    Some never do, and say so. History has both — the Hiwis, the Kit Carson Scouts, the double
                    agents — and the ones who never would. A man who has said he will serve can be:
     THE DEPOT      put in for the next course, where the staff measure him and train him like anybody — with
                    his own skills under it, which nobody there knows yet, and the course entitled to tell him
                    he will not make it;
     THE COMPANY    posted straight to the company as a scout — a man who knows how the other side works;
     THE FIELD      put into a fight or into the siege, with his name and everything he can do, and whatever
                    happens to him there is his (fielded.js).
     EXCHANGED      or traded, man for man, for one of ours they hold;
     RELEASED       or let go.

   Pure state and pure functions over it, saved in this browser under its own key — the cage outlives any
   one campaign, and men taken in a skirmish are kept as faithfully as men taken in a war. Figures are
   plausible values, not measurements of anybody's interrogation. */
(function(root){
'use strict';
const KEY='cinderline.captives.v1';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n      )=>Math.round(v*Math.pow(10,n||3))/Math.pow(10,n||3);
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const SKILLS=['marksmanship','handling','acquisition','observation','discipline','fieldcraft','composure'];

const CAGE={
 /* Each week held: how far hostility eases, how fast wounds mend (weeks per point of severity). */
 easePerWeek:.035,mendWeeks:6,
 /* An interview: rapport, by his own openness (empathy) and how hostile he still is. */
 rapport:[.08,.2],
 /* Turning: the weekly chance he says he will serve, from who he is and how long and how well he has been
    held. A die-hard never does. */
 turn:{base:.02,conscript:.08,doubt:.16,rapport:.3,hostility:.22,max:.45,dieHardDiscipline:.78,dieHardComposure:.62},
 /* What he gives up when he talks: how much of it is true. */
 truth:{base:.55,rapport:.35}
};

function empty(){return{v:1,serial:0,week:0,captives:[],log:[]};}
/* The browser's storage, or what a host off the page lends as root.cinderStorage (campaign.js says why). With neither —
   a worker, node — a save used to report success having kept nothing; it says it was not kept (Engine 6.0). */
function storage(){try{return root.localStorage||root.cinderStorage||null;}catch(e){return root.cinderStorage||null;}}
function load(){
 try{const st=storage(),t=st&&st.getItem(KEY);if(t){const s=JSON.parse(t);if(s&&Array.isArray(s.captives))return s;}}catch(e){}
 return empty();
}
function save(store     ){const st=storage();if(!st)return false;try{st.setItem(KEY,JSON.stringify(store));return true;}catch(e){return false;}}
function note(store     ,text     ){store.log.unshift({week:store.week,text});if(store.log.length>60)store.log.length=60;}

/* Into the cage, from a battle's capture record (hunters.js huntTaken). The same man twice is one man. */
function add(store     ,rec     ){
 if(!rec||store.captives.some((c     )=>c.source===rec.id))return null;
 const r=rng(hash(rec.id));
 const tr=rec.traits||{caution:.5,composure:.5,discipline:.5,empathy:.5};
 const conscript=(rec.serviceMonths||0)<14;
 const c     ={
  id:'pw'+(++store.serial),source:rec.id,name:rec.name,portraitKey:rec.portraitKey,
  role:rec.role||'RIFLE',weaponId:rec.weaponId||null,serviceMonths:rec.serviceMonths||0,experience:rec.experience||null,
  skills:rec.skills||null,traits:{...tr},quirks:rec.quirks||null,talentKey:rec.talentKey||null,
  taken:{how:rec.how,by:rec.by,battle:rec.battle||null,week:store.week,kills:rec.kills||0},
  wounds:(rec.wounds||[]).map((w     )=>({...w})),
  state:'HELD',weeks:0,rapport:0,
  /* How hostile he is to us to begin with: his discipline and his nerve, and whether he is a conscript. */
  hostility:round(clamp(.45+tr.discipline*.35+tr.composure*.15-(conscript?.12:0)+(r()-.5)*.15,.15,.95)),
  dieHard:tr.discipline>CAGE.turn.dieHardDiscipline&&tr.composure>CAGE.turn.dieHardComposure,
  conscript,told:[],interviewedWeek:null,record:[],fielded:[],battles:0,kills:0
 };
 c.record.push({week:store.week,text:'Taken '+(rec.how||'')+(rec.by?' by '+rec.by:'')+(rec.battle&&rec.battle.place?', '+String(rec.battle.place).toLowerCase():'')+'.'});
 store.captives.unshift(c);
 note(store,c.name+' is in the cage: taken '+(rec.how||'alive')+'.');
 return c;
}

/* What a man of theirs knows: his unit, its orders, where it was, how it was supplied, who commanded it.
   General to this program's armies, never the player's own map; true or not as he chooses. */
const TELLS=[
 (h     )=>'His section was '+(h.true?'six':'nine')+' men, short of '+(h.true?'two':'none')+'.',
 (h     )=>'They were told to '+(h.true?'hold until relieved':'attack at first light')+'.',
 (h     )=>'Their ammunition came up '+(h.true?'every second night, by lorry, short':'whenever they asked for it')+'.',
 (h     )=>'His officer is '+(h.true?'new, and not trusted':'experienced and well thought of')+'.',
 (h     )=>'The men in his company are '+(h.true?'tired, and some are sick':'fresh and keen')+'.',
 (h     )=>'They have '+(h.true?'no':'plenty of')+' mortar rounds forward.',
 (h     )=>'Their sentries are posted '+(h.true?'in pairs by night, alone by day':'in fours, all night')+'.'
];
function interview(store     ,id     ){
 const c=store.captives.find((x     )=>x.id===id);
 if(!c||c.state==='RELEASED'||c.state==='EXCHANGED'||c.state==='DIED')return{error:'He is not in the cage.'};
 if(c.interviewedWeek===store.week)return{error:'He has been talked to this week.'};
 const r=rng(hash(c.id+':iv:'+store.week));
 c.interviewedWeek=store.week;
 const gain=round((CAGE.rapport[0]+r()*(CAGE.rapport[1]-CAGE.rapport[0]))*(.6+c.traits.empathy*.8)*(1-c.hostility*.5));
 c.rapport=round(clamp(c.rapport+gain,0,1));
 c.hostility=round(clamp(c.hostility-gain*.35,0,1));
 /* What he says, and whether it is true. The interface says what he said; it does not know which half is a
    lie, and nor does anybody else. */
 const truthful=r()<clamp(CAGE.truth.base+c.rapport*CAGE.truth.rapport-c.hostility*.3,.1,.95);
 const tell=TELLS[Math.floor(r()*TELLS.length)]({true:truthful});
 c.told.unshift({week:store.week,text:tell,truth:truthful});if(c.told.length>12)c.told.length=12;
 c.record.push({week:store.week,text:'Interviewed. '+(gain>.12?'He talked.':'He said little.')});
 note(store,c.name+' interviewed: '+tell);
 return{captive:c,said:tell,rapport:c.rapport};
}

/* A week in the cage, for everybody in it. */
function week(store     ){
 store.week++;
 const out=[];
 for(const c of store.captives){
  if(c.state!=='HELD'&&c.state!=='WILLING')continue;
  c.weeks++;
  c.hostility=round(clamp(c.hostility-CAGE.easePerWeek,0,1));
  for(const w of c.wounds)w.severity=round(clamp((w.severity||0)-1/CAGE.mendWeeks,0,1));
  c.wounds=c.wounds.filter((w     )=>w.severity>.02);
  if(c.state==='HELD'&&!c.dieHard){
   const T=CAGE.turn,r=rng(hash(c.id+':wk:'+store.week));
   const p=clamp(T.base+(c.conscript?T.conscript:0)+(1-c.traits.discipline)*T.doubt+c.rapport*T.rapport-c.hostility*T.hostility,0,T.max);
   c.lastChance=round(p);
   if(r()<p){c.state='WILLING';c.record.push({week:store.week,text:'He has said he will serve.'});out.push(c.name+' has said he will serve.');note(store,c.name+' has said he will serve.');}
  }
  if(c.dieHard&&c.weeks===3&&!c.saidNever){c.saidNever=true;c.record.push({week:store.week,text:'He has said he will never serve.'});note(store,c.name+' has said he will never serve.');}
 }
 return out;
}

/* A man as a battle needs him: his name, his skills, his temperament, his face. */
function soldierOf(c     ){
 const skills     ={};for(const k of SKILLS)skills[k]=round(c.skills&&c.skills[k]!=null?c.skills[k]:.45);
 return{id:'cage:'+c.id,name:c.name,skills,traits:{...c.traits},serviceMonths:c.serviceMonths,portraitKey:c.portraitKey,
  role:c.role,quirks:c.quirks,experience:c.serviceMonths<9?'Recruit':c.serviceMonths<30?'Regular':c.serviceMonths<60?'Experienced':'Veteran'};
}

/* ---- what can be done with a man who will serve, or with any man ------------------------------------------ */

function mustBeWilling(c     ){return c&&c.state==='WILLING';}
/* Into the depot's next course, waiting with the backsquadded men: he is measured like anybody, with his own
   skills under it that nobody there knows yet. */
function enrol(store     ,campaign     ,id     ){
 const c=store.captives.find((x     )=>x.id===id),C=root.CinderCampaign;
 if(!mustBeWilling(c))return{error:'Only a man who has said he will serve can be put through the depot.'};
 if(!campaign||!C||!C.academyEnsure)return{error:'There is no campaign with a depot to send him to.'};
 const a=C.academyEnsure(campaign);
 a.serial=(a.serial||0)+1;
 const aptitude     ={},measured     ={},confidence     ={};
 for(const k of SKILLS){aptitude[k]=round(clamp(c.skills&&c.skills[k]!=null?c.skills[k]:.4,.06,.95));measured[k]=.3;confidence[k]=0;}
 for(const k of ['physical','written','leadership','engineering']){const r=rng(hash(c.id+':'+k));aptitude[k]=round(clamp(.3+r()*.5,.05,.95));measured[k]=.3;confidence[k]=0;}
 const cand={id:'a'+a.serial,name:c.name,age:19+Math.floor(c.serviceMonths/12),serviceMonths:c.serviceMonths,traits:{...c.traits},
  aptitude,measured,confidence,attempt:0,state:'BACKSQUAD',stream:null,syndicate:null,points:0,record:[{week:a.week||0,event:'A prisoner of war who volunteered to serve',score:null}],
  reaction:null,note:'Was a prisoner of ours. Taken '+(c.taken.how||'')+'.',course:'the cage',portraitKey:c.portraitKey,fromCage:c.id};
 (a.backsquad??=[]).push(cand);
 c.state='ENROLLED';c.enrolled={campaign:campaign.seed||null,candidate:cand.id,week:store.week};
 c.record.push({week:store.week,text:'Sent to the depot for the next course.'});
 note(store,c.name+' goes to the depot for the next course.');
 return{captive:c,candidate:cand};
}
/* Straight to the company, as a scout: a man who knows how the other side does things. */
function post(store     ,campaign     ,id     ){
 const c=store.captives.find((x     )=>x.id===id),C=root.CinderCampaign;
 if(!mustBeWilling(c))return{error:'Only a man who has said he will serve can be posted.'};
 if(!campaign||!campaign.roster)return{error:'There is no campaign company to post him to.'};
 const holding=campaign.roster.filter((m     )=>m.state!=='DEAD').length,cap=(C&&C.RULES&&C.RULES.manpowerCap)||96;
 if(holding>=cap)return{error:'The company is at its establishment: there is no place for him.'};
 const skills     ={};for(const k of SKILLS)skills[k]=round(c.skills&&c.skills[k]!=null?c.skills[k]:.45);
 const man={id:'pw-'+c.id,name:c.name,role:'SCOUT',serviceMonths:c.serviceMonths,training:round(clamp(SKILLS.reduce((s,k)=>s+skills[k],0)/SKILLS.length,.3,.9)),
  skills,quirks:c.quirks||null,operations:0,kills:0,wounds:[],state:'FIT',outFor:0,decorations:[],portraitKey:c.portraitKey,fromCage:c.id,
  note:'Was a prisoner of ours; volunteered to serve.'};
 campaign.roster.push(man);
 c.state='POSTED';c.posted={campaign:campaign.seed||null,id:man.id,week:store.week};
 c.record.push({week:store.week,text:'Posted to the company as a scout.'});
 note(store,c.name+' is posted to the company as a scout.');
 return{captive:c,soldier:man};
}
/* Man for man, for one of ours they hold. */
function exchange(store     ,campaign     ,id     ,ourId     ){
 const c=store.captives.find((x     )=>x.id===id);
 if(!c||!['HELD','WILLING'].includes(c.state))return{error:'He is not in the cage to be exchanged.'};
 if(!campaign||!campaign.roster)return{error:'There is no campaign with anybody of ours in their hands.'};
 const ours=campaign.roster.find((m     )=>m.id===ourId&&m.state==='CAPTURED')||campaign.roster.find((m     )=>m.state==='CAPTURED');
 if(!ours)return{error:'They hold nobody of ours to exchange him for.'};
 /* Ours comes back thin and ill, and needs a while before he is fit. */
 ours.state='WOUNDED';ours.outFor=Math.max(ours.outFor||0,2);ours.exchanged=true;
 c.state='EXCHANGED';c.exchangedFor=ours.name;
 c.record.push({week:store.week,text:'Exchanged for '+ours.name+'.'});
 note(store,c.name+' exchanged for '+ours.name+', who is home.');
 return{captive:c,ours};
}
function release(store     ,id     ){
 const c=store.captives.find((x     )=>x.id===id);
 if(!c||!['HELD','WILLING'].includes(c.state))return{error:'He is not in the cage.'};
 c.state='RELEASED';c.record.push({week:store.week,text:'Released.'});
 note(store,c.name+' has been released.');
 return{captive:c};
}
/* What a fight did to a man of the cage who was fielded (fielded.js). */
function applyFielded(store     ,id     ,result     ){
 const c=store.captives.find((x     )=>x.id===id);
 if(!c||!result)return null;
 c.battles=(c.battles||0)+1;c.kills=(c.kills||0)+(result.kills||0);
 if(result.skills)c.skills={...result.skills};
 if(result.wounds&&result.wounds.length)c.wounds.push(...result.wounds.map((w     )=>({...w})));
 (c.fielded??=[]).unshift({week:store.week,label:result.label,state:result.state,kills:result.kills||0,line:result.line||null});
 if(c.fielded.length>20)c.fielded.length=20;
 c.record.push({week:store.week,text:(result.label||'A fight')+': '+(result.state==='DEAD'?'killed':result.state==='WOUNDED'?'wounded':'came through')+(result.kills?', '+result.kills+' down by him':'')+'.'});
 if(result.state==='DEAD'){c.state='DIED';note(store,c.name+' was killed: '+(result.label||'in a fight')+'.');}
 return c;
}

/* What a fight did to men of the company who were put into it by name (fielded.js): their record, their
   skills, and — killed or wounded — the roll, by the campaign's own recovery rules. */
function applyToCampaign(campaign     ,results     ){
 const C=root.CinderCampaign;
 if(!campaign||!C||!C.personnelFind)return[];
 const R=(C.RULES&&C.RULES.recovery)||{light:2,serious:5,critical:10};
 const out=[];
 for(const r of results||[]){
  if(!String(r.key).startsWith('r:'))continue;
  const f=C.personnelFind(campaign,r.key);if(!f||!f.obj)continue;
  const m=f.obj;
  m.kills=(m.kills||0)+(r.kills||0);
  if(r.skills)m.skills={...r.skills};
  if(r.wounds&&r.wounds.length)(m.wounds??=[]).push(...r.wounds.map((w     )=>({...w,how:r.label})));
  (m.drills??=[]).unshift({id:'F'+((campaign.drillSerial=(campaign.drillSerial||0)+1)),label:r.label,line:r.line,score:null,operation:campaign.operation||0});
  if(m.drills.length>12)m.drills.length=12;
  if(r.state==='DEAD'){m.state='DEAD';m.cause=r.label;}
  else if(r.state==='WOUNDED'){m.state='WOUNDED';m.outFor=Math.max(m.outFor||0,R[r.severity]||R.light);}
  out.push(m);
 }
 return out;
}
const API={model:CAGE,KEY,empty,load,save,add,interview,week,soldierOf,enrol,post,exchange,release,applyFielded,applyToCampaign,
 /* The live store, for the interface. */
 store(){return root.__cinderCage||(root.__cinderCage=load());},
 commit(){return save(API.store());},
 /* Sweep a battle's captures into the cage (once each). */
 takeFrom(sim     ){
  const s=API.store(),added=[];
  for(const rec of (sim&&sim.hunt&&sim.hunt.captured)||[]){const c=add(s,rec);if(c)added.push(c);}
  if(added.length)save(s);
  return added;
 }
};
root.CinderCaptives=API;
/* A campaign week is a week in the cage too. */
if(root.CinderCampaign&&root.CinderCampaign.extend)root.CinderCampaign.extend({
 onOutcome(c     ,outcome     ,report     ){
  const s=API.store();
  if(!s.captives.some((x     )=>x.state==='HELD'||x.state==='WILLING'))return;
  const lines=week(s);save(s);
  if(lines.length&&report)report.note=(report.note?report.note+' ':'')+'The cage: '+lines.join(' ');
 }
});
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
