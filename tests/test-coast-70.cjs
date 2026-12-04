/* The Old Coast 7.0 "The Parish": the four builders' blocks joined (HOUSEHOLD-ROGUE.md §16.10). Shapes and directions
   on G's land, K's windows, F's fights and R's run, as integrated: no stub plan, register, place or fight is left.
   - G: the switch; a plan is its seed; the land's rules; holloways; fords and the river; the register; the manifests;
     the weather and the calendar
   - K: the window raises inside the page's budget with its rooms, bell, ways out and the people at the hour; the
     screens passage; a holloway and a moat; a ford in spate; the corn
   - F: the switches; two raids end by men with the field after and an outcome of who, what and who saw it; the way out;
     the yield heard and unheard; believed worth against the truth
   - R: the switches; ransom; leaving; the cap; the record; harness to measure and knighthood; the warning
   node tests/test-coast-70.cjs [prefix]   (a prefix such as F runs that block only) */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=GAME+'/',html=fs.readFileSync(base+'index.html','utf8');
for(const f of [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1])){if(f==='portraits.js')break;require(base+f);}
const S=CinderSim.Simulation;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const SEEDS=[1188,7];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

/* ==== G, the parish as data ==== */
test('G1 the switch is listed; off, nothing answers and nothing is registered',()=>{
 assert.ok(S.coastSwitches.includes('coastPlanModel')&&S.livingSwitches.includes('coastPlanModel'),'coastPlanModel in both lists');
 assert.ok(!S.bodyPopulations||!S.bodyPopulations.nor1400,'no body population until a register is made');
 S.coastPlanModel.on=false;S.coastPlanForget();
 try{
  assert.equal(S.coastParishPlan(1188,{}),null,'no plan');
  assert.equal(S.coastFolk({seed:1}),null,'no register');
  assert.deepEqual(S.coastManifest({seed:1188},8),[],'no manifest');
  assert.equal(S.coastWeather({seed:1188},S.coastJD(1431,10,9)),null,'no weather');
  assert.equal(S.coastRiver({seed:1188},S.coastJD(1431,10,9)),null,'no river');
  if(S.skyAt.coast)assert.equal(S.skyAt({jd:2244012,t:12}),null,'the stand-in sky answers nothing');
 }finally{S.coastPlanModel.on=true;}
});

test('G2 a plan is its seed: the same twice and regrown, in the seam\'s shape',()=>{
 for(const s of SEEDS){
  const a=S.coastParishPlan(s,{});assert.equal(S.coastParishPlan(s,{}),a,'kept');S.coastPlanForget();const b=S.coastParishPlan(s,{});
  assert.equal(a.digest,b.digest,'regrown the same ('+s+')');assert.equal(JSON.stringify(a.roads),JSON.stringify(b.roads),'its roads the same');
  for(const k of ['seed','w','h','ground','rivers','parishes','roads','closes','strips','buildings','manors','names'])assert.ok(k in a,'plan.'+k);
  assert.ok(a.ground.z.length===a.ground.gw*a.ground.gh&&a.ground.soil&&a.ground.wet,'ground {cell, z, soil, wet}');
  const R=a.rivers[0];assert.ok(R.pts.length>10&&R.width>0&&R.depth0>0&&Array.isArray(R.fords)&&Array.isArray(R.bridges)&&Array.isArray(R.mills),'the Aure {pts, width, depth0, fords, bridges, mills}');
  assert.equal(R.mills.length,0,'no mill (cut C2)');
  assert.deepEqual(a.parishes.map(p=>p.allegiance),['english','french'],'the post\'s parish and the French one');
  assert.ok(a.strips.every(x=>x.ridge===null),'strips flat (cut C1)');
  assert.ok(a.buildings.every(x=>x.fp.length===4&&x.fp[2]>x.fp[0]&&x.fp[3]>x.fp[1]),'every footprint a rectangle');
  assert.ok(a.hearths.length>=40,'hearths '+a.hearths.length);
 }
 assert.notEqual(S.coastParishPlan(SEEDS[0],{}).digest,S.coastParishPlan(SEEDS[1],{}).digest,'two seeds, two lands');
});

test('G3 the land\'s rules: a bridge on the Bayeux road, a ford on the lane between the churches, the churches apart',()=>{
 for(const s of SEEDS){const p=S.coastParishPlan(s,{}),R=p.rivers[0];
  const br=R.bridges.find(b=>p.roads[b.road].rank===1);assert.ok(br,'the great road crosses by a bridge ('+s+')');
  const fd=R.fords.find(f=>f.road!=null&&p.roads[f.road].ford);assert.ok(fd,'the lane between the churches crosses at a ford');
  assert.ok(dist([br.x,br.y],[fd.x,fd.y])>400,'the ford is not at the bridge');
  const d=dist(p.parishes[0].centre,p.parishes[1].centre);assert.ok(d>=1400&&d<=2800,'the churches '+Math.round(d)+' m apart');
  for(const q of p.parishes){const g=S.coastGroundAt(p,...q.centre);assert.ok(!g.flood&&g.use!=='water','church '+q.name+' on dry ground');}
  for(const m of p.manors)if(m.moat){const pl=m.platform,o=m.moat.outer;assert.ok(o[0]<pl[0]&&o[3]>pl[3]&&m.causeway&&m.moat.width>=6,'a moat round its platform with a causeway');}
 }
});

test('G4 a holloway is lower than the ground beside it',()=>{
 let n=0,lower=0;
 for(const s of SEEDS){const p=S.coastParishPlan(s,{});
  for(const r of p.roads)for(const o of r.hollow)for(let k=o.a+1;k<=o.b;k++){const a=r.pts[k-1],b=r.pts[k],L=dist(a,b);if(L<4)continue;
   const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,off=r.width/2+o.depth/.6+3;
   const cut=S.coastHollowAt(p,...m);assert.ok(cut>=o.depth-.01,'the lane\'s floor is cut its depth');
   for(const sg of [-1,1]){const q=[m[0]+nx*off*sg,m[1]+ny*off*sg];n++;if(S.coastReliefAt(p,...m)<S.coastReliefAt(p,...q))lower++;}}}
 assert.ok(n>=4,'holloways to look at ('+n+')');
 assert.ok(lower/n>=.85,'the lane lies lower than its banks\' tops: '+lower+' of '+n);
});

test('G5 a ford is deeper after a wet week, and closes past 1.25 m',()=>{
 const W={seed:1188,opts:{}},p=S.coastParishPlan(1188,{}),f=p.rivers[0].fords.find(x=>x.road!=null).id;
 const j0=S.coastJD(1430,10,1),wk=d=>{let s=0;for(let k=1;k<=7;k++)s+=S.coastWeather(W,d-k).rainMm;return s;};
 let wet=null,dry=null,closed=0,checked=0;
 for(let d=j0;d<j0+5*365;d++){const m=S.coastDate(d).m;if(m>3&&m<10)continue;const r=wk(d);
  if(r>=40&&!wet)wet=d;if(r<=2&&!dry)dry=d;const v=S.coastRiver(W,d+.5);checked++;assert.equal(v.closed[f],v.fords[f]>1.25,'closed exactly past 1.25 m');if(v.closed[f])closed++;}
 assert.ok(wet&&dry,'a wet week and a dry one in five winters');
 assert.ok(S.coastRiver(W,wet+.5).fords[f]>S.coastRiver(W,dry+.5).fords[f],'deeper after the wet week ('+S.coastRiver(W,wet+.5).fords[f]+' m against '+S.coastRiver(W,dry+.5).fords[f]+')');
 assert.ok(closed>0,'a spate closes it some winter days ('+closed+' of '+checked+')');
});

test('G6 the register: people from the hearths, the spread from untrained to elite',()=>{
 for(const s of SEEDS){const p=S.coastParishPlan(s,{}),reg=S.coastFolk(p);
  assert.ok(reg.n>=200&&reg.n<=600,'people '+reg.n);assert.equal(S.coastFolk(p),reg,'kept');
  for(let h=0;h<p.hearths.length;h++)assert.ok(S.coastHearthOf(reg,h).length>=1,'every hearth lived in');
  const rows=[];for(let i=0;i<reg.n;i++)rows.push(S.coastRow(reg,i));
  const lord=rows[reg.lords[p.manors.find(m=>!m.post).id]],heads=rows.filter(r=>r.role==='head'&&r.sex==='M');
  assert.ok(/écuyer/.test(lord.name)&&lord.estate&&lord.estate.income>0&&lord.estate.tenants.length>0,'the French lord, an écuyer with an estate');
  assert.ok(heads.every(r=>r.cqc.edged<lord.cqc.edged),'the écuyer\'s sword above every villager\'s');
  const st=heads.map(r=>r.cqc.stick);assert.ok(Math.min(...st)<.3&&Math.max(...st)>.45,'the staff from the untrained to the practised: '+Math.min(...st)+'..'+Math.max(...st));
  assert.ok(rows.every(r=>r.name&&r.body.stature>0),'everyone named, everyone a body');
  S.coastPlanForget();const p2=S.coastParishPlan(s,{}),reg2=S.coastFolk(p2);
  assert.equal(JSON.stringify(S.coastRow(reg2,reg.n-1)),JSON.stringify(rows[reg.n-1]),'the same person regrown');
 }
});

test('G7 the manifests: the same in any order, never contradicting the register',()=>{
 const W={seed:7,opts:{}},p=S.coastParishPlan(7,{}),reg=S.coastFolk(p),ids=p.containers.map(c=>c.id),a={};
 for(const id of ids)a[id]=JSON.stringify(S.coastManifest(W,id));
 for(const id of ids.slice().reverse())assert.equal(JSON.stringify(S.coastManifest(W,id)),a[id],'container '+id+' the same asked again, in the other order');
 for(const c of p.containers.filter(x=>x.kind==='beasts'&&x.household!=null)){const b=S.coastBeastsOf(reg,c.household),m=S.coastManifest(W,c.id);
  for(const k in b)assert.equal((m.find(o=>o.sp===k)||{n:0}).n,b[k],'the byre holds the register\'s '+k);}
 const dep=p.containers.filter(x=>x.kind==='deposits').flatMap(c=>S.coastManifest(W,c.id));assert.ok(dep.length>0,'chests carried into the church');
 for(const d of dep){const own=p.containers.filter(c=>c.kind==='chest'&&c.household===d.depositor).flatMap(c=>S.coastManifest(W,c.id));
  assert.ok(!own.some(o=>o.kind==='coin'),'a depositor\'s coin is in the church, not at home');}
 const hall=p.containers.find(c=>c.kind==='armoury'&&p.buildings[c.b].manor===p.manors.find(m=>!m.post).id),arms=S.coastManifest(W,hall.id),lord=S.coastRow(reg,reg.lords[p.manors.find(m=>!m.post).id]);
 assert.ok(arms.some(o=>o.kind==='harness'&&o.measure&&o.measure.pid===lord.pid&&o.measure.H===lord.body.stature&&Math.round(o.measure.H*100)/100===o.measure.H),'the lord\'s harness is made to his measure, as it was written');
 const first=S.coastManifest(W,hall.id)[0];assert.ok(!S.coastManifest(Object.assign({log:[{kind:'take',from:hall.id,ids:[first.id]}]},W),hall.id).some(o=>o.id===first.id),'what the log took is gone');
});

test('G8 the weather the same in any order; dawn darker than noon',()=>{
 const W={seed:42},j=S.coastJD(1436,1,1),fw=[];for(let d=0;d<60;d++)fw.push(JSON.stringify(S.coastWeather(W,j+d)));
 for(let d=59;d>=0;d--)assert.equal(JSON.stringify(S.coastWeather(W,j+d)),fw[d],'day '+d+' the same asked backwards');
 const regs=new Set(fw.map(x=>JSON.parse(x).regime));assert.ok(regs.size>=3,'a winter has its spells: '+[...regs].join(', '));
 const jd=S.coastJD(1431,10,9),dawn=S.skyAt({lat:49.3,jd,t:5.5}),noon=S.skyAt({lat:49.3,jd,t:12}),mid=S.skyAt({lat:49.3,jd:S.coastJD(1431,6,24),t:12});
 assert.ok(dawn.lux<noon.lux&&dawn.sunAlt<noon.sunAlt,'dawn darker than noon');
 assert.ok(mid.sunAlt>60&&mid.sunAlt<68,'the midsummer sun at noon at 49° N ('+mid.sunAlt+')');
 assert.equal(S.coastDate(S.coastJD(1431,4,1)).feast,'Easter','Easter 1431 fell on 1 April (Julian)');
});

/* ==== K, the window ==== */
/* a window of G's land raised as the Hold's place 'coast' (by its name, or any rectangle of the plan) */
const raiseK=(seed,win,at,o)=>{S.settings=S.holdSettings({band:{people:'militia',kit:'armed',n:4},foe:{people:'menatarms',kit:'armed',n:4},place:'coast',seed:3});
 S.settings.hold.coast=Object.assign({seed,window:typeof win==='string'?win:null,rect:typeof win==='string'?null:win,at:Object.assign({year:1431,month:7,day:10,hour:10,dow:2,level:0},at||{})},o||{});
 const s=new S(3);s.setAutoplay(true);return s;};
const CAP=2500;   // P1: the window's cap by the page's frame (2,341 objects with 72 men in harness, p95 26 ms)

test('K1 the switches are listed, and with the raise off a coast hold is the churchyard as before',()=>{
 for(const n of ['coastRaiseModel','coastStandsModel']){assert.ok(S.coastSwitches.includes(n)&&S.livingSwitches.includes(n),n);assert.equal(S[n].on,true,n);}
 S.coastRaiseModel.on=false;let s;try{s=raiseK(1188,'street');}finally{S.coastRaiseModel.on=true;}
 assert.ok(!s.coastPlace&&s.map.w===54&&s.map.h===32,'off: '+s.map.w+'x'+s.map.h);
});

test('K2 a window raises inside the cap, the same twice, with its rooms, its bell, its ways out and the people at the hour',()=>{
 const a=raiseK(1188,'street'),b=raiseK(1188,'street'),P=a.coastPlace;
 const dig=s=>s.objects.map(o=>[o.x,o.y,o.w,o.d,o.h,o.material].join(',')).join(';');
 assert.ok(a.objects.length<=CAP&&a.objects.length>300,'objects '+a.objects.length);
 assert.equal(dig(a),dig(b),'the same window twice');
 assert.ok(P.bells.length===1&&P.bells[0].z>8,'the bell in the tower');
 assert.ok(P.exits.length>=1&&P.exits.every(e=>e.x>=0&&e.x<=a.map.w&&e.y>=0&&e.y<=a.map.h&&e.label),'exits '+JSON.stringify(P.exits));
 assert.ok(P.containers.length>10&&P.containers.every(c=>c.id&&c.b!=null),'containers');
 const kinds=new Set(a.buildings.map(B=>B.kind));assert.ok(kinds.has('coast-church')&&kinds.has('coast-cour-house')&&kinds.has('coast-barn'),[...kinds].join(' '));
 /* the people at the hour: a weekday in July, the men in the fields and the rest at home; at night all asleep; Sunday
    morning in the church */
 const day=P.people,night=raiseK(1188,'street',{hour:2}).coastPlace.people,mass=raiseK(1188,'street',{dow:0,hour:9}).coastPlace.people;
 assert.ok(day.length>4&&!day.some(p=>p.role==='head'),'by day the men are out on their strips: '+day.length);
 assert.ok(night.length>day.length&&night.every(p=>p.doing==='asleep'),'night '+night.length);
 assert.ok(mass.filter(p=>p.room==='nave').length>=mass.length-1,'mass: '+mass.map(p=>p.room).join(' '));
 /* the way out goes by one of the window's roads; the side that comes starts on its road, near */
 const W=a.holdWayPlan(a.units.filter(u=>u.team===0));assert.ok(P.exits.some(e=>e.label===W.label),'way out by '+W.label);
 const gap=Math.hypot(P.approach.x-P.anchor.x,P.approach.y-P.anchor.y);assert.ok(gap<=60&&gap>=15,'they start '+gap.toFixed(0)+' m off on '+P.approach.label);
});

test('K3 the hall house: a screens passage under two metres clear, three doorways off it and a door at each end',()=>{
 const s=raiseK(1188,'manor'),B=s.buildings.find(b=>b.kind==='coast-hallhouse'),sp=B.rooms.find(r=>r.kind==='screens passage');
 const clear=Math.min(sp.x1-sp.x0,sp.y1-sp.y0)-.3;
 const doors=B.doors.filter(d=>d.rooms.includes(sp.id)),inner=doors.filter(d=>!d.exterior),outer=doors.filter(d=>d.exterior);
 const service=inner.filter(d=>d.rooms.some(i=>i!==sp.id&&/buttery|pantry|kitchen passage/.test(B.rooms.find(r=>r.id===i).kind)));
 assert.ok(clear<2&&clear>1.4,'clear '+clear);
 assert.equal(service.length,3,'three doorways');assert.equal(outer.length,2,'front and back');
});

test('K4 a holloway is lower than the close beside it; the moat stops a man except at the causeway',()=>{
 const plan=S.coastParishPlan(1188,{}),rd=plan.roads.find(r=>r.hollow.some(o=>o.depth>=1.3)),o=rd.hollow.find(x=>x.depth>=1.3);
 const [a,b]=[rd.pts[o.a+1],rd.pts[o.a+2]],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,R={x0:Math.round(mx-100),y0:Math.round(my-75),x1:Math.round(mx+100),y1:Math.round(my+75),kind:'lane'};
 const s=raiseK(1188,R),l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,x=mx-R.x0,y=my-R.y0;
 /* against the closes either side (the lane climbs a slope: the mean of both sides takes the slope across it out) */
 const hLane=s.heightAt(x,y),hSide=(s.heightAt(x+nx*10,y+ny*10)+s.heightAt(x-nx*10,y-ny*10))/2;
 assert.ok(hLane<hSide-.6*o.depth,'lane '+hLane.toFixed(2)+' against the closes beside it '+hSide.toFixed(2)+' (cut '+o.depth+' m)');
 /* seed 4: the French manor in its moat on the clay */
 const m=raiseK(4,'manor'),M=m.coastPlace.moat,cw=M.causeway;
 let open=0,shut=0;const openAt=[];
 for(let i=0;i+1<M.loop.length;i++){const [x0,y0]=M.loop[i],[x1,y1]=M.loop[i+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0)/1.5);
  for(let k=0;k<n;k++){const px=x0+(x1-x0)*k/n,py=y0+(y1-y0)*k/n;if(m.blocked(px,py,.3))shut++;else{open++;openAt.push([px,py]);}}}
 assert.ok(shut>40&&openAt.every(([px,py])=>Math.hypot(px-cw.x,py-cw.y)<cw.length),'shut '+shut+', open '+open+' at '+JSON.stringify(openAt.slice(0,6)));
 assert.ok(open>=1,'the causeway crosses');
 /* and a route from the approach to the platform's middle goes over it, never into water too deep to stand */
 /* (into the court: the causeway's inner end, and on through the gatehouse's passage, five metres) */
 const u=m.units.find(q=>q.team===1),pf=M.platform,pc={x:(pf.x0+pf.x1)/2,y:(pf.y0+pf.y1)/2},ca=Math.cos(cw.angle),sa=Math.sin(cw.angle);
 const ends=[1,-1].map(k=>({x:cw.x+ca*k*cw.length/2,y:cw.y+sa*k*cw.length/2})).sort((a,b)=>Math.hypot(a.x-pc.x,a.y-pc.y)-Math.hypot(b.x-pc.x,b.y-pc.y)),inn=ends[0],out=ends[1];
 const go=(e,k)=>{const d=Math.hypot(pc.x-e.x,pc.y-e.y)||1;return{x:e.x+(pc.x-e.x)/d*k,y:e.y+(pc.y-e.y)/d*k};};
 const st=go(out,-8);u.x=st.x;u.y=st.y;u.path=[];
 const route=m.pathTo(u,go(inn,5));
 assert.ok(route&&route.length,'a route in');
 assert.equal(route.filter(p=>m.waterDepth(p.x,p.y)>1.25).length,0,'no point of it too deep to stand');
 assert.ok(route.some(p=>Math.hypot(p.x-cw.x,p.y-cw.y)<cw.length),'by the causeway');
});

test('K5 a ford is deeper after a wet week, and closes past 1.25 m',()=>{
 const dry=raiseK(1188,'ford',{level:0}),wet=raiseK(1188,'ford',{level:1}),id=S.coastParishPlan(1188,{}).windows.ford.crossing;
 const f=dry.channels.flatMap(c=>c.fords).find(q=>q.id===id);
 const d0=dry.waterDepth(f.x,f.y),d1=wet.waterDepth(f.x,f.y);
 assert.ok(d0>.3&&d0<1.25&&!dry.blocked(f.x,f.y,.3),'normal: '+d0.toFixed(2));
 assert.ok(d1>1.25&&wet.blocked(f.x,f.y,.3),'after the rain: '+d1.toFixed(2));
});

test('K6 the corn: in July it hides a crouching man and slows, never stops; in October it is gone',()=>{
 /* a furlong whose course is wheat in 1431 (the three-course round by the furlong) */
 const plan=S.coastParishPlan(1188,{}),fu=plan.furlongs.find(f=>((f.id%3)+1431)%3===0&&f.rect[2]-f.rect[0]<=280&&f.rect[3]-f.rect[1]<=180),q=fu.rect;
 const R={x0:Math.round((q[0]+q[2])/2-150),y0:Math.max(0,Math.round((q[1]+q[3])/2-100)),x1:0,y1:0,kind:'field'};R.x1=R.x0+300;R.y1=R.y0+200;
 const jul=raiseK(1188,R,{month:7}),oct=raiseK(1188,R,{month:10});
 const st=jul.stands.find(x=>x.kind==='wheat');
 assert.ok(st&&st.height>=1.2,'July corn '+(st&&st.kind+' '+st.height));
 assert.equal(oct.stands.length,0,'October: ploughed and stubble');
 const xs=st.poly.map(p=>p[0]),ys=st.poly.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=Math.min(...ys)+6;
 const k=jul.standDrag(cx,cy);assert.ok(k<.95&&k>=.6,'drag '+k.toFixed(2));
 /* a man crouching six metres into it, seen from forty metres off along it: hidden; standing, his shoulders show */
 const eye={x:cx,y:Math.min(...ys)-34,posture:'stand',team:0},him={x:cx,y:cy,posture:'crouch',team:1};
 const see=s=>s.foliageSee(eye,him);
 const hid=see(jul),bare=see(oct);him.posture='stand';const stand=see(jul);
 assert.ok(hid<.1&&bare>.95&&stand>.4,'crouching '+hid.toFixed(3)+', October '+bare.toFixed(2)+', standing '+stand.toFixed(2));
});

/* ==== F, the fight and the field after ==== */
/* a household of fighting men from the market (as F's measures make it), against people of G's register on K's window */
function householdF(seed,n){
 const H=S.householdNew({seed,name:'Ashby'});H.men=[];
 for(let w=1;H.men.length<n&&w<40;w++){H.week=w;for(const m of S.householdMarket(H)){if(H.men.length>=n)break;if(['ploughman','apprentice','poacher'].includes(m.trade)&&w<30)continue;m.joined=1;delete m.fee;H.men.push(m);}}
 H.week=1;return H;
}
/* (made when F's block first asks: G1 checks that nothing is registered before a register is made) */
let WF,FR,manorMen,villagers;
function initF(){if(WF)return;WF=S.coastNew({seed:1188,year:1431});FR=S.coastPlanOf(WF).parishes.find(p=>p.allegiance==='french');
 const men=S.coastPidsOf(WF).map(pid=>S.coastPerson(WF,pid)).filter(p=>p&&String(p.parish)===String(FR.id)&&p.sex==='M'&&p.age>=16&&p.age<=60&&p.status!=='priest');
 manorMen=men.filter(p=>p.house===FR.manor).map(p=>p.pid);villagers=men.filter(p=>p.house!==FR.manor).map(p=>p.pid);}
function fightF(kind,seed,extra){
 initF();const H=householdF(1188+seed,10),W=WF;
 const foes={raid:{pids:villagers.slice(0,12),later:villagers.slice(12,22)},crossing:{pids:manorMen.slice(0,8)}}[kind];
 S.settings=S.coastFightSettings(W,H,Object.assign({kind,men:H.men.map(m=>m.id),foes,where:{window:kind==='raid'?'street':'ford'},
  at:{year:1431,month:10,day:9,hour:10,dow:2},bell:kind==='raid'?{at:0}:null},extra||{}));
 const s=new S(seed);s.setAutoplay(true);return{s,H,W};
}

test('F1 The switches are listed; with the group off a coast fight is not set up',()=>{
 for(const k of ['coastFightModel','coastYieldModel','coastAfterModel']){
  assert.ok(S.coastSwitches.includes(k),k+' in S.coastSwitches');assert.ok(S.livingSwitches.includes(k),k+' in S.livingSwitches');
  assert.equal(S[k].on,true,k+' on by default');}
 initF();const H=householdF(7,4);
 S.coastFightModel.on=false;
 try{assert.equal(S.coastFightSettings(WF,H,{kind:'raid',men:H.men.map(m=>m.id),foes:{pids:villagers.slice(0,2)},where:{window:'street'}}),null,'off: no settings');}
 finally{S.coastFightModel.on=true;}
 assert.ok(!Object.keys(S.holdPlaces).some(k=>/^coast/.test(k)),'no coast place on the Hold\'s list');
});

test('F2 Two raids end by men, the field after holds the result while it steps, and the outcome says who, what and who saw it',()=>{
 const items=[],home=[],ends=[];
 for(const seed of [1,2]){
  const {s}=fightF('raid',seed);let sawAfter=false,met=null;
  for(let i=0;i<900*30&&!s.result;i++){s.step(1/30);if(s.coast.after&&!s.result)sawAfter=true;
   if(met==null&&i%15===0)for(const u of s.units)if(u.team===1&&u.alive&&!u.incapacitated&&s.units.some(v=>v.team===0&&v.alive&&!v.incapacitated&&Math.hypot(v.x-u.x,v.y-u.y)<3)){met=s.time;break;}}
  assert.ok(s.result,'seed '+seed+' ended: '+s.endReason);
  assert.ok(!/breaking off|safety cap/i.test(s.endReason||''),'by men, not the company break-off or the cap: '+s.endReason);
  assert.ok(met!=null&&met<60,'the raid met the parish inside a minute ('+met+' s)');
  assert.ok(sawAfter,'the field after stepped with the result held');
  const O=s.coastOutcome();
  for(const k of ['men','foes','yielded','down','left','items','witnesses','deeds','after'])assert.ok(k in O,'outcome has '+k);
  assert.ok(Object.values(O.foes).some(f=>f.state==='down'||f.state==='dead')||Object.values(O.men).some(f=>f.state==='down'||f.state==='dead'),'men went down');
  assert.ok(O.left.every(l=>l.exit&&l.t>0),'each gone by a named way, at a time');
  assert.ok(O.witnesses.length>0&&O.witnesses.every(w=>w.saw.length&&w.saw.every(d=>d&&d.kind&&d.t>=0)),'witnesses carry the deeds they saw');
  assert.ok(O.after&&O.after.ended!=null&&O.after.why!==undefined,'the field after ended');
  items.push(...O.items);home.push(...Object.values(O.men).filter(m=>m.state==='home'));ends.push(s.result+' '+Math.round(s.time)+' s');
 }
 assert.ok(items.every(it=>it.from!=null&&it.by!=null&&it.kg>0&&it.kind&&it.t>0),'items carry whose, by whom, when and their mass ('+items.length+')');
 console.log('     raids: '+ends.join(', ')+'; items '+items.length+', home '+home.length);
});

test('F3 The way out: the least practised villager, alone five metres from eight of them, goes; with mates beside him he stands; a man of the household among villagers does not',()=>{
 const {s}=fightF('raid',3);s.step(1/30);
 const C=s.coast,hh=s.units.filter(u=>u.team===C.team),vil=s.units.filter(u=>u.team!==C.team);
 const park=(u,x,y)=>{u.x=x;u.y=y;u.path=[];u.coastLeave=null;};
 s.units.forEach((u,i)=>park(u,20+(i%10)*2,10+Math.floor(i/10)*2));
 /* (the register's villagers carry their watch's hours: the practised ones stand longer, which is the spread; the
    case is the one with least) */
 const v=vil.slice().sort((a,b)=>s.cqcSkillOf(a)-s.cqcSkillOf(b))[0];park(v,90,65);for(let k=0;k<8;k++)park(hh[k],95+(k%2),59+Math.floor(k/2)*2.5);
 s.coastWeighLeave(v);
 assert.ok(v.coastLeave,'alone, five metres from eight of them, he goes');
 const more=s.units.filter(u=>u.team!==C.team&&u!==v).slice(0,5);
 park(v,90,65);more.forEach((u,k)=>park(u,89+k*.4,66));for(let k=0;k<4;k++)park(hh[k],104,62+k*2);
 s.coastWeighLeave(v);
 assert.equal(v.coastLeave,null,'with five mates at his shoulder and them fourteen metres off, he stands');
 const m=hh[0];park(m,60,65);const six=s.units.filter(u=>u.team!==C.team).slice(0,6);six.forEach((u,k)=>park(u,61+(k%3),63+Math.floor(k/3)*3));park(hh[1],59,65);park(hh[2],59,66);
 s.coastWeighLeave(m);
 assert.equal(m.coastLeave,null,'a man of the household with two mates among six villagers does not go');
});

test('F4 A yield: heard in a quiet yard and its faith taken; unheard in a din; a poor man and a man before villagers do not yield',()=>{
 const {s}=fightF('crossing',2);s.step(1/30);
 const C=s.coast,hh=s.units.filter(u=>u.team===C.team),foe=s.units.filter(u=>u.team!==C.team);
 const park=(u,x,y)=>{u.x=x;u.y=y;u.path=[];};
 s.units.forEach((u,i)=>park(u,2+(i%10)*1.6,2+Math.floor(i/10)*1.5));
 const g=foe.find(u=>u.coast.gentle),poor=foe.find(u=>!u.coast.gentle&&S.coastRaise(C.W,u.coast.pid)<10);
 assert.ok(g&&poor,'a gentleman and a poor man among them');
 const cornered=(u)=>{park(u,40,8);for(let k=0;k<3;k++)park(hh[k],41.5,6.8+k*1.2);C.din.length=0;u.coast.yield=null;};
 cornered(g);s.coastYieldWeigh(g);
 assert.ok(g.coast.yield&&g.coast.yield.heard,'quiet: his yield is heard');
 assert.ok(hh.slice(0,3).some(h=>h.coast.faith&&h.coast.faith.of===g.id),'and one of them stands to take his faith');
 for(const h of hh)h.coast.faith=null;
 cornered(g);
 for(const h of hh.slice(0,3))for(let k=0;k<4;k++)C.din.push({x:h.x+.4,y:h.y,t:s.time,L1:105,by:null,kind:'scream'});
 s.coastYieldWeigh(g);
 assert.ok(g.coast.yield&&g.coast.yield.heard===false,'in the din of screams round them nobody hears it');
 assert.ok(!g.pw,'and he is not taken');
 cornered(poor);s.coastYieldWeigh(poor);
 assert.equal(poor.coast.yield,null,'a man worth nothing alive to soldiers does not yield');
 /* villagers take nobody: a household man under YIELD WHEN BEATEN, cornered by villagers, does not yield */
 const R=fightF('raid',4,{standing:{yield:true}}).s;R.step(1/30);
 const rh=R.units.find(u=>u.team===R.coast.team),rv=R.units.filter(u=>u.team!==R.coast.team&&!u.coast.gentle);
 R.units.forEach((u,i)=>{u.x=2+(i%10)*1.6;u.y=2+Math.floor(i/10)*1.5;});
 rh.x=90;rh.y=65;for(let k=0;k<3;k++){rv[k].x=91.2;rv[k].y=64+k;}
 assert.equal(R.coastQuarter(rh),false,'he does not believe villagers take prisoners');
 R.coastYieldWeigh(rh);assert.equal(rh.coast.yield,null,'so he does not yield to them');
});

test('F5 Believed worth and the truth: more harness is believed richer; the beasts driven off lower what he can raise',()=>{
 const {s,W}=fightF('crossing',5);s.step(1/30);
 const foe=s.units.filter(u=>u.team!==s.coast.team),g=foe.find(u=>u.coast.gentle&&u.harness),sv=foe.find(u=>!u.coast.gentle);
 const wg=S.coastWorth(s.coast.W,null,g),ws=S.coastWorth(s.coast.W,null,sv);
 assert.ok(wg.believed>ws.believed,'the gentleman in harness is believed worth more ('+wg.believed+' > '+ws.believed+')');
 assert.ok(wg.seen.length>ws.seen.length,'more of him is seen to price');
 assert.ok(wg.claimed<=wg.truth+1e-9,'he never claims more than the truth');
 const pid=g.coast.pid,term=S.coastJDN(1431,12,25),before=S.coastRansomTruth(W,pid,term,W.date);
 const W2=JSON.parse(JSON.stringify(W));W2.households=W.households;S.coastTake(W2,FR.id,20,'the household');
 assert.ok(S.coastRansomTruth(W2,pid,term,W2.date)<before,'his tenants\' beasts driven off: less to raise at Christmas');
});

/* ==== R, the run ==== */
const quiet={train:false,counterpart:false};
/* a man of a chosen trade, hired for nothing */
function hireTrade(H,trade,k){const r=S.householdRungs.findIndex(x=>x&&x.trade===trade),m=S.householdOpponent(H,r,k);m.id='t'+trade+k;m.fee=0;H.market=[m].concat(H.market||[]);const res=S.householdHire(H,m.id);return res.man||null;}

test('R1 The switches are listed; with them off the mode is not offered and the Household is its own',()=>{
 for(const k of ['coastModel','coastRunModel']){assert(S.coastSwitches.includes(k),k+' in coastSwitches');assert(S.livingSwitches.includes(k),k+' in livingSwitches');assert.equal(S[k].on,true,k+' on');}
 S.coastModel.on=false;
 try{
  assert.equal(S.coastNew({seed:3}),null,'no world is made');
  const Y=S.householdNew({seed:3});Y.purse=9999;Y.coast={act:{}};    // even a record that looks like one is the YARD's
  for(let k=0;k<9;k++)hireTrade(Y,'ploughman',k);
  assert.equal(Y.men.length,8,'the Household\'s own cap');
 }finally{S.coastModel.on=true;}
});

test('R2 Ransom: believed richer is asked more; his tenants\' beasts driven off lower what he can raise at the term',()=>{
 const W=S.coastNew({seed:1188,year:1431}),H=S.coastHouse(W),pl=S.coastPlanOf(W),fr=pl.parishes.find(p=>p.allegiance==='french'),pid=S.coastRegOf(W).lords[fr.manor];
 const lord=S.coastPerson(W,pid);assert(lord&&lord.estate>0&&lord.status==='lord','the French manor\'s lord is in the register with an estate ('+(lord&&lord.estate)+' l.t.)');
 const a=S.coastWorthOf(W,H.coast.captain,pid,{harness:'brigandine'}),b=S.coastWorthOf(W,H.coast.captain,pid,{harness:'jack'});
 assert(a.believed>b.believed,'what is seen moves the belief ('+a.believed+' > '+b.believed+')');
 const X=S.coastTakePrisoner(W,pid,H.coast.captain,{harness:'brigandine'});
 assert(X.asked>=X.believed*.99,'about a year of what is believed is asked ('+X.asked+')');
 const term=S.coastJDN(1431,12,25),before=S.coastRansomTruth(W,pid,term,W.date);
 S.coastTake(W,fr.id,12,H.name);
 const after=S.coastRansomTruth(W,pid,term,W.date);
 assert(after<before,'his people can raise less at Christmas after the cattle went ('+before+' -> '+after+')');
 assert(W.log.some(l=>l.kind==='taken'),'the beasts are in the record');
});

test('R3 Leaving: of two unpaid men, the one with somewhere to go goes first',()=>{
 const W=S.coastNew({seed:21,year:1431}),H=S.coastHouse(W);
 const s=hireTrade(H,'archer',1),p=hireTrade(H,'ploughman',2);
 s.wage=p.wage=4;H.purse=0;H.coast.pay.due=[];
 const gone={};
 for(let w=0;w<60&&!(gone[s.id]&&gone[p.id]);w++){H.purse=0;H.coast.pay.due=[];S.coastWeek(W,quiet);
  for(const m of [s,p])if(!gone[m.id]&&!H.men.includes(m))gone[m.id]=w+1;}
 assert(gone[s.id],'the soldier, with another garrison to go to, goes ('+gone[s.id]+' weeks)');
 assert(!gone[p.id]||gone[p.id]>gone[s.id],'the ploughman far from home waits longer ('+(gone[p.id]||'never')+')');
 assert(W.log.some(l=>l.kind==='left'&&/another garrison/.test(l.text)),'the book says where he went');
});

test('R4 The cap: THE YARD refuses a ninth; the Old Coast takes a twelfth and refuses a thirteenth',()=>{
 const Y=S.householdNew({seed:5});Y.purse=9999;for(let k=0;k<9;k++)hireTrade(Y,'ploughman',k);
 assert.equal(Y.men.length,8,'the YARD\'s eight');assert.equal(S.householdModel.n.cap,8,'its cap untouched');
 const W=S.coastNew({seed:5,year:1431}),H=S.coastHouse(W);H.purse=9999;
 for(let k=0;k<13;k++)hireTrade(H,'ploughman',k);
 assert.equal(H.men.length,12,'twelve at the post');assert.equal(S.householdModel.n.cap,8,'and the YARD\'s cap is still eight');
});

test('R5 The record round-trips; a YARD save comes over with its men\'s records, wounds and harness records',()=>{
 const Y=S.householdNew({seed:9,name:'The house at Ashby'});Y.purse=9999;
 const m=hireTrade(Y,'manatarms',1);m.wounds.push({region:'arms',severity:.3,cause:'a cut',week:1,where:'the lists',total:4,left:3});
 m.harness.state={breast:{dents:[{d:.012,x:0,y:0}]}};m.record.lists.won=3;
 const save=S.householdSave(Y),H=S.coastFromYard(save);
 assert.equal(S.householdSave(Y),save,'the YARD\'s own record is untouched');
 const W=S.coastNew({seed:9,year:1435,household:H}),n=S.coastHouse(W).men[0];
 assert.equal(n.name,m.name);assert.equal(n.wounds.length,1,'his wound');assert.equal(n.record.lists.won,3,'his record');
 assert.deepEqual(n.harness.state,m.harness.state,'his harness\'s record');assert(n.coast&&n.coast.belief>0,'and a place in the post\'s accounts');
 S.coastWeek(W,quiet);
 const d0=S.coastDigest(W),W2=S.coastImport(S.coastExport(W));
 assert.equal(S.coastDigest(W2),d0,'export and import give the same record');
 assert.equal(S.coastDigest(S.coastLoad(S.coastSave(W))),d0,'and so do save and load');
 assert.throws(()=>S.coastImport(save),/Not a record of the Old Coast/,'a YARD save is not a world');
});

test('R6 Nothing sells a harness made to measure; a knight\'s comes only from the dubbing, for deeds known, at an occasion',()=>{
 for(const k in S.householdArmoury)assert(k!=='plate'&&k!=='gothic','the armoury sells no '+k);
 const W=S.coastNew({seed:31,year:1431}),H=S.coastHouse(W);H.purse=9999;
 const b=hireTrade(H,'archer',3);
 let bought=0;for(const k of ['mail','munition','brigandine','transitional']){const r=S.householdBuy(H,b.id,k);if(r.ok){bought++;assert.equal(b.harness.measure,'nobody',k+' is off the peg');}}
 assert(bought>=3,'the armoury sold him harness ('+bought+')');
 const c=H.men.find(m=>m.id===H.coast.captain);
 for(const k of ['edged','stick','reading','grappling','harness'])c.X[k]=12000;
 S.coastWeek(W,quiet);                                      // (his record read again: a master's hours)
 assert(c.cqc.edged>=.7&&c.cqc.reading>=.6,'his arms and reading meet the bar');
 c.record.outrance=1;
 /* deeds enough for 6.7's bar, but nobody has told the lord */
 const mate=H.men.find(m=>m!==c)||hireTrade(H,'squire',4);
 for(let i=0;i<12;i++)c.coast.deeds.push({d:W.date,kind:'took',of:1,worth:20,text:'Took a man of standing\'s faith.',witnesses:[mate.id],known:null});
 assert(!S.householdWorthy(c).ok,'unknown deeds count for nothing');
 assert(S.householdWorthy(Object.assign({},c,{coast:null,renown:120})).ok,'6.7\'s own rule would knight him');
 S.coastHear(W,'a quarter day');
 assert(c.coast.known>=100,'his mate\'s report reaches the lord at the quarter day ('+c.coast.known+')');
 const w=S.householdWorthy(c);assert(!w.ok&&w.why.some(x=>/occasion/.test(x)),'but not at an occasion: '+w.why.join('; '));
 while(!S.coastFeastsIn(W.date,W.date+7).some(f=>f.court))S.coastWeek(W,quiet);
 assert(!c.knighted,'not before the Christmas court');
 S.coastWeek(W,quiet);
 assert(c.knighted,'dubbed at the Christmas court at Bayeux');
 assert.equal(c.harness.measure,'own','in a harness made to his measure');assert.equal(c.harness.preset,'gothic');
 assert(W.log.some(l=>l.kind==='knight'),'the book has it');
});

test('R7 The warning: the parish caught in the lane has less on than the parish the tower warned; the boy arms the captain',()=>{
 const W=S.coastNew({seed:1188,year:1431}),H=S.coastHouse(W),C=W.counterpart;
 const pids=C.H.men.map(m=>m.landPid),on=A=>Object.values(A.foes).reduce((a,x)=>a+x.done,0);
 const lane=S.coastFightArming(W,{kind:'raid',men:[H.coast.captain],foes:{pids},warning:54}),tower=S.coastFightArming(W,{kind:'raid',men:[H.coast.captain],foes:{pids},warning:1800});
 assert(on(lane)<on(tower),'pieces on: the lane '+on(lane)+' < the tower '+on(tower));
 assert(lane.ours[H.coast.captain].full,'the raiders armed in the hall at leisure');
 const st=S.coastListsSettings(W,{men:[H.coast.captain],rung:2,arms:'blunts',arming:'watch'});
 assert.equal(st.duelYard.arming.a.name,H.coast.boy.name,'the boy arms the captain in the lists');
});

let failed=0;const t0=Date.now(),only=process.argv[2]?new RegExp('^'+process.argv[2]):null;
for(const [n,f] of tests){if(only&&!only.test(n))continue;const t1=Date.now();try{f();console.log('ok   '+n+' ('+((Date.now()-t1)/1000).toFixed(1)+' s)');}catch(e){failed++;console.log('FAIL '+n+'\n     '+(e&&e.message||e));}}
console.log((failed?failed+' failed':'all passed')+' in '+((Date.now()-t0)/1000).toFixed(1)+' s');
process.exit(failed?1:0);
