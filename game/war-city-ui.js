/* GENERATED from src/war-city-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Air & Home Front 4.1 — the war's towns and headquarters, close enough to see the people.

   Zoom in on a town on the war's map and it is a town: its streets on a grid, houses on the edges of
   the blocks and flats in the middle, a school, a church, a market square, the works in their compounds
   with their chimneys smoking when there are hands in them, the railway yard. And its people (war-home.js),
   each one where his day has him at this hour: on the way to the works for the early shift, at the
   lathe, walking home, out on the fields round the town from dawn to dusk, the children at school,
   almost everybody home after dark with a light in the window — and the night shift going in. Where
   it has been fought over, the houses are rubble and some of them are burning, the streets are empty
   because everybody is in the cellars, and the roads out are full of people walking.

   Zoom in on a headquarters and it is at work: the staff walking between the bunker and the signals
   hut, recruits drilling on the square and firing on the range, mechanics round the vehicles in the
   workshop, lorries in rows in the motor pool, sentries walking the wire.

   Presentation only: everything is drawn from the war's state and the time of day, and nothing is
   written back. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderWar||!window.CinderWarUI)return;
const W=window.CinderWar,UI=window.CinderWarUI;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

/* ---- a smooth clock: the war moves in whole minutes, its people should not ---------------------------- */
let smooth=0,lastWarTime=-1;
UI.hooks.frame.push((war     ,dt     ,paused     ,speed     )=>{
 if(war.time!==lastWarTime){if(Math.abs(war.time-smooth)>3||lastWarTime<0)smooth=war.time;lastWarTime=war.time;}
 if(!paused)smooth=Math.min(war.time+.999,smooth+dt*speed);
 if(smooth<war.time)smooth=war.time;
});
const minuteOfDay=(war     )=>((smooth||war.time)%1440+1440)%1440;

/* ---- laying a town out ----------------------------------------------------------------------------- */
const LAYOUTS=new Map();
function layoutOf(war     ,t     ){
 const key=war.seed+':'+war.size+':'+t;
 let L=LAYOUTS.get(key);if(L)return L;
 const map=W.mapOf(war),g=map.towns[t];
 const r=W.rng(war.seed^(t*7919+1)^0xc17);
 const ang=r()*Math.PI/2,ca=Math.cos(ang),sa=Math.sin(ang);
 const block=g.kind==='city'?86:g.kind==='works'?92:g.kind==='town'?74:62;
 const R=g.radius;
 const toW=(u     ,v     )=>({x:g.x+u*ca-v*sa,y:g.y+u*sa+v*ca});
 const streets=[];
 const n=Math.ceil(R/block);
 for(let k=-n;k<=n;k++){
  const off=k*block;if(Math.abs(off)>R)continue;
  const half=Math.sqrt(Math.max(0,R*R-off*off));
  const a=toW(-half,off),b=toW(half,off),c=toW(off,-half),d=toW(off,half);
  streets.push([a.x,a.y,b.x,b.y,k===0?2:1],[c.x,c.y,d.x,d.y,k===0?2:1]);
 }
 const facilities=war.facilities.filter((f     )=>f.town===t);
 const buildings=[],homes=[],shops=[],schools=[],parks=[];
 for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
  const cu=(i+.5)*block,cv=(j+.5)*block,dc=Math.hypot(cu,cv);
  if(dc>R*.94)continue;
  const c=toW(cu,cv);
  if(facilities.some((f     )=>Math.hypot(f.x-c.x,f.y-c.y)<block*1.05))continue;
  const roll=r();
  if(roll<.05){parks.push({u:cu,v:cv,s:block*.8,...c,kind:dc<R*.35?'square':'park'});continue;}
  const centre=dc<R*(g.kind==='village'?.2:.45);
  const inner=block*.84,edge=block*.42;
  if(centre&&g.kind!=='village'){
   /* Flats round a courtyard. */
   const sides=[[0,-edge+7,inner,13],[0,edge-7,inner,13],[-edge+7,0,13,inner*.7],[edge-7,0,13,inner*.7]];
   for(const [du,dv,w,d] of sides){if(r()<.15)continue;const p=toW(cu+du,cv+dv);const b={x:p.x,y:p.y,w,d,a:ang,kind:r()<.25?'shop':'flat',cap:Math.round(w*d/40)};buildings.push(b);}
  }else{
   /* Houses along the block's edges, gardens behind. */
   const per=g.kind==='village'?3:5;
   for(let side=0;side<4;side++){
    for(let k=0;k<per;k++){
     if(r()<.22)continue;
     const along=-inner/2+inner*(k+.5)/per,w=7+r()*4,d=6+r()*3;
     const du=side===0?along:side===1?along:side===2?-edge+5:edge-5,dv=side===0?-edge+5:side===1?edge-5:along;
     const p=toW(cu+du,cv+dv);
     buildings.push({x:p.x,y:p.y,w:side<2?w:d,d:side<2?d:w,a:ang,kind:r()<.07?'shop':'house',cap:4});
    }
   }
  }
  if(r()<(g.kind==='city'?.03:.06)&&dc<R*.7){const b=buildings[buildings.length-1];if(b){b.kind='school';b.w*=1.6;b.d*=1.4;}}
  if(r()<.015&&dc<R*.4){const b=buildings[buildings.length-1];if(b){b.kind='church';b.w=12;b.d=24;}}
 }
 for(let i=0;i<buildings.length;i++){const b     =buildings[i];b.i=i;b.seed=W.hash2(t,i,0x77);if(b.kind==='house'||b.kind==='flat')homes.push(i);else if(b.kind==='shop')shops.push(i);else if(b.kind==='school')schools.push(i);}
 if(!schools.length&&buildings.length){const b     =buildings[Math.floor(buildings.length/2)];b.kind='school';schools.push(b.i);}
 if(!shops.length&&buildings.length>3){const b     =buildings[3];b.kind='shop';shops.push(b.i);}
 /* The works, each in its compound. */
 const compounds=facilities.map((f     ,k     )=>{
  const rr=W.rng(war.seed^(f.id.length*131+k));
  const sheds=[];for(let s=0;s<3+Math.floor(rr()*3);s++)sheds.push({du:(rr()-.5)*90,dv:(rr()-.5)*50,w:24+rr()*36,d:14+rr()*16});
  const stacks=['steelworks','chemworks','cementworks','refinery','arms'].includes(f.kind)?1+Math.floor(rr()*3):0;
  const chim=[];for(let s=0;s<stacks;s++)chim.push({du:(rr()-.5)*70,dv:(rr()-.5)*40});
  const tanks=f.kind==='refinery'?[{du:-35,dv:22},{du:-15,dv:22},{du:5,dv:22}]:[];
  return{f,x:f.x,y:f.y,w:150,d:95,a:ang,sheds,chim,tanks};
 });
 L={t,ang,ca,sa,block,streets,buildings,homes,shops,schools,parks,compounds,toW,R};
 LAYOUTS.set(key,L);if(LAYOUTS.size>60)LAYOUTS.delete(LAYOUTS.keys().next().value);
 return L;
}
W.townLayout=layoutOf;

/* ---- a person's day ---------------------------------------------------------------------------------- */

/* Where the shift puts him at this minute of the day: 'home', 'work', or on the way between them (0..1
   of the way from home to work, or back). */
const SHIFTS     ={
 day:{out:6*60+20,in:7*60,off:15*60,back:15*60+40},
 evening:{out:14*60+20,in:15*60,off:23*60,back:23*60+40},
 night:{out:22*60+20,in:23*60,off:7*60,back:7*60+40},
 land:{out:5*60+30,in:6*60,off:18*60+30,back:19*60+10},
 school:{out:7*60+35,in:8*60,off:14*60,back:14*60+25},
 none:null
};
function phaseOf(shift     ,m     ,jitter     ){
 const S=SHIFTS[shift];if(!S)return{at:'home'};
 const j=jitter*16-8;
 const t=(m-j+1440)%1440;
 const inR=(a     ,b     )=>a<=b?t>=a&&t<b:t>=a||t<b;
 if(inR(S.out,S.in))return{at:'going',k:((t-S.out+1440)%1440)/((S.in-S.out+1440)%1440||1)};
 if(inR(S.in,S.off))return{at:'work'};
 if(inR(S.off,S.back))return{at:'coming',k:((t-S.off+1440)%1440)/((S.back-S.off+1440)%1440||1)};
 return{at:'home'};
}
const JOBCOL={works:'#e8b24f',land:'#9ed06a',town:'#7fc2e8',school:'#f2f2f2',home:'#c8b7a6',old:'#a8a8a8',fire:'#ff6a4a'};
function colourOf(c     ){
 if(c.place==='facility'||c.place==='site')return JOBCOL.works;
 if(c.job==='farmer')return JOBCOL.land;
 if(c.job==='pupil'||c.job==='teacher')return JOBCOL.school;
 if(c.job==='retired')return JOBCOL.old;
 if(c.job==='fireman')return JOBCOL.fire;
 if(c.place==='town')return JOBCOL.town;
 return JOBCOL.home;
}
/* The people of a town drawn: a sample of them, the same ones every time, each where he is now. */
const SAMPLE=new Map();
function sampleOf(war     ,t     ,n     ){
 const key=war.seed+':'+t+':'+n+':'+Math.floor(war.time/1440);
 let s=SAMPLE.get(key);if(s)return s;
 const pop=W.townPop(war,t);
 s=[];for(let k=0;k<n;k++){const i=Math.floor((k+.5)*pop/n);s.push(W.citizen(war,t,i));}
 SAMPLE.set(key,s);if(SAMPLE.size>40)SAMPLE.delete(SAMPLE.keys().next().value);
 return s;
}
function inside(b     ,seed     ){const u=((seed*9301+49297)%233280)/233280-.5,v=((seed*49297+9301)%233280)/233280-.5;
 const ca=Math.cos(b.a||0),sa=Math.sin(b.a||0),du=u*b.w*.7,dv=v*b.d*.7;return{x:b.x+du*ca-dv*sa,y:b.y+du*sa+dv*ca};}

function placeOf(war     ,L     ,c     ,m     ,map     ){
 const T=war.towns[L.t];
 const homeB=L.buildings[L.homes[c.home%Math.max(1,L.homes.length)]]||L.buildings[0];
 if(!homeB)return null;
 const hp=inside(homeB,c.home);
 let workP=null;
 if(c.place==='facility'){const C=L.compounds.find((k     )=>k.f.id===c.ref);if(C)workP=inside({x:C.x,y:C.y,w:C.w,d:C.d,a:C.a},c.home+3);}
 else if(c.place==='site'){const s=map.sites[c.ref];if(s)workP={x:s.x+((c.home%61)-30),y:s.y+((c.home%47)-23)};}
 else if(c.job==='farmer'){const a=(c.home%360)*Math.PI/180,g=map.towns[L.t],d=g.radius+120+(c.home%700);workP={x:g.x+Math.cos(a)*d,y:g.y+Math.sin(a)*d};}
 else if(c.job==='pupil'||c.job==='teacher'){const b=L.buildings[L.schools[c.home%Math.max(1,L.schools.length)]];if(b)workP=inside(b,c.home);}
 else if(c.place==='town'){const b=L.buildings[L.shops[c.home%Math.max(1,L.shops.length)]];if(b)workP=inside(b,c.home);}
 /* The fighting: everybody who can is in the cellars. */
 const shelter=T.besieged&&W.hash2(c.index,Math.floor(war.time/240),3)<.5||T._fightNow;
 let shift=c.shift;
 if(c.job==='retired'||c.job==='at home'||c.job==='child'){
  /* An errand or two a day: the shops, the square. */
  const h=Math.floor(m/60);const out=(c.home%9)+8;
  if(!shelter&&h===out&&L.shops.length){const b=L.buildings[L.shops[c.home%L.shops.length]];const k=(m%60)/60;const sp=inside(b,c.home+7);
   return{x:hp.x+(sp.x-hp.x)*Math.sin(k*Math.PI),y:hp.y+(sp.y-hp.y)*Math.sin(k*Math.PI),moving:true};}
  return{...hp,home:true};
 }
 if(!workP||shelter)return{...hp,home:true};
 const ph=phaseOf(shift,m,(c.home%997)/997);
 if(ph.at==='home')return{...hp,home:true};
 if(ph.at==='work')return{...workP,work:true};
 /* On the street grid: along one axis and then the other. */
 const k     =ph.at==='going'?ph.k:1-ph.k ;
 const ax=L.ca,ay=L.sa;
 const du=(workP.x-hp.x)*ax+(workP.y-hp.y)*ay,dv=-(workP.x-hp.x)*ay+(workP.y-hp.y)*ax;
 const tot=Math.abs(du)+Math.abs(dv)||1,s=k*tot;
 let u=0,v=0;if(s<=Math.abs(du))u=Math.sign(du)*s;else{u=du;v=Math.sign(dv)*(s-Math.abs(du));}
 return{x:hp.x+u*ax-v*ay,y:hp.y+u*ay+v*ax,moving:true};
}

/* ---- drawing ------------------------------------------------------------------------------------------- */

const ROOF     ={house:['#b9876a','#a77a62','#c49478','#9b6c58'],flat:['#8f9497','#9aa0a2','#848a8d'],shop:['#c8b48a'],school:['#d6c58d'],church:['#b7aa94']};
function poly(ctx     ,b     ,toS     ,s     ,scale     ){
 const ca=Math.cos(b.a||0),sa=Math.sin(b.a||0),hw=b.w/2,hd=b.d/2;
 const pts=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([u,v])=>toS(b.x+u*ca-v*sa,b.y+u*sa+v*ca,s));
 ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();
}
function drawTown(ctx     ,s     ,war     ,toS     ,view     ,t     ){
 const map=W.mapOf(war),g=map.towns[t],T=war.towns[t],L=layoutOf(war,t),sc=view.scale;
 const now=performance.now();
 const m=minuteOfDay(war);
 const night=m<5*60||m>=21*60,dusk=!night&&(m<6*60+30||m>=19*60+30);
 T._fightNow=war.engagements.some((e     )=>!e.done&&Math.hypot(e.x-g.x,e.y-g.y)<g.radius+120);
 /* The ground of the town. */
 const c0=toS(g.x,g.y,s);
 ctx.fillStyle=night?'rgba(40,44,50,.55)':'rgba(205,198,182,.55)';ctx.beginPath();ctx.arc(c0.x,c0.y,g.radius*sc,0,7);ctx.fill();
 /* Streets. */
 ctx.lineCap='butt';
 for(const [x1,y1,x2,y2,w] of L.streets){const a=toS(x1,y1,s),b=toS(x2,y2,s);ctx.strokeStyle=night?'#4a4d52':'#d8d2c4';ctx.lineWidth=Math.max(1,(w>1?11:7)*sc);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
 /* Parks and squares. */
 for(const p of L.parks){ctx.fillStyle=p.kind==='square'?(night?'#5a5752':'#cfc6b2'):(night?'#2f4030':'#8fae7a');poly(ctx,{x:p.x,y:p.y,w:p.s,d:p.s,a:L.ang},toS,s,sc);ctx.fill();
  if(p.kind==='park'&&sc>.25){ctx.fillStyle=night?'#22301f':'#6f9460';for(let k=0;k<5;k++){const q=toS(p.x+((k*37)%30-15),p.y+((k*53)%30-15),s);ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1.5,4*sc),0,7);ctx.fill();}}}
 /* Houses, flats, shops; what the fighting has left of them. */
 for(const b of L.buildings){
  const ruined=b.seed<T.damage*.9,burning=ruined&&b.seed<T.damage*.25&&(T._fightNow||war.time-(T.lastFled||-1e9)<720);
  if(ruined){ctx.fillStyle=night?'#2c2b29':'#77736b';poly(ctx,b,toS,s,sc);ctx.fill();
   if(sc>.3){ctx.fillStyle=night?'#3a3836':'#8b867c';for(let k=0;k<3;k++){const q=inside(b,b.i*7+k);const p=toS(q.x,q.y,s);ctx.fillRect(p.x-1.5,p.y-1.5,3,3);}}
   if(burning){const f=.5+.5*Math.sin(now/90+b.i);const p=toS(b.x,b.y,s);const gr=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,Math.max(4,b.w*sc*.9));gr.addColorStop(0,'rgba(255,190,90,'+(.75*f).toFixed(2)+')');gr.addColorStop(1,'rgba(255,90,30,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(4,b.w*sc*.9),0,7);ctx.fill();}
   continue;}
  const roofs=ROOF[b.kind]||ROOF.house;
  ctx.fillStyle=roofs[Math.floor(b.seed*roofs.length)%roofs.length];
  if(night)ctx.fillStyle='#3d3a38';
  poly(ctx,b,toS,s,sc);ctx.fill();
  if(sc>.35){ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=1;ctx.stroke();}
  /* A light in the window after dark, where somebody is home and the blackout is not kept. */
  if((night||dusk)&&sc>.2&&b.seed>.25&&!T.besieged){const p=toS(b.x,b.y,s);ctx.fillStyle='rgba(255,214,130,'+(night?.85:.5)+')';ctx.fillRect(p.x-1,p.y-1,Math.max(2,2.2*sc*3),Math.max(2,2*sc*3));}
  if(b.kind==='church'&&sc>.3){const p=toS(b.x,b.y,s);ctx.fillStyle='#e9e3d4';ctx.font='bold '+Math.max(8,10*sc*2)+'px Arial';ctx.textAlign='center';ctx.fillText('✝',p.x,p.y+3);}
 }
 /* The works. */
 for(const C of L.compounds){
  const f=C.f,crew=W.crewAt?W.crewAt(war,f):0;
  ctx.fillStyle=night?'#2c3034':'#a9a59a';poly(ctx,{x:C.x,y:C.y,w:C.w,d:C.d,a:C.a},toS,s,sc);ctx.fill();
  ctx.strokeStyle=night?'#555':'#6b675e';ctx.setLineDash([3,3]);ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);
  for(const sh of C.sheds){const p=L.toW(0,0);void p;const ca=Math.cos(C.a),sa=Math.sin(C.a);
   const b={x:C.x+sh.du*ca-sh.dv*sa,y:C.y+sh.du*sa+sh.dv*ca,w:sh.w,d:sh.d,a:C.a};ctx.fillStyle=f.hp<40?'#5d5a55':night?'#3b3f44':'#7b8187';poly(ctx,b,toS,s,sc);ctx.fill();
   if(night&&crew>0){const q=toS(b.x,b.y,s);ctx.fillStyle='rgba(255,200,120,.5)';ctx.fillRect(q.x-2,q.y-1,4,2);}}
  for(const tk of C.tanks){const ca=Math.cos(C.a),sa=Math.sin(C.a),q=toS(C.x+tk.du*ca-tk.dv*sa,C.y+tk.du*sa+tk.dv*ca,s);ctx.fillStyle='#b9b3a6';ctx.beginPath();ctx.arc(q.x,q.y,Math.max(2,7*sc),0,7);ctx.fill();ctx.strokeStyle='#666';ctx.stroke();}
  for(const ch of C.chim){const ca=Math.cos(C.a),sa=Math.sin(C.a),wx=C.x+ch.du*ca-ch.dv*sa,wy=C.y+ch.du*sa+ch.dv*ca,q=toS(wx,wy,s);
   ctx.fillStyle='#3d3b39';ctx.beginPath();ctx.arc(q.x,q.y,Math.max(1.5,3.5*sc),0,7);ctx.fill();
   /* Smoke when it is working: drifting with the time. */
   if(crew>.05&&f.hp>20){for(let k=0;k<6;k++){const age=((now/1000*.6+k/6+ch.du*.01)%1);const px=q.x+age*30*sc*4+Math.sin(age*6+k)*3,py=q.y-age*26*sc*4;
    ctx.fillStyle='rgba('+(night?'90,90,95':'120,118,112')+','+(.38*(1-age)*Math.min(1,crew)).toFixed(2)+')';ctx.beginPath();ctx.arc(px,py,Math.max(2,(3+age*12)*sc*2),0,7);ctx.fill();}}}
  if(sc>.18){const q=toS(C.x,C.y+C.d/2+12,s);ctx.font='bold '+Math.max(9,Math.min(13,9*sc*3))+'px Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.textAlign='center';ctx.fillStyle='#000a';ctx.fillText(f.label,q.x+1,q.y+1);ctx.fillStyle='#fff';ctx.fillText(f.label+(crew>0?'':' — idle'),q.x,q.y);}
 }
 /* The people. */
 if(sc>=.22){
  const n=Math.min(T.pop,sc>.8?900:sc>.4?600:350);
  const sample=sampleOf(war,t,Math.max(40,Math.round(n)));
  const share=clamp(T.pop/Math.max(1,T.homes||T.pop),0,1);
  const r=Math.max(1.1,Math.min(3.2,1.4*sc*2));
  for(const c of sample){
   if(c.fate&&(c.fate[0]==='K'||c.fate[0]==='F'||c.fate[0]==='D'||c.fate[0]==='S'))continue;
   if(W.hash2(c.index,t,11)>share)continue;
   const p     =placeOf(war,L,c,m,map);if(!p)continue;
   if(p.home&&(night||!p.moving&&W.hash2(c.index,3,t)<.85))continue;     // indoors
   const q=toS(p.x,p.y,s);
   if(q.x<-10||q.y<-10||q.x>s.w+10||q.y>s.h+10)continue;
   ctx.fillStyle=colourOf(c);
   if(sc>.9){ctx.beginPath();ctx.arc(q.x,q.y-r*1.2,r*.7,0,7);ctx.fill();ctx.fillRect(q.x-r*.5,q.y-r*.6,r,r*1.6);}
   else{ctx.beginPath();ctx.arc(q.x,q.y,r,0,7);ctx.fill();}
  }
 }
 /* The town's name, its people and its state, when the map is in close. */
 const label=toS(g.x,g.y-g.radius-30,s);
 ctx.font='bold 13px Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.textAlign='center';ctx.fillStyle='#000b';
 const status=(T.besieged?'BESIEGED · ':'')+(T.occupied?'OCCUPIED · ':'')+(T.strike>0?'ON STRIKE · ':'')+(T.pop||0).toLocaleString('en')+' people · food '+Math.floor(T.food||0)+' days';
 ctx.fillText(g.name,label.x+1,label.y+1);ctx.fillStyle='#fff';ctx.fillText(g.name,label.x,label.y);
 ctx.font='10px Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.fillStyle='#000b';ctx.fillText(status,label.x+1,label.y+15);ctx.fillStyle=T.besieged||T.food<3?'#ffb08a':'#e6eef0';ctx.fillText(status,label.x,label.y+14);
}

/* ---- the headquarters ------------------------------------------------------------------------------------ */

function drawHQ(ctx     ,s     ,war     ,toS     ,view     ,H     ){
 const sc=view.scale,now=performance.now(),m=minuteOfDay(war),night=m<5*60||m>=21*60;
 const team=H.team,col=team?'#c2614f':'#4f8fb5';
 /* The wire round it. */
 const c=toS(H.x,H.y,s);
 ctx.strokeStyle=H.lost?'#888':col;ctx.lineWidth=1.4;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(c.x,c.y,W.HOME.hqRadius*sc,0,7);ctx.stroke();ctx.setLineDash([]);
 for(const k in H.buildings){
  const B=H.buildings[k],p=toS(B.x,B.y,s);
  const w=B.w*sc,d=B.d*sc;
  if(k==='training'){
   /* The square and the range. */
   ctx.fillStyle=night?'#3a3b36':'#c9c2a8';ctx.fillRect(p.x-w/2,p.y-d/2,w,d*.45);
   ctx.fillStyle=night?'#2f3a2c':'#9fb07f';ctx.fillRect(p.x-w/2,p.y,w,d*.5);
   const R=war.recruits&&war.recruits[team]||[];
   if(sc>.25&&!night&&R.length){
    /* Recruits drilling: a block that marches up and down the square. */
    const n=Math.min(R.length,48),cols=8,march=Math.sin(now/3000)*w*.25;
    ctx.fillStyle='#4d5a3a';
    for(let i=0;i<n;i++){const x=p.x-cols*3+i%cols*6*Math.max(.6,sc*2)+march,y=p.y-d*.32+Math.floor(i/cols)*5*Math.max(.6,sc*2);ctx.beginPath();ctx.arc(x,y,Math.max(1,1.3*sc*2),0,7);ctx.fill();}
    /* The range: a firing line and the targets. */
    const firing=Math.min(10,Math.ceil(R.length/4));
    for(let i=0;i<firing;i++){const x=p.x-w*.4+i*w*.08,y=p.y+d*.4;ctx.fillStyle='#3d4a30';ctx.fillRect(x-1.5,y-1,3,2);
     if((now/180+i*1.7)%6<.6){ctx.fillStyle='#ffe090';ctx.beginPath();ctx.arc(x,y-4,2,0,7);ctx.fill();}
     ctx.fillStyle='#e8e2cc';ctx.fillRect(x-1,p.y+d*.05,2,4);}
   }
  }else{
   ctx.fillStyle=B.hp<30?'#555':night?'#3b3f44':k==='command'?'#7d8a8f':'#9a9e95';
   ctx.fillRect(p.x-w/2,p.y-d/2,w,d);ctx.strokeStyle='#222c';ctx.lineWidth=1;ctx.strokeRect(p.x-w/2,p.y-d/2,w,d);
   if(k==='signals'&&sc>.2){ctx.strokeStyle='#ddd';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x,p.y-26*sc*2);ctx.stroke();}
   if(k==='workshop'){
    /* Vehicles in for repair, and lorries in rows. */
    const jobs=H.workshop||[];
    for(let i=0;i<Math.min(6,jobs.length);i++){ctx.fillStyle='#4b5040';ctx.fillRect(p.x-w*.4+i*w*.14,p.y-d*.2,w*.1,d*.35);}
    for(let i=0;i<5;i++){ctx.fillStyle='#5f6650';ctx.fillRect(p.x-w*.45+i*w*.18,p.y+d*.25,w*.12,d*.15);}
   }
  }
  if(sc>.2){ctx.font='bold 10px Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.textAlign='center';ctx.fillStyle='#000a';ctx.fillText(B.label,p.x+1,p.y-d/2-4+1);ctx.fillStyle='#fff';ctx.fillText(B.label+(B.hp<100?' '+Math.round(B.hp)+'%':''),p.x,p.y-d/2-4);}
 }
 /* People at work: the staff between the buildings, sentries on the wire. */
 if(sc>.3){
  const B=H.buildings;
  const walk=(a     ,b     ,k     )=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});
  const routes=[[B.command,B.signals],[B.command,B.research],[B.barracks,B.stores],[B.command,B.workshop]];
  ctx.fillStyle='#d9e2e6';
  routes.forEach((rt,i)=>{const k=(Math.sin(now/4000+i*1.3)+1)/2;const q=walk(rt[0],rt[1],k);const p=toS(q.x,q.y,s);ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.2,1.5*sc*2),0,7);ctx.fill();});
  for(let i=0;i<6;i++){const a=now/24000*Math.PI*2*(i%2?1:-1)+i;const q={x:H.x+Math.cos(a)*W.HOME.hqRadius,y:H.y+Math.sin(a)*W.HOME.hqRadius};const p=toS(q.x,q.y,s);ctx.fillStyle=col;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(1.3,1.6*sc*2),0,7);ctx.fill();}
 }
 const lp=toS(H.x,H.y-W.HOME.hqRadius-40,s);
 ctx.font='bold 13px Inter,"Segoe UI",system-ui,Arial,sans-serif';ctx.textAlign='center';ctx.fillStyle='#000b';ctx.fillText('HQ · '+W.TEAMS[team].name+(H.lost?' (OVERRUN)':''),lp.x+1,lp.y+1);ctx.fillStyle=col;ctx.fillText('HQ · '+W.TEAMS[team].name+(H.lost?' (OVERRUN)':''),lp.x,lp.y);
}

/* ---- the layers ---------------------------------------------------------------------------------------- */

UI.hooks.under.push((ctx     ,s     ,war     ,toS     ,view     )=>{
 if(!war.home)return;
 const map=W.mapOf(war),sc=view.scale;
 const inView=(x     ,y     ,r     )=>{const p=toS(x,y,s);return p.x>-r*sc-50&&p.y>-r*sc-50&&p.x<s.w+r*sc+50&&p.y<s.h+r*sc+50;};
 if(sc>=.12){
  for(const g of map.towns)if(inView(g.x,g.y,g.radius))drawTown(ctx,s,war,toS,view,g.id);
  for(const H of war.hq||[])if(inView(H.x,H.y,W.HOME.hqRadius))drawHQ(ctx,s,war,toS,view,H);
 }
});
window.CinderWarCity={layoutOf,placeOf,minuteOfDay,drawTown,drawHQ};
})();
