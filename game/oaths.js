/* GENERATED from src/oaths.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Oaths (2 Dec) — what a man says when it goes wrong, how loud, and who hears him.

   A man whose rifle stops in a firefight, who lies under fire so heavy he cannot lift his head, who has a round crack
   past his ear or a shell land near him, says something: a scream of oaths, or a curse said aloud, in the language he
   grew up in; and whoever is near enough hears it, the enemy too. Until now the battle's men met a stoppage with the
   drill's "STOPPAGE!" alone, and everything else in silence. (What a man says under his breath was built and taken
   out again, decided 2026-12-02: a heavy thing for what it gives. tools/voice/try-oaths.cjs keeps an example of it.)

     HIS DRIVE    his fear (fall-of-shot.js fearNow: the fire he is under, his stress, a round cracking past, the threat
                  he feels), and what the moment adds:
                    a stoppage (malfunctions.js u.stoppage)   + .35, and .25 more when he can see who he was fighting
                    a flinch (startle.js u.startle)           + .5 (s - .3), s the startle's own strength: how loud the burst
                                                                or how close the crack was at his ears, less what he has
                                                                got used to and his steadiness, more his fear (under .3,
                                                                a blink: nothing said)
                    pinned (ai-soldier.js's own rule: from     the fire itself, nothing added; said again while it lasts
                    suppression .7, free again under .45)
     HIS RUNG     what his drive must pass to be said aloud: a share (.6) of the cry's mask (cry.js cryMask, melee-sound.js's
                  rule: his training and composure), so one man has one face, the man who holds a scream in longest
                  swearing last; moved by his reserve, his name's as his voice is (most men's low, a few high, and those
                  few say milder words).
     THE LADDER   x = (drive - rung) / rung, how far past it he is:
                    x >= 1                      shouted, 82 dB at a metre: 3 to 5 oaths in a breath (one more under the
                                                heaviest fire)
                    0 <= x < 1                  aloud: loud (75 dB) for a stoppage or a pinning, raised (68) for a flinch;
                                                1 to 3
                    x < 0                       nothing said
                  (EST throughout: levels after ANSI S3.5's voices.) Pinned, he says it again 5 s later at twice his rung,
                  17 s at it; a flinch inside those times is not said over (a man under a barrage does not curse every
                  shell, and startle.js has him used to the far ones soon enough).
     HEARD        as a call (cqb-calls.js P.cqbCall): at its level, taking his voice for its air time, reaching every
                  listener of every side within 30 m, who registers it or not by his ears and the din (a whisper, almost
                  nobody); an enemy who does turns to the voice. The battle says only that he said something, why, how
                  loud and how many words; the words are his own, in his first language (voice-tongue.js VT.oaths, in the
                  page). The call's text is an English gloss, for the log.
     HEY          (P.heyFor, asked by the page as it says a man's shout) a man shouting to his section whose nearest mate is
                  more than 5 m off and turned away from him (over 100 degrees) or firing, calls him first, by his
                  callsign or his surname: "HEY, KOTEL!"; never before a warning or a drill word, which are shouted to all
                  at once ("GRENADE!"). It is said, not decided: the battle delivers the shout as before.

   S.oathModel.on is the switch. */
(function(root     ){
'use strict';
const SIM=root.CinderSim;if(!SIM)return;
const {Simulation:S,clamp}=SIM,P=S.prototype;
const OATH     =S.oathModel={on:true,
 every:.2,                          // s between looks
 rung:.6,                           // his rung: this share of his fear mask (cry.js), at the middle of his reserve (EST)
 reserve:{lo:.6,span:.8,mild:.75},  // the rung x (lo + span x his reserve); his reserve the square of his name's draw, so
                                    // most men's is low; over `mild` he says milder words
 jam:{add:.35,fighting:.25},        // a stoppage's drive; more when he can see who he was fighting (EST)
 startle:{k:.5,floor:.3},           // a flinch's drive: k x (s - floor); a flinch under `floor` is a blink, nothing said (EST)
 pinned:{on:.7,off:.45,heavy:.9},   // suppression: pinned, free again (ai-soldier.js SOLDIER), the heaviest fire
 ladder:{shout:1},                  // x: shouted from twice his rung
 again:{lo:5,span:12},              // s before he says it again pinned: 5 at twice his rung, 17 at it
 most:5,                            // oaths in a breath at most
 gloss:{jam:['FUCK','SHIT','COME ON','FUCKING THING'],pinned:['FUCK','SHIT','JESUS','FUCK ME'],
  startle:['FUCK','JESUS','SHIT','FUCK ME'],mild:['DAMN','CHRIST','COME ON']},
 hey:{near:5,turned:100,range:30,firing:.6,   // m: in touch; degrees: turned away; m: a shout's reach; s since he fired
  /* shouted to everyone at once, never to one man: no name first */
  not:/^(GRENADE|FRAG OUT|SMOKE OUT|MAN DOWN|STOPPAGE|MISFIRE|RELOADING|CHANGING|ROOM CLEAR|BUILDING CLEAR|CLEAR|STACKED|GO|BACK|GET BACK|TAKE COVER|INCOMING|MEDIC)\b/},
 stats:{looks:0,jam:0,pinned:0,startle:0,oaths:0,mild:0,hey:0,shouted:0,loud:0,raised:0}};
if(S.soldierShape)S.soldierShape.fields.push('_oath');

function hash(s        ){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
const keyOf=(u     )=>{const p=u&&u.person;return String(p&&(p.nameKey??p.name)||u&&u.name||u&&u.id||'?');};

/* His reserve, 0 (swears readily) to 1 (hardly at all): his name's, as his voice is. */
P.oathReserve=function(u     ){const x=(hash(keyOf(u)+':oath')%100000)/100000;return x*x;};
/* The rung his drive must pass to be said aloud. */
P.oathRung=function(u     ){
 const m=this.cryMask?this.cryMask(u).fear:.65,R=OATH.reserve;
 return OATH.rung*m*(R.lo+R.span*this.oathReserve(u));
};
/* His fear now, and what the moment adds to it. */
P.oathDrive=function(u     ,kind         ,s         ){
 let d=clamp(this.fearNow?this.fearNow(u):u.suppression||0,0,1.4);
 if(kind==='jam'){d+=OATH.jam.add;if(u.seen&&u.seen.length)d+=OATH.jam.fighting;}
 else if(kind==='startle')d+=OATH.startle.k*Math.max(0,(s||0)-OATH.startle.floor);
 return d;
};
/* How far past his rung he is now (x, as THE LADDER above; below 0 he says nothing) and whether he is a man of mild
   words: asked by the page for what he says on the net (voice-live.js), so a frightened man swears through it. */
P.oathPast=function(u     ,kind         ){
 const g=this.oathRung(u);
 return{x:g>0?(this.oathDrive(u,kind||'net',0)-g)/g:-1,mild:this.oathReserve(u)>OATH.reserve.mild};
};
/* Pinned, by the battle's own rule (ai-soldier.js): from .7, free again under .45; the flag alone can outlive the fire. */
function pinnedNow(u     ){const sup=u.suppression||0,M=S.soldierModel||{},on=M.pinned??OATH.pinned.on,off=M.unpinned??OATH.pinned.off;return u.pinned?sup>off:sup>on;}

/* Each look: a stoppage, a flinch that has begun, a pinning; and whether it is past him, and how far. */
P.oathLook=function(){
 const now=this.time;OATH.stats.looks++;
 for(const u of this.units){
  if(!u.alive||u.incapacitated||u.zombie||u.civilian||u.townPerson||u.mech||u.vehicle||u.mounted||u.editorRemoved||u.pw)continue;
  const st=u.stoppage,fl=u.startle,me0=u._oath;
  const jam=!!(st&&st.since!=null&&st.kind!=='barrel'&&(!me0||st.since>me0.jam));
  const flinch=!!(fl&&fl.t0<=now&&fl.s>=OATH.startle.floor&&(!me0||fl.t0>me0.flinch&&now>=me0.next));
  const pinned=pinnedNow(u)&&(!me0||now>=me0.next);
  if(!jam&&!flinch&&!pinned)continue;
  const me=me0||(u._oath={jam:-1,flinch:-1,next:0,n:0});
  if(jam)me.jam=st.since;
  if(flinch)me.flinch=fl.t0;
  const kind=jam?'jam':flinch?'startle':'pinned';
  const rung=this.oathRung(u),d=this.oathDrive(u,kind,flinch?fl.s:0),x=(d-rung)/rung;
  if(x<0)continue;
  const sup=u.suppression||0,level=x>=OATH.ladder.shout?'shouted':kind==='startle'?'raised':'loud';
  const n=Math.min(OATH.most,1+Math.round(2*clamp(x,0,1))+(level==='shouted'&&sup>OATH.pinned.heavy?1:0));
  if(this.oathSay(u,kind,n,level,flinch?fl.kind:null)){me.n++;me.next=now+OATH.again.lo+OATH.again.span*(1-clamp(x,0,1));}
 }
};
/* Said: a call at its level, its gloss for the log; the words are the page's, in his tongue. */
P.oathSay=function(u     ,kind        ,n        ,level        ,what              ){
 if(typeof this.cqbCall!=='function')return null;
 const k=(this._oathN=(this._oathN||0)+1),key=keyOf(u);
 const mild=this.oathReserve(u)>OATH.reserve.mild,G=OATH.gloss[mild?'mild':kind]||OATH.gloss.pinned,w          =[];
 for(let i=0;i<n;i++)w.push(G[hash(key+':'+k+':'+i)%G.length]);
 const c=this.cqbCall(u,w.join('! ')+'!',{effort:level,oath:{kind,n,k,mild,level,what:what||null}});
 if(c){const T=OATH.stats;T[kind]++;T[level]++;T.oaths+=n;if(mild)T.mild++;}
 return c;
};

/* HEY: the mate a shout is for, if he is not with the man shouting; null when he is (or there is none). */
P.heyFor=function(u     ,text         ){
 if(!u||OATH.on!==true)return null;
 if(text&&OATH.hey.not.test(String(text).trim().toUpperCase()))return null;
 const H=OATH.hey;let best     =null,bd=H.range;
 for(const v of this.units){
  if(v===u||!v.alive||v.incapacitated||v.team!==u.team||v.squad==null||v.squad!==u.squad||v.mounted||v.vehicle||v.zombie)continue;
  const d=Math.hypot(v.x-u.x,v.y-u.y);if(d<bd){bd=d;best=v;}
 }
 if(!best||bd<=H.near)return null;
 const f=best.facing??best.angle??0,a=Math.atan2(u.y-best.y,u.x-best.x)-f;
 const turned=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))*180/Math.PI,firing=this.time-(best.shotAt??-1e9)<H.firing;
 if(turned<=H.turned&&!firing)return null;
 const p=best.person||(this.ensurePerson?this.ensurePerson(best):null);
 const name=p&&(p.alias||String(p.name||'').trim().split(/\s+/).pop())||null;
 if(!name)return null;
 OATH.stats.hey++;
 return{id:best.id,name,alias:!!(p&&p.alias),turned:Math.round(turned),firing,d:+bd.toFixed(1)};
};

if(root.CinderEngine&&root.CinderEngine.system)root.CinderEngine.system({
 name:'voice.oaths',
 reads:['units.stoppage','units.startle','units.suppression','units.pinned','units.person','units.seen','units.shotAt'],
 writes:['units._oath','calls.queue'],
 every:OATH.every,
 when:(sim     )=>OATH.on===true&&typeof sim.cqbCall==='function',
 run(sim     ){sim.oathLook();}
});
})(typeof globalThis!=='undefined'?globalThis:this);
