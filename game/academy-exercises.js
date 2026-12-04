/* GENERATED from src/academy-exercises.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Depth 2.6 — the depot fights, and the staff are watching.

   FORCE ON FORCE. Four times on the course the candidates fight each other, with marking rounds, on
   the depot's own ground (mode-exercise.js): in pairs through the shoot house in week five, in fire
   teams through the village in week eight, section against section across the training area in week
   ten, and half the course against the other half in week twelve. Every bout is an ordinary battle
   of the simulation with the candidates in it as themselves, fought out in full, and every one is
   kept — seed, ground and the men as they were that day — so that any of them can be watched
   afterwards exactly as it happened.

   What a bout shows the staff is what a man does: whether his side won, how many he put out and how
   often he was put out, how many rounds it took him, whether he led and whether it went well when he
   did. The skills an exercise tests are observed through it — the fight is the day's conditions, so
   a man who shone in it is seen at his best and a man who froze at his worst — and his place in the
   course table comes out of the same figures as everybody's.

   STANDOUTS are the things the course talks about afterwards, read off the bout rather than awarded:
   three men put out in one bout, the last man standing on the winning side, never touched and deadly,
   the man who took over when his leader went down and won it anyway — and the one nobody forgets,
   the man who put out one of his own.

   ACCIDENTS. Training kills people. A marking round in the eye from a metre and a half; a live round
   in a magazine of marking rounds (mode-exercise.js fights those out: the round is a round); and the
   ordinary damage of men running about in the dark with weight on — a knee, an ankle, a fall down a
   stair. A man hurt goes off the course and comes back to a later one; a man killed is killed, the
   course says so, and there is an inquiry. It is rare. It is not never.

   THE STAFF'S NOTEBOOK. From the first exercise the chief instructor keeps a short list: the few
   men he thinks might be something. It is not shared with them. The men on it are put against each
   other on purpose — leaders of opposite sides, the watched man in the pair that has to hold the far
   room against the other watched man — and set tests nobody announces: woken at three in the
   morning and handed a casualty evacuation in the rain; given a section they have never met for the
   dawn attack. What the staff see goes in the notebook, and at the board it weighs on where the man
   is sent — above all on whether he is invited to attempt selection. */
(function(root){
'use strict';
const C=root.CinderCampaign,A=root.CinderAcademy,Sim=root.CinderSim;
if(!C||!A)return;
const {ACADEMY,EVENTS,SKILL_KEYS,observe,ordinal,mmss,log,round}=A;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
function hash(s     ){let n=2166136261;for(const ch of String(s)){n^=ch.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}

const XS={
 /* Fight the bouts in the simulation. Off, each bout is decided from the men's aptitudes instead —
    faster, and blind: nobody can watch a bout that was never fought. */
 simulate:true,
 exercises:[
  /* `defend` is the share of the defending team that plays the enemy in a bout (Honours 2.8). A depot
     does not set its drills as even fights against a prepared position — at even numbers the defence
     held nine bouts in ten and the drill being taught never got as far as being tried. The rest of the
     defending team are the umpire's party for that bout, in turn. Measured over many bouts once the
     attack's bounds were made to go forward and its base of fire to lie where it could see: pairs
     against one in the shoot house, the attack wins about seven in ten; four against three in the
     village, about four in nine; a section against half a section, and the all-class exercise at two
     to one across the open training area, a quarter to a third. Open ground in daylight against men
     dug in is hard, and it is meant to be. */
  {key:'ex-pairs',phase:'basic',week:5,label:'Pairs in the shoot house',size:2,ground:'shoothouse',weight:1,defend:.5,
   tests:['acquisition','handling','composure'],
   note:'A pair clears the shoot house room by room with marking rounds against one enemy, played by a man of another pair; his partner is the safety number. Then they change round.'},
  {key:'ex-teams',phase:'field',week:8,label:'Fire teams in the village',size:4,ground:'fibua',weight:1.2,defend:.75,
   tests:['acquisition','fieldcraft','discipline','composure'],
   note:'A fire team through the breeze-block village onto the chapel, against three of another team holding it; the fourth is the safety number. Every team attacks once and holds once.'},
  {key:'ex-section',phase:'field',week:10,label:'Section attack',size:8,ground:'trainingarea',weight:1.3,defend:.5,
   tests:['fieldcraft','discipline','composure','acquisition'],
   note:'A section attack across the training area onto the copse, against half of another section dug in there as the enemy — and back the other way.'},
  {key:'ex-allclass',phase:'trade',week:12,label:'The all-class exercise',size:'half',ground:'trainingarea',weight:1.6,once:true,limit:720,defend:.5,
   tests:['fieldcraft','discipline','composure','acquisition','observation'],
   note:'Half the course against the other half across the whole of the training area, the staff umpiring: the attack at two to one against the copse, the rest of the defending half the enemy\u2019s reserve and the umpires\u2019 party. The last fight the course has together.'}
 ],
 /* A bout's worth to the table, out of one: winning, men put out against times put out, still in it
    at the end, rounds per man put out, and how it went when he led. */
 score:{win:.3,exchange:.3,survive:.2,accuracy:.1,lead:.1},
 /* One live round in a man's magazine, per man per bout; a fall or a knee, per man per bout, less
    for the fit. */
 live:.0009,
 sprain:.006,
 /* The notebook: about one man in seven, never fewer than one or more than four, from week five. */
 watch:{share:.15,min:1,max:4,from:5},
 /* What being on the list is worth at the board, on the streams it bears on. */
 recommend:.05,
 /* Courses whose bouts are kept whole, to be watched; older ones keep their results only. */
 keepBouts:3
};
C.exerciseModel=XS;

/* ---- the bout, as the simulation fights it -------------------------------------------------------

   Every setting the simulation reads is here, so that the same bout launched from the interface to
   be watched is the same battle. */
C.exerciseSettings=function(kept     ){
 const spec=kept.men?C.exerciseSpec(kept):kept;
 const per=Math.max(...spec.sides.map((s     )=>s.length));
 /* A bout of the Wing's (The Wing 4.8, wing-exercises.js) can be fought by night, against an enemy party in
    another army's kit, with goggles issued side by side: `night`, `factions` and `goggles` on the spec. */
 return{aiProfile:'tactical',timeOfDay:spec.night?'night':'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',
  squads:Math.max(2,Math.ceil(per/5)+1),mapSize:180,fireSupport:'none',scenario:'exercise',compactLayout:spec.ground,
  duelArms:'pistol',survivors:6,garrison:14,waves:10,biome:'summer',vehicleLoadout:'varied',transport:'none',
  armour:'none',obstacles:'none',fires:'off',airborneHeld:0,
  /* One army training against itself (Factions 4.3): the company's own on both sides. */
  factions:spec.factions?spec.factions.slice(0,2):[spec.faction||'coalition',spec.faction||'coalition'],drones:0,
  exercise:{id:spec.id,kind:spec.kind,label:spec.label,ground:spec.ground,attacker:spec.attacker,limit:spec.limit||null,sides:spec.sides,
   night:!!spec.night,goggles:spec.goggles||null}};
};
/* One man as the bout needs him, packed into a row of whole numbers — thousandths — so that what is
   kept is small and is exactly what was fought: the fight is run from the unpacked row, never from
   the man himself. */
const TRAITS=['caution','composure','discipline','empathy'];
function snapshot(cand     ,lead     ,live     ){
 return[cand.id,cand.name,lead?1:0,live?1:0,cand.serviceMonths||0,
  ...SKILL_KEYS.map((k     )=>Math.round((cand.aptitude[k]??.4)*1000)),...TRAITS.map(k=>Math.round((cand.traits?.[k]??.5)*1000))];
}
function unpack(row     ){
 const [id,name,lead,live,serviceMonths,...rest]=row;
 const skills     ={},traits     ={};
 SKILL_KEYS.forEach((k     ,i     )=>skills[k]=rest[i]/1000);
 TRAITS.forEach((k,i)=>traits[k]=rest[SKILL_KEYS.length+i]/1000);
 return{id,name,role:'RIFLE',skills,traits,serviceMonths,lead:!!lead,live:!!live};
}
/* A kept bout as the simulation wants it. */
C.exerciseSpec=function(spec     ){return spec&&{...spec,sides:spec.men.map((side     )=>side.map(unpack))};};
/* For the Depot Cup (academy-classes.js): the same bouts, fought the same way. */
C.exerciseFight=(kept     )=>XS.simulate&&Sim?fight(kept):abstractBout(kept);
C.exerciseSnapshot=(cand     ,lead     ,live     )=>snapshot(cand,lead,live);
C.exerciseStandouts=(bout     ,spec     )=>standoutsOf(bout,spec);
function fight(kept     ){
 const spec=C.exerciseSpec(kept);
 const S=Sim.Simulation,saved=S.settings;
 try{
  S.settings=C.exerciseSettings(spec);
  const s=new S(spec.seed);
  s.setAutoplay(true);
  const limit=(s.operationLimit||240)+5;
  for(let i=0;i<limit*30&&!s.result;i++)s.step(1/30);
  if(!s.result)s.finishExercise(s.exercise?.attacker===0?1:0,'Time.');
  return s.exerciseOutcome();
 }finally{S.settings=saved;}
}
/* Without the simulation: who wins and who is put out, drawn from the men's aptitudes — and from the
   bout's own seed, like a fought bout, so that deciding bouts on paper does not reshuffle everything
   else the course draws afterwards. */
function abstractBout(kept     ){
 const spec=C.exerciseSpec(kept);
 const r=A.rngFrom(spec.seed);
 const power=(side     )=>side.reduce((a     ,m     )=>a+(m.skills.acquisition+m.skills.marksmanship+m.skills.composure+m.skills.fieldcraft)/4,0);
 const att=spec.attacker,pA=power(spec.sides[att])*.8,pD=power(spec.sides[1-att]);
 const winner=r()<pA/(pA+pD)?att:1-att;
 const men       =[];
 spec.sides.forEach((side     ,t     )=>side.forEach((m     )=>{
  const p=(m.skills.acquisition+m.skills.composure)/2;
  men.push({academyId:m.id,team:t,name:m.name,lead:m.lead,shots:Math.round(10+r()*30),hits:r()<p*.6?1+Math.floor(r()*2):0,
   fratricide:0,out:r()<(t===winner?.3:.7)?{by:null,own:false}:null,survived:false,hurt:null});
 }));
 for(const m of men)m.survived=!m.out;
 return{winner,reason:'Decided on paper.',duration:0,attacker:att,accidents:[],men};
}

/* ---- planning the bouts ----------------------------------------------------------------------- */

/* Teams of `size`, the leftovers spread among them. The watched men are dealt out first, one to a
   team, so that they end up leading teams that meet. */
function teamsOf(live     ,size     ,r     ){
 const watched=live.filter((x     )=>x.watched),rest=live.filter((x     )=>!x.watched);
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
 const n=Math.max(2,Math.floor(live.length/size));
 const teams     =Array.from({length:n},()=>[]);
 watched.forEach((w     ,i     )=>teams[i%n].push(w));
 let k=0;for(const x of rest){while(teams[k%n].length>=size&&teams.some((t     )=>t.length<size))k++;teams[k%n].push(x);k++;}
 return teams.filter((t     )=>t.length);
}
/* The leader of a team: whoever has led least, the watched man first among equals — the staff
   want to see him with it — then whoever the depot thinks leads best. */
function leaderOf(team     ){
 return team.slice().sort((x     ,y     )=>(x.exercise?.led||0)-(y.exercise?.led||0)||(y.watched?1:0)-(x.watched?1:0)||
  (y.measured.leadership||0)-(x.measured.leadership||0))[0];
}
function planBouts(c     ,intake     ,ev     ,live     ,r     ){
 const size=ev.size==='half'?Math.floor(live.length/2):Math.min(ev.size,Math.floor(live.length/2));
 if(size<1)return[];
 let teams;
 if(ev.size==='half'){
  /* By syndicates, two against two, as near even as the course is. */
  const syn=intake.syndicates.map((s     )=>live.filter((x     )=>x.syndicate===s.name));
  const a=[...syn[0]||[],...syn[1]||[]],b=[...syn[2]||[],...syn[3]||[]];
  while(a.length>b.length+1)b.push(a.pop());while(b.length>a.length+1)a.push(b.pop());
  /* A watched man on each side, if there are two of them. */
  const wa=a.filter(x=>x.watched),wb=b.filter(x=>x.watched);
  if(wa.length>1&&!wb.length){const m=wa[1],o=b.find(x=>!x.watched);if(o){a[a.indexOf(m)]=o;b[b.indexOf(o)]=m;}}
  teams=[a,b];
 }else teams=teamsOf(live,size,r);
 const bouts       =[];
 /* Every team attacks once and holds once, round a ring — unless there are so many of them that the
    depot pairs them off and each fights once, attacking or holding. */
 const rounds=ev.once||teams.length<2?[[0,1]]:teams.length===2?[[0,1],[1,0]]:
  teams.length<=5?teams.map((_     ,i     )=>[i,(i+1)%teams.length]):
  Array.from({length:Math.floor(teams.length/2)},(_,i)=>[2*i,2*i+1]);
 rounds.forEach(([ai,di]     ,n     )=>{
  if(!teams[ai]||!teams[di])return;
  const attack=teams[ai],defend=fielded(teams[di],ev.defend,n);
  /* Blue is always the first side and red the second; which of them attacks alternates. */
  const attacker=n%2;
  const sides=attacker===0?[attack,defend]:[defend,attack];
  const spec={id:intake.id+':'+ev.key+':'+(n+1),kind:ev.key,label:ev.label,ground:ev.ground,attacker,
   seed:hash(c.seed+':'+intake.id+':'+ev.key+':'+n),limit:ev.limit||null,faction:(c.factions&&c.factions[0])||'coalition',
   men:sides.map(team=>{const lead=leaderOf(team);return team.map((x     )=>snapshot(x,x===lead,r()<XS.live));})};
  bouts.push(spec);
 });
 return bouts;
}

/* The part of a defending team that plays the enemy in one bout: in turn, so that over an exercise
   the men of a team take the part about equally. */
function fielded(team     ,share     ,n     ){
 if(!share||share>=1||team.length<2)return team;
 const k=Math.max(1,Math.round(team.length*share));
 const out=[];for(let i=0;i<k;i++)out.push(team[(n+i)%team.length]);
 return out;
}

/* ---- running the exercise ------------------------------------------------------------------------ */

function blankTally(){return{bouts:0,wins:0,kills:0,outs:0,shots:0,hits:0,survived:0,led:0,ledWins:0,fratricide:0,standouts:[]};}
function standoutsOf(bout     ,spec     ){
 const out=[];
 const W=bout.winner;
 const name=(id     )=>((spec.men||[]).flat().find((m     )=>m[0]===id)||[])[1]||id;
 for(const m of bout.men){
  if(m.hits>=3)out.push({id:m.academyId,what:m.hits+' in one bout',good:true});
  if(m.survived&&m.hits>=2&&!out.some(o=>o.id===m.academyId))out.push({id:m.academyId,what:'never touched, and put '+m.hits+' out',good:true});
  if(m.fratricide)out.push({id:m.academyId,what:'put out one of his own side',good:false});
 }
 if(W!=null){
  const winners=bout.men.filter((m     )=>m.team===W),standing=winners.filter((m     )=>m.survived);
  if(standing.length===1&&winners.length>1)out.push({id:standing[0].academyId,what:'last man standing, and won it',good:true});
  const lead=winners.find((m     )=>m.lead);
  if(lead&&lead.out){
   const took=standing.slice().sort((x     ,y     )=>y.hits-x.hits)[0];
   if(took&&took!==lead)out.push({id:took.academyId,what:'took over when '+name(lead.academyId).split(' ').pop()+' went down, and won',good:true});
  }
 }
 return out;
}
function describeMan(t     ,place     ,of     ){
 const bits=[t.bouts+' bout'+(t.bouts===1?'':'s')+', '+t.wins+' won',t.kills+' put out, out '+t.outs+(t.outs===1?' time':' times')];
 if(t.hits)bits.push(Math.round(t.shots/Math.max(1,t.hits))+' rounds a man');
 if(t.led)bits.push('led '+t.led+(t.ledWins?', won '+t.ledWins:', won none'));
 return bits.join('; ')+' — '+ordinal(place)+' of '+of;
}

function runExercise(c     ,intake     ,ev     ,r     ){
 const a=c.academy;
 const staff=a.staff.find((s     )=>s.phase===ev.phase)||{name:'The staff',bias:0};
 const live=intake.candidates.filter((x     )=>x.state==='TRAINING');
 const record     ={key:ev.key,label:ev.label,week:intake.week,kind:'exercise',phase:ev.phase,note:ev.note,
  conditions:'',instructor:staff.name,ground:ev.ground,results:[],top:null,bottom:null,bouts:[]};
 const specs=live.length>=2?planBouts(c,intake,ev,live,r):[];
 if(!specs.length){record.conditions='Not enough men left on the course to run it.';intake.events.push(record);return record;}
 const byId=new Map(live.map((x     )=>[x.id,x]));
 const tally=new Map(live.map((x     )=>[x.id,blankTally()]));
 const hurt=[];
 /* Fought out in the simulation — unless the course fought it before the formation was raised, when
    nobody here saw it and the depot has only the results. */
 const simulate=!!(XS.simulate&&Sim&&!intake.before);
 for(const spec of specs){
  const bout=simulate?fight(spec):abstractBout(spec);
  const stand=standoutsOf(bout,spec);
  for(const m of bout.men){
   const t     =tally.get(m.academyId);if(!t)continue;
   t.bouts++;if(bout.winner===m.team)t.wins++;
   t.kills+=m.hits-m.fratricide;t.fratricide+=m.fratricide;t.shots+=m.shots;t.hits+=m.hits;
   if(m.out)t.outs++;if(m.survived)t.survived++;
   if(m.lead){t.led++;if(bout.winner===m.team)t.ledWins++;}
  }
  for(const s of stand)(tally.get(s.id)       )?.standouts.push({week:intake.week,event:ev.label,what:s.what,good:s.good});
  for(const acc of bout.accidents||[])hurt.push({acc,bout,spec});
  record.bouts.push({id:spec.id,seed:spec.seed,ground:spec.ground,attacker:spec.attacker,
   sides:spec.men.map((side     )=>side.map((m     )=>m[0])),leaders:spec.men.map((side     )=>(side.find((m     )=>m[2])||[])[0]||null),
   winner:bout.winner,reason:bout.reason,duration:bout.duration,
   men:bout.men.map((m     )=>({id:m.academyId,team:m.team,lead:m.lead,hits:m.hits,shots:m.shots,out:!!m.out,own:!!(m.out&&m.out.own),
    fratricide:m.fratricide,survived:m.survived,hurt:m.hurt})),
   standouts:stand,accidents:(bout.accidents||[]).map((x     )=>({kind:x.kind,unit:x.unit,by:x.by})),
   fought:simulate,spec:simulate?spec:null});
 }

 /* The table, and what the fight showed the staff. */
 const S=XS.score;
 const scored=live.map((cand     )=>{
  const t     =tally.get(cand.id);
  if(!t.bouts)return{cand,t,perf:null};
  const exchange=clamp((t.kills-t.outs+t.bouts)/(2*t.bouts),0,1);
  const accuracy=t.hits?clamp(1-CinderDMath.log10(t.shots/t.hits)/2.5,0,1):0;
  const perf=S.win*t.wins/t.bouts+S.exchange*exchange+S.survive*t.survived/t.bouts+S.accuracy*accuracy+
   S.lead*(t.led?t.ledWins/t.led:.5);
  return{cand,t,perf};
 }).filter((x     )=>x.perf!=null).sort((x     ,y     )=>y.perf-x.perf);
 scored.forEach(({cand,t,perf}     ,i     )=>{
  let s=0;for(const k of ev.tests){s+=observe(cand,k,r,(perf-.5)*.18,staff.bias||0);}
  if(t.led)observe(cand,'leadership',r,((t.ledWins/t.led)-.5)*.2,staff.bias||0);
  const score=round(clamp(s/ev.tests.length*.5+perf*.5,0,1),3);
  const line=describeMan(t,i+1,scored.length);
  record.results.push({id:cand.id,name:cand.name,score,line,place:i+1,exercise:{...t,standouts:t.standouts.map((x     )=>x.what)}});
  cand.record.push({week:intake.week,event:ev.label,score,line});
  if(cand.record.length>28)cand.record.shift();
  cand.points+=score*(ev.weight||1);
  const syn=intake.syndicates.find((x     )=>x.name===cand.syndicate);if(syn)syn.points+=score*(ev.weight||1);
  const e=cand.exercise??=blankTally();
  for(const k of ['bouts','wins','kills','outs','shots','hits','survived','led','ledWins','fratricide'])e[k]+=t[k];
  e.standouts.push(...t.standouts);if(e.standouts.length>12)e.standouts.splice(0,e.standouts.length-12);
 });
 record.top=record.results[0]?.name||null;record.bottom=record.results[record.results.length-1]?.name||null;

 /* The accidents, and what they did to the men. */
 for(const {acc,bout,spec} of hurt){
  const firer     =byId.get(acc.by);
  /* A live round that found nobody is still a live round on a training area, and it is still an inquiry. */
  if(acc.kind==='live'&&acc.unit==null){
   record.conditions='STOP, STOP, STOP: a live round was fired on the '+ev.label.toLowerCase()+'.';
   log(a,'A live round was fired on the '+ev.label.toLowerCase()+' and hit nobody. The course is under inquiry.');
   intake.inquiry={week:intake.week,event:ev.label,victim:null,fatal:false,firer:firer?firer.name:null};
   if(firer&&firer.state==='TRAINING'&&r()<.45){firer.state='WITHDRAWN';firer.note='Asked to leave the course after the live round. Nobody tried to stop him.';a.tally.withdrew=(a.tally.withdrew||0)+1;}
   continue;
  }
  const cand     =byId.get(acc.unit);if(!cand||cand.state!=='TRAINING')continue;
  const man=bout.men.find((m     )=>m.academyId===acc.unit)||{};
  if(acc.kind==='eye'){
   injure(a,intake,cand,'A marking round in the eye from '+(firer?firer.name.split(' ').pop():'a man')+' at close quarters in the '+ev.label.toLowerCase()+'. The mask was off');
   record.conditions='STOP: '+cand.name+' hurt in the eye.';
  }else if(acc.kind==='live'){
   const h=man.hurt||{};
   const fatal=h.dead||(h.down&&(h.worst||0)>1.2);
   record.conditions='STOP, STOP, STOP: a live round was fired on the '+ev.label.toLowerCase()+'.';
   if(fatal){
    cand.state='KILLED';cand.note='Killed by a live round fired on the '+ev.label.toLowerCase()+' in week '+intake.week+'. There is an inquiry.';
    a.tally.killed=(a.tally.killed||0)+1;
    log(a,'A live round was fired on the '+ev.label.toLowerCase()+'. '+cand.name+' of '+intake.name+' was killed. The course is under inquiry.');
   }else if((h.worst||0)>0){
    injure(a,intake,cand,'Hit by a live round on the '+ev.label.toLowerCase()+' ('+(h.regions||[]).join(', ')+')',(h.worst||0)>.8);
    log(a,'A live round was fired on the '+ev.label.toLowerCase()+'. '+cand.name+' was hit and survived.');
   }else log(a,'A live round was fired on the '+ev.label.toLowerCase()+' and hit nobody. The course is under inquiry.');
   intake.inquiry={week:intake.week,event:ev.label,victim:cand.name,fatal:!!fatal,firer:firer?firer.name:null};
   /* The man whose rifle it was. Nobody blames him and it makes no difference. */
   if(firer&&firer.state==='TRAINING'&&r()<.45){firer.state='WITHDRAWN';firer.note='Asked to leave the course after the live round. Nobody tried to stop him.';a.tally.withdrew=(a.tally.withdrew||0)+1;}
  }
 }
 /* Knees, ankles, stairs. */
 for(const cand of live){
  if(cand.state!=='TRAINING')continue;
  const t     =tally.get(cand.id);
  for(let k=0;k<t.bouts;k++)if(r()<XS.sprain*(1.3-(cand.measured.physical||.5))){
   injure(a,intake,cand,['Twisted a knee coming off a wall','Went over on an ankle in a ditch','Fell down the stair in the shoot house','Dislocated a shoulder going through a window'][Math.floor(r()*4)]+' on the '+ev.label.toLowerCase());
   break;
  }
 }
 intake.events.push(record);
 if(intake.events.length>40)intake.events.shift();
 reviewWatch(c,intake,r,ev);
 return record;
}
function injure(a     ,intake     ,cand     ,what     ,serious      ){
 cand.state='INJURED';
 cand.note=what+'.'+(serious?' He will not be fit for months.':'');
 a.tally.injured++;
 a.backsquad??=[];
 if(!serious)a.backsquad.push({...cand,course:intake.name,note:cand.note+' Returns to a later course when he is fit.'});
}

/* ---- the staff's notebook -------------------------------------------------------------------- */

/* What the chief instructor thinks a man might be: cool under it, good in the field, able to lead, and
   what he did when it was a fight. */
function promise(cand     ){
 const m=cand.measured,e=cand.exercise;
 const fightShown=e&&e.bouts?(e.wins/e.bouts)*.35+clamp((e.kills-e.outs+e.bouts)/(2*e.bouts),0,1)*.35+(e.survived/e.bouts)*.3:.4;
 return(m.composure||0)*.2+(m.fieldcraft||0)*.15+(m.leadership||0)*.2+(m.acquisition||0)*.1+(m.marksmanship||0)*.1+fightShown*.25;
}
/* Why, in the notebook's words: the thing that made him stand out, from the figures. */
function whyWatched(cand     ){
 const e=cand.exercise||{},m=cand.measured;
 const good=(e.standouts||[]).filter((s     )=>s.good).slice(-1)[0];
 if(good)return good.what.charAt(0).toUpperCase()+good.what.slice(1)+' on the '+good.event.toLowerCase()+'.';
 const best=[['composure','Coolest man on the course when it goes wrong'],['leadership','Men do what he says without being told twice'],
  ['fieldcraft','Moves over ground like somebody who grew up on it'],['marksmanship','Shoots like he was born to it'],
  ['acquisition','Sees them first, every time']].sort((x,y)=>(m[y[0]]||0)-(m[x[0]]||0))[0];
 return best[1]+'.';
}
/* Which streams it bears on: the qualities that made him stand out. */
function recommendFor(cand     ){
 const m=cand.measured,rec     ={SF:XS.recommend};
 if((m.leadership||0)>=.55){rec.NCO=XS.recommend*.8;rec.OFFICER=XS.recommend*.8;}
 if((m.marksmanship||0)>=.6)rec.MARKSMAN=XS.recommend*.6;
 return rec;
}
function reviewWatch(c     ,intake     ,r     ,ev     ){
 if(intake.week<XS.watch.from)return;
 const a=c.academy;
 const chief=a.staff.find((s     )=>s.phase==='field')||a.staff[0]||{name:'The chief instructor'};
 const live=intake.candidates.filter((x     )=>x.state==='TRAINING');
 intake.watch??=[];
 for(const w of intake.watch){const cand=intake.candidates.find((x     )=>x.id===w.id);if(cand&&cand.state!=='TRAINING'&&!w.gone){w.gone=cand.state;w.notes.push({week:intake.week,line:'Off the course: '+String(cand.state).toLowerCase()+'.'});}}
 if(live.length<3)return;
 const want=clamp(Math.round(live.length*XS.watch.share),XS.watch.min,XS.watch.max);
 const ranked=live.slice().sort((x     ,y     )=>promise(y)-promise(x));
 const on=live.filter((x     )=>x.watched);
 /* Quietly off the list: a man who has fallen well back from where he was put on it. */
 for(const cand of on){
  const place=ranked.indexOf(cand);
  if(place>=want*3){const w=intake.watch.find((x     )=>x.id===cand.id);if(w){w.dropped=intake.week;w.notes.push({week:intake.week,line:'Not what we thought. Off the list.'});}
   cand.watched=null;cand.recommend=null;}
 }
 for(const cand of ranked.slice(0,want)){
  if(cand.watched)continue;
  if(live.filter((x     )=>x.watched).length>=want)break;
  const why=whyWatched(cand);
  cand.watched={since:intake.week,by:chief.name,why};
  cand.recommend=recommendFor(cand);
  intake.watch.push({id:cand.id,name:cand.name,since:intake.week,by:chief.name,why,notes:[{week:intake.week,line:'On the list after the '+(ev?ev.label.toLowerCase():'week')+'. '+why}]});
 }
 /* What the ones already on the list did this time. */
 if(ev&&ev.kind!=='unscheduled')for(const cand of live.filter((x     )=>x.watched)){
  const w=intake.watch.find((x     )=>x.id===cand.id);if(!w)continue;
  const res=(intake.events[intake.events.length-1]?.results||[]).find((x     )=>x.id===cand.id);
  if(res&&!w.notes.some((n     )=>n.week===intake.week&&n.line.startsWith(ev.label)))w.notes.push({week:intake.week,line:ev.label+': '+res.line+'.'});
 }
}

/* The tests nobody announces. Only the men on the list get them, and their own record says only
   what happened, not why. */
const QUIET=[
 {key:'night-casevac',tests:['leadership','composure'],announced:'Casualty evacuation at night',
  notebook:'Woken at 0300 and handed a casualty evacuation in the rain, with nobody telling him it was a test.'},
 {key:'strange-section',tests:['leadership','discipline'],announced:'Dawn attack with another syndicate',
  notebook:'Given a section he had never met for the dawn attack, with ten minutes’ notice.'},
 {key:'quiet-visitor',tests:['marksmanship','composure'],announced:'Range day',
  notebook:'A man from the regiment watched him on the range all day and said nothing to anybody.'},
 {key:'long-leg',tests:['fieldcraft','observation'],announced:'Navigation, the long leg',
  notebook:'Sent on the longest leg of the navigation exercise alone, with a compass that read eleven degrees out.'}
];
function runUnscheduled(c     ,intake     ,ev     ,r     ){
 const a=c.academy;
 const watched=intake.candidates.filter((x     )=>x.state==='TRAINING'&&x.watched);
 const record     ={key:ev.key,label:ev.label,week:intake.week,kind:'unscheduled',phase:ev.phase,note:ev.note,
  conditions:'',instructor:'The chief instructor',results:[],top:null,bottom:null,quiet:true};
 for(const cand of watched){
  const q=QUIET[(hash(cand.id+':'+intake.week)+Math.floor(r()*QUIET.length))%QUIET.length];
  let s=0;for(const k of q.tests)s+=observe(cand,k,r,0,0);
  const score=round(s/q.tests.length,3);
  const verdict=score>.72?'handled it as if he had been told':score>.55?'got there, and it showed':score>.4?'struggled, and did not give up':'found it too much';
  cand.record.push({week:intake.week,event:q.announced,score,line:q.announced+'.'});
  const w=(intake.watch||[]).find((x     )=>x.id===cand.id);
  if(w)w.notes.push({week:intake.week,line:q.notebook+' He '+verdict+' ('+Math.round(score*100)+').',tested:q.key,score});
  record.results.push({id:cand.id,name:cand.name,score,line:q.notebook+' — '+verdict,place:0});
  /* Tested and found wanting is its own answer. */
  if(score<.4&&w){w.notes.push({week:intake.week,line:'Off the list.'});w.dropped=intake.week;cand.watched=null;cand.recommend=null;}
 }
 record.results.sort((x     ,y     )=>y.score-x.score).forEach((x     ,i     )=>x.place=i+1);
 intake.events.push(record);
 if(intake.events.length>40)intake.events.shift();
 return record;
}

/* ---- into the course calendar --------------------------------------------------------------- */

for(const x of XS.exercises){
 if(EVENTS.some((e     )=>e.key===x.key))continue;
 EVENTS.push({...x,kind:'exercise',run:(c     ,intake     ,ev     ,r     )=>runExercise(c,intake,ev,r)});
}
for(const [key,week,phase] of [['quiet-1',9,'field'],['quiet-2',13,'trade']]){
 if(EVENTS.some((e     )=>e.key===key))continue;
 EVENTS.push({key,phase,week,kind:'unscheduled',label:'Unannounced',tests:[],weight:0,
  note:'The staff set the men on their list a test nobody announces.',run:(c     ,intake     ,ev     ,r     )=>runUnscheduled(c,intake,ev,r)});
}

/* Bouts are kept whole for the last few courses, and thinned to their results after that: a save
   that carried every man of every bout of every course for a whole campaign would be most of it. */
C.extend({
 onOutcome(c     ){
  const a=c.academy;if(!a)return;
  (a.history||[]).forEach((h     ,i     )=>{
   if(i<XS.keepBouts)return;
   for(const ev of h.events||[])for(const b of ev.bouts||[]){if(b.spec)b.spec=null;if(b.men)b.men=null;}
  });
 }
});

/* ---- what the interface reads ------------------------------------------------------------------ */

/* Every bout a course has fought, newest first, with the men named. */
C.exerciseBouts=function(c     ,intakeId     ){
 const a=c.academy;if(!a)return[];
 const course=[...a.intakes,...a.history].find(x=>x.id===intakeId);
 if(!course)return[];
 const names=new Map();
 for(const x of course.candidates||[])names.set(x.id,x.name);
 for(const x of course.board?.roll||[])names.set(x.id,x.name);
 const out=[];
 for(const ev of course.events||[])if(ev.kind==='exercise')for(const b of ev.bouts||[])
  out.push({...b,event:ev.label,week:ev.week,course:course.name,
   names:Object.fromEntries((b.sides||[]).flat().map((id     )=>[id,names.get(id)||((b.spec?.men||[]).flat().find((m     )=>m[0]===id)||[])[1]||id]))});
 return out.reverse();
};
/* The course table: every man's fighting record on the course, best first. */
C.exerciseTable=function(c     ,intakeId     ){
 const a=c.academy;if(!a)return[];
 const course=[...a.intakes,...a.history].find(x=>x.id===intakeId);
 if(!course)return[];
 const rows=new Map();
 for(const ev of course.events||[])if(ev.kind==='exercise')for(const res of ev.results||[]){
  const row=rows.get(res.id)||{id:res.id,name:res.name,...blankTally(),score:0,n:0};
  for(const k of ['bouts','wins','kills','outs','shots','hits','survived','led','ledWins','fratricide'])row[k]+=res.exercise?.[k]||0;
  row.standouts=[...row.standouts,...(res.exercise?.standouts||[])];
  row.score+=res.score;row.n++;rows.set(res.id,row);
 }
 const state=new Map((course.candidates||course.board?.roll||[]).map((x     )=>[x.id,x.state]));
 return[...rows.values()].map(r=>({...r,state:state.get(r.id)||null,score:round(r.score/Math.max(1,r.n),3)}))
  .sort((x,y)=>y.score-x.score);
};
/* The notebook, for a course. Not the candidates' to see. */
C.exerciseNotebook=function(c     ,intakeId     ){
 const a=c.academy;if(!a)return[];
 const course=[...a.intakes,...a.history].find(x=>x.id===intakeId);
 return course?(course.watch||[]):[];
};
C.exerciseInquiry=function(c     ,intakeId     ){
 const a=c.academy;if(!a)return null;
 const course=[...a.intakes,...a.history].find(x=>x.id===intakeId);
 return course?.inquiry||null;
};
})(typeof globalThis!=='undefined'?globalThis:this);
