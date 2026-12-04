/* Side on 7.176: a man's trunk as deep as he is, and his plate carrier as deep as plates over it. Shape-and-direction checks:
   - kit.ts S.trunkOf: the standard man's trunk ANSUR II's men brought to him with his coat over it, deeper than the old
     figure's 0.22; his carrier 6 to 8 cm deeper than his chest (a plate before and behind); a heavier man deeper, a slimmer
     one shallower (his box's depth); a woman by her own table; switched off, the old figure's trunk and carrier;
   - the drawing (gl-world.ts through gl-stub, the clip tap): his trunk's middle tapered from his seat's depth to his chest's,
     his own; his carrier six round segments (two to each plate, the cummerbund's two), as far before and behind his trunk's
     line as his plates are, and so 0.3 m and more through, side on, where the old carrier was 0.25;
   - his kit on it: each magazine pouch on the placard across his front plate, its back on the plate's face where the old
     ones stood 4 to 7 cm off the old carrier; his pack's middle as far behind his carrier's back as it was behind the old;
   - the clearance (ragdoll.ts clearPose): a rifle at the high ready over the sweep of rifles, stances and strides not turned
     off its line (the plates' tops low enough for the stock: their corners lower still, a plate's shooter's cut); (In the
     shoulder 7.243) its aim off to either side, up or down, every corner of the square;
   - his body down: a ragdoll handed his trunk lies on his plates (its chest joint as far off the ground as they reach).
   node tests/test-sideon-7176.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const base=GAME+'/';
const R=require(base+'../tests/gl-stub.cjs').load(base,{mem:false,draw:['gl-core.js','actions.js','ragdoll.js','kit-draw.js','box-geom.js','gl-world.js','gore-fx.js','places-fx.js']});
const S=CinderSim.Simulation,GL=R.GL,RD=CinderRagdoll,J=RD.J,KM=S.kitModel;
let pass=0,fail=0;
const t=(name,fn)=>{try{fn();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n     '+(e&&e.message||e));}};
const TR=()=>({mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
const cm=x=>(x*100).toFixed(1)+' cm';

t('his trunk his own, his carrier plates deep over it; a heavier man deeper; off, the old figure',()=>{
 const std=S.bodySizeModel.standard,b=S.trunkOf(std,'issue',false,TR()),c=S.trunkOf(std,'issue',true,TR());
 assert.ok(b.mid[1]>.24&&b.mid[1]<.28&&b.mid[1]>S.trunkModel.old.mid[1]+.02,'his chest '+cm(b.mid[1])+' through, the old figure\'s '+cm(S.trunkModel.old.mid[1]));
 const add=c.vest.front+c.vest.back-b.mid[1];
 assert.ok(add>=.06&&add<=.08,'his carrier '+cm(add)+' deeper than his chest (plates before and behind)');
 assert.ok(c.vest.front+c.vest.back>=.3,'his carrier '+cm(c.vest.front+c.vest.back)+' through, side on (the old 25)');
 const man=(d,w)=>Object.assign({},std,{box:{z:1,w,d,head:1}});
 const heavy=S.trunkOf(man(1.1,1.05),'issue',true,TR()),slim=S.trunkOf(man(.92,.96),'issue',true,TR());
 assert.ok(heavy.mid[1]>b.mid[1]&&slim.mid[1]<b.mid[1]&&heavy.vest.front>c.vest.front&&slim.vest.front<c.vest.front,'a heavier man deeper, a slimmer one shallower, and their plates with them');
 const her=S.trunkOf(Object.assign({},std,{sex:'F'}),'issue',false,TR());
 assert.ok(Math.abs(her.mid[0]-b.mid[0])>.002,'a woman by her own table (her seat '+cm(her.mid[0])+', his '+cm(b.mid[0])+')');
 S.trunkModel.on=false;
 try{const o=S.trunkOf(std,'issue',true,TR());assert.ok(o.mid[0]===.22&&o.mid[1]===.22&&o.vest.front===.139,'switched off, the old 0.22 trunk and its carrier 13.9 cm forward');}
 finally{S.trunkModel.on=true;}
});

/* a soldier of the battle, posed and drawn through the clip tap (as test-dressed-7175 draws him) */
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:0,factions:['coalition','federation'],
 environment:'woodland',mode:'skirmish',mapSize:240,squads:2,armour:'none',transport:'none',fireSupport:'none'};
const sim=new S(3);sim.setAutoplay(true);R.use(sim);for(let i=0;i<5;i++)R.step();
R.run('zoom=12;');R.frame();
const RIFLES=sim.units.filter(q=>q.alive&&!q.vehicle&&!q.zombie&&q.weapon==='RIFLE');
const far=RIFLES.reduce((a,b)=>Math.abs(sim.bodyOf(b).box.d-1)>Math.abs(sim.bodyOf(a).box.d-1)?b:a);
function drawn(m){
 const p=new Float32Array(RD.JOINTS*3);
 RD.livingPose(p,{x:m.x,y:m.y,g:sim.heightAt(m.x,m.y),facing:0,moving:false,pace:'walk',phase:0,aiming:false,weapon:m.weapon,weaponId:m.weaponId,hc:'low',gunY:0,gunP:0,posture:'stand'});
 const segs=[];
 GL.setTap({seg(o,ax,ay,az,bx,by,bz,wA,wB,fl){segs.push({o,a:[ax,ay,az],b:[bx,by,bz],wA,wB:wB==null?wA:wB,fl:fl|0});},disc(){},box(){}});
 try{GL.api.figure(m,p,{facing:0,onHim:true});}finally{GL.setTap(null);}
 return {p,segs};
}
const at=(p,j)=>[p[j*3],p[j*3+1],p[j*3+2]],near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<.002;
const between=(s,p,j,k)=>near(s.a,at(p,j))&&near(s.b,at(p,k))||near(s.a,at(p,k))&&near(s.b,at(p,j));
/* his trunk's frame (forward, left, and up his trunk as a share of its length), as drawKit works it */
function frame(p){
 const pel=at(p,J.pelvis),ch=at(p,J.chest),tl=Math.hypot(ch[0]-pel[0],ch[1]-pel[1],ch[2]-pel[2]),up=ch.map((c,i)=>(c-pel[i])/tl);
 let l=at(p,J.lSh).map((c,i)=>c-at(p,J.rSh)[i]);const d=l[0]*up[0]+l[1]*up[1]+l[2]*up[2];l=l.map((c,i)=>c-up[i]*d);const ll=Math.hypot(...l);l=l.map(c=>c/ll);
 const f=[l[1]*up[2]-l[2]*up[1],l[2]*up[0]-l[0]*up[2],l[0]*up[1]-l[1]*up[0]];
 return q=>{const v=q.map((c,i)=>c-pel[i]);return[v[0]*f[0]+v[1]*f[1]+v[2]*f[2],v[0]*l[0]+v[1]*l[1]+v[2]*l[2],(v[0]*up[0]+v[1]*up[1]+v[2]*up[2])/tl];};
}

t('drawn: his trunk tapered as deep as he is; his carrier six round segments, as far out as his plates',()=>{
 const {p,segs}=drawn(far),his=segs.filter(s=>s.o&&s.o.kind==='man'&&s.o.unit===far),B=sim.bodyOf(far);
 const own=S.trunkOf(B,'issue',false,TR()),vest=S.trunkOf(B,'issue',true,TR()).vest;
 const mid=his.find(s=>between(s,p,J.pelvis,J.chest));
 assert.ok(mid&&Math.abs(mid.wA-own.mid[0])<.0011&&Math.abs(mid.wB-own.mid[1])<.0011,'his trunk\'s middle '+(mid?cm(mid.wA)+' to '+cm(mid.wB):'none')+', his own '+cm(own.mid[0])+' to '+cm(own.mid[1])+' (his depth '+B.box.d.toFixed(3)+')');
 const L=frame(p),parts=his.filter(s=>{const a=L(s.a),b=L(s.b);return Math.max(s.wA,s.wB)>=.17&&a[2]>.25&&a[2]<.95&&b[2]>.25&&b[2]<.95;});
 assert.equal(parts.length,6,'his carrier: '+parts.length+' round segments over his chest');
 let fr=-1,bk=1;for(const s of parts)for(const [q,w] of [[s.a,s.wA],[s.b,s.wB]]){const F=L(q)[0];fr=Math.max(fr,F+w/2);bk=Math.min(bk,F-w/2);}
 assert.ok(Math.abs(fr-vest.front)<.005&&Math.abs(-bk-vest.back)<.005,'its front '+cm(fr)+' and back '+cm(-bk)+' from his trunk\'s line, his plates\' '+cm(vest.front)+' and '+cm(vest.back));
 assert.ok(fr-bk>=.3,'side on, '+cm(fr-bk)+' through');
});

t('his kit on it: the magazines on the placard across his front plate, his pack as far behind his carrier as before',()=>{
 const V=(RD.trunkStd?RD.trunkStd():RD.TRUNK_SHAPE).vest,OLD=S.trunkModel.old.vest;
 /* the faces worked again here: a site 0.47 m over his pelvis less its drop under his chest joint */
 const face=(vest,s,plates)=>{const tl=.47,u=(tl+s[3])/tl;let f=-1;
  vest.parts.forEach((q,i)=>{if(plates&&i>1)return;if(u<q[4]||u>q[5])return;const r=q[2]+(q[3]-q[2])*(u-q[4])/(q[5]-q[4]),x=s[2]-q[1];
   if(plates)f=Math.max(f,q[0]+r);else if(r>Math.abs(x))f=Math.max(f,q[0]+Math.sqrt(r*r-x*x));});return f;};
 for(let k=0;k<6;k++){
  const n='magPouch'+k,s=S.handlingModel.sites[n],o=KM.sitesOld[n];
  const gap=s[1]-.031-face(V,s,true),was=o[1]-.031-face(OLD,o,false);
  assert.ok(Math.abs(gap)<=.006,n+': its back '+cm(gap)+' off the plate\'s face');
  if(Math.abs(o[2])<.1)assert.ok(was>=.03,n+' had stood '+cm(was)+' off the old carrier');
 }
 const P=S.packOf({weapon:'RIFLE'});
 assert.ok(Math.abs(KM.pack.trunk-V.back)<1e-9&&Math.abs(P.back-V.back-.045)<1e-9,'his pack\'s middle '+cm(P.back-V.back)+' behind his carrier\'s back, as it was behind the old (15.5 - 11)');
 assert.ok(Math.abs(P.out-.17)<1e-9,'and it stands out behind him as before: '+cm(P.out));
});

t('the clearance reads his carrier: a rifle at the high ready never turned off its line',()=>{
 const BUILD={h:1,w:1,lean:0,stride:1,stance:1,feet:0,seed:1,rate:1,steady:1,quick:1};
 const axis=o=>{const b=at(o,J.butt),m=at(o,J.muzzle),l=Math.hypot(m[0]-b[0],m[1]-b[1],m[2]-b[2]);return[(m[0]-b[0])/l,(m[1]-b[1])/l,(m[2]-b[2])/l];};
 let n=0,worst=0,at0='';
 /* (In the shoulder 7.243) every corner of the aim's square: off a little to each side, each with the muzzle up and with
    it down. Right-handed 7.234 took one diagonal (the pitch's sign against the yaw's, as 7.233's same signs in the
    mirror), and the other held what it never sampled: off toward his gun's side and up, the gun turned about his hand
    put the stock in the top of his front plate, and the clearance turned the rifle up to 13.7 degrees off its line (15
    of 40 poses past half a degree). A stock in his shoulder now turns about its butt (ragdoll.ts swingAt) */
 for(const weaponId of ['m4a1','ak74','g3','svd'])for(const posture of ['stand','crouch'])for(const [moving,gp] of [[false,0],[true,.125],[true,.375],[true,.625],[true,.875]])
  for(const [gunY,gunP] of [[0,0],[.12,.06],[.12,-.06],[-.12,.06],[-.12,-.06]]){
  const p=new Float32Array(64*3);
  RD.livingPose(p,{x:0,y:0,g:0,facing:0,posture,moving,pace:'walk',phase:gp,aiming:true,weapon:'rifle',weaponId,hc:'high',build:BUILD,gait:{p:gp},strideScale:moving?1:0,gunY,gunP,life:{t:0,seed:1,rate:1.6,sway:0}});
  const a0=axis(p);RD.clearPose(p,{L:RD.gunOf('rifle',weaponId).len,aiming:true,tube:false,held:true,pack:true,facing:0});const a1=axis(p);
  const ang=Math.acos(Math.min(1,a0[0]*a1[0]+a0[1]*a1[1]+a0[2]*a1[2]))*180/Math.PI;n++;
  if(ang>worst){worst=ang;at0=weaponId+' '+posture+(moving?' phase '+gp:' still')+', aim '+gunY+' '+gunP;}
 }
 assert.ok(worst<.5,'over '+n+' high-ready poses, every corner of the aim\'s square, the gun turned at most '+worst.toFixed(2)+' degrees'+(at0?' ('+at0+')':''));
});

t('his body down lies on his plates',()=>{
 const p=new Float32Array(RD.JOINTS*3);
 RD.livingPose(p,{x:0,y:0,g:0,facing:0,moving:false,pace:'walk',phase:0,aiming:false,weapon:'RIFLE',weaponId:'m4a1',hc:'low',gunY:0,gunP:0,posture:'stand'});
 const T=S.trunkOf(S.bodySizeModel.standard,'issue',true,TR());
 const with_=new RD.Ragdoll(p,{mode:'dropped',trunk:T}),bare=new RD.Ragdoll(p,{mode:'dropped'});
 assert.ok(Math.abs(with_.r[J.chest]-Math.max(T.vest.front,T.vest.back))<1e-9&&with_.r[J.chest]>bare.r[J.chest]+.02,'his chest joint '+cm(with_.r[J.chest])+' off what he lies on, where the old was '+cm(bare.r[J.chest]));
 assert.ok(with_.r[J.pelvis]>T.seat&&with_.r[J.pelvis]<T.vest.back,'his pelvis between his seat and his back plate: '+cm(with_.r[J.pelvis]));
});

console.log(pass+' of '+(pass+fail)+' passed');
process.exitCode=fail?1:0;
