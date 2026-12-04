/* GENERATED from src/group-mind.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Neighbourhood 6.3 (Stage 2), O1 — deciding together: keynote, support, adopt; the leader alone under pressure; milling
   and fragmenting; strangers weighing whether to be one band (STAGE2-PLAN.md §5.6 O1; living-organized.md M5-M6, M2).
   Owner: O.

   ONE VALUATION. Every member values every option from his own picture with choose.js's arithmetic (the PADM's shape:
   his own risk, his kin's, the group's, the people he could save, relief, hope, effort; S.townValueOptions and
   S.townValue), and the group is what its members make of their values (Turner & Killian, Collective Behavior, 1957):

   1. KEYNOTE. A member speaks for his own best option when, choosing for himself, he would take it over what the group
      is doing (or, with nothing decided, over carrying on): choose.js's own choice between the two, with its status-quo
      margin (0.15 of value) on what they are doing and his own temperature (steadier, more decisive), drawn on a pure
      die of the group's deliberation, so a group is never more inert, nor more restless, than the people in it. Who
      speaks first is a race on voice (presence, calm, drive: groups.js): the chance each second is his voice (organized
      M5), so somebody who has already thought it through speaks within a second or two. The loud and confident are
      heard first, whatever they know: MacLaren et al. 2020's babble effect is there on purpose.
   2. SUPPORT. Each member's support for the proposal is a sigmoid of how much better it is to him than his own best
      alternative (width 0.1 of the value at stake, EST), times his trust in the one who proposed it (0.3 + 0.7 × the
      larger of their tie, ties.js, and the proposer's standing in the group, EST). He defers to the leader's proposal by
      his discipline (0.7 × (1 − initiative), EST). Children have no weight: their parent speaks for them.
   3. ADOPT when the influence-weighted support passes one half. Each keynote takes its discussion, 8 s + 4 s × √(members
      × disagreement) (organized M5, EST): a family of three agrees in seconds, twenty strangers argue for minutes. A
      keynote that fails is talked down and the next speaker tries; after four proposals nobody carries the room.
   UNDER PRESSURE (one of them among them, a breach, alarm past 0.6; on the map, one of the infected within 30 m):
   - a leader holding at least 0.35 of the influence decides alone, as he would for himself (choose.js's choice among
     the group's options and carrying on, the status quo's margin on what they are doing), in his own thinking time, and
     the others follow by their discipline (centralisation: 't Hart, Rosenthal & Kouzmin 1993);
   - without one, the group MILLS: nobody's keynote is taken up, and each member acts on his own valuation (choose.js
     alone) until somebody's is. A band of strangers that mills under pressure fragments: its members go their own ways
     (groups.js: a minute out of each other's voice and they have left it). Non-decision costs lives, and it is meant to.
   Every adoption leaves grievance with those who did not want it (0.5 − their support, EST; organized M13 reads it).

   MERGING (S.strangersModel; organized M2). Two groups in contact long enough to have talked (groups.js) weigh being one
   band, each member from where he stands (on the map the street or the building his body is in, not the house his row
   was seen in), all EST, in choose.js's units, published in S.strangersModel:
     his own risk     = what he believes he faces here × (the protection of both bands' hands and guns ÷ his own's − 1),
                        protection 1/(1 + 0.15 a hand + 0.35 a gun) with no more than four hands (the one it is on and
                        three pulling it off: town-contact.js's helpers) and three guns counting: past a handful, more
                        people make nobody safer, and a crowd grows by identification, not by arithmetic
     people he saves  = for each of the others, his care for them (their tie, or 0.2 + identification for a stranger:
                        Drury, Cocking & Reicher 2009, helping strangers is the default) × what joining saves them
     hope             = know-how the others bring that his band lacks (a gun, a soldier or an officer, a nurse) × his need
     relief           = identification: 0.05 a minute of danger shared with them, up to 0.5
     effort           = coordinating the others (0.02 a member) + his distrust of the strangers among them (0.1 each, by
                        his caution, armed ones counting half again, at most five)
   Each band adopts MERGE by the rule above (one person alone by his own sign; a leader alone under pressure); BOTH must
   adopt it, and the merge is done when its discussion is (the same formula). Under pressure "come with us" comes before
   the introductions: a third of the talk is enough to weigh it (EST), what they know how to do is not yet told (no hope
   from it), and when each side decides alone or by its leader they are one band at once, before anyone runs. The stronger may refuse the weaker (a
   refusal, logged, not asked again for five minutes); a band that mills under pressure lets its members choose one by
   one, and a frightened man may join the other band alone. With nothing to fear the arithmetic says stay as you are.

   S.groupDecide is called for a member due to decide (choose.js through groups.js's S.townGroupDecide). It weighs the
   merges first (S.strangersModel), then the group's goal (S.groupMindModel); with S.groupMindModel off the goal is Stage
   1's (groups.js decide1) and only the merges are this file's.

   THE LEADER PICKER (ai-net.js's hook; S.leaderPicker[kind](squad, members) -> unit id or null). Military squads keep
   training and service (no picker: ai-net.js's own sort), police squads keep rank (sergeant over senior officer over
   officer, then training), and a squad that is a town group (squad.group, from O2) follows its group's leader by
   influence. Read only with S.groupMindModel on.

   COST. A deliberation is members × options valuations (choose.js, a few µs each) and at most four keynotes over them:
   0.1-2 ms for a household to a crowd of thirty, at the due time of a member's decision, at most once in 20 s a group
   (organized §7: 4-8 ms with the forward models of O2's sites, which are not here yet). */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P_=S.prototype;
const GR=S.townGroupsModel,STR=S.strangersModel,GM=S.groupMindModel,HF=S.holdoutFullModel;
Object.assign(GM,{
 keynoteRate:1,                   // per second, × his voice: organized M5, "the chance each second is proportional to his voice"
 inertia:.15,                     // a keynote must beat what they are doing by this (choose.js's status quo)
 defer:.7,                        // × (1 − initiative): support for the leader's proposal (EST)
 trustBase:.3,                    // trust in a proposer: base + (1 − base) × max(tie, standing) (EST)
 maxKeynotes:4,
 grievance:.5,
 pressureRange:30,                // m on the map (organized M5: contact inside EST 30 m)
 refuseFor:300                    // s before a refused band asks again (EST)
});
Object.assign(STR,{care:.2,dangerReset:600});

const PK=S.townPlaceKinds,ST=S.townStates;
const living=(town     ,G     )=>{const P=town.reg.persons;return G.members.filter((m     )=>P.state[m]<=ST.exposed);};

/* ---- under pressure ---------------------------------------------------------------------------------------------- */
function pressed(town     ,G     ,present     ,ctx     ,t     ){
 const P=town.reg.persons;if(ctx&&ctx.view&&ctx.view.alarm>.6)return true;
 const sim=ctx&&ctx.sim||S.groupSimOf(town),pid=present[0];
 if(P.tier[pid]===0&&sim){
  for(const m of present){const u=sim.unitOf(m);if(!u)continue;let near=false;
   if(sim.forInfectedNear)sim.forInfectedNear(u.x,u.y,GM.pressureRange,(z     )=>{if(!near&&z.alive&&!z.editorRemoved&&Math.hypot(z.x-u.x,z.y-u.y)<GM.pressureRange)near=true;});
   if(near)return true;}
  return false;
 }
 const here=S.townPlaceOf(town,pid);
 return S.townOcc(town,here).some((j     )=>P.state[j]===ST.infected)||!!(town.contact&&town.contact.breach&&Object.values     (town.contact.breach).some(b=>b.key===here));
}
S.groupPressed=pressed;
/* When the danger they share began, here (identification grows from it, not from the evening before it). */
function dangerSince(town     ,key     ,t     ,now     ){
 const gs=S.groupsStage2State(town),D=gs.danger||(gs.danger=new Map());
 let d=D.get(key);
 if(now){if(!d||t-d.last>STR.dangerReset){d={since:t,last:t};D.set(key,d);}else d.last=t;}
 return d&&t-d.last<=STR.dangerReset?d.since:Infinity;
}
const placeKey=(town     ,pid     ,sim     )=>{const P=town.reg.persons;if(P.tier[pid]===0&&sim){const u=sim.unitOf(pid);return u?-1-(Math.floor(u.x/STR.voice)*65536+Math.floor(u.y/STR.voice)):S.townPlaceOf(town,pid);}return S.townPlaceOf(town,pid);};

/* ---- the deliberation ------------------------------------------------------------------------------------------- */
S.groupDecide=function(town     ,pid     ,t     ,out     ,ctx     ){
 let G=S.townGroupOf(town,pid);if(!G)return null;
 const sim=ctx&&ctx.sim||null;
 let present=S.groupPresent(town,G,pid,sim);
 /* 1. Strangers: one band or two (S.strangersModel). */
 if(STR.on&&!(G.pending&&G.pending.t>t)&&t-(G.mergeAt??-1e9)>=GR.again){
  const press=pressed(town,G,present,ctx,t);
  const C=S.groupContacts(town,G,present,t,sim,press?STR.quick:1).filter((c     )=>!(G.refused&&t-(G.refused[c.H.id]??-1e9)<GM.refuseFor));
  if(C.length){G.mergeAt=t;const r=considerMerge(town,G,present,C,pid,t,out,ctx,press);
   if(r==='pending')return present.length>=2?G:null;
   if(r==='moved')return null;
   /* One band now: it decides what to do as one. */
   if(r==='merged'){G=S.townGroupOf(town,pid);if(!G)return null;present=S.groupPresent(town,G,pid,sim);}}
 }
 if(!GM.on)return S.townGroupDecide1(town,pid,t,out,ctx);
 return deliberate(town,G,present,pid,t,out,ctx);
};

/* A member's own values of the group's options (memoised for one deliberation), and of carrying on as he is (choose.js's
   ROUTINE: what every proposal must beat for him, PADM's "no action without a reason to act"). */
function evalOf(town     ,m     ,pid     ,ctx     ,t     ,out     ,cache     ){
 if(cache[m])return cache[m];
 const c=m===pid&&ctx?ctx:S.townCtx(town,m,t,{out});
 const vals=S.townValueOptions(town,m,c,true);
 let best=null;for(const v of vals)if(!best||v.V>best.V)best=v;
 const R0=S.options.get('ROUTINE');
 const none=R0?S.townValue(c,R0.forward(c))+S.townTaste(town,m,R0.code):S.townValue(c,{riskSelf:c.stay});
 return cache[m]={ctx:c,vals,best,none,stay:Math.max(best?best.V:-Infinity,none),...standing(town,m,c)};
}
/* What he believes he faces where he stands. Off the map that is his place's (choose.js's ctx.stay and ctx.need). On
   the map his row's place is still the house he was seen in, so the street he is standing in, or the building, is read
   from his body: the hazard he believes in at that cell, by the shelter of being indoors or out (choose.js's figures). */
function standing(town     ,m     ,c     ){
 const P=town.reg.persons,sim=S.groupSimOf(town);
 if(P.tier[m]!==0||!sim)return{here:c.stay,need:c.need};
 const u=sim.unitOf(m);if(!u)return{here:c.stay,need:c.need};
 const q=S.townToTown(town,u.x,u.y),cell=S.townCellAt(town.plan,q.x,q.y),h=S.townHazardAt(c,cell),SH=S.chooseModel.shelter;
 const inside=sim.indoors?sim.indoors(u):false;
 return{here:h*(inside?SH.dwelling:SH.cell),need:Math.min(1,4*h)};
}
const sig=(x     )=>1/(1+CinderDMath.exp(-x));
function deliberate(town     ,G     ,present     ,pid     ,t     ,out     ,ctx     ){
 const P=town.reg.persons;
 if(present.length<2)return null;
 if(G.pending&&G.pending.t>t)return G;
 if(t-G.decidedAt<GR.again)return G.goal?G:null;
 GM.stats.deliberations++;
 const sim=ctx&&ctx.sim||null;
 const press=pressed(town,G,present,ctx,t);
 const here=S.townPlaceOf(town,pid);
 const domain=press?'fight':S.townPlaceKind(here)===PK.dwelling&&P.tier[pid]!==0?'fortify':'move';
 G.lastDomain=domain;
 const leader=S.townLeaderOf2(town,G,present,domain,t);
 G.decidedAt=t;
 if(!G.firstDelib)G.firstDelib={t,share:+G.share.toFixed(3),pressed:press,n:present.length,leader};
 const E     ={};for(const m of present)evalOf(town,m,pid,ctx,t,out,E);
 if(!present.some((m     )=>E[m].vals.length))return null;
 let tot=0,wmax=0;for(const m of present){const w=G.w[m]||0;tot+=w;if(w>wmax)wmax=w;}
 if(!tot)return null;
 const cur=G.goal?G.goal.type:null;
 /* Support for a proposal by member k: each member's, weighted by his influence. */
 const supportFor=(prop     ,k     )=>{
  let W=0,D=0;const s     ={};
  for(const j of present){
   const v=E[j].vals,mine=v.find((x     )=>x.name===prop);let sj=0;
   if(mine){let alt=E[j].none;for(const x of v)if(x.name!==prop&&x.V>alt)alt=x.V;
    const scale=Math.max(.05,GR.tau*Math.abs(mine.V));
    const base=sig((mine.V-alt)/scale);
    const trust=j===k?1:GM.trustBase+(1-GM.trustBase)*Math.max(S.townTie(town,j,k),wmax?(G.w[k]||0)/wmax:0);
    sj=base*trust;
    if(k===G.leader&&j!==k)sj=Math.max(sj,GM.defer*(1-P.initiative[j]));}
   s[j]=sj;const w=G.w[j]||0;W+=w*sj;D+=w*(1-sj);
  }
  return{W:W/tot,dis:D/tot,s};
 };
 let adopt=null,by=-1,support=0,delay=0,how='',keynotes=0,sup     =null;
 if(press&&leader>=0&&G.share>=GR.centralise&&E[leader].vals.length){
  /* Centralised: the leader decides alone, as he would for himself (carrying on, or what they are doing, among his
     options, with choose.js's status-quo margin on what they are doing), in his own thinking time; they follow by
     discipline. */
  const opts=E[leader].vals.map((v     )=>({...v,V:v.V+(cur&&v.name===cur?GM.inertia:0)}));
  opts.push({name:'',code:-2,V:E[leader].none+(cur?0:GM.inertia)});
  const pick=S.townPick(town,leader,opts);
  if(pick&&pick.name&&pick.name!==cur){adopt=pick.name;by=leader;how='leader';sup=supportFor(adopt,leader);support=sup.W;
   delay=pid===leader?0:S.townThinkingTime(town,leader,E[leader].vals.length);GM.stats.centralised++;}
  else{GM.stats.statusQuo++;GM.stats.centralised++;return cur?G:null;}
 }
 if(!adopt){
  /* Keynotes, in the order they are spoken. */
  const G_dn=G.dn=(G.dn|0)+1,ks=[];
  for(const m of present){
   if(P.age[m]<GM.childAge)continue;
   const b=E[m].best;if(!b)continue;
   if(cur&&b.name===cur)continue;
   /* Would he, choosing for himself, take it over what they are doing? (choose.js's choice of two, its margin and his
      temperature; a pure die, so nobody's own draws move.) */
   const vc=cur?E[m].vals.find((x     )=>x.name===cur):null,quo=(vc?vc.V:E[m].none)+GM.inertia;
   const T=S.chooseModel.temperature,temp=T[0]+(T[1]-T[0])*(1-P.nerve[m]);
   const seedK=(town.seed|0)+Math.imul(G_dn,0x9e3779b1);
   if(S.livingDice(seedK,0x34000000+G.id,m)>=sig((b.V-quo)/temp))continue;
   const u=Math.max(1e-9,S.livingDice(seedK,0x33000000+G.id,m));
   ks.push({m,prop:b.name,tau:-CinderDMath.ln(u)/(GM.keynoteRate*Math.max(.05,S.townVoiceOf(town,m,t)))});
  }
  ks.sort((a,b)=>a.tau-b.tau||a.m-b.m);
  let clock=0;const tried=new Set();
  for(const k of ks){
   if(tried.has(k.prop))continue;if(tried.size>=GM.maxKeynotes)break;
   tried.add(k.prop);keynotes++;GM.stats.keynotes++;
   clock=Math.max(clock,k.tau);
   const s=supportFor(k.prop,k.m),disc=GR.discuss[0]+GR.discuss[1]*Math.sqrt(present.length*s.dis);
   if(s.W>GR.adopt){adopt=k.prop;by=k.m;support=s.W;sup=s;delay=clock+disc;how='keynote';break;}
   clock+=disc;
  }
  if(!adopt){
   /* Nobody wants anything but what they are doing: that is agreement (or nothing to act on), not milling. */
   if(!ks.length){GM.stats.statusQuo++;return cur?G:null;}
   if(press){GM.stats.milled++;G.milledAt=t;
    if(t-(G.milledLogAt??-1e9)>60){G.milledLogAt=t;S.townLog(town,t,pid,'milled',G.leader,here,G.id,-1);}
    return null;}
   GM.stats.statusQuo++;
   return G.goal?G:null;
  }
 }
 /* Grievance with those who did not want it (organized M13). */
 const gv=G.grievance||(G.grievance={});
 for(const j of present){const sj=sup?sup.s[j]:1;if(sj<GM.grievance)gv[j]=(gv[j]||0)+(GM.grievance-sj);}
 GM.stats.discussSec+=delay;
 const n=present.length,b=n<3?'2':n<5?'3-4':n<9?'5-8':n<13?'9-12':'13+';
 const bs=GM.stats.bySize[b]||(GM.stats.bySize[b]={n:0,sec:0,keynotes:0,centralised:0,milled:0});bs.n++;bs.sec+=delay;bs.keynotes+=keynotes;if(how==='leader')bs.centralised++;
 if(G.goal&&G.goal.type===adopt){G.goal.support=+support.toFixed(2);return G;}
 const info={how,pressed:press,keynotes,with:present.slice(),t0:t};
 if(delay>0){G.pending={t:t+delay,type:adopt,by,support,v2:true,...info};S.townAt(town,t+delay,'group:adopt',G.id,{type:adopt,by,support,t0:t});return G;}
 S.groupAdopt(town,G,adopt,by,support,t,out,info);
 return G;
}
S.groupDeliberate=deliberate;

/* What a decision was, in the words the card and the log show (organized §8). */
const SAY     ={HIDE:'Hide here',HOLD:'Hold the house',GOTO_POLICE:'To the police',JOIN:'To the neighbours\'',LEAVE:'Out of town'};
function whyOf(town     ,G     ,by     ,type     ,present     ,support     ,how     ,t     ){
 const P=town.reg.persons;
 const able=present.filter((m     )=>S.townAble(town,m)).length,guns=present.filter((m     )=>P.gun[m]>0&&P.age[m]>=18).length;
 const v=by>=0?S.townView(town,by,t):null;
 let s=(SAY[type]||type)+'. '+able+' able, '+(guns?guns+' gun'+(guns>1?'s':''):'no gun');
 if(v&&v.thrCell>=0&&v.thrN>0)s+='; '+S.townName(town,by).split(' ')[0]+' thinks '+v.thrN+' of them near';
 s+='; '+Math.round(support*100)+' % for it'+(how==='leader'?', his call':'');
 return s;
}
/* The group adopts a goal: the one who proposed it acts on it (choose.js's option: a trip, a door barred, the lights
   out), and the band goes with him. */
S.groupAdopt=function(town     ,G     ,type     ,by     ,support     ,t     ,out     ,info     ){
 const P=town.reg.persons;GM.stats.adopted++;GR.stats.adopted++;
 G.pending=null;
 const o=S.options.get(type);
 info=info||{};
 if(by<0||P.state[by]>ST.exposed)by=G.members.find((m     )=>P.state[m]<=ST.exposed&&P.trip[m]<0)??-1;
 const sim=S.groupSimOf(town);
 const present=by>=0?S.groupPresent(town,G,by,P.tier[by]===0?sim:null):[];
 G.goal={type,code:o?o.code:-1,adoptedAt:t,t0:info.t0??t,by,support:+support.toFixed(2),how:info.how||'',keynotes:info.keynotes||0,pressed:!!info.pressed,with:present.slice(),why:''};
 S.groupKeep(town,G);
 if(by<0||!o)return;
 /* (O2, S.holdoutFullModel) The adopter on the map acts on the map: his ctx carries the battle, as his own decision's
    does (town-lod.js). Without it a household on the map that adopted HOLD acted as if off the map, and groups.js's
    closed form returns for a person on the map: no household on the map ever barred a door (below, §O2). */
 const ctx=S.townCtx(town,by,t,HF.on===true&&P.tier[by]===0&&sim?{out,sim}:{out});
 G.goal.why=whyOf(town,G,by,type,present,support,info.how,t);
 const li=S.townLog(town,t,by,'decided',-1,ctx.here,o.code,P.learnLog[by],(G.kind==='emergent'?'the band':'the household')+', '+Math.round(support*100)+' %'+(info.how==='leader'?', his call':''));
 ctx.logIndex=li;
 if(o.available(ctx)&&o.act)o.act(ctx,out);
 /* The band goes with him: whoever of it is here and was not taken along with his household. */
 const T=P.trip[by]>=0?town.reg.trips[P.trip[by]]:null;
 if(T&&T.start===t){
  const rest=present.filter((m     )=>m!==by&&P.trip[m]<0&&P.tier[m]===2&&P.state[m]<=ST.exposed&&S.townPlaceOf(town,m)===ctx.here);
  if(rest.length)S.townTrip(town,rest,T.to,{t,car:false,why:T.why,out,purpose:T.purpose});
 }
 for(const m of present)if(P.state[m]<=ST.exposed)P.plan[m]=o.code;
};
/* P.groupGoal(G) -> {type, target, why} (the plan's contract): what the group is doing, where, and why. */
P_.groupGoal=function(G     ){
 if(typeof G==='number'&&this.town)G=this.town.reg.groups[G];
 if(!G||!G.goal)return null;
 const town=this.town,P=town?town.reg.persons:null,g=G.goal;
 let target=G.site;
 if(P&&g.by>=0&&P.trip[g.by]>=0){const T=town.reg.trips[P.trip[g.by]];if(T)target=T.to;}
 return{type:g.type,target,why:g.why||'',by:g.by,support:g.support,how:g.how};
};
S.groupGoal=(town     ,G     )=>P_.groupGoal.call({town},G);

/* ---- merging ---------------------------------------------------------------------------------------------------- */
const able=(town     ,list     )=>list.filter((m     )=>S.townAble(town,m)).length;
const gunsOf=(town     ,list     )=>{const P=town.reg.persons;return list.filter((m     )=>P.gun[m]>0&&P.age[m]>=18&&P.state[m]<=ST.exposed).length;};
const prot=(n     ,g     )=>1/(1+STR.protect.hand*Math.min(n,STR.protect.hands)+STR.protect.gun*Math.min(g,STR.protect.guns));
/* What being one band with B is worth to member j of A, from where he stands (choose.js's units). */
function mergeValue(town     ,j     ,ev     ,A     ,ap     ,B     ,bp     ,ident     ,talked     ){
 const P=town.reg.persons,c=ev.ctx,KB=S.knowhowModel.bits,br=STR.brings;
 const nA=able(town,ap),gA=gunsOf(town,ap),nB=able(town,bp),gB=gunsOf(town,bp);
 const pJ=prot(nA+nB,gA+gB),pA=prot(nA,gA),pB=prot(nB,gB);
 const here=ev.here;
 const riskSelf=here*(pJ/pA-1);
 let saved=0;for(const p of bp){const care=Math.max(S.townTie(town,j,p),STR.care+ident);saved+=care*here*(1-pJ/pB);}
 const kh=(list     )=>{let b=0;for(const m of list)b|=S.townKnowhow(town,m);return b;};
 const ka=kh(ap),kb=kh(bp);
 /* A gun he can see; what they know how to do only once they have said (the talk). */
 let hope=0;
 if(gA===0&&gB>0)hope+=br.gun;
 if(talked&&!(ka&(KB.soldier|KB.police))&&kb&(KB.soldier|KB.police))hope+=kb&KB.police?br.police:br.soldier;
 if(talked&&!(ka&KB.medical)&&kb&KB.medical)hope+=br.medical;
 hope*=ev.need;
 let strangers=0;for(const p of bp)if(S.townIsStranger(town,j,p))strangers+=P.gun[p]>0?1.5:1;
 const caution=1-.5*P.trust[j]-.5*P.social[j];
 const effort=STR.coordination*bp.length+STR.distrust*Math.max(0,caution)*Math.min(STR.distrustMost,strangers);
 return S.townValue(c,{riskSelf,saved,hope,relief:ident,effort});
}
/* Does group A (these present) adopt being one band with B (these present)? Its members' support, by M5's rule. */
function adopts(town     ,A     ,ap     ,B     ,bp     ,ident     ,press     ,t     ,out     ,cache     ,pidCtx     ,talked     ){
 const vals     ={};let tot=0,W=0,D=0,wmax=0;
 if(ap.length>=2)S.townLeaderOf2(town,A,ap,press?'fight':'people',t);
 for(const j of ap){
  const ev=evalOf(town,j,pidCtx.pid,pidCtx.ctx,t,out,cache);
  const dv=mergeValue(town,j,ev,A,ap,B,bp,ident,talked);
  const scale=Math.max(.05,GR.tau*Math.abs(ev.stay));
  vals[j]={dv,s:sig(dv/scale)};
 }
 if(ap.length===1){const j=ap[0];return{yes:vals[j].dv>0,W:vals[j].s,vals,how:'alone'};}
 for(const j of ap){const w=S.townGroupsModel&&A.w[j]!=null?A.w[j]:0;tot+=w;W+=w*vals[j].s;D+=w*(1-vals[j].s);if(w>wmax)wmax=w;}
 if(press&&A.leader>=0&&ap.includes(A.leader)&&A.share>=GR.centralise)return{yes:vals[A.leader].dv>0,W:vals[A.leader].s,vals,how:'leader',dis:tot?D/tot:0};
 if(!tot)return{yes:false,W:0,vals,how:'none'};
 return{yes:W/tot>GR.adopt,W:W/tot,vals,how:press?'milling':'support',dis:D/tot,mill:press&&W/tot<=GR.adopt};
}
function considerMerge(town     ,G     ,gp     ,C     ,pid     ,t     ,out     ,ctx     ,press     ){
 const P=town.reg.persons,sim=ctx&&ctx.sim||null;
 if(!gp.length)return null;
 const key=placeKey(town,pid,sim);
 const dSince=dangerSince(town,key,t,press);
 const cache={},pc={pid,ctx};
 let best=null,moved=false;
 for(const c of C.slice().sort((a     ,b     )=>b.present.length-a.present.length||a.H.id-b.H.id)){
  STR.stats.weighed++;
  const minutes=Math.max(0,(t-Math.max(c.since,dSince))/60);
  const ident=Math.min(STR.identMax,STR.identPerMin*minutes);
  const a     =adopts(town,G,gp,c.H,c.present,ident,press,t,out,cache,pc,c.talked);
  if(a.yes){if(!best||a.W>best.a.W)best={c,a,ident};continue;}
  /* Milling under pressure: each frightened man chooses for himself, and one may go to them alone. */
  if(a.mill){
   for(const j of gp){
    if(!a.vals[j]||a.vals[j].dv<=0||P.age[j]<GM.childAge||P.group[j]!==G.id)continue;
    const h=adopts(town,c.H,c.present,G,[j],ident,press,t,out,{},{pid:c.present[0],ctx:null},c.talked);
    if(h.yes){soloJoin(town,j,c.H,c.present,t,sim);STR.stats.joinedSolo++;if(j===pid)moved=true;}
   }
  }
 }
 if(moved)return'moved';
 if(!best)return null;
 STR.stats.offered++;
 const H=best.c.H,hp=best.c.present;
 const h=adopts(town,H,hp,G,gp,best.ident,press,t,out,{},{pid:hp[0],ctx:null},best.c.talked);
 if(!h.yes){
  STR.stats.refused++;(G.refused||(G.refused={}))[H.id]=t;
  S.townLog(town,t,H.leader>=0&&hp.includes(H.leader)?H.leader:hp[0],'refused',pid,S.townPlaceOf(town,pid),G.id,-1);
  return null;
 }
 /* Both would. Under pressure, when each side decided alone or by its leader, there is nothing to talk over: "come with
    us", and they are one band. Otherwise the merge takes its discussion. */
 const quickA=best.a.how==='alone'||best.a.how==='leader',quickH=h.how==='alone'||h.how==='leader';
 if(press&&quickA&&quickH){S.groupMerge(town,G,gp,H,hp,t,sim);return'merged';}
 const n=gp.length+hp.length,dis=((best.a.dis??(1-best.a.W))*gp.length+(h.dis??(1-h.W))*hp.length)/n;
 const delay=GR.discuss[0]+GR.discuss[1]*Math.sqrt(n*Math.max(0,dis));
 G.pending={t:t+delay,merge:H.id};
 S.townAt(town,t+delay,'group:merge',G.id,{h:H.id,gp:gp.slice(),hp:hp.slice()});
 return'pending';
}
/* One man to another band (milling: he goes on his own). A household he comes to becomes a band with him. */
function soloJoin(town     ,j     ,H     ,hp     ,t     ,sim     ){
 if(H.kind==='emergent'){S.groupJoin(town,H,j,t);S.townLog(town,t,j,'joined',H.leader,S.townPlaceOf(town,j),H.id,-1);return H;}
 const G=S.townGroupOf(town,j);
 return S.groupMerge(town,H,hp,G,[j],t,sim);
}
function together(town     ,gp     ,hp     ,sim     ){
 const P=town.reg.persons;
 if(P.tier[gp[0]]===0&&sim){
  for(const a of gp){const u=sim.unitOf(a);if(!u)continue;for(const b of hp){const v=sim.unitOf(b);if(v&&Math.hypot(u.x-v.x,u.y-v.y)<=STR.voice)return true;}}
  return false;
 }
 return S.townPlaceOf(town,gp[0])===S.townPlaceOf(town,hp[0])&&P.trip[gp[0]]<0&&P.trip[hp[0]]<0;
}
S.townOn('group:merge',(town     ,ev     ,out     )=>{
 const G=town.reg.groups[ev.a],H=town.reg.groups[ev.b.h],P=town.reg.persons;
 if(!G||!H||!G.pending||G.pending.t!==ev.t||G.pending.merge!==H.id)return;
 G.pending=null;
 if(G.ended!=null||H.ended!=null||!STR.on)return;
 const gp=ev.b.gp.filter((m     )=>P.group[m]===G.id&&P.state[m]<=ST.exposed),hp=ev.b.hp.filter((m     )=>P.group[m]===H.id&&P.state[m]<=ST.exposed);
 if(!gp.length||!hp.length)return;
 const sim=S.groupSimOf(town);
 if(!together(town,gp,hp,sim))return;
 const E=S.groupMerge(town,G,gp,H,hp,ev.t,sim);
 /* The new band thinks about what to do now. */
 if(E&&E.leader>=0&&P.state[E.leader]<=ST.exposed)S.townScheduleDecision(town,E.leader,'group',ev.t,.6);
});

/* ---- the leader picker for squads (ai-net.js's hook) ---------------------------------------------------------------- */
S.leaderPicker=S.leaderPicker||{};
S.squadKind=(q     )=>q?q.kind||(q.police?'police':q.group!=null?'group':'military'):'military';
const RANK=['PVT','CPL','SGT','LT','CPT'];
/* Police keep rank: the sergeant over the senior officer over the officer, then training, then time in. */
S.leaderPicker.police=function(squad     ,members     ){
 let best=null,key     =null;
 for(const u of members){
  const k=[RANK.indexOf(u.police&&u.police.rank||u.rank||'PVT'),u.isCommander?1:0,u.person?.training||0,u.person?.serviceMonths||0,-u.id];
  if(!best||k[0]>key[0]||k[0]===key[0]&&(k[1]>key[1]||k[1]===key[1]&&(k[2]>key[2]||k[2]===key[2]&&(k[3]>key[3]||k[3]===key[3]&&k[4]>key[4])))){best=u;key=k;}
 }
 return best?best.id:null;
};
/* A squad that is a town group follows the man the group follows (groups.js's influence). */
S.leaderPicker.group=function(squad     ,members     ){
 const town=this&&this.town;if(!town||squad.group==null)return null;
 const G=town.reg.groups[squad.group];if(!G||G.leader<0)return null;
 const u=members.find((v     )=>v.pid===G.leader);return u?u.id:null;
};

/* ---- O2: a holding group's policies, and a hidden bite (organized M8 §5, M13; S.holdoutFullModel) ---------------------
   INTAKE AND THE BITTEN. A group that holds a place decides, as it decides anything, whom it lets in and what it does
   with one of its own who is bitten. Each grown member present prefers, from his own picture (S.townView):
     the bitten   'out' (put out of the door) when his fear for himself and the others, alarm × (1 − empathy), and a
                  member already turned inside (0.3) pass 0.55; 'isolate' (a room barred from outside) otherwise (EST:
                  organized M8 §5's default; nothing harsher, organized Q1);
     intake       'nobody' at an alarm past 0.85 with his caution (1 − trust) past 0.6; 'inspect' when he believes the
                  bitten turn (bite past 0.3); 'all' otherwise;
   and the group's is the one with the most say behind it (influence in the 'people' domain, groups.js). Decided when it
   starts to hold (holdout.js, groups.js) and again when one of its own has turned inside. The members know it; a
   stranger learns it at the door.
   A HIDDEN BITE (organized M13; Levy et al. 2022: about one in five hid a suspected infection under mild consequences).
   choose.js's one concealment pair (HIDE_BITE, TELL_BITE: K's) is weighed by a bitten member who knows his group's
   policy: telling under 'out' is to be put out alone in the night (his risk + 0.6 × what he believes of the bite, EST),
   under 'isolate' to be parted from his family (relief − 0.15: Mawson 2005, separation is the greater stressor, EST);
   hiding where the door inspects risks being found (P(found) × the policy's cost, and 0.1 for the lie, EST). The pair's
   own terms are K's and are not touched; with no policy known, or the switch off, they are as they were. */
Object.assign(HF,{
 policy:{out:.55,turned:.3,nobody:{alarm:.85,caution:.6},inspect:.3},
 conceal:{outRisk:.6,isolateRelief:-.15,lie:.1,outCost:.6,isolateCost:.1},
 /* Inspection at the door (organized M8 §5; EST): a look at hands, forearms and neck finds a bite with 0.45 (covered
    skin hides it), +0.35 with medical know-how; a strip check, with consent, 0.9 (+0.08); once the signs show (30 % of
    the clock, FICTION) a look finds it with 0.85. */
 find:{look:.45,lookMedical:.35,strip:.9,stripMedical:.08,signs:.85,signsAt:.3}
});
HF.stats=Object.assign(HF.stats||{},{policies:0,out:0,isolate:0,intake:{all:0,inspect:0,nobody:0},concealWeighed:0});
S.groupDecidePolicy=function(town     ,G     ,t     ){
 if(!HF.on||!G)return null;
 const P=town.reg.persons,R=HF.policy;
 const present=living(town,G).filter((m     )=>P.age[m]>=GM.childAge);if(!present.length)return G.policy||null;
 let wOut=0,W=0;const wi={all:0,inspect:0,nobody:0};
 for(const m of present){
  const here=S.townPlaceOf(town,m),w=Math.max(1e-6,S.townInfluence2?S.townInfluence2(town,G,m,'people',t,here):1),v=S.townView(town,m,t);
  W+=w;
  if(v.alarm*(1-P.empathy[m])+(G.turnedInside?R.turned:0)>R.out)wOut+=w;
  wi[v.alarm>R.nobody.alarm&&1-P.trust[m]>R.nobody.caution?'nobody':v.bite>R.inspect?'inspect':'all']+=w;
 }
 const intake=wi.nobody>=wi.inspect&&wi.nobody>=wi.all?'nobody':wi.inspect>=wi.all?'inspect':'all';
 const bitten=wOut>W/2?'out':'isolate';
 const old=G.policy;
 G.policy={intake,bitten,t,support:+(Math.max(wOut,W-wOut)/W).toFixed(2)};
 if(!old||old.intake!==intake||old.bitten!==bitten){HF.stats.policies++;HF.stats[bitten]++;HF.stats.intake[intake]++;}
 return G.policy;
};
/* The policy a person knows: his own group's. */
S.groupPolicyOf=function(town     ,pid     ){if(!HF.on)return null;const G=S.townGroupOf(town,pid);return G&&G.policy||null;};
/* The chance a bite is found at the door, by the keeper's know-how, the check and how far the clock has run. */
S.groupFindBite=function(town     ,pid     ,keeperMedical     ,strip     ,clock     ){
 const F=HF.find;
 if(clock!=null&&clock>=F.signsAt)return Math.max(F.signs,strip?F.strip:0);
 return strip?Math.min(.99,F.strip+F.stripMedical*keeperMedical):Math.min(.95,F.look+F.lookMedical*keeperMedical);
};
{
 const wrapForward=(name     ,fn     )=>{const o=S.options&&S.options.get&&S.options.get(name);if(!o||o._o2)return;const f=o.forward;o._o2=true;o.forward=(ctx     )=>{const r=f(ctx);return HF.on===true?fn(ctx,r):r;};};
 wrapForward('TELL_BITE',(ctx     ,r     )=>{
  const pol=S.groupPolicyOf(ctx.town,ctx.pid);if(!pol)return r;HF.stats.concealWeighed++;
  const C=HF.conceal,b=ctx.view.bite;
  if(pol.bitten==='out')return Object.assign({},r,{riskSelf:(r.riskSelf||0)+C.outRisk*b});
  return Object.assign({},r,{relief:(r.relief||0)+C.isolateRelief});
 });
 wrapForward('HIDE_BITE',(ctx     ,r     )=>{
  const pol=S.groupPolicyOf(ctx.town,ctx.pid);if(!pol)return r;
  const C=HF.conceal,found=pol.intake==='inspect'?S.groupFindBite(ctx.town,ctx.pid,0,false,null):pol.intake==='nobody'?0:.1;
  return Object.assign({},r,{riskSelf:(r.riskSelf||0)+found*((pol.bitten==='out'?C.outCost:C.isolateCost)*ctx.view.bite+C.lie)});
 });
}
})();
