// Things to find and build: memory stones, night wardens, the village projects and a goat to ride.
import { THREE, G, PI, TAU, rnd, pick, clamp, damp, v3, scene, emit, dust, stamp, star, flash, sfx, tone, propMesh, solids } from './world.js';
import { H, p } from './beast.js';
import { S, dressHero, units } from './actors.js';
import { EXTRA } from './regions.js';
import { clock } from './fx.js';
/* ---------- memory stones: one hidden in every place, each with a voice in it ---------- */
export const STONES = {
  village: [-52, 14, 'I hid my first tooth under this stone. Mother said it would grow a mountain.'], fields: [51, 22, 'We raced to the far fence and back. Nobody won. We just kept running.'], mistwood: [-46, -34, 'I sang so the others could find me. They sang back. That is all a forest is.'],
  ember: [-50, 26, 'My father left his boots by the door. I still step around them.'], frost: [48, -30, 'It was so cold that our words froze. In spring we heard them all at once.'], marsh: [-49, 30, 'I lit a lamp for a stranger. The next night, a stranger lit one for me.'], citadel: [47, 6, 'I built this wall. My name is on the inside, where the rain cannot read it.']
};
let stone = null; export function layStone(id) { stone = null; const q = STONES[id]; if (!q || S.stones?.[id]) return; const m = propMesh('crystal', .8); m.position.set(q[0], 0, q[1]); scene.add(m); G.tmp.push(m); stone = { m, id, x: q[0], z: q[1], hum: 0 }; }
export const stoneNear = () => stone && Math.hypot(stone.x - p.pos.x, stone.z - p.pos.z) < 2.4 ? stone : null; export const stoneAt = () => stone;
export function takeStone(say) { const s = stone; stone = null; scene.remove(s.m); (S.stones ??= {})[s.id] = 1; S.hpUp = (S.hpUp || 0) + .5; const n = Object.keys(S.stones).length; dressHero(); p.hp = p.max; sfx.magic(); star(v3(s.x, 1.2, s.z), 8, '#c8f6ff', 1, .8); emit(50, s.x, 1, s.z, { c: 'soul', k: 3, size: .22, s: 3, up: 6, g: -1.4, life: 2, r: .8 }); flash(v3(s.x, 1.4, s.z), '#c8f6ff', 12, 2, .8); if (n === 7) { S.coins += 1500; S.iron += 20; } say(STONES[s.id][2], n); }
function stepStone(dt) { if (!stone) return; const d = Math.hypot(stone.x - p.pos.x, stone.z - p.pos.z); if (d < 30 && Math.random() < dt * (d < 14 ? 16 : 6)) emit(1, stone.x + rnd(-.6, .6), rnd(.3, 2.4), stone.z + rnd(-.6, .6), { c: 'soul', k: 3, size: .16, s: .3, up: 2.2, g: -1, life: 1.6 }); if (d < 24 && (stone.hum -= dt) < 0) { stone.hum = clamp(d / 9, .7, 2.6); tone(.12 * (1 - d / 26), .3, 1.4, 523 * (Math.random() < .5 ? 1 : 1.5), 521, 'sine'); } }
export const isNight = () => { if (G.region?.night) return true; const [x, y, k] = clock(S.time || 0); return (k < .5 ? x : y) === 'night'; };
/* ---------- the village grows ---------- */
export const BUILD = {
  stable: { n: 'The stable', d: 'Ride Gerald', x: 'A goat big enough to ride. Press T outside of missions to call him.', c: [260, 4], at: [30, -6], lay: [['tent', 30, -6, -1.2, 1.15, 1.8], ['goat', 26.6, -3.4, -2.2, 2.05, 1.1], ['fence', 26, -8.6, .3, 1, 0], ['fence', 32.4, -1.6, 1.4, 1, 0], ['barrel', 28.2, -8.4, 0, 1, .35], ['crate', 27.2, -8.8, .4, 1, .5]] },
  garden: { n: "Nona's garden", d: '+1 healing seed in every fight', x: 'Rows of seeds that close wounds. Nona says to eat the ugly ones first.', c: [320, 3], at: [-22, 14], lay: [...[0, 1, 2, 3, 4, 5].map(i => ['flowers', -24 + (i % 3) * 2.1, 12.4 + (i / 3 | 0) * 2.4, i, 1.25, 0]), ['shroom', -18.2, 15, 1, .8, 0], ['fence', -23, 17.2, 0, 1, 0], ['fence', -25.8, 13.6, 1.57, 1, 0], ['barrel', -19, 11.6, 0, 1, .35]] },
  market: { n: 'A proper market', d: 'Everything in the shop costs 20% less', x: 'Two more stalls. Pim finally has someone to compete with.', c: [450, 5], at: [21, -1], lay: [['stall', 20.6, 1.4, -1.5, 1, 1.5], ['stall', 20.8, -3.2, -1.7, 1, 1.5], ['crate', 18.4, -1, .3, 1, .5], ['barrel', 18.2, 3.6, 0, 1, .35], ['banner', 18.6, -4.4, .4, .9, .1]] },
  hall: { n: 'The training hall', d: '+10% damage', x: 'Sen wanted a roof. She got a hall, and pretends not to be pleased.', c: [600, 8], at: [7, -33], lay: [['house2', 7, -33.5, .15, 1.15, 3.6], ['dummy', 2.4, -30, .2, 1, .4], ['dummy', 11.8, -30, -.2, 1, .4], ['banner', 3.6, -29.6, 0, 1.1, .1], ['banner', 10.2, -29.6, 0, 1.1, .1]] },
  watch: { n: 'The watchtower', d: 'The map shows hidden memory stones', x: 'From the top you can see every place you have ever been lost in.', c: [700, 10], at: [-33, 7], lay: [['tower', -33.5, 7, 1.3, .62, 1.9], ['crate', -30, 4.6, .3, 1, .5], ['lantern', -30.4, 9.4, 1, 1, .2]] },
  bell: { n: 'A bell with no name', d: '+30 health', x: 'It does not take anything. It only says that supper is ready.', c: [900, 14], at: [0, 27], lay: [['shrine', 5.6, 28, -.5, 1.25, 1.4], ['lantern', 3.2, 25.4, 3, 1, .2], ['lantern', 8.4, 30, 2, 1, .2], ['blossom', 9.4, 26.4, 1, 1.1, .4], ['flowers', 4, 30, 2, 1.1, 0]] }
};
export const has2 = id => !!S.built?.[id]; export const applyBuilt = () => { EXTRA.village = Object.keys(BUILD).filter(has2).flatMap(k => BUILD[k].lay); };
/* ---------- Gerald ---------- */
let goat = null; const strays = []; G.stray = (m, y) => strays.push({ m, y: y + rnd(-1, 1), t: 0 });
H.ride = (on, any) => { if (!on) { if (p.ride) { p.ride = 0; if (goat) { G.stray(goat, p.yaw); goat = null; } sfx.goat(); } return; } if (p.ride || !(any || has2('stable')) || G.mode !== 'play') return; p.ride = 1; goat = propMesh('goat', 1.95); goat.position.copy(p.pos); scene.add(goat); sfx.goat(); dust(p.pos.x, p.pos.z, 8, 1.4); star(p.pos.clone().setY(1), 3, '#ffe7a0', 0, .4); };
H.rideAt = (dt, v) => { if (!goat) return; const k = Math.min(1, v / 9); goat.position.set(p.pos.x, (p.hop || 0), p.pos.z); goat.rotation.set(0, p.yaw, (p.bank || 0) * .8, 'YXZ'); if (v > 6 && Math.random() < dt * 14) { dust(p.pos.x, p.pos.z, 1, .9); stamp(p.pos.x, p.pos.z, 1.3, 1.3, 0, 1, .4); sfx.step(); } };
export const clearWild = () => { p.ride = 0; if (goat) scene.remove(goat); goat = null; for (const s of strays) scene.remove(s.m); strays.length = 0; stone = null; };
export function stepWild(dt) { stepStone(dt); for (let i = strays.length - 1; i >= 0; i--) { const s = strays[i]; s.t += dt; s.m.position.x += Math.sin(s.y) * 9 * dt; s.m.position.z += Math.cos(s.y) * 9 * dt; s.m.position.y = 0; s.m.rotation.set(0, s.y, 0); if (s.t > 3.5) { dust(s.m.position.x, s.m.position.z, 5, 1); scene.remove(s.m); strays.splice(i, 1); } } }
