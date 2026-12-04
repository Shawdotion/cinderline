/* Breaking trail 7.82: a man walks in the snow and the snow keeps where he walked (trail.ts); last year's grass stands out
   of thin snow (sward.js). Shape and direction, not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
for(const f of ['atlas-time.js','atlas-place.js'])require('../game/'+f);
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,TR=S.trailModel,ST=S.stalkModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const f1=AP.placeFight('coalition','federation',1,{});
const raise=(day,on=true)=>{TR.on=on;ST.on=on;try{const rec=AP.record(f1.where,T.t(2026,12,day,14,30,2),null,'probe');
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,armour:'full',transport:'full',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec,biome:'winter'};
 const s=new S(1);s.swardGrid();return s;}finally{TR.on=true;ST.on=true;}};
/* Gluboino on 28 December 2026: 29 cm after the winter's windiest spell */
const glub=raise(28);
/* an open stretch of snow 40 m long, 25 cm and more all the way */
function openLine(s){
 for(let y=300;y<1700;y+=7)for(let x=300;x<1700;x+=11){let ok=true;
  for(let t=0;t<=40&&ok;t++)if(!(s.snowAt(x+t,y)>.25)||s.blocked(x+t,y,.4)||s.blocked(x+t,y+1.5,.4)||s.blocked(x+t,y-1.5,.4))ok=false;
  if(ok)return{x,y};}
 return null;}
const L=openLine(glub);
/* each man walks the line on his own legs (locomotion.js moveMan), one after the other: his speed over its middle 30 m */
function walk(s,u,on){
 TR.on=on;try{
  u.x=L.x-2;u.y=L.y;u.path=[{x:L.x+42,y:L.y}];u.pace='walk';u.slotPace='walk';u.posture='stand';u.fatigue=0;u._snowEta=undefined;u._vx=0;u._vy=0;
  let t0=0,t1=0;const dt=1/30;
  for(let k=0;k<30*150&&u.path.length;k++){s.time+=dt;s.tick++;s.moveMan(u,dt);if(!t0&&u.x>=L.x+5)t0=s.time;if(!t1&&u.x>=L.x+35)t1=s.time;}
  return 30/(t1-t0);
 }finally{TR.on=true;}}

test('The man in front breaks the trail: slower than on bare ground, and the men behind him faster in his prints',()=>{
 assert(L,'no open line of snow on Gluboino');
 const men=glub.units.filter(u=>u.alive&&!u.vehicle&&u.team===0).slice(0,4);
 for(const v of glub.units)if(!men.includes(v)){v.x=5;v.y=5;}
 const bare=walk(glub,men[3],false),first=walk(glub,men[0],true),second=walk(glub,men[1],true),third=walk(glub,men[2],true);
 assert(first<.6*bare,'breaking 25 cm and more of snow he walks at '+first.toFixed(2)+' m/s, on bare ground '+bare.toFixed(2));
 assert(second>1.5*first&&third>1.5*first,'in his prints the next men are no faster: '+second.toFixed(2)+', '+third.toFixed(2)+' against '+first.toFixed(2));
 assert(second<bare&&third<bare,'in the trail they go as fast as on bare ground: '+second.toFixed(2)+', '+third.toFixed(2)+' against '+bare.toFixed(2));
});

test('The snow keeps where he walked: the prints in the battle\'s record of pressed ground, as deep as the snow lets them',()=>{
 /* no deeper than 0.7 of the snow, nor than Bekker's plate sinks under the heaviest of them (his body and his kit) */
 const Wk=Math.max(...glub.units.filter(u=>u._snowFeet).map(u=>u._lcap.mass))*9.81/1000,zMost=S.chassisGround.footSink(glub,0,0,Wk,TR.sole[0],TR.sole[1],9,0).z;
 let cells=0,deep=0,over=0;
 for(let x=L.x;x<L.x+40;x+=.25)for(let dy=-.5;dy<=.5;dy+=.25){const z=glub.rutAt(x,L.y+dy);if(!(z>0))continue;cells++;
  /* a sole writes three cells a third of its length apart at what its middle pressed: the deepest snow within a quarter metre */
  /* (Real mountains 7.271) the deepest snow where that middle can have been: anywhere in the cell (a quarter metre
     square) or a third of a sole on along his way. It had been read at a quarter metre on the axes alone, which a lee
     drift on steep ground, its depth changing 10 cm in a quarter metre, outran. */
  const c=S.chassisGround.rut.c,i0=Math.floor(x/c)*c,j0=Math.floor((L.y+dy)/c)*c,h=TR.sole[1]/3;
  let D=0;for(let ex=-h;ex<=c+h+1e-9;ex+=.05)for(let ey=0;ey<=c+1e-9;ey+=.05)D=Math.max(D,glub.snowAt(i0+ex,j0+ey));
  if(z>.1)deep++;if(z>Math.min(.7*D,zMost)+.01)over++;}
 assert(cells>80,'too few prints along his way: '+cells);
 assert(deep/cells>.5,'the prints are shallow in deep snow: '+deep+' of '+cells+' over 10 cm');
 assert(over===0,over+' prints deeper than the snow lets a foot go');
 assert(glub.trodAt(L.x+20,L.y)>.1,'the route search\'s metre squares do not know the trail');
});

test('A step\'s cost is Pandolf\'s terrain factor for snow by what it pressed (Richmond 2019), and a pace keeps its power',()=>{
 assert(Math.abs(TR.etaOf(0)-1.2604)<1e-9,'a packed trail is not 1.26');
 assert(Math.abs(TR.etaOf(16)-5.0484)<1e-3,'16 cm pressed is not 5.05: '+TR.etaOf(16));
 assert(TR.etaOf(28)>3*TR.etaOf(5),'the deep step is not much dearer than the shallow one');
 assert(Math.abs(TR.paceIn(4,1.5,24,0)-.5)<1e-9,'at a walk on the level the pace is not 1 / sqrt(eta)');
 const up=TR.paceIn(4,1.5,24,8);assert(up<.5,'up a grade the snow does not slow him more: '+up.toFixed(3));
 assert(TR.paceIn(4,3,24,0)>0&&TR.paceIn(4,3,24,0)<1,'a run in the snow is not slowed');
});

test('A wheel sinks by the snow where it is: deeper in a drift than on a crust',()=>{
 const CH=S.chassisModel,F=glub.snow;let lee=null,crust=null;
 for(let y=200;y<1800&&!(lee&&crust);y+=13)for(let x=200;x<1800;x+=17){const d=glub.snowAt(x,y);if(glub.blocked(x,y,1)||glub.onRoad&&glub.onRoad(x,y))continue;
  if(!lee&&d>.45)lee={x,y,d};if(!crust&&d<.2&&d>.05)crust={x,y,d};if(lee&&crust)break;}
 assert(lee&&crust,'no drift and crust found');
 const a=CH.soilGrip(glub,lee.x,lee.y,5000,.3,.2),b=CH.soilGrip(glub,crust.x,crust.y,5000,.3,.2);
 assert(a.sink>b.sink+.03,'a wheel sinks '+a.sink.toFixed(3)+' m in '+lee.d.toFixed(2)+' m of drift and '+b.sink.toFixed(3)+' in '+crust.d.toFixed(2)+' of crust');
});

test('Last year\'s grass stands out of thin snow: more on the crusts, none in the deep lees, none switched off',()=>{
 const G=glub.swardGrid();let thin=0,ts=0,deep=0,ds=0;
 for(let j=0;j<G.h;j+=3)for(let i=0;i<G.w;i+=3){const q=j*G.w+i;if(G.kind[q]!==16)continue;const D=glub.snowAt((i+.5)*G.c,(j+.5)*G.c);
  if(D<.2){thin++;if(G.hgt[q]>0)ts++;}else if(D>.32){deep++;if(G.hgt[q]>0)ds++;}}
 assert(thin>1000&&ts/thin>.25,'few stalks out of thin snow: '+ts+' of '+thin);
 assert(deep>1000&&ds===0,ds+' of '+deep+' cells deeper than any stem have stalks');
 const off=raise(18,false),Go=off.swardGrid();let any=0;for(let q=0;q<Go.hgt.length;q++)if(Go.kind[q]===16&&Go.hgt[q])any++;
 assert(any===0,'switched off, '+any+' snow cells have grass');
 assert(!off.rutAt||off.rutAt(L.x+20,L.y)===0,'switched off, something was pressed');
});
console.log(n+' passed');
