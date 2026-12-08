/* GENERATED from src/campaign-battle.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Putting the campaign's own people, its own sections, its own ammunition and its own enemy
   into a battle, and taking all of it out again.

   The campaign holds records; the simulation holds soldiers. This is the one place that knows
   how to turn each into the other, and it is deliberately the only place, because everywhere
   else that knowledge would have to be duplicated and would eventually disagree with itself.

   Going in, five things cross the boundary:

     THE MEN        Each fielded soldier keeps his name, his service, his skills, his quirks and
                    the scars he already has.
     THE SECTIONS   The company's own order of battle replaces the generator's squads, so the
                    section called BRAVO on the campaign screen is the section called BRAVO on
                    the field, with the same men in it and the cohesion it has earned.
     THE BONDS      Who will cross open ground for whom. This is not a number added to anything;
                    it changes which casualty a man goes to, how far he will go, and what
                    happens to him when that man is killed in front of him.
     THE AMMUNITION What the quartermaster could actually issue. A company that is short
                    deploys short — four magazines instead of seven, no rockets, no bombs for
                    the mortars — and that is the whole of the economy arriving on the field.
     THE ENEMY      How many of them there are on this sector, how well dug in they are, and
                    whether they were expecting us. Their staff decided all of that between
                    operations, and none of it is a difficulty setting.

   Coming out, every fielded man is read back — alive, wounded, captured or dead, what he did,
   what the battle taught him, and who carried him. So is every round that was fired, every
   bomb the battery dropped, everything abandoned on the ground, every prisoner taken and
   everything they said. That record is what `applyOutcome` consumes. */
(function(root){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const baseSetup=P.setup,baseStep=P.step,baseFind=P.findCasualty,baseIncap=P.incapacitate,
      baseSchedule=P.scheduleShell,baseInitAmmo=P.initAmmunition;

/* Which store each weapon eats out of. The simulation counts rounds fired per man; the
   quartermaster counts natures, and this is the map between them. */
/* The store each weapon draws from (4.1: by what it really fires — the M249 is 5.56 in belts, a pistol
   9 mm, a shotgun 12-gauge, a .338 its own; the vehicles' machine guns and grenade launchers their own). */
const NATURE     ={
 m4a1:'r556',carbineSuppressed:'r556',ak74:'r556',ak103:'r556',mp5:'r9',shotgun:'sh12',m9:'r9',
 m249:'link556',m240b:'link762',pkm:'link762',
 m110:'r762',svd:'r762',dmr762:'r762',g3:'r762',sniper338:'r338',amr127:'r127',
 gl40:'gren40',
 launcher:'rocket',rpg7:'rocket',
 falconet30:'cannon30',culverin120:'tank120',m2hb:'r127',mk19:'link40'
};
/* And how much of a basic load each class of man actually carries, so a shortage can be
   expressed as magazines rather than as a multiplier on damage. */
const LOAD_KEY     ={RIFLE:'rifle',SCOUT:'rifle',MEDIC:'rifle',ENGINEER:'rifle',SUPPLY:'rifle',
 BREACHER:'shotgun',MG:'mg',MARKSMAN:'precision',SNIPER:'precision',GRENADIER:'grenade',AT:'rocket'};

/* ---- going in ------------------------------------------------------------------------------- */

/* Which campaign record goes to which unit. With an order of battle this is no longer a sort:
   the sections are the sections, and a man goes to the unit slot his own section owns. */
function assign(campaign     ,units     ,settings     ){
 const C=root.CinderCampaign;
 const orbat=settings&&settings.campaign&&settings.campaign.orbat;
 const pairs       =[],taken=new Set();
 const byId=new Map(campaign.roster.map((s     )=>[s.id,s]));

 if(orbat&&orbat.length){
  /* Sections first. Each campaign section claims one generated squad and fills it with its own
     men; squads the company cannot man are emptied below. */
  const squads=[...new Set(units.map((u     )=>u.squad))];
  orbat.forEach((section     ,i     )=>{
   const key=squads[i];
   if(key===undefined)return;
   const slots=units.filter((u     )=>u.squad===key);
   const men=section.members.map((id     )=>byId.get(id)).filter((s     )=>s&&s.state==='FIT'&&!s.hq);
   /* Role first inside the section, so the man the campaign lists as a machine gunner gets
      the slot that is generated carrying a machine gun. */
   for(const u of slots){
    let pick=men.findIndex((s     )=>!taken.has(s.id)&&s.role===(u.role||u.weapon));
    if(pick<0)pick=men.findIndex((s     )=>!taken.has(s.id));
    if(pick<0)break;
    taken.add(men[pick].id);
    pairs.push([u,men[pick],section]);
   }
  });
 }
 /* A patrol or a raid is the men named for it and nobody else (campaign-weeks.js). */
 if(settings&&settings.campaign&&settings.campaign.onlyOrbat)return pairs;
 // Anybody the sections did not place, into whatever slots are left.
 const pool=C.available(campaign).filter((s     )=>!taken.has(s.id));
 for(const u of units){
  if(pairs.some(([unit])=>unit===u))continue;
  let pick=pool.findIndex((s     )=>!taken.has(s.id)&&s.role===(u.role||u.weapon));
  if(pick<0)pick=pool.findIndex((s     )=>!taken.has(s.id));
  if(pick<0)break;
  taken.add(pool[pick].id);
  pairs.push([u,pool[pick],null]);
 }
 return pairs;
}

P.setup=function(){
 baseSetup.call(this);
 const settings=S.settings||{};
 const campaign=settings.campaignState;
 if(!campaign||!root.CinderCampaign)return;
 const C=root.CinderCampaign;
 this.campaign={state:campaign,fielded:[],settings,
  expenditure:{},helped:new Set(),bonds:settings.campaign?.bonds||{},
  sections:new Map()};

 // The generated order of battle must not create armour the roster no longer owns.
 const armor=this.vehicles.filter((v     )=>v.team===0);
 const allowed=new Set(armor.slice(0,campaign.vehicles));
 this.vehicles=this.vehicles.filter((v     )=>v.team!==0||allowed.has(v));
 this.tank=this.vehicles.find((v     )=>v.team===0)||null;
 /* Theirs too: what their formation has on this front, not whatever the generator put down. Both
    sides used to arrive at the first operation of a campaign with a carrier, a tank and transport
    whatever either of them owned. */
 const theirs=campaign.opfor&&campaign.opfor.vehicles!=null?campaign.opfor.vehicles:null;
 if(theirs!=null){
  const red=this.vehicles.filter((v     )=>v.team===1);
  const keep=new Set(red.slice(0,theirs));
  this.vehicles=this.vehicles.filter((v     )=>v.team!==1||keep.has(v));
 }

 /* The opposition, at the strength the theatre says is on this sector. The generator builds
    both sides to the same number of sections; this is where the enemy's own staff work shows
    up on the field. */
 const opposing=settings.campaign?.opposing;
 if(opposing>0){
  const theirs=[...new Set(this.units.filter((u     )=>u.team===1&&!u.zombie).map((u     )=>u.squad))];
  const surplus=theirs.slice(opposing);
  if(surplus.length){
   const drop=new Set(surplus);
   for(const u of this.units)
    if(u.team===1&&drop.has(u.squad)){u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;}
   this.squads=this.squads.filter((s     )=>!drop.has(s.key));
  }
 }

 const mine=this.units.filter((u     )=>u.team===0&&!u.zombie&&!u.editorRemoved);
 const pairs=assign(campaign,mine,settings);

 /* Anybody the campaign cannot man is not on the field. A company that has lost a third of its
    strength fields two thirds of a company, which is the entire point of keeping a roster. */
 const manned=new Set(pairs.map(([u])=>u));
 for(const u of mine){
  if(manned.has(u))continue;
  u.alive=false;u.dead=false;u.editorRemoved=true;u.unmanned=true;
 }

 const byCampaignId=new Map();
 for(const [u,record,section] of pairs){
  const p=this.ensurePerson(u);
  if(!p)continue;
  p.campaignId=record.id;
  p.name=record.name;
  /* (8 Dec 2026) and his own dice (heart, voice and the rest, keyed by nameKey ?? name) with it: the name this battle's
     made-up man was dealt (factions.ts keeps it as nameKey while the roll of names is on) is not his, and kept, it gave him
     another heart and voice in every battle */
  p.nameKey=undefined;
  /* ...and the rest of what his people call him is his record's, not this battle's draw (Colours 4.4). */
  for(const k of (S.personExtras||[]))if(record[k]!==undefined)p[k]=record[k];else delete p[k];
  /* His face is his, not this battle's (campaign.js portraitKey). */
  if(C.portraitKey)p.portraitKey=C.portraitKey(record);
  p.serviceMonths=record.serviceMonths;
  p.experience=record.serviceMonths<9?'Recruit':record.serviceMonths<30?'Regular'
   :record.serviceMonths<60?'Experienced':'Veteran';
  if(record.skills)p.skills={...record.skills};
  /* Never fielded: he starts where his talent and his service put him (talent.js), not where this
     battle's made-up man happened to be. */
  else if(root.CinderTalent&&C.portraitKey){p.skills=root.CinderTalent.startSkills(root.CinderTalent.make(C.portraitKey(record)),record.training);}
  /* What he knew when he stepped off, kept so that the debrief can say what the afternoon
     taught him. Without this the campaign silently overwrites the before-state with the
     after-state and nobody ever finds out that anybody improved at anything. */
  p.skillsAtStart=p.skills?{...p.skills}:null;
  if(record.quirks)p.quirks=record.quirks.map((q     )=>({...q}));
  if(this.skillAverage)p.training=this.skillAverage(p);
  else p.training=record.training;
  if(record.wounds&&record.wounds.length){
   p.oldWounds=record.wounds.length;
   u.veteranScars=record.wounds.length;
  }
  /* His section, and what it knows. A section that has fought together twelve times comes off
     a casualty faster than one assembled last week, which is the whole of what cohesion is. */
  if(section){
   u.campaignSection=section.key;
   u.cohesion=section.cohesion;
   const squad=this.squads.find((s     )=>s.key===u.squad);
   const style=settings.campaign?.officers?.[section.key];
   if(squad){
    squad.campaignName=section.name;
    squad.cohesion=section.cohesion;
    squad.aggression=clamp((squad.aggression||1)*(.85+section.cohesion*.35),.5,1.7);
    /* The officer. His style is four multipliers on things the planner and the individual
       soldier already read, so what he does shows up in what his section does rather than in
       a number on a panel. */
    if(style){
     squad.officer=style;
     squad.aggression=clamp(squad.aggression*style.aggression,.35,2.1);
     squad.commandStyle=style.label;
    }
   }
   if(style){
    u.officerStyle=style;
    u.commanderId=style.commander;
    if(record.id===style.commander){
     u.isCommander=true;
     u.rank=style.rank||'SGT';
     const p2=this.ensurePerson(u);
     if(p2)p2.commandStyle=style.label;
    }
   }
   this.campaign.sections.set(u.squad,section);
  }
  u.campaignId=record.id;
  byCampaignId.set(record.id,u);
  this.campaign.fielded.push({unit:u.id,id:record.id});
 }

 /* Bonds, resolved from campaign ids to the men actually on this field. A bond to somebody who
    was not fielded does nothing today. */
 for(const [u,record] of pairs){
  const list=this.campaign.bonds[record.id]||[];
  const here=list.map((b     )=>({unit:byCampaignId.get(b.id),strength:b.strength}))
   .filter((b     )=>b.unit).map((b     )=>({id:b.unit.id,strength:b.strength}));
  if(!here.length)continue;
  u.bonds=here;
  const person=this.ensurePerson(u);
  // The existing casualty model already has one buddy. The strongest bond is that buddy.
  const closest=here.sort((a     ,b     )=>b.strength-a.strength)[0];
  if(person&&closest)person.buddyId=closest.id;
 }

 /* What is in the pouches. A short company is short here, on the man, and not as a modifier
    applied somewhere the player cannot see. */
 this.applyCampaignLoads(settings.loads);

 /* Prepared ground. A sector that has been dug in for four operations has been dug in for four
    operations, and the assault has to cross it. */
 this.buildFieldworks(settings.campaign?.defenceLevel??settings.campaign?.fortification??0,
  settings.campaign?.expected,settings.campaign?.defences);

 /* The airborne element, if the company owns an airstrip. Its men are held off the field
    rather than lined up on the start line: they arrive when somebody asks for them. */
 const air=settings.airborne;
 if(air&&air.count>0){
  let held=0;
  for(const u of this.units){
   if(u.team!==0||u.editorRemoved||u.pw||held>=air.count)continue;
   if(!this.campaign.fielded.some((e     )=>e.unit===u.id))continue;
   u.airborneReserve=true;u.editorRemoved=true;u.alive=false;u.dead=false;
   u.intent='Emplaned; waiting for a drop zone';
   held++;
  }
  this.airborne.available=held;
  if(held)this.log('AIRBORNE',held+' men are emplaned. Call for a drop zone when you want them.');
 }

 this.units.forEach((u     ,i     )=>u.id=i);
 /* Now that the roster is on the field — the unmanned taken off it, the section commanders marked
    — the net is started on it, so each section is led from the start by the man the campaign
    made its commander rather than by whoever the generator's net had picked. */
 this.resetCommandNet?.();
 const sector=settings.campaign?.sectorName||root.CinderCampaign.sector(campaign).name;
 this.log('CAMPAIGN','Operation '+(campaign.operation+1)+' — '+sector+'. '+
  pairs.length+' men fielded from a roster of '+
  root.CinderCampaign.strength(campaign).fit+'.'+
  (settings.campaign?.expected?' They were expecting us.':''));
 if(settings.loads&&settings.loads.rifle<.85)
  this.log('QUARTERMASTER','Loads issued short: '+Math.round(settings.loads.rifle*100)+
   '% of a basic load of small-arms ammunition.');
};

/* Fewer magazines, fewer rockets, fewer bombs. This is the economy arriving on the field: not
   a penalty, an absence. */
P.applyCampaignLoads=function(loads     ){
 if(!loads)return;
 for(const u of this.units){
  if(u.team!==0||!u.magazines||u.editorRemoved)continue;
  const key=LOAD_KEY[u.weapon]||'rifle';
  const factor=clamp(loads[key]===undefined?1:loads[key],0,1);
  if(factor>=.999)continue;
  const keep=Math.max(factor>0?1:0,Math.round(u.magazines.length*factor));
  u.magazines=u.magazines.slice(0,keep);
  if(u.spareMagazines)u.spareMagazines=u.spareMagazines.slice(0,Math.round(u.spareMagazines.length*factor));
  if(keep===0){u.rounds=0;u.intent='No ammunition issued';}
  this.syncReserve?.(u);
 }
 /* Pistols: the 9 mm the company could issue. */
 if(loads.pistol!==undefined&&loads.pistol<.999)for(const u of this.units){
  if(u.team!==0||u.editorRemoved||!u.sidearm)continue;
  u.sidearm.reserveRounds=Math.round((u.sidearm.reserveRounds||0)*clamp(loads.pistol,0,1));if(loads.pistol<=0)u.sidearm.rounds=0;
 }
 /* The vehicles' main guns and machine guns: what is in their racks and belts. */
 for(const v of this.vehicles||[]){
  if(v.team!==0||v.editorRemoved)continue;
  const fm=clamp(loads.vehicle===undefined?1:loads.vehicle,0,1),fc=clamp(loads.coax===undefined?1:loads.coax,0,1);
  if(fm<.999&&v.ammo)for(const k in v.ammo)v.ammo[k]=Math.round(v.ammo[k]*fm);
  if(fc<.999)for(const m of (this.ensureMounts?this.ensureMounts(v):v.mounts)||[]){m.reserveRounds=Math.round((m.reserveRounds||0)*fc);if(fc<=0)m.rounds=0;}
 }
 /* Supporting fire is not a package, it is a number of bombs. The battery has what the company
    could send it and no more. */
 if(this.support&&loads.mortarBombs!==undefined){
  const rounds     ={mortar:loads.mortarBombs,gun:loads.gunShells};
  for(const kind of ['mortar','gun']){
   if(!this.support[0]||this.support[0].available[kind]===undefined)continue;
   const cost=root.CinderCampaign.stores.missionCost[kind]||
    (S.supportAssets[kind].effect+S.supportAssets[kind].adjust+1);
   const missions=Math.floor((rounds[kind]||0)/Math.max(1,cost));
   this.support[0].available[kind]=Math.min(this.support[0].available[kind],Math.max(0,missions));
  }
 }
};

/* The defender's work. Sandbags, wire and a trench line across the approach, scaled by how long
   they have had. Placed in front of their base rather than on the objective, because that is
   where a prepared position is. */
/* The defender's work, as the campaign recorded it building it.

   This is where campaign-infrastructure.js arrives on the battlefield: a sector that has had
   four weeks of wire and trenches put into it is four weeks of wire and trenches between the
   company and the objective, and the player watched that happen on the campaign map. Each kind
   of defence is a different obstacle, not a different amount of the same one.

   Placed in front of the defender's base rather than on the objective, because that is where a
   prepared position is — a position is prepared against an approach. */
P.buildFieldworks=function(level     ,expected     ,kinds     ){
 if(!(level>0)&&!kinds)return;
 const team=1;
 const base=this.bases?this.bases[team]:this.map.w-8;
 const toward=base<this.map.w/2?1:-1;
 const line=(depth     ,width     ,height     ,material     ,hp     ,count     ,fixture     )=>{
  for(let i=0;i<count;i++){
   const along=(i/Math.max(1,count-1))*(this.map.h-16)+8;
   const x=clamp(base-toward*depth,4,this.map.w-4);
   const y=clamp(along+(this.random()-.5)*3,4,this.map.h-4);
   if(this.blocked(x,y,Math.max(1.2,width*.5)))continue;
   const o=this.object(x,y,width,1.1,height,material,hp);
   o.fixture=fixture;o.team=team;
  }
 };
 const have=kinds||{};
 const described=[];

 /* Trenches: a dug line, low and long, that a man can fight from and cannot be seen over. */
 const trench=have.trench??Math.round(level*2);
 if(trench>0){
  for(let belt=0;belt<trench;belt++)
   line(11+belt*8,4.2,.95,'sand',420,7-belt,'trench');
  described.push(trench+' belt'+(trench>1?'s':'')+' of trench');
 }
 /* Strongpoints: concrete, few, and they do not fall down. */
 const bunkers=have.bunker??(level>.6?1:0);
 if(bunkers>0){
  for(let i=0;i<bunkers*2;i++){
   const x=clamp(base-toward*(14+i*9),4,this.map.w-4);
   const y=clamp(this.map.h*(.3+.4*(i%2))+(this.random()-.5)*8,5,this.map.h-5);
   if(this.blocked(x,y,2.4))continue;
   const o=this.object(x,y,3.4,3.4,2.3,'concrete',1400);
   o.fixture='bunker';o.team=team;
  }
  described.push(bunkers+' strongpoint'+(bunkers>1?'s':''));
 }
 /* Wire: belts of concertina across the approach (mines.js), each with the defender's own gap in
    it. A zone that slows is the fallback when the mine and wire model is not loaded. */
 const wire=have.wire??(level>.5?1:0);
 if(wire>0&&this.layWireBelt){
  for(let belt=0;belt<wire;belt++){
   const x=clamp(base-toward*(20+belt*6),5,this.map.w-5);
   this.layWireBelt(team,x,6,x,this.map.h-6,[.2+this.random()*.6]);
  }
  described.push(wire+' belt'+(wire>1?'s':'')+' of wire');
 }else if(wire>0&&this.zones){
  for(let belt=0;belt<wire;belt++)
   for(let i=0;i<5;i++)
    this.zones.push({type:'wire',
     x:clamp(base-toward*(20+belt*6),5,this.map.w-5),
     y:clamp(8+(this.map.h-16)*(i/4),5,this.map.h-5),r:8});
  described.push(wire+' belt'+(wire>1?'s':'')+' of wire');
 }
 /* Minefields: real mines in marked fields in front of the wire, laid by the defender and known to
    him (mines.js). The attacker knows what his intelligence gave him and what he finds. */
 const mines=have.mines||0;
 if(mines>0&&this.layMinefield){
  for(let i=0;i<mines;i++){
   const span=(this.map.h-16)/Math.max(1,mines);
   this.layMinefield(team,{x:clamp(base-toward*(28+(i%2)*9),6,this.map.w-6),y:clamp(8+span*(i+.5),8,this.map.h-8),
    angle:Math.PI/2,length:Math.min(span*1.1,60),depth:10,marked:true,mix:{AP:.6,APB:.3,AT:.1}});
  }
  /* What the staff's intelligence had on them (campaign-ops.js): known fields are on the map before the start line. */
  if(S.settings?.campaign?.minesKnown)for(const f of this.minefields)if(f.team===team)f.known[1-team]=true;
  described.push(mines+' recorded minefield'+(mines>1?'s':''));
 }else if(mines>0&&this.zones){
  for(let i=0;i<mines*4;i++)
   this.zones.push({type:'wire',mined:true,
    x:clamp(base-toward*(26+i%2*7),5,this.map.w-5),
    y:clamp(10+(this.map.h-20)*((i%4)/3),5,this.map.h-5),r:9});
  described.push(mines+' recorded minefield'+(mines>1?'s':''));
 }
 /* Sandbagged fire positions for whatever level there is and no named kind. */
 const emplacements=Math.round(level*8)+(expected?4:0);
 line(9,3.2,1.05+level*.4,'sand',300+level*280,emplacements,'fieldwork');

 this.rebuildSpatial?.();
 this.log('GROUND',(described.length?'The position has '+described.join(', ')+'. ':
  'The position has been dug in. ')+
  (expected?'They are stood to and waiting for us.':'They do not appear to be expecting us.'));
};

/* ---- what an officer's style looks like on the ground -------------------------------------------

   Four levers, each of them something the simulation already does, pushed in the direction the
   man commanding the section prefers. None of them is a bonus: a deliberate officer's section
   fights further out and is slower to take ground, and that is worse in some operations and
   better in others.

   The fifth thing is the one that makes an officer a person rather than a modifier: when he is
   hit, his section stops for as long as it takes somebody else to realise he is not giving
   orders any more. */

const baseStandoff=P.engagementStandoff;
P.engagementStandoff=function(u     ){
 const base=baseStandoff.call(this,u);
 if(!this.campaign||!u||!u.officerStyle)return base;
 return base*u.officerStyle.standoff;
};

const baseAssign=P.assignTactical;
if(baseAssign)P.assignTactical=function(u     ,goal     ,intent     ){
 const result=baseAssign.call(this,u,goal,intent);
 if(!this.campaign||!u||!u.officerStyle)return result;
 /* How long a plan is allowed to run before it is reconsidered. A deliberate officer commits
    and stays committed; an impetuous one changes his mind, which is sometimes exactly right. */
 if(u.commitUntil>this.time)
  u.commitUntil=this.time+(u.commitUntil-this.time)*u.officerStyle.commit;
 return result;
};

/* Casualties. What a section does when one of its own goes down is the clearest thing a
   commander decides, and the three answers are press, hold, and get everybody down. */
const baseIncapForOfficers=P.incapacitate;
P.incapacitate=function(u     ,dead     ,reason     ){
 const wasCommander=u&&u.isCommander&&!u.dead;
 const result=baseIncapForOfficers.call(this,u,dead,reason);
 if(!this.campaign||!u||!u.alive===false&&!u.incapacitated)return result;

 if(wasCommander&&(u.dead||u.incapacitated)){
  /* His section stops. Somebody has to notice, work out who is next, and start giving orders,
     and that takes between eight and twenty-six seconds during which nobody is commanding
     anything. It is the most expensive twenty seconds in the operation. */
  const model=root.CinderCampaign?.officerModel;
  const span=model?model.handoverSeconds:[8,26];
  const pause=span[0]+this.random()*(span[1]-span[0]);
  const name=this.ensurePerson?.(u)?.name||'The section commander';
  for(const v of this.units){
   if(!v.alive||v.squad!==u.squad||v.pw)continue;
   v.commitUntil=0;
   v.handoverUntil=this.time+pause;
   v.intent='No orders: '+name+' is down';
   v.suppression=clamp((v.suppression||0)+.25,0,1);
  }
  this.log('COMMAND',name+' is down. '+u.squad+' has nobody giving it orders.');
  this.commandEvent?.(u.team,'CONTACT','SUNRAY IS DOWN. WAIT OUT.');
  /* The next man takes it. Seniority is the campaign's business; on the field it is whoever
     is left and nearest. */
  const next=this.units.filter((v     )=>v.alive&&v.squad===u.squad&&!v.pw&&v!==u)
   .sort((a     ,b     )=>(b.person?.serviceMonths||0)-(a.person?.serviceMonths||0))[0];
  if(next){
   next.isCommander=true;
   next.officerStyle=u.officerStyle;
   this.log('COMMAND',(this.ensurePerson?.(next)?.name||'Somebody')+' has taken the section.');
  }
  u.isCommander=false;
  return result;
 }

 // An ordinary casualty, and what his section's officer does about it.
 if(!u.dead&&!u.incapacitated)return result;
 for(const v of this.units){
  if(!v.alive||v.squad!==u.squad||v.pw||!v.officerStyle)continue;
  if(dist(v,u)>45)continue;
  const press=v.officerStyle.pressOnCasualty;
  if(press>1.05){
   /* Press. He does not let the section go to ground, and the men who were about to are put
      back on their feet — which takes more of them and takes the position. */
   v.suppression=Math.max(0,(v.suppression||0)-(press-1)*.5);
   if((this.postureWant?this.postureWant(v):v.posture)==='prone'&&!v.path.length)v.posture='crouch';
  }else if(press<.95){
   /* Consolidate. Everybody down, nobody moves, and the section stops being shot at. */
   v.posture='prone';
   v.path=[];
   v.commitUntil=0;
  }
 }
 return result;
};

/* His presence is worth something to the men who can see him. This is the one place a style is
   allowed to touch morale, and it is a resistance rather than a bonus: an inspiring officer's
   section does not break, and when he goes down it has further to fall. */
const baseStepForOfficers=P.step;
P.step=function(dt     ){
 baseStepForOfficers.call(this,dt);
 if(!this.campaign||this.result||this.tick%15!==0)return;
 for(const u of this.units){
  if(!u.alive||!u.officerStyle||u.pw)continue;
  if(u.handoverUntil&&this.time<u.handoverUntil){u.path=[];continue;}
  const rally=u.officerStyle.rally;
  if(rally<=1)continue;
  const commander=this.units.find((v     )=>v.alive&&v.isCommander&&v.squad===u.squad&&!v.pw);
  if(!commander||dist(u,commander)>50||!this.sight(u,commander))continue;
  u.morale=clamp((u.morale??1)+(rally-1)*.02,0,1);
  u.suppression=Math.max(0,(u.suppression||0)-(rally-1)*.012);
 }
};

/* ---- bonds, as behaviour --------------------------------------------------------------------- */

/* Whose casualty somebody is prepared to get killed for. The base model scores bleeding,
   incapacitation, a single nominated buddy and distance; this adds the rest of the section's
   bonds to that score and, for a deep one, removes the sensible refusal to cross open ground —
   which is the point. Men do that, and it is why so many of them are killed doing it. */
P.findCasualty=function(u     ){
 const base=baseFind.call(this,u);
 if(!this.campaign||!u.bonds||!u.bonds.length)return base;
 let best=base,score=base?-Infinity:0;
 for(const bond of u.bonds){
  const v=this.unitById(bond.id);
  if(!v||v.dead||!v.vitals||v===u)continue;
  if(v.draggedBy!==undefined&&v.draggedBy!==null)continue;
  if(!v.incapacitated&&!(v.vitals.bleed>.0009))continue;
  if(this.units.some((w     )=>w!==u&&w.alive&&w.treating===v.id))continue;
  const d=dist(u,v);
  if(d>46)continue;
  const s=bond.strength*30+(v.incapacitated?10:0)-d*.25;
  if(s>score){score=s;best=v;}
 }
 return best;
};

/* What it does to him when it is one of them. The base model takes a flat slice of morale off
   everybody nearby; this makes the man who was bonded to him stop for a moment and hit him
   much harder, which is what a section looks like when it loses somebody. */
P.incapacitate=function(u     ,dead     ,reason     ){
 const was=u.dead;
 const result=baseIncap.call(this,u,dead,reason);
 if(!this.campaign||was||!u.dead)return result;
 for(const v of this.units){
  if(!v.alive||v===u||!v.bonds)continue;
  const bond=v.bonds.find((b     )=>b.id===u.id);
  if(!bond)continue;
  const saw=dist(v,u)<40&&this.sight(v,u);
  if(!saw)continue;
  v.morale=Math.max(.05,(v.morale??1)-bond.strength*.45);
  v.reactionUntil=Math.max(v.reactionUntil||0,this.time+.6+bond.strength*1.2);
  v.suppression=clamp((v.suppression||0)+bond.strength*.3,0,1);
  v.intent='Watched '+(this.ensurePerson?.(u)?.name||'a friend')+' go down';
  /* Cohesion is what stops that turning into a section coming apart: a section that has been
     doing this together for a year absorbs it faster. */
  if(v.cohesion)v.reactionUntil-=v.cohesion*.8;
 }
 return result;
};

/* ---- counting what each man did ------------------------------------------------------------------

   Everything below is a counter on the man rather than a total on the operation, because the
   debrief is about people. Each one wraps a function the simulation already calls, so a counter
   cannot drift away from the thing it is counting. */

const baseApplyCare=P.applyCare,baseBeginDrag=P.beginDrag,baseCrossLevel=P.crossLevel;
function tally(u     ,field     ,n      ){
 if(!u)return;
 u.tally??={treated:0,dragged:0,shared:0,blastsSurvived:0,longestShot:0};
 u.tally[field]=(u.tally[field]||0)+(n===undefined?1:n);
}
function record(u     ,field     ,value     ){
 if(!u)return;
 u.tally??={treated:0,dragged:0,shared:0,blastsSurvived:0,longestShot:0};
 if(value>(u.tally[field]||0))u.tally[field]=value;
}

if(baseApplyCare)P.applyCare=function(patient     ,tier     ,wound     ){
 const result=baseApplyCare.call(this,patient,tier,wound);
 if(this.campaign&&tier!=='self'&&tier!=='selfTourniquet'){
  const helper=this.units.find((u     )=>u.alive&&u.treating===patient.id);
  tally(helper,'treated');
 }
 return result;
};
if(baseBeginDrag)P.beginDrag=function(u     ,patient     ){
 const started=baseBeginDrag.call(this,u,patient);
 /* Each man he went out for, once (Honours 2.8): a drag that stops for fire and starts again is the
    same man, and counting the starts had one rifleman bringing twenty-two men in. */
 if(started&&this.campaign&&u&&patient){u.dragIds??=[];if(!u.dragIds.includes(patient.id)){u.dragIds.push(patient.id);tally(u,'dragged');}}
 return started;
};
if(baseCrossLevel)P.crossLevel=function(giver     ,taker     ,limit     ){
 const given=baseCrossLevel.call(this,giver,taker,limit);
 if(given&&this.campaign)tally(giver,'shared',typeof given==='number'?given:1);
 return given;
};

/* How close a man was to a burst and got up again, and how far his longest hit was. Both come
   off things the simulation computes anyway. */
const baseApplyBlastBody=P.applyBlastBody;
if(baseApplyBlastBody)P.applyBlastBody=function(u     ,p     ,e     ,wasDead     ){
 const result=baseApplyBlastBody.call(this,u,p,e,wasDead);
 if(this.campaign&&!wasDead&&!u.dead&&e&&e.overpressure>25)tally(u,'blastsSurvived');
 return result;
};
const baseApplyHit=P.applyProjectileHit;
if(baseApplyHit)P.applyProjectileHit=function(u     ,p     ){
 if(this.campaign&&p&&p.owner!=null){
  const shooter=this.entity(p.owner);
  if(shooter&&shooter.team!==u.team&&!shooter.vehicle)
   record(shooter,'longestShot',dist(shooter,u));
 }
 return baseApplyHit.call(this,u,p);
};

/* ---- counting what was used -------------------------------------------------------------------- */

P.scheduleShell=function(mission     ,point     ,scale     ){
 const tof=baseSchedule.call(this,mission,point,scale);
 if(this.campaign&&mission.team===0){
  const key=mission.kind==='gun'?'gun122':mission.kind==='mortar'?'mort81':null;
  if(key)this.campaign.expenditure[key]=(this.campaign.expenditure[key]||0)+1;
 }
 return tof;
};

/* ---- culmination -----------------------------------------------------------------------------

   An attack does not go on until one side is destroyed. It CULMINATES: at some point the
   attacking force has taken enough casualties that it can no longer generate the combat power
   to go forward, and whatever it is holding at that moment is what it has taken. The existing
   break-off rule in reorganisation.js only fires for a force that is LOSING — a formation that
   is winning presses on through anything — which is correct for a skirmish and ruinous for a
   campaign, because it meant a company won its first operation with forty-five per cent of its
   establishment dead and had nothing left to fight the second with.

   So a campaign operation carries a second, lower threshold that applies whether or not the
   company is winning. A quarter of the men it put on the ground is inside the band ordinarily
   quoted for a sub-unit being combat-ineffective; that is a planning convention rather than a
   measurement, and it is used here as one. What it buys is a campaign in which a costly
   victory is a victory you can still exploit, and one that lasts more than two afternoons. */
/* `after` is how long into an operation the rule starts looking. It was two minutes, and
   operations in this simulation are routinely DECIDED inside ninety seconds — so the rule that
   was supposed to stop a company being destroyed could not fire until after it had been. A
   company that has lost a quarter of its men in the first minute has walked into something,
   and that is exactly when somebody should be saying so. */
const CULMINATE={losses:.24,after:45,confirmFor:10,pursuit:25,selfDefence:16};
S.culminationModel=CULMINATE;

P.campaignLosses=function(){
 if(!this.campaign.startedWith)
  this.campaign.startedWith=this.campaign.fielded.length||1;
 /* A man riding in a vehicle is standing: he is a seat away from the ground, not a casualty. */
 const standing=this.campaign.fielded.filter((entry     )=>{
  const u=this.unitById(entry.unit);
  return u&&!u.pw&&(u.alive&&!u.editorRemoved||!!(this.embarked&&this.embarked(u)));
 }).length;
 return 1-standing/this.campaign.startedWith;
};

/* The same threshold, applied after the decision. This is where it matters most: an operation
   in this simulation is usually decided inside two minutes and then spends six more in the
   aftermath, and a company that keeps pushing out through that loses far more men after the
   result than before it — fourteen of twenty deaths in one measured operation happened between
   the decision and the end. A formation that has culminated stops offensive action. It holds
   what it is standing on, defends itself at close range, and gets its casualties out. */
P.checkCulminatedAftermath=function(){
 const a=this.aftermath;
 if(!a||a.done||this.campaign.brokeOff)return;
 const lost=this.campaignLosses();
 if(lost<CULMINATE.losses)return;
 this.campaign.brokeOff=true;
 const beaten=a.loser===0;
 if(beaten){
  /* We are the ones leaving, and the difference between leaving quickly and leaving in good
     order is the difference between a company that fights again and a company that is
     captured piecemeal on the way out. An operation that ended with twenty dead and eleven
     taken prisoner out of thirty-seven lost nearly all of them during the withdrawal, walking.
     A beaten company at this point runs, and it does not stop to shoot at anything that is not
     immediately on top of it. */
  for(const u of this.units){
   if(u.team!==0||!u.alive||u.pw)continue;
   u.paceOrder='run';
   u.roe='hold';
   u.commitUntil=0;
   if(u.escortDuty||u.guardDuty!=null)continue;
   u.intent='Breaking clean: getting off the ground';
  }
  /* And the phase does not run to its cap. Everything after the men are moving is the enemy
     shooting at their backs. */
  a.since=Math.min(a.since,this.time-S.aftermathModel.maxPhase*.55);
  this.log('CULMINATION','The company has lost '+Math.round(lost*100)+
   '% of the men it put on the ground. Break clean and get off the ground.');
  this.commandEvent?.(0,'ORDER','BREAK CLEAN. RUN. DO NOT STOP TO FIGHT, OUT');
  return;
 }
 if(a.phase!=='CONSOLIDATING'){a.phase='CONSOLIDATING';a.since=this.time;a.quietSince=null;}
 for(const u of this.units){
  if(u.team!==0||!u.alive||u.pw||u.escortDuty||u.guardDuty!=null)continue;
  u.roe='hold';u.path=[];u.intent='Consolidating: no further offensive action';
 }
 this.log('CULMINATION','The company has lost '+Math.round(lost*100)+
  '% of the men it put on the ground. No further advance; hold what we have and clear the casualties.');
 this.commandEvent?.(0,'ORDER','NO FURTHER ADVANCE. HOLD WHERE YOU ARE, CLEAR YOUR CASUALTIES, OUT');
};

/* A company does not pursue.

   This is the largest single change to what a campaign operation costs, and it is a doctrinal
   point rather than a tuning one. The aftermath's own fire discipline hands the winning side a
   45 m engagement reach and pushes its sections 34 m out past the objective, which together
   are a pursuit — and a pursuit is the most expensive thing an infantry company can do. In one
   measured operation fourteen of twenty deaths on the WINNING side happened between the
   decision and the end of the aftermath, against an enemy that was already leaving.

   A company whose losses are permanent does not do that. It takes the ground, lets the beaten
   force go, and gets its own casualties out — which is both what a formation with no
   replacements behind it would do and what makes a campaign last more than three afternoons.
   It still defends itself, and it still engages anybody who has not left. */
const baseDiscipline=P.aftermathFireDiscipline;
P.aftermathFireDiscipline=function(){
 baseDiscipline.call(this);
 if(!this.campaign)return;
 const broken=this.campaign.brokeOff;
 const reach=broken?CULMINATE.selfDefence:CULMINATE.pursuit;
 for(const u of this.units){
  if(u.team!==0||!u.alive||u.zombie||u.pw)continue;
  const worth=this.units.some((v     )=>{
   if(!v.alive||v.team===0||v.zombie||v.pw)return false;
   const d=dist(u,v);
   if(d>reach)return false;
   // Somebody walking away is not a target at any range we are prepared to chase him to.
   return !v.withdrawing||d<CULMINATE.selfDefence;
  });
  u.roe=worth?'free':'hold';
 }
};

/* The withdrawal's own pace rule is a good one — running two hundred metres in webbing to a
   place nobody is shooting at is how you arrive unable to fight — and it is applied every step,
   which means a single order to run is overwritten on the next frame. A company that has
   culminated is a special case of the rule rather than an exception to it: everybody is in
   contact, because the thing they are withdrawing from is following them. */
const baseBreak=P.runBreakContact;
P.runBreakContact=function(dt     ){
 const done=baseBreak.call(this,dt);
 if(this.campaign&&this.campaign.brokeOff&&this.aftermath&&this.aftermath.loser===0){
  for(const u of this.units){
   if(u.team!==0||!u.alive||u.pw||u.dragging!=null)continue;
   u.paceOrder='run';
  }
 }
 return done;
};

P.checkCulmination=function(){
 if(!this.campaign)return;
 if(this.aftermath)return this.checkCulminatedAftermath();
 if(this.result||this.decided)return;
 if(this.time<CULMINATE.after)return;
 const lost=this.campaignLosses();
 if(lost<CULMINATE.losses){this.campaign.culminatingSince=null;return;}
 if(this.campaign.culminatingSince==null){this.campaign.culminatingSince=this.time;return;}
 if(this.time-this.campaign.culminatingSince<CULMINATE.confirmFor)return;
 /* What we are standing on when we stop is what we have taken. If the objective condition has
    already been met the operation is a victory that happens to have been expensive; if it has
    not, the ground is not ours and the attack has failed. */
 const held=(this.sectors||[]).filter((p     )=>p.owner===0).length;
 const theirs=(this.sectors||[]).filter((p     )=>p.owner===1).length;
 this.result=held>theirs?'VICTORY':held===theirs&&held>0?'DRAW':'DEFEAT';
 this.endReason='The company has lost '+Math.round(lost*100)+
  '% of the men it put on the ground and can go no further';
 this.log('CULMINATION',this.endReason+'. '+
  (this.result==='VICTORY'?'The ground is held.':'The attack has failed.'));
 this.commandEvent?.(0,'ORDER','WE ARE FINISHED HERE. CONSOLIDATE ON WHAT WE HOLD, OUT');
 /* A result declared here is declared AFTER the aftermath's own step hook has run for this
    frame, so it has to hand itself over — otherwise the operation ends flat, with no
    withdrawal, no casualty evacuation and no prisoners, which is precisely the case the
    aftermath exists for. */
 this.beginAftermath?.();
};

P.step=function(dt     ){
 baseStep.call(this,dt);
 if(!this.campaign)return;
 this.checkCulmination();
 /* Who carried whom. Sampled rather than hooked, because there are four separate ways one man
    can help another in this simulation and they do not share an entry point. */
 if(this.tick%30!==0)return;
 for(const u of this.units){
  if(!u.alive||u.team!==0||!u.campaignId)continue;
  for(const field of ['treating','dragging']){
   const id=u[field];
   if(id==null)continue;
   const other=this.unitById(id);
   if(!other||!other.campaignId||other.campaignId===u.campaignId)continue;
   this.campaign.helped.add(u.campaignId+'>'+other.campaignId);
  }
 }
};

/* ---- reading them back -------------------------------------------------------------------- */

/* How badly hurt he is, in the campaign's three tiers rather than in the medical model's
   twenty numbers. The distinction that matters is how long he is out, so that is what it is
   measured on: an untreated arterial wound or a torso hit is critical however it presents, a
   man who was knocked down and stabilised is serious, and everything else is light. */
P.campaignSeverity=function(u     ){
 if(!u.wounds||!u.wounds.length)return null;
 const worst=u.wounds.reduce((a     ,w     )=>w.severity>(a?.severity||0)?w:a,null);
 const torso=u.wounds.some((w     )=>['chest','abdomen','brain'].includes(w.region)&&w.severity>.35);
 const arterial=u.wounds.some((w     )=>w.vessel==='arterial'&&w.control<1);
 if(torso||arterial||(u.vitals&&u.vitals.blood<.55))return 'critical';
 if(u.incapacitated||(worst&&worst.severity>.4))return 'serious';
 return 'light';
};

/* Everything the company fired, lost or brought home. Rounds are counted off the men, not
   estimated: every shot in this simulation goes through one place and increments one counter,
   and this reads that counter. */
P.campaignExpenditure=function(){
 const used={...this.campaign.expenditure};
 const abandoned={};
 const add=(bag     ,key     ,n     )=>{if(key&&n>0)bag[key]=(bag[key]||0)+n;};
 for(const entry of this.campaign.fielded){
  const u=this.unitById(entry.unit);
  if(!u)continue;
  const p=this.ensurePerson?.(u);
  const key=NATURE[u.weaponId]||'r556';
  add(used,key,Math.round(p?.roundsFired||0));
  /* What he was still carrying. If he walked off the field it comes home; if he did not, it is
     on the ground where he fell or in somebody else's hands. */
  const carried=(u.rounds||0)+(u.reserveRounds||0);
  if(u.dead||u.prisoner)add(abandoned,key,Math.round(carried));
 }
 for(const v of this.vehicles||[]){
  if(v.team!==0)continue;
  const key=NATURE[v.weaponId];
  const fired=Math.max(0,(v.roundsFired||0));
  add(used,key,Math.round(fired));
  /* Fuel, at a plain consumption rate for the time it was running. A tank at tactical idle
     and short moves is of the order of 240 litres an hour and a carrier a quarter of that;
     these are litres per SECOND, which is what `this.time` is in. */
  add(used,'fuel',Math.round(this.time*(v.vehicleClass==='tank'?.067:.017)));
  if(v.knockedOut||v.destroyed||v.hp<=0){
   add(abandoned,key,Math.round((v.reserveRounds||0)));
   add(abandoned,'parts',1);
  }
 }
 // Medical stores: one dressing per wound treated, and a set of fluids per serious casualty.
 const treated=this.casualtyStats?.treated||0;
 add(used,'dressing',treated);
 add(used,'splint',Math.round(treated*.4));
 add(used,'plasma',this.evacuated||0);
 add(used,'rations',this.campaign.fielded.length*Math.max(1,Math.round(this.time/3600)));
 return{used,abandoned};
};

P.campaignOutcome=function(){
 if(!this.campaign)return null;
 const soldiers=[];
 for(const entry of this.campaign.fielded){
  const u=this.unitById(entry.unit);
  if(!u)continue;
  const p=this.ensurePerson(u);
  const severity=this.campaignSeverity(u);
  /* A man who walked off the field, was lifted out by the helicopter, or was collected by the
     other side is not dead — those are three different endings and the roster keeps them
     apart. Only `dead` is dead. */
  const state=u.dead?'DEAD':u.prisoner||u.surrendered?'CAPTURED':severity?'WOUNDED':'FIT';
  const tallies=u.tally||{};
  soldiers.push({
   id:entry.id,
   state,severity,
   kills:u.kills||0,
   /* What the debrief reads. Every one of these is a counter the simulation kept for its own
      reasons; none of them is scored or weighted here. */
   rounds:Math.round(p?.roundsFired||0),
   treated:tallies.treated||0,
   dragged:tallies.dragged||0,
   shared:tallies.shared||0,
   blastsSurvived:tallies.blastsSurvived||0,
   longestShot:tallies.longestShot||0,
   lastStand:!!u.lastStand,
   skills:p&&p.skills?{...p.skills}:null,
   skillsBefore:p&&p.skillsAtStart?{...p.skillsAtStart}:null,
   quirks:p&&p.quirks?p.quirks.map((q     )=>({...q})):null,
   /* ...and where, and what it broke (Injuries 5.0): the bleeding inside a broken bone is the bone's, not a
      wound of its own. */
   wounds:(u.wounds||[]).filter((w     )=>!w.internal).map((w     )=>{const r     ={region:w.region,severity:Math.round(w.severity*100)/100,
    cause:w.cause,vessel:w.vessel};
    if(w.site&&w.site!=='head')r.site=w.site;if(w.side)r.side=w.side;if(w.fracture)r.fracture=w.fracture;
    if(w.joint)r.joint=true;if(w.amputation)r.amputation=true;return r;}),
   lifted:!!u.lifted,
   /* A man a detachment went in and got. He is not lost, and the reason he usually comes back
      as a serious casualty rather than a critical one is not a flag — it is that somebody put
      a tourniquet on him where he lay, and `campaignSeverity` reads the wound records. */
   extracted:!!u.extracted,
   extraction:u.extracted?(this.extraction?.history||[]).find((h     )=>h.result==='RECOVERED'&&
    h.casualty===(this.ensurePerson?.(u)?.name))||null:null,
   withdrew:!!u.withdrawnOff,
   /* Dead, and his body brought off by the detachment that went for him (Hunters 4.2). */
   bodyRecovered:!!u.bodyRecovered
  });
 }
 const vehiclesLost=(this.vehicles||[]).filter((v     )=>v.team===0&&(v.knockedOut||v.destroyed||v.hp<=0)).length;
 const enemyVehiclesLost=(this.vehicles||[]).filter((v     )=>v.team===1&&(v.knockedOut||v.destroyed||v.hp<=0)).length;
 const {used,abandoned}=this.campaignExpenditure();

 /* What the prisoners produced. prisoners.js physically walked them back and questioned them;
    this is the campaign reading the results of that rather than being told a number. */
 const pw=this.prisonerState;
 const taken=pw?pw.captured[0]:0;
 const interrogations=pw?pw.processed[0]:0;
 const spoils=pw&&pw.spoils?pw.spoils[0]||0:0;

 const opposing=this.units.filter((u     )=>u.team===1&&!u.zombie&&!u.unmanned);
 return{
  result:this.result||'DRAW',
  note:this.endReason||'',
  soldiers,vehiclesLost,enemyVehiclesLost,
  seconds:Math.round(this.time),
  evacuated:this.evacuated||0,
  withdrawn:(this.withdrawn||[0,0])[0]||0,
  expenditure:used,
  abandoned,
  /* Captured small arms and ammunition are not issued to our own men — the natures do not fit
     our weapons — they are salvaged. What comes back is brass and credit. */
  captured:{steel:Math.round(spoils*.012)},
  salvageCredit:Math.round(spoils*.06+taken*35),
  prisonersTaken:taken,
  interrogations,
  prisonerIntelligence:(pw?pw.intelligence:[]).filter((i     )=>i.team===0).slice(0,12),
  enemyKilled:opposing.filter((u     )=>u.dead).length,
  enemyCaptured:taken,
  helped:[...this.campaign.helped].map(entry=>entry.split('>'))
 };
};

/* ---- the rounds, counted off the men (Air & Home Front 4.1) -------------------------------------

   The counters this file read — a man's "rounds fired" and a vehicle's — booked a pistol's rounds as
   rifle rounds (the man's whole tally went to his main weapon's nature) and never counted a vehicle at
   all: nothing ever incremented its tally, so the company's tank rounds and 30 mm never came off the
   store. Now the count is what was in his pouches and the vehicle's racks when the battle began, against
   what is there at the end, nature by nature: his rifle's magazines, his pistol's, a grenadier's
   grenades, a tank's 120 mm, the belts of its coaxial and roof guns. What a man killed or captured still
   had is left on the field. */
const COUNTED=new Set(['r556','link556','link762','r762','r338','sh12','r9','gren40','rocket','cannon30','tank120','r127','link40']);
function carriedNow(u     ){
 const mags=(u.magazines||[]).reduce((n     ,m     )=>n+(m.rounds||0),0)+(u.spareMagazines||[]).reduce((n     ,m     )=>n+(m.rounds||0),0);
 const sec=u.activeSlot==='secondary';
 const mainId=sec?(u.primaryWeapon&&u.primaryWeapon.weaponId):u.weaponId;
 const main=sec?(u.primaryWeapon?u.primaryWeapon.rounds||0:0)+mags:(u.rounds||0)+(u.magazines?mags:(u.reserveRounds||0));
 const r9=sec?(u.rounds||0)+(u.reserveRounds||0):u.sidearm?(u.sidearm.rounds||0)+(u.sidearm.reserveRounds||0):0;
 return{n:NATURE[mainId]||'r556',main,r9};
}
function vehicleNow(sim     ,v     ){
 let main=0;for(const k in v.ammo||{})main+=v.ammo[k]||0;main+=v.rounds||0;
 const mounts=((sim.ensureMounts?sim.ensureMounts(v):v.mounts)||[]).map((m     )=>({n:NATURE[m.mountGun||m.weaponId]||'link762',r:(m.rounds||0)+(m.reserveRounds||0)}));
 return{n:NATURE[v.weaponId]||(v.vehicleClass==='tank'?'tank120':'cannon30'),main,mounts};
}
/* What everybody stepped off with, taken once the last of the loads has been issued: on the first step. */
const baseStepCount=P.step;
P.step=function(dt     ){
 if(this.campaign&&!this.campaign.issuedRounds){
  const men=[],vehicles=[];
  for(const entry of this.campaign.fielded){const u=this.unitById(entry.unit);if(u)men.push({unit:entry.unit,...carriedNow(u)});}
  for(const v of this.vehicles||[])if(v.team===0&&!v.editorRemoved)vehicles.push({id:v.id,...vehicleNow(this,v)});
  this.campaign.issuedRounds={men,vehicles};
 }
 return baseStepCount.call(this,dt);
};
const baseExpenditure=P.campaignExpenditure;
P.campaignExpenditure=function(){
 const out=baseExpenditure.call(this);
 const I=this.campaign&&this.campaign.issuedRounds;
 if(!I)return out;
 for(const k of COUNTED){delete out.used[k];delete out.abandoned[k];}
 const add=(bag     ,key     ,n     )=>{if(key&&n>0)bag[key]=(bag[key]||0)+Math.round(n);};
 for(const m of I.men){
  const u=this.unitById(m.unit);if(!u)continue;
  const now=carriedNow(u),gone=u.dead||u.prisoner;
  add(out.used,m.n,m.main-now.main);
  add(out.used,'r9',m.r9-now.r9);
  if(gone){add(out.abandoned,m.n,now.main);add(out.abandoned,'r9',now.r9);}
 }
 for(const s of I.vehicles){
  const v=(this.vehicles||[]).find((x     )=>x.id===s.id);if(!v)continue;
  const now=vehicleNow(this,v),gone=v.knockedOut||v.destroyed||v.hp<=0;
  add(out.used,s.n,s.main-now.main);
  s.mounts.forEach((m     ,i     )=>{const n=now.mounts[i];add(out.used,m.n,m.r-(n?n.r:0));if(gone&&n)add(out.abandoned,m.n,n.r);});
  if(gone)add(out.abandoned,s.n,now.main);
 }
 return out;
};

})(typeof globalThis!=='undefined'?globalThis:this);
