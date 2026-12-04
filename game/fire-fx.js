/* GENERATED from src/fire-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a fire looks like.

   A fire is not an explosion that lasts a long time. An explosion is one event with a shape;
   a fire is a continuous process with a base, a flame zone and a plume, and the eye reads it
   from the relationship between those three rather than from any one of them:

     the base     a bright, almost steady pool of light on the ground, the size of whatever is
                  burning. This is the part that says "this has been alight for a while".
     the flame    tongues that rise, narrow, flicker and disappear, each with its own life of a
                  second or so. Flicker is what separates fire from a lamp, and real flicker is
                  irregular and mostly around 3–8 Hz.
     the plume    smoke, continuously produced, rising, spreading and leaning downwind. At any
                  distance this is most of what you actually see of a fire.

   Everything is driven from the simulation's own fire list, so a fire that is dying back looks
   like it, and a fire that has caught a second building has two plumes. Particles are renderer
   state and use their own random stream; the fires themselves are simulation state. */
(function(){
'use strict';
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

let prSeed=0x9e3779b9;
function pr(){prSeed=(Math.imul(prSeed,1664525)+1013904223)>>>0;return prSeed/4294967296;}
function rng(a     ,b     ){return a+pr()*(b-a);}

let parts       =[];                 // smoke and embers
let T=0;                      // effect clock, stopped by the pause
const MAX=520;

function live(){return (window.cinderline&&window.cinderline.sim)||null;}

/* One tongue of flame. Each is an independent little life: it starts at the base, rises,
   narrows and goes out, and a new one takes its place. Held per fire so a fire keeps its own
   rhythm rather than every fire on the map flickering in step. */
function tongues(f     ){
 let list=f._flames;
 if(!list){
  list=f._flames=[];
  for(let i=0;i<7;i++)list.push({t:pr(),speed:rng(.9,1.9),dx:rng(-1,1),dy:rng(-1,1),w:rng(.5,1)});
 }
 return list;
}

function updateFireFX(dt     ){
 dt=clamp(dt,0,.12);
 T+=dt;
 const sim=live();
 if(!sim||!sim.fires)return;
 const wind=sim.wind||{x:0,y:0,speed:0};

 for(const f of sim.fires){
  // Flames.
  for(const g of tongues(f)){
   g.t+=dt*g.speed*(.6+f.intensity);
   if(g.t>=1){g.t-=1;g.dx=rng(-1,1);g.dy=rng(-1,1);g.w=rng(.5,1);g.speed=rng(.9,1.9);}
  }
  /* Smoke. Produced continuously at a rate set by how hard it is burning, so a fire taking
     hold visibly thickens and a dying one visibly thins. */
  f._smokeAt=(f._smokeAt||0)-dt;
  if(f._smokeAt<=0&&f.intensity>.05&&parts.length<MAX){
   f._smokeAt=clamp(.5-f.intensity*.42,.06,.6);
   const a=pr()*Math.PI*2,d=pr()*f.r*.7;
   parts.push({kind:'smoke',x:f.x+Math.cos(a)*d,y:f.y+Math.sin(a)*d,z:(f.z||0)+f.r*.6,
    vz:rng(1.4,2.8)*(.5+f.intensity),born:T,life:rng(5,11),
    r0:f.r*rng(.35,.6)+.3,grow:rng(.35,.8)*(.6+f.intensity),dark:pr()});
  }
  // Embers, which only a fire that is really going throws up.
  if(f.intensity>.45&&pr()<dt*7&&parts.length<MAX){
   const a=pr()*Math.PI*2,d=pr()*f.r*.6;
   parts.push({kind:'ember',x:f.x+Math.cos(a)*d,y:f.y+Math.sin(a)*d,z:(f.z||0)+.3,
    vz:rng(2.2,5),born:T,life:rng(1.1,2.6),drift:rng(.3,1)});
  }
 }

 const kept=[];
 for(const q of parts){
  const age=T-q.born;
  if(age>q.life)continue;
  q.z+=q.vz*dt;
  q.vz-=q.vz*(q.kind==='ember'?.55:.3)*dt;
  const w=q.kind==='ember'?.5:.4;
  q.x+=wind.x*dt*w;q.y+=wind.y*dt*w;
  kept.push(q);
 }
 parts=kept;
}

function drawFireFX(){
 const sim=live();
 if(!sim||!sim.fires||!sim.fires.length)return;
 const k=scale();
 ctx.save();

 // The plume goes down first: it sits behind the flame and in front of nothing.
 for(const q of parts){
  const t=(T-q.born)/q.life;
  if(t<0||t>1)continue;
  const p=project(q.x,q.y,q.z);
  if(q.kind==='smoke'){
   const r=(q.r0+q.grow*(T-q.born))*k;
   const a=(t<.12?t/.12:Math.pow(1-(t-.12)/.88,1.3))*.34;
   const v=Math.round(44+q.dark*40+t*60);
   const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   g.addColorStop(0,'rgba('+v+','+(v-4)+','+(v-9)+','+a+')');
   g.addColorStop(1,'rgba('+(v+16)+','+(v+14)+','+(v+10)+',0)');
   ctx.fillStyle=g;
   ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.85,0,0,6.2832);ctx.fill();
  }else{
   const f=Math.pow(1-t,1.3);
   ctx.globalCompositeOperation='lighter';
   ctx.fillStyle='rgba(255,'+Math.round(140+80*f)+','+Math.round(40+50*f)+','+(f*.9)+')';
   ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.7,1.5*f),0,6.2832);ctx.fill();
   ctx.globalCompositeOperation='source-over';
  }
 }

 for(const f of sim.fires){
  const i=f.intensity;
  if(i<=.01)continue;
  const base=project(f.x,f.y,f.z||0);
  const r=f.r*k;
  /* The pool of light on the ground. Steady, because the base of a fire is steady; it is the
     flame above it that moves. */
  ctx.globalCompositeOperation='lighter';
  const glow=ctx.createRadialGradient(base.x,base.y,0,base.x,base.y,r*2.4);
  glow.addColorStop(0,'rgba(255,186,96,'+(.5*i)+')');
  glow.addColorStop(.35,'rgba(226,122,44,'+(.26*i)+')');
  glow.addColorStop(1,'rgba(180,70,24,0)');
  ctx.fillStyle=glow;
  ctx.beginPath();ctx.ellipse(base.x,base.y,r*2.4,r*2.4*.51,0,0,6.2832);ctx.fill();

  // The flame zone.
  for(const g of tongues(f)){
   const t=g.t;
   const h=(1.1+i*2.4)*(.35+t*.9);                    // metres: it rises as it ages
   const spread=f.r*.55*g.w*(1-t*.55);                // ...and narrows
   const p0=project(f.x+g.dx*f.r*.4,f.y+g.dy*f.r*.4,(f.z||0)+.05);
   const p1=project(f.x+g.dx*f.r*.4,f.y+g.dy*f.r*.4,(f.z||0)+h);
   const a=Math.pow(1-t,1.25)*(.55+i*.45);
   const grad=ctx.createLinearGradient(p0.x,p0.y,p1.x,p1.y);
   grad.addColorStop(0,'rgba(255,238,178,'+a+')');
   grad.addColorStop(.42,'rgba(255,164,50,'+(a*.86)+')');
   grad.addColorStop(1,'rgba(198,68,24,0)');
   ctx.strokeStyle=grad;
   ctx.lineWidth=Math.max(1.2,spread*k*.9);
   ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(p0.x,p0.y);
   // A slight lean, so the flame is not a vertical bar.
   ctx.quadraticCurveTo(p0.x+(p1.x-p0.x)*.5+g.dx*k*.25,(p0.y+p1.y)*.5,p1.x,p1.y);
   ctx.stroke();
  }
  ctx.globalCompositeOperation='source-over';
 }
 ctx.restore();
 ctx.globalAlpha=1;
}

/* A fire is a light source, and at dusk or at night it is the brightest thing on the field.
   The surface pass reads effect-shaped records, so fires are published as those. */
if(window.CinderLighting){
 const baseSources=window.CinderLighting.sources;
 window.CinderLighting.sources=function(effects     ,style     ){
  const sim=live();
  const fires=(sim&&sim.fires)||[];
  if(!fires.length)return baseSources(effects,style);
  const asEffects=fires.filter((f     )=>f.intensity>.08).map((f     )=>({
   type:'blast',x:f.x,y:f.y,z:(f.z||0)+f.r*.5,
   // A fire is dimmer than a detonation but it does not go out: full life, modest scale.
   life:1,max:1,scale:f.intensity*f.r*.22
  }));
  return baseSources(effects.concat(asEffects),style);
 };
}

window.updateFireFX=updateFireFX;
window.drawFireFX=drawFireFX;
window.CinderFireFX={clock:()=>T,updateFireFX,drawFireFX,particles:()=>parts,reset(){parts=[];T=0;}};
})();
