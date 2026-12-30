// Hands on: reach, clinch, then three ways out. A knee, a throw over the shoulder, or a full turn and let go.
import { THREE, G, PI, TAU, rnd, clamp, ss, damp, wrap, v3, emit, star, sfx, soil, stamp, dust, ghost, $ } from './world.js';
import { H, p } from './beast.js';
import { S, units, live, power, POSE, fling } from './actors.js';
export const GR = { cd: 0, o: null, n: 0, slams: 0, clubs: 0, knees: 0, miss: 0, rest: 0 }, thrown = [];
const ok = u => !['dead', 'gone', 'spawn'].includes(u.st), small = u => u.c.po <= 62 && !u.c.boss && !u.c.duel, plain = () => !G.duel && !G.pvp && !G.practice, sn = Math.sin, bend = (l, r) => ({ legL: l[0], shinL: [l[1], 0, 0], legR: r[0], shinR: [r[1], 0, 0] });
/* ---------- the hero ---------- */
export const LUNGE = { at: [0, -.16, .12], hips: [.22, .35, 0], chest: [.35, .45, 0], head: [-.4, -.7, 0], armL: [-1.45, 0, .1], foreL: [-.1, 0, 0], armR: [.5, 0, -.5], foreR: [-.9, 0, 0], ...bend([[-1, 0, .1], .75], [[.75, 0, -.1], .35]) };
const CLINCH = t => ({ at: [0, -.13 + .012 * sn(t * 13), .04], hips: [.10, -.22, 0], chest: [.16, .10 + .05 * sn(t * 9), 0], head: [-.12, .12, 0], armL: [-1.3, 0, .2], foreL: [-.7, 0, 0], armR: [-1.3, 0, -.2], foreR: [-.7, 0, 0], ...bend([[-.62, 0, .16], .72], [[.5, 0, -.18], .42]) });
const KNEE = k => ({ at: [0, -.05, .1 * k], hips: [-.18 * k, .35 * k, 0], chest: [.3 - .3 * k, -.15, 0], head: [.1, 0, 0], armL: [-1, 0, .2], foreL: [-1, 0, 0], armR: [-1, 0, -.2], foreR: [-1, 0, 0], ...bend([[.12, 0, .1], .18], [[-1.75 * k + .4 * (1 - k), 0, -.05], 2 * k + .4 * (1 - k)]), footR: [.5 * k, 0, 0] });
const LOAD = { at: [0, -.30, -.04], hips: [.3, 0, 0], chest: [.45, .25, 0], head: [-.2, 0, 0], armL: [-2.5, 0, .2], armR: [-2.5, 0, -.2], ...bend([[-1, 0, .22], 1.35], [[-.8, 0, -.22], 1.3]) };
const DUMP = { at: [0, -.22, .10], hips: [.62, 0, 0], chest: [.75, -.1, 0], head: [-.5, 0, 0], armL: [-1.35, 0, .1], armR: [-1.35, 0, -.1], ...bend([[-1.15, 0, .2], .95], [[.35, 0, -.2], .45]) };
const SWING = t => ({ at: [0, -.12, -.10], hips: [-.16, 0, 0], chest: [-.14, 0, 0], head: [.12, 0, 0], armL: [-1.4, 0, .1], armR: [-1.4, 0, -.1], ...bend([[-.45 + .5 * sn(t * 24), 0, .2], .6], [[-.45 - .5 * sn(t * 24), 0, -.2], .6]) });
const LETGO = { at: [0, -.10, .10], hips: [.2, .25, 0], chest: [.35, .3, 0], head: [-.3, -.4, 0], armL: [-1.7, 0, .55], armR: [-1.7, 0, -.55], foreL: [-.1, 0, 0], foreR: [-.1, 0, 0], ...bend([[-.8, 0, .1], .7], [[.6, 0, -.1], .3]) };
/* ---------- the one he is holding ---------- */
export const HOLD = t => ({ hips: [-.06, 0, 0], chest: [-.1 + .07 * sn(t * 17), .12 * sn(t * 8), 0], head: [.3, .25 * sn(t * 7), 0], armL: [-1.2, 0, .1], armR: [-1.2, 0, -.1], foreL: [-1, 0, 0], foreR: [-1, 0, 0], ...bend([[-.25 + .3 * sn(t * 15), 0, .12], .5], [[.15 - .3 * sn(t * 15), 0, -.12], .45]), footL: [.5, 0, 0], footR: [.5, 0, 0] });
const FOLD = { hips: [.35, 0, 0], chest: [.8, 0, 0], head: [.5, 0, 0], armL: [-.6, 0, .5], armR: [-.6, 0, -.5], foreL: [-.6, 0, 0], foreR: [-.6, 0, 0], ...bend([[.3, 0, .15], .5], [[.45, 0, -.15], .6]) };
export const LIMP = t => ({ hips: [0, 0, 0], chest: [-.25, 0, 0], head: [-.35, 0, 0], armL: [-2.5, 0, .3], armR: [-2.5, 0, -.3], foreL: [-.3, 0, 0], foreR: [-.3, 0, 0], ...bend([[.35 + .25 * sn(t * 13), 0, .2], .5], [[.1 - .25 * sn(t * 13), 0, -.2], .8]) });
/* ---------- hands that really hold: bend an arm so that the hand is at a point in the world ---------- */
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(); export const wp = (b, v = v3()) => v.setFromMatrixPosition(b.matrixWorld);
const turnTo = (o, c, goal) => { const a = wp(o), cur = wp(c).sub(a).normalize(), w = goal.clone().sub(a).normalize(); qa.setFromUnitVectors(cur, w); o.getWorldQuaternion(qb).premultiply(qa); o.parent.getWorldQuaternion(qa).invert(); o.quaternion.copy(qa.multiply(qb)); o.updateMatrixWorld(true); };
export function reach(r, side, T, w = 1) {
  if (w <= 0) return; const B = r.bones, i = side ? 9 : 6, k = r.g.scale.x, A = wp(B[i]), la = B[i + 1].position.length() * k, lb = B[i + 2].position.length() * k, to = wp(B[i + 2]).lerp(T, w).sub(A), D = clamp(to.length(), .12, (la + lb) * .995); to.normalize();
  const y = r.g.rotation.y, s = side ? -.8 : .8, pole = v3(Math.cos(y) * s, -1, -Math.sin(y) * s); pole.addScaledVector(to, -pole.dot(to)).normalize(); const ca = clamp((la * la + D * D - lb * lb) / (2 * la * D), -1, 1);
  turnTo(B[i], B[i + 1], A.clone().addScaledVector(to, la * ca).addScaledVector(pole, la * Math.sqrt(1 - ca * ca))); turnTo(B[i + 1], B[i + 2], A.clone().addScaledVector(to, D));
}
export const onChest = (u, x, y, z) => u.rig.bones[1].localToWorld(v3(x, y, z));
/* ---------- what can be done now ---------- */
const hint = document.createElement('div'); hint.id = 'hold'; $('hud').append(hint);
const say = v => { if (hint.v === v) return; hint.v = v; hint.className = v ? 'on' : ''; if (v) hint.innerHTML = document.body.classList.contains('touch') ? '<b>Slash</b>Knee<b>Special</b>Slam<b>Grab</b>Throw' : '<kbd>J</kbd>Knee<kbd>K</kbd>Slam<kbd>E</kbd>Throw'; };
const can = u => small(u) && !u.c.fly && !u.mt && !(u.c.po > 40 && !['stun', 'hurt', 'rec', 'down'].includes(u.st) && u.hp > u.max * .4);
const angle = w => Math.atan2(w.pos.x - p.pos.x, w.pos.z - p.pos.z), gap = w => w.pos.distanceTo(p.pos);
export function grab() {
  if (GR.o) { GR.o.want ??= 'throw'; return true; }
  if (!plain() || !H.live() || !G.combat || p.ride || G.net2 || GR.cd > 0 || ['dead', 'fin', 'exec', 'lock', 'art', 'joint', 'hurt', 'bow'].includes(p.st)) return false;
  const f = G.wish || p.yaw, turn = w => Math.abs(wrap(angle(w) - f)), far = w => gap(w) - w.r, val = w => far(w) + turn(w) * 1.3, u = live(0).filter(w => ok(w) && !w.c.still && w.st !== 'air' && far(w) < 3.3 && (turn(w) < 1.25 || far(w) < 1.1)).sort((a, c) => val(a) - val(c))[0];
  G.bare = 1; p.buf = null; if (!u) { GR.miss = .34; GR.cd = .5; p.yaw = f; p.st = 'idle'; p.t = 0; p.jp = LUNGE; p.vx = Math.sin(f) * 8; p.vz = Math.cos(f) * 8; sfx.swing(); return false; }
  p.yaw = angle(u); GR.o = { u, t: 0, s: 'reach', x: p.pos.x, z: p.pos.z, ux: u.pos.x, uz: u.pos.z, no: !can(u), kn: 0 }; if (!GR.o.no) look(p.yaw, 1.15); GR.cd = .9; p.st = 'joint'; p.t = 0; p.vx = p.vz = 0; p.inv = Math.max(p.inv, .5); if (!GR.o.no) { u.pup = 1; u.go = 0; u.lineOff?.(); } sfx.dodge(); ghost(p.rig, '#ffd9a0', .28); return true;
}
const arm = (u, v) => { u.bareT = v ? 0 : 1; for (const w of u.rig?.weps || []) w.visible = !!v; }; const look = (a, w) => { if (S.freeCam) return; const s = GR.o.side ??= Math.abs(wrap(a + w - G.yaw)) < Math.abs(wrap(a - w - G.yaw)) ? 1 : -1; if (G.hug === undefined) G.hugY = G.yaw; G.hug = a + s * w; }, unlook = () => { G.hug = undefined; }; const free = u => { u.pup = 0; u.y = 0; u.rig?.flip(0); }, letGo = () => { GR.o = null; G.bare = 0; say(0); unlook(); p.jp = null; p.st = 'idle'; p.t = 0; };
/** where a throw goes: the way the stick points, else at somebody */
const heading = u => { const L = live(0).filter(w => w !== u && ok(w) && gap(w) < 10).sort((a, c) => gap(a) - gap(c)), q = G.wish ? L.find(w => Math.abs(wrap(angle(w) - G.wish)) < .5) : L[0]; return q ? angle(q) : G.wish || p.yaw; };
/* he stands (or hangs) at distance D in direction a, h above the ground, tipped by f towards the hero */
const place = (u, a, D, h, f, P, k, dt) => { u.pos.set(p.pos.x + Math.sin(a) * D, 0, p.pos.z + Math.cos(a) * D); u.yaw = a + PI; u.y = h; u.sync(dt); u.rig.pose(P, 1 - Math.exp(-k * dt)); u.rig.flip(f); u.rig.g.visible = true; u.rig.g.updateMatrixWorld(true); };
const body = (P, k, dt) => { p.jp = P; p.rig.pose(P, 1 - Math.exp(-k * dt)); p.rig.at(p.pos, p.yaw, 0); p.rig.g.updateMatrixWorld(true); };
const both = (u, x, y, z, w = 1) => { reach(p.rig, 0, onChest(u, -x, y, z), w); reach(p.rig, 1, onChest(u, x, y, z), w); };
const after = (P, t) => { GR.o = null; G.bare = 0; say(0); p.jp = P; p.st = 'joint'; p.t = 0; GR.rest = t; GR.hugT = .34; };
const DO = {
  reach(o, u, T, dt) {
    const k = ss(0, .15, T), a = p.yaw, D = Math.max(0, Math.hypot(o.ux - o.x, o.uz - o.z) - (o.no ? .95 + u.r * .5 : .66)); p.pos.set(o.x + Math.sin(a) * D * k, 0, o.z + Math.cos(a) * D * k); body(LUNGE, 34, dt); if (Math.random() < .5) soil(p.pos.x, p.pos.z, 1);
    if (!o.no) { place(u, a, Math.hypot(o.ux - p.pos.x, o.uz - p.pos.z), 0, 0, HOLD(G.t), 20, dt); reach(p.rig, 0, onChest(u, -.07, .2, .13), ss(.05, .14, T)); } if (T < .16) return;
    if (o.no) { letGo(); sfx.thud(.4); if (!u.c.boss) { u.vx += Math.sin(a) * 5; u.vz += Math.cos(a) * 5; u.brk(8); } p.vx = -Math.sin(a) * 6; p.vz = -Math.cos(a) * 6; H.say(u.c.boss ? 'Too big to throw' : 'Tire him first'); return; }
    GR.n++; sfx.thud(.55); H.speak?.(u, 'hurt'); G.stop = .05; G.shake = Math.max(G.shake, .18); star(onChest(u, 0, .2, .15), 1.8, '#ffe7a0', 0, .18); o.to('hold', { end: .62 });
  },
  hold(o, u, T, dt) {
    body(CLINCH(G.t), 24, dt); place(u, p.yaw, .60 + .025 * sn(G.t * 11), .05 + .02 * sn(G.t * 15), .05, HOLD(G.t), 22, dt); both(u, .08, .21, .13); const w = i => wp(p.rig.bones[i]).lerp(wp(p.rig.bones[i + 1]), .55); reach(u.rig, 1, w(7), .9); reach(u.rig, 0, w(10), .9);
    if (o.next) { o.next = 0; return o.to('knee', { hit: 0 }); } if (!o.want && T < o.end) return; say(0); sfx.dodge(); H.speak?.(u, 'hurt'); const want = o.want || 'throw';
    if (want === 'shove') { free(u); letGo(); u.set('hurt'); u.vx = Math.sin(p.yaw) * 11; u.vz = Math.cos(p.yaw) * 11; p.buf = 'dodge'; p.bufT = .2; return; }
    if (want === 'slam') return arm(u, 0), o.to('slam', { a0: p.yaw, turn: G.wish ? wrap(G.wish - PI - p.yaw) : 0 });
    let turn = wrap(heading(u) - p.yaw); const s = turn >= 0 ? 1 : -1; while (Math.abs(turn) < 4) turn += s * TAU; arm(u, 0); look(p.yaw + turn, .75); o.to('swing', { a0: p.yaw, turn, d: .30 + Math.abs(turn) * .045, seen: new Set([u]) });
  },
  knee(o, u, T, dt) {
    const k = T < .13 ? ss(.03, .13, T) : 1 - ss(.17, .30, T); body(KNEE(k), 60, dt); place(u, p.yaw, .58 + .06 * k, .04 + (T > .12 ? .16 * k : 0), .10 + .18 * k, o.hit ? FOLD : HOLD(G.t), o.hit ? 46 : 20, dt); both(u, .08, .21, .13);
    if (!o.hit && T > .125) { o.hit = 1; o.kn++; GR.knees++; const at = onChest(u, 0, -.05, .16); u.hurt(power() * (.45 + .15 * o.kn), 14, { from: p.pos, heavy: o.kn > 2, kb: 0, at, zone: 'body' }); star(at, 2.4 + o.kn * .6, '#ffe7a0', 1, .2); sfx.thud(.8); if (o.kn > 2) sfx.crit(); G.stop = .05 + .02 * o.kn; G.shake = Math.max(G.shake, .2 + .08 * o.kn); G.fov = -3; H.style?.('knee', 5); if (!ok(u)) { free(u); return letGo(); } }
    if (T > .30) o.to('hold', { end: o.kn > 2 ? .22 : .55 });
  },
  slam(o, u, T, dt) {
    const L = .50, A = o.a0 + o.turn * ss(0, .34, T), q = ss(.14, L, T), e = q * .65 + q * q * .35; p.yaw = A + PI * ss(0, .20, T); body(T < .24 ? LOAD : DUMP, 26, dt);
    const D = e <= 0 ? .60 - .2 * ss(.02, .16, T) : .42 * Math.cos(Math.min(1, e * 2) * PI / 2) - 1.15 * ss(.35, 1, e), h = 1.02 * sn(clamp(e * 1.08) * PI) - .80 * ss(.55, 1, e); place(u, A, D, h, 1.5 * PI * ss(.10, L, T), LIMP(G.t), 22, dt); both(u, .1, .2, .1, 1 - ss(L - .08, L, T)); G.fov = -4 * q; if (T < L) return;
    const x = u.pos.x, z = u.pos.z; free(u); u.set('down'); u.vx = u.vz = 0; u.rig.pose(POSE.lie(), 1); u.sync(dt); GR.slams++;
    stamp(x, z, 3, 3, 0, 1, .9); soil(x, z, 22); dust(x, z, 12, 1.6); emit(22, x, .15, z, { c: 'dust', k: 1, size: .9, s: 6.5, up: .8, g: 0, dr: 3, life: .55, al: .65 }); star(v3(x, .4, z), 6.5, '#ffe0a0', 1, .3); sfx.hammer(); sfx.thud(1); G.shake = Math.max(G.shake, .7); G.stop = .09; G.lines = Math.max(G.lines || 0, .7); G.fov = -7;
    u.hurt(power() * 2.1, 40, { from: null, crit: 1, heavy: 1, kb: 0, zone: 'body', at: v3(x, .3, z) }); for (const w of live(0)) if (w !== u && ok(w) && Math.hypot(w.pos.x - x, w.pos.z - z) < 2.7 + w.r) w.hurt(power() * .8, 26, { from: v3(x, 0, z), heavy: 1, kb: 6 }); if (ok(u)) { u.set('down'); u.t = .25; u.poise = 0; u.y = 0; } p.pos.set(o.ax, 0, o.az); H.style?.('slam', 14); after(DUMP, .20);
  },
  swing(o, u, T, dt) {
    const k = clamp(T / o.d), a = p.yaw = o.a0 + o.turn * k * k * (1.6 - .6 * k), up = ss(0, .22, T); body(SWING(G.t), 26, dt); place(u, a, .62 + .46 * up, .10 + .16 * up, 1.3 * up, LIMP(G.t), 24, dt); both(u, .13, .24, 0);
    if (Math.random() < .7) emit(1, p.pos.x + rnd(-1, 1), .12, p.pos.z + rnd(-1, 1), { c: 'dust', k: 1, size: .6, s: 1.6, up: .7, g: 0, life: .45, al: .45 }); for (const [i, at] of [[1, .3], [2, .7]]) if (k > at && (o.w || 0) < i) { o.w = i; sfx.swing(); }
    if (up > .8) for (const w of live(0)) if (!o.seen.has(w) && ok(w) && !w.c.still && gap(w) < 2.1 + w.r && Math.abs(wrap(angle(w) - a)) < .7) { o.seen.add(w); w.hurt(power() * .8, 26, { from: p.pos, heavy: 1, kb: 8 }); sfx.thud(.7); G.stop = .04; H.style?.('swing', 7); GR.clubs++; }
    if (k < 1) return; free(u); fling(u, Math.sin(a) * 23, Math.cos(a) * 23); u.hp0 = 1.3; u.y = .55; u.rig.pose({ ...LIMP(0), hips: [1.3, 0, 0] }, 1); u.sync(dt); thrown.push({ u, t: 0, d: 1 }); sfx.heavy(); G.shake = Math.max(G.shake, .3); G.stop = .04; G.fov = -5; H.style?.('throw', 14); after(LETGO, .17); if (!S.tipG) { S.tipG = 1; H.tip?.('Throw them into walls, fires, the sea, or each other. Or slam them down with K.', 7); }
  } };
export function stepHold(dt) {
  if (GR.hugT > 0 && (GR.hugT -= dt) <= 0) unlook();
  for (const w of units) if (w.bareT && !w.pup && !['air', 'down', 'stun'].includes(w.st)) arm(w, 1);
  GR.cd = Math.max(0, GR.cd - dt); if (GR.miss > 0) { p.buf = null; if ((GR.miss -= dt) <= 0 || p.st !== 'idle') { GR.miss = 0; G.bare = 0; if (p.jp === LUNGE) p.jp = null; } }
  const o = GR.o; if (!o) { if (GR.rest > 0) { GR.rest -= dt; p.vx = damp(p.vx, 0, 14, dt); p.vz = damp(p.vz, 0, 14, dt); if (GR.rest <= 0) { GR.rest = 0; p.jp = null; if (p.st === 'joint') { p.st = 'idle'; p.t = 0; } } } return; }
  const u = o.u; o.t += dt; p.st = 'joint'; p.vx = p.vz = 0; p.inv = Math.max(p.inv, .25); if (!units.includes(u) || !ok(u)) { free(u); return letGo(); } o.to ??= (s, x) => { o.s = s; o.t = 0; Object.assign(o, x); };
  if (o.s === 'reach') o.ax = undefined; else if (o.ax === undefined) { o.ax = p.pos.x; o.az = p.pos.z; } else p.pos.set(o.ax, 0, o.az);
  if (o.s === 'hold' || o.s === 'knee') { say(1); const b = p.buf; if (b) { p.buf = null; if (b === 'light') o.kn < 3 ? o.next = 1 : o.want = 'throw'; else if (b === 'heavy') o.want = 'slam'; else if (b === 'dodge' || b === 'parry') o.want = 'shove'; } }
  DO[o.s](o, u, o.t, dt);
}
export const clearGrab = () => { if (GR.o) { free(GR.o.u); GR.o = null; } GR.rest = GR.miss = 0; G.bare = 0; unlook(); GR.hugT = 0; thrown.length = 0; say(0); };
