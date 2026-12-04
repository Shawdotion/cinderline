/* GENERATED from src/highlights.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — the week's best, and the reel.

   The depot fights dozens of bouts a week, fires range details and plays its cup, and every one of them
   can be watched — which is a list nobody reads. Each week the depot now picks out the few worth watching,
   from what the record says happened in them:

     A MAN WHO DID SOMETHING   put three or four out on his own, was the last of his side and held, did the
                               thing the staff noted down (a standout); a live round or an injury is on
                               the list as well, for the other reason.
     THE FIGHT ITSELF          a cup final, a semi-final, a decider; a bout over in a minute; one that went
                               on and on.
     THE RANGE                 the best detail of the week, better still if it is the best the book holds.

   The best three of the week are at the head of the week's page, each with its WATCH. The best of all of
   them are kept in THE REEL — kept whole, so they can still be watched when the week's own record has
   let the bout go — and the reel is shown when a cup is won and when the campaign ends, and whenever it is
   asked for.

   Reads what the week recorded; writes only the digest's list and the reel. */
(function(root){
'use strict';
const C=root.CinderCampaign,A=root.CinderAcademy;
if(!C||!A||!A.WEEK_HOOKS)return;

const HL={perWeek:3,reel:10,min:3};
C.highlightsModel=HL;

function feats(men     ,names     ,standouts     ){
 let score=0;const why=[];
 const top=(men||[]).slice().sort((a     ,b     )=>(b.hits||0)-(a.hits||0))[0];
 if(top&&(top.hits||0)>=3){score+=2+((top.hits||0)-3)*1.5;why.push((names(top.id)||'A man')+' put '+top.hits+' out');}
 for(const side of [0,1]){
  const alive=(men||[]).filter((m     )=>m.team===side&&!m.out);
  const all=(men||[]).filter((m     )=>m.team===side);
  if(all.length>=3&&alive.length===1){score+=2.5;why.push((names(alive[0].id)||'One man')+' was the last of his side standing');break;}
 }
 for(const s of standouts||[]){score+=s.good?2:1;if(why.length<3)why.push((s.name||names(s.id)||'A man')+': '+s.what);}
 return{score,why};
}

function boutHighlight(b     ,groupName     ){
 const names=(id     )=>b.names&&b.names[id];
 const f=feats(b.men,names,(b.standouts||[]).map((s     )=>({...s,name:names(s.id)})));
 let score=1+f.score;const why=f.why.slice();
 for(const acc of b.accidents||[]){score+=2.5;why.push((acc.kind==='live'?'A live round':'An injury')+(acc.unit!=null&&names(acc.unit)?' — '+names(acc.unit):''));}
 const d=b.duration||0;
 if(d>0&&d<90&&b.winner!=null){score+=1;why.push('Over in '+d+' seconds');}
 else if(d>300){score+=.5;why.push('A long one: '+Math.floor(d/60)+' minutes');}
 const won=b.winner==null?'no result':b.winner===b.attacker?'the attack won':'the defence held';
 return{kind:'bout',id:b.id,course:b.courseId||null,score:Math.round(score*10)/10,
  title:groupName+' · '+b.event+' — '+won,why,spec:b.spec||null,event:b.event,week:b.week};
}
function legHighlight(x     ){
 const {cup,round,match,leg}=x;
 const names=(id     )=>((leg.men||[]).find((m     )=>m.id===id)||{}).name;
 const f=feats(leg.men,names,leg.standouts);
 let score=1.5+f.score;const why=f.why.slice();
 const label=String(round.label||'');
 if(/final/i.test(label)&&!/semi|quarter/i.test(label)){score+=3;why.unshift('The final');}
 else if(/semi/i.test(label)){score+=1.5;why.unshift('A semi-final');}
 const i=(match.legs||[]).indexOf(leg);
 if(i>=2){score+=2;why.unshift('The decider');}
 const E=cup.entries||[];
 return{kind:'leg',id:leg.id,score:Math.round(score*10)/10,
  title:cup.name+', '+label.toLowerCase()+': '+((E[match.a]||{}).name||'?')+' against '+((E[match.b]||{}).name||'?'),
  why,spec:leg.spec||null,cupName:cup.name,roundLabel:label,week:null};
}
function drillHighlight(c     ,d     ,groupName     ){
 const res=d&&(d.results||d.men)||[];
 if(!res.length)return null;
 const top=res.slice().sort((x     ,y     )=>(y.score||0)-(x.score||0))[0];
 let score=.5;const why=[];
 const same=(c.drills||[]).filter((x     )=>x.practice===d.practice&&x.id!==d.id&&(x.results||x.men||[]).length);
 const best=same.reduce((m     ,x     )=>Math.max(m,...(x.results||x.men).map((r     )=>r.score||0)),0);
 if((top.score||0)>best&&same.length>=3){score+=3;why.push('The best '+(d.label||'detail').toLowerCase()+' the book holds: '+top.name);}
 if((top.score||0)>=.95){score+=2;why.push(top.name+': as near perfect as it gets');}
 if(!why.length)why.push('Best of the detail: '+top.name);
 return{kind:'drill',id:d.id,score:Math.round(score*10)/10,title:groupName+' · '+(d.label||'Range'),why,spec:d.spec||null,label:d.label,week:null};
}

A.WEEK_HOOKS.push(function(c     ,a     ){
 const d=a.digest&&a.digest[0];
 if(!d||d.week!==a.week||d.highlights)return;
 const out=[];
 for(const g of d.classes||[])for(const it of g.items||[]){
  const ref=it.ref||{};
  if(ref.bouts&&ref.course&&C.exerciseBouts){
   for(const b of C.exerciseBouts(c,ref.course).filter((b     )=>ref.bouts.includes(b.id)))out.push(boutHighlight({...b,courseId:ref.course},g.name));
  }
  if(ref.legs&&C.depotCupLeg)for(const id of ref.legs){const x=C.depotCupLeg(c,id);if(x)out.push(legHighlight(x));}
  if(ref.drills&&C.drillById)for(const id of ref.drills){const h=drillHighlight(c,C.drillById(c,id),g.name);if(h)out.push(h);}
 }
 const best=out.filter(h=>h&&h.score>=HL.min).sort((x,y)=>y.score-x.score).slice(0,HL.perWeek).map(h=>({...h,week:h.week??a.week}));
 /* The week keeps pointers; the reel keeps the whole thing, so it can be watched after the week lets it go. */
 d.highlights=best.map((h     )=>({kind:h.kind,id:h.id,course:h.course||null,score:h.score,title:h.title,why:h.why,week:h.week}));
 if(best.length){
  a.reel=(a.reel||[]).concat(best.filter(h=>h.spec)).sort((x     ,y     )=>y.score-x.score);
  const seen=new Set();a.reel=a.reel.filter((h     )=>{const k=h.kind+':'+h.id;if(seen.has(k))return false;seen.add(k);return true;}).slice(0,HL.reel);
 }
});

C.depotReel=(c     )=>(c&&c.academy&&c.academy.reel)||[];
C.weekHighlights=(c     )=>{const d=c&&c.academy&&c.academy.digest&&c.academy.digest[0];return d&&d.highlights||[];};
/* What to launch for a highlight: the kept record if the week still has it, the reel's copy if not. */
C.highlightWatch=function(c     ,h     ){
 if(!h)return null;
 const reel=C.depotReel(c).find((x     )=>x.kind===h.kind&&x.id===h.id);
 if(h.kind==='bout'){
  const b=h.course&&C.exerciseBouts?C.exerciseBouts(c,h.course).find((x     )=>x.id===h.id&&x.spec):null;
  if(b)return{kind:'bout',b};
  if(reel&&reel.spec)return{kind:'bout',b:{spec:reel.spec,event:reel.event||'Exercise',week:reel.week}};
 }
 if(h.kind==='leg'){
  const x=C.depotCupLeg?C.depotCupLeg(c,h.id):null;
  if(x&&x.leg.spec)return{kind:'leg',x};
  if(reel&&reel.spec)return{kind:'leg',x:{leg:{spec:reel.spec,reason:''},cup:{name:reel.cupName||'The cup'},round:{label:reel.roundLabel||''}}};
 }
 if(h.kind==='drill'){
  const d=C.drillById?C.drillById(c,h.id):null;
  if(d&&d.spec)return{kind:'drill',d};
  if(reel&&reel.spec)return{kind:'drill',d:{spec:reel.spec,label:reel.label||'Range'}};
 }
 return null;
};
})(typeof globalThis!=='undefined'?globalThis:this);
