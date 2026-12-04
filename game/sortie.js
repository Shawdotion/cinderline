/* GENERATED from src/sortie.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* sortie.js — Neighbourhood 6.3 (Stage 2), O2: rescue sorties from a holdout (STAGE2-PLAN.md §5.6; living-organized.md M9).
   Owner: O.

   Most people saved before help comes are saved by neighbours (Kobe 1995: of those dug out alive, most by family and
   neighbours). A holding group on the map goes for the people it knows are out there, and brings them back.

   - KNOWLEDGE, from what the members have: their kin (ties.js, a tie of 0.6 or more) on the map within 120 m and not
     with a group of their own that holds; and a scream heard within 60 m in the last 30 s (somebody being attacked:
     what a member at a window hears). Nothing else is known.
   - VALUE (organized M9; EST, in choose.js's units): what fetching them adds to their survival (0.3 for people at home,
     0.5 for one in the street, 0.6 for one being attacked), weighed by the members' care for them (their tie; 0.2 for
     a stranger), against the route's risk both ways for each of the party (0.12 for each of the infected the members
     have seen within 10 m of the way, half that with a gun among them) and the holdout's while they are out (0.1 for
     each outside door left with no able hand at it). Weighed by the member whose kin they are (or the leader) once in
     30 s; a rescue that is not worth it is not made. A man whose own kin are out there may go alone.
   - THE PARTY: the one whose kin they are (someone they will trust and follow), an armed member as escort if there is
     one, no more than four, and never so many that fewer able hands stay than the holdout has doors.
   - GETTING THERE on foot, quietly (a walk; a run with one of them close). The way out is a door of the holdout, opened
     for them if it is barred (holdout.js) and shut behind them.
   - BRINGING THEM BACK: the people found join the party's file, and the file goes at the pace of its slowest (a child,
     the old: their own walk), the escort at its back. At the holdout they ask in at the door like anyone (holdout.js's
     intake: inspected by its policy), the party with them.
   Pushes (organized M10) and the horde options (M11) are Stage 3's. S.sortieModel.on is the switch; with it off nothing
   here runs. Needs S.holdoutFullModel (the holdout's door and its members on the map). */
(function(){
'use strict';
const {Simulation:S,dist,clamp}=CinderSim,P=S.prototype;
const SO=Object.assign(S.sortieModel||(S.sortieModel={on:true}),{
 every:30,within:120,scream:{r:60,fresh:30},
 gain:{home:.3,street:.5,attacked:.6},care:{stranger:.2,kin:.6},
 route:{per:.12,near:10,armed:.5},hold:.1,
 party:4,arrive:3,collect:6,most:420,
 stats:{weighed:0,worth:0,launched:0,reached:0,collected:0,back:0,aborted:0,lost:0,alone:0}
});
const on=()=>SO.on===true&&S.holdoutFullModel&&S.holdoutFullModel.on===true;
const able=(u     )=>u&&u.alive&&!u.zombie&&!u.dead&&!u.incapacitated&&!u.lifted&&!u.editorRemoved;
function walking(u     ,pace     ,speed     ){if(u.civ){u.civ.speed=speed;u.civ.pace=pace;u.pace=pace;}}
const walkOf=(u     )=>1.3*clamp(u.civ&&u.civ.fit||.8,.3,1.2)*(u.vitals&&u.vitals.legs>.4?.6:1);

/* ---- who is out there, as the holdout knows it ---- */
P.sortieTargets=function(H     ,b     ,men     ){
 const T=this.town,PP=T.reg.persons,TG=T.reg.groups[H.full.tg];
 const out=new Map();
 for(const m of men){if(m.pid==null)continue;
  for(const k of (S.townTiesOf?S.townTiesOf(T,m.pid,12):[])){
   const j=k.pid!=null?k.pid:k.j!=null?k.j:k;if(typeof j!=='number'||j<0)continue;
   const tie=S.townTie(T,m.pid,j);if(tie<SO.care.kin||PP.tier[j]!==0||PP.state[j]>S.townStates.exposed||TG.members.includes(j))continue;
   const v=this.unitOf(j);if(!able(v)||v.hold||v.sortieOf!=null||v.o2to!=null||Math.hypot(v.x-b.x,v.y-b.y)>SO.within)continue;
   const o=out.get(v.id);if(!o||o.care<tie)out.set(v.id,{u:v,care:tie,by:m,why:'kin'});
  }
 }
 /* A scream heard. */
 if(this.outbreak)for(const id of this.outbreak.civilians){
  const v=this.unitById(id);if(!able(v)||v.hold||v.sortieOf!=null||out.has(v.id))continue;
  if(Math.hypot(v.x-b.x,v.y-b.y)>SO.scream.r)continue;
  const grabbed=v.melee&&v.melee.grappledBy!=null,screamed=v.civ&&v.civ.screamAt!=null&&this.time-v.civ.screamAt<SO.scream.fresh;
  if(grabbed||screamed)out.set(v.id,{u:v,care:SO.care.stranger,by:null,why:'scream',attacked:grabbed});
 }
 return[...out.values()];
};
P.sortieValue=function(H     ,b     ,men     ,tg     ,party     ){
 const T=this.town,PP=T.reg.persons;
 const street=!(this.indoors&&this.indoors(tg.u));
 const gain=tg.attacked?SO.gain.attacked:street?SO.gain.street:SO.gain.home;
 let near=0;
 const seen=new Set();
 for(const m of men)for(const sid of m.seen||[])seen.add(sid);
 for(const m of men)if(m.civ&&m.civ.seenZ)for(const p of m.civ.seenZ)if(this.time-p.t<30){const d=segDist(p,b,tg.u);if(d<SO.route.near)near++;}
 for(const sid of seen){const z=this.entity?.(sid);if(z&&z.zombie&&z.alive&&segDist(z,b,tg.u)<SO.route.near)near++;}
 const armed=party.some((v     )=>v.townArmed);
 const route=2*party.length*SO.route.per*near*(armed?SO.route.armed:1);
 const doors=H.doors.filter((d     )=>!d.iso&&!d.breached).length;
 const stay=men.filter((v     )=>able(v)&&!party.includes(v)&&(v.pid==null||PP.age[v.pid]>=14)).length;
 const hold=SO.hold*Math.max(0,doors-stay);
 return{v:tg.care*gain-route-hold,gain,route,hold,near};
};
function segDist(p     ,a     ,b     ){const dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy||1,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l2,0,1);return Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y);}

/* ---- deciding, once in 30 s a holdout ---- */
P.sortieStep=function(){
 const T=this.town;if(!T||!on()||!this.holdouts)return;
 const PP=T.reg.persons;
 for(const H of this.holdouts){
  if(H.ended||!H.full||H.full.tg==null)continue;
  const b=this.buildings.find((x     )=>x.id===H.b);if(!b)continue;
  const So=H.full.sortie;
  if(So&&So.phase!=='done'){this.sortieRun(H,b,So);continue;}
  if(this.time<(H.full.sortieAt||0))continue;H.full.sortieAt=this.time+SO.every;
  const men=H.members.map((id     )=>this.entity?.(id)).filter(able);
  const tgs=this.sortieTargets(H,b,men);if(!tgs.length)continue;
  SO.stats.weighed++;
  /* The party: who they will follow (the one whose kin they are), an escort with a gun. */
  let best=null;
  for(const tg of tgs){
   const lead=tg.by&&able(tg.by)&&tg.by.hold&&!(tg.by.hold.task&&tg.by.hold.task.kind==='keep')?tg.by:men.find((v     )=>v.hold&&!v.hold.task&&(v.pid==null||PP.age[v.pid]>=16));
   if(!lead)continue;
   const party=[lead];
   const esc=men.find((v     )=>v!==lead&&v.townArmed&&v.hold&&(!v.hold.task||v.hold.task.kind==='post'));
   if(esc)party.push(esc);
   const doors=H.doors.filter((d     )=>!d.iso&&!d.breached).length;
   while(party.length>1&&men.filter((v     )=>!party.includes(v)&&(v.pid==null||PP.age[v.pid]>=14)).length<doors)party.pop();
   const val=this.sortieValue(H,b,men,tg,party);
   if(!best||val.v>best.val.v)best={tg,party,val};
  }
  if(!best||!(best.val.v>0))continue;
  SO.stats.worth++;
  const door=H.doors.find((d     )=>d.i===H.full.exit&&!d.iso)||H.doors.find((d     )=>!d.iso);if(!door)continue;
  const So2={id:(this._sortieSeq=(this._sortieSeq||0)+1),target:best.tg.u.id,why:best.tg.why,party:best.party.map(v=>v.id),file:[],door:door.i,phase:'out',at:this.time,val:best.val};
  H.full.sortie=So2;SO.stats.launched++;if(best.party.length===1)SO.stats.alone++;
  for(const v of best.party){this.holdoutDone(H,v);const w=H.windows.find((x     )=>x.post===v.id);if(w){w.post=null;H.posts=H.posts.filter((p     )=>p.unit!==v.id);}if(H.watcher===v.id)H.watcher=null;v.hold.task={kind:'sortie',id:So2.id};}
  const nm=(v     )=>(this.ensurePerson?.(v)||{}).name||'one of them';
  this.log?.('HOLDOUT',nm(best.party[0])+' is going for '+nm(best.tg.u)+(best.tg.why==='kin'?' ('+(S.townKinWord?S.townKinWord(T,best.party[0].pid,best.tg.u.pid):'family')+')':': a scream, close by')+(best.party.length>1?', with '+nm(best.party[1])+' and a gun.':', alone.'));
 }
};
P.sortieRun=function(H     ,b     ,So     ){
 const door=H.doors.find((d     )=>d.i===So.door);
 const party=So.party.map((id     )=>this.entity?.(id)).filter((v     )=>able(v)&&v.hold&&v.hold.task&&v.hold.task.kind==='sortie');
 const tgt=this.entity?.(So.target);
 if(!party.length||this.time-So.at>SO.most){So.phase='done';SO.stats.aborted++;for(const v of party)v.hold.task=null;for(const id of So.file){const f=this.entity?.(id);if(f)f.sortieOf=null;}return;}
 if(So.phase==='out'){
  if(door&&door.barred&&!door.open){
   if(So.openAt==null)So.openAt=this.time+S.holdoutModel.lift.base/2;
   if(this.time>=So.openAt){this.holdoutOpen(H,door,true);So.opened=true;}
   return;
  }
  if(party.every((v     )=>!(this.indoors&&this.indoors(v))||dist(v,door)>3)){So.phase='go';if(So.opened&&door&&door.open)So.shutAt=this.time+4;}
 }
 if(So.shutAt!=null&&this.time>=So.shutAt&&door&&door.open){this.holdoutOpen(H,door,false);So.shutAt=null;}
 if(So.phase==='go'){
  if(!able(tgt)||tgt.hold){So.phase='back';}
  else if(dist(party[0],tgt)<SO.arrive){
   SO.stats.reached++;So.phase='back';
   /* Who is with the one they came for goes with them: his household on the map, near. */
   const T=this.town,PP=T.reg.persons;
   const with_=[tgt];
   if(tgt.pid!=null&&PP.hh[tgt.pid]>=0)for(const m of T.reg.households[PP.hh[tgt.pid]].members){if(m===tgt.pid||PP.tier[m]!==0)continue;const v=this.unitOf(m);if(able(v)&&!v.hold&&dist(v,tgt)<SO.collect)with_.push(v);}
   for(const v of with_){v.sortieOf=So.id;v.o2to=H.id;So.file.push(v.id);SO.stats.collected++;}
  }
 }
 if(So.phase==='back'){
  const file=So.file.map((id     )=>this.entity?.(id)).filter(able);
  const all=file.concat(party);
  if(all.every((v     )=>dist(v,door)<5||this.indoors&&this.indoors(v)&&Math.abs(v.x-b.x)<b.w/2&&Math.abs(v.y-b.y)<b.d/2)){
   So.phase='in';SO.stats.back++;
   for(const v of party)v.hold.task={kind:'sortie',id:So.id,phase:'in'};
  }
 }
 if(So.phase==='in'){
  /* In at the door with them: the party is let in as its own, the people found by the door's policy (holdout.js). */
  for(const v of party)if(Math.abs(v.x-b.x)<b.w/2&&Math.abs(v.y-b.y)<b.d/2&&this.indoors&&this.indoors(v))v.hold.task=null;
  const outside=party.some((v     )=>v.hold&&v.hold.task&&v.hold.task.kind==='sortie');
  /* Those inside open the door for their own (the same work), and bar it again when they are in. */
  if(outside&&door&&door.barred&&!door.open&&!(H.full.gate.cur&&H.full.gate.cur.door===door.i)){if(So.inAt==null)So.inAt=this.time+S.holdoutModel.lift.base/2;if(this.time>=So.inAt){this.holdoutOpen(H,door,true);So.reopened=true;}}
  if(!outside){if(So.reopened&&door&&door.open&&!(H.full.gate.cur&&H.full.gate.cur.door===door.i))this.holdoutOpen(H,door,false);So.phase='done';for(const id of So.file){const f=this.entity?.(id);if(f)f.sortieOf=null;}}
 }
};
/* The party, and the file coming back at its slowest. */
P.sortieMan=function(u     ){
 const H=this.holdouts[u.hold.hid],So=H&&H.full&&H.full.sortie;
 if(!So||So.phase==='done'){u.hold.task=null;return false;}
 const b=this.buildings.find((x     )=>x.id===H.b),door=H.doors.find((d     )=>d.i===So.door);
 const lead=this.entity?.(So.party[0]),tgt=this.entity?.(So.target);
 const go=(to     ,pace     ,speed     ,why     )=>{walking(u,pace,speed);if(dist(u,to)>1.2){if(!u.path||!u.path.length||this.time>(u.soPathAt||0)){u.soPathAt=this.time+2;u.path=this.pathTo(u,to);}}else u.path=[];u.intent=why;};
 const outside={x:door.x-door.in.x*2,y:door.y-door.in.y*2};
 if(So.phase==='out'){if(door.barred&&!door.open){u.path=[];u.intent='At the door: they are opening it for us';return true;}go(outside,'walk',walkOf(u),'Out of the door: going for '+((this.ensurePerson?.(tgt)||{}).name||'them'));return true;}
 if(So.phase==='go'){
  const close=this.groupInDanger?this.groupInDanger(u):false;
  if(u===lead||!lead)go(tgt||outside,close?'run':'walk',walkOf(u)*(close?1.8:1),'Going for '+((this.ensurePerson?.(tgt)||{}).name||'them'));
  else go({x:lead.x,y:lead.y},close?'run':'walk',walkOf(u)*(close?1.8:1),'With '+((this.ensurePerson?.(lead)||{}).name||'him')+', covering him');
  return true;
 }
 if(So.phase==='back'){
  const file=So.file.map((id     )=>this.entity?.(id)).filter(able);
  const slow=Math.min(walkOf(u),...file.map(walkOf));
  /* The escort at the back of the file; the one they trust leads it. */
  if(u===lead||!file.length)go(outside,'walk',slow,'Bringing them back: at the pace of the slowest');
  else{const last=file[file.length-1];go({x:last.x,y:last.y},'walk',slow,'At the back of the file');}
  return true;
 }
 if(So.phase==='in'){go({x:door.x+door.in.x*2,y:door.y+door.in.y*2},'walk',walkOf(u),'In at the door');return true;}
 return false;
};
P.sortieFollow=function(u     ){
 const H=this.holdouts&&this.holdouts.find((h     )=>h.full&&h.full.sortie&&h.full.sortie.id===u.sortieOf);
 const So=H&&H.full.sortie;if(!So||So.phase==='done'){u.sortieOf=null;return false;}
 if(So.phase!=='back')return false;
 const file=So.file.map((id     )=>this.entity?.(id)).filter(able),lead=this.entity?.(So.party[0]);
 const i=file.indexOf(u),ahead=i>0?file[i-1]:lead;
 const slow=Math.min(...file.map(walkOf),lead?walkOf(lead):9);
 if(u.civ){u.civ.speed=slow;u.civ.pace='walk';u.pace='walk';}
 if(ahead&&dist(u,ahead)>1.6){if(!u.path||!u.path.length||this.time>(u.soPathAt||0)){u.soPathAt=this.time+1.5;u.path=this.pathTo(u,{x:ahead.x,y:ahead.y});}}else u.path=[];
 u.intent='In the file, behind '+((this.ensurePerson?.(ahead)||{}).name||'them');
 return true;
};
const inner=P.thinkUnit;
P.thinkUnit=function(u     ){
 if(on()&&u&&u.alive&&!u.zombie&&!u.incapacitated&&!(this.groupInDanger&&this.groupInDanger(u))){
  if(u.hold&&u.hold.task&&u.hold.task.kind==='sortie'&&this.sortieMan(u))return;
  if(u.sortieOf!=null&&!u.hold&&this.sortieFollow(u))return;
 }
 return inner.call(this,u);
};
if(S.onStepEnd)S.onStepEnd('sortie',function(         ){
 if(!on()||!this.town||!this.holdouts)return;
 if(Math.floor(this.time)===this._soSec)return;this._soSec=Math.floor(this.time);
 this.sortieStep();
});
})();
