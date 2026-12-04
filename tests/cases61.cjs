/* Weight 6.1 — the battles the 6.1 measuring tools fight (W6, the integrator, owns this file).

   The same settings the build's proof harness uses (its cases.cjs, copied here so that the battery and the ledger
   travel with the tree that they measure), with the names the plan uses for them:
   - `landing` is the company landing (6 squads on a beach, mortars); on seed 3 it is the heavy-fire landing;
   - `survival` is Zombie Siege, the game's own name for it (play-hub.js): six survivors and the infected in waves;
   - `km1` and `km1-450` are the 1 km firefight at 24 and 32 squads a side (331 and 438 men). A skirmish fields at
     most 32 squads a side, so 438 men is the most any standard battle puts on the field; the ledger's lines at
     1,000 and 1,500 men are worked out from cost per man-step until a bigger battle exists.
   A battle is a settings object for `Simulation.settings`, fought with `new Simulation(seed)` and `setAutoplay(true)`
   at 1/30 s a step. */
const tac={aiProfile:'tactical',timeOfDay:'day',weather:'CLEAR',lighting:'natural',fires:'off',drones:1,factions:['coalition','federation']};
module.exports={
 battle240:{mode:'battle',mapSize:240,environment:'winter'},
 battle360:{mode:'battle',mapSize:360,environment:'winter'},
 battle480:{mode:'battle',mapSize:480,environment:'winter'},
 sk360:{...tac,environment:'woodland',mode:'skirmish',mapSize:360,squads:12,armour:'auto',transport:'seeded',fireSupport:'combined'},
 big480:{...tac,environment:'woodland',mode:'skirmish',mapSize:480,squads:24,armour:'auto',transport:'seeded',fireSupport:'combined'},
 big720:{...tac,environment:'woodland',mode:'skirmish',mapSize:720,squads:32,armour:'auto',transport:'seeded',fireSupport:'combined'},
 night240:{...tac,timeOfDay:'night',environment:'urban',mode:'skirmish',mapSize:240,squads:6,armour:'auto',transport:'seeded',fireSupport:'mortars'},
 trench:{...tac,environment:'barren',mode:'trench',mapSize:240,squads:6,armour:'none',transport:'none',fireSupport:'mortars'},
 survival:{mode:'survival',mapSize:180,environment:'winter'},
 house:{squads:3,mapSize:120,mode:'survival',scenario:'house'},
 landing:{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',
  fireSupport:'mortars',squads:6,landingScale:'company',landingPrep:{}},
 'landing-bn':{...tac,environment:'barren',mode:'skirmish',scenario:'landing',compactLayout:'beach',mapSize:240,armour:'none',transport:'none',
  fireSupport:'mortars',squads:8,landingScale:'battalion',landingPrep:{recon:true},coast:'wall',landingDoctrine:'neptune',landingDefence:'period',landingWeight:'followon'},
 km1:{...tac,environment:'woodland',mode:'skirmish',mapSize:1000,squads:24,armour:'auto',transport:'seeded',fireSupport:'combined'},
 'km1-450':{...tac,environment:'woodland',mode:'skirmish',mapSize:1000,squads:32,armour:'auto',transport:'seeded',fireSupport:'combined'}
};
