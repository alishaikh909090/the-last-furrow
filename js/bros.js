// Gorran and Teale kept the same bridge for nineteen years. They fight as one man with four hands. When one of them falls, the other picks up what he was holding.
import { G, PI, TAU, rnd, clamp, ss, damp, wrap, v3, emit, star, flash, ring, dust, soil, ghost, sfx } from './world.js';
import { H, p } from './beast.js';
import { FOES, POSE, units, weaponMesh } from './actors.js';
const M = (k, w, r, d, o) => ({ k, w, r, d, ...o }), Q = (nm, r, d, ph, seq) => ({ k: 'seq', w: 0, r, d, str: 1, nm, ph, seq });
Object.assign(FOES, {
  gorran: { cast: 'gorran', scale: 1.3, hp: 3300, spd: 3.0, wep: 'hammer', po: 125, coin: 0, boss: 1, name: 'Gorran, Keeper of the Bridge', mv: [M('v', .92, 3.8, 24, { slam: 1 }), M('seq', 0, 3.7, 17, { seq: [['h', .68], ['v', .78]] }), M('s', .86, 3.9, 19), M('leap', .8, 11, 23), M('seq', 0, 3.5, 16, { seq: [['k', .55], ['h', .42]] })] },
  teale: { cast: 'teale', scale: 1.06, hp: 2500, spd: 4.8, wep: 'talon', po: 92, coin: 0, boss: 1, name: 'Teale, Keeper of the Bridge', mv: [M('seq', 0, 2.7, 9, { seq: [['d', .44], ['d', .20], ['h', .20], ['h', .20]] }), M('dash', .56, 11, 15), M('seq', 0, 2.8, 10, { seq: [['u', .42], ['h', .22], ['s', .46]] }), M('leap', .66, 12, 17), M('seq', 0, 2.8, 10, { seq: [['k', .40], ['d', .24], ['v', .42]] })] } });
export const BSTR = { gorran: [Q('Toll and Toll Again', 3.7, 16, 1, [['h', .62], ['h', .52], ['v', .92]]), Q('For Teale', 3.8, 14, 2, [['v', .66], ['d', .24], ['h', .24], ['v', .74], ['d', .22], ['h', .22]])],
  teale: [Q('Nineteen Winters', 2.8, 9, 1, [['d', .42], ['d', .20], ['h', .20], ['h', .20], ['v', .60]]), Q('For Gorran', 3.6, 14, 2, [['d', .40], ['d', .20], ['v', .74], ['h', .24], ['h', .22], ['v', .80]])] };
/* what the one who is left does with two weapons */
const RAGE = { gorran: [M('seq', 0, 3.6, 13, { seq: [['d', .46], ['h', .22], ['d', .22], ['v', .56]] }), M('v', .74, 3.8, 24, { slam: 1 }), M('dash', .56, 11, 19), M('seq', 0, 3.7, 15, { seq: [['h', .52], ['d', .24], ['s', .48], ['v', .56]] }), M('leap', .62, 13, 24), M('whirl', .7, 4.2, 14)],
  teale: [M('v', .62, 3.6, 22, { slam: 1 }), M('seq', 0, 3.5, 13, { seq: [['h', .44], ['h', .30], ['v', .48]] }), M('leap', .54, 14, 23), M('dash', .48, 12, 18), M('seq', 0, 3.5, 13, { seq: [['d', .38], ['u', .24], ['s', .44], ['v', .52]] }), M('whirl', .62, 4.2, 14)] };
export const SAY = { teale: ['teale|shock: Gorran? Get up. Get up.', 'teale|angry: He carried this for nineteen years. Now I will.'], gorran: ['gorran|shock: No. No, not the little one.', 'gorran|angry: Then I will be both of us.'] };
export const BR = { n: 0, duo: 0, alone: 0 }; let D = null, next = 0, kind = 0;
const ok = u => u && units.includes(u) && !['dead', 'gone'].includes(u.st), free = u => ['move', 'rec', 'block'].includes(u.st), sn = Math.sin, cs = Math.cos;
const go = (u, m) => { u.mvn = m; u.n = 0; u.go = 0; u.quick = 0; u.red = ['s', 'leap', 'whirl'].includes(m.k); u.set('wind'); };
/* ---------- two of them, one plan ---------- */
function plan(a, b) { const da = a.pos.distanceTo(p.pos), db = b.pos.distanceTo(p.pos); if (da > 9 || db > 12 || !free(a) || !free(b)) return; kind = (kind + 1) % 3; next = G.t + rnd(9, 13); BR.duo++;
  if (kind === 1) { go(b, M('dash', .52, 12, 13)); go(a, M('v', 1.24, 4.2, 24, { slam: 1 })); H.say('Hammer and Nail'); }
  else if (kind === 2) { go(a, M('seq', 0, 3.8, 15, { seq: [['h', .92], ['v', .86]] })); go(b, M('seq', 0, 2.9, 9, { seq: [['d', .46], ['h', .24], ['d', .72], ['h', .24]] })); H.say('Two Voices'); }
  else { go(b, M('leap', .98, 17, 21)); a.yaw = Math.atan2(p.pos.x - a.pos.x, p.pos.z - a.pos.z); go(a, M('s', .62, 4, 16)); ghost(b.rig, '#ffd9a0', .5); H.say('Up and Over'); }
  sfx.bell(.3); star(a.pos.clone().setY(a.h * .8), 2.4, '#ffd24a', 0, .4); star(b.pos.clone().setY(b.h * .8), 2.4, '#ffd24a', 0, .4); }
/* ---------- and then one ---------- */
function mourn(u, o) { D = { u, o, t: 0, k: 0, from: u.pos.clone(), a: Math.atan2(o.pos.x - u.pos.x, o.pos.z - u.pos.z) }; const d = Math.max(0, u.pos.distanceTo(o.pos) - 1.0); D.d = d; D.w = clamp(d / 8, .35, 1.1); BR.alone++; u.pup = 1; u.set('roar'); H.talk?.(SAY[u.type][0], 1); H.talk?.(SAY[u.type][1], 1); u.vx = u.vz = 0; u.lineOff?.(); u.go = 0; u.poise = 0; u.y = 0; u.spin = 0; }
function stepMourn(dt) { const o = D, u = o.u, W = o.w, t = o.t += dt; if (!units.includes(u)) { D = null; return; } p.inv = Math.max(p.inv, .3); { const dx = p.pos.x - o.o.pos.x, dz = p.pos.z - o.o.pos.z, d = Math.hypot(dx, dz) || 1; if (d < 3.4 && p.st !== 'exec') { p.pos.x += dx / d * 5 * dt; p.pos.z += dz / d * 5 * dt; } } u.vx = u.vz = 0; if (o.o.st === 'dead') o.o.t = Math.min(o.o.t, 1.1); let P;
  if (t < W) { const k = t / W; u.pos.set(o.from.x + sn(o.a) * o.d * k, 0, o.from.z + cs(o.a) * o.d * k); u.yaw = o.a; u.run += dt * 15; P = POSE.run(u.run, 1); }
  else if (t < W + 1.9) { if (!o.k) { o.k = 1; if (p.st !== 'exec' && !G.kc) { const s = u.c.scale || 1, a = Math.atan2(u.pos.x - p.pos.x, u.pos.z - p.pos.z); H.xcam?.(u.pos, a, 1, 2.9); if (G.kc) Object.assign(G.kc, { on: u, a: a + .75, r: 2.9 * s, h: .75 * s, l: .85 * s, still: 1 }); } H.talk?.(SAY[u.type][0]); } P = { ...POSE.kneel(G.t), head: [.45, 0, 0] }; }
  else if (t < W + 3.1) { if (o.k === 1) { o.k = 2; arm(u, o.o); sfx.scrape?.(); H.talk?.(SAY[u.type][1]); } P = { ...POSE.guard(G.t), chest: [-.2, 0, 0], head: [-.35, 0, 0], armR: [-2.4, 0, -.3], armL: [-2.2, 0, .3] }; }
  else { rise(u); return; }
  u.rig.pose(P, 1 - Math.exp(-14 * dt)); u.sync(dt); }
/** his own weapon goes to the left hand, his brother's to the right */
function arm(u, dead) { const own = u.c.wep, his = dead.c.wep, r = u.rig; if (dead.rig?.weps) for (const w of dead.rig.weps) w.visible = false; r.arm('hammer'); const n = weaponMesh('talon', r.mt); r.bones[8].add(n); r.weps.push(n); u.two = [own, his]; }
function rise(u) { D = null; u.pup = 0; u.alone = 1; u.phase = 2; u.c.mv = RAGE[u.type].concat(BSTR[u.type]); u.lastM = null; u.strT = G.t + 5; u.hp = Math.max(u.hp, u.max * .62); u.c.spd *= u.type === 'gorran' ? 1.34 : 1.04; u.c.po = u.type === 'teale' ? 118 : 140; u.dm *= 1.12; u.c.block = .22; u.cd = .2; u.set('move'); G.bossN = 1; G.bossName = u.c.name.split(',')[0] + ', alone'; ring(u.pos.x, u.pos.z, 9, 0, 8 * u.dm); flash(u.pos.clone().setY(1), '#ff5a40', 14, 2, .8); G.shake = .8; dust(u.pos.x, u.pos.z, 14, 1.5); soil(u.pos.x, u.pos.z, 16); sfx.bell(.9); H.speak?.(u, 'atk'); H.say(u.type === 'teale' ? 'He has his brother\u2019s hammer' : 'He has his brother\u2019s claws'); }
export function stepBros(dt) { if (D) { stepMourn(dt); return; } let a = null, b = null; for (const u of units) if (!u.team) { if (u.type === 'gorran') a = u; else if (u.type === 'teale') b = u; } if (!a && !b) return;
  for (const [u, o] of [[a, b], [b, a]]) if (ok(u) && !u.alone && o && !ok(o) && !u.pup && !['stun', 'air', 'enter', 'spawn'].includes(u.st) && p.st !== 'exec' && u.hp > 0) { mourn(u, o); return; }
  for (const u of [a, b]) if (ok(u) && u.alone && Math.random() < dt * 22) emit(1, u.pos.x + rnd(-.4, .4), rnd(.3, 1.6) * (u.c.scale || 1), u.pos.z + rnd(-.4, .4), { c: 'fire', k: 3, size: .12, s: .5, up: 1.8, g: -1.4, life: .6 });
  if (!ok(a) || !ok(b) || !H.live?.()) return; if (!next || next > G.t + 20) next = G.t + 7; if (G.t > next && !a.pup && !b.pup) plan(a, b);
  // while one of them is busy the other goes round to the far side
  for (const [u, o] of [[a, b], [b, a]]) if (u.st === 'move' && ['wind', 'strike'].includes(o.st)) { const back = Math.atan2(p.pos.x - o.pos.x, p.pos.z - o.pos.z), me = Math.atan2(u.pos.x - p.pos.x, u.pos.z - p.pos.z), w = wrap(back - me), s = Math.sign(w) * Math.min(1, Math.abs(w)) * 2.4; u.pos.x += cs(me) * s * dt; u.pos.z -= sn(me) * s * dt; } }
export const clearBros = () => { if (D?.u) D.u.pup = 0; D = null; next = 0; };
