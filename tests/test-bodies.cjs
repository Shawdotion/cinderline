/* Bodies (physique.js, S.bodySizeModel): every person a body of his own, and what it does.

   Shape and sources, never golden battles:
   - each population, drawn 4,000 times, has its source's mean and spread of stature and mass (ANSUR II, the WWII and
     1966 Army surveys, NCD-RisC's national means, NHANES 2015-2018), within a centimetre and a few kilograms;
   - the register's children follow the CDC charts, its adults NHANES, and the old are shorter; with the switch on it
     takes the same dice, so the town is the same town (ages, sexes, households, fitness) with NHANES bodies in it;
   - in a battle every man has his own record and the same man the same body on the next run; the tallest man's head
     box and eye sit higher than the shortest's, a heavier man is a larger target, and a big man bleeds a smaller share;
   - a heavy load costs a light man more (Pandolf) and his legs push less for it;
   - one of the infected keeps the body of the man it was;
   - off: the standard man everywhere, nothing drawn, every factor 1, the register as it was (the PROOF set shows the
     battles are the battles before, to the bit).
   About fifteen seconds. node tests/test-bodies.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation,BS=S.bodySizeModel;
const tests=[];const report={};
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
function lcg(seed){let s=seed>>>0||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function ms(a){const m=a.reduce((s,x)=>s+x,0)/a.length;return{mean:m,sd:Math.sqrt(a.reduce((s,x)=>s+(x-m)*(x-m),0)/a.length)};}
const r1=x=>Math.round(x*10)/10;

test('populations match their sources',()=>{
 /* [population, sex, age (null: the population's), stature cm mean and SD, mass kg mean and SD (null: not checked)] */
 const SRC=[
  ['us2012','M',27,175.6,6.9,85.5,14.2],['us2012','F',27,162.9,6.4,66.9,11.2],
  ['us1944','M',24,173.3,6.6,69.5,9.5],['us1966','M',22,174.5,6.6,71,9.5],
  ['northsea','M',28,180.5,7],['zarechye','M',22,176.5,6.6],['valleys','M',30,178,6.8],['basin','M',38,176,6.8],
  ['police','M',35,178,6.8],
  ['usCiv','M',null,175.3,null,90.6],['usCiv','F',null,161.3,null,77.5]
 ];
 const out={};
 for(const [pop,sex,age,hm,hs,mm,msd] of SRC){
  const r=lcg(0x5eed^pop.length*7919^(sex==='F'?77:0)),H=[],W=[];
  for(let i=0;i<4000;i++){const b=S.bodyDraw(pop,sex,age,r);H.push(b.stature*100);W.push(b.mass);
   assert(b.seg.hipH>.4*b.stature&&b.seg.hipH<.6*b.stature&&b.blood.volume>2&&b.blood.volume<13&&b.strength.grip>5,'a whole record ('+pop+')');}
  const h=ms(H),w=ms(W);
  out[pop+sex]={h:r1(h.mean),hsd:r1(h.sd),m:r1(w.mean),msd:r1(w.sd)};
  assert(Math.abs(h.mean-hm)<1.0,pop+' '+sex+' stature '+h.mean.toFixed(1)+' against '+hm);
  if(hs!=null)assert(Math.abs(h.sd-hs)<hs*.12,pop+' '+sex+' stature SD '+h.sd.toFixed(2)+' against '+hs);
  if(mm!=null)assert(Math.abs(w.mean-mm)<(pop==='usCiv'?4:2.5),pop+' '+sex+' mass '+w.mean.toFixed(1)+' against '+mm);
  if(msd!=null)assert(Math.abs(w.sd-msd)<msd*.2,pop+' '+sex+' mass SD '+w.sd.toFixed(1)+' against '+msd);
 }
 /* the Establishment is a man of any of the four */
 const r=lcg(9),seen=new Set();for(let i=0;i<200;i++)seen.add(S.bodyDraw('mixed','M',25,r).popLabel);
 assert(seen.size===4,'the mixed population draws from all four ('+seen.size+')');
 report.populations=out;
});

test('children follow the CDC charts, the old shrink',()=>{
 const at=(age,sex)=>{const H=[],W=[];const r=lcg(age*31+sex);for(let i=0;i<2000;i++){const g=()=>{const u=Math.max(1e-12,r()),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};const b=S.bodyTownDraw(age,sex,g(),g());H.push(b.stature*100);W.push(b.mass);}return{h:ms(H).mean,m:ms(W).mean};};
 const boy10=at(10,1),girl14=at(14,0),man30=at(30,1),man80=at(82,1),woman30=at(30,0),woman80=at(82,0),infant=at(0,1);
 assert(Math.abs(boy10.h-140.8)<1.2,'a boy of ten about 141 cm ('+r1(boy10.h)+')');
 assert(Math.abs(girl14.h-160.7)<1.5,'a girl of fourteen about 161 cm ('+r1(girl14.h)+')');
 assert(infant.h>60&&infant.h<75&&infant.m>5&&infant.m<11,'an infant ('+r1(infant.h)+' cm, '+r1(infant.m)+' kg)');
 assert(man30.h-man80.h>3&&man30.h-man80.h<8,'a man of eighty is shorter ('+r1(man30.h-man80.h)+' cm)');
 assert(woman30.h-woman80.h>woman30.h*0+4,'a woman of eighty shorter still ('+r1(woman30.h-woman80.h)+' cm)');
 assert(man30.m>84&&man30.m<95,'NHANES men about 90 kg ('+r1(man30.m)+')');
 report.growth={boy10:r1(boy10.h),girl14:r1(girl14.h),man30:r1(man30.h),man80:r1(man80.h),woman30:r1(woman30.h),woman80:r1(woman80.h)};
});

test('the register: the same town, with NHANES bodies',()=>{
 const make=on=>{const was=BS.on;BS.on=on;try{return S.townBuild({seed:7,population:3000});}finally{BS.on=was;}};
 const a=make(false),b=make(true),PA=a.reg.persons,PB=b.reg.persons;
 assert.equal(PA.n,PB.n,'as many people');
 for(const k of ['age','sex','hh','fit','role','skills','gun'])assert.deepEqual(Array.from(PA[k].subarray(0,PA.n)),Array.from(PB[k].subarray(0,PB.n)),'the same '+k);
 let diff=0;for(let i=0;i<PA.n;i++)if(PA.stature[i]!==PB.stature[i])diff++;
 assert(diff>PA.n*.9,'their bodies drawn anew ('+diff+')');
 const men=[],menM=[];for(let i=0;i<PB.n;i++)if(PB.age[i]>=20&&PB.sex[i]){men.push(PB.stature[i]*100);menM.push(PB.mass[i]);}
 const h=ms(men).mean,m=ms(menM).mean;
 assert(h>172&&h<178&&m>84&&m<96,'the town\'s men as NHANES has them ('+r1(h)+' cm, '+r1(m)+' kg)');
 /* a townsman's record is his row */
 report.register={men:{h:r1(h),m:r1(m)},changed:diff};
});

/* A Zombie Siege: soldiers and the infected, small and quick. */
function siege(seed,on,secs){
 const was=BS.on;BS.on=on;
 S.settings={mode:'survival',mapSize:180,environment:'winter'};
 const s=new S(seed);s.setAutoplay(true);
 for(let i=0;i<secs*30&&!s.result;i++)s.step(1/30);
 BS.on=was;return s;
}
const menOf=s=>s.units.filter(u=>!u.vehicle&&!u.zombie&&!u.editorRemoved);
const top=(s,u,region)=>{const b=s.bodyVolumes(u).filter(x=>x.region===region);return Math.max(...b.map(x=>x.z+x.h))-(s.heightAt?s.heightAt(u.x,u.y):0);};
const vol=(s,u)=>s.bodyVolumes(u).reduce((t,x)=>t+x.w*x.d*x.h,0);

test('in a battle: his own body, and what it does',()=>{
 const s=siege(3,true,2),men=menOf(s);
 const bodies=men.map(u=>s.bodyOf(u));
 assert(bodies.every(b=>!b.std),'every man has his own record');
 assert(ms(bodies.map(b=>b.stature*100)).sd>3,'and they differ');
 assert.equal(S.bodyOf(men[0],s),bodies[0],'S.bodyOf is the battle\'s record');
 const again=siege(3,true,2);
 assert.deepEqual(menOf(again).map(u=>again.bodyOf(u).stature),bodies.map(b=>b.stature),'the same men, the same bodies');
 /* the tallest and the shortest, standing */
 const byH=men.slice().sort((a,b)=>s.bodyOf(a).stature-s.bodyOf(b).stature),lo=byH[0],hi=byH[byH.length-1];
 for(const u of [lo,hi])s.postureNow(u,'stand');
 const dh=s.bodyOf(hi).stature-s.bodyOf(lo).stature;
 const headLo=top(s,lo,'brain'),headHi=top(s,hi,'brain');
 assert(headHi-headLo>dh*.8&&headHi-headLo<dh*1.2,'the tall man\'s head box sits higher by about the difference ('+r1((headHi-headLo)*100)+' cm for '+r1(dh*100)+')');
 const eyeLo=s.muzzleAt(lo).z-(s.heightAt?s.heightAt(lo.x,lo.y):0),eyeHi=s.muzzleAt(hi).z-(s.heightAt?s.heightAt(hi.x,hi.y):0);
 assert(eyeHi>eyeLo,'and his rifle with it');
 /* the heaviest and the lightest: the target and the blood */
 const byM=men.slice().sort((a,b)=>s.bodyOf(a).mass-s.bodyOf(b).mass),light=byM[0],heavy=byM[byM.length-1];
 for(const u of [light,heavy])s.postureNow(u,'stand');
 assert(vol(s,heavy)>vol(s,light),'a heavier man is a larger target');
 assert(s.bodyBloodK(heavy)<s.bodyBloodK(light),'and a wound is a smaller share of his blood');
 /* a heavy load costs a light man more */
 assert(S.bodyEffortRatio(60,34,1.4)>1.1&&S.bodyEffortRatio(100,34,1.4)<1,'Pandolf: 34 kg on 60 kg and on 100 kg');
 assert(S.bodyEffortRatio(60,34,1.4)>S.bodyEffortRatio(60,12,1.4),'the heavier the load, the more it costs him');
 const caps=u=>{u.weapon='MG';u._lcap=null;return s.locoCaps(u);};
 const cl=caps(light),ch=caps(heavy);
 assert(cl.load===ch.load&&cl.load/s.bodyOf(light).mass>ch.load/s.bodyOf(heavy).mass,'the same gun is a larger share of the light man');
 report.battle={men:men.length,tall:r1(s.bodyOf(hi).stature*100),short:r1(s.bodyOf(lo).stature*100),headGap:r1((headHi-headLo)*100),
  heavy:r1(s.bodyOf(heavy).mass),light:r1(s.bodyOf(light).mass),volume:[r1(vol(s,light)*1000)/1000,r1(vol(s,heavy)*1000)/1000],
  effort:[r1(S.bodyEffortRatio(60,34,1.4)*100)/100,r1(S.bodyEffortRatio(100,34,1.4)*100)/100]};
});

test('the infected keep the body they had',()=>{
 const s=siege(5,true,1),man=menOf(s).find(u=>u.alive);
 const b=s.bodyOf(man),z=s.zTurn(man);
 assert(z,'he turned');
 const zb=s.bodyOf(z);
 assert.equal(zb.stature,b.stature,'the same height');
 assert.equal(zb.mass,b.mass,'the same weight');
 if(s.zBody){const zz=s.zBody(z);assert(Math.abs(zz.mass-b.mass*(S.zbodyModel.mass[z.zombie]||75)/S.zbodyModel.mass.walker)<1e-9,'its balance is his mass');}
 report.infected={stature:r1(b.stature*100),mass:r1(b.mass),row:!!z.isRow};
});

test('off: the standard man, and nothing drawn',()=>{
 const before=JSON.stringify(BS.stats);
 const s=siege(3,false,2),men=menOf(s);
 BS.on=false;
 try{
  assert.equal(JSON.stringify(BS.stats),before,'no body drawn');
  for(const u of men.slice(0,6)){
   assert.equal(s.bodyOf(u),BS.standard,'the standard man');assert.equal(s.bodyK(u),1);
   assert.deepEqual(s.bodyBox(u),{z:1,w:1,d:1,head:1});
   assert.equal(s.bodyBloodK(u),1);assert.equal(s.bodyRecoilK(u),1);assert.equal(s.bodyEffortK(u),1);assert.equal(s.bodyCarryPace(u),1);
  }
  const u=men[0];s.postureNow(u,'stand');
  assert(Math.abs(top(s,u,'brain')-1.8)<1e-9,'his head box tops out at 1.8 m, as it did');
  assert.equal(S.bodyOf(u,s),BS.standard,'the API gives the standard man');
 }finally{BS.on=true;}
});

(async()=>{
 let n=0;
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(JSON.stringify({...report,stats:BS.stats}));
 console.log(n+' body checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
