/* GENERATED from src/groups.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Living 1 — households as groups: leaders who emerge, choosing together, barring the doors, a spot neighbours come to
   (LIVING-PLAN §6.1 O1, §8.3 D; living-organized.md M2-M5, M8 part 1). Owner: D (barricades on the map: holdout.js, A's).
   Stage 2 (6.3 "Neighbourhood", O1): strangers who band together and merge, influence and leaders in full, the losses a
   leader is blamed for (STAGE2-PLAN.md §5.6 O1; organized M2-M3). Owner in Stage 2: O. Deciding together is
   group-mind.js's.

   EVERY HOUSEHOLD IS A GROUP from the first moment (Mawson 2005); a person alone is a group of one. Nobody is in two
   groups: a household that joins a neighbour's spot leaves its own group for the spot's.

   LEADERS EMERGE BY INFLUENCE (organized M3): w = (0.25 + status) × (0.4 + competence) × (0.5 + voice) × credit, with
   status the householder's in his own house (0.4; other adults 0.2; a parent is absolute over his own children, who do
   not lead); competence in the problem's domain as the others see it (what he told them he was: a veteran, an officer,
   a hunter, a nurse, a builder; and +0.2 for whoever was first to act where they saw it: Turner & Killian's keynoter);
   voice = presence × (1 − 0.6·stress) + 0.2·drive (calm is visible: a shaking man is not followed; MacLaren et al. 2020's
   babble effect is there on purpose: a confident man with no know-how can lead, and lead badly); credit 1, up when his
   plans work, down when people he led are lost (Hollander 1958). The leader is the largest w among those willing (nerve,
   drive and fear), with hysteresis: a challenger needs 1.3 times his w.

   DECIDING TOGETHER (organized M5). Each member values the group's options with choose.js's one valuation. Under threat
   (alarm high, one of them in the house or at its door) a leader holding at least 0.35 of the influence decides alone;
   otherwise the option with influence-weighted support over one half is adopted, after a discussion that takes time
   (8 s + 4 s × √(members × disagreement)); otherwise they mill, and each acts on his own valuation ('t Hart et al.:
   non-decision costs lives). The group's options: HIDE, HOLD HERE, GO TO the police, JOIN a neighbour's spot, LEAVE; a
   member whose kin are elsewhere goes for them himself (GOTO_KIN against the household's choice, agents M14's member
   who acts against the group).

   HOLD HERE, off the map (organized M8 parts 2-3 in closed form; holdout.js does it on the map): the household carries
   its own furniture into its doorways, front first, a piece in 30-90 s (EST) shared among the able, each piece's hit
   points (sofa 250, wardrobe 350, table 150, EST) doubled while somebody braces it; dragging is a sound the street hears;
   a frightened leader with no know-how forgets the back door now and then (EST), and that is logged, so a house that
   falls by its back door has its reason on record. With the noise lesson believed, the lights go out.

   A SPOT. A household that holds tells its neighbours (a call, a shout across the street: EST one to five minutes), and
   says whether it has guns; a neighbour's JOIN option is then there, worth more for an armed spot (choose.js). The house
   with the shotgun becomes the street's spot because people choose it, not because a rule sends them there.

   COST. 15-35 µs a member a simulated second while deliberating (organized §7.2); households indoors with nothing
   happening cost nothing.

   S.townGroupsModel.on is the switch (in S.livingSwitches). Off, each person decides alone and nobody bars a door.

   ---- Stage 2 (O1) -------------------------------------------------------------------------------------------------

   STRANGERS BAND TOGETHER (organized M2; S.strangersModel). Two groups are in contact when members of each are together:
   in one house or one public building (a bar, the police station's lobby, the hospital) off the map, or within voice
   (18 m, ai-net.js) with a line of sight on it; in the street off the map only when both came to look at, or help with,
   the same thing. After 10-30 s of talk (EST, a pure die of the pair) each knows what the other is (a veteran, a nurse,
   an officer off duty: know-how is told), and MERGE is weighed at the next decision of either: each member's own
   valuation of being one band rather than two (group-mind.js, choose.js's arithmetic), from what he believes where he
   stands: more hands and guns between him and what is out there, the know-how the others bring, the identification
   that grows with time spent under the same threat (Drury, Cocking & Reicher 2009: about 0.05 a minute of common
   danger, up to 0.5, EST), against the cost of coordinating more people (0.02 a member, EST) and his distrust of
   strangers (0.1 each for a man who trusts nobody, more for armed ones, EST). Both groups must adopt it, each by M5;
   the stronger may refuse the weaker (a refusal), and the weaker may still JOIN it. There is no cap on a band's size.
   With nothing threatening anybody, the arithmetic says stay as you are, and they do: shared danger is what makes a
   crowd of strangers a group.
   A band ends as it formed: a member who walks off on his own (more than a minute out of the others' voice, EST)
   leaves it; one who reaches home goes back to his household; the last one left is a household again.

   INFLUENCE IN FULL (organized M3; S.groupMindModel): status also from the place (a worker in his own workplace 0.4, the
   pastor in his church 0.5), from a uniform (an officer on duty 0.6) and from being known to be one (an officer off
   duty, once he has said so, 0.5); competence from his know-how (knowhow.js) once told, moved by what the others SEE
   him do (S.townWitnessed: +0.1 a success, −0.15 a failure; +0.2 for the first to act); children have no weight in the
   group's decisions: their parent speaks for them. Credit falls by 0.2 for each member lost to a decision he made
   (bitten, killed or turned while doing what he decided, within half an hour of it) and rises by 0.1 when one works (the
   group got where he took them with nobody lost; a house held ten minutes under threat), drifting back toward 1 by a
   fifth a day. A challenger needs 1.3 times the leader's w for two minutes; after a decision that cost lives, only more
   than his. A group whose best holds under a fifth of the influence and does not stand out has no leader; a group of
   equals argues. The domain leads are each domain's largest w: the nurse runs the hurt while the veteran runs the
   defence (Bales & Slater 1955).

   COST. Contacts are read at a decision from who is in the same place (off the map) and once a battle second from the
   people on the map (a few rays). The bookkeeping (losses, the leader's credit, bands drifting apart) is once a town
   step over the groups that are doing something.

   S.strangersModel.on and S.groupMindModel.on are the switches (living.js's Stage 2 lists). Both off: Stage 1 to the bit. */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

const GR     ={
 on:true,
 status:{householder:.4,adult:.2,child:0},
 /* Competence the others credit him with in the fight, the barricade and the hurt (EST, organized M1's know-how). */
 know:{exmil:{fight:.5,fortify:.3,medical:.15},police:{fight:.6,fortify:.2,medical:.2},hunter:{fight:.3},nurse:{medical:.6},builder:{fortify:.5},gun:{fight:.15}},
 firstToAct:.2,
 willing:.22,                     // (nerve + drive)/2 × (1 - fear/2) above this, or he will not lead (EST)
 hysteresis:1.3,
 centralise:.35,                  // a leader with this share of the influence decides alone under threat (organized M5)
 adopt:.5,                        // influence-weighted support to adopt
 tau:.1,                          // the support sigmoid's width, a share of the value at stake (EST)
 discuss:[8,4],                   // seconds: 8 + 4 √(members × disagreement)
 again:20,                        // seconds: a group does not deliberate again sooner than this
 bar:{carry:[30,90],pieces:{0:2,1:2,2:2,3:1},hp:[250,350,150],braced:2,forget:.35},
 tellNeighbours:[60,300],         // seconds before a holding household's neighbours hear of it (EST)
 stats:{deliberations:0,centralised:0,adopted:0,milled:0,barred:0,forgot:0,joined:0,spots:0}
};
S.townGroupsModel=GR;
{const L=S.livingSwitches||(S.livingSwitches=[]);if(!L.includes('townGroupsModel'))L.push('townGroupsModel');}

/* Stage 2's two switches (their tables are living.js's: extended here, never replaced). */
const STR=Object.assign(S.strangersModel||(S.strangersModel={on:true}),{
 voice:18,                        // m: within voice (ai-net.js NET.voice)
 talk:[10,30],                    // s of talk before MERGE is weighed (EST, organized M2)
 quick:.3,                        // under pressure, this share of it (EST: "come with us" before the introductions)
 apart:60,                        // s out of the others' voice before a member has left the band (EST)
 apartMap:30,                     // m on the map: further than this from every other member is apart (EST)
 coordination:.02,                // a member, in the units of a person's risk (EST, organized M2)
 distrust:.1,                     // a stranger, for a man who trusts nobody; armed strangers × 1.5 (EST)
 distrustMost:5,                  // he distrusts "those people", not each of a crowd one by one (EST)
 identPerMin:.05,identMax:.5,     // identification from shared danger (Drury et al. 2009; EST)
 protect:{hand:.15,gun:.35,hands:4,guns:3},   // how each able hand and gun lowers the hazard where they are; no more than four hands (the one it is on and three
                                  // pulling it off: town-contact.js's helpers) or three guns help at once (EST)
 brings:{gun:.2,soldier:.15,police:.15,medical:.1},   // hope from know-how the other band brings that his lacks (EST)
 stats:{weighed:0,offered:0,refused:0,merged:0,joinedSolo:0,mapPairs:0,fragmented:0,home:0,ended:0,largest:0,formed:0,sizes:{}}
});
const GM=Object.assign(S.groupMindModel||(S.groupMindModel={on:true}),{
 status:{householder:.4,adult:.2,child:0,owner:.4,church:.5,onDuty:.6,known:.5},
 childAge:16,                     // younger than this, a member's voice is his parent's (organized M3)
 leaderless:.2,standOut:1.5,      // no leader when the best holds under this share and is not this far ahead (EST)
 challenge:120,                   // s a challenger must hold 1.3 × the leader's w (organized M3)
 credit:{lost:-.2,worked:.1,floor:.2,most:2,dayDrift:.2},
 blameFor:1800,                   // s after a decision within which a member lost is its cost (EST)
 heldFor:600,                     // s a hiding or holding group must last under threat for the decision to have worked
 witnessed:{success:.1,failure:-.15},
 stats:{deliberations:0,keynotes:0,adopted:0,centralised:0,milled:0,statusQuo:0,discussSec:0,leaderChanges:0,afterLoss:0,
  challenged:0,leaderless:0,losses:0,worked:0,bySize:{}}
});

const PK=S.townPlaceKinds,ST=S.townStates,SK=S.townSkills;

/* The town log's kinds Stage 2's groups write, added at the end of town-log.js's list (old logs stay readable). */
for(const k of ['merged','refused','split','lost','keynote','milled','rejoined'])
 if(S.townLogCode&&!(k in S.townLogCode)){S.townLogKinds.push(k);S.townLogCode[k]=S.townLogKinds.length-1;}

function gstate(town     ){return town.groupsState||(town.groupsState={spots:{},knows:{}});}
/* The battle a town's window is open on, for what is decided on the map (the town is pure data: the reference is held
   here, never in it). */
const SIMS=new WeakMap();
S.groupSimOf=(town     )=>town&&SIMS.get(town)||null;
/* Every household a group, at set-up. */
S.townGroupsBuild=function(town     ){
 const reg=town.reg;reg.groups=[];
 const full=GM.on;
 for(const hh of reg.households){
  const G     ={id:reg.groups.length,kind:'household',hh:hh.id,members:hh.members.slice(),leader:-1,w:{},competence:{},credit:{},goal:null,
   decidedAt:-1e9,site:S.townPlace(PK.dwelling,hh.dwelling),armed:hh.guns>0?1:0,spot:0,fell:0};
  reg.groups.push(G);hh.group=G.id;
  for(const m of G.members)reg.persons.group[m]=G.id;
  for(const m of G.members){
   if(full){G.competence[m]=S.townCompetence(town,m);G.credit[m]=1;continue;}
   const c     ={fight:0,fortify:0,medical:0};const sk=reg.persons.skills[m];
   for(const [k,bit] of [['exmil',SK.exmil],['police',SK.police],['hunter',SK.hunter],['nurse',SK.nurse],['builder',SK.builder]])if(sk&bit)for(const d in GR.know[k])c[d]=Math.max(c[d],GR.know[k][d]);
   if(reg.persons.gun[m])c.fight=Math.max(c.fight,GR.know.gun.fight);
   G.competence[m]=c;G.credit[m]=1;}
  if(full)leaderOf2(town,G,G.members,'fortify',town.clock.t);else leaderOf(town,G,G.members,'fight');
 }
 return reg.groups;
};
S.townGroupOf=(town     ,pid     )=>{const g=town.reg.persons.group[pid];return g>=0?town.reg.groups[g]:null;};

/* ---- influence and the leader (organized M3) ---- */
function influence(town     ,G     ,m     ,domain     ){
 const P=town.reg.persons,hh=town.reg.households[G.hh];
 const head=hh&&hh.members.find((i     )=>P.age[i]>=18)===m&&G.site===S.townPlace(PK.dwelling,hh.dwelling);
 const status=P.age[m]<18?GR.status.child:head?GR.status.householder:GR.status.adult;
 const comp=(G.competence[m]||{})[domain]||0;
 const stress=P.alarm[m]*(1-P.nerve[m]);
 const voice=P.presence[m]*(1-.6*stress)+.2*P.drive[m];
 return(.25+status)*(.4+comp)*(.5+voice)*(G.credit[m]??1);
}
function willing(town     ,m     ){const P=town.reg.persons;return P.age[m]>=16&&P.state[m]<=ST.exposed&&(P.nerve[m]+P.drive[m])/2*(1-P.alarm[m]/2)>GR.willing;}
function leaderOf(town     ,G     ,present     ,domain     ){
 if(GM.on)return leaderOf2(town,G,present,domain,town.clock.t);
 let best=-1,bw=0,tot=0;
 for(const m of present){const w=influence(town,G,m,domain);G.w[m]=w;tot+=w;if(willing(town,m)&&w>bw){bw=w;best=m;}}
 /* Hysteresis: the leader keeps it unless a challenger is clearly ahead. */
 if(G.leader>=0&&present.includes(G.leader)&&willing(town,G.leader)&&best!==G.leader&&bw<GR.hysteresis*(G.w[G.leader]||0))best=G.leader;
 if(best!==G.leader&&best>=0){G.leader=best;if(town.log&&town.log.n!=null)S.townLog(town,town.clock.t,best,'led',-1,G.site,-1,-1);}
 G.share=tot?(G.w[G.leader]||0)/tot:0;
 return G.leader;
}
S.townLeaderOf=leaderOf;
S.townInfluence=influence;
/* The first to act where others saw it gains competence in their eyes (Turner & Killian's keynoter). */
S.townFirstToAct=function(town     ,pid     ,domain     ){const G=S.townGroupOf(town,pid);if(!G)return;const c=G.competence[pid]||(G.competence[pid]={fight:0,fortify:0,medical:0});c[domain]=Math.min(1,(c[domain]||0)+GR.firstToAct);};

/* ---- Stage 2: influence in full (organized M3; S.groupMindModel) ---------------------------------------------------- */
const DOMAINS=['fight','fortify','medical','move','people'];
/* His fear now: the store's on the map, the row's off it. */
function alarmOf(town     ,m     ,t     ){const P=town.reg.persons;return P.tier[m]===0&&town.stores[m]?S.townView(town,m,t).alarm:S.townAlarmNow(town,m,t);}
function statusOf(town     ,G     ,m     ,here     ){
 const P=town.reg.persons,R=S.townRoles,ST2=GM.status;
 if(P.age[m]<GM.childAge)return ST2.child;
 let s=ST2.adult;
 const hh=P.hh[m]>=0?town.reg.households[P.hh[m]]:null;
 if(hh&&here===S.townPlace(PK.dwelling,hh.dwelling)&&hh.members.find((i     )=>P.age[i]>=18)===m)s=Math.max(s,ST2.householder);
 if(P.work[m]>=0&&S.townPlaceKind(here)===PK.site){const w=town.plan.workplaces[P.work[m]],b=w&&town.plan.buildings[w.building];
  if(b&&b.site>=0&&S.townPlace(PK.site,b.site)===here)s=Math.max(s,w.kind==='church'?ST2.church:ST2.owner);}
 if(P.role[m]===R.officer&&P.work[m]>=0)s=Math.max(s,ST2.onDuty);
 else if(S.townHasKnowhow(town,m,'police')&&G.competence[m]&&G.competence[m].people>0)s=Math.max(s,ST2.known);
 return s;
}
function voiceOf(town     ,m     ,t     ){const P=town.reg.persons,stress=alarmOf(town,m,t)*(1-P.nerve[m]);return P.presence[m]*(1-.6*stress)+.2*P.drive[m];}
function influence2(town     ,G     ,m     ,domain     ,t     ,here     ){
 const P=town.reg.persons;if(P.age[m]<GM.childAge)return 0;
 const comp=(G.competence[m]||{})[domain]||0;
 return(.25+statusOf(town,G,m,here))*(.4+comp)*(.5+voiceOf(town,m,t))*(G.credit[m]??1);
}
/* Willing to lead: nerve and drive against his fear, or a duty to (an officer). */
function willing2(town     ,m     ,t     ){
 const P=town.reg.persons;if(P.age[m]<16||P.state[m]>ST.exposed)return false;
 if(S.townHasKnowhow(town,m,'police'))return true;
 return(P.nerve[m]+P.drive[m])/2*(1-alarmOf(town,m,t)/2)>GR.willing;
}
function leaderOf2(town     ,G     ,present     ,domain     ,t     ){
 if(!present.length)return G.leader;
 const P=town.reg.persons,here=S.townPlaceOf(town,present[0]);
 let best=-1,bw=0,second=0,tot=0;
 for(const m of present){const w=influence2(town,G,m,domain,t,here);G.w[m]=w;tot+=w;
  if(willing2(town,m,t)){if(w>bw){second=bw;bw=w;best=m;}else if(w>second)second=w;}}
 /* The domain leads: the nurse runs the hurt while the veteran runs the defence. */
 const leads=G.leads||(G.leads={});
 for(const d of DOMAINS){let b=-1,bv=0;for(const m of present){if(!willing2(town,m,t))continue;const w=influence2(town,G,m,d,t,here);if(w>bv){bv=w;b=m;}}leads[d]=b;}
 /* Nobody he would follow: no one willing, or a crowd of equals in which nobody stands out. */
 const standsOut=best>=0&&(tot&&bw/tot>=GM.leaderless||bw>=GM.standOut*second);
 const cur=G.leader,curOk=cur>=0&&present.includes(cur)&&willing2(town,cur,t)&&P.state[cur]<=ST.exposed;
 let next=cur;
 if(!curOk)next=standsOut?best:-1;
 else if(best>=0&&best!==cur){
  const wc=G.w[cur]||0;
  /* After a decision of his that cost lives, they follow whoever they now trust more (organized M3, M13). */
  if(G.failedAt!=null&&G.failBy===cur&&G.failedAt>=(G.leaderSince??-1e9)&&bw>wc){next=best;GM.stats.afterLoss++;}
  else if(bw>=GR.hysteresis*wc){
   if(G.challenger&&G.challenger.pid===best){if(t-G.challenger.since>=GM.challenge){next=best;GM.stats.challenged++;}}
   else G.challenger={pid:best,since:t};
  }else G.challenger=null;
 }
 if(next!==cur){
  G.leader=next;G.leaderSince=t;G.challenger=null;
  if(next>=0){GM.stats.leaderChanges+=cur>=0?1:0;
   if(town.log&&town.log.n!=null)S.townLog(town,t,next,'led',cur,G.site,G.id,next!==best||G.failBy!==cur?-1:(G.failLog??-1));}
  else GM.stats.leaderless++;
 }
 G.share=tot&&G.leader>=0?(G.w[G.leader]||0)/tot:0;
 return G.leader;
}
S.townLeaderOf2=leaderOf2;S.townInfluence2=influence2;S.townWilling2=willing2;S.townVoiceOf=voiceOf;S.townAlarmOf=alarmOf;
/* Something a member was seen to do, in the eyes of his group (organized M3): a success raises his competence in its
   domain, a failure lowers it; the first to act in an event that called for it gains the keynoter's 0.2. */
S.townWitnessed=function(town     ,pid     ,domain     ,delta     ,first     ){
 if(!GM.on)return;
 const G=S.townGroupOf(town,pid);if(!G)return;
 const c=G.competence[pid]||(G.competence[pid]={fight:0,fortify:0,medical:0,move:0,people:0});
 c[domain]=Math.max(0,Math.min(1,(c[domain]||0)+delta+(first?GR.firstToAct:0)));
};

/* ---- Stage 2: the bands of strangers (organized M2; S.strangersModel) ------------------------------------------------- */
/* Stage 2's state in town.groupsState (pure data): when each person came to where he is, when he joined his group, the
   pairs in voice on the map, the groups being kept. Made the first time a Stage 2 model asks. */
function st2(town     ){
 const gs=gstate(town),n=town.reg.count;
 if(!gs.hereKey||gs.hereKey.length<n){
  gs.hereKey=new Int32Array(Math.max(1,n)).fill(-1);gs.hereT=new Float64Array(Math.max(1,n)).fill(-Infinity);
  gs.joinedAt=new Float64Array(Math.max(1,n)).fill(-Infinity);gs.pairs=new Map();gs.live=[];gs.snap={};gs.mapAt=-1;
  const P=town.reg.persons;for(let i=0;i<n;i++)gs.hereKey[i]=S.townPlaceOf(town,i);
 }
 return gs;
}
S.groupsStage2State=st2;
/* Since when he has been where he is (off the map): set when he arrives; when he came another way (fled into it, a
   walk off the map), from the first time anybody looks. */
function hereSince(town     ,pid     ,t     ){
 const gs=st2(town),k=S.townPlaceOf(town,pid);
 if(gs.hereKey[pid]!==k){gs.hereKey[pid]=k;gs.hereT[pid]=t;}
 return gs.hereT[pid];
}
S.townHereSince=hereSince;
const talkTime=(town     ,g     ,h     )=>{const a=Math.min(g,h),b=Math.max(g,h),T=STR.talk;return T[0]+(T[1]-T[0])*S.livingDice(town.seed,0x32000000+a,b);};
S.groupTalkTime=talkTime;
function live(town     ,G     ){const gs=st2(town);if(!gs.live.includes(G.id))gs.live.push(G.id);}
S.groupKeep=live;
/* A new group: an emergent band of strangers. */
function newGroup(town     ,kind     ,site     ,t     ){
 const reg=town.reg;
 const G={id:reg.groups.length,kind,hh:-1,members:[],leader:-1,w:{},competence:{},credit:{},goal:null,decidedAt:-1e9,site,armed:0,spot:0,fell:0,
  formed:{t},grievance:{},leads:{}};
 reg.groups.push(G);STR.stats.formed++;live(town,G);
 return G;
}
/* A person joins a group, leaving the one he was in. Strangers learn his know-how in the talk; he starts with the
   group's credit of a newcomer (1). */
function join(town     ,G     ,m     ,t     ){
 const P=town.reg.persons,reg=town.reg,gs=st2(town);
 const old=P.group[m]>=0?reg.groups[P.group[m]]:null;
 if(old===G)return;
 if(old){old.members=old.members.filter((x     )=>x!==m);if(old.leader===m)old.leader=-1;}
 if(!G.members.includes(m))G.members.push(m);
 P.group[m]=G.id;gs.joinedAt[m]=t;
 G.competence[m]=S.townCompetence(town,m);
 if(G.credit[m]==null)G.credit[m]=1;
 if(G.grievance)G.grievance[m]=0;
 if(old&&old.kind==='emergent')endIfDone(town,old,t);
}
S.groupJoin=join;
const living=(town     ,G     )=>{const P=town.reg.persons;return G.members.filter((m     )=>P.state[m]<=ST.exposed);};
/* Are a and b of one band of strangers (for the struggle's helpers, town-contact.js: one of his own band pulls it off
   him as family would; request k-o1)? Never true with S.strangersModel off: there are no bands. */
S.townBandmates=function(town     ,a     ,b     ){
 const P=town.reg.persons,g=P.group[a];if(g<0||g!==P.group[b])return false;
 const G=town.reg.groups[g];return!!(G&&G.kind==='emergent'&&G.ended==null);
};
/* A band down to one living member is no band: he is a household again (his own, when he has one). */
function endIfDone(town     ,G     ,t     ){
 if(G.kind!=='emergent'||G.ended!=null)return;
 const L=living(town,G);
 if(L.length>=2)return;
 G.ended=t;STR.stats.ended++;
 for(const m of L)rejoin(town,m,t,false);
}
/* Back to his own household's group. */
function rejoin(town     ,m     ,t     ,log     ){
 const P=town.reg.persons,hh=P.hh[m]>=0?town.reg.households[P.hh[m]]:null;
 const H=hh&&hh.group>=0?town.reg.groups[hh.group]:null;
 if(!H||P.group[m]===H.id)return false;
 const was=P.group[m];
 join(town,H,m,t);
 if(log)S.townLog(town,t,m,'rejoined',-1,S.townPlaceOf(town,m),was,-1);
 return true;
}
S.groupRejoin=rejoin;

/* Who of a group is with a member now, and can talk: off the map, in the same place and awake (Stage 1's rule); on the
   map, within voice of him. */
function presentOf(town     ,G     ,pid     ,sim     ){
 const P=town.reg.persons;
 if(P.tier[pid]===0&&sim){
  const u=sim.unitOf(pid);if(!u)return[pid];
  return G.members.filter((m     )=>{if(m===pid)return true;if(P.tier[m]!==0||P.state[m]>ST.exposed||P.age[m]<12||P.asleep[m])return false;
   const v=sim.unitOf(m);return!!(v&&v.alive&&!v.editorRemoved&&Math.hypot(v.x-u.x,v.y-u.y)<=STR.voice);});
 }
 const here=S.townPlaceOf(town,pid);
 return G.members.filter((m     )=>P.state[m]<=ST.exposed&&!P.asleep[m]&&P.tier[m]===P.tier[pid]&&S.townPlaceOf(town,m)===here&&P.age[m]>=12&&P.trip[m]<0);
}
S.groupPresent=presentOf;
/* The other groups this group is in contact with, now and long enough to have talked: [{H, present, since, talked}]
   (organized M2). Under pressure (quick < 1) "come with us" comes before the introductions: a share of the talk is
   enough to weigh it, and what they know how to do is not told yet (talked false). */
S.groupContacts=function(town     ,G     ,present     ,t     ,sim     ,quick     ){
 quick=quick||1;
 const P=town.reg.persons,out       =[];if(!present.length)return out;
 const gs=st2(town),pid=present[0];
 if(P.tier[pid]===0&&sim){
  for(const [key,rec] of gs.pairs){
   if(t-rec.seen>3)continue;
   const [a,b]=key.split(':').map(Number);if(a!==G.id&&b!==G.id)continue;
   const H=town.reg.groups[a===G.id?b:a];if(!H||H.ended!=null)continue;
   const tk=talkTime(town,G.id,H.id);if(t-rec.since<tk*quick)continue;
   const us=present.map((m     )=>sim.unitOf(m)).filter(Boolean);
   const hp=H.members.filter((m     )=>{if(P.tier[m]!==0||P.state[m]>ST.exposed||P.age[m]<12)return false;const v=sim.unitOf(m);return!!(v&&v.alive&&us.some((u     )=>Math.hypot(v.x-u.x,v.y-u.y)<=STR.voice));});
   if(hp.length)out.push({H,present:hp,since:rec.since,talked:t-rec.since>=tk});
  }
  return out;
 }
 const here=S.townPlaceOf(town,pid),k=S.townPlaceKind(here);
 if(k!==PK.dwelling&&k!==PK.site&&k!==PK.cell)return out;
 const scene=k===PK.cell?S.townOptionCode('LOOK'):-1,help=S.townOptionCode('HELP');
 /* In the street only those who came to the same thing are together (a 100 m street is not one room). */
 if(k===PK.cell&&!present.every((m     )=>P.plan[m]===scene||P.plan[m]===help))return out;
 let since=-Infinity;for(const m of present)since=Math.max(since,hereSince(town,m,t));
 const byGroup=new Map();
 for(const j of S.townOcc(town,here)){
  const h=P.group[j];if(h<0||h===G.id||P.state[j]>ST.exposed||P.asleep[j]||P.tier[j]!==P.tier[pid]||P.age[j]<12||P.trip[j]>=0)continue;
  if(k===PK.cell&&P.plan[j]!==scene&&P.plan[j]!==help)continue;
  (byGroup.get(h)||byGroup.set(h,[]).get(h)).push(j);
 }
 /* In group order, each by person id: never the occupancy list's order, which a trip to the map and back reshuffles
    (the same choices at the same times, R2). */
 for(const [h,hp] of [...byGroup].sort((a,b)=>a[0]-b[0])){
  hp.sort((a     ,b     )=>a-b);
  const H=town.reg.groups[h];if(!H||H.ended!=null)continue;
  let s=since;for(const j of hp)s=Math.max(s,hereSince(town,j,t));
  const tk=talkTime(town,G.id,h);if(t-s<tk*quick)continue;
  out.push({H,present:hp,since:s,talked:t-s>=tk});
 }
 return out;
};
/* Two bands become one (or one person joins a band). The members of both who are there are the new band's; a household
   at home stays where it is with the rest of its own. A band that already exists takes the others in. */
S.groupMerge=function(town     ,G     ,gPresent     ,H     ,hPresent     ,t     ,sim     ){
 const reg=town.reg,P=town.reg.persons;
 let E     ;
 if(G.kind==='emergent'&&H.kind==='emergent'){E=G.members.length>=H.members.length?G:H;const other=E===G?H:G;
  other.ended=t;STR.stats.ended++;for(const m of other.members.slice())join(town,E,m,t);}
 else if(G.kind==='emergent'||H.kind==='emergent'){E=G.kind==='emergent'?G:H;for(const m of (E===G?hPresent:gPresent))join(town,E,m,t);}
 else{
  const site=S.townPlaceOf(town,gPresent[0]);
  E=newGroup(town,'emergent',site,t);E.formed.from=[G.id,H.id];
  for(const m of [...gPresent,...hPresent])join(town,E,m,t);
 }
 live(town,E);
 E.armed=E.members.some((m     )=>P.gun[m]>0&&P.state[m]<=ST.exposed)?1:0;
 const present=[...new Set([...gPresent,...hPresent])].filter(m=>P.group[m]===E.id);
 const domain=E.site>=0&&S.townPlaceKind(E.site)===PK.dwelling?'fortify':'move';
 leaderOf2(town,E,present.length?present:E.members,domain,t);
 STR.stats.merged++;const n=living(town,E).length;STR.stats.largest=Math.max(STR.stats.largest,n);
 const b=n<3?'2':n<5?'3-4':n<9?'5-8':n<13?'9-12':n<25?'13-24':'25+';STR.stats.sizes[b]=(STR.stats.sizes[b]||0)+1;
 S.townLog(town,t,E.leader>=0?E.leader:present[0]??E.members[0],'merged',hPresent[0]??-1,S.townPlaceOf(town,gPresent[0]),n,-1);
 endIfDone(town,G,t);endIfDone(town,H,t);
 return E;
};

/* On the map: who is within voice of whom, a battle second at a time (ai-net.js's 18 m, with a line of sight between
   their heads). Pairs of groups in voice, with the time they have been. */
function mapContacts(sim     ,town     ,tTown     ){
 const P=town.reg.persons,gs=st2(town),list=[];
 for(const u of sim.units){
  if(!u.townPerson||u.pid==null||!u.alive||u.zombie||u.editorRemoved||u.lifted)continue;
  const pid=u.pid;if(P.tier[pid]!==0||P.unit[pid]!==u.id||P.state[pid]>ST.exposed||P.group[pid]<0||P.age[pid]<12)continue;
  list.push(u);
 }
 if(list.length>=2){
  const cell=STR.voice,buckets=new Map(),key=(x     ,y     )=>x*65536+y;
  for(const u of list){const k=key(Math.floor(u.x/cell),Math.floor(u.y/cell));(buckets.get(k)||buckets.set(k,[]).get(k)).push(u);}
  const seen=new Set();
  for(const u of list){
   const cx=Math.floor(u.x/cell),cy=Math.floor(u.y/cell),gu=P.group[u.pid];
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const b=buckets.get(key(cx+dx,cy+dy));if(!b)continue;
    for(const v of b){
     if(v.id<=u.id)continue;const gv=P.group[v.pid];if(gv===gu)continue;
     const pk=Math.min(gu,gv)+':'+Math.max(gu,gv);if(seen.has(pk))continue;
     if(Math.hypot(u.x-v.x,u.y-v.y)>STR.voice)continue;
     if(sim.ray&&sim.ray({x:u.x,y:u.y,z:1.6},{x:v.x,y:v.y,z:1.6}))continue;
     seen.add(pk);
     const rec=gs.pairs.get(pk);
     if(!rec||tTown-rec.seen>3){gs.pairs.set(pk,{since:tTown,seen:tTown});STR.stats.mapPairs++;}else rec.seen=tTown;
    }}
  }
 }
 for(const [k,rec] of gs.pairs)if(tTown-rec.seen>30)gs.pairs.delete(k);
}

/* ---- Stage 2: the bookkeeping, once a town step, over the groups that are doing something --------------------------- */
/* A member lost (bitten, killed or turned) while doing what the group decided, within half an hour of it: the decision's
   cost, on whoever made it (organized M3: credit −0.2). */
function lossOf(town     ,G     ,m     ,t     ){
 const g=G.goal;if(!g||g.by==null||g.by<0||t<g.adoptedAt||t-g.adoptedAt>GM.blameFor||!g.with||!g.with.includes(m))return;
 const P=town.reg.persons,by=g.by,C=GM.credit;
 G.credit[by]=Math.max(C.floor,(G.credit[by]??1)+C.lost);
 g.lost=(g.lost||0)+1;G.failedAt=t;G.failBy=by;GM.stats.losses++;
 G.failLog=S.townLog(town,t,by,'lost',m,S.townPlaceOf(town,m),g.code??-1,P.expLog[m]);
}
function worked(town     ,G     ,t     ,why     ){
 const g=G.goal;if(!g||g.by==null||g.by<0||g.lost||g.worked)return;
 g.worked=t;G.credit[g.by]=Math.min(GM.credit.most,(G.credit[g.by]??1)+GM.credit.worked);GM.stats.worked++;
}
S.groupWorked=worked;
function bookkeep(town     ,t     ){
 const gs=st2(town),P=town.reg.persons,dt=Math.max(0,t-(gs.bookAt??t));gs.bookAt=t;
 const keep=[];
 for(const gid of gs.live){
  const G=town.reg.groups[gid];if(!G||G.ended!=null)continue;
  /* Losses since the last look (S.groupMindModel). */
  const snap=gs.snap[gid]||(gs.snap[gid]={});
  for(const m of G.members){
   const s=P.state[m],was=snap[m];
   if(GM.on&&was===ST.well&&(s===ST.exposed||s===ST.infected||s===ST.dead))lossOf(town,G,m,t);
   snap[m]=s;
  }
  if(GM.on){
   /* A house held, or a hiding place kept, ten minutes under threat with nobody lost: it worked. */
   const g=G.goal;
   if(g&&!g.worked&&!g.lost&&(g.type==='HOLD'||g.type==='HIDE')&&g.pressed&&t-g.adoptedAt>=GM.heldFor)worked(town,G,t,'held');
   /* Credit drifts back toward 1 by a fifth a day. */
   if(dt>0)for(const m in G.credit){const c=G.credit[m];G.credit[m]=c+(1-c)*Math.min(1,GM.credit.dayDrift*dt/86400);}
   /* A challenger's two minutes may run out between deliberations. */
   if(G.challenger&&t-G.challenger.since>=GM.challenge&&G.leader>=0&&P.state[G.leader]<=ST.exposed){
    const pres=presentOf(town,G,G.leader,null);if(pres.length>=2&&pres.includes(G.challenger.pid))leaderOf2(town,G,pres,G.lastDomain||'fight',t);
   }
  }
  /* A band drifting apart: a member out of the others' voice more than a minute has gone his own way. */
  if(STR.on&&G.kind==='emergent'){
   const L=living(town,G),apart=G.apart||(G.apart={});
   for(const m of L){
    if(isWith(town,G,m,L)){delete apart[m];continue;}
    if(apart[m]==null){apart[m]=t;continue;}
    if(t-apart[m]>=STR.apart){delete apart[m];STR.stats.fragmented++;
     S.townLog(town,t,m,'split',G.leader,S.townPlaceOf(town,m),G.id,-1);
     if(!rejoin(town,m,t,false)){G.members=G.members.filter((x     )=>x!==m);P.group[m]=-1;}
    }
   }
   endIfDone(town,G,t);
   if(G.ended!=null)continue;
  }
  /* Kept while a band, or while a decision is recent; a household with nothing going on is let go. */
  if(G.kind==='emergent'||G.goal&&t-G.goal.adoptedAt<3600||G.challenger)keep.push(gid);
  else delete gs.snap[gid];
 }
 gs.live=keep;
}
/* With the band: in its place (or on the band's way), or on the map within voice of another member. */
function isWith(town     ,G     ,m     ,L     ){
 const P=town.reg.persons;
 if(P.tier[m]===0){
  const sim=SIMS.get(town);if(!sim)return true;
  const u=sim.unitOf(m);if(!u)return true;
  return L.some((j     )=>{if(j===m||P.tier[j]!==0)return false;const v=sim.unitOf(j);return!!(v&&v.alive&&Math.hypot(v.x-u.x,v.y-u.y)<=STR.apartMap);});
 }
 if(P.trip[m]>=0){const T=town.reg.trips[P.trip[m]];return L.some((j     )=>j!==m&&P.trip[j]>=0&&town.reg.trips[P.trip[j]]&&town.reg.trips[P.trip[j]].to===(T&&T.to));}
 const here=S.townPlaceOf(town,m);
 return L.some((j     )=>j!==m&&(S.townPlaceOf(town,j)===here||P.tier[j]===0));
}
if(S.townCompute)S.townCompute('groupsStage2',function(town     ,tTown     ){
 if(!GR.on||!(STR.on||GM.on))return;
 if(!town.reg||!town.reg.groups||!town.reg.persons||Array.isArray(town.reg.persons)||!town.groupsState||!town.groupsState.live)return;
 bookkeep(town,tTown);
});
if(S.townApply)S.townApply('groupsMap',function(           out     ,T     ){
 const town=this.town;if(!town||!town.windowLive||!GR.on||!(STR.on||GM.on))return;
 if(!town.reg||!town.reg.persons||Array.isArray(town.reg.persons))return;
 SIMS.set(town,this);
 if(STR.on)mapContacts(this,town,town.clock.at0+T);
});

/* Arriving: where he is since now; home again, he is his household's again; a band that got where it went with nobody
   lost — the decision worked. */
const arrived0=S.townArrived;
S.townArrived=function(town     ,T     ,t     ,out     ){
 if(!(STR.on||GM.on)||!GR.on)return arrived0(town,T,t,out);
 const P=town.reg.persons,gs=st2(town);
 for(const j of T.members)if(P.trip[j]<0&&S.townPlaceOf(town,j)===T.to){gs.hereKey[j]=T.to;gs.hereT[j]=t;}
 arrived0(town,T,t,out);
 if(GM.on){
  const seen=new Set();
  for(const j of T.members){const G=S.townGroupOf(town,j);if(!G||seen.has(G.id))continue;seen.add(G.id);
   if(G.goal&&G.goal.code===T.purpose&&T.purpose>=0&&!G.goal.lost)worked(town,G,t,'arrived');}
 }
 if(STR.on)for(const j of T.members){
  if(P.state[j]>ST.exposed||S.townPlaceOf(town,j)!==T.to)continue;
  const G=S.townGroupOf(town,j);
  if(G&&G.kind==='emergent'&&T.to===S.townHomeKey(town,j)&&rejoin(town,j,t,true))STR.stats.home++;
 }
};

/* ---- deciding together (organized M5) ---- */
/* Called by choose.js when a member is due to decide and is with his household: returns the group if its options are the
   group's to decide (adopted now or under discussion), or null if he decides them alone (nobody with him, or milling).
   With Stage 2's models on, group-mind.js decides (keynote, support, adopt; strangers' merges). */
S.townGroupDecide=function(town     ,pid     ,t     ,out     ,ctx     ){
 if(!GR.on)return null;
 if((GM.on||STR.on)&&S.groupDecide)return S.groupDecide(town,pid,t,out,ctx);
 return decide1(town,pid,t,out,ctx);
};
function decide1(town     ,pid     ,t     ,out     ,ctx     ){
 if(!GR.on)return null;
 const P=town.reg.persons,G=S.townGroupOf(town,pid);if(!G)return null;
 const here=S.townPlaceOf(town,pid);
 const present=G.members.filter((m     )=>P.state[m]<=ST.exposed&&!P.asleep[m]&&P.tier[m]===P.tier[pid]&&S.townPlaceOf(town,m)===here&&P.age[m]>=12&&P.trip[m]<0);
 if(present.length<2)return null;
 if(G.pending&&G.pending.t>t)return G;
 if(t-G.decidedAt<GR.again)return G.goal?G:null;
 GR.stats.deliberations++;
 const threat=ctx.view.alarm>.6||S.townOcc(town,here).some((j     )=>P.state[j]===ST.infected)||!!(town.contact&&Object.values     (town.contact.breach).some(b=>b.key===here));
 const domain=threat?'fight':'fortify';
 const leader=leaderOf(town,G,present,domain);
 G.decidedAt=t;
 /* Each member's valuation of the group's options, from his own picture. */
 const vals     ={};
 for(const m of present)vals[m]=S.townValueOptions(town,m,m===pid?ctx:S.townCtx(town,m,t,{out}),true);
 const names=[...new Set(Object.values     (vals).flatMap(v=>v.map((x     )=>x.name)))];
 if(!names.length)return null;
 let adopt=null,by=leader,support=0;
 if(threat&&leader>=0&&G.share>=GR.centralise){
  /* Centralised: the leader decides alone, in his own thinking time (already spent: it is his decision's due time). */
  const pick=S.townPick(town,leader,vals[leader]||[]);if(pick){adopt=pick.name;support=1;GR.stats.centralised++;}
 }else{
  let tot=0;for(const m of present)tot+=G.w[m]||0;
  let best=null,bs=0;
  for(const o of names){
   let s=0;
   for(const m of present){const v=vals[m],mine=v.find((x     )=>x.name===o);if(!mine)continue;
    let alt=-Infinity;for(const x of v)if(x.name!==o&&x.V>alt)alt=x.V;
    const scale=Math.max(.05,GR.tau*Math.abs(mine.V));
    s+=(G.w[m]||0)/(1+CinderDMath.exp(-(mine.V-alt)/scale));}
   s/=tot||1;if(s>bs){bs=s;best=o;}
  }
  if(best&&bs>GR.adopt){adopt=best;support=bs;}
 }
 if(!adopt){GR.stats.milled++;return null;}
 /* A discussion takes time (organized M5): the group does what it was doing until it is done. */
 let dis=0;for(const m of present){const v=vals[m];if(!v.length)continue;const top=v.reduce((a     ,b     )=>b.V>a.V?b:a);if(top.name!==adopt)dis++;}
 const delay=threat&&support===1?0:GR.discuss[0]+GR.discuss[1]*Math.sqrt(present.length*dis/present.length);
 if(G.goal&&G.goal.type===adopt){G.goal.support=support;return G;}
 if(delay>0){G.pending={t:t+delay,type:adopt,by,support};S.townAt(town,t+delay,'group:adopt',G.id,{type:adopt,by,support,t0:t});return G;}
 adoptGoal(town,G,adopt,by,support,t,out);
 return G;
}
S.townGroupDecide1=decide1;
function adoptGoal(town     ,G     ,type     ,by     ,support     ,t     ,out     ){
 const P=town.reg.persons;GR.stats.adopted++;
 G.pending=null;G.goal={type,adoptedAt:t,by,support:+support.toFixed(2)};
 const o=S.options.get(type);
 if(by<0||P.state[by]>ST.exposed)by=G.members.find((m     )=>P.state[m]<=ST.exposed&&P.trip[m]<0)??-1;
 if(by<0||!o)return;
 /* (Stage 2, S.holdoutFullModel: the adopter on the map acts on the map, as group-mind.js's adoption does.) */
 const HF=S.holdoutFullModel,sim=HF&&HF.on===true&&P.tier[by]===0&&S.groupSimOf?S.groupSimOf(town):null;
 const ctx=S.townCtx(town,by,t,sim?{out,sim}:{out});
 const li=S.townLog(town,t,by,'decided',-1,ctx.here,o.code,P.learnLog[by],'the household, '+Math.round(support*100)+' %');
 ctx.logIndex=li;
 if(o.available(ctx)&&o.act)o.act(ctx,out);
 for(const m of G.members)if(P.state[m]<=ST.exposed&&S.townPlaceOf(town,m)===ctx.here&&P.trip[m]<0&&P.plan[m]===0)P.plan[m]=o.code;
}
S.townOn('group:adopt',(town     ,ev     ,out     )=>{
 const G=town.reg.groups[ev.a];if(!G||!G.pending||G.pending.t!==ev.t)return;
 if(G.pending.v2&&S.groupAdopt){S.groupAdopt(town,G,ev.b.type,ev.b.by,ev.b.support,ev.t,out,G.pending);return;}
 adoptGoal(town,G,ev.b.type,ev.b.by,ev.b.support,ev.t,out);
});

/* ---- HOLD HERE: barring the doors (organized M8, closed form off the map) ---- */
S.townHoldStart=function(town     ,pid     ,key     ,t     ,out     ,cause     ){
 if(!GR.on||S.townPlaceKind(key)!==PK.dwelling)return;
 const P=town.reg.persons,d=town.plan.dwellings[S.townPlaceId(key)];if(d.household<0)return;
 const hh=town.reg.households[d.household];
 if(hh.barring||hh.barred>=2)return;
 /* On the map the barricade is holdout.js's (A's), raised in the building's own doorways. */
 if(P.tier[pid]===0)return;
 const G=S.townGroupOf(town,pid),O=S.townOpenings(town,hh);
 const lead=G&&G.leader>=0?G.leader:pid;
 const stress=P.alarm[lead]*(1-P.nerve[lead]),fort=G&&G.competence[lead]?G.competence[lead].fortify:0;
 const order=O.map((o     ,i     )=>i);
 /* The back door forgotten: a frightened leader with no know-how, the front where the noise is (EST). */
 hh.forgot=[];
 for(const i of order){const o=O[i];if(o.kind===0)continue;
  if(S.townRandKey(town,'bar'+hh.id)<GR.bar.forget*stress*(1-fort)*(o.kind===3?1.5:1)){hh.forgot.push(o.kind);GR.stats.forgot++;hh.forgotLog=S.townLog(town,t,lead,'forgot',-1,key,o.kind,cause??-1);}}
 hh.barring={key,i:0,order:order.filter((i     )=>!hh.forgot.includes(O[i].kind)),piece:0,lead,cause:cause??-1};
 /* (Stage 2) Holding, it decides whom it lets in and what it does with the bitten (group-mind.js). */
 if(G&&S.holdoutFullModel&&S.holdoutFullModel.on===true&&S.groupDecidePolicy)S.groupDecidePolicy(town,G,t);
 if(S.townLesson(town,lead,'noise')>.3){hh.dark=1;S.townRefreshLights(town,hh.id);}
 barNext(town,hh,t);
};
function barNext(town     ,hh     ,t     ){
 const B=hh.barring;if(!B)return;
 const P=town.reg.persons,O=S.townOpenings(town,hh);
 if(B.i>=B.order.length){hh.barring=null;return;}
 const o=O[B.order[B.i]];
 const hands=S.townOcc(town,B.key).filter((j     )=>S.townAble(town,j)&&P.tier[j]===2&&!P.asleep[j]).length;
 if(!hands){hh.barring=null;return;}
 const c=GR.bar.carry,dt=(c[0]+S.townRandKey(town,'bar'+hh.id)*(c[1]-c[0]))/Math.min(2,hands);
 S.townAt(town,t+dt,'group:piece',hh.id,B.i);
}
S.townOn('group:piece',(town     ,ev     ,out     )=>{
 const hh=town.reg.households[ev.a],B=hh.barring;if(!B||B.i!==ev.b)return;
 const P=town.reg.persons,O=S.townOpenings(town,hh),o=O[B.order[B.i]];
 const hands=S.townOcc(town,B.key).filter((j     )=>S.townAble(town,j)&&P.tier[j]===2).length;
 if(!hands){hh.barring=null;return;}
 const hp=GR.bar.hp[Math.floor(S.townRandKey(town,'bar'+hh.id)*GR.bar.hp.length)];
 o.hp+=hp;o.braced=hands>=2?1:0;B.piece++;
 /* Dragging furniture is a sound (75-90 dB at 1 m, EST): the street hears it. */
 if(S.townSoundKind)S.townSoundKind(town,'dragging',S.townPlaceCell(town,B.key),ev.t,{place:B.key});
 const need=GR.bar.pieces[o.kind]||1;
 if(B.piece>=need){
  o.barLog=S.townLog(town,ev.t,B.lead,'barred',-1,B.key,o.kind,B.cause);
  hh.barred=(hh.barred||0)+1;GR.stats.barred++;B.i++;B.piece=0;
  /* Seen by the household: a door barred is a success of whoever led it (Stage 2, S.groupMindModel). */
  S.townWitnessed(town,B.lead,'fortify',GM.witnessed.success,false);
  if(hh.barred===1)announce(town,hh,ev.t);
 }
 barNext(town,hh,ev.t);
});

/* ---- a spot, and joining it ---- */
function announce(town     ,hh     ,t     ){
 const G=town.reg.groups[hh.group];if(!G)return;
 const P=town.reg.persons,gs=gstate(town);
 G.spot=1;GR.stats.spots++;
 const armed=G.members.some((m     )=>P.gun[m]>0&&P.state[m]<=ST.exposed)?1:0;G.armed=armed;
 gs.spots[G.id]={group:G.id,key:G.site,cell:S.townPlaceCell(town,G.site),armed,t};
 S.townLog(town,t,G.leader>=0?G.leader:hh.members[0],'spot',-1,G.site,armed,-1);
 /* The neighbours hear of it: a call, a shout across the street. */
 for(const n of hh.nb){
  const o=town.reg.households[n];if(!o)continue;
  const at=t+GR.tellNeighbours[0]+S.townRandKey(town,'spot'+hh.id+'/'+n)*(GR.tellNeighbours[1]-GR.tellNeighbours[0]);
  S.townAt(town,at,'group:spotTold',n,G.id);
 }
}
S.townOn('group:spotTold',(town     ,ev     )=>{
 const o=town.reg.households[ev.a],G=town.reg.groups[ev.b],P=town.reg.persons,gs=gstate(town);
 if(!o||!G||G.fell)return;
 for(const m of o.members){
  if(P.state[m]>ST.exposed||P.asleep[m]||P.tier[m]!==2||P.age[m]<16)continue;
  if(S.townPlaceOf(town,m)!==S.townPlace(PK.dwelling,o.dwelling))continue;
  const k=gs.knows[m]||(gs.knows[m]=[]);if(!k.includes(G.id))k.push(G.id);
  S.townLearn(town,m,{kind:'spot',cell:S.townPlaceCell(town,G.site),n:G.members.length,frame:-1,conf:.8,channel:'voice',from:G.leader,alarm:P.alarm[m]},ev.t);
  S.townScheduleDecision(town,m,'learned',ev.t,.5);
 }
});
/* The spots a person knows of, best first (choose.js JOIN): armed, bigger, nearer. */
S.townSpotsKnown=function(ctx     ){
 const gs=gstate(ctx.town),k=gs.knows[ctx.pid];if(!k||!k.length)return[];
 const P=ctx.town.reg.persons,out=[];
 for(const gid of k){const G=ctx.town.reg.groups[gid],s=gs.spots[gid];if(!G||!s||G.fell||G.id===P.group[ctx.pid])continue;
  out.push({group:gid,key:s.key,cell:s.cell,armed:G.armed,size:G.members.filter((m     )=>P.state[m]<=ST.exposed).length});}
 const here=S.townPlaceCell(ctx.town,ctx.here);
 out.sort((a,b)=>(b.armed-a.armed)||(S.townCellDist(ctx.town.plan,here,a.cell)-S.townCellDist(ctx.town.plan,here,b.cell))||(b.size-a.size)||(a.group-b.group));
 return out;
};
/* (Stage 2, S.holdoutFullModel) THE DOOR. Who comes to a holding household is let in by its policy (group-mind.js): 'nobody'
   turns away all but kin (a tie of 0.6 or more to one inside); 'inspect' looks at the bitten's hands, forearms and neck
   (found by S.groupFindBite with the best medical know-how inside), and with the bitten to be put out a man who is let
   in is asked to strip, which a man hiding his bite refuses, and a refusal is a sign. A bite found: put out, or let in to
   a room of his own ('isolate': the struggle off the map is K's, request k-o4). Pure dice of the house and the man. */
function intake(town     ,G     ,j     ,t     ){
 const HF=S.holdoutFullModel;if(!HF||HF.on!==true||!G.policy)return'in';
 const P=town.reg.persons,pol=G.policy,inside=living(town,G);
 const kin=inside.some((m     )=>S.townTie&&S.townTie(town,m,j)>=.6);
 if(pol.intake==='nobody'&&!kin){HF.stats.refused=(HF.stats.refused||0)+1;return'refused';}
 if(pol.intake!=='inspect'||P.state[j]!==ST.exposed)return'in';
 let med=0;for(const m of inside){const c=G.competence[m];if(c&&c.medical>med)med=c.medical;}
 const die=(q     )=>S.livingDice(town.seed,0x34000000+j,G.id*4+q);
 let found=die(0)<S.groupFindBite(town,j,med,false,null);
 if(!found&&pol.bitten==='out'){if(P.conceal[j]===1)found=true;else found=die(1)<S.groupFindBite(town,j,med,true,null);}
 if(!found){HF.stats.missed=(HF.stats.missed||0)+1;return'in';}
 HF.stats.found=(HF.stats.found||0)+1;
 if(pol.bitten==='out')return'refused';
 const gs=gstate(town);(gs.isolated||(gs.isolated={}))[j]=t;return'in';
}
S.townIntake=intake;
/* Shut in a room of his own by the household's policy (request k-o4: the struggle off the map reads it). */
S.townIsolated=(town     ,pid     )=>{const gs=town.groupsState;return!!(gs&&gs.isolated&&gs.isolated[pid]!=null);};
S.townJoinArrived=function(town     ,live     ,T     ,t     ,out     ){
 const P=town.reg.persons;
 for(const j of live){
  const gid=P.planTgt[j],G=town.reg.groups[gid];if(!G||G.fell)continue;
  if(intake(town,G,j,t)==='refused'){P.plan[j]=0;S.townLog(town,t,j,'refused',G.leader>=0?G.leader:G.members[0],T.to,0,-1);S.townScheduleDecision(town,j,'learned',t,.8);continue;}
  const old=S.townGroupOf(town,j);if(old&&old!==G){old.members=old.members.filter((m     )=>m!==j);}
  if(!G.members.includes(j))G.members.push(j);P.group[j]=G.id;
  if(!G.competence[j]){const c={fight:P.gun[j]?GR.know.gun.fight:0,fortify:0,medical:0};G.competence[j]=c;G.credit[j]=1;}
  P.plan[j]=S.townOptionCode('HOLD');
  GR.stats.joined++;
  S.townLog(town,t,j,'joined',G.leader>=0?G.leader:G.members[0],T.to,G.armed,-1);
 }
};
S.townHouseFell=function(town     ,hh     ,t     ,li     ,out     ){
 const G=town.reg.groups[hh.group];if(!G)return;
 G.fell=t;
 /* Credit: the leader of a house that fell loses some (Hollander 1958). */
 if(G.leader>=0)G.credit[G.leader]=Math.max(.2,(G.credit[G.leader]??1)-.2);
 /* (Stage 2) A door forgotten is seen for what it was: the barring's leader's failure. */
 if(hh.forgot&&hh.forgot.length&&hh.barring===null&&GM.on&&G.leader>=0)S.townWitnessed(town,G.leader,'fortify',GM.witnessed.failure,false);
};

/* ---- the group's place in the level-of-detail contract (LIVING-PLAN §2.2): it crosses with its members ---- */
if(S.tiers)S.tiers.register('group',{
 promote(id     ,why     ){const town=this&&this.town;if(!town)return false;const G=town.reg.groups[id];if(!G)return false;let n=0;for(const m of G.members)if(this.promote&&this.promote(m,why))n++;return n>0;},
 demote(id     ){const town=this&&this.town;if(!town)return false;const G=town.reg.groups[id];if(!G)return false;for(const m of G.members)if(this.demote)this.demote(m);return true;},
 placeOf(id     ){const town=this&&this.town;if(!town)return-1;const G=town.reg.groups[id];return G?G.site:-1;}
});
})();
