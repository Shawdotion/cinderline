/* GENERATED from src/river-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Over the river 7.4 — drawing the airfield, the helicopters and the fires. Read-only: nothing in this file changes any
   state of the battle.

   THE GROUND. Painted into the district texture under everything else: the fields as a patchwork of plough, stubble and
   winter grass; the airfield's mown grass inside its fence; the runway's asphalt with its centre line, edge lines,
   threshold bars and numbers; the taxiway with its yellow line; the apron as concrete slabs with their joints, the yellow
   lead-in line and stand number to each parked aircraft, the craters of a week's shelling; the car park's bays. (Pristan
   7.10) With the look on, what each part of it is made of as well, into the ground's kinds (ground-kind.js), for the
   terrain's shader to draw at its own size: plough and meadow under the fields, cut grass inside the fence and over the
   town's yards and the verges, the woods' floor, reeds along the river, asphalt on the runway, the taxiway, the roads
   and the car park, the airfield's 7.5 m slabs on the apron (their painted joints laid on the shader's, every 7.5 m from
   the map's corner), gravel in the fuel farm, earth, a parade ground and the vehicle park's slabs in the barracks, and a
   floor in each building; and the grass of the town's courts and gardens in the colours too. The roads' centre lines,
   their kerbs and the car park's bays are then dress-fx.js's, crisp (from the roads' records and airfield.js's), and
   are not painted here as well. With the look off, the ground is painted as it was.

   THE HELICOPTERS. Built from the shapes they are (a lofted fuselage, the engine housings over the cabin, the tail boom
   tapering to the fin, the stub pylons and the fuel tanks along the sides; the Ka-52's two rotors one over the other and
   its stub wings with their rocket pods), in their colours, at the height and attitude the battle flies them, the rotor a
   blurred disc with its blades turning at the speed the battle turns them. A burning one trails smoke; a wreck is dark.

   THE FIRES. A fuel fire's smoke is in the smoke field (smoke.ts) up to the eight metres the field holds; above that it is
   drawn here as the column it is in the clip — black, billowing, leaning with the wind, a hundred metres high and more.

   PRISTAN 7.10. The aircraft are drawn in any battle that has them (the airfield's ground is still painted only on the
   airfield). The fast ropes from their bars to the ground, the hoist's cable to its hook, the penetrator or the litter on
   it, and the men on them at the height the battle has them over the ground under them, hanging on by their hands; the
   ropes left lying where they were dropped; a ditched aircraft turning over in the water as the battle turns it; and what
   floats out of it, on the water where it has drifted. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof rebuildDistrict!=='function')return;
const G=()=>window.CinderGL&&window.CinderGL.active&&window.CinderGL.api?window.CinderGL.api:null;
/* a colour made each frame (an alpha that fades): packed directly, never through the named-colour cache */
const RGBA=(r     ,g     ,b     ,a     )=>window.CinderGLCore.rgba(r,g,b,a);
/* the airfield's ground, under Over the river and under Lift after lift (7.5), which is fought on it, and the three
   trades' missions (7.6) */
const on=()=>typeof sim!=='undefined'&&sim&&(sim.scenario==='river'||sim.scenario==='lift'||sim.scenario==='trades')&&sim.riverPlace;
/* (Pristan 7.10) the aircraft, and what hangs from them and floats from them, in any battle with aircraft */
const air=()=>typeof sim!=='undefined'&&!!sim&&(on()||!!(sim.rotors&&sim.rotors.length));
/* (On the scope, S3) a battle with jets in it and no helicopter (Hot metal's passes, the airfield's own): what the battle
   already has of them that is drawn here, their flares and the thin smoke each leaves as it falls, and the column of a
   crashed jet's burning fuel (airframe.ts crash lights a 'fuelFire'). Until now all of it was drawn only where a
   helicopter flew, so the flares a jet put out over the battle burned unseen. (A missile's flame and trail, and the
   launcher on a man's shoulder, are left as they were: this edition does not touch them.) */
const jets=()=>typeof sim!=='undefined'&&!!sim&&!air()&&!!((sim.aircraft&&sim.aircraft.length)||(sim.airWrecks&&sim.airWrecks.length)
 ||(sim.heat&&sim.heat.decoys&&sim.heat.decoys.length)||(sim.fires&&sim.fires.some((f     )=>f.smokeKind==='fuelFire'&&f.intensity>.05))
 /* (Brought down 7.363) or a transport on fire over the drop */
 ||(sim.airborne&&sim.airborne.aircraft&&sim.airborne.aircraft.some((a     )=>a.look&&a.look.fires&&a.look.fires.length)));

/* ---- the ground --------------------------------------------------------------------------------------------------- */

const previousDistrict=rebuildDistrict;
rebuildDistrict=function(){
 previousDistrict();
 if(!on()||typeof districtTexture==='undefined')return;
 const c=districtTexture.getContext('2d'),sx=2048/sim.map.w,sy=1536/sim.map.h,PL=S().riverPlace;
 let seed=((sim.operationSeed|0)^0x71e7)>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const R=(x0     ,y0     ,x1     ,y1     ,col     )=>{c.fillStyle=col;c.fillRect(x0*sx,y0*sy,(x1-x0)*sx,(y1-y0)*sy);};
 /* (Pristan 7.10) the ground's kinds, painted with the colours when the look wants them (ground-kind.js cleared them
    before this was called) */
 const GK=window.CinderGroundKind&&CinderGroundKind.on?CinderGroundKind:null;
 /* and where the dressing draws the field's lines crisp (dress-fx.js: the roads' centre lines, the car park's bays from
    airfield.js's records), they are not painted here as well */
 const crisp=!!GK&&S().lookModel&&S().lookModel.dress!==false;
 /* fields: strips and blocks, each its own ploughing or growth, with the furrows on the plough */
 const fields=['#6d5c47','#7a6a52','#76744f','#6b7349','#82775a','#5f6845','#887d60'],rows=[];
 for(let y=0;y<sim.map.h;y+=90+Math.floor(rand()*70)){
  const h=90+Math.floor(rand()*70);rows.push([y,h]);
  for(let x=0;x<sim.map.w;){
   const w=120+Math.floor(rand()*260),col=fields[Math.floor(rand()*fields.length)];
   R(x,y,x+w,y+h,col);
   if(GK)GK.rect(x,y,x+w,y+h,col==='#6d5c47'||col==='#7a6a52'?'plough':'meadow');
   if(col==='#6d5c47'||col==='#7a6a52'){c.strokeStyle='#5e4f3c55';c.lineWidth=1;for(let k=y+3;k<y+h;k+=3.5){c.beginPath();c.moveTo(x*sx,k*sy);c.lineTo((x+w)*sx,k*sy);c.stroke();}}
   c.strokeStyle='#4f4a3a66';c.lineWidth=1.2;c.strokeRect(x*sx,y*sy,w*sx,h*sy);
   x+=w;
  }
 }
 /* (Pristan 7.10, with the look) a row of fields is as deep as its own draw, and the next row starts a draw of its own
    later, so between two rows lay strips of the bare map, pale as a gravel bed from the tactical camera: they are the
    land between the fields, a grass margin with the farm track down it (EST, as a kolkhoz's fields are divided) */
 if(GK)for(let i=0;i<rows.length;i++){
  const top=rows[i][0]+rows[i][1],next=i+1<rows.length?rows[i+1][0]:sim.map.h;if(!(next>top+.5))continue;
  R(0,top,sim.map.w,next,'#71704e');GK.rect(0,top,sim.map.w,next,'meadow');
  if(next-top>6){const m=(top+next)/2;R(0,m-1.7,sim.map.w,m+1.7,'#7a6d58');R(0,m-1.2,sim.map.w,m-.7,'#6b5f4d');R(0,m+.7,sim.map.w,m+1.2,'#6b5f4d');GK.rect(0,m-1.7,sim.map.w,m+1.7,'earth');}
 }
 /* the airfield's grass, inside the fence */
 R(200,360,1800,800,'#7b8156');
 for(let i=0;i<9000;i++){c.fillStyle=i%2?'#868b5f':'#6f7650';c.fillRect((200+rand()*1600)*sx,(360+rand()*440)*sy,1+rand()*3,1+rand()*2);}
 /* the groves' ground and the town's yards, as the base painted them, over the fields again */
 for(const z of sim.zones||[]){if(z.type!=='grove')continue;c.fillStyle='#4f5a3f';c.beginPath();c.ellipse(z.x*sx,z.y*sy,z.r*sx,z.r*sy,0,0,7);c.fill();}
 /* the town's ground: with the look, its plan (airfield.js townPlan: lawns, walks, gardens, drives, courts, paths, lots);
    without it, trodden earth as it was */
 const TP=GK&&S().riverTown;
 if(TP){paintTown(c,sx,sy,TP,S().riverTownLots(sim),null);
  /* the barracks' trodden ground, its parade ground and its vehicle park, and the lock-ups' gravel, as their kinds are */
  const B=PL.barracks;R(B.x0,B.y0,B.x1,B.y1,'#7a7464');R(B.x0+20,B.y0+44,B.x0+90,B.y0+70,'#5e5f5b');R(B.x0+110,B.y0+10,B.x1-8,B.y1-10,'#8b8b85');
  R(656,1103,688,1112,'#857e70');}
 else R(100,980,860,1470,'#7d776a');
 /* the runway: asphalt, edge lines, the centre line's dashes, the threshold bars and the numbers at each end */
 const Rw=PL.runway,y0=Rw.y-Rw.w/2,y1=Rw.y+Rw.w/2;
 R(Rw.x0,y0,Rw.x1,y1,'#4b4e50');
 for(let i=0;i<5000;i++){c.fillStyle=i%3?'#535659':'#44474a';c.fillRect((Rw.x0+rand()*(Rw.x1-Rw.x0))*sx,(y0+rand()*Rw.w)*sy,1+rand()*4,1);}
 R(Rw.x0,y0+.6,Rw.x1,y0+1.5,'#d9d9d2');R(Rw.x0,y1-1.5,Rw.x1,y1-.6,'#d9d9d2');
 for(let x=Rw.x0+60;x<Rw.x1-60;x+=50)R(x,Rw.y-.6,x+30,Rw.y+.6,'#e4e4dc');
 for(const end of [Rw.x0+6,Rw.x1-36])for(let k=0;k<8;k++){const yy=y0+3+k*(Rw.w-6)/8;R(end,yy,end+30,yy+2.4,'#e4e4dc');}
 c.save();c.fillStyle='#e4e4dc';c.font='bold '+Math.round(16*sx)+'px Arial';c.textAlign='center';c.textBaseline='middle';
 c.translate((Rw.x0+60)*sx,Rw.y*sy);c.rotate(Math.PI/2);c.fillText('09',0,0);c.restore();
 c.save();c.fillStyle='#e4e4dc';c.font='bold '+Math.round(16*sx)+'px Arial';c.textAlign='center';c.textBaseline='middle';
 c.translate((Rw.x1-60)*sx,Rw.y*sy);c.rotate(-Math.PI/2);c.fillText('27',0,0);c.restore();
 /* the taxiway and its links, with the yellow line */
 const Tw=PL.taxiway;R(Tw.x0,Tw.y-Tw.w/2,Tw.x1,Tw.y+Tw.w/2,'#55585a');R(Tw.x0,Tw.y-.4,Tw.x1,Tw.y+.4,'#c9a83a');
 for(const x of Tw.links){R(x-11,y1,x+11,Tw.y,'#55585a');R(x-.4,y1,x+.4,Tw.y,'#c9a83a');}
 /* the apron: concrete in slabs, the joints, the lead-in lines and stand numbers, the oil and the scorch */
 const Ap=PL.apron;R(Ap.x0,Ap.y0,Ap.x1,Ap.y1,'#8d8f8b');
 for(let i=0;i<7000;i++){c.fillStyle=i%2?'#959793':'#878985';c.fillRect((Ap.x0+rand()*(Ap.x1-Ap.x0))*sx,(Ap.y0+rand()*(Ap.y1-Ap.y0))*sy,1+rand()*3,1+rand()*3);}
 c.strokeStyle='#7a7c78';c.lineWidth=.8;
 /* (with the kinds, the joints where the shader lays the slabs: every 7.5 m from the map's corner) */
 const jx=GK?Math.ceil(Ap.x0/7.5)*7.5:Ap.x0,jy=GK?Math.ceil(Ap.y0/7.5)*7.5:Ap.y0;
 for(let x=jx;x<=Ap.x1;x+=7.5){c.beginPath();c.moveTo(x*sx,Ap.y0*sy);c.lineTo(x*sx,Ap.y1*sy);c.stroke();}
 for(let y=jy;y<=Ap.y1;y+=7.5){c.beginPath();c.moveTo(Ap.x0*sx,y*sy);c.lineTo(Ap.x1*sx,y*sy);c.stroke();}
 R(Ap.x0,Ap.y0+46,Ap.x1,Ap.y0+46.8,'#c9a83a');
 c.fillStyle='#c9a83a';c.font=Math.round(6*sx)+'px Arial';c.textAlign='center';
 for(const [i,a] of PL.parked.entries()){const x=a[0];R(x-.4,Ap.y0+46,x+.4,PL.parkedY+20,'#c9a83a');c.fillText(String(i+11),x*sx,(PL.parkedY+28)*sy);}
 for(let k=0;k<26;k++){const x=Ap.x0+rand()*(Ap.x1-Ap.x0),y=Ap.y0+rand()*(Ap.y1-Ap.y0),r=1.5+rand()*3;
  c.fillStyle='#3d3b3688';c.beginPath();c.ellipse(x*sx,y*sy,r*1.8*sx,r*1.8*sy,0,0,7);c.fill();c.fillStyle='#2a2926cc';c.beginPath();c.ellipse(x*sx,y*sy,r*sx,r*sy,0,0,7);c.fill();}
 for(let k=0;k<40;k++){const x=Ap.x0+rand()*(Ap.x1-Ap.x0),y=Ap.y0+rand()*(Ap.y1-Ap.y0);c.fillStyle='#5e5b5244';c.beginPath();c.ellipse(x*sx,y*sy,(2+rand()*5)*sx,(1+rand()*3)*sy,rand()*3,0,7);c.fill();}
 /* the fuel farm's bund floor, the tower's and the terminal's forecourt */
 const F=PL.fuel;R(F.x0,F.y0,F.x1,F.y1,'#857f6d');
 R(PL.terminal.x0-20,PL.terminal.y1,PL.terminal.x1+20,PL.terminal.y1+16,'#8b8c87');
 /* (Pristan 7.10, with the look) the mall's plot between its roads kept as grass, not the furrows of the field it was
    built on */
 if(GK){R(874,816.5,1131,1041.5,'#727451');GK.rect(874,816.5,1131,1041.5,'meadow');}
 /* the car park: asphalt, its bays, the lane in */
 const C=PL.carPark;R(C.x0,C.y0,C.x1,C.y1,'#5a5c5d');c.strokeStyle='#d6d6cf';c.lineWidth=.9;
 if(!crisp)for(let row=0;row<4;row++){const yy=C.y0+8+row*15;for(let x=C.x0+2.5;x<=C.x1;x+=7.4/2.6*2.6){c.beginPath();c.moveTo(x*sx,(yy-3)*sy);c.lineTo(x*sx,(yy+(row%2?6:-6)+3)*sy);c.stroke();}}
 /* the perimeter fence, as a line, and the gaps the shelling made in it */
 c.strokeStyle='#9a9e9a';c.lineWidth=1;c.setLineDash([5,2]);c.strokeRect(200*sx,360*sy,1600*sx,440*sy);c.setLineDash([]);
 /* the mall's own ground: the service yard behind it */
 R(PL.mall.x,PL.mall.y+120,PL.mall.x+200,PL.mall.y+145,'#6a6b68');
 /* the roads again, over all of it (with the kinds, their centre lines are dress-fx.js's, crisp, where a road has them) */
 for(const road of sim.roads){const [a,b]=road.points;c.strokeStyle='#5d5d58';c.lineWidth=road.width*sx;c.beginPath();c.moveTo(a[0]*sx,a[1]*sy);c.lineTo(b[0]*sx,b[1]*sy);c.stroke();
  if(crisp)continue;
  c.strokeStyle='#d8d4c066';c.lineWidth=.8;c.setLineDash([8,10]);c.beginPath();c.moveTo(a[0]*sx,a[1]*sy);c.lineTo(b[0]*sx,b[1]*sy);c.stroke();c.setLineDash([]);}
 /* the buildings' footprints, as the base painted them */
 for(const b of sim.buildings){c.fillStyle=b.material==='concrete'?'#8f918d':'#8a7d70';c.fillRect((b.x-b.w/2)*sx,(b.y-b.d/2)*sy,b.w*sx,b.d*sy);}
 if(GK)paintKinds(GK,PL);
};
/* What the ground is made of (Pristan 7.10; ground-kind.js), over the fields painted above: the large areas first, then
   the river's banks and the country road's verges, then the made ground, the roads (their pavements, then their
   carriageways), and each building's floor last, for whoever looks in when its roof is lifted. The kinds are EST: what
   such ground is in the Line's provinces. */
const FLOOR     ={house:'deck',barracks:'deck',mall:'flags',terminal:'flags',tower:'flags',hangar:'slabs',flats:'slabs'};
function paintKinds(K     ,PL     ){
 const R=(x0     ,y0     ,x1     ,y1     ,k     )=>K.rect(x0,y0,x1,y1,k);
 /* the airfield's mown grass inside its fence, the woods' floor; the town's yards trodden to earth, with grass left in the
    blocks' courts and round the houses */
 R(200,360,1800,800,'grass');
 for(const z of sim.zones||[])if(z.type==='grove')K.disc(z.x,z.y,z.r,'forest');
 const TP=S().riverTown;
 if(TP)paintTown(null,0,0,TP,S().riverTownLots(sim),K);else R(100,980,860,1470,'earth');
 /* the river: reeds along its banks, and under the water nothing (the water is drawn over its bed) */
 if(PL.river){K.line(PL.river.points,PL.river.width+18,'reeds');K.line(PL.river.points,PL.river.width-2,'none');}
 /* a country road's verges, cut grass, before what is made beside them */
 for(const rd of sim.roads)if(rd.kerb===false)K.line(rd.points,rd.width+6,'grass');
 /* the runway, the taxiway and its links; the apron's slabs; the fuel farm's floor; the forecourt, the car park and the
    mall's yard */
 const Rw=PL.runway,Tw=PL.taxiway,Ap=PL.apron,F=PL.fuel,T=PL.terminal,C=PL.carPark,M=PL.mall;
 R(Rw.x0,Rw.y-Rw.w/2,Rw.x1,Rw.y+Rw.w/2,'asphalt');R(Tw.x0,Tw.y-Tw.w/2,Tw.x1,Tw.y+Tw.w/2,'asphalt');
 for(const x of Tw.links)R(x-11,Rw.y+Rw.w/2,x+11,Tw.y,'asphalt');
 R(Ap.x0,Ap.y0,Ap.x1,Ap.y1,'airfield');R(F.x0,F.y0,F.x1,F.y1,'gravel');
 R(T.x0-20,T.y1,T.x1+20,T.y1+16,'asphalt');R(C.x0,C.y0,C.x1,C.y1,'asphalt');R(M.x,M.y+120,M.x+200,M.y+145,'asphalt');
 /* the town: the lock-ups' gravel, the barracks' trodden ground with its parade ground between the blocks and the vehicle
    park's slabs (the rest of the town's ground is its plan's, above) */
 if(!TP)for(const [x,y] of PL.blocks)R(x-4,y+PL.blockD,x+PL.blockW+4,y+PL.blockD+6,'asphalt');
 R(656,1103,688,1112,'gravel');
 const B=PL.barracks;R(B.x0,B.y0,B.x1,B.y1,'earth');R(B.x0+20,B.y0+44,B.x0+90,B.y0+70,'asphalt');R(B.x0+110,B.y0+10,B.x1-8,B.y1-10,'slabs');
 K.roads(sim.roads);
 for(const b of sim.buildings)R(b.x-b.w/2,b.y-b.d/2,b.x+b.w/2,b.y+b.d/2,FLOOR[b.kind]||'slabs');
 K.active=true;
}
/* The town's ground by its plan (Pristan 7.10; airfield.js townPlan and townLots), in the colours (c, the district
   texture's 2D context, sx and sy its texels a metre) or in the kinds (K, ground-kind.js), from one list so the two
   agree: the lawn with its worn and yellowed patches and the groves' floor first, the trodden paths over the grass,
   then what is made (walks, aprons, gardens, drives, the courts' sand, the pitch's earth, the lanes), then the houses'
   lots (the yard's grass, the plot dug in its beds, the path from the gate to the door). The patches come from a little
   stream of the plan's own, so the rest of the field's picture is drawn as it was; a path is laid soft at its edges, as
   a trodden one is, in the colours (the kinds are a texel each, in or out). */
function paintTown(c     ,sx     ,sy     ,TP     ,lots     ,K     ){
 const TC=TP.colours;let s=0x7a11d;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 const fill=(x0     ,y0     ,x1     ,y1     ,col     )=>{c.fillStyle=col;c.fillRect(x0*sx,y0*sy,(x1-x0)*sx,(y1-y0)*sy);};
 const blob=(x     ,y     ,rx     ,ry     ,a     ,col     )=>{c.fillStyle=col;c.beginPath();c.ellipse(x*sx,y*sy,rx*sx,ry*sy,a,0,7);c.fill();};
 const stroke=(pts     ,w     ,col     ,soft     )=>{c.save();c.scale(sx,sy);c.lineCap='round';c.lineJoin='round';
  const go=(ww     ,cc     )=>{c.strokeStyle=cc;c.lineWidth=ww;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.stroke();};
  if(soft){go(w*1.8,col+'50');go(w*1.15,col+'b0');go(w*.6,col);}else go(w,col);c.restore();};
 const box=TP.box,inBox=(z     )=>z.x>box.x0&&z.x<box.x1&&z.y>box.y0&&z.y<box.y1;
 for(const it of TP.paint){
  if(it.t==='lawn'){
   if(c){fill(it.x0,it.y0,it.x1,it.y1,TC.lawn);
    /* last year's grass, straw and olive in patches, with the first green coming through and the bare places worn */
    for(let i=0;i<2600;i++){const x=it.x0+rnd()*(it.x1-it.x0),y=it.y0+rnd()*(it.y1-it.y0),r=1.5+rnd()*7,k=rnd();
     blob(x,y,r,r*(.45+rnd()*.6),rnd()*3,k<.3?'#857c5699':k<.55?'#66694899':k<.75?'#7d74607f':k<.9?'#6b754a8c':'#8a825f80');}}
   if(K)K.rect(it.x0,it.y0,it.x1,it.y1,'meadow');
   /* the groves in the town keep their floor of leaves under the trees */
   for(const z of sim.zones||[])if(z.type==='grove'&&inBox(z)){if(c)blob(z.x,z.y,z.r,z.r,0,'#56603f');if(K)K.disc(z.x,z.y,z.r,'forest');}
  }else if(it.t==='patch'){
   /* soft patches in the colours alone (the last snow, the mud on a verge): the kind under them stays the grass's */
   if(c)for(let i=0;i<it.n;i++){const x=it.x0+rnd()*(it.x1-it.x0),y=it.y0+rnd()*(it.y1-it.y0),r=it.r0+rnd()*(it.r1-it.r0);
    blob(x,y,r*(1.3+rnd()*1.2),r,(rnd()-.5)*.5,it.c+(i%3?'c8':'90'));}
  }else if(it.t==='r'){if(c)fill(it.x0,it.y0,it.x1,it.y1,it.c);if(K&&it.k)K.rect(it.x0,it.y0,it.x1,it.y1,it.k);}
  else if(it.t==='l'){if(c)stroke(it.pts,it.w,it.c,it.soft);if(K&&it.k)K.line(it.pts,it.soft?it.w*.8:it.w,it.k,{cap:'round'});}
 }
 for(const L of lots||[]){
  const {lot,plot,gate,door}=L,p0=Math.min(gate.y,door.y),p1=Math.max(gate.y,door.y);
  if(c){fill(lot.x0,lot.y0,lot.x1,lot.y1,TC.yard);fill(plot.x0,plot.y0,plot.x1,plot.y1,TC.plot);
   /* the plot dug in beds a metre and a bit across, the paths between them trodden paler */
   for(let x=plot.x0+1.2;x<plot.x1-.3;x+=1.6)fill(x,plot.y0+.4,x+.4,plot.y1-.4,'#6a5a48');
   fill(gate.x-.7,p0,gate.x+.7,p1,TC.gravel);}
  if(K){K.rect(lot.x0,lot.y0,lot.x1,lot.y1,'meadow');K.rect(plot.x0,plot.y0,plot.x1,plot.y1,'plough');K.rect(gate.x-.8,p0,gate.x+.8,p1,'gravel');}
 }
}
const S=()=>CinderSim.Simulation;

/* ---- the helicopters ------------------------------------------------------------------------------------------------ */

/* A mesh in the aircraft's frame (x forward, y starboard, z up from the bottom of the fuselage): triangles with their
   colours, made once a type. Each also carries a point inside the solid it bounds, what it is, and its own outward
   normal (Aboard 7.4.3), so that from inside the aircraft a face the eye is inside of can be left out with one dot
   product, and the glass with it. The normal is the triangle's own, turned outward by that point: the point's offset
   alone, on the cabin's seven-metre slivers, leant a face's normal by as much as 45 degrees along the hull, and the
   skin the eye was inside of was drawn across the cabin and its openings. */
const MESH     ={};
/* (The remodel 7.224) each lofted hull's sections, by type, as its mesh was made from them: what a measure (the gallery's
   hull clip) or a later hit test reads of the hull's shape (hullOf) */
const HULL     ={};
/* (Seen aboard) a section's curve: x = sgn(c)|c|^(2/n) for its power n (a fifth number; none, an ellipse as before) */
const sq=(v     ,e     )=>e?Math.sign(v)*Math.pow(Math.abs(v),e):v;
/* (The remodel 7.224) A section's ring of N points: [x, half-width, z-bottom, z-top, power, z where it is widest, power
   below that, y of its middle]; the last three optional (the middle's height, the same power, on the keel), so every
   section written before draws as it did. Inset d: the same ring d inside. */
function ringOf(s     ,N        ,inset         ){
 const d=inset||0,x=s[0],w=Math.max(.05,s[1]-d),zb=s[2],zt=s[3],zm=s[5]!=null?s[5]:(zb+zt)/2,eT=s[4]?2/s[4]:0,eB=s[6]?2/s[6]:eT,y0=s[7]||0;
 const hT=Math.max(.05,zt-zm-d),hB=Math.max(.05,zm-zb-d),R       =[];
 for(let k=0;k<N;k++){const a=k/N*Math.PI*2,sn=Math.sin(a),up=sn>=0,e=up?eT:eB;R.push([x,y0+sq(Math.cos(a),e)*w,zm+sq(sn,e)*(up?hT:hB)]);}
 return R;
}
/* a section between two, at x: every figure blended (the optional ones from their own defaults) */
function secAt(a     ,b     ,x        ){
 const k=(a[0]-x)/(a[0]-b[0]),L=(p        ,q        )=>p+(q-p)*k,m=(s     )=>s[5]!=null?s[5]:(s[2]+s[3])/2;
 return [x,L(a[1],b[1]),L(a[2],b[2]),L(a[3],b[3]),L(a[4]||2,b[4]||2),L(m(a),m(b)),L(a[6]||a[4]||2,b[6]||b[4]||2),L(a[7]||0,b[7]||0)];
}
function loft(out     ,sections     ,col     ,colBelly     ){
 /* sections: [x, half-width, z-bottom, z-top, power]; eight points round each */
 const ring=(s     )=>{const [x,w,zb,zt]=s,e=s[4]?2/s[4]:0,zm=(zb+zt)/2,hz=(zt-zb)/2;return[0,1,2,3,4,5,6,7].map(k=>{const a=k/8*Math.PI*2;return[x,sq(Math.cos(a),e)*w,zm+sq(Math.sin(a),e)*hz];});};
 const mid=(s     )=>[s[0],0,(s[2]+s[3])/2];
 for(let i=0;i<sections.length-1;i++){
  const A=ring(sections[i]),B=ring(sections[i+1]),m0=mid(sections[i]),m1=mid(sections[i+1]),ref=[(m0[0]+m1[0])/2,0,(m0[2]+m1[2])/2];
  for(let k=0;k<8;k++){const k2=(k+1)%8,c0=k>=4?col:colBelly;out.push([A[k],B[k],B[k2],c0,ref,'skin'],[A[k],B[k2],A[k2],c0,ref,'skin']);}
 }
 const s0=sections[0],s1=sections[sections.length-1],first=ring(s0),last=ring(s1),r0=mid(s0),r1=mid(s1);
 r0[0]-=1;r1[0]+=1;
 for(let k=1;k<7;k++){out.push([first[0],first[k+1],first[k],col,r0,'skin'],[last[0],last[k],last[k+1],col,r1,'skin']);}
}
/* (Seen aboard) A loft with its openings cut, for an aircraft near the eye: rings of sixteen, a section added at each
   opening's edge, and a face whose middle falls in an opening left out; a pane of glazing gets a thin frame inside its
   edges, so the panes read and what is behind them shows (the glass itself is not drawn: from outside, the men inside it
   are what a pane shows). Holes: {x0, x1, z0, z1, side (1 starboard, -1 port, 0 either), glass}. Inside the skin, 4 cm in,
   a lining in the cabin's own paint, facing in: what is seen of the inside through an opening from outside (the cabin's
   square walls, river-cabin.js, stood out through the round skin above and below its windows); from inside, culled. */
/* (part two) `bulks`: where the cabin's after end is closed, a wall across the lining, its face forward (from inside, culled:
   the cabin's own wall is drawn there) */
/* (The remodel 7.224) `opts`: N, the points round each ring (16 unless given); paint {glass, dark}: far off, the openings
   painted on the whole skin (the glazing in glass with its frames, a doorway or a gunner's window dark) where near they
   are cut */
function loftCut(out     ,sections     ,col     ,colBelly     ,holes     ,frameCol     ,lineCol     ,bulks      ,opts      ){
 const N=opts&&opts.N||16,paint=opts&&opts.paint,posts=opts&&opts.posts,tag=opts&&opts.tag,edges=[];for(const H of holes)edges.push(H.x0,H.x1);
 /* (piece two) `posts`: where across the glazing a frame stands (a section added there); without, one at every section */
 if(posts)edges.push(...posts);
 const postAt=(x        )=>!posts||posts.some((p        )=>Math.abs(p-x)<.005);
 const S=[];
 for(let i=0;i<sections.length;i++){
  S.push(sections[i]);if(i===sections.length-1)break;
  const a=sections[i],b=sections[i+1],mids=edges.filter(x=>x<a[0]-1e-6&&x>b[0]+1e-6).sort((p,q)=>q-p);
  let last=null;
  for(const x of mids){if(last!=null&&Math.abs(x-last)<1e-6)continue;last=x;S.push(secAt(a,b,x));}
 }
 const ring=(s     ,inset      )=>ringOf(s,N,inset);
 const mid=(s     )=>[s[0],s[7]||0,(s[2]+s[3])/2];
 const holeAt=(x     ,y     ,z     )=>{for(const H of holes){if(x<H.x0||x>H.x1||z<H.z0||z>H.z1)continue;if(H.side&&Math.sign(y)!==H.side)continue;return H;}return null;};
 /* (From every seat) each face's opening first, so that a pane's frame is drawn where its neighbour is not the same pane */
 const HG=[];
 for(let i=0;i<S.length-1;i++){const A=ring(S[i]),B=ring(S[i+1]),row=[];for(let k=0;k<N;k++){const k2=(k+1)%N,a=A[k],b=B[k],c=B[k2],d=A[k2];row.push(holeAt((a[0]+b[0]+c[0]+d[0])/4,(a[1]+b[1]+c[1]+d[1])/4,(a[2]+b[2]+c[2]+d[2])/4));}HG.push(row);}
 for(let i=0;i<S.length-1;i++){
  const A=ring(S[i]),B=ring(S[i+1]),Ai=ring(S[i],.04),Bi=ring(S[i+1],.04),m0=mid(S[i]),m1=mid(S[i+1]),ref=[(m0[0]+m1[0])/2,0,(m0[2]+m1[2])/2];
  for(let k=0;k<N;k++){
   const k2=(k+1)%N,c0=k>=N/2?col:colBelly,a=A[k],b=B[k],c=B[k2],d=A[k2];
   const cx=(a[0]+b[0]+c[0]+d[0])/4,cy=(a[1]+b[1]+c[1]+d[1])/4,cz=(a[2]+b[2]+c[2]+d[2])/4,H=HG[i][k];
   /* (far off, painted: the doorway dark, the glazing glass, its frames below) */
   if(H&&paint){if(H.glass)out.push([a,b,c,paint.glass,ref,'glass'],[a,c,d,paint.glass,ref,'glass']);else{out.push([a,b,c,paint.dark,ref,'part'],[a,c,d,paint.dark,ref,'part']);continue;}}
   if(!H){
    out.push([a,b,c,c0,ref,'skin'],[a,c,d,c0,ref,'skin']);
    /* (The remodel 7.237) `tag`: each face of the skin and of its lining marked with its place round the ring (k) */
    if(tag){out[out.length-2].k=k;out[out.length-1].k=k;}
    /* the lining, wound the other way: its face turned in (its normal kept outward, so an eye inside culls it) */
    if(lineCol){out.push([Ai[k],Bi[k2],Bi[k],lineCol,ref,'lining'],[Ai[k],Ai[k2],Bi[k2],lineCol,ref,'lining']);if(tag){out[out.length-2].k=k;out[out.length-1].k=k;}}
    continue;
   }
   if(!H.glass)continue;
   /* a bar on an edge where the pane meets the skin or another opening (the neighbour across it not this pane), a post at
      each section inside the glazing (the pillars), and one down the middle of the windscreen's top (the ring's top point,
      y 0); 4 cm wide, inside the pane */
   const top=N/4;
   for(const [p,q,nb,post] of [[a,b,HG[i][(k+N-1)%N],k===top],[b,c,i<S.length-2?HG[i+1][k]:null,postAt(S[i+1][0])],[c,d,HG[i][k2],k2===top],[d,a,i>0?HG[i-1][k]:null,postAt(S[i][0])]]){
    if(nb===H&&!post)continue;
    const mx=(p[0]+q[0])/2-cx,my=(p[1]+q[1])/2-cy,mz=(p[2]+q[2])/2-cz,f=Math.min(.3,.04/Math.max(.05,Math.hypot(mx,my,mz)));
    const pi=[p[0]+(cx-p[0])*f,p[1]+(cy-p[1])*f,p[2]+(cz-p[2])*f],qi=[q[0]+(cx-q[0])*f,q[1]+(cy-q[1])*f,q[2]+(cz-q[2])*f];
    out.push([p,q,qi,frameCol,ref,'frame'],[p,qi,pi,frameCol,ref,'frame']);
   }
  }
 }
 const first=ring(S[0]),last=ring(S[S.length-1]),r0=mid(S[0]),r1=mid(S[S.length-1]);r0[0]-=1;r1[0]+=1;
 for(let k=1;k<N-1;k++){out.push([first[0],first[k+1],first[k],col,r0,'skin'],[last[0],last[k],last[k+1],col,r1,'skin']);}
 for(const x of bulks||[]){
  let i=0;while(i<S.length-2&&S[i+1][0]>x)i++;
  const s=secAt(S[i],S[i+1],x);
  const R=ring(s,.04),c=mid(s),ref=[x+1,0,c[2]];
  for(let j=0;j<N;j++)out.push([c,R[j],R[(j+1)%N],lineCol||col,ref,'bulk']);
 }
}
/* (Seen aboard) The hull's half-width at a height, x along it: the sections either side blended, then the section's own
   curve */
function skinAt(secs     ,x     ,z     ){
 let i=0;while(i<secs.length-2&&secs[i+1][0]>x)i++;
 const a=secs[i],b=secs[i+1],xc=Math.max(Math.min(a[0],b[0]),Math.min(Math.max(a[0],b[0]),x)),s=secAt(a,b,xc);
 /* (The remodel 7.224: above its widest by its own power, below by the power below) */
 const zb=s[2],zt=s[3],zm=s[5],up=z>=zm,h=up?zt-zm:zm-zb,n=up?s[4]:s[6],u=Math.min(1,Math.abs(z-zm)/Math.max(.05,h));
 return s[1]*Math.pow(1-Math.pow(u,n),1/n);
}
/* A panel on the skin's side s (1 starboard), x0 to x1 and z0 to z1, `off` out from it, facing out: a door run back on
   its rails; an open door's dark far off */
function skinPanel(out     ,secs     ,x0     ,x1     ,z0     ,z1     ,s     ,off     ,col     ,what      ){
 const Z=[z0,(2*z0+z1)/3,(z0+2*z1)/3,z1],ref=[(x0+x1)/2,0,(z0+z1)/2],P=(x     ,z     )=>[x,s*(skinAt(secs,x,z)+off),z],w=what||'part';
 for(let j=0;j<3;j++){
  const a=P(x1,Z[j]),b=P(x0,Z[j]),c=P(x0,Z[j+1]),d=P(x1,Z[j+1]);
  if(s>0)out.push([a,b,c,col,ref,w],[a,c,d,col,ref,w]);else out.push([a,c,b,col,ref,w],[a,d,c,col,ref,w]);
 }
}
/* (The remodel 7.237) A round window on the skin's side s (1 starboard) at (x, z), radius r: its pane, n-sided, `off` out
   from the skin, and its rubber ring 4 cm wide round it, a little prouder. The hull behind it is whole: from inside, the
   skin and the pane face away from the eye and are not drawn, and the cabin's own wall has the round hole (river-cabin.ts
   shellOf). Each face's point inside is on the hull's middle line, so its normal is turned out. */
function roundPane(out     ,secs     ,x        ,z        ,r        ,s        ,off        ,glass     ,ring     ,n         ){
 const N=n||12,ref=[x,0,z],P=(rr        ,i        ,o        )=>{const a=i/N*Math.PI*2,px=x+rr*Math.cos(a),pz=z+rr*Math.sin(a);return[px,s*(skinAt(secs,px,pz)+o),pz];};
 const c0=[x,s*(skinAt(secs,x,z)+off),z];
 for(let i=0;i<N;i++){
  const a=P(r,i,off),b=P(r,i+1,off),a2=P(r+.04,i,off+.004),b2=P(r+.04,i+1,off+.004);
  out.push([c0,a,b,glass,ref,'glass'],[a,a2,b2,ring,ref,'part'],[a,b2,b,ring,ref,'part']);
 }
}
/* (Seen aboard) A type's openings, from its cabin's own record (rotors.ts cabins, the walls cabin.ts and river-cabin.js draw
   inside): its doors open, its windows glazed or (a gunner's) open, and the flight deck's glazing above its sills. */
const cabinRec=(kind     )=>{const R=window.CinderRotors&&CinderRotors.model;return R&&R.cabins?R.cabins[kind]||null:null;};
/* (The Ka-52, rebuilt 7.257) a type's cockpit where it has no cabin (rotors.ts cockpits: the Ka-52's) */
const cockpitRec=(kind     )=>{const R=window.CinderRotors&&CinderRotors.model;return R&&R.cockpits?R.cockpits[kind]||null:null;};
function holesOf(kind     ){
 const C=cabinRec(kind),out       =[];
 if(!C)return out;
 for(const H of C.holes){
  if(H.kind==='door')out.push({x0:H.x[0],x1:H.x[1],z0:H.z[0],z1:H.z[1],side:H.wall==='stbd'?1:-1});
  else if(H.kind==='window')out.push({x0:H.c[0]-H.r,x1:H.c[0]+H.r,z0:H.c[1]-H.r,z1:H.c[1]+H.r,side:H.wall==='stbd'?1:-1,glass:!H.open});
 }
 const G=C.glazing;if(G)out.push({x0:G.x0,x1:G.x1,z0:G.z0,z1:G.z1!=null?G.z1:9,side:0,glass:true});
 return out;
}
/* the open doors and gunners' windows dark, for far off, where the hull is drawn whole */
function darkOpenings(t     ,secs     ,kind     ,col     ){
 for(const H of holesOf(kind)){if(H.glass)continue;skinPanel(t,secs,H.x0,H.x1,H.z0,H.z1,H.side,.006,col);}
}
function box(out     ,x0     ,x1     ,y0     ,y1     ,z0     ,z1     ,col     ,what      ){
 const p=(x     ,y     ,z     )=>[x,y,z],ref=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];
 const v=[p(x0,y0,z0),p(x1,y0,z0),p(x1,y1,z0),p(x0,y1,z0),p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1)];
 for(const [a,b,c2,d] of [[0,1,2,3],[4,7,6,5],[0,4,5,1],[2,6,7,3],[1,5,6,2],[0,3,7,4]]){out.push([v[a],v[b],v[c2],col,ref,what||'part'],[v[a],v[c2],v[d],col,ref,what||'part']);}
}
/* (The remodel 7.224) A bar from p to q, its square section 2r across, lying along the line between them: a strut, a beam
   or a brace that does not run along the aircraft's own axes, as a box must. Its sides are u and v, both square to the
   bar's line e and to each other: u = e x up (made r long), v = e x u. Its middle is its point inside. */
function bar(out     ,p     ,q     ,r        ,col     ,what      ){
 const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=Math.hypot(d[0],d[1],d[2])||1,e=[d[0]/L,d[1]/L,d[2]/L],up=Math.abs(e[2])<.9?[0,0,1]:[1,0,0];
 const u0=[e[1]*up[2]-e[2]*up[1],e[2]*up[0]-e[0]*up[2],e[0]*up[1]-e[1]*up[0]],lu=Math.hypot(u0[0],u0[1],u0[2]),u=[u0[0]/lu*r,u0[1]/lu*r,u0[2]/lu*r];
 const v=[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]],w=what||'part',ref=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];
 const C=(o     ,a        ,b        )=>[o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b],K=[[1,1],[-1,1],[-1,-1],[1,-1]];
 for(let i=0;i<4;i++){const j=(i+1)%4,a=C(p,K[i][0],K[i][1]),b=C(p,K[j][0],K[j][1]),c2=C(q,K[j][0],K[j][1]),d2=C(q,K[i][0],K[i][1]);out.push([a,b,c2,col,ref,w],[a,c2,d2,col,ref,w]);}
 out.push([C(p,1,1),C(p,-1,1),C(p,-1,-1),col,ref,w],[C(p,1,1),C(p,-1,-1),C(p,1,-1),col,ref,w],[C(q,1,1),C(q,-1,-1),C(q,-1,1),col,ref,w],[C(q,1,1),C(q,1,-1),C(q,-1,-1),col,ref,w]);
}
/* (Round 7.129) A wheel on its leg: a tyre of radius r and width w round an axle across the aircraft at (xc, yc, r), its
   foot on the ground at the type's usual weight (0 in the aircraft's frame); its tread in bands and its hub in wedges of
   two shades, so a turn of it shows; every triangle keeps the axle as its centre (drawRotor turns it about it). Its
   strut beside it on the side nearer the keel, from the axle up into the hull at `top`; the strut's foot moves with the
   wheel and its top stays put (drawRotor). Twelve faces round: round at any distance it is drawn near, at a cost of
   96 triangles a wheel. */
function gearCols(c     ){return{tyre:c('#1c1e1d'),tyre2:c('#2a2d2b'),hub:c('#6d726b'),hub2:c('#41463f'),strut:c('#5a605a')};}
function wheelLeg(out     ,xc     ,yc     ,r     ,w     ,top     ,C     ){
 const n=12,ref=[xc,yc,r],s=yc>0?1:yc<0?-1:1,y0=yc-w/2,y1=yc+w/2,hr=r*.62,at=(rr     ,i     ,y     )=>{const a=i/n*Math.PI*2;return[xc+rr*Math.cos(a),y,r+rr*Math.sin(a)];};
 for(let i=0;i<n;i++){
  const j=i+1,tr=i&1?C.tyre2:C.tyre,hb=i&1?C.hub2:C.hub;
  out.push([at(r,i,y0),at(r,j,y0),at(r,j,y1),tr,ref,'wheel'],[at(r,i,y0),at(r,j,y1),at(r,i,y1),tr,ref,'wheel']);
  for(const y of [y0,y1]){
   out.push([at(r,i,y),at(r,j,y),at(hr,j,y),C.tyre,ref,'wheel'],[at(r,i,y),at(hr,j,y),at(hr,i,y),C.tyre,ref,'wheel']);
   out.push([[xc,y,r],at(hr,i,y),at(hr,j,y),hb,ref,'wheel']);
  }
 }
 const ys=yc-s*(w/2+.05);
 box(out,xc-.05,xc+.05,ys-.05,ys+.05,r-.04,top+.1,C.strut,'strut');
}
/* `open` (Seen aboard): the hull with its openings cut, near the eye, where the cabin is drawn behind them (a type with
   no cabin of its own has one hull) */
/* (The remodel 7.224) `lod` 2: seen from beyond DISTANT, a type that has one draws its distant mesh (the H-60's: rings of
   12 points for 32, its fittings under a few centimetres left off), where nothing finer than the coarse rings shows: the
   new hull cost 0.61 ms a frame to draw far off, against the old's 0.29 */
/* (The remodel 7.237) and the Mi-8's: rings of 12 for 32, its smallest fittings left off */
/* (The Ka-52, rebuilt 7.257) and the Ka-52's; (The V-22, rebuilt 7.261) and the MV-22's */
const DISTANT=250,LODS     ={h60:1,dap:1,hh60:1,mi8:1,ka52:1,v22:1};
function meshOf(kind     ,A     ,open     ,lod         ){
 /* (The Ka-52, rebuilt 7.257) or its cockpit: a type with only a cockpit has its glazing cut near the eye too */
 open=!!open&&(!!cabinRec(kind)||!!cockpitRec(kind));
 const LO=!open&&lod===2&&!!LODS[kind];
 const key=open?kind+'|open':LO?kind+'|lo':kind;
 if(MESH[key])return MESH[key];
 const t       =[],c=(s     )=>A.col(s);
 if(kind==='mi8'){
  /* (The remodel 7.237) THE Mi-8AMTSh TO ITS OWN SIZE AND SHAPE, inside the battle's own (rotors.ts mi8 and its cabin, moved
     with it): 18.42 m from the nose to the tail, the mast 5.5 m behind the nose, the tail rotor 12.75 m behind the mast.
     The round nose, glazed down from its roof to its waist; the cabin's flat sides, flat belly and flat roof, their corners
     rounded (rings of 32 points, each widest at its own height, squarer above and below by its own powers, so that the
     cabin's square box, 2.34 m by 1.80, stands inside the skin); the clamshells' pod sweeping up behind the sill into the
     boom, the boom a slim cone rising to the pylon. On the roof the cowling over the two engines and the gearbox's fairing,
     falling away into the boom's top; the external tanks low on either side, the heater ahead of the starboard one; the
     main wheels outboard of them on their struts, the twin nose wheels under the cockpit; the stabiliser under the boom,
     the tail skid, the pylon swept back to the tail rotor on its port side. The round windows painted on the skin as round
     panes (the hull's rings cut only to whole faces: a window cut through them was a slot 0.8 m high; from inside the
     skin is not drawn, and the cabin's own wall has its round hole); far off, the glazing and the door painted on the
     same skin, near, cut. It had been sixteen-sided rings and boxes, 2 m too far forward of its mast. EST shapes from
     the three-view where no figure is published. */
  const top=c('#56654f'),belly=c('#6f7a68'),dark=c('#2c3230'),glass=c('#2f4450'),pane=c('#26333a'),rub=c('#1f2321');
  const secs=[[5.5,.04,1.5,1.6,2,1.55,2],[5.44,.36,1.2,1.88,2.2,1.54,2.2],[5.32,.6,1,2.06,2.4,1.53,2.6],[5.14,.82,.86,2.22,2.6,1.53,3.2],
   [4.89,1,.78,2.36,3,1.55,4],[4.64,1.1,.75,2.52,3.5,1.6,5],[4.34,1.18,.73,2.72,4.5,1.66,6],[3.99,1.23,.72,2.86,6,1.72,7],[3.54,1.25,.72,2.9,7.5,1.75,8],
   [3.1,1.25,.72,2.9,8,1.75,8],[-2.6,1.25,.72,2.9,8,1.75,8],
   [-2.9,1.24,.76,2.9,7,1.8,6],[-3.25,1.18,.93,2.92,5.5,1.9,4.2],[-3.62,1.06,1.2,2.95,4.2,2.05,3.2],[-3.98,.86,1.58,3,3.4,2.25,2.7],[-4.3,.62,2.02,3.04,2.8,2.5,2.4],
   [-4.62,.42,2.42,3.1,2.4,2.76,2.2],[-6.2,.35,2.56,3.15,2.2,2.86,2.2],[-8,.29,2.7,3.2,2.2,2.95,2.2],[-9.8,.23,2.84,3.24,2.2,3.04,2.2],
   [-11.4,.18,2.95,3.27,2.2,3.11,2.2],[-11.55,.1,3,3.22,2.2,3.11,2.2]];
  HULL[kind]=secs;
  const Cb=cabinRec(kind),NH=LO?12:32,NS=LO?10:20,NM=LO?8:16;
  /* the cockpit's glazing and the door cut (or painted far off); the posts across the glazing where a Mi-8's frames run
     round its nose: at the windscreen's foot and between it and the side windows */
  const cut=holesOf(kind).filter((H     )=>H.side===0||!H.glass);
  if(open)loftCut(t,secs,top,belly,cut,c('#2a2f2c'),c('#3b3f37'),[],{N:NH,posts:[4.86,4.36],tag:!LO});
  else loftCut(t,secs,top,belly,cut,c('#2a2f2c'),null,[],{N:NH,paint:{glass,dark},posts:[4.86,4.36],tag:!LO});
  /* the round windows, each a pane in its rubber on the skin */
  if(Cb)for(const H of Cb.holes)if(H.kind==='window')roundPane(t,secs,H.c[0],H.c[1],H.r,H.wall==='stbd'?1:-1,.006,pane,rub,LO?8:12);
  /* the sliding door on its rails, drawn where the battle has it each frame (drawRotor), its window round, a Mi-8's */
  const VDm=window.CinderSim&&CinderSim.Simulation.vehicleDoorModel;
  if(VDm&&VDm.on){(t       ).secs=secs;(t       ).doorCol=[top,pane];(t       ).doorPane=[1.18,.22,rub];}
  /* the roof: the cowling over the two engines from their intakes over the cockpit's roof back to the gearbox, the
     gearbox's fairing, the oil cooler's housing behind it, falling away into the boom's top */
  loftCut(t,[[3.24,.5,2.86,3.28,2.6,3,4],[3.04,.9,2.86,3.58,3.2,3.08,5],[2.64,1,2.86,3.72,3.6,3.15,6],[.7,1,2.86,3.75,3.6,3.15,6],[.3,.88,2.86,3.88,3.2,3.15,6],
   [-.2,.76,2.86,3.99,3,3.2,6],[-1.4,.72,2.86,3.99,3,3.2,6],[-2.1,.62,2.86,3.84,2.8,3.15,5],[-3,.46,2.88,3.56,2.6,3.1,4],[-4,.32,2.95,3.32,2.4,3.08,3],
   [-4.9,.2,3.02,3.2,2.2,3.1,2.2]],top,top,[],null,null,[],{N:NS});
  /* (piece two) Each engine's intake behind its dust separator (the AMTSh's PZU): a drum 0.74 m across standing out ahead of
     the cowling over the cockpit's roof, its face domed, the air drawn in through the dark ring round its waist. And each
     engine's exhaust: from its nozzle out of the cowling's side ahead of the gearbox, back along the cowling in the
     AMTSh's screening duct, which mixes cold air into it before the gas leaves upward at its end (EST shapes) */
  const ex=c('#3c403a');
  for(const sd of [-1,1]){const y=sd*.48;
   loftCut(t,[[3.88,.1,3.22,3.38,2,3.3,2,y],[3.84,.25,3.06,3.54,2,3.3,2,y],[3.74,.34,2.97,3.63,2,3.3,2,y],[3.66,.37,2.93,3.67,2,3.3,2,y],[3.2,.37,2.93,3.67,2,3.3,2,y],[3.1,.3,3,3.6,2,3.3,2,y]],top,top,[],null,null,[],{N:NS});
   if(!LO)loftCut(t,[[3.6,.378,2.922,3.678,2,3.3,2,y],[3.52,.378,2.922,3.678,2,3.3,2,y]],dark,dark,[],null,null,[],{N:NS});
   loftCut(t,[[.55,.16,3.12,3.44,2.4,3.28,2.4,sd*.98],[.3,.24,3.04,3.54,3,3.28,3,sd*1.06],[-.4,.27,3.02,3.6,3.4,3.3,3.4,sd*.98],[-1,.25,3.06,3.64,3.2,3.34,3.2,sd*.93],
    [-1.18,.2,3.14,3.62,2.6,3.38,2.6,sd*.9]],ex,ex,[],null,null,[],{N:NS});
   box(t,-1.16,-.92,sd>0?.74:-1.12,sd>0?1.12:-.74,3.6,3.665,dark);
  }
  /* (piece two) the oil cooler's fan, its round grille on the roof behind the gearbox; the starboard door's rail over it;
     the two lower windows either side of the nose for the pilots' view down ahead; the clamshell's two leaves, their
     hinge line down each side at the sill and the seam along the middle of the pod's underside to the boom (EST places) */
  if(!LO)loftCut(t,[[-1.55,.05,3.86,3.92,2],[-1.6,.2,3.86,3.94,2],[-1.85,.32,3.86,3.96,2],[-2.1,.2,3.84,3.92,2],[-2.15,.05,3.83,3.9,2]],dark,dark,[],null,null,[],{N:NM});
  if(!LO)bar(t,[3.12,1.27,2.34],[1.35,1.27,2.34],.018,dark);
  for(const sd of [-1,1])skinPanel(t,secs,4.98,5.34,1.08,1.46,sd,.006,LO?glass:pane,'glass');
  if(!LO)for(const sd of [-1,1])skinPanel(t,secs,-2.6,-2.57,.8,2.62,sd,.006,dark);
  /* (piece three) THE CLAMSHELL'S TWO LEAVES ARE THE POD'S OWN SKIN: below the boom's root behind the sill, taken out of the
     hull once it is made and drawn each frame swung out on their hinges at the sill's sides, as far as the battle has them
     open (drawRotor, leavesOpen). Until now the pod stood whole and two flat boards swung inside it. Far off, shut. */
  if(!LO)(t       ).leafCut={x0:-4.62,x1:-2.6,N:NH,hinge:[-2.6,1.25]};
  /* the mast's fairing and the hub (the blades are rotor-look.ts's, turning), on the battle's hub at 4.45 m */
  loftCut(t,[[.3,.16,3.96,4.2,2],[.22,.24,3.96,4.28,2],[-.22,.24,3.96,4.28,2],[-.3,.16,3.96,4.2,2]],top,top,[],null,null,[],{N:NM});
  loftCut(t,[[.42,.12,4.26,4.52,2],[.34,.42,4.26,4.58,2],[-.34,.42,4.26,4.58,2],[-.42,.12,4.26,4.52,2]],dark,dark,[],null,null,[],{N:NM});
  /* the external tanks low on either side, from where the door slid open ends back past the main wheels (the three-view's
     3.3 m), each against the hull, standing 0.6 m out from it */
  const tank=(x0        ,x1        ,s        )=>loftCut(t,[[x0,.04,1.12,1.24,2,1.18,2,s*1.52],[x0-.1,.2,.9,1.46,2.2,1.18,2.2,s*1.53],[x0-.35,.3,.8,1.56,2.4,1.18,2.4,s*1.54],
   [x1+.35,.3,.8,1.56,2.4,1.18,2.4,s*1.54],[x1+.1,.2,.86,1.5,2.2,1.18,2.2,s*1.53],[x1,.04,1.12,1.24,2,1.18,2,s*1.52]],belly,belly,[],null,null,[],{N:NS});
  tank(1.45,-1.6,-1);tank(1.45,-1.6,1);
  /* the pylon: its root on the boom's end, swept back 45 degrees to the tail rotor's gearbox on its port face (rotors.ts
     T.tail: the hub 4.25 m up, 0.55 m to port), an aerofoil 0.95 m deep at its root and 0.65 at its top, its trailing edge
     the fuselage's end, 18.45 m behind the nose (flight.ts has its middle as the fin, 11.9 m behind the mast) */
  {const Ls=[[[-10.65,0],[-10.85,.12],[-11.22,.13],[-11.6,.03],[-11.6,-.03],[-11.22,-.13],[-10.85,-.12]],[[-11.5,0],[-11.66,.11],[-12,.12],[-12.35,.03],[-12.35,-.03],[-12,-.12],[-11.66,-.11]],
    [[-12.3,0],[-12.42,.1],[-12.68,.1],[-12.95,.03],[-12.95,-.03],[-12.68,-.1],[-12.42,-.1]]],Z=[3,3.85,4.6],ref=[-11.9,0,3.8];
   const R=Ls.map((L,k)=>L.map((q     )=>[q[0],q[1],Z[k]])),n=R[0].length;
   for(let k=0;k<2;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=R[k][i],b=R[k][j],cc=R[k+1][j],d=R[k+1][i];t.push([a,b,cc,top,ref,'part'],[a,cc,d,top,ref,'part']);}
   for(let i=1;i<n-1;i++)t.push([R[2][0],R[2][i+1],R[2][i],top,[-12.6,0,4.3],'part']);
   box(t,-12.95,-12.55,-.42,-.08,4.08,4.42,dark);box(t,-12.85,-12.65,-.6,-.42,4.15,4.35,dark);}
  /* the stabiliser under the boom ahead of the pylon (its middle 10.2 m behind the mast, where flight.ts has its lift),
     2.84 m across, and the tail skid under the boom's end */
  box(t,-10.55,-9.85,-1.42,1.42,2.6,2.68,top);box(t,-10.4,-10,-.08,.08,2.66,2.92,top);
  bar(t,[-10.95,0,2.97],[-11.3,0,1.88],.04,dark);if(!LO)box(t,-11.41,-11.19,-.07,.07,1.82,1.89,dark);
  /* the wheels (Round 7.129): the twin nose wheels 535 by 185 mm on one leg, the main wheels 865 by 280. (The remodel
     7.235) Where a Mi-8's stand: the main wheels 4.51 m apart (Mil's track) 1.1 m behind the mast, the nose wheels 4.26 m
     ahead of them (until now 2.2 m too far forward, the main wheels 3.1 m apart); each main wheel held out on its own
     struts outboard of the tank: a vee of two from its axle in to the belly under the tank, the shock strut up from the
     axle beside the tank, and a beam from its top in to the hull over the tank. The struts' feet move with their wheels
     on the battle's stroke (drawRotor), their tops stay in the hull. */
  {const G=gearCols(c);wheelLeg(t,3.16,-.21,.27,.185,.85,G);wheelLeg(t,3.16,.21,.27,.185,.85,G);
   for(const sd of [-1,1]){
    wheelLeg(t,-1.1,sd*2.255,.43,.28,.43,G);
    bar(t,[-1.1,sd*2.08,.48],[-1.12,sd*1.98,1.9],.065,G.strut,'strut');bar(t,[-1.12,sd*2.02,1.88],[-1.1,sd*1.22,1.96],.05,G.strut);
    bar(t,[-1.1,sd*2.08,.43],[-.35,sd*.95,.74],.045,G.strut,'strut');bar(t,[-1.1,sd*2.08,.43],[-1.85,sd*.95,.74],.045,G.strut,'strut');
   }}
 }else if(kind==='h60'||kind==='dap'||kind==='hh60'){
  /* the H-60 (Three trades 7.6): the low nose and the cockpit, the square cabin with its sliding doors, the boom up to the
     fin, the engines either side of the gearbox and the suppressors' ducts turned out behind them. (The remodel 7.224) In
     the US Army's dark aircraft green all over (EST, FS 34031's shade), not grey */
  const top=c('#383d31'),belly=c('#40463a'),dark=c('#1f221d'),glass=c('#2c3d46');
  /* the DAP (Pristan 7.10): the stub wings over the cabin's after end, braced to its floor, the 30 mm gun under the port
     wing with its feed chute and long barrel, the rocket pod under the starboard (rotors.ts's guns, where they are) */
  if(kind==='dap'){
   box(t,-.2,.8,-2.7,2.7,1.95,2.1,top);
   for(const s of [-1,1]){const y0=Math.min(s*1.15,s*2.5),y1=Math.max(s*1.15,s*2.5);box(t,.1,.35,y0,y1,1.0,1.08,dark);}
   box(t,-.4,.9,-2.6,-2.3,1.3,1.95,dark);box(t,.9,3.3,-2.5,-2.4,1.4,1.5,dark);box(t,-.1,.3,-2.55,-2.35,1.5,1.95,top);
   box(t,-1.1,1.1,2.25,2.65,1.2,1.65,c('#3a3f33'));box(t,1.1,1.25,2.3,2.6,1.25,1.6,dark);
  }
  /* (The remodel 7.224) The UH-60's own shape, to its published size (Sikorsky's: 15.26 m nose to tail, 2.36 m across the
     fuselage, the cabin 2.13 m wide and 1.37 m high, the stabilator 4.38 m across, the rotor head 3.76 m up) and the
     battle's own cabin, doors and glazing inside it (rotors.ts H60_CABIN): the short nose dropping to its chin under the
     sloped windscreen, the cockpit's flat sides, the cabin's near-vertical walls rounding into a flat roof, the after
     fuselage sweeping up into the slim oval boom; rings of 32 points, each widest at its own height, rounder above or
     below by its own powers. Far off, the glazing and the doorways painted on the same skin; near, cut. EST where no
     figure is published. */
  /* (piece two) The nose as a Black Hawk's: a short bay for the avionics, its top rising gently from the tip to the
     windscreen's foot, and the windscreen breaking up from there at about 45 degrees to the roof (the first pass rose in
     one dome from the tip, and read as a bubble); the cockpit as wide as the cabin forward to the windscreen's foot. The
     belly's corners turned in under the cabin (its floor 1.82 m across inside, Sikorsky's S-70 brochure), so that the
     main wheels stand clear beside it as a Black Hawk's do; the chin under the cockpit flatter-sided, room for the pilots'
     feet at their pedals (the hull clip found their boots through a rounder one). */
  const secs=[[5.34,.05,.92,1.03,2,.975,2],[5.29,.24,.77,1.16,2.2,.965,2.2],[5.18,.44,.64,1.26,2.4,.97,2.4],[5.03,.62,.54,1.33,2.7,.99,3],
   [4.88,.76,.48,1.38,3,1.0,3.8],[4.78,.84,.46,1.4,3.2,1.02,4.4],[4.5,.97,.43,1.68,3.8,1.08,4.6],[4.2,1.06,.41,1.98,4.2,1.12,4.6],[3.92,1.12,.4,2.24,4.4,1.14,4.5],
   [3.5,1.16,.39,2.32,4.6,1.14,5],[3.0,1.17,.38,2.33,4.6,1.14,5],[2.2,1.18,.38,2.33,5,1.12,5],[.6,1.18,.38,2.33,5,1.1,5],
   [-1.4,1.17,.4,2.31,5,1.1,5],[-2.2,.96,.7,2.26,3.6,1.6,2.6],[-3.2,.62,1.12,2.16,2.6,1.66,2.2],[-5.5,.42,1.32,2.03,2.3,1.66,2.2],
   [-8.4,.3,1.42,1.98,2.2,1.69,2.2],[-9.4,.25,1.46,1.98,2.2,1.71,2.2],[-9.95,.16,1.56,1.92,2.2,1.74,2.2],[-10.12,.05,1.66,1.86,2,1.76,2]];
  const Cb=cabinRec(kind),H60=holesOf(kind);HULL[kind]=secs;
  /* (piece two) the glazing's frames where a Black Hawk's are, not at every section: the panes' edges, the windscreen's
     middle post, and the posts drawn below */
  const NH=LO?12:32,NS=LO?10:20,NM=LO?8:16;
  if(open)loftCut(t,secs,top,belly,H60,c('#1f2324'),c('#3a3f3d'),Cb?[Cb.aft-.03]:[],{N:NH,posts:[]});
  else loftCut(t,secs,top,belly,H60,c('#1f2324'),null,[],{N:NH,paint:{glass,dark},posts:[]});
  /* each windscreen's side post (its A-pillar), along the skin from the windscreen's foot up and back to the roof: the
     cockpit door's window behind it, the windscreen ahead of it */
  if(!LO)for(const s of [-1,1]){const P=(k        )=>{const x=4.74+(3.98-4.74)*k,z=1.42+(2.13-1.42)*k;return[x,s*(skinAt(secs,x,z)+.012),z];};
   for(let k=0;k<4;k++)bar(t,P(k/4),P((k+1)/4),.028,c('#1f2324'),'frame');}
  /* the sliding doors run back on their rails over the cabin's after end, each with its window; (Mount up 7.150) with the
     battle's doors, each where it is on its rails, drawn each frame (drawRotor) */
  const VDm=window.CinderSim&&CinderSim.Simulation.vehicleDoorModel;
  /* (piece two) the doors' windows tinted darker than the windscreen, as a Black Hawk's cabin windows are (EST) */
  if(VDm&&VDm.on){(t       ).secs=secs;(t       ).doorCol=[top,c('#1e272b')];}
  else for(const s of [-1,1]){skinPanel(t,secs,-1.45,.25,.5,1.8,s,.03,top);skinPanel(t,secs,-1.0,-.2,1.22,1.68,s,.04,c('#1e272b'),'glass');}
  /* (piece two) the cockpit doors' seams below their windows: the aft edge, the sill and the front edge, a dark line 3 cm
     wide on the skin (the door 1.27 m long, its window the glazing above 1.4 m) */
  if(!LO)for(const s of [-1,1]){skinPanel(t,secs,3.35,3.38,.55,1.4,s,.008,dark);skinPanel(t,secs,3.35,4.72,.55,.58,s,.008,dark);skinPanel(t,secs,4.69,4.72,.55,1.4,s,.008,dark);}
  /* the roof: the main gearbox's fairing (the hump) over the cabin, from behind the cockpit back to the suppressors; (piece
     two) the engines either side of it beside the mast, where a Black Hawk's T700s are (their fronts drive forward into the
     gearbox's input modules, the intakes just ahead of the mast; the first pass had them 1.1 m forward), each nacelle with
     its intake's lip forward, and behind each the exhaust's suppressor turned out from the hull (EST) */
  loftCut(t,[[1.95,.3,2.28,2.48,2.6],[1.35,.56,2.28,2.92,3.4,2.4,6],[-.5,.62,2.28,3.02,3.6,2.4,6],[-1.7,.5,2.26,2.86,3.2,2.4,6],[-2.9,.26,2.2,2.48,2.6,2.3,4]],top,top,[],null,null,[],{N:NS});
  for(const sd of [-1,1]){
   const y=sd*.78;
   loftCut(t,[[.62,.16,2.4,2.66,2.2,2.53,2.2,y],[.5,.3,2.3,2.82,2.6,2.55,2.6,y],[.1,.34,2.27,2.88,3,2.56,3,y],[-1.25,.33,2.27,2.86,3,2.55,3,y],[-1.6,.28,2.3,2.78,2.6,2.54,2.6,y]],top,top,[],null,null,[],{N:NS});
   box(t,.56,.64,sd>0?.58:-.98,sd>0?.98:-.58,2.38,2.72,dark);
   /* the suppressor: the hot exhaust mixed with cold air and turned outboard, away from the boom (EST: 1.1 m long) */
   box(t,-2.65,-1.55,sd>0?.98:-1.32,sd>0?1.32:-.98,2.36,2.66,dark);box(t,-2.75,-2.55,sd>0?1.05:-1.42,sd>0?1.42:-1.05,2.4,2.7,c('#191b1b'));
  }
  /* the mast's fairing and the hub (the blades are rotor-look.ts's, turning), on the battle's hub at 3.35 m */
  loftCut(t,[[.42,.12,2.98,3.2,2],[.32,.26,2.98,3.26,2],[-.32,.26,2.98,3.26,2],[-.42,.12,2.98,3.2,2]],top,top,[],null,null,[],{N:NM});
  box(t,-.3,.3,-.3,.3,3.24,3.48,dark);
  /* (piece two) The tail pylon: upright from the boom to 2.6 m, then leaning to port by the tail rotor's cant (rotors.ts
     T.tail.cant, 20 degrees: its thrust tilted up, so that it lifts the tail a little as it holds the torque) up to 3.95 m,
     swept back all the way; the tail rotor's gearbox on its starboard face at the hub (rotors.ts T.tail, 3.58 m up: the
     overall height of 5.13 m is the top of its disc). The stabilator across the boom at its station, 4.38 m tip to tip,
     no end plates. */
  {const tn=Math.tan(20*Math.PI/180),lean=(z        )=>z>2.6?-(z-2.6)*tn:0,ref=[-9.6,-.15,2.8];
   const L0=[[-8.55,0],[-8.8,.13],[-9.5,.14],[-10.05,.04],[-10.05,-.04],[-9.5,-.14],[-8.8,-.13]],L1=[[-9.0,0],[-9.2,.12],[-9.8,.12],[-10.15,.035],[-10.15,-.035],[-9.8,-.12],[-9.2,-.12]],
    L2=[[-9.75,0],[-9.85,.09],[-10.15,.09],[-10.38,.03],[-10.38,-.03],[-10.15,-.09],[-9.85,-.09]],ring=(Lp     ,z        )=>Lp.map((q     )=>[q[0],q[1]+lean(z),z]);
   const R=[ring(L0,1.9),ring(L1,2.6),ring(L2,3.95)],n=L0.length;
   for(let k=0;k<2;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=R[k][i],b=R[k][j],cc=R[k+1][j],d=R[k+1][i];t.push([a,b,cc,top,ref,'part'],[a,cc,d,top,ref,'part']);}
   for(let i=1;i<n-1;i++)t.push([R[2][0],R[2][i+1],R[2][i],top,[-10,-.4,3.4],'part']);
   const hz=3.58,py=lean(hz)+.09;box(t,-10.08,-9.72,py-.02,.03,hz-.15,hz+.15,dark);}
  box(t,-9.59,-8.64,-2.19,2.19,1.6,1.68,top);
  /* the wire cutters (the WSPS): the upper on the cockpit's roof over the windscreen, the lower under the chin; the two pitot
     tubes on the roof either side of it */
  if(!LO){bar(t,[3.88,0,2.3],[4.18,0,2.46],.025,dark);bar(t,[4.62,0,.47],[5.15,0,.35],.02,dark);
   for(const sd of [-1,1])bar(t,[3.86,sd*.44,2.29],[4.1,sd*.46,2.35],.013,dark);}
  /* the wheels: the main gear forward, the tail wheel under the boom */
  /* (Round 7.129) the main wheels' tyres 26 by 10 in, the tail wheel's 15 by 6, each on its leg. (piece two) Where a Black
     Hawk's stand: the main wheels 2.705 m apart under the gunners' windows (x 2.35), the tail wheel 8.83 m behind them
     (Jane's track and wheelbase; until now 1.5 and -8.15), clear of the belly's turned-in corners. Each main leg's drag
     beam runs forward from its axle to its pivot under the cockpit, its shock strut up the outside of the hull to its
     fitting under the gunner's window; the tail wheel on its fork under a long strut up into the boom. The struts' feet move with their
     wheels on the battle's stroke (drawRotor), their tops stay in the hull. */
  {const G={...gearCols(c),strut:c('#3a3f37')};wheelLeg(t,2.35,-1.35,.33,.25,.42,G);wheelLeg(t,2.35,1.35,.33,.25,.42,G);wheelLeg(t,-6.48,0,.19,.15,.3,G);
   for(const sd of [-1,1]){
    bar(t,[2.35,sd*1.17,.33],[3.4,sd*1.0,.55],.055,G.strut,'strut');
    bar(t,[2.36,sd*1.17,.4],[2.4,sd*1.16,1.02],.05,G.strut,'strut');
   }
   if(!LO){bar(t,[-6.48,.125,.19],[-6.36,.04,.55],.03,G.strut,'strut');bar(t,[-6.48,-.125,.38],[-6.36,-.04,.55],.03,G.strut,'strut');}
   bar(t,[-6.36,0,.5],[-6.25,0,1.42],.055,G.strut,'strut');}
 }else if(kind==='v22'){
  /* (One fleet 7.194) The tilt-rotor (rotors.ts v22, the MV-22B's shape): the long square hull lofted from its nose to the
     tail cone, its underside sweeping up behind the ramp's hinge; the sponsons either side of the cabin's floor, with the
     main wheels and the tanks in them; the wing across the top, on a fairing; at each wing tip a nacelle standing up (it
     flies with its nacelles up here), its spinner on top at the hub its type gives; the H tail; the refuelling probe
     on the starboard side of the nose; grey all over. Near the eye the crew door is cut (its cabin, rotors.ts, behind it);
     far off it is dark. */
  /* (The V-22, rebuilt 7.261) THE MV-22B TO ITS OWN SHAPE, inside the battle's own (rotors.ts v22 and its cabin, moved with it),
     read off the side and plan views of its three-view (Commons, CC BY 3.0, scaled by the hubs' 14.17 m: its length comes
     out at the published 17.48 m): the radome 6.8 m ahead of the hubs, the fins' trailing edges 10.7 m behind them, the
     belly 0.35 m over the ground (so the fins' tops stand 5.42 m up: Boeing's 5.5). Its blunt round nose; the cockpit
     glazed from its sills, 1.3 m over the belly, to the roof's edge, the windscreen's frames; the cabin's flat sides and
     flat belly, 2.64 m across and 2.45 m deep, its corners rounded (rings of 32, squarer below than above); behind the
     cabin the ramp's underside sweeping up into the tail, which ends flat and wide in the stabiliser's plane; the
     sponsons either side of the cabin's floor, 4.7 m across over both, blunt at the front and rising into the hull's
     sides behind; the fairing over the wing on the cabin's roof; the wing swept forward 6 degrees, 2.55 m deep (the
     wing's part, a hit's box, keeps its place); the H tail, its fins swept and reaching below the stabiliser; the
     refuelling probe on the starboard side of the nose, a tube; the crew door forward on the starboard side behind the
     cockpit, cut near and dark far off; the chin windows and the small square windows down the cabin's sides painted on
     the skin; the main wheels in the sponsons, the twin nose wheels under the cockpit. It had been nine boxy sections and
     boxes for its sponsons, wing and tail, 1.55 m too far forward of its rotors. EST shapes where the three-view is the
     only source. Two greys, the lighter below. */
  const grey=c('#5d6468'),under=c('#6b7276'),dark=c('#262b2d'),glass=c('#2c3d46'),pane=c('#26333a');
  const Bz=.35,X=(m        )=>7.05-m,S=(m        ,w        ,hb        ,ht        ,nT        ,hm        ,nB        ,y0         )=>[X(m),w,Bz+hb,Bz+ht,nT,Bz+hm,nB,y0||0];
  /* each section: metres behind the radome, half-width, its bottom and top over the belly, the power above, the height
     where it is widest, the power below */
  const secs=[S(0,.05,1.03,1.17,2,1.1,2),S(.12,.3,.72,1.26,2,1,2),S(.35,.52,.4,1.31,2.2,.95,2.4),S(.75,.8,.2,1.4,2.4,.95,3),S(1.25,1.02,.08,1.72,2.6,1,4),
   S(1.75,1.11,.02,2.2,3,1.05,5),S(2.25,1.15,0,2.44,3.6,1.1,6),S(3,1.28,0,2.5,4.5,1.2,7),S(3.6,1.32,0,2.47,5,1.25,8),S(11,1.32,0,2.45,5,1.25,8),
   S(11.6,1.31,.2,2.44,5,1.35,7),S(12.3,1.28,.5,2.42,4.6,1.5,6),S(13,1.25,.82,2.41,4.2,1.65,5),S(14,1.2,1.36,2.46,3.6,1.95,4),S(15,1.16,1.95,2.68,3,2.32,3),
   S(15.5,1.14,2.15,2.72,3,2.42,3),S(15.9,1.12,2.17,2.55,3,2.3,3),S(16.3,1.1,2.18,2.35,3,2.26,3),S(17.2,1,2.18,2.3,3,2.24,3),S(17.35,.7,2.2,2.28,2.6,2.24,2.6)];
  HULL[kind]=secs;
  const NH=LO?12:32,NS=LO?10:20;
  /* the glazing and the crew door (its cabin's record) cut near the eye, painted far off; frames across the glazing at
     the windscreen's two posts */
  const cut=holesOf(kind);
  if(open)loftCut(t,secs,under,grey,cut,c('#1f2324'),c('#3a3f3d'),[],{N:NH,posts:[5.25,4.65],tag:!LO});
  else loftCut(t,secs,under,grey,cut,c('#1f2324'),null,[],{N:NH,paint:{glass,dark},posts:[5.25,4.65],tag:!LO});
  /* the chin windows either side under the windscreen, the pilots' view down; the small square windows down the cabin's
     sides (EST places) */
  /* (each chin window in strips 0.1 m long: one flat pane 0.5 m long laid across the nose's curve sank into it in the
     middle, by 1.5 cm at the section it spanned, and showed as two slivers at its ends) */
  for(const sd of [-1,1])for(let i=0;i<5;i++)skinPanel(t,secs,X(1.55-.1*i),X(1.45-.1*i),Bz+.55,Bz+1.05,sd,.006,LO?glass:pane,'glass');
  if(!LO)for(const [sd,m] of [[1,5.55],[1,9.2],[-1,4.6],[-1,5.55],[-1,9.2]])skinPanel(t,secs,X(m+.22),X(m-.22),Bz+1.45,Bz+1.95,sd,.006,pane,'glass');
  /* the sponsons: each a pod against the hull's side, its inner half inside the hull, 2.36 m out from the middle at its
     widest; its top 1.22 m over the belly, rising behind into the hull's side; blunt at the front */
  for(const sd of [-1,1]){const P=(m        ,o        ,ht        )=>S(m,(o-1)/2,.02,ht,3,.62,6,sd*(o+1)/2);
   loftCut(t,[P(4.92,1.06,1.05),P(5.05,1.5,1.18),P(5.5,1.86,1.22),P(6.2,2.2,1.22),P(7,2.36,1.22),P(8.6,2.36,1.22),P(9.5,2.25,1.4),P(10.5,2,1.62),P(11.5,1.72,1.63),P(12.3,1.38,1.6),P(12.6,1.12,1.55)],under,under,[],null,null,[],{N:NS});
   if(!LO)skinPanel(t,[P(7.8,2.36,1.22),P(10.1,2.1,1.5)],X(10),X(7.9),Bz+.1,Bz+.68,sd,.004,dark);}
  /* the fairing over the wing on the cabin's roof, its top 3.5 m over the belly over the wing's middle, falling away behind
     into the roof */
  loftCut(t,[S(3.3,.25,2.25,2.62,2.4,2.42,2),S(4,.55,2.2,2.72,2.6,2.42,2),S(4.75,.75,2.2,2.84,2.8,2.42,2),S(5.5,.88,2.2,3.15,3,2.45,2),S(6.5,.92,2.2,3.42,3,2.5,2),
   S(7.5,.92,2.2,3.52,3,2.5,2),S(8.5,.88,2.2,3.12,3,2.45,2),S(9.5,.78,2.2,2.84,2.8,2.42,2),S(10.5,.65,2.2,2.66,2.6,2.4,2),S(11.5,.5,2.2,2.5,2.4,2.36,2),S(12.2,.3,2.25,2.46,2.2,2.36,2)],grey,grey,[],null,null,[],{N:NS});
  /* the wing, swept forward 6 degrees from its root in the fairing to the nacelles: 2.55 m deep, 0.5 m thick at its root
     and 0.42 at its tip, its middle 3.43 m up (EST); each face's point inside it on its chord, 40 per cent back */
  {const F=[[0,0],[.04,.3],[.2,.5],[.55,.4],[1,.04],[1,-.04],[.55,-.32],[.2,-.42],[.04,-.26]],n=F.length,xL=(y        )=>1.24+.62*(Math.abs(y)-1)/5.62;
   const sec=(y        )=>{const th=.5-.08*(Math.abs(y)-1)/5.62;return F.map(([f,v])=>[xL(y)-f*2.55,y,3.43+v*th]);};
   for(const sd of [-1,1]){const A=sec(sd),Bw=sec(sd*6.62);
    for(let i=0;i<n;i++){const j=(i+1)%n,ref=[xL(sd*3.81)-1.02,sd*3.81,3.43];t.push([A[i],A[j],Bw[j],grey,ref,'part'],[A[i],Bw[j],Bw[i],grey,ref,'part']);}
    for(let i=1;i<n-1;i++)t.push([Bw[0],Bw[i],Bw[i+1],grey,[xL(sd*6.62)-1.02,sd*6,3.43],'part']);}}
  /* (The conversion 7.196) the nacelles are drawn each frame, as they stand (nacelleMesh) */
  /* the tail: the stabiliser across the flat end of the hull, 5.6 m across and 1.6 m deep; at each of its tips a fin, swept,
     from 0.7 m under it up to 5.07 m over the belly, 2.55 m deep at its foot and 1.1 at its top */
  box(t,X(17.2),X(15.6),-2.8,2.8,Bz+2.17,Bz+2.33,grey);
  {const P=[[15.55,1.5],[17.45,1.55],[17.42,5.07],[16.3,5.07],[15.3,2.4]].map(([m,h])=>[X(m),Bz+h]),n=P.length,cx=P.reduce((a,p)=>a+p[0],0)/n,cz=P.reduce((a,p)=>a+p[1],0)/n;
   for(const sd of [-1,1]){const yo=sd*2.8,L=P.map(p=>[p[0],yo-.08,p[1]]),R=P.map(p=>[p[0],yo+.08,p[1]]),ref=[cx,yo,cz];
    for(let i=1;i<n-1;i++)t.push([L[0],L[i],L[i+1],grey,ref,'part'],[R[0],R[i+1],R[i],grey,ref,'part']);
    for(let i=0;i<n;i++){const j=(i+1)%n;t.push([L[i],L[j],R[j],grey,ref,'part'],[L[i],R[j],R[i],grey,ref,'part']);}}}
  /* the probe, fixed on the starboard side of the nose under the cockpit's sills, standing 1.9 m out ahead of the radome
     (EST) */
  bar(t,[4.65,1.13,1.55],[8.95,.78,1.45],.055,dark);box(t,8.95,9.1,.72,.84,1.39,1.51,dark);
  /* (piece three) THE RAMP AND THE UPPER DOOR ARE THE TAIL'S OWN UNDERSIDE: the ramp from the cabin's floor at its after end
     (11 m behind the radome) back 2.16 m to 13 m, the upper door on from there to 15.5 m under the tail; taken out of the
     hull once it is made (the bottom quarter of each ring, skin and lining) and drawn each frame turned on their hinges as
     far as the battle has them open (drawRotor, leavesOpen): the ramp down on its hinge at the floor's edge until its end
     rests on the ground (32 degrees: its lowest edge 5 mm over it), the door up on its hinge under the tail (25 degrees)
     into the tail's hollow, 2.36 m over the ground at its lowest, so a man walks out under it (EST: the hinges' places and
     the angles from the three-view's lines) */
  if(!LO)(t       ).rampCut={N:NH,r:[X(13),X(11)],u:[X(15.5),X(13)],hinge:[X(11),Bz+.15],uh:[X(15.5),Bz+2.15],rMax:.56,uMax:.44};
  /* the wheels: the twin nose wheels under the cockpit, a main wheel in each sponson under its door (the door's middle in
     the three-view, 8.95 m behind the radome; EST sizes) */
  {const G=gearCols(c);wheelLeg(t,5.35,-.22,.27,.18,.8,G);wheelLeg(t,5.35,.22,.27,.18,.8,G);wheelLeg(t,-1.9,-1.85,.34,.24,.7,G);wheelLeg(t,-1.9,1.85,.34,.24,.7,G);}
 }else if(kind==='ka52'){
  /* (The Ka-52, rebuilt 7.257) THE Ka-52 TO ITS OWN SIZE AND SHAPE, inside the battle's own (rotors.ts ka52, moved with it):
     13.53 m from the radar's nose to the fin's tip, the mast 4.78 m behind the nose. The radar's round nose; the wide
     cockpit for two side by side under its glazing (the windscreen and the two doors, the roof's spine metal); behind it
     the fuselage with the gearbox's fairing on its roof and the two engines in their nacelles either side of it, their
     intakes beside the mast and their exhausts turned out behind; the stub wings at mid-height, 7.34 m across with the
     pods at their tips, two pylons under each, the rocket pods on the outer (rotors.ts s8, where they fire from); the 2A42
     low on the starboard side; the GOES-451's ball under the chin; the boom tapering back and up to the swept fin, the
     stabiliser across it with an end plate at each tip; the coaxial mast with its two hubs. Rings of 32 points, each
     widest at its own height, squarer below by its own power. It had been a tapered box with a box of glass on it, its
     nose 1.2 m too far forward of its mast and its fin inside the lower blades. EST shapes from the Ka-50's three-view and
     pictures where no figure is published. */
  const top=c('#4d574c'),belly=c('#626b5f'),dark=c('#262b29'),glass=c('#2c3f4a'),dome=c('#6f7a72'),pod=c('#3d4a3c');
  const NH=LO?12:32,NS=LO?10:20,NM=LO?8:16;
  /* the radar's nose: a blunt dome 1.16 m across and 1.08 high, its seam with the cockpit 0.9 m behind its tip */
  const nose=[[4.78,.04,1.5,1.6,2,1.55,2],[4.72,.22,1.3,1.8,2.1,1.55,2.1],[4.6,.36,1.17,1.92,2.2,1.55,2.2],[4.42,.46,1.08,2,2.3,1.55,2.3],
   [4.18,.53,1.03,2.05,2.4,1.55,2.5],[3.88,.58,1,2.08,2.5,1.55,2.8]];
  /* the cockpit 1.72 m across, its sills 2.1 m up, its roof 3.0; the fuselage behind it; the boom from 1.9 m behind the
     mast, its underside rising to the fin (the three-view's) */
  const secs=[[3.88,.58,1,2.08,2.5,1.55,2.8],[3.7,.72,.97,2.12,2.6,1.62,3.2],[3.45,.8,.95,2.45,2.6,1.72,3.6],[3.1,.85,.95,2.85,2.5,1.85,4],[2.8,.86,.95,2.98,2.6,1.9,4],
   [2.2,.86,.95,3,2.7,1.9,4],[1.6,.85,.95,2.98,2.7,1.9,4],[1.3,.82,.95,2.92,2.8,1.9,4],[.9,.76,.95,2.88,3.2,1.85,4],[-.8,.72,.96,2.86,3.2,1.8,4],[-1.9,.62,1.12,2.82,3,1.9,3.4],
   [-3,.5,1.32,2.74,2.6,2,2.8],[-4.5,.42,1.55,2.62,2.4,2.1,2.4],[-6,.36,1.76,2.54,2.2,2.15,2.2],[-7.2,.3,1.92,2.5,2.2,2.2,2.2],[-8,.22,2.03,2.47,2.2,2.25,2.2],[-8.25,.08,2.12,2.4,2,2.26,2]];
  HULL[kind]=nose.slice(0,-1).concat(secs);
  loftCut(t,nose,dome,dome,[],null,null,[],{N:NH});
  /* the glazing above the sills from the windscreen's foot back to the doors' after edge, below the roof's spine (rotors.ts
     cockpits), a frame where the windscreen meets the doors: near the eye cut, the skin's lining inside it, the two in their
     seats behind it (river-cabin.ts); far off, painted */
  const Gz=cockpitRec(kind).glazing,glz=[{x0:Gz.x0,x1:Gz.x1,z0:Gz.z0,z1:Gz.z1,side:0,glass:true}];
  if(open)loftCut(t,secs,top,belly,glz,dark,c('#3b3f37'),[],{N:NH,posts:[2.95]});
  else loftCut(t,secs,top,belly,glz,dark,null,[],{N:NH,paint:{glass,dark},posts:[2.95]});
  /* the gearbox's fairing on the roof behind the cockpit, round the mast */
  loftCut(t,[[1.25,.3,2.78,2.95,2.4,2.86,4],[.9,.55,2.76,3.2,3,2.86,5],[-.6,.58,2.76,3.3,3.2,2.86,5],[-1.5,.48,2.76,3.12,3,2.86,5],[-2.3,.25,2.72,2.86,2.4,2.79,4]],top,top,[],null,null,[],{N:NS});
  /* each engine in its nacelle either side of the gearbox (rotors.ts engineL and engineR): its intake's dark mouth beside the
     mast, its exhaust behind in a dark box turned out from the boom (EST) */
  for(const sd of [-1,1]){const y=sd*.98;
   loftCut(t,[[.98,.36,2.11,2.83,2.2,2.47,2.2,y],[.6,.4,2.06,2.88,2.4,2.47,2.4,y],[-1.3,.4,2.06,2.88,2.4,2.47,2.4,y],[-1.75,.34,2.12,2.82,2.4,2.47,2.4,y],
    [-1.95,.27,2.19,2.75,2.2,2.47,2.2,y]],top,top,[],null,null,[],{N:NS});
   loftCut(t,[[.995,.29,2.18,2.76,2,2.47,2,y],[.985,.29,2.18,2.76,2,2.47,2,y]],dark,dark,[],null,null,[],{N:NS});
   box(t,-2.4,-1.85,sd>0?1:-1.45,sd>0?1.45:-1,2.22,2.6,dark);
  }
  /* the coaxial mast from the gearbox up through both hubs at the battle's rotors (rotors.ts rotorZ: the lower at 3.5 m, the
     upper at 4.68, the cap's top at 4.93, Kamov's height), the swashplates under each hub (the blades are rotor-look.ts's,
     turning) */
  const disc=(z0        ,z1        ,r        ,col     )=>loftCut(t,[1,.866,.5,0,-.5,-.866,-1].map((f,i)=>[f*r,Math.max(.01,r*[.04,.5,.866,1,.866,.5,.04][i]),z0,z1,8,(z0+z1)/2,8]),col,col,[],null,null,[],{N:NM});
  bar(t,[0,0,3.25],[0,0,4.8],.1,dark);
  disc(3.28,3.36,.32,dark);disc(3.41,3.59,.36,dark);disc(3.88,3.96,.26,dark);disc(4.59,4.77,.36,dark);disc(4.77,4.93,.2,dark);
  /* the stub wings at mid-height, 7.34 m across over their tips' pods (Kamov's span), two pylons under each: the outer with
     the B-8V20 rocket pod, 2.6 m long and 0.52 across, its blunt front with the tubes' mouths ahead of the wing (rotors.ts
     s8, where they fire from); the inner bare */
  for(const sd of [-1,1]){
   box(t,-1.6,-.3,sd>0?.7:-3.42,sd>0?3.42:-.7,1.87,2.03,top);
   loftCut(t,[[-.1,.04,1.9,2,2,1.95,2,sd*3.55],[-.25,.11,1.83,2.07,2.2,1.95,2.2,sd*3.55],[-1.6,.12,1.83,2.07,2.2,1.95,2.2,sd*3.55],[-1.8,.06,1.88,2.02,2,1.95,2,sd*3.55]],dark,dark,[],null,null,[],{N:NM});
   for(const py of [1.85,2.6])box(t,-1.3,-.45,sd*py-.05,sd*py+.05,1.76,1.87,dark);
   const y=sd*2.6;
   loftCut(t,[[.62,.2,1.3,1.7,2,1.5,2,y],[.6,.26,1.24,1.76,2,1.5,2,y],[-1.6,.26,1.24,1.76,2,1.5,2,y],[-1.95,.12,1.38,1.62,2,1.5,2,y],[-2.05,.04,1.46,1.54,2,1.5,2,y]],pod,pod,[],null,null,[],{N:NS});
   if(!LO)loftCut(t,[[.635,.19,1.31,1.69,2,1.5,2,y],[.625,.19,1.31,1.69,2,1.5,2,y]],dark,dark,[],null,null,[],{N:NS});
  }
  /* the 2A42 on its mount low on the starboard side ahead of the wing, its muzzle where rotors.ts fires it */
  box(t,-.6,.3,.72,1.02,1,1.32,dark);bar(t,[.3,.95,1.15],[1.9,.95,1.15],.04,dark);bar(t,[.3,.95,1.15],[.85,.95,1.15],.07,dark);
  /* the GOES-451's ball under the chin behind the radar's nose (sights.ts), its window to the front */
  loftCut(t,[1,.87,.5,0,-.5,-.87,-1].map((f,i)=>{const s=[.06,.5,.87,1,.87,.5,.06][i]*.3;return[3.5+f*.3,s,.92-s,.92+s,2,.92,2];}),c('#3b413c'),c('#3b413c'),[],null,null,[],{N:NM});
  if(!LO)box(t,3.77,3.81,-.11,.11,.82,1.02,glass,'glass');
  /* the fin from the boom's end, swept back to its tip 4.5 m up, an aerofoil 0.96 m deep at its root and 0.47 at its tip,
     its leading edge 7.85 m behind the mast at the lower rotor's height (rotors.ts fin; flight.ts has its middle 8.1 m
     behind the mast); the stabiliser across the boom ahead of it, 2.9 m across, an end plate standing at each tip (EST
     from the three-view) */
  {const Ls=[[[-7.29,0],[-7.4,.06],[-7.75,.065],[-8.25,.02],[-8.25,-.02],[-7.75,-.065],[-7.4,-.06]],[[-8.28,0],[-8.34,.04],[-8.5,.045],[-8.75,.015],[-8.75,-.015],[-8.5,-.045],[-8.34,-.04]]],Z=[2.2,4.5],ref=[-8,0,3.3];
   const R=Ls.map((L,k)=>L.map((q     )=>[q[0],q[1],Z[k]])),n=R[0].length;
   for(let i=0;i<n;i++){const j=(i+1)%n,a=R[0][i],b=R[0][j],cc=R[1][j],d=R[1][i];t.push([a,b,cc,top,ref,'part'],[a,cc,d,top,ref,'part']);}
   for(let i=1;i<n-1;i++)t.push([R[1][0],R[1][i+1],R[1][i],top,[-8.5,0,4.2],'part']);}
  box(t,-6.05,-5,-1.45,1.45,2.24,2.32,top);
  for(const sd of [-1,1])box(t,-6.1,-5.15,sd>0?1.42:-1.48,sd>0?1.48:-1.42,1.98,2.68,top);
  /* (Round 7.129) the nose wheel under the cockpit and the main wheels either side behind the mast, each on its leg, a brace
     from each main leg in to the fuselage's side (EST: the track 2.6 m, the wheelbase 3.9, none published) */
  {const G=gearCols(c);wheelLeg(t,3,0,.24,.16,.97,G);
   for(const sd of [-1,1]){wheelLeg(t,-.9,sd*1.3,.33,.2,.95,G);bar(t,[-.9,sd*1.15,.4],[-.75,sd*.72,1.2],.05,G.strut,'strut');}}
 }else{
  const top=c('#4d574c'),belly=c('#626b5f'),dark=c('#262b29'),glass=c('#2c3f4a');
  loft(t,[[6.6,.2,1.1,1.6],[6,.85,.8,2.3],[4.5,1.15,.8,2.65],[1.5,1.2,.75,2.7],[-1.5,1,.95,2.6],[-3,.5,1.35,2.35],[-7,.3,1.55,2.2],[-7.4,.25,1.6,2.15]],top,belly);
  box(t,3.6,5.9,-1,1,1.9,2.6,glass,'glass');
  box(t,-.9,2.3,-1.45,-.7,1.85,2.75,top);box(t,-.9,2.3,.7,1.45,1.85,2.75,top);
  box(t,-.6,.8,-.6,.6,2.6,3.4,top);box(t,-.25,.25,-.25,.25,3.3,5.1,dark);
  /* the stub wings and their pods */
  box(t,-.4,.9,-3.4,3.4,1.25,1.45,top);
  for(const s of [-1,1]){box(t,-.6,1.5,s*2.2-.22,s*2.2+.22,.8,1.25,dark);box(t,-.6,1.5,s*3.1-.2,s*3.1+.2,.8,1.25,dark);}
  /* the fin, the stabiliser with its end plates */
  box(t,-7.3,-6.3,-.15,.15,1.6,4.2,top);box(t,-6.6,-5.8,-1.6,1.6,2,2.15,top);
  /* (Round 7.129) the nose wheel and the main wheels, each on its leg (their sizes judged from pictures, not published) */
  {const G=gearCols(c);wheelLeg(t,1.8,0,.25,.17,.9,G);wheelLeg(t,-.1,-1.175,.33,.22,.8,G);wheelLeg(t,-.1,1.175,.33,.22,.8,G);}
 }
 for(const T of t){const [a,b,c,,r]=T,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],o=[(a[0]+b[0]+c[0])/3-r[0],(a[1]+b[1]+c[1])/3-r[1],(a[2]+b[2]+c[2])/3-r[2]];
  if(n[0]*o[0]+n[1]*o[1]+n[2]*o[2]<0){n[0]=-n[0];n[1]=-n[1];n[2]=-n[2];}
  T.push(n);}
 /* (The remodel 7.237) a type whose clamshell's leaves are its own skin (the Mi-8's, leafCut): the skin and its lining in
    the leaves' place taken out of the hull, port and starboard, to be drawn swung on their hinges (drawRotor) */
 const LC=(t       ).leafCut;
 if(LC){const L         =[[],[]],keep       =[],N=LC.N,j=Math.round(3*N/32);
  /* by each face's place round its ring (loftCut's tag, k from the starboard side's widest point, up over the top and
     down the port side): the leaves the whole underside and three faces of 32 up each side from its widest, the port
     leaf from there round to the keel and the starboard from the keel back up, so that their edge runs along a ring's
     row from the sill to the boom (cut at a height, it ran in teeth across the rows) */
  const leafOf=(k        )=>k>=N/2-j&&k<3*N/4?0:k>=3*N/4||k<j?1:-1;
  for(const T of t){
   const s=T.k!=null&&(T[5]==='skin'||T[5]==='lining')?leafOf(T.k):-1,cx=(T[0][0]+T[1][0]+T[2][0])/3;
   if(s>=0&&cx>LC.x0&&cx<LC.x1)L[s].push(T);else keep.push(T);
  }
  const secs=(t       ).secs,doorCol=(t       ).doorCol,doorPane=(t       ).doorPane;
  t.length=0;for(const T of keep)t.push(T);
  Object.assign(t,{secs,doorCol,doorPane,leaves:{hinge:LC.hinge,L}});}
 /* (The V-22, rebuilt 7.261) a type whose ramp and upper door are its own skin (the MV-22's, rampCut): the bottom quarter of each
    ring (loftCut's tag) between their ends taken out of the hull, the skin and its lining, to be drawn turned on their
    hinges (drawRotor) */
 const RC=(t       ).rampCut;
 if(RC){const keep       =[],R       =[],U       =[],N=RC.N,under=(k        )=>k>=5*N/8&&k<7*N/8;
  for(const T of t){
   const s=T.k!=null&&(T[5]==='skin'||T[5]==='lining')&&under(T.k),cx=(T[0][0]+T[1][0]+T[2][0])/3;
   if(s&&cx>RC.r[0]&&cx<RC.r[1])R.push(T);else if(s&&cx>RC.u[0]&&cx<RC.u[1])U.push(T);else keep.push(T);
  }
  const extra={secs:(t       ).secs,doorCol:(t       ).doorCol,doorPane:(t       ).doorPane};
  t.length=0;for(const T of keep)t.push(T);
  Object.assign(t,extra,{ramp:[{hinge:RC.hinge,max:RC.rMax,L:R},{hinge:RC.uh,max:RC.uMax,L:U}]});}
 MESH[key]=t;return t;
}
/* The aircraft as drawn this frame (cabin.ts pose: the battle's place between the steps, with an attitude of its own that
   banks into a turn at a helicopter's rate), and its frame onto the world. Without the cabin's file, the battle's own place
   and attitude. Positive roll puts the starboard side down: until Aboard 7.4.3 it lifted it, and every Mi-8 banked the
   wrong way in every turn. */
/* (The conversion 7.196) A tilt-rotor's two nacelles, made once as they stand up and drawn each frame turned about their
   pivot (the type's nacelle.pivot) as far forward as the battle has them: eight-sided, the engine's intake and exhaust dark
   at their ends, and the spinners up to each hub. Each vertex is given from the pivot (x and z from it, y the battle's),
   so that a turn about the pivot's own y axis puts it where it is; the normals of faces seen from inside follow the same
   turn. Until 7.196 they stood up in the hull's own mesh. */
const NAC     ={};
function nacelleMesh(T     ,A     ){
 if(NAC.mesh)return NAC.mesh;
 const t       =[],c=(s     )=>A.col(s),top=c('#5d6468'),belly=c('#6b7276'),dark=c('#262b2d');
 const N=T.nacelle,px=N.pivot[0],pz=N.pivot[1],hz=T.rotorZ[0];
 /* (The V-22, rebuilt 7.261) each nacelle as the three-view has it standing up: 1.8 m deep and 1.3 m across (Boeing's 15.52 m
    over the nacelles' outsides, less the hubs' 14.17 m), from 1.3 m under its pivot, where the engine's exhaust leaves
    downward, rounded at both ends, up to the proprotor's gearbox under the hub; the spinner a dome over the hub, 1.06 m
    across at its foot and 0.62 m high; the engine's intake a dark grille on its after side under the gearbox (EST). It
    had been an eight-sided drum 1.1 m across from 0.65 m under the pivot, the spinner a cone 0.3 m high. */
 const nacelle=(cy        )=>{
  const n=16,cx=.25,P=(k        ,z        ,sx        ,sy        )=>{const a=k/n*Math.PI*2;return[cx+sx*Math.cos(a),cy+sy*Math.sin(a),z];};
  const rings=[[pz-1.3,.5,.4],[pz-1.18,.8,.58],[pz-.95,.9,.65],[hz-.6,.9,.65],[hz-.35,.78,.6],[hz-.12,.58,.55],[hz-.1,.53,.53],[hz+.1,.52,.52],[hz+.3,.45,.45],[hz+.45,.34,.34],[hz+.56,.2,.2]];
  for(let r=0;r<rings.length-1;r++){const [za,ax,ay]=rings[r],[zb,bx,by]=rings[r+1],spin=r>=6,ref=[cx,cy,(za+zb)/2+(spin?-.3:0)];
   for(let k=0;k<n;k++){const a0=P(k,za,ax,ay),a1=P(k+1,za,ax,ay),b0=P(k,zb,bx,by),b1=P(k+1,zb,bx,by),col=spin?dark:k>=n/2?top:belly;t.push([a0,a1,b1,col,ref,'part'],[a0,b1,b0,col,ref,'part']);}}
  /* the exhaust's mouth at the foot, the spinner's point at the top */
  const [z0,s0x,s0y]=rings[0],[zt,stx,sty]=rings[rings.length-1],tip=[cx,cy,hz+.62];
  for(let k=0;k<n;k++){t.push([[cx,cy,z0-.02],P(k+1,z0,s0x,s0y),P(k,z0,s0x,s0y),dark,[cx,cy,z0+1],'part']);t.push([P(k,zt,stx,sty),P(k+1,zt,stx,sty),tip,dark,[cx,cy,zt-.3],'part']);}
  box(t,cx-.93,cx-.86,cy-.32,cy+.32,hz-1.05,hz-.62,dark);
 };
 for(const hb of T.hubs)nacelle(hb[1]);
 for(const T3 of t){const [a,b,cc,,r]=T3,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[cc[0]-a[0],cc[1]-a[1],cc[2]-a[2]];
  const nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],o=[(a[0]+b[0]+cc[0])/3-r[0],(a[1]+b[1]+cc[1])/3-r[1],(a[2]+b[2]+cc[2])/3-r[2]];
  if(nn[0]*o[0]+nn[1]*o[1]+nn[2]*o[2]<0){nn[0]=-nn[0];nn[1]=-nn[1];nn[2]=-nn[2];}
  T3.push(nn);}
 /* from the pivot */
 for(const T3 of t)for(let i=0;i<3;i++){const p=T3[i];T3[i]=[p[0]-px,p[1],p[2]-pz];}
 return NAC.mesh=t;
}
/* the turn of a tilt-rotor's nacelles from up (rad: 0 up, pi/2 forward), and a point of the nacelle mesh put where it is */
function nacTurn(h     ){const RS=(window       ).CinderRotors;return Math.PI/2-(RS&&RS.nacelleOf?RS.nacelleOf(h):Math.PI/2);}
function nacPut(T     ,d        ,p     ){const c=Math.cos(d),s=Math.sin(d),N=T.nacelle;return[N.pivot[0]+p[0]*c+p[2]*s,p[1],N.pivot[1]-p[0]*s+p[2]*c];}
function poseOf(h     ){
 if(window.CinderCabin)return CinderCabin.pose(h);
 const P     ={x:h.x,y:h.y,base:sim.rotorBase(h),angle:h.angle,pitch:h.pitch||0,roll:h.roll||0,rotorPhase:h.rotorPhase,tailPhase:h.tailPhase,speed:h.speed,state:h.state};
 P.leg=window.CinderFlight&&CinderFlight.legReach?CinderFlight.legReach(h):0;
 P.rolled=window.CinderFlight&&CinderFlight.wheelRolled?CinderFlight.wheelRolled(h):0;
 P.ca=Math.cos(P.angle);P.sa=Math.sin(P.angle);P.cp=Math.cos(P.pitch);P.sp=Math.sin(P.pitch);P.cr=Math.cos(P.roll);P.sr=Math.sin(P.roll);
 return P;
}
/* local -> world: roll about x, pitch about y (nose up), through a point 2 m up, then the heading */
function xf(P     ){
 if(window.CinderCabin)return (p     )=>CinderCabin.toWorld(P,p);
 return (p     )=>{const [x,y,z]=p;
  /* roll */ const y1=y*P.cr+(z-2)*P.sr,z1=-y*P.sr+(z-2)*P.cr+2;
  /* pitch */ const x2=x*P.cp-(z1-2)*P.sp,z2=x*P.sp+(z1-2)*P.cp+2;
  return[P.x+x2*P.ca-y1*P.sa,P.y+x2*P.sa+y1*P.ca,P.base+z2];};
}
/* A ditched aircraft (Pristan 7.10) turns over as it goes down, further than any crash's drawn bank: its roll is the
   battle's own, on a copy of the frame drawn this frame. */
function wreckPose(h     ,P     ){
 if(!h.sink)return P;
 const Q={...P,roll:h.roll||0};
 if(window.CinderCabin&&CinderCabin.frameOf)return CinderCabin.frameOf(Q);
 Q.cr=Math.cos(Q.roll);Q.sr=Math.sin(Q.roll);return Q;
}
/* (Seen aboard) How far the eye is from an aircraft: a man's eye or the free camera's; on the map, half the ground the view
   spans, so a map zoomed in on it is near. Near, its hull is drawn open and its cabin, its crew and its riders behind it. */
const NEAR_EYE=120;
function eyeDist(h     ,A     ){
 const POV=window.CinderGL&&CinderGL.pov;
 if(POV&&POV.free&&POV.free.on)return Math.hypot(h.x-POV.free.x,h.y-POV.free.y);
 if(POV&&POV.on)return Math.hypot(h.x-POV.eye.x,h.y-POV.eye.y);
 const v=A.view;return v&&v.x1>v.x0?Math.max(v.x1-v.x0,v.y1-v.y0)/2:1e9;
}
function nearEye(h     ,A     ){
 const cab=window.CinderGL&&CinderGL.cabin;
 if(!cab||!cab.draw||h.state==='DOWN'||h.state==='GONE'||!window.CinderCabin||!CinderCabin.cabinOf||!CinderCabin.cabinOf(h))return false;
 return eyeDist(h,A)<NEAR_EYE;
}
/* (Wheels 7.121, Round 7.129) The wheels and their legs as the battle has them. Each wheel is drawn where it stands at
   the type's usual weight (its foot at 0 in the aircraft's frame) and moved along the aircraft's own up by how far its
   legs reach below that (the pose's leg: flight.ts legReach, the battle's stroke), the whole wheel together, and turned
   about its axle by how far it has rolled over its radius (the pose's rolled: flight.ts wheelRolled), its top forward
   as it rolls forward; a strut's foot (below its middle) moves with its wheel and its top stays in the hull, so the leg
   slides shorter and longer. The legs are one under it in the battle (flight.ts ROTOR legs): every wheel moves by the
   same. A wreck's legs stay where they are. */
function gearOf(P     ,down     ){return{leg:down?0:P.leg||0,turn:P.rolled||0,R:-1,c:1,s:0};}
/* (The remodel 7.237) How far an aircraft's clamshell stands open, 0 shut to 1 open, eased: its leaves swing open while it
   stands on the ground with its men coming and going (landed, unloading, boarding) and shut otherwise, at the pace of
   cabin.ts's K.leaves (1.5 s from shut to open), on the battle's clock as it is drawn; where each one is kept here, by
   the aircraft, for the drawing alone. */
const LEAF_OPEN     ={LANDED:1,UNLOADING:1,BOARDING:1},LEAF=new WeakMap                         ();
function leavesOpen(h     ){
 const TW=window.CinderTween,t=TW&&TW.valid?TW.time:sim.time,want=LEAF_OPEN[h.state]?1:0,CC=window.CinderCabin,K=CC&&CC.K&&CC.K.leaves||1.5;
 let L=LEAF.get(h);
 if(!L){L={k:want,t};LEAF.set(h,L);}
 const dt=Math.max(0,Math.min(1,t-L.t));L.t=t;
 L.k=want>L.k?Math.min(want,L.k+dt/K):Math.max(want,L.k-dt/K);
 return L.k*L.k*(3-2*L.k);
}
function gearP(G     ,T     ,p     ){
 const what=T[5];
 if(what==='wheel'){
  const r=T[4];
  if(r[2]!==G.R){G.R=r[2];const th=G.turn/r[2];G.c=Math.cos(th);G.s=Math.sin(th);}
  const dx=p[0]-r[0],dz=p[2]-r[2];
  return[r[0]+dx*G.c+dz*G.s,p[1],r[2]-dx*G.s+dz*G.c-G.leg];
 }
 if(what==='strut'&&G.leg&&p[2]<T[4][2])return[p[0],p[1],p[2]-G.leg];
 return p;
}
/* a wheel's face turned with it (for the faces seen from inside) */
function gearN(G     ,T     ,n     ){if(T[5]!=='wheel')return n;gearP(G,T,T[4]);return[n[0]*G.c+n[2]*G.s,n[1],-n[0]*G.s+n[2]*G.c];}
/* (Through the blades 7.193) One rotor of an aircraft of parts (rotor-look.ts rotorsOf): its blades turned dth (rad) in this
   picture and at phase now, through the aircraft's frame X. A main rotor's disc lies level in its frame at its hub, a
   tail rotor's stands in x-z beside the fin (a little out from it, as it was drawn); a downed one's blades droop, their
   tips 0.6 m down and short of their reach (as before). Seen whole, the blades are solid triangles (with depth and a
   shadow) and a thin bar along each for its thickness, seen edge on; otherwise they are the veil's, each vertex as dark
   as rotor-look.ts has it. */
function rotorDraw(A     ,X     ,T     ,ro     ,dth        ,phase        ,down     ){
 /* (The remodel 7.224, piece two) a tail rotor with its cant given (rotors.ts T.tail.cant; the H-60's) is drawn where it is
    struck, its disc leaning its top toward the fin by the cant; the others still 0.3 m out from their fins, upright, as they
    were drawn, until their own remodel */
 const RL=(window       ).CinderRotorLook,L=ro.look,hub=ro.hub,R=L.R,cant=ro.tail&&T.tail.cant!=null?T.tail.cant:null,sd=ro.tail?Math.sign(T.tail.y||-1):0;
 const ty=ro.tail?(cant!=null?T.tail.y:T.tail.y+.3*sd):0,cs=cant!=null?Math.sin(cant):0,cc=cant!=null?Math.cos(cant):1;
 /* (The conversion 7.196) a tilted disc (ro.axis, rotors.ts axisOf): its blades' zero square to its axis in the plane of
    the nose, [a_z, 0, -a_x], as its blade strikes read it */
 const ax=ro.axis,e1=ax?[ax[2],0,-ax[0]]:null;
 const at=(u        ,v        )=>{
  if(ro.tail)return X([hub[0]+u,ty-v*sd*cs,hub[2]+v*cc]);
  if(down){const r=Math.hypot(u,v)/R;return X([hub[0]+u*.8,hub[1]+v*.8,hub[2]-.6*r]);}
  if(e1)return X([hub[0]+u*e1[0],hub[1]+v,hub[2]+u*e1[2]]);
  return X([hub[0]+u,hub[1]+v,hub[2]]);
 };
 const c0=at(0,0),c1=ro.tail?(cant!=null?X([hub[0],ty+sd*cc,hub[2]+cs]):X([hub[0],ty+1,hub[2]])):ax&&!down?X([hub[0]+ax[0],hub[1]+ax[1],hub[2]+ax[2]]):X([hub[0],hub[1],hub[2]+1]),col=A.col('#1d2120');
 if(RL.toBattle(A,L,dth,phase,at,[c1[0]-c0[0],c1[1]-c0[1],c1[2]-c0[2]],col)){
  const r0=(L.root!=null?L.root:RL.ROOT)*R;
  for(let b=0;b<L.blades;b++){const a=phase+b/L.blades*Math.PI*2,p=at(Math.cos(a)*r0,Math.sin(a)*r0),q=at(Math.cos(a)*R,Math.sin(a)*R);A.seg(p[0],p[1],p[2],q[0],q[1],q[2],.07,1,col,0);}
 }
}
function drawRotor(h     ,A     ,now     ,near     ){
 const T=h.type,P=wreckPose(h,poseOf(h)),X=xf(P),down=h.state==='DOWN';
 const G=gearOf(P,down);
 const cab0=window.CinderGL&&CinderGL.cabin,inside0=!!(cab0&&cab0.inside(h));
 const mesh=meshOf(h.kind,A,near||inside0,!(near||inside0)&&eyeDist(h,A)>DISTANT?2:0),dim=down?A.col('#232624'):0;
 /* From inside (river-cabin.js): the hull without its glass and without the faces turned away from the eye, so the
    cabin drawn round the eye shows the world through its holes, and through them the tanks, the wheels and the boom;
    then the cabin itself */
 const cab=window.CinderGL&&CinderGL.cabin,inside=!!(cab&&cab.inside(h));
 if(inside){
  /* the eye in the aircraft's frame, and each face drawn only if the eye is on its outer side */
  const e=CinderGL.pov.eye,L=CinderCabin.toLocal(P,[e.x,e.y,e.z]);
  for(const T of mesh){
   const [a0,b,c,col,,what,n0]=T,gear=what==='wheel'||what==='strut',a=gear?gearP(G,T,a0):a0,n=gear?gearN(G,T,n0):n0;
   /* (From every seat) the glazing's frames seen from inside too: the posts a pilot looks out between */
   if(what==='glass'||what!=='frame'&&n[0]*(L[0]-a[0])+n[1]*(L[1]-a[1])+n[2]*(L[2]-a[2])<=0)continue;
   if(gear)A.tri(X(a),X(gearP(G,T,b)),X(gearP(G,T,c)),down?dim:col,0);else A.tri(X(a),X(b),X(c),down?dim:col,0);
  }
  /* (The conversion 7.196) a tilt-rotor's nacelles as they stand, the faces turned toward the eye */
  if(T.nacelle){
   const d=nacTurn(h),cd=Math.cos(d),sd=Math.sin(d);
   for(const Q of nacelleMesh(T,A)){
    const a=nacPut(T,d,Q[0]),n0=Q[6],n=[n0[0]*cd+n0[2]*sd,n0[1],-n0[0]*sd+n0[2]*cd];
    if(n[0]*(L[0]-a[0])+n[1]*(L[1]-a[1])+n[2]*(L[2]-a[2])<=0)continue;
    A.tri(X(a),X(nacPut(T,d,Q[1])),X(nacPut(T,d,Q[2])),down?dim:Q[3],0);
   }
  }
  cab.draw(h,A,P);
 }
 else{
  for(const T of mesh){const [a,b,c,col,,what]=T;if(what==='wheel'||what==='strut')A.tri(X(gearP(G,T,a)),X(gearP(G,T,b)),X(gearP(G,T,c)),down?dim:col,0);else A.tri(X(a),X(b),X(c),down?dim:col,0);}
  /* (The conversion 7.196) a tilt-rotor's nacelles as they stand */
  if(T.nacelle){const d=nacTurn(h);for(const Q of nacelleMesh(T,A))A.tri(X(nacPut(T,d,Q[0])),X(nacPut(T,d,Q[1])),X(nacPut(T,d,Q[2])),down?dim:Q[3],0);}
  /* (Seen aboard) its cabin behind its openings: the men in their seats as they ride, its crew at their places */
  if(near&&cab){if(window.CinderCabin&&CinderCabin.near)CinderCabin.near(h,sim.time);cab.draw(h,A,P,true);}
 }
 {const LD=(window.CinderGL       )&&(window.CinderGL       ).lampDraw;if(LD&&LD.nose&&near&&!inside)LD.nose(h,X);}   // (By their own light 7.422) the lamp under its nose
 /* (The remodel 7.237) a clamshell's two leaves (the Mi-8's: its pod's own skin, meshOf leaves), each swung out about its
    hinge, upright at the sill's side, as far as it stands open: the port leaf's tail out to port, the starboard's to
    starboard, 86 degrees at most; from inside, the faces turned away from the eye left out as the hull's are */
 const LV=mesh.leaves;
 if(LV){
  const th=1.5*leavesOpen(h),Li=inside?CinderCabin.toLocal(P,[CinderGL.pov.eye.x,CinderGL.pov.eye.y,CinderGL.pov.eye.z]):null;
  for(let s=0;s<2;s++){
   const sd=s?1:-1,hx=LV.hinge[0],hy=sd*LV.hinge[1],ph=-sd*th,c=Math.cos(ph),sn=Math.sin(ph);
   const R=(p     )=>[hx+(p[0]-hx)*c-(p[1]-hy)*sn,hy+(p[0]-hx)*sn+(p[1]-hy)*c,p[2]];
   for(const T of LV.L[s]){
    const a=R(T[0]);
    if(Li){const n0=T[6],n=[n0[0]*c-n0[1]*sn,n0[0]*sn+n0[1]*c,n0[2]];if(n[0]*(Li[0]-a[0])+n[1]*(Li[1]-a[1])+n[2]*(Li[2]-a[2])<=0)continue;}
    A.tri(X(a),X(R(T[1])),X(R(T[2])),down?dim:T[3],0);
   }
  }
 }
 /* (The V-22, rebuilt 7.261) its ramp and its upper door (the MV-22's: its tail's own underside, meshOf ramp), each turned on its
    hinge across the hull as far as they stand open: the ramp down until its end meets the ground, the door up into the
    tail; from inside, the faces turned away from the eye left out as the hull's are */
 const RPs=mesh.ramp;
 if(RPs){
  const o=leavesOpen(h),Li=inside?CinderCabin.toLocal(P,[CinderGL.pov.eye.x,CinderGL.pov.eye.y,CinderGL.pov.eye.z]):null;
  for(const Q of RPs){
   const an=Q.max*o,c=Math.cos(an),sn=Math.sin(an),hx=Q.hinge[0],hz=Q.hinge[1];
   const R=(p     )=>[hx+(p[0]-hx)*c-(p[2]-hz)*sn,p[1],hz+(p[0]-hx)*sn+(p[2]-hz)*c];
   for(const T of Q.L){
    const a=R(T[0]);
    if(Li){const n0=T[6],n=[n0[0]*c-n0[2]*sn,n0[1],n0[0]*sn+n0[2]*c];if(n[0]*(Li[0]-a[0])+n[1]*(Li[1]-a[1])+n[2]*(Li[2]-a[2])<=0)continue;}
    A.tri(X(a),X(R(T[1])),X(R(T[2])),down?dim:T[3],0);
   }
  }
 }
 /* (Mount up 7.150) its sliding doors where the battle has them on their rails (doors.ts), each with its window ((The remodel
    7.224) one pane in the door's middle, 0.8 m by 0.46, as a Black Hawk's: it had been a strip the door's length) */
 const VDr=CinderSim.Simulation.vehicleDoorModel;
 if(mesh.secs&&VDr&&VDr.view){
  const L=VDr.view(sim,h),TW=window.CinderTween,al=TW&&TW.valid?TW.alpha:1,tmp       =[];
  if(L)for(const d of L){
   if(d.s.kind!=='slide')continue;
   const sl=d.th0+(d.th-d.th0)*al,x1=d.s.p[0]-sl,x0=x1-d.s.w,z0=d.s.p[2],z1=z0+d.s.h,sd=d.s.side;
   skinPanel(tmp,mesh.secs,x0,x1,z0,z1,sd,.03,mesh.doorCol[0]);
   /* (The remodel 7.237) a Mi-8's door has one round window at the cabin's window line (doorPane: its height over the
      door's foot, its radius, its rubber) */
   const DP=mesh.doorPane;
   if(DP)roundPane(tmp,mesh.secs,(x0+x1)/2,z0+DP[0],DP[1],sd,.04,mesh.doorCol[1],DP[2]);
   else skinPanel(tmp,mesh.secs,x0+.45,x1-.45,z0+.72,z1-.12,sd,.04,mesh.doorCol[1],'glass');
  }
  for(const T of tmp){const [a,b,c,col]=T;A.tri(X(a),X(b),X(c),down?dim:col,0);}
 }
 /* (Through the blades 7.193) the rotors, each as rotor-look.ts draws a turning rotor: its blades smeared over the angle
    they turn in this picture, at the speed the battle turns them (rotorSpin: nothing while it is parked, coming up as it
    starts, running down when it is down), each the hand its type turns it. Until now a disc of one grey over the whole
    circle stood on every one, parked or turning, written into the depth so that the cloud behind it was cut away, with
    the blades on it as round bars as thick as half their chord, at whatever angle the picture caught them; and every tail
    rotor had three blades whatever its type has. (Face on) a Ka-52 whose crew have ejected has had its blades cut away
    first (ejection.ts): none to draw. */
 const RL=(window       ).CinderRotorLook;
 if(RL&&!h.bladesGone){
  const spin=sim.rotorSpin?sim.rotorSpin(h):1,tau=A.exposure||RL.STILL;
  /* (The conversion 7.196) a tilt-rotor's discs on their hubs and axes as its nacelles stand (rotors.ts hubOf, axisOf) */
  const RS=(window       ).CinderRotors,nac=T.nacelle&&RS&&RS.nacelleOf?RS.nacelleOf(h):null;
  for(const ro of RL.rotorsOf(T)){
   if(ro.tail&&h.parts.tailRotor&&h.parts.tailRotor.lost)continue;
   const om=ro.rpm/60*Math.PI*2*spin;
   const pr=nac!=null&&!ro.tail?{...ro,hub:RS.hubOf(T,ro.k,nac),axis:RS.axisOf(T,ro.k,nac)}:ro;
   rotorDraw(A,X,T,pr,ro.hand*om*tau,ro.hand*(ro.tail?P.tailPhase:P.rotorPhase),down);
  }
 }
 /* a burning one: flame at the tanks, smoke behind */
 if(h.fire>0){
  for(let k=0;k<6;k++){const t=((now*.7+k/6)%1),p=X([-1-t*6,0,2+t*3]);A.particle(p[0],p[1],p[2]+t*4,1.2+t*4,A.col('#1a1918'),0,1,0,k);}
  const f=X([1,1.6,1]);A.glowParticle(f[0],f[1],f[2],1.4,A.col('#ff9a3acc'),3);
 }
 /* the rotor wash: dust thrown up round it when it is low (Downwash: the battle's own dust instead, lifted by its wash into
    the smoke field and drawn with it, wherever the ground is loose) */
 const SW=CinderSim.Simulation,washDust=SW.rotorWashModel&&SW.rotorWashModel.on===true&&SW.smokeFieldModel&&SW.smokeFieldModel.on===true;
 if(!down&&h.h<8&&!washDust){
  const g=sim.heightAt?sim.heightAt(P.x,P.y):0,k=1-h.h/8;
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2+now*.6,r=T.rotorR*(.7+((now*.9+i*.37)%1)*.6);
   A.particle(P.x+Math.cos(a)*r,P.y+Math.sin(a)*r,g+.6,2.4*k,A.col('#a49a8226'),0,1,0,i);}
 }
}

/* ---- the ropes, the cable and the men on them (Pristan 7.10) ------------------------------------------------------------ */

/* A fast rope is about 50 mm of braided wool-and-nylon, the hoist's cable 5 mm of steel; the colours EST. */
const ROPE_W=.05,CABLE_W=.012,COIL=5;
let ROPE_C=0,CABLE_C=0,HOOK_C=0,LITTER_C=0;
function lineCols(A     ){if(!ROPE_C){ROPE_C=A.col('#3d3a2e');CABLE_C=A.col('#8a8e8c');HOOK_C=A.col('#c2632a');LITTER_C=A.col('#b0b4a6');}}
/* The ground under a point, and the water's surface where there is water. */
const gAt=(x     ,y     )=>sim.heightAt?sim.heightAt(x,y):0;
const surfAt=(x     ,y     )=>gAt(x,y)+(sim.waterDepth?sim.waterDepth(x,y):0);
/* The moment drawn is a little before the battle's last step (draw-tween.js): a man going down the rope at five metres a
   second is drawn where he was then, not a step ahead. */
const lagOf=(A     )=>Math.max(0,Math.min(.2,sim.time-(A.dT?A.dT():sim.time)));
function drawRopes(h     ,A     ,P     ,X     ){
 const R=h.rope;if(!R||!(R.state==='DEPLOY'||R.state==='GO'||R.state==='CLEAR'))return;
 for(const r of R.ropes){
  if(!r.foot)continue;
  const top=X(r.at),fx=r.foot.x,fy=r.foot.y,g=gAt(fx,fy);
  /* (On the rope 7.114) a rope that is a body (rope.ts): along its links as the battle has them hang, from the bar as drawn
     this frame, the wash and the wind in them and the rest of it lying on the ground */
  if(r.body&&r.body.n){
   const n=r.body.n;let px=top[0],py=top[1],pz=top[2];
   for(let i=1;i<n.length;i++){const q=n[i],qz=Math.max(q.z,gAt(q.x,q.y)+.03);A.seg(px,py,pz,q.x,q.y,qz,ROPE_W,1,ROPE_C,0);px=q.x;py=q.y;pz=qz;}
   continue;
  }
  /* from the bar to the ground, and the spare lying in a few loose turns at its foot; pulled straight by a man on it */
  const loaded=r.men.length>0,mid=[(top[0]+fx)/2+(loaded?0:.25*Math.sin(sim.time*.9+r.k)),(top[1]+fy)/2,(top[2]+g)/2];
  A.seg(top[0],top[1],top[2],mid[0],mid[1],mid[2],ROPE_W,1,ROPE_C,0);A.seg(mid[0],mid[1],mid[2],fx,fy,g+.04,ROPE_W,1,ROPE_C,0);
  for(let k=0;k<COIL;k++){const a=k*1.7+r.k,b=a+1.6;A.seg(fx+Math.cos(a)*.35,fy+Math.sin(a)*.35,g+.04,fx+Math.cos(b)*.35,fy+Math.sin(b)*.35,g+.04,ROPE_W,1,ROPE_C,0);}
 }
}
/* The ropes after the aircraft has let them go: lying along the ground where they fell. */
function drawDropped(h     ,A     ){
 const R=h.rope,D=R&&R.dropped;if(!D)return;
 for(const d of D){
  if(!A.inView(d.x,d.y,d.len))continue;
  const n=6;let px=d.x,py=d.y;
  for(let k=1;k<=n;k++){const t=k/n,a=d.angle+Math.sin(k*1.9+d.x)*.5,x=px+Math.cos(a)*d.len/n,y=py+Math.sin(a)*d.len/n;
   A.seg(px,py,gAt(px,py)+.03,x,y,gAt(x,y)+.03,ROPE_W,1,ROPE_C,0);px=x;py=y;}
 }
}
/* The hoist: the cable from the boom down to the hook at the length the battle has paid out, and on the hook the
   penetrator's orange body or the litter's basket. */
function drawCable(h     ,A     ,P     ,X     ){
 const Q=h.hoist,T=h.type;if(!Q||!T.hoist||Q.phase==='POSITION'||Q.phase==='DONE'||!Q.hung||!Q.hung.length)return;
 const boom=X(T.hoist),arm=X([T.hoist[0],T.hoist[1]-.55,T.hoist[2]]);
 /* the hook is a man's hang over the feet of the man on it (rotors.ts ropeModel.hoist.hang) */
 const RMd=window.CinderSim&&CinderSim.Simulation.ropeModel,hang=RMd&&RMd.hoist?RMd.hoist.hang:1.6;
 const u0=sim.unitById(Q.hung[0]),O=u0&&u0.onCable,feet=O?gAt(boom[0],boom[1])+Math.max(0,O.z-(O.rate||0)*lagOf(A)):boom[2]-.3-hang;
 const z=Math.min(boom[2]-.3,feet+hang);
 A.seg(arm[0],arm[1],arm[2],boom[0],boom[1],boom[2],.08,1,CABLE_C,0);
 A.seg(boom[0],boom[1],boom[2],boom[0],boom[1],z,CABLE_W,1,CABLE_C,0);
 A.disc(boom[0],boom[1],z,.06,1,HOOK_C,1,0);
 const litter=Q.cur&&Q.cur.litter;
 if(litter){
  /* the basket under its four slings, flat, turned with the aircraft */
  const a=P.angle,c=Math.cos(a),s=Math.sin(a),zl=feet+.3,L=1.05,W=.3;
  const pts=[[L,W],[L,-W],[-L,-W],[-L,W]].map(([u,v])=>[boom[0]+u*c-v*s,boom[1]+u*s+v*c,zl]);
  for(let k=0;k<4;k++){const p=pts[k],q=pts[(k+1)%4];A.seg(p[0],p[1],p[2],q[0],q[1],q[2],.05,1,LITTER_C,0);A.seg(boom[0],boom[1],z,p[0],p[1],p[2],.01,1,CABLE_C,0);}
 }else A.seg(boom[0],boom[1],z-.05,boom[0],boom[1],z-.9,.1,1,HOOK_C,0);
}
/* A man on a rope or the cable: hands up on it, his weapon slung on his back, his legs hanging (the field's own figure,
   posed here: ragdoll.js livingPose, then the hands to the rope); in the litter, lying; falling, as he is. */
const HUNG_POSE=new Float32Array(51);
function drawHung(u     ,O     ,A     ){
 const RD=window.CinderRagdoll;if(!RD||!RD.livingPose||!A.figure)return false;
 const h=sim.rotorById?sim.rotorById(O.h):null,J=RD.J;
 const x=A.dX?A.dX(u):u.x,y=A.dY?A.dY(u):u.y;
 const z=Math.max(0,(O.z||0)-(O.rate||0)*lagOf(A)),g=gAt(x,y)+z;
 /* facing the aircraft's side he hangs from, the rope a hand's breadth in front of his chest */
 const side=O.rope!=null&&h&&h.rope&&h.rope.ropes[O.rope]?Math.sign(h.rope.ropes[O.rope].at[1])||1:1;
 const face=h?h.angle+(side>0?-Math.PI/2:Math.PI/2):(u.angle||0),fx=Math.cos(face),fy=Math.sin(face);
 const lying=!!O.litter&&O.role==='load';
 RD.livingPose(HUNG_POSE,{x:x-fx*.22,y:y-fy*.22,g,facing:face,posture:lying?'prone':'stand',moving:false,weapon:u.weapon,weaponId:u.weaponId,headYaw:face});
 const P=HUNG_POSE,S=(j     ,a     ,b     ,c     )=>{P[j*3]=a;P[j*3+1]=b;P[j*3+2]=c;};
 if(!lying&&!O.falling){
  const lx=fy,ly=-fx;   // (Right-handed) his left, (sin, -cos) in this world: the pose's l joints are on it now
  if(O.method==='rappel'){
   /* (On the rope 7.114) in his harness on a rappel line: the guide hand on the line at his chest, the brake hand down
      at his hip behind him, where the line comes out of the descender; his legs a little out in front */
   S(J.lHa,x,y,g+1.35);S(J.rHa,x-fx*.18-lx*.2,y-fy*.18-ly*.2,g+.95);
   S(J.lEl,x-fx*.14+lx*.24,y-fy*.14+ly*.24,g+1.2);S(J.rEl,x-fx*.26-lx*.26,y-fy*.26-ly*.26,g+1.12);
  }else{
  /* hand over hand on the rope above his head; the elbows out to the sides */
  S(J.lHa,x,y,g+1.95);S(J.rHa,x,y,g+1.62);
  S(J.lEl,x-fx*.12+lx*.22,y-fy*.12+ly*.22,g+1.62);S(J.rEl,x-fx*.12-lx*.22,y-fy*.12-ly*.22,g+1.38);
  }
  /* the weapon across his back, muzzle up over the shoulder */
  S(J.butt,x-fx*.42-lx*.18,y-fy*.42-ly*.18,g+.95);S(J.muzzle,x-fx*.42+lx*.2,y-fy*.42+ly*.2,g+1.75);
  /* the rope between his boots; on a rappel line his boots a little out in front of him */
  if(O.method==='rappel'){S(J.lFo,x+fx*.25+lx*.12,y+fy*.25+ly*.12,g+.12);S(J.rFo,x+fx*.25-lx*.12,y+fy*.25-ly*.12,g+.12);}
  else{S(J.lFo,x-fx*.05+lx*.06,y-fy*.05+ly*.06,g+.05);S(J.rFo,x-fx*.05-lx*.06,y-fy*.05-ly*.06,g+.12);}
 }
 A.figure(u,P,{dead:!!u.dead,facing:face,headYaw:u.dead||lying?null:face,legYaw:face,onHim:false});
 return true;
}
/* The men on ropes and cables are the field's men, drawn by the field's figure (gl-world.js soldier): at the height the
   battle has them, not on the ground under them. */
if(typeof soldier==='function'){
 const baseSoldier=soldier;
 soldier=function(u     ){
  const O=u&&(u.onRope||u.onCable),A=O?G():null;
  if(!A)return baseSoldier(u);
  if(u.editorRemoved||typeof visible==='function'&&!visible(u))return;
  try{if(drawHung(u,O,A))return;}catch(e){if(!(drawHung       ).warned){(drawHung       ).warned=true;console.warn('Pristan rope drawing',e);}}
  return baseSoldier(u);
 };
}
/* What floats out of a ditched aircraft, on the water where it has drifted, rocking a little. */
const FLOAT_COL     ={panel:'#6d7067',cushion:'#5a5e3e',bag:'#4a4f3a',trim:'#9a9a8c',case:'#2f3433',cowl:'#3f4547'};
const FLOAT_C     ={};
function drawDebris(A     ,now     ){
 const L=sim.rotorDebris;if(!L||!L.length)return;
 for(const d of L){
  if(d.gone||!A.inView(d.x,d.y,3))continue;
  const col=FLOAT_C[d.kind]||(FLOAT_C[d.kind]=A.col(FLOAT_COL[d.kind]||'#555'));
  const z=surfAt(d.x,d.y)+.04+.03*Math.sin(now*1.4+d.x*.7),a=d.angle,c=Math.cos(a),s=Math.sin(a),hw=d.w/2,hd=d.d/2,tip=.04*Math.sin(now*1.1+d.y);
  const p=[[hw,hd],[-hw,hd],[-hw,-hd],[hw,-hd]].map(([u,v],k)=>[d.x+u*c-v*s,d.y+u*s+v*c,z+(k<2?tip:-tip)]);
  A.tri(p[0],p[1],p[2],col,0);A.tri(p[0],p[2],p[3],col,0);
 }
}

/* ---- the fuel fires' columns ------------------------------------------------------------------------------------------ */

function drawColumns(A     ,now     ){
 const wind=sim.wind||{x:.6,y:-.3};
 for(const f of sim.fires||[]){
  if(f.smokeKind!=='fuelFire'||!(f.intensity>.05))continue;
  /* a kerosene pool fire's plume: a dense black core low down that rolls up and spreads as it rises, leaning further
     downwind the higher it gets; the puffs ride up it on the clock, each a little different */
  const I=Math.max(.35,f.intensity),H=90+I*140,n=46,g=f.z||0,ph=(f.x*.013+f.y*.007)%1;
  for(let k=0;k<n;k++){
   const t=((now*.03+k/n+ph)%1),z=g+3+t*H,r=(3+f.r*.55)+t*(10+34*I)+Math.sin(k*3.1)*1.5;
   const drift=t*t*70,x=f.x+(wind.x||.5)*drift*1.6+Math.sin(k*1.7+now*.2)*r*.3,y=f.y+(wind.y||-.3)*drift*1.6+Math.cos(k*2.3+now*.17)*r*.3;
   const a=(t<.05?t/.05:1-(t-.05)/.95*.65)*.9*I,v=Math.round(12+t*34);
   A.particle(x,y,z,r,RGBA(v,v-1,v-3,a),0,.92,0,k*1.3+f.x);
  }
  /* the flame at its foot, over the fire model's own */
  for(let k=0;k<4;k++){const t=((now*.9+k/4)%1);A.glowParticle(f.x+Math.sin(k*2.1)*f.r*.4,f.y+Math.cos(k*1.3)*f.r*.4,g+1+t*6*f.intensity,(2+f.r*.5)*(1-t*.5),RGBA(255,150-t*60,40,.5*(1-t)),3);}
 }
}

/* ---- (Brought down 7.363) a transport on fire ---------------------------------------------------------------------- */

/* A burning transport (wings-struck.ts) as an eye sees it: at each fire the battle writes on its look (where the flame
   leaves its part: under a burning tank, out of a nacelle's tail), a flame torn back along its way, 6 to 12 m of it by
   the fire. Its smoke is the battle's smoke aloft (aloft.ts, laid by wings-struck.ts), drawn with all the rest of it
   (gl-world.ts glAloft). Presentation only; the flame's size and colour EST, by eye. */
function drawTransports(A     ){
 const AB=sim.airborne;
 for(const ac of AB&&AB.aircraft||[]){
  const F=ac.look&&ac.look.fires;if(!F||!F.length)continue;
  const v=Math.hypot(ac.vx||0,ac.vy||0,ac.vz||0)||1,ux=(ac.vx||0)/v,uy=(ac.vy||0)/v,uz=(ac.vz||0)/v;
  for(const f of F){const len=6+6*f.k;
   for(let k=0;k<6;k++){const s=k/6;A.glowParticle(f.x-ux*len*s,f.y-uy*len*s,f.z-uz*len*s,(.9+1.6*f.k)*(1-.5*s),RGBA(255,Math.round(190-90*s),Math.round(70-40*s),.8*(1-s*.7)),3);}}
 }
}

/* ---- the missiles, the flares and the launchers (Heat 7.4.2) --------------------------------------------------------- */

/* A flare: a white-hot point in a halo, and the thin smoke it leaves behind it as it falls. A missile: its motor's flame
   while it burns, and its trail, from the record the battle keeps of it (heat.ts), fading over the seconds after. A man
   with the launcher on his shoulder: the tube, on the line to the aircraft. */
/* (On the scope, S3: the flares on their own, so that a battle of jets draws them without the rest) */
/* (Flares 7.43.5) A burning flare as an eye sees it. The flame itself is small: the pellet's burning cloud, half a metre
   across, white-hot in the middle, and at speed a tail of afterburning gas streamed out behind it along its way (the
   wind is small beside its own speed), longer the faster it goes. What makes it look as bright as it is, is glare
   (gl-world.js flareGlare, the one every flare's is drawn by), from the light the battle gives it (heat.ts
   decoyCandela) in its flame's colour (flameColour, put into the picture's values by the 2.2 power). Its burn's own
   unsteadiness is a flicker of a few per cent, faster as it gutters out. Its smoke is the battle's (aloft.ts), drawn
   with every other smoke aloft by gl-world.js. */
function drawFlares(A     ){
 const H=sim.heat,HT=window.CinderHeat;if(!H||!HT)return;
 const D=HT.model.decoy,fc=HT.flameColour?HT.flameColour():[2.3,.7,.06];
 const mx=Math.max(fc[0],fc[1],fc[2]),enc=(c     )=>Math.round(255*Math.pow(c/mx,1/2.2)),rgb=[enc(fc[0]),enc(fc[1]),enc(fc[2])];
 const mix=(t     ,a     )=>RGBA(Math.round(rgb[0]+(255-rgb[0])*t),Math.round(rgb[1]+(255-rgb[1])*t),Math.round(rgb[2]+(255-rgb[2])*t),a);
 for(const d of H.decoys){
  const b=d.bright??D.bright,s=HT.decoyLight(d,sim.time)/b;if(s<=0||!A.inView(d.x,d.y,60))continue;
  const left=(d.burn??D.burn)-(sim.time-d.born);
  const flick=(.94+.06*Math.sin(sim.time*31+d.id*1.7)*Math.sin(sim.time*17.3+d.id))*(left<.8?.75+.25*Math.sin(sim.time*53+d.id):1);
  if(A.flareGlare)A.flareGlare(d.x,d.y,d.z,HT.decoyCandela?HT.decoyCandela(d,sim.time):b*12000*s,rgb,s*flick);
  A.glowParticle(d.x,d.y,d.z,.45,RGBA(255,252,240,Math.min(1,1.2*s)),3);
  if(!d.down){
   const v=Math.hypot(d.vx,d.vy,d.vz)||1,L=Math.max(.6,Math.min(7,.05*v))*s;
   for(let k=1;k<=5;k++){const f=k/5;
    A.glowParticle(d.x-d.vx/v*L*f,d.y-d.vy/v*L*f,d.z-d.vz/v*L*f,.42*(1-.45*f),mix(1-f,.9*(1-.6*f)*s*flick),3);}
  }
 }
}
function drawHeat(A     ,now     ){
 const H=sim.heat,HT=window.CinderHeat;if(!H||!HT)return;
 drawFlares(A);
 const trail=(m     ,fade     )=>{
  const T=m.track,end=m.end?{x:m.p.x,y:m.p.y,z:m.p.z}:null;
  const pts=T.map((q     )=>({x:q.x,y:q.y,z:q.z,t:q.t})).concat(end||!m.p?[]:[{x:m.p.x,y:m.p.y,z:m.p.z,t:sim.time-m.born}]);
  const age=sim.time-m.born;
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],old=age-b.t;if(old>7)continue;
   const L=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),n=Math.min(36,Math.max(1,Math.round(L/2.8)));
   if(!A.inView((a.x+b.x)/2,(a.y+b.y)/2,L/2+20))continue;
   for(let k=0;k<n;k++){const f=k/n,x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,z=a.z+(b.z-a.z)*f,o=old+(1-f)*.25;
    A.particle(x,y,z+o*.35,3.4+o*1.7,RGBA(244,243,238,Math.max(0,.62-o*.08)*fade),0,.9,0,m.id*31+i*7+k);}
  }
 };
 for(const m of H.missiles){
  const p=m.p,age=sim.time-m.born,K=m.K;
  trail(m,1);
  if(age>K.lit&&age<K.sustain[1]){const v=Math.hypot(p.vx,p.vy,p.vz)||1;
   A.glowParticle(p.x,p.y,p.z,.9,RGBA(255,225,170,.95),3);A.glowParticle(p.x-p.vx/v*1.5,p.y-p.vy/v*1.5,p.z-p.vz/v*1.5,2.2,RGBA(255,150,60,.45),3);}
  const v=Math.hypot(p.vx,p.vy,p.vz)||1;A.seg(p.x,p.y,p.z,p.x-p.vx/v*1.6,p.y-p.vy/v*1.6,p.z-p.vz/v*1.6,.08,1,A.col('#3a3d3a'),0);
 }
 for(const m of H.done)if(sim.time-m.endAt<7)trail(m,1-(sim.time-m.endAt)/7);
 for(const id of H.gunners){
  const u=sim.units[id],Aa=u&&u.aa;if(!u||!u.alive||!Aa)continue;
  if(Aa.state!=='POWER'&&Aa.state!=='TRACK'&&Aa.state!=='LEAD'&&Aa.state!=='FIRE')continue;
  const h=Aa.target&&sim.rotorById(Aa.target);if(!h)continue;
  const g=sim.heightAt?sim.heightAt(u.x,u.y):0,sx=u.x,sy=u.y,sz=g+1.42,tz=sim.rotorBase(h)+1.8;
  const dx=h.x-sx,dy=h.y-sy,dz=tz-sz,l=Math.hypot(dx,dy,dz)||1;
  A.seg(sx-dx/l*.7,sy-dy/l*.7,sz-dz/l*.7,sx+dx/l*.9,sy+dy/l*.9,sz+dz/l*.9,.075,1,A.col('#3b4a3a'),0);
 }
}

/* ---- per frame ------------------------------------------------------------------------------------------------------ */

function drawAll(){
 if(!air()){
  if(jets()){const A=G();if(A){drawColumns(A,performance.now()/1000);drawFlares(A);drawTransports(A);}}
  return;
 }
 const A=G(),now=performance.now()/1000;
 if(A){
  lineCols(A);
  drawColumns(A,now);
  drawHeat(A,now);
  drawDebris(A,now);
  drawTransports(A);
  const POV=window.CinderGL&&CinderGL.pov,cab=window.CinderGL&&CinderGL.cabin;
  for(const h of sim.rotors||[]){
   if(h.rope)drawDropped(h,A);
   const inside=!!(cab&&cab.inside(h));
   if(h.state==='GONE'&&!inside||h.state==='WAITING')continue;
   /* from an eye, the aircraft out to 2 km (six of them: nothing); on the map, those in view */
   if(POV&&POV.on?Math.hypot(h.x-POV.eye.x,h.y-POV.eye.y)>2000:!A.inView(h.x,h.y,30))continue;
   const near=!inside&&nearEye(h,A);
   drawRotor(h,A,now,near);
   /* its ropes and its cable, in the frame drawn this frame */
   if(h.rope||h.hoist){const P=wreckPose(h,poseOf(h)),X=xf(P);drawRopes(h,A,P,X);drawCable(h,A,P,X);}
   /* the men getting out of one putting down in view, from outside (river-cabin.js) */
   if(cab&&!inside&&!near)cab.jumpers(h,A);
   /* (In and out) and the men climbing in at its doors */
   if(cab&&cab.climbers)cab.climbers(h,A);
   if(typeof label==='function'&&h.state!=='DOWN'){const P=poseOf(h);label(P.x,P.y,h.callsign+(h.men.length?' · '+h.men.length:''),h.damaged?'#c98b6a':'#8fb2c2',8);}
  }
 }else if(typeof ctx!=='undefined'&&typeof project==='function'){
  for(const h of sim.rotors||[]){
   if(h.state==='GONE'||h.state==='WAITING')continue;
   const z=h.h||0,p=project(h.x,h.y,z+2),q=project(h.x,h.y,0);
   ctx.strokeStyle='#00000033';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
   ctx.fillStyle=h.state==='DOWN'?'#2f322f':'#5d6658';ctx.beginPath();ctx.ellipse(p.x,p.y,7,4,0,0,7);ctx.fill();
   /* (One fleet 7.194) each disc over its own hub: a tilt-rotor's two at its wing tips */
   const RS=(window       ).CinderRotors,c=Math.cos(h.angle||0),s=Math.sin(h.angle||0);
   ctx.strokeStyle='#1d212277';
   for(let k=0;k<h.type.rotorZ.length;k++){
    const hb=RS&&RS.hubOf?RS.hubOf(h.type,k):[0,0,0],d=project(h.x+hb[0]*c-hb[1]*s,h.y+hb[0]*s+hb[1]*c,z+2);
    ctx.beginPath();ctx.ellipse(d.x,d.y-3,h.type.rotorR*1.4,h.type.rotorR*.7,0,0,7);ctx.stroke();
    if(!h.type.hubs)break;
   }
  }
 }
}
if(typeof appendTacticalEntries==='function'){
 const previousEntries=appendTacticalEntries;
 appendTacticalEntries=function(entries     ){
  previousEntries(entries);
  if(air()||jets())entries.push({depth:1e9,draw:drawAll});
 };
}
/* (The remodel 7.224) a type's lofted hull: its sections, the skin's half-width at a height (skinAt) and its openings */
const hullOf=(kind     )=>HULL[kind]?{secs:HULL[kind],skinAt:(x        ,z        )=>skinAt(HULL[kind],x,z),secAt:(x        )=>{const S=HULL[kind];let i=0;while(i<S.length-2&&S[i+1][0]>x)i++;return secAt(S[i],S[i+1],Math.max(Math.min(S[i][0],S[i+1][0]),Math.min(Math.max(S[i][0],S[i+1][0]),x)));},holes:holesOf(kind)}:null;
window.CinderRiverFX={hullOf,meshOf,nacelleMesh,nacTurn,gearOf,gearP,drawRotor,drawColumns,drawHeat,drawFlares,jets,poseOf,xf,drawRopes,drawCable,drawDebris,drawHung,wreckPose};
})();
