/* GENERATED from src/specops.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Landfall 3.2 — what happens to the operators, and who they were.

   A detachment's operators went onto the field as real soldiers (extraction.js) and anything could
   happen to them there, but the campaign only ever read back how the recovery went: a man killed on a
   task was still on his detachment's list the next week, drawn on the next task, and nobody ever left.
   Now the battle says what became of each of them, and the depot's record keeps it:

     KILLED or TAKEN   He comes off his detachment and onto the wall: his name, his detachment, the task
                       he fell on and who it was for, what he had done before it, and a citation written
                       from the record. He is replaced the way operators are, from selection.
     WOUNDED           He is off the detachment's roll until he has mended — a week or two for a light
                       wound, months for a bad one — and the detachment goes on the tasks it can without
                       him. A detachment with fewer than two fit men is not sent.
     EVERY TASK        On his record: when, for whom, how it went, what he did on it.
     ROTATED OUT       A man who has been on enough tasks, or been hurt often enough, leaves while he is
                       still able to: onto the list of the men who served, with his record.

   Deterministic: nothing here rolls; it reads what the battle counted. */
(function(root){
'use strict';

const SPEC={
 /* Weeks off the roll by how badly he was hurt (the campaign's severity, 1 light to 3 grave). */
 mend:[0,2,5,10],
 /* A man rotates out after this many tasks, or this many wounds. */
 rotate:{tasks:14,wounds:3},
 wallKeep:200
};

/* ==== the battle ================================================================================== */

const Sim=root.CinderSim;
if(Sim){
 const {Simulation:S}=Sim,P=S.prototype;
 const baseOutcome=P.campaignOutcome;
 /* What became of each operator who was put on the field. */
 if(baseOutcome)P.campaignOutcome=function(){
  const out=baseOutcome.apply(this,arguments);
  if(!out||!this.extraction)return out;
  const tasks=this.extraction.tasks||[];
  out.operators=this.units.filter((u     )=>u.operator).map((u     )=>{
   const t=tasks.find((x     )=>x.id===u.operator.task)||{};
   const sev=this.campaignSeverity?this.campaignSeverity(u):(u.incapacitated?2:0);
   const p=this.ensurePerson?this.ensurePerson(u):null;
   return{id:u.operator.id,detachment:u.operator.detachment,task:u.operator.task,slot:u.operator.slot,
    casualty:t.casualtyName||null,result:t.result||null,method:t.method||null,label:u.operator.label||null,
    state:u.dead?'DEAD':(u.prisoner||u.surrendered)?'CAPTURED':sev?'WOUNDED':'FIT',severity:sev||0,
    kills:u.kills||0,rounds:Math.round(p?p.roundsFired||0:0),role:u.weapon,peakBpm:Math.round(u.bpmPeak||0)};
  });
  return out;
 };
}

/* ==== the campaign ================================================================================ */

const C=root.CinderCampaign;
if(C){
 C.specOpsModel=SPEC;
 const cadreOf=(c     )=>c&&c.academy&&c.academy.cadre||null;
 const allDetachments=(c     )=>{const a=cadreOf(c);return a&&a.detachments||[];};
 /* A man fit to go on a task. */
 C.operatorReady=(op     )=>!!op&&!(op.outFor>0)&&!op.gone;
 /* Everybody who has served on a detachment and is not on one now. */
 C.specOpsPast=function(c     ){const a=cadreOf(c);return a?{fallen:a.fallen||[],alumni:a.alumni||[]}:{fallen:[],alumni:[]};};

 function citation(op     ,o     ,det     ){
  const tasks=(op.history||[]).length;
  /* A night task of the detachment's own (deep-tasks.js) names its job: "on the raid on the bridge behind…". */
  const who=o.casualty?'going in for '+o.casualty:o.label?'on the night’s work at '+o.label:'on a task';
  const how=o.state==='CAPTURED'?'Taken by the enemy '+who:'Killed '+who;
  const brought=op.recovered?'; he had brought '+(op.recovered===1?'one man':op.recovered+' men')+' out before it':'';
  const before=tasks>1?' It was his '+ordinal(tasks)+' task with '+det+brought+'.':' It was his first task.';
  const end=o.result==='RECOVERED'?' The man they went for was brought out.':o.result==='BROUGHT HOME'?' The man they went for died, and they brought his body home.':o.result==='DIED'?' The man they went for did not live.':o.result?' The task was called off.':'';
  return how+'.'+before+end;
 }
 function ordinal(n     ){const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0]);}

 C.extend({
  onOutcome(c     ,outcome     ,report     ){
   const a=cadreOf(c);
   if(!a)return;
   const week=c.academy&&c.academy.week;
   /* A week passes for everybody on the mend. */
   for(const d of allDetachments(c))for(const op of d.operators||[])if(op.outFor>0)op.outFor--;
   const done=[];
   for(const o of outcome.operators||[]){
    const det=allDetachments(c).find((d     )=>d.name===o.detachment);
    const op=det&&(det.operators||[]).find((x     )=>x.id===o.id);
    if(!op)continue;
    op.history=(op.history||[]).concat({operation:report.operation,week,task:o.task,casualty:o.casualty,label:o.label||null,result:o.result,
     method:o.method,state:o.state,kills:o.kills,role:o.role,peakBpm:o.peakBpm}).slice(-24);
    op.kills=(op.kills||0)+(o.kills||0);
    if(o.state==='DEAD'||o.state==='CAPTURED'){
     det.operators=det.operators.filter((x     )=>x!==op);
     det.lostMen=(det.lostMen||0)+1;
     a.fallen??=[];
     a.fallen.unshift({...op,detachment:det.name,portraitKey:C.portraitKey?C.portraitKey(op):null,
      fell:{operation:report.operation,week,state:o.state,task:o.task,casualty:o.casualty,result:o.result,method:o.method},
      citation:citation(op,o,det.name)});
     a.fallen=a.fallen.slice(0,SPEC.wallKeep);
     done.push(op.name+' ('+det.name+') '+(o.state==='CAPTURED'?'taken':'killed'));
     if(c.academy.feed)c.academy.feed.unshift({key:'fell:'+op.id+':'+report.operation,week,operation:report.operation,kind:'fell',
      text:op.name+' of '+det.name+' was '+(o.state==='CAPTURED'?'taken':'killed')+(o.casualty?' going in for '+o.casualty:o.label?' at '+o.label:'')+'. His name goes on the wall.'});
     continue;
    }
    if(o.state==='WOUNDED'){
     op.outFor=Math.max(op.outFor||0,SPEC.mend[Math.max(0,Math.min(3,o.severity||1))]);
     op.wounds=(op.wounds||0)+1;
     done.push(op.name+' ('+det.name+') wounded, out for '+op.outFor+' week'+(op.outFor===1?'':'s'));
    }
    /* Rotated out while he still can be. */
    if((op.history.length>=SPEC.rotate.tasks||(op.wounds||0)>=SPEC.rotate.wounds)&&(op.outFor||0)<=SPEC.mend[3]){
     det.operators=det.operators.filter((x     )=>x!==op);
     a.alumni??=[];
     a.alumni.unshift({...op,detachment:det.name,portraitKey:C.portraitKey?C.portraitKey(op):null,
      left:{operation:report.operation,week,why:(op.wounds||0)>=SPEC.rotate.wounds?'Rotated out after his '+ordinal(op.wounds)+' wound':'Rotated out after '+op.history.length+' tasks'}});
     if(c.academy.feed)c.academy.feed.unshift({key:'rot:'+op.id,week,operation:report.operation,kind:'news',
      text:op.name+' leaves '+det.name+' after '+op.history.length+' tasks'+(op.recovered?' and '+op.recovered+' brought out':'')+'.'});
    }
   }
   if(done.length)report.operators=done;
  }
 });
}
})(typeof globalThis!=='undefined'?globalThis:this);
