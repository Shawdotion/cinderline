/* GENERATED from src/sand-samples.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Ready-made things for the sand table (7.406): pieces to put down whole (a bunker, a checkpoint, a yard of containers), maps
   to play and to pull apart, and a planned house taken to pieces. All of it is data the table could have drawn: each piece
   is a list of items round its own middle, each sample a record as map-doc.ts keeps one. */
(function(){
'use strict';
const WN     =window,S=WN.CinderSim&&WN.CinderSim.Simulation,T=WN.CinderSandTable;if(!S||!T)return;
const PI=Math.PI,Q=PI/2;
/* shorthand for a list of items */
const wall=(p            ,stuff         ,o      )=>({t:'wall',p,stuff:stuff||'panel',...(o||{})}),ring=(x        ,y        ,w        ,d        ,stuff         ,o      )=>wall([[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]],stuff,{closed:true,...(o||{})}),
 prop=(k        ,x        ,y        ,yaw         ,o      )=>({t:'prop',k,x,y,yaw:yaw||0,...(o||{})}),block=(x        ,y        ,w        ,d        ,h        ,stuff         ,o      )=>({t:'block',x,y,w,d,h,stuff:stuff||'barrier',...(o||{})}),
 door=(s        ,w         )=>({how:'door',s,w:w||1,top:2.1}),gap=(s        ,w        )=>({how:'gap',s,w}),win=(s        ,w         ,o      )=>({how:'window',s,w:w||1.4,sill:.95,head:2.05,...(o||{})}),port=(s        )=>({how:'port',s,w:.5,sill:1.1,head:1.5}),
 lamp=(x        ,y        ,k         ,o      )=>({t:'lamp',x,y,k:k||'work',...(o||{})}),plan=(x        ,y        ,w        ,d        ,o      )=>({t:'plan',x,y,w,d,...(o||{})}),men=(side        ,who        ,x        ,y        ,yaw        ,o      )=>({t:'men',side,who,x,y,yaw,n:S.mapWho[who].n,...(o||{})}),
 tree=(k        ,x        ,y        ,seed         )=>({t:'tree',k,x,y,seed:seed||1+Math.round(Math.abs(x*7.3+y*3.1)*10)%999}),thing=(k        ,x        ,y        ,yaw         )=>({t:'thing',k,x,y,yaw:yaw||0}),car=(x        ,y        ,yaw        ,tint         )=>({t:'car',x,y,yaw,...(tint?{tint}:null)});

/* ---- pieces -------------------------------------------------------------------------------------------------------------- */
const P     =T.pieces={
 rooms:{label:'Two rooms',note:'A front room and a back room, a door between them',items:[ring(0,0,10,6,'panel',{open:[win(2.5,2),win(7.5,2),door(18.5,1),win(24,2)]}),wall([[0,-3],[0,3]],'panel',{open:[door(3)]}),plan(0,0,10.4,6.4)]},
 shoot:{label:'Kill house',note:'Four rooms on a passage',items:[ring(0,0,14,11,'panel',{open:[win(3,2),win(11,2),door(19.5,1.2),win(28,2),win(36,2),door(44.5,1.2)]}),wall([[-7,-1],[7,-1]],'panel',{open:[door(3.5),door(10.5)]}),wall([[-7,1],[7,1]],'panel',{open:[door(4.5),door(9.5)]}),wall([[0,-5.5],[0,-1]],'panel',{open:[door(2.2)]}),wall([[0,1],[0,5.5]],'panel'),plan(0,0,14.4,11.4),block(-4.5,-4,1.6,.8,1),block(4.5,4,1.2,1.2,1)]},
 bunker:{label:'Bunker',note:'Thick walls, loopholes on three sides, the way in behind',items:[ring(0,0,6,5,'block',{th:.6,h:2.3,open:[port(1.5),port(3),port(4.5),port(7.2),port(9.6),{how:'door',s:14,w:1,top:1.95},port(18.6),port(20.8)]}),plan(0,0,6.8,5.8,{roof:true,n:'The bunker'}),wall([[1.4,4.2],[-1.4,4.2]],'sandbags',{h:1.5})]},
 nest:{label:'Gun nest',note:'Sandbags on three sides, open at the back',items:[wall([[-2,1.6],[-2,-1.4],[2,-1.4],[2,1.6]],'sandbags',{h:1.05}),thing('ammo',-1.1,.9),thing('ammo',1.2,.9,.4)]},
 strong:{label:'Strongpoint',note:'A ring of sandbags with two ways in, wire round it',items:[ring(0,0,12,10,'sandbags',{h:1.15,open:[gap(6,1.6),gap(28,1.6)]}),wall([[-2,2],[2,2]],'sandbags',{h:1.1}),{t:'wire',p:[[-9,-8.5],[9,-8.5],[9,8.5],[-9,8.5],[-9,-8.5]],gaps:[.13,.63]},prop('crates',3.6,0),prop('emplacement',0,-3)]},
 check:{label:'Checkpoint',note:'Barriers to weave through, a hut, a light',items:[prop('barrier',-7,-1.6,Q),prop('barrier',-2.5,1.6,Q),prop('barrier',2.5,-1.6,Q),prop('barrier',7,1.6,Q),prop('hedgehog',-10.5,2.6),prop('hedgehog',10.5,-2.6),ring(0,7,3,2.6,'timber',{h:2.4,open:[win(1.5,1.4),door(4.3,.9),win(7.1,1.2),win(9.9,1.2)]}),wall([[-4,4.2],[4,4.2]],'sandbags'),lamp(-3,5.4,'flood',{yaw:-Q,z:4})]},
 yard:{label:'Containers',note:'Eight of them, with lanes between',items:[prop('container',-8,-6),prop('container',0,-6),prop('container',8,-6),prop('container',-4.5,-1,Q),prop('container',4.5,-1,Q),prop('container',-8,5),prop('container',8,5),prop('container',0,6),prop('container',-8,-6,0,{z:2.6}),prop('pallet',-1.2,1),prop('pallet',.4,1.300),prop('barrel',7,1.4),prop('barrel',7.7,1.7)]},
 market:{label:'Market',note:'Two rows of stalls',items:[-8,-4,0,4,8].flatMap((x,k)=>[prop('stall',x,-3.2),prop('stall',x+1,3.2,PI),...(k%2?[prop('crates',x+2,-.4,.3,{s:.7})]:[])])},
 trench:{label:'Fire trench',note:'Kinked, with a way back and wire in front',items:[{t:'trench',p:[[-14,0],[-9,0],[-9,2.4],[-4,2.4],[-4,0],[3,0],[3,2.4],[8,2.4],[8,0],[14,0]],w:1.4,depth:1.6},{t:'trench',p:[[3,2.4],[3,8],[6,8],[6,13]],w:1.4,depth:1.6},{t:'wire',p:[[-16,-14],[-2,-15],[16,-13]],gaps:[.46]}]},
 holes:{label:'Shell holes',note:'Ground that has been fired over',items:[[0,0,3],[6,-3,2.2],[-5,3,2.6],[3,6,1.8],[-7,-4,1.700],[9,3,2.4],[-1,-7,2]].map(([x,y,r])=>({t:'crater',x,y,r,h:r*.36}))},
 farm:{label:'Farmstead',note:'House, barn, yard walls, a well',items:[{t:'house',x:-9,y:-7,w:11,d:8,kind:'house',stuff:'brick',storeys:2,seed:21,front:'s'},{t:'house',x:10,y:-6,w:14,d:9,kind:'warehouse',stuff:'wood',seed:5,front:'s'},wall([[-16,-2],[-16,11],[-3,11]],'stone'),wall([[3,11],[18,11],[18,0]],'stone'),prop('well',-3,2),prop('cart',7,5,.5),prop('hay',12,3),prop('hay',14.4,3.300,.1),prop('hay',13,3.1,0,{z:1.5}),prop('woodpile',-14.5,3,Q)]},
 orchard:{label:'Orchard',note:'Fruit trees in rows',items:[-10,-5,0,5,10].flatMap(x=>[-7.5,-2.5,2.5,7.5].map(y=>tree(x%10?'fruit':'apple',x,y)))},
 garden:{label:'Hedged garden',note:'Seen into only at its gate',items:[ring(0,0,14,10,'hedge',{open:[gap(31,1.8)]}),tree('fruit',-4,-2.4),tree('fruit',4.4,-2),{t:'bush',x:-4.600,y:2.600,r:1.1,h:1.5},prop('bench',1.5,-3.6),prop('shed',5.2,3)]},
 fuel:{label:'Fuel point',note:'Tanks behind a wall, and a light over them',items:[prop('tank',-3,-2),prop('tank',3,-2),prop('barrel',-.5,1.2),prop('barrel',.2,1.300),prop('barrel',-.1,1.900),prop('barrel',3.4,1.4),wall([[-7,-5],[-7,4],[-2,4]],'low'),wall([[2,4],[7,4],[7,-5]],'low'),lamp(0,3.4,'street')]},
 facade:{label:'Shot-out front',note:'A house front with nothing behind it',items:[wall([[-7,0],[7,0]],'brick',{h:5.6,open:[win(2,1.4),{how:'door',s:5.5,w:1.2,top:2.2},win(9,1.4),win(12,1.4)]}),wall([[-7,0],[-7,4]],'brick',{h:3.2}),wall([[7,0],[7,2.4]],'brick',{h:2}),prop('rubble',4,2.6),prop('rubble',-3,3,.8,{s:.8}),prop('rubble',0,-2.4,.3,{s:.7})]},
 lanes:{label:'Cover, staggered',note:'Something to run to every six metres',items:[[-9,-4],[-3,0],[-9,4],[3,-4],[9,0],[3,4],[-15,0],[15,-4],[15,4]].map(([x,y],k)=>prop(k%3?'barrier':'crates',x,y,k%3?Q:0))}
};
void P;

/* ---- maps to play, and to pull apart --------------------------------------------------------------------------------------- */
const doc=(name        ,note        ,o     )=>({format:'cinderline-map',v:1,name,note,look:{biome:'summer',time:'day',weather:'CLEAR'},ground:{},rule:{how:'last'},...o});
const rough=(w        ,h        ,s        ,f                               )=>{const nx=Math.floor(w/s)+1,ny=Math.floor(h/s)+1,a=new Int16Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)a[j*nx+i]=Math.round(f(i*s,j*s)*100);return{s,nx,ny,d:S.mapPackHeights(a)};};
const bell=(x        ,y        ,cx        ,cy        ,r        )=>Math.exp(-((x-cx)**2+(y-cy)**2)/(r*r));
/* pieces set down in a map: moved, and turned by quarters */
const at=(k        ,x        ,y        ,turn         )=>P[k].items.map((i     )=>{const q=S.mapItem({...i,id:'i0'});let o=turn?T.turn(q,turn*Q,0,0):q;o=T.shift(o,x,y,true);const {id,...r}=o;void id;return{...r,g:k+Math.round(x)+'x'+Math.round(y)};});

T.samples=[
 {line:'The arena\'s kill house, changed: a way in at the back, a wall knocked through, and two of the four who hold it waiting outside until they hear a shot.',doc:()=>{
  const d=S.mapTidy(S.mapFromArena({floor:'cell',problem:'house',match:'6:2',tiers:['regular','regular'],arms:'rifles',lights:'on'},1)),id=(p     )=>d.items.find(p),W=(x0        ,y0        ,x1        ,y1        )=>id((i     )=>i.t==='wall'&&i.p[0][0]===x0&&i.p[0][1]===y0&&i.p[1][0]===x1&&i.p[1][1]===y1);
  const east=W(38,16,38,34),spine=W(22,26.75,22,34),mid=W(20,16,20,23.25);
  if(east)east.open=[win(2.6,1.6),door(9,1.6),win(15,3)];             // the way in at the back, and a window either side of it
  if(spine)spine.open=[gap(4.4,2.6)];                                   // knocked through
  if(mid)mid.open=[door(1.4),win(5.2,1.6)];
  d.items.push(wall([[42,19],[42,24]],'low'),wall([[43.5,27],[43.5,32]],'low'),prop('crates',41,34),prop('barrel',44.5,21),
   men(1,'fireteam',45.4,22,PI,{n:2,form:'file',name:'The two outside',job:{how:'clear',at:'b0',wake:{how:'shot'}}}),{t:'text',x:45.4,y:18.4,s:'They come in at the back once they hear a shot'});
  return{...d,id:'map',name:'The kill house, with a back way in',note:'Six of blue clear the house. Two of red are in it, and two more wait outside for the first shot.'};}},
 {line:'A river in summer, one bridge and a ford upstream. A section holds the far bank from a house and a trench; two come for it, one down the road with a gun truck and one by the ford.',doc:()=>{
  const w=230,h=150,D=doc('The bridge','Take the far end of the bridge and keep it twenty seconds. The ford upstream is slower, and out of sight of the gun.',{base:{how:'open',w,h,edge:'open'},style:'battle',
   ground:{h:rough(w,h,4,(x,y)=>5*bell(x,y,206,24,44)+3.4*bell(x,y,30,130,38)+2.6*bell(x,y,24,26,30)+.5*Math.sin(x/17)*Math.sin(y/13))},
   items:[{id:'river',t:'river',p:[[128,-6],[121,34],[130,74],[122,112],[129,156]],w:15,depth:2.2,curve:true,fords:[.22],bridges:[{s:.5,w:7}]},
    {id:'road',t:'road',p:[[-4,82],[60,78],[126,74.500],[176,72],[234,80]],w:6,surface:'asphalt',curve:true},{id:'lane',t:'road',p:[[176,72],[184,46],[178,18]],w:3.500,surface:'gravel',curve:true},
    {id:'far',t:'goal',n:'The far end',x:148,y:73,w:18,d:20},
    {id:'h1',t:'house',x:160,y:56,w:11,d:9,kind:'house',stuff:'brick',storeys:2,seed:33,front:'s'},{id:'h2',t:'house',x:170,y:92,w:12,d:9,kind:'house',stuff:'brick',storeys:1,seed:8,front:'n'},{id:'h3',t:'house',x:196,y:58,w:16,d:10,kind:'warehouse',stuff:'wood',seed:4,front:'s'},
    {id:'tr',t:'trench',p:[[141,90],[146,90],[146,93],[152,93],[152,99]],w:1.400,depth:1.500},wall([[139,64],[139,56]],'sandbags',{h:1.1}),wall([[142,82],[147,82]],'sandbags',{h:1.1}),
    prop('barrier',141,71,Q),prop('barrier',145,76.500,Q),prop('hedgehog',104,71),prop('hedgehog',99,82),car(92,79.6,.1),car(182,75.8,PI+.08,'#3a5f86'),
    {id:'wo1',t:'wood',x:44,y:40,r:19,seed:5,dens:1},{id:'wo2',t:'wood',x:92,y:22,r:15,seed:9,dens:1.2},{id:'wo3',t:'wood',x:62,y:122,r:17,seed:3,dens:1},{id:'wo4',t:'wood',x:200,y:118,r:22,seed:12,dens:.9},
    wall([[70,62],[104,60]],'hedge'),wall([[70,94],[108,96]],'stone'),{t:'patch',k:'grove',x:112,y:32,r:8},{t:'bush',x:113,y:62,r:1.6},{t:'bush',x:112,y:90,r:1.8},{t:'bush',x:138,y:40,r:1.5},
    {id:'gun',...men(1,'gun',159,61.6,PI,{name:'The gun in the house',job:{how:'hold',at:'h1'},grade:'veteran'})},{id:'dig',...men(1,'fireteam',148,93,PI,{name:'In the trench',job:{how:'hold'},stance:'crouch'})},{id:'res',...men(1,'fireteam',197,70,PI,{name:'The reserve',job:{how:'take',at:'far',wake:{how:'zone',at:'far'}}})},
    {id:'ma',...men(0,'section',34,76,0,{name:'First section',form:'file',gap:3,job:{how:'take',at:'far'}})},{id:'mb',...men(0,'section',96,18,0,{name:'Second section, by the ford',form:'loose',gap:2.500,job:{how:'patrol',path:[[112,31],[136,31],[150,50],[148,70]],pace:'run'}})},{id:'mg',...men(0,'gun',88,60,0,{name:'Fire support',job:{how:'hold'}})},
    {id:'truck',t:'vehicle',k:'guntruck',side:0,x:24,y:80,yaw:0,job:{how:'take',at:'far'}}],
   sides:[{name:'The Compact',army:'coalition',men:0,grade:'regular',arms:'kit',job:{how:'take',at:'far'}},{name:'The Fifth',army:'legion',men:0,grade:'regular',arms:'kit',job:{how:'hold'}}],rule:{how:'take',side:0,at:'far',need:.3,secs:20,limit:600}});return D;}},
 {line:'Night, mud and wire. Eight go in through one gap to clear forty metres of trench, before the men in the dugouts behind it are up.',doc:()=>{
  const w=150,h=110,holes=[[46,40,2.6],[52,66,3],[60,30,2.2],[64,52,2.8],[57,80,2.4],[72,42,2.2],[70,72,2.6],[40,56,2],[78,58,1.9],[66,88,2.4],[50,20,2.4]].map(([x,y,r],k)=>({id:'cr'+k,t:'crater',x,y,r,h:r*.38}));
  return doc('The raid','Clear the trench, and be gone before it is light. One gap in the wire. The men in the dugouts wake at the first shot.',{base:{how:'open',w,h,edge:'open'},look:{biome:'thaw',time:'night',weather:'CLEAR',month:3},style:'battle',
   ground:{h:rough(w,h,3,(x,y)=>.5*Math.sin(x/9)*Math.cos(y/8)+1.300*bell(x,y,100,55,30)),paint:[{kind:'earth',line:[[30,55],[95,55]],width:80}]},
   items:[...holes,{id:'mud1',t:'patch',k:'mud',x:60,y:60,r:11},{id:'mud2',t:'patch',k:'mud',x:50,y:34,r:8},
    {id:'fire',t:'trench',p:[[96,30],[96,38],[99,38],[99,46],[96,46],[96,56],[99,56],[99,64],[96,64],[96,76]],w:1.500,depth:1.700},{id:'back',t:'trench',p:[[99,51],[108,51],[108,58],[120,58]],w:1.400,depth:1.700},
    {id:'wire',t:'wire',p:[[83,24],[82,42],[84,58],[82,82]],side:1,gaps:[.6]},{id:'hole',t:'goal',n:'The trench',x:98,y:53,w:10,d:46},
    ring(124,58,7,6,'timber',{h:2.2,b:'dug',open:[{how:'door',s:23,w:1.2,top:2}]}),{id:'dug',t:'plan',x:124,y:58,w:7.400,d:6.400,roof:true,n:'The dugout'},wall([[120,52.500],[128.500,52.500],[128.500,63.500],[120,63.500]],'bund',{h:1.600}),
    tree('dead',38,26),tree('dead',70,96),tree('dead',118,84),tree('dead',20,70),prop('emplacement',97.500,30.500,Q),lamp(122.500,57,'room',{z:2}),
    {id:'raid',...men(0,'section',16,58,0,{name:'The raiders, silent until found',form:'file',gap:2,grade:'elite',roe:'hold',job:{how:'take',at:'hole'}})},{id:'cov',...men(0,'gun',34,40,.2,{name:'Covering gun',job:{how:'hold',wake:{how:'shot'}},roe:'hold',stance:'prone'})},
    {id:'sen',...men(1,'rifles',97,42,PI,{n:2,name:'Sentries',job:{how:'hold'},form:'file',gap:4})},{id:'se2',...men(1,'rifles',97,66,PI,{n:2,name:'Sentries, right',job:{how:'hold'},form:'file',gap:4})},{id:'sle',...men(1,'fireteam',124,58,PI,{n:4,name:'In the dugout',job:{how:'take',at:'hole',wake:{how:'shot'}},form:'loose',gap:1.500})}],
   sides:[{name:'The raiders',army:'coalition',men:0,grade:'elite',arms:'kit',job:{how:'take',at:'hole'}},{name:'The line',army:'federation',men:0,grade:'regular',arms:'kit',job:{how:'hold'}}],rule:{how:'take',side:0,at:'hole',need:.5,secs:8,limit:420}});}},
 {line:'A farm in deep snow, held by a section until help comes. A platoon comes for it over open fields or down the line of the wood.',doc:()=>{
  const w=200,h=150;return doc('The farm','Hold the farm five minutes. There is one wood that comes close, and a stone wall that does not.',{base:{how:'open',w,h,edge:'open'},look:{biome:'winter',time:'dusk',weather:'SNOWFALL',month:1},style:'battle',
   ground:{h:rough(w,h,4,(x,y)=>3.6*bell(x,y,132,70,46)+2.4*bell(x,y,40,24,34)+1.8*bell(x,y,60,128,30)+.35*Math.sin(x/14)*Math.sin(y/12))},
   items:[...at('farm',134,72).map((i     )=>i.t==='house'&&i.storeys===2?{...i,id:'fh'}:i),{id:'yard',t:'goal',n:'The farm',x:134,y:74,w:42,d:32},{id:'lane',t:'road',p:[[134,150],[136,112],[133,88]],w:3,track:true,curve:true},
    {id:'w1',t:'wood',x:70,y:46,r:20,seed:3,dens:1.1,k:'conifer'},{id:'w2',t:'wood',x:96,y:36,r:12,seed:6,dens:1.2,k:'conifer'},{id:'w3',t:'wood',x:176,y:30,r:18,seed:9,dens:1},{id:'w4',t:'wood',x:30,y:112,r:17,seed:14,dens:1},
    wall([[62,92],[104,86]],'stone'),wall([[104,86],[108,102]],'stone'),tree('birch',112,60),tree('birch',117,108),tree('birch',150,112),tree('broadleaf',154,48),
    wall([[116,66],[116,73]],'sandbags'),wall([[126,86.500],[131,86.500]],'sandbags'),
    {id:'gun',...men(1,'gun',122.500,73.500,PI,{name:'The gun in the house',job:{how:'hold',at:'fh'},grade:'veteran'})},{id:'gar',...men(1,'fireteam',120.600,79,PI,{name:'Along the west wall',form:'line',gap:2,job:{how:'hold'}})},{id:'ga2',...men(1,'fireteam',130,81,2.2,{name:'Along the south wall',form:'loose',gap:2,job:{how:'hold'}})},{id:'help',...men(1,'section',176,76,PI,{name:'The relief',form:'file',gap:2.500,late:{how:'time',n:180},job:{how:'take',at:'yard'}})},
    {id:'a1',...men(0,'section',44,40,0,{name:'First section, by the wood',form:'loose',gap:3,job:{how:'take',at:'yard'}})},{id:'a2',...men(0,'section',24,94,0,{name:'Second section',form:'loose',gap:3,job:{how:'take',at:'yard'}})},{id:'a3',...men(0,'section',30,66,0,{name:'Third section, once it starts',form:'loose',gap:3,job:{how:'take',at:'yard',wake:{how:'shot'}}})},{id:'ag',...men(0,'gun',58,90,0,{name:'Fire support',job:{how:'hold'}})}],
   sides:[{name:'The platoon',army:'federation',men:0,grade:'regular',arms:'kit',job:{how:'take',at:'yard'}},{name:'The garrison',army:'militia',men:0,grade:'veteran',arms:'kit',job:{how:'hold',at:'yard'}}],rule:{how:'hold',side:1,at:'yard',need:.3,secs:10,limit:300}});}},
 {line:'A market street an hour after everybody left it: stalls, parked cars, four houses, and a section at either end that has heard the other is there.',doc:()=>{
  const w=130,h=90;return doc('Market street','Two sections, one street. Find them before they find you.',{base:{how:'open',w,h,edge:'open'},look:{biome:'arid',time:'day',weather:'CLEAR'},style:'arena',
   ground:{paint:[{kind:'flags',poly:[[44,34],[88,34],[88,57],[44,57]]}]},
   items:[{id:'st',t:'road',p:[[-3,46],[133,46]],w:8,surface:'setts',pave:2.5},{id:'al',t:'road',p:[[66,93],[66,50]],w:4,surface:'dirt'},...at('market',66,45.500),
    {id:'a',t:'house',x:36,y:28,w:14,d:11,kind:'house',stuff:'concrete',storeys:2,seed:4,front:'s'},{id:'b',t:'house',x:58,y:25,w:13,d:10,kind:'apartment',stuff:'concrete',storeys:3,seed:7,front:'s'},{id:'c',t:'house',x:84,y:27,w:15,d:12,kind:'office',stuff:'concrete',storeys:2,seed:2,front:'s'},{id:'d',t:'house',x:44,y:67,w:15,d:11,kind:'house',stuff:'brick',storeys:1,seed:19,front:'n'},{id:'e',t:'house',x:88,y:67,w:14,d:12,kind:'house',stuff:'brick',storeys:2,seed:28,front:'n',ruin:true},
    car(26,49,.05,'#8d3b36'),car(33,43,PI,'#3a5f86'),car(98,49.4,0,'#c9c4b4'),car(105,42.6,PI+.1),car(108,50.600,1.2,'#3a4046'),prop('kiosk',52,55.500),prop('barrier',18,45,Q),prop('barrier',113,46,Q),prop('bench',74,38,PI),prop('bin',76,38.500),tree('palm',48,39.4),tree('palm',84,53.500),tree('palm',74,54),prop('rubble',95,57.500),prop('rubble',81,58.600,.4,{s:.8})],
   sides:[{name:'Blue',army:'meridian',men:8,grade:'regular',arms:'kit',job:{how:'seek'}},{name:'Red',army:'militia',men:8,grade:'regular',arms:'kit',job:{how:'seek'}}],rule:{how:'last',limit:420}});}},
 {line:'A supply yard after dark: fences, containers, lamps that can be shot out. Four go for the store; two guards walk the wire, and the rest are asleep until somebody fires.',doc:()=>{
  const w=110,h=84,P2=[[32,20],[92,20],[92,66],[32,66]];return doc('The night shift','Get all four into the store. The lamps can be shot out. So can the guards, but not quietly.',{base:{how:'open',w,h,edge:'open'},look:{biome:'summer',time:'night',weather:'CLEAR'},style:'arena',
   ground:{paint:[{kind:'gravel',poly:P2}]},
   items:[wall(P2,'fence',{closed:true,h:2,open:[gap(83,5),gap(129,1.4)]}),{id:'store',t:'house',x:78,y:32,w:18,d:12,kind:'warehouse',stuff:'steel',seed:6,front:'s'},{id:'in',t:'goal',n:'The store',x:78,y:32,w:17,d:11},{id:'hut',t:'house',x:84,y:58,w:9,d:7,kind:'house',stuff:'wood',seed:3,front:'n'},
    ...at('yard',52,42),lamp(38,26,'flood',{yaw:.8,z:6}),lamp(90,46,'flood',{yaw:PI,z:6}),lamp(66,62,'street'),lamp(70,41,'work'),prop('crates',66,52),prop('crates',68,53.4,.3),prop('pallet',72,46),prop('tank',42,60),prop('barrel',45.500,60),prop('barrel',46.200,60.300),{t:'bush',x:27,y:30,r:1.500},{t:'bush',x:26,y:56,r:1.800},tree('broadleaf',22,42),tree('broadleaf',20,24),tree('birch',24,68),{id:'cop',t:'wood',x:9,y:42,r:9,seed:4,dens:1.200},
    {id:'in4',...men(0,'fireteam',13,46,0,{name:'The four',form:'file',gap:1.600,grade:'elite',job:{how:'cross',at:'in',pace:'sneak'}})},
    {id:'g1',...men(1,'rifles',36,30,Q,{n:1,name:'Guard, west',job:{how:'patrol',path:[[36,61],[60,62],[60,30],[36,30]],loop:true}})},{id:'g2',...men(1,'rifles',88,48,Q,{n:1,name:'Guard, east',job:{how:'patrol',path:[[88,42],[66,44],[66,62],[80,50]],loop:true}})},{id:'gs',...men(1,'rifles',84,58,-Q,{n:4,name:'In the hut',form:'loose',gap:1.500,job:{how:'seek',wake:{how:'shot'}}})}],
   sides:[{name:'The four',army:'coalition',men:0,grade:'elite',arms:'kit',job:{how:'cross',at:'in'}},{name:'The yard',army:'meridian',men:0,grade:'recruit',arms:'kit',job:{how:'hold'}}],rule:{how:'cross',side:0,at:'in',limit:420}});}}
];

/* ---- a planned house as walls of your own ------------------------------------------------------------------------------------
   The generator's plan of it (district-gen.ts), its walls line by line with the doors and windows cut in them, its floors and
   stairs as blocks, its furniture as things. What was said of the house (who clears it, who holds it) is said of the
   building the walls make. */
const EXT     ={brick:'brick',concrete:'block',wood:'timber',frame:'timber',steel:'steel'},INN     ={brick:'brick',concrete:'block',wood:'timber',frame:'stud',steel:'brick'},FIT     ={bed:'bunk',pew:'bench',altar:'counter'};
T.apart=(it     )=>{
 if(!it||it.t!=='house')return;const {plan: pl}=S.mapHousePlan(it),o=pl.outer,GEN=S.districtModel,r=S.mapPieces(sim,it.id),b=r&&r.buildings&&r.buildings[0],one=it.storeys<2,tall=one?Math.max(2.4,(b&&b.top||3.200)-.4):3,inn=Math.min(tall,GEN.interiorH+(b&&b.ceiling>3?.6:0)),g='g'+Math.floor(Math.random()*1e6).toString(36),out       =[];
 const w=o.x1-o.x0,d=o.y1-o.y0,rd=(v        )=>Math.round(v*1000)/1000;
 const cut=(x     ,h        )=>x.window?win(x.s,x.w,{glass:true,sill:x.window.sill!=null?x.window.sill:GEN.sill,head:Math.min(h,x.window.head!=null?x.window.head:GEN.head)}):{how:'door',s:x.s,w:x.w,...(h>2.2?{top:2.15}:null)};
 const level=(fp     ,z        )=>{
  const lines=[...S.districtWallLines(fp).values()],opens=(L     )=>[...fp.doors.filter((q     )=>q.axis===L.axis&&q.c===L.c).map((q     )=>({at:q.at,w:q.w})),...fp.windows.filter((q     )=>q.axis===L.axis&&q.c===L.c).map((q     )=>({at:q.at,w:q.w,window:q}))];
  const ext=lines.filter((L     )=>L.ext),plain=ext.length===4&&ext.every((L     )=>L.spans.length===1&&Math.abs(L.spans[0][1]-L.spans[0][0]-(L.axis==='h'?w:d))<.01),base     ={stuff:EXT[it.stuff]||'brick',h:rd(tall),th:GEN.exteriorT,...(z?{z}:null),b:z?undefined:it.id};
  if(plain){const list       =[];for(const L of ext)for(const q of opens(L)){const s=L.axis==='h'?(L.c===o.y0?q.at-o.x0:w+d+(o.x1-q.at)):L.c===o.x1?w+q.at-o.y0:2*w+d+(o.y1-q.at);list.push(cut({...q,s:rd(s)},tall));}out.push({t:'wall',closed:true,p:[[o.x0,o.y0],[o.x1,o.y0],[o.x1,o.y1],[o.x0,o.y1]],...base,open:list});}
  for(const L of lines){if(L.ext&&plain)continue;for(const [a,e] of L.spans){const h=L.ext?tall:inn,list=opens(L).filter(q=>q.at>a&&q.at<e).map(q=>cut({...q,s:rd(q.at-a)},h));out.push({t:'wall',p:L.axis==='h'?[[a,L.c],[e,L.c]]:[[L.c,a],[L.c,e]],...base,...(L.ext?null:{stuff:INN[it.stuff]||'brick',th:it.stuff==='frame'?.14:GEN.interiorT,h:rd(h)}),open:list});}}};
 level(pl,0);
 for(let k=1;k<it.storeys;k++){const up={...pl,doors:pl.doors.filter((q     )=>!q.exterior),windows:pl.windows.concat(pl.doors.filter((q     )=>q.exterior).map((q     )=>({axis:q.axis,c:q.c,at:q.at,w:Math.min(1.4,q.w)})))};level(up,3*k);
  for(const q of pl.rooms)out.push(block((q.x0+q.x1)/2,(q.y0+q.y1)/2,q.x1-q.x0-.1,q.y1-q.y0-.1,.22,'block',{z:3*k-.22}));}
 for(const q of pl.solid||[])out.push(block((q.x0+q.x1)/2,(q.y0+q.y1)/2,q.x1-q.x0-.3,q.y1-q.y0-.3,rd(tall*it.storeys),'block'));
 for(const q of sim.objects)if(q.mapItem===it.id&&q.hp>0&&q.furniture&&!(q.z>2)){const k=S.mapProps[q.furniture]?q.furniture:FIT[q.furniture]||(/crate/.test(q.furniture)?'crates':null);if(!k||!S.mapProps[k])continue;const D=S.mapProps[k];out.push(prop(k,rd(q.x),rd(q.y),(q.w<q.d)!==(D.w<D.d)?Q:0));}
 T.begin('take a house to pieces');T.remove([it.id]);
 T.add('',[{id:it.id,t:'plan',x:(o.x0+o.x1)/2,y:(o.y0+o.y1)/2,w:w+.6,d:d+.6,kind:it.kind,roof:!it.ruin,...(it.n?{n:it.n}:null)},...out].map((i     )=>({...i,g})));T.end();
 T.say('Its walls are your own now: '+out.length+' pieces, in one group (double-click for one of them)');
};
})();

               
