/* GENERATED from src/sand-table.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The sand table (7.406): the map editor. Fetched the first time it is opened (map-shelf.ts), browser only.

   WHAT IS ON THE TABLE. The battle itself, stopped. A drawn map (map-doc.ts) is raised by the maker that raises it to be
   fought (map-build.ts), so what is seen here is what will be there: the same walls, water, woods and light, the men who
   will fight standing where they will start. Nothing is drawn twice and nothing has to be guessed at.

   A CHANGE. The record is never altered: a change makes a new one that shares all it did not touch, so going back is
   putting the old one down again, and what has to be laid afresh is whatever is not the same object as before. A wall, a
   crate or a man is lifted and laid again on its own, in a frame; land (a hill, a road, the heights) moves everything
   that stands on it, so for that the whole map is raised again, no oftener than the machine can do it.

   THIS FILE is the table: the record and its undo, the eye over it, what lies under the pointer, the drawing over the
   picture. The tools are sand-tools.ts, the panels sand-panels.ts, what can be asked of a map sand-study.ts. */
(function(){
'use strict';
const WN     =window,S=WN.CinderSim&&WN.CinderSim.Simulation,M=WN.CinderMaps;if(!S||!M)return;
const PI=Math.PI,TAU=PI*2,clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v,GL=()=>WN.CinderGL,FC=()=>WN.CinderFreeCam;
const el=(tag        ,cls         ,text         )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const T     =WN.CinderSandTable={open:false,doc:null,sel:new Set        (),hover:null,opts:{grid:true,snap:.5,snapOn:true,ends:true,orders:true,areas:true,work:true,roofs:true},tools:{},cur:null,layers:[],keys:{},el,clamp,
 INK:{sel:'#f2c46b',hot:'#ffffff',dim:'#9fb0b6',blue:'#5b9bff',red:'#ff6a5e',amber:'#d8a634',green:'#6fce8a',bad:'#ff5548',water:'#5fb3d9'}};
const INK=T.INK;

/* ---- who is told of what ------------------------------------------------------------------------------------------------ */
const ears     ={};
T.on=(k        ,f     )=>{(ears[k]||(ears[k]=[])).push(f);};
const tell=T.tell=(k        ,...a       )=>{for(const f of ears[k]||[])try{f(...a);}catch(e){console.error(e);}};
T.say=(text        ,kind         )=>tell('say',text,kind||'');

/* ---- the record, and going back ------------------------------------------------------------------------------------------- */
let at=new Map            (),serial=0,hold     =null,draftDue=0;
const past       =[],ahead       =[];
T.item=(id     )=>at.get(id)||null;
T.selected=()=>T.doc?T.doc.items.filter((i     )=>T.sel.has(i.id)):[];
T.id=(t        )=>{let k='';do k=t[0]+(++serial).toString(36);while(at.has(k));return k;};
function put(d     ){
 T.doc=d;at=new Map(d.items.map((i     )=>[i.id,i]));let lost=false;for(const id of [...T.sel])if(!at.has(id)){T.sel.delete(id);lost=true;}
 stale=true;draftDue=performance.now()+1200;tell('doc');if(lost)tell('sel');
}
/* A change by name. Within a drag it is part of the drag; `soft`, and soon after another of its name, part of that one. */
T.change=(label        ,f     ,soft          )=>{
 const d=typeof f==='function'?f(T.doc):f;if(!d||d===T.doc)return false;
 if(hold){put(d);return true;}
 const now=performance.now(),l=past[past.length-1];
 if(soft&&l&&l.soft&&l.label===label&&now-l.at<900)l.at=now;
 else{past.push({doc:T.doc,sel:[...T.sel],label,at:now,soft:!!soft});if(past.length>400)past.shift();}
 ahead.length=0;T.saved=false;put(d);return true;
};
T.begin=(label        )=>{if(hold)T.end();hold={doc:T.doc,sel:[...T.sel],label,at:0};};
T.end=()=>{const h=hold;hold=null;if(h&&h.doc!==T.doc){past.push(h);ahead.length=0;T.saved=false;stale=true;tell('doc');}return !!h&&h.doc!==T.doc;};
T.cancel=()=>{const h=hold;hold=null;if(h&&h.doc!==T.doc){T.sel=new Set(h.sel);put(h.doc);tell('sel');}};
T.holding=()=>!!hold;
const step=(from       ,to       ,word        )=>{if(hold)return T.cancel();const q=from.pop();if(!q){T.say('Nothing to '+(word==='Undone'?'undo':'redo'));return;}
 to.push({doc:T.doc,sel:[...T.sel],label:q.label,at:0});T.sel=new Set(q.sel);T.saved=false;put(q.doc);tell('sel');T.say(word+': '+q.label);};
T.undo=()=>step(past,ahead,'Undone');T.redo=()=>step(ahead,past,'Done again');
T.can=()=>({undo:past.length>0,redo:ahead.length>0,last:past.length?past[past.length-1].label:''});
T.select=(ids     ,more          )=>{const s=more?new Set        (T.sel):new Set        ();for(const id of ids||[])if(at.has(id)){if(more&&T.sel.has(id)&&ids.length===1)s.delete(id);else s.add(id);}
 if(s.size===T.sel.size&&[...s].every(i=>T.sel.has(i)))return;T.sel=s;tell('sel');};
/* a thing and whatever is grouped with it */
T.group=(id        )=>{const i=at.get(id);if(!i||!i.g)return[id];return T.doc.items.filter((q     )=>q.g===i.g).map((q     )=>q.id);};
T.add=(label        ,list       ,o      )=>{
 let men=0;for(const i of T.doc.items)if(i.t==='men')men+=i.n;
 const made       =[],ids=new Map               ();
 for(const i of list){const id=i.id&&!at.has(i.id)&&!made.some(q=>q.id===i.id)?i.id:T.id(i.t);if(i.id)ids.set(i.id,id);const q=S.mapItem({...i,id});if(!q)continue;if(q.t==='men'&&(men+=q.n)>S.mapLimits.men){T.say('A map holds '+S.mapLimits.men+' men placed by hand at most','bad');continue;}made.push(q);}
 /* what a copy names is the copy beside it, where there is one: a patrol's building, a plan's walls */
 for(const q of made){if(q.b&&ids.has(q.b))q.b=ids.get(q.b);for(const j of [q.job,q.job&&q.job.wake,q.late])if(j&&j.at&&ids.has(j.at))j.at=ids.get(j.at);}
 if(!made.length)return[];
 if(T.doc.items.length+made.length>S.mapLimits.items){T.say('That is more than a map holds','bad');return[];}
 T.change(label,(d     )=>({...d,items:d.items.concat(made)}));if(!o||o.select!==false)T.select(made.map(i=>i.id));return made;
};
T.edit=(label        ,ids                  ,f               ,soft          )=>{const s=new Set(ids);return T.change(label,(d     )=>{let n=0;const items=d.items.map((i     )=>{if(!s.has(i.id))return i;const q=f(i);if(!q||q===i)return i;n++;return S.mapItem({...q,id:i.id})||i;});return n?{...d,items}:d;},soft);};
T.remove=(ids                  ,label         )=>{const s=new Set([...ids].filter(id=>{const i=at.get(id);return i&&!i.lock;}));if(!s.size)return false;return T.change(label||(s.size>1?'delete '+s.size+' things':'delete '+T.nameOf(at.get([...s][0]))),(d     )=>({...d,items:d.items.filter((i     )=>!s.has(i.id))}));};
T.patch=(label        ,f     ,soft          )=>T.change(label,(d     )=>({...d,...(typeof f==='function'?f(d):f)}),soft);

/* ---- what a thing is called, and where it lies ------------------------------------------------------------------------------ */
const WORD     ={wall:'wall',block:'block',car:'car',house:'house',plan:'building',tree:'tree',wood:'wood',bush:'bush',road:'road',river:'river',trench:'trench',crater:'crater',hill:'hill',patch:'patch',lamp:'lamp',wire:'wire',mines:'minefield',men:'men',vehicle:'vehicle',start:'start',goal:'place',text:'note',gone:'taken away'};
T.nameOf=(i     )=>{if(!i)return'';if(i.n&&i.t!=='men'&&i.t!=='mines')return i.n;
 if(i.t==='wall')return S.mapStuff[i.stuff].label;if(i.t==='block')return S.mapStuff[i.stuff].label+' block';if(i.t==='prop')return S.mapProps[i.k].label;if(i.t==='thing')return S.mapThings[i.k];
 if(i.t==='men')return i.name||S.mapWho[i.who].label;if(i.t==='vehicle'){const c=S.vehicleClasses[i.k];return c&&c.name||i.k;}if(i.t==='lamp')return S.mapLamps[i.k];if(i.t==='start')return(i.side?'Red':'Blue')+' start';
 if(i.t==='road')return i.track?'Track':'Road';if(i.t==='hill')return i.h<0?'Hollow':'Hill';const w=WORD[i.t]||i.t;return w[0].toUpperCase()+w.slice(1);};
/* The shape of a thing on the ground, for picking, outlining, snapping and measuring alike: a line with a width, a box
   with a turn, a disc, or a point. Kept with the record it was read from, which never changes. */
const shapes=new WeakMap         ();
T.shape=(i     )=>{let s=shapes.get(i);if(s)return s;const t=i.t;
 if(t==='wall')s={k:'line',p:i.p,w:i.th,closed:!!i.closed,h:i.h,z:i.z||0,solid:true};
 else if(t==='road'||t==='river'||t==='trench')s={k:'line',p:S.mapLine(i),raw:i.p,w:i.w,h:0};
 else if(t==='wire')s={k:'line',p:i.p,w:1.6,h:.9};
 else if(t==='block')s={k:'box',x:i.x,y:i.y,w:i.w,d:i.d,yaw:i.yaw,h:i.h,z:i.z||0,solid:true};
 else if(t==='prop'){const D=S.mapProps[i.k],q=i.s||1;s={k:'box',x:i.x,y:i.y,w:D.w*q,d:D.d*q,yaw:i.yaw,h:D.h*q,z:i.z||0,solid:true};}
 else if(t==='car')s={k:'box',x:i.x,y:i.y,w:4.4,d:1.8,yaw:i.yaw,h:1.45,z:0,solid:true};
 else if(t==='house')s={k:'box',x:i.x,y:i.y,w:i.w,d:i.d,yaw:0,h:3*i.storeys,z:0,solid:true};
 else if(t==='vehicle'){const c=S.vehicleClasses[i.k]||{};s={k:'box',x:i.x,y:i.y,w:c.w||c.length||6,d:c.d||c.width||2.6,yaw:i.yaw,h:c.h||c.height||2.3,z:0,solid:true};}
 else if(t==='mines')s={k:'box',x:i.x,y:i.y,w:i.w,d:i.d,yaw:i.yaw,h:0,z:0,area:true};
 else if(t==='plan'||t==='start'||t==='goal'||t==='gone')s={k:'box',x:i.x,y:i.y,w:i.w||2,d:i.d||2,yaw:0,h:0,z:0,area:t!=='gone'};
 else if(t==='wood'||t==='hill'||t==='crater'||t==='patch')s={k:'disc',x:i.x,y:i.y,r:i.r,area:true};
 else if(t==='bush')s={k:'disc',x:i.x,y:i.y,r:i.r};
 else if(t==='men'){const p=S.mapSpots(i);let r=.5;for(const q of p)r=Math.max(r,Math.hypot(q.x-i.x,q.y-i.y)+.45);s={k:'men',x:i.x,y:i.y,r,p};}
 else s={k:'point',x:i.x,y:i.y,r:.6};
 shapes.set(i,s);return s;};
T.corners=(s     ,m         )=>{const c=Math.cos(s.yaw||0),n=Math.sin(s.yaw||0),a=s.w/2+(m||0),b=s.d/2+(m||0);return[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,v])=>[s.x+u*c-v*n,s.y+u*n+v*c]);};
T.bounds=(list       )=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const f=(x        ,y        ,r        )=>{x0=Math.min(x0,x-r);y0=Math.min(y0,y-r);x1=Math.max(x1,x+r);y1=Math.max(y1,y+r);};
 for(const i of list){const s=T.shape(i);if(s.k==='line')for(const q of s.p)f(q[0],q[1],s.w/2);else if(s.k==='box')for(const q of T.corners(s))f(q[0],q[1],0);else f(s.x,s.y,s.r);}
 return x1<x0?null:{x0,y0,x1,y1,x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,d:y1-y0};};
T.size=()=>{const b=T.doc.base;return b.how==='open'?[b.w,b.h]:b.how==='floor'?(()=>{const L=S.arenaFloors[b.floor].L;return[L,Math.round(L*(b.deep||1))];})():[sim.map.w,sim.map.h];};
/* a thing moved, turned or turned over, whatever kind it is */
const roomsBy=(i     ,f                                 )=>{const o     ={};
 if(i.rooms)o.rooms=i.rooms.map((r     )=>{const a=f(r.x0,r.y0),b=f(r.x1,r.y1);return{...r,x0:Math.min(a[0],b[0]),y0:Math.min(a[1],b[1]),x1:Math.max(a[0],b[0]),y1:Math.max(a[1],b[1])};});
 for(const k of ['doors','windows'])if(i[k])o[k]=i[k].map((d     )=>{const a=f(d.x,d.y),e=d.axis==='v'?f(d.x,d.y+1):f(d.x+1,d.y);return{...d,x:a[0],y:a[1],axis:Math.abs(e[0]-a[0])>.5?'h':'v'};});return o;};
T.shift=(i     ,dx        ,dy        ,path          )=>{const o={...i};if(i.p)o.p=i.p.map((q          )=>[q[0]+dx,q[1]+dy]);if(i.x!=null){o.x=i.x+dx;o.y=i.y+dy;}
 Object.assign(o,roomsBy(i,(x,y)=>[x+dx,y+dy]));if(path&&i.job&&i.job.path)o.job={...i.job,path:i.job.path.map((q          )=>[q[0]+dx,q[1]+dy])};return o;};
const NEXT     ={n:'e',e:'s',s:'w',w:'n'},OVERX     ={e:'w',w:'e'},OVERY     ={n:'s',s:'n'};
T.turn=(i     ,a        ,cx        ,cy        )=>{const c=Math.cos(a),s=Math.sin(a),f=(x        ,y        )=>[cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c],o={...i},q=Math.round(a/(PI/2)),right=Math.abs(a-q*PI/2)<1e-3;
 if(i.p)o.p=i.p.map((p          )=>f(p[0],p[1]));if(i.x!=null){const p=f(i.x,i.y);o.x=p[0];o.y=p[1];}
 if(i.yaw!=null)o.yaw=T.norm(i.yaw+a);
 else if(i.w!=null&&i.d!=null&&right){const k=((q%4)+4)%4;if(k%2){o.w=i.d;o.d=i.w;}if(i.front)for(let n=0;n<k;n++)o.front=NEXT[o.front];Object.assign(o,roomsBy(i,f));}
 else if(i.w!=null)Object.assign(o,roomsBy(i,(x,y)=>[x+o.x-i.x,y+o.y-i.y]));
 if(i.job&&i.job.path)o.job={...i.job,path:i.job.path.map((p          )=>f(p[0],p[1]))};return o;};
T.flip=(i     ,across        ,c        )=>{const X=across==='x',f=(x        ,y        )=>X?[2*c-x,y]:[x,2*c-y],o={...i};
 if(i.p)o.p=i.p.map((p          )=>f(p[0],p[1]));if(i.x!=null){const p=f(i.x,i.y);o.x=p[0];o.y=p[1];}if(i.yaw!=null)o.yaw=T.norm(X?PI-i.yaw:-i.yaw);
 if(i.front)o.front=(X?OVERX:OVERY)[i.front]||i.front;Object.assign(o,roomsBy(i,f));if(i.job&&i.job.path)o.job={...i.job,path:i.job.path.map((p          )=>f(p[0],p[1]))};return o;};
T.norm=(a        )=>{a%=TAU;return a>PI?a-TAU:a<=-PI?a+TAU:a;};

/* ---- the map raised, and what changed laid again ------------------------------------------------------------------------------ */
let stale=false,shown     =null,freeAt=0,took=0,before     =null,zlo=0,zhi=0,dead=0;
T.seed=1;T.rough=false;
const LAND=new Set        (S.mapGroundKinds),STAND=new Set(['wall','house','plan','block','prop','car']),ORDER     ={plan:0,house:0,wall:1,block:1,prop:1,car:1,tree:2,wood:2,bush:2,lamp:3,thing:3,wire:3,mines:3,vehicle:4,men:5};
const seedOf=(d     )=>d.base.how==='battle'?d.base.seed:T.seed;
/* the whole of it: a new battle, set up as PLAY sets one up, and never let go */
/* The work light: a map of the night, of dusk or of bad weather is drawn on by day, unless its own light is asked for. Only
   the table's: it is played, tried and kept as it says. A battle's ground is a real place at a real hour, with that day's
   sky over it, so it always has a light of its own. */
T.dim=(d     )=>{const L=d.look;return d.base.how==='battle'||L.time==='night'||L.time==='dusk'||!!L.weather&&L.weather!=='CLEAR';};
const lit=(d     )=>{const o=S.mapLaunch(d);if(T.opts.work&&T.dim(d)){o.timeOfDay='day';o.weather='CLEAR';}return o;};
function raise(d     ){
 const t0=performance.now();S.mapTables.next=true;
 try{
  if(!sim.onTable||shown&&shown.base.how!==d.base.how||!shown){WN.launchOperation(seedOf(d),false,lit(d));}
  else{S.settings={...S.settings,...lit(d)};const n=new S(seedOf(d));sim=n;sim.onSound=playSound;selected=[];districtKey='';reliefKey='';winterSprites.clear();}
 }finally{S.mapTables.next=false;}
 paused=true;acc=0;shown=d;dead=0;
 const G=GL(),F=FC()&&FC().state;if(G&&G.fineTerrain&&G.fineTerrain.rebuild)G.fineTerrain.rebuild();
 if(F)F.key=sim.map.w+'x'+sim.map.h+':'+(sim.operationSeed??sim.seed);
 /* how high and how low the ground goes, for the pointer's line to be cut to */
 zlo=0;zhi=0;for(let j=0;j<=40;j++)for(let i=0;i<=40;i++){const z=hgt(sim.map.w*i/40,sim.map.h*j/40);if(z<zlo)zlo=z;if(z>zhi)zhi=z;}
 T.rough=zhi-zlo>.02;took=performance.now()-t0;freeAt=performance.now()+Math.min(900,took*1.2);tell('raised');
}
/* what is not the same as it was, lifted and laid again; false where only the whole will do */
function mend(a     ,b     ){
 if(!a||!sim.onTable||a.base!==b.base||a.look!==b.look||a.ground!==b.ground||a.scatter!==b.scatter)return false;
 if(a.sides!==b.sides)for(let t=0;t<2;t++){const p=a.sides[t],q=b.sides[t];if(p!==q&&(p.men!==q.men||p.grade!==q.grade||p.arms!==q.arms||p.army!==q.army))return false;}
 const A=new Map            (a.items.map((i     )=>[i.id,i])),off       =[],on       =[];
 for(const i of b.items){const o=A.get(i.id);A.delete(i.id);if(o===i)continue;if(o)off.push(o);on.push(i);}
 for(const i of A.values())off.push(i);
 if(!off.length&&!on.length){S.mapRemember(sim,b);return true;}
 for(const i of off.concat(on))if(LAND.has(i.t)||i.t==='start')return false;
 if(on.length>400)return false;
 for(const i of off){S.mapLift(sim,i.id);dead++;}
 S.mapRemember(sim,b);on.sort((p,q)=>(ORDER[p.t]??9)-(ORDER[q.t]??9));
 /* a plan's walls stand by its number, so a plan laid again has its walls laid again after it */
 for(const i of on)S.mapPut(sim,i);
 S.mapReindex(sim);
 /* where the land is not level, what stands on it is trodden in, which moves the ground round it: when the hand is off it */
 if(T.rough&&took<700&&off.concat(on).some(i=>STAND.has(i.t)))T.tread=true;   // (a country that is seconds in the raising is trodden in when it is played)
 return true;
}
function settle(now        ){
 if(!stale&&!(T.tread&&!hold&&now>freeAt+250)&&!(dead>600&&!hold&&now>freeAt+1500))return;
 const d=T.doc,whole=!stale;
 try{
  if(!whole&&mend(shown,d)){shown=d;stale=false;return;}
  if(now<freeAt&&shown&&!whole)return;        // (raised again no oftener than it can be: the last change is never lost, only late)
  stale=false;T.tread=false;raise(d);
 }catch(e     ){stale=false;T.tread=false;console.error(e);T.say('That could not be laid: '+(e&&e.message||e),'bad');}
}
T.raisedIn=()=>took;
T.again=()=>{shown=null;stale=true;freeAt=0;};

/* ---- the eye over the table ------------------------------------------------------------------------------------------------------
   Where it looks (x, y, z), how much of the ground it takes in top to bottom there (size, m), its bearing, its tilt and its
   lens; from those, how far back it stands: size / (2 tan(fov/2)). The plan is the same eye straight overhead through a long
   lens a long way up, which is what makes its walls stand on their own feet; on foot it is the same eye with no distance. */
const V     =T.view={x:30,y:30,z:0,size:46,yaw:-PI/2,pitch:-.95,fov:.62,mode:'3d'},C     ={...V},held=new Set        ();
let last=0,flat     =null;
const hgt=T.height=(x        ,y        )=>{const s=sim;return s&&s.heightAt?s.heightAt(x,y)||0:0;};
const aim=(c     )=>{const cp=Math.cos(c.pitch),sp=Math.sin(c.pitch),cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),F=[cy*cp,sy*cp,sp],R=[-sy,cy,0],U=[-sp*cy,-sp*sy,cp],tan=Math.tan(c.fov/2),dist=c.size/(2*tan);
 return{e:[c.x-F[0]*dist,c.y-F[1]*dist,c.z-F[2]*dist],F,R,U,tan,asp:W/Math.max(1,H),dist};};
T.cam=aim(C);
const planFov=(size        )=>Math.max(.14,2*Math.atan(size/2/2000));
const snapTo=()=>{for(const k of ['x','y','z','size','yaw','pitch','fov'])C[k]=V[k];T.cam=aim(C);};
function bound(){const [w,h]=T.size(),m=Math.max(w,h);if(V.mode==='walk'){V.size=.002;V.x=clamp(V.x,.5,w-.5);V.y=clamp(V.y,.5,h-.5);V.z=hgt(V.x,V.y)+1.65;return;}
 V.size=clamp(V.size,1.2,m*2.4);V.x=clamp(V.x,-m*.4,w+m*.4);V.y=clamp(V.y,-m*.4,h+m*.4);if(V.mode==='plan'){V.pitch=-PI/2+1e-4;V.fov=planFov(V.size);}else{V.pitch=clamp(V.pitch,-1.5,.35);V.fov=.62;}}
/* the eye never under the ground it looks at */
function clear(){if(V.mode!=='3d')return;for(let k=0;k<8;k++){const c=aim(V),g=hgt(c.e[0],c.e[1])+.5;if(c.e[2]>=g)break;V.pitch-=.04;}}
T.mode=(m        )=>{
 if(m===V.mode)return;const was=V.mode;
 if(was==='3d')flat={yaw:V.yaw,pitch:V.pitch,size:V.size};
 if(m==='walk'){const p=T.at&&T.over?T.at:{x:V.x,y:V.y};V.x=p.x;V.y=p.y;V.pitch=-.05;V.fov=1.05;}
 else if(m==='plan'){V.yaw=Math.round(V.yaw/(PI/2))*(PI/2);if(was==='walk')V.size=flat?flat.size:40;}
 else{V.pitch=flat?flat.pitch:-.95;if(was==='walk')V.size=flat?flat.size:30;}
 V.mode=m;if(m!=='walk')V.z=hgt(V.x,V.y);bound();tell('view');};
T.frameUp=(b      ,quick          )=>{const [w,h]=T.size();b=b||{x:w/2,y:h/2,w,d:h};if(V.mode==='walk')T.mode('3d');
 const c=Math.abs(Math.cos(V.yaw)),s=Math.abs(Math.sin(V.yaw)),across=b.w*s+b.d*c,deep=b.w*c+b.d*s,lean=V.mode==='plan'?1:Math.max(.45,Math.abs(Math.sin(V.pitch)));
 /* into what the panels leave of the picture, and to the middle of that */
 const [l,t,r,u]=T.edges(),fw=Math.max(200,W-l-r),fh=Math.max(160,H-t-u);V.size=Math.max(6,Math.max(across*H/fw/.88,deep*lean*H/fh/.8)*1.02);
 const m=V.size/Math.max(1,H),dx=(W/2-(l+fw/2))*m,dy=(H/2-(t+fh/2))*m/lean;
 V.x=b.x-Math.sin(V.yaw)*dx-Math.cos(V.yaw)*dy;V.y=b.y+Math.cos(V.yaw)*dx-Math.sin(V.yaw)*dy;V.z=hgt(b.x,b.y);bound();if(quick)snapTo();};
/* what the panels cover of the picture: left, top, right, bottom, px (sand-panels.ts says) */
T.edges=()=>[0,0,0,0];
T.ray=(mx        ,my        )=>{const c=T.cam,u=(mx/W*2-1)*c.tan*c.asp,v=(1-my/H*2)*c.tan;return{o:c.e,d:[c.F[0]+c.R[0]*u+c.U[0]*v,c.F[1]+c.R[1]*u+c.U[1]*v,c.F[2]+c.R[2]*u+c.U[2]*v]};};
/* a point of the battle on the screen: across, down, and how far in front of the eye (nothing behind it) */
const proj=T.proj=(x        ,y        ,z        )=>{const c=T.cam,a=x-c.e[0],b=y-c.e[1],q=z-c.e[2],n=a*c.F[0]+b*c.F[1]+q*c.F[2];if(n<.05)return null;const k=1/(n*c.tan);return[W/2*(1+(a*c.R[0]+b*c.R[1])*k/c.asp),H/2*(1-(a*c.U[0]+b*c.U[1]+q*c.U[2])*k),n];};
/* metres to a pixel at a point */
T.perPx=(p      )=>{const c=T.cam,n=p?(p.x-c.e[0])*c.F[0]+(p.y-c.e[1])*c.F[1]+((p.z||0)-c.e[2])*c.F[2]:c.dist;return Math.max(.0005,Math.max(.05,n)*2*c.tan/H);};
/* where the pointer's line comes down: on the land where there is any, else on the level the table stands at */
const land=T.land=(mx        ,my        ,level         )=>{
 const r=T.ray(mx,my),o=r.o,d=r.d;
 if(level==null&&T.rough&&sim.groundHit){
  /* cut to the box the ground lies in, so that both ends are over the map */
  let t0=.01,t1=1e5;const lo=[.01,.01,zlo-1],hi=[sim.map.w-.01,sim.map.h-.01,zhi+1];
  for(let k=0;k<3;k++){if(Math.abs(d[k])<1e-9){if(o[k]<lo[k]||o[k]>hi[k])t1=-1;continue;}const a=(lo[k]-o[k])/d[k],b=(hi[k]-o[k])/d[k];t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));}
  if(t1>t0){const a={x:o[0]+d[0]*t0,y:o[1]+d[1]*t0,z:o[2]+d[2]*t0},b={x:o[0]+d[0]*t1,y:o[1]+d[1]*t1,z:o[2]+d[2]*t1};let h     =null;try{h=sim.groundHit(a,b);}catch(e){}
   if(h)return{x:a.x+(b.x-a.x)*h.t,y:a.y+(b.y-a.y)*h.t,z:a.z+(b.z-a.z)*h.t,t:t0+(t1-t0)*h.t};}}
 const z=level==null?0:level;if(Math.abs(d[2])<1e-6)return null;const t=(z-o[2])/d[2];return t>0&&t<1e5?{x:o[0]+d[0]*t,y:o[1]+d[1]*t,z,t}:null;};

/* ---- what is under the pointer --------------------------------------------------------------------------------------------------- */
function boxHit(b     ,o          ,d          ){
 let x=o[0]-b.x,y=o[1]-b.y,u=d[0],v=d[1];if(b.yaw){const c=Math.cos(b.yaw),s=Math.sin(b.yaw);[x,y]=[x*c+y*s,-x*s+y*c];[u,v]=[u*c+v*s,-u*s+v*c];}
 let t0=.02,t1=1e6;const z=o[2]-b.z,w=d[2];
 for(const [p,q,lo,hi] of [[x,u,-b.w/2,b.w/2],[y,v,-b.d/2,b.d/2],[z,w,0,b.h]]){if(Math.abs(q)<1e-9){if(p<lo||p>hi)return -1;continue;}const a=(lo-p)/q,e=(hi-p)/q;t0=Math.max(t0,Math.min(a,e));t1=Math.min(t1,Math.max(a,e));if(t0>t1)return -1;}
 return t0;}
/* how near the pointer's line passes to an upright of height h standing at a point: a man, a post, a tree's trunk */
function postHit(x        ,y        ,z        ,h        ,r        ,o          ,d          ){
 const a=o[0]-x,b=o[1]-y,A=d[0]*d[0]+d[1]*d[1],B=a*d[0]+b*d[1],Q=a*a+b*b-r*r;
 if(A<1e-9){if(Q>0)return -1;const t=(z+h-o[2])/d[2];return t>0?t:-1;}
 const D=B*B-A*Q;if(D<0)return -1;const q=Math.sqrt(D);let t=(-B-q)/A,zz=o[2]+d[2]*t;if(t>0&&zz>=z&&zz<=z+h)return t;
 t=(z+h-o[2])/d[2];if(t>0){const px=a+d[0]*t,py=b+d[1]*t;if(px*px+py*py<=r*r)return t;}return -1;}
T.near=(p            ,x        ,y        ,closed          )=>{let best     =null,s=0;const n=closed?p.length:p.length-1;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-9,t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(L*L),0,1),px=a[0]+dx*t,py=a[1]+dy*t,q=Math.hypot(x-px,y-py);if(!best||q<best.q)best={q,x:px,y:py,i,t,s:s+t*L,L,ux:dx/L,uy:dy/L};s+=L;}
 return best;};
/* Everything of the map under a point of the screen: what stands up first, by which of it the eye meets first; then lines on
   the ground; then areas, the smallest first. `weak` where it is only the inside of an area: a press there and a pull is for
   whatever lies behind it. */
T.pick=(mx        ,my        ,o      )=>{
 o=o||{};const r=T.ray(mx,my),g=land(mx,my),far=g?g.t+.4/Math.max(.02,Math.hypot(...r.d)):1e9,out     ={g,id:null,weak:false,t:1e9,what:null,ref:null};
 const own=T.doc.base.how!=='battle',take=(t        ,id     ,what        ,ref     )=>{if(t>0&&t<out.t&&t<=far){const i=id&&at.get(id);if(id&&(!i||i.lock&&!o.locked))return;if(o.only&&!(i&&o.only(i)))return;out.t=t;out.id=id||null;out.what=what;out.ref=ref;}};
 for(const b of sim.objects){if(!(b.hp>0)||b.editorRemoved||b.vehicle)continue;if(!b.mapItem&&own)continue;const q=sim.seatBox?sim.seatBox(b):b,t=boxHit(q,r.o,r.d);if(t>0)take(t,b.mapItem,'object',b);}
 for(const i of T.doc.items){const s=T.shape(i);
  if(i.t==='men'){for(const q of s.p){const t=postHit(q.x,q.y,hgt(q.x,q.y),1.8,.38,r.o,r.d);if(t>0)take(t*.98,i.id,'man',q);}}
  else if(i.t==='vehicle'){const t=boxHit({...s,z:hgt(i.x,i.y)},r.o,r.d);if(t>0)take(t,i.id,'vehicle',i);}
  else if(i.t==='lamp'||i.t==='thing'||i.t==='text'){const t=postHit(i.x,i.y,hgt(i.x,i.y),i.t==='lamp'?(i.z||3):.8,.45,r.o,r.d);if(t>0)take(t,i.id,'post',i);}
  else if(i.t==='tree'){const t=postHit(i.x,i.y,hgt(i.x,i.y),7,.8,r.o,r.d);if(t>0)take(t,i.id,'tree',i);}}
 if(!own){for(const t of sim.trees||[])if(!t.removed&&!t.felled){const q=postHit(t.x,t.y,hgt(t.x,t.y),t.h||7,.7,r.o,r.d);if(q>0)take(q,null,'tree',t);}
  if(T.doc.base.men!=='mine'){for(const u of sim.units)if(u.alive&&!u.editorRemoved&&!at.has(String(u.squad||'').toLowerCase())){const q=postHit(u.x,u.y,hgt(u.x,u.y),1.8,.38,r.o,r.d);if(q>0)take(q*.98,null,'man',u);}
   for(const v of sim.vehicles||[])if(v.alive!==false&&!v.editorRemoved&&!(v.drawn&&v.drawn.from)){const b=sim.seatBox?sim.seatBox(v):null;if(b){const q=boxHit(b,r.o,r.d);if(q>0)take(q,null,'vehicle',v);}}}}
 if(out.t<1e9&&g){out.x=r.o[0]+r.d[0]*out.t;out.y=r.o[1]+r.d[1]*out.t;out.z=r.o[2]+r.d[2]*out.t;}
 if(out.what||!g)return out;
 const px=T.perPx(g);let best=1e9,area=1e18;
 for(const i of T.doc.items){if(i.lock&&!o.locked||o.only&&!o.only(i))continue;const s=T.shape(i);let d=1e9,inside=false,big=0;
  if(s.k==='line'){if(s.solid)continue;const q=T.near(s.p,g.x,g.y);d=q.q-Math.max(s.w/2,5*px);if(d<=0){d=q.q/Math.max(s.w,1);if(d<best){best=d;out.id=i.id;out.what='line';out.weak=false;}}continue;}
  if(s.solid||s.k==='men')continue;
  if(s.k==='box'){const c=Math.cos(s.yaw||0),n=Math.sin(s.yaw||0),x=(g.x-s.x)*c+(g.y-s.y)*n,y=-(g.x-s.x)*n+(g.y-s.y)*c;d=Math.max(Math.abs(x)-s.w/2,Math.abs(y)-s.d/2);inside=d<=0;big=s.w*s.d;}
  else{d=Math.hypot(g.x-s.x,g.y-s.y)-s.r;inside=d<=0;big=PI*s.r*s.r;}
  const rim=Math.abs(d)<6*px,mid=Math.hypot(g.x-s.x,g.y-s.y)<11*px;
  if((rim||mid)&&best>=0){if(best>.5||big<area){best=-1;area=big;out.id=i.id;out.what='area';out.weak=false;}}
  else if(best<0&&(rim||mid)&&big<area){area=big;out.id=i.id;}
  else if(inside&&best===1e9&&big<area){area=big;out.id=i.id;out.what='area';out.weak=true;}
 }
 return out;
};
/* everything whose middle, or any of whose points, is inside a rectangle of the screen */
T.within=(x0        ,y0        ,x1        ,y1        ,whole          )=>{const out          =[],inn=(x        ,y        ,z        )=>{const p=proj(x,y,z);return !!p&&p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1;};
 for(const i of T.doc.items){if(i.lock)continue;const s=T.shape(i),q=s.k==='line'?s.p:s.k==='box'?T.corners(s):s.k==='men'?s.p.map((p     )=>[p.x,p.y]):[[s.x,s.y]],z=(p          )=>hgt(p[0],p[1]);
  if(whole||s.area?q.every((p          )=>inn(p[0],p[1],z(p))):q.some((p          )=>inn(p[0],p[1],z(p)))||s.k==='box'&&inn(s.x,s.y,z([s.x,s.y])))out.push(i.id);}
 return out;};

/* ---- the grid and what catches ------------------------------------------------------------------------------------------------------
   In the order a hand wants it: the end of something already there, a straight or square run from the last point, the line of
   something there, in line with a corner somewhere, and at the last the grid. */
const ends=(skip              )=>{const out            =[];for(const i of T.doc.items){if(skip&&skip.has(i.id))continue;const s=T.shape(i);if(s.k==='line'){for(const q of s.raw||s.p)out.push(q);}else if(s.k==='box'&&(s.solid||i.t==='plan'))for(const q of T.corners(s))out.push(q);}return out;};
T.grid=(v        )=>{const s=T.opts.snap;return Math.round(Math.round(v/s)*s*1e4)/1e4;};
T.snap=(g     ,o      )=>{
 o=o||{};if(!g)return null;const px=T.perPx(g),out     ={x:g.x,y:g.y,z:g.z,tag:'',lines:[]},free=T.alt||!T.opts.snapOn;
 if(free)return out;
 if(T.opts.ends&&o.ends!==false){let b=11*px,q     =null;for(const e of ends(o.skip)){const d=Math.hypot(e[0]-g.x,e[1]-g.y);if(d<b){b=d;q=e;}}if(q){out.x=q[0];out.y=q[1];out.tag='end';return out;}}
 if(o.from){const dx=g.x-o.from[0],dy=g.y-o.from[1],L=Math.hypot(dx,dy),a=Math.atan2(dy,dx),st=T.shift1?PI/12:PI/4,base=o.base||0,k=Math.round((a-base)/st)*st+base;
  if(L>.05&&(T.shift1||Math.abs(T.norm(a-k))<.07)){let l=T.grid(L*Math.cos(a-k));const c=Math.cos(k),s=Math.sin(k);
   if(Math.abs(c)<1e-6||Math.abs(s)<1e-6){const x=Math.abs(c)<1e-6?o.from[0]:T.grid(g.x),y=Math.abs(s)<1e-6?o.from[1]:T.grid(g.y);out.x=x;out.y=y;}else{out.x=o.from[0]+c*l;out.y=o.from[1]+s*l;}
   out.tag='run';out.lines.push([o.from,[out.x,out.y]]);
   /* and as far as something stands in line across it */
   if(T.opts.ends&&o.ends!==false)for(const e of ends(o.skip)){const u=(e[0]-o.from[0])*c+(e[1]-o.from[1])*s;if(Math.abs(u-Math.hypot(out.x-o.from[0],out.y-o.from[1]))<7*px&&u>.2){out.x=o.from[0]+c*u;out.y=o.from[1]+s*u;out.lines.push([[e[0],e[1]],[out.x,out.y]]);break;}}
   return out;}}
 if(T.opts.ends&&o.ends!==false){
  let b=8*px,q     =null;for(const i of T.doc.items){if(i.t!=='wall'||o.skip&&o.skip.has(i.id))continue;const n=T.near(i.p,g.x,g.y,i.closed);if(n.q<b){b=n.q;q=n;}}
  if(q){const horiz=Math.abs(q.uy)<1e-6,vert=Math.abs(q.ux)<1e-6;out.x=horiz?T.grid(g.x):q.x;out.y=vert?T.grid(g.y):q.y;out.tag='line';return out;}}
 out.x=T.grid(g.x);out.y=T.grid(g.y);
 return out;
};

/* ---- the drawing over the picture --------------------------------------------------------------------------------------------------- */
const cv=document.createElement('canvas');cv.id='sandOver';cv.className='st-ui';const c2     =cv.getContext('2d');T.g=c2;T.canvas=cv;
let ratio=1;
function fit(){ratio=Math.min(2,devicePixelRatio||1);const w=Math.round(W*ratio),h=Math.round(H*ratio);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}cv.style.width=W+'px';cv.style.height=H+'px';}
/* a line through points of the battle, cut where it passes behind the eye */
const NEAR=.12;
function depth(p          ){const c=T.cam;return(p[0]-c.e[0])*c.F[0]+(p[1]-c.e[1])*c.F[1]+(p[2]-c.e[2])*c.F[2];}
function trace(p            ,close          ){
 let on=false,n=close?p.length+1:p.length,a     =null,da=0;c2.beginPath();
 for(let k=0;k<n;k++){const b=p[k%p.length],db=depth(b);
  if(a){if(da>=NEAR||db>=NEAR){let u=a,v=b;if(da<NEAR){const t=(NEAR-da)/(db-da);u=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];on=false;}if(db<NEAR){const t=(NEAR-da)/(db-da);v=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
   const q=proj(v[0],v[1],v[2]);if(!on){const s=proj(u[0],u[1],u[2]);if(s)c2.moveTo(s[0],s[1]);}if(q)c2.lineTo(q[0],q[1]);on=db>=NEAR;}else on=false;}
  a=b;da=db;}
}
function area(p            ){   // the same for a filled shape: the part of it in front of the eye
 const out            =[];for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length],da=depth(a),db=depth(b);if(da>=NEAR)out.push(a);if((da<NEAR)!==(db<NEAR)){const t=(NEAR-da)/(db-da);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}
 c2.beginPath();out.forEach((q,k)=>{const s=proj(q[0],q[1],q[2]);if(s)k?c2.lineTo(s[0],s[1]):c2.moveTo(s[0],s[1]);});c2.closePath();}
T.line3=(p            ,col        ,w         ,o      )=>{o=o||{};if(p.length<2)return;trace(p,o.close);if(o.dash)c2.setLineDash(o.dash);if(o.under!==false){c2.strokeStyle='rgba(8,12,15,'+(o.under||.45)+')';c2.lineWidth=(w||1.5)+2.2;c2.stroke();}c2.strokeStyle=col;c2.lineWidth=w||1.5;c2.stroke();if(o.dash)c2.setLineDash([]);};
T.fill3=(p            ,col        )=>{if(p.length<3)return;area(p);c2.fillStyle=col;c2.fill();};
/* a line laid on the ground: followed closely where the ground is not level */
T.lay=(p       ,close          ,up         )=>{const out            =[],n=close?p.length:p.length-1,e=up==null?.04:up;for(let k=0;k<n;k++){const a=p[k],b=p[(k+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=T.rough?clamp(Math.ceil(L/Math.max(1,T.perPx()*14)),1,60):1;for(let j=0;j<m;j++){const x=a[0]+(b[0]-a[0])*j/m,y=a[1]+(b[1]-a[1])*j/m;out.push([x,y,hgt(x,y)+e]);}}if(!close&&p.length){const q=p[p.length-1];out.push([q[0],q[1],hgt(q[0],q[1])+e]);}return out;};
T.ring=(x        ,y        ,r        ,n         )=>{const k=n||clamp(Math.round(r*3),20,72),out=[];for(let i=0;i<k;i++)out.push([x+r*Math.cos(i/k*TAU),y+r*Math.sin(i/k*TAU)]);return out;};
T.band=(p            ,w        ,closed          )=>{   // a line with a width, as the outline round it
 const a            =[],b            =[],n=p.length;for(let i=0;i<n;i++){const q=p[i],l=i?p[i-1]:closed?p[n-1]:null,m=i+1<n?p[i+1]:closed?p[0]:null;let ux=0,uy=0,k=1;
  if(l&&m){let ax=q[0]-l[0],ay=q[1]-l[1],bx=m[0]-q[0],by=m[1]-q[1];const la=Math.hypot(ax,ay)||1,lb=Math.hypot(bx,by)||1;ax/=la;ay/=la;bx/=lb;by/=lb;ux=ax+bx;uy=ay+by;const L=Math.hypot(ux,uy);if(L<.05){ux=ax;uy=ay;}else{ux/=L;uy/=L;k=Math.min(2,1/Math.max(.3,ux*ax+uy*ay));}}
  else{const s=l||q,t=l?q:m||q;ux=t[0]-s[0];uy=t[1]-s[1];const L=Math.hypot(ux,uy)||1;ux/=L;uy/=L;}
  a.push([q[0]-uy*w/2*k,q[1]+ux*w/2*k]);b.push([q[0]+uy*w/2*k,q[1]-ux*w/2*k]);}
 return closed?[a,b]:[a.concat(b.reverse())];};
T.label=(x        ,y        ,text        ,o      )=>{o=o||{};c2.font=(o.bold?'700 ':'600 ')+(o.size||11)+'px ui-monospace,Consolas,monospace';const w=c2.measureText(text).width,h=(o.size||11)+8;let l=o.left?x:x-w/2-6;const t=y-h/2;l=clamp(l,2,W-w-14);
 c2.fillStyle=o.bg||'rgba(16,20,23,.86)';c2.beginPath();if(c2.roundRect)c2.roundRect(l,t,w+12,h,3);else c2.rect(l,t,w+12,h);c2.fill();if(o.edge){c2.strokeStyle=o.edge;c2.lineWidth=1;c2.stroke();}c2.fillStyle=o.col||'#e3e7ea';c2.textBaseline='middle';c2.textAlign='left';c2.fillText(text,l+6,y+.5);return{x:l,y:t,w:w+12,h};};
T.label3=(x        ,y        ,z        ,text        ,o      )=>{const p=proj(x,y,z);if(p&&p[0]>-80&&p[0]<W+80&&p[1]>-30&&p[1]<H+30)T.label(p[0],p[1]-(o&&o.up||0),text,o);};
T.dot=(p     ,r        ,fill        ,edge         )=>{if(!p)return;c2.beginPath();c2.arc(p[0],p[1],r,0,TAU);c2.fillStyle=fill;c2.fill();if(edge){c2.lineWidth=1.6;c2.strokeStyle=edge;c2.stroke();}};
T.arrow=(p            ,col        ,w         ,o      )=>{const q=T.lay(p,false,o&&o.up);T.line3(q,col,w||2,o);const a=q[q.length-1],b=q[Math.max(0,q.length-2)],s=proj(a[0],a[1],a[2]),t=proj(b[0],b[1],b[2]);if(!s||!t)return;const g=Math.atan2(s[1]-t[1],s[0]-t[0]),n=7+(w||2)*1.5;c2.beginPath();c2.moveTo(s[0]+Math.cos(g)*3,s[1]+Math.sin(g)*3);c2.lineTo(s[0]-n*Math.cos(g-.45),s[1]-n*Math.sin(g-.45));c2.lineTo(s[0]-n*Math.cos(g+.45),s[1]-n*Math.sin(g+.45));c2.closePath();c2.fillStyle=col;c2.fill();};
/* the outline of a thing as it stands: its foot on the ground, and its top where it has any height */
T.outline=(i     ,col        ,w         ,o      )=>{const s=T.shape(i);o=o||{};
 const up=(ring            )=>{const foot=T.lay(ring,true),h=s.h||0,z=s.z||0;if(h>.05){let b=0;for(const q of ring)b+=hgt(q[0],q[1]);b=b/ring.length+z;const top=ring.map(q=>[q[0],q[1],b+h]);if(o.fill)T.fill3(top,o.fill);T.line3(top,col,w,{...o,close:true});for(let k=0;k<ring.length;k++)T.line3([[ring[k][0],ring[k][1],b],[ring[k][0],ring[k][1],b+h]],col,(w||1.5)*.7,o);if(z>.05)T.line3(ring.map(q=>[q[0],q[1],b]),col,(w||1.5)*.7,{...o,close:true});else T.line3(foot,col,(w||1.5)*.8,{...o,close:true});}
  else{if(o.fill)T.fill3(foot,o.fill);T.line3(foot,col,w,{...o,close:true});}};
 if(s.k==='line')for(const r of T.band(s.p,Math.max(s.w,.12),s.closed))up(r);
 else if(s.k==='box')up(T.corners(s));
 else if(s.k==='men'){for(const q of s.p)T.line3(T.lay(T.ring(q.x,q.y,.42,16),true),col,w,{close:true});}
 else{const r=T.lay(T.ring(s.x,s.y,s.r),true);if(o.fill)T.fill3(r,o.fill);T.line3(r,col,w,{...o,close:true});}};

/* the grid, as close as can be told apart, and heavier every fifth or tenth line */
function gridLines(){
 const [w,h]=T.size(),px=T.perPx(),all=[.5,1,5,10,50,100,500],s=all.find(q=>q/px>=(V.mode==='plan'?9:15))||500,big=s===.5?1:s===1?5:s===5?10:s===10?50:s*5,R=Math.max(C.size*1.6,s*12);
 const x0=Math.max(0,Math.floor((C.x-R)/s)*s),x1=Math.min(w,C.x+R),y0=Math.max(0,Math.floor((C.y-R)/s)*s),y1=Math.min(h,C.y+R),light=V.mode==='plan'?.16:.1;
 const L=(a          ,b          ,heavy         )=>{const d=Math.min(1,.25+px*14/s);trace(T.rough?T.lay([a,b],false,.05):[[a[0],a[1],.03],[b[0],b[1],.03]]);c2.strokeStyle='rgba(214,226,232,'+(heavy?light*1.9:light*(1.15-d*.6))+')';c2.lineWidth=heavy?1.1:.8;c2.stroke();};
 for(let x=x0;x<=x1+1e-6;x+=s)L([x,y0],[x,Math.min(h,y1)],Math.abs(x/big-Math.round(x/big))<1e-6);
 for(let y=y0;y<=y1+1e-6;y+=s)L([x0,y],[Math.min(w,x1),y],Math.abs(y/big-Math.round(y/big))<1e-6);
 T.gridStep=s;
}
/* THE LIE OF THE LAND, in lines of one height, while it is being shaped and wherever they are asked for: a rise of two metres
   over thirty hardly shows in a picture looked down on. The heights are the battle's own, read on a net of about a hundred
   and twenty across what is looked at, and a line is run through each square of it between the edges where the height is
   passed. So many metres from line to line as gives a dozen of them, and every fifth heavier. */
const CL     ={key:'',sim:null,lv:[]},SHAPING=new Set(['shape','ramp','hill','crater','trench','river']);
function contours(){
 CL.on=T.rough&&V.mode!=='walk'&&!!(T.opts.contours||T.cur&&SHAPING.has(T.cur.key));if(!CL.on)return;
 const [w,h]=T.size(),R=Math.min(Math.max(w,h),2**(Math.ceil(Math.log2(Math.max(8,C.size*1.1))*2)/2)),q=R/3,cx=Math.round(C.x/q)*q,cy=Math.round(C.y/q)*q,x0=Math.max(0,cx-R*1.4),y0=Math.max(0,cy-R),x1=Math.min(w,cx+R*1.4),y1=Math.min(h,cy+R),key=[R,cx,cy].map(v=>v.toFixed(1)).join();
 if(CL.sim!==sim||CL.key!==key){CL.sim=sim;CL.key=key;CL.lv=[];if(x1<=x0||y1<=y0)return;
  const s=Math.max(.4,Math.max(x1-x0,y1-y0)/120),nx=Math.ceil((x1-x0)/s),ny=Math.ceil((y1-y0)/s),X=(i        )=>Math.min(x1,x0+i*s),Y=(j        )=>Math.min(y1,y0+j*s),z=new Float32Array((nx+1)*(ny+1));let lo=1e9,hi=-1e9;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const v=z[j*(nx+1)+i]=hgt(X(i),Y(j));if(v<lo)lo=v;if(v>hi)hi=v;}
  const st=[.1,.25,.5,1,2,5,10,20,50].find(v=>(hi-lo)/v<=14)||100;CL.step=st;
  for(let n=Math.ceil(lo/st);n*st<=hi;n++){const v=n*st+st*1e-4,l          =[];
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i,a=z[k]-v,b=z[k+1]-v,c=z[k+nx+2]-v,d=z[k+nx+1]-v;if(a>0===b>0&&b>0===c>0&&c>0===d>0)continue;
    const p          =[];if(a>0!==b>0)p.push(X(i)+(X(i+1)-X(i))*a/(a-b),Y(j));if(b>0!==c>0)p.push(X(i+1),Y(j)+(Y(j+1)-Y(j))*b/(b-c));if(c>0!==d>0)p.push(X(i)+(X(i+1)-X(i))*d/(d-c),Y(j+1));if(d>0!==a>0)p.push(X(i),Y(j)+(Y(j+1)-Y(j))*a/(a-d));
    for(let m=0;m+3<p.length;m+=4)l.push(p[m],p[m+1],p[m+2],p[m+3]);}
   if(l.length)CL.lv.push({z:n*st,big:n%5===0,l});}}
 for(const v of CL.lv){c2.beginPath();for(let k=0;k<v.l.length;k+=4){const a=proj(v.l[k],v.l[k+1],v.z+.05),b=proj(v.l[k+2],v.l[k+3],v.z+.05);if(a&&b){c2.moveTo(a[0],a[1]);c2.lineTo(b[0],b[1]);}}
  c2.strokeStyle=v.z<-1e-6?'rgba(140,205,240,'+(v.big?.85:.5)+')':'rgba(255,224,160,'+(v.big?.85:.45)+')';c2.lineWidth=v.big?1.5:.9;c2.stroke();}
}
T.contours=()=>CL;
const SIDE=[INK.blue,INK.red],WASH=['rgba(91,155,255,.12)','rgba(255,106,94,.12)'];T.SIDE=SIDE;
/* where each side begins when nobody has drawn it a box: the battle's own answer */
T.starts=()=>{const A=sim&&sim.arena;return A&&A.starts?A.starts:null;};
function areas(){
 const D=T.doc,drawn=[false,false];
 for(const i of D.items){const hot=T.hover===i.id||T.sel.has(i.id),s=T.shape(i);
  if(i.t==='start'){drawn[i.side]=true;const r=T.lay(T.corners(s),true);T.fill3(r,WASH[i.side]);T.line3(r,SIDE[i.side],1.6,{close:true,dash:[7,5]});T.label3(i.x,i.y,hgt(i.x,i.y),D.sides[i.side].name.toUpperCase()+' START · '+D.sides[i.side].men,{col:SIDE[i.side]});}
  else if(i.t==='goal'){const r=T.lay(T.corners(s),true),c=i.tint||INK.amber;T.fill3(r,'rgba(216,166,52,.13)');T.line3(r,c,1.8,{close:true});T.label3(i.x,i.y,hgt(i.x,i.y),(i.n||'PLACE').toUpperCase(),{col:c});}
  else if(i.t==='hill'){const c=i.h<0?'rgba(120,170,200,':'rgba(226,196,140,';for(const k of hot?[1,.75,.5,.25]:[1])T.line3(T.lay(T.ring(i.x,i.y,i.r*k),true),c+(hot?.9:.5)+')',k===1?1.4:.9,{close:true,under:false,dash:k===1?[5,5]:undefined});if(hot)T.label3(i.x,i.y,hgt(i.x,i.y),(i.h>0?'+':'')+i.h.toFixed(1)+' m');}
  else if(i.t==='wood'||i.t==='patch'){T.line3(T.lay(T.ring(i.x,i.y,i.r),true),i.t==='wood'?'rgba(130,190,120,'+(hot?.95:.5)+')':'rgba(190,160,120,'+(hot?.95:.5)+')',1.3,{close:true,under:false,dash:[4,5]});}
  else if(i.t==='plan'){T.line3(T.lay(T.corners(s,.25),true),'rgba(160,200,230,'+(hot?.95:.35)+')',1.1,{close:true,under:false,dash:[3,4]});}
  else if(i.t==='mines'){const r=T.lay(T.corners(s),true);T.fill3(r,'rgba(255,85,72,.08)');T.line3(r,INK.bad,1.2,{close:true,dash:[3,3]});}
  else if(i.t==='wire'){T.line3(T.lay(i.p),'rgba(200,205,210,.6)',1,{under:false,dash:[2,3]});}
  else if(i.t==='text')T.label3(i.x,i.y,hgt(i.x,i.y)+.2,i.s,{size:12,edge:hot?INK.sel:'rgba(160,175,185,.5)'});
  else if(i.t==='gone')T.line3(T.lay(T.corners(s),true),'rgba(255,85,72,.7)',1.1,{close:true,dash:[2,4],under:false});
 }
 if(D.base.how!=='battle'){const st=T.starts();if(st)for(let t=0;t<2;t++)if(!drawn[t]&&st[t]&&D.sides[t].men){const b=st[t],r=T.lay([[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]],true);T.line3(r,SIDE[t],1.2,{close:true,dash:[2,6],under:false});T.label3((b[0]+b[2])/2,b[1],hgt((b[0]+b[2])/2,b[1]),D.sides[t].name.toUpperCase()+' · '+D.sides[t].men,{col:SIDE[t],size:10});}}
}
/* what each side and each group is told to do, drawn from where it stands to where it is told to go */
function orders(){
 const D=T.doc,st=T.starts(),one=(x        ,y        ,j     ,col        ,hot         ,name        )=>{
  if(!j)return;const z=j.at?S.mapPlaceOf(D,j.at):null,w=hot?2.4:1.5,al=hot?1:.55;c2.globalAlpha=al;
  if(j.how==='patrol'&&j.path&&j.path.length){const p=[[x,y],...j.path];T.arrow(p,col,w,{dash:[8,5]});if(j.loop&&j.path.length>1)T.line3(T.lay([j.path[j.path.length-1],j.path[0]]),col,w*.8,{dash:[3,6]});j.path.forEach((q          ,k        )=>T.dot(proj(q[0],q[1],hgt(q[0],q[1])),hot?5:3,col,'rgba(8,12,15,.7)'));}
  else if(z&&(j.how==='take'||j.how==='cross'||j.how==='clear'||j.how==='hold'))T.arrow([[x,y],[z.x,z.y]],col,w,j.how==='hold'?{dash:[3,5]}:{});
  if(j.wake&&hot)T.label3(x,y,hgt(x,y)+2.3,'waits: '+T.wakeText(j.wake),{size:10,col});
  c2.globalAlpha=1;};
 if(st&&D.base.how!=='battle')for(let t=0;t<2;t++)if(D.sides[t].men){const own=D.items.find((i     )=>i.t==='start'&&i.side===t),b=st[t],x=own?own.x:(b[0]+b[2])/2,y=own?own.y:(b[1]+b[3])/2;one(x,y,D.sides[t].job,SIDE[t],false,'');}
 for(const i of D.items)if(i.t==='men'||i.t==='vehicle'){const hot=T.sel.has(i.id)||T.hover===i.id;one(i.x,i.y,i.job,SIDE[i.side],hot,'');if(i.late&&hot)T.label3(i.x,i.y,hgt(i.x,i.y)+2.8,'comes on '+T.wakeText(i.late),{size:10,col:SIDE[i.side]});
  if(i.t==='men'&&(hot||V.mode==='plan')){const s=T.shape(i);for(const q of s.p){const a=proj(q.x,q.y,hgt(q.x,q.y)+.05),b=proj(q.x+Math.cos(q.a)*.9,q.y+Math.sin(q.a)*.9,hgt(q.x,q.y)+.05);if(a&&b){c2.strokeStyle=SIDE[i.side];c2.lineWidth=2;c2.beginPath();c2.moveTo(a[0],a[1]);c2.lineTo(b[0],b[1]);c2.stroke();}}}}
}
T.wakeText=(w     )=>{const z=w.at&&at.get(w.at);return w.how==='time'?'after '+w.n+' s':w.how==='shot'?'at the first shot':w.how==='seen'?'once they are seen':w.how==='near'?'once they are within '+w.n+' m':w.how==='zone'?'once they are in '+(z&&z.n||'the place'):'once '+w.n+' of theirs '+(w.n===1?'is':'are')+' down';};

function paint(){
 fit();c2.setTransform(ratio,0,0,ratio,0,0);const on=GL()&&GL().active;
 if(on)c2.clearRect(0,0,W,H);
 else{c2.fillStyle='#15181b';c2.fillRect(0,0,W,H);}
 if(!T.doc||T.bare)return;
 c2.lineJoin='round';c2.lineCap='round';
 if(!on)T.drawing();
 const [mw,mh]=T.size(),rim=V.mode!=='walk'?T.lay([[0,0],[mw,0],[mw,mh],[0,mh]],true):null;
 /* what is past the map's edge is only its edge's own ground carried on, for a man to look out over: from above it is in
    shade, so that the map stands out of it. Not where the eye is low enough to see the sky */
 const shade=rim?clamp((-V.pitch-.35)/.3,0,1)*.5:0;if(shade>.01){area(rim );c2.rect(0,0,W,H);c2.fillStyle='rgba(13,17,20,'+shade.toFixed(3)+')';c2.fill('evenodd');}
 if(T.opts.grid&&V.mode!=='walk')gridLines();
 contours();
 if(rim)T.line3(rim,'rgba(226,232,236,.5)',1.2,{close:true,under:false});
 for(const l of T.layers)if(l.under)try{l.paint(c2);}catch(e){console.error(e);}
 if(T.opts.areas)areas();
 if(T.opts.orders)orders();
 if(T.hover&&!T.sel.has(T.hover)&&at.has(T.hover)){const i=at.get(T.hover);T.outline(i,INK.hot,1.2,{fill:'rgba(255,255,255,.06)'});}
 for(const i of T.selected())T.outline(i,INK.sel,2,{fill:'rgba(242,196,107,.10)'});
 for(const l of T.layers)if(!l.under)try{l.paint(c2);}catch(e){console.error(e);}
 if(T.cur&&T.cur.draw)try{T.cur.draw(c2);}catch(e){console.error(e);}
}
/* without the 3D picture (a browser that cannot draw it) the table is a drawing: every item in plan */
T.drawing=()=>{const D=T.doc;for(const i of D.items){const s=T.shape(i);if(i.t==='wall'){for(const r of T.band(i.p,Math.max(i.th,.15),i.closed))T.fill3(T.lay(r,true),i.tint||'#c9d1d6');for(const q of i.open||[]){const w=T.along(i,q.s);if(w)T.line3([[w.x-w.ux*q.w/2,w.y-w.uy*q.w/2,.1],[w.x+w.ux*q.w/2,w.y+w.uy*q.w/2,.1]],q.how==='window'||q.how==='port'?'#6fb7dd':'#15181b',4,{under:false});}}
 else if(i.t==='men'){for(const q of s.p)T.dot(proj(q.x,q.y,0),4,SIDE[i.side]);}
 else if(!s.area)T.outline(i,i.t==='river'?INK.water:i.t==='road'?'#7d8790':i.t==='tree'||i.t==='wood'||i.t==='bush'?'#7fb873':'#b9b2a2',1.2,{fill:i.t==='river'?'rgba(95,179,217,.35)':i.t==='road'?'rgba(125,135,144,.4)':'rgba(185,178,162,.35)',under:false});}
 const st=T.starts();if(st&&D.base.how!=='battle')for(const u of sim.units)if(u.alive)T.dot(proj(u.x,u.y,0),3.5,SIDE[u.team]);};
/* a point of a wall so many metres along it, and which way it runs there */
T.along=(i     ,s        )=>{const p=i.p,n=i.closed?p.length:p.length-1;for(let k=0;k<n;k++){const a=p[k],b=p[(k+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L+1e-9||k===n-1){const t=clamp(s/(L||1),0,1);return{x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,ux:(b[0]-a[0])/(L||1),uy:(b[1]-a[1])/(L||1),i:k,L};}s-=L;}return null;};

/* ---- each frame ------------------------------------------------------------------------------------------------------------------------ */
const MOVE     ={KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
function fly(dt        ){
 let x=0,y=0;for(const k of held)if(MOVE[k]){x+=MOVE[k][0];y+=MOVE[k][1];}
 const turn=(held.has('KeyE')?1:0)-(held.has('KeyQ')?1:0),fast=held.has('ShiftLeft')||held.has('ShiftRight')?2.6:1;
 if(turn){if(V.mode==='plan')V.yaw+=0;else V.yaw+=turn*dt*1.7;}
 if(x||y){const v=(V.mode==='walk'?2.6:V.size*.85)*fast*dt,c=Math.cos(V.yaw),s=Math.sin(V.yaw),nx=V.x+(c*y-s*x)*v,ny=V.y+(s*y+c*x)*v;
  if(V.mode==='walk'){if(!sim.blocked||!sim.blocked(nx,V.y,.28))V.x=nx;if(!sim.blocked||!sim.blocked(V.x,ny,.28))V.y=ny;}else{V.x=nx;V.y=ny;V.z=hgt(V.x,V.y);}
  bound();clear();}
 else if(turn)clear();
}
function tick(now        ){
 if(!T.open)return;requestAnimationFrame(tick);
 const dt=clamp((now-last)/1000,0,.1);last=now;paused=true;
 fly(dt);const a=1-Math.exp(-dt*(T.glide||16));
 for(const k of ['x','y','z','size','pitch','fov'])C[k]+=(V[k]-C[k])*a;C.yaw+=T.norm(V.yaw-C.yaw)*a;
 T.cam=aim(C);
 if(!sim.onTable&&shown){shown=null;stale=true;}   // (another battle was launched over it)
 settle(now);
 if(T.cur&&T.cur.tick)T.cur.tick(dt,now);tell('tick',dt,now);
 if(draftDue&&now>draftDue&&!hold){draftDue=0;T.drafted=M.setDraft(T.doc);tell('drafted');}
 const G=GL();if(!(G&&G.active))paint();
 else{const f=FC();if(f&&!f.active()&&!G.preparing){f.enter();if(f.state)f.state.held=true;}}
}
/* the free camera is the table's eye: its own step stands aside while the table is open */
{const f=FC(),F=f&&f.state;if(F){const own=F.step;F.step=function(          t        ){if(!T.open)return own.apply(this,arguments       );const c=T.cam;F.x=c.e[0];F.y=c.e[1];F.z=c.e[2];F.yaw=C.yaw;F.pitch=C.pitch;F.fovY=C.fov;F.roll=0;F.vx=F.vy=F.vz=0;F.t=t;F.speed=0;
 /* how near and how far is worth drawing from here: half way down to the tallest thing there could be, and the map's far corner */
 const [w,h]=T.size(),e=c.e,q=(x        ,y        )=>Math.hypot(e[0]-x,e[1]-y,e[2]-zlo);F.near=clamp((e[2]-zhi-60)*.5,.05,600);F.far=Math.max(2600,Math.max(q(0,0),q(w,0),q(0,h),q(w,h))*1.1+100);paint();};}}

/* ---- the pointer ------------------------------------------------------------------------------------------------------------------------- */
let drag     =null;T.over=false;T.at=null;
const ev=(e     )=>{T.alt=e.altKey;T.shift1=e.shiftKey;T.mx=e.clientX;T.my=e.clientY;return{x:e.clientX,y:e.clientY,shift:e.shiftKey,alt:e.altKey,ctrl:e.ctrlKey||e.metaKey,button:e.button,count:e.detail};};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',(e     )=>{
 e.preventDefault();const a     =document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();try{cv.setPointerCapture(e.pointerId);}catch(_){}
 const q=ev(e);tell('press');
 if(drag){if(e.button===2&&drag.how==='tool'){T.cur&&T.cur.stop&&T.cur.stop();}return;}
 if(e.button===1||e.button===0&&held.has('Space')||e.button===2&&(e.shiftKey||V.mode==='plan')){const g=land(q.x,q.y)||land(q.x,q.y,V.z);snapNow();drag={how:'pan',g,b:e.button,x:q.x,y:q.y,far:0};held.has('Space')&&(T.spaceUsed=true);cv.style.cursor='grabbing';return;}
 if(e.button===2){const p=V.mode==='walk'?null:T.pick(q.x,q.y,{locked:true}),g=p&&(p.x!=null?p:p.g);snapNow();drag={how:'turn',b:2,x:q.x,y:q.y,far:0,p:g?[g.x,g.y,g.z]:[V.x,V.y,V.z]};return;}
 if(V.mode==='walk'&&(!T.cur||T.cur.key==='select')){drag={how:'look',b:0,x:q.x,y:q.y,far:0};return;}
 drag={how:'tool',b:0,x:q.x,y:q.y,far:0};T.at=land(q.x,q.y);if(T.cur&&T.cur.down)T.cur.down(q);
});
const snapNow=()=>{for(const k of ['x','y','z','size','yaw','pitch','fov'])V[k]=C[k];};
cv.addEventListener('pointermove',(e     )=>{
 const q=ev(e);T.over=true;
 if(drag&&drag.how!=='tool'){const dx=q.x-drag.x,dy=q.y-drag.y;drag.far+=Math.abs(dx)+Math.abs(dy);if(drag.far<4&&drag.b===2)return;drag.x=q.x;drag.y=q.y;
  if(drag.how==='pan'){if(drag.g){const g=land(q.x,q.y,drag.g.z);if(g){V.x+=drag.g.x-g.x;V.y+=drag.g.y-g.y;}}bound();snapTo();}
  else if(drag.how==='look'){const k=V.fov/H;V.yaw+=dx*k*1.2;V.pitch=clamp(V.pitch-dy*k*1.2,-1.3,1.3);snapTo();}
  else if(V.mode==='walk'){V.yaw+=dx*.004;V.pitch=clamp(V.pitch-dy*.004,-1.3,1.3);snapTo();}
  else{/* about the point it was pressed on, which stays under the pointer's first place */
   const c=aim(V),r=[drag.p[0]-c.e[0],drag.p[1]-c.e[1],drag.p[2]-c.e[2]],f=r[0]*c.F[0]+r[1]*c.F[1]+r[2]*c.F[2],g=r[0]*c.R[0]+r[1]*c.R[1],u=r[0]*c.U[0]+r[1]*c.U[1]+r[2]*c.U[2],w={...V};
   w.yaw+=dx*.0052;w.pitch=clamp(w.pitch-dy*.0046,-1.5,.2);const n=aim(w),ex=drag.p[0]-(n.F[0]*f+n.R[0]*g+n.U[0]*u),ey=drag.p[1]-(n.F[1]*f+n.R[1]*g+n.U[1]*u),ez=drag.p[2]-(n.F[2]*f+n.U[2]*u);
   if(ez>hgt(ex,ey)+.4){V.yaw=w.yaw;V.pitch=w.pitch;V.x=ex+n.F[0]*n.dist;V.y=ey+n.F[1]*n.dist;V.z=ez+n.F[2]*n.dist;}else V.yaw=w.yaw;
   snapTo();}
  tell('view');return;}
 if(drag)drag.far+=Math.abs(q.x-drag.x)+Math.abs(q.y-drag.y);
 T.at=land(q.x,q.y);if(T.cur&&T.cur.move)T.cur.move(q,!!drag);
});
const up=(e     )=>{const d=drag;if(!d||e.button!==d.b&&e.type!=='pointercancel')return;drag=null;cv.style.cursor=T.cur&&T.cur.cursor||'';const q=ev(e);
 if(d.how==='tool'){T.at=land(q.x,q.y);if(T.cur&&T.cur.up)T.cur.up({...q,far:d.far});}
 else if(d.how==='turn'||d.how==='pan'){settleEye();if(d.b===2&&d.far<4){if(T.cur&&T.cur.right&&T.cur.right(q))return;tell('menu',q);}}};
/* the eye's middle put back on the ground it looks at, without moving the eye: what the wheel and the keys work from */
function settleEye(){if(V.mode!=='3d')return;const c=aim(V);if(c.F[2]>-.05)return;const g=T.rough?null:{t:(0-c.e[2])/c.F[2]};let t=g?g.t:c.dist;if(!g){for(let k=0;k<6;k++){const z=hgt(c.e[0]+c.F[0]*t,c.e[1]+c.F[1]*t);t=(z-c.e[2])/c.F[2];}}
 if(!(t>.5&&t<4000))return;V.x=c.e[0]+c.F[0]*t;V.y=c.e[1]+c.F[1]*t;V.z=c.e[2]+c.F[2]*t;V.size=t*2*c.tan;snapTo();}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('pointerleave',()=>{T.over=false;if(!drag){T.hover=null;}});
cv.addEventListener('dblclick',(e     )=>{e.preventDefault();const q=ev(e);if(T.cur&&T.cur.twice)T.cur.twice(q);});
cv.addEventListener('wheel',(e     )=>{
 e.preventDefault();const q=ev(e);if(e.ctrlKey===false&&e.altKey&&T.cur&&T.cur.wheel&&T.cur.wheel(e.deltaY)){return;}
 if(V.mode==='walk'){V.fov=clamp(V.fov*Math.exp(e.deltaY*.0012),.2,1.4);return;}
 /* toward what is under the pointer: the whole eye drawn in on that point, so it stays where it is on the screen */
 const p=T.pick(q.x,q.y,{locked:true}),g=p&&(p.x!=null?p:p.g)||land(q.x,q.y,V.z),d=e.deltaMode===1?e.deltaY*33:e.deltaY,s0=V.size;V.size*=Math.exp(clamp(d,-300,300)*.0016);bound();
 const k=V.size/s0;if(g){V.x=g.x+(V.x-g.x)*k;V.y=g.y+(V.y-g.y)*k;V.z=g.z+(V.z-g.z)*k;}bound();clear();clearTimeout(wheelEnd);wheelEnd=setTimeout(()=>{if(T.open&&V.mode==='3d'&&Math.abs(C.size-V.size)<V.size*.02)settleEye();},260);tell('view');
},{passive:false});
let wheelEnd     =0;

/* ---- the keys ------------------------------------------------------------------------------------------------------------------------------- */
T.ear=(e     )=>{
 const t=e.target,c=e.code,field=t&&t.matches&&t.matches('input:not([type=checkbox]):not([type=range]):not([type=button]),textarea,select');T.alt=e.altKey;T.shift1=e.shiftKey;
 if(e.type==='keyup'){held.delete(c);if(c==='Space'&&!field){if(!T.spaceUsed)tell('space');T.spaceUsed=false;cv.style.cursor=T.cur&&T.cur.cursor||'';}if(T.cur&&T.cur.keyup)T.cur.keyup(c);return true;}
 if(e.type!=='keydown')return true;
 if(field){if(c==='Escape'){t.blur();e.preventDefault();}else if(c==='Enter'&&t.tagName==='INPUT'){t.blur();}else if((e.ctrlKey||e.metaKey)&&(c==='KeyS'||c==='Enter'))e.preventDefault(),tell('key',c,e);return true;}
 if(T.modal&&T.modal(e))return true;
 const mod=e.ctrlKey||e.metaKey;
 if(!mod&&(MOVE[c]||c==='KeyQ'||c==='KeyE'||c==='ShiftLeft'||c==='ShiftRight')){
  /* the arrows move what is selected; with nothing selected, the eye */
  if(/^Arrow/.test(c)&&T.sel.size&&T.nudge){e.preventDefault();T.nudge(MOVE[c],e.shiftKey);return true;}
  held.add(c);if(/^Arrow/.test(c))e.preventDefault();return true;}
 if(c==='Space'){e.preventDefault();if(!e.repeat){held.add('Space');T.spaceUsed=false;cv.style.cursor='grab';}return true;}
 if(T.cur&&T.cur.press&&T.cur.press(c,e)){e.preventDefault();return true;}
 const f=T.keys[(mod?'^':'')+(e.shiftKey?'+':'')+c]||T.keys[(mod?'^':'')+c];
 if(f){e.preventDefault();if(!e.repeat||f.repeat)f(e);return true;}
 return !(c==='F5'||c==='F11'||c==='F12'||mod&&(c==='KeyR'||c==='KeyT'||c==='KeyW'||c==='Digit0'||c==='Equal'||c==='Minus'));   // (the browser's own)
};
addEventListener('blur',()=>held.clear());
addEventListener('beforeunload',()=>{if(T.open&&T.doc)M.setDraft(T.doc);});
/* the card can drop its 3D view (a driver started again, a machine short of memory), and only a fresh page has it back: the
   map is kept first, and the page that opens goes straight to it */
document.addEventListener('webglcontextlost',()=>{if(!T.open)return;if(T.doc)M.setDraft(T.doc);const w=document.createElement('div');w.id='stLost';w.className='st-ui';w.innerHTML='<b>The graphics card has dropped the 3D view</b><p>The map is kept as it stands. Load the page again and it opens as you left it, or go on with it as a plan.</p>';const b=document.createElement('button');b.type='button';b.className='st-b on';b.textContent='Load it again';b.onclick=()=>{location.href=location.pathname+'?edit=kept';};const g=document.createElement('button');g.type='button';g.className='st-b';g.textContent='Go on as a plan';g.style.marginLeft='8px';g.onclick=()=>w.remove();w.append(b,g);document.body.append(w);b.focus();},true);

/* ---- which tool is in the hand --------------------------------------------------------------------------------------------------------------------- */
T.take=(k        ,how      )=>{const t=T.tools[k];if(!t)return;const was=T.cur;if(was&&was!==t){was.stop&&was.stop();was.leave&&was.leave();}T.cur=t;t.key=k;if(how)t.how={...(t.how||{}),...how};t.enter&&t.enter();cv.style.cursor=t.cursor||'';T.hover=null;tell('tool');};

/* ---- opening and closing ----------------------------------------------------------------------------------------------------------------------------- */
T.load=(d     ,o      )=>{o=o||{};d=S.mapClean(d);const lost=d.lost;delete d.lost;   // (whatever it was made by: every item with its name and its measures)
 hold=null;past.length=0;ahead.length=0;T.sel=new Set();serial=d.items.length;T.saved=!!o.saved;T.seed=o.seed||1;shown=null;put(d);if(!o.keepDraft)draftDue=performance.now()+400;
 T.take('select');stale=false;T.tread=false;raise(d);if(o.view)Object.assign(V,o.view);else{V.mode='3d';V.yaw=-PI/2;V.pitch=-.98;T.frameUp(null,true);}snapTo();tell('sel');tell('loaded',d);if(lost)T.say(lost+(lost>1?' things in it were':' thing in it was')+' not understood, and left out','bad');};
/* what somebody asked to have on it: a record, one of the arena's rounds, or the battle that is on now */
T.make=(what     )=>{
 if(what.doc)return S.mapClean(what.doc);
 /* (a floor of the arena's comes with its walls joined up, to be pulled about whole: the same walls, and the same fight) */
 if(what.arena)return S.mapTidy(S.mapFromArena(what.arena,what.seed||1));
 if(what.battle){const st=S.settings||{};if(st.map&&st.map.items)return S.mapClean(st.map);const {map,loopSame,...rest}=st;
  if(sim.scenario==='arena'&&sim.arena)return S.mapTidy(S.mapFromArena({floor:sim.arena.floor,problem:sim.arena.problem,match:sim.arena.match.join(':'),tiers:sim.arena.tiers,arms:sim.arena.arms,lights:sim.arena.lights,falls:sim.arena.falls,columns:sim.arena.columns,scatter:sim.scatter},sim.operationSeed));
  return S.mapBlank({how:'battle',settings:rest,seed:sim.operationSeed>>>0,label:String(sim.scenarioLabel||st.scenario&&st.scenario!=='none'&&st.scenario||st.mode||'battle'),men:'theirs'},'A changed battle');}
 return S.mapBlank(null,'A new map');};
T.start=async(what      )=>{
 if(!sim.onTable)before={sim,settings:S.settings,paused};
 const hub=WN.CinderPlayHub;if(hub)hub.close();if(WN.CinderArena)WN.CinderArena.close();
 const back=what&&what.back,d=back?T.doc:what&&!what.kept?T.make(what):T.doc||M.draft()||null;
 if(!T.open){T.open=true;document.body.classList.add('sand-on');document.body.append(cv);tell('open');const G=GL();eyes(true);if(G&&G.available&&!G.active&&G.setActive)G.setActive(true);last=performance.now();requestAnimationFrame(tick);}
 if(back){const v={...V};T.again();stale=false;raise(d);Object.assign(V,v);snapTo();tell('sel');tell('loaded',d,true);}
 else{T.load(d||S.mapFromArena({floor:'cell',problem:'house',match:'4:2',tiers:['regular','regular'],arms:'rifles'},1),{seed:1,saved:!d});if(!what)tell('shelf');}
 const f=FC();if(f&&GL()&&GL().active){if(!f.active())f.enter();f.state.held=true;}
};
/* the houses cut down to a man's waist, to see into them (gl-world.ts draws them so for a drill in a house) */
T.roofs=(on         )=>{T.opts.roofs=on;eyes(true);tell('view');};
T.workLight=(on         )=>{T.opts.work=on;eyes(true);T.again();};
/* what the drawing does for the table and for nothing else: roofs off, and a fair sky */
function eyes(on         ){const G=GL();if(G){G.roofsOff=on&&!T.opts.roofs;G.fairSky=on&&T.opts.work;}const f=FC();if(!on&&f&&f.state)f.state.near=f.state.far=0;}
function leave(){T.open=false;eyes(false);held.clear();drag=null;if(T.cur&&T.cur.stop)T.cur.stop();document.body.classList.remove('sand-on');cv.remove();tell('close');const f=FC();if(f&&f.state)f.state.held=false;}
T.close=()=>{if(T.doc)M.setDraft(T.doc);leave();const f=FC();if(f&&f.active())f.exit(true);
 /* back to the battle that was on before the table was opened, as it stood */
 if(before){S.settings=before.settings;sim=before.sim;sim.onSound=playSound;paused=true;acc=0;selected=[];districtKey='';reliefKey='';winterSprites.clear();const G=GL();if(G&&G.fineTerrain&&G.fineTerrain.rebuild)G.fineTerrain.rebuild();rebuildRoster();sync();before=null;}};
/* fought, from where the eye is now; the way back brings this map, this undo and this view */
T.play=(o      )=>{o=o||{};const d=T.doc,eye={...T.cam},c={...C};M.setDraft(d);leave();const f=FC();if(f&&f.active())f.exit(true);
 M.play(d,{seed:o.seed,auto:o.auto!==false,back:()=>T.start({back:true})});if(o.auto===false)paused=true;
 if(f&&GL()&&GL().active&&V.mode!=='walk'){f.enter();const F=f.state;F.x=eye.e[0];F.y=eye.e[1];F.z=eye.e[2];F.yaw=c.yaw;F.pitch=c.pitch;F.fovY=c.fov;if(V.mode==='plan'){const k=.62,t=aim({...c,pitch:-1.05,yaw:c.yaw,fov:k});F.x=t.e[0];F.y=t.e[1];F.z=t.e[2];F.pitch=-1.05;F.fovY=k;}}};
/* a small picture of the map as it is looked at now */
T.picture=(w         )=>{const G=GL(),cw=w||320,ch=Math.round(cw*9/16);try{if(G&&G.active&&G.camShot){const n=document.createElement('canvas');n.width=cw;n.height=ch;const c=T.cam,r=G.camShot({eye:{x:c.e[0],y:c.e[1],z:c.e[2]},yaw:C.yaw,pitch:C.pitch,fovY:C.fov,look:{x:C.x,y:C.y,z:C.z}},n);return(r&&r.toDataURL?r:n).toDataURL('image/webp',.72);}}catch(e){console.warn('no picture',e);}
 return null;};
})();

               
