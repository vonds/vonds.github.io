// Checks that the people of Meridian say something new as the chapters move on, and that no one's lines break.
// Usage: node tests/afterlift/voices.js assets/js
const fs = require('fs'), dir = process.argv[2] || 'assets/js';
global.window = {}; global.navigator = {}; global.location = { search: '' };
for (const f of ['meridian-world.js', 'meridian-chapters.js', 'meridian-voices.js']) eval(fs.readFileSync(dir + '/' + f, 'utf8'));
const WD = window.MeridianWorld; let bad = 0, said = {};
function G(flags) { return { f: flags, save: { lvl: 100, lit: { ledger: 1, wagon: 1, exit0: 1, keep: 1, term: 1, lift: 1 }, party: { has: {}, active: [] }, seen: {} }, lit: () => true, lights: () => 6, say: (n, l) => { said[n + l[0]] = 1; }, has: () => false, inParty: () => true, note: () => {}, party: () => [] }; }
const base = { metWren: 1, cv1: 1, deeds: 1, lioDone: 1, bramDone: 1, passport: 1 };
// one step per chapter: everything that chapter asks for, done (chapters are made of missions now)
const steps = [{ commonsWins: 3, met_kes: 1 }, { met_odessa: 1, met_piper: 1, met_moth: 1, crew_pell: 1 }, { crew_dray: 1, met_rook: 1, audit: 1, reclaimed: 1, ending: 'cut' },
  { il_platform: 1, arc_odessa: 1, il_spring: 1, crew_lux: 1, crew_null: 1, ves1: 1, arc_kes: 1, met_juni: 1 }, { met_sable: 1, ves2: 1, arc_moth: 1, il_letters: 1, arc_piper: 1, crew_gauge: 1, arc_juni: 1 },
  { ev_knightcall: 1, arc_rook: 1, arc_sable: 1, crew_acknak: 1, il_seed: 1, crew_morrow: 1 }, { ves3: 1, rootprime: 1, il_arlo: 1, crew_kessler: 1, il_void_house: 1 },
  { watchdog: 1, climbers: [], ratchet: 1, upIn: 1, upSeen: 1, il_watch: 1 }, { up1: 1, up2: 1, up3: 1, il_chorus: 1, crew_halcyon: 1, corvinDown: 1 },
  { sorter: 1, merged: 1, wrenTold: 1, il_calendar: 1, r0hatch: 1 }, { voidChoice: 'release', hypervisor: 1, smart: 1, fan3: 1, eolboss: 1, lastweek: 1 }];
let flags = Object.assign({}, base);
for (const s of steps) { Object.assign(flags, s); for (const id of ['wren', 'okoye', 'lio', 'bram', 'dez', 'teodor', 'tamsin', 'kade', 'ash', 'cartographer', 'sweeper']) { try { WD.talk[id](G(flags)); } catch (e) { bad++; console.log('ERR', id, e.message); } } }
const n = Object.keys(said).length;
console.log(n + ' distinct things said across the chapters; errors ' + bad);
if (bad || n < 40) process.exit(1);
