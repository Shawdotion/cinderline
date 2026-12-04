/* GENERATED from src/house-plan.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The Stronghold 7.0.3 — a house drawn for the fight, from a seed.

   The small maps were each one house, authored wall by wall, and a fight in one of them was the same fight every time:
   the same door, the same corner, the same man at the end of the same corridor. A house that people live in is not a
   shoot house. It has a hall that the rooms come off, a kitchen at the back with the back door in it, a bathroom too
   small for two, a living room with a sofa across it, a bedroom with the bed against the wall and a wardrobe a man can
   stand behind; partitions a round goes straight through and one brick spine wall it does not; windows where the light
   is wanted, not where a firing position would be. So each match draws its own, from its seed, in one of three sizes:

     COTTAGE   eleven to thirteen metres by nine: a hall, a living room, a bedroom; kitchen, bathroom, bedroom.
     HOUSE     fifteen to seventeen by ten or eleven: two rooms either side of the hall's door and four at the back.
     VILLA     twenty to twenty-three by twelve or thirteen: nine rooms or ten, a study and a utility room.

   THE PLAN. Two ranges of rooms either side of a corridor that runs the length of the house. The front door is in the
   south wall and opens into a lobby off the corridor; the back door is in the kitchen, at one end of the north range;
   some houses have a side door at the end of the corridor as well. Every room has a door onto the corridor, and some
   pairs of rooms open into each other too (the living room and the dining room, the kitchen and the utility room), so
   there is more than one way round, as there is in a real house. The wall between the corridor and the north range is
   brick, the house's spine; every other partition is stud and plaster, and stops nothing a rifle fires.

   THE RECORD. The building carries its plan in the form cqc.js reads (district-gen.js's): rooms {id, x0, y0, x1, y1,
   kind, label, cx, cy, area, roof}, doors {axis, x, y, w, rooms [a, b | -1], exterior}, windows {axis, x, y, w, room,
   sill, head}. A door is a gap in the wall; which doors have a leaf in them, shut or locked, is breach.js's.

   THE GROUND ROUND IT. A front garden with a low wall and a gate on the street, a car on the drive, a side passage, a
   back garden behind a board fence with a shed in it. Where the men coming for the house wait (the last cover before
   the door) is chosen from what the windows cannot see, by mode-stronghold.js.

   Deterministic: everything is drawn from the plan's own stream, seeded from the match, so the same seed is the same
   house. Nothing here touches a battle that does not ask for a house (P.buildStrongholdHouse). */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

function stream(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

const HP={
 /* What the walls are made of: a brick outer wall, the brick spine, and stud partitions (wood, plasterboard each
    side), with their thickness in metres and how much they take before they are holed through (sim.js hp). */
 outer:{material:'brick',t:.3,h:2.7,hp:300},
 spine:{material:'brick',t:.2,h:2.6,hp:220},
 stud:{material:'wood',t:.12,h:2.6,hp:55},
 door:{w:.9,outer:1,lobby:1.2},                     // a real door is 0.76-0.86 m clear in a frame about 0.9; an outer one a little more
 window:{sill:.9,head:2.1,bathSill:1.5}
};
/* The sizes, and the rooms each range holds, in order from west to east before the seed shuffles them. */
const SIZES     ={
 cottage:{label:'cottage',W:[11,13],D:[9,9.4],south:['lobby','living','bedroom'],north:['kitchen','bath','bedroom']},
 house:{label:'house',W:[15,17.5],D:[10,11.2],south:['living','lobby','dining','bedroom'],north:['kitchen','bath','bedroom','bedroom']},
 villa:{label:'villa',W:[20,23],D:[12,13.4],south:['living','dining','lobby','study','bedroom'],north:['kitchen','utility','bath','bedroom','bedroom']}
};
/* How wide each kind of room wants to be along its range (m), and the least it will do with. */
const WIDTH     ={living:[4.2,5.6,4],dining:[3.2,4.1,3],lobby:[2.1,2.6,2],study:[2.6,3.3,3],bedroom:[3,3.9,3],
 kitchen:[3.3,4.4,3],bath:[2,2.6,2],utility:[1.7,2.2,2]};
const LABEL     ={living:'living room',dining:'dining room',lobby:'hall',study:'study',bedroom:'bedroom',kitchen:'kitchen',
 bath:'bathroom',utility:'utility room',corridor:'corridor'};
S.strongholdHouseSizes=SIZES;

/* ---- the plan, as numbers ------------------------------------------------------------------------------------------ */

/* Widths along a range that fill it exactly, in whole metres: each room's wish, scaled to the length, none below its least.
   Whole metres because the route-finder walks a one-metre grid (operations.js pathTo): a partition on a whole metre
   leaves every room at least one row a man can be routed along, clear of both walls. */
function widths(kinds     ,L     ,r     ){
 const want=kinds.map((k     )=>{const w=WIDTH[k];return w[0]+r()*(w[1]-w[0]);});
 let out=want.slice();
 for(let pass=0;pass<4;pass++){
  const sum=out.reduce((a     ,b     )=>a+b,0),k=L/sum;
  out=out.map((w     ,i     )=>Math.max(WIDTH[kinds[i]][2],w*k));
 }
 out=out.map((w     ,i     )=>Math.max(Math.ceil(WIDTH[kinds[i]][2]),Math.round(w)));
 /* whatever rounding left goes to (or comes from) the biggest room */
 const big=out.indexOf(Math.max(...out));out[big]+=L-out.reduce((a     ,b     )=>a+b,0);
 return out;
}
/* A door's place along a wall run [a, b]: on a whole metre (the grid a route crosses it on), inside the run by at least
   the frame and a hand, never on a corner. */
function doorAlong(a     ,b     ,w     ,r     ,bias      ){
 const lo=Math.ceil(a+.5+w/2),hi=Math.floor(b-.5-w/2);
 if(hi<lo)return Math.round((a+b)/2);
 const t=bias==null?r():bias;
 return lo+Math.round((hi-lo)*t);
}

S.strongholdPlan=function(seed     ,size     ){
 const r=stream((seed>>>0)^0x5e1f00d),Z=SIZES[size]||SIZES.house;
 /* Whole metres outside; the spine wall on a half metre and the corridor 1.5 m between wall centres, so the corridor and
    every room hold a row of the route-finder's grid clear of their walls (a corridor drawn at 1.3 m from 15.05 had none:
    nobody could be routed down it, and men went out of the windows to get round). */
 const W=Math.round(Z.W[0]+r()*(Z.W[1]-Z.W[0])),D=Math.round(Z.D[0]+r()*(Z.D[1]-Z.D[0]));
 const cw=1.5;
 const dn=Math.floor((D-cw)*(.42+r()*.08))+.5,ds=D-cw-dn;
 /* The south range: the lobby kept off the ends (the front door is in the middle of the front, as most are). */
 const south=Z.south.slice(),north=Z.north.slice();
 for(let i=south.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[south[i],south[j]]=[south[j],south[i]];}
 const li=south.indexOf('lobby');
 if(li===0||li===south.length-1){const m=Math.floor(south.length/2);[south[li],south[m]]=[south[m],south[li]];}
 /* The north range: the kitchen at one end, with the utility room (if any) beside it; the rest shuffled. */
 const kEast=r()<.5;
 const rest=north.filter((k     )=>k!=='kitchen'&&k!=='utility');
 for(let i=rest.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
 let nOrder=['kitchen',...(north.includes('utility')?['utility']:[]),...rest];
 if(kEast)nOrder=nOrder.reverse();
 return{seed:seed>>>0,size:Z===SIZES[size]?size:'house',label:Z.label,W,D,cw,ds,dn,
  south,north:nOrder,ws:widths(south,W,r),wn:widths(nOrder,W,r),
  sideDoor:size!=='cottage'&&r()<.45,sideEast:r()<.5,
  link:{livingDining:r()<.6,lobbyLiving:r()<.5,kitchenUtility:r()<.7,kitchenDining:r()<.35},
  draw:r()*4294967296>>>0};
};

/* ---- building it into a battle ------------------------------------------------------------------------------------- */

/* Build plan `pl` with the house's north-west corner at (x0, y0). Returns the building, with its plan. */
P.buildStrongholdHouse=function(pl     ,x0     ,y0     ){
 const sim=this,r=stream(pl.draw);
 const x1=x0+pl.W,y1=y0+pl.D,yA=y0+pl.dn,yB=yA+pl.cw;
 const b     ={id:this.buildings.length,x:x0+pl.W/2,y:y0+pl.D/2,w:pl.W,d:pl.D,kind:'house',label:'the house',ceiling:2.6,stronghold:true};
 this.buildings.push(b);
 const wall     =(xa     ,ya     ,xb     ,yb     ,spec     ,gaps     )=>{
  const horizontal=Math.abs(xb-xa)>=Math.abs(yb-ya);
  const from=horizontal?Math.min(xa,xb):Math.min(ya,yb),to=horizontal?Math.max(xa,xb):Math.max(ya,yb);
  const gs=(gaps||[]).slice().sort((a     ,c     )=>a[0]-c[0]);let c=from;const made       =[];
  const piece=(a     ,c2     ,z     ,h     )=>{if(c2-a<.1)return;
   const o=horizontal?sim.object((a+c2)/2,ya,c2-a,spec.t,h,spec.material,spec.hp,z):sim.object(xa,(a+c2)/2,spec.t,c2-a,h,spec.material,spec.hp,z);
   o.building=b.id;made.push(o);};
  for(const g of gs){
   const a=g[0]-g[1]/2,e=g[0]+g[1]/2;
   piece(c,a,0,spec.h);
   /* a window: the wall under its sill and over its head, with the gap between */
   if(g[2]){piece(a,e,0,g[2].sill);piece(a,e,g[2].head,spec.h-g[2].head);}
   /* a door: the wall over its head */
   else if(g[3])piece(a,e,2.1,spec.h-2.1);
   c=Math.max(c,e);
  }
  piece(c,to,0,spec.h);
  return made;
 };
 /* Rooms. */
 const rooms       =[],doors       =[],windows       =[];
 const room=(kind     ,xa     ,ya     ,xb     ,yb     )=>{const q={id:rooms.length,x0:xa,y0:ya,x1:xb,y1:yb,kind:kind==='corridor'?'corridor':'room',use:kind,
  label:LABEL[kind]||kind,roof:true,cx:(xa+xb)/2,cy:(ya+yb)/2,area:Math.max(1,(xb-xa-1)*(yb-ya-1))};rooms.push(q);return q;};
 const S_=[],N_=[];
 let x=x0;for(let i=0;i<pl.south.length;i++){S_.push(room(pl.south[i],x,yB,x+pl.ws[i],y1));x+=pl.ws[i];}
 S_[S_.length-1].x1=x1;
 x=x0;for(let i=0;i<pl.north.length;i++){N_.push(room(pl.north[i],x,y0,x+pl.wn[i],yA));x+=pl.wn[i];}
 N_[N_.length-1].x1=x1;
 const corr=room('corridor',x0,yA,x1,yB);
 for(const q of rooms){q.cx=(q.x0+q.x1)/2;q.cy=(q.y0+q.y1)/2;q.area=Math.max(1,(q.x1-q.x0-1)*(q.y1-q.y0-1));}
 const lobby     =S_.find(q=>q.use==='lobby');
 const kitchen     =N_.find(q=>q.use==='kitchen');
 const door=(axis     ,dx     ,dy     ,w     ,a     ,c     ,exterior     ,why     )=>{const d={axis,x:Math.round(dx*20)/20,y:Math.round(dy*20)/20,w,rooms:[a,c],exterior:!!exterior,label:why};doors.push(d);return d;};
 /* The corridor walls. The spine (north side) is brick, with a door into each north room; the south side is studding,
    with a door into each south room and the lobby open to the corridor. */
 const spineGaps=[],studGaps=[];
 for(const q of N_){const at=doorAlong(q.x0,q.x1,HP.door.w,r);spineGaps.push([at,HP.door.w,null,true]);door('h',at,yA,HP.door.w,q.id,corr.id,false,q.label);}
 for(const q of S_){
  const w=q===lobby?HP.door.lobby:HP.door.w,at=q===lobby?Math.round((q.x0+q.x1)/2):doorAlong(q.x0,q.x1,w,r);
  studGaps.push([at,w,null,true]);door('h',at,yB,w,q.id,corr.id,false,q.label);
 }
 wall(x0,yA,x1,yA,HP.spine,spineGaps);
 wall(x0,yB,x1,yB,HP.stud,studGaps);
 /* Partitions between the rooms of each range, with the doors that join some of them. */
 const joins=(a     ,c     )=>{const k=[a.use,c.use].sort().join('-');
  return k==='dining-living'&&pl.link.livingDining||k==='living-lobby'&&pl.link.lobbyLiving||k==='kitchen-utility'&&pl.link.kitchenUtility||k==='dining-kitchen'&&pl.link.kitchenDining;};
 for(const range of [S_,N_])for(let i=0;i<range.length-1;i++){
  const a=range[i],c=range[i+1],xw=a.x1,gaps=[];
  if(joins(a,c)){const at=doorAlong(a.y0,a.y1,HP.door.w,r,.5);gaps.push([at,HP.door.w,null,true]);door('v',xw,at,HP.door.w,a.id,c.id,false,a.label+' to '+c.label);}
  wall(xw,a.y0,xw,a.y1,HP.stud,gaps);
 }
 /* The outer walls: the front door into the lobby, the back door in the kitchen's north wall, a side door at the end of
    the corridor in some; windows in the rooms. */
 const southGaps       =[],northGaps=[],westGaps       =[],eastGaps       =[];
 const win     =(list     ,q     ,axis     ,at     ,w     ,bath     )=>{const sill=bath?HP.window.bathSill:HP.window.sill;list.push([at,w,{sill,head:HP.window.head}]);
  windows.push(axis==='h'?{axis,x:at,y:list===southGaps?y1:y0,w,room:q.id,sill,head:HP.window.head,c:list===southGaps?y1:y0,at}:
   {axis,x:list===westGaps?x0:x1,y:at,w,room:q.id,sill,head:HP.window.head,c:list===westGaps?x0:x1,at});};
 const front=door('h',Math.round((lobby.x0+lobby.x1)/2),y1,HP.door.outer,lobby.id,-1,true,'front door');southGaps.push([front.x,HP.door.outer,null,true]);
 const back=door('h',kEastOf(kitchen,x0,x1)?doorAlong(kitchen.x0,kitchen.x1,HP.door.outer,r,.25):doorAlong(kitchen.x0,kitchen.x1,HP.door.outer,r,.75),
  y0,HP.door.outer,kitchen.id,-1,true,'back door');northGaps.push([back.x,HP.door.outer,null,true]);
 let side=null;
 if(pl.sideDoor){const sx=pl.sideEast?x1:x0;side=door('v',sx,Math.round((yA+yB)/2),HP.door.outer,corr.id,-1,true,'side door');(pl.sideEast?eastGaps:westGaps).push([side.y,HP.door.outer,null,true]);}
 const spaced=(gaps     ,at     ,w     )=>gaps.every((g     )=>Math.abs(g[0]-at)>g[1]/2+w/2+.35);
 for(const q of S_){if(q===lobby)continue;
  const span=q.x1-q.x0,n=span>4.6?2:1,w=q.use==='living'?1.6:q.use==='study'?1.1:1.3;
  for(let k=0;k<n;k++){const at=Math.round((q.x0+span*(k+1)/(n+1))*20)/20;if(spaced(southGaps,at,w))win(southGaps,q,'h',at,w,false);}}
 /* the lobby's own small window beside the front door, where there is room for one */
 {const at=Math.round((front.x+(lobby.x1-front.x)*.62)*20)/20;if(lobby.x1-lobby.x0>2.3&&spaced(southGaps,at,.5))win(southGaps,lobby,'h',at,.5,false);}
 for(const q of N_){
  const bath=q.use==='bath',w=bath?.6:q.use==='utility'?.8:1.2,at=bath?(q.x0+q.x1)/2:Math.round((q.x0+(q.x1-q.x0)*(q===kitchen?.5:.5))*20)/20;
  let p=at;if(!spaced(northGaps,p,w))p=q===kitchen?(back.x>(q.x0+q.x1)/2?q.x0+.6+w/2:q.x1-.6-w/2):p;
  if(spaced(northGaps,p,w)&&p-w/2>q.x0+.3&&p+w/2<q.x1-.3)win(northGaps,q,'h',p,w,bath);}
 /* the end rooms' end walls */
 for(const [q,list,axis] of [[S_[0],westGaps,'v'],[N_[0],westGaps,'v'],[S_[S_.length-1],eastGaps,'v'],[N_[N_.length-1],eastGaps,'v']]       ){
  if(q.use==='bath'||q.use==='utility'||r()<.35)continue;
  const at=Math.round((q.y0+q.y1)/2*20)/20;if(spaced(list,at,1.1))win(list,q,axis,at,1.1,false);
 }
 /* the corridor's end without a door gets a window */
 {const list       =pl.sideDoor&&pl.sideEast?westGaps:eastGaps;const at=(yA+yB)/2;if(spaced(list,at,.9))win(list,corr,'v',at,.9,false);}
 wall(x0,y1,x1,y1,HP.outer,southGaps);
 wall(x0,y0,x1,y0,HP.outer,northGaps);
 wall(x0,y0,x0,y1,HP.outer,westGaps);
 wall(x1,y0,x1,y1,HP.outer,eastGaps);
 b.rooms=rooms;b.doors=doors;b.windows=windows;
 b.front=front;b.back=back;b.side=side;b.plan=pl;
 b.look=houseLook(pl);
 this.furnishStronghold(b,r);
 return b;
};
function kEastOf(k     ,x0     ,x1     ){return k.x0>x0+(x1-x0)/2;}
/* (Pristan 7.10) What the house looks like, for the drawing alone (b.look: box-geom.js BG.lookOf; the battle never reads
   it): its brick rendered and painted, or left bare, on a dark plinth; a roof gabled along its length (hipped on a few) in
   tiles (sheet on a few), with its chimney. All from the plan's seed by a hash, never from the plan's stream, so the
   house has the same rooms, doors and furniture with the look or without it, and the same seed is the same house to
   look at too. The Stronghold watches its house cut down to the waist (gl-world.js, sim.stronghold), so there the roof is
   seen only from a man's eyes; elsewhere it lifts away when our side knows men are inside. Proportions EST. */
function lookHash(a     ,b     ){let h=Math.imul((a|0)^0x27d4eb2d,0x165667b1)^Math.imul((b|0)+0x3c6ef372,0x85ebca77);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296;}
function houseLook(pl     ){
 const h=(k     )=>lookHash(pl.seed,k);
 return{finish:h(1)<.6?'render':'brick',windows:'punched',ground:'plinth',pipes:true,seed:(pl.seed^0x40a5e)|0,
  roof:{kind:h(2)<.8?'gable':'hip',material:h(3)<.78?'tile':'sheet',pitch:Math.round(32+10*h(4)),ridge:pl.W>=pl.D?'x':'y',clutter:'house'}};
}

/* ---- furniture ----------------------------------------------------------------------------------------------------- */

/* What each kind of room has in it, against which wall, in metres: w along the wall, d out from it, h. The heights are a
   room's real ones, which is what decides whether a man is behind it kneeling or standing (a sofa hides a man lying, a
   counter a man kneeling, a wardrobe a man standing). */
const FURNITURE     ={
 living:[['sofa',2,.9,.85],['armchair',.9,.9,.9],['low table',1.1,.6,.45],['cabinet',1.6,.45,.6]],
 dining:[['table',1.8,.9,.75,'middle'],['sideboard',1.4,.45,.9]],
 bedroom:[['bed',2,1.45,.55,'head'],['wardrobe',1.1,.6,2],['chest',.8,.45,.8]],
 kitchen:[['counter',2.6,.62,.92],['counter',1.6,.62,.92],['table',1.2,.8,.75,'middle']],
 bath:[['bath',1.7,.72,.58]],
 study:[['desk',1.4,.7,.75],['bookcase',1.2,.35,1.9]],
 utility:[['washer',.6,.6,.85],['shelves',.9,.4,1.8]],
 lobby:[['coat stand',.5,.35,1.7]],
 corridor:[]
};
P.furnishStronghold=function(b     ,r     ){
 const sim=this,placed       =[],keep       =[];
 for(const d of b.doors){
  /* the floor in front of every door, either side, is kept clear: it is where everybody goes through */
  const along=d.w/2+.35,out=1.05;
  keep.push(d.axis==='h'?{x0:d.x-along,x1:d.x+along,y0:d.y-out,y1:d.y+out}:{x0:d.x-out,x1:d.x+out,y0:d.y-along,y1:d.y+along});
  /* ...and a lane from it to the middle of each room it opens on: a wardrobe and a chest either side just inside a
     bedroom door shut the room off from the walking grid (the test's villa, seed 3) */
  for(const id of d.rooms){const q=b.rooms.find((r     )=>r.id===id);if(!q||q.kind==='corridor')continue;
   if(d.axis==='h')keep.push({x0:d.x-along,x1:d.x+along,y0:Math.min(d.y,q.cy)-.3,y1:Math.max(d.y,q.cy)+.3});
   else keep.push({x0:Math.min(d.x,q.cx)-.3,x1:Math.max(d.x,q.cx)+.3,y0:d.y-along,y1:d.y+along});}
 }
 const free     =(a     )=>!keep.some(k=>a.x0<k.x1&&a.x1>k.x0&&a.y0<k.y1&&a.y1>k.y0)&&!placed.some(k=>a.x0<k.x1+.45&&a.x1>k.x0-.45&&a.y0<k.y1+.45&&a.y1>k.y0-.45);
 for(const q of b.rooms){
  const list=FURNITURE[q.use]||[];
  for(const [name,w,d,h,how] of list){
   let done=false;
   for(let tries=0;tries<24&&!done;tries++){
    let a;
    if(how==='middle'){
     const cx=q.x0+.9+w/2+r()*Math.max(0,q.x1-q.x0-1.8-w),cy=q.y0+.9+d/2+r()*Math.max(0,q.y1-q.y0-1.8-d);
     a={x0:cx-w/2,x1:cx+w/2,y0:cy-d/2,y1:cy+d/2};
    }else{
     /* against one of the room's walls, chosen by the stream; long things along the longer walls */
     const side=Math.floor(r()*4),inset=.2;
     const horiz=side<2,len=horiz?q.x1-q.x0:q.y1-q.y0;
     if(w>len-.6)continue;
     const t=(len-w-.6)*r()+.3+w/2;
     if(horiz){const cy=side===0?q.y0+inset+d/2:q.y1-inset-d/2;a={x0:q.x0+t-w/2,x1:q.x0+t+w/2,y0:cy-d/2,y1:cy+d/2};}
     else{const cx=side===2?q.x0+inset+d/2:q.x1-inset-d/2;a={x0:cx-d/2,x1:cx+d/2,y0:q.y0+t-w/2,y1:q.y0+t+w/2};}
    }
    if(a.x0<q.x0+.15||a.x1>q.x1-.15||a.y0<q.y0+.15||a.y1>q.y1-.15||!free(a))continue;
    const o=sim.object((a.x0+a.x1)/2,(a.y0+a.y1)/2,a.x1-a.x0,a.y1-a.y0,h,name==='bath'||name==='washer'?'steel':'wood',name==='bath'?260:name==='wardrobe'||name==='bookcase'?90:60);
    o.building=b.id;o.furniture=name;o.room=q.id;placed.push(a);done=true;
   }
  }
 }
};

/* ---- the ground round it ------------------------------------------------------------------------------------------- */

/* The plot: a front garden on the street with a low wall and a gate, a car on the drive, a side passage, a back garden
   behind a board fence with a shed in it. Returns the places the match uses: the gate, the drive, the shed's corner. */
P.buildStrongholdYard=function(b     ,map     ){
 const sim=this,x0=b.x-b.w/2,x1=b.x+b.w/2,y0=b.y-b.d/2,y1=b.y+b.d/2,r=stream((b.plan.draw^0x9a1d)>>>0);
 const low={material:'brick',t:.25,h:.95,hp:180},fence={material:'wood',t:.1,h:1.8,hp:45};
 /* (Pristan 7.10) the board fence is drawn as one (box-geom.js 'fence': posts, a rail, the boards), inside its box */
 const run=(xa     ,ya     ,xb     ,yb     ,spec     ,gaps     )=>{
  const horizontal=Math.abs(xb-xa)>=Math.abs(yb-ya),from=horizontal?Math.min(xa,xb):Math.min(ya,yb),to=horizontal?Math.max(xa,xb):Math.max(ya,yb);
  let c=from;for(const [g,w] of (gaps||[]).slice().sort((a     ,e     )=>a[0]-e[0])){const a=g-w/2;if(a-c>.1){const o=horizontal?sim.object((c+a)/2,ya,a-c,spec.t,spec.h,spec.material,spec.hp):sim.object(xa,(c+a)/2,spec.t,a-c,spec.h,spec.material,spec.hp);o.yard=true;if(spec===fence)o.shape='fence';}c=g+w/2;}
  if(to-c>.1){const o=horizontal?sim.object((c+to)/2,ya,to-c,spec.t,spec.h,spec.material,spec.hp):sim.object(xa,(c+to)/2,spec.t,to-c,spec.h,spec.material,spec.hp);o.yard=true;if(spec===fence)o.shape='fence';}
 };
 const front=y1+5.5,backY=Math.max(2,y0-6.5),px0=Math.max(1.5,x0-3.5),px1=Math.min(map.w-1.5,x1+3.5);
 const gate=b.front.x,driveEast=r()<.5,driveX=driveEast?x1+1.7:x0-1.7;
 /* the front wall on the street, the gate in it on the path, and the drive's opening */
 run(px0,front,px1,front,low,[[gate,1.2],[driveX,2.8]]);
 /* the back fence across the bottom of the garden and down both sides of it, with a gate onto the back lane */
 const laneGate=b.back.x+(r()-.5)*4;
 run(px0,backY,px1,backY,fence,[[clamp(laneGate,px0+1.5,px1-1.5),1]]);
 run(px0,backY,px0,y0+b.d*.35,fence,[]);
 run(px1,backY,px1,y0+b.d*.35,fence,[]);
 /* the car on the drive, nose to the house: steel to its waist, glass above (as a box: the body only) */
 const car=sim.object(driveX,y1+2.6,1.8,4.3,1.45,'steel',420);car.yard=true;car.furniture='car';
 /* the shed, in a back corner of the garden */
 const shedX=driveEast?px0+1.9:px1-1.9,shed=sim.object(shedX,backY+1.7,2.4,2,2.2,'wood',120);shed.yard=true;shed.furniture='shed';
 /* the bins by the side of the house, and a low hedge along the front path */
 const bins=sim.object(driveEast?x0-.9:x1+.9,y1-1.4,.7,1.5,1.15,'steel',80);bins.yard=true;bins.furniture='bins';
 const hedge=sim.object(gate+(driveEast?-2.6:2.6),y1+3.2,3.2,.7,1.1,'wood',50);hedge.yard=true;hedge.furniture='hedge';
 /* the street */
 this.roads=this.roads||[];
 this.roads.push({points:[[1,front+2.4],[map.w-1,front+2.4]],width:5.2});
 return{gate:{x:gate,y:front},drive:{x:driveX,y:y1+2.6},car,shed:{x:shedX,y:backY+1.7},bins:{x:bins.x,y:bins.y},hedge:{x:hedge.x,y:hedge.y},
  street:{x:gate,y:front+2.4},lane:{x:clamp(laneGate,px0+1.5,px1-1.5),y:backY}};
};
})();
