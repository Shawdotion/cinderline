/* Theatre 5.0 — the campaign at every size, the infected as a place to go into, drones that fly, the body that
   breaks, and saves that keep.

   Shape and direction, not golden numbers: that a save written to the server comes back whole and a campaign read
   back is a campaign; that a broken leg is a man on his hands and a knocked-out man comes round; that a week's
   work goes at the size it is; that a big battle steps at thirty; that each outbreak mission is the size it says,
   a quiet team goes quietly and is noticed by degrees, a nest runs out and the aircraft comes back for whoever is
   left; and that a drone has inertia, a camera that points somewhere, roofs in the way and a link to keep. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
require(base+'portraits.js');
const S=CinderSim.Simulation;
const C=globalThis.CinderCampaign;
if(C&&C.exerciseModel)C.exerciseModel.simulate=false;
if(C&&C.wingModel)C.wingModel.simulate=false;
let n=0;const tests=[];
function test(name,f){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))return;tests.push([name,f]);}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

/* ---- set-ups ---------------------------------------------------------------------------------------------- */
function outbreak(mission,men,seed){
 const M=S.outbreakModel.missions[mission];
 S.settings={mode:'skirmish',scenario:'outbreak',outbreak:{mission,men:men||M.men[2]},squads:Math.max(3,Math.ceil((men||M.men[2])/6)),
  mapSize:M.map,timeOfDay:M.tod,weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',drones:0,obstacles:'none',
  biome:'summer',country:'off',districtStyle:M.ground,factions:['coalition','federation']};
 const sim=new S(seed||5);sim.setAutoplay(true);return sim;
}
function skirmish(seed,extra){
 S.settings={mode:'skirmish',squads:4,mapSize:180,timeOfDay:'day',weather:'CLEAR',armour:'none',transport:'none',fireSupport:'none',
  drones:0,obstacles:'none',biome:'summer',country:'off',factions:['coalition','federation'],...(extra||{})};
 const sim=new S(seed||7);sim.setAutoplay(true);return sim;
}
const ours=sim=>sim.units.filter(u=>u.team===0&&u.alive&&!u.zombie&&!u.editorRemoved&&!u.civilian&&!u.crew);
function run(sim,secs){const dt=sim.stepSeconds||1/30,end=sim.time+secs;while(sim.time<end&&!sim.result)sim.step(dt);}

/* ---- saves ------------------------------------------------------------------------------------------------- */

test('A save put to the server comes back whole, is listed, and goes to the trash when deleted',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cinder-saves-'));
 const port=4600+Math.floor(Math.random()*900);
 const srv=spawn(process.execPath,[base+'../serve.cjs'],{env:{...process.env,PORT:String(port),CINDERLINE_SAVES:dir},stdio:['ignore','pipe','pipe']});
 try{
  const at=await new Promise((ok,no)=>{let out='';const t=setTimeout(()=>no(new Error('the server did not start')),8000);
   srv.stdout.on('data',d=>{out+=d;const m=out.match(/127\.0\.0\.1:(\d+)/);if(m){clearTimeout(t);ok(+m[1]);}});});
  const call=(method,p,body)=>new Promise((ok,no)=>{
   const req=http.request({host:'127.0.0.1',port:at,path:p,method,headers:{'Content-Type':'application/json'}},res=>{
    const chunks=[];const z=res.headers['content-encoding']==='gzip'?res.pipe(require('node:zlib').createGunzip()):res;
    z.on('data',c=>chunks.push(c));z.on('end',()=>ok({code:res.statusCode,body:Buffer.concat(chunks).toString('utf8')}));z.on('error',no);});
   req.on('error',no);if(body)req.write(body);req.end();});
  const c=C.newCampaign({seed:5,strength:24,vehicles:1});
  const env={format:'cinderline-campaign',campaignId:'t1',kind:'manual',label:'test',campaign:c};
  const put=await call('PUT','/__saves/t1-manual',JSON.stringify(env));
  assert.equal(put.code,200,put.body);
  const list=JSON.parse((await call('GET','/__saves')).body);
  assert(list.saves.some(s=>s.id==='t1-manual'&&s.label==='test'),'the save is not in the list');
  const got=JSON.parse((await call('GET','/__saves/t1-manual')).body);
  assert.equal(got.campaign.roster.length,c.roster.length);
  assert.equal(got.campaign.seed,c.seed);
  assert.equal((await call('PUT','/__saves/t1-bad','{"format":"something else"}')).code,400,'a thing that is not a campaign was kept');
  assert.equal((await call('GET','/__saves/..%2Fserve')).code,400,'a path outside the saves was answered');
  assert.equal((await call('DELETE','/__saves/t1-manual')).code,200);
  assert(!fs.existsSync(path.join(dir,'t1-manual.cinder.gz')),'the deleted save is still there');
  assert(fs.readdirSync(path.join(dir,'trash')).some(f=>f.startsWith('t1-manual.')),'the deleted save did not go to the trash');
 }finally{srv.kill();try{fs.rmSync(dir,{recursive:true,force:true});}catch(e){}}
});

test('A campaign read back from its text is a campaign: the same men, and the week can be planned',()=>{
 const c=C.newCampaign({seed:9,strength:48,vehicles:2});
 const back=C.hydrate(JSON.parse(JSON.stringify(c)));
 assert(back,'it was not read back');
 assert.equal(back.roster.length,c.roster.length);
 assert.deepEqual(back.roster.map(s=>s.id),c.roster.map(s=>s.id));
 assert(C.weekChoices(back).length>0,'the week cannot be planned from it');
 assert.equal(C.hydrate({roster:'no'}),null,'nonsense was read as a campaign');
});

/* ---- the body ---------------------------------------------------------------------------------------------- */

test('A man with a broken leg goes on his hands; with both, on his arms',()=>{
 const sim=skirmish(11);
 const u=ours(sim)[0];
 sim.addWound(u,'legs',.3,'blunt',600,null);
 sim.breakBone(u,sim.injuryOf(u),{side:'L'},'legs',{site:'shin',bone:'tibia',meet:1},700,true);
 assert.equal(sim.injuryMobility(u),'crawl');
 sim.breakBone(u,sim.injuryOf(u),{side:'R'},'legs',{site:'thigh',bone:'femur',meet:1},900,true);
 assert(['arms','none'].includes(sim.injuryMobility(u)),'both legs broken and he is '+sim.injuryMobility(u));
});

test('A man knocked out is not conscious, and comes round',()=>{
 const sim=skirmish(12);
 const u=ours(sim)[1];
 sim.knockOut(u,8,'unconscious: test',.2);
 assert.equal(sim.conscious(u),false);
 run(sim,14);
 if(!u.dead)assert.equal(sim.conscious(u),true,'he did not come round');
});

/* ---- the week's work --------------------------------------------------------------------------------------- */

test('An outpost goes with a few sections and an attack with everybody; the player can change the few',()=>{
 const c=C.newCampaign({seed:21,strength:64,vehicles:2});
 const T=C.tasksModel.kinds;
 const out=C.taskForce(c,'outpost'),all=C.taskForce(c,'attack');
 const k=out.sections.length;
 assert(k>=T.outpost.sections[0]&&k<=T.outpost.sections[1],'an outpost force of '+k+' sections');
 assert(all.sections.length>k&&all.men>out.men,'the attack is no bigger than the outpost');
 assert.equal(out.rest,all.men-out.men,'the men who stay are not the rest of them');
 const keys=C.taskSections(c).map(s=>s.key).slice(0,2);
 assert.equal(C.setTaskForce(c,'outpost',keys),null);
 assert.deepEqual(C.taskForce(c,'outpost').keys.slice().sort(),keys.slice().sort());
 assert.equal(typeof C.setTaskForce(c,'outpost',keys.slice(0,1)),'string','an outpost of one section was allowed');
});

test('A battle of more than two hundred steps at thirty; sections can be raised on demand',()=>{
 const sim=skirmish(14);
 assert.equal(sim.stepSeconds,S.battleScale.step);
 const before=sim.units.length;
 const made=sim.addSections(0,3,{x:20,y:sim.map.h/2},{prefix:'TEST'});
 assert.equal(made.length,3);
 assert(sim.units.length>before);
 const big=outbreak('evacuate',72,5);
 assert(big.bodiesOnField()>S.battleScale.big);
 assert.equal(big.stepSeconds,S.battleScale.bigStep,'a town full of the infected is stepped at sixty');
});

/* ---- the infected ---------------------------------------------------------------------------------------------- */

test('Each mission is the size it says: one man to a battalion, in sections of up to eight',()=>{
 for(const [k,men] of [['lone',1],['rescue',8],['evacuate',72]]){
  const sim=outbreak(k,men,5);
  const force=ours(sim);
  assert.equal(force.length,men,k+': '+force.length+' men');
  const secs=new Set(force.map(u=>u.squad));
  assert.equal(secs.size,men<=8?1:Math.ceil(men/8),k+': '+secs.size+' sections');
  for(const q of sim.squads.filter(q=>q.team===0))assert(force.filter(u=>u.squad===q.key).length<=S.outbreakModel.section);
  assert(!sim.units.some(u=>u.team===1&&u.alive&&!u.editorRemoved&&!u.zombie),k+': the other army is on the field');
 }
});

test('A team going quietly goes crouched, weapons tight, and the man alone has nothing to throw',()=>{
 const sim=outbreak('lone',1,7);
 const u=ours(sim)[0];
 assert.equal(u.stanceOrder,'crouch');assert.equal(u.roeOrder,'hold');assert.equal(u.paceOrder,'slow');
 assert.equal(u.grenades,0);assert.equal(u.noGrenades,true);
 run(sim,90);
 assert(!(sim.stats&&sim.stats.grenades),'he threw a grenade');
});

test('One of them at the edge of what it can see takes seconds to be sure; one close by is sure at once',()=>{
 const sim=outbreak('lone',1,9);
 const u=ours(sim)[0];
 for(const z of sim.infectedAll())if(z.zombie){z.alive=false;z.editorRemoved=true;}
 const T=S.zombieTypes.walker,N=S.outbreakModel.notice;
 /* Out in the open: a man indoors is seen less far from the street. */
 const open=sim.openGround({x:sim.map.w/2,y:sim.map.h/2},14)||{x:sim.map.w/2,y:sim.map.h/2};u.x=open.x;u.y=open.y;
 sim.indoors=()=>false;
 /* ...and facing him: their eyes face forward (Living 1b, withdraw.js S.quietModel), and one spawned looking the other
    way does not see him at all, which is not what is asked here. */
 const place=(d)=>{const z=sim.spawnInfected({x:u.x+d,y:u.y},'walker','IDLE');z.x=u.x+d;z.y=u.y;z.zs.lookedAt=sim.time;
  z.angle=Math.atan2(u.y-z.y,u.x-z.x);z.facing=z.angle;return z;};
 /* Far: inside its reach but well past the sure distance — looking, not hunting, after one look. */
 sim.sight=()=>true;u.posture='stand';u.path=[{x:u.x,y:u.y+1}];
 const light=Math.max(S.outbreakModel.sight.night,sim.ambientLight?sim.ambientLight()*1.1:1);
 const far=place(T.sense*Math.min(1,light)*.9);
 sim.time+=.4;sim.thinkInfected(far);
 assert.notEqual(far.zs.mode,'HUNT','it was sure of a man at the edge of its sight at once');
 assert(far.zs.aware>0&&far.zs.aware<1,'it did not start looking');
 for(let i=0;i<30&&far.zs.mode!=='HUNT';i++){sim.time+=.4;sim.thinkInfected(far);}
 assert.equal(far.zs.mode,'HUNT','looking for twelve seconds at a man standing in its sight, it never made him out');
 const near=place(1.5);
 sim.time+=.4;sim.thinkInfected(near);
 assert.equal(near.zs.mode,'HUNT','one at arm\'s length was not sure of him');
 assert(N.sure>0&&N.edge>0);
});

test('The aircraft\'s door gunner fires rifle-calibre rounds, and a site it could not use is replaced by another',()=>{
 const sim=outbreak('lone',1,11);
 const O=sim.outbreak,u=ours(sim)[0];
 const h=sim.callHelicopter(null,{delay:0,wait:30});
 h.state='DOWN';h.z=0;h.x=O.lz.x;h.y=O.lz.y;h.downAt=sim.time;
 const z=sim.spawnInfected({x:O.lz.x+20,y:O.lz.y},'walker','ALERT');z.x=O.lz.x+20;z.y=O.lz.y;
 const before=sim.projectiles.length;sim.ray=()=>null;
 sim.heliGunner(h);
 const shots=sim.projectiles.slice(before).filter(p=>p.doorGun);
 assert(shots.length>0,'the door gun did not fire');
 assert(shots[0].energy>2500&&shots[0].energy<4500,'a door gun round of '+Math.round(shots[0].energy)+' J');
 const was={...O.lz};
 for(let i=0;i<5;i++){const x=sim.spawnInfected({x:O.lz.x+(i-2),y:O.lz.y+1},'walker','ALERT');x.x=O.lz.x+(i-2);x.y=O.lz.y+1;}
 h.hotSince=sim.time-60;h.aboard=0;
 sim.stepHelicopters(1/30);
 assert.equal(h.state,'LIFT');
 assert(O.recallAt!=null,'it is not coming back');
 assert(dist(O.lz,was)>1,'the landing site did not move');
 assert(u.alive);
});

test('A nest has only so much in it, and nothing comes up past men holding the inside',()=>{
 const sim=outbreak('nest',36,5);
 const O=sim.outbreak,n=O.nests[0];
 const M=O.M;
 assert(n.brood>=M.broodSize[0]&&n.brood<=M.broodSize[1]);
 const count=()=>sim.infectedAll().filter(z=>z.zombie&&z.alive).length;
 const b=n.b,man=ours(sim)[0];man.x=b.rooms[0].cx;man.y=b.rooms[0].cy;
 n.spawnAt=sim.time;const c0=count();
 sim.stepOutbreak(1/30);
 assert.equal(count(),c0,'they came up past a man inside');
 man.x=5;man.y=5;n.brood=2;n.spawnAt=sim.time;
 sim.stepOutbreak(1/30);
 assert.equal(n.brood,0);
 n.spawnAt=sim.time;const c1=count();
 sim.stepOutbreak(1/30);
 assert.equal(count(),c1,'a spent nest put out more');
});

test('The people are drawn as people; the crew\'s landing site is by the wreck',()=>{
 const sim=outbreak('rescue',8,5);
 const civ=sim.outbreak.civilians.map(id=>sim.units[id]);
 assert(civ.length>=S.outbreakModel.missions.rescue.civilians[0]);
 for(const u of civ){assert.equal(u.routine&&u.routine.unarmed,true);assert.equal(u.routine.dress,'civilian');}
 const rec=outbreak('recover',5,5);
 assert(dist(rec.outbreak.lz,rec.outbreak.crash)<60,'the aircraft lands '+Math.round(dist(rec.outbreak.lz,rec.outbreak.crash))+' m from the wreck');
});

test('A short night alone in the town: he moves, and nothing ends the mission but the mission',()=>{
 const sim=outbreak('lone',1,13);
 const u=ours(sim)[0],from={x:u.x,y:u.y};
 run(sim,150);
 assert(dist(u,from)>20||sim.result,'he has not moved in two and a half minutes');
 assert(!sim.result||/alive|did not make it|time/i.test(sim.endReason||''),'ended by '+sim.endReason);
});

/* ---- drones ---------------------------------------------------------------------------------------------------- */

test('A drone has inertia: from a hover it cannot be at full speed in a moment, and it leans to go',()=>{
 const d={kind:'isr',x:0,y:0,z:100,heading:0,speed:0};
 S.droneFly(d,{x:500,y:0},13,1/30,100);
 assert(d.speed<1,'it was at '+d.speed.toFixed(1)+' m/s after a thirtieth of a second');
 for(let i=0;i<300;i++)S.droneFly(d,{x:500,y:0},13,1/30,100);
 assert(d.speed>11,'after ten seconds it is only at '+d.speed.toFixed(1));
 assert(d.pitch<-.2,'it is not leaning into its way');
 const f={kind:'fpv',x:0,y:0,z:20,heading:0,speed:0};
 for(let i=0;i<60;i++)S.droneFly(f,{x:500,y:0},31,1/30,20);
 assert(f.speed>d.speed*1.2,'an FPV is no quicker off the mark than a quad');
});

test('A drone sees what its camera is pointed at, and not what is behind a roof',()=>{
 const sim=skirmish(15);
 const v=ours(sim)[0];
 const g=sim.heightAt?sim.heightAt(v.x,v.y):0;
 const d={kind:'isr',x:v.x-60,y:v.y,z:g+100,heading:0,cam:{yaw:0,pitch:-Math.atan2(100,60),fov:1.2}};
 sim.buildings=[];
 assert.equal(S.droneSees(sim,d,v),true,'a man in the middle of the picture was not seen');
 d.cam.yaw=Math.PI;
 assert.equal(S.droneSees(sim,d,v),false,'a man behind the camera was seen');
 d.cam.yaw=0;d.z=g+12;d.x=v.x-60;d.cam.pitch=-Math.atan2(12,60);
 sim.buildings=[{x:v.x-3,y:v.y,w:3,d:8,top:6,rooms:[]}];
 assert.equal(S.droneSees(sim,d,v),false,'a man behind a house was seen from low down beyond it');
 d.z=g+300;d.cam.pitch=-Math.atan2(300,60);
 assert.equal(S.droneSees(sim,d,v),true,'from high overhead the house still hid him');
});

test('An FPV climbs out over the roofs before it goes, and a roof between it and the mast spoils the link',()=>{
 const sim=skirmish(16,{drones:3});
 const t={x:200,y:50,unit:null};
 const d={id:'x',team:0,kind:'fpv',state:'STRIKE',x:20,y:50,z:(sim.heightAt?sim.heightAt(20,50):0)+.5,heading:0,speed:0,alt:10};
 sim.buildings=[{x:30,y:50,w:6,d:20,top:6,rooms:[]}];
 let climbed=false;
 for(let i=0;i<45&&d.state!=='DOWN';i++){S.droneDive(sim,d,t,(sim.heightAt?sim.heightAt(200,50):0)+12,31,1/30);if(d.x>27&&d.x<33)climbed=d.z>(sim.heightAt?sim.heightAt(30,50):0)+6;}
 assert.notEqual(d.state,'DOWN','it flew into the house beside where it went up');
 assert(climbed||d.x<27,'it did not get over the roof');
 const c={id:'cr',antenna:{x:10,y:50},drone:'q'};sim.droneCrews=[c];sim.droneJammed=()=>false;
 const q={id:'q',crew:'cr',kind:'fpv',x:60,y:50,z:2,team:0};
 sim.buildings=[{x:35,y:50,w:8,d:20,top:7,rooms:[]}];
 S.droneLinkStep(sim,q);for(let i=0;i<20;i++){q.linkAt=0;S.droneLinkStep(sim,q);}
 assert(q.link<.5,'the link through a house is '+q.link.toFixed(2));
 q.z=80;for(let i=0;i<20;i++){q.linkAt=0;S.droneLinkStep(sim,q);}
 assert(q.link>.9,'the link over the roofs is '+q.link.toFixed(2));
 assert(S.droneMissScale({kind:'fpv',link:.2})>S.droneMissScale({kind:'fpv',link:1}));
});

(async()=>{
 for(const [name,f] of tests){await f();console.log('PASS '+name);n++;}
 console.log(n+' Theatre 5.0 checks passed');
})().catch(e=>{console.error(e);process.exit(1);});
