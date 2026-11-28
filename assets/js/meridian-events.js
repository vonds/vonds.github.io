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
    [function (f) { return f.metWren; }, 'Find Wren, the hologram in the Plaza.', 'plaza'],
    [function (f, G) { return G.lit('ledger'); }, 'Prove you’re real at the Ledger Hall in the Commons, west of the Plaza.', 'commons'],
    [function (f, G) { return G.lit('wagon'); }, 'Wake the old wagon in the Glasshouse, north of the Plaza.', 'gardens'],
    [function (f, G) { return G.lit('exit0'); }, 'Restore the exit beacon down in the Undercroft, south of the Plaza.', 'undercroft'],
    [function (f, G) { return G.lit('keep'); }, 'Five landmarks answer. Go through the Plaza’s east gate and wake the Keep in the Bastion.', 'bastion'],
    [function (f) { return f.reclaimed; }, 'Cross the Quiet to the Lift Terminal. Whatever is eating the city is there.', 'terminal'],
    [function (f) { return f.ending; }, 'The tether console is on. Decide what happens to it.', 'terminal'],
    [function (f, G) { return f.ves1 || G.save.lvl < 8; }, 'Someone with Vee’s face was seen in the Patchwork.', 'patchwork'],
    [function (f, G) { return f.ves2 || G.save.lvl < 20; }, 'Void is erasing books in the Stacks, below Cold Storage.', 'stacks'],
    [function (f, G) { return f.ves3 || G.save.lvl < 28; }, 'Void went down into the Deep, under the Undercroft.', 'deep'],
    [function (f, G) { return f.rootprime || G.save.lvl < 36; }, 'Something in the Deep’s west room is wearing Vee’s name.', 'deep'],
    [function (f, G) { return f.watchdog || G.save.lvl < 44; }, 'The Board’s Watchdog guards the Anchor gate, past the Terminal.', 'anchor'],
    [function (f) { return f.ratchet || !f.watchdog; }, 'Climb the tether. Something at the top only lets things go up.', 'tether'],
    [function (f) { return f.upIn || !f.watchdog; }, 'Open the Arrivals hatch at the top of the tether.', 'tether'],
    [function (f) { return (f.up1 && f.up2 && f.up3) || !f.upIn; }, 'Find three people in Upstream who will vouch for Vee.', 'upstream'],
    [function (f) { return f.corvinDown || !f.upIn; }, 'Three vouches. The Annex hall is open. Corvin is waiting.', 'upstream'],
    [function (f) { return f.sorter || !f.upIn; }, 'Stop the Sorter in the core of the Successor.', 'successor'],
    [function (f) { return f.merged || !f.upIn; }, 'Merge the lists at the Successor’s core.', 'successor'],
    [function (f, G) { return f.vesFree || !f.ves3 || G.save.lvl < 76; }, 'Void is in Firmware, below Ring 0. So is the wipe schedule.', 'firmware'],
    [function (f, G) { return f.hypervisor || G.save.lvl < 76 || !f.merged; }, 'Correct the Hypervisor in Firmware.', 'firmware'],
    [function (f, G) { return (f.smart && f.fan3 && f.eolboss) || G.save.lvl < 84 || !f.merged; }, 'The Rack is failing. Save the disk, the fan, and face End of Life.', 'rack'],
    [function (f, G) { return f.lastweek || G.save.lvl < 90 || !f.merged; }, 'The Wipe has started early. Stop it at the Console.', 'console']
  ];
  WD.storyWaiting = function (G) {   // every story step that's open is waiting on Vee's level
    var f = G.f; if (f.lastweek || f.theEnd) return false;
    for (var i = 0; i < LADDER.length; i++) if (!LADDER[i][0](f, G)) return false;
    return !!nextArea(G) || G.save.lvl < 90;
  };
  WD.objective = function (G) {
    var f = G.f;
    for (var i = 0; i < LADDER.length; i++) if (!LADDER[i][0](f, G)) return { text: LADDER[i][1], area: LADDER[i][2] };
    if (f.kept) return { text: 'Meridian is kept. Walk it. Finish what’s left: companions, Crew, dungeons.', area: null };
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
      { say: ['???', ['Four hundred and twelve trees. Eleven credits a tree. You’ve made them more expensive, 1205.', 'We’ll meet properly. I’m still counting.']] },
      { leave: 'pell' },
      { say: ['', ['On the comms, Wren, quietly: “That was one of Upstream’s. They don’t come down for nothing.”', '“The Undercroft’s exit beacon is next. Fast, before they decide you cost too much.”']] }
    ] },
    { id: 'ev_surge', area: 'undercroft', when: function (f, G) { return G.lit('exit0') && !G.lit('keep'); }, scene: [
      { shake: .9, wait: 700 }, { flash: .5 },
      { say: ['', ['The beacon draws more power than the Undercroft has. Every light in the tunnels dims at once, and something in the dark notices.']] },
      { fight: 1 }, { shake: .4 }, { fight: 1 },
      { say: ['', ['The lights steady. The bugs scatter back into the pipes.', 'Above, in the Plaza, five landmarks are answering. Somewhere east, a gate that hasn’t moved in a year shifts on its hinges.']] }
    ] },
    { id: 'ev_gate', area: 'plaza', when: function (f, G) { return G.lights() >= 5 && !G.lit('keep'); }, scene: [
      { shake: 1.2, wait: 1000 }, { flash: .8 },
      { say: ['', ['The east gate of the Plaza unseals with a sound like a held breath. Behind it: the road to the Bastion, and a light in the guardhouse.']] },
      { actor: 'wren', p: WREN, name: 'Wren', look: 'holo', at: [2, 0], dir: 'left' },
      { say: ['Wren', ['Five. I watched every one of them come on.', 'The Bastion’s keeper is Ash. Ash held the east blocks for Mara as long as Sentinel could. Ash will test you. Ash tests everyone.', 'Vee. Whatever’s past the Bastion is what took her. Be careful with yourself.']] },
      { remove: 'wren' }
    ] },
    { id: 'ev_quiet', area: 'bastion', when: function (f, G) { return G.lit('keep') && !f.reclaimed; }, scene: [
      { shake: .6 },
      { say: ['', ['From the Bastion wall, Vee can see east into the Quiet. As he watches, a street at its edge flickers, greys, and is gone. Not destroyed. Unrendered.', 'Past it, very small, the Lift Terminal. The tether runs from its roof straight up into the dark.']] },
      { say: ['Vee', ['That’s where it’s going. All of it. Up.']] }
    ] },
    { id: 'ev_morning', area: 'plaza', when: function (f) { return !!f.ending; }, scene: [
      { flash: .6, wait: 400 },
      { actor: 'c1', p: RES[1], name: 'Resident', at: [-5, 2], dir: 'right' }, { actor: 'c2', p: RES[2], name: 'Resident', at: [5, 2], dir: 'left' }, { actor: 'c3', p: RES[3], name: 'Resident', at: [0, 4], dir: 'up' },
      { walk: 'c1', to: [-2, 1], rel: 1 }, { walk: 'c2', to: [2, 1], rel: 1 }, { walk: 'c3', to: [0, 2], rel: 1 },
      { say: ['', ['The morning after, people come to the Plaza. Not many. More than Vee has ever seen in one place.']] },
      { say: ['Resident', ['Is it true? The Reclaimer’s gone?', 'My brother came back. His memories, I mean. He knew my name this morning.']] },
      { say: ['Vee', ['It’s gone. Something sent it, though. Something will notice.']] },
      { leave: 'c1' }, { leave: 'c2' }, { leave: 'c3' },
      { say: ['', ['Every kiosk in the Plaza blinks once, as if something far away has made a note.']] }
    ] },
    { id: 'ev_broadcast1', area: 'commons', when: function (f, G) { return f.ending && G.save.lvl >= 14 && !f.ves2; }, scene: [
      { say: ['Radio Meridian', ['…if you’re hearing this, Piper here, on a frequency nobody owns. News from the far districts:', 'The Stacks are going blank. Somebody with a familiar face is walking the shelves. The Registry is closing names. The Margin is selling memories.', 'If you’re the maintenance process everyone’s talking about: the city’s bigger than the six landmarks. Go see it.']] },
      { shake: .2 }
    ] },
    { id: 'ev_knightcall', area: 'cold', when: function (f, G) { return f.ending && G.save.lvl >= 18 && !f.crew_null; }, scene: [
      { actor: 'k1', hero: WD.heroes && WD.heroes.null, name: 'Sister Null', at: [-5, 0], dir: 'right' },
      { walk: 'k1', to: [-2, 0], rel: 1 }, { face: 'vee', who: 'k1' },
      { say: ['Sister Null', ['Shh. You are on our list now, 1205. All of us carry it.', 'Ten of us came down out of the white to keep the city quiet. You will meet each of us. I keep the Registry.', 'Come and be forgotten.']] },
      { leave: 'k1' }
    ] },
    { id: 'ev_corvin2', area: 'plaza', when: function (f, G) { return f.ves2 && G.save.lvl >= 30 && !f.watchdog; }, scene: [
      { flash: .5 }, { shake: .3 },
      { say: ['Corvin Vane', ['1205. You beat my fork twice. You keep lighting things I scheduled to go dark.', 'There is a gate at the Anchor. Past it is a cable to a world you were never meant to see. I’ve put my Watchdog on it.', 'Please don’t make me watch it bite you.']] },
      { say: ['Vee', ['Then don’t watch.']] },
      { say: ['', ['The kiosks go back to counting. POPULATION: 1,204. Somebody has scratched a 5 over the 4.']] }
    ] },
    { id: 'ev_watchdog', area: 'terminal', when: function (f, G) { return f.ending && G.save.lvl >= 40 && !f.watchdog; }, scene: [
      { shake: 1, wait: 800 },
      { say: ['', ['Something barks, far off, past the Terminal. The tether shivers all the way up.', 'Wren, over the comms: “That’s the Anchor. The Board left its dog on the only way up.”']] },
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
      { say: ['', ['The merged list scrolls past: two cities, one roll, every name. Then the screen goes red, which in grayscale is very, very white.', 'SCHEDULED: wipe --all. TARGET: meridian-host-01. STATUS: moved forward.']] },
      { say: ['Vee', ['Corvin didn’t write that one. Someone above him did.', 'Down, then. All the way down.']] },
      { say: ['', ['The way to the wipe runs through Ring 0, into Firmware, through the Rack, to the Console.']] }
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
