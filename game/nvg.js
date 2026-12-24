/* GENERATED from src/nvg.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Hunters 4.2 — the night, through the goggles.

   A man with night vision (`nightSight`: the detachments, a patrol sent out by night) sees the dark battle
   the simulation says he sees — further, and sooner, than a man without (weapons.js perceive) — but through
   his eyes it was drawn the way it is drawn for everybody: dark. The footage everybody knows of a night raid
   is the other thing: the world in one colour through an image tube, flat and grainy, a circle of it in the
   middle of black, lights blooming, and the pencil-thin beams of the men's infrared aiming lasers that
   nobody without goggles can see at all.

   So, looking through a man who has them, at night:

     THE TUBE     the picture intensified — gained up by how dark it is — in the tube's own colour: the green
                  of the ordinary monocular or binocular (PVS-14, PVS-31), the white phosphor of the
                  detachments' four-tube panoramic set (GPNVG-18), which is what special operations units
                  wear now. Forty degrees of the green tube's circle in the middle and black round it; the
                  four-tube set nearly a hundred degrees across and forty high.
     THE GRAIN    scintillation: the speckle of an image tube working at the bottom of its light, more of it
                  the darker it is.
     THE LASERS   every man of either side wearing goggles and with his weapon up has his infrared laser on
                  it, and through goggles it is a beam from his muzzle to wherever it lands, with a dot there
                  (gl-world.js glLasers). Nobody else sees them.

   V puts the goggles up or down (they are down at night for a man who has them). Presentation only: what he
   can see is the simulation's business and is not touched here. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!window.CinderGL.pov)return;
const GL=window.CinderGL,POV=GL.pov;
const NVG     ={
 tube:{green:{fov:40*Math.PI/180,filter:(k     )=>`grayscale(1) brightness(${k.toFixed(2)}) contrast(1.18) sepia(1) hue-rotate(52deg) saturate(2.3)`},
       white:{fov:40*Math.PI/180,wide:97*Math.PI/180,filter:(k     )=>`grayscale(1) brightness(${k.toFixed(2)}) contrast(1.22) sepia(.16) hue-rotate(170deg) saturate(.55)`}},
 /* The tube's automatic gain: up as far as it goes on a dark night, less at dusk. Past this it is not more
    picture, only more of the bloom round every light. */
 gain:(a     )=>Math.max(1.35,Math.min(2.3,.62/Math.max(.2,a))),
 grain:(a     )=>Math.max(.03,Math.min(.09,.12-a*.1)),
 tint:{green:[.55,1,.5],white:[.92,.96,1]}
};
GL.nvgModel=NVG;
/* (As dark as it is 7.421) In the one light the tube is worked where the picture is made (eye-fx.ts, gl-world.ts FINAL_FS): from the
   night's own light by the tube's own gain, its automatic brightness, its grain and its halo. Outside it (the plain light, a
   machine without half floats) the filter over the finished picture stands, as it was. */
const inPicture=()=>{const X=GL.eyeFx,L=GL.look;return !!(X&&X.MODEL.on&&!X.failed&&L&&L.on&&L.one);};
const up=new WeakSet();      // men whose goggles are up
let applied='';const noise     ={};

function wearer(){
 const t=POV.target;
 if(!POV.on||!t||t.vehicle||t.zombie||!t.nightSight||POV.mode!=='eyes')return null;
 if(typeof sim==='undefined'||!(sim.gogglesOn?sim.gogglesOn(t):sim.isDark&&sim.isDark()))return null;
 return t;
}
/* the detachments' four-tube white phosphor set; the three trades of Three trades 7.6 wear it too (trades.js tradeTube) */
function kind(t     ){return t.isOperator||t.tradeTube==='white'?'white':'green';}
function setFilter(f     ){
 const c=GL.canvas;if(!c)return;
 if(applied===f)return;
 applied=f;c.style.filter=f||'';
}
addEventListener('keydown',(e     )=>{
 if(e.target&&e.target.matches&&e.target.matches('input,select,textarea'))return;
 if(e.code!=='KeyV'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 const t=POV.target;
 if(!POV.on||!t||t.vehicle||!t.nightSight)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(up.has(t))up.delete(t);else up.add(t);
},true);

/* A tile of the tube's noise, in its phosphor's colour (the overlay is not under the colour filter). */
function grainTile(k     ){
 if(noise[k])return noise[k];
 const cv=document.createElement('canvas');cv.width=cv.height=192;
 const c     =cv.getContext('2d'),img=c.createImageData(192,192),t=NVG.tint[k]||NVG.tint.green;
 for(let i=0;i<img.data.length;i+=4){const v=Math.random()<.5?0:Math.floor(Math.random()*255);img.data[i]=v*t[0];img.data[i+1]=v*t[1];img.data[i+2]=v*t[2];img.data[i+3]=Math.random()<.35?255:0;}
 c.putImageData(img,0,0);
 return noise[k]=cv;
}
/* The tube's picture: black round it, its edge soft — one circle for the green set, the band of four
   overlapping circles of the white four-tube set. Cut out of the black with soft-edged discs, so where the
   tubes overlap the picture is whole. Returns the circles, for the grain to keep inside. */
function tubes(W     ,H     ,k     ){
 const fovY=POV.fovY||1.02,half=Math.tan(fovY/2);
 const r=(H/2)*Math.tan(NVG.tube.green.fov/2)/half*1.04;
 if(k!=='white')return[[W/2,H/2,r]];
 const step=r*.82;
 return[-1.5,-.5,.5,1.5].map(dx=>[W/2+dx*step,H/2,r]);
}
function mask(ctx     ,W     ,H     ,circles     ){
 ctx.save();
 ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='destination-out';
 for(const [x,y,r] of circles){
  const g=ctx.createRadialGradient(x,y,r*.8,x,y,r);
  g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function grain(ctx     ,W     ,H     ,amount     ,k     ,circles     ){
 const tile=grainTile(k),t=NVG.tint[k]||NVG.tint.green;
 ctx.save();
 ctx.beginPath();for(const [x,y,r] of circles){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,Math.PI*2);}ctx.clip();
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=amount;
 const ox=Math.floor(Math.random()*192),oy=Math.floor(Math.random()*192);
 for(let x=-ox;x<W;x+=192)for(let y=-oy;y<H;y+=192)ctx.drawImage(tile,x,y);
 /* Scintillation: single bright points that come and go. */
 ctx.globalAlpha=Math.min(1,amount*3.5);ctx.fillStyle='rgb('+Math.round(t[0]*255)+','+Math.round(t[1]*255)+','+Math.round(t[2]*255)+')';
 for(let i=0;i<40;i++)ctx.fillRect(Math.random()*W,Math.random()*H,1.4,1.4);
 ctx.restore();
}

const baseHud=POV.hud;
POV.hud=function(ctx     ,W     ,H     ){
 const t=wearer();
 const on=!!t&&!up.has(t);
 POV.nvg=on?kind(t):null;
 const pic=on&&inPicture();if(GL.eyeFx)GL.eyeFx.MODEL.tube=pic?(t.tubeKind==='old'?'old':kind(t)):null;
 if(on){
  const a=sim.ambientLight?sim.ambientLight():.28;
  setFilter(pic?'':NVG.tube[kind(t)].filter(NVG.gain(a)));
  const circles=tubes(W,H,kind(t));
  mask(ctx,W,H,circles);
  if(!pic)grain(ctx,W,H,NVG.grain(a),kind(t),circles);
 }else setFilter('');
 const r=baseHud?baseHud.call(this,ctx,W,H):undefined;
 if(t){
  ctx.save();ctx.font='bold 10px Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.textAlign='right';
  const s=on?(kind(t)==='white'?'GOGGLES · white phosphor, four tubes':'GOGGLES · green phosphor')+'   V: up':'GOGGLES UP   V: down';
  ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillText(s,W-15,23);ctx.fillStyle=on?'#cfe8c6':'#e9eef0';ctx.fillText(s,W-16,22);
  ctx.restore();
 }
 return r;
};
/* Off the man's eyes, the battle is drawn as it always was. */
setInterval(()=>{if(!POV.on){if(applied)setFilter('');if(GL.eyeFx&&!GL.eyeFx.MODEL.ride)GL.eyeFx.MODEL.tube=null;}},300);
window.CinderNVG={model:NVG,on:()=>!!POV.nvg,goggles(t     ,down     ){if(!t)return;if(down)up.delete(t);else up.add(t);},
 /* (Each hand) the man in the player's hands: V is a chord there (pov-control.ts), so the tube goes up or down as V is let
    go without a mouse button pressed with it; a man only watched still has it on the key's press, here */
 toggle(t     ){if(!t||t.vehicle||!t.nightSight)return false;if(up.has(t))up.delete(t);else up.add(t);return true;}};
})();
