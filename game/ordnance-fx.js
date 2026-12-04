/* GENERATED from src/ordnance-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing the things that are in the air and the people the blast put on the ground.

   Two things that the simulation now knows about and the renderer did not:

   - A SHELL COMING DOWN. ordnance.js gives every scheduled round a descent — a terminal
     velocity, a descent angle and the bearing of the battery that fired it — so for the last
     fraction of a second before it lands there is something real to draw. A mortar bomb is
     visible for about four tenths of a second, almost vertically, and a gun shell for about
     two, on a flatter line. That is not much, and it is exactly as much as you get.

   - A MAN WHO HAS BEEN KNOCKED DOWN. blast-throw.js works out, from the blast physics, that
     he leaves the ground at one to three metres per second, tumbles, and lands a metre or two
     away. Before this he simply changed posture and the most violent event in the simulation
     had no visible effect on anybody's body at all.

   Read-only. Nothing here changes any state. */
(function(){
'use strict';
const baseSoldier=soldier,baseEntries=appendTacticalEntries;

/* A body off the ground. Drawn from the same boxes as an upright soldier, rotated about its
   own middle by how far through the tumble it is, so a man goes over rather than sliding along
   still standing up. */
function tumbling(u     ){
 const t=u.thrown;
 const ground=sim.heightAt?.(u.x,u.y)||0;
 const z=Math.max(ground,ground+(u.z||0));
 const col=u.team===0?'#96b8a7':'#bb8f78';
 const spin=(t.spin||0)*(sim.time-(t.at||sim.time));
 /* The tumble reads as the body's long axis swinging from upright to flat: interpolate the
    figure between a standing stack of boxes and a prone one. A quarter turn is enough — he is
    going over, not cartwheeling. */
 const over=Math.min(1,Math.abs(Math.sin(spin))*.6+Math.min(1,(u.z||0)*1.6));
 const lie=1-over;
 const h=.35+lie*.6;
 plane(u.x+.3,u.y+.3,1,.7,'#18292033',ground+.02);
 box({x:u.x,y:u.y,w:.4+over*.45,d:.36,h:h*.55,z},'#43594f');
 box({x:u.x+Math.cos(u.angle||0)*over*.3,y:u.y+Math.sin(u.angle||0)*over*.3,
      w:.48+over*.3,d:.4,h:h*.6,z:z+h*.5*lie+over*.1},col);
 box({x:u.x+Math.cos(u.angle||0)*(.1+over*.55),y:u.y+Math.sin(u.angle||0)*(.1+over*.55),
      w:.32,d:.32,h:.28,z:z+h*1.1*lie+over*.12},u.team===0?'#bdc6a5':'#c1a28b');
 // Dust off the ground where he came from, while he is still off it.
 if((u.z||0)>.04){
  const p=project(t.from?t.from.x:u.x,t.from?t.from.y:u.y,ground);
  ctx.globalAlpha=.25;ctx.fillStyle='#b2a894';
  ctx.beginPath();ctx.ellipse(p.x,p.y,scale()*.7,scale()*.36,0,0,7);ctx.fill();
  ctx.globalAlpha=1;
 }
}

soldier=function(u     ){
 /* In the 3D view a body is a ragdoll and the burst moves it (gore-fx.js); a stack of tumbling boxes in among
    the bodies was the oddest thing on the field (Factions 4.3). */
 if(!u||u.pw||!u.thrown||window.CinderGL&&CinderGL.active)return baseSoldier(u);
 if(!visible(u))return;
 tumbling(u);
};

appendTacticalEntries=function(entries     ){
 baseEntries(entries);

 /* Rounds low enough to see. Drawn as a short streak along the descent — the length is the
    distance the round covers in a frame, so a gun shell draws a longer streak than a mortar
    bomb for the same reason it gives you less warning. (7.264) Along where it is going: the tail
    is where it was 0.8 of a frame ago, back along its own velocity. Straight up from the head, a
    shell at thirty degrees and a bomb thrown forward off a jet's rack both trailed a vertical line. */
 const shells=sim.shellsInFlight?sim.shellsInFlight():[];
 for(const shell of shells){
  entries.push({depth:project(shell.x,shell.y).y+400,draw:()=>{
   const k=.8/60,has=Number.isFinite(shell.vx)&&!(CinderSim.Simulation.descentMarkModel&&CinderSim.Simulation.descentMarkModel.on===false);
   /* (7.264) its height over the ground under it: the round's is over the datum, and the page's project() adds the
      ground's own (battlefield-ui.js), so on a hill the streak was drawn the hill's height above the round */
   const gh=(x     ,y     )=>has?(sim.heightAt?.(x,y)||0):0;
   const head=project(shell.x,shell.y,shell.z-gh(shell.x,shell.y));
   const tail=has?project(shell.x-shell.vx*k,shell.y-shell.vy*k,shell.z-shell.vz*k-gh(shell.x-shell.vx*k,shell.y-shell.vy*k)):project(shell.x,shell.y,shell.z+shell.speed*k);
   const heavy=(shell.scale||1)>1.6;
   line(tail,head,heavy?'#d9c9a8cc':'#c9c4b0aa',heavy?2.4:1.6);
   ctx.fillStyle=heavy?'#e7d9b6':'#cfcab4';
   ctx.beginPath();ctx.arc(head.x,head.y,heavy?2.4:1.6,0,7);ctx.fill();
  }});
 }

 /* A man who is down and cannot get up yet. Worth marking, because a section that has been
    caught by a burst has fewer rifles in it for the next four seconds than its strength says
    and that is not otherwise legible. */
 for(const u of sim.units){
  if(!u.alive||u.pw||u.thrown||u.dead||!visible(u))continue;
  const down=u.downUntil&&sim.time<u.downUntil;
  const stunned=u.stunUntil&&sim.time<u.stunUntil;
  if(!down&&!stunned)continue;
  entries.push({depth:project(u.x,u.y).y+3,draw:()=>
   label(u.x,u.y-1.1,down?'DOWN':'CONCUSSED',down?'#b08055':'#93866a',7)});
 }
};
})();
