/* GENERATED from src/racing-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* The circuit in the page (the chassis, piece 6): the race chosen, the race board, the camera on a car, a car taken.

   THE CHOICE   PLAY → ON THE ROAD → The circuit opens a small card: who races (two drivers watched, or you against
                one), how many laps, and the day: a dry summer's day, rain, or the day as the battle's seed has it (its
                season: packed snow in winter, a road still wet from the days before). The battle's date sets the
                ground (chassis-ground.ts) and the drivers drive the road it gives. It launches the sandbox's barren
                field with S.settings.circuit (racing.ts lays the circuit and puts the cars on the grid); the sandbox's
                editor is put away and the battle runs.
   THE BOARD    A quiet panel at the top right, folded to a tab when wanted: the lights, the lap, each car's position,
                lap, last and best lap and its gap to the leader (where the leader passed the same point), the speed and
                gear of the car the camera is on, the last few lines of the race's log. Each car is marked by its own
                colour, the stripe along its doors (racing.ts c.colour, the colour the drawing paints it).
   THE CAMERA   Behind a car (pov.js's chase eye); FOLLOW changes car. TAKE THE WHEEL puts you in its seat with
                drive-control.js's keys (W throttle, S brake and reverse, A D the wheel, SPACE the handbrake, F to let go):
                its driver gives you the car, and takes it back when you let go.

   Reads sim.race; writes nothing into the battle but what launchOperation, pov.js and drive-control.js already do. */
(function(){
'use strict';
if(typeof document==='undefined'||typeof launchOperation!=='function'||!window.CinderSim||!CinderSim.Simulation.circuit)return;
const S=CinderSim.Simulation,C=S.circuit;
const el=(tag     ,cls      ,text      )=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const live=()=>{try{return window.sim&&sim.race&&sim.raceScene?sim:null;}catch(e){return null;}};

const css=document.createElement('style');
css.textContent=`
body.race-on #sandboxLab{display:none!important}
#raceBoard{position:fixed;right:14px;top:58px;z-index:38;width:318px;display:none;background:var(--ui-panel,#f7f9f6f2);
 border:1px solid var(--ui-line,#c3cfc8);border-radius:6px;box-shadow:var(--ui-shadow);padding:8px 10px;color:var(--ui-ink,#2f3f45);
 font:11px/1.35 var(--ui-font,system-ui)}
#raceBoard.on{display:block}
#raceBoard .rb-top{display:flex;justify-content:space-between;padding-right:46px;font:600 11px/1.3 var(--ui-mono,monospace);letter-spacing:.03em}
#raceBoard .rb-sub{font:10px/1.3 var(--ui-mono,monospace);color:var(--ui-ink-2,#4d626b)}
#raceBoard .rb-lights{display:flex;gap:5px;margin:6px 0 2px}
#raceBoard .rb-lights i{width:14px;height:14px;border-radius:50%;background:var(--ui-sunk,#dfe5e0);border:1px solid var(--ui-line,#c3cfc8)}
#raceBoard .rb-lights i.lit{background:#c8392b;border-color:#8c2219}
#raceBoard table{width:100%;border-collapse:collapse;margin-top:5px;font:10.5px/1.45 var(--ui-mono,monospace)}
#raceBoard th{font:600 8.5px/1.2 var(--ui-font);letter-spacing:.1em;color:var(--ui-ink-3,#71858d);text-align:left;padding:0 3px}
#raceBoard td{padding:1px 3px;white-space:nowrap}
#raceBoard tr.watched td{background:var(--ui-blue-soft,#d6e7ee)}
#raceBoard td.n{max-width:118px;overflow:hidden;text-overflow:ellipsis}
#raceBoard td em{font-style:normal;color:var(--ui-ink-3,#71858d)}
#raceBoard i.sw{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;vertical-align:-1px;box-shadow:0 0 0 1px #0003}
#raceBoard .rb-car{font:10.5px/1.4 var(--ui-mono,monospace);margin-top:5px;color:var(--ui-ink-2,#4d626b)}
#raceBoard .rb-tools{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 2px}
#raceBoard button,#circuitPick button{font:600 9px/1 var(--ui-font);letter-spacing:.05em;padding:5px 6px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);
 background:var(--ui-panel-solid,#fff);color:var(--ui-ink,#2f3f45);cursor:pointer}
#raceBoard button.on,#circuitPick button.on{background:var(--ui-accent,#5c7d52);color:#fff;border-color:var(--ui-accent,#5c7d52)}
#raceBoard .rb-log{font-size:10.5px;color:var(--ui-ink-2,#4d626b);border-top:1px solid var(--ui-line-soft,#d8e0da);margin-top:5px;padding-top:4px}
#raceBoard .rb-log div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#raceBoard .rb-log em{font:9.5px var(--ui-mono,monospace);font-style:normal;color:var(--ui-ink-3,#71858d);margin-right:5px}
#raceBoardTab{position:fixed;right:14px;top:58px;z-index:38;display:none;font:600 9.5px/1 var(--ui-font,system-ui);letter-spacing:.08em;
 padding:6px 9px;border-radius:4px;border:1px solid var(--ui-line,#c3cfc8);background:var(--ui-panel,#f7f9f6f2);color:var(--ui-ink,#2f3f45);cursor:pointer}
#raceBoardTab.on{display:block}
#circuitPick{position:fixed;inset:0;z-index:2000;display:none;align-items:center;justify-content:center;background:#141a1c99}
#circuitPick.on{display:flex}
#circuitPick .cp{width:min(460px,calc(100vw - 32px));background:var(--ui-panel,#f7f9f6);border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;
 box-shadow:var(--ui-shadow);padding:14px 16px;color:var(--ui-ink,#2f3f45);font:12px/1.45 var(--ui-font,system-ui)}
#circuitPick h2{margin:0 0 2px;font:600 13px/1.3 var(--ui-font);letter-spacing:.12em}
#circuitPick p{margin:4px 0 10px;color:var(--ui-ink-2,#4d626b)}
#circuitPick h3{margin:10px 0 4px;font:600 9.5px/1.2 var(--ui-font);letter-spacing:.14em;color:var(--ui-ink-3,#71858d)}
#circuitPick .cp-opts{display:flex;flex-direction:column;gap:4px}
#circuitPick .cp-opts button{text-align:left;font:500 11px/1.3 var(--ui-font);padding:6px 8px;letter-spacing:0}
#circuitPick .cp-row{display:flex;gap:4px;flex-wrap:wrap}
#circuitPick .cp-go{display:flex;gap:6px;justify-content:flex-end;margin-top:12px}
#circuitPick .cp-go button{font-size:10px;padding:7px 12px}
`;
document.head.append(css);

/* ---- the choice ------------------------------------------------------------------------------------------------ */

const RACES=[
 {key:'watch-eu',label:'Watch: an untrained driver on pole, an elite one behind him',cars:[{skill:'untrained'},{skill:'elite'}]},
 {key:'watch-ts',label:'Watch: a trained driver on pole, a skilled one behind him',cars:[{skill:'trained'},{skill:'skilled'}]},
 {key:'watch-ee',label:'Watch: two elite drivers',cars:[{skill:'elite'},{skill:'elite'}]},
 {key:'you-e',label:'Drive: you from second on the grid, an elite driver on pole',cars:[{skill:'elite'},{skill:'trained',player:true}]},
 {key:'you-u',label:'Drive: you from second on the grid, an untrained driver on pole',cars:[{skill:'untrained'},{skill:'trained',player:true}]},
 /* (The tracks 7.28) EVERYTHING THAT DRIVES: every ground vehicle the chassis carries, from a handicap start (racing.ts
    RACE.every): the slowest away first, each of the rest when the handicapper's reading of its own speed plan says it
    must go to reach the flag with them. Best over one lap. */
 {key:'every',label:'Watch: everything that drives, fifteen vehicles from a tug to a tank, a handicap start',handicap:true,cars:S.racingModel.every.classes.map((k     )=>({cls:k,skill:'skilled'}))},
 {key:'every-you',label:'Drive: everything that drives, you in the patrol car, off last',handicap:true,cars:S.racingModel.every.classes.map((k     )=>({cls:k,skill:'skilled',player:k==='patrolcar'}))},
 {key:'every-tank',label:'Drive: everything that drives, you in the Basilisk',handicap:true,cars:S.racingModel.every.classes.map((k     )=>({cls:k,skill:'skilled',player:k==='tank'}))},
 /* (Lights out) A SCRATCH GRID: every car away on the same five lights, gridded by its lap on paper (racing.ts: its own
    speed plan at its driver's dare), the fastest on pole, or that reversed. A field of one class is gridded by its
    drivers. What the first corner does with a dozen of them is the drivers' racecraft, nothing else. */
 {key:'grid-12',label:'Lights out: twelve patrol cars, untrained to elite, a scratch grid',grid:true,laps:3,cars:['elite','elite','skilled','skilled','skilled','trained','trained','trained','trained','untrained','untrained','untrained'].map((k)=>({skill:k}))},
 {key:'grid-fast',label:'Lights out: the fast field, patrol cars, saloons, Mules, Jackals and vans',grid:true,laps:3,cars:['patrolcar','saloon','utility','guntruck','van'].flatMap((k)=>[{cls:k,skill:'elite'},{cls:k,skill:'skilled'}])},
 /* (Two wheels round 7.374) THE MOTORCYCLES against the clock: the sportbike and the trail bike, an elite and a skilled
    rider on each, the battle's own riders (driver.ts, bikes.ts), sent off `interval` s apart as the TT sends its riders,
    the fastest on paper first, and placed by each one's own time. Alone every rider lapped without a fall; in company not
    yet: off a grid three of the four came off at the hairpin in three laps, and in the fast field all four, four of its
    ten cars standing behind a bike down on the road until they were out (bikerace/probes/grid.cjs, 15 Dec 2026). */
 {key:'bikes-clock',label:'Motorcycles against the clock: a sportbike and a trail bike, elite and skilled riders, thirty seconds apart',laps:3,interval:30,cars:['sportbike','trailbike'].flatMap((k)=>[{cls:k,skill:'elite'},{cls:k,skill:'skilled'}])},
 /* (Two wheels round 7.374) A RALLY on Cinder Fell's stage (racing.ts): one car at a time a minute apart, the fastest on
    paper first, each timed from his own start; picking it takes the stage. The trail bike not yet: on the stage's gravel
    both its riders came off in the first hairpin (braking on the loose, the front could not also start the lean in time). */
 {key:'rally',label:'A rally on Cinder Fell: saloons, patrol cars, Mules and Jackals, elite and skilled, a minute apart',course:'fell',laps:1,cars:['saloon','patrolcar','utility','guntruck'].flatMap((k)=>[{cls:k,skill:'elite'},{cls:k,skill:'skilled'}])},
 {key:'grid-every',label:'Lights out: everything that drives, all fifteen away together',grid:true,laps:1,cars:S.racingModel.every.classes.map((k     )=>({cls:k,skill:'skilled'}))},
 {key:'grid-armour',label:'Lights out: armour, eight tracked and wheeled hulls from a standing start',grid:true,laps:1,cars:['tank','caiman','recce','carrier','otter','saker','snapper','terrapin'].map((k)=>({cls:k,skill:'skilled'}))},
 {key:'grid-you',label:'Drive: you on the twelve-car grid, in the patrol car your lap puts you in',grid:true,laps:3,cars:['elite','elite','skilled','skilled','skilled','trained','trained','trained','trained','untrained','untrained'].map((k)     =>({skill:k})).concat([{skill:'trained',player:true}])},
];
/* (Lights out) how a scratch grid is ordered: the fastest lap on paper on pole, or the slowest */
const GRIDS=[
 {key:'qualifying',label:'Fastest on pole',title:'The grid in the order of each car’s lap on paper, its own speed plan at its driver’s dare.'},
 {key:'reversed',label:'Reversed',title:'The slowest on pole: the fastest start at the back and come through the field.'},
];
const LAPS=[1,3,5,10];
/* the day: what the settings say of the season and the weather (none: the seed's own). (The proving ground) a day chosen
   is not placed and dated by the atlas (atlas-place.ts), whose date comes first (season.js): "Dry" came out a December day
   under snow when the launch carried the atlas's placement */
const DAYS=[
 {key:'dry',label:'Dry',title:'A summer’s day: the made road dry.',set:{season:'summer',weather:'CLEAR',atlas:false}},
 {key:'rain',label:'Rain',title:'A summer’s day in the rain: the made road wet, its grip seven tenths of dry; on a stage the gravel wet and the earth roads mud.',set:{season:'summer',weather:'RAIN',atlas:false}},
 /* (Two wheels round 7.374) snow lying: the winter's ground (biomes.ts), so packed snow on every road and deep snow off it */
 /* (Two wheels round 7.374) mud: the thaw's country, running with water (chassis-ground.ts: wet 1), in the rain */
 {key:'mud',label:'Mud',title:'The thaw in the rain: the country running with water, the roads wet, the earth roads mud, and off the road wet clay with a third of a dry road’s grip.',set:{season:'thaw',biome:'thaw',weather:'RAIN',atlas:false}},
 {key:'snow',label:'Snow',title:'A winter’s day with snow lying: packed on every road (a quarter of a dry road’s grip), deep off it, the ground frozen under it.',set:{season:'deepwinter',biome:'winter',weather:'CLEAR',atlas:false}},
 {key:'seed',label:'As it falls',title:'The day the battle’s seed gives: in winter packed snow on the road (a quarter of the grip), a road still wet after rain. Hard going: off the road in deep snow a car may not come back.',set:{weather:'CLEAR'}},
];
/* (7.28.1) the sky: a race is run under a clear one unless asked (drones.js S.settings.drones; before, the last
   battle's level came with the launch and an FPV went for the field) */
const SKIES=[
 {key:'clear',label:'Clear sky',title:'No drones over the circuit.',level:0},
 {key:'drones',label:'Drones over it',title:'The battle’s drones at a few (drones.js, level 1): they may go for the cars.',level:1},
 {key:'many',label:'Many drones',title:'Drones at many (level 2).',level:2},
];
/* (Two wheels round 7.374) where: the circuit, or a rally's stage in the hills (racing.ts CIRCUITS), each said in a line */
const COURSES=[
 {key:'park',label:'Cinder Park',title:'The circuit.'},
 {key:'fell',label:'Cinder Fell, a stage',title:'A rally’s stage in the hills, run one car at a time a minute apart.'},
];
const courseText=(k        )=>{const T=C.layout(k);return k==='fell'
 ?T.name+': a rally’s stage of '+(T.L/1000).toFixed(2)+' km, closed for it: gravel along the valley, a climb up the fell in four hairpins to 84 m, an earth track over the col at about 100 m, a descent in two more hairpins, and home. No fence, no gravel traps: off the road is the hillside as the day has it. One car at a time, a minute apart, each timed from his own start.'
 :T.name+': '+(T.L/1000).toFixed(2)+' km of made road ten metres wide, a main straight, a fast first corner, two sweepers over a crest, a back straight down a hill into a hairpin, a chicane and the last corner. Two patrol cars, 298 kW and 2.2 tonnes, on their own tyres, brakes and gearboxes.';};
const pick     ={race:RACES[0],laps:3,day:DAYS[0],sky:SKIES[0],grid:GRIDS[0],course:COURSES[0],last:null};
const scr=el('div');scr.id='circuitPick';
{
 const box=el('div','cp');
 const cpText=el('p','cp-text',courseText('park'));
 box.append(el('h2',null,'THE CIRCUIT'),cpText);
 /* (Two wheels round 7.374) the course; the stage is run once round unless asked */
 const courses=el('div','cp-row cp-courses');
 for(const k of COURSES){const b=el('button',null,k.label);b.dataset.c=k.key;b.title=k.title;b.onclick=()=>{pick.course=k;if(k.key!=='park')pick.laps=1;paintPick();};courses.append(b);}
 box.append(courses);
 box.append(el('h3',null,'WHO RACES'));
 const opts=el('div','cp-opts');
 for(const r of RACES){const b=el('button',null,r.label);b.onclick=()=>{pick.race=r;if(r.handicap)pick.laps=1;if(r.laps)pick.laps=r.laps;if(r.course)pick.course=COURSES.find((k)=>k.key===r.course)||pick.course;paintPick();};b.dataset.k=r.key;opts.append(b);}
 box.append(opts,el('h3',null,'LAPS'));
 const laps=el('div','cp-row');
 for(const n of LAPS){const b=el('button',null,String(n));b.dataset.n=String(n);b.onclick=()=>{pick.laps=n;paintPick();};laps.append(b);}
 box.append(laps,el('h3',null,'THE DAY'));
 const days=el('div','cp-row cp-days');
 for(const d of DAYS){const b=el('button',null,d.label);b.dataset.d=d.key;b.title=d.title;b.onclick=()=>{pick.day=d;paintPick();};days.append(b);}
 box.append(days);
 box.append(el('h3',null,'THE SKY'));
 const skies=el('div','cp-row cp-skies');
 for(const k of SKIES){const b=el('button',null,k.label);b.dataset.k=k.key;b.title=k.title;b.onclick=()=>{pick.sky=k;paintPick();};skies.append(b);}
 box.append(skies);
 box.append(el('h3',null,'THE GRID (LIGHTS OUT)'));
 const grids=el('div','cp-row cp-grids');
 for(const g of GRIDS){const b=el('button',null,g.label);b.dataset.g=g.key;b.title=g.title;b.onclick=()=>{pick.grid=g;paintPick();};grids.append(b);}
 box.append(grids);
 const go=el('div','cp-go'),bClose=el('button',null,'CLOSE'),bGo=el('button','on','TO THE GRID →');
 bClose.onclick=close;bGo.onclick=()=>launch(pick.race,pick.laps,pick.day,pick.sky,pick.grid,pick.course);
 go.append(bClose,bGo);box.append(go);
 scr.append(box);
 scr.onclick=(e     )=>{if(e.target===scr)close();};
}
document.body.append(scr);
addEventListener('keydown',e=>{if(e.key==='Escape'&&scr.classList.contains('on')){e.preventDefault();close();}});
function paintPick(){
 for(const b of scr.querySelectorAll('.cp-courses button'))b.classList.toggle('on',b.dataset.c===pick.course.key);
 const tx=scr.querySelector('.cp-text');if(tx)tx.textContent=courseText(pick.course.key);
 for(const b of scr.querySelectorAll('.cp-opts button'))b.classList.toggle('on',b.dataset.k===pick.race.key);
 for(const b of scr.querySelectorAll('.cp-row button[data-n]'))b.classList.toggle('on',+b.dataset.n===pick.laps);
 for(const b of scr.querySelectorAll('.cp-days button'))b.classList.toggle('on',b.dataset.d===pick.day.key);
 for(const b of scr.querySelectorAll('.cp-skies button'))b.classList.toggle('on',b.dataset.k===pick.sky.key);
 for(const b of scr.querySelectorAll('.cp-grids button'))b.classList.toggle('on',b.dataset.g===pick.grid.key);
}
function open(){paintPick();scr.classList.add('on');}
function close(){scr.classList.remove('on');}

/* ---- the camera and the wheel ------------------------------------------------------------------------------------- */

const board={open:true,watch:null,el:el('div'),tab:el('button',null,'THE RACE')};
board.el.id='raceBoard';board.tab.id='raceBoardTab';board.tab.title='The race: the lap, the positions, the gaps.';
const vOf=(s     ,no     )=>{const c=s.race.cars.find((q     )=>q.no===no);return c?s.vehicles.find((v     )=>v.id===c.vid):null;};
function watch(no     ){
 const s=live();if(!s)return;
 board.watch=no;
 const v=vOf(s,no);if(!v||!window.CinderPOV)return;
 try{
  if(window.CinderDrive&&CinderDrive.active()&&CinderDrive.vehicle()!==v)CinderDrive.letGo();
  CinderPOV.enter(v);
  if(window.CinderGL&&CinderGL.pov&&CinderGL.pov.target===v)CinderGL.pov.mode='chase';
 }catch(e){}
 paint();
}
function takeWheel(no     ){
 const s=live();if(!s)return;
 const v=vOf(s,no);if(!v)return;
 if(window.CinderDrive&&CinderDrive.active()){CinderDrive.letGo();paint();return;}
 if(!window.CinderPOV||!CinderPOV.active()||!window.CinderGL||CinderGL.pov.target!==v)watch(no);
 try{if(window.CinderDrive)CinderDrive.take(v);}catch(e){}
 paint();
}

function launch(race     ,laps     ,day     ,sky     ,grid      ,course      ){
 grid=grid||GRIDS[0];
 course=course||COURSES[0];
 sky=sky||SKIES[0];
 close();
 day=day||DAYS[0];
 pick.last={race,laps,day,sky,grid,course};
 const seed=typeof freshSeed==='function'?freshSeed():1;
 launchOperation(seed,true,{mode:'sandbox',environment:'barren',weather:'CLEAR',timeOfDay:'day',squads:2,mapSize:240,drones:sky.level,...day.set,
  circuit:{track:course.key,laps,interval:race.interval,handicap:!!race.handicap,grid:race.grid?grid.key:undefined,cars:race.cars.map((c     )=>({skill:c.skill,player:!!c.player,cls:c.cls||'patrolcar'}))}});
 /* the sandbox's launch pauses for its editor (sandbox-ui.js): a race runs; and the card of the battle before it
    (colours-ui.js's opposing forces) is put away, nobody being opposed here */
 try{labPlacing=false;}catch(e){}
 try{paused=false;}catch(e){}
 const op=document.getElementById('ccOpfor');if(op)op.classList.add('hidden');
 const s=live();if(!s)return;
 board.open=true;
 const you=s.race.cars.find((c     )=>c.player);
 watch(you?you.no:s.race.cars[s.race.cars.length-1].no);
 if(you)setTimeout(()=>takeWheel(you.no),50);
 paint();
}

/* ---- the board ---------------------------------------------------------------------------------------------------- */

const B=board.el,head=el('div','rb-top'),sub=el('div','rb-sub'),lights=el('div','rb-lights'),table=el('table'),carLine=el('div','rb-car'),tools=el('div','rb-tools'),log=el('div','rb-log');
for(let i=0;i<5;i++)lights.append(el('i'));
const mk=(text     ,title     ,fn     )=>{const b=el('button',null,text);b.title=title;b.onclick=fn;tools.append(b);return b;};
const bWheel=mk('TAKE THE WHEEL (F)','Drive the car the camera is on: F, or this (W S A D, SPACE the handbrake, F again to let go).',()=>{if(board.watch!=null)takeWheel(board.watch);});
const bAgain=mk('AGAIN','The same race again.',()=>{if(pick.last)launch(pick.last.race,pick.last.laps,pick.last.day,pick.last.sky,pick.last.grid,pick.last.course);});
mk('RACES','Choose another race.',open);
mk('FOLD','Fold the board to a tab.',()=>{board.open=false;paint();});
const follow=el('div','rb-tools');
B.append(head,sub,lights,table,carLine,follow,tools,log);
board.tab.onclick=()=>{board.open=true;paint();};
document.body.append(B,board.tab);
if(window.CinderPanels&&CinderPanels.register)CinderPanels.register({id:'raceBoard',el:B,label:'The race board'});

const clock=(t     )=>C.clock(t);
/* a car's colour, the stripe along its doors (racing.ts c.colour, the same the drawing paints), as a swatch */
const swatch=(c     )=>{const i=el('i','sw');i.style.background=c.colour||'#888';return i;};
let followKey='';
function paint(){
 const s=live();
 document.body.classList.toggle('race-on',!!s);
 B.classList.toggle('on',!!s&&board.open);
 board.tab.classList.toggle('on',!!s&&!board.open);
 if(!s)return;
 const R=s.race,lead=R.cars.find((c     )=>c.pos===1);
 const lapNow=lead?Math.min(R.laps,lead.laps+(lead.finished?0:1)):1;
 head.textContent='';
 head.append(el('span',null,R.name.toUpperCase()),el('span',null,R.state==='finished'?'FINISHED':R.state==='grid'?'ON THE GRID':'LAP '+lapNow+' / '+R.laps));
 sub.textContent=(R.L/1000).toFixed(2)+' km'+(R.road?' of '+R.road.name:'')+' · theoretical lap '+clock(R.theory)+(R.overtakes?' · overtakes '+R.overtakes:'');
 /* the lights: one more each second of the last five, all out at the start */
 /* (Lights out) one on each second from the grid, as the race lit them, all out after the hold */
 const left=R.go-s.time,lit=R.state!=='grid'?0:R.lights?R.lights.on.filter((t     )=>s.time>=t).length:Math.max(0,Math.min(5,Math.floor(5-left)+1));
 lights.style.display=R.state==='grid'?'flex':'none';
 [...lights.children].forEach((x,i)=>x.classList.toggle('lit',i<lit));
 /* the table */
 table.textContent='';
 const hr=el('tr');for(const h of ['P','CAR','LAP','LAST','BEST','GAP'])hr.append(el('th',null,h));table.append(hr);
 const order=R.order.map((no     )=>R.cars.find((c     )=>c.no===no)).filter(Boolean);
 for(const c of order){
  const tr=el('tr');if(c.no===board.watch)tr.className='watched';
  /* (7.28) in a race of every vehicle, each is named by what it is; one still held by its handicap shows when it goes */
  const what=(R.handicap||R.cars.some((q     )=>q.cls!==c.cls))&&S.vehicleClasses[c.cls]?S.vehicleClasses[c.cls].name+' · ':'';
  const nm=el('td','n');nm.append(swatch(c),document.createTextNode('#'+c.no+' '+what+c.name+' '),el('em',null,c.player?'you':c.level));
  const wait=R.handicap&&R.state!=='grid'&&!c.finished&&s.time<R.go+(c.hcp||0)?'in '+Math.ceil(R.go+(c.hcp||0)-s.time)+' s':'';
  const st=c.retired?'out':c.finished?'flag':wait||(c.mode==='spin'||c.mode==='turn'||c.mode==='unstick'?'off':c.mode==='rejoin'?'back on':'');
  tr.append(el('td',null,String(c.pos)),nm,el('td',null,(c.finished?R.laps:Math.min(R.laps,c.laps+1))+'/'+R.laps),el('td',null,clock(c.last)),el('td',null,clock(c.best)),
   el('td',null,st||(c.pos===1?'—':'+'+c.gap.toFixed(1))));
  tr.style.cursor='pointer';tr.onclick=()=>watch(c.no);
  table.append(tr);
 }
 /* the car the camera is on */
 const w=R.cars.find((c     )=>c.no===board.watch),v=w?vOf(s,w.no):null,d=v&&v.chd;
 carLine.textContent='';
 if(w)carLine.append(swatch(w),document.createTextNode('#'+w.no+' '+Math.round(w.speed*3.6)+' km/h'+(d?' · gear '+d.gear+' · '+Math.round(d.rpm)+' rpm':'')+(w.cur&&w.cur.length?' · sectors '+w.cur.map((x     )=>x.toFixed(1)).join(' / '):'')));
 /* follow buttons, made again only when the cars change */
 const key=R.cars.map((c     )=>c.no).join(',');
 if(key!==followKey){followKey=key;follow.textContent='';for(const c of R.cars){const b=el('button');b.append(swatch(c),document.createTextNode('FOLLOW #'+c.no));b.dataset.no=String(c.no);b.title='The camera behind '+c.name+'.';b.onclick=()=>watch(c.no);follow.append(b);}}
 for(const b of follow.children)b.classList.toggle('on',+b.dataset.no===board.watch);
 const driving=!!(window.CinderDrive&&CinderDrive.active());
 bWheel.textContent=driving?'LET GO (F)':'TAKE THE WHEEL (F)';bWheel.classList.toggle('on',driving);
 bAgain.disabled=!pick.last;
 /* the log */
 log.textContent='';
 for(const e of R.events.slice(0,4)){const r=el('div');r.append(el('em',null,clock(Math.max(0,e.t-R.go))),document.createTextNode(e.text));log.append(r);}
}
setInterval(paint,250);

window.CinderCircuit={open,close,launch,watch,takeWheel,races:RACES,days:DAYS,skies:SKIES,board};
})();
