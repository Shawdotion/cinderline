/* GENERATED from src/extraction-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Drawing what extraction.js decided. Read-only: nothing in this file changes any state.

   There are four things worth seeing and they are all things the model already holds:

     THE STARRED MAN   A mark over the casualty the task is for, so that the one man in the
                       whole battle who is being come for is the one man you can find.
     THE TEAM          Operators, drawn darker and lower than a rifleman, with a mark that
                       says whether they are still concealed or have been seen. That
                       distinction is the whole of the stealth model and it should be legible
                       from across the map without opening a panel.
     THE AIRCRAFT      Inbound, in the hover, orbiting, or coming down. With the damage on it,
                       because an aircraft on eighteen per cent is about to be a different
                       kind of event.
     THE THREAD        A thin line from the team to the man and from the man to wherever he is
                       being taken, which is the only thing that makes a recovery legible as
                       one action rather than four men walking about.

   None of this is drawn for a task that is not running. */
(function(){
'use strict';
const previousEntries=appendTacticalEntries;
const previousSoldier=typeof soldier==='function'?soldier:null;

const TEAM_DARK='#3f5a52',TEAM_SEEN='#a5634f',STAR='#d8b45a';

/* An operator. Same proportions as everybody else so he reads as a man and not as an icon —
   the only differences are the colour, which is darker, and the mark above him. */
if(previousSoldier)soldier=function(u     ){
 if(!u||!u.isOperator||!u.alive||u.mounted){previousSoldier(u);return;}
 previousSoldier(u);
 const ground=sim.heightAt?.(u.x,u.y)||0;
 const prone=u.posture==='prone',crouch=u.posture==='crouch';
 const top=ground+(prone?.5:crouch?.95:1.45);
 /* Concealed or compromised, and nothing else. Two states, one mark. */
 const seen=!!u.exposed;
 const at=project(u.x,u.y,top+.5);
 ctx.save();
 try{
  ctx.globalAlpha=seen?.95:.6;
  ctx.fillStyle=seen?TEAM_SEEN:TEAM_DARK;
  ctx.beginPath();
  ctx.arc(at.x,at.y,Math.max(1.6,scale()*.16),0,Math.PI*2);
  ctx.fill();
  if(!seen){
   /* A thin open ring for a man who is still concealed: present, and quiet. */
   ctx.globalAlpha=.45;
   ctx.strokeStyle=TEAM_DARK;ctx.lineWidth=1;
   ctx.beginPath();
   ctx.arc(at.x,at.y,Math.max(3,scale()*.3),0,Math.PI*2);
   ctx.stroke();
  }
 }finally{ctx.restore();}
};

/* A five-pointed star over the man the task is for. */
function star(x     ,y     ,z     ,r     ,color     ,alpha     ){
 const p=project(x,y,z);
 ctx.save();
 try{
  ctx.globalAlpha=alpha;
  ctx.beginPath();
  for(let i=0;i<10;i++){
   const a=-Math.PI/2+i*Math.PI/5,radius=i%2?r*.44:r;
   const px=p.x+Math.cos(a)*radius,py=p.y+Math.sin(a)*radius*.92;
   if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);
  }
  ctx.closePath();
  ctx.fillStyle=color;ctx.fill();
  ctx.strokeStyle='#00000028';ctx.lineWidth=1;ctx.stroke();
 }finally{ctx.restore();}
}

/* The raiding craft (Hunters 4.2): a rigid inflatable — grey tubes, a dark deck, the coxswains' console,
   two outboards — and the helmets of whoever is aboard. Sunk, the tubes awash. */
function boatGL(b     ,A     ){
 const c=Math.cos(b.angle||0),s=Math.sin(b.angle||0),at=(u     ,v     )=>({x:b.x+c*u-s*v,y:b.y+s*u+c*v});
 const q=A.quatYaw(b.angle||0),water=0,sunk=b.state==='SUNK';
 const z=sunk?water-.5:water-.18+(b.speed>5?.08:0)+(b.state==='BEACHED'?.05:0);
 const tube=A.col(sunk?'#3c4040':'#4a5154'),deck=A.col('#2c3133'),con=A.col('#3a4144'),eng=A.col('#26292b'),helm=A.col('#39463a');
 for(const v of [-1,1]){const p=at(0,v*(b.d/2-.25));A.boxI(p.x,p.y,z,b.w,.5,.5,q,tube);}
 {const p=at(b.w/2-.2,0);A.boxI(p.x,p.y,z,.6,b.d-.5,.45,q,tube);}
 {const p=at(0,0);A.boxI(p.x,p.y,z-.05,b.w-.4,b.d-.6,.3,q,deck);}
 if(sunk)return;
 {const p=at(-1.2,0);A.boxI(p.x,p.y,z+.25,.9,.9,.75,q,con);}
 for(const v of [-.45,.45]){const p=at(-b.w/2-.1,v);A.boxI(p.x,p.y,z-.15,.35,.32,.62,q,eng);}
 /* The coxswains, and the men in it. */
 const aboard=sim.units.filter((u     )=>u.aboardHost===b).length;
 for(let i=0;i<2;i++){const p=at(-2,(i?-.4:.4));A.disc(p.x,p.y,z+1.25,.17,1.5,helm);}
 for(let i=0;i<aboard;i++){const p=at(1.7-Math.floor(i/2)*1.1,(i%2?-.55:.55));A.disc(p.x,p.y,z+.95,.17,1.5,helm);}
}
function boat2D(b     ){
 const pts=[[b.w/2,b.d/2],[b.w/2+.6,0],[b.w/2,-b.d/2],[-b.w/2,-b.d/2],[-b.w/2,b.d/2]].map(([fx,fy])=>project(b.x+Math.cos(b.angle||0)*fx-Math.sin(b.angle||0)*fy,b.y+Math.sin(b.angle||0)*fx+Math.cos(b.angle||0)*fy,.3));
 ctx.fillStyle=b.state==='SUNK'?'#3c4040':'#4a5154';ctx.strokeStyle='#222';ctx.lineWidth=1;
 ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.stroke();
}
function boatLabel(b     ){
 const hurt=Math.round(b.hp/b.maxHp*100);
 return b.state==='SUNK'?'BOAT SUNK':'BOAT · '+(({INBOUND:'RUNNING IN',RETURNING:'COMING IN FOR THEM',BEACHED:b.phase==='pickup'?'IN FOR THE PICKUP':'IN THE SURF',BACKING:'BACKING OFF',STANDOFF:'STANDING OFF',DEPARTING:'GOING OUT'}       )[b.state]||b.state)+' · '+hurt+'%'+(b.hits?' · '+b.hits+' hits':'');
}
appendTacticalEntries=function(entries     ){
 previousEntries(entries);
 for(const b of sim&&sim.boats||[]){
  if(b.state==='GONE'||b.x<-60)continue;
  entries.push({depth:project(b.x,b.y).y+120,draw:()=>{
   const A=window.CinderGL&&CinderGL.active&&CinderGL.api;
   if(A)boatGL(b,A);else boat2D(b);
   if(typeof label==='function'&&(!window.CinderDisplay||CinderDisplay.on('recovery')))label(b.x,b.y-2.2,boatLabel(b),b.underFire?'#a5634f':'#4f889e',8);
  }});
 }
 const x=sim&&sim.extraction;
 if(!x||!x.tasks.length)return;
 const marks=(!window.CinderDisplay||window.CinderDisplay.on('recovery'));

 for(const task of x.tasks){
  const live=task.open;
  const casualty=sim.entity?sim.entity(task.casualtyId):null;

  /* The star, on the man. It pulses slowly so that it is findable on a full screen without
     being the brightest thing on it. */
  if(live&&casualty&&!casualty.editorRemoved){
   const ground=sim.heightAt?.(casualty.x,casualty.y)||0;
   entries.push({depth:project(casualty.x,casualty.y,ground).y+140,draw:()=>{
    const pulse=.68+Math.sin(sim.time*2.4)*.22;
    star(casualty.x,casualty.y,ground+1.9,Math.max(4,scale()*.42),STAR,pulse);
    ring(casualty.x,casualty.y,1.5,'#d8b45a70');
    label(casualty.x,casualty.y-2.4,task.detachment+' · '+task.state,'#9a8342',8);
   }});
  }

  /* The thread. From whoever is carrying or leading, to the man, to where he is going. */
  if(marks&&live&&casualty&&!casualty.editorRemoved){
   const lead=task.team.map((id     )=>sim.entity(id))
    .find((u     )=>u&&u.alive&&!u.mounted&&!u.incapacitated);
   const to=sim.extractionPoint?sim.extractionPoint(task):null;
   entries.push({depth:-1e6,draw:()=>{
    ctx.save();
    try{
     if(lead)line(project(lead.x,lead.y,.6),project(casualty.x,casualty.y,.4),
      task.compromised?'#a5634f55':'#3f5a5248',1,[4,5]);
     if(to)line(project(casualty.x,casualty.y,.4),project(to.x,to.y,.4),'#c3a24a44',1,[2,7]);
    }finally{ctx.restore();}
   }});
  }

  /* The landing site, while there is an aircraft that intends to use it. */
  const air=task.aircraft;
  if(marks&&air&&air.state!=='GONE'&&task.lz){
   entries.push({depth:-9e5,draw:()=>{
    ring(task.lz.x,task.lz.y,6,air.underFire?'#a5634f77':'#668b7877');
    label(task.lz.x,task.lz.y-7.2,task.lz.marginal?'LZ · MARGINAL':'LZ','#587366',8);
   }});
  }

  if(air&&air.state!=='GONE'){
   entries.push({depth:project(air.x,air.y,air.z).y+220,draw:()=>{
    const z=air.z||0,side=task.lz&&task.lz.x<sim.map.w/2?1:-1;
    const hurt=air.hp/air.maxHp;
    /* (One fleet 7.194) The aircraft is one of sim.rotors, drawn by river-fx.js in both views: this draws only what the
       mission says about it. A box helicopter stood here on the map for the aircraft of 7.107, and from One rotor it was
       drawn over the aircraft of parts, a second aircraft on top of the one the battle has. */
    ctx.save();
    try{
     if(air.state==='HIT'){
      /* Smoke, thickening as it comes down. */
      for(let i=0;i<4;i++){
       const t=i/4;
       ring(air.x-side*(i*2.4),air.y+Math.sin(sim.time*3+i)*1.2,1.4+i*.9,
        'rgba(70,62,58,'+(0.3-t*.06).toFixed(2)+')');
      }
     }
     const cap=project(air.x,air.y,z+3);
     ctx.font='9px monospace';ctx.textAlign='center';
     ctx.fillStyle=air.underFire?'#8a4a3c':'#36564d';
     ctx.fillText('RECOVERY · '+air.state+' · '+Math.round(hurt*100)+'%'+
      (air.hits?' · '+air.hits+' hits':''),cap.x,cap.y);
    }finally{ctx.restore();}
   }});
  }

  /* The vehicle, which is an ordinary transport and is drawn by the convoy layer — all this
     adds is the mark that says which one it is. */
  const v=task.vehicle;
  if(live&&v&&v.hp>0&&!v.departed){
   entries.push({depth:project(v.x,v.y,0).y+90,draw:()=>{
    label(v.x,v.y-3.2,task.detachment+' RECOVERY','#5d7a6b',8);
   }});
  }
 }
};
})();
