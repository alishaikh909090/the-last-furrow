// How the human bosses think. They remember what you lean on, each has a stance of their own, and the last quarter of a fight is different from the first.
import { NORTH3, NORTHSAY } from './northfoes.js';
import { G, PI, TAU, rnd, pick, clamp, wrap, v3, emit, star, ring, ghost, dust, sfx, noise, flash, slash } from './world.js';
import { H, p } from './beast.js';
import { clip } from './clips.js';
import { S, units, df, setP, power, spirit } from './actors.js';
import { hitBody } from './moves.js';
const M = (k, w, r, d, o) => ({ k, w, r, d, ...o });
/* ---------- your habits: each one fades in about eight seconds ---------- */
export const HAB = { par: 0, dod: 0, lig: 0, far: 0, hea: 0 }; H.habit = (k, n = 1) => { HAB[k] += n; }; export const forget = () => { for (const k in HAB) HAB[k] = 0; };
export function stepHabits(dt) { const e = Math.exp(-dt / 8); for (const k in HAB) HAB[k] *= e; }
/* ---------- stances ---------- */
export const STANCE = {
  captain: { t: 2.1, col: '#cfe0ff', say: 'Shield raised', walk: 1.5, every: 11, pose: () => clip('Idle_Shield_Loop', (G.t * 30) % 70, { fade: .14 }), out: 'open', back: { k: 'seq', r: 3.4, d: 16, seq: [['k', .30], ['h', .34], ['v', .5]] } },
  brannoc: { t: 1.9, col: '#ffe6b0', say: 'He is waiting for you', walk: 0, every: 10, pose: u => clip('Sword_Block', 6 + Math.sin(G.t * 3) * .6, { fade: .16 }), out: 'open', back: { k: 'seq', r: 3.2, d: 15, seq: [['u', .30], ['h', .26], ['v', .55]] } },
  sen: { t: 1.4, col: '#c9d3dc', say: 'She is reading you', walk: 0, every: 8, pose: () => clip('Sword_Dash', 2 + Math.sin(G.t * 5) * .3, { fade: .12 }), out: 'dash', back: { k: 'seq', r: 3.1, d: 14, seq: [['d', .36], ['h', .2], ['s', .42]] }, slip: 1 },
  caul: { t: 2.0, col: '#7ff0d8', say: 'The bell listens', walk: 0, every: 12, pose: () => clip('Sword_Block', 6, { fade: .2, add: { chest: [-.12, 0, 0], head: [-.2, 0, 0] } }), out: 'ring', back: { k: 'ring', w: .42, r: 12, d: 17 } },
  lord: { t: 2.0, col: '#ffb0a0', say: 'The gate is shut', walk: 1.1, every: 11, pose: () => clip('Sword_Block', 6 + Math.sin(G.t * 3) * .5, { fade: .16 }), out: 'open', back: { k: 'seq', r: 3.6, d: 17, seq: [['k', .30], ['h', .30], ['v', .52]] } },
  mere: { t: 1.5, col: '#9ff0ff', say: 'She is only water', walk: 0, every: 9, pose: () => clip('Sword_Dash', 2, { fade: .14 }), out: 'dash', back: { k: 'seq', r: 3.4, d: 13, seq: [['d', .34], ['h', .2], ['s', .4]] }, slip: 1 },
  ferry: { t: 1.9, col: '#a8d8d0', say: 'The tide turns', walk: .8, every: 11, pose: () => clip('Sword_Block', 6 + Math.sin(G.t * 2) * .6, { fade: .2 }), out: 'open', back: { k: 'seq', r: 4, d: 17, seq: [['h', .34], ['s', .44]] } },
  vesper: { t: 1.8, col: '#ffc27a', say: 'She is listening to you', walk: 0, every: 11, pose: () => clip('Sword_Block', 6, { fade: .2, add: { chest: [-.1, 0, 0], head: [-.15, 0, 0] } }), out: 'ring', back: { k: 'ring', w: .42, r: 12, d: 16 } },
  warden: { t: 1.6, col: '#a9b8ff', say: 'It is waiting', walk: 0, every: 12, pose: () => clip('Sword_Dash', 2, { fade: .14 }), out: 'open', back: { k: 'seq', r: 3, d: 15, seq: [['d', .32], ['h', .24]] }, slip: 1 }
};
const F = u => v3(Math.sin(u.yaw), 0, Math.cos(u.yaw));
export function mayStance(u, d) { const s = STANCE[u.type]; if (!s || d > 5.5 || G.t < (u.stT || 0) || G.practice || G.noDeath) return false; if (HAB.lig < 4.2 && Math.random() > .22) return false; u.stT = G.t + s.every * rnd(.85, 1.25); HAB.lig *= .4; u.set('stance'); u.go = 0; u.sg = 0; H.say(s.say); sfx.scrape(); star(u.pos.clone().setY(u.h * .8), 2.6, s.col, 0, .45); if (!(S.tipSt > 1)) { S.tipSt = (S.tipSt || 0) + 1; H.tip?.('A pale glow means a counter stance. Quick cuts will be thrown back. Break it with K, or wait it out.', 7); } return true; }
export function stanceStep(u, dt, ty) { const s = STANCE[u.type]; u.yaw += wrap(ty - u.yaw) * (1 - Math.exp(-9 * dt)); u.vx *= Math.exp(-8 * dt); u.vz *= Math.exp(-8 * dt); if (Math.random() < dt * 26) emit(1, u.pos.x, u.h * rnd(.2, .9), u.pos.z, { c: 'white', k: 3, size: .1, s: .6, up: 1.4, g: -1, life: .5, r: .5 }); u.flash = Math.max(u.flash, .28 + Math.sin(G.t * 9) * .1);
  if (u.t > s.t) { if (s.out === 'open') { u.set('rec'); u.t = -.75; u.cd = .4; H.say('An opening'); star(u.pos.clone().setY(u.h * .8), 2, '#ffd24a', 0, .35); } else if (s.out === 'dash') { u.mvn = u.c.mv.find(m => m.k === 'dash') || u.c.mv[0]; u.n = 0; u.quick = 1; u.red = false; u.set('wind'); } else { u.mvn = s.back; u.n = 0; u.red = true; u.set('wind'); } } return s.walk; }
export function stanceHit(u, d, po, o) { // returns 'block' when it throws you back
  const s = STANCE[u.type], hard = o.heavy || o.big || p.st === 'exec' || p.st === 'art'; if (hard) { u.set('rec'); u.t = -.6; u.cd = .5; const n = u.brk(u.need * .32); if (n) { u.set('stun'); H.say('Posture broken'); } else H.say('Stance broken'); star(u.pos.clone().setY(u.h * .6), 6, '#ffd24a', 1, .35); sfx.hammer(); G.stop = .09; G.shake = Math.max(G.shake, .45); hitBody(u, o.sd ?? 1, 1.4); return null; }
  const at = u.pos.clone().addScaledVector(F(u), .6).setY(u.h * .58); sfx.parry(); star(at, 3.4, s.col, 1, .28); emit(20, at.x, at.y, at.z, { c: 'spark', k: 2, size: .15, s: 11, up: 6, life: .35 }); G.stop = .07; G.shake = Math.max(G.shake, .35); const a = Math.atan2(p.pos.x - u.pos.x, p.pos.z - u.pos.z);
  if (o.from === p.pos && ['atk', 'heavy'].includes(p.st)) { p.vx = Math.sin(a) * 8; p.vz = Math.cos(a) * 8; p.combo = 0; p.comboT = 0; setP('idle'); p.pt = .3; hitBody(p, 1, .8); }
  if (s.slip) { ghost(u.rig, s.col, .5); const b = p.yaw + rnd(-.5, .5); u.pos.set(p.pos.x - Math.sin(b) * 2.4, 0, p.pos.z - Math.cos(b) * 2.4); u.yaw = b; dust(u.pos.x, u.pos.z, 4, .8); sfx.step2(); }
  u.mvn = s.back; u.n = 0; u.go = 0; u.quick = 0; u.red = s.back.k === 'ring'; u.set('wind'); return 'block'; }
/* ---------- choosing ---------- */
const LONG = ['dash', 'leap', 'arrow', 'blink', 'hurl', 'orb', 'pat'], NOPAR = ['s', 'leap', 'ring', 'whirl', 'pat', 'erupt'];
export function choose(u, L, d) { if (!L.length) return null; const par = HAB.par > 2.3, dod = HAB.dod > 2.4, W = L.map(m => { let w = 1; if (m === u.lastM) w *= .12; else if (m.k === u.lastK) w *= .45; if (par && NOPAR.includes(m.k)) w *= 2.4; if (dod && (m.k === 'seq' || m.k === 'dash')) w *= 1.9; if (d > 6 && LONG.includes(m.k)) w *= 1.4 + HAB.far * .5; if (d < 4 && ['arrow', 'orb', 'hurl'].includes(m.k)) w *= .35; if (m.k === 'pat' && u.phase < 2) w = 0; if (m.last) w *= u.phase > 2 ? 1.7 : 0;
    if (u.type === 'twin') { const o = units.find(q => q !== u && q.type === 'twin' && !['dead', 'gone'].includes(q.st)); if (o?.busy()) w *= LONG.includes(m.k) ? 2.6 : .5; } return w; }); let r = rnd(W.reduce((s, x) => s + x, 0)); for (let i = 0; i < L.length; i++) if ((r -= W[i]) <= 0) { u.lastM = L[i]; return L[i]; } return u.lastM = L[0]; }
// if you keep parrying, the blow comes late; the glint always comes the same time before it lands
export const delay = u => u.c.boss && !u.c.duel && HAB.par > 2.3 && Math.random() < .5 ? rnd(.18, .34) : 0;
/* ---------- the last quarter ---------- */
const MV3 = {
  lord: [M('pat', .85, 22, 16, { last: 1, pt: 'cage', fx: 'fire' }), M('seq', 0, 3.7, 15, { last: 1, seq: [['h', .4], ['t', .22], ['h', .22], ['k', .26], ['s', .4], ['v', .58]] }), M('hurl', .75, 22, 19)],
  mere: [M('blink', .34, 15, 13, { last: 1 }), M('pat', .75, 24, 14, { last: 1, pt: 'spiral', fx: 'ice' }), M('seq', 0, 3.5, 11, { last: 1, seq: [['d', .28], ['d', .14], ['h', .15], ['u', .2], ['h', .15], ['d', .15], ['s', .26]] })],
  stone: [M('pat', .95, 26, 18, { last: 1, pt: 'cage', fx: 'dust' }), M('hurl', .6, 28, 22, { last: 1 }), M('leap', .7, 18, 27, { last: 1 })],
  captain: [M('hurl', .75, 20, 20), M('seq', 0, 3.3, 17, { last: 1, seq: [['k', .42], ['h', .28], ['h', .24], ['s', .46], ['v', .6]] }), M('pat', .9, 20, 16, { last: 1, pt: 'rows', fx: 'bolt' })],
  twin: [M('hurl', .7, 20, 20), M('whirl', .6, 4, 15, { last: 1 }), M('pat', .9, 20, 16, { last: 1, pt: 'rows', fx: 'dust' })],
  brannoc: [M('seq', 0, 3.1, 14, { last: 1, seq: [['h', .38], ['d', .22], ['h', .22], ['u', .26], ['t', .24], ['s', .42], ['v', .55]] }), M('pat', .9, 20, 14, { last: 1, pt: 'cage', fx: 'fire' })],
  sen: [M('blink', .34, 14, 14, { last: 1 }), M('seq', 0, 3.2, 12, { last: 1, seq: [['d', .3], ['d', .15], ['h', .15], ['u', .22], ['h', .15], ['d', .15], ['s', .24], ['d', .2], ['v', .46]] }), M('pat', .7, 20, 15, { last: 1, pt: 'rows', fx: 'blood' })],
  caul: [M('hurl', .7, 22, 20), M('pat', .85, 22, 17, { last: 1, pt: 'cage', fx: 'soul' }), M('seq', 0, 3.5, 15, { last: 1, seq: [['h', .4], ['d', .2], ['t', .22], ['u', .24], ['h', .2], ['s', .36], ['v', .55]] })],
  hollow: [M('hurl', .7, 26, 22), M('pat', .85, 26, 18, { last: 1, pt: 'cage', fx: 'soul' }), M('pat', .85, 26, 18, { last: 1, pt: 'rows', fx: 'blood' })] };
Object.assign(MV3, NORTH3); const LAST = { ...NORTHSAY, lord: 'Nobody leaves', mere: 'Give them back to me', stone: 'FINISH', captain: 'I hold this gate', twin: 'One of us is still standing', brannoc: 'Unbeaten. Still.', sen: 'Good. Do not stop.', caul: 'Ring, then', hollow: 'It is afraid' };
export function third(u) { if (u.phase !== 2 || !MV3[u.type] || u.hp > u.max * .25 || (S.dif ?? 1) < 1 || G.noDeath || u.st === 'turn') return; u.phase = 3; u.c.mv = u.c.mv.concat(MV3[u.type]); u.poise = 0; u.arm = 1.6; if (u.st !== 'stun') { u.set('roar'); } H.say(LAST[u.type]); sfx.bell(.9); G.shake = Math.max(G.shake, .6); flash(u.pos.clone().setY(1), '#ff5a40', 13, 1.8, .7); emit(30, u.pos.x, .4, u.pos.z, { c: 'dust', k: 1, size: 1, s: 10, up: 1, g: 0, dr: 3, life: .8, al: .5 }); H.speak?.(u, 'atk'); H.crush?.(u.pos.x, u.pos.z, 5); }
export function roarStep(u, ty, dt) { u.yaw += wrap(ty - u.yaw) * (1 - Math.exp(-9 * dt)); if (u.t > .55 && !u.ev) { u.ev = 1; ring(u.pos.x, u.pos.z, 8, 0, 9 * u.dm); } if (u.t > 1.05) { u.mvn = u.c.mv.at(-1); u.n = 0; u.red = ['pat', 'whirl'].includes(u.mvn.k); u.set('wind'); } }
/* ---------- walking on: every one of them arrives differently ---------- */
const ENTER = { ferry: ['Sword_Heavy_Combo', 60, 88, 20, 1.2], vesper: ['Wide_Low', 0, 40, 22, 1.1], lord: ['Ken_Men', 1, 30, 22, 1.2], mere: ['Wide_Low', 0, 40, 24, 1.0], stone: ['Sword_Heavy_Combo', 60, 90, 20, 1.1], captain: ['Shield_OneShot', 1, 22, 15, 1.35], twin: ['Sword_Heavy_Combo', 60, 88, 26, .95], brannoc: ['Ken_Men', 1, 30, 24, 1.1], sen: ['Wide_Low', 0, 40, 26, 1.0], caul: ['Ken_Rise', 0, 36, 24, 1.1], hollow: ['Sword_Heavy_Combo', 60, 90, 22, 1.0], warden: ['Wide_High', 0, 34, 24, 1] };
export const enterClip = u => { const e = ENTER[u.type]; if (!e || u.t < e[4]) return clip(u.type === 'captain' ? 'Idle_Shield_Loop' : 'Sword_Idle', (u.t * 22) % 48, { fade: .2 }); return clip(e[0], Math.min(e[2], e[1] + (u.t - e[4]) * e[3]), { fade: .18 }); };
export function enter(u, quick) { u.set('enter'); u.y = 0; u.eq = quick ? 1 : 0; u.ec = 0; }
export function enterStep(u, ty, dt) { u.yaw += wrap(ty - u.yaw) * (1 - Math.exp(-6 * dt)); const s = u.c.scale || 1, L = u.eq ? .7 : 2.5, lead = units.find(q => q.st === 'enter') === u; p.inv = Math.max(p.inv, .3); if (!u.eq && lead) { if (u.ec === 0) { u.ec = 1; H.xcam(u.pos, u.yaw + PI, 0, 1.15); if (G.kc) Object.assign(G.kc, { on: u, a: u.yaw + .75, r: 2.5 * s, h: .35 * s, l: .55 * s, still: 1 }); } else if (u.ec === 1 && u.t > 1.0) { u.ec = 2; H.xcam(u.pos, u.yaw + PI, 0, 1.5); if (G.kc) Object.assign(G.kc, { on: u, a: u.yaw - .5, r: 2.9 * s, h: 1.0 * s, l: 1.22 * s, still: 1 }); H.card2?.(u.c.name); sfx.bell(.7); H.speak?.(u, 'atk'); } }
  const e = ENTER[u.type]; if (e && !u.ev && u.t > e[4] + (e[2] - e[1]) / e[3] * .55) { u.ev = 1; G.shake = Math.max(G.shake, .4 * s); sfx.thud(.8); dust(u.pos.x, u.pos.z, 8, 1.2 * s); if (!u.eq) H.crush?.(u.pos.x, u.pos.z, 2 * s); }
  if ((!u.eq && u.t > .5 && p.buf && ['light', 'heavy', 'dodge'].includes(p.buf)) || u.t > L) { for (const q of units) if (q.st === 'enter') { q.set('move'); q.cd = rnd(.3, .8); } if (G.kc?.still) G.kc.t = Math.min(G.kc.t, .05); } }
