# The Last Furrow: Harvest Moon (v31)

- A new great power, Harvest Moon. Time stops, wheat made of light grows over the whole field, an orange moon rises, and the First Reaper stands up fifteen metres tall behind you and cuts it all, with every enemy who is in it. Then the cut wheat floats up and your blade burns gold for a while.
- T in a fight, when the moon ring at the bottom left is full. Hits, parries and perfect parries fill it. It is full the first time. Press T again to go straight to the cut. On a gamepad: hold LB and press RB. On a phone: the Moon button.
- It goes through armour and shells, and takes about a tenth of a boss's health.
- Indoors the Reaper is smaller, so he fits. In co-op both players see it, without the film camera. It is not in duels or versus.

# The Last Furrow: Feet on the Ground (v30)

- Walking and running are made again. One cycle of the legs now carries the body as far as the feet push it, so feet no longer skate. At a run a foot on the ground used to slide at the full speed of the body. The legs also move at a natural pace instead of nearly twice as fast.
- Walk, stride, jog and sprint are recorded human movement, and they blend by speed.
- Weight: it takes a moment to get up to speed, a sharp turn costs speed, and stopping takes a step. The body leans forward to start, back to stop, and into a turn. In a fight the controls stay quick.
- Uphill is slower, downhill is faster, and ice and snow grip less.
- X walks instead of running. On a gamepad or a phone, a small push of the stick walks.
- Enemies, villagers, friends and people in story scenes walk the same way. Footsteps sound when a foot lands.

# The Last Furrow: Indoors (v29)

- Three places to walk into: your house in Goldmere, a temple under the shrine in Mistwood, and the hall under the bell at the Citadel. They have fires, lamps, windows and furniture. In your house you can sleep until a dry morning, which also fills your health, and change clothes and weapons. The temple and the hall each hide a chest.
- Fights happen indoors too: the last duel of The Unremembered Champion, some tower floors and the arena. Walls stop everybody, the camera stays inside, and you can run up them.
- The animal guardians have real fur, teeth and gums, and your cuts stay open on them.
- Faces in story scenes: eyelids, brows and lips are drawn the right way round, and the lower lip follows the jaw.
- Rivers and lakes reflect the sky and hills, are clear at the edge, carry foam, and show rain.
- Fights leave marks: cuts and cracks on walls, pillars and trees, and footprints in snow, sand and mud.

# The Last Furrow: Forget the Old Picture Setting (v28.1)

- The old fixed picture settings (Sharpest, Sharp and so on) no longer apply, so every computer starts on what suits it. A choice of High or Smooth made from now on is kept.
- On Smooth, people a few steps away are painted with less work.

# The Last Furrow: High and Smooth (v28)

- Two pictures. A computer with a separate graphics card starts on High: finer people, sharper shadows, smoother edges. One without starts on Smooth: sixty frames first. Settings show which card is in use, and either can be chosen by hand. If a card cannot hold High, the game says so and changes to Smooth.
- Big fights ask much less of the processor. About forty material lookups a frame are gone.
- In the air: up to seven cuts, Space leaps to the next enemy and takes them up too, K brings everybody down.
- Up the wall: Space into a wall, a tree or a pillar, then J to dive on somebody or K to come down on all of them.
- Over the edge: enemies knocked into a river, the sea or down a long drop are gone. Champions climb back out, hurt.
- Two new kinds of weapon, each with its own combo, heavy forms, finishers and signature: the chain sickle, which brings people to you, and iron claws, whose wounds keep bleeding.
- New side mission, Two at the Bridge: Gorran and Teale fight as one. When one falls, the other picks up his weapon and fights on with both. Voiced. They are in the boss rush too.
- Named boss strings now also happen in co-op, and a boss changes who it is after.
- Fixed: an enemy staggered in the air could stay up there.

# The Last Furrow: It Knows When to Slow Down (v27.4)

- Fixed: on a slow computer the game could mistake a slow picture for a slow screen and raise its own quality, which made it slower still. It now goes down until it is smooth and stays there.

# The Last Furrow: Tuned on a Real Laptop (v27.3)

- Timed on an Intel UHD 620. Characters are drawn shape first, so nothing hidden is painted. The sky comes last and near grass first. Lower quality levels use a light edge smoothing instead of MSAA, fewer shadow samples, and simpler people and houses further away.
- The game chooses its quality level afresh after this update.
- Fixed: a boss with nobody to aim at could stop the game.

# The Last Furrow: Measured on a Real Laptop (v27.1)

Backup of the version before this update: the commit before this one (v27).

- The last step of the picture was timed on an Intel UHD 620 and took 12 of the 16 milliseconds a smooth frame has, at every quality level. Contact shading, far rain, lamp light and reflections on wet ground now share one pass at half size, and the parts only ink scenes need have a shader of their own. Same look.
- On lower quality levels the canvas itself gets smaller too, so a slow computer gains the whole difference.

# The Last Furrow: Strings (v27)

Backup of the version before this update: the commit before this one (v26).

**Champions have strings**
- Thirteen human champions, twenty-five named strings, each with its own rhythm. Quick blows, then one that is held back. The row under the name shows how much of it you have parried.
- Parry every gold blow and dodge the red ones, and J answers the whole string: three cuts round them and one from above. It takes a good piece of their health and posture.
- They stay with you for the length of a string, so stepping back does not end it.

**Weapons weigh something**
- Maul: heavy blows throw people through the air, and an overhead one knocks the crowd apart. Great sword: throws sideways, turns the big ones round. Scythe: pulls them in, takes the legs away. Spear: drives back and goes through to the one behind. Long sword: the heavy cut is felt a moment later. Twin blades: the seventh quick cut opens a wound.
- The last blow decides how they fall, and which way.

**Camera**
- Fences, trees and enemies between you and the camera melt away in a fight.
- The white flash on a hit is softer, so you can see who you hit.

**Speed**
- 14 to 18 percent faster than v26 on a software renderer, with the same look: solid pieces are drawn from outside only, each surface only carries the arithmetic it needs, and people further away use fewer triangles.

# The Last Furrow: Everyone Else (v26)

Backup of the version before this update: the commit before this one (v25).

**People and enemies**
- Everybody now wears what the hero got in v25: clothes with real folds, robes in panels, riveted plate, new helmets, belts, capes and coats. Villagers, soldiers, duelists and bosses.

**Weapons**
- Twenty-four weapons forged again: hollow-ground blades with a bright edge, wrapped grips, fitted guards and pommels. Same length and weight, so nothing changes in a fight.

**Depth**
- Contact shading: it gets darker where things touch, under eaves, between stones, around feet.
- Thin trims and seams no longer sparkle as white dots. The ink outline no longer breaks through hair and coats as black patches.

**Weather**
- Rain and snow now reach into the distance in three layers. Rain lights up where it falls past a lamp. Snow settles on shoulders, roofs and stones.

**Pictures**
- All story paintings, duel paintings and icons drawn again.

**Speed**
- About 2 to 14 percent more work per picture than v25, measured on a software renderer. On a slow computer the game turns the shading and the far rain off by itself.

# The Last Furrow: The Hero, the Light, the Field (v25)

Backup of the version before this update: the commit before this one (v24.1).

**The hero**
- A new model: cloth that folds and gathers, a tunic that closes across the chest, leather gloves, laced forearm guards, plated shoulder with rivets, new belt, boots, knees, scarf, cape and coats, and hair in fine locks. All fourteen outfits.

**Light**
- Light hangs in the air: sunbeams between trees and houses, a glow round every lamp and fire. Shadows are sharp where something touches the ground and soft further away.

**Wheat and grass**
- Drawn again, stalk by stalk, with sun shining through. Meadows have grass now, not wheat. What you cut falls, lies there, and is trodden in.

**Fire, smoke, blood**
- Real flames with smoke above them, at every brazier and campfire too. Dust and smoke that tear apart. Wet drops and a fine mist.

**Fighting**
- Guardians reach for you with an open hand. It cannot be parried: dodge it and he is open. If he gets you, hit J fast to kick yourself free.
- Two at once: K on a stunned enemy with another stunned or badly hurt one close by finishes both in one scene.

**Pictures**
- All story and duel paintings made again.

# The Last Furrow: Hands On (v24.1)

Backup of the version before this update: the commit before this one (v24).

**Grabbing, done again from the start**
- He puts the sword away, lunges up to three metres and takes hold with both hands. The other one struggles.
- Then you choose. J: a knee, up to three. K: over the shoulder and into the ground, and everyone close by is knocked away. E: one full turn, which clubs whoever stands near, and let go. Dodge: push him off. Do nothing and he throws.
- The throw goes where you point, or at the nearest enemy.
- The camera moves to the side so you can see it. Weapons no longer float beside a thrown enemy.
- A missed grab leaves you open for a moment.

# The Last Furrow: Where It Lands (v24)

Backup of the version before this update: the commit before this one (v23).

**Faces and clothes**
- Everyone has a face of their own: jaw, nose, eyes, brows, age, stubble, freckles. Lips take the shape of the voice.
- Mud and scratches stay on clothes and armour during a fight. Rain and the village wash them off.

**World**
- A real sea with waves, breakers and foam at Lanternport and the Salt Shore.
- Real hills with trees around the closed places, and clouds that drift and throw shadows.
- Planks, bricks and plaster on every building, and light from inside.

**Fighting**
- Hits count where they land. Legs: he limps and stops leaping. Arm: he drops his weapon. Head: he is dazed. Kicks and spins go for the legs, blows from the air for the head. Bosses feel it less.
- A group has a leader, marked in gold. Some hold you in front, some walk round behind you, archers stay away, and he sends two at once. Bring him down and the others lose heart.
- Grab and throw (E in a fight, or O): into walls, fires, the sea, or each other.
- Style from D to S. Variety raises it, repeating yourself and getting hit lowers it. More coins at A and S.
- A bow from chapter three on (hold Y): a quick shot for the legs, a full one for the head, a longer pull lights the tip. Six arrows; they come back with time and kills.
- Not in versus, duels or practice. A guest in an online room cannot grab or shoot.

# The Last Furrow: Stone, Leaves and Lamplight (v23)

Backup of the version before this update: the commit before this one (v22).

**Ground**
- Flagstones with cracks and moss in the citadel, Lanternport, the Foundry and other stone places, cracked salt on the Salt Shore, pebbles on the roads, fallen leaves, wind-blown snow, drawn lines on the White Page.
- Fixed: in the closed arenas the fine detail on the ground near you was never drawn.

**Trees**
- New crowns with real leaf shapes, sunlight through the leaves, and gusts of wind that cross the valley.

**Light**
- Lanterns, fires, forges and windows light the ground, the walls and whoever walks past. Strongest at night.

**Gerald**
- A new model with wool, horns, saddle and beard, and legs that walk, trot, gallop and jump. Every other goat too.

**Pictures**
- All story paintings made again with the new look.

# The Last Furrow: There Is an East (v22)

Backup of the version before this update: the commit before this one (v21.1).

**Story part three: four new chapters**
- There Is an East, The Town of Lamps, The White Page, Here Be People. A mapmaker has left Goldmere off the map, and whatever is off the map goes white.
- Two new places, two new bosses, a new enemy that folds itself away, a new ending with a choice, 128 voiced lines, two weapons and a coat.

**Fighting**
- Weapon pairs: swap with Q after two cuts and both weapons strike in one move. A different one for every pair.
- Bosses break: helmets, armour and capes come off, and then the weapon. A broken boss takes more damage and moves faster.
- Learn from enemies: beat one of the six trick enemies eight times and its trick is yours, on V. Choose it in Gear, Tricks.
- Play as Wren: C changes over in a fight. She has her own moves, and together they have a finisher. From chapter 13.
- Weather: lightning looks for steel, everybody slides on snow, rain puts fire out.
- Motion blur when the camera turns fast. Off switch in Settings.

**World**
- Go quietly: Z in the open world. E behind somebody ends it, K whistles, and a camp cleared unseen pays more.
- Fight from the saddle: J cuts to either side, K charges, Space jumps.
- The Night Post: a boss you have to chase down the road on Gerald. In Trials, from chapter 3.
- The tower: fifty floors, a rule for almost every one, an owner on every tenth. In Trials.

# The Last Furrow: Until the Road Gives Up (v21)

Backup of the version before this update: the commit before this one (v20).

**Ink mode**
- Hit, parry and dodge to fill the brush next to your health. When it is full, press G (both sticks on a gamepad, "Ink" on a phone).
- For nine seconds the world is black and white, every cut is a brush stroke, and one stroke at the end finishes what you painted. Each weapon class has its own colour.

**Six new enemies, each with a trick**
- Grass Husk: nearly invisible, circles round behind you.
- Warding Monk: nothing hurts the one he shields until you reach him.
- Mirror Husk: carries your weapon, copies your cuts, and catches you if you repeat the same button.
- Chain Reaper: pulls you in. Parry the hook and the chain breaks.
- Furrow Husk: swims under the ground and comes up where you stand.
- The Seamstress: sews the fallen back together.

**A new opening**
- A new game starts thirty days later, in a fight. Every button is taught when it is needed, and time waits until you press it. Skip it from the pause menu.
- The first download is less than half as large as before.

**Two-player bosses** (Trials)
- Ten bosses made for two, online or on one computer, in three difficulties. It watches one of you, the other hits harder from behind. One circle each. Lift each other up. The last blow only counts together.

**Story, part two**
- Chapters 13 to 16, after either ending: The Answering Bell, Until the Road Gives Up, The Founder, What a Bell Is For.
- Two new places, the Salt Shore and the Foundry. Two new bosses, two weapons, one set of clothes, two endings. All of it is spoken.
- Wren fights beside you.

**Characters**
- Finer skin, hair, cloth folds, mud and steel. Braids, sashes, straps, pouches, collars and engraved plate for the whole cast, and new portraits.

# The Last Furrow: The Look of a Fight (v20)

Backup of the version before this update: the commit before this one (v19).

- A struck enemy no longer turns into white paper. The wound glows, the edge of the body lights up, and it cools.
- Blade trails follow the real path of the edge in a smooth curve, with streaks and a bright rim. Enemy blades leave them too: red when the blow cannot be parried.
- Sparks are thin, hot, bounce off the ground and cool from white to red. They give off light.
- Hits, parries and glints are soft light instead of flat star shapes.
- Speed lines are gone. A perfect parry pulls the picture toward the middle instead; the fighters stay sharp.
- Steel is smooth and dark and reflects the sky, with a streak of light that moves.
- Fighters have a light on their edge, so they stand out from the field. The field behind steps back: darker, softer.
- The camera stands closer in fights.
- Dust is soft, dirt flies as clods, blood is darker, and all of it takes the light of the place.
- Measured cost of drawing a fight: about the same as before.

# The Last Furrow: Three Great Foes (v19)

Backup of the version before this update: the commit before this one (v18).

## Three great foes in the open valley
- Lord Edric of Hollowmarch waits on his throne in the castle. In his second phase the ground burns and his garrison charges in lanes.
- The Weeping One floats beside the falls. The river crosses the field in waves, with one way through each.
- The Unfinished Man kneels in the Giants' Quarry, two and a half times your height. He throws half a hillside.
- Each has an own model, own weapon, three phases, a counter stance or last-quarter moves, a talk before and after, and new attack patterns. If you lose, you start again in front of them.

## Twelve things that cannot be bought
- Eight weapons, each with its own signature move: Heron's Patience, Green Silence, The Mason's Last Word, Hollowmarch, The Magpies, Feast Day, Thirty-One, The Left Flank.
- Four sets of clothes: Rainkeeper, Courier's Red, Riverborn, Moonwell Robe.
- One in each new region: three with the great foes, nine in old coffers off the roads, guarded by Keepers. Finish a region's tale and its coffer is marked on your map.

## Sound
- Seven new pieces of music: six for the new regions, one for the great foes.
- Rivers, the waterfall, lake water, birds, crickets and an owl at night, bamboo, crows and dripping caves. They grow and move with where you stand.
- 129 new spoken lines: everybody with a tale, the people on the roads, the memories you read, and the great foes. 655 in all.

# The Last Furrow: the Long Valley (v18)

Backup of the version before this update: the commit before this one (v17).

## The land
- One connected valley, 1024 by 1024 metres. About 788,000 square metres can be walked, against about 74,000 before: a little over ten times.
- The seven old regions are in it, unchanged and in their places, with every mission where it was. Twelve new regions lie between and around them: Reedwater, the Drowned Terraces, the Green Sea, the Giants' Quarry, Hollowmarch Castle, the Toll Road, Crow Market, the Ashen Orchard, the Thousand Steps, the Weeping Falls, the Grave Winds and Moonwell Heights.
- Real hills, mountains, rivers, two lakes and a waterfall. 33 roads, 12 bridges, 5 tunnels, 18 caves.
- Every region has its own colours, light, plants, animals and weather, and they run into each other as you walk. No loading screens between them.
- 37 new models made in Blender.

## What there is to do
- 257 places: 38 camps and forts, 18 caves, 19 stone circles with a riddle, 8 masters to duel, 16 lookouts, 11 traders, hamlets, ruins, ambushes, and 46 memories to read.
- Twelve optional tales, one in each new region.
- 36 hidden wind bells. 19 shrines to rest at and travel between.
- Patrols and travellers on the roads, deer, hares, wolves, cranes and crows. Enemies who have not seen you go on with what they were doing.
- A new map that is drawn as you walk.

## How it runs
- Fights are still worked out on level ground; the land is added when the picture is drawn. That is why the combat, the missions and old saves are untouched.
- Scenery is built in blocks when you come near and let go behind you. Trees are drawn as instances at three levels of detail: full, simple, and a picture of the tree.
- The middle of the world moves with you from region to region.
- The download grew by about 1.3 MB.

## Checked
- A bot walked all 33 roads. Every one of the 257 places was visited and used, and all 12 tales and a stone riddle were played to the end.
- All 12 chapters and 12 side missions, arena, boss rush, online co-op (also out in the open world), versus, touch, gamepad (simulated), an old save, and the offline copy.
- In a software renderer the open world costs about a third to a half more per frame than the old regions did, and missions 10 to 20 percent more; the automatic quality setting still applies.
- Not checked: real graphics cards, a real phone, Firefox and Safari.

# The Last Furrow: versus (v17)

- One against one: online through the room link, or two people on one computer (keyboard and arrows, or gamepads). First to three rounds.
- Both fighters run the same combat code: strings, heavy chains, swaps, parries, guard, dodges, knockdowns. Same health and the same two weapons, with a new pair every round. No arts, healing or charged signature moves.
- The fourth hit in a row knocks down, so nobody is held forever. A parry leaves the other one open.
- The online guest gets parry, guard and swap (they do not have these in co-op) and a slightly longer parry window, because their input has to travel.
- If the friend disappears for eight seconds the match ends.
- Checked with bots: sixteen local matches (9 to 7), full online matches between two browsers, rematch, disconnect. Not yet checked between two real computers.

# The Last Furrow: weapons, minds and a breakable valley (v16)

Backup of the version before this update: the commit before this one (v15).

## Combat
- 31 new weapon forms: each of the seven weapon classes has its own J K, K K, K K K and swap entrance, and three have a new J J J K.
- The edge of the weapon now decides who is hit, where and when: its path is checked five times per frame. A near miss inside the arc still counts, a few hundredths of a second later.
- The weapon is turned onto the target as it lands, so blows meet bodies. Each weapon class stops time for its own length.
- Swap works in the middle of combos and right after a parry in the story too. Each weapon answers a parry with its own cut.
- Armoured enemies reel at half posture. Cuts push along the direction the blade was moving.
- A second execution for every weapon class.

## Animation
- Eight new recorded clips (CMU take 02_08 and Quaternius UAL): wide scythe cuts, real spear thrusts, slides, shield bash.
- Moves flow into each other with the speed the body had, instead of fading from a frozen pose. Standing feet stay planted.
- With a target locked, hero and enemies step sideways and back with their shoulders on the opponent.

## Bosses
- They remember what you lean on (parry, dodge, quick cuts, distance) and choose against it.
- Counter stances for Orrin, Brannoc, Sen and Caul: quick cuts are thrown back, a heavy cut breaks the stance, waiting it out gives an opening.
- A third phase in the last quarter (Normal and Hard), with new strings and two new ground patterns that always leave a way through.
- Some tear scenery loose and throw it. A well-timed cut or parry sends it back.
- Each human boss has a filmed entrance. Any attack or dodge skips it, and retries are short.

## Camera
- Lock-on with a mark that shows posture: Tab, stick click or the Lock button. X, Z, the wheel, a flick or a swipe changes target.
- The camera stops at walls, pillars and trees, and moves more softly between walking and fighting.

## World and picture
- Crates, fences, flags, lanterns, gravestones and pillars break into pieces of their own models. Pieces hurt enemies behind them, and lanterns set the ground on fire.
- Faces: effort, shouting, pain, cold focus, closed eyes in death, moving eyes. Heads turn toward whoever matters.
- Rings where raindrops hit the wet ground.

## Loading and memory
- Models are one compressed binary file: 4.9 MB instead of 10.3 MB, and about half the memory for scenery and models.
- People use a lighter model for shadows and when far away.

## Not covered
- Tested with scripts and bots in a software-rendered browser: keyboard, mouse, a simulated gamepad, touch, local and online co-op, old saves. Not tested on a physical gamepad, a real phone, Firefox or Safari.
- The five animal guardians keep their earlier move sets; only their last quarter is faster.
- Lock-on is not available to the guest in online co-op.

# The Last Furrow: movement and faces (v15)

- Weapons: ten new recorded strikes (CMU motion capture and the Quaternius library). Long blades use real two-handed swordplay, and every weapon class now has its own string.
- The second hand holds the shaft or hilt on every two-handed weapon, for the hero and for enemies.
- Animal guardians: sprung joints that arrive late and settle, bodies that lean into speed and turns and dip over each step, breathing.
- Faces rebuilt: human eyes, nose, lips and jaw, skin detail. Cloth hangs in folds.
- Cutscene close-ups are nearer. Portraits and paintings redone.

# The Last Furrow: dark update (v14)

Backup of the version before this update: commit 9ea354c.

## World
- All eight story places regraded: storm skies, fog, rain, wet ground with reflections, bare trees.
- New Blender scenery: ruined temple fronts, broken columns, stairs, stone swordsmen, a fallen stone head, stone lanterns, abandoned houses, an old hanging tree, battlefield swords, torn flags, carved stones.
- Goldmere is now a half-abandoned village. Rebuilding it still works.

## Characters and picture
- Adult proportions, muted clothes, softer physical light, surface detail, wet shine on metal, stone and hair, thinner outlines.
- New blade light, sparks and impact flashes.
- Story paintings, portraits, icons and the map redone in the new look.

## Combat
- Perfect parry: press in the last moment for slow motion, posture damage, a little health and full dodge stamina.
- Swordsmen, spearmen, assassins, reavers, knights and human bosses slip the first cut of a string and answer it. Heavy armour can turn a cut aside.
- Closer, lower combat camera.
- Bosses stop at half health for a short scene, then fight with their second set of attacks.
- Chapter 7 guardian: less health.

## Sound
- Ten new music tracks, recorded rain and wind, recorded footsteps for grass, stone, snow and wood.

## Interface
- New title screen in the rain, dark HUD and menus.

## Known limits
- Only free motion capture is used, so finishers and a few cuts are still shared between weapons.
- Animal guardians are moved by physics-like code, not by recorded animals.
- No ray tracing: reflections only show what is already on screen.
