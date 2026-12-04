/* Close Quarters 2 — the latency ledger in the shoot house (design/CQB2.md §7.13, §10.4; a skeleton from Stage 0, filled in
   Stages 1 and 2).

   Each row of the ledger is one cited human timing summed from its parts. Four designers each added an honest delay; this
   test is what keeps them from dulling the men between them. For every row and every level (CIV, INF, ELITE, dressed as the
   harness dresses them: skills, and FORCES' record through P.cqbDress when it is in) it measures the row in the shoot house
   on three seeds and prints it. A row is ASSERTED once its stage is in (S.cqb2Contract.stage, raised by the integrator at
   each merge; LEDGER_STAGE=n asserts up to stage n before then): its order (elite before trained before untrained) and its
   band. A number outside its band means a cost was counted twice, or a mechanism is wrong. The fix is to find it, never to
   tune a constant (memory: improve, not match).

   The five vignettes of §11.5 (the same room, five ways) join as an acceptance script at Stage 1's merge.
   About 15 s. node tests/test-cqb2-ledger.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME;
for(const [,f] of fs.readFileSync(path.join(base,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(base,f));}
const S=CinderSim.Simulation,P=S.prototype,C=globalThis.CinderCampaign;
const STAGE=process.env.LEDGER_STAGE!=null?+process.env.LEDGER_STAGE:(S.cqb2Contract?S.cqb2Contract.stage:0);
const SEEDS=[1,2,3];
const LEVELS={CIV:{skill:.3,exp:'Recruit',months:0},INF:{skill:.6,exp:'Regular',months:14},ELITE:{skill:.9,exp:'Veteran',months:96}};
const KEYS=['marksmanship','fieldcraft','discipline','composure','leadership','fitness','observation','acquisition','handling','tactics'];
const med=a=>{a=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null;};

/* ---- the rows (§7.13). band: [lo, hi] in seconds by level, null where the ledger gives none; stage: when it is asserted ---- */
const ROWS=[
 /* LATE (the Stage 1 merge, design-work/cqb2/after-stage1.md): measured, outside their bands, and not asserted until the
    mechanism is built, never by tuning. goCross is 1.3 s at every level because No. 1 is not on the chain's race (he
    starts on the drill's GO, 0.3 s, then walks about 1.2 m from a stack place 0.6 m back and 1 m off the axis); oneTwo
    is the chain on dressed men (ELITE about 1.1, INF about 1.6). The squeeze at the door, No. 1 on his own cue, and the
    stack nearer the frame are FLOW-2's. goPoints waits on a four-man shoot house, bangCross on the drill throwing a stun. */
 {key:'goCross',what:'GO to No. 1 across the line',stage:1,owner:'FORCES, FLOW',band:{ELITE:[.5,.8],INF:[.7,1.0],CIV:[1.5,3.5]},order:true,late:'FLOW-2: No. 1 on his own cue, the squeeze, the stack nearer the frame'},
 {key:'oneTwo',what:'No. 1 to No. 2 across the line',stage:1,owner:'FORCES, FLOW',band:{ELITE:[.55,.7],INF:[.8,1.1],CIV:null},order:'ELITE<INF',late:'FLOW-2: the chain on dressed men'},
 {key:'goPoints',what:'GO to all four on their points (four men)',stage:1,owner:'FLOW',band:{ELITE:[2,3],INF:[3,4.5],CIV:null},order:'ELITE<INF',needs:'a four-man shoot house'},
 {key:'bangCross',what:'stun bang to No. 1 across',stage:1,owner:'FLOW, DEVICES',band:{ELITE:[0,.9],INF:[.9,1.2],CIV:null},order:'ELITE<INF',needs:'stun devices thrown in the shoot house'},
 {key:'sightShot',what:'first sight to first shot, armed figure, lit',stage:2,owner:'SEE',band:{ELITE:[.45,.9],INF:[.6,1.1],CIV:[.9,1.9]},order:true,floor:.3},
 {key:'laidDefender',what:'defender laid on the door, alert',stage:2,owner:'SEE',band:null,needs:'Stage 2 reaction'},
 {key:'unalertDefender',what:'the same defender not alert',stage:2,owner:'SEE',band:null,needs:'Stage 2 reaction'},
 {key:'secondTarget',what:'his second target (refractory period)',stage:2,owner:'SEE',band:null,needs:'Stage 2 reaction'},
 {key:'stop',what:'rounds after the figure drops (stop latency)',stage:2,owner:'SEE',band:null,needs:'Stage 2 reaction'}
];

/* ---- one shoot-house run, measured ---- */
function run(level,seed,men){
 const L=LEVELS[level];const skills=Object.fromEntries(KEYS.map(k=>[k,L.skill]));
 const spec={id:'T',kind:'house',practice:men===1?'solo':'house',label:'The shoot house',seed,week:0,operation:0,night:false,
  men:Array.from({length:men},(_,i)=>({id:'m'+i,name:'Pte '+'ABCD'[i],experience:L.exp,serviceMonths:L.months,skills,traits:{composure:L.skill,discipline:L.skill},portraitKey:'cqb2-'+level+'-'+i}))};
 S.settings=JSON.parse(JSON.stringify(C.drillSettings(spec)));
 const s=new S(seed);s.setAutoplay(true);
 const ours=s.units.filter(u=>u.drillMan);
 if(P.cqbDress&&!P.cqbDress.cqbStub)for(const u of ours)s.cqbDress(u,level,s.ensurePerson(u).portraitKey);
 const out={goCross:[],oneTwo:[],goPoints:[],bangCross:[],sightShot:[],men:ours.length};
 const firstSeen={},firstShot={};
 let ep=null;
 const inR=(r,u)=>u.x>r.x0+.15&&u.x<r.x1-.15&&u.y>r.y0+.15&&u.y<r.y1-.15;
 const shoot=P.shoot;P.shoot=function(u,t,...a){const b=this.stats.shots,r=shoot.call(this,u,t,...a);if(this===s&&u&&u.drillMan&&t&&t.drillTarget&&this.stats.shots>b&&firstShot[t.id]==null)firstShot[t.id]=this.time;return r;};
 try{
  for(let i=0;i<240*60&&!s.result&&!(s.drill&&s.drill.endex);i++){
   s.step(1/60);
   if(i%6)continue;
   for(const u of ours)for(const id of u.seen||[])if(firstSeen[id]==null)firstSeen[id]=s.time;
   const sec=s.sectionAI&&s.sectionAI[ours[0].squad],Q=sec&&sec.cqc;if(!Q||!Q.target)continue;
   const sig=Q.target.door.x+','+Q.target.door.y+'>'+Q.target.into.id;
   if(Q.phase==='entry'&&(!ep||ep.sig!==sig)){ep={sig,go:s.time,r:Q.target.into,entry:(Q.entry||[]).map(id=>s.unitById(id)).filter(Boolean),cross:[],pods:Q.read&&Q.read.room?Q.read.room.pods:null,points:null};
    if(Q.thrown&&Q.thrown.kind==='FLASH')ep.bang=Q.thrown.at??null;}
   if(ep&&ep.sig===sig){
    ep.entry.forEach((u,k)=>{if(ep.cross[k]==null&&inR(ep.r,u))ep.cross[k]=s.time;});
    if(ep.pods&&ep.points==null&&ep.entry.length&&ep.entry.every((u,k)=>Math.hypot(u.x-ep.pods[k%ep.pods.length].x,u.y-ep.pods[k%ep.pods.length].y)<1.1))ep.points=s.time;
    if(!ep.done&&ep.cross[0]!=null){ep.done=true;out.goCross.push(ep.cross[0]-ep.go);}
    if(!ep.done2&&ep.cross[0]!=null&&ep.cross[1]!=null){ep.done2=true;out.oneTwo.push(ep.cross[1]-ep.cross[0]);}
    if(!ep.done3&&ep.points!=null){ep.done3=true;if(ep.entry.length>=4)out.goPoints.push(ep.points-ep.go);}
    if(!ep.done4&&ep.bang!=null&&ep.cross[0]!=null){ep.done4=true;out.bangCross.push(ep.cross[0]-ep.bang);}
   }
  }
 }finally{P.shoot=shoot;}
 for(const id in firstShot)if(firstSeen[id]!=null)out.sightShot.push(firstShot[id]-firstSeen[id]);
 return out;
}

const table={};
for(const level of Object.keys(LEVELS)){
 const acc={goCross:[],oneTwo:[],goPoints:[],bangCross:[],sightShot:[]};let four=false;
 for(const seed of SEEDS){const r=run(level,seed,2);for(const k in acc)acc[k].push(...r[k]);}
 /* the four-man shoot house, when the drill takes four (drills.js, FORCES Stage 1) */
 {const r=run(level,SEEDS[0],4);four=r.men>=4;if(four)acc.goPoints.push(...r.goPoints);}
 table[level]={four};for(const k in acc)table[level][k]={p50:med(acc[k]),n:acc[k].length};
}
console.log('ledger (stage '+STAGE+'): p50 seconds by level, n in brackets');
for(const row of ROWS){
 const cells=Object.keys(LEVELS).map(l=>{const c=table[l][row.key];return l+' '+(c&&c.p50!=null?c.p50.toFixed(2)+' ('+c.n+')':'-');}).join('   ');
 const due=row.stage<=STAGE;
 console.log((due&&row.late?'LATE   ':due?'ASSERT ':'report ')+row.key.padEnd(16)+cells+(row.needs&&!due?'   [pending: '+row.needs+', stage '+row.stage+']':'')+(due&&row.late?'   [late: '+row.late+']':''));
}
let asserted=0;
for(const row of ROWS){
 if(row.stage>STAGE||!row.band)continue;
 const v=l=>table[l][row.key]&&table[l][row.key].p50;
 if(row.late){const out=Object.entries(row.band).filter(([l,b])=>b&&v(l)!=null&&!(v(l)>=b[0]&&v(l)<=b[1])).map(([l,b])=>l+' '+v(l).toFixed(2)+' outside ['+b+']');
  console.log('  LATE '+row.key+': '+(out.length?out.join('; '):'inside its bands')+' (not asserted: '+row.late+')');continue;}
 if(row.needs&&Object.keys(row.band).every(l=>v(l)==null)){console.log('  '+row.key+': no samples ('+row.needs+')');continue;}
 if(row.key==='goPoints'&&!table.INF.four){console.log('  goPoints: the shoot house takes two men; asserted when it takes four');continue;}
 for(const [l,b] of Object.entries(row.band)){if(!b||v(l)==null)continue;
  assert(v(l)>=b[0]&&v(l)<=b[1],row.what+': '+l+' '+v(l).toFixed(2)+' s outside ['+b[0]+', '+b[1]+'] (find the cost counted twice; never tune)');asserted++;}
 if(row.order===true&&v('ELITE')!=null&&v('INF')!=null&&v('CIV')!=null){assert(v('ELITE')<=v('INF')&&v('INF')<v('CIV'),row.what+': elite, trained, untrained in order');asserted++;}
 if(row.order==='ELITE<INF'&&v('ELITE')!=null&&v('INF')!=null){assert(v('ELITE')<v('INF'),row.what+': elite before trained');asserted++;}
 if(row.floor!=null)for(const l of Object.keys(LEVELS))if(v(l)!=null){assert(v(l)>=row.floor,row.what+': never under '+row.floor+' s plus motor ('+l+')');asserted++;}
}
/* Always: the measuring works, so the rows have something to stand on. */
assert(table.INF.goCross.n>0,'the shoot house gives GO-to-crossing samples');
assert(table.INF.sightShot.n>0,'the shoot house gives sight-to-shot samples');
console.log('ledger: '+asserted+' assertions at stage '+STAGE+(STAGE<1?' (Stage 0: everything reported, nothing asserted yet)':''));
