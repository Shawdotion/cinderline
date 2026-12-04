/* e733 DRAW: shape-and-direction checks for the drawing of trees, bushes, hedges and the standing corn. Drawing only, so
   these read the drawing's own sources: the corn's colour goes green to gold through the season, the crowns are clumps
   of leaf (not two discs), the cut-away and the corn's wind are wired, and the corn's stems among the men read the
   battle's stands. Seconds, no battle. */
'use strict';
const GAME = require('node:path').join(__dirname, '..', 'game');   // the game's folder: index.html and what it loads
const fs=require('fs'),path=require('path'),D=GAME;
const text=require('./source-text.cjs'); /* the drawing's code as text, without the spaces its types leave (Typed 7.128) */
const W=text(path.join(D,'gl-world.js')),G=text(path.join(D,'gl-core.js')),L=fs.readFileSync(path.join(D,'ground-life.js'),'utf8');
let fail=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fail++;};
/* the corn's colour by the date, run from gl-world.js's own code with the colour helpers stubbed */
const grab=(src,start,end)=>{const a=src.indexOf(start);const b=src.indexOf(end,a);return a<0||b<0?'':src.slice(a,b+end.length);};
const code=grab(W,'const CROP_COL=','};')+'\n'+grab(W,'function cropColour(kind,doy){','\n}');
const hex=h=>{const v=parseInt(h.slice(1,7),16);return v>>>0;};
const C={unpack:c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255,1],packColour:h=>hex(h)};
const cropColour=new Function('C','col',code+'\nreturn cropColour;')(C,hex);
const lum=c=>{const u=C.unpack(c.c);return{r:u[0],g:u[1],b:u[2]};};
const may=cropColour('wheat',145),june=cropColour('wheat',178),july=cropColour('wheat',201);
ok(may.ripe<june.ripe&&june.ripe<july.ripe,'wheat ripens through the season ('+[may,june,july].map(x=>x.ripe.toFixed(2)).join(' < ')+')');
const yel=x=>{const c=lum(x);return (c.r-c.b);};
ok(yel(may)<yel(june)&&yel(june)<yel(july),'and goes from green toward gold (red less blue '+[may,june,july].map(x=>yel(x).toFixed(2)).join(' < ')+')');
ok(lum(may).g>lum(may).r,'in May it is green (more green than red)');
ok(lum(july).r>lum(july).g*0.95&&lum(july).r>lum(july).b*1.5,'by the end of July it is gold');
/* the shapes */
ok(/function leafClump\(/.test(W)&&/DISC_LEAF=8/.test(W),'a crown is clumps of leaf (leafClump, flag 8)');
ok(/function branchOut\(/.test(W)&&/branchOut\(t,/.test(W),'bare and dead trees branch by recursion');
ok(/function staticHedge\(/.test(W)&&/staticHedge\(o,P\)/.test(W),'hedges drawn as leaf over the battle\'s box, built square by square');
ok(/bool leaf=mod\(floor\(vFlags\/8\.\),2\.\)>\.5/.test(G),'the disc shader draws flag 8 as leaf');
/* the cut-away and the corn's wind */
ok(/uniform vec4 uCut\[48\]/.test(G)&&/function cutBind\(/.test(W),'the cut-away is wired (uCut, cutBind)');
ok(/onScreen\(m\)\|\|typeof visible==='function'&&!visible\(m\)/.test(W),'the cut-away only clears round men the player sees');
ok(/mat>12\.5&&mat<13\.5/.test(G)&&/gustF\(q\)/.test(G)&&/uniform float uTime;\s*\$\{GUST_GLSL\}/.test(G),'the corn takes the battle\'s gusts and the clock');
ok(/void corn\(/.test(L)&&/sim\.standDiscs/.test(L)&&/uStandM/.test(L),'among the men the ears stand as stems where the battle\'s stands are');
ok(!/Math\.random/.test(grab(W,'function staticTree(','\n}')+grab(W,'function staticBush(','\n}')+grab(W,'function staticHedge(','\n}')),'shapes are seeded (no Math.random): the same tree is the same every build');
console.log(fail?fail+' FAILED':'all ok');process.exit(fail?1:0);
