/* Last man 7.182: a team that has started lifting one of its own into the aircraft finishes the job, and its wait for a man still
   being carried to the door runs from the last ground the carry gained, not from the first wait. Shape and direction on the
   mechanism itself (extractionLoadFallen), not a battle's outcome. */
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=GAME+'/';
for(const [,f] of fs.readFileSync(base+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require(base+f);
}
const S=CinderSim.Simulation;
let n=0;const test=(name,f)=>{f();console.log('PASS '+name);n++;};
S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'barren',fires:'off',squads:3,
 scenario:'none',compactLayout:'',mapSize:140,armour:'none',fireSupport:'none',district:'classic'};
const s=new S(3131);for(let i=0;i<30;i++)s.step(1/30);
const host={x:60,y:60,aircraftHost:true,state:'DOWN'};
const door=s.boardingDoors(host).sort((a,b)=>Math.hypot(a.x-60,a.y-60)-Math.hypot(b.x-60,b.y-60))[0];
const man=(x,y)=>{const u=s.newInfantry(0,'RIFLE','TEST',{x,y});u.manual=true;u.isOperator=true;return u;};
const scene=()=>{
 const f=man(door.x,door.y),h=man(door.x+1,door.y);
 f.incapacitated=true;f.alive=false;
 const task={id:'t-lastman',team:[f.id,h.id],ownDown:{[f.id]:{helper:h.id}},narrative:[],casualtyName:'TEST'};
 return{f,h,task};
};

test('A man already being lifted in is finished, however long the team has waited',()=>{
 const {f,task}=scene();
 f.loadingInto=host;f.loadedAt=s.time+3;task.loadFallenSince=s.time-100;
 assert.equal(s.extractionLoadFallen(task,host,[],1/30),true,'the team stopped waiting with a man half through the door');
 assert(!f.aboardHost,'he was aboard before his lift was done');
 f.loadedAt=s.time;
 s.extractionLoadFallen(task,host,[],1/30);
 assert.equal(f.aboardHost,host,'he was never put aboard');
 assert.equal(f.loadingInto,null,'he is still half in');
});

test('The wait runs from the last ground the carry gained, and a stalled carry is not waited on for ever',()=>{
 const {f,task}=scene();
 f.x=door.x+10;f.y=door.y;CinderSim.menMoved();
 task.loadFallenSince=s.time-100;
 assert.equal(s.extractionLoadFallen(task,host,[],1/30),true,'a carry coming to the door was not waited for');
 assert(Math.abs(task.loadFallenSince-s.time)<1e-9,'ground gained did not start the wait again');
 task.loadFallenSince=s.time-61;
 assert.equal(s.extractionLoadFallen(task,host,[],1/30),false,'a carry that gained nothing for a minute held the aircraft');
 f.x=door.x+9;CinderSim.menMoved();
 assert.equal(s.extractionLoadFallen(task,host,[],1/30),true,'a metre gained did not count');
 f.x=door.x+8.8;CinderSim.menMoved();task.loadFallenSince=s.time-61;
 assert.equal(s.extractionLoadFallen(task,host,[],1/30),false,'twenty centimetres counted as ground gained');
});
console.log(n+' passed');
