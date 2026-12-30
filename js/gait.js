// Walking and running. One full cycle of the legs carries the body exactly as far as the feet push it, so a foot that is down stays down.
import { clip, CB } from './clips.js';
const HD = CB.indexOf('head'), TAU = Math.PI * 2, UP = CB.map(n => ['chest', 'head', 'armL', 'armR', 'foreL', 'foreR', 'handL', 'handR'].includes(n));
// speed, share of long walk, of jog, of sprint, metres in one cycle, how far the mix sinks into the ground
const T = [[0, 0, 0, 0, 1.0, .022], [.9, 0, 0, 0, 1.07, .022], [2.1, 1, 0, 0, 1.55, .011], [3.4, 1, .32, 0, 2.85, -.016], [4.6, 1, .60, 0, 3.65, -.022], [5.6, 1, .82, 0, 4.12, -.010], [6.6, 1, .95, .35, 4.5, .003], [9, 1, 1, 1, 4.8, 0]];
const R = [0, 0, 0, 0, 0, 0], at = v => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < v) i++; const a = T[i], b = T[i + 1], k = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0]))); for (let j = 0; j < 6; j++) R[j] = a[j] + (b[j] - a[j]) * k; return R; };
/** radians of leg movement for each metre */
export const pace = (v, s = 1) => TAU / (at(v / s)[4] * s);
const mixQ = (A, B, k, only) => { if (k <= 0) return A; const a = A.q, b = B.q; for (let i = 0; i < CB.length; i++) { if (only && !UP[i]) continue; const o = i * 4; let d = 0, l = 0; for (let j = 0; j < 4; j++) d += a[o + j] * b[o + j]; const s = d < 0 ? -k : k; for (let j = 0; j < 4; j++) { const x = a[o + j] * (1 - k) + b[o + j] * s; a[o + j] = x; l += x * x; } l = 1 / Math.sqrt(l || 1); for (let j = 0; j < 4; j++) a[o + j] *= l; } if (!only) for (let j = 0; j < 3; j++) A.m[j] += (B.m[j] - A.m[j]) * k; return A; };
const loop = (n, len, u) => clip(n, u * len);
/** r: where the legs are, v: speed, still: the pose for standing, arms: what the upper body does instead, and how much of it stays at a run */
export function gait(r, v, still, arms, keep = 0) {
  const [, wl, wj, ws, , y] = at(v), u = ((r / TAU) % 1 + 1) % 1; let Q = wl < 1 ? mixQ(loop('Walk_Loop', 40, u), loop('Walk_Long', 40, u), wl) : loop('Walk_Long', 40, u);
  if (wj) mixQ(Q, loop('Jog_Fwd_Loop', 28, u), wj); if (ws) mixQ(Q, loop('Sprint_Loop', 20, u), ws); Q.m[1] -= y - .02; if (arms) mixQ(Q, arms, Math.max(keep, 1 - Math.max(0, (v - 2.4) / 2.2)), 1); if (still && v < .9) mixQ(Q, still, 1 - Math.max(0, (v - .15) / .75)); { const o = HD * 4, q = Q.q, s = -.11 * Math.min(1, v / 2), x = q[o], y = q[o + 1], z = q[o + 2], w = q[o + 3]; q[o] = x + w * s; q[o + 1] = y + z * s; q[o + 2] = z - y * s; q[o + 3] = w - x * s; } Q.id = 'gait'; Q.fade = .14; return Q; }
