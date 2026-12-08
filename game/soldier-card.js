/* GENERATED from src/soldier-card.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* One man, everywhere his name appears.

   Every screen in this program that mentions a soldier mentions him as a piece of text. The
   battle statistics panel lists eight names and eight numbers; the campaign's order of battle
   lists sixty; the roll of honour lists everybody who is not coming back. None of them let you
   ask the obvious question, which is "who is he, and is he any good".

   This is the answer to that question, in one place, reachable from all of them. It knows how
   to read a man from two different worlds and shows the union of what each can tell it:

     FROM THE BATTLE   what he is doing right now, what he is carrying, what is wrong with him,
                       how much ammunition is left, and what he has done this afternoon.
     FROM THE CAMPAIGN what he has done since the campaign started, what he has learned and
                       when, who he will cross open ground for, what he is carrying that he
                       will not get over, and what is written on his record.

   It is read-only and it is the same card in both places, which is the point: the man in the
   order of battle and the man on the ground are the same man, and the interface should not
   make you take that on trust. */
(function(){
'use strict';
const q=(s     )=>document.querySelector(s);
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;return n;};
const pct=(v     )=>Math.round((v||0)*100)+'%';

/* Ribbons (Honours 2.8): what a man wears, drawn from campaign-honours.js's readout — one ribbon per
   award in the order they are worn, the stripes of each in its colours, a leaf for each mention, a
   count on the wound stripe, clasps on the star, and the depot's after everything, smaller. Shared by
   every screen that shows a man. */
function ribbon(r     ){
 const d=el('span','rb'+(r.depot?' rb-depot':'')+' rb-'+r.kind);
 const n=r.ribbon.length;
 d.style.background='linear-gradient(90deg,'+r.ribbon.map((c     ,i     )=>c+' '+(i/n*100).toFixed(1)+'% '+((i+1)/n*100).toFixed(1)+'%').join(',')+')';
 d.title=r.label+(r.count>1?' ×'+r.count:'')+(r.clasps?' — '+r.clasps+' clasp'+(r.clasps>1?'s':''):'');
 if(r.kind==='mention')d.append(el('i','rb-leaf','❦'.repeat(Math.min(3,r.count))));
 else if(r.kind==='wound'&&r.count>1)d.append(el('i','rb-n',String(r.count)));
 else if(r.kind==='star'&&r.clasps)d.append(el('i','rb-clasp','▮'.repeat(Math.min(5,r.clasps))));
 return d;
}
function ribbonBar(list     ,small      ){
 const w=el('span','rb-bar'+(small?' small':''));
 for(const r of list||[])w.append(ribbon(r));
 return w;
}
window.CinderRibbons={bar:ribbonBar,one:ribbon};

const card=el('div','sc-card hidden');
card.id='soldierCard';
card.setAttribute('role','dialog');
card.setAttribute('aria-label','Soldier record');
document.body.append(card);

let showing     =null;

/* ---- reading a man from wherever he is ------------------------------------------------------- */

/* The battle's view. `unit` is a live simulation soldier. */
/* What he has on his belt to throw, by kind, in the words a man would use. */
const GRENADE_WORDS     ={FRAG:'frag',HE:'blast',FLASH:'stun',SMOKE:'smoke',MOLOTOV:'petrol bomb',THERMITE:'thermite',WP:'phosphorus'};
function grenadeLine(load     ){
 if(!load)return null;
 const parts=Object.keys(GRENADE_WORDS).filter(k=>load[k]>0).map(k=>load[k]+' '+GRENADE_WORDS[k]);
 return parts.length?parts.join(' · '):'None left';
}
function fromUnit(unit     ){
 if(!unit)return null;
 const person=window.sim&&sim.ensurePerson?sim.ensurePerson(unit):unit.person;
 const spec=window.sim&&sim.weaponSpec?sim.weaponSpec(unit):null;
 const magazines=(unit.magazines||[]).length;
 return{
  source:'battle',
  unit,person,
  name:person?.name||unit.squad||'Unnamed',
  role:unit.weapon,
  section:window.sim&&sim.sectionLabel?sim.sectionLabel(unit.squad):unit.squad,
  rank:unit.rank||(unit.isCommander?'SGT':null),
  /* His army, his rank by its title, and what his people's way of naming gives him (Colours 4.4). */
  army:unit.faction||(window.sim&&sim.factionKey?sim.factionKey(unit.team):null),
  rankTitle:window.sim&&sim.rankTitle?sim.rankTitle({team:unit.team,rank:unit.rank||(unit.isCommander?'SGT':null)}):null,
  alias:person?.alias,aliasMeaning:person?.aliasMeaning,house:person?.house,houseMeaning:person?.houseMeaning,houseLost:person?.houseLost,coast:person?.coast,patronymic:person?.patronymic,hometown:person?.hometown,postedFrom:person?.postedFrom,
  sectionCoast:person?.sectionCoast,
  commander:!!unit.isCommander,
  campaignId:person?.campaignId||null,
  state:unit.dead?'Killed':unit.pw?('Prisoner — '+String(unit.pw.state).toLowerCase())
   :unit.incapacitated?(window.sim&&sim.conscious&&!sim.conscious(unit)?'Unconscious':'Down, being treated'):unit.inAir?'Under canopy'
   :unit.injury&&unit.injury.mobility&&unit.injury.mobility!=='walk'&&unit.alive?'Down, fighting from the ground'
   :window.sim&&sim.confused&&sim.confused(unit)?'Dazed: just come round'
   :unit.rallyUntil&&sim.time<unit.rallyUntil?'Out of the harness'
   :unit.downUntil&&sim.time<unit.downUntil?'Flat'
   :unit.alive?'On the position':'Off the field',
  intent:unit.intent,
  posture:unit.posture,
  suppression:unit.suppression||0,
  morale:unit.morale??1,
  fatigue:unit.fatigue||0,
  weapon:spec?spec.name+(unit.suppressor?' · suppressed':''):null,
  /* The other gun on him, by its name: his sidearm in its holster, or his long weapon slung while the pistol is out. */
  carried:(()=>{const o=unit.activeSlot==='secondary'?unit.primaryWeapon:unit.sidearm,WP=window.CinderSim&&CinderSim.Simulation.weaponProfiles,w=o&&WP&&WP[o.weaponId];
   return w?w.name+' · '+(o.rounds||0)+' loaded':null;})(),
  loaded:unit.rounds||0,
  magazines,
  grenades:unit.grenadeLoad||null,
  reserve:unit.reserveRounds||0,
  ammoState:unit.ammoState,
  skills:person?.skills||null,
  skillsBefore:person?.skillsAtStart||null,
  quirks:person?.quirks||null,
  traits:person?.traits||null,
  wounds:(unit.wounds||[]).filter((w     )=>!w.internal),
  vitals:unit.vitals||null,
  injuries:window.sim&&sim.injuryWords?sim.injuryWords(unit):[],
  kills:unit.kills||0,
  tally:unit.tally||null,
  roundsFired:Math.round(person?.roundsFired||0),
  service:person?.serviceMonths,
  experience:person?.experience,
  officerStyle:unit.officerStyle?unit.officerStyle.label:null,
  tell:unit.officerStyle?unit.officerStyle.tell:null,
  bonds:(unit.bonds||[]).map((b     )=>({
   name:sim.ensurePerson?.(sim.units[b.id])?.name||'a man in the section',
   strength:b.strength,
   state:sim.units[b.id]?.dead?'Killed':sim.units[b.id]?.incapacitated?'Down':'On the position'
  }))
 };
}

/* The campaign's view. `id` is a roster id. */
function fromCampaign(id     ){
 const C=window.CinderCampaign;
 const campaign=window.CinderCampaignUI&&CinderCampaignUI.campaign();
 if(!C||!campaign)return null;
 const man=campaign.roster.find((s     )=>s.id===id);
 if(!man)return null;
 const section=C.sectionOf?C.sectionOf(campaign,id):null;
 const officer=C.officerProfile?C.officerProfile(campaign,id):null;
 const grief=campaign.bonds&&campaign.bonds.grief[id];
 return{
  source:'campaign',
  campaign,record:man,
  name:man.name,
  role:man.role,
  section:section?section.name:'unposted',
  rank:officer?officer.rank:null,
  army:campaign.factions?campaign.factions[0]:null,
  rankTitle:officer&&window.CinderSim&&CinderSim.Simulation.rankTitleFor?CinderSim.Simulation.rankTitleFor(campaign.factions?campaign.factions[0]:'coalition',officer.rank):null,
  alias:man.alias,aliasMeaning:man.aliasMeaning,house:man.house,houseMeaning:man.houseMeaning,houseLost:man.houseLost,coast:man.coast,patronymic:man.patronymic,hometown:man.hometown,sectionCoast:man.sectionCoast,
  commander:!!(section&&section.commander===id),
  state:man.state==='FIT'?'Fit for duty'
   :man.state==='WOUNDED'?(man.invalided?'Invalided out — will not return'
    :(man.stressCasualty?(man.stressCasualty.brought?'Brought in after breaking — back in ':'Out after breaking — back in '):'In hospital — back in ')+man.outFor+' operation'+(man.outFor===1?'':'s'))
   :man.state==='DETACHED'?'Away at the Wing'+(man.detached&&man.detached.to==='continuation'?' — continuation':' — on selection')
   :man.state==='POSTED'?'Posted to special forces'+(man.posted&&man.posted.detachment?' — '+man.posted.detachment:'')
   :man.state==='CAPTURED'?'In their hands'
   :'Killed in action',
  service:man.serviceMonths,
  operations:man.operations,
  kills:man.kills,
  training:man.training,
  skills:man.skills,
  quirks:man.quirks,
  wounds:man.wounds||[],
  /* Every break and blow to the head he has had, operation by operation (Injuries 5.0). */
  injuryRecord:(man.injuries||[]).map((i     )=>'Operation '+i.operation+': '+[...(i.bones||[]).map((b     )=>(b.joint?b.bone+' joint':b.shattered?'shattered '+b.bone:'broken '+b.bone)+(b.side?' ('+(b.side==='L'?'left':'right')+')':'')),
   i.amputation?'amputation, '+(i.amputation.region==='legs'?'leg':'arm'):null,i.tbi>.12?'head injury':null,i.knockouts?'knocked out'+(i.knockouts>1?' ×'+i.knockouts:''):null].filter(Boolean).join(', ')),
  decorations:man.decorations||[],
  ribbons:C.ribbonsOf?C.ribbonsOf(man):[],
  invalided:!!man.invalided,
  officer,
  grief,
  bonds:(C.bondsOf?C.bondsOf(campaign,id):[]).slice(0,8)
 };
}

/* ---- drawing him ------------------------------------------------------------------------------ */

function portrait(view     ){
 const box=el('div','sc-portrait');
 if(!window.CinderPortraits)return box;
 try{
  const unit=view.unit||{weapon:view.role,team:0,id:view.name};
  const person=view.person||{id:view.campaignId||view.name,name:view.name,
   serviceMonths:view.service||0};
  const f=CinderPortraits.forUnit(unit,person);
  const scale=Math.min(devicePixelRatio||1,2);
  const canvas=document.createElement('canvas');
  const w=78,h=94;
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  canvas.style.width=w+'px';canvas.style.height=h+'px';
  const ctx     =canvas.getContext('2d');
  ctx.setTransform(scale,0,0,scale,0,0);
  CinderPortraits.drawFace(ctx,w,h,f,{dead:/Killed/.test(view.state)});
  box.append(canvas);
 }catch(e){}
 return box;
}

function skillRows(view     ){
 const labels=window.CinderCampaign&&CinderCampaign.skillLabels;
 const Sm=typeof Simulation!=="undefined"?Simulation:window.Simulation,catalog=Sm&&Sm.skillCatalog;
 if(!view.skills)return el('p','sc-note','No skill record: he has not been fielded yet.');
 const wrap=el('div','sc-skills');
 for(const [key,value] of Object.entries     (view.skills)){
  const row=el('div','sc-skill');
  const name=(catalog&&catalog[key]&&catalog[key].label)||(labels&&labels[key])||key;
  row.append(el('b',null,name));
  const bar=el('div','sc-bar');
  const fill=el('i');fill.style.width=pct(value);
  bar.append(fill);
  /* What this afternoon added, shown as a lighter section on the end of the bar — which is the
     only way to see at a glance that he improved without reading seven numbers. */
  /* No record of the start of the battle (anything but a campaign) is no gain to show: `null` used
     to pass for a starting value of zero, and every man had "learned" his whole skill that day. */
  const before=view.skillsBefore?view.skillsBefore[key]:undefined;
  if(before!=null&&value>before+.0005){
   const gain=el('u');
   gain.style.left=pct(before);
   gain.style.width=pct(value-before);
   bar.append(gain);
   row.classList.add('gained');
  }
  row.append(bar,el('span',null,pct(value)+
   (before!=null&&value>before+.0005?' (+'+((value-before)*100).toFixed(1)+')':'')));
  wrap.append(row);
 }
 return wrap;
}

/* His pulse (heart.js): the rate, the band it is in, what is driving it — what he is doing, what is being
   done to him, what is wrong with him — and what it is doing back to his hands, his aim and his eyes. The
   trace is drawn at the rate, so a man at a hundred and eighty looks like it. */
function heartBlock(view     ){
 const u=view.unit;
 if(!u||!window.sim||!sim.heartReport)return null;
 const r=sim.heartReport(u);
 if(!r)return null;
 const wrap=el('div','sc-heart');
 const top=el('div','sc-heart-top');
 const rate=el('b','sc-bpm lvl'+r.level,r.bpm?String(r.bpm):'—');
 top.append(rate,el('span','sc-bpm-unit','bpm'),el('span','sc-bpm-zone',r.bpm?r.zone+(r.why&&r.why!=='resting'?' · '+r.why:''):'no pulse'));
 wrap.append(top);
 /* The trace: four seconds of beats at the present rate, moving with the battle clock. */
 if(r.bpm>0){
  const W=220,H=34,secs=4,period=60/r.bpm,phase=(sim.time%period)/period;
  const pts=[];
  for(let x=0;x<=W;x+=2){
   const t=x/W*secs,b=((t/period)+phase)%1;
   let y=0;
   if(b<.04)y=-.08;else if(b<.07)y=.9;else if(b<.10)y=-.28;else if(b>.32&&b<.42)y=.16*Math.sin((b-.32)/.1*Math.PI);
   pts.push(x+','+(H*.62-y*H*.55).toFixed(1));
  }
  wrap.insertAdjacentHTML('beforeend','<svg class="sc-ecg lvl'+r.level+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+pts.join(' ')+'"/></svg>');
 }
 /* The bar: rest to his own maximum. */
 const span=Math.max(1,r.max-r.rest),at=Math.max(0,Math.min(1,(r.bpm-r.rest)/span));
 const bar=el('div','sc-bar');const fill=el('i','lvl'+r.level);fill.style.width=Math.round(at*100)+'%';bar.append(fill);
 wrap.append(bar);
 /* What is driving it. */
 const h=sim.heartOf?sim.heartOf(u):null,t=h&&sim.heartTarget?sim.heartTarget(u,h):null;
 const rows=[['Resting · his maximum',r.rest+' · '+r.max+' ('+(h?Math.round(h.fitness*100)+'% fit, '+h.age:'')+')'],
  ['Peak this operation',r.peak+' bpm']];
 if(t)rows.push(['From what he is doing','+'+Math.round(t.work)],['From what is being done to him','+'+Math.round(t.fear)],['From what is wrong with him',(t.body>=0?'+':'')+Math.round(t.body)]);
 const Sm=typeof Simulation!=='undefined'?Simulation:window.Simulation;
 const E=Sm&&Sm.heartModel&&Sm.heartModel.effects;
 if(E&&r.bpm>0){
  const a=r.arousal??r.bpm;
  const band=([from,per,max]     )=>Math.max(0,Math.min(max,(a-from)/per));
  const hands=band(E.hands),aim=band(E.aim),eyes=band(E.eyes);
  const said=[hands>.01?'hands '+Math.round(hands*100)+'% slower':null,aim>.01?'aim '+Math.round(aim*100)+'% wider':null,eyes>.01?'sees '+Math.round(eyes*100)+'% less at the edges':null].filter(Boolean);
  rows.push(['What it is doing to him',said.length?said.join(' · '):'nothing yet']);
 }
 if(u.frozen)rows.push(['','Frozen: his body will not do what he is ordering it to']);
 wrap.append(facts(rows));
 return wrap;
}
/* (Frame of mind 7.313) the time he feels he has before what is in front of him can hurt him (frame-of-mind.js), why, and
   what he did with it at his last round: how long he held for the picture, or that he is waiting for a better shot. */
function mindBlock(view     ){
 const u=view.unit;
 if(!u||!window.sim||!sim.mindReport)return null;
 const r=sim.mindReport(u);
 if(!r)return null;
 const secs=(t     )=>!(t<60)?'all the time he wants':t<1?Math.round(t*100)/100+' s':t<10?(Math.round(t*10)/10)+' s':Math.round(t)+' s';
 const rows       =[['Feels he has',secs(r.T)+' · '+r.word],['Why',r.why]];
 if(r.amp>1.05)rows.push(['His pulse','makes it feel '+Math.round(r.amp*10)/10+' times as pressing']);
 /* (What he expects 7.314) the most pressing of the enemy out of sight he believes in (expectation.js), and what it does */
 const x=r.expect;
 if(x&&x.why){
  rows.push(['Expects',x.why+(x.n>1?' (and '+(x.n-1)+' more)':'')]);
  const carry=({high:'weapon at the high ready',low:'weapon at the low ready',patrol:'weapon carried easy'}       )[x.carry];
  const does=[x.looking?'watching for it':'',carry||''].filter(Boolean).join(' · ');
  if(does)rows.push(['',does]);
 }
 rows.push(['How he presses',r.own>.5?'snatches his shots':r.own>.15?'holds a held shot a little':'waits for the picture when he can']);
 const p=r.press;
 if(p){
  if(p.wait)rows.push(['His last round','not fired: waiting for a better shot (wants '+Math.round(p.want*100)+'% of rounds on him, has '+Math.round(p.pBest*100)+'%)']);
  else if(p.hold>.02)rows.push(['His last round','held '+Math.round(p.hold*100)/100+' s for the picture: '+Math.round(p.p0*100)+'% to '+Math.round(p.p1*100)+'% of rounds on him']);
  else rows.push(['His last round','pressed at once: '+Math.round(p.p0*100)+'% of rounds on him']);
 }
 return facts(rows);
}
/* His rifle, as it is: a stoppage and how long he has been at it, the barrel, the grit. */
function weaponState(view     ){
 const u=view.unit;
 if(!u||!window.sim||!sim.mishapReport)return null;
 const m=sim.mishapReport(u);
 if(!m)return null;
 const out=[];
 if(m.stoppage)out.push(['Stoppage',m.stoppage.name+(m.stoppage.broken?' — broken: on his sidearm':' — clearing it'+(m.stoppage.left!=null?', '+m.stoppage.left+' s':''))]);
 if(m.barrel!=null&&m.barrel>5)out.push(['Barrel',m.barrel+'% hot'+(m.barrel>80?' — needs changing':'')]);
 if(m.fouling>.15)out.push(['Fouling',Math.round(m.fouling*100)+'%'+(m.fouling>1?' — sand in it':'')]);
 if(m.radio!=null)out.push(['Radio','Dead for another '+m.radio+' s']);
 if(m.tripped)out.push(['','Went over: getting up']);
 return out.length?facts(out):null;
}

function section(title     ){
 const s=el('section','sc-section');
 s.append(el('h4',null,title));
 return s;
}
function facts(pairs     ){
 const wrap=el('dl','sc-facts');
 for(const [k,v] of pairs){
  if(v===null||v===undefined||v==='')continue;
  wrap.append(el('dt',null,k),el('dd',null,String(v)));
 }
 return wrap;
}

function render(view     ){
 /* The live card is drawn again every few hundred milliseconds while it follows a man: keep the reader's
    place in it, or every redraw throws him back to the top of the record. */
 const wasBody=card.querySelector('.sc-body');
 const keepScroll=wasBody&&view&&card.dataset.who===view.name?wasBody.scrollTop:0;
 card.replaceChildren();
 if(!view){card.classList.add('hidden');delete card.dataset.who;return;}
 card.dataset.who=view.name;
 renderInto(view);
 if(keepScroll){const b=card.querySelector('.sc-body');if(b)b.scrollTop=keepScroll;}
}
function renderInto(view     ){

 const head=el('div','sc-head');
 head.append(portrait(view));
 const title=el('div','sc-title');
 const eyebrow=el('div','sc-eyebrow',[view.rankTitle||view.rank,view.role,view.section].filter(Boolean).join(' · '));
 /* His army's flag, and his rank as he wears it (Colours 4.4). */
 const COL=window.CinderColours;
 if(COL&&view.army){
  const mark=document.createElement('span');mark.className='sc-colours';
  mark.innerHTML=COL.flagSVG(view.army,18,12)+(view.rank?COL.insigniaSVG(view.army,view.rank,14):'');
  eyebrow.prepend(mark);
 }
 title.append(eyebrow);
 title.append(el('h3',null,view.name+(view.alias?' — “'+view.alias+'”':'')));
 /* What his people's way of naming says about him. */
 const people=view.alias?'Callsign '+view.alias+' — “'+view.aliasMeaning+'”':
  view.house?'Of the house '+view.house+', '+view.houseMeaning+(view.houseLost?' — in the Low Valley, on the other side of the line':''):
  view.patronymic?view.name.split(' ')[0]+' '+view.patronymic+(view.hometown?' · from '+view.hometown:''):
  /* (7.322) a man of a Kleiland section: its section, and whether he was posted into it from another coast */
  view.coast&&view.sectionCoast?'From '+view.coast+(view.coast===view.sectionCoast?' · the '+view.sectionCoast+' section':' · posted to the '+view.sectionCoast+' section'):
  view.coast?'From '+view.coast:
  view.postedFrom?'Posted to the exercise enemy from '+(({northsea:'the Compact',slavic:'Zarechye',valleys:'the Fifth',basin:'the Whistle'}       )[view.postedFrom]||'elsewhere'):null;
 if(people)title.append(el('p','sc-people',people));
 title.append(el('p','sc-state',view.state));
 /* What he wears. On the battlefield the man is looked up on the campaign's roll, if he is on it. */
 let ribbons=view.ribbons;
 if(!ribbons&&view.campaignId&&window.CinderCampaign&&CinderCampaign.ribbonsOf&&window.CinderCampaignUI){
  const man=((CinderCampaignUI.campaign()||{}).roster||[]).find((m     )=>m.id===view.campaignId);
  ribbons=man?CinderCampaign.ribbonsOf(man):null;
 }
 if(ribbons&&ribbons.length)title.append(ribbonBar(ribbons));
 if(view.commander)title.append(el('p','sc-tag','Commands this section'));
 head.append(title);
 const close=el('button','sc-close','×');
 close.title='Close';
 close.onclick=hide;
 head.append(close);
 card.append(head);

 const body=el('div','sc-body');

 /* An officer first, because his style is the thing that explains what his section did. */
 if(view.officerStyle||(view.officer&&view.officer.label)){
  const s=section('Command');
  const label=view.officerStyle||view.officer.label;
  const tell=view.tell||(view.officer&&view.officer.tell);
  s.append(el('p','sc-lead',label));
  if(view.officer&&view.officer.note)s.append(el('p','sc-note',view.officer.note));
  if(tell)s.append(el('p','sc-quote',tell));
  if(view.officer)s.append(facts([
   ['Operations in command',view.officer.operations],
   ['Men commanded',view.officer.commanded],
   ['Of whom lost',view.officer.lost+' ('+pct(view.officer.attrition)+')'],
   ['Sectors taken under him',view.officer.ground]
  ]));
  body.append(s);
 }

 if(view.source==='battle'){
  const s=section('Right now');
  s.append(facts([
   ['Doing',view.intent],
   ['Posture',view.posture],
   ['Weapon',view.weapon],
   ['Also carried',view.carried],
   ['Loaded',view.loaded+' rounds'],
   ['Pouches',view.magazines+' magazines · '+view.reserve+' rounds'+
    (view.ammoState?' ('+view.ammoState.toLowerCase()+')':'')],
   ['Grenades',grenadeLine(view.grenades)],
   ['Under fire',pct(view.suppression)],
   ['Morale',pct(view.morale)],
   ['Fatigue',pct(view.fatigue)]
  ]));
  const ws=weaponState(view);if(ws)s.append(ws);
  body.append(s);
  const hb=heartBlock(view);
  if(hb){const hs=section('Heart');hs.append(hb);body.append(hs);}
  const mb=mindBlock(view);
  if(mb){const ms=section('Frame of mind');ms.append(mb);body.append(ms);}

  const done=section('This operation');
  const t=view.tally||{};
  done.append(facts([
   ['Engagements credited',view.kills],
   ['Rounds fired',view.roundsFired],
   ['Casualties treated',t.treated||0],
   ['Men dragged out',t.dragged||0],
   ['Magazines passed across',t.shared||0],
   ['Bursts survived close',t.blastsSurvived||0],
   ['Longest hit',t.longestShot?Math.round(t.longestShot)+' m':null]
  ]));
  body.append(done);
 }else{
  const s=section('Service');
  s.append(facts([
   ['In service',view.service+' months'],
   ['Operations',view.operations],
   ['Engagements credited',view.kills],
   ['Wounds on his record',view.wounds.length],
   ['Training',pct(view.training)]
  ]));
  body.append(s);
 }

 const skills=section(view.source==='battle'&&view.skillsBefore?'Skills, and what today taught him':'Skills');
 skills.append(skillRows(view));
 body.append(skills);
 /* What he is, under what he has learned (talent.js). */
 const CC=window.CinderCampaign;
 const tal=view.source==='battle'&&window.sim&&sim.talentOf&&view.unit?sim.talentOf(view.unit):
  view.record&&window.CinderTalent&&CC&&CC.portraitKey?CinderTalent.make(CC.portraitKey(view.record)):null;
 if(tal&&window.CinderTalentUI){const ts=section('Talent');ts.append(CinderTalentUI.block(tal,view.skills||(view.record&&view.record.skills)));body.append(ts);}
 /* His body (physique.js): height, weight, build, strength, wind and blood, in the battle he is in. */
 {const SS=window.CinderSim&&CinderSim.Simulation;
  if(view.source==='battle'&&view.unit&&window.sim&&sim.bodyOf&&SS&&SS.bodyDetail){const rows=SS.bodyDetail(sim.bodyOf(view.unit));if(rows.length){const bs=section('Body');bs.append(facts(rows));body.append(bs);}}}

 if(view.quirks&&view.quirks.length){
  const s=section('His own');
  for(const quirk of view.quirks){
   const Sq=typeof Simulation!=="undefined"?Simulation:window.Simulation;
   const info=Sq&&Sq.quirkCatalog&&
    Sq.quirkCatalog.find((x     )=>x.id===(quirk.id||quirk));
   const row=el('div','sc-quirk'+(info&&info.kind==='strength'?' good':''));
   row.append(el('b',null,info?info.label:(quirk.id||quirk)));
   if(info)row.append(el('span',null,info.note));
   if(quirk.fromGrief)row.append(el('em',null,'Since he lost somebody.'));
   s.append(row);
  }
  body.append(s);
 }

 if(view.grief){
  const s=section('Grief');
  s.append(el('p','sc-warn','Grieving for '+view.grief.for+' — '+view.grief.kind+
   (view.grief.permanent?'. It does not look like lifting.':'. Expected to pass.')));
  body.append(s);
 }

 if(view.decorations&&view.decorations.length){
  /* Gallantry and mentions first, with their citations; then service; then the depot's. */
  const ORDER     ={ember:0,gallantry:1,mention:2,citation:2,star:3,wound:4,combat:5,depot:6};
  const list=view.decorations.slice().sort((a     ,b     )=>(ORDER[a.kind||'citation']??9)-(ORDER[b.kind||'citation']??9)||(b.operation||0)-(a.operation||0));
  const s=section('Honours');
  for(const d of list){
   const row=el('div','sc-citation'+(d.kind==='depot'?' depot':''));
   const when=d.operation?'operation '+d.operation:d.week?'depot week '+d.week:'';
   row.append(el('b',null,d.label+(d.clasps?' with '+d.clasps+' clasp'+(d.clasps>1?'s':''):'')+(when?' · '+when:'')+(d.posthumous?' · posthumous':'')));
   row.append(el('span',null,d.text+(d.recommended?' (Recommended for the '+d.recommended+'.)':'')));
   s.append(row);
  }
  body.append(s);
 }

 if(view.wounds&&view.wounds.length||view.injuries&&view.injuries.length||view.injuryRecord&&view.injuryRecord.length){
  const s=section(view.source==='battle'?'What is wrong with him':'Wounds');
  /* Bones, the head, the breath, and whether he is awake (injuries.js) — first, because it is what decides
     what he can still do. */
  for(const line of view.injuries||[]){const row=el('div','sc-wound');row.append(el('b',null,line));s.append(row);}
  for(const line of view.injuryRecord||[]){const row=el('div','sc-wound');row.append(el('span',null,line));s.append(row);}
  for(const w of (view.wounds||[]).slice(-8)){
   const row=el('div','sc-wound');
   row.append(el('b',null,w.region==='brain'?'head':w.region));
   row.append(el('span',null,[
    w.site&&w.site!=='head'?w.site+(w.side?' ('+(w.side==='L'?'left':'right')+')':''):null,
    w.fracture?(w.joint?'joint destroyed':w.shattered?'bone shattered':'bone broken'):null,
    w.amputation?'amputated':null,
    w.vessel?w.vessel+' bleeding':null,
    w.cause,
    w.severity!==undefined?'severity '+(Math.round(w.severity*100)/100):null,
    w.treated?'treated':null
   ].filter(Boolean).join(' · ')));
   s.append(row);
  }
  if(view.vitals)s.append(facts([['Blood',pct(view.vitals.blood)],
   ['Shock',pct(view.vitals.shock)]]));
  body.append(s);
 }

 if(view.bonds&&view.bonds.length){
  const s=section('Would cross open ground for');
  for(const b of view.bonds){
   const row=el('div','sc-bond');
   const name=el('button','sc-link',b.name);
   if(b.id)name.onclick=()=>showCampaign(b.id);
   row.append(name,el('span',null,pct(b.strength)+' · '+(b.state||'').toLowerCase()));
   s.append(row);
  }
  body.append(s);
 }

 card.append(body);
 /* (6.3.1) INSPECT: him on this field, selected, the camera on him and the Field Inspector open (tactical-ui.js); greyed
    with the reason when he is not on it. */
 if(window.CinderCardInspect){
  const ref=view.unit||(view.campaignId||(view.record&&view.record.id)?{campaignId:view.campaignId||view.record.id}:null);
  if(ref){const foot=el('div','sc-foot sc-inspect');const b=CinderCardInspect.button(ref);b.addEventListener('click',()=>{if(!b.disabled)hide();});foot.append(b);card.append(foot);}
 }
 /* BRING HIM IN (bring-in-ui.js): the kinds that fit him, the rest greyed with the reason. */
 if(window.CinderBringInUI&&view.unit&&window.sim&&sim.units&&sim.units.includes(view.unit))card.append(CinderBringInUI.row(view.unit,'sc-foot'));
 /* His file (personnel-ui.js): everything the formation keeps on him, and a drill to put him through. */
 const fileId=view.campaignId||(view.record&&view.record.id);
 if(fileId&&window.CinderPersonnelUI){
  const foot=el('div','sc-foot');
  const b=el('button','sc-link','Personnel file · put him through a drill →');
  b.onclick=()=>{hide();CinderPersonnelUI.open({key:'r:'+fileId});};
  foot.append(b);card.append(foot);
 }
 card.classList.remove('hidden');
}

/* ---- the public way in --------------------------------------------------------------------- */

function showUnit(unit     ){
 showing={kind:'unit',unit};
 const view=fromUnit(unit);lastSig=signature(view);
 render(view);
}
function showCampaign(id     ){
 showing={kind:'campaign',id};
 render(fromCampaign(id));
}
/* A man who is on the field AND on the roster is shown with both halves: the campaign's record
   of him, and what he is doing at this moment. */
function show(what     ){
 if(!what)return;
 if(typeof what==='string')return showCampaign(what);
 if(what.person||what.weapon!==undefined)return showUnit(what);
 if(what.id)return showCampaign(what.id);
}
function hide(){showing=null;card.classList.add('hidden');}

/* A live card follows the man it is showing — redrawn only when something on it has changed, so that it
   is not rebuilt under the reader's pointer (or his scroll position) for nothing. */
let lastSig='';
function signature(view     ){
 try{return JSON.stringify(view,(k,v)=>k==='unit'||k==='person'||k==='campaign'||k==='record'?undefined:typeof v==='number'?Math.round(v*100)/100:v);}
 catch(e){return String(Math.random());}
}
setInterval(()=>{
 if(!showing||card.classList.contains('hidden'))return;
 if(showing.kind==='unit'){
  if(!window.sim||!sim.units.includes(showing.unit))return hide();
  const view=fromUnit(showing.unit),sig=signature(view);
  if(sig===lastSig)return;
  lastSig=sig;render(view);
 }
},700);

addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!card.classList.contains('hidden')){hide();e.stopImmediatePropagation();}
},true);

/* Anywhere a name is written, this turns it into something that opens the card. */
function link(text     ,onclick     ,cls     ){
 const b=el('button','sc-link'+(cls?' '+cls:''),text);
 b.onclick=onclick;
 return b;
}

/* ---- reaching it from the battlefield ---------------------------------------------------------

   A soldier on the ground is a name too. Double-clicking him opens the record, which is the
   one gesture the battlefield had spare — single click selects, right click orders, drag
   selects a group — and it works for anybody either side can see. */
addEventListener('DOMContentLoaded',install);
if(document.readyState!=='loading')install();
function install(){
 const canvas     =document.querySelector('#battlefield');
 if(!canvas||canvas.dataset.cardBound)return;
 canvas.dataset.cardBound='1';
 canvas.addEventListener('dblclick',(e     )=>{
  if(typeof unproject!=='function'||!window.sim)return;
  const world=unproject(e.clientX,e.clientY);
  let best=null,bestD=3.2;
  for(const u of sim.units){
   if(u.editorRemoved)continue;
   if(typeof visible==='function'&&!visible(u)&&!(u.pw&&u.custody===0))continue;
   const d=Math.hypot(u.x-world.x,u.y-world.y);
   if(d<bestD){bestD=d;best=u;}
  }
  if(best){e.preventDefault();showUnit(best);}
 });
 /* And the order hint says so once, because a gesture nobody is told about does not exist. */
 const hint     =document.querySelector('#orderHint');
 if(hint&&!hint.dataset.cardHint){
  hint.dataset.cardHint='1';
  const was=hint.textContent;
  hint.textContent='DOUBLE-CLICK ANY SOLDIER TO OPEN HIS RECORD';
  setTimeout(()=>{if(hint.textContent.startsWith('DOUBLE-CLICK'))hint.textContent=was;},7000);
 }
}

window.CinderSoldierCard={show,showUnit,showCampaign,hide,link,
 visible:()=>!card.classList.contains('hidden')};
})();
