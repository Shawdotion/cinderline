/* Stage 2 (Z1a, Z2) — zcrowd, the infected's bodies in a crowd: the twin (z-core.js) over zrow/1 (z-schema.js), and the
   Rust core (rust/zcrowd, wasm/zcrowd.wasm) that must be its twin to the bit.

   STAGE2-PLAN §10's core checks. Z2's, small: the manifest against the twin, the kernel fuzz core against twin, the
   Jacobi variant split by ranges, a hand-over twin to core and back (the plan's sizes are harness/twin-proof.cjs's and
   harness/core-proof.cjs's; the stale check and the crate's lint are test-hybrid-stale.cjs's and -lint's). Here: the
   row's contract and Z's sections; determinism (two twins from one state, bit for bit after every phase, over the
   kernel fuzz's 200 states of 30 steps) and no NaN; taking over in the middle of a step; growth by re-layout giving the
   same state; the invariants of every phase (nobody stepped or pushed into a wall, unit headings, contacts listed and
   counted, the squares, the movers and the groans against a count by hand); the men pushed back by mass share; the
   drift; density slowing the rows and packing them at a door; the twin's arithmetic (HYBRID §5.4). Shape and
   direction, no timing. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation,CW=globalThis.CinderWasm,D=globalThis.CinderDMath;
const Zs=globalThis.CinderZSchema,ZC=globalThis.CinderZCore;
const {ci,ki,pi,FLAG}=Zs;
const tests=[];let n=0;
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}

/* a store of the fuzz's seed, on its own buffer */
function state(seed,capsOver){
 const st=ZC.fuzz(seed);const caps=Object.assign({},st.caps,capsOver||{});
 const L=Zs.layout(caps),buf=new ArrayBuffer(L.bytes),v=CW.views(buf,0,L);
 st.init(v,L);
 return{L,buf,v,tw:ZC.twin(v,L),steps:st.steps,caps};
}
const PH=Zs.PHASES.map(p=>p.name);
const call=(T,ph)=>ph==='begin'?T.tw.begin(1/30):T.tw[ph]();
function nanIn(v,L){
 for(const c of L.cols){
  if(c.type!=='f64'&&c.type!=='f32')continue;
  const s=L.sections[c.sec],a=v[c.name];let m=a.length;
  if(s.count>=0){const x=v.ctrl[s.count];m=Math.min(a.length,(x>0?Math.floor(x):0)*c.w);}
  for(let i=0;i<m;i++)if(a[i]!==a[i])return c.name+'['+i+']';
 }
 return null;
}
const blockedAt=(v,X,Y)=>{const w=v.ctrl[ci.w],h=v.ctrl[ci.h];if(!(X>=0&&Y>=0&&X<w&&Y<h))return true;const rgw=v.ctrl[ci.rgw],rgh=v.ctrl[ci.rgh],cx=Math.floor(X/.5),cy=Math.floor(Y/.5);if(cx>=rgw||cy>=rgh)return true;return v.blk[cy*rgw+cx]!==0;};

test('The row is HYBRID Appendix A.2\'s zrow/1; Z\'s own sections beside it; zcrowd registered, the core stepping once it has passed the fuzz',()=>{
 assert.equal(Zs.rowBytes(),159,'159 bytes a row');
 assert.equal(Zs.REV,1);assert.equal(Zs.PREFIX,'zc_');
 assert.equal(Zs.HASH,CW.fnv(Zs.SCHEMA),'the schema hash is the text\'s FNV-1a');
 const sch=Zs.schema,sec=n=>sch.sections.find(s=>s.name===n);
 assert.equal(sec('rowsx').count,ci.n,'the rows\' extras are counted with the rows');
 for(const p of ['ras','sq','grn'])assert.equal(sec(p).count,ci.zero,p+' is passed by (counted by the zero)');
 assert.equal(sec('tab').count,-1,'the tables are a fixed block');
 const L=Zs.layout(Zs.derive({rows:100,men:10,ras:400,sq:17,grn:16}));
 assert.equal(L.caps.rowsx,100,'as many extras as rows');assert(L.caps.contacts>=160,'16 contacts a man');
 assert.deepEqual(PH,['begin','step','index16','movers','groans'],'the phases (HYBRID §3.4\'s zc_ names)');
 for(const c of Zs.COVERAGE)assert(ki[c]!=null,'coverage counter '+c);
 /* every write set names columns of the layout */
 for(const p of Zs.PHASES)for(const w of p.writes)assert(L.at[w],p.name+' writes '+w);
 assert(S.cores.names().includes('zcrowd'),'zcrowd is registered');
 const E=S.cores.get('zcrowd',{caps:{rows:64,men:4,ras:16,sq:2,grn:1}});
 const want=process.env.CINDERLINE_CORES==='js'?'js':'wasm';
 assert.equal(E.kind,want,'the core steps once it has loaded and passed the kernel fuzz (the setting auto): '+E.why);
 for(const name of PH)assert.equal(typeof E[name],'function','the engine has the phase '+name);
});

test('Determinism: 200 states of 30 steps, two twins from one state, bit for bit after every phase; no NaN; every branch run',()=>{
 const moved=new Set();let rows=0,contacts=0;
 for(let s=0;s<200;s++){
  const seed=20261017+s,A=state(seed),B=state(seed);
  assert(CW.sameBytes(new Uint8Array(A.buf),new Uint8Array(B.buf)),'one seed, one state');
  const c0=Zs.COVERAGE.map(c=>A.v.count[ki[c]]);
  for(let k=0;k<30;k++)for(const ph of PH){
   call(A,ph);call(B,ph);
   if(!CW.sameBytes(new Uint8Array(A.buf),new Uint8Array(B.buf))){const d=CW.firstDifference(A.v,B.v,A.L);assert.fail('state '+seed+' step '+k+' '+ph+': '+JSON.stringify(d));}
   const nn=nanIn(A.v,A.L);if(nn)assert.fail('NaN in '+nn+' after '+ph+' (state '+seed+', step '+k+')');
  }
  Zs.COVERAGE.forEach((c,i)=>{if(A.v.count[ki[c]]!==c0[i])moved.add(c);});
  rows+=A.v.ctrl[ci.n];contacts+=A.v.count[ki.manContact];
 }
 const left=Zs.COVERAGE.filter(c=>!moved.has(c));
 console.log('  200 states, '+rows+' rows, '+contacts+' man-row contacts; branches not run: '+(left.join(', ')||'none'));
 assert.deepEqual(left,[],'every coverage counter moved');
});

test('Taking over in the middle of a step: a fresh twin\'s scratch over the same store goes on to the same bytes',()=>{
 for(let s=0;s<30;s++){
  const seed=7000+s,A=state(seed),B=state(seed);
  for(let k=0;k<4;k++){
   for(const ph of PH){
    call(A,ph);
    /* B: the same phase on a twin made afresh over its views now, its scratch remade from the step's own record */
    const T2=ZC.twin(B.v,B.L);if(ph!=='begin')T2.scratch();
    ph==='begin'?T2.begin(1/30):T2[ph]();
    assert(CW.sameBytes(new Uint8Array(A.buf),new Uint8Array(B.buf)),'state '+seed+' step '+k+' '+ph);
   }
  }
 }
});

test('Growth by re-layout: the same state laid out three times as large steps to the same digest',()=>{
 for(let s=0;s<20;s++){
  const seed=9100+s,st=ZC.fuzz(seed);
  const caps=Object.assign({},st.caps,{contacts:16*st.caps.men});
  const A=state(seed,caps);
  const big=Object.assign({},caps,{rows:caps.rows*3,men:caps.men*3,contacts:caps.contacts*3});
  const L2=Zs.layout(big),buf2=new ArrayBuffer(L2.bytes),v2=CW.views(buf2,0,L2);
  CW.copyStore(A.v,A.L,v2,L2);
  const B={L:L2,buf:buf2,v:v2,tw:ZC.twin(v2,L2)};
  for(let k=0;k<30;k++)for(const ph of PH){call(A,ph);call(B,ph);}
  assert.equal(CW.digest(A.v,A.L),CW.digest(B.v,B.L),'state '+seed+': the digest is the layout\'s business only');
  assert.equal(A.v.count[ki.room],0,'room 0 with 16 contacts a man');
 }
});

test('Every phase keeps its invariants: walls, headings, contacts, the squares, the movers and the groans',()=>{
 let checked=0,listed=0,trunc=0,pinnedHeld=0;
 for(let s=0;s<60;s++){
  const T=state(31000+s),v=T.v;
  for(let k=0;k<20;k++){
   const n=v.ctrl[ci.n],m=v.ctrl[ci.m];
   const startBlocked=[],held=[];
   for(let i=0;i<n;i++){startBlocked.push(blockedAt(v,v.x[i],v.y[i]));held.push((v.flag[i]&(FLAG.HELD|FLAG.HOLDING))?[v.x[i],v.y[i],v.vx[i],v.vy[i]]:null);}
   call(T,'begin');call(T,'step');
   for(let i=0;i<n;i++){
    const f=v.flag[i];if(!(f&FLAG.ON))continue;
    if(!startBlocked[i])assert(!blockedAt(v,v.x[i],v.y[i]),'row '+i+' stepped or pushed into a wall');
    if(held[i]){assert.deepEqual([v.x[i],v.y[i],v.vx[i],v.vy[i]],held[i],'a held row is not driven nor pushed');pinnedHeld++;}
    const hl=Math.hypot(v.hx[i],v.hy[i]);assert(Math.abs(hl-1)<1e-6||hl===0||!(Math.hypot(v.vx[i],v.vy[i])>.1),'heading of row '+i+' is a unit vector: '+hl);
   }
   /* contacts: listed in row order (the Jacobi variant's in the men's), each a real touch with a unit normal, counted
      on the man */
   const nct=v.ctrl[ci.nct],per=new Array(m).fill(0),jac=v.param[pi.jacobi]>0;
   for(let q=0;q<nct;q++){
    const r=v.crow[q],j=v.cman[q];per[j]++;listed++;
    assert(r<n&&j<m,'a contact names a row and a man');
    assert(Math.abs(Math.hypot(v.cnx[q],v.cny[q])-1)<1e-6,'a unit normal');
    assert(v.cov[q]>0,'an overlap');
    if(q)assert(jac?v.cman[q]>=v.cman[q-1]:v.crow[q]>=v.crow[q-1],jac?'in the men\'s order':'in row order');
   }
   if(v.count[ki.room]===0)for(let j=0;j<m;j++)assert.equal(v.mcnt[j],per[j],'mcnt is the man\'s listed contacts');
   else{trunc++;for(let j=0;j<m;j++)assert(v.mcnt[j]>=per[j],'a full list is truncated; mcnt stays exact');}
   /* the squares: every row on the map once, in its square, in row order */
   call(T,'index16');
   const gw=v.ctrl[ci.gw16],gh=v.ctrl[ci.gh16],w=v.ctrl[ci.w],h=v.ctrl[ci.h],seen=new Uint8Array(n);
   for(let sq=0;sq<gw*gh;sq++)for(let p=v.sqs[sq];p<v.sqs[sq+1];p++){
    const i=v.sqo[p];assert(!seen[i],'once');seen[i]=1;
    const sx=Math.min(gw-1,Math.floor(Math.max(0,Math.min(w,v.x[i]))/16)),sy=Math.min(gh-1,Math.floor(Math.max(0,Math.min(h,v.y[i]))/16));
    assert.equal(sy*gw+sx,sq,'in its square');if(p>v.sqs[sq])assert(v.sqo[p-1]<i,'row order within a square');
   }
   for(let i=0;i<n;i++)assert.equal(!!seen[i],!!(v.flag[i]&FLAG.ON),'every row on the map, and only those');
   /* the movers, by hand */
   call(T,'movers');
   for(let i=0;i<n;i++){
    if(!(v.flag[i]&FLAG.DUE))continue;
    let c=0,hx=0,hy=0,e=0;const r=v.mvr[i];
    for(const p of [...Array(v.sqs[gw*gh]).keys()]){const j=v.sqo[p];
     if(j===i||!(v.flag[j]&FLAG.ON)||(v.flag[j]&FLAG.DEAD)||v.mode[j]===0||v.mode[j]===3)continue;
     if(v.vx[j]*v.vx[j]+v.vy[j]*v.vy[j]<.16)continue;if((v.x[j]-v.x[i])**2+(v.y[j]-v.y[i])**2>r*r)continue;
     c++;hx+=v.hx[j];hy+=v.hy[j];e+=v.mEsrc[j];}
    assert.equal(v.mn[i],c,'movers counted');
    assert(Math.abs(v.mhx[i]-Math.fround(hx))<1e-4&&Math.abs(v.mhy[i]-Math.fround(hy))<1e-4,'their heading sum');
    if(c)assert(Math.abs(v.mE[i]-e/c)<1e-5,'their mean excitation');
    checked++;
   }
   /* the groans: every moving, roused row in one square, squares in the order they first filled */
   call(T,'groans');
   let tot=0;const sqSeen=new Set();
   for(let g=0;g<v.ctrl[ci.ngq];g++){tot+=v.gn[g];assert(!sqSeen.has(v.gq[g]),'a square once');sqSeen.add(v.gq[g]);}
   let want=0;for(let i=0;i<n;i++){const f=v.flag[i];if((f&FLAG.ON)&&!(f&FLAG.DEAD)&&v.mode[i]!==0&&v.mode[i]!==3&&v.vx[i]*v.vx[i]+v.vy[i]*v.vy[i]>=.16)want++;}
   assert.equal(tot,want,'every moving, roused row groans in one square');
  }
 }
 console.log('  movers checked '+checked+', contacts listed '+listed+', truncated lists '+trunc+', held rows still '+pinnedHeld);
 assert(trunc>0,'the fuzz ran a full list');
});

/* ---- two rows and a man, by hand ------------------------------------------------------------------------------------ */
function yard(W,H,rows,men){
 const mc=Zs.mapCaps(W,H,.5,16),L=Zs.layout(Zs.derive({rows:Math.max(rows,1),men:Math.max(men,1),ras:mc.ras,sq:mc.sq,grn:mc.grn}));
 const buf=new ArrayBuffer(L.bytes),v=CW.views(buf,0,L);
 ZC.params(v,{});ZC.tables(v,{gamma:1.913,jam:9});ZC.mapCtrl(v,W,H,.5);
 v.ctrl[ci.n]=rows;v.ctrl[ci.m]=men;
 for(let i=0;i<rows;i++){v.zid[i]=i;v.partner[i]=-1;v.pid[i]=-1;v.rad[i]=.2;v.mass[i]=70;v.vmax[i]=1.4;v.hx[i]=1;v.mvr[i]=12;v.mode[i]=1;v.flag[i]=FLAG.ON;}
 for(let j=0;j<men;j++){v.mr[j]=.3;v.mm[j]=105;v.mid[j]=j;}
 return{L,buf,v,tw:ZC.twin(v,L)};
}
test('A man is pushed back by his share of the mass; a pinned row or a wall gives him all of it',()=>{
 const one=(mm,ma,flag,wall)=>{
  const Y=yard(20,20,1,1),v=Y.v;
  /* the man at 9.6 m, the row 0.3 m east of him in the raster's cell [9.5, 10); a wall, if any, from 10 m east */
  v.mx[0]=9.6;v.my[0]=10;v.mm[0]=mm;v.x[0]=9.9;v.y[0]=10;v.mass[0]=ma;v.flag[0]=FLAG.ON|(flag||0);
  if(wall){const rgw=v.ctrl[ci.rgw];for(let cy=0;cy<v.ctrl[ci.rgh];cy++)for(let cx=20;cx<rgw;cx++)v.blk[cy*rgw+cx]=1;}
  Y.tw.begin(1/30);Y.tw.step();
  return{man:-v.mdx[0],row:v.x[0]-9.9,o:v.cov[0],n:v.ctrl[ci.nct],mcnt:v.mcnt[0]};
 };
 const a=one(105,70),o=.5-.3;
 assert.equal(a.n,1);assert.equal(a.mcnt,1);assert(Math.abs(a.o-o)<1e-6,'the overlap before the push');
 assert(Math.abs(a.man-a.o*70/175)<1e-6,'he takes m_row/(m_man+m_row) of it: '+a.man);
 assert(Math.abs(a.row-a.o*105/175)<1e-6,'the row the rest: '+a.row);
 const heavy=one(160,70);assert(heavy.man<a.man,'a heavier man is pushed less');
 const brute=one(105,140);assert(brute.man>a.man,'a heavier body pushes more');
 const held=one(105,70,FLAG.HELD);assert(Math.abs(held.man-held.o)<1e-6&&held.row===0,'a held row is pinned: he takes it all');
 const walled=one(105,70,0,true);assert(Math.abs(walled.man-walled.o)<1e-6&&walled.row===0,'against a wall the row cannot give: he takes it all');
});

test('A row walks straight at its point with no drift, wanders across it with drift, and eases off within reach of it',()=>{
 const go=(drift,tx)=>{
  const Y=yard(200,40,1,0),v=Y.v;v.x[0]=10;v.y[0]=20;v.tx[0]=tx;v.ty[0]=20;v.drift[0]=drift;v.flag[0]=FLAG.ON|FLAG.DESIRE|FLAG.AWAKE;v.zid[0]=17;
  let maxOff=0;for(let k=0;k<90;k++){v.ctrl[ci.t]=k/30;Y.tw.begin(1/30);Y.tw.step();maxOff=Math.max(maxOff,Math.abs(v.y[0]-20));}
  return{off:maxOff,x:v.x[0],v:Math.hypot(v.vx[0],v.vy[0])};
 };
 const straight=go(0,190),wander=go(1,190);
 assert(straight.off<1e-9,'no drift: on the line ('+straight.off+')');
 assert(wander.off>.05,'drift 1: off the line ('+wander.off.toFixed(3)+' m)');
 assert(straight.v>1.3&&straight.v<=1.4+1e-6,'at its free speed on open ground ('+straight.v.toFixed(3)+')');
 const near=go(0,10.5);
 assert(near.v<.1&&Math.abs(near.x-10.5)<.1,'at its point it stands ('+near.v.toFixed(3)+' m/s, '+near.x.toFixed(2)+')');
});

test('Density slows them (Weidmann\'s direction); a door packs them past 5.4 /m², no tighter than the bodies allow',()=>{
 /* a brick wall with a 1.2 m door, 300 pressing through it toward a point beyond */
 const W=60,H=40,N=300,Y=yard(W,H,N,0),v=Y.v,rgw=v.ctrl[ci.rgw],rgh=v.ctrl[ci.rgh];
 let s=11;const r=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 for(let cy=0;cy<rgh;cy++)for(let cx=0;cx<rgw;cx++){const X=(cx+.5)*.5,Yc=(cy+.5)*.5;if(X<2||Yc<2||X>W-2||Yc>H-2||(X>29.75&&X<30.55&&!(Yc>19.65&&Yc<20.35)))v.blk[cy*rgw+cx]=1;}
 for(let i=0;i<N;i++){v.x[i]=5+r()*22;v.y[i]=4+r()*32;v.tx[i]=45;v.ty[i]=20;v.vmax[i]=1.2+r()*.5;v.mass[i]=55+r()*45;v.rad[i]=Math.min(.26,Math.max(.17,.2*Math.sqrt(v.mass[i]/75)));v.drift[i]=.7;v.flag[i]=FLAG.ON|FLAG.DESIRE|FLAG.AWAKE;}
 let peak1=0,peak9=0;
 for(let k=0;k<600;k++){v.ctrl[ci.t]=k/30;Y.tw.begin(1/30);Y.tw.step();
  if(k%30===29){const g=new Map();for(let i=0;i<N;i++){if(Math.abs(v.x[i]-30)>4||Math.abs(v.y[i]-20)>4)continue;const key=Math.floor(v.x[i])+','+Math.floor(v.y[i]);g.set(key,(g.get(key)||0)+1);}
   for(const [key,c] of g){peak1=Math.max(peak1,c);const [x,y]=key.split(',').map(Number);let t=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)t+=g.get((x+dx)+','+(y+dy))||0;peak9=Math.max(peak9,t/9);}}}
 /* speed against the density round each */
 const g=new Map();for(let i=0;i<N;i++){const key=Math.floor(v.x[i])+','+Math.floor(v.y[i]);g.set(key,(g.get(key)||0)+1);}
 const lo=[],hi=[];for(let i=0;i<N;i++){const cx=Math.floor(v.x[i]),cy=Math.floor(v.y[i]);let t=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)t+=g.get((cx+dx)+','+(cy+dy))||0;const sp=Math.hypot(v.vx[i],v.vy[i]);if(t/9<1)lo.push(sp);else if(t/9>=4)hi.push(sp);}
 const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
 let through=0;for(let i=0;i<N;i++)if(v.x[i]>30.6)through++;
 console.log('  door: peak '+peak1+' /m² (busiest square metre), '+peak9.toFixed(2)+' /m² over 9 m²; speed '+mean(lo).toFixed(2)+' m/s under 1 /m², '+mean(hi).toFixed(2)+' at 4 and over; '+through+' through in 20 s');
 assert(lo.length>5&&hi.length>5,'both densities present');
 assert(mean(hi)<.5*mean(lo),'the packed move at under half the speed of the free');
 assert(peak1>5.4,'at the door they pack past Weidmann\'s jam for willing walkers');
 const geo=.9069/(Math.PI*.17*.17);
 assert(peak9<=geo,'and over 9 m² no tighter than hex-packed bodies of the smallest disc ('+geo.toFixed(1)+')');
 assert(through>10,'they come through the door');
 /* overlap left in a pack of 2,000 pressing on a point (two passes) */
 const N2=2000,W2=100,P=yard(W2,W2,N2,0),u=P.v,rg=u.ctrl[ci.rgw];
 for(let cy=0;cy<u.ctrl[ci.rgh];cy++)for(let cx=0;cx<rg;cx++){const X=(cx+.5)*.5,Yc=(cy+.5)*.5;if(X<2||Yc<2||X>W2-2||Yc>W2-2)u.blk[cy*rg+cx]=1;}
 for(let i=0;i<N2;i++){const a=r()*2*Math.PI,d=Math.sqrt(r())*Math.sqrt(N2/2);u.x[i]=50+Math.cos(a)*d;u.y[i]=50+Math.sin(a)*d;u.tx[i]=50;u.ty[i]=50;u.mass[i]=55+r()*45;u.rad[i]=Math.min(.26,Math.max(.17,.2*Math.sqrt(u.mass[i]/75)));u.drift[i]=.7;u.flag[i]=FLAG.ON|FLAG.DESIRE|FLAG.AWAKE;}
 for(let k=0;k<300;k++){u.ctrl[ci.t]=k/30;P.tw.begin(1/30);P.tw.step();}
 const ov=[];const cells=new Map();for(let i=0;i<N2;i++){const key=Math.floor(u.x[i])+','+Math.floor(u.y[i]);(cells.get(key)||cells.set(key,[]).get(key)).push(i);}
 for(let i=0;i<N2;i++){const cx=Math.floor(u.x[i]),cy=Math.floor(u.y[i]);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)for(const j of cells.get((cx+dx)+','+(cy+dy))||[])if(j>i){const o=u.rad[i]+u.rad[j]-Math.hypot(u.x[i]-u.x[j],u.y[i]-u.y[j]);if(o>0)ov.push(o);}}
 ov.sort((a,b)=>a-b);const p99=ov[Math.floor(.99*ov.length)]||0,mx=ov[ov.length-1]||0;
 console.log('  pack of 2,000: '+ov.length+' touching pairs, overlap p99 '+(p99*100).toFixed(1)+' cm, at most '+(mx*100).toFixed(1)+' cm');
 assert(p99<.06,'the 99th percentile within the band (two passes)');assert(mx<.1,'none deeper than 10 cm');
 let inWall=0;for(let i=0;i<N2;i++)if(blockedAt(u,u.x[i],u.y[i]))inWall++;assert.equal(inWall,0,'none in a wall');
});

test('The twin\'s arithmetic is the core\'s (HYBRID §5.4): no transcendental, no float truncation by |0, nothing random',()=>{
 const src=fs.readFileSync(base+'z-core.js','utf8');
 const a=src.indexOf('function twin('),b=src.indexOf('return{begin,step,index16,movers,groans,scratch};');
 assert(a>0&&b>a,'the twin\'s body found');
 const body=src.slice(a,b).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'');
 const bad=body.match(/Math\.(exp|log|log10|log2|pow|sin|cos|tan|asin|acos|atan|atan2|hypot|cbrt|random|round|sinh|cosh|tanh|expm1|log1p)\b|\bD\.\w+\(|(?<!\|)\|\s*0(?![.\dx])|(?<!>)>>\s*0(?![.\dx])|\bnew\s+(Array|Map|Set)\b/g);
 assert.equal(bad,null,'found in the twin: '+bad);
 /* >>>0 only on an integer hash (Math.imul's low 32 bits), never on a float */
 for(const m of body.matchAll(/>>>\s*0/g))assert(/Math\.imul\([^;]*\)\s*$/.test(body.slice(Math.max(0,m.index-60),m.index)),'>>>0 on an integer only: '+body.slice(m.index-60,m.index+4));
 const used=new Set((body.match(/Math\.\w+/g)||[]));
 for(const m of used)assert(['Math.floor','Math.sqrt','Math.imul','Math.max','Math.min','Math.abs','Math.trunc','Math.ceil'].includes(m),'Math use allowed: '+m);
 /* the phases allocate nothing: every typed array is made when the twin is made */
 const phases=body.slice(body.indexOf('function scratch('));
 assert(!/new\s+\w*Array\(/.test(phases),'no allocation in a phase');
});

/* ---- Z2: the Rust core (rust/zcrowd, wasm/zcrowd.wasm) against its twin ------------------------------------------------
   The plan's size (200 states of 30 steps) is harness/twin-proof.cjs's, and battles core against twin are
   harness/core-proof.cjs's; here the same checks small, so the file stays a few seconds. */
const stepE=E=>{E.begin(1/30);E.step();E.index16();E.movers();E.groans();};
/* the core on a fuzz state, through an engine of the fuzz's own layout */
function coreState(seed,over){
 const st=ZC.fuzz(seed);
 const E=S.cores.get('zcrowd',{caps:st.caps,derive:false,kind:'wasm',sampleEvery:0});
 assert.equal(E.kind,'wasm','the core loads: '+E.why);
 st.init(E.views(),E.L);if(over)over(E.views());
 return E;
}
test('Z2: the core is its twin\'s: the manifest\'s schema hash and version, and the kernel fuzz (60 states of 10 steps) bit for bit, no NaN',()=>{
 const m=JSON.parse(fs.readFileSync(base+'wasm/zcrowd.json','utf8'));
 assert.equal(m.schemaHash>>>0,Zs.HASH,'the schema hash');assert.equal(m.version,Zs.REV,'the version');assert.equal(m.prefix,'zc_');
 const r=S.cores.fuzz('zcrowd',{states:60,steps:10,nan:true,seed:5150});
 assert(r.ok,'the fuzz: '+r.why);
 console.log('  '+r.states+' states in '+r.ms+' ms; coverage not moved: '+(r.coverage.left.join(', ')||'none'));
 assert.deepEqual(r.coverage.left,[],'every branch run on both halves');
});
test('Z2: the Jacobi variant gives the same bits however the rows\' gather is split (1, 2 or 4 ranges), on the twin and on the core',()=>{
 let pairs=0;
 for(const seed of [61,62,63]){
  const set=(v,k)=>{v.param[pi.jacobi]=3;v.param[pi.jsplit]=k;v.param[pi.omega]=1.5;};
  const T=[1,2,4].map(k=>{const A=state(seed);set(A.v,k);for(let i=0;i<10;i++)for(const ph of PH)call(A,ph);A.v.param[pi.jsplit]=1;return A;});
  pairs+=T[0].v.count[ki.rowContact];
  for(const k of [1,2])assert(CW.sameBytes(new Uint8Array(T[0].buf),new Uint8Array(T[k].buf)),'state '+seed+': the twin in '+[1,2,4][k]+' ranges');
  const E=coreState(seed,v=>set(v,4));for(let i=0;i<10;i++)stepE(E);E.views().param[pi.jsplit]=1;
  assert(CW.sameBytes(new Uint8Array(T[0].buf),E.stateBytes()),'state '+seed+': the core in 4 ranges is the twin in one');
 }
 assert(pairs>0,'contacts met ('+pairs+')');
});
test('Z2: a store handed from twin to core at step 10 and back at 20 steps to the twin-throughout bytes',()=>{
 for(const seed of [71,72,73]){
  const A=state(seed);for(let i=0;i<30;i++)for(const ph of PH)call(A,ph);
  const st=ZC.fuzz(seed),E=S.cores.get('zcrowd',{caps:st.caps,derive:false,kind:'js',sampleEvery:0});
  st.init(E.views(),E.L);
  for(let i=0;i<30;i++){
   if(i===10)assert(E.handOver('wasm'),'to the core');
   if(i===20)assert(E.handOver('js'),'back to the twin');
   assert.equal(E.kind,i>=10&&i<20?'wasm':'js');
   stepE(E);
  }
  assert(CW.sameBytes(new Uint8Array(A.buf),E.stateBytes()),'state '+seed);
 }
});

(async()=>{
 for(const [name,f] of tests){const t0=Date.now();await f();console.log('PASS '+name+' ('+((Date.now()-t0)/1000).toFixed(1)+' s)');n++;}
 console.log(n+' Stage 2 core (zcrowd) checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
