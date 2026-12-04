/* GENERATED from src/pristan-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Pristan 7.10 — Pristan's ground painted: colours and surface kinds for the quays, streets, gardens, the bluff and the
   island. Drawing only: nothing here changes any state of the battle.

   The district's texture (district.js) is one picture over the whole map, about three-quarters of a metre a texel here;
   enough to say "quay" or "kitchen garden" and never to show a sett. So the ground is painted twice: its colour into the
   district texture, as river-fx.js paints the airfield's, and what it is made of into the ground kinds' picture
   (ground-kind.js), texel for texel on the same UVs, from which the terrain's shader draws each kind's own pattern at its
   real size (setts a hand across, the quay's dressed blocks, furrows a stride apart) and fades it with distance.

   What is where comes from the map's own record (sim.pristanPlace, pristan.js) and its roads: the island's water meadow
   with its reeds and its sandbar, the river's silt under the water, the quay's stone with the wagon track's ballast, the
   port's slabs and its yard of trodden earth, the fuel farm's gravel inside its bund, the boatyard and its slipway, every
   house's yard with its kitchen garden behind it, the bluff's grass and scrub with the paths worn up it, the boulevard's
   lawn, the bastion's earth and its grassed ramparts, the garrison's parade ground and its vehicle park, the market
   square's setts, the churchyards, the panel blocks' yards and their playground; then every street by its surface, its
   pavements in flags. The season changes the colours (the thaw's wet browns by default; snow lying in winter; green in
   summer), never what is where.

   rebuildDistrict is wrapped (ground-kind.js has cleared the kinds' picture before the district is painted): the
   previous painters first, then this, then the kinds' picture marked as painted. Nothing is painted outside a battle on
   the 'pristan' layout. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof rebuildDistrict!=='function')return;
const on=()=>typeof sim!=='undefined'&&!!sim&&sim.compactLayout==='pristan'&&!!sim.pristanPlace&&!!sim.map;

/* The colours, by season (EST from photographs of Volga river towns in April, in winter and in summer): wet and brown in
   the thaw, the last snow on the open ground in winter, green in summer. */
function palette(s     ){
 const k=s.biome&&s.biome.key||'thaw',snow=!!(s.biome&&s.biome.snowCover);
 const P     ={
  meadow:['#7c7d5c','#737552','#85845f'],grass:['#7a8259','#727a52','#808761'],scrub:['#5f6446','#565c40','#686b4b'],
  earth:['#6f6352','#675b4b','#776a57'],plough:['#5a4b3a','#4f4233','#64543f'],reeds:['#8c8461','#7f7856','#958d68'],
  sand:['#a99d80','#9f9377','#b2a688'],bed:['#3e4842','#37413c','#45504a'],quay:['#8b8880','#827f78','#94918a'],
  slabs:['#8a8881','#817f78','#93918a'],setts:['#6e6a63','#66625b','#76726b'],flags:['#9a978f','#918e86','#a29f97'],
  asphalt:['#55575a','#4e5053','#5c5e60'],gravel:['#857e70','#7c7568','#8e8779'],ballast:['#635b52','#5b544b','#6b635a'],
  dirt:['#6d604f','#655848','#75685a'],forest:['#565a40','#4f5339','#5d6146']
 };
 if(snow){
  const w=['#d9dcdf','#cfd3d7','#e2e5e8'];
  for(const q of ['meadow','grass','scrub','earth','plough','reeds','sand','forest'])P[q]=w;
  P.dirt=['#b9b7b2','#aeaca7','#c4c2bd'];P.setts=['#9d9a95','#94918c','#a6a39e'];P.flags=['#c3c2bd','#b9b8b3','#cccbc6'];
 }else if(k==='summer'||k==='woodland'||k==='tropical'){
  P.meadow=['#6e7f45','#66773f','#76874b'];P.grass=['#6a8343','#627b3d','#728b49'];P.scrub=['#4f6236','#475a30','#57693b'];
  P.reeds=['#7a8a4a','#728244','#829250'];P.forest=['#4b5a33','#44532d','#52613a'];
 }else{
  /* (the look's second pass) the thaw's grass is last year's, straw and olive, with the first green only coming through:
     the summer's green over the whole plateau read as a golf course from the tactical camera */
  P.meadow=['#79754f','#71704b','#827c58'];P.grass=['#76754f','#6d6e4a','#7f7a57'];
 }
 P.snow=snow;
 return P;
}

const previous=rebuildDistrict;
rebuildDistrict=function(         ){
 previous.apply(this,arguments);
 if(!on()||typeof districtTexture==='undefined')return;
 paint(sim);
};

function paint(s     ){
 const c=districtTexture.getContext('2d'),W=s.map.w,H=s.map.h,sx=2048/W,sy=1536/H,PL=s.pristanPlace,A=CinderSim.Simulation.pristanPlace;
 const GK=window.CinderGroundKind,KD=GK&&GK.on?GK:null,KK=GK?GK.KIND:{};
 const P     =palette(s),open=(k     )=>P.snow?KK.snow:k;
 let seed=((PL.seed|0)^0x51a7e)>>>0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 /* a box of a colour, speckled with its own shades at the texel's size, and its kind */
 const box=(x0     ,y0     ,x1     ,y1     ,cols     ,kind     ,n     )=>{
  c.fillStyle=cols[0];c.fillRect(x0*sx,y0*sy,(x1-x0)*sx,(y1-y0)*sy);
  const k=n!=null?n:Math.round((x1-x0)*(y1-y0)*.06);
  for(let i=0;i<k;i++){c.fillStyle=cols[1+(i&1)];c.fillRect((x0+rand()*(x1-x0))*sx,(y0+rand()*(y1-y0))*sy,1+rand()*2.5,1+rand()*2);}
  if(KD&&kind!=null)KD.rect(x0,y0,x1,y1,kind);
 };
 const disc=(x     ,y     ,r     ,cols     ,kind     )=>{c.fillStyle=cols[0];c.beginPath();c.ellipse(x*sx,y*sy,r*sx,r*sy,0,0,7);c.fill();if(KD&&kind!=null)KD.disc(x,y,r,kind);};
 const poly=(pts     ,col     ,kind     )=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y]     ,i     )=>i?c.lineTo(x*sx,y*sy):c.moveTo(x*sx,y*sy));c.closePath();c.fill();if(KD&&kind!=null)KD.poly(pts,kind);};

 /* ---- the large areas: the island, the river's bed, the lower town's terrace, the bluff, the plateau ---- */
 box(0,0,120,H,P.meadow,open(KK.meadow),9000);
 box(120,0,256,H,P.bed,KK.none,2000);
 box(256,0,646,H,P.meadow,open(KK.meadow),26000);
 box(646,0,746,H,P.meadow,open(KK.meadow),9000);
 box(746,0,W,H,P.grass,open(KK.meadow),60000);
 /* (the look's second pass) the open grass in patches a few metres across, straw, olive, the green coming, the bare
    places, so that from the tactical camera it reads as ground and not as a cloth laid over the town; from a stream of
    its own, so the rest of the picture is drawn as it was */
 if(!P.snow){let ps=((PL.seed|0)^0x2a7c1)>>>0;const pr=()=>{ps=(Math.imul(ps,1664525)+1013904223)>>>0;return ps/4294967296;};
  const tint=['#857c5690','#6669488a','#7d74607a','#6b754a88','#8a825f80'];
  for(let i=0;i<5200;i++){const x=256+pr()*(W-256),y=pr()*H,r=1.5+pr()*7,k=pr();c.fillStyle=tint[Math.floor(k*tint.length)];
   c.beginPath();c.ellipse(x*sx,y*sy,r*sx,r*(.45+pr()*.6)*sy,pr()*3,0,7);c.fill();}}
 /* the island: reeds along its shore, the sandbar at its south end, the meadow mown short where the landing zone is,
    trodden earth round the fishermen's hut */
 box(106,0,120,H,P.reeds,open(KK.reeds),1800);
 const I=A.island,sb=I.sandbar;
 poly([[sb.x0,sb.y0],[sb.x1,sb.y0+20],[sb.x1+2,sb.y1],[sb.x0-6,sb.y1]],P.sand[0],open(KK.sand));
 box(I.meadow.x0,I.meadow.y0,I.meadow.x1,I.meadow.y1,P.grass,open(KK.grass),700);
 box(I.hut.x0-6,I.hut.y0-5,I.hut.x1+14,I.hut.y1+5,P.earth,open(KK.earth),120);
 /* the bluff: scrub in drifts, and the two paths worn up it beside the stair and the ramp */
 for(let k=0;k<70;k++){const x=650+rand()*90,y=rand()*H,r=4+rand()*9;disc(x,y,r,[P.scrub[k%3]],open(KK.meadow));}
 for(const y of [390,560]){c.strokeStyle=P.dirt[0];c.lineWidth=1.6*sx;c.beginPath();c.moveTo(646*sx,(y+6)*sy);c.lineTo(700*sx,(y-4)*sy);c.lineTo(746*sx,(y+2)*sy);c.stroke();
  if(KD)KD.line([[646,y+6],[700,y-4],[746,y+2]],1.6,open(KK.earth));}

 /* ---- the waterfront: the quay's stone, the wagon track's ballast, the slipway, the boatyard ---- */
 const Q=A.quay;
 box(Q.x,Q.y0,292,Q.y1,P.quay,KK.quay,9000);
 box(A.track.x-3,0,A.track.x+3,700,P.ballast,KK.ballast,1600);
 const Y=A.boatyard;
 box(Y.x0,Y.y0,Y.x1,Y.y1,P.earth,open(KK.earth),2400);
 box(246,Y.slip.y0,302,Y.slip.y1,P.slabs,KK.slabs,600);
 /* the port's yard: concrete slabs round the warehouses and the office, trodden earth in its back yard among the
    timber and the containers */
 box(300,330,646,700,P.slabs,KK.slabs,12000);
 box(404,334,642,500,P.gravel,KK.gravel,3000);
 box(540,500,642,694,P.gravel,KK.gravel,2200);
 const E=A.elevator;box(E.silos.xs[0]-8,E.silos.ys[0]-8,E.head.x1+4,E.head.y1+4,P.slabs,KK.slabs,500);
 /* the fuel farm: gravel inside its bund, the tanks' concrete rings */
 const F=A.fuel;box(F.x0,F.y0,F.x1,F.y1,P.gravel,KK.gravel,1500);
 for(const [x,y] of F.tanks)disc(x,y,F.r+1.2,[P.slabs[1]],KK.slabs);
 /* the canteen's and the customs house's forecourt, the landing stage's street end */
 box(380,724,524,750,P.slabs,KK.slabs,500);

 /* ---- the yards: grass, trodden earth round the house and the gate, the kitchen garden at the back in beds ---- */
 for(const p of PL.plots||[]){
  const y=p.yard;if(!y)continue;
  const ns=p.front==='s'||p.front==='n',back=p.front==='s'?'n':p.front==='n'?'s':p.front==='e'?'w':'e';
  box(y.x0,y.y0,y.x1,y.y1,P.grass,open(KK.meadow),Math.round((y.x1-y.x0)*(y.y1-y.y0)*.04));
  /* the street half of the yard, round the house, is trodden earth */
  const nearH=ns?(back==='n'?{x0:y.x0,x1:y.x1,y0:y.y0+(y.y1-y.y0)*.55,y1:y.y1}:{x0:y.x0,x1:y.x1,y0:y.y0,y1:y.y1-(y.y1-y.y0)*.55}):(back==='w'?{y0:y.y0,y1:y.y1,x0:y.x0+(y.x1-y.x0)*.55,x1:y.x1}:{y0:y.y0,y1:y.y1,x0:y.x0,x1:y.x1-(y.x1-y.x0)*.55});
  box(nearH.x0,nearH.y0,nearH.x1,nearH.y1,P.earth,open(KK.earth),Math.round((nearH.x1-nearH.x0)*(nearH.y1-nearH.y0)*.05));
  /* the far third of the yard is the kitchen garden: beds a couple of metres wide, dug over */
  const g=ns?{x0:y.x0+1.5,x1:y.x1-1.5,y0:back==='n'?y.y0+2:y.y1-(y.y1-y.y0)*.32,y1:back==='n'?y.y0+(y.y1-y.y0)*.32:y.y1-2}:{y0:y.y0+1.5,y1:y.y1-1.5,x0:back==='w'?y.x0+2:y.x1-(y.x1-y.x0)*.32,x1:back==='w'?y.x0+(y.x1-y.x0)*.32:y.x1-2};
  if(g.x1-g.x0<3||g.y1-g.y0<3)continue;
  box(g.x0,g.y0,g.x1,g.y1,P.plough,open(KK.plough),40);
  c.fillStyle=P.plough[1];
  if(ns)for(let x=g.x0+1;x<g.x1;x+=2.2)c.fillRect(x*sx,g.y0*sy,Math.max(1,.5*sx),(g.y1-g.y0)*sy);
  else for(let yy=g.y0+1;yy<g.y1;yy+=2.2)c.fillRect(g.x0*sx,yy*sy,(g.x1-g.x0)*sx,Math.max(1,.5*sy));
 }

 /* ---- the upper town ---- */
 /* the boulevard's lawn; the bastion's earth inside its grassed ramparts, the gun pits; the garrison's parade ground and
    its vehicle park */
 const Bv=A.boulevard;box(Bv.x0,Bv.y0,Bv.x1,Bv.y1,P.grass,open(KK.grass),2000);
 const Bs=A.bastion;
 box(Bs.x0-10,Bs.y0-10,Bs.x1+10,Bs.y1+10,P.meadow,open(KK.meadow),2600);
 box(Bs.x0+9,Bs.y0+9,Bs.x1-9,Bs.y1-9,P.meadow,open(KK.meadow),3500);
 for(const [x,y] of Bs.guns)box(x-6,y-4,x+6,y+4,P.dirt,open(KK.earth),60);
 box(Bs.x0+30,Bs.gate-6,Bs.x1+12,Bs.gate+6,P.gravel,KK.gravel,300);
 const G=A.garrison;
 box(G.x0,G.y0,G.x1,G.y1,P.grass,open(KK.grass),3000);
 box(970,140,1052,202,P.asphalt,KK.asphalt,1400);
 box(G.park.x0,G.park.y0,G.park.x1,G.park.y1,P.slabs,KK.slabs,1500);
 for(let k=0;k<18;k++){c.fillStyle='#3e3c3644';c.beginPath();c.ellipse((G.park.x0+rand()*(G.park.x1-G.park.x0))*sx,(G.park.y0+rand()*(G.park.y1-G.park.y0))*sy,(1+rand()*2)*sx,(.8+rand())*sy,rand()*3,0,7);c.fill();}
 /* the school's yard, trodden; the market square in setts with flags round its edge; the churchyards in grass */
 const Sc=A.school;box(Sc.yard.x0,Sc.yard.y0,Sc.yard.x1,Sc.yard.y1,P.earth,open(KK.earth),500);
 const Sq=A.square;
 box(Sq.x0-2,Sq.rows.y1,Sq.x1+3,Sq.y1+1,P.flags,KK.flags,600);
 box(Sq.x0+3,Sq.y0+3,Sq.x1-2,Sq.y1-3,P.setts,KK.setts,5000);
 const Ct=A.cathedral;box(Ct.yard.x0,Ct.yard.y0,Ct.yard.x1,Ct.yard.y1,P.grass,open(KK.grass),800);
 box(1073,Ct.y1,1077,Ct.yard.y1,P.gravel,KK.gravel,20);
 const Ch=A.church;box(Ch.x0-8,Ch.y0-8,Ch.x1+10,Ch.belfry.y1+8,P.grass,open(KK.grass),300);
 /* the administration's forecourt in flags; the panel blocks' yards in grass with their paths and the playground */
 box(A.admin.x0-6,722,A.admin.x1+6,A.admin.y0,P.flags,KK.flags,500);
 for(const [x0,y0] of A.panels){
  box(x0-6,y0+A.panelD,x0+A.panelW+6,y0+A.panelD+30,P.grass,open(KK.grass),400);
  for(let k=0;k<4;k++){const px=x0+7.5+k*15;c.fillStyle=P.dirt[0];c.fillRect(px*sx,(y0+A.panelD)*sy,1.6*sx,6*sy);if(KD)KD.rect(px,y0+A.panelD,px+1.6,y0+A.panelD+6,open(KK.earth));}
 }
 disc(1385,830,9,P.sand,open(KK.sand));
 box(A.garages.x0-2,A.garages.y0-8,A.garages.x1+2,A.garages.y0,P.asphalt,KK.asphalt,200);
 /* (the look's second pass) each panel block ringed by its concrete apron, a walk along its entrances; the boulevard's
    alley of gravel down its middle between the poplars and the benches, the floor of the rotunda and the memorial's in
    flags */
 for(const [x0,y0] of A.panels){const x1=x0+A.panelW,y1=y0+A.panelD;
  box(x0-1,y0-1,x1+1,y1+1,P.slabs,KK.slabs,120);box(x0-2,y1+1,x1+2,y1+3,P.asphalt,KK.asphalt,60);}
 box(Bv.x0+18,Bv.y0+2,Bv.x1-18,Bv.y1-2,P.gravel,KK.gravel,900);
 disc(Bv.rotunda.x,Bv.rotunda.y,6.2,P.flags,KK.flags);disc(Bv.memorial.x,Bv.memorial.y,7,P.flags,KK.flags);
 /* the thaw's last snow, lying grey along the north side of the bigger buildings where the sun never reaches it */
 if(!P.snow)for(const b of s.buildings){if(b.w*b.d<150)continue;const x0=b.x-b.w/2,x1=b.x+b.w/2,y0=b.y-b.d/2;
  for(let i=0,n=Math.round(b.w/2.2);i<n;i++){const x=x0+rand()*b.w,y=y0-1.5-rand()*4,r=.8+rand()*2.2;c.fillStyle=i%3?'#d4d6d1c0':'#a9aba590';
   c.beginPath();c.ellipse(x*sx,y*sy,r*(1.3+rand())*sx,r*sy,(rand()-.5)*.5,0,7);c.fill();}}

 /* ---- the streets, by their surfaces, the pavements in flags ---- */
 const surf     ={asphalt:P.asphalt,setts:P.setts,cobbles:P.setts,flags:P.flags,dirt:P.dirt,gravel:P.gravel,slabs:P.slabs,quay:P.quay};
 for(const rd of s.roads)if(rd.pave>0){const [a,b]=rd.points;c.strokeStyle=P.flags[0];c.lineWidth=(rd.width+2*rd.pave)*sx;c.lineCap='butt';c.beginPath();c.moveTo(a[0]*sx,a[1]*sy);c.lineTo(b[0]*sx,b[1]*sy);c.stroke();}
 for(const rd of s.roads.slice().sort((p     ,q     )=>(p.width||0)-(q.width||0))){
  const [a,b]=rd.points,cols=surf[rd.surface]||(rd.track?P.dirt:P.asphalt);
  c.strokeStyle=cols[0];c.lineWidth=rd.width*sx;c.beginPath();c.moveTo(a[0]*sx,a[1]*sy);c.lineTo(b[0]*sx,b[1]*sy);c.stroke();
  /* wear: the wheel tracks darker on a dirt lane, patches on the asphalt */
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L*.6),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
  for(let i=0;i<n;i++){const t=rand()*L,off=(rand()-.5)*rd.width*.9;c.fillStyle=cols[1+(i&1)];c.fillRect((a[0]+ux*t-uy*off)*sx,(a[1]+uy*t+ux*off)*sy,1+rand()*2,1+rand()*2);}
  if(rd.track){c.strokeStyle=cols[1];c.lineWidth=Math.max(1,.5*sx);for(const o of [-1,1]){c.beginPath();c.moveTo((a[0]-uy*o*.8)*sx,(a[1]+ux*o*.8)*sy);c.lineTo((b[0]-uy*o*.8)*sx,(b[1]+ux*o*.8)*sy);c.stroke();}}
 }
 if(KD)KD.roads(s.roads);
 /* the stair's line up the bluff, timber on the slope */
 const St=A.stair;c.strokeStyle='#6b5a44';c.lineWidth=St.w*sx;c.beginPath();c.moveTo(St.a.x*sx,St.a.y*sy);c.lineTo(St.b.x*sx,St.b.y*sy);c.stroke();
 if(KD)KD.line([[St.a.x,St.a.y],[St.b.x,St.b.y]],St.w,KK.deck);

 /* ---- the buildings' footprints, as the district painted them, over all of it ---- */
 const pal=(s.palette&&s.palette())||{};
 for(const b of s.buildings){c.fillStyle=b.material==='concrete'?(pal.concrete||'#8f918d'):(pal.brick||'#8a7d70');c.fillRect((b.x-b.w/2)*sx,(b.y-b.d/2)*sy,b.w*sx,b.d*sy);}
 if(GK)GK.active=true;
}
})();
