/* Carried out 7.3.3: shapes and directions. A hostage who goes down in the file being led out leaves it, the rest are
   still taken out, and a man of the assault carries him to the casualty point, where the team formed up; that point is
   outside the house.
   node tests/test-carry-733.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
function match(spec,seed){const set=S.strongholdSettings(spec);set.stronghold.seed=seed;S.settings=JSON.parse(JSON.stringify(set));const s=new S(seed);s.setAutoplay(true);return s;}
const outside=(b,p)=>Math.abs(p.x-b.x)>b.w/2||Math.abs(p.y-b.y)>b.d/2;

test('the assault\'s casualty point is where the team formed up, outside the house',()=>{
 const s=match({assault:'swat',holders:'gang'},21),M=s.stronghold,b=s.buildings[M.b];
 s.step(1/30);
 const c=s.collectionPoint(0,{x:b.x,y:b.y});
 assert.ok(c&&M.ccp&&Math.hypot(c.x-M.ccp.x,c.y-M.ccp.y)<.01,'the casualty point is the team\'s: '+JSON.stringify(c)+' against '+JSON.stringify(M.ccp));
 assert.ok(outside(b,c),'it is outside the house');
});

test('a hostage who goes down in the file is carried out, and the rest still come out',()=>{
 /* (Using it 7.233) the first of three seeds whose assault clears the way out: the carry is what is tested, and whether a
    given seed's assault wins turns on fractions of a second (seed 21 is lost since 7.233; over 24 seeds 19 clear, 21 before) */
 let s=null,M=null;
 for(const seed of [21,22,23]){s=match({assault:'swat',holders:'gang'},seed);M=s.stronghold;
  for(let i=0;i<30*240&&!s.result&&M.wayOutAt==null;i++)s.step(1/30);if(M.wayOutAt!=null)break;}
 assert.ok(M.wayOutAt!=null,'the way out was cleared');
 for(let i=0;i<30*2;i++)s.step(1/30);
 const X=M.hostages.map(id=>s.units[id]);
 const h=X.find(x=>!x.dead&&!x.hostage.out&&x.hostage.state==='FOLLOW');
 assert.ok(h,'a hostage is being led out');
 s.incapacitate(h,false,'down in the file');
 let carriedBy=null;
 for(let i=0;i<30*150&&!(X.every(x=>x.dead||x.hostage.out));i++){s.step(1/30);if(h.draggedBy!=null)carriedBy=h.draggedBy;}
 assert.ok(carriedBy!=null&&M.assault.includes(carriedBy),'a man of the assault carried him');
 assert.ok(h.dead||h.hostage.out&&h.hostage.carried,'he was carried out (or died on the way)');
 assert.ok(X.filter(x=>x!==h).every(x=>x.dead||x.hostage.out),'the others came out');
});

let failed=0;
for(const [n,f] of tests){try{f();console.log('ok  ',n);}catch(e){failed++;console.log('FAIL',n,'\n     ',e.message);}}
console.log(failed?failed+' of '+tests.length+' failed':'all '+tests.length+' passed');
process.exit(failed?1:0);
