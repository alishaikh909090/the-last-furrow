// Every champion has two strings of their own, with a rhythm to learn. Parry all of it and the answer is yours.
import { G, PI, TAU, rnd, clamp, ss, wrap, v3, emit, star, flash, sfx, ghost, slash, dust, $ } from './world.js';
import { H, p } from './beast.js';
import { units, live, power, POSE, spirit, collide, FOES } from './actors.js';
import { cut } from './moves.js'; import { bleed } from './gore.js'; import { BSTR } from './bros.js';
const ok = u => u && units.includes(u) && !['dead', 'gone', 'spawn'].includes(u.st), sn = Math.sin, cs = Math.cos;
/* [cut, wind-up]. h d u: cuts, v: overhead, t: thrust, k: kick, s: red, to be dodged. A long wind-up in the middle is a held blow: that is the trap. */
const Q = (nm, r, d, ph, seq) => ({ k: 'seq', w: 0, r, d, str: 1, nm, ph, seq });
export const STR = {
  captain: [Q('Three Knocks', 3.4, 15, 1, [['k', .55], ['k', .30], ['v', .82], ['h', .30]]), Q('Closing the Gate', 3.5, 15, 2, [['h', .50], ['h', .30], ['h', .30], ['t', .74], ['v', .40]])],
  twin: [Q('Threshing', 2.9, 14, 1, [['v', .60], ['v', .36], ['h', .36], ['v', .78]])],
  brannoc: [Q('The Old Measure', 3.3, 13, 1, [['h', .56], ['d', .30], ['u', .30], ['v', .84]]), Q('Unbeaten', 3.4, 13, 2, [['t', .46], ['h', .28], ['d', .28], ['h', .62], ['u', .28], ['v', .70]])],
  sen: [Q('First Cut of the Year', 3.2, 11, 1, [['d', .44], ['d', .24], ['h', .24], ['u', .66], ['d', .24]]), Q('Sheaf and Stubble', 3.3, 11, 2, [['h', .40], ['h', .22], ['h', .22], ['d', .58], ['d', .22], ['s', .54], ['v', .72]])],
  caul: [Q('Six Bells', 3.6, 14, 1, [['h', .54], ['h', .40], ['h', .30], ['v', .80]]), Q('The Late Bell', 3.7, 14, 2, [['d', .46], ['t', .28], ['u', .28], ['v', .92], ['h', .26], ['h', .26]])],
  hollow: [Q('Nobody Rings It', 6.8, 17, 1, [['h', .74], ['h', .46], ['v', .96]]), Q('It Rings Itself', 6.8, 17, 2, [['h', .60], ['v', .50], ['h', .86], ['h', .40], ['v', .70]])],
  lord: [Q('The Lord Receives', 3.7, 14, 1, [['h', .54], ['t', .34], ['h', .34], ['v', .84]]), Q('House Rules', 3.8, 14, 2, [['t', .48], ['t', .26], ['k', .52], ['d', .26], ['u', .30], ['v', .74]])],
  mere: [Q('Running Water', 3.5, 11, 1, [['d', .42], ['h', .22], ['d', .22], ['h', .60], ['u', .24]]), Q('Undertow', 3.6, 11, 2, [['h', .38], ['d', .20], ['s', .56], ['h', .66], ['d', .22], ['u', .54]])],
  stone: [Q('Dressing the Block', 6.4, 18, 1, [['h', .84], ['h', .56], ['v', .96]]), Q('Last Word', 6.5, 18, 2, [['v', .80], ['h', .56], ['h', .50], ['v', 1.05]])],
  ferry: [Q('Three Strokes', 4, 14, 1, [['h', .56], ['h', .44], ['h', .44], ['v', .86]]), Q('Against the Stream', 4.1, 14, 2, [['u', .50], ['h', .32], ['t', .70], ['h', .32], ['v', .60]])],
  vesper: [Q('The Pour', 4, 14, 1, [['d', .54], ['h', .34], ['d', .34], ['v', .86]]), Q('Cooling', 4.1, 14, 2, [['h', .48], ['h', .30], ['d', .74], ['u', .30], ['s', .56], ['v', .68]])],
  numb: [Q('One, Two, and', 3.9, 14, 1, [['h', .48], ['h', .48], ['t', .82], ['v', .34]]), Q('Long Division', 3.9, 14, 2, [['t', .44], ['t', .22], ['h', .60], ['d', .22], ['d', .22], ['v', .76]])],
  oriel: [Q('A Straight Line', 3.9, 13, 1, [['t', .50], ['t', .30], ['d', .30], ['h', .72], ['t', .26]]), Q('Crossed Out', 4, 13, 2, [['d', .44], ['d', .24], ['h', .24], ['v', .84], ['d', .24], ['d', .24], ['t', .60]])]
};
export const deal = () => { STR.gorran = [BSTR.gorran[0]]; STR.teale = [BSTR.teale[0]]; for (const k in STR) if (FOES[k] && !FOES[k].mv.some(m => m.str)) FOES[k].mv = FOES[k].mv.concat(STR[k]); };
/* how much a champion wants to play it: never twice in a row, never too soon */
export const wish = (u, m) => G.t < (u.strT ?? (u.strT = G.t + rnd(5, 9))) || u.phase < m.ph || G.practice || G.noDeath || (G.two && u.target?.() && u.target() !== p) ? 0 : m === u.strL ? .5 : G.two ? 7 : 3.4;
export const X = { s: null, a: null, on: 0, done: 0, tries: 0, fail: 0 }; let el = null;
function row() { if (!el) { el = document.createElement('div'); el.id = 'strg'; $('bossbar').appendChild(el); } return el; }
const paint = () => { const s = X.s; if (!s) return; row().innerHTML = `<span>${s.m.nm}</span>` + s.m.seq.map((q, i) => `<i class="${q[0] === 's' ? 'r ' : ''}${s.r[i] === 1 ? 'y' : s.r[i] === 0 ? 'n' : ''}"></i>`).join(''); el.className = 'on'; };
export function begin(u) { X.s = { u, m: u.mvn, r: [], ok: 1 }; X.tries++; u.strL = u.mvn; u.strT = G.t + rnd(13, 19); paint(); sfx.bell(.28); sfx.scrape?.(); star(u.pos.clone().setY(u.h * .8), 2.4, '#ffd24a', 0, .4); if ((X.tip = (X.tip || 0) + 1) === 1) H.tip?.('A string has a rhythm. Parry every gold blow, dodge the red ones, and you may answer it with J.', 7); }
/** one blow of the string has come down: what did you do about it? */
export function blow(u, m, r) { const s = X.s; if (!s || s.u !== u) return; const i = u.n; if (s.r[i] !== undefined) return; const good = r === 'parry' || (m.k === 's' && !r); s.r[i] = good ? 1 : 0; if (!good) s.ok = 0; else if (r === 'parry') sfx.tick?.(); paint(); }
function end(s) { X.s = null; const u = s.u, n = s.m.seq.length; let g = 0; for (let i = 0; i < n; i++) g += s.r[i] === 1 ? 1 : 0; const all = s.ok && g === n && ok(u); clearTimeout(X.hide); X.hide = setTimeout(() => { if (!X.s && el) el.className = ''; }, all ? 1900 : 900);
  if (!all) { X.fail++; return; } X.done++; row().className = 'on all'; X.a = { u, t: 1.9 }; p.ctr = 0; if (u.st !== 'stun') { u.set('rec'); u.t = -1.7; } u.arm = 0; H.say('Whole string. Answer: J'); G.slow = .7; G.slowK = .25; G.lines = 1; p.inv = Math.max(p.inv, .5); p.dg = 3; p.tired = false; spirit(24); star(u.pos.clone().setY(u.h * .7), 6, '#ffd24a', 1, .5); flash(u.pos.clone().setY(1), '#ffd98a', 9, 2, .5); sfx.bell(.8); }
/* ---------- the answer: three cuts through them and one from above ---------- */
let A = null; export const answering = () => !!A;
export function answer() { const o = X.a; if (!o || !ok(o.u) || o.u.pos.distanceTo(p.pos) > 7.5) return false; X.a = null; const u = o.u, a = Math.atan2(u.pos.x - p.pos.x, u.pos.z - p.pos.z), s = u.rig?.scale || 1; A = { u, t: 0, k: 0, a, R: 1.5 + u.r, s, M: u.pos.clone() }; X.on++; p.st = 'joint'; p.t = 0; p.buf = null; p.vx = p.vz = 0; p.inv = 3; p.combo = 0; p.rig.flip(0); u.pup = 1; u.vx = u.vz = 0; u.go = 0; u.lineOff?.(); H.xcam(u.pos, a, 2, 2.0); if (G.kc) { G.kc.r = Math.max(4, 3.5 * s); G.kc.h = 1.25 * Math.max(1, s * .8); G.kc.l = 1.05 * Math.max(1, s * .8); } H.shout?.('heavy'); sfx.heavy(); return true; }
const T = [.16, .40, .62, 1.12], CUT = ['kesa', 'uke', 'yoko', 'men'], TURN = [0, 2.2, -2.1, 0];
function stepA(dt) { const o = A, u = o.u; o.t += dt; const t = o.t; p.st = 'joint'; p.inv = Math.max(p.inv, .3); if (!units.includes(u)) return stop();
  const i = Math.min(3, T.findIndex(x => t < x) < 0 ? 3 : T.findIndex(x => t < x)), t0 = i ? T[i - 1] : 0, w = T[i] - t0, v = clamp((t - t0) / w), last = i === 3, th = o.a + TURN[i];
  if (t < T[3] + .5) { const from = o.a + (i ? TURN[i - 1] : 0) + (i ? PI : 0), r = o.R + (last ? .35 : .15); if (o.i !== i) { o.i = i; o.p0 = p.pos.clone(); if (i) ghost(p.rig, '#ffd24a', .4); } // circle to the next side of him
    const e = ss(.05, .72, v), x1 = o.M.x - sn(th) * r, z1 = o.M.z - cs(th) * r; let x = o.p0.x + (x1 - o.p0.x) * e, z = o.p0.z + (z1 - o.p0.z) * e; const dx = x - o.M.x, dz = z - o.M.z, d = Math.hypot(dx, dz) || 1, m = u.r + .55; if (d < m) { x = o.M.x + dx / d * m; z = o.M.z + dz / d * m; } p.pos.set(x, 0, z); p.lift = last ? 1.5 * sn(PI * clamp(v * 1.02)) * (v < 1 ? 1 : 0) : 0; p.yaw = Math.atan2(o.M.x - x, o.M.z - z); }
  p.jp = cut(CUT[i], Math.max(0, t - t0), w * .96);
  const back = Math.min(.5, o.k * .13); u.pos.set(o.M.x + sn(o.a) * back, 0, o.M.z + cs(o.a) * back); u.spin = 0; u.rig.pose({ ...POSE.hurt(), chest: [-.25 - .1 * o.k, (o.k % 2 ? 1 : -1) * .45, 0], head: [-.35, (o.k % 2 ? -1 : 1) * .3, 0] }, 1 - Math.exp(-(o.k ? 22 : 10) * dt)); u.sync(dt);
  if (o.k <= 3 && t >= T[o.k]) { const j = o.k++, big = j === 3, q = u.pos.clone().setY(u.h * .6), g = p.yaw; ghost(p.rig, '#ffd24a', .45); slash(p.pos, g, [1.6, -1.6, 1.8, 2.4][j], [-1.4, 1.5, -1.8, -.5][j], [.5, -.4, .1, 1.4][j], 1.1, 2.5 * Math.max(1, o.s * .8), '#ffd9a0', .26, .85); u.pup = 0; u.hurt(Math.max(power() * (big ? 4.6 : 1.5), u.max * (big ? .055 : .012)), 0, { from: p.pos, crit: 1, heavy: 1, kb: 0, at: q }); if (big && ok(u)) u.poise = Math.min(u.need * .985, u.poise + u.need * .40); if (ok(u)) u.pup = 1; bleed(q, g, big ? 26 : 12, big ? 1.3 : .9); sfx.blade(); (big ? sfx.crit : sfx.stab)(); G.stop = big ? .13 : .05; G.shake = Math.max(G.shake, big ? .9 : .35); G.fov = big ? -8 : -3; star(q, big ? 7 : 4, '#fff0d0', 2, .24, rnd(TAU)); G.hitsMade = (G.hitsMade || 0) + 1; if (big) { H.inkCut?.(.3, 4, u.pos); dust(u.pos.x, u.pos.z, 10, 1.2); p.focus = 3; } if (!ok(u)) { stop(); return; } }
  if (t > T[3] + .46) stop(); }
function stop() { const u = A?.u; A = null; p.jp = null; p.lift = 0; p.st = 'idle'; p.t = 0; p.inv = Math.max(p.inv, .5); if (u) { u.pup = 0; if (ok(u) && u.st !== 'turn') { u.set('stun'); u.exT = Math.max(u.exT || 0, 1.1); } } collide(p.pos, .4); }
export function stepStr(dt) { if (A) { stepA(dt); return; } if (X.a && ((X.a.t -= dt / Math.max(.4, G.sk || 1) * .6) <= 0 || !ok(X.a.u))) X.a = null; const s = X.s; if (!s) return; const u = s.u; if (!ok(u) || u.mvn !== s.m || !['wind', 'strike'].includes(u.st)) end(s); }
export const clearStr = () => { if (A) { const u = A.u; u.pup = 0; A = null; p.jp = null; p.lift = 0; if (p.st === 'joint') { p.st = 'idle'; p.t = 0; } } X.s = X.a = null; if (el) el.className = ''; };
H.answer = answer; H.strBlow = blow; H.strBegin = begin; H.strWish = wish;
