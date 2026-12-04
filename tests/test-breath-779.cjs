/* Breath of the town 7.79: a fire's flue gas carries water, and mixed with cold air it condenses into a white mist over
   the pot until it thins and dries (aloft.ts mist, steamOf, the town's air airOf); how many fires a town lights and how
   hard they burn follow that air (war-battle.js dressTowns). Shape and direction, not numbers: the 2 km skirmish of
   seed 2 placed on the Vir (the sky's own air) on three days. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
const quiet=console.log;console.log=()=>{};
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
require('../game/atlas-place.js');
console.log=quiet;
const S=CinderSim.Simulation,T=CinderAtlasTime,K=CinderSky,AF=CinderAloft,lat=52.7962,lon=27.2737;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const placed=(m,d,h)=>{
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:4,mapSize:2000,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0};
 S.settings.atlas=S.atlasPlace.record({lat,lon,elev:K.site(lat,lon).elev,land:'vir'},T.t(2028,m,d,h,0,0),null,'test');
 const s=new S(2);for(let i=0;i<150;i++)s.step(1/30);return s;
};
/* the air a test asks of the mixing line: K, kg/kg, Pa */
const air=(Tc,rh)=>{const Tk=Tc+273.15,es=611.2*Math.exp(17.67*Tc/(Tc+243.5)),p=100000,q=.622*rh*es/(p-.378*rh*es);return{T:Tk,q,p,rho:p/(287.05*Tk),t:0};};

test('The mixing line: a stove\'s flue gas condenses over a window of dilutions on a damp frost, and nowhere on a summer\'s day',()=>{
 const frost=air(-7,.98),june=air(20,.6),Tf=400,qf=.05;
 const L=N=>AF.mist(N,Tf,qf,frost),Ns=[2,5,10,20,50,100,200,500,1000];
 assert(L(2)===0,'a mixture still hot from the pot holds its water: '+L(2));
 assert(Ns.some(N=>L(N)>1e-4),'some dilution condenses on the frost');
 assert(Ns.every(N=>AF.mist(N,Tf,qf,june)===0),'a June day condenses nothing');
 assert(AF.mist(20,Tf,qf,air(-7,.6))<L(20),'dry frost air condenses less than damp');
});

const frost=placed(12,28,6),june=placed(6,20,13);
const lit=s=>s.aloft&&s.aloft.stacks?s.aloft.stacks.length:0;
test('A town lights its fires by the air: more, and burning harder, on a frost than on a June day',()=>{
 const a=AF.airOf(frost),b=AF.airOf(june);
 assert(a.T<b.T-15,'the frost is the colder: '+(a.T-273.15).toFixed(1)+' C against '+(b.T-273.15).toFixed(1));
 assert(lit(frost)>4*Math.max(1,lit(june)),'fires lit: frost '+lit(frost)+', June '+lit(june));
 const rate=s=>s.aloft.stacks.reduce((t,c)=>t+c.rate,0)/Math.max(1,lit(s));
 assert(rate(frost)>rate(june),'a stove on the frost burns harder');
});

test('On a damp frost the plumes are white near the pot and the mist thins with the distance; in June there is none',()=>{
 let nearSt=0,nearN=0,farSt=0,farN=0,misty=0,trails=0;
 for(const c of frost.aloft.stacks){const tr=c.tr;if(!tr||!tr.puffs.length)continue;trails++;let any=false;
  for(const p of tr.puffs){const d=Math.hypot(p.x-c.x,p.y-c.y,p.z-c.z),st=AF.steamTau(p);if(st>0)any=true;
   if(d<1.5){nearSt+=st;nearN++;}else if(d>6){farSt+=st;farN++;}}
  if(any)misty++;}
 assert(misty>trails*.8,'mist over '+misty+' of '+trails+' plumes');
 assert(nearN&&farN&&nearSt/nearN>farSt/farN,'the mist thins: '+(nearSt/Math.max(1,nearN)).toFixed(3)+' near the pot, '+(farSt/Math.max(1,farN)).toFixed(3)+' beyond 6 m');
 assert(june.aloft.trails.every(tr=>tr.puffs.every(p=>AF.steamTau(p)===0)),'a June day\'s plumes carry no mist');
});

test('A fire\'s plume stands as a column in still air and bends over in a breeze',()=>{
 /* 62 N 40 E on 10 January: -15 C, the air nearly still (the sky's 0.4 m/s at 10 m) */
 S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:4,mapSize:2000,
  armour:'none',transport:'none',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0};
 S.settings.atlas=S.atlasPlace.record({lat:62,lon:40,elev:K.site(62,40).elev,land:'vir'},T.t(2028,1,10,11,0,0),null,'test');
 const still=new S(2);for(let i=0;i<300;i++)still.step(1/30);
 /* each plume's height over its pot to how far it has drifted, the middle plume's */
 const steep=s=>{const r=[];for(const c of s.aloft.stacks){const tr=c.tr;if(!tr||!tr.puffs.length)continue;let top=-1e9,far=0;
  for(const p of tr.puffs){top=Math.max(top,p.z-c.z);far=Math.max(far,Math.hypot(p.x-c.x,p.y-c.y));}r.push(top/Math.max(.5,far));}
  r.sort((a,b)=>a-b);return r[r.length>>1];};
 const a=steep(still),b=steep(frost);
 assert(a>1,'in still air the middle plume rises more than it drifts: '+a.toFixed(2));
 assert(a>2*b,'and far steeper than in the breeze: '+a.toFixed(2)+' against '+b.toFixed(2));
});

test('A flare\'s trail carries no flue gas and no mist',()=>{
 const s=frost,o={};AF.lay(s,o,'decoy',100,100,300,110,100,300,50,.1);
 AF.step(s,.1);
 assert(o.tr&&o.tr.puffs.length&&o.tr.puffs.every(p=>!p.f&&!p.sc),'a decoy\'s puffs');
});
console.log(n+' passed');
