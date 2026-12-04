/* GENERATED from src/mate-hands.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* A mate's hands 7.251 (the outfit, piece four): WHAT A MAN CANNOT REACH ON HIMSELF, A MATE GETS FOR HIM.

   Using it 7.233 gave every place on a man a rule (outfit.ts S.outfitReach) and left two of the rules with no act behind
   them: 'mate', a pouch on his back panel higher than a hand behind him gets to (his charges with no pack, his radio), and
   'pack', anything in or on his pack while it is on his back (the magazines more than his pouches hold, his charges, a
   medic's bag on its face). A man got into his own pack only by taking it off; the rest nobody got at all: a breacher's
   charge went onto the door from nowhere, and a medic's care came out of his own aid kit on his belt.

   - THE ACT: two men and an act each, made as a pass is (hands.ts 'pass': the giver's plan first, the taker's waiting on
     it). The mate ('mateGet') lets his rifle go onto its sling, for the buckles want both hands; reaches to the place on
     the other man, opens it (a pack's lid, a pouch's flap), feels in it, takes the thing out and puts it into the man's
     hand at his side; shuts it, and takes his rifle up again. The man ('mateTake') keeps his firing hand on his gun and his
     eyes on his sector; his support hand comes off for each thing and puts it where it goes (a pouch), or keeps it (a
     charge for a door). Both stand still for it. Every reach is timed by the man who makes it: his own by hands.ts motor;
     the mate's into the other man by motorTo, placeIn below bringing the place, worked out on that man's own outfit, size
     and stance, into the mate's own frame.
   - WHO: a mate of his section beside him, free (his hands free; not treating, dragging or carrying; no errand of his own;
     not mounted, not lying), nothing of the enemy in sight, a quiet so far as long as the act (kit-use.ts's lull: the
     launcher's rule), not too frightened for fine work (the dump pouch's rule), and who knows the drill (kit-use.ts's
     training). The nearest such; at the same distance, the lower id. One a few steps off comes over first. No die.
   - THREE USES. His magazines out of his pack with it on his back (kit-use.ts's top-up: the mate's way when one is free and
     it is the quicker); a door's charge out of where it rides before it goes on the door (breach.ts: his pack or his back
     panel, by a mate in the stack, or his own hands with his pack off); and a medic's care drawing on his bag (kit.ts's
     care: off his back panel by his own hand, or on his pack's face: his pack off beside the casualty and the bag opened
     there, his pack's own 1.1 s being quicker than any mate kneeling to it).
   S.mateHandsModel.on false: none of it (his own top-up, a charge put on the door as it comes, a medic's care from his
   aid kit, as before). EST unless a source is named. */
(function(){
'use strict';
const CS=(globalThis       ).CinderSim,S=CS&&CS.Simulation;
if(!S)return;
const P=S.prototype,HM=S.handlingModel,KM=S.kitModel,OM=S.outfitModel,KU=S.kitUseModel;
if(!HM||!HM.registerAct||!KM||!OM||!KU)return;
const DM=(globalThis       ).CinderDMath||Math;

const MH     =S.mateHandsModel={on:true,
 near:1.6,        // m: a mate this close (trunk to trunk) is beside him (kit.ts KM.pass 1.5: two men handing magazines across)
 come:4,          // m: one this far off comes over first (a few steps)
 work:.5,         // m: he stands this far behind the place he works at (EST: a forearm and a hand)
 reach:.75,       // m: the farthest out from his trunk's line a hand goes for fine work without a step (EST: a 0.77 m arm, the trunk's lean making up the shoulder's angle)
 open:{pack:.8,pouch:.2,bag:.6},     // s: a pack's lid (kit-use.ts KU.open), a pouch's flap (HM.kit.flap), a bag's zip (EST)
 close:{pack:1,pouch:.2,bag:.5},
 feel:.4,         // s: his hand among what is in it, for the thing (kit-use.ts KU.feel)
 deep:{pack:.18,pouch:.06,bag:.12},  // m: how far down into it his hand goes (EST: half a pack's depth under its lid)
 wait:8,          // s: the most a man waits for a mate coming over, or for one at all (EST)
 hip:{stand:1,crouch:.82,kneel:.6},  // his pelvis joint's height in his stance, a share of standing (EST)
 stats:{pairs:0,topUps:0,mags:0,charges:0,chargeOwn:0,come:0,lapsed:0,broken:0,dropped:0,bags:0,bagOwn:0,bagOff:0,bagLying:0,picked:0}};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('mateHandsModel'))L.push('mateHandsModel');}
const on=()=>MH.on===true&&KU.on===true&&KM.on===true&&HM.on===true;
const WAYPK=()=>S.doorWayModel&&S.doorWayModel.pack||[1.1,1.4];   // a pack off and on (doorway.ts's own)
const nameOf=(sim     ,u     )=>sim.ensurePerson&&sim.ensurePerson(u)&&sim.ensurePerson(u).name||u.squad||'A man';
const trainingOf=(sim     ,u     )=>{const p=sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.training!=null?Math.max(0,Math.min(1,+p.training)):.5;};
const quietOf=(sim     ,u     )=>S.kitUseQuiet?S.kitUseQuiet(sim,u):sim.time-Math.max(u._lastSeenAt??-1e9,u.shotAtAt??-1e9,u.nearMissAt??-1e9);
const chargeKg=()=>OM.kg&&OM.kg.charge||.7;
/* what the battle keeps for this file: pairs coming together, charges in a man's hand (on the battle, not on him) */
function rec(sim     ){return sim._mateHands||(sim._mateHands={pending:new Map(),held:new Map(),since:new Map(),lapsed:new Map()});}

/* ---- where a place on one man is, for another man's hand -------------------------------------------------------------
   His places are in his own trunk's frame from his pelvis joint (outfit.ts S.outfitAt: f forward, l to his left, u up his
   spine, in metres on him); a site of the hands' table (hands.ts S.handsSites: his hand at his side) is on the standard man
   and is brought to his size by his trunk's scale (s = 0.47 / tl, the hands' own). Turned with him, set on his stance, it is
   a point in the world; the mate turns to face it, and it goes into his own hands' frame as hands.ts times every reach:
       P = [ d s', 0, 0.95 + (z - z0') s' ]
   d its distance from his trunk's line along the ground, z - z0' its height over his own pelvis joint, s' his own scale. */
const yawOf=(u     )=>u.angle!=null?u.angle:(u.facing||0);
const groundOf=(sim     ,u     )=>sim.heightAt?sim.heightAt(u.x,u.y)||0:0;
function scaleOf(sim     ,u     ){const G=S.outfitGeomOf?S.outfitGeomOf(u,sim):null,tl=G?G.tl:OM.std.tl;return{G,tl,s:OM.std.tl/tl};}
const hipOf=(u     ,kneel          )=>kneel?MH.hip.kneel:MH.hip[u.posture]||MH.hip.stand;
function worldOf(sim     ,v     ,site        ,kind     ,out     ){
 const Z=scaleOf(sim,v),a=yawOf(v),c=Math.cos(a),sn=Math.sin(a);
 let f=0,l=0,u=0;
 const p=Z.G&&S.outfitAt(Z.G,site,kind||null,0);
 if(p){f=p.f;l=p.l;u=p.top?p.u-(p.h+p.zc):p.u;}
 else{const q=S.handsSites&&S.handsSites[site];if(!q)return null;f=q[0]/Z.s;l=q[1]/Z.s;u=(q[2]-OM.std.pelvis)/Z.s;}
 /* (Right-handed 7.234) his forward is (cos a, sin a) and his left (sin a, -cos a): the battle's y runs south */
 out.x=v.x+f*c+l*sn;out.y=v.y+f*sn-l*c;out.z=groundOf(sim,v)+OM.std.pelvis/Z.s*hipOf(v)+u;
 return out;
}
/* from: where the mate will stand (the spot he is coming to), else where he is */
function placeIn(sim     ,g     ,v     ,site        ,kind     ,from      ){
 const W=worldOf(sim,v,site,kind,{x:0,y:0,z:0});if(!W)return null;
 const gx=from?from.x:g.x,gy=from?from.y:g.y,gz=sim.heightAt?sim.heightAt(gx,gy)||0:0;
 const Z=scaleOf(sim,g),d=Math.hypot(W.x-gx,W.y-gy),z0=gz+OM.std.pelvis/Z.s*hipOf(g);
 return{P:[d*Z.s,0,OM.std.pelvis+(W.z-z0)*Z.s],W,d,s:Z.s,yaw:DM.atan2(W.y-gy,W.x-gx)};
}
S.mateHandsPlaceIn=placeIn;

/* ---- what is got, and where it rides (outfit.ts) ------------------------------------------------------------------------
   site and kind: his outfit's place; box: what is opened to get at it, by where it is (in his pack, a pouch on his back
   panel, a bag on his pack's face); then: where it goes in his hands (a pouch, held for a door) */
const WHAT     ={
 mags:{site:'pack',kind:'charge',item:'mag',then:'pouch'},
 charge:{site:'pack',kind:'charge',item:'charge',then:'hold'}};
function boxOf(sim     ,v     ,w     ){
 const r=S.outfitReach?S.outfitReach(v,sim,w.site,w.kind):null;
 return r==='pack'?'pack':r==='mate'?'pouch':null;
}

/* ---- the mate's act: to the place on the other man, open it, out, into his hand, shut it --------------------------- */
function getPlan(sim     ,u     ,m     ,arg     ,A     ){
 const v=arg.to,w=WHAT[arg.what];if(!v||!w)return null;
 const box=arg.box||'pack',n=Math.max(1,arg.n|0),T=A.T(),steps       =[];
 const pl=placeIn(sim,u,v,w.site,w.kind,arg.at),meet=placeIn(sim,u,v,'sideL',null,arg.at);if(!pl||!meet)return null;
 const P0=pl.P,Pin=[P0[0],P0[1],P0[2]-MH.deep[box]*pl.s];
 const name='body:'+v.id+':'+w.site,hand='body:'+v.id+':handL';
 /* his rifle onto its sling: a lid's two buckles want both hands */
 const [r0,l0,gun]=A.lead(u,m,steps),g=[gun,gun];
 const aR=A.motorTo(m,r0,P0,T.latch),aL=A.motorTo(m,l0==='side'?'sideL':l0,P0,T.latch),a=aR.T>=aL.T?aR:aL;
 steps.push(A.kstep('reach',a.T,[r0,name],[l0,name],g,{look:true}));
 steps.push(A.kstep('open',MH.open[box]+HM.grasp+a.n*HM.correct,[name,name],[name,name],g,{look:true,n:a.n,e:a.e}));
 for(let i=0;i<n;i++){
  const d=A.motorTo(m,P0,Pin,HM.tol.pouch),gv=A.motorTo(m,Pin,meet.P);
  const item=w.item==='mag'?{kind:'mag',n:arg.rounds||0,weaponId:v.weaponId||null}:{kind:w.item,n:1,kg:chargeKg(),weaponId:null};
  steps.push(A.kstep('feel',MH.feel+d.T,[name,name],[name,name],g,{look:true}));
  steps.push(A.kstep('out',HM.grasp+d.n*HM.correct,[name,name],[name,name],g,{look:true,n:d.n,e:d.e,item,fx:'mateOut',i}));
  steps.push(A.kstep('give',gv.T,[name,hand],[name,name],g,{item,fx:'mateGive',i}));
  if(i<n-1)steps.push(A.kstep('back',A.motorTo(m,meet.P,P0).T,[hand,name],[name,name],g,{look:true}));
 }
 steps.push(A.kstep('close',A.motorTo(m,meet.P,P0).T+MH.close[box],[hand,name],[name,name],g,{look:true}));
 steps.push(A.kstep('away',aR.T,[name,'side'],[name,'side'],g));
 A.mount(m,steps,'side',gun);
 return steps;
}
/* ---- the man's act: his support hand off his gun to his side for each thing, and on to where it goes ------------------
   arg.ends: when each thing reaches his hand in the mate's act (its 'give' steps' ends), as 'pass' times its taker */
function takePlan(sim     ,u     ,m     ,arg     ,A     ){
 const g=arg.from,ends=arg.ends||[],w=WHAT[arg.what];if(!g||!ends.length||!w)return null;
 const H=A.held(u),gun=H.long==='hand'?'hold':H.long,K=A.K(),steps       =[];
 const sc=m.kit*(m.one?HM.oneHand:1)*(m.prone?HM.prone:1),meet='body:'+g.id+':handR';
 let l='grip',c=A.rt(m);
 for(let i=0;i<ends.length;i++){
  const item=w.item==='mag'?{kind:'mag',n:arg.rounds||0,weaponId:u.weaponId||null}:{kind:w.item,n:1,kg:chargeKg(),weaponId:null};
  const a=A.motor(m,l,'sideL'),take=a.T+HM.grasp,wait=Math.max(0,ends[i]-c-take*sc);
  if(wait>0){steps.push(A.kstep('wait',wait,['grip','grip'],[l,l],[gun,gun],{body:true}));c+=wait;}
  steps.push(A.kstep('take',take,['grip','grip'],[l,meet],[gun,gun],{item}));c+=take*sc;
  if(w.then==='pouch'){
   const dst='magPouch'+Math.max(0,Math.min(5,(arg.own|0)+i)),b=A.motor(m,'sideL',dst,HM.tol.pouch),Ts=b.T+K.flap+b.n*HM.correct;
   steps.push(A.kstep('stow',Ts,['grip','grip'],[meet,dst],[gun,gun],{look:b.n>0,n:b.n,e:b.e,nh:'L',item,fx:'mateStow',i}));c+=Ts*sc;l=dst;
  }else{
   /* a charge: held before him for the door */
   const b=A.motor(m,'sideL','compress');
   steps.push(A.kstep('hold',b.T,['grip','grip'],[meet,'compress'],[gun,gun],{item,fx:'mateHold',i}));c+=b.T*sc;l='compress';
  }
 }
 /* he stands for it until his mate has the lid shut (arg.shut: the end of the mate's 'close'), not walking off with it open */
 const w2=Math.max(0,(arg.shut||0)-c);
 if(w2>0)steps.push(A.kstep('wait',w2,['grip','grip'],[l,l],[gun,gun],{body:true}));
 if(w.then==='pouch')steps.push(A.kstep('back',A.motor(m,l,'grip').T,['grip','grip'],[l,'grip'],[gun,gun]));
 return steps;
}
/* ---- his own hands, his pack off: a charge out of it (knelt; the pack on again after) -------------------------------- */
function chargePlan(sim     ,u     ,m     ,arg     ,A     ){
 const W=WAYPK(),T=A.T(),steps       =[],item={kind:'charge',n:1,kg:chargeKg(),weaponId:null};
 const [r0,,gun]=A.lead(u,m,steps),g=[gun,gun];
 steps.push(A.kstep('kneel',A.bodyT(u,m,'kneel'),[r0,r0],['side','side'],g,{body:true,stoop0:0,stoop:1}));
 steps.push(A.kstep('packOff',W[0],[r0,r0],['side','side'],g,{body:true,stoop0:1,stoop:1,fx:'downPack'}));
 const a=A.motor2(m,r0,'ground',T.ground);
 steps.push(A.kstep('open',a.T+KU.open,[r0,'ground'],['side','ground'],g,{look:true,stoop0:1,stoop:1}));
 steps.push(A.kstep('feel',KU.feel+HM.grasp+a.n*HM.correct,['ground','ground'],['ground','ground'],g,{look:true,n:a.n,e:a.e,stoop0:1,stoop:1}));
 steps.push(A.kstep('out',A.motor2(m,'ground','compress').T,['ground','compress'],['ground','ground'],g,{look:true,item,stoop0:1,stoop:1,fx:'chargeOwn'}));
 steps.push(A.kstep('close',KU.close,['compress','compress'],['ground','ground'],g,{look:true,item,stoop0:1,stoop:1}));
 steps.push(A.kstep('packOn',W[1],['compress','compress'],['ground','side'],g,{body:true,item,stoop0:1,stoop:1,fx:'upPack'}));
 steps.push(A.kstep('rise',A.bodyT(u,m,'rise'),['compress','compress'],['side','side'],g,{body:true,item,stoop0:1,stoop:0}));
 return steps;
}
/* ---- a medic's care from his bag: reached where it is (arg.how), and onto the wound -----------------------------------
   'own': on his back panel with no pack, low enough for a hand behind him (outfit.ts); 'off': on his pack's face, the pack
   off his back and down beside the casualty first; 'lying': his pack already down beside him */
function bagPlan(sim     ,u     ,m     ,arg     ,A     ){
 const T=A.T(),steps       =[],how=arg.how||'own',pid=arg.patient;
 const to=pid!=null?'body:'+pid+':compress':'low',item={kind:'ifak',n:1};
 const [r0,,gun]=A.lead(u,m,steps),g=[gun,gun],sp=pid!=null||how!=='own'?1:0;
 if(sp)steps.push(A.kstep('kneel',A.bodyT(u,m,'kneel'),[r0,r0],['side','side'],g,{body:true,stoop0:0,stoop:1}));
 if(how==='own'){
  const a=A.motor(m,r0,'aidBag',HM.tol.pouch);
  steps.push(A.kstep('reach',a.T,[r0,'aidBag'],['side','side'],g,{stoop0:sp,stoop:sp}));
  steps.push(A.kstep('open',MH.open.bag+HM.grasp+a.n*HM.correct,['aidBag','aidBag'],['side','side'],g,{n:a.n,e:a.e,stoop0:sp,stoop:sp}));
  steps.push(A.kstep('out',MH.feel+HM.grasp,['aidBag','aidBag'],['side','side'],g,{item,stoop0:sp,stoop:sp,fx:'out'}));
  steps.push(A.kstep('place',A.motor2(m,'aidBag',to).T,['aidBag',to],['side',to],g,{look:true,item,stoop0:sp,stoop:sp,fx:'aid'}));
  return steps;
 }
 if(how==='off')steps.push(A.kstep('packOff',WAYPK()[0],[r0,r0],['side','side'],g,{body:true,stoop0:1,stoop:1,fx:'downBag'}));
 const a=A.motor2(m,r0,'ground',T.ground);
 steps.push(A.kstep('reach',a.T,[r0,'ground'],['side','ground'],g,{look:true,stoop0:1,stoop:1}));
 steps.push(A.kstep('open',MH.open.bag+HM.grasp+a.n*HM.correct,['ground','ground'],['ground','ground'],g,{look:true,n:a.n,e:a.e,stoop0:1,stoop:1}));
 steps.push(A.kstep('out',MH.feel+HM.grasp,['ground','ground'],['ground','ground'],g,{look:true,item,stoop0:1,stoop:1,fx:'out'}));
 steps.push(A.kstep('place',A.motor2(m,'ground',to).T,['ground',to],['ground',to],g,{look:true,item,stoop0:1,stoop:1,fx:'aid'}));
 return steps;
}
HM.registerAct('mateGet',getPlan,'Getting it out of his mate\'s kit',{still:true});
HM.registerAct('mateTake',takePlan,'His mate getting it out for him',{still:true});
HM.registerAct('chargeOut',chargePlan,'Getting a charge out of his pack');
HM.registerAct('bag',bagPlan,'Into his medic\'s bag');
const MATE_ACTS     ={mateGet:1,mateTake:1,chargeOut:1,bag:1};

/* ---- who: a mate of his section beside him, free for it ---------------------------------------------------------------- */
function free(sim     ,g     ,T        ){
 if(!g.alive||g.incapacitated||g.vehicle||g.zombie||g.manual||g.possessed||g.mounted!=null||g.pw||g.hands)return false;
 if(g.treating!=null||g.dragging!=null||g.carryingFor!=null||g.draggedBy!=null||g.errand||g.posture==='prone')return false;
 if((g.downUntil||0)>sim.time||g.melee&&g.melee.grappledBy!=null||g.seen&&g.seen.length)return false;
 if(trainingOf(sim,g)<KU.drill)return false;
 const DP=S.dumpDrillModel,mm=HM.api.manOf(sim,g);if(mm&&mm.fear>=(DP?DP.fear:.5))return false;
 return !(T>0)||quietOf(sim,g)>=T;
}
/* the nearest free mate within reach of coming over (pool: the men to choose from, else his section) */
function mateOf(sim     ,u     ,T        ,pool        ){
 const L=pool||(sim.sectionMembers?sim.sectionMembers(u.squad):sim.units);
 /* a mate who did not get to him a moment ago (his way there blocked, taken by something else) is not asked again at once */
 const no=rec(sim).lapsed.get(u.id),noG=no&&sim.time<no.until?no.g:null;
 let best     =null,bd=Infinity;
 for(const g of L){
  if(!g||g===u||g.team!==u.team||(!pool&&g.squad!==u.squad)||g.id===noG)continue;
  const d=Math.hypot(g.x-u.x,g.y-u.y);if(d>MH.come)continue;
  if(!free(sim,g,T))continue;
  if(d<bd-1e-9||Math.abs(d-bd)<=1e-9&&best&&g.id<best.id){best=g;bd=d;}
 }
 return best;
}
/* the two acts' plans, without starting them: their times, the giver's hand-overs (ends); at: the spot he will work from */
function pairPlan(sim     ,g     ,v     ,spec     ,at      ){
 const garg     ={to:v,what:spec.what,box:spec.box,n:spec.n,rounds:spec.rounds,at:at||null};
 const gs=sim.handsPlan(g,'mateGet',garg);if(!gs)return null;
 let c=0,shut=0;const ends          =[];for(const s of gs){c+=s.T;if(s.fx==='mateGive')ends.push(c);if(s.ph==='close')shut=c;}
 const varg     ={from:g,ends,shut,what:spec.what,own:spec.own,rounds:spec.rounds};
 const vs=sim.handsPlan(v,'mateTake',varg);if(!vs)return null;
 let cv=0;for(const s of vs)cv+=s.T;
 return{garg,varg,Tg:c,Tv:cv,T:Math.max(c,cv)};
}
/* his place within the mate's reach where the mate stands (no step), or the spot he comes to */
function within(sim     ,g     ,v     ,spec     ){const w=WHAT[spec.what],pl=placeIn(sim,g,v,w.site,w.kind);return!!pl&&pl.d<=MH.reach;}
/* the mate's way, all of it: the pair's time from where he will work (where he is, or the spot), and his walk there */
function mateWay(sim     ,g     ,v     ,spec     ){
 const inR=within(sim,g,v,spec),at=inR?null:spotFor(sim,v,spec);if(!inR&&!at)return null;
 const pp=pairPlan(sim,g,v,spec,at);if(!pp)return null;
 return{pp,T:pp.T+(at?Math.hypot(g.x-at.x,g.y-at.y)/(HM.walk||1.4):0)};
}
function spotFor(sim     ,v     ,spec     ){
 const w=WHAT[spec.what],W=worldOf(sim,v,w.site,w.kind,{x:0,y:0,z:0});if(!W)return null;
 const a=yawOf(v),c=Math.cos(a),s=Math.sin(a);
 /* behind the place (it is on his back) and a little to his support side, where the mate's right hand comes to it */
 const p={x:W.x-c*MH.work+s*.12,y:W.y-s*MH.work-c*.12};
 /* the spot itself where its ground is open (ai-section.ts standable keeps to the metre grid: half a metre behind a pack is
    finer than that), else the nearest place a man can stand */
 if(sim.blocked&&!sim.blocked(Math.round(p.x),Math.round(p.y),.32))return p;
 return sim.standable?sim.standable(p):p;
}
function startPair(sim     ,g     ,v     ,spec     ){
 if(g.hands||v.hands)return 0;
 const pp=pairPlan(sim,g,v,spec);if(!pp)return 0;
 const pr     ={g:g.id,v:v.id,what:spec.what,n:pp.varg.ends.length,out:0,given:0,stowed:0,broken:false,why:spec.why||null,at:sim.time};
 pp.garg.pair=pr;pp.varg.pair=pr;
 const Tg=sim.handsStart(g,'mateGet',pp.garg);if(!(Tg>0))return 0;
 const Tv=sim.handsStart(v,'mateTake',pp.varg);if(!(Tv>0)){pr.broken=true;sim.handsAbort(g);return 0;}
 g.path=[];v.path=[];
 const w=WHAT[spec.what],pl=placeIn(sim,g,v,w.site,w.kind);
 if(pl){g._turnTo=pl.yaw;g._turnUntil=g.hands.T1;}
 g.intent=spec.what==='charge'?'Getting '+nameOf(sim,v)+'\'s charge out':'Getting '+nameOf(sim,v)+'\'s magazines out of his pack';
 v.intent=spec.what==='charge'?nameOf(sim,g)+' getting his charge out':nameOf(sim,g)+' getting his magazines out';
 /* the words over each are the act's own, and go when it is done (hands.ts actIntentModel) */
 g.hands.said=g.intent;v.hands.said=v.intent;
 MH.stats.pairs++;
 if(sim.log)sim.log('KIT',nameOf(sim,g)+' gets '+(spec.what==='charge'?'the charge out of ':spec.n+' magazine'+(spec.n>1?'s':'')+' out of ')+nameOf(sim,v)+'\'s '+(spec.box==='pouch'?'pouch':'pack')+' for him');
 return Math.max(Tg,Tv);
}
/* now if the mate is within reach of the place; else he comes over, and the act starts when he is there (the step frame) */
function startOrCome(sim     ,g     ,v     ,spec     ){
 if(within(sim,g,v,spec))return startPair(sim,g,v,spec)>0?'started':null;
 /* a man not under the battle's own commanders (the player's) walks only where he is told: only one at hand helps */
 if(sim.aiControls&&!sim.aiControls(g))return null;
 const at=spotFor(sim,v,spec);if(!at)return null;
 g.commitUntil=0;g.path=sim.pathTo?sim.pathTo(g,at):[];
 if(!(g.path&&g.path.length)&&Math.hypot(g.x-at.x,g.y-at.y)>.4)return null;
 const why=spec.what==='charge'?'Coming to get '+nameOf(sim,v)+'\'s charge out':'Coming to get '+nameOf(sim,v)+'\'s magazines out';
 g.errand={until:sim.time+MH.wait,at,why,stay:true,posture:null};g.intent=why;
 v.path=[];
 rec(sim).pending.set(v.id,{g:g.id,spec,until:sim.time+MH.wait});
 MH.stats.come++;
 return 'coming';
}
/* the pairs coming together, on the step frame: started when the mate is there, given up when either is taken by something
   else or the wait is over */
function pending(sim     ){
 const R=rec(sim);if(!R.pending.size)return;
 for(const [vid,q] of R.pending){
  const v=sim.unitById(vid),g=sim.unitById(q.g);
  /* either taken by something else on the way (his hands at another act, an enemy in sight, another errand), or gone */
  const gone=!v||!g||!v.alive||!g.alive||v.incapacitated||g.incapacitated||v.hands||g.hands||
   (g.seen&&g.seen.length)||!(g.errand&&g.errand.why&&/^Coming to get/.test(g.errand.why));
  if(gone||sim.time>q.until){
   R.pending.delete(vid);
   if(g&&g.errand&&g.errand.why&&/^Coming to get/.test(g.errand.why))g.errand=null;
   R.lapsed.set(vid,{g:q.g,until:sim.time+2*MH.wait});
   MH.stats.lapsed++;
   continue;
  }
  if(within(sim,g,v,q.spec)){
   R.pending.delete(vid);g.errand=null;
   if(!startPair(sim,g,v,q.spec))MH.stats.lapsed++;
  }
 }
}
S.mateHandsPending=(sim     ,u     )=>rec(sim).pending.has(u.id);

/* ---- the step ends: out of the pack, into his hand, into his pouch or held ---------------------------------------------- */
const baseStepEnd=P.kitStepEnd;
P.kitStepEnd=function(u     ,h     ,s     ){
 if(!MATE_ACTS[h.act])return baseStepEnd?baseStepEnd.apply(this,arguments):undefined;
 const a=h.arg||{},pr=a.pair;
 switch(s.fx){
  case 'mateOut':if(pr&&!pr.broken)pr.out++;return;
  case 'mateGive':if(pr&&!pr.broken)pr.given++;return;
  case 'mateStow':{
   /* the fullest magazine in his pack is the one in his hand now, into the pouch */
   if(!pr||pr.broken||!(pr.given>pr.stowed))return;
   const L=u.activeSlot==='secondary'&&u.primaryWeapon?u.primaryWeapon.magazines:u.magazines;let best     =null;
   if(L)for(const q of L)if(q&&q.inPack&&q.rounds>0&&(!best||q.rounds>best.rounds))best=q;
   pr.stowed++;
   if(best){best.inPack=false;MH.stats.mags++;KU.stats.topMags++;h.moved=(h.moved||0)+1;}
   return;
  }
  case 'mateHold':{
   if(!pr||pr.broken||!(pr.given>pr.stowed))return;
   pr.stowed++;
   if((u.charges|0)>0){u.charges--;rec(this).held.set(u.id,{kind:'charge',at:this.time});MH.stats.charges++;}
   return;
  }
  case 'chargeOwn':
   if((u.charges|0)>0){u.charges--;rec(this).held.set(u.id,{kind:'charge',at:this.time});MH.stats.chargeOwn++;}
   return;
  case 'downPack':if(S.kitUsePackDown)S.kitUsePackDown(this,u,'charge');return;
  case 'upPack':if(S.kitUsePackUp)S.kitUsePackUp(this,u);return;
  case 'downBag':if(S.kitUsePackDown)S.kitUsePackDown(this,u,'aid');return;
 }
 /* 'out' and 'aid' are kit.ts's (the kit out of its place; the care's own count) */
 if(baseStepEnd)baseStepEnd.apply(this,arguments);
};
const baseDone=P.kitDone;
P.kitDone=function(u     ,h     ){
 if(!MATE_ACTS[h.act])return baseDone?baseDone.apply(this,arguments):undefined;
 if(h.act==='mateTake'&&h.moved){
  MH.stats.topUps++;KU.stats.topUps++;
  const a=h.arg||{};if(this.log)this.log('KIT',nameOf(this,u)+' tops up his pouches from his pack, '+nameOf(this,a.from)+' getting them out ('+h.moved+' magazines)');
 }
};
/* Cut short (a fall, a man on him, death): the other man's act ends too, and what was out of the pack and not yet where it
   was going falls between them (magazines on the ground with their rounds, kit.ts; a charge lost in the dirt) */
const baseAbort=P.kitAbort;
P.kitAbort=function(u     ,h     ){
 if(!MATE_ACTS[h.act])return baseAbort?baseAbort.apply(this,arguments):undefined;
 const pr=(h.arg||{}).pair;
 if(pr&&!pr.broken){
  pr.broken=true;MH.stats.broken++;
  const v=this.unitById(pr.v),g=this.unitById(pr.g),k=Math.max(0,pr.out-pr.stowed);
  if(v&&k>0){
   if(pr.what==='mags'){
    const L=v.activeSlot==='secondary'&&v.primaryWeapon?v.primaryWeapon.magazines:v.magazines;
    for(let j=0;j<k&&L;j++){let bi=-1;for(let i=0;i<L.length;i++)if(L[i]&&L[i].inPack&&L[i].rounds>0&&(bi<0||L[i].rounds>L[bi].rounds))bi=i;
     if(bi<0)break;const q=L.splice(bi,1)[0];if(this.kitDropFumbled)this.kitDropFumbled(v,q.rounds);MH.stats.dropped++;}
    if(this.syncReserve)this.syncReserve(v);
   }else if((v.charges|0)>0){v.charges=Math.max(0,(v.charges|0)-k);MH.stats.dropped+=k;}
  }
  const other=u===g?v:g;
  if(other&&other.hands&&other.hands.arg&&other.hands.arg.pair===pr)this.handsAbort(other);
 }
 if(baseAbort)baseAbort.apply(this,arguments);
};

/* ==== USE ONE: topping up with his pack on his back (kit-use.ts's look calls this before his own top-up) ==================
   The mate's way when a mate is free and it is the quicker: the pair's time (and his walk over) against his own top-up,
   his pack off and on. Both men in the lull for it, as long as it takes. Returns true when a mate is on it. */
S.mateTopUp=function(sim     ,u     ,arg     ,quiet        ,dry         ){
 if(!on()||!u||u.posture==='prone'||!(arg&&arg.n>0&&arg.off))return false;
 if(rec(sim).pending.has(u.id))return true;
 const Tself=sim.handsPlanT(u,'topUp',arg);
 const spec     ={what:'mags',box:'pack',n:arg.n,own:arg.own,rounds:arg.rounds,why:'topUp'};
 /* first the nearest free mate at all (his own quiet aside), then whether this way is the quicker and both have the time */
 const g=mateOf(sim,u,0);if(!g)return false;
 const way=mateWay(sim,g,u,spec);if(!way)return false;
 const T=way.T;
 if(!(T<Tself))return false;
 const need=dry?KU.urgent:T;
 if(quiet<need||quietOf(sim,g)<need)return false;
 const r=startOrCome(sim,g,u,spec);
 return !!r;
};

/* ==== USE TWO: a door's charge out of where it rides (breach.ts; operations.ts's wall) ==================================
   'held': in his hand (or the model is off: as before, it goes on as it comes); 'busy': on its way out; 'none': he cannot
   get one (none left; on his back panel and no mate in the wait). mates: the men to choose from (a stack), else his section. */
const heldOf=(sim     ,u     )=>rec(sim).held.get(u.id)||null;
P.chargeHeld=function(u     ){return on()&&!!heldOf(this,u);};
P.chargeOut=function(u     ,mates        ){
 if(!on())return'held';
 const R=rec(this);
 if(R.held.has(u.id)){R.since.delete(u.id);return'held';}
 if(u.hands&&MATE_ACTS[u.hands.act])return'busy';
 if(R.pending.has(u.id))return'busy';
 if(!((u.charges|0)>0)){R.since.delete(u.id);return'none';}
 if(!R.since.has(u.id))R.since.set(u.id,this.time);
 if(u.hands)return'busy';
 const w=WHAT.charge,box=boxOf(this,u,w);
 /* on his front or side, his own: in his hand as he goes (none of his outfit's places for a charge is, today) */
 if(!box){R.held.set(u.id,{kind:'charge',at:this.time});u.charges--;MH.stats.chargeOwn++;R.since.delete(u.id);return'held';}
 const pool=mates?mates.filter((v     )=>v&&v!==u):null;
 const g=mateOf(this,u,0,pool||undefined);
 const spec     ={what:'charge',box,n:1,why:'charge'};
 /* a mate when there is one and it is the quicker; his own pack off when it is his pack; else he waits for one */
 if(g){
  const way=mateWay(this,g,u,spec);
  const Tself=box==='pack'?this.handsPlanT(u,'chargeOut',{}):Infinity;
  if(way&&way.T<Tself&&startOrCome(this,g,u,spec))return'busy';
 }
 if(box==='pack'&&this.handsStart(u,'chargeOut',{})>0)return'busy';
 if(this.time-(R.since.get(u.id)||this.time)>MH.wait){R.since.delete(u.id);return'none';}
 return'busy';
};
/* the charge put on: out of his hand (with the model off, off his count as it was) */
P.chargeUsed=function(u     ){
 const R=rec(this);
 if(on()&&R.held.has(u.id)){R.held.delete(u.id);return true;}
 if((u.charges|0)>0){u.charges--;return true;}
 return false;
};
/* how many he has for a door: his count, and the one in his hand */
P.chargeCount=function(u     ){return(u.charges|0)+(on()&&heldOf(this,u)?1:0);};

/* ==== USE THREE: a medic's care from his bag (kit.ts's care calls this for his wound packing) ===========================
   Where his bag is (outfit.ts: the pack's ifak): on his back panel with no pack issued, low enough to be his own; on his
   pack's face with his pack on (his pack off beside the casualty; a mate kneeling to it would be slower than the pack's own
   1.1 s, so it is his own); his pack down beside him already. Returns the act's seconds, or 0 (not his bag: kit.ts's aid). */
function bagHow(sim     ,u     ){
 if(!S.packOf||!S.packOf(u))return S.outfitReach&&S.outfitReach(u,sim,'aidBag','ifak')==='own'?'own':null;
 if(S.packOn&&S.packOn(u))return'off';
 const at=S.kitUsePackAt?S.kitUsePackAt(sim,u):null;
 return at&&at.d!=null&&at.d<=KU.near?'lying':null;
}
P.bagCareStart=function(u     ,arg     ){
 if(!on()||!u||u.weapon!=='MEDIC')return 0;
 const how=bagHow(this,u);if(!how)return 0;
 const T=this.handsStart(u,'bag',Object.assign({},arg,{how}));
 if(T>0){MH.stats.bags++;if(how==='own')MH.stats.bagOwn++;else if(how==='off')MH.stats.bagOff++;else MH.stats.bagLying++;}
 return T;
};
/* his bag with him (a medic's care draws on it): on him, or on his pack beside him. Not a medic, or the model off: yes. */
S.medicBagWith=function(sim     ,u     ){
 if(!on()||!u||u.weapon!=='MEDIC')return true;
 if(!S.packOf||!S.packOf(u)||S.packOn&&S.packOn(u))return true;
 const at=S.kitUsePackAt?S.kitUsePackAt(sim,u):null;
 /* on his lap or at his feet aboard (Room aboard 7.165) it is with him */
 return !!(at&&(at.lap||at.d!=null&&at.d<=KU.near));
};
/* going on to another casualty with his pack down beside him: he takes it up first (his bag is on it) */
const baseCare=P.casualtyCare;
if(baseCare)P.casualtyCare=function(u     ){
 const r=baseCare.apply(this,arguments);
 if(r&&on()&&u&&u.weapon==='MEDIC'&&u.alive&&!u.hands&&u.treating==null&&u.path&&u.path.length&&u.packOff&&u.packOff.where==='ground'&&u.packOff.why==='aid'){
  const at=S.kitUsePackAt?S.kitUsePackAt(this,u):null;
  if(at&&at.d!=null&&at.d<=KU.near&&this.handsStart(u,'packUp',{n:0,off:false,on:true,own:0,rounds:0})>0)MH.stats.picked++;
 }
 return r;
};

/* ---- on the step frame -------------------------------------------------------------------------------------------- */
if((globalThis       ).CinderEngine)(globalThis       ).CinderEngine.system({
 name:'mate.hands',reads:['men.kit','men.hands','men.errand'],writes:['men.hands','men.errand','men.kit'],
 every:.25,phase:'end',
 when:(sim     )=>on()&&!!sim._mateHands&&sim._mateHands.pending.size>0,
 run(sim     ){pending(sim);}
});
S.mateHandsOf=(sim     )=>rec(sim);
S.mateHandsMate=(sim     ,u     ,T         ,pool        )=>mateOf(sim,u,T||0,pool);
S.mateHandsStart=(sim     ,g     ,v     ,spec     )=>startPair(sim,g,v,spec);
S.mateHandsPair=(sim     ,g     ,v     ,spec     )=>pairPlan(sim,g,v,spec);
S.mateHandsWay=(sim     ,g     ,v     ,spec     )=>mateWay(sim,g,v,spec);
S.mateHandsSpot=(sim     ,v     ,spec     )=>spotFor(sim,v,spec);
})();
