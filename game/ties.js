/* GENERATED from src/ties.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Neighbourhood 6.3 (Stage 2), O1 — ties: who each person is to the others (STAGE2-PLAN.md §5.6 O1; living-organized.md
   M1). Owner: O.

   WHAT. The register already holds the town's people as households, the households each has kin among, the friends each
   person has and the households either side of each door (town-register.js), and who works where on which shift. A tie
   is read from those, at the moment it is asked, never stored for a pair and never drawn: the same two people are the
   same to each other at every tier and every time.

   | tie                                     | strength (EST, organized M1) | from                                           |
   |-----------------------------------------|------------------------------|------------------------------------------------|
   | husband and wife, parent and child      | 1.0                          | the household (its first two adults a couple)  |
   | brother and sister, other family        | 0.7                          | the household; a kin household of the register |
   | close friend                            | 0.6                          | the register's friends                         |
   | neighbour on the same street            | 0.3                          | the register's neighbouring households         |
   | workmate                                | 0.25                         | the same workplace and shift                   |
   | acquaintance                            | 0.15                         | ten minutes in one band of strangers (EST)     |
   | stranger                                | 0                            |                                                |

   Kin are rows, never shares of a cell (LIVING-PLAN R10): a man knows where his son should be (a friend's house on Ash
   Lane), not whether he is alive. Strength is the largest tie two people have.

   Read by Stage 2's group models: how much a member trusts the one who proposes (group-mind.js), whether the people a
   group would take in are strangers (groups.js), and the person's card. With S.strangersModel and S.groupMindModel off
   nothing asks, and nothing in a battle changes. COST: a tie is a few list lookups (about a microsecond). */
(function(){
'use strict';
const {Simulation:S}=CinderSim;

const TIE     ={
 kinds:['stranger','spouse','parent','child','sibling','family','kin','friend','neighbour','workmate','acquaintance'],
 strength:{stranger:0,spouse:1,parent:1,child:1,sibling:.7,family:.7,kin:.7,friend:.6,neighbour:.3,workmate:.25,acquaintance:.15},
 parentGap:14,             // years: an adult of the couple and a member this much younger are parent and child (EST)
 acquaintAfter:600         // s in one band of strangers before they are acquaintances (EST)
};
S.tieModel=TIE;

/* Within a household: the register makes its first two members adults and a couple (town-register.js), the rest mostly
   their children, or grown children and family. */
function within(town     ,a     ,b     ){
 const P=town.reg.persons,hh=town.reg.households[P.hh[a]];if(!hh)return'family';
 const ia=hh.members.indexOf(a),ib=hh.members.indexOf(b);
 if(ia<2&&ib<2&&P.age[a]>=18&&P.age[b]>=18)return'spouse';
 if(ia<2&&ib>=2)return P.age[a]-P.age[b]>=TIE.parentGap?'parent':'family';
 if(ib<2&&ia>=2)return P.age[b]-P.age[a]>=TIE.parentGap?'child':'family';
 return'sibling';
}
/* The tie of a to b, by its kind's name (a's view: 'parent' means a is b's parent). */
S.townTieKind=function(town     ,a     ,b     ){
 if(a===b)return'self';
 const P=town.reg.persons,R=town.reg;
 if(P.hh[a]>=0&&P.hh[a]===P.hh[b])return within(town,a,b);
 const ha=P.hh[a]>=0?R.households[P.hh[a]]:null;
 if(ha&&P.hh[b]>=0&&ha.kin.includes(P.hh[b]))return'kin';
 const fa=S.townFriends(town,a);for(let i=0;i<fa.length;i++)if(fa[i]===b)return'friend';
 const fb=S.townFriends(town,b);for(let i=0;i<fb.length;i++)if(fb[i]===a)return'friend';
 if(ha&&P.hh[b]>=0&&ha.nb.includes(P.hh[b]))return'neighbour';
 const hb=P.hh[b]>=0?R.households[P.hh[b]]:null;
 if(hb&&P.hh[a]>=0&&hb.nb.includes(P.hh[a]))return'neighbour';
 if(P.work[a]>=0&&P.work[a]===P.work[b]&&P.shift[a]===P.shift[b])return'workmate';
 if(acquainted(town,a,b))return'acquaintance';
 return'stranger';
};
/* Strangers who have been one band for ten minutes know each other (groups.js keeps when each joined). */
function acquainted(town     ,a     ,b     ){
 const gs=town.groupsState,P=town.reg.persons;if(!gs||!gs.joinedAt)return false;
 const g=P.group[a];if(g<0||g!==P.group[b])return false;
 const G=town.reg.groups[g];if(!G||G.kind!=='emergent')return false;
 const t=town.clock.t;return t-(gs.joinedAt[a]??t)>=TIE.acquaintAfter&&t-(gs.joinedAt[b]??t)>=TIE.acquaintAfter;
}
S.townTie=function(town     ,a     ,b     ){const k=S.townTieKind(town,a,b);return k==='self'?1:TIE.strength[k]||0;};
S.townIsStranger=function(town     ,a     ,b     ){return S.townTie(town,a,b)<TIE.strength.acquaintance;};

/* His ties, strongest first: his household, his kin households' people, his friends; his neighbours' and workmates'
   adults (a few of each). [{pid, kind, s}] */
S.townTiesOf=function(town     ,pid     ,most     ){
 const P=town.reg.persons,R=town.reg,out       =[],seen=new Set([pid]);
 const add=(j     ,kind     )=>{if(seen.has(j)||j<0||j>=R.count)return;seen.add(j);out.push({pid:j,kind,s:TIE.strength[kind]||0});};
 const hh=P.hh[pid]>=0?R.households[P.hh[pid]]:null;
 if(hh){for(const j of hh.members)add(j,within(town,pid,j));
  for(const k of hh.kin){const o=R.households[k];if(o)for(const j of o.members)add(j,'kin');}}
 const fr=S.townFriends(town,pid);for(let i=0;i<fr.length;i++)add(fr[i],'friend');
 if(hh)for(const k of hh.nb){const o=R.households[k];if(!o)continue;let n=0;for(const j of o.members)if(P.age[j]>=18&&n++<2)add(j,'neighbour');}
 if(P.work[pid]>=0){let n=0;for(let j=0;j<R.count&&n<6;j++)if(j!==pid&&P.work[j]===P.work[pid]&&P.shift[j]===P.shift[pid]){add(j,'workmate');n++;}}
 out.sort((a,b)=>b.s-a.s||a.pid-b.pid);
 return most?out.slice(0,most):out;
};

/* What a man calls one of his own ("son", "wife", "brother"), for the card and the log. */
const WORD     ={spouse:['wife','husband'],parent:['daughter','son'],child:['mother','father'],sibling:['sister','brother'],family:['relative','relative'],
 kin:['relative','relative'],friend:['friend','friend'],neighbour:['neighbour','neighbour'],workmate:['workmate','workmate'],acquaintance:['acquaintance','acquaintance']};
S.townKinWord=function(town     ,pid     ,j     ){const k=S.townTieKind(town,pid,j);const w=WORD[k];return w?w[town.reg.persons.sex[j]?1:0]:'stranger';};

/* The person's card (organized §8): "Marta Garcia, nurse, 41; husband Dale (here); son Luis (at the Kellys' house on Ash
   Lane)". His family and kin with where each is now, by his own household's places (what he would know). */
S.townPersonCard=function(town     ,pid     ){
 const P=town.reg.persons,R=town.reg;if(!(pid>=0&&pid<R.count))return[];
 const ST=S.townStates,first=(j     )=>S.townName(town,j).split(' ')[0];
 const lines=[S.townName(town,pid)+', '+S.townOccupation(town,pid)+', '+P.age[pid]];
 const here=S.townPlaceOf(town,pid),kin=[];
 const hh=P.hh[pid]>=0?R.households[P.hh[pid]]:null;
 if(hh)for(const j of hh.members){
  if(j===pid)continue;
  const at=S.townPlaceOf(town,j),st=P.state[j];
  const where=st===ST.dead?'dead':st===ST.gone?'out of town':at===here?'here':S.townPlaceText(town,at);
  kin.push(S.townKinWord(town,pid,j)+' '+first(j)+' ('+where+')');
 }
 if(kin.length)lines[0]+='; '+kin.join('; ');
 const kh=S.knowhowNames?S.knowhowNames(S.townKnowhow(town,pid)).filter((k     )=>k!=='local'):[];
 if(kh.length)lines.push('Knows: '+kh.join(', '));
 const plural=(n     )=>/(s|x|z|ch|sh)$/.test(n)?n+'es':n+'s';
 if(hh&&hh.kin.length)lines.push('Family in town: '+hh.kin.map((k     )=>R.households[k]).filter((o     )=>o&&o.members.length).map((o     )=>'the '+plural(S.townSurname(town,o.members[0]))).join(', '));
 return lines;
};
})();
