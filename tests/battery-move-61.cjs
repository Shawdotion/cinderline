/* Weight 6.1 — Move's own checks on a recorded battery (W1 owns this file; test-battery-61.cjs finds it and runs it).

   Shape and direction against the stage before on the same seeds (the recording's `off` variant: this tree with
   S.locomotionModel off), never golden numbers. Stage M1, the body:
   - the body takes the jumps out: velocity changes over 12 m/s² on clean man-steps (the battery leaves out placements,
     teleports and the crowding pass's steps) at least ten times fewer than with the body off, in every battle of men;
   - starts from rest to a run, and stops from a run to rest, in one step: at most one in ten of the body-off count
     (what is left is somebody else moving him, the crowding pass shoving men in a pile most of all, which the battery
     cannot tell from his own legs in the step it records; M3's bodies take the shove's place. In the company landing
     168 over 12 seeds against 2,045, and every one traced on seed 1 was another mover; elsewhere 3 in 2,443, 34 in
     18,698, 19 in 3,758. test-move-61 holds "none" on men moved by their own legs);
   - stand to prone in one step: at most one in five of the body-off count (what is left is men knocked down, hit or
     thrown, whose posture is at once whatever the world wrote);
   - reported, not checked: stuck man-seconds a battle (a second his body spends getting up or going down with a route
     given is counted apart by the battery, and shown beside it), the median and 90th-percentile speed, route searches a
     man-second (M2 is the stage that cuts those), and the infected (Zombie Siege), who keep the 6.0 mover.
   Battles ending, and the infected keeping apart, are the battery's general checks. */
'use strict';
module.exports={stream:'move',run(t,ctx,B){
 /* The body off: this tree's `off` variant if it was recorded, or else the stage before as recorded (`--prev`, its
    `on`), which is the same battle on the same seeds while Move's switch is the only one that changes a battle. */
 const st=ctx.stage;
 const ref=st.has('off')?{st,v:'off',name:'this tree with the body off'}:ctx.prev&&ctx.prev.has('on')?{st:ctx.prev,v:'on',name:'the stage before'}:null;
 if(!ref){t.report('M1','record with --off=locomotionModel, or give --prev, to hold the body against the stage before');return;}
 t.report('M1 reference',ref.name);
 const sum=(rs,f)=>rs.reduce((s,r)=>s+(f(r)||0),0);
 const kin=r=>(r.metrics&&r.metrics.kin)||{};
 for(const c of ['landing','battle360','sk360','night240','survival']){
  const on=st.runs('on',{kind:'battle',case:c}).filter(r=>!r.error),off=ref.st.runs(ref.v,{kind:'battle',case:c}).filter(r=>!r.error);
  if(!on.length||!off.length)continue;
  const fig=rs=>({clean:sum(rs,r=>kin(r).clean),jumps:sum(rs,r=>kin(r).jumpVec12),snap:sum(rs,r=>kin(r).start0to25)+sum(rs,r=>kin(r).stop25to0),
   drop:sum(rs,r=>kin(r).standToProne),stuck:sum(rs,r=>r.metrics.stuck&&r.metrics.stuck.manSeconds)/rs.length,
   body:sum(rs,r=>r.metrics.stuck&&r.metrics.stuck.body)/rs.length});
  const a=fig(on),b=fig(off),jOn=1000*a.jumps/Math.max(1,a.clean),jOff=1000*b.jumps/Math.max(1,b.clean);
  const kOn=B.keyFigures(on),kOff=B.keyFigures(off);
  const line=c+' ('+on.length+' seeds): jumps '+jOn.toFixed(2)+' against '+jOff.toFixed(2)+' a 1,000 clean man-steps; rest to a run or back in one step '+a.snap+
   ' against '+b.snap+'; stand to prone in one step '+a.drop+' against '+b.drop+'; stuck man-s a battle '+a.stuck.toFixed(1)+' (getting up or down '+a.body.toFixed(1)+') against '+b.stuck.toFixed(1)+' ('+b.body.toFixed(1)+')'+
   '; speed p50/p90 '+kOn.speedP50+'/'+kOn.speedP90+' against '+kOff.speedP50+'/'+kOff.speedP90+'; searches a man-s '+kOn.searchesPerManS+' against '+kOff.searchesPerManS;
  if(c==='survival'){t.report(c+' (the infected keep the 6.0 mover)',line);continue;}
  t.report(c,line);
  t.check(c+': the body takes the jumps out (over 12 m/s², at least ten times fewer than with it off)',jOn*10<=jOff,jOn.toFixed(2)+' against '+jOff.toFixed(2));
  t.check(c+': nobody goes from rest to a run, or a run to rest, in one step but men shoved in a pile (at most one in ten of the body-off count)',a.snap*10<=b.snap,a.snap+' against '+b.snap);
  t.check(c+': stand to prone in one step only when the world puts him there (at most one in five of the body-off count)',a.drop*5<=Math.max(5,b.drop),a.drop+' against '+b.drop);
 }
}};
