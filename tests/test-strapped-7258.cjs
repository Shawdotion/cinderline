/* Strapped 7.258: a drop-leg holster is strapped to his thigh, and a radio's whip is drawn whole. Shape and direction:
   - the holster as the map's figure draws it (gl-world.ts holsterOn, through gl-stub's tap), for men with a sidearm standing,
     walking, running, crouch-walking and knelt, at eight points of the stride: its inner face on his drawn right thigh's
     cloth from its top to its foot (within 2 mm: no air, not into him)
   - direction: a holster hung plumb from the hip joint (the old rule, worked here) stands off the same striding thighs by
     centimetres, so the measure sees what was wrong
   - the whip and the handset's cord (kit-draw.ts whipAndCord) ask to be drawn at least a pixel across; the rest of the kit
     keeps its half pixel
   node tests/test-strapped-7258.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const base=GAME+'/';
const R=require(base+'../tests/gl-stub.cjs').load(base,{mem:false,draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','gore-fx.js','places-fx.js']});
const S=CinderSim.Simulation,GL=R.GL,RD=CinderRagdoll,J=RD.J,KD=CinderKitDraw;
let pass=0,fail=0;
const t=(name,fn)=>{try{fn();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n     '+(e&&e.message||e));}};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
 environment:'woodland',mode:'skirmish',mapSize:240,squads:2,armour:'none',transport:'none',fireSupport:'none'};
const sim=new S(3);sim.setAutoplay(true);R.use(sim);for(let i=0;i<5;i++)R.step();
R.run('zoom=12;');R.frame();
const at=(p,j)=>[p[j*3],p[j*3+1],p[j*3+2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const near=(a,b)=>Math.hypot(...sub(a,b))<.002;
const MEN=sim.units.filter(q=>q.alive&&!q.vehicle&&!q.zombie&&q.sidearm&&q.sidearm.weaponId).slice(0,4);
const GAITS=[['stand',false,'walk'],['stand',true,'walk'],['stand',true,'run'],['crouch',true,'walk'],['crouch',false,'walk']];
function drawn(m,o){
 const p=new Float32Array(RD.JOINTS*3);
 RD.livingPose(p,Object.assign({x:m.x,y:m.y,g:sim.heightAt(m.x,m.y),facing:.7,moving:false,pace:'walk',phase:0,aiming:false,weapon:m.weapon,weaponId:m.weaponId,hc:'low',gunY:0,gunP:0,posture:'stand'},o));
 const segs=[];
 GL.setTap({seg(ow,ax,ay,az,bx,by,bz,wA,wB,fl){segs.push({a:[ax,ay,az],b:[bx,by,bz],wA,wB:wB==null?wA:wB,fl:fl|0});},disc(){},box(){}});
 try{GL.api.figure(m,p,{facing:.7,onHim:true});}finally{GL.setTap(null);}
 return {p,segs};
}
/* the gap of a bar's centre line (a to b, w wide) to the drawn thigh th (hip joint H to knee K), at five points down it, m */
function gaps(A,B,w,th,H,K){
 const ax=sub(K,H),lt=Math.hypot(...ax),a=ax.map(c=>c/lt),g=[];
 for(const s of [0,.25,.5,.75,1]){
  const q=[0,1,2].map(i=>A[i]+(B[i]-A[i])*s),tt=Math.max(0,Math.min(lt,dot(sub(q,H),a))),c=[0,1,2].map(i=>H[i]+a[i]*tt);
  g.push(Math.hypot(...sub(q,c))-(th.wA+(th.wB-th.wA)*tt/lt)/2-w/2);
 }
 return g;
}
const now=[],plumb=[];
for(const m of MEN)for(const [posture,moving,pace] of GAITS)for(let k=0;k<8;k++){
 const {p,segs}=drawn(m,{posture,moving,pace,phase:k/8*Math.PI*2,strideScale:moving?1:0});
 const H=at(p,J.rHi),K=at(p,J.rKn),th=segs.find(s=>near(s.a,H)&&near(s.b,K));
 const ho=segs.find(s=>s.fl===4&&s.wA>=.026&&s.wA<=.0451&&Math.hypot(...sub(s.a,H))<.15);
 now.push({what:posture+' '+(moving?pace:'still')+' '+k,th,ho,g:th&&ho?gaps(ho.a,ho.b,ho.wA,th,H,K):null});
 /* the old rule: plumb from the hip joint, out along his trunk's right by the cloth's radius at the top and at 0.4 */
 if(th&&ho){const f=.7,Fx=Math.cos(f),Fy=Math.sin(f),Lx=Fy,Ly=-Fx,w=ho.wA,o0=th.wA*.5+w*.5,o1=(th.wA+(th.wB-th.wA)*.4)*.5+w*.5,hl=w/.045;
  plumb.push(Math.max(...gaps([H[0]-Lx*o0,H[1]-Ly*o0,H[2]-.03],[H[0]-Lx*o1+Fx*.02,H[1]-Ly*o1+Fy*.02,H[2]-.03-.17*Math.max(hl,1)],w,th,H,K)));}
}
const cm=v=>(v*100).toFixed(2)+' cm';

t('the holster lies on his right thigh\'s cloth top to foot, in every stride (within 2 mm)',()=>{
 assert.ok(MEN.length>=2,'men with a sidearm: '+MEN.length);
 for(const r of now){
  assert.ok(r.th,r.what+': his right thigh is drawn');assert.ok(r.ho,r.what+': the holster is drawn');
  const most=Math.max(...r.g),least=Math.min(...r.g);
  assert.ok(most<=.002,r.what+': air between holster and thigh '+cm(most));
  assert.ok(least>=-.002,r.what+': holster into his thigh '+cm(-least));
 }
});

t('direction: hung plumb from his hip, as it was, the holster stands centimetres off the striding thigh',()=>{
 const worst=Math.max(...plumb);
 assert.ok(worst>.03,'plumb from the hip, the worst air is '+cm(worst)+' (over 3 cm)');
 assert.ok(Math.max(...now.map(r=>Math.max(...r.g)))<worst/10,'the strapped holster\'s worst is a tenth of it or less');
});

t('the radio\'s whip and cord are drawn at least a pixel across; the rest of his kit at half a pixel',()=>{
 S.settings.factions=['coalition','baseline'];
 const s2=new S(11);s2.setAutoplay&&s2.setAutoplay(false);s2.step(1/30);
 const u=s2.units.find(q=>q.team===0&&q.alive&&!q.vehicle&&q.radio);assert.ok(u,'a radio man');
 u.teamKit={pack:false};
 const b=s2.bodyOf(u),cw=S.carrierWorn?S.carrierWorn(u,s2,b):null;
 const T=S.trunkOf(b,'issue',cw,{mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
 const L=S.limbsOf(b,'issue',{thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0});
 const p=new Float32Array(RD.JOINTS*3);RD.livingPose(p,{x:10,y:20,g:1,facing:.7,posture:'stand',weapon:u.weapon,weaponId:u.weaponId});
 const MJ=KD.jointsRD(J),RF=KD.frameOf(p,MJ,{}),G=S.outfitGeom(T,Math.round(RF.tl*100)/100,null,S.beltOf(u,s2),L.hips);
 const thin=[],rest=[];
 const put={box(){},gun(){},item(){return true;},seg(a,b,w,c,mp){(w<=.011&&c==='black'?thin:rest).push(mp==null?.5:mp);}};
 KD.drawMan(u,p,MJ,put,{px:500,fit:G,pack:false});
 assert.ok(thin.length>=6,'the whip (2) and the cord (4) drawn: '+thin.length);
 assert.ok(thin.every(mp=>mp>=1),'each at least a pixel: '+thin.join(','));
 assert.ok(rest.every(mp=>mp===.5),'the rest at half a pixel');
});

console.log('\n'+pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
