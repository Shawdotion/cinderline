/* GENERATED from src/prisoners-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing what prisoners.js decided. Read-only: nothing in this file changes any state.

   The whole reason for modelling prisoner handling physically is that it is something you can
   watch. A man stands up with his hands above his head in the middle of a firefight; a
   rifleman walks over to him and puts him on his knees; a file of men with their hands behind
   their heads walks slowly across ground that people are still being killed on; they sit in
   rows behind a wire compound while one at a time is taken aside; a lorry backs up and they
   climb into it. None of that is legible from a label saying IN CUSTODY, which is what was
   there before.

   So each stage has its own posture, drawn from the same boxes everything else in this
   renderer is drawn from: hands up, hands behind the head, kneeling, sitting, climbing. */
(function(){
'use strict';
const baseSoldier=soldier,baseEntries=appendTacticalEntries;

const SKIN=['#c1a28b','#a8846c'];
const CLOTH=['#7d8574','#8a7a6a'];
const gpu=()=>!!(window.CinderGL&&CinderGL.active&&CinderGL.prisoner);

/* Can we see him? A prisoner is not `alive`, so nobody's perception list contains him and the
   ordinary visibility test would hide every prisoner on the field including our own. Ours are
   always visible — they are behind our own line. Theirs are visible while one of our people
   can actually see the ground they are standing on. */
function prisonerVisible(u     ){
 if(debug)return true;
 if(u.custody===0)return true;
 return sim.units.some((v     )=>v.alive&&v.team===0&&!v.zombie&&dist(v,u)<180*(sim.visibility||1)&&sim.sight(v,u));
}

/* One figure, in whichever attitude his state puts him in.

   Built to exactly the proportions the ordinary soldier is built to — the same leg block, the
   same torso, the same head at the same heights — so that a prisoner reads as one of the men
   and not as a different kind of object. `h` is the same posture scale the renderer uses
   everywhere else: 0.95 standing, 0.65 crouched, 0.5 kneeling or sitting. The only differences
   are that his hands are somewhere particular and that he is not carrying anything. */
function figure(u     ,opt     ){
 /* With the GPU renderer on, it draws him in the same attitude (gl-world.js GL.prisoner): these boxes are the 2D
    renderer's man, and drawn over the 3D field they stood in it as blocks. */
 if(gpu()&&u.unit){CinderGL.prisoner(u.unit,{low:opt.h<.7,arms:opt.arms,moving:!!opt.moving,lying:!!opt.lying});return;}
 const col=CLOTH[u.team?1:0],skin=SKIN[u.team?1:0];
 const ground=sim.heightAt?.(u.x,u.y)||0;
 const h=opt.h;
 const a=u.angle||0,side=a+Math.PI/2;
 /* Outfix 6.7.6 (prisoners.js S.yieldPostureModel): flat on his front along his facing, his arms out past his head and
    his hands open on the ground, where they can be seen. */
 if(opt.lying){
  const c=Math.cos(a),s=Math.sin(a),seg=(f     ,w     ,hh     ,z     ,colr     ,off      )=>box({x:u.x+c*f+(off?off[0]:0),y:u.y+s*f+(off?off[1]:0),w,d:w,h:hh,z:ground+z},colr);
  plane(u.x+c*.15+.2,u.y+s*.15+.2,1.1,.7,'#18292055',ground+.02);
  for(const f of [-.78,-.54,-.3])seg(f,.3,.16,.02,'#43594f');
  for(const f of [-.05,.2])seg(f,.42,.22,.02,col);
  seg(.48,.27,.2,.03,skin);
  for(const sign of [-1,1]){const off=[Math.cos(side)*sign*.21,Math.sin(side)*sign*.21];
   seg(.68,.12,.09,.02,col,off);seg(.88,.12,.09,.02,col,off);seg(1.06,.11,.06,.02,skin,off);}
  return;
 }
 const bob=opt.moving?Math.sin(sim.time*9+u.id)*.04:0;
 plane(u.x+.25,u.y+.25,.8,.6,'#18292055',ground+.03);
 box({x:u.x,y:u.y,w:.38,d:.35,h:h*.55,z:ground+.05},'#43594f');
 box({x:u.x,y:u.y,w:.48,d:.4,h:h*.6,z:ground+h*.5+bob},col);
 const headZ=ground+h*1.1+bob;
 box({x:u.x+Math.cos(a)*.07,y:u.y+Math.sin(a)*.07,w:.32,d:.32,h:.28,z:headZ},skin);

 /* Where his hands are is the whole picture. */
 for(const sign of [-1,1]){
  const sx=u.x+Math.cos(side)*sign*.27,sy=u.y+Math.sin(side)*sign*.27;
  if(opt.arms==='up'){
   box({x:sx,y:sy,w:.13,d:.13,h:h*.55,z:ground+h*.72+bob},col);
   box({x:sx,y:sy,w:.12,d:.12,h:.11,z:ground+h*1.27+bob},skin);
  }else if(opt.arms==='head'){
   // Elbows out, forearms up: the arm reaches the crown and stops there.
   box({x:sx,y:sy,w:.13,d:.13,h:h*.42,z:ground+h*.7+bob},col);
   box({x:sx*.55+u.x*.45,y:sy*.55+u.y*.45,w:.1,d:.1,h:.1,z:headZ+.2},skin);
  }else if(opt.arms==='behind'){
   box({x:u.x-Math.cos(a)*.22,y:u.y-Math.sin(a)*.22,w:.24,d:.26,h:.16,z:ground+h*.62},col);
  }else{
   box({x:sx,y:sy,w:.13,d:.13,h:h*.5,z:ground+h*.55+bob},col);
  }
 }
 if(opt.arms==='head'){
  // The hands themselves, laced on the crown.
  box({x:u.x,y:u.y,w:.28,d:.24,h:.07,z:headZ+.27},skin);
 }
}

function drawPrisoner(u     ){
 const state=u.pw.state;
 if(state==='AWAY')return;
 /* Where he is drawn between the steps, the figure and its labels together (game.js, THE RULE for drawing). */
 const D=drawnAt(u),v={x:D.x,y:D.y,angle:drawnAngle(u),team:u.team,id:u.id,unit:u};
 const marching=sim.time-(u.marching||-9)<.4;
 if(u.incapacitated||state==='CASUALTY'){
  // A wounded prisoner is a casualty first. The medical chain already draws and handles him.
  baseSoldier(u);
  label(v.x,v.y-1.2,'WOUNDED / IN CUSTODY','#7e7365',7);
  return;
 }
 /* (Outfix 6.7.6: a man who yielded lying or crouched waits for his captor as he yielded: flat with his hands out, or on
    his knees with them up; u.pw.low is prisoners.js's, set only with S.yieldPostureModel on) */
 const low=u.pw.low;
 if(state==='SURRENDERING'||state==='WAITING'&&low){
  figure(v,low==='prone'?{h:.3,arms:'out',lying:true}:{h:low==='knees'?.58:.95,arms:'up'});
  // His weapon, on the ground where he put it (the GPU renderer lays it there itself).
  const a=(v.angle||0)+1.2;
  if(!gpu())line(project(v.x+Math.cos(a)*.5,v.y+Math.sin(a)*.5,.04),
       project(v.x+Math.cos(a)*1.3,v.y+Math.sin(a)*1.3,.04),'#3a4038',2);
  if(state==='SURRENDERING')label(v.x,v.y-1.15,low==='prone'?'HANDS OUT':'HANDS UP','#b08a52',8);
  return;
 }
 if(state==='SECURING'){
  figure(v,{h:.58,arms:'head'});
  const p=project(v.x,v.y,1.1);
  const done=Math.min(1,(u.pw.worked||0)/CinderSim.Simulation.prisonerModel.searchSeconds);
  ctx.fillStyle='#4a4136';ctx.fillRect(p.x-9,p.y,18,2);
  ctx.fillStyle='#b19553';ctx.fillRect(p.x-9,p.y,18*done,2);
  label(v.x,v.y-.9,'SEARCHED','#8d7d5e',7);
  return;
 }
 if(state==='MARCHING'||state==='WAITING'){
  figure(v,{h:.95,arms:'head',moving:marching});
  return;
 }
 if(state==='HELD'){
  figure(v,{h:.46,arms:'behind'});
  return;
 }
 if(state==='PROCESSING'){
  figure(v,{h:.52,arms:'behind'});
  const p=project(v.x,v.y,1.1);
  const model=CinderSim.Simulation.prisonerModel;
  const done=Math.min(1,((u.pw.worked||0)-model.searchSeconds)/model.processSeconds);
  ctx.fillStyle='#41493f';ctx.fillRect(p.x-11,p.y,22,2);
  ctx.fillStyle='#6f8d63';ctx.fillRect(p.x-11,p.y,22*done,2);
  label(v.x,v.y-.9,'PROCESSING','#5f7a55',7);
  return;
 }
 if(state==='PROCESSED'||state==='LOADING'){
  figure(v,{h:.95,arms:'head',moving:marching});
  label(v.x,v.y-1.15,'TO THE REAR','#6a7c86',7);
  return;
 }
 figure(v,{h:.95,arms:'head'});
}

soldier=function(u     ){
 if(!u||!u.pw||u.dead)return baseSoldier(u);
 if(!prisonerVisible(u))return;
 drawPrisoner(u);
};

/* The compound, the guard's arc, and the column's thread. Drawn as world objects so they sort
   into the same depth pass as everything else. */
appendTacticalEntries=function(entries     ){
 baseEntries(entries);
 const state=sim.prisonerState;
 if(!state)return;

 for(const team of [0,1]){
  const cage=state.cages[team];
  if(!cage||cage.hp<=0)continue;
  if(team===1&&!debug&&!sim.units.some((v     )=>v.alive&&!v.team&&dist(v,cage)<180&&sim.sight(v,cage)))continue;
  entries.push({depth:project(cage.x,cage.y).y-1,draw:()=>{
   const held=sim.units.filter((u     )=>u.pw&&u.custody===team&&!u.dead&&
    ['HELD','PROCESSING','PROCESSED','LOADING'].includes(u.pw.state)).length;
   plane(cage.x,cage.y,cage.w,cage.d,team?'#8a6a5418':'#5b7a8a18',.02);
   // Four corner posts and a strand of wire between them: a compound, not a building.
   const half={x:cage.w/2,y:cage.d/2};
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sy])=>({x:cage.x+sx*half.x,y:cage.y+sy*half.y}));
   for(const c of corners)box({x:c.x,y:c.y,w:.16,d:.16,h:1.5},'#5c5b4e');
   for(let i=0;i<4;i++)for(const h of [.6,1.15,1.45])
    line(project(corners[i].x,corners[i].y,h),project(corners[(i+1)%4].x,corners[(i+1)%4].y,h),
     '#7f8477a0',1);
   label(cage.x,cage.y-cage.d/2-1.1,'PRISONER COLLECTION POINT · '+held,
    team?'#a1705a':'#4f7f96',8);
  }});
 }

 /* The thread of a column, so a file of nine men reads as one party under one man rather than
    as nine individuals who happen to be walking in the same direction. */
 for(const party of state.parties||[]){
  if(party.state!=='MARCHING')continue;
  const escort=sim.units[party.escort];
  if(!escort||!escort.alive)continue;
  if(escort.team===1&&!debug&&!sim.units.some((v     )=>v.alive&&!v.team&&dist(v,escort)<180&&sim.sight(v,escort)))continue;
  const members=party.members.map((id     )=>sim.units[id]).filter((u     )=>u&&u.pw&&!u.dead)
   .sort((a     ,b     )=>a.pw.slot-b.pw.slot);
  if(!members.length)continue;
  entries.push({depth:project(escort.x,escort.y).y-2,draw:()=>{
   let prev=escort;
   for(const u of members){
    const P=drawnAt(prev),Q=drawnAt(u);line(project(P.x,P.y,.06),project(Q.x,Q.y,.06),'#6f7a6b55',1,[2,5]);
    prev=u;
   }
   const E=drawnAt(escort);label(E.x,E.y-1.9,'ESCORT · '+members.length,escort.team?'#a1705a':'#4f7f96',7);
  }});
 }

 // A guard on the wire.
 for(const u of sim.units){
  if(!u.alive||u.guardDuty==null||!visible(u))continue;
  entries.push({depth:project(u.x,u.y).y+2,draw:()=>{const G=drawnAt(u);label(G.x,G.y-1.9,'GUARD','#7f8a72',7);}});
 }
};
})();
