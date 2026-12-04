/* GENERATED from src/prisoners-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The prisoner panel: the chain, as it stands, one man at a time.

   Prisoner handling is the one thing in this simulation that is entirely a queue — men move
   from one state to the next at a fixed rate, and the useful question is always "how much of
   my company is currently tied up in this and for how much longer". So the panel is the queue:
   how many are at each stage, who is escorting or guarding them, and what the ones who have
   been processed actually said.

   Read-only. */
(function(){
'use strict';
const panel=document.createElement('aside');
panel.id='prisonerPanel';
panel.className='tactical-panel ui-dismissed';
panel.innerHTML='<b>PRISONERS</b><div id="prisonerBody"></div>';
document.body.append(panel);
CinderPanels.register({id:'prisoners',el:panel,label:'Prisoners'});
CinderPanels.set('prisoners',false);

const STAGES=[
 ['SURRENDERING','Hands up, not yet collected'],
 ['SECURING','Being searched'],
 ['WAITING','Waiting on an escort'],
 ['MARCHING','Under escort to the rear'],
 ['HELD','At the collection point'],
 ['PROCESSING','Being processed'],
 ['PROCESSED','Waiting for transport'],
 ['LOADING','Boarding'],
 ['CASUALTY','Wounded, in our care'],
 ['AWAY','Off the field']
];

const body     =panel.querySelector('#prisonerBody');
const line=(text     ,cls      )=>{const d=document.createElement('div');if(cls)d.className=cls;
 d.textContent=text;return d;};

setInterval(()=>{
 if(panel.classList.contains('ui-dismissed')||panel.classList.contains('hidden'))return;
 const state=sim.prisonerState;
 body.replaceChildren();
 if(!state){body.append(line('Prisoner handling is not active in this operation.'));return;}

 body.append(line('TAKEN '+state.captured[0]+' by us / '+state.captured[1]+' by them'));
 body.append(line('PROCESSED '+state.processed[0]+' · EVACUATED '+state.evacuated[0]));
 const spoils=state.spoils?state.spoils[0]||0:0;
 if(spoils)body.append(line(spoils+' rounds taken off prisoners and left as caches'));

 /* The running cost. This is the number the panel exists for: men who are escorting or
    guarding are men who are not on the position. */
 const escorts=sim.units.filter((u     )=>u.alive&&u.escortDuty).length;
 const guards=sim.units.filter((u     )=>u.alive&&u.guardDuty!=null).length;
 if(escorts||guards)
  body.append(line('OUT OF THE LINE · '+escorts+' escorting · '+guards+' on the wire','warn'));

 const ours=sim.units.filter((u     )=>u.pw&&u.custody===0&&!u.dead);
 const counts=new Map();
 for(const u of ours)counts.set(u.pw.state,(counts.get(u.pw.state)||0)+1);
 for(const [key,label] of STAGES){
  const n=counts.get(key)||0;
  if(!n)continue;
  body.append(line(String(n).padStart(2,' ')+'  '+label));
 }

 const named=ours.filter((u     )=>u.pw.state!=='AWAY').slice(0,10);
 if(named.length){
  body.append(line(''));
  for(const u of named){
   const person=sim.ensurePerson?.(u);
   const party=(sim.prisonerState.parties||[]).find((p     )=>p.id===u.pw.party);
   const escort=party?sim.units[party.escort]:null;
   body.append(line((person?.name||'Unnamed')+' — '+u.pw.state.toLowerCase()+
    (escort?' (escort: '+(sim.ensurePerson?.(escort)?.name||escort.squad)+')':'')));
  }
 }

 const intelligence=(state.intelligence||[]).filter((i     )=>i.team===0).slice(-6).reverse();
 if(intelligence.length){
  body.append(line(''));
  body.append(line('FROM INTERROGATION'));
  for(const item of intelligence)
   body.append(line(item.reliable
    ?item.name+': '+item.unit+', about '+item.strength+' men, '+
     (item.armour?item.armour+' vehicles, ':'')+String(item.intent||'no orders he understood').toLowerCase()
    :item.name+': name only'));
 }
},420);
})();
