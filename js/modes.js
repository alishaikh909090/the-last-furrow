// After the story, or beside it: the endless arena, the boss rush and the second road.
import { G, rnd, pick as Pick, TAU, PI, sfx, star, clamp } from './world.js';
import { H, p, b, banishBeast, summonBeast } from './beast.js';
import { S, units, live, dressHero, FOES } from './actors.js';
export const POWERS = {
  dmg: { n: 'Sharper edge', d: '+15% damage', ic: 'w_moon', max: 6 }, hp: { n: 'Thick skin', d: '+30 health, and heal fully', ic: 'o_knight', max: 5 }, leech: { n: 'Red harvest', d: 'Every hit gives back a little health', ic: 'w_harvest', max: 3 }, wind: { n: 'Second wind', d: 'Dodges come back 40% faster', ic: 'w_fang', max: 3 },
  focus: { n: 'Clear mind', d: 'Gold pips fill 50% faster', ic: 'w_sword', max: 3 }, soul: { n: 'Loud spirit', d: '+50% spirit for your art', ic: 'b_stag', max: 3 }, blast: { n: 'Powder edge', d: 'Every sixth hit explodes', ic: 'w_comet', max: 3 }, parry: { n: 'Steady hands', d: 'Parry is easier, and heals 8', ic: 'w_oath', max: 3 },
  hide: { n: 'Iron vest', d: 'Take 12% less damage', ic: 'o_smith', max: 4 }, exec: { n: 'Butcher', d: 'Finishing a stunned enemy heals 35', ic: 'w_great', max: 2 }, seeds: { n: 'Pocket of seeds', d: '+2 healing seeds now', ic: 'c_pim', max: 9 }
};
const COST = [['husk', 1, 0], ['lancer', 1.5, 0], ['archer', 1.6, 2], ['shield', 1.8, 2], ['bomber', 1.2, 3], ['spearman', 2.6, 4], ['assassin', 2.6, 5], ['priest', 3, 5], ['knight', 4.2, 6], ['brute', 4.5, 6], ['crow', 2, 3], ['rider', 4.6, 7], ['reaver', 3.4, 7], ['drummer', 3.4, 8], ['blade', 4.6, 9]];
const BOSS = ['captain', 'twin', 'brannoc', 'sen', 'caul', 'hollow'], PLACES = ['fields', 'ember', 'mistwood', 'frost', 'citadel', 'marsh'];
export const best = () => (S.best ??= { arena: null, rush: null });
export const fmt = t => `${t / 60 | 0}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export const RUSH = [['boar', 'fields', 1], ['stag', 'mistwood', 2], ['ram', 'ember', 4], ['twin', 'ember', 5], ['brannoc', 'village', 4], ['bear', 'frost', 7], ['toad', 'marsh', 8], ['sen', 'fields', 10], ['captain', 'citadel', 10], ['caul', 'citadel', 11], ['hollow', 'citadel', 12]];
export const rushList = () => RUSH.filter(r => S.ng || S.ch >= r[2]);
const heal = f => { p.hp = Math.min(p.max, p.hp + p.max * f); };
function place(X, id) { const pick = X.rng ? a => a[X.rng() * a.length | 0] : Pick; H.arenaOff(); X.setRegion(id); G.wx = pick([null, null, 'rain', null]); G.tod = G.region.night ? null : pick(['day', 'dusk', 'night', 'dawn']); if (id === 'frost' && G.wx) G.wx = 'snowfall'; X.g.hero(0, -4, 0); G.armed = true; }
export function* arena(X) {
  const { g } = X, q0 = X.rng || Math.random, pick = a => a[q0() * a.length | 0], R = G.trial = { kind: 'arena', vs: X.vs, wave: 0, score: 0, kills: 0, pw: {} }; p.bf = {}; G.armed = true; G.wx = null; place(X, 'fields'); p.hp = p.max; G.kills = 0; let k0 = 0; g.tip('Survive. After every wave you choose one power.', 6); yield* g.wait(1.2);
  while (true) {
    const w = ++R.wave, base = Math.min(7, S.ch * .55 + (S.ng || 0) * 3); G.lvl = base + w * .42; G.maxAtk = Math.min(5, 2 + (w / 4 | 0)); const boss = w % 5 === 0, t0 = G.t; H.say(boss ? 'Champion' : `Wave ${w}`); sfx.bell(.4); G.combat = boss ? 2 : 1; const list = [];
    let bud = 3.2 + w * 1.25; const pool = COST.filter(c => c[2] < w + S.ch * .3); if (boss) bud *= .3; while (bud > .9) { const F_ = pool.filter(q => q[1] <= bud + .6); if (!F_.length) break; const c = pick(F_); list.push(c[0]); bud -= c[1]; if (list.length > 26) break; } if (w > 7) for (let i = 0; i < w - 7 && i < 6; i++) list.push(pick(['husk', 'lancer', 'spearman']));
    X.kegs?.(w > 2 ? 2 : 1); const cap = Math.min(7, 4 + (w / 6 | 0)); let bs = null; if (boss) { const t = BOSS[(w / 5 - 1) % BOSS.length]; bs = X.spawn(t, p.pos.x + 7, p.pos.z + 4, { mult: .42 + w * .03, dm: 1 + w * .045 }); G.bossName = FOES[t].name; }
    let nx = .2; while (list.length || live(0).length) { nx -= G.dt; if (list.length && nx < 0 && live(0).length < cap && (!boss || live(0).length < 3)) { nx = .45; const a = rnd(TAU), r = rnd(6, 9); X.spawn(list.shift(), p.pos.x + Math.sin(a) * r, p.pos.z + Math.cos(a) * r, { mult: .8 + Math.max(0, w - 5) * .07, dm: 1 + Math.max(0, w - 4) * .075 }); } R.kills = G.kills - k0; X.goal(`Wave ${w}. ${list.length + live(0).length} left. Score ${R.score + (G.kills - k0) * 10}${X.vs?.score ? ` of ${X.vs.score}` : ''}`); yield; }
    while (p.st === 'exec' || G.ink > 0) yield; G.bossName = null; H.arenaOff(); G.combat = 0; const sec = G.t - t0; R.score += w * 60 + (boss ? 400 : 0) + Math.max(0, Math.round((40 + w * 4 - sec) * 4)); const total = R.score + (G.kills - k0) * 10; R.total = total; const B = best(); if (!X.vs && (!B.arena || total > B.arena.score)) B.arena = { score: total, wave: w }; if (X.vs?.score && total > X.vs.score && !R.won) { R.won = 1; H.say(`You beat ${X.vs.name}`); sfx.win(); } X.save(); H.say(boss ? 'Champion down' : 'Wave clear'); heal(.18); if (w % 3 === 0) p.heals++; yield* g.wait(1.1);
    const ids = Object.keys(POWERS).filter(i => (R.pw[i] || 0) < POWERS[i].max), O = []; while (O.length < 3 && ids.length) O.push(ids.splice(q0() * ids.length | 0, 1)[0]); if (O.length) { const c = O[yield* g.choice('Choose a power', O.map(i => ({ n: POWERS[i].n + (R.pw[i] ? ` ${R.pw[i] + 1}` : ''), d: POWERS[i].d, ic: POWERS[i].ic })))]; R.pw[c] = (R.pw[c] || 0) + 1; p.bf = { ...R.pw }; if (c === 'seeds') p.heals += 2; dressHero(); if (c === 'hp') p.hp = p.max; sfx.win(); star(p.pos.clone().setY(1), 4, '#ffd24a', 1, .5); }
    if (w % 4 === 0) { yield* g.fade(''); place(X, PLACES[(w / 4) % PLACES.length]); }
  } }
export function* rush(X) {
  const { g } = X, L = rushList(), R = G.trial = { kind: 'rush', t: 0, n: 0, of: L.length }; p.bf = {}; G.armed = true; let first = 1;
  for (const [id, reg, lv] of L) { if (!first) yield* g.fade(''); H.trialOff(); banishBeast(); for (const u of [...units]) if (u.team === 0) u.drop(); place(X, reg); if (first) { p.hp = p.max; first = 0; } else { heal(.6); p.heals = Math.min(5, p.heals + 2); } G.wx = null; G.lvl = Math.max(lv, Math.min(11, S.ch - 2) + (S.ng || 0) * 2); G.combat = 2; const tick = () => { if (H.live()) R.t += G.rdt; X.goal(`Boss ${R.n + 1} of ${L.length}. ${fmt(R.t)}`); };
    if (FOES[id]) { const n = id === 'twin' ? 2 : 1; for (let i = 0; i < n; i++) X.spawn(id, -3 + i * 6, 8, { yaw: PI, mult: n > 1 ? .5 : .8 }); G.bossN = n; H.say(FOES[id].name); sfx.bell(.5); while (live(0).length) { tick(); yield; } while (p.st === 'exec' || G.ink > 0) yield; G.bossN = 1; }
    else { X.beast(id, 0, 24, .8); while (!b.down) { tick(); yield; } H.arenaOff(); H.trialOff(); while (G.ink > 0 || p.st === 'fin') yield; }
    H.arenaOff(); G.combat = 0; R.n++; H.say(R.n < L.length ? 'Next' : 'All of them'); yield* g.wait(1.6); }
  R.done = 1; const B = best(); B.rush ??= {}; const o = B.rush[L.length]; R.rec = !o || R.t < o; if (R.rec) B.rush[L.length] = R.t; X.save(); }
