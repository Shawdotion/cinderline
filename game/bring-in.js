/* GENERATED from src/bring-in.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Bring him in (Living 2; the Battle Director's HUNT) — one order for going out to get one person, over the drills
   that already exist for it.

   The Director's hunt needs a way to send a team in to incapacitate a person and bring him in, or to recover him
   where that applies, and where neither does, to say why rather than offer it. So it is one order
   with six kinds, chosen by who the person is and what has happened to him, and every kind that does not fit him is
   offered greyed with the plain reason:

     RECOVER   one of ours wounded, down or cut off. A special forces detachment if one is free (extraction.js, the
               star: they go in covert and choose foot, vehicle, air or boat on the ground); otherwise a section sends
               men: they go to him, a dressing on him where he lies if he is bleeding (medical.js's care), and carry
               him back by medical.js's own carry (drag, support, fireman's or two-man, chosen by his wounds, the fire
               and the weight of him against the man lifting: physique.js) to the collection point. One who is cut off
               and on his feet walks back in with them.
     SECURE    one of ours who has broken (breaking.js). The detachment if free (breaking.js's own snatch); otherwise
               two or three of his own go for him, crawling the last stretch: he may see them coming and run again or
               cry out (breaking.js's noticing and its cry; they let him settle before going again), they take hold of
               him (the take as breaking.js prices it: frozen, unseen, or seen coming), and walk him in between two of
               them, off the field to the aid post.
     CAPTURE   a man of theirs. The detachment if free (hunters.js: the hide, the moment, the snatch); otherwise a
               section's fire team: two get a view of him and put fire on him while he fights, two go round and close,
               holding their fire unless he fires at them. He gives himself up by prisoners.js's own decision (on his own,
               outnumbered, men over him, something run out — and his own composure and discipline), and then he is
               prisoners.js's: an escort off the section, the column, the cage. Or he is hit and goes down: they
               search and flex-cuff him where he lies (a timed job, EST), he is a prisoner, and they carry him back.
               Or he fights, and is killed, and the task says so. One of the infected cannot be captured yet: it
               needs the close-quarters grappling of the coming melee update.
     RESCUE    a person of the town, by the police or by soldiers: they reach him, talk him round (longer the more
               frightened he is, EST), and lead him back to our lines; carried, if he is down. There he stays, unless
               one of them comes at him.
     ARREST    a person of the town with a gun in his hands, or who has fired one: by the police, up their ladder
               (police-know.js; civ-arms.js): commands first, and he decides (civ-arms.js's own compliance when he
               holds a gun; the same figures for a man without one); the TASER (police-arms.js) at 1.2-7.6 m when he
               will not, the contact officer firing while the cover officer covers; OC within 4 m when the cartridges
               are gone; hands on. Cuffed (timed, EST), he is walked to the contact officer's car. Deadly force only as
               the law allows it (Graham v. Connor): he points the gun at an officer or fires it at a person.
     BODY      the dead: one drags him by the collar, low, while the other covers (field-medicine.js's own drag and
               pace), to the dead row at the collection point.

   THE TEAM. The existing logic first where there is one (the detachments, above). Otherwise the section leader's own
   judgement: the nearest section with men to spare and not in contact (nobody under fire, nobody firing, no enemy close
   but the man himself) sends the men nearest the job — his medic for a casualty, never his gun and never himself while
   a rifleman can go — two to carry and the rest to cover; for an arrest, the nearest two officers not dealing with
   something else. A section the player names goes even in contact (his call), with its men who are not pinned. The
   men then run the drill by their own legs, eyes and rifles: they can be pinned (and the task called off after two
   minutes of it), hit (half of them down and it is over), or beaten by the man himself, and the player sees it. While
   a fire team is taking a man, the rest of ours check fire on him unless he is fighting ("we want him alive").

   NOTHING RUNS UNTIL THE PLAYER GIVES THE ORDER. No state is made, no die is drawn and no man is touched before
   orderBringIn; every wrapper below passes straight through while no task is open (test-bring-in.cjs proves the
   battle unchanged). So there is no switch: an order is the switch.

   THE API (the Director's Hunt panel calls this; bring-in-ui.js puts it on the Field Inspector and the person cards)
     S.bringInOptions(sim, target, opts?)  -> [{kind, label, ok, why, team, teams, distance, eta, risk, open}], all six
        kinds in the order above. target: a man, his id, or what sim.personOnMap takes ({unitId}, {campaignId},
        {pid}). ok:false comes with `why`, one plain sentence (the greyed button's tooltip). team: who would go,
        {by:'detachment'|'section'|'police', name, ids, size, note}; teams: every team that could (the default first),
        each with its own ok and why. distance: metres to him by the route (or straight, for a detachment); eta:
        seconds there and back (EST paces, below); risk: {level:'low'|'moderate'|'high', known, note}; open: the task
        already running for him ({id, kind, by, name, state}) or null. opts.team: as orderBringIn's.
     sim.orderBringIn(target, kind, team?) -> {ok, why, task?}. team: omitted for the default, 'detachment',
        'section', 'police', a section's key, or an array of men's ids. Refused, `why` says why.
     sim.cancelBringIn(target) -> {ok, why}: called off; the men go back to their section, a man in hand is let go.
     sim.bringInReport() -> {open:[...], history:[...]}: every task, the detachments' among them.
     CinderBringIn (global) = {KINDS, LABEL, options(sim,t,opts), order(sim,t,kind,team), cancel(sim,t), report(sim)}.

   Deterministic: the battle's own dice, drawn only by a task under way; CinderDMath for the angles. Figures are
   plausible values marked EST where no source is given. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S,dist,clamp}=root.CinderSim,P=S.prototype;
const D=root.CinderDMath;

const KINDS=['RECOVER','SECURE','CAPTURE','RESCUE','ARREST','BODY'];
const LABEL     ={RECOVER:'Recover',SECURE:'Secure',CAPTURE:'Capture',RESCUE:'Rescue',ARREST:'Arrest',BODY:'Bring in the body'};
const BI     ={
 /* Who goes: [fewest, wanted] (EST: two to carry and cover for the rest; a fire team to take a man; contact and
    cover officers for an arrest). */
 team:{RECOVER:[2,3],SECURE:[2,3],CAPTURE:[3,4],RESCUE:[1,2],ARREST:[1,2],BODY:[2,2]},
 cutOff:35,                       // m: nobody of his own nearer than this, and he is cut off (EST)
 /* In contact, for sparing men: under fire (suppression past this), firing in the last few seconds, or an enemy other
    than the man they are going for close by (EST). Seeing a lone man of theirs across a field is not a firefight. */
 contact:.3,contactFired:8,contactNear:60,
 pinnedAt:.6,pinnedFor:120,       // all of them pinned this long, and it is called off (EST)
 giveUp:{RECOVER:900,SECURE:900,CAPTURE:720,RESCUE:600,ARREST:420,BODY:900},   // s (EST)
 lostAfter:90,                    // s nobody of ours has seen the man of theirs before they give him up (EST)
 reach:{at:2.2,take:1.6,hands:1.2,talk:2.6,home:6},
 /* A fire team on one man: staged this far short; the support this far off him, the assault round to his side; going in
    when he has been quiet this long (or after waiting); the support's fire shifts when the assault is this close; he is
    fighting while he has fired in this long (all EST). */
 capture:{stage:55,support:36,flank:13,flankOff:15,waitAtFlank:60,shift:25,quiet:5,fighting:10},
 restrain:[10,16],                // s: searching, disarming and flex-cuffing a man who is down, a dressing on him (EST)
 take:[3,5],                      // s: getting hold of a broken man (hunters.js's take)
 /* A broken man of ours: inside the distance he notices men at (breaking.js) they crawl; after he has run from them
    they let him settle before going again; and after this many times they say they cannot (EST). */
 secure:{crawl:26,settle:20,tries:10},
 talk:[3,8],                      // s: talking a person round, calm to terrified (EST)
 cuff:{comply:[8,12],resist:[10,16]},   // s: handcuffing a compliant man, and one locked out by a TASER (EST)
 recycle:2,                       // further TASER cycles through the probes already in him while the cuffs go on (EST)
 oc:{blind:[20,45],works:.8},     // s a face full of OC stops a man for, and how often it does (EST)
 takedown:{base:.55,second:.2,strength:.3,struggle:3,tries:3},   // hands on a man who will not (EST)
 standoff:150,                    // s of a man holding a gun and refusing before the officers say they cannot (EST)
 lead:1.2,                        // m behind the man leading him
 pace:{in:1.3,carry:1,walk:1.1,drag:.6},   // m/s, for the estimate only (EST)
 work:{RECOVER:25,SECURE:15,CAPTURE:90,RESCUE:10,ARREST:60,BODY:8},     // s at him, for the estimate only (EST)
 risk:{target:60,route:40,infected:30},
 every:.5                         // s between one look at a task and the next
};
S.bringInModel=BI;

/* ---- who he is ----------------------------------------------------------------------------------------------- */

function nameOf(sim     ,u     ){
 if(!u)return'him';
 const T=sim.town;
 if(u.pid!=null&&T&&T.reg&&u.pid<T.reg.count&&S.townName)return S.townName(T,u.pid);
 const p=sim.ensurePerson?sim.ensurePerson(u):null;
 return(p&&p.name)||u.squad||'him';
}
function female(sim     ,u     ){const T=sim.town;return!!(u&&u.pid!=null&&T&&T.reg&&T.reg.persons&&u.pid<T.reg.count&&!T.reg.persons.sex[u.pid]);}
function pro(sim     ,u     ){return female(sim,u)?{he:'she',him:'her',his:'her'}:{he:'he',him:'him',his:'his'};}
function classOf(u     ){
 if(!u)return null;
 if(u.zombie||u.isRow)return'infected';
 if(u.civilian)return'townsperson';
 if(u.team===0)return u.police?'officer':'ours';
 return'enemy';
}
function gone(u     ){return!!(u.editorRemoved||u.lifted||u.extracted||u.extractedOff||u.snatchedOff);}
function bleeding(u     ){return!!(u&&u.vitals&&u.vitals.bleed>.0004);}
function armedRec(u     ){return u&&u.cvArms||null;}
function shown(u     ){const r=armedRec(u);return!!(r&&r.state==='drawn'&&u.townArmed);}
function fired(u     ){const r=armedRec(u);return!!(r&&r.firedAt!=null);}

/* ---- the state (made by the first order, never before) ------------------------------------------------------- */

P.bringInState=function(){return this.bringIn||(this.bringIn={tasks:[],serial:0,history:[]});};
P.bringInTaskById=function(id     ){const B=this.bringIn;return B?B.tasks.find((t     )=>t.id===id)||null:null;};
/* Whatever is already going for him: ours, a detachment's star, a detachment's hunt. */
P.bringInOpenFor=function(u     ){
 if(!u)return null;
 const B=this.bringIn;
 const mine=B&&B.tasks.find((t     )=>t.open&&t.targetId===u.id&&t.by!=='detachment');
 if(mine)return{id:mine.id,kind:mine.kind,by:mine.by,name:mine.teamName,state:mine.state,task:mine};
 const ex=this.extraction&&this.extraction.tasks.find((t     )=>t.open&&t.casualtyId===u.id);
 if(ex)return{id:ex.id,kind:'RECOVER',by:'detachment',name:ex.detachment,state:ex.state,ext:ex};
 const h=this.hunt&&this.hunt.tasks.find((t     )=>t.open&&t.targetId===u.id);
 if(h)return{id:h.id,kind:h.friendly?'SECURE':'CAPTURE',by:'detachment',name:h.detachment,state:h.state,hunt:h};
 return null;
};
P.bringInResolve=function(ref     ){
 if(ref==null)return{why:'Nobody chosen.'};
 if(typeof ref==='object'&&this.units.includes(ref))return{u:ref};
 if(this.personOnMap){const r=this.personOnMap(ref);return r.unit?{u:r.unit}:{why:r.why||'Not on this field.'};}
 const u=typeof ref==='object'?ref:this.entity(ref);
 return u?{u}:{why:'Not on this field.'};
};
/* Where "back" is: the collection point behind our line (field-medicine.js's, once it is chosen), else our own edge. */
P.bringInHome=function(near     ){
 let p=this.collectionPoint?this.collectionPoint(0,near):null;
 if(!p&&this.extractionEdge)p=this.extractionEdge();
 if(!p)p={x:6,y:this.map.h/2};
 return this.standable?this.standable({x:clamp(p.x,3,this.map.w-3),y:clamp(p.y,3,this.map.h-3)},.35):p;
};

/* ---- the detachments, read without making them (extraction.js makes a skirmish's two on first asking) -------- */

function detachmentsSeen(sim     ){
 const x=sim.extraction;if(!x)return[];
 if(x.detachments)return x.detachments;
 const campaign=sim.campaign&&sim.campaign.state,C=root.CinderCampaign;
 if(campaign&&C&&C.academyDetachments)return C.academyDetachments(campaign)||[];
 const EX=S.extractionModel||{teamSize:4};
 return['HALYARD','CROWBAR'].map(name=>({name,operators:Array.from({length:EX.teamSize},()=>({})),stub:true}));
}
function detachmentFree(sim     ,need     ){
 const all=detachmentsSeen(sim);
 if(!all.length)return{why:'The formation has no special forces detachment: nobody has come through selection at the depot yet.'};
 const ready=(op     )=>!(op.outFor>0)&&!op.gone;
 const busy=(n     )=>sim.detachmentBusy?sim.detachmentBusy(n):false;
 const free=all.filter((d     )=>!busy(d.name)&&d.operators.filter(ready).length>=need);
 if(!free.length)return{why:'No detachment is free: every one is already committed.'};
 return{name:free[0].name,size:free[0].operators.filter(ready).length};
}

/* ---- the men a section can spare ------------------------------------------------------------------------------ */

function fit(v     ){
 return!!(v&&v.alive&&!v.incapacitated&&v.team===0&&!v.zombie&&!v.civilian&&!v.isOperator&&!v.editorRemoved&&!v.pw&&
  !v.mounted&&!v.vehicle&&!v.broken&&!v.snatched&&v.biTask==null&&v.biHeld==null&&v.dragging==null&&v.carryingFor==null&&
  !v.bodyCarry&&!v.escortDuty&&!v.guardDuty&&!v.possessed&&v.treating==null&&!v.buildSite&&!(v.crew&&!v.crewJoined)&&!v.vip&&
  !(v.melee&&v.melee.grappledBy!=null));
}
function inContact(sim     ,v     ,t     ){
 if((v.suppression||0)>BI.contact)return true;
 if(sim.time-(v.shotAt??-99)<BI.contactFired)return true;
 for(const id of v.seen||[]){const e=sim.entity(id);if(e&&e!==t&&e.alive&&e.team!==0&&!e.pw&&dist(e,v)<BI.contactNear)return true;}
 return false;
}
const policeKind=(k     )=>k==='ARREST';
const eitherKind=(k     ,t     )=>k==='RESCUE'||k==='BODY'&&classOf(t)==='townsperson';
/* The leader's judgement: who of his men goes. */
function pick(sim     ,kind     ,men     ,t     ,want     ){
 const leader=men.length&&sim.commandNet&&sim.commandNet.squads&&sim.commandNet.squads[men[0].squad]?sim.commandNet.squads[men[0].squad].leader:null;
 const rank=(v     )=>(kind==='RECOVER'&&v.weapon==='MEDIC'?-100:0)+(v.weapon==='MG'||v.weapon==='AT'?60:0)+(v.id===leader?80:0)+dist(v,t);
 return men.slice().sort((a     ,b     )=>rank(a)-rank(b)||a.id-b.id).slice(0,want);
}
function routeLength(path     ,from     ){let d=0,p=from;for(const q of path||[]){d+=dist(p,q);p=q;}return d;}
/* A team for a kind: {by,name,ids,size,ok,why,lead,distance}. `want` is a section's key, 'section', 'police' or ids. */
P.bringInTeamFor=function(kind     ,t     ,want     ){
 const [least,most]=BI.team[kind];
 if(Array.isArray(want)){
  const men=want.map(id=>this.unitById(id)).filter(fit);
  if(men.length<least)return{by:'section',name:'those men',ids:men.map(u=>u.id),ok:false,why:'Of the men named, '+men.length+' can go: it needs '+least+'.'};
  return this.bringInSized({by:men.some(u=>u.police)?'police':'section',name:men[0].police?'the officers':men[0].squad,men:men.slice(0,most)},t);
 }
 const police=policeKind(kind)||want==='police';
 /* A section the player names by its key (6.3.4: the Director's WHO GOES) is that section: not the either-kind pool
    (police or soldiers, whoever is free), which a named section in contact never reached. */
 const named=typeof want==='string'&&want!=='section'&&want!=='police'&&want!=='detachment';
 const either=eitherKind(kind,t)&&want!=='section'&&!named;
 const all=this.units.filter((v     )=>fit(v)&&(police?!!v.police:either?true:!v.police));
 if(!all.length)return{by:police?'police':'section',ok:false,why:police?(this.officers&&this.officers().length?'No officer is free on foot: every one is dealing with something.':'Only the police arrest: there are no officers in this battle.'):'There is nobody of ours on foot to send.'};
 const free=all.filter((v     )=>!inContact(this,v,t));
 if(police||either&&!free.some((v     )=>!v.police)){
  /* Officers work in pairs across cars: the nearest free ones, whatever car they came in. */
  const pool=free.filter((v     )=>police||either?true:!v.police).sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id);
  const offs=pool.filter((v     )=>v.police);
  const use=police?offs:pool;
  if(use.length<least)return{by:police?'police':'section',ok:false,why:police?'No officer is free: the ones on foot are all dealing with something.':'Nobody is free: everybody on foot is in contact.'};
  const men=use.slice(0,most);
  return this.bringInSized({by:men[0].police?'police':'section',name:men[0].police?men.map((u     )=>'Officer '+String(nameOf(this,u)).split(' ').pop()).join(' and '):men[0].squad,men},t);
 }
 /* By section: whole sections not in contact, the nearest with enough men to spare. */
 const by=new Map();
 for(const v of all)(by.get(v.squad)||by.set(v.squad,[]).get(v.squad)).push(v);
 const cands=[];
 let anyFree=false;
 for(const [key,men] of by){
  if(named&&key!==want)continue;
  /* A section the player names goes even in contact — his call — with the men who are not pinned. */
  const hot=named?0:men.filter((v     )=>inContact(this,v,t)).length;
  const spare=men.filter((v     )=>named?(v.suppression||0)<=BI.pinnedAt:!inContact(this,v,t));
  if(spare.length)anyFree=true;
  if(hot*2>men.length||spare.length<least)continue;
  let cx=0,cy=0;for(const v of spare){cx+=v.x;cy+=v.y;}cx/=spare.length;cy/=spare.length;
  cands.push({key,spare,d:dist({x:cx,y:cy},t)});
 }
 if(!cands.length){
  if(named)return{by:'section',name:want,ok:false,why:want+' cannot spare '+least+' men who are not pinned.'};
  return{by:'section',ok:false,why:anyFree?'No section can spare '+least+' men out of contact for it.':'No section is free: every one is in contact.'};
 }
 cands.sort((a,b)=>a.d-b.d||(a.key<b.key?-1:1));
 const c=cands[0];
 return this.bringInSized({by:'section',name:c.key,men:pick(this,kind,c.spare,t,Math.min(most,c.spare.length))},t);
};
/* The route in from the nearest of them, and the distance by it. (6.3.4 fix) It is asked as a read (_readAsk): the
   options are asked about once a second by the HUNT row and the cards, with no order given, and the route-finder must
   leave nothing behind for it — traverse.js's capsOf otherwise kept the lead man's figures from the reader's moment, and
   the battle went another way at the next route he planned for himself. */
P.bringInSized=function(team     ,t     ){
 const men=team.men,lead=men.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id)[0];
 const out     ={by:team.by,name:team.name,ids:men.map((u     )=>u.id),size:men.length,lead:lead.id,ok:true,why:null};
 const straight=dist(lead,t);
 if(straight<3){out.distance=Math.round(straight);return out;}
 let path;
 const was=this._readAsk;this._readAsk=true;
 try{path=this.pathTo?this.pathTo(lead,{x:t.x,y:t.y}):[{x:t.x,y:t.y}];}finally{this._readAsk=was;}
 if(!path.length){out.ok=false;out.why='No route from '+team.name+' to '+nameOf(this,t)+'.';out.distance=Math.round(straight);return out;}
 out.distance=Math.round(routeLength(path,lead));
 return out;
};

/* ---- the options ------------------------------------------------------------------------------------------------ */

/* Why this kind does not fit this man, or null. Plain sentences, the greyed button's tooltip. */
P.bringInWhyNot=function(kind     ,t     ){
 const c=classOf(t),p=pro(this,t),n=nameOf(this,t);
 if(c==='infected'){
  if(kind==='CAPTURE')return'Restraining one of them alive needs the close-quarters grappling of the coming melee update.';
  if(kind==='BODY'&&t.dead)return'It is one of them: there is nobody of ours to bring in.';
  return'It is one of the infected: there is nobody to '+(kind==='RECOVER'?'recover':kind==='SECURE'?'secure':kind==='RESCUE'?'rescue':kind==='ARREST'?'arrest':'bring in')+'.';
 }
 if(t.pw)return t.custody===0?n+' is already a prisoner of ours.':n+' is a prisoner in their hands.';
 if(t.biHeld!=null||t.inCustody)return t.inCustody?n+' is under arrest.':n+' is already in our hands.';
 if(t.vehicle||t.mounted)return n+' is in a vehicle.';
 switch(kind){
  case'RECOVER':
   if(c==='enemy')return'He is not one of ours: a man of theirs is captured, not recovered.';
   if(c==='townsperson')return p.he[0].toUpperCase()+p.he.slice(1)+' is a person of the town: that is a rescue.';
   if(t.isOperator)return'He is one of the detachment: they bring in their own.';
   if(t.dead)return'He is dead: bring in the body instead.';
   if(t.broken&&!t.incapacitated&&!(t.wounds||[]).length)return'He has broken: that is SECURE — he will not come by himself.';
   if(!t.incapacitated&&!(t.wounds||[]).length&&!this.bringInCutOff(t))return'He is on his feet, unhurt and with his own: there is nothing to recover him from.';
   return null;
  case'SECURE':
   if(c!=='ours'&&c!=='officer')return c==='enemy'?'He is not one of ours.':'Only one of our own who has broken is secured.';
   if(t.dead)return'He is dead.';
   if(t.incapacitated)return'He is down: that is a casualty — RECOVER him.';
   if(!t.broken)return'He has not broken: SECURE is for a man who has, and will not come by himself.';
   if(t.snatched)return'He is already in our hands.';
   return null;
  case'CAPTURE':
   if(c==='ours'||c==='officer')return'He is one of ours.';
   if(c==='townsperson')return'Soldiers do not take the townspeople prisoner: the police arrest.';
   if(t.dead)return'He is dead.';
   if(!t.incapacitated&&!(this.knownHostiles?this.knownHostiles(0):[]).includes(t))return'Nobody of ours has seen him: a man is taken from where he was last seen.';
   return null;
  case'RESCUE':
   if(c!=='townsperson')return c==='enemy'?'He is not one of ours: a man of theirs is captured.':'Rescue is for the townspeople: one of ours is RECOVERED.';
   if(t.dead)return p.he[0].toUpperCase()+p.he.slice(1)+' is dead: bring in the body.';
   if(t.biSafe)return p.he[0].toUpperCase()+p.he.slice(1)+' is already safe behind our lines.';
   return null;
  case'ARREST':
   if(c!=='townsperson')return c==='enemy'?'He is a soldier of theirs: he is captured, not arrested.':'The police do not arrest our own.';
   if(t.dead)return p.he[0].toUpperCase()+p.he.slice(1)+' is dead.';
   if(!(this.officers&&this.officers().length))return'Only the police arrest: there are no officers in this battle.';
   {const r=armedRec(t);
    if(shown(t)||fired(t)||r&&r.state==='down')return null;
    if(r&&r.state==='holstered')return p.his[0].toUpperCase()+p.his.slice(1)+' pistol is concealed: nobody has seen it, and carrying it is no crime here.';}
   return'Nothing '+p.he+' has done is a crime anybody has seen: no gun in '+p.his+' hands, and nobody shot.';
  case'BODY':
   if(!t.dead)return n+' is alive.';
   if(c==='enemy')return'Their dead are theirs: we bring in our own under fire, and bury theirs when the ground is held.';
   if(t.bodyRecovered||t.laidOut)return'He has been brought in already.';
   if(t.carriedBy!=null||t.bodyFetchBy!=null)return'Somebody is already bringing him in.';
   return null;
 }
 return'There is no such order.';
};
/* Cut off: nobody of his own within reach of him. */
P.bringInCutOff=function(t     ){
 for(const v of this.units)if(v!==t&&v.alive&&v.team===0&&!v.zombie&&!v.civilian&&!v.editorRemoved&&dist(v,t)<BI.cutOff)return false;
 return true;
};
/* What it would cost: the known enemy near him and near the way in, and the infected near him. */
P.bringInRisk=function(kind     ,t     ,from     ){
 const known=this.knownHostiles?this.knownHostiles(0):[];
 let near=0,route=0;
 for(const v of known){if(v===t)continue;if(dist(v,t)<BI.risk.target)near++;else if(from&&this.nearSegment&&this.nearSegment(v,from,t)<BI.risk.route)route++;}
 let z=0;
 const look=(v     )=>{if(v&&v.zombie&&v.alive&&dist(v,t)<BI.risk.infected)z++;};
 if(this.forInfectedNear)this.forInfectedNear(t.x,t.y,BI.risk.infected,look);else for(const v of this.units)look(v);
 let score=near+.6*route+.5*Math.min(z,10);
 if(kind==='CAPTURE'&&!t.incapacitated)score+=1;
 if(kind==='ARREST'&&shown(t))score+=1;
 const level=score<1?'low':score<3?'moderate':'high';
 const bits=[];
 if(near)bits.push(near+' known enem'+(near===1?'y':'ies')+' near '+(classOf(t)==='townsperson'&&female(this,t)?'her':'him'));
 if(route)bits.push(route+' near the way in');
 if(z)bits.push(z+' of the infected close');
 if(kind==='CAPTURE'&&!t.incapacitated)bits.push('he is armed and may fight');
 if(kind==='ARREST'&&shown(t))bits.push('a gun in '+pro(this,t).his+' hands');
 return{level,known:near+route,score:Math.round(score*10)/10,note:bits.length?bits.join('; '):'nothing known near'};
};
const DET     ={RECOVER:2,SECURE:3,CAPTURE:3};
S.bringInOptions=function(sim     ,ref     ,opts     ){
 opts=opts||{};
 const r=sim&&sim.units?sim.bringInResolve(ref):{why:'There is no battle.'};
 const t=r.u;
 const all=(why     ,open      )=>KINDS.map(kind=>({kind,label:LABEL[kind],ok:false,why,team:null,teams:[],distance:null,eta:null,risk:null,open:open||null}));
 if(!t)return all(r.why||'Not on this field.');
 if(sim.result||sim.inspecting)return all('The battle is over.');
 if(sim.aftermath)return all('The fighting is over: the aftermath brings in the wounded and the dead.');
 if(sim.drill||sim.aiAuthoredScene&&sim.aiAuthoredScene())return all('Not in a drill or an exercise: nobody is really hurt or really theirs.');
 if(gone(t))return all(nameOf(sim,t)+' is off the field.');
 const open=sim.bringInOpenFor(t);
 if(open)return all('Already being brought in ('+LABEL[open.kind].toLowerCase()+'): '+open.name+' '+(open.by==='detachment'?'has':'have')+' the task.',open);
 const home=sim.bringInHome(t);
 return KINDS.map(kind=>{
  const o     ={kind,label:LABEL[kind],ok:false,why:null,team:null,teams:[],distance:null,eta:null,risk:null,open:null};
  const no=sim.bringInWhyNot(kind,t);
  if(no){o.why=no;return o;}
  /* The detachment, where a drill of theirs fits and one is free. */
  const teams     =[];
  const detOk=DET[kind]&&!(kind==='RECOVER'&&!t.incapacitated&&!(t.wounds||[]).length)&&!(kind==='CAPTURE'&&!(sim.knownHostiles?sim.knownHostiles(0):[]).includes(t));
  if(DET[kind]&&opts.team!=='section'&&opts.team!=='police'&&!Array.isArray(opts.team)&&!(typeof opts.team==='string'&&opts.team!=='detachment')){
   const f=detOk?detachmentFree(sim,DET[kind]):{why:kind==='RECOVER'?'A detachment goes for a casualty, and he is not hurt.':'A detachment hunts a man somebody of ours can see.'};
   teams.push(f.name?{by:'detachment',name:f.name,ids:[],size:f.size,ok:true,why:null,distance:Math.round(dist(sim.extractionEdge?sim.extractionEdge():home,t))}:{by:'detachment',name:'a detachment',ids:[],ok:false,why:f.why});
  }
  if(opts.team!=='detachment'){
   const s=sim.bringInTeamFor(kind,t,opts.team);
   teams.push({by:s.by,name:s.name||null,ids:s.ids||[],size:s.size||0,lead:s.lead,ok:s.ok,why:s.why,distance:s.distance??null});
  }
  o.teams=teams;
  const best=teams.find((x     )=>x.ok)||null;
  if(!best){o.why=teams.map((x     )=>x.why).filter(Boolean).join(' ');o.team=teams[0]||null;return o;}
  o.ok=true;o.team=best;o.distance=best.distance;
  const carry=kind==='RECOVER'||kind==='BODY'||t.incapacitated;
  const back=dist(t,home)/(kind==='BODY'?BI.pace.drag:carry?BI.pace.carry:BI.pace.walk);
  o.eta=Math.round((best.distance||0)/BI.pace.in+BI.work[kind]+(kind==='CAPTURE'&&!t.incapacitated?0:back));
  const from=best.lead!=null?sim.unitById(best.lead):sim.extractionEdge?sim.extractionEdge():null;
  o.risk=sim.bringInRisk(kind,t,from);
  for(const x of teams)if(x.ok)x.note=x.by==='detachment'?(kind==='RECOVER'?'covert, the method chosen on the ground':kind==='SECURE'?'covert, to take him for his own good':'covert: a hide, the moment, the snatch'):
   kind==='CAPTURE'?'two to fire on him, two to go round and close':kind==='ARREST'?'contact and cover':kind==='RESCUE'?'to reach '+pro(sim,t).him+' and lead '+pro(sim,t).him+' out':kind==='BODY'?'one to drag him, one to cover':kind==='SECURE'?'two to take hold of him, the rest to cover':'two to carry, the rest to cover';
  return o;
 });
};

/* ---- the order ----------------------------------------------------------------------------------------------------- */

const PURPOSE     ={RECOVER:'to bring him back',SECURE:'to bring him in: he has broken, and he will not come by himself',CAPTURE:'to take him alive',
 RESCUE:'to get him to safety',ARREST:'to arrest him',BODY:'for his body'};
P.orderBringIn=function(ref     ,kind     ,team     ){
 kind=String(kind||'').toUpperCase();
 if(!KINDS.includes(kind))return{ok:false,why:'There is no such order: '+kind+'.'};
 const r=this.bringInResolve(ref);if(!r.u)return{ok:false,why:r.why};
 const t=r.u;
 const o=S.bringInOptions(this,t,{team}).find((x     )=>x.kind===kind);
 if(!o.ok)return{ok:false,why:o.why,option:o};
 const tm=o.team;
 if(tm.by==='detachment'){
  const res=kind==='RECOVER'?this.starCasualty(t):this.orderHunt(t);
  if(!res||!res.ok)return{ok:false,why:res&&res.why||'The detachment could not take it.'};
  return{ok:true,why:res.why,detachment:true,task:res.task||null};
 }
 const B=this.bringInState();
 const men=tm.ids.map((id     )=>this.unitById(id)).filter(Boolean);
 const task     ={id:'bi'+(++B.serial),kind,by:tm.by,teamName:tm.name,targetId:t.id,targetName:nameOf(this,t),team:men.map((u     )=>u.id),
  size:men.length,open:true,raisedAt:this.time,thinkAt:this.time,state:'GOING',home:this.bringInHome(t),result:null,narrative:[],
  losses:0,lossesSeen:0,lastSeen:{x:t.x,y:t.y,t:this.time},leadId:tm.lead};
 /* An arrest ends at a police car: the contact officer's own, or the nearest one on the field. */
 if(kind==='ARREST'){
  const o2=men[0];let car=this.carOf?this.carOf(o2):null;
  if(!(car&&car.hp>0)&&this.policeCars){let bd=Infinity;car=null;for(const v of this.policeCars()){const d=dist(v,t);if(d<bd){bd=d;car=v;}}}
  if(car&&car.hp>0){const p=this.trunkPoint?this.trunkPoint(car):{x:car.x,y:car.y};task.home=this.standable?this.standable(p,.35):p;task.car=car.id;}
 }
 B.tasks.push(task);
 for(const u of men)this.bringInAssign(u,task);
 /* "Check fire on him: we want him alive." The rest of ours do not shoot the man being taken while he is not fighting. */
 if(kind==='CAPTURE')(this._biCheck||(this._biCheck=new Set())).add(t.id);
 const P2=pro(this,t),purpose=PURPOSE[kind].replace(/\bhim\b/g,P2.him).replace(/\bhe\b/g,P2.he).replace(/\bhis\b/g,P2.his);
 const plural=men.length>1;
 this.bringInSay(task,tm.name+(plural?' are':' is')+' going in for '+task.targetName+': '+purpose+'.');
 return{ok:true,why:tm.name+(plural?' have':' has')+' it: '+men.length+(plural?' men':' man')+', '+(o.team.note||'')+'.',task};
};
P.cancelBringIn=function(ref     ){
 const r=this.bringInResolve(ref);if(!r.u)return{ok:false,why:r.why};
 const open=this.bringInOpenFor(r.u);
 if(!open)return{ok:false,why:'Nobody is going for '+nameOf(this,r.u)+'.'};
 if(open.ext){this.closeTask(open.ext,'CANCELLED','The task was called off.');r.u.starred=false;return{ok:true,why:open.name+' has been stood down.'};}
 if(open.hunt){this.closeHunt(open.hunt,'CANCELLED','The task was called off.');return{ok:true,why:open.name+' has been called off and is coming back.'};}
 this.bringInClose(open.task,'CANCELLED','Called off: coming back.');
 return{ok:true,why:open.name+' '+(open.task.size>1?'have':'has')+' been called off and '+(open.task.size>1?'are':'is')+' coming back.'};
};

/* ---- the men -------------------------------------------------------------------------------------------------------- */

P.bringInAssign=function(u     ,task     ){
 u.biWas={manual:u.manual,manualUntil:u.manualUntil,roe:u.roe,order:u.order,goal:u.goal,pace:u.pace};
 u.biTask=task.id;u.manual=true;u.manualUntil=0;u.slot=null;u.tacticalGoal=null;u.formation=null;u.errand=null;u.path=[];u.goal=null;
 if(u.order==='suppress'||u.order==='hold')u.order=null;
 this._biOut=(this._biOut|0)+1;
};
P.bringInRelease=function(u     ,why     ){
 if(!u||u.biTask==null)return;
 if(u.dragging!=null&&this.dropCasualty)this.dropCasualty(u,null);
 if(u.bodyCarry&&u.bodyCarry.bi){const v=this.unitById(u.bodyCarry.id);if(v){if(v.carriedBy===u.id)v.carriedBy=null;if(v.bodyFetchBy===u.id)v.bodyFetchBy=null;}u.bodyCarry=null;}
 if(u.biOverride){u.aidPostOverride=null;u.biOverride=false;}
 const w=u.biWas||{};
 u.biTask=null;u.biGoal=null;u.biWas=null;u.biRouteAt=0;u.biRouteTo=null;
 if(u.fireAt&&u.biFire){u.fireAt=null;}u.biFire=false;
 u.manual=!!w.manual;u.manualUntil=w.manualUntil||0;u.roe=w.roe||u.roe;u.order=w.order===undefined?u.order:w.order;if(w.pace)u.pace=w.pace;
 u.goal=null;u.path=[];u.slotMoved=true;u.commitUntil=0;
 if(why&&u.alive)u.intent=why;
 this._biOut=Math.max(0,(this._biOut|0)-1);
};
/* A man he is leading, holding or keeping: set loose. */
P.bringInLetGo=function(t     ,task     ){
 if(!t||t.biHeld!==task.id)return;
 t.biHeld=null;t.biHow=null;
 if(t.snatched===task.id)t.snatched=null;
 if(t.biWasManual!==undefined){t.manual=t.biWasManual;t.biWasManual=undefined;}
 t.path=[];t.slotMoved=true;
};
function goal(u     ,p     ,o     ){
 o=o||{};
 const g=u.biGoal;
 if(!g||Math.abs(g.x-p.x)>.5||Math.abs(g.y-p.y)>.5)u.biGoal={x:p.x,y:p.y,near:o.near||1.2,pace:o.pace||'walk',posture:o.posture||'crouch',intent:o.intent||'Going in'};
 else{g.near=o.near||1.2;g.pace=o.pace||'walk';g.posture=o.posture||'crouch';g.intent=o.intent||g.intent;}
}
function stay(u     ,intent     ,posture     ){u.biGoal=null;u.path=[];u.posture=posture||'crouch';if(intent)u.intent=intent;}
function around(sim     ,c     ,from     ,i     ,n     ,r     ){
 const a0=D.atan2(from.y-c.y,from.x-c.x),a=a0+(n>1?(i/(n-1)-.5)*1.4:0);
 const p={x:clamp(c.x+D.cos(a)*r,3,sim.map.w-3),y:clamp(c.y+D.sin(a)*r,3,sim.map.h-3)};
 return sim.standable?sim.standable(p,.3):p;
}
function centre(men     ){let x=0,y=0;for(const u of men){x+=u.x;y+=u.y;}return{x:x/men.length,y:y/men.length};}
P.bringInSay=function(task     ,line     ){
 task.narrative.unshift({at:Math.round(this.time),line});if(task.narrative.length>12)task.narrative.pop();
 this.log?.('BRING IN',line);
};
P.bringInClose=function(task     ,result     ,note     ){
 if(!task.open)return;
 task.open=false;task.result=result;task.closedAt=this.time;task.state=result;
 if(this._biCheck)this._biCheck.delete(task.targetId);
 const t=this.unitById(task.targetId);
 if(t&&t.biHeld===task.id&&!['RESCUED','ARRESTED'].includes(result))this.bringInLetGo(t,task);
 for(const id of task.team){const u=this.unitById(id);if(u&&u.biTask===task.id)this.bringInRelease(u,u.alive?'Back to his section':null);}
 if(note)this.bringInSay(task,task.teamName+': '+result+'. '+note);
 const B=this.bringIn;
 B.history.unshift({id:task.id,kind:task.kind,target:task.targetName,team:task.teamName,result,seconds:Math.round(this.time-task.raisedAt),losses:task.losses,note:note||''});
 if(B.history.length>16)B.history.length=16;
 B.tasks=B.tasks.filter((x     )=>x.open);
};

/* ---- each look at a task ------------------------------------------------------------------------------------------ */

P.stepBringIn=function(){
 const B=this.bringIn;if(!B||!B.tasks.length)return;
 for(const task of B.tasks.slice()){
  if(!task.open||this.time<task.thinkAt)continue;
  task.thinkAt=this.time+BI.every;
  this.thinkBringIn(task);
 }
 /* A body being dragged follows the man dragging it (as field-medicine.js's do; it moves them only once its aid post has
    a place, and these are dragged before that). */
 for(const task of B.tasks){
  if(!task.open||task.kind!=='BODY'||task.dragger==null)continue;
  const u=this.unitById(task.dragger),v=this.unitById(task.targetId);
  if(!u||!u.alive||!v||v.carriedBy!==u.id)continue;
  const a=u.angle||0,x=u.x-D.cos(a)*.8,y=u.y-D.sin(a)*.8;
  if(!this.blocked(x,y,.2)){v.x=x;v.y=y;}
  v.laidOut=null;
 }
};
P.thinkBringIn=function(task     ){
 const t=this.unitById(task.targetId);
 const all=task.team.map((id     )=>this.unitById(id)).filter(Boolean);
 /* Taken off it for something that outranks it: an escort for prisoners, the player's own hands, a vehicle. */
 for(const u of all)if(u.biTask===task.id&&(u.escortDuty||u.guardDuty||u.possessed||u.mounted))this.bringInRelease(u,null);
 const up=all.filter((u     )=>u.biTask===task.id&&u.alive&&!u.incapacitated);
 task.losses=all.filter((u     )=>u.dead||u.incapacitated).length;
 if(task.losses>task.lossesSeen){
  const hit=all.filter((u     )=>(u.dead||u.incapacitated)&&!u.biHitSaid);
  for(const u of hit){u.biHitSaid=true;this.bringInSay(task,nameOf(this,u)+' is hit'+(u.dead?' and killed':'')+'.');}
  task.lossesSeen=task.losses;
 }
 if(!t||gone(t)&&!task.done){
  /* Bitten, and turned: the town makes one of them of him, and the man is gone from the roll. */
  let turned=false;if(t&&this.infectedAll)for(const z of this.infectedAll())if(z.turnedFrom===t.id){turned=true;break;}
  return turned?this.bringInClose(task,'TURNED',task.targetName+' was bitten, and has turned.'):this.bringInClose(task,'GONE',task.targetName+' is off the field already.');
 }
 const holding=['CARRY','LEAD','HELD','DRAG','CUSTODY'].includes(task.state);
 if(!up.length)return this.bringInClose(task,'FAILED','Nobody of them is left on his feet.');
 if(!holding&&task.size>=2&&task.losses*2>=task.size)return this.bringInClose(task,'ABORTED','They have lost '+task.losses+' of '+task.size+': coming back without '+(classOf(t)==='townsperson'&&female(this,t)?'her':'him')+'.');
 if(this.time-task.raisedAt>BI.giveUp[task.kind])return this.bringInClose(task,'FAILED','Out of time: it could not be done.');
 if(up.every((u     )=>(u.suppression||0)>BI.pinnedAt)){task.pinnedSince??=this.time;if(this.time-task.pinnedSince>BI.pinnedFor)return this.bringInClose(task,'PINNED','Pinned for two minutes short of '+task.targetName+': called off.');}
 else task.pinnedSince=null;
 this['bringIn'+task.kind](task,t,up);
};
/* Going to him: spread a little on the side they come from; the nearest takes the lead. */
P.bringInApproach=function(task     ,t     ,up     ,o     ){
 o=o||{};
 const c=centre(up),at=o.at||t,r=o.r??1.6;
 up.slice().sort((a     ,b     )=>dist(a,at)-dist(b,at)||a.id-b.id).forEach((u     ,i     ,arr     )=>goal(u,i===0&&!o.r?{x:at.x,y:at.y}:around(this,at,c,i,arr.length,r+i*.6),
  {near:o.near||1.4,pace:o.pace||'walk',posture:o.posture||'crouch',intent:(o.intent||'Going in for ')+(o.intent?'':task.targetName)}));
 task.state=o.state||'GOING';
};
/* Covering: down a few metres out from where the work is, looking away from home. */
P.bringInCover=function(task     ,men     ,at     ,intent     ){
 const away={x:at.x+(at.x-task.home.x),y:at.y+(at.y-task.home.y)};
 men.forEach((u     ,i     )=>{const p=around(this,at,away,i,men.length,5);if(dist(u,p)>1.5)goal(u,p,{near:1,pace:'walk',posture:'crouch',intent:intent||'Covering'});else stay(u,intent||'Covering',(u.suppression||0)>.2?'prone':'crouch');});
};
/* Following, as cover, the man with him. */
P.bringInEscort=function(task     ,men     ,lead     ,intent     ){
 men.forEach((u     ,i     )=>{const p=around(this,lead,task.home,i,men.length,3);goal(u,p,{near:1.5,pace:'walk',posture:'crouch',intent:intent||'Covering the way back'});});
};
const home=(sim     ,task     ,u     )=>dist(u,task.home)<BI.reach.home||(sim.atAidPost&&sim.atAidPost(u));

/* Carrying a casualty, by medical.js's own carry. Returns true while it is still going. */
P.bringInCarry=function(task     ,t     ,up     ,carrier     ){
 const others=up.filter((u     )=>u!==carrier&&!(u.carryingFor===carrier.id));
 if(t.draggedBy!=null&&t.draggedBy!==carrier.id&&!up.some((u     )=>u.id===t.draggedBy)){
  /* Somebody else of ours has him (his own section's first aid): they cover the carry. */
  this.bringInEscort(task,up,this.unitById(t.draggedBy)||t,'Covering the men carrying '+task.targetName);return true;
 }
 if(carrier.dragging===t.id){this.bringInEscort(task,others,carrier,'Covering the carry');task.state='CARRY';return true;}
 if(carrier.treating!=null)return true;
 /* A dressing first, where he lies, if he is bleeding (extraction.js's rule: stabilised before he is moved). */
 if(dist(carrier,t)>BI.reach.at){goal(carrier,t,{near:1.2,pace:'run',posture:'crouch',intent:'Going to '+task.targetName});return true;}
 const w=this.worstWound?this.worstWound(t):null;
 const CARE=S.medicalModel&&S.medicalModel.care;
 if(w&&bleeding(t)&&CARE&&!task.dressedAt){
  /* (A mate's hands 7.251) a medic's care from his bag, when it is with him (mate-hands.ts) */
  const tier=this.careTier(carrier.weapon==='MEDIC'&&carrier.medical>0&&(!S.medicBagWith||S.medicBagWith(this,carrier))?'medic':'buddy',t,w);
  if(tier){carrier.treating=t.id;carrier.treatTier=tier;carrier.treatWound=w;carrier.treatUntil=this.time+CARE[tier].seconds*(this.handlingFactor?this.handlingFactor(carrier):1);
   stay(carrier,'Applying a '+CARE[tier].label+': '+task.targetName,'crouch');task.state='TREAT';task.dressedAt=this.time;this.bringInCover(task,others,t,'Covering the man working on '+task.targetName);
   if(!task.saidDress){task.saidDress=true;this.bringInSay(task,nameOf(this,carrier)+' has reached '+task.targetName+' and is getting a '+CARE[tier].label+' on him.');}
   return true;}
 }
 if((carrier.suppression||0)>.45){stay(carrier,'Down beside '+task.targetName+', waiting for the fire to lift','prone');this.bringInCover(task,others,t);return true;}
 /* Off he goes: where the carry would take him (the rows, an aid post, cover first if they are being watched), or
    back to the collection point if it has nowhere else. */
 if(!carrier.biOverride){carrier.aidPostOverride={x:task.home.x,y:task.home.y};carrier.biOverride=true;}
 if(this.beginDrag(carrier,t)){
  if(!task.saidCarry){task.saidCarry=true;this.bringInSay(task,nameOf(this,carrier)+' has '+task.targetName+' and is bringing him back.');}
  task.state='CARRY';this.bringInEscort(task,others,carrier,'Covering the carry');return true;
 }
 return false;
};

/* ---- RECOVER ---------------------------------------------------------------------------------------------------------- */
P.bringInRECOVER=function(task     ,t     ,up     ){
 if(t.dead&&!task.done)return this.bringInClose(task,'DIED',task.targetName+' died before they could get him in.');
 if(home(this,task,t)&&t.draggedBy==null&&!(t.biHeld===task.id&&task.state==='LEAD'&&dist(t,task.home)>BI.reach.home)){
  task.done=true;this.bringInLetGo(t,task);
  if(t.alive&&!t.incapacitated){t.intent='Back with our own';}
  return this.bringInClose(task,'RECOVERED',task.targetName+' is back at the collection point.');
 }
 const down=t.incapacitated||!t.alive||this.conscious&&!this.conscious(t)||t.vitals&&t.vitals.legs>.55;
 if(down||bleeding(t)&&!task.dressedAt){
  const carrier=up.find((u     )=>u.dragging===t.id)||up.find((u     )=>u.treating===t.id)||up.slice().sort((a     ,b     )=>(a.weapon==='MEDIC'?-50:0)-(b.weapon==='MEDIC'?-50:0)||dist(a,t)-dist(b,t)||a.id-b.id)[0];
  if(dist(carrier,t)>BI.reach.at+3&&carrier.dragging==null){this.bringInApproach(task,t,up,{pace:bleeding(t)?'run':'walk'});return;}
  if(!this.bringInCarry(task,t,up,carrier)&&!task.saidStuck){task.saidStuck=true;this.bringInSay(task,'No way back with '+task.targetName+' from where he lies: holding him there.');}
  return;
 }
 /* On his feet: he comes back with them. */
 if(t.biHeld!==task.id){
  if(dist(up[0],t)>4&&up.every((u     )=>dist(u,t)>4)){this.bringInApproach(task,t,up,{});return;}
  t.biHeld=task.id;t.biHow='led';t.biWasManual=t.manual;t.manual=true;task.leadId=up.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id)[0].id;
  this.bringInSay(task,'They have reached '+task.targetName+': he is coming back with them.');
 }
 const lead=up.find((u     )=>u.id===task.leadId)||up[0];task.leadId=lead.id;
 task.state='LEAD';
 goal(lead,task.home,{near:2,pace:'walk',posture:'crouch',intent:'Bringing '+task.targetName+' back in'});
 this.bringInEscort(task,up.filter((u     )=>u!==lead),lead);
};

/* ---- SECURE ------------------------------------------------------------------------------------------------------------- */
P.bringInSECURE=function(task     ,t     ,up     ){
 if(t.dead)return this.bringInClose(task,'DIED',task.targetName+' is dead.');
 const BR=S.breakModel||{take:{frozen:.98,quiet:.9,alerted:.42},notice:{shout:.5}};
 if(t.biHeld===task.id&&task.state==='HELD'){
  if(home(this,task,t)){
   /* Off the field to the aid post, as breaking.js's detachment takes him: the campaign reads him as brought in. */
   task.done=true;t.snatchedOff=true;t.extractedOff=true;t.editorRemoved=true;t.alive=false;t.carriedBy=null;t.biHeld=null;t.snatched=null;
   return this.bringInClose(task,'SECURED',task.targetName+' is off the field and on his way to the aid post.');
  }
  if(t.incapacitated){const c=up.find((u     )=>u.dragging===t.id)||up[0];this.bringInCarry(task,t,up,c);task.state='HELD';return;}
  const lead=up.find((u     )=>u.id===task.leadId)||up[0];task.leadId=lead.id;
  goal(lead,task.home,{near:2,pace:'walk',posture:'crouch',intent:'Walking '+task.targetName+' in'});
  this.bringInEscort(task,up.filter((u     )=>u!==lead),lead,'Walking in beside him');
  return;
 }
 if(!t.broken&&!t.incapacitated)return this.bringInClose(task,'CAME ROUND',task.targetName+' has pulled himself together.');
 const takers=up.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id).slice(0,2),rest=up.filter((u     )=>!takers.includes(u));
 const nearest=dist(takers[0],t);
 if(task.state==='TAKING'){
  for(const u of takers)stay(u,'Taking hold of him','crouch');
  if(t.alive){t.path=[];t.intent='Struggling';}
  if(this.time<task.takeUntil)return;
  const quiet=task.takeRoll<task.takeChance;
  if(quiet||task.takeRoll<task.takeChance+.25){
   if(!quiet&&this.brokenScuffle)this.brokenScuffle(t);
   t.biHeld=task.id;t.biHow='led';t.snatched=task.id;t.biWasManual=t.manual;t.manual=true;t.roe='hold';t.path=[];
   t.intent=t.incapacitated?'Hurt: being carried in':'Held, and being walked in';
   task.leadId=takers[0].id;task.state='HELD';
   this.bringInSay(task,quiet?'They have hold of '+task.targetName+(t.broken&&t.broken.kind==='freeze'?': he did not fight them.':', quietly.'):task.targetName+' fought, and it was heard, but they have him.');
   return;
  }
  /* He fought free and ran, shouting (breaking.js's own fright and cry). */
  if(this.brokenCry)this.brokenCry(t);
  if(t.broken){t.broken.kind='flee';t.broken.to=this.breakRefuge?this.breakRefuge(t,takers[0]):null;}
  task.state='GOING';task.relocated=(task.relocated||0)+1;task.alerted=false;
  this.bringInSay(task,task.targetName+' fought free and ran, shouting. After him again.');
  return;
 }
 if((task.relocated||0)>BI.secure.tries)return this.bringInClose(task,'FAILED',task.targetName+' keeps running from them.');
 if(this.time<(task.settleUntil||0)){for(const u of up)stay(u,'Letting him settle before going again',dist(u,t)<BI.secure.crawl?'prone':'crouch');return;}
 /* He may see them coming (breaking.js's noticing): a running man runs again, a hiding one curls up and may cry out. */
 if(!task.alerted&&t.broken&&this.brokenNotices&&nearest<30){
  const saw=this.brokenNotices(t,takers);
  if(saw){
   task.alerted=true;
   if(nearest>5){
    const comp=(this.ensurePerson?.(t)?.traits?.composure)??.5;
    if(this.random()<BR.notice.shout*(1.3-comp)&&this.brokenCry){this.brokenCry(t);task.cried=true;}
    if(t.broken.kind==='flee'||t.broken.kind==='hide'){t.broken.kind='flee';t.broken.to=this.breakRefuge?this.breakRefuge(t,saw):null;t.path=[];}
    task.relocated=(task.relocated||0)+1;task.settleUntil=this.time+BI.secure.settle;
    this.bringInSay(task,task.targetName+' saw them coming and '+(t.broken.kind==='flee'?'ran':'curled up tighter')+(task.cried?', crying out':'')+'. After him again.');
    task.alerted=false;return;
   }
  }
 }
 if(nearest<=BI.reach.take){
  task.state='TAKING';
  task.takeUntil=this.time+BI.take[0]+this.random()*(BI.take[1]-BI.take[0]);
  const a=(this.talentOf&&this.talentOf(t)||{}).attr||{strength:.5};
  const comp=(this.ensurePerson?.(t)?.traits?.composure)??.5;
  const frozen=t.incapacitated||t.broken&&(t.broken.kind==='freeze'||t.broken.came);
  const base=frozen?BR.take.frozen:task.alerted?BR.take.alerted:BR.take.quiet;
  const skill=takers.reduce((s     ,u     )=>s+((this.ensurePerson?.(u)?.skills?.handling)??.6),0)/takers.length;
  task.takeChance=clamp(base-((a.strength??.5)-.5)*.2-(comp-.5)*.08+(skill-.7)*.2,.2,.99);
  task.takeRoll=this.random();
  return;
 }
 takers.forEach((u     ,i     )=>{const close=dist(u,t)<BI.secure.crawl;goal(u,i?around(this,t,task.home,1,2,1.1):{x:t.x,y:t.y},{near:i?.8:1.2,pace:'walk',posture:close?'prone':'crouch',intent:close?'Crawling up on him, quietly':'Going for '+task.targetName});});
 /* The rest stay back where he will not see them, watching the ground round him. */
 if(rest.length){const k=Math.min(1,15/Math.max(1,dist(t,task.home))),back={x:t.x+(task.home.x-t.x)*k,y:t.y+(task.home.y-t.y)*k};
  rest.forEach((u     ,i     )=>{const p=around(this,back,t,i,rest.length,1.5);if(dist(u,p)>2)goal(u,p,{near:1.5,pace:'walk',posture:'crouch',intent:'Going to cover the men going for him'});else stay(u,'Covering the men going for him','prone');});}
 task.state='GOING';
};

/* ---- CAPTURE ----------------------------------------------------------------------------------------------------------- */
P.bringInCAPTURE=function(task     ,t     ,up     ){
 const C=BI.capture;
 /* Given himself up: from now he is prisoners.js's — the escort, the column, the cage. */
 if(t.pw&&t.custody===0&&task.state!=='CARRY'&&task.state!=='RESTRAIN'){
  task.done=true;return this.bringInClose(task,'CAPTURED',task.targetName+' has put his hands up: he is a prisoner, and the escort has him.');
 }
 if(t.dead&&!task.done)return this.bringInClose(task,'KILLED',task.targetName+' was killed: they could not take him alive.');
 if(task.state==='CARRY'){
  if(home(this,task,t)&&t.draggedBy==null){task.done=true;return this.bringInClose(task,'CAPTURED',task.targetName+' is in our hands: wounded, and carried back to the collection point.');}
  const c=up.find((u     )=>u.dragging===t.id)||up.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id)[0];
  this.bringInCarry(task,t,up,c);task.state='CARRY';return;
 }
 if(t.incapacitated&&!t.pw){
  const near=up.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id),hands=near[0];
  if(task.state!=='RESTRAIN'){
   if(dist(hands,t)>BI.reach.take){goal(hands,t,{near:1.1,pace:'run',posture:'crouch',intent:'Going to the man they hit'});this.bringInCover(task,near.slice(1),t,'Covering');return;}
   task.state='RESTRAIN';task.restrainUntil=this.time+BI.restrain[0]+this.random()*(BI.restrain[1]-BI.restrain[0]);task.hands=hands.id;
   this.bringInSay(task,task.targetName+' is down. '+nameOf(this,hands)+' is on him: searching him, his weapon away, flex-cuffs.');
  }
  const h=this.unitById(task.hands)||hands;
  stay(h,'Searching and cuffing '+task.targetName,'crouch');this.bringInCover(task,up.filter((u     )=>u!==h),t,'Covering the man cuffing him');
  if(this.time<task.restrainUntil)return;
  this.takePrisoner(t,0,'wounded and taken');
  this.bringInSay(task,task.targetName+' is a prisoner. Carrying him back.');
  task.state='CARRY';
  this.bringInCarry(task,t,up,h);
  return;
 }
 if(t.pw)return this.bringInClose(task,'GONE',task.targetName+' is somebody else\'s prisoner.');
 /* Where he is: as long as somebody of ours can see him. */
 const known=this.knownHostiles?this.knownHostiles(0):[];
 if(known.includes(t))task.lastSeen={x:t.x,y:t.y,t:this.time};
 else if(this.time-task.lastSeen.t>BI.lostAfter)return this.bringInClose(task,'LOST',task.targetName+' has not been seen for '+BI.lostAfter+' s: they have lost him.');
 const at=task.lastSeen,c=centre(up);
 const fightingNow=this.time-(t.shotAt??-99)<C.fighting;
 const others=(u     )=>(u.seen||[]).some((id     )=>{const e=this.entity(id);return e&&e!==t&&e.alive&&e.team!==0&&!e.pw&&dist(e,u)<BI.contactNear;});
 const free=(u     )=>fightingNow||(u.suppression||0)>.3||others(u)?'free':'hold';
 const ordered=up.slice().sort((a     ,b     )=>a.id-b.id);
 /* Two to fire on him, the rest to go round; with three, one fires and two go round. */
 const nSup=ordered.length>=4?2:1,support=ordered.slice(0,nSup),assault=ordered.slice(nSup);
 const dAt=dist(c,at);
 if(task.state==='GOING'&&dAt>C.stage+10){
  const k=(dAt-C.stage)/dAt,stage={x:c.x+(at.x-c.x)*k,y:c.y+(at.y-c.y)*k};
  this.bringInApproach(task,t,up,{at:stage,r:2.5,near:2,pace:'walk',posture:'crouch',intent:'Moving up on '+task.targetName,state:'GOING'});
  for(const u of up){if(u.biFire){u.biFire=false;u.order=null;u.goal=null;}u.roe=free(u);}
  return;
 }
 if(task.state==='GOING'||!task.supportAt){
  /* The support: on the line from him back to them, a rifle's comfortable distance off; the assault: round to his side. */
  const k=C.support/Math.max(1,dist(c,at)),sp={x:at.x+(c.x-at.x)*Math.min(1,k),y:at.y+(c.y-at.y)*Math.min(1,k)};
  task.supportAt=this.standable?this.standable(sp,.3):sp;
  const a=D.atan2(c.y-at.y,c.x-at.x),side=(t.id%2)?1:-1;
  const fp={x:clamp(at.x+D.cos(a)*C.flankOff*.5+D.cos(a+side*1.5708)*C.flank,3,this.map.w-3),y:clamp(at.y+D.sin(a)*C.flankOff*.5+D.sin(a+side*1.5708)*C.flank,3,this.map.h-3)};
  task.flankAt=this.standable?this.standable(fp,.3):fp;
  task.state='SET';task.setAt=this.time;
  this.bringInSay(task,(nSup>1?'Two':'One')+' of them to put fire on '+task.targetName+', '+(assault.length>1?'two':'one')+' to go round and close.');
 }
 const tShot=this.time-(t.shotAt??-99)<3;
 const onUs=t.aimTarget!=null&&up.some((u     )=>u.id===t.aimTarget||u===t.aimTarget);
 const assaultNear=Math.min(...assault.map((u     )=>dist(u,t)));
 /* The support: down where they are, firing on him while he fights (at the ground he was last seen on, when they cannot
    see him), until the assault is close; then they shift. A man who is not firing is watched, not shot: they want him
    alive. Either way they fire at anybody else who fires at them. */
 const fighting=this.time-(t.shotAt??-99)<C.fighting;
 support.forEach((u     ,i     )=>{
  const p=around(this,task.supportAt,at,i,support.length,1.5);
  if(dist(u,p)>2){goal(u,p,{near:1.2,pace:'walk',posture:'crouch',intent:'Getting a view of '+task.targetName});u.roe=free(u);if(u.biFire){u.biFire=false;u.order=null;u.goal=null;}return;}
  stay(u,assaultNear>C.shift&&fighting?'Firing on '+task.targetName:assaultNear>C.shift?'Watching '+task.targetName+', ready to fire':'Fire shifted: watching his friends','prone');
  if(assaultNear>C.shift&&fighting&&!t.incapacitated){u.roe='free';u.order='suppress';u.goal={x:at.x,y:at.y};u.biFire=true;}
  else{if(u.biFire){u.order=null;u.goal=null;u.biFire=false;}u.roe=others(u)||(u.suppression||0)>.3?'free':'hold';}
 });
 /* The assault: round to his side, then in, holding their fire unless he fires at them. */
 const atFlank=assault.every((u     )=>dist(u,task.flankAt)<4);
 const quiet=this.time-(t.shotAt??-99)>C.quiet;
 if(task.state==='SET'&&atFlank&&((t.suppression||0)>.5||quiet||this.time-task.setAt>C.waitAtFlank)){task.state='CLOSE';this.bringInSay(task,'Going in on '+task.targetName+'.');}
 if(task.state==='SET'&&this.time-task.setAt>C.waitAtFlank*3&&!atFlank){task.state='CLOSE';}
 assault.forEach((u     ,i     )=>{
  u.roe=tShot||onUs||(u.suppression||0)>.5||others(u)?'free':'hold';
  if(task.state==='CLOSE')goal(u,i?around(this,t,task.flankAt,1,2,1.5):{x:t.x,y:t.y},{near:1.4,pace:quiet?'run':'walk',posture:'crouch',intent:'Closing on '+task.targetName+': "Hands up! Drop it!"'});
  else goal(u,around(this,task.flankAt,at,i,assault.length,1.2),{near:1.5,pace:'walk',posture:'crouch',intent:'Going round to '+task.targetName+'\'s side'});
 });
 /* At arm's length and he neither gives up nor goes down: what is left is hands on him, which is the melee update's. */
 if(task.state==='CLOSE'&&assaultNear<2){task.handsSince??=this.time;if(this.time-task.handsSince>20)return this.bringInClose(task,'FAILED','On top of '+task.targetName+', and he will neither give up nor go down: taking a man by hand is for the coming melee update.');}
 else task.handsSince=null;
};

/* ---- RESCUE ------------------------------------------------------------------------------------------------------------- */
P.bringInRESCUE=function(task     ,t     ,up     ){
 const p=pro(this,t);
 if(t.dead)return this.bringInClose(task,'DIED',task.targetName+' is dead.');
 if(t.zombie)return this.bringInClose(task,'TURNED',task.targetName+' has turned.');
 if((task.state==='LEAD'||task.state==='CARRY')&&home(this,task,t)&&t.draggedBy==null){
  task.done=true;
  if(t.biHeld!==task.id){t.biHeld=task.id;t.biWasManual=t.manual;t.manual=true;}
  t.biHow='safe';t.biSafe=task.id;t.path=[];t.intent='Safe behind our lines';
  if(t.civ){t.civ.met=true;t.civ.told=true;}
  return this.bringInClose(task,'RESCUED',task.targetName+' is safe behind our lines.');
 }
 if(t.incapacitated||task.state==='CARRY'){
  const c=up.find((u     )=>u.dragging===t.id)||up.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id)[0];
  if(dist(c,t)>BI.reach.at+3&&c.dragging==null){this.bringInApproach(task,t,up,{pace:'run'});return;}
  this.bringInCarry(task,t,up,c);if(task.state!=='TREAT')task.state='CARRY';return;
 }
 if(task.state==='LEAD'){
  const lead=up.find((u     )=>u.id===task.leadId)||up[0];task.leadId=lead.id;
  goal(lead,task.home,{near:2,pace:'walk',posture:'crouch',intent:'Taking '+task.targetName+' to safety'});
  this.bringInEscort(task,up.filter((u     )=>u!==lead),lead);
  return;
 }
 const near=up.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id),first=near[0];
 if(task.state==='TALK'){
  stay(first,'"Come with us. Stay right behind me."','crouch');
  if(this.time<task.talkUntil)return;
  t.biHow='led';task.leadId=first.id;task.state='LEAD';
  this.bringInSay(task,task.targetName+' is coming with them.');
  return;
 }
 if(dist(first,t)<=BI.reach.talk){
  const fear=t.civ?clamp(t.civ.fear||0,0,1):.5;
  task.state='TALK';task.talkUntil=this.time+BI.talk[0]+(BI.talk[1]-BI.talk[0])*fear;
  t.biHeld=task.id;t.biHow='still';t.biWasManual=t.manual;t.manual=true;t.path=[];
  this.bringInSay(task,nameOf(this,first)+' has reached '+task.targetName+' and is talking '+p.him+' round.');
  return;
 }
 let z=false;if(this.forInfectedNear)this.forInfectedNear(t.x,t.y,20,(v     )=>{if(v&&v.zombie&&v.alive)z=true;});
 this.bringInApproach(task,t,up,{pace:z?'run':'walk',posture:z?'stand':'crouch'});
};

/* ---- ARREST ------------------------------------------------------------------------------------------------------------- */
P.bringInARREST=function(task     ,t     ,up     ){
 const p=pro(this,t),now=this.time;
 if(t.dead)return this.bringInClose(task,'DIED',task.targetName+' is dead.');
 if(t.zombie)return this.bringInClose(task,'TURNED',task.targetName+' has turned.');
 const offs=up.slice().sort((a     ,b     )=>(a.id===task.contact?-1:0)-(b.id===task.contact?-1:0)||dist(a,t)-dist(b,t)||a.id-b.id);
 const o=offs[0],cover=offs[1]||null;task.contact=o.id;
 const d=dist(o,t),rec=armedRec(t);
 const CA=S.civArmsModel&&S.civArmsModel.police||{comply:{base:.55,trust:.35,fear:.4,job:.4},react:[.3,.6]};
 const say=(line     ,every      )=>{if(now-(task.saidAt||-99)<(every||0))return;task.saidAt=now;this.policeLog?this.policeLog('ARREST',o,line,0):null;};
 /* In custody: at the car. */
 if(task.state==='CUSTODY'&&t.incapacitated){task.state='CARRY';this.bringInSay(task,task.targetName+' is down: carrying '+p.him+' to the car.');}
 if(task.state==='CUSTODY'){
  if(dist(t,task.home)<3){task.done=true;t.biHow='custody';t.inCustody=true;t.path=[];t.intent='Under arrest: cuffed, in the back of the car';
   return this.bringInClose(task,'ARRESTED',task.targetName+' is under arrest and in the back of the car.');}
  goal(o,task.home,{near:1.5,pace:'walk',posture:'stand',intent:'Walking '+task.targetName+' to the car'});
  if(cover)this.bringInEscort(task,[cover],o,'Covering the officer with the prisoner');
  return;
 }
 /* Wounded: cuffed where he lies, then carried, for the ambulance. */
 if(t.incapacitated&&task.state!=='CARRY'&&!t.biCuffed){
  if(d>BI.reach.hands+.4){goal(o,t,{near:1,pace:'run',posture:'stand',intent:'Going to him'});return;}
  if(task.state!=='CUFF'){task.state='CUFF';task.cuffFor=BI.cuff.comply[0]+this.random()*(BI.cuff.comply[1]-BI.cuff.comply[0]);task.cuffUntil=null;}
 }
 if(task.state==='CARRY'){
  if(home(this,task,t)&&t.draggedBy==null){task.done=true;t.inCustody=true;return this.bringInClose(task,'ARRESTED',task.targetName+' is under arrest, wounded, at the car for the ambulance.');}
  this.bringInCarry(task,t,up,up.find((u     )=>u.dragging===t.id)||o);return;
 }
 /* Deadly force, only as the law allows it: the gun pointed at an officer, or fired at a person. */
 const firedAtPerson=!!(rec&&rec.fireAt!=null&&now-(t.shotAt??-99)<1.2);
 const pointed=rec&&rec.state==='drawn'&&(firedAtPerson||now<(rec.turnUntil||0)||t.aimTarget!=null&&up.some((u     )=>u.id===t.aimTarget||u===t.aimTarget));
 if(pointed&&!t.incapacitated){
  if(task.threatAt==null){task.threatAt=now+CA.react[0]+this.random()*(CA.react[1]-CA.react[0]);}
  if(now>=task.threatAt){
   for(const u of up){u.fireAt=t;u.biFire=true;u.roe='free';stay(u,'Engaging: '+(firedAtPerson?'he fired at a person':'he pointed the gun at an officer'),'stand');}
   if(!task.saidDeadly){task.saidDeadly=true;this.bringInSay(task,'Deadly force: '+task.targetName+' '+(firedAtPerson?'fired at a person':'pointed the gun at an officer')+'.');}
   return;
  }
 }else{task.threatAt=null;for(const u of up)if(u.biFire){u.fireAt=null;u.biFire=false;}}
 /* Hands on: the cuffs. */
 if(task.state==='CUFF'){
  if(d>BI.reach.hands){goal(o,t,{near:.9,pace:'walk',posture:'stand',intent:'Hands on: the cuffs'});}
  else{stay(o,'Cuffing '+task.targetName,'crouch');if(task.cuffUntil==null)task.cuffUntil=now+(task.cuffFor||BI.cuff.comply[0]);}
  if(cover)this.bringInCover(task,[cover],t,'Cover officer: on him');
  t.biHeld=task.id;if(t.biWasManual===undefined){t.biWasManual=t.manual;}t.manual=true;
  const locked=now<(t.taserUntil||0)||t.incapacitated||now<(t.biOC||0)||task.complied;
  t.biHow=t.incapacitated||now<(t.taserUntil||0)?'down':'still';
  /* The cycle runs out with the cuffs not on: another pull of the trigger through the same probes, or he fights. */
  if(!locked&&!t.biCuffed){
   if(task.probes&&(task.recycled|0)<BI.recycle&&d<(S.taserModel?S.taserModel.range:7.6)){task.recycled=(task.recycled|0)+1;t.taserUntil=now+(S.taserModel?S.taserModel.cycle:5);if(!(this.taserRecycle&&S.probesModel&&S.probesModel.on===true)){t.posture='prone';t.path=[];}else if(!this.taserRecycle(t))t.taserUntil=now;say('"Stop resisting! Hands behind your back!" — another cycle');return;}
   const a=(this.bodyOf?this.bodyOf(t).strength.index:1),sk=clamp(.5+(a-1)*.6,0,1);
   const K=BI.takedown,pr=clamp(K.base+K.second*(up.length-1)-K.strength*(sk-.5),.1,.95);
   if(d>BI.reach.hands+.3)return;
   task.tries=(task.tries|0)+1;
   if(this.random()<pr){task.complied=true;this.bringInSay(task,'Taken down: '+task.targetName+' is on the ground.');}
   else{
    t.biHeld=null;t.biHow=null;if(t.biWasManual!==undefined){t.manual=t.biWasManual;t.biWasManual=undefined;}
    task.state='LADDER';task.probes=false;task.recycled=0;
    this.bringInSay(task,task.targetName+' fought '+p.his+' way free of the cuffs.');
    if(task.tries>=K.tries)return this.bringInClose(task,'FAILED',task.targetName+' fought them off: getting the cuffs on a man who will not is the coming melee update\'s.');
    return;
   }
  }
  if(d>BI.reach.hands+.3||task.cuffUntil==null||now<task.cuffUntil)return;
  t.biCuffed=true;t.arrested={at:now,by:o.id};
  if(rec){rec.state='seized';t.townArmed=null;if(t.routine)t.routine.unarmed=true;}
  t.roe='hold';t.roeOrder='hold';t.fireAt=null;t.aimTarget=null;
  t.biHow=t.incapacitated?'down':'led';task.leadId=o.id;
  this.bringInSay(task,task.targetName+' is cuffed'+(rec?', the gun taken off '+p.him:'')+'.');
  if(t.incapacitated){task.state='CARRY';this.bringInCarry(task,t,up,o);return;}
  task.state='CUSTODY';return;
 }
 /* Up the ladder: commands, then the TASER, then OC, then hands. */
 const reach=(S.policeKnowModel&&S.policeKnowModel.command)||{every:3.2,reach:25,shout:22};
 if(d>18){goal(o,t,{near:12,pace:'walk',posture:'stand',intent:'Going to '+task.targetName});if(cover)goal(cover,around(this,t,o,1,2,13),{near:2,pace:'walk',posture:'stand',intent:'Cover officer'});task.state='GOING';return;}
 task.state='LADDER';
 if(cover){if(dist(cover,t)>14||dist(cover,t)<4)goal(cover,around(this,t,o,1,2,9),{near:2,pace:'walk',posture:'stand',intent:'Cover officer: gun on him'});else stay(cover,'Cover officer: gun on him','stand');}
 const cuff=(k     ,line      )=>{task.state='CUFF';task.cuffFor=BI.cuff[k][0]+this.random()*(BI.cuff[k][1]-BI.cuff[k][0]);task.cuffUntil=null;if(line)this.bringInSay(task,line);};
 if(task.complied||now<(t.biOC||0)){cuff(task.complied?'comply':'resist');return;}
 if(now<(t.taserUntil||0)){task.probes=true;cuff('resist','Both probes in: '+task.targetName+' is down. Cuffing under power.');return;}
 /* He put the gun down when told (civ-arms.js decided it): that is compliance. */
 if(rec&&rec.state==='down'){task.complied=true;return;}
 if(now-(task.cmdAt??-99)>=reach.every){
  task.cmdAt=now;task.cmds=(task.cmds|0)+1;
  this.policeShout?.(o,reach.shout||22,'command');
  const line=rec&&rec.state==='drawn'?(task.cmds<=1?'"POLICE! DROP THE GUN! DROP IT!"':'"DROP THE GUN! SHOW ME YOUR HANDS!"'):(task.cmds<=1?'"POLICE! STOP! SHOW ME YOUR HANDS!"':'"GET ON THE GROUND! NOW!"');
  stay(o,'Commands: '+line,'stand');
  if(task.cmds===1)this.bringInSay(task,nameOf(this,o)+': '+line);
  if(rec&&rec.state==='drawn'&&S.civArmsModel&&S.civArmsModel.on===true&&this.town){
   /* civ-arms.js's man decides, on hearing it (civArmsPre). */
   rec.cmd={by:o.id,at:now,n:this._caCmd=(this._caCmd|0)+1};
  }else if(d<=reach.reach){
   /* A man without a gun in his hand: the same figures (civ-arms.js), his trust and his fear past his nerve. */
   const T=this.town,PP=T&&T.reg&&T.reg.persons,trust=PP&&t.pid!=null&&t.pid<T.reg.count&&PP.trust?PP.trust[t.pid]:.5;
   const fear=t.civ?clamp(t.civ.fear||0,0,1):.3,nerve=t.civ?clamp(t.civ.nerve??.5,0,1):.5,over=Math.max(0,fear-nerve);
   const pc=clamp(CA.comply.base+CA.comply.trust*trust-CA.comply.fear*over,.05,.98);
   if(this.random()<pc){task.complied=true;t.biHeld=task.id;t.biHow='still';if(t.biWasManual===undefined)t.biWasManual=t.manual;t.manual=true;t.path=[];t.intent='Hands up: "Okay! Okay!"';
    this.bringInSay(task,task.targetName+' puts '+p.his+' hands up.');return;}
   t.intent=t.intent||'Ignoring the commands';
  }
  return;
 }
 /* Not complying after two commands: the TASER (the contact officer; with a gun in his hand, only with a cover officer
    on him), OC close in when the cartridges are gone. */
 if((task.cmds|0)>=2){
  const T=o.police&&o.police.taser,TM=S.taserModel||{range:7.6,least:1.2};
  const gun=rec&&rec.state==='drawn';
  if(T&&T.cartridges>0&&(!gun||cover)){
   if(d>TM.range-1.4||d<TM.least+.3){goal(o,around(this,t,o,0,1,5.5),{near:1,pace:'walk',posture:'stand',intent:'Closing to TASER range'});return;}
   stay(o,'TASER out','stand');
   if(task.taserUp==null){task.taserUp=now+(TM.draw||1.4);return;}
   if(now<task.taserUp)return;
   task.taserUp=null;
   const res=this.taserFire?this.taserFire(o,t):{fired:false};
   if(res.fired)this.bringInSay(task,'TASER: '+(res.lockout?'both probes in, '+task.targetName+' goes down':res.why||'no effect')+'.');
   if(res.lockout){task.probes=true;t.biHeld=task.id;t.biHow='down';if(t.biWasManual===undefined)t.biWasManual=t.manual;t.manual=true;}
   return;
  }
  if(!gun&&o.police&&o.police.oc>0){
   if(d>3.5){goal(o,t,{near:3,pace:'walk',posture:'stand',intent:'Closing with the OC spray'});return;}
   const eff=this.ocSpray?this.ocSpray(o,t):false;
   if(eff&&this.random()<BI.oc.works){t.biOC=now+BI.oc.blind[0]+this.random()*(BI.oc.blind[1]-BI.oc.blind[0]);t.biHeld=task.id;t.biHow='still';if(t.biWasManual===undefined)t.biWasManual=t.manual;t.manual=true;
    this.bringInSay(task,'OC in '+task.targetName+'\'s face: '+p.he+' stops, eyes streaming.');}
   else this.bringInSay(task,'OC in '+task.targetName+'\'s face, and '+p.he+' keeps going.');
   return;
  }
  if(!gun){cuff('resist','Hands on '+task.targetName+'.');return;}
 }
 if(rec&&rec.state==='drawn'){task.standoff??=now;if(now-task.standoff>BI.standoff)return this.bringInClose(task,'STANDOFF',task.targetName+' will not put the gun down: the officers hold a perimeter on '+p.him+'.');}
};

/* ---- BODY --------------------------------------------------------------------------------------------------------------- */
P.bringInBODY=function(task     ,t     ,up     ){
 if(!t.dead)return this.bringInClose(task,'ALIVE',task.targetName+' is not dead.');
 let dragger=up.find((u     )=>u.id===task.dragger)||null;
 if(task.dragger!=null&&!dragger){
  const old=this.unitById(task.dragger);if(old&&old.bodyCarry&&old.bodyCarry.bi)old.bodyCarry=null;
  if(t.carriedBy===task.dragger){t.carriedBy=null;t.bodyFetchBy=null;}
  task.dragger=null;
 }
 if(dragger&&t.carriedBy===dragger.id){
  if(dist(dragger,task.home)<1.6||home(this,task,t)){
   /* Laid out: in the dead row of the collection point, when there is one. */
   const svc=this.medical&&this.medical.teams&&this.medical.teams[0];
   const slot=svc&&svc.site&&this.ccpSlot?this.ccpSlot(svc,t):null;
   const p=slot||{x:dragger.x,y:dragger.y,angle:0};
   t.x=p.x;t.y=p.y;t.carriedBy=null;t.bodyFetchBy=null;t.laidOut={x:p.x,y:p.y,angle:p.angle||0,at:this.time};t.bodyRecovered=true;
   if(svc&&slot)svc.bodies=(svc.bodies|0)+1;
   dragger.bodyCarry=null;task.dragger=null;task.done=true;
   this.recordPersonal?.(dragger,'Brought in a body');
   return this.bringInClose(task,'BROUGHT IN',task.targetName+'\'s body is laid out at the collection point.');
  }
  if((dragger.suppression||0)>.45){stay(dragger,'Down with the body, waiting for the fire to lift','prone');}
  else goal(dragger,task.home,{near:1.2,pace:'walk',posture:'crouch',intent:'Bringing in the body of '+task.targetName});
  this.bringInEscort(task,up.filter((u     )=>u!==dragger),dragger,'Covering the man with the body');
  return;
 }
 const near=up.slice().sort((a     ,b     )=>dist(a,t)-dist(b,t)||a.id-b.id),first=near[0];
 if(dist(first,t)<=1.6&&t.carriedBy==null){
  first.bodyCarry={id:t.id,phase:'drag',since:this.time,bi:task.id};t.carriedBy=first.id;t.bodyFetchBy=first.id;task.dragger=first.id;
  stay(first,'Taking hold of the body','crouch');task.state='DRAG';
  this.bringInSay(task,nameOf(this,first)+' has '+task.targetName+'\'s body: dragging it back, low.');
  return;
 }
 if(t.carriedBy!=null&&t.carriedBy!==first.id)return this.bringInClose(task,'TAKEN','Somebody else has the body.');
 this.bringInApproach(task,t,up,{});
};

/* ---- hooks ---------------------------------------------------------------------------------------------------------- */

const baseStep=P.step,baseThink=P.thinkUnit,baseMembers=P.sectionMembers;
P.step=function(dt     ){
 baseStep.call(this,dt);
 if(this.bringIn&&this.bringIn.tasks.length&&!this.result)this.stepBringIn(dt);
};
/* A man on the task: his drill, not his section's. He still shoots through the ordinary firing path. */
P.bringInThink=function(u     ){
 const task=this.bringInTaskById(u.biTask);
 if(!task||!task.open){this.bringInRelease(u,'Back to his section');return false;}
 this.perceive?.(u);
 if(u.dragging!=null){if(this.continueDrag)this.continueDrag(u);return true;}
 if(u.carryingFor!=null&&this.unitById(u.carryingFor)?.dragging!=null)return true;
 if(u.treating!=null){if(this.continueTreatment&&this.continueTreatment(u))return true;}
 if((u.suppression||0)>BI.pinnedAt&&!(u.bodyCarry&&u.bodyCarry.bi)){u.posture='prone';u.path=[];u.intent='Pinned short of '+task.targetName;return true;}
 const g=u.biGoal;
 if(!g)return true;
 const d=dist(u,g);
 if(d<=g.near){u.path=[];}
 else{
  const moved=!u.biRouteTo||Math.abs(u.biRouteTo.x-g.x)>2||Math.abs(u.biRouteTo.y-g.y)>2;
  if(!u.path.length||moved||this.time>=(u.biRouteAt||0)){
   u.path=d<3&&!this.blocked(g.x,g.y,.25)?[{x:g.x,y:g.y}]:this.pathTo(u,g);
   if(!u.path.length&&d>1.5)u.path=[{x:g.x,y:g.y}];
   u.biRouteAt=this.time+4;u.biRouteTo={x:g.x,y:g.y};
  }
 }
 u.posture=g.posture;u.pace=g.pace;u.intent=g.intent;
 return true;
};
/* The man they have hold of, or are talking to, or are keeping safe. */
P.bringInHeldThink=function(u     ){
 const task=this.bringInTaskById(u.biHeld);
 const how=u.biHow;
 if(how==='safe'||how==='custody'){
  /* Behind our lines he stays; with one of them on him he does what anybody would. */
  let close=false;
  if(how==='safe'){if(this.forInfectedNear)this.forInfectedNear(u.x,u.y,8,(v     )=>{if(v&&v.zombie&&v.alive)close=true;});else for(const v of this.units)if(v.zombie&&v.alive&&dist(v,u)<8)close=true;}
  if(close)return false;
  this.perceive?.(u);u.path=[];u.posture=how==='custody'?'stand':'crouch';
  if(u.civ){u.civ.fear=Math.max(0,(u.civ.fear||0)-.002);}
  return true;
 }
 if(!task||!task.open){this.bringInLetGo(u,{id:u.biHeld});return false;}
 this.perceive?.(u);
 if(how==='down'||how==='still'){u.path=[];u.posture=how==='down'?'prone':u.civilian?'stand':'crouch';if(how==='still'&&u.civ)u.civ.fear=Math.max(0,(u.civ.fear||0)-.01);return true;}
 if(how==='led'){
  const lead=this.unitById(task.leadId);
  if(!lead||!lead.alive||lead.incapacitated){u.path=[];u.posture='crouch';u.intent='Waiting with them';return true;}
  const a=lead.angle||0,slot={x:lead.x-D.cos(a)*BI.lead,y:lead.y-D.sin(a)*BI.lead};
  const d=dist(u,slot);
  if(d<.3)u.path=[];
  else if(d<4&&!this.blocked(slot.x,slot.y,.25))u.path=[slot];
  else if(!u.path.length||this.time>=(u.biRouteAt||0)){u.path=this.pathTo(u,slot);u.biRouteAt=this.time+1;}
  const run=lead.pace==='run'||d>5;
  u.pace=run?'run':'walk';u.posture=u.civilian?'stand':'crouch';
  if(u.civ){u.civ.speed=Math.max(u.civ.speed||0,(run?2.4:1.3)*(u.civ.fit||.8));u.civ.pace=u.pace;}
  u.intent=task.kind==='ARREST'?'Cuffed, being walked to the car':task.kind==='RESCUE'?'Going with them, to safety':task.kind==='SECURE'?'Held, and being walked in':'Coming back in with them';
  return true;
 }
 return false;
};
P.thinkUnit=function(u     ){
 if(u&&this._biOut!==undefined){
  if(u.biTask!=null&&u.alive&&this.bringInThink(u))return;
  if(u.biHeld!=null&&u.alive&&!u.pw&&this.bringInHeldThink(u))return;
 }
 return baseThink.call(this,u);
};
/* A man on the task does not wait for people tagging along behind his squad (outbreak.js's escort): he has his own job. */
const baseMoveF=P.movementFactor,basePace=P.choosePace;
const noWait=(sim     ,u     ,f     )=>{const O=sim.outbreak,e=O&&O.escorts?O.escorts[u.squad]:null;if(!e||!e.wait)return f();e.wait=false;try{return f();}finally{e.wait=true;}};
if(baseMoveF)P.movementFactor=function(u     ){if(u&&u.biTask!=null)return noWait(this,u,()=>baseMoveF.call(this,u));return baseMoveF.call(this,u);};
if(basePace)P.choosePace=function(u     ){if(u&&u.biTask!=null)return noWait(this,u,()=>basePace.call(this,u));return basePace.call(this,u);};
/* A man away on the task is not in his section's drill while he is gone. */
if(baseMembers)P.sectionMembers=function(key     ){
 const men=baseMembers.call(this,key);
 if(!this._biOut)return men;
 return men.filter((u     )=>u.biTask==null);
};
/* The ordinary first aid does not walk a man of the task off it to somebody else's casualty. */
const baseFind=P.findCasualty;
if(baseFind)P.findCasualty=function(u     ){if(u&&u.biTask!=null)return null;return baseFind.call(this,u);};
/* Check fire: the man a fire team is taking is not shot by the rest of ours while he is not fighting. */
const baseSelect=P.selectTarget;
if(baseSelect)P.selectTarget=function(u     ,visible     ){
 if(this._biCheck&&this._biCheck.size&&u&&u.team===0&&visible&&visible.length){
  const C=BI.capture;
  visible=visible.filter((v     )=>!this._biCheck.has(v.id)||this.time-(v.shotAt??-99)<C.fighting);
 }
 return baseSelect.call(this,u,visible);
};
/* A man of theirs being cuffed by the police, or a townsman held, does not fire. */
const baseShoot=P.shoot;
if(baseShoot)P.shoot=function(u     ,target     ,...rest       ){if(u&&(u.biCuffed||u.biHeld!=null&&(u.biHow==='still'||u.biHow==='down'||u.biHow==='led')))return;return baseShoot.call(this,u,target,...rest);};

/* ---- what the interface reads ---------------------------------------------------------------------------------------- */

P.bringInReport=function(){
 const B=this.bringIn,out     ={open:[],history:B?B.history.slice():[]};
 if(B)for(const t of B.tasks){if(!t.open)continue;
  const team=t.team.map((id     )=>this.unitById(id)).filter(Boolean);
  out.open.push({id:t.id,kind:t.kind,by:t.by,team:t.teamName,target:t.targetName,targetId:t.targetId,state:t.state,seconds:Math.round(this.time-t.raisedAt),
   up:team.filter((u     )=>u.alive&&!u.incapacitated&&u.biTask===t.id).length,of:t.size,narrative:t.narrative.slice(0,5)});}
 if(this.extraction)for(const t of this.extraction.tasks)if(t.open)out.open.push({id:t.id,kind:'RECOVER',by:'detachment',team:t.detachment,target:t.casualtyName,targetId:t.casualtyId,state:t.state,
  seconds:Math.round(this.time-t.raisedAt),up:t.team.map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.incapacitated).length,of:t.team.length,narrative:(t.narrative||[]).slice(0,5)});
 if(this.hunt)for(const t of this.hunt.tasks)if(t.open)out.open.push({id:t.id,kind:t.friendly?'SECURE':'CAPTURE',by:'detachment',team:t.detachment,target:t.targetName,targetId:t.targetId,state:t.state,
  seconds:Math.round(this.time-(t.raisedAt??t.startedAt??this.time)),up:(t.team||[]).map((id     )=>this.entity(id)).filter((u     )=>u&&u.alive&&!u.incapacitated).length,of:(t.team||[]).length,narrative:(t.narrative||t.log||[]).slice(0,5)});
 return out;
};

root.CinderBringIn={KINDS,LABEL,model:BI,
 options:(sim     ,t     ,o     )=>S.bringInOptions(sim,t,o),
 order:(sim     ,t     ,kind     ,team     )=>sim?sim.orderBringIn(t,kind,team):{ok:false,why:'There is no battle.'},
 cancel:(sim     ,t     )=>sim?sim.cancelBringIn(t):{ok:false,why:'There is no battle.'},
 report:(sim     )=>sim?sim.bringInReport():{open:[],history:[]}};
})(typeof globalThis!=='undefined'?globalThis:this);
