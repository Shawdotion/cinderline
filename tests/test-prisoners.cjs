/* Prisoners: the decision, the escort, the column, the cage and the lorry.

   The point of these checks is that every stage is PHYSICAL. A prisoner is a man at a position
   in a state; an escort is a rifleman who has been taken out of his section and is walking; a
   collection point is a place on the map; and the intelligence that comes out of the far end is
   produced by somebody having been questioned rather than by a number going up. If any of that
   stops being true the chain becomes a counter again, and these are the assertions that notice. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,file] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(file==='portraits.js')break;
 require('../game/'+file);
}
const S=CinderSim.Simulation,{dist}=CinderSim,PW=S.prisonerModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}

/* A scene with a stated number of each side, standing close enough for one to overrun the
   other, and nobody shooting — so that what is measured is the prisoner chain and not a
   firefight. */
function overrun(opt){
 const o={theirs:3,ours:12,seed:77,distant:true,...(opt||{})};
 S.settings={mode:'sandbox',environment:'barren',mapSize:140,squads:4,fires:'off'};
 const s=new S(o.seed);
 s.heightAt=()=>0;s.groundHit=()=>null;
 for(let i=0;i<o.theirs;i++)s.sandboxApply({kind:'RIFLE',x:60+i*1.5,y:60,team:1});
 /* One of theirs a long way off, with his magazines. He takes no part in anything; he is here
    so that the operation does not declare itself over the moment the group in the middle puts
    its hands up, which would stop the simulation before the chain being tested has run. */
 if(o.distant!==false)s.sandboxApply({kind:'RIFLE',x:12,y:12,team:1});
 for(let i=0;i<o.ours;i++)s.sandboxApply({kind:'RIFLE',x:56+(i%4)*2,y:56+Math.floor(i/4)*2,team:0});
 /* The sandbox runs the whole command model now (Combined Arms 3.0): left to it, the company goes and finds the
    distant man and the operation is over before the chain being tested has run. It is not a test of who wins. */
 s.resolveObjectives=function(){};s.checkBreakOff=function(){};
 for(const u of s.units){
  u.roe='hold';
  if(u.team!==1)continue;
  if(u.x<30){u.roe='hold';continue;}                 // the distant one keeps what he has
  // Out of ammunition, on their own, and people standing over them.
  u.magazines=[];u.spareMagazines=[];u.rounds=0;u.reserveRounds=0;u.ammoState='BLACK';u.morale=.2;
 }
 return s;
}
function run(s,seconds){for(let i=0;i<seconds*30;i++)s.step(1/30);}
function states(s,team=0){
 const out={};
 for(const u of s.units)if(u.pw&&u.custody===team)out[u.pw.state]=(out[u.pw.state]||0)+1;
 return out;
}

/* ---- the decision --------------------------------------------------------------------------- */

test('A man who is out of ammunition and overrun surrenders; a man who is not does not',()=>{
 const s=overrun();
 run(s,4);
 const taken=s.units.filter(u=>u.pw);
 assert(taken.length>0,'nobody surrendered to twelve men at conversational distance');
 assert(taken.every(u=>u.team===1),'somebody surrendered to his own side');
 assert(taken.every(u=>!u.alive),'a prisoner is still a combatant');
 assert(taken.every(u=>u.custody===0));

 /* The control, tested on the decision itself rather than through a battle: a man with full
    magazines, his nerve and his blood does not put his hands up merely because people are
    standing near him. Running it as a scene instead would only prove that somebody shot him,
    which is a different thing being true. */
 const held=overrun();
 for(const u of held.units)if(u.team===1){
  u.magazines=null;held.initAmmunition(u);
  u.ammoState='GREEN';u.morale=1;u.suppression=0;u.wounds=[];
  if(u.vitals)u.vitals.blood=1;
 }
 held.resolveSurrender();
 assert.equal(held.units.filter(u=>u.pw).length,0,
  'a section with full magazines put its hands up because somebody was near it');
 // ...and the same men, dry, do.
 for(const u of held.units)if(u.team===1){u.magazines=[];u.rounds=0;u.reserveRounds=0;u.ammoState='BLACK';}
 held.resolveSurrender();
 assert(held.units.filter(u=>u.pw).length>0,'a section with nothing to fight with fought on');
});

test('Surrender costs him his ammunition, and it stays on the ground where he was',()=>{
 const s=overrun();
 const before=s.units.find(u=>u.team===1);
 before.magazines=[{rounds:30,size:30},{rounds:30,size:30}];
 before.rounds=30;before.reserveRounds=60;before.ammoState='RED';
 const at={x:before.x,y:before.y};
 run(s,25);
 assert(before.pw,'he did not surrender');
 assert.equal(before.rounds,0);
 const cache=(s.ammoCaches||[]).find(c=>c.captured);
 assert(cache,'nobody emptied his pouches');
 assert(cache.rounds>0);
 assert(dist(cache,at)<3,'the captured ammunition appeared somewhere he never was');
 assert.equal(cache.team,0,'the captured ammunition belongs to the other side now');
});

/* ---- the escort ----------------------------------------------------------------------------- */

test('An escort is detailed off a section, and he is a rifle that is no longer in the line',()=>{
 const s=overrun();
 run(s,6);
 const escorts=s.units.filter(u=>u.alive&&u.escortDuty);
 assert(escorts.length>0,'nobody was sent to collect them');
 assert(escorts.every(u=>u.team===0));
 assert(escorts.every(u=>u.weapon!=='MG'&&u.weapon!=='MEDIC'),
  'the section sent its machine gun away to walk prisoners about');
 assert(escorts.every(u=>u.manual),'the planner can still take the escort back');
});

test('Securing takes time, and a searched man has been searched',()=>{
 const s=overrun();
 run(s,4);
 const prisoner=s.units.find(u=>u.pw);
 assert(prisoner);
 run(s,3);
 // Part way through the search he is being searched and is not yet marching anywhere.
 assert(['SURRENDERING','WAITING','SECURING'].includes(prisoner.pw.state),
  'he was searched instantly: '+prisoner.pw.state);
 run(s,PW.searchSeconds+8);
 assert(prisoner.pw.searched,'he was never searched');
});

/* ---- the column ------------------------------------------------------------------------------ */

test('They walk to the collection point in a column, and the column is a column',()=>{
 const s=overrun({theirs:4});
 run(s,14);
 const marching=s.units.filter(u=>u.pw&&u.pw.state==='MARCHING');
 if(marching.length>1){
  const party=s.prisonerState.parties.find(p=>p.state==='MARCHING');
  assert(party,'men are marching without a party');
  const escort=s.units[party.escort];
  const ordered=marching.slice().sort((a,b)=>a.pw.slot-b.pw.slot);
  // Each man is behind the one in front of him, within a couple of metres of the spacing.
  let ahead=escort;
  for(const u of ordered){
   assert(dist(u,ahead)<PW.spacing*2.4,
    'the column has come apart: '+dist(u,ahead).toFixed(1)+' m between men');
   ahead=u;
  }
 }
 run(s,140);
 const cage=s.prisonerState.cages[0];
 assert(cage,'no collection point was ever opened');
 assert(!s.objects.includes(cage),'the collection point is a solid obstruction');
 const held=s.units.filter(u=>u.pw&&['HELD','PROCESSING','PROCESSED','LOADING','AWAY'].includes(u.pw.state));
 assert(held.length>0,'the column never arrived');
});

test('A collection point is guarded, and the guard is another rifle out of the line',()=>{
 const s=overrun();
 run(s,80);
 const guards=s.units.filter(u=>u.alive&&u.guardDuty!=null);
 const held=s.units.filter(u=>u.pw&&u.pw.state!=='AWAY').length;
 if(held)assert(guards.length>0,'nobody is watching them');
});

/* ---- processing and what it produces ------------------------------------------------------------ */

test('Processing takes the better part of a minute and produces real information',()=>{
 const s=overrun({theirs:2});
 run(s,40);
 assert.equal(s.prisonerState.processed[0],0,'a man was processed in under a minute');
 run(s,160);
 assert(s.prisonerState.processed[0]>0,'nobody was ever questioned');
 const item=s.prisonerState.intelligence[0];
 assert(item,'questioning produced nothing');
 assert.equal(item.team,0);
 assert.equal(item.from,1);
 assert(item.name,'the report does not say who gave it');
 // A frightened man's numbers are his own. What is asserted is that the field exists and is
 // marked as reliable or not, because an estimate with no error on it is not intelligence.
 assert(typeof item.reliable==='boolean');
 if(item.reliable)assert(item.strength!==null);
});

test('A wounded prisoner belongs to the medical chain, and is still counted',()=>{
 const s=overrun({theirs:3});
 const hurt=s.units.find(u=>u.team===1);
 s.addWound(hurt,'legs',1.3,'projectile',900,null);
 s.incapacitate(hurt,false,'unable to stand');
 /* A man on the ground does not surrender — he is COLLECTED, which is what the winners do
    with the enemy casualties on ground they have taken, and what aftermath.js calls when it
    consolidates. The state that comes out of it is a stretcher case, not a marcher. */
 s.takePrisoner(hurt,0,'collected');
 assert(hurt.pw,'a wounded man in our hands is not recorded as being in our hands');
 assert.equal(hurt.pw.state,'CASUALTY','a stretcher case was put in a marching column');
 assert.equal(hurt.custody,0);
 assert(s.prisonerState.captured[0]>0);
 run(s,PW.processSeconds+PW.searchSeconds+30);
 // He is questioned where he lies rather than being walked anywhere.
 assert(hurt.pw.state==='CASUALTY'||hurt.pw.state==='AWAY'||hurt.pw.state==='SURRENDERING',
  'a stretcher case ended up in the queue: '+hurt.pw.state);
 assert(s.prisonerState.processed[0]>0,'nobody at the collection point was questioned');
});

/* ---- the lorry ------------------------------------------------------------------------------- */

test('Transport is called for, comes forward, is loaded and leaves',()=>{
 const s=overrun({theirs:5});
 /* Watched for the whole run rather than looked for at one instant: a lorry that has come, loaded
    and gone before the moment of looking was called for just the same. */
 let truck=null;
 for(let i=0;i<460*30&&!s.result;i++){s.step(1/30);truck=truck||(s.transports||[]).find(t=>t.prisonerRun);}
 assert(truck,'no transport was ever called');
 assert.equal(truck.team,0);
 const away=s.units.filter(u=>u.pw&&u.pw.state==='AWAY').length;
 assert(s.prisonerState.evacuated[0]>0||away>0,'nobody left the field');
});

/* ---- what it costs, and that it stays finite ---------------------------------------------------- */

test('Taking prisoners takes men out of the line while it is happening',()=>{
 const s=overrun({theirs:6,ours:14});
 let peak=0;
 for(let i=0;i<120*30;i++){
  s.step(1/30);
  peak=Math.max(peak,s.units.filter(u=>u.alive&&(u.escortDuty||u.guardDuty!=null)).length);
 }
 assert(peak>0,'six prisoners cost the company nothing at all');
 assert(peak<10,'the whole company became prison guards');
});

test('The chain terminates and leaves nothing in an impossible state',()=>{
 const s=overrun({theirs:6});
 run(s,600);
 for(const u of s.units){
  if(!u.pw)continue;
  assert(Number.isFinite(u.x)&&Number.isFinite(u.y));
  assert(!u.alive,'a prisoner became a combatant again');
  assert(['SURRENDERING','WAITING','SECURING','MARCHING','HELD','PROCESSING','PROCESSED',
   'LOADING','CASUALTY','AWAY'].includes(u.pw.state),'unknown state '+u.pw.state);
 }
 // Nobody is left permanently detailed to a party that no longer exists.
 for(const u of s.units){
  if(!u.escortDuty)continue;
  assert(s.prisonerState.parties.some(p=>p.id===u.escortDuty),
   'an escort is still walking prisoners who are not there');
 }
});

test('Nobody shoots a prisoner, and a prisoner shoots nobody',()=>{
 const s=overrun({theirs:4});
 for(const u of s.units)u.roe='free';
 const before=s.units.filter(u=>u.dead).length;
 run(s,90);
 for(const u of s.units){
  if(!u.pw)continue;
  assert(!u.dead,'a prisoner was killed after surrendering');
  assert.equal(u.rounds,0,'a prisoner still has a loaded weapon');
 }
 /* The claim is about prisoners: nobody who put his hands up died afterwards. Men shot while still
    armed or before they surrendered are the fight, not a breach of it; the cap below only guards
    against the scene turning into a massacre. */
 assert(s.units.every(u=>!(u.dead&&u.pw)),'a man died in custody');
 assert(s.units.filter(u=>u.dead).length<=before+3,'the overrun turned into a massacre');
});

console.log(n+' prisoner checks passed');
