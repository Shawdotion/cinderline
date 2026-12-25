/* GENERATED from src/sand-panels.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The sand table's panels (7.406): the bar along the top, the tools and their trays down the left, what is chosen on the
   right, what a click does along the bottom, the shelf a map is begun from, and the box that finds anything by its name.

   Every field is one row of a table: what it is called, how it is read off a thing and how it is put back. So one thing
   chosen or forty, the same panel shows them, and a change goes to all of them in one step that can be undone. TAB puts
   the whole of it out of sight. */
(function(){
'use strict';
const WN     =window,S=WN.CinderSim&&WN.CinderSim.Simulation,T=WN.CinderSandTable,M=WN.CinderMaps;if(!S||!T||!M)return;
const {el,clamp}=T,PI=Math.PI,X=T.tools;
const ui=(tag        ,id        )=>{const n=el(tag);n.id=id;n.classList.add('st-ui');return n;};
const btn=(text        ,f     ,cls         ,title         )=>{const b=el('button','st-b'+(cls?' '+cls:''),text)                     ;b.type='button';if(title)b.title=title;b.onclick=(e     )=>{b.blur();f(e);};return b;};

/* ---- pictures of the tools, drawn as lines ---------------------------------------------------------------------------------- */
const IC     ={
 select:'M5 3.5l5.2 15.6 2.5-6.5 6.6-2.4z',wall:'M3 7h18v10H3zM3 12h18M8 7v5M15 7v5M11.5 12v5M18 12v5',house:'M3.5 11L12 4.5 20.5 11M5.5 9.7V19.5h13V9.7M10 19.5v-5h4v5',
 thing:'M4 8.2l8-4 8 4v8L12 20.2l-8-4zM4 8.2l8 4 8-4M12 12.2v8',land:'M2.5 18.5l6-9 4 5.5 3-4 6 7.5z',tree:'M12 21v-6M12 3.2l5 6.4h-2.6l3.6 5H6l3.6-5H7z',men:'M12 11.2a3.4 3.4 0 100-6.8 3.4 3.4 0 000 6.8zM5.5 20c.4-4.3 3-6.4 6.500-6.400s6.100 2.100 6.500 6.400zM7.600 7.300c.2-3.600 8.600-3.600 8.800 0',
 wire:'M2.500 9.500c4-4.500 6 9 9.500 4.500s6-9 9.500-4.500M6 6.500l2 6M8.500 6.500l-3 5.500M16 12l2 6M18.500 12l-3 5.500',flag:'M6 21V4M6 4.500h11l-2.500 3.700 2.500 3.800H6',piece:'M4 4h7v7H4zM13 13h7v7h-7zM15 4h5v5h-5zM4 15h5v5H4z',
 rubber:'M8.500 19.500l-5-5 10-10 7 7-8 8zM8.500 9.500l7 7M8 19.500h12',tape:'M3 15.500L15.500 3 21 8.500 8.500 21zM7 12l2 2M10 9l3 3M13 6l2 2',eye:'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
 roof:'M3.500 11.500L12 4.500l8.500 7M6 10v2.500M18 10v2.500M5 19.500h14M5 16v3.500M19 16v3.500',sun:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2.500v2.200M12 19.300v2.200M2.500 12h2.200M19.300 12h2.200M5.300 5.300l1.500 1.500M17.200 17.200l1.500 1.500M18.700 5.300l-1.500 1.500M6.800 17.200l-1.500 1.500',undo:'M8.500 6L4 10.500 8.500 15M4.500 10.500H14a5 5 0 010 10h-3',redo:'M15.500 6l4.500 4.500-4.500 4.500M19.500 10.500H10a5 5 0 000 10h3',maps:'M4 6h16M4 12h16M4 18h16',cube:'M12 3.500l7.500 4.200v8.600L12 20.500l-7.500-4.200V7.700zM4.500 7.700L12 12l7.500-4.300M12 12v8.500',plan:'M4 4h16v16H4zM4 10h8v10M12 4v3M16 10h4',
 walk:'M13 5.500a1.700 1.700 0 100-3.400 1.700 1.700 0 000 3.400zM9 21l2.500-6.500L9.500 12l1-5 3.500 1.500 1.500 2.500 2.500 1M11.500 14.500l3 2.500.5 4M10.500 7L7.500 9v3',grid:'M4 4h16v16H4zM9.300 4v16M14.700 4v16M4 9.300h16M4 14.700h16',fit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',find:'M10.500 17a6.500 6.500 0 100-13 6.500 6.500 0 000 13zM15.500 15.500L21 21',fold:'M4 5h16v14H4zM15 5v14'};
const icon=(k        )=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+IC[k]+'"/></svg>';
const ibtn=(k        ,f     ,title        ,cls         )=>{const b=btn('',f,cls,title);b.innerHTML=icon(k);b.setAttribute('aria-label',title);return b;};

/* (Quarters 7.424) a tree's name: its own where it has one (arena-tree.ts), else its kind's */
const treeName=(k        )=>S.arenaTree&&S.arenaTree.dims[k]?S.arenaTree.dims[k].label:k[0].toUpperCase()+k.slice(1);

/* ---- the picture on a tile: the thing itself where its picture has been taken (assets/sand), else a drawing of it ---------------- */
let sheet     =null;
fetch('assets/sand/things.json').then(r=>r.ok?r.json():null).then(j=>{if(!j)return;sheet=j;tray();}).catch(()=>{});
/* the ready maps as they look, by name (tools/gallery/page/sand-tiles.js takes both) */
let views     =null;
fetch('assets/sand/samples.json').then(r=>r.ok?r.json():null).then(j=>{views=j;if(j&&shelf&&shelf.classList.contains('on')&&!shelf.scrollTop)openShelf();}).catch(()=>{});   // (the shelf is the first thing shown: it has its pictures as soon as they are here)
const viewOf=(name        ,plan     )=>{const a=views&&views.at[name];if(!a)return plan;const d=el('div','pic');d.style.backgroundImage='url(assets/sand/'+views.file+')';d.style.backgroundSize=views.nx*100+'% '+views.ny*100+'%';d.style.backgroundPosition=(views.nx>1?a[0]/(views.nx-1)*100:0)+'% '+(views.ny>1?a[1]/(views.ny-1)*100:0)+'%';plan.className='plan';d.append(plan);return d;};
const MAT     ={concrete:'#b9bdb8',steel:'#7f8d98',wood:'#a98a5c',sand:'#c4b183',brick:'#a8705a',stone:'#9c978b',hedge:'#5f8a4e',frame:'#d2cdbf'};
const shade=(c        ,k        )=>{const n=parseInt(c.slice(1),16),f=(v        )=>clamp(Math.round(v*k),0,255);return'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';};
/* a box as it looks from above one corner, to scale in the tile */
function cube(g     ,w        ,d        ,h        ,c        ,cx        ,cy        ,k        ,z         ){const a=.86,b=.5,p=(x        ,y        ,q        )=>[cx+(x-y)*a*k,cy+(x+y)*b*k-(q+(z||0))*k],f=(l            ,s        )=>{g.fillStyle=s;g.beginPath();l.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();};
 const x=w/2,y=d/2;f([p(-x,y,0),p(x,y,0),p(x,y,h),p(-x,y,h)],shade(c,.72));f([p(x,-y,0),p(x,y,0),p(x,y,h),p(x,-y,h)],shade(c,.52));f([p(-x,-y,h),p(x,-y,h),p(x,y,h),p(-x,y,h)],shade(c,1.05));}
const DRAW     ={
 stuff(g     ,k        ){const D=S.mapStuff[k],c=D.look&&D.tint||MAT[D.material]||'#999',h=Math.min(D.h,2.8),s=46/6.2;cube(g,5,Math.max(.25,Math.min(D.th,1.6)),h,c,36,33,s);},
 prop(g     ,k        ){const D=S.mapProps[k],c=MAT[D.material]||'#999',m=Math.max(D.w*.86+D.d*.86,(D.w+D.d)*.5+D.h);cube(g,D.w,D.d,D.h,c,36,44-(D.w+D.d)*.25*(36/m),Math.min(36/m,17));},
 vehicle(g     ,k        ){const c=S.vehicleClasses[k],s=38/Math.max(6,(c.w+c.d)*.86);cube(g,c.w,c.d,c.h*.62,'#7e8763',36,30,s,.2);if(!c.noTurret||c.lorry)cube(g,c.w*.34,c.d*.7,c.h*.36,'#8b9470',c.lorry?36+c.w*.28*s*.86:36,c.lorry?30+c.w*.28*s*.5:30,s,.2+c.h*.62);},
 house(g     ,k        ){const big=k==='factory'||k==='warehouse'||k==='station',s=big?1.75:2.6,w=big?14:9,d=big?9:7,h=k==='church'?8:k==='apartment'||k==='office'?8:big?6:3.4;cube(g,w,d,h,'#b98d74',36,34,s);cube(g,w+.6,d+.6,.5,'#5d6166',36,34,s,h);},
 tree(g     ,k        ){const cone=k==='conifer',c=k==='dead'?'#8b7c68':k==='birch'?'#9bb560':k==='palm'?'#6fa257':k==='scrub'?'#84895a':cone?'#3f6a48':'#5d8a45';g.fillStyle='#6b5540';g.fillRect(34.500,26,3,16);g.fillStyle=c;if(cone){for(let i=0;i<3;i++){g.beginPath();g.moveTo(36,4+i*8);g.lineTo(24-i*2,19+i*8);g.lineTo(48+i*2,19+i*8);g.fill();}}else if(k==='dead'){g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.moveTo(36,30);g.lineTo(27,12);g.moveTo(36,24);g.lineTo(45,9);g.moveTo(36,28);g.lineTo(36,8);g.stroke();}else{for(const [x,y,r] of [[36,17,12],[28,21,8],[44,21,8]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();}}},
 who(g     ,k        ){const i=S.mapItem({t:'men',x:0,y:0,yaw:0,side:0,who:k,form:'line',gap:2}),n=Math.min(i.n,8),side=X.men.how.side,c=side?'#ff6a5e':'#5b9bff';for(let j=0;j<n;j++){const x=36+(n===1?0:(j%4-(Math.min(n,4)-1)/2)*14),y=n>4?16+Math.floor(j/4)*15:23,r=S.mapRoles(i)[j];g.fillStyle=c;g.beginPath();g.arc(x,y,4.600,0,7);g.fill();g.strokeStyle='#dfe6ea';g.lineWidth=r==='MG'?2.600:r==='SNIPER'||r==='MARKSMAN'?1.200:1.700;g.beginPath();g.moveTo(x+2,y-1);g.lineTo(x+(r==='SNIPER'?13:r==='PISTOL'?7:r==='MG'?12:10),y-3);g.stroke();if(r==='MEDIC'){g.fillStyle='#fff';g.fillRect(x-1,y-3,2,6);g.fillRect(x-3,y-1,6,2);}if(r==='AT'){g.lineWidth=3.400;g.beginPath();g.moveTo(x-6,y-5);g.lineTo(x+9,y-7);g.stroke();}}},
 laid(g     ,k        ){g.fillStyle=T.laid[k][1];g.fillRect(0,0,72,46);g.fillStyle='rgba(0,0,0,.10)';for(let i=0;i<46;i++){const a=i*7.300%72,b=i*17.700%46;g.fillRect(a,b,k==='setts'||k==='flags'||k==='slabs'?9:2,k==='plough'?1:1.500);}},
 brush(g     ,k        ){g.strokeStyle='#cbb489';g.fillStyle='#6d5f47';g.lineWidth=2;g.beginPath();g.moveTo(0,46);const f     ={raise:(x        )=>34-20*Math.exp(-(((x-36)/13)**2)),lower:(x        )=>18+18*Math.exp(-(((x-36)/13)**2)),smooth:(x        )=>28-6*Math.sin(x/12),flat:(x        )=>x<20?34-(20-x)*.300:x>52?22+(x-52)*.4:24,rough:(x        )=>27+7*Math.sin(x*.55)*Math.cos(x*.23),clear:()=>30,ramp:(x        )=>x<16?36:x>56?14:36-(x-16)*.55}[k];for(let x=0;x<=72;x+=2)g.lineTo(x,f(x));g.lineTo(72,46);g.fill();g.beginPath();for(let x=0;x<=72;x+=2)x?g.lineTo(x,f(x)):g.moveTo(x,f(x));g.stroke();},
 hole(g     ,k        ){const H=T.holes[k],s=13,x=36-H.w*s/2,lo=H.sill||0,hi=H.head||H.top||2.600;g.fillStyle='#aab3b6';g.fillRect(4,8,64,34);g.fillStyle=H.glass?'#7fc0e0':'#22282d';const w=Math.min(H.w*s,54);g.fillRect(36-w/2,42-hi*s,w,(hi-lo)*s);if(H.how==='door'){g.strokeStyle='#a98a5c';g.lineWidth=2;g.strokeRect(36-w/2,42-hi*s,w,hi*s);}void x;},
 line(g     ,k        ){const c     ={asphalt:'#55595d',setts:'#7f7a74',gravel:'#a29c90',concrete:'#9b9c98',dirt:'#8a6d4b',track:'#8a6d4b',river:'#4b93b8',trench:'#4b3d2c',wire:'#c5ccd1',tape:'#e3e7ea'};g.strokeStyle=c[k]||'#888';g.lineWidth=k==='wire'?1.500:k==='trench'?8:k==='river'?15:12;g.lineCap='butt';g.beginPath();g.moveTo(-4,38);g.bezierCurveTo(20,38,24,10,76,12);g.stroke();if(k==='asphalt'){g.setLineDash([6,5]);g.strokeStyle='#e8e4d8';g.lineWidth=1.200;g.stroke();g.setLineDash([]);}if(k==='wire'){for(let i=0;i<9;i++){const t=i/8,x=-4+80*t,y=38-26*t*t*(3-2*t);g.beginPath();g.arc(x,y,6,0,7);g.stroke();}}},
 round(g     ,k        ){const G=(c0        ,c1        ,r        )=>{const q=g.createRadialGradient(36,23,1,36,23,r);q.addColorStop(0,c0);q.addColorStop(1,c1);g.fillStyle=q;g.beginPath();g.ellipse(36,23,r,r*.62,0,0,7);g.fill();};if(k==='hill'){G('#b9a271','#6d5f4700',30);g.strokeStyle='#d9c08a';for(const r of [26,18,10]){g.beginPath();g.ellipse(36,23,r,r*.62,0,0,7);g.stroke();}}else if(k==='crater'){G('#2a221a','#6d5f47',17);}else if(k==='wood'){for(let i=0;i<13;i++){g.fillStyle=i%3?'#4f7a3d':'#66924c';g.beginPath();g.arc(36+22*Math.cos(i*2.400)*Math.sqrt(i/13),23+15*Math.sin(i*2.400)*Math.sqrt(i/13),6,0,7);g.fill();}}else if(k==='bush')G('#7ba05b','#4f7a3d',12);else G(k==='mud'?'#6b533a':k==='rubble'?'#a7a196':'#6d7f4a','#22282d00',26);},
 box(g     ,k        ){g.lineWidth=2;const c=k==='start'?(X.start.how.side?'#ff6a5e':'#5b9bff'):k==='goal'?'#d8a634':k==='mines'?'#ff5548':k==='plan'?'#a0c8e6':'#c9d1d6';g.strokeStyle=c;g.fillStyle=c+'33';if(k!=='room')g.setLineDash([5,4]);g.fillRect(16,10,40,26);g.strokeRect(16,10,40,26);g.setLineDash([]);if(k==='mines'){g.fillStyle=c;for(let i=0;i<8;i++){g.beginPath();g.arc(22+i*7%32,15+i*11%18,2,0,7);g.fill();}}if(k==='room'){g.clearRect(31,34,9,4);g.lineWidth=3;g.strokeRect(16,10,40,26);g.clearRect(30,33,11,6);}},
 lamp(g     ,k        ){const q=g.createRadialGradient(36,14,1,36,14,24);q.addColorStop(0,'#ffe9a8');q.addColorStop(1,'#ffe9a800');g.fillStyle=q;g.fillRect(0,0,72,46);g.strokeStyle='#8b969e';g.lineWidth=2;g.beginPath();g.moveTo(36,42);g.lineTo(36,k==='room'?0:14);g.stroke();g.fillStyle='#fff6d8';g.fillRect(k==='flood'?29:33,11,k==='flood'?14:6,6);},
 text(g     ){g.fillStyle='#e3e7ea';g.font='700 20px system-ui';g.fillText('Aa',22,31);},
 car(g     ){cube(g,4.400,1.800,.8,'#8d3b36',36,27,8,.300);cube(g,2.200,1.600,.6,'#6b7d88',34,26,8,1.100);},
 thing(g     ,k        ){cube(g,k==='stick'?1.600:.9,k==='stick'?.1:.6,k==='drum'||k==='jerrycan'?.9:.5,k==='ammo'||k==='jerrycan'?'#6b7550':k==='sandbag'?'#c4b183':'#a98a5c',36,30,20);},
 piece(g     ,k        ){const q=T.pieces&&T.pieces[k];if(q)sketch(g,q.items.map((i     )=>S.mapItem(i)).filter(Boolean),72,46,3);}
};
function pic(kind        ,k        ){
 const at=sheet&&sheet.at&&sheet.at[kind+':'+k];
 if(at){const d=el('div','st-pic');d.style.backgroundImage='url(assets/sand/'+sheet.file+')';d.style.backgroundSize=(sheet.nx*100)+'% '+(sheet.ny*100)+'%';d.style.backgroundPosition=(sheet.nx>1?at[0]/(sheet.nx-1)*100:0)+'% '+(sheet.ny>1?at[1]/(sheet.ny-1)*100:0)+'%';return d;}
 const c=document.createElement('canvas'),r=2;c.width=72*r;c.height=46*r;const g     =c.getContext('2d');g.scale(r,r);try{(DRAW[kind]||(()=>{}))(g,k);}catch(e){}return c;}

/* ---- a map in plan, small: for a tile on the shelf ------------------------------------------------------------------------------------ */
function sketch(g     ,items       ,w        ,h        ,pad        ,frame           ){
 const b=frame?{x0:0,y0:0,w:frame[0],d:frame[1]}:T.bounds(items);if(!b)return;const k=Math.min((w-pad*2)/Math.max(1,b.w),(h-pad*2)/Math.max(1,b.d)),ox=w/2-(b.x0+b.w/2)*k,oy=h/2-(b.y0+b.d/2)*k,px=(x        )=>ox+x*k,py=(y        )=>oy+y*k;
 const path=(p            ,c          )=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(px(q[0]),py(q[1])):g.moveTo(px(q[0]),py(q[1])));if(c)g.closePath();};
 if(frame){g.strokeStyle='#5a6a75';g.lineWidth=1.200;g.strokeRect(px(0),py(0),frame[0]*k,frame[1]*k);}
 const Z     ={hill:0,wood:3,road:1,river:1,trench:1,patch:0,crater:1,goal:2,start:2,mines:2,plan:9};
 for(const i of items.slice().sort((a,c)=>(Z[a.t]??5)-(Z[c.t]??5))){const s=T.shape(i);
  if(i.t==='wall'){g.strokeStyle=i.tint||(i.stuff==='brick'?'#b98d74':i.stuff==='barrier'?'#8fa0a8':'#d5dcdf');g.lineWidth=Math.max(1,i.th*k);path(i.p,i.closed);g.stroke();for(const o of i.open||[]){const a=T.along(i,o.s);if(!a)continue;g.strokeStyle=o.how==='window'||o.how==='port'?'#6fb7dd':'#1c2125';g.lineWidth=Math.max(1.400,i.th*k+.6);g.beginPath();g.moveTo(px(a.x-a.ux*o.w/2),py(a.y-a.uy*o.w/2));g.lineTo(px(a.x+a.ux*o.w/2),py(a.y+a.uy*o.w/2));g.stroke();}}
  else if(s.k==='line'){g.strokeStyle=i.t==='river'?'#3f7f9f':i.t==='road'?(i.track?'#75613f':'#5d656b'):i.t==='trench'?'#7a6446':'#9aa6ae';g.lineWidth=Math.max(i.t==='wire'?.8:1.200,i.t==='wire'?0:s.w*k);g.lineJoin='round';path(s.p);g.stroke();}
  else if(i.t==='hill'){g.strokeStyle=i.h>0?'#8f7d5688':'#5b7f9188';g.lineWidth=.8;for(const q of [1,.66,.33]){g.beginPath();g.arc(px(i.x),py(i.y),i.r*q*k,0,7);g.stroke();}}
  else if(i.t==='wood'){g.fillStyle='#4f7a3d99';g.beginPath();g.arc(px(i.x),py(i.y),i.r*k,0,7);g.fill();}
  else if(i.t==='tree'||i.t==='bush'){g.fillStyle='#66924c';g.beginPath();g.arc(px(i.x),py(i.y),Math.max(1,(i.r||2)*k),0,7);g.fill();}
  else if(i.t==='men'){g.fillStyle=T.SIDE[i.side];for(const q of s.p){g.beginPath();g.arc(px(q.x),py(q.y),Math.max(1.300,.5*k),0,7);g.fill();}}
  else if(i.t==='start'||i.t==='goal'||i.t==='mines'){const c=i.t==='start'?T.SIDE[i.side]:i.t==='goal'?'#d8a634':'#ff5548';g.fillStyle=c+'22';g.strokeStyle=c;g.lineWidth=1;path(T.corners(s),true);g.fill();g.stroke();}
  else if(s.k==='box'&&i.t!=='plan'&&i.t!=='gone'){g.fillStyle=i.t==='house'?'#b98d74':i.t==='vehicle'?T.SIDE[i.side]:i.t==='car'?'#8d3b36':i.t==='block'?(i.tint||'#8fa0a8'):'#a98a5c';path(T.corners(s),true);g.fill();}
  else if(s.k==='disc'&&i.t!=='bush'){g.fillStyle='#6d5f4766';g.beginPath();g.arc(px(i.x),py(i.y),i.r*k,0,7);g.fill();}}
}
const tilePlan=(d     )=>{const c=document.createElement('canvas');c.width=360;c.height=225;const g     =c.getContext('2d');g.fillStyle='#1a1f23';g.fillRect(0,0,360,225);const b=d.base,sz=b.how==='open'?[b.w,b.h]:b.how==='floor'?[S.arenaFloors[b.floor].L,S.arenaFloors[b.floor].L*(b.deep||1)]:undefined;try{sketch(g,d.items,360,225,10,sz);}catch(e){}return c;};

/* ---- fields ---------------------------------------------------------------------------------------------------------------------------------- */
const field=(name        ,...c       )=>{const r=el('div','st-f');r.append(el('span','st-l',name));const w=c.length>1?el('div','st-row'):null;if(w){w.style.margin='0';w.append(...c);r.append(w);}else r.append(c[0]);return r;};
const num=(v             ,set                   ,o     )=>{const w=el('div','st-num'),n=el('input')                    ,dp=o.step>=1?0:o.step>=.1?1:2,show=(x        )=>String(+x.toFixed(dp));n.type='number';n.step=String(o.step);n.value=v==null?'':show(v);if(v==null)n.placeholder='mixed';
 if(o.slide!==false){const r=el('input')                    ;r.type='range';r.min=String(o.min);r.max=String(o.slide||o.max);r.step=String(o.step);r.value=String(v==null?o.min:v);r.oninput=()=>{n.value=show(+r.value);set(+r.value);};r.setAttribute('aria-label',o.label||'');w.append(r);n.oninput=()=>{r.value=n.value;};}
 n.onchange=()=>{const x=clamp(+n.value||0,o.min,o.max);n.value=show(x);set(x);};w.append(n);if(o.unit!=null)w.append(el('i','',o.unit));return w;};
const chips=(list       ,v     ,set                )=>{const w=el('div','st-chips');for(const [k,t,cls,title] of list){const b=el('button',(cls||'')+(k===v?' on':''),t)                     ;b.type='button';if(title)b.title=title;b.onclick=()=>{b.blur();set(k);};w.append(b);}return w;};
const pick=(list       ,v     ,set                   )=>{const s=el('select')                     ;if(v===null)s.append(new Option('mixed',''));for(const [k,t] of list)s.append(new Option(t,k));s.value=v==null?'':String(v);s.onchange=()=>{s.blur();set(s.value);};return s;};
const text=(v        ,set                   ,o      )=>{const t=(o&&o.rows?el('textarea'):el('input'))       ;if(!(o&&o.rows))t.type='text';else t.rows=o.rows;t.value=v||'';if(o&&o.hint)t.placeholder=o.hint;t.onchange=()=>set(t.value);return t;};
const TINTS=['#a9b8b0','#8fa0a8','#c9c4b4','#a8705a','#6b7550','#3d7bd9','#d9473d','#d8a634','#e8e8e4','#3a4046'];
const tint=(v     ,set                )=>{const w=el('div','st-sw'),none=el('button','none'+(v?'':' on'));none.title='Its own colour';none.onclick=()=>set(null);w.append(none);for(const c of TINTS){const b=el('button',v===c?'on':'');b.style.background=c;b.title=c;b.onclick=()=>set(c);w.append(b);}const i=el('input')                    ;i.type='color';i.value=v||'#888888';i.style.cssText='width:26px;height:20px;padding:0;border:0;background:none';i.onchange=()=>set(i.value);w.append(i);return w;};
const drop=(i     ,k        )=>{const o={...i};delete o[k];return o;};

/* the fields of each kind: [what it is called, how it is shown, how it is read, how it is put back] */
const stuffs=()=>Object.entries(S.mapStuff).map(([k,v]     )=>[k,v.label]);
const N=(name        ,k        ,min        ,max        ,step        ,unit        ,slide      ,def      )=>({name,kind:'num',k,min,max,step,unit,slide,def});
const stuffSet=(i     ,k        )=>{const a=S.mapStuff[i.stuff],b=S.mapStuff[k],o={...i,stuff:k};if(Math.abs(i.h-a.h)<.01)o.h=b.h;if(i.t==='wall'&&Math.abs(i.th-a.th)<.01)o.th=b.th;delete o.look;delete o.hp;if(b.h<1.5&&o.h>2.2&&i.t==='wall'&&Math.abs(i.h-2.6)<.3)o.h=b.h;return o;};
const degrees={name:'Facing',kind:'num',get:(i     )=>i.yaw==null?0:Math.round(((-i.yaw*180/PI)%360+360)%360),set:(i     ,v        )=>({...i,yaw:T.norm(-v*PI/180)}),min:0,max:359,step:1,unit:'°'};
const side={name:'Side',kind:'chips',list:()=>[[0,T.doc.sides[0].name,'blue'],[1,T.doc.sides[1].name,'red']],get:(i     )=>i.side,set:(i     ,v        )=>({...i,side:v})};
const colour={name:'Colour',kind:'tint',get:(i     )=>i.tint||null,set:(i     ,v     )=>v?{...i,tint:v}:drop(i,'tint')};
const ODDS={name:'There in',kind:'num',get:(i     )=>Math.round((i.odds==null?1:i.odds)*100),set:(i     ,v        )=>v>=100?drop(i,'odds'):{...i,odds:v/100},min:0,max:100,step:5,unit:'%'};
/* (Quarters 7.424) when it goes down through the floor, seconds into the round: 0 for never (falling-covers.ts) */
const FALLS={name:'Goes down at',kind:'num',get:(i     )=>i.falls||0,set:(i     ,v        )=>v>0?{...i,falls:v}:drop(i,'falls'),min:0,max:14400,step:5,unit:'s',slide:300};
const NAME={name:'Name',kind:'text',get:(i     )=>i.n||'',set:(i     ,v        )=>v?{...i,n:v}:drop(i,'n')};
const whose=(k        )=>({name:'Laid by',kind:'chips',list:()=>[[-1,'Nobody'],[0,T.doc.sides[0].name,'blue'],[1,T.doc.sides[1].name,'red']],get:(i     )=>i[k],set:(i     ,v        )=>({...i,[k]:v})});
const FIELDS     ={
 wall:[{name:'Made of',kind:'pick',list:stuffs,get:(i     )=>i.stuff,set:stuffSet},N('Height','h',.2,14,.1,'m',6),N('Thickness','th',.04,6,.05,'m',1.5),N('Off the floor','z',0,12,.1,'m',5,0),colour,N('Strength','hp',5,1e6,5,'',1000,(i     )=>S.mapStuff[i.stuff].hp),{name:'Shape',kind:'chips',list:()=>[[false,'Open'],[true,'Closed']],get:(i     )=>!!i.closed,set:(i     ,v         )=>i.p.length<3?i:v?{...i,closed:true}:drop(i,'closed')},FALLS],
 block:[{name:'Made of',kind:'pick',list:stuffs,get:(i     )=>i.stuff,set:stuffSet},N('Long','w',.1,80,.1,'m',12),N('Wide','d',.1,80,.1,'m',12),N('High','h',.1,30,.05,'m',6),N('Off the floor','z',0,20,.1,'m',6,0),degrees,colour,FALLS],
 prop:[{name:'What',kind:'pick',list:()=>Object.entries(S.mapProps).map(([k,v]     )=>[k,v.label]),get:(i     )=>i.k,set:(i     ,k        )=>({...i,k})},degrees,N('Size','s',.4,3,.05,'×',2,1),N('Off the floor','z',0,20,.1,'m',6,0),N('Strength','hp',5,1e6,5,'',1000,(i     )=>S.mapProps[i.k].hp),FALLS],
 car:[degrees,colour],
 house:[{name:'Kind',kind:'pick',list:()=>S.mapHouses.map((k        )=>[k,k[0].toUpperCase()+k.slice(1)]),get:(i     )=>i.kind,set:(i     ,k        )=>({...plain(i),kind:k})},{name:'Built of',kind:'pick',list:()=>[['brick','Brick'],['concrete','Concrete'],['wood','Timber'],['frame','Timber frame'],['steel','Steel sheet']],get:(i     )=>i.stuff,set:(i     ,k        )=>({...i,stuff:k})},N('Storeys','storeys',1,5,1,''),N('Across','w',4,80,1,'m',30),N('Deep','d',4,80,1,'m',30),{name:'Front',kind:'chips',list:()=>[['n','North'],['e','East'],['s','South'],['w','West']],get:(i     )=>i.front,set:(i     ,v        )=>({...i,front:v})},{name:'State',kind:'chips',list:()=>[[false,'Whole'],[true,'Ruined']],get:(i     )=>!!i.ruin,set:(i     ,v         )=>v?{...i,ruin:true}:drop(i,'ruin')},NAME],
 plan:[NAME,{name:'Roof',kind:'chips',list:()=>[[false,'Open'],[true,'Roofed']],get:(i     )=>!!i.roof,set:(i     ,v         )=>v?{...i,roof:true}:drop(i,'roof')}],
 tree:[{name:'Kind',kind:'pick',list:()=>Object.keys(S.treeModel.kinds).map(k=>[k,treeName(k)]),get:(i     )=>i.k,set:(i     ,k        )=>({...i,k})},FALLS],
 wood:[{name:'Trees',kind:'pick',list:()=>[['','As the country grows'],...Object.keys(S.treeModel.kinds).map(k=>[k,treeName(k)])],get:(i     )=>i.k||'',set:(i     ,k        )=>k?{...i,k}:drop(i,'k')},N('Reaches','r',2,200,.5,'m',60),N('How thick','dens',.1,3,.1,'×')],
 bush:[N('Across','r',.3,6,.1,'m'),N('High','h',.3,4,.1,'m')],
 road:[{name:'Surface',kind:'pick',list:()=>[['asphalt','Asphalt'],['setts','Setts'],['concrete','Concrete'],['gravel','Gravel'],['dirt','Dirt'],['track','A track']],get:(i     )=>i.track?'track':i.surface,set:(i     ,k        )=>k==='track'?{...drop(drop(i,'surface'),'pave'),track:true}:{...drop(i,'track'),surface:k}},N('Wide','w',1.5,30,.5,'m',14),N('Pavement','pave',0,8,.5,'m',4,0),{name:'Runs',kind:'chips',list:()=>[[true,'In curves'],[false,'Straight']],get:(i     )=>!!i.curve,set:(i     ,v         )=>v?{...i,curve:true}:drop(i,'curve')}],
 river:[N('Wide','w',3,120,1,'m',50),N('Deep','depth',.3,8,.1,'m',5),{name:'Runs',kind:'chips',list:()=>[[true,'In curves'],[false,'Straight']],get:(i     )=>!!i.curve,set:(i     ,v         )=>v?{...i,curve:true}:drop(i,'curve')},{name:'Fords',kind:'num',get:(i     )=>(i.fords||[]).length,set:(i     ,v        )=>v?{...i,fords:Array.from({length:v},(_,k)=>(k+1)/(v+1))}:drop(i,'fords'),min:0,max:6,step:1,unit:''},{name:'Bridges',kind:'num',get:(i     )=>(i.bridges||[]).length,set:(i     ,v        )=>{const b=(i.bridges||[]).slice(0,v);while(b.length<v)b.push({s:(b.length+1)/(v+1),w:6});return v?{...i,bridges:b}:drop(i,'bridges');},min:0,max:6,step:1,unit:''}],
 trench:[N('Wide','w',.8,8,.1,'m',4),N('Deep','depth',.4,4,.1,'m'),{name:'Spoil',kind:'chips',list:()=>[[true,'Banked up'],[false,'Taken away']],get:(i     )=>i.parapet!==false,set:(i     ,v         )=>v?drop(i,'parapet'):{...i,parapet:false}}],
 hill:[N('Reaches','r',2,900,1,'m',200),N('Height','h',-30,120,.25,'m',30)],crater:[N('Reaches','r',.8,20,.1,'m',12),N('Deep','h',.2,6,.1,'m')],
 patch:[{name:'Of',kind:'chips',list:()=>Object.entries(S.mapPatches),get:(i     )=>i.k,set:(i     ,k        )=>({...i,k})},N('Reaches','r',1,120,.5,'m',40)],
 thing:[{name:'What',kind:'pick',list:()=>Object.entries(S.mapThings),get:(i     )=>i.k,set:(i     ,k        )=>({...i,k})},degrees],
 lamp:[{name:'Kind',kind:'pick',list:()=>Object.entries(S.mapLamps),get:(i     )=>i.k,set:(i     ,k        )=>({...i,k})},{name:'Burning',kind:'chips',list:()=>[[true,'Lit'],[false,'Out']],get:(i     )=>i.on!==false,set:(i     ,v         )=>v?drop(i,'on'):{...i,on:false}},N('Up','z',.3,30,.1,'m',12,3),degrees,{name:'Light',kind:'tint',get:(i     )=>i.colour||null,set:(i     ,v     )=>v?{...i,colour:v}:drop(i,'colour')}],
 wire:[whose('side')],
 mines:[whose('side'),N('Mines','n',1,400,1,'',120),N('Long','w',3,200,1,'m',80),N('Deep','d',2,80,1,'m',40),degrees,{name:'Against',kind:'chips',list:()=>[[0,'Men'],[.5,'Both'],[1,'Armour']],get:(i     )=>i.tank<.25?0:i.tank>.75?1:.5,set:(i     ,v        )=>({...i,tank:v})},{name:'Marked',kind:'chips',list:()=>[[false,'No'],[true,'Yes']],get:(i     )=>i.marked,set:(i     ,v         )=>({...i,marked:v})}],
 start:[side,N('Long','w',1.5,300,.5,'m',60),N('Wide','d',1.5,300,.5,'m',60)],
 goal:[NAME,N('Long','w',1,300,.5,'m',60),N('Wide','d',1,300,.5,'m',60),colour],
 text:[{name:'Says',kind:'text',rows:3,get:(i     )=>i.s,set:(i     ,v        )=>v?{...i,s:v}:i}],
 men:[side,{name:'Who',kind:'pick',list:()=>Object.entries(S.mapWho).map(([k,v]     )=>[k,v.label]),get:(i     )=>i.who,set:(i     ,k        )=>({...drop(i,'roles'),who:k,n:i.n===S.mapWho[i.who].n?S.mapWho[k].n:i.n})},N('How many','n',1,60,1,'',16),{name:'Stand',kind:'chips',list:()=>[['line','Abreast'],['file','In file'],['loose','Spread'],['ring','All round']],get:(i     )=>i.form,set:(i     ,v        )=>({...i,form:v})},N('Apart','gap',.8,20,.2,'m',8),degrees,
  {name:'Trained',kind:'pick',list:()=>[['','As their side'],...Object.keys(S.arenaGrades).map(k=>[k,k[0].toUpperCase()+k.slice(1)])],get:(i     )=>i.grade||'',set:(i     ,v        )=>v?{...i,grade:v}:drop(i,'grade')},{name:'Carry',kind:'pick',list:()=>[['','What their job needs'],...Object.entries(S.arenaArms).map(([k,v]     )=>[k,v.label])],get:(i     )=>i.arms||'',set:(i     ,v        )=>v?{...i,arms:v}:drop(i,'arms')},
  {name:'Posture',kind:'chips',list:()=>[['','Their own'],['stand','Up'],['crouch','Low'],['prone','Down']],get:(i     )=>i.stance||'',set:(i     ,v        )=>v?{...i,stance:v}:drop(i,'stance')},{name:'Fire',kind:'chips',list:()=>[['','At will'],['hold','Held']],get:(i     )=>i.roe==='hold'?'hold':'',set:(i     ,v        )=>v?{...i,roe:v}:drop(i,'roe')},{name:'Called',kind:'text',get:(i     )=>i.name||'',set:(i     ,v        )=>v?{...i,name:v}:drop(i,'name')}],
 vehicle:[side,{name:'What',kind:'pick',list:()=>vehicles().map(k=>[k,vname(k)]),get:(i     )=>i.k,set:(i     ,k        )=>({...i,k})},degrees,{name:'Crew',kind:'chips',list:()=>[[false,'Aboard'],[true,'Nobody']],get:(i     )=>!!i.empty,set:(i     ,v         )=>v?{...i,empty:true}:drop(i,'empty')}]
};
const plain=(i     )=>{const o={...i};delete o.rooms;delete o.doors;delete o.windows;return o;};
const vehicles=()=>Object.keys(S.vehicleClasses).filter(k=>!/^(ship_|rail_)/.test(k));
const VN     ={saloon:'Saloon car',van:'Van',sportbike:'Motorcycle',trailbike:'Trail bike',bowser:'Fuel bowser',tender:'Fire tender',tug:'Aircraft tug',truck:'Truck',lowloader:'Low loader',tractor:'Tractor unit',semiflat:'Flatbed',semivan:'Box lorry',semitank:'Tanker',semilow:'Low-loader lorry'};
const vname=(k        )=>{const c=S.vehicleClasses[k],r=c.role||'';return VN[k]||((c.name||k)+(r?', '+r.replace(/^(Tracked|Wheeled) /,'').toLowerCase():''));};

/* one row for however many things are chosen */
function row(f     ,list       ,label        ){
 const get=f.get||((i     )=>i[f.k]==null?(typeof f.def==='function'?f.def(i):f.def==null?0:f.def):i[f.k]),set=f.set||((i     ,v     )=>f.def!=null&&typeof f.def!=='function'&&v===f.def?drop(i,f.k):{...i,[f.k]:v}),v0=get(list[0]),same=list.every(i=>get(i)===v0),v=same?v0:null,ids=list.map(i=>i.id),put=(x     ,soft          )=>T.edit(label+': '+f.name.toLowerCase(),ids,(i     )=>set(i,x),soft);
 return field(f.name,f.kind==='num'?num(v,x=>put(x,true),{...f,label:f.name}):f.kind==='chips'?chips(f.list(),v,x=>put(x)):f.kind==='pick'?pick(f.list(),v,x=>put(x)):f.kind==='tint'?tint(v,x=>put(x)):text(v||'',x=>put(x),f));
}

/* what a side or a group is told: the job, the place it is at, what it waits for */
const places=(kind        )=>T.doc.items.filter((i     )=>kind==='plan'?i.t==='plan'||i.t==='house':i.t==='goal'||i.t==='plan'||i.t==='house').map((i     ,k        )=>[i.id,i.n||(i.t==='goal'?'Place ':i.t==='house'?'House ':'Building ')+(k+1)]);
const PLACE_HOW     ={take:1,cross:1,clear:1,hold:1};
function jobRows(j     ,put                               ,o     ){
 const out       =[],how=j?j.how:'',list=[...(o.own?[['','As their side']]:[]),...Object.entries(S.mapJobs).filter(([k]     )=>(o.own||k!=='patrol')&&(o.man!==false||k!=='still')).map(([k,v]     )=>[k,v.label])];
 out.push(field('Told to',pick(list,how,k=>{if(!k)return put(null);const q     ={...(j||{}),how:k};if(k!=='patrol')delete q.path;const need=S.mapJobs[k].at;if(need==='plan'||need==='goal'){const l=places(need==='plan'?'plan':'any');if(!l.some((p     )=>p[0]===q.at))q.at=l.length?l[0][0]:undefined;}else if(k!=='hold')delete q.at;put(q);if(k==='patrol'&&!q.path&&o.own)T.take('path');})));
 if(j&&PLACE_HOW[how]){const l=places(how==='clear'?'plan':'any'),kind=how==='clear'?'building':'place';
  out.push(field('Where',pick([...(how==='hold'?[['','Where they stand']]:l.length?[]:[['','No '+kind+' yet']]),...l],j.at||'',k=>put({...j,at:k||undefined})),btn('Point',()=>{X.point.how={ask:'Click the '+kind+' on the table',want:(i     )=>i.t==='plan'||i.t==='house'||how!=='clear'&&i.t==='goal',got:(id        )=>put({...j,at:id})};T.take('point');})));}
 if(how==='patrol')out.push(field('Route',btn(j.path?'Draw it again':'Draw it',()=>T.take('path')),chips([[false,'Once'],[true,'Round and round']],!!j.loop,v=>put({...j,loop:v||undefined}))),field('Pace',chips([['sneak','Quiet'],['walk','Walk'],['run','Run']],j.pace||'walk',v=>put({...j,pace:v==='walk'?undefined:v}))));
 if(j&&how!=='still')out.push(...wakeRows('But waits',j.wake,w=>put({...j,wake:w||undefined}),[['','For nothing']]));
 return out;
}
function wakeRows(name        ,w     ,put                               ,none       ){
 const out=[field(name,pick([...none,...Object.entries(S.mapWakes).map(([k,v]     )=>[k,v.label])],w?w.how:'',k=>put(k?{how:k,n:k==='near'?20:k==='down'?1:10,at:k==='zone'&&places('any').length?places('any')[0][0]:undefined}:null)))];
 if(w&&(w.how==='time'||w.how==='near'||w.how==='down'))out.push(field(w.how==='time'?'Seconds':w.how==='near'?'Metres':'Men',num(w.n,n=>put({...w,n},true),{min:w.how==='down'?1:0,max:w.how==='time'?3600:200,slide:w.how==='time'?300:w.how==='down'?20:100,step:1,unit:w.how==='near'?'m':w.how==='time'?'s':''})));
 if(w&&w.how==='zone')out.push(field('Place',pick(places('any'),w.at||'',k=>put({...w,at:k}))));
 return out;
}

/* ---- the frame of it --------------------------------------------------------------------------------------------------------------------------- */
const top=ui('div','stTop'),rail=ui('nav','stRail'),trayEl=ui('div','stTray'),sideEl=ui('aside','stSide'),foot=ui('div','stFoot'),said=ui('div','stSay'),shelf=ui('div','stShelf'),PARTS=[top,rail,trayEl,sideEl,foot,said,shelf];
let tab='this',group='wall',open=true,filter='';
const Tb     ={};
function buildTop(){
 top.replaceChildren();
 const name=el('input','st-name')                    ;name.type='text';name.maxLength=60;name.setAttribute('aria-label','The name of the map');name.onchange=()=>{const v=name.value.trim();if(v)T.patch('name the map',{name:v});};
 Tb.name=name;Tb.state=el('span','st-state');Tb.undo=ibtn('undo',T.undo,'Undo (CTRL-Z)','quiet');Tb.redo=ibtn('redo',T.redo,'Redo (CTRL-Y)','quiet');
 const seg=el('div','st-seg');Tb.mode={};for(const [k,i,t] of [['3d','cube','The view in the round (T)'],['plan','plan','Straight down, as a plan (T)'],['walk','walk','On foot, at a man\'s eye (K)']]){const b=ibtn(i,()=>T.mode(k),t);Tb.mode[k]=b;seg.append(b);}
 Tb.grid=ibtn('grid',()=>{T.opts.grid=!T.opts.grid;state();},'The grid (G)','quiet');
 const sn=pick([['0','No grid'],['0.1','0.1 m'],['0.25','0.25 m'],['0.5','0.5 m'],['1','1 m'],['2','2 m'],['5','5 m']],'0.5',v=>{T.opts.snapOn=v!=='0';if(+v)T.opts.snap=+v;});sn.title='What the hand catches on (ALT: nothing)';sn.setAttribute('aria-label','What the hand catches on');Tb.snap=sn;
 Tb.work=ibtn('sun',workLight,'Work light: this map by day while it is drawn on (Y)','quiet');
 Tb.roof=ibtn('roof',()=>T.roofs(!T.opts.roofs),'Roofs off: see into the houses (Z)','quiet');
 Tb.find=btn('',()=>seek(),'quiet','Find anything (/ or CTRL-K)');Tb.find.innerHTML=icon('find')+'<span class="st-hide">Find</span>';
 Tb.side=ibtn('fold',()=>{sideEl.classList.toggle('shut');},'The panel on the right','quiet');
 const go=el('button','st-go','PLAY ▶')                     ;go.type='button';go.title='Fight it now (P)';go.onclick=()=>{go.blur();T.play();};
 /* (Already fought 7.407) a map too big for this machine to fight as fast as it happens: fought first on another core while the
    drawing goes on, and played in full from the library */
 const FU=WN.CinderFoughtUI,ahead=FU&&FU.aheadBy(btn('Fight ahead',null,'quiet','Fight it on another core while you go on drawing, then watch it at full speed'),{make:()=>M.play(T.doc,{}),name:()=>T.doc&&T.doc.name,leave:()=>T.close(),say:(t        )=>T.say(t)});
 Tb.maps=btn('',()=>openShelf(),'','Your maps, and somewhere to begin');Tb.maps.innerHTML=icon('maps')+'<span class="st-hide">Maps</span>';
 top.append(Tb.maps,name,Tb.state,btn('Save',()=>save(),'','Keep this map (CTRL-S)'),el('span','st-sep'),Tb.undo,Tb.redo,el('span','st-sep'),seg,ibtn('fit',()=>frame(),'Bring it all into view (F)','quiet'),el('span','st-sep'),Tb.grid,sn,Tb.roof,Tb.work,el('span','st-gap'),Tb.find,Tb.side,btn('Close',()=>T.close(),'quiet','Leave the table, back to the battle that was on'),...(ahead?[ahead]:[]),go);
}
const workLight=()=>{T.workLight(!T.opts.work);state();T.say(T.opts.work?'By day, to draw by. It is still played as you set it':'In its own light');};
/* what these cover of the picture, for the eye to stand the map in the rest */
T.edges=()=>{if(document.body.classList.contains('sand-bare'))return[0,0,0,0];const on=(e     )=>e.offsetWidth||0;return[on(rail)+on(trayEl),on(top)&&top.offsetHeight,on(sideEl),on(foot)&&foot.offsetHeight];};
const frame=()=>{const l=T.selected();if(l.length){const b=T.bounds(l);b.w=Math.max(6,b.w*1.5);b.d=Math.max(6,b.d*1.5);T.frameUp(b);}else T.frameUp();};
function state(){
 const c=T.can();Tb.undo.disabled=!c.undo;Tb.redo.disabled=!c.redo;Tb.undo.title=c.undo?'Undo: '+c.last+' (CTRL-Z)':'Undo (CTRL-Z)';for(const k in Tb.mode)Tb.mode[k].classList.toggle('on',T.view.mode===k);Tb.grid.classList.toggle('on',T.opts.grid);Tb.roof.classList.toggle('on',!T.opts.roofs);Tb.work.classList.toggle('on',T.opts.work);Tb.work.style.display=T.doc&&T.dim(T.doc)?'':'none';
 if(document.activeElement!==Tb.name)Tb.name.value=T.doc?T.doc.name:'';
 Tb.state.textContent=T.saved?'kept':T.drafted?'not kept yet':'';}

/* ---- the tools and their trays ------------------------------------------------------------------------------------------------------------------- */
const tile=(kind        ,k        ,label        ,on         ,f     ,title         )=>{const b=el('button','st-tile'+(on?' on':''))                     ;b.type='button';b.append(pic(kind,k),el('span','',label));b.title=title||label;b.onclick=()=>{b.blur();f();};return b;};
const tiles=(list       ,two          )=>{const g=el('div','st-tiles'+(two?' two':''));g.append(...list);return g;};
const cur=(k        )=>T.cur&&T.cur.key===k;
const use=(k        ,how      )=>()=>T.take(k,how);
const sides=(t     )=>chips([[0,T.doc.sides[0].name,'blue'],[1,T.doc.sides[1].name,'red']],t.how.side,v=>{t.how={...t.how,side:v};for(const o of [X.men,X.vehicle,X.start])o.how={...o.how,side:v};tray();sideNow();});
const TRAYS     ={
 wall:()=>{const wallish=['wall','room','block'].find(cur)||'wall',st=X[wallish].how.stuff,setStuff=(k        )=>{for(const q of ['wall','room','block'])X[q].how={...X[q].how,stuff:k,h:undefined,th:undefined};T.take(wallish);};
  return[el('div','st-h','Draw'),tiles([tile('stuff',X.wall.how.stuff,'Wall',cur('wall'),use('wall'),'Point by point (B)'),tile('box','room','Room',cur('room'),use('room'),'Corner to corner: four walls and a door'),tile('prop','barrier','Block',cur('block'),use('block'),'A solid block of it'),tile('box','plan','One building',cur('plan'),use('plan'),'Make one building of the walls inside a box')]),
  el('div','st-h','Cut in it'),tiles(Object.entries(T.holes).map(([k,v]     )=>tile('hole',k,v.label,cur('hole')&&X.hole.how.k===k,use('hole',{k})))),
  el('div','st-h','Made of'),tiles(Object.entries(S.mapStuff).map(([k,v]     )=>tile('stuff',k,v.label,st===k,()=>setStuff(k),v.label+'. '+v.note)))];},
 house:()=>[el('p','st-note','Each is planned as the towns are: rooms, stairs, doors and windows. R in the hand for another plan of it.'),tiles(S.mapHouses.map((k        )=>tile('house',k,k[0].toUpperCase()+k.slice(1),cur('house')&&X.house.how.kind===k,use('house',{kind:k,storeys:T.built(k)[2]})))),el('div','st-h','Built of'),chips([['brick','Brick'],['concrete','Concrete'],['wood','Timber'],['frame','Frame'],['steel','Steel']],X.house.how.stuff,v=>T.take('house',{stuff:v})),el('div','st-h','Storeys'),chips([1,2,3,4,5].map(n=>[n,String(n)]),X.house.how.storeys,v=>T.take('house',{storeys:v})),el('div','st-h','State'),chips([[false,'Whole'],[true,'Ruined']],!!X.house.how.ruin,v=>T.take('house',{ruin:v}))],
 thing:()=>{const of     ={cover:'Cover',country:'Country',street:'Street',works:'Works',war:'Dug in',room:'Furniture'},out       =[];for(const g of Object.keys(of)){const l=Object.entries(S.mapProps).filter(([,v]     )=>v.of===g).map(([k,v]     )=>tile('prop',k,v.label,cur('prop')&&X.prop.how.k===k,use('prop',{k,s:undefined,tint:undefined}),v.label+', '+v.w+' × '+v.d+' × '+v.h+' m'));if(g==='street')l.unshift(tile('car','car','Parked car',cur('car'),use('car')));out.push(el('div','st-h',of[g]),tiles(l));}
  out.push(el('div','st-h','Lamps'),tiles(Object.entries(S.mapLamps).map(([k,v]     )=>tile('lamp',k,v,cur('lamp')&&X.lamp.how.k===k,use('lamp',{k})))),el('div','st-h','To pick up'),tiles(Object.entries(S.mapThings).map(([k,v]     )=>tile('thing',k,v,cur('thing')&&X.thing.how.k===k,use('thing',{k})))));return out;},
 land:()=>[el('div','st-h','Shape'),tiles([...Object.entries(T.brushes).map(([k,v]     )=>tile('brush',k,v,cur('shape')&&X.shape.how.k===k,use('shape',{k}))),tile('brush','ramp','Ramp',cur('ramp'),use('ramp'))]),
  el('div','st-h','Put down'),tiles([tile('round','hill','Hill',cur('hill'),use('hill')),tile('round','crater','Crater',cur('crater'),use('crater')),tile('line','trench','Trench',cur('trench'),use('trench')),tile('line','river','River',cur('river'),use('river')),...Object.entries(S.mapPatches).map(([k,v]     )=>tile('round',k,v,cur('patch')&&X.patch.how.k===k,use('patch',{k})))]),
  el('div','st-h','Roads'),tiles([['asphalt','Asphalt'],['setts','Setts'],['concrete','Concrete'],['gravel','Gravel'],['dirt','Dirt'],['track','Track']].map(([k,v])=>tile('line',k,v,cur('road')&&X.road.how.surface===k,use('road',{surface:k,w:k==='track'?3:X.road.how.w})))),
  el('div','st-h','Lay on the ground'),tiles(Object.entries(T.laid).map(([k,v]     )=>tile('laid',k,v[0],cur('paint')&&X.paint.how.k===k,use('paint',{k}))))],
 tree:()=>[el('div','st-h','One at a time'),tiles(Object.keys(S.treeModel.kinds).map(k=>tile('tree',k,treeName(k),cur('tree')&&X.tree.how.k===k,use('tree',{k})))),el('div','st-h','By the ground'),tiles([tile('round','wood','Wood',cur('wood'),use('wood')),tile('round','bush','Bush',cur('bush'),use('bush')),tile('round','grove','Undergrowth',cur('patch')&&X.patch.how.k==='grove',use('patch',{k:'grove'})),tile('stuff','hedge','Hedge',cur('wall')&&X.wall.how.stuff==='hedge',use('wall',{stuff:'hedge',h:undefined,th:undefined}))])],
 men:()=>[sides(X.men),el('div','st-h','Men'),tiles(Object.entries(S.mapWho).map(([k,v]     )=>tile('who',k,v.label,cur('men')&&X.men.how.who===k,use('men',{who:k,n:undefined})))),el('div','st-h','Where the side begins'),tiles([tile('box','start','Start',cur('start'),use('start'))]),el('p','st-note','A side\'s own men (how many, how good) are under Fight, on the right. Groups put down here are over and above them.'),
  el('div','st-h','Vehicles'),tiles(vehicles().map(k=>tile('vehicle',k,vname(k).split(',')[0],cur('vehicle')&&X.vehicle.how.k===k,use('vehicle',{k}),vname(k))))],
 wire:()=>[el('p','st-note','What is laid to stop or slow whoever comes.'),tiles([tile('line','wire','Barbed wire',cur('wire'),use('wire')),tile('box','mines','Minefield',cur('mines'),use('mines')),tile('stuff','sandbags','Sandbags',cur('wall')&&X.wall.how.stuff==='sandbags',use('wall',{stuff:'sandbags',h:undefined,th:undefined})),tile('stuff','bund','Earth bank',cur('wall')&&X.wall.how.stuff==='bund',use('wall',{stuff:'bund',h:undefined,th:undefined})),tile('line','trench','Trench',cur('trench'),use('trench')),...['hedgehog','barricade','barrier','emplacement','aidpost'].map(k=>tile('prop',k,S.mapProps[k].label,cur('prop')&&X.prop.how.k===k,use('prop',{k,s:undefined})))])],
 flag:()=>[el('p','st-note','A place is something to hold, to take or to get to. Pull one out, then say under Fight whose it is.'),tiles([tile('box','goal','Place',cur('goal'),use('goal')),tile('text','text','Note',cur('text'),use('text'))])],
 piece:()=>{const P2=T.pieces||{},own=mine();const out=[el('p','st-note','Ready made. Click one, then the ground; R turns it, F turns it over.'),tiles(Object.entries(P2).map(([k,v]     )=>tile('piece',k,v.label,cur('stamp')&&X.stamp.how.name===v.label,()=>{X.stamp.how={items:v.items,name:v.label,whole:true};T.take('stamp');},v.note)),true)];
  if(own.length)out.push(el('div','st-h','Your own'),tiles(own.map((v     )=>{const b=el('button','st-tile');const c=document.createElement('canvas');c.width=144;c.height=92;const g     =c.getContext('2d');g.scale(2,2);sketch(g,v.items.map((i     )=>S.mapItem(i)).filter(Boolean),72,46,3);b.append(c,el('span','',v.label));b.onclick=()=>{b.blur();X.stamp.how={items:v.items,name:v.label,whole:true};T.take('stamp');};b.oncontextmenu=(e     )=>{e.preventDefault();menuAt(e.clientX,e.clientY,[['Forget this piece','',()=>{keepMine(own.filter((q     )=>q!==v));tray();}]]);};return b;}),true));
  else out.push(el('p','st-note','Choose some things on the table and take "Keep as a piece" under the right button to have your own here.'));return out;}
};
const mine=()=>{try{const l=JSON.parse(localStorage.getItem('cinderline.map.pieces')||'[]');return Array.isArray(l)?l:[];}catch(e){return[];}},keepMine=(l       )=>{try{localStorage.setItem('cinderline.map.pieces',JSON.stringify(l.slice(0,60)));}catch(e){T.say('There is no room to keep it','bad');}};
const RAIL=[['select','Select','select','Select (V)'],['wall','Walls','','Walls, rooms, doors and windows (B)'],['house','Houses','','Houses (H)'],['thing','Things','','Cover, furniture, lamps (C)'],['land','Land','','Hills, water, roads, what the ground is (L)'],['tree','Growth','','Trees, woods, hedges (N)'],['men','Men','','Men, vehicles and where they begin (M)'],['wire','Defences','','Wire, mines, sandbags'],['flag','Places','','Places to hold, take or reach'],['piece','Pieces','','Ready-made pieces, and your own'],['eye','Sight','sight','What a man there could see (I)'],['tape','Tape','tape','Measure (J)'],['rubber','Rubber','erase','Take things away (U)']];
const FIRST     ={wall:'wall',house:'house',thing:'prop',land:'shape',tree:'tree',men:'men',wire:'wire',flag:'goal'};
function buildRail(){rail.replaceChildren();for(const [k,t,tool,title] of RAIL){const b=el('button','')                     ;b.type='button';b.innerHTML=icon(k)+'<span>'+t+'</span>';b.title=title;b.dataset.k=k;b.onclick=()=>{b.blur();if(tool){T.take(tool);open=false;}else if(group===k&&open&&T.cur.key!=='select')open=false,T.take('select');else{group=k;open=true;if(FIRST[k]&&!inGroup(k))T.take(FIRST[k]);}tray();};rail.append(b);}}
const GROUP     ={wall:['wall','room','block','plan','hole'],house:['house'],thing:['prop','car','lamp','thing'],land:['shape','ramp','hill','crater','trench','river','road','paint','patch'],tree:['tree','wood','bush'],men:['men','vehicle','start'],wire:['wire','mines'],flag:['goal','text'],piece:['stamp']};
const inGroup=(k        )=>(GROUP[k]||[]).includes(T.cur&&T.cur.key);
function tray(){
 if(!T.open||!T.doc)return;for(const b of rail.children       ){const r=RAIL.find(q=>q[0]===b.dataset.k) ;b.classList.toggle('on',r[2]?cur(r[2]):open&&group===b.dataset.k&&!cur('select'));}
 const show=open&&TRAYS[group]&&!['select','sight','tape','erase'].includes(T.cur&&T.cur.key);trayEl.classList.toggle('shut',!show);if(!show)return;
 const y=trayEl.scrollTop,was=trayEl.dataset.k;trayEl.replaceChildren(...TRAYS[group]());trayEl.dataset.k=group;trayEl.scrollTop=was===group?y:0;}

/* ---- the panel on the right --------------------------------------------------------------------------------------------------------------------------- */
let sideDue=false,sideWait=0;const sideNow=()=>{sideDue=true;};
function sidePanel(){
 sideDue=false;const tabs=el('div','st-tabs'),body=el('div','st-body'),old=sideEl.querySelector('.st-body'),y=old&&old.dataset.k===key()?old.scrollTop:0;
 for(const [k,t] of [['this',T.sel.size?'Chosen':'In hand'],['fight','Fight'],['study','Study'],['code','Code']]){const b=el('button',tab===k?'on':'',t)                     ;b.type='button';b.onclick=()=>{tab=k;sidePanel();};tabs.append(b);}
 try{(tab==='fight'?fight:tab==='study'?study:tab==='code'?code:chosen)(body);}catch(e     ){console.error(e);body.append(el('p','st-err',String(e&&e.message||e)));}
 body.dataset.k=key();sideEl.replaceChildren(tabs,body);body.scrollTop=y;}
const key=()=>tab+':'+(tab==='this'?[...T.sel].join(',').slice(0,80)+(T.sub?'/'+T.sub.k:'')+(T.sel.size?'':T.cur&&T.cur.key):'');
function chosen(b     ){
 const l=T.selected();
 if(!l.length)return inHand(b);
 const one=l.length===1?l[0]:null,kinds=[...new Set(l.map((i     )=>i.t))]            ;
 const h=el('div','st-title');h.append(document.createTextNode(one?T.nameOf(one):l.length+' things'));h.append(el('small','',one?one.id+(one.g?' · in a group':''):kinds.length===1?'':kinds.length+' kinds'));b.append(h);
 if(one&&T.sub&&T.sub.id===one.id&&(one.open||[])[T.sub.k]){const k=T.sub.k,q=one.open[k],set=(v     ,soft          )=>T.edit('change an opening',[one.id],(i     )=>({...i,open:i.open.map((o     ,n        )=>n===k?{...o,...v}:o)}),soft),c=el('div','st-card');
  c.append(el('div','st-h',q.how==='window'?'This window':q.how==='port'?'This loophole':q.how==='gap'?'This gap':'This door'),field('Kind',pick(Object.entries(T.holes).map(([n,v]     )=>[n,v.label]),q.how==='door'?(q.w>1.5?'wide':'door'):q.how==='window'?(q.glass?'window':'open'):q.how,n=>{const D=T.holes[n],{sill,head,top: tp,glass,...r}=q;T.edit('change an opening',[one.id],(i     )=>({...i,open:i.open.map((o     ,m        )=>m===k?{...r,how:D.how,...(D.sill!=null?{sill:D.sill,head:Math.min(D.head,i.h)}:D.top&&i.h>D.top+.15?{top:D.top}:null),...(D.glass?{glass:true}:null)}:o)}));})),field('Wide',num(q.w,v=>set({w:v},true),{min:.3,max:20,slide:6,step:.1,unit:'m'})));
  if(q.sill!=null)c.append(field('Sill',num(q.sill,v=>set({sill:v,head:Math.max(q.head,v+.2)},true),{min:0,max:6,slide:3,step:.05,unit:'m'})),field('Head',num(q.head,v=>set({head:Math.max(v,q.sill+.2)},true),{min:.2,max:8,slide:4,step:.05,unit:'m'})),field('Glass',chips([[false,'None'],[true,'Glazed']],!!q.glass,v=>set({glass:v||undefined}))));
  c.append(btn('Brick it up',()=>T.kill()));b.append(c);}
 if(kinds.length===1&&FIELDS[kinds[0]])for(const f of FIELDS[kinds[0]])b.append(row(f,l,T.nameOf(l[0]).toLowerCase()));
 if(kinds.length===1&&(kinds[0]==='men'||kinds[0]==='vehicle')){const j=l[0].job||null,set=(q     ,soft          )=>T.edit('give orders',l.map((i     )=>i.id),(i     )=>q?{...i,job:q}:drop(i,'job'),soft);b.append(el('div','st-h','Their orders'),...jobRows(j,set,{own:true,man:kinds[0]==='men'}));
  if(kinds[0]==='men')b.append(el('div','st-h','When they are there'),...wakeRows('They come',l[0].late||null,(w,soft)=>T.edit('when they come',l.map((i     )=>i.id),(i     )=>w?{...i,late:w}:drop(i,'late'),soft),[['','From the start']]));}
 if(one&&one.t==='goal'){const D=T.doc,set=(how        ,sd        )=>{T.change('what the place is for',(d     )=>({...d,rule:{...d.rule,how,side:sd,at:one.id,secs:how==='take'?10:d.rule.secs},sides:d.sides.map((q     ,t        )=>({...q,job:t===sd?{how:how==='hold'?'hold':how,at:one.id}:how==='hold'?{how:'take',at:one.id}:{how:'hold',at:one.id}}))}));T.say('Both sides have their orders for '+(one.n||'the place'));};
  b.append(el('div','st-h','What it is for'),el('p','st-note','One press gives both sides their orders and says how it is won.'),field('To hold',btn(D.sides[0].name,()=>set('hold',0)),btn(D.sides[1].name,()=>set('hold',1))),field('To take',btn(D.sides[0].name,()=>set('take',0)),btn(D.sides[1].name,()=>set('take',1))),field('To reach',btn(D.sides[0].name,()=>set('cross',0)),btn(D.sides[1].name,()=>set('cross',1))));}
 if(one&&(one.t==='plan'||one.t==='house')){const D=T.doc,set=(sd        )=>{T.change('what the building is for',(d     )=>({...d,rule:{...d.rule,how:'last'},sides:d.sides.map((q     ,t        )=>({...q,job:t===sd?{how:'hold',at:one.id}:{how:'clear',at:one.id}}))}));T.say(D.sides[sd].name+' holds it, and '+D.sides[1-sd].name+' clears it');};b.append(el('div','st-h','Fight for it'),field('Held by',btn(D.sides[0].name,()=>set(0)),btn(D.sides[1].name,()=>set(1))));}
 if(one&&one.t==='house')b.append(field('Its plan',btn('Another',()=>T.edit('another plan',[one.id],(i     )=>({...plain(i),seed:(i.seed*7+13)%99991}))),btn('Take to pieces',()=>T.apart&&T.apart(one),'','Its walls and doors as walls of your own, to change one by one')));
 if(!kinds.includes('start')&&!kinds.includes('plan')&&!kinds.includes('text'))b.append(el('div','st-h','Chance'),row(ODDS,l,'chance'),el('p','st-note','How many of the rounds it is there in. A group comes and goes together.'));
 const r=el('div','st-row');r.append(btn('Copy',()=>T.twin(),'','CTRL-D'),btn('Turn',()=>T.spin(PI/2),'','R'),btn('Turn over',()=>T.mirror('x'),'','X'),btn(l.length>1?'Group':'Lock',()=>l.length>1?T.together():T.lockUp()),btn('Delete',()=>T.kill(),'','DEL'));b.append(r);
}
/* the tool's own settings, with nothing chosen: what the next one will be */
const HAND     ={wall:['wall',['Height','Thickness','Colour']],room:['wall',['Height','Thickness']],block:['block',['High','Off the floor','Colour']],road:['road',['Wide','Pavement','Runs']],river:['river',['Wide','Deep','Runs']],trench:['trench',['Wide','Deep']],wire:['wire',['Laid by']],hill:['hill',['Height']],bush:['bush',['High']],wood:['wood',['Trees','How thick']],prop:['prop',['Size']],lamp:['lamp',['Up','Light']],men:['men',['Side','Who','How many','Stand','Apart','Trained','Carry','Posture']],vehicle:['vehicle',['Side','Crew']],start:['start',['Side']],mines:['mines',['Laid by','Against','Marked']],text:['text',['Says']]};
function inHand(b     ){
 const t=T.cur;if(!t)return;
 if(t.key==='select'){const D=T.doc,m=D.items;b.append(titled(D.name,''),el('p','st-note',D.note||'Nothing is chosen. Take a tool from the left, or click a thing on the table to change it.'));
  const n=(k        )=>m.filter((i     )=>i.t===k).length,men=m.reduce((s        ,i     )=>s+(i.t==='men'?i.n:0),0),own=D.base.how==='battle',away=n('gone'),put=m.length-away,li       =own?[[sim.units.filter((u     )=>u.alive&&!u.civilian&&!u.editorRemoved).length+' men, '+sim.vehicles.filter((v     )=>v.alive!==false&&!v.editorRemoved).length+' vehicles, '+sim.objects.length.toLocaleString('en-GB')+' things on '+sim.map.w+' x '+sim.map.h+' m'],[m.length?[put?put+' put there':'',away?away+' taken away':''].filter(Boolean).join(', ')+' by you':'Nothing changed yet'],['Laid in '+(T.raisedIn()<950?Math.round(T.raisedIn())+' ms':(T.raisedIn()/1000).toFixed(1)+' s')]]
   :[[n('wall')+' walls, '+n('house')+' houses'],[(D.sides[0].men+D.sides[1].men+men)+' men, '+n('vehicle')+' vehicles'],[m.length+' things in all, laid in '+Math.round(T.raisedIn())+' ms']];const u=el('ul','st-list');for(const [q] of li)u.append(el('li','',q));b.append(u);
  b.append(el('div','st-h','The picture'),field('Show',chips([['areas','Places'],['orders','Orders'],['contours','Heights']],null,(k        )=>{T.opts[k]=!T.opts[k];sidePanel();})));const c=b.querySelectorAll('.st-chips')[0];if(c)[...c.children].forEach((q     ,k        )=>q.classList.toggle('on',!!T.opts[['areas','orders','contours'][k]]));
  b.append(el('div','st-h','With the mouse'),el('p','st-note','Right button turns the view. The wheel goes to what is under it. The middle button, or SPACE and the left, slides it. W A S D and Q E do the same from the keys.'));return;}
 b.append(titled(t.label,''));const q=HAND[t.key];
 if(t.key==='shape'||t.key==='paint'){b.append(field('Size',num(t.how.r,v=>{t.how={...t.how,r:v};},{min:.25,max:200,slide:t.key==='paint'?20:60,step:.25,unit:'m'})));if(t.key==='shape')b.append(field('Strength',num(t.how.rate,v=>{t.how={...t.how,rate:v};},{min:.1,max:20,slide:10,step:.1,unit:''})));}
 if(t.key==='ramp')b.append(field('Half width',num(t.how.r,v=>{t.how={...t.how,r:v};},{min:.5,max:60,slide:15,step:.5,unit:'m'})));
 if(t.key==='mines')b.append(field('How thick',num(t.how.dens,v=>{t.how={...t.how,dens:v};},{min:.2,max:4,step:.1,unit:'×'})));
 if(t.key==='room')b.append(field('Door',chips([[true,'One'],[false,'None']],t.how.door!==false,v=>{t.how={...t.how,door:v};sidePanel();})));
 if(q){for(const name of q[1]){const f=FIELDS[q[0]].find((e     )=>e.name===name);if(!f)continue;const D0=t.key==='room'||t.key==='wall'?{...S.mapStuff[t.how.stuff],t:'wall'}:t.key==='block'?{...S.mapStuff[t.how.stuff],t:'block'}:{},base     =S.mapItem({t:q[0],x:0,y:0,p:[[0,0],[1,0]],...D0,tint:undefined,...clean(t.how)})||{},g=f.get||((i     )=>i[f.k]==null?(typeof f.def==='function'?f.def(i):f.def==null?0:f.def):i[f.k]),
   put=(v     )=>{const s=f.set?f.set({...base},v):{...base,[f.k]:v},o     ={...t.how};for(const k of Object.keys({...s,...base}))if(k!=='id'&&k!=='x'&&k!=='y'&&k!=='p'&&k!=='t'&&s[k]!==base[k])o[k]=s[k];t.how=o;if(f.kind!=='num'){tray();sidePanel();}},v=g(base);
   b.append(field(f.name,f.kind==='num'?num(v,put,{...f,label:f.name}):f.kind==='chips'?chips(f.list(),v,put):f.kind==='pick'?pick(f.list(),v,put):f.kind==='tint'?tint(v,put):text(v,put,f)));}}
 if(t.key==='sight'&&T.sightPanel)T.sightPanel(b,{field,chips,num,btn,pick});
 b.append(el('p','st-note',typeof t.hint==='function'?t.hint():''));
}
const clean=(o     )=>{const r     ={};for(const k in o)if(o[k]!==undefined)r[k]=o[k];return r;};
const titled=(a        ,s        )=>{const h=el('div','st-title');h.append(document.createTextNode(a));if(s)h.append(el('small','',s));return h;};

/* the fight: the sides, how it is won, the hour and the weather */
const GR=()=>Object.keys(S.arenaGrades).map(k=>[k,k[0].toUpperCase()+k.slice(1)]);
function fight(b     ){
 const D=T.doc,B=D.base;
 b.append(field('Name',text(D.name,v=>v.trim()&&T.patch('name the map',{name:v.trim()}))),field('About it',text(D.note,v=>T.patch('say what it is',{note:v}),{rows:2,hint:'What it asks of a man'})));
 D.sides.forEach((q     ,t        )=>{const set=(v     ,soft          )=>T.patch('change '+q.name,(d     )=>({sides:d.sides.map((e     ,k        )=>k===t?{...e,...v}:e)}),soft),c=el('div','st-card '+(t?'red':'blue'));
  c.append(field('Side',text(q.name,v=>set({name:v.trim()||(t?'Red':'Blue')}))));
  if(B.how!=='battle')c.append(field('Men',num(q.men,v=>set({men:v},true),{min:0,max:40,slide:24,step:1,unit:''})),field('Trained',pick(GR(),q.grade,v=>set({grade:v}))),field('Carry',pick(Object.entries(S.arenaArms).map(([k,v]     )=>[k,v.label]),q.arms,v=>set({arms:v}))),field('Army',pick(Object.entries(S.factions).map(([k,v]     )=>[k,v.name||k]),q.army,v=>set({army:v}))));
  c.append(...jobRows(q.job,(j,soft)=>set({job:j||{how:'seek'}},soft),{own:false}));b.append(c);});
 const R=D.rule,set=(v     ,soft          )=>T.patch('how it is won',(d     )=>({rule:{...d.rule,...v}}),soft);
 b.append(el('div','st-h','How it is won'),field('It ends',pick(Object.entries(S.mapRules).map(([k,v]     )=>[k,v.label]),R.how,k=>{const l=places('any');set({how:k,at:S.mapRules[k].at?(l.some((p     )=>p[0]===R.at)?R.at:l.length?l[0][0]:undefined):undefined});})),el('p','st-note',S.mapRules[R.how].note));
 if(S.mapRules[R.how].at)b.append(field('Where',pick(places('any').length?places('any'):[['','No place yet']],R.at||'',v=>set({at:v||undefined}))));
 if(R.how!=='last'&&R.how!=='none')b.append(field('Whose',chips([[0,D.sides[0].name,'blue'],[1,D.sides[1].name,'red']],R.side,v=>set({side:v}))));
 if(R.how==='take')b.append(field('Kept for',num(R.secs,v=>set({secs:v},true),{min:0,max:600,slide:120,step:1,unit:'s'})),field('By',num(Math.round(R.need*100),v=>set({need:v/100},true),{min:5,max:100,step:5,unit:'%'})));
 if(R.how!=='none')b.append(field('Time',num(R.limit,v=>set({limit:v},true),{min:0,max:3600,slide:900,step:10,unit:'s'})),R.limit?'':el('p','st-note','No time set: the floor\'s own.'));
 const L=D.look,look=(v     )=>T.patch('the hour and the weather',(d     )=>{const q={...d.look,...v};for(const k in q)if(q[k]===undefined)delete q[k];return{look:q};});
 if(B.how!=='battle'){b.append(el('div','st-h','The hour and the weather'),field('Hour',chips([['day','Day'],['dusk','Dusk'],['night','Night']],L.time,v=>look({time:v,lights:undefined}))),field('Weather',pick([['CLEAR','Clear'],['RAIN','Rain'],['SNOWFALL','Snow'],['FOG','Fog'],['STORM','Storm']],L.weather,v=>look({weather:v}))),field('Country',pick(Object.entries(WN.CinderBiomes||S.biomes||{}).map(([k,v]     )=>[k,v.name||v.label||k]),L.biome,v=>look({biome:v}))),field('Month',pick([['','The country\'s own'],...['January','February','March','April','May','June','July','August','September','October','November','December'].map((m,k)=>[String(k+1),m])],L.month?String(L.month):'',v=>look({month:v?+v:undefined}))));
  if(B.how==='floor')b.append(field('Hall lights',chips([['on','Lit'],['dim','Low'],['off','Out']],L.lights||(L.time==='night'?'off':L.time==='dusk'?'dim':'on'),v=>look({lights:v==='on'?undefined:v}))));}
 /* (Quarters 7.424) weapons on the floor, for whoever finds them: how many, their magazines, and how much of each kind */
 const FA=S.floorArmsModel;
 if(FA&&B.how!=='battle'){const Q=FA.spec(D.scatter),put=(v     )=>T.patch('what lies on the floor',{scatter:v||undefined});
  b.append(el('div','st-h','Weapons on the floor'),field('How many',chips(FA.steps.map(([p,l,n]     )=>[p,l,'',n]),Q?Q.per:0,v=>put(v?{per:v,kinds:Q?Q.kinds:{},mags:Q?Q.mags:'in'}:null))));
  if(Q){b.append(field('Magazines',chips(Object.keys(FA.terms).map(k=>[k,FA.terms[k].label,'',FA.terms[k].note]),Q.mags,v=>put({...Q,mags:v}))));
   for(const k of FA.order)b.append(field(FA.kinds[k].label,chips(FA.parts.map(([,l,v]     )=>[v,l]),Q.kinds[k],v=>{const kinds={...Q.kinds,[k]:v};if(FA.order.some((q        )=>kinds[q]))put({...Q,kinds});})));}}
 b.append(el('div','st-h','The ground it is on'));
 if(B.how==='floor')b.append(field('Floor',chips(Object.entries(S.arenaFloors).filter(([k]     )=>k!=='drawn').map(([k,v]     )=>[k,v.label.replace(/^The /,'')+' '+v.L]),B.floor,v=>T.patch('another floor',{base:{how:'floor',floor:v}}))),btn('Take it out to open country',()=>{const n=S.arenaFloors[B.floor].L;T.patch('out to open country',{base:{how:'open',w:n,h:n,edge:'open'}});}));
 else if(B.how==='open')b.append(field('Across',num(B.w,v=>T.patch('a wider map',(d     )=>({base:{...d.base,w:v}}),true),{min:24,max:2000,slide:600,step:10,unit:'m'})),field('Deep',num(B.h,v=>T.patch('a deeper map',(d     )=>({base:{...d.base,h:v}}),true),{min:24,max:2000,slide:600,step:10,unit:'m'})),field('Its edge',chips([['open','Open'],['walls','Walled']],B.edge,v=>T.patch('the edge',(d     )=>({base:{...d.base,edge:v}})))),field('Reads as',chips([['arena','An arena round'],['battle','A battle']],D.style,v=>T.patch('how it reads',{style:v}))));
 else b.append(el('p','st-note','Laid over a battle already made: '+(B.label||'battle')+', number '+B.seed+'. What you take away or add is kept; the ground under it is made from its number each time.'),field('Its men',chips([['theirs','As they were'],['mine','Only the ones put down here']],B.men,v=>T.patch('whose men',(d     )=>({base:{...d.base,men:v}})))));
}
function study(b     ){if(T.studyPanel)T.studyPanel(b,{field,chips,num,btn,pick,el});else b.append(el('p','st-note','…'));}

/* ---- the open door: the record itself, and a script that writes one -------------------------------------------------------------------------------------- */
const HELP=`// Lines of plain JavaScript. What they make is one step: undo takes it all back.
// wall(points, {stuff, h, th, closed, open}), room(x, y, w, d, {stuff}), block(x, y, w, d, h, {stuff})
// prop(kind, x, y, angle), house(x, y, w, d, {kind, storeys}), tree(x, y, kind), wood(x, y, r)
// hill(x, y, r, h), road(points, {w}), river(points, {w}), trench(points), wire(points)
// men(side, who, x, y, angle, {job}), vehicle(side, kind, x, y, angle), place(x, y, w, d, name)
// rnd(a, b), one(list), W and H (the size of the map), items, chosen, clear()
`;
const EXAMPLES     ={
 'A ring of cover':HELP+`const n = 12, r = Math.min(W, H) * 0.28;
for (let i = 0; i < n; i++) {
  const a = i / n * Math.PI * 2;
  prop(one(['crates', 'barrier', 'sandbags']), W / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a), a + Math.PI / 2);
}`,
 'A maze':HELP+`// every cell is cut through to a neighbour nobody has been in yet, and back when there is none
const c = 4, nx = Math.floor(W * 0.6 / c), ny = Math.floor(H * 0.7 / c), x0 = (W - nx * c) / 2, y0 = (H - ny * c) / 2;
const seen = new Set(['0,0']), cut = new Set(), walk = [[0, 0]];
while (walk.length) {
  const [x, y] = walk[walk.length - 1];
  const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b])
    .filter(([a, b]) => a >= 0 && b >= 0 && a < nx && b < ny && !seen.has(a + ',' + b));
  if (!next.length) { walk.pop(); continue; }
  const [a, b] = one(next);
  seen.add(a + ',' + b); cut.add([Math.min(x, a), Math.min(y, b), a !== x ? 'e' : 's'].join()); walk.push([a, b]);
}
for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
  const X = x0 + x * c, Y = y0 + y * c;
  if (x + 1 < nx && !cut.has([x, y, 'e'].join())) wall([[X + c, Y], [X + c, Y + c]]);
  if (y + 1 < ny && !cut.has([x, y, 's'].join())) wall([[X, Y + c], [X + c, Y + c]]);
}
wall([[x0, y0], [x0 + nx * c, y0], [x0 + nx * c, y0 + ny * c], [x0, y0 + ny * c]],
  { closed: true, open: [{ how: 'door', s: nx * c + ny * c / 2, w: 2 }, { how: 'door', s: 2 * nx * c + ny * c * 1.5, w: 2 }] });`,
 'A street of houses':HELP+`road([[0, H / 2], [W, H / 2]], { w: 7, pave: 2 });
for (let x = 14; x < W - 14; x += 18) for (const s of [-1, 1]) {
  if (rnd(0, 1) < 0.2) { wood(x, H / 2 + s * 16, 5); continue; }
  house(x, H / 2 + s * 15, Math.round(rnd(9, 13)), Math.round(rnd(7, 10)), { storeys: one([1, 1, 2]), front: s < 0 ? 's' : 'n', seed: Math.floor(rnd(1, 9999)) });
}`,
 'Trees along what is chosen':HELP+`// choose a road first
for (const i of chosen) if (i.p) for (let k = 0; k + 1 < i.p.length; k++) {
  const [a, b] = [i.p[k], i.p[k + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  for (let s = 4; s < L; s += 9) for (const e of [-1, 1]) tree(a[0] + ux * s - uy * e * (i.w / 2 + 3), a[1] + uy * s + ux * e * (i.w / 2 + 3), 'broadleaf');
}`};
T.script=(src        )=>{
 const out       =[],add=(i     )=>{out.push(i);return i;},D=T.doc,[w,h]=T.size(),opt=(o     )=>o||{};let wipe=false;
 const api     ={add,W:w,H:h,items:D.items,chosen:T.selected(),clear:()=>{wipe=true;},rnd:(a        ,b        )=>a+Math.random()*(b-a),one:(l       )=>l[Math.floor(Math.random()*l.length)],
  wall:(p     ,o     )=>add({t:'wall',p,...opt(o)}),room:(x        ,y        ,a        ,b        ,o     )=>{o=opt(o);const door=o.open||[{s:a/2,w:1,how:'door',top:2.1}];return add({t:'wall',closed:true,p:[[x-a/2,y-b/2],[x+a/2,y-b/2],[x+a/2,y+b/2],[x-a/2,y+b/2]],...o,open:door});},
  block:(x        ,y        ,a        ,b        ,c        ,o     )=>add({t:'block',x,y,w:a,d:b,h:c,...opt(o)}),prop:(k        ,x        ,y        ,yaw        ,o     )=>add({t:'prop',k,x,y,yaw:yaw||0,...opt(o)}),house:(x        ,y        ,a        ,b        ,o     )=>add({t:'house',x,y,w:a,d:b,seed:1+Math.floor(Math.random()*9999),...opt(o)}),
  tree:(x        ,y        ,k        )=>add({t:'tree',x,y,k:k||'broadleaf',seed:1+Math.floor(Math.random()*99999)}),wood:(x        ,y        ,r        ,o     )=>add({t:'wood',x,y,r,seed:1+Math.floor(Math.random()*99999),...opt(o)}),bush:(x        ,y        ,r        )=>add({t:'bush',x,y,r}),hill:(x        ,y        ,r        ,z        )=>add({t:'hill',x,y,r,h:z}),crater:(x        ,y        ,r        )=>add({t:'crater',x,y,r,h:r*.36}),
  road:(p     ,o     )=>add({t:'road',p,curve:true,...opt(o)}),river:(p     ,o     )=>add({t:'river',p,curve:true,...opt(o)}),trench:(p     ,o     )=>add({t:'trench',p,...opt(o)}),wire:(p     ,o     )=>add({t:'wire',p,...opt(o)}),mines:(x        ,y        ,a        ,b        ,n        ,o     )=>add({t:'mines',x,y,w:a,d:b,n,...opt(o)}),
  lamp:(x        ,y        ,k        ,o     )=>add({t:'lamp',x,y,k,...opt(o)}),car:(x        ,y        ,yaw        )=>add({t:'car',x,y,yaw:yaw||0}),men:(s        ,who        ,x        ,y        ,yaw        ,o     )=>add({t:'men',side:s,who,x,y,yaw:yaw||0,...opt(o)}),vehicle:(s        ,k        ,x        ,y        ,yaw        ,o     )=>add({t:'vehicle',side:s,k,x,y,yaw:yaw||0,...opt(o)}),
  start:(s        ,x        ,y        ,a        ,b        )=>add({t:'start',side:s,x,y,w:a,d:b}),place:(x        ,y        ,a        ,b        ,n        )=>add({t:'goal',x,y,w:a,d:b,n})};
 const names=Object.keys(api);new Function(...names,'"use strict";\n'+src)(...names.map(k=>api[k]));   // (typed by whoever is at the table; a map never carries one)
 if(!out.length&&!wipe)return 0;
 T.begin('run a script');try{if(wipe)T.change('',(d     )=>({...d,items:[]}));const g='g'+Math.floor(Math.random()*1e6).toString(36),made=T.add('',out.map(i=>({...i,g:i.g||g})),{select:true}),d2=T.bridges(T.doc);if(d2!==T.doc)T.change('',d2);return made.length;}finally{T.end();}
};
let codeOf='script';
function code(b     ){
 b.append(chips([['script','A script'],['record','The record']],codeOf,v=>{codeOf=v;sidePanel();}));
 const t=el('textarea','st-code')                       ,err=el('div','st-err');t.spellcheck=false;t.setAttribute('aria-label',codeOf==='script'?'Script':'The record of the map');
 if(codeOf==='script'){let was='';try{was=localStorage.getItem('cinderline.map.script')||'';}catch(e){}t.value=was||EXAMPLES['A ring of cover'];t.rows=22;
  b.append(el('p','st-note','For what would take too long by hand. It stays in this browser and is never part of a map.'),field('Start from',pick([['','…'],...Object.keys(EXAMPLES).map(k=>[k,k])],'',k=>{if(EXAMPLES[k])t.value=EXAMPLES[k];})),t,err);const r=el('div','st-row');r.append(btn('Run it',()=>{err.textContent='';try{localStorage.setItem('cinderline.map.script',t.value);}catch(e){}try{const n=T.script(t.value);T.say(n?n+' things made: CTRL-Z takes them back':'It made nothing');}catch(e     ){err.textContent=String(e&&e.message||e);}},'on'));b.append(r);}
 else{const l=T.selected(),all=!l.length;t.value=all?M.text(T.doc):JSON.stringify(l.length===1?l[0]:l,null,1);t.rows=26;
  b.append(el('p','st-note',all?'The whole map as it is kept. Change it here and put it back.':'What is chosen. Change it here and put it back.'),t,err);const r=el('div','st-row');r.append(btn('Put it back',()=>{err.textContent='';try{const j=JSON.parse(t.value);if(all){const d=S.mapClean(j);T.change('write the record',d);if(d.lost)T.say(d.lost+' things were not understood and left out','bad');}else{const by=new Map((Array.isArray(j)?j:[j]).map((i     )=>[i.id,i]));T.edit('write the record',l.map((i     )=>i.id),(i     )=>by.get(i.id)||i);}}catch(e     ){err.textContent=String(e&&e.message||e);}},'on'),btn('Copy',()=>{navigator.clipboard&&navigator.clipboard.writeText(t.value);T.say('Copied');}));b.append(r);}
}

/* ---- the foot, and what is said ------------------------------------------------------------------------------------------------------------------------------ */
const hintEl=el('span','st-hint'),atEl=el('span','st-at');foot.append(hintEl,atEl);let sayT     =0;
T.on('say',(t        ,kind        )=>{said.textContent=t;said.className='st-ui on '+kind;clearTimeout(sayT);sayT=setTimeout(()=>said.classList.remove('on'),kind==='bad'?4200:2200);});
T.on('tick',(_        ,now        )=>{
 const t=T.cur,h=t&&t.hint?typeof t.hint==='function'?t.hint():t.hint:'';if(hintEl.textContent!==h)hintEl.textContent=h;
 const p=T.over&&T.at,s=p?p.x.toFixed(1)+', '+p.y.toFixed(1)+(T.rough||Math.abs(p.z)>.05?'  '+(p.z>=0?'+':'')+p.z.toFixed(1)+' m':'')+(T.contours().on&&T.contours().step?'  ·  a line every '+T.contours().step+' m':''):'';if(atEl.textContent!==s)atEl.textContent=s;
 if(sideDue&&now>sideWait&&!T.holding()){const a     =document.activeElement;if(a&&sideEl.contains(a)&&a.matches('input,textarea,select')){sideWait=now+200;return;}sideWait=now+60;sidePanel();}
});
T.on('doc',()=>{state();sideNow();});T.on('sel',()=>{if(T.sel.size&&tab!=='code')tab='this';state();sideNow();});T.on('tool',()=>{const k=T.cur.key;for(const g in GROUP)if(GROUP[g].includes(k)&&!(g!==group&&inGroup(group))){if(!inGroup(group))group=g;break;}if(!['select','sight','tape','erase'].includes(k)&&k!=='path'&&k!=='point'){if(T.sel.size&&k!=='stamp')T.select([]);tab=tab==='code'||tab==='study'?tab:'this';}if(k==='sight')tab='this';tray();sideNow();});T.on('view',state);T.on('drafted',state);
T.on('open',()=>{buildTop();buildRail();document.body.append(...PARTS);sideEl.classList.toggle('shut',innerWidth<1000);});
T.on('loaded',(_     ,back          )=>{if(!back){group='wall';open=false;tab='this';}state();tray();sidePanel();});
T.on('loaded',()=>{if(shelf.classList.contains('on')){shelf.classList.remove('on');T.modal=null;}});
T.on('close',()=>{for(const p of PARTS)p.remove();shutMenu();shutSeek();shelf.classList.remove('on');T.modal=null;document.body.classList.remove('sand-bare');});

/* ---- under the right button ------------------------------------------------------------------------------------------------------------------------------------- */
let menuEl     =null;const shutMenu=()=>{if(menuEl){menuEl.remove();menuEl=null;}};
function menuAt(x        ,y        ,list       ){shutMenu();menuEl=ui('div','stMenu');for(const q of list){if(!q)continue;if(q==='-'){if(menuEl.lastChild&&menuEl.lastChild.tagName!=='HR')menuEl.append(el('hr'));continue;}const b=el('button','')                     ;b.type='button';b.append(document.createTextNode(q[0]),el('i','',q[1]||''));b.onclick=()=>{shutMenu();q[2]();};menuEl.append(b);}
 document.body.append(menuEl);const r=menuEl.getBoundingClientRect();menuEl.style.left=clamp(x,4,innerWidth-r.width-6)+'px';menuEl.style.top=clamp(y,4,innerHeight-r.height-6)+'px';}
T.on('press',shutMenu);addEventListener('pointerdown',(e     )=>{if(menuEl&&!menuEl.contains(e.target))shutMenu();},true);
T.on('menu',(e     )=>{
 if(T.cur.key!=='select'){T.take('select');return;}
 const p=T.pick(e.x,e.y),i=p.id&&T.item(p.id);
 if(i){if(!T.sel.has(i.id))T.select(T.group(i.id));const l=T.selected(),one=l.length===1,n=i.t==='wall'?T.near(i.p,p.x??p.g.x,p.y??p.g.y,i.closed):null,put=(k        )=>()=>{X.hole.how={k};X.hole.w=null;X.hole.find(e);const w=X.hole.w;if(w){X.hole.up({...e,ctrl:false});T.take('select');}};
  return menuAt(e.x,e.y,[n&&['Door here','',put('door')],n&&['Window here','',put('window')],n&&['Gap here','',put('gap')],'-',i.t==='men'&&one&&['Give them a route','',()=>T.take('path')],i.t==='house'&&one&&['Another plan','',()=>T.edit('another plan',[i.id],(q     )=>({...plain(q),seed:(q.seed*7+13)%99991}))],i.t==='house'&&one&&T.apart&&['Take to pieces','',()=>T.apart(i)],'-',['Copy it here','CTRL-D',T.twin],['Copy','CTRL-C',T.copy],['Turn a quarter','R',()=>T.spin(PI/2)],['Turn over, left to right','X',()=>T.mirror('x')],['Turn over, top to bottom','SHIFT-X',()=>T.mirror('y')],'-',l.length>1&&[l[0].g&&l.every((q     )=>q.g===l[0].g)?'Ungroup':'Group','CTRL-G',T.together],['Lock','CTRL-L',T.lockUp],['Keep as a piece','',keepPiece],'-',['Bring it into view','F',frame],['Delete','DEL',T.kill]]);}
 if(p.ref&&T.doc.base.how==='battle'){const o=p.ref;return menuAt(e.x,e.y,[['Take this away','',()=>T.takeAway({...p,piece:true})],o.building!=null&&['Take the whole building away','',()=>T.takeAway(p)]]);}
 const g=p.g,here=(k        ,how     )=>()=>{const it=S.mapItem({t:k,x:T.grid(g.x),y:T.grid(g.y),...how});if(it)T.add('put down '+T.nameOf(it).toLowerCase(),[it]);};
 const locked=T.doc.items.some((q     )=>q.lock);
 menuAt(e.x,e.y,[g&&(T.clip?['Paste here','CTRL-V',()=>T.paste()]:null),g&&[T.doc.sides[0].name+' section here','',here('men',{side:0,who:'section',yaw:T.view.yaw})],g&&[T.doc.sides[1].name+' section here','',here('men',{side:1,who:'section',yaw:T.view.yaw})],g&&['A place here','',here('goal',{w:8,d:8})],g&&['Stand here and look','K',()=>{T.at=g;T.over=true;T.mode('walk');}],'-',['Choose everything','CTRL-A',all],locked&&['Unlock all','',()=>T.edit('unlock',T.doc.items.map((q     )=>q.id),(q     )=>q.lock?drop(q,'lock'):q)],['Bring it all into view','F',()=>{T.select([]);T.frameUp();}]]);
});
const all=()=>T.select(T.doc.items.filter((i     )=>!i.lock).map((i     )=>i.id));
const keepPiece=()=>{const l=T.selected();if(!l.length)return;const name=T.nameOf(l[0])+(l.length>1?' and '+(l.length-1):''),b=T.bounds(l);keepMine([...mine(),{label:name,items:l.map((i     )=>T.shift(i,-Math.round(b.x*2)/2,-Math.round(b.y*2)/2,true))}]);group='piece';open=true;T.say('Kept under Pieces');tray();};

/* ---- the shelf -------------------------------------------------------------------------------------------------------------------------------------------------------- */
const save=async()=>{const d=T.doc;let id=d.id;if(!id||id==='map'||id==='arena')id=M.newId(d.name);if(id!==d.id){T.doc=d;T.change('',{...d,id});}try{const r=await M.put(T.doc,T.picture(320));T.saved=true;T.say('Kept as '+T.doc.name+(r.where==='disk'?', in maps/'+r.id+'.json':', in this browser'));}catch(e     ){T.say(String(e&&e.message||e),'bad');}state();};
const asFile=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([M.text(T.doc)],{type:'application/json'}));a.download=(T.doc.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')||'map')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);};
const readIn=(t        )=>{const j=JSON.parse(t);if(!j||j.format!=='cinderline-map')throw new Error('That is not a map from the sand table.');return S.mapClean(j);};
function load(d     ,o      ){shelf.classList.remove('on');T.modal=null;T.load(d,o);}
let floorPick='cell',mk     ={w:160,h:120,biome:'summer',edge:'open'};
const mapTile=(name        ,line        ,picture     ,f     ,x      )=>{const b=el('div','st-map');b.setAttribute('role','button');b.tabIndex=0;b.append(picture,el('b','',name),el('p','',line));b.onclick=f;b.onkeydown=(e     )=>{if(e.key==='Enter')f();};if(x){const q=el('button','x','✕')                     ;q.type='button';q.title='Put it in the bin';q.onclick=(e     )=>{e.stopPropagation();x();};b.append(q);}return b;};
const ago=(t        )=>{const s=(Date.now()-t)/1000;return s<90?'just now':s<5400?Math.round(s/60)+' minutes ago':s<129600?Math.round(s/3600)+' hours ago':new Date(t).toLocaleDateString();};
async function openShelf(){
 const box=el('div','in');shelf.replaceChildren(box);shelf.classList.add('on');T.modal=(e     )=>{if(e.code==='Escape'){e.preventDefault();if(menuEl)shutMenu();else{shelf.classList.remove('on');T.modal=null;}}else if(e.code==='Enter'||e.code==='Space'){const a     =document.activeElement;if(a&&a.classList&&a.classList.contains('st-map')){e.preventDefault();a.click();}}return true;};
 const h=el('header'),l=el('div');l.append(el('h2','','The sand table'),el('p','','Draw your own ground and your own fight on it. Begin from anything here, change what you like, and play it at once.'));const r=el('div','st-row');
 const file=el('input')                    ;file.type='file';file.accept='.json,application/json';file.style.display='none';file.onchange=async()=>{const f=file.files&&file.files[0];if(!f)return;try{load(readIn(await f.text()));}catch(e     ){T.say(String(e&&e.message||e),'bad');}};
 r.append(btn('Bring in a file',()=>file.click()),btn('Save this one as a file',asFile),btn('Back to the table',()=>{shelf.classList.remove('on');T.modal=null;},'on'),file);h.append(l,r);box.append(h);
 const own=el('div','grid'),oh=el('h3','','Your maps');box.append(oh,own);own.append(el('p','st-note','Looking…'));
 if(T.samples&&T.samples.length){const g=el('div','grid'+(views?' big':''));for(const s of T.samples){const d=S.mapClean(s.doc());g.append(mapTile(d.name,s.line,viewOf(d.name,tilePlan(d)),()=>load({...d,id:'map'})));}box.append(el('h3','','Ready to play and to pull apart'),g);}
 const ah=el('h3','','From the arena'),ag=el('div','grid'),fc=el('div');const floors=()=>{fc.replaceChildren(chips(Object.entries(S.arenaFloors).filter(([k]     )=>k!=='drawn').map(([k,v]     )=>[k,v.label+', '+v.L+' m']),floorPick,v=>{floorPick=v;floors();}));ag.replaceChildren();for(const k of S.arenaProblemKeys||Object.keys(S.arenaProblems)){const q=S.arenaProblems[k];if(!q||!q.sizes.includes(floorPick))continue;const spec={floor:floorPick,problem:k,match:k==='house'?'4:2':k==='box'?'2:8':k==='gauntlet'?'4:6':floorPick==='cell'?'3:3':'8:8',tiers:['regular','regular'],arms:'rifles'},d=S.mapFromArena(spec,1);ag.append(mapTile(q.label,q.asks||'',tilePlan(d),()=>load(d)));}};floors();
 box.append(ah,fc,ag);fc.style.marginBottom='10px';
 const mkEl=el('div','make'),lab=(t        ,c     )=>{const q=el('label','',t);q.append(c);return q;},nn=(k        )=>{const i=el('input')                    ;i.type='number';i.min='24';i.max='2000';i.step='10';i.value=String(mk[k]);i.style.width='84px';i.onchange=()=>{mk[k]=clamp(+i.value||120,24,2000);i.value=String(mk[k]);};return i;};
 mkEl.append(lab('Across, m',nn('w')),lab('Deep, m',nn('h')),lab('Country',pick(Object.entries(WN.CinderBiomes||S.biomes||{}).map(([k,v]     )=>[k,v.name||v.label||k]),mk.biome,v=>{mk.biome=v;})),lab('Its edge',pick([['open','Open'],['walls','Walled']],mk.edge,v=>{mk.edge=v;})),btn('Begin',()=>{const d=S.mapBlank({how:'open',w:mk.w,h:mk.h,edge:mk.edge},'New country');d.look.biome=mk.biome;load(d);},'on'));
 box.append(el('h3','','Open country, any size'),mkEl);
 const list=await M.list();own.replaceChildren();if(!list.length)own.append(el('p','st-note','None kept yet. CTRL-S keeps the one on the table'+(M.disk?', as a file in maps/ beside the game.':', in this browser.')));
 for(const m of list){const p     =m.thumb?el('img'):document.createElement('canvas');if(m.thumb)p.src=m.thumb;own.append(mapTile(m.name||m.id,m.items+' things, '+ago(m.saved)+(m.where==='disk'?'':' · this browser only'),p,async()=>{const d=await M.get(m.id);if(d)load(d,{saved:true});else T.say('It could not be read','bad');},async()=>{await M.remove(m.id);T.say(m.name+' is in the bin (maps/trash)');openShelf();}));}
}
T.on('shelf',()=>openShelf());

/* ---- anything by its name ------------------------------------------------------------------------------------------------------------------------------------------------ */
let seekEl     =null;const shutSeek=()=>{if(seekEl){seekEl.remove();seekEl=null;if(!shelf.classList.contains('on'))T.modal=null;}};
function index(){const L       =[],add=(name        ,where        ,f     )=>L.push({name,where,f});
 for(const [k,v] of Object.entries     (S.mapStuff))add(v.label+' wall','Walls',use('wall',{stuff:k,h:undefined,th:undefined}));for(const [k,v] of Object.entries     (T.holes))add(v.label,'Walls',use('hole',{k}));add('Room','Walls',use('room'));add('One building','Walls',use('plan'));add('Block','Walls',use('block'));
 for(const k of S.mapHouses)add(k[0].toUpperCase()+k.slice(1),'Houses',use('house',{kind:k}));for(const [k,v] of Object.entries     (S.mapProps))add(v.label,'Things',use('prop',{k,s:undefined}));add('Parked car','Things',use('car'));for(const [k,v] of Object.entries     (S.mapLamps))add(v,'Lamps',use('lamp',{k}));for(const [k,v] of Object.entries     (S.mapThings))add(v,'To pick up',use('thing',{k}));
 for(const [k,v] of Object.entries     (T.brushes))add(v+' the land','Land',use('shape',{k}));for(const [k,n] of [['ramp','Ramp'],['hill','Hill'],['crater','Crater'],['river','River'],['trench','Trench']])add(n,'Land',use(k));for(const k of ['asphalt','setts','concrete','gravel','dirt','track'])add('Road, '+k,'Land',use('road',{surface:k}));for(const [k,v] of Object.entries     (T.laid))add('Lay '+v[0].toLowerCase(),'Land',use('paint',{k}));for(const [k,v] of Object.entries     (S.mapPatches))add(v,'Land',use('patch',{k}));
 for(const k of Object.keys(S.treeModel.kinds))add(treeName(k),'Growth',use('tree',{k}));add('Wood','Growth',use('wood'));add('Bush','Growth',use('bush'));for(const [k,v] of Object.entries     (S.mapWho))for(const s of [0,1])add(v.label+', '+T.doc.sides[s].name,'Men',use('men',{who:k,side:s,n:undefined}));for(const k of vehicles())add(vname(k),'Vehicles',use('vehicle',{k}));
 for(const [k,n] of [['start','Start'],['goal','Place'],['text','Note'],['wire','Barbed wire'],['mines','Minefield'],['tape','Tape measure'],['sight','Sight'],['erase','Rubber']])add(n,'Tools',use(k));for(const [,v] of Object.entries     (T.pieces||{}))add(v.label,'Pieces',()=>{X.stamp.how={items:v.items,name:v.label,whole:true};T.take('stamp');});
 add('Play','Do',()=>T.play());add('Save','Do',save);add('Save as a file','Do',asFile);add('Your maps','Do',openShelf);add('Plan or picture','Do',()=>T.mode(T.view.mode==='plan'?'3d':'plan'));add('Walk about in it','Do',()=>T.mode('walk'));add('Unlock everything','Do',()=>T.edit('unlock',T.doc.items.map((q     )=>q.id),(q     )=>q.lock?drop(q,'lock'):q));
 for(const i of T.doc.items)if(i.n||i.name)add(i.n||i.name,'On the table',()=>{T.take('select');T.select([i.id]);frame();});return L;}
function seek(){
 shutSeek();seekEl=ui('div','stSeek');const q=el('input')                    ,out=el('div');q.placeholder='Sandbags, oak, machine gun, undo…';q.setAttribute('aria-label','Find anything');seekEl.append(q,out);document.body.append(seekEl);const L=index();let at=0,hits       =[];
 const show=()=>{const w=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);hits=(w.length?L.map(e=>{const n=e.name.toLowerCase(),t=n+' '+e.where.toLowerCase();return{e,s:w.every(k=>t.includes(k))?(n.startsWith(w[0])?0:n.includes(' '+w[0])?1:2)+n.length*.01:99};}).filter(h=>h.s<99).sort((a,b)=>a.s-b.s).map(h=>h.e):L.filter(e=>e.where==='Do'||e.where==='On the table')).slice(0,40);at=clamp(at,0,Math.max(0,hits.length-1));out.replaceChildren(...hits.map((h,k)=>{const b=el('button',k===at?'on':'');b.append(document.createTextNode(h.name),el('i','',h.where));b.onclick=()=>{shutSeek();h.f();};return b;}));if(!hits.length)out.append(el('p','st-note','  Nothing by that name'));};
 q.oninput=()=>{at=0;show();};show();q.focus();
 T.modal=null;T.seeking=(e     )=>{if(e.type!=='keydown')return;if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();at=clamp(at+(e.code==='ArrowDown'?1:-1),0,hits.length-1);show();const b     =out.children[at];if(b)b.scrollIntoView({block:'nearest'});}else if(e.code==='Enter'){e.preventDefault();const h=hits[at];shutSeek();if(h)h.f();}else if(e.code==='Escape'){e.preventDefault();shutSeek();}};
}
/* (typing in the box is a field's typing, so its arrows and its ENTER are heard here, ahead of the table's own keys) */
{const ear=T.ear;T.ear=(e     )=>{if(seekEl&&T.seeking&&(e.type!=='keydown'||['ArrowDown','ArrowUp','Enter','Escape'].includes(e.code))){T.seeking(e);return true;}return ear(e);};}
addEventListener('pointerdown',(e     )=>{if(seekEl&&!seekEl.contains(e.target))shutSeek();},true);

/* ---- the keys --------------------------------------------------------------------------------------------------------------------------------------------------------------- */
const K=T.keys,rep=(f     )=>{f.repeat=true;return f;},grp=(k        )=>()=>{group=k;open=true;T.take(FIRST[k]);tray();};
Object.assign(K,{'^KeyZ':rep(()=>T.undo()),'^+KeyZ':rep(()=>T.redo()),'^KeyY':rep(()=>T.redo()),'^KeyC':()=>T.copy(),'^KeyX':()=>{if(T.copy())T.remove(T.sel,'cut');},'^KeyV':()=>T.paste(),'^KeyD':rep(()=>T.twin()),'^KeyA':all,'^KeyG':()=>T.together(),'^KeyL':()=>T.lockUp(),'^KeyS':save,'^Enter':()=>T.play(),'^KeyK':seek,Slash:seek,Delete:()=>T.kill(),Backspace:()=>T.kill(),
 KeyV:()=>T.take('select'),KeyB:grp('wall'),KeyO:()=>{group='wall';open=true;T.take('hole');},KeyH:grp('house'),KeyC:grp('thing'),KeyL:grp('land'),KeyN:grp('tree'),KeyM:grp('men'),KeyU:()=>T.take('erase'),KeyJ:()=>T.take('tape'),KeyI:()=>T.take('sight'),KeyG:()=>{T.opts.grid=!T.opts.grid;state();},KeyY:()=>{if(T.dim(T.doc))workLight();},KeyZ:()=>T.roofs(!T.opts.roofs),KeyT:()=>T.mode(T.view.mode==='plan'?'3d':'plan'),KeyK:()=>T.mode(T.view.mode==='walk'?'3d':'walk'),KeyF:frame,KeyP:()=>T.play(),
 KeyR:()=>T.spin(PI/2),'+KeyR':()=>T.spin(-PI/2),Period:rep(()=>T.spin(PI/12)),Comma:rep(()=>T.spin(-PI/12)),KeyX:()=>T.mirror('x'),'+KeyX':()=>T.mirror('y'),
 PageUp:rep(()=>height(1)),PageDown:rep(()=>height(-1)),Tab:()=>document.body.classList.toggle('sand-bare'),
 Escape:()=>{if(menuEl)shutMenu();else if(T.view.mode==='walk')T.mode('3d');else if(T.cur.key!=='select')T.take('select');else if(T.sub){T.sub=null;T.tell('sel');}else if(T.sel.size)T.select([]);}});
RAIL.slice(0,10).forEach(([k,,tool],n)=>{K['Digit'+(n+1)%10]=()=>{if(tool)T.take(tool);else{group=k;open=true;if(FIRST[k])T.take(FIRST[k]);tray();}};});
/* taller or lower: the height of what is chosen or in the hand, or how far off the floor a thing stands with SHIFT */
const height=(d        )=>{const up=(i     )=>T.shift1?(i.z!=null||i.t==='prop'||i.t==='block'||i.t==='wall'?{...i,z:Math.max(0,Math.round(((i.z||0)+d*.1)*100)/100)||undefined}:i):i.t==='house'?{...i,storeys:clamp(i.storeys+d,1,5)}:i.t==='hill'?{...i,h:i.h+d*.25}:i.h!=null?{...i,h:Math.max(.2,Math.round((i.h+d*.1)*100)/100)}:i;
 if(T.sel.size)T.edit('change a height',T.sel,up,true);else if(T.cur&&T.cur.how&&S.mapStuff[T.cur.how.stuff]){const h=T.cur.how,D=S.mapStuff[h.stuff];T.cur.how={...h,h:Math.max(.2,Math.round(((h.h||D.h)+d*.1)*100)/100)};T.cur.show&&T.cur.show();sideNow();}else if(T.cur&&T.cur.key==='hill'){T.cur.how={...T.cur.how,h:T.cur.how.h+d*.25};T.cur.show();sideNow();}else if(T.cur&&T.cur.key==='house'){T.cur.how={...T.cur.how,storeys:clamp(T.cur.how.storeys+d,1,5)};T.cur.show();sideNow();tray();}};
T.on('key',(c        )=>{if(c==='KeyS')save();else if(c==='Enter')T.play();});
T.save=save;T.shelf=openShelf;T.sketch=sketch;T.tab=(k        )=>{tab=k;sidePanel();};T.sideNow=sideNow;
})();

               
