/* Ways 7.8: shapes and directions. The fields a holder reads of its ground are made for the map and stand where the
   walls stand, the same from the same seed; a known position sees across open ground and not through a wall, standing
   and crouching, and the casts agree with the battle's own rays; a man weighs the ground by his fieldcraft, less in a
   rush, double told to move unseen, not at all getting out of a fire, and the infected, vehicles and civilians not at
   all; a man reads his section's picture, not the company's; across watched ground the elite goes further round than
   the recruit, and both are less seen than the straight line; a man hit teaches his side the ground, the lesson spreads
   in metres, bends the next route and fades at its own rate; the layer never pays a man; a long route is planned coarse
   and walked by legs, and still ends at the goal; off, the layer adds nothing and the route is the classic search's.
   node tests/test-ways-78.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,WAYS=S.waysModel;
const tests=[];const test=(n,f)=>tests.push([n,f]);
const run=(s,secs)=>{for(let i=0;i<Math.round(secs*30);i++)s.step(1/30);};
/* A quiet field: the men taken off it (nobody sees or moves), the district's structures cleared, one wall, and what
   side 0 has been briefed as the enemy's positions (every holder of side 0 knows a brief). */
function scene(seed,eyes,wall){
 WAYS.on=true;
 S.settings={mode:'battle',mapSize:240,environment:'winter'};
 const s=new S(seed);s.setAutoplay(true);
 for(const u of s.units){u.alive=false;u.editorRemoved=true;}
 s.objects=[];
 if(wall)s.object(wall.x,wall.y,wall.w,wall.d,wall.h,'brick',400);
 s.rebuildSpatial();
 s.briefedEnemy=team=>team===0?eyes.slice():[];
 return s;
}
/* A man of ours to route: one of the battle's own, put somewhere, with the fieldcraft asked for, reading the company's
   picture (the test's one holder that is sure to exist) unless told otherwise. */
function man(s,i,x,y,fieldcraft,holder){
 const u=s.units[i];u.alive=true;u.editorRemoved=false;u.manual=true;u.x=x;u.y=y;u.path=[];u.slot=null;u.rush=null;u.fireEscape=null;u.suppression=0;u.covert=false;
 const p=s.ensurePerson(u);p.skills=Object.assign({},p.skills,{fieldcraft});
 u.ways=holder===null?undefined:{holder:holder||'co:0'};
 return u;
}
const seenAlong=(s,team,route)=>route.reduce((a,p)=>a+s.waysAt(team,p.x,p.y).seen,0);
const len=route=>{let l=0;for(let i=1;i<route.length;i++)l+=Math.hypot(route[i].x-route[i-1].x,route[i].y-route[i-1].y);return l;};
const hash=a=>{let h=0x811c9dc5;for(let i=0;i<a.length;i++){h^=Math.round(a[i]*1000)&0xffff;h=Math.imul(h,16777619)>>>0;}return h;};
const EYE={x:40,y:44},WALL={x:48.5,y:44,w:1,d:48,h:2.5};

test('the fields are made for the map, the raster stands where the wall stands, and the same seed gives the same fields',()=>{
 const s=scene(5,[EYE],WALL);
 run(s,3);
 const W=s.ways();
 assert.equal(W.cell,2,'two-metre cells on a 240 m field');
 assert.equal(W.nx,121);assert.equal(W.ny,89);
 const atWall=s.waysAt(0,48.5,44),open=s.waysAt(0,30,30);
 assert.ok(atWall.top-atWall.ground>=2.4,'the wall stands in the raster: '+(atWall.top-atWall.ground).toFixed(2)+' m');
 assert.ok(open.top-open.ground<.3,'open ground is open');
 assert.ok(s.waysAt(0,51,44).cover===1&&s.waysAt(0,70,70).cover===0,'cover beside the wall, none in the open');
 const t=scene(5,[EYE],WALL);run(t,3);
 assert.equal(hash(s.waysField(0).seen),hash(t.waysField(0).seen),'the same seed, the same field');
 assert.ok(WAYS.stats.casts>0&&WAYS.stats.holders>0);
});

test('a known position sees across open ground and not through a wall, standing and crouching, as the battle\'s own rays have it',()=>{
 const s=scene(7,[EYE],WALL);
 run(s,3);
 const co=s.ways().holders.get('co:0');
 assert.ok(co&&co.any&&co.eyes.length===1&&co.eyes[0].kind==='brief','the company of side 0 holds its briefed position, cast');
 assert.ok(s.waysAt(0,44,44).seen>0,'the ground between the eye and the wall is seen');
 assert.ok(s.waysAt(0,40,24).seen>0,'open ground 20 m from the eye is seen');
 assert.equal(s.waysAt(0,60,44).seen,0,'the ground behind the wall is not');
 assert.equal(s.waysAt(1,44,44).seen,0,'the other side, briefed nothing, sees nothing');
 assert.ok(s.waysAt(0,40,24).seen>=s.waysAt(0,40,140).seen,'a position counts for less far off');
 const a=s.waysAt(0,44,44);assert.ok(a.seenCrouch<=a.seen,'a man crouching is seen by no more eyes than one walking');
 /* against the battle's rays, standing, on 300 cells within 60 m of the eye on both sides of the wall */
 let agree=0,n=0;
 for(let y=4;y<=84;y+=4)for(let x=4;x<=96;x+=4){
  if(Math.hypot(x-EYE.x,y-EYE.y)>60||Math.abs(x-WALL.x)<1.5)continue;
  const g=s.heightAt(x,y),ge=s.heightAt(EYE.x,EYE.y);
  const ray=!s.losBlocked({x:EYE.x,y:EYE.y,z:ge+1.5},{x,y,z:g+1.4},null,null);
  const field=s.waysAt(0,x,y).seen>0;
  n++;if(ray===field)agree++;
 }
 assert.ok(n>100&&agree/n>=.85,'the cast agrees with the rays on '+agree+' of '+n+' cells');
});

test('how a man weighs the ground: by his fieldcraft, less in a rush, double unseen, not at all out of a fire; the infected, vehicles and civilians not at all',()=>{
 const s=scene(9,[EYE],null);
 run(s,3);
 const a=man(s,0,20,20,.3),b=man(s,1,20,24,.9);
 const pa=s.waysProfile(a),pb=s.waysProfile(b);
 assert.ok(pa&&pb&&pb.ks>pa.ks,'the elite weighs watched ground more than the recruit: '+pb.ks.toFixed(2)+' > '+pa.ks.toFixed(2));
 b.rush={up:true,until:99};assert.ok(s.waysProfile(b).ks<pb.ks,'a man in a rush is committed to the dash');b.rush=null;
 b.covert=true;assert.ok(s.waysProfile(b).ks>pb.ks*1.9,'a man told to move unseen pays double');b.covert=false;
 b.fireEscape={at:0};assert.equal(s.waysProfile(b),null,'a man getting out of a fire has no time for it');b.fireEscape=null;
 b.suppression=1;assert.ok(s.waysProfile(b).ks<pb.ks,'a frightened man reads ground worse');b.suppression=0;
 assert.equal(s.waysProfile({id:1,team:0,x:1,y:1,zombie:true,ways:{holder:'co:0'}}),null,'the infected read no ground');
 assert.equal(s.waysProfile({id:1,team:0,x:1,y:1,civilian:true,ways:{holder:'co:0'}}),null,'nor the townspeople');
 assert.equal(s.waysProfile(b,true),null,'nor a vehicle, yet');
 assert.equal(s.waysProfile({id:2,team:1,x:1,y:1}),null,'a side that knows nothing weighs nothing');
 const fn=s.waysCellFn(b,false);assert.ok(fn,'a function of a cell for a man with a picture');
 let bad=0;for(let y=2;y<174;y+=3)for(let x=2;x<238;x+=3){const v=fn.call(s,x,y);if(!(v>=0&&v<100))bad++;}
 assert.equal(bad,0,'the layer never pays a man and never runs away');
});

test('a man reads his section\'s picture, not the company\'s; the section\'s route and the flank read the company\'s',()=>{
 const s=scene(10,[],null);
 const u=man(s,0,20,20,.6,null);
 run(s,1);
 const co=s.companyNode(0);
 assert.ok(co&&Array.isArray(co.reports),'the company has a node');
 co.reports.push({id:777,x:60,y:60,time:s.time,source:'sight',confidence:.9,kind:'infantry',vehicle:false,by:1,team:0});
 run(s,.7);
 const W=s.ways();
 assert.ok(W.holders.get('co:0').any,'the company knows of a position');
 assert.ok(s.groundActive(0)&&!s.groundActive(1),'and plans its routes and flanks on it from then on, as 7.7.1 did on the picture; a side that knows nothing does not');
 const sec=W.holders.get('sec:'+u.squad);
 assert.ok(sec&&!sec.any,'his section does not');
 assert.equal(s.waysProfile(u),null,'so he weighs nothing');
 assert.ok(s.waysProfile({x:20,y:20,team:0,memory:null}),'the section\'s route, asked through the company\'s proxy, does');
 u.ways={holder:'co:0'};assert.ok(s.waysProfile(u),'a man named to the company\'s picture reads it');
});

test('across watched ground the elite goes round by the wall\'s shadow, the recruit straight through the open, and nobody is seen more than on the straight line',()=>{
 /* two positions west of the line, a wall as long as the move 13 m east of it: round the wall is twice the way, most of it
    in the wall's shadow; the wall four metres, so the rise behind it (0.7 to 1.4 m, over which a man standing would show
    above a lower wall, as the battle's own rays have it) stays behind it */
 const s=scene(11,[{x:40,y:36},{x:40,y:52}],{x:58.5,y:44,w:1,d:44,h:4});
 run(s,3);
 const from={x:45,y:22},to={x:45,y:66};
 const r=man(s,0,from.x,from.y,.15),e=man(s,1,from.x,from.y,.95);
 WAYS.on=false;const straight=s.pathTo(r,to);WAYS.on=true;
 const rr=s.pathTo(r,to),re=s.pathTo(e,to);
 assert.ok(straight.length&&rr.length&&re.length,'every route found');
 const sS=seenAlong(s,0,straight),sR=seenAlong(s,0,rr),sE=seenAlong(s,0,re);
 assert.ok(sR<=sS&&sE<=sS,'reading the ground, nobody is seen more than on the straight line: '+[sS,sR,sE].map(v=>v.toFixed(1)).join(' '));
 assert.ok(sE<sR&&len(re)>len(rr),'the elite is seen less and goes further than the recruit: seen '+sE.toFixed(1)+' vs '+sR.toFixed(1)+', length '+len(re).toFixed(1)+' vs '+len(rr).toFixed(1));
 assert.ok(sE<sS*.8,'the elite finds the wall\'s shadow: '+sE.toFixed(1)+' against '+sS.toFixed(1));
 assert.ok(len(rr)<len(re)*.7,'the recruit goes straight: '+len(rr).toFixed(1)+' m');
 /* the planner's budget is the corridor's, not a big map's: a plan across the whole 240 m field at the best reader's weighting */
 assert.ok(s.waysPlan(0,{x:10,y:44},{x:230,y:44},S.groundModel.weight*S.mindsModel.exposure.best),'a plan across the field at the best reader\x27s weighting');
});

test('a man hit teaches his side the ground: in metres, bending the next route, a hit fading slowly and a pin fast',()=>{
 const s=scene(13,[],null);
 run(s,2);
 assert.equal(s.waysProfile(man(s,0,20,20,.6)),null,'nothing known, nothing weighed');
 for(let y=30;y<=58;y+=2)s.waysDeposit(0,45,y,1.4,false);
 const d0=s.waysAt(0,45,44).danger,d3=s.waysAt(0,48,44).danger,d8=s.waysAt(0,53,44).danger,d12=s.waysAt(0,57,44).danger;
 assert.ok(d0>d3&&d3>d8&&d8>0&&d12===0,'deposited where he stood, spread over ten metres, nothing at twelve: '+[d0,d3,d8,d12].map(v=>v.toFixed(2)).join(' '));
 const u=man(s,1,45,20,.6);
 WAYS.on=false;const straight=s.pathTo(u,{x:45,y:68});WAYS.on=true;
 const bent=s.pathTo(u,{x:45,y:68});
 const dangerAlong=r=>r.reduce((a,p)=>a+s.waysAt(0,p.x,p.y).danger,0);
 assert.ok(bent.length&&dangerAlong(bent)<dangerAlong(straight),'the next man goes round: '+dangerAlong(bent).toFixed(1)+' < '+dangerAlong(straight).toFixed(1));
 s.waysDeposit(0,100,100,1,true);
 const f0=s.waysAt(0,100,100).danger;
 run(s,100);
 const d100=s.waysAt(0,45,44).danger,f100=s.waysAt(0,100,100).danger;
 assert.ok(d100>d0*.7&&d100<d0*.9,'a hit is still mostly there after a hundred seconds: '+d100.toFixed(2)+' of '+d0.toFixed(2));
 assert.ok(f100<f0*.4,'a pin has mostly gone: '+f100.toFixed(2)+' of '+f0.toFixed(2));
});

test('a long route is planned coarse and walked by legs: metre steps first, turning points after, the goal at the end, the next leg laid as he comes to it',()=>{
 const s=scene(17,[],null);
 run(s,1);
 const u=man(s,0,20,20,.6),to={x:220,y:150};
 const legs0=WAYS.stats.legs;
 const r=s.pathTo(u,to);
 assert.ok(r.length>8,'a route');
 assert.equal(WAYS.stats.legs,legs0+1,'walked by legs');
 const again=s.pathTo(u,to);
 assert.ok(again!==r&&again.length===r.length&&again.every((p,i)=>p.x===r[i].x&&p.y===r[i].y&&!!p.t===!!r[i].t),'asked again at once, his own copy of the same route');
 assert.equal(WAYS.stats.legs,legs0+1,'kept a second, not planned again');
 const last=r[r.length-1];
 assert.ok(Math.abs(last.x-to.x)<=1&&Math.abs(last.y-to.y)<=1,'ends at the goal: '+last.x+','+last.y);
 const d1=Math.hypot(r[1].x-r[0].x,r[1].y-r[0].y),dl=Math.hypot(last.x-r[r.length-2].x,last.y-r[r.length-2].y);
 assert.ok(d1<=Math.SQRT2+1e-9,'the first steps are the metre grid\'s');
 assert.ok(dl>4&&last.t===1,'the last stretch is a turning point to walk to: '+dl.toFixed(1)+' m');
 assert.ok(r.length<120,'not a cell for every metre of a 240 m route: '+r.length);
 /* he comes to the first turning point: the system lays the next leg in metre steps */
 const firstTurn=r.findIndex(p=>p.t===1);
 u.path=r.slice(firstTurn);u.x=r[firstTurn-1].x;u.y=r[firstTurn-1].y;
 const on0=WAYS.stats.legsOn;
 run(s,.6);
 assert.ok(WAYS.stats.legsOn>on0,'the next leg was asked for');
 assert.ok(u.path.length>2&&u.path[0].t!==1&&Math.hypot(u.path[1].x-u.path[0].x,u.path[1].y-u.path[0].y)<=Math.SQRT2+1e-9,'and laid in metre steps: '+JSON.stringify(u.path.slice(0,3)));
 const short=s.pathTo(u,{x:50,y:50});
 assert.ok(short.length>=10&&Math.hypot(short[1].x-short[0].x,short[1].y-short[0].y)<=Math.SQRT2+1e-9&&!short.some(p=>p.t),'a short route is the metre search as before');
 /* a search that found no way is remembered for a second: a walled yard thirty metres off, asked for twice */
 const yx=Math.round(u.x)+30,yy=Math.round(u.y);
 for(const [x,y,w,d] of [[yx,yy-4,9,1],[yx,yy+4,9,1],[yx-4,yy,1,9],[yx+4,yy,1,9]])s.object(x,y,w,d,4,'brick',400);
 s.rebuildSpatial();
 const kept0=WAYS.stats.noWayKept;
 assert.equal(s.pathTo(u,{x:yx,y:yy}).length,0,'no way into a walled yard');
 assert.ok(s.pathTo(u,{x:yx,y:yy}).length===0&&WAYS.stats.noWayKept===kept0+1,'asked again at once, the answer is remembered, not searched');
 assert.ok(s.pathTo(u,{x:yx+2,y:yy-1}).length===0&&WAYS.stats.noWayKept===kept0+2,'a target a step from the one that had no way is remembered too (it drifts with a moving man)');
 assert.ok(s.pathTo(u,{x:yx+3,y:yy+12}).length>0&&WAYS.stats.noWayKept===kept0+2,'another target is searched (and is the last answer kept now)');
 u.x+=3;assert.ok(s.pathTo(u,{x:yx,y:yy}).length===0&&WAYS.stats.noWayKept===kept0+2,'from somewhere else, searched again');
});

test('off, the layer adds nothing and the route is the classic search\'s',()=>{
 const s=scene(19,[EYE],{x:48.5,y:44,w:1,d:44,h:2.5});
 run(s,3);
 const u=man(s,0,45,30,.9);
 WAYS.on=false;
 /* (Breaking trail 7.82) the outermost layer is whichever file wrapped the chain last: since 7.81 the snow's (trail.ts), and
    this winter field lies under its district's own snow, which it prices. The layer this checked is the one under it; the
    routes below are priced by the snow's layer in both searches alike. */
 let rc=S.prototype.routeCost;while(rc.layer&&rc.layer.trail)rc=rc.layer.inner;
 assert.equal(rc.layer.prepare.call(s,u,false),null,'nothing to add');
 for(const to of [{x:45,y:58},{x:200,y:150},{x:30,y:140}]){
  const a=s.pathTo(u,to),b=s.pathToClassic(u,to);
  assert.equal(a.length,b.length,'the same route, '+to.x+','+to.y);
  for(let i=0;i<a.length;i++)assert.ok(Object.is(a[i].x,b[i].x)&&Object.is(a[i].y,b[i].y));
 }
 assert.equal(s.waysProfile(u),null,'nothing read');
 assert.equal(s.waysCrouchHere(u),false);
 WAYS.on=true;
});

let passed=0,failed=0;
for(const [n,f] of tests){try{f();passed++;console.log('PASS '+n);}catch(e){failed++;console.log('FAIL '+n+'\n  '+(e&&e.message||e));}}
console.log(passed+' passed, '+failed+' failed');
if(failed)process.exit(1);
