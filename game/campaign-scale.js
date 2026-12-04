/* GENERATED from src/campaign-scale.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Campaign 2.3 — how big an operation is, and what the ground looks like.

   Every campaign operation was fought on a map the size of the sector's nameplate — the railhead
   was always 180 metres, the quarry always 170 — with three objectives in a column down the middle,
   and the district on it drawn from four map styles that had nothing to do with the sector. The
   kiln works, "already burnt once, standing walls, no roofs", was as likely to be a factory belt
   with its roofs on as anything else.

   An operation now has a SIZE, decided when it is planned and stated in the brief:

     a raid              about the sector's own frontage, three objectives, less time
     a company attack    a fifth to a half again as much ground
     a battalion push    up to twice the ground, four or five objectives, and the time to take them

   The weights lean to the larger ones: most of what a company is asked to do in a campaign is part
   of something bigger than itself. The size changes the ground, the number of objectives and the
   light — never the enemy's numbers, which are the theatre's and are only what they are.

   And the sector decides the ground: open fields where the notes say open, close country where they
   say close, a burnt-out town where they say it burnt. */
(function(root){
'use strict';
const C=root.CinderCampaign;
if(!C)return;
const clamp=(v     ,a     ,b     )=>Math.max(a,Math.min(b,v));

const SCALE={
 kinds:[
  {key:'raid',     label:'a raid',            weight:.16,size:[1,1.15], objectives:3,     time:.8},
  {key:'company',  label:'a company attack',  weight:.44,size:[1.2,1.5],objectives:3,     time:1},
  {key:'battalion',label:'a battalion push',  weight:.4, size:[1.5,1.95],objectives:[4,5],time:1.4}
 ],
 min:150,max:400
};
/* What each sector is on the ground. */
const GROUND     ={
 railhead:'RAIL QUARTER',watercross:'SHATTERED VILLAGE',pumphouse:'SHATTERED VILLAGE',
 millroad:'OPEN FIELDS',southsteppe:'OPEN FIELDS',orchards:'OPEN FIELDS',signalhill:'OPEN FIELDS',
 birchline:'WOODLAND',sawmill:'WOODLAND',
 kilnworks:'BURNT TOWN',boneyard:'BURNT TOWN',
 quarry:'FACTORY BELT',cementworks:'FACTORY BELT',
 citadel:'WALLED DISTRICT'
};
C.scaleModel=SCALE;C.sectorGround=GROUND;

/* The size of the next operation: drawn from the campaign's own seed and the operation number, so
   it is fixed from the moment the week is planned and the brief can say it. */
C.operationScale=function(c     ){
 /* The seed is mixed before it is used: the campaign's generator gives a first draw that barely
    moves between neighbouring seeds, and the first draw is the one that picks the size. */
 let h=((c.seed||1)^0x7a3c11d^Math.imul((c.operation||0)+1,2654435761))>>>0;
 h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;
 const rng=C.makeRng(h>>>0);
 let r=rng()*SCALE.kinds.reduce((s,k)=>s+k.weight,0),kind=SCALE.kinds[1];
 for(const k of SCALE.kinds){r-=k.weight;if(r<=0){kind=k;break;}}
 const factor=kind.size[0]+rng()*(kind.size[1]-kind.size[0]);
 const objectives=Array.isArray(kind.objectives)?kind.objectives[0]+Math.floor(rng()*(kind.objectives[1]-kind.objectives[0]+1)):kind.objectives;
 return{key:kind.key,label:kind.label,factor,objectives,time:kind.time};
};
C.operationGround=function(size     ,scale     ){
 return scale.label+' across '+size+' metres'+(scale.objectives>3?', '+scale.objectives+' objectives':'');
};

C.extend({
 onSettings(c     ,settings     ){
  const scale=C.operationScale(c);
  const base=settings.mapSize||180;
  const mapSize=clamp(Math.round(base*scale.factor/10)*10,SCALE.min,SCALE.max);
  const sector=settings.campaign&&settings.campaign.sector;
  return{
   mapSize,
   objectives:scale.objectives,
   districtStyle:GROUND[sector]||null,
   campaign:{...settings.campaign,scale:scale.key,scaleLabel:scale.label,timeScale:scale.time,
    mapSize,objectives:scale.objectives,ground:C.operationGround(mapSize,scale)}
  };
 }
});
})(typeof globalThis!=='undefined'?globalThis:this);
