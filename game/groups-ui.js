/* GENERATED from src/groups-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* groups-ui.js — O's (STAGE2-PLAN.md §5.6 O1; living-organized.md §8): the groups on the map, through draw-layers.js.
   Browser only (after portraits.js).

   ON THE 2D MAP, for every group with two or more of its people on the map: a soft hull round them (households blue,
   bands of strangers amber), a star over the one they follow, a small mark over each domain lead (the nurse running
   the hurt, the veteran the defence), and the goal in two words by the leader ("To the police", "Hide here"); a group
   with nobody it follows shows no star, and one arguing shows "deciding…". On the minimap, a dot for each group.
   THE CARD (inspect.js asks draw-layers for lines): the person's card (ties.js: who he is, his family and where they are,
   what he knows how to do), then his group: its size, how it came to be, who leads it and why, and what it is doing
   and why, with the numbers they believe (group-mind.js's P.groupGoal).

   Drawing reads the battle and the town and writes nothing either reads (living.js rule 2). S.groupsUiModel.on hides the
   hulls (a view setting, not a living switch: it never changes a battle). */
(function(root){
'use strict';
const S=root.CinderSim&&root.CinderSim.Simulation;
if(!S||!S.drawLayers)return;
const UI=S.groupsUiModel||(S.groupsUiModel={on:true});

/* The groups with two or more of their people on the map: [{G, us}]. */
function onMap(sim     ){
 const town=sim&&sim.town;if(!town||!town.reg||!town.reg.persons||Array.isArray(town.reg.persons)||!town.reg.groups)return[];
 const P=town.reg.persons,by=new Map();
 for(const u of sim.units||[]){
  if(!u.townPerson||u.pid==null||!u.alive||u.editorRemoved||u.zombie||u.lifted)continue;
  const pid=u.pid;if(!(pid>=0&&pid<town.reg.count)||P.tier[pid]!==0||P.unit[pid]!==u.id)continue;
  const g=P.group[pid];if(g<0)continue;
  (by.get(g)||by.set(g,[]).get(g)).push(u);
 }
 const out=[];for(const [g,us] of [...by].sort((a,b)=>a[0]-b[0])){const G=town.reg.groups[g];if(G&&us.length>=2)out.push({G,us});}
 return out;
}
S.groupsOnMap=onMap;
/* The convex hull of points (Andrew's monotone chain). */
function hull(pts     ){
 const p=pts.slice().sort((a     ,b     )=>a.x-b.x||a.y-b.y);if(p.length<3)return p;
 const cross=(o     ,a     ,b     )=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),lo=[],up=[];
 for(const q of p){while(lo.length>=2&&cross(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);}
 for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cross(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q);}
 up.pop();lo.pop();return lo.concat(up);
}
const SAY     ={HIDE:'Hide here',HOLD:'Hold the house',GOTO_POLICE:'To the police',JOIN:'To the neighbours\'',LEAVE:'Out of town'};
const tint=(G     )=>G.kind==='emergent'?'255,186,84':'128,190,255';
function star(ctx     ,x     ,y     ,r     ){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.45:r;ctx.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}ctx.closePath();ctx.fill();}

S.drawLayers.register('groups',{order:20,
 map2d(ctx     ,sim     ,view     ){
  if(!UI.on||!view||!view.project)return;
  const town=sim.town;
  for(const {G,us} of onMap(sim)){
   const pts=us.map((u     )=>view.project(u.x,u.y,0));
   let cx=0,cy=0;for(const q of pts){cx+=q.x;cy+=q.y;}cx/=pts.length;cy/=pts.length;
   /* Padded outward from the middle, so two people still make a shape. */
   const pad=10,h=hull(pts).map((q     )=>{const dx=q.x-cx,dy=q.y-cy,l=Math.hypot(dx,dy)||1;return{x:q.x+dx/l*pad,y:q.y+dy/l*pad};});
   const col=tint(G);
   ctx.fillStyle='rgba('+col+',0.10)';ctx.strokeStyle='rgba('+col+',0.55)';ctx.lineWidth=1.2;
   ctx.beginPath();
   if(h.length<3){const r=Math.max(pad,Math.hypot(pts[0].x-pts[pts.length-1].x,pts[0].y-pts[pts.length-1].y)/2+pad);ctx.arc(cx,cy,r,0,Math.PI*2);}
   else{ctx.moveTo(h[0].x,h[0].y);for(let i=1;i<h.length;i++)ctx.lineTo(h[i].x,h[i].y);ctx.closePath();}
   ctx.fill();ctx.stroke();
   const lu=G.leader>=0?us.find((u     )=>u.pid===G.leader):null;
   if(lu){const q=view.project(lu.x,lu.y,2.2);ctx.fillStyle='rgba(255,226,120,0.95)';star(ctx,q.x,q.y-6,5);}
   const leads=G.leads||{};
   for(const d in leads){const id=leads[d];if(id<0||id===G.leader)continue;const v=us.find((u     )=>u.pid===id);if(!v)continue;
    const q=view.project(v.x,v.y,2);ctx.fillStyle='rgba(255,255,255,0.75)';ctx.fillRect(q.x-1.5,q.y-8,3,3);}
   const label=G.pending&&G.pending.t>(town.clock.at0+sim.time)?'deciding…':G.goal?(SAY[G.goal.type]||G.goal.type):null;
   if(label){const a=lu||us[0],q=view.project(a.x,a.y,2.4);ctx.font='10px sans-serif';ctx.fillStyle='rgba('+col+',0.95)';ctx.fillText(label,q.x+8,q.y-10);}
  }
 },
 minimap(mc     ,sim     ,v     ){
  if(!UI.on||!v)return;
  for(const {G,us} of onMap(sim)){
   let x=0,y=0;for(const u of us){x+=u.x;y+=u.y;}x/=us.length;y/=us.length;
   mc.fillStyle='rgba('+tint(G)+',0.9)';mc.fillRect(x*v.sx-1.5,y*v.sy-1.5,3,3);
  }
 },
 card(sim     ,id     ){
  const u=sim&&sim.unitById?sim.unitById(id):null,town=sim&&sim.town;
  if(!u||u.pid==null||!town||!town.reg||!town.reg.persons||Array.isArray(town.reg.persons)||!(u.pid<town.reg.count))return null;
  const pid=u.pid,P=town.reg.persons,lines=S.townPersonCard?S.townPersonCard(town,pid).slice():[];
  const G=S.townGroupOf?S.townGroupOf(town,pid):null;
  if(!G)return lines;
  const alive=G.members.filter((m     )=>P.state[m]<=1).length;
  const what=G.kind==='emergent'?'a band of '+alive+' (strangers'+(G.formed?' since '+S.townClockText(G.formed.t):'')+')':G.kind==='household'&&G.hh>=0?'the household, '+alive:'a group of '+alive;
  let lead='nobody they follow';
  if(G.leader>=0){
   const why=[];const occ=S.townOccupation?S.townOccupation(town,G.leader):'';if(occ)why.push(occ);
   if((G.credit[G.leader]??1)<.85)why.push('lost people');
   if(G.share)why.push(Math.round(G.share*100)+' % of the say');
   lead=S.townName(town,G.leader)+(why.length?' ('+why.join(', ')+')':'');
  }
  lines.push('Group: '+what+'; led by '+lead);
  const goal=sim.groupGoal?sim.groupGoal(G):null;
  if(goal&&goal.why)lines.push('Doing: '+goal.why);
  else if(G.pending&&G.pending.t>(town.clock.at0+sim.time))lines.push('Deciding what to do');
  /* (O3) Who did not want it: those the last decision left aggrieved. */
  if(G.goal&&G.grievance){const no=G.members.filter((m     )=>(G.grievance[m]||0)>.2&&P.state[m]<=1).map((m     )=>S.townName(town,m).split(' ')[0]);if(no.length)lines.push('Against it: '+no.slice(0,4).join(', ')+(no.length>4?' and '+(no.length-4)+' more':''));}
  /* What they know how to do, among them. */
  if(S.townKnowhow&&S.knowhowNames){const k=new Set();for(const m of G.members)if(P.state[m]<=1)for(const n of S.knowhowNames(S.townKnowhow(town,m)))k.add(n);if(k.size)lines.push('Among them: '+[...k].slice(0,6).join(', '));}
  /* The spot, its tasks and its policies (holdout.js, group-mind.js). */
  const H=G.holdoutOnMap!=null&&sim.holdouts?sim.holdouts[G.holdoutOnMap]:null;
  if(H&&!H.ended){
   const doors=H.doors.filter((d     )=>!d.iso),barred=doors.filter((d     )=>d.barred&&!d.open).length,b=(sim.buildings||[]).find((x     )=>x.id===H.b);
   const w=H.watcher!=null?sim.unitById(H.watcher):null,armed=H.members.filter((i     )=>{const v=sim.unitById(i);return v&&v.townArmed&&v.alive;}).length;
   lines.push('Holding the '+((b&&b.kind)||'building')+': '+barred+' of '+doors.length+' doors barred'+(doors.some((d     )=>d.breached)?' ('+doors.filter((d     )=>d.breached).length+' broken in)':'')+'; watch: '+(w?(w.pid!=null?S.townName(town,w.pid).split(' ')[0]:'one'):'none')+'; posts '+H.posts.filter((p     )=>p.kind==='post').length+'; '+armed+' with guns; '+(H.full?H.full.method:'')+' work');
   const So=H.full&&H.full.sortie;
   if(So&&So.phase!=='done'){const t=sim.unitById(So.target);lines.push('Out: '+So.party.length+' going for '+(t&&t.pid!=null?S.townName(town,t.pid):'somebody')+' ('+(So.why==='kin'?'family':'a scream')+'), '+So.phase);}
  }
  if(G.policy)lines.push('At the door: '+({all:'anyone let in',inspect:'looked over first',nobody:'nobody but family'}       )[G.policy.intake]+'; the bitten: '+(G.policy.bitten==='out'?'put out':'shut in a room'));
  /* His own task. */
  if(u.hold&&u.hold.task)lines.push('His task: '+({carry:'carrying furniture to a door',watch:'the watch',post:'a window, with his gun',keep:'in the inner room',gate:'the door',isolate:'shut in, bitten',unbar:'opening the way out',fetch:'getting his gun',sortie:'out on a rescue'}       )[u.hold.task.kind]||u.hold.task.kind);
  if(u.townArmed)lines.push('Armed: his own '+(u.townArmed.kind==='handgun'?'pistol':u.townArmed.kind)+', '+((u.rounds||0)+(u.reserveRounds||0))+' rounds');
  return lines;
 }
});
/* (O2) The holdouts on the map: the building outlined in its group's colour, each outside door marked barred (solid),
   open (hollow) or broken in (red), and a rescue party's line to the one it is going for. */
S.drawLayers.register('holdouts',{order:21,
 map2d(ctx     ,sim     ,view     ){
  if(!UI.on||!view||!view.project||!sim.holdouts)return;
  for(const H of sim.holdouts){
   if(H.ended)continue;const b=(sim.buildings||[]).find((x     )=>x.id===H.b);if(!b)continue;
   const c=[view.project(b.x-b.w/2,b.y-b.d/2,0),view.project(b.x+b.w/2,b.y-b.d/2,0),view.project(b.x+b.w/2,b.y+b.d/2,0),view.project(b.x-b.w/2,b.y+b.d/2,0)];
   ctx.strokeStyle='rgba(128,190,255,0.8)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(c[0].x,c[0].y);for(let i=1;i<4;i++)ctx.lineTo(c[i].x,c[i].y);ctx.closePath();ctx.stroke();
   for(const d of H.doors){if(d.iso)continue;const q=view.project(d.x,d.y,0);
    ctx.fillStyle=d.breached?'rgba(230,70,60,0.95)':'rgba(128,190,255,0.95)';ctx.strokeStyle=ctx.fillStyle;
    if(d.barred&&!d.open&&!d.breached)ctx.fillRect(q.x-3,q.y-3,6,6);else ctx.strokeRect(q.x-3,q.y-3,6,6);}
   const So=H.full&&H.full.sortie;
   if(So&&So.phase!=='done'){const l=sim.unitById(So.party[0]),t=sim.unitById(So.target);
    if(l&&t){const a=view.project(l.x,l.y,0),z=view.project(t.x,t.y,0);ctx.setLineDash&&ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(255,226,120,0.8)';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(z.x,z.y);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);}}
  }
 }
});
})(typeof globalThis!=='undefined'?globalThis:this);
