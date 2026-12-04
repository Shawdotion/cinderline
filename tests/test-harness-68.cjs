/* Harness 6.8, pieces, damage and fit (harness.js). Shapes and directions; about half a minute.
   - a harness is its pieces: the full harness of c. 1450 weighs what the Met says, from its own geometry, and a big man's
     weighs more; moving in it costs what Askew and Jaquet measured, more on the limbs than the trunk, more if it does not
     fit; off, the 6.6 harness
   - a point through plate: thicker and more oblique needs more, past its skid it skids; the gaps open with the pose, the
     visor raised opens the face, a man lying on his back shows his slit
   - damage stays: a cut strap hangs the piece and two drop it on the ground, a dent spends the padding, a hole lets the next
     point in, a heavy blow turns a sallet on his head and he cannot see until he sets it right
   - a sword is reckoned with the skill of the sword; the household keeps the harness's record and the armourer mends it
   node tests/test-harness-68.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const yard=(a,b,seed,secs)=>{S.settings={mode:'skirmish',scenario:'duel',duelArms:'yard',squads:3,mapSize:'small',timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,
 obstacles:'none',biome:'summer',country:'off',compactLayout:'',landingPrep:{},factions:['coalition','federation'],duelYard:{a,b,slow:1}};
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);return s;};
const man=(harness,body)=>{const s=yard({side:'army',body:body||{stature:1.75,mass:80},weapon:'longsword',harness},{side:'army',weapon:'longsword'},1,0);return{s,u:s.units[0],v:s.units[1]};};
/* a meeting on his boxes: the region's box (his left or right for a limb), a share of its height, across, front or back */
function meet(s,u,region,frac,relS,relF,o){
 const B=s.mcBoxesOf(u,false).filter(b=>b.region===region),b=B.length>1?B.find(x=>(o&&o.side==='R')?x.s<0:x.s>0):B[0];
 return Object.assign({box:b,f:b.f+relF*b.hf,lat:b.s+relS*b.hs,zr:b.z0+frac*(b.z1-b.z0),down:false,tech:'thrust',th:.1,key:'rondel',dir:[-1,0,0]},o||{});
}
const kgOf=(u,f)=>u.harness.pieces.filter(p=>f(S.harnessPieces[p.def])).reduce((a,p)=>a+p.kg,0);

test('A harness is its pieces: the Met\'s weight from its own geometry, a big man\'s heavier; Askew\'s cost, dearer on the limbs and misfitted',()=>{
 const {s,u}=man('plate');
 const pm=kgOf(u,d=>d.layer==='plate'||d.layer==='mail'),helm=kgOf(u,d=>d.helm);
 assert(pm>=20&&pm<=25,'full harness, plate and mail '+pm.toFixed(1)+' kg (the Met: 20-25)');
 assert(helm>=2&&helm<=4,'its helm '+helm.toFixed(2)+' kg (2-4)');
 s.harnessWear(u,'mail');const hb=kgOf(u,d=>d.id==='hauberk');assert(hb>=9&&hb<=14,'a hauberk '+hb.toFixed(1)+' kg');
 const big=man('plate',{stature:1.9,mass:102}).u;assert(big.harness.kg>u.harness.kg+0&&big.harness.kg>man('plate').u.harness.kg+2,'a big man\'s harness is heavier ('+big.harness.kg+')');
 s.harnessWear(u,'plate');const e=S.harnessEffortOf(s,u,1.25);
 assert(e>1.5&&e<2.3,'walking in a fitted full harness costs '+e.toFixed(2)+' times (Jaquet 1.66 at 46 % of body mass, Askew 2.1-2.3 at 44 %)');
 s.harnessWear(u,{pieces:['greave']});const eg=S.harnessEffortOf(s,u,1.25)-1;const kg1=u.harness.kg;
 s.harnessWear(u,{pieces:['back']});const eb=S.harnessEffortOf(s,u,1.25)-1;const kg2=u.harness.kg;
 assert(eg/kg1>2*eb/kg2,'a kilogram on the shins costs more than one on the back ('+(eg/kg1).toFixed(3)+' against '+(eb/kg2).toFixed(3)+' a kg)');
 s.harnessWear(u,{preset:'gothic',measure:{H:1.95,M:105}});const em=S.harnessEffortOf(s,u,1.25);
 assert(u.harness.fit<.8&&em>e,'another man\'s harness fits him '+u.harness.fit.toFixed(2)+' and costs '+em.toFixed(2));
 S.harnessPiecesModel.on=false;try{s.harnessWear(u,'gothic');assert.deepEqual(Object.keys(u.harness),['key','label','visor','effort']);assert.equal(u.harness.key,'plate');assert.equal(u.harness.effort,1.6);}
 finally{S.harnessPiecesModel.on=true;}
});

test('A point and the plate: thicker and more oblique needs more, past its skid it skids; the gaps by pose, the visor, a man lying',()=>{
 const {s,u}=man('plate');
 const w=(t,cosT,key)=>s.meleeWound(key||'rondel','thrust',{E:400,v:9,mu:1,cosT,edgeErr:0},'trunk','harness',{harn:{plate:{t,q:1,E1:55},stab:0}});
 const a=w(1,1),b=w(2,1),c=w(1,.6);
 assert(Math.abs(b.plateNeed/a.plateNeed-Math.pow(2,1.6))<.01,'twice the steel, three times the work ('+(b.plateNeed/a.plateNeed).toFixed(2)+')');
 assert(c.plateNeed>a.plateNeed*1.8,'at 53° from square the line through it is longer ('+c.plateNeed.toFixed(0)+' J against '+a.plateNeed.toFixed(0)+')');
 const sk=w(1,Math.cos(1.3));assert(sk.skid&&sk.coverStopped,'at 75° the rondel skids');
 const OB=S.meleeObjects;assert(S.harnessSkid(OB.rondel.phys.point)>S.harnessSkid(OB['poleaxe~spike'].phys.point),'a needle bites at a steeper angle than a spike');
 s.harnessWear(u,'mail');const rv=S.harnessStackOf(u,'trunk').stab;s.harnessWear(u,{preset:'mail',butted:true});const bt=S.harnessStackOf(u,'trunk').stab;
 assert(bt<rv*.7,'butted mail over padding opens for less than riveted ('+bt.toFixed(0)+' J against '+rv.toFixed(0)+')');s.harnessWear(u,'plate');
 /* the armpit opens as the arm is raised */
 const J=new Float32Array(48),setArm=(el)=>{for(let i=0;i<16;i++){J[i*3+2]=1;}J[4*3+2]=1.45;J[5*3]=Math.sin(el)*.3;J[5*3+2]=1.45-Math.cos(el)*.3;J[6*3]=J[5*3]+.25;J[6*3+2]=J[5*3+2];u.cqc={J};};
 setArm(.15);const lo=S.harnessGapsOf(u,s).find(g=>g.name==='armpit').half;setArm(1.6);const hi=S.harnessGapsOf(u,s).find(g=>g.name==='armpit').half;
 assert(hi*hi>lo*lo*3,'the armpit with his arm raised ('+hi.toFixed(3)+' m) against at his side ('+lo.toFixed(3)+'): its opening some four times the area');u.cqc=null;
 assert.equal(S.harnessCoverOf(u,'eye',null),'helm');assert(S.harnessGapsOf(u,s).some(g=>g.name==='visor'));
 s.harnessVisor(u,true);assert.equal(S.harnessCoverOf(u,'eye',null),'bare','visor up, his face is open');assert(!S.harnessGapsOf(u,s).some(g=>g.name==='visor'));s.harnessVisor(u,false);
 /* a man on his back: the slit is above him, and a point there is in his eye */
 u.posture='prone';u.mbal={mode:'down',dir:{x:-Math.cos(u.angle||0),y:-Math.sin(u.angle||0)}};
 assert.equal(S.harnessLieFace(u),'up');
 const G=S.harnessGapsOf(u,s),vz=G.find(g=>g.name==='visor');assert(vz&&vz.plan&&vz.plan.f>.4,'his slit has its place along him ('+(vz&&JSON.stringify(vz.plan))+')');
 const hb=s.mcBoxesOf(u,true).find(b=>b.region==='brain'),md={box:hb,down:true,f:hb.f-hb.hf+.515*2*hb.hf,lat:hb.s,tech:'thrust',th:0,key:'rondel',dir:[0,0,-1]};
 assert.equal(S.harnessLyingPart(s,u,md,'brain'),'eye');assert.equal(s.coverAt(u,'face',md,'eye'),'bare','the dagger in the slit');
 const pa=s.harnessPieceAt(u,'trunk',Object.assign({},md,{box:s.mcBoxesOf(u,true).find(b=>b.region==='chest'),f:.2,lat:0}));assert(pa&&pa.piece.def==='breast','lying, his breastplate is where the point comes down');
});

test('Damage stays: straps cut hang and drop a piece, a dent spends the padding, a hole lets the next point in, a sallet turned blinds him',()=>{
 const {s,u,v}=man('plate');
 const cut={mech:'cut',En:60,E:80,coverStopped:true,mu:1,v:12};
 const m1=meet(s,u,'legs',.92,0,-.8,{tech:'swing',side:'R'});s.coverAt(u,'leg',m1,'femur');
 assert(m1.harn.strap&&m1.harn.strap.inst.def==='cuisse','behind his thigh, the cuisse\'s strap');
 s.harnessStruck(u,m1,cut,'longsword',v);const cu=u.harness.pieces.find(p=>p.id==='cuisse.R');assert.equal(cu.worn,'hanging');
 assert(S.harnessGapsOf(u,s).some(g=>g.name==='open:cuisse.R'),'a man looking sees it hang open');
 const kg0=u.harness.kg,m2=meet(s,u,'abdomen',.12,-.5,-.8,{tech:'swing',side:'R'});s.coverAt(u,'leg',m2,'femur');s.harnessStruck(u,m2,cut,'longsword',v);
 assert(!u.harness.pieces.some(p=>p.id==='cuisse.R'),'both straps cut, it is off him');assert(u.harness.kg<kg0);
 assert(S.harnessGroundOf(s).some(it=>it.piece.id==='cuisse.R')&&s.groundItems.some(it=>it.kind==='harness'),'and on the ground');
 /* a dent */
 const mb=meet(s,u,'chest',.5,0,1,{tech:'swing'});s.coverAt(u,'trunk',mb,'trunk');const k0=mb.harn.blunt.k;
 s.harnessStruck(u,mb,{mech:'blunt',En:220,E:220,mu:2,v:15},'mace',v);const mb2=meet(s,u,'chest',.5,0,1,{tech:'swing'});s.coverAt(u,'trunk',mb2,'trunk');
 assert(mb2.harn.blunt.k>k0*1.3,'the padding under the dent is spent ('+mb2.harn.blunt.k.toFixed(0)+' against '+k0.toFixed(0)+' N/m)');
 /* a hole */
 const mh=meet(s,u,'chest',.4,.2,1);s.coverAt(u,'trunk',mh,'trunk');s.harnessStruck(u,mh,{mech:'stab',En:400,E:400,coverStopped:false,mu:1,v:9},'rondel',v);
 const mh2=meet(s,u,'chest',.4,.2,1);s.coverAt(u,'trunk',mh2,'trunk');assert(!mh2.harn.plate,'the next point there meets what is under the plate');
 /* the sallet knocked round by a heavy blow a little off square (the steel's friction turns it: a graze does not); a great
    bascinet stapled to the breast is not */
 const heavy={mech:'blunt',En:60,E:200,mu:2.2,v:16},mk=(th)=>meet(s,u,'brain',.8,.9,0,{tech:'swing',th:th||.35});
 const mz=mk(1.3);s.coverAt(u,'brain',mz,'brain');s.harnessStruck(u,mz,heavy,'poleaxe~hammer',v);assert.equal(u.harness.askew,0,'a graze slides off the sallet and leaves it');
 const mm=mk();s.coverAt(u,'brain',mm,'brain');s.harnessStruck(u,mm,heavy,'poleaxe~hammer',v);assert(u.harness.askew>0||u.harness.askew===s.time,'the sallet is turned on his head');
 assert(u.harness.askew!==0);const seen=s.mcSeeing(u,v);s.harnessSetRight(u);const seen2=s.mcSeeing(u,v);assert(seen<seen2*.2,'he sees '+seen.toFixed(2)+' until he sets it right ('+seen2.toFixed(2)+')');
 s.harnessWear(u,{pieces:['greatbascinet','breast','back']});const mg=mk();s.coverAt(u,'brain',mg,'brain');s.harnessStruck(u,mg,heavy,'poleaxe~hammer',v);assert.equal(u.harness.askew,0,'the great bascinet holds');
 /* and a fight leaves marks: knights with poleaxes */
 const D0=JSON.parse(JSON.stringify(S.harnessModel.stats.p));
 /* (seeds 1 and 2 stand off at two or three metres for all 40 s, as 6.7.5's seed 1 does: the yard's, not the harness's) */
 for(const seed of [3,4])yard({side:'army',body:'average',skill:'knight',weapon:'poleaxe',nerve:'cold',harness:'plate'},{side:'army',body:'average',skill:'knight',weapon:'poleaxe',nerve:'cold',harness:'plate'},seed,40);
 assert(S.harnessModel.stats.p.dents>D0.dents,'poleaxes dent plate ('+(S.harnessModel.stats.p.dents-D0.dents)+')');
});

test('A sword is the sword\'s skill; the household keeps the harness\'s record and the armourer mends it',()=>{
 assert.equal(S.meleeObjEst('longsword').comp,'edged');assert.equal(S.meleeObjEst('longsword~half').comp,'edged');assert.equal(S.meleeObjEst('spear').comp,'bayonet');assert.equal(S.meleeObjEst('poleaxe').comp,'stick');
 S.meleeCompFixModel.on=false;try{assert.equal(S.meleeObjEst('longsword').comp,'stick','off, as 6.7: the machete it stood for');}finally{S.meleeCompFixModel.on=true;}
 const H=S.householdNew({seed:7});const m=H.market[0];m.kit.harness='mail';m.harness=null;H.men.push(m);
 const H2=S.householdLoad(S.householdSave(H)),m2=H2.men[0];assert(m2.harness&&m2.harness.key==='mail'&&m2.harness.measure==='own','a 6.7 record gains its harness record on loading');
 const f=S.householdFighter(m2,'sharps');assert(f.harness&&f.harness.preset==='mail'&&Array.isArray(f.harness.pieces),'his fighter wears the record');
 m2.harness.state={'hauberk':{dents:[],holes:[],rings:[{frac:.5,relS:0,face:'f',r:.02}],cut:[]}};m2.harness.lost=['coif'];
 const D=S.householdHarnessDamage(m2);assert(D.rings===1&&D.lost===1&&D.cost>0);
 H2.purse=100;const r=S.householdMend(H2,m2.id);assert(r.ok&&H2.purse===100-D.cost&&m2.harness.mend>=1,'mended at a cost');
 assert.equal(S.householdFighter(m2,'sharps').harness,'jack','he fights in a jack while it is at the armourer\'s');
 S.harnessPiecesModel.on=false;try{m2.harness.mend=0;assert.equal(S.householdFighter(m2,'sharps').harness,'mail','off, the preset\'s name as before');}finally{S.harnessPiecesModel.on=true;}
});

let fail=0;
for(const [n,f] of tests){try{const t0=Date.now();f();console.log('ok   '+n+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');}catch(e){fail++;console.log('FAIL '+n+'\n     '+(e&&e.message));}}
console.log(tests.length-fail+'/'+tests.length+' passed');
process.exit(fail?1:0);
