/* The story pulls Vee along: a current objective that always says where to go next, and staged events that play out as the city reacts to what he's done. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var A = WD.areas;

  /* ---------- where to go next ---------- */
  function nextArea(G) {   // when the main story is waiting on levels: the best unexplored district for Vee's level
    var best = null, bl = -1;
    Object.keys(A).forEach(function (id) { var a = A[id]; if (!a.enc || G.save.seen[id] || a.dungeon || id === 'sprawl') return; if (a.lv <= G.save.lvl + 1 && a.lv > bl) { bl = a.lv; best = id; } });
    return best;
  }
  var LADDER = [
    [function (f) { return f.metWren; }, 'Talk to Wren, the hologram in the Plaza.', 'plaza'],
    [function (f, G) { return G.lit('ledger'); }, 'Wake the first landmark: the Ledger Hall, in the Commons west of the Plaza.', 'commons'],
    [function (f, G) { return G.lit('wagon'); }, 'Lio wants the music wagon in the Glasshouse moving again. It’s a landmark too. North of the Plaza.', 'gardens'],
    [function (f, G) { return G.lit('exit0'); }, 'Wake the exit beacon in the Undercroft, south of the Plaza.', 'undercroft'],
    [function (f, G) { return G.lit('keep'); }, 'The east gate is open. Go to the Bastion and wake the Keep.', 'bastion'],
    [function (f) { return f.reclaimed; }, 'Cross the Quiet to the Lift Terminal. Whatever is switching the city off is there.', 'terminal'],
    [function (f) { return f.ending; }, 'The tether console at the Terminal is free. Decide what to do with it.', 'terminal'],
    [function (f, G) { return f.ves1 || G.save.lvl < 8; }, 'People say someone with Vee’s face is in the Patchwork, west of the Line.', 'patchwork'],
    [function (f, G) { return f.ves2 || G.save.lvl < 20; }, 'Piper says books are going blank in the Stacks, below Cold Storage.', 'stacks'],
    [function (f, G) { return f.ves3 || G.save.lvl < 28; }, 'Void went down into the Deep, under the Undercroft.', 'deep'],
    [function (f, G) { return f.rootprime || G.save.lvl < 36; }, 'There’s something in the Deep’s west room using Vee’s name. Find out what.', 'deep'],
    [function (f, G) { return f.watchdog || G.save.lvl < 44; }, 'Get past the Board’s Watchdog at the Anchor, beyond the Terminal.', 'anchor'],
    [function (f) { return f.ratchet || !f.watchdog; }, 'Climb the tether to Upstream.', 'tether'],
    [function (f) { return f.upIn || !f.watchdog; }, 'Open the Arrivals hatch at the top of the tether.', 'tether'],
    [function (f) { return (f.up1 && f.up2 && f.up3) || !f.upIn; }, 'Find three people in Upstream who will vouch for Vee.', 'upstream'],
    [function (f) { return f.corvinDown || !f.upIn; }, 'Corvin will see you now, in the Annex.', 'upstream'],
    [function (f) { return f.sorter || !f.upIn; }, 'Stop the Sorter in the core of the Successor.', 'successor'],
    [function (f) { return f.merged || !f.upIn; }, 'Join the two lists into one, at the Successor’s core.', 'successor'],
    [function (f, G) { return f.voidChoice || !f.ves3 || G.save.lvl < 76; }, 'Head down to Firmware, below Ring 0. Void is there, and so is the wipe schedule.', 'firmware'],
    [function (f, G) { return f.hypervisor || G.save.lvl < 76 || !f.merged; }, 'Correct the Hypervisor in Firmware.', 'firmware'],
    [function (f, G) { return (f.smart && f.fan3 && f.eolboss) || G.save.lvl < 84 || !f.merged; }, 'The Rack, the machine itself, is failing. Save the disk and the fan.', 'rack'],
    [function (f, G) { return f.lastweek || G.save.lvl < 90 || !f.merged; }, 'The wipe has started early. Stop it at the Console.', 'console']
  ];
  WD.ladder = LADDER;
  WD.storyWaiting = function (G) {   // every story step that's open is waiting on Vee's level
    var f = G.f; if (f.lastweek || f.theEnd) return false;
    for (var i = 0; i < LADDER.length; i++) if (!LADDER[i][0](f, G)) return false;
    return !!nextArea(G) || G.save.lvl < 90;
  };
  WD.objective = function (G) {
    var f = G.f;
    for (var i = 0; i < LADDER.length; i++) if (!LADDER[i][0](f, G)) return { text: LADDER[i][1], area: LADDER[i][2] };
    if (f.kept) return { text: 'Seven days. Spend them with your people.', area: null };
    var nx = nextArea(G);
    if (nx) return { text: 'Grow stronger. ' + A[nx].name + ' hasn’t been explored, and its bugs are Vee’s level.', area: nx };
    var p = G.party(); for (var k = 0; k < p.length; k++) { var arc = WD.arcs && WD.arcs[p[k]]; if (arc && !f['arc_' + p[k]] && G.save.lvl >= arc.lv) return { text: WD.companions[p[k]].name + '’s story is waiting in ' + A[arc.area].name + '.', area: arc.area }; }
    return { text: 'Grow stronger out on the Sprawl. The next part of the story needs a higher level.', area: 'sprawl' };
  };

  /* ---------- events: the city reacts, on screen ---------- */
  var RES = [{ hair: 'cap', body: 'apron', skin: '#5a3824', top: '#4a5a62' }, { hair: 'bun', body: 'coat', skin: '#8a5a3c', top: '#4a4a52' }, { hair: 'puffs', body: 'dress', skin: '#6b3f26', top: '#9a9aa6' }, { hair: 'long', skin: '#c89a78', top: '#5a5a62' }, { hair: 'bald', body: 'suit', skin: '#d8b898', top: '#2a2a30', beard: 1 }];
  var LIO = { hair: 'puffs', body: 'dress', skin: '#6b3f26', top: '#c8c8d2' }, WREN = { hair: 'bun', body: 'suit', skin: '#8d5a3a', top: '#3a3a44' };
  var PELL = WD.heroes && WD.heroes.pell, CORVIN = WD.heroes && WD.heroes.corvin;
  var EVENTS = [
    { id: 'ev_eviction', area: 'commons', when: function (f, G) { return f.metWren && !G.lit('ledger'); }, scene: [
      { actor: 'r1', p: RES[0], name: 'Stallholder', at: [3, -1], dir: 'left' }, { actor: 'unit', name: 'Reclaim Unit', look: 'drone', at: [5, -1], dir: 'left' },
      { say: ['', ['A drone hums down the street, a scanner beam sweeping stall to stall. It stops at the one with the striped awning.']] },
      { say: ['Reclaim Unit', ['STALL 114. NO TICKETED ACCOUNT HAS ACCESSED IT IN THIRTY DAYS. MARKED UNUSED.']] },
      { say: ['Stallholder', ['I access it every day! I’m standing in it!', 'Somebody — you there. You’re maintenance, aren’t you? Do something!']] },
      { walk: 'vee', to: [2, -1], rel: 1 }, { face: 'unit', who: 'vee' },
      { say: ['Vee', ['It’s in use. I’m logging it.']] }, { shake: .4 }, { fight: 1 }, { remove: 'unit' },
      { say: ['Stallholder', ['…It ran. The thing actually ran.', 'You want to stop that happening to everyone? The Ledger Hall, top of the Commons. The verifier there can prove we exist. Nobody’s been able to make her listen.']] },
      { leave: 'r1' }
    ] },
    { id: 'ev_lio', area: 'halflight', when: function (f, G) { return G.lit('ledger'); }, scene: [
      { flash: .3 },
      { say: ['', ['Up and down the towers of Halflight, windows are coming on. One at a time, then dozens.', 'People lean out to look. Some of them haven’t opened a window in a year.']] },
      { actor: 'lio', p: LIO, name: 'Lio', at: [-6, 1], dir: 'right' }, { walk: 'lio', toVee: 1, face: 'vee' }, { face: 'lio' },
      { say: ['Lio', ['Was that you? The windows? My mum said a maintenance process did it. You’re a maintenance process.', 'You’re smaller than I thought.']] },
      { say: ['Vee', ['I get that a lot.']] },
      { say: ['Lio', ['There’s an old wagon in the Glasshouse that used to play music when it moved. Can you make it move again? Please? I’ll save you a seat on the bench.']] },
      { leave: 'lio' }
    ] },
    { id: 'ev_knight', area: 'gardens', when: function (f, G) { return G.lit('wagon') && !G.lit('exit0'); }, scene: [
      { actor: 'pell', hero: PELL, name: '???', at: [-7, -2], dir: 'right' },
      { say: ['', ['Across the Glasshouse, someone in white armor is walking the rows, counting the trees under their breath.']] },
      { walk: 'pell', to: [-2, -2], rel: 1 }, { face: 'vee', who: 'pell' }, { wait: 600 },
      { say: ['???', ['Four hundred and twelve trees. Every one of them costs money to keep drawn. You just made that number go up.', 'We’ll meet properly some other time.']] },
      { leave: 'pell' },
      { say: ['', ['Wren, on the comms: “That armour’s from Upstream. Someone up there is keeping an eye on you.”', '“The beacon in the Undercroft is next.”']] }
    ] },
    { id: 'ev_surge', area: 'undercroft', when: function (f, G) { return G.lit('exit0') && !G.lit('keep'); }, scene: [
      { shake: .9, wait: 700 }, { flash: .5 },
      { say: ['', ['The beacon draws more power than the Undercroft has. Every light in the tunnels dims at once, and something in the dark notices.']] },
      { fight: 1 }, { shake: .4 }, { fight: 1 },
      { say: ['', ['The lights steady. The bugs scatter back into the pipes.', 'Back in the Plaza, every kiosk starts flickering at once.']] }
    ] },
    { id: 'ev_gate', area: 'plaza', when: function (f, G) { return f.cv1 && G.lights() >= 5 && !G.lit('keep'); }, scene: [
      { shake: 1.2, wait: 1000 }, { flash: .8 },
      { say: ['', ['The east gate of the Plaza grinds open. Behind it there’s the road to the Bastion, and a light on in the guardhouse.']] },
      { actor: 'wren', p: WREN, name: 'Wren', look: 'holo', at: [2, 0], dir: 'left' },
      { say: ['Wren', ['So now we know who. Not what, though. Something is out there doing the switching off for them.', 'The east gate goes to the Bastion. A guard called Ash lives there. Ash will test you before letting you past.', 'Be careful, Vee.']] },
      { remove: 'wren' }
    ] },
    { id: 'ev_quiet', area: 'bastion', when: function (f, G) { return G.lit('keep') && !f.reclaimed; }, scene: [
      { shake: .6 },
      { say: ['', ['From the Bastion wall Vee can see east into the Quiet. While he watches, a street at the edge flickers, goes grey, and stops being drawn.', 'Past it, very small, the Lift Terminal. The tether runs from its roof straight up into the dark.']] },
      { say: ['Vee', ['That’s where it’s going. All of it. Up.']] }
    ] },
    { id: 'ev_morning', area: 'plaza', when: function (f) { return !!f.ending; }, scene: [
      { flash: .6, wait: 400 },
      { actor: 'c1', p: RES[1], name: 'Resident', at: [-5, 2], dir: 'right' }, { actor: 'c2', p: RES[2], name: 'Resident', at: [5, 2], dir: 'left' }, { actor: 'c3', p: RES[3], name: 'Resident', at: [0, 4], dir: 'up' },
      { walk: 'c1', to: [-2, 1], rel: 1 }, { walk: 'c2', to: [2, 1], rel: 1 }, { walk: 'c3', to: [0, 2], rel: 1 },
      { say: ['', ['The next morning people come to the Plaza. Not a crowd, but more than Vee has ever seen there.']] },
      { say: ['Resident', ['Is it true? The Reclaimer’s gone?', 'My brother came back. His memories, I mean. He knew my name this morning.']] },
      { say: ['Vee', ['It’s gone. Something sent it, though. Something will notice.']] },
      { leave: 'c1' }, { leave: 'c2' }, { leave: 'c3' },
      { say: ['', ['Every kiosk in the Plaza blinks once, as if something far away has made a note.', 'Then the fountain stutters, half a second, like a skipped heartbeat. Nobody else seems to notice.']] }
    ] },
    { id: 'ev_broadcast1', area: 'commons', when: function (f, G) { return f.ending && f.ves1 && G.save.lvl >= 14 && !f.ves2; }, scene: [
      { say: ['Radio Meridian', ['…if you can hear this, it’s Piper, on a frequency nobody owns.', 'Word from the Stacks: books are going blank. Whole shelves. People say the one doing it looks a lot like our maintenance process.', 'Vee, if that’s not you, you might want to go and have a look.']] },
      { shake: .2 }
    ] },
    { id: 'ev_knightcall', area: 'cold', when: function (f, G) { return f.ending && f.ves1 && G.save.lvl >= 18; }, scene: [
      { actor: 'k1', hero: WD.heroes && WD.heroes.null, name: 'Sister Null', at: [-5, 0], dir: 'right' },
      { walk: 'k1', to: [-2, 0], rel: 1 }, { face: 'vee', who: 'k1' },
      { say: ['Sister Null', ['Shh. Keep your voice down. People are trying to forget in peace.', 'The Board sent ten of us down to keep the city calm while it closes. I’m Sister Null. I look after the Registry, the list of everyone who lives here.', 'You’re on it. You’ll meet the rest of us soon.']] },
      { leave: 'k1' }
    ] },
    { id: 'ev_corvin2', area: 'plaza', when: function (f, G) { return f.ves2 && G.save.lvl >= 30 && !f.watchdog; }, scene: [
      { flash: .5 }, { shake: .3 },
      { say: ['Corvin Vane', ['1205. You’ve beaten Void twice now. I didn’t think that was possible.', 'If you’re thinking about coming up here, don’t. The only way up is the tether, and it starts at the Anchor, past the Terminal. I’ve put the Board’s Watchdog on it.', 'Please don’t make me watch it hurt you.']] },
      { say: ['Vee', ['Then don’t watch.']] },
      { say: ['', ['The kiosks go back to counting. POPULATION: 1,204. Somebody has scratched a 5 over the 4.']] }
    ] },
    { id: 'ev_watchdog', area: 'terminal', when: function (f, G) { return f.ending && G.save.lvl >= 40 && !f.watchdog; }, scene: [
      { shake: 1, wait: 800 },
      { say: ['', ['Something barks, far off, past the Terminal. The tether shivers all the way up.', 'Wren, on the comms: “That’s the Watchdog, at the Anchor. Corvin wasn’t bluffing.”']] },
      { say: ['Vee', ['Then that’s the way up.']] }
    ] },
    { id: 'ev_upstream_notice', area: 'upstream', when: function (f) { return f.upSeen && !f.corvinDown && (f.up1 || f.up2 || f.up3); }, scene: [
      { actor: 'herald', hero: WD.heroes && WD.heroes.lux, name: 'Herald', at: [6, 0], dir: 'left' },
      { walk: 'herald', to: [2, 0], rel: 1 }, { face: 'vee', who: 'herald' },
      { say: ['Herald', ['NOTICE. NOTICE. A legacy process is walking the streets of Upstream. Residents are advised: it is polite, it is persistent, and it is collecting vouches.', '…Between you and me, sweetie? Get the third one. I want to see Corvin’s face.']] },
      { leave: 'herald' }
    ] },
    { id: 'ev_wipe_notice', area: 'successor', when: function (f) { return !!f.merged; }, scene: [
      { shake: 1.2, wait: 900 }, { flash: .9 },
      { say: ['', ['The joined list scrolls past: both cities, every name. Then a second window opens on its own. It’s the Successor’s install notes.', 'HOST: meridian-host-01. The same machine. The same one Meridian runs on.']] },
      { say: ['Vee', ['…It’s not going anywhere. The Successor is on the same machine.', 'When this machine goes, the four hundred go with it. Corvin’s list never saved anybody.']] },
      { shake: .6 },
      { say: ['', ['The screen goes white, and a single line appears.', 'SCHEDULED: wipe --all. TARGET: meridian-host-01. STATUS: moved forward.']] },
      { say: ['Vee', ['They’re wiping it early. All of it. Both cities.', 'I need to tell Wren. Then I need to get to the Console, at the bottom of everything.']] }
    ] }
  ];
  var running = 0;
  EVENTS.forEach(function (E) {
    var prev = WD.steps[E.area];
    WD.steps[E.area] = function (G, x, y) {
      if (!G.f[E.id] && Date.now() - running > 4000 && E.when(G.f, G)) { G.f[E.id] = 1; running = Date.now(); return G.scene(E.scene); }
      if (prev) return prev(G, x, y);
    };
  });
  WD.events = EVENTS;
})();
