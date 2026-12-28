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
  moon: { name: 'Moonless', cls: 'long', dmg: 55, po: 6, price: 860, need: 8, desc: 'You hear it after it has already passed.' },
  oath: { name: 'Oathkeeper', cls: 'sword', dmg: 60, po: 8, price: 0, story: 1, desc: 'A sword that remembers every name spoken over it.' }
};
const R = ['#f2b98a', '#e8682a'], E = ['#ffffff', '#2a1a24', '#ffe08a', '#2f8f8a', '#ee8a72', '#d9596a'];
const P = (a, b, c, d, e, s, h) => [...R, a, b, c, d, e, ...E, s, h || '#f0dfb8'];
export const OUTFITS = {
  smith: { name: "Smith's Teal", price: 0, desc: 'What you were wearing when the bell rang.', parts: ['body', 'head', 'hairHero', 'belt', 'skirt', 'scarf', 'pauldronL', 'wraps', 'knees'], pal: P('#1f8a86', '#3a4468', '#7a4a2e', '#b9c6d2', '#f2bb42', '#d8303e') },
  reaper: { name: 'Field Reaper', price: 160, dmg: .06, desc: 'White robe and straw hat. +6% damage.', parts: ['body', 'head', 'hairHero', 'belt', 'robe', 'strawhat', 'wraps', 'scarf'], pal: P('#f7ecd6', '#c23440', '#3c3348', '#8d97a3', '#c2303c', '#c23440') },
  fox: { name: 'Fox Hood', price: 220, dodge: .1, desc: 'Light and quiet. Longer dodge.', parts: ['body', 'head', 'hood', 'belt', 'skirt', 'wraps', 'cape'], pal: P('#c8582a', '#4a3040', '#5a3a2e', '#b9c6d2', '#f6e2b8', '#e07a34') },
  storm: { name: 'Stormcoat', price: 340, need: 4, coin: .25, desc: 'Deep pockets. +25% coins.', parts: ['body', 'head', 'hairHero', 'belt', 'coat', 'scarf', 'gaunt', 'knees'], pal: P('#2f3f78', '#23264a', '#4a3a4a', '#a8b6d0', '#e8c25a', '#f0c24a') },
  frost: { name: 'Frostmoor Furs', price: 460, need: 6, hp: 20, desc: 'Warm and thick. +20 health.', parts: ['body', 'head', 'hairHero', 'belt', 'coat', 'cape', 'pauldrons', 'gaunt'], pal: P('#e8f0f8', '#5a7a9a', '#6b5a54', '#9fc4dc', '#8fd0e8', '#4f7fa8', '#dff4ff') },
  knight: { name: 'Gilded Plate', price: 640, need: 7, hp: 35, desc: "Brannoc's spare set. +35 health.", parts: ['body', 'head', 'hairHero', 'belt', 'plate', 'pauldrons', 'gaunt', 'knees', 'cape', 'skirt'], pal: P('#7a2f4a', '#4a4058', '#5a3a2e', '#d8b45a', '#fff0c0', '#8a2f3f') },
  husk: { name: 'King of Husks', price: 720, need: 9, dmg: .12, desc: 'They hate it. +12% damage.', parts: ['body', 'head', 'hairHero', 'crown', 'belt', 'robe', 'cape', 'pauldrons', 'wraps'], pal: P('#5a4a34', '#2f4a40', '#3a2a24', '#8a7a4a', '#7ff0d8', '#3a2f58') },
  bell: { name: 'Bellbreaker', price: 0, story: 1, hp: 30, dmg: .1, desc: 'Cast from the last bell. +30 health, +10% damage.', parts: ['body', 'head', 'hairHero', 'belt', 'plate', 'pauldrons', 'gaunt', 'knees', 'coat', 'scarf'], pal: P('#1f2a44', '#1a2036', '#3a2a3a', '#46b8a8', '#ffd98a', '#ff5a4a') }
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
