/* GENERATED from src/needs.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Stage 2 (Neighbourhood), K1 — needs: what a person wants, as the terms of the one valuation (STAGE2-PLAN.md §5.5 K1;
   living-agents.md M14, §5.1-5.2; LIVING-PLAN §2.3). Owner: K.

   choose.js values every option the same way at every tier (organized M6, in the shape of Lindell & Perry's PADM). Its
   terms were weighted by traits alone: the same fear of the street whether he had just seen one of them or not, the
   same pull of his child across town at the first minute and the fortieth. Agents M14 makes them NEEDS, each a level
   from 0 to 1 worked out from his view (the row's at Tier 2, the store's on the map) when he decides:

     safe   believed threat here and closing, and his fear; less with company           (People 5.5's own)
     kin    a child, a partner, an old parent believed in danger or not known safe, by   Mawson 2005: people under threat
            how much and for how long apart                                              move toward the familiar
     know   his alarm times how little he is sure of (sources, an official word, how     milling: Wood, Mileti et al. 2018
            old his picture is)
     help   somebody attacked or hurt where he is or next to it, by his empathy and the  Drury, Cocking & Reicher 2009;
            "we" that shared danger makes (his alarm)                                    most rescues are by survivors
     duty   a post (a nurse on her ward, a care worker, an officer)                      (choose.js's duty)
     body   the hours he has been awake past his bedtime, his age, a bite                base §7.4 (the days' needs are
                                                                                         Stage 6's: thirst, food, medicine)
   and the valuation weighs each term by the need it answers:
     V(o) = - λself(0.6 + 0.8 safe) Risk_self - λkin(1 + kin) Risk_kin - λgroup Risk_group + λsave(0.3 + 1.4 help) ΔSurvival
            + λneed(0.75 + 0.5 n(o)) Relief + λhope Hope - λeffort(0.85 + 0.6 body) Effort
   with n(o) the need the option's relief answers (ROUTINE duty; CALL_911, LOOK and following know; GOTO_KIN, CALL_KIN
   kin; HIDE, HOLD, JOIN, LEAVE, GOTO_POLICE safe; HELP help; HOSPITAL body). At the level a need has when its term is in
   play each weight is Stage 1's constant (NEEDS.weight says how), so the same person in the same state values as Stage 1
   did; what changes is that the weights move with what is happening to him.

   TWO OPTIONS (agents §5.1-5.2), registered after choose.js's own so no option's code moves:
     FOLLOW_LEAD  a person in the street or a public place who does not know what to do goes where somebody who looked as
                  if he did went a moment ago (a uniform, a gun, presence, his kin: the cues he can see; Dyer et al.
                  2008), worth more the more he needs to know and the less his own plan is worth. (Named so as not to be
                  choose.js's FOLLOW, which is a member following his household's goal.)
     HELP         choose.js's option, now with somewhere to go: an attack in his place or the next street within two
                  minutes; and somebody already gone to help lowers the risk he believes it carries (another pair of
                  hands), so helpers gather on a rescue.
   SEARCH and FETCH call G's ledger (P.ledgerSearch, P.ledgerTake: STAGE2-PLAN Appendix A) for a man on the map with a
   body need or an empty gun. They are offered only where the ledger answers; until G1 lands it answers nothing, so
   they are never offered (said plainly in UPDATE-LIVING-2-K.md).

   S.needsModel.on is the switch (S.living2Switches). Off, choose.js values as Stage 1 did and the new options are never
   offered. Cost: six levels at each decision, from the view (no lane): EST 1-2 µs a decision. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P_=S.prototype;

const NEEDS=Object.assign(S.needsModel||(S.needsModel={on:true}),{
 serves:{ROUTINE:'duty',HIDE:'safe',HOLD:'safe',GOTO_POLICE:'safe',GOTO_KIN:'kin',JOIN:'safe',LEAVE:'safe',CALL_911:'know',CALL_KIN:'kin',
  LOOK:'know',HELP:'help',HIDE_BITE:'kin',TELL_BITE:'help',HOSPITAL:'body',GO_HOME:'kin',FOLLOW_LEAD:'know',SEARCH:'body',FETCH:'body'},
 /* Each weight is a + b x need (EST): at the level a need has when its term is in play, Stage 1's constant. The risk to
    himself is in play when he believes a threat near (safe about 0.5: 0.6 + 0.8 x 0.5 = 1). His kin's risk is in play
    whenever he believes them in danger, and family first (Mawson 2005): it never weighs less than Stage 1's and up to
    twice as much the longer he has had no word (1 + kin). Relief at a middling need (0.75 + 0.5 x 0.5 = 1); effort as
    Stage 1's when he has been up a while past his bedtime (0.85 + 0.6 x 0.25 = 1). A first measure with kin's at
    0.5 + kin had GOTO_KIN fall from 73 to 30 a night, against the literature: the kin need is about 0.3 when his kin
    are at risk, so the weight sat below Stage 1's exactly when it mattered. */
 weight:{safe:[.6,.8],kin:[1,1],help:[.3,1.4],need:[.75,.5],effort:[.85,.6]},
 kinApart:1800,              // s apart at which not knowing weighs as much as a believed danger (EST)
 helpWithin:120,             // s an attack is close enough in time to go to (EST)
 followWithin:180,           // s a departure is still in sight to follow (EST)
 awakeHours:4,               // hours awake past bedtime at which the body's need is full (EST)
 stats:{decisions:0,follow:0,help:0,helpers:0,search:0,fetch:0,mean:{safe:0,kin:0,know:0,help:0,duty:0,body:0}}
});
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('needsModel'))L.push('needsModel');}
const on=()=>!!NEEDS.on;
const c01=(v     )=>v<0?0:v>1?1:v;

/* ---- the levels ------------------------------------------------------------------------------------------------------ */
S.townNeeds=function(ctx     ){
 const town=ctx.town,P=town.reg.persons,pid=ctx.pid,v=ctx.view,t=ctx.t,PK=S.townPlaceKinds;
 const nerve=P.nerve[pid];
 const company=S.townOcc(town,ctx.here).some((j     )=>j!==pid&&P.state[j]<=S.townStates.exposed&&P.age[j]>=16&&!P.asleep[j]);
 const safe=c01((.65*ctx.need+.45*v.alarm)*(1.15-.3*nerve)*(company?.85:1));
 /* Kin: the danger he believes them in, weighing more the longer he has had no word of them; and a worry with no word. */
 let risk=0;
 for(const k of ctx.kin)risk=Math.max(risk,k.tie*k.risk/1.5);
 const apart=ctx.kin.length?c01((t-(v.kinOkAt>-1e8?v.kinOkAt:t-NEEDS.kinApart))/NEEDS.kinApart):0;
 const kin=c01(risk*(.5+.5*apart)+(v.kinWorry>=1?.25*apart*v.alarm:0)+.1*Math.min(3,v.kinHHWorry||0)*v.alarm);
 const age=v.thrAt>-1e8?t-v.thrAt:Infinity;
 const know=c01(ctx.know+(v.alarm>.2&&age>600?.15*v.alarm:0));
 const help=ctx.helpCell!=null?c01((.35+.65*P.empathy[pid])*(.5+.5*v.alarm)):0;
 const duty=c01(ctx.duty/.7);
 const tod=((t%86400)+86400)%86400,sleepAt=P.sleepAt[pid]%86400;
 const late=tod>=sleepAt?(tod-sleepAt)/3600:tod<6*3600?(tod+86400-sleepAt)/3600:0;
 const body=c01(late/NEEDS.awakeHours+(P.age[pid]>=70?.2:0)+(P.state[pid]===S.townStates.exposed?.3:0));
 const N     ={safe,kin,know,help,duty,body};
 NEEDS.stats.decisions++;const M=NEEDS.stats.mean,k=1/NEEDS.stats.decisions;for(const n in N)M[n]+=(N[n]-M[n])*k;
 return N;
};
/* The valuation with the needs as its weights (above); `o` is the option being valued. */
S.needsValue=function(ctx     ,terms     ,self     ,save     ,L     ,o     ){
 const N=ctx.needs,W=NEEDS.weight,serves=o&&NEEDS.serves[o.name]||'know',nd=N[serves]??N.know;
 return-self*(W.safe[0]+W.safe[1]*N.safe)*(terms.riskSelf||0)-L.kin*(W.kin[0]+W.kin[1]*N.kin)*(terms.riskKin||0)-L.group*(terms.riskGroup||0)
  +save*(W.help[0]+W.help[1]*N.help)*(terms.saved||0)+L.need*(W.need[0]+W.need[1]*nd)*(terms.relief||0)+L.hope*(terms.hope||0)
  -L.effort*(W.effort[0]+W.effort[1]*N.body)*(terms.effort||0);
};

/* ---- what the context gains (choose.js asks, with the model on) ------------------------------------------------------ */
/* Somewhere to help: an attack in his place or the next cell within two minutes (town-contact.js's call context), not on
   his own household (they are his kin, not his rescue). */
S.needsContext=function(ctx     ){
 const town=ctx.town,C=town.contact,cc=C&&C.callCtx&&C.callCtx[ctx.pid];
 if(cc&&cc.kind!=='shots'&&cc.kind!=='household'&&ctx.t-cc.t<=NEEDS.helpWithin&&cc.cell>=0){
  const here=S.townPlaceCell(town,ctx.here);
  if(here>=0&&S.townCellDist(town.plan,here,cc.cell)<=1)ctx.helpCell=cc.cell;
 }
 ctx.needs=S.townNeeds(ctx);
};

/* ---- departures, for following (choose.js's go() records them) -------------------------------------------------------- */
const ND=(town     )=>town.needs||(town.needs={left:{}});
S.needsLeft=function(town     ,members     ,fromKey     ,toKey     ,code     ,t     ){
 if(!on()||fromKey==null||fromKey<0||toKey==null||toKey<0)return;
 const P=town.reg.persons,SK=S.townSkills,lead=members[0];
 /* What the one who went looked like: a uniform, a gun, presence (EST cue weights, agents §5.1). */
 const cue=Math.min(1,(P.skills[lead]&SK.police?.6:0)+(P.gun[lead]>0?.25:0)+.4*P.presence[lead]+.2*P.initiative[lead]+(members.length>1?.1:0));
 ND(town).left[fromKey]={to:toKey,t,lead,cue,code,n:members.length};
};

/* Who has gone to help at a cell in the last two minutes (choose.js's HELP asks: another pair of hands lowers the risk). */
S.needsHelpers=function(town     ,cell     ,t     ,except     ){const H=ND(town).help&&ND(town).help[cell];if(!H)return 0;let n=0;for(const h of H)if(h.pid!==except&&t-h.t<=NEEDS.helpWithin)n++;return n;};
S.needsHelped=function(town     ,cell     ,t     ,pid     ){const D=ND(town),H=(D.help||(D.help={}))[cell]||(D.help[cell]=[]);
 const before=S.needsHelpers(town,cell,t,pid);NEEDS.stats.help++;if(before)NEEDS.stats.helpers++;
 H.push({pid,t});while(H.length&&t-H[0].t>NEEDS.helpWithin)H.shift();};

/* ---- the options (registered by choose.js at its end, after its own) ------------------------------------------------- */
S.needsRegister=function(){
 const PK=S.townPlaceKinds,ST=S.townStates;
 const able=(ctx     )=>{const P=ctx.town.reg.persons;return P.age[ctx.pid]>=12&&P.state[ctx.pid]<=ST.exposed&&P.fit[ctx.pid]>.18;};
 const lastLeft=(ctx     )=>{const L=ctx.town.needs&&ctx.town.needs.left[ctx.here];return L&&ctx.t-L.t<=NEEDS.followWithin&&L.lead!==ctx.pid&&L.to!==ctx.here?L:null;};
 S.options.register('FOLLOW_LEAD',{
  available:(ctx     )=>on()&&!!ctx.needs&&able(ctx)&&ctx.view.alarm>.15&&(S.townPlaceKind(ctx.here)===PK.cell||S.townPlaceKind(ctx.here)===PK.site)&&!!lastLeft(ctx),
  forward:(ctx     )=>{const L=lastLeft(ctx),town=ctx.town,P=town.reg.persons;
   const kinLead=P.hh[L.lead]>=0&&P.hh[L.lead]===P.hh[ctx.pid];
   const dist=S.townCellDist(town.plan,S.townPlaceCell(town,ctx.here),S.townPlaceCell(town,L.to));
   return{riskSelf:S.townRouteRisk(ctx,L.to,false)*.8,riskKin:0,relief:(.2+.6*(kinLead?1:L.cue))*(.3+.7*ctx.needs.know),hope:(.1+.3*L.cue)*ctx.need,effort:.15+.04*dist};},
  act:(ctx     )=>{const L=lastLeft(ctx),P=ctx.town.reg.persons;if(!L)return;NEEDS.stats.follow++;
   P.planTgt[ctx.pid]=L.to;
   S.townTrip(ctx.town,[ctx.pid],L.to,{t:ctx.t,car:false,why:'following',out:ctx.out,purpose:S.townOptionCode('FOLLOW_LEAD')});
   P.plan[ctx.pid]=S.townOptionCode('FOLLOW_LEAD');}
 });
 /* SEARCH and FETCH: G's ledger, on the map, where it answers. */
 const ledger=(ctx     )=>{if(!ctx.sim||!ctx.sim.ledgerSearch)return null;const u=ctx.sim.unitOf?ctx.sim.unitOf(ctx.pid):null;if(!u)return null;
  const B=ctx.sim.buildingWith?ctx.sim.buildingWith(u):null;if(!B)return null;const room=ctx.sim.roomAt?ctx.sim.roomAt(B,u.x,u.y):null;
  const r=ctx.sim.ledgerSearch(u,room);return r&&r.containers&&r.containers.length?{u,r}:null;};
 S.options.register('SEARCH',{
  available:(ctx     )=>on()&&!!ctx.needs&&ctx.needs.body>.4&&able(ctx)&&!!ledger(ctx),
  forward:(ctx     )=>{const g=ledger(ctx);return{riskSelf:ctx.stay,relief:.4*ctx.needs.body,effort:.1+(g?g.r.seconds/600:.2)};},
  act:(ctx     )=>{const g=ledger(ctx);if(g){NEEDS.stats.search++;g.u.searching={until:ctx.sim.time+g.r.seconds,containers:g.r.containers};}}
 });
 S.options.register('FETCH',{
  available:(ctx     )=>on()&&!!ctx.needs&&able(ctx)&&!!ctx.sim&&!!ledger(ctx)&&ledger(ctx) .r.containers.some((c     )=>c.cats&&(c.cats.rounds||c.cats.meds||c.cats.water)),
  forward:(ctx     )=>({riskSelf:ctx.stay,relief:.3*Math.max(ctx.needs.body,ctx.needs.safe),effort:.15}),
  act:(ctx     )=>{const g=ledger(ctx);if(!g)return;const c=g.r.containers.find((c     )=>c.cats&&(c.cats.rounds||c.cats.meds||c.cats.water));if(!c)return;
   const cat=c.cats.rounds?'rounds':c.cats.meds?'meds':'water';const got=ctx.sim.ledgerTake(g.u,c,cat,cat==='rounds'?20:1);if(got)NEEDS.stats.fetch++;}
 });
};
})();
