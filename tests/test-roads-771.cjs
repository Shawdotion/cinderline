/* Roads that go somewhere 7.71: the world's roads as one network laid once (war-battle.js W.roadNet), a town's streets
   that end somewhere and are streets (W.townPlan, W.townStreetModel), the road as it is made (unmade in the country,
   kerbed in a town). Shape and direction, not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,W=CinderWar;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:4,mapSize:2000,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,season:6};
const s=new S(2),K=s.countryWorld,map=W.mapOf({seed:K.seed,size:K.size});
const R=s.roads,segD=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l));return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y);};
const nearRoad=(x,y,skip,pad)=>R.some((r,ri)=>ri!==skip&&r.points.some((p,q)=>q>0&&segD(x,y,r.points[q-1],p)<(r.width||4)/2+pad));

test('The world\'s roads are one network: a road shared by two of the war\'s is laid once, and they meet at a point',()=>{
 const N=W.roadNet(map);
 assert(N.shared>0,'this world\'s roads share no stretch (the case this checks)');
 /* sampled every 4 m: another road running alongside within its width (not where two pieces of one join) */
 let samp=0,beside=0;
 R.forEach((r,ri)=>{for(let q=1;q<r.points.length;q++){const a=r.points[q-1],b=r.points[q],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.round(L/4));
  for(let k=0;k<m;k++){const x=a[0]+(b[0]-a[0])*(k+.5)/m,y=a[1]+(b[1]-a[1])*(k+.5)/m;if(x<0||y<0||x>s.map.w||y>s.map.h)continue;samp++;
   const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;
   /* (The ring 7.89: a motorway's slip roads run beside it by design, and this window now holds part of a city's ring with
      its junctions; the network laid once is the world's roads, not a motorway's slips) */
   const mw=x=>x.cls==='motorway'||!!x.slip;
   if(R.some((o,oi)=>{if(oi===ri)return false;if(mw(r)&&mw(o))return false;const e0=o.points[0],e1=o.points[o.points.length-1];if(Math.min(Math.hypot(x-e0[0],y-e0[1]),Math.hypot(x-e1[0],y-e1[1]))<12)return false;
    return o.points.some((p,j)=>{if(!j)return false;const c=o.points[j-1],vx=p[0]-c[0],vy=p[1]-c[1],vl=Math.hypot(vx,vy)||1;return Math.abs(ux*vx+uy*vy)/vl>.9&&segD(x,y,c,p)<(r.width+o.width)/2+3;});}))beside++;}}});
 assert(samp>3000,'hardly any road');
 assert(beside/samp<.003,(100*beside/samp).toFixed(2)+'% of the roads run beside another (0.8% on 7.70)');
});

test('A made road ends where it meets another, at the map\'s edge, or goes on as a track: none stops in the grass',()=>{
 let ends=0,dead=0;
 R.forEach((r,ri)=>{if(r.track)return;for(const e of [r.points[0],r.points[r.points.length-1]]){
  if(e[0]<30||e[1]<30||e[0]>s.map.w-30||e[1]>s.map.h-30)continue;ends++;if(!nearRoad(e[0],e[1],ri,2.5))dead++;}});
 assert(ends>40,'hardly a road end: '+ends);
 assert(dead<=5,dead+' made roads stop in the grass (38 on 7.70)');
 assert(R.filter(r=>r.track).length>10,'no tracks into the fields');
});

test('A town\'s streets are streets, kerbed with their pavements; the country\'s minor roads and a village\'s are unmade',()=>{
 const kerbed=R.filter(r=>r.pave>0&&r.kerb),dirt=R.filter(r=>r.surface==='dirt');
 assert(kerbed.length>15,'only '+kerbed.length+' kerbed streets');
 assert(dirt.length>0||R.every(r=>r.width>=7||r.pave>0||r.track||r.slip||r.cls==='motorway'),'no unmade road');
 /* no ditch along a kerbed street (battlefield.js drainsOn reads pave and kerb) */
 assert(kerbed.every(r=>r.pave>=2),'a street with a pavement under 2 m');
});

test('A road that comes to another ends on it, its last stretch turned to meet it square',()=>{
 const N=W.roadNet(map);let tees=0,square=0;
 for(const w of N.ways){if(!w.tee)continue;
  for(const end of [0,1]){const L=end?w.line.slice().reverse():w.line,p=L[0];
   /* its way off the road, some 8 m along it (a vertex or two in, where Douglas and Peucker may have dropped the first) */
   let q=L[L.length-1],run=0;for(let j=1;j<L.length;j++){const d=Math.hypot(L[j][0]-L[j-1][0],L[j][1]-L[j-1][1]);if(run+d>=8){const f=(8-run)/d;q=[L[j-1][0]+(L[j][0]-L[j-1][0])*f,L[j-1][1]+(L[j][1]-L[j-1][1])*f];break;}run+=d;}
   /* the road it meets: one that goes on through the meeting (the meeting not at either of its ends) */
   const other=N.ways.find(o=>o!==w&&Math.hypot(o.line[0][0]-p[0],o.line[0][1]-p[1])>3&&Math.hypot(o.line[o.line.length-1][0]-p[0],o.line[o.line.length-1][1]-p[1])>3&&o.line.some((u,j)=>j>0&&segD(p[0],p[1],o.line[j-1],u)<.5));if(!other)continue;tees++;
   let best=null;for(let j=1;j<other.line.length;j++){const d=segD(p[0],p[1],other.line[j-1],other.line[j]);if(!best||d<best.d)best={d,a:other.line[j-1],b:other.line[j]};}
   const vx=best.b[0]-best.a[0],vy=best.b[1]-best.a[1],wx=q[0]-p[0],wy=q[1]-p[1],cs=Math.abs(vx*wx+vy*wy)/(Math.hypot(vx,vy)*Math.hypot(wx,wy)||1);
   if(cs<Math.cos(55*Math.PI/180))square++;}}
 assert(tees>0,'no road meets another in this world');
 assert(square===tees,square+' of '+tees+' meet the road they come to within 35 degrees of square');
});

test('The roads\' bridges stand on the roads the window lays',()=>{
 const bs=(s.bridges||[]).length?s.bridges:[].concat(...(s.rivers||[]).map(rv=>rv.bridges||[]));
 const L=W.localeFor({seed:K.seed,size:K.size,towns:map.towns.map(t=>({id:t.id,damage:0})),bridges:map.bridges.map(b=>({id:b.id,hp:100,maxHp:100})),units:[],structures:[],people:{},weather:{kind:'CLEAR'},time:720},
  {id:'t',x:K.x0+1000,y:K.y0+1000,attacker:0,kind:'meeting',place:'x',sides:[{units:[]},{units:[]}]},{size:2000});
 /* the roads' bridges (a railway's carries the war's railway, which a window does not lay yet) */
 const all=[].concat(...L.rivers.map(rv=>rv.bridges)).filter(b=>!b.rail);
 assert(all.length>0,'no bridge in the window');
 for(const b of all){const on=L.roads.some(r=>r.points.some((p,q)=>q>0&&segD(b.x,b.y,[r.points[q-1].x,r.points[q-1].y],[p.x,p.y])<r.width));
  assert(on,'a bridge at '+b.x+','+b.y+' stands on no road');}
});
console.log(n+' passed');
