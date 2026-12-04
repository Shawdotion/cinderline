/* Snow 7.77: the snow as the wind laid it (snow.ts), on the ground for everyone (battlefield.js groundLayer). Shape and
   direction, not numbers. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const assert=require('assert'),fs=require('fs');
for(const [,f] of fs.readFileSync(GAME+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g)){
 if(f==='portraits.js')break;
 require('../game/'+f);
}
for(const f of ['atlas-time.js','atlas-place.js'])require('../game/'+f);
const S=CinderSim.Simulation,AP=S.atlasPlace,T=globalThis.CinderAtlasTime,SN=S.snowModel;
let n=0;function test(name,f){f();console.log('PASS '+name);n++;}
const raise=(rec,seed,on=true)=>{SN.on=on;try{S.settings={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',environment:'woodland',squads:3,mapSize:2000,
 armour:'full',transport:'full',fireSupport:'none',mode:'skirmish',scenario:'none',fires:'off',drones:0,atlas:rec,biome:'winter'};return new S(seed);}finally{SN.on=true;}};
const pct=(a,p)=>a[Math.min(a.length-1,Math.floor(p*a.length))];
/* the alpine pass on 19 December 2026: 99 cm, worked by a month of mountain wind */
const passRec=AP.record({x:-45,y:-427,land:'vir'},T.t(2026,12,19,13,30,2),null,'probe'),pass=raise(passRec,7);

test('Worked by the wind the snow lies unevenly: windward crusts, deep lees, the mean what fell',()=>{
 const F=pass.snow;assert(F&&F.wind.T>.5,'the pass\'s snow was not worked: '+(F&&F.wind.T));
 const D=[];for(let y=10;y<pass.map.h;y+=20)for(let x=10;x<pass.map.w;x+=20)D.push(pass.snowAt(x,y));D.sort((a,b)=>a-b);
 assert(pct(D,.9)>2*pct(D,.1),'the snow lies evenly: p10 '+pct(D,.1).toFixed(2)+', p90 '+pct(D,.9).toFixed(2)+' m');
 /* (Answering hills 7.275) on the ground snow can lie on: the pass now has its crags, rock past 55 degrees, and snow does not
    lie there (it sloughs off: the dark bands of rock in a snowy range), a tenth of the pass bare for them alone */
 const H=(x,y)=>pass.heightAt(x,y),soil=[];for(let y=10;y<pass.map.h;y+=20)for(let x=10;x<pass.map.w;x+=20)if(Math.hypot((H(x+5,y)-H(x-5,y))/10,(H(x,y+5)-H(x,y-5))/10)<=1.2)soil.push(pass.snowAt(x,y));soil.sort((a,b)=>a-b);
 assert(pct(soil,.1)>0,'a tenth of the ground blown bare: the windward slopes keep a crust');
 const mean=D.reduce((a,b)=>a+b,0)/D.length;
 assert(mean>.6*F.mean&&mean<1.3*F.mean,'the mean is not what fell: '+mean.toFixed(2)+' against '+F.mean.toFixed(2)+' m');
});

test('Sheltered ground holds more than exposed ground: the lee deeper than the windward side',()=>{
 const F=pass.snow,c=F.c;let lee=0,nl=0,win=0,nw=0;
 for(let j=60;j<F.ny-60;j+=3)for(let i=60;i<F.nx-60;i+=3){const x=F.x0+i*c,y=F.y0+j*c;if(x<20||y<20||x>pass.map.w-20||y>pass.map.h-20)continue;
  /* the ground's own fall along the wind: a lee slope falls downwind, a windward one rises */
  const g=pass.heightAt(x+F.wind.x*6,y+F.wind.y*6)-pass.snowAt(x+F.wind.x*6,y+F.wind.y*6)-(pass.heightAt(x-F.wind.x*6,y-F.wind.y*6)-pass.snowAt(x-F.wind.x*6,y-F.wind.y*6));
  const d=pass.snowAt(x,y);if(g<-2){lee+=d;nl++;}else if(g>2){win+=d;nw++;}}
 assert(nl>100&&nw>100,'too few slopes: '+nl+', '+nw);
 assert(lee/nl>1.3*(win/nw),'the lee slopes hold no more than the windward: '+(lee/nl).toFixed(2)+' against '+(win/nw).toFixed(2)+' m');
});

/* Gluboino on 28 December 2026: 29 cm after the winter's windiest spell, a village, made roads */
const f1=AP.placeFight('coalition','federation',1,{}),gRec=AP.record(f1.where,T.t(2026,12,28,14,30,2),null,'probe');
const glub=raise(gRec,1),bare=raise(gRec,1,false);

test('The snow is the ground: everyone meets its surface, and switched off nothing is laid',()=>{
 assert(!bare.snow,'laid with the model off');
 let k=0,same=0;for(let y=31;y<glub.map.h;y+=97)for(let x=17;x<glub.map.w;x+=97){const d=glub.snowAt(x,y);if(!(d>.05))continue;k++;
  if(Math.abs(glub.heightAt(x,y)-bare.heightAt(x,y)-d)<.02)same++;}
 assert(k>50&&same/k>.9,'the ground is not the bare ground and the snow on it: '+same+' of '+k);
});

test('A made road is ploughed and its snow piled in banks beside it; a hedge stands its own height, its foot in the snow',()=>{
 const F=glub.snow;let on=0,no=0,bank=0,nb=0;
 for(const r of glub.roads){if(!r||r.track||!r.points)continue;const hw=(r.width||4)/2;
  for(let i=0;i+1<r.points.length;i++){const a=r.points[i],b=r.points[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<20)continue;
   const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L;for(let t=5;t<L-5;t+=10){const x=a[0]+ux*t,y=a[1]+uy*t;if(x<5||y<5||x>glub.map.w-5||y>glub.map.h-5)continue;
    on++;if(glub.snowAt(x,y)<F.mean*.5)no++;
    const bx=x-uy*(hw+1),by=y+ux*(hw+1);nb++;if(glub.snowAt(bx,by)>F.mean*1.15)bank++;}}}
 assert(on>30,'too little made road: '+on);
 assert(no/on>.7,'the carriageways are not ploughed: '+no+' of '+on);
 assert(bank/nb>.5,'no banks beside them: '+bank+' of '+nb);
 /* a hedge or a wall: its seated top on the snowy ground is its top on the bare */
 const top=s=>{const m=new Map();for(const o of s.objects){if(o.hp>0&&o.h>.8&&o.building==null&&!o.thing)m.set(o.id,s.worldBox(o));}return m;};
 const A=top(glub),B=top(bare);let checked=0,lifted=0;
 for(const [id,b] of A){const c=B.get(id);if(!c)continue;checked++;if(Math.abs((b.z+b.h)-(c.z+c.h))>.01)lifted++;}
 assert(checked>20&&lifted===0,lifted+' of '+checked+' standing things lifted by the snow');
});

console.log(n+' passed');
