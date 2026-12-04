/* GENERATED from src/coast-folk.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* coast-folk.js — The Old Coast 7.0 "The Parish" (builder G): the people, what their houses hold, the weather, the river and
   the sky (HOUSEHOLD-ROGUE.md §10.2 J-K, §10.6, §7.1, §12.1; the seam §16.4).

   J PEOPLE. The hearth register of the plan's two parishes (each lived-in plot a hearth, the priest's, the French lord's
   household at his manor, the post's Norman servants): about 250-450 people as a structure of arrays by pid, each with a
   body (a Norman stature, EST 168 cm for men, drawn as 6.7 draws its Englishmen), a trade, practice hours on 6.7's record
   (S.householdComps: what his life has taught him, from the laboureur's staff and the watch's bill to the écuyer's
   years at the pell), a nerve and a talent as 6.7's men have them, his tongue, his status, his parish's allegiance, his
   hearth's holding and beasts, a kin hearth across the river for some, and for the gentle an estate (what his lands
   bring, his movables, what his kin would put up). Names come from a Norman pool by sex and status. The Hold's band
   people (S.holdBand, ensurePerson) are never used: a man in a coast fight is always a person of this register.
   K CONTENTS. S.coastManifest(W, containerId): a container's goods, made the first time anything asks from the
   building's stream and its hearth's row (S.livingDice(seed ^ ITEM, containerId, k)), the same in any order of asking,
   refining the hearth's goods and never contradicting them (the byre holds the register's beasts; a rich laboureur's
   coin is in the church's deposits in war, not in his chest). Tables by status and trade (EST after Dyer 1989's peasant
   goods and the gentry inventories, Fastolf's at Caister for a hall); prices in shillings as 6.7's armoury keeps them.
   THE WEATHER. A START drawn once for the world: regimes (fair, overcast, rain, storm, fog, frost, snow) in spells of
   2-5 days with each month's shares (EST, a maritime Bessin), the hard winters of the 1430s as a condition (Camenisch et
   al. 2016: more frost and snow, colder); rain, temperature and wind a day from the regime and the day's own dice.
   THE RIVER. A linear reservoir (EST k 4 days): the catchment's effective rain into storage, out as quickflow on top of a
   spring-fed baseflow by month; the level and each ford's depth from the flow (depth as Q^f, Leopold & Maddock 1953's
   at-a-station exponent, EST); a ford past 1.25 m (waters.js's own limit for a man) is closed.
   THE SKY. S.skyAt({lat, jd, t, weather}) in Remains' shape (its W writes it; this is the stand-in until it lands, and
   stands aside if it is there): the sun by the low-precision almanac, the moon's phase by the mean synodic month and its
   place roughly (EST), illuminance in lux into the senses' one mapping, cut by the weather.
   THE CALENDAR. Julian day numbers throughout (the Old Coast keeps the Julian calendar; 1431's dates run nine days
   behind ours), the year of grace beginning at Lady Day as the English counted it, Easter by the Julian computus, the
   feasts and the four terms.

   Every draw here is a starting condition made once per object by its id (the world's seed, the object's own counter):
   nothing draws from a shared stream after the world is born, so anything can be asked in any order (§12.1).
   THE SWITCH. The plan's: S.coastPlanModel. Off, every function answers null (or an empty list) and nothing is
   registered (the Norman body population is added only when the register is first made). Nothing a battle runs calls
   this file. */
(function(root){
'use strict';
if(!root.CinderSim)return;
const {Simulation:S}=root.CinderSim;
const CP=S.coastPlanModel||(S.coastPlanModel={on:true});
const D=()=>root.CinderDMath;
const now=typeof performance!=='undefined'&&performance.now?()=>performance.now():()=>Date.now();
const on=()=>CP.on===true;
const clamp=(x     ,a     ,b     )=>x<a?a:x>b?b:x;
const r1=(x     )=>Math.round(x*10)/10,r2=(x     )=>Math.round(x*100)/100;
const pw=(a     ,b     )=>a<=0?0:D().exp(b*D().ln(a));
const J=0x4a504550,ITEM=0x4954454d,WX=0x57454154;     // the register's, the manifests' and the weather's own keys
/* S.livingDice's own function, from the dice kit (dmath.js), so a worker needs no more than the kit */
const dice=(seed     ,key     ,id     ,n     )=>D().livingDice((seed|0)^key,id|0,n|0);
function lcg(seed     ){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}

/* ---- the figures (EST unless cited) ---------------------------------------------------------------------------- */
const F=CP.folk=Object.assign(CP.folk||{},{
 pop:{label:'Normandy, c. 1430 (EST: a French medieval stature)',M:{h:[168,6.3],bmi:[22.2,.1]},F:{h:[157,5.9],bmi:[21.8,.11]},hBand:[145,192],bmiBand:[16.5,32],age:[15,70],train:.4},
 grow:[[0,.32],[2,.5],[5,.62],[8,.72],[10,.78],[12,.84],[14,.91],[16,.97],[18,1]],   // a child's stature against a man's
 /* the practice his life gives him, hours on 6.7's record (S.householdComps), and the nerve his life gives him */
 trades:{
  laboureur:{label:'Laboureur',hours:{strikes:20,grappling:60,stick:60},nerve:.38},
  journalier:{label:'Labourer',hours:{strikes:20,grappling:50,stick:40},nerve:.34},
  craft:{label:'Craftsman',hours:{strikes:25,grappling:30,stick:30},nerve:.34},
  smith:{label:'Smith',hours:{strikes:40,grappling:45,stick:30},nerve:.45},
  priest:{label:'Curé',hours:{reading:20,grappling:10},nerve:.35},
  clerk:{label:'Clerk',hours:{reading:10},nerve:.3},
  ecuyer:{label:'Écuyer',hours:{edged:1100,grappling:700,stick:600,bayonet:350,reading:800,harness:450,strikes:200},nerve:.58},
  sergeant:{label:'The lord\'s man',hours:{stick:300,bayonet:300,edged:200,grappling:150,reading:150,harness:100,strikes:80},nerve:.5},
  steward:{label:'Steward',hours:{stick:60,edged:40,reading:40},nerve:.4},
  servant:{label:'Servant',hours:{strikes:15,grappling:30,stick:20},nerve:.3},
  goodwife:{label:'Goodwife',hours:{strikes:5,grappling:10,stick:5},nerve:.3},
  child:{label:'Child',hours:{},nerve:.2}},
 watch:{from:18,to:60,stick:4,bayonet:2},      // h a year of the watch (guet et garde) a man of the parish owes, with the bill
 roles:['head','wife','child','elder','servant','priest','clerk','lord','heir','cousin','man','steward','lady','cook','groom'],
 statuses:['poor','laboureur','craft','clergy','gentle'],tongues:['fr','en','la'],
 kinAcross:.3,servantFrom:10,craftShare:.3,
 estate:{demesne:.9,rent:.3,other:[10,50],movables:[.4,1],kin:[0,.3],cousin:[15,35],peasant:.6},   // l.t. a hectare a year; l.t.
 beasts:{ox:120,cow:96,sheep:12,pig:24,horse:240}                                               // d. a head (EST, the 1430s)
});
const COMPS=()=>S.householdComps||['edged','stick','bayonet','grappling','strikes','reading','harness'];
const TR=Object.keys(F.trades);
const GIVEN_M=['Jehan','Guillaume','Robert','Richart','Colin','Thomas','Pierres','Raoul','Michiel','Gieffroy','Perrin','Estienne','Nicolas','Denis','Jacques',
 'Laurens','Olivier','Martin','Simon','Roger','Henri','Philippot','Guillot','Jehannin','Gervais','Regnault','Lucas','Clément','Germain','Toussains'];
const GIVEN_F=['Jehanne','Marguerite','Guillemette','Perrette','Colette','Thomasse','Agnès','Alips','Ysabel','Marion','Gilette','Denise','Martine','Robine',
 'Perrine','Katherine','Michelle','Jacquette','Philippe','Laurence'];
const FAMILY=['Le Fèvre','Le Marchand','Hamel','Osmont','Lecoq','Le Breton','Anquetil','Tostain','Hue','Lesueur','Le Roux','Le Normant','Godefroy','Dubosc',
 'Vauquelin','Gosselin','Le Prévost','Le Carpentier','Le Tellier','Basire','Quesnel','Hébert','Le Comte','Mauger','Ozouf','Le Prieur','Héroult','Thouroude',
 'Lefranc','Le Paulmier','Fouques','Jourdain','Le Cauf','Marie','Guérard','Le Mière','Pain','Le Monnier','Dumont','Le Bas'];
S.coastNames={given:{M:GIVEN_M,F:GIVEN_F},family:FAMILY};

/* ---- J PEOPLE --------------------------------------------------------------------------------------------------- */
const FOLK=new WeakMap();
function ensurePop(){const P=S.bodyPopulations;if(P&&!P.nor1400)P.nor1400=F.pop;}
function growFrac(age     ){const G=F.grow;for(let k=1;k<G.length;k++)if(age<=G[k][0]){const a=G[k-1],b=G[k];return a[1]+(b[1]-a[1])*(age-a[0])/(b[0]-a[0]);}return 1;}
S.coastFolk=function(plan     ){
 if(!on()||!plan)return null;
 let reg=FOLK.get(plan);if(reg)return reg;
 const t0=now();reg=build(plan);reg.ms=+(now()-t0).toFixed(1);FOLK.set(plan,reg);return reg;
};
function build(plan     ){
 ensurePop();
 const seed=plan.seed|0,H=plan.hearths,people       =[],hd=(h     ,k     )=>dice(seed,J,h,k);
 const famOf=(h     )=>FAMILY[Math.floor(hd(h,1)*FAMILY.length)];
 /* each hearth's members, its own dice by its id: who lives there follows from what the hearth is */
 for(const h of H){let mi=0;const p=plan.parishes[h.parish],add=(role     ,trade     ,sex     ,age     ,o     )=>{people.push(Object.assign({hearth:h.id,parish:h.parish,role,trade,sex,age:clamp(Math.round(age),0,90),m:mi++},o||{}));};
  const u=(k     )=>hd(h.id,10+k),fam=famOf(h.id),gentle=p.name.replace(/-sur-Aure$/,'');
  if(h.kind==='lord'){const la=36+18*u(0);add('lord','ecuyer',1,la,{family:'de '+gentle,status:4,style:'écuyer'});add('lady','goodwife',0,la-4-8*u(1),{family:'de '+gentle,status:4});
   add('heir','ecuyer',1,16+6*u(2),{family:'de '+gentle,status:4,style:'écuyer'});if(u(3)<.6)add('child','child',0,6+8*u(4),{family:'de '+gentle,status:4});
   add('cousin','ecuyer',1,22+18*u(5),{family:'de '+gentle,status:4,style:'écuyer'});add('steward','steward',1,35+20*u(6),{status:2});
   const men=3+Math.floor(u(7)*3);for(let k=0;k<men;k++)add('man','sergeant',1,20+25*u(20+k),{status:0});
   add('cook','servant',0,25+30*u(8),{status:0});add('groom','servant',1,15+20*u(9),{status:0});continue;}
  if(h.kind==='post'){add('steward','steward',1,38+18*u(0),{status:2});add('cook','servant',0,25+30*u(1),{status:0});add('groom','servant',1,15+25*u(2),{status:0});continue;}
  if(h.kind==='priest'){add('priest','priest',1,30+35*u(0),{status:3,tongue:2,style:'curé'});if(u(1)<.5)add('clerk','clerk',1,14+10*u(2),{status:3,tongue:2});add('servant','servant',0,40+20*u(3),{status:0});continue;}
  /* a laboureur's, a cottager's or the smith's: a head (now and then a widow), a wife, the children, sometimes an
     elder, a servant where the holding needs hands */
  const widow=h.kind!=='smith'&&u(0)<.12,ha=h.ha||0;
  const trade=h.kind==='laboureur'?'laboureur':h.kind==='smith'?'smith':hd(h.id,99)<F.craftShare?'craft':'journalier';
  const headAge=widow?35+30*u(1):20+38*u(1),status=h.kind==='laboureur'?1:h.kind==='smith'||trade==='craft'?2:0;
  if(widow)add('head','goodwife',0,headAge,{family:fam,status});
  else{add('head',trade,1,headAge,{family:fam,status});if(u(2)<.88)add('wife','goodwife',0,headAge-2-8*u(3),{family:FAMILY[Math.floor(hd(h.id,2)*FAMILY.length)],status});}
  const mother=widow?headAge:headAge-6,kids=Math.floor(u(4)*(h.kind==='laboureur'?5:4));
  for(let k=0;k<kids;k++){const age=mother-17-k*2.6-2*u(30+k);if(age<0)break;const boy=u(40+k)<.5;
   add('child',age>=14?(boy?(trade==='laboureur'||trade==='journalier'?trade:'journalier'):'goodwife'):'child',boy?1:0,age,{family:fam,status});}
  if(u(5)<.2)add('elder',u(6)<.5?'goodwife':trade,u(6)<.5?0:1,58+15*u(7),{family:fam,status});
  if(h.kind==='laboureur'&&ha>=F.servantFrom&&u(8)<.7)add('servant','servant',u(9)<.6?1:0,15+15*u(10),{family:FAMILY[Math.floor(hd(h.id,3)*FAMILY.length)],status:0});
 }
 const n=people.length,C=COMPS(),nc=C.length;
 const reg     ={v:1,seed,n,comps:C.slice(),trades:TR,roles:F.roles,statuses:F.statuses,tongues:F.tongues,
  hearth:new Int32Array(n),parish:new Uint8Array(n),sex:new Uint8Array(n),age:new Uint8Array(n),role:new Uint8Array(n),trade:new Uint8Array(n),
  status:new Uint8Array(n),tongue:new Uint8Array(n),allegiance:new Uint8Array(n),stature:new Float32Array(n),mass:new Float32Array(n),
  strength:new Float32Array(n),fitness:new Float32Array(n),bodySeed:new Uint32Array(n),nerve:new Float32Array(n),talent:new Float32Array(n),
  X:new Float32Array(n*nc),given:new Uint8Array(n),family:[],style:[],
  hearthStart:new Int32Array(H.length+1),kin:new Int32Array(H.length).fill(-1),beasts:new Uint16Array(H.length*5),estates:{},lords:{},priests:{}};
 for(let i=0;i<n;i++){const q     =people[i],pd=(k     )=>dice(seed,J^0x55,q.hearth*64+q.m,k),T=F.trades[q.trade];
  reg.hearth[i]=q.hearth;reg.parish[i]=q.parish;reg.sex[i]=q.sex;reg.age[i]=q.age;reg.role[i]=F.roles.indexOf(q.role);reg.trade[i]=TR.indexOf(q.trade);
  reg.status[i]=q.status|0;reg.tongue[i]=q.tongue|0;reg.allegiance[i]=plan.parishes[q.parish].allegiance==='french'?1:0;
  /* the body: a man of his people at his age; a child a share of the man he will be */
  const bs=(Math.floor(pd(1)*4294967296)>>>0)||1;reg.bodySeed[i]=bs;
  const adult=Math.max(16,q.age),b=S.bodyDraw?S.bodyDraw('nor1400',q.sex?'M':'F',adult,lcg(bs)):null,g=q.age<16?growFrac(q.age):1;
  reg.stature[i]=r2((b?b.stature:(q.sex?1.68:1.57))*g);reg.mass[i]=Math.round((b?b.mass:(q.sex?63:54))*g*g);
  reg.strength[i]=r2((b?b.strength.index:1)*(q.age<16?g*g:q.age>55?1-(q.age-55)*.015:1));reg.fitness[i]=r2((b?b.fitness.index:1)*(q.age>45?1-(q.age-45)*.012:1));
  /* practice: his trade's hours, more with his years at it, and the watch a man of the parish owes */
  const yrs=Math.max(0,q.age-16);
  for(let c=0;c<nc;c++){let x=(T.hours[C[c]]||0)*(.5+pd(10+c))*(1+yrs*.04);
   if(q.trade==='ecuyer')x=(T.hours[C[c]]||0)*(.6+.8*pd(10+c))*clamp((q.age-10)/12,.3,1.6);
   if(q.sex&&q.age>=F.watch.from&&q.age<=F.watch.to&&q.status<3){const w=Math.min(q.age,F.watch.to)-F.watch.from;if(C[c]==='stick')x+=F.watch.stick*w;if(C[c]==='bayonet')x+=F.watch.bayonet*w;}
   reg.X[i*nc+c]=Math.round(x);}
  reg.talent[i]=r2(.7+.6*pd(2));
  reg.nerve[i]=r2(clamp(T.nerve+(q.age>=18&&q.age<=45?.04:0)+.25*(pd(3)-.5),.05,.95));
  const GL=q.sex?GIVEN_M:GIVEN_F;reg.given[i]=Math.floor(pd(4)*GL.length);reg.family.push(q.family||FAMILY[Math.floor(pd(5)*FAMILY.length)]);reg.style.push(q.style||null);
  if(q.role==='lord')reg.lords[plan.hearths[q.hearth].manor]=i;if(q.role==='priest')reg.priests[q.parish]=i;
 }
 /* people were made hearth by hearth in order, every hearth with someone in it: a hearth's people are a run */
 for(let i=0;i<n;i++)if(i===0||reg.hearth[i]!==reg.hearth[i-1])reg.hearthStart[reg.hearth[i]]=i;
 reg.hearthStart[H.length]=n;
 /* the hearths' beasts and kin */
 for(const h of H){const u=(k     )=>hd(h.id,200+k),b=reg.beasts,o=h.id*5,ha=h.ha||0;
  if(h.kind==='laboureur'){b[o]=ha>=12?4:ha>=7?2:1;b[o+1]=1+Math.floor(u(0)*3);b[o+2]=Math.floor(u(1)*ha*1.5);b[o+3]=1+Math.floor(u(2)*3);b[o+4]=ha>=14?1:0;}
  else if(h.kind==='cottager'||h.kind==='smith'){b[o+1]=u(0)<.5?1:0;b[o+3]=u(1)<.7?1:0;b[o+2]=Math.floor(u(2)*4);}
  else if(h.kind==='priest'){b[o+1]=1;b[o+3]=1;}
  else if(h.kind==='lord'){b[o]=6;b[o+1]=6+Math.floor(u(0)*5);b[o+2]=40+Math.floor(u(1)*50);b[o+3]=6+Math.floor(u(2)*5);b[o+4]=3+Math.floor(u(3)*3);}
  else if(h.kind==='post'){b[o+1]=2;b[o+4]=2;}
  if(hd(h.id,300)<F.kinAcross){const other=H.filter((x     )=>x.parish!==h.parish&&x.plot!=null);if(other.length)reg.kin[h.id]=other[Math.floor(hd(h.id,301)*other.length)].id;}}
 /* estates: the gentle's from their lands; a laboureur's holding at its net worth (a poor man knows he is worth
    nothing alive to soldiers; §5.3) */
 const E=F.estate;
 for(let i=0;i<n;i++){const role=F.roles[reg.role[i]],h=H[reg.hearth[i]],u=(k     )=>dice(seed,J^0x45,i,k);
  if(role==='lord'){const m=plan.manors[h.manor],tenants=H.filter((x     )=>x.parish===h.parish&&x.plot!=null&&x.kind!=='priest'),tha=tenants.reduce((s     ,x     )=>s+(x.ha||0),0);
   const income=Math.round((h.ha||0)*E.demesne+tha*E.rent+E.other[0]+(E.other[1]-E.other[0])*u(0));
   reg.estates[i]={fief:m.id,income,movables:Math.round(income*(E.movables[0]+(E.movables[1]-E.movables[0])*u(1))),kinHelp:r2(E.kin[0]+(E.kin[1]-E.kin[0])*u(2)),
    demesne:h.closes.slice(),tenants:tenants.map((x     )=>x.id),parts:{demesne:r1((h.ha||0)*E.demesne),rents:r1(tha*E.rent)}};}
  else if(role==='cousin'){const inc=Math.round(E.cousin[0]+(E.cousin[1]-E.cousin[0])*u(0));reg.estates[i]={fief:null,income:inc,movables:Math.round(inc*.5),kinHelp:.2,demesne:[],tenants:[]};}
  else if(role==='heir')reg.estates[i]={fief:null,income:0,movables:0,kinHelp:1,father:reg.lords[h.manor]??null,demesne:[],tenants:[]};
  else if(role==='head'&&h.kind==='laboureur')reg.estates[i]={fief:null,income:r1((h.ha||0)*E.peasant),movables:Math.round((h.ha||0)*1.5),kinHelp:0,demesne:[],tenants:[]};}
 return reg;
}
/* A person of the register as a plain row (the base: R's S.coastPerson lays W's deltas over it). The arrays are
   Float32, so each figure is read back at the two places it was made to (1.71 m, not 1.7100000381469727): a harness
   made to his measure carries the measure as it was written, and a save of W does not carry the float's noise. */
S.coastRow=function(reg     ,pid     ){
 if(!reg||pid<0||pid>=reg.n)return null;const C=reg.comps,nc=C.length,X     ={},sk     ={},tal=r2(reg.talent[pid]);
 for(let c=0;c<nc;c++){X[C[c]]=reg.X[pid*nc+c];if(S.householdSkill)sk[C[c]]=r2(S.householdSkill(X[C[c]],tal));}
 const sex=reg.sex[pid]?'M':'F',given=(sex==='M'?GIVEN_M:GIVEN_F)[reg.given[pid]],fam=reg.family[pid],style=reg.style[pid],tr=reg.trades[reg.trade[pid]];
 const name=(style==='curé'?'messire ':'')+given+' '+fam+(style?', '+style:'');
 return{pid,name,given,family:fam,style,sex,age:reg.age[pid],role:reg.roles[reg.role[pid]],trade:tr,tradeLabel:F.trades[tr].label,status:reg.statuses[reg.status[pid]],
  tongue:reg.tongues[reg.tongue[pid]],allegiance:reg.allegiance[pid]?'french':'english',hearth:reg.hearth[pid],parish:reg.parish[pid],
  body:{pop:'nor1400',age:reg.age[pid],seed:reg.bodySeed[pid],stature:r2(reg.stature[pid]),mass:reg.mass[pid],strength:r2(reg.strength[pid]),fitness:r2(reg.fitness[pid])},
  nerve:r2(reg.nerve[pid]),talent:tal,X,cqc:sk,estate:reg.estates[pid]||null,kin:reg.kin[reg.hearth[pid]]};
};
S.coastHearthOf=function(reg     ,h     ){if(!reg)return[];const a=reg.hearthStart[h],b=reg.hearthStart[h+1];const o=[];for(let i=a;i<b;i++)o.push(i);return o;};
S.coastBeastsOf=function(reg     ,h     ){if(!reg)return null;const o=h*5,b=reg.beasts;return{ox:b[o],cow:b[o+1],sheep:b[o+2],pig:b[o+3],horse:b[o+4]};};
/* the world's plan and register from W (R's record carries {seed, opts} or {plan:{seed, opts}}) */
const planOf=(W     )=>{if(!on()||!W||!S.coastParishPlan)return null;const P=W.plan||W;return S.coastParishPlan(P.seed!=null?P.seed:W.seed,P.opts||W.opts||{});};
S.coastFolkOf=function(W     ){const plan=planOf(W);return plan?{plan,reg:S.coastFolk(plan)}:null;};
/* (S.coastPerson, a row with W's deltas laid over it, is R's: coast.js) */

/* ---- K CONTENTS: what a container holds ------------------------------------------------------------------------------ */
const AR=()=>S.householdArmoury||{};
const price=(k     ,d     )=>{const a=AR()[k];return a&&a.price!=null?a.price:d;};
/* harness made to a man's measure carries it as harness.js's spec takes it ({H, M}); munition kit is made to nobody's */
function harnessItem(kind     ,preset     ,man     ,q     ,label     ){return{kind:'harness',preset,label,q,measure:man?{H:man.body.stature,M:man.body.mass,pid:man.pid}:'nobody',s:price(preset,30)};}
S.coastManifest=function(W     ,cid     ){
 if(!on())return[];const f=S.coastFolkOf(W);if(!f)return[];const {plan,reg}=f;
 const c=plan.containers.find((x     )=>x.id===cid);if(!c)return[];
 const b=plan.buildings[c.b],h=b.household!=null?plan.hearths[b.household]:null,seed=plan.seed,u=(k     )=>dice(seed,ITEM,cid,k);
 const out       =[],put=(o     )=>{o.id='i'+cid+'.'+out.length;o.from=cid;o.owner=h?h.id:null;out.push(o);};
 const members=h?S.coastHearthOf(reg,h.id):[],head=members.length?S.coastRow(reg,members[0]):null,man=members.map((i     )=>S.coastRow(reg,i)).find((r     )=>r.sex==='M'&&r.age>=18&&r.age<=60);
 const beasts=h?S.coastBeastsOf(reg,h.id):null;
 /* in war the richer laboureurs' coin and linen are carried into the church (as recalled): who, by one rule both sides read */
 const deposit=(hh     )=>hh&&hh.kind==='laboureur'&&richOf(plan).has(hh.id);
 const coinOf=(hh     )=>!hh?0:hh.kind==='laboureur'?Math.round(40+360*dice(seed,ITEM^1,hh.id,0)*Math.min(1,(hh.ha||0)/18)):hh.kind==='cottager'||hh.kind==='smith'?Math.round(40*dice(seed,ITEM^1,hh.id,0)):hh.kind==='priest'?Math.round(60+240*dice(seed,ITEM^1,hh.id,0)):0;
 switch(c.kind){
  case 'chest':{if(b.kind==='coast-hall'){const lord=reg.lords[b.manor!=null?b.manor:-1],e=lord!=null?reg.estates[lord]:null,mv=e?e.movables:20;
    put({kind:'coin',label:'coin in a chest',n:Math.round(mv*20*.2*(.7+.6*u(1))),kg:2,d:null});put({kind:'silver',label:'silver cups and spoons',n:4+Math.floor(u(2)*8),kg:r1(1+2*u(3)),s:Math.round(mv*20*.15)});
    put({kind:'charters',label:'the charters of the fief',n:1,kg:1,s:0});break;}
   const dep=deposit(h);
   put({kind:'linen',label:'linen and bedding',n:1,kg:r1(dep?1:2+4*u(1)),s:Math.round((dep?1:2+4*u(1))*2)});put({kind:'pot',label:'a brass pot',n:1,kg:3,s:3});
   if(!dep){const d=coinOf(h);if(d)put({kind:'coin',label:'pence hidden in the chest',n:d,kg:r2(d*.0015),d});}
   if(man&&b.kind!=='coast-presbytery'){put({kind:'weapon',key:u(4)<.6?'bill':'staff',label:'the watch\'s bill',n:1,kg:2.5,s:price('bill',4)});
    if(h.kind==='laboureur'&&u(5)<.6)put(harnessItem('harness','jack',man,.8,'a padded jack for the watch'));
    if(h.kind==='laboureur'&&richOf(plan).has(h.id)&&u(6)<.3)put({kind:'weapon',key:'crossbow',label:'a crossbow and bolts',n:1,kg:5,s:20});}
   if(b.kind==='coast-presbytery')put({kind:'book',label:'a book of hours',n:1,kg:1.5,s:30});
   break;}
  case 'loft':put({kind:'grain',label:'seed corn in the loft',n:1,kg:Math.round(((h&&h.ha)||2)*40*(.5+u(1))),s:null});break;
  case 'grain':put({kind:'grain',label:'grain in the barn',n:1,kg:Math.round(((h&&h.ha)||2)*180*(.4+.8*u(1))),s:null});
   if(u(2)<.5)put({kind:'tool',key:'flail',label:'a flail',n:1,kg:1.5,s:0});break;
  case 'beasts':if(beasts)for(const [k,v] of (Object.entries(beasts)       ))if(v)put({kind:'beast',sp:k,label:v+' '+k+(v>1?(k==='ox'?'en':k==='sheep'?'':'s'):''),n:v,kg:({ox:550,cow:350,sheep:30,pig:70,horse:350}       )[k] *v,d:F.beasts[k]*v});break;
  case 'tithe':{const ha=plan.hearths.filter((x     )=>x.parish===(plan.plots[b.plot]||{}).parish).reduce((s     ,x     )=>s+(x.ha||0),0);put({kind:'grain',label:'the tithe sheaves',n:1,kg:Math.round(ha*30*(.6+.6*u(1))),s:null});break;}
  case 'tools':put({kind:'iron',label:'bar iron',n:1,kg:Math.round(20+40*u(1)),s:Math.round(10+20*u(1))});put({kind:'tool',key:'hammer',label:'the smith\'s hammers and tongs',n:1,kg:8,s:6});
   if(u(2)<.6)put({kind:'weapon',key:'bill',label:'a bill new from the forge',n:1,kg:2.5,s:price('bill',4)});break;
  case 'vestry':put({kind:'plate',key:'chalice',label:'the chalice, silver-gilt',n:1,kg:.4,s:Math.round(20+20*u(1))});put({kind:'plate',key:'paten',label:'the paten',n:1,kg:.2,s:8});
   put({kind:'plate',key:'pyx',label:'the pyx',n:1,kg:.3,s:10});put({kind:'cloth',key:'vestments',label:'the vestments',n:1,kg:r1(3+2*u(2)),s:10});put({kind:'plate',key:'candlesticks',label:'latten candlesticks',n:2,kg:2,s:2});break;
  case 'parish':{const d=Math.round(60+180*u(1));put({kind:'coin',label:'the fabric\'s money',n:d,kg:r2(d*.0015),d});put({kind:'charters',label:'the parish\'s charters',n:1,kg:.5,s:0});break;}
  case 'deposits':{const p=(plan.plots[b.plot]||{}).parish??b.parish;for(const hid of richOf(plan)){const hh=plan.hearths[hid];if(hh.parish!==p)continue;const d=coinOf(hh);
    put({kind:'chest',label:'a chest of the '+reg.family[reg.hearthStart[hid]]+' household, carried in',n:1,kg:r1(4+4*dice(seed,ITEM^2,hid,0)),depositor:hid,
     contents:[{kind:'linen',kg:r1(2+4*dice(seed,ITEM^2,hid,1))},{kind:'coin',n:d,d}]});out[out.length-1].owner=hid;}break;}
  case 'armoury':{const lord=reg.lords[b.manor];if(lord==null){put(harnessItem('harness','jack',null,.8,'a padded jack'));put({kind:'weapon',key:'bill',label:'a bill',n:2,kg:5,s:price('bill',4)*2});break;}
   const L=S.coastRow(reg,lord),fam=S.coastHearthOf(reg,reg.hearth[lord]).map((i     )=>S.coastRow(reg,i));
   put(harnessItem('harness','transitional',L,1.1,'the lord\'s harness, made to his measure'));
   const heir=fam.find((r     )=>r.role==='heir');if(heir)put(harnessItem('harness',u(1)<.5?'brigandine':'mail',heir,1,'his son\'s harness, made to his measure'));
   for(const r of fam.filter((x     )=>x.role==='man'))put(harnessItem('harness',u(2+r.pid)<.5?'brigandine':'jack',r,.9,'a jack or brigandine for '+r.given));
   put({kind:'weapon',key:'crossbow',label:'crossbows and bolts',n:2+Math.floor(u(3)*3),kg:10,s:40});put({kind:'weapon',key:'bill',label:'bills',n:3+Math.floor(u(4)*4),kg:12,s:price('bill',4)*4});
   put({kind:'weapon',key:'longsword',label:'a good sword',n:1,kg:1.5,s:price('longsword',25)});break;}
  case 'cloth':put({kind:'cloth',label:'cloth of Caen and Rouen, in bolts',n:2+Math.floor(u(1)*5),kg:Math.round(6+14*u(2)),s:Math.round(20+60*u(3))});break;
  case 'kitchen':put({kind:'pot',label:'pots, a cauldron and spits',n:1,kg:15,s:10});put({kind:'food',label:'salt meat and meal',n:1,kg:Math.round(30+60*u(1)),s:null});break;
  case 'plate':put({kind:'plate',key:'chalice',label:'the chapel\'s chalice',n:1,kg:.35,s:20});break;
  case 'horses':{const hh=plan.manors[b.manor]?plan.hearths[plan.manors[b.manor].hearth]:null,bb=hh?S.coastBeastsOf(reg,hh.id):null;if(bb&&bb.horse)put({kind:'beast',sp:'horse',label:bb.horse+' horses',n:bb.horse,kg:350*bb.horse,d:F.beasts.horse*bb.horse});break;}
  case 'guard':put({kind:'weapon',key:'bill',label:'a bill by the gate',n:1,kg:2.5,s:price('bill',4)});if(u(1)<.5)put({kind:'weapon',key:'crossbow',label:'a crossbow on its peg',n:1,kg:5,s:20});break;
 }
 /* what the world has taken from it since (W's log: {kind:'take', from, ids}) */
 const log=W&&W.log;if(Array.isArray(log)){const gone=new Set();for(const e of log)if(e&&e.kind==='take'&&e.from===cid)for(const id of e.ids||[])gone.add(id);if(gone.size)return out.filter(o=>!gone.has(o.id));}
 return out;
};
const RICH=new WeakMap();
function richOf(plan     ){let s=RICH.get(plan);if(s)return s;s=new Set();for(const p of plan.parishes){const L=plan.hearths.filter((h     )=>h.parish===p.id&&h.kind==='laboureur').sort((a     ,b     )=>b.ha-a.ha||a.id-b.id);
 for(const h of L.slice(0,Math.max(1,Math.round(L.length*.2))))s.add(h.id);}RICH.set(plan,s);return s;}

/* ---- the calendar: Julian day numbers ------------------------------------------------------------------------------- */
S.coastJD=function(y     ,m     ,d     ){const a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-32083;};
function easter(y     ){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,m=Math.floor((d+e+114)/31),day=(d+e+114)%31+1;return S.coastJD(y,m,day);}
const FIXED     ={'12-25':'Christmas','1-1':'the Circumcision','1-6':'Epiphany','2-2':'Candlemas','3-25':'Lady Day','6-24':'Midsummer (St John)','8-1':'Lammas',
 '9-29':'Michaelmas','11-1':'All Saints','11-11':'Martinmas'};
const TERMS=['Christmas','Easter','Midsummer (St John)','Michaelmas'];
S.coastDate=function(jd     ){jd=Math.floor(jd);const c=jd+32082,d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
 const day=e-Math.floor((153*m+2)/5)+1,month=m+3-12*Math.floor(m/10),year=d-4800+Math.floor(m/10),dow=(jd+1)%7,E=easter(year);
 const mov={[E]:'Easter',[E+39]:'Ascension',[E+49]:'Pentecost',[E-46]:'Ash Wednesday',[E-2]:'Good Friday'};
 const feast=mov[jd]||FIXED[month+'-'+day]||null;
 return{jd,y:year,m:month,d:day,dow,sunday:dow===0,feast,term:TERMS.includes(feast)?feast:null,yearOfGrace:month<3||month===3&&day<25?year-1:year};};

/* ---- the weather chain: a START drawn once for the world -------------------------------------------------------------- */
const WXN=CP.weather=Object.assign(CP.weather||{},{
 regimes:['fair','overcast','rain','storm','fog','frost','snow'],
 /* each month's shares (EST: a maritime Bessin) */
 shares:[[.14,.26,.26,.08,.08,.13,.05],[.16,.26,.24,.07,.08,.13,.06],[.22,.26,.24,.07,.08,.10,.03],[.28,.26,.26,.04,.08,.07,.01],[.34,.26,.24,.03,.09,.04,0],
  [.40,.25,.22,.03,.10,0,0],[.44,.23,.21,.04,.08,0,0],[.42,.24,.22,.04,.08,0,0],[.34,.25,.24,.05,.12,0,0],[.24,.26,.28,.08,.12,.02,0],[.16,.27,.30,.10,.10,.06,.01],[.14,.27,.27,.10,.08,.10,.04]],
 spell:[2,5],
 temp:[5.5,5.8,7.8,9.8,13,15.8,17.8,17.9,15.7,12.6,8.6,6.2],                 // °C a month (EST, Caen's normals, less a little)
 tempOff:[1,0,0,-.5,-1,-5,-4],rain:[[0,0],[0,.6],[3,12],[12,34],[0,.2],[0,0],[2,8]],wind:[3,4,6,14,1,2,5],
 cold:{from:1432,to:1440,frostSnow:1.8,temp:-1.5},                          // Camenisch et al. 2016, as a condition (EST sizes)
 start:[1424,3,25],end:[1450,12,31]
});
const WXC=new Map();
function chain(seed     ){let c=WXC.get(seed|0);if(c)return c;
 const W=WXN,j0=S.coastJD(...W.start)-90,j1=S.coastJD(...W.end),n=j1-j0+1,reg=new Uint8Array(n),rain=new Float32Array(n),temp=new Float32Array(n),wind=new Float32Array(n),spellAt=new Int32Array(n);
 let d=0,k=0;while(d<n){const dt=S.coastDate(j0+d),cold=dt.y>=W.cold.from&&dt.y<=W.cold.to&&(dt.m<=3||dt.m>=11);
  const sh=W.shares[dt.m-1].map((v     ,i     )=>v*(cold&&(i===5||i===6)?W.cold.frostSnow:1)),tot=sh.reduce((a     ,b     )=>a+b,0);
  let x=dice(seed,WX,k,0)*tot,g=0;for(;g<sh.length-1;g++){x-=sh[g];if(x<=0)break;}
  const len=W.spell[0]+Math.floor(dice(seed,WX,k,1)*(W.spell[1]-W.spell[0]+1));
  for(let i=0;i<len&&d<n;i++,d++){const dd=S.coastDate(j0+d),u1=dice(seed,WX^1,j0+d,0),u2=dice(seed,WX^1,j0+d,1),u3=dice(seed,WX^1,j0+d,2),cd=dd.y>=W.cold.from&&dd.y<=W.cold.to&&(dd.m<=3||dd.m>=11);
   reg[d]=g;spellAt[d]=d-i;const R=W.rain[g];rain[d]=r1(R[0]+(R[1]-R[0])*u1);
   temp[d]=r1(W.temp[dd.m-1]+W.tempOff[g]*(g===0&&(dd.m>=11||dd.m<=2)?-1:1)+(cd?W.cold.temp:0)+3*(u2-.5));wind[d]=r1(W.wind[g]*(.7+.6*u3));}
  k++;}
 c={j0,n,reg,rain,temp,wind,spellAt};WXC.set(seed|0,c);return c;}
const seedOf=(W     )=>W==null?0:typeof W==='number'?W:W.seed!=null?W.seed:W.plan&&W.plan.seed!=null?W.plan.seed:0;
S.coastWeather=function(W     ,day     ){
 if(!on())return null;const c=chain(seedOf(W)),i=Math.floor(day)-c.j0;if(i<0||i>=c.n)return null;
 return{jd:Math.floor(day),regime:WXN.regimes[c.reg[i]],rainMm:c.rain[i],tempC:c.temp[i],wind:c.wind[i],spellFrom:c.j0+c.spellAt[i]};};

/* ---- the river as a linear reservoir --------------------------------------------------------------------------------- */
const RV=CP.river=Object.assign(CP.river||{},{
 k:4,                                        // days: the store drains with this time constant (EST 3-5)
 quick:.35,                                  // of the rain past evaporation, the share that runs off quickly (the rest is the springs')
 et:[.3,.4,.8,1.4,2.2,2.7,2.8,2.4,1.6,.9,.4,.3],      // mm a day evaporated by month (EST)
 base:[1.3,1.35,1.3,1.15,1,.85,.7,.62,.6,.7,.9,1.15],  // the springs' flow by month, against the mean (EST)
 /* the springs' share of the mean; a ford's depth as Q^f (a riffle drowns faster than the river's mean section: EST .6
    against Leopold & Maddock's .4, which closes the ford some 8-12 days a year in the winter spates, MEASURED on four
    seeds over 1424-1450); mid-stream as Q^levelF; a man is stopped past close (waters.js) */
 baseShare:.6,f:.6,levelF:.4,close:1.25
});
const RVC=new Map();
function flows(seed     ,area     ,Qm     ){const key=(seed|0)+'|'+area;let c=RVC.get(key);if(c)return c;const w=chain(seed),Q=new Float32Array(w.n);let St=0;
 for(let d=0;d<w.n;d++){const m=S.coastDate(w.j0+d).m-1,eff=RV.quick*Math.max(0,w.rain[d]-RV.et[m]);St=St*(1-1/RV.k)+eff;
  Q[d]=Qm*RV.baseShare*RV.base[m]+St/RV.k*area*1000/86400;}
 c={j0:w.j0,n:w.n,Q};RVC.set(key,c);return c;}
S.coastRiver=function(W     ,t     ){
 const plan=planOf(W);if(!plan)return null;const rv=plan.rivers[0],Qm=rv.Q,c=flows(plan.seed,rv.area,Qm);
 const x=t-c.j0,i=clamp(Math.floor(x),0,c.n-2),u=clamp(x-i,0,1),Q=c.Q[i]*(1-u)+c.Q[i+1]*u,ratio=Q/Qm;
 const fords     ={},closed     ={};for(const fd of rv.fords){const d=r2(fd.bed*pw(ratio,RV.f));fords[fd.id]=d;closed[fd.id]=d>RV.close;}
 return{Q:r2(Q),Qmean:Qm,ratio:r2(ratio),level:r2(rv.depth0*pw(ratio,RV.levelF)),stage:r2(rv.depth0*(pw(ratio,RV.levelF)-1)),fords,closed};};

/* ---- the sky (Remains' W writes it; this stands in until then, in its shape) ------------------------------------------- */
if(!S.skyAt){
 const RAD=Math.PI/180,asin=(x     )=>D().atan2(x,Math.sqrt(Math.max(0,1-x*x)));
 const LUX=CP.sky=Object.assign(CP.sky||{},{lon:-.7,twilight:[[0,2.6],[-6,.5],[-12,-2.1],[-18,-3.3]],moonFull:.27,starlight:.0005,
  cut:{fair:1,overcast:.3,rain:.2,storm:.1,fog:.25,frost:1,snow:.3}});
 S.skyAt=function(o     ){
  if(!on())return null;o=o||{};const lat=(o.lat!=null?o.lat:49.3)*RAD,t=o.t||0,dd=(o.jd||0)-.5+t/24-2451545;   // jd a day number (noon), t hours UT
  const L=(280.460+.9856474*dd)%360,g=((357.528+.9856003*dd)%360)*RAD,lam=(L+1.915*D().sin(g)+.020*D().sin(2*g))*RAD,eps=(23.439-.0000004*dd)*RAD;
  const dec=asin(D().sin(eps)*D().sin(lam)),ra=D().atan2(D().cos(eps)*D().sin(lam),D().cos(lam));
  const gmst=((18.697374558+24.06570982441908*dd)%24+24)%24,ha=(gmst*15+LUX.lon)*RAD-ra;
  const alt=asin(D().sin(lat)*D().sin(dec)+D().cos(lat)*D().cos(dec)*D().cos(ha)),az=D().atan2(-D().sin(ha),D().cos(lat)*D().sin(dec)/Math.max(1e-9,D().cos(dec))-D().sin(lat)*D().cos(ha));
  /* the moon: its phase by the mean synodic month from the new moon of 6 January 2000, its place along the ecliptic that
     far ahead of the sun (its five degrees off the ecliptic left out, EST) */
  const ph=(((dd+2451545-2451550.1)/29.530588853)%1+1)%1,lm=lam+ph*2*Math.PI,mdec=asin(D().sin(eps)*D().sin(lm)),mra=D().atan2(D().cos(eps)*D().sin(lm),D().cos(lm));
  const mha=(gmst*15+LUX.lon)*RAD-mra,malt=asin(D().sin(lat)*D().sin(mdec)+D().cos(lat)*D().cos(mdec)*D().cos(mha)),illum=(1-D().cos(2*Math.PI*ph))/2;
  const A=alt/RAD,T=LUX.twilight;let sun;
  if(A>0){const s=D().sin(alt);sun=Math.max(400,128000*s*D().exp(-.21/Math.max(s,.02)));}
  else if(A<=-18)sun=0;else{let k=0;while(k<T.length-2&&A<T[k+1][0])k++;const a=T[k],b=T[k+1],u=(A-a[0])/(b[0]-a[0]);sun=D().exp((a[1]+(b[1]-a[1])*u)*D().ln(10));}
  const moonLux=malt>0?LUX.moonFull*pw(illum,1.5)*D().sin(malt):0,wx=o.weather&&(o.weather.regime||o.weather),cut=LUX.cut[wx]!=null?LUX.cut[wx]:1;
  return{sunAlt:r2(A),sunAz:r2(((az/RAD)%360+360)%360),moon:{phase:r2(ph),illum:r2(illum),alt:r2(malt/RAD)},lux:Math.max(LUX.starlight,(sun+moonLux)*cut),stub:'coast'};
 };
 S.skyAt.coast=true;   // the stand-in: Remains' own replaces it
}
})(typeof globalThis!=='undefined'?globalThis:this);
