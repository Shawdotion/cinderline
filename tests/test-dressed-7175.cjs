/* Dressed 7.175: a man drawn as thick as he is, in what he wears, his limbs tapered joint to joint; his hands and knee pads
   as things of their own; and his cloth lit by the battle's sun in the battle's own light. Shape-and-direction checks:
   - kit.ts S.limbsOf: each limb narrower at its far joint than its near one, and thicker in the mean than the old figure's
     even width; a heavier man thicker, a lighter one thinner (his girth); switched off, the old widths;
   - the drawing (gl-world.ts through gl-stub, the clip tap): one seat bar across the hip joints and no tube down from the
     pelvis; each thigh one tapered segment, as wide at each end as S.limbsOf gives from his own body, and so not the
     standard man's (the rifleman farthest from the standard girth); a hand of its own beyond each cuff, a hand's length
     from where the sleeve ends, and no forearm from elbow to grip; his cloth flagged for the sun (8), the parts along his
     rifle not; switched off, the old even widths;
   - the clearance (ragdoll.ts clearPose): an aiming man's upper arms kept out of his vest by their dressed thickness,
     measured here against the vest's three round segments; cleared for the old figure's arms, no elbow farther out;
   - the light (gl-core.ts): a man's cloth takes bodyShade, a wrapped cosine of the sun, where the one light is not on.
   node tests/test-dressed-7175.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const base=GAME+'/';
const R=require(base+'../tests/gl-stub.cjs').load(base,{mem:false,draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','gore-fx.js','places-fx.js']});
const S=CinderSim.Simulation,GL=R.GL,RD=CinderRagdoll,J=RD.J;
let pass=0,fail=0;
const t=(name,fn)=>{try{fn();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n     '+(e&&e.message||e));}};
const LIMBS=()=>({thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0});
const OLD={thigh:.13,shin:.11,upper:.1,fore:.085};

t('his limbs taper joint to joint, thicker than the old figure, and follow his girth; off, the old widths',()=>{
 const std=S.bodySizeModel.standard,o=S.limbsOf(std,'issue',LIMBS());
 for(const k of ['thigh','shin','upper','fore']){
  assert.ok(o[k][0]>o[k][1],k+' narrows to its far joint ('+o[k][0].toFixed(3)+' > '+o[k][1].toFixed(3)+')');
  assert.ok((o[k][0]+o[k][1])/2>OLD[k],k+' thicker in the mean than the old '+OLD[k]);
 }
 const man=(H,W)=>Object.assign({},std,{stature:H,mass:W,girth:Math.sqrt((W/H)/(80/1.75))});
 const slim=S.limbsOf(man(1.76,68),'issue',LIMBS()),big=S.limbsOf(man(1.8,95),'issue',LIMBS());
 assert.ok(slim.thigh[0]<o.thigh[0]&&o.thigh[0]<big.thigh[0],'thighs by girth: '+[slim,o,big].map(q=>q.thigh[0].toFixed(3)).join(' < '));
 const civ=S.limbsOf(std,'civil',LIMBS());assert.ok(civ.thigh[0]<o.thigh[0],'civilian clothes fit closer than issue');
 S.dressedModel.on=false;
 try{const q=S.limbsOf(std,'issue',LIMBS());for(const k of ['thigh','shin','upper','fore'])assert.deepEqual(q[k],[OLD[k],OLD[k]],k+' off');}
 finally{S.dressedModel.on=true;}
});

/* one rifleman, drawn alone through the map's own figure path, every part tapped with whose it is (the tap's first
   argument: drawSkeleton's owner, {kind:'man', unit}, while it draws him; none for kit-draw's items, drawn after him) */
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
 environment:'woodland',mode:'skirmish',mapSize:240,squads:2,armour:'none',transport:'none',fireSupport:'none'};
const sim=new S(3);sim.setAutoplay(true);R.use(sim);for(let i=0;i<5;i++)R.step();
R.run('zoom=12;');R.frame();
const RIFLES=sim.units.filter(q=>q.alive&&!q.vehicle&&!q.zombie&&q.weapon==='RIFLE'),u=RIFLES[0];
/* ...and the rifleman whose girth is farthest from the standard man's (1): his thighs as drawn can be told from the
   standard man's, so a drawing that gave every man the standard widths would show */
const far=RIFLES.reduce((a,b)=>Math.abs(sim.bodyOf(b).girth-1)>Math.abs(sim.bodyOf(a).girth-1)?b:a);
function drawn(m=u){
 const p=new Float32Array(RD.JOINTS*3);
 RD.livingPose(p,{x:m.x,y:m.y,g:sim.heightAt(m.x,m.y),facing:0,moving:false,pace:'walk',phase:0,aiming:false,weapon:m.weapon,weaponId:m.weaponId,hc:'low',gunY:0,gunP:0,posture:'stand'});
 const segs=[];
 GL.setTap({seg(o,ax,ay,az,bx,by,bz,wA,wB,fl){segs.push({o,a:[ax,ay,az],b:[bx,by,bz],wA,wB:wB==null?wA:wB,fl:fl|0});},disc(){},box(){}});
 try{GL.api.figure(m,p,{facing:0,onHim:true});}finally{GL.setTap(null);}
 return {p,segs};
}
const at=(p,j)=>[p[j*3],p[j*3+1],p[j*3+2]],near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<.002;
const between=(s,p,j,k)=>near(s.a,at(p,j))&&near(s.b,at(p,k))||near(s.a,at(p,k))&&near(s.b,at(p,j));
const his=(s,m)=>!!s.o&&s.o.kind==='man'&&s.o.unit===m;   // drawn by drawSkeleton, as him
/* the nearest distance between segments p1-q1 and p2-q2, either of which may be a point (Ericson 5.1.9, as ragdoll.ts
   closestSS works it) */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let SEG_T=0;   // (Side on) how far along the second segment seg2's point is, for a tapered part's radius there
function seg2(p1,q1,p2,q2){
 const d1=sub(q1,p1),d2=sub(q2,p2),r=sub(p1,p2),a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r);let s=0,v=0;
 if(a<=1e-12)v=e>1e-12?Math.min(1,Math.max(0,f/e)):0;
 else{const c=dot(d1,r);
  if(e<=1e-12)s=Math.min(1,Math.max(0,-c/a));
  else{const b=dot(d1,d2),den=a*e-b*b;s=den>1e-12?Math.min(1,Math.max(0,(b*f-c*e)/den)):0;v=(b*s+f)/e;
   if(v<0){v=0;s=Math.min(1,Math.max(0,-c/a));}else if(v>1){v=1;s=Math.min(1,Math.max(0,(b-c)/a));}}}
 SEG_T=v;
 return Math.hypot(r[0]+d1[0]*s-d2[0]*v,r[1]+d1[1]*s-d2[1]*v,r[2]+d1[2]*s-d2[2]*v);
}

t('drawn: a seat bar across his hips, each thigh one tapered segment as wide as he is, a hand beyond each cuff',()=>{
 /* his widths found here from his own body (kit.ts S.limbsOf), not read back from the drawing's (limbsFor keeps its own
    on his dress, so reading those would check the drawing against itself) */
 const {p,segs}=drawn(far),W=S.limbsOf(sim.bodyOf(far),'issue',LIMBS()),STD=S.limbsOf(S.bodySizeModel.standard,'issue',LIMBS());
 assert.ok(segs.some(s=>between(s,p,J.lHi,J.rHi)&&Math.abs(s.wA-W.hips)<.001),'one bar from hip joint to hip joint, '+W.hips.toFixed(3)+' through');
 assert.ok(!segs.some(s=>between(s,p,J.pelvis,J.lHi)||between(s,p,J.pelvis,J.rHi)),'no tube down from the pelvis to a hip (the notch at his crotch)');
 for(const [h,k] of [[J.lHi,J.lKn],[J.rHi,J.rKn]]){
  const s=segs.find(q=>between(q,p,h,k));assert.ok(s,'a thigh from hip to knee');
  assert.ok(Math.abs(s.wA-W.thigh[0])<.001&&Math.abs(s.wB-W.thigh[1])<.0011,'thigh '+s.wA.toFixed(3)+' to '+s.wB.toFixed(3)+', his '+W.thigh.map(v=>v.toFixed(3)).join(' to ')+' (girth '+sim.bodyOf(far).girth.toFixed(3)+')');
  assert.ok(Math.abs(s.wA-STD.thigh[0])>.001&&Math.abs(s.wB-STD.thigh[1])>.0011,'his thigh told from the standard man\'s '+STD.thigh.map(v=>v.toFixed(3)).join(' to '));
 }
 /* his hand: what of his ends at his grip is a hand's length, and starts where the sleeve from his elbow ends; the old
    figure ran one forearm from the elbow to the grip, its round end the hand */
 for(const [e,h] of [[J.lEl,J.lHa],[J.rEl,J.rHa]]){
  const hand=segs.filter(q=>his(q,far)&&near(q.b,at(p,h)));
  assert.ok(hand.length,'a segment of his ending at his grip');
  for(const s of hand){
   const n=Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1],s.a[2]-s.b[2]);
   assert.ok(n>.04&&n<.12&&s.wA>=.08&&s.wA<=.1,'a hand of its own, '+(n*100).toFixed(1)+' cm long and '+(s.wA*100).toFixed(1)+' through, wrist to grip');
   assert.ok(segs.some(q=>his(q,far)&&near(q.a,at(p,e))&&near(q.b,s.a)),'his hand starts where a sleeve from his elbow ends');
  }
  assert.ok(!segs.some(q=>between(q,p,e,h)),'no forearm drawn from his elbow straight to his grip');
 }
});

t("drawn: his cloth and skin flagged for the battle's sun (8), his rifle's parts not",()=>{
 const {p,segs}=drawn();
 const thigh=segs.find(q=>between(q,p,J.lHi,J.lKn));assert.ok(thigh&&(thigh.fl&8),'his thigh');
 const neck=segs.find(q=>between(q,p,J.chest,J.head));assert.ok(neck&&(neck.fl&8),'his neck');
 /* his rifle: the parts drawn with him (drawSkeleton draws it between his hands) lying along it, both ends within 4 cm of
    the line from its butt to its muzzle; kit-draw's items, drawn after him and cloth now (KIT_PUT), are not his rifle */
 const B=at(p,J.butt),M=at(p,J.muzzle);
 const gun=segs.filter(q=>his(q,u)&&seg2(q.a,q.a,B,M)<.04&&seg2(q.b,q.b,B,M)<.04);
 assert.ok(gun.length>=3,'the rifle drawn along its line: '+gun.length+' parts');
 const lit=gun.filter(q=>q.fl&8);
 assert.ok(!lit.length,'the rifle drawn with its own shading: '+lit.length+' of its '+gun.length+' parts flagged as cloth');
});

t('drawn, switched off: the old even widths',()=>{
 S.dressedModel.on=false;
 try{const {p,segs}=drawn();
  const s=segs.find(q=>between(q,p,J.lHi,J.lKn));assert.ok(s&&Math.abs(s.wA-.13)<1e-6&&Math.abs(s.wB-.13)<1e-6,'a thigh .13 at both ends');}
 finally{S.dressedModel.on=true;}
});

/* the clearance's own measure, worked again here: the vest's round segments as ragdoll.ts bodyObstacles lays them
   from his pelvis, chest and shoulders (TRUNK_SHAPE.vest: (Side on) its parts, each [forward, left, radius at its foot
   and its top, from, to], the cummerbund's stopping at the armpits; a tapered part at its radius where it is nearest);
   how far each upper arm's outer part (0.4 of the way from shoulder to elbow, to the elbow) of radius r lies in them, less
   what the sleeve's cloth gives (CLEAR.soft), as clearPose's armPen reads it; and how far a joint is off his trunk's line */
function vestOf(p){
 const V=RD.TRUNK_SHAPE.vest,pel=at(p,J.pelvis),upv=sub(at(p,J.chest),pel),tl=Math.hypot(...upv),up=upv.map(c=>c/tl);
 let l=sub(at(p,J.lSh),at(p,J.rSh));const d=dot(l,up);l=l.map((c,i)=>c-up[i]*d);const ll=Math.hypot(...l);l=l.map(c=>c/ll);
 const fw=[l[1]*up[2]-l[2]*up[1],l[2]*up[0]-l[0]*up[2],l[0]*up[1]-l[1]*up[0]],pt=(F,L,U)=>pel.map((c,i)=>c+fw[i]*F+l[i]*L+up[i]*U);
 return V.parts.map(q=>[pt(q[0],q[1],tl*q[4]),pt(q[0],q[1],tl*q[5]),q[2],q[3]]);
}
function sleevesIn(p,r){
 let w=-1;
 for(const [sh,el] of [[J.lSh,J.lEl],[J.rSh,J.rEl]]){
  const S0=at(p,sh),E=at(p,el),A=S0.map((c,i)=>c+(E[i]-c)*.4);
  for(const [v0,v1,r0,r1] of vestOf(p)){const d=seg2(A,E,v0,v1);w=Math.max(w,r+r0+(r1-r0)*SEG_T-d-RD.CLEAR.soft);}
 }
 return w;
}
const offTrunk=(p,j)=>{const pel=at(p,J.pelvis),up=sub(at(p,J.chest),pel),w=sub(at(p,j),pel),k=dot(w,up)/dot(up,up);return Math.hypot(w[0]-up[0]*k,w[1]-up[1]*k,w[2]-up[2]*k);};

t("the clearance keeps an aiming man's sleeves out of his vest at their dressed thickness",()=>{
 const p=new Float32Array(RD.JOINTS*3);
 RD.livingPose(p,{x:0,y:0,g:0,facing:0,moving:false,pace:'walk',phase:0,aiming:true,weapon:'RIFLE',weaponId:u.weaponId,hc:'high',gunY:0,gunP:0,posture:'stand'});
 const L=GL.api.limbsOf(u),O=()=>({L:.84,aiming:true,tube:false,sh:0,held:true,pack:true,facing:0,mag:null,modelL:1,mem:{ang:[0,0],slide:[0,0]},caps:null,grip:false});
 const q=p.slice(),left=RD.clearPose(p,Object.assign(O(),{limbs:L}));
 assert.ok(left<.03,'what overlap is left after clearing: '+(left*100).toFixed(1)+' cm');
 /* the upper arm's outer part against the vest's three capsules, at the radius the clearance gave it */
 const RU=(L.upper[0]+(L.upper[1]-L.upper[0])*.7)*.5;
 assert.ok(RU>RD.CLEAR.upper,'a sleeve thicker than the old figure\'s arm ('+RU.toFixed(3)+' > '+RD.CLEAR.upper+')');
 const inV=sleevesIn(p,RU);
 assert.ok(inV<=.01,'his sleeves, '+(RU*200).toFixed(1)+' cm through, '+(inV*100).toFixed(1)+' cm into his vest after clearing');
 /* the direction: the same pose cleared for the old figure's arms (the switch off: its widths) round the same trunk and
    carrier, his own ((Side on) kit.ts S.trunkOf), leaves each elbow no farther from his trunk's line than his dressed
    sleeves do */
 S.dressedModel.on=false;
 try{RD.clearPose(q,Object.assign(O(),{limbs:Object.assign({},S.dressedModel.old,{trunk:L.trunk})}));}finally{S.dressedModel.on=true;}
 for(const e of [J.lEl,J.rEl])assert.ok(offTrunk(q,e)<=offTrunk(p,e)+1e-6,'elbow '+e+' '+offTrunk(q,e).toFixed(3)+' m off his trunk\'s line cleared for the old arms, '+offTrunk(p,e).toFixed(3)+' for the dressed');
});

t("the light: a man's cloth is lit by the sun's wrapped cosine where the one light is not on",()=>{
 const src=require('node:fs').readFileSync(base+'gl-core.js','utf8');
 assert.ok(/float bodyShade\(vec3 n\)\{[^}]*dot\(n,uBodySun\.xyz\)\+\.3\)\/1\.3/.test(src),'bodyShade: (N.L + .3)/1.3');
 assert.ok(/else if\(sunLit\)\{nb=limbNormal\(across,along\);c\*=bodyShade\(nb\);\}/.test(src),'segments');
 assert.ok(/mod\(vFlags,2\.\)>\.5&&bodySunOn\(\)/.test(src),'balls');
});

console.log(pass+' of '+(pass+fail)+' passed');
process.exitCode=fail?1:0;
