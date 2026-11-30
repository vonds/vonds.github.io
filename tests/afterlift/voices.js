// Checks that the people of Meridian say something new as the chapters move on, and that no one's lines break.
// Usage: node tests/afterlift/voices.js assets/js
const fs = require('fs'), dir = process.argv[2] || 'assets/js';
global.window = {}; global.navigator = {}; global.location = { search: '' };
for (const f of ['meridian-world.js', 'meridian-chapters.js', 'meridian-voices.js']) eval(fs.readFileSync(dir + '/' + f, 'utf8'));
const WD = window.MeridianWorld; let bad = 0, said = {};
function G(flags) { return { f: flags, save: { lvl: 50, party: { has: {}, active: [] }, seen: {} }, lit: () => true, lights: () => 6, say: (n, l) => { said[n + l[0]] = 1; }, has: () => false, note: () => {}, party: () => [] }; }
const base = { metWren: 1, cv1: 1, deeds: 1, lioDone: 1, bramDone: 1, passport: 1 };
const steps = [{ ending: 'cut' }, { ves1: 1 }, { ev_knightcall: 1 }, { watchdog: 1 }, { upIn: 1, upSeen: 1 }, { corvinDown: 1 }, { merged: 1 }, { eolboss: 1 }, { lastweek: 1 }];
let flags = Object.assign({}, base);
for (const s of steps) { Object.assign(flags, s); for (const id of ['wren', 'okoye', 'lio', 'bram', 'dez', 'teodor', 'tamsin', 'kade', 'ash', 'cartographer', 'sweeper']) { try { WD.talk[id](G(flags)); } catch (e) { bad++; console.log('ERR', id, e.message); } } }
const n = Object.keys(said).length;
console.log(n + ' distinct things said across the chapters; errors ' + bad);
if (bad || n < 40) process.exit(1);
