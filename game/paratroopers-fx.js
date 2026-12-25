/* GENERATED from src/paratroopers-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing the drop, and the one control that starts it.

   The aircraft, the canopies and the men in the harness on the ground. Read-only apart from the
   drop-zone control, which is the one thing on this screen that changes the simulation and does
   it through the same `requestDrop` the campaign uses.

   A canopy is drawn as what it is from above and behind: a shallow dome with the man hanging
   under it and a line to the ground he is going to land on, because the useful information
   while a stick is in the air is not where the men are — it is where they are going to be.

   (Green light 7.354) The canopy drawn is his own: where the battle has it over him, as full as it is, as wide as
   its rig is (canopies.ts). In the 3D view canopy-fx.ts draws the cloth, the lines and the loads, and this file keeps
   the marks: his height, where he is bound, the drop zone. The control asks which kind of drop: a stick on static
   lines, a free-fall team from height, or a load. */
(function(){
'use strict';
const baseSoldier=soldier,baseEntries=appendTacticalEntries;

/* ---- the men and the aircraft ------------------------------------------------------------------ */

function canopy(u     ){
 const ground=sim.heightAt?.(u.x,u.y)||0;
 const z=u.z||0;
 const col=u.team===0?'#96b8a7':'#bb8f78';
 /* Where he is going to land, which is the thing worth knowing. */
 const mark=project(u.x,u.y,ground);
 if((!window.CinderDisplay||window.CinderDisplay.on('recovery'))){
 ctx.strokeStyle='#5d7f9255';ctx.lineWidth=1;ctx.setLineDash([2,4]);
 const under=project(u.x,u.y,z);
 ctx.beginPath();ctx.moveTo(under.x,under.y);ctx.lineTo(mark.x,mark.y);ctx.stroke();
 ctx.setLineDash([]);
 ctx.strokeStyle='#5d7f9266';
 ctx.beginPath();ctx.ellipse(mark.x,mark.y,scale()*.8,scale()*.4,0,0,7);ctx.stroke();
 }

 const J=u.jump,drawn3d=figured(u);
 /* (the 3D view draws the man and his canopy themselves, canopy-fx.ts; this keeps the marks there) */
 if(!drawn3d){
  // The man, hanging.
  box({x:u.x,y:u.y,w:.36,d:.34,h:.75,z},col);
  box({x:u.x,y:u.y,w:.3,d:.3,h:.26,z:z+.75},u.team===0?'#bdc6a5':'#c1a28b');
  if(J&&(J.stage>=2||J.state==='CANOPY'||J.state==='HUNG'))dome(u.x,u.y,z,J,u.team);
 }
 if(J&&J.state==='HUNG')label(u.x,u.y+1.4,'HUNG UP','#a8744f',7);
 else if(!J||J.state!=='CANOPY')label(u.x,u.y+1.4,'FALLING','#a8744f',7);   // no canopy yet
 label(u.x,u.y-1.6,Math.round(z)+' M','#5d7f92',7);
}
/* A canopy as the battle has it: over the load by the lines' own lean, as wide as the rig and as full as it is. A round
   one is a dome; a wing is a slab across its heading. */
function dome(x     ,y     ,z     ,J     ,team     ){
 const RG=window.CinderCanopies&&window.CinderCanopies.RIGS[J.rig],fill=Math.max(.12,Math.min(1,J.fill==null?1:J.fill));
 const cx=x+(J.cx||0),cy=y+(J.cy||0),top=z+(J.cz||5.4),wing=RG&&RG.kind==='wing';
 const r=(RG?(wing?RG.span/2:RG.Dp/2):3.1)*Math.sqrt(fill),hd=J.hd||0;
 ctx.beginPath();
 if(wing){
  const ax=-Math.sin(hd)*r,ay=Math.cos(hd)*r,bx=Math.cos(hd)*RG.chord/2,by=Math.sin(hd)*RG.chord/2;
  const q=[[ax+bx,ay+by],[ax-bx,ay-by],[-ax-bx,-ay-by],[-ax+bx,-ay+by]];
  q.forEach((c,i)=>{const p=project(cx+c[0],cy+c[1],top);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);});
 }else for(let i=0;i<=16;i++){
  const a=Math.PI+(i/16)*Math.PI;
  const p=project(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.5,top);
  i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
 }
 ctx.closePath();
 ctx.fillStyle=team===0?'#dfe4d8cc':'#e3d6c6cc';
 ctx.fill();
 ctx.strokeStyle='#8e9a8b';ctx.lineWidth=1;ctx.stroke();
 const hang=project(x,y,z+.9);
 for(const side of [-1,1]){
  const edge=wing?project(cx-Math.sin(hd)*r*side,cy+Math.cos(hd)*r*side,top):project(cx+side*r*.8,cy,top);
  ctx.strokeStyle='#9aa4977f';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(edge.x,edge.y);ctx.lineTo(hang.x,hang.y);ctx.stroke();
 }
}

/* whether the 3D view draws this man in the air as the battle's own figure: under his own canopy (gl-world.ts glAir,
   canopy-fx.ts), a man on one of the battle's rigs; or still on his aircraft's seat, out of her and not yet off it
   (ejection.ts 'EJECT', drawn by ejection-fx.ts), whose canopy is one of the battle's rigs as soon as it is out. */
function figured(u     ){const G=typeof window!=='undefined'&&window.CinderGL;return !!(u.jump&&G&&G.active&&(u.jump.rig?window.CinderCanopyFX:u.jump.state==='EJECT'&&G.ejectMan));}
soldier=function(u     ){
 if(!u||!u.inAir)return baseSoldier(u);
 const fig=figured(u);
 if(u.dead&&!fig)return baseSoldier(u);
 if(!visible(u)&&!debug)return;
 if(fig)baseSoldier(u);          // alive or not: he hangs in his harness until he is down
 canopy(u);
};

appendTacticalEntries=function(entries     ){
 baseEntries(entries);
 const status=sim.airborneStatus?sim.airborneStatus():null;
 if(!status)return;

 /* The aircraft, on its run-in. It is the loudest and most obvious thing on the map for as long
    as it is over it. */
 for(const plane of status.aircraft){
  if(plane.x<-40||plane.x>sim.map.w+40)continue;
  entries.push({depth:project(plane.x,plane.y).y+900,draw:()=>{
   const z=plane.z||0;
   /* The 3D view draws the transport itself (battle-air.js); this keeps only its label there. */
   const modelled=typeof window!=='undefined'&&window.CinderGL&&window.CinderGL.active&&window.CinderBattleAir;
   if(!modelled){
   ctx.globalAlpha=.16;plane_shadow(plane);ctx.globalAlpha=1;
   const body={x:plane.x,y:plane.y,w:5.4,d:2.2,h:2,z};
   box(body,'#6e7a6c');
   // Wings, as a single span across the line of flight.
   const across=plane.angle+Math.PI/2;
   line(project(plane.x+Math.cos(across)*8,plane.y+Math.sin(across)*8,z+1.4),
        project(plane.x-Math.cos(across)*8,plane.y-Math.sin(across)*8,z+1.4),
        '#5f6b5e',Math.max(2,scale()*.26));
   line(project(plane.x-Math.cos(plane.angle)*3.6,plane.y-Math.sin(plane.angle)*3.6,z+2.4),
        project(plane.x-Math.cos(plane.angle)*3.6,plane.y-Math.sin(plane.angle)*3.6,z+.6),
        '#5f6b5e',Math.max(2,scale()*.2));
   }
   const at=project(plane.x,plane.y,z+4);
   ctx.font='9px monospace';ctx.textAlign='center';ctx.fillStyle='#4f889e';
   ctx.fillText(plane.state+(plane.remaining?' · '+plane.remaining+' TO GO':''),at.x,at.y);
  }});
 }

 /* A load under its canopy (the 3D view draws it itself, canopy-fx.ts). */
 const fx3d=typeof window!=='undefined'&&window.CinderGL&&window.CinderGL.active&&window.CinderCanopyFX;
 for(const r of (sim.airborne&&sim.airborne.loads)||[]){
  if(r.state==='DOWN'||r.x<0||r.y<0||r.x>sim.map.w||r.y>sim.map.h)continue;
  const g=sim.heightAt?.(r.x,r.y)||0,z=Math.max(0,r.z-g);
  entries.push({depth:project(r.x,r.y).y+400,draw:()=>{
   if(!fx3d){box({x:r.x,y:r.y,w:r.l,d:r.w,h:r.h,z},'#8a7a5c');if(r.stage>=2)dome(r.x,r.y,z,r,r.team);}
   label(r.x,r.y-1.6,'LOAD · '+Math.round(z)+' M','#5d7f92',7);
  }});
 }

 // Men out of the harness but not yet fighting.
 for(const u of sim.units){
  if(!u.alive||u.inAir||u.dead||!u.rallyUntil||sim.time>=u.rallyUntil)continue;
  if(!visible(u)&&!debug)continue;
  entries.push({depth:project(u.x,u.y).y+3,
   draw:()=>label(u.x,u.y-1.1,u.jump&&u.jump.armed?'PACK ON':'IN THE HARNESS','#8a7a5c',7)});
 }

 // The drop zone the player is about to mark.
 if(marking){
  const at=marking;
  entries.push({depth:1e9,draw:()=>{
   ring(at.x,at.y,14,'#5c7d52');
   ring(at.x,at.y,9,'#5c7d5288');
   label(at.x,at.y-16,marking.kind==='bundle'?'LOAD':'DROP ZONE','#5c7d52',9);
  }});
 }
};
function plane_shadow(p     ){
 plane(p.x,p.y,6,2.4,'#2a3a3320',(sim.heightAt?.(p.x,p.y)||0)+.03);
}

/* ---- calling for one --------------------------------------------------------------------------- */

/* which drop a click on the ground asks for: nothing armed, a stick on static lines, a free-fall team, a load. Each
   press of the control goes to the next the side has. */
const KINDS       =[
 {kind:'line',name:'STATIC LINE',hint:'CLICK THE GROUND TO MARK THE DROP ZONE · A STICK FROM 150 M, LAID ALONG THE RUN, NOT ON A POINT · AIRBORNE AGAIN FOR FREE FALL'},
 {kind:'halo',name:'FREE FALL',hint:'CLICK THE GROUND TO MARK IT · A FREE-FALL TEAM FROM 3,700 M: A MINUTE FALLING, THEN THEY FLY TO THE MARK · AIRBORNE AGAIN FOR A HIGH OPENING'},
 /* (Long way down) */
 {kind:'haho',name:'HIGH OPENING',hint:'CLICK THE GROUND TO MARK IT · A TEAM OPENED AT 7,600 M MANY KILOMETRES OUT, ON OXYGEN, FLYING IN UNDER THEIR WINGS BEHIND THEIR FIRST MAN · AIRBORNE AGAIN FOR A VEHICLE'},
 {kind:'vehicle',name:'VEHICLE',hint:'CLICK THE GROUND TO MARK IT · A VEHICLE ON ITS PLATFORM UNDER A CLUSTER OF CANOPIES, ITS CREW JUMPING AFTER IT TO DE-RIG IT · AIRBORNE AGAIN FOR A LOAD'},
 {kind:'bundle',name:'LOAD',hint:'CLICK THE GROUND WHERE THE LOAD IS WANTED · AMMUNITION UNDER A CARGO CANOPY · AIRBORNE AGAIN TO CALL IT OFF'}];
let arming=false,marking     =null,armed=-1;

const button=document.createElement('button');
button.id='airborneBtn';
button.type='button';
button.textContent='AIRBORNE';
button.title='Call for an airborne insertion, then click the ground to mark the drop zone (O)';
document.querySelector('.top-right') .append(button);

function arm(){
 /* the next kind the side can call; past the last, nothing */
 let next=-1,why='Airborne insertion is not available.';
 for(let k=armed+1;k<KINDS.length;k++){const r=sim.canDrop?sim.canDrop(0,KINDS[k].kind):why;if(!r){next=k;break;}if(armed<0&&k===0)why=r;}
 if(next<0&&armed<0){
  if(typeof setOrder==='function')document.querySelector('#orderHint') .textContent=why.toUpperCase();
  return;
 }
 armed=next;arming=armed>=0;
 button.classList.toggle('on',arming);
 document.querySelector('#orderHint') .textContent=arming?KINDS[armed].hint:'SELECT A SQUAD · RIGHT-CLICK TO MOVE';
 if(!arming)marking=null;
}
button.onclick=arm;
addEventListener('keydown',(e     )=>{
 if(e.target .matches('input,select,textarea'))return;
 if(e.code==='KeyO'&&!e.repeat)arm();
});

/* The click that marks it. Installed in the capture phase so the ordinary order handler does not
   also send the selected section walking to the drop zone. */
canvas.addEventListener('pointerdown',(e     )=>{
 if(!arming||e.button!==0)return;
 e.stopImmediatePropagation();
 e.preventDefault();
},true);
canvas.addEventListener('pointerup',(e     )=>{
 if(!arming||e.button!==0)return;
 e.stopImmediatePropagation();
 e.preventDefault();
 const at=clickPlace(e.clientX,e.clientY);
 if(!at||at.x<4||at.y<4||at.x>sim.map.w-4||at.y>sim.map.h-4){
  document.querySelector('#orderHint') .textContent='THAT DROP ZONE IS OFF THE MAP';
  return;
 }
 const K=KINDS[armed]||KINDS[0];
 const refusal=sim.requestDrop(0,at,undefined,{kind:K.kind});
 /* how long until the green light, from the aircraft the battle has just put on its run */
 const ac=!refusal&&sim.airborne&&sim.airborne.aircraft.length?sim.airborne.aircraft[sim.airborne.aircraft.length-1]:null;
 const eta=ac&&ac.green&&ac.speed>1?Math.round(Math.hypot(ac.green.x-ac.x,ac.green.y-ac.y)/ac.speed/5)*5:40;
 document.querySelector('#orderHint') .textContent=refusal
  ?refusal.toUpperCase()
  :K.kind==='halo'?'FREE-FALL TEAM RUNNING IN AT 3,700 M. OUT IN ABOUT '+eta+' S, A MINUTE FALLING, TWO AND A HALF UNDER THE WING.'
  :K.kind==='haho'?'HIGH-OPENING TEAM RUNNING IN AT 7,600 M. OUT IN ABOUT '+eta+' S, '+Math.round((ac&&ac.reach||0)/1000)+' KM FROM THE MARK; HALF AN HOUR UNDER THE WING.'
  :K.kind==='vehicle'?'VEHICLE AND ITS CREW RUNNING IN. OUT IN ABOUT '+eta+' S; THE CREW DE-RIG IT WHERE IT COMES DOWN.'
  :K.kind==='bundle'?'LOAD RUNNING IN. OUT IN ABOUT '+eta+' S.'
  :'STICK RUNNING IN. GREEN LIGHT IN ABOUT '+eta+' S; ABOUT TWENTY-FIVE SECONDS UNDER THE CANOPY, THEN HALF A MINUTE IN THE HARNESS.';
 arming=false;armed=-1;
 button.classList.remove('on');
 marking=refusal?null:{x:at.x,y:at.y,kind:K.kind};
 setTimeout(()=>{marking=null;},K.kind==='haho'?1800000:K.kind==='halo'?120000:60000);
},true);

/* Holding a section back for a drop is a decision made before the operation, not during it, so
   it belongs with force size rather than on the rail. */
const forceLabel=document.querySelector('#forceSize')?.closest('label');
if(forceLabel&&!document.querySelector('#airborneHeld')){
 forceLabel.insertAdjacentHTML('afterend',
  '<label class="setup-label">AIRBORNE ELEMENT<select id="airborneHeld">'+
  '<option value="0" selected>None &middot; everybody starts on the ground</option>'+
  '<option value="8">A section &middot; 8 men</option>'+
  '<option value="16">Two sections &middot; 16 men, one aircraft</option>'+
  '<option value="32">A platoon &middot; 32 men</option>'+
  '</select><select id="airborneHeldB" title="The other side&rsquo;s airborne element: its commander calls it himself">'+
  '<option value="0" selected>The enemy has none</option>'+
  '<option value="8">The enemy holds a section &middot; 8 men</option>'+
  '<option value="16">The enemy holds two sections &middot; 16 men</option>'+
  '<option value="32">The enemy holds a platoon &middot; 32 men</option>'+
  '</select><span>They are not on the start line. Call the drop with AIRBORNE (again for a free-fall team '+
  'or a load), then click the ground. A stick on static lines comes out of two doors at 150 m and is under its '+
  'canopies for about twenty-five seconds, unable to shoot or take cover, then half a minute in the harness. '+
  'A free-fall team leaves at 3,700 m and flies its wings to the mark. While the battle plays itself, each '+
  'commander calls his own.</span></label>');
}

setInterval(()=>{
 const status=sim.airborneStatus?sim.airborneStatus():null;
 const available=status?status.available:0;
 const loads=status&&status.bundles?status.bundles[0]:0;
 button.style.display=status&&(available>0||loads>0||status.dropped>0)?'':'none';
 button.disabled=!!sim.canDrop?.(0)&&!!sim.canDrop?.(0,'bundle');
 button.textContent=arming&&armed>=0?KINDS[armed].name+' · MARK IT'
  :available>0?'AIRBORNE · '+available
  :status&&status.inAir?'IN THE AIR · '+status.inAir:loads>0?'LOADS · '+loads:'AIRBORNE';
},400);
})();
