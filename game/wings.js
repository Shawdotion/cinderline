/* GENERATED from src/wings.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* wings.ts (Wings, pieces W1 and W2): every fixed-wing aircraft as one rigid body, built from its parts, and flown the same
   way whether the AI or the player has the stick.

   W1 laid the foundation and W2 the stall and the surfaces; the engines, the stick's laws, the roster and the drawing come
   in later pieces. What is here:

     THE FRAME      The battle's frame (x east, y south, z up) is left-handed, and every sign in the books of flight
                    mechanics assumes right-handed axes. So the body is flown in the books' own axes and converted only at
                    the edge (the frame section below).
     THE BODY       Position and velocity in the earth's axes (north, east, down); the attitude as a unit quaternion, body
                    to earth, which never breaks in a loop, a vertical climb or a spin (Euler angles divide by cos theta and
                    do); the rates of turn p, q, r in the body's own axes; the mass, the inertias Ixx, Iyy, Izz and the
                    cross-inertia Ixz, the centre of gravity; and the angular momentum H of the engines and propellers along
                    the body's x axis (none yet: a later piece spins them, and the gyroscope is already in the equations).
                    From W2 it also carries its controls (what each is asked for, and where its surfaces are), the states
                    its effects keep (each panel's separation point), and a short record of its wing's lift, which the tail
                    meets a moment later.
     THE EQUATIONS  Newton's in the earth's axes: m dv/dt = C F + m g_eff down, with F the parts' forces in the body's
                    axes, C the attitude's rotation, and g_eff the weight the round Earth leaves (air.ts). Euler's in the
                    body's axes, with Gamma = Ixx Izz - Ixz^2:
                      L' = L - (Izz - Iyy) q r + Ixz p q
                      M' = M - (Ixx - Izz) p r - Ixz (p^2 - r^2) - H r
                      N' = N - (Iyy - Ixx) p q - Ixz q r + H q
                      dp/dt = (Izz L' + Ixz N') / Gamma,  dq/dt = M' / Iyy,  dr/dt = (Ixz L' + Ixx N') / Gamma
                    The (Izz - Iyy) q r and (Ixx - Izz) p r terms are the inertial coupling that pitched an F-100 up when it
                    rolled hard; they come with the full equations, unwritten. In a spin they are what holds the nose up.
     THE STEP       Four substeps of 1/120 s to each of the battle's steps of 1/30 s: a small fighter's roll settles in a
                    tenth of a second, and a step must be small beside that. Each substep is semi-implicit:
                      1. the forces and moments, worked out once at the substep's start and held through it;
                      2. every state the parts keep carried on from what those forces met (an actuator by its exact
                         first-order lag, a separation point by its own, the wing's lift written to its record);
                      3. the velocity from the forces, and the rates of turn from the moments;
                      4. then the body's own spin coupling (the inertial and gyroscopic terms above), worked out at the
                         substep's middle, by four passes (the implicit midpoint rule);
                      5. the attitude turned by the exponential map at that middle rate (exact for a rate held over the
                         substep), and renormalised; the position moved by the new velocity.
                    Why step 4 is implicit: worked out at the start instead, those terms add energy every substep (by
                    h^2/2 times the spin's acceleration squared, weighted by the inertia), and a body left tumbling gains
                    tens of per cent in a minute. At the middle, a tumbling body keeps its energy and its angular momentum
                    to the last digits, as a real one does. Why the attitude and the position follow the rate and the
                    velocity after the push, not before: an oscillation of attitude against rate (the short period) then
                    neither grows nor dies away by the method itself. The phugoid is speed against the path's angle, both
                    parts of the one velocity pushed together, and loses about w h / 2 of its damping ratio to the step
                    (0.0016 at 30 m/s, less the faster it flies). A body falling freely lags g h t / 2 behind the exact
                    fall, 2.5 m after a minute; in steady flight the lift holds the weight and nothing lags.
     THE AIRCRAFT   An aircraft is never a table of fixed numbers. It is PARTS (wing panels, tail, fin, fuselage, engines,
                    propellers, controls, structure, a pilot, a tank), each at its place in the airframe with its own mass;
                    EFFECTS, named phenomena a part can carry, each a function of what the part meets (the air there, the
                    body's motion, the controls) with its own figures, so a new phenomenon is a new effect, written once,
                    that any part can then carry; and MARKS, a version being its parent with a recorded change (a figure
                    set, a part added or taken away, an effect added or taken away). A mark resolves, the same way every
                    time, to one flat airframe: its parts with their effects' figures, and its mass, centre of gravity and
                    inertia worked out once and kept. The battle can always say which mark is flying and why it handles as
                    it does: its lineage, the chain of its marks with the reason for each.
                    An effect does one of four things: it adds a force (a panel, a fuselage, a drag area); it changes its
                    part's panel (a control surface, a flap, a slat, the wing's downwash at the tail, the sidewash, the
                    tailplane's wake over the fin, the ground); it gives the panel its lift curve (the stall); or it drives
                    the body's controls (the actuators). Those that keep a state keep it on the body, a few slots each, so
                    two bodies of one mark share nothing that changes.
     INERTIA        When no figures are published, Roskam's radii of gyration by class (Airplane Design Part V) give the
                    airframe's own; each part's mass (a tank, a store, the pilot) adds to it where it sits. But they are
                    class figures, and the three together need not make one body. For any body Ixx + Iyy - Izz =
                    2 sum(m z^2): twice its mass times the square of its mass's spread above and below the centre of
                    gravity. Roskam's three radii put the fighter's spread at 0.76 m, in a fuselage 1.45 m deep; ten WW2
                    fighters in the NACA's spin-tunnel tables spread theirs 0.23 to 0.43 m. So a type may give its
                    spread, zr, and its yaw is then worked from the other two: Izz = Ixx + Iyy - 2 m zr^2. The radii and
                    the spread are whole airplanes' figures at a normal loading, so they stand for the airframe's own
                    only while its parts carry little of its mass (the fighter's carry none). A type that moves much of
                    its mass into parts (an engine, say) gives its remainder's own figures about the remainder's own
                    centre: radii of its own or a published inertia, and the spread zr0^2 = (m zr^2 - sum mi dzi^2 -
                    m0 dz0^2) / m0, each height taken from the whole's centre.
     THE STALL      (W2) A panel that carries the stall effect flies through 360 degrees: attached flow on its lift line,
                    separated flow as a flat plate (Viterna and Corrigan), and between them one state, the separation
                    point x, which runs from the trailing edge (1, attached) to the leading edge (0), lags behind the air by
                    Goman and Khrabrov's two delays, and sets the panel's share of each by Kirchhoff's law. That is the
                    stall's lag, its hysteresis and its break, and a wing that drops into a spin.
     THE SURFACES   (W2) An elevator, an aileron, a rudder or a flap is a change to its panel: its lift line moved by the
                    flap effectiveness, its stall moved with it, its drag raised. Slats raise the stall. The gear and an
                    airbrake are drag areas. The adverse yaw of an aileron is the down-going side's induced drag, unwritten.
     THE TAIL'S AIR (W2) The wing's downwash at the tail, from the wing's lift as it was l_t / V seconds ago (which is the
                    C_m alpha-dot derivative); the sidewash at the fin; the fin and rudder in the tailplane's wake at a
                    spin's angles.
     THE FUSELAGE   (W2) A slender body: Munk's destabilising moments on its forebody, its crossflow drag along the whole
                    length (Allen and Perkins), which is also the spin's damping, and its own drag.
     THE GROUND     (W2) Near the ground the wing's induced drag and its downwash at the tail fall by McCormick's factor:
                    the float, and the nose dropping in the flare.
     THE GLIDER     A sailplane for the checks, from W1, now with its stall, its tail's downwash and the ground.
     THE FIGHTER    (W2) An unpowered airframe of a single-seat fighter's size from the Second World War, with ailerons,
                    elevator, rudder and split flaps, for the checks that want one (its ailerons the Spitfire's as the NACA
                    lists them, every other figure EST).

   Low speed only: the Mach number's part (the lift slope's rise, C_Lmax falling, the drag rise, the tuck, a delta's vortex
   lift) is the next piece's, with the engines. Its seam is the stall's curve: each of those is a change to the figures the
   curve reads (CLa, CLmax, CD0) made by an effect on the same part, as a surface changes them now.

   Nothing in a battle calls this yet, so every battle is fought as before. A later piece keeps the body as a row of an
   engine table (f64 columns, the mark as an index), stepped by one engine system; here it is a plain object.
   Deterministic: the battle's maths kit (CinderDMath) for every sine, cosine, arctangent, exponential and logarithm; sqrt
   and hypot from Math; every sum in a fixed order (parts as listed, effects as each part lists them). Every figure of the
   two check airframes is an estimate (EST); Roskam's radii, the equations and the named laws are the books'. */
(function (root     ) {
  'use strict';

  const DM = root.CinderDMath, AIR = root.CinderAir;
  if (!DM || !AIR) return;
                                     
                                        
  const PI = Math.PI, TAU = 2 * PI, DEG = PI / 180;
  const wrap = (a        ) => { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };

  /* ---- the frame --------------------------------------------------------------------------------------------------------

     The battle's frame is x east, y south, z up, and east x south points down: a left-handed frame. In one, every
     pseudovector (a rate of turn, a moment, an angular momentum) changes sign against the books, and one missed change
     turns a Camel the wrong way. So inside, the earth's axes are north, east, down (NED) and the body's are x forward,
     y along the right wing, z down: both right-handed, Etkin's and Stevens and Lewis's. Nothing that turns ever crosses
     to the battle's frame; only points, velocities and three angles do, and only here:
       battle x = E, y = -N, z = -D
       heading a = psi - pi/2 (psi from north toward east, the battle's from east toward south)
       pitch theta (nose up +) and bank phi (right wing down +) the same in both, as flight.ts axes() has them. */
  function toNED(x        , y        , z        )     { return [-y, x, -z]; }
  function toBattle(n        , e        , d        )     { return [e, -n, -d]; }
  function headingOf(psi        )         { return wrap(psi - PI / 2); }
  function psiOf(angle        )         { return wrap(angle + PI / 2); }

  /* ---- the attitude ------------------------------------------------------------------------------------------------------ */

                                                                   
  /* The quaternion of a heading, a pitch and a bank, turned in that order (yaw, then pitch, then roll). */
  function quat(psi        , theta        , phi        , o      )       {
    const cy = DM.cos(psi / 2), sy = DM.sin(psi / 2), cp = DM.cos(theta / 2), sp = DM.sin(theta / 2);
    const cr = DM.cos(phi / 2), sr = DM.sin(phi / 2);
    o.q0 = cr * cp * cy + sr * sp * sy;
    o.q1 = sr * cp * cy - cr * sp * sy;
    o.q2 = cr * sp * cy + sr * cp * sy;
    o.q3 = cr * cp * sy - sr * sp * cy;
    return o;
  }
  /* The three angles back, read only for the battle's fields and the gauges. The kit has no arcsine, so the pitch is an
     arctangent of its sine over its cosine. At a pitch of 90 degrees the heading and the bank are one turn and atan2 splits
     it as it may; whatever must not care (a camera, a gunsight) reads axesOf instead. */
  function eulerOf(b      )                                              {
    const q0 = b.q0, q1 = b.q1, q2 = b.q2, q3 = b.q3;
    const s = Math.max(-1, Math.min(1, 2 * (q0 * q2 - q1 * q3)));
    /* (straight up or down the heading and the bank are one turn: all of it read as heading, the bank nought; both atan2s
       read rounding there, and a vertical launch written 143 degrees off its true attitude) */
    if (1 - Math.abs(s) < 1e-12) return { psi: DM.atan2(2 * (q0 * q3 - q1 * q2), 1 - 2 * (q1 * q1 + q3 * q3)), theta: s > 0 ? Math.PI / 2 : -Math.PI / 2, phi: 0 };
    return {
      psi: DM.atan2(2 * (q0 * q3 + q1 * q2), 1 - 2 * (q2 * q2 + q3 * q3)),
      theta: DM.atan2(s, Math.sqrt(1 - s * s)),
      phi: DM.atan2(2 * (q0 * q1 + q2 * q3), 1 - 2 * (q1 * q1 + q2 * q2)),
    };
  }
  /* The rotation, body to NED, row by row: C[3 i + j] is the NED component i of body axis j. Its transpose takes NED to
     the body. */
  function dcm(b      , C              )               {
    const q0 = b.q0, q1 = b.q1, q2 = b.q2, q3 = b.q3;
    C[0] = 1 - 2 * (q2 * q2 + q3 * q3); C[1] = 2 * (q1 * q2 - q0 * q3); C[2] = 2 * (q1 * q3 + q0 * q2);
    C[3] = 2 * (q1 * q2 + q0 * q3); C[4] = 1 - 2 * (q1 * q1 + q3 * q3); C[5] = 2 * (q2 * q3 - q0 * q1);
    C[6] = 2 * (q1 * q3 - q0 * q2); C[7] = 2 * (q2 * q3 + q0 * q1); C[8] = 1 - 2 * (q1 * q1 + q2 * q2);
    return C;
  }
  /* The attitude turned by the body rates (wx, wy, wz) held for h seconds: the exponential map, a turn of |w| h about w's
     own axis, q <- q (cos(|w| h / 2), w/|w| sin(|w| h / 2)), exact for a rate held over the substep. Two kit calls; for a
     body hardly turning, the sine's series, which never divides by nothing. Then the length set back to one, so that
     rounding never stretches the attitude. */
  function turn(b      , wx        , wy        , wz        , h        )       {
    const w = Math.sqrt(wx * wx + wy * wy + wz * wz), half = 0.5 * w * h;
    let c        , s        ;
    if (half < 1e-4) { c = 1 - half * half / 2; s = 0.5 * h * (1 - half * half / 6); }
    else { c = DM.cos(half); s = DM.sin(half) / w; }
    const dx = wx * s, dy = wy * s, dz = wz * s, a0 = b.q0, a1 = b.q1, a2 = b.q2, a3 = b.q3;
    const q0 = a0 * c - a1 * dx - a2 * dy - a3 * dz;
    const q1 = a0 * dx + a1 * c + a2 * dz - a3 * dy;
    const q2 = a0 * dy - a1 * dz + a2 * c + a3 * dx;
    const q3 = a0 * dz + a1 * dy - a2 * dx + a3 * c;
    const k = 1 / Math.sqrt(q0 * q0 + q1 * q1 + q2 * q2 + q3 * q3);
    b.q0 = q0 * k; b.q1 = q1 * k; b.q2 = q2 * k; b.q3 = q3 * k;
  }
  /* The airframe's nose, right wing and top in the battle's frame, straight from the attitude (no angles in between):
     flight.ts axes(angle, pitch, roll) gives the same three, so the drawing, the sights and a camera read a fixed-wing
     aircraft as they read the jets now, and go on reading it straight up. */
  function axesOf(b      )                          {
    const M = dcm(b, new Float64Array(9));
    return { F: [M[3], -M[0], -M[6]], R: [M[4], -M[1], -M[7]], U: [-M[5], M[2], M[8]] };
  }

  /* ---- parts, effects and marks ------------------------------------------------------------------------------------------ */

                                                                                             
                                                                                                          
  /* an effect as one part carries it: its figures, what it worked out once, and where its state starts on the body (-1:
     none) */
                                                                    
  /* a part resolved; `mods` are its effects that change its panel, `curve` the one that gives its panel its lift curve */
                                                                                                           
  /* What the effects on a part make of its panel, gathered afresh each time the panel works out its force: the flow turned
     down at it (rad) and its side flow's share added (the sidewash), its dynamic pressure's share, the shift of its lift
     line (rad of angle of attack: more lift +), the changes of its stall's lift, positive and negative (the negative as a
     magnitude), its added profile drag, its section's added moment, the factor on its induced flow (its induced drag, and
     the downwash it sheds), and the turn of its chord line by its surfaces (rad, as the lift line: the plate a separated
     flow sees runs from the leading edge to the deflected trailing edge) with that turn's sine and cosine. */
                                                                                                                                                                                                                                 
                                                       
  /* What an effect is given each time the forces are worked out: the body, its attitude's rotation, the air at its
     centre of gravity, the centre's velocity through still air in the body's axes, the wind at any point of the airframe
     (in the body's axes), the controls' positions, the time; whether the air is taken as settled (a trim or a derivative:
     every lag at its end), the wing's lift so far in this reckoning (the sum of qS C_L over its panels, of qS, and of qS
     times each panel's factor on its induced flow), and the centre of gravity's height over the ground (Infinity where
     none is known). */
                 
                                                                              
                                                    
                                                     
                             
                                                                            
   
  /* An effect: a name, what it models, the figures it takes with their defaults (NaN: no default, the part must give it),
     the state it keeps per part on each body (f64 slots), what it works out once a mark (prepare, given its figures, the
     part's definition and the figures of every effect the part carries), how its state starts (init), and whichever of
     its four jobs it does: apply (adds a force), mod (changes its part's panel), curve (gives the panel its lift curve),
     advance (carries its state on by a substep). `reads` names a kind of part whose forces it reads in the same reckoning:
     those parts must be listed before it. */
                    
                                                                                   
                                                                                 
                                                                           
                                                                                            
                                                                                                                         
                                                                                                                                                                    
                                                                                             
                                                                                                                         
                                                
                                                                                                         
                                                                                                                      
                                                                                                                      
                                                                                              
                                                                                 
                                                                                                                       
                                                                                               
                                                                                 
                                                                                                                         
                                                                                                             
                                                                                                  
                                                                                                                         
                                                                            
                                                                                         
   
  /* A shaft's output: its power (W), its speed (rad/s), the supercharger's gear it ran in (0 the first), and whether its
     rammed intake fell short of the boost asked for (1: at full throttle, above its full-throttle height) */
                                                                                    
                                                                          
  /* A type: its airframe's own figures (its mass without what its parts carry, span and length in m, its own centre of
     gravity in the reference axes, x forward, y right, z down, m from the type's datum; its inertia when published, or
     its class for Roskam's radii, or radii of its own, and the tilt of its principal axis below the body's x (rad); with
     the radii, the spread of its own mass above and below its centre of gravity when known (zr, the root mean square of
     each mass's height over that centre, m), from which its yaw is worked (a whole airplane's radii and spread stand for
     its own only while its parts carry no mass: INERTIA above); the wing's mean aerodynamic chord when known), and its
     parts. */
                     
                                                                                      
                                                                                        
                     
   
  /* A recorded change:
       { op: 'set', part, path, to }        a part's figure: path 'mass', 'at', 'kind', or '<effect>.<figure>'
       { op: 'airframe', path, to }         the airframe's own: 'mass', 'span', 'length', 'cg', 'inertia', 'cls', 'radii', 'tilt',
                                            'zr', 'mac'
       { op: 'add', def } / { op: 'remove', part }
       { op: 'addEffect', part, effect, figures } / { op: 'removeEffect', part, effect } */
                                                                                                                            
                                                                                                   
  /* A mark resolved: the flat description every body flying it shares. S is its wing's area (its 'wing' panels'), mac the
     wing's mean chord; nState the state slots a body of it keeps; adv the effects that carry a state on each substep, in
     order; spun those with turning parts; ctl the one that drives the controls, if any. */
                      
                                                                                          
                                                                                   
                                                                          
                                                                  
                                                                                                                         
                                                            
   

  const EFFECTS = new Map                (), TYPES = new Map                 (), MARKS = new Map                 ();
  const CACHE = new Map                  ();
  const copy =    (v   )    => (v == null ? v : JSON.parse(JSON.stringify(v)));
  /* (a definition is copied and frozen as it is registered: one changed in place afterwards, or put straight into a
     registry, was served stale from the cache) */
  function frozen   (v   )    {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); for (const k of Object.keys(v       )) frozen((v       )[k]); }
    return v;
  }
  /* Each registration forgets every resolved airframe: they are made once, when first flown, and a definition loaded
     after one was made must not leave it stale. */
  function registerEffect(def        )         {
    const d         = Object.freeze(Object.assign({}, def, { figures: Object.freeze(Object.assign({}, def.figures)) }));
    EFFECTS.set(d.name, d); CACHE.clear(); return d;
  }
  /* (a type or a mark is read for a number that is no number as it is copied: JSON writes NaN and Infinity as null, and
     null is a figure left out, so a spread, a tilt, a mean chord or a part's mass given as NaN resolved as though it had
     not been given, and flew without a word) */
  const finite = (who        ) => (k        , v     ) => {
    if (typeof v === 'number' && !Number.isFinite(v)) throw new Error('wings: ' + who + ': ' + (k || 'a figure') + ' is ' + v);
    return v;
  };
  function registerType(def         )          {
    if (MARKS.has(def.name)) throw new Error('wings: ' + def.name + ' is a mark already');
    const d = frozen(JSON.parse(JSON.stringify(def, finite(def.name)))); TYPES.set(d.name, d); CACHE.clear(); return d;
  }
  function registerMark(def         )          {
    if (TYPES.has(def.name)) throw new Error('wings: ' + def.name + ' is a type already');
    const d = frozen(JSON.parse(JSON.stringify(def, finite(def.name)))); MARKS.set(d.name, d); CACHE.clear(); return d;
  }
  function forget()       { CACHE.clear(); }

  /* Roskam's radii of gyration (Airplane Design Part V), as fractions of the span (roll), the length (pitch) and their
     mean (yaw): single-engine propeller aircraft, and jet fighters. */
  const RADII                     = { prop: [0.25, 0.38, 0.39], jet: [0.23, 0.38, 0.52] };
  /* An airframe's inertia from its mass (kg), span and length (m) by those radii (kg m^2), and the cross-inertia from the
     tilt eps of its principal axis below the body's x: Ixz = (Izz - Ixx) sin(2 eps) / 2. */
  function roskam(m        , span        , length        , R    , tilt        )          {
    const kx = span * R[0] / 2, ky = length * R[1] / 2, kz = (span + length) / 2 * R[2] / 2;
    const Ixx = m * kx * kx, Iyy = m * ky * ky, Izz = m * kz * kz;
    return { Ixx, Iyy, Izz, Ixz: 0.5 * (Izz - Ixx) * DM.sin(2 * tilt) };
  }

                                                                                                                                                                                                         
  const AIRFRAME_FIGURES = ['cls', 'radii', 'tilt', 'zr', 'mass', 'span', 'length', 'cg', 'inertia', 'sub', 'mac'];
  /* One recorded change, applied to the working copy. A change that does not fit the airframe (a part that is not there,
     an effect it does not carry) is an error in the record, and it stops the resolving: a mark never flies half made. */
  function change(F       , c        , who        )       {
    const find = (id                    )         => {
      const i = F.parts.findIndex((p) => p.id === id);
      if (i < 0) throw new Error('wings: ' + who + ': no part ' + id);
      return i;
    };
    switch (c.op) {
      case 'airframe':
        if (!c.path || AIRFRAME_FIGURES.indexOf(c.path) < 0) throw new Error('wings: ' + who + ': the airframe has no figure ' + c.path);
        (F       )[c.path] = copy(c.to);
        return;
      case 'set': {
        const P = F.parts[find(c.part)], path = c.path || '';
        if (path === 'mass') { P.mass = c.to; return; }
        if (path === 'at') { P.at = copy(c.to); return; }
        if (path === 'kind') { P.kind = c.to; return; }
        const dot = path.indexOf('.'), en = path.slice(0, dot), fn = path.slice(dot + 1);
        if (dot < 0 || !P.effects || !P.effects[en]) throw new Error('wings: ' + who + ': part ' + P.id + ' carries no effect ' + en);
        P.effects[en][fn] = c.to;
        return;
      }
      case 'add': {
        const def = c.def;
        if (!def || !def.id) throw new Error('wings: ' + who + ': a part to add needs an id');
        if (F.parts.some((p) => p.id === def.id)) throw new Error('wings: ' + who + ': there is a part ' + def.id + ' already');
        F.parts.push(copy(def));
        return;
      }
      case 'remove':
        F.parts.splice(find(c.part), 1);
        return;
      case 'addEffect': {
        const P = F.parts[find(c.part)], en = c.effect || '';
        if (!P.effects) P.effects = {};
        if (P.effects[en]) throw new Error('wings: ' + who + ': part ' + P.id + ' carries ' + en + ' already');
        P.effects[en] = copy(c.figures || {});
        return;
      }
      case 'removeEffect': {
        const P = F.parts[find(c.part)], en = c.effect || '';
        if (!P.effects || !P.effects[en]) throw new Error('wings: ' + who + ': part ' + P.id + ' carries no effect ' + en);
        delete P.effects[en];
        return;
      }
    }
    throw new Error('wings: ' + who + ': no change called ' + c.op);
  }

  /* FNV-1a over the resolved airframe's figures, and the spread its yaw was worked from where it had one: two marks that
     come to the same figures have the same digest, and a proof can tell that the page and the headless run fly the same
     one. */
  function fnv(text        )         {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  /* A type or a mark as the flat airframe it flies as: the chain from the type down to it, each mark's changes applied in
     order to a copy (no definition is ever changed), each part's effects given their figures (the effect's defaults, then
     the part's own; a figure the effect does not take, or one it needs and was not given, is an error), each state given
     its slots, and the mass, centre of gravity and inertia worked out. Made once a mark and kept. */
  function resolve(name        )           {
    const hit = CACHE.get(name);
    if (hit) return hit;
    const chain            = [], seen = new Set        ();
    let at = name, base                 = null;
    while (!base) {
      if (seen.has(at)) throw new Error('wings: the marks of ' + name + ' come back round to ' + at);
      seen.add(at);
      const T = TYPES.get(at);
      if (T) { base = T; break; }
      const M = MARKS.get(at);
      if (!M) throw new Error('wings: no type or mark called ' + at);
      chain.unshift(M);
      at = M.parent;
    }
    const F        = { cls: base.cls || '', radii: base.radii ? copy(base.radii) : null, tilt: base.tilt || 0, mass: base.mass,
      span: base.span, length: base.length, cg: copy(base.cg), inertia: base.inertia ? copy(base.inertia) : null, sub: (base       ).sub,
      mac: base.mac, zr: base.zr, parts: copy(base.parts) };
    const lineage                                                 = [{ name: base.name, why: base.about }];
    for (const M of chain) {
      for (const c of M.changes) change(F, c, M.name);
      lineage.push(M.year != null ? { name: M.name, why: M.why, year: M.year } : { name: M.name, why: M.why });
    }
    /* (the record checked before anything is worked out from it: a mass given as text, a point with two figures or a
       part with none resolved silently, and flew with no tail or threw on its first step) */
    const fin = (v     ) => typeof v === 'number' && Number.isFinite(v), vec = (v     ) => Array.isArray(v) && v.length === 3 && v.every(fin);
    const bad = (what        ) => { throw new Error('wings: ' + name + ': ' + what); };
    if (!fin(F.mass) || F.mass < 0) bad('the airframe\'s mass is ' + F.mass);
    if (!fin(F.span) || F.span <= 0 || !fin(F.length) || F.length <= 0) bad('its span and length are ' + F.span + ', ' + F.length);
    if (!vec(F.cg)) bad('its centre of gravity is ' + JSON.stringify(F.cg));
    if (F.sub != null && (!fin(F.sub) || F.sub < 30)) bad('its substeps a second are ' + F.sub);
    if (F.mac != null && (!fin(F.mac) || F.mac <= 0)) bad('its mean chord is ' + F.mac);
    if (F.zr != null && (!fin(F.zr) || F.zr < 0)) bad('the spread of its mass above and below its centre is ' + JSON.stringify(F.zr));
    for (const pd of F.parts) {
      if (!vec(pd.at)) bad('part ' + pd.id + ' is at ' + JSON.stringify(pd.at));
      if (pd.mass != null && (!fin(pd.mass) || pd.mass < 0)) bad('part ' + pd.id + '\'s mass is ' + JSON.stringify(pd.mass));
    }
    /* the parts, each effect with its figures, what it works out once, and its state's slots */
    let nState = 0;
    const parts         = F.parts.map((pd) => {
      const names = Object.keys(pd.effects || {}), all                          = {}, defs           = [];
      for (const en of names) {
        const def = EFFECTS.get(en);
        if (!def) throw new Error('wings: ' + name + ': part ' + pd.id + ' carries ' + en + ', which is no effect');
        const given = (pd.effects                           )[en], fig          = Object.assign({}, def.figures);
        for (const k of Object.keys(given)) {
          if (!(k in def.figures)) throw new Error('wings: ' + name + ': ' + en + ' takes no figure ' + k + ' (part ' + pd.id + ')');
          fig[k] = given[k];
        }
        for (const k of Object.keys(fig)) if (!Number.isFinite(fig[k])) throw new Error('wings: ' + name + ': ' + en + ' needs ' + k + ' (part ' + pd.id + ')');
        all[en] = Object.freeze(fig); defs.push(def);
      }
      const fx       = names.map((en, i) => {
        const def = defs[i], off = def.states ? nState : -1;
        if (def.states) nState += def.states;
        return { def, fig: all[en], prep: def.prepare ? Object.freeze(def.prepare(all[en], pd, all)) : null, off };
      });
      const mods = fx.filter((e) => e.def.mod), curves = fx.filter((e) => e.def.curve);
      if (curves.length > 1) bad('part ' + pd.id + ' carries two lift curves');
      if ((mods.length || curves.length) && !all.panel) bad('part ' + pd.id + ' carries what changes a panel, and has none');
      return Object.freeze({ id: pd.id, kind: pd.kind, at: Object.freeze(copy(pd.at))      , mass: pd.mass || 0, fx: Object.freeze(fx)        ,
        mods: Object.freeze(mods)        , curve: curves[0] || null });
    });
    /* (an effect that reads a kind of part in the same reckoning comes after every part of that kind: a tail listed before
       its wing met no downwash in a trim) */
    parts.forEach((P, i) => {
      for (const e of P.fx) if (e.def.reads && parts.some((Q, j) => j > i && Q.kind === e.def.reads)) bad('part ' + P.id + ' reads the ' + e.def.reads + ', listed after it');
    });
    /* the airframe's own inertia, about its own centre of gravity: published, or by its class's radii, or its own */
    const R = F.radii || RADII[F.cls];
    if (!F.inertia && !R) throw new Error('wings: ' + name + ': no inertia published and no class (' + F.cls + ') to estimate it by');
    let own = F.inertia || roskam(F.mass, F.span, F.length, R      , F.tilt);
    /* (the yaw from the other two: for any body Ixx + Iyy - Izz = 2 sum(m z^2), twice its mass times the square of its
       spread above and below the centre of gravity. Roskam's three propeller-class radii, taken together, put the
       fighter's mass 0.76 m above and below its centre in a fuselage 1.45 m deep (and any airframe's at least 0.077 of
       its length, whatever its span), where ten WW2 fighters in the NACA's spin-tunnel tables spread theirs 0.23 to
       0.43 m, 0.023 to 0.044 of their lengths (RM L7E15, the makers' normal loadings; RM L8D28 table II, model 1, a
       model's own at full scale). A type that gives its spread has its yaw from it, and the principal axis's tilt then
       gives its Ixz as Roskam's rule does; the cap below is the same rule for the yaw, with no spread at all. Two spreads
       are no body's, and both are refused here, where the parts' own masses, added below, cannot hide them: too wide a
       one leaves Izz under |Ixx - Iyy|; too narrow a one cannot hold a tilted principal axis, since sum(m x z)^2 is at
       most sum(m x^2) sum(m z^2), so mass within zr of the plane of the wings leans its axis only so far out of it (at
       1 degree the fighter needs 0.031 m)) */
    if (!F.inertia && F.zr != null) {
      const Iz = own.Ixx + own.Iyy - 2 * F.mass * F.zr * F.zr;
      if (Iz < Math.abs(own.Ixx - own.Iyy)) bad('a spread of ' + F.zr + ' m above and below its centre leaves it a yaw no body has');
      const xz = 0.5 * (Iz - own.Ixx) * DM.sin(2 * F.tilt);
      if ((own.Iyy + Iz - own.Ixx) / 2 * (F.mass * F.zr * F.zr) < xz * xz) bad('a spread of ' + F.zr + ' m above and below its centre is too little for its principal axis, tilted ' + (F.tilt / DEG).toFixed(1) + ' degrees');
      own = { Ixx: own.Ixx, Iyy: own.Iyy, Izz: Iz, Ixz: xz };
    }
    /* (Roskam's radii overshoot the yaw: for the F-16 they give Izz 94,180 kg m^2 where Ixx + Iyy is 86,816, and no body's
       moment about one axis is more than about the other two together. An aircraft's mass lies nearly in the plane of its
       wings, so its Izz sits near that limit (Stevens and Lewis's own F-16: 85,552 against 88,549): an estimate is capped
       at it) */
    if (!F.inertia && own.Izz > own.Ixx + own.Iyy) own = { Ixx: own.Ixx, Iyy: own.Iyy, Izz: own.Ixx + own.Iyy, Ixz: own.Ixz };
    /* the mass and the centre of gravity with the parts' masses where they sit; then every mass taken about that centre
       (the parallel axes: a mass m at (dx, dy, dz) from it adds m (dy^2 + dz^2) to Ixx, and so on, and m dx dz to Ixz). A
       mass off the centre line adds to Ixy and Iyz too, which the equations leave out: they are for a symmetric airframe,
       so a store on one wing wants its twin on the other. */
    let m = F.mass, sx = F.mass * F.cg[0], sy = F.mass * F.cg[1], sz = F.mass * F.cg[2];
    for (const P of parts) if (P.mass) { m += P.mass; sx += P.mass * P.at[0]; sy += P.mass * P.at[1]; sz += P.mass * P.at[2]; }
    const cg     = [sx / m, sy / m, sz / m];
    let Ixx = own.Ixx, Iyy = own.Iyy, Izz = own.Izz, Ixz = own.Ixz;
    const point = (mm        , x        , y        , z        ) => {
      const dx = x - cg[0], dy = y - cg[1], dz = z - cg[2];
      Ixx += mm * (dy * dy + dz * dz); Iyy += mm * (dx * dx + dz * dz); Izz += mm * (dx * dx + dy * dy); Ixz += mm * dx * dz;
    };
    point(F.mass, F.cg[0], F.cg[1], F.cg[2]);
    for (const P of parts) if (P.mass) point(P.mass, P.at[0], P.at[1], P.at[2]);
    /* (an inertia no body can have: Gamma must be positive, and no moment more than the other two together) */
    const tol = 1e-9 * (Ixx + Iyy + Izz);
    if (!(Ixx > 0 && Iyy > 0 && Izz > 0 && Ixx * Izz - Ixz * Ixz > 0) || Ixx + Iyy < Izz - tol || Iyy + Izz < Ixx - tol || Izz + Ixx < Iyy - tol)
      bad('its inertia ' + [Ixx, Iyy, Izz, Ixz].map((v) => v.toFixed(1)).join(', ') + ' is no body\'s');
    /* the wing's area, its mean chord (given, or its area over its span), and who carries a state on */
    let S = 0;
    for (const P of parts) if (P.kind === 'wing') for (const e of P.fx) if (e.def.name === 'panel') S += e.fig.S;
    const mac = F.mac || (S > 0 ? S / F.span : 0);
    const adv                       = [], spun                       = [], held                       = [], fluid                       = [];
    let ctl                            = null;
    for (const P of parts) for (const e of P.fx) {
      if (e.def.advance) adv.push({ P, e });
      if (e.def.spin) spun.push({ P, e });
      if (e.def.mass) held.push({ P, e });
      if (e.def.fluid) fluid.push({ P, e });
      if (e.def.name === 'controls') { if (ctl) bad('two parts drive its controls'); ctl = { P, e }; }
    }
    /* (with the spread its yaw was worked from, where one was, so that a mark that changes it is a new airframe to a proof
       even where the yaw rounds to the same bits; a type without one digests as it always has) */
    const zr = F.inertia || F.zr == null ? undefined : F.zr;
    const digest = fnv(JSON.stringify({ m, cg, I: [Ixx, Iyy, Izz, Ixz], zr, span: F.span, length: F.length, sub: F.sub || SUB, mac,
      parts: parts.map((P) => [P.id, P.kind, P.at, P.mass, P.fx.map((e) => [e.def.name, e.fig])]) }));
    const from = F.inertia ? 'published' : (F.radii ? 'its own radii' : 'Roskam, ' + F.cls) + (zr != null ? '; its yaw by its spread, ' + zr + ' m' : '');
    const A           = Object.freeze({ name, lineage: Object.freeze(lineage)                       , digest, cls: F.cls, span: F.span, length: F.length, sub: F.sub || SUB,
      S, mac, m, cg: Object.freeze(cg)      , Ixx, Iyy, Izz, Ixz,
      own: Object.freeze({ mass: F.mass, cg: copy(F.cg), inertia: own, from }),
      parts: Object.freeze(parts)          , nState, adv: Object.freeze(adv)                   , spun: Object.freeze(spun)                    , ctl,
      held: Object.freeze(held)                    , fluid: Object.freeze(fluid)                      });
    CACHE.set(name, A);
    return A;
  }

  /* A force (N, body axes) at a point of the airframe (m from the centre of gravity): it pushes, and it turns the body by
     r x F. */
  function addAt(W        , rx        , ry        , rz        , fx        , fy        , fz        )       {
    W.fx += fx; W.fy += fy; W.fz += fz;
    W.mx += ry * fz - rz * fy; W.my += rz * fx - rx * fz; W.mz += rx * fy - ry * fx;
  }

  /* ---- the controls -----------------------------------------------------------------------------------------------------

     Eleven channels, each signed as the pilot feels it: the elevator nose up +, the aileron rolling right +, the rudder
     yawing right + (each in radians of its surfaces' deflection), the flap down + (radians), the slat, the gear and
     the airbrake from 0 (in) to 1 (out), and the throttle from 0 (closed) to 1 (full); from W3.6b, each 0 to 1, the
     wheels' brakes, an airship's gas valves and its ballast's release. A body keeps two of each: cmd, what it is asked for
     (by the check, or the pilot's hands), and ctl, where it is. Each surface reads its own channel through its own gain and
     travel. How the stick moves the commands (cables, boost, fly-by-wire, the pilot's strength) is a later piece's. */
  const CH                         = { elevator: 0, aileron: 1, rudder: 2, flap: 3, slat: 4, gear: 5, brake: 6, throttle: 7, wheelbrake: 8, valve: 9, ballast: 10, trigger: 11 };
  const NCH = 12, CHK = ['e', 'a', 'r', 'f', 's', 'g', 'b', 't', 'k', 'v', 'w', 'x'];
  /* The actuators: each channel moved toward its command, limited to its travel, by an exact first-order lag (the
     position after h is the command less what was left times e^(-h/tau): exact for a command held over the substep, so
     the lag is the same at any substep), and no faster than its rate. Tau 0 is no lag, rate 0 no limit. A type with no
     part carrying them moves every surface where it is asked at once. */
  const ACT          = {};
  for (let i = 0; i < NCH; i++) {
    const k = CHK[i], surf = i < 3;
    ACT[k + 'Lo'] = surf ? -1 : 0; ACT[k + 'Hi'] = surf ? 1 : i === 3 ? PI / 2 : 1; ACT[k + 'Tau'] = 0; ACT[k + 'Rate'] = 0;
  }
  registerEffect({
    name: 'controls',
    about: 'the actuators: each channel limited to its travel and moved by an exact first-order lag, no faster than its rate',
    figures: ACT,
    states: 1 + NCH,
    prepare(f         ) {
      const G = { lo: []            , hi: []            , tau: []            , rate: []             };
      for (let i = 0; i < NCH; i++) { const k = CHK[i]; G.lo.push(f[k + 'Lo']); G.hi.push(f[k + 'Hi']); G.tau.push(f[k + 'Tau']); G.rate.push(f[k + 'Rate']); }
      return G;
    },
    advance(b      , part      , f         , G     , off        , h        ) {
      const s = b.s;
      /* (each lag's factor worked out once for a substep's length, and again only if it changes) */
      if (s[off] !== h) { s[off] = h; for (let i = 0; i < NCH; i++) s[off + 1 + i] = G.tau[i] > 0 ? 1 - DM.exp(-h / G.tau[i]) : 1; }
      for (let i = 0; i < NCH; i++) {
        /* (a command that is no number holds the surface where it is: one NaN followed in, and the surface, then the whole
           body, stayed NaN for good) */
        /* (C2b) a cut run's surface floats to the wind, and a pilot out of it has let go of the stick and the bar;
           (Brought down 7.363) unless a trim tab on it holds it: a surface free on its hinge floats where its tab's hinge
           moment balances its own, so it goes where the tab is set (b.tab: the surface's angle its tab holds it at, NaN
           for none), which a crew can still move on its own wire */
        let c = b.cmd[i];
        if (b.cut && b.cut[i]) c = b.tab && b.tab[i] === b.tab[i] ? b.tab[i] : 0;
        else if (b.out && (i < 3 || i === CH.trigger)) c = 0;
        if (c !== c) continue;
        const tgt = c < G.lo[i] ? G.lo[i] : c > G.hi[i] ? G.hi[i] : c, now = b.ctl[i];
        let nx = now + (tgt - now) * s[off + 1 + i];
        const r = G.rate[i] * h;
        if (r > 0) { if (nx - now > r) nx = now + r; else if (now - nx > r) nx = now - r; }
        b.ctl[i] = nx;
      }
    },
  });

  /* ---- the panel: a lifting surface --------------------------------------------------------------------------------------

     Each panel works out its own air: the velocity of its point through the air (the centre's, plus its share of the
     body's turn, omega x r, less the wind where it is), in its own plane, so its angle of attack is its own. The damping
     of every turn, the dihedral's roll away from a sideslip, the fin's turn into one and the tail's steadying all come out
     of that geometry, unwritten. Lift is square to its flow, toward its upper side; drag lies along the flow; both on q S,
     the dynamic pressure (eta times the free stream's: a tail in the fuselage's wake has less) on its area. The flow along
     its span does nothing here. The effects on its part change it first (a surface, the downwash, the ground). Its lift
     curve is the stall's when its part carries one; without, W1's line: C_L = C_La (alpha - a0), with C_D0 and the induced
     k C_L^2, for small angles only. Figures: S (m^2), CLa (per rad: the whole surface's three-dimensional slope), a0 (the
     angle of no lift, rad: a cambered section's is negative), i (its incidence on the body's x axis, leading edge up +,
     rad), phi (its plane's roll about the body's x axis: 0 a flat panel, -dihedral for a right wing, +dihedral for a left
     one, 90 degrees a fin, whose lift is to the right), CD0, k (1 / pi A e of the surface it is part of), eta, A (the
     wing's aspect ratio, for the roll's share below; 0 for a tail or a fin), c (its mean chord, m: the section's moment
     acts on it, and the stall's delays are counted in it), cm0 (its section's moment about its quarter chord, nose up +:
     a cambered section's is negative). */
  const MODS       = { eps: 0, ks: 0, eta: 1, da: 0, dC1p: 0, dC1m: 0, dCD0: 0, dCm: 0, ki: 1, dap: 0, sdap: 0, cdap: 1, sS: 0, sU: 0, sV: 0, sW: 0 }, CO       = { CL: 0, CD: 0, Cm: 0 };
  registerEffect({
    name: 'panel',
    about: 'a lifting surface: its own air, lift square to it, profile and induced drag along it, its section\'s moment',
    figures: { S: NaN, CLa: NaN, a0: 0, i: 0, phi: 0, CD0: 0.01, k: NaN, eta: 1, A: 0, c: 0, cm0: 0 },
    /* its chord c (forward) and its normal n (its upper side), in the body's axes: the incidence about the span, then the
       plane's roll about the body's x axis; and its span s = c x n, the axis its section's moment turns about */
    prepare(f         ) {
      const ci = DM.cos(f.i), si = DM.sin(f.i), cf = DM.cos(f.phi), sf = DM.sin(f.phi);
      /* (a wing panel's share of a roll: a rolling wing's load is antisymmetric, and its own induced flow takes more of it
         than strips count, by a2/a1 = (1 + a0/pi A) / (1 + 2 a0/pi A) with a0 the section's slope, about 6 per rad: 0.92 at
         the glider's aspect ratio 21.4, 0.8 at a fighter's 6. Without it a wing's roll damping came out 10 to 20 % high.
         A, the wing's aspect ratio; 0 for a tail or a fin) */
      const a0s = 6, kp = f.A > 0 ? (1 + a0s / (Math.PI * f.A)) / (1 + 2 * a0s / (Math.PI * f.A)) : 1;
      return { c: [ci, si * sf, -si * cf], n: [-si, ci * sf, -ci * cf], s: [0, cf, sf], kp };
    },
    apply(ctx     , part      , f         , G                                     , W        ) {
      const b = ctx.b, rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz, pp = b.p * G.kp;
      let u = ctx.u + b.q * rz - b.r * ry, v = ctx.v + b.r * rx - pp * rz, w = ctx.w + pp * ry - b.q * rx;
      if (!ctx.still) { const wb = ctx.wind(rx, ry, rz); u -= wb[0]; v -= wb[1]; w -= wb[2]; }
      /* what its part's other effects make of it */
      const M = MODS;
      M.eps = 0; M.ks = 0; M.eta = 1; M.da = 0; M.dC1p = 0; M.dC1m = 0; M.dCD0 = 0; M.dCm = 0; M.ki = 1; M.dap = 0; M.sdap = 0; M.cdap = 1; M.sS = 0; M.sU = 0; M.sV = 0; M.sW = 0;
      const mods = part.mods;
      for (let i = 0; i < mods.length; i++) { const e = mods[i]; (e.def.mod                              )(ctx, part, e.fig, e.prep, M, e.off, u, v, w); }
      /* (W3.3c) a share sS of it in a propeller's slipstream: worked out twice, in the free stream and in the slipstream
         (its added flow sU, sV, sW through the panel), and the two forces taken by their shares. The larger share goes
         last, so the stall's lag follows the air most of the panel meets. */
      const sS = M.sS > 0 ? (M.sS < 1 ? M.sS : 1) : 0;
      if (sS === 0) { flowForce(ctx, part, f, G, W, M, rx, ry, rz, u, v, w, 0, 1); }
      else if (sS < 0.5) { flowForce(ctx, part, f, G, W, M, rx, ry, rz, u + M.sU, v, w + M.sW, M.sV, sS); flowForce(ctx, part, f, G, W, M, rx, ry, rz, u, v, w, 0, 1 - sS); }
      else { if (sS < 1) flowForce(ctx, part, f, G, W, M, rx, ry, rz, u, v, w, 0, 1 - sS); flowForce(ctx, part, f, G, W, M, rx, ry, rz, u + M.sU, v, w + M.sW, M.sV, sS); }
    },
  });
  /* A panel's force from the flow (u, v, w) through it, taken k times: the downwash's turn and the sidewash's share, its
     curve, and the force at its point with its section's moment. A slipstream's side flow sv comes after the sidewash's
     share (the sidewash is the wing and fuselage turning the free stream's sideslip, not the propeller's swirl). */
  function flowForce(ctx     , part      , f         , G                                     , W        , M      , rx        , ry        , rz        , u        , v        , w        , sv        , k        )       {
      /* the flow turned down by the downwash, about the body's y axis (the series to the fifth power, which the kit's
         sine and cosine match to 1e-9 below 0.3 rad), and the sidewash's share added to its side flow */
      if (M.eps !== 0) {
        const e = M.eps, e2 = e * e;
        const ce = e2 < 0.09 ? 1 - e2 / 2 + e2 * e2 / 24 : DM.cos(e), se = e2 < 0.09 ? e * (1 - e2 / 6 + e2 * e2 / 120) : DM.sin(e);
        const u2 = u * ce + w * se; w = w * ce - u * se; u = u2;
      }
      if (M.ks !== 0) v *= 1 + M.ks;
      v += sv;
      /* along its chord, and down through it: the air meeting it from below is a positive angle of attack */
      const c = G.c, n = G.n;
      const uc = u * c[0] + v * c[1] + w * c[2], wn = -(u * n[0] + v * n[1] + w * n[2]);
      const V2 = uc * uc + wn * wn;
      if (!(V2 > 1e-8)) return;
      const V = Math.sqrt(V2), alpha = DM.atan2(wn, uc);
      let CL        , CD        , Cm        ;
      const cv = part.curve;
      if (cv) {
        (cv.def.curve                                )(ctx, part, cv.fig, cv.prep, cv.off, f, wn / V, uc / V, alpha, V, M, CO);
        CL = CO.CL; CD = CO.CD; Cm = CO.Cm;
      } else {
        CL = f.CLa * (alpha - f.a0 + M.da); CD = (f.CD0 + M.dCD0) + f.k * M.ki * CL * CL; Cm = f.cm0 + M.dCm;
      }
      const qS = 0.5 * ctx.rho * V2 * f.eta * M.eta * f.S * k, kL = qS * CL / V, kD = qS * CD / V;
      /* lift along (uc n + wn c) / V, square to the flow; drag along -(uc c - wn n) / V, the flow's own way */
      addAt(W, rx, ry, rz,
        kL * (uc * n[0] + wn * c[0]) - kD * (uc * c[0] - wn * n[0]),
        kL * (uc * n[1] + wn * c[1]) - kD * (uc * c[1] - wn * n[1]),
        kL * (uc * n[2] + wn * c[2]) - kD * (uc * c[2] - wn * n[2]));
      /* its section's own moment, about its span */
      if (f.c > 0 && Cm !== 0) { const Ms = qS * f.c * Cm, s = G.s; W.mx += Ms * s[0]; W.my += Ms * s[1]; W.mz += Ms * s[2]; }
      /* the wing's lift, for the tail behind it, and how much of its induced flow the ground leaves at each panel */
      if (part.kind === 'wing') { ctx.wL += qS * CL; ctx.wQS += qS; ctx.wG += qS * M.ki; }
  }

  /* ---- the stall: a panel through 360 degrees ---------------------------------------------------------------------------

     Three flows and one state.
       ATTACHED   the panel's line, C_L = C_La alpha_e, alpha_e its angle from its own lift line's zero (its camber's a0 and
                  its surfaces' shift), with its profile and induced drag (the panel's figures).
       SEPARATED  a flat plate (Viterna and Corrigan, NASA CP-2230, 1982): the force square to the plate,
                  C_N = C_Dmax sin alpha with C_Dmax = 1.11 + 0.018 A, so C_L = C_N cos alpha and C_D = C_N sin alpha + C_D0,
                  on to 180 degrees in a tail slide. The plate is the chord line as the panel's surfaces leave it, from the
                  leading edge to the deflected trailing edge (the surfaces below), so a surface on a stalled panel still
                  moves its force. It acts at its centre of pressure, from the quarter chord at nought to the half chord
                  broadside and on to the three-quarter chord backwards: a stalled wing pitches nose down.
       BETWEEN    the separation point x, from the trailing edge (1) to the leading edge (0). Kirchhoff's flow with x gives
                  the attached flow's share ((1 + root x) / 2)^2 of its lift; that share runs from a quarter (x at the
                  leading edge, which is Kirchhoff's own plate) to one, and is taken here onto nought to one, so that a panel
                  fully separated is Viterna's plate:
                    k(x) = (2 root x + x) / 3,  C = k C_attached + (1 - k) C_plate
                  (lift and drag alike: the two flows' forces mixed by one share, each flow with its own drag, so the
                  plate's share carries none of the attached flow's induced drag). The state follows Goman and Khrabrov
                  (J. Aircraft 31(5), 1994):
                    tau1 dx/dt + x = x0(alpha_d),  alpha_d the angle as it was some tau2 ago.
                  Their alpha_d is alpha_e - tau2 dalpha_e/dt, the delay's first term. Here it is a lag of its own,
                    tau2 dalpha_d/dt + alpha_d = alpha_e,
                  which trails a steady ramp by the same tau2 times its rate but never reaches an angle the panel has not
                  flown: the first term, pitching down from attached flow, read the curve above the angle the panel came
                  from and separated it (a thin section held 2.7 degrees below its peak and pitched down at 30 degrees a
                  second fell to x 0.73), and it was what set the spin. Both are stepped exactly for the substep (x moves to
                  x0 by 1 - e^(-h / tau1), alpha_d to alpha_e by 1 - e^(-h / tau2)), the delays in chords of travel,
                  tau = T c / V, and x0 is read off the curve as it stood at alpha_d, the plate's lift there with it.
     x0 is where the separation sits in steady air, and it is read off the static lift curve, as the draft has it: the
     curve is the line up to where it starts to round over, a parabola over the top to C_Lmax exactly (its width `round`),
     then a fall to the plate (its width `fall`); and x0 is the separation that curve implies, Kirchhoff's share inverted,
     x0 = (root(1 + 3 k0) - 1)^2. So a panel in steady air flies its curve, with C_Lmax where its figures say, and a thin
     sharp section (a narrow round and fall: the separation runs from the trailing edge to the leading edge in a degree or
     two) breaks abruptly where a thick round one (a wide round: its separation creeps forward from the trailing edge well
     before the peak) breaks gently. Pitching up fast, x lags and the lift overshoots; coming down, it reattaches late:
     more lift going up than coming down, the hysteresis loop. A negative stall is the same, mirrored, its C_Lmax a share
     `neg` of the positive. A stall never lifts less than the plate there and half its round, C_La round / 2: below that
     the round would begin under the plate and the curve has no inverse (a full split flap's negative stall, at 0.23, met
     the plate's 0.31 and jumped to it). The attached flow's own lift is held to `dyn` times C_Lmax, about the most a
     section pitched through its stall gives before its leading-edge vortex is shed (EST, from dynamic-stall tests on
     oscillating NACA 0012 aerofoils, McCroskey's among them), so that a snatched tumble never finds an attached flow at
     60 degrees.
     Figures: CLmax (the panel's own, its section's taken 0.9 for three dimensions), neg, round, fall (rad), A (the
     surface's aspect ratio, for the plate), T1 and T2 (chords of travel; EST: 4.24, Ayancik and Mulleners's relaxation
     (J. Fluid Mech. 2022), and 6, their stall delay at a moderate pitch rate), dyn (EST 1.7). The panel's chord c must
     be given. State: [x, alpha_d, alpha_e seen now, started, C_Lmax+ and C_Lmax- seen, V seen, the plate's angle less
     alpha_e seen]. Mach's part (C_Lmax falling, the lift slope's rise, the drag rise) is the next piece's: it moves the
     figures this curve reads, as the surfaces' changes do. */
  function floorOf(C1        , pl        , m        , dr        )         { const lo = pl + m * dr / 2; return C1 < lo ? lo : C1; }
  function separation(aE        , P        , m        , C1p        , C1m        , dr        , df        , dyn        )         {
    let a = aE, C1 = C1p, pl = P;
    if (a < 0) { a = -a; C1 = C1m; pl = -P; }
    C1 = floorOf(C1, pl, m, dr);
    const as = C1 / m, ar = as - dr / 2;
    if (a <= ar) return 1;
    const am = as + dr / 2;
    let Cs        ;
    if (a <= am) { const d = am - a; Cs = C1 - m * d * d / (2 * dr); }
    else if (a < am + df) { const t = (a - am) / df, g = 1 - t * t * (3 - 2 * t); Cs = C1 * g + pl * (1 - g); }
    else return 0;
    let att = m * a;
    const cap = dyn * C1;
    if (att > cap) att = cap;
    const den = att - pl;
    /* (with that floor the line stands above the plate everywhere past the round's start, and comes down to it only there,
       where the floor holds C_Lmax; the share's limit there is whole) */
    if (!(den > 1e-9)) return 1;
    let k0 = (Cs - pl) / den;
    k0 = k0 < 0 ? 0 : k0 > 1 ? 1 : k0;
    const r = Math.sqrt(1 + 3 * k0) - 1;
    return r * r;
  }
  registerEffect({
    name: 'stall',
    about: 'the panel through 360 degrees: attached, separated as a flat plate, and the separation point between that lags',
    figures: { CLmax: NaN, neg: 1, round: 3 * DEG, fall: 4 * DEG, A: NaN, T1: 4.24, T2: 6, dyn: 1.7 },
    states: 8,
    prepare(f         , pd         , all                         ) {
      const P = all.panel;
      if (!P) throw new Error('wings: part ' + pd.id + ' stalls and carries no panel');
      if (!(P.c > 0)) throw new Error('wings: part ' + pd.id + ': a panel that stalls needs its chord c');
      return { CDmax: 1.11 + 0.018 * Math.min(50, f.A), m: P.CLa, c: P.c };
    },
    init(s              , off        ) { s[off] = 1; s[off + 2] = NaN; },
    curve(ctx     , part      , f         , G     , off        , pf         , sa        , ca        , alpha        , V        , M      , out      ) {
      const aE = wrap(alpha - pf.a0 + M.da);
      /* (the plate's own angle: the chord line as its surfaces leave it, turned by angle addition) */
      if (M.dap !== 0) { const s1 = sa * M.cdap + ca * M.sdap; ca = ca * M.cdap - sa * M.sdap; sa = s1; }
      let C1p = f.CLmax + M.dC1p, C1m = f.neg * f.CLmax + M.dC1m;
      if (C1p < 0.05) C1p = 0.05;
      if (C1m < 0.05) C1m = 0.05;
      const P = G.CDmax * sa * ca, s = ctx.b.s;
      /* (settled air, or a panel not yet stepped: the separation where the curve puts it) */
      const x = ctx.steady || s[off + 3] === 0 ? separation(aE, P, G.m, C1p, C1m, f.round, f.fall, f.dyn) : s[off];
      s[off + 2] = aE; s[off + 4] = C1p; s[off + 5] = C1m; s[off + 6] = V; s[off + 7] = wrap(alpha + M.dap - aE);
      const k = (2 * Math.sqrt(x) + x) / 3, cap = f.dyn * (aE >= 0 ? floorOf(C1p, P, G.m, f.round) : floorOf(C1m, -P, G.m, f.round));
      let att = G.m * aE;
      if (att > cap) att = cap; else if (att < -cap) att = -cap;
      out.CL = k * att + (1 - k) * P;
      out.CD = pf.CD0 + M.dCD0 + k * pf.k * M.ki * att * att + (1 - k) * G.CDmax * sa * sa;
      const xcp = ca >= 0 ? 0.25 + 0.25 * Math.abs(sa) : 0.75 - 0.25 * Math.abs(sa);
      out.Cm = k * (pf.cm0 + M.dCm) - (1 - k) * (xcp - 0.25) * G.CDmax * sa;
    },
    advance(b      , part      , f         , G     , off        , h        ) {
      const s = b.s, aE = s[off + 2];
      if (aE !== aE) return;
      const T = G.c / Math.max(1, s[off + 6]), first = s[off + 3] === 0;
      /* the angle as it was some tau2 ago, by its own lag: on the first substep the angle itself, so that a panel starts
         where the curve puts it */
      const ad = first || !(f.T2 > 0) ? aE : wrap(s[off + 1] + wrap(aE - s[off + 1]) * (1 - DM.exp(-h / (f.T2 * T))));
      /* the curve as it stood there, with the plate's lift at its angle then: C_N cos = C_Dmax sin 2a / 2 */
      const x0 = separation(ad, 0.5 * G.CDmax * DM.sin(2 * (ad + s[off + 7])), G.m, s[off + 4], s[off + 5], f.round, f.fall, f.dyn);
      s[off] = first ? x0 : x0 + (s[off] - x0) * DM.exp(-h / (f.T1 * T));
      s[off + 1] = ad; s[off + 3] = 1;
    },
  });

  /* ---- the surfaces ------------------------------------------------------------------------------------------------------

     A flap-type surface (an elevator, an aileron, a rudder, a flap) of chord share cf, over a share sf of its panel's
     span, at its deflection delta (trailing edge toward its panel's lower side +: gain times its channel, held to its own
     travel, `up` and `dn`). It changes its panel four ways.
       ITS LIFT   A plain surface (type 0: every control surface, and a plain flap) moves its panel's lift line by
                  tau K delta sf, with tau the flap effectiveness of thin-aerofoil theory,
                    tau = 1 - (theta_f - sin theta_f) / pi,  cos theta_f = 2 cf - 1
                  (0.61 for a quarter-chord surface), and K the share it keeps at large deflections: 1 to 10 degrees,
                  then falling, 1 - 0.52 (1 - e^(-(delta - 10) / 22)) with delta in degrees, which is 0.81 at 20 and 0.53 at
                  60 (EST: the shape of DATCOM's correction for plain flaps, so that tau K is about 0.4 past 25 degrees, as
                  the draft has it). A split, slotted or Fowler flap (types 1, 2, 3) raises its panel's C_Lmax by Raymer's
                  increment for its kind at full deflection (Aircraft Design, ch. 12), 0.9 dC_lmax cos(sweep) sf, with
                  dC_lmax 0.9 split, 1.3 slotted, 1.3 c'/c Fowler, a share sin(pi delta / 2 full) of it on the way down
                  (EST); its line rises by that over r, the share of a flap's lift the stall keeps (EST: 0.9 split, 0.8
                  slotted and Fowler, from the NACA 23012's curves: the stall comes a degree to four sooner flap down).
       ITS STALL  A plain surface raises (or, deflected up, lowers) its panel's C_Lmax by 0.45 of the lift it adds (EST:
                  Raymer's 0.9 for a plain flap at 60 degrees is 0.45 of what tau K gives there): so a down-going aileron at
                  the stall stalls its own wing first, which is why a pilot keeps the ailerons out of a stall.
       ITS DRAG   Raymer's 0.0144 (plain) or 0.0074 (split, slotted, Fowler) times cf sf (delta - 10 degrees), past ten.
       ITS PLATE  The chord line from the leading edge to the deflected trailing edge turns by
                  atan(cf sin delta / (1 - cf + cf cos delta)) over its share of the span, and the separated flow's plate
                  with it (the geometry; a slotted or Fowler flap's travel aft left out, EST). Without it a surface on a
                  stalled panel did nothing: the fighter's ailerons moved nothing past 30 degrees of alpha, and its
                  elevator worked backwards just past the tail's stall.
     Its section's moment moves too, by thin-aerofoil theory's -sin theta_f (1 - cos theta_f) / 4 (pi - theta_f + sin
     theta_f) of the lift it adds: a flap's lift acts behind the quarter chord, and noses the aircraft down.
     An aileron (`anti` 1) is deflected against its twin on the other wing, so its load is antisymmetric, and the wing's
     own induced flow takes more of it than strips count. How much depends on where along the span it lies, so the share
     of its strip load it keeps is its own figure, `ka`, from Prandtl's lifting line on its wing. The fighter's ailerons
     keep 0.844 (the line in its discrete form, a horseshoe vortex to each of 800 stations with a break at each aileron's
     ends, its section slope the one that gives the wing the panels' own 3D slope; Glauert's series converges badly on an
     aileron's step in angle, 0.82 to 0.85 as its terms grow), where a roll keeps 0.784 of the panels' strips and the
     panels' a2/a1 gives 0.797. With ka 0 an aileron takes the roll's a2/a1 (EST): the fighter's steady roll then came 7 %
     under lifting line's, and with no share at all 17 % over. */
  const K_KNEE = 10 * DEG, K_W = 22 * DEG;
  registerEffect({
    name: 'surface',
    about: 'a flap-type surface: its panel\'s lift line moved by the flap effectiveness, its stall and its drag with it',
    figures: { cf: NaN, sf: 1, ch: NaN, gain: 1, up: NaN, dn: NaN, type: 0, full: 60 * DEG, ext: 1, sweep: 0, anti: 0, ka: 0 },
    /* (what it makes of its panel at its deflection, kept and worked out again only when the deflection changes, so that
       a surface held still costs nothing in kit calls: [the deflection, the lift line's shift, the stall's, the profile
       drag's, the section moment's, the chord line's turn, its sine and its cosine]) */
    states: 8,
    init(s              , off        ) { s[off] = NaN; },
    prepare(f         , pd         , all                         ) {
      if (!all.panel) throw new Error('wings: part ' + pd.id + ' carries a surface and no panel');
      if (!(f.cf > 0 && f.cf < 1) || [0, 1, 2, 3].indexOf(f.type) < 0 || [0, 1, 2, 3].indexOf(f.ch) < 0) throw new Error('wings: part ' + pd.id + ': a surface is cf ' + f.cf + ', type ' + f.type + ', channel ' + f.ch);
      const th = DM.acos(2 * f.cf - 1), st = DM.sin(th), ct = DM.cos(th);
      const A = all.panel.A, ka = !f.anti ? 1 : f.ka > 0 ? f.ka : A > 0 ? (1 + 6 / (PI * A)) / (1 + 12 / (PI * A)) : 1;
      const tau = (1 - (th - st) / PI) * ka, mf = -st * (1 - ct) / (4 * (PI - th + st));
      const dcl = [0.9, 0.9, 1.3, 1.3 * f.ext][f.type], F = [0.0144, 0.0074, 0.0074, 0.0074][f.type], r = [0.45, 0.9, 0.8, 0.8][f.type];
      return { tau, mf, CLa: all.panel.CLa, dC: 0.9 * dcl * DM.cos(f.sweep) * f.sf, F, r };
    },
    mod(ctx     , part      , f         , G     , M      , off        ) {
      const d0 = f.gain * ctx.b.ctl[f.ch], d = d0 > f.dn ? f.dn : d0 < -f.up ? -f.up : d0;
      if (d === 0) return;
      const s = ctx.b.s;
      if (s[off] !== d) {
        const ad = d < 0 ? -d : d;
        let da        , dCL        , dC1        ;
        if (f.type === 0) {
          const K = ad <= K_KNEE ? 1 : 1 - 0.52 * (1 - DM.exp(-(ad - K_KNEE) / K_W));
          da = G.tau * K * d * f.sf; dCL = G.CLa * da; dC1 = G.r * dCL;
        } else {
          dC1 = (d > 0 ? 1 : -1) * G.dC * (ad >= f.full ? 1 : DM.sin(0.5 * PI * ad / f.full));
          dCL = dC1 / G.r; da = dCL / G.CLa;
        }
        const deg = ad / DEG, ph = DM.atan2(f.cf * DM.sin(d), 1 - f.cf + f.cf * DM.cos(d)) * f.sf;
        s[off] = d; s[off + 1] = da; s[off + 2] = dC1; s[off + 3] = deg > 10 ? G.F * f.cf * f.sf * (deg - 10) : 0; s[off + 4] = G.mf * dCL;
        s[off + 5] = ph; s[off + 6] = DM.sin(ph); s[off + 7] = DM.cos(ph);
      }
      M.da += s[off + 1]; M.dC1p += s[off + 2]; M.dC1m -= s[off + 2]; M.dCD0 += s[off + 3]; M.dCm += s[off + 4];
      /* (its chord line's turn added to any other surface's on the panel, its sine and cosine by angle addition) */
      const sp = M.sdap, cp = M.cdap;
      M.dap += s[off + 5]; M.sdap = sp * s[off + 7] + cp * s[off + 6]; M.cdap = cp * s[off + 7] - sp * s[off + 6];
    },
  });
  /* A leading-edge slat, out by its channel (0 to 1): its panel's C_Lmax raised by Raymer's 0.9 x 0.4 c'/c cos(sweep) sf
     at full travel. It moves no lift line: it holds the flow on to a higher angle. Figures: ext (c'/c, the chord with it
     out over the chord without), sf, sweep. */
  registerEffect({
    name: 'slat',
    about: 'a leading-edge slat: its panel\'s stall raised by Raymer\'s increment',
    figures: { ext: NaN, sf: 1, sweep: 0 },
    mod(ctx     , part      , f         , G     , M      ) {
      const p = ctx.b.ctl[4], pos = p < 0 ? 0 : p > 1 ? 1 : p;
      if (pos > 0) M.dC1p += 0.9 * 0.4 * f.ext * DM.cos(f.sweep) * f.sf * pos;
    },
  });
  /* A drag area at its point (the gear, an airbrake): D = q area along its own flow, as much as its channel is out (`ch`
     -1: always). Raymer: an airbrake's D/q about equals its area; a fighter's gear 0.015 to 0.025 of its wing's area.
     (The 172, piece 5) `slip`: the share of it that stands in a propeller's slipstream (0, none, as before), which meets
     the stream's own speed there (streamAt); `open`, the angle a hinged part (a cowl flap) stands at with its channel
     full out, for what draws it (deflectionOf; 0, none). */
  registerEffect({
    name: 'drag',
    about: 'a drag area at its point, out with its channel: the gear, an airbrake',
    figures: { area: NaN, ch: -1, slip: 0, open: 0 },
    apply(ctx     , part      , f         , G     , W        ) {
      const b = ctx.b, p = f.ch >= 0 ? b.ctl[f.ch] : 1, pos = p < 0 ? 0 : p > 1 ? 1 : p;
      if (pos === 0) return;
      const rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      let u = ctx.u + b.q * rz - b.r * ry, v = ctx.v + b.r * rx - b.p * rz, w = ctx.w + b.p * ry - b.q * rx;
      if (!ctx.still) { const wb = ctx.wind(rx, ry, rz); u -= wb[0]; v -= wb[1]; w -= wb[2]; }
      const us = f.slip > 0 ? streamAt(b, part.at[0], part.at[1], part.at[2], u, 0) : 0;
      if (us > 0) {
        const s = f.slip > 1 ? 1 : f.slip, u2 = u + us, k1 = -0.5 * ctx.rho * f.area * pos * (1 - s) * Math.sqrt(u * u + v * v + w * w);
        const k2 = -0.5 * ctx.rho * f.area * pos * s * Math.sqrt(u2 * u2 + v * v + w * w);
        addAt(W, rx, ry, rz, k1 * u + k2 * u2, (k1 + k2) * v, (k1 + k2) * w); return;
      }
      const k = -0.5 * ctx.rho * f.area * pos * Math.sqrt(u * u + v * v + w * w);
      addAt(W, rx, ry, rz, k * u, k * v, k * w);
    },
  });

  /* (Failures 7.184) THE DOOR. A cabin door standing open in flight: a plate hinged on its front edge, trailing at its angle
     delta (b.door, left and right, its owner's to set: planes-instruments.ts finds where the air on its face balances the
     cabin's pressure behind it), the air on its face higher than the skin's own there by n of the dynamic pressure
     (b.doorN). On the airframe that rise is a push across the stream, the door's side in, Y = q A n; the face's tilt into
     the stream and the separated wake behind its edge drag it, D = q A (n sin delta + k sin^2 delta), along the air, at
     the door: a left door yaws the aeroplane left and pushes it right. Figures: area (m2), side (-1 the left door, +1 the
     right), wake (k: a plate's separated base, EST 1.2). */
  registerEffect({
    name: 'door',
    about: 'a cabin door standing open in flight: the push on its face and its drag',
    figures: { area: NaN, side: -1, wake: 1.2 },
    apply(ctx     , part      , f         , G     , W        ) {
      const b = ctx.b, D = b.door, N = b.doorN;
      if (!D || !N) return;
      const i = f.side > 0 ? 1 : 0, d = D[i], n = N[i];
      if (!(d > 0)) return;
      const rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      let u = ctx.u + b.q * rz - b.r * ry, v = ctx.v + b.r * rx - b.p * rz, w = ctx.w + b.p * ry - b.q * rx;
      if (!ctx.still) { const wb = ctx.wind(rx, ry, rz); u -= wb[0]; v -= wb[1]; w -= wb[2]; }
      const V2 = u * u + v * v + w * w;
      if (!(V2 > 1)) return;
      const V = Math.sqrt(V2), q = 0.5 * ctx.rho * V2, sd = DM.sin(d), Dm = q * f.area * (n * sd + f.wake * sd * sd), k = -Dm / V;
      addAt(W, rx, ry, rz, k * u, k * v - (f.side > 0 ? 1 : -1) * q * f.area * n, k * w);
    },
  });

  /* ---- the tail's air ---------------------------------------------------------------------------------------------------

     THE DOWNWASH  Behind a wing the air goes down, by twice the wing's own induced angle far behind an elliptic wing:
                   eps = 2 C_L,wing / (pi A), so d(eps)/d(alpha) = 2 C_La / (pi A) (0.49 at a fighter's aspect ratio 5.6,
                   0.16 at the glider's 21.4). The wing's C_L is its panels' own (a stalled wing sheds less, and the tail
                   meets more air: the nose drops; a flap sheds more), as it was l_t / V seconds ago, the time the wake takes
                   to reach the tail, read from the body's record of it. That lag is the C_m alpha-dot derivative: pitching
                   up, the tail still meets the smaller downwash of a moment ago, lifts more, and resists. Near the ground
                   it falls as the wing's induced flow does: by its panels' own factors (the ground effect's, McCormick's
                   at each panel's height), each by its share of the wing's qS. In settled air (a trim) the record is
                   skipped: the wing's lift now. Figures: lt (m, from the wing's quarter chord to this tail's), A (the
                   wing's aspect ratio), k (a share for a tail out of the wake's middle; 1).
     THE SIDEWASH  The flow at the fin turned further into a sideslip by the wing and the fuselage: its side flow taken
                   (1 + k) times. Figure k, d(sigma)/d(beta) (EST from DATCOM's 0.724 + 3.06 (S_v/S) / (1 + cos sweep)
                   + 0.4 z_w / d_f + 0.009 A, which is eta (1 + k), taken over the fin's eta).
     THE SHADOW    At a spin's angles the stalled tailplane's wake streams back and up over the fin and rudder, and what lies
                   in it loses most of its dynamic pressure: the rudder that should stop the spin has nothing to push on
                   (Neihouse, Klinar and Scher, NASA TR R-57, 1960). The wake is bounded by lines from the tailplane's
                   trailing edge at alpha less the spread and from its leading edge at alpha more (their 30 and 60 degrees
                   for a 45 degree spin), counted once the tailplane is stalled (from `on` to `full`); the share of the fin
                   inside it is worked out once a mark, every degree, from the two surfaces' layout. Figures: hf, cv (the
                   fin's height above its root and its mean chord, m), ct (the tailplane's chord at the fin), dx (how far
                   the tailplane's leading edge stands ahead of the fin's), zt (its height on the fin, a share of hf: 0 at
                   its root, 1 a T-tail), loss (the share of the dynamic pressure lost in it, EST 0.8), sp, on, full (rad). */
  const RING = 64;
  /* The wing's lift coefficient at time tt, from the body's record, between the newest entry and the present (now, at
     tNow); older than the record, its oldest. */
  function lagged(b      , tt        , tNow        , now        )         {
    const R = b.ring, N = b.ringN;
    let i = (b.ringI - 1 + RING) % RING, tA = R[2 * i], cA = R[2 * i + 1];
    if (tt >= tA) { const span = tNow - tA; return span > 0 && tt < tNow ? cA + (now - cA) * (tt - tA) / span : now; }
    for (let k = 1; k < N; k++) {
      const j = (i - 1 + RING) % RING, tB = R[2 * j], cB = R[2 * j + 1];
      if (tt >= tB) return cB + (cA - cB) * (tt - tB) / (tA - tB);
      i = j; tA = tB; cA = cB;
    }
    return cA;
  }
  /* McCormick's factor on the induced drag at height h over the ground (m) for a span b (m): (16 h/b)^2 / (1 + (16 h/b)^2).
     A quarter span up it is 0.94, a tenth 0.72, a twentieth 0.39. */
  function mcCormick(h        , b        )         { const g = 16 * (h > 0 ? h : 0) / b, g2 = g * g; return g2 / (1 + g2); }
  /* (W3.3c) THE SLIPSTREAM  Behind a propeller the air goes faster and turns. By momentum, the stream it has pushed is
                  T / m faster than the free stream far behind it (T its thrust, m the air through it a second; v_i twice
                  over, the induced velocity at the disc), and it carries the angular momentum the blades' torque gave it,
                  Q each second: turning as a free vortex, r v_theta = Q / m, so v_theta = Q / (m r) at a surface r from the
                  propeller's axis (inside the blades' round roots, at a quarter of the radius, the swirl is taken as
                  there). The stream turns the propeller's way: a right-hand propeller's (clockwise from behind) carries
                  the air over the top of the fuselage to the right, so it presses the fin's left side, the tail goes
                  right and the nose left, and the more power the more: the take-off swing. And the stream over the fin
                  and the elevator is what lets a pilot steer with the rudder and raise the tail long before the free
                  stream could. Figure share: the share of the surface inside the stream (EST from where it stands, at a
                  take-off's contracted stream, R sqrt((V + v_i) / (V + 2 v_i)) = 0.71 R at a standstill). The nearest
                  propeller ahead of the surface blows on it; it reads that propeller's last reckoning. */
  const SLIPS = new WeakMap                                                  ();
  function propsOf(af          )                                         {
    let L = SLIPS.get(af);
    if (!L) { L = []; for (const P of af.parts) for (const e of P.fx) if (e.def.name === 'propeller') L.push({ P, off: e.off, f: e.fig }); SLIPS.set(af, L); }
    return L;
  }
  /* (The 172, piece 5) THE STREAM ALONG A BODY. What stands behind a propeller (the fuselage it pulls, the cowling's
     inlets, a leg) meets the stream as the actuator disc speeds it up: x behind the disc (negative ahead of it) the flow
     along the axis is faster by u = v (1 + x / sqrt(R^2 + x^2)), v = T / 2m the disc's own (T / m far behind, as the slip
     effect has it), and the stream narrows to R sqrt((V + v) / (V + u)) as it gains. A point (or an oval of radius re
     round it) inside that meets u, outside nothing, between by the share of it inside. The swirl's part of the speed
     (Q / m r) is left out: under 1 % of a climb's dynamic pressure at the cabin's side; so is the stream's mixing with
     the air round it along the body (open). The propeller is the nearest one on the body's line no more than a diameter
     behind the point (a spinner stands ahead of its own disc), as its last reckoning left it. */
  function streamAt(b      , x        , y        , z        , V        , re        )         {
    const L = propsOf(b.af);
    let best                                              = null, bd = Infinity;
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      if (!(p.P.at[0] > x - p.f.D)) continue;
      const dy = y - p.P.at[1], dz = z - p.P.at[2], d = dy * dy + dz * dz;
      if (d < bd) { bd = d; best = p; }
    }
    if (!best) return 0;
    const T = b.s[best.off + 2], mf = b.s[best.off + 4];
    if (!(T > 0 && mf > 0)) return 0;
    const R = best.f.D / 2, v = T / (2 * mf), xi = best.P.at[0] - x, u = v * (1 + xi / Math.sqrt(R * R + xi * xi)), Vp = V > 0 ? V : 0;
    const Rs = R * Math.sqrt((Vp + v) / (Vp + u)), d = Math.sqrt(bd);
    if (d + re <= Rs) return u;
    if (d - re >= Rs) return 0;
    return u * (Rs - (d - re)) / (2 * re);
  }
  registerEffect({
    name: 'slip',
    about: 'a propeller\'s slipstream over a surface behind it: its speed and its swirl from the propeller\'s thrust, torque and mass flow',
    figures: { share: NaN },
    prepare(f         , part         ) {
      if (!(f.share > 0 && f.share <= 1)) throw new Error('wings: part ' + part.id + ': a slipstream\'s share of the surface is more than nought and no more than one');
      return {};
    },
    mod(ctx     , part      , f         , G     , M      ) {
      const b = ctx.b, L = propsOf(b.af);
      let best                                              = null, bd = Infinity;
      for (let i = 0; i < L.length; i++) {
        const p = L[i];
        if (!(p.P.at[0] > part.at[0])) continue;
        const dy = part.at[1] - p.P.at[1], dz = part.at[2] - p.P.at[2], d = dy * dy + dz * dz;
        if (d < bd) { bd = d; best = p; }
      }
      if (!best) return;
      const s = b.s, T = s[best.off + 2], Q = s[best.off + 3], mf = s[best.off + 4];
      if (!(T > 0 && mf > 0)) return;
      M.sS = f.share; M.sU = T / mf;
      const r = Math.sqrt(bd);
      if (r > 0 && Q > 0) {
        const re = r > 0.125 * best.f.D ? r : 0.125 * best.f.D, vt = best.f.hand * Q / (mf * re);
        M.sV = vt * (part.at[2] - best.P.at[2]) / r; M.sW = -vt * (part.at[1] - best.P.at[1]) / r;
      }
    },
  });
  registerEffect({
    name: 'downwash',
    about: 'the wing\'s downwash at the tail, from its lift l_t / V seconds ago, and less of it near the ground',
    figures: { lt: NaN, A: NaN, k: 1 },
    reads: 'wing',
    mod(ctx     , part      , f         , G     , M      , off        , u        , v        , w        ) {
      const b = ctx.b;
      let CLw = ctx.wQS > 0 ? ctx.wL / ctx.wQS : 0;
      if (!ctx.steady && b.ringN > 0) CLw = lagged(b, ctx.t - f.lt / Math.max(1, Math.sqrt(u * u + v * v + w * w)), ctx.t, CLw);
      /* (the ground's share by the wing's own heights: read at the centre of gravity's, 0.3 m below the glider's wing, a
         sixteenth of its span up the tail kept 0.31 of its downwash where the wing's height gives 0.50) */
      M.eps += f.k * 2 * CLw / (PI * f.A) * (ctx.wQS > 0 ? ctx.wG / ctx.wQS : 1);
    },
  });
  registerEffect({
    name: 'sidewash',
    about: 'the flow at the fin turned further into a sideslip by the wing and the fuselage',
    figures: { k: NaN },
    mod(ctx     , part      , f         , G     , M      ) { M.ks += f.k; },
  });
  registerEffect({
    name: 'shadow',
    about: 'the fin and rudder in the stalled tailplane\'s wake at a spin\'s angles',
    figures: { hf: NaN, cv: NaN, ct: NaN, dx: 0, zt: 0, loss: 0.8, sp: 15 * DEG, on: 15 * DEG, full: 30 * DEG },
    prepare(f         ) {
      const N = 24, tab = new Float64Array(181), zt = -f.zt * f.hf, xLE = f.dx, xTE = f.dx - f.ct;
      for (let k = 0; k <= 180; k++) {
        const al = (k - 90) * DEG, aa = al < 0 ? -al : al;
        const t = aa <= f.on ? 0 : aa >= f.full ? 1 : (aa - f.on) / (f.full - f.on), ramp = t * t * (3 - 2 * t);
        if (ramp === 0) continue;
        const lo = aa - f.sp, hi = aa + f.sp, cotLo = lo > 1e-6 ? DM.cos(lo) / DM.sin(lo) : Infinity, cotHi = DM.cos(hi) / DM.sin(hi);
        let n = 0;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          /* a point of the fin, back from its leading edge and up from its root (z down), and its height above the
             tailplane (below it, for a negative alpha: the wake then streams down) */
          const x = -(i + 0.5) / N * f.cv, z = -(j + 0.5) / N * f.hf, dz = (zt - z) * (al > 0 ? 1 : -1);
          if (dz <= 0) continue;
          if (x >= xTE - dz * cotLo && x <= xLE - dz * cotHi) n++;
        }
        tab[k] = ramp * n / (N * N);
      }
      return { tab };
    },
    mod(ctx     , part      , f         , G     , M      , off        , u        , v        , w        ) {
      const k = DM.atan2(w, u) / DEG + 90;
      if (!(k > 0 && k < 180)) return;
      const i = Math.floor(k), t = k - i, sh = G.tab[i] + (G.tab[i + 1] - G.tab[i]) * t;
      /* (the wake streams back over the fin with the flow in the plane of symmetry, so it is weighted by that flow's share
         of the dynamic pressure, cos^2 beta, and fades out broadside to the air: it switched off at 90 degrees of
         sideslip, where that flow turns tail first, and at 40 degrees of alpha the fighter's side force jumped by 13 %) */
      if (sh > 0) { const ip = u * u + w * w, all = ip + v * v; M.eta *= 1 - f.loss * sh * (all > 0 ? ip / all : 0); }
    },
  });
  /* GROUND EFFECT on a wing panel: its induced flow by McCormick's factor at its own height (a banked wing's low tip feels
     it first), so its induced drag, and the downwash it sends to the tail. Figure b, the wing's span. */
  registerEffect({
    name: 'ground',
    about: 'the ground under a wing panel: its induced drag less by McCormick\'s factor at its own height',
    figures: { b: NaN },
    mod(ctx     , part      , f         , G     , M      ) {
      const h = ctx.agl();
      if (!(h < 1e30)) return;
      const b = ctx.b, C = ctx.C, rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      M.ki *= mcCormick(h - (C[6] * rx + C[7] * ry + C[8] * rz), f.b);
    },
  });

  /* ---- the fuselage ------------------------------------------------------------------------------------------------------

     A slender body from its nose (the part's point) back along the body's x axis: half an ellipse to its widest section
     (a share sm of its length back), then a straight taper to its tail (a share `end` of the widest), W wide and H deep
     (its own oval, since a deep narrow fuselage turns a sideslip more than an angle of attack). Ten stations, each meeting
     its own crossflow (the centre's, plus the body's turn at its station). Three forces:
       MUNK      the potential flow's: each station's apparent mass rho S (S = pi/4 W^2 in pitch, pi/4 H^2 in yaw) changes
                 along the body, and the air's momentum in it pushes, f = k rho u d(S w)/dx. Over a closed body that is no
                 net force and a destabilising moment, rho u w Vol, Munk's; here, as Allen and Perkins have it (NACA TR
                 1048, 1951), only the forebody to the widest section carries it (aft of there the flow separates), which is
                 a little lift and a destabilising moment, in pitch and in yaw. k is Munk's k2 - k1 for its fineness ratio
                 (Lamb's apparent masses of a prolate spheroid: 0.91 at a fighter's 7.6).
       CROSSFLOW the viscous crossflow drag of each station, 0.5 rho C_dc (its projected width) V_c^2 against the crossflow
                 (Allen and Perkins, C_dc with the finite length's factor in it, EST 0.8): small at small angles, the
                 fuselage's whole lift broadside, and in a spin the tail's crossflow is the yaw's damping.
       DRAG      its own zero-lift drag along its axis, CDA m^2 (with whatever of the airframe the panels do not carry: the
                 canopy, the radiator, the joints), at its widest section.
     Figures: L, W, H (m), sm, end, CDA (m^2), Cdc; slip, the share of CDA that is its skin's friction and meets a
     propeller's slipstream where it lies in it (The 172, piece 5; 0 none). */
  registerEffect({
    name: 'fuselage',
    about: 'a slender body: Munk\'s moments on its forebody, its crossflow drag along it, its own drag',
    figures: { L: NaN, W: NaN, H: NaN, sm: 0.3, end: 0.2, CDA: NaN, Cdc: 0.8, slip: 0 },
    prepare(f         , pd         ) {
      if (!(f.L > f.W && f.L > f.H && f.W > 0 && f.H > 0 && f.sm > 0 && f.sm < 1)) throw new Error('wings: part ' + pd.id + ': a fuselage of ' + f.L + ' by ' + f.W + ' by ' + f.H);
      const NF = 3, NA = 7, sm = f.sm;
      const rho = (s        ) => { if (s <= sm) { const q = (sm - s) / sm; return Math.sqrt(Math.max(0, 1 - q * q)); } return 1 - (1 - f.end) * (s - sm) / (1 - sm); };
      const edges           = [];
      for (let i = 0; i <= NF; i++) edges.push(sm * i / NF);
      for (let j = 1; j <= NA; j++) edges.push(sm + (1 - sm) * j / NA);
      const st             = [], Q = PI / 4;
      for (let i = 0; i < edges.length - 1; i++) {
        const s0 = edges[i], s1 = edges[i + 1], r0 = rho(s0), r1 = rho(s1), rc = rho((s0 + s1) / 2);
        /* [its middle's x from the nose, its length, S in pitch at its front and back, S in yaw at its front and back, its
           width and its depth, whether the potential flow acts on it] */
        st.push([-(s0 + s1) / 2 * f.L, (s1 - s0) * f.L, Q * f.W * f.W * r0 * r0, Q * f.W * f.W * r1 * r1, Q * f.H * f.H * r0 * r0, Q * f.H * f.H * r1 * r1,
          f.W * rc, f.H * rc, i < NF ? 1 : 0]);
      }
      /* Munk's factor, k2 - k1, from Lamb's apparent masses of a prolate spheroid of the same fineness */
      const fr = f.L / Math.sqrt(f.W * f.H), e = Math.sqrt(1 - 1 / (fr * fr)), lg = DM.ln((1 + e) / (1 - e)), e3 = e * e * e;
      const a0 = 2 * (1 - e * e) / e3 * (0.5 * lg - e), b0 = 1 / (e * e) - (1 - e * e) / (2 * e3) * lg;
      /* (The 172, piece 5) each station's share of the skin (its oval's perimeter, Ramanujan's, times its length) and the
         radius of a circle of its oval's area, for the slipstream along it */
      const sk           = [], re           = [];
      let tot = 0;
      for (const S of st) {
        const a = S[6] / 2, c = S[7] / 2, hh = (a - c) * (a - c) / ((a + c) * (a + c)), w = PI * (a + c) * (1 + 3 * hh / (10 + Math.sqrt(4 - 3 * hh))) * S[1];
        sk.push(w); re.push(Math.sqrt(a * c)); tot += w;
      }
      return { st, kM: b0 / (2 - b0) - a0 / (2 - a0), xd: -sm * f.L, sk: sk.map((w) => w / tot), re };
    },
    apply(ctx     , part      , f         , G     , W        ) {
      const b = ctx.b, x0 = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      /* the flow every station shares (each adds its own r x to the side flow and -q x to the downward one) */
      let u0 = ctx.u + b.q * rz - b.r * ry, vb = ctx.v - b.p * rz, wb = ctx.w + b.p * ry;
      if (!ctx.still) { const wv = ctx.wind(x0 + G.xd, ry, rz); u0 -= wv[0]; vb -= wv[1]; wb -= wv[2]; }
      const rho = ctx.rho, st = G.st, kpot = G.kM * rho * u0, kc = -0.5 * rho * f.Cdc;
      for (let i = 0; i < st.length; i++) {
        const S = st[i], rx = x0 + S[0], dl = S[1], half = dl / 2, v = vb + b.r * rx, w = wb - b.q * rx;
        let fy = 0, fz = 0;
        if (S[8]) {
          /* (the change of S w across the station, x forward: its front edge, then its back) */
          fz = kpot * (S[2] * (w - b.q * half) - S[3] * (w + b.q * half));
          fy = kpot * (S[4] * (v + b.r * half) - S[5] * (v - b.r * half));
        }
        const ph = S[7] * v, pw = S[6] * w, k = kc * dl * Math.sqrt(ph * ph + pw * pw);
        addAt(W, rx, ry, rz, 0, fy + k * v, fz + k * w);
      }
      /* (The 172, piece 5) the share `slip` of its own drag that is its skin's friction meets the slipstream wherever the
         skin lies in it, station by station by its share of the skin (0, none, as before: a CDA that carries radiators
         or a canopy's step wants them parted from the skin first). Standing with the engine running, the stream alone
         drags on it: the run-up's thrust is less by it. */
      let dq = u0 * (u0 < 0 ? -u0 : u0);
      if (f.slip > 0) {
        let s = 0;
        for (let i = 0; i < st.length; i++) { const ui = u0 + streamAt(b, part.at[0] + st[i][0], part.at[1], part.at[2], u0, G.re[i]); s += G.sk[i] * ui * (ui < 0 ? -ui : ui); }
        dq += (f.slip > 1 ? 1 : f.slip) * (s - dq);
      }
      addAt(W, x0 + G.xd, ry, rz, -0.5 * rho * f.CDA * dq, 0, 0);
    },
  });

  /* ---- the engines and what they drive -----------------------------------------------------------------------------------

     THE PISTON    Its shaft power follows the charge it swallows, taken against its bench rating's:
                   P = P_c ((1 + f) r - f), r = (p_m / p_c) (T_c / T_i)^tx. P_c is its rated power (W) at its rated
                   height h_c, where the bench's still standard air (p_c, T_c) gives it its rated boost with the throttle
                   wide. f, the share friction takes, is 0.132, Gagg and Farrar's (SAE 340096, 1934, on engines with
                   gear-driven superchargers above their critical heights, and without), so that with tx 1 an engine with
                   no supercharger, rated at sea level, falls as their engines did: P / P_0 = 1.132 sigma - 0.132. tx is
                   how the charge's temperature counts at a given pressure: inversely as the square root of the
                   carburettor air's absolute temperature (0.5, NACA Report 190, the standard correction of an engine's
                   power to standard temperature; about 1 % for 6 degrees near 288 K), or 1 for Gagg and Farrar's own
                   fit to density. The air reaches the intake rammed from ahead, its total pressure recovered by `ram`
                   (1, all of it, EST): p_i = p (1 + ram ((1 + 0.2 M_x^2)^3.5 - 1)), at T_i = T (1 + 0.2 M_x^2), M_x the
                   Mach number of the flow along the body's x into it (none from behind or the side). A supercharged
                   engine (boost 1) is throttled to its rated boost wherever the rammed intake would give it more, so
                   p_m / p_c = min(p_i / p_c, throttle): there its power rises only as its colder charge is denser (the
                   boost is a pressure, the power goes with a mass), and above that full-throttle height it falls with
                   the rammed air by the same rule. There the blower, turning at a fixed speed, adds a fixed work to each
                   kilogram (Euler's: its tip speed's), so its pressure ratio PR = (1 + dT / T_i)^3.5 rises as the intake
                   grows colder; dT comes from the rating itself, the rated boost `pb` (absolute, Pa) over the bench's p_c
                   at its rated height (the Merlin 66's +18 lb over the air at 16,000 ft: PR 4.08, dT 127 K). Without a
                   rated boost the ratio is taken as fixed. (Open: behind a propeller the slipstream's T / A adds to the
                   intake's pressure.) Ram lifts the full-throttle height with speed: the
                   Spitfire IX BS 543 (Merlin 66, rated at 5,750 and 16,000 ft) found its fastest level speeds at 10,800
                   and 22,000 ft, and its best climbs, slower, at 7,000 and 18,000 (A&AEE, 4 Mar 1943). With no
                   supercharger (boost 0) the throttle takes its share of the rammed intake: p_m / p_c = throttle p_i /
                   p_c. A two-speed supercharger (P2, h2: its second gear's rating) is changed by an aneroid at pressure
                   heights `up` climbing and `down` descending (the Merlin 66's 14,000 and 12,500 ft, A.P. 1565J as
                   transcribed), and between them keeps the gear it has: the gear is its state (-1 until first read,
                   then the climbing rule, as for a body made in the air between them; a trim takes the climbing rule
                   too). Its rated speed is `rpm`; how fast it turns is its propeller's state. The throttle is the share of the
                   rated boost asked for when supercharged, of the rammed intake when not. At a given charge its power
                   goes with its speed (a pressure on its pistons, so many strokes a second), friction's share with it;
                   shut, that friction is all it has, and a propeller the airflow turns must drive it: the windmill's
                   drag. Mixture and fuel are states to come. Figures: P1, h1, P2 (0: one gear), h2 (W, m), up, down
                   (m), boost, pb (Pa; 0: none given), ram, f, tx, rpm (its rated speed). Open: it has no idle, so a
                   shut throttle is an engine that has stopped firing, where a real one idles on its throttle's stop;
                   and its friction is Gagg and Farrar's share at the rated speed held as a torque down to standing,
                   which is unsourced below the rated speed (a blower's drive goes nearer the cube of the speed, and
                   is nothing standing). Whether a shut engine's propeller windmills or stops can turn on both.
     THE PROPELLER Built from its blades, as NACA's tunnel measured whole propellers: at each of 16 rings from 0.2 R to the
                   tip, the blade's section meets the air at alpha = beta - phi, phi the inflow's angle from the plane
                   of turning, (V + v) along it and (Omega r - w) across; its lift and drag give the ring's thrust and
                   torque, dT = 1/2 rho W^2 B c (C_L cos phi - C_D sin phi) dr and dQ = 1/2 rho W^2 B c (C_L sin phi +
                   C_D cos phi) r dr, and momentum through the ring gives the same, dT = 4 pi r rho (V + v) v F dr and
                   dQ = 4 pi r^2 rho (V + v) w F dr, F Prandtl's tip loss (2/pi) acos(exp(-B (R - r) / (2 r sin phi))):
                   v found by halving, w by damped steps. Summed, as NACA charts them: C_T = T / rho n^2 D^4 and
                   C_P = P / rho n^3 D^5 against J = V / nD and the blade's angle at 0.75 R, each point worked out once
                   when first wanted and read back between them. The blade (`form` 1) is NACA TR 640's 5868-9 (Hartman
                   and Biermann, 1938, fig. 2), its section Clark Y (EST: a 0.1 per degree, no lift 3.6 degrees below
                   its flat face at 11.7 % thick, scaled with its thickness as the family is, C_Lmax 1.3, -0.8
                   negative; its drag a turbulent plate's 2 x 0.0035 times Hoerner's (1 + 2 t/c + 60 (t/c)^4), and
                   0.008 (C_L - 0.2)^2 more), past the stall Viterna and Corrigan's (NASA CP-2230, 1982), and the turning
                   blade's stall delayed, Snel's (1994): + 3 (c/r)^2 of what potential flow would give more, at every
                   angle past the stall, as he gave it (strong near the hub, where c/r is large, small at the tip). Its
                   round shanks (W3.2.1) lift nothing and are left out of the charts: each is a round bar across the
                   air at the root, its drag by its own Reynolds and Mach numbers (barCD), which costs thrust as
                   dD sin phi and adds torque as dD cos phi r, the same at every blade angle. Against TR 640's own
                   four-bladed charts the edition test prints how near.
                   Its rpm is a state: (I_e + g^2 I_p) dOmega/dt = Q_engine - g Q_prop, g its gearing. With a governor
                   (`rpm`, the engine's speed it holds) its blades turn at most `rate` toward that speed, all of it at 1 %
                   off (EST), between `fine` and `coarse`; without one its blades stay at `b75`, and its speed floats with
                   the airspeed. A trim takes them settled: the blade angle that absorbs the engine's power at the set
                   speed, or the speed where they balance. Its thrust along the body's x at its part. The air's torque on
                   its blades turns the whole aircraft against them (W3.3), and what turns in it, propeller and engine,
                   is a gyroscope: H = hand Omega_e (I_p g + s H_e), s -1 where a single spur gear turns the propeller
                   against the crankshaft; the body feels H's change the other way. Figures: D (m), B, form, gear, rpm,
                   b75, fine, coarse, rate (rad, rad/s); hand (1: clockwise seen from behind, the right hand; -1 the
                   left); Ip (kg m^2, its own inertia), or rhoB (kg/m^3, its blades' density, Ip then worked from the
                   blade form's sections); Ie (kg m^2: the engine's turning parts as the crankshaft feels them, each
                   by its gearing squared, for the speed's equation); He (kg m^2: their angular momentum per rad/s of
                   the crankshaft, each by its gearing and sense); reverse (1: the propeller turns against the
                   crankshaft). Each ring meets the air at its own Mach number (The 172, piece 5: Korn's critical
                   Mach, Lock's drag rise past it; the charts gain the tip's Mach in its turning, pi n D / a, as a
                   third axis). Open: the lift's own Mach law and the tip's relief from its three-dimensional flow;
                   its peak efficiency rising with the blade angle faster than TR
                   640's, under it at fine angles and over at coarse whatever the shanks' drag in NACA's runs (which
                   sit in the drag crisis): the candidates are Prandtl's tip loss at large advance ratios, the drag
                   NACA's shaft carried that the model leaves to the body (the hub and ferrules: a drag that goes with
                   V^2 costs more the coarser the blades), the nacelle's blockage at the root, the blades twisting
                   under load; the root's thick aerofoil share lifting by camber scaled past the family's tested
                   thickness; a spinner or cuffs over the shanks (the body's, with W5's types); the static thrust of a
                   stalled blade low; its P-factor and slipstream are to come. */
  const SHAFT        = { P: 0, n: 0, gear: 0, full: 0 }, PA = [0, 0, 0];
  /* the velocity of a point of the airframe through the air (r from the centre of gravity, m; body axes): the centre's,
     its share of the turn, the wind there taken off */
  function airAtPoint(ctx     , rx        , ry        , rz        )           {
    const b = ctx.b;
    let u = ctx.u + b.q * rz - b.r * ry, v = ctx.v + b.r * rx - b.p * rz, w = ctx.w + b.p * ry - b.q * rx;
    if (!ctx.still) { const wb = ctx.wind(rx, ry, rz); u -= wb[0]; v -= wb[1]; w -= wb[2]; }
    PA[0] = u; PA[1] = v; PA[2] = w; return PA;
  }
  /* the climbing rule: the second gear at or above the change height's pressure */
  const pistonGear = (s        , p        , G     )         => (s < 0 ? (p <= G.pUp ? 1 : 0) : s === 0 ? (p <= G.pUp ? 1 : 0) : p >= G.pDown ? 0 : 1);
  registerEffect({
    name: 'piston',
    about: 'a piston engine: its shaft power from the density of its rammed and boosted charge against its bench rating',
    figures: { P1: NaN, h1: 0, P2: 0, h2: 0, up: 0, down: 0, boost: 1, pb: 0, ram: 1, f: 0.132, tx: 0.5, rpm: NaN },
    states: 1,
    prepare(f         , part         ) {
      if (!(f.rpm > 0)) throw new Error('wings: part ' + part.id + ': a piston engine wants its rated speed');
      if (f.P2 > 0 && !(f.h2 > f.h1 && f.up > f.down)) throw new Error('wings: part ' + part.id + ': a second gear rated below its first, or an aneroid that changes up below where it changes down');
      const a1 = AIR.at(f.h1, 0), a2 = AIR.at(f.h2, 0);
      /* each gear's blower's temperature rise, from its pressure ratio at its rating (0: none given, the ratio fixed) */
      const rise = (pc        , Tc        ) => (f.boost && f.pb > pc ? (DM.pow(f.pb / pc, 1 / 3.5) - 1) * Tc : 0);
      return { p1: a1.p, T1: a1.T, p2: a2.p, T2: a2.T, d1: rise(a1.p, a1.T), d2: rise(a2.p, a2.T), pUp: AIR.at(f.up, 0).p, pDown: AIR.at(f.down, 0).p };
    },
    init(s              , off        ) { s[off] = -1; },
    shaft(ctx     , part      , f         , G     , off        , out       , w         ) {
      const b = ctx.b, p = ctx.rho * AIR.R_AIR * ctx.T, wr = f.rpm * PI / 30, ws = w == null ? wr : w;
      const s = b.s[off], g = !(f.P2 > 0) ? 0 : ctx.steady || s < 0 ? pistonGear(-1, p, G) : s;
      const ux = airAtPoint(ctx, part.at[0] - b.cgx, part.at[1] - b.cgy, part.at[2] - b.cgz)[0], vx = ux > 0 ? ux : 0;
      const x = 1 + 0.2 * vx * vx / (ctx.a * ctx.a);
      const pi = p * (1 + f.ram * (x * x * x * Math.sqrt(x) - 1)), Ti = ctx.T * x;
      const pc = g ? G.p2 : G.p1, Tc = g ? G.T2 : G.T1, Pc = g ? f.P2 : f.P1, d = g ? G.d2 : G.d1;
      /* (the blower's ratio here over its ratio at the rating: ((1 + d / T_i) / (1 + d / T_c))^3.5) */
      const y = d > 0 ? (1 + d / Ti) / (1 + d / Tc) : 1, wide = pi / pc * y * y * y * Math.sqrt(y);
      const t = b.ctl[CH.throttle], thr = t > 1 ? 1 : t > 0 ? t : 0, short = wide < thr;
      const m = f.boost ? (short ? wide : thr) : thr * pi / pc;
      const P = Pc * ((1 + f.f) * m * (f.tx === 1 ? Tc / Ti : f.tx === 0.5 ? Math.sqrt(Tc / Ti) : DM.pow(Tc / Ti, f.tx)) - f.f);
      out.P = P * ws / wr; out.n = ws; out.gear = g; out.full = f.boost && short ? 1 : 0;
      /* (C2b) what its wounds leave of it: a share of its power, or seized, its friction against the shaft; what it would
         give whole is kept (raw), the fuel it burns and so the heat it makes */
      out.raw = out.P;
      const hl = engineHealth(b, part);
      if (hl < 0) { const c = sibling(part, 'cooling'); out.P = -(c ? c.fig.Tf : 5000) * ws; }
      else if (hl < 1) out.P = (hl * (P + Pc * f.f) - Pc * f.f) * ws / wr;
      /* (Operation 7.151) a starter's torque on the crankshaft while it turns (N m: b.starterQ, its owner's to set; none on
         a body that has none) */
      const sq = b.starterQ;
      if (sq) out.P += sq * ws;
      /* (The 172, piece 5) and what the airframe's accessories take from it (N m: b.loadQ, its owner's to set): the
         alternator's load and the vacuum pump, which the rating leaves out, being the airframe's, not the engine's */
      const lq = b.loadQ;
      if (lq) out.P -= lq * ws;
    },
    /* (the aneroid reads the static pressure the last reckoning met) */
    advance(b      , part      , f         , G     , off        ) {
      if (f.P2 > 0) b.s[off] = pistonGear(b.s[off], CTX.rho * AIR.R_AIR * CTX.T, G);
    },
  });
  /* the blade forms, by r/R: chord over diameter, thickness over chord, pitch over diameter at the setting the form was
     drawn at (15 degrees at 0.75 R; other settings turn the whole blade), and how much of the section is the round shank
     (1 all round, 0 all aerofoil; the aerofoil's share works in the charts, the round share outside them, by its own
     Reynolds and Mach numbers). 1: NACA TR 640's 5868-9, read from its fig. 2 (re-read 2026-11-08 and 09, gridded
     against its own 15-degree p/D line, which reads pi 0.75 tan 15 at 0.75 R): its thickness curve starts at 0.29 R,
     0.39 of the chord, and its pitch inboard is traced. Inboard of 0.29 R the drawing gives no thickness; the blade's
     ferrule is round where it leaves the hub (fig. 1, a plan view, cannot show how far out). Taken here: round to 0.25 R
     with the drawn chord its diameter, the round share falling to none at 0.29 R, the aerofoil's share there at the
     drawn 0.39 (all EST; rounding to 0.29 R instead, or only at 0.2 R, moves the peak efficiency by about 0.01). The
     ferrules inboard of 0.2 R and the hub are left to the body, though NACA's shaft carried their drag (open) */
  const BLADES                                                                                          = {
    1: { x: [0.2, 0.25, 0.29, 0.3, 0.325, 0.35, 0.4, 0.5, 0.55, 0.6, 0.7, 0.75, 0.8, 0.9, 0.96, 1.0],
      bd: [0.037, 0.045, 0.052, 0.054, 0.057, 0.061, 0.069, 0.076, 0.0755, 0.074, 0.067, 0.062, 0.057, 0.045, 0.037, 0.030],
      hb: [0.39, 0.39, 0.39, 0.36, 0.295, 0.24, 0.173, 0.118, 0.109, 0.103, 0.092, 0.088, 0.085, 0.082, 0.082, 0.082],
      pd: [0.45, 0.533, 0.578, 0.59, 0.605, 0.624, 0.64, 0.634, 0.634, 0.634, 0.634, 0.634, 0.634, 0.634, 0.64, 0.64],
      rd: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    /* (W3.3b) Stanford's "propeller A", a 3 ft metal model, as NACA TR 326 (Lesley and Reid, 1929) fig. 2 draws it
       (inches over its 36 in diameter), the blade Lesley, Worley and Moy yawed in NACA Report 597 (1937). Uniform pitch,
       0.7 D at the 16.6 degree setting. Its sections are flat-faced with the thickest point near mid-chord, not Clark Y
       (open: their own law wants NACA TR 259); the tip's thickness held from 0.9 R and the round share at 0.15 R, half,
       EST from the 1.125 in shank */
    2: { x: [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.0],
      bd: [0.0539, 0.0647, 0.0669, 0.0636, 0.0531, 0.0364, 0.0236],
      hb: [0.433, 0.167, 0.116, 0.0917, 0.0785, 0.0611, 0.0611],
      pd: [0.7, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7],
      rd: [0.5, 0, 0, 0, 0, 0, 0] },
    /* (Tankers aloft) a transport turboprop's wide blade: form 1 drawn twice as wide from 0.3 R out, its thickness and
       pitch as form 1's. A turboprop turns slowly for its power (a large propeller geared down from a fast turbine), so
       its blades must be wide to absorb it: form 1's activity factor is 82 by its drawn chords, this one 164, in the band
       of the transports' four-bladed propellers of the 1950s (an activity factor of some 165 is the figure usually given
       for them; EST, the blade's own drawing not in hand). Its roots are inside the large spinner such propellers have,
       to about 0.3 R, so no round shank meets the air (form 1's, drawn twice as wide, were 37 cm bars across a 160 m/s
       flow at a transport's cruise, and took a quarter of its thrust); inside 0.3 R its chord is form 1's own. */
    3: { x: [0.2, 0.25, 0.29, 0.3, 0.325, 0.35, 0.4, 0.5, 0.55, 0.6, 0.7, 0.75, 0.8, 0.9, 0.96, 1.0],
      bd: [0.037, 0.045, 0.052, 0.108, 0.114, 0.122, 0.138, 0.152, 0.151, 0.148, 0.134, 0.124, 0.114, 0.09, 0.074, 0.06],
      hb: [0.39, 0.39, 0.39, 0.36, 0.295, 0.24, 0.173, 0.118, 0.109, 0.103, 0.092, 0.088, 0.085, 0.082, 0.082, 0.082],
      pd: [0.45, 0.533, 0.578, 0.59, 0.605, 0.624, 0.64, 0.634, 0.634, 0.634, 0.634, 0.634, 0.634, 0.634, 0.64, 0.64],
      rd: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  };
  const lerp = (xs          , ys          , x        )         => {
    if (x <= xs[0]) return ys[0];
    for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (x - xs[i - 1]) / (xs[i] - xs[i - 1]) * (ys[i] - ys[i - 1]);
    return ys[ys.length - 1];
  };
  const CLARK = { a: 0.1 / DEG, a0: -3.6 * DEG, tref: 0.117, CLmax: 1.3, CLneg: -0.8, CDmax: 1.22, Cf: 0.0035, kd: 0.008, CLd: 0.2 }, SEC2 = [0, 0];
  /* past the stall to the plate at 90 degrees (Viterna and Corrigan), from the stall's angle and coefficients */
  function viterna(al        , as        , CLs        , CDs        )       {
    const s = DM.sin(al), c = DM.cos(al), ss = DM.sin(as), cs = DM.cos(as);
    const KL = (CLs - CLARK.CDmax * ss * cs) * ss / (cs * cs), KD = (CDs - CLARK.CDmax * ss * ss) / cs;
    SEC2[0] = CLARK.CDmax * s * c + KL * c * c / s; SEC2[1] = CLARK.CDmax * s * s + KD * c;
  }
  /* a Clark Y section of thickness tc at alpha (rad from its flat face), on a blade whose chord is cr of its radius, met
     at Mach M (none given: the incompressible section). (The 172, piece 5) Its critical Mach, where the air over its
     upper surface first reaches the speed of sound, from Korn's drag-divergence Mach M_dd = kappa - t/c - |C_L| / 10
     (kappa 0.87, a conventional section's: EST for the Clark Y, whose own is not in hand), M_cr = M_dd - (0.1 / 80)^(1/3),
     the place where Lock's rise reaches dC_D/dM = 0.1 at M_dd. Past it shocks stand on it and its drag rises by Lock's
     fourth power, 20 (M - M_cr)^4: where a blade's efficiency goes. A turning blade's tip meets the most: the 172's at
     2,700 rpm, M 0.81 in a climb. Its lift is the incompressible section's: Prandtl and Glauert's rise of the slope below
     the critical Mach is lost again past it to the shocks, and a loaded blade's tips run near and past M_dd at a
     take-off, so holding the rise there overstated their lift and the P-factor it makes (the stand-in Spitfire's careful
     take-off swung 25 degrees as its tail came up, where it holds 2.5). Open: the lift's own Mach law (the rise, then the
     shock stall), and the tip's relief (the flow round a tip is three-dimensional and its shocks weaker). */
  const KORN = 0.87, LOCK = DM.pow(0.1 / 80, 1 / 3);
  function bladeSection(al        , tc        , cr        , M         )       {
    const m = M !== undefined && M > 0 ? M : 0, crit = (CL        ) => KORN - tc - (CL < 0 ? -CL : CL) / 10 - LOCK;
    const a0 = CLARK.a0 * tc / CLARK.tref, CD0 = 2 * CLARK.Cf * (1 + 2 * tc + 60 * tc * tc * tc * tc);
    const cd = (CL        ) => { let d = CD0 + CLARK.kd * (CL - CLARK.CLd) * (CL - CLARK.CLd); if (m > 0) { const x = m - crit(CL); if (x > 0) d += 20 * x * x * x * x; } return d; };
    const aHi = a0 + CLARK.CLmax / CLARK.a, aLo = a0 + CLARK.CLneg / CLARK.a, lin = CLARK.a * (al - a0);
    if (al >= aLo && al <= aHi) { SEC2[0] = lin; SEC2[1] = cd(lin); return; }
    if (al > aHi) {
      viterna(al < PI / 2 - 1e-6 ? al : PI / 2 - 1e-6, aHi, CLARK.CLmax, cd(CLARK.CLmax));
      SEC2[0] += 3 * cr * cr * (lin - SEC2[0]); return;
    }
    const a = -al < PI / 2 - 1e-6 ? -al : PI / 2 - 1e-6;
    viterna(a, -aLo, -CLARK.CLneg, cd(CLARK.CLneg)); SEC2[0] = -SEC2[0];
  }
  /* a propeller's C_T and C_P at an advance ratio J and a blade angle at 0.75 R (rad): 16 rings, unit diameter and turns
     (the coefficients do not care), each ring's axial induction by halving between bounds that hold it (at v = -V/2 the
     blade meets its slowest inflow and the momentum its least, so the difference is positive; at Omega R + V negative).
     (The 172, piece 5) mtip is the tip's Mach number in its turning alone, pi n D / a: a ring met at W meets Mach
     W / (Omega R) mtip, Omega R being pi at the chart's unit diameter and turns (0: incompressible, as before) */
  function bladeCoef(form        , B        , J        , b75        , out          , mtip         )       {
    const F0 = BLADES[form], R = 0.5, Om = 2 * PI, V = J, N = 16, dr = 0.8 * R / N, pd75 = lerp(F0.x, F0.pd, 0.75), km = mtip !== undefined && mtip > 0 ? mtip / (Om * R) : 0;
    let Tt = 0, Qt = 0, Nt = 0, Mt = 0, mf = 0, S1 = 0, S2 = 0;
    for (let i = 0; i < N; i++) {
      const x = 0.2 + (i + 0.5) * 0.8 / N, r = x * R, c = lerp(F0.x, F0.bd, x), tc = lerp(F0.x, F0.hb, x), af = 1 - lerp(F0.x, F0.rd, x);
      const beta = b75 + DM.atan(lerp(F0.x, F0.pd, x) / (PI * x)) - DM.atan(pd75 / (PI * 0.75));
      let w = 0, dT = 0, dQ = 0;
      const ring = (v        )         => {
        let G = 0;
        for (let k = 0; k < 6; k++) {
          const U = V + v, Vt = Om * r - w, W2 = U * U + Vt * Vt, Wv = Math.sqrt(W2), sp = U / Wv, cp = Vt / Wv;
          bladeSection(beta - DM.atan2(U, Vt), tc, c / r, km * Wv);
          const q = 0.5 * W2 * B * c * af, sa = sp < 0 ? -sp : sp;
          dT = q * (SEC2[0] * cp - SEC2[1] * sp) * dr; dQ = q * (SEC2[0] * sp + SEC2[1] * cp) * r * dr;
          const e = DM.exp(-B * (R - r) / (2 * r * (sa > 1e-4 ? sa : 1e-4))), Fp = 2 / PI * DM.acos(e), F = Fp > 1e-3 ? Fp : 1e-3;
          G = dT - 4 * PI * r * F * U * v * dr;
          w += 0.5 * (dQ / (4 * PI * r * r * (U > 1e-3 ? U : 1e-3) * F * dr) - w);
        }
        return G;
      };
      let lo = V > 0 ? -V / 2 * 0.999 : 0, hi = Om * R + V + 1;
      for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (ring(mid) > 0) lo = mid; else hi = mid; }
      const vf = (lo + hi) / 2;
      ring(vf); Tt += dT; Qt += dQ;
      /* (W3.3b) the ring met by a cross-flow c in the disc's plane: an element going round meets it head on for half a
         turn and runs from it for the other, so its speed round is Omega r - w + c cos(psi). To first order in c, with the
         induced flow held (the wake round on the average), its thrust and in-plane drag move by their slopes in that
         speed; summed round the turn (the mean of cos^2 being a half) the drags leave a force along the cross-flow, half
         the drag's slope, and the thrusts a couple, half the thrust's slope times r. Slopes by a central difference. */
      const U = V + vf, e = 1e-3 * Om * r, Vt = Om * r - w;
      element(U, Vt + e, beta, tc, c, r, B, af, dr, EA, km); element(U, Vt - e, beta, tc, c, r, B, af, dr, EB, km);
      Nt += 0.5 * (EA[1] - EB[1]) / (2 * e); Mt += 0.5 * r * (EA[0] - EB[0]) / (2 * e);
      element(U + e, Vt, beta, tc, c, r, B, af, dr, EA, km); element(U - e, Vt, beta, tc, c, r, B, af, dr, EB, km);
      S2 += r * r * (EA[0] - EB[0]) / (2 * e); S1 += r * (EA[1] - EB[1]) / (2 * e);
      mf += 2 * PI * r * U * dr;
    }
    /* (the flow through the disc inside 0.2 R, past the hub, at the airspeed: EST, its induction unknown) */
    mf += PI * 0.04 * R * R * V;
    /* (the induced flow answers the couple. A disc loaded more on one side than the other draws more air through that
       side: actuator-disc theory (Pitt and Peters 1981, the steady state of their first harmonic, axial flow) puts an
       inflow k r cos(psi) under a couple M = (pi / 2) rho R^3 V_m k R, V_m = V + 2 v the mean flow's mass parameter.
       Each element's thrust and drag fall with the extra inflow by their slopes in the axial speed, so the couple and
       the force are what is left when the inflow and the loading agree. The induction round a turn is not held after
       all: what is held is only the mean wake, round) */
    const vb = mf / (PI * R * R) - V, Vm = V + 2 * vb, Kf = PI / 2 * R * R * R * R * (Vm > 0 ? Vm : 0), den = Kf - 0.5 * S2;
    let Ms = 0, Ns = 0;
    /* (a section stalled on the turn gains thrust with more inflow, and the answer then feeds the couple instead of
       damping it; past half the disc's own restoring term no steady state of this kind is trusted, and the induced flow
       is held round the turn as before: a guard for blade forms to come, open as physics) */
    if (den > 0.5 * Kf && Kf > 0) {
      const k = Mt / den; Mt += 0.5 * k * S2; Nt += 0.5 * k * S1;
      /* (and the wake leans downwind. Its skew chi = atan(c / (V + v)) draws more of the induced flow through the disc's
         downwind side: by the same theory's steady state (Coleman's and Glauert's form), an inflow (15 pi / 32)
         tan(chi / 2) v r / R along the cross-flow, its own couple answered as above. Thrust is lost downwind, so the
         thrust moves upwind: a couple at right angles to P-factor's, and its in-plane drags a force at right angles to
         the cross-flow) */
      const Ua = V + vb;
      if (Ua > 1e-3) { const a = 15 * PI / 64 * vb / (Ua * R) * Kf / den; Ms = -0.5 * S2 * a; Ns = 0.5 * S1 * a; }
    }
    out[0] = Tt; out[1] = 2 * PI * Qt; out[2] = Nt; out[3] = Mt; out[4] = mf; out[5] = Ms; out[6] = Ns;
  }
  /* a ring's thrust and in-plane drag (its torque over its radius) at an axial speed U and a speed round Vt */
  const EA = [0, 0], EB = [0, 0];
  function element(U        , Vt        , beta        , tc        , c        , r        , B        , af        , dr        , o          , km        )       {
    const W2 = U * U + Vt * Vt, Wv = Math.sqrt(W2), sp = U / Wv, cp = Vt / Wv;
    bladeSection(beta - DM.atan2(U, Vt), tc, c / r, km * Wv);
    const q = 0.5 * W2 * B * c * af;
    o[0] = q * (SEC2[0] * cp - SEC2[1] * sp) * dr; o[1] = q * (SEC2[0] * sp + SEC2[1] * cp) * dr;
  }
  /* each blade form's charts, worked out a point at a time as they are first wanted (J every 0.05 to 6, the blade angle
     every degree to 80, (The 172, piece 5) the tip's Mach in its turning every 0.05 to 1.3): a point's value is its
     place's alone, so the order they are asked in changes nothing */
  const PROP_MEMO = new Map                               (), PJ = 0.05, PJN = 120, PBN = 80, PM = 0.05, PMN = 26, PCO = [0, 0, 0, 0, 0, 0, 0];
  function chartPoint(key        , form        , B        , j        , k        , m        )           {
    let M = PROP_MEMO.get(key); if (!M) { M = new Map(); PROP_MEMO.set(key, M); }
    const id = (m * 128 + j) * 128 + k; let v = M.get(id);
    if (!v) { const o = [0, 0, 0, 0, 0, 0, 0]; bladeCoef(form, B, j * PJ, k * DEG, o, m * PM); v = o; M.set(id, v); }
    return v;
  }
  /* C_T and C_P at (J, beta) read between the chart's points, and (W3.3b) the cross-flow's slopes: the in-plane force's
     C_N' and the couple's C_M' for a cross-flow of one nD, the flow through the disc over rho n D^3, and the skewed
     wake's couple and force (their own slopes, at right angles). Past J 6 (a
     propeller nearly stopped in the airflow) C_T and C_P taken to go with J^2, the others with J (so its forces go with
     the airspeed's square). (The 172, piece 5) mtip, the tip's Mach in its turning (pi n D / a), read between the
     charts' slices the same way; none, or nought, the incompressible slice alone, as before */
  function propChart(form        , B        , J        , beta        , mtip         )           {
    const key = form * 100 + B, Jm = PJN * PJ, Jc = J < Jm ? J : Jm, bd = beta / DEG, bc = bd < 0 ? 0 : bd > PBN - 1e-9 ? PBN - 1e-9 : bd;
    let j0 = Math.floor(Jc / PJ); if (j0 > PJN - 1) j0 = PJN - 1;
    const k0 = Math.floor(bc), tj = Jc / PJ - j0, tk = bc - k0;
    const mc = mtip !== undefined && mtip > 0 ? (mtip < PMN * PM ? mtip : PMN * PM) / PM : 0;
    let m0 = Math.floor(mc); if (m0 > PMN - 1) m0 = PMN - 1;
    const tm = mc - m0, s1 = J > Jm ? J / Jm : 1;
    for (let h = 0; h < (tm > 0 ? 2 : 1); h++) {
      const m = m0 + h, a = chartPoint(key, form, B, j0, k0, m), b2 = chartPoint(key, form, B, j0 + 1, k0, m), c = chartPoint(key, form, B, j0, k0 + 1, m), d = chartPoint(key, form, B, j0 + 1, k0 + 1, m);
      const wgt = tm > 0 ? (h ? tm : 1 - tm) : 1;
      for (let i = 0; i < 7; i++) {
        const v = ((a[i] * (1 - tj) + b2[i] * tj) * (1 - tk) + (c[i] * (1 - tj) + d[i] * tj) * tk) * (i < 2 ? s1 * s1 : s1) * wgt;
        PCO[i] = h ? PCO[i] + v : v;
      }
    }
    return PCO;
  }
  /* a smooth round bar's drag coefficient across the flow, by its Reynolds and Mach numbers, from NACA TN 2960 (Gowen and
     Perkins, 1953). Below its critical Mach number, about 0.4 (the air over its shoulders reaches the speed of sound
     there first), its boundary layer decides: laminar, it parts early behind a wide wake (C_D 1.2); through the drag
     crisis it turns turbulent first, clings on further round and narrows the wake. The crisis as TN 2960's fig. 6
     compiles the smooth bars of Wieselsberger, Fage and Bursnall: 1.2 to 2 x 10^5, 1.0 at 2.9, 0.8 at 3.4, 0.6 at 3.7, 0.4
     at 4.0 and 0.3 at 4.2 x 10^5, 0.27 at half a million and 0.3 at a million; then Roshko's (1961, JFM 10) rise to 0.7
     by 3.5 million, level beyond. Its place moves with roughness and the stream's turbulence (TN 2960 p. 7), neither known
     for a shank beside its hub: EST wherever the crisis decides. Above M 0.4 shocks form on its shoulders, alternately,
     and move its separation forward; the crisis is gone at every Reynolds number (fig. 7): 1.25 at 0.4, 1.36 at 0.5, 1.55
     at 0.6 and 1.6 at 0.7, held there beyond (past 0.7 the data scatter, p. 8: open, for W3.7's Mach). The crisis fades
     out between M 0.38 and 0.42 (the data jump at 0.4; EST). Straight between the points, in log Re and in M. */
  const BRE = [2e5, 2.9e5, 3.4e5, 3.7e5, 4e5, 4.2e5, 5e5, 1e6, 3.5e6], BCD = [1.2, 1.0, 0.8, 0.6, 0.4, 0.3, 0.27, 0.3, 0.7];
  const BLN = BRE.map((r) => DM.ln(r)), BM = [0.4, 0.5, 0.6, 0.7], BMD = [1.25, 1.36, 1.55, 1.6];
  function barCD(Re        , M        )         {
    const hi = M <= 0.3 ? 1.2 : M <= 0.4 ? 1.2 + 0.5 * (M - 0.3) : lerp(BM, BMD, M);
    if (M >= 0.42) return hi;
    const lo = Re <= BRE[0] ? BCD[0] : Re >= BRE[8] ? BCD[8] : lerp(BLN, BCD, DM.ln(Re)), s = M <= 0.38 ? 0 : (M - 0.38) / 0.04;
    return lo + (hi - lo) * s;
  }
  /* each blade form's rings that are partly round, as the charts cut them: [r/R, d/D, round share] */
  const SHANK_RINGS = new Map                    ();
  function shankRings(form        )             {
    let L = SHANK_RINGS.get(form);
    if (!L) {
      const F0 = BLADES[form], N = 16; L = [];
      for (let i = 0; i < N; i++) { const x = 0.2 + (i + 0.5) * 0.8 / N, k = lerp(F0.x, F0.rd, x); if (k > 0) L.push([x, lerp(F0.x, F0.bd, x), k]); }
      SHANK_RINGS.set(form, L);
    }
    return L;
  }
  /* the round shanks' thrust (N, against) and torque at the shaft (N m), on the charts' rings: a round bar makes no lift,
     so it takes no part in the momentum balance and meets the air as it comes (the induced flow at the root is small: fed
     it, the peak efficiency moves 0.0002); its forces do not change with the blade angle, a bar turned about its own axis
     being the same bar. n in turns a second, nu the air's kinematic viscosity (m^2/s), a its speed of sound (m/s); cd, if
     given, the bar's drag coefficient held (for a check's bands) */
  const SHK = [0, 0];
  function shankForces(form        , B        , D        , rho        , nu        , a        , V        , n        , cd         )           {
    const L = shankRings(form), R = D / 2, dr = 0.8 * R / 16;
    let T = 0, Q = 0;
    for (const [x, bd, k] of L) {
      const r = x * R, d = bd * D, Ut = 2 * PI * n * r, W = Math.sqrt(V * V + Ut * Ut);
      if (!(W > 0)) continue;
      const dD = 0.5 * rho * W * W * d * (cd != null ? cd : barCD(W * d / nu, W / a)) * k * B * dr;
      T -= dD * V / W; Q += dD * Ut / W * r;
    }
    SHK[0] = T; SHK[1] = Q; return SHK;
  }
  /* a blade form's own moment of inertia about its shaft (kg m^2), B blades of a material of density rho (kg/m^3), from
     0.2 R to the tip: each section's area from its drawn chord and thickness, the aerofoil's share 0.691 c t (the Clark
     Y's own, integrated from its ordinates as the UIUC aerofoil data tabulate them) and the round share's pi d^2 / 4. The
     hub and the ferrules inboard of 0.2 R are left out (open: about 3-4 kg m^2 for a fighter's hub, EST). */
  function bladeInertia(form        , B        , D        , rho        )         {
    const F0 = BLADES[form], R = D / 2, N = 200, dr = 0.8 * R / N;
    let I = 0;
    for (let i = 0; i < N; i++) {
      const x = 0.2 + (i + 0.5) * 0.8 / N, c = lerp(F0.x, F0.bd, x) * D, k = lerp(F0.x, F0.rd, x), t = lerp(F0.x, F0.hb, x) * c, r = x * R;
      I += rho * (k * PI / 4 * c * c + (1 - k) * 0.691 * c * t) * r * r * dr;
    }
    return B * I;
  }
  /* the propeller's thrust (N) and torque at its own shaft (N m) at an airspeed along its axis V, the engine turning at w
     (rad/s), its blades at beta, in air of density rho, kinematic viscosity nu and speed of sound a: the blades' by the
     charts (a stopped propeller's at their far end) at the tip's own Mach in its turning, the shanks' by their own
     Reynolds and Mach numbers */
  const PTQ = [0, 0];
  function propForces(f         , rho        , nu        , a        , V        , w        , beta        )           {
    const n = f.gear * w / (2 * PI), D = f.D, s = shankForces(f.form, f.B, D, rho, nu, a, V, n), mt = a > 0 ? PI * n * D / a : 0;
    if (n * D * PJN * PJ <= V) { const c = propChart(f.form, f.B, PJN * PJ, beta, mt), k = rho * V * V * D * D / ((PJN * PJ) * (PJN * PJ)); PTQ[0] = c[0] * k + s[0]; PTQ[1] = c[1] / (2 * PI) * k * D + s[1]; return PTQ; }
    const c = propChart(f.form, f.B, V / (n * D), beta, mt), q = rho * n * n * D * D * D * D;
    PTQ[0] = c[0] * q + s[0]; PTQ[1] = c[1] / (2 * PI) * q * D + s[1]; return PTQ;
  }
  const nuOf = (ctx     )         => AIR.mu(ctx.T) / ctx.rho;
  const shaftOf = (part      )            => { for (const e of part.fx) if (e.def.shaft) return e; return null; };
  /* the engine and its propeller settled at the air met now: governed, the set speed and the blade angle that absorbs the
     engine's torque there (or a stop, and the speed where they balance); fixed, the speed where they balance (none when
     nothing would turn it) */
  const ST = [0, 0];
  /* (Operation 7.151) the speed a governor holds: from rpmLo with its lever back (govCh, its channel) to rpm full
     forward; with no lever, its one speed. (Finals) Settled and flown alike: the settling had held the rated speed
     whatever the lever said */
  const govSpeed = (b      , f         , G     ) => { const ch = f.govCh; if (!(ch >= 0)) return G.ws; const l = b.ctl[ch]; return (f.rpmLo + (f.rpm - f.rpmLo) * (l > 1 ? 1 : l > 0 ? l : 0)) * PI / 30; };
  function settle(ctx     , part      , f         , G     , E    , V        )           {
    (E.def.shaft                                )(ctx, part, E.fig, E.prep, E.off, SHAFT);
    const ws = govSpeed(ctx.b, f, G);
    const Qe = SHAFT.P / SHAFT.n, nu = nuOf(ctx), net = (w        , b        ) => Qe - f.gear * propForces(f, ctx.rho, nu, ctx.a, V, w, b)[1];
    /* (the bracket widened until it holds the balance: a fixed fine pitch can balance far above the rated speed) */
    const speed = (b        ) => { if (!(net(1e-3, b) > 0)) return 0; let lo = 1e-3, hi = 3 * (G.ws || E.fig.rpm * PI / 30); while (net(hi, b) > 0 && hi < 1e5) { lo = hi; hi *= 2; } for (let k = 0; k < 44; k++) { const m = (lo + hi) / 2; if (net(m, b) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
    if (!G.gov) { ST[0] = speed(f.b75); ST[1] = f.b75; return ST; }
    if (!(net(ws, f.fine) > 0)) { ST[0] = speed(f.fine); ST[1] = f.fine; return ST; }
    if (net(ws, f.coarse) > 0) { ST[0] = speed(f.coarse); ST[1] = f.coarse; return ST; }
    /* (governed, the set speed fixes J, so within each degree of the chart C_P runs straight with the blade angle: the
       degree where the propeller's torque passes the engine's is found, and the angle solved in it exactly) */
    ST[0] = ws;
    /* (the shanks' torque is the same at every blade angle, so it comes off the engine's before the blades share it) */
    const n = f.gear * ws / (2 * PI), D = f.D, J = V / (n * D), Qs = shankForces(f.form, f.B, D, ctx.rho, nu, ctx.a, V, n)[1];
    const need = (Qe - f.gear * Qs) / (f.gear * ctx.rho * n * n * D * D * D * D * D / (2 * PI));
    if (!(J < PJN * PJ)) { let lo = f.fine, hi = f.coarse; for (let k = 0; k < 44; k++) { const m = (lo + hi) / 2; if (net(ws, m) > 0) lo = m; else hi = m; } ST[1] = (lo + hi) / 2; return ST; }
    /* (the stops and the whole degrees between them, the degree found by halving: C_P below at the fine stop, at or above
       at the coarse, as the two tests above found) */
    const k0 = Math.floor(f.fine / DEG + 1e-9) + 1, M = Math.ceil(f.coarse / DEG - 1e-9) - k0 + 1;
    const at = (i        ) => (i <= 0 ? f.fine : i > M ? f.coarse : (k0 + i - 1) * DEG), mt = ctx.a > 0 ? PI * n * D / ctx.a : 0;
    let lo = 0, hi = M + 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (propChart(f.form, f.B, J, at(m), mt)[1] >= need) hi = m; else lo = m; }
    const b0 = at(lo), b1 = at(hi), c0 = propChart(f.form, f.B, J, b0, mt)[1], c1 = propChart(f.form, f.B, J, b1, mt)[1];
    ST[1] = c1 > c0 ? b0 + (b1 - b0) * (need - c0) / (c1 - c0) : b1; return ST;
  }
  registerEffect({
    name: 'propeller',
    about: 'a propeller built from its blades: its thrust and torque by blade elements and momentum through each ring, its rpm a state, governed or fixed in pitch',
    /* (Brought down 7.363) feather: the blade angle a governed propeller is turned to when its engine is shut down for
       good (rad; 0, it has none), edge on to the air so that it stops turning and drags least, at its governor's rate;
       its sixth state says it has been told to (feather()). The charts end at 80 degrees: past that a feathered
       propeller is read at their edge, and turns over a little more than it would. */
    figures: { D: NaN, B: 2, form: 1, gear: 1, rpm: 0, b75: 0, fine: 0, coarse: 0, rate: 10 * DEG, Ip: 0, rhoB: 0, Ie: 0, He: 0, hand: NaN, reverse: 0, cross: 1, govCh: -1, rpmLo: 0, feather: 0 },
    states: 6,
    prepare(f         , part         ) {
      if (!Object.keys(part.effects || {}).some((k) => { const e = EFFECTS.get(k); return !!(e && e.shaft); })) throw new Error('wings: part ' + part.id + ': a propeller with no engine on its part');
      if (!BLADES[f.form]) throw new Error('wings: part ' + part.id + ': no blade form ' + f.form);
      if (!(f.D > 0 && f.gear > 0 && f.B >= 1)) throw new Error('wings: part ' + part.id + ': a propeller wants a diameter, a gearing and blades');
      if (f.hand !== 1 && f.hand !== -1) throw new Error('wings: part ' + part.id + ': a propeller wants its hand, 1 turning clockwise seen from behind, -1 the other way');
      if (f.reverse !== 0 && f.reverse !== 1) throw new Error('wings: part ' + part.id + ': a propeller\'s reverse is 1 (turned against the crankshaft) or 0');
      if (f.cross !== 0 && f.cross !== 1) throw new Error('wings: part ' + part.id + ': a propeller meets a cross-flow (cross 1) or not (cross 0, the checks\' baseline)');
      if (f.Ip > 0 && f.rhoB > 0) throw new Error('wings: part ' + part.id + ': a propeller\'s inertia given and worked out both; give one');
      const gov = f.rpm > 0;
      if (gov ? !(f.coarse > f.fine && f.fine > 0) : !(f.b75 > 0)) throw new Error('wings: part ' + part.id + ': a propeller wants its blade angle fixed, or a governor with its two stops');
      const Ip = f.Ip > 0 ? f.Ip : f.rhoB > 0 ? bladeInertia(f.form, f.B, f.D, f.rhoB) : NaN;
      if (!(Ip > 0)) throw new Error('wings: part ' + part.id + ': a propeller wants its own inertia, or its blades\' density to work it from');
      /* (its angular momentum per radian a second of the crankshaft: the propeller's at its geared speed, and the engine's
         own turning parts, against it when a single spur gear reverses the drive) */
      return { gov, ws: f.rpm * PI / 30, Ip, I: f.Ie + f.gear * f.gear * Ip, Hk: Ip * f.gear + (f.reverse ? -1 : 1) * f.He };
    },
    init(s              , off        , f         ) { s[off] = -1; s[off + 1] = f.rpm > 0 ? f.fine : f.b75; s[off + 2] = 0; s[off + 3] = 0; s[off + 4] = 0; s[off + 5] = 0; },
    apply(ctx     , part      , f         , G     , W        , off        ) {
      const E = shaftOf(part);
      if (!E) return;
      const b = ctx.b, rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz, A = airAtPoint(ctx, rx, ry, rz);
      const u = A[0], cv = A[1], cw = A[2], V = u > 0 ? u : 0;
      let w = b.s[off], beta = b.s[off + 1];
      if (ctx.steady || w < 0) { settle(ctx, part, f, G, E, V); w = ST[0]; beta = ST[1]; }
      const F = propForces(f, ctx.rho, nuOf(ctx), ctx.a, V, w, beta), Qp = F[1];
      addAt(W, rx, ry, rz, F[0], 0, 0);
      /* (W3.3b) the air across the disc (cv, cw: the hub's own motion through it, sideways and down, so a yaw or pitch
         rate counts as the hub swings): the in-plane force along the air's way across, like a fin's; and the couple of
         the thrust moved toward the blade that meets the air, P-factor, its sense the propeller's hand. The disc turns
         the cross-flow as a wing turns the air down: the force N given to the stream through it (its flow m) leaves the
         cross-flow at the disc short by N / 2m, so cross-flow there is c / (1 + C_N' / 2 m), from momentum alone */
      const n = f.gear * w / (2 * PI), D = f.D, ne = n * D * PJN * PJ > V ? n : V / (PJN * PJ * D);
      /* (W3.3c) its thrust, its torque and the air it moves a second, kept for the slipstream behind it (the surfaces it
         blows on read them at the next reckoning) */
      const c = ne > 0 ? propChart(f.form, f.B, V / (ne * D), beta, ctx.a > 0 ? PI * n * D / ctx.a : 0) : null;
      b.s[off + 2] = F[0]; b.s[off + 3] = Qp; b.s[off + 4] = c ? ctx.rho * ne * D * D * D * c[4] : 0;
      if (c && f.cross) {
        const sg = 1 / (1 + c[2] / (2 * c[4]));
        const kN = ctx.rho * ne * D * D * D * c[2] * sg, kM = ctx.rho * ne * D * D * D * D * c[3] * sg;
        const kS = ctx.rho * ne * D * D * D * D * c[5] * sg, ks = f.hand * ctx.rho * ne * D * D * D * c[6] * sg;
        addAt(W, rx, ry, rz, 0, -kN * cv - ks * cw, -kN * cw + ks * cv);
        W.my += -f.hand * kM * cv + kS * cw; W.mz += -f.hand * kM * cw - kS * cv;
      }
      /* (the air's torque on the blades, against their turning: the only torque the engine and propeller take from
         outside, so the whole aircraft feels it. A right-hand propeller rolls it left; windmilling, the other way) */
      W.mx -= f.hand * Qp;
    },
    spin(b      , part      , f         , G     , off        ) { const w = b.s[off]; return w < 0 ? NaN : f.hand * w * G.Hk; },
    /* (from the air the last reckoning met: the engine's torque less the propeller's, through the gearing, on the turning
       parts; the governor turning the blades toward its speed) */
    advance(b      , part      , f         , G     , off        , h        ) {
      const E = shaftOf(part);
      if (!E) return;
      const u = airAtPoint(CTX, part.at[0] - b.cgx, part.at[1] - b.cgy, part.at[2] - b.cgz)[0], V = u > 0 ? u : 0;
      if (b.s[off] < 0) { settle(CTX, part, f, G, E, V); b.s[off] = ST[0]; b.s[off + 1] = ST[1]; return; }
      let w = b.s[off], beta = b.s[off + 1];
      (E.def.shaft                                )(CTX, part, E.fig, E.prep, E.off, SHAFT);
      w += h * (SHAFT.P / SHAFT.n - f.gear * propForces(f, CTX.rho, nuOf(CTX), CTX.a, V, w, beta)[1]) / G.I;
      if (w < 0) w = 0;
      if (G.gov && f.feather > 0 && b.s[off + 5] > 0) {
        /* (feathering: the blades turned on to the stop whatever the speed, the governor no longer asked) */
        beta += f.rate * h;
        if (beta > f.feather) beta = f.feather;
      } else if (G.gov) {
        /* (the speed its governor holds, its lever's) */
        const gws = govSpeed(b, f, G);
        const e = (w - gws) / (0.01 * gws);
        beta += (e > 1 ? 1 : e < -1 ? -1 : e) * f.rate * h;
        if (beta < f.fine) beta = f.fine; else if (beta > f.coarse) beta = f.coarse;
      }
      b.s[off] = w; b.s[off + 1] = beta;
    },
  });

  /* ---- (W3.6a) water and steam ------------------------------------------------------------------------------------------

     The boiler holds water at its boiling point for its pressure, so the two are one state: its temperature. The curve
     between them is the international standard's (IAPWS-IF97, region 4, its equations 30 and 31, 273.15 to 647.096 K),
     the latent heat Watson's correlation (1943, from 2,257 kJ/kg at the normal boiling point, against the critical
     point; 2.4 % under the steam tables at 220 C), and the dry steam's volume Clapeyron's: v_g - v_f = h_fg / (T dp/dT),
     the curve's own slope. The liquid's volume and heat a straight line through the tables from 100 to 220 C (EST: v_f
     is a seventieth of v_g there). */
  const IF = [1167.0521452767, -724213.16703206, -17.073846940092, 12020.82470247, -3232555.0322333, 14.91510861353, -4823.2657361591, 405113.40542057, -0.23855557567849, 650.17534844798];
  function psat(T        )         {
    const t = T < 273.16 ? 273.16 : T > 647.09 ? 647.09 : T, th = t + IF[8] / (t - IF[9]);
    const A = th * th + IF[0] * th + IF[1], B = IF[2] * th * th + IF[3] * th + IF[4], C = IF[5] * th * th + IF[6] * th + IF[7];
    const x = 2 * C / (-B + Math.sqrt(B * B - 4 * A * C));
    return x * x * x * x * 1e6;
  }
  function tsat(p        )         {
    const P = (p < 611.2 ? 611.2 : p > 22.06e6 ? 22.06e6 : p) / 1e6, be = Math.sqrt(Math.sqrt(P));
    const E = be * be + IF[2] * be + IF[5], F = IF[0] * be * be + IF[3] * be + IF[6], G = IF[1] * be * be + IF[4] * be + IF[7];
    const D = 2 * G / (-F - Math.sqrt(F * F - 4 * E * G)), s = IF[9] + D;
    return (s - Math.sqrt(s * s - 4 * (IF[8] + IF[9] * D))) / 2;
  }
  const hfg = (T        )         => { const r = (647.096 - T) / (647.096 - 373.124); return r > 0 ? 2.257e6 * DM.pow(r, 0.38) : 0; };
  const vf = (T        )         => 0.001044 + 1.217e-6 * (T - 373.15);
  const cwat = (T        )         => 4220 + 2.8 * (T - 373.15);
  function vg(T        )         { const d = (psat(T + 0.01) - psat(T - 0.01)) / 0.02; return vf(T) + hfg(T) / (T * d); }

  /* ---- (W3.6a) the steam engine ----------------------------------------------------------------------------------------

     A boiler and the engine it feeds: the propulsion of the Vir's age of steam, of Giffard's airship (1852) and of
     Maxim's machine (1894).

     THE ENGINE   Double-acting cylinders: steam at the admission pressure p1 fills each to its cut-off c, is shut off
                  and expands as pV = constant through the low-pressure cylinder (a compound's; a simple engine's own),
                  and is let out at the back pressure p_b: the indicator card, whose area is the work. Its mean pressure
                  over the low-pressure stroke is p_m = p1 (1 + ln r) / r - p_b, r = (A_lp / A_hp) / c the whole
                  expansion, and its torque p_m V_lp / pi a cylinder pair, at any speed: steam's torque does not fall
                  away at low revolutions as a petrol engine's does. The steam it takes is what fills the high-pressure
                  cylinder to its cut-off twice a turn, dry and saturated at p1. The regulator (the throttle channel)
                  wire-draws it: p1 = p_boiler x the regulator's opening (EST). Left out, open against measured engines:
                  the clearance volume, the wire-drawing of the valves, the steam condensing on the cylinder walls (the
                  era's engines took a fifth to a half more steam than the card).
     THE BOILER   Water at its boiling point, its temperature the state: the fire's heat in (at most Qmax, W, into the
                  water), the feed water in at its own temperature, the steam out with its latent heat. With the water's
                  and the metal's heat capacity, (m_w c_w + m_m c_m) dT/dt = Q + m'_feed c_w (T_feed - T) - m'_s h_fg. A
                  draw the fire cannot keep up with cools the boiler, so its pressure sags, the engine weakens, and it
                  settles where the steam it uses is the steam it makes. Over its working pressure the safety valve lifts
                  and the excess blows off. The burner held at full (auto 0) or set by a pressure-stat that holds the
                  working pressure (auto 1: the later flash boilers' own, EST). The feed pump keeps the boiler's water
                  while the tank has any; the burner is shut when the boiler's water falls to a tenth (the low-water
                  cut-off). A condenser (cond 1) takes the exhaust down to its own boiling pressure and gives the water
                  back; without one it goes up the stack at the air's pressure.
     STATES       the boiler's temperature (K), its water, the tank's water and the fuel (kg). A fuel of 0 is a supply not
                  counted (a test bed's); a tank of 0 with no condenser is a boiler left to its own water.
     ON THE BRAKE `brake` (rad/s) holds the shaft at a speed for a test bed; otherwise the shaft turns at its
                  propeller's speed on the same part. */
  const SNAP = [0, 0, 0];
  /* the engine's card at the boiler's temperature T and the shaft's speed w: [torque at the shaft (N m), steam taken
     (kg/s), p1 (Pa)] */
  function steamCard(f         , G     , T        , thr        , pb        , w        )           {
    const p1 = psat(T) * (thr > 1 ? 1 : thr > 0 ? thr : 0);
    /* (steam at or under the exhaust's pressure does not go in: the engine takes none and turns on its own friction,
       which the mechanical efficiency carries; above it a late cut-off's toe can still loop below the line, as cards
       do) */
    if (!(p1 > pb)) { SNAP[0] = 0; SNAP[1] = 0; SNAP[2] = p1; return SNAP; }
    const r = G.ratio / f.cut, pm = p1 * (1 + DM.ln(r)) / r - pb;
    const T1 = tsat(p1);
    SNAP[0] = f.n * f.etam * pm * G.Vlp / PI;
    SNAP[1] = f.n * 2 * (w > 0 ? w : 0) / (2 * PI) * f.cut * G.Vhp / vg(T1);
    SNAP[2] = p1; return SNAP;
  }
  const shaftSpeed = (b      , part      , f         )         => {
    if (f.brake > 0) return f.brake;
    /* (the propeller's state is its crankshaft's speed: its gearing is its own business) */
    for (const e of part.fx) if (e.def.name === 'propeller') { const w = b.s[e.off]; return w > 0 ? w : 0; }
    return 0;
  };
  const backOf = (f         , ctx     )         => (f.cond ? psat(f.Tcond) : ctx.rho * AIR.R_AIR * ctx.T);
  registerEffect({
    name: 'steam',
    about: 'a steam engine and its boiler: double-acting cylinders by the indicator card, the boiler at its boiling point as an energy store, its water and its fuel',
    figures: { Ahp: NaN, Alp: 0, L: NaN, n: 1, cut: 0.5, etam: 0.9, pset: NaN, mw: NaN, Mm: 0, Qmax: NaN, auto: 0, tank: 0, Tfeed: 288, cond: 0, Tcond: 333, fuel: 0, LHV: 44e6, etab: 0.7, rpm: NaN, brake: 0 },
    states: 4,
    prepare(f         , part         ) {
      if (!(f.Ahp > 0 && f.L > 0 && f.n >= 1)) throw new Error('wings: part ' + part.id + ': a steam engine wants its cylinders, A_hp and its stroke');
      if (!(f.cut > 0 && f.cut <= 1)) throw new Error('wings: part ' + part.id + ': a steam engine\'s cut-off is a share of its stroke');
      if (!(f.pset > 0 && f.mw > 0 && f.Qmax > 0 && f.rpm > 0)) throw new Error('wings: part ' + part.id + ': a steam engine wants its working pressure, its boiler\'s water, its fire and its rated speed');
      const Alp = f.Alp > 0 ? f.Alp : f.Ahp;
      return { ratio: Alp / f.Ahp, Vhp: f.Ahp * f.L, Vlp: Alp * f.L, Tset: tsat(f.pset), ws: f.rpm * PI / 30 };
    },
    init(s              , off        , f         ) { s[off] = tsat(f.pset); s[off + 1] = f.mw; s[off + 2] = f.tank; s[off + 3] = f.fuel; },
    shaft(ctx     , part      , f         , G     , off        , out       ) {
      /* (a boiler with no water left has no steam to give, whatever its metal's heat) */
      const b = ctx.b, c = steamCard(f, G, b.s[off], b.s[off + 1] > 0 ? b.ctl[CH.throttle] : 0, backOf(f, ctx), G.ws);
      out.P = c[0] * G.ws; out.n = G.ws; out.gear = 0; out.full = 0;
    },
    advance(b      , part      , f         , G     , off        , h        ) {
      let T = b.s[off], mw = b.s[off + 1], tank = b.s[off + 2], fuel = b.s[off + 3];
      const w = shaftSpeed(b, part, f);
      let ms = steamCard(f, G, T, mw > 0 ? b.ctl[CH.throttle] : 0, backOf(f, CTX), w)[1];
      /* the fire: full, or held to the working pressure by the pressure-stat across five per cent of it; shut with no
         fuel to burn or the boiler's water low */
      let fire = f.auto ? (G.Tset - T) / (G.Tset - tsat(f.pset * 0.95)) : 1;
      fire = fire > 1 ? 1 : fire > 0 ? fire : 0;
      if (mw < 0.1 * f.mw || (f.fuel > 0 && fuel <= 0)) fire = 0;
      const Q = fire * f.Qmax;
      if (f.fuel > 0) { fuel -= Q / (f.etab * f.LHV) * h; if (fuel < 0) fuel = 0; }
      /* the feed: what the steam took, while the tank has it (with a condenser the water comes back from its hot well,
         at the condenser's temperature) */
      let feed = f.cond ? ms : tank > 0 ? ms : 0;
      if (!f.cond) { tank -= feed * h; if (tank < 0) { feed += tank / h; tank = 0; } }
      /* (the engine cannot take more steam in a step than the boiler's water and the feed can give) */
      if (ms * h > mw + feed * h) ms = (mw + feed * h) / h;
      const Cb = mw * cwat(T) + f.Mm * 460, Tf = f.cond ? f.Tcond : f.Tfeed;
      T += h * (Q + feed * cwat(T) * (Tf - T) - ms * hfg(T)) / Cb;
      mw += h * (feed - ms);
      /* the safety valve: steam over the working pressure's three per cent blows off, its latent heat with it */
      const Tmax = tsat(f.pset * 1.03);
      if (T > Tmax) { mw -= (T - Tmax) * Cb / hfg(Tmax); T = Tmax; }
      b.s[off] = T; b.s[off + 1] = mw > 0 ? mw : 0; b.s[off + 2] = tank; b.s[off + 3] = fuel;
    },
    /* (W3.6b) the water in the boiler and the tank and the fuel weigh what they weigh, until they are spent */
    mass(b      , part      , f         , G     , off        ) { return b.s[off + 1] + b.s[off + 2] + b.s[off + 3]; },
  });

  /* ---- (W3.6b) the wheels -----------------------------------------------------------------------------------------------

     A wheel on its leg: a spring and a damper along the leg (the oleo), and a tyre on the ground. Where its tyre's lowest
     point would be below the ground it is pressed in, and the ground pushes back up by N = k s + c ds/dt (never pulling);
     along the ground the tyre rolls with a little resistance, the brake adds its share, and sideways it grips like a skid
     until it slides. Each friction is held by the tread's own give (Dahl's model: a spring that stands while the wheel
     stands, so a braked aircraft stays where it is under power, and slides at mu N once it gives way), and all of them
     together are held inside the circle mu_s N: a wheel braked hard slides sideways. A castoring wheel turns to its own way and takes no side force; a steered one turns
     with the rudder by `steer`. Brakes worked by the lever (the wheelbrake channel) and shared by the rudder, as the
     Spitfire's were: `diff` +1 a right wheel, -1 a left, so with the rudder over the far wheel lets go and the near one
     holds, and the aircraft turns about it. (Toe brakes) Or each by its own pilot's toe, as a light aircraft's are:
     `toe` +1 the right wheel, -1 the left, braked by the body's `toe` (left, right; 0 to 1) where that is harder.
     (Brakes) A disc brake is a torque: its pedal's share of the brake's full torque `Tb` (N m, from its hydraulics),
     over the tyre's rolling radius `rt` (m), is the force it holds at the patch, whatever the wheel carries; the tyre's
     grip (the circle mu_s N) is what it cannot pass, so a light aeroplane on its brakes stands under full power where its
     tyres hold, and skids where they do not (0: the braking share mub of the wheel's load, as before). A steered wheel
     on a bungee (`bungee`, N m/rad, its spring between the rudder's steering and the fork, set up with a preload `pre`, N m)
     holds its steering under small twists and castors past it under large ones: the
     tyre's side force, `trail` (m) behind the swivel, turns the fork against the spring and its shimmy damper (`damp`,
     N m s/rad) up to its stop (`castMax`, rad, from straight ahead), so a pivot on one brake swings the nose wheel round
     to follow the turn (0: steered rigidly, as before).
     Figures: L (m, from the part's point down the body's z to the tyre's bottom with the leg out), travel (m), k (N/m),
     c (N s/m), mur, mub, mus (rolling, braking, the sideways peak), kt, ct (the tread's stiffness, N/m, and its damping,
     N s/m: EST, a fighter's tyre), ch (the channel that lowers it, -1 fixed), cast (1: castors), steer (rad of the wheel's
     turn for each rad of rudder), diff (+1, -1, 0), rmax (the rudder's travel, rad). The ground is taken flat under the
     body at its height under the centre of gravity (a field, a runway). */
  registerEffect({
    name: 'wheel',
    about: 'a wheel on its leg: an oleo spring and damper, its tread holding by Dahl\'s friction until it slips, a castor or steering',
    figures: { L: NaN, travel: 0.25, k: NaN, c: NaN, mur: 0.02, mub: 0.5, mus: 0.7, kt: 150000, ct: 3000, cast: 0, steer: 0, diff: 0, toe: 0, rmax: 0.5, ch: -1, Tb: 0, rt: 0, bungee: 0, pre: 0, trail: 0, castMax: 0, damp: 0 },
    /* the tread's give along and across (m), and what the last reckoning met: the ground's push (N), the patch's speeds
       along and across (m/s), and the limits of its grip each way (N); (Brakes) the fork's castor past its steering (rad)
       and the tyre's side force that turns it (N) */
    states: 9,
    prepare(f         , part         ) {
      if (!(f.L >= 0 && f.travel > 0 && f.k > 0 && f.c >= 0 && f.kt > 0 && f.ct >= 0 && f.mus > 0)) throw new Error('wings: part ' + part.id + ': a wheel wants its leg, its spring and damper and its tyre');
      if (f.Tb > 0 && !(f.rt > 0)) throw new Error('wings: part ' + part.id + ': a brake\'s torque wants its tyre\'s rolling radius');
      if (f.bungee > 0 && !(f.damp > 0 && f.trail > 0 && f.castMax > 0)) throw new Error('wings: part ' + part.id + ': a fork on a bungee wants its trail, its shimmy damper and its stop');
      return {};
    },
    apply(ctx     , part      , f         , G     , W        , off        ) {
      const b = ctx.b, S = b.s;
      S[off + 2] = 0;
      /* (a leg that retracts reaches the ground only when its channel has it down and locked) */
      if (f.ch >= 0 && !(b.ctl[f.ch] > 0.95)) return;
      const agl = ctx.agl();
      if (!(agl < 1e6)) return;
      const Cm = ctx.C, rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz + f.L;
      const cz = Cm[8];
      /* (how far the tyre would be under the ground, measured square to it; a leg pointing up at the sky meets nothing) */
      const pen = Cm[6] * rx + Cm[7] * ry + Cm[8] * rz - agl;
      if (!(pen > 0) || cz < 0.2) return;
      /* the leg's closing, and how fast: the point's velocity (the centre's and omega x r) turned to the earth's down */
      const s = pen / cz;
      const ub = ctx.u + b.q * rz - b.r * ry, vb = ctx.v + b.r * rx - b.p * rz, wb = ctx.w + b.p * ry - b.q * rx;
      const vD = Cm[6] * ub + Cm[7] * vb + Cm[8] * wb, sd = vD / cz;
      /* (past its travel the leg is solid: the tyre and the airframe take it, ten times stiffer) */
      const Fs = oleo(s, sd, f.k, f.c, f.travel);
      if (!(Fs > 0)) return;
      /* (the oleo carries the ground's push along the leg, N cos: the push itself is the leg's force over the cosine, the
         rest taken by the leg's own stiffness across) */
      const N = Fs / cz;
      /* along the ground: the wheel's own way (the body's x laid flat, turned by the steering) and square to it */
      let fn = Cm[0], fe = Cm[3];
      const fl = Math.hypot(fn, fe);
      if (!(fl > 1e-6)) return;
      fn /= fl; fe /= fl;
      /* ((Brakes) and on a bungee, the fork's own castor past the steering, b.s[off + 7]) */
      if (f.steer || f.bungee > 0) { const a = f.steer * b.ctl[CH.rudder] + (f.bungee > 0 ? S[off + 7] : 0), ca = DM.cos(a), sa = DM.sin(a), n2 = fn * ca - fe * sa; fe = fn * sa + fe * ca; fn = n2; }
      const vN = Cm[0] * ub + Cm[1] * vb + Cm[2] * wb, vE = Cm[3] * ub + Cm[4] * vb + Cm[5] * wb;
      const vr = vN * fn + vE * fe, vsd = -vN * fe + vE * fn;
      let brk = b.ctl[CH.wheelbrake];
      if (f.diff) { const k = 1 + f.diff * b.ctl[CH.rudder] / f.rmax; brk *= k > 1 ? 1 : k > 0 ? k : 0; }
      /* (Toe brakes) a wheel braked by its own toe (`toe` -1 the left wheel, +1 the right): its brake the harder of the
         lever's share and its toe's (b.toe, the body's owner's) */
      if (f.toe && b.toe) { const t = b.toe[f.toe > 0 ? 1 : 0]; if (t > brk) brk = t; }
      /* the grip each way: rolling, and the brake's (its torque over the tyre's radius, or its share of the wheel held);
         across, the tyre's (none for a castor) */
      const bk = brk > 1 ? 1 : brk > 0 ? brk : 0;
      const Fcr = f.Tb > 0 ? f.mur * N + bk * f.Tb / f.rt : (f.mur + f.mub * bk) * N, Fcs = f.cast ? 0 : f.mus * N;
      /* Dahl: the tread is a spring kt that gives with the patch's slip and holds where it is while the patch is still, so a
         braked wheel stands and a free one needs a push to roll; once its give reaches the grip it slides at the grip,
         F = kt z + ct dz/dt, dz/dt = v - |v| z / z_max, z_max = F_c / kt */
      const zr = clampTo(S[off], Fcr / f.kt), zs = clampTo(S[off + 1], Fcs / f.kt);
      const dzr = Fcr > 0 ? vr - Math.abs(vr) * zr * f.kt / Fcr : 0, dzs = Fcs > 0 ? vsd - Math.abs(vsd) * zs * f.kt / Fcs : 0;
      let Fr = clampTo(-(f.kt * zr + f.ct * dzr), Fcr), Fd = clampTo(-(f.kt * zs + f.ct * dzs), Fcs);
      const Fh = Math.hypot(Fr, Fd), lim = f.mus * N;
      if (Fh > lim) { Fr *= lim / Fh; Fd *= lim / Fh; }
      if (f.cast) Fd = 0;
      const FN = Fr * fn - Fd * fe, FE = Fr * fe + Fd * fn, FD = -N;
      addAt(W, rx, ry, rz - s, Cm[0] * FN + Cm[3] * FE + Cm[6] * FD, Cm[1] * FN + Cm[4] * FE + Cm[7] * FD, Cm[2] * FN + Cm[5] * FE + Cm[8] * FD);
      b.gN += N;
      S[off + 2] = N; S[off + 3] = vr; S[off + 4] = vsd; S[off + 5] = Fcr; S[off + 6] = Fcs; S[off + 8] = Fd;
    },
    advance(b      , part      , f         , G     , off        , h        ) {
      const S = b.s;
      /* ((Brakes) the fork on its bungee: the tyre's side force F, `trail` behind the swivel, turns it by -trail F (a push
         to the wheel's right on the patch turns its front to the left, toward the way the patch is going). The bungee is a
         spring cartridge set up with a preload `pre` (N m at the fork): under it the fork holds the pedals' steering as
         though rigid; past it the fork gives, damp dc/dt = M - pre - bungee dc (the spring taken implicitly), up to its
         stop; and coming back it is caught at the middle by the same preload. Off the ground the spring brings it back) */
      if (f.bungee > 0) {
        const M = S[off + 2] > 0 ? -f.trail * S[off + 8] : 0, a = f.steer * b.ctl[CH.rudder], c0 = S[off + 7];
        const sg = c0 > 0 ? 1 : c0 < 0 ? -1 : M > f.pre ? 1 : M < -f.pre ? -1 : 0;
        let dc = 0;
        if (sg !== 0) { dc = (c0 + h * (M - sg * f.pre) / f.damp) / (1 + h * f.bungee / f.damp); if (dc * sg < 0) dc = 0; }
        const hi = f.castMax - a, lo = -f.castMax - a;
        S[off + 7] = dc > hi ? hi : dc < lo ? lo : dc;
      }
      if (!(S[off + 2] > 0)) { S[off] = 0; S[off + 1] = 0; return; }
      const vr = S[off + 3], vs = S[off + 4], Fcr = S[off + 5], Fcs = S[off + 6];
      let zr = clampTo(S[off], Fcr / f.kt), zs = clampTo(S[off + 1], Fcs / f.kt);
      if (Fcr > 0) zr += h * (vr - Math.abs(vr) * zr * f.kt / Fcr);
      if (Fcs > 0) zs += h * (vs - Math.abs(vs) * zs * f.kt / Fcs);
      S[off] = clampTo(zr, Fcr / f.kt); S[off + 1] = clampTo(zs, Fcs / f.kt);
    },
  });
  const clampTo = (z        , m        )         => (z > m ? m : z < -m ? -m : z);
  /* (Touchdown 7.120) A leg's oleo, the battle's one law for a wheel on its leg: pressed in by s (m) at ds/dt (m/s), its
     spring and its damper push along it, N = k s + c ds/dt, never pulling; past its travel it is solid, the tyre and the
     airframe taking it at ten times the spring. A wing's wheels (above) and a helicopter's legs (flight.ts) alike. */
  function oleo(s        , sd        , k        , c        , travel        )         {
    if (!(s > 0)) return 0;
    let F = s > travel ? k * travel + 10 * k * (s - travel) : k * s;
    F += c * sd;
    return F > 0 ? F : 0;
  }

  /* ---- (W3.6b) lighter than air --------------------------------------------------------------------------------------------

     THE GAS      A cell of gas lifts by the air it puts aside: B = rho_air g V_gas, upward, at the cell. The gas is a mass
                  of its own, m_g, carried as weight. While the cell is not full the gas takes the room its pressure and
                  heat give it, V_gas = m_g R_g T_g / p, so rho_air V_gas = m_g (R_g T_g) / (R_air T_air): the lift does
                  not change with height. It rises until the cell is full: the pressure height. Above it the gas would
                  overfill the cell, and the automatic valves let it go, so the lift falls as the air thins, and the
                  ship that climbs past its pressure height comes down heavier than it went up. Valved by hand (the valve
                  channel), it goes through the valves at the top of the cell, pushed by the gas's head over the air's,
                  dp = (rho_air - rho_gas) g h (h the gas's height in the cell), at Cd A sqrt(2 dp rho_gas). Superheat
                  (the gas warmer than the air by dT, as the sun makes it) swells it: more lift low, a lower pressure height.
                  Figures: V (m^3 full), R (J/(kg K): hydrogen's 4,124, helium's 2,077, coal gas's about 700), fill (the
                  share full at the start's air), dT (K), hc (the cell's height, m), Av (the valves' area, m^2), Cd.
                  The gas's state is its mass, set from `fill` the first time the cell meets the air.
     BALLAST      Water in bags, let go by the ballast channel at its rate; it weighs where it hangs.
     THE HULL     A long hull moves the air round it as it moves, and that air is mass to push: along it k1 rho Vol, across
                  it k2 rho Vol, and in pitch and yaw k' rho I_vol, by Lamb's coefficients for the prolate spheroid of its
                  length and breadth (Hydrodynamics, art. 373). At a fineness of 6 they are 0.045, 0.917 and 0.762: an
                  airship pushed sideways carries nearly its own volume of air with it. Their pull on the body is in its
                  equations (Kirchhoff's, in the step); the hull's own forces, Munk's moment on its forebody and the cross-
                  flow's drag along it, are the fuselage effect's on the same part. Figures: L, D (m), Vol (m^3, the
                  spheroid's if not given). The hull's centre is taken at the centre of gravity (EST: an offset between
                  them couples the hull's air into the body's turning, which is left out). */
  const weightAt = (W        , Cm              , rx        , ry        , rz        , mg        ) => {
    /* (a load's weight is in the body's weight, at the centre of gravity: here only its moment from where it hangs) */
    const fx = mg * Cm[6], fy = mg * Cm[7], fz = mg * Cm[8];
    W.mx += ry * fz - rz * fy; W.my += rz * fx - rx * fz; W.mz += rx * fy - ry * fx;
  };
  /* (Finals) THE MASS THAT FOLDS. A part's mass that moves with a channel, as a retracting leg does: it turns about its
     pivot through its angle times what is left of the channel's travel (1 down, 0 up), so its mass's centre moves by
     d = R r - r (r from the pivot, R the turn: Rodrigues', r cos t + (k x r) sin t + k (k . r)(1 - cos t)). Its weight is
     in the body's at the centre of gravity, so here only the moment of its weight moved by d, as a held load's is from
     where it hangs; its inertia is kept as it hangs (open). In the body's axes: the pivot (px, py, pz), the axis (ax, ay,
     az, a unit), the mass's centre as it hangs (cx, cy, cz), m its mass (kg), ch its channel. */
  const FD = [0, 0, 0];
  function foldShift(b      , f         )           {
    const p = b.ctl[f.ch], u = 1 - (p > 1 ? 1 : p > 0 ? p : 0), t = u * f.ang;
    if (t === 0) { FD[0] = 0; FD[1] = 0; FD[2] = 0; return FD; }
    const rx = f.cx - f.px, ry = f.cy - f.py, rz = f.cz - f.pz, c = DM.cos(t), sn = DM.sin(t), kr = f.ax * rx + f.ay * ry + f.az * rz;
    FD[0] = rx * (c - 1) + (f.ay * rz - f.az * ry) * sn + f.ax * kr * (1 - c);
    FD[1] = ry * (c - 1) + (f.az * rx - f.ax * rz) * sn + f.ay * kr * (1 - c);
    FD[2] = rz * (c - 1) + (f.ax * ry - f.ay * rx) * sn + f.az * kr * (1 - c);
    return FD;
  }
  registerEffect({
    name: 'fold',
    about: "a part's mass that folds about a pivot with its channel (a retracting leg): its weight's moment moving with it",
    figures: { ch: 5, ang: NaN, m: NaN, px: 0, py: 0, pz: 0, ax: 0, ay: 1, az: 0, cx: 0, cy: 0, cz: 0 },
    prepare(f         , part         ) {
      if (!(f.m > 0 && f.ang === f.ang && f.ch >= 0 && Math.abs(Math.hypot(f.ax, f.ay, f.az) - 1) < 1e-6)) throw new Error('wings: part ' + part.id + ': a fold wants its mass, its angle, its channel and a unit axis');
      return {};
    },
    apply(ctx     , part      , f         , G     , W        ) {
      const d = foldShift(ctx.b, f);
      if (d[0] || d[1] || d[2]) weightAt(W, ctx.C, d[0], d[1], d[2], f.m * AIR.gEff(ctx.hASL, 0));
    },
  });
  /* the first moments the folded masses have moved, as the body's controls stand (kg m, body axes: forward, right, down) */
  function folded(b      )           {
    let x = 0, y = 0, z = 0;
    for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'fold') { const d = foldShift(b, e.fig); x += e.fig.m * d[0]; y += e.fig.m * d[1]; z += e.fig.m * d[2]; }
    return [x, y, z];
  }
  const pAir = (ctx     )         => ctx.rho * AIR.R_AIR * ctx.T;
  registerEffect({
    name: 'gas',
    about: 'a gas cell: lift by displacement, full at its pressure height and venting above it, valved by hand, warmed by superheat',
    figures: { V: NaN, R: 4124, fill: 0.95, dT: 0, hc: NaN, Av: 0, Cd: 0.6 },
    states: 1,
    prepare(f         , part         ) {
      if (!(f.V > 0 && f.R > AIR.R_AIR && f.fill > 0 && f.fill <= 1 && f.hc > 0 && f.Av >= 0)) throw new Error('wings: part ' + part.id + ': a gas cell wants its volume, a gas lighter than air, its fill and its height');
      return {};
    },
    init(s              , off        ) { s[off] = NaN; },
    apply(ctx     , part      , f         , G     , W        , off        ) {
      const b = ctx.b, p = pAir(ctx), Tg = ctx.T + f.dT;
      if (b.s[off] !== b.s[off]) b.s[off] = f.fill * f.V * p / (f.R * Tg);
      const mg = b.s[off], Vg = Math.min(f.V, mg * f.R * Tg / p), g = AIR.gEff(ctx.hASL, 0), B = ctx.rho * g * Vg, Cm = ctx.C;
      const rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      /* (the gas's own weight, as every held load's, is the body's, its moment from the cell given in the reckoning) */
      addAt(W, rx, ry, rz, -B * Cm[6], -B * Cm[7], -B * Cm[8]);
    },
    advance(b      , part      , f         , G     , off        , h        ) {
      let mg = b.s[off];
      if (mg !== mg) return;
      const p = pAir(CTX), Tg = CTX.T + f.dT, rg = p / (f.R * Tg), full = f.V * rg;
      const v = b.ctl[CH.valve];
      if (v > 0 && f.Av > 0) {
        const fill = mg / full, dp = (CTX.rho - rg) * AIR.G0 * f.hc * (fill < 1 ? fill : 1);
        if (dp > 0) mg -= h * (v > 1 ? 1 : v) * f.Cd * f.Av * Math.sqrt(2 * dp * rg);
      }
      /* (over full, the automatic valves let the excess go) */
      if (mg > full) mg = full;
      b.s[off] = mg > 0 ? mg : 0;
    },
    mass(b      , part      , f         , G     , off        ) { const m = b.s[off]; return m === m ? m : 0; },
  });
  registerEffect({
    name: 'ballast',
    about: 'water ballast in bags, let go by the ballast channel at its rate',
    figures: { m: NaN, rate: NaN },
    states: 1,
    prepare(f         , part         ) {
      if (!(f.m >= 0 && f.rate > 0)) throw new Error('wings: part ' + part.id + ': ballast wants its mass and its rate');
      return {};
    },
    init(s              , off        , f         ) { s[off] = f.m; },
    advance(b      , part      , f         , G     , off        , h        ) {
      const c = b.ctl[CH.ballast];
      if (c > 0) { const m = b.s[off] - h * (c > 1 ? 1 : c) * f.rate; b.s[off] = m > 0 ? m : 0; }
    },
    mass(b      , part      , f         , G     , off        ) { return b.s[off]; },
  });
  /* Lamb's added-mass coefficients for a prolate spheroid of fineness L / D: [k1 along, k2 across, k' in pitch and yaw] */
  function lamb(fine        )           {
    const e2 = 1 - 1 / (fine * fine), e = Math.sqrt(e2), lg = DM.ln((1 + e) / (1 - e));
    const a0 = 2 * (1 - e2) / (e2 * e) * (lg / 2 - e), b0 = 1 / e2 - (1 - e2) / (2 * e2 * e) * lg;
    return [a0 / (2 - a0), b0 / (2 - b0), e2 * e2 * (b0 - a0) / ((2 - e2) * (2 * e2 - (2 - e2) * (b0 - a0)))];
  }
  registerEffect({
    name: 'hull',
    about: 'the air a long hull carries with it: Lamb\'s added masses along and across it, and its added inertia in pitch and yaw',
    figures: { L: NaN, D: NaN, Vol: 0 },
    prepare(f         , part         ) {
      if (!(f.L > f.D && f.D > 0)) throw new Error('wings: part ' + part.id + ': a hull longer than it is broad');
      const k = lamb(f.L / f.D), a = f.L / 2, c = f.D / 2, Vs = 4 / 3 * PI * a * c * c, Vol = f.Vol > 0 ? f.Vol : Vs;
      /* (the volume's own moment of inertia about a line across it through its middle, the spheroid's, scaled to Vol) */
      return { k, Vol, Iv: Vol * (a * a + c * c) / 5 };
    },
    fluid(ctx     , part      , f         , G     , off        , A              ) {
      const r = ctx.rho, b = ctx.b;
      A[0] += G.k[0] * r * G.Vol; A[1] += G.k[1] * r * G.Vol; A[2] += G.k[1] * r * G.Vol;
      A[3] += G.k[2] * r * G.Iv; A[4] += G.k[2] * r * G.Iv;
      /* and the air inside the envelope round the cells: shut in, it goes where the ship goes, every way. Its weight is
         its own displacement's, so it is no load; only its inertia counts (spread through the hull as the volume is) */
      let Vg = 0;
      const p = pAir(ctx);
      for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'gas') { const m = b.s[e.off]; if (m === m) Vg += Math.min(e.fig.V, m * e.fig.R * (ctx.T + e.fig.dT) / p); }
      const Va = G.Vol > Vg ? G.Vol - Vg : 0;
      A[0] += r * Va; A[1] += r * Va; A[2] += r * Va; A[3] += r * G.Iv * Va / G.Vol; A[4] += r * G.Iv * Va / G.Vol;
    },
  });

  /* ---- (C1) a gun: rounds out of a barrel, and the barrel's push back ------------------------------------------------

     A gun on a part fires its belt down its barrel's line while its trigger's channel is pressed: `rate` rounds a second,
     each of mass mb (kg) leaving the muzzle at v0 (m/s) on top of the aircraft's own velocity at the gun (its centre's
     and its turn's, omega x r), so a round fired from a fighter at 150 m/s leaves at 150 + v0 along the line. Each
     leaves a little off the line by the gun's own scatter (disp, rad, one standard deviation each way: its barrel's whip
     and its mount's shake), drawn from a fixed sequence for each gun, so the same flight fires the same rounds. A fixed
     gun's line is its figures' (az right +, el up +, rad, in the body's axes) or, given a harmonisation range conv (m),
     the line through the point that far ahead on the pilot's sight line (sy, sz: where the sight line runs, m in the
     reference axes), raised by the round's drop at that range (fired at rest at sea level: CinderAirRounds' table), so the
     rounds, not the bores, meet there, as the harmonisation boards had it. A flexible gun's (flex 1) line is its own
     state, turned by its gunner toward what b.aim asks for its part (b.aim[part id] = [az, el, fire]) no faster than slew
     (rad/s), inside its arcs (straight toward the nearest point of the arc asked for, never round past a stop; an all-round
     mount the short way), and fired by its gunner's own trigger (the third of b.aim, or its channel if no aim is given). A
     gunner struck is out (C2b): his gun neither turns nor fires. Each round taken from the belt lightens the part by mr
     (the whole round with its case and link, kg); the part's point is the ammunition box's, the muzzle's half a metre or
     so ahead making no odds to a round's flight. A round leaving partway through a substep leaves from the attitude and
     the velocity the body has then (turned on by its rates, moved on by its last acceleration), stamped with the world's
     time. The rounds are only emitted here, into b.fired: CinderAirRounds flies them.

     THE PUSH BACK. A round leaving carries away its own momentum and its powder gas's, which leaves the muzzle faster
     than the round: one round's free recoil impulse is mb v0 + mp gas v0 (mp the charge, kg; gas about 1.5 to 1.75, the
     ratio for rifles in Hatcher's Notebook: EST 1.6). Each round's impulse is owed to the aircraft from the moment it
     leaves and paid back along the gun's line at its mean force, rate times the impulse, until it is paid: so a long
     burst pushes steadily and a single round pushes once, and the momentum is the rounds' to the last.

     THE BELT. Each round's nature by its place in the belt: every tr-th a tracer, every inc-th an incendiary, every
     he-th a shell with heKg of filling, every ap-th armour-piercing, the rest ball (0: none of that nature); the first
     that matches, in that order. Its drag is the G1 standard projectile's times the round's form factor ff (its sectional
     density over its G1 ballistic coefficient): CinderAirRounds. A round flies life seconds at most (EST 8). Its
     penetration (pen, penAP for armour-piercing: mm of steel plate at its muzzle speed, EST) is what armour weighs it by
     (C2a). The scatter's default 2 mrad and a gunner's slew of 1 rad/s are EST. The scatter's sequence is the gun's and
     its body's (b.seed, given at birth: two aircraft of one mark scatter differently). The cyclic rate holds whatever the
     trigger does: let go and pressed again, the next round waits for the bolt. */
  const NAT = { ball: 0, tracer: 1, inc: 2, he: 3, ap: 4 };
  function hash01(k        )         {
    let x = Math.imul((k | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
    return ((x >>> 0) + 0.5) / 4294967296;
  }
  /* two standard normal deviates for round k of the gun seeded `seed` (Box and Muller) */
  const GN = [0, 0];
  function gauss2(seed        , k        )           {
    const u = hash01(seed + 2 * k), v = hash01((seed ^ 0x5bd1e995) + 2 * k + 1), r = Math.sqrt(-2 * DM.ln(u));
    GN[0] = r * DM.cos(TAU * v); GN[1] = r * DM.sin(TAU * v); return GN;
  }
  function seedOf(id        )         { let h = 2166136261; for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) & 0xfffffff; }
  const GUNC = new Float64Array(9);
  /* the slots: rounds left, time to the next round (s, counting down while the trigger is let go too), rounds fired,
     firing (0/1), the line (az, el), manned (1/0), impulse owed (N s), the last substep's length (s) */
  const GS = 9;
  function emit(b      , part      , f         , G     , off        , tau        )       {
    const s = b.s, C = dcm(b, GUNC), k = s[off + 2], g = gauss2((G.seed ^ Math.imul((b.seed || 0) | 0, 0x9e3779b1)) & 0xfffffff, k);
    /* the line and a deviation from it in the barrel's own frame (two directions square to the line), so the cone is
       round at any elevation */
    const az0 = s[off + 4], el0 = s[off + 5], ce0 = DM.cos(el0), se0 = DM.sin(el0), ca = DM.cos(az0), sa = DM.sin(az0);
    let dx = ce0 * ca + f.disp * (-sa * g[0] + se0 * ca * g[1]), dy = ce0 * sa + f.disp * (ca * g[0] + se0 * sa * g[1]), dz = -se0 + f.disp * ce0 * g[1];
    const dn = Math.sqrt(dx * dx + dy * dy + dz * dz); dx /= dn; dy /= dn; dz /= dn;
    let rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
    /* (the body turned on by tau of its rates: the line and the gun's place, both in the axes of the substep's start) */
    const tx = tau * b.p, ty = tau * b.q, tz = tau * b.r;
    { const ex = ty * dz - tz * dy, ey = tz * dx - tx * dz, ez = tx * dy - ty * dx; dx += ex; dy += ey; dz += ez; }
    { const ex = ty * rz - tz * ry, ey = tz * rx - tx * rz, ez = tx * ry - ty * rx; rx += ex; ry += ey; rz += ez; }
    /* the gun's own velocity in the body's axes (omega x r) and the round's on it */
    const bx = b.q * rz - b.r * ry + f.v0 * dx, by = b.r * rx - b.p * rz + f.v0 * dy, bz = b.p * ry - b.q * rx + f.v0 * dz;
    /* the body's velocity tau on, by its last acceleration (the air's force over its mass, and its weight) */
    const ax = b.Fx / b.m, ay = b.Fy / b.m, az = b.Fz / b.m;
    const vn = b.vn + tau * (C[0] * ax + C[1] * ay + C[2] * az), ve = b.ve + tau * (C[3] * ax + C[4] * ay + C[5] * az), vd = b.vd + tau * (C[6] * ax + C[7] * ay + C[8] * az + AIR.gEff(b.hASL, 0));
    const n = k + 1, nat = f.tr > 0 && n % f.tr === 0 ? NAT.tracer : f.inc > 0 && n % f.inc === 0 ? NAT.inc : f.he > 0 && n % f.he === 0 ? NAT.he : f.ap > 0 && n % f.ap === 0 ? NAT.ap : NAT.ball;
    const out = b.fired || (b.fired = []), t = CTX.t + tau;
    out.push({
      n: b.n + C[0] * rx + C[1] * ry + C[2] * rz + b.vn * tau, e: b.e + C[3] * rx + C[4] * ry + C[5] * rz + b.ve * tau, d: b.d + C[6] * rx + C[7] * ry + C[8] * rz + b.vd * tau,
      vn: vn + C[0] * bx + C[1] * by + C[2] * bz, ve: ve + C[3] * bx + C[4] * by + C[5] * bz, vd: vd + C[6] * bx + C[7] * by + C[8] * bz,
      t, t0: t, cal: f.d, m: f.mb, ff: f.ff, nat, heKg: nat === NAT.he ? f.heKg : 0, life: f.life, gun: part.id, k: n, from: b,
      pen: nat === NAT.ap ? f.penAP : f.pen, vref: f.v0,
    });
    s[off + 2] = n;
    s[off + 7] += G.J;
  }
  /* the mean recoil force a gun pays now (N), from what it owes and the last substep's length */
  function recoilNow(s              , off        , f         , G     )         {
    const owed = s[off + 7], hl = s[off + 8] > 0 ? s[off + 8] : 1 / SUB, F = f.rate * G.J;
    return owed > 0 ? (owed / hl < F ? owed / hl : F) : 0;
  }
  registerEffect({
    name: 'gun',
    about: 'a gun: its belt fired down its barrel\'s line while its trigger is pressed, each round on the aircraft\'s own velocity, and its recoil paid back at the mean force',
    figures: { d: NaN, mb: NaN, v0: NaN, rate: NaN, rounds: NaN, mr: NaN, mp: 0, gas: 1.6, ff: 1, az: 0, el: 0, conv: 0, sy: 0, sz: 0,
      disp: 0.002, ch: 11, flex: 0, azLo: -PI, azHi: PI, elLo: -PI / 2, elHi: PI / 2, slew: 1, tr: 0, inc: 0, he: 0, ap: 0, heKg: 0, life: 8, pen: 4, penAP: 12 },
    states: GS,
    prepare(f         , part         ) {
      let az = f.az, el = f.el;
      if (f.conv > 0) {
        const dx = f.conv, dy = f.sy - part.at[1], dz = f.sz - part.at[2], AR = root.CinderAirRounds;
        az = DM.atan2(dy, dx); el = DM.atan2(-dz, Math.sqrt(dx * dx + dy * dy));
        /* (the drop at the harmonisation range, when the rounds' flight is loaded: it is, wherever guns are flown) */
        if (AR) { const row = AR.table({ cal: f.d, m: f.mb, ff: f.ff, v0: f.v0 }, [Math.sqrt(dx * dx + dy * dy + dz * dz)])[0]; if (row) el += DM.atan2(row.drop, row.r); }
      }
      return { az, el, J: f.mb * f.v0 + f.mp * f.gas * f.v0, seed: seedOf(part.id), all: f.azLo <= -PI && f.azHi >= PI };
    },
    init(s              , off        , f         , G     ) { s[off] = f.rounds; s[off + 1] = 0; s[off + 2] = 0; s[off + 3] = 0; s[off + 4] = G.az; s[off + 5] = G.el; s[off + 6] = 1; s[off + 7] = 0; s[off + 8] = 0; },
    advance(b      , part      , f         , G     , off        , h        ) {
      const s = b.s;
      /* the recoil paid in this substep (as apply reckoned it, before this substep's rounds) */
      s[off + 7] -= recoilNow(s, off, f, G) * h;
      if (s[off + 7] < 1e-12) s[off + 7] = 0;
      s[off + 8] = h;
      const A = f.flex ? b.aim && b.aim[part.id] : null, manned = s[off + 6] > 0;
      if (f.flex && A && manned) {
        const k = f.slew * h;
        let da        ;
        if (G.all) da = wrap(A[0] - s[off + 4]);
        else { const tg = A[0] < f.azLo ? f.azLo : A[0] > f.azHi ? f.azHi : A[0]; da = tg - s[off + 4]; }
        const te = A[1] < f.elLo ? f.elLo : A[1] > f.elHi ? f.elHi : A[1], de = te - s[off + 5];
        s[off + 4] += da > k ? k : da < -k ? -k : da; s[off + 5] += de > k ? k : de < -k ? -k : de;
        if (G.all) s[off + 4] = wrap(s[off + 4]);
      }
      const pressed = manned && (A && A.length > 2 ? A[2] > 0.5 : b.ctl[f.ch] > 0.5);
      if (!pressed || s[off] < 1) { s[off + 3] = 0; s[off + 1] = s[off + 1] > h ? s[off + 1] - h : 0; return; }
      /* (the next round when the bolt allows: at once if it has been let go long enough; then one every 1 / rate) */
      let due = s[off + 1] > 0 ? s[off + 1] : 0;
      s[off + 3] = 1;
      while (due < h && s[off] >= 1) { emit(b, part, f, G, off, due); s[off] -= 1; due += 1 / f.rate; }
      s[off + 1] = due - h;
    },
    apply(ctx     , part      , f         , G     , W        , off        ) {
      const b = ctx.b, s = b.s, F = recoilNow(s, off, f, G);
      if (!(F > 0)) return;
      const ce = DM.cos(s[off + 5]), dx = ce * DM.cos(s[off + 4]), dy = ce * DM.sin(s[off + 4]), dz = -DM.sin(s[off + 5]);
      addAt(W, part.at[0] - b.cgx, part.at[1] - b.cgy, part.at[2] - b.cgz, -F * dx, -F * dy, -F * dz);
    },
    mass(b      , part      , f         , G     , off        ) { return b.s[off] * f.mr; },
    /* (C2b) the gunner at a flexible gun struck: out */
    struck(b      , part      , f         , G     , off        , H     ) { if (H.s.kind === VITAL.crew && H.dir !== 'out') b.s[off + 6] = 0; },
  });

  /* ---- (C2a) where a round can strike ---------------------------------------------------------------------------------

     What a round can meet on an aircraft, in its reference axes: every lifting panel as a thin plate along its own plane
     (its span S / c, its chord c centred a quarter chord behind its point, its thickness t c: t EST 0.12, the fighter's
     wing 13 % at the root, 9 % at the tip), every fuselage or hull by its own profile (the fuselage effect's: half an
     ellipsoid from its nose to its widest section, a share sm of its length back, then an oval cone tapering to `end` of
     it at its tail), and whatever a part's `vital` figures say: a box (shape 0), an ellipsoid (shape 1) centred at x, y, z
     with its full sizes lx, ly, lz along the body's axes, or a bay of the airframe's hull (shape 2: its profile between
     x - lx/2 and x + lx/2, set in by `inset` m, as a gas cell fills its bay short of the outer cover), and the steel plate
     that guards it (armour, mm), on all its faces (face 0), only its back one (1) or only its front one (2). A vital names what it is
     (kind): what a strike on it does is its part's effects' business (C2b); a control run names its channel (ch). A part
     with a vital is struck by that alone. */
  const VITAL                         = { structure: 0, pilot: 1, crew: 2, engine: 3, coolant: 4, fuel: 5, oil: 6, cable: 7, cell: 8, boiler: 9, ammunition: 10, radiator: 11 };
  registerEffect({
    name: 'vital',
    about: 'where on a part a round can strike it, a box or an ellipsoid, what it is and the plate that guards it',
    figures: { kind: 0, shape: 0, x: NaN, y: NaN, z: NaN, lx: NaN, ly: 0, lz: 0, armour: 0, face: 0, ch: -1, ss: 0, burnOut: 40, inset: 0 },
    /* (C2b) the strikes it has taken; for a fuel tank, whether it burns. A pilot struck is out (b.out); a control run
       struck is cut (b.cut); a fuel tank struck by an incendiary or a shell, unless it seals itself (ss 1), takes fire
       (b.burning), and burnOut seconds later (EST) the fire has burnt through the wing's root (b.broken) */
    states: 2,
    init(s              , off        ) { s[off] = 0; s[off + 1] = 0; },
    advance(b      , part      , f         , G     , off        ) {
      if (f.kind === VITAL.fuel && b.s[off + 1] && b.broken == null && b.burning != null && b.t - b.burning >= f.burnOut) b.broken = b.t;
    },
    struck(b      , part      , f         , G     , off        , H     ) {
      const s = b.s, R = H.R;
      if (H.dir === 'out') return;
      s[off] += 1;
      /* (a ship's control car: each strike that gets in wounds one of its crew of eight; with half of them down her
         coxswains' wheels go unanswered: EST) */
      if (f.kind === VITAL.crew && !sibling(part, 'gun') && s[off] >= 4) { if (!b.cut) b.cut = new Float64Array(NCH); b.cut[0] = 1; b.cut[2] = 1; }
      if (f.kind === VITAL.pilot) b.out = b.out || 'the pilot was hit';
      else if (f.kind === VITAL.cable && f.ch >= 0) { if (!b.cut) b.cut = new Float64Array(NCH); b.cut[f.ch] = 1; }
      /* (Brought down 7.363) a tank that keeps its own wounds (the tank effect on the same part: its holes, its fuel running
         out of them) is left to them and to what reads them; this rule is for a tank that keeps none */
      else if (f.kind === VITAL.fuel && !sibling(part, 'tank') && (R.nat === NAT.inc || R.nat === NAT.he || R.nat === NAT.tracer) && (!f.ss || H.stopped === 'burst' || H.stopped === 'fragment')) {
        s[off + 1] = 1; if (b.burning == null) b.burning = b.t;
      }
    },
  });
                                                                                                                                          
  /* a fuselage's profile from its figures and its nose, cut to x0..x1 and set in by `inset` (shape 2) */
  function profileOf(P      , f         , x0        , x1        , inset        )      {
    const xn = P.at[0], xw = xn - f.sm * f.L, xt = xn - f.L;
    return { xn, xw, xt, a: f.W / 2, b: f.H / 2, k: f.end, x0: Math.max(x0, xt), x1: Math.min(x1, xn), inset };
  }
  const SHAPES = new WeakMap                   ();
  function shapesOf(af          )          {
    let L = SHAPES.get(af);
    if (L) return L;
    L = [];
    for (const P of af.parts) {
      let vital            = null, panel            = null, fus            = null;
      for (const e of P.fx) { const n = e.def.name; if (n === 'vital') vital = e; else if (n === 'panel') panel = e; else if (n === 'fuselage') fus = e; }
      if (vital) {
        const f = vital.fig;
        if (f.shape === 2) {
          /* (a bay of the hull: the first fuselage the airframe has) */
          let hull              = null, hf                 = null;
          for (const Q of af.parts) for (const e of Q.fx) if (!hull && e.def.name === 'fuselage') { hull = Q; hf = e.fig; }
          if (hull && hf) {
            const pr = profileOf(hull, hf, f.x - f.lx / 2, f.x + f.lx / 2, f.inset);
            L.push({ P, kind: f.kind, sh: 2, c: [(pr.x0 + pr.x1) / 2, hull.at[1], hull.at[2]], R: [1, 0, 0, 0, 1, 0, 0, 0, 1], h: [(pr.x1 - pr.x0) / 2, pr.a, pr.b], armour: f.armour, face: f.face, name: P.id, prof: pr });
          }
        } else L.push({ P, kind: f.kind, sh: f.shape, c: [f.x, f.y, f.z], R: [1, 0, 0, 0, 1, 0, 0, 0, 1], h: [f.lx / 2, f.ly / 2, f.lz / 2], armour: f.armour, face: f.face, name: P.id });
      } else if (panel) {
        /* the plate's axes: the chord along x, the span along the panel's plane rolled phi about x, its thickness square to
           both (a flat panel's span is y, a fin's z) */
        const f = panel.fig, phi = f.phi || 0, cp = DM.cos(phi), sp = DM.sin(phi), span = f.S / f.c;
        L.push({ P, kind: VITAL.structure, sh: 0, c: [P.at[0] - 0.25 * f.c, P.at[1], P.at[2]], R: [1, 0, 0, 0, cp, sp, 0, -sp, cp], h: [f.c / 2, span / 2, 0.06 * f.c], armour: 0, face: 0, name: P.id });
      } else if (fus) {
        const f = fus.fig, pr = profileOf(P, f, -1e9, 1e9, 0);
        L.push({ P, kind: VITAL.structure, sh: 2, c: [P.at[0] - f.L / 2, P.at[1], P.at[2]], R: [1, 0, 0, 0, 1, 0, 0, 0, 1], h: [f.L / 2, f.W / 2, f.H / 2], armour: 0, face: 0, name: P.id, prof: pr });
      }
    }
    SHAPES.set(af, L);
    return L;
  }
  /* ---- (C2b) what a strike does -----------------------------------------------------------------------------------------

     A strike (CinderAirRounds) is handed to its body by strike(b, hit): the struck part's effects that keep wounds take
     it (an effect's ninth job, struck), and a vital's own state counts it. What a round leaves:
       A HOLE    a bullet two (its calibre's going in, half as much again coming out as it yaws: EST); a shell's burst one
                 torn by its blast, of radius 0.7 W^(1/3) m for W kg of filling (Hopkinson and Cranz: a blast's effects
                 scale with the cube root of its charge; 0.7 EST, from the foot-wide holes 20 mm shells left in wing skins),
                 and its fragments hole whatever lies within a metre of the burst, each a tenth of the blast's (EST),
                 carrying its burning filling with them (a high-explosive incendiary's sets alight what is rich enough).
       A MAN     the pilot or a gunner struck by what got past his plate is out of it (EST: one strike).
       A RUN     a control cable cut: its surface floats to the wind, no longer the stick's (b.cut).
       A FIRE    an incendiary or a shell in a fuel tank that does not seal itself starts a fire (EST), and in burnOut
                 seconds the fire burns through what holds the aircraft together (b.burning, b.broken). */
  const HOLE_K = 0.7, FRAG_R = 1.0;
  function blastR(W        )         { return W > 0 ? HOLE_K * DM.pow(W, 1 / 3) : 0; }
  /* the area a strike holes at a point: a burst's blast, or a bullet going in (out: 1.5 times) */
  function holeArea(R     , burst         , out         )         {
    if (burst) { const r = blastR(R.heKg); return PI * r * r; }
    return PI * R.cal * R.cal / 4 * (out ? 1.5 : 1);
  }
  /* what a strike leaves in a skin or a tank's wall: a burst's blast, else a bullet's way in, or its way out (each strike
     is one surface met, going in or coming out) */
  function holesOf(H     )         {
    if (H.stopped === 'burst') return holeArea(H.R, true, false);
    return holeArea(H.R, false, H.dir === 'out');
  }
  function sibling(part      , name        )            { for (const e of part.fx) if (e.def.name === name) return e; return null; }
  /* the first part carrying an effect by this name */
  function partWith(af          , name        )                            {
    for (const P of af.parts) for (const e of P.fx) if (e.def.name === name) return { P, e };
    return null;
  }
  /* what a strike on a vital of this kind wounds: the part itself, or for an engine's block, its coolant, radiators and
     oil, the airframe's liquid-cooled engine (EST: one engine; a twin's would name its own) */
  const ENGINE_KINDS                          = { 3: true, 4: true, 6: true, 11: true };
  function wound(b      , s       , H     )       {
    const v = sibling(s.P, 'vital');
    if (v && v.def.struck) v.def.struck(b, s.P, v.fig, v.prep, v.off, H);
    const tg = ENGINE_KINDS[s.kind] ? partWith(b.af, 'cooling') : null, P = tg ? tg.P : s.P;
    for (const e of P.fx) if (e !== v && e.def.struck) e.def.struck(b, P, e.fig, e.prep, e.off, H);
  }
  function strike(b      , H     )       {
    if (H.stopped === 'armour') return;
    wound(b, H.s, H);
    if (H.stopped !== 'burst') return;
    /* a shell's fragments: whatever else lies within FRAG_R of its burst, but not through a plate turned toward it */
    const R = H.R, fr = Math.sqrt(holeArea(R, true, false) * 0.1 * 4 / PI);
    for (const o of shapesOf(b.af)) {
      if (o === H.s) continue;
      const M = o.R, dx = H.p[0] - o.c[0], dy = H.p[1] - o.c[1], dz = H.p[2] - o.c[2];
      const u0 = M[0] * dx + M[1] * dy + M[2] * dz, u1 = M[3] * dx + M[4] * dy + M[5] * dz, u2 = M[6] * dx + M[7] * dy + M[8] * dz;
      if (Math.abs(u0) > o.h[0] + FRAG_R || Math.abs(u1) > o.h[1] + FRAG_R || Math.abs(u2) > o.h[2] + FRAG_R) continue;
      if (o.armour > 0 && (o.face === 0 || (o.face === 1 && u0 < -o.h[0]) || (o.face === 2 && u0 > o.h[0]))) continue;
      wound(b, o, { R: { cal: fr, heKg: 0, nat: R.nat, m: R.m, pen: 0, vref: 1 }, b, s: o, t: H.t, p: H.p, q: H.p, dir: 'in', v: H.v, speed: H.speed, stopped: 'fragment' });
    }
  }

  /* SKIN. A panel's holes (m^2): each square metre of hole takes k of a square metre's lift away (the flow through it
     spoils its edges; k EST 1.5) and adds cd of drag on its area (EST 1). A wing that has burnt through (b.broken) keeps
     a fifth of its lift on its left side (EST). BODYSKIN: a fuselage's or a hull's holes, their drag. */
  registerEffect({
    name: 'skin',
    about: 'the holes in a panel\'s skin: lift spoiled and drag added',
    figures: { k: 1.5, cd: 1 },
    states: 1,
    prepare(f         , part         , all                         ) { return { S: all.panel ? all.panel.S : 0, left: part.kind === 'wing' && part.at[1] < 0 }; },
    init(s              , off        ) { s[off] = 0; },
    mod(ctx     , part      , f         , G     , M      , off        ) {
      const b = ctx.b, A = b.s[off];
      if (G.left && b.broken != null) M.eta *= 0.2;
      if (!(A > 0) || !(G.S > 0)) return;
      const k = 1 - f.k * A / G.S;
      M.eta *= k > 0 ? k : 0; M.dCD0 += f.cd * A / G.S;
    },
    struck(b      , part      , f         , G     , off        , H     ) { b.s[off] += holesOf(H); },
  });
  registerEffect({
    name: 'bodyskin',
    about: 'the holes in a fuselage\'s or a hull\'s skin: their drag',
    figures: { cd: 1 },
    states: 1,
    init(s              , off        ) { s[off] = 0; },
    apply(ctx     , part      , f         , G     , W        , off        ) {
      const b = ctx.b, A = b.s[off];
      if (!(A > 0)) return;
      const rx = part.at[0] - b.cgx, ry = part.at[1] - b.cgy, rz = part.at[2] - b.cgz;
      let u = ctx.u + b.q * rz - b.r * ry, v = ctx.v + b.r * rx - b.p * rz, w = ctx.w + b.p * ry - b.q * rx;
      if (!ctx.still) { const wb = ctx.wind(rx, ry, rz); u -= wb[0]; v -= wb[1]; w -= wb[2]; }
      const V = Math.sqrt(u * u + v * v + w * w), k = -0.5 * ctx.rho * V * f.cd * A;
      addAt(W, rx, ry, rz, k * u, k * v, k * w);
    },
    struck(b      , part      , f         , G     , off        , H     ) { b.s[off] += holesOf(H); },
  });

  /* COOLING. A liquid-cooled engine's coolant and oil, and its heat. Each system leaks through its holes by orifice flow,
     Cd A sqrt(2 dp rho), its pressure (pc, po: Pa over the air; the Merlin's glycol pressurised to about 2 bar, its oil
     about 5: EST) holding while it is more than half full and falling away below, with half a metre of head (EST). The
     engine makes heat for its coolant, kq of the shaft power it would give whole now (EST 0.75: the fuel it burns makes
     the heat, and what a hot engine loses of its power is heat too). Its radiators can reject that much
     at its rated power with the coolant at its working temperature Tok when the air through them is the design's, rho V
     at sea level and 80 m/s (EST), more with more air (up to half as much again, the flaps open), less with less (a
     Merlin boiled taxiing), in proportion to the coolant's rise over the air; a thermostat never lets them cool it below
     Tok. Once three-tenths of the coolant has gone the pump draws air and the cooling falls away, none by seven-tenths
     gone (EST). The block's heat capacity C (J/K: its metal and its coolant, EST) then rises at (Q_in - Q_out) / C. Past
     Tlim it gives less power, none by Tseize, where it seizes and its friction (Tf, N m, EST) stops its propeller.
     (Tok 110 C, Tlim 135, Tseize 300: EST, a glycol-cooled engine's working, its limit and its pistons' seizing.) Oil below a third: its bearings run dry, making half as much heat again and wearing it out in a
     minute (EST). A strike in its block wears it (a bullet 4 %, armour-piercing 8, a shell 30, and a shell holes its
     water jacket: EST); in its coolant's tank or radiators, holes; in its oil tank, holes. */
  const SHT        = { P: 0, n: 0, gear: 0, full: 0 };
  registerEffect({
    name: 'cooling',
    about: 'a liquid-cooled engine\'s coolant, oil and heat: leaks through holes, heat with nowhere to go, the engine seizing',
    figures: { cool: 70, oil: 35, pc: 2e5, po: 5e5, rc: 1070, ro: 880, Tok: 383, Tlim: 408, Tseize: 573, C: 5.2e5, kq: 0.75, Cd: 0.6, Tf: 5000 },
    /* coolant (kg), oil (kg), temperature (K), wear (0..1), seized (0/1), coolant holes, oil holes (m^2) */
    states: 7,
    prepare(f         , part         , all                         ) { return { P1: all.piston ? all.piston.P1 : 0 }; },
    init(s              , off        , f         ) { s[off] = f.cool; s[off + 1] = f.oil; s[off + 2] = f.Tok; s[off + 3] = 0; s[off + 4] = 0; s[off + 5] = 0; s[off + 6] = 0; },
    advance(b      , part      , f         , G     , off        , h        ) {
      const s = b.s;
      let cool = s[off], oil = s[off + 1], T = s[off + 2];
      const leak = (m        , m0        , A        , p        , rho        ) => {
        if (!(A > 0) || !(m > 0)) return 0;
        const dp = p * (m < 0.5 * m0 ? m / (0.5 * m0) : 1) + rho * AIR.G0 * 0.5;
        return f.Cd * A * Math.sqrt(2 * dp * rho);
      };
      cool -= leak(cool, f.cool, s[off + 5], f.pc, f.rc) * h; oil -= leak(oil, f.oil, s[off + 6], f.po, f.ro) * h;
      cool = cool > 0 ? cool : 0; oil = oil > 0 ? oil : 0;
      const Ta = CTX.T > 0 ? CTX.T : 288, pis = sibling(part, 'piston');
      let P = 0;
      if (pis && !s[off + 4] && pis.def.shaft) { pis.def.shaft(CTX, part, pis.fig, pis.prep, pis.off, SHT); const r = SHT.raw != null ? SHT.raw : SHT.P; P = r > 0 ? r : 0; }
      let Qin = f.kq * P;
      if (oil < f.oil / 3 && !s[off + 4]) { Qin *= 1.5; s[off + 3] += h / 60; }
      const air = CTX.rho * (CTX.b && CTX.b.tas > 0 ? CTX.b.tas : 0) / (1.225 * 80), Qcap = f.kq * G.P1 * (air < 1.5 ? air : 1.5);
      const x = cool / f.cool, phi = x >= 0.7 ? 1 : x <= 0.3 ? 0 : (x - 0.3) / 0.4;
      let Qout = phi * Qcap * (T > Ta ? T - Ta : 0) / (f.Tok - Ta);
      if (T <= f.Tok && Qout > Qin) Qout = Qin;
      T += h * (Qin - Qout) / f.C;
      if (T > f.Tseize || s[off + 3] >= 1) s[off + 4] = 1;
      s[off] = cool; s[off + 1] = oil; s[off + 2] = T;
    },
    struck(b      , part      , f         , G     , off        , H     ) {
      const s = b.s, R = H.R, kind = H.s.kind, burst = H.stopped === 'burst';
      if (kind === VITAL.engine) {
        if (H.dir === 'out') return;
        s[off + 3] += H.stopped === 'fragment' ? 0.02 : burst ? 0.3 : R.nat === NAT.ap ? 0.08 : 0.04;
        if (burst) s[off + 5] += holeArea(R, true, false) * 0.5;
      } else if (kind === VITAL.coolant || kind === VITAL.radiator) s[off + 5] += holesOf(H);
      else if (kind === VITAL.oil) s[off + 6] += holesOf(H);
    },
  });
  /* the share of its power a liquid-cooled engine still gives (1 whole, 0 seized), or -1 seized */
  function engineHealth(b      , part      )         {
    const c = sibling(part, 'cooling');
    if (!c) return 1;
    const s = b.s, o = c.off, f = c.fig;
    if (s[o + 4]) return -1;
    const T = s[o + 2], w = 1 - s[o + 3], hot = T > f.Tlim ? 1 - (T - f.Tlim) / (f.Tseize - f.Tlim) : 1;
    return (w > 0 ? w : 0) * (hot > 0 ? hot : 0);
  }

  /* CELLHIT. A gas cell's wounds. Each hole lets its gas out by the gas's own head over the air's at the hole,
     dp = (rho_air - rho_gas) g y (y the hole's height over the gas's lowest level in the cell: a hole below it lets out
     nothing), at Cd A sqrt(2 dp rho_gas): a bullet's two holes near the top of a full cell lose about a quarter of a gram
     a second, so a ship came home with hundreds of them. What leaks gathers under the outer cover around the holes it came
     from, a pocket `gap` deep over the cover it spans (an rp-wide disc round its first hole; holes within rp of it share
     it; a cell keeps twelve, and once they are taken a hole further off joins the nearest and spreads it over another
     disc, so its hydrogen is spread thinner), aired away through the cover in about tau seconds (EST all three). Hydrogen burns in air from 4 % by volume (lfl): an
     incendiary, a tracer or a shell's burst that goes through a pocket richer than that sets the cell alight, but not
     through its own holes, which have not leaked yet. So scattered holes leak harmlessly, and fire comes where the holes
     are many in one place, or a shell has torn a big one, and that place is struck again. A cell alight burns through in
     `burn` seconds and sets its neighbours alight after `spread` (EST: a rigid ship's cells burnt in seconds, the ship in
     under a minute). */
  const NPOCK = 12, PK = 6;
  registerEffect({
    name: 'cellhit',
    about: 'a gas cell\'s holes: its gas leaking by its head into pockets under the cover, and a fire where a pocket is rich enough and is struck again',
    figures: { gap: 0.6, rp: 2.0, tau: 60, Cd: 0.6, lfl: 0.04, burn: 8, spread: 4 },
    /* twelve pockets [x, y, z (reference axes), hole area (m^2), hydrogen in it (kg), the cover it spans (m^2)], then the
       time alight (s; -1 not) */
    states: NPOCK * PK + 1,
    init(s              , off        ) { for (let i = 0; i < NPOCK * PK; i++) s[off + i] = 0; s[off + NPOCK * PK] = -1; },
    advance(b      , part      , f         , G     , off        , h        ) {
      const s = b.s, gas = sibling(part, 'gas');
      if (!gas) return;
      const go = gas.off, gf = gas.fig;
      let mg = s[go];
      if (mg !== mg) return;
      const p = pAir(CTX), Tg = CTX.T + gf.dT, rg = p / (gf.R * Tg), full = gf.V * rg, fill = mg / full;
      /* (the gas's lowest level over the cell's bottom, the cell's bottom at its point plus half its height: z is down) */
      const y0 = (1 - (fill < 1 ? fill : 1)) * gf.hc, zb = part.at[2] + gf.hc / 2;
      for (let i = 0; i < NPOCK; i++) {
        const k = off + i * PK, A = s[k + 3];
        if (!(A > 0)) continue;
        const dp = (CTX.rho - rg) * AIR.G0 * (zb - s[k + 2] - y0);
        const md = dp > 0 && mg > 0 ? f.Cd * A * Math.sqrt(2 * dp * rg) : 0;
        mg -= md * h;
        s[k + 4] += (md - s[k + 4] / f.tau) * h;
        if (s[k + 4] < 0) s[k + 4] = 0;
      }
      const tb = off + NPOCK * PK;
      if (s[tb] >= 0) {
        s[tb] += h;
        mg -= mg * h / f.burn;
        if (s[tb] >= f.spread) {
          /* (the fire reaches the cells either side: the neighbours in the order the cells are listed) */
          let prev            = null, me = false;
          for (const P of b.af.parts) {
            const e = sibling(P, 'cellhit');
            if (!e) continue;
            if (me) { if (s[e.off + NPOCK * PK] < 0) s[e.off + NPOCK * PK] = 0; break; }
            if (e.off === off) { me = true; if (prev && s[prev.off + NPOCK * PK] < 0) s[prev.off + NPOCK * PK] = 0; }
            prev = e;
          }
        }
      }
      s[go] = mg > 0 ? mg : 0;
    },
    struck(b      , part      , f         , G     , off        , H     ) {
      const s = b.s, R = H.R, burst = H.stopped === 'burst', lights = R.nat === NAT.inc || R.nat === NAT.tracer || R.nat === NAT.he;
      /* (the struck ship's own air, not the last reckoning's, which may be another aircraft's: the density her own last
         reckoning found, b.rho; the hydrogen at that air's pressure and temperature is it times R_air / R_H2) */
      const rhoH = (b.rho > 0 ? b.rho : AIR.at(b.hASL, 0).rho) * AIR.R_AIR / 4124, disc = PI * f.rp * f.rp, tb = off + NPOCK * PK;
      const pts = [H.p];
      /* first the fire: a burning round through a pocket already rich enough */
      if (lights && s[tb] < 0) {
        for (const pt of pts) for (let i = 0; i < NPOCK; i++) {
          const k = off + i * PK;
          if (!(s[k + 3] > 0)) continue;
          const dx = pt[0] - s[k], dy = pt[1] - s[k + 1], dz = pt[2] - s[k + 2];
          if (dx * dx + dy * dy + dz * dz <= f.rp * f.rp && s[k + 4] / rhoH / (f.gap * s[k + 5]) >= f.lfl) { s[tb] = 0; break; }
        }
      }
      /* then its holes, each in the pocket it falls in */
      pts.forEach((pt, j) => {
        const A = holesOf(H);
        let best = -1, bd = Infinity, free = -1;
        for (let i = 0; i < NPOCK; i++) {
          const k = off + i * PK;
          if (!(s[k + 3] > 0)) { if (free < 0) free = i; continue; }
          const dx = pt[0] - s[k], dy = pt[1] - s[k + 1], dz = pt[2] - s[k + 2], d = dx * dx + dy * dy + dz * dz;
          if (d < bd) { bd = d; best = i; }
        }
        const i = best >= 0 && (bd <= f.rp * f.rp || free < 0) ? best : free, k = off + i * PK;
        if (!(s[k + 3] > 0)) { s[k] = pt[0]; s[k + 1] = pt[1]; s[k + 2] = pt[2]; s[k + 5] = disc; }
        else if (bd > f.rp * f.rp) s[k + 5] += disc;
        s[k + 3] += A;
      });
    },
  });

  /* BOILERHIT. A boiler holed: its steam out through the hole, choked while its pressure is more than 1.83 times the
     air's, Cd A p sqrt(k / (R T)) (2 / (k + 1))^((k + 1) / (2 (k - 1))), by the subsonic orifice's law below that,
     Cd A p sqrt(2k / ((k - 1) R T) (r^(2/k) - r^((k+1)/k))) with r the air's pressure over its own, and not at all once
     it is down to the air's (k 1.3, R 461.5 J/(kg K) for steam); each kilogram takes its latent heat with it, so the
     boiler's water boils away and its pressure falls: its engine slows and stops. */
  registerEffect({
    name: 'boilerhit',
    about: 'a boiler holed: its steam out at the choked flow, its heat with it',
    figures: { Cd: 0.6 },
    states: 1,
    init(s              , off        ) { s[off] = 0; },
    advance(b      , part      , f         , G     , off        , h        ) {
      const A = b.s[off], st = sibling(part, 'steam');
      if (!(A > 0) || !st) return;
      const so = st.off, T = b.s[so], mw = b.s[so + 1];
      if (!(mw > 0)) return;
      const p = psat(T), pa = pAir(CTX), k = 1.3, r = pa / p;
      if (!(r < 1)) return;
      const md = r < 1 / 1.83 ? f.Cd * A * p * Math.sqrt(k / (461.5 * T)) * DM.pow(2 / (k + 1), (k + 1) / (2 * (k - 1)))
        : f.Cd * A * p * Math.sqrt(2 * k / ((k - 1) * 461.5 * T) * (DM.pow(r, 2 / k) - DM.pow(r, (k + 1) / k)));
      const dm = md * h < mw ? md * h : mw, Cb = mw * cwat(T) + st.fig.Mm * 460;
      b.s[so + 1] = mw - dm; b.s[so] = T - dm * hfg(T) / Cb;
    },
    struck(b      , part      , f         , G     , off        , H     ) { b.s[off] += holesOf(H); },
  });

  /* the radius from the centre of gravity within which a body's every strike volume lies (m) */
  function reachOf(b      )         {
    let r = 0;
    for (const s of shapesOf(b.af)) { const dx = s.c[0] - b.cgx, dy = s.c[1] - b.cgy, dz = s.c[2] - b.cgz, k = Math.sqrt(dx * dx + dy * dy + dz * dz) + Math.sqrt(s.h[0] * s.h[0] + s.h[1] * s.h[1] + s.h[2] * s.h[2]); if (k > r) r = k; }
    return r;
  }

  /* ---- the body ---------------------------------------------------------------------------------------------------------- */

                               
                 
                                                                                                             
                                                                        
                                                                                                                   
                                    
                                                                                                                        
                                                                                                 
                                                                                                         
                                                                                                                     
                         
                                                                                                                          
                                                                                                          
                                                                                                            
                                                                                                                         
                                                                                                                     
                                                                                                                    
                                                                                                        
                                                                                       
                                                                                      
                                                                                                     
               
                                                                                                                          
                                                                                                                   
                                                                                                  
                                                                                                                       
                                                                                
                                                  
                                                                                                                      
                                                                                                                        
                          
                                                                                                                  
                                                                                                          
                      
                                                                                                               
                       
                                                                                                                              
                   
                                                                                                                         
                                                                                                                           
                                              
                                                                                                                       
                                                                                         
                                                                                                                            
                                                                                         
                                                         
   
  /* Where a body starts: in the battle's terms (x, y, z over the datum; angle, pitch, roll; a speed along the nose, or
     vx, vy, vz), or the books' (n, e, d; psi, theta, phi; vn, ve, vd); and its rates. */
                   
                                                                                                      
                                          
                                                                                                                          
                                       
                  
   
  /* What a body flies in: the battle (its wind, its ground, its datum, its clock), or for a check with no battle, a
     datum's height above sea level, the day's offset from the standard and a flat ground's height over the datum; the
     time at the step's start; the commands (by channel name); and `steady`, the air taken as settled. `air`, the air of
     a place the flight is over (air.ts placeAir: a fight over a place on the atlas, IN THE AIR), read by height above
     sea level and the world's time, in place of the standard day's. */
                                                                                                                                                                             

  const SCRATCH = new Float64Array(9);
  function body(name        , s       )       {
    const af = resolve(name);
    const psi = s.psi != null ? s.psi : psiOf(s.angle || 0);
    const theta = s.theta != null ? s.theta : s.pitch || 0, phi = s.phi != null ? s.phi : s.roll || 0;
    const b       = {
      af, n: s.n != null ? s.n : -(s.y || 0), e: s.e != null ? s.e : s.x || 0, d: s.d != null ? s.d : -(s.z || 0),
      vn: 0, ve: 0, vd: 0, q0: 1, q1: 0, q2: 0, q3: 0, p: s.p || 0, q: s.q || 0, r: s.r || 0,
      m: af.m, Ixx: af.Ixx, Iyy: af.Iyy, Izz: af.Izz, Ixz: af.Ixz, cgx: af.cg[0], cgy: af.cg[1], cgz: af.cg[2], H: 0, t: 0,
      cmd: new Float64Array(NCH), ctl: new Float64Array(NCH), s: new Float64Array(af.nState), ring: new Float64Array(2 * RING), ringN: 0, ringI: 0,
      Fx: 0, Fy: 0, Fz: 0, Mx: 0, My: 0, Mz: 0, nz: 0, tas: 0, alpha: 0, beta: 0, rho: 0, mach: 0, hASL: 0, gN: 0, starterQ: 0, loadQ: 0,
      toe: new Float64Array(2), door: new Float64Array(2), doorN: new Float64Array(2), loads: undefined, gone: undefined, mGone: 0, pf: undefined,
    };
    for (const P of af.parts) for (const e of P.fx) if (e.def.init) e.def.init(b.s, e.off, e.fig, e.prep);
    /* (C1) its seed, and the loads its parts hold counted from birth, as each substep counts them */
    b.seed = s.seed || 0;
    for (let i = 0; i < af.held.length; i++) { const h = af.held[i]; b.m += (h.e.def.mass                               )(b, h.P, h.e.fig, h.e.prep, h.e.off); }
    quat(psi, theta, phi, b);
    if (s.vn != null || s.ve != null || s.vd != null) { b.vn = s.vn || 0; b.ve = s.ve || 0; b.vd = s.vd || 0; }
    else if (s.vx != null || s.vy != null || s.vz != null) { b.vn = -(s.vy || 0); b.ve = s.vx || 0; b.vd = -(s.vz || 0); }
    else { const C = dcm(b, SCRATCH), sp = s.speed || 0; b.vn = C[0] * sp; b.ve = C[3] * sp; b.vd = C[6] * sp; }
    return b;
  }

  /* ---- the step ---------------------------------------------------------------------------------------------------------- */

  const SUB = 120;                     /* substeps a second, unless a type says otherwise (its `sub`) */
  /* spinPasses: the passes at the spin coupling's midpoint (four: each pass is about a hundred times closer than the last
     at an aircraft's rates). One pass is the plain explicit step, kept for the checks to show what it costs. */
  const model = { spinPasses: 4 };
  const C = new Float64Array(9), AS = AIR.at(0), WV = { x: 0, y: 0, z: 0 }, WB     = [0, 0, 0];
  const WR         = { fx: 0, fy: 0, fz: 0, mx: 0, my: 0, mz: 0 }, FA = new Float64Array(5);
  let wSim      = null, wT = 0, wWorld               = null, aglKnown = false, aglNow = Infinity;
  /* The wind at a point of the airframe (m from the centre, body axes), in the body's axes: the point taken to the
     battle's frame, the battle's air there (air.ts), and back. */
  function windBody(rx        , ry        , rz        )     {
    const b = CTX.b;
    const n = b.n + C[0] * rx + C[1] * ry + C[2] * rz, e = b.e + C[3] * rx + C[4] * ry + C[5] * rz, d = b.d + C[6] * rx + C[7] * ry + C[8] * rz;
    AIR.wind(wSim, e, -n, -d, wT, WV);
    const wn = -WV.y, we = WV.x, wd = -WV.z;
    WB[0] = C[0] * wn + C[3] * we + C[6] * wd; WB[1] = C[1] * wn + C[4] * we + C[7] * wd; WB[2] = C[2] * wn + C[5] * we + C[8] * wd;
    return WB;
  }
  /* The centre of gravity's height over the ground (m): a check's flat ground, or the battle's ground under it; Infinity
     where neither is known. Asked only by what needs it, once a reckoning. */
  function aglOf()         {
    if (aglKnown) return aglNow;
    const b = CTX.b, wd = wWorld;
    let g = NaN;
    if (wd && typeof wd.ground === 'number') g = wd.ground;
    else if (wSim && wSim.heightAt && wSim.map) g = AIR.groundAt(wSim, b.e, -b.n);
    aglNow = Number.isFinite(g) ? -b.d - g : Infinity; aglKnown = true;
    return aglNow;
  }
  const CTX      = { b: null       , C, rho: 0, T: 0, a: 0, hASL: 0, u: 0, v: 0, w: 0, still: true, wind: windBody, controls: null, t: 0,
    steady: false, wL: 0, wQS: 0, wG: 0, agl: aglOf };

  /* The body as its effects will see it: its rotation, the air at its centre of gravity, the centre's velocity through
     still air in the body's axes. */
  function look(b      , world              , t        )      {
    dcm(b, C);
    const sim = (world && world.sim) || null;
    const datum = world && world.datum != null ? world.datum : AIR.datumOf(sim);
    const dT = world && world.dT != null ? world.dT : AIR.dTOf(sim);
    const hASL = datum - b.d;
    /* (one air, 7.38: a place's own air, or a battle's, read as everything else in it reads it; else the standard day) */
    if (world && world.air) world.air(hASL, t, AS);
    else if (sim && AIR.airOf && !(world && (world.datum != null || world.dT != null))) AIR.airOf(sim, -b.d, AS);
    else AIR.at(hASL, dT, AS);
    CTX.b = b; CTX.rho = AS.rho; CTX.T = AS.T; CTX.a = AS.a; CTX.hASL = hASL;
    CTX.u = C[0] * b.vn + C[3] * b.ve + C[6] * b.vd;
    CTX.v = C[1] * b.vn + C[4] * b.ve + C[7] * b.vd;
    CTX.w = C[2] * b.vn + C[5] * b.ve + C[8] * b.vd;
    const w = sim && sim.wind;
    CTX.still = !(w && (w.x || w.y));
    wSim = sim; wT = t; wWorld = world; aglKnown = false;
    CTX.controls = b.ctl; CTX.t = t; CTX.steady = !!(world && world.steady);
    return CTX;
  }
  /* The sum of every part's every effect: the force and the moment about the centre of gravity, body axes. */
  function wrench(b      , world               , t         )         {
    const ctx = look(b, world || null, t == null ? b.t : t);
    WR.fx = 0; WR.fy = 0; WR.fz = 0; WR.mx = 0; WR.my = 0; WR.mz = 0; ctx.wL = 0; ctx.wQS = 0; ctx.wG = 0; b.gN = 0;
    const parts = b.af.parts, gone = b.gone, pf = b.pf;
    for (let i = 0; i < parts.length; i++) {
      /* (Breaking point 7.198) a part broken off the airframe makes nothing of the air any more; and each part's own force
         is kept (pf, body axes) where something watches what each carries (strength.ts) */
      if (gone && gone[i]) { if (pf) { pf[3 * i] = 0; pf[3 * i + 1] = 0; pf[3 * i + 2] = 0; } continue; }
      const P = parts[i], E = P.fx;
      if (pf) {
        const fx0 = WR.fx, fy0 = WR.fy, fz0 = WR.fz;
        for (let k = 0; k < E.length; k++) { const e = E[k]; if (e.def.apply) e.def.apply(ctx, P, e.fig, e.prep, WR, e.off); }
        pf[3 * i] = WR.fx - fx0; pf[3 * i + 1] = WR.fy - fy0; pf[3 * i + 2] = WR.fz - fz0;
      } else for (let k = 0; k < E.length; k++) { const e = E[k]; if (e.def.apply) e.def.apply(ctx, P, e.fig, e.prep, WR, e.off); }
    }
    /* (W3.6b) every held load (gas, ballast, water, fuel) weighs where it hangs: its weight is the body's, at the centre of
       gravity, so here only its moment from its part. Water and naphtha burnt from a car aft trim the ship as they go. */
    const H = b.af.held;
    if (H.length) {
      const g = AIR.gEff(ctx.hASL, 0);
      for (let i = 0; i < H.length; i++) {
        const s = H[i];
        if (gone && gone[partIndex(b.af, s.P)]) continue;
        const m = (s.e.def.mass                               )(b, s.P, s.e.fig, s.e.prep, s.e.off);
        if (m > 0) weightAt(WR, C, s.P.at[0] - b.cgx, s.P.at[1] - b.cgy, s.P.at[2] - b.cgz, m * g);
      }
    }
    /* (The proving air 7.197) loads put on it from outside (load(): a hand, a rope, a weight hung on it, the sandbox's
       push), each a force at a point of the airframe for its moment, added as a part's own force is: it pushes, and it
       turns the body by r x F about the centre of gravity */
    const X = b.loads;
    if (X && X.length) {
      const tt = ctx.t;
      for (let i = 0; i < X.length; i++) {
        const a = X[i];
        if (!(tt >= a.t0 && tt < a.t1)) continue;
        let fx = a.f[0], fy = a.f[1], fz = a.f[2];
        if (a.earth) {
          /* (the battle's axes, x east, y south, z up, to the earth's north, east, down, and into the body's) */
          const fn = -fy, fe = fx, fd = -fz;
          fx = C[0] * fn + C[3] * fe + C[6] * fd; fy = C[1] * fn + C[4] * fe + C[7] * fd; fz = C[2] * fn + C[5] * fe + C[8] * fd;
        }
        addAt(WR, a.at[0] - b.cgx, a.at[1] - b.cgy, a.at[2] - b.cgz, fx, fy, fz);
      }
    }
    return WR;
  }
  /* (The proving air 7.197) A load put on a body: f (N) at the point at of the airframe (m, its own axes: forward, right,
     down from its datum, as its parts' places are), in the battle's axes (earth: x east, y south, z up) or the body's,
     from battle time t0 for `secs` seconds. Returns it; take it off early with unload(). */
  function load(b      , at          , f          , t0        , secs        , earth          )      {
    const a = { at: [at[0], at[1], at[2]], f: [f[0], f[1], f[2]], t0, t1: t0 + Math.max(0, secs), earth: !!earth };
    (b.loads || (b.loads = [])).push(a);
    return a;
  }
  function unload(b      , a      )       {
    if (!b.loads) return;
    if (!a) { b.loads.length = 0; return; }
    const i = b.loads.indexOf(a);
    if (i >= 0) b.loads.splice(i, 1);
  }
  /* (Breaking point 7.198) a part's place in its airframe's list */
  const PART_IX = new WeakMap                             ();
  function partIndex(af          , P      )         {
    let m = PART_IX.get(af);
    if (!m) { const mm = new Map              (); af.parts.forEach((q, i) => mm.set(q, i)); PART_IX.set(af, mm); m = mm; }
    const i = m.get(P);
    return i == null ? -1 : i;
  }
  /* (Breaking point 7.198) whether the part of that name has broken off the body (what draws it asks) */
  const PART_NAME = new WeakMap                               ();
  function isGone(b      , name        )          {
    if (!b || !b.gone) return false;
    let m = PART_NAME.get(b.af);
    if (!m) { const mm = new Map                (); b.af.parts.forEach((q, i) => mm.set(q.id, i)); PART_NAME.set(b.af, mm); m = mm; }
    const i = m.get(name);
    return i != null && b.gone[i] === 1;
  }
  /* Parts broken off a body (by index): they make nothing of the air from now on, and their mass (with what they hold)
     leaves it. The rest keeps the momentum it had: its centre of gravity moves to the middle of what is left, where it is
     in the world (and moving as that point of the old body moved), and its inertia is worked out again about it (the
     parallel axes: each part a point mass at its place, its own inertia about itself left out, EST). Returns the mass
     that left. */
  function breakOff(b      , idx          )         {
    const af = b.af, gone = b.gone || (b.gone = new Uint8Array(af.parts.length));
    const m0 = b.m;
    let mx = b.m * b.cgx, my = b.m * b.cgy, mz = b.m * b.cgz, mp = 0, Ixx = b.Ixx, Iyy = b.Iyy, Izz = b.Izz, Ixz = b.Ixz;
    for (const i of idx) {
      if (i < 0 || i >= af.parts.length || gone[i]) continue;
      const P = af.parts[i];
      let m = P.mass || 0;
      for (const s of af.held) if (s.P === P) m += (s.e.def.mass                               )(b, s.P, s.e.fig, s.e.prep, s.e.off);
      gone[i] = 1;
      b.mGone = (b.mGone || 0) + (P.mass || 0);
      if (!(m > 0)) continue;
      /* its share of the inertia about the old centre, and of the first moment */
      const rx = P.at[0] - b.cgx, ry = P.at[1] - b.cgy, rz = P.at[2] - b.cgz;
      Ixx -= m * (ry * ry + rz * rz); Iyy -= m * (rx * rx + rz * rz); Izz -= m * (rx * rx + ry * ry); Ixz -= m * rx * rz;
      mx -= m * P.at[0]; my -= m * P.at[1]; mz -= m * P.at[2]; mp += m;
    }
    if (!(mp > 0)) return 0;
    const m1 = m0 - mp, cx = mx / m1, cy = my / m1, cz = mz / m1, dx = cx - b.cgx, dy = cy - b.cgy, dz = cz - b.cgz;
    /* about the new centre, for the mass that is left */
    Ixx -= m1 * (dy * dy + dz * dz); Iyy -= m1 * (dx * dx + dz * dz); Izz -= m1 * (dx * dx + dy * dy); Ixz -= m1 * dx * dz;
    /* the new centre where it is in the world, moving as that point of the body was */
    const S9 = dcm(b, new Float64Array(9));
    b.n += S9[0] * dx + S9[1] * dy + S9[2] * dz; b.e += S9[3] * dx + S9[4] * dy + S9[5] * dz; b.d += S9[6] * dx + S9[7] * dy + S9[8] * dz;
    const wx = b.q * dz - b.r * dy, wy = b.r * dx - b.p * dz, wz = b.p * dy - b.q * dx;
    b.vn += S9[0] * wx + S9[1] * wy + S9[2] * wz; b.ve += S9[3] * wx + S9[4] * wy + S9[5] * wz; b.vd += S9[6] * wx + S9[7] * wy + S9[8] * wz;
    b.cgx = cx; b.cgy = cy; b.cgz = cz; b.m = m1;
    b.Ixx = Math.max(1, Ixx); b.Iyy = Math.max(1, Iyy); b.Izz = Math.max(1, Izz); b.Ixz = Ixz;
    return mp;
  }
  /* The wing's lift coefficient as the body meets the air now, in settled air (what the record would hold). */
  function wingCL(b      , world               )         {
    const w        = Object.assign({}, world || {}, { steady: true });
    wrench(b, w);
    return CTX.wQS > 0 ? CTX.wL / CTX.wQS : 0;
  }
  function ringClear(b      )       { b.ringN = 0; b.ringI = 0; }
  function ringPush(b      , t        , CL        )       {
    const i = b.ringI; b.ring[2 * i] = t; b.ring[2 * i + 1] = CL; b.ringI = (i + 1) % RING; if (b.ringN < RING) b.ringN++;
  }
  /* Every state carried on by h from what the last reckoning met: the controls, then each part's states in order, and
     the wing's lift written to the record. */
  function carry(b      , h        , t        )       {
    const af = b.af;
    if (!af.ctl) for (let i = 0; i < NCH; i++) { const c = b.cmd[i]; if (c === c) b.ctl[i] = c; }
    const A = af.adv;
    for (let i = 0; i < A.length; i++) { const a = A[i]; (a.e.def.advance                                  )(b, a.P, a.e.fig, a.e.prep, a.e.off, h); }
    if (CTX.wQS > 0) ringPush(b, t, CTX.wL / CTX.wQS);
  }

  /* one turning part's angular momentum about the body's x axis (N m s), NaN while its state is unsettled; and all of
     theirs, an unsettled part counted as none */
  const spinPart = (b      , s                    )         => (s.e.def.spin                               )(b, s.P, s.e.fig, s.e.prep, s.e.off);
  function turningH(b      )         {
    const S = b.af.spun;
    let H = 0;
    for (let i = 0; i < S.length; i++) { const v = spinPart(b, S[i]); if (v === v) H += v; }
    return H;
  }
  const SPIN0           = [];
  /* One substep of h seconds at time t. */
  function substep(b      , world              , h        , t        )       {
    const W = wrench(b, world, t), S = b.af.spun, af = b.af;
    /* (W3.6b) the loads its parts hold now (gas, ballast, water, fuel) on the airframe's own mass, as the reckoning found
       them; and the air it carries with it */
    if (af.held.length) { let mm = af.m - (b.mGone || 0); for (let i = 0; i < af.held.length; i++) { const s = af.held[i]; if (b.gone && b.gone[partIndex(af, s.P)]) continue; mm += (s.e.def.mass                               )(b, s.P, s.e.fig, s.e.prep, s.e.off); } b.m = mm; }
    const fl = af.fluid.length > 0;
    if (fl) {
      FA.fill(0);
      for (let i = 0; i < af.fluid.length; i++) { const s = af.fluid[i]; (s.e.def.fluid                                )(CTX, s.P, s.e.fig, s.e.prep, s.e.off, FA); }
      b.Iyy = af.Iyy + FA[3]; b.Izz = af.Izz + FA[4];
    }
    const m = b.m;
    for (let i = 0; i < S.length; i++) SPIN0[i] = spinPart(b, S[i]);
    carry(b, h, t);
    /* (the turning parts' angular momentum before and after their states moved on: the airframe feels its change the
       other way, as the engine's mounts take its torque while it speeds the propeller up. A part whose state settled in
       this substep, from nothing, is taken as having turned so all along: no kick. A body with no turning parts keeps
       whatever H a check gave it, steady. The gyroscope works with the end's H: the reaction has already moved the
       airframe's rates by the change, so the middle rates' momentum with the end's H is the middle of the whole's, and
       the whole aircraft's angular momentum is kept to the last bits, not to the first order of h) */
    let H0 = b.H, H = b.H;
    if (S.length) {
      H0 = 0; H = 0;
      for (let i = 0; i < S.length; i++) { const v = spinPart(b, S[i]), a = v === v ? v : 0, z = SPIN0[i]; H += a; H0 += z === z ? z : a; }
    }
    const mx = W.mx - (H - H0) / h;
    /* ---- Newton, in the earth's axes: the forces turned out of the body's, and the weight the round Earth leaves */
    const g = AIR.gEff(CTX.hASL, Math.hypot(b.vn, b.ve)), vn0 = b.vn, ve0 = b.ve, vd0 = b.vd;
    if (!fl) {
      b.vn += h * (C[0] * W.fx + C[1] * W.fy + C[2] * W.fz) / m;
      b.ve += h * (C[3] * W.fx + C[4] * W.fy + C[5] * W.fz) / m;
      b.vd += h * ((C[6] * W.fx + C[7] * W.fy + C[8] * W.fz) / m + g);
    } else {
      /* (W3.6b) Kirchhoff's equations for a body in a fluid, in the body's axes: the momentum is the body's, m v, and the
         air's it carries, A v_r (v_r through the air), and their sum turns with the body:
           (m + A) dv/dt = F + m g - omega x (m v + A v_r) - A (omega x w),  w the wind in the body's axes (held steady),
         then the earth's acceleration is C (dv/dt + omega x v). With A nought it is Newton's, as above. An airship's
         air weighs about as much as the ship: pushed sideways it answers at half the rate its mass alone would say.
         (The air's moment, Munk's, is the hull's own effect, with its forebody's flow; here only the inertia.) */
      const u = CTX.u, v = CTX.v, w = CTX.w;
      let wx = 0, wy = 0, wz = 0;
      if (!CTX.still) { const wb = windBody(0, 0, 0); wx = wb[0]; wy = wb[1]; wz = wb[2]; }
      const p = b.p, q = b.q, r = b.r, Px = m * u + FA[0] * (u - wx), Py = m * v + FA[1] * (v - wy), Pz = m * w + FA[2] * (w - wz);
      const ax = (W.fx + m * g * C[6] - (q * Pz - r * Py) - FA[0] * (q * wz - r * wy)) / (m + FA[0]) + (q * w - r * v);
      const ay = (W.fy + m * g * C[7] - (r * Px - p * Pz) - FA[1] * (r * wx - p * wz)) / (m + FA[1]) + (r * u - p * w);
      const az = (W.fz + m * g * C[8] - (p * Py - q * Px) - FA[2] * (p * wy - q * wx)) / (m + FA[2]) + (p * v - q * u);
      b.vn += h * (C[0] * ax + C[1] * ay + C[2] * az);
      b.ve += h * (C[3] * ax + C[4] * ay + C[5] * az);
      b.vd += h * (C[6] * ax + C[7] * ay + C[8] * az);
    }
    /* (and the round Earth's other half: going round it, the lift g_eff leaves comes with a horizontal speed that falls as
       the body climbs, dv_h/dt = -v_up v_h / (R + h); with the lift alone a body climbing fast gained energy from nowhere,
       an X-15 coasting up from its burnout 0.7 % in a minute) */
    const kRE = h * vd0 / (AIR.R_E + CTX.hASL);
    b.vn += kRE * vn0; b.ve += kRE * ve0;
    /* ---- Euler, in the body's axes. First the moments' push on the rates, through the inertia's inverse (the x and z
       axes are tied by Ixz, so roll and yaw share Gamma)... */
    const Ixx = b.Ixx, Iyy = b.Iyy, Izz = b.Izz, Ixz = b.Ixz, Gm = Ixx * Izz - Ixz * Ixz;
    const p0 = b.p + h * (Izz * mx + Ixz * W.mz) / Gm, q0 = b.q + h * W.my / Iyy, r0 = b.r + h * (Ixz * mx + Ixx * W.mz) / Gm;
    /* ...then the body's own spin coupling, the inertial terms and the gyroscope, at the substep's middle rates: each pass
       works them out at the middle of the last pass's answer */
    let p1 = p0, q1 = q0, r1 = r0, pm = p0, qm = q0, rm = r0;
    for (let k = 0; k < model.spinPasses; k++) {
      const gx = -(Izz - Iyy) * qm * rm + Ixz * pm * qm;
      const gy = -(Ixx - Izz) * pm * rm - Ixz * (pm * pm - rm * rm) - H * rm;
      const gz = -(Iyy - Ixx) * pm * qm - Ixz * qm * rm + H * qm;
      p1 = p0 + h * (Izz * gx + Ixz * gz) / Gm; q1 = q0 + h * gy / Iyy; r1 = r0 + h * (Ixz * gx + Ixx * gz) / Gm;
      pm = (p0 + p1) / 2; qm = (q0 + q1) / 2; rm = (r0 + r1) / 2;
    }
    b.p = p1; b.q = q1; b.r = r1;
    /* ---- the attitude turned at the middle rate, the one that turned the spin, so a body left alone keeps its angular
       momentum pointing the same way in the sky; the position moved by the new velocity */
    turn(b, pm, qm, rm, h);
    b.n += h * b.vn; b.e += h * b.ve; b.d += h * b.vd;
    b.t += h; b.H = H;
    b.Fx = W.fx; b.Fy = W.fy; b.Fz = W.fz; b.Mx = W.mx; b.My = W.my; b.Mz = W.mz; b.nz = -W.fz / (m * AIR.G0);
  }
  /* The body held still in a wind tunnel for h seconds: its forces worked out as it meets the air now, and its states
     carried on, the body itself not moved. A check sets the air it meets (its velocity, its rates) between calls. */
  function tunnel(b      , world              , h        )         {
    const t = b.t, W = wrench(b, world, t);
    carry(b, h, t);
    if (b.af.spun.length) b.H = turningH(b);
    b.t = t + h;
    return W;
  }

  /* The airspeed, the angles of the air and the air's figures at the centre of gravity, as they are now. */
  function observe(b      , world              , t        )       {
    const ctx = look(b, world, t);
    let u = ctx.u, v = ctx.v, w = ctx.w;
    if (!ctx.still) { const wb = windBody(0, 0, 0); u -= wb[0]; v -= wb[1]; w -= wb[2]; }
    b.tas = Math.sqrt(u * u + v * v + w * w);
    b.alpha = DM.atan2(w, u); b.beta = DM.atan2(v, Math.sqrt(u * u + w * w));
    b.rho = ctx.rho; b.mach = b.tas / ctx.a; b.hASL = ctx.hASL;
  }

  /* (At the consoles 7.106) What a man at a point of the airframe feels: what an accelerometer there reads, everything
     that pushes him but his weight, the mean over the last step. At the centre of gravity it is its change in velocity
     over the step less the gravity the step used, f = dv/dt - g (level and steady, 1 g up; in a balanced turn banked phi,
     1 / cos phi up through the floor and nothing across it; a gust's lift, a jolt up); at a point r from the centre the
     turning adds alpha x r + w x (w x r) (alpha the rates' change over the step): a man far forward or aft of the wing
     feels the pitching that a man over it does not. In the body's axes, returned forward, right and UP (as chassis.ts
     chassisFelt gives a hull's, so that aboard.ts rides a man in either); r is forward, right and DOWN (the body's axes),
     from the centre of gravity (m). A body not yet stepped: its weight alone. */
  const FC = new Float64Array(9);
  function feltAt(b      , rx        , ry        , rz        , out      )      {
    const o = out || {}, F = b.felt;
    dcm(b, FC);
    let an = 0, ae = 0, ad = -AIR.G0;
    if (F && F.dt > 0) { an = F.an; ae = F.ae; ad = F.ad; }
    /* (NED into the body: the rotation's transpose) */
    let fx = FC[0] * an + FC[3] * ae + FC[6] * ad, fy = FC[1] * an + FC[4] * ae + FC[7] * ad, fz = FC[2] * an + FC[5] * ae + FC[8] * ad;
    if (F && F.dt > 0) {
      const wx = b.p, wy = b.q, wz = b.r, ex = F.ex, ey = F.ey, ez = F.ez;
      fx += ey * rz - ez * ry; fy += ez * rx - ex * rz; fz += ex * ry - ey * rx;
      const cx = wy * rz - wz * ry, cy = wz * rx - wx * rz, cz = wx * ry - wy * rx;
      fx += wy * cz - wz * cy; fy += wz * cx - wx * cz; fz += wx * cy - wy * cx;
    }
    /* (the body's z is down: what pushes him up is minus it) */
    o.fx = fx; o.fy = fy; o.fz = -fz;
    o.f = Math.sqrt(fx * fx + fy * fy + fz * fz); o.g = o.f / AIR.G0;
    o.wx = b.p; o.wy = b.q; o.wz = -b.r; o.t = b.t;
    return o;
  }

  /* One battle step of dt seconds. The count is fixed by the step and the type, never by how long a frame took. The
     world's controls (by channel name) are the commands from now on; one that is not a finite number leaves the last. */
  function step(b      , world              , dt        )       {
    const wc = world && world.controls;
    if (wc) for (const k in CH) { const v = wc[k]; if (typeof v === 'number' && Number.isFinite(v)) b.cmd[CH[k]] = v; }
    /* (the substeps a second are the type's own, 120 unless it says: a small fighter's roll settles in a tenth of a second;
       a battle stepping at 1/60 s gets two, at 1/30 four) */
    const n = Math.max(1, Math.round(dt * (b.af.sub || SUB))), h = dt / n, sim = world && world.sim;
    const t0 = world && world.t != null ? world.t : sim && typeof sim.time === 'number' ? sim.time : b.t;
    /* (At the consoles 7.106) the step's start, for what a man aboard feels over it (feltAt) */
    const vn0 = b.vn, ve0 = b.ve, vd0 = b.vd, p0 = b.p, q0 = b.q, r0 = b.r, g0 = AIR.gEff(b.hASL || 0, Math.hypot(b.vn, b.ve));
    for (let k = 0; k < n; k++) substep(b, world, h, t0 + k * h);
    if (dt > 0) {
      const F = b.felt || (b.felt = { dt: 0, an: 0, ae: 0, ad: 0, ex: 0, ey: 0, ez: 0 });
      F.dt = dt; F.an = (b.vn - vn0) / dt; F.ae = (b.ve - ve0) / dt; F.ad = (b.vd - vd0) / dt - g0;
      F.ex = (b.p - p0) / dt; F.ey = (b.q - q0) / dt; F.ez = (b.r - r0) / dt;
    }
    observe(b, world, t0 + dt);
    return b;
  }

  /* The battle's fields of an aircraft, as flight.ts wingStep writes a jet's: where it is (z over the datum), its velocity
     and speed, its heading, pitch and bank, and the path's dive. */
  function write(b      , p     )      {
    const E = eulerOf(b);
    p.x = b.e; p.y = -b.n; p.z = -b.d;
    p.vx = b.ve; p.vy = -b.vn; p.vz = -b.vd;
    p.speed = Math.hypot(p.vx, p.vy, p.vz);
    p.angle = headingOf(E.psi); p.pitch = E.theta; p.roll = E.phi;
    p.dive = -DM.atan2(p.vz, Math.hypot(p.vx, p.vy));
    return p;
  }

  /* (The 172, piece 2b) What a drawing of a body reads, so that what is drawn is where the flying parts are: a part's
     surface as it stands now, its deflection (rad, trailing edge toward the panel's lower side +) as the surface effect
     works it out from its channel, its gain and its stops (0 for a part with none); and each propeller's turning (rad/s)
     and blade angle at three quarters of its radius (rad), in the order the type lists them. Read only. */
  const SURF = new WeakMap                                  ();
  function deflectionOf(b      , id        )         {
    let M = SURF.get(b.af);
    if (!M) { M = new Map(); SURF.set(b.af, M); }
    let e = M.get(id);
    if (e === undefined) {
      e = null;
      for (const P of b.af.parts) if (P.id === id) for (const x of P.fx) if (x.def.name === 'surface' || (x.def.name === 'drag' && x.fig.open > 0 && x.fig.ch >= 0 && !e)) e = x;
      M.set(id, e);
    }
    if (!e) return 0;
    /* ((Installed 7.167) a drag part that opens on its channel, a cowl flap: its angle at full travel by the channel's share) */
    if (e.def.name === 'drag') { const p = b.ctl[e.fig.ch]; return e.fig.open * (p > 1 ? 1 : p > 0 ? p : 0); }
    const f = e.fig, d = f.gain * b.ctl[f.ch];
    return d > f.dn ? f.dn : d < -f.up ? -f.up : d;
  }
  function propellerOf(b      , k        , out                                           )                                           {
    const o = out || { w: 0, beta: 0, rpm: 0 }, L = propsOf(b.af), p = L[k];
    const w = p ? b.s[p.off] : 0;
    o.w = w > 0 ? w : 0; o.beta = p ? b.s[p.off + 1] : 0; o.rpm = o.w * 30 / PI;
    return o;
  }
  /* (Brought down 7.363) The k-th propeller told to feather (a crew's drill for an engine shut down: the condition lever
     or the fire handle). False for a propeller that cannot. */
  function feather(b      , k        )          {
    const p = propsOf(b.af)[k];
    if (!p || !(p.f.feather > 0)) return false;
    b.s[p.off + 5] = 1;
    return true;
  }

  /* Its energy per kilogram (J/kg): its speed's, and its height's against a gravity that falls with height. */
  function energyOf(b      , datum         )         {
    return 0.5 * (b.vn * b.vn + b.ve * b.ve + b.vd * b.vd) + AIR.potential((datum || 0) - b.d);
  }
  /* (W3.6b) An airship's static lift where it is now: the air its gas puts aside (kg), its mass with everything it holds
     (kg), the difference (light +), the gas's volume (m^3) and the cells' share full. */
  function staticLift(b      , world               )                                                                        {
    wrench(b, world || null, b.t);
    let mm = b.af.m, lift = 0, Vg = 0, Vf = 0;
    for (const s of b.af.held) mm += (s.e.def.mass                               )(b, s.P, s.e.fig, s.e.prep, s.e.off);
    const p = pAir(CTX);
    for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'gas') {
      const f = e.fig, v = Math.min(f.V, b.s[e.off] * f.R * (CTX.T + f.dT) / p);
      Vg += v; Vf += f.V; lift += CTX.rho * v;
    }
    return { lift, mass: mm, net: lift - mm, Vg, full: Vf > 0 ? Vg / Vf : 0 };
  }
  /* (W3.6b) Weighing off, as the ground crew does before the word to let go: water ballast taken on or let go until the
     ship is `heavy` kg heavier than the air it puts aside (0 in equilibrium; a little heavy to sit on its wheel). Its
     first ballast takes the change; it cannot go below empty. */
  function weighOff(b      , world               , heavy         )                                                                        {
    const st = staticLift(b, world);
    for (const P of b.af.parts) for (const e of P.fx) if (e.def.name === 'ballast') {
      const m = b.s[e.off] + st.net + (heavy || 0);
      b.s[e.off] = m > 0 ? m : 0;
      return staticLift(b, world);
    }
    return st;
  }
  /* Its spin: the rotational energy (J) and the angular momentum (N m s, the engines' with it), in the body's axes and
     in the earth's. Left alone, a body keeps both. */
  function spinOf(b      )                               {
    const Lx = b.Ixx * b.p - b.Ixz * b.r + b.H, Ly = b.Iyy * b.q, Lz = b.Izz * b.r - b.Ixz * b.p;
    const E = 0.5 * (b.Ixx * b.p * b.p + b.Iyy * b.q * b.q + b.Izz * b.r * b.r - 2 * b.Ixz * b.p * b.r);
    const M = dcm(b, new Float64Array(9));
    return { E, Lb: [Lx, Ly, Lz], L: [M[0] * Lx + M[1] * Ly + M[2] * Lz, M[3] * Lx + M[4] * Ly + M[5] * Lz, M[6] * Lx + M[7] * Ly + M[8] * Lz] };
  }

  /* The steady glide of an airframe with nothing pushing it (a glider, or any type with its engines stopped), at hASL m
     above sea level: the angle of attack at which its parts' moments about the centre of gravity sum to nothing with no
     rates (found by halving; the moment's zero does not depend on the speed, since every force goes with its square);
     then the path's angle, where the drag is the weight's share along the path (tan gamma = -D / L), and the speed,
     where the lift holds up the rest (L = W cos gamma). In settled air, and over the attached range (from -6 to 14
     degrees: past the stall a second, stalled balance can exist, which is not a glide). */
  function trimGlide(name        , hASL        , dT         )                                                                                    {
    const b = body(name, { psi: 0 }), world        = { datum: hASL, dT: dT || 0, steady: true };
    const set = (alpha        , V        ) => { b.vn = V * DM.cos(alpha); b.ve = 0; b.vd = V * DM.sin(alpha); return wrench(b, world); };
    let lo = -0.1, hi = 0.25;
    const mLo = set(lo, 30).my, mHi = set(hi, 30).my;
    if ((mLo > 0) === (mHi > 0)) return { alpha: NaN, gamma: NaN, V: NaN, theta: NaN, LD: NaN, m: b.m };
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if ((set(mid, 30).my > 0) === (mLo > 0)) lo = mid; else hi = mid; }
    const alpha = (lo + hi) / 2, ca = DM.cos(alpha), sa = DM.sin(alpha);
    let V = 30, gamma = 0, LD = 0;
    for (let i = 0; i < 4; i++) {
      const W = set(alpha, V), L = W.fx * sa - W.fz * ca, D = -(W.fx * ca + W.fz * sa);
      gamma = -DM.atan2(D, L); LD = L / D;
      V *= Math.sqrt(b.m * AIR.gEff(hASL, V * DM.cos(gamma)) * DM.cos(gamma) / L);
    }
    return { alpha, gamma, V, theta: gamma + alpha, LD, m: b.m };
  }
  /* The same glide for an airframe with an elevator: for an elevator setting, the angle of attack where the moments
     balance and the glide it gives; with a speed asked for, the elevator that gives it. `ctl` sets the other channels (a
     flap, the gear, the throttle: with it open the glide is a climb, or level flight where its angle is nought).
     (Finals) Every balance is found at the speed itself. With an engine, its pull, its torque and its slipstream over the
     wing and the tail go with the speed, so a moment balanced at another speed is not this one's: the solver before
     balanced at 30 m/s, and 7.171 found its elevator 1.2 degrees off the 172's own on the downwind and 1.0 on final.
     With a speed asked for: the angle of attack at which the air's forces hold the weight (their sum, the thrust's share
     in it, as long as the weight, its tilt the path's angle), then the elevator whose moment is nothing there, each found
     by halving, and the two taken in turn until neither moves (the elevator's own lift moves the first a little). With
     none: the angle where the moments balance at a speed, then the speed at which that angle holds the weight, in turn
     the same way. The body is pitched as it flies, its nose the path's angle and the angle of attack up: the loads it
     holds (fuel high in the wing, people, bags) hang above and below the centre its moments are taken about, so their
     weight's moment turns with its pitch (the 172's, some 11 N m a degree, 0.2 degree of elevator in a climb). Returns the elevator too, and the lift coefficient on the wing's area. (Tankers aloft) `set` loads the
     body before it is trimmed (its fuel, its hold: the states its parts keep), and its mass is counted again from them;
     `air` is a place's air, as a body's world takes it. */
  function trim(name        , o                                                                                                                   )                                                                                                            {
    const b = body(name, { psi: 0 }), world        = { datum: o.h, dT: o.dT || 0, steady: true, air: o.air };
    if (o.set) { o.set(b); let mm = b.af.m; for (const s of b.af.held) mm += (s.e.def.mass                               )(b, s.P, s.e.fig, s.e.prep, s.e.off); b.m = mm; }
    for (const k in o.ctl || {}) b.ctl[CH[k]] = (o.ctl                          )[k];
    /* (a governed propeller's lever full forward, its rated speed, unless `ctl` sets its channel: a new body's levers
       stand at nought, its lever fully back) */
    for (const P of b.af.parts) for (const e of P.fx) {
      const ch = e.def.name === 'propeller' ? e.fig.govCh : -1;
      if (ch >= 0 && !Object.keys(o.ctl || {}).some((k) => CH[k] === ch)) b.ctl[ch] = 1;
    }
    /* the air's force on it at alpha and V in the path's axes, its lift L and its drag less the thrust D; and its moment,
       pitched for the path's angle as last found (path) */
    let L = 0, D = 0, path = 0;
    const meet = (alpha        , V        ) => {
      quat(0, path + alpha, 0, b);
      b.vn = V * DM.cos(path); b.ve = 0; b.vd = -V * DM.sin(path);
      const W = wrench(b, world), ca = DM.cos(alpha), sa = DM.sin(alpha);
      L = W.fx * sa - W.fz * ca; D = -(W.fx * ca + W.fz * sa);
      return W.my;
    };
    const weight = (V        , gamma        ) => b.m * AIR.gEff(o.h, V * DM.cos(gamma));
    const none = { alpha: NaN, gamma: NaN, V: NaN, theta: NaN, LD: NaN, m: b.m, de: NaN, CL: NaN };
    const result = (alpha        , V        , de        ) => {
      b.ctl[0] = de; meet(alpha, V); path = -DM.atan2(D, L); meet(alpha, V);
      const gamma = -DM.atan2(D, L), q = 0.5 * (o.air ? o.air(o.h, 0, {}) : AIR.at(o.h, o.dT || 0)).rho * V * V;
      return { alpha, gamma, V, theta: gamma + alpha, LD: L / D, m: b.m, de, CL: weight(V, gamma) * DM.cos(gamma) / (q * b.af.S) };
    };
    /* (f's root between lo and hi by halving; NaN where f has one sign at both, no balance in that range) */
    const halve = (f                       , lo        , hi        ) => {
      const up = f(lo) > 0;
      if ((f(hi) > 0) === up) return NaN;
      for (let i = 0; i < 46; i++) { const mid = (lo + hi) / 2; if ((f(mid) > 0) === up) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    };
    /* the speed at which the forces at alpha hold the weight, from V (to its fixed point, so the path's angle returned is
       the speed's own); NaN with no lift there */
    const speedAt = (alpha        , V        ) => {
      for (let i = 0; i < 40; i++) {
        meet(alpha, V);
        if (!(L > 0)) return NaN;
        const g = -DM.atan2(D, L), Vn = V * Math.sqrt(weight(V, g) * DM.cos(g) / L);
        path = g;
        if (Math.abs(Vn - V) <= 1e-12 * V) return Vn;
        V = Vn;
      }
      return V;
    };
    /* with the elevator as set: the angle where the moments balance at a speed, and the speed that angle holds the weight
       at, in turn */
    const free = () => {
      const de = b.ctl[0];
      let alpha = 0, V = o.V || 50;
      for (let pass = 0; pass < 30; pass++) {
        const a = halve((x) => meet(x, V), -0.12, 0.3);
        if (a !== a) return none;
        const V1 = speedAt(a, V);
        if (V1 !== V1) return none;
        const still = Math.abs(V1 - V) <= 1e-10 * V && Math.abs(a - alpha) < 1e-11;
        alpha = a; V = V1;
        if (still) break;
      }
      return result(alpha, V, de);
    };
    /* asked for a speed slower than it can fly: its slowest glide, as the solver before gave it, at the top of the
       attached range with the elevator that balances it there, at the speed that holds the weight; or, where the
       elevator cannot hold it so high, its full travel up and the glide that gives */
    const slowest = () => {
      const top = 0.3;
      let V = o.V || 50, de = b.ctl[0];
      for (let pass = 0; pass < 30; pass++) {
        const V1 = speedAt(top, V);
        if (V1 !== V1) return none;
        const e = halve((x) => { b.ctl[0] = x; return meet(top, V1); }, -0.4, 0.5);
        if (e !== e) { b.ctl[0] = 0.5; return free(); }
        b.ctl[0] = e;
        const still = Math.abs(V1 - V) <= 1e-10 * V && Math.abs(e - de) < 1e-10;
        V = V1; de = e;
        if (still) break;
      }
      return result(top, V, de);
    };
    if (o.V != null) {
      const V = o.V;
      let alpha = 0, de = b.ctl[0];
      for (let pass = 0; pass < 16; pass++) {
        /* (the lift less what the weight asks of it across the path, once the drag holds the weight's share along it:
           none over the attached range is too slow for it, too much at its least too fast) */
        b.ctl[0] = de;
        const need = (x        ) => { meet(x, V); const mg = weight(V, path), r = mg * mg - D * D; return L - Math.sqrt(r > 0 ? r : 0); };
        if (!(need(0.3) > 0)) return slowest();
        const a = halve(need, -0.12, 0.3);
        if (a !== a) return none;
        const e = halve((x) => { b.ctl[0] = x; return meet(a, V); }, -0.4, 0.5);
        /* (an elevator that cannot balance it there: the nearest glide it can, its travel's end, nose down at full up
           being its slowest, nose up at full down its fastest) */
        if (e !== e) { b.ctl[0] = 0.5; const up = meet(a, V) > 0; b.ctl[0] = up ? -0.4 : 0.5; return free(); }
        b.ctl[0] = e; meet(a, V);
        const p1 = -DM.atan2(D, L), still = Math.abs(a - alpha) < 1e-11 && Math.abs(e - de) < 1e-10 && Math.abs(p1 - path) < 1e-11;
        path = p1;
        alpha = a; de = e;
        if (still) break;
      }
      return result(alpha, V, de);
    }
    return free();
  }

  /* ==== THE GLIDER =====================================================================================================

     A sailplane of 15 m span for the checks, near a standard-class one in size (EST throughout): 260 kg of airframe and a
     90 kg pilot, 10.5 m^2 of wing (aspect ratio 21.4) in four panels with 2 degrees of dihedral, a T-tail's tailplane of
     1.0 m^2 4.3 m behind the wing and a fin of 0.9 m^2. The wing's lift slope is Helmbold's for its aspect ratio (5.46 per
     rad), its section cambered (no lift at -4 degrees), e 0.9; its profile drag carries the fuselage's too (C_D0 0.010 on
     each panel). The airframe's own inertia is worked out from where its mass lies (EST): about 150 kg of tapered wing over
     the span for the roll; for the pitch, the tail group (12 kg, 4.3 m behind), the boom (15 kg), the cockpit's shell
     (40 kg ahead). With the pilot's 90 kg 1.3 m ahead of the wing it comes to 590 kg m^2 in pitch, a radius of gyration of
     a fifth of the length, where Roskam's propeller class puts it. The centre of gravity comes to 7 cm (a tenth of the
     chord) behind the wing's quarter chord.
     From W2 (EST): its wing stalls as a thick laminar sailplane section does, gently (C_Lmax 1.35 on each panel, its
     section's 1.5 taken 0.9; a wide round and fall; a negative stall a little over half the positive, as a cambered
     section's is); its tailplane and fin stall as thin symmetrical sections; the tailplane meets the wing's downwash and its
     lag, the fin a little sidewash (DATCOM's for its T-tail, 0.05); the wing feels the ground. The T-tail's tailplane sits
     on the fin's top, so its wake never crosses the fin: no shadow. Its incidence trims it at about 30 m/s at 1 km with
     the elevator neutral, as in W1, now with the downwash taken off the tail's angle; the elevator (0.35 of the
     tailplane's chord, 25 degrees up and 20 down) is for the checks that hold its attitude. */
  const WING = { CLa: 5.46, a0: -4 * DEG, CD0: 0.010, k: 0.0165, A: 21.4 }, DIH = 2 * DEG;
  const GSTALL = { CLmax: 1.35, neg: 0.55, round: 5 * DEG, fall: 10 * DEG, A: 21.4 };
  registerType({
    name: 'glider',
    about: 'a 15 m sailplane for the checks: four wing panels, a tailplane and a fin, stalling, the tail in the wing\'s downwash (EST)',
    mass: 260, span: 15, length: 6.7, cg: [-0.544, 0, 0.148],
    inertia: { Ixx: 1900, Iyy: 360, Izz: 2250, Ixz: 0 },
    parts: [
      /* (each panel beside its mirror, so the two sides' forces cancel to the bit in a straight glide) */
      { id: 'wingL1', kind: 'wing', at: [0, -1.85, -0.065], effects: { panel: Object.assign({ S: 3.2, phi: DIH, c: 0.86 }, WING), stall: GSTALL, ground: { b: 15 } } },
      { id: 'wingR1', kind: 'wing', at: [0, 1.85, -0.065], effects: { panel: Object.assign({ S: 3.2, phi: -DIH, c: 0.86 }, WING), stall: GSTALL, ground: { b: 15 } } },
      { id: 'wingL2', kind: 'wing', at: [0, -5.55, -0.194], effects: { panel: Object.assign({ S: 2.05, phi: DIH, c: 0.55 }, WING), stall: GSTALL, ground: { b: 15 } } },
      { id: 'wingR2', kind: 'wing', at: [0, 5.55, -0.194], effects: { panel: Object.assign({ S: 2.05, phi: -DIH, c: 0.55 }, WING), stall: GSTALL, ground: { b: 15 } } },
      { id: 'tailplane', kind: 'tailplane', at: [-4.3, 0, -0.8], effects: { panel: { S: 1.0, CLa: 4.12, i: -0.2 * DEG, CD0: 0.010, k: 0.075, eta: 0.9, c: 0.45 },
        stall: { CLmax: 1.1, round: 3 * DEG, fall: 4 * DEG, A: 5 }, surface: { cf: 0.35, ch: 0, gain: -1, up: 25 * DEG, dn: 20 * DEG }, downwash: { lt: 4.3, A: 21.4 } } },
      { id: 'fin', kind: 'fin', at: [-4.1, 0, -0.35], effects: { panel: { S: 0.9, CLa: 2.56, phi: 90 * DEG, CD0: 0.010, k: 0.2, eta: 0.9, c: 0.75 },
        stall: { CLmax: 1.1, round: 4 * DEG, fall: 6 * DEG, A: 1.6 }, sidewash: { k: 0.05 } } },
      { id: 'pilot', kind: 'pilot', at: [1.3, 0, 0.35], mass: 90 },
    ],
  });

  /* ==== THE FIGHTER ====================================================================================================

     An unpowered airframe of a single-seat fighter's size and weight from the Second World War (a Spitfire IX's), for the
     checks that want ailerons, an elevator, a rudder and flaps. Its ailerons are the Spitfire's as NACA TR-868 lists them;
     every other figure is an estimate (EST), chosen as such an aircraft's would be and not to meet any check:
       THE WING    11.2 m span, 22.5 m^2 (aspect ratio 5.57), straight-tapered from a 2.83 m root to a 1.19 m tip (mean
                   chord 2.12 m), 6 degrees of dihedral, low on the fuselage (its root 0.35 m below the centre of gravity),
                   its quarter chord 6.3 cm ahead of the centre (the centre at 28 % of the mean chord). Five panels a side,
                   cut where the flaps and the ailerons end. Its sections run from a NACA 2213 at the root to a 2209 at
                   the tip, as the Spitfire's did: no lift at -2 degrees, a section moment of -0.05, C_Lmax from 1.42 at the
                   root to 1.31 at the tip (a 22-series section's 1.58 at 12.5 per cent and 1.46 at 9, taken 0.9), the
                   thick root rounding over across 4 degrees and the thin tip across 2, the negative stall three quarters
                   of the positive. That is a usual fighter's lift, not the Spitfire's: the NACA measured the Spitfire V's
                   power-off C_Lmax at 1.18 and called it considerably lower than normal, the price of its stall warning.
                   2.5 degrees of washout, +2 at the root to -0.5 at the tip, the Spitfire's. Lift slope 4.3 per rad
                   (Helmbold for its aspect ratio, 4.27), e 0.8 (the draft: WW2 fighters measure 0.75 to 0.85), so k
                   0.071; C_D0 0.0075 on the panels.
       SURFACES    Split flaps (a fifth of the chord) on the two inner panels from the fuselage's side out to 0.495 of the
                   semispan, down to 60 degrees; ailerons from there to 0.87, of 0.165 of the chord, 36.9 degrees of
                   travel in all (TR-868's table VI, the Spitfire's normal wing; the travel taken evenly up and down,
                   EST), keeping 0.844 of their strip load by lifting line on this wing (the surfaces above); an
                   elevator of 0.4 of the tailplane's chord over 0.9 of its span, 28 degrees up and 23 down; a
                   rudder of 0.45 of the fin's chord, 28 degrees either way. The controls' lag is a pilot's quick hand (a
                   time constant of 0.03 s, 150 degrees a second) until the stick's own piece; the flaps move 12 degrees a
                   second, the gear in ten seconds.
       THE TAIL    A tailplane of 3.6 m^2 in two halves (aspect ratio 4, slope 3.8 per rad), its quarter chord 5.26 m
                   behind the wing's (a tail volume of 0.40), eta 0.9; a fin of 1.6 m^2 (slope 2.6 per rad, an effective
                   aspect ratio of about 2 with the fuselage and tailplane at its root) 5.5 m behind the centre and 1 m
                   above it (a fin volume of 0.035). Both thin symmetrical sections. The tailplane at the fin's root, its
                   leading edge 0.25 m ahead of the fin's: at a spin's angles its wake reaches the lower fin and rudder.
                   Sidewash 0.088 (DATCOM's 0.724 + 3.06 x 0.0711 / 2 + 0.4 x 0.241 + 0.009 x 5.57 = 0.979, over eta 0.9:
                   S_v / S, the wing root's 0.35 m below the fuselage's axis over its 1.45 m depth, the aspect ratio).
                   The tailplane's incidence sets the elevator near neutral at 100 m/s.
       FUSELAGE    9.1 m long, 1.0 m wide and 1.45 m deep, widest 30 % back from the nose, which stands 3.0 m ahead of the
                   centre; its own drag 0.25 m^2 (its skin's 0.10 by Raymer's build-up with its canopy, radiator and
                   joints about as much again), so the whole airframe's C_D0 comes to about 0.020, the draft's Spitfire IX's.
       GEAR        Two main legs and a tail wheel, 0.39 m^2 of drag together (0.017 of the wing's area), while it is down.
       MASS        3,400 kg. Its roll inertia by Roskam's radius for a single-engined propeller aircraft (Ixx 6,664 kg m^2).
                   Its pitch by the median radius of ten WW2 fighters in the NACA's spin-tunnel tables (nine airplanes'
                   normal loadings from their makers' mass reports, RM L7E15, and one model's own at full scale, RM L8D28
                   table II's model 1, an F8F-1 by its three-view (EST)): 0.350 of its length, Iyy 9,392 kg m^2. Its yaw
                   from those two and the spread of its mass above and below its centre of gravity, 0.355 m (EST, the
                   median of the same ten, whose spreads run from 0.23 to 0.43 m; a whole airplane's figure, which is its
                   own while its parts carry no mass), so Izz = Ixx + Iyy - 2 m zr^2 = 15,199 kg m^2. Roskam's three
                   radii together spread the mass 0.76 m above and below its centre in a fuselage 1.45 m deep, as no
                   aircraft's is, and the identity alone cannot say which radius is out. Against the ten it is his pitch
                   (Iyy / m b^2 0.0260, above all ten's 0.0180 to 0.0237; his yaw radius was near their median), so the
                   pitch is taken from them too, and every radius and NACA's three inertia parameters then lie inside
                   theirs ((Izz - Ixx) / m b^2 +200 x 1e-4, theirs +156 to +220). In a spin it matters: the nose is held
                   up by the inertia's (Izz - Ixx) p r, and Izz - Ixx = Iyy - 2 m zr^2, so the pitch inertia sets how
                   flat it spins. W2.1 was first built on Roskam's pitch with the yaw alone corrected: that airframe is
                   kept below as the mark fighter-roskam-pitch, a baseline (flat at alpha 41 when launched at 3 km, out
                   in 1.8 turns by the rudder alone), where this one spins at alpha 36.5 there and needs the stick
                   forward with the rudder. The principal axis 1 degree below the body's x (Ixz 149 kg m^2). */
  const FWING = { CLa: 4.3, a0: -2 * DEG, CD0: 0.0075, k: 0.0714, A: 5.57, cm0: -0.05 }, FDIH = 6 * DEG, TDIH = DM.tan(FDIH);
  /* the five panels a side, cut at 1.6, 2.77, 3.82 and 4.87 m: [y of the area's centre, area, mean chord, incidence and
     its section's C_Lmax (by the washout's and the thickness's straight runs from root to tip), round, fall (deg)] */
  const FPANELS             = [
    [0.7759, 4.1531, 2.5957, 1.654, 1.421, 4, 8],
    [2.1698, 2.5624, 2.1901, 1.031, 1.388, 3.5, 6.5],
    [3.2806, 1.9583, 1.8651, 0.535, 1.361, 3, 5],
    [4.3277, 1.6354, 1.5576, 0.068, 1.336, 2.5, 4],
    [5.2250, 0.9467, 1.2969, -0.333, 1.314, 2, 3],
  ];
  const fighterParts            = [];
  for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
    const [y, S, c, inc, CLmax, rd, fl] = FPANELS[i];
    const effects                          = {
      panel: Object.assign({ S, c, i: inc * DEG, phi: -side * FDIH }, FWING),
      stall: { CLmax, neg: 0.75, round: rd * DEG, fall: fl * DEG, A: 5.57 },
      ground: { b: 11.2 },
    };
    /* (the inner panel's flap from the fuselage's side at 0.55 m out to its edge at 1.6 m: 0.66 of its span) */
    if (i < 2) effects.surface = { cf: 0.2, sf: i === 0 ? 0.66 : 1, ch: 3, gain: 1, up: 0, dn: 60 * DEG, type: 1, full: 60 * DEG };
    else if (i < 4) effects.surface = { cf: 0.165, ch: 1, gain: side > 0 ? -1 : 1, up: 18.46 * DEG, dn: 18.46 * DEG, anti: 1, ka: 0.844 };
    fighterParts.push({ id: 'wing' + (side < 0 ? 'L' : 'R') + (i + 1), kind: 'wing', at: [0.063, side * y, 0.35 - y * TDIH], effects });
  }
  for (const side of [-1, 1]) fighterParts.push({ id: 'tail' + (side < 0 ? 'L' : 'R'), kind: 'tailplane', at: [-5.2, side * 0.95, -0.25], effects: {
    panel: { S: 1.8, CLa: 3.8, i: -0.5 * DEG, CD0: 0.008, k: 0.0995, eta: 0.9, c: 0.95 },
    stall: { CLmax: 1.2, round: 3 * DEG, fall: 4 * DEG, A: 4 },
    surface: { cf: 0.4, sf: 0.9, ch: 0, gain: -1, up: 28 * DEG, dn: 23 * DEG },
    downwash: { lt: 5.26, A: 5.57 } } });
  fighterParts.push({ id: 'fin', kind: 'fin', at: [-5.45, 0, -1.03], effects: {
    panel: { S: 1.6, CLa: 2.6, phi: 90 * DEG, CD0: 0.008, k: 0.15, eta: 0.9, c: 1.05 },
    stall: { CLmax: 1.2, round: 4 * DEG, fall: 6 * DEG, A: 2 },
    surface: { cf: 0.45, sf: 1, ch: 2, gain: -1, up: 28 * DEG, dn: 28 * DEG },
    sidewash: { k: 0.088 },
    shadow: { hf: 1.55, cv: 1.05, ct: 1.0, dx: 0.25, zt: 0 } } });
  fighterParts.push({ id: 'fuselage', kind: 'fuselage', at: [3.0, 0, 0], effects: { fuselage: { L: 9.1, W: 1.0, H: 1.45, CDA: 0.25 } } });
  fighterParts.push({ id: 'gearL', kind: 'gear', at: [0.3, -1.2, 1.5], effects: { drag: { area: 0.18, ch: 5 } } });
  fighterParts.push({ id: 'gearR', kind: 'gear', at: [0.3, 1.2, 1.5], effects: { drag: { area: 0.18, ch: 5 } } });
  fighterParts.push({ id: 'tailwheel', kind: 'gear', at: [-5.6, 0, 0.6], effects: { drag: { area: 0.03, ch: 5 } } });
  fighterParts.push({ id: 'stick', kind: 'controls', at: [0.8, 0, -0.5], effects: { controls: {
    eLo: -23 * DEG, eHi: 28 * DEG, eTau: 0.03, eRate: 150 * DEG, aLo: -18.46 * DEG, aHi: 18.46 * DEG, aTau: 0.03, aRate: 150 * DEG,
    rLo: -28 * DEG, rHi: 28 * DEG, rTau: 0.03, rRate: 150 * DEG, fLo: 0, fHi: 60 * DEG, fRate: 12 * DEG, sHi: 0, gRate: 0.1, bRate: 1 } } });
  registerType({
    name: 'fighter',
    about: 'an unpowered airframe near a WW2 single-seat fighter, with ailerons, elevator, rudder and split flaps, for the checks (EST)',
    cls: 'prop', radii: [0.25, 0.3499, 0.39], tilt: 1 * DEG, zr: 0.355, mass: 3400, span: 11.2, length: 9.5, cg: [0, 0, 0],
    mac: 2.12, parts: fighterParts,
  });
  /* the baseline: W2.1 as first built, Roskam's pitch radius kept (Iyy 11,077, Izz 16,884 kg m^2; (Izz - Ixx) / m b^2
     +240 x 1e-4, above all ten fighters'), so that what the pitch inertia alone does to the spin can be flown side by side */
  registerMark({ name: 'fighter-roskam-pitch', parent: 'fighter',
    why: 'W2.1 as first built: Roskam\'s pitch radius, 0.38 of its length, with the yaw from the spread',
    changes: [{ op: 'airframe', path: 'radii', to: [0.25, 0.38, 0.39] }] });
  /* A test stand-in near a Spitfire LF IX, for the engines' checks until the roster builds the real type (EST): the
     fighter's airframe (its wing 22.5 m^2 and 11.2 m, the Spitfire's 22.48 and 11.23) at BS 543's 7,450 lb, with a Merlin
     66 (1,720 bhp at 5,750 ft in its low gear and 1,595 at 16,000 ft in its high, +18 lb and 3,000 rpm: the Supermarine
     table of 4 Mar 1943; its aneroid at 14,000 ft climbing and 12,500 descending, A.P. 1565J) and a Rotol four-bladed
     propeller of 10 ft 9 in, geared 0.477, its thrust line through the centre of gravity 3.3 m ahead of it. Its blades
     are TR 640's form (the Rotol's own not in hand), governed at 3,000 rpm between 25 and 60 degrees at 0.75 R (a 35
     degree range), turning at most 10 degrees a second. Its own inertia is worked from TR 640's blade in an aluminium
     alloy of 2,790 kg/m^3, the metal TR 640's blades were (EST: they show bare metal, and TR 640 cites NACA's aluminium
     alloy propellers). That is TR 640's propeller's inertia, not a Spitfire IX's: its Rotol blades were mostly Jablo or
     Hydulignum compressed wood (the Australian War Memorial's C151096; ARC R&M 2357 tested "a Rotol wooden Spitfire
     propeller"), which in this form would have about half (W5 gives the Spitfire its own). It turns clockwise seen from
     the cockpit, as Merlin Spitfires' did, and against the crankshaft: the Merlin's reduction gear is a single offset spur
     pair (airpages.ru's Merlin data: crankshaft left hand, propeller right hand). The engine's turning parts are 8 kg m^2
     as the crankshaft feels them, most of it the supercharger's impellers geared up six to eight times; their angular
     momentum per rad/s of the crankshaft 0.4 kg m^2, the crankshaft and big ends alone. The impellers' own, (8 - 0.4) /
     their gearing, 1.1-1.3 kg m^2 a rad/s (340-410 N m s at 3,000 rpm, 5-6 % of the whole), is left out because its sense
     is not known (open; all EST). The engine's mass stays in the airframe's, where the fighter's radii count it. */
  const HP = 745.69987, FT = 0.3048;
  registerMark({ name: 'spitfire-lf9-test', parent: 'fighter',
    why: 'a test stand-in near a Spitfire LF IX: the fighter at 7,450 lb with a Merlin 66 and a Rotol propeller',
    changes: [{ op: 'airframe', path: 'mass', to: 3379 }, { op: 'add', def: { id: 'merlin', kind: 'engine', at: [3.3, 0, 0], effects: {
      piston: { P1: 1720 * HP, h1: 5750 * FT, P2: 1595 * HP, h2: 16000 * FT, up: 14000 * FT, down: 12500 * FT, pb: (14.696 + 18) * 6894.757, rpm: 3000 },
      propeller: { D: 129 * 0.0254, B: 4, form: 1, gear: 0.477, rpm: 3000, fine: 25 * DEG, coarse: 60 * DEG, rate: 10 * DEG, rhoB: 2790, Ie: 8, He: 0.4, hand: 1, reverse: 1 } } } }] });
  /* (W3.6b) The stand-in on its wheels, to be flown from the ground: the Spitfire's narrow track (5 ft 8.5 in) on two oleo
     legs ahead of the centre of gravity, and a castoring tail wheel; its brakes the Spitfire's, a lever shared out by the
     rudder bar. Its ground angle about 12 degrees, its main wheels 0.85 m ahead of the centre sitting tail down and 0.45
     m flying, the propeller's tip 0.2 m off the ground with the tail up. Each leg's spring takes its share of the weight in
     about 0.1 m of its travel, its damper four-tenths of critical (all EST). */
  const LEG = { L: 0.75, travel: 0.2, k: 146000, c: 11800, mur: 0.02, mub: 0.45, mus: 0.7, rmax: 28 * DEG, ch: 5 };
  registerMark({ name: 'spitfire-lf9-fly', parent: 'spitfire-lf9-test',
    why: 'the stand-in on its wheels and in its own slipstream, to be flown from the ground by hand',
    changes: [
      { op: 'add', def: { id: 'wheelL', kind: 'wheel', at: [0.45, -0.87, 1.2], effects: { wheel: Object.assign({ diff: -1 }, LEG) } } },
      { op: 'add', def: { id: 'wheelR', kind: 'wheel', at: [0.45, 0.87, 1.2], effects: { wheel: Object.assign({ diff: 1 }, LEG) } } },
      { op: 'add', def: { id: 'tailwheelW', kind: 'wheel', at: [-5.65, 0, 0.35], effects: { wheel: { L: 0.3, travel: 0.12, k: 57000, c: 3840, mur: 0.03, mub: 0, mus: 0.6, cast: 1 } } } },
      /* (W3.3c) the slipstream over the fin and the tailplane: in a take-off's stream (0.71 R, 1.16 m round the thrust
         line) the fin's lower 0.9 m of its 1.55 m and the tailplane's inner 0.75 m of each 1.5 m half, more of their
         chord being low and inboard (EST) */
      { op: 'addEffect', part: 'fin', effect: 'slip', figures: { share: 0.65 } },
      { op: 'addEffect', part: 'tailL', effect: 'slip', figures: { share: 0.55 } },
      { op: 'addEffect', part: 'tailR', effect: 'slip', figures: { share: 0.55 } }] });

  /* (C1) The stand-in armed as a Spitfire LF IX with the C wing: two Hispano Mk II 20 mm cannon inboard and four
     Browning .303 Mk II outboard, all on one trigger, harmonised to a spot on the sight line at 250 yards.
       HISPANO   a 130 g shell at 880 m/s (2,880 ft/s; Wikipedia's HS.404 gives 840-880 by barrel), 650 rounds a minute
                 (600-700 given), 120 rounds a gun (EST: the C wing's usual load), a 27 g charge (EST), 0.28 kg a round with
                 its link (EST); every other round a high-explosive incendiary with 10 g of filling, the rest plain (EST);
                 its form factor 1 against G1 (EST: no published coefficient found).
       BROWNING  the Mk VII round: a 174-grain bullet (11.28 g) of 0.311 in at 2,440 ft/s (744 m/s), G1 coefficient 0.467
                 (the figures as published), its cordite 37 grains (2.4 g, EST); 1,150 rounds a minute (the usual figure,
                 not checked here: EST); 350 rounds a gun (EST), 30 g a round with its link (EST); its belt a tracer
                 every fifth, an incendiary every fourth, an armour-piercing every third, the rest ball (EST).
       WHERE     the cannon 2.0 m out and the Brownings 2.75 and 3.3 m out, their boxes over the centre of gravity; the
                 sight line 0.8 m above the thrust line, on the centreline; each gun's scatter 1.5 mrad (all EST). */
  const TDIH9 = DM.tan(6 * DEG), BMK7 = { d: 0.0079, mb: 0.011275, v0: 744, ff: (0.011275 / (0.0079 * 0.0079)) / 703.0696 / 0.467, mp: 0.0024, rate: 1150 / 60, rounds: 350, mr: 0.03, tr: 5, inc: 4, ap: 3, disp: 0.0015, pen: 4, penAP: 12 };
  const HISPANO = { d: 0.020, mb: 0.130, v0: 880, ff: 1, mp: 0.027, rate: 650 / 60, rounds: 120, mr: 0.28, he: 2, heKg: 0.010, disp: 0.0015, pen: 20, penAP: 25 };
  /* (the guns' points at their ammunition boxes in the wing, over the centre of gravity: EST; and the belts' 109 kg taken
     out of the airframe's, since BS 543's 7,450 lb was weighed with them full) */
  const armC           = [{ op: 'airframe', path: 'mass', to: 3379 - (2 * 120 * 0.28 + 4 * 350 * 0.03) }];
  for (const side of [-1, 1]) {
    const nm = side < 0 ? 'L' : 'R';
    armC.push({ op: 'add', def: { id: 'cannon' + nm, kind: 'gun', at: [0, side * 2.0, 0.35 - 2.0 * TDIH9], effects: { gun: Object.assign({ conv: 228.6, sy: 0, sz: -0.8 }, HISPANO) } } });
    for (const y of [2.75, 3.3]) armC.push({ op: 'add', def: { id: 'mg' + nm + (y < 3 ? 1 : 2), kind: 'gun', at: [0, side * y, 0.35 - y * TDIH9], effects: { gun: Object.assign({ conv: 228.6, sy: 0, sz: -0.8 }, BMK7) } } });
  }
  /* (C2a) and where it can be struck, beyond its skins: the Merlin's block behind its propeller; the coolant's header tank
     above the reduction gear; the two radiators under the wings (each with coolant, one with the oil cooler); the oil
     tank under the engine; the two fuel tanks between the engine's bulkhead and the cockpit (48 and 37 gallons); the
     pilot, his seat's back plate stopping what it can from behind (7 mm, EST) and his windscreen's 1.5 in of laminated
     glass what it can from ahead (taken as 12 mm of steel: EST); the elevator's and the rudder's cables
     along the fuselage's floor to the tail, 5 cm targets. Every place and size EST, from the Spitfire's general
     arrangement. */
  const vit = (id        , kind        , c    , l    , more          )         => ({ op: 'add', def: { id, kind: 'vital', at: c, effects: { vital: Object.assign({ kind, shape: 0, x: c[0], y: c[1], z: c[2], lx: l[0], ly: l[1], lz: l[2] }, more || {}) } } });
  armC.push(vit('merlinBlock', VITAL.engine, [1.75, 0, 0.0], [1.5, 0.7, 0.8]), vit('header', VITAL.coolant, [2.9, 0, -0.38], [0.3, 0.5, 0.25]),
    vit('radL', VITAL.radiator, [-0.2, -1.9, 0.75], [0.9, 0.55, 0.3]), vit('radR', VITAL.radiator, [-0.2, 1.9, 0.75], [0.9, 0.55, 0.3]),
    vit('oilTank', VITAL.oil, [2.0, 0, 0.62], [0.7, 0.5, 0.25]), vit('fuelUpper', VITAL.fuel, [0.65, 0, -0.35], [0.75, 0.75, 0.5]),
    vit('fuelLower', VITAL.fuel, [0.65, 0, 0.3], [0.75, 0.8, 0.5], { ss: 1 }), vit('pilot', VITAL.pilot, [-0.55, 0, -0.45], [0.6, 0.5, 0.95], { armour: 7, face: 1 }),
    vit('windscreen', VITAL.structure, [-0.1, 0, -0.78], [0.04, 0.4, 0.34], { armour: 12, face: 2 }),
    vit('cableE', VITAL.cable, [-3.3, -0.12, 0.25], [5.0, 0.05, 0.05], { ch: 0 }), vit('cableR', VITAL.cable, [-3.3, 0.12, 0.25], [5.0, 0.05, 0.05], { ch: 2 }));
  /* (C2b) and what it keeps of its wounds: every panel's and the fuselage's skin, and the Merlin's coolant, oil and heat
     (a Merlin's glycol system about 70 kg, its oil 35: EST); its lower fuel tank seals itself, its upper does not (EST) */
  for (const id of ['wingL1', 'wingL2', 'wingL3', 'wingL4', 'wingL5', 'wingR1', 'wingR2', 'wingR3', 'wingR4', 'wingR5', 'tailL', 'tailR', 'fin'])
    armC.push({ op: 'addEffect', part: id, effect: 'skin', figures: {} });
  armC.push({ op: 'addEffect', part: 'fuselage', effect: 'bodyskin', figures: {} });
  armC.push({ op: 'addEffect', part: 'merlin', effect: 'cooling', figures: {} });
  registerMark({ name: 'spitfire-lf9-guns', parent: 'spitfire-lf9-fly',
    why: 'armed: the C wing, two Hispano Mk II cannon and four Browning .303s, harmonised to a spot at 250 yards', changes: armC });

  /* ---- (W3.6b) a steam airship, a TEST STAND-IN ----------------------------------------------------------------------

     A rigid airship of the age of steam for the checks and for flying by hand, until the Vir's own ships are drawn: every
     figure EST but the engines, which are Maxim's of 1894 (W3.6a), and the laws, which are the books'.
       HULL      120 m long and 20 broad (a fineness of 6, the later rigid ships'), widest 40 % back, tapering to a point:
                 17,990 m^3. Its skin's drag by Schlichting's turbulent plate at its Reynolds number (2e8) on three-quarters
                 of a cylinder's wetted area with Hoerner's form factor for its fineness: 12.8 m^2. The crossflow on it a
                 cylinder's past the drag crisis (0.5).
       GAS       Hydrogen in three cells, 16,200 m^3 (90 % of the hull), 95 % full on the ground: a pressure height of
                 542 m; a manoeuvring valve of 0.1 m^2 at the top of each (a third of a kilogram of hydrogen a second,
                 five of lift, from the largest).
       ENGINES   Two of Maxim's compound engines, each with its own boiler held at 320 lb/in^2 by a pressure-stat, a
                 condenser that gives the water back (the Vir's coal ships keep their ballast so), 700 kg of naphtha;
                 each driving one of Maxim's propellers (17 ft 10 in, two wooden blades) direct at a fixed pitch, turning
                 the two ways. In cars on struts either side, 12 m aft.
       FINS      Four, 75 m^2 each (0.44 of Vol^(2/3) together, the big rigid ships' share), their elevators and rudders
                 three-tenths of the chord, moved by the coxswains' wheels through cables at 10 degrees a second.
       MASS      The ship 10,300 kg; the control car with its crew of eight and their stores 1,140; the engine cars 625
                 each. Water ballast, the gas, the boilers' water and the fuel are carried as they change, weighed off on the
                 ground, each weighing where it hangs: the two tonnes of water and naphtha in the cars 12 m aft are
                 balanced by the ballast bags 8.5 m forward, so she leaves the ground level; as the naphtha burns and the
                 ballast goes she trims, and her crew trims her back. Its inertia about its own centre a thin hull's (all
                 EST).
       GROUND    A bumper wheel under each car. */
  const IN2 = 0.0254 * 0.0254, PSI = 6894.757;
  const MAXIM = { Ahp: 20 * IN2, Alp: 50.26 * IN2, L: 0.3048, n: 1, cut: 0.5, etam: 0.9, pset: 320 * PSI + 101325, mw: 100, Mm: 450, Qmax: 1.0e6, auto: 1,
    tank: 200, Tfeed: 288, cond: 1, Tcond: 333, fuel: 700, LHV: 44e6, etab: 0.7, rpm: 375 };
  const BUMP = { travel: 0.4, k: 20000, c: 14000, mur: 0.05, mub: 0, mus: 0.6, cast: 1 };
  const FIN = { S: 75, CLa: 2.4, CD0: 0.008, k: 0.22, eta: 0.85, c: 13 }, FSTALL = { CLmax: 1.0, round: 4 * DEG, fall: 6 * DEG, A: 1.8 };
  const shipParts            = [
    { id: 'hull', kind: 'fuselage', at: [54, 0, 0], effects: { fuselage: { L: 120, W: 20, H: 20, sm: 0.4, end: 0.05, CDA: 12.8, Cdc: 0.5 }, hull: { L: 120, D: 20, Vol: 17990 } } },
    { id: 'gasF', kind: 'gas', at: [25, 0, 0], effects: { gas: { V: 5000, hc: 18, Av: 0.1 } } },
    { id: 'gasM', kind: 'gas', at: [0, 0, 0], effects: { gas: { V: 6200, hc: 20, Av: 0.1 } } },
    { id: 'gasA', kind: 'gas', at: [-25, 0, 0], effects: { gas: { V: 5000, hc: 15, Av: 0.1 } } },
    { id: 'ballast', kind: 'ballast', at: [8.5, 0, 6], effects: { ballast: { m: 1500, rate: 50 } } },
    { id: 'car', kind: 'gondola', at: [20, 0, 12], mass: 1140, effects: { drag: { area: 4 }, wheel: Object.assign({ L: 2.2 }, BUMP) } },
  ];
  for (const side of [-1, 1]) shipParts.push({ id: side < 0 ? 'engL' : 'engR', kind: 'engine', at: [-12, side * 9, 11], mass: 625, effects: {
    steam: MAXIM, propeller: { D: 5.43, B: 2, form: 1, gear: 1, b75: 22 * DEG, rhoB: 600, hand: side },
    drag: { area: 3 }, wheel: Object.assign({ L: 3.2 }, BUMP) } });
  for (const side of [-1, 1]) shipParts.push({ id: side < 0 ? 'finL' : 'finR', kind: 'tailplane', at: [-52, side * 5.25, 0], effects: {
    panel: Object.assign({}, FIN), stall: FSTALL, surface: { cf: 0.3, sf: 1, ch: 0, gain: -1, up: 25 * DEG, dn: 25 * DEG } } });
  for (const side of [-1, 1]) shipParts.push({ id: side < 0 ? 'finTop' : 'finLow', kind: 'fin', at: [-52, 0, side * 5.25], effects: {
    panel: Object.assign({ phi: 90 * DEG }, FIN), stall: FSTALL, surface: { cf: 0.3, sf: 1, ch: 2, gain: -1, up: 25 * DEG, dn: 25 * DEG } } });
  shipParts.push({ id: 'wheels', kind: 'controls', at: [20, 0, 12], effects: { controls: {
    eLo: -25 * DEG, eHi: 25 * DEG, eTau: 0.3, eRate: 10 * DEG, aLo: 0, aHi: 0, rLo: -25 * DEG, rHi: 25 * DEG, rTau: 0.3, rRate: 10 * DEG,
    fHi: 0, sHi: 0, gHi: 0, bHi: 0, tRate: 0.25, kHi: 0 } } });
  registerType({
    name: 'airship-steam-test',
    about: 'a TEST STAND-IN: a rigid steam airship of fineness 6, hydrogen in three cells, two of Maxim\'s 1894 engines with condensers (EST)',
    cls: 'airship', mass: 10300, span: 20, length: 120, cg: [-0.75, 0, 1], inertia: { Ixx: 6e5, Iyy: 9e6, Izz: 9e6, Ixz: 0 }, mac: 13,
    parts: shipParts,
  });
  /* (C1) The steam ship armed: two machine guns of the age of steam on hand-laid mounts, one in the nose of the control
     car and one on a platform on the hull's back, each with a gunner who lays it (b.aim). Each a Maxim of 1890s pattern
     (EST throughout: the Vir's own guns are the airships session's): a 215-grain round-nosed bullet (13.9 g) of 0.311 in
     at 1,970 ft/s (600 m/s), a G1 coefficient of 0.3 for its blunt nose, a 2 g charge, 600 rounds a minute, belts of 500,
     every tenth a tracer and every fourth an incendiary (the age's phosphorus); the car's gun turns through 150 degrees
     either side of the bow and from 80 down to 20 up; the platform's all round, from 10 down to 85 up. */
  const MAXIMG = { d: 0.0079, mb: 0.0139, v0: 600, ff: (0.0139 / (0.0079 * 0.0079)) / 703.0696 / 0.3, mp: 0.002, rate: 10, rounds: 500, mr: 0.032, tr: 10, inc: 4, disp: 0.003, flex: 1, slew: 1.2 };
  registerMark({ name: 'airship-steam-armed', parent: 'airship-steam-test',
    why: 'armed: two machine guns on hand-laid mounts, in the control car\'s nose and on the hull\'s back',
    changes: [
      { op: 'add', def: { id: 'gunCar', kind: 'gun', at: [27, 0, 12.5], mass: 30, effects: { gun: Object.assign({ azLo: -150 * DEG, azHi: 150 * DEG, elLo: -80 * DEG, elHi: 20 * DEG }, MAXIMG) } } },
      { op: 'add', def: { id: 'gunTop', kind: 'gun', at: [30, 0, -10.5], mass: 30, effects: { gun: Object.assign({ azLo: -PI, azHi: PI, elLo: -10 * DEG, elHi: 85 * DEG }, MAXIMG) } } },
      /* (C2a) where she can be struck, beyond the hull and the fins: each gas cell its bay of the hull, 25 m long, 0.6 m
         in from the outer cover (the strike's shape only: each cell's volume is its gas effect's); the control car's crew;
         each gunner at his gun; each engine car's boiler (EST throughout) */
      ...(['gasF', 'gasM', 'gasA'].map((id, i) => ({ op: 'addEffect', part: id, effect: 'vital', figures: { kind: VITAL.cell, shape: 2, x: 25 - 25 * i, y: 0, z: 0, lx: 25, inset: 0.6 } }))),
      { op: 'addEffect', part: 'car', effect: 'vital', figures: { kind: VITAL.crew, x: 20, y: 0, z: 12.5, lx: 8, ly: 2.2, lz: 2.4 } },
      { op: 'addEffect', part: 'gunCar', effect: 'vital', figures: { kind: VITAL.crew, x: 27.5, y: 0, z: 12.8, lx: 1, ly: 0.8, lz: 1.6 } },
      { op: 'addEffect', part: 'gunTop', effect: 'vital', figures: { kind: VITAL.crew, x: 29.5, y: 0, z: -11.3, lx: 0.8, ly: 0.8, lz: 1.6 } },
      { op: 'addEffect', part: 'engL', effect: 'vital', figures: { kind: VITAL.boiler, x: -11.5, y: -9, z: 11.2, lx: 1.6, ly: 1.2, lz: 1.4 } },
      { op: 'addEffect', part: 'engR', effect: 'vital', figures: { kind: VITAL.boiler, x: -11.5, y: 9, z: 11.2, lx: 1.6, ly: 1.2, lz: 1.4 } },
      /* (C2b) what she keeps of her wounds: the hull's and the fins' skins, each cell's holes and fire, each boiler's */
      { op: 'addEffect', part: 'hull', effect: 'bodyskin', figures: {} },
      ...(['finL', 'finR', 'finTop', 'finLow'].map((id) => ({ op: 'addEffect', part: id, effect: 'skin', figures: {} }))),
      ...(['gasF', 'gasM', 'gasA'].map((id) => ({ op: 'addEffect', part: id, effect: 'cellhit', figures: {} }))),
      { op: 'addEffect', part: 'engL', effect: 'boilerhit', figures: {} }, { op: 'addEffect', part: 'engR', effect: 'boilerhit', figures: {} }] });

  root.CinderWings = { SUB, model, RADII, CH, RING, propChart: (form        , B        , J        , beta        , mtip         ) => propChart(form, B, J, beta, mtip).slice(),
    /* (the shanks' C_T and C_P at J for a propeller whose n D^2 / nu is lam and n D / a is mu: its Reynolds and Mach
       numbers' scales; cd, if given, the bars' drag coefficient held) */
    shankCoef: (form        , B        , J        , lam        , mu        , cd         ) => { const s = shankForces(form, B, 1, 1, 1 / lam, 1 / mu, J, 1, cd); return [s[0], 2 * PI * s[1]]; }, toNED, toBattle, headingOf, psiOf, quat, eulerOf, dcm, turn, axesOf, addAt,
    effect: registerEffect, type: registerType, mark: registerMark, resolve, forget, roskam, separation, mcCormick,
    /* (W3.6a) water and steam at saturation: pressure by temperature and back (Pa, K), latent heat (J/kg), volumes (m^3/kg) */
    water: { psat, tsat, hfg, vg, vf, steamCard: (f         , G     , T        , thr        , pb        , w        ) => steamCard(f, G, T, thr, pb, w).slice() },
    /* (read only: the registries themselves are not handed out) */
    effectOf: (n        ) => EFFECTS.get(n), typeOf: (n        ) => TYPES.get(n), markOf: (n        ) => MARKS.get(n),
    names: () => ({ effects: [...EFFECTS.keys()], types: [...TYPES.keys()], marks: [...MARKS.keys()] }),
    VITAL, NAT, shapesOf, reachOf, strike, engineHealth, holeArea,
    body, look, wrench, wingCL, ringClear, ringPush, substep, tunnel, step, folded, write, feltAt, energyOf, spinOf, trimGlide, trim, lamb, staticLift, weighOff, load, unload, breakOff, partIndex, isGone,
    /* (Touchdown 7.120) a leg's oleo, for every wheel on a leg (flight.ts's helicopters) */
    oleo,
    /* (The 172, piece 2b) a part's surface as it stands, a propeller's turning and blade: what a drawing reads */
    deflectionOf, propellerOf, feather };
  if (typeof module !== 'undefined') module.exports = root.CinderWings;
})(typeof globalThis !== 'undefined' ? globalThis : this);
