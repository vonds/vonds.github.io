/* Afterlift: the book, played. The story is window.AfterliftBook (built from _story/afterlift-book.md).
   This file has two halves:
   1. AfterliftStory: the rules of the book. Flags, the five leans and `sorted`, conditions, the three gates,
      template values, conditional prose, and how a page turns into text boxes and choices. No game needed (the tests use it on its own).
   2. The game half: where in Meridian each page is waiting, the fights inside pages, who joins when, and the
      objective, chapter missions and radar marks that point the player at the next page. */
(function () {
  var BK = window.AfterliftBook; if (!BK) return;
  var P = BK.pages;
  var LEANS = ['hold', 'honest', 'defy', 'together', 'past', 'sorted'];

  /* ---------- state ---------- */
  function fresh() { var L = {}; LEANS.forEach(function (k) { L[k] = 0; }); return { v: {}, lean: L, seen: {}, next: null, seg: 0 }; }
  function apply(S, sets) {
    (sets || []).forEach(function (s) {
      if (typeof s[1] === 'number' && LEANS.indexOf(s[0]) >= 0) S.lean[s[0]] = (S.lean[s[0]] || 0) + s[1];
      else S.v[s[0]] = String(s[1]);
    });
  }

  /* ---------- conditions ---------- */
  function atom(a, S) {
    a = a.trim(); var m;
    if (/^set:/.test(a)) { var k = a.slice(4).trim(); return S.v[k] != null && S.v[k] !== ''; }
    if ((m = a.match(/^([\w-]+)\s*(>=|<=|>|<)\s*(-?\d+)$/))) {
      var x = LEANS.indexOf(m[1]) >= 0 ? (S.lean[m[1]] || 0) : Number(S.v[m[1]] || 0), n = +m[3];
      return m[2] === '>=' ? x >= n : m[2] === '<=' ? x <= n : m[2] === '>' ? x > n : x < n;
    }
    if ((m = a.match(/^([\w-]+)\s*!=\s*(.*)$/))) return (S.v[m[1]] || '') !== m[2].trim();
    if ((m = a.match(/^([\w-]+)\s*=\s*(.*)$/))) return (S.v[m[1]] || '') === m[2].trim();
    return false;
  }
  function test(cond, S) {
    if (!cond || cond === 'always') return true;
    cond = cond.trim();
    var neg = cond.match(/^not \((.*)\)$/); if (neg) return !test(neg[1], S);
    return cond.split(/\s+or\s+/).some(function (g) { return g.split(/\s+and\s+/).every(function (a) { return atom(a, S); }); });
  }

  /* ---------- template values ---------- */
  var DISTRICT = { commons: 'The Commons', halflight: 'Halflight', patchwork: 'The Patchwork', glasshouse: 'The Glasshouse' };
  function days(S) { return S.v.listChoice === 'burn' ? 8 : 7; }
  function tpl(s, S) {
    return s.replace(/\{\{(\w+)\}\}/g, function (m, k) {
      if (k === 'days') return days(S);
      if (k === 'daysMinusOne') return days(S) - 1;
      if (k === 'districtName') return DISTRICT[S.v.districtChosen] || 'The district';
      if (k === 'climbers') return S.v.climbers || 'They';
      if (k === 'odessaList') return 41 + (S.v.beaconFrom === 'clinic' ? 1 : 0) + (S.v.gaugeMem === 'owners' ? 2 : 0);   // forty-one, one more for bed nine, two more if the memories went home
      return m;
    });
  }
  // inline conditionals inside a paragraph: six[if x=1]seven[elif y]eight[else]nine[end]
  function inline(s, S) {
    var guard = 0;
    while (/\[if [^\]]+\]/.test(s) && guard++ < 20) {
      s = s.replace(/\[if ([^\]]+)\]((?:(?!\[if )[\s\S])*?)\[end\]/, function (m, c, body) {
        var parts = body.split(/\[(elif [^\]]+|else)\]/), branches = [[c, parts[0]]];
        for (var i = 1; i < parts.length; i += 2) branches.push([parts[i] === 'else' ? 'else' : parts[i].slice(5), parts[i + 1] || '']);
        for (var j = 0; j < branches.length; j++) if (branches[j][0] === 'else' || test(branches[j][0], S)) return branches[j][1];
        return '';
      });
    }
    return s;
  }
  // the page's blocks, with the [if] branches that are true right now
  function resolve(blocks, S, out) {
    out = out || [];
    blocks.forEach(function (b) {
      if (b[0] === 'if') { for (var i = 0; i < b[1].length; i++) { var br = b[1][i]; if (br[0] === 'else' || test(br[0], S)) { resolve(br[1], S, out); break; } } }
      else if (b[0] === 'p') { var t = tpl(inline(b[1], S), S).trim(); if (t) out.push(['p', t]); }
      else if (b[0] === '$') out.push(['$', b[1].map(function (l) { return tpl(inline(l, S), S); })]);
      else if (b[0] === '>') out.push(['>', tpl(inline(b[1], S), S)]);
      else out.push(b);
    });
    return out;
  }
  function segments(items) { var segs = [[]]; items.forEach(function (it) { if (it[0] === 'br') segs.push([]); else segs[segs.length - 1].push(it); }); return segs; }

  /* ---------- gates (first match wins) ---------- */
  var GATES = {
    GATE1: [
      ['consoleChoice=walk', 'end19'],
      ['consoleChoice=talk and corvinLogin=vee and past<=0', 'end16'],
      ['consoleChoice=force and fan3=took and hold>=3 and defy>=2', 'end04'],
      ['consoleChoice=force and voidChoice=merge and hold>=2 and past>=2 and sorted>=2 or consoleChoice=force and voidChoice=delete and hold>=2 and past>=2 and sorted>=2', 'end17'],
      ['consoleChoice=force', 'c11-force'],
      ['', 'c11-talk']],
    GATE2: [
      ['knightsChoice=war and pellFate=reported and luxRefund=public and defy>=4', 'end18'],
      ['ending=reverse and stamp=obsolete and together>=4', 'end07'],
      ['rootChoice=give and keeper=okoye and knightsChoice=peace', 'end09'],
      ['set:districtChosen and districtChosen!=none and keeper=rook and hold>=3 or set:districtChosen and districtChosen!=none and keeper=ash and hold>=3', 'end06'],
      ['corvinLogin=corvin and pellFate=spared and morrowVouch=yes and defy<=-3', 'end08'],
      ['', 'c12-day3']],
    GATE3: [
      ['maraChoice=take and logsShared=no and voidChoice!=merge and past>=4', 'end20'],
      ['maraChoice=take and maraBackup=1 and sableSelf!=1 and gaugeMem=owners and past>=2', 'end05'],
      ['seedHelp=yes and beaconFrom=clinic and hold<=0', 'end13'],
      ['voidChoice=merge and voidKnown=told', 'end11'],
      ['housesChoice=give and voidChoice=release and hesterDone=gave and hold<=-2', 'end10'],
      ['voidChoice=delete and truthChoice=keep and ledgerSelf=no and together<=-3', 'end12'],
      ['kesOpen=1 and kesClimbed=1 and honest>=2', 'end14'],
      ['piperChoice=song and larkFate=kept and housesChoice=fight', 'end15'],
      ['truthChoice=tell and piperChoice=truth and honest>=3', 'end02'],
      ['truthChoice=keep and veeCron=kept and honest<=-2', 'end03'],
      ['', 'end01']]
  };
  function gate(id, S) { var g = GATES[id]; for (var i = 0; i < g.length; i++) if (!g[i][0] || test(g[i][0], S)) return g[i][1]; return null; }
  function target(goto, S) { return GATES[goto] ? gate(goto, S) : goto; }

  /* ---------- prose into text boxes ---------- */
  var NAMES = ['Sister Amelie', 'Sister Null', 'Captain Ostrava', 'Marshal Dray', 'Auditor Pell', 'Dean Morrow', 'Dr. Hale', 'Corvin Vane', 'H. Vale', 'Fan 3', 'Sector Seven', 'End of Life', 'PID 1', 'Mara Quell',
    'Wren', 'Vee', 'Okoye', 'Lio', 'Key', 'Bram', 'Tamsin', 'Odile', 'Moth', 'Kade', 'Odessa', 'Piper', 'Pell', 'Corvin', 'Ash', 'Rook', 'Teodor', 'Gus', 'Void', 'Marrow', 'Arlo', 'Nadia', 'Lux', 'Juni',
    'Tally', 'Hale', 'Sable', 'Ines', 'Gauge', 'Osei', 'Marguerite', 'Ostrava', 'Orrin', 'Morrow', 'Tobin', 'Mara', 'Hester', 'Ansel', 'Ilse', 'Vale', 'Halcyon', 'Sorter', 'Dray', 'Halden', 'Juno', 'Ack', 'Nak',
    'Bette', 'Dez', 'Kemi', 'Jonah', 'Odalys', 'Bertrand', 'Ada', 'Amelie', 'Null', 'LARK-1', 'Watchdog', 'Reclaimer'];
  var SHOWN = { 'Dr. Hale': 'Dr. Hale', Hale: 'Dr. Hale', Odessa: 'Dr. Odessa', Pell: 'Auditor Pell', Corvin: 'Corvin Vane', Vale: 'H. Vale', Amelie: 'Sister Amelie', Null: 'Sister Null', Ostrava: 'Captain Ostrava',
    Dray: 'Marshal Dray', Morrow: 'Dean Morrow', Mara: 'Mara', Watchdog: 'The Watchdog', Reclaimer: 'The Reclaimer', Sorter: 'The Sorter' };
  var VERBS = '(?:says|asks|adds|tells|calls|shouts|yells|croaks|announces|murmurs|informs)';
  var nameRe = NAMES.map(function (n) { return n.replace(/[.\-]/g, '\\$&'); }).join('|');
  var AFTER = new RegExp('(?:^|[”"\\s,.!?—])(?:the |says the )?(' + nameRe + ')(?:\'s voice)? ' + VERBS + '\\b'), BEFORE = new RegExp('\\b' + VERBS + ' (?:the )?(' + nameRe + ')\\b');
  function speaker(t) {
    if (!/["“]/.test(t)) return '';
    var m = t.match(BEFORE) || t.match(AFTER);
    if (!m) { var lead = t.match(new RegExp('^(?:Then |And )?(' + nameRe + ')\\b[^"“]{0,60}["“]')); if (lead && !/^(?:Then |And )?\w+'s\b/.test(t)) m = lead; }
    if (!m) return '';
    return SHOWN[m[1]] || m[1];
  }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function md(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<span class="mono">$1</span>'); }
  var MAXBOX = 200;
  function boxes(t) {   // one paragraph into text boxes that fit, split at sentence ends
    if (t.length <= MAXBOX) return [t];
    var sents = t.match(/[^.!?…]+(?:[.!?…]+["”’)]*|$)\s*/g) || [t], out = [], cur = '';
    sents.forEach(function (s) {
      if ((cur + s).length > MAXBOX && cur) { out.push(cur.trim()); cur = ''; }
      cur += s;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }
  // turn resolved items into [who, [html lines]] boxes; '>' closing cards are kept apart for the ending
  function render(items) {
    var out = [];
    items.forEach(function (it) {
      if (it[0] === 'p') { var who = speaker(it[1]); out.push({ who: who, lines: boxes(it[1]).map(md) }); }
      else if (it[0] === '$') {
        var L = [], chunk = [];
        it[1].forEach(function (l) { boxes(l).forEach(function (b, k) { L.push('<span class="mono">' + (k ? '' : '$ ') + esc(b) + '</span>'); }); });
        var cur = [], len = 0;
        L.forEach(function (l) { var n = l.replace(/<[^>]+>/g, '').length; if (cur.length && (cur.length >= 3 || len + n > MAXBOX)) { chunk.push(cur.join('<br>')); cur = []; len = 0; } cur.push(l); len += n; });
        if (cur.length) chunk.push(cur.join('<br>'));
        out.push({ who: '', lines: chunk, term: 1 });
      } else if (it[0] === '>') out.push({ card: it[1] });
    });
    return out;
  }
  function choices(pid, S, seen) { return (P[pid].c || []).filter(function (c) { return (!c[3] || test(c[3], S)) && !(pid === 'c12-farewells' && seen && seen[c[1]] && /^fw-/.test(c[1])); }); }
  function chapterOf(pid) {   // 0 prologue, 1..12 chapters, 13 farewells (12), 20+ endings
    var part = P[pid].part || '';
    if (/^Prologue/.test(part) || /^Front/.test(part)) return 0;
    var m = part.match(/^Chapter (\d+)/); if (m) return +m[1];
    if (/Act One ends/.test(part)) return 3;
    if (/^Ending/.test(part)) return 13;
    return 12;
  }

  window.AfterliftStory = {
    pages: P, order: BK.order, leans: LEANS, fresh: fresh, apply: apply, test: test, tpl: tpl, inline: inline,
    resolve: function (pid, S) { return resolve(P[pid].b, S); }, segments: segments, render: render, choices: choices,
    gate: gate, gates: GATES, target: target, speaker: speaker, boxes: boxes, md: md, chapterOf: chapterOf, days: days, district: DISTRICT
  };
})();

/* ===================================================================================================
   The game half: the book, laid out across Meridian.
   =================================================================================================== */
(function () {
  var WD = window.MeridianWorld, ST = window.AfterliftStory; if (!WD || !ST) return;
  var P = ST.pages;
  WD.bookMode = true;

  function S(G) { var f = G.f; f.climbSeen = f.upSeen = f.cv1 = f.ves4 = 1; if (!f.bk) { f.bk = ST.fresh(); f.bk.next = 'prologue'; f.bk.seg = 0; try { if (localStorage.getItem('afterlift-loop') === '1') f.bk.v.loop = '1'; } catch (e) {} }
    var v0 = f.bk.v || {}; for (var vk in v0) if (typeof v0[vk] === 'string' && /\bKes\b/.test(v0[vk])) v0[vk] = v0[vk].replace(/\bKes\b/g, 'Key');   // saves from before Kes was renamed Key
    return f.bk; }
  WD.bookState = S;
  // the old staged scenes the book now tells: the climb, arriving Upstream, and the companion stories it covers
  ['odessa', 'moth', 'piper', 'ves'].forEach(function (id) { if (WD.arcs && WD.arcs[id]) WD.arcs[id].lv = 999; });
  var ARC_DONE = { 'c4-hale-odessa': 'odessa', 'c4-hale-vee': 'odessa', 'c5-moth-defend': 'moth', 'c5-moth-answer': 'moth', 'c5-piper': 'piper', 'c11-void-release': 'ves' };
  function lit(G, id) { return !!(G.save.lit && G.save.lit[id]); }
  function V(G) { return S(G).v; }

  /* ---------- where each page waits ----------
     key: a page id (its first scene) or page#n (the n-th scene inside it, after a ⁂ break).
     a: district; npc / door / spot / wagon / at:[x,y,r] / zone(x,y): what to walk up to (none = anywhere in the district);
     lv: Vee's level needed; need(G): anything else that has to be true first; go: what the objective box says.
     Anything not listed plays straight on from the page before. */
  function Z(fn) { return fn; }
  // the indoor places the book waits in (built by meridian-interiors.js); if a building is missing, the page waits in its district as before
  var IN = (WD.interiors && WD.interiors.byTag) || {};
  function inside(tag, part, fallback) { var r = IN[tag]; if (!r) return fallback; if (part === 'roof') return r.roof || r.ground; if (typeof part === 'number' && part > 0) return r.floors[Math.min(part, r.floors.length) - 1]; return r.ground; }
  function outside(tag, fallback) { var r = IN[tag]; return r ? [r.out[0], r.out[1], 3] : fallback; }
  var shackFor7 = IN.voidhouse || (WD.interiors && WD.interiors.list || []).filter(function (r) { return r.parent === 'patchwork' && r.b.kind === 'shack' && !r.b.sign; })[2];
  var TRIG = {
    'prologue': { a: 'plaza', go: 'Wake up in the Plaza.' },
    'c1-commons': { a: 'commons', go: 'Walk west, into the Commons.' },
    'c1-commons#1': { a: 'commons', npc: 'okoye', go: 'Okoye is sitting on the Ledger Hall steps. Go and talk to her.' },
    'c1-commons#2': { a: 'commons', npc: 'bram', need: function (G) { return (G.f.commonsWins || 0) >= 3; }, go: function (G) { var w = G.f.commonsWins || 0; return w < 3 ? 'Clear the rot off the fairground: win ' + (3 - w) + ' more fight' + (3 - w === 1 ? '' : 's') + ' in the Commons. Then find Bram at his stall.' : 'Find Bram at his stall in the market.'; } },
    'c1-commons#3': { a: inside('kesroof', 'roof', 'commons'), npc: IN.kesroof ? null : 'kes', go: IN.kesroof ? 'Someone on the Commons rooftops has been watching you. Climb Calloway House, the tower in the north-east corner, to its roof.' : 'Someone on the Commons rooftops has been watching you.' },
    'c1-lio': { a: 'plaza', npc: 'lio', go: 'Go and sit with Lio on the bench in the Plaza.' },
    'c1-ledger': { a: 'commons', npc: 'okoye', go: 'Go back to Okoye at the Ledger Hall.' },
    'c1-promise': { a: 'plaza', npc: 'wren', go: 'Go back to Wren at the fountain for the night.' },
    'c2-glasshouse': { a: 'gardens', lv: 5, go: 'Lio wants the music wagon moving. Go to the Glasshouse, north of the Plaza.' },
    'c2-glasshouse#1': { a: 'gardens', wagon: 1, go: 'Follow the lantern to the Traveling Archive.' },
    'c2-undercroft': { a: 'undercroft', npc: 'moth', lv: 7, go: 'Go down into the Undercroft, south of the Plaza. Someone is working under a pipe.' },
    'c2-undercroft#1': { a: 'undercroft', npc: 'kade', go: 'Find Kade, who runs the Undercroft.' },
    'c2-core': { a: 'undercroft', door: 'core', go: 'Open the Core.' },
    'c2-morning': { a: inside('clinic', 0, 'halflight'), npc: 'odessa', lv: 5, go: IN.clinic ? 'Go up to Halflight in the morning, to the clinic in the south-west corner.' : 'Go up to Halflight in the morning, to the clinic.' },
    'c2-pell': { a: inside('pelltower', 0, 'halflight'), npc: 'crew_pell', lv: 7, go: IN.pelltower ? 'Follow the white armor into Linden Heights, the tall tower in north Halflight.' : 'Follow the white armor into the Halflight tower.' },
    'c3-broadcast': { a: 'plaza', go: 'Go back to the Plaza.' },
    'c3-bastion': { a: 'bastion', lv: 12, go: 'Go east, through the Plaza gate, to the Bastion.' },
    'c3-bastion#1': { a: 'bastion', npc: 'ash', go: 'Ash keeps the Bastion. Go and be audited.' },
    'c3-quiet': { a: 'quiet', lv: 14, go: 'Go on, east into the Quiet.' },
    'c3-quiet#1': { a: 'quiet', npc: 'cartographer', go: 'Someone is drawing at the edge of the Quiet.' },
    'c3-reclaimer': { a: 'terminal', lv: 15, zone: Z(function (x) { return x >= 8; }), go: 'Go to the Lift Terminal, past the Quiet.' },
    'c3-tether': { a: 'terminal', spot: '14,12', go: 'Go to the tether console.' },
    'c4-morning': { a: 'plaza', go: 'The next morning, in the Plaza.' },
    'c4-morning#1': { a: 'patchwork', lv: 8, go: 'Go to the Patchwork, west along the Line.' },
    'c4-null': { a: 'registry', lv: 14, go: 'Go to the Registry.' },
    'c4-null#1': { a: 'registry', npc: 'crew_null', go: 'A woman in white is waiting past the queue, at the back of the Registry.' },
    'c4-lux': { a: 'upper', lv: 15, go: 'Go up to the Upper Ring.' },
    'c4-juni': { a: 'observatory', npc: 'juni', lv: 14, go: 'Go to the Observatory.' },
    'c4-platform': { a: 'terminal', go: 'Go back down to the Lift Terminal.' },
    'c4-bakery': { a: inside('bakery', 0, 'commons'), go: 'Go to the bakery in the Commons.' },
    'c4-hale': { a: 'halflight', at: outside('clinic', undefined), lv: 16, go: 'Go to Odessa’s clinic in Halflight.' },
    'c4-three': { a: 'plaza', go: 'That night, at the fountain.' },
    'c5-radio': { a: 'plaza', lv: 18, go: 'Chapter Five. Piper is broadcasting from the Plaza.' },
    'c5-stacks': { a: 'stacks', lv: 20, go: 'Go to the Stacks, below Cold Storage.' },
    'c5-stacks#1': { a: 'stacks', npc: 'ines', go: 'Close a ticket at the help desk.' },
    'c5-gauge': { a: 'margin', npc: 'crew_gauge', lv: 21, go: 'Go to the edge of the world: the Margin.' },
    'c5-moth': { a: 'undercroft', at: [21, 3, 5], go: 'Go down to Moth’s workshop in the Undercroft.' },
    'c5-piper': { a: 'upper', lv: 22, go: 'Find Piper, live from the Upper Ring.' },
    'c5-juni': { a: 'observatory', go: 'Go back to the Observatory.' },
    'c5-letters': { a: 'halflight', go: 'A woman in Halflight is fighting a post box.' },
    'c5-letters#1': { a: 'plaza', go: 'Go back to the Plaza for the evening.' },
    'c6-open': { a: function (G) { return V(G).piperChoice === 'truth' ? 'terminal' : 'plaza'; }, lv: 22, go: function (G) { return V(G).piperChoice === 'truth' ? 'Chapter Six. Something is happening at the Lift Terminal.' : 'Chapter Six. The kiosks in the Plaza are flickering.'; } },
    'c6-knights': { a: 'cold', lv: 24, go: 'Go to Cold Storage. The knights want to talk.' },
    'c6-seed': { a: 'gardens', lv: 28, go: 'Go to the Glasshouse at dusk.' },
    'c6-morrow': { a: 'deep', npc: 'crew_morrow', lv: 31, go: 'Go down to the Deep, under the Undercroft.' },
    'c6-sable': { a: 'stacks', lv: 32, go: 'Go back to the Stacks with Sable.' },
    'c7-deep': { a: 'deep', lv: 33, zone: Z(function (x, y) { return y > 10; }), go: 'Chapter Seven. Go down into the lower Deep.' },
    'c7-westroom': { a: 'deep', zone: Z(function (x, y) { return x <= 12 && y <= 7; }), go: 'Go to the west room of the Deep.' },
    'c7-wren': { a: 'plaza', npc: 'wren', go: 'Go back up to the Plaza.' },
    'c7-logs': { a: 'plaza', npc: 'wren', go: 'Go back to the fountain that evening.' },
    'c7-cold': { a: 'cold', door: 'vault', sign: 'M QUELL', go: 'There is a vault in Cold Storage with Mara’s name on it.' },
    'c7-arlo': { a: inside('hester', 2, 'halflight'), lv: 36, go: IN.hester ? 'Go to Hester’s flat in Halflight, on the second floor of Harrow Court.' : 'Go to Hester’s flat in Halflight.' },
    'c7-house': { a: 'patchwork', at: shackFor7 ? [shackFor7.out[0], shackFor7.out[1], 2] : undefined, lv: 38, go: 'Void is standing in a Patchwork doorway.' },
    'c8-gate': { a: 'plaza', lv: 40, go: 'Act Three. Go back to the Plaza.' },
    'c8-gate#1': { a: 'bastion', go: 'The night before the climb: the Bastion gate.' },
    'c8-anchor': { a: 'anchor', lv: 40, go: 'Go to the Anchor, past the Terminal.' },
    'c8-climb': { a: 'tether', lv: 44, go: 'Climb the tether.' },
    'c9-upstream': { a: 'upstream', go: 'Chapter Nine. Upstream.' },
    'c9-upstream#1': { a: 'upstream', npc: 'arloup', go: 'A man is standing in the rain in Upstream. Vouch 1 of 3.' },
    'c9-upstream#2': { a: 'upstream', npc: 'sena', go: 'A woman by a placeholder garden is watching you. Vouch 2 of 3.' },
    'c9-upstream#3': { a: 'upstream', npc: 'vale', go: 'H. Vale used to sit on the Board. Vouch 3 of 3.' },
    'c9-annex': { a: 'upstream', door: 'hall', go: 'Go to the Annex.' },
    'c9-halcyon': { a: 'upstream', npc: 'crew_halcyon', lv: 58, go: 'Go back through the squares of Upstream.' },
    'c9-tally': { a: 'terminal', go: 'Go back down the tether to the Lift Terminal.' },
    'c9-chorus': { a: 'plaza', go: 'Go back to the Plaza.' },
    'c10-sorter': { a: 'successor', door: 'core', lv: 64, go: 'Chapter Ten. Go into the Successor, through the Annex.' },
    'c10-wren': { a: 'plaza', npc: 'wren', go: 'Go back to Wren at the fountain.' },
    'c10-root': { a: 'ring0', npc: 'pid1', lv: 68, go: 'Go down to Ring 0.' },
    'c11-firmware': { a: 'firmware', lv: 76, go: 'Chapter Eleven. Take the Packet out to Firmware, past the southeast shore.' },
    'c11-firmware#1': { a: 'firmware', zone: Z(function (x, y) { return y >= 12; }), go: 'Void is waiting at the bottom of Firmware.' },
    'c11-rack': { a: 'rack', lv: 82, go: 'Go up into the Rack.' },
    'c11-eol': { a: 'rack', door: 'pump', go: 'The power unit, at the end of the Rack.' },
    'c11-console': { a: 'console', door: 'control', lv: 88, go: 'Go down to the Console.' },
    'c12-morning': { a: 'plaza', npc: 'wren', go: 'Chapter Twelve. Go back to Wren.' },
    'c12-day3': { a: inside('hester', 'roof', 'halflight'), anyRoof: IN.hester ? 'halflight' : null, go: IN.hester ? 'The third sunset. Go up onto a Halflight rooftop: climb any of the towers.' : 'The third sunset. Go up onto a Halflight rooftop.' },
    'c12-farewells': { a: 'plaza', npc: 'wren', go: 'Four days left. Talk to Wren at the fountain about who to spend them with.' }
  };
  WD.bookTrig = TRIG;

  /* fights inside pages: [page, the paragraph the fight comes before, boss, only if] */
  var FIGHT = [
    ['c1-ledger', 'The Eraser comes apart', 'eraser'],
    ['c2-glasshouse', '"There," says Odile', 'moth'],
    ['c2-core', 'Kernel Panic is all error', 'panic'],
    ['c2-pell', 'Pell fights like an audit', 'crew_pell'],
    ['c3-bastion', 'Inside the Keep, something stands', 'rootkit'],
    ['c3-reclaimer', 'The Reclaimer comes apart', 'reclaimer'],
    ['c4-morning', 'They fight in the street', 'ves1'],
    ['c4-null', 'She doesn\'t fight like a knight', 'crew_null'],
    ['c4-lux', 'The woman behind it is Lux', 'crew_lux'],
    ['c4-hale-odessa', 'It jumps. Vee isn\'t gentle.', 'arc_fever'],
    ['c4-hale-vee', 'It costs him a third', 'arc_fever'],
    ['c5-houses-fight', 'They fight between the shelves', 'ves2'],
    ['c5-gauge', 'The man who has been stealing memories', 'crew_gauge'],
    ['c5-moth-defend', 'It comes at them', 'arc_lark'],
    ['c5-moth-answer', 'It comes at them', 'arc_lark'],
    ['c5-piper', 'The jammer has a body', 'arc_silencer'],
    ['c5-juni', 'Afterwards Juni is lying', 'pixel'],
    ['c6-knights-war', 'They are. Three knights at once', 'crew_dray'],
    ['c6-morrow', 'Dean Morrow\'s office has', 'crew_morrow'],
    ['c7-westroom', 'When the thing comes apart', 'rootprime'],
    ['c8-stamp-obsolete', 'The Watchdog fights the way a rule fights', 'watchdog'],
    ['c8-climb', 'When it\'s beaten, the pawl snaps', 'ratchet'],
    ['c9-upstream', 'Vale watches from his window', 'concierge'],
    ['c9-suite', 'It loses this one.', 'corvin'],
    ['c9-halcyon', 'When it\'s over she pulls her helmet off', 'crew_halcyon'],
    ['c10-sorter', 'Two files sit in the core', 'sorter', 'seatChoice!=took'],
    ['c11-firmware', 'When it\'s beaten, it drops its weighting', 'hypervisor'],
    ['c11-firmware', 'Afterwards they sit on the floor of the boot sector', 'ves4'],
    ['c11-eol', 'It\'s right; it doesn\'t change anything.', 'eolboss'],
    ['c11-console', 'When it\'s beaten it runs out', 'wipe']
  ];

  /* who joins, what lights, and the old world's flags kept in step with the book (so gates, doors and districts open as before) */
  var CLIMB = { 'Key, Rook and Odessa': ['kes', 'rook', 'odessa'], 'Key, Piper and Juni': ['kes', 'piper', 'juni'], 'Odessa, Sable and Moth': ['odessa', 'sable', 'moth'], 'Rook, Piper and Sable': ['rook', 'piper', 'sable'], nobody: [] };
  var AFTER = {   // page (or page#n) finished: [old flags to set, companion to recruit, landmark to light]
    'prologue': function (G) { G.f.metWren = 1; if (WD.controlsHint) { var h = WD.controlsHint; WD.controlsHint = null; setTimeout(function () { G.say('', h); }, 400); } },
    'c1-commons#1': function (G) { G.f.deeds = 1; },
    'c1-commons#2': function (G) { G.f.bramDone = 1; G.f.commonsWins = Math.max(3, G.f.commonsWins || 0); },
    'c1-commons#3': function (G) { G.f.kesRoof = 1; return 'kes'; },
    'c1-lio': function (G) { G.f.lioDone = 1; },
    'c1-ledger': function (G) { G.f.passport = 1; G.light('ledger'); },
    'c2-glasshouse#1': function (G) { G.light('wagon'); },
    'c2-undercroft': function (G) { return 'moth'; },
    'c2-undercroft#1': function (G) { G.f.kade = 1; G.f.labA = G.f.labB = G.f.labC = 1; },
    'c2-core': function (G) { G.light('exit0'); },
    'c2-morning': function (G) { return 'odessa'; },
    'c2-morning#1': function (G) { return 'piper'; },
    'c2-pell': function (G) { G.f.crew_pell = 1; },
    'c3-bastion#1': function (G) { G.f.audit = 1; G.light('keep'); },
    'c3-quiet': function (G) { return 'rook'; },
    'c3-reclaimer#1': function (G) { G.f.reclaimed = 1; G.f.F4 = 1; },
    'c3-tether-cut': function (G) { G.f.ending = 'cut'; G.save.lit.spire = 1; },
    'c3-tether-reverse': function (G) { G.f.ending = 'reverse'; G.save.lit.spire = 1; },
    'c4-morning#1': function (G) { G.f.ves1 = 1; },
    'c4-null': function (G) { G.f.nova = 1; },
    'c4-null#1': function (G) { G.f.crew_null = 1; },
    'c4-lux': function (G) { G.f.crew_lux = 1; },
    'c4-juni': function (G) { return 'juni'; },
    'c5-radio': function (G) { G.f.mara = 1; },
    'c5-stacks': function (G) { return 'sable'; },
    'c5-houses-give': function (G) { G.f.ves2 = 1; }, 'c5-houses-fight': function (G) { G.f.ves2 = 1; },
    'c5-gauge': function (G) { G.f.crew_gauge = 1; },
    'c6-knights': function (G) { G.f.crew_dray = 1; G.f.crew_acknak = 1; },
    'c6-morrow': function (G) { G.f.crew_morrow = 1; },
    'c7-reveal': function (G) { G.f.ves3 = 1; },
    'c7-westroom': function (G) { G.f.rootprime = 1; },
    'c8-anchor': function (G) { G.f.watchdog = 1; },
    'c8-climbers': function (G) { G.f.climbers = (CLIMB[V(G).climbers] || []).slice(); G.f.held = ['kes', 'odessa', 'piper', 'moth', 'rook', 'sable', 'juni'].filter(function (k) { return G.f.climbers.indexOf(k) < 0; }); },
    'c8-climb': function (G) { G.f.ratchet = 1; G.f.upIn = 1; G.f.climbSeen = 1; G.f.upSeen = 1; },
    'c9-upstream#1': function (G) { G.f.up1 = 1; }, 'c9-upstream#2': function (G) { G.f.up2 = 1; }, 'c9-upstream#3': function (G) { G.f.up3 = 1; G.f.guestPass = 1; },
    'c9-suite': function (G) { G.f.corvinDown = 1; },
    'c9-halcyon': function (G) { G.f.crew_halcyon = 1; },
    'c10-install': function (G) { G.f.sorter = 1; G.f.merged = 1; },
    'c10-wren': function (G) { G.f.wrenTold = 1; G.f.r0hatch = 1; G.f.rootkey = 1; },
    'c11-firmware': function (G) { G.f.hypervisor = 1; },
    'c11-void-release': function (G) { G.f.voidChoice = 'release'; G.f.vesFree = 1; return 'ves'; },
    'c11-void-merge': function (G) { G.f.voidChoice = 'merge'; }, 'c11-void-delete': function (G) { G.f.voidChoice = 'delete'; },
    'c11-rack': function (G) { G.f.smart = 1; G.f.fan3 = 1; },
    'c11-eol': function (G) { G.f.eolboss = 1; },
    'c11-talk': function (G) { G.f.lastweek = 1; G.f.kept = 1; }, 'c11-force': function (G) { G.f.lastweek = 1; G.f.kept = 1; }
  };

  /* ---------- playing a page ---------- */
  var playing = false, inCard = false, playT = 0;
  // the title screen and the descent into Meridian count as busy too: the story waits for the player to arrive
  function titling() { return !!document.querySelector('.rpg-title-scr, .rpg-descent, .rpg.titling'); }
  function busy() { try { var q = window.__quest && window.__quest.state(); return !!(q && (q.sceneOn || q.talking || q.mode !== 'map' || q.fade)) || titling(); } catch (e) { return false; } }
  function trigOf(pid, seg) { return TRIG[seg ? pid + '#' + seg : pid] || null; }
  function areaOf(t, G) { return typeof t.a === 'function' ? t.a(G) : t.a; }
  function areaMatch(t, G) { var here = G.area(), A2 = WD.areas[here]; if (areaOf(t, G) === here) return true; return !!(t.anyRoof && A2 && A2.roof && A2.parent === t.anyRoof); }
  function goText(t, G) { return typeof t.go === 'function' ? t.go(G) : t.go; }
  function talkingNow() { try { return !!(window.__quest && window.__quest.state().talking); } catch (e) { return false; } }
  function whenFree(fn) { (function wait() { if (talkingNow()) return setTimeout(wait, 120); fn(); })(); }

  // build the scene steps for one scene of a page (items already resolved and cut at ⁂)
  /* ---------- the stage: the book's prose, acted out ----------
     Every line is spoken by someone with their name in the box; every action is something a sprite does.
     Who is on stage: people who live in this district are already standing there; everyone else walks in (or steps out
     from Vee, if they're in the party) and walks off again when the scene ends. Voices on the radio or a kiosk stay off stage. */
  var SG = window.AfterliftStage, stageCtx = null, curStage = null;
  var TITLES = /^(Dr\.|Sister|Auditor|Marshal|Dean|Captain|Warden|Nurse|Ms\.|Mr\.|The)\s+/;
  var LOOKS = null;   // name → how to draw them, from everyone who lives somewhere in the city
  function looks() {
    if (LOOKS) return LOOKS; LOOKS = {};
    Object.keys(WD.areas).forEach(function (a) { (WD.areas[a].npcs || []).forEach(function (n) {
      var nm = SG.canon(String(n.name || '').replace(/\s*\(.*\)$/, '').replace(TITLES, '')); if (!nm || LOOKS[nm]) return;
      LOOKS[nm] = { area: a, id: n.id, hero: n.hero, p: n.p, look: n.look, h: n.h };
    }); });
    return LOOKS;
  }
  var COMP_OF = { Key: 'kes', Odessa: 'odessa', Piper: 'piper', Moth: 'moth', Rook: 'rook', Sable: 'sable', Juni: 'juni', Void: 'ves' };
  var HERO_OF = { Corvin: 'corvin', Pell: 'pell', Dray: 'dray', Null: 'null', Lux: 'lux', Gauge: 'gauge', Morrow: 'morrow', Halcyon: 'halcyon', Hale: 'hale', Ostrava: 'ostrava', Ack: 'acknak', Nak: 'acknak' };
  var GENERIC = {
    f: { hair: 'long', body: 'dress', skin: '#a87858', top: '#8a8a94' }, m: { hair: 'short', body: 'coat', skin: '#8a5a3c', top: '#5a5a62' },
    kid: { hair: 'puffs', body: 'dress', skin: '#6b3f26', top: '#9a9aa6' }
  };
  var KIDS = { Lio: 1, Arlo: 1, Teo: 1, Juni: 0 };
  var MACHINE = /^(\?(drone|robot|machine|thing|voice)|Sorter|Watchdog|Reclaimer|LARK-1|PID 1|Sector Seven|Fan 3|End of Life|Keeper)$/;
  function slug(id) { return String(id).toLowerCase().replace(/[^a-z0-9]+/g, '_'); }
  function remoteFor(G, who, beat) {
    if (beat && beat.remote) return true;
    var area = G.area(), n = S(G).chap || 0;
    if (who === 'Wren') return area !== 'plaza';
    if (who === 'Corvin') return n < 9 && ['upstream', 'successor', 'console'].indexOf(area) < 0;
    if (who === 'Mara') return !/^(c7-cold|end05|end17|end20)/.test(beat && beat.page || '');
    return false;
  }
  // the scene's cast: who is standing where, and the steps that put them there
  var hushOn = false;
  WD.hush = function () { return hushOn; };
  function Stage(G, blocked) { this.G = G; this.on = {}; this.spawned = []; this.slot = 0; this.homes = []; this.hid = []; this.cast = {}; this.blocked = !!blocked; }
  Stage.prototype.idOf = function (who) {
    var L = looks()[who], A = WD.areas[this.G.area()], res = L && L.area === this.G.area() && (A.npcs || []).filter(function (n) { return n.id === L.id && (!n.hide || n.__aflHid); })[0];
    if (res && !(COMP_OF[who] && this.G.inParty(COMP_OF[who]))) return { id: L.id, resident: true };
    return { id: 'bk_' + slug(who), resident: false };
  };
  // everyone standing about who isn't in this scene steps out of it (and comes back when it ends)
  Stage.prototype.hush = function () {
    var self = this;
    return { hushStep: 1, fn: function (G2) {
      hushOn = true;
      // cast who live here stay only if they are already beside Vee (the one he just walked up to); the rest come on when the script brings them
      var keep = {}, v = G2.where('vee'); Object.keys(self.cast).forEach(function (w) { var L = looks()[w]; if (L && L.area === G2.area()) { var p = G2.where(L.id); if (p && v && Math.abs(p[0] - v[0]) + Math.abs(p[1] - v[1]) <= 3) keep[L.id] = 1; } });
      (WD.areas[G2.area()].npcs || []).forEach(function (n) { if (keep[n.id]) { n.__cast = 1; self.hid.push(n); } else if (!n.hide && !n.scene) { n.hide = 1; n.__aflHid = 1; self.hid.push(n); } });
    } };
  };
  function unhide(G2, id) { (WD.areas[G2.area()].npcs || []).forEach(function (n) { if (n.id === id) { n.__cast = 1; n.hide = 0; n.__aflHid = 0; } }); }
  Stage.prototype.has = function (who) { return who === 'Vee' || !!this.on[who]; };
  // where people stand: always one clear tile from Vee and from each other, and never below him (the text box is there)
  var SLOTS = [[2, 0], [-2, 0], [0, -2], [2, -2], [-2, -2], [4, 0], [-4, 0], [4, -2], [-4, -2], [0, -4]];
  Stage.prototype.spec = function (who, show) {
    var o = this.idOf(who), spec = { actor: o.id.replace(/^sc_/, ''), name: show || who, dir: 'down' }, comp = COMP_OF[who], L = looks()[who.replace(/^\?/, '')];
    if (comp) spec.hero = comp; else if (HERO_OF[who]) spec.hero = HERO_OF[who];
    else if (L && (L.hero || L.p)) { if (L.hero) spec.hero = L.hero; if (L.p) spec.p = L.p; spec.look = L.look; }
    else if (MACHINE.test(who)) { spec.look = 'drone'; }
    else { var g = SG.cast[who] || (/^\?(woman|girl|lady|old woman|stallholder)/.test(who) ? 'f' : 'm'); spec.p = KIDS[who] || /^\?(girl|boy|kid|child)/.test(who) ? GENERIC.kid : GENERIC[g === 'f' ? 'f' : 'm']; spec.look = KIDS[who] ? 'kid' : 'echo'; }
    if (who === 'Wren') spec.look = 'holo';
    return spec;
  };
  Stage.prototype.enter = function (who, show, walkIn) {
    if (!who || who === 'Vee' || this.on[who]) return [];
    var o = this.idOf(who), steps = [], self = this;
    if (o.resident) {   // they come over to talk (from just off screen, if their post is far away), and go back to it afterwards
      this.on[who] = o.id; var rid = o.id;
      var bring = { fn: function (G2) { unhide(G2, rid); var w = G2.where(rid), v = G2.where('vee'); if (!w || !v) return; if (!self.homes.some(function (h) { return h[0] === rid; })) self.homes.push([rid, w[0], w[1]]); if (!self.blocked && Math.abs(w[0] - v[0]) + Math.abs(w[1] - v[1]) > 7) G2.place(rid, w[0] < v[0] ? -5 : 5, -1); } };
      return this.blocked ? [bring, { face: 'vee', who: rid, wait: 60 }] : [bring, { walk: o.id, toVee: 1, face: 'vee' }];
    }
    var spec = this.spec(who, show), sl = SLOTS[this.slot++ % SLOTS.length], comp = COMP_OF[who], inParty = comp && this.G.inParty(comp);
    if (walkIn && !inParty && !this.blocked) { spec.at = [sl[0] ? sl[0] * 3 : 6, sl[1] - 1]; steps.push(spec); steps.push({ walk: spec.actor, to: sl, rel: 1, face: 'vee' }); }
    else { spec.at = sl; spec.wait = 160; steps.push(spec); }
    this.on[who] = 'sc_' + spec.actor; this.spawned.push({ who: who, id: spec.actor, party: inParty });
    return steps;
  };
  // the script's own blocking: put someone at a tile (absolute, or relative to Vee) facing a way
  Stage.prototype.enterAt = function (who, pos, abs, dir) {
    if (who === 'Vee') return [{ fn: function (G2) { var v = G2.where('vee'); G2.placeVee(abs ? pos[0] : v[0] + pos[0], abs ? pos[1] : v[1] + pos[1], dir); } }];
    var o = this.idOf(who), self = this;
    if (o.resident) {
      this.on[who] = o.id; var rid = o.id;
      return [{ fn: function (G2) { unhide(G2, rid); var w = G2.where(rid); if (w && !self.homes.some(function (h) { return h[0] === rid; })) self.homes.push([rid, w[0], w[1]]); G2.place(rid, pos[0], pos[1], abs); } }].concat(dir ? [{ face: dir, who: rid, wait: 30 }] : []);
    }
    if (this.on[who]) { var ref = this.ref(who); return [{ fn: function (G2) { G2.place(ref, pos[0], pos[1], abs); } }].concat(dir ? [{ face: dir, who: ref, wait: 30 }] : []); }
    var spec = this.spec(who); if (abs) spec.abs = pos; else spec.at = pos; spec.dir = dir || 'down'; spec.wait = 60;
    var comp = COMP_OF[who]; this.on[who] = 'sc_' + spec.actor; this.spawned.push({ who: who, id: spec.actor, party: comp && this.G.inParty(comp) });
    return [spec];
  };
  Stage.prototype.offstage = function () {   // before a fight: the cast steps out; they come back as they speak again
    var out = this.spawned.map(function (sp) { return { vanish: sp.id }; }); this.spawned.forEach(function (sp) { delete this.on[sp.who]; }, this); this.spawned = []; return out;
  };
  Stage.prototype.ref = function (who) { var r = this.on[who]; return r ? r.replace(/^sc_/, '') : null; };
  Stage.prototype.exitAll = function () {
    var out = [], self = this, leaving = 0;
    this.spawned.forEach(function (sp) {
      if (sp.party) { out.push({ walk: sp.id, toVee: 1, gap: 0 }); out.push({ vanish: sp.id }); }   // back into the party
      else if (leaving++ < 2) out.push({ leave: sp.id }); else out.push({ vanish: sp.id });
    });
    var homes = this.homes, hid = this.hid; this.homes = []; this.hid = [];
    homes.forEach(function (h) { out.push({ fn: function (G2) { var w = G2.where(h[0]), v = G2.where('vee'); G2.pose(h[0], null); if (w && v && Math.abs(h[1] - v[0]) > 9) G2.place(h[0], h[1], h[2], true); } }, { walk: h[0], to: [h[1], h[2]] }); });
    out.push({ fn: function (G2) {
      homes.forEach(function (h) { G2.place(h[0], h[1], h[2], true); G2.pose(h[0], null); });
      hid.forEach(function (n) { n.__cast = 0; if (n.__aflHid) { n.hide = 0; n.__aflHid = 0; } });
      (WD.areas[G2.area()].npcs || []).forEach(function (n) { if (n.basePose) n.pose = n.basePose; });
      G2.pose('vee', null); hushOn = false; if (WD.director) WD.director.unblock();
    } });
    this.on = {}; this.spawned = []; return out;
  };
  function emote(who, kind, hop) { return { fn: function () { if (WD.director && WD.director.emote) WD.director.emote(who, kind, hop); } }; }
  // one beat of the play → scene steps
  function beatSteps(G, stg, b, pid) {
    var out = [], who = b.say || b.who, show = b.show;
    function ensure(walkIn) { if (!who || who === 'Vee' || (b.act && /^\?(someone|everyone)/.test(who)) || stg.has(who) || remoteFor(G, who, { remote: b.remote, page: pid })) return; out.push.apply(out, stg.enter(who, show, walkIn)); }
    var ref = function () { return who === 'Vee' ? 'vee' : stg.ref(who); };
    if (b.say != null) {
      ensure(false); var r = ref(), lines = ST.boxes(b.text).map(ST.md);
      if (r && r !== 'vee') { out.push({ face: 'vee', who: r, wait: 60 }); out.push({ face: r, who: 'vee', wait: 60 }); }
      else if (who === 'Vee') { var partner = Object.keys(stg.on)[0]; if (partner) { var pr = stg.ref(partner); out.push({ face: 'vee', who: pr, wait: 40 }); out.push({ face: pr, who: 'vee', wait: 40 }); } }
      out.push({ say: [show || '', lines] });
      return out;
    }
    if (b.act) {
      var a = b.act;
      if (a === 'leave') { var lr = ref(); if (lr && lr !== 'vee' && !stg.blocked) { out.push({ leave: lr }); delete stg.on[who]; stg.spawned = stg.spawned.filter(function (s2) { return s2.who !== who; }); } return out; }
      ensure(a === 'enter');
      var rr = ref(); if (!rr) return out;   // off stage (a voice): nothing to act
      if (!stg.blocked && a === 'enter' && rr !== 'vee' && stg.on[who] && out.length === 0) out.push({ walk: rr, toVee: 1 });
      if (!stg.blocked && a === 'approach' && rr !== 'vee') out.push({ walk: rr, toVee: 1 });
      if (a === 'face') out.push({ face: b.arg === 'vee' ? (rr === 'vee' ? (stg.ref(Object.keys(stg.on)[0]) || 'down') : 'vee') : b.arg === 'away' ? 'up' : b.arg, who: rr, wait: 260 });
      if (a === 'nod') out.push({ face: 'down', who: rr, wait: 200 }, { face: rr === 'vee' ? 'down' : 'vee', who: rr, wait: 160 }, { face: 'down', who: rr, wait: 160 }, { face: rr === 'vee' ? 'down' : 'vee', who: rr, wait: 200 });
      if (a === 'headshake') out.push({ face: 'left', who: rr, wait: 140 }, { face: 'right', who: rr, wait: 140 }, { face: 'left', who: rr, wait: 140 }, { face: rr === 'vee' ? 'down' : 'vee', who: rr, wait: 200 });
      if (a === 'sit') out.push({ face: 'down', who: rr, wait: 300 });
      var EM = { laugh: ['note', 1], surprise: ['!', 1], angry: ['anger', 0], sad: ['tear', 0], think: ['?', 0], sigh: ['...', 0], grey: ['grey', 0] };
      if (EM[a]) { out.push(emote(rr, EM[a][0], EM[a][1])); out.push({ wait: 650 }); }
      if (a === 'grey' && WD.director) out.push({ fn: function () { WD.director.state.grey = { t0: performance.now() }; } });
      if (a === 'beat' || a === 'enter' || a === 'approach') out.push({ wait: 220 });
      return out;
    }
    if (b.nar) { out.push({ say: ['', ST.boxes(b.nar).map(ST.md)] }); return out; }
    if (b.letter) { out.push({ say: [/^\s*To whoever|Mara|Love|M\./.test(b.letter) ? 'Letter' : '', ST.boxes(b.letter).map(function (l) { return '<em>' + ST.md(l) + '</em>'; })] }); return out; }
    if (b.term) { var R2 = ST.render([['$', b.term]]); R2.forEach(function (r2) { out.push({ say: ['', r2.lines] }); }); return out; }
    if (b.br) { out.push.apply(out, stg.exitAll()); out.push({ fn: function (G2, next) { if (WD.director && WD.director.card) { WD.director.card('', 250, next); return 'async'; } next(); return 'async'; } }); return out; }
    return out;
  }
  function sceneSteps(G, pid, seg, items, last) {
    var fights = FIGHT.filter(function (f) { return f[0] === pid && (!f[3] || ST.test(f[3], S(G))); });
    // the closing card and the epilogue after it are the ending's, not the stage's
    var ci = -1; items.forEach(function (it, i) { if (ci < 0 && it[0] === '>') ci = i; });
    var card = null, epi = [], pre = items;
    if (ci >= 0) { card = items[ci][1]; pre = items.slice(0, ci); epi = ST.render(items.slice(ci + 1).filter(function (it) { return it[0] !== 'br'; })).filter(function (r) { return r.lines; }); }
    if (!stageCtx) stageCtx = SG.newCtx();
    var blk = !!(WD.director && WD.director.hasBlocking && WD.director.hasBlocking(pid));
    if (!curStage) curStage = new Stage(G, blk); else if (blk) curStage.blocked = true;
    var beats = SG.stage(pre, stageCtx, pid), stg = curStage, steps = [], done = {};
    beats.forEach(function (b) { var w = b.say || b.who; if (w && w !== 'Vee' && !b.remote) stg.cast[w] = 1; });
    if (!stg.hushed) { stg.hushed = true; steps.push(stg.hush()); }
    WD.bookStage = function () { return stg; };
    beats.forEach(function (b) {
      var src = pre[b.src];
      fights.forEach(function (f, fi) { if (!done[fi] && src && src[0] === 'p' && src[1].indexOf(f[1]) === 0) { done[fi] = 1; steps.push.apply(steps, stg.offstage()); steps.push({ boss: f[2] }); } });
      steps.push.apply(steps, beatSteps(G, stg, b, pid));
    });
    fights.forEach(function (f, fi) { if (!done[fi] && pre.some(function (it) { return it[0] === 'p' && it[1].indexOf(f[1]) === 0; })) steps.push({ boss: f[2] }); });
    if (WD.director) steps = WD.director.dress(G, pid, seg, steps, last) || steps;
    return { steps: steps, card: card, epi: epi };
  }

  function play(G, pid, seg) {
    if (playing && (inCard || busy() || Date.now() - playT < 2000)) return;
    var St = S(G), page = P[pid]; if (!page) return;
    seg = seg || 0;
    if (!seg) { ST.apply(St, page.a); if (!St.seen[pid] && WD.director && WD.director.chapterCard) { /* chapter cards are handled below */ } }
    var segs = ST.segments(ST.resolve(pid, St)), stop = segs.length;
    for (var k = seg + 1; k < segs.length; k++) if (trigOf(pid, k)) { stop = k; break; }
    var items = []; for (var j = seg; j < stop; j++) { if (j > seg) items.push(['br']); items = items.concat(segs[j]); }
    if (trigOf(pid, seg)) { stageCtx = null; curStage = null; }   // a new place: a new conversation, a new cast
    var lastScene = stop === segs.length, built = sceneSteps(G, pid, seg, items, lastScene), steps = built.steps;
    var picked = null, opts = lastScene ? ST.choices(pid, St, St.seen) : [];
    var multi = opts.length > 1 || (opts.length === 1 && opts[0][2].length);
    if (multi) {
      var lastSay = null; for (var q = steps.length - 1; q >= 0; q--) if (steps[q].say) { lastSay = q; break; }
      var who = '', prompt = ['…'];
      if (lastSay != null) { who = steps[lastSay].say[0]; prompt = steps[lastSay].say[1]; steps.splice(lastSay, 1); }
      var chooseStep; steps.push(chooseStep = { choose: [who, prompt, opts.map(function (c) { return { label: c[0], fn: function () { picked = c; } }; })] });
    }

    St.next = pid; St.seg = seg;
    playing = true; playT = Date.now();
    var chap = !seg && !St.seen[pid] ? ST.chapterOf(pid) : null, prevChap = St.chap == null ? -1 : St.chap;
    var start = function () {
      if (busy()) return setTimeout(start, 150);   // never start over another scene: they would share one cursor
      if (S(G).next !== pid || (S(G).seg || 0) !== seg) { playing = false; return; }   // the story moved on while we waited (a skip, a load)
      if (window.__aflDbg) console.log('book: start', pid, seg, steps.length, performance.now());
      G.scene(steps, function sceneDone() {
        if (window.__aflDbg) console.log('book: done', pid, seg, performance.now());
        // the choice must be made: if the scene somehow ran past it, ask it again on its own
        if (multi && !picked && chooseStep && !sceneDone.asked) { sceneDone.asked = 1; return whenFree(function () { G.scene([chooseStep], sceneDone); }); }
        playing = false;
        var hookKey = seg ? pid + '#' + seg : pid, rec = [];
        for (var h = seg; h < stop; h++) { var hk = h ? pid + '#' + h : pid; if (AFTER[hk]) { var r = AFTER[hk](G); if (typeof r === 'string') rec.push(r); } }
        St.seen[seg ? hookKey : pid] = 1; if (!seg) St.seen[pid] = 1;
        if (lastScene && ARC_DONE[pid]) G.f['arc_' + ARC_DONE[pid]] = 1;
        if (!lastScene) { St.next = pid; St.seg = stop; wrapUp(G, function () { afterHooks(G, rec, function () { maybeAuto(G); }); }); return; }
        // the page is done
        var nextId = null;
        if (multi) { if (picked) { ST.apply(St, picked[2]); nextId = ST.target(picked[1], St); } else if (window.console) console.warn('book: scene ended without a choice on', pid); }
        else if (opts.length) nextId = ST.target(opts[0][1], St);
        if (built.card != null || (opts.length && opts[0][1] === 'RESTART')) { St.next = null; afterHooks(G, rec, function () { finish(G, pid, built); }); return; }
        St.next = nextId; St.seg = 0;
        if (nextId && AFTER[nextId + '!']) AFTER[nextId + '!'](G);
        wrapUp(G, function () { afterHooks(G, rec, function () { maybeAuto(G); }); });
      });
    };
    if (chap != null && chap !== prevChap && chap <= 12) { St.chap = chap; if (WD.bookChapterCard) { inCard = true; return WD.bookChapterCard(G, chap, function () { inCard = false; playT = Date.now(); start(); }); } }
    start();
  }
  // the cast walks off once nothing more follows straight on
  function wrapUp(G, cb) {
    var St = S(G), cont = St.next && !trigOf(St.next, St.seg);
    if (cont || !curStage) return cb();
    var ex = curStage.exitAll(); curStage = null;
    if (!ex.length) return cb();
    whenFree(function () { G.scene(ex, cb); });
  }
  function afterHooks(G, rec, cb) {
    if (!rec.length) return cb();
    var id = rec.shift(); G.recruit(id); whenFree(function () { afterHooks(G, rec, cb); });
  }
  // play on if the next scene has no place of its own
  function maybeAuto(G) {
    var St = S(G); if (!St.next) return;
    if (!trigOf(St.next, St.seg)) return whenFree(function () { play(G, St.next, St.seg); });
    check(G);   // maybe Vee is already standing where it waits
  }
  function finish(G, pid, built) {   // an ending: closing card, epilogue cards, the end
    var St = S(G), endNum = (P[pid].part.match(/Ending (\d+)/) || [])[1], replay = WD.endingsSeen().length > 0;
    try { var seenE = JSON.parse(localStorage.getItem('afterlift-endings') || '[]'); if (endNum && seenE.indexOf(+endNum) < 0) { seenE.push(+endNum); localStorage.setItem('afterlift-endings', JSON.stringify(seenE)); } } catch (e) {}
    if (St.v.loop === '1' || (P[pid].a || []).some(function (s) { return s[0] === 'loop'; })) { try { localStorage.setItem('afterlift-loop', '1'); } catch (e) {} }
    var epi = built.epi.map(function (r) { return r.lines.join(' '); }), card = built.card;
    if (WD.director && WD.director.ending) return WD.director.ending(G, pid, card, epi, function () { G.theEnd(card ? [ST.tpl(card, St)] : []); }, { replay: replay });
    G.theEnd([card && ST.tpl(card, St)].concat(epi.slice(0, 5)).filter(Boolean));
  }

  /* ---------- is Vee where the next scene waits? ---------- */
  function due(G, how) {   // how: {npc} | {door} | {spot} | {step:[x,y]}
    var St = S(G); if (!St.next || busy() || inCard || (playing && Date.now() - playT < 2000) || G.f.theEnd) return false;
    var t = trigOf(St.next, St.seg); if (!t) return false;
    if (!areaMatch(t, G)) return false;
    if (t.lv && G.save.lvl < t.lv) return false;
    if (t.need && !t.need(G)) return false;
    if (t.npc) return how.npc === t.npc;
    if (t.door) return how.door === t.door && (!t.sign || how.sign === t.sign);
    if (t.spot) return how.spot === t.spot;
    if (t.wagon) return !!how.wagon;
    if (t.at) return !!(how.step && Math.abs(how.step[0] - t.at[0]) + Math.abs(how.step[1] - t.at[1]) <= (t.at[2] || 2));
    if (t.zone) return !!(how.step && t.zone(how.step[0], how.step[1]));
    return !!how.step || !!how.load;
  }
  function check(G, how) { how = how || { step: G.pos() }; if (due(G, how)) { var St = S(G); play(G, St.next, St.seg); return true; } return false; }
  // check again once the screen is free (after the title, the descent, a box): never just once and give up
  function kick(G, how) { var n = 0; (function t() { if (busy() && n++ < 400) return setTimeout(t, 250); check(G, how || { load: 1, step: G.pos() }); })(); }
  WD.bookCheck = function (G) { kick(G); return true; };
  WD.bookPlay = function (G, pid, seg) { play(G, pid, seg || 0); };

  // the district hooks: walking about, talking, doors, spots
  Object.keys(WD.areas).forEach(function (id) {
    var prev = WD.steps[id];
    WD.steps[id] = function (G, x, y) { if (check(G, { step: [x, y] })) return; if (prev && !STORY_STEPS[id]) return prev(G, x, y); };
  });
  var STORY_STEPS = { patchwork: 1, deep: 1, tether: 1, upstream: 1, stacks: 1, firmware: 1 };   // their old scenes are now the book's; the walking-about side of them is kept below
  ['patchwork', 'deep', 'tether', 'upstream', 'plaza', 'stacks', 'firmware', 'terminal', 'anchor', 'successor', 'rack', 'console'].forEach(function (id) { if (!WD.steps[id]) WD.steps[id] = function (G, x, y) { check(G, { step: [x, y] }); }; });
  WD.onLoad = function (G) { kick(G); };

  // who the book owns: their old story lines are replaced; once their part is played they say something from the book's world
  var IDLE = {
    wren: function (G) { var v = V(G), St = S(G); if (G.f.lastweek) return ['The calendar has one week in it. Go and see your people.']; if (St.seen['c10-wren']) return ['Her mum’s birthday is the fourteenth. I moved it again. Habit.']; if (St.seen['c7-wren']) return v.maraChoice === 'take' ? ['You’re still standing like her. I’m getting used to it.'] : ['I like who you are. I said so. I meant it.']; if (St.seen['c3-act-end']) return ['People keep turning up at the fountain. I’ve started saying good morning.']; return ['If you get hurt, the Spire still mends people. It’s one of the few things that does.']; },
    lio: function (G) { var v = V(G); return v.lioTold === 'comfort' ? ['You can sit there. That’s the staying side. Mama will see the windows from up there.'] : ['You can sit there. That’s the staying side. I’ll keep saving the other one anyway.']; },
    okoye: function (G) { return V(G).ledgerSelf === 'no' ? ['Still writing “maintenance” next to your favors. Still not a name.'] : ['Both names on everything. Nobody only ever gives.']; },
    kade: function () { return ['Listen. Hear that? It used to hum.']; },
    ash: function () { return ['Clean. Clean enough. Mind the east road.']; },
    cartographer: function () { return ['Stay on the lines. Nothing is very patient.']; },
    pid1: function () { return ['I start things. That’s all I’m for.']; }
  };
  var HOLD = {   // companions before their page: they're busy with their own lives
    kes: ['Can’t talk. Running. Ask me later.'], moth: ['Hold the light still. No. Still.'], odessa: ['Clinic’s open in the morning. Come back then.'],
    piper: ['…and that was the weather. Which is the same weather. Back after this.'], rook: ['Gate’s closed. Orders.'], juni: ['Shh. I’m counting.'],
    sable: ['Ticket queue is closed. Take a number.'], bram: ['Not now, friend. Ledger’s a mess.'], arloup: ['…'], sena: ['…'], vale: ['Not today.'], clerk: ['Please take a number.'],
    smart: ['Reallocating. Please wait.'], fan: ['Whirr.']
  };
  var BOOK_NPC = { wren: 1, lio: 1, okoye: 1, bram: 1, kes: 1, moth: 1, kade: 1, odessa: 1, piper: 1, crew_pell: 1, ash: 1, rook: 1, cartographer: 1, crew_null: 1, crew_lux: 1, juni: 1, sable: 1, ines: 0, crew_gauge: 1, crew_morrow: 1, crew_dray: 1, crew_acknak: 1, arloup: 1, sena: 1, vale: 1, crew_halcyon: 1, pid1: 0, smart: 1, fan: 1, crew_root: 1, clerk: 1 };
  Object.keys(WD.talk).concat(Object.keys(BOOK_NPC)).forEach(function (id) {
    var prev = WD.talk[id];
    WD.talk[id] = function (G) {
      if (check(G, { npc: id })) return;
      var t = trigOf(S(G).next || '', S(G).seg), name = (WD.areaNpc && WD.areaNpc(id)) || '';
      if (IDLE[id] && (BOOK_NPC[id] || id === 'pid1')) return G.say(name, IDLE[id](G));
      if (!BOOK_NPC[id]) return prev ? prev(G) : null;
      if (t && t.npc === id && t.lv && G.save.lvl < t.lv) return G.say('', ['Not yet. (Vee needs to be level ' + t.lv + ' for this.)']);
      // once every page that waits on them has been played, they go back to their old lines (which follow the flags the book has set)
      var mine = Object.keys(TRIG).filter(function (k) { return TRIG[k].npc === id; }), St2 = S(G);
      if (mine.length && mine.every(function (k) { return St2.seen[k]; }) && prev) return prev(G);
      if (/^crew_/.test(id)) return G.say('', ['The knight doesn’t look at you. Not yet.']);
      if (HOLD[id]) return G.say(name, HOLD[id]);
      return prev ? prev(G) : null;
    };
  });
  // doors and spots the book uses
  // the doors the book walks through: before their page they stay shut; after it, they work as they always did
  WD.doorLocks = WD.doorLocks || {};   // door → the page that opens it (the buildings ask, so they stay shut until then)
  function wrapDoor(key, kind, page, shut, sign) {
    var prev = WD.doors[key];
    WD.doorLocks[key + (sign ? ':' + sign : '')] = page;
    WD.doors[key] = function (G, b) {
      if (sign && !(b && b.sign === sign)) return prev ? prev(G, b) : null;
      if (check(G, { door: kind, sign: b && b.sign })) return;
      var St = S(G), t = trigOf(St.next || '', St.seg);
      if (t && t.door === kind && areaOf(t, G) === G.area() && t.lv && G.save.lvl < t.lv) return G.say('', ['Not yet. (Vee needs to be level ' + t.lv + '.)']);
      if (page && !St.seen[page]) return G.say('', shut);
      return prev ? prev(G, b) : null;
    };
  }
  WD.bookDoorWaiting = function (G, area, b) { var St = S(G); if (!St.next || !b) return false; var t = trigOf(St.next, St.seg); return !!(t && t.door === b.kind && (!t.sign || t.sign === b.sign) && areaOf(t, G) === area); };
  WD.bookSeen = function (G, page) { return !!S(G).seen[page]; };
  wrapDoor('undercroft:core', 'core', 'c2-core', ['Sealed. Kade has the override.']);
  wrapDoor('cold:vault', 'vault', 'c7-cold', ['A vault door with a name stencilled on it: M. QUELL. It doesn’t open. Not yet.'], 'M QUELL');
  wrapDoor('upstream:hall', 'hall', 'c9-annex', ['The Annex. A sign: APPOINTMENTS BY VOUCHER ONLY.']);
  wrapDoor('successor:core', 'core', 'c10-sorter', ['The core hums behind the door. It isn’t ready for Vee.']);
  wrapDoor('rack:pump', 'pump', 'c11-eol', ['The power unit. Too loud to think near. Later.']);
  wrapDoor('console:control', 'control', 'c11-console', ['The control room. The wipe’s countdown glows under the door.']);
  wrapDoor('anchor:gate', 'gate', 'c8-anchor', ['GUARDED BY ORDER OF THE BOARD.']);
  wrapDoor('firmware:daemon', 'daemon', 'c11-firmware', ['The daemon’s room hums. Nothing in here wants Vee yet.']);
  var spot0 = WD.spots['terminal:14,12'];
  WD.spots['terminal:14,12'] = function (G) { if (check(G, { spot: '14,12' })) return; if (G.f.ending) return G.say('Console', [G.f.ending === 'cut' ? 'TETHER: SEVERED.' : 'TETHER: REVERSED. Inbound transfer: 2,000,000 records.']); return G.say('', ['The tether console is dark. Something stands between Vee and it.']); };
  // the landmark doors the book walks through on its own
  var ledgerDoor = WD.doors['commons:ledger'];
  WD.doors['commons:ledger'] = function (G, b) { if (!lit(G, 'ledger')) return G.say('The Ledger Hall', ['The doors are sealed with a verifier’s lock. Okoye has the stamp.']); return ledgerDoor ? ledgerDoor(G, b) : null; };
  var keepDoor = WD.doors['bastion:keep'];
  WD.doors['bastion:keep'] = function (G, b) { if (!lit(G, 'keep')) return G.say('The Keep', ['The keep doesn’t open for unaudited processes. Talk to Ash.']); return keepDoor ? keepDoor(G, b) : null; };
  var wagon0 = WD.wagon;
  WD.wagon = function (G) { if (check(G, { wagon: 1 })) return; if (lit(G, 'wagon')) return wagon0 ? wagon0(G) : null; return G.say('The Traveling Archive', ['The wagon is shut. A lantern hangs from its back step, swinging as if someone just left.']); };
  // the knight who isn't in the book: root is a password now, not a knight
  ['rack'].forEach(function (id) { (WD.areas[id].npcs || []).forEach(function (n) { if (n.id === 'crew_root') n.hide = 1; }); });

  // Lio waits on the bench in the Plaza, where the book has her
  (function () {
    var cm = WD.areas.commons.npcs || [], lio = cm.filter(function (n) { return n.id === 'lio'; })[0];
    if (lio) { cm.splice(cm.indexOf(lio), 1); var L2 = JSON.parse(JSON.stringify(lio)); L2.x = 11; L2.y = 14; L2.dir = 'down'; L2.pose = 'sit'; L2.basePose = 'sit'; (WD.areas.plaza.npcs = WD.areas.plaza.npcs || []).push(L2); }
  })();
  WD.areaNpc = function (id) { var nm = ''; Object.keys(WD.areas).forEach(function (a) { (WD.areas[a].npcs || []).forEach(function (n) { if (n.id === id) nm = n.name; }); }); return nm; };

  /* the Sprawl's locked districts open as the book reaches them (the old locks still open them too) */
  var lock0 = WD.siteLock;
  WD.siteLock = function (G, id) {
    var St = S(G), n = St.chap == null ? 0 : St.chap, t = St.next && trigOf(St.next, St.seg);
    if (t && areaOf(t, G) === id) return null;
    for (var i = 0; i < MISSIONS.length; i++) { var m = MISSIONS[i]; if (m.ch <= n && areaOf(m.t, G) === id && (missionDone(G, m) || m.ch < n)) return null; }
    return lock0 ? lock0(G, id) : null;
  };

  /* ---------- objective, chapters and the journal ---------- */
  var CHAPTERS = [['Prologue', 'Still Running', 'Is anyone still here?'], ['Chapter One', 'Small Repairs', 'What does it take to turn a light back on?'], ['Chapter Two', 'Lights Back On', 'Who is switching the city off?'],
    ['Chapter Three', 'The Quiet', 'What is waiting at the end of the line?'], ['Chapter Four', 'Your Face', 'Who is the man with Vee’s face?'], ['Chapter Five', 'Blank Pages', 'What do you owe the empty houses?'],
    ['Chapter Six', 'The Ten', 'What do the knights actually want?'], ['Chapter Seven', 'What the Deep Remembers', 'Who was Vee before?'], ['Chapter Eight', 'The Way Up', 'Who do you take with you?'],
    ['Chapter Nine', 'Upstream', 'What did the people who left actually get?'], ['Chapter Ten', 'Two Lists', 'Who gets saved?'], ['Chapter Eleven', 'End of Life', 'How should a city end?'], ['Chapter Twelve', 'The Last Week', 'Who will you spend it with?']];
  WD.bookChapters = CHAPTERS;
  WD.bookChapterCard = function (G, n, cb) { var c = CHAPTERS[n]; if (!c) return cb(); G.chapter(c[0], c[1], c[2], cb); };
  var SO = ['Vee woke on a bench in the Plaza with a maintenance badge and no memory of the last year. Wren, the hologram at the fountain, told him most of the city left on the Lift.',
    'The Ledger Hall woke after Vee helped the Commons: Okoye, Bram, Key on the rooftops, and Lio on her bench, saving the seat beside her for her mother.',
    'Three landmarks came back: the music wagon, the Undercroft Core and the clinic in Halflight. Moth, Odessa and Piper walked with Vee now. The white knights were checking names.',
    'Corvin Vane spoke from every kiosk. Past the Bastion and the Quiet, the Reclaimer guarded the Lift Terminal, and the tether console waited for Vee’s answer.',
    'Someone with Vee’s face was switching off empty houses. The knights kept coming, and the city kept counting.',
    'Piper’s radio, the Stacks and Sable, the man stealing memories at the Margin, LARK-1, and letters nobody would answer. The houses had to be answered for.',
    'The ten knights wanted to talk in Cold Storage. Seed vaults, Dean Morrow in the Deep, and Sable’s own page.',
    'In the Deep, Vee found out who he was before: Mara. Then he had to decide what to do with that.',
    'Act Three. The Watchdog at the Anchor, three companions chosen, and the climb up the tether.',
    'Upstream: rain, placeholder gardens, three vouches, and Corvin in the Annex.',
    'The Successor’s two lists, Wren told the truth, and PID 1 waiting at the bottom of Ring 0.',
    'Firmware, Void, the Rack, End of Life, and the Console: the wipe, and what Vee typed to it.',
    'The city has a week. Who do you spend it with?'];
  function curChap(G) { var St = S(G); return St.chap == null ? 0 : St.chap; }
  WD.chapterNow = function (G) {
    var n = curChap(G), c = CHAPTERS[n] || CHAPTERS[12], list = MISSIONS.filter(function (m) { return m.ch === n; });
    var all = []; for (var i = 0; i < n; i++) all.push({ num: CHAPTERS[i][0], title: CHAPTERS[i][1], so: SO[i] });
    return { n: n, num: c[0], title: c[1], q: c[2], done: list.filter(function (m) { return missionDone(G, m); }).length, total: list.length, all: all };
  };
  // every place the book waits, in book order, grouped by chapter: these are the chapter's missions
  var MISSIONS = [];
  ST.order.forEach(function (pid) {
    var n = ST.chapterOf(pid); if (n > 12) return;
    var segs = 1 + JSON.stringify(P[pid].b).split('["br"]').length - 1;
    for (var s = 0; s < segs; s++) { var t = trigOf(pid, s); if (t) MISSIONS.push({ id: s ? pid + '#' + s : pid, pid: pid, seg: s, ch: n, t: t }); }
  });
  WD.bookMissions = MISSIONS;
  function missionDone(G, m) { return !!S(G).seen[m.seg ? m.id : m.pid]; }
  WD.chapterMissions = function (G) {
    var n = curChap(G), list = MISSIONS.filter(function (m) { return m.ch === n; });
    return { n: n, list: list.map(function (m) { var t = m.t; return { id: m.id, text: goText(t, G) || P[m.pid].t, area: areaOf(t, G), done: missionDone(G, m), lv: t.lv || 1, tgt: t }; }) };
  };
  WD.objective = function (G) {
    var St = S(G);
    if (G.f.theEnd) return null;
    if (!St.next) return null;
    var t = trigOf(St.next, St.seg); if (!t) return { text: 'The story continues…', area: G.area() };
    var n = curChap(G), list = MISSIONS.filter(function (m) { return m.ch === n; }), done = list.filter(function (m) { return missionDone(G, m); }).length;
    var prog = list.length ? Math.min(list.length, done + 1) + ' of ' + list.length : '';
    if (t.lv && G.save.lvl < t.lv) return { text: 'Grow stronger: reach level ' + t.lv + '. Next: ' + goText(t, G), area: areaOf(t, G), prog: prog };
    var d = { area: areaOf(t, G), npc: t.npc, door: t.door, sign: t.sign, at: t.at ? [t.at[0], t.at[1]] : t.spot ? t.spot.split(',').map(Number) : null, zone: t.zone || null, wagon: t.wagon, text: goText(t, G) };
    return { text: goText(t, G), area: areaOf(t, G), prog: prog, detail: d, mission: St.next };
  };
  WD.objectiveDetail = function (G) { var o = WD.objective(G); return o && o.detail; };
  WD.storyWaiting = function (G) { var St = S(G), t = St.next && trigOf(St.next, St.seg); return !!(t && t.lv && G.save.lvl < t.lv); };
  var journal0 = WD.journal;
  WD.journal = function (G) {
    var St = S(G), v = St.v, out = [], side = []; try { side = journal0 ? journal0(G) : []; } catch (e) {}
    var pick = [['lioTold', 'Told Lio'], ['wrenPromise', 'Promise to Wren'], ['listChoice', 'The Reclaimer’s list'], ['ending', 'The tether'], ['housesChoice', 'The houses'], ['maraChoice', 'Mara’s memories'], ['climbers', 'Who climbed'], ['voidChoice', 'Void'], ['truthChoice', 'The last week']];
    pick.forEach(function (p) { if (v[p[0]]) out.push('<b>' + p[1] + ':</b> ' + String(v[p[0]]).replace(/</g, '&lt;')); });
    return out.concat(side);
  };

  /* playtesting: jump to the start of chapter n along the book's first choices, as if it had been played (fights won, people joined, lights lit) */
  WD.bookJump = function (G, n) {
    var St = S(G), pid = 'prologue', guard = 0, lv = 1;
    while (pid && P[pid] && ST.chapterOf(pid) < n && guard++ < 800) {
      ST.apply(St, P[pid].a); St.seen[pid] = 1;
      var segs = ST.segments(ST.resolve(pid, St));
      for (var k = 0; k < segs.length; k++) {
        var key = k ? pid + '#' + k : pid, t = TRIG[key]; if (t && t.lv) lv = Math.max(lv, t.lv); if (k) St.seen[key] = 1;
        if (AFTER[key]) { var real = G.recruit; G.recruit = function () {}; var r = AFTER[key](G); G.recruit = real;
          if (typeof r === 'string') { var sv = G.save; if (!sv.party.has[r]) { sv.party.has[r] = 1; sv.party.lv[r] = Math.max(1, lv - 1); sv.party.xp[r] = 0; sv.party.hp[r] = 9999; if ((sv.party.active || []).length < 3) sv.party.active.push(r); } } }
      }
      if (ARC_DONE[pid]) G.f['arc_' + ARC_DONE[pid]] = 1;
      FIGHT.forEach(function (f) { if (f[0] === pid) { G.save.bossDown = G.save.bossDown || {}; var B = WD.bosses[f[2]]; if (B) G.save.bossDown[B.name] = 1; } });
      var opts = ST.choices(pid, St, St.seen); if (!opts.length) break;
      var c = opts[0]; ST.apply(St, c[2]); pid = ST.target(c[1], St);
    }
    St.next = pid; St.seg = 0; St.chap = n - 1; G.save.lvl = Math.max(G.save.lvl, lv, (TRIG[pid] && TRIG[pid].lv) || 1);
    return pid;
  };

  // the Endings gallery (menu): endings already reached, read again from their first page
  WD.endingsSeen = function () { try { return JSON.parse(localStorage.getItem('afterlift-endings') || '[]').sort(function (a, b) { return a - b; }); } catch (e) { return []; } };
  WD.readEnding = function (G, n) {
    var pid = 'end' + (n < 10 ? '0' : '') + n, St = S(G), keep = JSON.stringify(St), keepEnd = G.f.theEnd;
    (function readPage(id) {
      var segs = ST.segments(ST.resolve(id, St)), items = [];
      segs.forEach(function (s, i) { if (i) items.push(['br']); items = items.concat(s); });
      var R = ST.render(items), steps = [];
      R.forEach(function (r) { if (r.card) steps.push({ say: ['', ['<b>' + ST.md(r.card) + '</b>']] }); else steps.push({ say: [r.who, r.lines] }); });
      var opts = ST.choices(id, St), nx = null;
      if (opts.length > 1) { var last = steps.pop(); steps.push({ choose: [last.say[0], last.say[1], opts.map(function (c) { return { label: c[0], fn: function () { ST.apply(St, c[2]); nx = c[1]; } }; })] }); }
      else if (opts.length === 1) nx = opts[0][1];
      G.scene(steps, function () { if (nx && nx !== 'RESTART' && P[nx]) return readPage(nx); G.f.bk = JSON.parse(keep); G.f.theEnd = keepEnd; });
    })(pid);
  };
})();
