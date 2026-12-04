/* GENERATED from src/camp-fx.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The base 7.92 — a camp drawn (src/camp.ts): presentation only, nothing here touches the simulation.

   A camp's pieces are the battle's objects with the headquarters' kinds (HESCO, sandbags, a generator, crates, flood masts,
   a map table), and they are drawn by the headquarters' own drawer (places-fx.js furniture, lent as GL.placeDraw) into one
   mesh, made again when a piece is lost. The tents are drawn here: canvas walls to the eave where the battle's walls still
   stand (a wall a blast took is a hole in the canvas), a ridge pole and, from a man's eyes, the roof pitched over it (from
   above it is left off, as the headquarters' roofs are, so the men inside can be seen); a tent that has lost half its walls
   lies in a heap. Inside, each bed space: a roll mat, a sleeping bag and a kit bag at the head. The mortar line's tubes
   (7.93) are drawn here too, each on the bearing it last fired on. */
(function(){
'use strict';
if(typeof document==='undefined'||!window.CinderGL||!CinderGL.scene||!CinderGL.internal)return;
const GL=CinderGL,I=GL.internal,gl=I.gl,PD=()=>GL.placeDraw;
GL.drawnBy=Object.assign(GL.drawnBy||{},{camp:true});
const CANVAS='#b8ab83',CANVAS_IN='#9a8e6a',SHEET='#5d5a48',POLE='#6a5a40',MAT='#3f5236',BAG='#5d6a45',KIT='#4d4a3a',HEAP='#a39770';
let built     =null,builtFor     =null,builtKey='';
function keyOf(){
 let k=sim.camps.length+':'+sim.objects.length+':'+(sim.gridVersion||0)+':'+(I.POV&&I.POV.on?1:0);
 for(const C of sim.camps){let alive=0;for(const id of C.pieces){const o=sim.objects[id];if(o&&o.hp>0&&!o.editorRemoved)alive++;}
  let walls=0;for(const bid of C.tents){const b=sim.buildings[bid];for(const id of b.objects||[]){const o=sim.objects[id];if(o&&o.hp>0&&!o.editorRemoved)walls++;}}
  k+=':'+alive+'/'+walls;}
 /* (a tube is drawn on the bearing it last fired on: the mesh made again when it turns) */
 for(const s of sim.support||[]){const B=s&&s.tubesOf&&s.tubesOf.mortar;if(B&&B.standing)for(const T of B.tubes)k+=':'+Math.round((T.az||0)*20);}
 return k;
}
function tent(M     ,R     ,b     ){
 const D=PD();const along=b.w>=b.d,L=along?b.w:b.d,Wd=along?b.d:b.w,x0=b.x-b.w/2,y0=b.y-b.d/2;
 const S=window.CinderSim&&CinderSim.Simulation&&CinderSim.Simulation.campModel,T=S?S.tent:{eave:1.8,ridge:2.9};
 const g=I.hAt(b.x,b.y);
 let up=0,all=0;
 for(const id of b.objects||[]){const o=sim.objects[id];if(!o||o.editorRemoved&&o.h<.05)continue;all++;if(o.hp>0&&!o.editorRemoved)up++;}
 /* the groundsheet */
 M.box(b.x,b.y,g+.005,b.w-.1,b.d-.1,.012,0,SHEET);
 /* the bed spaces: a roll mat, a sleeping bag on it, a kit bag at the head (by the wall) */
 for(const s of b.beds||[]){
  const c=Math.cos(s.a),sn=Math.sin(s.a),z=I.hAt(s.x,s.y);
  M.box(s.x,s.y,z+.017,1.9,.6,.02,s.a,MAT);
  M.box(s.x+c*.15,s.y+sn*.15,z+.037,1.5,.5,.07,s.a,BAG);
  M.box(s.x-c*1.15,s.y-sn*1.15,z+.02,.35,.62,.32,s.a,KIT);
 }
 if(up<all/2){
  /* a heap: what is left of it lying over the bed spaces */
  for(let i=0;i<3;i++){const t=(i-1)*L/3;M.box(b.x+(along?t:0),b.y+(along?0:t),g+.02,along?L/3-.2:Wd*.8,along?Wd*.8:L/3-.2,.18+.08*i,(i-1)*.08,HEAP);}
  return;
 }
 /* its walls where they stand, to the eave */
 for(const id of b.objects||[]){const o=sim.objects[id];if(!o||o.hp<=0||o.editorRemoved)continue;
  M.box(o.x,o.y,I.hAt(o.x,o.y),Math.max(o.w,.05),Math.max(o.d,.05),T.eave,0,CANVAS);}
 /* the ridge pole and its two uprights at the ends */
 const r0=along?[x0+.15,b.y]:[b.x,y0+.15],r1=along?[x0+b.w-.15,b.y]:[b.x,y0+b.d-.15];
 M.rod([r0[0],r0[1],g+T.ridge],[r1[0],r1[1],g+T.ridge],.08,POLE);
 for(const p of [r0,r1])M.rod([p[0],p[1],g],[p[0],p[1],g+T.ridge],.07,POLE);
 /* the roof, from a man's eyes: two slopes from the eaves to the ridge, and the gables */
 const e=T.eave+g,rz=T.ridge+g;
 const P=(t     ,s     ,z     )=>along?[x0+t,b.y+s,z]:[b.x+s,y0+t,z];
 const hw=Wd/2+.08;
 for(const sd of [-1,1]){
  const n=along?[0,sd*.6,.8]:[sd*.6,0,.8];
  R.quad(P(-.1,sd*hw,e-.05),P(L+.1,sd*hw,e-.05),P(L+.1,0,rz+.03),P(-.1,0,rz+.03),n,CANVAS);
  R.quad(P(-.1,0,rz-.02),P(L+.1,0,rz-.02),P(L+.1,sd*hw*.98,e-.1),P(-.1,sd*hw*.98,e-.1),[-n[0],-n[1],-n[2]],CANVAS_IN);
 }
 for(const t of [0,L]){const n=along?[t?1:-1,0,0]:[0,t?1:-1,0];R.quad(P(t,-hw,e),P(t,hw,e),P(t,0,rz),P(t,0,rz),n,CANVAS);}
}
/* (The mortar line 7.93) an 81 mm tube in its pit: the baseplate, the barrel at about 63 degrees on the bearing it last
   fired on (src/tubes.ts T.az), the bipod under it */
const TUBE='#4b5139',PLATE='#3a3d33';
function tubeOf(o     ){const s=sim.support&&sim.support[o.team],B=s&&s.tubesOf&&s.tubesOf.mortar;return B&&B.standing?B.tubes[o.tube]:null;}
function mortar(M     ,o     ){
 const g=I.hAt(o.x,o.y),T=tubeOf(o),az=T?T.az||0:0,c=Math.cos(az),s=Math.sin(az),el=1.1,ce=Math.cos(el),se=Math.sin(el),L=1.28;
 M.box(o.x,o.y,g+.01,.52,.52,.05,az,PLATE);
 const b=[o.x-c*.18,o.y-s*.18,g+.07],t=[b[0]+c*ce*L,b[1]+s*ce*L,b[2]+se*L];
 M.rod(b,t,.045,TUBE);
 const k=.62,p=[b[0]+c*ce*L*k,b[1]+s*ce*L*k,b[2]+se*L*k];
 for(const sd of [-1,1])M.rod(p,[o.x+c*.62-s*sd*.28,o.y+s*.62+c*sd*.28,g+.02],.016,TUBE);
}
function build(){
 const D=PD();if(!D)return null;
 const M=new D.Mesh(),R=new D.Mesh();
 for(const C of sim.camps){
  for(const id of C.pieces){const o=sim.objects[id];if(!o||o.hp<=0||o.editorRemoved||o.campPart==='tent')continue;
   if(o.placeProp==='mortar'){mortar(M,o);continue;}
   D.furniture(M,o,I.hAt(o.x,o.y)+(o.z||0),R);}
  for(const bid of C.tents){const b=sim.buildings[bid];if(b)tent(M,R,b);}
 }
 return{main:D.upload(M),roofs:D.upload(R)};
}
GL.scene.add('opaque',()=>{
 if(!window.sim||!sim.camps||!sim.camps.length)return;
 const D=PD();if(!D)return;const prog=D.prog();if(!prog)return;
 const key=keyOf();
 if(builtFor!==sim||builtKey!==key){if(built)D.release(built);built=build();builtFor=sim;builtKey=key;}
 if(!built)return;
 gl.useProgram(prog.p);I.setCommon(prog,true);
 gl.disable(gl.BLEND);gl.depthMask(true);
 if(built.main){gl.bindVertexArray(built.main.vao);gl.drawArrays(gl.TRIANGLES,0,built.main.count);}
 if(built.roofs&&I.POV&&I.POV.on){gl.bindVertexArray(built.roofs.vao);gl.drawArrays(gl.TRIANGLES,0,built.roofs.count);}
},'camp');
})();
