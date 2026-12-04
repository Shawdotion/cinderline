/* GENERATED from src/vehicle-loadout-ui.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Choosing what the vehicles are carrying, on the operation setup panel.

   Three answers, and the middle one is the default:

     DOCTRINAL   Every vehicle carries its class's nominal load. This is what the game did
                 before the loadout model existed and it is what the sandbox and the labs use,
                 because an experiment whose vehicle differs every run is not an experiment.
     VARIED      Each vehicle is loaded from whatever the dump had. The mix swings, the racks
                 are sometimes short, and a utility vehicle's ring mount is drawn from the three
                 guns that fit it. Deterministic from the operation seed.
     CHOSEN      The player states the load. The numbers are checked against the racks, because
                 a tank that carries sixty rounds is not a tank.

   The editor is deliberately two questions rather than twenty: the main gun's split, which is
   the decision that changes how armour fights, and the ring gun, which is the decision that
   changes what a wheeled section can reach. Everything else follows its class. */
(function(){
if(typeof document==='undefined')return;
const S=CinderSim.Simulation;
const seed=document.querySelector('#battleSeed');
if(!seed)return;
const anchor=seed.closest('label');
if(!anchor)return;

const TANK=S.vehicleClasses.tank,GUN=S.weaponProfiles[TANK.guns[0]];
const CAP=Object.values     (GUN.natures).reduce((s,n)=>s+n.rounds,0);

anchor.insertAdjacentHTML('beforebegin',
`<label class="setup-label">WHEELED TRANSPORT<select id="transport">
  <option value="seeded" selected>Seeded &middot; some operations have it, some do not</option>
  <option value="none">None &middot; everybody walks</option>
  <option value="utility">A Mule a side &middot; four seats and a ring gun</option>
  <option value="full">Full &middot; two Mules, a Jackal and a Merlin a side</option>
 </select></label>
 <label class="setup-label">VEHICLE LOADOUT<select id="vehicleLoadout">
  <option value="varied" selected>Varied &middot; drawn per vehicle from the seed</option>
  <option value="doctrine">Doctrinal &middot; every vehicle carries its class load</option>
  <option value="custom">Chosen &middot; state the load below</option>
 </select></label>
 <label class="setup-label" id="loadoutEditor" hidden>BASILISK RACKS <small>${CAP} rounds total</small>
  <span class="load-row">APFSDS <input id="loadAp" type="number" min="0" max="${CAP}" value="${GUN.natures.ap.rounds}">
  HE-frag <input id="loadHe" type="number" min="0" max="${CAP}" value="${GUN.natures.he.rounds}"></span>
  <small id="loadTotal"></small>
  <select id="loadRing">
   ${S.loadoutModel.rings.map((r     )=>
     `<option value="${r.gun}">${S.weaponProfiles[r.gun].name} &middot; ${r.note}</option>`).join('')}
  </select>
 </label>`);
/* One row, laid out like every other field on this panel, because the panel is reorganised
   into sections after this file runs and a wrapper it does not recognise does not survive it. */
document.head.insertAdjacentHTML('beforeend',
 '<style>#loadoutEditor .load-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}'+
 '#loadoutEditor input{width:56px}</style>');

const q=(s     )=>document.querySelector(s);
const mode=q('#vehicleLoadout'),editor=q('#loadoutEditor'),
      ap=q('#loadAp'),he=q('#loadHe'),ring=q('#loadRing'),total=q('#loadTotal');

function apply(){
 editor.hidden=mode.value!=='custom';
 /* `hidden` is overridden by the panel's own display rules on a label, so the style is set as
    well as the attribute. */
 editor.style.display=mode.value==='custom'?'':'none';
 const a=Math.max(0,Number(ap.value)||0),h=Math.max(0,Number(he.value)||0);
 const sum=a+h;
 total.textContent=sum>CAP
  ? sum+' rounds: the racks hold '+CAP+', so this will be scaled down to fit'
  : sum+' of '+CAP+' rounds'+(sum<CAP*.7?' — the rest of the racks are empty':'');
 total.style.color=sum>CAP?'#9c5b4a':'';
 /* Stowage is conserved here as well as in the draw: stating sixty rounds gets you forty-two
    in the same proportions rather than sixty. */
 const scale=sum>CAP?CAP/sum:1;
 S.vehicleLoadouts={
  tank:{natures:{ap:Math.round(a*scale),he:Math.round(h*scale)}},
  utility:{ring:ring.value},
  guntruck:{ring:ring.value}
 };
}
for(const el of [mode,ap,he,ring])el.addEventListener('change',apply);
for(const el of [ap,he])el.addEventListener('input',apply);
apply();
})();
