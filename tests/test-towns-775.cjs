/* Lived in 7.75: a town's plots and what they hold (war-battle.js W.townPlan plots, dressTowns), a house's roof and its
   stacks as the battle has them (stacksOf), and a fire's smoke out of the pot as the battle's smoke aloft (aloft.ts
   chimney). Shape and direction, not numbers: the 2 km skirmish of seed 2, a window of a world (Dravcross). */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const battle=season=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:4,mapSize:2000,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,season};
 return new S(2);
};
const s=battle(6),O=s.objects,B=s.buildings;
const of=f=>O.filter(o=>o.fixture===f);
/* the buildings in 16 m cells, for "does this stand in one" */
const G=16,cells=new Map(),key=(i,j)=>i*4099+j;
B.forEach((b,bi)=>{for(let i=Math.floor((b.x-b.w/2)/G);i<=Math.floor((b.x+b.w/2)/G);i++)for(let j=Math.floor((b.y-b.d/2)/G);j<=Math.floor((b.y+b.d/2)/G);j++){const k=key(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(bi);}});
const inBuilding=o=>(cells.get(key(Math.floor(o.x/G),Math.floor(o.y/G)))||[]).some(bi=>{const b=B[bi];
 return Math.abs(o.x-b.x)<b.w/2-.2&&Math.abs(o.y-b.y)<b.d/2-.2;});
const segD=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l));return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y);};

test('A town\'s plots are fenced, walled and hedged, with sheds and woodpiles behind the houses, none of it in a house',()=>{
 const fence=of('fence'),wall=of('wall'),shed=of('shed'),pile=of('woodpile');
 assert(s.townLife&&s.townLife.fences>500,'hardly a plot dressed: '+JSON.stringify(s.townLife));
 assert(fence.length>1000&&wall.length>200,'fences '+fence.length+', walls '+wall.length+' (none on 7.74)');
 assert(shed.length>100&&pile.length>50,'sheds '+shed.length+', woodpiles '+pile.length);
 /* a shed's door faces its house */
 assert(shed.every(o=>'nsew'.includes(o.face)),'a shed facing nowhere');
 const inside=[...fence,...wall,...shed,...pile].filter(inBuilding);
 assert(inside.length===0,inside.length+' garden pieces stand inside a building, the first at '+(inside[0]&&inside[0].x.toFixed(1)+', '+inside[0].y.toFixed(1)));
});

test('Cars are parked at the kerb of a town\'s streets, along them, each with its engine block',()=>{
 const cars=of('car').filter(o=>o.carBody),kerbed=s.roads.filter(r=>r.pave>0);
 assert(cars.length>100,'hardly a car: '+cars.length);
 assert(of('engine').length>=cars.length,'a car without its engine block');
 let off=0,across=0;
 for(const c of cars){
  let best=Infinity,dir=null;
  for(const r of kerbed)for(let q=1;q<r.points.length;q++){const a=r.points[q-1],b=r.points[q],d=segD(c.x,c.y,a,b)-r.width/2;if(d<best){best=d;dir=[b[0]-a[0],b[1]-a[1]];}}
  if(best>.3)off++;
  else if(dir&&(Math.abs(dir[0])>Math.abs(dir[1]))!==(c.w>c.d))across++;
 }
 assert(off<=cars.length*.02,off+' of '+cars.length+' cars are not on a kerbed street');
 assert(across<=cars.length*.02,across+' cars stand across their street');
});

test('Every standing house has its roof and its stacks as the battle has them, the stacks over the ridge\'s height',()=>{
 const H=B.filter(b=>b.kind==='house'&&!b.ruined&&!b.roofless&&!(b.courtyards&&b.courtyards.length));
 assert(H.length>200,'hardly a house: '+H.length);
 const with_=H.filter(b=>b.chimneys&&b.chimneys.length);
 assert(with_.length>=H.length*.95,with_.length+' of '+H.length+' houses have their stacks');
 for(const b of with_){
  const r=b.look&&b.look.roof;
  assert(r&&(r.kind==='gable'||r.kind==='hip')&&r.pitch>=30&&r.pitch<=42,'house '+b.id+' roof '+JSON.stringify(r));
  assert(b.chimneys.length<=2,'house '+b.id+' has '+b.chimneys.length+' stacks');
  const g=s.heightAt(b.x,b.y),top=b.top||3;
  for(const c of b.chimneys){
   assert(Math.abs(c.x-b.x)<b.w/2&&Math.abs(c.y-b.y)<b.d/2,'house '+b.id+': a stack off its roof');
   /* the roof rises at least (its span / 2) tan 30 deg over the walls, less towards a hip's end; the pot 0.85 m more */
   assert(c.z-g>top+1.2,'house '+b.id+': a pot '+(c.z-g).toFixed(1)+' m up on walls '+top.toFixed(1)+' m high');
  }
 }
});

test('More fires are lit on a frost than on a summer\'s day, and their smoke leaves the pot upwards and goes downwind',()=>{
 const w=battle(1),lit=q=>q.aloft&&q.aloft.stacks?q.aloft.stacks.length:0;
 assert(lit(w)>3*Math.max(1,lit(s)),'fires lit: winter '+lit(w)+', summer '+lit(s));
 for(let i=0;i<150;i++)w.step(1/30);
 const A=w.aloft;let trails=0,down=0;const tops=[];
 for(const c of A.stacks){const tr=c.tr;if(!tr||!tr.puffs.length)continue;trails++;
  let mx=0,my=0,top=-Infinity;for(const p of tr.puffs){mx+=p.x-c.x;my+=p.y-c.y;top=Math.max(top,p.z);}
  tops.push(top-c.z);
  if(mx*tr.wx+my*tr.wy>0)down++;}
 assert(trails>A.stacks.length*.9,'only '+trails+' of '+A.stacks.length+' pots smoking after 5 s');
 /* (Breath 7.79) a plume bent over by this battle's breeze rises as Briggs's law gives, some 0.7 m in its first 10 m,
    and the wind's own downdrafts hold a few of them level: the most of them above the pot */
 tops.sort((a,b)=>a-b);
 assert(tops[tops.length>>1]>.3,'smoke above its pot: the middle plume\'s top '+tops[tops.length>>1].toFixed(2)+' m over it');
 assert(down>trails*.95,'smoke downwind of its pot in '+down+' of '+trails);
});
console.log(n+' passed');
