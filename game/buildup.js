/* GENERATED from src/buildup.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Build-up 4.8 — the race a landing is.

   A landing is a race. The side coming over the beach brings its strength in behind it a ship at a time;
   the side holding the coast brings its strength up a road. Whoever builds up faster on the ground that
   matters has the odds when it is fought for, and the whole of the art on both sides is to win that race:
   for the landing force, to keep its follow-on coming and to cut the other side's road; for the defence, to
   counter-attack before the build-up is complete.

   The campaign had no race in it. Measured over twenty campaigns, holding the line after a landing (the
   numbers are in UPDATE-WING-48.md): the company's whole draft for the war was thirty-five men, gone by the
   sixth week; and the other side added four to eleven men a week that nothing could touch, stripped its
   quiet sectors twelve per cent a week with no floor and no limit on what it could move, and put all of it
   on the one sector in front of the company — a hundred and eighty men on it by the sixteenth week, dug in
   to the ceiling by the fifth, against fifty-nine of ours. A company that held to rebuild came out of it
   worse off every week it held, so it never could.

   OURS — THE FOLLOW-ON. The force that lands is the first of it. A draft about the size of the company again
   comes forward behind it for the war, a few men a week from the day the formation is raised, into the
   depot — which now forms courses big enough to train it, up to the size of a founding course — and out of
   the depot to the company. Finite still; slow still, because a man drafted this week is a rifleman in
   fourteen. And while the beachhead holds and the railhead is ours and in supply, the company's
   establishment is raised a section at a time — the battalion behind it sending it men to hold more ground
   with — up to the cap. The men to fill it still have to come through the depot. How deep the follow-on
   is depends on the war (the theatre's fortune) and on the army: Zarechye has more people than any two of
   its neighbours, the Compact cannot replace a man, the Fifth is long-service volunteers, the Whistle has
   the towns.

   THEIRS — THE ROAD. Their replacements come up a road, and a road can be cut. What reaches their front in a
   week is what their road will carry: the season (the thaw takes the roads from both sides), how much of
   their ground still connects back to the citadel, and whatever has been done to it — a bridge dropped, a
   dump burned (deep-tasks.js). And moving men about is moving them along roads: what they can shift between
   sectors in a week — the reserve onto the threatened sector, men taken off a quiet one, the line
   thickened while we rest — is a number of men, not a share of everything they have, and a cut road
   carries fewer. A quiet sector keeps a garrison: a sector stripped to nothing is a sector given away.
   Works need stores coming up the same road, so a sector dug in on a cut road digs in slower.

   Every lever they have on us — sabotage on our convoys, our dumps, our bridges — we now have on them, and
   the people who pull it are the detachments.

   Gameplay figures chosen so the race can be won and lost both ways and the levers order correctly, not a
   claim about any real force's lift, replacement rate or road capacity. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const A=root.CinderAcademy;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n     )=>Math.round(v*Math.pow(10,n))/Math.pow(10,n);

const BUILD     ={
 /* The follow-on: a share of the establishment for the war, arriving over so many weeks from the raise. */
 followOn:{share:1.4,weeks:16},
 /* Each army's people (colours.js has why). A multiplier on the follow-on. */
 army:{coalition:.9,federation:1.3,legion:.85,militia:1.1,baseline:1},
 armyNote:{coalition:'The Compact cannot replace a man: six small coasts, and every one of them counted.',
  federation:'Zarechye has more people than any two of its neighbours, and drafts them.',
  legion:'The Fifth is long-service volunteers, and there are only so many.',
  militia:'The Whistle has the towns, and the towns turn out.',
  baseline:'The Establishment is built to the middle of every table.'},
 /* The establishment, raised a section at a time while the beachhead holds, up to the cap; how far it can
    go is half the establishment again in an ordinary war, more or less with the theatre's fortune. */
 growth:{every:2,step:6,share:.5},
 /* Their road. `move` is the men they can shift between sectors in a week with it whole; a quiet sector
    keeps at least `keep[0] + keep[1] × depth`; works grow at `fortify[0] + fortify[1] × road` of their
    rate. The road never falls below `floor`. */
 road:{move:12,floor:.15,fortify:[.4,.6],keep:[16,3]},
 version:1
};
C.buildupModel=BUILD;

/* ---- ours ----------------------------------------------------------------------------------------------- */

function ensure(c     ){
 if(c.buildup&&c.buildup.version===BUILD.version)return c.buildup;
 const b=c.buildup||{};
 b.version=BUILD.version;
 if(b.total==null){
  const own=(c.factions&&c.factions[0])||'coalition';
  const fortune=c.fortune&&c.fortune.draft!=null?c.fortune.draft:1;
  b.total=Math.round((c.establishment||64)*BUILD.followOn.share*fortune*(BUILD.army[own]??1));
  b.perWeek=Math.max(1,Math.ceil(b.total/BUILD.followOn.weeks));
  b.landed=0;b.base=c.establishment||64;
  b.cap=Math.min(C.RULES.manpowerCap,b.base+Math.round(b.base*BUILD.growth.share*clamp(fortune,.3,1.3)));
  b.weeksAshore=0;b.raised=[];b.army=own;
 }
 b.cuts??=[];b.log??=[];
 c.buildup=b;
 return b;
}
C.buildupOf=ensure;

/* The company is ashore, or was never going to be put on a beach. */
function ashore(c     ){
 if(!c||c.over)return false;
 if(c.founding&&c.founding.state!=='RAISED')return false;
 const f=C.footholdOf?C.footholdOf(c):c.foothold;
 return!(f&&f.state==='PENDING');
}
C.ashore=ashore;

/* A week's draft comes forward, into the depot. Run in the depot's week (academy.js), which is every week
   including the founding's, before the depot forms its next course. */
function arrive(c     ){
 const b=ensure(c);
 const n=Math.max(0,Math.min(b.total-b.landed,b.perWeek));
 b.thisWeek=n;
 if(!n)return 0;
 c.draft=(c.draft||0)+n;
 b.landed+=n;
 return n;
}
if(A&&A.WEEK_HOOKS)A.WEEK_HOOKS.push(function(c     ){arrive(c);});

/* The railhead is ours and in supply: what the battalion behind the company wants to see before it sends
   it more men to hold ground with. */
function beachheadSound(c     ){
 const t=c.theatre;
 if(!t||!t.nodes.railhead)return true;
 return t.nodes.railhead.held===0&&t.nodes.railhead.supplied!==false;
}

/* ---- theirs -------------------------------------------------------------------------------------------- */

function activeCuts(c     ){
 const b=ensure(c),op=c.operation||0;
 return b.cuts.filter((x     )=>x.until>op);
}
/* What their road will carry this week, of what it carries whole. */
function roadFactor(c     ){
 const t=c.theatre;
 if(!t)return 1;
 const season=C.theatreSeason?C.theatreSeason(c):{supply:1};
 const held=Object.values     (t.nodes).filter(n=>n.held===1);
 const connected=held.length?held.filter((n     )=>n.supplied!==false).length/held.length:1;
 let f=(season.supply??1)*connected;
 for(const cut of activeCuts(c))if(cut.road)f*=1-cut.road;
 return clamp(f,BUILD.road.floor,1);
}
C.roadFactor=roadFactor;
/* The men they can move between sectors this week. */
C.redMoveCap=(c     )=>Math.round(BUILD.road.move*roadFactor(c));
/* The garrison a quiet sector of theirs keeps. */
C.redSectorKeep=(node     )=>BUILD.road.keep[0]+BUILD.road.keep[1]*(node.depth||0);
/* How fast a sector of theirs digs in this week, of its ordinary rate: the road brings the stores, and a
   dump burned behind it brings none for a while. */
C.redWorksFactor=function(c     ,node     ){
 for(const cut of activeCuts(c))if(cut.works&&(cut.sector===node.key||(C.sectorNeighbours?C.sectorNeighbours(cut.sector).includes(node.key):false)))return 0;
 const R=BUILD.road.fortify;
 return R[0]+R[1]*roadFactor(c);
};
/* A cut: what a detachment did to their road, until when, and what it does. `road` is the share of the road
   it takes; `works` stops the works on the sector and those round it. */
C.roadCut=function(c     ,cut     ){
 const b=ensure(c);
 const op=c.operation||0;
 const rec={kind:cut.kind,label:cut.label,sector:cut.sector,road:cut.road||0,works:!!cut.works,from:op,until:op+Math.max(1,cut.weeks||3),by:cut.by||null};
 b.cuts.push(rec);
 b.cuts=b.cuts.filter((x     )=>x.until>op-12).slice(-16);
 return rec;
};
C.roadCuts=activeCuts;

/* ---- the week ------------------------------------------------------------------------------------------- */

C.extend({
 onCreate(c     ){ensure(c);},
 onLoad(c     ){ensure(c);},
 onOutcome(c     ,outcome     ,report     ){
  const b=ensure(c);
  report.followOn=b.thisWeek||0;
  /* The establishment, raised while the beachhead holds. */
  if(ashore(c)){
   b.weeksAshore++;
   if(b.weeksAshore%BUILD.growth.every===0&&c.establishment<b.cap){
    if(beachheadSound(c)){
     const from=c.establishment;
     c.establishment=Math.min(b.cap,c.establishment+BUILD.growth.step);
     b.raised.push({operation:c.operation,from,to:c.establishment});
     report.establishment={from,to:c.establishment};
     report.note=(report.note?report.note+' ':'')+'The battalion has raised the company’s establishment from '+from+' to '+c.establishment+' men.';
    }else report.establishmentHeld='The railhead is not ours and in supply: nobody is sending men to a beachhead that is not secure.';
   }
  }
  const cuts=activeCuts(c);
  if(cuts.length)report.roadCuts=cuts.map((x     )=>({label:x.label,until:x.until}));
  report.road=round(roadFactor(c),2);
 }
});

/* ---- what the brief says ------------------------------------------------------------------------------- */

/* The race, as the staff can see it: ours counted, theirs estimated through our own intelligence, which is
   what everything about them on the brief is. */
C.buildupSummary=function(c     ){
 if(!c)return null;
 const b=ensure(c),a=c.academy||null;
 const o=c.opfor;
 const acc=C.ourIntelligence?C.ourIntelligence(c):.4;
 const courses=a?(a.intakes||[]).filter((i     )=>i.state==='RUNNING'&&!i.founding).map((i     )=>{
  const boardAt=(C.academyModel.standards[i.standard]||C.academyModel.standards.normal).boardAt;
  return{name:i.name,week:i.week,boardIn:Math.max(0,boardAt-i.week+1),strength:(i.candidates||[]).filter((x     )=>x.state==='TRAINING').length};
 }).sort((x     ,y     )=>x.boardIn-y.boardIn):[];
 const fit=c.roster.filter((s     )=>s.state==='FIT').length;
 const holding=c.roster.filter((s     )=>s.state!=='DEAD'&&s.state!=='POSTED').length;
 const every=BUILD.growth.every,nextGrowth=c.establishment<b.cap&&ashore(c)?every-(b.weeksAshore%every):null;
 const road=roadFactor(c);
 const known=acc>.5;
 const want=7.5;
 return{
  ours:{draft:c.draft||0,perWeek:b.landed<b.total?b.perWeek:0,toCome:b.total-b.landed,total:b.total,
   courses,waiting:a?(a.posting||[]).length:0,establishment:c.establishment,cap:b.cap,base:b.base,nextGrowth,
   fit,holding,room:Math.max(0,c.establishment-holding),army:b.army,armyNote:BUILD.armyNote[b.army]||'',
   secure:beachheadSound(c),ashore:ashore(c)},
  theirs:{road:known?round(road,2):null,roadWord:road>.85?'open':road>.6?'slowed':road>.35?'badly cut':'barely moving',
   perWeek:known?Math.round(want*road*10)/10:null,move:known?C.redMoveCap(c):null,
   draft:o&&acc>.7?o.draft:null,exhausted:!!(o&&o.exhausted),
   cuts:activeCuts(c).map((x     )=>({label:x.label,sector:x.sector,until:x.until,weeks:x.until-(c.operation||0)}))},
  accuracy:round(acc,2)
 };
};

if(typeof module!=='undefined'&&module.exports)module.exports=BUILD;
})(typeof globalThis!=='undefined'?globalThis:this);
