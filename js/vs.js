// Send a fight to a friend: the same waves, the same hero, one number to beat.
import { esc } from './ui.js';
export const HOME = 'https://alishaikh909090.github.io/the-last-furrow/';
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const clean = s => String(s || '').replace(/[\u0000-\u001f<>&"'`]/g, '').trim().slice(0, 14);
export const day = () => { const d = new Date(), q = n => String(n).padStart(2, '0'); return `${d.getUTCFullYear()}-${q(d.getUTCMonth() + 1)}-${q(d.getUTCDate())}`; };
export const daySeed = d => mix('furrow ' + d);
const sum = a => (mix(a.join('.') + '.wheat') % 46656).toString(36);
export function linkOf({ seed, score, wave, name, day: d }) { const a = [seed.toString(36), Math.round(score).toString(36), wave.toString(36), d ? d.replace(/-/g, '') : '0', encodeURIComponent(clean(name) || 'A friend').replace(/\./g, '%2E')]; return `${HOME}#vs=${a.join('.')}.${sum(a)}`; }
export function readLink(h = location.hash) { const m = /#vs=([\w.%!*()~-]+)/.exec(h); if (!m) return null; const a = m[1].split('.'); if (a.length !== 6 || sum(a.slice(0, 5)) !== a[5]) return null; try { const c = { seed: parseInt(a[0], 36) >>> 0, score: parseInt(a[1], 36), wave: parseInt(a[2], 36), day: /^\d{8}$/.test(a[3]) ? a[3].replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3') : null, name: clean(decodeURIComponent(a[4])) || 'A friend' }; return c.score >= 0 && c.score < 1e7 && c.wave > 0 && c.wave < 500 ? c : null; } catch { return null; } }
/* what you and your friends have done, kept in this browser */
const K = 'last-furrow-friends'; export const book = () => { try { return JSON.parse(localStorage.getItem(K)) || { name: '', got: [], mine: {}, days: {} }; } catch { return { name: '', got: [], mine: {}, days: {} }; } };
export const keep = b => { try { localStorage.setItem(K, JSON.stringify(b)); } catch {} };
export function meet(c) { const b = book(); b.got = b.got.filter(x => !(x.seed === c.seed && x.name === c.name)); b.got.unshift({ ...c, at: Date.now() }); b.got = b.got.slice(0, 30); keep(b); }
const WS = ['sword', 'fang', 'spear', 'hammer', 'scythe', 'great', 'willow'], AR = ['boar', 'stag', 'ram', 'bear', 'toad'];
export function heroFor(seed) { const q = rng(seed ^ 0x5eed), w = WS[q() * 7 | 0], w2 = WS.filter(x => x !== w)[q() * 6 | 0], a = AR[q() * 5 | 0]; return { ch: 7, hpUp: 7, weapon: w, weapon2: w2, weapons: { [w]: 3, [w2]: 3 }, outfit: 'smith', outfits: ['smith'], arts: [a], art: a, tree: { edge1: 1, iron1: 1, shade1: 1, soul1: 1, iron3: 1, edge2: 1 }, skills: { riposte: 1, fourth: 1, wheel: 1 }, dif: 1, coins: 0, tips: 9 }; }
export async function send(o, toast) { const url = linkOf(o), text = o.day ? `The Last Furrow, daily ${o.day}: I scored ${o.score}. Beat it.` : `I scored ${o.score} in The Last Furrow. Same waves, same sword. Beat it.`; try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'The Last Furrow', text, url }); return url; } } catch (e) { if (e?.name === 'AbortError') return url; } try { await navigator.clipboard.writeText(text + ' ' + url); toast('Link copied. Paste it to your friend'); } catch { prompt('Copy this link:', url); } return url; }
