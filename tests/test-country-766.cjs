/* The country at scale 7.66: a skirmish of a kilometre and more is a window of a world of its own (country-scale.js), and
   the world's woods, fields, towns and roads are laid at their own scale (war-battle.js, country.js, trees.js). Shape and
   direction, not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,W=CinderWar;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const raise=(size,seed)=>{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:6,mapSize:size,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0};return new S(seed);};
const s=raise(2000,2),K=s.countryWorld,L=s.zones&&s.countryWorld&&W.mapOf({seed:K.seed,size:K.size});

test('A skirmish on two kilometres is a window of a world: square, its start lines at its sides, its objectives its places',()=>{
 assert.equal(s.compactLayout,'country');
 assert.equal(s.map.w,2000);assert.equal(s.map.h,2000);
 assert.deepEqual(s.bases,[14,1986]);
 assert(s.sectors.length>=3,'only '+s.sectors.length+' objectives');
 const towns=new Set(L.towns.map(t=>t.name.toUpperCase()));
 assert(s.sectors.some(x=>towns.has(x.name)),'no town of the world is fought for: '+s.sectors.map(x=>x.name).join(', '));
 assert(s.sectors.every(x=>!['NORTH','CENTER','SOUTH'].includes(x.name)),'the old plan\'s objectives');
 const men=s.units.filter(u=>u.alive);
 assert(men.every(u=>Math.abs(u.x-s.bases[u.team])<80),'a man is not on his start line');
});

test('Smaller ground is laid as it was: a district, not a window',()=>{
 const t=raise(360,2);
 assert.notEqual(t.compactLayout,'country');
 assert(t.districtGenerated,'no district on 360 m');
});

test('A wood is a wood: inside its squares nothing but wood, its trunks never nearer than the lattice allows',()=>{
 let z=null,s=null;
 for(const seed of [1,11,13]){s=raise(1000,seed);z=s.zones.find(z=>z.wood&&z.wood.ind.every(v=>v===1));if(z)break;}
 assert(z,'no square of wood with wood all round it');
 let inside=0,all=0;
 for(let y=z.y-45;y<=z.y+45;y+=5)for(let x=z.x-45;x<=z.x+45;x+=5){all++;if(S.inGrove(z,x,y))inside++;}
 assert.equal(inside,all,'a wood with holes in it: '+inside+' of '+all);
 const near=s.trees.filter(t=>Math.abs(t.x-z.x)<50&&Math.abs(t.y-z.y)<50);
 assert(near.length>200,'hardly a wood: '+near.length+' trees in its square');
 let least=Infinity;for(const a of near)for(const b of near)if(a!==b)least=Math.min(least,Math.hypot(a.x-b.x,a.y-b.y));
 assert(least>=1.85,'two trunks '+least.toFixed(2)+' m apart');
});

test('Fields are fields: their hedges run where the farms are cut, not along the world\'s hundred-metre squares',()=>{
 const hedges=s.objects.filter(o=>o.fixture==='hedge');
 assert(hedges.length>50,'hardly a hedge: '+hedges.length);
 const onGrid=hedges.filter(o=>{const wx=o.x+K.x0,wy=o.y+K.y0,dx=Math.abs(wx-Math.round(wx/100)*100),dy=Math.abs(wy-Math.round(wy/100)*100);return o.w>o.d?dy<.6:dx<.6;});
 assert(onGrid.length<hedges.length*.2,onGrid.length+' of '+hedges.length+' hedges stand on the squares\' lines');
});

test('A town is a place: its buildings have rooms, face their street, and none stands on a road',()=>{
 const bs=s.buildings.filter(b=>b.complex);
 assert(bs.length>100,'only '+bs.length+' planned buildings');
 assert(bs.filter(b=>b.rooms&&b.rooms.length>1).length>bs.length*.6,'most buildings are one room');
 const seg=(px,py,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l));return Math.hypot(a[0]+dx*t-px,a[1]+dy*t-py);};
 for(const b of bs)for(const r of s.roads)for(let i=0;i+1<r.points.length;i++)
  assert(seg(b.x,b.y,r.points[i],r.points[i+1])>Math.min(b.w,b.d)/2+(r.width||4)/2-.01,'a building stands on a road');
});

test('A street comes to a river and stops: none runs through the water (the war\'s Tevham, a river through its middle)',()=>{
 const war=W.newWar({seed:4046,size:'small',scale:'light'}),map=W.mapOf(war),t=map.towns.find(o=>o.name==='Tevham');
 assert(t,'no Tevham in this world');
 const e={id:'t',x:t.x,y:t.y,attacker:0,kind:'meeting',place:t.name,sides:[{units:[]},{units:[]}]},L=W.localeFor(war,e,{size:1000});
 assert(L.rivers.length&&L.lots.length>100,'Tevham has no river or no town');
 S.settings={mode:'skirmish',scenario:'none',compactLayout:'war',warLocale:L,mapSize:L.size,squads:1,timeOfDay:'day',weather:'CLEAR',lighting:'natural',
  biome:L.biome,environment:'barren',armour:'none',transport:'none',fireSupport:'none',obstacles:'none',fires:'off',trees:'seeded',power:'none',grid:'none',aftermath:false,drones:0};
 const w=new S(4046);let wet=0,dry=0;
 /* every road and street of the window: the world's roads cross on their bridges' decks, which are dry */
 for(const r of w.roads)for(let i=0;i+1<r.points.length;i++){const a=r.points[i],b=r.points[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;if(w.waterDepth(x,y)>.3)wet++;else dry++;}}
 assert(dry>500,'hardly a street');
 assert.equal(wet,0,wet+' points of street under water');
});

test('Roads bend as roads do, not in eighths of a circle',()=>{
 let worst=0;
 for(const r of s.roads.filter(r=>r.width>=5.5)){const p=r.points;
  for(let i=1;i+1<p.length;i++){const a=Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]),b=Math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0]);
   let d=Math.abs(b-a);if(d>Math.PI)d=2*Math.PI-d;worst=Math.max(worst,d*180/Math.PI);}}
 assert(worst>0&&worst<25,'a road turns '+worst.toFixed(1)+' degrees at one corner');
});

test('Twelve kilometres: the war ground lays the whole window\'s relief, more bumps than one call takes as arguments',()=>{
 /* the window of a 12 km skirmish, made as country-scale.js makes it. Its bumps grow with its area, and spread into one
    push they overflowed the stack (a call's arguments stop near 125,000) and the setup with it. A whole 12 km setup is
    not run here: as yet it needs more memory than Node's default heap. */
 const war=W.skirmishWorld(2,null),c=W.skirmishWindow(war,12000);
 const L=W.localeFor(war,{id:'skirmish',x:c.x,y:c.y,attacker:0,kind:'meeting',place:c.name||'the country',sides:[{units:[]},{units:[]}]},{size:12000});
 assert(L.relief.length>125000,'only '+L.relief.length+' bumps on 12 km, fewer than a call takes: this no longer checks it');
 const t=raise(360,2),n0=t.relief.length;
 S.compactLayouts.war.ground(t,{},{relief:L.relief,groves:[],roads:[],rivers:[],houses:[],structures:[],sectors:[],bases:[]});
 assert.equal(t.relief.length-n0,L.relief.length,'not every bump laid');
 const last=t.relief[t.relief.length-1],was=L.relief[L.relief.length-1];
 assert(t.relief[n0]!==L.relief[0]&&last.x===was.x&&last.y===was.y&&last.h===was.h,'the bumps are not laid as copies, in order');
});
console.log(n+' checks passed');
