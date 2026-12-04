/* GENERATED from src/portrait-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Portraits in the interface.

   Rendering happens once per man per state and is then reused as a data URL, because these
   panels refresh three times a second and re-drawing forty beziers per refresh for a picture
   that has not changed is the sort of thing that quietly costs a third of the frame budget.

   The cache key includes the KIA flag, so a man who is killed is re-rendered exactly once —
   into the dimmed version of his own face, not a new one. */
(function(){
'use strict';
const cache=new Map();
const FACE=[104,120],FIGURE=[78,140];

function key(f     ,kind     ,w     ,h     ,dead     ){return kind+':'+f.id+':'+f.role+':'+f.team+':'+w+'x'+h+':'+(dead?'kia':'live');}

function render(f     ,kind     ,w     ,h     ,dead     ){
 const id=key(f,kind,w,h,dead);
 const hit=cache.get(id);
 if(hit)return hit;
 const scale=Math.min(devicePixelRatio||1,2);
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 const ctx     =canvas.getContext('2d');
 ctx.setTransform(scale,0,0,scale,0,0);
 (kind==='face'?CinderPortraits.drawFace:CinderPortraits.drawFigure)(ctx,w,h,f,{dead});
 const url=canvas.toDataURL('image/png');
 // Bounded: a long operation with reinforcements can accumulate several hundred people.
 if(cache.size>400)cache.delete(cache.keys().next().value);
 cache.set(id,url);
 return url;
}

function featuresFor(unit     ,person     ){
 if(!unit&&!person)return null;
 // Cache the record on the person so the hashing is not redone every refresh.
 if(person&&person.portrait&&person.portraitRole===(unit&&unit.weapon))return person.portrait;
 const f=CinderPortraits.forUnit(unit,person);
 if(person){person.portrait=f;person.portraitRole=unit&&unit.weapon;}
 return f;
}

/* `dead` and `incapacitated` are separate states in wounds.js and both clear `alive`; a
   zombie is knocked down by the older damage path, which only clears `alive`. */
function isDead(unit     ){
 if(!unit)return false;
 if(unit.dead)return true;
 return unit.alive===false&&!unit.incapacitated;
}

/* The pair, as markup, for any panel that wants it. */
function cardHTML(unit     ,person     ,opt      ){
 opt=opt||{};
 const f=featuresFor(unit,person);
 if(!f)return'';
 const dead=opt.dead===undefined?isDead(unit):!!opt.dead;
 const state=dead?'KIA':unit&&unit.incapacitated?'WIA':null;
 const face=render(f,'face',FACE[0],FACE[1],dead),figure=render(f,'figure',FIGURE[0],FIGURE[1],dead);
 const caption=[f.age+' yrs',f.uniform.name,f.role].join(' · ');
 return'<div class="portrait-pair'+(dead?' portrait-kia':unit&&unit.incapacitated?' portrait-wia':'')+'">'+
  /* `tabindex` so that the colour is reachable without a mouse: the hover rule below is
     paired with `:focus-within`, and a figure nothing can focus is a figure nothing can
     focus. The title is what a dimmed portrait is for. */
  '<figure tabindex="0" title="'+(dead?'Killed. Hover to see him in colour.'
   :unit&&unit.incapacitated?'Down. Hover to see him in colour.':'')+'">'+
  '<img alt="Portrait" src="'+face+'" width="'+FACE[0]+'" height="'+FACE[1]+'"><figcaption>FACE</figcaption></figure>'+
  '<figure tabindex="0"><img alt="Uniform and carried kit" src="'+figure+'" width="'+FIGURE[0]+'" height="'+FIGURE[1]+'"><figcaption>KIT</figcaption></figure>'+
  (state?'<span class="portrait-stamp">'+state+'</span>':'')+
  '</div><div class="portrait-caption">'+caption+'</div>';
}

const css=document.createElement('style');
css.textContent=`
.portrait-pair{position:relative;display:flex;gap:6px;align-items:flex-end;margin:2px 0 4px}
.portrait-pair figure{margin:0;flex:0 0 auto;text-align:center}
.portrait-pair img{display:block;border:1px solid #93a7a4;border-radius:3px;background:#2c3632;
 image-rendering:auto;transition:filter .2s,opacity .2s}
.portrait-pair figure:focus{outline:1px solid #93a7a4;outline-offset:2px}
.portrait-pair figcaption{font-size:8px;letter-spacing:.14em;color:#7e9198;margin-top:2px}
.portrait-kia img{filter:grayscale(.72) brightness(.62) contrast(.9);opacity:.72}
.portrait-kia figcaption{color:#8c8079}
.portrait-wia img{filter:saturate(.6) brightness(.86)}
/* Hovering a dimmed portrait brings the man back.

   The dimming says something true — he is dead, or he is down — and it is worth keeping,
   because a roll of honour in which the dead look like everybody else is not a roll of honour.
   But the whole point of giving every man a face was that you could look at him, and a face
   under seventy per cent grey at sixty per cent brightness is a shape rather than a person.
   So the grade is a state of the list and not a state of the picture: put the cursor on him,
   or tab onto him, and he is in colour for as long as you are looking. The stamp goes with it,
   because it is printed across the face it is describing. */
.portrait-pair:hover img,.portrait-pair:focus-within img{filter:none;opacity:1}
.portrait-pair:hover .portrait-stamp,.portrait-pair:focus-within .portrait-stamp{opacity:.22}
.portrait-pair:hover figcaption,.portrait-pair:focus-within figcaption{color:#93a7a4}
.portrait-stamp{position:absolute;left:8px;top:34px;transform:rotate(-13deg);
 font:bold 17px/1 Arial,sans-serif;letter-spacing:.18em;color:#b2554a;
 border:2px solid #b2554a;border-radius:2px;padding:3px 7px;opacity:.82;pointer-events:none;
 background:#1c231f66;transition:opacity .2s}
.portrait-wia .portrait-stamp{color:#b08a4a;border-color:#b08a4a;font-size:15px}
.portrait-caption{font-size:9px;letter-spacing:.06em;color:#7d8f8c;margin-bottom:7px}
`;
document.head.append(css);

window.CinderPortraitUI={cardHTML,features:featuresFor,render,cache};

/* Splice the pictures into the PERSON / EQUIPMENT panel. describePerson is a plain global in
   unit-info.js; wrapping it keeps every other consumer of that text intact. */
if(typeof describePerson==='function'){
 const previous=describePerson;
 describePerson=function(u     ,p     ){
  const body=previous(u,p);
  if(!p)return body;
  return cardHTML(u,p)+body;
 };
}
})();
