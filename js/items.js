// Weapons, clothes, charms and skills.
export const WEAPONS = {
  sword: { name: 'Apprentice Sword', cls: 'sword', dmg: 36, po: 5, price: 0, desc: 'Your first good blade. Quick three-hit combo.' },
  fang: { name: 'Twin Sickles', cls: 'fangs', dmg: 34, po: 3.4, price: 130, desc: 'One for each hand. Very fast, short reach.' },
  spear: { name: 'Reedpiercer', cls: 'spear', dmg: 37, po: 5, price: 180, desc: 'Keeps trouble far away. Its special is a dash.' },
  hammer: { name: 'Anvil Maul', cls: 'hammer', dmg: 44, po: 10, price: 240, desc: 'Slow and huge. Breaks guards and staggers beasts.' },
  scythe: { name: "Reaper's Scythe", cls: 'scythe', dmg: 41, po: 6, price: 320, need: 3, desc: 'Wide arcs that clear a whole crowd.' },
  great: { name: 'Gatebreaker', cls: 'great', dmg: 47, po: 9, price: 460, need: 4, desc: 'A door-sized sword. Heavy and patient.' },
  storm: { name: 'Stormfangs', cls: 'fangs', dmg: 47, po: 4.2, price: 680, need: 6, desc: 'Violet twin blades that hum before rain.' },
  comet: { name: 'Comet Lance', cls: 'spear', dmg: 52, po: 6.5, price: 740, need: 7, desc: 'Star-iron from Frostmoor. Cold to the touch.' },
  quake: { name: 'Quakemaker', cls: 'hammer', dmg: 62, po: 13, price: 820, need: 8, desc: 'Hilde says the ground still owes her an apology.' },
  harvest: { name: 'Red Harvest', cls: 'scythe', dmg: 58, po: 8, price: 900, need: 8, desc: "Sen's old war scythe, reforged." },
  willow: { name: 'Willow Blade', cls: 'long', dmg: 38, po: 4.6, price: 280, need: 2, desc: 'A long, light sword. Six cuts to a breath.' },
  talon: { name: 'Iron Talons', cls: 'claws', dmg: 38, po: 3.2, price: 420, need: 4, desc: 'Four hooks on each hand. Stay close, and wounds stay open.' },
  leash: { name: 'The Long Leash', cls: 'chain', dmg: 44, po: 5.6, price: 640, need: 5, desc: 'A sickle, a chain and a weight. Whoever keeps their distance does not keep it long.' },
  moon: { name: 'Moonless', cls: 'long', dmg: 55, po: 6, price: 860, need: 8, desc: 'You hear it after it has already passed.' },
  heron: { name: "Heron's Patience", cls: 'spear', dmg: 50, po: 6, price: 0, story: 1, found: 'reed', desc: 'White wood, black bands. It waits, and then it does not.' },
  silence: { name: 'Green Silence', cls: 'long', dmg: 50, po: 5.2, price: 0, story: 1, found: 'greensea', desc: 'Cut from living bamboo and never quite stopped growing.' },
  chisel: { name: "The Mason's Last Word", cls: 'hammer', dmg: 60, po: 14, price: 0, story: 1, found: 'giants', desc: 'Warm on one side, as if somebody had just put it down.' },
  hollow: { name: 'Hollowmarch', cls: 'great', dmg: 60, po: 11, price: 0, story: 1, found: 'march', desc: 'The sword of a lord who kept everyone safe, and nobody free.' },
  magpie: { name: 'The Magpies', cls: 'fangs', dmg: 45, po: 4, price: 0, story: 1, found: 'crow', desc: 'Two for joy. They come back to whoever feeds them.' },
  feast: { name: 'Feast Day', cls: 'scythe', dmg: 54, po: 7.4, price: 0, story: 1, found: 'orchard', desc: 'It was hung with lamps once. One of them is still lit.' },
  thirty: { name: 'Thirty-One', cls: 'sword', dmg: 54, po: 7, price: 0, story: 1, found: 'steps', desc: 'One red notch for every step somebody was afraid to take.' },
  flank: { name: 'The Left Flank', cls: 'spear', dmg: 52, po: 7, price: 0, story: 1, found: 'grave', desc: 'A standard on a spear. People stand up straighter near it.' },
  birds: { name: 'Silver Birds', cls: 'fangs', dmg: 50, po: 4.6, price: 0, story: 1, wren: 1, desc: 'Wren made them the winter before. She said they were for decoration.' },
  tide: { name: 'Both Ways', cls: 'great', dmg: 64, po: 12, price: 0, story: 1, desc: 'An oar with an edge. Somebody has written WAIT FOR THEM on the shaft.' },
  morrow: { name: 'The Last Pour', cls: 'scythe', dmg: 66, po: 9, price: 0, story: 1, desc: "A founder's ladle. It is still warm, and it no longer wants anything." },
  rule: { name: 'The Straight Edge', cls: 'long', dmg: 67, po: 8, price: 0, story: 1, desc: 'Marked in paces along one side. Somebody has scratched EDDA over the nine.' },
  nib: { name: 'The First Draft', cls: 'spear', dmg: 68, po: 9, price: 0, story: 1, desc: 'It wants to draw a straight line. It has stopped insisting.' },
  oath: { name: 'Oathkeeper', cls: 'sword', dmg: 60, po: 8, price: 0, story: 1, desc: 'A sword that remembers every name spoken over it.' }
};
const R = ['#f2b98a', '#e8682a'], E = ['#ffffff', '#2a1a24', '#ffe08a', '#2f8f8a', '#ee8a72', '#d9596a'];
const P = (a, b, c, d, e, s, h) => [...R, a, b, c, d, e, ...E, s, h || '#f0dfb8'];
export const OUTFITS = {
  smith: { name: "Smith's Teal", price: 0, desc: 'What you were wearing when the bell rang.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'skirtH', 'scarfH', 'pauldronLH', 'wrapsH', 'kneesH', 'pouches', 'braid'], pal: P('#1f8a86', '#3a4468', '#7a4a2e', '#b9c6d2', '#f2bb42', '#d8303e') },
  reaper: { name: 'Field Reaper', price: 160, dmg: .06, desc: 'White robe and straw hat. +6% damage.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'robe', 'strawhat', 'wrapsH', 'scarfH', 'pouches', 'braid', 'sash'], pal: P('#f7ecd6', '#c23440', '#3c3348', '#8d97a3', '#c2303c', '#c23440') },
  fox: { name: 'Fox Hood', price: 220, dodge: .1, desc: 'Light and quiet. Longer dodge.', parts: ['bodyHero', 'head', 'hood', 'fringe', 'beltH', 'skirtH', 'wrapsH', 'capeH', 'pouches'], pal: P('#c8582a', '#4a3040', '#5a3a2e', '#b9c6d2', '#f6e2b8', '#e07a34') },
  storm: { name: 'Stormcoat', price: 340, need: 4, coin: .25, desc: 'Deep pockets. +25% coins.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'coatH', 'scarfH', 'gauntH', 'kneesH', 'pouches', 'braid'], pal: P('#2f3f78', '#23264a', '#4a3a4a', '#a8b6d0', '#e8c25a', '#f0c24a') },
  frost: { name: 'Frostmoor Furs', price: 460, need: 6, hp: 20, desc: 'Warm and thick. +20 health.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'coatH', 'capeH', 'pauldronsH', 'gauntH', 'pouches', 'braid'], pal: P('#e8f0f8', '#5a7a9a', '#6b5a54', '#9fc4dc', '#8fd0e8', '#4f7fa8', '#dff4ff') },
  knight: { name: 'Gilded Plate', price: 640, need: 7, hp: 35, desc: "Brannoc's spare set. +35 health.", parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'plateH', 'pauldronsH', 'gauntH', 'kneesH', 'capeH', 'skirtH', 'braid', 'filigreeH'], pal: P('#7a2f4a', '#4a4058', '#5a3a2e', '#d8b45a', '#fff0c0', '#8a2f3f') },
  husk: { name: 'King of Husks', price: 720, need: 9, dmg: .12, desc: 'They hate it. +12% damage.', parts: ['bodyHero', 'head', 'hairHeroH', 'crown', 'beltH', 'robe', 'capeH', 'pauldronsH', 'wrapsH', 'pouches', 'braid', 'sash'], pal: P('#5a4a34', '#2f4a40', '#3a2a24', '#8a7a4a', '#7ff0d8', '#3a2f58') },
  rain: { name: 'Rainkeeper', price: 0, story: 1, found: 'terraces', hp: 25, dodge: .06, desc: 'A coat of rice straw, forty years dry. +25 health, longer dodge.', parts: ['bodyHero', 'head', 'hairHeroH', 'strawhat', 'beltH', 'skirtH', 'wrapsH', 'mino', 'kneesH', 'braid'], pal: P('#4a5a48', '#33403a', '#5a4632', '#a8a08a', '#c9b274', '#a08a54') },
  courier: { name: "Courier's Red", price: 0, story: 1, found: 'pass', dodge: .14, coin: .2, desc: 'Made for somebody who was always almost late. Longer dodge, +20% coins.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'coatH', 'scarfH', 'wrapsH', 'kneesH', 'pouches', 'braid'], pal: P('#8a2f2a', '#2e2a30', '#5a3e2c', '#b9b2a4', '#d8a84a', '#e8dcc0') },
  river: { name: 'Riverborn', price: 0, story: 1, found: 'falls', hp: 15, soul: .35, desc: 'Never dry, never cold. +15 health, spirit fills 35% faster.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'robe', 'train', 'wrapsH', 'pouches', 'braid', 'sash'], pal: P('#3f7f98', '#7fb8c8', '#24485c', '#b8dce4', '#bfe8f0', '#6fb0c4') },
  moonrobe: { name: 'Moonwell Robe', price: 0, story: 1, found: 'moonwell', dmg: .08, soul: .2, desc: 'It throws a shadow at night. +8% damage, spirit fills 20% faster.', parts: ['bodyHero', 'head', 'fringe', 'beltH', 'robe', 'hood', 'capeH', 'gauntH', 'pouches', 'sash'], pal: P('#2c3a66', '#c4d0ea', '#262c48', '#a8b8dc', '#dfe8ff', '#1f2a52') },
  chart: { name: "Mapmaker's Coat", price: 0, story: 1, hp: 30, dmg: .08, dodge: .06, desc: 'There is a village on the left sleeve. It is yours. +30 health, +8% damage.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'mapcoat', 'scrolls', 'wrapsH', 'kneesH', 'braid'], pal: P('#d9cdb0', '#2f3a5a', '#4a3426', '#9aa2ac', '#b98a34', '#a8322c') },
  salt: { name: "Ferryman's Oilskin", price: 0, story: 1, hp: 35, dodge: .08, desc: 'Smells of salt and patience. +35 health, longer dodge.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'oilcoat', 'gauntH', 'kneesH', 'braid', 'straps'], pal: P('#3f4a44', '#6a5a3a', '#4a3a2c', '#8d979a', '#c79a4c', '#3f4a44') },
  bell: { name: 'Bellbreaker', price: 0, story: 1, hp: 30, dmg: .1, desc: 'Cast from the last bell. +30 health, +10% damage.', parts: ['bodyHero', 'head', 'hairHeroH', 'beltH', 'plateH', 'pauldronsH', 'gauntH', 'kneesH', 'coatH', 'scarfH', 'braid', 'filigreeH'], pal: P('#1f2a44', '#1a2036', '#3a2a3a', '#46b8a8', '#ffd98a', '#ff5a4a') }
};
export const CHARMS = { seed: { name: 'Seed Pouch', price: 120, desc: 'Carry one more healing seed.' }, focus: { name: 'Whetstone Ring', price: 200, desc: 'Gold pips fill 50% faster.' }, thorn: { name: 'Bramble Knot', price: 260, desc: 'Take 15% less damage.' } };
export const SKILLS = { riposte: 'Riposte: your next hit after a parry does double damage', after: 'Afterimage: a perfect dodge slows time for longer', fourth: 'Last Word: finishing a combo sends out a shockwave', wheel: 'Wide Circle: specials reach further', lungs: 'Deep Breath: +20 health', stand: 'Last Stand: survive one deadly hit per fight' };

// Arts: each guardian gives Rook one when its thread is cut.
export const ARTS = {
  boar: { name: 'Last Furrow', at: 3, col: '#ffb04a', desc: 'Plough a line of breaking earth straight ahead.' },
  stag: { name: 'Mist Herd', at: 4, col: '#7ff0c0', desc: 'Phantoms of yourself cut everyone nearby, three times.' },
  ram: { name: 'Underfire', at: 5, col: '#ff7a2a', desc: 'Fire bursts out of the ground in a spiral.' },
  bear: { name: "Winter's Fist", at: 7, col: '#9fe2ff', desc: 'Freeze enemies in place, and crack the guard of giants.' },
  toad: { name: 'Borrowed Light', at: 8, col: '#ffe08a', desc: 'Heal, and send lanterns hunting for enemies.' }
};
export const TREE = [
  { name: 'Edge', n: [['edge1', 'Keen Edge', '+8% damage'], ['edge2', 'Red Thread', 'One hit in seven strikes for 1.8 times damage'], ['edge3', 'Clean Harvest', 'Executions heal you'], ['edge4', 'Storm of Straw', 'Tempest makes three more cuts']] },
  { name: 'Shadow', n: [['shade1', 'Light Feet', 'Dodging protects you for longer'], ['shade2', 'From Behind', 'After a Shadowstep, your next hit does triple damage'], ['shade3', 'Cutting Wind', 'Dodging through enemies hurts them'], ['shade4', 'Held Breath', 'Shadowstep slows time for longer']] },
  { name: 'Iron', n: [['iron1', 'Thick Skin', '+25 health'], ['iron2', 'Steady Arms', 'Guarding costs 40% less stance'], ['iron3', 'Sharp Eyes', 'More time to parry'], ['iron4', 'Ringing Steel', 'Every parry sends out a shockwave']] },
  { name: 'Spirit', n: [['soul1', 'Open Hands', 'Spirit fills 30% faster'], ['soul2', 'Loud Heart', 'Arts do 35% more damage'], ['soul3', 'Deep Pockets', 'Carry one more healing seed'], ['soul4', 'Second Wind', 'Arts cost 70 spirit instead of 100']] }
];
