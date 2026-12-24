/* GENERATED from src/outfit.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Where it hangs 7.208 (the outfit, piece one: its places). WHAT A MAN WEARS, AND WHERE EACH THING HE CARRIES IS ON IT. Battle side, pure
   geometry: no GL, no writes to the battle.

   A thing on a man was a site: a point a fixed way from his chest or his pelvis on the standard man standing (hands.ts's
   table, kit.ts's additions), moved forward or back by how much deeper his own carrier or back was than the standard
   man's (kit-draw.ts siteOn). Nothing said what a thing hung ON, so nothing kept it there:
     - his radio and his charges were put where they ride on his pack, and with no pack (the hall's men leave theirs in
       the changing room: Hall colours 7.202) they hung in the air a hand's breadth behind his back, and with one they were
       inside it;
     - his aid pouch and his canteen hung in the air behind his seat: there was no belt for them to hang from;
     - a grenade's pouch on his side faced forward, as the magazines' do, and stood out from the cummerbund;
     - his handset rode beside his ear, 14 cm over his chest.
   (Seen by him in the arena's line-up, 2026-11-30; the same in every battle.)

   Here his outfit is what it is, from the skin out: his clothes and his trunk (kit.ts S.trunkOf: his own body by ANSUR II),
   his carrier over them (body-armour.ts S.carrierOf), A BELT round his waist (new: a padded battle belt under a plate
   carrier, a plain web belt otherwise), his pack on his back (kit.ts S.packOn). Each offers places:
     placard   the panel across his front plate his magazines hang on
     front     the carrier's face (or his chest's, in no carrier)
     side      the cummerbund round his sides (his own sides in no carrier)
     strap     the shoulder straps, where they lie over the top of his plates
     back      the carrier's back panel (his own back in no carrier), when no pack covers it
     belt      all round his waist
     pack      in it (not seen), its lid, its face, its sides
   and each thing he carries is put on its place as it is worn: its back against the surface it hangs on, pressed into it by
   its straps (4 mm), facing straight out from him there. A pouch on the belt hangs from it, its top a centimetre over the
   belt's; where what is under its foot (his hip, his seat) stands out farther than the belt, its foot is pushed out and it
   tilts. A thing in his pack is in it, and not seen (his radio's whip is: out of the lid). His handset hangs from its clip.

   THE MATHS (the one idea): HIS TRUNK'S SURFACE ALL ROUND, AT A HEIGHT. His trunk is drawn as three upright round columns
   side by side (S.trunkOf: the middle as deep as he is, one each side making his breadth). Across, at any height, that is
   three circles: the middle one, radius rm, at his trunk's line, and one each side, radius rs, `spread` either side of it.
   A belt pulled tight round them lies on their CONVEX HULL, and the hull's farthest reach in any direction n (its support,
   h) is the farthest any circle reaches that way, its centre's reach plus its radius:
       h(n) = max( rm , spread·|n_L| + rs )        (n = cos(phi) forward + sin(phi) to his left)
   and the point of the hull whose outward face looks along n is that circle's centre plus its radius along n. So a pouch at
   angle phi round his belt sits with its back on that point plus the belt's thickness, facing along n. On the standard
   man at his belt (rm 0.132 m, rs 0.085, spread 0.065): straight back h = 0.132 (the middle column), at 140 degrees
   round to his left 0.065·0.64 + 0.085 = 0.127 (still the middle column's 0.132: it is the deeper there), at 90 degrees
   0.150 (a side column). The same support, taken over a pouch's height, says what pushes its foot out.

   THE CONTRACT
     S.outfitModel                   switch and figures (on false: kit-draw.ts places things as before)
     S.beltOf(u, sim?)               'battle' | 'web' | null: the belt he wears
     S.outfitGeom(T, tl, pack, belt, hips) -> G   his places' geometry: T his trunk (S.trunkOf, its vest with its carrier),
                                     tl his trunk's length (m, pelvis to chest joint), pack (S.packOf's record) or null, belt
                                     a kind of S.outfitModel.belts or null, hips the bar across his hip joints (m, S.limbsOf)
     S.outfitAt(G, site, kind?, slot?) -> place | null   where the thing of that kind at that site is on him: {f, l, u (m in
                                     his trunk's frame from his pelvis joint: forward, to his left, up his spine), yaw (the
                                     way it faces, rad from his forward, + to his left), pitch (its foot out, rad), roll (its
                                     top toward its left, rad), hang (0-1: how far it hangs toward plumb from its top),
                                     hide (in his pack: not seen), gp (drawn as a pouch holding it), whip ([f, l, u] the foot
                                     of a radio's antenna)}; null: a site this does not place (a hand's, a gun's)
     S.trunkGeom                     {cols, frontAt, rayAt, topAt, support}: his trunk's surface (the same arithmetic as
                                     carrier-mesh.ts's, which builds the carrier on it) */
(function(){
'use strict';
const CS=(globalThis       ).CinderSim,S=CS&&CS.Simulation;
if(!S)return;
const KM=S.kitModel||{};
const OM     =S.outfitModel={on:true,
 /* the belts (EST, issue patterns): a padded battle belt, an inch-and-three-quarter inner belt in a padded sleeve with two
    rows of webbing, 5.5 cm tall and 1.3 cm thick; an issue web belt, 4.5 cm tape and its buckle, 0.4 cm. `buckle`: its half
    width, half height and depth at his front (m) */
 belts:{battle:{h:.055,t:.013,web:true,buckle:[.028,.022,.012]},web:{h:.045,t:.004,web:false,buckle:[.03,.024,.008]}},
 beltU:.12,     // the belt's middle over his pelvis joint, a share of his trunk's length (5.6 cm on the standard man: his waist)
 press:.004,    // m: a thing is pressed this far into what it hangs on by its straps
 over:.01,      // m: a pouch on the belt rides with its top this far over the belt's
 /* each kind as drawn (carrier-mesh.ts GEAR, kit-draw.ts ON): [half its depth, half its height, its middle up from its site,
    half its width] (m). A charge out of a pack rides in a pouch (gp: a general-purpose pouch, 8 by 12 by 14 cm, EST) */
 size:{mag:[.031,.06,-.015,.0285],grenade:[.034,.045,0,.035],smoke:[.025,.068,0,.025],knife:[.016,.12,0,.014],bayonet:[.016,.15,0,.015],
  ifak:[.04,.06,0,.065],tourniquet:[.017,.05,0,.02],radio:[.04,.125,-.01,.045],handset:[.016,.052,0,.026],
  /* (Press to talk 7.415) a headset's switch: a flat pack two fingers wide and three long, a button for each set (EST) */
  ptt:[.012,.03,0,.024],lamp:[.026,.105,0,.028],canteen:[.042,.085,0,.045],
  charge:[.04,.07,0,.06],flare:[.015,.08,0,.015],spade:[.022,.19,-.012,.062],gp:[.04,.07,0,.06],pmag:[.017,.055,0,.021],
  /* (Using it 7.233) a dump pouch: a cloth bag on the belt that takes the empty magazines, folded shut on its own snap when
     there are none (EST: 10 cm wide, 15 cm deep, 7 cm through half open with two or three magazines in it) */
  dump:[.035,.075,-.015,.05]},
 /* WHERE EACH THING IS WORN, by the site the battle names it at (kit.ts S.kitOf). l, u: across and up (u a share of his
    trunk's length from his pelvis joint); th: the angle round him (rad from his forward, + to his left); step: how much
    farther along its place a second one of the same rides (slot 1, 2: th or l); a site with `pack`/`bare` is worn
    differently with his pack on or off; one with kinds is worn by what is there. As a right-handed rifleman's fighting
    order is laid out (EST, from issue and common practice): his magazines across his front, his grenades on the
    cummerbund either side of his plates, his tourniquet on his right strap and his handset clipped to his left, his knife
    on the left of his carrier's front; on his belt his pistol's magazines at his left front, his aid pouch in the middle
    of his back (where either hand finds it) and his canteen behind his right hip, an engineer's spade behind his left; his radio, with no pack, in a pouch on his back panel's upper left, and in his
    pack's lid with its whip up through it when he has one; his charges in his pack, or in a pouch on his back panel. */
 layout:{
  magPouch0:{m:'placard',l:-.13,u:.49},magPouch1:{m:'placard',l:-.08,u:.49},magPouch2:{m:'placard',l:-.03,u:.49},
  magPouch3:{m:'placard',l:.02,u:.49},magPouch4:{m:'placard',l:.07,u:.49},magPouch5:{m:'placard',l:.12,u:.49},
  grenadeL:{m:'side',th:1.05,u:.55,step:.42},grenadeR:{m:'side',th:-1.05,u:.55,step:-.42},
  sheath:{m:'front',l:.165,u:.62},
  tq:{m:'strap',l:-.085,du:-.035},
  /* (Press to talk 7.415) by what he has there: a handset hung by its clip, or a headset's switch clipped flat to the strap,
     its middle where the handset's is, so the hand goes to the one place for either (hands.ts's site) */
  handset:{handset:{m:'strap',l:.085,du:-.008,hang:.35},ptt:{m:'strap',l:.085,du:-.055}},
  radio:{pack:{m:'pack',at:'lid'},bare:{m:'back',l:.065,u:.72}},
  pack:{charge:{pack:{m:'pack',at:'in'},bare:{m:'back',l:-.065,u:.76,gp:true}},
   /* (A mate's hands 7.251) a medic's bag opens down its side, not across its top: a hand behind him meets its zip at the
      bag's middle (side) */
   ifak:{pack:{m:'pack',at:'face'},bare:{m:'back',l:-.065,u:.42,side:true}}},
  etool:{pack:{m:'pack',at:'sideR'},bare:{m:'belt',th:2.06}},
  /* (Using it 7.233) his aid pouch behind his support-side hip when his pack's foot covers the small of his back (as his
     canteen rides behind the other hip), where it had been on the hip itself: his dump pouch rides there now */
  ifak:{pack:{m:'belt',th:2.25},bare:{m:'belt',th:Math.PI}},
  canteen:{m:'belt',th:-2.23,step:-.4},
  pouchBelt:{m:'belt',th:.87,step:.26},
  /* (Using it 7.233) the dump pouch on his support-side hip, where the hand that strips the empty out of the well finds it
     going down; the flares' pouch, which rode beside his pistol's magazines, at the front of his belt on his firing side */
  dump:{m:'belt',th:1.62},
  /* (By their own light 7.422) an old torch by its clip on his left strap, where a man with no radio has nothing (lamp-kit.ts) */
  lampStrap:{m:'strap',l:.085,du:-.012,hang:.85},
  flareBelt:{m:'belt',th:-.87}},
 stats:{geoms:0,places:0}};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('outfitModel'))L.push('outfitModel');}
/* (A mate's hands 7.251) a medic's bag by a name of its own, for a hand going to it (his own, or a mate's: kit.ts S.kitOf names
   it at his pack's site, kind ifak): the same record as the pack's ifak, not a copy */
OM.layout.aidBag=OM.layout.pack.ifak;

/* ---- his trunk's surface (carrier-mesh.ts's own: the drawing builds his carrier on these) ------------------------- */
const lerp=(a        ,b        ,t        )=>a+(b-a)*t;
/* the middle column's radius and a side column's at U (m up his trunk from his pelvis joint); past either end, the round cap */
function cols(T     ,tl        ,U        ){
 const s=Math.max(0,Math.min(1,U/tl));let rm=lerp(T.mid[0],T.mid[1],s)/2,rs=lerp(T.side[0],T.side[1],s)/2;
 const d=U>tl?U-tl:U<0?-U:0;
 if(d>0){rm=Math.sqrt(Math.max(0,rm*rm-d*d));rs=Math.sqrt(Math.max(0,rs*rs-d*d));}
 return[rm,rs];
}
/* how far before his trunk's line his front is (and his back behind it: the columns are round) L to his left, at U */
function frontAt(T     ,tl        ,L        ,U        ){
 const c=cols(T,tl,U),rm=c[0],rs=c[1],a=Math.abs(L);let f=a<rm?Math.sqrt(rm*rm-a*a):0;
 const d=a-T.spread;if(Math.abs(d)<rs)f=Math.max(f,Math.sqrt(rs*rs-d*d));
 return f;
}
/* how far out he is along a line from his trunk's line at th (0 forward, pi/2 to his left), at U */
function rayAt(T     ,tl        ,th        ,U        ){
 const c=cols(T,tl,U),rm=c[0],rs=c[1],s=Math.sin(th);let t=rm;
 for(const sg of [-1,1]){const cy=sg*T.spread,b=cy*s,q=b*b-(cy*cy-rs*rs);if(q>=0)t=Math.max(t,b+Math.sqrt(q));}
 return t;
}
/* the top of him at (F, L): his columns' round tops over his chest joint; -1 off him */
function topAt(T     ,tl        ,F        ,L        ){
 const rm=T.mid[1]/2,rs=T.side[1]/2;let h=-1;
 const q=rm*rm-F*F-L*L;if(q>0)h=Math.sqrt(q);
 const d=Math.abs(L)-T.spread,q2=rs*rs-F*F-d*d;if(q2>0)h=Math.max(h,Math.sqrt(q2));
 return h<0?-1:tl+h;
}
/* THE SUPPORT (the maths above): how far his trunk reaches toward phi at U, and the point of its hull that faces phi */
const SUP={h:0,f:0,l:0};
function support(T     ,tl        ,phi        ,U        ,out      ){
 const o=out||SUP,c=cols(T,tl,U),rm=c[0],rs=c[1],nf=Math.cos(phi),nl=Math.sin(phi),side=T.spread*Math.abs(nl)+rs;
 if(rm>=side){o.h=rm;o.f=rm*nf;o.l=rm*nl;}else{const cy=nl>=0?T.spread:-T.spread;o.h=side;o.f=rs*nf;o.l=cy+rs*nl;}
 return o;
}
S.trunkGeom={cols,frontAt,rayAt,topAt,support};

/* ---- who wears which belt ---------------------------------------------------------------------------------------- */
/* a padded battle belt under a plate carrier; a web belt on any other man who carries a soldier's kit; none on a man who
   wears none (a prisoner, a guest, a townsman, a vehicle's crewman in his coveralls, the Hold's men in harness, the yard's
   swordsmen, the Lab's gallery staff, an infected man, a frame of the Foundry) */
S.beltOf=function(u     ,sim      ){
 if(!OM.on||!u||u.pw||u.vip||u.civilian||u.civ||u.zombie||u.mech||u.harness||u.duelDress||u.duelCivilian||u.hallStaff||u.crewDress||u.vehicle)return null;
 if(u.police)return'web';
 const cw=S.carrierWorn?S.carrierWorn(u,sim||null,null,true):null;
 const kind=cw===true?'plate':cw&&cw.kind;
 return kind==='plate'?'battle':'web';
};

/* ---- his places ------------------------------------------------------------------------------------------------- */
/* the carrier's front (side 1) or back (-1) panel's face at L, U, as carrier-mesh.ts builds it; null off the panel */
function panelFace(G     ,side        ,L        ,U        ){
 const T=G.T,V=T.vest,CD=G.CD;if(!V||!CD||CD.kind==='softvest')return null;
 const K=G.K,tl=G.tl,Ut=V.to*tl+K.r,Uf=K.plateFrom*tl-K.r,W=CD.w||.25,pl=CD.plates,stack=side>0?CD.front:CD.back;
 if(U<Uf-.002||U>Ut+.002)return null;
 const cutIn=(pl?pl.cut[0]:.055)+.0045,cutDn=(pl?pl.cut[1]:.065)+.021;let h=W/2;const top=Ut-cutDn;if(U>top)h-=cutIn*(U-top)/cutDn;
 if(Math.abs(L)>h+.002)return null;
 const R=pl?pl.R:0,curve=R>0?R-Math.sqrt(Math.max(0,R*R-L*L)):0;
 return side*((pl?T.mid[1]/2-curve:frontAt(T,tl,L,Ut)+.001)+stack);
}
/* how far out his carrier's vest parts reach straight forward (side 1) or back (-1) at L, U (kit.ts S.trunkOf's parts:
   [F, L, r0, r1, u0, u1], their heights shares of his trunk, their round tops past u1) */
function partsOut(G     ,side        ,L        ,U        ){
 const V=G.T.vest;if(!V)return 0;const tl=G.tl,u=U/tl;let best=0;
 for(const q of V.parts){
  const top=q[5],r=u>top?Math.sqrt(Math.max(0,q[3]*q[3]-((u-top)*tl)**2)):u<q[4]?0:q[2]+(q[3]-q[2])*(u-q[4])/Math.max(1e-6,top-q[4]);
  const x=L-q[1];if(!(r>Math.abs(x)))continue;
  const f=side*q[0]+Math.sqrt(r*r-x*x);if(f>best)best=f;
 }
 return best;
}
/* a soft vest as carrier-mesh.ts builds it: round him along each line out from his middle, its cloth's thickness past him
   (rayAt + t); straight forward (or back) at L, the point of it whose line out has that L (three turns of the angle) */
function vestOut(G     ,L        ,U        ){
 const T=G.T,tl=G.tl,t=G.CD.front,K=G.K;if(U<K.from*tl-.09||U>T.vest.to*tl+K.r)return 0;
 let f=frontAt(T,tl,L,U)+t;
 for(let k=0;k<3;k++){const R=rayAt(T,tl,Math.atan2(L,Math.max(1e-4,f)),U)+t;f=R>Math.abs(L)?Math.sqrt(R*R-L*L):0;}
 return f;
}
/* how far out he and what he wears reach straight forward (side 1) or back (-1) at L, U */
function outAt(G     ,side        ,L        ,U        ){
 const p=panelFace(G,side,L,U);if(p!=null)return Math.abs(p);
 if(G.CD&&G.CD.kind==='softvest'&&G.T.vest)return Math.max(frontAt(G.T,G.tl,L,U),vestOut(G,L,U));
 return Math.max(frontAt(G.T,G.tl,L,U),partsOut(G,side,L,U));
}
/* how far out the cummerbund (or his own side, in no carrier) is along th at U: carrier-mesh.ts's, with its side plate */
function sideOut(G     ,th        ,U        ){
 const T=G.T,tl=G.tl,r0=rayAt(T,tl,th,U),CD=G.CD;
 if(!T.vest||!CD)return r0;
 if(CD.kind==='softvest')return r0+CD.front;
 const sp=CD.side?(S.carrierModel&&S.carrierModel.side||{w:.152,h:.203,t:.02}):null,cb=CD.cumber-(sp?sp.t:0);
 let bump=0;
 if(sp){const sm=(x        )=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);},Uc=(G.K.from+G.K.sideTo)/2*tl,a=(Math.abs(th)-Math.PI/2)*r0;
  bump=sp.t*sm((sp.w/2+.01-Math.abs(a))/.02)*sm((sp.h/2+.01-Math.abs(U-Uc))/.02);}
 return r0+cb+bump;
}
/* the bar across his hip joints (gl-world.ts drawSkeleton's hips: a round segment from hip to hip, 4 cm under his pelvis
   joint and 0.1 m either side on the standard man, as thick as S.limbsOf's hips): its reach toward phi at U, or 0 */
function hipsOut(G     ,phi        ,U        ){
 const r=G.hips/2,dU=U-G.hipU;if(!(r>Math.abs(dU)))return 0;
 const c=Math.sqrt(r*r-dU*dU);return G.hipL*Math.abs(Math.sin(phi))+c;
}

/* THE BELT'S LINE ROUND HIM at U: the hull of his trunk (and his hips' bar, where it reaches up to U) toward phi, and the
   point of it facing phi: {h, f, l} (carrier-mesh.ts builds the belt on this; the belt's pouches hang on it) */
const RING={h:0,f:0,l:0};
function ring(G     ,phi        ,U        ,out      ){
 const o=support(G.T,G.tl,phi,U,out||RING),hp=hipsOut(G,phi,U);
 if(hp>o.h){const nf=Math.cos(phi),nl=Math.sin(phi),cy=nl>=0?G.hipL:-G.hipL,c=hp-G.hipL*Math.abs(nl);o.h=hp;o.f=c*nf;o.l=cy+c*nl;}
 return o;
}
S.outfitRing=ring;
/* his geometry: kept by whoever asks (the drawing keeps it on his dress) while his trunk, its length, his pack and his
   belt are what they were */
S.outfitGeom=function(T     ,tl        ,pack     ,belt     ,hips         ){
 const B=belt&&OM.belts[belt]||null,K=KM.carrier||{r:.09,plateFrom:.45,from:.3,to:.83,sideTo:.75};
 const V=T&&T.vest,CD=V?(V.carrier&&V.carrier.kind?V.carrier:S.carrierStd?S.carrierStd():null):null;
 const G     ={T,tl,pack:pack||null,belt:B,beltKind:belt||null,CD,K,hips:hips||.17,hipU:-.085*tl,hipL:.213*tl,memo:new Map()};
 /* the belt: its middle, its top and foot, and how far it stands round him (the hull at its middle, and its thickness) */
 if(B){G.bU=OM.beltU*tl;G.bTop=G.bU+B.h/2;G.bFoot=G.bU-B.h/2;}
 /* the pack as carrier-mesh.ts builds it (CM.pack): its face on his back, its main bag, its pocket, its lid, its sides */
 if(pack){
  const back=V?V.back:T.back,W=(pack.w||.25)/2,PD=.045,D=(pack.out>0?pack.out:.17)-PD,Fb=-(back+.004);
  /* (Marching order 7.386) a bergen's own foot and top (loads.ts: shares of his trunk) */
  const berg=pack.lo!=null,SW=berg?.03:.022;
  G.pk={W,Fb,D,PD,Fc:Fb-D/2,Fo:Fb-D,Ub:berg?pack.lo*tl:.45*tl-W+.004,Utop:berg?pack.hi*tl:1.02*tl+W,BW:W-2*SW+.004};
 }
 /* the shoulder straps lie over the plates' tops (carrier-mesh.ts straps): the top of the front panel */
 G.Ut=V?V.to*tl+K.r:tl*.92;
 OM.stats.geoms++;
 return G;
};

/* a place: what the drawing reads (in his trunk's frame from his pelvis joint) */
const mk=(f        ,l        ,u        ,yaw        ,o      )=>Object.assign({f,l,u,yaw,pitch:0,roll:0,hang:0,hide:false,gp:false,whip:null,top:false,h:0,zc:0},o||{});
const sizeOf=(kind     )=>OM.size[kind]||OM.size.gp;
/* the kind of thing a site holds when the asker does not say (a hand reaching to it) */
const SITE_KIND     ={radio:'radio',handset:'handset',tq:'tourniquet',ifak:'ifak',canteen:'canteen',etool:'spade',sheath:'knife',pack:'charge',pouchBelt:'pmag',grenadeL:'grenade',grenadeR:'grenade',
 dump:'dump',flareBelt:'flare',aidBag:'ifak',lampStrap:'lamp'};
function specOf(G     ,site        ,kind     ){
 let L=OM.layout[site];if(!L)return null;
 if(L.pack||L.bare)return G.pk?L.pack:L.bare;
 if(!L.m){L=L[kind]||L[Object.keys(L)[0]];if(L&&(L.pack||L.bare))L=G.pk?L.pack:L.bare;}
 return L||null;
}
S.outfitAt=function(G     ,site        ,kind      ,slot         ){
 if(!G||!OM.on||!site)return null;
 const k=kind||SITE_KIND[site]||(/^magPouch/.test(site)?"mag":null),sl=(slot||0)|0,key=site+'|'+k+'|'+sl;
 if(G.memo.has(key))return G.memo.get(key);
 const sp=specOf(G,site,k);
 const p=sp?place(G,sp,k,sl):null;
 /* (what the drawing needs of the thing itself: its half height and its middle over its site, for one hung by its top; and
    (Using it 7.233) whether it is his own to reach) */
 if(p){const z=sizeOf(p.gp?'gp':k);p.h=z[1];p.zc=z[2];p.own=ownOf(G,sp,p);}
 G.memo.set(key,p);if(p)OM.stats.places++;
 return p;
};
/* A FLAT-BACKED THING ON A SURFACE (the carrier's face, his chest, his back panel): fn(L, U) how far out the surface is (m,
   along his forward, or behind him for his back) across it and up it. Sampled under the thing's back (its width and its
   height), the surface's slope across it says how it turns to lie on a curved plate, and its back is set where it clears
   every sample: {s, k} its back's distance out at l and the slope it lies on */
const FL={s:0,k:0};
function flatOn(fn     ,l        ,U        ,w        ,h        ){
 const k=(fn(l+w,U)-fn(l-w,U))/(2*w);let s=0;
 for(const dl of [-w,-w/2,0,w/2,w])for(const du of [-h,0,h])s=Math.max(s,fn(l+dl,U+du)-k*dl);
 FL.s=s;FL.k=k;return FL;
}
/* how far out his body and what he wears reach toward phi at U: the support of his trunk's hull (with the cummerbund's or a
   soft vest's thickness round it) and of his carrier's own parts (round segments: their centre's reach plus their radius) */
function bodySupport(G     ,phi        ,U        ){
 const T=G.T,tl=G.tl,V=T.vest,CD=G.CD,nf=Math.cos(phi),nl=Math.sin(phi);let h=support(T,tl,phi,U).h;
 if(V&&CD){
  if(CD.kind==='softvest')h+=CD.front;
  else if(U>=G.K.from*tl-.005&&U<=G.K.sideTo*tl+.005){let cb=CD.cumber;h+=cb;}
  const u=U/tl;
  for(const q of V.parts){const top=q[5],r=u>top?Math.sqrt(Math.max(0,q[3]*q[3]-((u-top)*tl)**2)):u<q[4]?0:q[2]+(q[3]-q[2])*(u-q[4])/Math.max(1e-6,top-q[4]);
   if(r>0)h=Math.max(h,q[0]*nf+q[1]*nl+r);}
 }
 return h;
}
/* the strap's own face where it lies down the front plate (carrier-mesh.ts straps: the panel's face at its line, which the
   strap follows over the shooter's cut, and its band 1.2 cm thick 4 mm into it) */
function strapFace(G     ,l        ){
 const T=G.T,tl=G.tl,V=T.vest,CD=G.CD;if(!V||!CD)return 0;
 if(CD.kind==='softvest')return Math.max(frontAt(T,tl,l,G.Ut)+.001+CD.front,.02)+.002;
 const pl=CD.plates,R=pl?pl.R:0,curve=R>0?R-Math.sqrt(Math.max(0,R*R-l*l)):0;
 return(pl?T.mid[1]/2-curve:frontAt(T,tl,l,G.Ut)+.001)+CD.front+.002;
}
function place(G     ,sp     ,kind     ,slot        ){
 const T=G.T,tl=G.tl,z=sizeOf(sp.gp?'gp':kind),d=z[0],h=z[1],zc=z[2],w=z[3],P=OM.press;
 switch(sp.m){
  case'placard':{
   /* on the placard across the front plate (carrier-mesh.ts placard: a flat panel 6 mm proud of the plate's face at its
      middle), in a row; with no carrier, a chest rig: on his chest, lying on its curve */
   const U=sp.u*tl;
   if(T.vest){const face=(panelFace(G,1,0,U)??(G.CD&&G.CD.kind==='softvest'?frontAt(T,tl,0,.45*tl)+.001+G.CD.front:outAt(G,1,0,U)))+.004;return mk(face+d-P,sp.l,U,0);}
   const F=flatOn((L        ,Uq        )=>frontAt(T,tl,L,Uq),sp.l,U+zc,w,h),yaw=-Math.atan(F.k);
   return mk(F.s+Math.cos(yaw)*(d-P),sp.l+Math.sin(yaw)*(d-P),U,yaw);
  }
  case'front':{
   const U=sp.u*tl,l=sp.l,F=flatOn((L        ,Uq        )=>outAt(G,1,L,Uq),l,U+zc,w,h),yaw=-Math.atan(F.k);
   return mk(F.s+Math.cos(yaw)*(d-P),l+Math.sin(yaw)*(d-P),U,yaw);
  }
  case'side':{
   /* on the cummerbund (his own side in no carrier): its back square to the line out from him at th, set where it clears
      his body's reach that way over its height (the support: his trunk's hull with the cummerbund round it, his plates'
      edges, a side plate in its pocket) */
   const th=sp.th+(sp.step||0)*slot,U=sp.u*tl,nf=Math.cos(th),nl=Math.sin(th);
   let r=0;for(const du of [-h,0,h])r=Math.max(r,bodySupport(G,th,U+zc+du),sideOut(G,th,U+zc+du));
   const c=support(T,tl,th,U),bf=c.f-c.h*nf,bl=c.l-c.h*nl;
   return mk(bf+nf*(r+d-P),bl+nl*(r+d-P),U,th);
  }
  case'strap':{
   /* on the strap where it lies down the front plate (or on his chest's front in a soft vest or none), clear of the plate
      under its foot; a thing that hangs (his handset) is placed by its clip: its top */
   const l=sp.l,top=G.Ut+(sp.du||0),U=sp.hang?top-h-zc:top-zc;
   const F=flatOn((L        ,Uq        )=>Math.max(outAt(G,1,L,Uq),Uq>=G.Ut-.05&&Uq<=G.Ut+.01?strapFace(G,L):0),l,U+zc,w,h);
   /* lying on the strap as it lies on the plate's curve */
   const yaw=-Math.atan(F.k),cf=Math.cos(yaw)*(d-P),cl=Math.sin(yaw)*(d-P);
   if(sp.hang)return mk(F.s+cf,l+cl,top,yaw,{hang:sp.hang,top:true});
   return mk(F.s+cf,l+cl,U,yaw);
  }
  case'back':{
   const l=sp.l+(sp.step||0)*slot,U=sp.u*tl,F=flatOn((L        ,Uq        )=>outAt(G,-1,L,Uq),l,U+zc,w,h);
   /* facing back, turned to lie on the back plate's curve */
   const yaw=Math.PI+Math.atan(F.k);
   const p=mk(-F.s+Math.cos(yaw)*(d-P),l+Math.sin(yaw)*(d-P),U,yaw,{gp:!!sp.gp});
   /* a radio's whip: up from its top, where its connector is (carrier-mesh.ts GEAR radio) */
   if(kind==='radio')p.whip=[p.f,p.l+.015,U+zc+h+.015];
   return p;
  }
  case'belt':{
   if(!G.belt)return place(G,{m:'side',th:sp.th,u:.3,step:sp.step},kind,slot);
   const th=sp.th+(sp.step||0)*slot,nf=Math.cos(th),nl=Math.sin(th),B=G.belt;
   /* hung from the belt: its top a centimetre over the belt's */
   const U=G.bTop+OM.over-(zc+h),U0=U+zc-h,U1=U+zc+h;
   /* what is behind it: the belt over the belt's height, his trunk and his hips under it (the support toward th: the
      farthest any of it reaches that way, so a flat back square to th clears all of it) */
   let top=0,foot=0;
   for(let k=0;k<=6;k++){const Uk=lerp(U0,U1,k/6);let r=ring(G,th,Uk).h;
    if(Uk>=G.bFoot-.003&&Uk<=G.bTop+.003)r=Math.max(r,ring(G,th,G.bU).h+B.t);
    if(k>=3)top=Math.max(top,r);else foot=Math.max(foot,r);}
   /* its foot pushed out by what stands out under it, and it tilts: its back on both (no tilt inward: it hangs) */
   const tilt=foot>top?Math.min(.45,Math.atan2(foot-top,h)):0,mid=foot>top?(top+foot)/2:top;
   const c=ring(G,th,G.bU),r=mid+d-P;
   /* along the hull's own point toward th (a side column's, at his hip) out along th */
   const bf=c.f-c.h*nf,bl=c.l-c.h*nl;
   return mk(bf+nf*r,bl+nl*r,U,th,{pitch:tilt});
  }
  case'pack':{
   const K=G.pk;if(!K)return null;
   if(sp.at==='in'||sp.at==='lid'){
    /* in it: not seen. Its lid holds a radio, its whip up out of the lid's corner on his left */
    const p=mk(K.Fc,0,K.Utop-.08,Math.PI,{hide:true});
    if(kind==='radio')p.whip=[K.Fc-.02,K.BW*.62,K.Utop-.004];
    return p;
   }
   if(sp.at==='face')return mk(K.Fo-K.PD-d+P,0,K.Ub+.075,Math.PI);
   /* strapped to its right side, upright, its handle up */
   if(sp.at==='sideR')return mk(K.Fc,-(K.W+d-P),K.Ub+.2,-Math.PI/2);
   return null;
  }
 }
 return null;
}

/* ==== PIECE TWO (The load 7.209): WHAT EACH THING WEIGHS, AND SO WHAT HE CARRIES ============================================

   His load had been a number by his role (locomotion.ts LOCO.load: a rifleman 24 kg, a gunner 34, as Dean's 2004 survey of
   fighting loads put them), or his army's own estimate (factions.ts kit.loads, the contractors'), his armour put in place
   of the table's, and "ammunition expenditure does not yet shed kilograms". Here it is what he has on him, thing by thing,
   from what the battle already holds of each: his gun and its sight (hands.ts S.gunKg, attach.ts fitKg), the rounds in it
   and in every magazine (by its calibre: a 5.56 mm round 12.2 g, a 7.62 NATO 25.4), the magazines themselves, his grenades
   by kind, his charges, his armour (body-armour.ts S.armourKg: the carrier, its plates and inserts, his helmet), his aid
   kit and tourniquets, his knife or spade, his radio. What the battle did not weigh is weighed here: his clothes and boots,
   his belt and the pouches on it and on his carrier, a monocular on his helmet, a litre in his canteen, his pack and what
   is always in it (water, a day's food, a poncho and liner, batteries and the rest). Each item is where piece one puts it.

   So a magazine fired off is 0.37 kg less on him, a pack dropped 6 kg, his plates taken out 5; his load is what he carries.
   THE CONTRACT (piece two)
     S.outfitOf(u, sim) -> {items: [{what, kind, place, n, kg}], kg, places: {place: kg}}   the record, for a reader (the
                                     panel, a test); built fresh each time
     S.outfitKg(u, sim) -> kg       the same sum, without the list (locomotion.ts reads it every step: kept for the step)
     S.outfitCarries(u)             whether his load is his outfit's (a man of an army's kit; not a townsman, a frame of the
                                     Foundry, a man of the lists in harness, a test bench's weighed man) */
const KG     =OM.kg={
 /* worn (EST, issue figures as recalled): a combat shirt and trousers with what is under them; a vehicle crewman's coverall;
    a townsman's own clothes; the Hold's arming clothes (his harness is weighed by harness.ts); what the infected still wear */
 clothes:{issue:1.6,crew:2.1,civil:1.1,plate:2.2,rags:.6},
 boots:1.8,shoes:.9,                        // a pair: combat boots; a townsman's shoes
 nvg:.75,                                   // a monocular, its mount and the battery case behind as counterweight (a PVS-14's 0.35)
 belt:{battle:.75,web:.3},
 /* a pouch's own cloth (empty) */
 pouch:{mag:.09,grenade:.07,radio:.15,gp:.15,pmag:.05,canteen:.12,holster:.35,tq:.03,dump:.12},   // (Using it 7.233) a roll-up dump pouch
 radio:1.2,                                 // a handheld section radio and its battery (an AN/PRC-152's)
 water:1,bottle:.15,                        // his canteen: a litre in a one-litre bottle
 pack:{bag:{.25:1.3,.28:1.6,.32:2},water:2,food:.65,poncho:.9,misc:.8},   // an assault pack by its size, and what is always in it
 medicBag:1.2,medicUnit:.2,flare:.25,charge:.7,
 /* a cartridge by its calibre (kg: makers' figures as recalled), and the magazine it rides in, empty (an aluminium STANAG
    0.117, an AK-74's polymer 0.21, an AKM's steel 0.33, a 20-round 7.62 NATO 0.24); a belted round's link */
 round:{'5.56×45 mm':.0122,'5.45×39 mm':.0105,'7.62×39 mm':.0163,'7.62×51 mm':.0254,'7.62×54R':.0218,'9×19 mm':.0118,'.45 ACP':.021,'.338 Lapua':.046,'12.7×99 mm':.117,'12 gauge':.04,other:.015},
 mag:{'5.56×45 mm':.117,'5.45×39 mm':.21,'7.62×39 mm':.33,'7.62×51 mm':.24,'7.62×54R':.24,'9×19 mm':.07,'.45 ACP':.09,other:.15},
 link:{'5.56×45 mm':.0025,'7.62×51 mm':.007,'7.62×54R':.007,other:.005},
 beltBox:.3,                                // a belt's soft pouch or box
 rocket:{launcher:3.3,rpg7:2.6,bazooka:1.6,schreck:3.3,other:3},   // a launcher's round: an 84 mm HEAT's 3.3, an RPG-7's PG-7V 2.6
 grenade:{FRAG:.4,HE:.4,SMOKE:.54,FLASH:.43,MOLOTOV:.7,THERMITE:.9,WP:.9},
 knife:.3,bayonet:.4,spade:1.1,ifak:.45,tourniquet:.1,handset:.3};
OM.load=true;                               // his load is his outfit's (off: the role table, as before)
/* a weapon's calibre (weapons.ts's words), and what one of its rounds and its magazine weigh */
const W=()=>S.weaponProfiles||{};
const calOf=(id     )=>{const w=W()[id];return w&&w.caliber||null;};
const roundKg=(id     )=>{const c=calOf(id);return c&&KG.round[c]!=null?KG.round[c]:KG.round.other;};
function magKg(id     ,rounds        ,size        ){
 const w=W()[id],c=calOf(id),r=roundKg(id);
 if(w&&w.magazine===1&&w.reload>=4)return(KG.rocket[id]??KG.rocket.other)*(rounds>0?1:0);   // a launcher's round
 if(w&&w.magazine>=100)return rounds*(r+(KG.link[c]??KG.link.other))+KG.beltBox;              // a belt in its pouch
 return rounds*r+(c&&KG.mag[c]!=null?KG.mag[c]:KG.mag.other);
}
/* his gun as carried: the makers' loaded weight (S.gunKg), its sight and kit over its reference fit, less the rounds he has
   fired out of what is in it */
function gunKg(id     ,weapon     ,rounds     ,fit      ){
 if(id==null)return 0;
 const w=W()[id],full=S.gunKg?S.gunKg(id,weapon):3.6,size=w&&w.magazine||0,r=w&&w.magazine===1&&w.reload>=4?(KG.rocket[id]??KG.rocket.other):roundKg(id);
 const AT=S.attachModel,extra=AT&&AT.extraKg&&fit&&fit.gun===id?AT.extraKg(fit):0;
 return Math.max(.3,full+extra-Math.max(0,size-(rounds|0))*r);
}
const soldierOf=(u     )=>!!u&&!u.zombie&&!u.vehicle&&!u.civilian&&!u.civ&&!u.mech;
S.outfitCarries=function(u     ){
 return !!(OM.on&&OM.load&&u&&u.kitIssued&&!u.mech&&!u.zombie&&!u.civilian&&!u.civ&&u.duelLoad==null&&u.trialMan==null&&!u.harness);
};
/* THE TALLY: every thing on him, into rec (an array of {what, kind, place, n, kg}) or, with none, only summed */
function tally(u     ,sim     ,rec     ){
 let kg=0;
 const add=(what        ,kind        ,place        ,n        ,k        )=>{if(!(k>0))return;kg+=k;if(rec)rec.push({what,kind,place,n,kg:+k.toFixed(3)});};
 if(!u)return 0;
 const K=u.kit||null,sol=soldierOf(u),A=u.armour;
 /* worn: his clothes and boots, his armour, his helmet and what is on it */
 const ck=u.vip||u.pw||u.civilian||u.civ||u.police?'civil':u.crewDress?'crew':u.harness?'plate':u.zombie?'rags':'issue';
 add('clothes','clothes','worn',1,KG.clothes[ck]);
 /* (Marching order 7.386) his warm layer, on him under his coat (loads.ts; out of his pack while it is) */
 if(u.layerOn&&S.loadsModel&&S.loadsModel.layer)add('warm layer (worn)','layer','worn',1,S.loadsModel.layer.kg);
 add(ck==='civil'&&!u.police?'shoes':'boots','boots','worn',1,ck==='civil'&&!u.police?KG.shoes:KG.boots);
 const helmet=A&&A.helmet&&S.carrierModel?S.carrierModel.helmet.kg:0,arm=S.armourKg?S.armourKg(u,sim):0;
 if(arm-helmet>.01)add('carrier and plates','carrier','worn',1,arm-helmet);
 if(helmet)add('helmet','helmet','head',1,helmet);
 if(u.nightSight&&sol&&!u.pw)add('night sight','nvg','head',1,KG.nvg);
 const bk=S.beltOf?S.beltOf(u,sim):null;
 if(bk)add(bk==='battle'?'battle belt':'web belt','belt','belt',1,KG.belt[bk]);
 if(u.pw)return kg;
 /* his guns: the one in his hands (or slung, or on his back), his sidearm */
 const sec=u.activeSlot==='secondary',pri=sec?u.primaryWeapon:u,side=sec?u:u.sidearm;
 const longDown=K&&K.longDown!=null,pistolDown=K&&K.pistolDown!=null;
 if(pri&&pri.weaponId&&!u.noFirearm&&!longDown)add(W()[pri.weaponId]&&W()[pri.weaponId].name||'his gun','gun','hands',1,gunKg(pri.weaponId,pri.weapon,sec?pri.rounds:u.rounds,u.fit));
 if(side&&side.weaponId&&side!==pri&&!pistolDown){add('pistol','pistol','belt',1,gunKg(side.weaponId,'PISTOL',sec?u.rounds:side.rounds));add('holster','pouch','belt',1,KG.pouch.holster);}
 /* his magazines: the long gun's, each by its rounds; the pistol's */
 const mags=(sec?pri&&pri.magazines:u.magazines)||[],pid=pri&&pri.weaponId;
 if(pid&&!u.noFirearm){
  const KMm=S.kitModel,LD=S.ammunitionLoads||{},load=LD[pri.weapon]||LD.RIFLE,np=Math.min(KMm&&KMm.pouches||6,load?load.carried:6);
  /* (Using it 7.233) where each one is: in his pack if it was put there (kit-use.ts marks it, m.inPack), which is on him only
     while his pack is (put down on the ground, or on his lap in a seat, what is in it is not on his legs); in a pouch while
     there is one; a magazine more than his pouches hold and not in his pack, in his trouser pocket */
  /* (a man with no pack issued, a hall's team whose packs stayed in the changing room, has none for one to be in: it is in
     his pocket, whatever it was marked) */
  const PKon=S.packOn?S.packOn(u):null,PKis=!!(S.packOf&&S.packOf(u));
  let pk=0,pouched=0,pocket=0,nPo=0,nPk=0,nIn=0;
  for(let i=0;i<mags.length;i++){const m=mags[i];if(!m)continue;const k=magKg(pid,m.rounds|0,m.size|0);
   const inPack=OM.packMags?!!m.inPack&&PKis:i>=np&&!!PKon;
   if(inPack){if(PKon){pk+=k;nIn++;}continue;}
   if(nPo<np){pouched+=k;nPo++;}else{pocket+=k;nPk++;}}
  const tube=W()[pid]&&W()[pid].magazine===1&&W()[pid].reload>=4;
  if(pouched>0)add(tube?'rounds for his launcher':'magazines','mag',tube?'back':'front',nPo,pouched);
  /* (His outfit 7.210) more than his pouches hold: in his pack, or with no pack on him, in his trouser pocket */
  if(pk>0)add(tube?'more rounds':'more magazines','mag','pack',nIn,pk);
  if(pocket>0)add(tube?'more rounds':'spare magazines (his pocket)','mag','worn',nPk,pocket);
  if(!tube&&W()[pid]&&!(W()[pid].magazine>=100))add('magazine pouches','pouch','front',np,np*KG.pouch.mag);
 }
 const pm=sec?u.magazines:side&&side.magazines;
 if(side&&side.weaponId&&pm&&pm.length){let k=0;for(const m of pm)k+=magKg(side.weaponId,m.rounds|0,m.size|0);add('pistol magazines','mag','belt',pm.length,k+KG.pouch.pmag);}
 if(!sol)return kg;
 /* grenades by kind, and their pouches */
 const G=u.grenadeLoad;let gn=0;
 if(G)for(const k in G){const n=+G[k]||0;if(n>0){gn+=n;add(k==='SMOKE'?'smoke':k.toLowerCase()+' grenades','grenade','side',n,n*(KG.grenade[k]??.45));}}
 if(gn)add('grenade pouches','pouch','side',Math.min(2,Math.ceil(gn/2)),Math.min(2,Math.ceil(gn/2))*KG.pouch.grenade);
 /* his aid kit, tourniquets, blade, spade, canteen, radio, charges, flares, a medic's bag */
 const pack=S.packOn?S.packOn(u):null;
 if(K){
  if(K.ifak)add('aid kit','ifak','belt',K.ifak,K.ifak*KG.ifak);
  if(K.tq>0)add('tourniquets','tourniquet','strap',K.tq,K.tq*KG.tourniquet+KG.pouch.tq);
  if(K.blade)add(u.bayonetFixed?'bayonet (on his rifle)':'knife','knife','front',1,u.bayonetFixed?KG.bayonet:KG.knife);
  if(K.spade)add('entrenching tool','spade',pack?'pack':'belt',1,KG.spade);
 }
 add('canteen','canteen','belt',1,KG.water+KG.bottle+KG.pouch.canteen);
 /* (Using it 7.233) his dump pouch, and the empty magazines he has kept in it */
 if(S.dumpOf&&S.dumpOf(u,sim)){
  add('dump pouch','pouch','belt',1,KG.pouch.dump);
  const D=u.dumped;if(D&&D.length){let k=0;for(const m of D)k+=magKg(m.w||pid,0,m.size|0);add('empty magazines (dump pouch)','mag','belt',D.length,k);}
 }
 if(u.radio===true)add(S.talkKitOf&&S.talkKitOf(u,sim).headset?'radio and headset':'radio and handset','radio',pack?'pack':'back',1,KG.radio+KG.handset+(pack?0:KG.pouch.radio));
 if(u.charges>0)add('charges','charge',pack?'pack':'back',u.charges,u.charges*KG.charge+(pack?0:KG.pouch.gp));
 const F=u.flareKit;let nf=0;if(F)for(const k in F)nf+=+F[k]||0;
 if(nf>0)add('flares','flare','belt',nf,nf*KG.flare);
 if(u.weapon==='MEDIC'&&u.medical>0)add('medic\'s bag','medic',pack?'pack':'back',u.medical,KG.medicBag+u.medical*KG.medicUnit);
 /* (Over the snow 7.281) what his unit was given for the snow (oversnow.ts): on his feet, or strapped to his pack (to his
    back with none) */
 const SN=u.snowKit,SKM=S.snowKitModel,SD=SN&&SKM&&SKM.on===true?SKM.kinds[SN.kind]:null;
 if(SD)add(SN.worn?SD.name+' (on)':SD.name,SN.kind,SN.worn?'feet':pack?'pack':'back',1,SD.kg);
 /* (Footing 7.282) his crampons and his ice axe (steep.ts): the crampons on his boots or strapped to his pack (to his back
    with none), the axe in his hand or on his pack */
 const CK=u.climbKit,CKM=S.steepModel,CD=CK&&CKM&&CKM.on===true&&CKM.kit?CKM.kit:null;
 if(CD&&CK.crampons)add(CK.worn?CD.crampons.name+' (on)':CD.crampons.name,'crampons',CK.worn?'feet':pack?'pack':'back',1,CD.crampons.kg);
 if(CD&&CK.axe)add(CK.axeOut?CD.axe.name+' (in his hand)':CD.axe.name,'axe',CK.axeOut?'hand':pack?'pack':'back',1,CD.axe.kg);
 /* (Ear kit 7.284) his ear protection where it is (ear-kit.ts): on his head, round his neck, plugs in his belt pouch, in his
    pack while it is on him, in his hand; a crewman's cups are his helmet's (no mass of their own here) */
 const EA=u._ears,EKm=S.earKitModel,EH=S.earDefenceModel;
 if(EA&&EA.at&&EKm&&EKm.on===true&&EH&&EH.kinds)for(const k of EA.carry){
  const D=EH.kinds[k],w=EA.at[k];if(!D||!(D.kg>0)||w==='helmet')continue;
  const cup=D.look==='cups'||D.look==='muff',nm=D.label.replace(/^a /,'');
  if(w==='ears')add(nm+' (on)','ears','head',1,D.kg);
  else if(w==='kept')add(nm+(cup?' (round his neck)':''),'ears',cup?'worn':'belt',1,D.kg);
  else if(w==='pack'){if(pack)add(nm,'ears','pack',1,D.kg);}
  else if(w==='hand')add(nm+' (in his hand)','ears','hands',1,D.kg);
 }
 /* his pack, and what is always in it */
 if(pack){
  /* (Marching order 7.386) what his order puts in it, a daysack's or a bergen's (loads.ts S.packLoad) */
  const LL=S.packLoad?S.packLoad(u,pack):null;
  if(LL)for(const it of LL)add(it[0],it[1],'pack',1,it[2]);
  else{
   const PK=KG.pack,bag=PK.bag[pack.w]??PK.bag[.25];
   add('assault pack','pack','pack',1,bag);add('water (pack)','water','pack',1,PK.water);add('a day\'s food','food','pack',1,PK.food);
   add('poncho and liner','poncho','pack',1,PK.poncho);add('batteries, cord, odds','misc','pack',1,PK.misc);
  }
 }
 return kg;
}
S.outfitOf=function(u     ,sim      ){
 const items       =[],kg=tally(u,sim||null,items),places     ={};
 for(const it of items)places[it.place]=+((places[it.place]||0)+it.kg).toFixed(3);
 return{items,kg:+kg.toFixed(2),places};
};
/* the sum, kept while nothing it is made of has changed (the movement model asks several times a step, for every man, and
   the whole tally is some 4 microseconds): what he fires, reloads, throws, puts on or takes off, his kit's own fields, his
   armour, his guns and his pack are compared, a few dozen reads, before it is worked out again */
const KEPT=new WeakMap();
function roundsIn(m     ){let n=0;if(m)for(let i=0;i<m.length;i++){const q=m[i];if(q)n+=q.rounds|0;}return n;}
function grenadesIn(G     ){let n=0;if(G)for(const k in G)n+=(+G[k]||0)*(k.length+1);return n;}
function sigSame(k     ,u     ){
 const K=u.kit,s=u.sidearm,p=u.primaryWeapon;
 return k.rounds===(u.rounds|0)&&k.mags===u.magazines&&k.magN===(u.magazines?u.magazines.length:-1)&&k.magR===roundsIn(u.magazines)
  &&k.side===s&&k.sideR===(s?s.rounds|0:0)&&k.sideM===(s&&s.magazines?roundsIn(s.magazines)*64+s.magazines.length:0)
  &&k.pri===p&&k.priR===(p?(p.rounds|0)+roundsIn(p.magazines)*64:0)&&k.slot===u.activeSlot&&k.wid===u.weaponId
  &&k.gr===grenadesIn(u.grenadeLoad)&&k.ch===(u.charges|0)&&k.arm===u.armour&&k.armP===(u.armour?u.armour.plate:null)&&k.armH===(u.armour?u.armour.helmet:null)
  &&k.kit===K&&k.tq===(K?K.tq:0)&&k.ifak===(K?K.ifak:0)&&k.blade===(K?K.blade:0)&&k.spade===(K?K.spade:0)&&k.ld===(K?K.longDown:null)&&k.pd===(K?K.pistolDown:null)
  &&k.tk===u.teamKit&&k.po===u.packOff&&k.mounted===u.mounted&&k.role===u.weapon&&k.radio===u.radio&&k.nv===u.nightSight&&k.med===u.medical&&k.fl===u.flareKit&&k.fit===u.fit
  &&k.bay===u.bayonetFixed&&k.pw===u.pw&&k.cd===u.crewDress&&k.cw===(u._carrierC?u._carrierC.d:null)
  &&k.dmp===(u.dumped?u.dumped.length:0)&&k.inPk===inPackOf(u)&&k.snow===snowSig(u)&&k.climb===climbSig(u)&&k.ears===earSig(u)
  &&k.kp===u.kitPack&&k.ly===!!u.layerOn;   // (Marching order 7.386) his bag: a daysack, a bergen or none; his warm layer on (loads.ts)
}
/* (Using it 7.233) how many of his magazines are in his pack (a top-up moves them; with his pack off they are not on him) */
function inPackOf(u     ){const L=u.activeSlot==='secondary'&&u.primaryWeapon?u.primaryWeapon.magazines:u.magazines;let n=0;if(L)for(let i=0;i<L.length;i++)if(L[i]&&L[i].inPack)n++;return n;}
function sigStamp(k     ,u     ){
 const K=u.kit,s=u.sidearm,p=u.primaryWeapon;
 k.rounds=u.rounds|0;k.mags=u.magazines;k.magN=u.magazines?u.magazines.length:-1;k.magR=roundsIn(u.magazines);
 k.side=s;k.sideR=s?s.rounds|0:0;k.sideM=s&&s.magazines?roundsIn(s.magazines)*64+s.magazines.length:0;
 k.pri=p;k.priR=p?(p.rounds|0)+roundsIn(p.magazines)*64:0;k.slot=u.activeSlot;k.wid=u.weaponId;
 k.gr=grenadesIn(u.grenadeLoad);k.ch=u.charges|0;k.arm=u.armour;k.armP=u.armour?u.armour.plate:null;k.armH=u.armour?u.armour.helmet:null;
 k.kit=K;k.tq=K?K.tq:0;k.ifak=K?K.ifak:0;k.blade=K?K.blade:0;k.spade=K?K.spade:0;k.ld=K?K.longDown:null;k.pd=K?K.pistolDown:null;
 k.tk=u.teamKit;k.po=u.packOff;k.mounted=u.mounted;k.role=u.weapon;k.radio=u.radio;k.nv=u.nightSight;k.med=u.medical;k.fl=u.flareKit;k.fit=u.fit;
 k.bay=u.bayonetFixed;k.pw=u.pw;k.cd=u.crewDress;k.cw=u._carrierC?u._carrierC.d:null;
 k.dmp=u.dumped?u.dumped.length:0;k.inPk=inPackOf(u);k.snow=snowSig(u);k.climb=climbSig(u);k.ears=earSig(u);k.kp=u.kitPack;k.ly=!!u.layerOn;
}
/* (Over the snow 7.281) his snow kit, and whether it is on his feet */
function snowSig(u     ){const k=u.snowKit;return k?k.kind+(k.worn?'+':'-'):'';}
/* (Footing 7.282) his crampons and his axe, and where each is */
/* (Ear kit 7.284) his ear protection: a count of its changes (ear-kit.ts bumps it), what is on and how many pairs */
function earSig(u     ){const e=u._ears;return e?(e.v|0)*64+e.carry.length*2+(e.worn?1:0):-1;}
function climbSig(u     ){const k=u.climbKit;return k?(k.crampons?(k.worn?'C':'c'):'')+(k.axe?(k.axeOut?'A':'a'):''):'';}
S.outfitKg=function(u     ,sim      ){
 let k=KEPT.get(u);
 if(k&&sigSame(k,u))return k.kg;
 if(!k)KEPT.set(u,k={kg:0});
 k.kg=tally(u,sim||null,null);sigStamp(k,u);
 return k.kg;
};
/* (Hung 7.383) what his pack weighs with all that is in it, kept as the sum is (its own keeping, by the same comparison): the
   drawing asks it every frame for every man near enough to see his pack sag and bounce on its straps (kit-draw.ts) */
const KEPT_PACK=new WeakMap();
S.outfitPackKg=function(u     ,sim      ){
 let k=KEPT_PACK.get(u);
 if(k&&sigSame(k,u))return k.kg;
 if(!k)KEPT_PACK.set(u,k={kg:0});
 const items       =[];tally(u,sim||null,items);let p=0;for(const it of items)if(it.place==='pack')p+=it.kg;
 k.kg=p;sigStamp(k,u);
 return p;
};
/* (Marching order 7.386) what each place on him carries (kg by place), kept as the sum is: his lean under his load asks it
   for every man on his feet (loads.ts). The record is the kept one: read it, do not keep or change it */
const KEPT_PLACES=new WeakMap();
S.outfitPlacesKg=function(u     ,sim      ){
 let k=KEPT_PLACES.get(u);
 if(k&&sigSame(k,u))return k.places;
 if(!k)KEPT_PLACES.set(u,k={places:null});
 const items       =[];tally(u,sim||null,items);const pl     ={};for(const it of items)pl[it.place]=(pl[it.place]||0)+it.kg;
 k.places=pl;sigStamp(k,u);
 return pl;
};
/* the standard man's geometry: issue clothes, his carrier, his pack and a battle belt (tests; the hands' own table is the
   standard man's: piece three moves it onto these) */
S.outfitStd=function(pack          ){
 const B=S.bodySizeModel,b=B&&B.standard;if(!b||!S.trunkOf)return null;
 const T=S.trunkOf(b,'issue',true,{mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
 const L=S.limbsOf?S.limbsOf(b,'issue',{thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0}):null;
 return S.outfitGeom(T,.47,pack===false?null:{w:.25,out:.17},'battle',L?L.hips:.17);
};

/* ==== PIECE THREE (Using it 7.233): HIS OWN PLACES, FOR HIS HANDS ==========================================================

   His hands were timed to the standard man's places (hands.ts HM.sites, kit.ts's additions moved onto the standard man's
   carrier) while the drawing put his hand where his own outfit has each thing (piece one). The two disagreed by up to 28 cm
   on every man: the battle timed his tourniquet high on his left strap where his outfit hangs it on his right, his handset
   17 cm above its clip, his knife 18 cm above its sheath, an engineer's spade at his hip where it rides 28 cm higher on his
   pack's side. Here the battle asks his own outfit, as the drawing does: each place worked out on his own trunk, carrier,
   belt and pack, and put into the hands' frame.

   THE HANDS' FRAME. hands.ts times a reach on the standard man standing (m forward, to his left and up from the ground: his
   pelvis joint 0.95 m up, his chest joint 1.42) and stretches its length by his own arm (manOf's k). His places are in his
   own trunk's frame from his pelvis joint (f forward, l to his left, u up his spine, his trunk tl long from pelvis joint to
   chest joint). So a place goes into the hands' frame brought to the standard man's trunk, s = 0.47 / tl:
       P = [ f s,  l s,  0.95 + u s ]
   and the arm's k gives it his own size back. On the standard man s = 1 and his places are the table's to 6 mm where the table
   already had them on his carrier (his magazines). His trunk's length is the drawing's (ragdoll.ts livingPoseTrunk: the
   standard figure's 0.47 m stretched by his height, and by how much of his height is his legs).

   WHAT IS HIS OWN TO REACH. A hand reaches what is on his front, his sides, his straps and his belt all the way round him.
   Behind him it gets only so far up his back (Apley's scratch test: a man's fingertips up his spine to his shoulder blades'
   foot; over a loaded back panel, about half way up his trunk, EST: OM.reach.behind), so a pouch on his back panel whose
   mouth is higher than that (his radio's, his charges' with no pack) is not his to open: a mate gets it out for him, or he
   takes his carrier off. His pack is shut on his back: what is in it or on its face (the radio and the charges with a pack,
   the magazines more than his pouches hold, a medic's bag) is not his to get at while it is on: a mate, or the pack off.
   What hangs on its side (an engineer's spade) is his own: his hand goes back past his hip to it, by feel.

   THE CONTRACT (piece three)
     OM.hands                        his hands by his own places (false: the standard man's table, as before)
     S.outfitGeomOf(u, sim) -> G     his places' geometry for the battle, kept while his body, carrier, pack and belt are
                                     what they were; null for a man in no army's kit
     S.outfitSites(u, sim) -> table  {sites: {name: [x, y, z] in the hands' frame}, own: {name: bool}, s, G, paths}: what
                                     hands.ts times his reaches by, and the ways round him it has worked out (paths); null:
                                     the standard man's
     S.outfitReach(u, sim, site)     'own' | 'mate' (on his back panel) | 'pack' (in or on his pack); null: not placed */
OM.hands=true;
OM.reach={behind:.5};   // a share of his trunk's length: as high up his back as a hand behind him gets a pouch's mouth (EST)
OM.std={tl:.47,pelvis:.95};
/* his own to reach, by what it hangs on and how high (above) */
function ownOf(G     ,sp     ,p     ){
 if(!sp)return true;
 if(sp.m==='pack')return sp.at==='sideR';
 /* (A mate's hands 7.251) its mouth: across its top, or for a thing opened down its side (sp.side), at its middle */
 if(sp.m==='back')return p.u+(p.zc||0)+(sp.side?0:(p.h||0))<=OM.reach.behind*G.tl;
 return true;
}
/* his trunk's length, pelvis joint to chest joint, as the drawing poses him standing (to the centimetre, as it keeps it) */
function trunkLen(sim     ,u     ){
 const B=sim&&sim.poseBuild?sim.poseBuild(u):null;if(!B)return OM.std.tl;
 const hs=B.h||1,ls=B.leg||1,ts=(1.75-.93*ls)/(1.75-.93);
 return Math.round(OM.std.tl*ts*hs*100)/100;
}
const GEOS=new WeakMap();
const trunk0=()=>({mid:[0,0],side:[0,0],spread:0,front:0,back:0,seat:0,vest:null,vestKeep:null});
const limbs0=()=>({thigh:[0,0],shin:[0,0],upper:[0,0],fore:[0,0],foreBare:[0,0],neck:0,hips:0});
S.outfitGeomOf=function(u     ,sim      ){
 if(!OM.on||!u||u.vehicle||u.zombie||u.mech)return null;
 const belt=S.beltOf(u,sim||null);if(!belt)return null;
 const b=sim&&sim.bodyOf?sim.bodyOf(u):S.bodySizeModel&&S.bodySizeModel.standard||null;
 const cw=S.carrierWorn?S.carrierWorn(u,sim||null,b):null,pk=S.packOn?S.packOn(u):null,pw=pk?pk.w:0,po=pk?pk.out:0;
 const tm=!!(S.trunkModel&&S.trunkModel.on),dm=!!(S.dressedModel&&S.dressedModel.on);
 let k=GEOS.get(u);
 if(k&&k.b===b&&k.cw===cw&&k.pw===pw&&k.po===po&&k.belt===belt&&k.tm===tm&&k.dm===dm)return k.G;
 const tl=k&&k.b===b?k.tl:trunkLen(sim,u),T=S.trunkOf(b,'issue',cw||false,trunk0()),L=S.limbsOf?S.limbsOf(b,'issue',limbs0()):null;
 const G=S.outfitGeom(T,tl,pk?{w:pw,out:po}:null,belt,L?L.hips:.17);
 GEOS.set(u,k={b,cw,pw,po,belt,tm,dm,tl,G,table:null});
 return G;
};
/* the places a hand is timed to (kit.ts S.kitOf's sites that his outfit places) */
const PLACED=['magPouch0','magPouch1','magPouch2','magPouch3','magPouch4','magPouch5','grenadeL','grenadeR','sheath','tq','handset',
 'radio','pack','etool','ifak','canteen','pouchBelt','dump','flareBelt','aidBag'];
S.outfitSites=function(u     ,sim      ){
 if(!OM.on||!OM.hands)return null;
 const G=S.outfitGeomOf(u,sim);if(!G)return null;
 const k=GEOS.get(u);if(k.table&&k.table.G===G)return k.table;
 const s=OM.std.tl/G.tl,sites     ={},own     ={},named     ={};
 for(const n of PLACED){
  const p=S.outfitAt(G,n,null,0);if(!p)continue;
  /* where the drawing's hand goes to it (kit-draw.ts siteOn): its place; a thing hung from its clip, its middle under it */
  const u0=p.top?p.u-(p.h+p.zc):p.u;
  sites[n]=[p.f*s,p.l*s,OM.std.pelvis+u0*s];own[n]=p.own!==false;
  /* the same as the figures name a site ([joint, forward, left, up] from his pelvis joint, hands.ts HM.sites's form): the
     drawn arm (ragdoll.ts handsHold) and first person's (pov-control.ts) put his hand there on their own figure */
  named[n]=['pelvis',p.f*s,p.l*s,u0*s];
 }
 OM.stats.tables=(OM.stats.tables||0)+1;
 return k.table={sites,own,named,s,G,paths:new Map()};
};
/* (Using it 7.233) WHO WEARS A DUMP POUCH: a soldier with a belt (an issue item, EST, as his canteen is), not a man of the
   police (their duty belt has none). OM.dump false: nobody (and so every empty falls, as before). How many empty rifle
   magazines it takes: dumpCap (EST: a roll-up dump pouch holds five or six). And OM.packMags: a magazine in his pack is in
   his pack (kit-use.ts), not in a pouch to be reached for */
OM.dump=true;OM.dumpCap=5;OM.packMags=true;
S.dumpOf=function(u     ,sim      ){
 if(!OM.on||!OM.dump||!u||u.police||u.vehicle||u.zombie)return false;
 return !!S.beltOf(u,sim||null);
};
/* (A mate's hands 7.251) kind: what is asked for where the site holds more than one kind (his pack's site: a charge, or a
   medic's bag); none, the site's own */
S.outfitReach=function(u     ,sim     ,site        ,kind         ){
 const G=S.outfitGeomOf(u,sim);if(!G)return null;
 const p=S.outfitAt(G,site,kind||null,0);if(!p)return null;
 if(p.own!==false)return 'own';
 const sp=specOf(G,site,kind||SITE_KIND[site]||(/^magPouch/.test(site)?'mag':null));
 return sp&&sp.m==='pack'?'pack':'mate';
};
})();
