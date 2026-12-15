/* GENERATED from src/head-mesh.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Heads as solids (6.5). Browser only; drawing only.

   The heads were round billboards: a ball for the head, a ball for the helmet, and the face as a circle pushed out in
   front along his gaze (the circle that says where a man is looking, even from the map). A head near enough to be seen
   is now built of lit triangles (gl-world.js vert, tri) in the style chosen from eight: 'toynose'
   (head-style-toynose.js), a smooth ball like the capsule bodies with the face circle made solid as a short round nose
   that flares back into it, so the circle and the head are one shape. Farther off than a few pixels a head is the old
   billboard (minPx), so a battle seen from the map draws exactly what it drew. (The face 7.365) The style drawn is now
   'human' (head-human.ts through head-style-toynose.ts): a man's head, with the same hats and helmets on it; 'toynose'
   is one word away (CinderHeadMesh.style = 'toynose'); without head-human.ts loaded 'human' draws the Toy Nose shape.

   CinderHeadMesh.draw(K, o) -> triangles, or -1 when there is no style to draw (the caller draws the billboards)
     o = {c (head centre, world), up, fwd (his gaze), r (head radius), skin, hair, bald, beard, gear ('helmet'|'cap'|
     'beanie'|'boonie'|'bare'), gearCol, gearCol2, face (the circle: {at, r, col} or null), neckFrom (where the body's neck
     starts), neckR (its radius), camo (a helmet cover's palette number, gl-world.js CAMO_SLOT; 0 none), band (the colour of
     a tape band round the helmet, or null), mount (the colour of a night sight's mount on its front, or null)}
   CinderHeadMesh.styles[key] = {label, note, draw(K, o)}   a style (head-style-*.js); K is gl-world.js's API
   CinderHeadMesh.px(GL, p, r)   how many pixels a head of radius r at p is on the screen now */
(function(root){
'use strict';
const HM=root.CinderHeadMesh=root.CinderHeadMesh||{};
Object.assign(HM,{on:HM.on!==false,style:HM.style||'human',minPx:HM.minPx||9,stats:{heads:0,tris:0},styles:HM.styles||{}});
HM.draw=function(K     ,o     ){
 const S=K&&K.tri?HM.styles[o.style||HM.style]:null;if(!S||!S.draw)return -1;
 const n=S.draw(K,o)|0;HM.stats.heads++;HM.stats.tris+=n;return n;
};
HM.px=function(G     ,p     ,r     ){
 const P=G.pov,I=G.internal;
 if(P&&P.on&&P.eye){const d=Math.hypot(p[0]-P.eye.x,p[1]-P.eye.y,p[2]-P.eye.z)||1;return r*(P.focalPx||600)/d;}
 const v=I&&I.view;return r*(v&&v.k||1)*(I&&I.dpr||1);
};
})(typeof globalThis!=='undefined'?globalThis:this);
