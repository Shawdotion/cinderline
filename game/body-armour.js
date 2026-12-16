/* GENERATED from src/body-armour.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Factions 4.3 — what the plates do.

   Every man on both sides has been drawn in a plate carrier since Field Kit 3.1, and not one round in the game
   ever met a plate. A rifle round in the chest was a rifle round in the chest whatever he was wearing. That is
   the single biggest thing between how men are hit in this game and how they are hit now: in the last twenty
   years' wars armour, with the medicine behind it, moved the ratio of wounded to killed from about three to one
   towards ten to one.

   Three layers, each with the share of hits it is in the way of and a rating in joules at its face:

     THE HELMET   about half of all hits to the head — the face, below the rim, is the rest. Rated against
                  fragments and pistol rounds; a rifle round goes through most helmets. Stopped, a round still
                  rings his head: stunned for a second or a few, and close to the rating a concussion.
     THE PLATES   front and back, over the heart and lungs: the larger part of a hit to the chest from in front
                  or behind and a little of one to the belly, and from the side only where there is a side plate.
                  Rated by the army that issued them — against intermediate rifle rounds, full-power ones, armour-
                  piercing ones. A round under the rating is stopped and he is winded, put down, and a few times in
                  ten, near the rating, hurt behind it: a bruise, a cracked rib. A round over it goes through,
                  slowed.
     THE VEST     the soft armour round the rest of the torso: fragments, pistol rounds, buckshot. It is most of
                  what armour does under shellfire, which is where most wounds come from.

   Which way a round came is read off its line against the way he is facing: square on to his front or his back
   it can meet a plate, across him it can meet only a side plate. What was struck — the region — is the body's
   own (ballistics.js); this decides only whether something was in the way of it, and what it did.

   The ratings are energies at the face, not the test standards' language, and the coverage shares are chosen to
   be plausible, not measured. `S.settings.bodyArmour='off'` takes all of it away. */
(function(){
'use strict';
const {Simulation:S,clamp}=CinderSim,P=S.prototype;

const ARM     ={
 square:.35,               // |cos| of the round's line against his front above which it is "from the front or the back"
 babt:.55,                 // share of a plate's rating above which a stopped round hurts behind it
 babtSeverity:[.05,.18],   // ...a contusion to a cracked rib
 concussAt:.6,             // share of a helmet's rating above which a stopped round concusses
 concussSeverity:[.03,.1],
 loss:{plate:.65,soft:.5,helmet:.5},   // share of its rating a defeated layer still takes off the round
 flinch:{plate:.55,soft:.35,helmet:.8},// suppression from a round stopped on him
 winded:[.4,1.4],          // seconds he cannot fire after a round on his plate
 stun:[.8,3.5],            // seconds stunned by a round stopped on his helmet
 softGate:500              // m/s above which a bullet goes through soft armour (Living 1; precinct kits notes §4, EST)
};
S.bodyArmourModel=ARM;

/* (Carriers 7.179) WHAT IS ON HIS TRUNK, AS THINGS.

   The record above says which layers he has and what each stops; nothing said what they are or where they sit. Every man
   was drawn in a plate carrier whatever it said (Side on 7.176: plates and a cummerbund on all but a few), so a man whose
   army had no plates for him wore the same full carrier as a man with plates and side plates, and weighed the same. Here
   his carrier is a thing, made from the record, and what needs its shape reads it: the drawing (carrier-mesh.ts near to,
   kit.ts S.trunkOf's round parts farther off), the clearance and his seat (S.trunkOf), and his load (locomotion.ts).

   THE CARRIER (u.armour.carrier): 'plate', a plate carrier, its pockets holding what the record holds (the plates in or
   not, the soft inserts in or not); 'softvest', a soft vest, for a man with soft armour whose army issues no plates to
   most of its men; false, taken off (arming.ts, cold.ts). P.issueKit writes it (factions.ts): an army that issues plates
   to ISSUE of its men or more puts every man it arms in a plate carrier, plates or none, as an army short of plates does.
   A record without it (written before 7.179, or by a mode) is read by what is in it: plates are in a plate carrier, soft
   armour alone is a soft vest unless his army issues carriers, and nothing is no carrier. A man no armour model has ever
   touched (u.armour undefined: a test bench, a scene built by hand) wears the standard issue, plates in, as he was drawn.

   THE PLATES, front and back: the SAPI and ESAPI sizes (S 8.75 by 11.75 in, M 9.5 by 12.5, L 10.25 by 13.25, XL 11 by 14),
   the one that fits his torso (the largest whose height is within TORSO of his stature, less GAP: its top at the notch of
   his breastbone, its foot two fingers over his navel), their top corners cut away for the stock (the shooter's cut), curved
   across on a radius of 0.28 m (2.7 cm deep across a medium). What a plate is made of follows from what it stops (his
   army's rating, J at its face): ceramic on a backer at the top, polyethylene below it, coated steel at the bottom, each
   its own thickness and weight (a medium's, scaled by area to his size). Side plates (6 by 8 in, in the cummerbund's
   pockets) in an army whose plates were given a share of a round from the side of SIDE.at or more (that share was the
   old dice: here it is read as whether the army issues them). EST throughout: makers' figures as remembered.

   THE STACK, out from his chest: the soft insert (if in), the plate (if in), the carrier's two faces. With its plates in a
   carrier stands 3.5 cm off him (Side on's figure); with the soft inserts alone 1.3; empty, half a centimetre, and its front
   hangs on him as cloth does (carrier-mesh.ts). The cummerbund is 1.5 cm with its soft armour, 0.6 without, and a side
   plate's 2 more where one is. `S.carrierModel.on` false: every man as Side on had him. */
const CARRIER     ={
 on:true,
 sizes:{S:[.222,.298],M:[.241,.318],L:[.260,.337],XL:[.279,.356]},   // m across, m tall
 order:['S','M','L','XL'],
 torso:.212,gap:.045,       // the plate that fits: the largest no taller than .212 of his stature less 4.5 cm
 cut:[.055,.065],           // m: the shooter's cut, in from each top corner along the top and down the side (EST, by eye)
 R:.28,                     // m: the plates' curve across their width (flat up and down: a single-curve plate)
 edge:[.0045,.021],         // m: the pocket's binding round the plate, each side and each end (the panel Side on drew: .25 by .36)
 kinds:[{at:3800,kind:'ceramic',t:.022,kg:2.5},{at:2700,kind:'pe',t:.023,kg:1.5},{at:0,kind:'steel',t:.012,kg:3.7}],
 side:{w:.152,h:.203,t:.02,kg:1.1,at:.3},
 soft:{t:.008,kg:.6},       // a soft insert behind each plate (aramid, NIJ IIIA)
 cumber:{t:.015,bare:.006,kg:.4},
 shell:{t:.005,kg:1},       // the carrier itself: two faces of nylon and their webbing, the straps, the cummerbund's frame
 vest:{t:.012,kg:2.4},      // a soft vest: aramid front, back and sides
 helmet:{kg:1.4},
 issue:.5                   // an army's plate wear from which every man it arms wears a plate carrier
};
S.carrierModel=CARRIER;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('carrierModel'))L.push('carrierModel');}
const armyKit=(u     ,sim     )=>{const F=sim&&sim.kitFactionOf?sim.kitFactionOf(u):u&&u.faction&&S.factions?S.factions[u.faction]:null;return F&&F.kit||null;};
const issuesCarriers=(K     )=>!!(K&&K.plate&&(K.plate.wear??1)>=CARRIER.issue);
/* what he wears on his trunk by what his armour holds and what his army issues (P.issueKit writes it; an old record is read
   by it): 'plate', 'softvest' or null */
S.carrierKindFor=function(A     ,K     ){
 if(!A)return null;
 if(A.plate||issuesCarriers(K))return'plate';
 return A.soft?'softvest':null;
};
S.plateSizeFor=function(b     ){
 const H=b&&b.stature>0?b.stature:1.75,want=CARRIER.torso*H-CARRIER.gap;let best='S';
 for(const k of CARRIER.order)if(CARRIER.sizes[k][1]<=want+1e-9)best=k;
 return best;
};
const plateOf=(limit     )=>{for(const k of CARRIER.kinds)if((limit||0)>=k.at)return k;return CARRIER.kinds[CARRIER.kinds.length-1];};
function describe(kind     ,A     ,size     ){
 const C=CARRIER,S0=C.sizes[size]||C.sizes.M,area=S0[0]*S0[1]/(C.sizes.M[0]*C.sizes.M[1]);
 if(kind==='softvest'){const t=C.vest.t+C.shell.t;
  return{kind,key:'v'+size,plates:null,side:false,soft:true,size,w:0,h:0,front:t,back:t,cumber:t,kg:C.vest.kg};}
 const pl=A&&A.plate||null,pk=pl?plateOf(pl.limit):null,soft=!!(A&&A.soft),side=!!(pl&&(pl.side||0)>=C.side.at);
 const stack=(soft?C.soft.t:0)+(pk?pk.t:0)+C.shell.t;
 return{kind,key:'p'+(pk?pk.kind:'-')+(soft?'s':'')+(side?'d':'')+size,
  plates:pk?{kind:pk.kind,t:pk.t,w:S0[0],h:S0[1],R:C.R,cut:C.cut,kg:pk.kg*area}:null,side,soft,size,
  w:S0[0]+2*C.edge[0],h:S0[1]+2*C.edge[1],front:stack,back:stack,cumber:(soft?C.cumber.t:C.cumber.bare)+(side?C.side.t:0),
  kg:C.shell.kg+(pk?2*pk.kg*area:0)+(side?2*C.side.kg:0)+(soft?2*C.soft.kg+C.cumber.kg:0)};
}
const STD     ={d:null};
/* the standard man's issue: his plates in (a medium pair of ceramic), his soft inserts in, no side plates */
S.carrierStd=function(){return STD.d||(STD.d=describe('plate',{plate:{limit:4200,side:0},soft:{}},'M'));};
/* HIS CARRIER: {kind, key, plates {kind, t, w, h, R, cut, kg} or null, side, soft, size, w, h (the panels), front, back
   (how far each face stands off him), cumber, kg}, or null. sim (for his army and his body) and b (his body) are optional:
   without them his body is the one the battle last gave him (u.physique). Kept on him while his record and his body are
   the same. */
S.carrierOf=function(u     ,sim      ,b      ){
 if(!u)return null;
 const A=u.armour;
 if(A===undefined)return CARRIER.on?S.carrierStd():null;
 const body=b||(sim&&sim.bodyOf?sim.bodyOf(u):u.physique)||null;
 const c=u._carrierC,pl=A&&A.plate||null,so=A&&A.soft||null,cr=A?A.carrier:null;
 if(c&&c.A===A&&c.pl===pl&&c.so===so&&c.cr===cr&&c.b===body&&c.on===CARRIER.on)return c.d;
 let d=null;
 if(CARRIER.on&&A&&cr!==false){
  /* a record without its carrier (written by a mode, or before 7.179) read by what is in it: plates in a plate carrier, soft
     armour alone in a plate carrier where his army issues them and a soft vest where it does not, nothing in none (the
     1944 landing's men, a crewman's helmet alone). Only P.issueKit puts an empty carrier on a man, and says so. */
  const kind=cr==='plate'||cr==='softvest'?cr:A.plate||A.soft?S.carrierKindFor(A,armyKit(u,sim)):null;
  if(kind)d=describe(kind,A,S.plateSizeFor(body));
 }
 u._carrierC={A,pl,so,cr,b:body,on:CARRIER.on,d};
 return d;
};
/* what his armour weighs, kg: his carrier and what is in it, and his helmet */
S.armourKg=function(u     ,sim      ){
 /* the carrier he has on (kit.ts S.carrierWorn: a crewman in his crew's kit wears none, whatever his army issues) */
 const w=S.carrierWorn?S.carrierWorn(u,sim,null,true):S.carrierOf(u,sim),d=w===true?S.carrierStd():w,A=u&&u.armour;
 return(d?d.kg:0)+(A&&A.helmet?S.helmetKg(u,sim):0);
};
/* (Helmets 7.265) what his helmet weighs, kg: the shell of his size, its cover and what is fixed to it (helmets.ts S.helmetOf),
   or the old 1.4 for a helmet the record does not describe (a crewman's, the model off) */
S.helmetKg=function(u     ,sim      ){
 const HD=S.helmetModel&&S.helmetModel.on===true&&S.helmetOf?S.helmetOf(u,sim):null;
 return HD?HD.kg:CARRIER.helmet.kg;
};

/* (Carriers 7.179) WHERE A ROUND MEETS HIS CARRIER. Whether a round met a plate had been a share of the hits from in front (a
   plate's `front`, `side` and `belly`, chosen to be plausible: Factions 4.3) drawn on the battle's dice. The battle knows where
   a round came into him (ballistics.js: the face of his chest's or his belly's box it went in through, wounds.js), and his
   carrier is a thing, its plates where they are (S.carrierOf; carrier-mesh.ts draws the same). So the round meets what is
   there. Through his front or his back: inside a plate's outline (its own size, its shooter's cut) the plate; inside the
   pocket round it the soft insert; beside the panel, in the cummerbund's band, the cummerbund's soft armour. Through his side:
   a side plate where there is one, else the cummerbund. Down through his shoulders: nothing (a plate is edge on to it). His
   belly's box is under his plates and under a soft vest's foot (his belt): nothing. A man lying is on his front: his back
   plate is up. The heights are the standard man's (from the drawing: AT) scaled by his stature as his boxes are; a plate is
   its own size in metres. A fragment (explosions.js) is put through the middle of the patch it found, so where on that
   patch it strikes is drawn here, evenly over the face it came at (a burst's fragments spread over what he shows it), and
   so for a hit handed in with no point on him (a seat, a cockpit): the face by how much of each the round's line sees. */
const AT     ={
 /* the standard man standing, m over his chest box's floor (0.96 m; the box 0.55 tall): a plate's top at the notch of his
    breastbone; a plate pocket's foot and top; the cummerbund's band; a side plate's middle; a soft vest from his belt to its
    top in front and behind, and under his arm */
 plateTop:.448,pocket:[.110,.469],cumber:[.130,.341],sideMid:.235,vest:[.04,.469,.371],onFace:.93,
 stats:{point:0,drawn:0,plate:0,soft:0,none:0}
};
ARM.at=AT;
function layerAt(sim     ,u     ,p     ,region     ,CD     ,A     ,along     ,square     ){
 if(!CD||region!=='chest'){AT.stats.none++;return null;}
 /* a fragment is worked out against him as he stood when the burst went off (explosions.ts post): the blast may have put
    him down before it reached him */
 const live=u.posture,post=p.kind==='fragment'&&p.post?p.post:live;
 if(post!==live)u.posture=post;
 let V     =null;try{V=sim.bodyVolumes?sim.bodyVolumes(u):null;}finally{if(post!==live)u.posture=live;}
 let box     =null;
 if(V)for(const b of V)if(b.region===region){box=b;break;}
 if(!box){AT.stats.none++;return null;}
 /* his box turned with him (wounds.ts S.turnedBodyModel); square to the map with it off, when only his facing says which
    way is his front, and a point on it is not read */
 const ang=+u.angle||0,TB=S.turnedBodyModel,turned=!TB||TB.on===true,c=turned&&box.yc!=null?box.yc:Math.cos(ang),s=turned&&box.ys!=null?box.ys:Math.sin(ang);
 const hw=box.w/2,hd=box.d/2,hh=box.h/2,lying=post==='prone';
 /* the point in his box's frame: forward, to his left, up from the box's middle; the face it is on */
 let f=0,l=0,z=0,face='';
 if(turned&&p.kind!=='fragment'&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)){
  const dx=p.x-box.x,dy=p.y-box.y;f=dx*c+dy*s;l=-dx*s+dy*c;z=p.z-box.z-hh;
  const ef=Math.abs(f)/hw,el=Math.abs(l)/hd,ez=Math.abs(z)/hh,m=Math.max(ef,el,ez);
  if(m>=AT.onFace&&m<1.5){face=m===ef?(f>0?'F':'B'):m===el?(l>0?'L':'R'):(z>0?'T':'D');AT.stats.point++;}
 }
 if(!face){
  /* drawn: the face by how much of each the round's line sees (its area across the line), then a point evenly on it; a hit
     with no line at all (a seat's, inseat.ts) by how much of him each face is */
  const vx=p.vx||0,vy=p.vy||0,vz=p.vz||0,line=vx*vx+vy*vy+vz*vz>0,df=line?vx*c+vy*s:1,dl=line?-vx*s+vy*c:1,dv=line?vz:1;
  const wF=hd*hh*Math.abs(df),wL=hw*hh*Math.abs(dl),wT=hw*hd*Math.abs(dv),r=sim.random()*(wF+wL+wT||1);
  const g=line?0:sim.random()<.5?1:-1;
  if(wF+wL+wT<=0)face=square?(along>0?'F':'B'):'L';
  else if(!line)face=r<wF?(g>0?'F':'B'):r<wF+wL?(g>0?'L':'R'):(g>0?'T':'D');
  else face=r<wF?(df<0?'F':'B'):r<wF+wL?(dl<0?'L':'R'):(vz<0?'T':'D');
  const a=sim.random()*2-1,b=sim.random()*2-1;
  if(face==='F'||face==='B'){f=face==='F'?hw:-hw;l=a*hd;z=b*hh;}
  else if(face==='L'||face==='R'){l=face==='L'?hd:-hd;f=a*hw;z=b*hh;}
  else{z=face==='T'?hh:-hh;f=a*hw;l=b*hd;}
  AT.stats.drawn++;
 }
 /* on him: the face as his front, back or side, and where on it in the standing man's metres (x across it, y up from the
    chest box's floor). Lying, the box runs along him (forward is to his head) and he is face down. */
 const B=sim.bodyBox?sim.bodyBox(u):null,k=B&&B.z>0?B.z:1,toY=(t     )=>(t+1)/2*.55*k;
 let on='',x=0,y=0;
 if(!lying){
  if(face==='F'||face==='B'){on=face==='F'?'front':'back';x=l;y=toY(z/hh);}
  else if(face==='L'||face==='R'){on='side';x=f;y=toY(z/hh);}
 }else{
  if(face==='D'||face==='T'){on=face==='D'?'front':'back';x=l;y=toY(f/hw);}
  else if(face==='L'||face==='R'){on='side';x=z;y=toY(f/hw);}
 }
 let layer=null;
 if(on&&CD.kind==='softvest'){const v=AT.vest;if(y>=v[0]*k&&y<=(on==='side'?v[2]:v[1])*k)layer='soft';}
 else if(on==='front'||on==='back'){
  const pl=CD.plates,cb=AT.cumber;
  /* the plate's outline: its own size, its top at his notch, the shooter's cut off its top corners; the pocket round it */
  const top=AT.plateTop*k,ph=pl?pl.h:(CD.h||.36)-2*CARRIER.edge[1],pw=pl?pl.w:(CD.w||.25)-2*CARRIER.edge[0],cut=pl?pl.cut:CARRIER.cut;
  const half=(yy     )=>{const c0=top-cut[1];return yy>c0?pw/2-cut[0]*(yy-c0)/cut[1]:pw/2;};
  const inPlate=y>=top-ph&&y<=top&&Math.abs(x)<=half(Math.min(y,top));
  const inPocket=!inPlate&&y>=top-ph-CARRIER.edge[1]&&y<=top+CARRIER.edge[1]&&Math.abs(x)<=half(Math.min(y,top))+CARRIER.edge[0];
  if(inPlate)layer=pl?'plate':CD.soft?'soft':null;
  else if(inPocket)layer=CD.soft?'soft':null;
  else if(CD.soft&&y>=cb[0]*k&&y<=cb[1]*k&&Math.abs(x)>(CD.w||.25)/2)layer='soft';
 }else if(on==='side'){
  const sp=CARRIER.side,cb=AT.cumber;
  if(CD.side&&Math.abs(x)<=sp.w/2&&Math.abs(y-AT.sideMid*k)<=sp.h/2)layer='plate';
  else if(CD.soft&&y>=cb[0]*k&&y<=cb[1]*k)layer='soft';
 }
 AT.stats[layer||'none']++;
 return layer;
}

/* (Helmets 7.265) WHERE A ROUND MEETS HIS HELMET. The battle knows the face of his head's box a round went in through and the
   point (ballistics.js); his helmet is a shell cut along its rim (helmets.ts). The point is taken into his head's frame: round
   him by the way his head is turned (u.head, else his facing), along him from his chin to his helmet's crown by its height in
   the box; lying, the box runs along him and his crown is its front, his face its underside. The round meets the shell where
   that point is over the rim at its azimuth: from in front, the upper part of his head over his brow; from the side, over
   the cut (a high-cut leaves his ears and temples open, a full cut and a steel pot cover them); from behind, all but the
   nape under a short skirt. A hit handed in with no point (a fragment, a seat) is put on the face of the box the line sees
   most of, evenly, as the carrier's are. */
const HT     ={chin:-.122,stats:{point:0,drawn:0,helmet:0,open:0}};
ARM.helmetAt=HT;
function helmetAt(sim     ,u     ,p     ,HD     ){
 let V     =null;try{V=sim.bodyVolumes?sim.bodyVolumes(u):null;}catch(e){V=null;}
 let box     =null;if(V)for(const b of V)if(b.region==='brain'){box=b;break;}
 const HMo=S.helmetModel;
 if(!box||!HMo){HT.stats.open++;return false;}
 const lying=u.posture==='prone',hw=box.w/2,hd=box.d/2,hh=box.h/2;
 const ang=+u.angle||0,c=box.yc!=null?box.yc:Math.cos(ang),s=box.ys!=null?box.ys:Math.sin(ang);
 /* the point in the box's frame (forward along him, to his left, up from its middle) */
 let f=0,l=0,z=0,got=false;
 if(p.kind!=='fragment'&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)){
  const dx=p.x-box.x,dy=p.y-box.y;f=dx*c+dy*s;l=-dx*s+dy*c;z=p.z-box.z-hh;
  const m=Math.max(Math.abs(f)/hw,Math.abs(l)/hd,Math.abs(z)/hh);
  if(m>=.9&&m<1.5){got=true;HT.stats.point++;}
 }
 if(!got){
  const vx=p.vx||0,vy=p.vy||0,vz=p.vz||0,df=vx*c+vy*s,dl=-vx*s+vy*c;
  const wF=hd*hh*Math.abs(df),wL=hw*hh*Math.abs(dl),wT=hw*hd*Math.abs(vz),r=sim.random()*(wF+wL+wT||1),a=sim.random()*2-1,b=sim.random()*2-1;
  if(wF+wL+wT<=0||r<wF){f=df<0?hw:-hw;l=a*hd;z=b*hh;}
  else if(r<wF+wL){l=dl<0?hd:-hd;f=a*hw;z=b*hh;}
  else{z=vz<0?hh:-hh;f=a*hw;l=b*hd;}
  HT.stats.drawn++;
 }
 /* into his head's frame: his head turned from his body by u.head; height from his chin to the crown of his helmet */
 const G=HMo.shellOf(HD.type,HD.k);
 let xh,yh,zh;
 if(!lying){
  const hy=u.head!=null?u.head:u.facing!=null?u.facing:ang,tw=hy-ang,ct=Math.cos(tw),st=Math.sin(tw);
  xh=f*ct+l*st;yh=-f*st+l*ct;zh=HT.chin+(z+hh)/(2*hh)*(G.top-HT.chin);
 }else{
  /* lying on his front: the box's front is his crown, its underside his face */
  zh=HT.chin+(f+hw)/(2*hw)*(G.top-HT.chin);xh=-z;yh=l;
 }
 /* (On his head 7.379) the shell where it sits on him now (headgear.ts: knocked askew, pushed over his eyes): the point into
    its own frame before the rim is read; where the round struck, kept for the push it gives the shell */
 HT.last=[xh,yh,zh];
 const st=u.headSeat;
 if(st&&!st.off&&(st.p||st.r||st.y)&&S.headSeatUnturn){const q=S.headSeatUnturn([xh,yh,zh],st.p||0,st.r||0,st.y||0);xh=q[0];yh=q[1];zh=q[2];}
 const phi=Math.atan2(yh,xh);
 const on=zh>=G.rim(Math.atan2(Math.sin(phi)*G.ay,Math.cos(phi)*G.ax-G.cx));
 HT.stats[on?'helmet':'open']++;
 return on;
}
S.helmetLayerAt=helmetAt;
S.carrierLayerAt=layerAt;

const baseHit=P.applyProjectileHit;
P.applyProjectileHit=function(u     ,p     ){
 if(!u||!p||u.dead)return baseHit.call(this,u,p);
 /* A round already stopped by somebody's armour goes no further, into him or the man behind. */
 if(p.stoppedBy)return;
 const A=u.armour;
 /* Not on an exercise or a drill: the depot trains in soft order, a marking round is a hit whatever he wears and the
    umpire says so, and a round into a target on the range is a hit on the target. */
 if(!A||u.vehicle||u.zombie||p.kind==='rocket'||p.training||u.drillTarget||this.drill||this.exercise||
    S.settings&&S.settings.bodyArmour==='off')return baseHit.call(this,u,p);
 /* (Carriers 7.179) a fragment the burst has already counted (explosions.ts lets only `counted` ones wound: those it put
    through his patches; the others are the same fragments seen in the air) meets nothing here either */
 if(p.kind==='fragment'&&!p.counted)return baseHit.call(this,u,p);
 const region=this.hitRegion(u,p);
 const E=Math.max(0,p.energy||0);
 /* The way it came, against the way he faces. */
 const a=u.facing??u.angle??0,v=Math.hypot(p.vx||0,p.vy||0)||1;
 const along=-((p.vx||0)*CinderDMath.cos(a)+(p.vy||0)*CinderDMath.sin(a))/v;
 const square=Math.abs(along)>ARM.square;
 let layer=null;
 if(region==='brain'){
  /* (Helmets 7.265) where the round struck his head against the helmet he has on (helmets.ts): over its rim, through the
     shell; under it, his face, his ears under a high cut, the nape of his neck under a short skirt. The share (cover) only
     where the record does not describe his helmet */
  const HD=A.helmet&&S.helmetModel&&S.helmetModel.on===true&&S.helmetOf?S.helmetOf(u,this):null;
  /* (On his head 7.379) hanging at his throat by its strap (headgear.ts), it guards nothing */
  if(HD&&u.headSeat&&u.headSeat.off)layer=null;
  else if(HD)layer=helmetAt(this,u,p,HD)?'helmet':null;
  else if(A.helmet&&this.random()<A.helmet.cover)layer='helmet';
 }else if(region==='chest'||region==='abdomen'){
  /* (Carriers 7.179) where the round came into him, against what the carrier he has on covers there (layerAt, above: kit.ts
     S.carrierWorn, the one the drawing draws; a prisoner, a crewman in his crew's kit or a man being armed has none on) */
  const CW=CARRIER.on?S.carrierWorn?S.carrierWorn(u,this,null,true):S.carrierOf(u,this):undefined,CD=CW===true?S.carrierStd():CW;
  if(CD!==undefined)layer=layerAt(this,u,p,region,CD,A,along,square);
  else{
   const pl=A.plate;
   const plate=pl?(region==='chest'?(square?pl.front:pl.side||0):(square?pl.belly:0)):0;
   const x=this.random();
   if(x<plate)layer='plate';
   else if(A.soft&&x<plate+(1-plate)*A.soft.cover)layer='soft';
  }
 }
 if(!layer)return baseHit.call(this,u,p);
 /* A plasma bolt burns through a layer rather than pushing on it: it meets a share of the rating (machines-arms.js). */
 const PZ=p.plasma?S.plasmaModel:null,rating=PZ&&PZ.on===true?A[layer].limit*PZ.vsPlate:A[layer].limit;
 /* Living 1 (S.kitFixModel.armourGate): soft armour is rated against handgun rounds, and a pointed rifle round at
    rifle speed goes through any of it, whatever its energy says: a IIIA vest is tested at 1,483 J with a .44 at
    436 m/s, and a spent 5.56 under that is still a rifle bullet. Above ARM.softGate m/s a bullet (not a fragment, which
    the vest is made against) defeats the soft layer. */
 const K=S.kitFixModel;
 const gated=layer==='soft'&&K&&K.on&&K.armourGate&&p.kind!=='fragment'&&Math.hypot(p.vx||0,p.vy||0,p.vz||0)>ARM.softGate;
 /* (On his head 7.379) the shell takes the round's push where it struck (headgear.ts): all of it stopped, a share going through */
 if(layer==='helmet'&&S.helmetStruck)S.helmetStruck(this,u,p,HT.last,E<=rating&&!gated);
 if(E<=rating&&!gated){
  this.armourStopped(u,p,region,layer,E,rating);
  p.stoppedBy=layer;p.energy=1e-6;p.vx*=1e-4;p.vy*=1e-4;p.vz*=1e-4;p.life=0;
  return;
 }
 /* Through, and slower for it. Energy and speed are kept in step: ballistics.js reads one from the other. */
 const was=E||1;
 p.energy=Math.max(1,E-rating*ARM.loss[layer]);
 const k=Math.sqrt(p.energy/was);p.vx*=k;p.vy*=k;p.vz*=k;
 p.hitRegion=region;
 u.armourDefeated=(u.armourDefeated||0)+1;
 (u.armourLog??=[]).push({t:Math.round(this.time*10)/10,layer,region,energy:Math.round(E),through:true,from:p.owner??null});
 if(u.armourLog.length>8)u.armourLog.shift();
 return baseHit.call(this,u,p);
};

/* A round his armour stopped. He knows about it. */
P.armourStopped=function(u     ,p     ,region     ,layer     ,E     ,rating     ){
 u.armourStops=(u.armourStops||0)+1;
 (u.armourLog??=[]).push({t:Math.round(this.time*10)/10,layer,region,energy:Math.round(E),through:false,from:p.owner??null});
 if(u.armourLog.length>8)u.armourLog.shift();
 u.suppression=clamp((u.suppression||0)+ARM.flinch[layer],0,1);
 const r=()=>this.random();
 if(layer==='helmet'){
  const k=clamp(E/rating,.2,1);
  u.stunUntil=Math.max(u.stunUntil||0,this.time+ARM.stun[0]+(ARM.stun[1]-ARM.stun[0])*k*r());
  u.reactionUntil=Math.max(u.reactionUntil||0,this.time+.6+k);
  if(E>rating*ARM.concussAt)this.addWound(u,'brain',ARM.concussSeverity[0]+(ARM.concussSeverity[1]-ARM.concussSeverity[0])*r(),'helmet struck',Math.round(E*.05),p.owner);
 }else if(layer==='plate'){
  u.reactionUntil=Math.max(u.reactionUntil||0,this.time+ARM.winded[0]+(ARM.winded[1]-ARM.winded[0])*r());
  if(E>rating*ARM.babt&&r()<.6)this.addWound(u,region,ARM.babtSeverity[0]+(ARM.babtSeverity[1]-ARM.babtSeverity[0])*r(),'behind armour',Math.round(E*.03),p.owner);
  else if((this.postureWant?this.postureWant(u):u.posture)!=='prone'&&r()<.35){u.posture='prone';u.path=[];}
 }else{
  u.reactionUntil=Math.max(u.reactionUntil||0,this.time+.3);
 }
 if(!u.dead&&u.alive&&!(u.armourStops>1))u.intent=layer==='helmet'?'Hit on the helmet: dazed':layer==='plate'?'Hit on the plate: winded, still fighting':'Fragment in the vest';
 this.stats.armourStops=(this.stats.armourStops||0)+1;
 if(layer==='plate'&&(!this._plateSaid||this.time-this._plateSaid>75)){
  this._plateSaid=this.time;
  const name=this.ensurePerson?.(u)?.name||'A soldier';
  this.log?.('ARMOUR',name+' was hit on his plate and is still in the fight.');
 }
};

/* What a man had on, and what it did, for the soldier card and the field after the fight. */
P.armourSummary=function(u     ){
 const A=u&&u.armour;if(!A)return null;
 const out=[];
 if(A.plate)out.push('plates rated to '+A.plate.limit+' J'+(A.plate.side?' with side plates':''));
 if(A.soft)out.push('soft armour');
 if(A.helmet)out.push('a helmet');
 return{kit:out,stopped:u.armourStops||0,through:u.armourDefeated||0,log:(u.armourLog||[]).slice()};
};
})();
