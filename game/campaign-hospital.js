/* GENERATED from src/campaign-hospital.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Campaign 2.4 — the hospital, and what comes after it.

   A starred man is not lost: a detachment goes in and gets him, and he comes off the field as a
   wounded man on the roll. That much existed. What happened next was one number counting down:
   he was out for so many operations, and then he was back in the line as if nothing had
   happened — or he was invalided and sat on the roll for ever, counting against the cap, and
   the only thing anybody could do about him was nothing. The extraction notes promised he could
   be sent back through the depot. Nothing did it.

   THE WARD is every man who is not fit, with how long he is out, what hit him, and — if he was
   starred — who went in for him and how. It is also where two decisions are made:

   A REFRESHER. A man who has been out for a long wound comes back to a section that has moved on
   without him, and his body may not be the one the depot streamed. Sent back through the depot he
   does three weeks of trade training and is streamed again, on what he can do now: a man who can
   no longer run is not a scout any more, and he may be the best clerk the orderly room ever had.
   He keeps everything else — his name, his record, his friends.

   THE RESEARCH WARD. An invalided man is finished as a soldier; that is what the word means. He
   can volunteer for an experimental programme instead: a prosthetic-limb trial, reconstructive
   surgery, a neurological rehabilitation programme — whichever his worst wound is. Most do not
   come back to the line. Some do, changed by it, and the record says what was done to him. A few
   do not survive it. It is his decision as much as the company's, which is why it is offered and
   not ordered, and why it can only be offered to a man with nothing left to lose from it.

   Nothing here is a claim about any real programme or treatment. It is a gameplay model of the
   long tail of a wound, and of the men a campaign would otherwise simply stop mentioning. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));
const round=(v     ,n     )=>Math.round(v*Math.pow(10,n))/Math.pow(10,n);

const HOSPITAL     ={
 refresherWeeks:3,
 /* The programmes, by the worst of what hit him. `success` is the chance he comes back to the
    line at the end of it; `lost` is the chance it kills him; `weeks` how long it takes; `change`
    is what it does to the seven skills if it works. */
 programmes:{
  prosthetic:{label:'Powered prosthetic limb trial',regions:['legs','arms'],weeks:6,success:.5,lost:.02,
   change:{fieldcraft:-.07,handling:-.03,composure:.06},
   note:'Fitted, trained on it, and put back through a course on it.'},
  reconstructive:{label:'Reconstructive surgery programme',regions:['chest','abdomen'],weeks:5,success:.42,lost:.05,
   change:{composure:.03,physical:-.08},
   note:'Rebuilt, a stage at a time, and then asked whether he still wants to go back.'},
  neuro:{label:'Experimental neurorehabilitation',regions:['brain'],weeks:8,success:.3,lost:.06,
   change:{observation:-.05,acquisition:-.04,discipline:.06},
   note:'Months of it. The man who comes out is not quite the man who went in, and he knows it.'}
 },
 version:1
};
C.hospitalModel=HOSPITAL;

const worstRegion=(s     )=>{
 let worst=null,sev=-1;
 for(const w of s.wounds||[])if((w.severity||0)>sev){sev=w.severity||0;worst=w.region;}
 return worst;
};
function programmeFor(s     ){
 const region=worstRegion(s);
 for(const [key,p] of (Object.entries(HOSPITAL.programmes)       ))if(p.regions.includes(region))return key;
 return 'reconstructive';
}

/* ---- the ward ------------------------------------------------------------------------------------- */

function ward(c     ){
 return c.roster.filter((s     )=>s.state==='WOUNDED').map((s     )=>({
  id:s.id,name:s.name,role:s.role,outFor:s.invalided?null:s.outFor,invalided:!!s.invalided,
  wound:worstRegion(s),wounds:(s.wounds||[]).length,
  starred:s.starred||null,
  retraining:s.retraining||null,
  research:s.research&&!s.research.result?s.research:null,
  canResearch:!!s.invalided&&!s.research,
  programme:s.invalided&&!s.research?programmeFor(s):null
 })).sort((a     ,b     )=>(b.invalided?1:0)-(a.invalided?1:0)||(b.outFor||0)-(a.outFor||0));
}
/* Men who could go back through the depot: on their feet, and back from a wound. */
function refreshable(c     ){
 return c.roster.filter((s     )=>s.state==='FIT'&&!s.retraining&&(s.wounds||[]).length&&s.recoveredAt!=null);
}

function sendToDepot(c     ,id     ){
 const s=c.roster.find((m     )=>m.id===id);
 if(!s)return'No such soldier.';
 if(s.state==='DEAD'||s.state==='CAPTURED')return'He is not available.';
 if(s.invalided)return'An invalided man cannot be retrained for the line. The research ward is the only thing left to offer him.';
 if(s.retraining)return s.name+' is already at the depot.';
 s.retraining={since:c.operation,weeks:HOSPITAL.refresherWeeks,from:s.role};
 /* Off the company for the weeks it takes, on the roll the whole time. */
 if(s.state==='FIT'){s.state='WOUNDED';s.outFor=HOSPITAL.refresherWeeks;}
 else s.outFor=Math.max(s.outFor||0,HOSPITAL.refresherWeeks);
 return null;
}
function offerResearch(c     ,id     ){
 const s=c.roster.find((m     )=>m.id===id);
 if(!s)return'No such soldier.';
 if(!s.invalided)return'Only a man who is not coming back to the line can volunteer for a programme.';
 if(s.research)return s.name+' has already been through one.';
 const key=programmeFor(s),p=HOSPITAL.programmes[key];
 s.research={programme:key,label:p.label,since:c.operation,weeks:p.weeks,result:null};
 return null;
}

/* ---- the week --------------------------------------------------------------------------------------- */

/* Streamed again on what he can do now: the depot's own fit for each trade, read off his measured
   skills and what the course assessed about him, with the physical assessment taken down by a leg
   or trunk wound he still carries. */
function restream(c     ,s     ){
 const A=root.CinderAcademy;
 if(!A)return s.role;
 const assessed=(s.academy&&s.academy.assessed)||{physical:.45,written:.45,leadership:.4,engineering:.4};
 const wounded=(s.wounds||[]).reduce((n     ,w     )=>n+(['legs','abdomen','chest'].includes(w.region)?(w.severity||0):0),0);
 const measured={...(s.skills||{}),...assessed,physical:clamp((assessed.physical||.45)-wounded*.25,.05,.95)};
 const best=A.STREAMS.filter((x     )=>x.key!=='SF'&&x.key!=='OFFICER')
  .map((x     )=>({x,fit:A.fitFor({measured},x)})).filter((o     )=>o.fit>=(o.x.minFit||0)).sort((a     ,b     )=>b.fit-a.fit)[0];
 const stream=best?best.x:A.STREAMS.find((x     )=>x.key==='RIFLE');
 s.academy=s.academy||{};
 s.academy.refresher={operation:c.operation,from:s.role,to:stream.role,stream:stream.label};
 s.role=stream.role||'RIFLE';
 return s.role;
}

C.extend({
 onOutcome(c     ,outcome     ,report     ,rng     ){
  const byId=new Map(c.roster.map((s     )=>[s.id,s]));
  /* Who was brought out by a detachment, and by whom: it goes on his record. */
  for(const r of outcome.soldiers||[]){
   const s     =byId.get(r.id);if(!s)continue;
   if(r.extracted)s.starred={operation:c.operation,detachment:r.extraction?.detachment||null,
    method:r.extraction?.method||null,seconds:r.extraction?.seconds||null};
   if(r.state==='WOUNDED')s.recoveredAt=null;
  }
  // Back from a wound this week: noted, so the ward can offer him a refresher.
  for(const name of report.returned||[]){const s=c.roster.find((m     )=>m.name===name);if(s)s.recoveredAt=c.operation;}
  /* Refreshers finish when the spine has counted his weeks down and put him back on his feet. */
  const refreshed=[];
  for(const s of c.roster){
   if(!s.retraining||s.state!=='FIT')continue;
   const from=s.role,to=restream(c,s);
   refreshed.push({name:s.name,from,to});
   s.retraining=null;s.recoveredAt=null;
  }
  if(refreshed.length)report.refreshed=refreshed;
  /* The research ward. */
  const research=[];
  for(const s of c.roster){
   const r=s.research;
   if(!r||r.result||s.state==='DEAD')continue;
   if(c.operation-r.since<r.weeks)continue;
   const p=HOSPITAL.programmes[r.programme];
   const roll=rng();
   if(roll<p.lost){
    r.result='DIED';s.state='DEAD';
    research.push({name:s.name,programme:p.label,result:'died of complications'});
   }else if(roll<p.lost+p.success){
    r.result='RETURNED';s.invalided=false;s.state='FIT';s.outFor=0;s.recoveredAt=c.operation;
    for(const [k,d] of Object.entries(p.change)){
     if(s.skills&&s.skills[k]!=null)s.skills[k]=round(clamp(s.skills[k]+d,.05,.95),3);
     else if(s.academy&&s.academy.assessed&&s.academy.assessed[k]!=null)s.academy.assessed[k]=round(clamp(s.academy.assessed[k]+d,.05,.95),3);
    }
    research.push({name:s.name,programme:p.label,result:'back in the line'});
   }else{
    r.result='FAILED';
    research.push({name:s.name,programme:p.label,result:'did not make it back to the line'});
   }
  }
  if(research.length)report.research=research;
 }
});

C.hospitalWard=ward;
C.hospitalRefreshable=refreshable;
C.sendToDepot=sendToDepot;
C.offerResearch=offerResearch;
C.researchProgrammeFor=(s     )=>HOSPITAL.programmes[programmeFor(s)];
if(typeof module!=='undefined'&&module.exports)module.exports=HOSPITAL;
})(typeof globalThis!=='undefined'?globalThis:this);
