// The three great foes of the Long Valley, and what is hidden in the other nine regions.
import { cast as north } from './north.js'; import { cast as east } from './east.js'; const cast = (...a) => north(...a) || east(...a);
import { G, TAU, PI, rnd, v3, emit, star, flash, sfx, dust } from './world.js';
import { H, p } from './beast.js';
import { S, dressHero } from './actors.js';
import { LAND } from './lands.js';
import { WEAPONS, OUTFITS } from './items.js';
/* c: where the fight happens, from the middle of the region; at: where they wait; from: where you begin again after losing */
export const GREATS = {
  march: { t: 'lord', id: 'edric', n: 'Lord Edric of Hollowmarch', c: [0, 1], r: 17, at: [0, -9.6], yaw: 0, from: [0, 9], pose: 'sit', seat: ['throne', 0, -10.4], air: 'still', act: 'Stand before the lord', gift: ['w', 'hollow'],
    ask: ['edric: You came in by the gate. Nobody comes in by the gate. I had it shut.', 'edric|angry: I kept my people safe from that bell. Every one of them is still inside these walls. Every one.', 'rook: I know. I met them.', 'edric: Then you know why you cannot leave.'], end: ['edric|sad: Is it quiet out there now? Open it, then. Open the gate.', '~: The sword is very cold, and much lighter than it looks. Someone has scratched a word inside the guard: sorry.'] },
  falls: { t: 'mere', id: 'mere', n: 'The Weeping One', c: [-14, 2], r: 14, at: [-20, -4], yaw: 1.2, from: [-8, 5], pose: 'sad', air: 'still', act: 'Speak to the woman by the water', gift: ['o', 'river'],
    ask: ['mere|sad: Give me a name. Any name. I had one, and the water has it now.', 'rook: What happened to you?', 'mere: They came to the edge to forget, and I took what they brought. All of it. Do you know how heavy it is?', 'mere|angry: You are carrying so much. Put it down. Put it down here.'], end: ['mere: Oh. It is only water. I thought it was all of them.', '~: The river goes on falling, but it sounds like a river now. A blue coat lies folded on the stones, quite dry.'] },
  giants: { t: 'stone', id: 'stone', n: 'The Unfinished Man', c: [-1, 27], r: 18, at: [-1, 33], yaw: PI, from: [-1, 17], pose: 'kneel', scale: 2.5, air: 'still', act: 'Pull the chisel out', gift: ['w', 'chisel'],
    ask: ['~: A chisel stands in the chest of the stone, left there in the middle of a stroke. The stone round it is warm.', 'rook: Somebody went home for supper and never came back.', 'stone: Finish.', 'stone|angry: Finish. Me.'], end: ['stone: Hands. He gave me hands.', '~: The stone settles, and is a hill again. But it is a hill with its eyes closed, and that is more than the mason ever managed.'] }
};
/** What each region hides: a weapon (w) or clothes (o). */
export const HIDDEN = { reed: ['w', 'heron'], terraces: ['o', 'rain'], greensea: ['w', 'silence'], pass: ['o', 'courier'], crow: ['w', 'magpie'], orchard: ['w', 'feast'], steps: ['w', 'thirty'], grave: ['w', 'flank'], moonwell: ['o', 'moonrobe'] };
export const RELICS = LAND.relics.map(([r, x, z]) => ({ id: 'k_' + r, k: 'relic', w: 'relic', r, x, z, a: 0, n: 0 }));
export const LORDS = Object.entries(GREATS).map(([r, g]) => ({ id: 'g_' + r, k: 'great', w: 'great', r, x: LAND.R[r][0] + g.at[0], z: LAND.R[r][1] + g.at[1], a: g.yaw, n: 0, g }));
export const RINGS = Object.entries(GREATS).map(([r, g]) => [LAND.R[r][0] + g.c[0], LAND.R[r][1] + g.c[1], g.r - 1.5]).concat(RELICS.map(q => [q.x, q.z, 5]));
export const thing = ([k, id]) => k === 'w' ? WEAPONS[id] : OUTFITS[id];
export function give([k, id]) { if (k === 'w') { if (!(id in S.weapons)) S.weapons[id] = 0; } else if (!S.outfits.includes(id)) S.outfits.push(id); const q = p.pos; star(v3(q.x, 1.4, q.z), 7, '#8ff0dc', 1, .8); flash(v3(q.x, 1.4, q.z), '#8ff0dc', 12, 2, .8); emit(40, q.x, 1, q.z, { c: 'soul', k: 3, size: .18, s: 2.6, up: 5, g: -1, life: 2, r: 1 }); sfx.win(); H.say(thing([k, id]).name); }
/* new spells for the great ones, added to the shared list */
let old = null; const later = (t, f) => { const R = G.region, n = G.greatN; const go = () => { if (G.region === R && G.greatN === n && H.live() && G.combat) f(); }; Q.push({ t, go }); }, Q = [];
export function stepGreat(dt) { for (let i = Q.length - 1; i >= 0; i--) if ((Q[i].t -= dt) <= 0) Q.splice(i, 1)[0].go(); }
export const hookSpells = () => { if (old) return; old = H.pattern; H.pattern = spell; };
const spell = (k, at, dmg, fx) => { if (cast(k, at, dmg, fx)) return; const hz = (x, z, r, d, q) => H.hazard(x, z, r, d, dmg, fx, q), to = Math.atan2(p.pos.x - at.x, p.pos.z - at.z), s = Math.sin(to), c = Math.cos(to);
  if (k === 'tide') { const d = Math.random() < .5 ? 1 : -1; for (let j = 0; j < 6; j++) { const g = Math.floor(rnd(1, 7)); later(j * .40, () => { for (let i = 0; i < 9; i++) if (i !== g && i !== g - 1) { const w = (i - 4) * 2.4, f = (j - 2.5) * 3.2 * d; hz(p.pos.x * .15 + at.x * .85 + c * f + s * w, p.pos.z * .15 + at.z * .85 - s * f + c * w, 1.35, .82, 1); } sfx.magic(); }); } } // the river comes across from the side, with one way through every wave
  else if (k === 'charge') for (let j = 0; j < 2; j++) later(j * 1.0, () => { for (let l = -3; l < 4; l++) if ((l + 8 + j) % 2) for (let i = 0; i < 7; i++) hz(at.x + s * (i * 2.5 - 2) + c * l * 2.2, at.z + c * (i * 2.5 - 2) - s * l * 2.2, 1.12, .9 + i * .05, 1); H.say(j ? '' : 'The garrison charges'); }); // lanes, then the lanes between them
  else if (k === 'quarry') for (let i = 0; i < 12; i++) later(i * .24, () => { const a = rnd(TAU), r = i % 3 ? rnd(2, 7) : .4, x = p.pos.x + p.vx * .4 + Math.sin(a) * r, z = p.pos.z + p.vz * .4 + Math.cos(a) * r; hz(x, z, 1.9, 1.0, i % 2); later(.86, () => { H.shatter?.('stele', x, z, a, 1.1); dust(x, z, 4, 1); }); }); // half a hillside
  else if (k === 'quake') for (let j = 0; j < 5; j++) later(j * .30, () => { const n = 6 + j * 4, R = 2.2 + j * 2.5, o = rnd(TAU); for (let i = 0; i < n; i++) if (i % (n / 2 | 0) > 1) hz(at.x + Math.sin(o + i / n * TAU) * R, at.z + Math.cos(o + i / n * TAU) * R, 1.35, .72, 1); G.shake = Math.max(G.shake, .4); }); // rings run outward; two gaps in each
  else old(k, at, dmg, fx); };
/** The whole meeting: words, the fight, and what is left. */
export function* meet(g, r, E) { const Z = GREATS[r], [k, u0] = [E.g, E.who(Z.id)]; G.greatN = (G.greatN || 0) + 1; Q.length = 0; for (const u of [...E.units]) if (u.team === 0 || u.mine && u.id !== Z.id) u.drop(); if (!G.fails) { const d = Z.scale ? 5.4 : 3; p.pos.set(Z.at[0] + Math.sin(Z.yaw) * d, 0, Z.at[1] + Math.cos(Z.yaw) * d + (Z.seat ? .5 : 0)); p.yaw = Z.yaw + PI; yield* E.scene(Z.ask); } k.hero(Z.from[0], Z.from[1], Math.atan2(Z.at[0] - Z.from[0], Z.at[1] - Z.from[1])); E.who(Z.id)?.drop();
  H.arena('still', { at: { x: Z.c[0], z: Z.c[1] }, r: Z.r, quiet: 1 }); const x = Z.at[0] * .7 + Z.c[0] * .3, z = Z.at[1] * .7 + Z.c[1] * .3; yield* k.boss(Z.t, x, z, Z.yaw, {}); Q.length = 0; H.arenaOff(); E.actor(Z.id, Z.t, x, z, Z.yaw, Z.t === 'stone' ? 'kneel' : 'kneel', Z.scale); yield* E.scene(Z.end); const u = E.who(Z.id); if (u) { emit(60, u.pos.x, 1, u.pos.z, { c: Z.t === 'stone' ? 'dust' : 'soul', k: Z.t === 'stone' ? 1 : 3, size: Z.t === 'stone' ? 1.2 : .2, s: 3, up: 3, g: -.6, life: 1.8, r: 1.2 }); u.drop(); } E.won(r, Z); }
