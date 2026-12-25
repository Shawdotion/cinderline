/* GENERATED from src/notes.ts by scripts/build-ts.cjs: edit the .ts, then run node scripts/build-ts.cjs. */ /* Notes in the game (6.4.8): what each edition changed, for the player, in the game itself. Browser for the panel; the
   notes are plain data (root.CinderNotes) that a test reads in node.

   Every update adds its entry here, at the top: the edition (as edition.js names it), a short title, the date, a few
   plain lines on what changed and why it matters in play, and where to see it ("try"). test-notes-648.cjs fails when the
   edition on the screen has no entry, so no edition ships without its notes. The long account of each is kept with the
   development notes; this is the part a player reads.

   Where it shows: click the edition tag in the header (v6.4.8 ...) for WHAT'S NEW, a panel at the side that does not stop
   the game; and the first time a new edition is loaded, a small notice in the corner offers its notes (the edition last
   seen is kept in this browser; private windows simply see the notice again). Nothing here touches a battle. */
(function(root){
'use strict';
const NOTES=root.CinderNotes=[
 {edition:'7.426',title:'Out of the corner of his eye',date:'2026-12-24',lines:[
  'A man sees less to the side than he did by day, and more on a dark night. At noon somebody standing still well off to one side is found at about 155 metres. It used to be 300, in any light the same share of what he sees ahead.',
  'That is how an eye works. It is sharp only where it points, and by day sharpness is what finds a man. In the dark the trouble is too little light, and the edge of the eye catches that as well as the middle.',
  'Movement gives you away. Walk, and the corner of an eye has you at about 260 metres by day. Stand still when a head comes round, and it may pass over you.',
  'So a flank is worth more in daylight, for both sides. Watch yours: a post that looks one way needs somebody who looks the other.',
  'In the Stronghold, a man in a lamplit room at night now shows as one. He used to be taken for a man in the dark.',
  'Try it: a daylight skirmish on open ground. Send one section straight in to hold their eyes and take another wide, stopping when they look your way.']},
 {edition:'7.425',title:'Borrowed light',date:'2026-12-24',lines:[
  'A searchlight laid on low cloud lights the ground under it, about as brightly as a half moon. Armies did it on purpose in 1944 and called it artificial moonlight. On a black night your men see six times as far by it, and so does the enemy.',
  'Leaders use it. Whoever has a searchlight and men without goggles may have it swung up: "Get that light on the cloud!" A side that sees better in the dark than the other leaves it alone. Under a clear sky there is nothing for it to shine on, and fog swallows it.',
  'Cars, trucks and motorcycles have real tail and brake lamps. They light the road close behind in red, and they give a vehicle away from a long way off.',
  'A driver who is shot at puts his lamps out, and so does a police car coming quietly. Driving dark has a price now: he goes no faster than he can stop in what he can see. That is flat out by a full moon and about 20 miles an hour under cloud.',
  'Street lamps shine in a wet road, and so does everybody\'s headlamp, a little brighter and longer than before.',
  'Try it: choose night, and under NIGHT SKY "Cloud, no moon". In the SANDBOX tools, under LAMPS, put down a searchlight with "laid" set to "on the cloud". For the road, pick a motorway with traffic. For the street, set WEATHER to rain and leave the power on.']},
 {edition:'7.424',title:'The quarters',date:'2026-12-24',lines:[
  'A new arena floor in four corners. Two have slanted walls and sandbags. The other two have a grid of covers, each a tree or a lit column by an even chance, and every column has a height of its own, from 60 cm to 3 m.',
  'Half of the covers in the grid go down through the floor while the round is fought, and you can hear it. A man behind one has to hear or see it himself. Then he goes flat, runs for another, shoots it out, stays where he is, or freezes.',
  'The trees are the arena\'s own: a plain timber column with an olive\'s crown. To a bullet, a grenade and a man\'s eye each is a tree like any other.',
  'Weapons can lie on the floor of any arena round. You set how many, which kinds, and whether they are loaded. With the magazines lying apart everybody has to look for those too, and thirty rounds for a Kalashnikov are nothing to a man with an M4.',
  'Men find things with their own eyes, remember where they lie, and weigh whether one is worth the walk. Your own man can take them up as well: stand over one, look at it and press E.',
  'On every map, a man behind something comes up over it only as far as his eye and his gun need. Before, he stood right up behind a low wall, and fired into the top of one that was just too high for his gun. What shows of him over it can now be seen, and hit.',
  'Try it: PLAY, THE ARENA. Among the set pieces are The quarters, The scramble (empty hands, and loaded guns on the floor) and Not a round in it (a rifle each, and the magazines somewhere on the floor). The settings are on the same screen.']},
 {edition:'7.423',title:'Shouldered',date:'2026-12-24',lines:[
  'The shoulder straps of plate carriers and soft vests lie on the shoulders. They used to stand up over them like the handles of a bag, about 7 centimetres clear.',
  'Each strap is pulled tight from the front panel to the back one, as the weight of the plates pulls it, and leans outward with the slope of the shoulder.',
  'The radio cable and the headset cable run along the strap, and stay on his neck when he leans to his sights.',
  'Try it: open the free camera close to any soldier in a carrier and look at him from the side.']},
 {edition:'7.422',title:'By their own light',date:'2026-12-24',lines:[
  'Every lamp is now a real one with its own beam: rifle lights, a torch taped to a rifle, hand torches, headlamps with a red lamp beside the white, and the old army torch that hangs on a strap. So are the lamps of cars, trucks, police cars, boats, helicopters and guard posts.',
  'A beam goes as far as the real one would. It grows faint with distance, stops at a wall and comes in through a window. Before, a rifle\'s light was a fan that ended at 20 metres and went through walls.',
  'A lamp gives its owner away. On a black night a rifle light finds you a man at 270 metres, and shows you to anyone within a kilometre and a half to the side, and much farther in front. A red lamp is seen far less.',
  'Men light a lamp when they need it: to clear a dark room, to treat a wound, to walk when they cannot see the ground. Those who know their work put it out under fire, and a good leader calls "Put that light out!"',
  'You can order it too: "lights out", "lights on", or "lights as you need them". Only the men who hear you obey.',
  'Fog, rain and snow show the beam, and throw some of it back at whoever holds the lamp. A wet road goes black under your own headlamps and shines with everybody else\'s.',
  'There is a great searchlight from the last war. It waits on some beaches at night, and a man of its side works it. It finds you, you lie down, and somebody shoots it out.',
  'Try it: choose night in the setup, and under NIGHT SKY "Cloud, no moon". Take a man over with F and press 6 for his light, or hold it to have it only while you press. SHIFT and 6 is his next lamp. In a vehicle 6 is the headlamps, SHIFT and 6 its spotlight. The searchlight is under LAMPS in the SANDBOX tools.']},
 {edition:'7.421',title:'As dark as it is',date:'2026-12-24',lines:[
  'A night is now as dark as its own sky makes it. By a full moon you can run. A half moon is dim, starlight dimmer, and under cloud with no moon you can hardly see your feet. Before, every night was the same dark grey.',
  'It is the same for the men. One finds another at about 190 metres by a full moon, 75 by a half moon, 60 by starlight and 40 under cloud. It used to be 97 on every night.',
  'Goggles matter more, and they are not all alike. A new pair hardly minds the dark. An old pair loses a third of its reach under cloud.',
  'Eyes take time. Come out of a lit room and you see little for some seconds. A lamp or a flash in the face takes the dark away from you again.',
  'On a black night a man without goggles walks, because he cannot see where to put his feet. Snow makes any night lighter.',
  'The infected see no better in the dark than you do. They still hear you and smell you.',
  'Rain no longer glows by itself at night. By day nothing has changed.',
  'Try it: choose night in the setup, then a NIGHT SKY, from "Full moon" to "Cloud, no moon". The panel with the seed on it says which night you have, and holding the pointer on it says how far a man can be seen by it.']},
 {edition:'7.420',title:'Sparks',date:'2026-12-24',lines:[
  'Tracers look like tracers. One round in four of a machine gun\'s belt burns, and the last three in a rifle\'s magazine, so three lights in a row mean he is nearly out. From the side they are faint streaks. From behind the gun they are bright points.',
  'What a round hits decides what flies off. Steel throws white-hot splash and sparks, brick throws dust and chips, wood throws splinters, and earth stands up in a spout. A bigger round throws bigger pieces, so they go further.',
  'Explosions throw sparks, burning crumbs and earth, and their smoke comes up as the fire goes out. The white ball and the hard white ring are gone. At night a grenade\'s white flash is over in a thirtieth of a second, where it used to stand there for a fifth of one.',
  'There is a plasma carbine to try, the TR-1 "Torus". Its bolt is a spindle of hot gas that fades with every metre and comes apart in a flash at about 385 metres. After some seventeen quick shots the gun stops for two seconds to blow its heat out.',
  'One side\'s bolts burn blue and the other\'s red. Metal they hit is melted and thrown off, and the spot goes on glowing for a second or two.',
  'No army carries it. A rifleman, a scout or an engineer can be given one.',
  'Try it: go to the firing range and take the Torus from the table by the counter, then shoot at the steel. Or choose it for a rifleman under Weapon loadout in the sandbox. Everything here looks its best at night.']},
 {edition:'7.418',title:'At his elbow',date:'2026-12-23',lines:[
  'A man who reports an enemy to the leader beside him now says it in two or three seconds: "Contact, twelve o\'clock, 350, infantry." Before, he used call signs, a map grid and "over", as on the radio, and took more than eight.',
  'That kept everybody else waiting. A leader now hears of a machine gun or an anti-tank man about two and a half seconds after it is first reported to him, where it used to take nearly twelve.',
  'Twelve o\'clock is the way the section faces. How much a man says of the place depends on his training: the best add what the enemy is beside, a raw one says "There, machine gun."',
  'A leader further away, or on the radio, still gets the whole report.',
  'Try it: watch a section in the woods with WORDS on, and read what its men say to their leader when the first enemy is seen.']},
 {edition:'7.417',title:'Eyes down with him',date:'2026-12-23',lines:[
  'When you kneel, lie down or get up, your view now moves with the man\'s body. Before, it stood still for a moment and then dropped, so every change looked instant.',
  'How long it takes depends on what is happening. With nothing pressing him he lies down in about four seconds, as a man does who has the time. Under fire he is down in one, and pinned in less.',
  'He leans forward as he kneels, and sinks slowly, then quickly, then slowly, as the man in the recording did.',
  'Press C or Z again half way and he turns round, where before he went on down.',
  'Try it: take a man over with F somewhere quiet and press Z. Then do it with rounds coming in.']},
 {edition:'7.415',title:'Press to talk',date:'2026-12-23',lines:[
  'Most men with a radio now talk through a headset, and those with a switch on the rifle keep both hands on it. Before, every man unclipped a handset and held it to his ear, for every call.',
  'It depends on the army. The Compact and Meridian have the switch on the rifle. The Fifth mostly has it on the chest, which takes a hand while the man talks. The Whistle still unclips a handset, and now it stays at the ear when the man turns his head.',
  'A man with the switch on his rifle walks, aims and fires as he talks. It is not free: while his own words go out he is a quarter of a second slower onto a new target.',
  'He still stops talking when somebody is too close. With a rifle coming up at him he finishes what he is saying from about 60 metres. A man with a hand at his radio needs about 90.',
  'You can see which he has: the microphone at his lips, the cable over his shoulder, the switch on his chest, and the one on the side of his rifle.',
  'Leaders have a hand at the radio for less than half as long as before, and as much gets said.',
  'Try it: fight the Compact against the Whistle with the RADIO on. Follow a section leader on each side with the camera, and watch his left hand when he reports.']},
 {edition:'7.414',title:'To hand',date:'2026-12-23',lines:[
  'The pistol can be drawn again. Key 3 was both his secondary and his ear protection, and the ears always won. Now 3 is the pistol and 5 is his ears, on foot and in a vehicle\'s seat. The number pad works too.',
  'You choose the keys. While you are playing a man press 0, or click INVENTORY by his ammunition: take a thing, then the key for it. Click, drag, or press the number. One kind of grenade can have a key of its own, and your choice is kept.',
  'One mouse button is enough for two hands. With his hands out (1), a button raises one hand and CTRL raises the other. Hold CTRL, or tap it and the hand stays up until you tap it again. It is made for touchpads.',
  'Putting a hand up where nothing loose was lying about could freeze the picture. It no longer does.',
  'Tap CTRL rather than hold it while you walk: CTRL and W together close the tab in most browsers.',
  'Try it: take a man over with F and press 3, then 2. Then press 1, hold the left button on something loose, and tap CTRL.']},
 {edition:'7.413',title:'News',date:'2026-12-23',lines:[
  'Men tell their leader what is new, and not the same thing every few seconds. Five men who saw one enemy used to report him five times over and then begin again: in a minute and a half of battle, more than a thousand calls were asked for that nobody needed.',
  'A man speaks up for an enemy nobody has reported, or for a change that matters: a machine gun or an anti-tank team where there were riflemen, many more of them, one much nearer, one still there after a while, or one who is down.',
  'You hear it in the words: "machine gun", "anti-tank", "four men", "enemy still there", "target down".',
  'He goes by what he has heard. A mate who was out of earshot may tell the leader the same thing again, and so does a raw recruit, who is not sure he was heard.',
  'A leader knows what has been said to him. If the call never got through, he does not know, and the man calls again.',
  'Shouting no longer blocks the radio. More orders and warnings get through, and so leaders have a hand on the set a little longer.',
  'Try it: start any battle with the RADIO on and open COMMS. Then fight the same battle in the arena with recruits, and with elite troops, and count who repeats himself.']},
 {edition:'7.412',title:'In turn',date:'2026-12-22',lines:[
  'Calls on a busy radio net wait their turn. Before, whoever asked next pushed the man already waiting to the back, and by the time his gap came the net had given up on him. Nearly one call in four was lost like that.',
  'So you hear more of what is said: a section leader\'s "Roger, wilco" after his orders, and the second half of those orders, which is where the task is.',
  'An urgent call goes in ahead of a routine one that is waiting, and over nobody. If the man talking is hit, the next one\'s hand goes to his set at once.',
  'A man who shouts to the man beside him is not on the radio, and no longer holds it up.',
  'While he waits a man has both hands on his rifle, and he leaves small jobs, such as filling his pouches, that would make him miss his turn.',
  'It has a price. More calls are said, so leaders have a hand on the set for longer: two fifths more in an ordinary battle.',
  'Try it: start any battle with the sound and the RADIO on, open COMMS and listen to the first half minute. The commander reads his orders, and now somebody answers him.']},
 {edition:'7.411',title:'Openings',date:'2026-12-22',lines:[
  'Every gun you can carry that had a model has been made again: 48 of them. They were boxes and closed rods, so the smoke seemed to come out of a solid end. Now a flash hider has its slots, a brake its ports and a suppressor its hole, and you can look into them.',
  'The flame and the smoke come out of those openings and no others: up and to the sides from an M4, out of both sides of an AK-74, backwards from the .50, and round the front of a revolver\'s cylinder.',
  'Each works at its own speed. An M4 is short and quick, and its dust cover flies open at the first round. A Kalashnikov\'s bolt slams home with the handle on it. A belt comes in half a link at a time, a pistol\'s slide snaps, a Luger\'s knee breaks upwards.',
  'Recoil comes when the metal strikes. A bolt rifle gives it all at the shot. A Kalashnikov is soft at the shot and hard a fortieth of a second later, when its bolt hits the back.',
  'Lasers, lights and grips are clamped to the rails of the gun that has them. A gun with no rail has a torch taped to it.',
  'Hands hold what is there: the finger is on that gun\'s trigger, and the other hand under that gun\'s fore-end. For a pump gun or a G3 his shoulder now goes forward with it.',
  'A man with a launcher and a pack on his back aims it at his target, with his eye at the sight. His pack used to push it as much as 26 degrees to one side.',
  'A few guns have no model of their own yet and look as they did: the Garand, the Mauser, the MG 42, the M60, the Thompson and some others.',
  'Try it: PLAY, THE RANGE. Take up an AK-74 or an M4A1, hold it up with I and turn it about, look into the muzzle, then fire single shots and watch the bolt. In a battle, stop beside a machine gunner with the free camera.']},
 {edition:'7.410',title:'Hands full',date:'2026-12-22',lines:[
  'An order could vanish. If a man\'s hands were busy at the moment he should have answered on the radio, whatever hung on his answer waited for ever, though he gave it a second or two later. Now it waits until he has said it, and goes on.',
  'Orders you send from the operations room reach the section even when the company commander was changing a magazine as you called.',
  'An air controller goes on with his fire mission. Before, if one of our leaders was more than 40 m from him near the target, he asked that man where he was, was told, and never cleared the gunship to fire.',
  'If the call is never made at all, because the net was too busy or the man was hit, it is made again, or somebody else is called.',
  'Try it: the operations room during a battle. Send the same company three orders, some seconds apart, and follow each on the board to WILCO.']},
 {edition:'7.409',title:'Head down',date:'2026-12-22',lines:[
  'A man at a window, a low wall, a heap of rubble or a car used to kneel there with his head over the edge however many rounds came in, because he could see from there. Now he is up to look and shoot, and gets down when rounds are coming in.',
  'It goes by how much of him shows, not by what he is behind. A man who is properly hidden stays as he was, and so does one with nothing lower to get behind.',
  'Training shows. An elite man is flat within a second of the first rounds, an untrained one takes nearly four. While the fire goes on he comes up by turns for a look and a shot, and while he is pinned he stays down.',
  'So fire that hits nobody is worth more: rounds through a window keep the man behind it off his sights while somebody else moves.',
  'A marksman told to hold a window lies flat under it when he is pinned, and goes back to his rifle when the fire eases. Before, his own drill put him straight back up.',
  'Try it: ON THE SAND TABLE, put a marksman in a room with a window and four riflemen 90 m off who come for him. Watch him from inside the room when their fire picks up.']},
 {edition:'7.408',title:'Handset down',date:'2026-12-22',lines:[
  'A man on the radio used to say his piece to the end, whoever walked in on him. Now he weighs the time he has against the words he has left. If the men he can see leave him too little, he lowers the handset and fights, and he makes the call when he has had a clear moment.',
  'What he is saying counts. With two words to go he says them, and a flash message is worth more risk than routine traffic. A man in good cover may talk on with the enemy in view.',
  'Training shows. An elite leader lets go at once, fights, and then reports. An untrained one is seconds late, with the handset still at his ear, and one time in four he has forgotten the call afterwards: what it carried never reaches anybody.',
  'A marksman alone at a window, with four men coming at him over open ground, spent his first 24 seconds on the radio. He now fires after about four.',
  'It has a price. A leader who is fought without a pause reports late or not at all, and his commander knows that much less.',
  'The man you are playing yourself is left to you.',
  'Try it: the arena, The hall, Pillars, 3 against 3, with MIND on Newest for one side and 7.395 for the other. When they meet, watch the hands of the two section leaders.']},
 {edition:'7.407',title:'Already fought',date:'2026-12-22',lines:[
  'Battles fought beforehand, for you to play. A battle of many hundreds costs far more time to fight than it lasts, so these were fought once, slowly, and written down step by step. Nothing is worked out again when you play one: every man, round, wound and word is where it was, at the pace it happened, and you can stand wherever you like in it.',
  'The library (ALREADY FOUGHT, in the top bar) shows each battle moving from above, with its fire and its dead along a line of time. Play one as it comes in, or keep it on this machine: all of it, or only the part you mark, with or without what the men were thinking.',
  'While one plays, the line at the foot of the screen takes you to any moment, back as well as on. Jump to the next thing that happens, skip the quiet, or pick one man and see every round that will reach him.',
  'FOLLOW is a camera that knows what is coming. It is behind the man before he fires, and with the man he hits as the round arrives. At a landing it goes in with the boats.',
  'TAKE OVER stops the recording and hands you the battle from that second: give your orders, or watch it go another way. If it is too much for your machine from there on, FIGHT THE REST AHEAD has another core fight what is left, with the orders you gave, and it opens by itself as soon as it need never wait.',
  'FIGHT IT AHEAD does this for any battle you can set up, while you do something else. Armies can be twice as large as before when they are fought this way.',
  'In every battle: only the men who can be seen are drawn, and when a machine cannot keep up it is the far men who wait, not the picture. A long bombardment no longer stops the picture, and digs craters to the end. Thick smoke costs the graphics card a third of what it did, and a street of houses a quarter less. A village with its street lights on, and a landing, can be fought on a second core.',
  'If pictures still come slowly, one of these battles is drawn with fewer points while it moves, and is whole when you stop it. A laptop with two graphics chips may be giving the game the weaker one. In Windows, look under Settings, System, Display, Graphics, and set your browser to High performance: it can be up to six times as fast.',
  'Try it: ALREADY FOUGHT, choose Three Draws, PLAY, then FOLLOW. Later on, press TAKE OVER.']},
 {edition:'7.406',title:'The sand table',date:'2026-12-22',lines:[
  'A map editor. The battle stands stopped on a table and everything on it can be taken hold of: walls with doors and windows cut in them, whole houses, cover, trees, hills, trenches, rivers, roads, wire, lamps, vehicles and men. What you see on the table is what will be fought. PLAY fights it at once, and the button at the top left brings you back.',
  'Any floor of the arena can be opened on it and changed, and so can any battle the game can make. There are also six ready maps, and open country of any size up to two kilometres a side.',
  'Each side and each group is told what to do: hold, clear a building, take a place, patrol. A group can wait for something first, such as the first shot, and come on later. You choose how the fight is won.',
  'Under Study the table fights your map up to a hundred times while you go on drawing, and shows who wins, how long it takes and where men fall. Any of those rounds can be watched.',
  'In every battle: a sniper given a window to hold stays at it, fallen logs are drawn (they stopped bullets but could not be seen), sandbags are laid bags, rubble is a heap, smoke in a room no longer glows as if the sun were on it, and the ground is no longer lost in haze from high above.',
  'A landing that has lost a craft runs at its proper speed again. The game had been sinking her again thirty times a second, with another hole and two more lines in the log each time.',
  'Try it: the arena, choose the kill house, then ON THE SAND TABLE. Cut a door in the back wall, put two men outside it, and tell them to clear the building at the first shot.']},
 {edition:'7.405',title:'Gunsmoke',date:'2026-12-22',lines:[
  'A gun\'s smoke now belongs to the air. Before, it was three soft dots that stayed in front of the muzzle and swung about with it. Now every round leaves its own smoke, and the wind and the gusts take it from there: it streams out, stretches into wisps, folds, thins to a haze and blows away. In a closed room it stays for minutes.',
  'What is on the muzzle matters. A flash hider lets gas out of its slots, a brake throws it to the sides, an AKM sends it up and to the right, and a suppressor lets it out slowly. The fire comes out of the same openings, and at night it lights the smoke.',
  'Every gun has a barrel that warms as it fires and is slow to cool. A hot one smokes, and the air over it shimmers, more so through a scope. A machine gun\'s barrel is changed when it is really too hot, at about 320 degrees: for an M249 that is two minutes at 200 rounds a minute.',
  'Smoke moves for whatever goes through it: a man\'s body, arms and legs just as you see them, any gun, a blade, a grenade in the air, a blast. It parts round him, comes along after him and is left turning. A smoke grenade\'s cloud does the same for men and vehicles.',
  'The haze of gunfire is there to be looked at: the men in the battle do not see any less because of it.',
  'Try it: take a man over, fire a magazine in a light wind, then swing the rifle through the smoke. Do it again in a closed room, and at night with a machine gun, whose own smoke lights up with every round (it flickers strongly).']},
 {edition:'7.404',title:'Through his teeth',date:'2026-12-22',lines:[
  'Hurt men scream far less often: in the same 28 battles there were 51 screams before and there are 13 now. The scream itself has not changed. It is kept for pain past bearing, such as several bad wounds at once.',
  'In its place a man yelps or grunts as he is hit and groans through his teeth after it, short and low. He grunts again when the dressing is pulled tight on his wound.',
  'The shot that hits a man covers most of what he says at that moment. What you hear is in the lulls: the groans, and men seeing to their wounds.',
  'Try it: Section against section in the arena, with the camera down close to the men. Listen between the shots.']},
 {edition:'7.401',title:'Steps across',date:'2026-12-21',lines:[
  'A man walking or running with his rifle pointed well off to one side of where he is going now steps sideways properly. Before, the recorded steps he was drawn from twisted his hips up to 46 degrees away from his chest and crossed his feet in about a third of the pictures.',
  'The recorded walks and runs only reach so far across: about 38 degrees between his chest and his way. Past that, the stepping that works out each foot takes over, with his hips square to his chest and his feet never crossing. When his way comes back within reach, the recording takes him again.',
  'The change between the two is eased, so his body does not jump: his trunk moves no faster than a man changes how he carries himself, and a foot in the air is put right gently or lands where it was going.',
  'Try it: any battle. Watch a man moving along a wall or a hedge while he covers the open ground beside him, or a runner crossing in front of the enemy with his rifle on them. The free camera from above shows his hips and feet best.']},
 {edition:'7.400',title:'Planted',date:'2026-12-21',lines:[
  'A man who turns where he stands, or turns his body while he walks, no longer skates round on his feet. Before, a foot on the ground swung round with his legs as they turned, so his boots slid over the ground in almost every picture of a turn.',
  'Now a foot stays where it came down. His hip turns his leg over it, and past what a hip allows the foot pivots on its ball, as a soldier\'s does in an about-turn. For a bigger turn he steps round, as quickly as a leg can swing.',
  'Standing still after a turn, he steps until his feet are back under him, lifting each foot rather than sliding it. Pivoting with his feet wide, he comes down a little at the knees.',
  'Try it: any battle. Watch a man turn to face a new threat, or a crouched man moving while he sweeps his rifle across his front. The free camera close in, from above, shows his feet best.']},
 {edition:'7.399',title:'A jog',date:'2026-12-21',lines:[
  'Running men are now drawn from a real recorded jog at the pace a soldier with his kit runs, about 2.7 to 2.9 m/s. Before, the recordings had steady runs only at 3.1 m/s and faster, so a runner was drawn from a faster run slowed down, or from a turn or a start that happened to pass through his speed.',
  'The jog comes from the CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu; the database was created with funding from NSF EIA-0196217): a man setting off to a jog, jogging, and coming to a stand. In a battle, more than two running pictures in five now come from it, played at its own speed.',
  'The jogger carries himself more upright than the faster recorded runners, so men at a jog lean a little less into it, as a jogging man does.',
  'Try it: any battle, a section moving at a run across open ground. The free camera from the side shows the stride best.']},
 {edition:'7.398',title:'Square hips',date:'2026-12-21',lines:[
  'A man who walks one way while he looks or aims another, as a rifleman does moving along a flank with his rifle on it, keeps his hips with his chest and steps the way he is going, across or on the slant. Before, his legs pointed where he went and his hips turned up to 50 degrees against his chest, as if his body were wrung about a post, and his feet skated over the ground.',
  'Crouched men moving sideways along a wall or a hedge step across, one foot past the other without crossing them, and their feet stand still on the ground while the body passes over them.',
  'Men on their feet are mostly drawn from recordings of real people walking. They turn their hips with their chest as far as those recordings have steps for: about a third less twist on the slant, and the same as before when they walk almost sideways. That is for a later edition.',
  'Try it: any battle. Watch a section moving across the enemy\'s front with their rifles toward him, or crouched men working along a wall. The free camera from above and behind shows it best.']},
 {edition:'7.397',title:'Even keel',date:'2026-12-21',lines:[
  'A man with his rifle slung or on his back now lets his arms hang and swing as a man\'s do. Before, one elbow was bent the wrong way, as if broken, and his right hand sat on his hip.',
  'Running men no longer look as if they are leaning back on their heels. The recorded movement had few steady runs as slow as a loaded soldier runs, so a third of all running pictures were taken from the end of a run, a man braking. Now a runner leans into his run as the recorded runners do at his speed, more as he speeds up and less as he slows.',
  'Where a man changes from one recorded movement to the next, his body now eases across no faster than a man moves.',
  'Try it: any battle, a section on the move at a run; and a man with his rifle slung, as a pair carrying a wounded man or a man scrambling up a steep slope have theirs. The free camera from the side shows it best.']},
 {edition:'7.396',title:'Lit red',date:'2026-12-21',lines:[
  'A new button in the top bar, a little soldier, grey until pressed: click it and every one of your men is lit red, seen through walls, houses, rocks, trees, smoke and the ground, so you can see at a glance where each of them is. Click it again for the plain picture.',
  'The red is each man as he stands: his body, his head, his rifle and his kit, kneeling, lying or running as he is. It is the same red by day and by night, in the real light or the flat, and a man a long way off is still a red mark.',
  'Only your own side is lit, and only on your screen: none of your men can see any more than before, and the enemy is never lit.',
  'Try it: in any battle, find the button beside the camera\'s turn and zoom buttons (bottom right), and click it while your sections move through a village or a wood.']},
 {edition:'7.395',title:'On sight',date:'2026-12-21',lines:[
  'Men fight what they see. An armed enemy who is looking their way, firing, coming at them or close now stops a man where he is, and he fires, out to the range he would choose to fight at. Before, a man on his way somewhere walked on with his rifle along his route and held his fire to about 25 m: two men could watch each other from 59 m to 22 m without a shot.',
  'The man with his rifle on you is shot first, before a nearer one looking the other way. And a man with an armed enemy in his sight does not leave the fight to run to a wounded mate: somebody out of the fight goes. His own dressing is still his first job.',
  'A wounded enemy with his hands on his own wounds is not shot. One or two men cover him, the rifle on him, held up or low by how safe each feels, and wait for him to finish; then they call on him to give himself up. He answers as a cornered man does: alone and outnumbered he puts his hands up; with his own men about him he is not asked.',
  'In the arena each side can be given any edition\'s mind, from the MIND row in its box, with each new habit on or off, to see what it is worth. Opened with ?dev, the game also has WHY: a panel that says, man by man, why he is or is not firing. Try it: the arena, Section against section, blue Newest against red Before 7.395.']},
 {edition:'7.393',title:'Over the top',date:'2026-12-18',lines:[
  'Men go over walls, logs, windows and parked cars as people do. Their legs and bodies move as real people recorded stepping up onto boxes and jumping over things (the CMU motion capture library), each recording fitted to what he is crossing: how high and how deep it is, a window\'s sill and head, and the time the battle gives him.',
  'He puts his hands on the top or the sill, his feet stand on the ground and the top where they would, and his legs keep out of what he crosses: before, they went 20 to 50 cm into the wall, the log or the car. Where you see him is where the battle has him, to a few centimetres.',
  'Parked cars are crossed at the height you see: low over the bonnet or the boot, and a climb onto the roof over the cabin. Before, a car was crossed at one height wherever he went over it.',
  'Try it: in a village, take a rifleman over, face a garden wall, a window or the bonnet of a parked car and press L; or bring the free camera low beside a section going over a wall.']},
 {edition:'7.392',title:'Cold steel',date:'2026-12-18',lines:[
  'Knives and swords are drawn as blades now, not silver bars: flat steel with an edge, a back and a point, a fuller, a guard and a grip, each blade its own shape. Bare steel catches the sky and the sun as polished metal does.',
  'A blade goes into a man, or one of the infected, as deep as the fight says it went, and leaves its mark where it went in: a stab a slit as long as the blade is wide where it stopped, a cut as long as it went deep. The steel is wet as far as it went in and dries over a few minutes.',
  'A man bends and goes down on his heels to reach one lying on the ground. And blows now meet a body where it is: falling, lying, getting up or staggering, a blade meets the head, chest or arm where you see them, not where they would be on a man standing.',
  'Try it: the duel yard, a knife each, or a sword against three of the infected. Watch the steel and the wounds up close.']},
 {edition:'7.391',title:'Each hand',date:'2026-12-18',lines:[
  'Each of your man\'s hands is now his own. Press 1 for his hands: each mouse button closes one hand on whatever is in front of it, at the point it touches: a stick or branch anywhere along it, a solid by a corner, an edge, or whole in the palm if it is small. Let go of a button and that hand opens; what it held goes as the hand left it.',
  'With his rifle out, hold V and press the buttons: the rifle comes out of his kit into his own two hands, left on the handguard and right on the grip. Let go of the left and it hangs from his right hand; turn and let go of the right and it is thrown. 2 or 3 puts it back in his kit.',
  'Things weigh what they are made of, and a long branch held near one end droops by its own weight. In first person his arm points where he points. His push wavers a little, less in a skilled man, and he can juggle (for now a trial of his hands, not an order you give): three things any man keeps up, four or five only the most skilled.',
  'Try it: the sandbox\'s things include the Platonic and Kepler solids, sticks and branches of any size. Pick up a cube in one hand and an icosahedron in the other, or swing a heavy branch: a blow lands as the battle\'s own blow by its weight and speed.']},
 {edition:'7.390',title:'Nobody at the wheel',date:'2026-12-17',lines:[
  'On a large map the picture no longer stops every three seconds: for half a second in a big battle, about a tenth of one with a few sections. The base\'s parked vehicles, nobody aboard any of them, were each working out a way back to the start line at every look, all in the same moment, though none of them could move an inch.',
  'Now a vehicle that cannot move, with nobody able aboard, makes no plan until a crew is in it. One with a crew still plans as it did: where its men watch and when they hold their fire. Every man and vehicle does what he did before, to the last detail.',
  'Try it: any battle with the base\'s vehicle park on a map a kilometre across. With 900 men there, the slowest moments went from about 460 thousandths of a second to under 100.']},
 {edition:'7.389',title:'Laid as read',date:'2026-12-17',lines:[
  'Men walking on the recorded walk find their next frame a little sooner. The frames a search looks at together now sit together in memory, so the computer brings them in at once rather than one at a time from all over the recording.',
  'Nothing you see changes: every man takes the same frame as before, to the last bit. With 80 men walking, a search takes about 28 millionths of a second where it took 33, and the slowest frames of the walk are about a tenth quicker.',
  'Try it: any battle with men on the move. The saving is largest when the computer is busy with other work.']},
 {edition:'7.388',title:'Quick word',date:'2026-12-17',lines:[
  'Orders no longer need typing in a fight. Tap the middle mouse button for the one order that fits what you look at: ground, a wood, a house, a door, the enemy, a wagon, your own men. Flick it for one of eight, the same way round everywhere (up goes to it, up-right fires on it, down halts, down-left takes cover). Hold it to see the eight in words. Add 1, 2 or 3 for a fire team or the gunner.',
  'Every quick order is a sentence, said aloud and heard as before. "Move there" is a place only to the men who see you point: the arm goes out, and the men who heard it but did not see turn to look. Lie down in long grass and nobody sees your arm; they ask "Where?". Say a range ("sixty, right") and the words carry it alone. CAPS LOCK gives it by hand, without a word.',
  '"Through the trees" closes the section to what its men can see in that wood: staggered file, or single file where a man is lost from sight within 15 m (at night, mostly). "Through the houses" goes in two files, each along a wall. "Clear the houses to there" clears every house on the way, one after another, coming out to the next door each time.',
  'Try it: take a section commander in a village or a wood and give your orders by the middle button alone.']},
 {edition:'7.387',title:'Flesh and bone',date:'2026-12-17',lines:[
  'Men and the infected now have solid bodies in a fight. Taken down, a man no longer drops flat in an instant: he goes over, lands and lies where his body comes to rest. He gets up as a man does, onto his hands, then a foot, then his legs, as quickly as his strength, his grip and what he carries allow.',
  'On the ground he fights from where he lies. He covers his face, keeps an attacker off with his feet or his arms, takes hold of a wrist, strikes short, kicks, heaves it off with his hips, or drags himself clear. A hold is two bodies in contact, only as strong as the hand or jaw that makes it, and it slides open when he pulls harder than it can keep.',
  'The infected bite only where their mouths reach. A round in the head no longer ends one by itself: it has to reach the hindbrain, cut the cord or burst the skull. A rifle round in the head now puts one down about one time in five, a pistol round about one in twenty.',
  'Try it: survival at close quarters, or a duel with a sword against three walkers. Getting up is still slower than a fit man\'s quickest.']},
 {edition:'7.386',title:'Marching order',date:'2026-12-17',lines:[
  'Every man used to carry the same small pack, whatever the battle. Now he carries what his side\'s order is for the battle it is: holding ground, men fight from their big packs set down at their posts; an ambush goes light; men dropped from the air carry a full bergen of some 23 kg; everyone else a daysack of about 8 kg.',
  'He carries it as a man does. He leans forward at the hips until the weight on him balances about them: hardly at all with nothing on his back, some 6 degrees under a daysack, 13 to 17 under a bergen. When a section bumps the enemy its commander shouts "DROP PACKS!" and they go down where the men stand.',
  'In the cold, every man\'s body heat is now followed ashore. He is dressed at the start for the air and his work: a man sitting at his post wears his warm layer, a man marching under a bergen keeps it in his pack. At a long quiet halt the cold ones put it on, half the section at a time while the rest watch, and look the thicker for it.',
  'Try it: the hamlet in winter, where the defenders sit by their bergens in their warm layers; or halt a section in the open in the cold and watch it change in turns after three minutes. Men dropped from the air land in marching order.']},
 {edition:'7.385',title:'Least first',date:'2026-12-17',lines:[
  'The recorded walk finds its next step in half the time. Each man walking with it looks, every tenth of a second, for the frame of the recording nearest what he is doing; that look now takes some 22 millionths of a second instead of 47, and it finds the very same frame as before, to the last digit, so every man takes exactly the steps he took.',
  'How: the recording\'s frames are kept grouped by how a man is moving rather than by the order they were filmed in, the groups nearest what he is doing are looked through first, and once the nearest group left is further off than the best frame found, the look stops.',
  'Try it: nothing on the screen changes, by design. Order a large body of men to walk and run; the recorded walk costs less of each frame than it did.']},
 {edition:'7.383',title:'Hung',date:'2026-12-17',lines:[
  'What hangs on a man now hangs. His pack rides on its straps as a weight rides on a spring: the heavier it is the lower it settles, a centimetre and a half for a medic\'s 12 kg, and as he runs it rises and falls behind him a beat late, about 4 cm either way. At a walk it barely stirs.',
  'A bush hat hanging on its cord at his back lifts and shifts as he runs, and its cloth grips his back, so it stays there instead of rocking from shoulder to shoulder. A helmet hanging by its strap at the back of his neck moves the same way.',
  'A man found lying still already has his hanging hat or helmet where it would have fallen. Paused, everything holds where it was; slowed down, it moves as slowly.',
  'Try it: order a section to run and follow the medic from behind with the free camera; or watch a sniper whose bush hat has fallen back on its cord as he dashes between cover.']},
 {edition:'7.382',title:'Clean fit',date:'2026-12-15',lines:[
  'A pilot\'s flight kit fits his Toy Nose. A jet pilot\'s oxygen mask now closes over the snout as a real one closes over a nose, and his visor comes down to the top of the mask. Before, the snout stuck out through the lowered visor and sat on top of the mask.',
  'A helicopter crewman\'s visor stops just above his snout, and his boom microphone sits under it, where a mouth would be.',
  'Men walking, stopping and turning no longer throw a knee or a foot out of place for a moment. The worst jump of a joint in a sixtieth of a second fell from 17.5 cm to under 11 cm, and a man stopping in a fast turn no longer flicks his knee across.',
  'A man who stands still for a while stays exactly where his feet are. Before, he could shuffle a foot half a metre in an instant when the drawing handed him back to its old standing pose.',
  'Try it: watch a section walk, halt and turn about from close with the free camera; or take the panel camera of a jet pilot on an air strike, visor down and up.']},
 {edition:'7.381',title:'Hats on',date:'2026-12-15',lines:[
  'Caps, knitted caps, scarves and bush hats now sit on a man\'s head the way his helmet does, held by how tightly they grip. A cap barely grips: when a man pitches on his face at a run it flies off and lands a little ahead of him. A knitted cap pulled down over his ears only twists.',
  'A man who drops where he stands lies with his head turned inside his cap, because the ground holds the cap while his head rolls. A scarf knotted round his head turns with him.',
  'A bush hat worn on its cord round the neck falls back and hangs between his shoulders. Tied under the chin it stays on, askew. Worn loose it comes off.',
  'Snipers wear the bush hat their army actually gives them, with no helmet underneath: about half in the drilled armies, most of the Whistle\'s, few of Meridian\'s. The rest wear their helmets, and that is how they are drawn. Before, every sniper was drawn in a bush hat even when he had a helmet on.',
  'Try it: fight the Whistle, close in on its fallen with the free camera, and look for caps lying in the grass ahead of the men who fell running.']},
 {edition:'7.380',title:'Word of command',date:'2026-12-15',lines:[
  'The CONTROL switch at the top says whose men you command: WATCH (both sides fight under their own commanders), BLUE, RED or BOTH. SHIFT P steps through them, and a line across the top says what changed.',
  'In a man\'s body, his orders are said out loud. Press ENTER (or `) and type the order as you would say it: who it is for, what, where, how and when, in any order. "A team, rapid fire on that hedge, on my shot." "Lemaître, watch our left." "Spread to eight metres, single file, move to that wall."',
  'As you type, the line shows what it understood and the words he will say; ENTER says it. "That" and "there" are where you were looking. TAB finishes a word, UP brings back what you said before. T, Y, U, J, K and N still say the commonest at once.',
  'Hold fire, fire at will, get down and keep low are each man\'s own orders, kept until he is told otherwise. Say an order "on my word" and the men who heard it wait, ready, until they hear you say "go"; "on my shot", and they wait for the crack of your rifle.',
  'Only the men who hear him act. He says it as loud as it needs to carry, shouts under fire, and a man too far off for his voice gets it on his own radio once the words are said. The line at the top tells you how many heard, and the marks over his men show which.',
  'In a body you hear the radio his own sets pick up, in both ears, and none of the other side\'s.',
  'E beside one of your vehicles takes him in by his own door to his seat, and you look out from there. From the seat your orders go to the cab: "driver, take us there", "stop here", "everybody out". E again and he climbs out, still yours.',
  'Try it: start a battle, set CONTROL to BLUE, step into a section leader (F on him), look at a building, press ENTER and type "stack on that door", then walk to the Mule and press E.']},
 {edition:'7.379',title:'On his head',date:'2026-12-15',lines:[
  'A helmet sits on a man\'s head now, held there by its strap as he wears it. The Compact, Meridian and the other drilled armies do the strap up; about half the Whistle\'s fighters wear it loose or leave it undone.',
  'When a man goes down, his helmet goes where his fall takes it. Done up, it shifts a few degrees. Worn loose, it ends up twenty degrees askew or pushed over his eyes. Undone, it comes off and lies on the ground near him. A two-point strap lets it roll off the back of his head and hang at his throat.',
  'A round that strikes the shell, or the wind of a blast, moves it the same way. A brim pushed down over his eyes cuts what he sees until he pushes it back up. If his helmet is on the ground within his reach and nothing presses him, he picks it up and puts it on again.',
  'A round meets the helmet where it sits now, so a helmet tipped back leaves his brow open. A helmet off his head protects nothing, and nor does one hanging at his throat.',
  'Try it: Sandbox, place a few of the Whistle\'s riflemen running across open ground and a machine gun to stop them, then bring the free camera close to the fallen. A row of the Compact\'s men keeps its helmets on.']},
 {edition:'7.378',title:'Close heads for less',date:'2026-12-15',lines:[
  'Men seen close cost less to draw. A helmeted head a few metres from the camera is about three thousand triangles, and every corner of every one was worked out afresh each frame, though most corners are the same point shared by the five or six triangles round it. Each point is now worked out once, and the triangles are drawn from a list of the points they use.',
  'Nothing on the screen changes: the same triangles, in the same order, from the same numbers. A head close now takes about a quarter of the time it did to place, and a head in the finer \'human\' style about a fifth.',
  'Try it: Sandbox, place a section and bring the free camera in among them, or watch a pilot\'s face in his panel camera. The more men close to you, the more it saves.']},
 {edition:'7.375',title:'One gun',date:'2026-12-15',lines:[
  'A gun is one gun now. Close up, the gun in any man\'s hands is the modelled gun you see in your own: its sights, feed cover, magazine and working parts, moving as it fires. Before, another man\'s gun was a few rods, and a machine gunner\'s sight was a bar floating over it.',
  'Nothing on a gun hangs in the air any more. The M249\'s rear sight stood 15 mm clear of its gun, the PKM\'s 11 mm, and 36 such loose pieces across the 49 guns are joined. The sights of the guns on vehicles are seated too.',
  'Belts move. A belt is its rounds, counted: each round fired draws it one link across, a tracer every few rounds, and on the PKM and the RPD the empty belt hangs out of the far side. A vehicle\'s .50, its M240 and its grenade launcher step their belts with their fire as well.',
  'Pistols are modelled as the rifles are: slide, barrel, ejection port, hammer, trigger, grips. A shot is the whole cycle: the slide runs back, the barrel tilts to unlock, the case leaves by the port, the next round comes up, the trigger is let out to its reset, and the slide stays back on the last round.',
  'A pistol kicks as its cartridge and its holder make it. A .22 hardly lifts; a 9 mm climbs about five degrees in average hands and half that in practised ones; a .357 half as much again. Seen from outside, every pistol used to climb the same twelve degrees.',
  'Guns have a finish. Dark metal gives back the sky and the sun, most along its edges, which is what shows the shape of a black gun in daylight. A scope\'s tube is round, not twelve flats.',
  'Try it: Sandbox, place a machine gunner, take him over and fire, then press 1 for his pistol. Leave him and bring the free camera close beside his gun while he shoots. For a mounted gun, place a Mule or a Jackal with the other side in sight.']},
 {edition:'7.374',title:'Two wheels round',date:'2026-12-15',lines:[
  'The sportbike and the trail bike race on the circuit now, each ridden by the battle\'s own rider from untrained to elite, and none of them falls in two laps alone. Before, every one of them went down at the first corner.',
  'A rider leans into a bend as his bike lets him and keeps his lean as the bend asks. Through a slow hairpin his path is his lean, and the lean comes late, so he keeps a metre from the edge where a driver keeps forty centimetres.',
  'Every driver now slows for a crest. Over the top the road holds a car down with less than its weight, so its tyres have less grip; a crest with no bend is taken no faster than the car would leave the road.',
  'A new course: Cinder Fell, a rally stage in the hills. It has gravel along the valley, a climb in four hairpins, an earth track over the col at about 100 m and a descent in two more hairpins.',
  'Cars run one at a time, a minute apart, each timed from his own start. Nothing is fenced: off the road is the hillside. Its roads are drawn as what the wheels feel, grey gravel and brown earth, with no kerbs or white lines.',
  'Four days to race on: dry; rain; snow, packed on every road and deep off it; and mud, the thaw in the rain, when the hillside is wet clay with a third of a dry road\'s grip.',
  'Try it: PLAY, The circuit, then Cinder Fell, a stage and A rally on Cinder Fell, with a day under THE DAY. For the bikes: Motorcycles against the clock, riders sent off thirty seconds apart. They are not in the fast field or on the stage yet: in company they still come off at the hairpin, and the trail bike on the stage\'s gravel hairpins.']},
 {edition:'7.373',title:'At a word',date:'2026-12-15',lines:[
  'The field tools (the ` key, or the SANDBOX button, in any battle) send men by air. Say "12 paratroopers for A dropping at the centre from the west" to the line, or pick a tool under BY AIR and click the map: the side\'s own transport runs in, the green light comes on and the stick goes out.',
  'Five ways out of an aircraft: a stick on static lines, free fall, a high opening, a vehicle on its platform with its crew after it, and a supply drop. A sixth tool lets men go over the spot by hand, with no aircraft. Say a height ("from 1500 m") or leave it to the way\'s own.',
  'Before Enter the line says what the battle would do: how many aircraft, how high, how long to the green light and how long the stick is. The run, the drop zone and a mark for each man are drawn on the ground. Men dropped with an order ("then attacking the enemy") take it once the last of their section is out of his harness.',
  'The wind is set by word or in the panel: "wind 8 from the north", "wind calm". A drop is planned against it. In 8 m/s the aircraft lets the stick go some 240 m upwind of the marks, and the men drift back onto them.',
  'Fire missions by hand: "fire mortars on here", "fire guns for B on the centre danger close", "illuminate the centre", or the FIRE SUPPORT tools. Each is the side\'s own call for fire, with its observer and its time of flight, and it is refused for the battle\'s own reasons: its own men too near, a mission already running, ground already lit.',
  'The panel also has vehicles, whole sections, loose things (sandbags, crates, drums), the other three kinds of the infected, headings that fold and an UNDO button. It can be dragged, and in the Sandbox Lab it no longer opens underneath the Lab\'s own panel.',
  'Mended: a side\'s own airborne section was written off as destroyed while still in its aircraft, so its men came down with no leader and no orders. It now lands as a section and takes its part in the company\'s plan.',
  'Try it: in any battle press `, click the map, and type "8 paratroopers for A dropping here"; or open BY AIR in the panel, pick the stick and click where the men should land.']},
 {edition:'7.372',title:'In step',date:'2026-12-15',lines:[
  'Men walk and run as men do. Their legs and bodies are drawn from motion capture of two real men walking and running (80 takes: setting off, stopping, turning, walking backwards, side steps), the recorded moment for each picture chosen to fit what the battle has him doing: his speed, the way ahead, his gait.',
  'Each foot comes down when the battle\'s own footfall does, within a few hundredths of a second, and the sound of his steps is the battle\'s footfall. Before, the drawn stride ran on a clock of its own, about a seventh of a second off.',
  'A man the battle walks is drawn walking, one it runs running, and one it stops comes to rest on both feet, standing as the recorded man stands. A man stopped mid-stride used to stand on one leg.',
  'Try it: Sandbox, place a rifleman, take him over and walk, run, turn and stop; or bring the free camera low beside a section on the move.'
 ]},
 {edition:'7.371',title:'Watch on wheels',date:'2026-12-14',lines:[
  'In Play, open In the Air and choose Air defence · The drop for a skirmish with ten paratroopers and two mobile sections. The observer record is at the top of Sandbox Field Tools.',
  'Rook arrives in a Jackal with a two-person gun team. Bell brings a four-person party in a Mule, including a soldier with shoulder missiles. The parties get out and work on foot. Each vehicle keeps its own crew.',
  'Both sides can place either section in the Sandbox Lab or through Field Tools. Look for one ochre bar on a Rook and two on a Bell.',
  'The race record shows who made it out of the vehicles, how many missiles and flares went up, and who finished. A lost vehicle can still have its whole party on foot.',
  'Open Play, then In the Air and Air defence · Watch on wheels. Press C to visit each ground team and return to the air. N follows the next helicopter. Escape leaves the camera.']},
 {edition:'7.370',title:'In his hands',date:'2026-12-14',lines:[
  "A jet pilot's window has a second camera: HANDS looks down from his eyes at his gloved hands on the stick and the throttle, with his cockpit in front of him: its displays, its attitude indicator, its keypad and the HUD.",
  "Every move of his hands is the flight's. The stick goes back and forth with the load he pulls and sideways with the roll; the throttle goes with the engines. The lines at the top say what each hand is doing.",
  "On a run he is cleared for, his right thumb rests on the red weapon release and presses it as the first bomb goes, until both have gone; on a dry pass it stays off. While he speaks on the radio his left thumb holds the microphone switch, and when flares go it presses the dispenser switch.",
  "The fingers close round each grip as real fingers do: each bone of a finger lies round the grip, so each joint bends by the grip's thickness.",
  "His visor is dark glass, not a painted surface, so it no longer shows two tones where the sun's shadow crosses it. The visor and the canopy round him give back the cockpit faintly, as glass does: the displays and the canopy frame in his visor, his own shape in the canopy, plainest at night.",
  "A canopy thrown off in an ejection keeps its frame, and the man under his parachute wears his torso harness, the risers clipped to it at his shoulders.",
  "The camera on the panel sits on the glareshield beside the HUD now, so it no longer looks back through the HUD's glass, and the HUD's symbols show only from where his eye is.",
  'Try it: call an air strike, open the sight window on the jet, press FACE, then HANDS.']},
 {edition:'7.369',title:'Race day',date:'2026-12-14',lines:[
  "Circuit races start properly now: the whole field on a grid, five red lights coming on a second apart, then out together after a pause nobody can guess. Every driver reacts in his own time, and the board times each car's getaway to ten metres.",
  "The grid can be set by qualifying, with the quickest car on paper on pole, or reversed, with the quickest at the back to fight through. Each car's slot is far enough back to clear the car ahead, whatever its length.",
  "New fields: twelve patrol cars from elite to untrained; the fastest classes two by two; all fifteen vehicles from a tug to a tank at once off a scratch start; and the armour on its own.",
  "Air races are new too. The crazy track has eleven gates: a low gate, a slalom, a climb to a high gate, a hairpin, a dive and a chicane. The 172, a Spitfire, an H-60, a Mi-8, a Ka-52, a DAP and an MV-22 race it together off a flying start on the lights.",
  "There is a low course of nine gates for six helicopters and a fast course for two 172s and two Spitfires. Each crew flies every bend at the speed its bank allows and brakes early for the tight ones. Helicopters climb over or ease round each other rather than collide.",
  "Through the guns: the crazy track with the other side posted beside it, machine gunners and riflemen, two of them with heat-seeking launchers. They fire at whatever they see. The helicopters flare and break away from a missile, and their door gunners answer back.",
  "Missing a gate costs ten seconds. The quickest helicopters often miss the most gates: the gunships dare the steepest banks and overshoot.",
  'Try it: PLAY, IN THE AIR, then any Air race entry. N moves the camera to the next racer. For the circuit: PLAY, The circuit, one of the grid fields, and Fastest on pole or Reversed under THE GRID (LIGHTS OUT).']},
 {edition:'7.368',title:'Up at the transports',date:'2026-12-14',lines:[
  "A man with a shoulder-fired missile now fires it at the transports of a drop, as he did at helicopters and jets. Before, he watched them fly over and never saw them as a target.",
  "His seeker sees each transport by its engines: the hot tailpipe behind each of its four turboprops and the gas leaving it, as hot as the engine's own working makes it. Throttled back over a drop a transport is a faint target, a twelfth of a helicopter's engine for each pipe; from behind and below at 600 m it is still plenty. An engine its crew has shut down goes dark to it.",
  "The missile's fuze sees the transport's real shape, and its warhead's blast and fragments go through the transport's skins, tanks, engines and men as any round's do. What happens is what the burst does: often a tail or a wing full of holes, and the transport flies on.",
  "The transports carry no flares and their crews give no warning yet.",
  "Missile teams are where a battle gives them: the airfield's posts in the river raid, the posts in the trades. Call a drop over them and it is on their list with everything else in the sky; each gunner takes what his training rates best, and in the river raid that is usually the gunships first.",
  'Try it: in a battle with airborne men held back and the enemy\'s missile teams posted, press AIRBORNE (O) and click a mark by them, then follow a transport with the free camera.']},
 {edition:'7.367.1',title:'Into the turn',date:'2026-12-14',lines:[
  "Mended: the radar aircraft on station was drawn banked the wrong way, its wings dipped away from every turn it flew; it now banks into them, and the world seen from its cabin's windows tilts the right way with it."],
  try:'Setup: AIRBORNE RADAR Ours on station. In the battle press F9, then ABOARD, and look out of a window (E) as it turns at the end of a leg.'},
 {edition:'7.367',title:'One sheet',date:'2026-12-14',lines:[
  "Lying in short grass and looking out across a meadow, you could see a thin pale line across the ground: the fog behind, showing through a slit in the ground itself.",
  "From a man's eyes the ground under long grass is drawn risen towards the grass's top, so the meadow reads as the wall of grass it is. Near drains and roads the ground is laid in a finer grid, and the two grids worked that rise out separately. Where the grass grew taller along their join, they parted by a few centimetres, sometimes by a third of a metre, and you saw through the gap.",
  "Now both grids take the rise from the same corners and mix it the same way, so they meet exactly. Measured along every join on one map: before, gaps up to 33 cm; now none.",
  'Try it: lie a man down in short grass near a ditch or a road with a meadow beyond, and press I for his eyes.']},
 {edition:'7.366',title:'The Relief Column',date:'2026-12-14',lines:[
  "The base has a money office: the Relief Column, a brick building south of the workshop. A front office with its counter and its clerk, two interview rooms, the chief's office, the almoner of the Fencibles' Fund and the legal officer. Over the counter: no man fights two wars.",
  "Six people work there, and each knows what their years and wits have taught them. A sergeant five years in finds what a corporal eight months in misses.",
  "Men of the battalion come in on their own when their money goes wrong: a month they could not pay, a car they mean to buy, too much going out of their pay. A man on guard or on the range comes when he is free. The clerk books him in, he waits, and a counsellor takes him through it.",
  "In the interview room the counsellor draws it on the whiteboard as a siege: the man's pay is his keep, each debt a battery firing at it, the red line its interest a month. Each move is worked out month by month on his own account, and a battery is struck off when it falls silent.",
  "The moves are real ones: a car bought through the credit union and not the lot, the add-ons struck out, the card cut to six per cent under the Ninth Schedule because he had it before he enlisted, his teeth mended by the dental officer, the hospital's assistance on its bill, the Fund's loan at no interest.",
  "You can go yourself. Your sheet starts as a soldier set it down: a car to buy, 40,000; medical, 5,000; dental, 2,000; a credit card, 1,000. Change any of it, then book in and walk to the counter.",
  "A man sitting down to work at the base now leaves his skis or snowshoes with his rifle and his kit, rather than wearing them at his desk.",
  'Try it: open the base, press COLUMN on the place\'s bar and BOOK IN, or walk the base as yourself and press E at the counter. LOOK takes the map there.']},
 {edition:'7.365',title:'The face',date:'2026-12-14',lines:[
  "A pilot has a face. His head is a modelled head, with a brow, eyes with lids, a nose, lips, a chin and a jaw, and his helmet is a flight helmet: a round shell, a visor that comes down, an oxygen mask and its hose. Each side's airmen wear their own; helicopter crews wear theirs without the mask.",
  "Ejecting is the whole sequence, flown where the battle is: the canopy goes first and tumbles away behind, the seat goes up its rails, its rocket burns behind his hips, a drogue turns the seat's back to the air and holds it leant back, the seat falls away and his canopy opens. The seat and the canopy are things in the world, and they land where they fall.",
  "The air he meets is counted. At 340 knots he keeps his grip, his legs stay in their garters and his helmet stays on. At 580 it tears his hands from the handles, throws his legs out and takes his helmet, and he comes down with his arms and legs hurt.",
  "A K-36 seat rides upright on two booms with small drogues of their own. The Ka-52's seat stays in the helicopter: a rocket on a line pulls its man out.",
  "The camera on a pilot's panel is a camera now: a small body on the coaming, a wide lens that bows straight lines toward its edge, a sensor that finds its own exposure with a lag, a mount that shakes when the airframe is jolted. Her canopy shows on it as glass does from inside: clear ahead, the sky thrown back where it curves away overhead.",
  'Try it: call an air strike, open the sight window on the jet and press FACE. When a jet is lost over the map, follow its pilot down with the free camera.']},
 {edition:'7.364',title:'Open sky',date:'2026-12-14',lines:[
  "A man coming down by parachute is a target now. The other side sees him, lays on him where he is and leads him as he falls; before, every round fired at him went along the ground under him.",
  "What bursts near him reaches him as it would anyone: a shell beside him in the air wounds him, a shell on the ground far under him does not. He hears a round go by.",
  "A round through his rig cuts the line it crosses. A canopy with lines gone on one side comes down faster and slides away from that side, and the cut ends trail from the skirt.",
  "He hangs from his harness and swings under it as the canopy opens, takes his risers in his hands, looks his canopy over, and lets his pack down on its line. A man hit up there goes limp in his harness and keeps his rifle in its case.",
  "In the Sandbox, THE HAND (Lift, carry, drop) can take a man out of the air and hold him; his canopy falls in over him, and he falls on when you let go.",
  'Try it: in a battle with airborne men held back, press AIRBORNE (O) and click a mark near the enemy, then follow one of the stick down with the free camera.']},
 {edition:'7.363',title:'Brought down',date:'2026-12-14',lines:[
  "The transports that carry a drop are drawn from the figures they fly by: the C-130's glasshouse and radome, four nacelles with their big spinners, the wing where the flying wing is, its flaps, the paratroop doors open on the run in, the ramp, and propellers that stop and feather when an engine is shut down.",
  "They can be shot down. A round fired at one meets its parts as it would a wall: its skin, the ribs inside a wing, an engine's case, a fuel tank, a control's cables, a man in his place. A tank holed by a running engine can catch fire; an engine on fire is shut down, feathered and its bottle fired; a wing that burns long enough folds.",
  "Its crew are the battle's own men: pilot, co-pilot, flight engineer, navigator and a loadmaster at each door. With both pilots down, or a wing or a tailplane gone, it is lost: the jumpmaster sends the stick out while there is height for a canopy, and it comes down where its flight takes it, breaks, burns, and leaves a wreck.",
  "A control's cables cut is not the end of it: the pilot flies that axis on its trim tab, slowly, and can still drop his stick and fly home.",
  "The men under a drop fire at its transports as they would at a jet: machine guns within their range, a rifleman only when it is low and close and he has nobody else in sight, each laying off his own lead.",
  'Try it: in a battle with airborne men held back, press AIRBORNE (O) and click a mark among the enemy, then follow a transport with the free camera.']},
 {edition:'7.362',title:'The tourniquet',date:'2026-12-13',lines:[
  "A casualty flown in to the airfield's casualty pad arrives as a medic forward left him: a tourniquet on a wounded arm or leg, the wound packed anywhere else.",
  "Before, he was put aboard with nothing on his wounds. One in eighteen had bled to death within two minutes, an artery open, before the two bearers could reach the helicopter's door.",
  "Packing holds most of a belly or chest wound, not all of it. A man with an artery open there outlives the carry to the ward and can still die of it some minutes later; the bleeding inside a broken bone waits for a splint.",
  'Try it: Headquarters, the base in the early afternoon. Watch the casualty helicopter land on its pad and the two bearers bring him to the ward.']},
 {edition:'7.361',title:'The corner',date:'2026-12-13',lines:[
  'A skier climbing a skin track turns back across the slope by a kick turn wherever he has to face round through the fall line, the way straight up a slope too steep for his skins.',
  'Before, where the way straight to the top came just within what his skins hold, he could swing round through the fall line on the move, then start up the far side with no kick turn at all.',
  'He remembers which way across the slope his skis point, so his next stretch of track starts on that side.',
  'Try it: Atlas, a pass in deep snow, and watch a skier near the top of a steep climb.']},
 {edition:'7.360',title:'Slung',date:'2026-12-13',lines:[
  "A soldier on skis puts his rifle on his back before a climb, however short the way to where he is going. Up a slope too steep for his climbing skins to go straight up, 20 metres of ground is three or four minutes of zigzag track, and he wants both poles for it.",
  "Before, he only slung it when he had 25 metres or more to go, so a man sent up a short steep slope often climbed it with his rifle in his hands and his poles hanging from his wrists, a fifth slower. On a short way across level snow he still keeps it in his hands: it is not worth the time.",
  "Try it: a winter battle in the mountains. Watch a skier start up a steep slope: the rifle goes over his head onto his back, and then he lays his track.",
 ]},
 {edition:'7.359',title:'Wide ground',date:'2026-12-13',lines:[
  "Snow ploughed off wide hard standing no longer makes a wall. Round the airbase's apron the plough's bank stood almost 15 metres high; a plough's blade cannot stack snow higher than itself, about a metre, so the bank is now that high and a snow blower throws the rest over the next 30 metres, or it is carried away where it would bury a building.",
  "Doors people use are dug out. At a base in winter every outside door has a path dug through the bank to the nearest road, so nobody wades from his door.",
  "The stretcher bearers wait for the casualty helicopter on the cleared path to the pad, not in the snow beside it, and the walk from the base to the flight line goes up the gate road instead of through the snow beside it.",
  "Try it: the campaign's base in winter. Look at the apron's edges and the casualty pad from above, and watch the bearers when a casualty is flown in.",
 ]},
 {edition:'7.358',title:'The long way down',date:'2026-12-13',lines:[
  "Men can now be dropped from high and far off. A high-opening team leaves the aircraft at 7,600 metres as much as 40 kilometres from the mark, on oxygen, opens at once and flies in under its wings for half an hour. Off his oxygen, a man that high is out within minutes.",
  "The navigator works out the winds at every height to choose where they go out. Under his wing each man holds up the wind of the mark by what the wind will still take from him, then runs in. In a wind of 8 m/s the whole team came down within 60 metres of the mark.",
  "Vehicles come down on platforms. The vehicle itself leaves the ramp under a cluster of canopies, lands on a bed of honeycomb that crushes to take the blow, and stands rigged until its crew, who jump after it, have freed it. Then they drive it away.",
  "Power lines are real to a jumper. Men steer away from a line they see below them; a man who comes down on one hangs there and has to get down. A canopy across two bare wires shorts them: a flash, the district's lights go out, and the line locks out.",
  "A strong wind at the ground is dangerous now: men are dragged by their canopies, and some are hurt or knocked out. Twisted lines, a canopy collapsing in another's wake, reserves, and a load too heavy for the jumpmaster to let out of the door are part of a jump too.",
  "Try it: in the battle press AIRBORNE (O) three times before you click for a HIGH OPENING, four for a VEHICLE; or drop a stick along a power line in a town.",
 ]},
 {edition:'7.357',title:'Known already',date:'2026-12-13',lines:[
  "Battles with many men on the screen draw faster. A picture of 300 riflemen took 47 ms and takes 29; 48 men close up went from 15 ms to 11.",
  "In every picture each man's gun is kept out of his body and his elbows are turned clear of his vest, his head and his gun. That was most of the picture's work. It now passes over every test that cannot change the answer, and does not work out again what it already knows.",
  "Nothing is drawn differently: every man is posed exactly as before, to the last bit, checked on over 3,000 pictures of men in a field and in a skirmish.",
  "Try it: any battle with a section or more on the screen, closer in than the map.",
 ]},
 {edition:'7.356',title:'Off the strip',date:'2026-12-13',lines:[
  "At the airfield in winter the crash tender no longer shuts itself in beside the runway. Sent to wind in a cable, it went up the link nearest the reels past jets held there for the runway. When the cable was rigged again its only way off was 440 metres along the runway, and the runway stayed closed nearly three minutes more each time.",
  "Now, when aircraft are held on that link, it waits on the taxiway beside it, off the runway's strip, and its crew walk to the reels. The runway opens again when the last of them has walked off the strip, about a minute and a quarter after the cable is rigged.",
  "The runway is not opened while any of the crash crew are still on foot on the strip. The tender waits for a man still walking back to it, where it used to drive off with him two metres from its door.",
  "A second jet coming home with no brakes is kept in the air until the crash crew are free to turn out for her. She is no longer cleared to land on an empty runway while they are still busy with the first.",
  "Try it: the campaign's base on a winter day. When a jet takes the cable, watch where the crash tender waits while its crew wind it in.",
 ]},
 {edition:'7.355',title:'Crews by name',date:'2026-12-13',lines:[
  "A battle fought on a processor core of its own (BATTLE THREAD) spends less of each step telling the page about its vehicles: at the campaign's base about a millisecond less, nearly two thirds of what the vehicles cost.",
  "Each crewman's own record (his talents, skills and practice) was sent every step, though nothing on the screen draws it; it is checked once a second now, as a soldier's own record already was. What he is doing in his seat, whether he is up in his hatch or climbing out, still goes every step.",
  "A parked vehicle's suspension and engine are checked once a second while it stands asleep, and every step again the moment it is woken.",
  "Fixed: when a man got out of the middle of a vehicle's crew, the page's copy of the crew could hand each man after him the record of the man before. Each crewman is now kept by his own name.",
  "Fixed: on its own core a vehicle's headlights, engine note, track clatter, turret whine, doors and the gun laid on its target stayed as they were when the page first saw it. Everything a vehicle carries now reaches the page, what is drawn every step and the rest within a second.",
  "A crewman is one man on the page, as in the battle: the soldier he is, the voice on the intercom and the man in his seat are the same record, not copies.",
  "A vehicle first seen sends a third of what it did (the ground its wheels last met stays behind), so a battle's first seconds on its own core run lighter.",
  "Try it: the campaign's base with BATTLE THREAD on By its size, or any battle with armour and carriers fought on its own core.",
 ]},
 {edition:'7.354',title:'Green light',date:'2026-12-13',lines:[
  "Men and supplies now come down by parachute properly. The aircraft flies its run, the green light comes on and the stick goes out of both doors. Each man's static line pulls his canopy out, it fills in about five seconds and fifty metres, and he comes down at the speed his canopy and his weight give: about five metres a second under a T-11.",
  "The wind matters. The navigator works out where the green light must come on for the middle of the stick to land on your mark, hundreds of metres up a strong wind. A long stick needs a long clear run: over a town men go out two or three to a pass from aircraft in trail, and open country takes a whole section in one.",
  "Landings are the men's own. How hard a man lands depends on his canopy, his load, the wind over the ground, the ground itself and how well he was taught to fall. In light winds nearly all walk away; past about 8 m/s some are hurt, more under the older T-10. A canopy the wind keeps full drags its man until he frees it, sooner and further on snow.",
  "A man can come down in a tree or on a roof and has to free himself, or in deep water, where he must get out of his harness and swim. Where there is water near the drop zone they jump in life preservers. A commander's drop zone is chosen for clear, dry ground near what he wants taken.",
  "Three kinds of drop. STATIC LINE from 150 metres puts a section down in under half a minute. FREE FALL is a team from 3,700 metres: they fall for nearly a minute, pull at about 760 metres and fly steerable wings to the mark. LOAD puts a crate of ammunition down under a cargo canopy, and it is a cache where it lands.",
  "Each army jumps its own parachutes, the other side's commander calls his own drops when the battle plays itself, and aircrew who eject come down the same way. Up close the canopies are cloth: they stream, fill, breathe and swing, and lie where they fall.",
  "Try it: choose an AIRBORNE ELEMENT in the battle's setup. In the battle press AIRBORNE (O) and click the ground; press AIRBORNE a second time before you click for a free-fall team, and a third time for a load. Then try a strong wind, snow, or night.",
 ]},
 {edition:'7.353',title:'Bogged',date:'2026-12-13',lines:[
  "At the airfield the tug fetches a jet stopped in the arresting cable and tows her to her stand, and the runway opens again. Before, it swung wide at a corner onto the snow-covered grass, sank there and stood with its driver at the wheel for the rest of the day, the jet in the cable and the runway closed.",
  "Drivers read the airfield's corners as the bends they are and slow for them. Its ways were the taxi plan's points 45 metres apart, and a right angle read across them looked like a gentle curve.",
  "A driver sent to a point well off to his side now turns to face it and drives straight there. Before, he drove one long, lazy arc through it: a crash tender facing south with the reels 331 metres east of it drove 70 metres south first.",
  "A vehicle bogged in soft ground rocks itself to get out, says once that it is bogged, and gives its job back to be tried again. Before, a driver easing his foot for the wheelspin was not counted as trying, and he stood.",
  "The crash tender keeps to the paving when the grass will not bear it, stopping on the nearest link and walking its crew to the cable's reels. A man sent to a vehicle standing askew walks round it to its door, where he used to walk into its side.",
  "Try it: the campaign's base. When a jet comes home with no brakes and takes the cable, watch the tug draw her off by the paving and the crash crew wind the cable in.",
 ]},
 {edition:'7.352',title:'The base in real time',date:'2026-12-13',lines:[
  "The campaign's base now runs at full speed when it is fought on a processor core of its own (BATTLE THREAD: By its size, the default for a battle this big). Before, it ran at about two fifths of its speed. It keeps up during a hover test in the Laboratory too.",
  "What held it back was the page's copy of the battle. Each step the battle sends the page what has changed, and it kept going over every person at the base: each one's record named the party he marches with, which named every man in it, each of whom named the party again, twelve deep, and the airfield's staff lists held the same people a second time.",
  "Now each person is sent once and named wherever else the battle holds him. What the page shows of him (his post, what he is doing, whether he is asleep) is checked ten times a second, the rest once a second. The base's rooms and furniture, which never change, are checked once a second, and so are the men who are out of the battle or asleep in their cots.",
  "A man moved to a new post no longer takes the number of his old post on the page.",
  "Try it: the campaign's base, with BATTLE THREAD on By its size. Then LAB, TO THE BAY, START TEST: the test flies at its true speed.",
 ]},
 {edition:'7.350',title:'By the cleared way',date:'2026-12-13',lines:[
  "At the base in winter, people now walk where the snow has been cleared. Their route-finder knew the walls and the buildings but nothing of the snow, so it gave them the shortest line: along a plough's bank two metres from the road it had cleared, or straight across thirty centimetres of snow beside a cleared path.",
  "This is what kept the two medical bearers from the casualty helicopter. Given a way across the snow, they did what is sensible for such a way and stopped to put their skis on. Their way now goes out by the east gate, along the road and down the cleared path to the pad. They stay in their boots, and the casualty is off the helicopter about half a minute after it lands.",
  "A man on skis no longer lets go of a corner of his way two metres before he reaches it. That is how the bearers came to be sliding along the inside of the compound wall beside the gate they had just missed.",
  "Snow costs what it costs to walk through: a metre of thirty-centimetre snow counts as about two and a half metres of road, a metre of a drift or a plough's bank nearly four. People still cross snow where the cleared way round is much longer.",
  "Try it: the campaign's base in winter, a little after noon. When the casualty helicopter is called, watch the two bearers leave the medical block: out by the east gate, along the road, down the path to the pad.",
 ]},
 {edition:'7.349',title:'The rig',date:'2026-12-13',lines:[
  "Close up, a soldier is now one body in his clothes. He was drawn from over thirty round pieces: a tube for each limb, columns for his trunk, boxes for his boots. He now has a skeleton of nineteen bones with one skin over it: shoulders that slope from his neck, a chest fuller than his waist, a calf behind his shin, and elbows and knees that bend without a seam.",
  "Everything else about him is as it was: his camouflage and its pattern, his sleeves rolled or down, the light on him and the shadow he throws, his head and helmet, and all he carries. The skin is cut to lie inside the old figure, so his carrier, his pouches and his pack sit on him as before.",
  "His boots now belong to his legs. A boot used to lie flat with its toes forward whatever his shin did, so behind a kneeling man it lay inside his own shin. An ankle is a hinge: the boot of the knee he kneels on now lies back on its toes, a prone man's boots lie behind him turned out on their sides, and a standing man's soles are on the ground, where they had hung two centimetres over it.",
  "His knees and elbows keep their round when bent deep. The outside of a bent elbow or knee went flat with a corner at each end, drawn on the straight line between where his two bones would each put it; it now follows the joint's own curve. His trouser legs are bloused over his boots in a soft roll, where they ended square like a pipe.",
  "It costs what the round pieces cost. A crowd of 240 men takes the same time to draw, within the machine's own noise, and the graphics card has a third fewer pieces to place. Farther off, where a man is under about forty pixels tall, he is still drawn the old way: nothing of the skin could be seen there.",
  "The skeleton is written in Rust and runs in the page as WebAssembly, with a script twin checked against it number for number. The skin is an ordinary glTF file, built from the game's own body measurements, which any 3D program opens and a modeller can replace.",
  "Not yet in their skin, and drawn as before: the infected, the Foundry's machines, a body that has lost a limb, men riding a hull that is tilted, men seen from inside an aircraft, and your own hands in first person.",
  "Try it: in any battle take the free camera down beside a section that has halted and knelt, and look at a kneeling man's rear boot and at his shoulders from behind. To see the old figure, type CinderGL.rigOn=false in the browser's console, and true to put the skin back.",
 ]},
 {edition:'7.348',title:'The mayfly',date:'2026-12-12',lines:[
  "A new machine: the Mayfly, a hover vehicle that flies on rocket thrusters, after the kill-vehicle hover tests of the 2000s. One engine under it carries its weight and small ones round it hold it level and in place. A thruster is either full on or shut, so it flies on pulses a few thousandths of a second long. That is the rattle you hear.",
  "Nothing about it is played back. Each thruster's push, the pressure from its gas bottle down to its chambers, the propellant it burns (it gets lighter as it flies), the dust and snow its flame blows up, what the flame scorches and burns, its light and its roar are all worked out. It carries about a minute of propellant and lands itself when the tanks run low.",
  "The base has a Laboratory: a hall with a test bay, where a Mayfly stands on a pad inside a mesh cage with three staff to run it. Call a hover test and they clear the bay, count down from six and fly it, and the run goes in the record. You can shove it, fail a thruster, abort, or shut its valves in the air and see what the cage and the floor make of it.",
  "A dozen small ones can fly through a house: in by one window, through the door between the rooms and out by another window, one at a time. Each finds the opening with its own instruments (a ring of rangers, a depth camera, an altimeter, and a sounder that tells glass from an open window) and rams the glass to break it. Flown blind on the plan alone, a small one bumps the pane and cannot break it.",
  "Glass now breaks under a blow as well as a steady push, a small jet's dust stays on its own side of a wall, and a flame no longer lights things through one.",
  "The base on its own processor core (BATTLE THREAD: By its size) ran at about a fifteenth of its speed. It now runs at a little under half. Set BATTLE THREAD to This page to watch a test at its true speed.",
  "Try it: the campaign's base, the LAB button on the bar, TO THE BAY, START TEST. Or Sandbox: Placement tool, Hover vehicles, a Mayfly or a Window run, then the MAYFLY button at the right edge; SENSORS draws what its instruments see.",
 ]},
 {edition:'7.347',title:'Cut off',date:'2026-12-12',lines:[
  "A man who goes down in the middle of a radio call stops talking, mid-word. His hand stays on the switch for a moment, so you may hear what hit him and, if he is still conscious, the breath it knocked out of him. Then the line goes dead. A call he hadn't started yet is never made.",
  "The transcript shows what he got out, ending in a dash, marked CUT OFF.",
  "A man who can no longer make a sound stops making one. Killed or knocked out, his scream stops dead. Fainting, it trails off and sinks in pitch. With a chest wound he can't shout, but you can still hear him gasping.",
  "Arena: each side now starts in a line facing the enemy, not in single file. In the gauntlet the guards hold their places instead of walking into the open.",
  "A section moving by bounds keeps going: the men getting up no longer stop at the first cover they pass while the other team is covering them.",
  "The gauntlet's runners now start behind a low wall and cross in short sprints, one team firing while the other runs. They win about two rounds in five, but only by shooting the guards.",
  "A section now plans its route for its least able climber, so it goes over a wall he can get over instead of round the end. In the gauntlet the runners go straight over their wall, and a man on top of it is the most exposed man on the floor: about four in ten who start over it are hit there.",
  "Try it: PLAY, the arena, Run the gauntlet, with sound and RADIO on. Open COMMS to read the CUT OFF lines.",
 ]},
 {edition:'7.346',title:'Only what changed',date:'2026-12-11',lines:[
  "A battle with a lot of firing runs faster, and nothing that happens in it is any different. The game now works out again only what has changed.",
  "Smoke: every puff keeps a ring of empty air round it, so that the smoke has somewhere to go. That ring was worked out metre by metre. Now only its edges are, since smoke can come in only across an edge.",
  "Sight: when a tank shoved a fence panel a few centimetres, every wall and fence on the map was gathered up again for the next line of sight. Now only the panel is.",
  "Routes: ground a route search already knows is open stays known without checking every structure again each time something moves.",
  "Try it: a random skirmish with armour on a 1 km field. It is the same battle as before, step for step, a little sooner.",
 ]},
 {edition:'7.345',title:'Through the glass',date:'2026-12-11',lines:[
  "Vehicle commanders, and many ring gunners, now carry binoculars, each army its own: an M22 7×50, a BPC 8×30 or a hunter's 10×42. A crewman who gets out keeps his pair.",
  "When his vehicle halts and his hands are off the gun, a man in a hatch, at a ring or in a cab searches through them. He finds men several times as far off as he could by eye, though the narrow field makes the search slower.",
  "A Mule's .50 now fires at the men its crew find, out to 1,100 m. Before, its gunner made out nobody past about 380 m, so the gun rarely fired.",
  "Tank and carrier commanders search the flanks through theirs, beyond what the gunner's sight covers.",
  "Try it: start a random skirmish with transport and watch a Mule halt at a fire position: its .50 opens up across the field.",
 ]},
 {edition:'7.344',title:'Wheels and tracks',date:'2026-12-11',lines:[
  "Tanks, carriers and the Merlin now fight at the ranges their sights reach. Their crews used to plan by a small field's distances and see through their own eyes alone, so on a kilometre of ground they hardly ever saw anything. A tank's gunner now picks out a man well past a kilometre in clear air, and the armour of both sides duels across the field.",
  "The Merlin's optics count at last: it sees half as far again as the rest, which is what it is for.",
  "Mules carry sections again. A section with a long way to go calls one when riding beats walking. The Mule drives to it, takes the men in and puts them down short of their objective, on ground it can drive to and out of sight of any gun it knows can kill it. Under fire, everybody gets out.",
  "A Mule with a manned ring gun now takes its place in the fight as a gun truck does, and one without stands by for lifts. A company counts its own tanks and carriers when it weighs whether to attack.",
  "A side no longer breaks off because its men are sitting in vehicles. Crews and riders were counted as lost, and a side could quit in the first minute and a half.",
  "Try it: start a random skirmish with armour and transport, then watch a Mule come up to a section, and the tanks firing across the field.",
 ]},
 {edition:'7.343',title:'No drawl',date:'2026-12-11',lines:[
  "Everyone talks a little quicker, about 6 per cent, on the net and out loud. The men had been speaking at a calm reader's pace, and no quicker under fire than over a brew.",
  "A man with a high voice no longer drawls. Each man's own pace is still his, but the higher his voice, the less slowly he is allowed to speak: the highest voices are never slower than the average man.",
  "Try it: switch the sound on in any battle and listen to the net once the shooting starts.",
 ]},
 {edition:'7.342',title:'Into contact',date:'2026-12-10',lines:[
  "Half of all random battles now open with the two sides already close, set where the country has the ground for it: patrols meeting in a wood, two ridges with a valley between, both sides climbing either slope of one hill, a flank through a wood, an attack on a hamlet, a race for a crossing, or an ambush on a road.",
  "These are fights on foot, two to four sections a side, on smaller ground. Now and then a side has a Mule, and some have mortars or a drone. The first shots usually come within minutes, at a few hundred metres.",
  "An ambush lies flat and still at the edge of a wood, its fire held, until the patrol walks into the killing ground, sees one of them, or is fired on, by the same rule as the campaign's road ambush.",
  "Try it: start a random skirmish (half the draws are encounters), pick a card under INTO CONTACT on the hub, or choose one under SET-UP on the setup screen.",
 ]},
 {edition:'7.341',title:'By the kerb',date:'2026-12-10',lines:[
  "The benches on a town's square now stand by the street properly. They had been set round the square by angle alone, so each stood end-on to the road, half on the pavement, on a seat barely a hand high.",
  "Now there is one in each corner of the crossroads, lying along its street just behind the pavement, its back to the square and its seat facing the road, with a bin at its end. They are a bench's real height, so a man crouched behind one is behind a back rest, not a plank.",
  "The statue no longer stands in the middle of the crossroads with both streets running under its plinth. It stands on a corner of the square, back from the pavements, looking out over the crossing. A village's well and a plain monument have moved the same way.",
  "Try it: any battle with a town in it. Fly the camera to the crossroads at the middle of town.",
 ]},
 {edition:'7.340',title:'Own throats',date:'2026-12-10',lines:[
  "The Windows computer voices are gone. Until the men's own voices had loaded, and wherever they cannot run, every man spoke in Microsoft David's voice, then changed to his own a minute in.",
  "Those first lines are now said by the same voice model the men speak with, by three of its British men: calm and level on the radio, raised for the shouted calls in a fight.",
  "Every man's raised voice is fuller: shouting made the voice too bright and thin, brighter than the research it was built from says. It is set to that research now.",
  "Try it: start any battle and listen to the first radio calls, or press the receiver test in the radio panel.",
 ]},
 {edition:'7.339',title:'One layout again',date:'2026-12-10',lines:[
  "Big battles with a base step faster, and the battle is exactly the same. Nine things a man picks up as the fight goes (his watch's chime, and at a base his bed, his kit, his crew and his next resupply) were added to him after he was made.",
  "The browser keeps men who were built alike in one shape and reads them quickly. Those late additions split a 906-man army into eight shapes; one side checking its watches split it in two. Now every man has them from the start: one shape, and each step of that battle about a tenth quicker.",
  "Try it: a 1 km skirmish with an evacuation and many squads, fought on its own core. Watch the battle's speed in the top bar.",
 ]},
 {edition:'7.338',title:'Into the hill',date:'2026-12-10',lines:[
  "A motorway through mountains now goes into the hill. It is held to a gentle grade across the whole country, so in high hills its level can lie hundreds of metres under the ground. Where it lies more than 40 m down it is in a tunnel, and the battle above it keeps its own ground.",
  "Before, every metre of it was dug as a cutting. A battle in the Low Valley fort's hills was sunk up to 379 m into the earth, and the camp road was left standing on a column of rock 190 m high. A lorry parked across its edge was thrown, and every man in the battle lost his place.",
  "A vehicle is now set down only where its springs can take the ground under its wheels, or at the nearest place nearby that suits it.",
  "Try it: a big winter battle in the mountains. The camp sits on the hillside, not on a tower.",
 ]},
 {edition:'7.337',title:'Own pace',date:'2026-12-10',lines:[
  "Men no longer walk as one machine. Every man at a walk had gone at exactly the same speed, and a section held the men ahead of its last man to his speed to the hundredth.",
  "Now each man walks at a pace of his own: longer legs a little quicker, and a habit of his own. His speed wanders a few per cent from moment to moment, as anyone's does.",
  "A section still keeps together: a man who gets ahead eases off from his own pace until the rear catches up, so a quick man walks a few metres ahead, never locked to the rest.",
  "Try it: watch a section on the move in any battle. The rear man turning to look behind him slows as he does.",
 ]},
 {edition:'7.336',title:'From life',date:'2026-12-10',lines:[
  "Men go down onto a knee, down flat and up again the way a recorded man does it: leaning as the hips go back, one foot stepping behind, the knee coming down last. With nothing pressing them they take their time; under fire, the quickest.",
  "A man's whole pose now moves smoothly between the battle's steps, so a rifle coming up no longer jerks from picture to picture.",
  "Hand to hand, men stand as fighters, one foot forward, and step in, out and round facing the other man. Their arms, legs and heads no longer go through each other: in a fist fight a limb went into the other man in more than a quarter of all pictures, now about one in a hundred.",
  "A blow you see lands: it pushes, the head snaps on the neck, the man it puts out goes down, and it sounds like what struck and what it struck. Every weapon's fight now comes to an end.",
  "Men walk round a man lying in their way, or step over him in a doorway, and a casualty being dragged follows the hands.",
  "Try it: the duel yard, two trained men with fists or any weapon. Or a stronghold, and watch a wounded hostage carried out.",
 ]},
 {edition:'7.335',title:'Each at its own pace',date:'2026-12-09',lines:[
  "A battle on its own core tells the page what changed in each step. Each of a man's details now goes as often as the page needs it: what the picture shows every step, what the page reads otherwise every tenth of a second, and what it never reads once a second.",
  "The core looks over each man a quarter fewer times a step in a battle of 183 men, and nearly two fifths fewer at 906.",
  "Measuring it found seventeen things the picture shows for every man arriving a tenth of a second late, such as how far his weapon is raised and how he braces. They now come with the step.",
  "Try it: BATTLE THREAD in the setup. Its own puts every battle on its own core; By its size, the default, does so from 300 men.",
 ]},
 {edition:'7.334',title:'A core of its own',date:'2026-12-09',lines:[
  "A big battle is now fought on a core of its own, beside the page that draws it. The page draws it and takes your orders as before, but the picture no longer waits for the fighting.",
  "At 906 men fought on the page, the picture came about twice a second and now and then stood still for several seconds. With the battle on its own core it came 84 to 133 times a second. The battle itself went no faster, a second of it every 15 to 18 seconds either way: that pace is the fighting's own.",
  "The speed beside the clock now says how fast a big battle really goes. It had read up to five times too fast.",
  "An order you give is answered on screen at once, and the battle on the other core takes it a few steps later, as if given a tenth of a second late.",
  "Taking a man, a wheel or a stick yourself needs a battle fought on this page. In a battle on its own core the page says so.",
  "Try it: BATTLE THREAD in the setup. By its size, the default, puts a battle of 300 men or more on its own core and keeps a smaller one on this page, where it still draws faster. Its own puts every battle there; This page keeps every battle here.",
 ]},
 {edition:'7.333',title:'Its voice',date:'2026-12-09',lines:[
  "A halter has its own sound. In the air it is four small ducted rotors: a harsh buzz that rises as they work harder, beating because no two turn alike. Falling on a man it is nearly silent, then for about a second it is the loudest thing near him as it stops itself.",
  "What it does on a head can be heard: it lands, its legs close, an arm goes to his neck, others reach, and at each place on bone a burr works its way in, its pitch sagging as it bites. At the nape there is no bone and a screw drives it in. Under a helmet all of it is duller.",
  "Men near enough hear it too. The first time, a man looks that way, and what he sees is his to act on. While the burr is in a man it wears on those who hear it, most on his own section.",
  "The Foundry's machines and men do not fire on a man one of their halters is on, or one it holds for them. He keeps his own clothes; they know him by the halter.",
  "Try it: any battle against the Foundry from its year four on, with the sound on, and follow a halter down. The models are estimates and have not been tuned by ear yet.",
 ]},
 {edition:'7.332',title:'Town lights',date:'2026-12-09',lines:[
  "A town at night has the light a real one has. The shops on a main street are lit while they are open, with a lit name board over each door, and their light comes out through the glass onto the pavement and across the street. Each keeps its own hours: the row shuts at six, the hardware shop at eight, the bars open at four and close at two.",
  "The shops have names. Each land has its own trades, families and chains, in its own language, and every town has a coffee shop called the Green Bean, in that land's words for it.",
  "Street lanterns come in three builds. A flat glass throws all its light down. A bowl lets a twentieth of it go sideways and up, and a deep old bowl a sixth. Villages keep the old ones longest. What goes up is what lights the sky over a town.",
  "A yard's floodlight hangs over the yard and the back door, not on a party wall or over a shop front. The lamp posts drawn along a quay or a road are real lamps on the network, and go out with it.",
  "A car drives on dipped headlamps: the road is lit to about 68 m ahead and no farther, and very little goes up. A civilian's car has them on with someone in it, a patrol car while it is driven. Armies drive dark.",
  "Men see by all of it, as they do by any lamp: a man on the pavement before a lit shop is seen sooner, and the same doorway hides him after closing.",
  "A far town glows as the game's own town of its size does at that hour, counted lamp by lamp from real streets. It is about five times brighter on the horizon than it was.",
  "Try it: a skirmish at night in a GROWN town, on Main Street. The bars, the filling station and the supermarket are lit; the row's boards go out at eleven."]},
 {edition:'7.331',title:'Shot at',date:'2026-12-09',lines:[
  "A halter can be shot down, and it is now a real target: four small rotor ducts round a narrow spine, with air between them. A round through a duct takes a rotor and it falls. A round through the spine kills it. A round through the gap does nothing.",
  "Men fire at one they have heard or seen, leading it by as much as their shooting is good. At 12 m a section brings one down about two times in three. At 40 m they mostly miss: it is the size of a dinner plate.",
  "A halter already on a man's head can be shot too. Lose a rotor and it goes on working but will never fly again. Hit in the spine it is dead, and if it had not yet got in, he is free.",
  "The warning that the halters turn men now goes out by radio, from the first man who knows it and has a set: on his section's net, then by his leader on the command net. Sections out of earshot have it in about ten seconds. A man with no working set still learns it by mouth.",
  "A man a halter holds without turning is wanted. The Foundry sends its nearest machine to pick him up and carry him off its edge of the field. Shoot the carrier and he is dropped where he is, until another comes.",
  "Try it: the battle set-up screen has HALTERS under DRONES. Set it to Many against any army and the first pack is up in about a minute."]},
 {edition:'7.330',title:'The halter',date:'2026-12-09',lines:[
  "The Foundry has a new machine, and it does not kill. The halter is a small four-rotor drone that crosses the field 350 m up, where nobody hears it, then drops on one man with its rotors nearly stopped. He has about a second's warning before it is on his head.",
  "It clamps on and works its way in through whatever his helmet leaves uncovered. A high-cut helmet leaves the temples and the back of the neck; a full shell leaves almost nothing. In about a minute and a half he is one of four things: the Foundry's soldier, a broken man who is no use to anyone, dead, or held helpless on the ground until the Foundry comes for him.",
  "A man can fight it. In the first two seconds his own hands are on it, though alone he rarely wins. A mate beside him can undo his chin strap and pull helmet and halter off together, and if he is quick enough he breaks it on the ground.",
  "A man it has taken gets up, walks back to his section calling one of them by name in his own voice, and opens fire from among them. His old mates take him for one of theirs until he shoots, and those who knew him best take longest to shoot back. They learn: after the first, a man with that thing on his head is shot on sight.",
  "Try it: any battle against the Foundry from its year four on (the first pack goes up 40 to 90 seconds in). Follow one in the free camera from its climb to the drop."]},
 {edition:'7.329',title:'What grows',date:'2026-12-09',lines:[
  "Trees and grass now follow the same climate as the rock. Up a mountain the trees thin out and stand shorter and more crooked as the summers cool, and end at a treeline, where the warmest month averages about 10 C.",
  "Above the trees come the bushes, which go a few hundred metres higher, then open turf. The grass grows shorter the higher it is, and near the tops it breaks into patches among bare stones.",
  "The mountain pass is entirely above its treeline: it has lost its conifers, and with them the cover and concealment they gave. A soldier there is seen from much further off, and the stones are loose underfoot.",
  "Warm, low country is exactly as it was.",
  "Try it: a battle placed on the pass (open, treeless, stony tops), then one on the granite mountain to its south-east, where the whole climb from forest to bare stone fits in one map."]},
 {edition:'7.328',title:"The country's rock",date:'2026-12-09',lines:[
  "Every hill used to be the same rock: level beds standing as buff cliffs in rings round every slope, at the same spacing, whatever the country. Now the rock belongs to the place. The foothills are limestone and sandstone in beds, the higher ranges schist and slate, and the heart of the mountains granite and gneiss.",
  "Only bedded rock steps, and its beds are no longer all alike: thick ones and thin ones, gently folded, so a line of crag climbs and drops across a hillside instead of ringing it. Granite and gneiss stand as slabs and buttresses split by gullies along their joints. Schist and slate stand in ribs along the grain of the range.",
  "The climate decides how much rock shows and what colour it is. In a wet, green country only the strong beds stand; the weak ones lie under grass, ledges are green, and the faces are grey and water-streaked. The same rock under a desert stands bare in buff and brown with dark varnish. High up, where summers are too cold for much to grow, more of it is bare.",
  "The high ground carries the marks of ice. Above the old snowline the heads of the valleys are corries, a level floor under a steep back wall, most of them facing north-east; the bigger valleys below them are wide and U-shaped.",
  "Try it: a battle placed on the pass in the mountains (grey gneiss slabs, corries), then one in the eastern foothills (a few limestone crags in green country). The men, vehicles and routes meet the new ground as it stands."]},
 {edition:'7.327',title:'Keyed',date:'2026-12-09',lines:[
  "Some militia soldiers were drawn with a see-through upper body: no trunk, shoulders or upper arms, only their kit hanging in the air. They have their jackets back.",
  "The green caps over the lights along the top now move with the voice of the man talking. A cap is a faint thin line while his switch is down and he says nothing, and it brightens and thickens with every syllable, pausing between words and at commas.",
  "A calm report flickers low and evenly. A man under fire is louder and more ragged, and his cap shows it. The line your own radio is playing follows the actual sound in your ears.",
  "The radio lamp at each side's end of the strip wears the same cap, for the loudest voice on that side's nets.",
  "Try it: any skirmish, and watch the top strip in the first ten seconds, when every squad sends its report, and again when the firing starts."]},
 {edition:'7.326',title:'Stars',date:'2026-12-08',lines:[
  "The night sky over a battle is now the real one: forty-two thousand stars where they stand for the battle's place, date and hour, as bright and as coloured as an eye sees them, with the planets, the Milky Way and the zodiacal light. The Pole Star stands as high as the place's latitude.",
  "The Moon is a ball lit by the Sun: its true place, phase and tilt, its seas, the earthshine on its dark part, and a glare that drowns the stars near it. Eclipses of the Sun and of the Moon come when they really would, and the battle darkens with them.",
  "Meteors fall, the same ones for every watcher and every radio: more before dawn than in the evening, and in showers on their nights. The aurora stands where the ionosphere puts it, and comes overhead in a great magnetic storm.",
  "The sky now reaches the equipment. A solar flare's radio burst raises the noise on the sunlit side for some minutes. On a summer afternoon a station a thousand kilometres off can break in on the low VHF. An eclipse opens the low HF bands as evening does. A meteor's trail carries a ping far over the horizon.",
  "In a great magnetic storm a compass swings by degrees, a GPS receiver can lose satellites under the aurora (and on evenings near the magnetic equator, storm or none), and far enough north the mains go out everywhere at once.",
  "Lamps reach the sky too. A lit town takes the faint stars from the sky over it and stands as a pale dome on the horizon from kilometres off. A district with its power down has its stars back, snow on the ground makes the glow several times stronger, and a flare washes the sky out while it burns.",
  "Try it: any battle at night, and look up for a few minutes. Press F7 for the sky card: it now says what is up, how many meteors an hour, what the lamps take from the sky, and what the sky is doing to the radios, GPS and a compass."]},
 {edition:'7.325',title:'Heard twice',date:'2026-12-08',lines:[
  "Soldiers no longer pour fire into the edge of the map behind them, or into their own men beside them, when a fight starts.",
  "A man who hears a shot he cannot see sometimes gets it badly wrong, as real ears do: he hears it behind him when it came from in front, or takes the crack of a bullet passing him for the gun. Before, his section took the nearest such guess as the enemy and fired on it, often for most of a minute.",
  "Now a section treats a place as the enemy only when someone has seen him there, or two of its men heard the shots from there. One man's hearing is something to face and watch, not to shoot at. Anything seen is fired on as before.",
  "Smoke made it worse, because in smoke the men can only listen. That is mended too, and the area fire they do lay now lands near the enemy twice as often.",
  "Try it: a small woodland skirmish (180 m) by day, and watch the first minute of firing: the area fire goes towards the enemy, not into your own corner."]},
 {edition:'7.322.1',title:'Mends',date:'2026-12-08',lines:[
  "At the airbase a helicopter's crewman no longer walks under her tailplane and stands there all day. The ground crew's ways now go round her real body, so her crew get aboard and she flies.",
  "A skirmish on a twelve-kilometre map now lays its ground. It stopped with an error at about ten kilometres.",
  "With the roll of names on, a man's helmet, his heart and his headset are his own again. Renaming him used to give him another helmet (and so another walking speed) and another heart. A man from a campaign's roll, a place's register or the battalion's files now keeps his own heart and voice from battle to battle.",
  "When a section is ordered out of a vehicle while it is still getting in, the men walking over stop, and a man halfway through the door comes straight back out. Before, they climbed in after their mates had got out, and could sit there alone under fire.",
  "Try it: the airbase in the afternoon; follow HAWK 5-1's crew out to her. Or a battle with carriers: watch a section get in, and what happens when the shooting starts."]},
 {edition:'7.322',title:'Among their own',date:'2026-12-08',lines:[
  "Kleiland's men now serve together. About one rifle section in twelve on the Compact's side is a Kleiland section: nearly all its men are from Kleiland, with the odd man posted in from another coast.",
  "Inside the section they speak German out loud: contact calls, grenade and smoke warnings, drills, cries for a medic, head checks, grumbles and swearing. On the radio up the chain they use the Compact's English, and a man posted in from elsewhere keeps to English.",
  "They speak with a German voice (Thorsten-Voice, an open German voice), read by the game's own German rules. His card says it: From Kleiland, the Kleiland section.",
  "The men of Haute-Grève and the valleys now have a Romance lilt in their English, and every army's men talk at the same natural speed, so no one gabbles or drawls because of whose voice he borrowed.",
  "Try it: with the sound on, find the section whose cards say the Kleiland section, and listen when it comes under fire."]},
 {edition:'7.321',title:'What a slip costs',date:'2026-12-08',lines:[
  "On a soft bank a soldier kicks the heel or toe of his boot into the earth, so he stands on a small flat step he has made, not on the slope itself.",
  "How careful he is on his feet now depends on what a fall would cost him. On a grassy ditch bank a slip is a bump onto his backside at the bottom and a few seconds lost; above a drop it could be his life.",
  "So under fire he goes over a damp bank quickly on his feet, and sometimes slips. In no hurry he goes slower, and often puts a hand down. Above a crag on a snowy mountain he is more careful than before.",
  "Over the same banks the sections now spend half the time they did, and far less of it on their hands with their rifles out of reach.",
  "Try it: a woodland battle with armour, and watch a section under fire go over the roadside ditches on its feet."]},
 {edition:'7.320',title:'Let it hang',date:'2026-12-08',lines:[
  "A soldier going over a ditch's bank on his hands no longer slings his rifle over his head onto his back for it. He lets it drop on its sling in front of him and grabs it again at the top.",
  "Slinging it and getting it off his back again took him about two and a half seconds each time, standing still for the first part. Letting it hang and taking it back takes under a second, so he is over the ditch sooner and has his rifle up sooner after it.",
  "Where the ground is easy enough that one hand on it will do, he keeps his rifle in the other. On the woodland maps' grassy ditch banks that is rare: they want both hands.",
  "On a long climb, up a crag or a mountainside, his rifle still goes onto his back, where it would swing and catch hanging in front.",
  "Try it: a woodland battle with armour, and watch a section cross the roadside ditches: the rifles hang in front of them on the banks."]},
 {edition:'7.319',title:'From the bank',date:'2026-12-08',lines:[
  "Soldiers at their fire positions on a ditch's bank now fire from it. Before, a man standing still on a steep bank was treated as if he were about to take a step, so he put his hands down and slung his rifle, and could not shoot the enemy in front of him.",
  "Standing still, a man now stands on the step he has already taken: if it holds him, he stays on his feet with his rifle in his hands. Where it will not, he lies down on the bank, if lying holds him there, and fires from it.",
  "In a fight, a man sent along or across a bank his feet will not manage goes on his belly instead of scrambling upright with his rifle on his back. Out of a fight he still scrambles over as before.",
  "A rifle slung for a scramble now comes off his back as soon as he has his feet again or is lying down, not only when he next tries to fire.",
  "On a woodland battle, from the same moments of one fight, men fired nearly half as many rounds again from the banks, and spent a quarter less time in contact with their rifles on their backs.",
  "Try it: a woodland battle with armour, and watch a section take up its fire positions along the roadside ditches once contact starts."]},
 {edition:'7.318',title:'What sets it off',date:'2026-12-08',lines:[
  "A second look at every alarm: what really sets it off, what stops it, and what you see while it sounds.",
  "Car alarms are of two kinds. A factory alarm watches its doors and the air in its cabin, so it sounds for a round through the body, a blast close enough to bow its glass, or a fire inside. It no longer sounds for a shot nearby, a man climbing over the bonnet or a blast down the street. An aftermarket siren has a shock sensor and still answers all of those.",
  "A sounding car flashes its four indicators in time with its horn, and they light the street at night. A shop's bell box has a blue strobe that keeps flashing after the sounder has given up. A fire alarm's red beacons flash together.",
  "A car shot through the engine bay loses its battery: its alarm and horn go dead. A siren with its own battery takes that for a thief and sounds, in the dark.",
  "Parked cars can now catch fire, from a shell burst or from the car burning beside them. A burning car sets its alarm off at once; a minute or two in, its horn shorts and blares by itself in fits, then falls silent. It stays where it was, burnt out, and is still cover.",
  "A shut shop or works is set off by its windows breaking, sounds for 15 minutes up to three times, and is dead if the town's power was off before the battle. A soldier who stays under the siren inside for a few seconds breaks it; the bell box outside keeps going.",
  "A fire alarm in an office, a school or a works now keeps sounding after the smoke has cleared, as a real one does until someone resets it. A house's smoke alarms still stop when the air clears.",
  "Try it: a night battle in a town with parked cars. Drop a shell in a street and watch which cars flash, then look for the blue strobes."]},
 {edition:'7.317',title:'Across the ditch',date:'2026-12-08',lines:[
  "Soldiers no longer crawl along the banks of ditches. On woodland maps the roadside and drainage ditches have banks steep enough that a man goes up or down them on his hands, and men had been making their way along those banks for minutes at a crawl.",
  "Where no way up a bank was safe for his boots, a man zig-zagged along it instead of going over. Now he goes straight across, on his hands if he must.",
  "His route priced steep ground in two-metre squares, so a ditch's floor could be priced as its bank and its bank as the field beside it. Now every metre is priced by its own ground, and a route along a ditch keeps to its floor.",
  "A man who found himself on a bank steeper than he trusted could take no step at all, not even the one back down. Now a step onto better footing is always taken.",
  "On a woodland battle the time men spend on ditch banks fell by four fifths, and the longest stay on one from eight minutes to under one: a man in a fight, keeping to his fire position.",
  "Try it: a woodland battle with armour, and watch a section cross the roadside ditches near its start: down, across and up, a few seconds each."]},
 {edition:'7.316',title:'What the side knows',date:'2026-12-07',lines:[
  "Every side now starts with a brief: where the enemy was seen from the air an hour before, what the last patrol saw, what the enemy means to do, and by when the mission is wanted. Every man is told it, so a section sent in at any moment starts from what its side knows, not from nothing.",
  "The company commander passes on what reaches him. A sighting from one section goes out on the company net, and each section leader passes it to his men. Before, only the section that had a contact knew of it; now the whole side does within about ten seconds.",
  "At the start the company commander says the brief on the net in his side's own language: the Line's in Russian.",
  "The Foundry's machines talk over a datalink. On their net you hear a modem's burst, and the comms panel shows what it carried.",
  "Men talk to each other. One who drops an enemy says so; after a near miss a man says it was close and his mate answers; men short of ammunition say so; in a long wait men grumble about the cold, the waiting or a smoke, until they are told to shut up.",
  "After a contact the section commander waits for his men to stop firing, then asks if everyone is all right, and each man answers for himself. A man the question never reached, too far off, under the firing or with his heart pounding, does not answer, and is called by name.",
  "How a man speaks depends on him: a calm, trained man keeps to the book, on the net too; an untrained or frightened one gets loose.",
  "A voice carries as far as it would where the listener stands: a shout carries much further across a quiet field than down a street.",
  "The coalition has men from Haute-Grève, on the French shore. They speak English with a French accent, and French among themselves.",
  "Grid references now work on maps larger than a kilometre.",
  "Every side's aircraft and batteries now speak with their own men's voices: a Zarechye pilot checks in in Russian, a Compact pilot in his own accent, and the Foundry's aircraft send a datalink burst. Before, they all had the same American voice.",
  "Try it: in a woodland skirmish, open the comms panel at the start to hear the brief, then stay near a section after its first contact and listen. With full fire support, listen for the air strike."]},
 {edition:'7.315',title:'Pace',date:'2026-12-07',lines:[
  "A section's leader now chooses how his section moves and how fast, from what he believes is on the ground ahead and how long his task can wait.",
  "Told of nothing, a section walks in a wedge. Told of an enemy a few hundred metres up its route, it goes in travelling overwatch, one fire team 30 m behind the other to cover it, and nearer still by bounds. Wanted somewhere soon, or with mates under fire, men with the breath for it run.",
  "It is a judgement, not a timer. A leader thinks again only when something tells him to: a new order, a new word of the enemy, contact, his men out of breath, or a minute and a half gone by. He answers bad news at once and good news only after a minute, and in contact he keeps bounding until a minute has passed with no enemy close.",
  "Bold leaders and careful ones choose differently on the same ground, so no two sections change step together.",
  "A section on the move keeps to its slowest man: men who get ahead ease off until the rear catches up, so a section no longer strings out over a hundred metres.",
  "Vehicles weigh it the same way. A crew that believes an anti-tank team is up its route creeps; one in no hurry keeps its fighting pace; once hit, it drives as fast as the ground lets it.",
  "A section no longer walks into a river it cannot cross: it holds on the bank and says No way. A company commander no longer sends his men at an objective across water with no bridge or ford.",
  "The section card says how a section is moving (in overwatch, at a run), and hovering over the card gives the leader's reason.",
  "Try it: in a woodland skirmish, watch the section cards once the first contact is reported, and hover over a moving section to read why its leader moves it that way."]},
 {edition:'7.314',title:'What he expects',date:'2026-12-07',lines:[
  "A soldier now keeps what he has seen, heard and been told of an enemy he can no longer see: where he saw him last, where a shot came from, where a mate called him, where his section's contact is, and where his brief put the enemy. Before, it was forgotten in ten or twenty seconds.",
  "Each belief ages as it should. The enemy may since have gone anywhere he could walk, so an old word points at a wider place, and the longer nothing more is heard the less sure he is that anyone is there at all. A word of a man in the next room stays pressing for minutes; a report of a section a kilometre off leaves him calm.",
  "It changes what he does. He counts it in the time he feels he has. Expecting contact within seconds, he carries his weapon at the high ready; within a minute or so, at the low ready. When nothing else needs his eyes he watches the place, and glances over his shoulder at one behind him.",
  "Told of a rifleman 30 m behind him who drops out of sight and stands up again 20 seconds later, a man now makes him out within ten seconds about twice as often as before.",
  "His record shows it under Frame of mind: what he expects, where and how long ago he learnt of it, and what he is doing about it.",
  "Try it: in a skirmish, after the first shots, double-click a man whose enemy has gone to ground and read Expects; or watch a section that has lost sight of the enemy keep its eyes on where he was."]},
 {edition:'7.313',title:'Frame of mind',date:'2026-12-07',lines:[
  "Every soldier now has a frame of mind: the time he feels he has before what is in front of him can hurt him. Rounds coming in, an armed enemy close and facing him, the infected closing on him, or a racing heart make it short; a quiet hedge with the enemy far off makes it long.",
  "A man with time takes it. A marksman 300 m from anyone who could hurt him holds his aim a moment longer for a steadier picture, and his first round is about two and a half times as likely to land on the man. Close in nothing changes: in a house a man fires as fast as he did.",
  "A man nobody has found yet does not give his place away for a poor chance. He keeps his sights on the enemy and waits for a better shot: the man standing up, stopping or coming closer, or the fight starting round him. Told to fire, he fires.",
  "A held shot is a shot that may not come. The man may move off before it goes, or a mate step into the line, and the round is never fired.",
  "His record shows it under Frame of mind: the time he feels he has (unhurried, steady, quick, hasty or frantic), why, and what he did with his last round.",
  "Try it: THE ARENA, The yard, Open floor, two against two, and watch a rifleman settle his aim at 225 m; or double-click a marksman in a skirmish as he engages and read his record."]},
 {edition:'7.312',title:'Engines heard',date:'2026-12-07',lines:[
  "Soldiers now hear engines. A man hears a running vehicle by its note, the beat of its cylinders firing, and the harmonics over it, as loud as the ground and the buildings let it reach him, against the din where he stands and whatever is over his ears.",
  "An engine he hears is placed as a shot is: its bearing by his ears, a little less sure than for a sharp crack, and its range by how loud it is. He turns his eyes to it, and his section learns of a vehicle heard.",
  "He does not place his own side's engines this way, nor one he can already see. At night a man with his back to an idling carrier 120 m off hears it in half a second and turns to it; before, he never did.",
  "In a skirmish, ground now scores only while the other side cannot fight for it: a held sector earns its points only while no enemy soldier or crewed gun has it within reach and a clear line of fire.",
  "A skirmish no longer ends when a side reaches a points total. It ends when a force is gone or breaks, or at the time limit, when the points decide. The objectives panel says \"Scores while out of enemy fire\". Other kinds of battle keep their counts.",
  "Try it: a skirmish at night with vehicles; put a man with his back to an idling enemy carrier a hundred metres off and watch him turn to it. By day, watch the sector points stand still while the enemy can shoot across a sector."]},
 {edition:'7.311',title:'On the boom',date:'2026-12-07',lines:[
  "The camera behind a vehicle now swings round it. Dragging used to turn the camera's head where it hung behind, so a quarter turn showed the field beside the car and a half turn the road behind it. Now the camera is on a boom from over the roof, and the drag takes it round the side, to the front and over the top, with the vehicle in the middle of the picture all the way.",
  "The wheel brings it nearer or takes it further out. Its length suits the vehicle: about 6 m for a motorcycle, 9 m for a car, 13 m for a tank, far more for a lorry and trailer or a ship.",
  "It stays out of walls and the ground. Swung towards a house beside you, it comes in and stops just short of the wall instead of going through.",
  "It follows a turn a moment late, so you see the car swing. Left where you put it, it stays while the vehicle stands still and drifts back behind once it moves off.",
  "Try it: look at a vehicle (I), B until it says behind the vehicle, and drag round it; or take a car on the circuit and drive past the pits."]},
 {edition:'7.310',title:'Their wits',date:'2026-12-06',lines:[
  "Enemy soldiers fire sooner at close quarters. In a house the first round now comes about 0.6 s after a man makes you out, where it took 1.5 s; in the open at 44 m, about 2 s where it took nearly 5.",
  "A man in a rush or an assault stops for an armed enemy he can see within 20 m and fights him, instead of sprinting past him, and a section down to its last men fires between its moves.",
  "Attacks hold together. A company no longer abandons an attack for want of fresh reports, or chases the guesses a passing round's crack makes, and its engineers go with their sections.",
  "Riflemen shoot at a commander up in his hatch or a gunner at an open mount, and a round that reaches him wounds him. They no longer stand pulling the trigger at armour they cannot hurt.",
  "Try it: drive a Kestrel with its commander up past an enemy section in the open, then again closed down."]},
 {edition:'7.309',title:'In the smoke',date:'2026-12-06',lines:[
  "Smoke and dust are lit by the street lamps, fires and flashes at night. They had only the moon and the sky's light, so a shell's dust in a lit street hung as a black curtain, and a muzzle flash or a live wire's arc inside it lit nothing but its own spark.",
  "Now dust under a street lamp glows grey, a rifle fired in smoke lights the smoke round its muzzle, and an arc on a fallen line flashes the whole cloud. The light falls off with distance as it does on the ground, so the smoke next to a flash is brightest.",
  "Try it: a night battle in a lit town, a shell on a power line or a firefight in smoke, seen from close by in the free camera."]},
 {edition:'7.308',title:'Glass and windows',date:'2026-12-06',lines:[
  "Windows are clear glass now. Looking straight in you see the room behind; at a slant the glass turns into a mirror of the sky, the street and the houses across the way, and the sun and the street lamps glint in it. The glass used to be dark and drawn into the walls, so windows looked bricked up.",
  "Every floor of a house has its own light. A room upstairs by day is as dim as a room is, a few per cent of the light outside, where it used to be as bright as the street.",
  "At night the flats and bedrooms upstairs have their own lights too, and a lit room lights only its own floor. A lamp downstairs used to light every room above it.",
  "A light switched off, or a door opened, now changes the light of its own house only, without the pause it used to cost in a big town."],
  try:"Start a skirmish at night with GROUND set to a grown American town and look along a street of houses from the free camera; then by day go up close to a window and move round it to watch the glass turn into a mirror."},

 {edition:'7.307',title:'On the line',date:'2026-12-06',lines:[
  "A tank's coaxial machine gun no longer fires out of the side or the back. It sits beside the main gun, so it now shoots only along the line the turret is pointing, at what is on that line.",
  "Men beside or behind a tank are for the loader's or commander's gun on the roof, which turns on its own, or for the turret to come round to."],
  try:"In the sandbox put a tank facing an enemy tank, with riflemen beside and behind it, and watch the coax fire only down the gun's line."},

 {edition:'7.306',title:'Fine cliffs',date:'2026-12-06',lines:[
  "Close to, the mountain cliffs are now drawn on ground a metre fine, not three: a cliff's edge against the sky is a clean line, and the step from face to ledge is sharp where it used to be a row of teeth.",
  "Only the ground near you is drawn that fine. The nearest cliffs are drawn first, a few at a time, so turning to a new cliff may show it sharpen over a moment.",
  "The grass and the snow stand on the cliff as it is drawn, and the dug ground (ditches, road beds, ploughed fields) is drawn at its full half metre close by."],
  try:"On the atlas, start a battle on the pass between the Four Valleys and the Low Valley in February, take the free camera to the foot of a cliff, and look up at its edge."},

 {edition:'7.305',title:'Live wires',date:'2026-12-06',lines:[
  "A power line cut by a shell can hang from its pole, swinging in the wind, its end a man's height off the ground. Walk into it and it is live. In dry boots a man takes a few milliamps: his legs lock and he falls clear. In the rain his boots give way to it and it kills him.",
  "A line arcing on the ground now lights the ground round it, blue-white and orange, in flashes that men see by and are dazzled by at night, and each crack is as loud as its arc is strong.",
  "The black 400 V cables to the houses can be cut by a burst too. Near the transformer the cut draws so much current that the fuse blows at once and the street goes dark. Further out the fuse never sees it, and the cut ends lie live in the street.",
  "Choosing the GRID's state in the setup no longer moves the power lines: the same battle lays the same lines, only in a better or worse state. A battle in the war is wired for the war's own towns and villages in it."],
  try:"Start a skirmish at night at 1000 m, in the rain, and shell a power line in a street: watch the arcs light the houses, and see which ends hang from the poles."},

 {edition:'7.304',title:'Rock bands',date:'2026-12-06',lines:[
  "In the mountains the hard layers of rock now stand as cliffs: a wall some twenty metres high, a ledge along its top, then the next wall, stepping up the hillside the way bedded limestone and sandstone do. They used to be drawn as smooth, even ramps.",
  "The cliffs are drawn in their own layers and cracks, with snow lying along the ledges and on the rock's steps in winter, and broken rock at their feet. Where a hard layer caps a hill, the hill now has a flat top over a cliff.",
  "The ledges are gentle ground, so trees grow on them, and the hedges keep back from their edges."],
  try:"On the atlas, start a battle on the pass between the Four Valleys and the Low Valley, once in February and once in August, and look along a hillside from the free camera."},

 {edition:'7.303',title:'The grid',date:'2026-12-06',lines:[
  "Power lines are laid the way a real network is built: the 11 kV line runs along the main roads to a few transformers, each placed among the houses it feeds and sized for them, and each feeds its own streets on low black cables. A fault now puts out only what it should: one street, the houses on one transformer, one branch of the line, or the whole district if nothing smaller can clear it.",
  "The poles carry their hardware: cross-arms and insulators, stays where a line pulls, fuses that hang open when they blow, and transformers hung on their pole or standing on a platform between two. The wires sag between the poles and swing in a strong wind.",
  "A line brought down by a shell lies where it fell. On wet grass it draws so much current that the line's protection switches it off at once. On a dry road, sand or frozen ground it draws too little for anything to notice, so it stays live, sparking now and then. Men who see it keep away. A man standing beside it in his boots feels nothing; one who lies down next to it, or on it, can be killed."],
  try:"Start a skirmish at night at 1000 m and look along a street for a transformer on its platform. Then shell a power line: watch where the wires fall, whether the lights blink, and whether the wires on the ground spark."},

 {edition:'7.302',title:"The country's name",date:'2026-12-06',lines:[
  "A skirmish of 1000 m or more is fought over country, and now says so: the card on the right reads THE COUNTRY ROUND and the name of the biggest place in view, where it used to name a factory belt or a rail quarter that was never there.",
  "The street lights and power lines follow the places you can see. A city's streets are lit lamp after lamp, a town's a little less, a village's on every other pole, and country with no village in it is dark. None of these towns has been fought over yet, so their lights are working when the battle begins.",
  "The battle itself is unchanged: the same seed gives the same ground, men and weather as before."],
  try:"Set the map to 1000 m or more and start a skirmish at night: read the card at the top right, then look at the town's streets."},

 {edition:'7.301',title:'Bare slopes',date:'2026-12-06',lines:[
  "Mountains are no longer strewn with grey boxes. Every patch of rough ground used to get six boulders wherever it lay, on cliffs too: the pass in the Four Valleys had over sixteen hundred of them.",
  "What lies on a mountain now is rock that has fallen from its crags, each block where its fall ran out at the foot of the slope; in winter most of it is under the snow. Hedges and their banks stop where the ground is too steep to farm.",
  "On a pass you may find an old position from the War of the Passes: two or three sangars of dry stone on a brow, open at the back, built where a man could see the way up. They are low now; twenty-three winters have brought part of every wall down."],
  try:"On the atlas, start a summer battle on the pass between the Four Valleys and the Low Valley: look for blocks of rock at the foot of the crags, and for the old sangars on a brow."},

 {edition:'7.300',title:'Both ears',date:'2026-12-06',lines:[
  "The radio now plays both sides at once, one in each half of your head: our net on the left, theirs on the right. Two voices at once are two people in two places, and you can follow both, as a signaller does with a net in each ear. Honest, in the director, keeps to our own net.",
  "Within its half, each station is where its man stands: one ahead of you, or under the middle of the view, a little off the middle; one off to the side, at your ear; a far one a little quieter. They move as he moves and as you turn the view.",
  "It works on speakers as well as on headphones: the near side is louder, as the world's own sounds are panned, and on headphones the far ear also hears it a fraction of a millisecond later, as a real head does.",
  "The SOUND settings (the gear by the level) have a new RADIO part: turn the two halves off for our own net only, in both ears, as before; swap which side is on the left; put a side's stations all at its middle, or wholly in one earphone; choose how much quieter a far station is; and set the radio's level, now kept between visits.",
  "The names that hung under the top bar while men talked are gone: they covered the FULL, CLEAR and BARE buttons. Hover over the radio lamp beside the lights to see who is on the air."],
  try:"Any battle with RADIO on (the top bar): in the first seconds every section reports, blue's on your left and red's on your right. Then open SOUND, RADIO, and try 'In its earphone only'."},

 {edition:'7.299',title:'Edge to edge',date:'2026-12-06',lines:[
  "Grass now reaches the edges of the screen. It had been cut short at the sides when you looked down or leaned, most of all on a slope and in the far field below you: looking down a steep hillside, a fifth of the grass in view was missing. It is all there now, and looking down takes about half the drawing it did.",
  "Building waits until you ask. Looking at the ground no longer offers a sandbag wall, and an E pressed near the ground no longer marks one and spends the section's stores.",
  "TAB opens the build menu: a sandbag wall, a hasty wall, a fighting position, a gun position, or a sandbag to fill. The number keys or the mouse wheel choose, E builds it where you look, and TAB puts the menu away. Once a work is marked, the menu moves on to filling its bags.",
  "/ keeps the list of keys up at the bottom of the screen, and / again puts it away. The game remembers which you chose."],
  try:"Take a man on a grassy hillside (F), look down the slope and lean with Q and E: the grass runs to the edges. Then TAB, choose with 1 to 5, and E on the ground a step ahead."},

 {edition:'7.298',title:'The brief',date:'2026-12-06',lines:[
  "The ? on the top bar opens a commander's brief written for the battle you are in, no longer the one written for the first street map, and it is given as orders are given: at the ground, a paragraph at a time.",
  "It stands as a column at the left with the battle beside it, a headline for each paragraph: ground, situation, mission, execution, support, signals. → or Space goes on, ← goes back, or click a headline. The camera flies to what each paragraph is about and marks it on the ground: the map's edge and the wind, the enemy reports, the objectives, each section's route, the vehicles, the net.",
  "The enemy is as your company commander knows him: only what has been seen or heard, each report drawn as wide as its error and fading as it ages. Click a section, an objective or a vehicle in the brief and the camera goes to it.",
  "Open it again in the same battle and it begins with what has changed since you last looked: first contact, men down, objectives, new tasks, fire missions fired. → on the last paragraph, or Esc, returns the camera to where you had it, and the battle carries on if it was running.",
  "The mission card gives the battle's real length (it said 9 minutes whatever the operation ran). The number keys 1 to 9 select the section cards in their places (3 did nothing in a generated battle). A section card no longer says \"Moving — moving\".",
  "Two objectives never share a name. A hill is named by its height, and two hills of the same height were both \"HILL 30\"; now they are N. HILL 30 and S. HILL 30 (or W. and E.), on the map, in the brief and in the reports. On a skirmish of 1000 m or more the brief names the country you fight in, not a town district."],
  try:"Any battle: press ? on the top bar at the start and step through with →. Close it, let the battle run to the first shots, and press ? again."},

 {edition:'7.296',title:'On air',date:'2026-12-06',lines:[
  "You now hear the battle through a camera by default, as in filmed clips: its microphone overloads on a close shot and its level dips after it. A new icon on the top bar, beside the sound gear, swaps it for a plain ear and back. The SOUND panel's check is the same switch.",
  "The blue and red lights along the top are each squad's fire light. Beside each side's row there are now small lamps for what that side has: its radio, its aircraft, its drones (spotters, droppers, strike drones), its mortars and guns, its vehicles. A lamp is dim while none is up, lit while one is, flashes when one acts, wears a red ring when one is lost and is struck through when none is left.",
  "Who is talking: the squad's light gets a green cap while it speaks, and the radio lamp's own detail lists who is on the air now, with callsign, name and net, the one your radio is playing marked.",
  "Hover over a lamp for the detail. Click a drone lamp to look through its pilot's eyes, the vehicle lamp to look from the one that fired last, the radio lamp to look through the man talking."],
  try:"Any skirmish with drones and fire support: the lamps light as the drones go up and the guns answer, and at the start every squad sends its report, so the radio lamp's list is at its longest."},

 {edition:'7.295',title:'Same keys',date:'2026-12-06',lines:[
  "The same keys wherever you step into somebody's place. F takes over and F gives back: a soldier, a vehicle's wheel, a ship's helm, and the helicopter or the fighter in the air viewer's films (P still works there too). E uses what your man looks at, within his reach: take it up, put it down, fit it, load it, ask.",
  "Every prompt now looks the same: the key as a cap, what it does now in large letters, the state of things under it in grey, and the other keys in a row beneath. Lines of keys keep to the part of the view no panel covers, wrapping or moving up rather than running under one.",
  "At the range, a table you look at but cannot reach shows a grey E and 'a step closer'. Before, the line offered E there and E did nothing.",
  "Some labels on the screen (your man's name and rounds, the war map's towns, the night-vision marks) had never been drawn in the interface's font: they came out in a small plain one. They are now.",
  "A ship's views are named as hers: her bridge wing, and astern of her."],
  try:"At the range: take up a rifle with E, walk to a table and lay it down with E. At sea: look through a ship (I) and press F for her helm. In the air viewer's helicopter or fighter film, press F."},

 {edition:'7.294',title:'The flat map',date:'2026-12-03',lines:[
  "If the game had taken to opening on a flat, bare-looking map that crawled along at a fraction of real time, this is the fix. Your browser had remembered the 2D map, and every load opened on it with nothing on the screen to say so.",
  "Two things made it remember: the 2D/GL button, which kept whichever view you last picked, and, wrongly, a moment when the browser lost the 3D view because its graphics reset.",
  "The 2D map is far too slow for today's battles. On a 1.5 km skirmish each of its pictures takes a third to half a second, and the battle may move on only a little with each picture, so it ran at about a fifth of real time.",
  "The game now always opens in the 3D view, and what your browser had kept is cleared the first time this edition loads. The button still switches the view, for this page only. If the browser loses the 3D view, or cannot draw it at all, a line at the top of the screen says so, and that reloading the page may bring it back."],
  try:"Load the game: it opens in 3D. The GL/2D button is with the view tools at the bottom right of the map."},

 {edition:'7.293',title:'The short way',date:'2026-12-03',lines:[
  "The battle's quick check of what a man can see works again. Since The range (7.203), every man's every line of sight went the long way: each check tested every wall, tree and vehicle near the line one by one. The quick check, which stops at the first wall it meets, had quietly switched itself off in every battle.",
  "It switched off because the range's targets were added to the things a line can meet without saying when there are none about. The quick check stands aside for anything it cannot account for, so it stood aside everywhere, range or not. The range's targets now say when none is near a line, and the quick check answers again.",
  "Nothing in the battle changes: the same battle runs the same to the bit, only sooner. In the page, 14 squads against 60 now keep up with real time before they meet (34 ms a step, from 41), and once men are fighting the battle's own work on sight lines about halves. Run outside the page, where no helper threads take the sight lines, the same battle runs ten times faster."],
  try:"Any battle, and the bigger the better: start one with many squads a side. On the range, rounds still strike the sheets, plates and pop-ups as before."},

 {edition:'7.292',title:'Off the page\'s back',date:'2026-12-03',lines:[
  "The game no longer freezes for most of a minute as it loads. On Windows your browser draws the 3D view through Direct3D, whose shader compiler takes half a minute over the view's biggest shaders. The page used to wait for each in turn and answered nothing. Now they compile in the background, all at once, and the page carries on.",
  "While they compile, the battle is already under way: the panels, the orders and the minimap work, and a card where the 3D view will be says how many shaders are left. The view comes on by itself when the last is done, and the GL… button gives the 2D map at once if you would rather not wait.",
  "On a first load on this machine the battle came up after 16 seconds instead of 36, and the page answered from then on, where it used to stay frozen until 56. Building the map still holds it for about ten seconds. A second load is quicker still, as the browser keeps the shaders it built.",
  "The motorway across the big maps is laid out four times faster, and it is exactly the same road."],
  try:"The card shows when the browser has not built these shaders before: load the game in a browser profile that has never run it, and click about while the card is up. The panels answer, and the 3D view comes on by itself."},

 {edition:'7.291',title:'Off his ears',date:'2026-12-03',lines:[
  "A tank or carrier crewman can now take his helmet off and put it back on. Looking from a vehicle's seat, press 3: the man there reaches up with both hands, lifts the helmet off and sets it in his lap, or takes it up and pulls it on again. It takes him two to three seconds, and he finishes what his hands are doing first.",
  "With his helmet off he is off the crew's intercom both ways: he hears no orders and his words reach nobody. The crew go on without the words, as they do with no commander: the gunner fires on his own and the driver moves off on his own. His ears are open to the roar of the hull.",
  "The intercom and the radio still come out of the earphones in his lap, thin and faint, like a voice from headphones left on a desk. The low half of the voice is gone and only its consonants come through, and in a closed hull they ring off the walls. The big cups of a crewman's helmet leak more than a small earphone on the ear.",
  "In a vehicle's seat you now hear the battle through the helmet of the man there: under its cups while it is on, open once it is off. Before, the seat heard the battle open, as if nobody in it wore a helmet."],
  try:"In a battle, select one of your tanks with the sound on, press I to look from its commander's hatch and B for the gunner's sight. Press 3 to take his helmet off and hear the intercom from his lap; 3 again puts it back on."},

 {edition:'7.290',title:'Through the gaps',date:'2026-12-03',lines:[
  "Men now see through smoke as it is drawn. A smoke screen tears into thick lumps with gaps between them as the wind works on it. Before, the men looked through an even veil of the same smoke, so a gap you could see a man through was no gap to him, and the men on either side of it.",
  "Through a torn screen a man is made out a little more often than through the same smoke spread even: at a man's height a sixth to a quarter more light gets through the gaps than through a veil. Over the top of a screen, where the men used to see nearly clear through smoke spread thin up to 8 metres, they now meet the cloud as you see it.",
  "Two faults in the drawn smoke are gone: its thickest lumps were drawn up to a tenth lighter than the smoke they hold, and in a breeze the lumps jumped to new places every few seconds."],
  try:"Any battle with smoke: look from a man's eye at a smoke screen as the wind tears it, and wait for a gap to open."},

 {edition:'7.289',title:'His set',date:'2026-12-03',lines:[
  "Looking from inside a tank or carrier, you hear the net as that vehicle's own radio hears it. The crew's helmets are wired to the radio as well as to their intercom, so the company's net comes in under the crew's own calls, as clearly as the link from the man speaking to your vehicle allows.",
  "Before, a vehicle's seat heard all its side's radio traffic, each call as clear as it was for the man it was sent to. Now a call on the short-range personal radios is heard only if the man in the seat has one with him in the vehicle, as his own set picks it up through the walls and trees between. An aircraft's net and the other side's are not heard.",
  "A vehicle's radio hears its side's net loud and clear in today's battles: a 50 watt set picks up a man a few hundred metres off with plenty to spare. A call breaks up, or never opens the radio's squelch, only when its link is weak, and that takes more distance or more ground between than a battle of a kilometre or two has."],
  try:"In a battle, select one of your tanks or carriers and press I to look from its commander's hatch, with the sound and the radio on (K opens the radio panel): the company's reports come in under the crew's calls."},

 {edition:'7.288',title:'Carried',date:'2026-12-03',lines:[
  "Smoke from a man's eye is drawn as thick as it is. Over a house 60 metres off, a cloud was drawn thinner than the smoke it holds, a little lighter on average than it should be. Now that error is a little over half what it was.",
  "Each frame of the smoke now builds on the frames before it, so each frame needs to work out only half its pixels. That pays for working the smoke out in finer steps, and the smoke still takes the graphics card less time each frame than before.",
  "Nothing trails: when you turn or walk, or when a man walks through the smoke, what was behind him is drawn fresh, and when the smoke drifts or the cloud changes, the picture catches up within two frames."],
  try:"Any battle with artillery: look from a man's eye at a shell's smoke drifting in front of a house or the trees, and turn the view while it drifts."},

 {edition:'7.287',title:'The way',date:'2026-12-03',lines:[
  "Men find their way over a mountain. A section whose way could not be found was given a straight line to walk, over whatever lay between, crags and all: on the February pass, 12 of 138 section routes in three minutes were such lines, and four of ALPHA's men stood at the foot of a 50-degree band for two minutes and more. Now none is.",
  "A step on steep ground is priced by the way it goes. Up a crag's face is not the same as along its ledges: a man's way is reckoned by what his feet, his kit and his skill let him do in that direction, and he zigzags where that is quicker.",
  "A long route is planned coarse first, and that plan now reckons what the ground costs the man who has to walk it, not only what the enemy can see of it. It finds the way round a crag band, and guesses the rest of the way at the going rate of the country, as a walker reckons his day.",
  "A man held where his feet will not take him looks round him. After a few seconds he marks the place and the ways that will not go from there, says 'No way up here', and he and his section find another way. On the pass the longest any man stood held fell from 148 seconds to 42."],
  try:"The war map (ATLAS): place a battle in high country in winter, on autoplay, and follow a section up the steep ground: watch its men traverse off ground their feet will not hold, and its way go round the crags."},

 {edition:'7.286',title:'In the hull',date:'2026-12-03',lines:[
  "A tank or carrier crew's intercom is heard now when you look from inside their vehicle: the commander's fire command, the gunner's answers and the word to the driver to move off, each in the voice of the man who says it. Before, those words were in the vehicle's log and nobody heard them.",
  "Each man speaks into his own microphone. A crewman's helmet has a boom at his lips; the padded tank helmet has a throat microphone, which takes his voice from his neck: muffled, the hiss of his s and f nearly gone, and little of the noise round him.",
  "Under the words is the vehicle's own noise: its engine beating at the revs it runs at, and the strike of its track links as it moves. The men raise their voices over it, more on the move, and more under a padded helmet, which keeps less of it out.",
  "The airborne radar's HEADSET is heard now too. It had never made a sound: it looked for the game's sound in the wrong place and found the sound button. The crack of a plasma stroke in the hall and its charger's whine had the same fault and are heard now.",
  "A vehicle's crew are men of their own army now, named as its other soldiers are and speaking as they do. A Federation carrier was crewed by Eugene Lawson, Gilles Renard and Rasmus Sandvik, men of no army, who gave their fire commands in American English.",
  "Each crewman keeps the nature and talent he had; a Coalition crewman also has his army's length of service now, and the training that comes with it.",
  "When a lot of men are shouting, the voice makes what you hear in your own earphones first (your crew's intercom, the radar's headset), and no longer makes a line that would come too late to be worth hearing.",
  "A crew's calls come as quickly as the crew says them. Each call had a breath before it and the man's own easy pace, about three seconds of sound even for FIRE, and every call waited for the last one's sound to end, so a fire command could be heard after the shot. Now a crewman breathes before he presses his switch and speaks at the drilled pace the crew keeps."],
  try:"In a battle, select one of your tanks or carriers and press I to look from its commander's hatch (B for the gunner's sight or the driver's seat). With the sound on, listen when it engages a target or moves off."},

 {edition:'7.285',title:'In the hold',date:'2026-12-03',lines:[
  "The airborne radar's crew talk on their intercom in their own voices now. Before, the headset passed each line along without the man who said it, so the live voice gave every line a stranger's voice, in plain English, on a handset in a quiet street.",
  "Now each man speaks into the microphone on his headset in the aircraft's hold, the propellers droning under his words, and he raises his voice over them as anyone does in that noise. A Federation crew speaks with Russian accents.",
  "A man his army had renamed spoke on the radio in a different voice from the one he shouted in; four men in five were like that. Now every man has one voice."],
  try:"In the setup, set AIRBORNE RADAR to 'Ours on station' or 'Both sides on station'. In the battle, press F9 for the radar's scope and turn its HEADSET on, or go ABOARD and plug in at a console."},

 {edition:'7.284',title:'Ear kit',date:'2026-12-03',lines:[
  "Ear protection is a thing in a man's hands now. He takes muffs off and lets them hang round his neck, puts them back on, sets them down on a bench or the ground, packs them away or takes them out, and picks up a pair that is lying there. Every move takes the time his hands take.",
  "Foam plugs are rolled thin and held in while they swell; they come out with a twist. Getting them out of a pack on a man's back takes the pack off first.",
  "At the range, each firing point has a pair laid out for a man who came without his own: muffs, or plugs where muffs would not fit. He picks them up and puts them on before he shoots. Before this, he shot the practice with his ears open.",
  "A man at the range's bench is now drawn with his hands where the battle has them (at his ears, at his radio) and holding what he holds. Before, his arms hung at his sides."],
  try:"The range (play hub, RANGE): look at the pair on the bench. E picks it up, 3 puts it on or takes it off to your neck, SHIFT+3 puts it down where you look or into your pack. The outfit panel has the same moves, plus 'Take up nearby'."},

 {edition:'7.283',title:'Spoken',date:'2026-12-02',lines:[
  "Men on the radio speak in voices of their own, made as they speak: each man's pitch, pace and pauses, and a throat as long as his body gives him, through the set he is on: its microphone, its hiss, its squelch.",
  "A Federation net talks in Russian, a militia's in Ukrainian and Russian mixed; Americans, Britons, Scots, Danes, Dutchmen and the rest speak English with their own accents.",
  "Men are not always calm. A frightened man's voice climbs and hurries, a man past what he can bear screams it, and the worse it gets the more he swears, in his own tongue. A rifle that jams under fire gets an oath shouted at it, and a man calls a mate by name to get his attention.",
  "A shell bursting far off makes a man flinch the first time; after a few he no longer does, while a close one still makes everyone flinch. Some men are far jumpier than others, and training takes much of it out of them.",
  "Voices are deeper: the Russian voice was a small man's and is now each man's own."],
  try:"Any battle with the sound on: press K for the radio and turn LISTEN on. For Russian nets under fire, a battle with the Federation (the war map, ATLAS)."},

 {edition:'7.282',title:'Footing',date:'2026-12-02',lines:[
  "On steep ground a man's feet hold by what is under them (snow, rock or ice), what is on them, his hands and how much he knows of mountains. Where his feet alone would not keep him he goes down on his hands and scrambles, his rifle on his back.",
  "Where even his hands would not hold him he will not go on. A crag dusted with snow is no longer walked up like a lane.",
  "A step can slip: he goes down onto the slope and slides, and his hands and boots try to stop him. Past a few metres a second they cannot; an ice axe can.",
  "Armies issue crampons and an ice axe by squad. A man takes his axe out where a slip would run on, and kneels in the snow to put his crampons on where they will pay and nobody is shooting.",
  "Men lean into the slope as they scramble, crampons are drawn on their boots, and the axe is in a man's hand or on his pack."],
  try:"The war map (ATLAS): place a battle in high country in winter and follow a man up the steep ground: watch him go down on his hands, take out his axe, and now and then lose his footing."},

 {edition:'7.281',title:'Over the snow',date:'2026-12-02',lines:[
  "Armies bring skis and snowshoes where there is snow to want them: a mountain army goes mostly on skis, others more on snowshoes, a militia with whatever its towns had.",
  "A man puts them on where they will save him more time than putting them on takes and nobody is shooting, and takes them off where the ground is too steep for his skiing.",
  "Up a slope too steep for his skins a skier climbs a zigzag track across it, turning at each corner with a kick turn. On snowshoes men climb straighter.",
  "Men wading deep snow in their boots no longer stick at a crawl: each short step reads the snow again, so they find a trodden track, or the snowshoes they have just put on.",
  "Skis and snowshoes lie on the snow whole instead of half under it, and a man with no pack carries his slung on his back."],
  try:"The war map (ATLAS): place a battle in high country in winter, and watch a section put its snowshoes on and climb, or a skier zigzag up the steep ground."},

 {edition:'7.280',title:'Plume',date:'2026-12-02',lines:[
  "Smoke is drawn as billows: lumps and gaps in a young cloud and along a cloud's torn edges, an even veil in an old haze, lit on top and grey underneath.",
  "It was drawn as separate puffs sitting on a hidden grid four and a half metres apart, so an old haze came out as rows of white blotches, and the thinner the haze the harder they showed.",
  "The billows only gather the smoke into lumps and gaps, without adding any or taking any away: there is exactly as much of it as the men see.",
  "The edges of clouds no longer shimmer with a fine dither, the billows' lit tops no longer show ripples, and the game hitches less when a salvo lands: its worst frame takes 94 ms where it took 159.",
  "From a man's eye the smoke is no longer speckled with white dots, and a cloud drifting across a house no longer looks thinner than it is."],
  try:"Any battle with artillery or a fire mission: watch the shells land and the smoke drift, from the map and from a man's eye."},

 {edition:'7.278',title:'Zoom true',date:'2026-12-02',lines:[
  "The mouse wheel zooms about what is under the cursor, on any ground.",
  "On the mountains it had not. It worked out the ground under the cursor by guessing and correcting, which only settles on slopes gentler than 30 degrees, so on the steep hillsides and crags it zoomed about a point up to hundreds of pixels away and swung the view off what you were pointing at.",
  "Now it follows the cursor's line of sight down into the picture until it first meets the ground, the way the battle finds where a man's eye line or a round meets the ground.",
  "A click on a hillside lands where you point too: a move order, a fire mission's target or a thing placed in the sandbox goes to the spot under the cursor."],
  try:"The war map (ATLAS): place a battle in high country, point at a man on a steep hillside or a crag, and turn the wheel."},

 {edition:'7.277',title:'Head out',date:'2026-12-02',lines:[
  "A driver with his head out of his hatch sits in his seat now: his boots no longer come out under the hull.",
  "The gun rides up over his head when the turret comes round over his hatch, as a real turret's does, instead of passing through him.",
  "A tank's stowage rack cannot be lifted over him, so the commander orders him in first and the turret waits until he is down.",
  "The commander's machine gun and hands keep clear of the turret's sights and his hatch's rim."],
  try:"Place a Kestrel or a Basilisk with an enemy behind it and watch the driver's hatch as the turret comes round."},

 {edition:'7.276',title:'Bare rock',date:'2026-12-02',lines:[
  "The mountains' crags are bare rock now: grey faces with their joints and lichen, where they had been grassed over.",
  "Rock is rock to the soldiers too: no grass grows on it to hide in, a boot rings on it like stone, and a wheel finds it hard.",
  "Snow does not lie on it, so in winter the crags stand out as dark bands across the white."],
  try:"The war map (ATLAS): place a battle in high country and look up at the crags from a valley floor."},

 {edition:'7.275',title:'Answering hills',date:'2026-12-02',lines:[
  "Fire a rifle in a mountain valley and the hills answer: the near slopes within a second, then the far ridges one after another, the farthest eight seconds and more later, out of the quiet.",
  "The hills past the edge of the battle answer too, as far as three kilometres off.",
  "The mountains have crags: bands of rock standing at 60 to 70 degrees across the hillsides. No tree grows on them, and rock gives back far more of a shot than grass does, so a crag answers loudest."],
  try:"The war map (ATLAS): place a battle in high country, stand a man on a valley floor on a still day, and listen after a shot. Hear it through a camera (the SOUND panel) to leave out his ringing ears."},

 {edition:'7.274',title:'Switchbacks',date:'2026-12-02',lines:[
  "Mountain roads wind. They used to run straight up the hills, steeper than a lorry could climb: on the high climb half of them was steeper than 36 percent.",
  "Now each road is laid on the mountain the way road builders lay one: long legs across the slope at the road's own grade (some 6 percent for a main road, 8 for a lane, 12 for a track), turned in hairpins round the spurs.",
  "A road keeps its own level along its length, cut into the hillside on one side and built out on the other, so the two legs of a hairpin are two roads, one above the other.",
  "The world map's roads find their way through the valleys and over the saddles rather than up the faces."],
  try:"The war map (ATLAS): place a battle in high country where a road crosses it, and fly the free camera (the \\ key) over the hairpins."},

 {edition:'7.273',title:'On battery',date:'2026-12-02',lines:[
  "When a town's power goes, its buildings are not silent. Every UPS under a desk in an office, a school, a works, a shop or a home office goes onto its battery and beeps four times every thirty seconds.",
  "Each battery lasts ten to forty minutes. In its last two minutes it beeps without a pause, then it dies, and one after another the beeping stops.",
  "A school's, an office's or a works' fire alarm panel signals the loss of its mains a minute after the power goes, with a pulsing tone by the way in, until the power comes back.",
  "When the line trips and comes straight back, every UPS on it gives its four beeps."],
  try:"A town at night with its power on: bring down a pole or a line, then stand inside a dark school or office and listen."},

 {edition:'7.272',title:'The timer',date:'2026-12-01',lines:[
  "Every bench on the range has a shot timer by your right hand. Look at it and press E: it says standby, waits a random one to four seconds and beeps. Shoot from the beep: it times every shot it hears.",
  "Its display is on the range's panel: the last shot's time, the first shot and the splits between them. Press E again to end the string.",
  "It hears by its microphone, so it is fooled the way a real one is. A neighbour's shot counts, and in the range house a high sensitivity or a short echo time counts the room's echoes and its roar as extra shots. The arrows set them; the factory setting is clean.",
  "It cannot hear while it beeps, so a shot in the first moment is not counted."],
  try:"The range: a bay in the range house, a rifle up, look at the timer and press E. Then turn its sensitivity up indoors and out."},

 {edition:'7.271',title:'Real mountains',date:'2026-12-01',lines:[
  "Mountains are mountains. A battle placed on the war map now stands on its country made again at the battle's own scale, every 10 metres, by the same law that shaped the map: water wears the valleys, and no slope stands steeper than its rock can rest at.",
  "The hills had melted round, with no crest and no gully. At the alpine pass half the ground was steeper than 25 degrees; now half is steeper than 33, with sharp crests, spurs and branching gullies, the valleys winding as water wears them.",
  "The battle's ground meets the country round it at its edges, so the hills run on past the battle as they should.",
  "Trees grow only where soil can lie: none on hillsides steeper than 40 degrees, and fewer the steeper the slope above 30. The steepest faces stand bare."],
  try:"The war map (ATLAS): place a battle in high country, where the ground stands highest, and fly the free camera (the \\ key) low along a valley."},

 {edition:'7.270',title:'Bursts',date:'2026-12-01',lines:[
  "A shell or a bomb bursting now puts its smoke and dust into the battle's own air: a black ball of soot, a skirt of dust racing out along the ground as far as its blast lifts it (18 m for a 122 mm shell), and earth thrown up in streamers that falls back. Men caught in it cannot see through it, for real, until the wind takes it.",
  "Its cloud rises as hot gas does, a bubble that rolls as it climbs: 8 m up in a second and 25 m in ten for a 122 mm shell, a 500 lb bomb's twice that, drifting with the wind.",
  "Fuzes: the guns' fire direction centre picks one by what the observer sees at the target. Men in the open get proximity fuzes that burst some 7 m over them and dig nothing; men in buildings get delay; ranging rounds burst on the ground. A jet's bombs are fuzed for what they were sent against.",
  "A delayed round goes into the ground before it bursts: a 500 lb bomb two metres down digs a hole 10 m across and 3 m deep, keeps its fragments in the earth and throws a column of it 60 m up. A shell too deep in soft ground digs nothing at all.",
  "Craters are torn ground now: a ragged lip, streaks of thrown earth out to two and a half times their size, the walls' dark topsoil over paler subsoil. The grass there is gone in the battle too: bare earth underfoot, nothing to hide in. A pole whose foot is dug out comes down.",
  "You feel it: the view jolts when the blast reaches you, harder the nearer and bigger, and the grass is struck flat and swings back as the shock goes out over it."],
  try:"Any skirmish with fire support: call the 122 mm battery on men in the open and watch the rounds burst in the air over them; call it on a house; watch a jet's bombs from the map, close in."},

 {edition:'7.269',title:'On her rails',date:'2026-12-01',lines:[
  "At the airfield, the armourers carry each Sidewinder to the jet's own missile rail, on her wingtip, and once they have put it up it stays there: you see it on her. Before, they carried it to a spot under the wing and it vanished, while the jet was drawn with both missiles all along.",
  "A jet comes home from a sortie with her rails empty and is armed again one missile at a time. A jet still cold on her stand at the start is armed.",
  "Where a rail is higher than the men can reach over their heads (the Su-27's wingtips, 2.25 m), the lift truck puts the missiles up instead.",
  "The F-16 and the F/A-18 stand on their wheels. They had been drawn 40 cm off the ground (the Su-25 32 cm, the Su-27 10 cm)."],
  try:"The airfield (base) by day: when a Viper lands and taxis in, follow the free camera to her stand and watch the armourers and their helpers carry the two Sidewinders out to her wingtips."},

 {edition:'7.268',title:'Sounders aboard',date:'2026-12-01',lines:[
  "Every vehicle now carries the warning sounds it really has, made as the device makes them: car, van and motorcycle horns, military 24 V horns, lorry air trumpets, police sirens, car alarms, cab chimes, hazard relays, parking sensors, the air-brake buzzer, ships' whistles, locomotive horns, cockpit warning tones and drones' beeps.",
  "They sound for the battle's own reasons. A driver held up taps his horn, then leans on it as his temper allows; a fighting vehicle keeps quiet near the enemy and at night. A police car wails on the run and yelps when slow or held. A round, a blast or a man climbing over a parked car sets its alarm off for 25 to 30 s, ten times at most.",
  "Ships keep the rules of the road out loud: one short turning to starboard, two to port, three going astern, five when in doubt, a long blast every two minutes in fog. Each whistle is sized to its ship: a battleship booms at 143 Hz, a landing boat toots at 521. The Vir line's diesels sound their tyfon for men near the track.",
  "Aircrews hear their warnings in their headsets: an H-60's warning sweep when an engine quits or the rotor sags under 95 %, the radar altimeter's alarm, the missile warner, an A-10's wheels-up horn and stall chop, and the radar warning receiver's bursts each time an enemy radar's beam sweeps the jet. The AEW consoles chime for new tracks and threats.",
  "Drones beep as small drones do: start-up tunes through their motors when the battery goes in, low-battery and lost-link beeps buried under their own rotors, a camera quad's remote in its pilot's hands (which can give him away), and a downed FPV's beacons, each motor on its own clock.",
  "Each sound is a model of the thing that makes it, with its real roughness: a horn's valve strokes through its bell, a siren's square through a ringing horn, a pair of car horns beating against each other. Each is heard where its vehicle is, at its Doppler, quieter behind a horn's face, and through the cab or in the headset when you ride it."],
  try:"A town skirmish: follow a police car responding, or fire a round into a parked car. Ride a helicopter's crew seat through an autorotation. At sea in fog, listen for the whistles every two minutes."},

 {edition:'7.267',title:'Muffs',date:'2026-12-01',lines:[
  "Soldiers wear what their army gives them for their ears, and you hear the battle through it when you look through one of them: the Compact's and Meridian's electronic muffs under their high-cut helmets, an in-ear set where a helmet comes down over the ears, foam plugs in Zarechye's and the Establishment's pockets, yellow ear defenders from the pits on a few of the Whistle's.",
  "Each sounds as it is. Plugs and ear defenders muffle everything, the high notes most (well fitted, 30 to 40 dB off; a recruit's plugs about half that), and let the bass through. Electronic muffs hold a shot down to a thump and lift quiet sound a little over an open ear, with a faint hiss of their own.",
  "A man puts his plugs in for a loud job from one place (a machine gun set up, a launcher, a charge, the range) and takes them out when he moves on or goes on watch. Plugged, he hears little on a quiet night; in a loud fight they cost him almost nothing.",
  "Firing without protection dulls his hearing shot by shot, the high notes first, and it comes back over a minute or so; a grenade close by stuns him for seconds. A man who has been firing unprotected hears worse than one who has not, and when you look through him you hear it too."],
  try:"In one firefight, look through a Compact soldier and then a Zarechye machine gunner who has set up. At the range, every shooter wears protection."},

 {edition:'7.266',title:'At the ear',date:'2026-12-01',lines:[
  "The wind at your ear is as loud as it really is. It is worked out from the same physics as the camera's microphone: some 42 dB in a light breeze, 72 in a fresh 9 m/s wind, 85 in a gale. It had been 34, 44 and 49.",
  "Everyone hears by pitch now, soldiers and you alike. The wind's noise is a low rumble, so in a light breeze a man hears footsteps nearly as far as in a calm (97 percent, up from 80); in a gale the rumble covers everything and he hears them only a few metres off. Crickets and leaves stay heard under a wind's rumble.",
  "Voices called out and electronic beeps are heard through the wind the same way, by pitch.",
  "A camera's microphone can have a windshield: foam, or a furred basket. In a 14 m/s wind a rifle 100 m off is lost in the wind on a bare microphone and stands 10 dB clear of it with the fur."],
  try:"The SOUND panel: Hear through a camera, then try Camera windshield on a windy day. Or stand a man out in a strong wind and listen."},

 {edition:'7.265',title:'Helmets',date:'2026-12-01',lines:[
  "Every army's helmet is the helmet its card names, built as one: the Compact's and Meridian's high-cut, cut away above the ears, with rails along the cut, a goggles mount on its front and a battery case behind; the Fifth's low helmet ringed with its ochre valley band.",
  "Zarechye's round helmet has ballistic goggles strapped on its front; the Establishment's full cut its lip over the brow; the Whistle wears the steel pots it found. The 1944 landing's men wear the steel pot and the Stahlhelm.",
  "They fit. Heads are now a man's size, and have ears: they had been as wide as a helmet, so a helmet could only be a thin cup on them. Each man's helmet is the size that fits his head, standing off it on its pads, its chin strap down his cheeks.",
  "After dark a man with goggles has them on his helmet's mount: down before his eyes at night, swung up on his brow at dusk.",
  "A round to the head meets the helmet only where the helmet is. The face under the brim is open, and so are the ears and temples under a high-cut, where a full cut or a Stahlhelm covers them. Before, half the hits on any head met a helmet, wherever they struck.",
  "Each helmet weighs what it is (a high-cut with its fittings near 1.8 kg, a bare steel pot 1.4), and a man sat in a car or a helicopter keeps his own helmet's height under its roof."],
  try:"Any battle by day: fly the free camera close round a soldier of each army and look at his helmet from the side and from behind. A night battle with the Compact or the Fifth: watch their goggles come down."},

 {edition:'7.264',title:'Incoming',date:'2026-12-01',lines:[
  "A round coming in is drawn on its own path: its marker leans along the line it is coming down, from the side its guns are on, and the dot on it is the round itself in its last fraction of a second. A gun shell comes in at a slant, a mortar bomb nearly straight down.",
  "Each round is heard from its own flight, not the same whistle every time: the rush of air off it, growing as it comes, higher while it comes at you and sliding down as it passes, ending as its burst reaches you. A shell faster than sound gives you its crack, and the one coming straight at you you do not hear.",
  "Falling bombs, rockets and their motors, and a drone's grenades are heard the same way, and bullets whizz past from further off.",
  "A burst digs the ground: a mortar bomb a hole most of a metre across, a 122 mm shell one nearly two metres across and half a metre deep, a 500 lb bomb four metres; less on a road, none in the air or on a floor.",
  "The hole is real ground: men stand and lie in it, it hides a man lying in it, a deep one is cover under fire, and wheels go down into it. Its earth is thrown out heaviest away from the guns, so a crater shows where the fire came from.",
  "A jet's 500 lb bomb now bursts as one, a hundred kilograms of explosive, where it had burst like a light shell."],
  try:'Any battle with fire support: press J, call the guns or the mortars onto open ground, watch the marker lean in and listen from close; then look at the ground where they landed with the free camera.'},

 {edition:'7.263',title:'Every voice',date:'2026-12-01',lines:[
  "No sound cuts another off any more. The game plays up to 128 sounds at once, not 44, and lets a sound go only when a far louder one drowns it anyway. Cries, grunts and bullet strikes have three times the room, and 36 engines can be heard at once, not 12.",
  "Echoes cost a fraction of what they did. Each echo of a shot or a blast, off the ground, a wall, a treeline or a hill, is the same sound played again a little later, where it had been a delay line holding up to 3 s of sound. They sound the same.",
  "Very loud explosions are cleaner. Their falling debris is a patter of many small pieces and a few big ones, not a string of separate clicks, and each size of burst has six takes, not two. Their overload is made at four times the sample rate, so it leaves no false tones behind.",
  "The battle no longer pumps. The last stage before your speakers only catches what would clip them; before, every close shot or blast turned the whole battle down for a moment. A blast's stun now comes on over a few milliseconds instead of with a click."],
  try:"Any battle with grenades or artillery, near the fighting: listen to an explosion's debris landing, and to the battle carrying on under a shot beside you."},

 {edition:'7.262',title:'Alarms',date:'2026-12-01',lines:[
  "Shops, offices, schools, works, warehouses and stations have intruder alarms, set while they are shut (seven in the evening to seven in the morning). Walk into one at night and its keypad beeps by the door for half a minute, then its siren inside and the bell box on its wall go off for a quarter of an hour. Force a door into one and it goes off at once.",
  "The enemy who hear an alarm go off know somebody has broken in there. It drowns voices near it, and the infected come to it.",
  "Schools, offices and works have fire alarm systems: when one catches fire its panel sounds every horn in it together and keeps them in step, where a house's own smoke alarms each sound for themselves and drift apart. In a block of flats they give the low 520 Hz tone a sleeping area must have.",
  "An engineer sweeping for mines hears his detector in his headphones: a tone that climbs as its head passes over buried metal and falls away as it swings off. Look through his eyes to hear it."],
  try:"A town battle at night: send men into a warehouse or a factory and listen from the street. A school or a works on fire. An engineer sweeping a minefield: look through his eyes."},

 {edition:'7.261',title:'The V-22, rebuilt',date:'2026-12-01',lines:[
  "The MV-22 is built as an Osprey: the blunt nose, the cockpit glazed to its roof, the long square cabin between its sponsons, the fairing over the wing, the wing swept forward, the tail with its two swept fins, round nacelles with domed spinners.",
  "Its whole hull had sat 1.55 m too far forward of its rotors; its nose, tail and wing now stand where an Osprey's do, and its cabin, seats, crew and doors moved with it.",
  "On the ground its ramp comes down to the ground and the door above it lifts into the tail; its men walk out under it, not through the shut tail.",
  "Any helicopter put down on fire while still rolling stops where it is, and a forced landing stays put: none is sent off again burning."],
  try:"A present-day beach landing: fly the free camera behind one of the tilt-rotors as it lands and watch its ramp come down."},

 {edition:'7.260',title:'Beeps',date:'2026-12-01',lines:[
  "Things that beep now beep, each for its own reason: a house's smoke alarms when it is on fire, three beeps and a rest, heard from the street through its broken windows; here and there a smoke alarm chirping for its battery in an empty home; a lorry's reversing alarm, and the airfield's tug, bowser and crash tender; the hour on a watch its owner forgot to set quiet; a secure radio's tone as each call comes in; a patient monitor at an aid post, beeping with the casualty's own heartbeat.",
  "Each is made as the device makes it: a piezo disc or a magnetic buzzer ringing at its own pitch inside its housing, harsh at full drive, with the click as it starts and stops. No two are alike: a burning house's alarms, one in each room, each sound at their own pitch and drift out of step. Out of doors a beep swims as you move and swells and fades far off; through a building it is duller.",
  "The enemy can hear them. A reversing alarm carries hundreds of metres by day and a couple of kilometres on a still night; a watch's chime or an earpiece's tone, ten metres or so, enough to give a man away at an ambush. A sentry who hears one turns to look, though a pure high tone is hard to place, so he may look some way off. An alarm sounding near a casualty drowns his cries.",
  "A monitor's beep drops in pitch as the casualty's oxygen falls (an open chest wound takes him from 98 % to 88 %, ten semitones lower), and its alarms are the hospital's own: three pulses for a warning, ten when his heart stops, until a medic silences it.",
  "In the Cessna 172 the stall and gear warnings come from the warning unit's small speaker as it sounds, and a crash sets off the aeroplane's locator beacon: tune a radio to 121.5 to hear its sweeping tone."],
  try:"A night battle in a town: when a house catches fire, listen from the street. Any battle with an aid post: stand by it when the wounded come in. Look through a section commander's eyes and wait for a call. The 172: after a crash, tune 121.5."},

 {edition:'7.259',title:'The stack',date:'2026-12-01',lines:[
  "Men waiting their turn to climb in at a window now wait in a stack along the wall beside it, each in a place of his own, the first nearest. They had all stopped at the same spot in front of it and stood inside one another, as a knot against the wall.",
  "A man joining the stack goes out from the wall and along behind the men already at it, not through them. When the man in the window is through, the next walks up to it."],
  try:"The Stronghold, Soldiers in the house: order the assault section into a room from outside the locked house and watch the window they climb in at."},

 {edition:'7.258',title:'Strapped',date:'2026-12-01',lines:[
  "A soldier's drop-leg holster is strapped to his thigh and stays on it. It had hung straight down from his hip, so whenever his leg swung or slanted under him it stood off it with air between: 3 cm walking, 5 running, nearly 10 in a crouched walk.",
  "A radioman's whip antenna is drawn whole from a distance. Far off it is thinner than a pixel, and it had come out as broken dashes floating over his head."],
  try:"Any battle: follow a soldier walking or moving crouched with the free camera, and look at his right thigh. Watch a radioman from the map camera."},

 {edition:'7.257',title:'The Ka-52, rebuilt',date:'2026-12-01',lines:[
  "The Ka-52 is built as a Ka-52: the radar's round nose, the wide cockpit for two under its glazing, the engines in their nacelles beside the gearbox, the stub wings with their rocket pods, and the long boom up to a swept fin. Its mast now stands 4.78 m behind its nose, where Kamov's published lengths put it.",
  "Its fin no longer stands in its own blades: the lower rotor's tips now pass 0.58 m in front of it. Before, the fin's top was 0.95 m inside them.",
  "Its two pilots are drawn at last, side by side in their seats behind the glazing, where the battle has always aimed at them; at the airfield each climbs in at his own door.",
  "Every pilot has a seat under him now: the first pilot of every Mi-8, H-60 and MV-22 had been drawn sitting on nothing."],
  try:"Over the river: fly the free camera close beside one of the two Ka-52 gunships and look in through its glazing."},

 {edition:'7.256',title:'On the plate',date:'2026-12-01',lines:[
  "A rifle at the high ready now rests on the man's plate carrier instead of sinking into it. Where the stock meets the top of his front plate, his shoulders, arms and rifle ride up together by the few millimetres it takes.",
  "So the rifle no longer jerks off his aim as he steps: walking at the high ready, the stock had dipped into the plate, and the rifle was wrenched up to 7 degrees aside to get it out."],
  try:"Any battle with riflemen walking at the high ready: watch one close from his side with the free camera. The muzzle stays on its line through each step."},

 {edition:'7.255',title:'Ridge',date:'2026-12-01',lines:[
  "The hills answer the first shot at a new place. The ear looks over the ground round it as it arrives, a little each moment and the nearest first; before, it looked only when a shot was fired, so a ridge close by first answered the second shot.",
  "On the ridge country (the ground the valley battles are fought on) a ridge 150 m off answers 0.7 s after a shot: far under a shot beside you, plain under one fired a few hundred metres away."],
  try:"A battle on the RIDGE ground: listen from the valley floor to fighting a few hundred metres off."},

 {edition:'7.254',title:'Under load',date:'2026-12-01',lines:[
  "A man carrying alone struggles as a team does: a load near his best comes up slowly, his grip tires as he carries it, and on a long way he sets it down to rest his hands and takes it up again. Tired out, he may not get up a load he would lift fresh, and says so.",
  "Men lean away from what they carry, by its weight and how far out they hold it: back from a crate in their arms, aside from a can in one hand; at a log the man in front leans forward. Their knees soften under a hard load.",
  "The enemy can hear men at work: a groan under a heavy log carries some 80 m on a still night, and a sentry who hears it turns to look. A strong wind hides it.",
  "The airfield's armourers load a jet's Sidewinders by hand: three men to each 85 kg missile, carried under the wing and put up onto its rail."],
  try:"The sandbox: a crate near a man's best, carried a long way. A night battle: men working near the enemy's posts. The airbase: a jet being turned round."},

 {edition:'7.253',title:'Lined',date:'2026-12-01',lines:[
  "The range house is lined as indoor ranges are: sound-absorbing panels on its walls and ceiling, its baffles faced with them. A shot in it is short and dry: its ringing dies in a fifth of a second, where it had filled the hall until the next shot.",
  "A building that says what it is lined with is heard as one room of its own size and surfaces, its ringing as long as they make it. Bare, a concrete box that size would ring for some ten seconds."],
  try:"The firing range: fire in the range house, then on the open line beside it; or listen through a camera in the SOUND panel."},

 {edition:'7.252',title:'Crickets',date:'2026-12-01',lines:[
  "Insects: crickets in the long grass from dusk and through warm nights, grasshoppers in the grass in the sun, cicadas in the trees where summers are hot. Each where the ground grows what it lives in and in its own months; none in winter, in rain or in a strong wind.",
  "A cricket chirps faster the warmer the night, by the old rule (Dolbear's law: chirps a minute = 7.2 x the temperature in °C - 32). Count them and you have the temperature.",
  "A shot or a burst silences them, the whole field within earshot at once, for a minute or two. A man walking through the grass carries a little circle of quiet with him; the singing takes up again behind him."],
  try:"The firing range or any battle on a summer night: stand still and listen, then fire a shot. By day in July, the grasshoppers."},

 {edition:'7.251',title:'A mate\'s hands',date:'2026-12-01',lines:[
  "What a man cannot reach on himself, a mate gets for him. A pouch high on his back and the inside of his pack are out of his own reach while they are on him; a mate beside him slings his rifle, opens the lid, takes the thing out and puts it in his hand.",
  "In a lull a man whose pouches are short tops up from his pack without taking it off when a mate is free beside him: he stays on his feet with his rifle in his hand and his eyes out, and it is done in a little over half the time. With nobody free, he kneels and takes his pack off as before.",
  "Who helps is up to the men as they are: a mate of his section, close, with nothing of the enemy in sight, not busy with a casualty or anything else, and steady enough for buckles. One a few steps off walks over first.",
  "A breacher's charges are in his pack now, weighed and drawn with the rest of his load, and come out before they go on the door: the man behind him in the stack gets one out, or he kneels and takes his pack off.",
  "A medic's wound packing comes out of his medic's bag: he swings his pack off beside the casualty and works from it, and takes it with him when he moves on. A medic who has left his bag somewhere has only his own aid kit."],
  try:"Any battle: watch a section in a quiet moment after a firefight for two men standing close, one with his hands in the other's pack. The stronghold with special forces: the stack at the first door before \"CHARGE ON!\" goes in."},

 {edition:'7.250',title:'In the wind',date:'2026-12-01',lines:[
  "Heard through a camera, the wind is now the wind at the microphone itself: the air tearing past its port, as hard as the battle's wind and its gusts are blowing there. A light breeze is a low rumble under the scene; a strong one is louder than most of it; a gale is more than the microphone can take and breaks up.",
  "The camera's automatic level turns everything down under each gust and lets it creep back in the lulls, as in clips filmed on a windy day. A man's own ears hear the wind as before; a camera sheltered, the free camera unless it is set in the wind, hears none."],
  try:"The SOUND panel's Hear through a camera, at the firing range or any battle on a windy day; or the free camera with Camera microphone in the wind."},

 {edition:'7.249',title:'One ear',date:'2026-12-01',lines:[
  "Engines, fires, the wind and the rain are now heard at their own decibels, by the one law the guns and the aircraft are heard by: a tank idling twenty metres off is plainly louder than steady rain, as it is, and the rain is no longer louder than a rifle a kilometre away.",
  "The ear's range: an ear takes in some 120 decibels, from rain to a rifle beside it; your speakers give about fifty. The quiet of the place you are in is put at the foot of their range and every step of loudness above it shared out by the same measure, so a quiet field is heard and a rifle beside you is still the loudest thing. Distant shots stand out more in a quiet place, as they do.",
  "Set the range in the SOUND panel (the cog by the volume): 50 dB to begin with; at the top, the true decibels, which put the rain under the rifle as it is and below what most rooms let you hear."],
  try:"The firing range in the rain with a vehicle idling near, or any battle heard from a quiet field; then the SOUND panel's range."},

 {edition:'7.248',title:'Relief',date:'2026-12-01',lines:[
  "Among hills a shot is answered by the hillsides that face it: the slopes both the gun and you can see give part of it back, seconds late by their distance and darkened by the air on the way.",
  "From beside the gun the answer is faint; from a few hundred metres off, where the shot itself has fallen away, the valley's rolling echo is plain. Flat ground gives none, and a ridge between the gun and a slope keeps that slope quiet."],
  try:"A battle placed in hilly country in the Vir: fire from a valley floor, or listen to fighting a few hundred metres off."},

 {edition:'7.247',title:'One way',date:'2026-12-01',lines:[
  "The sound, the drawing and the words you hear now only watch the battle, at places the battle itself lists; nothing of the page is put on the battle any more, so nothing it does can change a fight.",
  "Blood on the ground and the scorch of a burst are the battle's own now, laid in every battle whether anyone is watching or not, by the same rules as before: a fight leaves the same marks on its ground either way.",
  "A wounded man's cry is only the battle's: the page's old dice for it are gone.",
  "A camp keeps its day and night duty by the battle's own clock: watched, it had been taking the hour from a note the map keeps for its ledger."],
  try:"Any battle with blood and bursts: it looks and sounds as it did. Under the hood, a battle fought with nobody watching now leaves its marks on the ground too."},

 {edition:'7.246',title:'Clicks',date:'2026-12-01',lines:[
  "A magazine change is heard as the hands make it: the release as the empty comes free, the empty landing at his feet a moment later, the pouch, the new one scraping in, its click as it seats, a palm on its base, the bolt going home.",
  "Each sound comes when its move does. Before, the whole reload played at fixed points of the gun's time, so a man was heard seating a magazine he had not reached yet, and his bolt slammed home before the magazine was in.",
  "A man who keeps his empty is not heard dropping it; with rounds left, nothing goes home. Each gun's clicks ring through its own receiver."],
  try:"The range: a man changing magazines beside the NCO, through the NCO's eyes."},

 {edition:'7.245',title:'Low pass',date:'2026-12-01',lines:[
  "Aircraft are as loud as they really are. Each is heard by its own decibels, as the guns are, so a fighter at full power 60 m over you is some 15 dB louder than before and a helicopter a little quieter. Before, every aircraft at its loudest played the same.",
  "A jet's roar crackles: a sound that loud steepens on its way to you, its pressure fronts turning into small shocks, more the further it has come. The ripping sound of a fighter going away is that.",
  "A propeller rasps as its tips near the speed of sound: the blades' own thickness now sings its high harmonics, so a Cessna at full power on its roll buzzes and a C-47's radials snarl.",
  "A jet going over close leaves your ears dulled and ringing for a while, by how much of it you took. Hear through a camera (SOUND) and a low jet overloads it, as the clips do."],
  try:"The airbase: a jet's take-off from beside the runway, then a low pass. Any battle with support passes: a jet pulling off over you."},

 {edition:'7.244',title:'First seat',date:'2026-12-01',lines:[
  "A Black Hawk's pilot in command now sits in the right-hand seat, as the Army's manual seats him, and so does an Osprey's. He had been drawn, seated and wounded on the left while his eyes, his head turning and the camera on his face were on the right.",
  "Everything about him now agrees: where he is drawn, where a round through the cockpit meets him, which side of the sky he watches for missiles, and where he looks from.",
  "The Osprey's and the rescue Black Hawk's pilots looked out from where a Mi-8's pilots sit, two and a half metres back in the cabin for the Osprey. Each now looks from his own cockpit.",
  "A Ka-52's pilot, on the left, watches the left of the sky; he had watched the right. A round through its cockpit now meets him at the height he sits, not nearly always in the head."],
  try:"Lift after lift: the free camera (the \\ key) into a Black Hawk's cockpit, and [ ] through its seats; the commander's is on the right."},

 {edition:'7.243',title:'In the shoulder',date:'2026-12-01',lines:[
  "A rifle in a man's shoulder now moves with his shoulder. Its weight lags when he turns and dips with his steps, and it used to swing about his hand: the butt slid the other way across his chest, into the top of his plates, and the gun was jerked off its line to get it out.",
  "Now his shoulders, arms and rifle turn together on his spine, as a man turns with his rifle up, and the stock stays in his shoulder and on his carrier; when the muzzle dips, it dips about the butt. On his sights his head goes with it, his cheek on the stock."],
  try:"Any battle: watch a rifleman with his rifle up turn quickly and stop. His shoulders and the muzzle lag behind his hips and swing past; the stock stays in his shoulder."},

 {edition:'7.242',title:'Watched',date:'2026-12-01',lines:[
  "Nothing new to see in a battle, on purpose: this edition puts back the check that the battle you watch is the battle the tests fight.",
  "The sound, the drawing and the panels read the battle and must never change it. The test that proves it had been stopping before its first comparison for nine editions; it runs to its end again, and now hears the boots and the calls for help as it checks.",
  "A wounded man's cry is the battle's: his pain, his breath and his mates decide it, and the sound you hear is the battle's own sound of a scream."],
  try:"Nothing to try: every battle plays as it did. For the curious, node test-engine-60-parity.cjs fights five battles twice, once as the tests do and once as the page does, and compares them to the bit."},

 {edition:'7.241',title:'On camera',date:'2026-12-01',lines:[
  "You can hear the battle as a camera at your place would record it: SOUND (the button by the level), Hear through a camera.",
  "Its microphone overloads on a close shot, so the bang is cut off at the most it can give while the field or the room answering stays nearly as loud: the long roar of a rifle in a filmed clip.",
  "Its automatic level turns down at the bang and climbs back as the answer dies away, holding it up for most of a second; after it the quiet is a hole that fills.",
  "Every sound reaches the camera at its true loudness, so a reload or a voice is small beside a shot. It has no ears to dull or ring. Untick it for the ear."],
  try:"The range: a man firing beside the NCO, his eyes on, then tick Hear through a camera in SOUND and fire again; then the range house."},

 {edition:'7.240',title:'The blast',date:'2026-12-01',lines:[
  "A gun fired beside you is heard as an ear with nothing in it hears it: the bang as loud as it can be, and what the field or the room throws back standing up beside it, where it had been a whisper after a click.",
  "Looking through a man's eyes inside a house, you hear the house: a shot in your room is the room roaring, not a thud through its walls.",
  "Walls, banks of earth and the edge of a wood give a shot back, each from where it stands, late by its own path; a wall behind a house is not heard through it.",
  "Your ears pay for it: a shot close by dulls them and they ring, more with every shot, and they come back over a minute. HEARING in the setup still turns it off.",
  "Each rifle reloads its own way: an AK's magazine rocked in and its handle racked, an M4's button and bolt catch, a belt gun's feed cover."],
  try:"The range: through the NCO's eyes beside a shooter on the line, then inside the range house; and the yard by the house's wall."},

 {edition:'7.239',title:'Real sides',date:'2026-12-01',lines:[
  "Every driver now sits on the side his real vehicle has him. The traffic keeps to the right, so the Mule, the cars, the van, the patrol car, the field transport and the airfield's vehicles are driven from the left; the British Jackal and 3-tonner are still driven from the right.",
  "A van's sliding door is on the kerb side, its right, and men get in there. Its driver's door, wheel and seat are on its left.",
  "Tracked carriers and amphibians put their driver at the front left, with the engine beside him on the right, as an M113, a Warrior or a CVR(T) does. The Basilisk's driver sits in the middle, as an M1's."],
  try:"FIRST NIGHT or any battle with traffic: watch a van stop and its passengers get in; the free camera (the \ key) over a Kestrel's open driver's hatch."},

 {edition:'7.238',title:'Which side',date:'2026-12-01',lines:[
  "A round that hits a man's right arm or leg now wounds his right one. It had been a toss of a coin, so a round through the arm you saw it hit could break his other arm, and the medic would splint that one.",
  "What you see follows the wound: a heavy round takes off the arm or the leg it hit, and a man hit in the arm flinches away from it, his shoulders turning toward his good side.",
  "The arena's REVIEW map is drawn with north at the top, as the battle is. It had shown the round upside down, as its mirror image.",
  "Attack helicopters, transports and the Stork seen at a distance were drawn as their mirror images. Now the Stork's radar dome turns with its beam, each helicopter's tail rotor is on its own side, and its rotor turns its own way.",
  "A tank's loader bails out down his own side of the hull, and men get into a van through its doors on the left, where its sliding door is."],
  try:"The arena, any round with rifles: watch a man hit in the arm, then REVIEW and compare the map with the arena seen from above."},

 {edition:'7.237',title:"The Mi-8, rebuilt",date:'2026-12-01',lines:[
  "The Mi-8 now looks like a Mi-8: the round glazed nose, the flat-sided cabin with its round windows, the dust filters on its engine intakes, the long thin tail boom with the tail rotor on the left of its pylon, the fuel tanks low on its sides and its wheels where a Mi-8's are.",
  "It is its real size and shape: its rotor's mast 5.5 m behind the nose and its tail rotor 12.75 m behind the mast, just clear of the main rotor's blades (they had overlapped). Its cabin, seats, doors, gun and pilots moved back with it.",
  "Its clamshell doors open for real: when it lands to let men in or out, the back of the fuselage swings out in two curved leaves.",
  "It has a sliding door on each side, as the assault Mi-8AMTSh has. Its men go out of both doors and the clamshell at once, each by the way nearest his seat, and run off on that door's side. They sit on fold-down seats of tube and webbing.",
  "Raids and lifts time each aircraft's take-off by its approach flown as planned, so they land in their planned order a few seconds apart; one that has to go round on the day lands late, as it would."],
  try:"Over the river or Lift after lift: the free camera (the \\ key) over a Mi-8 as it lands; watch its clamshells open and its men come out three ways."},

 {edition:'7.236',title:"The struggle",date:'2026-12-01',lines:[
  "A load too heavy to carry easily is tried, not refused. Four men will take on a 153 kg log, and you can see and hear it is hard: the lift comes up slowly, they walk slower, and their hands tire.",
  "A grip held hard gives out in seconds to a minute, depending on how hard it is held. Before it does, someone calls DOWN, they rest their hands for half a minute, and they lift again. Tired men can find they cannot get a load up at all.",
  "You hear the effort only when it is real: a grunt as a heavy lift goes, a groan through a lift that grinds or a grip that is going, hard breathing under the load, and a breath let out when it is down. Light loads are quiet. When the crew is chosen, more hands come first."],
  try:"Sandbox: a heavy log or Carry yard, Run, and get close with the free camera to listen. Your own E on a heavy load: your mates come, and you strain with them."},

 {edition:'7.235',title:"On the call",date:'2026-12-01',lines:[
  "A team lifts on the call and sets down on the call: the man leading shouts UP when everyone has hold, DOWN at the place, and each man moves as he hears it, a beat apart as men are.",
  "A man who misses the call goes when he feels the load move, a little late; a heavy box set down badly out of step can still tip over.",
  "Men at work step aside for a load too: a man filling sandbags stops, gets out of its way, and goes back to it."],
  try:"The sandbag yard: Carry yard, Run, and listen for UP and DOWN. Your own E on a heavy crate: you make the call."},

 {edition:'7.234',title:'Right-handed',date:'2026-12-01',lines:[
  "Every man was a left-hander, and always had been. The map runs east and south, and the figure's own left was turned the wrong way into it, so every man was drawn as his own mirror image: his rifle in his left shoulder, the knife and handset laid on his left showing on his right.",
  "Now his rifle is in his right shoulder and his right hand on its grip, and his kit is where his outfit lays it. The battle fires from the gun you see: a round leaves its muzzle, from his right shoulder.",
  "The guns are the right way round as well: a belt-fed gun's box on the side it feeds from, an SVD's scope on its left.",
  "A round that meets his right arm wounds his right arm. Hand to hand, a man winds up his swing over his right shoulder and carries his shield on his left arm.",
  "Pilots hold the collective in their left hand, door gunners' hands are no longer crossed, and men in seats, at desks and on ropes have each hand on its own side. The outfit panel's figure is the right way round."],
  try:"THE HALL: the free camera (the \\ key) round a rifleman, in front of him and behind; then any battle, a man on his sights."},

 {edition:'7.233',title:'Using it',date:'2026-11-30',lines:[
  "A man's hands are timed to where his own kit hangs on him. The tourniquet he reaches for is on his right strap, where it is drawn, and he gets to it a tenth of a second sooner than when his hands were timed to a standard man's chest; the drawn hand goes where the battle timed it.",
  "He wears a dump pouch on his belt. When it is quiet he keeps the empty magazine and puts it in the pouch, which costs him about half a second; with an enemy in sight, rounds about him, too frightened, untrained or with the pouch full, he lets it fall. At the ammunition boxes his kept empties are filled first.",
  "A magazine more than his pouches hold rides in his pack, and only his hands get it out. In a lull he kneels, takes his pack off, moves what he has room for into his pouches and puts the pack back on.",
  "Before an assault a trained section leader calls \"PACKS OFF!\" in the last cover. The packs lie where the men knelt, with what was in them; the men go in lighter and come back for them once the attack is over."],
  try:"Any battle with an attack: watch a section in its assault position, then look back for the packs lying there. Tab in a man's eyes shows his outfit: the dump pouch and what is in his pack."},

 {edition:'7.232',title:"Lying on it",date:'2026-11-30',lines:[
  "A man lying down now lies on his body as it is drawn: his back plate, his hips and his carrier's sides rest on the floor instead of sinking a centimetre or two into it.",
  "A man thrown down or held by a stun lies on his own trunk and carrier too; the old figure's narrower chest had held him in the floor."],
  try:"Any battle: the free camera (the \\ key) low beside a man who is down."},

 {edition:'7.231',title:'Glass',date:'2026-11-30',lines:[
  "Windows have glass in them. You see through a pane, and so does everyone else: it hides no one and nobody takes it for cover.",
  "A round goes through a pane losing a little (about 120 J of a rifle round), leaving its hole and cracks; three hits bring the pane down. A grenade thrown at a window breaks it and goes on in.",
  "A burst breaks the windows its wave reaches harder than the glass holds (about 3 kPa for a house's pane): those facing a grenade go out to some 35 m, and the glass comes down in pieces with the sound of it."],
  try:"FIRST NIGHT: look out of a window, shoot through one, or throw a grenade in the street and watch the fronts."},

 {edition:'7.230',title:"The review",date:'2026-11-30',lines:[
  "The arena has an after-action review: REVIEW on the arena's board opens the round from above, drawn from what was recorded as it was fought.",
  "Drag the slider or press PLAY: each man's track, whom he could see, the rounds and the discharges, the hits, and a cross where each man fell. The list beneath gives each down in the battle's own words and who put him down.",
  "The arc marks on a suit now lie on the suit itself: pits on the curve of a sleeve, hidden under a pouch, no longer a flat patch standing off a man's outline."],
  try:"The arena, any round: REVIEW on the board, at the end of the round or while it is fought."},

 {edition:'7.229',title:"Solid on the ground",date:'2026-11-30',lines:[
  "A helicopter on the ground is now solid to men on foot: its cabin, its cockpit and its tail boom stand in their way, as a vehicle does. Men let off at its doors go round it instead of walking on through its cabin.",
  "Nobody walks into a turning tail rotor: while it turns, men keep off its disc and the ground behind its tail, and go round the nose, in the pilot's sight, as the drill teaches. Going round costs a man crossing from one side to the other some nine seconds.",
  "The H-60's stabilator is now a part, struck by rounds and in the way of a man under the tail."],
  try:"Any battle with helicopters landing troops: the free camera (the \\ key) over a landing; watch the men come out of the doors and go round the nose."},

 {edition:'7.228',title:'Both sides',date:'2026-11-30',lines:[
  "A table or a bench is its top and its legs, not a block of wood: a round fired under its top now goes between its legs, and one into its top marks the top's own edge.",
  "A paper target shows its holes on its back too. A house's outside wall knows which side is out: a round marks its boards outside and its drywall inside (and a brick-skinned house its brick outside).",
  "Wood pushed out behind a round is held by its strength in tension across the grain, about half its strength in compression, so its exit is a little wider (2.65 times the round, not 2).",
  "A round leaves its mark on a tank: ball splashed on the plate, a hole where one went through, a smear where one glanced off. The marks stay on the hull as it drives and on the turret as it turns."],
  try:"THE RANGE: fire under and into a bench at the line, then walk downrange and look at a paper target from behind. FIRST NIGHT: a house's wall from outside, then from the room inside."},

 {edition:'7.227',title:"Make way",date:'2026-11-30',lines:[
  "Men step aside for a load coming. A man in its way who sees it steps out to the nearer side and waits till it has gone by; one with his back to it hears the carriers call COMING THROUGH, if he can hear it over what else is going on, and does the same.",
  "Your own hands on a heavy load: E on something too heavy for you alone calls as many of the nearest men as it wants. Stand at your place; up together; it goes where you walk, your mates keeping step; E again to set it down. The old two-man carry is this with two.",
  "A man takes a crate's rope handle in both hands, and three men can carry a box stretcher-fashion, one at each end and one at its side. A box in a man's arms turns with him at his body's pace instead of swinging round at once."],
  try:"The sandbox: Carry yard, Run, and watch the men give way to each other's loads. Or place a heavy crate, take a man, and press E on it."},

 {edition:'7.226',title:"Marks on the suit",date:'2026-11-30',lines:[
  "A man a discharge reaches now carries its marks: on the Lab's silver suit, arc spots burnt into its coating where each arc's root met him, more and wider with every pulse in the same place.",
  "They stay where they were made, on his chest, an arm, his hip or his head on the side the arc came from, and move with him as he moves, falls or lies. On cloth, and after lightning, a burn with its branching figure."],
  try:"The arena: the hall, Hall carbines (plasma). The free camera (the \\ key) close to a man after he has been hit."},

 {edition:'7.225',title:'Clean edges',date:'2026-11-30',lines:[
  "A strike's mark stops where its wall ends. A crater by a wall's end, a door's jamb or its top used to be drawn on past it, in the air; it is cut at the edge now, and a seam between two blocks of one wall is no edge.",
  "A round that goes through a wall marks the far side. The far face shows its own: paper its hole without the grey wipe, a stud wall's board torn out in flaps, steel a lip and flaked paint, and concrete, brick or stone a spall: the cone the round pushes off the back, wider than its crater going in (a .50 through the range house's 30 cm of concrete: 89 mm in, 147 mm out).",
  "A round through masonry now craters going in as one that stops does, its channel open. The spall's dust and chips fly on with the round."],
  try:"THE RANGE: a .50 at the range house's south wall, then walk inside and look at the same wall; or put rounds at its corners and the door's jambs."},

 {edition:'7.224',title:"The Black Hawk, rebuilt",date:'2026-11-30',lines:[
  "The H-60 is rebuilt as a Black Hawk is: its short nose under a steep windscreen, the gearbox hump with an engine either side of the mast, the main wheels standing out on their struts under the gunners' windows, the long tail wheel strut, and the swept tail pylon leaning to port, in Army green.",
  "Its tail rotor is where a Black Hawk's is, high on the starboard side of the pylon and canted 20 degrees, and a round meets it where it is drawn.",
  "Inside, the troops sit on tube-and-webbing seats hung from the ceiling, strapped in by four-point harnesses; the two gunners sit at their guns facing out instead of kneeling, and the pilots sit in armoured seats.",
  "Nobody aboard goes through the hull now: the gunners' knees and the pilots' boots had poked through it."],
  try:"Any battle with helicopters: the free camera (the \\ key) up to a parked H-60, round its nose and its tail, then in at the door."},

 {edition:'7.223',title:"On the screens",date:'2026-11-30',lines:[
  "The safety officer's ECG monitors in the booth now show each harnessed man's own heart: his beat at his own rate, faster the harder he works and the more frightened he is.",
  "A heart in fibrillation shows as a coarse red wave, a heart held still as a red flat line: what the safety officer sees before he calls the cease fire."],
  try:"The arena: the hall, Hall carbines (plasma). The free camera (the \\ key) up to the booth, behind the safety officer."},

 {edition:'7.222',title:"Weather and the laser",date:'2026-11-30',lines:[
  "Fog, rain and snow now take the laser that lays a discharge's channel, as smoke already did: the battle's own air for light decides how far it reaches.",
  "In fog the Lab's hall carbine reaches half as far, and the Foundry's lance a quarter (93 m against 400 on a clear day)."],
  try:"A battle against the Foundry in fog: their lances strike from far closer than on a clear day."},

 {edition:'7.221',title:"The Lab's sheet",date:'2026-11-30',lines:[
  "The Lab now keeps its sheet on every man in its rounds: the pulses that reached him, how much charge went through his head against his own seizure threshold, his seizures, jolts and locks, and his heart.",
  "Each man's threshold is his own: the stun setting was set for an average rested man, and in one round the men's were half his. Some seize after a few pulses, others only flinch.",
  "A stopped heart now stops the round: the officer calls a medical stop, nobody wins, and the physician works while the floor waits. The sheet is under the arena's tally."],
  try:"The arena: the hall, Hall carbines (plasma). Open the arena's tally and read the Lab's sheet under it."},

 {edition:'7.220',title:"How to carry anything",date:'2026-11-30',lines:[
  "Men now look a thing of any shape over and work out how to carry it: where a hand can take it (a handle, a bar, a box's bottom edge, under a log, round a drum's rim) and how many of them it wants.",
  "A light thing with a handle goes in one hand, a compact one in a man's arms, a long slim one on his shoulder; a long or heavy one to two men at its ends, or three to six along its sides. Each bears the share its balance gives him (the man at the near end of a 15 kg angle iron takes 11 kg of it), and the strongest take the heaviest places.",
  "A team lifts on the call, walks at the pace of its slowest man, turns a long load lengthwise to the way and goes round what stands in it. A thing too heavy for six is left where it lies, and they say why.",
  "A drum light enough is hugged by one man and a part-full one carried between two; missiles are things two men carry."],
  try:"The sandbox: the lab's Carry yard button, then Run: eight men and twelve shapes made at random. Or place 'Shape made at random' from Loose things."},

 {edition:'7.219',title:"Under a roof",date:'2026-11-30',lines:[
  "The arena's cell and hall now have a roof. Under it the floor is lit by the hall's own lamps when they are on, and only dimly through the roof lights when they are off: by night, with the lights off, it is dark, and night vision and the strokes' flashes are what you see by.",
  "Coming in from outside, a man's eyes take a moment to adjust. Sounds inside are indoor sounds, and no rain falls on the floor.",
  "The hall's steel skin screens radio: a set outside hears the strokes inside a thousand times fainter. From above (the map, a high camera) the roof is cut away so the fight can be watched."],
  try:"The arena: the hall, lights off, at night. The free camera (the \\\\ key) down on the floor, and up through the roof."},

 {edition:'7.218',title:"The listener",date:'2026-11-30',lines:[
  "Each side's radio man in a plasma round now listens: every burst a carbine fires is a click on his HF set, and he turns a small loop to find which way it came from.",
  "He passes it to his section as a place to look, on that line at the distance its strength suggests. Two loops of one side on the same burst cross to a fix.",
  "Steel near his loop bends his bearing: among the Lab's steel barriers he can be ten degrees out. Headquarters' men with an HF set do the same in any battle, so the Foundry's lances are heard and placed."],
  try:"The arena: the hall, Hall carbines (plasma), problem Steel. Follow a side's second man (the radio man) and read his words."},

 {edition:'7.217',title:"Full",date:'2026-11-30',lines:[
  "The Foundry's Lance no longer fires a bolt: its shot is a discharge, nine kilojoules down a channel its own laser lays, out to 400 m. It kills men by stopping their hearts or their breathing and burning them.",
  "It no longer burns through armour: a vehicle's hull or another frame takes the current round what is inside it, to the ground. Against armour the Foundry has its Saw and its Spike.",
  "The Lab's hall carbine now has a FULL setting: one heavy pulse and then a current held for over a second, long enough that it stops any heart it crosses. The Lab never issues it."],
  try:"A battle against the Foundry: watch its frames' lances strike as violet channels, and what their men do about the man who has stopped breathing."},

 {edition:'7.216',title:"Arc flash",date:'2026-11-30',lines:[
  "A transformer that fails (shot, caught in a burst, struck by lightning, or burning) now arcs until its fuse blows: a twelfth of a second of some 8,000 amperes, in copper's blue-green.",
  "At night it lights the street like daylight for that moment, and anyone who sees it close by, his eyes used to the dark, is dazzled for a few seconds. By day it is just a flash and a bang.",
  "It burns only a man right beside it up the pole, never one in the street below."],
  try:"Any town at night with its lights on: shoot the can on a pole (the transformer)."},

 {edition:'7.215',title:'Probes',date:'2026-11-30',lines:[
  "A TASER's two probes now fly where the officer aims them: the top one along his line, the bottom one eight degrees under it, so they part a foot for every seven feet. He aims the pair so both land on the man.",
  "Each probe meets what the man is wearing where it lands: a shirt it goes through, a thick winter coat it may not, and a probe on a plate carrier's plate never reaches him. The current jumps a little clothing and arcs as it does.",
  "Then the pulses run between the two probes, nineteen a second. Far enough apart, they lock his muscles and he goes down; close together it only hurts; both in one arm, he cannot hold his gun. A probe right over the heart of a thin man is the dangerous one.",
  "At three metres it nearly always works; at five to seven, the bottom probe often goes under or between his legs, and it works about half the time to three times in four."],
  try:"FIRST NIGHT (the play list): watch an officer close to TASER range and the two thin wires to the man he puts down."},

 {edition:'7.214',title:'Crisp strikes',date:'2026-11-30',lines:[
  "A bullet's mark is its own now. Every strike on every surface used to leave the same masonry bruise, 5 to 15 cm across, spun to a random angle: on a paper target as on a concrete wall.",
  "Paper is punched at the round's own size (a 5.56 leaves a 5.3 mm hole with a grey ring and a few short tears, a 9 mm 8.5 mm); concrete, brick and stone crater by the round's energy and the wall's strength (a 5.56 about 4 cm across in concrete); steel takes the lead's splash with the paint gone; glass cracks; wood splinters.",
  "A round that comes in at an angle leaves its mark drawn out along its line (twice as long at 60 degrees), and a low one ploughs a furrow in sand or earth. Every edge is sharp up close; far off a hole is the speck it should be.",
  "On the range the marks stay on the targets as they swing, fold and run, and a swung steel plate is drawn where the rounds strike it (it was drawn some centimetres off)."],
  try:"THE RANGE: shoot the Figure 11 at 100 m and walk up to it (or fly the free camera to it); then the steel and the range house's wall."},

 {edition:'7.213',title:'Lightning strikes',date:'2026-11-30',lines:[
  "Lightning now strikes something. Each flash has its own current (half of them over 31,000 amperes), three or four strokes down the same channel, and sometimes a long 'hot' current after them.",
  "Its leader comes down anywhere under the storm and takes the first thing it comes near enough to: a tree, a wall, a mast, the power line, or a man on open high ground. At 30 kA a lone man in a field draws the strikes within about 18 m of him; a tree 10 m tall, 41 m.",
  "Its current hurts men the ways real lightning does: most often through the ground (lying near the strike is the worst place to be), by a side flash from a struck tree to a man under it, through a hand on a struck pole, by the streamer a man sends up when the strike nearly took him, and least often directly.",
  "A big enough current stops a man's heart (it usually starts again by itself) or his breathing for minutes: a mate breathing for him keeps him alive.",
  "Struck trees split or lose a strip of bark, and a long strike can set wood alight; a line struck, or close to a big strike, trips. The flash lights the battle, its crash is on every radio, and it leaves a scorched star on the ground.",
  "On a small map lightning almost never comes down on it (a storm's strikes spread over kilometres); on the large maps, about one in eighteen does."],
  try:"Any battle on a large map in a storm (weather STORM): watch the trees and the men lying in the open."},

 {edition:'7.212',title:'Lit inside',date:'2026-11-30',lines:[
  "Every map's houses are drawn in their own light now, not only maps under about 510 m square: the picture of a building's inside light covers a window round the buildings instead of the whole map. The range, the airbase and river maps and the pristan's 267 houses had no inside light in the picture at all.",
  "Inside goes up to each building's own ceiling, a hall's or a hangar's, from the ground it stands on; everything above 2.7 m was drawn in the open day before.",
  "The range house is roofed and lit by its own lamps, by day and by night: some 800 lux at the bench, 200 to 550 down the lanes. A lamp's light reaches the next room through an open door, as the daylight does.",
  "In a lamp-lit room by day your eyes settle on the lamps; before, they were held to the battle's own measure of the day and the room came out black."],
  try:"THE RANGE: walk into the range house from the tables and give your eyes ten seconds."},
 {edition:'7.211',title:'Loose',date:'2026-11-30',lines:[
  "A radio's whip antenna is a springy rod now, not a stick: when the man carrying it speeds up it lags back, when he stops it is thrown forward (some 12 degrees from a run), and it rings back and forth a second or two before it stands still again.",
  "Snug things stay snug: the pouches, the radio and the canteen ride with him as they did. What is loose on him moves."],
  try:"Any battle: a section leader's whip as he sets off and as he goes to ground; or in the hall, from the gallery."},
 {edition:'7.210',title:'His outfit',date:'2026-11-30',lines:[
  "Select a man, or go into his eyes, and his outfit is on the screen (PANELS: His outfit): him from in front and from behind with each thing he carries where it is on him, and a list of everything by where it is (his head, his front, his sides, his straps, his belt, his back panel, his hands, his pack) with what each weighs and the rounds left in his magazines.",
  "At its foot, his load over his own weight and what it leaves of his push off the ground: a 77 kg man carrying 26.5 kg pushes off with 55% of what he would empty-handed.",
  "Click its title to fold it to one line (his name and his load); in his eyes, Tab folds it."],
  try:"Any battle: click a soldier. In the hall, the arena's men have no packs: see where their radios and charges ride."},
 {edition:'7.209',title:'The load',date:'2026-11-30',lines:[
  "A man's load is now what he carries, weighed thing by thing: his rifle and its sight, every round in it and in each magazine by its calibre, the magazines themselves, his grenades by kind, his plates and helmet, his belt and pouches, his clothes and boots, his canteen's litre, his radio, and his pack with what is always in it. Before, it was one number for his role.",
  "So it changes as the fight does: a magazine fired off is 0.37 kg less on him, his plates out 5 kg, his pack off 5.7 kg. A rifleman with his assault pack carries 37 kg (the old table said 26: the pack weighed nothing); without it, 32.",
  "His legs feel it: a rifleman's 6 m rush from prone takes 4.0 s where it took 3.9, a gunner's 4.4 where it took 4.2, and he tires a little sooner."],
  try:"Any battle: watch a section with packs on against one without (the hall). The record is S.outfitOf for the curious; the next piece puts it on the screen."},
 {edition:'7.208',title:'Where it hangs',date:'2026-11-30',lines:[
  "Everything a man carries now sits on what it really hangs on. A belt round his waist (a padded battle belt under a plate carrier, a web belt otherwise) carries his aid pouch at the small of his back, his canteen behind his hip and his pistol's magazines at his front; before, they hung in the air behind his seat with nothing to hang from.",
  "With no pack on (the hall's men leave theirs in the changing room) his radio rides in a pouch on his back panel and his charges in another, flat on the plate; with his pack on they are inside it and the radio's whip comes up out of the lid. Before, they stood in the air a hand's breadth behind him.",
  "Grenade pouches face out from the cummerbund; his tourniquet rides on a shoulder strap and the handset hangs from its clip on the other, its coiled cord over his shoulder to the radio. Each pouch lies on the curve of the plate under it.",
  "Measured over four armies' men of every role, standing and crouched, pack on and off: 38% of the things on them were within a centimetre of what they hang on; now 99%. The first piece of the outfit: next, what each thing weighs and where it is, so that his load is what he carries."],
  try:"The arena, any floor, rifles: the free camera (the \\ key) behind a man. Or any battle: close behind a section leader, his radio's whip out of his pack."},
 {edition:'7.207',title:'The torque',date:'2026-11-30',lines:[
  "A helicopter's engines turn its rotor, and the rotor turns its body the other way: its tail rotor, out on the boom, holds it straight, as far as its own blades can push. Lose the tail rotor and nothing does: an H-60 hovering with it shot away spins up to some 90 degrees a second before its pilot knows what has happened.",
  "Its crew then do what they are taught: throttles off, which takes the torque away, and the autorotation of the last edition. Low in a hover they let it settle and cushion it, landing hard but whole; fast, the fin keeps the nose straight and it glides down as with no engines; slow and high, it is the dead man's zone again.",
  "Lose both engines and the torque goes too: the tail rotor, still set to hold it, kicks the nose the other way until the pedals catch it. A Mi-8, its rotor turning the other way, spins and kicks the other way."],
  try:"A landing against heavy air defence: watch for 'The tail rotor is gone: it turns on its own torque.', then 'Throttles off: autorotating.'"},
 {edition:'7.206',title:'In both hands',date:'2026-11-30',lines:[
  "A man's hands now go where hands hold a thing: a sandbag by its two ears, an ammunition crate by its end handles, a can or an ammunition box by the handle on top, a carton flat-palmed on its ends, a rifle by its pistol grip and its handguard, a pistol by its grip. Lifting it, carrying it, putting it down and throwing it, the hands stay on those places.",
  "Shift+G throws the gun in your hands where you look: a pistol in one hand, tossed underarm to a mate's feet or overarm further off; a rifle across both hands. It lies where it comes to rest, for whoever picks it up.",
  "A throw meant to land at a place is lobbed now, not thrown flat to skid on past it."],
  try:"Take a man, look at a spot a few metres off and press Shift+G to throw him his own rifle there; or pick up a sandbag or a crate with E and watch his hands."},
 {edition:'7.205',title:'The throw',date:'2026-11-30',lines:[
  "A throw is now the man's whole body: he steps into it, his hips turn, then his chest, his arm comes through behind them and whips over, and the thing leaves his hand at the speed that motion gave it. Nothing is a fixed speed any more: a grenade goes at about 20 m/s and carries some 35 m (the army's average soldier), a sandbag swung up in both hands at about 4.",
  "How he throws it is by what it is: a grenade, a pistol or a magazine overarm for distance or tossed underarm to a mate; a sandbag, a crate or a box swung up from between his knees in both hands, pushed from his chest, or heaved over his head. A heavier thing is slower at every joint at once, by the same muscles.",
  "He picks how hard to throw from what he believes his own throw does, and a raw man's belief is further out than a trained one's; his timing and his muscles vary a little each time, more when he is frightened or tired. Where it lands comes from that, not from a roll of the dice.",
  "Things in a man's hands and things in the air are drawn smoothly between the battle's steps now, so a thrown sandbag no longer jumps ahead of the hand that threw it."],
  try:"Take a man (a sandbox's LOOSE THINGS, or any sandbag), pick up a sandbag or a crate with E, look where you want it and press G; then try a pistol from further off."},
 {edition:'7.204',title:"The rotor's own speed",date:'2026-11-30',lines:[
  "A helicopter's rotor now has a speed of its own, as a flywheel has: its engines hold it at its rated turn while they can. With both engines gone and the collective where it was, it slows in a second or two, and the lift goes with it; lowered, the air coming up through the disc as it sinks turns it again.",
  "A crew that loses both engines now flies it down as pilots are taught, on its own physics, not by a rule: a moment to know, the collective down and the nose held up for the rotor's sake, a glide at the speed that sinks slowest, a flare near the ground to bleed the speed, level, and the collective pulled to cushion the touch.",
  "From 150 m it is down in about twenty seconds, where the rule took a minute. The best land it, others land hard, and low and slow there is not the height to make it (the dead man's zone of the height-velocity diagram).",
  "Flying one yourself, your collective spends the rotor's speed: pull more than the engines give and NR (on the readout) falls, and with it the lift. With the engines gone, lower the collective at once.",
  "A crew's cyclic now trims against a steady push, and keeps to the rates its aircraft is flown at."],
  try:"Take the stick of a helicopter (the play list's own aircraft) and watch NR as you pull; or a landing against heavy air defence, for a crew's 'Both engines out: autorotating.'"},
 {edition:'7.203',title:'The range',date:'2026-11-30',lines:[
  "A range of your own (the play list: THE RANGE). You start in the shed, hands empty: ten rifles and five pistols lie unloaded on their benches, each drawn as the gun it is, its magazines beside it. Look at one and press E: your hands go out to it and it comes up into them.",
  "A gun is now its magazine and its chamber. R puts a magazine in (off the bench you look at, or from your pouch); on a closed bolt the chamber stays empty and the trigger clicks until R works the handle. Fire the last round and an AR's bolt stays back; a new magazine sends it home.",
  "T takes the magazine off, Y makes the gun safe, U is a press check, X the safety, I holds it up to look it over (the mouse turns it), E lays it on the bench you look at. At the ammunition point, E asks the NCO for two filled magazines.",
  "The optics bench has sixteen sights and the kit a rail takes; E fits one by hand, by its own mount. A sight never zeroed on that barrel shoots off: the panel's target camera shows the group's centre and the clicks it asks for, and the arrow keys turn the turrets.",
  "Paper holes where the rounds went; steel swings on its chains and rings, heard after the sound comes back; pop-ups fall; a figure runs on a rail at 150 m; the range house's carriers take a sheet to 3-25 m. The Foundry's old treaty frames walk the far ground, ball sparking off their plates."],
  try:"THE RANGE: E on the M4, R, R, then the ACOG on the optics bench and five rounds at the 100 m zeroing card on lane 2."},
 {edition:'7.202',title:'Hall colours',date:'2026-11-30',lines:[
  "In the arena each side now wears its own colours, as force-on-force training does: Blue in slate-blue training shirts, Red in brick-red, both over dark trousers, with bright bands in the hall's own blue and red round both arms, both thighs and the helmet. Before, both sides wore the same grey-green and could not be told apart at twenty metres.",
  "In the Lab's plasma rounds the silver suits carry the same bands. Nobody wears his field pack in the hall."],
  try:"The arena, any floor and problem, rifles or Hall carbines: the free camera (the \\ key) down among the men."},
 {edition:'7.201',title:'The hall floor',date:'2026-11-30',lines:[
  "The Lab's rounds in the hall now have their staff on the gallery, drawn where they stand 4.5 m up: the officer in charge, two measurers, the safety officer at the heart monitors, the physician and the intern with his G90. When a man's heart stops, the physician runs along the deck, down the steel stair and through the door onto the floor to him.",
  "The courts' floor is laid over a bonded copper grid, so a stroke into it puts no voltage across a man lying on it, and a harness sends half as much through a sweating man's heart. On soil, a man lying with his head toward where a stroke goes in takes its current. New problem: Steel, barriers bonded to the floor that take any stroke laid within 20 cm of them.",
  "The strokes leave their marks: arc spots on steel, charred branching burns on the panels, small burns on the floor, pale spots where FLASH takes the paint off, a wisp of smoke at the moment. A grenade beside a wall now blackens it."],
  try:"The arena: the hall, Hall carbines (plasma), problem Steel. The free camera (the \\ key) up to the gallery, or close to a column after a minute of fighting."},
 {edition:'7.200',title:'Rigid rotors',date:'2026-11-30',lines:[
  "Every helicopter is now a rigid body turned by the forces on it. Its pilot flies it through the cyclic and the pedals: the cyclic tips the rotor's disc, and the tipped disc turns the airframe, a little late, as a real rotor's flapping does. Before, its attitude simply followed what its pilot wished.",
  "So it answers the air and a hand. Rising air under one side of an H-60's rotor lifts its nose, not its side: the blades reach the top of their flap a quarter turn after the lift, the way a spinning thing answers a push. A Mi-8, whose rotor turns the other way, drops its nose instead. Its stabiliser and fin each meet the air where they are, and a push on its tail swings its nose round.",
  "Its pilot feels it and corrects, as well as his skill lets him."],
  try:"Any battle with a helicopter hovering: the free camera (the \\ key) beside it, and watch it ride the gusts on a windy day."},
 {edition:'7.199',title:'In the lee',date:'2026-11-30',lines:[
  "A helicopter's outwash no longer blows through walls. What stands in its way stops the part of it below its top, and behind it the air is in its lee: calm close behind a house, coming back over the next twenty or thirty metres. A garden wall or a row of sandbags shelters a man lying down and hardly one standing.",
  "So a man behind a wall keeps his feet and his eyes in a landing zone's storm, the grass behind a house hardly stirs, and the ground there is not scoured: the dust a hover raises over a village is a tenth less."],
  try:"Any battle with a village and a helicopter coming in low: the free camera (the \\ key) behind a house as it lands."},
 {edition:'7.198',title:'Breaking point',date:'2026-11-30',lines:[
  "An aeroplane's structure can now break. Each half of the wing, each half of the tailplane and the fin carries what the air on it, what is pressed on it and its own weight make it carry, and is as strong as the rules its kind is built to make it: past its limit it bends, and past one and a half times that it breaks off.",
  "The 172 is built for 3.8 g at its greatest weight, so it flies through the certification gust with a fifth to spare. Press 2 kN down on one half of its tailplane and nothing happens; press 6 kN and that half breaks off, and the aeroplane, with its tail's balance gone, pitches and rolls away by its own forces.",
  "The instructor's station shows how much of its limit each structure carries now, and the most it has carried."],
  try:"FLY THE 172, LESSON: IN THE CIRCUIT, then INSTRUCTOR: a push on the left tailplane, 10 kN down, 0.5 s, now."},
 {edition:'7.197',title:'The proving air',date:'2026-11-30',lines:[
  "The air can be given a gust: a sheet of rising air like the one aircraft are certified against, a ball of moving air of any size, or a box of it standing over an area. It is put into the battle's own air, so everything meets it there: each part of an aeroplane where that part is, the grass, the men, the smoke and the dust.",
  "And an aeroplane can be pushed: a force on one of its parts (a wing tip, either half of the tailplane, the fin, the nose) for as long as you hold it. The body takes it at that part, so it turns as well as moves.",
  "The 172 flying hands off into the certification gust takes about 2.6 g, as the formula the rules use predicts, then its nose drops as its tail meets the gust after its wing. Rising air under one wing banks it away from that wing; a push down on the left of the tailplane lifts its nose and drops its left wing."],
  try:"FLY THE 172, LESSON: IN THE CIRCUIT, then INSTRUCTOR: under 'The air and a hand', a front of 15.24 m/s up, 37 m, ahead, now. AGAIN (F2) flies the same lesson without it."},
 {edition:'7.196',title:'The conversion',date:'2026-11-30',lines:[
  "The tilt-rotor now tilts. Its nacelles turn from up, as a helicopter, to forward, as an aeroplane, and its thrust turns with them; its wing lifts as the air comes, so that at 120 m/s the wing carries all of it and the proprotors only pull it along.",
  "Hovering, the wing sits under the proprotors' own wash and pushes back on it: the aircraft needs about a tenth more thrust than its weight to hover, as the real one does. Nothing is added for that; it is the wing's own drag in the air coming down on it.",
  "Its crew fly it through its conversion corridor, the speeds it can be flown at for each angle of its nacelles, worked out from the same forces: no slower than its wing and its nose allow, no faster than its blades take edgewise. Slowing from 120 m/s takes it about 5 km, so it starts slowing far out.",
  "Its blades are hit where its discs are as they stand, and its engines where the nacelles lie. Its wash only comes down on the ground once its proprotors face it."],
  try:"THE BEACH, doctrine 'Present: from over the horizon': the free camera (the \\ key) out over the sea to meet the tilt-rotors coming in, nacelles forward, and watch them come up as they slow for the ground behind the beach."},
 {edition:'7.195',title:'Lighter air',date:'2026-11-30',lines:[
  "A helicopter hovering low no longer slows the whole battle. The air that carries its dust is worked out once for the smoke and the dust together, and only the ground close under its rotor is stepped as finely as the fast air there needs; a hundred metres out, where its outwash is a breeze, the dust is carried in one stride.",
  "The beach landing with tilt-rotors runs at about 13 ms a step where it took 23; ten helicopters hovering low cost about 4 ms each where they cost 8 or more.",
  "The dust a patch of ground gives up now starts on that patch. Before, each patch's dust spilled a metre onto its neighbours, so a road between dusty fields carried dust it never gave: a pilot looking along a road under his own rotor now sees the road for what it is."],
  try:"THE BEACH, doctrine 'Present: from over the horizon': the tilt-rotors' dust behind the beach five seconds after H-hour, at the battle's own speed."},
 {edition:'7.194',title:'One fleet',date:'2026-11-30',lines:[
  "Every helicopter in a battle is now the battle's own aircraft, flown by its pilot, hit where the rounds go and carrying its men in its seats. The recovery aircraft, the casualty helicopter after a fight, the outbreak's evacuation flights and the beach landing's lifts no longer have an older, simpler stand-in behind a switch, brought down by a die thrown for each man in range.",
  "A present-day beach landing sends tilt-rotors: two proprotors on nacelles at the wing tips, 24 men on seats down the cabin walls, out by the crew door and the ramp. They fly with the nacelles up, as they do coming in to land, sink no faster than 4 m/s (the limit crews keep to avoid the vortex ring), and each proprotor drives its own column of downwash.",
  "A round meets a tilt-rotor's blades where its discs really are, out at the wing tips. Losing a proprotor's gearbox brings it down, and so does losing an engine once the cross-shaft through the wing has been cut.",
  "The map no longer draws a box helicopter on top of the real one for the recovery and casualty flights."],
  try:"THE BEACH, doctrine 'Present: from over the horizon': watch the lifts come in behind the beach five seconds after H-hour."},
 {edition:'7.193',title:'Through the blades',date:'2026-11-30',lines:[
  "A turning rotor is drawn as the eye catches it: each blade smeared over the angle it turns while the picture is taken, darker near the hub and fainter at the tips, the cloud and the sky showing through. The old grey disc cut a hole in the cloud the shape of the rotor, and stood on parked helicopters too.",
  "The speed is the battle's own: a parked rotor shows its blades still, one starting up shows them sharp, then with short smears, then as faint fans; on a slow machine, where each picture stands for longer, the fans meet in a ring.",
  "Every rotor and propeller in the game now looks this way, from one place: the helicopters near and far, the Ka-52's two rotors turning against each other, the tail rotors, the 172's propeller outside and from its seat, the Stork's, the landing's lift helicopters, the drones' props and the air viewer's films.",
  "The H-60's rotor now turns anticlockwise seen from above, as American rotors do, and its blade strikes follow the same blades as the drawing."],
  try:"LIFT AFTER LIFT on a clear day: the free camera (the \\ key) under a Ka-52, its rotors against the cloud."},
 {edition:'7.192',title:'The hall',date:'2026-11-28',lines:[
  "Plasma arms, as the research that exists would make them: a laser lays a thin ionised channel along the aim at the speed of light, and a capacitor discharge follows it, a small guided lightning stroke. It strikes the man it meets, or a man or steel it passes within a hand's breadth of.",
  "The Lab's hall carbine on STUN, with every man in the training harness: the stroke runs through his head to a collar and usually knocks him out for half a minute. A weak bank, a loose collar or sweat-soaked boots can send it through his heart; on the wrong part of his own beat that stops it, and a defibrillator must get to him in minutes.",
  "FLASH is the laser alone: a flash-bang where it lands, deafening and dazzling without a current. Smoke stops the channel. Each burst cracks and tears, the charger whines up after it, the arcs light the men near them and shine on the suits, and every burst crashes on a radio for kilometres.",
  "Try it: THE ARENA, arms 'Hall carbines (plasma)', any floor, the lights down."]},
 {edition:'7.191',title:'The G90',date:'2026-11-28',lines:[
  "A portable amateur radio station: the Xiegu G90, a 20 W shortwave set with its own aerial tuner, and five sets of its kind (the Icom IC-705, the Yaesu FT-818, the Elecraft KX2, a (tr)uSDX kit and a vehicle's CB). Each works as the real set does: its modes, its aerial strung up as a wire, its feeder and tuner, its battery.",
  "The mode matters. Noise grows with the width a signal is heard in, so Morse through a narrow filter and a good ear gets through 16 to 21 dB further than voice, and FT8 some 27 dB: 20 W of FT8 carries as far as 10 kW of voice. A skilled operator goes to Morse when voice will not read; an elite one with a computer to FT8 or JS8, slower but deeper.",
  "Every set's receiver has a waterfall: select a man with a radio and the panel shows what is on the air round his dial, as strong as the battle's own radio model says. The net's calls as they are spoken, a drone's video and control link, a jammer's barrage; on HF the noise rises at night and crackles when a thunderstorm is near.",
  "No net of the battle works on HF yet: the G90 listens, and its battery is not yet the battle's."],
  try:"In the operation form, FORCES, set HF SET to Xiegu G90. In the battle select the company commander (his card reads Company commander); the waterfall opens on his VHF set, and its list has his G90."},
 {edition:'7.190',title:'Towers',date:'2026-11-28',lines:[
  "The country has its masts now: lattice towers, guyed masts, monopoles, monopines dressed as pines and now and then a tall broadcast mast, out to 20 km round every battle. Each stands where the world puts it, so two battles at one place see the same towers.",
  "Each is lit by the rules of the place it stands in: round I69 the FAA's (red beacons flashing together up the mast, white strobes on the tallest, steady red on a short one near a runway), elsewhere ICAO's. A photocell switches them at dusk, sooner under an overcast. With the mains down and the battery flat a site goes dark, unless it has a generator.",
  "How far a light is seen comes from the air between: clear air, rain, fog, cloud and smoke. In fog the red points are lost a few hundred metres off; on a clear night they stand to the horizon. The 172's pilot reads the runway's PAPI lights the same way.",
  "They are solid. A 172, a helicopter or a jet that flies into a mast or a guy wire is lost, and the 172 falls on to the ground. Pilots see them: a helicopter keeps above masts and guys and will not land under a guy, and a jet flying low climbs over a mast as it would over a hill."],
  try:"PLAY: IN THE AIR, FLY THE 172 at dusk or at night and look out over the country; or any battle at night with the camera high up."},
 {edition:'7.189',title:'The arena',date:'2026-11-28',lines:[
  "A new mode, first on PLAY: THE ARENA, a training hall where the battle's own men are measured. Three floors: the cell, 50 metres square; the hall, 100; the yard, 250 under floodlight masts.",
  "Ten problems on them, from an empty floor to a village, each built to ask one thing of a man: who sees first, angles round pillars, which lane, fire and movement between low walls, the ring's keep, a kill house, a maze, streets and windows, a box to hold and a gauntlet to run.",
  "Any match, one against one to one against twenty or a section against a section, each side at its own grade from untrained to elite; every man keeps his own strengths and quirks inside his grade. Rifles, pistols or the section's own kit; the lights on, at dusk or off.",
  "Rounds are short and, with LOOP on, the next starts on its own. The board beside it shows who saw whom first and how far off, each man's first round, his rounds and hits and who he put down, and the tally of every round of the same set-up."],
  try:"PLAY: THE ARENA. First sight, then One against five, then Clear the house; or THE ARENA card for your own."},
 {edition:'7.188',title:'Heard underfoot',date:'2026-11-28',lines:[
  "The men hear footsteps the way you now do: by what the boots land on. A man walking on a road or on gravel is heard further off than before; on soft grass or sand he has to come much closer before a sentry places him. Running is heard far off, a careful step close in.",
  "So the ground matters to a night approach: keep off the roads and the gravel, cross the grass. Dry stalks and cold squeaking snow still give you away."],
  try:"Play a night battle and send a man round to a sentry's back, once along a road and once across the grass."},
 {edition:'7.187',title:'Underfoot',date:'2026-11-28',lines:[
  "Footsteps are new. Each one is made for that step: boots crunch through snow and squeak in it on a hard frost, squelch and suck in mud, swish through long grass, hiss in sand, crack on gravel, splash through puddles and slosh when wading, knock on a wooden floor and click on a road.",
  "They come from the battle itself: when a man's stride puts his foot down, on the ground under that foot, as hard as his weight and his pace put it there. A man breaking trail in deep snow is heard taking his slow steps; a careful man is quieter; a running one louder.",
  "How loud a step is depends on the ground too: gravel carries further than grass, deep fresh snow soaks a step up, cold snow squeaks loudest."],
  try:"Look through a man's eyes (or bring the camera down close) and walk him from a road onto grass, into mud or across the snow of the winter map."},
 {edition:'7.186',title:'The instructor',date:'2026-11-28',lines:[
  "The 172 has an instructor's station: open INSTRUCTOR at the top left and fail its vacuum pump, alternator, pitot, static ports, a magneto, a plug, the fuel or the door, now or at a moment of the flight: the run-up, the take-off run, the climb-out, the downwind, below 500 ft on final.",
  "The checklist now has the handbook's emergency lists, and brings one up by what you can see, as a pilot finds a failure: the LOW VOLTAGE light, the suction gone, the engine stopped or running rough. SHIFT N is the master's alternator side, I the alternate static."],
  try:"PLAY: IN THE AIR, Fly the 172, then INSTRUCTOR at the top left."},
 {edition:'7.185',title:'The compass',date:'2026-11-28',lines:[
  "The world has a magnetic field: the real Earth's, from NOAA's World Magnetic Model 2025, read wherever a battle is placed on the planet and on its own date. At Clermont County in 2026 magnetic north lies 6.3 degrees west of true and the field dips 66 degrees into the ground.",
  "The 172's compass is a real wet compass: a magnet card floating in fluid, hanging along whatever the aeroplane's motion makes feel like down. So it reads the magnetic heading, and in a bank or a change of speed it does what real compasses do.",
  "Turn from north and the card first swings the wrong way, then lags far behind; turn from south and it runs ahead. Speed up on an east or west heading and it swings north; slow down and it swings south. Roll out, wait, and it settles. Pilots learn these as UNOS and ANDS; here they simply happen.",
  "The pilot sets his heading gyro to the compass at the run-up, so the gyro reads magnetic too, as the runway numbers do."],
  try:"PLAY: IN THE AIR, FLY THE 172 (a circuit start), C for the seat camera, and look up and right at the compass on the glare shield as the pilot turns."},
 {edition:'7.184',title:'Failures',date:'2026-11-28',lines:[
  "The 172 can now fail as a real one does, each failure in the part that fails: the vacuum pump, the alternator, the pitot tube and the static ports, a magneto, a spark plug, the fuel's vent or screen, water in a tank, carburettor ice, a door coming unlatched. Nothing is painted on a gauge: every instrument still reads its own machine, so you find the failure the way a pilot does.",
  "A sheared vacuum pump leaves the attitude and heading gyros running down: they hold at first, then wander a little more with every turn as their rotors slow, and at last tumble. The turn coordinator is electric and keeps working.",
  "With the alternator gone the battery carries everything: the ammeter shows the discharge and the LOW VOLTAGE light comes on at once; with the lights and radios on, the radios drop out after some 25 minutes and everything goes dark after about 37.",
  "A pitot tube blocked at its mouth and drain turns the airspeed indicator into an altimeter, reading higher as you climb; blocked static ports freeze the altimeter and the VSI. The alternate static source under the throttle reads the cabin instead, a few knots off.",
  "The 172's own pilot now holds the throttle still through his magneto check, as the handbook has it, and will not take off with a dead magneto or a fouled plug."],
  try:"PLAY: IN THE AIR, FLY THE 172 and watch the pilot's run-up. The instructor's station that sets the failures is the next piece."},
 {edition:'7.183',title:'Wait your turn',date:'2026-11-28',lines:[
  "A soldier who reaches a wall or a window with a mate already going over it now slows and stops on his own legs, a little short of it, where he used to stop dead from a run in a single frame.",
  "He sees the place is taken from a couple of metres out, so a running man has the ground he needs to stop (about 0.7 m from a run), and he waits for that place even as he closes up, so he does not squeeze in beside the man in it."],
  try:"PLAY: a battle in a village (winter, 240 m); watch a section go through a house's windows. The second man to a window slows and stands short of it while the first climbs through."},
 {edition:'7.182',title:'Last man',date:'2026-11-28',lines:[
  "A recovery team no longer flies off with one of its own half through the aircraft's door. It used to wait a fixed minute for a wounded teammate being dragged to the aircraft, counted from when it first began to wait. A slow drag used the minute up, and the team boarded and lifted while he was being lifted in.",
  "Now the team finishes lifting in anyone it has started on. It also waits for a teammate being carried as long as the carry keeps gaining ground. A carry that has stopped for a full minute is still given up on: the aircraft is a target for every second it waits."],
  try:"PLAY: a battle, then RECOVERY on a man who is down, by air; watch the team at the aircraft when one of them is hit on the way."},
 {edition:'7.180',title:'Finals',date:'2026-11-26',lines:[
  "The 172's instructor flies the field's PAPI when its lights are on: he reads its two lamps, one red and one white on the path, and holds them to the flare. With them off he flies his own picture to a point past the landing threshold. At I69 he used to land on 04 only 37 m past its displaced threshold, low on its 4-degree PAPI.",
  "Carb heat now clears the ice on the descent. A carburettor's walls sit near the air's own temperature even in the fast jet past the throttle plate; the old model took the jet's temperature for the wall's, so full heat on final still left the plate at -10 C. Now it is at +46 C, and with the heat off the plate still ices at descent power on a humid day.",
  "A 172 started in the air is trimmed at the speed it flies and at its own pitch: started on the downwind it holds its height hands off, where it used to lose 158 ft in ten seconds.",
  "The 172's gear moves its weight as it folds (the centre of gravity about an inch aft with it up), and its fuel and rear baggage stand at the handbook's arms."],
  try:"PLAY: IN THE AIR, FLY THE 172, then LESSON: the final start at night, with the field lit; or by day, with the carb heat off on the descent."},
 {edition:'7.179',title:'Carriers',date:'2026-11-28',lines:[
  "Body armour is what it is. Every soldier had worn the same plate carrier whatever his army gave him, drawn as a stack of round lumps, his pack a barrel and his pouches sausages, and whether a bullet met a plate was a roll of the dice.",
  "Now a man's carrier comes from his army's issue: his plates in it, or out of it where his army ran short (some of Zarechye and the Fifth), a soft vest for a Whistle fighter with only soft armour, nothing for one with none. Plates fit the man, and are ceramic, polyethylene or steel by what they stop, with side plates where his army issues them.",
  "Close to, it is drawn as a carrier: panels cut to the plate's shape, their top corners cut away for the rifle's stock, a cummerbund round his sides, padded straps, webbing, a drag handle and a placard. With its plates in a panel is rigid and stands off his chest; empty, it lies on him like cloth.",
  "His kit is modelled too: an assault pack with its lid, pockets and straps, boxed magazine and first-aid pouches, a radio, a water bottle, grenade pouches, smoke, his knife and his tools.",
  "A plate stops what it covers, where it is. A bullet into the middle of his chest meets the plate; one into his stomach, his armpit or his collarbone does not, nor one into his belly. Lying down, his back plate faces the sky. A man without his plates carries less and moves easier."],
  try:"PLAY: in a battle with Zarechye or the Fifth, zoom the free camera right in on a section and look for a man with his plates out; watch the log for a man hit on his plate."},
 {edition:'7.178',title:'On the beam',date:'2026-11-28',lines:[
  "The 172's navigation radios have stations to hear. Falmouth and Midwest VORs, Sporty's beacon at the field and the localizer and glide slope at Lunken stand where they really are, on their own frequencies, and the 172 hears them through the same radio every set in the game uses.",
  "The VOR head works: turn the OBS knob at its lower left and the needle, the TO and FROM flags and the red NAV flag answer where the aeroplane is, as a real one does. Tuned to Lunken's localizer (110.90) it shows the course and the glide slope with its own flag. The ADF's needle points at the beacon, and leans a little toward the low wing in a turn.",
  "On the ground at I69 both VORs are below the curve of the earth and flagged; climb through about 300 feet and they come in. Click a NAV frequency knob to hear its station's Morse ident; the GPS shows the letters once it has heard them whole."],
  try:"PLAY, IN THE AIR, Fly the 172: watch the VOR head as it climbs out. F takes the controls; the mouse wheel on the OBS knob turns the course."},
 {edition:'7.177',title:'One copy',date:'2026-11-28',lines:[
  "Half a minute into the 172's flight the page stood still for a second and a half, once. That was the game copying the whole field, all 148,786 trees, hedges and walls, to each of the four helpers that work out who can see whom: written out name by name, four times over.",
  "Now the field is written once, as plain numbers in memory all four share, and each helper builds its own copy from them on its own core. The pause is under half a second, where it was two (both on a busy computer).",
  "Every battle copies its field this way; the helpers' answers are still checked line for line against the battle's own, and their copy is the same to the last digit.",
  "A helper that stops answering (one the computer has had to close, short of memory) no longer freezes the game for good: after ten seconds the battle stops waiting and works out who sees whom itself."],
  try:"PLAY, IN THE AIR, Fly the 172: about half a minute in, where the picture used to stop for a moment."},
 {edition:'7.176',title:'Side on',date:'2026-11-27',lines:[
  "Soldiers are as deep as they are. Seen from the side every man had been as flat as a board, his chest 22 cm through and his plate carrier 25, about what a bare chest is alone.",
  "Now his body is his own, from the US Army's survey of its soldiers scaled to his build, a heavy man deeper than a slim one, and his carrier is plates over it: a plate in front and one behind, each standing 3.5 cm off him, and a cummerbund round his sides. Side on, the standard rifleman is 33 cm through his carrier.",
  "The plates end at the top of his breastbone, their top corners cut lower for his rifle's stock, as real plates are, so his rifle sits in his shoulder as it did.",
  "His magazine pouches sit on a panel across his front plate, where they had floated in the air before the old carrier; his pack rests against his back plate, and his spade, radio and launcher ride on it with it.",
  "In a car or a Mule a man in plates sits a little farther forward, his back plate against the seat, and the cushions are where his seat meets them. A man who falls lies on his plates."],
  try:"PLAY: zoom the map right in on a section and look at a man from the side; put a section in the Mule and watch them sit."},
 {edition:'7.175',title:'Dressed',date:'2026-11-27',lines:[
  "Soldiers are drawn as thick as they are, in what they wear. Their arms and legs had been thin tubes of one width from joint to joint, thinner than a bare thigh, under a full-size helmet, carrier and pack: sticks with ball joints.",
  "Now each limb is the man's own, from the US Army's survey of its soldiers scaled to his build, with his trousers and sleeves over it, narrowing from hip to knee and shoulder to wrist as a limb does.",
  "A heavy man is thicker than a slim conscript, a woman's thighs and arms are a woman's, and a townsman's clothes fit closer than combat dress. His hips are one seat, not two tubes; his hands are gloved fists beyond his cuffs, not the round ends of his sleeves; his knee pads sit on his knees.",
  "On the map and in the plain light every man is lit by the sun, the same one that casts the map's shadows: his sunny side light and his other side in shade. Each piece of him had been darkened along one edge by the way it happened to be drawn, so every arm, leg and body showed a dark outline of its own.",
  "Everything that keeps a man's size uses the same widths: keeping his arms and rifle out of his body, getting into and out of vehicles, the close-combat figure, the far crowds, the townsfolk and his own lap seen from a bench."],
  try:"PLAY: zoom the map right in on a section and look at a man from the side; in the free camera, REAL LIGHT off shows the plain light."},
 {edition:'7.174',title:'Clear air',date:'2026-11-26',lines:[
  "The 172's field no longer stutters. Its four kilometres hold up to 370,000 trees, hedges and walls, and three parts of the game checked every one of them, every picture or every few steps, for one that had just fallen: the rubble effects, the trees and the map's own count. Nothing falls there, and each picture paid up to 37 ms for it.",
  "Now the battle keeps one record of what falls, told by the round, the blast, the fire or the hull that brought it down, and swept slowly for anything else; everything that wants to know reads the record. The minimap and the soldiers' route maps stopped redrawing for nothing too. In the chase camera the 172 went from about 31 pictures a second to 84, in the seat from 55 to 137.",
  "Opening it is quicker too. The field had been laid and drawn in one frozen picture of about half a minute, and five things in it were walks or waits for nothing: every hedge asking every bank of earth under it, every ditch asking every road, the grass's shaders compiled only when first wanted, and two more.",
  "With the browser's shaders kept it now takes about 13 seconds where it took 28. The world near you is drawn at once and the rest of the field fills in around it, nearest first, over the next few seconds. It is still one long picture before that: a field four kilometres square is a lot to lay."],
  try:"PLAY: IN THE AIR, Fly the 172, and fly it."},
 {edition:'7.173',title:'Checklists and loading',date:'2026-11-26',lines:[
  "The 172's own checklists, from its handbook, tick themselves from what the aeroplane is doing: the mixture rich, the master on, the oil pressure up after the start, each magneto's drop at the run-up, the propeller cycled. The CHECKLIST at the bottom left shows the list for now; click a line it cannot know, like the doors.",
  "Load it before a lesson: a passenger beside you, two behind, bags and fuel. They are real people with their own weights, and THE LOAD SHEET works the weight and balance the handbook's way, on its envelope: overload it and it says so, and the aeroplane flies tail heavy."],
  try:"PLAY: IN THE AIR, Fly the 172, then LESSON at the top left: Loading, a start, THE LOAD SHEET."},
 {edition:'7.172',title:'The paint',date:'2026-11-26',lines:[
  "The field's paint shows at last: the threshold bars, the runway numbers, the centre line, the displaced threshold's arrows, the taxiway's yellow line and the holding bars. It was in the game since the 172 came, and never drawn where you could see it.",
  "It lies on the ground as the ground's own marks do, from short final, from the seat, and from overhead, and the landing light lights it at night."],
  try:"PLAY: IN THE AIR, Fly the 172, and look at the runway; LESSON, ON FINAL to fly at it."},
 {edition:'7.171',title:'Lessons',date:'2026-11-26',lines:[
  "The 172 has lessons. While you fly it, open LESSON at the top left: start cold and dark on the ramp, at the hold with the engine warm, on the downwind, or on final on the field's own PAPI path. In the air it starts trimmed at the handbook's speed, so you can fly it at once.",
  "After each landing a card shows what the battle measured: where you touched down against the threshold and the centre line, your sink, speed and crab, and your approach against the PAPI, from the side and from above. REPLAY plays it back from behind or from beside the runway; AGAIN (F2) starts the same lesson on the same day, in the same wind."],
  try:"PLAY: IN THE AIR, Fly the 172, then LESSON at the top left."},
 {edition:'7.170',title:'Clear of it',date:'2026-11-25',lines:[
  "Men getting in and out of vehicles keep out of them. A man pulling a door open toward him steps back with it as it swings and goes round its edge; off a bench he slides along to its end by the door before he gets up, and onto one he sits down there first.",
  "Up and down a carrier's ramp each boot lies on the ramp's own face. Inside a low bay men crouch lower and bow less, and stop short of its front; going under the ramp's opening each one ducks for his helmet and the top of his pack.",
  "A man's boots, hands and rifle are kept out of the seats, sills, doors and floors they would have gone through. A van's load benches leave the floor between them clear, its sliding door stands off the side as it opens, and its cab doors have grab handles."],
  try:"PLAY: tell a section into a Mule, a van or a carrier and watch its doors and ramp with the free camera."},
 {edition:'7.169',title:'Brakes',date:'2026-11-25',lines:[
  "The 172's toe brakes now hold it at full power. A disc brake grips with the torque its hydraulics give, whatever the wheel carries; before, a brake was a share of the wheel's load, and the 172 slid away on its toes at a full-power run-up. Its tyres' grip is still the limit: stamp hard and they skid.",
  "The nose wheel steers 15 degrees on the pedals, as the 172RG handbook says, and castors on to 30 degrees against its spring bungee when you press one toe, so the 172 pivots tightly: the outer wing tip comes round in about 30 feet (the handbook gives 27)."],
  try:"PLAY: IN THE AIR, FLY THE 172. Hold both toe brakes and open the throttle wide; then taxi, full rudder, and press one toe."},
 {edition:'7.168',title:'I69 placed',date:'2026-11-25',lines:[
  "The 172's field now stands where it really is: Clermont County Airport, I69, in Ohio, on the world's planet. Its battles have a date, on Ohio's own clocks with summer time, and the day suits the month, the weather and the light you set up.",
  "The 172 flies in that day's air at I69: the sky's own wind, temperature and moisture, where before it had a still sky. Its GPS hears the satellites over Ohio and fixes, and F7 shows them.",
  "The ground is the same field and country as before."],
  try:"PLAY: IN THE AIR, Fly the 172. C for the seat and watch the GPS line under NAV 1 go from ACQ to 3D; F7 for the sky over I69."},
 {edition:'7.167',title:'Installed',date:'2026-11-25',lines:[
  "The 172's propeller and engine now work as they are installed on it, not as a propeller alone in a test tunnel. The air behind the propeller runs faster over the cowling, the cabin, the nose leg and the tail, and drags on them. At full power the blade tips reach Mach 0.8 and lose some of their bite.",
  "The engine makes its rated 180 hp wide open; before, it could only make 164. The handbook's cruise settings now give the handbook's power. The cowl flaps cost a few knots when open: the pilot opens them on the ground and for the climb, shuts them in level flight, and opens them again if the cylinder heads run hot. The landing light takes a little power from the engine.",
  "It still climbs about a quarter better than its handbook says; the reasons left are written down in UPDATE-INSTALLED-7167.md."],
  try:"PLAY: IN THE AIR, FLY THE 172. Level off in the cruise, then work the cowl flap lever on the pedestal and watch the airspeed."},
 {edition:'7.166',title:'Toe brakes',date:'2026-11-25',lines:[
  "Each of the 172's main wheels is braked by its own toe, as a light aircraft's are: press the left toe (the comma key, or your pedals' left toe brake) and the left wheel brakes and the nose swings left; the right toe, right; both, straight on.",
  "The parking brake is the aeroplane's own valve: press the toes, pull the handle (/ or the handle under the panel), and it holds that pressure until you push it in."],
  try:"PLAY: IN THE AIR, Fly the 172. F takes the controls; taxi with the comma and full stop keys for the toes."},
 {edition:'7.165',title:'Room aboard',date:'2026-11-25',lines:[
  "Men ride with room for themselves and their kit. A bench takes a man only where his shoulders and what he wears leave room: three soldiers in plates no longer squeeze across a car's back seat (the third goes to the next vehicle or stays on foot), while three civilians still squeeze in.",
  "Sat in a seat with a back, a soldier takes his pack off and rides with it on his lap (in a carrier's bay, on the floor before his boots), and sits back against the seat, which reclines as a real one does; he puts it on again before he gets out. Under a roof his rifle rides muzzle down between his knees; a Mule's driver keeps his in the rack by his seat.",
  "The van is built round its men: a cab behind its front wheel with a bench beside the driver, a bulkhead, and a load space with benches down its sides, in by the sliding door or the back doors. The Caiman's and the Otter's bays are walls and benches behind their turrets; their ramps lie flush with the floor and the men walk up them on their own face. The Terrapin's ramp now reaches the ground.",
  "The Mule's spare belts are strapped down on its deck. They had floated a quarter of a metre over it."],
  try:"PLAY: tell a section into a van, a carrier or a car and watch with the free camera; lower a carrier's ramp and look up into its bay."},
 {edition:'7.164',title:'The field',date:'2026-11-25',lines:[
  "The 172's field has I69's own lights: white edge lights down both sides, green at the threshold and red at the far end, runway 04's displaced threshold painted and lit as the FAA marks it, a two-light PAPI at each end (on the path you see one white and one red; two white, you are high; two red, low) and strobes at each threshold.",
  "As at I69 the pilots light them themselves: key the mic (R) on the field's frequency, 122.975, three times for low, five for medium, seven for high, and they stay on for fifteen minutes. By night the field's own pilot clicks them on as he taxies.",
  "A wind cone stands across the runway, filling and swinging in the battle's own wind; the beacon turns white and green from sunset; hold-short signs stand at every link. The 172's landing and taxi lights light the ground ahead, its nav lights, beacon and strobes show, and its panel has its flood light on the PANEL LT knob."],
  try:"PLAY: IN THE AIR, Fly the 172 by night. Watch the runway light up as the pilot clicks on the taxiway, and fly final with the PAPI."},
 {edition:'7.163',title:'The receiver',date:'2026-11-25',lines:[
  "The 172's nav/com has its GPS. It hears the satellites through the battle's own radio and reads each one's message, six seconds a subframe. Then it measures its ranges and fixes its position from what the satellites told it, never from where they truly are.",
  "Under NAV 1 it reads ACQ and the satellites it is tracking, then 3D and the satellites in its fix: half a minute from power on a warm start. Its height runs some ten metres high until the ionosphere's coefficients come round on the message, every 12.5 minutes, and then falls into place.",
  "Bank hard and the satellites under the low wing fade into the antenna's back. It needs a battle with a place and a date on the planet; the 172's own battles do not have one yet."],
  try:"In a battle placed on the planet with the 172 (the gallery's race), C for the seat; the GPS line glows under NAV 1."},
 {edition:'7.162',title:'The message',date:'2026-11-25',lines:[
  "Every GPS satellite now has its clock, a rubidium oscillator that wanders a little as real ones do, with its relativity from its own orbit. Each day the control segment uploads what it knows: where the satellite will be, in the interface specification's own form, and how its clock will run.",
  "The broadcast clock drifts from the truth as the upload ages, some 20 cm after a day. The ionosphere's broadcast is fitted each day to the day before, so tomorrow's storm is never in it.",
  "Nothing in a battle changes; this is what the receivers read."],
  try:"Nothing to see yet in play; the receiver (7.163) reads it."},
 {edition:'7.161',title:'Ears',date:'2026-11-25',lines:[
  "The 172 is heard. Its engine fires at its own revs, and its propeller's tones are worked out from what the blades are doing (Gutin's law, from their thrust and torque): a deep 90 Hz drone at full power, richer as the tips near the speed of sound, quieter and duller as the power comes off. Set the power by ear, and hear each magneto's drop at the run-up.",
  "From the seat you hear it through the cabin's walls and your headset: the low drone comes through, the hiss does not, and the air rushes louder as you speed up. The cabin has its own sounds: the stall warning's steady tone and the gear's broken one, the gear pump and the flap motor, the master's relay, the tyres and their chirp at touchdown, and the radio's squelch as a call comes in.",
  "The race's Spitfire is heard too, its Merlin on four blades."],
  try:"PLAY: IN THE AIR, Fly the 172 with the sound on. C for the seat; listen to the start, the run-up and the take-off."},
 {edition:'7.160',title:'The constellation',date:'2026-11-25',lines:[
  "GPS is in orbit over the world: 32 satellites in the six planes and slots the GPS Performance Standard gives, each where its launch and the years since have taken it. The Earth's flattening and the Moon's and the Sun's pull move them, and their operators keep each on its ground track.",
  "Press F7 in any battle for the sky over it. You see every satellite up, its path over the hour, and how strong its signal is at an antenna in the battle's middle, after the battle's own hills, walls and leaves. A spare is a hollow ring: up there and silent.",
  "Each signal's delays come down with it. The ionosphere's electrons add some 6 m straight up at noon and under 1 m before dawn; the air adds 2.3 m straight up and 13 m at 10 degrees. Nothing in a battle changes yet: the receivers that turn these signals into a position come next."],
  try:"PLAY: any battle, then F7. A battle in a summer wood loses a few decibels to the leaves on every line; a hill takes the low satellites."},
 {edition:'7.159',title:'Hands',date:'2026-11-25',lines:[
  "Fly the 172 with a yoke, rudder pedals and a throttle quadrant. The CONTROLS page (the ` key, or its button) binds each control as you move it, learns each axis's ends and its rest, and keeps them in this browser. The pedals' toe brakes are each wheel's, and a games pad works with nothing bound.",
  "Or fly it with the mouse as your hand on the yoke, never an aim the aeroplane is flown to: hold the left button on the yoke (or the middle button, or press X) and the mouse moves the yoke itself, up to its stops. Let go and the yoke goes back where the trim holds it, so trim the load off your hand as in the aeroplane.",
  "In the seat the cockpit works by hand: click the switches, the key (hold it at BOTH to start), the fuel selector and the gear; drag the throttle, propeller, mixture and the parking brake's handle, the flap lever and the trim wheel; turn the altimeter's setting, the gyro's card and the radios' frequencies with the wheel. Drag elsewhere to look about."],
  try:"PLAY: IN THE AIR, Fly the 172. F takes the controls, C for the seat, then point at the switches; X puts the mouse on the yoke."},
 {edition:'7.158',title:'Carb ice',date:'2026-11-25',lines:[
  "The 172's carburettor ices up in damp air, as a real one does. The air now holds water (the sky's own, or the weather's at an unplaced battle). The charge squeezing past a part-open throttle plate runs below freezing even on a mild day, so it ices most at cruise and on the descent.",
  "Ice shows on the manifold gauge, not the tachometer, because the constant-speed propeller holds the rpm. The pilot watches for an unexplained drop of an inch and a half, pulls the carb heat full on for a minute, and the ice melts."],
  try:"PLAY: IN THE AIR, Race the 172 with the weather set to FOG, then C for the seat. Watch the manifold pressure sag and the carb heat knob come out."},
 {edition:'7.157',title:'No clipping',date:'2026-11-25',lines:[
  "Men get into and out of cars and Mules without going through them. A man stepping into a saloon had his chest through its roof; now he lowers himself in under the doorway's head, bowed as far as his body needs, and lifts his feet over the sill and round the seat.",
  "Seats are where men fit: a soldier sits forward by his pack instead of through his seat's back, a car's cushions are under the men on them, and the patrol car's cage seats three (it had seated five, two of them inside the others).",
  "Two men by one door take turns: the man for the middle of the back seat goes in first and the man by the door comes out first, and nobody shuts a door on the next man. And the men have boots: soles, heels, toe caps and laces, the boot's top up the shin."],
  try:'PLAY: tell a section into Mules or cars and watch with the free camera; the van and the carriers are not done yet.'},
 {edition:'7.156',title:'The stack',date:'2026-11-25',lines:[
  "The 172's radios are real sets on the battle's own radio. Its pilot calls on the field's frequency as he taxis, departs and flies each leg, and every other aeroplane tuned to it hears him as far as the ground and the air carry a 10-watt airband call: a few kilometres on the ground, a great deal further in the air.",
  "Two calls at once block each other, and a set keyed hears nothing. With its avionics switched off a set neither sends nor hears. The panel's windows show each set's own tuning, with TX and RX lamps."],
  try:"PLAY: IN THE AIR, Race the 172, then C for the seat. Watch COM 1's TX lamp as the pilot calls on the course."},
 {edition:'7.155',title:'Rain on the glass',date:'2026-11-25',lines:[
  "Rain lies on the 172's windscreen drop by drop. Parked in the rain, the glass is thick with drops, each held by its own edge. The small ones stay put; the big ones run slowly down the slope.",
  "When the engine starts, the propeller's wash drives the drops up and across the glass in streaks, and in about ten seconds it is clear but for the smallest. In the air the rain keeps coming and runs straight off the top.",
  "The rain is the battle's own, where the aeroplane is: the same rain the weather radar sees."],
  try:"PLAY: IN THE AIR, Fly the 172 with the weather set to RAIN, then C for the seat. Watch the glass as the pilot starts the engine."},
 {edition:'7.154',title:'Inside',date:'2026-11-25',lines:[
  "The 172's cabin from the seat, made from its own shape and set against a pilot's video of a 172RG. It was nearly black inside, with a grey dome in the windscreen and black slabs round the windows.",
  "The cabin is lit by what its windows let in: the sky and the ground each face can see through the glass, and the light its pale lining hands round. Your eye adapts to it as it would in a room, so the cabin is light grey and the field outside is bright, as through the video's camera.",
  "The spinning propeller is as faint as its blades are thin: a quarter of the disc by the spinner, almost nothing at the tips. The windows' frames inside are the lining's trim. There is a compass on the glare shield that turns as you turn, the air vents in the top corners, and an armrest and handle on each door."],
  try:"PLAY: IN THE AIR, Fly the 172, then C for the seat. Look up and left for the vent, and watch the compass on the glare shield as the pilot turns onto the runway."},
 {edition:'7.153',title:'To scale',date:'2026-11-25',lines:[
  "Vehicles are the size of what they echo, and men fit in them. The Mule had been drawn a third of a metre lower than itself: its roof at 1.5 m, so a seated man's helmet went through it, and its doorways 0.88 m high, so a man climbing in stuck out above the roof. It now stands to its own 1.9 m, its doorways are 1.16 m high, and its gunner stands waist-deep in his ring.",
  "Every cab is measured once, in the battle: the seats, the doors, the men's eyes and the drawing all read the same roof and floor. The patrol car's men sit up on its seats instead of sunk on a saloon's floor; a carrier's men sit on benches over its bay's floor, where before their hips were under it.",
  "A man too tall for his roof bows, as far as his own body needs: a tall man hunches in a saloon, and in a helicopter's 1.37 m cabin most men ride a little stooped, the tallest more."],
  try:'PLAY: any battle with Mules; tell a section to get in and watch with the free camera. Or the evacuation, for the cars.'},
 {edition:'7.152',title:'The race',date:'2026-11-25',lines:[
  "An air race over the field's country: six gates on a ring, two laps. The field's 172 races another 172 and a Spitfire, each flying its own aeroplane on the same physics, each flown by a man of the battle by the same laws.",
  "A gate is two pylons 80 m apart. Fly between them inside the band and it counts; cross its line outside them and it is ten seconds on the time. The race keeps its book: laps, misses, places.",
  "The Spitfire laps nearly twice as fast but misses almost every gate: its pilot looks six seconds ahead, which at 270 knots is most of a kilometre, and cuts each turn too wide to be lined up for the gate just after it. It still wins. The 172s fly every gate and finish a third of a second apart.",
  "Once home, a racer throttles back and goes round again while the others finish. The strip shows place, lap, gate and time; F takes the controls, C the camera."],
  try:"PLAY: IN THE AIR, Race the 172. Watch from the chase camera, then from the seat (C)."},
 {edition:'7.151',title:'Operation',date:'2026-11-25',lines:[
  "The 172 is worked as its handbook works it. Its engine no longer starts itself: the key turns the starter, and it catches. The throttle turns the carburettor's plate, and the manifold gauge reads what the engine draws: the air's pressure standing, low at idle, near the air's wide open.",
  "Its pilot runs it up at the hold: each magneto in turn (a drop of some 40 to 50 rpm, well inside the handbook's 150), the propeller cycled, the carb heat. He puts carb heat on before he closes the throttle to land, and at the end of the day pulls the mixture to idle cut-off, turns the key off and the master off.",
  "The mixture meters the fuel, which drains from the tanks the selector feeds: turn it off and the engine stops when the float bowl runs dry. The gear goes up and down on its hydraulic pump, will not come up on the ground, and the horn sounds if the throttle comes back with the gear up. The stall horn sounds some 7 knots above the stall.",
  "Take the controls with F: M and SHIFT M turn the key, K held is START, [ and ] the mixture, ; and ' the propeller, J carb heat, N the master, V the radios, U the fuel selector, O the gear's hand pump."],
  try:"PLAY: IN THE AIR, Fly the 172. Watch its pilot start it and run it up from his seat (C), then take it (F): shut it down with the mixture and start it again with the key."},
 {edition:'7.150',title:'Mount up',date:'2026-11-25',lines:[
  "Men get into vehicles and out of them with their own bodies. At a Mule's door a man stands clear of its swing, takes the handle, pulls it open, steps up onto the sill with his head down under the roof, sits, swings his legs in, reaches out for the door and pulls it shut. Out, he pushes it open, turns, steps down and goes clear with his rifle coming up.",
  "Doors are real: each swings on its hinge by its weight, the vehicle's motion and the man's arm. On a slope the downhill door falls open; a door left open slams shut when the vehicle pulls away. Shut too gently it stays on its catch. You hear each one: the latch, the slam, the check strap.",
  "Carriers lower their ramps on their rams and the men walk up in two files. A helicopter's crew chief runs its doors back on the approach. Cars and patrol cars open too, and the men inside are seen.",
  "How a man does it is his training: a raw man fumbles the handle and takes longer. What he does after the door is his army's drill: the Compact's ring of kneeling men five metres out, Zarechye's line, the Fifth's rush forward, Meridian down behind the open doors, the Whistle stood about the vehicle.",
  "At night a drilled man eases his door open and shut until the latch clicks. A slammed door carries hundreds of metres, and the enemy hears it."],
  try:'PLAY: any battle with Mules or carriers; tell a section to get in, then to get out, and watch from close with the free camera. At night, compare the Whistle with the Compact.'},
 {edition:'7.149',title:'The panel',date:'2026-11-25',lines:[
  "The 172 has its own panel now, as its handbook draws it: the six instruments in front of the pilot, the engine's gauges to their left, the radios in the middle, the switches, throttle, flap switch and gear lever below, two yokes and two pairs of pedals. Every needle moves, the yokes and pedals with the controls.",
  "Each instrument reads what its own machine makes of the aeroplane. The airspeed indicator reads the air at two small holes beside the nose, where the wing's lift and the propeller's wash change it: near the stall it reads 4 or 5 knots low, as the real one does. The VSI follows a climb a few seconds late. The attitude indicator comes up tilted after a start and levels itself during the taxi.",
  "The engine's gauges come from its pumps and its heat: the oil pressure is high while the oil is cold, the oil and the cylinder heads warm through the flight, and at an idle taxi the alternator cannot keep up, so the ammeter shows a discharge and the LOW VOLTAGE light comes on.",
  "Its pilot flies by his airspeed indicator, as every pilot does."],
  try:'PLAY: IN THE AIR, Fly the 172. Press C for his seat, and turn the mouse wheel to lean in to the panel.'},
 {edition:'7.148',title:'The 172',date:'2026-11-25',lines:[
  'A Cessna 172RG, a civil four-seat light aircraft, at a country field. It flies by its own physics: its wing, tail, propeller and gear built from its handbook\'s drawing and figures, its handbook the referee (it stalls within 2 knots of it). It is drawn from the same figures, and its flaps, ailerons, elevators, rudder, gear and propeller move as its own do.',
  'Its pilot is a man of the battle. He walks out, round the aeroplane, climbs in at the left door, starts up, taxis, runs up, and takes off into the wind. He flies circuits with touch-and-goes by its controls alone, and goes round again when his approach is not right.',
  'Press F to take the controls from him: W S the stick fore and aft, A D left and right, Q E the rudder, SHIFT Z the throttle, G H the flaps, L the gear, T Y the trim, B the brakes. C between the chase and his seat. F again gives it back.',
  'The field is laid in a window of the country: its runway graded along its length, the taxiway, ramp, hangars and paint, the woods and roads cleared off it.'],
  try:'PLAY: IN THE AIR, Fly the 172. Watch its pilot fly a circuit, then press F and fly one yourself.'},
 {edition:'7.147.10',title:'Out of the ditch',date:'2026-11-25',lines:[
  "A driver whose truck has slid into a ditch along its length now backs it out: wheel hard over toward the bank, the nose swinging down into the ditch and the tail climbing out, his foot kept in, until the whole truck is up on the road.",
  "Before, he tried to drive up the bank at a slant. The bank kept turning his nose back down, and his three-point turns went to and fro in the ditch for as long as he had.",
  "A truck crossing a ditch at an angle is left to cross it. A truck with nothing behind it to back into goes ahead over the far side instead."],
  try:"PLAY: any country battle; put a Mule into a lane's ditch along its length and give it a way back onto the road."},
 {edition:'7.147.9',title:'Standing maize',date:'2026-11-25',lines:[
  'A field of maize is plants now, not a green box. Each plant has its stalk, eight leaves arching over as a long leaf does under its own weight, a tassel and a cob, and stands in its row 75 cm from the next.',
  "Before, the field was a flat sheet at its height with a wall down every edge, so a vehicle in a clearing sat in a box, and from the driver's seat there was a green ceiling over bare poles.",
  "Inside the crop the light is what the leaves let through, by the same leaf a metre that hides a man in it, so a clearing's sunny edge is bright and two metres in it is dim. Sunflowers too: their heads turn to the morning in flower and hang once they ripen.",
  'Plants show to about 40 m round you, or over the map once you zoom in. Past that the field is still its sheet, coloured to match, with a ragged plant edge instead of a wall.'],
  try:'PLAY: a summer battle in farm country (THE WAR); drive or walk into a maize field, or zoom the map in over one.'},
 {edition:'7.147.8',title:'Verges',date:'2026-11-25',lines:[
  "A road's ditch is now dug to the road. A narrow country lane keeps a narrow, steep ditch (1 in 1.5); a wider road's is cut at 1 in 2; a main road's side is a long 1 in 3 slope that a vehicle can drive back out of.",
  'Before, every road had the same ditch with a 45-degree side, steeper than any wheeled vehicle can climb. A truck that slid in lay rolled over and spun its way along until it found a way out.',
  "The depth, the water and the cover a man finds in it are as before."],
  try:"PLAY: any country battle; drive a Mule off a road's edge and back, or look along the verge with the free camera."},
 {edition:'7.147.7',title:'On the glass',date:'2026-11-25',lines:[
  'A telescope\'s picture is now on its own glass. Raise the sights on an ACOG or a sniper\'s scope and the magnified view is in the eyepiece, the scope\'s body round it and the field past it, and it moves, cants and kicks with the rifle.',
  'Before, the picture was a disk laid over the screen where the barrel points, apart from the scope itself; with an ACOG the scope was not drawn at all, so the picture floated like a glass ball over the mount.',
  'His cheek weld, his head lagging a quick turn and his breathing now move his eye against the drawn eyepiece, so the dark crescent of a badly placed eye is the glass\'s own, and a raw man behind a 25-power sees a sliver until his head settles.',
  'L now goes between the glass with the world round it and the eye pressed to the glass. Both eyes open is gone.'],
  try:'PLAY: take a man with a scope (an SVD or a sniper; on a carbine, 2 for an ACOG where his kit allows), right button for the sights, L for the eye to the glass.'},
 {edition:'7.147.6',title:'Tight shots',date:'2026-11-25',lines:[
  'Your own man fires when you pull the trigger, even with a mate near the line. What you shoot at is your affair.',
  'The AI now fires over a mate lying in front of it and past one standing well off the line. A second, cruder check with a fixed wide field used to cancel those shots without a word.',
  'Men still hold fire for a mate standing in the line, say "check fire", and step aside to open it.'],
  try:'PLAY: any skirmish; watch a section in a fire position behind a man crawling forward, or take a man and fire past a mate.'},
 {edition:'7.147.5',title:'Your sound',date:'2026-11-25',lines:[
  "A SOUND panel: the small cog by the volume slider. A level for the battle and the world, for the wind and for the rain, each from silent to twice the battle's own level, and the master beside them. They are kept in this browser.",
  "Camera microphone in the wind: switch it on and the free camera hears the wind's own noise at its height, as a microphone on a mast would; high over the map that is a strong wind. Off (as it starts), the camera is sheltered and hears what the wind moves.",
  'Nothing in the fighting changes.'],
  try:'PLAY: any battle; click the cog by the volume slider.'},
 {edition:'7.147.4',title:'Still air',date:'2026-11-25',lines:[
  'The loud wind when a map opens is gone. It was the wind at the camera, hung a kilometre over the field where the wind is strongest, played as a roar that came from nothing in the battle.',
  'A wind is heard at an ear when air tears past a head. The free camera has no head, so it now hears what the wind moves: the leaves, the long grass, the whistle in a street, each where it is.',
  'Look through a man\'s eyes and the wind at his head is his again, as loud as the wind there. Nothing in the fighting changes.'],
  try:'PLAY: any battle; listen at the opening view, then come down over a wood in a breeze.'},
 {edition:'7.147.3',title:'Still',date:'2026-11-24',lines:[
  'A man standing still no longer wriggles. Engineers filling sandbags twisted back and forth on the spot, five times a second, for the minutes a bag takes; so, less visibly, did every man standing still.',
  'The cause: a man whose eyes are drawn well off to one side turns his body to help his neck. The rule measured "well off" from where his body pointed, so the turn itself ended the rule, and he turned back, and again.',
  'Now he turns only as far as his neck needs, measured from the way he was asked to face, and stays there. Small changes in which way men face, so every battle plays a little differently.'],
  try:'PLAY: any skirmish; let a quiet section dig in and watch its engineer fill sandbags.'},
 {edition:'7.147.2',title:'Flags',date:'2026-11-24',lines:[
  'Every army\'s flag now shows its emblem: the Compact\'s white ring over a wave on blue and sand, Zarechye\'s white river and red star, the Fifth\'s five peaks, the Whistle\'s winding wheel, Meridian\'s brackets, the Establishment\'s white square and the Foundry\'s red one. Until now each flag showed its field colour and nothing else.',
  'The flag is a sheet of cloth that waves in the wind, with the emblem on both sides. Before, it was built of round tubes, and the colour behind the emblem was a tube a metre thick with the emblem inside it.',
  'Nothing in the fighting changes.'],
  try:'PLAY: any battle over places (a skirmish or the war); take a place, wait for the flag to go up, and look at it with the free camera.'},
 {edition:'7.147.1',title:'Night eyes',date:'2026-11-24',lines:[
  'On the war map a unit now sees a couple of hundred metres in the dark (220 m, twice that for a patrol), where it saw 65 centimetres. From ten at night to four nobody saw anybody unless they stood on the same spot: a slip in the sight table that named the night twice.',
  'So the war at night changes: men on the ground see across open ground, twice as many sightings through the night, and more fights begin in the dark. Dusk and dawn are brighter too.',
  'The battles themselves are untouched.'],
  try:'PLAY: the war; watch a night. The fix is one number in src/war-combat.ts.'},
 {edition:'7.147',title:'The roof',date:'2026-11-24',lines:[
  'Nothing changes in play. The last of the game\'s scripts are TypeScript: the remaining panels and screens, the air view and the cockpit, the free camera, your own eyes and weapons, night vision, the glass, these notes and the edition itself, and the workers the page starts. 78 scripts.',
  'Every script the game is made of is TypeScript now: 651 of them, 352,988 lines, checked by the strict checker, with spaces where the types were.',
  'The game runs the same program as before, and its battles come out the same to the last bit.'],
  try:'PLAY: anything; it is the same game. The sources are src/*.ts, 651 of them.'},
 {edition:'7.146',title:'Ninth floor',date:'2026-11-24',lines:[
  'Nothing changes in play. The page\'s effects and its interface are now TypeScript: vehicles, things and heads in 3D, blood, blasts, fire, smoke, water and birds, the tactical panels, the director, the soldier card and the campaign\'s screens. 77 scripts.',
  'More than nine tenths of the game\'s code is TypeScript now, and the first 562 scripts it loads.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: any battle, and open the panels; they are the same. The sources are src/tactical-ui.ts, src/director.ts, src/campaign-ui.ts and the 74 beside them.'},
 {edition:'7.145',title:'Eighth floor',date:'2026-11-24',lines:[
  'Nothing changes in play. The page\'s drawing core (game, winter and district) is now TypeScript, with the sound of the battle, the forward air controller, Pristan, the horde, the machines, the mates and the coast. 59 scripts.',
  'More than four fifths of the game\'s code is TypeScript now, and the first 474 scripts it loads.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: any battle; it is drawn and heard the same. The sources are src/game.ts, src/soundscape.ts and the 57 beside them.'},
 {edition:'7.144',title:'Seventh floor',date:'2026-11-24',lines:[
  'Nothing changes in play. Wrestling and the duel yard are now TypeScript, with the coast and its seasons, the household, sight lines, landings from the sea, room clearing, the stronghold, the river, the lift, the trades, life, the cold and craft. 44 scripts.',
  'Three quarters of the game\'s code is TypeScript now, and the first 308 scripts it loads.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: the stronghold, the river or the trades; it is the same. The sources are src/life.ts, src/craft.ts and the 42 beside them.'},
 {edition:'7.143',title:'Sixth floor',date:'2026-11-24',lines:[
  'Nothing changes in play. The infected and their crowd are now TypeScript, with the outbreak, places, a man\'s balance, hearing and mind, groups and their plans, the police and their calls, melee and the harness. 48 scripts.',
  'Two thirds of the game\'s code is TypeScript now, and the first 259 scripts it loads.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: an outbreak night, or a melee; it is the same. The sources are src/z-core.ts, src/police-ai.ts, src/melee-mind.ts and the 45 beside them.'},
 {edition:'7.142',title:'Fifth floor',date:'2026-11-24',lines:[
  'Nothing changes in play. A man\'s heart, injuries, mishaps, body clock and effort are now TypeScript, with the living town and what its people know, believe, say and need, the sound field, landings and shores, the war above the battles, captives, drones and wing exercises. 69 scripts.',
  'Nearly three fifths of the game\'s code is TypeScript now, and the first 210 scripts it loads.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: any battle or the war; it is the same. The sources are src/heart.ts, src/talk.ts, src/war-combat.ts and the 66 beside them.'},
 {edition:'7.141',title:'Fourth floor',date:'2026-11-24',lines:[
  'Nothing changes in play. A man\'s senses and his fighting body are now TypeScript, with the course and selection, prisoners, extraction and the hunters, boarding, breaking, stealth, strongpoints, drills, corners, the trees and the country, the town\'s rise, field medicine and field repair. 25 scripts.',
  'More than half of the game\'s code is TypeScript now, and the first 135 scripts it loads.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: any battle; it is the same battle. The sources are src/senses.ts, src/body.ts and the 23 beside them.'},
 {edition:'7.140',title:'Third floor',date:'2026-11-24',lines:[
  'Nothing changes in play. The campaign is now TypeScript: the front and its sectors, stores, transport, the enemy\'s plans, your officers and men, the hospital, honours, the weeks between operations, the academy and its range, the staff and the personnel records, with room clearing, mines and the aftermath of a fight. 30 scripts.',
  'The first 110 scripts the game loads are TypeScript, and nearly half of all its code.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: a campaign; it is the same campaign. The sources are src/campaign.ts and the 29 beside it.'},
 {edition:'7.139',title:'Second floor',date:'2026-11-24',lines:[
  'Nothing changes in play. Another storey of the battle is TypeScript: shells and how a gun lays them, blast and what it throws, grenades, flares and the light at night, fire and storms, melee, paratroopers, a section pulling itself together after losses, and the battle modes from the uplink to the trench raid and the headquarters. 20 scripts.',
  'The first 80 scripts the game loads are now all TypeScript, about two fifths of its code.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: anything; it is the same game. The sources are src/grenades.ts, src/power.ts, src/mode-trench.ts and the 17 beside them.'},
 {edition:'7.138',title:'First floor',date:'2026-11-24',lines:[
  'Nothing changes in play. The next storey of the battle is now TypeScript: the soldiers\' and vehicles\' thinking, from what a man believes he has seen up to the company commander, orders, driving and routes, the radio, digging in, fire support, ammunition, marksmanship, reinforcements and the sounds of the guns. 26 scripts.',
  'Two places were written a little differently so the checker accepts them, meaning exactly what they meant: a section told to clear a building with no way to do it holds, and a driver squaring up to a ditch does not reverse.',
  'The game runs the same program as before, with spaces where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: anything; it is the same game. The sources are src/ai-section.ts, src/ai-company.ts and the 24 beside them.'},
 {edition:'7.137',title:'Ground floor',date:'2026-11-24',lines:[
  'Nothing changes in play. The battle\'s foundations are now written in TypeScript: the maths every battle shares, the ground and its heights, buildings and the map\'s grid, how men are found near each other, wounds, bodies, weapons, vehicles and their crews, and the medics. 27 scripts in all, the first the game loads.',
  'Most of their types still say any (not yet known); the next step is to write the real ones for what everything reads: a soldier, the battle itself.',
  'The game runs the same program as 7.136 with spaces added where the types were, and its battles come out the same to the last bit.'],
  try:'PLAY: anything; it is the same game. The sources are src/battlefield.ts, src/operations.ts and the 25 beside them.'},
 {edition:'7.136',title:'On time',date:'2026-11-24',lines:[
  'A shot now reaches a man at the speed of sound: someone 300 m from the gun hears it, and turns to it, almost a second after it was fired, not at the instant the trigger is pulled.',
  'He places it where the gun was when it fired, so a shooter who has moved on since is not found by the sound.',
  'If he sees the shooter before the sound arrives, or the round has already cracked past him, the late report tells him nothing new.'],
  try:'PLAY: watch a section a few hundred metres from a firefight: the men nearest the shots turn first, the far ones a beat later.'},
 {edition:'7.135',title:'Drawn',date:'2026-11-24',lines:[
  'A soldier\'s firing hand is round his gun\'s pistol grip as the gun is drawn, his fist to its right, instead of inside the receiver above it.',
  'Nothing of a gun as you see it goes into the man holding it any more: not a stock, a receiver, a scope, an ammunition box or a rocket\'s warhead. The check that keeps a gun out of a man\'s body used one plain stick for every gun, so a wide receiver or a scope went into his arm or his chest; it now checks each part of the gun as it is drawn.',
  'As his gun swings with his stride his hand stays on the grip, and a machine-gunner with his gun across his knees holds the grip from his own side of it.'],
  try:'PLAY: free camera (\\) close beside a marksman, a machine-gunner or an RPG gunner as he walks, runs and sprints.'},
 {edition:'7.134',title:'Crack and thump',date:'2026-11-23',lines:[
  'A round passing close to a man makes a crack that seems to come from beside him, not from the gun, and the gun\'s own report arrives a moment later from where it really is. Men now place the shooter by what they hear, as soldiers do.',
  'A recruit mostly turns to the crack and looks the wrong way, often by forty degrees or more; a veteran waits for the report, finds the direction within a few degrees and judges the range from the gap between the two sounds. Every crack heard teaches a man a little.',
  'Ears stunned by a nearby blast place a shot less well, and a suppressed rifle\'s report carries less far, leaving only the crack.'],
  try:'PLAY: put a section of recruits and one of veterans in the open under fire from a rifleman 200 m off, and watch where each returns fire first.'},
 {edition:'7.133',title:'Suite trust',date:'2026-11-24',lines:[
  'Town streets no longer have country ditches beside them. Since 7.61 every made road had a verge and an open ditch, the streets of FIRST NIGHT and of urban battles too; a street is now kerbed and drained under the kerb, and country roads keep their ditches.',
  'The battle setup now opens with no traffic on the roads. Light, moderate, heavy and jammed are still in the list.',
  'The Union fights under its own ranks, callsigns, flag and regiments instead of borrowing another army\'s.',
  'A few quiet faults found by the tests are mended: a man going to ground is no longer stood back up by the river crossing, the trades, the horde or the town; a man sent from the winning side to a detachment keeps his decorations; and a police radio call held while the net was busy is heard once it gets through.'],
  try:'PLAY: FIRST NIGHT, and look along a street from the free camera (\\): kerbs, no ditch. Then a winter battle\'s country road, ditch and all.'},
 {edition:'7.132',title:'Rush',date:'2026-11-23',lines:[
  'Going down, firing and getting up now take the time they take in film of soldiers doing them. A man rushing gets onto a knee in about half a second and flat in about one; getting up from flat, his arms push him up and a knee comes under him before his legs can drive, about a second, and he is on his feet half a second or more after that.',
  'His hands are busy while his body moves: going down he puts a hand to the ground and his rifle stays at his side, and it reaches his shoulder about half a second after his chest is down. Nobody fires an aimed round while still falling to the ground any more; before, about three rounds in every hundred came from men on their way down or up off it.',
  'A man lying is a little slower to get his rifle into his shoulder than one kneeling, and a man rushing counts his time down from when he is actually down.'],
  try:'PLAY: a section advancing across open ground under fire: watch a man drop between rushes, his hand going to the ground, and come up again. Free camera (\\) close beside him.'},
 {edition:'7.131',title:'Gunners',date:'2026-11-23',lines:[
  'A machine-gunner holds his gun as gunners do on film. With it up at his shoulder his left hand is under the ammunition box, bearing the gun\'s weight; at his hip it rests on the top of the gun over the belt; lying behind the bipod it is on the stock. Before, his forearm went through the box.',
  'Running for his life, the M240B gunner carries his gun by its carrying handle, level at his side, instead of by the grip with the butt in his leg.',
  'An RPG gunner\'s launcher stays on his shoulder: its weight swings it about where it lies there, so its back end no longer sweeps through his neck and pack, and a near miss makes him duck away from the tube instead of into it.',
  'A man throwing his arm over his eyes against flying dirt holds it across the front of his helmet, not through it.'],
  try:'PLAY: free camera (\\) close beside a machine-gunner or an RPG gunner as they walk, run, kneel, lie down and fire.'},
 {edition:'7.130',title:'Carry home',date:'2026-11-23',lines:[
  'A recovery team no longer walks home and leaves one of its own on the field. If the task ends while one of the team is down (the aircraft gone with the man they came for, the task broken off, the casualty dead), it is not over yet.',
  'They stop his bleeding and carry him out to their vehicle or their own edge of the field, and bring their dead too when there are hands for it and the fire allows. Then the task ends as it would have.',
  'A man of theirs who needed his airway seen to or a leg splinted before he could be moved used to be knelt beside for good, and never moved. Now the splint goes on and he is carried.',
  'It costs them: four men carrying two cover neither well, and on a hot landing site the men who stay for him can be shot down beside him.'],
  try:'RECOVERY: send a detachment in by air to a man in the open under fire, and watch the panel when the aircraft lifts: "Not everybody is out: carrying ... home".'},
 {edition:'7.129',title:'Round',date:'2026-11-23',lines:[
  'A helicopter\'s wheels are round now, each a tyre on a hub, on a strut that comes down from the hull, at about the size of the real tyres.',
  'The struts slide as the legs squash: on a hard landing the wheel rides up its strut and the hull comes down over it.',
  'The wheels turn as it rolls on them, by exactly how far it rolls, so they do not slide along the ground.'],
  try:'PLAY: any lift or insertion, free camera (\\) low beside an H-60 or a Mi-8 as it puts down and rolls to a stop.'},
 {edition:'7.128',title:'Typed',date:'2026-11-23',lines:[
  'Nothing changes in play. Seven of the game\'s largest scripts are now written in TypeScript: the 3D drawing and its graphics core, the poses and ragdolls, the hands, first person, the soldiers\' fire and grenades, and the flight of every round.',
  'TypeScript is JavaScript with the kind of each thing written beside it, checked before the game runs. For now most of these say any (not yet known), so the checking is loose; they are made exact a piece at a time, and each one made exact catches the mistakes of its kind.',
  'The game still runs plain JavaScript: the types are blanked to spaces, so this is the program 7.127 ran, character for character apart from spaces and a few brackets, and its battles come out the same to the last bit.'],
  try:'PLAY: anything; it is the same game. The sources are src/gl-world.ts and the six beside it.'},
 {edition:'7.127',title:'Clearance',date:'2026-11-23',lines:[
  'Rifles no longer sink into a man\'s chest or arms. His trunk and vest are drawn wider than they are deep, as a body in a plate carrier is, and everything on him is drawn at its true depth, so what is in front of him is in front of him.',
  'His weapon and arms keep clear of his body as he moves: the rifle and the hands on it come out of his vest, legs or pack the least they can, the stock staying in his shoulder, and each elbow turns out of the way. A machine-gunner\'s support hand shifts ahead of the ammunition box.',
  'A rifle held upright at the port keeps its magazine facing away from his chest.',
  'His feet stand on the ground under each of them: on a bank one foot is higher than the other, his knees take the difference, and he sinks a little onto a downhill leg.'],
  try:'PLAY: free camera (\\) close beside a man walking at the low ready, waiting at the port, or crossing a slope.'},
 {edition:'7.126',title:'Weight and flinch',date:'2026-11-23',lines:[
  'A man\'s rifle now has weight in his hands. Walking, its muzzle dips and rises with every step, a couple of degrees, more at a run and more for a heavy gun; turning quickly, it lags behind him and swings past as he stops, as it does in film of men on the move.',
  'A burst or a round cracking past makes a man flinch before he decides anything: his eyes shut for a moment, his head ducks and turns away, the muzzle drops and his stride falters, and a real fright makes him take his aim again. How hard depends on how loud it was where he stands, how steady he is and how used to it he has become.',
  'He flinches when the noise reaches him, so a shell landing a hundred metres off flashes a moment before the men near you jump.',
  'A burst close enough to throw dirt brings his forearm up across his face for a second, the rifle in one hand, and he sees nothing past it. Thrown flat by one, he covers the back of his helmet before his hand goes back to the gun.'],
  try:'PLAY: any battle with artillery or grenades; free camera (\\) beside a section under fire, or beside a man walking.'},
 {edition:'7.125',title:'Kick and port',date:'2026-11-23',lines:[
  'Every rifle and machine gun now kicks by its own round, its own weight and what is on its muzzle. A machine gun on its bipod barely lifts, but walks back into the gunner over a burst; an SVD or a G3 slams back; an AK-74 is soft behind its brake. An M4 climbs about a degree and a half a round, where it used to jump three.',
  'A man\'s hands bring the muzzle back down as well as his training lets them: a veteran settles at once, a recruit overshoots and wobbles, and a tired or frightened man is slower to.',
  'Through a man\'s own eyes the sights jump and settle on the same springs as the man you watch from outside.',
  'A man down behind cover with nothing to shoot holds his rifle upright to his chest, a machine-gunner keeps his gun across his knees, and an RPG gunner stands his launcher upright beside him, as men do in film of walls and trenches. When he comes up to fire, the weapon comes up from there.'],
  try:'PLAY: any battle; free camera (\\) close beside a man firing, a machine gun firing from its bipod, or a section waiting in cover for its next move.'},
 {edition:'7.124',title:'Raise',date:'2026-11-23',lines:[
  'A man on his sights keeps his head on his neck. Aiming a rifle, his head used to be pushed down and forward onto the stock until his neck bent double and his head hung in front of his chest. Now he brings the rifle up to his face and bends his neck only as far as a cheek on the stock needs.',
  'A weapon has to come up before it fires. A man could fire with his rifle still pointing at the ground, the round flying off to the target all the same. Now his weapon comes up first, smoothly, to the shoulder and then his cheek down onto it, in about a third of a second for a trained man and longer for a raw one, and only then does he fire.',
  'A man swings onto a new target as a body does: he gathers speed and slows into it, about half a second for a quarter turn, and fires only once the swing has stopped on it. He used to whip round at full speed from the first instant and fire the moment the target was near his front.',
  'A man you take over holds his weapon at the ready, and on his sights while you aim. Pull the trigger while it is still coming up and the round goes from the hip.',
  'In a building, a man who can see an enemy through the edge of a doorway but cannot get his rifle onto him no longer stands there for the rest of the fight. After a second and a half without a shot he moves on with his part of the clearing, which usually gives him the shot.'
 ],try:'A skirmish: watch a rifleman take a new mark close up (FREE CAM, or the \\ key), his rifle coming up to his face before the first round.'},
 {edition:'7.123',title:'Go round',date:'2026-11-23',lines:[
  'A helicopter sent to hover for a fast rope or a winch, that comes in too fast and has to go round, now comes back to the hover and does the job.',
  'Before, the go-around was treated as if it had been a landing. The helicopter gave up its ropes, flew the circuit and then sat off to one side with every man still aboard.',
  'A crew will not go round while a man is on a rope or the winch cable under them. They hold on and deal with what they have.'],
  try:'PLAY: PRISTAN or an insertion by rope, watching an H-60 that arrives at speed: it calls "going round" and comes back in to the hover.'},
 {edition:'7.122',title:'Jet legs',date:'2026-11-23',lines:[
  'A jet now lands on legs that give, as the helicopters have since 7.120. They squash down to soak up the landing and spring back, instead of stopping her sink dead in a sixtieth of a second.',
  'An F-16 touching down at about 1 m/s now feels about 2 g, where it used to be 7 g. A Hornet coming aboard her carrier at 3 m/s feels a few g instead of nearly 20.',
  'Each type\'s legs are built to take the hardest landing its gear is rated for: 3 m/s for a land-based jet, over 7 m/s for the Hornet\'s carrier gear. Land harder and they bottom out, and she bounces.'],
  try:'PLAY: the airbase, any jet coming home; or a carrier recovering her jets, from the free camera beside her deck.'},
 {edition:'7.121',title:'Wheels',date:'2026-11-23',lines:[
  'A helicopter\'s wheels now move on its legs. In the air they hang a few centimetres lower; in a hard landing the hull sinks down over its wheels while they stay on the ground.',
  'Before, the wheels were fixed to the hull, so a hard landing pushed them into the ground for a third of a second.',
  'The wheels are drawn from the same legs the battle lands on, so what you see is how far the legs actually squashed.'],
  try:'PLAY: any lift or insertion, free camera (\\) low beside an H-60 or a Mi-8 as it puts down.'},
 {edition:'7.120',title:'Touchdown',date:'2026-11-22',lines:[
  'A helicopter no longer freezes in the air for a moment when it reaches the end of its route, finishes its take-off or goes round again. It flies straight on into whatever comes next.',
  'A helicopter now lands on legs that give. They squash down to soak up the landing and spring back, so the men aboard feel a firm bump instead of a sudden stop: about 1.8 g in a normal landing, where it used to be 4.5 g.',
  'Each type\'s legs are built to take its hardest rated landing within their travel. Land harder than that and they bottom out, and it counts as a crash.'],
  try:'PLAY: any lift or insertion, from a seat in the back (I in the free camera) as an H-60 or a Mi-8 puts down.'},
 {edition:'7.119',title:'In and out',date:'2026-11-21',lines:[
  'The H-60\'s men now get out the way the Mi-8\'s do: they stand up, stoop to the nearer door, kneel at the sill and step down, one at a time at each door. Before, they simply vanished from their seats and appeared outside.',
  'You can see men getting in too. A man runs to the door itself, climbs up into the cabin, walks bent over to his seat and sits down. Before, he waited two metres from the door and then appeared in his seat.',
  'In the H-60 each man takes the free seat nearest the door he climbed in by, so nobody has to cross the cabin.'],
  try:'PLAY: PRISTAN, The book, free camera (\\) beside an H-60 landing at the house; or any lift, standing by the door as the men get in.'},
 {edition:'7.118',title:'From every seat',date:'2026-11-21',lines:[
  'You can now ride in any seat of a helicopter in any battle. Fly the free camera (\\) close to one, point at a seat and press I: the pilot\'s, the co-pilot\'s, the crew chief\'s behind his door gun, the gunner\'s behind his, or any man riding in the back.',
  'Once you are aboard, [ and ] move you round the seats: the cockpit, the guns, then each rider in turn.',
  'The H-60\'s cockpit has its window frames from the inside now (before, its pilots sat in the open air), and its gunners kneel behind their guns, so they look out of their windows along them.'],
  try:'PLAY: any battle with helicopters, free camera (\\) beside an H-60 or a Mi-8, look at the pilot through the canopy and press I; then [ and ].'},
 {edition:'7.117',title:'Seen aboard',date:'2026-11-21',lines:[
  'Get close to a helicopter and you can see who is in it. Its doors are open and its windows are glass: the men sit in their seats as it flies, the door gunner kneels at his gun, and both pilots are in their seats under the canopy over the panel.',
  'The H-60 has a cabin of its own now: both side doors slid back, a minigun in each gunner\'s window, and eleven seats in rows across the cabin, the men facing each other knee to knee. Its riders are hit where they sit; before, the battle hit them where a Mi-8\'s benches would be, two of them inside the cockpit.',
  'A pilot is hit where he sits too. A round through a Mi-8 pilot\'s chest used to count as a head wound.'],
  try:'PLAY: PRISTAN, The book, free camera (\\) close beside the H-60s as they come in; or any battle with a lift, near a Mi-8.'},
 {edition:'7.116',title:'Keyed',date:'2026-11-21',lines:[
  'A tank crew now talk to each other on their intercom, and every word starts with a hand: the commander reaches for the switch on his headset cord before he gives the fire command, and you can see it if he is up in his hatch.',
  'The gun waits for the drill: "Gunner, sabot, tank", "Identified", "Fire", "On the way". The gunner lays while the words are said, so a drilled crew loses little, but a crew whose gun was ready first fires a second or more later, and now and then the target is gone before they finish.',
  'A tank stood still and given a route moves off when its commander says "Driver, move out". Crews settle their headsets after a hard jolt or a long wear.',
  'At the airbase the tower controller wears a headset, keys it before every call and presses the crash bell and the runway switch on his panel. Signallers at their sets keep a busy net on.'],
  try:'PLAY: a skirmish with armour, free camera (\\) close to a tank commander up in his hatch; or the airbase tower at ten in the morning.'},
 {edition:'7.115',title:'On the rope',date:'2026-11-21',lines:[
  'A fast rope now hangs from the helicopter as a real rope: it swings as the aircraft moves in its hover, and the wind and the rotor\'s wash push it about.',
  'A man goes down it holding on with his gloves and his boots. He keeps to his pace and slows to land softly if he can. A man with a broken arm cannot hold his own weight: he comes down far too fast and breaks a leg. Nobody falls by chance any more.',
  'Where a fast rope would not reach the ground (over trees, wires or a roof), the men rappel instead, one to a line, slower and safer. Before, the helicopter gave up and landed somewhere else.'],
  try:'PLAY: PRISTAN, The book: watch the Delta team go down the ropes into the street when the helicopters reach the house.'},
 {edition:'7.114',title:'Rough air aloft',date:'2026-11-21',lines:[
  'The sky is no longer perfectly smooth above the lowest kilometre or two. Aircraft at height now meet chop and rough air where the weather makes it, and their crews feel it in their seats.',
  'Three causes. Thin layers of strong wind shear in clear air, a few hours long and tens of kilometres across. Mountain waves over high ridges, which grow as the air thins and break high above the range. And cumulus clouds: a towering cumulus or a thunderstorm is rough inside and around it, a fair-weather cumulus hardly at all.',
  'Over the Vir in winter the radar aircraft\'s height is rough a few hours in a hundred; in a thunderstorm its crew sway in their seats and their hands are less sure on the consoles. The atlas sounding card now says which cause made the roughest air.'],
  try:'ATLAS: open the AIR layer and click over the southern ridge on a winter night, or the Vir on a July afternoon: read the card\'s turbulence. Or put the radar aircraft on station and go ABOARD.'},
 {edition:'7.113',title:'Riders',date:'2026-11-21',lines:[
  'The men sitting in a helicopter\'s cabin are now moved by the aircraft itself, as the men riding in a truck, a tank or the radar aircraft already are: each one\'s upper body sways on his hips and his head on his neck, held up by his muscles.',
  'What moves each man is what his own seat feels: the aircraft speeding up and slowing down, climbing away, porpoising in the cruise and swinging its nose round in the hover. A man at the front of the cabin rides differently from one by the rotor mast: when the nose drops before touchdown, the men at the front go light in their seats.',
  'In rough flying the men brace. A man killed in his seat slumps forward as his body falls, held only by what stops him. Before, the cabin\'s drawing gave them a sway of its own that took no account of where each sat.'],
  try:'PLAY: the river raid. Ride a man in BERKUT 1 (his eyes) and watch the men across the cabin as it comes in to land.'},
 {edition:'7.112',title:'Head count',date:'2026-11-21',lines:[
  'A commander now judges his side\'s strength by his riflemen alone. Before, the crews of his vehicles, boats, ships, aircraft and drone teams counted as men he had already lost: a beach landing\'s commander thought his company was at half strength before a shot was fired.',
  'So a side with a vehicle or two often switched to Concentrate forward within twenty seconds, every section massed on one front with nobody hurt. Now it presses on until real losses change the picture.',
  'Ambushers on an escort mission decide when to break off by the same count.'],
  try:'PLAY: a battle with vehicles on the 240 m map and watch the STANCE strip on the command panel through the first minute.'},
 {edition:'7.111',title:'In the seat',date:'2026-11-21',lines:[
  'A helicopter\'s pilots and crew are now real soldiers sitting in it. A round through the cockpit hits the man in the seat where it reaches him, his head, chest, arm or legs, and he bleeds and can pass out like any wounded man.',
  'A pilot hit in the arm flies worse: his hand shakes and is slow, and a hover he held steady starts to wander. If the man flying is knocked out, the other pilot takes the controls after a second or two.',
  'If both pilots are out, nobody flies the aircraft: it drifts on where its speed and the wind take it until it meets something. Before, its door gunner could fly it on as well as a pilot, and with only the engineer left it simply dropped out of the sky.'],
  try:'PLAY: a mission with a hot landing site (Three trades, Bring them out): watch what a round through the cockpit does.'},
 {edition:'7.110',title:'Downwash',date:'2026-11-21',lines:[
  'A helicopter\'s rotor now blows real wind along the ground under it, strongest just beyond its blade tips and dying away over the next hundred metres. Smoke near it is blown away, and the wind is there for everyone else in the battle, though not for the aircraft making it.',
  'Over dry, loose ground the wash lifts dust into the air: a helicopter hovering low over a desert disappears into its own cloud within seconds, and the men around it cannot see it. Over a grass meadow there is hardly any, and over snow a whiteout.',
  'Pilots can lose sight of the ground in their own dust and drift without knowing it. Trained pilots fly a dust landing straight onto the ground without hovering, and a pilot who loses the ground while still high enough goes round and comes back.'],
  try:'PLAY: an arid battle with helicopters, or the river raid: watch an aircraft come down into its own dust.'},
 {edition:'7.109',title:'Every man aboard',date:'2026-11-21',lines:[
  'Men now get into a helicopter at its doors: each walks to the nearer one, waits his turn if someone is climbing through it, and climbs in. No more vanishing into an aircraft from a dozen metres away.',
  'A wounded man is carried to the door and lifted in by the men with him, which takes several seconds.',
  'Every mission\'s pickups use the aircraft\'s own doors, whatever type it is, and when an aircraft comes down its crew are men on the field beside the wreck, in every battle.'],
  try:'PLAY: Pristan\'s barge or the river raid: watch the men at the aircraft\'s doors when it comes for them.'},
 {edition:'7.108',title:'One rotor',date:'2026-11-21',lines:[
  'The helicopters in the zombie outbreaks, the casualty helicopter after a battle, the helicopters that land behind the beach and the aircraft that recovers a starred casualty are now real aircraft, flown in and down by their pilots like every other.',
  'They are hit by the rounds actually fired at them, part by part: an engine, the tail rotor, the cockpit, the men in the cabin. No dice any more: an aircraft that sits on a hot landing site takes what is fired at it.',
  'The casualty helicopter lands by the wounded. Each man is treated where he lies, then carried to its doors by a soldier who goes to him first; it waits while they are still bringing someone.',
  'The beach lifts carry their sections in their seats, land with the first wave and let the men out at the doors. The outbreak\'s aircraft takes its people in at its doors, and the radio call says how long it will really be.'],
  try:'PLAY: an outbreak mission (Bring them out, The downed crew), or a landing with the 1960s or a later doctrine: watch the aircraft come in and the men at its doors.'},
 {edition:'7.107.1',title:'Lean in at once',date:'2026-11-21',lines:[
  'Leaning in over a console in the radar aircraft (E) now shows that console\'s own two screens from the first moment. Before, the console you had leaned over last stayed on the card for a moment, until it was next drawn.'],
  try:'Setup: AIRBORNE RADAR Ours on station. In the battle press F9, then ABOARD; lean in over one console, step back, and lean in over the next.'},
 {edition:'7.107',title:'Flown in',date:'2026-11-21',lines:[
  'Helicopters now fly their own landings. Every transport and gunship is flown by the forces on it, and its pilot brings it down: slowing on a glide path, a hover a metre over the spot, then onto its wheels.',
  'Each pilot flies by his own hands and eyes: a novice misjudges his distance, arrives fast and wanders in the hover; the best set down within a hand\'s breadth of the spot. At night he reads his height off the radar altimeter.',
  'The ground pushes back: near it the rotor needs less power, so an aircraft floats a little on its cushion as it comes down, and its pilot has to take the collective off.',
  'Into a tight place ringed by houses the approach is steep and slow, at a walk, so it never sinks into its own wash. Too fast or too high, the pilot goes round and tries again.',
  'A landing is judged as it happens: a firm one the wheels take, a heavy one breaks the gear; tipped, it rolls over; nose high and fast, the tail strikes first. The same rule judges you flying a gunship by hand.'],
  try:'PLAY: Over the river, or Lift after lift: follow a transport down to its landing zone (free camera, \\) and watch it hover, settle and lift off again.'},
 {edition:'7.106',title:'At the consoles',date:'2026-11-21',lines:[
  'Each console in the radar aircraft now shows its own man\'s work. The three surveillance operators each have their own sector filling the glass, with the radar\'s raw returns and the cursor on the track they hooked. The surveillance officer has his identification queue, each track with the rule that names it.',
  'The commander sees the whole operation and his mission board; the controllers bearing, range, height and aspect from their own friendly; the communications operator his radios and the intercom loop; the radar technician an A-scope with the radar\'s blind ranges.',
  'The crew work with their hands, as the battle\'s soldiers do: a man reaches for the press-to-talk on his cord before he speaks, rolls his trackball onto a track before he hooks it (a longer roll takes longer), types the identities he gives and presses his panel\'s switches.',
  'A man settles his headset when it has pressed too long or a jolt has shifted it, and sets his microphone to his lips after a long silence.',
  'A controller now warns his friendly aircraft on the control net when a threat closes within 40 km: bearing, range, height and aspect. It is in your side\'s radio traffic.',
  'The crew ride the aircraft\'s motion with their bodies, as men in a vehicle do, from what each seat feels of the aircraft\'s lift through the air\'s gusts, its turns and its pitching. High over the battle the air is usually smooth and they sit steady, leaning in to their screens as they work; in rough air they sway, and a shaken hand is slower on the trackball.'],
  try:'Setup: AIRBORNE RADAR Ours on station. In the battle press F9, then ABOARD; walk to a console and press E to lean in over it.'},
 {edition:'7.105',title:'The drone',date:'2026-11-21',lines:[
  'Aboard the radar aircraft you now hear the aircraft: the deep drone of its four propellers, 68 times a second, each blade going past the hull a push on it.',
  'The drone comes from the engines themselves: if one runs faster its tone rises, if one gives no power it falls silent, and it is loudest beside the propellers, about halfway up the cabin.',
  'You no longer hear the battle\'s storm or its fighting while aboard. Before, the cabin carried the sound of the map\'s middle, rain and all, 150 km away.',
  'Plug your headset into a console\'s jack and its cups muffle the cabin: the hiss and rush go, but the low drone still comes through, as it does for a real crew. The intercom is in your ears.',
  'Press ESC to step out and the battle sounds as it did.'],
  try:'Setup: AIRBORNE RADAR Ours on station; in the battle press F9, then ABOARD. Walk forward towards the propellers, then press E at a console\'s jack.'},
 {edition:'7.104',title:'Aboard the Stork',date:'2026-11-21',lines:[
  'You can go aboard the radar aircraft now. Press F9 for its scope, then ABOARD: you stand in its cabin as its rider, an officer of your own side flying with the crew.',
  'The crew are the battle\'s own soldiers, in flight overalls with headsets, sat at their consoles as the battle seats a man at a radio set. Their heads go where their work is: an operator\'s across the part of his sector he is looking at, down to the keys while he works a track.',
  'Walk with W A S D and look with the mouse. E uses what you face: lean in over a console to see its screens as its man sees them, plug your headset into its jack to hear the intercom with each line captioned, look out of a window, or go up the steps to look in at the flight deck.',
  'Stand right behind a man who is not busy and he looks round at you, then goes back to his work.',
  'The aircraft flies 150 km behind its side, too far from the map for the battle\'s numbers to hold a hand steady, so its inside is drawn in its own frame, steady to a fraction of a micrometre. Out of a window you see its own wing and the clouds far below, tilting as it banks.',
  'A Foundry radar aircraft now flies with nobody aboard: the works keeps no crews.'],
  try:'Setup: YOUR ARMY the Compact, Zarechye, the Fifth or the Whistle; AIRBORNE RADAR Ours on station. In the battle press F9, then ABOARD.'},
 {edition:'7.103',title:'Autoplay',date:'2026-11-21',lines:[
  'Every battle now starts in autoplay: both sides command themselves and the battle runs from the moment it opens, the first one when the page loads included.',
  'LOOP is on, so when a battle ends the next fresh operation starts by itself a few seconds later. A campaign\'s battles leave what comes next to the campaign.',
  'Press P, or TAKE COMMAND, at any time to take our side yourself; P again hands it back.',
  'To start battles under your own command, paused, as before: untick AUTOPLAY ALWAYS at the foot of NEW OPERATION. The game remembers it in this browser.'],
  try:'Load the page and watch; or open NEW OPERATION to find AUTOPLAY ALWAYS beside GENERATE & OBSERVE.'},
 {edition:'7.102',title:'The crew',date:'2026-11-21',lines:[
  'The radar aircraft now has its crew aboard: a pilot, a co-pilot and a flight engineer up front, and ten men at consoles in the hold, each with his own name, skills and voice, a headset on.',
  'Three surveillance operators each watch a sector of their screens, one glance at a time. A new track takes them a few seconds to notice on a quiet screen, longer on a busy one, and longer still as they tire in their seats.',
  'What they find they report on the intercom. The surveillance officer names it by the day\'s rules: friendly if it answers our IFF, hostile if it is fast or low and came from the enemy\'s side, unknown if it is one of ours with its IFF off. The commander acknowledges every hostile.',
  'IFF is new: our own aircraft answer our coded challenge and the enemy\'s never do. A crew that set the wrong code answers wrongly, and its aircraft looks suspect.',
  'Press F9: the scope now shows the crew\'s picture, each track by its number and identity, with their last lines under it. HEADSET lets you hear them, each in his own voice.'],
  try:'Setup: AIRBORNE RADAR Ours on station, SUPPORTING ARMS Air support or Everything. In the battle press F9 and turn HEADSET on.'},
 {edition:'7.101',title:'Hush',date:'2026-11-21',lines:[
  'Fixed: most battles opened to a rough, broken rush of air like distant surf, even on a still day. It was the wind, played at the same loudness whatever the wind was, and made mostly of a low rumble that lurched many times a second.',
  'The wind is now as loud as the wind is, by the same rule the soldiers hear it by: heard as far as it stands over the quiet of the place. A near calm is silent, a breeze a soft rush near the ground, a gale a roar; by night, when the field is quieter, the same wind is heard more.',
  'The wind sounds like wind: a broad rush, its weight no longer all at the bottom, wandering smoothly instead of stepping. In streets a hard wind whistles round corners and wires, and the whistle comes and goes with the street.',
  'The leaves and long grass no longer stop and start as the gusts pass in a light wind, and no two stretches of them play the same sound at the same moment.'],
  try:'Start any battle and listen from the whole-map view: on a still day it is quiet. For wind, set the WEATHER to rain or a storm and bring the camera down by a wood: the wind rises and falls with the gusts the grass shows going over.'},
 {edition:'7.100',title:'By name',date:'2026-11-21',lines:[
  'Fixed: a battle could stop dead a few seconds in, with nothing on the screen moving and the browser reporting that it had run out of stack. A copy of the game that loaded some of its files twice made one piece of the shot (a section falling back from the infected) call its second copy, which called the first again, round and round.',
  'Each piece of the shot now calls its own next step by name, so a file loaded twice only adds one more step to the shot, and the game checks that it loads each file once.',
  'Battles play exactly as before: nothing about how men fight has changed.'],
  try:'Set up a skirmish of 400 m with drones and AIRBORNE RADAR on, and let it run past a minute: it keeps fighting.'},
 {edition:'7.99',title:'Vision points',date:'2026-11-20',lines:[
  'A vehicle now sees from where its crew actually look out. Before, every vehicle looked from one point 2 m over the ground under its middle: inside a tank\'s own hull, above a saloon\'s roof, below a lorry driver\'s seat.',
  'A tank\'s commander looks from his head out of the hatch, or from his cupola periscopes when it is buttoned up; its gunner through the sight on the turret roof, far and narrow along the gun; its driver from his periscope at the front, or his head out of his hatch.',
  'A car\'s driver looks through his windscreen from his seat, a lorry\'s from his cab high over the wheels, a ring gunner from where he stands at his gun.',
  'Each man sees the way he is looking: a commander scanning ahead does not see a man behind him at the same moment, and a cab sees nothing out of its back. A vehicle with men all round it finds fewer of them in its first seconds than before, and the ones it does find are the ones its crew were looking at.',
  'The eyes move with the hull as it pitches and rolls, and the view through a vehicle\'s eyes (I, then B) is taken from the same places.'],
  try:'Put a tank behind a low fold of ground with infantry beyond it, then look through its eyes with I and B: the gunner\'s sight now sees over folds the old eye could not, and a buttoned tank sees only through its periscopes.'},
 {edition:'7.98',title:'Eye level',date:'2026-11-20',lines:[
  'Fixed: a vehicle on high ground looked out from as high again above itself as the ground is high. On ground 60 m up its crew saw from 60 m over the roof, straight down into the grass and the corn, and a man lying in a July meadow 200 m off was seen half the time. Now a crew sees from its own roof, about 2.7 m up on a tank, and the grass hides that man.',
  'From a real rise a crew still looks down into the grass, as far as the rise lets it: 17 m above a man 300 m off, the grass hides most of him but not all.',
  'The same was true of the trees and of a vehicle looked at through them: a crew on high ground saw over belts of trees it now looks through, and a man looking at a vehicle through a wood looked at a point high over it.',
  'Battles on flat ground at sea level are unchanged.'],
  try:'Set up a skirmish of 2 km, WHERE: On the motorway, at a junction, SEASON: July, with armour. Put your men down in the long grass up on the high ground and see which of them the enemy\'s vehicles find.'},
 {edition:'7.97',title:'As it stands',date:'2026-11-20',lines:[
  'A round now meets a vehicle as it stands. Before, the box a round met lay along the map whatever way the vehicle pointed: a tank turned across the map stood in a box that reached two metres out beside it and stopped short of its nose and tail, so rounds struck the air beside it, passed through its ends, and every plate was met as if square on.',
  'Now the box turns with the vehicle, and inside it a round meets the vehicle\'s real shape: its tracks or wheels, its hull, its turret, gun and sights. A round over the deck beside the turret, under the belly between the tracks or through a wheel arch flies on.',
  'What a round breaks is what lies where it struck. Its line goes on into the hull from where it hit, and the first thing it reaches is what it damages: the fuel beside the engine, the rounds beside the driver, the crew in the turret, the engine, a road wheel or the track on the side it struck. Before, the part was drawn by chance from a table by face and height.',
  'Whether it gets through the plate, glances off, sprays the crew or starts a fire is decided as before.',
  'In the Field Inspector, a vehicle\'s plan now shows what lies inside it (crew, engine and drive, fuel, rounds) and, for the hit you pick, its line in to the part it broke.'],
  try:'Set up a skirmish with armour, let a tank take some fire, then click it. Pick a hit from the list or the plan to see where it struck and the line it took inside.'},
 {edition:'7.96',title:'On station',date:'2026-11-20',lines:[
  'A radar aircraft can now fly over your battle. AIRBORNE RADAR under 03 / CONDITIONS puts a Stork AEW.3 on station 150 km behind your lines (or one for each side): a transport with a radar dome on struts over it, flown by its own forces and its crew in the battle\'s own air.',
  'Height is everything for a radar. On a 17 m tower it sees a fighter skimming the ground at about 40 km, where the earth\'s curve hides it; from 7,600 m the same fighter is seen at over 300 km.',
  'Looking down, the radar tells aircraft from the ground by their Doppler. A jet crossing square to its line of sight, or a helicopter hovering, moves like the ground and is lost in the notch; the same helicopter moving at 40 m/s is seen out to over 350 km.',
  'It sends at three pulse rates in turn and needs an echo at two of them. At some ranges the echo comes back while it is sending, or with the ground\'s own echo folded in from other ranges, and it is missed that turn.',
  'In its turns the dome tilts with the aircraft. Past the 10 degrees its array can steer out, low aircraft near the horizon fall out of its beam on both sides.',
  'Press F9 for its scope: range rings, its horizon for low aircraft, its plots and tracks with their heights. TRUTH, for teaching, rings every aircraft green if the radar saw it this turn and red if not, with the letter of what lost it.'],
  try:'Setup: SUPPORTING ARMS Air support or Everything, AIRBORNE RADAR Ours on station. In the battle press F9, choose OVER THE FIGHT, and turn TRUTH on.'},
 {edition:'7.95',title:'The logbook',date:'2026-11-20',lines:[
  'Click a vehicle and the Field Inspector now shows that vehicle, not a tank. At the top: what it is doing (its speed, gear and engine revs, the ground under its wheels) and a plan of it from above to its own scale: its wheels or its tracks, which wheels steer and which are driven, its turret and gun as they bear, and every hit where it struck.',
  'Below the plan: how it is built (its size and weight, running gear, engine and gearbox, top speed and armour), who is aboard and in which seat, its guns if it has any, and only the parts it has. A family car has wheels, an engine, a gearbox, a fuel tank and a body; it no longer shows a main gun and a turret drive.',
  'Its top speed is worked out from its own engine and shape: where the power it puts on the road meets the drag of the air, or the engine\'s governor if that comes first. A saloon tops out at about 202 km/h, a panel van at 143, a Basilisk is held at 69.',
  'Fixed: a vehicle standing on raised ground could not be hit by a round. The box the rounds meet was set as high again above it as the ground is high, so on high ground and the motorway\'s embankments every round fired at a vehicle passed under it. Rounds now meet the hull where it stands.',
  'Fixed: a round into a tank\'s right side broke its left track, and the other way about.'],
  try:'Set up a skirmish of 2 km, WHERE: On the motorway, with TRAFFIC and armour. Click a car on the road, then a tank. Pick a hit from the list or the plan to read where it struck and what it met.'},
 {edition:'7.94',title:'In strength',date:'2026-11-20',lines:[
  'Bigger battles. A side can now be raised to 64 squads: FORCE SIZE offers 32, 48 and 64 a side, and SECTIONS, THEIRS up to 64. Fourteen of yours in THE BASE against sixty of theirs is a base of about a hundred against an invasion of about four hundred.',
  'Big battles run faster. Every man looks at every enemy two or three times a second, and the lines to the base\'s parked cars and motorbikes had been worked out the slow way: a quarter of the whole battle. The same answers now come the fast way. A base of 94 against 212 runs 1.4 times faster; it is the same battle to the last bit.',
  'A base of 94 against 408 needs about half a second of this machine\'s work for each second of battle, a little more once the sides are in sight of each other.',
  'An eye now looks at a car or a motorbike on the vehicle itself, as it looks at a man on his body. It had looked 1.7 m up, in the air over a motorbike\'s seat, and saw it over a wall that hides it. Parked behind the HESCO, the base\'s cars and bikes are in the attackers\' sight about a sixth as long as before.'],
  try:'Setup: THE BASE on a 1 km map, SECTIONS, YOUR SIDE 14 and SECTIONS, THEIRS 60. Press F8 to see the battle\'s and the drawing\'s share of each frame.'},
 {edition:'7.93',title:'The mortar line',date:'2026-11-20',lines:[
  'THE BASE now has its own mortar line: two 81 mm tubes dug into sandbagged pits behind the CP, or your side\'s three if it brings the mortar section. Each tube is a thing on the ground, worked by two men from the sections.',
  'A bomb leaves a tube only with its crew at it. Two men drop one every 4 seconds; one man alone, laying again after each, every 12. Kill the crew or knock out the tube and it falls silent.',
  'The bombs are counted: a few at each pit, the rest in boxes at the ammunition point. When a tube runs low a man runs back for more and carries them up by hand. A box that is hit goes up with what is in it.',
  'The CP calls the fire: on what the base can see, illumination at night, and the final protective fire, registered in front of the wall, when the enemy comes onto it.',
  'If the base falls, the crews stay on the tubes and fire the FPF while the others get out, then put a thermite grenade on each tube and run for the lorry.',
  'A base is lost when its commander reads it lost (too few left against what he has seen, or the enemy inside the wire), not when the enemy has walked through the fields round it. Its one objective is THE BASE.',
  'Bigger bases lay as bases: their tents in rows, every vehicle in its park. A base of a hundred wants a 1 km map; against two hundred attackers it runs at about twice the battle\'s own speed.',
  'Fixed from 7.92: the base\'s own fire support was being switched off by its garrison\'s life, and the ammunition point was laid on top of a sangar.'],
  try:'On the play hub: THE BASE AT NIGHT (watch the pits behind the CP) or STAND TO BEFORE DAWN (the Fifth\'s mortars against yours).'},
 {edition:'7.92.1',title:'Down to earth',date:'2026-11-20',lines:[
  'The band of dark slabs floating in the sky over a town\'s far roofs is gone. They were far-off hedges, walls, cars and containers, drawn with the ground under them counted twice, so on high ground they hung as high again over the fields.',
  'Far things now stand where the near ones do, and the far chimneys are back on the skyline. Nothing in a battle changes; it is the drawing only.'
 ],try:'RIDE THE RING from the setup\'s RIDE row; take the free camera up over the city square and look across the town.'},
 {edition:'7.92',title:'The base',date:'2026-11-20',lines:[
  'THE BASE on the setup now lays a real forward base for your side: a wall of HESCO round it, sandbagged sangars at its corners and gate, a row of tents with every man\'s bed space, a CP, an ammunition point in its own ring of HESCO, a generator and floodlights, and the company\'s vehicles parked along the back wall.',
  'It is staffed and alive by the hour: the guard in three reliefs on the sangars, the duty officer and his signaller in the CP, the company asleep on the tents\' floors at night or about the camp by day. Each man wakes to what he hears through the canvas.',
  'Attacked, the guard or the duty officer raises the alarm and every section stands to on its own stretch of the wall. A man woken with the danger on him goes as he is: his rifle in one hand, perhaps his helmet, his plates left on the floor of the tent. With time, he puts his kit on.',
  'Anyone can attack it, the Foundry included, at whatever weight you set. If it cannot be held, everyone runs for a vehicle of any kind and drives out through the gate.',
  'Not everyone runs. A rearguard (the sangars nearest the enemy, the section on the threatened stretch, the guard) holds until the others are out of the wall, its time is up or it is broken, with a lorry kept for it. The duty NCO lays a charge on the ammunition point, the signaller packs the set and takes it, and a vehicle left behind gets a grenade.',
  'The ammunition is real: the crates are the base\'s ammunition point, each section has a bearer who carries its reserve forward and goes back for a box when it is gone, and a pioneer who builds cover. A crate that is hit cooks off.',
 ],try:'On the play hub: THE BASE AT NIGHT or STAND TO BEFORE DAWN. Or on the setup: THE BASE, any enemy, at night.'},
 {edition:'7.91',title:'The race',date:'2026-11-20',lines:[
  'RACE THE RING: you and five rivals on a rolling grid on the ring motorway, three laps through its traffic. Your rivals ride sportbikes and trail bikes or drive saloons, each one a man of his own: the faster his machine and the bolder he is, the faster he goes.',
  'They race by the traffic\'s own rules with a racer\'s figures: short gaps, hard brakes, no keeping left, a lane change for the least gain. The traffic is kept round every one of them, so the leader meets cars as you do.',
  'A line over your speed shows your place, your lap and your gap to the leader, counted where he passed the same point. The log calls each lap, each finish and each crash.',
  'Motorcycles hold their line at speed now. A rider used to read his place on the lane off the next piece of road ahead, which on a bend sat him most of a metre off his line and left lane changes never finished; at 250 km/h his lean came too slowly and he ran wide into the barrier.',
 ],try:'On the setup: RIDE: Sportbike, TRAFFIC light or moderate, then RACE THE RING. F takes the bars; R races again.'},
 {edition:'7.90',title:'The statues',date:'2026-11-19',lines:[
  'The country takes its art seriously. Every city the motorway passes has a great bronze statue, 26 m to the head on a 7 m stone plinth, set where it is seen most: on the rise from which it looks over the most of the city\'s ring road and the motorway.',
  'Every town\'s square has a figure of its own on a plinth where the plain obelisk stood. The subjects are the country\'s history: the Founder pointing the way, an aviator with his propeller blade, an airshipman with his glass, an engine-wright with his hammer and governor, a sentry with his rifle.',
  'They are solid in the battle: stone plinths, and bronze figures that are hollow cast shells, but a shell that stops a rifle round.',
 ],try:'RIDE THE RING and look for the city\'s statue standing over the cutting; or fight in a town and find its square.'},
 {edition:'7.89',title:'The ring',date:'2026-11-19',lines:[
  'Every city the motorway passes now has a ring motorway round it: about six kilometres of road with no end, bridged over the city\'s highways with junctions onto them, through cuttings and over rivers, banked on its long bend.',
  'RIDE THE RING on the setup puts you on it, round and round, in its traffic at the time of day and weather you chose. The traffic is kept near you as far as you can make it out, so even heavy traffic runs.',
  'A ride is no longer ended after three minutes as a lost battle (it never had an army to lose).',
 ],try:'On the setup: TRAFFIC moderate, RIDE: Sportbike, then RIDE THE RING. F takes the bars. Watch the bend that never ends, and the cars coming the other way across the barrier.'},
 {edition:'7.88',title:'Bring them out',date:'2026-11-19',lines:[
  'In an evacuation the wounded go out in the vehicles now. The nearest man goes back for a casualty, carries him to the nearest vehicle still waiting with room, and lifts him in at its door, which takes a few seconds in the open.',
  'Each driver decides for himself when to go. The fire on his vehicle and the enemy he can see wear his nerve down by the same law that sends any man to cover: a composed man waits longer for the mates running to his door, a nervous one goes early with seats empty.',
  'If a driver is killed at the wheel, a man inside climbs out and takes it. A vehicle on its way with room stops for one of yours on foot near the road, if its driver still has the nerve to stop.',
 ],try:'On the setup, THE BASE: Hold a base; evacuate when it falls. When the company breaks, watch the park: men carrying the wounded to the lorries, drivers waiting or bolting, the last vehicles stopping for stragglers.'},
 {edition:'7.87',title:'The evacuation',date:'2026-11-19',lines:[
  'A skirmish can be fought from a base: its lorries, a Mule, cars, a van and motorcycles are parked beside its road, empty with the keys in. When the base is lost, the company commander calls an evacuation, or you call it yourself with EVACUATE on the bar at the top.',
  'Then every man runs flat out for the nearest vehicle with room. The first to reach an empty one gets in at the wheel; the rest pile in at the doors, or on the back of a motorcycle. Each vehicle goes when it is full, when nobody else is coming, or when the enemy is on it, and drives for your own edge by the road as fast as the road allows.',
  'Nobody is guaranteed a way out. Men are cut down running, drivers are shot at the wheel, vehicles are knocked out on the hard standing, and whoever has no seat goes on foot. At the end you are told how many got out, in how many vehicles, and how many were left behind.',
  'Cars and vans now have seats, and a motorcycle carries a pillion. Riders paddle tight turns and ditches with their feet down and stay steadier at a crawl; an untrained rider still wobbles.',
 ],try:'On the setup, choose THE BASE: Hold a base; evacuate when it falls. Pick the Foundry as the enemy with plenty of squads (12 against your 4), a 480 m map, and watch the park behind your base when the company breaks.'},
 {edition:'7.86',title:'The ride',date:'2026-11-19',lines:[
  'One click and you are on the motorway: RIDE THE MOTORWAY on the setup puts you on a sportbike, a trail bike or in a car, in its traffic, at the time of day and weather you chose, with no war on the road.',
  'Its rider rides it in the traffic like everyone else, and you see what he sees. Press F to take the bars yourself (W S A D), F again to give them back, and he takes it on from wherever you leave it. R rides again.',
  'Riders stay up at walking pace now, and hold their line in a lane instead of weaving.',
  'Drivers see a man lying in the road and stop or steer round him; at night they see by their own headlamps, which now light the road (and can be too short for the speed). In rain, snow and fog they slow down.',
 ],try:'On the setup, choose RIDE (Sportbike) and TIME OF DAY: Dusk, set TRAFFIC to Moderate, and press RIDE THE MOTORWAY.'},
 {edition:'7.85',title:'Traffic',date:'2026-11-19',lines:[
  'The motorway has traffic: cars and vans on their own business, every one a real vehicle with a civilian at the wheel. From none to light, moderate, heavy, or jammed behind a bottleneck past the edge of the map.',
  'Each driver keeps his distance from what is ahead of him, comes up to the speed he wants, and pulls out to overtake when it is worth it and safe; he keeps right otherwise. Some are quicker than others.',
  'Nobody shoots at a civilian car on purpose. A car that crashes stops where it is with its hazards on, and the traffic behind goes round it.',
  'In a jam the queue backs up towards you, stop and go.',
 ],try:'Set up a skirmish of 2 km, WHERE: On the motorway, and choose TRAFFIC. Fly the camera low along a lane, or ride a motorcycle through it.'},
 {edition:'7.84',title:'Two wheels',date:'2026-11-19',lines:[
  'Motorcycles: a 1,000 cc sportbike that will do 300 km/h and a dispatch rider\'s trail bike. Nothing holds one up but its rider: it turns by leaning, as far as the bend and the speed ask, and at speed it stands itself up.',
  'Ride one and you see what its rider sees: his clocks, his mirrors and his tank, the road rolling with the lean, the engine at the revs it is turning.',
  'Its rider is held on by his grip and his knees. Braking hard he stays on; into a car or a wall he comes off at the speed he was doing, and lean it past its tyres and it goes down and he slides, on a road far enough to burn through his clothes.',
  'Anyone thrown, by a blast, a vehicle or a crash, now hits the vehicles in his way, slides to a stop downhill as well as up, and lands on a bridge rather than under it.',
 ],try:'In a skirmish on the motorway (map 2 km, WHERE: On the motorway), type "motorcycle" on the spawn line and put one on the carriageway; select it, look through its rider\'s eyes (I) and press F to take it: W the throttle, S the brake, A and D to lean, F to let go.'},
 {edition:'7.83',title:'The motorway',date:'2026-11-19',lines:[
  'The world has a motorway: three lanes each way, edge to edge past both cities, laid out as an engineer lays one. Its bends are no tighter than 120 km/h allows, its grades never steeper than 4 per cent, and it is banked on its bends.',
  'Every road it meets is carried over it on a bridge, and the motorway goes down into a cutting to pass under. A car up on the bridge drives on its deck while one on the motorway passes under it; rounds and sight meet the bridge as concrete.',
  'Its junctions have four slip roads and lighting columns, a concrete barrier runs down the middle, and its cuttings and embankments are the ground: you can fight from the top of the slope or the hard shoulder.',
  'Men on foot do not walk across the bridges yet: they go down the cutting and up the far side, as a soldier crossing a motorway would.',
 ],try:'Set up a skirmish with a map of 2 km, choose WHERE: On the motorway, at a junction, then fly the free camera down a lane towards the bridge, or drive a vehicle up the slip road and over it.'},
 {edition:'7.82',title:'Breaking trail',date:'2026-11-19',lines:[
  'Snow is walked in now. Each step presses the snow down until it bears him, and the snow keeps the print: a man crossing a snowy field leaves a line of footprints, left and right, and a file of men leaves a trodden trail the rest walk in.',
  'The man in front breaks the trail. In 30 cm of snow he walks at a third of his pace and tires, while the men behind him, stepping in his prints, keep two thirds of theirs. The cost of each step is the army\'s measured cost of walking in snow by how deep the foot goes. Men route round a deep drift and along a broken trail, and a lorry bogs in a lee that the crust beside it carries.',
  'Last year\'s dry grass stands out of thin snow: stalks and seed heads on the wind-scoured crusts, none in the deep drifts, trodden flat where men have walked.'
 ],try:'A winter battle in the war (Gluboino in December): order a section across an open field, then look along its trail from a man\'s eyes. The calm week of mid-December shows the most grass through the snow.'},
 {edition:'7.81',title:'The trial',date:'2026-11-19',lines:[
  'A man of the Meridian, a man of another army and Foundry frames of series 3, 5 and 7 side by side on one course: a pistol magazine at a figure 100 m off until the slide locks open, the empty pistol thrown, 100 m sprinted, a sandbag and a crate carried, a run through a carton, a crate, a full drum and a sandbag wall, and a charge going off in front of them.',
  'A card keeps the book as it fills, station by station.',
  'Nothing is scored by a rule: every number is read off the battle as it happened. On a typical day the S7 throws the pistol 63 m to a man\'s 23, runs the 100 m in 12.5 s, and carries a sandbag 120 m in fifteen seconds to a man\'s 45. A man\'s foot is stopped by a ration carton and he trips; the S7 kicks it on.',
  'The ring: each man of the course, fresh, against each frame with bare hands, in the duel yard. The frames win every bout, most inside ten seconds.',
  'A man fights with the hands he has: one broken on a frame\'s plate does not punch again, the other hand does, and a frame whose plate broke his hand is not punched again. A man down is stamped where he lies.',
  'Fixed on the way: two men in the duel yard now find each other (both used to go off and put up an aid tent), and a frame there boxes instead of backing off for a rifle it had been handed back. A man told to run through things meets what lies at his feet instead of passing through it.',
  'A blast\'s wind now pushes each body by its own weight and size: an S7 is moved about a quarter as far as a man.',
  'What the trial shows plainly: the battle\'s men sprint 100 m in about 28 s, slow for a man in fatigues; and a charge strong enough to throw a man is strong enough to kill him by its pressure first, while the frames stand.'
 ],try:'The play screen, THE FOUNDRY: The trial. When the course is done its card offers THE RING: each man against S3, S5 or S7.'},
 {edition:'7.80',title:'Blows',date:'2026-11-19',lines:[
  'A frame of the Foundry hits with its own machine. Its arms move as fast as its legs run, about twice a man\'s at the S7, its joints locked behind the blow and its fist steel: an S7\'s bare fist meets a man\'s jaw at about 17 kN and puts him out nine times in ten. A man\'s own punch puts a man out about one time in twenty.',
  'Hitting back costs a man his hand. His punch comes back into his knuckles as hard as it went in, and a frame is steel with its weight behind it: past what a hand holds. The frame keeps a few joules of it; a jab that finds one of its lenses puts the lens out.',
  'A blade skates off a frame\'s plates, and a frame has no bones to break, no brain to knock out and no voice: a struck frame does not scream.',
  'A man\'s bare fist no longer breaks a skull: a punch to the crown is no harder than one to the jaw, on the skull and on the hand.',
  'A man can break his hand on another man\'s head too, bare-fisted: a big puncher in about half his fist fights, a rifleman in about one in six.',
  'Frames do not yet choose to fight hand to hand in a battle.'
 ],try:'Not in a battle yet: frames do not close to fight hand to hand, and men seldom close with one.'},
 {edition:'7.79',title:'Breath of the town',date:'2026-11-19',lines:[
  'A fire puts water into the air with its smoke: what its wood held and what the burning makes. Mixed with frosty air it condenses into a white mist over the chimney until it thins and dries: a short wisp on a mild frost, a long white trail on a damp one, nothing on a summer\'s day.',
  'A chimney\'s smoke leaves the pot as a plume, thick where it leaves and thinning as the air mixes in. In still air it rises as a column until the cold air above holds it; in a wind it bends over and drifts.',
  'How many houses have a fire lit, and how hard they burn, follow the town\'s own air: most of them on a frost, a few for the cooking on a June day. Before, it was the same on every day of the year.'
 ],try:'A skirmish on 2 km in a cold month: lift the free camera over the roofs of a town and look along its chimneys.'},
 {edition:'7.78.1',title:'Out of the way',date:'2026-11-19',lines:[
  'Nothing in the battle changes. One of the game\'s own checks, a section riding a Mule 60 m, had failed since High ground: a man of the other section going to cover in a ditch on the Mule\'s way now walks the gentle slope down to it at his own pace, and got there just as the Mule did.',
  'The Mule stopped short of him, on the ditch\'s bank, and could not climb it again from a standstill: a real way for a vehicle to be held up. The check now keeps the rest of the side out of the way, as it already kept the enemy, so it measures the ride.'
 ],try:'Order a Mule across a ditch while men of your own side are going to cover in it, and watch it wait for them on the bank.'},
 {edition:'7.78',title:'Off his feet',date:'2026-11-19',lines:[
  'A man taken off his feet now flies as a body. A burst\'s wind, a vehicle that strikes him, a Foundry frame that bowls him over or a hand that picks him up all send him into the same flight: he turns as it took him, meets what he flies into, and lands on whatever part his turn brings down.',
  'He is drawn as a body all the way, without the twitching of a rag doll: his arms go out, he falls as the flight falls, and when he gets up he rises out of where he lay.',
  'Landings hurt by the battle\'s one law for a fall. Dropped 2 m onto his feet he sprains something; from 5 m he is badly hurt. A man knocked over from standing gets up unhurt, and one who lands on his feet faster than his legs can run goes over.',
  'A thing to the head is judged as a blow is: a rifle thrown into the back of a man\'s head at 10 m/s knocks him out about four times in ten. If he saw it coming and braced, almost never.',
  'A car or lorry that hits a man throws him about as far as real road crashes do (some 6 m at 25 km/h, 14 m at 38) and hurts the part its front meets. An S7 at a sprint bowls a man off his feet; the burst that throws a man only staggers an S7.'
 ],try:'Open the FIELD TOOLS in any battle (the ` key or the SANDBOX button). THE HAND: press on a man to lift him, move to carry him, turn the wheel to lift him higher, let go to drop him or let go while moving to fling him. SWEEP HIS LEGS: drag across a man.'},
 {edition:'7.77.1',title:'Set down',date:'2026-11-19',lines:[
  'A vehicle waiting behind its start line in deep snow now stands on ground it can hold. The snow is laid last, after everything is set out, and a lorry or a carrier could be left tilted across the face of a drift or up the bank a plough left beside the road.',
  'Once the snow lies, everyone set down where he can stand looks again: a vehicle on a slope it cannot hold is moved to the nearest ground that holds it, a few metres along the road or off the bank.'
 ],try:'A skirmish of 2 km in the mountains in December (the draw, or a place set up in the high ground): the vehicles behind each start line stand level on the snow or on the road.'},
 {edition:'7.77',title:'Snow',date:'2026-11-19',lines:[
  'Snow lies as the wind left it. The battle reads the winds since the snow began to lie, from the map\'s own sky, and lets them lift it off what stands in their way and drop it behind: drifts in the lee of crests, hedges, walls, houses and woods, windward slopes scoured to a crust.',
  'After a calm month it lies evenly; after a windy one it does not. Evergreens hold some of it in their crowns, and it slides off slopes too steep to hold it.',
  'The snow is the ground. Men stand and lie on its surface, a drift hides a man lying behind it, a line of sight passes over it or is stopped by it, wheels roll on it. A hedge or a wall stands the height it was built, its foot in the snow.',
  'Made roads are ploughed and their snow piled in banks along their edges; what is left on them is packed snow, with the wheel tracks worn through to glazed ice. Pavements keep their snow.',
  'Snow looks like snow: its own white, the wind\'s ridges where it worked the surface, smooth where it dropped it deep, the ground showing through where it lies thin, and sparks of sun on it near you.'
 ],try:'A skirmish of 2 km in deep winter (the draw, or one set up for late December): walk a village street, then lift the free camera over the fields.'},
 {edition:'7.76',title:'High ground',date:'2026-11-19',lines:[
  'A battle of a kilometre or more now stands on the ground that is where it is fought. Every battle has its place on the map of the Vir, and the ground round it is grown from what the map has there, the way rivers and slopes make ground: valleys that branch, slopes that steepen up to the ridges, a stream in every bottom.',
  'Fields roll, rivers have their bluffs, and up in the mountains a fight is on a mountainside. Before, every battle stood on the same gentle made-up ground wherever it was.',
  'The fight is at its own place, with the villages and towns the map has there, by their names: a fight beside Gluboino has Gluboino in it.',
  'A house on a slope stands level. Its plot is cut and filled to one level, as builders do, and the bank round it is ground everyone uses. Before, each piece of wall took its height from the ground under it, so the walls stepped down the hill and the roof stood clear of them.',
  'A slope slows a man as it slows walkers: a 10% climb to 70% of his pace, a mountainside to a fifth, and coming down is quicker than going up. Men choose their way by the same reckoning, so on a mountain they go round the slope rather than straight up it. Vehicles are set down where they can stand.'
 ],try:'A skirmish of 2 km or more: fly the free camera low across the ground, and look at a village on a hillside from the side.'},
 {edition:'7.75',title:'Lived in',date:'2026-11-19',lines:[
  'A town\'s houses stood on open grass with nothing between them. Each now has its plot: a front garden on the pavement behind a low wall, a picket fence or a privet hedge, open at the gate before the door, and a garden behind walled, fenced or hedged, long on the outskirts and a yard in the middle of town.',
  'In the gardens a shed with its door to the house, a woodpile, now and then an apple tree; cars parked at the kerb; on the square benches, bins, a kiosk and the monument. All of it is the battle\'s own: a fence hides a man and a round goes through it, a brick wall stops one, a car\'s engine block stops more.',
  'Smoke rises from the chimneys of the houses with a fire lit: most of them on a frost, a few on a summer\'s day for the cooking, more at dusk. The wind takes it as it takes the battle\'s other smoke: a column in still air, a wisp in a breeze.'
 ],try:'A skirmish on 2 km: walk a street of a town, then lift the free camera over its gardens. In winter, look across its roofs.'},
 {edition:'7.74',title:'Contact',date:'2026-11-19',lines:[
  'A man who runs into something now meets it, and it meets him. A loose crate, barrel or sandbag is pushed, slid or tipped by what his body carries into it; a parked car lurches on its springs; he comes back off a wall.',
  'How much each moves is down to their masses: a full drum takes a rifleman\'s sprint and rolls on a couple of metres, while an S7 of the Foundry, at twice his mass and twice his speed, sends it flying and keeps running.',
  'A sandbag wall gives where it is hit: a running man shifts the bags he meets, and an S7 tears through the course.',
  'Men can push: leaning into something heavy, a man drives with his legs as hard as his feet can grip the ground. A frame pushes harder, but only as hard as its weight lets its feet grip, so strength alone does not move what grip cannot.',
  'Men who can see where they are going still stop short of what is in their way, as before. The player\'s own man does not, if you run him into something.'
 ],try:'Take a man in a battle (or the lab, with LOOSE THINGS and sandbags) and run him into a barrel, a car or a sandbag wall; then try it with a Foundry frame.'},
 {edition:'7.73',title:'In the flash',date:'2026-11-19',lines:[
  'A muzzle flash lights what is round it as a light does: bright on the wall a metre off, far less across the room, and the room handing some of it back off its walls. A man is lit on the side he turns to it, his rifle with him, and his shadow falls on the wall behind him.',
  'The night is drawn as light, as the day already was: a moonlit field is dim and grey as the eye sees it, a lamp\'s pool and a flash\'s in colour. The picture is seen by an eye adapted to where it stands: walk into a dark room by day and it comes up out of the dark; fire in a dark room and your eye loses the dark between the shots.',
  'The men\'s weapon lights are drawn: the beam a man clears a dark room with lights the room you see, as it always lit it for the men in the battle.'
 ],try:'The shoot house at night (a drill, or the sandbox at night): stand the free camera in a room and watch a man come in with his light on and fire. REAL LIGHT off gives the old night back.'},
 {edition:'7.72',title:'Iron',date:'2026-11-19',lines:[
  'The Foundry\'s frames are the machines they were built as. Until now each one moved, lifted and threw with the body of an ordinary man under its plates. Now each series has its own weight, strength and legs, and everything that uses a body uses them.',
  'The S7 sprints at about 9 m/s with its gun, twice as fast as a rifleman, and covers 100 m in under 12 seconds. The S5 runs at about 6. The old S3 treaty frame is strong but heavy, and runs a little slower than a man. None of them gets going faster than the ground can grip: on dry ground that is a little under 1 g.',
  'Frames get up from the ground in well under a second, lift up to 240 kg, and throw two to three times as far as a man. A frame walks like a tall man; it is only quicker when it runs.',
  'Every throw is one law now. A man throws a grenade as hard as his own arm can, so a strong man reaches a little further than 30 m and a weak one a little less. A pistol thrown overarm goes about 30 m, not 15.'
 ],try:'A skirmish against the Foundry (FACTIONS: the Foundry; year nine has the most S7s): follow an S7 when it runs, and look at its card.'},
 {edition:'7.71',title:'Roads that go somewhere',date:'2026-11-19',lines:[
  'The world\'s roads are one network: where two of them shared a stretch it was laid twice and they came apart as a Y of two roads side by side; now each stretch is laid once, and a lane that comes to a road meets it at a T.',
  'A town\'s streets end somewhere: at a crossing street, or going on as a track into the fields, where they used to stop in the grass. A street that crosses a main road now crosses it.',
  'Roads are made as they are: a town\'s streets tarred and kerbed with their pavements and no ditch, the country\'s minor roads and a village\'s streets unmade earth with their ruts and, after rain, their puddles, the farm tracks two ruts with grass between.'
 ],try:'A skirmish on 2 km: lift the free camera over a town\'s square, then follow a street to the edge of the town and on along its track.'},
 {edition:'7.70',title:'Green',date:'2026-11-19',lines:[
  'Grass is leaves now: thin, many to a tuft, bending, drawn out to 300 m. A meadow in June has its seed heads standing over it and its wildflowers, white, yellow and a few purple; its dead and dry-tipped leaves by the date; the sun shines through it from behind and it glistens when wet.',
  'Fields are used: some are pastures grazed short, some mown once the hay is made, the rest stand long for hay. The battle has them as the eye does: lying in a pasture a man has nothing over him; in a hay meadow he does.',
  'Hedges have their oaks and ashes standing in them, and meadows their bushes: real trees and bushes that hide men and stop rounds. On the big maps the ground was a sheet of green and brown blots; its patches are now worked out at their own size, with soft edges.'
 ],try:'A skirmish on 2 km in summer: look across a meadow from a man\'s eyes, then lift the free camera to 15 m and to 120 m.'},
 {edition:'7.69',title:'Square',date:'2026-11-18',lines:[
  'A man is as wide as he is, whichever way he faces. His hit boxes were drawn square to the map, so a man turned towards a corner of it was up to twice as wide to a round, and a man lying that way most of all. Lying down now gives a man all the cover it should, whichever way he lies.',
  'A round snaps past a man once. A near miss counted again for every piece the battle cut its flight into, so the same round frightened a man more where he happened to stand, and more again if it went through something beside him. Each near miss now counts once, by how close it came.',
  'Ammunition boxes hold what they hold. A cache with 5 rounds left gave a man a full load, and a man topping up one magazine was charged a full load. Now a man takes what is there, up to what he can carry, and the box loses exactly that. A rifleman no longer takes magazines of another calibre from his mate.'
 ],try:'A battle: watch the men lie down under fire and the ammunition run short. The cache count only falls by what a man took.'},
 {edition:'7.68',title:'Room to set up',date:'2026-11-18',lines:[
  'A big map sets up much quicker: a 2 km skirmish in about 3 seconds instead of 5, a 5 km one in about 17 instead of 43. Nothing on it is different: the same ground, the same woods, towns and men.',
  '5 km is back among the map sizes.'
 ],try:'A skirmish on 5 km: open the map and look for the towns, the rivers and their bridges.'},
 {edition:'7.67',title:'Walls at any angle',date:'2026-11-18',lines:[
  'The sandbox lab now turns what it places by any multiple of 15 degrees, not only by quarter turns: a wall, a run of sandbags or a steel obstacle can stand slanting across a road or a field.',
  'A slanting wall is a wall as it stands: men take cover along its own faces, vault a low one where they meet it, see and shoot past its ends, and rounds and grenades come off it as it lies. It is drawn as it stands, with its shadow, and a body that falls against it lies against it.',
  'Buildings still turn only by quarter turns.'
 ],try:'A sandbox: in the lab pick Concrete wall or Low sandbag cover, set the rotation to 30 or 45 degrees, place it, and put a squad behind it.'},
 {edition:'7.66',title:'The country at scale',date:'2026-11-18',lines:[
  'A skirmish is now fought on kilometres of country: 1, 1.5, 2 or 3 km, with 2 km first. Each is a piece of a world grown from its seed, the same world The War is fought over, with its hills and rivers, woods, farms, towns and villages joined by roads.',
  'The objectives are the places in it, by name: a town, a bridge (two on one river are told apart as N. and S.), a crossroads, a hill by its height. Each side starts along its own edge of the map.',
  'Woods have real edges and room between the trunks, fields are cut by hedges on banks or lined with shelterbelts, roads bend, and a town is streets of houses, flats, shops and works, every building with its rooms and doors, built thinner towards its edges.',
  'The force size now follows the map size until you choose one yourself. The War\'s own fights are on the same new country. A big map takes some seconds to set up: the ground is being laid.'
 ],try:'A skirmish on 2 km: open the map to find the town, the river and its bridges, then fly the free camera down a street.'},
 {edition:'7.65',title:'Boxes that turn',date:'2026-11-18',lines:[
  'A crate, a sandbag or a drum lying on the ground at an angle now hides men, stops rounds and stands in the way exactly as it lies. Until now the battle gave each the box square to the map round it: a crate lying at 45 degrees counted as cover over more than twice its own floor, and a man lying behind its empty corner was hidden from men who could see him.',
  'Rounds meeting a crate lying at an angle go into it, or glance off it, by the face as it lies, and a grenade bounces off it the same way.',
  'The crates a convoy leaves at its dump lie as they were set down: the squares the battle gave them covered a quarter more ground than they do.'
 ],try:'Take a man, pick up an ammunition crate (E), turn and set it down at an angle (E), then lie down behind one of its corners and look at it from the side with the free camera.'},
 {edition:'7.64.1',title:'The last step',date:'2026-11-18',lines:[
  'Smoke lying close to you over a road or bare ground is no longer drawn in bands. Looking along the ground through the edge of a smoke screen, the smoke near your feet came out in curved stripes, like the contour lines of a map.',
  'The picture adds up the smoke along each line of sight in steps of about half a metre, and the step that reached the ground was counted whole. So a little too much smoke was drawn, by an amount that jumped from one stripe to the next. The last step is now only as long as what is left before the ground.',
  'The smoke itself, and what any man can see through it, are as they were: this is the picture only, and every battle comes out the same.'
 ],try:'Any battle by day with smoke lying near a road: stand at its edge with the free camera, at a man’s height, and look along the ground.'},
 {edition:'7.64',title:'The wind',date:'2026-11-18',lines:[
  'You hear the wind you see. Its rush rises and falls with the gusts going over the grass, not with gusts of its own.',
  'What it moves is heard where it is: the leaves of a wood rustling, pines sighing, bare twigs hissing in winter, long grass swishing. A gust is heard going through a wood.',
  'The men hear through the same wind. In a fresh breeze a man standing hears footsteps at two thirds of the distance he would on a calm day, and at night at a third; down in the grass he hears a little more.'
  ],try:'Any battle on a windy day: turn the sound on and stand at the edge of a wood. The weather card sets the wind.'},
 {edition:'7.63',title:'The roads',date:'2026-11-18',lines:[
  'Roads look used now. Each lane shows the two wheel tracks that traffic has worn smooth, the oil dropped between them, patches of newer tar, and the edge broken back into the verge. The big dark blotches are gone.',
  'A made road is crowned: it rises a few centimetres to its middle and sheds its water to the edges, where the puddles lie after rain. It is level again where it meets another road.',
  'Lines are painted only from the year roads had them: none in 1944, a centre line from the fifties, edge lines from the seventies.',
  'A farm track is two bare ruts with grass growing on the hump between them and at its sides.'
  ],try:'Any skirmish: stand on a verge and look along a road. THE COUNTRY in the play hub (Tree belts) for its tracks.'},
 {edition:'7.62',title:'The meadow',date:'2026-11-18',lines:[
  'Long grass now goes on as far as you can see. A few metres out the eye meets only the top of a meadow, and now it is drawn that way: the meadow runs on to the hedgerows, its tips standing out of it a hundred metres off.',
  'The grass near you is thicker, nearly twice the tufts out to forty metres, and it costs no more to draw than the old grass did.',
  'A man lying in a meadow forty metres off is hidden in the picture just as he is from the men in the battle; a man standing in it is seen from the thighs up.'
  ],try:'THE COUNTRY in the play hub (Hedgerows under GROUND) on a summer date: stand in a field and look across it, then crouch and lie down.'},
 {edition:'7.61',title:'Lie of the land',date:'2026-11-18',lines:[
  'The ground now has the shape that things gave it at a man’s scale. A country road is drained: a grass verge, then a ditch beside it, deeper in wetter country, piped under the junctions. Men go to ground in it under fire.',
  'Water runs downhill. Where a road dips, a cut leads its water off into the field; in hedgerow country each hedge has the ditch its bank was dug from, and the ditches join and let out at the lowest corner.',
  'Ploughed fields have their furrows by the crop and the date: in autumn and winter the lands with an open furrow between them, roots in ridges through the summer.',
  'The straight dips that lay about the map at random angles are gone. Every ditch is where it is for a reason.',
  'Crews read the ground too: a vehicle is stopped where it sits square, not across a ditch, and drives over a ditch nose first rather than backing into it.',
  'When your side wins a fight, the man you have taken stays yours: the battle no longer walks him out to the perimeter with the rest of his section.',
  'On the big maps the ditches and furrows are drawn in full where they are near enough to see, and plain further off, so the big maps keep their speed.'
  ],try:'Any skirmish on the standard town: look along a road. Or THE COUNTRY in the play hub (Tree belts; Hedgerows under GROUND), on an autumn date for the ploughland.'},
 {edition:'7.60',title:'Heavy things',date:'2026-11-18',lines:[
  'Your man can carry a sandbag in each hand. With one on his shoulder, E on a second takes it in his other hand and both hang at his sides; E sets them down one at a time.',
  'Some things are too heavy for one man. E on one (the heavy crate, or any crate too big for him) calls the nearest man who can be spared to its other end. You lift together, he follows as you walk, and E again puts it down together. He goes where the crate pulls him, so walk steadily.',
  'A full 200-litre drum is walked on its rim. E tips it toward you onto its bottom rim, where it almost balances, and as you walk your hands roll it along beside you at a slow walk: no faster than your hands can turn it. E again stands it up.',
  'An engineer whose soil is a way off from his wall (on a road) fills two bags and carries both at once.'
 ],try:'A sandbox: the lab has LOOSE THINGS now. Put a heavy crate and a drum near a squad and a few sandbags by a man, take him (F), look at each and press E.'},
 {edition:'7.59',title:'The far view',date:'2026-11-18',lines:[
  'Very large battlefields can now be drawn. Near the camera everything is drawn in full; further off, a building is drawn as its outer shell in its own colours with its roof pitched as it is, big things like containers, cars and walls as simple blocks, and small things not at all, which at that distance is how they look anyway.',
  'As you move the camera, the ground coming near is filled in, a few squares at a time, nearest first.',
  'A 2.6 km battle that could not be drawn at all (the screen stayed empty) now opens and draws, and a 5 km one too. Smaller battlefields are drawn exactly as before.'
 ],try:'A skirmish on the largest ground: open the whole map, then fly the free camera low over a town and watch it fill in.'},
 {edition:'7.58',title:'Tailgate',date:'2026-11-18',lines:[
  'A load of construction supplies you buy now comes as ten crates strapped on the lorry’s bed, and your stores grow as each crate is carried off to the dump behind it, not all at once as the lorry stops.',
  'The driver gets down and lets the tailgate down. Men near the drop whose section is settled and quiet come to help: they take the crates they can reach from behind the tail, and one climbs into the back, stooped under the canvas, to pass the deeper ones to the tail.',
  'With nobody near, the driver does it alone, in turns: up into the back, down to carry. Either way it takes about two minutes, and the lorry leaves when its bed is empty.',
  'Your own man can take a crate off the bed once the straps are off, and set it down at the dump himself.'
 ],try:'An economy battle: buy CONSTRUCTION SUPPLIES, follow the lorry to its drop with the free camera and watch the tailgate go down and the crates come off.'},
 {edition:'7.57',title:'Room',date:'2026-11-18',lines:[
  'Big ground no longer slows every moment of a battle. A battle used to cost more the more ground it was fought on, because every moment it went through lists as long as the map is big: the same eighty men cost four times as much on a 2.6 km map as on a small one, and six times as much on 5 km. Now they cost about the same anywhere.',
  'The battles on the Pristan airfield (Over the river, Lift after lift, Three trades) run a third quicker, and a 2.6 km battle opens in under two seconds instead of five.',
  'Nothing any man does has changed: the same battles come out the same to the last bit. This is the first piece of the road to much larger maps, for the ships, the landings and the arms together.'
 ],try:'Over the river or Three trades on the airfield, or the largest ground a skirmish offers.'},
 {edition:'7.56',title:'Dig in',date:'2026-11-18',lines:[
  'A section that is holding its ground and has been out of contact for most of a minute now works its engineer’s sandbag wall with him: up to four men fill bags behind it and carry them to their places, while the gunner stays on his gun and the commander keeps watch. Contact, or the section moving on, sends them back to their posts.',
  'Your own wall is worked the same way: mark one, and the men of your section near you come to fill and carry for it while it is quiet.',
  'Filling a sandbag by hand now takes as long as it does: about three minutes a bag in sand and four in good soil, as hand filling goes at about twenty bags an hour a man (it was four times too fast). Frozen ground takes four times longer again. A wall takes a man hours, and a section most of an hour.'
 ],try:'A battle where your side holds its ground with an engineer: watch his section come to his work once the firing stops; or take a man, mark a wall with E, and watch his mates fill for it.'},
 {edition:'7.55',title:'Surf',date:'2026-11-18',lines:[
  'The sea now comes ashore as a sea does. Over the shallows each wave slows and shortens, turns to meet the beach square on and grows as its energy crowds into slower water, until it is too high for the depth and breaks.',
  'A wave breaks where it is about 0.78 of the depth high and runs on as broken white water, so a heavy swell on a shallow beach turns the whole surf zone white. The battle knows where every wave is breaking, and the sea you see is that sea.',
  'Landing craft feel it. A breaker running in under a boat’s quarter swings her stern round, and her coxswain holds her square to the beach with power and helm while her ramp is down. Sometimes he cannot, and she broaches.'
  ],try:'PLAY → LANDINGS → Neptune, 1944: stand at the water’s edge with the free camera and look out over the surf, or follow a boat of the first wave in.'},
 {edition:'7.54',title:'Cloud shape',date:'2026-11-18',lines:[
  'Cloud decks have ragged edges now, at every size, where they were smooth lozenges and slabs. Altocumulus is a field of separate little clouds with sky between; stratocumulus is dark under the middles of its cells and light at their thin rims; altostratus thins away to its breaks instead of standing as a wall.',
  'Cirrus is in the sky: high thin ice cloud, on about a third of days, with streaks of falling ice trailing under it and bent by the wind, its fibres lying the way the wind changes with height. It hides little, except low near the horizon, where a veil of it can hide an aircraft.',
  'The men see by the same cloud you see: through the thin parts of a broken altostratus, an aircraft can now be seen where the old wall hid it.',
  'A distant thunderstorm field stands on the horizon as towers instead of pillars, and the first picture of a battle has its cloud from the start.'
 ],try:'A placed battle at dusk (the atlas, an evening in late summer): press \\ for the free camera and look up and toward the sunset.'},
 {edition:'7.53.1',title:'Crowns',date:'2026-11-18',lines:[
  'A tree’s crown is now lit as a crown of leaves. With the sun across it, one side is bright in groups of leaves, the other dark, with the gradient between. Against a low sun it is a dark shape, with light coming through where it is thin and along its edge.',
  'Light through a leaf is yellow-green. Under a tree, the ground, the grass and the men stand in its shade, as deep as its leaves are thick: an oak’s is deep, a birch’s light.',
  'What you see through a crown is what the men see through it. The crown that hides a man is the crown on the screen, the same shape and as thick, and it stands on its own ground. A spruce is a cone: near its top it hides less than it used to.',
  'Trees carry the leaves of the battle’s date. In early October the woods thin: the branches show, the light gets in, and from a window or a rise men see further through them.'
 ],try:'A battle by day or at dusk: press \\ for the free camera and look at a tree with the sun across it, then toward the sun. Try a battle in October.'},
 {edition:'7.53',title:'One light',date:'2026-11-18',lines:[
  'Seen through a man’s eyes or the free camera, the battle is now lit by the sun and the sky as the air makes them. The sun stands where the place and the hour put it, and the cloud, the shadows and the sky’s glow all come from it.',
  'The sky is no longer one colour. By day it is blue overhead and paler low down; at dusk it is orange low in the west, cream above that, then pale blue and slate. A low sun through hazy air is a dim red ball, and the evening’s light is the sky’s.',
  'Everything is lit by the same light: men, vehicles, grass, smoke and cloud. With the sun behind you a section is in full colour; against the sun the men are dark figures. A cloud still catches the sun after the ground under it has lost it.',
  'A flare’s glow is small and orange at dusk, as an eye sees it, and its smoke is lit by the flare itself: bright near the flame, grey further back. A flare behind a tree throws no glow.',
  'The night is not changed yet. If the new light is too much for your graphics card, REAL LIGHT among the view tools (or L in the free camera) gives the old light back; the choice is kept.'
 ],try:'A battle by day or at dusk: press \\ for the free camera and look toward the sun, then away from it. Press L to compare with the old light.'},
 {edition:'7.52',title:'Boats away',date:'2026-11-18',lines:[
  'A landing’s craft are now boats of the battle. Each assault boat and tank landing craft is a hull on the sea, floated by her own lines, pushed by her own screw and steered by her coxswain, where they used to slide along their lanes at a fixed speed.',
  'Her coxswain runs her in at full throttle, slows her for the beach and drives her onto the sand where her own keel takes the ground: over a sandbar if she clears it, on it if she does not. Her men go off over the ramp where her bow is.',
  'Emptied, she backs off at full astern and turns for the sea. Driven too hard up the sand she can stick there; holed, her open well fills, and once her sides go under she swamps and sinks.'
  ],try:'PLAY → LANDINGS → Neptune, 1944: follow a boat of the first wave in with the free camera and watch her pitch in the swell, ground, drop her ramp and back off again.'},
 {edition:'7.51',title:'Ship to shore',date:'2026-11-18',lines:[
  'A landing’s bombardment is now fired by real destroyers lying 1.8 km off the beach: their own guns and shells, ranged by their own gunnery officers, where the landing used to roll dice.',
  'Their shells meet what is in the way. One bursting on a pillbox’s concrete pins the crew inside but seldom kills them, and a gun pit behind a dune crest is out of reach of such flat fire.',
  'They hold their fire where their short shells would come down among our own men, worked out on the ground itself, so they still fire over men on the beach at a position up a bluff, and fire closer than that when our men in front of a position are pinned.'
  ],try:'PLAY → LANDINGS → Neptune, 1944: the destroyers lie on the horizon off the beach; watch the dunes and the bluffs as their shells come in.'},
 {edition:'7.50',title:'Broadside',date:'2026-11-18',lines:[
  'A warship’s guns now show what they do. Each barrel slams back in its cradle as it fires, 1.2 m in a quarter of a second for a battleship’s, and is run out again over the next second and a half.',
  'Her shells can be seen leaving, a dark streak each, and the blast throws the sea up as spray ahead of her muzzles, as far out as it still reaches the water.',
  'Her GUNS line gives each salvo’s power: a battleship’s shell leaves with some 340 megajoules, her broadside with three gigajoules, and each gun kicks her with 1.3 meganewton-seconds.'
  ],try:'PLAY → AT SEA → Open water: choose A gunnery action, pick the battleship in the helm panel, and fly the free camera close to her forward turrets before she fires.'},
 {edition:'7.49',title:'Recovery',date:'2026-11-18',lines:[
  'A carrier’s jets now come back aboard. Called down from her circle one by one, they fly her pattern, roll out behind her and come down the glide path into her deck.',
  'Her hook takes one of four wires, and the arresting engine under it stops her in about 85 m: the engine is set for her weight, so she stops as gently at 45 m/s as at 65. Miss them all and she goes round again.',
  'Her landing signal officer stands on the edge of her angled deck and talks each jet down: power, you’re high, line-up. He waves her off if the deck is foul or the stern is rising to meet her.'
  ],try:'PLAY → AT SEA → Open water: choose A carrier, pick her in the helm panel, LAUNCH two or three jets, wait for them to reach her circle, then press RECOVER and watch her deck from astern.'},
 {edition:'7.48',title:'On deck',date:'2026-11-18',lines:[
  'A carrier now carries her jets: they stand on her flight deck and go with her as she steams and rolls, their weight on her.',
  'Her catapults throw them off her bow. Her catapult officer sets each shot for the jet’s weight and the wind over her deck, which is her own speed and the wind she steams into: nobody types it in.',
  'Every jet in the battle now flies in the battle’s wind: a headwind shortens a take-off, and a pilot crossing the wind heads into it to hold his track.',
  'In a flat calm a warship’s shells now splash on the sea and stand their columns for her spotter. They had gone on down to the seabed and burst there unseen.'
  ],try:'PLAY → AT SEA → Open water: choose A carrier under SHIPS, pick her in the helm panel, fly the free camera to her deck and press LAUNCH.'},
 {edition:'7.47.1',title:'One eye',date:'2026-11-17',lines:[
  'A man now sees everything from the same eye. Lying down, that is his head, half a metre ahead of him, whether he is spotting an enemy, a helicopter, a mast on the skyline, a lamp to shoot out, a grenade going off or a crate on the ground.',
  'Before, eighteen different parts of the game each worked out his eye for themselves, at slightly different heights, and most of them put a lying man\'s eye at his middle.',
  'Where a section leader weighs a spot to lie in, he now judges it from where his head would be, facing the threat. In the wheat in June, a kneeling sniper\'s eye is level with the ears, so the hedge corner now sees most of the field and he takes it.'
 ],try:'Any battle on rolling ground: lie a section down facing up a slope and watch what they report seeing. Or the wheat mission in early June.'},
 {edition:'7.47',title:'Quick',date:'2026-11-17',lines:[
  'A second fire plan to try beside the one you know: FIRE PLAN in the battle setup (03 / CONDITIONS), Classic or Quick (test). It is kept for every battle until you change it, and OFFICER VIEW switches it in a running battle, so you can feel the same fight both ways.',
  'On the Quick plan a man aims as long as his mark asks: a chest four metres off is a quick swing, a man four hundred metres off a slow, careful one. He swings onto a target as he turns, instead of turning and then aiming.',
  'He fires the quick pairs and bursts he chose (on the Classic plan every rifle round waited the gun’s full pause), is not held back at the start of a battle, shoots one or two men he can see rather than reaching for a grenade, puts the radio down for an enemy close by, and answers the nearest armed man first.',
  'Measured inside a house: infantry act on an enemy within ten metres in about half a second where they took nearly two; SWAT in half a second where they took one.'
 ],try:'Set FIRE PLAN to Quick (test), then PLAY → The Stronghold, or EVACUATE THE TOWN; open OFFICER VIEW to switch the plan mid-fight and compare.'},
 {edition:'7.46',title:'Holed',date:'2026-11-17',lines:[
  'A ship’s holes now let the sea in. Each is a hole in one of her compartments, and the water comes through it faster the deeper it is under the sea outside, more slowly as the water inside rises to meet it.',
  'The water inside lies level as she rolls and runs to her low side, so a flooded ship lists, trims, sinks lower and loses her steadiness as a real one does. Her bulkheads keep it where it came in until it comes over her deck.',
  'Her damage control men plug the holes they can reach, her pumps work, and a warship floods her other side on purpose to bring herself upright. When she is lost her captain orders ABANDON SHIP, and her men go over the side into the water. She capsizes or sinks by her own shape and weight.'
  ],try:'PLAY → AT SEA → Open water: choose any ships, pick one in the helm panel and press A CHARGE ON HER SIDE; the FLOODING line shows the water, her list and her men’s work. Press it again for more holes.'},
 {edition:'7.45',title:'Big guns',date:'2026-11-17',lines:[
  'A battleship’s and a destroyer’s guns now fight. Each turret is laid by its own men, trainer and layer, on a deck that rolls and pitches under them: the guns are driven after the order as she moves, and fired as they come on.',
  'Her director finds the enemy: a rangetaker reads the range (less exactly the further off she is), a plot works out her course and speed from his readings, and the shells are flown through the air as it is believed to be. Her gunnery officer watches each salvo fall, over or short, and brackets the range until she is straddled.',
  'What a shell strikes is paid by her armour: the belt, the deck, the turrets and the tower hold or are pierced by the shell’s weight, speed and angle. A shell that bursts inside a turret puts it out of action, and men in the open are hurt where they stand. A ship under fire turns toward the last salvo, so the next falls elsewhere.'
  ],try:'PLAY → AT SEA → Open water: choose A gunnery action under SHIPS. Pick a battleship and press THE FALL OF SHOT to watch her salvos come down about the enemy; HOLD FIRE stops her guns.'},
 {edition:'7.44',title:'Tankers aloft',date:'2026-11-17',lines:[
  'A rescue H-60 takes fuel from a tanker’s hose at dusk, two kilometres up over the cumulus. The hose hangs and sways by its own weight and the air on it; the basket rides the tanker’s wake and the gusts and is pushed away by the helicopter’s own bow wave; the probe seats only if it closes gently and straight.',
  'A good pilot plugs in at the first try; a poor one chases the basket, comes in too fast and bounces off, or puts it in the blades. Watch, or press P and fly the probe in yourself.',
  'THE WORLD has air cargo: a four-engined transport flies pallets with their papers between the coasts’ fields and the Vir, through the sky’s own winds at its level, its fuel worked out for the trip. A field below its weather minimum makes it wait or divert; a hot afternoon at a short field cuts its load.',
  'Helicopters that cannot reach on their own fuel are planned like real ones: a fuel stop, or a tanker if that pays, and only when the two can fly together, the air is smooth and there is clear air between the clouds. Each flight’s card says what was chosen and why.',
  'Transport helicopters now stand on wheels, as their real types do.'
 ],try:'PLAY → IN THE AIR → On the hose (P to fly, V for the views, K the hose’s tension); THE WORLD → click an aircraft for its card.'},
 {edition:'7.43.7',title:'At his knees',date:'2026-11-17',lines:[
  'A fix to Fill and lay: the sandbag your man has just filled lies at his knees, lower than he can look while kneeling, so E filled another bag instead of taking that one.',
  'Now E takes the thing you look at, or, looking at the ground, the one he could lift that lies ahead of him nearest where you look: the bag at his knees, a crate at his feet.'
 ],try:'Fill a sandbag (E on the ground near your wall), then press E again without moving: he takes it up.'},
 {edition:'7.43.6',title:'Fill and lay',date:'2026-11-17',lines:[
  'Build your own sandbag wall. With a man under your hand, look at the ground a step or two ahead and press E: the engineers’ wall is marked there, across your look, from the section’s stores (12 of them for a 3 m wall of 100 bags).',
  'Look at the ground near the wall and press E: he kneels and fills a sandbag, about 46 seconds in good soil, faster in sand, slower in gravel, far slower frozen, and not at all on a road. A step away stops him.',
  'Take the full bag with E, look at the wall and press E: he lays it in its place, the free one nearest your look that the bags under it can hold. A green box over your view shows where it will go, and the wall’s plan is drawn on the ground.',
  'He works at the engineers’ own pace, about ten bags in ten minutes, and his wall goes up where he looks. You can help an engineer at his wall the same way.',
  'A bag laid into a wall, by anyone, is now let down into its place from above and no longer knocks out the bags already laid beside it.'
 ],try:'A sandbox by day: look through a man’s eyes and take him (F), look at the ground two metres ahead and press E; then kneel beside it and fill, take and lay.'},
 {edition:'7.43.5',title:'Flares',date:'2026-11-17',lines:[
  'An aircraft\'s flares are lights now. Each burns as bright as the heat a missile sees in it says it must, in the orange-white of a magnesium flame: at night a salvo lights the aircraft, its smoke and the ground under it.',
  'Every flare leaves its smoke in the sky: a white rope where it fell, carried off by the wind at its height and widened by the air until it is a haze and gone, two or three minutes after.',
  'A flare looks as bright as it is: a white-hot point with a short flame streaming behind it, and glare round it that is small by day and a soft ball of light at night.',
  'Parachute candles hang at their real height when you look through a camera (they were drawn at a fifth of it), drift with the wind up there, and burn under a column of their own smoke.'
 ],try:'At night: a river landing (helicopters under the guard\'s missiles) or a battle with air support; watch a pass from the free camera (\\). For candles, any night battle: section leaders carry them.'},
 {edition:'7.43.4',title:'Lying low',date:'2026-11-17',lines:[
  'A man lying down now lies on the ground under him. On a bank, a street\'s edge or in snow, his face, his rifle and his boots used to sink into the ground, so in the snow he looked as if he had no face.',
  'He also looks from his head. His head is about half a metre ahead of where he lies, and his eye is over the ground there: facing up a bank he can see over its crest, and lying in a fold he sees less.',
  'The head you see drawn is the head the battle looks from, and the grass, the trees, the corn and smoke all judge his line from there.'
 ],try:'Any battle on rolling ground or in snow: put a section down (prone) on a slope and fly the free camera (\\) down to them.'},
 {edition:'7.43.3',title:'Under the bonnet',date:'2026-11-17',lines:[
  'Click LIVE at the top (or the FPS in the bottom strip, or press F8) for a card of what the machine is doing: frames a second, the slowest frame in a hundred, and each frame split into the battle, the drawing and the browser.',
  'It says how fast the battle is really running against the speed you asked for, and why when it is slower: this machine cannot step it faster, or the browser is giving the page few frames.',
  'ADVANCED (Shift+click, Shift+F8) adds a graph of the last four seconds of frames, where each step\'s time goes by hook and by engine system, every list the battle holds, the sight and sound workers, audio, the graphics card, memory and the browser\'s long tasks.',
  'COPY puts every number on the card on the clipboard as text, for a report. The card times nothing while it is shut, and with it open or shut every battle is the same.'
 ],try:'Any battle: press PLAY, then click LIVE; Shift+click it for the advanced card.'},
 {edition:'7.43.2',title:'Take hold',date:'2026-11-17',lines:[
  'Your own hands on things. With a man under your hand, look at a crate, an ammunition box, a can or a sandbag within his reach and press E: he slings his rifle, bends or kneels, and lifts it, slower the heavier it is, and its weight is his to carry.',
  'With it in his hands, E puts it down where you look: on the ground, on top of another crate, or at the foot of a wall. He sets it down flush, as a man sets down a box.',
  'G throws it where you look, as hard as his arms allow and no harder: a crate or a sandbag goes about two and a half metres, a full jerrycan a metre and a half, and asked for more it falls short. It strays as his grenades do.',
  'A click lets it fall and brings his rifle up off its sling; lying down lets it fall too. Give him back to his section with it in his hands and he puts it down himself.',
  'Things put down on a slope now lie with the slope, not level, so a crate set on another no longer jumps off it; and a thrown thing leaves a man’s hands in front of him, not from inside his chest.'
 ],try:'A sandbox by day: drop a few crates and sandbags from the lab, look through a man’s eyes and take him (F), walk him up to one, look at it and press E; then look where it goes and press E, or G.'},
 {edition:'7.43.1',title:'On the scope',date:'2026-11-17',lines:[
  'The airfield has a working radar. The tower’s radar screens now show what its surveillance radar saw on its last turn, with callsigns from the aircraft’s transponders, not where every aircraft truly is. A jet low behind a ridge, or one flying square across the beam over land, can drop off the scope for a turn or two.',
  'The radar looks through the day’s own air and weather. In a placed battle the beam bends by that day’s air. Rain shows on the scopes in shades of blue, and heavy rain can hide an aircraft, far more from the precision approach radar than from the surveillance radar.',
  'Flocks of birds make blips, and sometimes tracks, a few kilometres out. Close to the field the set turns its gain down, so most of what moves on the ground drops off. An aircraft in an emergency squawks 7700: its tag flashes EMERG on the scopes, and its strip says so.',
  'The surveillance aerial turns on its tower as the set does, and the precision radar’s aerial sweeps its sector. A jet that crashes makes a fireball. Flares and fuel fires now show in battles with jets and no helicopter, and the A-10’s gun is drawn on its real side.'
 ],try:'HEADQUARTERS → THE TOWER → AUTO and FORCES; bring the map to the tower, south-east of the apron, for the turning aerial; then YOU, up the stair to the cab, look at the radar screen and press E. The approach room at the tower’s foot has the approach radar, the precision radar and the track list. A jet coming home in trouble shows EMERG there. For the weather, the base on a day of rain.'},
 {edition:'7.43',title:'The fleet',date:'2026-11-17',lines:[
  'Two more ships of war: a fleet carrier of 250 m, her long flight deck eleven metres over her hangar deck and her island to starboard, and an attack transport with her landing craft hanging in davits down both sides. Each floats, rolls and steers from her own lines, as the others do.',
  'Every ship now has her watch aboard, and they are the battle’s own soldiers with names and faces: her master or captain, the officer of the watch and the helmsman on her bridge, her lookouts, a carrier’s men on her flight deck. They stand at their stations and sway as she rolls.',
  'The wheel is a man’s. If her helmsman is killed, the wheel stays where he left it until the next man gets to it, about fifteen seconds, and then he steers her.'
  ],try:'PLAY → AT SEA → Open water: choose A carrier or Transports under SHIPS, then fly in close with the free camera to see her watch.'},
 {edition:'7.42',title:'Afloat',date:'2026-11-17',lines:[
  'A ship is yours to handle. Watch her from her bridge wing, looking over her bow as she rolls and pitches, or from astern; or take the helm: A and D put the wheel over, X brings it amidships, W and S ring the telegraph from full astern to flank, F hands her back to her helmsman.',
  'Her engine room answers the telegraph at the rate her engine takes up load, running down through stop before it goes astern. Rung full astern at full speed, a laden freighter takes about seven minutes and twelve of her lengths to stop, as real ships do.',
  'The wind now pushes on her side and heels her away from it, and the short waves her bow throws back push her with the sea: a ship lying stopped drifts with the wind and the sea.',
  'A man in the sea rides the waves: as each crest passes he rises on it and falls back, head and shoulders in the water.'
  ],try:'PLAY → AT SEA → Open water with a freighter or a convoy: the panel at the bottom has FROM THE BRIDGE, ASTERN and TAKE THE HELM.'},
 {edition:'7.41.1',title:'The clouds’ look',date:'2026-11-17',lines:[
  'Cumulus look like cumulus from every side: the shaded folds are soft grey, lit by light diffusing through the cloud and by the sky, not charcoal holes. Seen from above, a field of them is white with grey hollows.',
  'Dusk is dusk: the undersides of a deck go grey-blue to dark, and only the edges and bases facing the low sun glow orange. A tower stands in its neighbour’s shadow when the sun is low.',
  'The stripes on far clouds and the specks on tops are gone, and the clouds cost less to draw. In IN THE AIR, smoke rises into a deck and a fire glows through it.'
 ],try:'A placed battle by day, looking up and from a flown aircraft; the same at dusk; PLAY → IN THE AIR → Down over their line.'},
 {edition:'7.41',title:'The sky wave',date:'2026-11-17',lines:[
  'Radio is now a link between two sets through whatever lies between them. A ridge, a town’s walls and a wood cost a signal what they really cost it, so a man lying prone behind a crest may lose his section’s personal radio while his commander’s VHF set still gets through. In towns the old rule was far too harsh: orders that used to need a runner now go by radio.',
  'Drones are flown by radio too. A jammer takes a drone when its signal at the drone beats the operator’s, so a vehicle’s jammer reaches farther than before, and a crew flying close to its drone is hard to jam.',
  'High up, the world has an ionosphere: higher by day, lower at night, swollen and torn by the sun’s flares and storms. HF radio bends off it to reach hundreds and thousands of kilometres, skips over the near side, and fades out on the sunlit half of the world when a flare goes off.',
  'Ships keep a radio watch and report to their coast stations every six hours. A ship’s card says when she was last heard and why a report was lost; a good radio officer picks the right frequency for the hour, a poor one stays on the day frequency at night.'
 ],try:'THE WORLD → Radio (pick a station and a frequency, or Auto; click a place for its path and the day hour by hour); click a ship for her radio; a battle in a town or across a ridge.'},
 {edition:'7.40.3',title:'Vehicles too',date:'2026-11-17',lines:[
  'Battles with vehicles run faster. What 7.40.2 did for soldiers is now done for vehicles: each tank and carrier is made with every fact the battle will come to keep about it, so the browser reads them all the same quick way.',
  'In the 480 m battle with armour the step is about 8 per cent quicker; a man’s look runs over men, vehicles and the infected at once, so it gained wherever vehicles were in the battle.',
  'A man who notices things a little later on one side than the other no longer copies everything he has ever noticed each time he looks round: a little quicker again late in a big battle. Every battle is the same to the last shot.'
 ],try:'PLAY → any battle with armour on both sides, at 4×: the LIVE figure beside the clock.'},
 {edition:'7.40.2',title:'One layout',date:'2026-11-17',lines:[
  'Big battles run much faster: late in the evacuation of an overrun town at 120 men, the battle’s step takes about half the time it did.',
  'Nothing in the battle changed to do it. The browser keeps a hidden layout for every soldier, a list of where each of his four hundred and fifty facts is kept, and reads a man quickly only when the men it meets share one.',
  'Since 7.3 the game had been giving men new facts as they fought, each man in his own order (his effort, his rifle’s fit, his muzzle’s flash, his radio’s word, his cries), so the men of a battle split into dozens of layouts and every read of one went the slow way. Every such fact is now given to every man when he is made, and the same for the infected and the records of who each one is.',
  'Every battle is the same to the last shot; it is only quicker to compute.'
 ],try:'PLAY → AMONG THE INFECTED → Evacuate the town, 120 men, Overrun, WATCH, at 4×: the LIVE figure beside the clock, late on; any big battle.'},
 {edition:'7.40.1',title:'Hands full',date:'2026-11-17',lines:[
  'A fix to Heave: while a man was carrying something between movements (a crate in his arms, a sack on his shoulder), the picture of his hands went wrong every frame and the game slowed to a crawl. Now his hands stay on what he carries and the battle draws smoothly.'
 ],try:'Watch an engineer lay sandbags, or a man carry a crate.'},
 {edition:'7.40',title:'Heave',date:'2026-11-17',lines:[
  'Loose things are real objects now: crates, ammunition boxes, jerrycans, sandbags, drums, cartons, chairs, tables, and the rifles and magazines men let fall. They drop, tip, tumble, slide and come to rest by their own weight and grip, and a crate in the open is cover a man can lie behind.',
  'A lorry’s load rides in its bed. Pallets lashed down stay put; loose cartons and cans slide forward on a hard stop, a can standing across falls over when the lorry pulls off, and what is stacked above the sides can go over them.',
  'Men pick things up, carry them and put them down. A crate is slow to lift and heavy in the arms: he walks slower with it and cannot fire while he holds it. Under fire he drops it. Men can throw things too: a sack a couple of metres, a light box further.',
  'A sliding crate or a falling rifle hurts whoever it hits, where it hits him, by how hard. A blow at the knees can put him down.',
  'Sandbag works are built a bag at a time. The engineer fills each bag from the ground behind the wall, carries it on his shoulder and lays it in its course, and the wall gives cover as it rises.',
  'One man lays about a bag a minute in good soil, so a full wall takes most of an hour and a half; slower in gravel, and not at all on a road unless there is soil nearby. Filled bags lying near the wall are carried instead.',
  'A blast or a tank can now scatter a sandbag wall bag by bag, and knock crates, beds and tables about.'
 ],try:'PLAY → THE PROVING GROUND → A fleet at work (the rations lorry on the bends); any battle with engineers digging in; drop a crate from the lab and watch it land.'},
 {edition:'7.39',title:'Open water',date:'2026-11-17',lines:[
  'The sea is now the battle’s own sea. Its waves are raised by the wind: how strong it blows, over how much open water and for how long, with a long swell from a storm far off when there is one. Each wave runs at the speed its length gives it, the long swells outrunning the chop, and the water goes round as each passes, so crests are sharper than troughs and white where they break.',
  'What you see is what the battle has: the sea is drawn from the same waves every hull rides, on the battle’s own clock, out to the horizon. A paused battle’s sea stands still.',
  'The swimming tanks, tractors and amphibians now pitch and heave in it. A beach landing’s rough sea is a real two-metre sea running in, short and steep, and a gun on a hull afloat is thrown off its aim by how that hull is really moving.',
  'The first ships: a freighter, a tanker, a ro-ro, a battleship and a destroyer, each built from her lines. Her draught, her stiffness in roll and how far she can heel come from her shape and her weights; she heaves, pitches and rolls on the waves, slows into a head sea, rolls in a beam sea, and turns on her rudder.'
  ],try:'PLAY → AT SEA → Open water: pick the wind, how long it has blown, a swell and some ships, then fly about with the free camera (W A S D, the mouse, Q E).'},
 {edition:'7.38.1',title:'Those that count',date:'2026-11-17',lines:[
  'Big fights against the infected run faster late on. Each time a man weighed his fire against them, he looked over every infected within sixty metres, hundreds of them once a town is overrun, only to set aside all but the few that could matter to him.',
  'Now he looks only at those: the ones he has made out, the one he is firing at, and any close enough to feel without seeing. His count of the armed mates beside him is quicker too.',
  'Nothing he decides has changed: every plan is the one the old way made, and every battle is the same to the last shot. Four to five minutes into the evacuation at 120 men, the battle’s step takes about a seventh less time.'
 ],try:'PLAY → AMONG THE INFECTED → Evacuate the town, 120 men, Overrun, WATCH, at 4×: the LIVE figure beside the clock, late on.'},
 {edition:'7.38',title:'The air aloft',date:'2026-11-17',lines:[
  'The world has an atmosphere: wind at every height from what drives it (the trade winds, the westerlies and the jets, sea and land breezes, winds down the mountains, waves over the ridges), and cloud at its true heights from what makes it: cumulus over warm land by day, a front’s deck sloping up ahead of a low, fog in the hollows at dawn.',
  'The clouds you see are the clouds your men see. A cumulus is drawn as a cloud, with a flat base and billowing tops, lit by the sun and the dusk, and its shadow crosses the ground. A man under a deck does not see the jet above it, and a gunship does not see him through it. If your graphics card struggles, CLOUDS ALOFT in the battle’s setup turns the drawing off; the men still see the cloud.',
  'Everything that flies flies through the same air: shells, bullets, bombs, helicopters and jets. Thin air carries a shell farther and starves a rotor; a hot, high airfield needs a longer run.',
  'Aircraft are heard as the air carries them: late, and from where they were. A jet low overhead screams; the same jet eight kilometres off is a rumble with its whine taken by the air. Sound carries downwind and under a still night’s inversion, and dies upwind.'
 ],try:'THE WORLD → the AIR layer (click a place for its sounding); a placed battle by day, looking up; PLAY → IN THE AIR → Down over their line.'},
 {edition:'7.37.25',title:'Hot metal',date:'2026-11-17',lines:[
  'A jet over the battle can now be hit and lost. It is made of the parts that matter: the pilot in his seat and the armour round him, the engines, the fuel tanks, the hydraulics, the control runs, the wing’s spars, the gun’s drum and the bombs. A round or a fragment strikes what lies on its line, in order, and pays for each.',
  'Each hit does what that part does. A holed tank leaks, faster when he pulls g, unless its liner seals a small hole; an engine loses thrust or burns; the hydraulics drain; a cut wing folds under a pull it used to hold. The A-10’s titanium tub stops rifle rounds that would kill an F-16’s pilot.',
  'A hit pilot breaks off for home if his jet will still fly. One that cannot be flown is lost: he ejects in his own seat and comes down a man of the battle, and the jet flies on by itself until it hits the ground, where its fuel burns.',
  'Men on the ground now shoot at a low jet, leading it by their own judgement. Most lead a jet at 180 m/s badly, so hits are rare.',
  'A jet is hot where its engines are, by its throttle: the A-10 hides its engines from below and the side, the Su-25 does not. Jets drop flares as they pull off a target. The A-10 and the F/A-18 carry missile warners, and a pilot who sees a launch, or hears his wingman call it, breaks hard.',
  'A man with a heat-seeking launcher now takes on jets as well as helicopters. Its warhead bursts beside the jet and sprays it with fragments.'
 ],try:'PLAY → SET IT UP: under CONDITIONS put Fire support on Full (or Air), call TALON on their men and watch the sight window; their ROOK comes over ours too. Listen on the air net for MAYDAY and MISSILE WARNING.'},
 {edition:'7.37.24',title:'Faces in the crowd',date:'2026-11-16',lines:[
  'Battles with the infected run faster again. Each time a man looks round, the game asks whether he can see each infected he has picked out: in an overrun town nearly all of them. Those questions are now asked together at the end of the step before, as they have been for men since Cores 5.4.',
  'In the browser they are answered on the computer’s other cores while the picture is drawn.',
  'A man whose look is told an infected is behind a wall passes over it at once, without working out the light on it or where his eye is turned.',
  'What a man sees of the infected is now a thirtieth of a second old, as what he sees of men has always been. Battles with the infected therefore go a little differently from the same seed before; every other battle is the same.'
 ],try:'PLAY → AMONG THE INFECTED → Evacuate the town, 120 men, Overrun, WATCH, at 4×: the LIVE figure beside the clock.'},
 {edition:'7.37.23',title:'Articulated',date:'2026-11-16',lines:[
  'Eighteen-wheelers: tractor units drawing semi-trailers, a flatbed, a box van, a 32,000-litre fuel tanker and a low-bed for plant. The trailer is coupled on a fifth wheel and swings on its kingpin; round a bend its wheels cut inside the tractor\'s, as a real one\'s do.',
  'The trailer\'s brakes come on with the tractor\'s; its weight and its own tipping limit are the driver\'s to reckon with, so a full tanker is taken slowest round a bend. He never backs a trailer.',
  'A lorry that lifts a wheel on rough ground no longer spins it uselessly into top gear: the driver puts the diff locks in and holds a low gear, where the lorry has locks.',
  'On the proving ground, a fleet of artics on their own, or a road at work with artics and rigid lorries together. FOLLOW one: the camera rides behind the whole rig.'
 ],try:'PLAY → ON THE ROAD → The proving ground: Articulated lorries.'},
 {edition:'7.37.22',title:'Alive aboard',date:'2026-11-16',lines:[
  'The men in and on vehicles look about now. Drivers watch the road and look into their turns and at their mirrors; commanders watch the way their vehicle expects the enemy and around it; gunners look along their guns; men in the back look out over their side, at each other, out of the back of a lorry. A hit on the hull or a contact turns every head.',
  'Riders check their rifles: the rifle in to the chest, the charging handle drawn back to see the round in the chamber, the magazine pushed and tugged, all by hand and with their eyes on it. Nervous men do it more often, everyone does it when a contact is called, and anyone does it after a hard jolt.',
  'A rifle held on a rough ride moves on the man’s arms: it rides the bumps with him. And a man under a roof too low for him bows his head to fit.'
 ],try:'SANDBOX: put down a 3-tonner with a section aboard, a Jackal and a tank, and watch their heads with the free camera (\\); drive the lorry over rough ground and look in through the back.'},
 {edition:'7.37.21',title:'Clear sight',date:'2026-11-16',lines:[
  'Big battles run faster. Every time a man looks round, the game asks whether anything solid stands between his eye and each man he might see. It had a quick way to answer that, and since Over the river (7.4) the quick way had been switched off in every battle by the helicopters, dogs and river boats added after it, even in battles with none of them. It is back on.',
  'Nothing in a battle changes: the same seed fights the same battle, to the last round. It is only fought sooner. In the evacuation of an overrun town with 120 men a step of the battle costs about 28 ms where it cost 39, and looking round went from nearly half of all the battle’s work to a third.',
  'A line of sight that passes near a helicopter still goes the slow way round, as it must: the aircraft’s parts can hide a man.'
 ],try:'PLAY → AMONG THE INFECTED → Evacuate the town, 120 men, Overrun, WATCH. Set the speed to 4× and watch the LIVE figure beside the clock: that is how fast the battle can go.'},
 {edition:'7.37.20',title:'On the grade',date:'2026-11-16',lines:[
  'A lorry stuck on a snowy hill is no longer backed down it. A driver whose wheels cannot climb holds his lorry where the grade beats it, on the brakes, and tries again; before, he rocked it out as if it were in a bog, put it in reverse with his foot still down, and slid it off the road.',
  'On ice and packed snow a driver no longer floors it from a standstill: that only spun the wheels and made the gearbox change up.',
  'Lorries\' brakes are laid out for a lorry\'s stop, not a car\'s: a long lorry\'s front axle no longer locks at a light touch, and a driver no longer eases off the whole pedal because one wheel lifted off the ground locked.',
  'On the proving ground each lorry keeps its own lane by its width, its outer wheels inside the edge of the narrow pass. The low-loader with its excavator no longer runs off the road before the fourth hairpin.',
  'The field transport\'s canvas is taller, so the men on its benches sit upright under it.'
 ],try:'PLAY → ON THE ROAD → The proving ground: All laden, Snow, and watch the bowser on the pass. Or the mixed fleet on a dry day, and the low-loader at the hairpins.'},
 {edition:'7.37.19',title:'On the rail',date:'2026-11-16',lines:[
  'Every man\u2019s rifle now carries its own sight and kit: iron sights, a red dot or a holographic ring, a four-power prism, a telescope, a flip-up magnifier, a light, an infrared laser, a grip, a bipod. Only what a weapon has a mount for goes on it: no ACOG on an AK, a PSO-1 on any side rail, a magnifier only behind a red dot.',
  'Armies issue by their means and their leaders. The Compact puts a prism, a light and a laser on nearly every rifle. Zarechye leaves most on iron sights. The Fifth\u2019s veterans choose their own. The Whistle carries whatever the war left, mostly iron, a few hunting scopes. The Establishment issues the median and nobody chooses.',
  'Within the room his army gives him a man carries what suits him: a man who fights close in leans to a red dot, a man who fights at range to more power. A steadier man keeps his issue more often, and each man keeps his own habits from battle to battle.',
  'The battle reads it. A man lying still with a magnified sight makes out an enemy through it far sooner (an ACOG at 400 m in under half the time of iron sights), but only in its narrow field and never on the move. At night, goggles cannot sit behind a day scope: a man aims by his laser, or a red dot, or badly. A bipod is the weapon\u2019s, so an SVD has none.',
  'In first person you see exactly what your man carries. The wheel only turns a zoom within its range, 2 swings a magnifier in and out if he has one, and nothing else can be put up.'
 ],try:'PLAY \u2192 a battle as the Whistle or the Fifth: F on a rifleman or a marksman, right mouse for the sights. Then the same as the Compact.'},
 {edition:'7.37.18',title:'On the benches',date:'2026-11-16',lines:[
  'Men riding in the back of a 3-tonner now sit on its troop seats, six down each side, facing each other across the floor, rifles between their knees. Before, the lorry carried them but they were nowhere to be seen, and the battle held them under its floor.',
  'They ride where they sit: over rough ground they brace and grip the bench, and if the lorry rolls over they can be thrown out of the back.',
  'A man on a higher seat now sits as one does: his knees bent and his feet on the floor, whatever the seat’s height.'
 ],try:'SANDBOX: put down a 3-tonner, load a section into it and look in through the back of the tilt with the free camera (\\); then drive it over rough ground.'},
 {edition:'7.37.17',title:'The proving ground',date:'2026-11-16',lines:[
  'A place to watch the battle\'s lorries at work: one loop of 7.8 km through a highway at 80 km/h, a town\'s square corners on setts, a rolling country road, a gravel pass over a ridge in hairpins and a rutted dirt track.',
  'Every lorry is driven by the battle\'s own driver, the one every convoy in a fight has: he keeps his lane and each road\'s limit, slows in time for the next, and keeps his distance from the lorry ahead, stopping short when it stops. A slow, heavy load on the pass makes a queue behind it.',
  'Laden or empty, the loads are their weight where they sit and you see them: crates on a 3-tonner\'s floor, a sheeted excavator chained to the low-loader. A tall load is taken slower round a bend: every driver now keeps his share of what keeps a vehicle on its wheels, in every battle.',
  'Every driver now brakes sooner going downhill, in every battle: gravity takes back part of what his brakes give, and he plans for it. Before, a full bowser came down the pass too fast for a hairpin and rolled off the edge.',
  'Choose the fleet (a mixed one at work, all laden, or one lorry with four drivers from untrained to elite), the day (dry, rain, snow, or as the atlas has it) and the hour. FOLLOW a lorry, or TAKE THE WHEEL.',
  'The circuit\'s Dry and Rain now give the day you chose; before, the atlas could make it a December day under snow.'
 ],try:'PLAY → ON THE ROAD → The proving ground.'},
 {edition:'7.37.16',title:'Aboard: the crews',date:'2026-11-16',lines:[
  'A machine gun fired from a moving vehicle is now as hard to aim as it is: the gunner corrects for what he saw a moment ago, so the rounds go off by how far the gun has swung in that time. Standing still makes no difference; on a road a little; over rough ground several degrees.',
  'Every crewman and passenger is a soldier now. Tank and armoured-vehicle crews wear what their army issues them: coveralls, a crewman’s helmet with earphones, the padded tank helmet, and in 1944 and the Cold War their own. The padded helmet stops nothing.',
  'A man hit inside a vehicle bleeds from a real wound. He dresses it himself if he can, a mate does it for him out of a fight, and with nobody free to help he can bleed out in his seat.',
  'The men who climb out of a knocked-out vehicle are the same men, wounds and all. The dead stay inside.',
  'You can see the men in a Mule’s cab through its glass. A seated gunner turns at the waist, not his whole body, and in first person your view rides with your head.'
 ],try:'SANDBOX: put down a Mule and a tank of each side and look at the crews; drive a Mule over rough ground and watch where its .50’s rounds land; F on the driver to ride with him.'},
 {edition:'7.37.15',title:'In good time',date:'2026-11-16',lines:[
  'Leaders with radios fight again. Since By hand they had been firing about a third less in contact than other men, and it was not the handset in their hands: their orders were late.',
  'A leader with several calls to make queued them all on his handset, so an order could wait half a minute behind his own reports while his sections sat with nothing to do. Now his handset keeps the net\u2019s own patience: a report that cannot go out within a few seconds is not sent, and orders get through in good time.',
  'A call he put down to change a magazine no longer holds its place on the net while he does it, and a shout is his voice, never a reason to reach for the handset.'
 ],try:'PLAY \u2192 A BATTLE: a section fight; watch a leader take a contact, call it, and get his section moving.'},
 {edition:'7.37.14',title:'Built to carry',date:'2026-11-16',lines:[
  'Lorries are built as lorries: the 3-tonner with its cab over the front axle, its raked windscreen, grille, lamps, mirrors and steps, a steel body with drop sides and a canvas tilt on its hoops, rolled up at the back; the convoys\' 6x6 with its bonnet and wings; the low-loader with its deck, beavertail and ramps; the bowser\'s barrel and pump cabinet; the crash tender\'s lockers and roof monitor.',
  'Every part you see is a part the battle holds: each wheel and tyre where the body has it (twins on the bowser and the low-loader), the frame, axles and leaf springs, the fuel tank, batteries, air tanks and exhaust, the spare.',
  'A lorry now weighs what its parts weigh and carries that weight where they are. The 3-tonner\'s sits forward, over its cab and engine: 58 per cent on the front axle where it was 48. Empty, it rides high and stiff on springs made for it laden; the men in a convoy lorry\'s back are part of its weight.',
  'The ring mark on a vehicle\'s side is a ring again, not a white crescent.'
 ],try:'PLAY → SANDBOX: put down a 3-tonner, the bowser or the crash tender and fly round it with the free camera (\\); or watch a convoy come in.'},
 {edition:'7.37.13',title:'Aboard',date:'2026-11-16',lines:[
  'The men in a vehicle ride it. When it brakes hard they pitch forward, in a bend they lean out, over a bump they bob, and the men facing out over the side are thrown along it. Their muscles hold them, harder when the ride turns rough; a wounded man sags more.',
  'Every gunner on a ring, a roof or a post now stands or sits behind his gun with both hands on its grips, facing along it, and each round kicks the gun back a centimetre or two against his hands. The guns were through the men meant to hold them.',
  'The .50, the 7.62 and the 40 mm grenade launcher on vehicles are built as the guns they are: receivers, feed covers, spade grips, the .50’s jacket, the grenade launcher’s cooling fins, an ammunition can and a belt going in.',
  'The Jackal’s commander’s gun is on a post in front of his seat and covers 70 degrees to his left and 25 to his right, not behind him through the cab.',
  'Passengers carry their rifles: between their knees on the move, a hand up on the cage when it is rough, ready over the side in a fight.',
  'A man knocked out or killed in an open seat stays there, limp, thrown about by the ride. One hit standing in his hatch goes down into it as his legs give.'
 ],try:'SANDBOX: put down a Jackal, a Mule and a Basilisk with enemy men in front of them and watch the gunners; or drive a Jackal yourself and stop hard.'},
 {edition:'7.37.12',title:'Round the glass',date:'2026-11-16',lines:[
  'Through a telescope the screen no longer goes black round the eyepiece. The magnified picture is in the glass, the scope’s body round it, and the world past it at your sights’ own view: you see what moves round the glass while you watch a man at 600 m (picture in picture).',
  'The picture is exactly its power times the world round it: at 10x a man in the glass is ten times the man just outside it. A 10x or 25x picture fills about 45% of the screen’s height.',
  'L, with the sights up, goes round how you look: the glass with the world round it, both eyes open (up to six power), and the eye pressed to the glass, nothing but the picture, as before. Each scope keeps your choice. The ACOG, the RCO and the SpecterDR start with both eyes open, as they are made to be used.'
 ],try:'Any battle: F on a marksman or sniper, right mouse for the sights, the wheel for the power, L to change how you look.'},
 {edition:'7.37.11',title:'Eyes out',date:'2026-11-16',lines:[
  'Where a pilot looks is now what he sees. A missile launch is spotted only if it is inside his field of view round where he is looking; a crew busy putting down or in a run sees less of the world, and a sharp-eyed man more.',
  'A helicopter that loses its rotor falls from rest, gathering speed, rather than dropping at one speed from the start. Crews who eject from a Ka-52 low down have a little more time, and from 50 m they now come down under full canopies.',
  'An ejection seat opens its parachute on its own clock (the ACES II as its manual gives it). A man who meets the ground before his canopy is open is thrown down and slides to a stop, hurt by how hard he came down.',
  'The jets are rebuilt as themselves: the A-10, the Su-25 (no longer an A-10 in other colours), the F-16, the F/A-18 and the Su-27, each at its own size; the paratroop transports are a C-130 and an An-12, not small fighters drawn large.'
 ],try:'PLAY \u2192 Over the river: the Sight view window, FACE, and watch a crew look about; or any battle with a strike jet, and look at it.'},
 {edition:'7.37.10',title:'Where the water goes',date:'2026-11-16',lines:[
  'The south has rivers now. The Great River crosses Ybyra’s basin to the Mouths, with the Southern Water joining it from the shield. The Fan runs into the head of the Wet Gulf, the Long Water into its estuary, the Pampa and Grey Rivers across Willimapu, and the Plains River comes down off Rumisuyu.',
  'Each one carries the rain its own land sheds, and none takes water from over a mountain. A river is drawn as wide as its flow: the Great River carries about 22,000 cubic metres a second at its mouth, the Long Water about 800.',
  'Where a big river runs nearly flat it floods for months of the year. Under the rainforest that is forest standing in the water; elsewhere it is open marsh: along the Great River, on the Fan’s delta, and in the Long Water’s estuary.',
  'The rivers wind. How much rain the ground gives back to the air now follows Budyko’s curve, so a dry land sheds almost nothing and a wet one most of what it does not use.'
 ],try:'ATLAS in the title bar → THE WORLD: zoom in on Ybyra and Willimapu. Close in, each river is named along its course.'},
 {edition:'7.37.9',title:'By hand',date:'2026-11-16',lines:[
  'Hands move as a body moves them. A reach goes round his body instead of through it, a drilled man draws his pistol from the holster to his eye in one movement without stopping at his chest, and a frightened man lands his hand a little off its mark and finds it again, as the battle says.',
  'Weight matters: a machine gun or a launcher comes off his back slower than a carbine, slower still for a weak or tired man.',
  'Reloading in first person follows the same hands: his hand goes to the pouch the magazine is really in, the empty falls under gravity, and nothing teleports any more.',
  'The radio takes his hands: a leader lifts the handset from his chest to his ear before he speaks, his report arrives when he has finished saying it, and he puts the handset down to change a magazine.',
  'Doors are opened by hand and swing on their hinges: a heavy outer door takes over a second to swing wide enough to go through, and the team waits for it.'
 ],try:'PLAY → a section fight: watch a leader call a contact (and take him with F to see it in first person); or the Stronghold for a stack opening a door.'},
 {edition:'7.37.8',title:'Take it back',date:'2026-11-16',lines:[
  'Ctrl+Z takes back the last thing you did by hand: men, infected or vehicles put down with the field tools or the line go again, and a man or vehicle you took off comes back. Press it again for the one before, newest first.',
  'A shot or a scream cannot be taken back: everything near has heard it. Nor can one of the infected you took off, or what a developer line 19s code changed beyond what it made.',
  'A short line at the top of the screen says what was undone. In a text box Ctrl+Z is the box 19s own undo.'
 ],try:'Any battle: press ` and put down a few men with the line or the tools, then Ctrl+Z.'},
 {edition:'7.37.7',title:'The broken south',date:'2026-11-16',lines:[
  'The world had nothing south of the western continent but open sea. Now it has a south of its own, broken by the sea into lands and islands.',
  'Rumisuyu is a mountain range standing alone in the sea: cloud forest on its wet eastern face, high grass above the trees, a desert on its western coast, and between its two ranges a high plain with a lake in its wet north and a salt flat in its dry south.',
  'Ybyra is the great green: rainforest in its basin, savanna on the shield south of it, the Wet Gulf cutting deep into it, and the Mouths, a drowned delta of islands. The Table Isles to its north are the old shield broken into blocks, each a table mountain standing out of the sea.',
  'Willimapu runs down to the end of everything: wet forest on its west coast, dry steppe in the lee of its range, the Channels drowned into long islands, the Fireland and the Horn. The Crescent, the Bow, the Reef Keys, the Cinder Isles, the Wool Isles and the Far Isle lie around them.',
  'None of it is painted on. The planet’s own rules of sun, wind and rain put each forest, steppe and desert where it is. A mountain range now dries the wind that crosses it, and only the slope the wind climbs takes the rain.'
 ],try:'ATLAS in the title bar → THE WORLD: scroll to the south-west of the map and zoom in. Hover the land to read its height and what grows there.'},
 {edition:'7.37.6',title:'Their fire',date:'2026-11-16',lines:[
  'Machine guns spit fire. Each round is a stab of flame for a moment, then dark until the next, so a burst flickers as it does on film: a white core, a flame plume, and the four tongues of the flash hider, or the .50’s big ragged ball. Bigger at night.',
  'Belt-fed guns drop their empty cases under the gun and throw the steel links out to the side, so a machine gunner’s position is marked by brass and links.',
  'Every fighting vehicle is built as what it is now: the Kestrel and Merlin with their sloped glacis, turrets and 30 mm guns; the Mule with its bonnet, cab and the gunner’s ring and shield round the .50; the open Jackal with its roll cage, crew and 40 mm; the 1944 Saker with its round cast turret; the amphibians as boats over their tracks or wheels.',
  'Their guns are drawn so their recoil shows: the 30 mm kicks back a few centimetres every round, and the 75 mm guns a third of a metre, as the Basilisk’s does.'
 ],try:'PLAY → SANDBOX: place a Mule, a Jackal and a Kestrel and something to shoot at; watch with the free camera, close, and at night.'},
 {edition:'7.37.5',title:'Face on',date:'2026-11-16',lines:[
  'Every pilot in a battle, of either side, has a camera on his instrument panel looking back at his face: the FACE button in the Sight view window, and ‹ › to go through them all, seat by seat.',
  'Each pilot is a man of his own (his name, his age, his nature, his quirks), and he looks about his own way: where his task takes his eyes (the target of his run, the spot he is landing on, a missile his crew has called, his instruments, his wingman), how long each look lasts, and how far he turns his head rather than his eyes. Under g his head turns slower.',
  'A Ka-52 that loses its rotor blows its blades and doors off and its crew go out in their seats, and come down as soldiers of the battle. The camera stays bolted in the cockpit: you see the seat go up its rails and the cockpit empty. Too low, and the canopy has not filled when he meets the ground.'
 ],try:'PLAY → Over the river (or any battle with helicopters or a strike jet): the Sight view window at the bottom left (the panel menu brings it back), FACE.'},
 {edition:'7.37.4',title:'The kick',date:'2026-11-16',lines:[
  'The Basilisk is built as a tank now: a sloped glacis, side skirts over its tracks, a turret with swept cheeks, a bustle and its rack, sights, smoke dischargers and aerials, and a barrel with its sleeve bands and bore evacuator.',
  'Its gun really recoils: the barrel slams a third of a metre back into the mantlet as the round leaves, then runs out again over about a second, and the whole tank rocks back on its suspension.',
  'The blast is real smoke and dust in the battle: a fireball at the muzzle, a cloud of powder smoke ahead of the gun, and dust thrown up off the ground, a lot off dry earth or sand, little off grass or a wet road, blown snow in winter. It drifts on the wind, and a gunner over dry ground can lose sight of his own target in it for a moment.',
  'Cases fly from the guns that throw them: a Kestrel’s 30 mm empties from a port in its turret side, a roof gun’s from its receiver, each at its true size. The Basilisk’s 120 mm burns its case and leaves only a stub inside the turret, as the real guns do.'
 ],try:'PLAY → SANDBOX: place a Basilisk and something for it to shoot at, and watch from the free camera; or any battle with armour, on a dry summer or arid day.'},
 {edition:'7.37.3',title:'Thick and thin',date:'2026-11-16',lines:[
  'Smoke now hides what is in it from you as well as from the men. Doors, windows and men deep in a screen used to show through it as faint outlines; a hedge or a bush in a screen stood on top of it, sharp, when you watched from the map.',
  'Zooming the map no longer reshuffles the grass. Each tuft stays where it is: zooming out thins the grass tuft by tuft, zooming in fills it back, and the blades no longer all appear at once at one zoom.',
  'From high up the ground now shows the grass the battle has: long grass rough with tussocks, lit on the sunny side; thin grass with the earth between; a meadow standing above the road beside it, its edge a band of stems with its shadow on the road.'
 ],try:'PLAY → A BATTLE in summer: watch from the map at its usual height, then roll the wheel in and out slowly. Smoke a section in a field with bushes and look from the map and through a man’s eyes (I).'},
 {edition:'7.37.2',title:'Nobody came',date:'2026-11-16',lines:[
  'A wounded man nobody comes for no longer calls for a medic every few seconds for as long as he is hurt.',
  'Each call that brings nothing tells him a little more that nobody can hear him. He calls a few times, then moans or lies quiet, and tries again now and then, more often the worse he is.',
  'Any sign of help (a mate shouting MAN DOWN about him, a mate beside him, one coming for him) gives him back his hope at once. In a loud fight, where calls are lost in the guns, the calls for help roughly halve.'
 ],try:'PLAY → A BATTLE → a trench fight: listen once the mortars have been at it a minute; or A man in the wheat after his section has withdrawn past him.'},
 {edition:'7.37.1',title:'Hold on',date:'2026-11-16',lines:[
  'A wounded man who knows help is coming tries his best to keep quiet. He used to call for a medic every few seconds whether or not anyone had answered.',
  'He knows it when he hears a mate shout MAN DOWN about him, when a mate is beside him, or when he can see one coming for him, treating him or dragging him back.',
  'Then he holds his calls in; what pain gets out of him is a moan. A man too frightened to manage it still calls, and help that does not come in half a minute is help he calls for again.'
 ],try:'PLAY → A BATTLE → A man in the wheat: listen to the man in the corn once his section has heard him.'},
 {edition:'7.37',title:'Sea lanes',date:'2026-11-16',lines:[
  'Ships now sail the Grey Sea in THE WORLD: tankers, freighters and ro-ros between Ust-Vir at the Vir’s mouth and the Compact’s six coasts.',
  'Each is driven by her hull and her engine: she makes the speed her power buys against the water, slows when the sea gets up, and waits at anchor when the berth she needs is taken.',
  'The papers cross the sea. A Compact crate names the ship that landed it, the port she sailed from and when. The Corridor’s fuel goes from its tank wagon into a named tanker and on to a coast.',
  'Click a ship on the globe for her card: what she carries, how fast and why, where she waited. FOLLOW keeps her in view.'
 ],try:'PLAY → THE WORLD → The world: the Vir line. Zoom out to the globe and click a ship in the Grey Sea, or open a Compact load’s papers and follow them back to its ship.'},
 {edition:'7.36.2',title:'Braced',date:'2026-11-16',lines:[
  'The wounded scream far less often. A man used to scream every five or six seconds for as long as his wound hurt, so a fight sounded like a horror film.',
  'Now he screams when the pain is new: when he is hit, or hit again. Pain he has had for a while he grits his teeth against, and moans or calls for help instead.',
  'Fear makes a wounded man shout for a medic, not scream. And a voice tires: the worst hurt still scream, but in bouts, with quieter spells between.',
  'Men still hear every cry, and still find their wounded by them.'
 ],try:'PLAY → A BATTLE → A man in the wheat, or any trench fight: listen to the field a minute after the first men go down.'},
 {edition:'7.36.1',title:'Leaf in its place',date:'2026-11-16',lines:[
  'Fixed: seen from among the men (your own eyes, the free camera, the film camera), bushes, hedges and tree crowns were drawn over men, walls and trees standing in front of them.',
  'Each clump of leaf now sits where it is: a bush 30 m off is behind a man at 12 m, not drawn on top of him.',
  'Only the drawing changed; what men can see and shoot through is as it was. The map view looks the same.'
 ],try:'Any battle with trees and bushes: look along the ground with the free camera at men in front of a hedge or a wood.'},
 {edition:'7.36',title:'Riding',date:'2026-11-15',lines:[
  'Hitch a ride on any train’s waybill in THE WORLD. You are put beside the line where it will next stand long enough to climb aboard, a couple of minutes before it stops, as yourself.',
  'When it stands, go to a wagon and climb aboard: over a flat’s side, into a van’s door, a coach’s end door. It takes the seconds it takes.',
  'Ride sitting on the flat looking out, or standing at the front looking along the train (the view key). The country goes by window after window.',
  'Standing at a signal, Wait until it moves skips to the minute it goes. Get down when it stands. Back to the world when you like.',
  'Fixed: the wagons of a train you watched were counted as knocked out after 25 seconds, for having no crew.'
 ],try:'PLAY, THE WORLD: click a train, Hitch a ride. The bar at the top says when it stands and what you can do.'},
 {edition:'7.35',title:'Watch it pass',date:'2026-11-15',lines:[
  'On any train’s waybill in THE WORLD, Watch it pass puts you beside the line ahead of it, on the ground and in the weather and light of that place and hour, and the train comes by in the world’s own time.',
  'The line is laid through the ground: a graded bank of ballast, sleepers and rails, telegraph poles and their wires. Nothing grows or stands on it.',
  'The locomotives and wagons are the battle’s own vehicles, and what they carry is too: a Basilisk on a flat is a Basilisk, chained down to it.',
  'The bar says when it is due and how fast it is coming; Back to the world gives the world its time back.'
 ],try:'PLAY, THE WORLD: click a running train, then Watch it pass. A train held at a signal comes when it is given the road.'},
 {edition:'7.34',title:'The Vir line',date:'2026-11-15',lines:[
  'THE WORLD begins, at the top of PLAY: the war’s railway as it runs, on the atlas, by the world’s own clock. Every train on the Vir line and its branches is where its engines and the signals have got it to.',
  'A train goes as fast as its locomotives can pull its weight against the hills, the curves and the air, and stops as slowly as a long freight train does. On snow or ice the wheels grip about half as well as on a dry rail.',
  'Single lines are worked loop to loop, one train at a time, so trains wait for each other at the passing loops. Zarechye’s armour runs to the basin, the Corridor’s fuel crosses the front to the port, the Compact runs up the west bank, the committees haul coal.',
  'Click a train for its waybill: who runs it, what it carries, how heavy, where it has waited and why. Click any load for its papers: where it was made and when, where it has been, where it is going and what for.',
  'Coming next: watching a train go by from beside the line, then riding one.'
 ],try:'PLAY, then THE WORLD at the top: The world, the Vir line. ×600 runs the clock fast; click a train, then a load.'},
 {edition:'7.33',title:'The field',date:'2026-11-15',lines:[
  'The wheat looks like wheat. It is green in May, turning in late June and gold in July, in drill rows, and the wind runs across it in waves. Close to the ground the ears stand up round your men.',
  'Trees, bushes and hedges are drawn in their own shapes: crowns of leaf on forking limbs, conifers in tiers, bare trees as branches, bushes as uneven mounds, hedges as leafy rows. Leaf between you and a man you can see is thinned so you never lose him behind a crown.',
  'The wheat map: the orchard is apple and pear trees in rows, not a wood of oaks, so the farm can be watched. The day is the wheat’s day everywhere; there is no more snow or autumn colour under June corn.',
  'A walk now gives a man his breath back. Effort is costed from his speed, load, ground and slope, and he pays back what he spent when he slows down.',
  'A man who only heard a casualty goes to where he thought the cry came from and searches there. He may not find him.',
  'Echo is right for the place: very little in an open field, a lot in a street at range and in a small room.',
  'An RPG is now aimed for its own flight, so it no longer goes 10 m over a man at 200 m. Rockets turn into the wind while their motors burn, and shooters read the wind along the whole line.',
  'Maize and sunflowers are real crops, planted in rows. You can see down a row but not across one, and they are hard going.',
  'The line (the ` key): describe says the field back as lines you can copy and run again; "at 2:00 ..." and "when first shot then ..." set timers and triggers.'],
  try:'PLAY → A BATTLE → A man in the wheat, by day; zoom in on the field and the orchard.'},
 {edition:'7.32',title:'Windage',date:'2026-11-12',lines:[
  'Every bullet and shell now flies through the battle’s wind. A crosswind carries a rifle round sideways: about 40 cm at 300 m and 2 m at 600 m in a stiff breeze.',
  'A shooter aims off into the wind by what he reckons it will do, as well as his skill lets him. A marksman gets most of it right; a raw recruit hardly allows for it at all.',
  'A tank’s fire computer allows for all of it.',
  'Every battle has some wind, so every battle plays a little differently for it.'],
  try:'Any battle with a wind: watch a machine gun’s tracer bend downwind at long range.'},
 {edition:'7.31',title:'The line',date:'2026-11-12',lines:[
  'Say what to put on the field, in a sentence. Open the sandbox tools (the ` key) and type at the foot of the screen: "100 walkers from the north edge going to here", "a section of elite soldiers sneaking to the enemy", "2 tanks for B from the east edge attacking here". Click the map to say where "here" is.',
  'What it read shows as chips: how many, what, how good, whose kit, side, from, at, doing, to. Click a chip for its choices and the sentence is written again. Before you press Enter, every body it will make is drawn on the map where it will stand, with an arrow to where it is going.',
  'They are the battle’s own: a section of real soldiers trained as far as each man can be taken (untrained to elite), in their army’s kit or a random one per man, given their order over their own radio or by runner. Sneaking men go low and slow, hold their fire and are hard to make out until one of them is seen, fires or is fired on.',
  'From an edge they come in at open ground clear of whoever they have come to fight (the line says so if it had to go round a corner). A horde from an edge waits beyond it and walks in at its own speeds, so the runners arrive first; as many as you ask for.',
  'Not yet, and the line says why: the Spitfire (it joins the battle when Wings does), jets and gunships, a side that fights everyone, and timers ("in 30 s", "every 90 s"). Type help for the words; dev on opens setters, scenes and code for building test scenes.',
 ],
  try:'Any battle: press `, click the map, type "8 veteran soldiers sneaking to the enemy" and press Enter.'},
 {edition:'7.30.2',title:'A man in the wheat',date:'2026-11-12',lines:[
  'A new mission. A section goes to look at a farm across a field of standing wheat, and a sniper there has been told to wound the first man and wait for whoever comes for him.',
  'Every cry is now part of the battle, not just a sound for you. Who cries out is down to how much he hurts and how much of it he can hide: a recruit screams, a steady man calls for a medic. A man shot in the chest only gasps, and a man losing blood grows quieter.',
  'Everyone hears a cry as far as it really carries: a scream about 500 m across a quiet field by day and a kilometre at night, only about 100 m down a town street, and nothing through the noise of firing except in the gaps.',
  'Men now go to a mate they know is down, because they saw him fall, heard him, or someone shouted MAN DOWN. A man lying silent in the corn can be left there.',
  'The wheat is as tall as the day it is fought on, and that changes the fight. In late May it is at the hip, in July at the chest. A sniper aiming to wound can only hit what shows above the corn, and nobody sees over it lying down.'],
  try:'PLAY → A BATTLE → A man in the wheat. Or SET IT UP with SCENARIO set to A man in the wheat, and choose the hour.'},
 {edition:'7.30.1',title:'The cry',date:'2026-11-12',lines:[
  'A man’s scream is now a whole breath pushed out of him as hard as he can, and it does not stay a clean note.',
  'The old scream was a fading rasp about a second long. Now each one tears: the voice breaks and cracks, a growl comes up under it from the throat, the pitch yelps up at the start and falls away as his air runs out.',
  'No two are alike. Some go up into a shriek, and some run out of air, drag in a ragged gasp and come back broken by sobs.',
  'Built to sound like three real recorded screams, which are measured but not in the game. The horde, grunts, gasps and moans are unchanged.'],
  try:'Any battle with infantry: listen for the first men hit. THE HORDE or FIRST NIGHT for the infected.'},
 {edition:'7.30',title:'Muzzles',date:'2026-11-12',lines:[
  'Every round now leaves the end of the barrel it was fired from.',
  'A tank’s machine guns used to fire from inside its own hull, at a man’s shoulder height, and from its nose even with the turret turned away. The coax now sits beside the main gun and turns with it, the roof gun stands at the loader’s hatch, and both are drawn.',
  'A rifleman’s round used to start half a metre in front of his middle, inside his forearm. It now leaves his rifle’s muzzle, so firing out of a window or over a wall happens where his rifle is.',
  'A man firing blind over a wall stops when he is moved off his spot (his rounds once kept coming from 15 m away).',
  'Every battle plays a little differently for it.'],
  try:'A battle with armour: follow a Basilisk or a Kestrel with the free camera and watch its coax and roof gun fire.'},
 {edition:'7.29.1',title:'From the tube',date:'2026-11-12',lines:[
  'Mortar and artillery rounds are now really fired. Each one leaves a tube of its battery (the mortars a kilometre behind our side, the guns six), with a charge and an angle worked out the way a fire direction centre works them out, and flies through the battle’s air to wherever that takes it.',
  'Where it lands comes from how it was fired, not from a dice roll: that tube’s wear, this round’s propellant, the layer’s hand on the sight and how level he got the bubble, a mortar’s baseplate still bedding in (its first rounds go long), and the wind all the way up.',
  'A battery fires a parallel sheaf, so its rounds land as wide as its tubes stand: about 70 m for the mortars, 150 m for the guns. Mortars only know the wind at the ground, so a stiff wind carries their bombs off; the guns fire with a met message and hold their line.',
  'The war’s helicopter pass is now a real gunship (an armed Black Hawk or a Ka-52) flown to a station behind its own line, called onto the target, making its runs, and fired at by anyone who can see it.',
 ],
  try:'A battle with Mortars, Guns or Full fire support: call a mission and watch where the rounds fall, round by round.'},
 {edition:'7.29',title:'Overhead',date:'2026-11-12',lines:[
  'The attack jet you call in now really flies over the fight. An A-10 (theirs, an Su-25) is talked onto the target from high up, then comes down, runs in at about 150 m over the ground at 650 km/h and passes right over the site.',
  'Its bombs are the low-level kind with fins that open and slow them: from that height a plain bomb would burst right under the jet. They fall behind it and land about 450 m behind the jet.',
  'Where they land is down to the pass itself: how the jet was flying when they left it, the pilot’s hand and timing, and the wind. A bomb falls through the battle’s own wind, and the jet’s sight only knows the wind up where it flies.',
  'The sight window shows the pass from the ground, through the eyes of the man who called it in (EYES; HUD for the pilot’s view). Their jets are shown the same way, from our man nearest their target. The same canned film no longer opens for every pass (FILM still opens it).',
 ],
  try:'A battle with fire support (Air or Full): call TALON on a target and watch the sight window at the bottom left.'},
 {edition:'7.28.1',title:'A clear sky',date:'2026-11-12',lines:[
  'A race is run under a clear sky: the drones of the battle before no longer come with it. THE SKY on the race card puts them over the circuit if you want them (a few, or many).',
  'A car you drive in a handicap race is held on the grid until its own start, as every other driver is, and its laps are timed from that start: a best lap can no longer come out negative.',
 ],
  try:'PLAY → ON THE ROAD → The circuit: THE SKY.'},
 {edition:'7.28',title:'The tracks',date:'2026-11-12',lines:[
  'A tank’s gun is one thing now: the round, the flash and the tracer leave the end of the barrel you see, the barrel rises and dips with the gun’s own elevation, and a big gun’s recoil rocks the hull back on its springs. Before, the flash and the round came out of the turret roof.',
  'Weird shots fixed: a vehicle’s gunner was given the hull’s 500 hit points as if they were his wounds, so a whole hull shot worst; and high explosive was fired through walls it bursts on. Armour’s rounds now land near what they are aimed at (a median miss of 3 m, from 72 m).',
  'Guns have limits: a tank’s gun goes from about 9 degrees down to 20 up, so a hull nosed down a slope cannot always get its gun onto what is below it, and a crew chooses its ground for that.',
  'Crews drive off a rocket’s line along their own hull, forward or reversing, instead of stopping and turning on the spot while it flies; a vehicle and a man cannot stand in one place: men stop on a hull’s side, a driver stops for his own men, a vehicle at speed knocks a man down, and one lying between the tracks is passed over.',
  'Tracks climb: the band’s inclined runs and the band under the road wheels meet a step as a track does, and a tank’s nose slopes. A Basilisk climbs a 0.7 m wall (0.5 before), the Caiman 0.7 (0.3), and the 1944 amphibian tractors drive on their tracks at last. Landing craft look along their lane and land beside what stands on the beach.',
  'Everything that drives: all fifteen ground vehicles on Cinder Park at once, from a tug to a tank, a handicap start so they all arrive at the flag together. Each flies its colour from its aerial.',
  'Not yet: a battle with many vehicles moving still costs about a third more processor time (the band now costs nothing on open ground; the rest is reading the ground under the wheels and the roads’ sight lines).',
 ],
  try:'PLAY → ON THE ROAD → The circuit → Watch: everything that drives (or drive the patrol car, off last, or the Basilisk). In a battle with armour, follow a tank and watch the flash at its muzzle.'},
 {edition:'7.27',title:'The chassis',date:'2026-11-12',lines:[
  'Every vehicle on the ground is now a body: tanks, carriers, lorries, Mules and cars stand on their own springs, wheels and tracks, with tyres that grip and slide, engines with gearboxes, and brakes (ABS where the vehicle has it). Nothing slides a vehicle along its route any more: a driver works its pedals and wheel, and the vehicle does what its weight, its grip and the ground allow.',
  'The invisible hand: take any vehicle by a corner, lift it and let go. A 62-tonne tank hangs nose-up from the corner you hold, lands on its tracks and rocks to rest; a car dropped on its side rolls back onto its wheels or stays over, as it falls. A man standing in a hatch drops inside when the hull lurches, and one still out when it goes over is thrown and hurt.',
  'The ground is the day’s: dry roads, wet roads, packed snow, mud, deep mud, sand and gravel each grip and sink as they would, and ruts stay where wheels have run. A laden lorry in deep mud bogs to its axles and waits for a tow; the Mule beside it drives out. A tank crosses a deep ditch nose down and climbs out at full throttle. Made roads are graded now: no humps or hollows.',
  'Drivers from untrained to elite, the AI’s and yours: they square up to ditches and take them at a speed that carries them over, rock a vehicle out of mud, back off and take a run at a bank, give way at a junction, and stop in the distance their brakes allow. Convoys, police cars, recovery tows (a real cable between the two hulls) and the airfield’s tug all drive the same way.',
  'Cinder Park: a 2.3 km circuit with a hairpin, sweepers over a crest and a chicane, kerbs and gravel traps. Two patrol cars race on the same tyres: an elite driver laps in about 1:19.6, an untrained one in 1:38.7, and the best lap the car allows is 1:15.7. Rain and snow slow everyone by their grip.',
  'Not yet: a battle with many vehicles moving costs about a third more processor time; a tank’s track runs are not shaped, so it cannot climb a wall much over its road wheels, and until they are the 1944 amphibian tractors move as before; landing craft run up the beach without looking; and a vehicle does not yet meet a man in its way as a body.'
 ],
  try:'In any battle, press H (or HAND in the view’s tools), press on a vehicle’s corner, lift it with the mouse wheel and let go. Take a vehicle (the driver’s seat) and drive it with the keys. PLAY → ON THE ROAD → The circuit for a race: watch two drivers, or take a car yourself. A thaw or winter battle shows the ground at its softest.'},
 {edition:'7.26.1',title:'Going over',date:'2026-11-12',lines:[
  'A running man trips by what is under his feet: almost never on a road or a floor, now and then across open country, often on rubble, mud, wire and soft sand. Before, every ground tripped him about every seven minutes of running, and a section on a training run at the base went down over a hundred times in half an hour.',
  'A trip that hurts is the ankle going over: a graze at most, a broken ankle now and then, mostly a sprain. Before, it could cut an artery or break a thigh, and men bled to death from a trip.'
 ],
  try:'PLAY → THE BASE (HEADQUARTERS) in the morning: the companies on their training runs now come back on their feet.'},
 {edition:'7.26',title:'The lines',date:'2026-11-11',lines:[
  'A battalion lives at the base: 368 men on the roll, in three rifle companies and a headquarters, each man with his own cot in his platoon’s barrack room. They sleep, rise, parade, eat in sittings at the cookhouse, train and mount a guard on the wire’s towers and gates, at real times.',
  'The armoury is a real one: the battalion’s weapons are in its racks, and a man draws his at a hatch from a storeman who walks to the rack and back for it, about one man every 46 seconds, faster with a second storeman fetching. Weapons come back through the unloading bay and the same hatch, and the book always matches the men.',
  'The range, south-west outside the wire, is conducted as one is: a butt party, red flags up while it is live, details of twelve, grouping at 100 m and application at 200 and 300 m. Nobody fires while a man is forward of the firing point. A trained man groups tighter than a recruit, as his skills fall, with nothing scaled.',
  'A range day is walked end to end: a platoon marches to the armoury, draws its weapons, marches to the range, fires its practices, marches back and hands in, in about an hour and three quarters of the morning.',
  'Not yet: the operation itself (the next edition); the wire is drawn but is not yet an obstacle; a sentry stands at the foot of his tower; a man who falls in the lines lies untended; and at x20 a meal feeds about three quarters of the battalion (at x1 everyone eats).'
 ],
  try:'PLAY → THE BASE (HEADQUARTERS). Open THE LINES beside THE TOWER for the battalion, the armoury and the range. When a company has the range, a platoon sets off at 08:45: bring the map to the south-west, outside the wire. At 03:00 bring the camera close to a barrack room to see its men asleep in their cots.'},
 {edition:'7.25',title:'The cab',date:'2026-11-11',lines:[
  'You can climb the control tower. As yourself (YOU) or with any man taken by the hand, go in at the tower’s south door, through the approach room to the stair, and press E: fourteen metres of stair in twenty-five seconds, and you stand in the glazed cab among the controllers, looking out over the apron and the runway.',
  'The cab is fitted as one is: a console along the north glass with three positions, LOCAL, GROUND and ASSISTANT, two screens to each; a clock and the runway’s state hung from the roof; handsets, the signal lamp, the red crash telephone, whose lamp flashes in an emergency; stools pushed back. Downstairs the approach room has its radar, track list, precision approach radar and met display.',
  'Every screen is live, and is the field itself: the tower’s radar with its sweep and tagged blips, the wind and the runway and its cables, every aircraft and vehicle on the pavement, the flight progress strips, the day’s programme and the last calls on the net, fuel and bombs and crews. Nothing on them is made up: what they show is what is happening outside the glass.',
  'Look at a screen and press E to lean in to it: it is drawn large and stays live; E again, or walking off, puts it back. A lamp on a position’s screens lights while that controller’s voice is on the air, and each shows whose aircraft he has in hand. The third position has a man now: a tower assistant on each of the day’s two watches, for the strips, the log and the crash line.',
  'Not yet: you cannot give a clearance from inside the cab (TAKE THE TOWER on the board does that), the signal lamp and the telephones are not used, and aircraft exist only within about four miles of the field, so the radars’ outer rings stay empty.'
 ],
  try:'HEADQUARTERS → 13:00 → bring the map to the tower, south-east of the apron → YOU. In at the south door, right through the inner door, E at the stair. In the cab look at a screen and press E. PRACTICE CABLE on THE TOWER board gives every screen an engagement to show.'},
 {edition:'7.24',title:'The cable',date:'2026-11-11',lines:[
  'A fighter that carries a hook can now come home with no brakes. She says so on the tower’s net and the field turns out for her: the crash crew run for their tender and drive out to stand by, nobody else is cleared onto the runway, and she lands last of her flight, hook down, into the arresting cable.',
  'The cable is modelled as a real one works: each end is a tape on a reel whose brake holds harder the faster the reel turns, and harder again as the reel empties. So a fighter at 120 knots is stopped in a little over 300 m, in a quarter of a minute, at a little under one g; a heavier one runs a little further, a faster one hardly further.',
  'Then men and vehicles recover her. Her pilot gets out and rides home in the tender; a crew chief drives the tug out, its bar behind it, backs up to her nose, gets down and clamps the bar to her nose wheel; a fireman lifts her hook off; she is drawn to her stand, and the crash crew wind the cable in at its two reels. The runway is closed about ten minutes, and flights due home wait.',
  'THE TOWER shows it: the emergency in a line of its own, the runway CLOSED, what the crash crew and the tug are doing. AUTO follows her from her first call to her stand; FORCES draws the cable’s pull and puts it in her sum. PRACTICE CABLE, on a field whose fighters carry a hook, sends the next flight’s last jet into the cable with nothing wrong with her.',
  'Drivers now see aircraft: one standing or rolling on her wheels is in a vehicle’s way like any other hull, and a pilot taxiing stops for a vehicle in front of her. Also put right: a jet home that turned off late ran on to the runway’s east end and came back across the grass; a jet held short crept forward on her brakes. Not yet: nothing catches fire, and only a type with a hook has this failure.'
 ],
  try:'HEADQUARTERS → 09:00 → THE TOWER → PRACTICE CABLE, AUTO and FORCES. A flight calls inbound about 10:15 by the place’s clock and its second fighter is in the cable about 11:30: eight minutes at ×20.'},
 {edition:'7.23',title:'The airbase',date:'2026-11-10',lines:[
  'The headquarters now stands beside its airfield: a runway of 1,800 m, a tower, an apron of six stands between blast walls, four helicopter pads, the fuel, the bomb dump and the flight line’s own mess and lines, on a map 2.4 km across. The compound inside its wall is as it was.',
  'It is alive. Six jets and four helicopters fly a day’s programme round the clock. Pilots walk out, go round their aircraft and climb in; a crew chief pulls the chocks; they ask the tower to taxi, are held short for one on final, take off, and are sent round again if the runway is not theirs when they come home. A refueller drives his bowser to them and armourers arm them before they fly again.',
  'The compound has more life too. The reaction force climbs into a lorry and is driven to the pads for its helicopter drill; the casualty helicopter brings a wounded man in and two of the medical section carry him to a ward bed; a lorry goes down the road for the field’s bombs and fuel. At night the field is dark, and the runway lights come on only for an aircraft.',
  'THE TOWER, bottom left, is the board: what every aircraft is doing (click a line to go there), AUTO to follow whatever is happening, FORCES to see the forces on an aircraft as it moves, TAKE THE TOWER to give the clearances yourself, SCRAMBLE to send the alert pair off. The command room’s battle scrambles them too, when it calls for air.',
  'Not yet: no transport aeroplane, the supply lorry’s load is a number, you cannot climb the tower or ride in the helicopter yourself, and a brake failure with the arrester cable is not in.'
 ],
  try:'HEADQUARTERS → THE TOWER, bottom left → AUTO and FORCES. 13:00 is a busy hour; 23:00 shows the dark field and its lights. ×20 is the clock the day is written for.'},
 {edition:'7.22.1',title:'A name is only a name',date:'2026-11-10',lines:[
  'The many new names of 7.21 had a side effect: a man’s talent, his heart and his body were dealt from his name, and his length of service was drawn after it on the same run of chances. A different name made him a different soldier, and every battle a different battle from the one the same seed gave before.',
  'A man’s name is now only what he is called. He has his new name, and is otherwise exactly the man he was before the names changed: what happens in a battle is what happened on that seed in 7.20, step for step, under different names.'
 ],
  try:'Nothing to do: any battle on a seed you knew before 7.21 goes as it went then, with the new names.'},
 {edition:'7.22',title:'The same men',date:'2026-11-10',lines:[
  'Walking the war’s ground, the men round you stay where they are and as they are when the ground moves on with you: before, they were laid out afresh every 130 m you walked. You stay what you were too: your wounds, and what is left in your magazine.',
  'A section on the march keeps marching. Its men keep their places in a file that goes where the war has the unit, and are gone when it has marched out of reach of you.',
  'A fight comes to you. Walk within 170 m of one of the war’s fights and it is fought there, round you, by both sides’ own men, instead of being worked out as a sum; the rest of the war goes on meanwhile, and takes the result when it is over.'
 ],
  try:'THE WAR → one of your units → GO THERE YOURSELF. Walk off and come back: they are where you left them. Or go to a unit that has a fight coming.'},
 {edition:'7.21',title:'The roll',date:'2026-11-10',lines:[
  'Many more names. Each people’s lists are about three times as long: Zarechye has 446 family names where it had 159, each coast of the Compact some seventy where it had twenty, the coal basin’s four strands over two hundred between them.',
  'The common names are commoner and the rare ones rare, as names fall in any people: a side may have two Ivanovs, and one man with a name you will not meet again. On a side of forty, the men who share a family name with another fell from about one in five to about one in twelve for Zarechye and the Compact, and the same full name comes round again from battle to battle a third as often.',
  'The Four Valleys keep their forty-four houses, which are their own. What tells two men of a house apart is their given names, and two men in five there now have two: Gian Duri, Jon Peider.'
 ],
  try:'Any battle between two of the peoples: open THE ARMIES, or read down a side’s roster.'},
 {edition:'7.20',title:'The world',date:'2026-11-10',lines:[
  'In The War you can go down onto the ground yourself. Click one of your units and GO THERE YOURSELF: you are beside it, in first person, on the ground it stands on, with your own name. Walk where you like. The ground goes on as far as the war does: the piece of it round you is raised again, centred on you, whenever you near its edge, and the war’s clock runs while you walk.',
  'The war’s ground is one ground now. A hill, a wood, a hedge, a house is in the same place whichever way you come to it: before, each fight or visit laid its trees and fields afresh from its own corner, so the same spot was never the same twice.',
  'Not yet: the men near you are put back where their unit is each time the ground moves on, the other side is not met on a walk, and there is a short pause as each new piece is raised.'
 ],
  try:'THE WAR → click one of your units → GO THERE YOURSELF. W A S D to walk, BACK TO THE WAR at the bottom to return to the map, where a ring marks where you are.'},
 {edition:'7.19',title:'Fieldcraft',date:'2026-11-10',lines:[
  'A pilot down over the enemy now comes down into country: hedged fields with a gate in each side, woods and copses, the folds of the ground, and each field’s crop as it stands in the month. A hedge hides the field beyond it, a man lying in standing wheat is lost in it, a wood lets the eye in a few tens of metres.',
  'The light is the sky’s: the sun and the moon where they stand at that place and hour. Men see one another the way the battles’ men do, quicker close up, slower and nearer as the light goes, and a man lying still far more slowly than one walking. The pilot knows the enemy only by what he has seen and heard of them.',
  'Fieldcraft is skill: the seasoned and the best keep to cover and out of the enemy’s sight, lie up in a wood or the standing crop away from where they were seen to land, and go on when it is dark; the untrained walk for home in daylight and bolt when they see men coming. Come down in the trees and you hang there a while.'
 ],
  try:'PLAY → IN THE AIR → Down over their line: seven in the evening on 6 July. T runs the time at ×4 and ×16 to see the dusk come and the night.'},
 {edition:'7.18',title:'The silk',date:'2026-11-09',lines:[
  'A pilot whose aircraft is lost, and who is alive to know it, now gets out: over the side, or rolled on her back and dropped out by the seasoned. Going over the side at speed he can strike the tailplane.',
  'He falls at about 55 m/s until he pulls; his canopy fills over eight of its own widths of air, so the faster he falls the harder it snatches him; under it he comes down at about 6.5 m/s and the wind carries him. A burning airship’s crew go out one by one on static lines.',
  'On the ground he gets out of his harness and makes for his own side, choosing his way round the enemy. Men who watched him come down go to where he landed and search for him; he crawls, runs, or lies still. Taken, fought free, or brought in by his own side: where he comes down decides most.'
 ],
  try:'PLAY → IN THE AIR → Down over their line. M follows the men out of their aircraft, T runs the time at ×4 and ×16. The ships’ crews come down in the other fights too.'},
 {edition:'7.17',title:'The guns',date:'2026-11-09',lines:[
  'Aircraft fight now. PLAY → IN THE AIR: fighter against fighter, fighters against an airship, airship against airship, and men on the ground against an airship.',
  'Every round is flown: its drop and its drag through the sound barrier, from a gun harmonised so its rounds meet on the sight. Each strikes what it meets, once going in and once coming out: skins, the engine, its coolant and oil, the fuel, the pilot behind his armour, the control cables, a ship’s gas cells, her crews and her boilers.',
  'Wounds take their time. A bullet through a radiator drains the coolant in a minute or two and seizes the engine minutes later. A holed gas cell leaks slowly; hydrogen burns only where it has gathered under the cover from holes bunched in one place, and is struck again by an incendiary, a tracer or a shell. Cut a fighter’s cables and its pilot cannot pull out.',
  'The pilots, gunners and men fight from what they see and know, from untrained to the best: the best lead a turning target and hit it; the untrained fire from too far and spray.'
 ],
  try:'PLAY → IN THE AIR → Fighter against fighter. N follows the next aircraft, C changes the camera, P takes the fighter followed into your hands and ENTER fires its guns.'},
 {edition:'7.16',title:'The first flight',date:'2026-11-09',lines:[
  'You can fly. PLAY → IN THE AIR: a Spitfire IX on the runway with its Merlin idling and its brakes on, or a steam airship of the Vir’s age of steam on the grass, weighed off by its ground crew.',
  'Nothing flies them but the forces on them: wings through every angle, the stall and the spin, the engine, the propeller’s swing, the slipstream over the tail, the wheels on the runway. Let the brakes off, open the throttle slowly and hold her straight with the rudder and a touch of brake; raise the tail, and she flies herself off.',
  'The airship rises on the hydrogen in her cells. Let go water ballast and she climbs, her lift the same at every height until her cells are full at her pressure height; past it she vents gas and comes back heavier. Valve gas to come down. Two of Maxim’s steam engines drive her at about 90 km/h, and their condensers keep her water.',
  'A panel of dials for each: black ones and an artificial horizon for the Spitfire, brass ones for the ship (her gas, her lift, her ballast, her boilers). C changes the camera, the cockpit among them; BACKSPACE flies again.'
 ],
  try:'PLAY → IN THE AIR → Fly the Spitfire: B lets the brakes off, SHIFT opens the throttle, W S A D the stick, Q E the rudder, L the gear. Or Fly the steam airship: X lets ballast go, SHIFT opens the regulators, W S A D her wheels.'},
 {edition:'7.15',title:'The keep',date:'2026-11-09',lines:[
  'The command room has an air wall. On the east wall either side of the clock: the strike camera, the attack jet’s targeting pod in white-hot thermal laid on its aim, the men in it warm, the bombs falling and their flashes; and the cockpit, the view ahead of the same jet as it dives, banks and pulls off, under its head-up display. With no jet up the cockpit screen is the drone’s nose camera.',
  'The first war on the wall is now the company fight with the jets on call, so there is something in the air: the first strike comes in about a minute and a half.',
  'The headquarters has its own guard: nine men in three reliefs, two hours on and four off, on the front door, on the operations room’s door, and walking round the block. Armed on post, off in the barrack room between turns.',
  'Pictures on the walls: the Vir drawn from the survey in the operations room, the roll of honour in the hall with the company’s dead by name, the coal ships of the age of steam over the Mouth, a steam kite, the winter line, and two draughtsman’s sheets with their laws (Watt’s governor, h = g / ω², and an engine’s indicator card).',
  'Sculptures: Watt’s fly-ball governor on a plinth in the operations room, a model coal ship hung in the entrance hall, and a bronze aviator with his propeller on the square, green where the rain sits.'
 ],
  try:'PLAY → the base, then the operations room: stand facing the east wall (the free camera, or walk in as YOU), wait for TALON on the strike camera; walk the corridor and the hall for the pictures.'},
 {edition:'7.14',title:'The atlas',date:'2026-11-07',lines:[
  'Every battle has a place on the map of its world now, and a day and an hour. ATLAS in the title bar opens the map: the Vir from its glaciers to the Grey Sea, every town, road, railway and tributary, and the world it is on.',
  'The day shapes the battle. The opening battle and every quick start take their season, their light, their weather and their ground from where and when they are: a January morning in the pit towns is fought in the snow, a night at Krutoyar by the moon if it is up.',
  'No year of ours is shown. A date reads “Tue 14 Mar, the war’s third year”, and each army counts in its own way: the Compact by the Treaty, the Fifth from the spring the Low Valley fell.',
  'The war has a history the battles are placed in: the crossing and the coast, the winter line, the Compact’s spring, the Whistle’s towns, the works’ line, the Low Valley. A fight is placed only where its two armies really met; a draw of two that never did is drawn again.',
  'Every battle is kept. THE LEDGER in the atlas lists them in the war’s own order, with every man by name and what became of him: killed, died of wounds, wounded and by whom, taken, unhurt. Each is marked on the map where it was fought.',
  'The title bar says when and where the battle in front of you is; click it to see the place on the map.',
  'The Compact is the Morland Compact now, signed over the Mor Bank, and its men come from the Aird and Fenmark, Nederwaard and Terpelân, Klitmark and Brattland: the world is its own.'
 ],
  try:'Open ATLAS in the title bar, wheel in on the basin, then click the day and place beside it to see where the battle in front of you is.'},
 {edition:'7.13',title:'Living ground',date:'2026-11-06',lines:[
  'The ground grows things now. Every battle has a day of the year that fits its ground: snow from December to February, the thaw in March and April or late November, the steppe from late June, the woods from mid-May to the first days of October.',
  'Meadows stand to the height the date gives them, a June meadow to a man’s shin and a July one to his knee, with bare patches, cut grass round the houses and nothing on the roads. The blades bend in the wind and part round a man walking through them.',
  'The battle knows the grass. A man lying in a knee-high meadow is not seen from a field’s length away; crouching, his head and shoulders show; standing, he is in the open. Lying in it yourself, you see grass. Pushing through slows a man a little.',
  'Autumn turns the trees one by one: birches yellow, the others yellow, orange or russet. Leaves fall, a few in summer and more in October, more again in a gust, and lie thickest under the crowns. In late November they are down and the bushes are bare.',
  'The wind comes in gusts now: patches of stronger and weaker air, a little turned, run downwind across the meadow and through the woods, and the wind freshens and drops over a minute or two. The grass, the crowns, the bushes and the falling leaves all move in it.',
  'Smoke billows and leans with the gusts, and a fire spreads faster when one drives it: the battle reads the same wind the grass shows.',
  'Dead places stay dead: deep winter’s snow, burnt ground, rubble and the road grow nothing.'
 ],
  try:'New battle: set SEASON to July or October beside BIOME (woodland), then look through a man’s eyes in a meadow (I).'},
 {edition:'7.12',title:'In hot',date:'2026-11-06',lines:[
  'Attack helicopters and attack jets fly by the forces on them now, not on rails: a gunship by its rotor’s pull, its drag and its weight, a jet by its lift, drag and thrust. Their crews fly them with their hands, so a hard turn costs height or speed, and nothing snaps round on the spot.',
  'The crews see through their own sights: the Ka-52’s and the DAP’s cameras make a man out by his size on their pixels, the light, the weather and the leaves in the way. They lay their guns with a fire-control computer and fire along the weapon’s real line, and a jet is talked onto its target, rolls in and lets go on its pipper.',
  'When one of ours lines up, a small window opens at the bottom left with what its crew sees: the gunship’s sight, white-hot at night, with its cross, track box, the cue and the range; or the jet pilot’s head-up display, the bomb pipper walking up to the target. It folds and closes like any panel.',
  'Fly a gunship yourself: TAKE CONTROL in that window. W S A D the cyclic, Q E the pedals, SHIFT and Z the collective, the mouse lays the sight, L lases, T locks on, SPACE or the left button fires, TAB changes weapon, V the field, F or ESC gives it back. Put it down gently, or it is wrecked.',
  'A crew no longer runs in on a target our own men are fighting at, breaks toward a missile it sees launched, and keeps a man in its sight once it has him. In a war’s battle its aircraft fly as themselves: an F-16 is an F-16, and a Hind is not a jet.'
 ],
  try:'PLAY → AIR ASSAULT → Over the river, for the Ka-52s; or any battle with the jets’ fire support. The sight window opens on our first run.'},
 {edition:'7.11',title:'The draw',date:'2026-11-06',lines:[
  'The battle the game opens on is drawn now. A coin first: heads, an even fight; tails, an uneven one. Every NEXT OPERATION and the observer’s loop draws again while RANDOM SKIRMISH is ticked.',
  'An even fight is the old draw of force sizes, ground and vehicles, with every supporting arm on both sides, between any two armies of the game: the Foundry among them, on the same number of sections as the men. Against frames that is usually a massacre.',
  'An uneven fight is one of eight: the Foundry against an army with two batteries of everything and a swarm of drones; one side’s swarm; armour on one side; one side’s guns; one side’s air; a night raid; veterans against a levy; a pair of gunships over one side.',
  'Which side has the twist is a second coin: you command the swarm as often as you hide from it. Nothing is sized for a winner. Rain, snow and a strong wind keep every drone on the ground, a swarm’s too.',
  'The card of the opposing forces now opens the first battle too, with what was drawn at its head and what each side has of its own. RESTART fights the same draw again.',
  'Gunships can fly over a skirmish now: they circle off the edge of the field behind their own line, run in on what they can see, keep their fire off their own men, and go home to rearm.'
 ],
  try:'Load the game: the first battle is drawn. NEXT OPERATION draws another. The draw is written at the top of the card of the opposing forces and in the field reports.'},
 {edition:'7.10.1',title:'Meridian',date:'2026-11-06',lines:[
  'A sixth army, and the first that is not a country: the Meridian Contract Group, a military company owned by its own people, hired to reopen crossings, bring people out and hold the railway on the Vir.',
  'Its contractors are veterans from every bank of the river, each with his own name, home and strengths. What they share is the kit: plates front, back and sides, a helmet, night goggles and a radio for every man, and suppressed carbines.',
  'All of it is the ordinary kit, worn and spent as anyone else’s. A suppressor quietens the shot and hides the flash, but the bullet still cracks as it passes; radios still fail behind walls and when their batteries go flat.',
  'They are heavy. A rifleman carries over 28 kg in fighting order and a machine gunner nearly 38, and they are slower to get moving and tire sooner for it.',
  'Their commander fights by the contract and by what his teams report. When fresh reports from half the company show 28% lost, he breaks contact; when they show ammunition nearly gone, he defends. If the reports stop, he stops attacking, but he does not take silence to mean his men are dead.',
  'Every army now has an equipment ledger in The armies panel: radios still working, suppressed weapons, the mean load carried and the tourniquets left. A soldier’s card shows his suppressor, his load and his radio battery.'
 ],
  try:'THE ARMY BOOK → Meridian Contract Group. Then a skirmish with Meridian on either side, and open The armies panel while it runs.'},
 {edition:'7.10',title:'Pristan',date:'2026-11-03',lines:[
  'A new place for the special forces: Nizhnyaya Pristan, a river town of the Line at night. Its port and an ammunition barge lie on a backwater below, a willow island with an observation post sits in the stream, and the upper town is on the bluff with a battery on the old bastion.',
  'The other side lives its night there. The guard keeps its posts and walks its rounds; the garrison, the gunners and the town are asleep. A sound wakes a man only if it reaches his bed loud enough for him, and in his own time.',
  'Reports go up by telephone, radio or runner, and the duty officer raises the alarm on evidence, not on the first noise: a helicopter far off is an air raid, one landing nearby is the enemy.',
  'Three missions, each planned from what our side believes and how old that belief is, never from the truth. THE BOOK: take the battery commander alive with his book of the registered crossings before the dawn programme. THE BARGE: SEALs sink the ammunition barge at its mooring. COLD WATER: pararescue for DAGGER 22’s crew, down in the backwater at the thaw.',
  'The battery commander’s night follows his duties, not a die. At the default hour he is already up and dressing with the book in his hands. When he believes men have come for it, he holds it, burns it in his stove, or runs out of the back with it.',
  'The raid can get out now. Its way out is a withdrawal by the section’s own drill, one team covering while the other moves, in file along the route, and the assault and the man are aboard five to nine minutes after the order. The blocks are still slow to come in while they are under fire.',
  'In the water a man lives by the physics: cold shock, his arms failing, what floats him and what drags him down. A drysuit keeps a man warm for an hour; a man in plates without a vest has minutes.',
  'Every building in the game has a look of its own now: walls by their material, storeys of windows, roofs of every form, signs. The ground is painted by what it is, and the airfield of Over the river is no longer a field of blocks.'
 ],
  try:'PLAY → SPECIAL OPERATIONS → Pristan. COLD WATER is the shortest (about twelve minutes); THE BOOK is the big one.'},
 {edition:'7.9.6',title:'The command room',date:'2026-11-03',lines:[
  'The ops room is a room you walk into now, not one you fly through. It opens with you at its door from the corridor, as yourself: a man of your own, with a name and a body that are yours every time you come. W A S D walk, SHIFT runs, the mouse looks; the walls, the desks and the doors stop you, and the staff go round you.',
  'V puts the camera over your shoulder, at the base and its places only. In a fight the eye stays in the man’s head, where it cannot see round a corner he cannot.',
  'Walk up to the plot table and press E: the mouse is your hand on the glass, and the wheel leans you in to read. Touch a section where its last SITREP put it, choose an order (M move, R rush, X assault, G flank, F suppress, C cover, H hold, B break contact) and touch the ground.',
  'The post, ZERO, calls the company commander on the battalion net, and you hear it in the room with the radio on. If he answers, he passes it down to the section as his own order, by radio, by voice or by runner, and the section says WILCO.',
  'The glass shows each order and where it has got to. If he falls, the man who takes command answers; if nobody can (his set’s battery flat), ZERO calls three times into silence and the order dies at the post.',
  'An order from the post took about 17 seconds from the table to WILCO, where the same order from the map took about 2: that is the price of commanding from the rear.',
  'P gives the company to its commander’s own plan (yours hold ninety seconds) or takes it into the post’s hands (he passes yours on and plans nothing). N and ENTER put another war on the wall: the woods by day or at night, the town at night, or the big fight.',
  'Any man you walk by hand now comes right up to a wall or a table and goes along it, instead of stopping a body’s length short.'
 ],
  try:'PLAY → A BATTLE → The ops room. In a campaign, at the base: YOU in the place bar (SHIFT and a click for your name).'},
 {edition:'7.9.5',title:'The next night',date:'2026-11-03',lines:[
  'NIGHTWATCH has a next night. When it ends, its tally offers THE NEXT NIGHT →: HARD LANDING on the same airfield, the Rangers jumping into what the guard now believes.',
  'Where the guard’s book last put men in the woods, its officer sends two more men to the edge of the trees to watch that ground and the way to it from the water: crouched, facing it, one with the guard’s goggles. The company’s plan is drawn before they go and does not know they are there.',
  'They watch for a team coming from the river, and the company comes down by air. Over seven nights they saw the jump before anyone else of the guard on three, by seconds to most of a minute, and never on three. When they first see it their sets reach none of the guard’s officers, and on four nights their leader ended up commanding the garrison.',
  'They cost the company all the same. Alerted, they fire at what they hear, and where the stick comes down round them it stops to fight them. Over six nights the Rangers had 94 men dead or down with the post there, 72 with an empty book.',
  'HARD LANDING’s tally says what the book left the guard, when the guard and the post first knew of the jump, when the post first fired and at what, and whether its leader took command.'
 ],
  try:'PLAY → TRADES → Nightwatch to its end, then THE NEXT NIGHT → in the tally.'},
 {edition:'7.9.4',title:'The morning',date:'2026-11-02',lines:[
  'NIGHTWATCH: the airfield’s guard keeps a book now. Every way it learns of the team goes in it: one of its men sees one of them, it hears their shots, the pump man runs to the post and tells it, or he is found. Each is at the guard’s own error, in the words the post would put on the net, and the tally sets the book beside the truth.',
  'The pump man walks one round a night, and the post expects him back when that round should have brought him home. If the guard has already stood to, he stays at the fuel farm. He no longer carries a radio: the net had handed one to the only man of his squad.',
  'Left tied in the hide, he is not forgotten. The night runs on after the boat, with its clock in the tally. When he is late, two men of the post go down his track calling him, and he works at the gag and the cuffs. The battle ends when he is found, when he comes in, or at first light; the team’s verdict is the one it had at the boat.',
  'What he tells is sharpened by his fear, and the corporal passes it on as a range: the four men who held him become five or six men, or six or seven, with a boat, by the old track to the intake.',
  'Over eight nights for each trade, the guard learnt of a SEAL team twice, of the Rangers four times and of the line infantry three times; most often its posts saw one man, and once each the pump man met the team on its way out and told the post.'
 ],
  try:'PLAY → TRADES → Nightwatch, with the Rangers or the line infantry: watch the guard’s book in the tally; the night’s clock is beside the battle’s.'},
 {edition:'7.9.3',title:'Quiet glass',date:'2026-11-02',lines:[
  'In CLEAR your sections are rings at the foot of the screen now, not chips. A sound section is a closed grey ring, so a row of sound sections is a row of identical rings, and the one in trouble shows before you read anything.',
  'Each ring breaks in its own place: the top shortens as men go down, the right as men run short of ammunition, the bottom as men are pinned, the left as the leader goes unheard on the net (broken outright at NO COMMS). Amber is a warning, red is trouble.',
  'The word in the middle is the drill (MOVE, BOUND, FIRE, HOLD, ASLT, READ while the leader reads the ground), on a solid disc for AUTO and a hollow one for MINE.',
  'When a section’s orders or plan change, the new sentence stands over the rings for six seconds, then settles into the ring’s hover. A drill going back and forth between its own phases does not keep rising: a sentence the section said in the last forty seconds is not news.',
  'An amber dot on a ring means the section has news you have not been to see. At the screen’s edge, a halo points to each section and each of the Director’s moments that is off the screen: the tighter the arc, the nearer the place. Click a halo, or double-click a ring, and the camera goes there.',
  'Nothing here touches the battle: it is the same battle to the bit with the rings on or off. RINGS in the view tools’ ⋯ puts the chips back.'
 ],
  try:'PLAY → any skirmish in CLEAR: zoom in on one part of the fight and watch the rings, the rises and the halos for the rest of it.'},
 {edition:'7.9.2',title:'Mend',date:'2026-11-02',lines:[
  'A broken thigh, pelvis or shin bleeds inside now, as it was always meant to. A fault had stopped that bleeding after its first moment, so a man with a broken femur lost no blood to it at all, and a splint or a pelvic binder held nothing back.',
  'It is set by what such a break costs a man in the first hours: left alone, a femur about a quarter of his blood, a pelvis about half (he is out in under ten minutes), a shin a sixth. A splint or a binder holds it to about half that.',
  'Expect more wounded men to go down where they lie when nobody reaches them, and the medics’ splints and binders to matter.',
  'JOLLY: DAGGER 21’s crew carried their wounded copilot away from the rescue, towards a collection point six hundred metres off, and the pararescuemen never reached him. The crew now keep their wounded by the wreck, where the team treats them, and carry them to the landing when the pickup is called. The mission ends with the crew out on seeds where it never ended before.'
 ],
  try:'PLAY → TRADES → Jolly: watch the crew hold their wounded by the wreck until the team reaches them. In any battle, a man down with a broken leg pales over the minutes until somebody splints it.'},
 {edition:'7.9.1',title:'Asked once',date:'2026-11-02',lines:[
  'The second man of a two-man carry is the nearest man who can walk to the casualty. He was the nearest as the crow flies: in Lift after lift a man on the far side of the compound’s wall was given the legs, could never come round, and the man at the shoulders carried the casualty at a crawl, waiting for him.',
  'A second man who finds no way to his place says so and lets go, and the man at the shoulders carries on alone. Nobody is taken for the legs who has broken, has just come round from a blow or cannot walk; one who becomes so during the carry lets go.',
  'A man crossing to a new section after his own was broken up is not sent while he cannot go: broken, dazed from a blow, or able only to crawl. A man who broke and froze no longer reads “Joining …” while he lies there.',
  'Otherwise a man crossing is given his way once a second at most, when something has stopped him for a moment: a trip, a pin, the sand of a landing between rushes.',
  'Each of the two used to ask for a route every step, and in Lift after lift one carry alone cost twelve milliseconds a step from the sixth minute to the end. 7.8 hid most of that by keeping a man’s last answer for a second; now they ask once.'
 ],
  try:'PLAY → AIR ASSAULT → Lift after lift: watch the wounded carried in along the compound walls, and select a man of a section that has been broken up (his intent says who he is joining) as he crosses to the one that took him.'},
 {edition:'7.9',title:'Headroom',date:'2026-11-02',lines:[
  'The world is drawn in squares now, 64 m to a side. A frame draws only the squares the camera can see, and only the squares in view are checked for change, so a bigger, busier field costs what is on the screen rather than what is on the map.',
  'A building knocked down builds its own square again, not the whole field: on Lift after lift the frame it happens in went from 120 to 220 ms, a stall you could see, to 8 to 15 ms.',
  'On Lift after lift a frame costs about half what it did: zoomed in on a compound 6 ms of the processor instead of 13 and 9 of the graphics card instead of 16; through a man’s eyes 7 and 11 instead of 13 and 28, and the frames that stuttered (one in ten over 35 to 50 ms) are gone.',
  'The minimap draws the buildings and trees once and copies them, until something in the world changes.',
  'The picture is the same: compared pixel for pixel, only a few treetops seen through each other from above blend the other way round.',
  'This is room for more: buildings with more detail, props and a denser world can now be added without slowing every frame by what is off screen.'
 ],try:'PLAY → AIR ASSAULT → Lift after lift: zoom in on the airfield and pan about, or press I to look through a man’s eyes over the woods.'},
 {edition:'7.8',title:'Ways',date:'2026-11-02',lines:[
  'A route is a reading of the ground now. What a section knows of the enemy, the positions its men have seen and shouted, is kept as a map of what those positions can see, standing and crouching.',
  'Every man’s route reads that map at his own weight: a man who reads ground well goes further round to keep out of sight, a recruit goes straight. Where he is seen walking but not crouching he keeps his head down and goes through at a crouch.',
  'The side learns the ground. Where its men are hit or killed is remembered for most of the fight; where they lay pinned, or had rounds crack past them with nothing between them and where it came from, for a minute. The next man goes round.',
  'Long routes are planned coarse first on the same map and walked a leg at a time, so a man a hundred metres from his section sets off toward it at once instead of searching the whole airfield and giving up. A man keeps his last route for a second instead of planning it again every frame, and one whose search found no way asks again a second later.',
  'In Lift after lift (ten minutes, headless) the men’s routes to their places that found no way through fell from 514 to 39, and what routes cost in a step from 1.5 to 0.3 ms; the ten minutes ran 17% faster.',
  'A man reads his section’s picture, not the commander’s: cut off from his section he knows only what he has seen himself until he joins one. The section’s own route and the flank are planned on the commander’s picture, as before. Vehicles, the infected and the townspeople read nothing yet.',
  'With V (the debug view) the tactical map tints the ground your side believes is watched red, the ground it has learnt is dangerous amber, and rings the positions it believes it is watched from. Off (S.waysModel.on=false in the console), every battle is the one 7.7.1 fought, to the bit.'
 ],
  try:'PLAY → AIR ASSAULT → Lift after lift: press V as the first lift lands and watch the red spread as the frames are reported, and the men take the lanes between. Or a skirmish: select a man far from his section and watch his route bend round the ground his section knows is watched.'},
 {edition:'7.7.1',title:'Working parts',date:'2026-11-02',lines:[
  'Every gun works the way that gun does when it fires. A pistol’s slide is thrown back and run home by its spring; a rifle’s bolt carrier moves on the gun’s own cycle, longer on a Kalashnikov than on an M4, and the charging handle goes with it where it is part of the carrier (a Kalashnikov, a Dragunov, an M14, the M1014).',
  'Bolt-action rifles are worked by hand after every shot: his hand comes off the grip, lifts the handle, draws the bolt back (the case flies out at the end of it), pushes it home and turns it down, at his own pace, a recruit’s slower than an expert’s. A pump gun is racked, the fore-end back and home with his hand on it.',
  'Hammers. A 1911’s is cocked between shots, and the slide pushes it past full cock as it goes back; a Beretta’s is let down after a lull. A revolver’s hammer comes back with the trigger as his next shot comes due, the cylinder turning a chamber, and falls on the shot. An RPG-7 is carried with its hammer down and thumbed back to fire, and once it has fired the tube is empty.',
  'Machine-gun belts are drawn across a link a shot, and swing. The M107’s barrel runs back an inch into the rifle, a tank’s gun recoils into its mantlet, and the Saw’s barrels coast to a stop instead of snapping back.',
  'A townsman’s pump gun is drawn as a shotgun now, not an M4; an AKM as a Kalashnikov; the Kar 98k and the deer rifle as bolt guns. A magazine change no longer shows the bolt locked back unless the gun was empty, and a Kalashnikov’s dust cover stays on.',
  'It is drawing: every battle the men fight is the same to the bit. One thing you will feel: take over a man with a pump gun, an AKM, a patrol rifle or a deer rifle and you aim through that gun’s own sights, zeroed as it is; it was an M4’s.'
 ],
  try:'A skirmish: press \\ for the free camera and fly in close to a sniper, a machine gunner or a man with an RPG while they fire, or press I to look through a man’s eyes. In FIRST NIGHT, find a townsman with a pump gun.'},
 {edition:'7.7',title:'Clear view',date:'2026-11-01',lines:[
  'The battle gets the screen. The interface has three levels now, in the top bar: FULL (as it was), CLEAR (the new default) and BARE. CLEAR puts the rail behind ☰, folds the command deck to one row of your sections and orders (▴ opens the rest), and the status strip to a line. At 1440 by 900 a skirmish shows the battle on 81% of the screen, up from 53%.',
  'Every mission’s panel folds now. The tallies of Over the river, Lift after lift, Three trades, the hold, the stronghold and the horde sit in the right-hand column instead of over the tactical map. – folds one to its first line, × closes it to a chip in the top bar, and the chip opens it again. When the battle is decided, a folded panel opens for the verdict.',
  'Every other panel has the same fold beside its close, and keeps its heading when folded. What you fold and close is kept in this browser.',
  'Night. The theme button in the top bar is AUTO, NIGHT or DAY. On AUTO the interface goes dark at dusk and at night, by the battle’s own light. In the night reconnaissance the panels were sixty times brighter than the battle under them; now they are about as dark as it is. Every screen goes dark with it, the play hub and the campaign console included.',
  'Keys: ; puts the interface away and brings it back (Escape brings it back too); Shift+; goes between FULL and CLEAR.',
  'The readout at the top of the screen no longer carries the last battle’s words into the next: a lift after a horde battle showed the horde’s clock, and a battle with nothing to say there showed an empty box. It shows this battle’s words, or nothing.',
  'It is all presentation: every battle is the same to the bit.'
 ],
  try:'PLAY → AIR ASSAULT → Lift after lift: fold the tally with – and close it with ×. Then PLAY → SPECIAL OPERATIONS → Three trades → Nightwatch for the night, and press ; for the battle alone.'},
 {edition:'7.6',title:'Three trades',date:'2026-11-01',lines:[
  'Pararescue, SEALs and Rangers, and the line infantry they are measured against. They differ only in what the men know (skills, close-quarters schooling, medicine), what they carry (suppressed carbines, machine guns, thermal optics, aid bags with whole blood) and what they do on contact. Same rifles, same plates, same bodies.',
  'Jolly: an H-60 is down south-east of the mall, its crew alive, two badly hurt, the town coming. Two HH-60s go in; the low bird lands its team and waits, the high bird circles with its miniguns. A pararescueman packs a chest wound a buddy’s dressing only half holds, and runs in whole blood once the bleeding is stopped.',
  'Nightwatch: four men ashore from a boat in the dark watch the airfield’s air defence site from the woods. The leader picks a hide that sees it and keeps off the tracks people walk. Seen by the guard, the team breaks contact to the boat; found by the fuel farm’s pump man, the leader must hold him, and he will be missed, or let him go.',
  'Hard landing: a company jumps onto the runway at night from three C-130s, each platoon over its own objective. Rangers fight where they land; a line platoon assembles first. The airfield is secure when every objective is taken and nothing of theirs is fighting near the runway.',
  'Any trade can be sent on any mission, which is the point: the screen lists the trade each mission is for first. The H-60 is in the game now, with a minigun in each window and its exhaust behind the suppressors.',
  'Guns cycle where you can see it: every shot shows a frame with the slide or bolt fully back. A Kalashnikov’s charging handle slams back with each shot, an AR shows its bolt carrier in the port, and a pistol’s hammer and slide go with it, in first person too.'
 ],
  try:'PLAY → SPECIAL OPERATIONS → Three trades. Try Jolly with PARARESCUE, then the same seed with LINE INFANTRY, and watch the copilot’s blood on the panel.'},
 {edition:'7.5',title:'Lift after lift',date:'2026-10-30',lines:[
  'A new air assault on the airfield of Over the river. In the first year of the war the Foundry’s treaty frames have come over the water and taken it: four cells of them, S3s mostly and a few S5s, in the tower and the fuel farm, the terminal, the mall and the hangars.',
  'Zarechye’s air assault brigade comes to take it back in lifts: eight Mi-8s, 160 men at a time, four Ka-52s ahead of them, and six lifts to send. Before each lift its planners read the airfield for dead ground and put every aircraft down where no door, window or post of the works looks onto it. The first lift goes in whole on the tower.',
  'The brigade’s commander sends the next lift while he reckons he needs it: the frames he believes are still standing, at nine men to a frame in the first year, against the men he has on the ground. He holds it while he has enough, unless an objective with frames in it has too few men on it, and a battalion waits for all its aircraft. The panel shows his sum.',
  'Each aircraft carries an assault section, which forms up by a way in and clears the building, and a support section, which gives it fire. An assault that fails goes in again; when it is spent, the fire base goes in; an objective taken, its sections go on to the next. Men are spent as rounds are: it ends when the last frame is down, or the brigade has nothing left to send.'
 ],
  try:'PLAY → AIR ASSAULT → Lift after lift. As the first lift lands, THE TOWER on the panel; as the next comes over the river, RIDE IN.'},
 {edition:'7.4.4',title:'The door',date:'2026-10-30',lines:[
  'The transports’ door guns fire real bursts now. Since 7.4 the gunner fired one round a burst and sat out the rest of it; a burst is now a quarter to six-tenths of a second at the gun’s rate, twenty-five rounds or so.',
  'He holds his fire while one of his own is on the line, and the men just out of his door are in front of the gun. How wide a lane he keeps clear is his training: a metre for a novice crew, two for the best.',
  'Nobody sits in the doorway any more. The benches begin just aft of the door, so the men going out no longer climb over a man sat in it.',
  'The guns can run dry in a long raid now: 1,800 rounds is about seventy bursts, and the crews keep nothing back for the pickup yet.'
 ],
  try:'PLAY → AIR ASSAULT → Over the river; as BERKUT 1 comes in to land, RIDE IN or take THE DOOR GUN on the raid’s panel, and watch the gun and the men going out.'},
 {edition:'7.4.3',title:'Aboard',date:'2026-10-30',lines:[
  'You can ride in now. In Over the river, RIDE IN puts you in the eyes of the first assault’s machine gunner on BERKUT 1’s port bench: the cabin round you, the section breathing and looking about, the engineer at his gun, the ground going by through the door and the windows.',
  'The helicopters bank into their turns and nose down with speed as they are drawn now, on springs no quicker than a real one turns, and the view no longer judders between the battle’s steps.',
  'On the ground the door line gets up in its turn, walks up the aisle, waits a pace back while the man at the sill goes, kneels and jumps. You go out with your man and carry on in his own eyes; F makes him yours.',
  'B is a camera in the cabin’s back corner, and [ and ] go seat by seat. THE COCKPIT and THE DOOR GUN on the raid’s panel are the commander’s and the engineer’s eyes. STEADY VIEW (on) takes the sway out and darkens the edges in fast turns.',
  'It is all drawing: the battle is the same to the bit as 7.4.2’s.'
 ],
  try:'PLAY → AIR ASSAULT → Over the river; once BERKUT 1 is over the map’s edge, RIDE IN on the raid’s panel. B for the cabin camera, F once he is out.'},
 {edition:'7.4.2',title:'Heat',date:'2026-10-30',lines:[
  'The guard on the airfield has shoulder-fired heat-seeking missiles now, and the raid’s helicopters throw flares. A missile flies to the light its seeker sees and strikes whatever its path meets: nothing decides a hit.',
  'The seeker sees hot things: the back of an aircraft’s engines (brightest from behind, a twentieth as bright from the front), the flares, the fires on the apron. With a flare in its narrow cone it follows the flare down, and the aircraft flies on.',
  'A crew throws flares low over the airfield on the approach and the lift, and a salvo when it sees a launch, breaking toward the missile to turn the hot back of its engines away. A launch behind it, it does not see.',
  'The gunner is where the skill shows. The untrained man fires at the first aircraft he sees, nose on and too flat, and puts the missile in the ground in front of him. A trained man waits for the tail and does not fire into flares; the best pick the aircraft that is landing or lifting, and move before the gunships come for them.',
  'When the raid has the case, the aircraft come to the man carrying it, and the wounded are carried to the aircraft. In 7.4.1 a section with the case dragged its wounded away from a pickup 290 m off, and the aircraft left without it.',
  "Twelve raids on 7.4.1’s seeds: the guard fired 13 missiles in 7 of them and hit nothing. Nearly all went at the gunships running in on the posts, whose warners see a launch at once; every one ended on a flare. The raid won 3 (7.4.1: 2) and lost fewer men, about 8 a raid against 11."],
  try:'PLAY, AIR ASSAULT, Over the river: the gunner beside the tower’s post, the flares on the approach, and THE MISSILES on the raid’s panel. Try “No missiles” and “Flares held back” on the river’s screen.'},
 {edition:'7.4.1',title:'The plan',date:'2026-10-30',lines:[
  'The raid on the mall has a plan now, made by its commander before take-off from the mall’s plan and what he knows of doorways. The mall has no windows: it sees out only through its doors, so the ground round it is either in some doorway’s view or dead ground.',
  'How much of it he reckons a doorway sees is his fieldcraft. A novice thinks a door looks straight out; an old hand knows a man standing at a door sees half the world. The same mall gets a different plan from each.',
  'From that reading the helicopters come in by routes the doorways and the guard’s posts see least of and put down in dead ground. The assault forms up against the wall beside a staff door and goes in by it, the support takes the terminal’s windows, and a cut-off lies hidden where it can see the back doors.',
  'Each section knows its part before take-off and does it on landing. In 7.4 two sections waited for orders the commander could not send through the walls, and sat where they had landed. The helicopters overhead now pass the radio traffic on.',
  'A section about to cross ground a doorway or the enemy can see puts smoke on it first. One shot at from a doorway calls a gunship onto it, and the cannon goes where the caller says, as near as he could tell.',
  'The gunships were hitting themselves: their own 30 mm shells burst a couple of metres out of the muzzle, inside the aircraft’s own outline, and every run ended with the escort peppered by its own fragments. Fixed.',
  'Twelve raids against 7.4’s twelve, on the same seeds: the raid won 2 (7.4: none) and had the case at the end in 6 (2); the case got away in 2 (4). The aircraft lost fell from 10 transports and 6 gunships to 2 and 1, and the men flown out from about 2 a raid to 7.'],
  try:'PLAY, AIR ASSAULT, Over the river. Watch the back of the mall when the post’s officer carries the case out, and the staff doors on the north side when the assault goes in.'},
 {edition:'7.4',title:'Over the river',date:'2026-10-29',lines:[
  'A raid by helicopter on the largest map yet, 2.2 by 1.5 km: an airfield on the Vir with aircraft parked on its apron, a big mall across the road, the edge of a town, fields and pine woods.',
  'Zarechye’s air assault comes low over the river in four Mi-8s with two Ka-52s ahead of them, puts down among the burning aircraft, and rushes the mall for the post in its security office and the case of codes in it.',
  'Helicopters are made of parts now, and the battle’s own rounds find them: the cockpit and crew, the cabin and the men sitting in it, two engines, the gearbox, the blades as they turn, the tail rotor and its shaft, the fuel tanks.',
  'What fails decides what happens: one engine and it limps home, both and it autorotates down, the tail rotor and it spins in, a tank and it burns. A man on the ground has to lead a helicopter crossing at fifty metres a second; how wrong he is depends on how good he is.',
  'Nothing after take-off is scripted. The gunships run in on what they can see, and their rockets go where rockets go: parked aircraft, bowsers and fuel tanks burn for half an hour, and the black smoke blinds whoever is downwind.',
  'The post’s officer decides for himself whether to hold, burn the codes, or carry the case out of the back of the mall. The town’s quick reaction force comes when the barracks have heard and turned out, by road, and a gunship or an ambush may meet it there.',
  'RIDE IN puts you in a transport’s cockpit, low over the fields, or at its door beside the gunner.'],
  try:'PLAY, AIR ASSAULT, Over the river. Try RIDE IN on the way in, then THE APRON as they land, then THE MALL.'},
 {edition:'7.3.3',title:'Carried out',date:'2026-10-29',lines:[
  'A hostage hit while he was being led out of the Stronghold used to stay in the house, and so did everybody behind him in the file. Now he is left where he lies, the others are taken out, and a man of the team goes back for him and carries him out: dragged, over the shoulders, or between two, as his wounds and the fire allow.',
  'The team’s casualty point is where it formed up, outside the house, not in a room of it; and the result counts a hostage carried out as out (2 of 2 hostages out, 1 carried).'],
  try:'PLAY, CLOSE QUARTERS, The Stronghold: the militant cell or soldiers, where hostages are most often hurt. Watch the way out once the house is taken.'},
 {edition:'7.3.2',title:'One master',date:'2026-10-29',lines:[
  'The guard with the hostages had two masters. The Stronghold kept him with them and told him to watch their door; the house’s defence also gave him a post at a window across the room, and he watched that window from where he crouched. Now he is left to his own work, as the deeper house defence already left him, and with nothing happening his eyes are on the door.',
  'It changes less than you might think. Most of his waiting is spent turning to what he hears, the footsteps, the door going in, the shouts, and that is where he is looking when they come.'],
  try:'PLAY, CLOSE QUARTERS, The Stronghold: robbers or the cell. Watch the guard in the hostages’ room before the assault arrives, and then when it does.'},
 {edition:'7.3.1',title:'Eyes on the door',date:'2026-10-29',lines:[
  'In the Stronghold the men holding the house could see nothing. Told where to keep their eyes, they were given a place where the game reads a direction, and their eyes went blank at the first look: the guard with the hostages within his first second, nearly half the others once they heard the assault coming. They fought by ear. Now they watch, and see the men who come in.',
  'The house is a harder place to take. The assault is hurt or killed about twice as often, robbers hold the house about half the time where they mostly lost it, and a section of soldiers fights it as one. The frightened still give up, and a guard who sees six men in plates in his doorway now often does.',
  'Hostages can be hurt. They were held as prisoners, and the game never let anything wound a prisoner; now a stray round, a grenade, or a guard who turns on them does what it would. A militant cell, which came to die, kills nearly a third of its hostages; robbers and desperate men almost never do.'],
  try:'PLAY, CLOSE QUARTERS, The Stronghold: soldiers or the cell holding the house against infantry or SWAT. Watch the guard in the hostages’ room, and the windows.'},
 {edition:'7.3',title:'At the double',date:'2026-10-29',lines:[
  'Battles run faster. A step of a 331-man battle takes 15 ms where it took 38, a night fight of 85 men 4 ms where it took 9; the more men, the more it helps. Big battles keep closer to real time, and leave more of each frame for drawing.',
  'Nothing about the fighting has changed: every battle is the same battle to the last bit, with the same shots, the same wounds and the same choices. The men look, think and aim as often and as carefully as before. Only the bookkeeping under them is quicker: the biggest part is that every man is now laid out in memory the same way, so reading anything about a man is quick.',
  'Battles fought out of sight start at once. The ops room and the Household’s trials no longer wait two or three seconds while a battle loads: a spare is loaded while the page is idle.',
  'The battlefield is drawn with less waste, about a fifth less of each frame on the processor with three hundred men on the map.'],
  try:'Any big battle: a large map with several companies, from the map or through a man’s eyes. The ops room (PLAY, A BATTLE, THE OPS ROOM) starts its battle the moment you walk in.'},
 {edition:'7.2.1',title:'Smoke, as it looks',date:'2026-10-28',lines:[
  'Smoke is drawn as what it is: one body of air with smoke in it, not a grid of glowing puffs. The tops are bright where the sun reaches them and the bellies grey, the edges thin and torn, and a screen streams out along the wind in streamers that merge downwind.',
  'What you see through is what the men see through. The picture adds up the smoke along your line of sight by the same rule their eyes use, so a man hidden in a screen is hidden to you too. The old puffs showed as little as a sixth of the smoke that was there.',
  'Thin smoke breaks into separate puffs with clear air between them; thick smoke is continuous, with lumps on top. The billows ride the wind and slowly turn over. Its shadow falls on the ground beside it when the sun is out, and soot from a burning vehicle is dark.',
  'At night smoke has no light of its own: it is a dark veil, lit only by what burns or flares near it.'],
  try:'Any battle with smoke in it: a section screening its move, a vehicle firing its dischargers, a burning building. Look from the map, then take a man’s eyes (I) or the free camera (backslash) and look at the screen from the ground.'},
 {edition:'7.2',title:'The ops room',date:'2026-10-28',lines:[
  'A command centre. The operations room at the base has screens now, and a battle fought in the background to put on them: a company fight in the woods, at full detail, while you stand in the room and watch it.',
  'The wall shows what headquarters knows, not what is true: the enemy as it was reported up the net, each report fading with its age; every section where its last SITREP put it, with how old that SITREP is; the radio as it was heard, theirs marked intercepted.',
  'Two screens are cameras, and show what they look at: the drone over the newest contact, and a section leader’s helmet, his facing up, with what his own eyes and ears have.',
  'A screen on each desk follows one section and its own net, and the map table is lit as a plot table. At night the screens glow in the dark room.'],
  try:'PLAY, then A BATTLE: THE OPS ROOM. Walk about with the free camera (W A S D, drag to look; the backslash key leaves it).'},
 {edition:'7.1',title:'The Seed',date:'2026-10-28',lines:[
  'Smoke is a cloud now, not a circle. A canister builds over a few seconds, the wind carries it off in a plume, it lies thick near the ground and thins as it goes, and in calm air it pools. One grenade screens one line of sight, not a ring round it; a man lying in it is hidden long before a man standing.',
  'Fires smoke. A burning building or vehicle puts up a dark pall that drifts downwind and blinds what it crosses, and plaster dust hangs where walls come down.',
  'Men who know cover know a hedge from a wall. An untrained man still dives behind the nearest hedge or tent; a trained one looks for brick, sandbags and earth that stop a round, and special forces almost always find it.',
  'Rounds skip. A shot that meets brick, stone, wood or steel at a shallow angle glances off instead of going in, the harder face turning steeper strikes, and a slow round skips more readily than a fast one.',
  'A trial fought unseen in the Household runs off the page, on its own thread, so the screen never freezes while it is fought. It takes a second or so longer to start.'],
  try:'Play any battle in wind and throw smoke, or set a building alight, and watch it drift. The House or the Stronghold for rounds off brick. The Household: TRIALS, FIGHT IT UNSEEN.'},
 {edition:'7.0.21',title:'Mending',date:'2026-10-27',lines:[
  'The Hold works again from its own screen: every stand, from the village at the churchyard to the last knight on the bridge, stopped before it began, because the setup form\'s choice of coast for a beach landing was being read as a fight from the Old Coast. Duels, Old Coast fights and the battles on Play were never touched by it.'],
  try:'The Hold: "The gate" or "Four on the bridge".'},
 {edition:'7.0.20',title:'The Foundry',date:'2026-10-27',lines:[
  'A new army, and not of men: the Foundry, the arms works on the middle Vir that nobody could switch off. Its frames are plated alloy. Rifle rounds spark off their chests; they are never suppressed, never tire, take no prisoners and make sure of the men they put down.',
  'Three generations of them: the treaty frames, shaped like men with their brains in their heads; the works\' own frames, which a head shot only blinds; and the Hound, low on four legs with a turret. Plasma rifles, a rotary gun, and a 12.7 mm rifle no man could fire standing.',
  'Every part of a frame is its own. A knee that is hit stops and the leg drags; a holed line bleeds amber and the joint dies; a .50 takes the limb off; a breached cell vents and burns. The pieces come off and lie where they fall, and a frame without its legs crawls on and fights.',
  'What stops one: the joints and the optics, armour-piercing rounds, the .338 and the 12.7 — and luck. Men learn it over the years of the war: in Year One ball and head shots, by Year Nine AP in every 7.62 and .338, an M107 in each section, and men taught where to aim. They take up the Lances and Spikes of the dead frames.',
  'Each side\'s size, the Foundry\'s make-up and the men\'s kit can be set by hand, and the year sets them all at once.'],
  try:'Play, THE FOUNDRY: "Hound hunt" at night, or "The first crossing". Or set it up yourself under 04 / FORCES with the Foundry against any army and a year of the war.'},
 {edition:'7.0.19',title:'Struck',date:'2026-10-26',lines:[
  'A round that hits metal now sounds like a round hitting metal, not a bell: a post gives a hard spak and a short clang, a container\'s side a pank with a tinny ring, a lorry\'s cab or a car\'s door a dull tchunk with its trim knocking, a carrier\'s hull a sharp spak and a low knock. Battlefield metal is bolted, painted and loaded, and that takes the ring out of it at once.',
  'Planks, boards and doors crack and knock instead of playing a xylophone\'s note, and a round off a helmet is a short tok over a dull thump, not a ping. The hits are sharper and shorter than the old rings, so they sit in the battle rather than over it, and one close by no longer pulls the rest of the battle down with it.',
  'Men speaking out loud use the old voice again (the radio\'s, made ahead of time) instead of the new one, and every shout, mate\'s call and drill call is now said wholly in it. Before, words it lacked were filled in, word by word, by a higher synthetic voice, and with the radio switched off every word was. The WORDS captions now keep time with a fast shout.'],
  try:'Any battle with vehicles: stand the camera close to a lorry or a carrier under fire, or by steel posts on a beach landing, and listen to the hits. For the voices, a house assault heard from the next room, or a section making contact.'},
 {edition:'7.0.18',title:'Engines',date:'2026-10-26',lines:[
  'Every vehicle\'s engine now works as hard as the vehicle does: it idles standing still, labours up a slope, through mud and against a wall, roars as a tank pivots on the spot, climbs through its gears as it pulls away and drops at each change. A tank you drive answers your foot.',
  'A knocked-out engine runs down and stops; a stalled one cranks and catches when a crewman gets back in; a hit one misfires. Patrol cars, landing craft, hovercraft and swimming amphibians run at the speed they are going.',
  'Helicopters are heard at last, landing\'s and outbreak\'s alike, and every vehicle and aircraft drops in pitch as it passes; the siren wails for as long as it is on.',
  'And this week\'s new sounds now play well together: in a big firefight you hear the far rounds strike from the first shot on, a man\'s own rounds no longer crack in his ears when you look through his eyes, and one man says one thing at a time, never cut off mid-word by a louder grid read-out.'],
  try:'In a skirmish select a Basilisk, press I to look from it and F to take the wheel; hold W, then stop and turn it on the spot with A. Or a landing from over the horizon, as the tilt-rotor and the hovercraft come in.'},
 {edition:'7.0.17',title:'Crack',date:'2026-10-26',lines:[
  'A round going past you now cracks from where its shock wave was really sent: ahead of you and off to the side, not from the man who fired it, so the crack points the wrong way, as it does in the field. Then comes the thump of the shot from the shooter; the gap between them tells you how far off he is.',
  'Every gun cracks as its round flies: a 5.56 snaps, a .50 whips, a tank\'s shell booms, and a round that has slowed to the speed of sound far downrange gives a dull pop. Slower rounds only zip past close by, and fragments whirr.',
  'A round that lands beside you is heard in the order it happened: its crack, then its strike, both timed from the moment it was fired.'],
  try:'Through a man\'s eyes (POV) in a skirmish while the other side\'s machine gun is firing at your section, or stand a man a few hundred metres down a range and listen for the crack before the thump.'},
 {edition:'7.0.16',title:'Report',date:'2026-10-26',lines:[
  'Every gun now has its own report, made from what it fires: the AK-103 and the G3 no longer tick belt links like a machine gun, the combat shotgun booms as a 12-gauge instead of a pistol, the 75 mm guns sound smaller than the 120 mm, and the RPG-7 bangs out of its tube before its rocket roars away.',
  'Big guns carry and small ones die out: a tank gun fills the ear a kilometre off, a pistol is a pop at three hundred metres. In front of a muzzle a report is harder and brighter than behind it.',
  'A suppressed rifle is a cough with its action loud beside it, and the first round from a cold can pops.'],
  try:'A skirmish of LEGION against MILITIA, zoomed in on a machine gunner: listen from in front of him, then from behind.'},
 {edition:'7.0.15',title:'Out loud',date:'2026-10-26',lines:[
  'Men talk and shout where they stand, not in your ear: a stack\'s STACKED and GO, a man\'s CONTACT, TWO O\'CLOCK to his mates, a held man\'s HELP, two men without radios shouting across a street. The radio keeps only what went by radio.',
  'A shout sounds like a shout: higher, harder and brighter, its vowels stretched, and louder still over gunfire. From behind him it is duller; through a partition it is a murmur, and clear in the doorway.',
  'WORDS, beside RADIO, shows the words as your ear makes them out, and from above how many of his own heard the call. Soldiers no longer speak in a woman\'s voice, as half of them did.'],
  try:'A section clearing a house with the view close over the next room, or a skirmish with the camera low over a section as it makes contact.'},
 {edition:'7.0.14',title:'Strike',date:'2026-10-26',lines:[
  'Rounds now land with a sound. A burst into the dirt thuds and sprays around you, where it used to be silent; a round into a man is a wet slap, into his plate a crack, off his helmet a ping; concrete cracks and grits, brick crumbles, a plank knocks, a hedge rustles, water plips, snow swallows it.',
  'A bigger round is a bigger, lower blow: a .50 on a wall is a heavy thump where a pistol\'s is a sharp tap, and a round that comes in flat scrapes rather than thuds. A round that glances off steel whines away, higher as it comes towards you and lower as it goes.',
  'A kicked door bangs. A door opened by its handle clicks and creaks, quietly enough that you hear it only close by.'],
  try:'A skirmish with the camera close over men under fire, or THE STRONGHOLD as the breachers reach the door.'},
 {edition:'7.0.13',title:'Tap',date:'2026-10-26',lines:[
  'Every sound now plays at the moment the battle made it. A machine gun keeps its beat at double speed and through a slow frame, where its rounds used to limp, or land two as one and then leave a hole.',
  'In a big fight the loudest sounds hold the voices and the faint give way. A police siren wails instead of firing a carbine every two seconds; a stoppage is a dead click, a taser crackles, a landing craft\'s ramp clanks into the surf.',
  'The first shots of a new battle no longer stall the picture: the sounds are made in the background while the battle starts.'],
  try:'A skirmish at 2x speed with a machine gun firing near the camera, or FIRST NIGHT when a patrol car comes in with its siren on.'},
 {edition:'7.0.12',title:'Metal',date:'2026-10-25',lines:[
  'A round that hits metal now sounds like metal. Steel (a fuel bowser, a generator, a rack, a bridge) pings high and rings on for a second or two; the side of a truck or a car booms and rattles; a carrier\'s or a tank\'s armour gives a low, long tonk. Before, all three were the same short hiss with a pitch in it.',
  'Each strike rings at the metal\'s own notes, which are never quite in tune with one another, and no two strikes ring alike. It lands as loud as before; what is new is what you hear after it. Lorries, the patrol car, the Mule and the Jackal are sheet; anything with real armour is plate.'],
  try:'Any battle with vehicles: get near a lorry or a carrier under fire, or stand by steel while rounds go past you, and listen.'},
 {edition:'7.0.11',title:'At grips',date:'2026-10-25',lines:[
  'In the Hold, when one of the band is seized, his mates now go to him. Knights and men-at-arms send the two nearest, at once, round to the side of the man holding him, so a blow does not land across their friend; the rest keep their places. Townsfolk do as they always did: close up on the fight round him.',
  'Who goes, and how quickly, is what their people teach of fighting for a mate and how good each man is with a weapon, as much as his fear leaves him.'],
  try:'PLAY, The Hold: knights against the dead, then townsfolk, and watch what happens when one of them is grabbed.'},
 {edition:'7.0.10',title:'The call',date:'2026-10-25',lines:[
  'Soldiers call their contacts. A man who sees the enemy shouts it: "CONTACT, TWO O\'CLOCK, 200, MACHINE GUN!" from a man who was taught to give a clock and a range, "CONTACT LEFT!" from one who was taught less, "THERE!" from a recruit. It is a real shout: his mates hear it or miss it under the gunfire, and the enemy hears it too.',
  'A mate who hears it believes what the words say, not where the enemy really is: a clock and a range put him close, "LEFT!" only roughly. He turns his eyes there, goes firm on it if he was walking, fires on it if it is close enough to be a place, and the drilled pass it down the section.',
  'A call is a shout: close to the enemy, and at night above all, it gives a section away.'],
  try:'Any battle: listen for the contact calls when a section first sees the enemy, and watch the men who heard them turn.'},
 {edition:'7.0.9',title:'Smoke and steel',date:'2026-10-25',lines:[
  'A pistol\'s slide now goes back and comes home on every shot, and a rifle\'s bolt carrier does the same at its ejection port, in the world and in first person. At full speed it is a flick, as it is to the eye; slow the battle down and you see the whole stroke.',
  'A pistol that runs dry stays with its slide locked back until it is reloaded, and so does an M4\'s bolt; a Kalashnikov\'s does not.',
  'Every round leaves a puff of smoke at the muzzle, and a barrel that has fired a long string smokes on its own while it cools: steam, white, in rain, snow or winter.'],
  try:'Any battle with the free camera (\\) close to a man firing: watch his pistol\'s slide, and the barrel after a long burst.'},
 {edition:'7.0.8',title:'Go firm',date:'2026-10-25',lines:[
  'Soldiers no longer walk past a mate\'s fight. A man on his way somewhere who sees the enemy, or sees or hears a mate of his section firing, stops at the nearest place with cover and a view of it, gets down and fires: the drill for contact. It takes a drilled man half a second; a recruit takes longer, and may walk on, or drop flat and do nothing if he is frightened.',
  'How well he does it is what his army taught him of the drill and how much of it he has practised, as much as his fear leaves him. Across nine battles, the share of time a man in a fight had no mate helping him fell from 79% to 68%, and there is more fighting in every battle.',
  'Big battles run a little slower for it, because more men are firing.'],
  try:'Any battle: watch a section moving up when one of its men opens fire, and the men round him stop and join in.'},
 {edition:'7.0.7',title:'Holding in depth',date:'2026-10-25',lines:[
  'Men who were taught to hold a house now hold it from the inside out: their leader reads the ways in to what they are holding (the hostages\' room, or the room deepest from the enemy) and puts men on the far side of the rooms along them, off the line through the door and in the dark, where a man coming through sees the room before he sees them.',
  'As the assault takes rooms they fall back a room at a time; soldiers fire through a thin wall into a room the assault is in, but never into one where their own people or the hostages are.',
  'Robbers and desperate men were never taught any of it: they still stand at the windows facing the street. A militant cell knows a little; soldiers know it well.',
  'Fixed: soldiers holding a house threw grenades through doorways and windows with their own men beside them, and the fragments came back among them. A man taught what stops fragments now keeps his grenade when his own are near him.'],
  try:'PLAY, CLOSE QUARTERS, The Stronghold: SWAT against soldiers, then against armed robbers on the same seed, and watch where the holders stand when the door goes in.'},
 {edition:'7.0.6',title:'Sooner',date:'2026-10-25',lines:[
  'THE HORDE comes sooner: one to three minutes before the first of them, by default and in every battle offered at a click (two for the village, one for the patrol cars, three for the platoon with its wire and mines). The form offers one, two or three minutes.',
  'The horde\'s tally in the corner now has a minimise button, which folds it to one line (the time, who is standing, how many are down and in the town), and a close button, which leaves a small chip to open it again. Your choice is remembered, and the tally opens by itself when the battle ends.'],
  try:'PLAY, A BATTLE, The Horde: The village, by day. Press the minimise button on the tally.'},
 {edition:'7.0.5',title:'The Horde',date:'2026-10-25',lines:[
  'New mode, THE HORDE (Play, A battle): a horde of the infected walks in from one side of a town drawn for the battle, from a hundred of them to thousands, and you have minutes before the first of them get there. Survivors, police, guardsmen, infantry or special forces, untrained to elite, with the kit they would have: the presets start at a click, and every detail is on the form.',
  'Their leader reads the ground by what he knows. A townsman picks the house that feels safe and puts everybody at the windows facing them. A trained leader counts doors and windows, looks for a field of fire and a way out, bars what nobody will hold, posts every side and keeps a few back, with a line, wire and mines outside if he has them. The tally shows what he did not think to count.',
  'The horde walks on across the town unless something draws it, and every shot is heard: trained men hold their fire while it is only going by. The fast ones, when there are any, come first; the rest wait at the edge of the town for room (how many it holds at once is on the form).',
  'THE CITY\'S EDGE: a company dug in across a highway out of a lost city, tanks in the line and the guns on call, the last refugees still coming up the road, the press behind the line, and ten thousand of the slow dead. It holds until they are on it; if it breaks, it goes back through the town. After the Battle of Yonkers in World War Z.',
  'Fixed in every battle: a grenade whose thrower was killed as he threw it, or who could not get the throw away, no longer vanishes with its pin out: it falls live at his feet, or the pin goes back in. Men with night goggles keep them up at dusk, when the eye sees better than the tube, and put them down when it is dark.'],
  try:'PLAY, A BATTLE, The Horde: The village, by day. Then the same seed with the townspeople trained (HOW GOOD). Then THE CITY\'S EDGE.'},
 {edition:'7.0.4',title:'The way in',date:'2026-10-25',lines:[
  'In The Stronghold the team\'s leader now chooses how to go in, from what he knows of buildings and of breaching: every door, and every window a man can climb through, priced in the seconds it will take to reach the hostages. Special forces find the window of the hostages\' own room and go in by it, one man at a time; a patrol sergeant goes to the door nearest the street.',
  'Inside, the team goes straight to the hostages by the quickest way, and passes through the corridor instead of clearing it like a room.',
  'Fixed: the operators stood beside the door they were blowing in, and the charge could kill their first man; now they stand off along the wall.',
  'Also fixed: nobody of the assault walks a cuffed robber out while the hostages are still waiting; a team that has called it off goes back in once nobody is holding the house; the holders no longer throw a grenade out of a window when its fragments would come back in on their own.'],
  try:'PLAY, CLOSE QUARTERS, The Stronghold: special forces against robbers by day, then SWAT on the same seed. The first event in the tally is the leader\'s way in, and what the others would have cost him.'},
 {edition:'7.0.3',title:'The Stronghold',date:'2026-10-24',lines:[
  'A new match under CLOSE QUARTERS: a squad against a squad in one house, drawn for the match (a cottage, a house or a villa: rooms off a corridor, shut and locked doors, stud walls a round goes straight through and one brick wall it does not, a garden and a car on the drive), with up to four hostages if you want them.',
  'Who comes for it: SWAT, special forces, an infantry section of today or of 1944, or three patrol officers. Who holds it: armed robbers, a militant cell, soldiers, or a desperate man. Each side is the game\'s own men, as good as their training: the assault stacks, breaches (ram, shotgun, strip charge or a boot), throws its stun grenade and goes in; the holders post the windows and the doors.',
  'The man guarding the hostages chooses when the door goes in, from who he is: he fights the door, takes a hostage as a shield, hides, gives himself up, or (only the most committed, when it is over) turns on them. Nobody of the assault fires with a hostage in his line; at a shield, only a man good enough for the head shot fires.',
  'Inside is dark by day now: rooms get only what comes in through their windows and doors, the corridor least of all, and a muzzle flash lights the room it is fired in. At night the lamps are on unless the power is cut. Listen close over the house: you are in the room under the view, the next room comes through the wall, and shots in your own room ring off its walls and leave your ears ringing.',
  'Fixed in every battle: men outside a house no longer fire into the room their own team is going into, nobody fires through his own wounded lying in front of him, and a drilled man looks away from his own stun grenade.'],
  try:'PLAY, CLOSE QUARTERS, The Stronghold: try The dark house, then The cell, at night.'},
 {edition:'7.0.2',title:'The free camera',date:'2026-10-24',lines:[
  'A camera that belongs to nobody. Press \\ (or FREE CAM among the view tools) on the map, in a man\'s eyes, on a duel\'s film camera or in a replay, and fly it anywhere: W A S D along the way it looks, E and Q up and down, SHIFT for faster, drag to look, the wheel for the lens (14 to 200 mm).',
  'Its speed is its height: a walk at a man\'s eye, a fast car fifty metres up, so the same keys creep along a hedge or cross the valley. It flies while the fight is paused or slowed, so SPACE gives you a still moment to walk round.',
  'I drops you into the eyes of the man nearest the middle of the picture; \\ or ESC takes you back to where you were. H hides the help for a clean picture.',
  'L (or FILM LIGHT) puts the duel\'s light on any battle: a low sun, every man\'s shadow cast, haze, the sky and the grade.'],
  try:'Any battle: SPACE when the shooting starts, then \\ and fly in low behind the firing line; press L.'},
 {edition:'7.0.1',title:'The Old Coast, reviewed',date:'2026-10-21',lines:[
  'A review of The Old Coast fixed seventeen mistakes, among them: a fight after a raid that never ended, a lost story with no way back to a new world, dead prisoners paying ransom, a man of the parish with three different talents, and a raid that could be fought again until it went well.',
  'A fight you stop watching is now fought out from its own seed and written once, so the book always holds what happened.'],
  try:'THE OLD COAST: a raid by night, then THE GATEHOUSE and THE BOOK.'},
 {edition:'7.0',title:'The Old Coast: The Parish',date:'2026-10-21',lines:[
  'New mode, THE OLD COAST (Play, Close quarters): your household holds a small English post in Normandy, 1424-1450. Hire men, train them week by week, arm them, and ride across the river to raid the French parish.',
  'The land is grown the way such land grew: rivers that find their own valleys, churches on the spring line, a moated manor on the clay, sunken lanes, a ford that closes when the river is up, streets with gaps where the plague emptied houses. Every person in it is someone in the parish register.',
  'Fights end by men: a man yields when he reckons he must and believes he will be taken alive, and a frightened man runs home by the road he knows. The bell brings the parish in. After the fight there is the field: the wounded taken or tended, the dead stripped, the beasts driven home before the hamlets come.',
  'Ransom is arithmetic on a real estate: you ask what you believe he is worth, his people pay at the feasts only what they can raise. Every taken thing keeps whose it was, and THE BOOK keeps every fight to watch again.',
  'This is the first stage. Raids at dawn against a roused parish usually fail; by night they often do not.'],
  try:'Play, Close quarters, THE OLD COAST: found a household, hire at THE MARKET, a week, then THE PLAN: a raid by night.'},
 {edition:'6.9',title:'Mates, part 1',date:'2026-10-21',lines:[
  'The first part of making soldiers fight together. Measured first: three times in four, a man with an enemy in front of him had a mate who could see it and nobody helping. This part fixes the defects behind some of that; the bigger part (calls that carry where the enemy is, going firm when a mate fights, fire for a mate) is next.',
  'A man whose shot is blocked by a mate now steps the short way to a clear line and stays there; before, his own drill pulled him back at once. A drilled man does it in under half a second.',
  'Men go out to a wounded mate when no enemy they can see covers the way, not whenever any enemy is in view at any range. In the Hold the band tends its wounded between blows, and a man who stood just out of reach steps in.',
  'In the trench, men take the fire steps along the trench without crossing each other. A man on his own quiet kill turns to help a mate who has been grabbed.'],
  try:'Any battle: watch a man masked by a mate step aside to fire. The Trench. Among the infected: The siege. The Hold: soldiers or townsfolk against the dead.'},
 {edition:'6.8',title:'Harness',date:'2026-10-21',lines:[
  'Armour is now pieces a man wears: a bascinet and its visor, a breastplate, couters, greaves and the rest, each with its own steel and straps. A full harness made to a man weighs about 25 kg, and the steel on his arms and legs tires him more than the steel on his chest.',
  'Armour takes damage that stays: plates dent, mail rings break, a cut strap leaves a piece hanging, a heavy blow turns a helm on his head. In the Household the armourer mends it between weeks.',
  'A harness fits the man it was made for. A ploughman in a dead knight’s plate is slower, tires sooner and looks out through a slit below his eyes.',
  'The visor is a choice: down, he breathes and hears worse; up, his face is open. Trained men drop it as a foe closes and lift it to breathe once clear.',
  'Men who know wrestling throw a man in harness to the ground and finish him with the dagger in a gap, as the old fight books teach. Between equals, both counter and keep their swords.',
  'Arming is something you can watch: each piece in the old order, every strap timed, faster with a squire. A dead man’s harness can be stripped and worn by another.'],
  try:'The Household: TRIALS, the lists, to watch a man armed. Setup, scenario Duel, the duel yard: two knights in plate, or a knight against a brawler. The Hold: knights in plate against the dead.'},
 {edition:'6.7.6',title:'Fixed bayonets',date:'2026-10-21',lines:[
  'Bayonets get fixed. A trained leader calls "Fix bayonets!" before an assault, a bombing rush or a room, and his men fix them on the call; a man fixes his when the infected will reach him before he can shoot them down, or when he is nearly out of rounds. The bayonet goes with its rifle, and its weight at the muzzle costs a little steadiness.',
  'Hold the relay is no longer lost on every seed. The platoon used to creep, waiting to club walkers it could have shot, and its leader took the first rush for the rate and called it off short of the mast.',
  'Now a shot counts only the ground no mate has already woken, a good leader waits out the first rush, and once the mast is held each section takes its own arc round it. On some seeds they hold it; on one the relay sends.',
  'Going back from the pistol to an empty rifle means loading it, in one movement: no more going back to a rifle with nothing in it.',
  'A magazine is dropped only when the man\'s own hands miss the well: a frightened novice reloading on the move may drop one, then stops to change the next standing. A calm or trained man never does. The old die is gone.',
  'The AT gunner keeps his launcher in his hands while he believes armour is about. Men stand still for the acts that need it: kneeling at a body, first aid, passing a magazine, and stop showing an act\'s words once it is done.',
  'In the Hold, the band\'s best judge asks you before they break away, and says why in his own reckoning. A man who gives himself up lying down stays down with his hands out.'],
  try:'Among the infected: Hold the relay (seed 9). The Trench: the jumping-off trench before going over. The Hold: the court or the causeway with militia.'},
 {edition:'6.7.5',title:'Fixes',date:'2026-10-20',lines:[
  'A review of today\'s three updates found nineteen mistakes; all are fixed.',
  'Among the infected: a recovery that was called off no longer runs to the clock while the crew wait at the wreck; a section is no longer "found" in its first minute because nobody had fired yet; called off by air, the aircraft goes to the clear field the leader chose.',
  'Room clearing goes in on the bang again: since grenades became something the hands do, the stack had gone through the door with the grenade still in the thrower\'s hand. The trench bombers wait for theirs too.',
  'Smoke to screen a casualty is thrown before he is lifted. A man stripping a body stays at it. Nobody takes his rifle back up in the middle of treating someone.',
  'Drawing: one rifle per dead man, not two; no gun in a man\'s hands while it lies on the ground; magazines handed hand to hand, not to the feet; one scabbard in the Hold.'],
  try:'Among the infected: The downed crew, called off. Any room clearing with grenades.'},
 {edition:'6.7.4',title:'The House',date:'2026-10-20',lines:[
  'The House (one soldier, a house filling with the infected) had gone from about one win in two to none over four editions. Each step was found; three were defects, now fixed.',
  'He no longer clears the house room by room on his own. His own drill says a soldier does not clear alone, so he makes for the stair.',
  'An engineer strikes with what is in his hands. He used to go quiet "with the entrenching tool" and swing it between shots from the carbine in the same two hands; now it is the carbine\'s butt, or the spade once he has taken it out because the gun will not fire.',
  'Going quiet, he lets one come only while it is coming. He used to stand and wait minutes for one standing still six metres off.',
  'The house is won about one time in five or six now (13 of 72 seeds), not never. Being held by one of them still usually ends it, as it should.'],
  try:'Survival, The House: a few seeds.'},
 {edition:'6.7.3',title:'Kit',date:'2026-10-20',lines:[
  'Everything a man carries is on him and drawn where he carries it: a magazine in each pouch (an empty one shows its flap open), grenades on his vest, a knife, a first-aid kit and a tourniquet, a canteen, the radio, an engineer\'s spade on his pack, an AT gunner\'s launcher across his back, a sword\'s scabbard and a dagger in the Hold.',
  'Taking any of it out is something his hands do, timed from the man: a grenade off the vest, out, pin, ready (1.5 s elite, 2 s a frightened novice); a knife from its sheath; the spade off the pack and opened; a bayonet fixed; the launcher off his back; the first-aid kit before he treats anyone.',
  'Men pick weapons up. A dead man\'s rifle lands beside him. A man whose rifle is broken, or empty with nothing to feed it, puts it down, kneels, lifts the nearest one he has seen and checks it, slower for a weapon he does not know.',
  'Magazines change hands one at a time: knelt at a dead mate, out of his pouch and into his own; or handed across from one man to another. Before, they jumped across in an instant.',
  'Fixed: in the Hold, men who gave themselves up were drawn as brown and green boxes (the 2D map\'s figure over the 3D world). They are now drawn as men, hands up or on a knee with hands on their heads.'],
  try:'Any battle: watch a grenadier throw, or a man run dry near a body. The Hold: The castle court, militia against men-at-arms, for the men who yield.'},
 {edition:'6.7.2',title:'Hands and ways out',date:'2026-10-20',lines:[
  'Among the infected a soldier who had raised his rifle butt for a walker kept it raised for minutes, shooting and walking with it cocked over his shoulder. Now it comes down once the walker is down or gone, or he fires, and a man with a hunter in sight brings his rifle up onto it, sooner the better he is.',
  'A quiet team stays quiet only while it pays. Once the leader reckons they have been found, they walk with weapons free instead of creeping. The downed crew hold their fire and call on the radio when one has them, and a team that hears it runs. Operators carrying a man walk on while a mate covers them, and a man who turns ends the task: they no longer carry him home.',
  'A leader can give the job up. He reckons it from what he knows (ground made, what is coming against what his men put down, men hurt, rounds, the clock) and presses on, pulls back to try again, or calls it off by air or on foot to our edge. Under your command he tells you first and goes unless you press PRESS ON; CALL IT OFF is always there.',
  'In the Hold the band can break away to the rear when the gap cannot be held, leaving a rearguard: "got away after wave 3 with 5 of 8". BREAK AWAY and HOLD ON are on its screen.',
  'Changing weapons is something a man does: the rifle drops onto its sling, his hand goes to the holster, clears it, draws and presents; back again he holsters by feel (a novice looks). It takes an elite man about 1.5 s to his first aimed shot and a frightened novice 2.5 s. Magazines go in at the seat, carriers sling their rifles to lift a man, and the launcher man no longer flicks between weapons.'],
  try:'Among the infected: The downed crew and Hold the relay (WATCH, or your own command). The Hold: The causeway with militia. Any battle: watch a man draw his pistol close in.'},
 {edition:'6.7.1',title:'Fair yard',date:'2026-10-20',lines:[
  'Two fighters made alike in the old walled yard did not have even chances. Two knights in plate: blue won three fights in four. Two men-at-arms with arming swords: red won three in five. Nothing in the fighting did it; the yard did.',
  'Until one sees the other, each man heads for the middle of the yard, and the pillar stands there. Both were sent to the same spot beside it, its east face. The man who started on that side got there first, waited, and struck the other as he came round the corner.',
  'Now each goes to his own side of the pillar. The one who goes round it first still meets the other\'s point first, from either corner. These fights run longer: there is a wait at the pillar before one of them goes.',
  'A fighter with no build chosen is now a man of his side\'s people, as the yard always said, not his army\'s for the battle (blue\'s army is taller and heavier than red\'s).',
  'Alike fighters now win about half each from either corner, untrained fists to knights. The Melee Duel screen\'s yard was already even. Battles, the Hold against the dead and fights against the infected are unchanged.'],
  try:'Setup, scenario Duel, DUEL ARMS: The duel yard. Make both sides the same and play a few seeds.'},
 {edition:'6.7',title:'Household',date:'2026-10-20',lines:[
  'New mode, The Household (Play, Close quarters): up to eight fighters of c. 1400 that you keep. Hire them from a market of real people, each with a body, a past, a trade, a nerve and a wage.',
  'A man\'s skill is the practice he has done. Each week he works at the pell, at paired drills, sparring and wrestling; what he learns comes from what happened, not a roll. A master teaches more than a mate, because he can feed blows at the edge of what you can answer. His habits rub off: the lines he cuts on, how readily he thrusts.',
  'Watch any week\'s sparring bout in the yard behind the hall. Wounds heal over weeks; a bad one leaves a weak hand or a limp.',
  'Trials, all fought out and watchable: the lists (a ladder from a farm lad to a master, blunts or sharps), the gauntlet (one man, several opponents in turn), the mêlée, and holding the castle gate against the dead. Death is permanent. Armour matters at the gate: a bite to an open face kills.',
  'Knighthood is earned from his own record, never bought: renown from deeds, a fight to the death won, and the skill to match. The reward is the title, a harness made to his measure and his own arms.',
  'The household is kept in this browser; EXPORT and IMPORT save it to a file and load it back.'],
  try:'The Household: hire a squire or a man-at-arms and a ploughman, ONE WEEK AT DRILL, then watch the week\'s bout; TRIALS, the lists with blunts at rung 3.'},
 {edition:'6.6',title:'Steel',date:'2026-10-20',lines:[
  'New mode, The Hold (Play, Close quarters): townsfolk, militia, soldiers out of rounds, men-at-arms or knights hold a churchyard, a castle gate, a causeway or the village green against the dead, wave after wave, or against another band. Unarmed to full plate, never fought to master, one to sixty men, and every man\'s tally beside the fight.',
  'Nobody tells them where to stand: each man takes the spot that leaves him fewest open sides, room to swing and a mate at his shoulder. Trained men keep their interval and hold the gate; the untrained crowd together, foul each other\'s swings and put their backs to a wall. Spent men give way to fresh ones.',
  'The dead find them by sight, by scent on the wind and the smell of blood, by the sound of steel and voices, and by following their own; they go round a wall to the gate rather than clawing at stone.',
  'Steel: arming sword, longsword, messer, rondel dagger, spear, poleaxe, halberd, bill, mace, war hammer, staff, pitchfork, wasters; buckler, round and heater shields. Armour by period: padded jack, mail, coat of plates, full harness, with real gaps.',
  'Against plate a cut does nothing, so a man taught to fight in harness half-swords for the armpit and the eye-slit or turns his sword round and hammers with the cross; an untrained man keeps cutting. Grabbed, a man-at-arms draws his dagger. Blows cost breath; a man fighting on spent in harness goes down.',
  'In a man\'s eyes, L turns the film\'s light on in any battle.'],
  try:'The Hold: The gate, then The same kit, never fought against The same kit, masters. Melee Duel: knight against man-at-arms in plate.'},
 {edition:'6.5.1',title:'Swinging on a hill',date:'2026-10-20',lines:[
  'A man on a rise could not swing. The room for his wind-up was measured from the map\'s zero height, so on ground higher than his shoulder it began inside the hill and read as no room at all.',
  'Now it is measured over the ground he stands on, as the duel\'s roof already was. On a rise in the Zombie Siege a man with a rifle butt or a spade strikes at the one coming up at him, where before it walked in and took hold of him.',
  'Battles change only where men fight hand to hand on raised ground.'],
  try:'Zombie Siege, seed 22: at about 107 s, man 2 on the rise beside the HQ.'},
 {edition:'6.5',title:'The Duel, beautiful',date:'2026-10-20',lines:[
  'The duel has its own sun, sky and air: far towers fade blue into the sky, the sun throws real shadows (the tower on the men, the sword on the snow), and dusk is a silhouette against a glow.',
  'The film places are built: concrete facades with windows that light up as the day goes, a roof seven storeys up and a ledge twelve up that you fight on, a city all round.',
  'New card, A place of its own: the seed builds a roof, a ledge, snow, a pool or a quay over the sea. NEW SEED for another.',
  'Heads close up are solid now, in the Toy Nose style: the face circle is a round nose. Helmets keep their camouflage, the Fifth\'s band and the night-sight mount.',
  'Fixed: a duel opened on the map came up blank; men in a crowd on a roof could step off its edge.'],
  try:'Melee Duel, THE FILM: A roof at dusk, then A place of its own. Any battle seen through a man\'s eyes, for the heads.'},
 {edition:'6.4.9',title:'Motion',date:'2026-10-20',lines:[
  'Fighters move as whole bodies: the hips turn first, then the chest, then the arms, the weight goes onto the front foot, and the knees bend as it does.',
  'They breathe and shift their weight between actions, faster when worked hard or frightened. No more statues between blows.',
  'Hakama and sleeves are cloth: they trail a fast step and swing past. Blades stop where they truly meet.',
  'You can hear the fight: steel rings on steel, a blade rushes through the air, cuts and blows land, bound blades grind.',
  'Fixed: the duel\'s swordsmen were sometimes drawn with a rifle and a radio, and fell with a rifle when cut down.'],
  try:'Melee Duel, THE FILM: the snow field. Turn the sound on.'},
 {edition:'6.4.8',title:'Notes in the game',date:'2026-10-20',lines:[
  'Every update now comes with its notes in the game: click the edition tag at the top of the screen for WHAT\'S NEW.',
  'A new edition says so once, with a small notice in the corner that you can open or ignore.'],
  try:'Click the version tag beside CINDERLINE in the header.'},
 {edition:'6.4.7',title:'Trees',date:'2026-10-19',lines:[
  'Through a man\'s eyes the far trees no longer show through the near ones: leaves are solid, and nearer hides farther.',
  'Conifers are spruces now, whorls of drooping branches with snow along them in winter, not stacked discs.',
  'Broadleaf crowns and bushes are clumps of leaf rather than single balls. The map view is unchanged.'],
  try:'In a wood, select a man and press I to look through his eyes.'},
 {edition:'6.4.6',title:'The register',date:'2026-10-19',lines:[
  'The film\'s two swordsmen are people: Daniel Kesler, a retired Army sergeant who taught close combat, and his teacher Kaito Ishida, master of a small classical sword school.',
  'In 2023-24 they fought 412 measured bouts for an Army research contract; the record became the expert cell of S\'s tables for the blade.',
  'They are the first of the register: people the game knows by name, with a story, where they are now and what they could be posted as.'],
  try:'Personnel screen, query bar: source:register, or edged>80.'},
 {edition:'6.4.5',title:'The film',date:'2026-10-19',lines:[
  'Melee Duel has THE FILM: four places (a snow field, ankle-deep water, a roof at dusk, the foot of a tower) and two swordsmen in hakama, shot by a still, wide film camera.',
  'It is fought, not played: the same engine as every duel. Steel striking steel hard throws sparks.',
  'The film\'s camera is also a view of its own for any man: press B from his eyes.'],
  try:'PLAY, CLOSE QUARTERS, Melee Duel, THE FILM.'},
 {edition:'6.4.4',title:'Men against men',date:'2026-10-19',lines:[
  'Fighters read each other\'s blows and answer: a parry, a step back or aside, a stop-hit. A trained man reads an attack from the body before the blade moves.',
  'A parry is two weapons really meeting: turned aside, knocked away, beaten down, or two blades bound, and each man feels whether he is strong or weak in the bind.',
  'A trained man keeps a guard, keeps his distance and waits for the other to commit; blows stop where they land; through his eyes you see your own arms and weapon.',
  'Skill now decides a fight: the blows that land fall from nine in ten for a man who never fought to one in six for an expert.'],
  try:'Melee Duel: Two instructors, or two experts with katanas.'},
 {edition:'6.4.3',title:'Sides',date:'2026-10-19',lines:[
  'Melee Duel takes one to eight a side: + ADD and × on each side, a lone man against a crowd, or a brawl.',
  'Games no longer end by freezing the screen behind a card: the result is a notice at the top, and the field runs on beneath it for a minute.',
  'Fixed: a man with a knife or a bat counted as out of ammunition and gave himself up when outnumbered.'],
  try:'Melee Duel: Pit brawl, four a side.'},
 {edition:'6.4.2',title:'Close Quarters: clear by sight',date:'2026-10-19',lines:[
  'Men know what they have not seen: a room is clear when every corner has been looked at and the doors are held, not when a timer runs out.',
  'Pairs go through on each other\'s heels; calls are sounds the enemy hears too; grenades are judged and reacted to.'],
  try:'A shoot-house drill, or a section clearing a house.'},
 {edition:'6.4.1',title:'The Melee Duel',date:'2026-10-18',lines:[
  'Melee has a mode of its own: a dozen matchups or every detail, six arenas, slow motion, slow on blows, and replays of the highlights.'],
  try:'PLAY, CLOSE QUARTERS, Melee Duel.'},
 {edition:'6.4',title:'Hands: quiet killing',date:'2026-10-18',lines:[
  'Close combat from the body up: every swing, thrust, grab and fall worked out from the man\'s own body and the weight of what he holds.'],
  try:'The duel yard, or a man going quiet with a knife among the infected.'}
];
root.CinderNotesFor=(ed     )=>NOTES.find(n=>n.edition===ed)||null;
if(typeof document==='undefined')return;

/* ---- the panel: WHAT'S NEW, at the side, never in the way of the game ---------------------------------------------- */
const css=`
#notesPanel{position:fixed;top:64px;right:12px;z-index:540;width:min(420px,92vw);max-height:min(76vh,760px);overflow:auto;display:none;
 padding:14px 16px 12px;border:1px solid var(--ui-line,#c3cfc8);border-radius:8px;background:var(--ui-panel-solid,#f6f8f7);
 color:var(--ui-ink,#24343b);font:12px/1.5 var(--ui-font,system-ui);box-shadow:0 4px 18px rgba(0,0,0,.22)}
#notesPanel h3{margin:0 0 8px;font:700 12px/1 var(--ui-font,system-ui);letter-spacing:.14em}
#notesPanel .nt-x{position:absolute;top:8px;right:8px;width:22px;height:22px;padding:0;border:1px solid var(--ui-line,#c3cfc8);border-radius:4px;background:transparent;cursor:pointer;color:inherit}
#notesPanel .nt-ed{margin:10px 0 0;padding-top:8px;border-top:1px solid var(--ui-line-soft,#d8e0da)}
#notesPanel .nt-ed:first-of-type{border-top:0;padding-top:0}
#notesPanel .nt-h{display:flex;justify-content:space-between;gap:8px;font-weight:700}
#notesPanel .nt-h i{font:600 10px/1.6 var(--ui-mono,monospace);font-style:normal;color:var(--ui-ink-3,#71858d)}
#notesPanel ul{margin:4px 0 0;padding-left:16px}#notesPanel li{margin:2px 0;color:var(--ui-ink-2,#4d626b)}
#notesPanel .nt-try{margin-top:4px;font-size:11px;color:var(--ui-accent,#5c7d52)}
#notesPanel .nt-more{margin-top:10px;font-size:11px;color:var(--ui-ink-3,#71858d)}
#notesToast{position:fixed;right:12px;bottom:46px;z-index:530;display:none;max-width:min(340px,90vw);padding:8px 10px;border:1px solid var(--ui-line,#c3cfc8);
 border-radius:6px;background:var(--ui-panel-solid,#f6f8f7);color:var(--ui-ink,#24343b);font:11px/1.4 var(--ui-font,system-ui);box-shadow:0 2px 10px rgba(0,0,0,.18);cursor:pointer}
#notesToast b{letter-spacing:.06em}#editionTag{cursor:pointer}`;
const el=(t     ,c      ,x      )=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;};
let panel     =null,toast     =null;
function build(){
 const st=el('style');st.textContent=css;document.head.append(st);
 panel=el('div');panel.id='notesPanel';document.body.append(panel);
 toast=el('div');toast.id='notesToast';document.body.append(toast);
 toast.onclick=()=>{toast.style.display='none';open();};
}
function open(){
 if(!panel)build();
 panel.innerHTML='';
 const x=el('button','nt-x','×');x.title='Close';x.onclick=close;panel.append(x,el('h3',null,'WHAT\'S NEW'));
 for(const n of NOTES){
  const d=el('div','nt-ed'),h=el('div','nt-h');h.append(el('span',null,n.edition+' — '+n.title),el('i',null,n.date||''));d.append(h);
  const ul=el('ul');for(const l of n.lines||[])ul.append(el('li',null,l));d.append(ul);
  if(n.try)d.append(el('div','nt-try','Try: '+n.try));
  panel.append(d);
 }
 panel.append(el('div','nt-more','Earlier editions, and the long account of each: README.md and the UPDATE notes in the game folder.'));
 panel.style.display='block';
}
function close(){if(panel)panel.style.display='none';}
function toggle(){if(panel&&panel.style.display==='block')close();else open();}
/* the edition tag (edition.js makes it, last) opens the notes; Esc closes them */
document.addEventListener('click',(e     )=>{const t=e.target&&e.target.closest&&e.target.closest('#editionTag');if(t){e.preventDefault();toggle();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&panel.style.display==='block')close();});
/* a new edition says so once */
function announce(){
 const ed=root.CINDERLINE_EDITION,n=ed&&root.CinderNotesFor(ed);if(!n)return;
 let seen=null;try{seen=localStorage.getItem('cinderline.notesSeen');}catch(e){}
 if(seen===ed)return;
 if(!toast)build();
 toast.innerHTML='';toast.append(el('b',null,'New in '+ed+': '+n.title),el('div',null,(n.lines&&n.lines[0]||'')+' Click for the notes.'));
 toast.style.display='block';
 try{localStorage.setItem('cinderline.notesSeen',ed);}catch(e){}
 setTimeout(()=>{if(toast)toast.style.display='none';},14000);
}
if(document.readyState==='complete')setTimeout(announce,1500);else root.addEventListener('load',()=>setTimeout(announce,1500));
root.CinderNotesUI={open,close,toggle};
})(typeof globalThis!=='undefined'?globalThis:this);
