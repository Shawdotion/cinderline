/* Green 7.70: the open ground's field read at each reader's own size (sward.js fieldRow, gl-core.js OPEN_GLSL), the grass's
   colour worked out at its size in the world (gl-core.js swardTone), and a world's window keeping its meadows for the
   battle. Shape and direction, not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
const S=CinderSim.Simulation;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const raise=(size,seed)=>{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:4,mapSize:size,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,season:6};return new S(seed);};
const s=raise(2000,2),K=S.groundKinds,O=S.groundOpen(s);

test('The open ground is laid by its own field at every texel of the picture, not by a grid coarser than its patches',()=>{
 assert(O,'no open ground on a world\'s window');
 const W=2048,H=1536,P={w:W,h:H,data:new Uint8Array(W*H)};
 assert(S.groundPaint(s,P),'nothing painted');
 const [lo,hi,kl,km,kh]=O.bands,cell=Math.max(s.map.w/W,s.map.h/H),kindOf=v=>v>hi?kh:v<lo?kl:km;
 let r=12345,open=0,agree=0;const rnd=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296;
 const laid=(x,y)=>(s.grounds||[]).some(g=>g.poly&&x>=g.poly[0][0]&&x<=g.poly[1][0]&&y>=g.poly[0][1]&&y<=g.poly[2][1]);
 for(let k=0;k<20000;k++){const i=Math.floor(rnd()*W),j=Math.floor(rnd()*H),got=P.data[j*W+i];
  if(got!==kl&&got!==km&&got!==kh)continue;
  const x=(i+.5)*s.map.w/W,y=(j+.5)*s.map.h/H;
  /* a field laid by its use (a pasture, a mown field: sim.grounds) is its use's, not the open ground's field's */
  if(laid(x,y))continue;
  /* a house's strip of trodden earth, a road's track or a river's bank can be laid as one of the same kinds over it:
     count only the open, a few metres from all of those */
  if(s.buildings.some(b=>Math.abs(b.x-x)<b.w/2+4&&Math.abs(b.y-y)<b.d/2+4))continue;
  if(s.roads.some(rd=>rd.points.some((p,q)=>q>0&&(()=>{const a=rd.points[q-1],dx=p[0]-a[0],dy=p[1]-a[1],l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l));return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y)<(rd.width||4)/2+4;})())))continue;
  if((s.channels||[]).some(ch=>(ch.points||[]).some(p=>Math.hypot(p[0]-x,p[1]-y)<(ch.width||6)+30)))continue;
  open++;
  const want=kindOf(S.groundFieldAt(s,x,y,cell));
  if(got===want)agree++;}
 assert(open>6000,'hardly any open ground: '+open);
 assert(agree/open>.97,'the picture\'s open ground is not its field\'s: '+agree+' of '+open);
});

test('A patch finer than a reader\'s cell is its mean for that reader: the field is the same field, smoother',()=>{
 let fine=0,coarse=0,m=0,mc=0;const N=4000;
 for(let k=0;k<N;k++){const x=50+k*.437%1900,y=50+(k*7.31)%1900;const a=S.groundFieldAt(s,x,y,.05),b=S.groundFieldAt(s,x,y,4);
  m+=a;mc+=b;fine+=(a-.5)**2;coarse+=(b-.5)**2;}
 assert(Math.abs(m/N-mc/N)<.02,'the coarse reader\'s field is not the same field on the mean: '+(m/N).toFixed(3)+' and '+(mc/N).toFixed(3));
 assert(coarse<fine,'a reader with 4 m cells sees patches finer than its cells');
});

test('A world\'s window keeps its meadows for the battle: its corn did not take every blade away',()=>{
 assert(s.stands&&s.stands.length,'this window has no corn (the case this checks)');
 const G=s.swardGrid();let tall=0;for(let i=0;i<G.hgt.length;i++)if(G.hgt[i]>=20)tall++;
 assert(tall/G.hgt.length>.5,'the battle has grass 20 cm and taller on only '+(100*tall/G.hgt.length).toFixed(1)+'% of the window');
 /* and the corn's own ground is still the corn's */
 const st=s.stands[0],cx=(st.poly[0][0]+st.poly[2][0])/2,cy=(st.poly[0][1]+st.poly[2][1])/2;
 if(s.standAt&&s.standAt(cx,cy)){const i=Math.floor(cx/G.c),j=Math.floor(cy/G.c);assert.equal(G.hgt[j*G.w+i],0,'grass laid in the corn');}
});

test('It costs little: the battle\'s sward and the drawing\'s picture of the open ground on 2 km in under 1.5 s',()=>{
 s._sward=null;const t0=Date.now();s.swardGrid();
 const P={w:2048,h:1536,data:new Uint8Array(2048*1536)};S.groundPaint(s,P);
 const ms=Date.now()-t0;assert(ms<1500,ms+' ms');
});

test('The grass\'s colour is worked out where it is drawn: the shaders carry the field and the sward\'s tone',()=>{
 const src=fs.readFileSync(GAME+'/gl-core.js','utf8'),gl=fs.readFileSync(GAME+'/ground-life.js','utf8');
 /* the drawing's field is the battle's: the same four weights in the same order */
 for(const w of ['.4896','.2304','.1904','.0896'])assert(src.includes(w),'the shader\'s field has no weight '+w);
 assert(/\$\{OPEN_GLSL\}/.test(src)&&/\$\{SWARD_TONE_GLSL\}/.test(src),'the terrain does not take the field and the tone');
 assert(/C\.OPEN_GLSL/.test(gl)&&/swardTone\(root/.test(gl),'the blades do not take the field and the tone');
 /* and the picture's tint is one colour a kind, its patches the shader's */
 assert(!/n>\.62\?other:live/.test(gl),'the tint still lays its patches by a hard line');
});

test('The grass is leaves: under a centimetre across, several to a tuft, drawn out to 300 m',()=>{
 const src=fs.readFileSync(GAME+'/ground-life.js','utf8'),m=src.match(/const RINGS=(\[[\s\S]*?\]);/);
 assert(m,'no rings');const R=new Function('return '+m[1])();
 assert(R[R.length-1].R>=250,'the grass ends at '+R[R.length-1].R+' m');
 for(const r of R)assert(r.w<=.016,'a leaf '+(r.w*1000).toFixed(0)+' mm across');
 assert(R[0].blades>=6&&R[0].vb===15,'a near tuft is '+R[0].blades+' leaves of '+R[0].vb+' corners');
 assert(/head&&s>\.81/.test(src)&&/bool flower=/.test(src),'no seed heads or flowers');
});

test('Each field is used as fields are: some grazed short, the rest standing for hay, and the battle has it so',()=>{
 const P=(s.grounds||[]).filter(g=>g.use==='pasture');
 assert(P.length>=10,'only '+P.length+' pastures');
 const G=s.swardGrid();let inP=0,tallP=0,inM=0,tallM=0;
 const inside=(g,x,y)=>{const q=g.poly;return x>=q[0][0]&&x<=q[1][0]&&y>=q[0][1]&&y<=q[2][1];};
 for(let k=0;k<4000;k++){const x=20+(k*37.7)%1960,y=20+(k*91.3)%1960,i=Math.floor(x/G.c),j=Math.floor(y/G.c),h=G.hgt[j*G.w+i];if(!h)continue;
  if(P.some(g=>inside(g,x,y))){inP++;if(h>25)tallP++;}else{inM++;if(h>25)tallM++;}}
 assert(inP>100&&inM>100,'too few cells: '+inP+' '+inM);
 assert(tallP/inP<.3,'a pasture is not grazed: '+(100*tallP/inP).toFixed(0)+'% of it over 25 cm');
 assert(tallM/inM>tallP/inP*1.5,'the hay meadows are no longer than the pastures');
});

test('A hedge has its standards and a meadow its bushes, the battle\'s own trees and foliage',()=>{
 const hedges=s.objects.filter(o=>o.fixture==='hedge'),C=s.countryPlan||{};
 assert((C.standards||[]).length>200,'only '+(C.standards||[]).length+' standards planned');
 let near=0;for(const t of s.trees){if(hedges.some(o=>Math.abs(o.x-t.x)<o.w/2+3&&Math.abs(o.y-t.y)<o.d/2+3))near++;if(near>300)break;}
 assert(near>300,'only '+near+' trees stand by a hedge');
 assert(s.foliage.filter(f=>f.bush).length>1300,'hardly a bush: '+s.foliage.filter(f=>f.bush).length);
});
console.log(n+' passed');
