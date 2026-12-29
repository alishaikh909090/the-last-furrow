// Versus: two people, the same rules. One set of fighting code runs twice a frame, once for each of them, and each sees the other as an opponent.
import { G, PI, clamp, damp, wrap, v3, rnd, sfx, star, emit, soil, scene } from './world.js';
import { H, p } from './beast.js';
import { S, Rig, units, inp, stepHero, resetHero, dressHero, setP, side, power } from './actors.js';
import { hitBody } from './moves.js';
import { OUTFITS } from './items.js';
import { CO, readTwo } from './coop.js';
import { N } from './net.js';
export const V = { on: 0 }; const MAXHP = 100, WIN = 3, TIME = 90;
// the second fighter wears pale cloth and blue, so nobody has to ask who is who
export const BLUE = () => { const o = OUTFITS.fox, q = [...o.pal]; q[2] = '#d6cfbe'; q[3] = '#4a5a6c'; q[6] = q[13] = '#2f86d0'; return [o.parts, q]; };
export const PAIRS = [['willow', 'fang'], ['spear', 'great'], ['sword', 'hammer'], ['scythe', 'storm'], ['moon', 'comet'], ['oath', 'harvest']];
/* ---------- whose turn it is ---------- */
const slot = []; let cur = 0; const at = i => cur === i ? p : slot[i].P;
function pack(o) { o.P = { ...p }; o.W = [S.weapon, S.weapon2]; o.s = side(); }
function turn(i) { if (i === cur) return; pack(slot[cur]); const o = slot[i]; for (const k in p) delete p[k]; Object.assign(p, o.P); [S.weapon, S.weapon2] = o.W; side(o.s); cur = i; units.length = 0; units.push(slot[1 - i].u); }
/* ---------- how one looks to the other ---------- */
function rival(i) { const g = (o, k, f, s) => Object.defineProperty(o, k, { get: f, set: s || (() => {}), enumerable: true }), u = { type: 'rival', id: 'rival', team: 0, r: .4, phase: 1, n: 0, side: 1, dm: 1, home: v3(), flash: 0, t: 0, c: { po: 30, boss: 1, scale: 1, name: '', hp: MAXHP, mv: [] }, h: 1.6, need: 100, canFin: false, busy: () => false, brk: () => false, set() {}, step() {}, idle() {}, sync() {}, free() {}, die() {}, lineOff() {} };
  g(u, 'pos', () => at(i).pos); g(u, 'rig', () => at(i).rig); g(u, 'yaw', () => at(i).yaw); g(u, 'hp', () => at(i).hp); g(u, 'max', () => at(i).max); g(u, 'y', () => at(i).lift || 0); g(u, 'spin', () => at(i).rig.g.rotation.y - at(i).yaw); g(u, 'vx', () => at(i).vx, v => { at(i).vx = v; }); g(u, 'vz', () => at(i).vz, v => { at(i).vz = v; }); g(u, 'poise', () => 100 - (at(i).sta ?? 100)); g(u, 'dg', () => at(i).dg ?? 3); g(u, 'tired', () => !!at(i).tired);
  g(u, 'st', () => at(i).st === 'dead' ? 'dead' : 'move'); g(u, 'st2', () => at(i).st === 'idle' ? 'idle' : at(i).st === 'dead' ? 'dead' : 'rec'); g(u, 'jt', () => at(i).jt, v => { at(i).jt = v; }); g(u, 'js', () => at(i).js, v => { at(i).js = v; }); g(u, 'jv', () => at(i).jv, v => { at(i).jv = v; });
  u.hurt = (d, po, o = {}) => { V.q.push({ to: i, d: clamp(d / power() * 6.6, 2.5, 24), o: { heavy: o.heavy, big: o.big, brk: o.heavy && p.st === 'heavy' && p.hv.k === 'breaker', kb: clamp(Math.abs(o.kb ?? 3), 2, 9), sd: o.sd, from: { x: p.pos.x, z: p.pos.z }, at: o.at } }); };
  u.drop = () => { at(i).rig?.drop(); const k = units.indexOf(u); if (k >= 0) units.splice(k, 1); }; return u; }
/* ---------- a hit, told from the other side ---------- */
function land(q) { const T = q.to, A = slot[1 - T].u, hurt0 = G.hurt; turn(T); if (p.st === 'dead') return; if (q.o.brk && p.st === 'guard') p.sta -= 55; if (p.st === 'hurt' && p.inv < .2) p.inv = 0; const hp0 = p.hp;
  G.lagPar = T === 1 && CO.net ? .05 : 0; // the friend's button has further to travel
  const r = H.hitHero(q.d, { parry: 1, raw: 1, unit: A, from: q.o.from, kb: q.o.kb }); if (T === 1 || !CO.net) G.hurt = hurt0;
  if (r === 'hit') { p.hn = p.hnT > G.t ? (p.hn || 0) + 1 : 1; p.hnT = G.t + 1.1; const e = q.o.at || p.pos.clone().setY(1); star(e, 3, '#ff4a3a', 2, .22); H.number(Math.round(hp0 - p.hp), p.pos.clone().setY(1.5), q.o.heavy); G.hitsMade = (G.hitsMade || 0) + 1; hitBody(p, q.o.sd ?? 1, q.o.heavy ? 1.2 : .85); if (p.st !== 'dead') { if (p.hn >= 4 || (q.o.big && q.d > 12)) { p.kd = 1; p.inv = 1.35; p.hn = 0; p.hnT = 0; p.vx *= 1.7; p.vz *= 1.7; sfx.thud(.7); } else p.inv = .10; } }
  else if (r === 'parry') { V.par[T]++; p.ctrU = A; p.ctr = 1; const a = p.yaw; turn(1 - T); if (p.st !== 'dead') { p.rig.flip(0); p.brk = 0; p.kd = 0; setP('hurt'); p.t = -.22; p.inv = 0; p.combo = 0; p.comboT = 0; p.hcT = 0; p.buf = null; p.vx = Math.sin(a) * 7; p.vz = Math.cos(a) * 7; hitBody(p, 1, 1.1); } } }
/* ---------- one frame ---------- */
export function pvpStep(dt) { if (!V.on) return; const yaw = G.yaw, keep = { x: inp.x, y: inp.y, hl: inp.hl, hk: inp.hk, guard: inp.guard }, L = G.lock; V.q = []; const free = !V.hold;
  for (let i = 0; i < 2; i++) { turn(i); L.b = 0; L.u = slot[1 - i].u.st === 'dead' ? null : slot[1 - i].u; p.focus = 0; p.flow = 0; p.heals = 0; p.spirit = 0; p.tg = L.u;
    if (i === 1) { const q = readTwo(); G.yaw = CO.net ? 0 : yaw; inp.x = q.x; inp.y = q.y; inp.hl = q.hl; inp.hk = q.hk; inp.guard = q.guard; if (q.act) { p.buf = q.act; p.bufT = ['dodge', 'parry'].includes(q.act) ? .26 : .36; } }
    if (!free) { inp.x = inp.y = 0; inp.hl = inp.hk = 0; inp.guard = false; p.buf = null; } G.who = i; stepHero(dt); G.yaw = yaw; Object.assign(inp, keep); }
  for (const q of V.q) land(q); G.who = 0; turn(0); L.u = slot[1].u.st === 'dead' ? null : slot[1].u; }
/* ---------- the match ---------- */
const place = (i, z, yaw) => { turn(i); resetHero(); p.max = p.hp = MAXHP; p.pos.set(0, 0, z); p.yaw = yaw; p.kd = 0; p.brk = 0; p.jt = 0; p.hn = 0; p.rig.qid = null; p.rig.flip(0); p.rig.at(p.pos, yaw); };
const arms = W => { for (const i of [1, 0]) { turn(i); [S.weapon, S.weapon2] = W; p.rig.arm(W[0]); p.rig.holster(false); } };
export function start(names) { const o = BLUE(); S.weapons = Object.fromEntries(PAIRS.flat().map(w => [w, 0])); dressHero(); cur = 0; slot.length = 0; slot.push({}, {}); pack(slot[0]); const s0 = slot[0]; slot[1] = { P: { ...p, pos: v3(0, 0, 3.4), thru: new Set(), rig: new Rig('rook', { parts: o[0], pal: o[1] }) }, W: [...s0.W], s: side(null) }; side(s0.s);
  slot[0].u = rival(0); slot[1].u = rival(1); slot[0].u.c.name = names[0]; slot[1].u.c.name = names[1]; for (const u of [...units]) u.drop(); units.length = 0; units.push(slot[1].u); CO.on = 1; CO.u = slot[1].u; G.two = null; Object.assign(V, { on: 1, q: [], hold: 1, par: [0, 0], win: [0, 0], names, fell: -1 }); G.pvp = V; document.body.classList.add('pvp'); }
V.down = () => { V.fell = cur; }; V.second = () => slot[1].W[1];
export function end() { if (!V.on) return; if (cur) turn(0); V.on = 0; G.pvp = null; const u = slot[1]?.u; u?.drop(); if (CO.u === u) { CO.u = null; if (!CO.net) CO.on = 0; } if (G.lock) G.lock.u = null; G.ring = null; G.who = undefined; p.kd = 0; p.brk = 0; document.body.classList.remove('pvp'); }
export function* versus(X) { const { g } = X, R = G.trial = { kind: 'pvp', names: X.names, win: [0, 0], par: [0, 0], net: CO.net }, net = CO.net, L = [...PAIRS]; for (let i = L.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; }
  G.combat = 2; G.armed = true; G.wx = 'court'; g.hero(0, -3.4, 0); start(X.names); G.ring = { x: 0, z: 0, r0: 11 }; const gone = () => net && (!N.on || performance.now() - (N.heard || 0) > 8000); N.heard = performance.now(); let n = 0;
  g.tip(net ? 'First to three. Same weapons for both, a new pair every round.' : 'Player two: arrow keys to move, comma slash, full stop heavy, slash key dodge, right Shift parry, Enter swap. Or a gamepad.', 9);
  while (Math.max(...V.win) < WIN) { const W = L[n++ % L.length]; V.hold = 1; V.fell = -1; place(1, 3.4, PI); place(0, -3.4, 0); arms(W); G.yaw = 0; let t = TIME; const line = () => X.goal(`${V.names[0]} ${V.win[0]} : ${V.win[1]} ${V.names[1]}   ${Math.max(0, Math.ceil(t))}`); line(); H.say(`Round ${n}`); sfx.bell(.4); yield* g.wait(1.4); if (gone()) break; H.say('Fight'); sfx.bell(.7); V.hold = 0;
    while (V.fell < 0 && t > 0 && !gone()) { if (H.live()) t -= G.rdt; line(); yield; } if (gone()) break; let w; if (V.fell >= 0) w = 1 - V.fell; else { const d = slot[0].u.hp - slot[1].u.hp; w = Math.abs(d) < 1 ? -1 : d > 0 ? 0 : 1; }
    if (V.fell >= 0) { G.slow = 1; G.slowK = .3; G.lines = .8; } else V.hold = 1; if (w >= 0) V.win[w]++; line(); yield* g.wait(.7); H.say(w < 0 ? 'Level. Again' : `${V.names[w]} wins the round`); V.hold = 1; yield* g.wait(2.1); }
  if (!gone()) { H.say(`${V.names[V.win[0] > V.win[1] ? 0 : 1]} wins`); yield* g.wait(1.6); }
  R.win = [...V.win]; R.par = [...V.par]; R.left = gone(); end(); }
