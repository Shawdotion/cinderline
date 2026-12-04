/* GENERATED from src/pristan-barge.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — THE BARGE: the ammunition barge loading at the quay, sunk at her mooring by men from the water (a mission
   registered with mode-pristan.js).

   THE JOB. An ammunition barge lies along the quay of the lower port, loading for the Line's guns under hooded lamps: a
   crane over her holds, dockers between the wagons and the gangway, a clerk with a lamp, her watchman on the deck, the
   quay's post with its searchlight a few metres off. Sink her where she lies: charges on her hull below the waterline, on
   a delay, and away before they go; unseen if that can be done.

   THE FORCE, by trade. A SEAL element of eight in two combat rubber raiding craft they drive themselves (each boat its own
   coxswain and boat keeper), two of them swimmers in drysuits on rebreathers; and the SOC-R with its crew of four SWCC,
   which has brought the boats in tow down the main channel to a drop-off above the island's point and holds there with
   its guns, coming down if called. The drop-off is above the island and the map's edge is at the island's point, so the
   battle opens with the boats just cast off at the edge and the SOC-R holding beyond it: idling a hundred metres from the
   island's post all night, a ten-metre gunboat would be seen (it was, at 73 s, in the first run). Called, she comes in at
   the same edge. Any other trade goes in the same boats, eight men: pararescuemen are combat divers
   (fins and drysuits, but open circuit: their bubbles show); Rangers and the line are issued fins and drysuits for the
   job, as a commander would issue them, and are what their schools made them in the water. Every man in the boats wears a
   drysuit and a vest: the Vir at the thaw is a degree or two over freezing.

   WHAT DECIDES IT is nobody's script: the plan the planner reads off the ground from what we believe (the drop-off, the
   drift down the side of the channel the believed eyes see least of, the swimmers' entry above her river side so that the
   current brings them onto her, the boats waiting below her); the current; the work's own cycle; the quay's searchlight;
   the boatyard's dogs; the island's post; the launch on its round with its light now and then; a docker's nerve.

   OUR SIDE'S OWN ACTS, here because they are this place's: compromised short of the swimmers' entry, the plan turns the
   boats back up the river (sof-plan.js); they and any boats the plan has sent away go on up it and off the map, by the
   island's side. The SOC-R is called down when
   a boat of ours or a man in one is hit, or a man is left in the water when the boats have gone: she stands upstream of
   our boats with her guns; with no boat left she goes for each man in the water (and, by him, drifts with him, engines
   off, while he gets to her side: held against the current she would leave him drifting off her; a man who cannot swim
   she comes alongside and hauls in); she goes when nothing of ours is left on the water but her.

   THE MEASURES: the barge sunk, and when (the charges on, fired, her deck awash, gone down; her cargo going up); the team
   out; compromised, when and by whom, as we believed it and as it was; how the alarm travelled; defensive fire on the
   water; civilians harmed. The battle ends when every man of ours is out (or dead or taken) and the charges have done
   what they will; or at the operation's clock.

   Figures are EST unless a source is named. */
(function(){
'use strict';
const {Simulation:S,dist}=CinderSim;
const PM=S.pristanMissions;if(!PM||!PM.register)return;

const BG     ={
 /* the element by boat: four a boat, its coxswain and boat keeper among them, a swimmer in each; the element's leader in
    the first, its machine gunner in the second */
 boats:[{key:'BOAT 1',role:'assault',name:'the first boat',roles:['RIFLE','RIFLE','RIFLE','MEDIC'],lead:0,swimmer:1,cox:2,keeper:3},
        {key:'BOAT 2',role:'support',name:'the second boat',roles:['MG','RIFLE','RIFLE','RIFLE'],lead:-1,swimmer:1,cox:2,keeper:3}],
 /* the SOC-R's crew: the helmsman and three gunners */
 socr:['HELM','GUN','GUN','GUN'],
 /* where the SOC-R has cast the boats off: the backwater's north edge, above the island's point (the main channel is off
    the map, DESIGN 7.2): the plan's drop-off once the plan is read (loaded, below), this until then. The SOC-R holds above
    the island, off the map, and comes in at the same edge when called. Their way out is the way they came, up the island's
    side of the channel: a craft going upstream keeps to the slack water by the bank on the side it makes for (craft.js),
    and on the quay's side that runs it under the fuel jetty and into the barges at the quay (the SOC-R stuck at the
    jetty for the rest of a trial of seed 11). The exit point is short of the edge: a craft is off the map when it gets
    there within ten metres of the edge (craft.js), and a ten-metre hull heading north cannot get its middle nearer than six. */
 start:{x:186,y:10},exit:{x:140,y:8},side:140,
 /* the swimmers' kit by trade (trades.js sofKit) */
 kit:{seal:{swimmer:true,rebreather:true},pj:{swimmer:true},delta:{swimmer:true},ranger:{swimmer:true},infantry:{swimmer:true},swcc:{swimmer:true},cct:{swimmer:true}},
 /* a barge whose charges have all gone off and which has not gone down this long after the last of them has settled (s):
    she is awash within about 200 s of a charge that will sink her (craft.js's measure, A5) */
 settle:300,
 /* the SOC-R called down stands this far upstream of the boats (m). Picking men out of the water: she stands off a man
    this far on the stream's side, toward the channel's middle (x m); drifts once she is this near him (m), calling every man
    within this (m); a line on a man who cannot swim within this (m); and gives the rest up when nobody has come aboard for
    this long (s) */
 cover:60,stand:12,mid:186,pick:25,call:120,line:9,tryFor:240,
 /* a swimmer at his work with no boat of ours left who has got no nearer her in this long (s) is called back */
 stall:120
};
PM.barge=BG;

const gone=(c     )=>!c||c.state==='SUNK'||c.state==='GONE';
const lead=(sim     ,J     )=>{const u=sim.unitById(J.leader);return u?(sim.ensurePerson?sim.ensurePerson(u).name:'the leader'):'the leader';};
const fates=(sim     ,ids     )=>{const f     ={in:0,out:0,dead:0,taken:0};for(const id of ids){const u=sim.unitById(id);if(u)f[sim.pristanFate(u)]++;}return f;};
/* the barge's state as craft.js keeps it (only once a charge is on her: asked for earlier, craft.js would make the record) */
const hullOf=(sim     ,J     )=>(sim.rcHulls||[]).find((s     )=>s.ref===J.hull)||null;
const chargesOf=(sim     ,J     )=>{const s=hullOf(sim,J);return s?(sim.hullCharges||[]).filter((c     )=>c.hull===s.id):[];};
/* Away up the river and off the map: across to the island's side first, straight over (a short way across and down is
   steered straight), then up it by the slack water along that bank (craft.js keeps a craft going upstream to the bank on
   its own side: from the quay's side that is under the fuel jetty and into the barges, where a SOC-R stuck fast in two
   trials). Asked again each turn: a craft on its first leg goes on to the edge once it is across. */
function goOut(sim     ,c     ,J     ,throttle     ){
 if(gone(c))return;
 const legs=J.legs||(J.legs={}),L=legs[c.id]||(legs[c.id]={leg:c.x>BG.side+20?1:2});
 if(L.leg===1){
  if(!L.sent){L.sent=true;sim.rcTo(c,{x:BG.side,y:c.y+10},{throttle});}
  else if(c.x<BG.side+15||c.task&&c.task.done)L.leg=2;
 }
 if(L.leg===2&&!L.up){L.up=true;sim.rcTo(c,J.exit,{throttle,leave:true});}
}
/* The SOC-R in at the north edge with her crew of four boat crewmen, whatever the trade in the boats: her guns answer
   fire (a craft firing counts, craft.js), and nothing else (craft.js's gunners do not yet tell an unarmed docker from a
   rifleman: reported). */
function callSoc(sim     ,J     ){
 const at={x:BG.exit.x,y:BG.start.y};
 const crew=BG.socr.map((r     ,i     )=>sim.pristanMan('swcc',r,'SOC-R',at,600+i,{lead:i===0,name:'the SOC-R\'s crew'}));
 for(const u of crew){if(!u.lpu)u.lpu='vest';if(sim.coldWater)u.immersion='drysuit';}
 const soc=sim.rcLaunch('socr',at,{team:0,crew,callsign:'SOC-R',roe:'return',angle:Math.PI/2,throttle:'full'});
 if(!soc)return null;
 J.soc=soc.id;J.crew=crew.map((u     )=>u.id);J.called=Math.round(sim.time);
 if(sim.refreshCommandStructure&&sim.commandNet)sim.refreshCommandStructure();
 if(CinderSim.menMoved)CinderSim.menMoved();
 return soc;
}

PM.register('barge',{
 title:'The barge',kind:'Ship attack',weight:'tactical',trade:'seal',trades:['seal','pj','ranger','infantry'],hour:3+20/60,limit:2700,
 line:'The ammunition barge is loading for the Line\'s guns under hooded lamps at the quay. Sink her at her mooring, unseen if it can be done.',

 /* Our force by trade and their launch. Returns the mission's record (M.job). */
 setup(sim     ,M     ){
  const tr=M.trade,A=BG.start;
  const J     ={hull:sim.pristanPlace.barge.hull,soc:null,boats:[],elements:[],team:[],crew:[],swimmers:[],leader:null,exit:{...BG.exit},start:A,
   onCompromise:null,aborted:null,called:null,socOut:null,picked:[],leftAshore:0,outAt:null,chargesOn:null};
  /* the two boats, each with its four: the coxswain and the boat keeper in their own seats */
  BG.boats.forEach((B     ,bi     )=>{
   const men=B.roles.map((role     ,i     )=>sim.pristanMan(tr,role,B.key,A,100+bi*10+i,{lead:i===B.lead,name:B.name}));
   for(const u of men){sim.sofKit(u,{immersion:'drysuit',lpu:'vest'});}
   sim.sofKit(men[B.swimmer],BG.kit[tr]||{swimmer:true});
   const pax=men.filter((u     ,i     )=>i!==B.cox&&i!==B.keeper);
   const c=sim.rcLaunch('crrc',{x:A.x+(bi?4:-4),y:A.y},{team:0,crew:[men[B.cox],men[B.keeper]],men:pax,callsign:B.key,angle:Math.PI/2,throttle:'drift'});
   J.boats.push(c.id);J.swimmers.push(men[B.swimmer].id);
   J.elements.push({key:B.key,role:B.role,name:B.name,men:men.map((u     )=>u.id)});
   J.team.push(...men.map((u     )=>u.id));
   if(B.lead>=0)J.leader=men[B.lead].id;
  });
  /* their launch, at the landing stage */
  sim.pristanLaunch();
  return J;
 },

 /* The planner's spec: sink the hull, by water. */
 plan(sim     ,M     ){
  const J=M.job,H=J.hull;
  return{team:0,trade:M.trade,objective:{kind:'destroy',hull:H,label:'the ammunition barge',at:{x:(H.x0+H.x1)/2,y:(H.y0+H.y1)/2}},
   assets:{craft:J.boats.slice(),aircraft:[],csar:[]},elements:J.elements,H:sim.time,edge:{x:BG.exit.x,y:0},insertion:'water'};
 },
 /* The boats as the plan has them: each four in its own boat, driving it (the planner puts an element that is already in a
    boat in that boat). */
 loaded(sim     ,M     ,plan     ){
  /* The boats are where the SOC-R cast them off: the plan's drop-off, if it has one (the drift it reads starts there; put
     off a third of the channel over, toward the far side from the island's post, the boats were carried past the drift's
     first turning point before they could paddle across to it, and then paddled back up to it against the current and
     could not make way: trials of seeds 11 and 12, reported). */
  const D=plan.dropoff;
  /* (one behind the other down the stream, not side by side: the place the plan reads may be a strip along the far bank,
     and a boat four metres across it lay in the island post's sight) */
  if(D){(plan.boats||[]).forEach((B     ,i     )=>{const c=sim.rcById(B.craft);if(!c||c.state==='TOWED')return;c.x=D.x;c.y=D.y+(i?5:-5);
   for(const q of c.seats)if(q.id!=null){const u=sim.unitById(q.id);if(u){u.x=c.x;u.y=c.y;}}});
   M.job.start={x:D.x,y:D.y};if(CinderSim.menMoved)CinderSim.menMoved();}
 },

 step(sim     ,M     ){
  const J=M.job,plan=M.plan,Rn=plan&&plan.run;if(!Rn)return;
  const now=sim.time;
  /* the charges on: when (a measure) */
  if(J.chargesOn==null&&chargesOf(sim,J).length)J.chargesOn=Math.round(now);
  /* compromised: what the plan did about it (sof-plan.js swimCompromised: on with the swimmers in or the boats near their
     entry, else back up the river), kept as a measure; the boats it turned back go out the way they came, below */
  if(Rn.compromised&&!J.onCompromise&&plan.swim&&Rn.compromised.go!=null){
   J.onCompromise={t:Rn.compromised.t,why:Rn.compromised.why,go:Rn.compromised.go};
   if(!Rn.compromised.go){J.aborted=Rn.aborted;sim.pristanEvent('raid','Compromised short of the barge ('+Rn.compromised.why+'): the boats turn back up the river.');}
  }
  /* the boats the planner has sent away go on up the river and off the map, the way they came */
  for(const B of plan.boats||[]){
   const c=sim.rcById(B.craft);if(gone(c)||c.sofAway==null)continue;
   if(B.out==null)B.out=Math.round(now);
   goOut(sim,c,J,B.goOut||'slow');
  }
  /* the SOC-R: held above the island, off the map, until a boat of ours or a man in one is hit; then in at the north
     edge at full throttle, her guns answering fire, to stand upstream of the nearest boat of ours */
  const boats=J.boats.map((id     )=>sim.rcById(id)).filter((c     )=>!gone(c));
  if(J.called==null){
   const hit=J.boats.some((id     )=>{const c=sim.rcById(id);return c&&c.hitsTaken>0;})||J.team.some((id     )=>{const u=sim.unitById(id);return u&&!u.dead&&u.lastHit&&now-u.lastHit.time<5;});
   /* ...or a man of ours left in the water when the boats have gone away or down: not a swimmer the plan has going out
      across the far bank, nor one still at his work on her (called down for them, the SOC-R came into the backwater at
      full throttle while they were at the barge, and brought the launch out) */
   const isle=plan&&plan.swim&&plan.swim.exfil==='island'?plan.swim.men:[];
   const left=!hit&&J.boats.every((id     )=>{const c=sim.rcById(id);return gone(c)||c.sofAway!=null;})&&J.team.some((id     )=>{const u=sim.unitById(id);return u&&!u.dead&&!u.pw&&u.swimmer&&!u.aboardHost&&u.sofSwim!=='to'&&u.sofSwim!=='isle'&&!isle.includes(u.id);});
   if(!hit&&!left)return;
   const soc=callSoc(sim,J);if(!soc)return;
   const c=boats.slice().sort((a     ,b     )=>dist(a,soc)-dist(b,soc))[0];
   if(c&&hit)sim.rcTo(soc,{x:c.x,y:c.y-BG.cover},{throttle:'full'});
   sim.sofTell(lead(sim,J),soc.callsign+(hit?', come down: we are under fire':', come down: a man of ours is in the water'),0,'boat');
   sim.pristanEvent('raid','The SOC-R is called down from above the island'+(hit?'':' for a man left in the water')+'.');
   return;
  }
  const soc=sim.rcById(J.soc);if(gone(soc))return;
  if(J.socOut!=null){goOut(sim,soc,J,'slow');return;}
  if(boats.length&&soc.task&&soc.task.done){
   /* covering: kept upstream of the nearest boat of ours */
   const c=boats.slice().sort((a     ,b     )=>dist(a,soc)-dist(b,soc))[0];
   if(dist(soc,{x:c.x,y:c.y-BG.cover})>40)sim.rcTo(soc,{x:c.x,y:c.y-BG.cover},{throttle:'half'});
  }
  /* Men of ours in the water with no boat left to take them: she goes to the nearest, standing off him on the stream's
     side (a man clinging at the quay's foot would have her against the wall), and there drifts, engines off, calling every
     man within reach to her side: drifting, she and they go with the river together (held against the current she would
     leave them drifting off her, as they cannot swim against it). A man who cannot swim she comes to, and her crew get a
     line on him. When nobody has come aboard for four minutes the rest are past her reach (at the foot of the quay with
     their arms gone, in the shallows by the island's steep bank): they are left, and the tally says so. */
  const aboardSoc=J.team.filter((id     )=>{const u=sim.unitById(id);return u&&u.aboardHost===soc;}).length;
  if(aboardSoc>(J.aboardSoc||0)){J.aboardSoc=aboardSoc;J.pickLast=now;}
  /* (not a swimmer still on his way to her with his charge: he is at his work, and is called back only once he has made no
     way toward her for two minutes, below; nor one the plan has sent out across the far bank: sof-plan.js islandWalk) */
  const wet=J.team.map((id     )=>sim.unitById(id)).filter((u     )=>u&&!u.dead&&!u.pw&&u.swimmer&&!u.aboardHost&&u.sofSwim!=='to'&&u.sofSwim!=='isle');
  if(!boats.length&&wet.length&&!(J.pickLast!=null&&now-J.pickLast>BG.tryFor)){
   if(J.pickLast==null)J.pickLast=now;
   const u=wet.sort((a     ,b     )=>dist(a,soc)-dist(b,soc))[0],f=sim.rcCurrent?sim.rcCurrent(u.x,u.y):{x:0,y:0},d=dist(u,soc);
   const side=Math.sign(BG.mid-u.x)||1,off={x:u.x+side*Math.min(BG.stand,Math.abs(BG.mid-u.x)),y:u.y};
   if(u.incapacitated&&d<BG.line){sim.rcSeat(soc,u,'pax');if(!J.picked.includes(u.id))J.picked.push(u.id);}
   else if(d<BG.pick+(u.incapacitated?0:BG.stand)&&!u.incapacitated){
    for(const v of wet)if(!v.incapacitated&&!v.rcBoard&&dist(v,soc)<BG.call){sim.rcEmbark(soc,[v]);if(!J.picked.includes(v.id))J.picked.push(v.id);}
    if(!(soc.task&&soc.task.kind==='to'&&soc.task.drift))sim.rcTo(soc,{x:soc.x+f.x*120,y:soc.y+f.y*120},{drift:true,paddleAt:0});
   }
   else if(!soc.task||soc.task.kind!=='to'||soc.task.drift||dist(soc.task.at,off)>12)
    sim.rcTo(soc,u.incapacitated?{x:off.x-side*(BG.stand-BG.line+3)+f.x*3,y:off.y+f.y*3}:{x:off.x+f.x*8,y:off.y+f.y*8},{throttle:d<40?'slow':'half'});
   return;
  }
  /* home, once nothing of ours is left on the water but her. A man ashore she cannot reach: a ten-metre boat comes in only
     alongside a deck, a ladder or a stair, and laid alongside a deck at the angle of the way in to it she could not be got
     off again (craft.js putIn; reported); he is left, and the tally says so. */
  /* (she waits for a swimmer still at his work on the barge while he is making his way to her; one who has made none for
     two minutes, held by something in the water, is called back to her: reported) */
  if(!boats.length&&plan.swim){
   const P=J.prog||(J.prog={});let working=0;
   for(const id of plan.swim.men){
    const u=sim.unitById(id);if(!u||u.dead||!u.swimmer||u.sofSwim!=='to')continue;
    const d=Math.min(...plan.swim.charges.map((c     )=>dist(u,c))),p=P[id]||(P[id]={d,t:now});
    if(d<p.d-5){p.d=d;p.t=now;}
    if(now-p.t>BG.stall){u.sofSwim='stood down';sim.sofTell(lead(sim,J),'a swimmer is called back to the SOC-R: he has made no way toward her for '+BG.stall+' s, '+Math.round(d)+' m off',0,'order');}
    else working++;
   }
   if(working)return;
  }
  if(!boats.length){
   const ashore=J.team.filter((id     )=>{const u=sim.unitById(id);return u&&u.alive&&!u.aboardHost&&sim.pristanFate(u)==='in';}).length;
   J.socOut=Math.round(now);J.leftAshore=ashore;
   goOut(sim,soc,J,'slow');
   sim.sofTell(soc.callsign,'nothing of ours left on the water'+(ashore?' that we can reach ('+ashore+' ashore)':'')+': we go',0,'boat');
  }
 },

 end(sim     ,M     ,atLimit     ){
  const J=M.job,now=sim.time;
  const team=fates(sim,J.team),crew=fates(sim,J.crew);
  const allOut=team.in===0&&crew.in===0;
  if(allOut&&J.outAt==null)J.outAt=Math.round(now);
  const s=hullOf(sim,J),ch=chargesOf(sim,J);
  const fired=ch.length>0&&ch.every((c     )=>c.done),last     =fired?Math.max(...ch.map((c     )=>c.firedAt||0)):null;
  const sunk=!!s&&s.sunkAt!=null;
  const decided=!ch.length||sunk||fired&&now-last>=BG.settle;
  if(!(allOut&&decided)&&!atLimit)return null;
  const n=J.team.length,clock=(t     )=>sim.pristanClock(t);
  const lost=team.dead+team.taken+(atLimit?team.in:0);
  const seen=M.firstSeen?'seen at '+M.firstSeen.at+' by '+M.firstSeen.who:M.alarmSeen?'the garrison stood to at '+M.alarmSeen.at:'never seen';
  let res,why;
  if(sunk){res=lost===0?'VICTORY':'DRAW';why='The barge sunk at '+clock(s.sunkAt)+(s.secondaries.length?', her cargo going up':'')+'; '+(n-lost)+' of '+n+' out'+(lost?', '+lost+' lost':'')+'; '+seen;}
  else{
   const out=team.out;
   res=out>0?'DRAW':'DEFEAT';
   why=(ch.length?'The barge still afloat ('+(fired?'holed, '+(s&&s.awashAt!=null?'awash':'settling')+', ':'')+ch.length+' charge'+(ch.length>1?'s':'')+' on her)':J.aborted!=null?'The barge untouched: the boats turned back at '+clock(J.aborted):'The barge untouched')+
    '; '+out+' of '+n+' out'+(lost?', '+lost+' lost':'')+'; '+seen;
  }
  if(atLimit&&!(allOut&&decided))why+='; the operation\'s clock ran out at '+clock(now);
  return{res,why};
 },

 tally(sim     ,M     ){
  const J=M.job,plan=M.plan,Rn=plan&&plan.run||{},now=sim.time,clock=(t     )=>t==null?null:sim.pristanClock(t);
  const s=hullOf(sim,J),ch=chargesOf(sim,J),L=sim.life;
  const lt=L&&sim.lifeTally?sim.lifeTally():null;
  /* the alarm's travel: from the first thing of ours a man of theirs noticed, through the reports, to the alarm */
  const travel=[];
  if(L){const at=L.alarm?L.alarm.t+1:now;for(const e of L.events){if(e.t>at)break;if(e.kind==='notice'||e.kind==='report'||e.kind==='drill'||e.kind==='alarm')travel.push({at:clock(e.t),text:e.text});}}
  const water=L?(L.targets||[]).filter((t     )=>sim.waterDepth&&sim.waterDepth(t.x,t.y)>1).map((t     )=>t.id):[];
  const fires=lt?lt.fires.filter((f     )=>f.kind!=='illumination'):[];
  const swimmers=J.swimmers.map((id     )=>{const u=sim.unitById(id);if(!u)return null;const C=u.cold||{};
   return{name:sim.ensurePerson?sim.ensurePerson(u).name:id,fate:sim.pristanFate(u),aboard:!!u.aboardHost,core:u.coreT!=null?+u.coreT.toFixed(2):null,minT:C.minT!=null?+C.minT.toFixed(2):null,
    minutes:C.minutes!=null?+C.minutes.toFixed(1):null,placed:!!(Rn.swim&&Rn.swim.placed.some((p     )=>p.by===id))};}).filter(Boolean);
  return{
   barge:{charges:ch.map((c     )=>({kg:c.kg,depth:+c.depth.toFixed(1),side:c.side,placed:clock(c.placedAt),fires:clock(c.fireAt),fired:!!c.done})),
    on:clock(J.chargesOn),firstFired:s&&s.chargeAt!=null?clock(s.chargeAt):null,awash:s&&s.awashAt!=null?clock(s.awashAt):null,toAwash:s&&s.awashAt!=null&&s.chargeAt!=null?Math.round(s.awashAt-s.chargeAt):null,
    sunk:!!s&&s.sunkAt!=null,sunkAt:s&&s.sunkAt!=null?clock(s.sunkAt):null,resting:!!(s&&s.resting),water:s?Math.round(s.water):0,secondaries:s?s.secondaries.length:0},
   team:{men:J.team.length,...fates(sim,J.team),crew:fates(sim,J.crew),out:clock(J.outAt),aborted:clock(J.aborted),socCalled:clock(J.called),socOut:clock(J.socOut),picked:J.picked.length,leftAshore:J.leftAshore},
   compromised:{believed:Rn.compromised?{at:clock(Rn.compromised.t),by:Rn.compromised.by,why:Rn.compromised.why}:null,
    truth:M.firstSeen?{at:M.firstSeen.at,who:M.firstSeen.who,what:M.firstSeen.what}:null,onIt:J.onCompromise},
   alarm:lt?{at:clock(lt.alarm.at),why:lt.alarm.why,travel:travel.slice(0,12)}:null,
   fire:{called:fires.length,onWater:fires.filter((f     )=>water.includes(f.target)).map((f     )=>({at:clock(f.t),on:f.name,kind:f.kind,sinceAlarm:f.sinceAlarm})),
    illumination:lt?lt.fires.filter((f     )=>f.kind==='illumination').length:0},
   civilians:lt?lt.harm.civilians:null,
   swimmers,
   launch:M.launch?{rounds:M.launch.rounds,out:clock(M.launch.out),lost:clock(M.launch.lost),saw:M.launch.saw.length,state:M.launch.state}:null,
   plan:plan?{insertion:plan.insertion,dropoff:plan.dropoff||null,entry:plan.swim?plan.swim.entry:null,pickup:plan.swim?plan.swim.pickup:null,side:plan.swim?plan.swim.side:null,
    phase:plan.phase,doneAt:clock(Rn.doneAt)}:null
  };
 }
});
})();
