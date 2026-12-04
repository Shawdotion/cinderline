/* GENERATED from src/paratroopers-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing the drop, and the one control that starts it.

   The aircraft, the canopies and the men in the harness on the ground. Read-only apart from the
   drop-zone control, which is the one thing on this screen that changes the simulation and does
   it through the same `requestDrop` the campaign uses.

   A canopy is drawn as what it is from above and behind: a shallow dome with the man hanging
   under it and a line to the ground he is going to land on, because the useful information
   while a stick is in the air is not where the men are — it is where they are going to be. */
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

 // The man, hanging.
 box({x:u.x,y:u.y,w:.36,d:.34,h:.75,z},col);
 box({x:u.x,y:u.y,w:.3,d:.3,h:.26,z:z+.75},u.team===0?'#bdc6a5':'#c1a28b');

 if(u.jump&&u.jump.state==='CANOPY'){
  /* The canopy: a dome three metres or so across, with the rigging down to him. */
  const top=z+5.4;
  const r=3.1;
  const centre=project(u.x,u.y,top);
  ctx.beginPath();
  for(let i=0;i<=16;i++){
   const a=Math.PI+(i/16)*Math.PI;
   const p=project(u.x+Math.cos(a)*r,u.y+Math.sin(a)*r*.5,top);
   i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);
  }
  ctx.closePath();
  ctx.fillStyle=u.team===0?'#dfe4d8cc':'#e3d6c6cc';
  ctx.fill();
  ctx.strokeStyle='#8e9a8b';ctx.lineWidth=1;ctx.stroke();
  const hang=project(u.x,u.y,z+.9);
  for(const side of [-1,1]){
   const edge=project(u.x+side*r*.8,u.y,top);
   ctx.strokeStyle='#9aa4977f';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(edge.x,edge.y);ctx.lineTo(hang.x,hang.y);ctx.stroke();
  }
 }else{
  // Free fall: no canopy yet, and a very short time to think about it.
  label(u.x,u.y+1.4,'FALLING','#a8744f',7);
 }
 label(u.x,u.y-1.6,Math.round(z)+' M','#5d7f92',7);
}

soldier=function(u     ){
 if(!u||!u.inAir||u.dead)return baseSoldier(u);
 if(!visible(u)&&!debug)return;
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

 // Men out of the harness but not yet fighting.
 for(const u of sim.units){
  if(!u.alive||u.inAir||u.dead||!u.rallyUntil||sim.time>=u.rallyUntil)continue;
  if(!visible(u)&&!debug)continue;
  entries.push({depth:project(u.x,u.y).y+3,
   draw:()=>label(u.x,u.y-1.1,'IN THE HARNESS','#8a7a5c',7)});
 }

 // The drop zone the player is about to mark.
 if(marking){
  const at=marking;
  entries.push({depth:1e9,draw:()=>{
   ring(at.x,at.y,14,'#5c7d52');
   ring(at.x,at.y,9,'#5c7d5288');
   label(at.x,at.y-16,'DROP ZONE','#5c7d52',9);
  }});
 }
};
function plane_shadow(p     ){
 plane(p.x,p.y,6,2.4,'#2a3a3320',(sim.heightAt?.(p.x,p.y)||0)+.03);
}

/* ---- calling for one --------------------------------------------------------------------------- */

let arming=false,marking     =null;

const button=document.createElement('button');
button.id='airborneBtn';
button.type='button';
button.textContent='AIRBORNE';
button.title='Call for an airborne insertion, then click the ground to mark the drop zone (O)';
document.querySelector('.top-right') .append(button);

function arm(){
 const refusal=sim.canDrop?sim.canDrop(0):'Airborne insertion is not available.';
 if(refusal){
  if(typeof setOrder==='function')document.querySelector('#orderHint') .textContent=refusal.toUpperCase();
  return;
 }
 arming=!arming;
 button.classList.toggle('on',arming);
 document.querySelector('#orderHint') .textContent=arming
  ?'CLICK THE GROUND TO MARK THE DROP ZONE · THE STICK LANDS ACROSS IT, NOT ON IT'
  :'SELECT A SQUAD · RIGHT-CLICK TO MOVE';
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
 const at=unproject(e.clientX,e.clientY);
 if(at.x<4||at.y<4||at.x>sim.map.w-4||at.y>sim.map.h-4){
  document.querySelector('#orderHint') .textContent='THAT DROP ZONE IS OFF THE MAP';
  return;
 }
 const refusal=sim.requestDrop(0,at);
 document.querySelector('#orderHint') .textContent=refusal
  ?refusal.toUpperCase()
  :'STICK RUNNING IN. THEY ARE IN THE AIR FOR TWENTY-FIVE SECONDS.';
 arming=false;
 button.classList.remove('on');
 marking=refusal?null:at;
 setTimeout(()=>{marking=null;},18000);
},true);

/* Holding a section back for a drop is a decision made before the operation, not during it, so
   it belongs with force size rather than on the rail. */
const forceLabel=document.querySelector('#forceSize')?.closest('label');
if(forceLabel&&!document.querySelector('#airborneHeld')){
 forceLabel.insertAdjacentHTML('afterend',
  '<label class="setup-label">AIRBORNE ELEMENT<select id="airborneHeld">'+
  '<option value="0" selected>None &middot; everybody starts on the ground</option>'+
  '<option value="6">One stick &middot; 6 men, one pass</option>'+
  '<option value="12">Two sticks &middot; 12 men, a second pass 26 s behind</option>'+
  '<option value="18">Three sticks &middot; 18 men</option>'+
  '</select><span>They are not on the start line. Call the drop with AIRBORNE, then click the '+
  'ground; they are in the air and unable to shoot or take cover for about twenty-five seconds, '+
  'and take another half-minute on the ground before they are soldiers again.</span></label>');
}

setInterval(()=>{
 const status=sim.airborneStatus?sim.airborneStatus():null;
 const available=status?status.available:0;
 button.style.display=status&&(available>0||status.dropped>0)?'':'none';
 button.disabled=!!sim.canDrop?.(0);
 button.textContent=available>0?'AIRBORNE · '+available
  :status&&status.inAir?'IN THE AIR · '+status.inAir:'AIRBORNE';
},400);
})();
