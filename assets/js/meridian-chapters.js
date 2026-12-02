/* Chapters: the story's spine. One question at a time.
   Each chapter opens with a card (its name and the question it asks), and the journal keeps a plain "story so far". */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  /* Each chapter is a handful of missions (five to eight), so chapters are about the same length and end when their work is done,
     not when some flag happens to flip. A mission: [id, what to do, district, done?, how to find it (npc/door/at/zone/fight), min level]. */
  function lit(G, id) { return !!(G.save.lit && G.save.lit[id]); }
  function has(G, id) { return G.inParty ? G.inParty(id) : false; }
  function M(id, text, area, done, tgt, lv) { return { id: id, text: text, area: area, done: done, tgt: tgt || {}, lv: lv || 1 }; }
  function F(flag) { return function (f) { return !!f[flag]; }; }
  var CH = [
    { t: 'Still Running', q: 'Is anyone still here?',
      so: 'Vee woke up on a bench in the Plaza with a maintenance badge and no memory of the last year. The city is half dark. Most of its people left on the Lift.',
      m: [M('wren', 'Talk to Wren, the hologram by the fountain.', 'plaza', F('metWren'), { npc: 'wren' })] },
    { t: 'Small Repairs', q: 'What does it take to turn a light back on?',
      so: 'Wren explained: a year ago the owners left on the Lift to a new city called Upstream, and took forty thousand people. Two million stayed. The old landmarks used to keep the power on. Most have stopped. The first one is the Ledger Hall, and Okoye won’t open it until she’s seen Vee help people.',
      m: [M('kes', 'Meet Kes, the courier, in the Commons.', 'commons', function (f, G) { return has(G, 'kes') || f.met_kes; }, { npc: 'kes' }),
        M('deeds', 'Talk to Okoye outside the Ledger Hall.', 'commons', F('deeds'), { npc: 'okoye' }),
        M('lio', 'Sit with Lio on her bench in the Commons.', 'commons', F('lioDone'), { npc: 'lio' }),
        M('bram', 'Find the ledger page Bram lost, and give it back.', 'commons', F('bramDone'), {}),
        M('fair', 'Clear the bugs off the fairground: win three fights in the Commons.', 'commons', function (f) { return (f.commonsWins || 0) >= 3; }, { fight: 1 }),
        M('ledger', 'Show Okoye your deeds, then wake the Ledger Hall.', 'commons', function (f, G) { return lit(G, 'ledger'); }, {})] },
    { t: 'Lights Back On', q: 'Who is switching the city off?',
      so: 'The Ledger Hall woke, and a few hundred windows came back on across the Commons. Two more landmarks are still asleep: the music wagon in the Glasshouse, and the beacon in the Undercroft.',
      m: [M('odessa', 'Find Dr. Odessa’s clinic in Halflight.', 'halflight', function (f, G) { return has(G, 'odessa') || f.met_odessa; }, { npc: 'odessa' }, 5),
        M('wagon', 'Get the music wagon in the Glasshouse moving again.', 'gardens', function (f, G) { return lit(G, 'wagon'); }, {}),
        M('piper', 'Find Piper’s radio booth in the Concourse.', 'concourse', function (f, G) { return has(G, 'piper') || f.met_piper; }, { npc: 'piper' }, 6),
        M('pell', 'Auditor Pell is checking names in Halflight. Stop him.', 'halflight', F('crew_pell'), { npc: 'crew_pell' }, 7),
        M('moth', 'Meet Moth and her robot in the Undercroft.', 'undercroft', function (f, G) { return has(G, 'moth') || f.met_moth; }, { npc: 'moth' }, 9),
        M('exit0', 'Clear Kade’s three proving rooms and open the Undercroft’s Core.', 'undercroft', function (f, G) { return lit(G, 'exit0'); }, {}, 8)] },
    { t: 'The Quiet', q: 'What is waiting at the end of the line?',
      so: 'With three landmarks awake, every kiosk in the Plaza showed the same man: Corvin Vane, from the Board. He said the Board is shutting the city down on purpose, and asked Vee to stop. Vee said no. The east gate opened, and past the Bastion whole streets are going grey.',
      m: [M('dray', 'Marshal Dray is enforcing the shutdown at the Waterworks.', 'waterworks', F('crew_dray'), { npc: 'crew_dray' }, 12),
        M('rook', 'Talk to Rook, the guard at the Bastion gate.', 'bastion', function (f, G) { return has(G, 'rook') || f.met_rook; }, { npc: 'rook' }, 13),
        M('audit', 'Pass Ash’s audit at the Bastion.', 'bastion', F('audit'), { npc: 'ash' }),
        M('keep', 'Go into the Keep and wake it.', 'bastion', function (f, G) { return lit(G, 'keep'); }, { door: 'keep' }),
        M('reclaimed', 'Cross the Quiet to the Lift Terminal.', 'terminal', F('reclaimed'), { zone: 'platform' }, 15),
        M('tether', 'Decide what to do with the tether console.', 'terminal', F('ending'), { at: [14, 12] })] },
    { t: 'Your Face', q: 'Who is the man with Vee’s face?',
      so: 'The Reclaimer is gone and people are getting their memories back. Then the reports started: someone with Vee’s face, walking into empty houses and switching them off himself.',
      m: [M('platform', 'People are gathering at the Lift Terminal.', 'terminal', F('il_platform'), { zone: 'any' }, 12),
        M('arc_odessa', 'Visit Halflight with Dr. Odessa.', 'halflight', F('arc_odessa'), { zone: 'any' }, 16),
        M('spring', 'The bakery in the Commons is taking orders for spring.', 'commons', F('il_spring'), { zone: 'any' }, 16),
        M('lux', 'Lux, a herald from Upstream, is preaching in the Upper Ring.', 'upper', F('crew_lux'), { npc: 'crew_lux' }, 15),
        M('null', 'Sister Null is unlisting people at the Registry.', 'registry', F('crew_null'), { npc: 'crew_null' }, 16),
        M('ves1', 'Someone with Vee’s face was seen in the Patchwork.', 'patchwork', F('ves1'), { zone: 'any' }, 8),
        M('arc_kes', 'Walk the Concourse with Kes.', 'concourse', F('arc_kes'), { zone: 'any' }, 18),
        M('juni', 'Find Juni at the Observatory.', 'observatory', function (f, G) { return has(G, 'juni') || f.met_juni; }, { npc: 'juni' }, 14)] },
    { t: 'Blank Pages', q: 'What do you owe the empty houses?',
      so: 'Void is a version of Vee. He switches off what nobody uses, and he believes it’s kind. Now the books in the Stacks are going blank.',
      m: [M('sable', 'Find Sable, the archivist, in the Stacks.', 'stacks', function (f, G) { return has(G, 'sable') || f.met_sable; }, { npc: 'sable' }, 20),
        M('ves2', 'Find out who is blanking the books in the Stacks.', 'stacks', F('ves2'), { zone: 'any' }),
        M('arc_moth', 'Go back to the Undercroft with Moth.', 'undercroft', F('arc_moth'), { zone: 'any' }, 20),
        M('letters', 'Someone in Halflight posts a letter every morning.', 'halflight', F('il_letters'), { zone: 'any' }, 22),
        M('arc_piper', 'Take Piper to the Line.', 'line', F('arc_piper'), { zone: 'any' }, 22),
        M('gauge', 'Gauge, a memory broker, is selling people’s pasts in the Margin.', 'margin', F('crew_gauge'), { npc: 'crew_gauge' }, 22),
        M('arc_juni', 'Take Juni to the Observatory.', 'observatory', F('arc_juni'), { zone: 'any' }, 22)] },
    { t: 'The Ten', q: 'What do the knights actually want?',
      so: 'Four of Upstream’s knights have already come and gone. The rest have been called down together, to make sure the city stays quiet.',
      m: [M('knightcall', 'Something is happening in Cold Storage.', 'cold', F('ev_knightcall'), { zone: 'any' }, 22),
        M('arc_rook', 'Take Rook to the Bastion.', 'bastion', F('arc_rook'), { zone: 'any' }, 24),
        M('arc_sable', 'Take Sable to the Stacks.', 'stacks', F('arc_sable'), { zone: 'any' }, 26),
        M('acknak', 'Ack & Nak guard the handshake into Ring 0.', 'ring0', F('crew_acknak'), { npc: 'crew_acknak' }, 26),
        M('seed', 'A gardener in the Glasshouse says he can save the city.', 'gardens', F('il_seed'), { zone: 'any' }, 30),
        M('morrow', 'Dean Morrow, who designed the Reclaimer, is in the Deep.', 'deep', F('crew_morrow'), { npc: 'crew_morrow' }, 33)] },
    { t: 'What the Deep Remembers', q: 'Who was Vee before?',
      so: 'Void went down into the Deep. Something down there is using Vee’s name, and it is very old.',
      m: [M('ves3', 'Follow Void down into the lower Deep.', 'deep', F('ves3'), { zone: 'lowdeep' }, 28),
        M('rootprime', 'Go into the Deep’s west room.', 'deep', F('rootprime'), { zone: 'westroom' }, 30),
        M('arlo', 'A boy in Halflight keeps forgetting his own song.', 'halflight', F('il_arlo'), { zone: 'any' }, 36),
        M('kessler', 'Warden Kessler keeps empty cells at the Anchor.', 'anchor', F('crew_kessler'), { npc: 'crew_kessler' }, 41),
        M('voidhouse', 'Void has been seen in front of an empty house in the Patchwork.', 'patchwork', F('il_void_house'), { zone: 'any' }, 40)] },
    { t: 'The Way Up', q: 'Who do you take with you?',
      so: 'Vee knows what he was. The only way to stop the Board is to go up to Upstream, and the only way up is the tether.',
      m: [M('watchdog', 'Get past the Board’s Watchdog at the Anchor.', 'anchor', F('watchdog'), { door: 'gate' }, 40),
        M('climbers', 'Choose who climbs with Vee.', 'anchor', F('climbers'), { door: 'gate' }, 40),
        M('ratchet', 'Climb the tether.', 'tether', F('ratchet'), { zone: 'climb' }, 44),
        M('upIn', 'Open the Arrivals hatch at the top.', 'tether', F('upIn'), { at: [21, 1] }, 44),
        M('watch', 'White knights have come down to the Bastion.', 'bastion', F('il_watch'), { zone: 'any' }, 50)] },
    { t: 'Upstream', q: 'What did the people who left actually get?',
      so: 'Upstream is clean, bright and mostly unfinished: grey boxes and placeholder trees. Forty thousand people in a city built for millions. Nobody will talk to Vee until someone vouches for him.',
      m: [M('up1', 'Help Arlo. (Vouch 1 of 3.)', 'upstream', F('up1'), { npc: 'arloup' }),
        M('up2', 'Help Sena. (Vouch 2 of 3.)', 'upstream', F('up2'), { npc: 'sena' }),
        M('up3', 'Help H. Vale. (Vouch 3 of 3.)', 'upstream', F('up3'), { npc: 'vale' }),
        M('chorus', 'Every kiosk in the Plaza is about to play a message from Upstream.', 'plaza', F('il_chorus'), { zone: 'any' }, 58),
        M('halcyon', 'Halcyon, the first knight up the Lift, is in Upstream.', 'upstream', F('crew_halcyon'), { npc: 'crew_halcyon' }, 60),
        M('corvin', 'Go into the Annex. Corvin is waiting.', 'upstream', F('corvinDown'), { door: 'hall' })] },
    { t: 'Two Lists', q: 'Who gets saved?',
      so: 'Corvin was moving Upstream too, to a smaller world called the Successor, with four hundred seats. He wrote that list as well. Vee went to stop it.',
      m: [M('sorter', 'Stop the Sorter in the Successor’s core.', 'successor', F('sorter'), { door: 'core' }),
        M('merged', 'Join the two lists into one.', 'successor', F('merged'), { door: 'core' }),
        M('wrenTold', 'Go home and tell Wren what you found.', 'plaza', F('wrenTold'), { npc: 'wren' }),
        M('calendar', 'Wren has something in the calendar she wants to show Vee.', 'plaza', F('il_calendar'), { zone: 'any' }, 66),
        M('r0hatch', 'Open the hatch in Ring 0.', 'ring0', F('r0hatch'), {})] },
    { t: 'End of Life', q: 'How should a city end?',
      so: 'The wipe that erases everything has been moved forward. It runs from the Console, at the very bottom of the machine, and Void is waiting on the way down.',
      m: [M('voidChoice', 'Find Void at the south end of Firmware.', 'firmware', F('voidChoice'), { zone: 'firmsouth' }, 76),
        M('hypervisor', 'Correct the Hypervisor in Firmware.', 'firmware', F('hypervisor'), { door: 'daemon' }, 80),
        M('smart', 'Talk to Sector Seven, the failing disk, in the Rack.', 'rack', F('smart'), { npc: 'smart' }),
        M('fan3', 'Talk to Fan 3 in the Rack.', 'rack', F('fan3'), { npc: 'fan' }),
        M('eolboss', 'Go into the pump room.', 'rack', F('eolboss'), { door: 'pump' }, 86),
        M('lastweek', 'Stop the wipe at the Console.', 'console', F('lastweek'), { door: 'control' })] },
    { t: 'The Last Week', q: 'Who will you spend it with?',
      so: 'The wipe is stopped, but the machine is dying anyway. The operator gave the city seven days. The districts will close one by one.',
      m: [M('truth', 'Decide what to tell the city.', 'plaza', F('truthChoice'), { npc: 'wren' }),
        M('farewells', 'Spend a day with each of your friends.', 'plaza', function (f, G) { return ['kes', 'odessa', 'piper', 'moth', 'rook', 'sable', 'juni'].every(function (k) { return !has(G, k) || f['fw_' + k]; }); }, {}),
        M('root', 'The last knight, root, is in the Rack.', 'rack', F('crew_root'), { npc: 'crew_root' }, 89),
        M('arc_ves', 'Walk with Void, if he’s still with you.', 'patchwork', function (f, G) { return !has(G, 'ves') || f.arc_ves; }, { zone: 'any' }),
        M('finale', 'When you’re ready: the bench in the Plaza.', 'plaza', function (f) { return !!(f.finale || f.theEnd); }, { npc: 'wren' })] }
  ];
  var NUM = ['Prologue', 'Chapter One', 'Chapter Two', 'Chapter Three', 'Chapter Four', 'Chapter Five', 'Chapter Six', 'Chapter Seven', 'Chapter Eight', 'Chapter Nine', 'Chapter Ten', 'Chapter Eleven', 'Chapter Twelve'];
  function doneM(m, G) { try { return !!m.done(G.f, G); } catch (e) { return false; } }
  function current(G) { for (var i = 0; i < CH.length; i++) if (!CH[i].m.every(function (m) { return doneM(m, G); })) return i; return CH.length - 1; }
  // the chapter's open work, in order; the first one whose level Vee has reached is what the objective box points at
  WD.chapterMissions = function (G) { var n = current(G); return { n: n, list: CH[n].m.map(function (m) { return { id: m.id, text: m.text, area: m.area, done: doneM(m, G), lv: m.lv, tgt: m.tgt }; }) }; };
  // the objective box follows the chapter: the next open mission Vee is strong enough for, or how much stronger he needs to be
  var ZONES = { any: function () { return true; }, platform: function (x) { return x >= 8; }, lowdeep: function (x, y) { return y > 10; }, westroom: function (x, y) { return x <= 12 && y <= 7; }, climb: function (x, y) { return y <= 8; }, firmsouth: function (x, y) { return y >= 12; } };
  var objPrev = WD.objective;
  WD.objective = function (G) {
    var n = current(G), C = CH[n], open = C.m.filter(function (m) { return !doneM(m, G); });
    if (!open.length) return objPrev ? objPrev(G) : null;
    var ready = open.filter(function (m) { return G.save.lvl >= m.lv; }), pick = ready[0], prog = (C.m.length - open.length) + ' of ' + C.m.length;
    if (!pick) { var lo = open.slice().sort(function (p, q) { return p.lv - q.lv; })[0]; return { text: 'Grow stronger: reach level ' + lo.lv + '. Next: ' + lo.text, area: lo.area, prog: prog }; }
    if (pick.id === 'farewells' && objPrev) { var o0 = objPrev(G); if (o0) { o0.prog = prog; return o0; } }
    var t = pick.tgt, d = null;
    if (t.npc || t.door || t.at || t.zone || t.fight) d = { area: pick.area, npc: t.npc, door: t.door, at: t.at, zone: t.zone ? ZONES[t.zone] : null, fight: t.fight, text: pick.text };
    return { text: pick.text, area: pick.area, prog: prog, detail: d, mission: pick.id };
  };
  // Wren's two hardest conversations come before anything else she has to say (wrapped last, so nothing talks over them)
  var wrenPrev = WD.talk.wren;
  WD.talk.wren = function (G) {
    var f = G.f;
    if (f.maraChoice && !f.wrenKnew) {   // after the Deep: she always knew who he was
      f.wrenKnew = 1;
      return G.say('Wren', f.maraChoice === 'take'
        ? ['…You’re standing like her. You never used to stand like her.', 'Mara.', 'I kept your calendar for eleven years. I kept it for one more after you left, and then you walked out of the fountain and didn’t know my name.', 'I didn’t tell you because you didn’t need another person telling you what you were for. …Welcome back. Your nine o’clock is very late.']
        : ['You went to the west room. I can tell.', 'Yes. I knew. From the first day, the way you fixed the fountain without being asked.', 'I didn’t tell you because I wanted you to get to be somebody, not to be her again.', 'For what it’s worth, I like who you are. She would have too.']);
    }
    if (f.merged && !f.wrenTold) {   // home from Upstream, with the worst news
      f.wrenTold = 1;
      var held = (f.held || []).filter(function (id) { return WD.companions[id] && G.save.party.has[id]; }).map(function (id) { return WD.companions[id].name; });
      return G.say('Wren', ['You’re back. You look like you’ve been through a wall.', held.length ? 'While you were gone, ' + held.join(' and ') + ' kept the lights on down here. Nobody slept much. Nobody complained.' : 'While you were gone, the city kept its own lights on. People took turns.',
        'Vee? Your face is doing a thing.'], null, function () {
        G.say('Vee', ['The Successor is on this machine, Wren. Same as us. Same as Upstream.', 'Nobody was ever going to be saved. Not the forty thousand, not the four hundred.', 'And the Board’s moved the wipe forward. It runs from the Console, under Ring 0.'], null, function () {
          G.say('Wren', ['…Then we stop the wipe.', 'And after that, we work out how to end properly. Not like a light switch.', 'The hatch in Ring 0 goes down to Firmware. Go. I’ll tell people to keep their windows on.']);
        });
      });
    }
    return wrenPrev(G);
  };
  // anything a chapter opens with waits for that chapter, so the story arrives in order
  var OPENS = { ev_knightcall: 6, il_platform: 4, il_spring: 4, il_letters: 5, il_seed: 6, il_arlo: 7, il_void_house: 7, il_watch: 8, il_chorus: 9, il_calendar: 10 };
  (WD.events || []).concat(WD.interludes || []).forEach(function (E) { var n = OPENS[E.id]; if (n == null) return; var w0 = E.when; E.when = function (f, G) { return current(G || { f: f, save: { lit: {} }, inParty: function () { return false; } }) >= n && w0(f, G); }; });
  WD.chapters = CH;
  WD.chapterNow = function (G) { var n = current(G); return { n: n, num: NUM[n], title: CH[n].t, so: CH[n].so, q: CH[n].q, done: CH[n].m.filter(function (m) { return doneM(m, G); }).length, total: CH[n].m.length, all: CH.slice(0, n + 1).map(function (c, i) { return { num: NUM[i], title: c.t, so: c.so }; }) }; };
  // the card plays on the first step after a chapter begins (automated test runs turn the cards off unless they ask for them)
  window.__chaptersOff = !!navigator.webdriver && !/[?&]chapters=1/.test(location.search);
  Object.keys(WD.areas).forEach(function (area) {
    var prev = WD.steps[area];
    WD.steps[area] = function (G, x, y) {
      var f = G.f, n = current(G);
      if (!f.theEnd && !window.__chaptersOff && G.chapter && (f.chap == null || n > f.chap)) {
        f.chap = n;
        if (n > 0 || f.metWren) {
          var steps = [{ fn: function (G2, next) { G2.chapter(NUM[n], CH[n].t, CH[n].q, next); return 'async'; } }];
          var oldN = n <= 6 ? n : n === 7 ? -1 : n <= 10 ? n - 1 : n === 11 ? 10 : 12, R = WD.chapterReact && WD.chapterReact[oldN], who = R && (G.party() || []).filter(function (id) { return R[id]; })[0];
          if (who) steps.push({ say: [WD.companions[who].name, [R[who]]] });   // whoever's walking with Vee says what they're thinking
          G.scene(steps); return;
        }
      }
      if (prev) return prev(G, x, y);
    };
  });
})();
