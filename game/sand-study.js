/* GENERATED from src/sand-study.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* What can be asked of a map on the sand table (7.406): what a man standing there could see, what each side covers from
   where it stands, the way each would come, what is wrong with it, and how it goes when it is fought thirty times.

   ALL OF IT IS THE BATTLE'S OWN ANSWER. The table has the battle on it, set up and stopped, so a line of sight is the
   battle's line (losBlocked, from the eye eyeAtSpot puts in a man's head there), a way is the way its men would find
   (pathTo), and a trial is the battle fought through (map-trials.ts, on threads of their own). Nothing here is a rule of
   thumb about maps.

   IT IS WORKED OUT IN SLICES. A sweep of the ground is some thousands of lines of sight; a few milliseconds of it are done
   each frame, and the last whole answer stays on the picture until the next is whole. */
(function(){
'use strict';
const WN     =window,S=WN.CinderSim&&WN.CinderSim.Simulation,T=WN.CinderSandTable;if(!S||!T)return;
const {clamp,INK}=T,PI=Math.PI,TAU=PI*2,hgt=(x        ,y        )=>T.height(x,y),ms=()=>performance.now();
const rgba=(c        ,a        )=>{const n=parseInt(c.slice(1),16);return'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')';};
/* which ground this is an answer about: the record and the battle raised from it */
let ver=0,doc0     =null,sim0     =null;
T.on('tick',()=>{if(T.doc!==doc0||sim!==sim0){doc0=T.doc;sim0=sim;ver++;}});

/* ---- what can be seen from a spot --------------------------------------------------------------------------------------------
   Round the spot in rays, along each a step at a time: could a man lying there be seen, or kneeling, or only standing? An
   eye looks at a man 0.4, 0.95 or 1.4 m up him (operations.ts lookPoint). */
const UP=[0,1.4,.95,.4];
function begin(x        ,y        ,post        ,reach        ,n        ,step        ,key        ){
 const m=Math.max(1,Math.ceil(reach/step)),c=new Float32Array(n+1),s=new Float32Array(n+1);for(let i=0;i<=n;i++){c[i]=Math.cos(i/n*TAU);s[i]=Math.sin(i/n*TAU);}
 return{key,ver,x,y,eye:sim.eyeAtSpot({x,y},post,null,{x:0,y:0,z:0}),n,m,step,a:new Uint8Array(n*m),i:0,c,s,seen:0,all:0};}
function work(j     ,budget        ){
 const t=ms(),b={x:0,y:0,z:0},w=sim.map.w,h=sim.map.h;
 while(j.i<j.n){
  const i=j.i*61%j.n,a=(i+.5)/j.n*TAU,ca=Math.cos(a),sa=Math.sin(a);j.i++;   // (61 has no factor in common with the counts used: every ray once, spread evenly)
  for(let k=0;k<j.m;k++){const r=(k+.5)*j.step;b.x=j.x+ca*r;b.y=j.y+sa*r;if(b.x<0||b.y<0||b.x>w||b.y>h)break;j.all+=r;
   const g=hgt(b.x,b.y);b.z=g+UP[1];if(sim.losBlocked(j.eye,b,null,null))continue;
   b.z=g+UP[3];let v=3;if(sim.losBlocked(j.eye,b,null,null)){b.z=g+UP[2];v=sim.losBlocked(j.eye,b,null,null)?1:2;}
   j.a[i*j.m+k]=v;j.seen+=r;}
  if((j.i&3)===0&&ms()-t>budget)return j.i>=j.n;
 }
 return true;}
/* laid on the ground: the darker the more of a man could be seen there; what is behind his back is fainter */
function shade(j     ,yaw             ,col        ){
 const g=T.g,P=T.proj,most=T.rough?Math.max(1,Math.round(3/j.step)):j.m,st=j.step;
 const at=(k        ,r        )=>{const x=j.x+j.c[k]*r,y=j.y+j.s[k]*r;return P(x,y,hgt(x,y)+.06);};
 for(const [v,al] of [[3,.30],[2,.20],[1,.10]])for(const f of [true,false]){
  if(yaw==null&&!f)continue;g.beginPath();let any=false;
  for(let i=0;i<j.n;i++){if(yaw!=null&&(Math.abs(T.norm((i+.5)/j.n*TAU-yaw))<1.05)!==f)continue;
   for(let r=0;r<j.m;){if(j.a[i*j.m+r]!==v){r++;continue;}let e=r+1;while(e<j.m&&j.a[i*j.m+e]===v&&e-r<most)e++;
    const p=at(i,r*st),q=at(i+1,r*st),u=at(i+1,e*st),w=at(i,e*st);r=e;if(!p||!q||!u||!w)continue;any=true;g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.lineTo(u[0],u[1]);g.lineTo(w[0],w[1]);g.closePath();}}
  if(any){g.fillStyle=rgba(col,al*(f?1:.42));g.fill();}}
}
let doing     =null,whole     =null;
/* called while something is drawn that looks: a group in the hand or chosen, or the sight tool */
T.sweep=(x        ,y        ,yaw             ,side        ,quick          ,o      )=>{
 const [w,h]=T.size(),post=o&&o.post||'stand',reach=Math.min(o&&o.reach||(quick?55:90),Math.hypot(w,h)),key=[x.toFixed(2),y.toFixed(2),post,Math.round(reach),quick?1:0,ver].join();
 if(sim.blocked&&(x<0||y<0||x>w||y>h))return null;
 if(!doing&&(!whole||whole.key!==key))doing=begin(x,y,post,reach,quick?90:210,quick?1.4:Math.max(.8,reach/90),key);
 if(doing&&work(doing,quick?4.5:7)){whole=doing;doing=null;}
 const near=whole&&(whole.key===key||quick&&Math.hypot(whole.x-x,whole.y-y)<9&&ver-whole.ver<3);
 if(near)shade(whole,yaw,side<0?INK.amber:T.SIDE[side]);return near?whole:null;};
const sight     =T.tools.sight={cursor:'crosshair',label:'Sight',how:{post:'stand',reach:80},at:null,
 move(){},down(){sight.at=T.at&&{x:T.at.x,y:T.at.y};T.sideNow&&T.sideNow();},up(){},right(){if(sight.at){sight.at=null;T.sideNow();return true;}return false;},stop(){sight.at=null;},
 press(c        ){if(c==='Escape'&&sight.at){sight.at=null;return true;}return false;},
 hint:()=>sight.at?(sight.seen?sight.seen+' · ':'')+'move the pointer to try a line of sight from there · click for another spot · right-click to let it go':'What a man at the pointer could see · click to keep him there',
 draw(){const p=sight.at||(T.over?T.at:null);if(!p)return;const j=T.sweep(p.x,p.y,null,-1,!sight.at,sight.how),k=T.proj(p.x,p.y,hgt(p.x,p.y)+.05);T.dot(k,5,INK.amber,'#0a0e11');
  sight.seen=j&&j.all?'Sees '+Math.round(j.seen/j.all*100)+'% of the ground within '+Math.round(j.m*j.step)+' m':'';if(sight.seen&&!sight.at)T.label3(p.x,p.y,hgt(p.x,p.y)+1.8,sight.seen,{bold:true,up:14});
  if(sight.at&&T.over&&T.at){const q=T.at,E=sim.eyeAtSpot(p,sight.how.post,q,{x:0,y:0,z:0}),g=hgt(q.x,q.y),open=[1.4,.95,.4].map(z=>!sim.losBlocked(E,{x:q.x,y:q.y,z:g+z},null,null)),d=Math.hypot(q.x-p.x,q.y-p.y),z=open[2]?.4:open[1]?.95:1.4,seen=open[0]||open[1]||open[2];
   let to=[q.x,q.y,g+z];if(!seen){const r=sim.ray(E,{x:q.x,y:q.y,z:g+z});if(r){to=[E.x+(q.x-E.x)*r.t,E.y+(q.y-E.y)*r.t,E.z+(g+z-E.z)*r.t];T.line3([to,[q.x,q.y,g+z]],INK.bad,1.6,{dash:[4,5]});}}
   T.line3([[E.x,E.y,E.z],to],seen?INK.green:INK.bad,2);T.dot(T.proj(to[0],to[1],to[2]),4,seen?INK.green:INK.bad,'#0a0e11');
   T.label3(q.x,q.y,g,(open[2]?'sees a man lying there':open[1]?'sees a man kneeling there, not one lying down':open[0]?'sees a man there only if he stands':'cannot see a man there')+', '+d.toFixed(1)+' m',{up:-18,col:seen?INK.green:INK.bad});}}};
T.sightPanel=(b     ,K     )=>{b.append(K.field('His eye',K.chips([['stand','Standing'],['crouch','Kneeling'],['prone','Lying']],sight.how.post,(v        )=>{sight.how={...sight.how,post:v};T.sideNow();})),K.field('As far as',K.num(sight.how.reach,(v        )=>{sight.how={...sight.how,reach:v};},{min:10,max:300,slide:200,step:5,unit:'m'})));
 const p=document.createElement('p');p.className='st-note';p.textContent='The strongest colour is where he sees a man lying down, the middle one where he sees a man kneeling, the faintest where only one standing.';b.append(p);};

/* ---- values on a grid, laid over the ground -------------------------------------------------------------------------------------- */
function heat(G     ,f                     ,levels       ){
 const [w,h]=T.size(),g=T.g,nx=G.nx+1,P       =new Array(nx*(G.ny+1)),z=.05;
 for(let j=0;j<=G.ny;j++)for(let i=0;i<nx;i++){const x=Math.min(i*G.s,w),y=Math.min(j*G.s,h);P[j*nx+i]=T.proj(x,y,hgt(x,y)+z);}
 const by            =levels.map(()=>[]);for(let k=0;k<G.nx*G.ny;k++){const v=f(k);if(v>0)for(let l=levels.length-1;l>=0;l--)if(v>=levels[l][0]){by[l].push(k);break;}}
 by.forEach((list,l)=>{if(!list.length)return;g.beginPath();for(const k of list){const i=k%G.nx,j=(k/G.nx)|0,a=P[j*nx+i],b=P[j*nx+i+1],c=P[(j+1)*nx+i+1],d=P[(j+1)*nx+i];if(!a||!b||!c||!d)continue;g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();}g.fillStyle=levels[l][1];g.fill();});
}
/* ---- what each side covers from where it stands ------------------------------------------------------------------------------------
   For every square of the ground, how many of a side's men could see a man kneeling in it, from the place and the posture
   each of them starts in. */
const C     =T.cover={side:'',job:null,done:null};
function coverBegin(){const [w,h]=T.size(),s=Math.max(1,Math.sqrt(w*h/3400)),nx=Math.ceil(w/s),ny=Math.ceil(h/s),men=sim.units.filter((u     )=>u.alive&&!u.civilian&&!u.editorRemoved&&!u.vehicle);
 return{ver,G:{s,nx,ny},men,i:0,n:[new Uint8Array(nx*ny),new Uint8Array(nx*ny)]};}
function coverWork(j     ,budget        ){const t=ms(),b={x:0,y:0,z:0},E={x:0,y:0,z:0},w=sim.map.w,h=sim.map.h,G=j.G;
 while(j.i<j.men.length){const u=j.men[j.i++],a=j.n[u.team];sim.eyeAt(u,E);for(let y=0;y<G.ny;y++)for(let x=0;x<G.nx;x++){b.x=Math.min((x+.5)*G.s,w-.05);b.y=Math.min((y+.5)*G.s,h-.05);b.z=hgt(b.x,b.y)+.95;if(!sim.losBlocked(E,b,null,null))a[y*G.nx+x]=Math.min(250,a[y*G.nx+x]+1);}if(ms()-t>budget)break;}
 return j.i>=j.men.length;}
T.on('tick',()=>{if(!C.side)return;if(!C.job&&(!C.done||C.done.ver!==ver)&&!T.holding())C.job=coverBegin();if(C.job){if(C.job.ver!==ver){C.job=null;return;}if(coverWork(C.job,8)){C.done=C.job;C.job=null;}}});
function coverPaint(){const d=C.done;if(!C.side||!d)return;const [a,b]=d.n;
 if(C.side==='both'){heat(d.G,k=>a[k]&&b[k]?3:a[k]?1:b[k]?2:0,[[1,rgba(INK.blue,.24)],[2,rgba(INK.red,.24)],[3,rgba(INK.amber,.34)]]);return;}
 const t=+C.side,l=d.n[t],c=T.SIDE[t];heat(d.G,k=>l[k],[[1,rgba(c,.12)],[2,rgba(c,.22)],[4,rgba(c,.33)],[7,rgba(c,.46)]]);}
const share=(d     )=>{const [a,b]=d.n;let x=0,y=0,z=0;for(let k=0;k<a.length;k++){if(a[k])x++;if(b[k])y++;if(!a[k]&&!b[k])z++;}return[x,y,z].map(v=>Math.round(v/a.length*100));};

/* ---- the way each side would come -------------------------------------------------------------------------------------------------------
   The battle's own route for one of its men, asked as if he stood there. Nobody on the table is ever stepped, so one of its
   men can be stood at the spot for as long as the question takes and put back where he was. */
T.route=(from     ,to     ,man      )=>{const u=man||sim.units.find((q     )=>q.alive&&!q.civilian&&!q.editorRemoved&&!q.vehicle);if(!u||!sim.pathTo)return null;const x=u.x,y=u.y;
 try{u.x=from.x;u.y=from.y;const r=sim.pathTo(u,{x:to.x,y:to.y});if(!r||!r.length)return Math.hypot(from.x-to.x,from.y-to.y)<2?[[from.x,from.y],[to.x,to.y]]:null;return[[from.x,from.y],...r.map((p     )=>[p.x,p.y])];}catch(e){return null;}finally{u.x=x;u.y=y;}};
const target=(t        )=>{const D=T.doc,j=D.sides[t].job,z=j&&j.at?S.mapPlaceOf(D,j.at):null,R=D.rule,q=z||(S.mapRules[R.how].at&&R.side===t?S.mapPlaceOf(D,R.at):null);if(q)return q;
 const e=sim.units.filter((u     )=>u.alive&&u.team===1-t&&!u.editorRemoved&&!u.civilian);return e.length?{x:e.reduce((s        ,u     )=>s+u.x,0)/e.length,y:e.reduce((s        ,u     )=>s+u.y,0)/e.length,man:e[0]}:null;};
/* the group a man was put down with (map-build.ts names its section by its side and its item) */
const groupOf=(u     )=>{const k=String(u.squad||'').replace(/^(BLUE|RED) /,'');return T.doc.items.find((i     )=>i.t==='men'&&i.id.toUpperCase()===k)||null;};
const W     =T.ways={on:false,ver:-1,list:[]         };
function waysMake(){W.ver=ver;W.list=[];const D=T.doc;
 for(let t=0;t<2;t++){const own=sim.units.filter((u     )=>u.alive&&u.team===t&&!u.editorRemoved&&!u.civilian&&!u.vehicle),to=target(t);if(!own.length||!to)continue;
  const seen=new Set        ();for(const u of own){const key=u.squad||'';if(seen.has(key))continue;seen.add(key);if(seen.size>8)break;const it=groupOf(u),j=it&&it.job,goal=j&&j.at?S.mapPlaceOf(D,j.at)||to:to;if(j&&(j.how==='hold'||j.how==='still'||j.how==='patrol')||!it&&D.sides[t].job.how==='hold')continue;
   const p=T.route(u,goal.man?goal.man:goal,u);if(p)W.list.push({t,p,L:S.mapLen(p)});}}
}
T.on('tick',(_        ,now        )=>{if(W.on&&W.ver!==ver&&!T.holding()&&now>(W.at||0)){W.at=now+350;waysMake();}});
function waysPaint(){if(!W.on)return;for(const w of W.list){T.arrow(w.p,T.SIDE[w.t],2.6,{up:.12});const q=w.p[Math.floor(w.p.length/2)];T.label3(q[0],q[1],hgt(q[0],q[1])+.3,w.L.toFixed(0)+' m, '+Math.round(w.L/4)+' s at a run',{col:T.SIDE[w.t],size:10,up:10});}}

/* ---- what is wrong with it ------------------------------------------------------------------------------------------------------------------- */
T.checks=()=>{
 S.mapFindRooms(sim);
 const D=T.doc,out       =[],bad=(text        ,ids      ,fix      )=>out.push({k:'bad',text,ids,fix}),note=(text        ,ids      ,fix      )=>out.push({k:'note',text,ids,fix}),own=D.base.how!=='battle',groups=D.items.filter((i     )=>i.t==='men'),name=(t        )=>D.sides[t].name;
 const men=[0,1].map(t=>(own?D.sides[t].men:0)+groups.filter((i     )=>i.side===t).reduce((s        ,i     )=>s+i.n,0)),theirs=!own&&D.base.men==='theirs';
 for(let t=0;t<2;t++)if(!men[t]&&!theirs)note(name(t)+' has nobody.',null,['Give it men',()=>T.tab('fight')]);
 const R=D.rule,RR=S.mapRules[R.how];if(own&&RR.at&&!S.mapPlaceOf(D,R.at))bad('It is won at a place, and no place is chosen.',null,['Choose one',()=>T.tab('fight')]);
 const need=(j     ,who        ,ids     )=>{if(!j)return;const w=S.mapJobs[j.how].at,p=j.at&&D.items.find((i     )=>i.id===j.at);
  if(w==='plan'&&!(p&&(p.t==='plan'||p.t==='house')))bad(who+' is to clear a building, and none is chosen.',ids,ids?null:['Choose one',()=>T.tab('fight')]);else if(w==='goal'&&!p)bad(who+' is sent to a place that is not there.',ids,ids?null:['Choose one',()=>T.tab('fight')]);else if(w==='path'&&!(j.path&&j.path.length))bad(who+' is to walk a route, and has none.',ids);
  if(j.wake&&j.wake.how==='zone'&&!S.mapPlaceOf(D,j.wake.at))bad(who+' waits for somebody to be in a place that is not there.',ids);};
 if(own)for(let t=0;t<2;t++)if(D.sides[t].men)need(D.sides[t].job,name(t),null);
 for(const i of D.items)if(i.t==='men'||i.t==='vehicle'){need(i.job,T.nameOf(i)+' ('+name(i.side)+')',[i.id]);if(i.late&&i.late.how==='zone'&&!S.mapPlaceOf(D,i.late.at))bad(T.nameOf(i)+' comes on when somebody is in a place that is not there.',[i.id]);}
 const [w,h]=T.size(),off=D.items.filter((i     )=>{if(i.t==='gone'||i.t==='text')return false;const b=T.bounds([i]);return b&&(b.x1<0||b.y1<0||b.x0>w||b.y0>h);});if(off.length)note(off.length+(off.length>1?' things are':' thing is')+' off the edge of the map.',off.map((i     )=>i.id),['Delete',()=>T.remove(off.map((i     )=>i.id),'delete what is off the map')]);
 for(const i of D.items)if(i.t==='start'&&D.sides[i.side].men&&i.w*i.d/D.sides[i.side].men<1.1)note(name(i.side)+' starts '+D.sides[i.side].men+' men in '+(i.w*i.d).toFixed(0)+' m².',[i.id]);
 /* men who could not stand where they were drawn, and men with something on top of them */
 for(const i of groups){const r=S.mapPieces(sim,i.id),u=r&&r.units;if(!u||!u.length)continue;const p=S.mapSpots(i);let far=0;u.forEach((q     ,k        )=>{if(p[k]&&Math.hypot(q.x-p[k].x,q.y-p[k].y)>1.6)far++;});if(far)note(far+' of '+T.nameOf(i)+' ('+name(i.side)+') had to stand aside: something is where they were put.',[i.id]);}
 if(own&&sim.blocked){const st=sim.units.filter((u     )=>u.alive&&!u.civilian&&!u.vehicle&&sim.blocked(u.x,u.y,.2));if(st.length)bad(st.length+(st.length>1?' men are':' man is')+' standing in something.');}
 /* can they get at each other? */
 for(let t=0;t<2;t++){const u=sim.units.find((q     )=>q.alive&&q.team===t&&!q.civilian&&!q.editorRemoved&&!q.vehicle),j=D.sides[t].job,e=target(t);if(!u||!e||j.how==='hold'&&own)continue;const p=T.route(u,e.man||e,u),q=p&&p[p.length-1],to=e.man||e;
  if(!p||Math.hypot(q[0]-to.x,q[1]-to.y)>5)bad(name(t)+' has no way on foot to where it is going.',null,['Show the ways',()=>{W.on=true;T.sideNow();}]);}
 /* rooms nobody can get into */
 for(const i of D.items)if(i.t==='plan'||i.t==='house'){const r=S.mapPieces(sim,i.id),b=r&&r.buildings&&r.buildings[0];if(!b)continue;if(!b.rooms||!b.rooms.length){if(i.t==='plan')note(T.nameOf(i)+' has no rooms: nothing inside it is shut in by walls.',[i.id]);continue;}
  const got=new Set        (),more=()=>{let n=got.size;for(const d of b.doors||[]){const [p,q]=d.rooms;if(d.exterior||q<0||p<0||got.has(p)||got.has(q)){if(p>=0)got.add(p);if(q>=0)got.add(q);}}return got.size>n;};while(more());const shut=b.rooms.filter((q     )=>!got.has(q.id)).length;if(shut)note(shut+(shut>1?' rooms of ':' room of ')+T.nameOf(i)+' cannot be got into: no door.',[i.id]);}
 /* seen from the first second */
 if(own){const A=sim.units.filter((u     )=>u.alive&&!u.team&&!u.civilian).slice(0,24),B=sim.units.filter((u     )=>u.alive&&u.team===1&&!u.civilian).slice(0,24);let n=0;for(const a of A)if(B.some((b     )=>sim.sight(a,b)))n++;if(n&&sim.scenario!=='open')note(n+' of '+name(0)+' can see one of '+name(1)+' from where they start.');}
 const all=sim.units.filter((u     )=>u.alive&&!u.editorRemoved).length;if(all>300)note(all+' men: a big battle for one machine.');
 return out.sort((a,b)=>(a.k==='bad'?0:1)-(b.k==='bad'?0:1));
};
let checked     ={ver:-1,list:[]},checkAt=0;
T.on('tick',(_        ,now        )=>{if(checked.ver===ver){return;}if(T.holding()){checkAt=now+700;return;}if(!checkAt)checkAt=now+700;if(now>checkAt){checkAt=0;const v=ver;let l       =[];try{l=T.checks();}catch(e){console.error(e);}checked={ver:v,list:l};T.wrong=l.filter(q=>q.k==='bad').length;T.tell('checked',l);}});
T.on('doc',()=>{checkAt=0;});

/* ---- fought many times over -------------------------------------------------------------------------------------------------------------------- */
const F     =T.trials={n:20,show:'falls',now:null,was:null};
const clock=(s        )=>{s=Math.round(s);return s<120?s+' s':Math.floor(s/60)+' min'+(s%60?' '+s%60+' s':'');};
let crew       =[],idle     =0;
/* How many are fought at once: as the cores allow, and as the memory does. Each thread holds the whole of a battle, some
   120 MB and 16.5 kB for each thing on the map (measured: 52,379 things, three kilometres, 865 MB by its eighth second), and
   three of those beside the page's own were more than a browser gives one page: it was shut down. A sixteenth of the machine's memory
   is theirs: the page needs its own. */
const byCores=()=>clamp(Math.floor((navigator.hardwareConcurrency||4)/4),1,3),hands=()=>clamp(Math.floor(((navigator       ).deviceMemory||8)*64/(120+sim.objects.length*.0165)),1,byCores());
const send=()=>{clearTimeout(idle);for(const w of crew)w.terminate();crew=[];};
function hire(){clearTimeout(idle);while(crew.length<hands()){const w     =new Worker('map-trials.js');w.free=false;w.onmessage=(e     )=>hear(w,e.data);w.onerror=(e     )=>{w.dead=true;const r=F.now;if(r&&r.on){r.on=false;r.fault='A thread stopped: '+(e&&e.message||'it could not be loaded');T.sideNow();}};crew.push(w);}}
function give(w     ){const r=F.now;if(!w.free||!r||!r.on)return;if(r.next>=r.n)return;w.free=false;w.postMessage({t:'fight',job:r.job,settings:r.settings,seeds:[r.first+r.next++],cap:r.cap});}
function hear(w     ,m     ){
 const r=F.now;
 if(m.t==='ready'){w.free=true;give(w);return;}
 if(m.t==='done')return;
 if(m.t==='at'){if(r&&r.on&&m.job===r.job){w.at=m.at;if(r.shown!==Math.floor(performance.now()/900)){r.shown=Math.floor(performance.now()/900);T.sideNow();}}return;}
 w.free=true;w.at=null;
 if(m.t==='error'){if(r&&r.on){r.fault=m.message;r.lost++;}}
 else if(m.t==='round'&&r&&m.job===r.job){const q=m.round;r.rounds.push(q);r.rounds.sort((a     ,b     )=>a.seed-b.seed);
  if(!r.grid){r.grid=q.grid;const n=q.grid.nx*q.grid.ny;r.went=[new Float32Array(n),new Float32Array(n)];r.fired=[new Float32Array(n),new Float32Array(n)];}
  for(let t=0;t<2;t++){const a=r.went[t],b=q.went[t],c=r.fired[t],d=q.fired[t];for(let k=0;k<a.length;k++){a[k]+=b[k];c[k]+=d[k];}}delete q.went;delete q.fired;r.top=null;}
 if(r&&r.on&&r.rounds.length+r.lost>=r.n){r.on=false;clearTimeout(idle);idle=setTimeout(send,90000);}
 give(w);T.sideNow();
}
let jobs=0;
F.run=(n         )=>{const D=T.doc;if(F.now&&F.now.on)return;if(F.now&&F.now.rounds.length&&F.now.doc!==D)F.was=F.now;
 F.now={job:++jobs,doc:D,n:n||F.n,first:1,next:0,lost:0,on:true,rounds:[],settings:JSON.parse(JSON.stringify({...S.settings,...S.mapLaunch(D)})),cap:D.base.how==='battle'?1200:D.rule.limit?D.rule.limit+30:D.rule.how==='none'?120:900,at:Date.now()};
 hire();for(const w of crew)give(w);T.sideNow();};
F.stop=()=>{if(F.now){F.now.on=false;F.now.job=-1;}send();T.sideNow();};
T.on('close',()=>{send();if(F.now&&F.now.on){F.now.on=false;}});T.on('loaded',(_     ,back          )=>{if(!back){F.now=null;F.was=null;}C.done=C.job=null;W.ver=-1;});   // (back from watching a round: the count stands)
/* How often a side wins, and how far the count can be trusted. Of n rounds k won, the share is k/n; the true share lies,
   nineteen times in twenty, within Wilson's bounds: (p + z²/2n ± z√(p(1−p)/n + z²/4n²)) / (1 + z²/n), z = 1.96. */
F.sum=(r     )=>{const n=r.rounds.length;if(!n)return null;const k=[0,0,0],t          =[],left=[0,0],men=[0,0];for(const q of r.rounds){k[q.win<0?2:q.win]++;t.push(q.time);for(const s of [0,1]){left[s]+=q.left[s];men[s]+=q.men[s];}}t.sort((a,b)=>a-b);
 const z=1.96,W2=(v        )=>{const p=v/n,c=p+z*z/2/n,e=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n),d=1+z*z/n;return[Math.max(0,(c-e)/d),Math.min(1,(c+e)/d)];};
 return{n,k,share:k.map(v=>v/n),range:[W2(k[0]),W2(k[1])],time:t[Math.floor(n/2)],from:t[Math.floor(n*.1)],to:t[Math.min(n-1,Math.floor(n*.9))],left:left.map((v,s)=>men[s]?v/men[s]:0)};};
function trialsPaint(){const r=F.now;if(!r||!r.rounds.length||F.show==='none'||!F.seen)return;
 if(F.show==='falls'){const a=clamp(10/Math.sqrt(r.rounds.length*4),.12,.7);for(const q of r.rounds)for(const f of q.falls){const c=T.SIDE[f[1]],z=hgt(f[2],f[3])+.06;if(f[4]!=null)T.line3([[f[4],f[5],hgt(f[4],f[5])+1.1],[f[2],f[3],z+.3]],rgba(T.SIDE[1-f[1]],a*.75),1.1,{under:false});}
  for(const q of r.rounds)for(const f of q.falls){const p=T.proj(f[2],f[3],hgt(f[2],f[3])+.06);T.dot(p,3.6,rgba(T.SIDE[f[1]],.85),'rgba(8,12,15,.7)');}return;}
 const l=F.show==='went'?r.went:r.fired;if(!r.top)r.top={};let m=r.top[F.show];if(!m){m=0;for(const a of l)for(const v of a)if(v>m)m=v;r.top[F.show]=m=m||1;}
 for(const t of [0,1]){const a=l[t],c=T.SIDE[t];heat(r.grid,k=>Math.sqrt(a[k]/m),[[.04,rgba(c,.10)],[.14,rgba(c,.20)],[.28,rgba(c,.32)],[.5,rgba(c,.46)],[.75,rgba(c,.62)]]);}}
T.layers.push({under:true,paint(){coverPaint();trialsPaint();waysPaint();}});

/* ---- the panel ------------------------------------------------------------------------------------------------------------------------------------- */
T.studyPanel=(b     ,K     )=>{
 const {el,chips,btn,field}=K,D=T.doc,h=(t        )=>el('div','st-h',t),p=(t        )=>el('p','st-note',t);F.seen=true;
 const l=checked.list,u=el('ul','st-list');b.append(h('What the table can see is wrong'));
 if(!l.length){const q=el('li','good');q.append(el('b'),el('span','','Nothing.'));u.append(q);}
 for(const c of l.slice(0,14)){const q=el('li',c.k==='bad'?'bad':'');q.append(el('b'),el('span','',c.text));q.lastChild.style.flex='1';if(c.fix){const x=btn(c.fix[0],(e     )=>{e.stopPropagation();c.fix[1]();});x.style.height='22px';q.append(x);}if(c.ids){q.setAttribute('role','button');q.onclick=()=>{T.take('select');T.select(c.ids);const s=T.bounds(T.selected());if(s){s.w=Math.max(14,s.w*2);s.d=Math.max(14,s.d*2);T.frameUp(s);}};}u.append(q);}
 b.append(u);
 b.append(h('What they cover from where they start'),chips([['','Off'],['0',D.sides[0].name,'blue'],['1',D.sides[1].name,'red'],['both','Both']],C.side,(v        )=>{C.side=v;T.sideNow();}));
 if(C.side&&C.done&&C.done.ver===ver){const s=share(C.done);b.append(p(D.sides[0].name+' sees '+s[0]+'% of the ground, '+D.sides[1].name+' '+s[1]+'%, and neither '+s[2]+'%.'));}else if(C.side){b.append(p('Looking…'));setTimeout(()=>T.sideNow(),300);}
 b.append(h('The way they would come'),chips([[false,'Off'],[true,'Show']],W.on,(v         )=>{W.on=v;W.ver=-1;T.sideNow();}));
 if(D.base.how==='battle')b.append(h('Whose luck'),p('PLAY fights the battle as it was, with your changes. Each round counted here is another throw of the dice, by the same men on the same ground.'));
 else b.append(h('Which round is on the table'),(()=>{const r=el('div','st-row');r.append(btn('◂',()=>{T.seed=Math.max(1,(T.seed||1)-1);T.again();T.sideNow();}),el('span','st-b',String(T.seed)),btn('▸',()=>{T.seed=(T.seed||1)+1;T.again();T.sideNow();}),btn('Play this one',()=>T.play({seed:T.seed})));return r;})(),p('Its number settles all that is left to chance: which of the things that are only sometimes there are there, and every man\'s luck.'));
 /* the trials */
 const r=F.now,s=r&&F.sum(r);b.append(h('Fight it many times over'),p('The battle itself, start to finish, on other threads while you go on drawing.'));
 const go=el('div','st-row');if(r&&r.on)go.append(btn('Stop',F.stop,'on'),el('span','st-note',r.rounds.length+' of '+r.n+' fought'+(crew.length&&!r.rounds.length?', getting ready':'')));else go.append(chips([[10,'10'],[20,'20'],[50,'50'],[100,'100']],F.n,(v        )=>{F.n=v;T.sideNow();}),btn(r&&r.doc===D?'Again':'Fight them',()=>F.run(),'on'));b.append(go);
 /* a long battle says how far it has got, so that nobody takes it for one that has stopped */
 if(r&&r.on){for(const w of crew)if(w.at)b.append(p('No. '+w.at.seed+' is '+clock(w.at.time)+' in, '+w.at.left[0]+' and '+w.at.left[1]+' left.'));if(crew.length<byCores())b.append(p((crew.length>1?crew.length+' at once':'One at a time')+': each holds the whole of a battle this size in memory.'));}
 if(r&&r.fault)b.append(el('p','st-err',r.fault));
 const bar=(q     ,name        )=>{const z=F.sum(q);if(!z)return null;const w=el('div','st-card'),t=el('div','');t.style.cssText='display:flex;height:18px;border-radius:3px;overflow:hidden;margin:6px 0';const c=[INK.blue,INK.red,'#59646c'];z.share.forEach((v        ,k        )=>{if(!v)return;const e=el('div','',v>.09?Math.round(v*100)+'%':'');e.style.cssText='flex:'+v+';background:'+c[k]+';color:#0d1114;font:700 10px/18px var(--st-mono);text-align:center';t.append(e);});
  w.append(el('div','st-l',name),t,p(D.sides[0].name+' wins '+z.k[0]+' of '+z.n+', '+D.sides[1].name+' '+z.k[1]+(z.k[2]?', '+z.k[2]+' drawn':'')+'. From this many the true share for '+D.sides[0].name+' is somewhere from '+Math.round(z.range[0][0]*100)+' to '+Math.round(z.range[0][1]*100)+'%.'),p((z.n<5?(z.n<2?'It was over in ':'The middle one took ')+clock(z.time):'Half are over by '+clock(z.time)+', most between '+clock(z.from)+' and '+clock(z.to))+'. Left on their feet: '+Math.round(z.left[0]*100)+'% of '+D.sides[0].name+', '+Math.round(z.left[1]*100)+'% of '+D.sides[1].name+'.'));return w;};
 if(s){const now=bar(r,r.doc===D?'This map':'The map before your last change');if(now)b.append(now);if(F.was&&F.was!==r){const o=bar(F.was,'The one before it');if(o)b.append(o);}
  b.append(field('Show',chips([['falls','Who fell'],['went','Where they were'],['fired','Where from'],['none','Nothing']],F.show,(v        )=>{F.show=v;T.sideNow();})));
  const rows=el('ul','st-list');for(const q of r.rounds.slice(0,60)){const li=el('li',q.win===0?'':q.win===1?'bad':'');const dot=el('b');dot.style.background=q.win===0?INK.blue:q.win===1?INK.red:'#59646c';li.append(dot,el('span','','No. '+q.seed+' · '+clock(q.time)+' · '+q.left[0]+' and '+q.left[1]+' left'));li.lastChild.style.flex='1';li.title=q.why;const x=btn('Watch',()=>T.play({seed:q.seed}));x.style.height='22px';li.append(x);rows.append(li);}b.append(h('The rounds'),rows);}
};
T.on('checked',()=>{if(F.seen)T.sideNow&&T.sideNow();});
})();

               
