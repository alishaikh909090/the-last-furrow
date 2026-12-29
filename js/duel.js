// The duel: one night, one sword master, and a way of fighting built on rhythm. Everything here is switched on by G.duel and nothing else uses it.
import { THREE, G, PI, TAU, clamp, lerp, ss, damp, wrap, rnd, v3, scene, cam, sfx, star, slash, emit, dust, soil, stamp, flash, ring, noise, tone, ghost } from './world.js';
import { H, p } from './beast.js';
import { S, POSE, units, live, setP, power, dressHero, weaponMesh, has } from './actors.js';
import { heroFor } from './vs.js';
import { atmoSnap } from './fx.js';
import { meet, foeTrail, hitBody, struck } from './moves.js';
const M = (k, w, r, d, o) => ({ k, w, r, d, ...o }), Q = (r, d, seq) => M('seq', 0, r, d, { seq });
/* what she does in each part of the fight. Strings are written as [cut, wind-up]: the wind-ups are the rhythm */
const MOVES = {
  1: [Q(3, 12, [['d', .52], ['d', .24], ['h', .24], ['v', .56]]), Q(3.1, 11, [['t', .52], ['t', .2], ['t', .2], ['h', .42], ['u', .26]]), Q(3, 12, [['h', .5], ['u', .28], ['d', .46], ['s', .5]]), M('dash', .62, 10, 16), M('arrow', .6, 18, 11, { fan: 3, wave: 1 })],
  2: [Q(3.1, 12, [['d', .44], ['d', .18], ['h', .18], ['u', .36], ['d', .18], ['v', .54]]), Q(3.2, 11, [['t', .46], ['t', .17], ['t', .17], ['h', .36], ['h', .18], ['s', .46]]), Q(3.1, 12, [['u', .44], ['v', .34], ['k', .24], ['h', .4], ['d', .18]]), M('blink', .45, 14, 13), M('dash', .52, 12, 17), M('dash', 1.15, 14, 30, { iai: 1, dur: .3 }), M('leap', .6, 11, 20)],
  3: [Q(3.2, 12, [['d', .4], ['d', .17], ['h', .17], ['d', .32], ['d', .17], ['h', .17], ['u', .3], ['v', .52]]), Q(3.3, 11, [['t', .42], ['t', .16], ['h', .3], ['t', .16], ['t', .16], ['u', .3], ['s', .44]]), Q(3.2, 12, [['h', .4], ['h', .16], ['h', .16], ['k', .28], ['v', .46]]), M('blink', .4, 14, 13), M('dash', 1.0, 14, 32, { iai: 1, dur: .3 }), M('arrow', .5, 20, 12, { fan: 5, wave: 1 }), M('leap', .55, 12, 21)]
};
export const LOADS = [
  { n: 'Long sword and twin blades', d: 'Fast and light. The easiest to change between.', ic: 'w_willow', w: ['willow', 'storm'] },
  { n: 'Spear and great sword', d: 'Reach first, then weight.', ic: 'w_comet', w: ['comet', 'great'] },
  { n: 'Scythe and hammer', d: 'Slow, wide and cruel. Breaks her stance fastest.', ic: 'w_harvest', w: ['scythe', 'hammer'] }
];
const LV = { willow: 5, storm: 3, comet: 2, great: 3, scythe: 4, hammer: 4 };
export const duelSave = i => { const [a, c] = LOADS[i].w; return { ...heroFor(7), weapon: a, weapon2: c, weapons: { [a]: LV[a], [c]: LV[c] }, tree: { iron1: 1, soul1: 1, shade1: 1, iron3: 1 }, skills: { riposte: 1 } }; };
const COAT = { parts: ['body', 'head', 'hairHero', 'belt', 'coat', 'scarf', 'gaunt', 'knees', 'pauldronL'], pal: ['#f2b98a', '#d85a22', '#1b2430', '#10151f', '#2c2228', '#9aa8b8', '#c9202e', '#ffffff', '#2a1a24', '#ffe08a', '#2f8f8a', '#ee8a72', '#d9596a', '#c9202e', '#f0dfb8'] };
const ICON = "--x:0%;--y:0%;background-size:78%;background-position:center;background-repeat:no-repeat;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpath d='M8 26h34l12-7v26l-12-7H26l-4 14H11l4-14H8z' fill='%23f2bb42' stroke='%2324141a' stroke-width='4' stroke-linejoin='round'/%3E%3Cpath d='M24 26v12M36 26v12' stroke='%2324141a' stroke-width='4'/%3E%3C/svg%3E\")";
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], note = i => 523 * 2 ** (SCALE[Math.min(i, SCALE.length - 1)] / 12);
const pluck = i => { const f = note(i); tone(.20, .002, .9, f, f * .998, 'triangle'); tone(.09, .002, .6, f * 2.01, f * 2, 'sine'); };
let gunM = null; const bone = (r, n) => r.bones[{ chest: 1, handL: 8 }[n]];

export function* duel(X) {
  const { g } = X, R = G.trial = { kind: 'duel', t: 0, hits: 0, parries: 0, best: 0, ph: 1 }, tmp = []; let u, dead = 0;
  const D = G.duel = { bias: .5, ph: 1, chain: 0, chT: 0, icon: ICON,
    parry(at) { D.chain++; D.chT = 2.4; R.parries++; R.best = Math.max(R.best, D.chain); pluck(D.chain - 1); G.stop = .075; G.slow = .12; G.slowK = .4; G.lines = .35; G.shake = Math.max(.2, G.shake * .8); G.fov = -4; G.roll = (D.chain % 2 ? 1 : -1) * .025; emit(18, at.x, at.y, at.z, { c: 'spark', k: 2, size: .09, s: 16, up: 5, life: .55 }); D.water(at.x, at.z, 1); },
    // her side of the same parry. last: the string is over, so now it is your turn
    parried(e, last, m, broke) { meet(e, D.chain, last || broke || m.iai); if (m.iai) { H.say('Perfect'); G.stop = .14; G.slow = 1; G.slowK = .22; G.lines = 1; G.ink = .16; e.set('stun'); H.kcam(1.1, e.pos, p.yaw); p.spirit = Math.min(100, p.spirit + 34); D.open(e); return; } if (!last && !broke) return; G.stop = .1; G.slow = .62; G.slowK = .24; G.lines = .9; G.shake = .4; G.fov = -8; p.ctr = 1.6; p.ctrU = e; p.spirit = Math.min(100, p.spirit + 12); D.open(e); if (!(D.cutT > G.t)) { D.cutT = G.t + 5; H.kcam(.62, e.pos, p.yaw); } if (!broke) { e.arm = 0; H.say(D.chain > 4 ? `${D.chain} in a row` : 'Now'); } },
    open(e) { const q = e.pos.clone().setY(1.1); star(q, 5, '#ffd24a', 1, .4); ring(e.pos.x, e.pos.z, 3.2, 0, 0); },
    hit() { D.chain = 0; R.hits++; },
    took(dmg, d) { p.kd = 0; hitBody(p, Math.random() < .5 ? 1 : -1, 1); const m = u?.st === 'strike' && u.cm; if (p.hp > 0 && m && (m.iai || m.k === 'leap' || m.slam || (m.k === 'v' && u.n >= (m.n || 1) - 1) || m.k === 's')) { p.kd = 1; p.inv = 1.35; p.vx = Math.sin(d) * 13; p.vz = Math.cos(d) * 13; G.slow = .3; G.slowK = .35; sfx.thud(.9); } },
    swapped(go) { const v = p.st === 'atk' || p.st === 'heavy' || p.ctr > 0; go(); p.hv.link = v; p.combo = 1; p.comboT = .9; if (v) { p.rip = Math.max(p.rip, .7); p.inv = Math.max(p.inv, .2); G.slow = Math.max(G.slow, .16); G.slowK = .4; ghost(p.rig, '#ffffff', .35); star(p.pos.clone().setY(1), 3, '#fff0d0', 2, .2, rnd(TAU)); } sfx.swap(); noise(.35, .004, .16, 5200, 1400, 1.1); },
    gun() { setP('gun'); p.gx = 0; H.shout?.('heavy'); tone(.25, .004, .12, 190, 320, 'square'); noise(.2, .004, .08, 3000, 1500, 1.4); },
    gunStep(near) { const T = p.t, k = ss(.02, .2, T), rec = ss(.3, .34, T) * (1 - ss(.36, .6, T)); if (!gunM.parent) { bone(p.rig, 'handL').add(gunM); gunM.position.set(0, -.085, 0); } gunM.visible = true;
      if (T > .3 && !p.gx) { p.gx = 1; p.ev = 1; p.spirit -= 34; const f = v3(Math.sin(p.yaw), 0, Math.cos(p.yaw)), q = gunM.localToWorld(v3(0, 0, .8)), e = near?.u, hit = e && near.d < 13; const to = hit ? e.pos.clone().setY(1) : q.clone().addScaledVector(f, 12); G.stop = .07; G.slow = .3; G.slowK = .3; G.shake = .7; G.lines = 1; G.fov = 7; p.vx = -f.x * 7; p.vz = -f.z * 7; p.inv = Math.max(p.inv, .3); flash(q, '#ffb060', 13, 2.6, .3); star(q, 5, '#ffb04a', 1, .2); emit(30, q.x, q.y, q.z, { c: 'fire', k: 1, size: .45, s: 3, up: 1, vx: f.x * 9, vz: f.z * 9, life: .35, g: 0 }); emit(16, q.x, q.y, q.z, { c: 'ash', k: 1, size: .7, s: 1.6, up: 1.4, vx: f.x * 3, vz: f.z * 3, life: 1.1, g: -.4, al: .5 }); const N = 9; for (let i = 1; i < N; i++) { const a = q.clone().lerp(to, i / N); emit(2, a.x, a.y, a.z, { c: 'spark', k: 2, size: .26, s: 1.5, life: .28, g: 0 }); }
        noise(.9, .002, .5, 1500, 60, .5, 'lowpass'); tone(.9, .002, .5, 130, 26); noise(.5, .002, .12, 5200, 900, .6); D.water(p.pos.x, p.pos.z, 2);
        if (hit) { const mid = e.st === 'wind' && e.red, w = e.st === 'wind'; e.hurt(power() * 2.3, 0, { from: p.pos, crit: 1, heavy: 1, kb: 9 }); star(to, 6, '#ff4a3a', 2, .3, rnd(TAU)); D.water(e.pos.x, e.pos.z, 2.4); if (!['dead', 'gone', 'stun'].includes(e.st)) { if (e.brk(e.c.po * (w ? .42 : .24))) { e.set('stun'); H.say('Posture broken'); } else if (w) { e.set('rec'); e.t = -.9; if (mid) H.say('Broken off'); } } G.hitsMade = (G.hitsMade || 0) + 1; } }
      if (T > .6) { gunM.visible = false; setP('idle'); }
      return { ...POSE.guard(G.t), at: [0, -.09, -.05 * rec], hips: [0, -.35, 0], chest: [-.02 - .3 * rec, -.4 * k, 0], head: [-.05, .72 * k, 0], armL: [-1.5 * k - .55 * rec, 0, -.18 * k], foreL: [-.05 - .2 * rec, 0, 0], handL: [1.5 * k, 0, 0], armR: [.5 * k, 0, -.5], foreR: [-.8, 0, 0], legL: [-.5, 0, .1], shinL: [.5, 0, 0], legR: [.5, 0, -.1], shinR: [.3, 0, 0] }; },
    water(x, z, k) { emit(8 * k, x, .08, z, { c: 'white', k: 3, size: .07, s: 2.2 * k, up: 3.4, g: 11, life: .34, r: .5 * k }); },
    end() { if (dead) return; dead = 1; foeTrail(0); p.kd = 0; p.rig.qm = 0; for (const o of tmp) o.parent?.remove(o); if (gunM) gunM.visible = false; if (u) u.par = null; G.duel = null; G.dark = 0; G.wx = null; G.ring = null; }
  };
  if (!gunM || !p.rig) gunM = weaponMesh('cannon', p.rig.mt); gunM.removeFromParent(); gunM.visible = false; tmp.push(gunM);
  const coat = () => { dressHero(); p.rig.dress(COAT.parts, COAT.pal); }; coat(); p.hp = p.max; p.spirit = 40; p.heals = 3; G.armed = true; G.combat = 0; G.wx = 'court'; atmoSnap(); g.hero(0, -7.5, 0);
  /* her parasol: over the shoulder, in front when she blocks, thrown away in the second part */
  const par = weaponMesh('parasol', p.rig.mt), parA = { v: v3(), a: 0 };
  const you = (st) => { u = g.actor('maren', 0, 5.2, PI, st || 'idle', { wep: 'rain' }); u.par = par; bone(u.rig, 'chest').add(par); tmp.push(par); hold(1); };
  const hold = k => { const fr = u.st === 'block' ? 1 : 0; parA.a = lerp(parA.a, fr, k); const a = parA.a; par.position.set(lerp(.17, .05, a), lerp(.12, .06, a), lerp(-.02, .16, a)); par.rotation.set(lerp(-1.95, .1, a), 0, lerp(.35, 0, a)); };
  if (!X.again) { const i = yield* g.choice('Choose your two weapons', LOADS.map(l => ({ n: l.n, d: l.d, ic: l.ic }))); X.load(i); Object.assign(S, duelSave(i), { dif: S.dif, mus: S.mus, vox: S.vox, hand: S.hand, pic: S.pic }); coat(); p.hp = p.max; }
  you();
  const shot = (e, l, fov, de = [0, 0, 0]) => ({ do: () => { const s = H.shot; s.on = true; s.t = 0; s.fov = fov; s.e.set(...e); s.l.set(...l); s.de.set(...de); s.dl.set(0, 0, 0); } });
  if (!X.again) { p.pos.set(0, 0, -3.6); yield* g.scene([{ do: () => { p.pos.set(0, 0, -3.6); } }, { cam: 'cu rook' }, shot([-3.4, .5, -9.5], [.6, 1.7, 5], 40, [.35, .05, .5]), { wait: 3 }, shot([1.6, 1.0, 2.2], [-.1, 1.35, 5.2], 34, [-.12, 0, .1]), 'maren: You walk loudly, for a farmer.', { cam: 'cu rook' }, 'rook: You are standing in my road.', { cam: 'low maren' }, 'maren: Thirty swords have stood in this road. The bamboo grew well.', 'maren|angry: Show me those hands are good for more than wheat.']); }
  let sail = null; const throwIt = () => { par.removeFromParent(); u.par = null; scene.add(par); par.position.set(u.pos.x + .4, 1.9, u.pos.z); par.scale.setScalar(u.rig.scale); sail = { t: 0 }; sfx.heavy(); noise(.3, .05, .6, 500, 2200, 1); };
  const drift = dt => { if (!sail) return; sail.t += dt; const T = sail.t; if (T < 5) { par.position.x += Math.sin(T * 1.3) * dt * 1.1 + dt * .9; par.position.z += dt * .8; par.position.y = Math.max(.55, 1.9 + T * 1.7 - T * T * .42); par.rotation.set(-1.35 + Math.sin(T * 2.1) * .3, 0, T * 2.6); } else if (!sail.d) { sail.d = 1; par.rotation.set(-1.95, .4, 0); par.position.y = .42; } };
  // the actor steps aside for the fighter
  const at = u.pos.clone(); par.removeFromParent(); u.drop(); u = X.spawn('maren', at.x, at.z, { yaw: PI, st: 'move', dm: .84 }); u.st = 'move'; u.cd = 1.1; par.scale.setScalar(1); throwIt(); u.c.mv = MOVES[1]; const cut3 = u.max; u.floor = Math.round(cut3 * .67);
  foeTrail(1); G.bossName = 'Maren of the Rain'; G.bossN = 1; G.combat = 2; G.maxAtk = 3; X.goal('Parry her strings in rhythm'); H.say('Maren of the Rain'); sfx.bell(.45); g.tip('Gold star: parry (L). Red star: dodge (Space). Parry a whole string and she is open.', 7); let tipN = 0, red0 = 0;
  const tick = () => { const dt = G.dt || 0, on = H.live(); if (on) R.t += G.rdt; R.ph = D.ph; if (u.st !== 'dead' && !(u.st === 'wind' && u.cm?.k === 'blink')) u.rig.mt.u.uGh.value = 0; D.chT -= dt; if (D.chT <= 0) D.chain = 0; if (u.par) hold(1 - Math.exp(-14 * dt)); G.ring = { x: 0, z: 0, r0: 12.2 };
    const iai = on && u.st === 'wind' && u.cm?.iai; G.dark = damp(G.dark || 0, iai ? .62 : 0, iai ? 7 : 12, G.rdt); if (iai && !u.iq) { u.iq = 1; tone(.10, .5, .9, 98, 98, 'sine'); noise(.12, .3, .7, 300, 5000, 2); } if (!iai) u.iq = 0;
    if (on && u.st === 'strike' && u.cm?.iai && Math.random() < .8) ghost(u.rig, '#ff3040', .35); if (D.ph > 2 && on && (u.st === 'strike' || u.st === 'wind') && (D.gh = (D.gh || 0) - dt) < 0) { D.gh = .09; if (u.st === 'strike') ghost(u.rig, '#ff3040', .26); emit(1, u.pos.x, 1, u.pos.z, { c: 'blood', k: 3, size: .1, s: .5, up: 1.8, g: -1.5, life: .6, r: .4 }); }
    if (on && (p.spirit || 0) >= 34 && tipN < 1 && R.t > 14) { tipN = 1; g.tip('The ring is lit: press U to fire the hand cannon. It breaks off anything she is winding up.', 6); } if (on && tipN === 1 && R.t > 30) { tipN = 2; g.tip('Press Q in the middle of a combo to change weapon and keep cutting.', 6); }
    const v = Math.hypot(p.vx, p.vz); if (on && v > 3 && Math.random() < dt * 16) D.water(p.pos.x, p.pos.z, .4); };
  const until = function* (f) { while (!f()) { tick(); yield; } while (p.st === 'exec' || G.ink > 0 || p.st === 'lock') { tick(); yield; } };
  /* between the parts: a breath, a look, and something changes */
  const turn = function* (n, lines, f) { H.calm?.(); G.kc = null; G.dark = 0; G.slow = 0; u.set('move'); u.exT = 0; u.poise = 0; u.go = 0; u.mvn = null; const a = Math.atan2(p.pos.x - u.pos.x, p.pos.z - u.pos.z); H.inkCut(.35, 3, u.pos); while (G.ink > 0) yield; const h = p.hp; u.pos.set(0, 0, 3.4); p.pos.set(0, 0, -3); u.yaw = PI; p.yaw = 0; p.st = 'idle'; p.vx = p.vz = u.vx = u.vz = 0; yield* g.scene(lines); p.hp = Math.min(p.max, h + p.max * .35); D.ph = n; u.phase = 2; u.c.mv = MOVES[n]; u.floor = n < 3 ? Math.round(cut3 * .34) : 0; u.keep1 = n > 2; u.set('move'); u.cd = .35; u.id = 'maren'; G.combat = 2; D.chain = 0; f?.(); };
  yield* until(() => { drift(G.dt || 0); return u.hp <= u.floor; });
  yield* turn(2, [{ cam: 'low maren' }, 'maren: Good. Then I will not need the shade.', { do: () => { u.rig.dress(u.rig.dr[0].filter(q => q !== 'strawhat'), u.rig.dr[1], u.rig.dr[2]); G.wx = 'gale'; u.emote = 'guard'; } }, shot([-2.2, .45, -5.6], [.4, 1.9, 3.4], 44, [.1, .05, .5]), { wait: 1.9 }], () => { H.say('She lets go of everything'); });
  D.drift = drift; yield* until(() => { drift(G.dt || 0); return u.hp <= u.floor; });
  yield* turn(3, [{ cam: 'cu maren' }, 'maren|angry: Nobody has made me say please in eleven years.', 'rook: Then stop.', { do: () => { G.wx = 'crimson'; sfx.bell(.9); G.shake = .5; u.emote = 'guard'; for (let i = 0; i < 3; i++) ring(u.pos.x, u.pos.z, 5 + i * 3, 0, 0); } }, shot([2.4, .4, -5.4], [-.3, 1.8, 3.4], 44, [-.1, .05, .5]), { wait: 1.7 }], () => { H.say('The lanterns go out'); u.rig.mt.u.uGC.value.set('#ff3a30'); });
  yield* until(() => { drift(G.dt || 0); return u.hp <= 1; });
  /* the last cut is yours to make */
  u.mvn = null; u.floor = 1; u.set('stun'); u.exT = 0; G.slow = .8; G.slowK = .25; G.lines = 1; sfx.bell(.7); H.say('End it'); X.goal('Press K for the last cut'); let w = 0; while (w < 7) { tick(); w += G.rdt; u.st = 'stun'; u.t = .2; u.vx = u.vz = 0; if (w > .5 && (['atk', 'heavy', 'exec', 'charge', 'gun'].includes(p.st) || p.buf === 'heavy' || p.buf === 'light') && u.pos.distanceTo(p.pos) < 5) break; yield; }
  X.goal(''); G.dark = 0; while (G.ink > 0) yield; if (gunM) gunM.visible = false; yield* H.finishFoe(u, 0, 'rain'); G.combat = 0; G.bossName = null; const q = u.pos.clone(), y = u.yaw; u.drop(); G.wx = null; const m = g.actor('maren', q.x, q.z, y, 'kneel', { wep: null, parts: ['bodyF', 'headF', 'hairLong', 'robe', 'belt', 'gaunt'] }); u = m; u.par = null; g.near('maren'); p.yaw = Math.atan2(q.x - p.pos.x, q.z - p.pos.z); m.yaw = m.face = p.yaw + PI; m.sync(.01); const mx = q.x + Math.cos(p.yaw) * 5.5, mz = q.z - Math.sin(p.yaw) * 5.5;
  yield* g.scene([{ cam: 'cu maren' }, 'maren|kneel: Listen. The rain has stopped.', 'rook: Keep the road, Maren. I only wanted to walk on it.', shot([mx, .9, mz], [(q.x + p.pos.x) / 2, 1.3, (q.z + p.pos.z) / 2], 42, [0, .12, 0]), { wait: 2.2 }]);
  R.rank = R.hits <= 3 && R.t < 210 ? 'S' : R.hits <= 7 ? 'A' : R.hits <= 14 ? 'B' : 'C'; yield* g.fade(''); D.end();
}
