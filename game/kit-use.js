/* GENERATED from src/kit-use.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Using it 7.233 (the outfit, piece three): A MAN USES WHAT HE CARRIES BY WHERE IT IS ON HIM.

   The outfit's first pieces put every thing he carries where it hangs on him (Where it hangs 7.208) and weighed it all (The
   load 7.209). This piece is his hands and his section using it. Two parts of it are in the files they change: his reaches
   timed by his own places (outfit.ts S.outfitSites, hands.ts), and the empty of a magazine change kept in his dump pouch or
   let fall, by his state (hands.ts keepEmpty). This file is the rest:

   - WHERE HIS MAGAZINES ARE. His rig has as many magazine pouches as it holds (kit.ts KM.pouches, or his role's load if fewer:
     S.pouchesOf); the magazines more than that ride in his pack. A magazine is marked while it is in his pack (m.inPack), and
     only his hands take it out: a change reaches into his pouches only (ammunition.ts), and a man whose pouches are empty with
     magazines in his pack is not out of ammunition, he has to get them out. One that comes to him (a fill at the boxes, a
     mate's, a casualty's, one off the ground) goes into a free pouch, else into his pack (with no pack on him, his pocket).
   - TOPPING UP. In a lull, still, with an empty pouch and a magazine in his pack, he kneels, takes his pack off, opens it,
     moves what he has room for into his pouches one by one, closes it and puts it on again: an act of his hands, its time his
     own reaches (hands.ts) and the pack's own handling (doorway.ts's figures for a pack off and on). He does it when he
     believes he has the time: nothing of the enemy in sight and the quiet so far at least the act's own length (a quiet he
     expects to last as long again: his dump pouch's rule, the launcher's). With his gun empty and nothing in his pouches,
     as soon as nothing has come near him for a moment: he has nothing else to fire.
   - PACKS DOWN BEFORE AN ASSAULT. A leader who knows the drill calls "PACKS OFF!" in the last cover before his section goes
     in (ai-section.ts's 'assemble'); a lesser one once the assault has started; a novice never (the bayonet's own rule,
     kit.ts). Each man who hears it and knows the drill tops up from his pack while it is off, and leaves it where he knelt:
     a thing on the ground (things.ts) with what is in it. His load is lighter by all of it (outfit.ts; locomotion.ts: his
     push off the ground); what was in it (the magazines more than his pouches held, his water and food) stays with it. Once
     the fight has moved on and he has the quiet for the walk there and back, he goes back for it, tops up from it and puts
     it on. A pack a blast or a fire has taken is gone, and what was in it.
   No die anywhere: the same man in the same state does the same. S.kitUseModel.on false: none of it (and S.outfitModel.packMags
   false puts no magazine in a pack, as before). EST unless a source is named. */
(function(){
'use strict';
const CS=(globalThis       ).CinderSim,S=CS&&CS.Simulation;
if(!S)return;
const P=S.prototype,HM=S.handlingModel,KM=S.kitModel,OM=S.outfitModel,dist=CS.dist;
if(!HM||!HM.registerAct||!KM||!OM)return;

const KU     =S.kitUseModel={on:true,
 topUp:true,      // topping up from his pack in a lull
 packs:true,      // packs down before an assault, and fetched after
 every:2,         // s between one man's looks at his pouches and his pack (kit.ts KM.every)
 open:.8,         // s: a pack's lid unbuckled and thrown back (EST: two side-release buckles, kit.ts's 0.4 s a catch)
 close:1,         // s: closed and buckled again (EST)
 feel:.4,         // s: his hand feels among what is in the pack for a magazine (EST)
 urgent:2,        // s: gun empty and nothing in his pouches, he goes into his pack once nothing has come near him for this long (EST)
 lead:.35,drill:.15,callLag:[.3,2.5],recall:120,   // the call's training and lag (kit.ts's bayonet model's figures)
 near:1.8,        // m: close enough to his pack lying to take it up (a step and a reach: a man sent to it stops short of the thing)
 fetchQuiet:1,    // the quiet he wants before he goes back for it: this many times the walk there and back
 walk:1.4,        // m/s: the walk he reckons it by (hands.ts HM.walk)
 /* (Marching order 7.386) a contact with bergens on: how lately a man of the section must have been shot at or missed for it
    to be one (s), and the quiet round a man before he takes up a bergen he dropped in one (s, EST: the section has fought
    it, reorganised and looked about it) */
 contact:10,settle:90,
 stats:{settled:0,topUps:0,topMags:0,urgent:0,calls:0,refused:0,downs:0,fetches:0,ups:0,lost:0,refilled:0,contactCalls:0}};
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('kitUseModel'))L.push('kitUseModel');}
const on=()=>KU.on===true&&KM.on===true&&HM.on===true;
const clamp=(v        ,a        ,b        )=>v<a?a:v>b?b:v;
const WAYPK=()=>S.doorWayModel&&S.doorWayModel.pack||[1.1,1.4];   // the battle's own pack off and on (doorway.ts)
const magsOf=(u     )=>u.activeSlot==='secondary'&&u.primaryWeapon?u.primaryWeapon.magazines:u.magazines;
const roleOf=(u     )=>u.activeSlot==='secondary'&&u.primaryWeapon?u.primaryWeapon.weapon:u.weapon;
const trainingOf=(sim     ,u     )=>{const p=sim.ensurePerson?sim.ensurePerson(u):null;return p&&p.training!=null?clamp(+p.training,0,1):.5;};
const nameOf=(sim     ,u     )=>sim.ensurePerson&&sim.ensurePerson(u)&&sim.ensurePerson(u).name||u.squad||'A man';
const busy=(u     )=>!!(u&&u.hands&&u.hands.act!=='radio');
/* what the battle keeps of each man for this file: when he next looks, a call he has heard (on the battle, not on him) */
function recOf(sim     ,u     ){const M=sim._kitUse||(sim._kitUse=new Map());let r=M.get(u.id);if(!r){r={look:0,call:null,callFor:null};M.set(u.id,r);}return r;}

/* ---- where his magazines are ------------------------------------------------------------------------------------------ */
S.pouchesOf=function(u     ){const LD=S.ammunitionLoads||{},load=LD[roleOf(u)]||LD.RIFLE;return Math.min(KM.pouches||6,load?load.carried:6);};
/* how many are in his pouches, how many in his pack (with rounds), and room in his pouches */
function count(u     ){
 const L=magsOf(u);let pc=0,pk=0,pr=0;
 if(L)for(let i=0;i<L.length;i++){const m=L[i];if(!m)continue;if(m.inPack){if(m.rounds>0){pk++;pr=Math.max(pr,m.rounds);}}else pc++;}
 return{pc,pk,pr,room:Math.max(0,S.pouchesOf(u)-pc)};
}
/* A magazine that has come to him goes into a free pouch, else into his pack if it is on him, else his pocket; one in his pack
   stays there. With no pack issued none is in a pack. */
P.kitSettleMags=function(u     ){
 if(!on()||!OM.packMags||!u||u.vehicle||u.zombie)return;
 const L=magsOf(u);if(!L||!L.length)return;
 const issued=!!S.packOf(u),onHim=!!S.packOn(u),np=S.pouchesOf(u);let n=0;
 for(let i=0;i<L.length;i++){const m=L[i];if(!m)continue;
  if(!issued){if(m.inPack)m.inPack=false;continue;}
  if(m.inPack)continue;
  if(n<np){n++;continue;}
  if(onHim){m.inPack=true;KU.stats.settled++;}
 }
};
/* the ways a magazine comes to him: issue, a fill at the boxes, a mate's hand-across, a casualty's, one off the ground */
const baseInit=P.initAmmunition;
if(baseInit)P.initAmmunition=function(u     ){const had=!!(u&&u.magazines);const r=baseInit.apply(this,arguments);if(!had&&u&&u.magazines)this.kitSettleMags(u);return r;};
/* his own, come to him from another man: out of that man's pack or pouch, into his own pouch (or pack) */
function took(sim     ,u     ,before     ){
 const L=u&&u.magazines;if(!L)return;
 for(let i=0;i<L.length;i++){const m=L[i];if(m&&m.inPack&&!before.has(m))m.inPack=false;}
 sim.kitSettleMags(u);
}
const baseCross=P.crossLevel;
if(baseCross)P.crossLevel=function(giver     ,taker     ){
 const before=new Set(taker&&taker.magazines||[]);const r=baseCross.apply(this,arguments);
 if(r&&on())took(this,taker,before);return r;
};
const baseStrip=P.stripCasualty;
if(baseStrip)P.stripCasualty=function(taker     ){
 const before=new Set(taker&&taker.magazines||[]);const r=baseStrip.apply(this,arguments);
 if(r&&on())took(this,taker,before);return r;
};
/* before a change, his magazines where they are (a pack taken away from a man's issue after his magazines were made: the
   hall's teams leave theirs in the changing room) */
const baseReloadK=P.reloadWeapon;
if(baseReloadK)P.reloadWeapon=function(u     ){if(on()&&OM.packMags&&u&&u.magazines&&!u.vehicle)this.kitSettleMags(u);return baseReloadK.apply(this,arguments);};
/* At the boxes his kept empties go back into his pouches to be filled first (ammunition.ts fillFrom tops up what he has
   before it gives him another); what the boxes cannot fill goes back into his dump pouch */
const baseResupply=P.resupplyAt;
if(baseResupply)P.resupplyAt=function(u     ){
 const D=u&&u.dumped,stock=!!(S.stockModel&&S.stockModel.on===true);let moved     =null;
 if(on()&&stock&&D&&D.length&&u.magazines){
  const size=this.magazineSize(u);moved=[];
  for(let i=D.length-1;i>=0;i--){const m=D[i];if(m.size===size&&(m.w==null||m.w===u.weaponId)){D.splice(i,1);const q={rounds:0,size};u.magazines.push(q);moved.push(q);}}
 }
 const r=baseResupply.apply(this,arguments);
 if(moved&&moved.length){
  for(const q of moved){
   if(q.rounds>0){KU.stats.refilled++;continue;}
   const i=u.magazines.indexOf(q);if(i>=0)u.magazines.splice(i,1);(u.dumped||(u.dumped=[])).push({rounds:0,size:q.size,w:u.weaponId||null});
  }
 }
 if(on()&&u&&u.magazines)this.kitSettleMags(u);
 return r;
};

/* ---- his pack on the ground ----------------------------------------------------------------------------------------- */
/* what is in and on his pack, by the outfit's record (outfit.ts S.outfitOf: the things placed 'pack') */
function packKg(sim     ,u     ){
 const o=S.outfitOf?S.outfitOf(u,sim):null;let kg=0;
 if(o)for(const it of o.items)if(it.place==='pack')kg+=it.kg;
 return kg>0?kg:5.65;
}
/* off his back and down beside him: a thing on the ground (things.ts), his pack none the lighter for being put down */
function packDown(sim     ,u     ,why        ){
 if(u.packOff&&u.packOff.where==='ground')return null;
 const PK=S.packOf(u);if(!PK)return null;
 const kg=packKg(sim,u),a=(u.angle||0)+Math.PI/2,x=u.x+Math.cos(a)*.45,y=u.y+Math.sin(a)*.45;
 /* (Marching order 7.386) as tall as his bag is (loads.ts: a bergen some 0.74 m) */
 const t=sim.thingAdd?sim.thingAdd('pack',{x,y,yaw:(u.angle||0)},{l:PK.out+.03,w:PK.w,h:PK.h||.5,m:kg,label:(PK.bag==='bergen'?'Bergen (':'Pack (')+nameOf(sim,u)+')'}):null;
 /* put down for his section's attack: kept with it what that attack is (its kind and its objective), so that he goes back for
    it once that attack is over, not when the same attack is given again (a company re-issues a task as a new one) */
 const sec=sim.sectionAI&&sim.sectionAI[u.squad],tk=why==='assault'&&sec&&sec.task?sec.task:null;
 const task=tk?{type:tk.type,x:tk.at?tk.at.x:u.x,y:tk.at?tk.at.y:u.y}:null;
 u.packOff={where:'ground',thing:t,x,y,at:sim.time,why,sq:u.squad,kg,task};
 if(t)t.owner=u.id;
 KU.stats.downs++;
 return u.packOff;
}
/* taken up and on his back again; a pack whose thing is gone (a blast, a fire) is lost, and what was in it */
function packUp(sim     ,u     ){
 const o=u.packOff;if(!o||o.where!=='ground')return false;
 const t=o.thing;
 if(t&&sim.things&&sim.things.includes(t)&&sim.thingRemove)sim.thingRemove(t);
 u.packOff=null;KU.stats.ups++;
 sim.kitSettleMags(u);
 return true;
}
/* where it is for him: on his back, lying within his reach, lying elsewhere (where), or gone (null) */
function packAt(sim     ,u     ){
 const PK=S.packOf(u);if(!PK)return null;
 const o=u.packOff;
 if(!o)return{on:true};
 if(o.where==='lost')return null;
 if(o.where!=='ground')return{lap:true};
 const t=o.thing;
 if(t&&!(sim.things&&sim.things.includes(t))){lose(sim,u);return null;}
 const x=t?t.px:o.x,y=t?t.py:o.y;
 return{x,y,d:Math.hypot(x-u.x,y-u.y)};
}
/* a pack lost: what was in it is gone with it (its magazines), and he is without it */
function lose(sim     ,u     ){
 const L=magsOf(u);if(L)for(let i=L.length-1;i>=0;i--)if(L[i]&&L[i].inPack)L.splice(i,1);
 u.packOff={where:'lost',at:sim.time};KU.stats.lost++;
 if(sim.syncReserve)sim.syncReserve(u);
}

/* ---- the act: his pack off, his pouches filled from it, on again (or left lying) -------------------------------------
   arg {n: magazines to move, off: it comes off his back first, on: it goes on his back at the end}. Knelt throughout. */
function packPlan(sim     ,u     ,m     ,arg     ,A     ){
 const n=Math.max(0,arg.n|0),K=A.K(),T=A.T(),W=WAYPK(),steps       =[];
 if(!n&&!arg.off&&!arg.on)return null;
 const [r0,,gun]=A.lead(u,m,steps),g=[gun,gun];
 steps.push(A.kstep('kneel',A.bodyT(u,m,'kneel'),[r0,r0],['side','side'],g,{body:true,stoop0:0,stoop:1}));
 if(arg.off)steps.push(A.kstep('packOff',W[0],[r0,r0],['side','side'],g,{body:true,stoop0:1,stoop:1,fx:'packOff'}));
 /* (Marching order 7.386) his coat off, his warm layer out of the pack and on, his coat on again (loads.ts LD.layer.change) */
 if(arg.layer)steps.push(A.kstep('layer',S.loadsModel&&S.loadsModel.layer?S.loadsModel.layer.change:35,['side','side'],['side','side'],g,{body:true,stoop0:1,stoop:.3,fx:'layerOn'}));
 let r=arg.off?r0:'side';
 if(n>0){
  steps.push(A.kstep('open',KU.open,[r,'ground'],['side','ground'],g,{look:true,stoop0:1,stoop:1}));r='ground';
  for(let i=0;i<n;i++){
   const dst='magPouch'+Math.max(0,Math.min(5,(arg.own|0)+i)),a=A.motor2(m,r,'ground',T.ground),b=A.motor2(m,'ground',dst,HM.tol.pouch);
   const item={kind:'mag',n:arg.rounds||0,weaponId:u.weaponId||null};
   steps.push(A.kstep('reach',a.T+KU.feel,[r,'ground'],['ground','ground'],g,{look:true,stoop0:1,stoop:1}));
   steps.push(A.kstep('out',HM.grasp+a.n*HM.correct,['ground','ground'],['ground','ground'],g,{look:true,n:a.n,e:a.e,item,stoop0:1,stoop:1}));
   steps.push(A.kstep('stow',b.T+K.flap+b.n*HM.correct,['ground',dst],['ground','ground'],g,{look:b.n>0,n:b.n,e:b.e,item,stoop0:1,stoop:1,fx:'topMag',i}));
   r=dst;
  }
  steps.push(A.kstep('close',KU.close,[r,'ground'],['ground','ground'],g,{look:true,stoop0:1,stoop:1}));r='ground';
 }
 if(arg.on)steps.push(A.kstep('packOn',W[1],[r,'side'],['ground','side'],g,{body:true,stoop0:1,stoop:1,fx:'packOn'}));
 steps.push(A.kstep('rise',A.bodyT(u,m,'rise'),[arg.on?'side':r,'side'],['side','side'],g,{body:true,stoop0:1,stoop:0}));
 A.mount(m,steps,'side',gun);
 return steps;
}
HM.registerAct('topUp',packPlan,'Topping up his pouches from his pack');
HM.registerAct('packDown',packPlan,'Taking his pack off');
HM.registerAct('packUp',packPlan,'Putting his pack back on');
HM.registerAct('layerOn',packPlan,'Putting his warm layer on');
const PACK_ACTS     ={topUp:1,packDown:1,packUp:1,layerOn:1};
/* the acts' steps' ends: the pack down, a magazine from it into a pouch, the pack on again */
const baseStepEnd=P.kitStepEnd;
P.kitStepEnd=function(u     ,h     ,s     ){
 if(PACK_ACTS[h.act]){
  /* (Marching order 7.386) put down for what the call was for: an assault, or a contact (h.arg.why) */
  if(s.fx==='packOff')packDown(this,u,h.act==='packDown'?(h.arg&&h.arg.why)||'assault':'topUp');
  else if(s.fx==='topMag'){
   /* the fullest magazine in his pack into the pouch his hand has just stowed it in */
   const L=magsOf(u);let best     =null;if(L)for(const q of L)if(q&&q.inPack&&q.rounds>0&&(!best||q.rounds>best.rounds))best=q;
   if(best){best.inPack=false;KU.stats.topMags++;h.moved=(h.moved||0)+1;}
  }
  else if(s.fx==='packOn')packUp(this,u);
  else if(s.fx==='layerOn'&&S.layerPut)S.layerPut(u);
  return;
 }
 if(baseStepEnd)baseStepEnd.apply(this,arguments);
 /* a magazine off the ground, out of a weapon or from the boxes, or handed or stripped across, goes where there is room */
 if(on()&&(s.fx==='mag'||s.fx==='take'||s.fx==='strip'||s.fx==='crate'))this.kitSettleMags(u);
};
const baseDone=P.kitDone;
P.kitDone=function(u     ,h     ){
 if(PACK_ACTS[h.act]){
  if(h.act==='topUp'&&h.moved){KU.stats.topUps++;if(this.log)this.log('KIT',nameOf(this,u)+' tops up his pouches from his pack ('+h.moved+' magazines)');}
  /* done at his pack: what sent him back for it is over */
  if(h.act==='packUp'&&u.errand&&u.errand.why==='Going back for his pack')u.errand=null;
  return;
 }
 if(baseDone)baseDone.apply(this,arguments);
};

/* ---- the call: "PACKS OFF!" in the last cover before an assault -------------------------------------------------------
   The section's moment (ai-section.ts phases): the assault position ('assemble'), or, for a lesser leader, the assault
   going in. Said by the section's shout, so heard as any shout is (its reach, not by a man deafened or broken). Each man
   keeps when he heard it and what it was for, and lets it lapse with its moment. */
const callDue=(sec     )=>sec&&sec.phase==='assemble';
const callLate=(sec     )=>sec&&(sec.phase==='assault'||sec.phase==='cross');
/* (Marching order 7.386) "DROP PACKS!": a section with bergens on (loads.ts, marching order) that comes into contact puts
   them down where it is and fights without them, as its drill has it: some 20 kg on his back is not fought in. Its moment
   is the contact itself, whatever the section was doing: a man of it with the enemy in sight, or shot at or missed close
   within KU.contact seconds. */
const bergenOn=(v     )=>{const p=S.packOn(v);return !!(p&&p.bag==='bergen');};
function contactDue(sim     ,sec     ){
 const men=sim.sectionMembers?sim.sectionMembers(sec.key):[],t=sim.time;
 let bergens=false,contact=false;
 for(const v of men){
  if(!v.alive||v.incapacitated)continue;
  if(!bergens&&bergenOn(v))bergens=true;
  if(!contact&&(v.seen&&v.seen.length||t-(v.shotAtAt??-1e9)<KU.contact||t-(v.nearMissAt??-1e9)<KU.contact))contact=true;
  if(bergens&&contact)return true;
 }
 return false;
}
function leaderCall(sim     ,sec     ,why         ){
 const u=sim.sectionLeader?sim.sectionLeader(sec.key):null;if(!u||!u.alive||u.incapacitated)return;
 const tr=trainingOf(sim,u);if(tr<KU.drill)return;
 const contact=why==='contact';
 const due=contact||(tr>=KU.lead?callDue(sec)||callLate(sec):callLate(sec));if(!due)return;
 const C=sim._packCall||(sim._packCall=new Map()),key=contact?sec.key+':contact':sec.key,last=C.get(key);
 if(last!=null&&sim.time-last<KU.recall)return;
 /* nobody in the section with a pack on him (for a contact, a bergen): nothing to call */
 const men=sim.sectionMembers?sim.sectionMembers(sec.key):[];
 if(!men.some((v     )=>v.alive&&!v.incapacitated&&(contact?bergenOn(v):S.packOn(v))))return;
 const said=sim.shout?sim.shout(sec,u,contact?'DROP PACKS!':'PACKS OFF!','priority'):null;
 if(!said){KU.stats.refused++;return;}
 C.set(key,sim.time);KU.stats.calls++;if(contact)KU.stats.contactCalls++;
 if(sim.log)sim.log('KIT',(sim.squadCallsign?sim.squadCallsign(sec.key):sec.key)+(contact?': "Drop packs!"':': "Packs off!"'));
 const R=((S.netModel&&S.netModel.voice)||18)*2,t=sim.time;
 for(const v of men){
  if(v.team!==u.team||!v.alive)continue;
  if(v!==u&&Math.hypot(v.x-u.x,v.y-u.y)>R)continue;
  if(v.deafUntil&&t<v.deafUntil||v.broken)continue;
  const r=recOf(sim,v);if(r.call==null||t-r.call>=KU.recall){r.call=t;r.callFor=sec.key;r.callWhy=contact?'contact':'assault';r.look=0;}
 }
}

/* ---- each man's look ---------------------------------------------------------------------------------------------------- */
const quietOf=(sim     ,u     )=>sim.time-Math.max(u._lastSeenAt??-1e9,u.shotAtAt??-1e9,u.nearMissAt??-1e9);
/* (Marching order 7.386) his section's quiet: the least of its men's (a man who has seen nothing himself is still in his
   section's fight), and never more than the time since he put it down */
function sectionQuiet(sim     ,u     ,since        ){
 let q=sim.time-since;
 const men=sim.sectionMembers&&u.squad?sim.sectionMembers(u.squad):[u];
 for(const v of men)if(v.alive&&!v.incapacitated){const qv=quietOf(sim,v);if(qv<q)q=qv;}
 return q;
}
function look(sim     ,u     ){
 const t=sim.time,r=recOf(sim,u);
 if(t<r.look)return;
 r.look=t+KU.every;
 if(OM.packMags&&u.magazines)sim.kitSettleMags(u);
 const where=packAt(sim,u);if(!where)return;
 const c=count(u),seen=!!(u.seen&&u.seen.length),quiet=quietOf(sim,u);
 /* the call heard: his pack down where he is, topped up from it first (for a contact, straight off: he has a fight on) */
 if(KU.packs&&r.call!=null){
  const sec=sim.sectionAI&&sim.sectionAI[r.callFor],contact=r.callWhy==='contact';
  if(!sec||!(contact||callDue(sec)||callLate(sec))||t-r.call>KU.recall||trainingOf(sim,u)<KU.drill){r.call=null;r.callFor=null;r.callWhy=null;}
  else if(where.on&&t>=r.call+KU.callLag[0]+KU.callLag[1]*(1-trainingOf(sim,u))){
   const n=contact?0:Math.min(c.room,c.pk);
   if(sim.handsStart(u,'packDown',{n,off:true,on:false,own:c.pc,rounds:c.pr,why:contact?'contact':'assault'})>0){r.call=null;r.callFor=null;r.callWhy=null;}
   return;
  }
 }
 /* (Marching order 7.386) cold at a long halt, nothing near his section, his warm layer in the pack on his back: on with it
    (loads.ts S.layerDue), his pack off and on again round it */
 if(where.on&&!seen&&S.layerDue&&S.layerDue(sim,u,sectionQuiet(sim,u,-1e9))){sim.handsStart(u,'layerOn',{n:0,off:true,on:true,layer:true});return;}
 /* his pack lying: back for it once the fight it was put down for is over, and on again, topped up from it first */
 if(KU.packs&&where.d!=null){
  /* (A mate's hands 7.251) a medic's, put down beside a casualty for his bag: not an assault's, so not his section's moment */
  const sec=sim.sectionAI&&sim.sectionAI[u.squad],o=u.packOff,aid=o.why==='aid';
  /* (Marching order 7.386) a bergen at his post (loads.ts): lived out of where he holds, and not taken up again in this
     fight; within his reach, a lull's top-up from it as from his own pack (below) */
  const post=o.why==='post';
  if(post&&where.d>KU.near)return;
  if(!post){
  if(!aid&&sec&&(callDue(sec)||callLate(sec)))return;
  /* put down for an attack: not while that attack is still his section's task, short of its end (on the objective, failed,
     or gone firm) */
  const st=sec&&sec.task,same=!!(o.task&&st&&st.type===o.task.type&&st.at&&Math.hypot(st.at.x-o.task.x,st.at.y-o.task.y)<15);
  if(!aid&&same&&!/^(consolidate|hold|failed|done)$/.test(sec.phase||''))return;
  /* (Marching order 7.386) dropped in a contact: not taken up again until his section's fight has been quiet a while */
  const settled=o.why!=='contact'||sectionQuiet(sim,u,o.at)>=KU.settle;
  if(where.d<=KU.near){if(!seen&&settled)sim.handsStart(u,'packUp',{n:Math.min(c.room,c.pk),off:false,on:true,own:c.pc,rounds:c.pr});return;}
  const there=2*where.d/KU.walk;
  /* not over anything else he has been sent to do (a casualty, ammunition, a post) */
  if(!seen&&settled&&quiet>=KU.fetchQuiet*there&&!u.errand&&u.treating==null&&!u.dragging&&u.carryingFor==null&&!u.mounted){
   /* to his side of it, a step off (the pack is a thing on the ground: a way to its middle ends short of it) */
   const dx=u.x-where.x,dy=u.y-where.y,l=Math.hypot(dx,dy)||1,at={x:where.x+dx/l*.6,y:where.y+dy/l*.6};
   u.commitUntil=0;u.path=sim.pathTo?sim.pathTo(u,at):[];
   u.errand={until:t+there+30,at,why:'Going back for his pack',stay:true,posture:null};u.intent='Going back for his pack';
   KU.stats.fetches++;
  }
  return;
  }
 }
 /* a lull: an empty pouch and a magazine in his pack */
 if(!KU.topUp||!(c.room>0&&c.pk>0)||seen)return;
 const dry=!((u.rounds||0)>0)&&!(magsOf(u)||[]).some((q     )=>q&&!q.inPack&&q.rounds>0);
 const arg={n:Math.min(c.room,c.pk),off:!!where.on,on:!!where.on,own:c.pc,rounds:c.pr};
 if(dry){if(quiet<KU.urgent)return;}
 else{
  if(u.path&&u.path.length)return;
  /* buckles, a magazine fed into a pouch by feel: fine work, which a man too frightened for it does not start (his dump
     pouch's rule: body.js's fear at half, 145 beats a minute) unless he has nothing else to fire */
  const DPm=S.dumpDrillModel,m=HM.api.manOf(sim,u);if(m&&m.fear>=(DPm?DPm.fear:.5))return;
 }
 /* (A mate's hands 7.251) his pack on his back and a mate free beside him: the mate gets them out of it, when that is the
    quicker way and both have the quiet for it (mate-hands.ts); else his own hands, the pack off */
 if(where.on&&S.mateTopUp&&S.mateTopUp(sim,u,arg,quiet,dry))return;
 if(!dry){const T=sim.handsPlanT(u,'topUp',arg);if(!(T>0)||quiet<T)return;}
 if(sim.handsStart(u,'topUp',arg)>0&&dry)KU.stats.urgent++;
}

/* ---- on the step frame ---------------------------------------------------------------------------------------------------- */
function run(sim     ){
 if(!on())return;
 if(KU.packs&&sim.sectionAI)for(const k in sim.sectionAI){const sec=sim.sectionAI[k];if(!sec)continue;
  if(callDue(sec)||callLate(sec))leaderCall(sim,sec);else if(contactDue(sim,sec))leaderCall(sim,sec,'contact');}
 const U=sim.units;
 for(let i=0;i<U.length;i++){
  const u=U[i];
  if(!u.alive||u.incapacitated||u.vehicle||u.zombie||u.manual||u.possessed||u.mounted!=null||busy(u)||u.pw)continue;
  if(!u.magazines&&!(u.packOff&&u.packOff.where==='ground'))continue;
  if((u.downUntil||0)>sim.time||u.melee&&u.melee.grappledBy!=null)continue;
  /* (A mate's hands 7.251) his hands on a casualty or another man: no top-up, no pack off or on, in the middle of it */
  if(u.treating!=null||u.dragging!=null||u.carryingFor!=null||u.draggedBy!=null)continue;
  look(sim,u);
 }
}
if((globalThis       ).CinderEngine)(globalThis       ).CinderEngine.system({
 name:'kit.use',reads:['men.kit','men.magazines','men.seen','sections.phase','things'],writes:['men.kit','men.magazines','men.hands','things'],
 every:.5,phase:'end',
 when:(sim     )=>on()&&!!sim.units&&sim.time>0,
 run(sim     ){run(sim);}
});
S.kitUseLook=(sim     ,u     )=>{const r=recOf(sim,u);r.look=0;look(sim,u);};
S.kitUsePackDown=(sim     ,u     ,why         )=>packDown(sim,u,why||'test');
S.kitUsePackUp=(sim     ,u     )=>packUp(sim,u);
/* (A mate's hands 7.251) what mate-hands.ts asks of a man: his magazines (in his pouches, in his pack, room), where his pack
   is for him, and his quiet so far */
S.kitUseCount=(u     )=>count(u);
S.kitUsePackAt=(sim     ,u     )=>packAt(sim,u);
S.kitUseQuiet=(sim     ,u     )=>quietOf(sim,u);
})();
