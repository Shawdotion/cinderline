/* GENERATED from src/winter.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Winter field presentation. Procedural textures and geometry; no external assets. */
const snowMap=document.createElement('canvas');snowMap.width=snowMap.height=1536;
const sc     =snowMap.getContext('2d');let winterSeed=917;
function wr(){winterSeed=(winterSeed*1664525+1013904223)>>>0;return winterSeed/4294967296;}
const terrainOrigin=-35,terrainSpan=120,texScale=1536/terrainSpan;
function tx(v     ){return(v-terrainOrigin)*texScale;}
sc.fillStyle='#f1f3f5';sc.fillRect(0,0,1536,1536);
for(let i=0;i<110000;i++){const v=wr();sc.fillStyle=v>.5?'rgba(124,141,157,.055)':'rgba(255,255,255,.28)';sc.fillRect(wr()*1536,wr()*1536,1+wr()*4,1+wr()*2);}
function road(points     ,width     ){sc.lineCap='round';sc.lineJoin='round';sc.beginPath();points.forEach(([x,y]     ,i     )=>i?sc.lineTo(tx(x),tx(y)):sc.moveTo(tx(x),tx(y)));sc.strokeStyle='#929493';sc.lineWidth=width*texScale;sc.stroke();for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let j=0;j<len*95;j++){const t=wr(),offset=(wr()-.5)*width*1.2,nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len,x=a[0]+(b[0]-a[0])*t+nx*offset,y=a[1]+(b[1]-a[1])*t+ny*offset,edge=Math.abs(offset)/(width*.5);sc.fillStyle=edge>.82?'rgba(239,242,245,.8)':['#767a78','#656b69','#a1a39f','#858985','#555d5c'][Math.floor(wr()*5)];sc.beginPath();sc.ellipse(tx(x),tx(y),2+wr()*8,1+wr()*5,wr()*3,0,7);sc.fill();}}}
road([[-35,20],[8,21],[20,27],[31,24],[43,18],[85,17]],5.5);
road([[25,-35],[26,5],[31,14],[32,26],[30,40],[35,85]],4.7);
road([[-25,38],[4,33],[14,29]],2.3);
// Compressed, worn snow between parallel vehicle ruts.
for(const offset of [-.8,.8]){sc.beginPath();sc.moveTo(tx(-12),tx(29+offset));sc.bezierCurveTo(tx(0),tx(22+offset),tx(8),tx(23+offset),tx(11),tx(21+offset));sc.strokeStyle='#69737188';sc.lineWidth=.18*texScale;sc.stroke();}
const winterTrees=[[-1,10],[5,7],[12,3],[35,3],[46,8],[47,28],[38,36],[22,38],[3,35],[-3,24],[53,19],[18,-3],[50,38],[4,16]];
const winterRubble=Array.from({length:130},(_,i)=>({x:3+wr()*44,y:3+wr()*34,w:.12+wr()*.32,d:.14+wr()*.24,h:.08+wr()*.18}));
const winterSprites=new Map();
/* Keyed on everything that changes the SHAPE of the sprite, and deliberately not on the pan:
   panning translates a sprite without changing it, so it is drawn offset by how far the camera
   has moved since it was rasterised. Keying on the pan re-rasterised every structure on the map
   into a freshly allocated canvas on every frame the camera moved — about 650 ms a frame. */
function cachedWinterObject(o     ){const key=[o.id,o.hp>0,W,H,zoom,rotation,selected.some((id     )=>sim.units[id]&&sim.indoors(sim.units[id]))].join('/');let sprite=winterSprites.get(o.id);if(sprite&&sprite.key===key){ctx.drawImage(sprite.c,sprite.left+pan.x-sprite.px,sprite.top+pan.y-sprite.py);return;}if(!sprite||sprite.key!==key){const points=[];for(const x of [o.x-o.w/2-.4,o.x+o.w/2+.4])for(const y of [o.y-o.d/2-.4,o.y+o.d/2+.4])for(const z of [0,(o.z||0)+o.h+.3])points.push(project(x,y,z));const left=Math.floor(Math.min(...points.map(p=>p.x)))-3,top=Math.floor(Math.min(...points.map(p=>p.y)))-3,w=Math.ceil(Math.max(...points.map(p=>p.x))-left)+3,h=Math.ceil(Math.max(...points.map(p=>p.y))-top)+3;const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);const main=ctx;ctx=c.getContext('2d');ctx.translate(-left,-top);drawObject(o);ctx=main;sprite={key,c,left,top,px:pan.x,py:pan.y};winterSprites.set(o.id,sprite);}ctx.drawImage(sprite.c,sprite.left,sprite.top);}
function scale(){return Math.min(W/77,H/48)*1.1*zoom;}
function visible(u     ){return sim.autoplay||u.team===0||debug||sim.units.some((v     )=>v.alive&&v.team===0&&v.seen.includes(u.id));}
function project(x     ,y     ,z=0){const dx=x-25,dy=y-20,c=Math.cos(rotation),s=Math.sin(rotation),rx=dx*c-dy*s,ry=dx*s+dy*c,k=scale();return{x:W/2+(rx-ry)*k+pan.x,y:H*.49+(rx+ry)*k*.51-z*k*1.25+pan.y};}
function unproject(x     ,y     ){const k=scale(),a=(x-W/2-pan.x)/k,b=(y-H*.49-pan.y)/(k*.51),rx=(a+b)/2,ry=(b-a)/2,c=Math.cos(rotation),s=Math.sin(rotation);return{x:25+rx*c+ry*s,y:20-rx*s+ry*c};}
/* Shadow colour is the biome's, because a blue snow shadow on dry August ground is the single
   most obviously wrong thing on the screen. */
function biomeColour(field     ,fallback     ){
 const p=(typeof sim!=='undefined'&&sim.palette&&sim.palette())||null;
 return (p&&p[field])||fallback;
}
function winterShadow(x     ,y     ,w     ,d     ,h     ){const a=project(x-w/2,y-d/2),b=project(x+w/2,y-d/2),c=project(x+w/2,y+d/2),d2=project(x-w/2,y+d/2),off={x:scale()*h*.85,y:scale()*h*.55};polygon([a,b,{x:c.x+off.x,y:c.y+off.y},{x:d2.x+off.x,y:d2.y+off.y}],biomeColour('shadow','#64748b38'));}
function terrain(){ctx.fillStyle='#f2f4f6';ctx.fillRect(0,0,W,H);const p=project(terrainOrigin,terrainOrigin),px=project(terrainOrigin+terrainSpan,terrainOrigin),py=project(terrainOrigin,terrainOrigin+terrainSpan);ctx.save();ctx.transform((px.x-p.x)/1536,(px.y-p.y)/1536,(py.x-p.x)/1536,(py.y-p.y)/1536,p.x,p.y);ctx.drawImage(snowMap,0,0);ctx.restore();
 plane(22,19,11.5,11.5,'#d2d6d657',.015);for(const o of sim.objects)if(o.hp>0)winterShadow(o.x,o.y,o.w,o.d,o.h+(o.z||0));if(sim.tank)winterShadow(sim.tank.x,sim.tank.y,4.6,2.6,2);
 for(const [x,y]of winterTrees){const p=project(x,y),q=project(x+3,y+1);line(p,q,'#8290a34a',3);}
 for(const r of winterRubble){if(!sim.blocked(r.x,r.y))box(r,'#a09c93');}
 ring(40,18,4.1,'#699ec370','#699ec308');label(40,12.9,'RELAY  '+Math.round(sim.capture*100)+'%','#4f626f',9);
}
/* Masonry, sandbags, timber and the cap on top of a wall all take their colours from the
   biome. The cap used to be a hardcoded near-white, which is snow lying on the wall — correct
   in February and obviously wrong in August, where it reads as every wall in the district
   having been freshly rendered. */
function drawObject(o     ){
 const P=(sim.palette&&sim.palette())||{};
 const masonry=P.masonry||['#8d9297','#858b91','#989b9c','#7c858f'];
 const sandbag=P.sandbag||['#9b9c94','#92978f','#a0a29b'];
 if(o.hp<=0){for(let i=0;i<6;i++){const x=o.x+(i%3-1)*o.w*.35,y=o.y+(Math.floor(i/3)-.5)*o.d*.65;box({x,y,w:Math.max(.3,o.w*.25),d:Math.max(.3,o.d*.35),h:.22},P.wreck||'#85888b');plane(x,y,Math.max(.3,o.w*.25),Math.max(.3,o.d*.35),P.wreckTop||'#ebeff4',.23);}return;}
 const long=Math.max(o.w,o.d),alongX=o.w>=o.d,base=o.z||0,inside=selected.some((id     )=>sim.units[id]&&sim.indoors(sim.units[id])),fade=inside&&o.h>2?.65:1;
 if(['brick','concrete','sand'].includes(o.material)){const rows=Math.ceil(o.h/.42),cols=Math.ceil(long/.8),bh=o.h/rows;for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){const bw=long/cols,shift=(col+.5)*bw-long/2;box({x:o.x+(alongX?shift:0),y:o.y+(alongX?0:shift),w:alongX?bw-.035:o.w,d:alongX?o.d:bw-.035,z:base+row*bh,h:bh-.025},o.material==='sand'?sandbag[(col+row)%3]:masonry[(col+row*3)%4],fade);}
 box({x:o.x,y:o.y,w:o.w+.09,d:o.d+.09,z:base+o.h,h:.13},P.cap||'#f3f5f8',fade);
 }else{box(o,P.timber||'#8d8068');for(let i=0;i<3;i++){const p=o.x-o.w/2+o.w*i/3;line(project(p,o.y+o.d/2,base),project(p,o.y+o.d/2,base+o.h),P.timberLine||'#5e5b50',.7);}plane(o.x,o.y,o.w*.9,o.d*.8,P.roof||'#e9edf1',base+o.h+.01);}
}
/* A bare winter tree and a tree in leaf are different silhouettes, not different colours: in
   a biome with foliage the branches carry a canopy, and without one they are sticks. */
function drawTree(x     ,y     ,index     ){
 const h=4+(index%3),a=project(x,y),top=project(x+.12,y,h);
 const trunk=biomeColour('tree','#545d66');
 const leafy=(typeof sim!=='undefined'&&sim.palette&&sim.palette().trees>1.2);
 line(a,top,trunk,Math.max(1.5,scale()*.15));
 for(let i=1;i<6;i++){const z=h*i/6,dir=(i%2?1:-1),start=project(x,y,z),end=project(x+dir*(.6+i*.14),y+Math.sin(i*7+index)*.55,z+.8);line(start,end,trunk,Math.max(1,scale()*.07));const twig=project(x+dir*(.7+i*.16),y+.3,z+1.35);line(end,twig,trunk,.8);}
 if(leafy){
  const c=project(x,y,h*.78),r=scale()*(1.5+(index%3)*.35);
  ctx.fillStyle=trunk;ctx.globalAlpha=.55;
  ctx.beginPath();ctx.ellipse(c.x,c.y,r,r*.8,0,0,7);ctx.fill();
  ctx.globalAlpha=1;
 }
}
function drawTank(t=sim.tank){if(!t)return;
 /* At the moment drawn, between the battle's last two steps (Engine 6.0, draw-tween.js). */
 const selectedTank=selected.includes(t.id),T=drawnAt(t),heading=drawnAngle(t)||0,aim=drawnTurret(t)??heading,parts       =[];
 const at=(x     ,y     ,z     ,angle=heading)=>project(T.x+x*Math.cos(angle)-y*Math.sin(angle),T.y+x*Math.sin(angle)+y*Math.cos(angle),z);
 const part=(x     ,y     ,w     ,d     ,z     ,h     ,color     ,angle=heading)=>{const points=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];parts.push({depth:at(x,y,z,angle).y,draw:()=>{const low=points.map(([a,b])=>at(x+a,y+b,z,angle)),high=points.map(([a,b])=>at(x+a,y+b,z+h,angle));const faces=[0,1,2,3].sort((a,b)=>(low[a].y+low[(a+1)%4].y)-(low[b].y+low[(b+1)%4].y));for(const i of faces){const j=(i+1)%4;polygon([low[i],low[j],high[j],high[i]],shade(color,[.62,.75,.85,.7][i]),'#00000012');}polygon(high,color,'#ffffff22');}});};
 if(selectedTank)ring(T.x,T.y,3.1,'#c4a64d','#d9b94a12');
 // Model-local +X is the nose; transform the entire hull into the movement heading.
 for(const side of [-1,1]){part(0,side*1.12,4.8,.65,.1,.65,'#3f484d');for(let i=0;i<7;i++)part(-2.05+i*.67,side*1.4,.4,.09,.17,.42,'#7d868b');}
 part(0,0,4.25,2.5,.55,.85,t.hp>0?'#7a8071':'#515859');part(0,0,3.8,2.2,1.4,.25,'#bdc3bd');
 // Rear engine grille stays opposite the nose. The turret may aim independently.
 for(let i=0;i<4;i++)part(-1.5+i*.25,.3,.1,.6,1.66,.025,'#5f6a65');
 parts.sort((a,b)=>a.depth-b.depth);parts.forEach(p=>p.draw());parts.length=0;
 part(-.25,0,2.1,1.7,1.6,.52,t.hp>0?'#828b7b':'#686c67',aim);part(-.2,0,1.6,1.3,2.13,.025,'#e3e8e8',aim);part(-.45,0,.6,.7,2.14,.1,'#69776e',aim);parts.sort((a,b)=>b.depth-a.depth);parts.forEach(p=>p.draw());
 line(at(.4,0,1.91,aim),at(3.5,0,1.91,aim),'#424e50',Math.max(2,scale()*.15));line(at(-1.3,-.65,1.8),at(-1.3,-.65,3.4),'#525d62',.8);
 const p=project(T.x,T.y,2.8);if(selectedTank){ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillStyle='#685c34';ctx.fillText(t.team?'RED ARMOR':'KESTREL',p.x,p.y);ctx.fillStyle='#526b6d';ctx.fillRect(p.x-15,p.y+5,30,2);ctx.fillStyle='#d3b64f';ctx.fillRect(p.x-15,p.y+5,30*Math.max(0,t.hp)/t.maxHp,2);}if(t.hp<t.maxHp*.5){ctx.fillStyle='#4c565b88';ctx.beginPath();ctx.arc(p.x+Math.sin(sim.time)*5,p.y-8,10,0,7);ctx.fill();}
}
/* A man being carried is not standing, not prone and not where his own feet are: he is across
   somebody's shoulders or slung between two men. Drawn as a short horizontal body at carry
   height so the pair reads as two men moving a casualty rather than as three men standing in
   the same square metre. */
function carriedBody(u     ){
 const D=drawnAt(u),X=D.x,Y=D.y,k=scale(),h=u.carried==='fireman'?1.25:u.carried==='support'?1.05:.95;
 const a=(drawnAngle(u)||0)+Math.PI/2;
 const dx=Math.cos(a)*.42,dy=Math.sin(a)*.42;
 line(project(X-dx,Y-dy,h),project(X+dx,Y+dy,h),u.team===0?'#55665c':'#75776b',Math.max(2,k*.2));
 const head=project(X+dx*1.25,Y+dy*1.25,h+.05);
 ctx.fillStyle='#4b595a';ctx.beginPath();ctx.ellipse(head.x,head.y,k*.1,k*.095,0,0,7);ctx.fill();
 // An arm hanging down, which is the silhouette everybody recognises.
 line(project(X-dx*.3,Y-dy*.3,h),project(X-dx*.3,Y-dy*.3,h-.45),'#4c5a55',Math.max(1,k*.08));
}
function soldier(u     ){if(!visible(u))return;const sel=selected.includes(u.id);if(!u.alive&&!u.carried){
 /* A casualty is a body in the attitude the way he went down put him in — bodies-fx.js draws
    it — and a short grey line only when there is no fall on record for him. */
 if(typeof drawSoldierBody!=='function'||!drawSoldierBody(u))
  line(project(u.x-.4,u.y,.08),project(u.x+.4,u.y,.08),'#616a68',3);
 return;}
 if(u.carried){carriedBody(u);return;}/* Where he is drawn this frame (Engine 6.0, draw-tween.js), and his stride on the drawn clock. */const D=drawnAt(u),X=D.x,Y=D.y,now=drawnTime(),prone=u.posture==='prone',crouch=u.posture==='crouch',h=prone?.45:crouch?1:1.5,k=scale(),f=drawnAngle(u),side={x:Math.cos(f+Math.PI/2),y:Math.sin(f+Math.PI/2)},walk=u.path.length?Math.sin(now*(u.pace==='sprint'?21:u.pace==='run'?17:u.pace==='slow'?7:12)+u.id)*.25:0;
 winterShadow(X,Y,.3,.3,h);if(sel)ring(X,Y,.56,'#4a9dbe85');const uniform=u.team===0?'#58695f':'#77796d',dark='#39484d',hip={x:X,y:Y,z:h*.43};
 for(const sign of [-1,1]){const knee={x:X+side.x*.15*sign+Math.cos(f)*walk*sign,y:Y+side.y*.15*sign+Math.sin(f)*walk*sign,z:h*.23};line(project(hip.x,hip.y,hip.z),project(knee.x,knee.y,knee.z),uniform,Math.max(1,k*.11));line(project(knee.x,knee.y,knee.z),project(knee.x+Math.cos(f)*.08,knee.y+Math.sin(f)*.08,.08),dark,Math.max(1,k*.1));}
 line(project(X,Y,h*.42),project(X,Y,h*.79),uniform,Math.max(2,k*.22));const head=project(X,Y,h*.9);ctx.fillStyle='#4b595a';ctx.beginPath();ctx.ellipse(head.x,head.y,k*.12,k*.115,0,0,7);ctx.fill();ctx.fillStyle='#b1b9b8';ctx.beginPath();ctx.ellipse(head.x-.4,head.y-.8,k*.10,k*.055,-.25,Math.PI,Math.PI*2);ctx.fill();
 const hand={x:X+Math.cos(f)*.38,y:Y+Math.sin(f)*.38,z:h*.64};for(const sign of [-1,1])line(project(X+side.x*.15*sign,Y+side.y*.15*sign,h*.74),project(hand.x,hand.y,hand.z),uniform,Math.max(1,k*.1));line(project(X,Y,h*.64),project(X+Math.cos(f)*(u.weapon==='PISTOL'?.5:.9),Y+Math.sin(f)*(u.weapon==='PISTOL'?.5:.9),h*.64),u.weapon==='AT'?'#666b52':'#2f3c42',u.weapon==='AT'?3:1.4);
 const p=project(X,Y,h+ .35);if(sel){ctx.fillStyle='#479dbb';ctx.fillRect(p.x-4,p.y,8*u.hp/100,1.5);}if(u.suppression>.65){ctx.fillStyle='#b77838';ctx.font='bold 7px Arial';ctx.textAlign='center';ctx.fillText('PINNED',p.x,p.y-4);}if(debug&&sel){ctx.font='9px monospace';ctx.fillStyle='#364b59';ctx.fillText(u.intent,p.x,p.y-15);if(u.memory)line(project(X,Y,1),project(u.memory.x,u.memory.y,1),u.memory.source==='sound'?'#a3823688':'#be655588',1,[3,4]);}}
function render(){ctx.clearRect(0,0,W,H);terrain();paths();if(typeof drawScorch==='function')drawScorch();const entries=sim.objects.map((o     )=>({depth:project(o.x,o.y).y,draw:()=>cachedWinterObject(o)}));if(sim.tank)entries.push({depth:project(sim.tank.x,sim.tank.y).y,draw:drawTank});for(const u of sim.units)entries.push({depth:project(u.x,u.y).y,draw:()=>soldier(u)});winterTrees.forEach(([x,y],i)=>entries.push({depth:project(x,y).y,draw:()=>drawTree(x,y,i)}));entries.sort((a     ,b     )=>a.depth-b.depth);entries.forEach((e     )=>e.draw());effects();if(pointer&&pointer.button===0&&drag&&Math.hypot(drag.x-pointer.x,drag.y-pointer.y)>6){ctx.fillStyle='#489ac21a';ctx.strokeStyle='#4389ae';ctx.fillRect(pointer.x,pointer.y,drag.x-pointer.x,drag.y-pointer.y);ctx.strokeRect(pointer.x,pointer.y,drag.x-pointer.x,drag.y-pointer.y);}if(debug){ctx.fillStyle='#ffffffdd';ctx.fillRect(12,205,330,105);ctx.fillStyle='#3c4c56';ctx.font='11px monospace';ctx.textAlign='left';[`TRUTH VIEW · Step ${simMs.toFixed(2)} ms`,`Shots ${sim.stats.shots} / hits ${sim.stats.hits} / rounds ${sim.projectiles.length}`,`Penetrations ${sim.stats.penetrations} / ricochets ${sim.stats.ricochets}`,`Blasts ${sim.stats.blasts} · perception lines enabled`].forEach((t,i)=>ctx.fillText(t,22,225+i*22));}drawMini();}
               