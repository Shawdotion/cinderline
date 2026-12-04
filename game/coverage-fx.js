/* GENERATED from src/coverage-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Close Quarters 2, Stage 1 (SEE) — what the player sees of coverage (design/CQB2.md §4.11). Browser only; drawing only.

   THE OVERLAY, on the map and on the ground in the 3D view, over each room a team is working: grey where the team has
   never seen; amber where it had and the space has been contaminated again (pulsing: it creeps from a door nobody
   watches at a hider's walk); faint green seen, solid green searched (the low point behind the furniture too); a hollow
   green square where a man BELIEVES he looked and his eye did not take it in — the untrained man's "I checked it"; red
   where a hider would fire first (a losing cell). Each man's fixation dot, his watched fan (narrower with fear), his
   sector before he is through the door; pockets hatched.
   It shows in drills, in the inspector, on a man the Director follows or has pinned, and when CinderCoverFx.show is set
   (decided 2026-10-19: the overlay is a tool, not part of ordinary play; S.coverageModel.overlayInPlay).
   THE ROOM CARD: in the inspect card of a man (draw-layers.js card lines) and on a pinned man's Director card, e.g.
   "Room 3 (kitchen, 12 m²): seen 100% · searched 86% · dominated +2.4 s · clear +6.1 s · held: north door".
   Reads sim.coverage; writes nothing in the battle. */
(function(){
'use strict';
if(typeof window==='undefined')return;
const S=window.CinderSim&&CinderSim.Simulation;if(!S)return;
const FX     ={show:false,cells:true,men:true,ground:true,stats:{drawn:0}};
window.CinderCoverFx=FX;
const TH=.9;
const now=()=>typeof performance!=='undefined'?performance.now():0;

function followed(){
 const DS=window.CinderDirector,ui=DS&&DS.ui;
 const ids=new Set();
 if(ui){if(ui.follow!=null)ids.add(ui.follow);for(const id of ui.pins||[])ids.add(id);}
 return ids;
}
/* Which team pictures to draw: all of them in a drill, under the inspector or with the switch; else the rooms of the men
   the Director follows or has pinned. */
function pictures(sim     ){
 const C=sim&&sim.coverage;if(!C||!S.cqb2Part('coverageModel'))return[];
 const all=FX.show||S.coverageModel.overlayInPlay||!!sim.drill||!!(window.CinderInspect&&CinderInspect.on);
 const ids     =all?null:followed();
 if(!all&&!ids.size)return[];
 const out=[];
 for(const T of C.teams.values()){
  if(!all&&!T.list.some((m     )=>ids.has(m.u.id)))continue;
  for(const tp of T.pics.values())if(sim.time-tp.t<1.5)out.push(tp);
 }
 return out;
}
function cellState(tp     ,c     ){
 const G=tp.G;
 if(!G.floor[c])return -1;
 if(tp.losing[c])return 4;                                     // red: losing
 if(tp.known[c]<TH)return 0;                                   // grey: unknown
 if(!tp.clean[c])return 1;                                     // amber: contaminated again
 if(G.low[c]&&tp.knownLow[c]<TH)return 2;                      // faint green: seen, not searched low
 return 3;                                                     // green: searched
}
function believedNotSeen(tp     ,c     ){
 for(const m of tp.T.list){const p=m.pics.get(tp.G.key);if(p&&p.bel[c]>=TH&&p.cert[c]<TH)return true;}
 return false;
}
const FILL=['rgba(128,128,136,0.38)','rgba(240,170,40,A)','rgba(60,180,90,0.16)','rgba(60,180,90,0.30)','rgba(220,40,40,0.55)'];

S.drawLayers&&S.drawLayers.register('coverage',{order:30,
 map2d(ctx     ,sim     ,view     ){
  if(!view||!view.project)return;
  const list=pictures(sim);if(!list.length)return;
  const pulse=.3+.25*(.5+.5*Math.sin(now()/260));
  for(const tp of list){
   const G=tp.G;
   if(FX.cells)for(let c=0;c<G.n;c++){
    const st=cellState(tp,c);if(st<0)continue;
    const a=view.project(G.gx[c]-G.cw/2,G.gy[c]-G.ch/2,0),b=view.project(G.gx[c]+G.cw/2,G.gy[c]+G.ch/2,0);
    const x=Math.min(a.x,b.x)+.5,y=Math.min(a.y,b.y)+.5,w=Math.abs(b.x-a.x)-1,h=Math.abs(b.y-a.y)-1;
    if(w<.5)continue;
    /* Believed and not seen: hollow green, whatever the team's picture makes of it (his belief is what he decides by). */
    if(believedNotSeen(tp,c)){ctx.strokeStyle='rgba(40,170,80,0.95)';ctx.lineWidth=1;ctx.strokeRect(x+1,y+1,w-2,h-2);continue;}
    ctx.fillStyle=st===1?FILL[1].replace('A',pulse.toFixed(2)):FILL[st];ctx.fillRect(x,y,w,h);
   }
   /* Pockets hatched, in rooms the team is in or looking into now. */
   if(tp.inside||sim.time-tp.seenT<.5)for(const pk of tp.pockets){ctx.strokeStyle=pk.contained?'rgba(150,40,160,0.55)':'rgba(220,40,160,0.85)';ctx.lineWidth=1;
    for(const c of pk.cells){const a=view.project(G.gx[c]-G.cw/2,G.gy[c]+G.ch/2,0),b=view.project(G.gx[c]+G.cw/2,G.gy[c]-G.ch/2,0);
     ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
  }
  if(!FX.men)return;
  const C=sim.coverage,seen=new Set();
  for(const tp of list)for(const m of tp.T.list){
   if(seen.has(m))continue;seen.add(m);const u=m.u;if(!u.alive)continue;
   const p=view.project(u.x,u.y,0);
   /* His watched fan: the head's line, 60° each way narrowed by fear (as coverage.js works it out). */
   const half=Math.PI/3*(1-(S.heartModel&&sim.arousalBpm?Math.max(0,Math.min(.3,((sim.arousalBpm(u)||0)-170)/120)):0));
   const h=u.head??u.facing??0,R=3;
   const q1=view.project(u.x+Math.cos(h-half)*R,u.y+Math.sin(h-half)*R,0),q2=view.project(u.x+Math.cos(h+half)*R,u.y+Math.sin(h+half)*R,0);
   ctx.fillStyle='rgba(255,255,200,0.10)';ctx.strokeStyle='rgba(255,255,200,0.45)';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q1.x,q1.y);ctx.lineTo(q2.x,q2.y);ctx.closePath();ctx.fill();ctx.stroke();
   /* His sector before he is through the door. */
   const s=u.slot&&u.slot.sector;
   if(s&&s.c!=null&&!(sim.roomAtCached&&sim.roomAtCached(u)&&sim.roomAtCached(u).room)){
    ctx.strokeStyle='rgba(120,200,255,0.6)';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(p.x,p.y);
    for(let k=0;k<=8;k++){const a=s.c-s.w+2*s.w*k/8,q=view.project(u.x+Math.cos(a)*4,u.y+Math.sin(a)*4,0);ctx.lineTo(q.x,q.y);}
    ctx.closePath();ctx.stroke();ctx.setLineDash([]);
   }
   /* His fixation. */
   if(m.att){const q=view.project(m.att.x,m.att.y,0);ctx.fillStyle='rgba(255,240,90,0.95)';ctx.beginPath();ctx.arc(q.x,q.y,3,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(255,240,90,0.5)';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
  }
  FX.stats.drawn++;
 },
 world(gl     ,sim     ,frame     ){
  if(!FX.ground)return;
  const api=window.CinderGL&&CinderGL.api;if(!api||!api.groundDecal)return;
  const list=pictures(sim);if(!list.length)return;
  const pulse=.35+.3*(.5+.5*Math.sin(now()/260));
  const COL=FX._col||(FX._col=[api.col('#80808899'),api.col('#f0aa28cc'),api.col('#3cb45a44'),api.col('#3cb45a88'),api.col('#dc2828cc')]);
  for(const tp of list){const G=tp.G;
   for(let c=0;c<G.n;c++){const st=cellState(tp,c);if(st<0)continue;
    if(st===3&&!FX.green)continue;
    api.groundDecal(G.gx[c],G.gy[c],G.cw*.46,G.ch*.46,0,COL[st],2,0,st===1?pulse*1.4:1,0,0,G.gz[c]+.03);}
   for(const m of tp.T.list)if(m.att)api.ring(m.att.x,m.att.y,.18,api.col('#fff05aee'),.08,.3);
  }
 },
 card(sim     ,id     ){
  const u=sim&&sim.unitById?sim.unitById(id):sim&&sim.units?sim.units[id]:null;
  return u?roomCardLines(sim,u):null;
 }
});

/* ---- the room card ------------------------------------------------------------------------------------------------ */
const pct=(v     )=>Math.round(100*v)+'%';
function roomCardLines(sim     ,u     ){
 const C=sim.coverage;if(!C||!S.cqb2Part('coverageModel'))return null;
 const ms=C.men.get(u.id);if(!ms||ms.u!==u||!ms.T)return null;
 const T=ms.T,out=[];
 out.push('Coverage: '+ms.tier+(T.leaderMs===ms?' (deciding for his team)':'')+(ms.att?' · eyes on a cell '+Math.hypot(ms.att.x-u.x,ms.att.y-u.y).toFixed(1)+' m off':''));
 const here=sim.roomAtCached?sim.roomAtCached(u):null;
 const tps=[...T.pics.values()].filter(tp=>sim.time-tp.t<1.5).sort((a,b)=>((b.G.r===(here&&here.room))       )-((a.G.r===(here&&here.room))       ));
 for(const tp of tps.slice(0,2))out.push(roomLine(sim,tp));
 return out;
}
function roomLine(sim     ,tp     ){
 const G=tp.G,r=G.r;
 let seen=0,srch=0,F=0;for(let c=0;c<G.n;c++){if(!G.floor[c])continue;F++;if(tp.known[c]>=TH){seen++;if(!G.low[c]||tp.knownLow[c]>=TH)srch++;}}
 const area=Math.round((r.x1-r.x0)*(r.y1-r.y0));
 const t0=tp.crossAt;
 const bits=['Room '+r.id+' ('+(r.kind||'room')+', '+area+' m²): seen '+pct(seen/Math.max(1,F)),'searched '+pct(srch/Math.max(1,F))];
 if(tp.dominatedAt!=null)bits.push('dominated '+(t0!=null?'+'+(tp.dominatedAt-t0).toFixed(1)+' s':'at '+tp.dominatedAt.toFixed(1)));
 if(tp.clearAt!=null)bits.push('clear '+(t0!=null?'+'+(tp.clearAt-t0).toFixed(1)+' s':'at '+tp.clearAt.toFixed(1)));
 else if(tp.why)bits.push('not clear: '+tp.why);
 const pk=tp.pockets[0];if(pk)bits.push((pk.contained?'pocket held':'pocket open')+' ('+pk.size+' cells)');
 if(tp.longestLosing>0)bits.push('longest losing angle '+tp.longestLosing.toFixed(1)+' s');
 const H=tp.T.houses.get(G.bid),st=H&&H.rooms.get(G.rid);if(st&&st.state==='suspect')bits.push('SUSPECT (an unheld '+(st.from?st.from.kind:'way in')+')');
 const held=G.openings.map((o     ,i     )=>tp.openHeld[i]===false?'unheld '+o.kind:null).filter(Boolean);if(held.length)bits.push(held.join(', '));
 return bits.join(' · ');
}
S.coverRoomCard=roomCardLines;

/* The Director's hook: a pinned man's card carries his room's line (director.js shows the card's intent). Set once the
   Director has loaded (it loads after this file). */
function hookDirector(){
 const DS=window.CinderDirector;if(!DS||!DS.card||DS.card._cover)return;
 const base=DS.card;
 DS.card=function(sim     ,u     ){const c=base.apply(this,arguments);
  try{if(c&&u&&S.cqb2Part('coverageModel')){const L=roomCardLines(sim,u);if(L&&L[1])c.intent=(c.intent?c.intent+' — ':'')+L[1];}}catch(e){}
  return c;};
 DS.card._cover=true;
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',hookDirector);else setTimeout(hookDirector,0);
})();
