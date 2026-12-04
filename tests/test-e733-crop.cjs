/* Edition 7.33, the crop: the country's maize and sunflowers are the battle's stands (stands.js), as the wheat is, and no
   longer foliage of their own (country.js countryCrops). Shape and direction, not golden numbers. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation,W=CinderWar;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const belts=seed=>{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',mode:'skirmish',
 squads:4,scenario:'none',compactLayout:'',mapSize:180,armour:'none',transport:'none',fireSupport:'none',fires:'off',country:'TREE BELTS',biome:'summer'};return new S(seed);};
const s=belts(3);
const tall=t=>t.kind==='maize'||t.kind==='sunflower';

test('The maize and sunflowers are stands of the battle, grown to its date; no foliage crop is left',()=>{
 const st=(s.stands||[]).filter(tall);
 assert(st.length>=1,'no tall crop in a summer TREE BELTS battle');
 assert(!(s.foliage||[]).some(f=>f.crop),'a crop is still foliage');
 for(const t of st){const want=S.standCropAt(t.kind,s.season);assert.equal(t.height,want.h,'not the date\'s height');assert(t.rows!=null,'no rows');}
 assert(s.standDiscs.some(d=>tall(d)),'nothing to draw');
});

test('By the date: none in May, knee-high in June, over a man in August, gone once cut',()=>{
 const h=(k,m,d)=>S.standCropAt(k,{month:m,day:d||15}).h;
 assert(h('maize',5)<.3&&h('maize',6)<1.2&&h('maize',8)>1.9&&h('maize',10,20)<.3);
 assert(h('sunflower',5)<.3&&h('sunflower',7)>1.6&&h('sunflower',9,20)<.3);
});

const t=s.stands.find(tall),B=t.bbox,cx=(B.x0+B.x1)/2,cy=(B.y0+B.y1)/2,along=[Math.cos(t.rows),Math.sin(t.rows)],across=[-along[1],along[0]];
const look=(ax,ay,bx,by)=>s.foliageSee({x:ax,y:ay,posture:'stand'},{x:bx,y:by,posture:'crouch'});

test('A man in the maize is hidden by its leaf, and is seen further down a row than across the rows',()=>{
 const inField=look(cx,cy,cx+across[0]*6,cy+across[1]*6),downRow=look(cx,cy,cx+along[0]*6,cy+along[1]*6);
 assert(inField<.2,'six metres across the rows he is still seen: '+inField.toFixed(3));
 assert(downRow>inField*2,'down a row he is no easier to see: '+downRow.toFixed(3)+' vs '+inField.toFixed(3));
 /* from outside the field, the further in the harder */
 const from={x:B.x0-10,y:cy};assert(look(from.x,from.y,B.x0+8,cy)<look(from.x,from.y,B.x0+1.5,cy),'deeper is not harder to see');
});

test('He goes slower through it, slowest across the rows; the route pays for it',()=>{
 const a=s.standDrag(cx,cy,along[0],along[1]),c=s.standDrag(cx,cy,across[0],across[1]),m=s.standDrag(cx,cy);
 assert(c<a&&a<1&&c<m&&m<a,'drag along '+a+' across '+c+' mean '+m);
 assert.equal(s.standDrag(B.x0-20,cy,1,0),1,'drag outside the field');
 assert(s.standNoise({x:cx,y:cy,path:[{x:cx+1,y:cy}],pace:'walk'})>40,'pushing through is silent');
});

test('A track through a field is a hole in the stand: no drag and no leaf there',()=>{
 let hole=null;
 for(const u of s.stands.filter(tall))for(let y=u.bbox.y0+1;y<u.bbox.y1&&!hole;y+=1)for(let x=u.bbox.x0+1;x<u.bbox.x1&&!hole;x+=1)if(s._standExclude(x,y))hole={x,y};
 if(!hole){console.log('  (no hole in this battle\'s fields)');return;}
 assert.equal(s.standAt(hole.x,hole.y),null);
 assert.equal(s.standDrag(hole.x,hole.y,1,0),1);
});

test('Through The War\'s windows the same field is the same stand',()=>{
 const war=W.newWar({seed:4046,size:'small',scale:'light'});for(let m=0;m<60*12;m++)W.step(war,1);
 const map=W.mapOf(war);
 let at=null;for(let i=0;i<map.gw*map.gh&&!at;i++){const j=(i*7919)%(map.gw*map.gh),x=j%map.gw,y=Math.floor(j/map.gw);if(x<6||y<6||x>map.gw-8||y>map.gh-8)continue;
  let k=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(map.cover[j+dy*map.gw+dx]===W.COVER.FARM)k++;if(k>=7)at={x:x*map.cell+50,y:y*map.cell+50};}
 assert(at,'no farmland');
 const win=(cx,cy)=>{const e={id:'window',x:cx,y:cy,attacker:1,kind:'visit',place:'',minutes:0,sides:[{units:[]},{units:[]}]};
  const L=W.localeFor(war,e,{size:320});L.visit={unit:null,team:0,name:'',text:''};L.biome='summer';
  S.settings={mode:'skirmish',scenario:'none',compactLayout:'war',warLocale:L,mapSize:L.size,squads:1,timeOfDay:'day',weather:'CLEAR',lighting:'natural',biome:'summer',environment:'barren',
   armour:'none',transport:'none',fireSupport:'none',obstacles:'none',fires:'off',trees:'seeded',power:'none',grid:'none',aftermath:false,warVisit:{unit:null,team:0,seed:war.seed}};
  return{s:new S(7),L};};
 const A=win(at.x,at.y),Bw=win(at.x+60,at.y+40);
 const sa=(A.s.stands||[]).filter(tall),sb=(Bw.s.stands||[]).filter(tall);
 if(!sa.length){console.log('  (no field in standing crop on this day: '+(A.s.season&&A.s.season.label)+')');return;}
 assert(!(A.s.foliage||[]).some(f=>f.crop),'a crop is still foliage');
 console.log("  war windows: "+sa.length+" and "+sb.length+" fields, "+(A.s.season&&A.s.season.label));
 const both=sa.filter(a=>sb.some(b=>b.id===a.id));assert(both.length>=1,'no field seen through both windows');
 for(const a of both){const b=sb.find(q=>q.id===a.id);assert.equal(a.kind,b.kind);assert(Math.abs(a.poly[0][0]+A.L.x0-b.poly[0][0]-Bw.L.x0)<1e-6,'the field moved');}
});
console.log(n+' passed');
