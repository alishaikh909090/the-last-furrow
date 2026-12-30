// The chain sickle: a blade in one hand, a weight on a chain in the other. The weight goes where the blade cannot. And what iron claws leave behind.
import { G, PI, TAU, rnd, clamp, ss, damp, v3, scene, emit, star, sfx, propMesh, paintMat } from './world.js';
import { H, p, b } from './beast.js';
import { W, S, units, live, power, weaponMesh } from './actors.js';
import { DUELS } from './moves.js'; import { blowAt } from './forms.js';
import { LK } from './tricks.js'; import { bleed } from './gore.js';
const sn = Math.sin, cs = Math.cos, A = v3(), B = v3(), Q = v3(), L = v3(); let ball = null, mt = null, vis = 0, spin = 0; const at = v3();
export const CH = { pulls: 0, rends: 0, out: 0 };
/** which swing is running, and how far along it is: [blow, time since it began, when it lands] */
const now = () => { if (p.st === 'atk') { const q = DUELS.chain[p.combo] || DUELS.chain[0]; return [q, p.t, q.hit]; } if (p.st === 'heavy' && p.hv.k === 'form') { const m = p.hv.fm.b, i = blowAt(p.hv.fm, p.t), t0 = i ? m[i - 1].t + .055 : 0; return [m[i], p.t - t0, m[i].t - t0]; } if (p.st === 'heavy' && p.hv.k === 'sig' && S.weapon === 'leash') return [{ ch: 'o', r: 5, k: 's' }, p.t % .5, .25]; if (p.st === 'heavy' && ['cyclone', 'rise', 'swap'].includes(p.hv.k)) return [{ ch: 'o', r: p.hv.k === 'rise' ? 1.8 : 3.4, k: 's' }, p.t % .4, .2]; return null; };
export function stepChain(dt) { const on = W().cls === 'chain' && p.rig?.weps?.length && p.rig.g.visible && ['play', 'scene', 'title', 'menu'].includes(G.mode) && !p.rig.hol && p.st !== 'dead'; vis = 0; if (!on) { if (ball) ball.visible = false; at.set(0, -99, 0); return; }
  if (!ball) { mt = paintMat('#1c1f26', { w: .008 }); ball = weaponMesh('weight', mt); ball.scale.setScalar(1.7); scene.add(ball); }
  p.rig.g.updateMatrixWorld(true); A.setFromMatrixPosition(p.rig.bones[11].matrixWorld); p.rig.weps[0].localToWorld(B.set(0, 0, -.41)); L.setFromMatrixPosition(p.rig.bones[8].matrixWorld);
  const n = now(), y = p.yaw, h = p.lift || 0; let k = 34; if (n && n[0].ch) { const [q, T, hit] = n, c = q.ch, R = Math.max(1, (q.r || 3) - .35); CH.out++;
    if (c === 'f') { const d = T < hit ? .4 + (R - .4) * Math.pow(clamp(T / hit), 1.7) : R * (1 - ss(.02, .24, T - hit)) + .4; Q.set(p.pos.x + sn(y) * d + cs(y) * .25, h + 1.05 + .25 * sn(clamp(T / (hit * 2)) * PI), p.pos.z + cs(y) * d - sn(y) * .25); k = 90; }
    else if (c === 'o') { const u = clamp(T / (hit * 2)), a = y + (q.k === 's' ? -PI + u * TAU * 1.05 : (q.s || 1) * (2.2 - 4.4 * u)), d = R * ss(0, .3, u) * (1 - .5 * ss(.8, 1, u)); Q.set(p.pos.x + sn(a) * d, h + .95 + .2 * sn(u * 9), p.pos.z + cs(a) * d); k = 70; }
    else { const u = clamp(T / hit), a = PI * (1.15 - 1.13 * Math.pow(u, 1.5)), d = R * .92; Q.set(p.pos.x + sn(y) * d * cs(a), h + Math.max(.12, 1 + sn(a) * d * .62 * (1 - u * u) - .9 * u * u), p.pos.z + cs(y) * d * cs(a)); k = 80; }
    if (Math.random() < .5) emit(1, at.x, at.y, at.z, { c: 'spark', k: 2, size: .07, s: .6, up: .3, life: .16 }); }
  else if (G.combat && ['idle', 'dodge', 'guard', 'parry', 'atk', 'heavy'].includes(p.st)) { spin += dt * 11; Q.set(cs(y) * .34 * cs(spin) + sn(y) * .10, .34 * sn(spin), -sn(y) * .34 * cs(spin) + cs(y) * .10).add(L); Q.y = Math.max(.12, Q.y); k = 60; }
  else { Q.copy(L).setY(Math.max(.1, L.y - .42)); k = 12; }
  if (at.y < -50) at.copy(Q); at.lerp(Q, 1 - Math.exp(-k * dt)); ball.visible = true; ball.position.copy(at); ball.lookAt(L.x, L.y, L.z); ball.rotateY(PI); vis = 1; }
H.chainLinks = () => { if (!vis) return;  const s = L.distanceTo(B), x = (L.x + B.x) / 2, z = (L.z + B.z) / 2, y = Math.max(.08, (L.y + B.y) / 2 - Math.max(.04, .42 - s * .3)); LK.push([1, L.x, L.y - .03, L.z, at.x, at.y, at.z, .72], [1, B.x, B.y, B.z, x, y, z, .72], [1, x, y, z, L.x, L.y - .03, L.z, .72]); };
/** what the weight does to somebody it reaches: round the legs, and home */
export function chained(u, a, small, mid) { if (a.ch !== 'f') return false; const f = Math.atan2(u.pos.x - p.pos.x, u.pos.z - p.pos.z), d = u.pos.distanceTo(p.pos); if (d < 1.9) return false; if (!small && !mid) return false; const v = Math.min(small ? 17 : 10, (d - 1.5) * (small ? 6.5 : 4)); u.vx = -sn(f) * v; u.vz = -cs(f) * v; u.yaw = f + PI; if (small && u.st !== 'stun') { u.set('hurt'); u.t = -.22; } CH.pulls++; sfx.scrape?.(); return true; }
/** claws open wounds; five of them on one body and it goes on bleeding by itself */
export function rend(u, a) { u.rn = G.t - (u.rnT || -9) < 2.6 ? (u.rn || 0) + 1 : 1; u.rnT = G.t; if (u.rn < 5) return; u.rn = 0; u.rend = Math.min(4.5, (u.rend || 0) + 3); u.rnd = 0; CH.rends++; star(u.pos.clone().setY(u.h * .62), 4, '#ff4a3a', 2, .3, rnd(6)); sfx.crit(); if (!CH.said) { CH.said = 1; H.say('It keeps bleeding'); } }
export function stepRend(dt) { for (const u of live(0)) if (u.rend > 0 && !['dead', 'gone'].includes(u.st)) { u.rend -= dt; if ((u.rnd = (u.rnd || 0) - dt) <= 0) { u.rnd = .5; bleed(u.pos.clone().setY(u.h * .6), rnd(TAU), 5, .7); const s = u.st, t = u.t; u.hurt(power() * .30, 0, { from: null, kb: 0, quiet: 1, burn: 1 }); if (!['dead', 'gone', 'stun', 'turn'].includes(u.st) && u.st !== s && s !== 'dead') { u.st = s; u.t = t; } } } }
