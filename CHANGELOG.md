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
