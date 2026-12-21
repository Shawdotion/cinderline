/* GENERATED from src/car-shape.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* car-shape.ts (Over the top 7.393): a parked car's body, one shape for the battle and the drawing.

   WHAT WAS WRONG. The drawing (box-geom.ts SHAPES.car) drew a saloon inside the battle's box: the bonnet and the boot at
   0.87 m (0.6 of its 1.45 m height), the windscreen rising from a fifth of the length ahead of the middle to the roof,
   the roof at 1.45 m, the rear screen down to the boot. The battle had none of it: a man went over any car at 1.0 m
   (traverse.ts TV.bonnet, EST), wherever along it he crossed, so a man crossing a car's middle went over at a metre and
   was drawn through its roof and its glass. And the two chose the car's front apart: the battle put the engine block
   (what stops a round) at one end from the town's seed, the drawing put the bonnet at one end from a hash of the car's
   id, so in about half of the cars the drawn bonnet was over the battle's boot.

   WHAT IT IS NOW. This is the shape both read: its numbers are the drawing's, as they were, and the battle reads the
   height of the top over any point (topAt), and across the car where a man crosses it (crossTop). The front is the
   car's own (o.face, set where the battle parks it, at its engine's end; else o.facing; else the drawing's hash, as
   before, for cars the battle gave no front).

   Pure arithmetic, no battle and no page: box-geom.ts and traverse.ts both load it, and the tests run it headless. */
(function(root     ){
const CS     ={
 waist:.6,          // the top of the bonnet, the boot and the sides, as a share of the car's height (EST: a saloon's
                    // bonnet at 0.8-0.95 m in a 1.4-1.5 m car)
 screen:[.2,.02],   // the windscreen's foot and top, shares of the length forward of the middle
 rear:[-.22,-.34],  // the rear screen's top and foot, the same way
 glass:[.07,.2]     // m: the glasshouse's sides in from the body's at the waist and at the roof
};
/* a repeatable number in [0, 1) from two integers (box-geom.ts's, so that a car with no front of its own keeps the one
   it was drawn with) */
function hash2(a     ,b     ){let h=Math.imul((a|0)^0x27d4eb2d,0x165667b1)^Math.imul((b|0)+0x3c6ef372,0x85ebca77);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return(h>>>0)/4294967296;}
/* +1 if its front is towards the + end of its length (x if `along`, else y), -1 if towards the - end: o.face ('e', 'w',
   's', 'n'), then o.facing (radians), then k */
function faceSign(o     ,along         ,k        ){
 const f=o.face;if(f)return along?(f==='e'?1:f==='w'?-1:k):(f==='s'?1:f==='n'?-1:k);
 if(typeof o.facing==='number'){const c=Math.cos(o.facing),s=Math.sin(o.facing);return along?(c>=0?1:-1):(s>=0?1:-1);}
 return k;
}
/* The car's front, and the face to give it so that its front is +1 or -1 along its length. */
function front(o     ){return faceSign(o,o.w>=o.d,hash2(o.id,7)<.5?1:-1);}
function faceFor(along         ,f        ){return along?(f>0?'e':'w'):(f>0?'s':'n');}
/* Its numbers for a body L long, W wide, H high, front f: the waist (zw), the screens' feet and tops along the length
   from the middle with the front at +f (sF, sT, sR, sB), the glasshouse's half widths at the waist and the roof. */
function dims(L        ,W        ,H        ,f        ){
 return{L,W,H,f,zw:H*CS.waist,sF:L*CS.screen[0]*f,sT:L*CS.screen[1]*f,sR:L*CS.rear[0]*f,sB:L*CS.rear[1]*f,wb:W/2-CS.glass[0],wt:W/2-CS.glass[1]};
}
function of(o     ){const along=o.w>=o.d;return dims(along?o.w:o.d,along?o.d:o.w,o.h,front(o));}
/* The top of the glasshouse s along the car from its middle (front +): the waist over the bonnet and the boot, the roof
   over the cabin, and the screens between. */
function roofAt(K     ,s        ){
 const q=s*K.f,F=K.sF*K.f,T=K.sT*K.f,R=K.sR*K.f,B=K.sB*K.f;   // in the frame with the front at +
 if(q>=F||q<=B)return K.zw;
 if(q>=T)return K.zw+(K.H-K.zw)*(F-q)/(F-T);
 if(q>=R)return K.H;
 return K.zw+(K.H-K.zw)*(q-B)/(R-B);
}
/* The car's local frame: s along its length from its middle, t across it. */
function local(o     ,x        ,y        ){
 let dx=x-o.x,dy=y-o.y;
 if(o.yaw){const c=Math.cos(o.yaw),sn=Math.sin(o.yaw),lx=dx*c+dy*sn,ly=-dx*sn+dy*c;dx=lx;dy=ly;}
 return o.w>=o.d?[dx,dy]:[dy,dx];
}
/* How high its top is over the point (x, y), above its own base; 0 off it. */
function topAt(o     ,x        ,y        ){
 const K=of(o),q=local(o,x,y),s=q[0],t=Math.abs(q[1]);
 if(Math.abs(s)>K.L/2||t>K.W/2)return 0;
 const r=roofAt(K,s);
 if(r<=K.zw+1e-6||t>=K.wb)return K.zw;
 if(t<=K.wt)return r;
 return r+(K.zw-r)*(t-K.wt)/(K.wb-K.wt);
}
/* The highest its top is across its width at the place along it of (x, y): what a man crossing it there gets over. */
function crossTop(o     ,x        ,y        ){const K=of(o),q=local(o,x,y);return Math.abs(q[0])>K.L/2?K.zw:roofAt(K,q[0]);}
const API     ={K:CS,hash2,faceSign,front,faceFor,dims,of,roofAt,topAt,crossTop};
root.CinderCarShape=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
