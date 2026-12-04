/* Built to carry 7.37.14: every load carrier as the parts it is built of. Shape and direction, not golden numbers:
   - each carrier has a build sheet whose parts weigh what such a lorry weighs, unladen and with its own fuel or water
   - the 3-tonner's weight is forward, over its cab and engine: its front axle carries more than half of it, and a load
     in its body raises its centre of mass, so it tips at a smaller sideways pull laden than empty
   - the body the battle drives is the sheet's: its mass and centre of mass, and a convoy lorry's men add to it
   - the parts are built where they can be: no two solid parts in one another, and the field transport's bogie tyres
     clear of each other
   node tests/test-carry-73714.cjs */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
for(const [,f] of fs.readFileSync(path.join(GAME,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){if(f==='portraits.js')break;require(path.join(GAME,f));}
const S=CinderSim.Simulation,LM=S.lorryModel,CH=S.chassisModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const cls={lorry:S.vehicleClasses.lorry,bowser:S.vehicleClasses.bowser,tender:S.vehicleClasses.tender,truck:S.truckClasses.truck,lowloader:S.truckClasses.lowloader};

test('Each carrier weighs what its parts weigh, in the band of its kind',()=>{
 const band={lorry:[5000,7000],truck:[5000,7000],lowloader:[9000,12500],bowser:[15000,20000],tender:[15000,22000]};
 for(const [k,c] of Object.entries(cls)){
  const sh=LM.sheetFor(c);assert.ok(sh&&sh.parts.length>30,k+' has a sheet');
  for(const p of sh.parts)assert.ok(p.m>0&&p.l>0&&p.w>0&&p.h>0,k+' '+p.k+' is a part with mass and size');
  const m=sh.kerb.m;assert.ok(m>band[k][0]&&m<band[k][1],k+' '+Math.round(m)+' kg');
 }
});

test('The 3-tonner carries its weight forward, and laden it tips sooner',()=>{
 const sh=LM.sheetFor(cls.lorry),M=sh.kerb,loads=LM.axleLoads(sh,M);
 assert.ok(M.cx>0.2,'centre of mass forward of the middle: '+M.cx.toFixed(2));
 assert.ok(loads[0]/(loads[0]+loads[1])>0.53,'front axle share '+(loads[0]/(loads[0]+loads[1])).toFixed(2));
 const D=sh.B.body,laden=LM.massOf(sh.parts,[{m:sh.payload,x:(D.x0+D.x1)/2,y:0,z:D.floor+.6,l:2,w:2,h:1.2}]);
 assert.ok(laden.cz>M.cz+0.15,'a load raises its centre: '+M.cz.toFixed(2)+' to '+laden.cz.toFixed(2));
 assert.ok(LM.tipG(sh,laden)<LM.tipG(sh,M)-0.1,'tips at '+LM.tipG(sh,M).toFixed(2)+' g empty, '+LM.tipG(sh,laden).toFixed(2)+' g laden');
});

test('The body the battle drives is the sheet: its mass, its centre, and a convoy lorry\'s men',()=>{
 S.settings={squads:2,mapSize:300,mode:'economy'};
 const s=new S(5);s.vehicles=[];s.transports=[];
 const v=s.makeVehicle(0,'lorry',{x:60,y:150,angle:0},'carry-lorry');v.path=[];
 const t={id:'carry-truck',team:0,x:90,y:150,z:0,w:5.5,d:2.5,h:2.6,material:'steel',hp:260,maxHp:260,transport:true,angle:0,navRadius:1.35,
  roles:['Rifleman','Rifleman','Rifleman','Rifleman','Rifleman','Rifleman','Rifleman','Rifleman'],cargoVehicle:null,cargoKey:null,key:'rifles',
  state:'PARKED',path:[],unloadAt:1e9,departed:false};
 s.transports.push(t);if(s.ensureTruck)s.ensureTruck(t);
 for(let i=0;i<30;i++){s.time+=1/60;s.chassisStep(1/60);}
 const sh=LM.sheetFor(cls.lorry);
 assert.ok(v._ch&&Math.abs(v._ch.m-sh.kerb.m)<1,'the lorry body weighs its sheet');
 assert.ok(Math.abs(v._ch.cgx-sh.kerb.cx)<1e-6&&Math.abs(v._ch.cgz-sh.kerb.cz)<1e-6,'and its weight is where the parts put it');
 const ts=LM.sheetFor(cls.truck);
 assert.ok(t._ch&&Math.abs(t._ch.m-(ts.kerb.m+8*LM.MAN_KG))<1,'the field transport carries its eight men: '+Math.round(t._ch.m));
});

test('The parts are built where they can be: none in another, and the bogie tyres clear of each other',()=>{
 const hollow=new Set(['cab','tilt','tbody','bonnet','beaver']);
 for(const [k,c] of Object.entries(cls)){
  const P=LM.sheetFor(c).parts;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j];if(hollow.has(a.kind)||hollow.has(b.kind))continue;
   const o=(ax,sz)=>Math.max(0,Math.min(a[ax]+a[sz]/2,b[ax]+b[sz]/2)-Math.max(a[ax]-a[sz]/2,b[ax]-b[sz]/2));
   assert.ok(o('x','l')*o('y','w')*o('z','h')<0.015,k+': '+a.k+' and '+b.k+' share '+Math.round(o('x','l')*o('y','w')*o('z','h')*1000)+' litres');}
 }
 const run=CH.api.runOf(cls.truck),xs=run.axles.map(a=>a.x).sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++)assert.ok(xs[i]-xs[i-1]>2*run.r+0.1,'axles '+xs[i-1]+' and '+xs[i]+' clear for tyres of '+(2*run.r)+' m');
});

console.log(n+' passed');
