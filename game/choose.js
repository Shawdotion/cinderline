/* GENERATED from src/choose.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — what a person does: one choice function at every level of detail (LIVING-PLAN §2.3, §6.4; living-organized.md
   M6; living-agents.md M14; living-population.md §6). Owner: D.

   ONE VALUATION. Every person, at every tier, values his options the same way (organized M6, in the shape of Lindell &
   Perry's Protective Action Decision Model):

     V(o) = - λself·Risk_self(o) - Σ tie·λkin·Risk_kin(o) - λgroup·Risk_group(o) + λsave·ΣΔSurvival(o)
            + λneed·Relief(o) + λhope·Hope(o) - λeffort·Effort(o)

   with agents M14's needs as its terms: *safe* weights Risk_self (by his nerve), *kin* weights Risk_kin (the same large
   weight for everybody: Mawson 2005, family first), *know* is the value of looking, asking and calling (milling: Wood,
   Mileti et al. 2018), *help* weights λsave (by his empathy: Drury, Cocking & Reicher 2009), *duty* is a worker's or an
   officer's tie to his post. Its inputs differ by tier (S.townView: the row's view far off, the store on the map), its
   arithmetic does not: a person promoted and demoted with nothing happening to him makes the same next choice, at the
   same time, on the same dice, as one never promoted (R2).

   THE OPTION LIBRARY (S.options.register; Stage 1): ROUTINE, HIDE, HOLD (fortify here), GOTO_POLICE, GOTO_KIN (fetch or
   rescue; also the one desertion path: a worker's or an officer's kin against his duty), JOIN (a neighbour's spot), LEAVE
   (with its four conditions, LIVING-PLAN §6.4: kin accounted for, confirmation, a car, a destination), CALL_911, CALL_KIN
   (redialling is the same option valued again after a failure: Cohen 1957's retrial, from people), LOOK (convergence:
   Fritz & Mathewson 1957), HELP, HIDE_BITE and TELL_BITE (the one concealment pair: organized M13's valuation with agents'
   inputs; nothing to hide before he believes the bitten turn), HOSPITAL, GO_HOME. Households choose among the group
   options together (groups.js); the rest each person chooses for himself.

   WHEN. A decision is scheduled when something salient reaches him, after his own latency: waking, hearing the message
   out, then thinking it through (minds.js's thinking time, a person's: longer under stress, shorter for a rehearsed
   response: a nurse, an officer, a veteran), and computed at its due time from the state then (minds.js:28-30). While he
   is frightened he thinks again every minute or so. A town-wide event therefore spreads over the minutes a town really
   takes (R26). If the threat arrives before his plan is ready he is still standing there: Leach 2004's freezing is this
   delay, not a percentage.

   THE CHOICE is drawn from his own dice (S.townRand), more decisively the steadier he is (a softmax whose temperature
   falls with nerve).

   CALLS. People place calls through S.townCallLine (phones.js, C's, replaces it at load: it loads after this file). Until
   then a stand-in line carries them with no network (every call connects) into a 911 centre of three call-takers, first
   in first out, who answer in about 10 s when free and talk for 70-130 s; a caller left waiting gives up after his own
   patience (EST 60-180 s). Whatever line is loaded reports back through S.townCallResult(town, id, result, t, info).

   S.chooseModel.on is the switch (in S.livingSwitches). Off, nobody decides anything: everybody keeps his routine. */
(function(){
'use strict';
const {Simulation:S}=CinderSim,P_=S.prototype;

const CHOOSE     ={
 on:true,
 /* The λ of the valuation (organized M6; all EST, published). */
 lambda:{self:1.2,kin:1.6,group:.5,save:.7,need:1,hope:.7,effort:.4},
 /* Thinking time, seconds (a person's: minds.js's form). A rehearsed response (nurse, officer, veteran) takes this share. */
 think:{base:3,perOption:.3,min:1.5,max:25,rehearsed:.45,stress:.9},
 hear:[4,15],                    // seconds to take in what he was told or saw, before thinking (EST; Wood et al. 2018)
 again:[120,300],                // seconds: a frightened person thinks again this often (EST)
 inertia:.15,                     // the value margin what he is already doing keeps (EST: status quo, normalcy)
 temperature:[.01,.05],
 /* Each person's own lasting leanings (some people call, some never would; some go to look): a fixed offset per
    option from his dice, the same at every tier and every review, so his choices are his and not a fresh coin each
    time he thinks again (EST spread). */
 taste:.08,           // softmax temperature from steady (nerve 1) to shaky (nerve 0)
 kinTies:{child:1.3,household:1,kinHousehold:.5},
 kinHorizon:2,
 /* What he believes about the place he is in, as a share of the hazard where the threat is (EST). */
 shelter:{dwelling:.45,site:.55,cell:1.3,trip:.5,barred:.2},
 line:{takers:3,answer:10,talk:[70,130],patience:[60,180],kinTalk:[40,150]},
 stats:{decisions:0,byOption:{},calls911:0,callsKin:0,answered:0,abandoned:0,uniqueCallers:0,attempts:0,unique911:0,attempts911:0,tier0:0}
};
S.chooseModel=CHOOSE;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('chooseModel'))L.push('chooseModel');}

const PK=S.townPlaceKinds,ST=S.townStates,R=S.townRoles,SK=S.townSkills;
const FR=S.townFrameCode;

/* ---- the option library ---------------------------------------------------------------------------------------- */
const OPTS       =[],BYNAME     ={};
S.options={
 register(name     ,spec     ){
  if(BYNAME[name])throw new Error('options: '+name+' is registered twice (one path each, R2)');
  spec.name=name;spec.code=OPTS.length;OPTS.push(spec);BYNAME[name]=spec;return spec.code;
 },
 get(name     ){return BYNAME[name]||null;},
 byCode(c     ){return OPTS[c]||null;},
 list(){return OPTS.slice();}
};
S.townOptionName=(c     )=>OPTS[c]?OPTS[c].name:'?';
S.townOptionCode=(name     )=>BYNAME[name]?BYNAME[name].code:-1;

/* ---- what he believes, as hazard -------------------------------------------------------------------------------- */
/* The hazard he believes in at a cell: what he thinks it is × how frightened × how fresh × how near the believed place
   × how many (0 .. about 1.5). */
function hazardAt(ctx     ,cell     ){
 const v=ctx.view;if(v.thrCell<0||cell<0)return v.frame>=0?.04*v.alarm:0;
 const fresh=Math.pow(.5,Math.max(0,ctx.t-v.thrAt)/S.knowModel.threatHalfLife);
 const d=S.townCellDist(ctx.town.plan,cell,v.thrCell);
 return S.townFrameWeight(v.frame)*(.3+.7*v.alarm)*fresh*CinderDMath.exp(-d/1.5)*(1+.3*CinderDMath.log10(Math.max(1,v.thrN)));
}
S.townHazardAt=hazardAt;
function shelterOf(ctx     ,key     ){
 const k=S.townPlaceKind(key),C=CHOOSE.shelter;
 if(k===PK.dwelling){const d=ctx.town.plan.dwellings[S.townPlaceId(key)],hh=d.household>=0?ctx.town.reg.households[d.household]:null;return hh&&hh.barred?C.barred:C.dwelling;}
 return k===PK.site?C.site:k===PK.cell?C.cell:C.trip;
}
function stayRisk(ctx     ,key     ){return hazardAt(ctx,S.townPlaceCell(ctx.town,key))*shelterOf(ctx,key);}
/* The risk of going from here to a place: the worst believed hazard along the way × how long he is out in it. */
function routeRisk(ctx     ,toKey     ,car     ){
 const town=ctx.town,a=S.townPlaceCell(town,ctx.here),b=S.townPlaceCell(town,toKey);
 if(a<0||b<0)return .5;
 const path=S.townCellPath(town.plan,a,b,true);let worst=hazardAt(ctx,a);
 for(const c of path)worst=Math.max(worst,hazardAt(ctx,c));
 const mins=path.length*(car?.15:1.3);
 return worst*(car?.5:1.3)*Math.min(2,.4+mins/8)*(car?1:lessonF(ctx,'slow',.4));
}
S.townRouteRisk=routeRisk;
/* The members of his household who are not with him, and how much he fears for each (the K term from his view and
   where they should be). */
function absentKin(ctx     ){
 const town=ctx.town,P=town.reg.persons,hh=ctx.hh;if(!hh)return[];
 const out=[];
 for(const m of hh.members){
  if(m===ctx.pid||P.state[m]>ST.exposed&&P.state[m]!==ST.gone)continue;
  if(P.state[m]===ST.gone)continue;
  const at=S.townPlaceOf(town,m);if(at===ctx.here)continue;
  const tie=P.age[m]<18?CHOOSE.kinTies.child:CHOOSE.kinTies.household;
  const cell=S.townPlaceCell(town,at);
  const w=ctx.view.kinWorry,base=w>=3?.9:w===2?.6:w===1?.15:0;
  /* What could happen to them where they are over the next while (they stay there until somebody comes: EST twice
     what a man risks on the few minutes of his way to them). */
  out.push({pid:m,key:at,cell,tie,risk:Math.min(3,(base+hazardAt(ctx,cell)*(P.placeK[m]===PK.cell||P.placeK[m]===PK.trip?1.3:.6))*CHOOSE.kinHorizon)});
 }
 return out;
}
const kinRisk=(kin     ,factor     ,except      )=>{let s=0;for(const k of kin)s+=k.tie*k.risk*(except&&except(k)?factor:1);return s;};
S.townAbsentKin=absentKin;

/* ---- the valuation --------------------------------------------------------------------------------------------- */
function makeCtx(town     ,pid     ,t     ,extra      ){
 const P=town.reg.persons,home=S.townHomeKey(town,pid),hh=S.townHousehold(town,pid);
 let here=S.townPlaceOf(town,pid);
 /* K1 (S.needsModel; O's request k-2): on the map he values his options from where he stands, not from the place his row
    was promoted from (a man in the street beside an attack is not behind his own front door). */
 if(S.needsModel&&S.needsModel.on&&extra&&extra.sim&&P.tier[pid]===0&&S.townPlaceOnMap){const u=extra.sim.unitOf?extra.sim.unitOf(pid):null;if(u){const k=S.townPlaceOnMap(extra.sim,town,u);if(k>=0)here=k;}}
 const ctx={town,pid,t,here,home,hh,view:S.townView(town,pid,t),sim:null,group:null,callCtx:town.contact&&town.contact.callCtx[pid]||null,...(extra||{})};
 ctx.kin=absentKin(ctx);
 ctx.atHome=here===home;
 ctx.stay=stayRisk(ctx,here);
 /* How much protection he feels he needs where he is: what makes a protective move worth hoping for (PADM: no action
    without a threat perceived). */
 ctx.need=Math.min(1,4*hazardAt(ctx,S.townPlaceCell(town,here)));
 ctx.know=Math.max(0,ctx.view.alarm*(1-Math.min(1,ctx.view.srcs/2+(ctx.view.official?1:0))));
 ctx.duty=P.placeK[pid]===PK.site&&P.work[pid]>=0&&town.plan.buildings[town.plan.workplaces[P.work[pid]].building].site===P.placeId[pid]?
  (P.role[pid]===R.hospitalStaff||P.role[pid]===R.careStaff||P.role[pid]===R.officer?.7:.3):0;
 /* Stage 2, K1 (S.needsModel, needs.js): his needs, and somewhere to help. */
 if(S.needsModel&&S.needsModel.on&&S.needsContext)S.needsContext(ctx);
 return ctx;
}
S.townCtx=makeCtx;
function valueOf(ctx     ,terms     ,o      ){
 const L=CHOOSE.lambda,P=ctx.town.reg.persons,pid=ctx.pid;
 const self=L.self*(1.4-.8*P.nerve[pid]),save=L.save*(.4+.8*P.empathy[pid]);
 /* K1: the needs as the terms' weights (needs.js). */
 if(ctx.needs&&S.needsValue)return S.needsValue(ctx,terms,self,save,L,o);
 return-self*(terms.riskSelf||0)-L.kin*(terms.riskKin||0)-L.group*(terms.riskGroup||0)+save*(terms.saved||0)
  +L.need*(terms.relief||0)+L.hope*(terms.hope||0)-L.effort*(terms.effort||0);
}
S.townValue=valueOf;
/* His lasting leaning toward an option: a pure function of the town's seed, his id and the option (no draw is used up). */
function taste(town     ,pid     ,code     ){const a=Math.max(1e-9,S.livingDice(town.seed,0x20000000+pid,code*2)),b=S.livingDice(town.seed,0x20000000+pid,code*2+1);return CHOOSE.taste*Math.sqrt(-2*CinderDMath.ln(a))*CinderDMath.cos(2*Math.PI*b);}
S.townTaste=taste;
/* Every option available to him now, valued (LIVING-PLAN Appendix B: P.valueOptions). `only` limits to group options
   (true), personal options (false) or all (undefined). */
S.townValueOptions=function(town     ,pid     ,ctx     ,only     ){
 ctx=ctx||makeCtx(town,pid,town.clock.t);
 const out=[];
 for(const o of OPTS){
  if(only!=null&&!!o.group!==only)continue;
  if(!o.available(ctx))continue;
  const terms=o.forward(ctx);
  out.push({name:o.name,code:o.code,V:valueOf(ctx,terms,o)+taste(town,pid,o.code),terms});
 }
 return out;
};
/* The draw among valued options: a softmax on his own dice, decisive when he is steady. */
S.townPick=function(town     ,pid     ,vals     ){
 if(!vals.length)return null;
 const P=town.reg.persons,T=CHOOSE.temperature,tau=T[0]+(T[1]-T[0])*(1-P.nerve[pid]);
 let m=-Infinity;for(const v of vals)m=Math.max(m,v.V);
 let s=0;const w=vals.map((v     )=>{const e=CinderDMath.exp((v.V-m)/tau);s+=e;return e;});
 let x=S.townRand(town,pid)*s;
 for(let i=0;i<vals.length;i++){x-=w[i];if(x<=0)return vals[i];}
 return vals[vals.length-1];
};

/* ---- scheduling (R26) ------------------------------------------------------------------------------------------- */
S.townThinkingTime=function(town     ,pid     ,nOptions     ){
 const P=town.reg.persons,K=CHOOSE.think;
 const rehearsed=(P.skills[pid]&(SK.police|SK.nurse|SK.exmil))?K.rehearsed:1;
 const stress=P.alarm[pid]*(1-P.nerve[pid]);
 return Math.min(K.max,Math.max(K.min,(K.base+K.perOption*(nOptions||8))*rehearsed*(1+K.stress*stress)));
};
const WHY     ={learned:1,review:2,woke:3,arrived:4,call:5,attacked:6,group:7,promoted:8,battle:9};
S.townDecisionWhy=WHY;
S.townScheduleDecision=function(town     ,pid     ,why     ,t     ,sal     ){
 if(!CHOOSE.on)return;
 const P=town.reg.persons;
 if(P.state[pid]>ST.exposed||P.asleep[pid]||P.age[pid]<12&&P.role[pid]!==R.pupil)return;
 if(P.role[pid]===R.careResident||P.role[pid]===R.patient)return;
 /* K3: one out of town (on his way in, or gone) decides nothing in it until he is back: a text or a post that reaches
    him there is taken in, not acted on here (with K3's models on; off, as the release). */
 if(P.placeK[pid]===PK.gone&&(town.arr3||S.phonesFullModel&&S.phonesFullModel.on))return;
 /* His latency: taking it in, then thinking it through, from his own state now; not sooner than three seconds after the
    last decision unless he was attacked. */
 /* Something faint or half-heard is attended to later than something that changes everything (attention: a man stops
    what he is doing for a scream in the room, and finishes his programme before he wonders about a pop across town). */
 const hear=why==='attacked'?0:(CHOOSE.hear[0]+S.townRand(town,pid)*(CHOOSE.hear[1]-CHOOSE.hear[0]))*(1+2*(1-Math.min(1,sal??1)));
 let due=t+hear+S.townThinkingTime(town,pid,8);
 if(why!=='attacked')due=Math.max(due,P.lastDecide[pid]+3);
 if(P.decideAt[pid]<=due&&P.decideAt[pid]>t)return;
 P.decideAt[pid]=due;P.decideWhy[pid]=WHY[why]||0;
 if(P.tier[pid]===2)S.townAt(town,due,'person:decide',pid,due);
 else if(S.townTier0Decision)S.townTier0Decision(town,pid,due);
};
/* A decision at its due time. At Tier 2 the town heap calls it; at Tier 0 the battle does (town-lod.js), with the same
   arguments and the same arithmetic. */
S.townDecide=function(town     ,pid     ,t     ,out     ,extra     ){
 const P=town.reg.persons;
 P.decideAt[pid]=Infinity;P.lastDecide[pid]=t;
 if(!CHOOSE.on||P.state[pid]>ST.exposed||P.asleep[pid])return null;
 if(P.placeK[pid]===PK.gone&&(town.arr3||S.phonesFullModel&&S.phonesFullModel.on))return null;   // K3: out of town (above)
 CHOOSE.stats.decisions++;
 const ctx=makeCtx(town,pid,t,{out,...(extra||{})});
 /* With his household and awake: the group's options are the household's (groups.js), his own are his. */
 let vals;
 if(S.townGroupDecide&&ctx.hh&&S.townGroupsModel&&S.townGroupsModel.on){
  const G=S.townGroupDecide(town,pid,t,out,ctx);
  vals=S.townValueOptions(town,pid,ctx,G?false:undefined);
  if(G&&G.goal){
   /* Following the group's goal is itself an option, worth what that goal is worth to him. */
   const o=S.options.get(G.goal.type);
   if(o&&o.available(ctx)){const terms=o.forward(ctx);vals.push({name:'FOLLOW',code:-1,V:valueOf(ctx,terms,o)+.05,terms,follow:G.goal.type});}
   else vals.push({name:'FOLLOW',code:-1,V:valueOf(ctx,{riskSelf:ctx.stay}),terms:{},follow:G.goal.type});
  }
 }else vals=S.townValueOptions(town,pid,ctx);
 /* Status quo (normalcy): what he is already doing keeps a small margin, so a review with nothing new seldom turns him
    round, and only something that really changes the values does. */
 const cur=P.plan[pid];
 for(const v of vals)if(v.code===cur||v.name==='FOLLOW'&&S.townOptionCode(v.follow)===cur)v.V+=CHOOSE.inertia;
 const pick=S.townPick(town,pid,vals);
 if(!pick)return null;
 let code=pick.code;
 if(pick.name==='FOLLOW'){code=S.townOptionCode(pick.follow);P.plan[pid]=code;}
 else{
  const o     =OPTS[code];
  CHOOSE.stats.byOption[o.name]=(CHOOSE.stats.byOption[o.name]||0)+1;
  const li=S.townLog?S.townLog(town,t,pid,'decided',-1,ctx.here,code,P.learnLog[pid]):-1;
  ctx.logIndex=li;
  if(o.act)o.act(ctx,out);
 }
 /* Frightened, he thinks again in a minute or so. */
 if(S.townAlarmNow(town,pid,t)>.3&&P.state[pid]<=ST.exposed&&P.tier[pid]===2){
  const a=CHOOSE.again,again=t+a[0]+S.townRand(town,pid)*(a[1]-a[0]);
  if(P.decideAt[pid]>again){P.decideAt[pid]=again;P.decideWhy[pid]=WHY.review;S.townAt(town,again,'person:decide',pid,again);}
 }
 return{name:pick.name==='FOLLOW'?'FOLLOW '+pick.follow:pick.name,code,V:pick.V,options:vals.length};
};
S.townOn('person:decide',(town     ,ev     ,out     )=>{
 const P=town.reg.persons,pid=ev.a;
 if(P.decideAt[pid]!==ev.b||P.tier[pid]!==2)return;   // superseded, or on the map now (the battle decides for him)
 S.townDecide(town,pid,ev.t,out);
});
/* LIVING-PLAN Appendix B's names, for the battle. */
P_.valueOptions=function(pid     ,ctx     ){return this.town?S.townValueOptions(this.town,pid,ctx?{...makeCtx(this.town,pid,this.town.clock.at0+this.time),...ctx}:null):[];};
P_.scheduleDecision=function(pid     ,reason     ){if(this.town)S.townScheduleDecision(this.town,pid,reason||'battle',this.town.clock.at0+this.time,.5);};

/* ---- what the further lessons do to a choice (K1, S.talkModel; agents M13) ---------------------------------------
   Each lesson moves the decisions it is about, through the risk he sees (EST weights, each at most about a fifth either
   way, so a lesson leans a choice and never makes it): believing keeping still hides you makes hiding look safer;
   believing they break doors makes a barricade look less safe, believing a barred door holds them more; believing they
   cannot run makes the walk to somewhere else look shorter; believing they are still people, sick and not dead, makes
   going to look, or to help, look less dangerous (the dangerous misreading). With the model off every factor is 1. */
const lessonF=(ctx     ,name     ,w     )=>{if(!(S.talkModel&&S.talkModel.on))return 1;const v=ctx.view[name];return v==null?1:1-w*(v-.5);};
S.townLessonFactor=lessonF;
/* ---- the options --------------------------------------------------------------------------------------------- */
const P0=(town     )=>town.reg.persons;
const able=(ctx     )=>{const P=P0(ctx.town);return P.age[ctx.pid]>=16&&P.state[ctx.pid]<=ST.exposed&&P.fit[ctx.pid]>.18;};
const site=(town     ,kind     )=>town.plan.sites.find((s     )=>s.kind===kind);
const hasCar=(ctx     )=>!!(ctx.hh&&ctx.hh.cars>0&&ctx.atHome);
/* Who goes with him: the household members here and awake (a family moves as a unit). */
const withHim=(ctx     )=>{const P=P0(ctx.town);return S.townOcc(ctx.town,ctx.here).filter((j     )=>j===ctx.pid||P.hh[j]>=0&&P.hh[j]===P.hh[ctx.pid]&&P.state[j]<=ST.exposed&&P.tier[j]===2&&P.trip[j]<0);};
const go     =(ctx     ,members     ,toKey     ,car     ,code     )=>{const P=P0(ctx.town);for(const j of members)P.plan[j]=code;
 /* K1: who saw him go, and where (needs.js: a man who does not know what to do may follow). */
 if(S.needsModel&&S.needsModel.on&&S.needsLeft)S.needsLeft(ctx.town,members,ctx.here,toKey,code,ctx.t);
 return S.townTrip(ctx.town,members,toKey,{t:ctx.t,car,why:OPTS[code].name,out:ctx.out,purpose:code});};

S.options.register('ROUTINE',{
 available:()=>true,
 forward:(ctx     )=>({riskSelf:ctx.stay,riskKin:kinRisk(ctx.kin,1),relief:ctx.duty*.6}),
 act:(ctx     )=>{const P=P0(ctx.town);if(P.plan[ctx.pid]!==OPTS[0].code&&ctx.view.alarm<.25)P.plan[ctx.pid]=0;
  /* At night a man left standing in the street goes on with his evening: home. */
  if(!ctx.sim&&S.townPlaceKind(ctx.here)===PK.cell&&ctx.home>=0&&P.trip[ctx.pid]<0)go(ctx,[ctx.pid],ctx.home,false,BYNAME.GO_HOME.code);}
});
S.options.register('HIDE',{group:true,
 available:(ctx     )=>ctx.view.alarm>.2&&S.townPlaceKind(ctx.here)!==PK.cell&&S.townPlaceKind(ctx.here)!==PK.trip,
 forward:(ctx     )=>({riskSelf:ctx.stay*(.85-.45*ctx.view.noise)*lessonF(ctx,'still',.4),riskKin:kinRisk(ctx.kin,1),effort:.05,relief:ctx.duty*.4}),
 act:(ctx     )=>{const P=P0(ctx.town);P.plan[ctx.pid]=BYNAME.HIDE.code;if(ctx.hh&&ctx.atHome&&(ctx.view.noise>.3||S.talkModel&&S.talkModel.on&&ctx.view.still>.6)){ctx.hh.dark=1;S.townRefreshLights(ctx.town,ctx.hh.id);}}
});
S.options.register('HOLD',{group:true,
 available:(ctx     )=>ctx.view.frame>=0&&ctx.view.alarm>.3&&S.townPlaceKind(ctx.here)===PK.dwelling&&able(ctx),
 forward:(ctx     )=>{const P=P0(ctx.town),barred=ctx.hh&&ctx.hh.barred;
  const hands=S.townOcc(ctx.town,ctx.here).filter((j     )=>S.townAble(ctx.town,j)).length;
  const armed=S.townOcc(ctx.town,ctx.here).some((j     )=>P.gun[j]>0&&P.age[j]>=18)?1:0;
  return{riskSelf:(hazardAt(ctx,S.townPlaceCell(ctx.town,ctx.here))*(barred?CHOOSE.shelter.barred:.28-.06*armed)+(barred?0:.04))*lessonF(ctx,'doors',.4),
   riskKin:kinRisk(ctx.kin,1),effort:barred?.02:Math.max(.08,.35/Math.max(1,hands)),hope:.15*armed*ctx.need};},
 act:(ctx     )=>{const P=P0(ctx.town);P.plan[ctx.pid]=BYNAME.HOLD.code;if(ctx.sim){if(S.townHoldOnMap)S.townHoldOnMap(ctx);return;}if(S.townHoldStart)S.townHoldStart(ctx.town,ctx.pid,ctx.here,ctx.t,ctx.out,ctx.logIndex);}
});
S.options.register('GOTO_POLICE',{group:true,
 available:(ctx     )=>ctx.view.alarm>.4&&ctx.view.frame>=0&&!!site(ctx.town,'police')&&able(ctx)&&S.townPlaceKind(ctx.here)!==PK.trip&&ctx.here!==S.townPlace(PK.site,site(ctx.town,'police').id),
 forward:(ctx     )=>{const s=site(ctx.town,'police'),to=S.townPlace(PK.site,s.id),P=P0(ctx.town);
  return{riskSelf:routeRisk(ctx,to,hasCar(ctx))+hazardAt(ctx,s.cell)*.3,riskKin:kinRisk(ctx.kin,1),hope:(.15+.5*P.trust[ctx.pid])*ctx.need,
   effort:.3+S.townCellDist(ctx.town.plan,S.townPlaceCell(ctx.town,ctx.here),s.cell)*(hasCar(ctx)?.01:.05)};},
 act:(ctx     )=>{const s=site(ctx.town,'police');go(ctx,withHim(ctx),S.townPlace(PK.site,s.id),hasCar(ctx),BYNAME.GOTO_POLICE.code);}
});
/* GO TO KIN: the one desertion path (R2). A worker or an officer at his post weighs his kin here against his duty (the
   ROUTINE option's relief, his `duty`): there is no other rule for leaving a post. */
S.options.register('GOTO_KIN',{
 available:(ctx     )=>able(ctx)&&ctx.kin.some((k     )=>k.risk>.12)&&S.townPlaceKind(ctx.here)!==PK.trip,
 forward:(ctx     )=>{const k=ctx.kin.reduce((a     ,b     )=>b.tie*b.risk>a.tie*a.risk?b:a);
  return{riskSelf:routeRisk(ctx,k.key,hasCar(ctx))+hazardAt(ctx,k.cell)*.5,riskKin:kinRisk(ctx.kin,.35,(x     )=>x===k),
   effort:.1+S.townCellDist(ctx.town.plan,S.townPlaceCell(ctx.town,ctx.here),k.cell)*(hasCar(ctx)?.01:.04)};},
 act:(ctx     )=>{const k=ctx.kin.reduce((a     ,b     )=>b.tie*b.risk>a.tie*a.risk?b:a),P=P0(ctx.town);
  P.planTgt[ctx.pid]=k.pid;go(ctx,[ctx.pid],k.key,hasCar(ctx),BYNAME.GOTO_KIN.code);}
});
S.options.register('JOIN',{group:true,
 available:(ctx     )=>!!(S.townSpotsKnown&&S.townSpotsKnown(ctx).length)&&able(ctx)&&ctx.view.alarm>.3,
 forward:(ctx     )=>{const best=S.townSpotsKnown(ctx)[0];
  return{riskSelf:routeRisk(ctx,best.key,false)+hazardAt(ctx,best.cell)*(best.armed?.14:.3),riskKin:kinRisk(ctx.kin,1),
   hope:(.2+.45*best.armed+.03*Math.min(10,best.size))*ctx.need,effort:.2+S.townCellDist(ctx.town.plan,S.townPlaceCell(ctx.town,ctx.here),best.cell)*.05};},
 act:(ctx     )=>{const best=S.townSpotsKnown(ctx)[0],P=P0(ctx.town);for(const j of withHim(ctx))P.planTgt[j]=best.group;
  go(ctx,withHim(ctx),best.key,false,BYNAME.JOIN.code);}
});
/* LEAVE needs all four (LIVING-PLAN §6.4, R13): kin accounted for (nobody of the household away and feared for);
   confirmation (two independent sources, or one official); a car at hand; a believed destination (kin outside the town,
   or an exit an official named). Without any one of them it is not an option at all. */
S.options.register('LEAVE',{group:true,
 available:(ctx     )=>{const v=ctx.view;return able(ctx)&&ctx.view.frame>=FR.sick&&ctx.kin.every((k     )=>k.risk<.12)&&(v.srcs>=2||v.official)&&hasCar(ctx)&&!!(ctx.hh.away||v.official&&ctx.town.official&&ctx.town.official.order==='evacuate');},
 forward:(ctx     )=>({riskSelf:routeRisk(ctx,S.townPlace(PK.gone,0),true)*.6+.05,riskKin:kinRisk(ctx.kin,1),hope:(.25+.35*(ctx.view.official?1:0)+.2*(ctx.hh.away?1:0))*Math.max(ctx.need,ctx.view.official?.6:0),effort:.45}),
 act:(ctx     )=>{const P=P0(ctx.town),m=withHim(ctx);go(ctx,m,S.townPlace(PK.gone,0),true,BYNAME.LEAVE.code);
  if(S.townLog)S.townLog(ctx.town,ctx.t,ctx.pid,'left',-1,ctx.here,ctx.view.official?1:0,ctx.logIndex);}
});
const callable=(ctx     )=>{const P=P0(ctx.town);return P.phone[ctx.pid]&&P.age[ctx.pid]>=12&&!(P.called[ctx.pid]&4);};
/* CALL_911: a witness (he saw it, or it is in his house) feels he must report it; a man who only heard shots across
   the street supposes somebody nearer has called (diffusion of responsibility: Darley & Latané 1968), which is why a
   street of a hundred hearers gives a handful of calls, not a hundred. Each failure lowers what he expects of trying
   again (Cohen 1957's retrial, from the caller). */
S.options.register('CALL_911',{
 available:(ctx     )=>{const P=P0(ctx.town);return callable(ctx)&&ctx.view.frame>=0&&ctx.view.alarm>=.3&&!(P.called[ctx.pid]&2)&&P.fails[ctx.pid]<20&&
  /* not while somebody of the household here has got through or is on the line to 911 */
  !S.townOcc(ctx.town,ctx.here).some((j     )=>j!==ctx.pid&&P.hh[j]>=0&&P.hh[j]===P.hh[ctx.pid]&&(P.called[j]&10));},
 forward:(ctx     )=>{const P=P0(ctx.town),f=P.fails[ctx.pid];
  const witness=ctx.callCtx&&ctx.t-ctx.callCtx.t<900&&ctx.callCtx.kind!=='shots';
  return{riskSelf:ctx.stay,riskKin:kinRisk(ctx.kin,.85),relief:(witness?.6:.03*ctx.view.alarm)*Math.pow(.8,f),
   hope:(.15+.25*P.trust[ctx.pid])*Math.pow(.85,f)*(witness?.3+.7*ctx.need:ctx.need),effort:.25+.04*f};},
 act:(ctx     )=>{if(ctx.sim){ctx.out&&ctx.out.push({kind:'call',pid:ctx.pid,to:'911',ctx:ctx.callCtx||null});return;}S.townPlaceCall(ctx.town,ctx.pid,'911',ctx.t,ctx.out,ctx.callCtx||null);}
});
S.options.register('CALL_KIN',{
 available:(ctx     )=>callable(ctx)&&(ctx.kin.some((k     )=>k.risk>.1)||ctx.view.kinHHWorry>=1&&ctx.hh&&ctx.hh.kin.length>0)&&ctx.view.alarm>.25,
 forward:(ctx     )=>{const P=P0(ctx.town),f=P.fails[ctx.pid];
  return{riskSelf:ctx.stay,riskKin:kinRisk(ctx.kin,.75),relief:(.2*ctx.know+.35*Math.min(1,kinRisk(ctx.kin,1)))*Math.pow(.85,f),hope:.15*Math.pow(.9,f),effort:.12+.03*f};},
 act:(ctx     )=>{const k=ctx.kin.length?ctx.kin.reduce((a     ,b     )=>b.tie*b.risk>a.tie*a.risk?b:a).pid:-1;
  let to=k;if(to<0&&ctx.hh&&ctx.hh.kin.length){const o=ctx.town.reg.households[ctx.hh.kin[0]];to=o.members.find((j     )=>P0(ctx.town).phone[j])??-1;}
  if(to<0)return;if(ctx.sim){ctx.out&&ctx.out.push({kind:'call',pid:ctx.pid,to,ctx:null});return;}S.townPlaceCall(ctx.town,ctx.pid,to,ctx.t,ctx.out,null);}
});
S.options.register('LOOK',{
 available:(ctx     )=>{const P=P0(ctx.town);return able(ctx)&&ctx.view.alarm>.08&&ctx.view.alarm<.65&&ctx.view.frame<=FR.riot&&ctx.view.thrCell>=0&&S.townPlaceKind(ctx.here)===PK.dwelling&&P.plan[ctx.pid]!==BYNAME.LOOK.code;},
 forward:(ctx     )=>{const P=P0(ctx.town);const c=ctx.view.thrCell;
  return{riskSelf:hazardAt(ctx,c)*.9*lessonF(ctx,'people',.4),riskKin:kinRisk(ctx.kin,1),relief:(.25+.5*P.social[ctx.pid])*(ctx.know+.15),effort:.12+.04*S.townCellDist(ctx.town.plan,S.townPlaceCell(ctx.town,ctx.here),c)};},
 act:(ctx     )=>{const P=P0(ctx.town);P.planTgt[ctx.pid]=ctx.view.thrCell;go(ctx,[ctx.pid],S.townPlace(PK.cell,ctx.view.thrCell),false,BYNAME.LOOK.code);}
});
/* HELP. K1 (needs.js): somebody already gone to help lowers the risk he believes it carries (another pair of hands,
   another body between them and the street), so helpers gather on a rescue (agents §5.2). */
const helpersGoing=(ctx     )=>S.needsHelpers?S.needsHelpers(ctx.town,ctx.helpCell,ctx.t,ctx.pid):0;
S.options.register('HELP',{
 available:(ctx     )=>able(ctx)&&ctx.helpCell!=null,
 forward:(ctx     )=>({riskSelf:hazardAt(ctx,ctx.helpCell)*1.2/(ctx.needs?1+helpersGoing(ctx):1)*lessonF(ctx,'people',.4),riskKin:kinRisk(ctx.kin,1),saved:.6,effort:.15}),
 act:(ctx     )=>{if(ctx.needs&&S.needsHelped){S.needsHelped(ctx.town,ctx.helpCell,ctx.t,ctx.pid);P0(ctx.town).planTgt[ctx.pid]=ctx.helpCell;}go(ctx,[ctx.pid],S.townPlace(PK.cell,ctx.helpCell),false,BYNAME.HELP.code);}
});
/* HIDE_BITE and TELL_BITE: the one concealment path (R2; organized M13's valuation with agents M14's inputs). Before he
   believes the bitten turn there is nothing to hide (the option is not there); after, hiding keeps him with his family
   and away from what he fears is done to the bitten, at a risk to them he discounts by how little he believes it. */
const knowsBitten=(ctx     )=>{const P=P0(ctx.town);return P.state[ctx.pid]===ST.exposed&&!P.conceal[ctx.pid];};
S.options.register('HIDE_BITE',{
 available:(ctx     )=>knowsBitten(ctx)&&ctx.view.bite>.3,
 forward:(ctx     )=>({riskSelf:.25*(1-ctx.view.bite),riskGroup:.9*ctx.view.bite*(ctx.hh?ctx.hh.members.length-1:0)/3,riskKin:kinRisk(ctx.kin,.8),relief:.3}),
 act:(ctx     )=>{const P=P0(ctx.town);P.conceal[ctx.pid]=1;if(S.townLog)S.townLog(ctx.town,ctx.t,ctx.pid,'concealed',-1,ctx.here,-1,ctx.logIndex);}
});
S.options.register('TELL_BITE',{
 available:(ctx     )=>knowsBitten(ctx)&&ctx.view.bite>.3,
 forward:(ctx     )=>({riskSelf:.55*ctx.view.bite*(1-P0(ctx.town).trust[ctx.pid]*.5),riskKin:kinRisk(ctx.kin,1),hope:.2,relief:.1}),
 act:(ctx     )=>{const P=P0(ctx.town);P.conceal[ctx.pid]=2;if(S.townLog)S.townLog(ctx.town,ctx.t,ctx.pid,'disclosed',-1,ctx.here,-1,ctx.logIndex);
  for(const j of S.townOcc(ctx.town,ctx.here))if(j!==ctx.pid&&P.tier[j]===2)S.townLearn(ctx.town,j,{kind:'bitten',about:ctx.pid,kin:P.hh[j]===P.hh[ctx.pid]?ctx.pid:-1,kinState:3,frame:FR.sick,conf:1,channel:'voice',from:ctx.pid,alarm:.5},ctx.t);}
});
S.options.register('HOSPITAL',{
 available:(ctx     )=>{const P=P0(ctx.town);return P.state[ctx.pid]===ST.exposed&&P.conceal[ctx.pid]!==1&&!!site(ctx.town,'hospital')&&S.townPlaceKind(ctx.here)!==PK.trip&&!(S.townPlaceKind(ctx.here)===PK.site&&ctx.town.plan.sites[S.townPlaceId(ctx.here)].kind==='hospital');},
 forward:(ctx     )=>{const s=site(ctx.town,'hospital'),to=S.townPlace(PK.site,s.id);
  return{riskSelf:routeRisk(ctx,to,hasCar(ctx))*.6,riskKin:kinRisk(ctx.kin,1),relief:.45,hope:.35,effort:.15+S.townCellDist(ctx.town.plan,S.townPlaceCell(ctx.town,ctx.here),s.cell)*(hasCar(ctx)?.008:.04)};},
 act:(ctx     )=>{const s=site(ctx.town,'hospital'),P=P0(ctx.town);
  /* Somebody of the household drives him if one is here and able. */
  const driver=withHim(ctx).find((j     )=>j!==ctx.pid&&P.age[j]>=18&&P.state[j]===ST.well);
  go(ctx,driver!=null?[ctx.pid,driver]:[ctx.pid],S.townPlace(PK.site,s.id),hasCar(ctx),BYNAME.HOSPITAL.code);}
});
S.options.register('GO_HOME',{
 available:(ctx     )=>!ctx.atHome&&ctx.home>=0&&(ctx.view.alarm>.25||S.townPlaceKind(ctx.here)===PK.cell)&&S.townPlaceKind(ctx.here)!==PK.trip&&able(ctx),
 forward:(ctx     )=>({riskSelf:routeRisk(ctx,ctx.home,false)+stayRisk(ctx,ctx.home)*.8,riskKin:kinRisk(ctx.kin,.5,(k     )=>k.key===ctx.home),relief:ctx.duty?-ctx.duty*.6:0,effort:.1+.04*S.townCellDist(ctx.town.plan,S.townPlaceCell(ctx.town,ctx.here),S.townPlaceCell(ctx.town,ctx.home))}),
 act:(ctx     )=>{const P=P0(ctx.town),m=S.townOcc(ctx.town,ctx.here).filter((j     )=>P.hh[j]===P.hh[ctx.pid]&&P.state[j]<=ST.exposed&&P.tier[j]===2&&P.trip[j]<0);
  go(ctx,m.length?m:[ctx.pid],ctx.home,false,BYNAME.GO_HOME.code);}
});

/* ---- arriving: a plan carried on ---------------------------------------------------------------------------- */
S.townArrived=function(town     ,T     ,t     ,out     ){
 const P=town.reg.persons,code=T.purpose;
 const live=T.members.filter((j     )=>P.state[j]<=ST.exposed&&S.townPlaceOf(town,j)===T.to);
 if(!live.length)return;
 const name     =code>=0&&OPTS[code]?OPTS[code].name:'';
 if(name==='GOTO_KIN'){
  /* With them now: bring them home, or stay with them if home is where the danger is. */
  const pid=live[0],k=P.planTgt[pid];
  const here=S.townOcc(town,T.to).filter((j     )=>P.hh[j]===P.hh[pid]&&P.state[j]<=ST.exposed&&P.tier[j]===2&&P.trip[j]<0);
  for(const j of here){P.kinWorry[j]=0;P.kinOkAt[j]=t;}
  if(k>=0&&here.includes(k)&&T.to!==S.townHomeKey(town,pid)){for(const j of here)P.plan[j]=BYNAME.GO_HOME.code;
   S.townTrip(town,here,S.townHomeKey(town,pid),{t,car:T.car,why:'home with them',out,purpose:BYNAME.GO_HOME.code});return;}
 }
 if(name==='LOOK'){
  /* He looked: what is there he now knows with his own eyes; then home. */
  const pid=live[0],c=S.townPlaceCell(town,T.to);
  if(S.townLookAround)S.townLookAround(town,pid,c,t,out);
  if(P.state[pid]<=ST.exposed&&P.trip[pid]<0){P.plan[pid]=BYNAME.GO_HOME.code;S.townAt(town,t+60+S.townRand(town,pid)*180,'person:home',pid,null);}
  return;
 }
 if(name==='JOIN'&&S.townJoinArrived){S.townJoinArrived(town,live,T,t,out);}
 for(const j of live){if(name==='GO_HOME'||name==='GOTO_KIN')P.plan[j]=0;S.townScheduleDecision(town,j,'arrived',t,.3);}
};
S.townOn('person:home',(town     ,ev     ,out     )=>{const P=town.reg.persons,pid=ev.a;if(P.state[pid]>ST.exposed||P.trip[pid]>=0||P.tier[pid]!==2)return;
 const home=S.townHomeKey(town,pid);if(home>=0&&S.townPlaceOf(town,pid)!==home)S.townTrip(town,[pid],home,{t:ev.t,car:false,why:'home',out,purpose:BYNAME.GO_HOME.code});});

/* ---- calls ------------------------------------------------------------------------------------------------------- */
/* Placing a call: what he says comes from what he believes (know.js). Calls go through S.townCallLine. */
S.townPlaceCall=function(town     ,pid     ,to     ,t     ,out     ,ctx     ){
 const P=town.reg.persons;
 P.attempts[pid]++;CHOOSE.stats.attempts++;
 if(!(P.called[pid]&1)){P.called[pid]|=1;CHOOSE.stats.uniqueCallers++;}
 const TS=town.works.calls||(town.works.calls={attempts911:0,unique911:0,attemptsKin:0,answered:0,abandoned:0,blocked:0});
 if(to==='911'){if(!(P.called[pid]&16)){P.called[pid]|=16;CHOOSE.stats.unique911++;TS.unique911++;}CHOOSE.stats.attempts911++;TS.attempts911++;}else TS.attemptsKin++;
 const kind=ctx&&ctx.kind||(P.kinWorry[pid]>=2&&to!=='911'?'kin':null);
 const cell=P.thrCell[pid]>=0?P.thrCell[pid]:S.townPlaceCell(town,S.townPlaceOf(town,pid));
 const words=to==='911'?S.townCallWords(town,pid,{...(ctx||{}),cell}):null;
 const call={id:(town.works.callSeq=(town.works.callSeq||0)+1),from:pid,to,t,words,kind:kind||'report',cell,place:S.townPlaceOf(town,pid),about:ctx&&ctx.about!=null?ctx.about:-1};
 if(to==='911')CHOOSE.stats.calls911++;else CHOOSE.stats.callsKin++;
 P.called[pid]|=to==='911'?12:4;    // on the phone now (8: to 911)
 if(S.townLog)S.townLog(town,t,pid,'called',typeof to==='number'?to:-1,call.place,to==='911'?911:0,-1,words);
 S.townCallLine(town,call,t,out);
 return call.id;
};
/* The result of a call, whichever line carried it: 'connected' (a kin call through), 'blocked', 'answered' (911),
   'abandoned' (he gave up waiting), 'ended'. */
S.townCallResult=function(town     ,call     ,result     ,t     ,out     ){
 const P=town.reg.persons,pid=call.from;
 if(result==='blocked'||result==='abandoned'){
  P.called[pid]&=~12;P.fails[pid]=Math.min(250,P.fails[pid]+1);
  if(result==='abandoned')CHOOSE.stats.abandoned++;
  if(town.works.calls)town.works.calls[result==='abandoned'?'abandoned':'blocked']++;
  if(S.townLog)S.townLog(town,t,pid,result==='blocked'?'callBlocked':'callAbandoned',-1,call.place,call.to==='911'?911:0,-1);
  /* Not knowing where your family is frightens you (Mawson): a failed call raises his alarm a little. */
  P.alarm[pid]=Math.min(1,P.alarm[pid]+.03);
  S.townScheduleDecision(town,pid,'call',t,.4);
  return;
 }
 if(result==='answered'){
  P.called[pid]|=2;CHOOSE.stats.answered++;if(town.works.calls)town.works.calls.answered++;
  const li=S.townLog?S.townLog(town,t,pid,'callAnswered',-1,call.place,911,-1,call.words):-1;
  call.answeredAt=t;call.log=li;
  (town.works.answered||(town.works.answered=[])).push({id:call.id,from:pid,t,words:call.words,kind:call.kind,cell:call.cell,place:call.place,attend:attends(call)});
  if(attends(call)&&!town.firstAttended)town.firstAttended={id:call.id,from:pid,t,words:call.words,kind:call.kind,cell:call.cell,place:call.place,log:li};
  return;
 }
 if(result==='connected'&&typeof call.to==='number'){
  /* A kin call: each tells the other what he knows. */
  const a=pid,b=call.to;
  if(P.state[b]<=ST.exposed){
   if(P.asleep[b]){if(S.townRand(town,b)<.7){P.asleep[b]=0;S.townLightsAt(town,b);}else{S.townCallResult(town,call,'blocked',t,out);return;}}
   const cl=(x     )=>({story:S.townStoryOf(town,x),kind:'phone',cell:P.thrCell[x],n:P.thrN[x],frame:S.townFrameOf(town,x),conf:.75,channel:'phone',from:x,alarm:P.alarm[x]*.8,kin:x,kinState:P.state[x]===ST.exposed?3:0,
    lesson:S.townLesson(town,x,'bite')>.5?{name:'bite',w:1.5}:null});
   /* K1 (talk.js): each says it as he would, retold for the other (the phone loses what a voice loses). */
   if(S.talkModel&&S.talkModel.on&&S.talk&&S.talk.send){if(P.tier[b]===2)S.talk.send(a,b,[cl(a)],'phone',{town,t});S.talk.send(b,a,[cl(b)],'phone',{town,t});}
   else{if(P.tier[b]===2)S.townLearn(town,b,cl(a),t);
   S.townLearn(town,a,cl(b),t);}
  }
  P.called[pid]&=~4;
  return;
 }
 if(result==='ended')P.called[pid]&=~12;
};
/* What the police attend (the call-taker's reading): violent or medical-with-violence calls. */
const attends=(call     )=>['household','breakin','attack','bar','shots','report'].includes(call.kind)&&call.to==='911'&&!!call.words;
S.townCallAttended=attends;

/* The stand-in line (no network: every call connects) into a 911 centre of three call-takers. phones.js replaces
   S.townCallLine with the real one (sectors that block, the centre's trunks); it reports through S.townCallResult. */
S.townCallLine=function(town     ,call     ,t     ,out     ){
 const L=town.works.standIn||(town.works.standIn={busy:0,queue:[],answered:0,abandoned:0,attempts:0});
 if(call.to!=='911'){
  const talk=CHOOSE.line.kinTalk;
  S.townAt(town,t+8,'line:kin',call,null);
  S.townAt(town,t+8+talk[0]+S.townRand(town,call.from)*(talk[1]-talk[0]),'line:end',call,null);
  return;
 }
 L.attempts++;
 const patience=CHOOSE.line.patience[0]+S.townRand(town,call.from)*(CHOOSE.line.patience[1]-CHOOSE.line.patience[0]);
 L.queue.push({call,at:t,giveUp:t+patience});
 S.townAt(town,t+patience,'line:giveup',call.id,call.from);
 serve(town,t,out);
};
function serve(town     ,t     ,out     ){
 const L=town.works.standIn,C=CHOOSE.line;
 while(L.busy<C.takers&&L.queue.length){
  const q=L.queue.shift();if(q.gone)continue;
  L.busy++;L.answered++;
  S.townAt(town,t+C.answer,'line:answer',q.call,null);
  S.townAt(town,t+C.answer+C.talk[0]+S.townRand(town,q.call.from)*(C.talk[1]-C.talk[0]),'line:free',q.call.from,null);
 }
}
S.townOn('line:answer',(town     ,ev     ,out     )=>{const L=town.works.standIn;for(const q of L.queue)if(q.call.id===ev.a.id)q.gone=true;S.townCallResult(town,ev.a,'answered',ev.t,out);});
S.townOn('line:free',(town     ,ev     ,out     )=>{const L=town.works.standIn;L.busy=Math.max(0,L.busy-1);town.reg.persons.called[ev.a]&=~12;serve(town,ev.t,out);});
S.townOn('line:giveup',(town     ,ev     ,out     )=>{const L=town.works.standIn;const q=L.queue.find((x     )=>x.call.id===ev.a&&!x.gone);if(!q)return;q.gone=true;L.queue=L.queue.filter((x     )=>!x.gone);L.abandoned++;S.townCallResult(town,q.call,'abandoned',ev.t,out);});
S.townOn('line:kin',(town     ,ev     ,out     )=>S.townCallResult(town,ev.a,'connected',ev.t,out));
S.townOn('line:end',(town     ,ev     ,out     )=>S.townCallResult(town,ev.a,'ended',ev.t,out));
/* K1 (needs.js): its options after these, so no option's code moves (a code is in the register's plan column). */
if(S.needsRegister)S.needsRegister();
})();
