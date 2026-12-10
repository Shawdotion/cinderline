/* Over the snow 7.281: shapes and directions. On the atlas's pass in February (1.9 m of snow under the men), every soldier
   is issued skis or snowshoes by his army (oversnow.ts SK.issue), and his own reckoning puts them on where they pay; a man
   on skis sent up a slope steeper than his skins hold lays a skin track (across the slope at nine tenths of his hold, a
   kick turn at the edge of his corridor) and climbs it faster than a man in boots; one who stands on such a slope stands
   with his skis across it, his trunk along it; off, nobody has any.  node tests/test-oversnow-7281.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(GAME+'/'+f);}
for(const f of ['atlas-time.js','atlas-place.js'])require(GAME+'/'+f);
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,SK=S.snowKitModel;
let n=0;const ok=(name,fn)=>{fn();n++;console.log('ok  ',name);};
const raise=(seed)=>{const rec=AP.record({x:-45,y:-427,land:'vir',name:'the pass'},T.t(2026,2,18,13,30,2),{0:{army:'coalition'},1:{army:'federation'}},'shaped',{});
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec};
 const s=new S(seed);s.setAutoplay(true);for(let i=0;i<30;i++)s.step(1/30);return s;};
const wrap=(a)=>Math.atan2(Math.sin(a),Math.cos(a));

/* the battle as it comes: kit issued, and put on where it pays */
const s=raise(61941968),kit=s.units.filter(u=>u.alive&&u.snowKit);
ok('in deep snow every soldier is issued skis or snowshoes by his army, carried, not worn',()=>{
 const ski=kit.filter(u=>u.snowKit.kind==='ski').length,shoe=kit.filter(u=>u.snowKit.kind==='shoe').length;
 console.log('  '+kit.length+' of '+s.units.length+' men: '+ski+' with skis, '+shoe+' with snowshoes');
 assert.ok(kit.length>=s.units.length*.8,'kit to '+kit.length);assert.ok(ski>0&&shoe>0,'both kinds');
 assert.ok(kit.every(u=>!u.snowKit.worn),'worn from the start');
});
ok('his own reckoning puts his snowshoes on in 1.9 m of snow',()=>{
 for(let i=0;i<40*30;i++)s.step(1/30);
 const worn=kit.filter(u=>u.alive&&u.snowKit.worn&&S.snowGait(u)===u.snowKit.kind);
 console.log('  after 40 s: '+worn.length+' wearing them ('+worn.filter(u=>u.snowKit.kind==='shoe').length+' snowshoes)');
 /* (The way 7.287) at least one: how many by 40 s is the battle's course, not the law. RED 2's way, priced by the way it
    goes, costs 2328 s in boots over its next 300 m where 7.286's cost 5796, and their reckoning puts their snowshoes on
    further along it, not where they stand: 3 at 40 s became 2 (BRAVO's), 17 at 60 s 14 */
 assert.ok(worn.length>=1,'worn '+worn.length);
});

/* the climb: three of the pass's men, nobody else moving, on a slope of 28-31 degrees. (The country's rock 7.328) 18 m of
   it, where it was 12: on the pass's own rock the first such slope is 30.0 degrees, and a skin track up 12 m of that reaches
   the top 7.9 m off his line, inside his 8 m corridor, with no turn to make */
const c=raise(61941968),H=(x,y)=>c.heightAt(x,y),grad=(x,y)=>[(H(x+1,y)-H(x-1,y))/2,(H(x,y+1)-H(x,y-1))/2],RISE=18;
let best=null;
for(let y=100;y<1900&&!best;y+=13)for(let x=100;x<1900&&!best;x+=13){const [gx,gy]=grad(x,y),f=Math.hypot(gx,gy);if(f<.5||f>.62)continue;
 const nx=gx/f,ny=gy/f,run=RISE/f;let good=true;
 for(let t=0;t<=run+4&&good;t+=2)for(const side of [-10,-5,0,5,10]){const px=x+nx*t-ny*side,py=y+ny*t+nx*side,[ax,ay]=grad(px,py),ff=Math.hypot(ax,ay);
  if(ff<.5||ff>.65||(ax*nx+ay*ny)/ff<.85){good=false;break;}}
 if(good&&(S.snowFieldAt(c.snow,x,y)||0)>.5)best={x,y,f,nx,ny,run};}
assert.ok(best,'no such slope on the pass');
c.thinkUnit=function(){};for(const v of c.units)if(v.alive){v.roe='hold';v.path=[];}
const skiers=c.units.filter(v=>v.alive&&v.team===0&&v.snowKit&&v.snowKit.kind==='ski'),men=[];
const put=(u,side,kind,worn,skill)=>{u.posture='stand';u.stanceOrder='stand';(c.ensurePerson?c.ensurePerson(u):u.person).skills.skiing=skill;
 u.x=best.x-best.ny*side;u.y=best.y+best.nx*side;if(c.faceNow)c.faceNow(u,Math.atan2(best.ny,best.nx));
 if(kind){const k=u.snowKit;k.kind=kind;k.worn=worn;k.skins=kind==='ski';k.at=-99;}else u.snowKit=null;
 const m={u,ax:u.x,ay:u.y,h0:H(u.x,u.y),goal:{x:u.x+best.nx*best.run,y:u.y+best.ny*best.run},off:0,side:0,n:0,up:null};u.path=[m.goal];men.push(m);return m;};
const ski=put(skiers[0],0,'ski',true,.7),boot=put(skiers[1],-6,null,false,.7);
if(c.rebuildSpatial)c.rebuildSpatial();
const k0=SK.stats.kicks;
for(let i=0;i<220*30&&ski.up==null;i++){
 for(const m of men)if(!m.u.path||!m.u.path.length)m.u.path=[m.goal];
 c.step(1/30);
 if(i%15===14){const u=ski.u,lx=best.nx,ly=best.ny;ski.off=Math.max(ski.off,Math.abs(lx*(u.y-ski.ay)-ly*(u.x-ski.ax)));
  if(!u.hands){ski.n++;if(S.skiSide(u))ski.side++;}}
 if(H(ski.u.x,ski.u.y)-ski.h0>=RISE-.5)ski.up=c.time;
}
const rose=(m)=>H(m.u.x,m.u.y)-m.h0;
ok('up a slope steeper than his skins hold he lays a skin track: across it, kick turns at his corridor\'s edge',()=>{
 console.log('  '+(Math.atan(best.f)*57.3).toFixed(1)+' degrees: on skis up '+rose(ski).toFixed(1)+' m in '+c.time.toFixed(0)+' s, at most '+ski.off.toFixed(1)+
  ' m off his line, '+(SK.stats.kicks-k0)+' kick turns, side-stepping '+(100*ski.side/Math.max(1,ski.n)).toFixed(0)+' % of his free time; in boots up '+rose(boot).toFixed(1)+' m');
 assert.ok(ski.up!=null,'he did not get up '+RISE+' m');
 assert.ok(ski.off>=SK.track.w*.6&&ski.off<=SK.track.w+1.5,'off his line '+ski.off);
 assert.ok(SK.stats.kicks-k0>=1,'no kick turn');
 assert.ok(ski.side<=ski.n*.1,'side-stepped '+ski.side+' of '+ski.n);
});
ok('in boots in that snow he climbs less than half as far in the same time',()=>{
 assert.ok(rose(boot)<rose(ski)*.5,'boots '+rose(boot)+' against skis '+rose(ski));
});
ok('standing on that slope his skis are across it, his trunk along it',()=>{
 const u=ski.u;u.path=[];u.goal=null;
 for(let i=0;i<4*30;i++){u.path=[];c.step(1/30);}
 const [gx,gy]=grad(u.x,u.y),along=Math.atan2(gx,-gy),d=Math.min(Math.abs(wrap(u.facing-along)),Math.abs(wrap(u.facing-along-Math.PI)));
 console.log('  his trunk '+(d*57.3).toFixed(0)+' degrees off the slope\'s line');
 assert.equal(S.skiSide(u),true,'not side on');assert.ok(d<=SK.across.stand+.05,'trunk off the line '+d);
});
ok('off, nobody has any',()=>{
 SK.on=false;let s2;try{s2=raise(61941968);}finally{SK.on=true;}
 assert.ok(!s2.units.some(u=>u.snowKit),'kit with the model off');
});
console.log('all '+n+' passed');
