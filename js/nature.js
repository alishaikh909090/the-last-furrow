// Rivers, the falls, birds, crickets, bamboo and dripping caves: each is a loop whose loudness and side follow where you stand.
import { ac, master, G, cam, clamp } from './world.js';
import { LAND } from './lands.js';
import { W } from './land.js';
import { p } from './beast.js';
import { hourName, airNow } from './fx.js';
import { inCave } from './wander.js';
const AT = { river: .75, falls: 11.75, lake: 22.75, forest: 33.75, night: 44.75, bamboo: 55.75, cave: 66.75, crows: 77.75 }, V = { river: 1.1, falls: 1.7, lake: 1, forest: .8, night: .75, bamboo: .9, cave: 1.2, crows: .7 };
const BIRDS = { village: 1, fields: .7, mistwood: .5, reed: 1, terraces: 1, greensea: .6, giants: .5, pass: .6, falls: 1, crow: .3, steps: .35 }, BUGS = { frost: 0, frostcourt: 0, ember: .1, cinders: 0, citadel: 0, moonwell: .7, march: .5, grave: .6 }, CANE = { greensea: 1, bamboo: 1, steps: .25 }, CAWS = { crow: 1, grave: .8, march: .6, orchard: .5, marsh: .35 };
let on = null, t = 0; export const nat = {};
const segs = (P, x, z, best) => { for (let i = 2; i < P.length; i += 2) { const ax = P[i - 2], az = P[i - 1], dx = P[i] - ax, dz = P[i + 1] - az, k = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)), qx = ax + dx * k, qz = az + dz * k, d = Math.hypot(qx - x, qz - z); if (d < best[0]) { best[0] = d; best[1] = qx; best[2] = qz; } } return best; };
export function nature(dt) {
  if (!ac || ac.state !== 'running') return; if (!on) { on = {}; fetch('audio/nature.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(a => ac.decodeAudioData(a)).then(x => { for (const k in AT) { const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createStereoPanner(); s.buffer = x; s.loop = true; s.loopStart = AT[k]; s.loopEnd = AT[k] + 10; g.gain.value = 0; s.connect(g).connect(q).connect(master.out); s.start(0, AT[k]); on[k] = [g, q]; } }).catch(() => { setTimeout(() => on = null, 9000); }); }
  if ((t -= dt) > 0) return; t = .2; const L = {}, R = G.region?.id, title = G.mode === 'title' || G.mode === 'credits', q = title ? 0 : { menu: .35, art: .3, kill: .3, scene: .6 }[G.mode] ?? (G.combat ? .55 : 1), e = cam.matrixWorld.elements, pan = {};
  const spot = (k, d, x, z, near, far, v = 1) => { const a = clamp(1 - (d - near) / far); L[k] = a * a * v; const dx = x - W.x - e[12], dz = z - W.z - e[14], D = Math.hypot(dx, dz) || 1; pan[k] = clamp((dx * e[0] + dz * e[2]) / D * Math.min(1, d / 14), -1, 1) * .7; };
  if (W.on && !title) { const x = p.pos.x + W.x, z = p.pos.z + W.z, b = [1e9, 0, 0]; let w = 5; for (const [, wd, P] of LAND.rivers) { const o = b[0]; segs(P, x, z, b); if (b[0] < o) w = wd; } spot('river', b[0], b[1], b[2], w * .5, 30); const f = Math.hypot(x - 8, z + 246); spot('falls', f, 8, -246, 10, 125);
    for (const [, lx, lz, r] of LAND.lakes) { const d = Math.hypot(x - lx, z - lz) - r; if (d < 26) { const s = Math.max(1, d + r); spot('lake', Math.max(0, d), lx + (x - lx) / s * r, lz + (z - lz) / s * r, 2, 24); } } }
  const [now, rain] = airNow(), h = hourName(now), dark = G.region?.night || G.tod === 'night' || (!G.tod && h === 'Night') ? 1 : G.tod === 'dusk' || (!G.tod && h === 'Evening') ? .45 : 0, wet = clamp(rain || 0), in_ = inCave() ? 1 : 0, duel = R === 'frostcourt' || R === 'cinders' || R === 'terrace' ? 0 : 1;
  L.forest = (BIRDS[R] ?? 0) * (1 - dark) * (1 - wet * .6) * (1 - in_); L.night = (BUGS[R] ?? .8) * dark * (1 - wet * .8) * (1 - in_) * duel; L.bamboo = (CANE[R] || 0) * (1 - in_); L.crows = (CAWS[R] || 0) * (1 - dark * .8) * (1 - in_); L.cave = in_; if (in_) for (const k of ['river', 'falls', 'lake']) L[k] = (L[k] || 0) * .35;
  for (const k in AT) { const v = nat[k] = (L[k] || 0) * q; if (on?.[k]) { on[k][0].gain.setTargetAtTime(v * V[k], ac.currentTime, .5); if (pan[k] !== undefined) on[k][1].pan.setTargetAtTime(pan[k], ac.currentTime, .3); } } }
