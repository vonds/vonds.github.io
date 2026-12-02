/* Afterlift: the stager. Turns a page of the book (prose) into a play: who says each line, and what everyone does.
   - Every quoted line gets its speaker, FF4-style: the name in the box, the words alone (the "she says" is taken out).
     Speakers come from the attribution ("…," says Okoye), else the paragraph's subject (one speaker to a paragraph),
     else pronouns (the last he or she mentioned), else the back-and-forth of the conversation.
     Someone not yet named is "???" until the page names them.
   - Every sentence about what a character does becomes something their sprite does: walks in, walks off, turns to look,
     nods, shakes their head, laughs, startles, sighs, sits. Only what can't be acted (the place, the weather, what something means)
     stays as narration.
   No game here: window.AfterliftStage.stage(items, ctx) → beats. The game turns beats into scene steps (meridian-story.js). */
(function () {
  // who's who: display name, gender, and what to call them on screen
  var CAST = {
    Vee: 'm', Wren: 'f', Okoye: 'f', Lio: 'f', Kes: 'f', Bram: 'm', Tamsin: 'f', Odile: 'f', Moth: 'f', Kade: 'm', Odessa: 'f', Piper: 'f', Pell: 'm', Corvin: 'm',
    Ash: 'm', Rook: 'm', Teodor: 'm', Gus: 'm', Void: 'm', Marrow: 'm', Arlo: 'm', Nadia: 'f', Lux: 'f', Juni: 'f', Tally: 'm', Hale: 'm', Sable: 'f', Ines: 'f', Teo: 'm',
    Gauge: 'm', Osei: 'm', Marguerite: 'f', Ostrava: 'f', Orrin: 'm', Morrow: 'm', Tobin: 'm', Mara: 'f', Hester: 'f', Ansel: 'm', Ilse: 'f', Vale: 'm', Halcyon: 'f',
    Dray: 'm', Halden: 'm', Juno: 'f', Ack: 'm', Nak: 'm', Bette: 'f', Dez: 'm', Kemi: 'f', Jonah: 'm', Odalys: 'f', Bertrand: 'm', Ada: 'f', Amelie: 'f', Null: 'f',
    Sorter: 'n', Watchdog: 'n', Reclaimer: 'n', 'LARK-1': 'n', 'PID 1': 'n', 'Sector Seven': 'n', 'Fan 3': 'n', 'End of Life': 'n', Keeper: 'n', Nova: 'f', Lark: 'n', Okafor: 'f'
  };
  // longer names in the text, and what they come down to
  var LONG = { 'Dr. Odessa Brand': 'Odessa', 'Odessa Brand': 'Odessa', 'Dr. Odessa': 'Odessa', 'Dr. Hale': 'Hale', 'Corvin Vane': 'Corvin', 'H. Vale': 'Vale', 'Auditor Pell': 'Pell',
    'Sister Amelie': 'Amelie', 'Sister Null': 'Null', 'Captain Ostrava': 'Ostrava', 'Marshal Dray': 'Dray', 'Dean Morrow': 'Morrow', 'Mara Quell': 'Mara', 'the Sorter': 'Sorter',
    'The Sorter': 'Sorter', 'the Watchdog': 'Watchdog', 'The Watchdog': 'Watchdog', 'the Reclaimer': 'Reclaimer', 'The Reclaimer': 'Reclaimer', 'the Keeper': 'Keeper', 'The Keeper': 'Keeper' };
  var SHOW = { Odessa: 'Dr. Odessa', Hale: 'Dr. Hale', Corvin: 'Corvin', Pell: 'Pell', Amelie: 'Sister Amelie', Null: 'Sister Null', Ostrava: 'Ostrava', Dray: 'Dray', Morrow: 'Morrow',
    Sorter: 'The Sorter', Watchdog: 'The Watchdog', Reclaimer: 'The Reclaimer', Keeper: 'The Keeper', Vale: 'H. Vale' };
  var STRIP_SAY = '(?:says|said|asks|asked|adds|calls|calls out|mutters|whispers|replies|answers|shouts|tells(?: \\w+)?|croaks|murmurs|informs(?: \\w+)?|repeats|insists|admits|agrees|snaps|breathes|offers|continues|explains|announces|yells|says quietly|says softly|says again|says gently|says finally|corrects(?: \\w+)?|whispers back|calls back|says back)';
  var NAMES = Object.keys(CAST).concat(Object.keys(LONG)).sort(function (a, b) { return b.length - a.length; });
  var NAME_RE = NAMES.map(function (n) { return n.replace(/[.\-]/g, '\\$&'); }).join('|');
  function canon(n) { return LONG[n] || n; }
  // people the text hasn't named: "a woman in a white coat" → a stranger shown as ??? (or a known name, once the page gives it)
  var NOUNS = { notice: 'n', butler: 'm', surveyor: 'm', woman: 'f', man: 'm', girl: 'f', boy: 'm', kid: 'n', child: 'n', knight: 'n', drone: 'n', stallholder: 'f', guard: 'm', clerk: 'n', voice: 'n', figure: 'n', stranger: 'n', lady: 'f', 'old man': 'm', 'old woman': 'f', robot: 'n', doctor: 'n', soldier: 'n', courier: 'n', receptionist: 'n', machine: 'n', thing: 'n' };
  var ROLE = { butler: 'Butler', notice: 'Notice', someone: 'Someone', someone2: 'Someone', everyone: 'Everyone', knight: 'Knight', drone: 'Drone', stallholder: 'Stallholder', guard: 'Guard', clerk: 'Clerk', robot: 'Robot', doctor: 'Doctor', soldier: 'Soldier', courier: 'Courier', receptionist: 'Receptionist', machine: 'Machine', voice: 'Voice' };
  var NOUN_RE = Object.keys(NOUNS).sort(function (a, b) { return b.length - a.length; }).join('|');

  var SAY = '(?:says|said|asks|asked|adds|calls|calls out|mutters|whispers|replies|answers|shouts|tells(?: \\w+)?|croaks|murmurs|informs(?: \\w+)?|repeats|insists|admits|agrees|snaps|breathes|offers|continues|explains|announces|sighs|laughs|yells|says quietly|says softly|says again|says gently|says finally|goes on|corrects(?: \\w+)?|reads|wonders|tries|manages|whispers back|calls back|says back|starts|finishes)';
  var SUBJ = '(?:' + NAME_RE + '|[Ss]omebody(?: else)?|[Ss]omeone(?: else)?|[Ee]veryone|[Ee]verybody|[Hh]e|[Ss]he|[Tt]hey|[Tt]he (?:' + NOUN_RE + ')(?: [a-z]+){0,4}|[Aa]n? (?:[a-z]+ )?(?:' + NOUN_RE + ')(?: [a-z]+){0,5})';
  var ATTR_AFTER = new RegExp('^\\s*,?\\s*(?:' + SAY + ')\\s+(' + SUBJ + ')|^\\s*,?\\s*(' + SUBJ + ')(?:\'s voice)?\\s+' + SAY + '\\b');
  var ATTR_BEFORE = new RegExp('(' + SUBJ + ')(?:\'s voice)?\\s+' + SAY + '(?:\\b[^."]{0,40}[,:]|)\\s*$|\\*\\*(' + NAME_RE + ')\\*\\*[^"]{0,60}:\\s*$');
  var LEAD_SUBJ = new RegExp('^\\s*(?:Then |And |But |So |Behind (?:him|her|them), |Afterwards |Finally |At last |Quietly, |Somewhere, )?(' + SUBJ + ')(?:\'s)?\\b');
  var POSS = new RegExp('^\\s*(His|Her|' + NAME_RE + '\'s) ');

  /* ---------- what a sentence about someone looks like on screen ---------- */
  var ACTS = [
    ['leave', /\b(leaves|goes (?:off|out|back|away|home|inside|upstairs|downstairs)|walks (?:off|away|out|back)|heads (?:off|out|back|for|away|home|down|up)|disappears|vanishes|is gone|runs off|drifts (?:away|on|off)|wanders off|turns and walks|slips (?:out|away)|steps back out|climbs (?:out|away)|lets (?:himself|herself) out)\b/],
    ['enter', /\b(comes|come|walks (?:over|up|in|toward|towards|across|down|into)|steps (?:in|forward|out|closer|up|into)|crosses|arrives|appears|turns up|runs (?:over|up|in|toward|towards|across)|hurries|climbs (?:down|up|in|over)|drops (?:down|in|onto)|jogs|joins (?:them|him|her)|follows|catches up|pushes through|shows up|is waiting|is standing|is sitting|is already|sits beside|sits next|falls into step|strides|marches|limps|wheels|skids|rolls up)\b/],
    ['approach', /\b(hugs|holds (?:out|up|on)|takes (?:his|her|their|Vee's) (?:hand|arm|shoulder)|puts (?:a|her|his|their) hand|grabs|hands (?:him|her|Vee|them)|gives (?:him|her|Vee)|leans (?:in|over|close)|kneels|crouches|offers (?:him|her|Vee)|presses|reaches (?:out|for)|touches|pats|shakes (?:his|her|Vee's) hand)\b/],
    ['headshake', /\bshakes (?:his|her|their) head\b/],
    ['nod', /\b(nods|nod|agrees|bows)\b/],
    ['laugh', /\b(laughs|laugh|grins|smiles|beams|giggles|snorts|chuckles|cheers|whoops|claps)\b/],
    ['surprise', /\b(stops dead|freezes|jumps|flinches|starts|gasps|startles|stares|blinks|stops|goes still|goes very still|looks up sharply|spins round|whips round)\b/],
    ['angry', /\b(glares|scowls|snaps|slams|slaps|hits|kicks|folds (?:his|her|their) arms|bristles|thumps|bangs|punches|swears)\b/],
    ['sad', /\b(cries|wipes|sobs|sniffs|covers (?:his|her|their) face|tears|weeps|crying)\b/],
    ['think', /\b(frowns|squints|tilts|wonders|doesn't know|does not know|considers|thinks|works it out|reads|studies|counts|checks)\b/],
    ['sigh', /\b(sighs|pauses|hesitates|is quiet|goes quiet|says nothing|doesn't say anything|doesn't answer|does not answer|waits|swallows|shrugs|exhales|lets out (?:a|his|her) breath|breathes out|looks away|can't|cannot|won't|doesn't move|stays)\b/],
    ['sit', /\b(sits|sat|sits down|lies down|lowers (?:himself|herself)|settles)\b/],
    ['face', /\b(looks|turns|glances|watches|eyes|faces|turns round|turns around|looks round|looks back|looks over)\b/],
    ['grey', /\b(goes grey|went grey|goes gray|flickers|glitches|goes dark|goes out)\b/]
  ];
  function actOf(s) { if (/\b(fight|fights|fought|battle|beaten|beats it)\b/.test(s)) return 'beat'; if (/\bgoes back to (?:her|his|their)\b/.test(s)) return 'face'; for (var i = 0; i < ACTS.length; i++) if (ACTS[i][1].test(s)) return ACTS[i][0]; return null; }
  function faceArg(s) { if (/\blooks? (?:up|at the sky|at the ceiling)/.test(s)) return 'up'; if (/\blooks? down|at (?:his|her|their) (?:hands|feet|shoes)/.test(s)) return 'down'; if (/\blooks? away|turns away|turns (?:his|her|their) back|goes back to (?:her|his|their)/.test(s)) return 'away'; return 'vee'; }

  /* ---------- the pass over a page ---------- */
  function newCtx() { return { last: [], he: null, she: null, they: null, seen: {}, strangers: {}, named: {}, hidden: {} }; }
  function sentences(t) { return (t.match(/[^.!?…]+(?:[.!?…]+["”’)*]*|$)\s*/g) || [t]).map(function (x) { return x.trim(); }).filter(Boolean); }
  function words(t) { return t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'); }
  // who a subject phrase means
  function who(ph, ctx, page) {
    if (!ph) return null; ph = ph.trim(); var c = canon(ph);
    if (CAST[c]) return c;
    var low = ph.toLowerCase();
    var anon = low.match(/^(somebody|someone|everyone|everybody)( else)?$/); if (anon) { var ak = /every/.test(anon[1]) ? 'everyone' : 'someone' + (anon[2] ? '2' : ''); ctx.strangers[ak] = ctx.strangers[ak] || { id: '?' + ak, g: 'n' }; return '?' + ak; }
    if (/^he$/.test(low)) return ctx.he; if (/^she$/.test(low)) return ctx.she; if (/^they$/.test(low)) return null;
    var m = low.match(new RegExp('^(?:the|an?)\\s+(?:[a-z]+\\s+)?(' + NOUN_RE + ')\\b'));
    if (m) { var key = m[1], al = ctx.alias && ctx.alias[key]; if (al && al.charAt(0) === '=') key = al.slice(1);
      if (al && al.charAt(0) !== '=') { ctx.hidden[al] = 1; return al; }
      var st = ctx.strangers[key] || (ctx.strangers[key] = { id: '?' + key, g: NOUNS[key], n: Object.keys(ctx.strangers).length }); return st.id; }
    return null;
  }
  function gender(id, ctx) { if (!id) return 'n'; if (CAST[id]) return CAST[id]; var k = id.slice(1); return (ctx.strangers[k] || {}).g || 'n'; }
  function mention(id, ctx) { if (!id) return; var g = gender(id, ctx); if (g === 'm') ctx.he = id; else if (g === 'f') ctx.she = id; ctx.they = id; }
  function scanMentions(t, ctx) {   // every name in a stretch of narration, in order, so "he" and "she" find the right person
    var re = new RegExp('\\b(' + NAME_RE + ')\\b|\\b(?:[Aa]n?|[Tt]he) (?:[a-z]+ )?(' + NOUN_RE + ')\\b', 'g'), m;
    while ((m = re.exec(t))) {
      if (m[1]) { var c = canon(m[1]); if (CAST[c]) {
        var atStart = m.index === 0 || /[.!?]\s*$/.test(t.slice(0, m.index)) || /^\s*(?:Then|And|But|So)\s*$/.test(t.slice(0, m.index)), g = CAST[c];
        if (atStart || (g === 'm' ? !ctx.he : g === 'f' ? !ctx.she : true)) mention(c, ctx);
        ctx.named[c] = 1; if (c !== 'Vee') ctx.lastMention = c; } }
      else { var id = who('a ' + m[2], ctx); if (id && NOUNS[m[2]] !== 'n') mention(id, ctx); if (id) ctx.lastMention = id; }
    }
  }
  function scanNames(t, ctx) { var re = new RegExp('\\b(' + NAME_RE + ')\\b', 'g'), m; while ((m = re.exec(t))) { var c = canon(m[1]); if (CAST[c]) ctx.named[c] = 1; } }
  function display(id, ctx, alias) {
    if (!id) return '';
    if (id.charAt(0) === '?') { var a = alias && alias[id.slice(1)]; if (a && a.charAt(0) !== '=' && ctx.named[a]) return SHOW[a] || a; return ROLE[id.slice(1)] || '???'; }
    if (ctx.hidden[id] && !ctx.named[id]) return '???';
    return SHOW[id] || id;
  }
  function realId(id, alias) { var a = id && id.charAt(0) === '?' && alias && alias[id.slice(1)]; if (a && a.charAt(0) !== '=') return a; return id; }
  // split a paragraph into quotes and the narration between them
  function split(t) {
    var out = [], re = /"([^"]*)"|“([^”]*)”/g, m, last = 0;
    while ((m = re.exec(t))) { if (m.index > last) out.push({ n: t.slice(last, m.index) }); out.push({ q: m[1] != null ? m[1] : m[2] }); last = re.lastIndex; }
    if (last < t.length) out.push({ n: t.slice(last) });
    return out;
  }
  var REMOTE = /\b(radio|in (?:his|her) ear|over the (?:radio|speaker|kiosk|line|speakers|phone)|on the kiosks?|from the kiosks?|on every kiosk|broadcast|on air|on the phone|through the (?:wall|door|speaker)|voice comes|'s voice|on the screen|from the screen|voicemail|recording|the tape|crackles)\b/i;

  // the whole page: items (resolved) → beats
  function stage(items, ctx, page) {
    ctx = ctx || newCtx(); var beats = [], alias = {}, A0 = ALIAS[page] || {}; Object.keys(A0).forEach(function (k) { alias[k] = A0[k]; }); ctx.alias = alias; ctx.last = []; ctx.veeSpoke = false;
    var cur = 0; function push(b) { b.src = cur; beats.push(b); }
    function narr(text) {   // narration: character sentences become actions; the rest stays as a line of narration
      var keep = [];
      // "a man called Marrow", "It's Arlo": the page has just named a stranger
      var called = words(text).match(new RegExp('\\b(?:[Aa]n?|[Tt]he) (?:[a-z]+ )?(' + NOUN_RE + ')(?: [a-z]+){0,3} (?:called|named) (' + NAME_RE + ')\\b'));
      if (called && CAST[canon(called[2])]) { alias[called[1]] = canon(called[2]); ctx.named[canon(called[2])] = 1; delete ctx.strangers[called[1]]; }
      var its = words(text).match(new RegExp('(?:^|[.!?] )It\'s (' + NAME_RE + ')\\b'));
      if (its && CAST[canon(its[1])]) { var ks = Object.keys(ctx.strangers); if (ks.length) { var kk = ks[ks.length - 1]; alias[kk] = canon(its[1]); delete ctx.strangers[kk]; } ctx.named[canon(its[1])] = 1; }
      sentences(text).forEach(function (s) {
        var plain = words(s), lead = plain.match(LEAD_SUBJ), poss = plain.match(POSS), sub = null;
        if (lead) sub = who(lead[1], ctx, page);
        if (!sub && poss) sub = poss[1] === 'His' ? ctx.he : poss[1] === 'Her' ? ctx.she : canon(poss[1].replace(/'s$/, ''));
        scanMentions(plain, ctx);
        if (sub && (CAST[sub] || sub.charAt(0) === '?')) {
          var a = actOf(plain) || 'beat';
          if (/^"?\s*$/.test(plain)) return;
          if (keep.length) { push({ nar: keep.join(' ') }); keep = []; }
          var b = { act: a, who: realId(sub, alias), show: display(sub, ctx, alias), text: plain };
          if (a === 'face') b.arg = faceArg(plain);
          if (/\bVee\b/.test(plain) && sub !== 'Vee') b.to = 'Vee';
          push(b); mention(sub, ctx); ctx.lastSubj = realId(sub, alias) === sub ? sub : sub;
          return;
        }
        keep.push(s);
      });
      if (keep.length) push({ nar: keep.join(' ') });
    }
    items.forEach(function (it, idx) {
      cur = idx;
      if (it[0] === '$') return push({ term: it[1] });
      if (it[0] === '>') return push({ card: it[1] });
      if (it[0] === 'br') { ctx.last = []; ctx.partner = null; ctx.veeSpoke = false; return push({ br: 1 }); }
      if (it[0] !== 'p') return;
      var t = it[1], parts = split(t), quotes = parts.filter(function (p) { return p.q != null && /[A-Za-z]/.test(p.q); });
      if (!quotes.length) { if (/^\*[^*].*\*$/.test(t.trim())) return push({ letter: t.trim().replace(/^\*|\*$/g, '') }); ctx.prevQuote = false; ctx.lastSubj = null; ctx.lastMention = null; narr(t);
        var pr = !ctx.lastSubj && !ctx.lastMention && words(t).match(/\b(she|he)\b/i); if (pr) ctx.lastMention = /she/i.test(pr[1]) ? ctx.she : ctx.he;
        ctx.afterNarr = ctx.lastSubj && ctx.lastSubj !== 'Vee' ? ctx.lastSubj : ctx.lastMention || ctx.lastSubj; return; }
      var afterNarr = ctx.afterNarr; ctx.afterNarr = null;
      // who speaks this paragraph
      var sp = null, how = '';
      for (var i = 0; i < parts.length && !sp; i++) {
        var p = parts[i]; if (p.q != null) continue;
        var prevQ = i > 0 && parts[i - 1].q != null, nextQ = i + 1 < parts.length && parts[i + 1].q != null;
        var mA = prevQ && words(p.n).match(ATTR_AFTER), mB = nextQ && words(p.n).match(ATTR_BEFORE);
        var ph = mA ? (mA[1] || mA[2]) : mB ? (mB[1] || mB[2]) : null;
        if (ph) {
          sp = who(ph, ctx, page); how = 'attr';
          var Lq = ctx.last; if (/^(he|she)$/i.test(ph.trim()) && ctx.prevQuote && Lq.length && sp === Lq[Lq.length - 1] && ctx.partner && ctx.partner !== sp && gender(ctx.partner, ctx) === gender(sp, ctx)) sp = ctx.partner;
          else if (sp === 'Vee' && /^(he)$/i.test(ph.trim()) && ctx.prevQuote && Lq[Lq.length - 1] === 'Vee' && ctx.partner && gender(ctx.partner, ctx) !== 'f') sp = ctx.partner;
          if (/^(he|she)$/i.test(ph.trim()) && parts[0].n != null) {   // "Lio looks at him. "…," she says." — she is the one just named
            var l0 = words(parts[0].n).match(LEAD_SUBJ), w0 = l0 && who(l0[1], ctx, page);
            if (w0 && gender(w0, ctx) === (/^he$/i.test(ph.trim()) ? 'm' : 'f')) sp = w0;
          }
        }
      }
      if (!sp) for (var j = 0; j < parts.length && !sp; j++) {
        if (parts[j].q != null) continue;
        // the beat nearest the first line: the last sentence before it with someone doing something, else the first sentence after it
        var ss = sentences(words(parts[j].n)), cand = null;
        for (var si = ss.length - 1; si >= 0 && !cand; si--) { var mm2 = ss[si].match(LEAD_SUBJ); if (mm2 && who(mm2[1], ctx, page)) cand = mm2; if (j > 0) break; }
        var ls = cand;
        if (ls) { var w2 = who(ls[1], ctx, page); if (w2) { sp = w2; how = 'subject';
          var Lp = ctx.last; if (/^(he|she)$/i.test(ls[1]) && ctx.prevQuote && Lp.length && w2 === Lp[Lp.length - 1]) { var other = Lp.length > 1 ? Lp[Lp.length - 2] : null; if (other && gender(other, ctx) === gender(w2, ctx)) { sp = other; how = 'subject-turn'; } } } }
      }
      if (!sp && afterNarr) { sp = afterNarr; how = 'after-narr'; }
      if (!sp) {   // the back-and-forth
        var L = ctx.last, lastSp = L[L.length - 1];
        if (!ctx.veeSpoke && L.length >= 2 && L[0] !== 'Vee' && L[1] !== 'Vee') { sp = L[L.length - 2]; how = 'turn-group'; }
        else if (lastSp && lastSp !== 'Vee') { sp = 'Vee'; how = 'turn'; }
        else if (lastSp === 'Vee') { sp = ctx.partner || (ctx.they !== 'Vee' && ctx.they) || ctx.she || ctx.he; how = 'turn'; }
        else {
          var nx = items[idx + 1], peek = nx && nx[0] === 'p' && words(nx[1].replace(/"[^"]*"/g, ' ')).match(LEAD_SUBJ), pw = peek && who(peek[1], ctx, page);
          sp = (pw && pw !== 'Vee' && pw) || ctx.partner || (ctx.they && ctx.they !== 'Vee' ? ctx.they : 'Vee'); how = pw ? 'peek' : 'guess';
        }
        if (sp === null) sp = 'Vee';
      }
      // "My name's Mara Quell": whoever says that is Mara
      var selfIntro = quotes.map(function (q) { return q.q; }).join(' ').match(new RegExp('\\b(?:[Mm]y name\'s|[Mm]y name is|I\'m|I am|^It\'s) (' + NAME_RE + ')\\b'));
      if (selfIntro && how !== 'attr' && CAST[canon(selfIntro[1])]) { sp = canon(selfIntro[1]); how = 'intro'; if (ctx.hidden[sp] === undefined && !ctx.named[sp]) { ctx.hidden[sp] = 1; } }
      // nobody calls themselves by name: "Vee! Vee, look." isn't Vee talking
      var qtxt = quotes.map(function (q) { return q.q; }).join(' '), voc = function (n) { if (!n || !CAST[n]) return false; var e = n.replace(/[.\-]/g, '\\$&'); return new RegExp('(^|[.!?] )' + e + '[,!?]|, ' + e + '[.!?,—]').test(qtxt); };
      if (sp && how !== 'attr' && voc(sp)) {
        var nx2 = items[idx + 1], pk2 = nx2 && nx2[0] === 'p' && words(nx2[1].replace(/"[^"]*"/g, ' ')).match(LEAD_SUBJ), pw2 = pk2 && who(pk2[1], ctx, page);
        var alt = pw2 && pw2 !== sp ? pw2 : ctx.partner && ctx.partner !== sp ? ctx.partner : sp === 'Vee' ? null : 'Vee';
        if (alt) { sp = alt; how = 'vocative'; }
      }
      var fix = OVERRIDE[page] && OVERRIDE[page].filter(function (o) { return t.indexOf(o[0]) === 0; })[0]; if (fix) { sp = fix[1]; how = 'fix'; }
      var remote = REMOTE.test(t); if (sp) mention(sp, ctx);
      // the paragraph, in order: lines for the speaker, actions for the narration between (attribution phrases removed)
      var lines = [];
      function flush() {
        if (!lines.length) return;
        if (sp && sp.charAt(0) === '?') {
          var intro = lines.join(' ').match(new RegExp('(?:^|[.!?] )(?:I\'m |My name is |Call me |It\'s )?(' + NAME_RE + ')\\.(?: |$)'));
          if (intro && CAST[canon(intro[1])] && canon(intro[1]) !== 'Vee') { var nm = canon(intro[1]), key = sp.slice(1); alias[key] = nm; ctx.hidden[nm] = 1; delete ctx.strangers[key]; push({ say: nm, show: '???', text: lines.join(' '), how: how, remote: remote }); lines = []; sp = nm; ctx.named[nm] = 1; return; }
        }
        var txt = lines.reduce(function (acc, l) { if (!acc) return l; if (/^[A-Z"'*]/.test(l) && /,$/.test(acc)) acc = acc.replace(/,$/, '.'); return acc + ' ' + l; }, '');
        push({ say: realId(sp, alias), show: display(sp, ctx, alias), text: txt.replace(/,$/, '.'), how: how, remote: remote }); lines = [];
      }
      parts.forEach(function (p, k) {
        if (p.q != null) { if (!/[A-Za-z]/.test(p.q)) return; lines.push(p.q.trim()); return; }
        var n = p.n;
        // take out the attribution itself (", says Okoye," / "Okoye says,"), keep anything after it
        n = n.replace(new RegExp('^\\s*,?\\s*(?:' + STRIP_SAY + ')\\s+(?:' + SUBJ + ')(?:[^.,"]{0,40})?[.,]?\\s*'), ' ')
             .replace(new RegExp('^\\s*,?\\s*(?:' + SUBJ + ')(?:\'s voice)?\\s+' + STRIP_SAY + '\\b(?:[^.,"]{0,40})?[.,]?\\s*'), ' ')
             .replace(new RegExp('(?:' + SUBJ + ')(?:\'s voice)?\\s+' + STRIP_SAY + '\\b[^."]{0,40}[,:]\\s*$'), ' ')
             .replace(/\*\*[^*]+\*\*[^"]{0,60}:\s*$/, ' ');
        if (/^[\s,.:;—-]*$/.test(n)) return;
        if (/^\s*[a-z,(]/.test(n)) {   // what is left of the attribution's sentence ("…, and covers it."): act it for the speaker, never narrate half a sentence
          var fa = actOf(n); if (fa && fa !== 'face') { flush(); push({ act: fa, who: realId(sp, alias), show: display(sp, ctx, alias), text: n.trim() }); }
          return;
        }
        flush(); narr(n.trim());
      });
      flush();
      scanNames(quotes.map(function (q) { return q.q; }).join(' '), ctx);
      mention(sp, ctx);
      var L2 = ctx.last; if (L2[L2.length - 1] !== sp) { L2.push(sp); if (L2.length > 2) L2.shift(); }
      if (sp && sp !== 'Vee') ctx.partner = sp; else if (sp === 'Vee') ctx.veeSpoke = true;
      ctx.prevQuote = true;
    });
    return beats;
  }

  /* ---------- corrections, page by page, where the rules guess wrong ----------
     ALIAS: a stranger the page later names ("a woman in a white coat" is Odessa).
     OVERRIDE: [the paragraph's first words, who says it]. */
  var ALIAS = {
    'prologue': { woman: 'Wren' },
    'c1-commons': { woman: '=stallholder' },
    'c2-morning': { woman: 'Odessa', girl: 'Piper' },
    'c4-hale': { man: 'Hale', 'old man': 'Hale' },
    'c2-undercroft': { girl: 'Moth', woman: 'Moth' },
    'c2-glasshouse': { woman: 'Odile', knight: 'Pell' },
    'c2-pell': { knight: 'Pell' },
    'c3-quiet': { man: 'Rook' },
    'c4-null': { woman: 'Null', knight: 'Null' },
    'c4-lux': { woman: 'Lux' },
    'c5-letters': { woman: 'Marguerite' },
    'c9-upstream': { man: 'Ansel', woman: 'Ilse' },
    'c9-halcyon': { knight: 'Halcyon', woman: 'Halcyon' },
    'c7-vault': { woman: 'Mara' },
    'c7-westroom': { woman: 'Mara', voice: 'Mara' },
    'c3-broadcast': { man: 'Corvin' },
    'c1-windows': { man: 'Teodor', 'old man': 'Teodor' },
    'c5-piper-song': { voice: 'Piper' },
    'c4-bakery': { man: 'Gus' },
    'c7-arlo': { boy: 'Arlo' },
    'c11-eol': { notice: 'End of Life' }
  };
  var OVERRIDE = {
    'c2-morning': [['"—and that was the weather', 'Piper']],
    'c7-westroom': [['"So I put myself', 'Mara'], ['"Everything I remember', 'Mara']]
  };
  window.AfterliftStage = { stage: stage, newCtx: newCtx, cast: CAST, show: SHOW, canon: canon, ALIAS: ALIAS, OVERRIDE: OVERRIDE, actOf: actOf, split: split };
})();
