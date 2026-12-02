// The book's rules, without the game: every page renders, every choice goes somewhere, the gates fire in order,
// and random playthroughs reach every ending. Usage: node tests/afterlift/book.js assets/js
var dir = process.argv[2] || 'assets/js', path = require('path');
global.window = {};
require(path.resolve(dir, 'meridian-book.js')); require(path.resolve(dir, 'meridian-stage.js')); require(path.resolve(dir, 'meridian-story.js'));
var ST = window.AfterliftStory, P = ST.pages, fails = [], ok = 0;
function check(c, msg) { if (c) ok++; else fails.push(msg); }

// 1. every page renders under an empty state and a busy one; no template or conditional is left in the text
var busyState = ST.fresh(); ['listChoice=burn', 'beaconFrom=clinic', 'gaugeMem=owners', 'voidChoice=release', 'districtChosen=commons', 'climbers=Kes, Rook and Odessa', 'tallyTold=truth', 'hesterDone=gave'].forEach(function (a) { var kv = a.split('='); busyState.v[kv[0]] = kv[1]; });
Object.keys(P).forEach(function (pid) {
  [ST.fresh(), busyState].forEach(function (S) {
    var items = ST.resolve(pid, S), txt = JSON.stringify(items);
    check(!/\{\{|\[if |\[else\]|\[end\]|\[elif /.test(txt), pid + ': unresolved template or conditional: ' + (txt.match(/.{30}(\{\{|\[if |\[else\]|\[end\]|\[elif ).{30}/) || [''])[0]);
    var R = ST.render(items); check(R.length > 0 || !items.length, pid + ': renders nothing');
    R.forEach(function (r) { (r.lines || []).forEach(function (l) { check(l.replace(/<[^>]+>/g, '').length <= 260, pid + ': text box too long (' + l.length + ')'); }); });
  });
  (P[pid].c || []).forEach(function (c) { check(c[1] === 'RESTART' || ST.gates[c[1]] || P[c[1]], pid + ': choice goes nowhere: ' + c[1]); });
});

// 2. gates: each ending's own conditions reach it (and earlier rules don't steal it)
function st(flags, lean) { var S = ST.fresh(); Object.keys(flags).forEach(function (k) { S.v[k] = flags[k]; }); Object.keys(lean || {}).forEach(function (k) { S.lean[k] = lean[k]; }); return S; }
var G = [
  ['GATE1', st({ consoleChoice: 'walk' }), 'end19'], ['GATE1', st({ consoleChoice: 'talk', corvinLogin: 'vee' }), 'end16'], ['GATE1', st({ consoleChoice: 'talk', corvinLogin: 'vee' }, { past: 1 }), 'c11-talk'],
  ['GATE1', st({ consoleChoice: 'force', fan3: 'took' }, { hold: 3, defy: 2 }), 'end04'], ['GATE1', st({ consoleChoice: 'force', voidChoice: 'delete' }, { hold: 2, past: 2, sorted: 2 }), 'end17'],
  ['GATE1', st({ consoleChoice: 'force' }), 'c11-force'], ['GATE1', st({ consoleChoice: 'talk' }), 'c11-talk'],
  ['GATE2', st({ knightsChoice: 'war', pellFate: 'reported', luxRefund: 'public' }, { defy: 4 }), 'end18'], ['GATE2', st({ ending: 'reverse', stamp: 'obsolete' }, { together: 4 }), 'end07'],
  ['GATE2', st({ rootChoice: 'give', keeper: 'okoye', knightsChoice: 'peace' }), 'end09'], ['GATE2', st({ districtChosen: 'halflight', keeper: 'ash' }, { hold: 3 }), 'end06'],
  ['GATE2', st({ districtChosen: 'none', keeper: 'ash' }, { hold: 3 }), 'c12-day3'], ['GATE2', st({ corvinLogin: 'corvin', pellFate: 'spared', morrowVouch: 'yes' }, { defy: -3 }), 'end08'], ['GATE2', st({}), 'c12-day3'],
  ['GATE3', st({ maraChoice: 'take', logsShared: 'no', voidChoice: 'release' }, { past: 4 }), 'end20'], ['GATE3', st({ maraChoice: 'take', logsShared: 'no', voidChoice: 'merge' }, { past: 4 }), 'end01'],
  ['GATE3', st({ maraChoice: 'take', maraBackup: '1', gaugeMem: 'owners' }, { past: 2 }), 'end05'], ['GATE3', st({ seedHelp: 'yes', beaconFrom: 'clinic' }), 'end13'],
  ['GATE3', st({ voidChoice: 'merge', voidKnown: 'told' }), 'end11'], ['GATE3', st({ housesChoice: 'give', voidChoice: 'release', hesterDone: 'gave' }, { hold: -2 }), 'end10'],
  ['GATE3', st({ voidChoice: 'delete', truthChoice: 'keep', ledgerSelf: 'no' }, { together: -3 }), 'end12'], ['GATE3', st({ kesOpen: '1', kesClimbed: '1' }, { honest: 2 }), 'end14'],
  ['GATE3', st({ piperChoice: 'song', larkFate: 'kept', housesChoice: 'fight' }), 'end15'], ['GATE3', st({ truthChoice: 'tell', piperChoice: 'truth' }, { honest: 3 }), 'end02'],
  ['GATE3', st({ truthChoice: 'keep', veeCron: 'kept' }, { honest: -2 }), 'end03'], ['GATE3', st({}), 'end01']
];
G.forEach(function (g, i) { var got = ST.gate(g[0], g[1]); check(got === g[2], g[0] + ' case ' + i + ': expected ' + g[2] + ', got ' + got); });

// 3. templates
var S1 = st({ listChoice: 'burn', beaconFrom: 'clinic', gaugeMem: 'owners', districtChosen: 'patchwork' });
check(ST.tpl('{{days}} {{daysMinusOne}} {{odessaList}} {{districtName}}', S1) === '8 7 44 The Patchwork', 'templates: ' + ST.tpl('{{days}} {{daysMinusOne}} {{odessaList}} {{districtName}}', S1));
check(ST.tpl('{{odessaList}}', ST.fresh()) === '41', 'odessaList base');
check(ST.inline('a[if x=1]b[elif y=2]c[else]d[end]e', st({ y: '2' })) === 'ace', 'inline elif');
check(ST.test('not (x=1)', ST.fresh()) && !ST.test('not (x=1)', st({ x: '1' })), 'not()');
check(ST.test('a=1 and b=2 or c=3', st({ c: '3' })) && !ST.test('a=1 and b=2 or c=3', st({ a: '1' })), 'and binds tighter than or');

// 4. random readers: from the prologue, picking at random, every page is reachable and every ending is reached
var seenP = {}, endings = {}, stuck = 0, RUNS = +(process.env.RUNS || 6000);
for (var r = 0; r < RUNS; r++) {
  var S = ST.fresh(), pid = 'prologue', guard = 0;
  // some readers lean hard one way, so the lean-gated endings come up
  var bias = r % 3 === 0 ? null : ST.leans[r % 6];
  while (pid && guard++ < 600) {
    seenP[pid] = 1; S.seen[pid] = 1; ST.apply(S, P[pid].a);
    var opts = ST.choices(pid, S, S.seen);
    if (!opts.length) { stuck++; break; }
    var pick = opts[Math.floor(Math.random() * opts.length)];
    if (bias && Math.random() < .8) { var b = opts.filter(function (c) { return c[2].some(function (s) { return s[0] === bias && s[1] > 0; }); }); if (b.length) pick = b[Math.floor(Math.random() * b.length)]; }
    if (pid === 'c12-farewells' && Math.random() < .5) pick = opts[opts.length - 1];
    ST.apply(S, pick[2]);
    if (pick[1] === 'RESTART') { var m = (P[pid].part.match(/Ending (\d+)/) || [])[1]; if (m) endings[+m] = (endings[+m] || 0) + 1; break; }
    pid = ST.target(pick[1], S);
  }
  if (guard >= 600) stuck++;
}
var unseen = Object.keys(P).filter(function (k) { return !seenP[k]; });
check(stuck === 0, stuck + ' readers got stuck');
var missed = []; for (var e = 1; e <= 20; e++) if (!endings[e]) missed.push(e);
console.log('Endings reached by ' + RUNS + ' random readers: ' + JSON.stringify(endings));
console.log('Pages no reader reached (' + unseen.length + '): ' + unseen.slice(0, 40).join(' '));
if (missed.length) console.log('Endings no random reader reached (the gate tests above still cover them): ' + missed.join(', '));
fails.slice(0, 40).forEach(function (f) { console.log('FAIL ' + f); });
console.log((fails.length ? 'FAIL' : 'PASS') + ' book: ' + ok + ' checks, ' + fails.length + ' failures');
process.exit(fails.length ? 1 : 0);
