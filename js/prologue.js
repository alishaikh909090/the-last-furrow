// The first minutes: the citadel gate, thirty days from now. Every button is taught by needing it, and time waits for the hand to find it.
import { G, PI, TAU, rnd, clamp, v3, star, flash, sfx, emit, soil, $ } from './world.js';
import { H, p } from './beast.js';
import { S, units, live, dressHero, act } from './actors.js';
import { I as INK } from './ink.js';
const KEY = { move: ['WASD', 'the left side'], light: ['J', 'Slash'], parry: ['L', 'Parry'], dodge: ['Space', 'Dodge'], heavy: ['K', 'Special'], ink: ['G', 'Ink'] };
let box = null, keep = null;
function teach(k, t, n = 0, of = 0) { if (!box) { box = document.createElement('div'); box.id = 'teach'; $('hud').append(box); } if (!k) { box.className = ''; box.dataset.k = ''; return; } const K = document.body.classList.contains('touch') ? KEY[k][1] : KEY[k][0], s = k + t + n; if (box.dataset.k !== s) { box.dataset.k = s; box.innerHTML = `<kbd>${K}</kbd><b>${t}</b><u>${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'd' : ''}"></i>`).join('')}</u>`; } box.className = 'on'; }
const press = v => { if (box) box.classList.toggle('now', !!v); };
/** the borrowed hero: later clothes, a later sword, and nothing of it reaches the save file */
function borrow() { keep = JSON.stringify(S); G.noSave = 1; G.noDeath = 1; G.noLoot = 1; Object.assign(S, { weapon: 'moon', weapon2: null, weapons: { ...S.weapons, moon: 5 }, outfit: 'knight', hpUp: 6, skills: {}, tree: {}, tips: 99, tipF: { all: 1 } }); dressHero(); p.hp = p.max; }
export const proOff = () => { if (!G.pro) return; G.pro = 0; teach(); G.slow = 0; if (keep) { const k = JSON.parse(keep); for (const q in S) delete S[q]; Object.assign(S, k); } keep = null; G.noSave = 0; G.noDeath = 0; G.noLoot = 0; INK.g = 0; dressHero(); p.hp = p.max; };
/** Time slows until the right button goes down, just before the blow lands. */
function* answer(u, k, text, n, of) { let held = 0; while (!['dead', 'gone'].includes(u.st)) { yield; if (u.st !== 'wind' || u.team) { press(0); continue; } const left = (u.wt || .8) - u.t; if (left > .22 || u.pos.distanceTo(p.pos) > 5) { press(0); continue; }
    teach(k, text, n, of); press(1); held += G.rdt; if (p.st === (k === 'parry' ? 'parry' : 'dodge') && p.t < .16) { press(0); G.slow = 0; if (k === 'parry') p.t = Math.min(p.t, .05); u.t = Math.max(u.t, (u.wt || .8) - .03); u.pos.x += (p.pos.x - u.pos.x) * .001; for (let i = 0; i < 30; i++) yield; return 1; } if (held < 7) { G.slow = .12; G.slowK = .035; } } press(0); return 0; }
const keepIn = () => { p.hp = Math.min(p.max, p.hp + G.rdt * 14); };
function* count(k, text, of, from, get) { let n = 0; const a = get(); while ((n = get() - a) < of) { teach(k, text, Math.min(n, of), of); keepIn(); yield; } teach(k, text, of, of); sfx.ui(); }
export const PROLOGUE = { kind: 'pro', lvl: 4, air: ['dusk', 'storm'], def: { id: 'pro', name: 'Thirty Days From Now' }, stages: [['citadel', function* (g) {
  G.pro = 1; borrow(); g.hero(0, -14, 0); g.armed(true); G.combat = 0; G.pitch = .12; p.dg = 3; INK.g = 0; yield* g.wait(.9); H.card2?.('Thirty days from now');
  // walk
  const x0 = p.pos.clone(); let gone = 0; g.goal(0, -4, 'Walk to the tower'); while (p.pos.z < -5) { gone = p.pos.distanceTo(x0); teach('move', 'Walk', gone > 2 ? 1 : 0, 1); yield; } g.goal(); teach();
  // cut
  G.combat = 1; G.maxAtk = 1; const ring = (n, t, o, r = 5) => Array.from({ length: n }, (_, i) => { const a = p.yaw + (i - (n - 1) / 2) * .7; return H.spawn(t, p.pos.x + Math.sin(a) * r, p.pos.z + Math.cos(a) * r, o); }); H.say('Husks'); const A = ring(3, 'husk', { mult: .8, dm: .5 }); for (const u of A) u.cd = 3; let h0 = G.hitsMade || 0; yield* count('light', 'Cut. Hold it to keep cutting', 5, h0, () => G.hitsMade || 0); while (live(0).length) { keepIn(); teach('light', 'Cut them down', 5, 5); yield; } teach(); yield* g.wait(.7);
  // parry
  for (let n = 0, t = 0; n < 2 && t < 5; t++) { const u = live(0)[0] || H.spawn('knight', p.pos.x + Math.sin(p.yaw) * 4, p.pos.z + Math.cos(p.yaw) * 4, { mult: .9, dm: .4, c: { block: 0, dod: null, mv: [{ k: 'v', w: .95, r: 2.6, d: 14 }] } }); u.cd = .4; teach('parry', 'Gold star: parry', n, 2); n += yield* answer(u, 'parry', 'Now', n, 2); } teach('parry', 'Gold star: parry', 2, 2); yield* g.wait(.4);
  { const u = live(0)[0]; if (u) { u.c.mv = [{ k: 's', w: .95, r: 3.4, d: 14 }]; u.mvn = null; u.go = 0; u.set('move'); u.cd = .7; let n = 0; for (let t = 0; t < 4 && !n; t++) { teach('dodge', 'Red star: dodge', 0, 1); n = yield* answer(u, 'dodge', 'Now', 0, 1); } teach('dodge', 'Red star: dodge', 1, 1); yield* g.wait(.5); if (!['dead', 'gone'].includes(u.st)) { u.poise = 0; u.set('stun'); u.t = -4; while (!['dead', 'gone'].includes(u.st) && p.st !== 'exec') { teach('heavy', 'It is on its knees. Finish it', 0, 1); if (u.st !== 'stun') { u.set('stun'); u.t = -3; } keepIn(); yield; } while (p.st === 'exec' || live(0).length) yield; } } } teach(); yield* g.wait(.8);
  // ink
  H.say('More of them'); sfx.bell(.7); G.maxAtk = 3; ['husk', 'reaver', 'husk', 'lancer', 'blade', 'husk', 'lancer'].forEach((t, i) => { const a = p.yaw + (i - 3) * .62, r = 5 + i % 3; const u = H.spawn(t, p.pos.x + Math.sin(a) * r, p.pos.z + Math.cos(a) * r, { mult: 1, dm: .5 }); u.cd = 1.6; }); { let t = 0; while (t < 2.2) { t += G.dt; keepIn(); yield; } }
  INK.g = 100; H.inkReady?.(); while (!INK.on) { INK.g = 100; teach('ink', 'Your brush is full', 0, 1); press(1); G.slow = .1; G.slowK = .05; keepIn(); yield; } press(0); G.slow = 0; teach(); { let t = 0; while (INK.on && t < 14) { t += G.rdt; if (INK.t > 6.4 && !INK.fin) teach('light', 'Paint', 0, 0); else teach(); if (live(0).length === 0 && INK.t > 1) INK.t = Math.min(INK.t, 1.3); yield; } } teach(); yield* g.wait(.4); for (const u of live(0)) u.hurt(9999, 1, { from: p.pos }); yield* g.wait(1.2); G.combat = 0;
  // the man at the door
  const z = p.pos.z; g.hero(p.pos.x * .3, Math.min(z, 18), 0); g.actor('caul', 0, Math.min(z, 18) + 5.4, PI, 'arms', { wep: 'bellblade' });
  yield* g.scene([{ cam: 'wide' }, { bell: .8 }, { wait: 1.1 }, { cam: 'low caul' }, 'caul: You walked all this way for a name that nobody else can say.', { cam: 'cu rook' }, 'rook|angry: Then I will say it. Wren.', { cam: 'cu caul' }, 'caul|sad: Say it again at the top, if it is still yours.', { bell: 1.1 }, { wait: .7 }]);
  yield* g.fade('Thirty days earlier'); proOff();
}]] };
