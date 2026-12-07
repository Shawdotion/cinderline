/* The grid 7.303: shapes and directions. The power network laid as one is built (power-grid.ts): lines along the streets
   and roads, never the field tracks; transformers placed at their load's centre and rated by it; the primary from the
   feed to each transformer, the secondary from each to its houses; a fault cleared by the nearest protection above it;
   and the hardware the drawing and the battle's other readers share: each pole's role and stays, each span's conductors
   where they hang (d = L^2 / 8C) and how far the wind swings them; and a line brought down, what its pieces draw where
   they lie, who above them sees it, and the field it puts across a man.
   node tests/test-grid-7303.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const battle=(size,seed,extra)=>{S.settings={aiProfile:'tactical',timeOfDay:'night',weather:'CLEAR',lighting:'natural',environment:'summer',squads:2,mapSize:size,
 armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,...(extra||{})};const s=new S(seed);s.step(1/20);return s;};
const live=(s,ids)=>ids.filter(id=>s.power.nodes[id].live).length;
const housesOf=(s,pred)=>s.power.nodes.filter(n=>n.kind==='service'&&pred(n)).map(n=>n.id);

test('a 1000 m country window: few transformers, each a standard size over what it carries; every house on one; no line on a field track',()=>{
 const s=battle(1000,6),P=s.power,L=P.layout,G=S.gridModel;
 assert.ok(P.mvOrder&&L,'laid as built');
 assert.ok(L.tx>=3&&L.tx<=40,'transformers: '+L.tx);
 for(const t of P.tx){assert.ok(G.sizes.includes(t.kva),'a standard size: '+t.kva);assert.ok(t.kva>=t.kw/G.pf||t.kva===G.sizes[G.sizes.length-1],'rated over its load: '+t.kw+' kW in '+t.kva+' kVA');}
 assert.equal(L.unserved,0,'a house out of reach of every street');
 const tracks=s.roads.filter(r=>r.track);
 const segD=(x,y,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],l2=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/l2));return Math.hypot(x-a[0]-vx*t,y-a[1]-vy*t);};
 const onTrack=p=>{let best=Infinity,isT=false;for(const r of s.roads)for(let i=0;i+1<r.points.length;i++){const d=segD(p.x,p.y,r.points[i],r.points[i+1])-(r.width||4)/2;if(d<best){best=d;isT=!!r.track;}}return isT;};
 if(tracks.length)assert.equal(P.nodes.filter(n=>n.kind==='pole'&&onTrack(n)).length,0,'poles along the field tracks');
 assert.ok(P.tx.every(t=>t.live),'every transformer fed at night, intact');
});

test('a transformer at its load\'s centre: no low-voltage circuit carries most of a district alone',()=>{
 const s=battle(300,4242,{grid:'intact'}),P=s.power;
 const per=P.circuits.map(c=>{const ids=new Set(s.gridBelow(P.nodes[c.head],'lv').map(n=>n.id));return P.nodes.filter(n=>n.kind==='service'&&ids.has(n.up)).length;});
 const all=per.reduce((a,b)=>a+b,0);
 assert.ok(per.length>=3,'circuits: '+per.join('/'));
 assert.ok(Math.max(...per)<=all*.6,'one circuit carries '+Math.max(...per)+' of '+all);
});

test('a fault is cleared by the nearest protection above it',()=>{
 const s=battle(1000,6,{grid:'intact'}),P=s.power;
 /* a street's line down: its circuit's fuse, and nobody else's */
 const c=P.circuits.find(c=>s.gridBelow(P.nodes[c.head],'lv').length>3),below=s.gridBelow(P.nodes[c.head],'lv'),ids=new Set(below.map(n=>n.id));
 const mine=housesOf(s,n=>ids.has(n.up)),others=housesOf(s,n=>!ids.has(n.up));
 const before=live(s,others);
 s.powerFault(below[2].id,'test',true,'lv');s.energise();
 assert.equal(live(s,mine),0,'the street stays lit');
 assert.equal(live(s,others),before,'another street went dark');
 assert.equal(s.power.trips,0,'the feeder tripped for a street');
 /* a transformer lost: everything down its circuits, and the feeder recloses */
 const t=P.tx.find(x=>x.live&&x!==P.tx[c.tx]),tp=P.nodes[t.pole],fed=housesOf(s,n=>s.gridTxOf(n)===t);
 s.killTransformer(tp,'test');s.energise();
 for(let i=0;i<150;i++)s.step(1/30);
 assert.equal(live(s,fed),0,'houses on the lost transformer lit');
 assert.ok(live(s,housesOf(s,n=>s.gridTxOf(n)!==t&&!ids.has(n.up)))>0,'the rest of the feeder dark after the reclose');
 assert.ok(t.fuse,'its drop-out fuses hang open');
});

test('the hardware: roles and stays; three phases and a bundle; the sag d = L^2/8C; the wind swings them, the still air not',()=>{
 const s=battle(1000,6),P=s.power,HW=S.gridHardware;
 const poles=P.nodes.filter(n=>n.kind==='pole');
 assert.ok(poles.every(p=>p.role&&p.top>0&&p.d0>p.d1),'a pole without its role or taper');
 const ends=poles.filter(p=>p.role==='end');
 assert.ok(ends.length&&ends.filter(p=>p.stays.length).length>=ends.length*.7,'ends held against their pull: '+ends.filter(p=>p.stays.length).length+' of '+ends.length);
 const mv=P.spans.find(x=>x.c==='mv'&&!x.underground&&P.nodes[x.a].kind==='pole'),lv=P.spans.find(x=>x.c==='lv'&&!x.underground);
 const wm=s.gridWires(mv),wl=s.gridWires(lv);
 assert.equal(wm.n,3,'the primary\'s phases');assert.equal(wl.n,1,'the bundle');
 assert.ok(Math.abs(wm.sag-wm.L*wm.L/(8*HW.wire.mv.C))<1e-9,'the sag is L^2/8C');
 const mid=s.gridWireAt(mv,0,.5,[0,0,0]),e0=wm.ends;
 assert.ok(Math.abs((e0[2]+e0[5])/2-mid[2]-wm.sag)<1e-9,'the middle hangs the sag below its ends\' line');
 assert.equal(Math.abs(s.gridSwing(mv,{x:0,y:0})),0,'swung in still air');
 const sq={x:wm.lx*15,y:wm.ly*15},sw=s.gridSwing(mv,sq);
 assert.ok(sw>.1&&sw<.6,'15 m/s square to the line swings it '+sw.toFixed(3)+' rad');
 assert.ok(Math.abs(s.gridSwing(mv,{x:-wm.ly*15,y:wm.lx*15}))<1e-9,'a wind along the line swings it');
 const t=P.tx.find(x=>x.mount==='platform'),p=t&&P.nodes[t.pole];
 if(p)assert.ok(p.twin&&Math.hypot(p.twin[0]-p.x,p.twin[1]-p.y)>2,'a big transformer on a deck between two poles');
});

test('a line on the ground: what it draws by what it lies on says who above it sees it; live, it puts its field across a man',()=>{
 const D=S.gridDown;
 /* summer rain: a span over the wet meadow draws more than the feeder's earth-fault element, which clears it */
 const w=battle(600,4,{weather:'RAIN',timeOfDay:'day',grid:'intact'}),P=w.power,N=P.nodes;
 const meadow=(sp)=>{const a=N[sp.a],b=N[sp.b];if(sp.c!=='mv'||sp.underground||!a||!b||a.kind!=='pole'||b.kind!=='pole'||!a.mvLive)return false;const f=w.footingAt(a.x*.75+b.x*.25,a.y*.75+b.y*.25);return f.ground==='meadow'||f.ground==='grass';};
 const sp=P.spans.find(meadow);assert.ok(sp,'no span over the meadow');
 const a=N[sp.a],b=N[sp.b],grass=w.gridFaultAmps(a.x*.8+b.x*.2,a.y*.8+b.y*.2,a.x*.6+b.x*.4,a.y*.6+b.y*.4);
 const road=P.spans.map(q=>[N[q.a],N[q.b]]).map(([p,q])=>p&&q?w.footingAt(p.x,p.y).ground==='hard'?p:null:null).find(Boolean);
 if(road){const dry=battle(600,4,{weather:'CLEAR',timeOfDay:'day',grid:'intact'}),onRoad=dry.gridFaultAmps(road.x,road.y,road.x+.5,road.y);
  assert.ok(onRoad.I<.5,'a dry road draws '+onRoad.I.toFixed(2)+' A');}
 w.blast({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:0,blastScale:.3,owner:-1});
 assert.ok(sp.down&&sp.down.length,'the burst brought down no pieces');
 assert.ok(sp.downI>=D.ef,'wet meadow draws '+(sp.downI||0).toFixed(1)+' A, '+grass.I.toFixed(1)+' A a piece');
 for(let i=0;i<300;i++)w.step(1/30);
 assert.ok(sp.down.every(i=>!P.fallen[i].live),'a fault the feeder saw lies live');
 /* the frozen country: a line down on its streets draws too little for anything above it to see, and lies live */
 const c=battle(1000,6,{grid:'intact'}),Q=c.power,M=Q.nodes;
 const sq=Q.spans.find(q=>{const p=M[q.a],r=M[q.b];return q.c==='mv'&&!q.underground&&p&&r&&p.kind==='pole'&&r.kind==='pole'&&p.mvLive&&Math.hypot(r.x-p.x,r.y-p.y)>20;});
 const pa=M[sq.a],pb=M[sq.b];
 c.blast({x:(pa.x+pb.x)/2,y:(pa.y+pb.y)/2,z:0,blastScale:.3,owner:-1});
 assert.ok(sq.down&&sq.downI<D.ef,'drew '+(sq.downI||0).toFixed(1)+' A');
 for(let i=0;i<300;i++)c.step(1/30);
 const live=Q.fallen.filter(r=>r.live&&!r.dangle);
 assert.ok(live.length,'nothing above it saw it, and still it lies dead');
 /* a man beside it: standing in his boots he takes next to nothing; lying there, through his chest, far more; on it,
    amperes */
 const r=live.reduce((m,q)=>q.Ifault>m.Ifault?q:m),u=c.units.find(q=>q.alive);
 const ex=r.fx-r.tx,ey=r.fy-r.ty,l=Math.hypot(ex,ey),nx=-ey/l,ny=ex/l,mx=(r.tx+r.fx)/2,my=(r.ty+r.fy)/2;
 const at=(post,d)=>{u.x=mx+nx*d;u.y=my+ny*d;u.posture=post;u.path=[];u._vx=u._vy=0;c.faceNow(u,Math.atan2(ny,nx));return c.gridAcross(u,live);};
 const stand=at('stand',1),lie=at('prone',1),onit=at('prone',-.45);
 assert.ok(lie.I>stand.I*10&&lie.I>.001,'lying '+(lie.I*1e3).toFixed(2)+' mA, standing '+(stand.I*1e3).toFixed(3));
 assert.ok(onit.on&&onit.I>1,'his chest on the line: '+onit.I.toFixed(2)+' A');
 /* the field falls away from it; and two phases are the line's voltage apart */
 const V=d=>c.gridGroundV(mx+nx*d,my+ny*d,[r]).V;
 assert.ok(V(.5)>V(2)&&V(2)>V(8),'the potential of the ground by distance: '+[.5,2,8].map(V).map(v=>v.toFixed(0)).join(', '));
 const two=live.filter((q,i,A)=>A.findIndex(o=>o.k===q.k)===i);
 if(two.length>=2){const g=q=>c.gridGroundV((q.tx+q.fx)/2,(q.ty+q.fy)/2,live),A=g(two[0]),B=g(two[1]);
  assert.ok(Math.abs(Math.hypot(A.re-B.re,A.im-B.im)-Math.sqrt(3)*D.vPh)<1,'between two phases: '+Math.hypot(A.re-B.re,A.im-B.im).toFixed(0)+' V');}
});

test('with the model off, the old network as it was laid',()=>{
 S.gridModel.on=false;
 try{const s=battle(300,4242),P=s.power;assert.ok(!P.mvOrder&&!P.tx,'the model off and still laid as built');assert.ok(P.nodes.some(n=>n.kind==='pole'),'no poles at all');}
 finally{S.gridModel.on=true;}
});

let pass=0,fail=0;
for(const [name,f] of tests){try{f();pass++;console.log('PASS '+name);}catch(e){fail++;console.log('FAIL '+name+'\n  '+(e&&e.message));}}
console.log(pass+' passed, '+fail+' failed');
if(fail)process.exit(1);
