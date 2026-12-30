// Weapon forms: what heavy attacks turn into for each weapon, how a weapon enters the fight, and how it answers a parry.
import { THREE, G, PI, TAU, clamp, ss, damp, rnd, v3, slash, stamp, soil, dust, chaff, emit, star, sfx, ghost } from './world.js';
import { p, H } from './beast.js';
import { swing, shock, artHit, hue } from './actors.js';
// one blow: the cut the body makes, when it lands, damage, reach, arc, and what else it does
// k: kind of cut, s: side, v: how fast you travel to it, sd: sideways step, j: jump height, w: shockwave radius, slam, kb: knockback (negative pulls), brk: breaks guards, big: floors light enemies, wave: cracks run along the ground, life: health back per enemy
const B = (c, t, m, r, arc, o) => ({ c, t, m, r, arc, k: 'd', s: 1, ...o });
const F = (n, d, can, next, b, o) => ({ n, d, can, next, b, ...o });
// a: after one light. c: after three. two / three: the second and third heavy in a row. in: coming in with a swap
export const FORMS = {
  sword: {
    a: F('Turning Step', .66, .44, 1, [B('oback', .13, .8, 2.7, 1.8, { k: 'h', s: -1, sd: 7 }), B('stab', .36, 1.4, 3.3, .8, { k: 't', v: 17, brk: 1 })]),
    c: F('Four Winds', .92, .70, 3, [B('ocross', .14, .7, 2.9, 2, { k: 'h', s: -1, v: 8 }), B('turn', .34, .9, 3, 4, { k: 's', kb: -2 }), B('sweep', .54, 1.2, 3.1, 4, { k: 's', kb: 7 })]),
    two: F('Rising Answer', .70, .48, 2, [B('low', .17, 1.1, 2.9, 1.6, { k: 'u', v: 12 }), B('dive', .40, 1.2, 3, 2, { k: 'h', v: 8 })]),
    three: F('Falling Roof', .92, .62, 0, [B('down', .40, 2.5, 3.1, 1.6, { k: 'v', j: 1.2, v: 9, slam: 1, w: 2.6, big: 1 })]),
    in: F('Quick Draw', .50, .30, 1, [B('stab', .15, 1.3, 3.4, .8, { k: 't', v: 20 })]) },
  long: {
    a: F('Slipping Leaf', .74, .50, 1, [B('uke', .19, .9, 3, 2, { k: 'h', s: -1, sd: 9 }), B('gyaku', .44, 1.3, 3.1, 1.9, { s: -1, v: 12 })]),
    c: 'iai',
    two: F('Returning Tide', .82, .58, 2, [B('yoko', .19, 1.1, 3, 2, { k: 'h', v: 10 }), B('kiri', .47, 1.3, 3.1, 2.1, { v: 8 })]),
    three: F('Helmet Splitter', .98, .68, 0, [B('men', .44, 3, 3.3, 1.1, { k: 'v', v: 11, brk: 1, big: 1, slam: 1 })]),
    in: F('Draw Cut', .60, .36, 1, [B('kesa', .20, 1.5, 3.2, 1.7, { v: 18 })]) },
  fangs: {
    a: F('Under and Through', .62, .40, 2, [B('slide', .16, .7, 2.5, 1.8, { k: 'h', v: 18, past: 1 }), B('cross', .38, .9, 2.5, 2, { k: 'h', s: -1, turn: 1 })]),
    c: 'flurry',
    two: F('Three Teeth', .62, .42, 3, [B('riseM', .11, .6, 2.4, 1.7, { s: -1, v: 10 }), B('rise', .23, .6, 2.4, 1.7, { v: 8 }), B('crossM', .37, .8, 2.5, 2, { k: 'h', v: 8 })]),
    three: F('Hawk Drop', .84, .58, 0, [B('kick', .17, .7, 2.5, 1.2, { k: 'k', v: 12 }), B('slam', .50, 2.1, 2.8, 1.5, { k: 'v', j: 1.3, big: 1, slam: 1 })]),
    in: F('Leaping Bite', .56, .34, 2, [B('cross', .15, .6, 2.6, 2, { k: 'h', s: -1, j: .7, v: 17 }), B('lowM', .30, .8, 2.6, 2, { k: 'h', v: 8 })]) },
  claws: {
    a: F('Under the Arm', .58, .36, 3, [B('slide', .14, .7, 2.4, 1.8, { k: 'h', v: 20, past: 1 }), B('riseM', .30, .7, 2.3, 1.9, { s: -1, turn: 1 }), B('cross', .42, .8, 2.3, 1.9, { k: 'h' })]),
    c: F('Eight Hooks', .92, .68, 4, [B('rise', .10, .5, 2.4, 2, { v: 8 }), B('riseM', .19, .5, 2.4, 2, { s: -1, v: 6 }), B('cross', .28, .5, 2.4, 2, { k: 'h', v: 6 }), B('crossM', .37, .5, 2.4, 2, { k: 'h', s: -1, v: 6 }), B('turn', .56, 1.3, 2.7, 4, { k: 's', kb: 6, big: 1 })]),
    two: F('Climb Them', .74, .50, 2, [B('kick', .15, .8, 2.4, 1.2, { k: 'k', v: 14, j: .5 }), B('dive', .42, 1.3, 2.6, 1.8, { k: 'v', j: 1.2, v: 9, past: 1 })]),
    three: F('Open Book', .82, .58, 0, [B('cross', .20, 1.0, 2.5, 2.2, { k: 'h', v: 12 }), B('crossM', .24, 1.0, 2.5, 2.2, { k: 'h', s: -1 }), B('slam', .52, 2.2, 2.8, 1.5, { k: 'v', j: 1.2, v: 8, big: 1, slam: 1 })]),
    in: F('Pounce', .56, .32, 2, [B('dive', .20, 1.3, 2.8, 1.8, { k: 'v', j: 1.1, v: 22 }), B('lowM', .36, .7, 2.5, 2, { k: 'h', v: 8 })]) },
  chain: {
    a: F('Come Here', .84, .58, 1, [B('stab', .20, .7, 6.8, .34, { k: 't', ch: 'f' }), B('kesa', .52, 1.5, 3, 2, { v: 13 })]),
    c: F('Weather', 1.10, .82, 3, [B('turn', .22, .7, 3.8, 4, { k: 's', ch: 'o' }), B('sweep', .48, .8, 4.6, 4, { k: 's', ch: 'o' }), B('turn', .78, 1.4, 5.2, 4, { k: 's', ch: 'o', kb: 9, big: 1 })]),
    two: F('Round the Ankles', .86, .58, 2, [B('low', .22, .8, 5.4, .8, { k: 'h', ch: 'f', big: 1 }), B('rise', .54, 1.4, 2.9, 1.9, { k: 'u', v: 12 })]),
    three: F('Falling Bell', 1.06, .76, 0, [B('slam', .50, 2.8, 4.6, .9, { k: 'v', ch: 'd', j: 1.0, slam: 1, w: 3, brk: 1, big: 1 })]),
    in: F('First Link', .66, .40, 1, [B('stab', .20, 1.2, 7.2, .36, { k: 't', ch: 'f', brk: 1 })]) },
  spear: {
    a: F('Reed Sweep', .72, .48, 2, [B('wmid', .20, 1.1, 3.5, 2.4, { k: 'h', v: 9, big: 1 }), B('thrust', .45, 1.1, 3.8, .6, { k: 't', v: 12 })]),
    c: 'wheel',
    two: F('Heron', .74, .52, 3, [B('thrust', .13, .7, 3.7, .6, { k: 't', v: 12 }), B('thrust', .28, .7, 3.7, .6, { k: 't', v: 9 }), B('thrust', .46, 1.3, 4, .7, { k: 't', v: 14, brk: 1 })]),
    three: F('Vaulting Crane', 1.0, .70, 0, [B('kick', .20, .8, 2.7, 1.3, { k: 'k', v: 10, j: .5 }), B('lob', .60, 2.4, 3.8, 1.2, { k: 'v', j: 1.7, v: 7, slam: 1, w: 2.4, big: 1 })]),
    in: F('Running Pike', .56, .34, 1, [B('thrust', .18, 1.5, 4, .7, { k: 't', v: 21, brk: 1 })]) },
  scythe: {
    a: F('Hook', .74, .50, 1, [B('wlow', .24, 1.1, 3.7, 2.2, { k: 'h', v: 5, kb: -9 }), B('wup', .50, 1.1, 3.2, 2, { k: 'u', s: -1 })]),
    c: F('Reaping Ring', 1.02, .78, 3, [B('sweep', .20, .8, 2.9, 4, { k: 's', kb: -4, life: 1.5 }), B('turn', .44, 1, 3.4, 4, { k: 's', kb: -3, life: 1.5 }), B('whigh', .70, 1.3, 3.9, 4, { k: 's', kb: 8, life: 2 })]),
    two: F('Low Moon', .82, .56, 2, [B('kiri', .20, 1.1, 3.3, 2, { v: 9 }), B('uke', .46, 1.3, 3.4, 2.4, { k: 'h', s: -1, v: 7 })]),
    three: F('Last Sheaf', 1.04, .74, 0, [B('slam', .46, 2.5, 3.4, 1.4, { k: 'v', j: .8, v: 6, slam: 1, wave: 3, col: 'blood', big: 1 })]),
    in: F('Gathering Arc', .66, .42, 1, [B('whigh', .24, 1.5, 3.8, 3, { k: 'h', v: 11, kb: -7 })]) },
  hammer: {
    a: F('Anvil Lift', .92, .62, 1, [B('age', .28, 1.5, 3, 1.8, { k: 'u', v: 9 }), B('chop', .60, 1.5, 3, 1.8, { k: 'h', v: 7, kb: 9 })]),
    c: 'quake',
    two: F('Millstone', 1.04, .74, 2, [B('sweep', .28, 1.2, 3.2, 4, { k: 's', v: 5 }), B('turn', .62, 1.7, 3.3, 4, { k: 's', v: 5, kb: 11, big: 1 })]),
    three: F('Foundry Fall', 1.24, .92, 0, [B('men', .62, 3.6, 3.3, 1.8, { k: 'v', j: 1.5, v: 7, slam: 1, w: 4.4, brk: 1, big: 1 })]),
    in: F('Dropped Anvil', .82, .56, 1, [B('slam', .34, 2.1, 3.1, 1.8, { k: 'v', j: 1.1, v: 12, slam: 1, w: 3 })]) },
  great: {
    a: F('Shoulder Gate', .90, .62, 1, [B('bash', .18, .9, 2.4, 1.2, { k: 'k', v: 19, kb: 10, brk: 1 }), B('back', .52, 1.6, 3.4, 2.2, { k: 'h', s: -1, v: 12 })]),
    c: F('Wall of Iron', 1.24, .90, 2, [B('low', .22, 1.1, 3.2, 1.9, { k: 'u', v: 8 }), B('sweep', .52, 1.4, 3.4, 4, { k: 's', v: 7 }), B('slam', .90, 2.4, 3.4, 1.4, { k: 'v', v: 8, slam: 1, w: 3.2, big: 1 })]),
    two: F('Swinging Gate', .98, .68, 2, [B('yoko', .26, 1.3, 3.3, 2.2, { k: 'h', v: 9 }), B('back', .58, 1.6, 3.4, 2.3, { k: 'h', s: -1, v: 9, kb: 9 })]),
    three: F('Broken Causeway', 1.22, .90, 0, [B('men', .54, 3, 3.5, 1.4, { k: 'v', v: 8, slam: 1, wave: 5, col: 'dust', brk: 1, big: 1 })]),
    in: F('Falling Portcullis', .84, .56, 1, [B('back', .28, 2, 3.5, 2.3, { k: 'h', s: -1, v: 14, brk: 1 })]) }
};
export const RIPOSTE = { claws: 'crossM', chain: 'low', sword: 'low', long: 'yoko', fangs: 'dive', spear: 'thrust', scythe: 'wup', hammer: 'age', great: 'back' };
// how long the world stops when each kind of weapon bites: light cut, heavy cut
export const BITE = { claws: [.020, .055], chain: [.036, .085], fangs: [.022, .055], sword: [.034, .075], long: [.038, .085], spear: [.030, .075], scythe: [.044, .090], great: [.060, .115], hammer: [.070, .130] };
export const blowAt = (fm, T) => { let i = 0; while (i < fm.b.length - 1 && T > fm.b[i].t + .055) i++; return i; };
export function stepForm(h, near, dt, wx, wz) {
  const T = p.t, L = h.fm.b, i = blowAt(h.fm, T), q = L[i], t0 = i ? L[i - 1].t + .055 : 0, wait = p.ev <= i, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw); let vx = 0, vz = 0, lift = 0;
  if (q.turn && !h['u' + i] && near) { h['u' + i] = 1; p.yaw = Math.atan2(near.pos.x - p.pos.x, near.pos.z - p.pos.z); }
  if (wait && T > t0 + .015) { const gap = near ? near.d : 9, v = q.v ? (q.past ? q.v : near && gap < 9 ? clamp((gap - q.r * .40) * 13, 0, q.v) : q.v * .45) : 0; vx = fx * v; vz = fz * v; if (q.sd) { const s = h.sd ??= (wx * fz - wz * fx) < -.1 ? -1 : 1, k = Math.sin(clamp((T - t0) / (q.t - t0)) * PI) * q.sd * s; vx += fz * k; vz -= fx * k; if (near) p.yaw = Math.atan2(near.pos.x - p.pos.x, near.pos.z - p.pos.z); } }
  p.vx = damp(p.vx, vx, 32, dt); p.vz = damp(p.vz, vz, 32, dt); if (h.fm === FORMS.fangs.a && i === 0) p.inv = Math.max(p.inv, .05);
  if (q.j && T < q.t + .02) lift = Math.sin(clamp((T - t0) / (q.t + .02 - t0)) * PI * .96) * q.j; if (q.j && q.k === 'v' && q.j > 1) p.rig.flip(T < q.t ? ss(.15, 1, clamp((T - t0) / (q.t - t0))) * TAU : 0); p.lift = lift;
  if (wait && T > q.t - .05) { p.ev = i + 1; swing(q, q.t - T); if (q.k === 's') slash(p.pos, p.yaw, -3, 3.1, i % 2 ? -.1 : .1, q.r * .5, q.r, h.pow ? '#f0a020' : hue(), .3, .5 + i * .16); else if (q.k === 'v') slash(p.pos, p.yaw, 2.5, -.5, 1.38, q.r * .4, q.r, h.pow ? '#f0a020' : hue(), .3, .85); q.m > 1.4 ? sfx.heavy() : sfx.swing(); if (i) chaff(p.pos.x, p.pos.z, 6); }
  if (T > q.t && h.done !== i) { h.done = i; if (q.slam) { const x = p.pos.x + fx * q.r * .6, z = p.pos.z + fz * q.r * .6; G.shake = Math.max(G.shake, .38); sfx.thud(.8); if (!G.duel) soil(x, z, 16); dust(x, z, 5, 1.2); stamp(x, z, 2.8, 2.8, 0, 1, .9); } if (q.w) shock(q.w, .45);
    if (q.wave) { const P = p.pos.clone(); for (let n = 0; n < q.wave; n++) H.later(.05 + n * .07, () => { const x = P.x + fx * (q.r + n * 1.5), z = P.z + fz * (q.r + n * 1.5); artHit(x, z, 1.5, .7, q.col); stamp(x, z, 2, 2.6, p.yaw, 1, 1); }); } }
  return lift; }
