/* GENERATED from src/sand-tools.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The sand table's tools (7.406): what a hand does on it. sand-table.ts has the table; each tool here is told of a press,
   a move and a letting go, and changes the record through it, so every one of them can be undone and none of them knows
   anything of the battle but the makers it asks for.

   THE THING IN THE HAND. A thing about to be put down is put down already, under the pointer, by the maker that will make
   it (map-build.ts), and taken up again as the pointer moves: what is seen is the crate itself, or the wall, or the men
   standing where they would stand, and not a sketch of it.

   WHAT A WALL CATCHES. The ends of other walls first, then a straight or a square run, then the line of a wall, then the
   grid (sand-table.ts snap). Where two walls meet at a point they are taken as joined: pull the corner and both come. */
(function(){
'use strict';
const WN     =window,S=WN.CinderSim&&WN.CinderSim.Simulation,T=WN.CinderSandTable;if(!S||!T)return;
const {clamp,INK}=T,PI=Math.PI,V=T.view,X=T.tools,LAND=new Set        (S.mapGroundKinds);
const rd=(v        )=>Math.round(v*100)/100,m1=(v        )=>(Math.round(v*10)/10).toFixed(1)+' m';
const hgt=(x        ,y        )=>T.height(x,y);

/* ---- the thing in the hand ------------------------------------------------------------------------------------------------ */
const GID='-hand-';
let want     =null,wkey='',has     =null,hkey='',hsim     =null;
T.hand=(i     )=>{want=i?S.mapItem({...i,id:GID}):null;wkey=want?JSON.stringify(want):'';};
T.on('tick',()=>{
 if(sim!==hsim){hsim=sim;has=null;hkey='';}
 if(wkey===hkey||!sim.onTable)return;
 if(has&&!LAND.has(has.t))S.mapLift(sim,GID);
 has=want;hkey=wkey;
 if(has&&!LAND.has(has.t)&&has.t!=='start'&&has.t!=='goal'&&has.t!=='text'&&has.t!=='plan'&&has.t!=='wood')try{S.mapPut(sim,has);}catch(e){}
});
const drawHand=(col         )=>{if(want)T.outline(want,col||INK.sel,1.8,{fill:'rgba(242,196,107,.12)'});};
const guides=(s     )=>{if(!s)return;for(const l of s.lines||[])T.line3([[l[0][0],l[0][1],hgt(l[0][0],l[0][1])+.05],[l[1][0],l[1][1],hgt(l[1][0],l[1][1])+.05]],'rgba(111,206,138,.9)',1,{dash:[4,4],under:false});if(s.tag==='end')T.dot(T.proj(s.x,s.y,hgt(s.x,s.y)),6,'rgba(111,206,138,.25)',INK.green);};
const cross=(s     )=>{const p=s&&T.proj(s.x,s.y,hgt(s.x,s.y));if(!p)return;const c=T.g;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.2;c.beginPath();c.moveTo(p[0]-7,p[1]);c.lineTo(p[0]+7,p[1]);c.moveTo(p[0],p[1]-7);c.lineTo(p[0],p[1]+7);c.stroke();};
const once=(e     )=>{if(e.ctrl)T.take('select');};   // (Ctrl held: the one, and the hand is empty again)

/* ---- walls, and everything else drawn point by point: roads, rivers, trenches, wire ------------------------------------------ */
function liner(key        ,o     ){
 const t     ={cursor:'crosshair',label:o.label,how:o.how||{},pts:[]              ,s:null,
  make(p            ,closed          ){return o.make(p,t.how,closed);},
  snap(){const l=t.pts[t.pts.length-1];let base=0;if(t.pts.length>1){const a=t.pts[t.pts.length-2];base=Math.atan2(l[1]-a[1],l[0]-a[0]);}
   t.s=T.snap(T.at,{from:l,base,ends:o.ends!==false});return t.s;},
  show(){const q=t.s;if(!q||!t.pts.length){T.hand(null);return;}const p=[...t.pts,[rd(q.x),rd(q.y)]];if(Math.hypot(p[p.length-1][0]-p[p.length-2][0],p[p.length-1][1]-p[p.length-2][1])<.05)p.pop();T.hand(p.length>1?t.make(p):null);},
  down(e     ){t.snap();if(!t.s)return;const q=[rd(t.s.x),rd(t.s.y)],f=t.pts[0],l=t.pts[t.pts.length-1];
   if(l&&Math.hypot(l[0]-q[0],l[1]-q[1])<.05){t.right();return;}
   if(o.closes&&t.pts.length>2&&Math.hypot(f[0]-q[0],f[1]-q[1])<.06){t.put(true);return;}
   t.pts.push(q);t.fresh=t.pts.length===1;t.show();},
  move(e     ){t.snap();t.show();},
  up(e     ){/* pressed, pulled and let go: one length, end to end */
   if(e.far>14&&t.fresh){t.snap();const q=[rd(t.s.x),rd(t.s.y)],l=t.pts[t.pts.length-1];if(Math.hypot(l[0]-q[0],l[1]-q[1])>.2){t.pts.push(q);if(!o.long)t.put();}}t.fresh=false;},
  put(closed          ){const p=t.pts;t.pts=[];T.hand(null);if(p.length>(o.least||2)-1){const i=t.make(p,closed);if(i){T.add('draw '+o.what,[i],{select:false});}}},
  right(){if(!t.pts.length)return false;t.put();return true;},twice(){if(t.pts.length)t.right();},
  stop(){t.pts=[];t.s=null;T.hand(null);},
  press(c        ){if(c==='Enter'&&t.pts.length){t.put();return true;}if((c==='Backspace'||c==='Delete')&&t.pts.length){t.pts.pop();t.show();return true;}if(c==='Escape'&&t.pts.length){t.pts=[];T.hand(null);return true;}
   if(c==='KeyC'&&o.closes&&t.pts.length>2){t.put(true);return true;}return false;},
  hint(){return t.pts.length?(t.pts.length>1?'Click for the next point · right-click or ENTER to finish'+(o.closes?' · C to close it':'')+' · BACKSPACE takes one back':'Click for the other end'):o.hint||'Click for each point, or press and pull for one length';},
  draw(){if(t.s){guides(t.s);cross(t.s);}if(want)drawHand();
   for(const q of t.pts)T.dot(T.proj(q[0],q[1],hgt(q[0],q[1])),3.5,'#fff','rgba(8,12,15,.8)');
   const l=t.pts[t.pts.length-1];if(l&&t.s){const L=Math.hypot(t.s.x-l[0],t.s.y-l[1]);if(L>.05){let a=T.norm(Math.atan2(t.s.y-l[1],t.s.x-l[0]))*180/PI;a=Math.round(-a*10)/10;const all=T.doc?S.mapLen([...t.pts,[t.s.x,t.s.y]]):L;T.label3((l[0]+t.s.x)/2,(l[1]+t.s.y)/2,hgt(t.s.x,t.s.y),m1(L)+(t.pts.length>1?'  ·  '+m1(all)+' in all':'')+'  '+Math.round(a<0?a+360:a)+'°',{bold:true,up:18});}}}
 };X[key]=t;return t;
}
liner('wall',{label:'Wall',what:'a wall',closes:true,how:{stuff:'panel'},make:(p            ,h     ,closed         )=>({t:'wall',p,closed,stuff:h.stuff,h:h.h,th:h.th,tint:h.tint}),hint:'Click for each corner of the wall, or press and pull for one length'});
liner('road',{label:'Road',what:'a road',long:true,how:{surface:'asphalt',w:6,curve:true},make:(p            ,h     )=>({t:'road',p,w:h.w,curve:h.curve,...(h.surface==='track'?{track:true}:{surface:h.surface,pave:h.pave})}),hint:'Click along the road · it curves through the points, and bridges any river it crosses'});
liner('river',{label:'River',what:'a river',long:true,how:{w:14,depth:2,curve:true},make:(p            ,h     )=>({t:'river',p,w:h.w,depth:h.depth,curve:h.curve}),hint:'Click along the river from its head to its mouth'});
liner('trench',{label:'Trench',what:'a trench',long:true,how:{w:1.4,depth:1.7},make:(p            ,h     )=>({t:'trench',p,w:h.w,depth:h.depth}),hint:'Click along the trench · kinks in it save lives'});
liner('wire',{label:'Barbed wire',what:'wire',long:true,how:{side:-1},make:(p            ,h     )=>({t:'wire',p,side:h.side}),hint:'Click along the belt of wire'});
/* A road laid over a river is given its bridge, and a river laid under a road the same: where the two lines cross. */
const meet=(a          ,b          ,c          ,d          )=>{const rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],k=rx*sy-ry*sx;if(Math.abs(k)<1e-9)return null;const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/k,u=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/k;return t>=0&&t<=1&&u>=0&&u<=1?u:null;};
T.bridges=(d     )=>{const roads=d.items.filter((i     )=>i.t==='road');let n=0;const items=d.items.map((i     )=>{if(i.t!=='river')return i;
  const p=S.mapLine(i),L=S.mapLen(p),br=(i.bridges||[]).slice();let new1=false;
  for(const r of roads){const q=S.mapLine(r);for(let a=0;a+1<q.length;a++){let s0=0;for(let b=0;b+1<p.length;b++){const l=Math.hypot(p[b+1][0]-p[b][0],p[b+1][1]-p[b][1]),u=meet(q[a],q[a+1],p[b],p[b+1]);
   if(u!=null){const s=(s0+u*l)/L;if(!br.some((e     )=>Math.abs(e.s-s)*L<r.w+4)){br.push({s,w:r.w});new1=true;n++;}}s0+=l;}}}
  return new1?S.mapItem({...i,bridges:br}):i;});
 return n?{...d,items}:d;};
for(const k of ['road','river']){const t=X[k],put=t.put;t.put=(c     )=>{T.begin('draw a '+k);const n=T.doc.items.length;put(c);if(T.doc.items.length>n){const d=T.bridges(T.doc);if(d!==T.doc){T.change('',d);T.say('A bridge where the road crosses the river');}}T.end();};}

/* ---- what is pulled out corner to corner: a room of walls, a house, a block, a start, a place, a minefield ---------------------- */
function boxer(key        ,o     ){
 const t     ={cursor:'crosshair',label:o.label,how:o.how||{},a:null,s:null,
  rect(){const a=t.a,s=t.s;let x0=Math.min(a.x,s.x),x1=Math.max(a.x,s.x),y0=Math.min(a.y,s.y),y1=Math.max(a.y,s.y);if(T.shift1){const w=Math.max(x1-x0,y1-y0);x1=x0===a.x?a.x+w:x1;x0=x1-w;y1=y0===a.y?a.y+w:y1;y0=y1-w;}
   if(o.whole){x0=Math.round(x0);x1=Math.round(x1);y0=Math.round(y0);y1=Math.round(y1);}return{x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,d:y1-y0,x0,y0,x1,y1};},
  small(r     ){return r.w<(o.min||.3)||r.d<(o.min||.3);},
  at(){const D=typeof o.size==='function'?o.size(t.how):o.size,s=t.s;return{x:s.x,y:s.y,w:D[0],d:D[1],x0:s.x-D[0]/2,y0:s.y-D[1]/2,x1:s.x+D[0]/2,y1:s.y+D[1]/2};},
  show(){if(!t.s){T.hand(null);return;}const r=t.a?t.rect():null;t.r=r&&!t.small(r)?r:t.at();const l=o.make(t.r,t.how,t);t.list=l;T.hand(l[0]);},
  down(){t.s=T.snap(T.at,{ends:o.ends!==false});if(t.s)t.a=t.s;t.show();},move(e     ,on         ){t.s=T.snap(T.at,{ends:o.ends!==false});if(!on)t.a=null;t.show();},
  up(e     ){if(!t.a)return;t.show();const l=t.list;t.a=null;T.hand(null);if(l&&l.length){T.add('put down '+o.what,l,{select:!!o.pick});if(o.pick&&!e.ctrl&&o.pick!=='stay')T.take('select');}once(e);},
  right(){t.stop();return false;},stop(){t.a=null;T.hand(null);t.s=null;},press(c        ){if(c==='Escape'&&t.a){t.stop();return true;}return o.press?o.press(c,t):false;},hint:()=>o.hint,
  draw(){guides(t.s);if(!t.a)cross(t.s);const r=t.r;if(t.s&&r){if(o.outline)o.outline(r,t);else for(const i of t.list||[])T.outline(S.mapItem(i)||i,INK.sel,1.6,{fill:'rgba(242,196,107,.10)'});
   if(t.a)T.label3(r.x,r.y,hgt(r.x,r.y),m1(r.w)+' × '+m1(r.d),{bold:true});}}};
 X[key]=t;return t;
}
/* four walls and a door in the side nearest the eye: a side that lies along a wall already there is that wall's */
const roomWalls=(r     ,h     )=>{const D=S.mapStuff[h.stuff],L=[[r.x0,r.y0,r.x1,r.y0],[r.x1,r.y0,r.x1,r.y1],[r.x1,r.y1,r.x0,r.y1],[r.x0,r.y1,r.x0,r.y0]],free=L.map(([a,b,c,d])=>!T.doc.items.some((i     )=>{if(i.t!=='wall'||i.p.length!==2&&!i.closed&&i.p.length<2)return false;const p=T.near(i.p,(a+c)/2,(b+d)/2,i.closed),q=T.near(i.p,a,b,i.closed),e=T.near(i.p,c,d,i.closed);return p.q<.15&&q.q<.15&&e.q<.15;}));
 const eye=T.cam.e,dist=(l          )=>Math.hypot((l[0]+l[2])/2-eye[0],(l[1]+l[3])/2-eye[1]);let near=0;L.forEach((l,k)=>{if(free[k]&&(!free[near]||dist(l)<dist(L[near])))near=k;});
 const door=(k        )=>{const len=k%2?r.d:r.w;return h.door!==false&&len>1.6?[{s:len/2,w:1,how:'door',...((h.h||D.h)>2.3?{top:2.1}:null)}]:undefined;};
 if(free.every(Boolean)){const p=[[r.x0,r.y0],[r.x1,r.y0],[r.x1,r.y1],[r.x0,r.y1]],at=[0,r.w,r.w+r.d,2*r.w+r.d][near],dq=door(near);return[{t:'wall',p,closed:true,stuff:h.stuff,h:h.h,th:h.th,open:dq&&dq.map((q     )=>({...q,s:q.s+at}))}];}
 return L.map((l,k)=>free[k]?{t:'wall',p:[[l[0],l[1]],[l[2],l[3]]],stuff:h.stuff,h:h.h,th:h.th,open:k===near?door(k):undefined}:null).filter(Boolean);};
boxer('room',{label:'Room',what:'a room',size:[5,4],min:.8,how:{stuff:'panel',door:true},make:roomWalls,hint:'Press and pull out a room · walls already there are shared · SHIFT for a square'});
/* each kind the size the towns build it (district-gen.ts `sizes`, the middle of them), and as many floors as it mostly has */
const BUILT     ={apartment:[22,12,3],office:[20,14,3],school:[24,16,2],factory:[24,18,1],warehouse:[22,14,1],station:[26,12,1],courtyard:[22,20,2],church:[20,12,1],house:[10,8,1]};
T.built=(k        )=>BUILT[k]||BUILT.house;
boxer('house',{label:'House',what:'a house',size:(h     )=>T.built(h.kind).slice(0,2),min:3.5,whole:true,ends:false,pick:'stay',how:{kind:'house',stuff:'brick',storeys:1,seed:1},
 make:(r     ,h     )=>[{t:'house',x:r.x,y:r.y,w:Math.round(r.w),d:Math.round(r.d),kind:h.kind,stuff:h.stuff,storeys:h.storeys,ruin:h.ruin,front:h.front||'s',seed:h.seed}],
 hint:'Press and pull out its walls, or click for one of a usual size · R for another plan of it',press:(c        ,t     )=>{if(c==='KeyR'){t.how={...t.how,seed:(t.how.seed*7+13)%99991};t.show();return true;}return false;}});
{const t=X.house,up=t.up;t.up=(e     )=>{up(e);t.how={...t.how,seed:(t.how.seed*7+13)%99991};};}
boxer('block',{label:'Block',what:'a block',size:[2,.6],min:.15,how:{stuff:'barrier'},make:(r     ,h     )=>[{t:'block',x:r.x,y:r.y,w:Math.max(.1,r.w),d:Math.max(.1,r.d),h:h.h||S.mapStuff[h.stuff].h,stuff:h.stuff,yaw:0,z:h.z}],hint:'Press and pull out a block of it · PAGE UP and PAGE DOWN for its height'});
boxer('start',{label:'Start',what:'a start',size:[6,8],min:1.5,ends:false,how:{side:0},make:(r     ,h     )=>[{t:'start',x:r.x,y:r.y,w:r.w,d:r.d,side:h.side}],hint:'Press and pull out where the side begins: its men are set out in it'});
{const t=X.start,up=t.up;t.up=(e     )=>{const old=T.doc.items.filter((i     )=>i.t==='start'&&i.side===t.how.side).map((i     )=>i.id);T.begin('put down a start');up(e);if(old.length)T.change('',(d     )=>({...d,items:d.items.filter((i     )=>!old.includes(i.id))}));T.end();};}   // (a side begins in one place)
boxer('goal',{label:'Place',what:'a place',size:[8,8],min:1,ends:false,pick:'stay',how:{},make:(r     )=>[{t:'goal',x:r.x,y:r.y,w:r.w,d:r.d}],hint:'Press and pull out a place: something to hold, to take or to get to'});
boxer('plan',{label:'One building',what:'a building',size:[10,8],min:1,ends:true,how:{},make:(r     )=>[{t:'plan',x:r.x,y:r.y,w:r.w,d:r.d}],hint:'Pull a box round walls to make one building of them: men can then be told to clear it'});
boxer('mines',{label:'Minefield',what:'a minefield',size:[20,8],min:3,ends:false,how:{side:-1,dens:1,tank:0,marked:false},make:(r     ,h     )=>[{t:'mines',x:r.x,y:r.y,w:r.w,d:r.d,yaw:0,n:Math.max(2,Math.round(r.w*r.d/9*h.dens)),side:h.side,tank:h.tank,marked:h.marked}],hint:'Press and pull out a minefield · whose it is says who knows where it lies'});

/* ---- what is pulled out from its middle: a hill, a crater, a wood ------------------------------------------------------------------ */
function rounder(key        ,o     ){
 const t     ={cursor:'crosshair',label:o.label,how:o.how||{},a:null,s:null,r:0,
  show(){const c=t.a||t.s;if(!c){T.hand(null);return;}t.r=t.a?Math.max(o.min||.5,Math.hypot(T.at.x-t.a.x,T.at.y-t.a.y)):0;const r=t.a&&t.far?t.r:o.r(t.how);t.i=o.make(c.x,c.y,r,t.how);T.hand(t.i);},
  down(){t.s=T.snap(T.at,{ends:false});t.a=t.s;t.far=false;t.show();},move(e     ,on         ){t.s=T.snap(T.at,{ends:false});if(on&&t.a&&T.at&&Math.hypot(T.at.x-t.a.x,T.at.y-t.a.y)>T.perPx(T.at)*9)t.far=true;if(!on)t.a=null;t.show();},
  up(e     ){if(!t.a)return;t.show();const i=t.i;t.a=null;T.hand(null);if(i)T.add('put down '+o.what,[i],{select:false});if(o.next)t.how=o.next(t.how);once(e);},
  stop(){t.a=null;t.s=null;T.hand(null);},press(c        ){if(c==='Escape'&&t.a){t.stop();return true;}return false;},right(){t.stop();return false;},hint:()=>o.hint,
  draw(){cross(t.a||t.s);if(t.i&&(t.a||t.s)){T.outline(S.mapItem(t.i),INK.sel,1.6,{fill:'rgba(242,196,107,.08)'});T.label3(t.i.x,t.i.y,hgt(t.i.x,t.i.y),(o.say?o.say(t.i):m1(t.i.r)+' round'),{bold:true,up:16});}}};
 X[key]=t;return t;
}
rounder('hill',{label:'Hill',what:'a hill',min:2,r:()=>18,how:{h:3},make:(x        ,y        ,r        ,h     )=>({t:'hill',x,y,r,h:h.h}),say:(i     )=>m1(i.r)+' round, '+(i.h>0?'+':'')+m1(i.h)+' · steepest '+Math.round(Math.atan(Math.abs(i.h)/i.r*1.6)*57.3)+'°',hint:'Press at its middle and pull out how far it reaches · its height is on the right'});
rounder('crater',{label:'Crater',what:'a crater',min:.8,r:()=>2.6,how:{},make:(x        ,y        ,r        )=>({t:'crater',x,y,r,h:Math.min(3.2,r*.36)}),say:(i     )=>m1(i.r*2)+' across, '+m1(i.h)+' deep',hint:'Press and pull out a shell hole: good cover, and hard going'});
rounder('wood',{label:'Wood',what:'a wood',min:3,r:()=>12,how:{dens:1,seed:1},next:(h     )=>({...h,seed:(h.seed*7+13)%99991}),make:(x        ,y        ,r        ,h     )=>({t:'wood',x,y,r,seed:h.seed,dens:h.dens,k:h.k}),say:(i     )=>m1(i.r)+' round, about '+Math.round(PI*i.r*i.r*.02*i.dens)+' trees',hint:'Press and pull out a wood'});
rounder('bush',{label:'Bush',what:'a bush',min:.4,r:()=>1.2,how:{h:1.6},make:(x        ,y        ,r        ,h     )=>({t:'bush',x,y,r,h:h.h}),hint:'Click for a bush, or pull it wider: it hides a man and stops nothing'});
rounder('patch',{label:'Rough ground',what:'rough ground',min:1,r:()=>5,how:{k:'mud'},make:(x        ,y        ,r        ,h     )=>({t:'patch',x,y,r,k:h.k}),hint:'Press and pull out mud, rubble or undergrowth: slow going'});

/* ---- what is stood where it is clicked, and turned by pulling ------------------------------------------------------------------------- */
function stander(key        ,o     ){
 const t     ={cursor:'crosshair',label:o.label,how:o.how||{},yaw:o.yaw||0,a:null,s:null,
  show(){const c=t.a||t.s;if(!c){T.hand(null);return;}t.i=o.make(c.x,c.y,t.yaw,t.how);T.hand(t.i);},
  down(){t.s=T.snap(T.at,{ends:false});t.a=t.s;t.y0=t.yaw;t.show();},
  move(e     ,on         ){if(on&&t.a){if(T.at&&Math.hypot(T.at.x-t.a.x,T.at.y-t.a.y)>T.perPx(T.at)*14){let a=Math.atan2(T.at.y-t.a.y,T.at.x-t.a.x);const st=T.alt?0:T.shift1?PI/4:PI/12;if(st)a=Math.round(a/st)*st;t.yaw=T.norm(a);t.aim=true;}}
   else{t.a=null;t.s=T.snap(T.at,{ends:false});}t.show();},
  up(e     ){if(!t.a)return;t.show();const i=t.i;t.a=null;t.aim=false;T.hand(null);if(i)T.add('put down '+o.what(i),[i],{select:!!o.pick});if(o.next)t.how=o.next(t.how);once(e);},
  stop(){t.a=null;t.s=null;T.hand(null);},right(){t.stop();return false;},
  press(c        ){if(c==='Escape'&&t.a){t.stop();return true;}if(c==='KeyR'||c==='Period'||c==='Comma'){t.yaw=T.norm(t.yaw+(c==='Comma'?-1:1)*(T.shift1?PI/12:PI/2));t.show();return true;}return o.press?o.press(c,t):false;},hint:()=>typeof o.hint==='function'?o.hint(t):o.hint,
  draw(){guides(t.s);if(want)drawHand(o.col?o.col(t):undefined);const c=t.a||t.s;if(c&&o.faces!==false){const r=o.reach?o.reach(t):1.6;T.arrow([[c.x,c.y],[c.x+Math.cos(t.yaw)*r,c.y+Math.sin(t.yaw)*r]],o.col?o.col(t):INK.sel,2);}if(o.draw)o.draw(t);}};
 X[key]=t;return t;
}
const turns='Click to put it down · pull to turn it as you do · R a quarter turn';
stander('prop',{label:'Cover',how:{k:'crates'},make:(x        ,y        ,yaw        ,h     )=>({t:'prop',k:h.k,x,y,yaw,s:h.s,tint:h.tint}),what:(i     )=>'a '+S.mapProps[i.k].label.toLowerCase(),hint:turns,faces:false});
stander('car',{label:'Car',make:(x        ,y        ,yaw        ,h     )=>({t:'car',x,y,yaw,tint:h.tint}),what:()=>'a car',hint:turns+' · its engine is what stops a round',faces:false});
stander('tree',{label:'Tree',how:{k:'broadleaf',seed:1},next:(h     )=>({...h,seed:(h.seed*7+13)%99991}),make:(x        ,y        ,yaw        ,h     )=>({t:'tree',x,y,k:h.k,seed:h.seed}),what:()=>'a tree',hint:'Click for a tree · each one grows differently',faces:false});
stander('lamp',{label:'Lamp',how:{k:'work'},make:(x        ,y        ,yaw        ,h     )=>({t:'lamp',x,y,yaw,k:h.k,colour:h.colour}),what:(i     )=>'a '+S.mapLamps[i.k].toLowerCase(),hint:'Click for a lamp · it lights the men under it, and can be shot out'});
stander('thing',{label:'Loose thing',how:{k:'crate'},make:(x        ,y        ,yaw        ,h     )=>({t:'thing',x,y,yaw,k:h.k}),what:(i     )=>'a '+S.mapThings[i.k].toLowerCase(),hint:'Click to leave one lying: a man can pick it up',faces:false});
stander('men',{label:'Men',how:{who:'rifles',side:0},pick:true,make:(x        ,y        ,yaw        ,h     )=>({t:'men',x,y,yaw,side:h.side,who:h.who,n:h.n||S.mapWho[h.who].n,form:h.form,grade:h.grade,arms:h.arms,stance:h.stance,job:h.job||(h.who==='gun'||h.who==='sniper'||h.who==='marksman'||h.who==='antitank'?{how:'hold'}:undefined)}),what:(i     )=>S.mapWho[i.who].label.toLowerCase(),
 col:(t     )=>T.SIDE[t.how.side],reach:()=>3.2,hint:'Click to stand them there · pull to face them · X for the other side',press:(c        ,t     )=>{if(c==='KeyX'){t.how={...t.how,side:1-t.how.side};t.show();T.tell('tool');return true;}return false;},
 draw:(t     )=>{const c=t.a||t.s;if(c&&T.sweep)T.sweep(c.x,c.y,t.yaw,t.how.side,true);}});
stander('vehicle',{label:'Vehicle',how:{k:'utility',side:0},pick:true,make:(x        ,y        ,yaw        ,h     )=>({t:'vehicle',x,y,yaw,side:h.side,k:h.k,empty:h.empty}),what:(i     )=>T.nameOf(i),col:(t     )=>T.SIDE[t.how.side],reach:()=>6,hint:'Click to park it · pull to point it · X for the other side',press:(c        ,t     )=>{if(c==='KeyX'){t.how={...t.how,side:1-t.how.side};t.show();T.tell('tool');return true;}return false;}});
stander('text',{label:'Note',how:{s:'Note'},pick:true,make:(x        ,y        ,yaw        ,h     )=>({t:'text',x,y,s:h.s}),what:()=>'a note',hint:'Click to leave a note: only the table shows it',faces:false,draw:(t     )=>{const c=t.s;if(c)T.label3(c.x,c.y,hgt(c.x,c.y)+.2,t.how.s,{size:12,edge:INK.sel});}});
/* several things at once: a copy, or one of the ready-made pieces (sand-samples.ts), carried by their middle */
X.stamp={cursor:'copy',label:'Put down',how:{items:[],name:''},s:null,yaw:0,over:false,
 list(){const h=X.stamp.how,s=X.stamp.s;if(!s||!h.items.length)return[];const b=h.box||(h.box=T.bounds(h.items.map((i     )=>S.mapItem(i)).filter(Boolean))),q=T.opts.snapOn&&!T.alt?T.opts.snap:0,cx=q?Math.round(b.x/q)*q:b.x,cy=q?Math.round(b.y/q)*q:b.y;
  return h.items.map((i     )=>{let o=i;if(X.stamp.over)o=T.flip(o,'x',cx);if(X.stamp.yaw)o=T.turn(o,X.stamp.yaw,cx,cy);return T.shift(o,s.x-cx,s.y-cy,true);});},
 move(){X.stamp.s=T.snap(T.at,{ends:false});},down(){X.stamp.s=T.snap(T.at,{ends:false});},
 up(e     ){const l=X.stamp.list();if(!l.length)return;const g=l.length>1?'g'+Math.floor(Math.random()*1e6).toString(36):null,gs=new Map               ();T.add('put down '+(X.stamp.how.name||'a copy'),l.map((i     )=>i.g?{...i,g:gs.get(i.g)||gs.set(i.g,'g'+Math.floor(Math.random()*1e6).toString(36)).get(i.g)}:g&&X.stamp.how.whole?{...i,g}:i));if(!e.shift)T.take('select');},
 press(c        ){if(c==='KeyR'||c==='Period'||c==='Comma'){X.stamp.yaw=T.norm(X.stamp.yaw+(c==='Comma'?-1:1)*PI/2);return true;}if(c==='KeyF'){X.stamp.over=!X.stamp.over;return true;}return false;},
 enter(){X.stamp.yaw=0;X.stamp.over=false;X.stamp.s=T.at?T.snap(T.at,{ends:false}):null;},stop(){X.stamp.s=null;},hint:()=>'Click to put '+(X.stamp.how.name||'the copy')+' down · R turns it, F turns it over · SHIFT to put down more than one',
 draw(){for(const i of X.stamp.list()){const q=S.mapItem(i);if(q)T.outline(q,INK.sel,1.5,{fill:'rgba(242,196,107,.10)'});}}};

/* ---- doors, windows and gaps: cut in the wall under the pointer ----------------------------------------------------------------------------- */
const HOLE     =T.holes={door:{label:'Door',how:'door',w:1,top:2.1},wide:{label:'Double door',how:'door',w:2,top:2.2},gap:{label:'Gap',how:'gap',w:1.6},window:{label:'Window',how:'window',w:1.4,sill:.95,head:2.05,glass:true},open:{label:'Open window',how:'window',w:1.4,sill:.95,head:2.05},long:{label:'Long window',how:'window',w:3,sill:.95,head:2.05,glass:true},port:{label:'Loophole',how:'port',w:.5,sill:1.1,head:1.5}};
const cut=(i     ,k        )=>{const D=HOLE[k],o     ={w:D.w,how:D.how};if(D.sill!=null){o.sill=Math.min(D.sill,Math.max(.2,i.h-.6));o.head=Math.min(D.head,i.h);}else if(D.top&&i.h>D.top+.15)o.top=D.top;if(D.glass)o.glass=true;return o;};
/* the outline of an opening on its wall */
const hole=(i     ,q     ,col        ,w         ,fill         )=>{const a=T.along(i,q.s);if(!a)return;const x0=a.x-a.ux*q.w/2,y0=a.y-a.uy*q.w/2,x1=a.x+a.ux*q.w/2,y1=a.y+a.uy*q.w/2,z=hgt(a.x,a.y)+(i.z||0),lo=z+(q.sill||0),hi=z+(q.head!=null?Math.min(q.head,i.h):q.top!=null?Math.min(q.top,i.h):i.h);
 for(const e of [-1,1]){const nx=-a.uy*(i.th/2+.02)*e,ny=a.ux*(i.th/2+.02)*e,p=[[x0+nx,y0+ny,lo],[x1+nx,y1+ny,lo],[x1+nx,y1+ny,hi],[x0+nx,y0+ny,hi]];if(fill)T.fill3(p,fill);T.line3(p,col,w||1.8,{close:true});}};T.hole=hole;
const wallAt=(e     )=>{const p=T.pick(e.x,e.y,{only:(i     )=>i.t==='wall'});if(!p.id)return null;const i=T.item(p.id),n=T.near(i.p,p.x,p.y,i.closed);return{i,n};};
X.hole={cursor:'crosshair',label:'Door or window',how:{k:'door'},w:null,a:null,
 find(e     ,wide         ){const h=wallAt(e);if(!h){X.hole.w=null;return;}const {i,n}=h,s0=n.s-n.t*n.L,q     =cut(i,X.hole.how.k),st=T.alt?0:Math.min(.5,T.opts.snap);if(wide)q.w=wide;q.w=Math.min(q.w,n.L);let d=n.t*n.L;
  if(st){const mid=n.L/2;d=Math.abs(d-mid)<Math.max(.25,T.perPx(n)*9)?mid:Math.round(d/st)*st;}d=clamp(d,q.w/2,n.L-q.w/2);q.s=s0+d;X.hole.w={i,q,n,s0,d};},
 move(e     ,on         ){if(on&&X.hole.a){const a=X.hole.a,p=T.land(e.x,e.y,hgt(T.at?T.at.x:0,T.at?T.at.y:0)+1.2)||T.at;if(!p)return;const n=T.near(a.i.p,p.x,p.y,a.i.closed),s=clamp(n.s,a.s0,a.s0+a.n.L),st=T.opts.snapOn&&!T.alt?Math.min(.5,T.opts.snap):.05,w=Math.round(Math.abs(s-a.q.s)/st)*st;
   if(w>=.3){const lo=Math.min(s,a.q.s),mid=clamp(lo+Math.abs(s-a.q.s)/2,a.s0+w/2,a.s0+a.n.L-w/2);X.hole.w={...a,q:{...a.q,w,s:mid}};}return;}
  X.hole.find(e);},
 down(e     ){X.hole.find(e);X.hole.a=X.hole.w;},
 up(e     ){const w=X.hole.w;X.hole.a=null;if(!w)return;const i=T.item(w.i.id);if(!i)return;
  /* where there is one already it is the new one's: a door put in a window's place */
  T.edit('cut '+(HOLE[X.hole.how.k].label.toLowerCase()),[i.id],(q     )=>({...q,open:[...(q.open||[]).filter((o     )=>Math.abs(o.s-w.q.s)>(o.w+w.q.w)/2-.02),w.q]}));once(e);},
 stop(){X.hole.w=null;X.hole.a=null;},hint:()=>'Click on a wall to cut it · pull along it for one as wide as you like',
 draw(){const w=X.hole.w;if(!w)return;hole(w.i,w.q,INK.sel,2,'rgba(242,196,107,.30)');const a=T.along(w.i,w.q.s),z=hgt(a.x,a.y)+(w.i.z||0)+w.i.h;const l=w.q.s-w.q.w/2-w.s0,r=w.n.L-(w.q.s-w.s0)-w.q.w/2;T.label3(a.x,a.y,z,HOLE[X.hole.how.k].label+' '+m1(w.q.w)+'   ◂ '+m1(l)+'  '+m1(r)+' ▸',{bold:true,up:14});}};

/* ---- the select tool: take hold of a thing, or of its corners ----------------------------------------------------------------------------------- */
const legStart=(p            ,k        )=>{let s=0;for(let i=0;i<k;i++)s+=Math.hypot(p[(i+1)%p.length][0]-p[i][0],p[(i+1)%p.length][1]-p[i][1]);return s;};
/* a wall given new corners: each of its openings stays in the length it was cut in, as far along it as it was */
const rewall=(i     ,p            )=>{if(!i.open)return{...i,p};const n=i.closed?p.length:p.length-1;
 return{...i,p,open:i.open.map((o     )=>{const a=T.along(i,o.s),k=Math.min(a.i,n-1),f=(o.s-legStart(i.p,a.i))/(a.L||1),b=p[(k+1)%p.length],L=Math.hypot(b[0]-p[k][0],b[1]-p[k][1]),off=clamp(Math.abs(L-a.L)<.02?o.s-legStart(i.p,a.i):f*L,Math.min(o.w/2,L/2),Math.max(L-o.w/2,L/2));return{...o,s:legStart(p,k)+off};})};};
T.rewall=rewall;
const screenX=()=>{const R=T.cam.R,l=Math.hypot(R[0],R[1])||1;return[R[0]/l,R[1]/l];};
const RESIZE=new Set(['block','house','plan','start','goal','mines']);
function grips(i     ){
 const out       =[],s=T.shape(i),px=T.perPx({x:s.x??s.p[0][0]??s.p[0].x,y:s.y??s.p[0][1]??s.p[0].y,z:0}),add=(x        ,y        ,up        ,k        ,f     ,o      )=>out.push({x,y,z:hgt(x,y)+up,k,f,...(o||{})});
 if(i.lock)return out;
 if(i.p){
  i.p.forEach((q          ,k        )=>add(q[0],q[1],(i.t==='wall'?(i.z||0):0)+.05,'pt',(o     ,g     )=>{const p=o.p.map((e          ,n        )=>n===k?[rd(g.x),rd(g.y)]:e);return o.t==='wall'?rewall(o,p):{...o,p};},{n:k,ends:true,from:i.p[k-1]||(i.closed?i.p[i.p.length-1]:i.p[k+1])}));
  const n=i.closed?i.p.length:i.p.length-1;for(let k=0;k<n;k++){const a=i.p[k],b=i.p[(k+1)%i.p.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])<px*46)continue;add((a[0]+b[0])/2,(a[1]+b[1])/2,(i.t==='wall'?(i.z||0):0)+.05,'mid',(o     ,g     )=>{const p=o.p.slice();p.splice(k+1,0,[rd(g.x),rd(g.y)]);
    if(!o.open)return{...o,p};const s0=legStart(o.p,k),L=Math.hypot(b[0]-a[0],b[1]-a[1]),l1=Math.hypot(g.x-a[0],g.y-a[1]),l2=Math.hypot(b[0]-g.x,b[1]-g.y);return{...o,p,open:o.open.map((e     )=>e.s<=s0?e:e.s>=s0+L?{...e,s:e.s-L+l1+l2}:{...e,s:e.s-s0<L/2?s0+clamp((e.s-s0)/(L/2)*l1,Math.min(e.w/2,l1/2),Math.max(l1-e.w/2,l1/2)):s0+l1+clamp((e.s-s0-L/2)/(L/2)*l2,Math.min(e.w/2,l2/2),Math.max(l2-e.w/2,l2/2))})};},{ends:true});}
  if(i.t==='wall'){(i.open||[]).forEach((q     ,k        )=>{const a=T.along(i,q.s),z=(i.z||0)+(q.sill!=null?(q.sill+Math.min(q.head,i.h))/2:Math.min(q.top||i.h,i.h)/2);
    add(a.x,a.y,z,'hole',(o     ,g     ,e     )=>{const w=T.near(o.p,g.x0,g.y0,o.closed);if(w.q>1.6&&w.q>T.perPx(g)*60)return{...o,open:o.open.filter((_     ,n        )=>n!==k)};const st=T.opts.snapOn&&!T.alt?Math.min(.5,T.opts.snap):0,L=w.L,h=Math.min(q.w,L)/2;let d=w.t*L;if(st)d=Math.abs(d-L/2)<.2?L/2:Math.round(d/st)*st;d=clamp(d,h,L-h);return{...o,open:o.open.map((c     ,n        )=>n===k?{...c,s:w.s-w.t*L+d}:c)};},{hole:k,level:hgt(a.x,a.y)+z});
    if(T.sub&&T.sub.id===i.id&&T.sub.k===k)for(const e of [-1,1])add(a.x+a.ux*q.w/2*e,a.y+a.uy*q.w/2*e,z,'side',(o     ,g     )=>{const w=T.near(o.p,g.x0,g.y0,o.closed),st=T.opts.snapOn&&!T.alt?Math.min(.5,T.opts.snap):.05,far=q.s-e*q.w/2,W=Math.max(.3,Math.round(Math.abs(w.s-far)/st)*st);return{...o,open:o.open.map((c     ,n        )=>n===k?{...c,w:W,s:far+e*W/2}:c)};},{level:hgt(a.x,a.y)+z,hole:k});});}
 }
 if(RESIZE.has(i.t)){const c=Math.cos(s.yaw||0),n=Math.sin(s.yaw||0),top=0;
  for(const [u,v] of [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]){const a=u*s.w/2,b=v*s.d/2;if(!(u&&v)&&Math.min(u?s.d:s.w,1e9)<px*44)continue;add(s.x+a*c-b*n,s.y+a*n+b*c,(i.z||0)+top+.05,u&&v?'corner':'edge',(o     ,g     )=>{
    const lx=(g.x-o.x)*c+(g.y-o.y)*n,ly=-(g.x-o.x)*n+(g.y-o.y)*c,least=o.t==='house'?4:o.t==='block'?.1:1,w=u?Math.max(least,Math.abs(lx*u+o.w/2)):o.w,d=v?Math.max(least,Math.abs(ly*v+o.d/2)):o.d,W=o.t==='house'?Math.round(w):rd(w),D=o.t==='house'?Math.round(d):rd(d),dx=u*(W-o.w)/2,dy=v*(D-o.d)/2;
    const q={...o,w:W,d:D,x:o.x+dx*c-dy*n,y:o.y+dx*n+dy*c};if(o.t==='house'&&o.rooms){delete q.rooms;delete q.doors;delete q.windows;}if(o.t==='mines')q.n=Math.max(1,Math.round(o.n*W*D/(o.w*o.d)));return q;},{ends:o_ends(i)});}}
 if(s.k==='disc'){const [rx,ry]=screenX();add(s.x+rx*s.r,s.y+ry*s.r,.05,'edge',(o     ,g     )=>({...o,r:Math.max(.4,rd(Math.hypot(g.x-o.x,g.y-o.y)))}),{});}
 if(i.yaw!=null&&i.t!=='tree'){const r=i.t==='men'?Math.max(2,s.r*.6+1.4):(s.w||.8)/2+px*26,a=i.yaw;add(i.x+Math.cos(a)*r,i.y+Math.sin(a)*r,.05,'turn',(o     ,g     )=>{let q=Math.atan2(g.y0-o.y,g.x0-o.x);const st=T.alt?0:PI/12;if(st)q=Math.round(q/st)*st;return{...o,yaw:T.norm(q)};},{from:[i.x,i.y]});}
 if(V.mode!=='plan'&&(i.t==='wall'||i.t==='block'||i.t==='hill'||i.t==='house')){const c=i.t==='wall'?(()=>{const L=S.mapLen(i.p,i.closed),a=T.along(i,L*.25);return[a.x,a.y];})():[i.x,i.y],h=i.t==='house'?3*i.storeys:i.t==='hill'?0:i.h+(i.z||0);
  add(c[0],c[1],h+px*16,'up',(o     ,g     ,e     )=>o.t==='house'?{...o,storeys:clamp(Math.round(o.storeys+e.up/3),1,5)}:o.t==='hill'?{...o,h:Math.round((o.h+e.up)*4)/4||.25}:{...o,h:Math.max(.2,Math.round((o.h+e.up)*(T.alt?20:10))/(T.alt?20:10))},{});}
 if(i.t==='men'&&i.job&&i.job.path)i.job.path.forEach((q          ,k        )=>add(q[0],q[1],.05,'pt',(o     ,g     )=>({...o,job:{...o.job,path:o.job.path.map((e          ,n        )=>n===k?[rd(g.x),rd(g.y)]:e)}}),{n:k,path:true}));
 return out;
}
const o_ends=(i     )=>i.t==='plan'||i.t==='block';
const GCOL     ={pt:'#ffffff',mid:'rgba(255,255,255,.45)',corner:'#ffffff',edge:'#ffffff',turn:INK.green,up:INK.amber,hole:'#6fb7dd',side:'#6fb7dd'};
const sel     =X.select={cursor:'',label:'Select',st:null,g:null,box:null,
 grips(){const l=T.sel.size===1?T.selected():[];return l.length?grips(l[0]):[];},
 grip(e     ){let b=11,o     =null;for(const h of sel.grips()){const p=T.proj(h.x,h.y,h.z);if(!p)continue;const d=Math.hypot(p[0]-e.x,p[1]-e.y)+(h.k==='mid'?3:0);if(d<b){b=d;o=h;}}return o;},
 down(e     ){
  const h=sel.grip(e);sel.moved=false;
  if(h){const i=T.selected()[0];sel.st={how:'grip',h,i,x:e.x,y:e.y,joined:h.k==='pt'&&i.t==='wall'&&!T.alt?joined(i,h.n):[]};if(h.hole!=null){T.sub={id:i.id,k:h.hole};T.tell('sel');}return;}
  const p=T.pick(e.x,e.y);sel.p=p;
  if(p.id&&(!p.weak||T.sel.has(p.id))){const ids=e.ctrl?[p.id]:T.group(p.id);if(e.shift)T.select(ids,true);else if(!T.sel.has(p.id)){T.select(ids);}T.sub=null;
   sel.st={how:'move',g:p.g||T.at,x:e.x,y:e.y,z:p.z!=null?p.z:0,items:T.selected(),copy:e.alt,at:p.x!=null?p:p.g};return;}
  sel.st={how:'box',x:e.x,y:e.y,weak:p.id,add:e.shift,was:new Set(T.sel)};
 },
 move(e     ,on         ){
  if(!on){const h=sel.grip(e);sel.g=h;const p=h?null:T.pick(e.x,e.y);T.hover=p&&p.id&&!p.weak?p.id:null;sel.theirs=p&&!p.id&&p.what?p:null;T.canvas.style.cursor=h?(h.k==='up'?'ns-resize':h.k==='turn'?'grab':'move'):T.hover?'pointer':'';return;}
  const q=sel.st;if(!q)return;if(!sel.moved&&Math.hypot(e.x-q.x,e.y-q.y)<4)return;
  if(q.how==='box'){sel.moved=true;sel.box=[Math.min(q.x,e.x),Math.min(q.y,e.y),Math.max(q.x,e.x),Math.max(q.y,e.y)];const l=T.within(...sel.box                                 ,e.x>q.x);T.select(q.add?[...q.was,...l]:l);return;}
  if(!sel.moved){sel.moved=true;if(q.how==='grip')T.begin(q.h.k==='up'?'change a height':q.h.k==='turn'?'turn '+T.nameOf(q.i):'reshape '+T.nameOf(q.i));
   else{const n=q.items.length;T.begin((q.copy?'copy ':'move ')+(n>1?n+' things':T.nameOf(q.items[0])));if(q.copy){const c=T.add('',q.items.map((i     )=>({...i,g:i.g?i.g+'c':undefined})));q.items=c;}}}
  if(q.how==='grip'){const h=q.h,level=h.level!=null?h.level:h.z-.05,g0=h.k==='up'?{x:q.i.x||0,y:q.i.y||0,z:0}:T.land(e.x,e.y,h.level!=null||q.i.t==='wall'||q.i.t==='block'?level:undefined)||T.at;if(!g0)return;
   const s=h.k==='up'||h.k==='turn'||h.hole!=null?g0:T.snap(g0,{skip:new Set([q.i.id]),from:h.ends&&h.from?h.from:undefined,ends:!!h.ends}),up=(q.y-e.y)*T.perPx(h)/Math.max(.35,Math.abs(Math.cos(T.cam&&V.pitch)));sel.s=h.k==='up'||h.k==='turn'?null:s;
   const g={x:s.x,y:s.y,x0:g0.x,y0:g0.y,z:0};T.edit('',[q.i.id],()=>h.f(q.i,g,{up}));
   for(const j of q.joined)T.edit('',[j.i.id],()=>rewall(j.i,j.i.p.map((p          ,k        )=>j.ks.includes(k)?[rd(s.x),rd(s.y)]:p)));return;}
  /* moved: by what of it is nearest the hand, which catches as a new thing would */
  const g=T.land(e.x,e.y,q.z>.3&&!T.rough?0:undefined)||T.at;if(!g)return;const a=q.anchor||(q.anchor=anchor(q.items,q.g)),raw={x:a[0]+g.x-q.g.x,y:a[1]+g.y-q.g.y,z:g.z},ids=new Set        (q.items.map((i     )=>i.id)),wallish=q.items.every((i     )=>i.t==='wall'||i.t==='plan'||i.t==='block');
  if(e.shift){if(Math.abs(raw.x-a[0])>Math.abs(raw.y-a[1]))raw.y=a[1];else raw.x=a[0];}
  const s=T.snap(raw,{skip:ids,ends:wallish}),dx=s.x-a[0],dy=s.y-a[1];sel.s=s;sel.d=[dx,dy,a];const many=q.items.length>1,by=new Map(q.items.map((i     )=>[i.id,i]));
  T.edit('',ids,(i     )=>T.shift(by.get(i.id),dx,dy,many));
 },
 up(e     ){const q=sel.st;sel.st=null;sel.box=null;sel.s=null;const d=sel.d;sel.d=null;
  if(sel.moved){if(q&&q.how==='move'&&d){T.again1=q.copy?[d[0],d[1]]:T.again1;}T.end();if(q&&q.how==='grip'&&q.h.hole!=null){const i=T.item(q.i.id);if(!i||!(i.open||[])[q.h.hole])T.sub=null;T.tell('sel');}return;}
  if(q&&q.how==='box'){if(q.weak)T.select(T.group(q.weak),e.shift);else if(!e.shift){T.select([]);T.sub=null;T.tell('sel');}}
  else if(q&&q.how==='move'&&!e.shift&&sel.p&&sel.p.id&&!T.sub){/* a click on an opening of a wall already chosen is for the opening */}
 },
 twice(e     ){const p=T.pick(e.x,e.y);if(p.id){const i=T.item(p.id);if(i.g&&T.sel.size>1)T.select([p.id]);else T.frameUp(grow(T.bounds([i]),4));}},
 stop(){if(T.holding())T.cancel();sel.st=null;sel.box=null;sel.s=null;},
 hint(){const n=T.sel.size;if(sel.g)return sel.g.k==='up'?'Pull up or down for its height':sel.g.k==='turn'?'Pull round to turn it · ALT for any angle':sel.g.k==='mid'?'Pull for a new corner here':sel.g.k==='hole'?'Pull along the wall, or off it to brick it up':'Pull to reshape it · ALT for no grid';
  return n?(n>1?n+' things':T.nameOf(T.selected()[0]))+' · pull to move, ALT-pull to copy, arrows to nudge · R turn · DEL delete · CTRL-D again':'Click a thing to take hold of it, or pull a box round several · right button turns the view, wheel nears it, middle button slides it';},
 draw(){
  if(sel.theirs&&sel.theirs.ref&&T.doc.base.how==='battle'){const o=sel.theirs.ref;T.line3(T.lay(T.corners({x:o.x,y:o.y,w:o.w||1,d:o.d||1,yaw:o.yaw||0}),true),'rgba(255,255,255,.7)',1.2,{close:true});}
  const l=T.selected();if(l.length===1&&l[0].t==='wall')(l[0].open||[]).forEach((q     ,k        )=>hole(l[0],q,T.sub&&T.sub.id===l[0].id&&T.sub.k===k?INK.sel:'#6fb7dd',1.4));
  if(l.length===1){const i=l[0],s=T.shape(i);if(i.t==='men'&&T.sweep)T.sweep(i.x,i.y,i.yaw,i.side);
   for(const h of sel.grips()){const p=T.proj(h.x,h.y,h.z);if(!p)continue;const hot=sel.g&&sel.g.k===h.k&&Math.hypot(sel.g.x-h.x,sel.g.y-h.y)<.01;
    if(h.k==='turn'&&h.from)T.line3([[h.from[0],h.from[1],hgt(h.from[0],h.from[1])+.05],[h.x,h.y,h.z]],'rgba(111,206,138,.7)',1.2,{under:false});
    if(h.k==='corner'||h.k==='edge'||h.k==='side'){const c=T.g,r=hot?5.5:4;c.fillStyle=GCOL[h.k];c.strokeStyle='rgba(8,12,15,.85)';c.lineWidth=1.4;c.beginPath();c.rect(p[0]-r,p[1]-r,r*2,r*2);c.fill();c.stroke();}
    else if(h.k==='up'){const c=T.g,r=hot?7:5.5;c.fillStyle=GCOL.up;c.strokeStyle='rgba(8,12,15,.85)';c.lineWidth=1.4;c.beginPath();c.moveTo(p[0],p[1]-r-2);c.lineTo(p[0]+r,p[1]);c.lineTo(p[0],p[1]+r+2);c.lineTo(p[0]-r,p[1]);c.closePath();c.fill();c.stroke();}
    else T.dot(p,hot?6.5:h.k==='mid'?3.6:h.k==='hole'?5:4.6,GCOL[h.k],'rgba(8,12,15,.85)');}
   const st=sel.st;if(st&&st.how==='grip'&&sel.moved)measure(i,s);}
  if(sel.s)guides(sel.s);
  if(sel.st&&sel.st.how==='move'&&sel.moved&&sel.d){const [dx,dy,a]=sel.d,x=a[0]+dx,y=a[1]+dy;T.line3([[a[0],a[1],hgt(a[0],a[1])+.05],[x,y,hgt(x,y)+.05]],'rgba(255,255,255,.55)',1,{dash:[4,4],under:false});T.label3(x,y,hgt(x,y),m1(Math.hypot(dx,dy)),{up:26});}
  if(sel.box){const c=T.g,[x0,y0,x1,y1]=sel.box;c.fillStyle='rgba(242,196,107,.10)';c.strokeStyle=INK.sel;c.lineWidth=1;c.fillRect(x0,y0,x1-x0,y1-y0);c.strokeRect(x0+.5,y0+.5,x1-x0,y1-y0);}
 }};
const grow=(b     ,m        )=>b&&{...b,w:b.w+m*2,d:b.d+m*2};
/* the sizes of a thing as it is being reshaped */
function measure(i     ,s     ){
 if(i.p){const n=i.closed?i.p.length:i.p.length-1;for(let k=0;k<n;k++){const a=i.p[k],b=i.p[(k+1)%i.p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L>.4)T.label3((a[0]+b[0])/2,(a[1]+b[1])/2,hgt(a[0],a[1])+(i.h||0)*.5,m1(L),{size:10});}if(i.t==='wall')T.label3(i.p[0][0],i.p[0][1],hgt(i.p[0][0],i.p[0][1])+i.h,'height '+(i.h).toFixed(2)+' m',{size:10,up:12});}
 else if(s.k==='box')T.label3(s.x,s.y,hgt(s.x,s.y)+s.h,m1(s.w)+' × '+m1(s.d)+(s.h?' × '+(s.h).toFixed(2)+' m high':''),{bold:true,up:14});
 else if(s.r&&i.t!=='men')T.label3(i.x,i.y,hgt(i.x,i.y),m1(s.r)+' round',{bold:true,up:14});}
const joined=(i     ,n        )=>{const q=i.p[n],out       =[];for(const o of T.doc.items){if(o.t!=='wall'||o.id===i.id||o.lock)continue;const ks=o.p.map((p          ,k        )=>Math.hypot(p[0]-q[0],p[1]-q[1])<.02?k:-1).filter((k        )=>k>=0);if(ks.length)out.push({i:o,ks});}return out;};
const anchor=(l       ,g     )=>{let b=1e9,a          =[g.x,g.y];for(const i of l){const s=T.shape(i),q=i.p&&i.t!=='road'&&i.t!=='river'?i.p:i.t==='plan'||i.t==='start'||i.t==='goal'||i.t==='block'&&!i.yaw||i.t==='house'?[T.corners(s)[0]]:[[s.x??i.p[0][0],s.y??i.p[0][1]]];for(const p of q){const d=Math.hypot(p[0]-g.x,p[1]-g.y);if(d<b){b=d;a=[p[0],p[1]];}}}return a;};

/* what can be done to what is selected */
T.nudge=(d          ,far         )=>{const c=Math.cos(V.yaw),s=Math.sin(V.yaw),x=c*d[1]-s*d[0],y=s*d[1]+c*d[0],st=(T.opts.snapOn?T.opts.snap:.1)*(far?5:1),dx=Math.abs(x)>=Math.abs(y)?Math.sign(x)*st:0,dy=dx?0:Math.sign(y)*st;T.edit('nudge',T.sel,(i     )=>T.shift(i,dx,dy,T.sel.size>1),true);};
const middle=()=>{const l=T.selected();if(l.length===1){const s=T.shape(l[0]);if(s.x!=null)return[s.x,s.y];}const b=T.bounds(l);return b?[Math.round(b.x*2)/2,Math.round(b.y*2)/2]:null;};
T.spin=(a        )=>{const c=middle();if(!c)return;const many=T.sel.size>1;T.edit('turn',T.sel,(i     )=>T.turn(i,a,c[0],c[1]),!many&&Math.abs(a)<1);};
T.mirror=(ax        )=>{const c=middle();if(c)T.edit('turn over',T.sel,(i     )=>T.flip(i,ax,c[ax==='x'?0:1]));};
T.kill=()=>{if(T.sub){const {id,k}=T.sub;T.sub=null;T.edit('brick up an opening',[id],(i     )=>({...i,open:(i.open||[]).filter((_     ,n        )=>n!==k)}));T.tell('sel');return;}if(T.sel.size)T.remove(T.sel);};
T.again1=null;
T.twin=()=>{const l=T.selected();if(!l.length)return;const [dx,dy]=T.again1||[T.opts.snap>=1?T.opts.snap:1,T.opts.snap>=1?T.opts.snap:1],g=new Map               ();T.add('copy '+(l.length>1?l.length+' things':T.nameOf(l[0])),l.map((i     )=>{const o=T.shift(i,dx,dy,true);if(i.g){if(!g.has(i.g))g.set(i.g,'g'+Math.floor(Math.random()*1e6).toString(36));o.g=g.get(i.g);}return o;}));};
T.copy=()=>{const l=T.selected();if(!l.length)return false;const t=JSON.stringify({format:'cinderline-pieces',items:l});T.clip=l;try{navigator.clipboard&&navigator.clipboard.writeText(t).catch(()=>{});}catch(e){}T.say(l.length>1?l.length+' things copied':T.nameOf(l[0])+' copied');return true;};
T.paste=async()=>{let l=T.clip;try{const t=await navigator.clipboard.readText(),j=t&&t[0]==='{'?JSON.parse(t):null;if(j&&j.format==='cinderline-pieces'&&Array.isArray(j.items))l=j.items;}catch(e){}if(!l||!l.length)return T.say('Nothing copied yet');T.tools.stamp.how={items:l.map((i     )=>S.mapItem(i)).filter(Boolean),name:l.length>1?'the '+l.length+' copies':'the copy'};T.take('stamp');};
T.together=()=>{const l=T.selected();if(l.length<2)return;const same=l[0].g&&l.every((i     )=>i.g===l[0].g),g='g'+Math.floor(Math.random()*1e6).toString(36);T.edit(same?'ungroup':'group',T.sel,(i     )=>{const o={...i};if(same)delete o.g;else o.g=g;return o;});T.say(same?'Taken apart':'One group: they move together');};
T.lockUp=()=>{const l=T.selected();if(l.length){T.edit('lock',T.sel,(i     )=>({...i,lock:true}));T.select([]);T.say('Locked: the pointer goes through '+(l.length>1?'them':'it')+' (UNLOCK ALL is under the right button)');}};
/* something of the battle's own ground taken away: only the taking is kept, and undoing it brings the thing back */
T.takeAway=(p     )=>{const o=p&&p.ref;if(!o)return;if(o.building!=null&&!p.piece){const b=sim.buildings[o.building];if(b)return T.add('take away a building',[{t:'gone',k:'building',x:b.x,y:b.y,w:b.w,d:b.d}],{select:false});}
 T.add('take away '+p.what,[{t:'gone',k:p.what==='man'?'man':p.what==='vehicle'?'vehicle':p.what==='tree'?'tree':'object',x:o.x,y:o.y,...(p.what==='object'?{w:o.w,d:o.d}:null)}],{select:false});};

/* ---- the rubber: whatever it is drawn across ------------------------------------------------------------------------------------------------------ */
X.erase={cursor:'crosshair',label:'Rubber',p:null,
 move(e     ,on         ){const p=T.pick(e.x,e.y);X.erase.p=p.id&&!p.weak?p:p.what&&!p.id&&T.doc.base.how==='battle'?p:null;T.hover=null;if(on)X.erase.go();},
 go(){const p=X.erase.p;if(!p)return;if(p.id){const i=T.item(p.id);if(i&&!i.lock)T.change('',(d     )=>({...d,items:d.items.filter((q     )=>q.id!==p.id)}));}else T.takeAway(p);X.erase.p=null;},
 down(e     ){T.begin('rub out');X.erase.move(e,true);},up(){T.end();},stop(){if(T.holding())T.end();X.erase.p=null;},hint:()=>'Click a thing to take it away, or press and go over several',
 draw(){const p=X.erase.p;if(!p)return;if(p.id){const i=T.item(p.id);if(i)T.outline(i,INK.bad,2,{fill:'rgba(255,85,72,.18)'});}else if(p.ref){const o=p.ref;T.line3(T.lay(T.corners({x:o.x,y:o.y,w:o.w||1,d:o.d||1,yaw:o.yaw||0}),true),INK.bad,2,{close:true});}}};

/* ---- the land under the hand ---------------------------------------------------------------------------------------------------------------------
   The heights are a grid of their own laid over whatever the hills come to: h(x, y) = hills + grid. A brush of radius R
   works on each point of the grid by how near the middle it is, w = (1 - (r/R)²)², which is flat at the middle and comes
   to nothing at the rim with no edge to it. */
const cell=(w        ,h        )=>{const m=Math.max(w,h);return m<=260?1:m<=520?2:m<=1100?4:8;};
let G     =null;   // the grid being worked: s, nx, ny, a (m), z0 (the land as it was at each point when the stroke began)
function lift(){const [w,h]=T.size(),g=T.doc.ground.h,s=g?g.s:cell(w,h),nx=g?g.nx:Math.floor(w/s)+1,ny=g?g.ny:Math.floor(h/s)+1,a=new Float32Array(nx*ny);if(g){const d=S.mapReadHeights(g.d,nx*ny);for(let i=0;i<d.length;i++)a[i]=d[i]/100;}
 return{s,nx,ny,a,from:a.slice(),z0:new Float32Array(nx*ny).fill(NaN)};}
const under=(g     ,i        ,j        )=>{const k=j*g.nx+i;if(g.z0[k]!==g.z0[k])g.z0[k]=hgt(i*g.s,j*g.s);return g.z0[k]-g.from[k];};   // what lies under the grid there
const pack=(g     )=>{const d=new Int16Array(g.a.length);let any=false;for(let i=0;i<d.length;i++){d[i]=clamp(Math.round(g.a[i]*100),-3000,12000);if(d[i])any=true;}return any?{s:g.s,nx:g.nx,ny:g.ny,d:S.mapPackHeights(d)}:null;};
const setLand=(g     )=>{const h=pack(g);T.change('',(d     )=>{const q={...d.ground};if(h)q.h=h;else delete q.h;return{...d,ground:q};});};
const BR     =T.brushes={raise:'Raise',lower:'Lower',smooth:'Smooth',flat:'Level',rough:'Roughen',clear:'Undo here'};
const noise=(x        ,y        )=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return(n-Math.floor(n))*2-1;};
const soft=(x        ,y        )=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=(t        )=>t*t*(3-2*t),a=noise(i,j),b=noise(i+1,j),c=noise(i,j+1),d=noise(i+1,j+1);return(a+(b-a)*s(u))*(1-s(v))+(c+(d-c)*s(u))*s(v);};
const sh     =X.shape={cursor:'none',label:'Shape the land',how:{k:'raise',r:8,rate:2},on:false,level:0,
 work(dt        ){const g=G,h=sh.how,p=T.at;if(!g||!p)return;const R=h.r,i0=Math.max(0,Math.ceil((p.x-R)/g.s)),i1=Math.min(g.nx-1,Math.floor((p.x+R)/g.s)),j0=Math.max(0,Math.ceil((p.y-R)/g.s)),j1=Math.min(g.ny-1,Math.floor((p.y+R)/g.s)),k=T.alt&&(h.k==='raise'||h.k==='lower')?-1:1,src=h.k==='smooth'?g.a.slice():null;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=i*g.s,y=j*g.s,q=((x-p.x)**2+(y-p.y)**2)/(R*R);if(q>=1)continue;const w=(1-q)*(1-q),n=j*g.nx+i;
   if(h.k==='raise')g.a[n]+=k*h.rate*w*dt;else if(h.k==='lower')g.a[n]-=k*h.rate*w*dt;
   else if(h.k==='flat')g.a[n]+=(sh.level-under(g,i,j)-g.a[n])*Math.min(1,w*dt*h.rate*3);
   else if(h.k==='rough')g.a[n]+=soft(x/(R*.35)+7,y/(R*.35)+3)*h.rate*.5*w*dt;
   else if(h.k==='clear')g.a[n]+=(0-g.a[n])*Math.min(1,w*dt*h.rate*3);
   else if(src){let s=0,c=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=g.nx||jj>=g.ny)continue;s+=src[jj*g.nx+ii]+under(g,ii,jj);c++;}g.a[n]+=(s/c-under(g,i,j)-g.a[n])*Math.min(1,w*dt*h.rate*4);}
   g.a[n]=clamp(g.a[n],-30,120);}
  sh.live=true;},
 down(){if(!T.at)return;G=lift();sh.on=true;sh.level=T.at.z;T.begin((BR[sh.how.k]||'Shape').toLowerCase()+' the land');sh.work(.05);sh.due=0;},
 move(){},tick(dt        ,now        ){if(!sh.on||!G)return;sh.work(dt);if(now>sh.due){sh.due=now+140;setLand(G);}},
 up(){if(!sh.on)return;sh.on=false;setLand(G);T.end();G=null;},stop(){if(sh.on){sh.on=false;T.cancel();G=null;}},
 press(c        ){const n=c==='BracketRight'?1.25:c==='BracketLeft'?.8:0;if(n){sh.how={...sh.how,r:clamp(Math.round(sh.how.r*n*2)/2,1,200)};T.tell('tool');return true;}return false;},
 wheel(d        ){sh.how={...sh.how,r:clamp(Math.round(sh.how.r*Math.exp(-d*.001)*2)/2,1,200)};T.tell('tool');return true;},
 hint:()=>'Hold the button and go over the ground · [ and ] or ALT-wheel for the size'+(sh.how.k==='raise'||sh.how.k==='lower'?' · ALT for the other way':'')+(sh.how.k==='flat'?' · level with where you press':''),
 draw(){const p=T.at;if(!p||!T.over)return;const R=sh.how.r;T.line3(T.lay(T.ring(p.x,p.y,R),true),INK.sel,1.8,{close:true});T.line3(T.lay(T.ring(p.x,p.y,R*.54),true),'rgba(242,196,107,.5)',1,{close:true,under:false});
  /* the land as it is under the brush now, before the ground itself has been laid again */
  if(G&&sh.on){const g=G,i0=Math.max(0,Math.ceil((p.x-R)/g.s)),i1=Math.min(g.nx-1,Math.floor((p.x+R)/g.s)),j0=Math.max(0,Math.ceil((p.y-R)/g.s)),j1=Math.min(g.ny-1,Math.floor((p.y+R)/g.s)),st=Math.max(1,Math.ceil(Math.max(i1-i0,j1-j0)/18)),z=(i        ,j        )=>under(g,i,j)+g.a[j*g.nx+i]+.05;
   for(let j=j0;j<=j1;j+=st){const l=[];for(let i=i0;i<=i1;i+=st)l.push([i*g.s,j*g.s,z(i,j)]);if(l.length>1)T.line3(l,'rgba(242,196,107,.55)',1,{under:false});}for(let i=i0;i<=i1;i+=st){const l=[];for(let j=j0;j<=j1;j+=st)l.push([i*g.s,j*g.s,z(i,j)]);if(l.length>1)T.line3(l,'rgba(242,196,107,.55)',1,{under:false});}}
  T.label3(p.x,p.y,p.z,(p.z>=0?'+':'')+p.z.toFixed(1)+' m',{bold:true,up:20});}};
/* a slope from one place to another, as wide as the brush: for a ramp, a cutting or an embankment */
X.ramp={cursor:'crosshair',label:'Ramp',how:{r:3},a:null,
 down(){X.ramp.a=T.at&&{...T.at};},move(){},stop(){X.ramp.a=null;},hint:()=>'Press where the slope begins and pull to where it ends · its width is on the right',
 up(){const a=X.ramp.a,b=T.at;X.ramp.a=null;if(!a||!b)return;const L=Math.hypot(b.x-a.x,b.y-a.y);if(L<1)return;const g=lift(),R=X.ramp.how.r;T.begin('make a ramp');
  for(let j=0;j<g.ny;j++)for(let i=0;i<g.nx;i++){const x=i*g.s-a.x,y=j*g.s-a.y,u=(x*(b.x-a.x)+y*(b.y-a.y))/L,v=Math.abs(-x*(b.y-a.y)+y*(b.x-a.x))/L;if(u<-R*.5||u>L+R*.5||v>R*2)continue;const t=clamp(u/L,0,1),z=a.z+(b.z-a.z)*t,e=Math.max(0,u<0?-u:u>L?u-L:0)/(R*.5),q=v<=R?1:1-(v-R)/R,w=q*q*(3-2*q)*(1-e);const n=j*g.nx+i;g.a[n]+=(z-under(g,i,j)-g.a[n])*w;}
  setLand(g);T.end();},
 draw(){const a=X.ramp.a,b=T.at;if(!b)return;if(!a){cross(b);return;}const L=Math.hypot(b.x-a.x,b.y-a.y)||1,z=(t        )=>a.z+(b.z-a.z)*t+.06,nx=-(b.y-a.y)/L*X.ramp.how.r,ny=(b.x-a.x)/L*X.ramp.how.r;T.fill3([[a.x+nx,a.y+ny,z(0)],[b.x+nx,b.y+ny,z(1)],[b.x-nx,b.y-ny,z(1)],[a.x-nx,a.y-ny,z(0)]],'rgba(242,196,107,.25)');T.line3([[a.x+nx,a.y+ny,z(0)],[b.x+nx,b.y+ny,z(1)],[b.x-nx,b.y-ny,z(1)],[a.x-nx,a.y-ny,z(0)]],INK.sel,1.8,{close:true});T.label3((a.x+b.x)/2,(a.y+b.y)/2,z(.5),m1(L)+', '+(b.z-a.z>=0?'+':'')+(b.z-a.z).toFixed(1)+' m, '+Math.round(Math.atan((b.z-a.z)/L)*57.3)+'°',{bold:true,up:14});}};
/* what the ground is made of, laid on with a wide brush */
const LAID     =T.laid={grass:['Grass','#7d9a56'],meadow:['Meadow','#93a85c'],earth:['Bare earth','#8a6d4b'],plough:['Ploughed','#6f563b'],sand:['Sand','#cdb886'],gravel:['Gravel','#a29c90'],asphalt:['Asphalt','#55595d'],slabs:['Concrete','#9b9c98'],setts:['Setts','#7f7a74'],flags:['Paving','#aaa79e'],forest:['Forest floor','#5f5a3c'],reeds:['Reeds','#8b8f55'],rock:['Rock','#827d76'],snow:['Snow','#e8edf0'],deck:['Boards','#9b7c55'],none:['As it was','#6b747b']};
const pa     =X.paint={cursor:'none',label:'Lay ground',how:{k:'grass',r:3},p:null,
 down(){if(T.at)pa.p=[[rd(T.at.x),rd(T.at.y)]];},move(e     ,on         ){if(!on||!pa.p||!T.at)return;const l=pa.p[pa.p.length-1];if(Math.hypot(T.at.x-l[0],T.at.y-l[1])>Math.max(.4,pa.how.r*.35)&&pa.p.length<380)pa.p.push([rd(T.at.x),rd(T.at.y)]);},
 up(){const p=pa.p;pa.p=null;if(!p)return;if(p.length===1)p.push([p[0][0]+.05,p[0][1]]);const h=pa.how;T.change('lay '+LAID[h.k][0].toLowerCase(),(d     )=>({...d,ground:{...d.ground,paint:[...(d.ground.paint||[]),{kind:h.k,line:p,width:h.r*2}]}}));},
 stop(){pa.p=null;},press:(c        )=>{const n=c==='BracketRight'?1.25:c==='BracketLeft'?.8:0;if(n){pa.how={...pa.how,r:clamp(Math.round(pa.how.r*n*4)/4,.25,60)};T.tell('tool');return true;}return false;},wheel(d        ){pa.how={...pa.how,r:clamp(Math.round(pa.how.r*Math.exp(-d*.001)*4)/4,.25,60)};T.tell('tool');return true;},
 hint:()=>'Hold the button and go over the ground · [ and ] for the width · men, wheels and fire each meet it as it is',
 draw(){const p=T.at;if(pa.p)for(const r of T.band(pa.p.length>1?pa.p:[pa.p[0],[pa.p[0][0]+.05,pa.p[0][1]]],pa.how.r*2))T.fill3(T.lay(r,true),LAID[pa.how.k][1]+'99');if(p&&T.over)T.line3(T.lay(T.ring(p.x,p.y,pa.how.r),true),LAID[pa.how.k][1],2.4,{close:true});}};

/* ---- the walk a group is given ------------------------------------------------------------------------------------------------------------------------ */
X.path={cursor:'crosshair',label:'Route',ids:[]            ,pts:[]              ,s:null,
 enter(){X.path.ids=T.selected().filter((i     )=>i.t==='men'||i.t==='vehicle').map((i     )=>i.id);X.path.pts=[];},
 move(){X.path.s=T.snap(T.at,{ends:false});},down(){X.path.s=T.snap(T.at,{ends:false});},up(e     ){if(X.path.s)X.path.pts.push([rd(X.path.s.x),rd(X.path.s.y)]);},
 put(loop          ){const p=X.path.pts;X.path.pts=[];if(p.length)T.edit('give a route',X.path.ids,(i     )=>({...i,job:{...(i.job||{}),how:'patrol',path:p,loop:loop||undefined,at:undefined}}));T.take('select');},
 right(){X.path.put();return true;},twice(){X.path.pts.pop();X.path.put();},stop(){X.path.pts=[];X.path.s=null;},press(c        ){if(c==='Enter'){X.path.put();return true;}if(c==='KeyC'){X.path.put(true);return true;}if(c==='Backspace'&&X.path.pts.length){X.path.pts.pop();return true;}return false;},
 hint:()=>X.path.pts.length?'Click for the next point · right-click or ENTER to finish · C to go round and round':'Click along the way they are to walk',
 draw(){const i=T.item(X.path.ids[0]);if(!i)return;const p=[[i.x,i.y],...X.path.pts];if(X.path.s)p.push([X.path.s.x,X.path.s.y]);if(p.length>1){T.arrow(p,T.SIDE[i.side],2.2,{dash:[8,5]});T.label3(p[p.length-1][0],p[p.length-1][1],hgt(p[p.length-1][0],p[p.length-1][1]),m1(S.mapLen(p))+' · '+Math.round(S.mapLen(p)/1.3)+' s at a walk',{up:18});}for(const q of X.path.pts)T.dot(T.proj(q[0],q[1],hgt(q[0],q[1])),4.5,T.SIDE[i.side],'#0a0e11');}};
/* a point pointed at, for something that asks for one: which place, which building */
X.point={cursor:'crosshair',label:'Point it out',how:{ask:'',want:()=>true,got:()=>{}},move(e     ){const p=T.pick(e.x,e.y,{only:(i     )=>X.point.how.want(i)});T.hover=p.id;},down(){},up(e     ){const p=T.pick(e.x,e.y,{only:(i     )=>X.point.how.want(i)});if(p.id){const f=X.point.how.got;T.take('select');f(p.id);}},hint:()=>X.point.how.ask,right(){T.take('select');return true;}};

/* ---- a tape ---------------------------------------------------------------------------------------------------------------------------------------------- */
X.tape={cursor:'crosshair',label:'Tape',a:null,b:null,down(){const s=T.snap(T.at,{});X.tape.a=s&&{x:s.x,y:s.y,z:hgt(s.x,s.y)};X.tape.b=null;},move(e     ,on         ){const s=T.snap(T.at,{});if(on&&s)X.tape.b={x:s.x,y:s.y,z:hgt(s.x,s.y)};X.tape.s=s;},up(){},stop(){X.tape.a=X.tape.b=null;},hint:()=>'Press and pull from one place to another',
 draw(){const {a,b,s}=X.tape;if(s&&!b)cross(s);if(!a||!b)return;const L=Math.hypot(b.x-a.x,b.y-a.y);T.line3([[a.x,a.y,a.z+.08],[b.x,b.y,b.z+.08]],'#fff',2);for(const q of [a,b])T.dot(T.proj(q.x,q.y,q.z+.08),4,'#fff','#0a0e11');
  T.label3((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,L.toFixed(2)+' m'+(Math.abs(b.z-a.z)>.05?', '+(b.z>a.z?'+':'')+(b.z-a.z).toFixed(1)+' m':'')+' · '+(L/1.4).toFixed(0)+' s at a walk, '+(L/4.6).toFixed(0)+' s at a run',{bold:true,up:16});}};
})();

               
