/* GENERATED from src/portraits.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Cinderline portraits — a face and a uniform for every soldier.

   Two pictures per person, both derived from that person's stable id and nothing else: a
   head-and-shoulders face, and the same man standing in the kit his role actually carries.
   The id already survives a layout reset (people.js), so a man keeps his face across restarts
   of the same operation and two different people never share one.

   The generator is deliberately separated from the drawing. `features()` is arithmetic over a
   hashed seed and runs anywhere, which is what the tests check; `drawFace` and `drawFigure`
   need a 2D context and only run in the browser. Nothing here is a photograph, a composite of
   one, or a likeness of any real person: every face is a handful of curves positioned by
   parameters, the same way the weapons are a handful of filters positioned by parameters.

   A dead man is drawn from the same record, desaturated and darkened, because a KIA portrait
   that regenerated a different face would read as a different man. */
(function(root){
'use strict';
const TAU=Math.PI*2;

function hash(s     ){let n=2166136261;for(const c of String(s)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function rng(seed     ){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

/* Skin, hair and uniform ranges. Skin is a small ramp of real-ish tones rather than one
   colour with a brightness slider, because a brightness slider produces orange people. */
const SKIN=[
 {base:'#f0d3bb',shade:'#d8b096',line:'#a97f66'},
 {base:'#e6c2a2',shade:'#c99d7c',line:'#9b6f52'},
 {base:'#d4a882',shade:'#b5865f',line:'#875c3f'},
 {base:'#bd8a60',shade:'#9c6b45',line:'#6f4629'},
 {base:'#9c6b47',shade:'#7d5133',line:'#553420'},
 {base:'#7a4f33',shade:'#5f3a24',line:'#3d2415'},
 {base:'#5a3a26',shade:'#452b1b',line:'#2a180e'}
];
const HAIR=['#1d1713','#2b2018','#3d2a1c','#573a22','#7a5630','#9c7c44','#b9a06a','#6a6055','#8d8882','#b9b5ae'];
const EYES=['#4a3526','#5d422c','#2f2a26','#4f5c4a','#48606b','#5b6b74','#6b5a3f'];
const HEADGEAR=['helmet','helmet','helmet','cap','boonie','bare','helmet','beanie'];
const HAIRSTYLE=['crop','high-fade','buzz','side-part','tousled','receding','bald','long-back'];
const BEARD=['none','none','none','stubble','moustache','goatee','full','chinstrap'];

/* Team colours reuse the map palette so a portrait does not look pasted in from another game. */
const UNIFORM={
 0:{base:'#5d6a5c',shade:'#48533f',trim:'#7d8875',patch:'#87a2b4',helmet:'#5a6355',name:'Winter field'},
 1:{base:'#6c6047',shade:'#544b36',trim:'#8a7d5f',patch:'#b07a5f',helmet:'#63583f',name:'Steppe field'}
};

/* What a role hangs on itself. A machine gunner is drawn carrying belts and an engineer is
   drawn carrying a spade, so the figure identifies the job without reading the caption. */
const KIT     ={
 RIFLE:{carrier:true,pouches:3,extra:null},
 MG:{carrier:true,pouches:2,extra:'belt'},
 AT:{carrier:true,pouches:2,extra:'tube'},
 MARKSMAN:{carrier:false,pouches:3,extra:'scope'},
 SCOUT:{carrier:false,pouches:2,extra:'antenna'},
 MEDIC:{carrier:true,pouches:2,extra:'aidbag'},
 ENGINEER:{carrier:true,pouches:3,extra:'spade'},
 GRENADIER:{carrier:true,pouches:4,extra:'grenades'},
 SUPPLY:{carrier:true,pouches:4,extra:'ammocan'},
 PISTOL:{carrier:false,pouches:1,extra:null},
 CANNON:{carrier:true,pouches:2,extra:null}
};

/* ------------------------------------------------------------------ generation */

/* A man's army (Factions 4.3): where its men come from, how many grow a beard, and what they wear. A weighted
   draw from the same single number, so a face that had no army keeps the face it had. */
function factionLook(opt     ){
 const F=root.CinderSim&&root.CinderSim.Simulation&&root.CinderSim.Simulation.factions;
 if(!F)return null;
 let key=opt.faction;
 if(!key&&opt.team!=null&&root.sim&&root.sim.factionKey)key=root.sim.factionKey(opt.team);
 return key&&F[key]||null;
}
function weighted(w     ,u     ){let t=0;for(const x of w)t+=x;let a=u*t;for(let i=0;i<w.length;i++){a-=w[i];if(a<=0)return i;}return w.length-1;}
function features(id     ,opt     ){
 opt=opt||{};
 const r=rng(hash('portrait:'+id)),pick=(a     )=>a[Math.floor(r()*a.length)|0];
 const F=factionLook(opt),look=F&&F.portrait;
 const skinU=r();
 const skinIndex=look&&look.skin?weighted(look.skin,skinU):Math.floor(skinU*SKIN.length);
 const age=Math.round(19+Math.pow(r(),1.7)*28);          // conscript-heavy age curve
 const style=pick(HAIRSTYLE);
 return{
  id:String(id),seed:hash('portrait:'+id),age,
  skin:Object.assign({index:skinIndex},SKIN[skinIndex]),
  /* Proportions are multipliers on a neutral head, kept in a narrow band: outside about
     ±18% a face stops reading as a face and starts reading as a caricature. */
  face:{width:.86+r()*.3,length:.9+r()*.24,jaw:.74+r()*.5,cheek:r(),chin:.8+r()*.45,
        asym:(r()-.5)*.07},
  brow:{weight:.5+r()*.8,angle:(r()-.5)*.5,gap:.8+r()*.45},
  eyes:{spacing:.88+r()*.26,size:.85+r()*.32,tilt:(r()-.5)*.28,color:pick(EYES),lid:.35+r()*.45},
  nose:{length:.85+r()*.35,width:.8+r()*.45,bridge:.7+r()*.6,hook:(r()-.5)*.5},
  mouth:{width:.84+r()*.34,full:.7+r()*.6,curve:(r()-.55)*.5},
  ears:{size:.85+r()*.3,out:r()*.5},
  hair:{style,color:pick(HAIR),line:.2+r()*.3,mess:r()},
  beard:(()=>{const young=age<22&&r()<.6,b=young?'none':pick(BEARD),d=.4+r()*.6;
   /* An army that lets its men grow beards, or one that does not. */
   if(look&&look.beard!=null){const keep=(hash('beard:'+id)%1000)/1000<look.beard*2;return{style:young||!keep?'none':b,density:d};}
   return{style:young?'none':b,density:d};})(),
  /* Marks are not decoration: most faces have none. */
  marks:Array.from({length:r()<.62?0:1+Math.floor(r()*2)},()=>({
   x:(r()-.5)*1.5,y:(r()-.5)*1.4,len:.1+r()*.22,angle:r()*TAU,kind:r()<.7?'scar':'burn'})),
  headgear:opt.headgear||pick(HEADGEAR),
  build:{height:.93+r()*.15,frame:.85+r()*.35,stoop:r()*.5},
  uniform:Object.assign({},UNIFORM[opt.team?1:0],F&&F.dress?{base:F.dress.jacket,shade:F.dress.trousers,trim:F.dress.rim||F.dress.jacket,
   patch:F.color,helmet:F.dress.helmet,name:F.short}:{},{wear:.25+r()*.6,sleeves:r()<.35}),
  faction:F?F.key:null,
  kit:KIT[opt.role]||KIT.RIFLE,
  role:opt.role||'RIFLE',team:opt.team?1:0
 };
}

/* The record for a live simulation actor. Role and team come from the unit, everything else
   from the person, so the same man in a different job is the same face in different kit. */
function forUnit(unit     ,person     ){
 /* A man the campaign or the depot keeps has a key of his own (campaign.js portraitKey): the battle's
    person id is new every operation. */
 const id=(person&&(person.portraitKey||person.id))||('unit:'+(unit&&unit.id));
 return features(id,{team:unit&&unit.team?1:0,
  role:(unit&&(unit.commandRole==='Supply'?'SUPPLY':unit.weapon||unit.role))||'RIFLE',
  headgear:unit&&unit.zombie?'bare':unit&&unit.headgear?(unit.headgear==='scarf'?'beanie':unit.headgear==='helmet'?'helmet':unit.headgear):undefined,
  faction:(unit&&unit.faction)||(person&&person.faction)||undefined});
}

/* ------------------------------------------------------------------ colour */

function mixHex(a     ,b     ,t     ){
 const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
 const r=Math.round((x>>16)+(((y>>16)-(x>>16))*t)),
       g=Math.round(((x>>8)&255)+((((y>>8)&255)-((x>>8)&255))*t)),
       bl=Math.round((x&255)+(((y&255)-(x&255))*t));
 return'#'+((1<<24)+(r<<16)+(g<<8)+bl).toString(16).slice(1);
}
/* KIA treatment: pull every colour toward the grey the corpses are drawn in, then darken.
   Doing it per colour rather than with a canvas filter keeps it working where filter is not
   supported, and keeps the face recognisably the same face. */
function tone(color     ,dead     ){return dead?mixHex(mixHex(color,'#5b615c',.72),'#000000',.18):color;}

/* ------------------------------------------------------------------ face */

/* Head and shoulders, drawn into the box (0,0,w,h). Everything is a fraction of one head
   width H, so the picture scales cleanly from a 44 px roster thumbnail upward. */
function drawFace(ctx     ,w     ,h     ,f     ,opt     ){
 opt=opt||{};
 const dead=!!opt.dead,S=f.skin,H=Math.min(w/2.5,h/3.1);
 const cx=w/2+f.face.asym*H*.4,cy=h*.46;
 const skin=tone(S.base,dead),shade=tone(S.shade,dead),line=tone(S.line,dead);
 const hairColor=tone(f.hair.color,dead),cloth=tone(f.uniform.base,dead),clothDark=tone(f.uniform.shade,dead);

 ctx.save();
 ctx.clearRect(0,0,w,h);
 const bg=ctx.createRadialGradient(w/2,h*.4,H*.3,w/2,h*.5,Math.max(w,h)*.8);
 bg.addColorStop(0,dead?'#3c443f':'#525e57');bg.addColorStop(1,dead?'#232a28':'#2c3632');
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);

 const hw=H*f.face.width,hl=H*f.face.length;
 // Shoulders and collar first: everything else overlaps them.
 ctx.fillStyle=clothDark;
 ctx.beginPath();
 ctx.moveTo(cx-hw*2.1,h+2);ctx.quadraticCurveTo(cx-hw*1.5,cy+hl*.92,cx-hw*.62,cy+hl*.8);
 ctx.lineTo(cx+hw*.62,cy+hl*.8);ctx.quadraticCurveTo(cx+hw*1.5,cy+hl*.92,cx+hw*2.1,h+2);
 ctx.closePath();ctx.fill();
 ctx.fillStyle=cloth;
 ctx.beginPath();
 ctx.moveTo(cx-hw*1.9,h+2);ctx.quadraticCurveTo(cx-hw*1.35,cy+hl*.99,cx-hw*.55,cy+hl*.86);
 ctx.lineTo(cx+hw*.55,cy+hl*.86);ctx.quadraticCurveTo(cx+hw*1.35,cy+hl*.99,cx+hw*1.9,h+2);
 ctx.closePath();ctx.fill();
 /* His army's pattern on the cloth (Colours 4.4): the same tile the army book shows. */
 {const CC=root.CinderColours,A=root.CinderSim&&root.CinderSim.Simulation.armies;
  if(CC&&f.faction&&A&&A[f.faction]&&A[f.faction].camo.kind!=='plain'&&!(f.faction==='militia'&&(f.seed%3)!==0)){
   const tile=CC.camoTile(f.faction,96,.7),pat=ctx.createPattern(tile,'repeat');
   if(pat){ctx.save();ctx.globalAlpha=dead?.45:.92;ctx.fillStyle=pat;ctx.fill();ctx.restore();}
  }}
 ctx.fillStyle=shade;
 ctx.fillRect(cx-hw*.34,cy+hl*.38,hw*.68,hl*.55);

 for(const side of [-1,1]){
  ctx.fillStyle=shade;
  ctx.beginPath();
  ctx.ellipse(cx+side*hw*(1+f.ears.out*.12),cy+hl*.06,H*.1*f.ears.size,H*.17*f.ears.size,0,0,TAU);
  ctx.fill();
 }

 // Skull: forehead, temples, cheekbones, jaw, chin, as one closed curve.
 const jaw=f.face.jaw,chin=f.face.chin;
 ctx.beginPath();
 ctx.moveTo(cx,cy-hl*.98);
 ctx.bezierCurveTo(cx+hw*.86,cy-hl*.95,cx+hw*1.02,cy-hl*.3,cx+hw*(.95+f.face.cheek*.06),cy+hl*.08);
 ctx.bezierCurveTo(cx+hw*.9*jaw,cy+hl*.5,cx+hw*.55*jaw,cy+hl*.82,cx,cy+hl*(.92*chin));
 ctx.bezierCurveTo(cx-hw*.55*jaw,cy+hl*.82,cx-hw*.9*jaw,cy+hl*.5,cx-hw*(.95+f.face.cheek*.06),cy+hl*.08);
 ctx.bezierCurveTo(cx-hw*1.02,cy-hl*.3,cx-hw*.86,cy-hl*.95,cx,cy-hl*.98);
 ctx.closePath();
 ctx.fillStyle=skin;ctx.fill();
 // One light, from the left, as everywhere else in the game.
 ctx.save();ctx.clip();
 ctx.fillStyle=shade;ctx.globalAlpha=.4;
 ctx.beginPath();ctx.moveTo(cx+hw*.25,cy-hl);ctx.lineTo(cx+hw*1.2,cy-hl);
 ctx.lineTo(cx+hw*1.2,cy+hl);ctx.lineTo(cx+hw*.05,cy+hl);ctx.closePath();ctx.fill();
 ctx.globalAlpha=1;ctx.restore();

 // Sockets, eyes, lids, brows.
 const ex=hw*.42*f.eyes.spacing,ey=cy-hl*.06,er=H*.115*f.eyes.size;
 for(const side of [-1,1]){
  const x=cx+side*ex,tilt=f.eyes.tilt*side*H*.06;
  ctx.fillStyle=shade;ctx.globalAlpha=.55;
  ctx.beginPath();ctx.ellipse(x,ey+tilt-er*.2,er*1.55,er*1.25,0,0,TAU);ctx.fill();
  ctx.globalAlpha=1;
  ctx.fillStyle=dead?'#8d9089':'#e8e4d8';
  ctx.beginPath();ctx.ellipse(x,ey+tilt,er,er*.62,0,0,TAU);ctx.fill();
  ctx.fillStyle=tone(f.eyes.color,dead);
  ctx.beginPath();ctx.arc(x+side*er*.06,ey+tilt,er*.44,0,TAU);ctx.fill();
  ctx.fillStyle=dead?'#2b2e2b':'#141613';
  ctx.beginPath();ctx.arc(x+side*er*.06,ey+tilt,er*.2,0,TAU);ctx.fill();
  if(!dead){ctx.fillStyle='#ffffffcc';ctx.beginPath();ctx.arc(x+side*er*.06-er*.16,ey+tilt-er*.18,er*.09,0,TAU);ctx.fill();}
  ctx.fillStyle=skin;
  ctx.beginPath();
  ctx.moveTo(x-er*1.1,ey+tilt-er*.62);
  ctx.quadraticCurveTo(x,ey+tilt-er*(.62-f.eyes.lid*1.2),x+er*1.1,ey+tilt-er*.62);
  ctx.lineTo(x+er*1.1,ey+tilt-er*1.3);ctx.lineTo(x-er*1.1,ey+tilt-er*1.3);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle=line;ctx.lineWidth=Math.max(.7,H*.016);
  ctx.beginPath();
  ctx.moveTo(x-er*1.05,ey+tilt-er*.5);
  ctx.quadraticCurveTo(x,ey+tilt-er*(.5-f.eyes.lid*1.15),x+er*1.05,ey+tilt-er*.5);
  ctx.stroke();
  ctx.strokeStyle=hairColor;ctx.lineWidth=H*.05*f.brow.weight;ctx.lineCap='round';
  ctx.beginPath();
  ctx.moveTo(x-er*1.25,ey-er*1.5*f.brow.gap+side*f.brow.angle*H*.1);
  ctx.quadraticCurveTo(x,ey-er*2.05*f.brow.gap,x+er*1.25,ey-er*1.55*f.brow.gap-side*f.brow.angle*H*.1);
  ctx.stroke();
 }

 // Nose: a bridge line and a shaded underside rather than an outline, which reads better small.
 const nb=cy-hl*.05,nt=cy+hl*.26*f.nose.length,nw=hw*.2*f.nose.width;
 ctx.strokeStyle=line;ctx.lineWidth=Math.max(.7,H*.018);ctx.globalAlpha=.5;
 ctx.beginPath();ctx.moveTo(cx-nw*.3*f.nose.bridge,nb);
 ctx.quadraticCurveTo(cx-nw*(.5+f.nose.hook),nt-hl*.06,cx-nw,nt);ctx.stroke();
 ctx.globalAlpha=1;
 ctx.fillStyle=shade;
 ctx.beginPath();ctx.ellipse(cx,nt,nw*1.15,nw*.52,0,0,Math.PI);ctx.fill();
 ctx.fillStyle=line;
 for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(cx+side*nw*.55,nt-nw*.05,nw*.22,nw*.16,0,0,TAU);ctx.fill();}

 const mw=hw*.46*f.mouth.width,my=cy+hl*.48;
 ctx.strokeStyle=tone(mixHex(S.line,'#7a3f3a',.45),dead);
 ctx.lineWidth=Math.max(1,H*.035*f.mouth.full);ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(cx-mw,my);
 ctx.quadraticCurveTo(cx,my+f.mouth.curve*H*.09,cx+mw,my);ctx.stroke();
 if(f.age>34){                                  // nasolabial lines arrive with age, not rank
  ctx.strokeStyle=line;ctx.globalAlpha=.32;ctx.lineWidth=Math.max(.6,H*.015);
  for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(cx+side*nw*1.2,nt);
   ctx.quadraticCurveTo(cx+side*mw*1.15,my-hl*.06,cx+side*mw*.95,my+hl*.06);ctx.stroke();}
  ctx.globalAlpha=1;
 }

 if(f.beard.style!=='none'){
  ctx.fillStyle=hairColor;ctx.globalAlpha=f.beard.style==='stubble'?.32*f.beard.density:.92;
  if(f.beard.style==='moustache'){ctx.beginPath();ctx.ellipse(cx,my-hl*.09,mw*.95,hl*.06,0,0,TAU);ctx.fill();}
  else if(f.beard.style==='goatee'){ctx.beginPath();ctx.ellipse(cx,my+hl*.17,mw*.62,hl*.14,0,0,TAU);ctx.fill();}
  else{
   ctx.beginPath();
   ctx.moveTo(cx-hw*.92*jaw,cy+hl*.12);
   ctx.bezierCurveTo(cx-hw*.85*jaw,cy+hl*.72,cx-hw*.4,cy+hl*.95*chin,cx,cy+hl*.95*chin);
   ctx.bezierCurveTo(cx+hw*.4,cy+hl*.95*chin,cx+hw*.85*jaw,cy+hl*.72,cx+hw*.92*jaw,cy+hl*.12);
   ctx.lineTo(cx+hw*.7,cy+hl*.38);ctx.quadraticCurveTo(cx,cy+hl*.2,cx-hw*.7,cy+hl*.38);
   ctx.closePath();ctx.fill();
   if(f.beard.style!=='chinstrap'){ctx.beginPath();ctx.ellipse(cx,my-hl*.08,mw*.9,hl*.055,0,0,TAU);ctx.fill();}
  }
  ctx.globalAlpha=1;
 }

 for(const m of f.marks){
  ctx.strokeStyle=m.kind==='scar'?tone(mixHex(S.base,'#c98d81',.6),dead):tone(mixHex(S.line,'#6b4f42',.5),dead);
  ctx.lineWidth=Math.max(.8,H*(m.kind==='scar'?.02:.05));ctx.globalAlpha=m.kind==='scar'?.9:.45;
  const x=cx+m.x*hw*.6,y=cy+m.y*hl*.4,dx=Math.cos(m.angle)*m.len*H,dy=Math.sin(m.angle)*m.len*H;
  ctx.beginPath();ctx.moveTo(x-dx,y-dy);ctx.lineTo(x+dx,y+dy);ctx.stroke();ctx.globalAlpha=1;
 }

 drawHair(ctx,cx,cy,hw,hl,H,f,hairColor,dead);
 drawHeadgear(ctx,cx,cy,hw,hl,H,f,dead);

 ctx.fillStyle=clothDark;
 ctx.beginPath();
 ctx.moveTo(cx-hw*.62,cy+hl*.78);ctx.lineTo(cx,cy+hl*1.12);ctx.lineTo(cx+hw*.62,cy+hl*.78);
 ctx.lineTo(cx+hw*.9,cy+hl*.95);ctx.lineTo(cx-hw*.9,cy+hl*.95);ctx.closePath();ctx.fill();
 /* The flag on his sleeve, where there is one to wear (Colours 4.4). */
 const flagImg=root.CinderColours&&f.faction&&f.faction!=='militia'?root.CinderColours.flagImage(f.faction):null;
 if(flagImg&&flagImg.complete&&flagImg.naturalWidth){ctx.save();if(dead)ctx.globalAlpha=.55;ctx.drawImage(flagImg,cx+hw*1.05,cy+hl*1.02,hw*.54,hw*.36);ctx.restore();}
 else{ctx.fillStyle=tone(f.uniform.patch,dead);ctx.fillRect(cx+hw*1.05,cy+hl*1.1,hw*.5,hl*.1);}
 ctx.restore();
 return ctx;
}

function drawHair(ctx     ,cx     ,cy     ,hw     ,hl     ,H     ,f     ,color     ,dead     ){
 const s=f.hair.style;
 if(s==='bald')return;
 ctx.fillStyle=color;
 const top=cy-hl*(1.02-f.hair.line*.2);
 if(s==='long-back'){
  ctx.beginPath();
  ctx.moveTo(cx-hw*1.02,cy+hl*.3);
  ctx.bezierCurveTo(cx-hw*1.18,cy-hl*.6,cx-hw*.7,top-hl*.08,cx,top-hl*.06);
  ctx.bezierCurveTo(cx+hw*.7,top-hl*.08,cx+hw*1.18,cy-hl*.6,cx+hw*1.02,cy+hl*.3);
  ctx.lineTo(cx+hw*.86,cy+hl*.05);
  ctx.bezierCurveTo(cx+hw*.6,cy-hl*.55,cx-hw*.6,cy-hl*.55,cx-hw*.86,cy+hl*.05);
  ctx.closePath();ctx.fill();
 }
 const drop=s==='receding'?-hl*.02:s==='buzz'?hl*.04:hl*.1;
 ctx.beginPath();
 ctx.moveTo(cx-hw*(s==='high-fade'?.82:.98),cy-hl*.28);
 ctx.bezierCurveTo(cx-hw*1.05,cy-hl*.86,cx-hw*.62,top-drop,cx+(s==='side-part'?hw*.22:0),top-drop);
 ctx.bezierCurveTo(cx+hw*.72,top-drop-(s==='tousled'?hl*.08*f.hair.mess:0),cx+hw*1.05,cy-hl*.86,cx+hw*(s==='high-fade'?.82:.98),cy-hl*.28);
 if(s==='receding'){
  ctx.bezierCurveTo(cx+hw*.75,cy-hl*.52,cx+hw*.4,cy-hl*.42,cx,cy-hl*.56);
  ctx.bezierCurveTo(cx-hw*.4,cy-hl*.42,cx-hw*.75,cy-hl*.52,cx-hw*.98,cy-hl*.28);
 }else{
  ctx.bezierCurveTo(cx+hw*.5,cy-hl*.66,cx-hw*.5,cy-hl*.66,cx-hw*(s==='high-fade'?.82:.98),cy-hl*.28);
 }
 ctx.closePath();ctx.fill();
 if(s==='buzz'||s==='crop'){ctx.globalAlpha=.25;ctx.fillStyle=tone('#000000',dead);ctx.fill();ctx.globalAlpha=1;}
}

function drawHeadgear(ctx     ,cx     ,cy     ,hw     ,hl     ,H     ,f     ,dead     ){
 const g=f.headgear;
 if(g==='bare')return;
 const shell=tone(f.uniform.helmet,dead),trim=tone(f.uniform.shade,dead);
 if(g==='helmet'){
  ctx.fillStyle=shell;
  ctx.beginPath();
  ctx.moveTo(cx-hw*1.12,cy-hl*.3);
  ctx.bezierCurveTo(cx-hw*1.2,cy-hl*1.12,cx+hw*1.2,cy-hl*1.12,cx+hw*1.12,cy-hl*.3);
  ctx.quadraticCurveTo(cx,cy-hl*.14,cx-hw*1.12,cy-hl*.3);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=trim;
  ctx.beginPath();ctx.ellipse(cx,cy-hl*.3,hw*1.12,hl*.07,0,0,Math.PI);ctx.fill();
  ctx.strokeStyle=trim;ctx.lineWidth=Math.max(1,H*.03);
  ctx.beginPath();ctx.moveTo(cx-hw*1.0,cy-hl*.24);ctx.lineTo(cx-hw*.5,cy+hl*.55);ctx.stroke();
  ctx.fillStyle=tone(f.uniform.patch,dead);ctx.fillRect(cx-hw*.2,cy-hl*.92,hw*.4,hl*.07);
 }else if(g==='cap'){
  ctx.fillStyle=shell;
  ctx.beginPath();ctx.ellipse(cx,cy-hl*.62,hw*1.02,hl*.42,0,Math.PI,0);ctx.fill();
  ctx.fillStyle=trim;
  ctx.beginPath();ctx.ellipse(cx-hw*.25,cy-hl*.26,hw*.95,hl*.11,0,Math.PI,0);ctx.fill();
 }else if(g==='boonie'){
  ctx.fillStyle=shell;
  ctx.beginPath();ctx.ellipse(cx,cy-hl*.66,hw*.92,hl*.36,0,Math.PI,0);ctx.fill();
  ctx.beginPath();ctx.ellipse(cx,cy-hl*.28,hw*1.5,hl*.16,0,0,TAU);ctx.fill();
 }else if(g==='beanie'){
  ctx.fillStyle=shell;
  ctx.beginPath();
  ctx.moveTo(cx-hw*1.02,cy-hl*.22);
  ctx.bezierCurveTo(cx-hw*1.08,cy-hl*1.08,cx+hw*1.08,cy-hl*1.08,cx+hw*1.02,cy-hl*.22);
  ctx.closePath();ctx.fill();
  ctx.fillStyle=trim;ctx.fillRect(cx-hw*1.04,cy-hl*.36,hw*2.08,hl*.16);
 }
}

/* ------------------------------------------------------------------ figure */

/* Full length, standing, in the kit the role carries. Same record and same colours as the
   face, so the two pictures are obviously the same man. */
function drawFigure(ctx     ,w     ,h     ,f     ,opt     ){
 opt=opt||{};
 const dead=!!opt.dead;
 const unit=Math.min(w/2.6,h/8.4)*f.build.height;   // one head-height
 const cx=w/2,ground=h*.955,head=ground-unit*7.4;
 const skin=tone(f.skin.base,dead),shade=tone(f.skin.shade,dead);
 const cloth=tone(f.uniform.base,dead),dark=tone(f.uniform.shade,dead),trim=tone(f.uniform.trim,dead);
 const frame=f.build.frame;

 ctx.save();
 ctx.clearRect(0,0,w,h);
 const bg=ctx.createLinearGradient(0,0,0,h);
 bg.addColorStop(0,dead?'#2f3733':'#47524c');bg.addColorStop(1,dead?'#1e2422':'#293230');
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.fillStyle=dead?'#00000038':'#00000030';
 ctx.beginPath();ctx.ellipse(cx,ground,unit*1.5,unit*.3,0,0,TAU);ctx.fill();

 const shoulder=head+unit*1.25,hip=head+unit*3.9,knee=head+unit*5.5;
 const sw=unit*1.08*frame;
 for(const side of [-1,1]){
  ctx.strokeStyle=side<0?cloth:dark;ctx.lineWidth=unit*.44*frame;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(cx+side*unit*.34,hip);
  ctx.quadraticCurveTo(cx+side*unit*.42,knee,cx+side*unit*(.3+side*.06),ground-unit*.18);
  ctx.stroke();
  ctx.fillStyle=tone('#31382f',dead);
  ctx.beginPath();ctx.ellipse(cx+side*unit*(.3+side*.06),ground-unit*.1,unit*.34,unit*.2,0,0,TAU);ctx.fill();
 }
 ctx.fillStyle=cloth;
 ctx.beginPath();
 ctx.moveTo(cx-sw,shoulder);
 ctx.quadraticCurveTo(cx-sw*.9,hip-unit*.6,cx-unit*.72*frame,hip+unit*.1);
 ctx.lineTo(cx+unit*.72*frame,hip+unit*.1);
 ctx.quadraticCurveTo(cx+sw*.9,hip-unit*.6,cx+sw,shoulder);
 ctx.quadraticCurveTo(cx,shoulder-unit*.34,cx-sw,shoulder);
 ctx.closePath();ctx.fill();
 ctx.fillStyle=dark;ctx.globalAlpha=.45;
 ctx.beginPath();ctx.moveTo(cx+unit*.1,shoulder-unit*.3);ctx.lineTo(cx+sw*1.1,shoulder-unit*.3);
 ctx.lineTo(cx+sw*1.1,hip+unit*.2);ctx.lineTo(cx+unit*.1,hip+unit*.2);ctx.closePath();ctx.fill();
 ctx.globalAlpha=1;

 if(f.kit.carrier){
  ctx.fillStyle=dark;
  ctx.fillRect(cx-sw*.78,shoulder+unit*.35,sw*1.56,unit*1.85);
  ctx.fillStyle=trim;
  const n=Math.max(1,f.kit.pouches);
  for(let i=0;i<n;i++)ctx.fillRect(cx-sw*.68+i*(sw*1.36/n),shoulder+unit*1.55,sw*1.0/n,unit*.62);
 }else{
  ctx.strokeStyle=trim;ctx.lineWidth=unit*.16;
  ctx.beginPath();ctx.moveTo(cx-sw*.7,shoulder+unit*.3);ctx.lineTo(cx+sw*.5,shoulder+unit*2);ctx.stroke();
 }
 for(const side of [-1,1]){
  ctx.strokeStyle=side<0?cloth:dark;ctx.lineWidth=unit*.34*frame;
  ctx.beginPath();ctx.moveTo(cx+side*sw*.92,shoulder+unit*.2);
  ctx.quadraticCurveTo(cx+side*sw*1.12,shoulder+unit*1.5,cx+side*sw*.72,shoulder+unit*2.5);
  ctx.stroke();
  if(f.uniform.sleeves){
   ctx.strokeStyle=skin;ctx.lineWidth=unit*.3*frame;
   ctx.beginPath();ctx.moveTo(cx+side*sw*1.02,shoulder+unit*1.7);
   ctx.quadraticCurveTo(cx+side*sw*1.0,shoulder+unit*2.1,cx+side*sw*.72,shoulder+unit*2.5);ctx.stroke();
  }
  ctx.fillStyle=tone('#3f4438',dead);
  ctx.beginPath();ctx.arc(cx+side*sw*.72,shoulder+unit*2.55,unit*.2,0,TAU);ctx.fill();
 }
 drawRoleKit(ctx,cx,shoulder,unit,sw,f,dead);
 ctx.fillStyle=shade;ctx.fillRect(cx-unit*.24,head+unit*.85,unit*.48,unit*.5);
 const box=unit*2.5;
 ctx.save();
 ctx.beginPath();ctx.rect(cx-box/2,head-unit*.62,box,box*1.02);ctx.clip();
 ctx.translate(cx-box/2,head-unit*.62);
 drawFaceHeadOnly(ctx,box,box*1.02,f,dead);
 ctx.restore();
 ctx.restore();
 return ctx;
}

/* The head only, with no ground, shoulders or collar, for compositing into the figure.
   Simplified features: at figure scale a head is about 28 px and the lid geometry of the
   full face turns into mud. */
function drawFaceHeadOnly(ctx     ,w     ,h     ,f     ,dead     ){
 const S=f.skin,H=Math.min(w/2.5,h/2.9),cx=w/2,cy=h*.5;
 const skin=tone(S.base,dead),shade=tone(S.shade,dead),line=tone(S.line,dead);
 const hw=H*f.face.width,hl=H*f.face.length,jaw=f.face.jaw,chin=f.face.chin;
 for(const side of [-1,1]){
  ctx.fillStyle=shade;ctx.beginPath();
  ctx.ellipse(cx+side*hw*(1+f.ears.out*.12),cy+hl*.06,H*.1*f.ears.size,H*.17*f.ears.size,0,0,TAU);ctx.fill();
 }
 ctx.beginPath();
 ctx.moveTo(cx,cy-hl*.98);
 ctx.bezierCurveTo(cx+hw*.86,cy-hl*.95,cx+hw*1.02,cy-hl*.3,cx+hw*.95,cy+hl*.08);
 ctx.bezierCurveTo(cx+hw*.9*jaw,cy+hl*.5,cx+hw*.55*jaw,cy+hl*.82,cx,cy+hl*.92*chin);
 ctx.bezierCurveTo(cx-hw*.55*jaw,cy+hl*.82,cx-hw*.9*jaw,cy+hl*.5,cx-hw*.95,cy+hl*.08);
 ctx.bezierCurveTo(cx-hw*1.02,cy-hl*.3,cx-hw*.86,cy-hl*.95,cx,cy-hl*.98);
 ctx.closePath();ctx.fillStyle=skin;ctx.fill();
 ctx.fillStyle=shade;ctx.globalAlpha=.35;
 ctx.beginPath();ctx.ellipse(cx+hw*.45,cy,hw*.6,hl*.9,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
 const ex=hw*.42*f.eyes.spacing,ey=cy-hl*.06,er=H*.1*f.eyes.size;
 for(const side of [-1,1]){
  ctx.fillStyle=dead?'#5f645e':'#1a1c18';
  ctx.beginPath();ctx.ellipse(cx+side*ex,ey,er*.8,er*.5,0,0,TAU);ctx.fill();
  ctx.strokeStyle=tone(f.hair.color,dead);ctx.lineWidth=H*.045*f.brow.weight;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(cx+side*ex-er,ey-er*1.6);ctx.lineTo(cx+side*ex+er,ey-er*1.75);ctx.stroke();
 }
 ctx.strokeStyle=line;ctx.lineWidth=Math.max(.7,H*.03);
 ctx.beginPath();ctx.moveTo(cx-hw*.2,cy+hl*.46);ctx.lineTo(cx+hw*.2,cy+hl*.46);ctx.stroke();
 if(f.beard.style!=='none'&&f.beard.style!=='stubble'){
  ctx.fillStyle=tone(f.hair.color,dead);ctx.globalAlpha=.85;
  ctx.beginPath();ctx.ellipse(cx,cy+hl*.62,hw*.62,hl*.28,0,0,TAU);ctx.fill();ctx.globalAlpha=1;
 }
 drawHair(ctx,cx,cy,hw,hl,H,f,tone(f.hair.color,dead),dead);
 drawHeadgear(ctx,cx,cy,hw,hl,H,f,dead);
}

function drawRoleKit(ctx     ,cx     ,shoulder     ,unit     ,sw     ,f     ,dead     ){
 const k=f.kit.extra,metal=tone('#3a423c',dead),wood=tone('#6d5a3e',dead);
 ctx.save();
 if(k==='belt'){
  ctx.strokeStyle=tone('#8a7c4f',dead);ctx.lineWidth=unit*.18;
  ctx.beginPath();ctx.moveTo(cx-sw*.8,shoulder+unit*.3);
  ctx.quadraticCurveTo(cx,shoulder+unit*1.9,cx+sw*.8,shoulder+unit*.55);ctx.stroke();
 }else if(k==='tube'){
  ctx.strokeStyle=metal;ctx.lineWidth=unit*.3;
  ctx.beginPath();ctx.moveTo(cx-sw*1.3,shoulder+unit*2.2);ctx.lineTo(cx+sw*1.15,shoulder-unit*.2);ctx.stroke();
 }else if(k==='antenna'){
  ctx.strokeStyle=metal;ctx.lineWidth=Math.max(1,unit*.07);
  ctx.beginPath();ctx.moveTo(cx+sw*.6,shoulder+unit*.6);
  ctx.quadraticCurveTo(cx+sw*1.5,shoulder-unit*1.6,cx+sw*1.1,shoulder-unit*2.8);ctx.stroke();
 }else if(k==='aidbag'){
  ctx.fillStyle=tone('#7d8478',dead);ctx.fillRect(cx+sw*.55,shoulder+unit*1.5,unit*.8,unit*.9);
  ctx.fillStyle=dead?'#8a5a55':'#b3554b';
  ctx.fillRect(cx+sw*.8,shoulder+unit*1.72,unit*.3,unit*.1);
  ctx.fillRect(cx+sw*.9,shoulder+unit*1.62,unit*.1,unit*.3);
 }else if(k==='spade'){
  ctx.strokeStyle=wood;ctx.lineWidth=unit*.12;
  ctx.beginPath();ctx.moveTo(cx-sw*1.15,shoulder+unit*2.3);ctx.lineTo(cx-sw*.85,shoulder+unit*.5);ctx.stroke();
  ctx.fillStyle=metal;ctx.beginPath();ctx.ellipse(cx-sw*.84,shoulder+unit*.35,unit*.22,unit*.3,0,0,TAU);ctx.fill();
 }else if(k==='scope'){
  ctx.strokeStyle=metal;ctx.lineWidth=unit*.22;
  ctx.beginPath();ctx.moveTo(cx-sw*1.25,shoulder+unit*2.4);ctx.lineTo(cx+sw*1.2,shoulder+unit*.1);ctx.stroke();
  ctx.fillStyle=tone('#5a6158',dead);ctx.fillRect(cx-unit*.2,shoulder+unit*1.05,unit*.75,unit*.22);
 }else if(k==='grenades'){
  ctx.fillStyle=tone('#4f5a44',dead);
  for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(cx-sw*.5+i*unit*.5,shoulder+unit*1.35,unit*.17,0,TAU);ctx.fill();}
 }else if(k==='ammocan'){
  ctx.fillStyle=tone('#4a5348',dead);
  ctx.fillRect(cx+sw*.6,shoulder+unit*1.7,unit*.95,unit*1.1);
  ctx.strokeStyle=metal;ctx.lineWidth=Math.max(1,unit*.08);
  ctx.beginPath();ctx.arc(cx+sw*.6+unit*.48,shoulder+unit*1.7,unit*.3,Math.PI,0);ctx.stroke();
 }
 ctx.restore();
}

const API={features,forUnit,drawFace,drawFigure,drawFaceHeadOnly,tone,mixHex,
 SKIN,HAIR,EYES,UNIFORM,KIT,HEADGEAR,HAIRSTYLE,BEARD};
root.CinderPortraits=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof globalThis!=='undefined'?globalThis:this);
