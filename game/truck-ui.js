/* GENERATED from src/truck-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What a transport looks like.

   The old drawing was five axis-aligned boxes: whichever way the truck was actually pointing,
   it was drawn pointing east, which is why a convoy turning a corner appeared to slide
   sideways. Everything here is built on the vehicle's own heading instead — a chassis, a cab
   with a windscreen, a bonnet, a tilt over the cargo bed, six wheels on their real axles — so
   the truck faces where it is going and reads as a truck at any bearing.

   It also shows its condition, because the damage model underneath now has one: holes where
   rounds went through, tyres sitting flat on their rims, flame and smoke while it burns, and
   a blackened shell with the canopy gone once it has. */
(function(){
'use strict';
const TAU=Math.PI*2;

/* A box in the vehicle's frame: `fwd` and `side` are metres from the hull centre along and
   across the heading, and faces are painted back to front like the shared box helper. */
function obox(t     ,fwd     ,side     ,z     ,len     ,wid     ,hgt     ,color     ,alpha      ){
 const a=t.angle||0,c=Math.cos(a),s=Math.sin(a);
 const at=(f     ,sd     )=>({x:t.x+c*(fwd+f)-s*(side+sd),y:t.y+s*(fwd+f)+c*(side+sd)});
 const corners=[at(-len/2,-wid/2),at(len/2,-wid/2),at(len/2,wid/2),at(-len/2,wid/2)];
 const low=corners.map(q=>project(q.x,q.y,z)),high=corners.map(q=>project(q.x,q.y,z+hgt));
 ctx.globalAlpha=alpha===undefined?1:alpha;
 const order=[0,1,2,3].sort((i,j)=>(low[i].y+low[(i+1)%4].y)-(low[j].y+low[(j+1)%4].y));
 for(const i of order){const j=(i+1)%4;polygon([low[i],low[j],high[j],high[i]],shade(color,[.6,.76,.88,.66][i]),'#00000014');}
 polygon(high,color,'#ffffff12');
 ctx.globalAlpha=1;
}
/* A flat panel in the vehicle's frame, for glass, plates and painted markings. */
function opanel(t     ,pts     ,color     ,stroke      ){
 const a=t.angle||0,c=Math.cos(a),s=Math.sin(a);
 polygon(pts.map(([f,sd,z]     )=>project(t.x+c*f-s*sd,t.y+s*f+c*sd,z)),color,stroke);
}

function truckPalette(t     ){
 const burnt=!!t.burnedOut||t.hp<=0;
 if(burnt)return{body:'#3a3a35',dark:'#2b2b27',trim:'#232421',glass:'#1d201e',tyre:'#242725',canvas:'#3c3a33'};
 return t.team
  ?{body:'#7d7358',dark:'#635b44',trim:'#8d8468',glass:'#93a7a4',tyre:'#25292a',canvas:'#6d6450'}
  :{body:'#55706b',dark:'#415753',trim:'#647f78',glass:'#9db6b8',tyre:'#25292a',canvas:'#4c625c'};
}

drawTransport=function(live     ){
 /* Drawn where it is between the steps, with everything on it (game.js, THE RULE for drawing): a view of the
    truck with the drawn place and heading, the rest read through to the truck itself. */
 const t=drawnView(live);
 const cls=(sim.truckClass&&sim.truckClass(t))||{w:t.w,d:t.d,h:t.h,axles:[.34,-.18,-.34],cabFrom:.16,cabTo:.46};
 const L=t.w||cls.w,Wd=t.d||cls.d,P=truckPalette(t);
 const burnt=!!t.burnedOut||t.hp<=0;
 const flats=t.tyres||[];
 winterShadow(t.x,t.y,L,Wd,t.h||2.6);

 // Running gear. Each axle carries two wheels; a deflated one sits on its rim.
 (cls.axles||[]).forEach((ax     ,i     )=>{
  for(const side of [-1,1]){
   const idx=i*2+(side>0?1:0),flat=flats[idx]!==undefined&&flats[idx]<=.2;
   if(burnt&&flat)continue;                                  // burned off the rim entirely
   const r=flat?.34:.52;
   obox(t,ax*L,side*(Wd/2-.16),0,1.02,.42,r*2,P.tyre);
  }
 });
 obox(t,0,0,.42,L*.92,Wd*.62,.22,P.dark);                    // chassis rails

 // Cargo bed: side boards, tailgate, and either a tilt or an open flat deck.
 const bedFrom=-L/2+.25,bedTo=cls.cabFrom*L-.1,bedLen=Math.max(1,bedTo-bedFrom),bedMid=(bedFrom+bedTo)/2;
 obox(t,bedMid,0,.62,bedLen,Wd*.96,.12,P.dark);              // deck
 for(const side of [-1,1])obox(t,bedMid,side*(Wd/2-.08),.74,bedLen,.16,.62,P.body);
 obox(t,bedFrom,0,.74,.16,Wd*.96,.62,P.body);                // tailgate
 if(!t.cargoVehicle&&!burnt){
  // Tilt: three hoops and a canvas, drawn as a stack that narrows toward the top.
  obox(t,bedMid,0,1.36,bedLen*.98,Wd*.92,.72,P.canvas);
  obox(t,bedMid,0,2.08,bedLen*.94,Wd*.72,.2,shade(P.canvas,1.06));
  for(let i=0;i<3;i++)opanel(t,[
   [bedFrom+bedLen*(.2+i*.3),-Wd*.46,1.36],[bedFrom+bedLen*(.2+i*.3),Wd*.46,1.36],
   [bedFrom+bedLen*(.2+i*.3),Wd*.46,2.1],[bedFrom+bedLen*(.2+i*.3),-Wd*.46,2.1]],null,'#00000022');
 }else if(t.cargoVehicle){
  obox(t,bedMid,0,.74,bedLen*.98,Wd*.9,.5,shade(P.dark,.9));  // strapped-down load
 }

 // Cab, bonnet, bumper, lights.
 const cabMid=(cls.cabFrom+cls.cabTo)/2*L,cabLen=(cls.cabTo-cls.cabFrom)*L;
 obox(t,cabMid,0,.62,cabLen,Wd*.94,1.62,P.body);
 obox(t,cabMid-cabLen*.05,0,2.16,cabLen*.9,Wd*.9,.14,P.trim);  // roof
 const noseFrom=cls.cabTo*L,noseLen=Math.max(.6,L/2-noseFrom);
 obox(t,noseFrom+noseLen/2,0,.62,noseLen,Wd*.86,.95,P.body);   // bonnet
 obox(t,L/2-.12,0,.5,.22,Wd*.98,.34,P.trim);                   // bumper
 opanel(t,[[L/2-.02,-Wd*.4,1.5],[L/2-.02,Wd*.4,1.5],[L/2-.02,Wd*.4,1.56],[L/2-.02,-Wd*.4,1.56]],P.trim);
 if(!burnt)for(const side of [-1,1])
  opanel(t,[[L/2-.05,side*Wd*.32-.14,.92],[L/2-.05,side*Wd*.32+.14,.92],
            [L/2-.05,side*Wd*.32+.14,1.2],[L/2-.05,side*Wd*.32-.14,1.2]],'#d8cf9e');
 // Windscreen, raked back from the bonnet to the roof.
 opanel(t,[[cls.cabTo*L,-Wd*.42,1.3],[cls.cabTo*L,Wd*.42,1.3],
           [cabMid+cabLen*.1,Wd*.4,2.14],[cabMid+cabLen*.1,-Wd*.4,2.14]],burnt?P.glass:P.glass+'dd','#00000033');
 if(!burnt)obox(t,cabMid-cabLen*.45,Wd*.48,1.1,.14,.1,.9,P.trim);   // exhaust stack

 // Damage. Holes are drawn where rounds actually went through, from the impact record.
 if(!burnt&&t.impactHistory&&t.impactHistory.length){
  const a=t.angle||0,c=Math.cos(a),s=Math.sin(a);
  ctx.fillStyle='#181c1a';
  for(const h of t.impactHistory.slice(-24)){
   const f=(h.forward||0),sd=(h.side||0),z=Math.max(.5,h.height||1.2);
   const p=project(t.x+c*f-s*sd,t.y+s*f+c*sd,z);
   ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1,scale()*.06),0,TAU);ctx.fill();
  }
 }
 if(t.fire>0){
  const p=project(t.x,t.y,1.9),k=scale(),flare=1+Math.sin(sim.time*14+t.x)*.2;
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,k*1.6*flare);
  g.addColorStop(0,'#ffe9a8');g.addColorStop(.35,'#e08a41cc');g.addColorStop(1,'#5a4a3a00');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,k*1.6*flare,0,TAU);ctx.fill();
  const smoke=project(t.x,t.y,3.4+Math.sin(sim.time*.9)*.4);
  ctx.fillStyle='#2b2f2c88';ctx.beginPath();ctx.arc(smoke.x,smoke.y,k*1.1,0,TAU);ctx.fill();
 }else if(burnt){
  const smoke=project(t.x,t.y,3+Math.sin(sim.time*.6)*.3);
  ctx.fillStyle='#39403b55';ctx.beginPath();ctx.arc(smoke.x,smoke.y,scale()*.8,0,TAU);ctx.fill();
 }

 const state=burnt?'BURNT OUT':t.fire>0?'ALIGHT':!t.driver?.able?'DRIVER DOWN':
  t.state==='UNLOADING'?'DISEMBARKING · '+(t.roles?.length||0):String(t.state||'').replaceAll('_',' ');
 label(t.x,t.y,state,burnt?'#7d7b72':t.fire>0?'#d99a63':t.team?'#b97e60':'#4f889e',8);
};
})();
