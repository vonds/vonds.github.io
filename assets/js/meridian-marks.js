/* Where the story is waiting. The bubbles on the road point at the next district; these marks point at the person or door inside it.
   A speech mark over someone means they have something new to say. An arrow over a person or door means the story goes through there next. */
(function () {
  var WD = window.MeridianWorld; if (!WD || !WD.addNews) return;
  var add = WD.addNews;

  add('wren', function (G) { return !G.f.metWren || (G.f.lastweek && !G.f.lwIntro); });

  // the people who believe things about the end: what they say changes with the story, so the mark comes back each time it does
  function stage(f) { return f.lastweek ? 4 : f.eolboss ? 3 : f.upIn ? 2 : f.ending ? 1 : 0; }
  ['tally', 'amelie', 'gus', 'marguerite', 'orrin', 'hester', 'arlo'].forEach(function (id) {
    var prev = WD.talk[id]; if (!prev) return;
    WD.talk[id] = function (G) { G.f['cs_' + id] = stage(G.f) + 1; return prev(G); };
    add(id, function (G) { return G.f['cs_' + id] !== stage(G.f) + 1; });
  });

  /* What to actually do, once Vee is where the objective says.
     Each step names the main objective's district (for), and the first one still open is shown in the objective box and marked on the map.
     A step can send Vee somewhere else first (area), and points at a person (npc), a door (door, sign), a tile (at), the wagon, or a stretch of ground (zone). */
  function lit(G, id) { return !!(G.save.lit && G.save.lit[id]); }
  var SUB = [
    { for: 'plaza', when: function (f) { return !f.metWren; }, npc: 'wren', text: 'Talk to Wren, the hologram by the fountain.' },
    // the Ledger Hall: three deeds for Okoye, then the door
    { for: 'commons', when: function (f, G) { return !lit(G, 'ledger') && !f.deeds; }, npc: 'okoye', text: 'Talk to Okoye, the verifier outside the Ledger Hall.' },
    { for: 'commons', when: function (f, G) { return !lit(G, 'ledger') && !f.passport && !f.lioDone; }, npc: 'lio', text: 'Deed: sit with Lio on her bench.' },
    { for: 'commons', when: function (f, G) { return !lit(G, 'ledger') && !f.passport && !f.bramDone && !G.has('page'); }, area: 'halflight', at: [32, 20], text: 'Deed: Bram lost a ledger page. It’s in a cache in Halflight, to the south-east.' },
    { for: 'commons', when: function (f, G) { return !lit(G, 'ledger') && !f.passport && !f.bramDone; }, npc: 'bram', text: 'Deed: give Bram back his ledger page.' },
    { for: 'commons', when: function (f, G) { return !lit(G, 'ledger') && !f.passport && (f.commonsWins || 0) < 3; }, fight: 1, text: function (f) { return 'Deed: clear the fairground. Win ' + (3 - (f.commonsWins || 0)) + ' more fight' + (3 - (f.commonsWins || 0) === 1 ? '' : 's') + ' in the Commons.'; } },
    { for: 'commons', when: function (f, G) { return !lit(G, 'ledger') && !f.passport; }, npc: 'okoye', text: 'All three deeds done. Show Okoye.' },
    { for: 'commons', when: function (f, G) { return !lit(G, 'ledger'); }, door: 'ledger', text: 'Go into the Ledger Hall.' },
    // the Glasshouse: the wagon moves between stops
    { for: 'gardens', when: function (f, G) { return !lit(G, 'wagon'); }, wagon: 1, text: function (f) { return ['Find the book wagon and answer Odile’s question.', 'The wagon has moved on to the north panes. Catch up with it.', 'Last stop: the old greenhouse, south-east.'][Math.min(2, f.wagon || 0)]; } },
    // the Undercroft: Kade, three rooms, the Core
    { for: 'undercroft', when: function (f, G) { return !lit(G, 'exit0') && !f.kade; }, npc: 'kade', text: 'Talk to Kade, the old engineer.' },
    { for: 'undercroft', when: function (f, G) { return !lit(G, 'exit0') && !f.labA; }, door: 'lab', sign: 'BOOT', text: 'Clear the BOOT proving room.' },
    { for: 'undercroft', when: function (f, G) { return !lit(G, 'exit0') && !f.labB; }, door: 'lab', sign: 'DISK', text: 'Clear the DISK proving room.' },
    { for: 'undercroft', when: function (f, G) { return !lit(G, 'exit0') && !f.labC; }, door: 'lab', sign: 'PROC', text: 'Clear the PROC proving room.' },
    { for: 'undercroft', when: function (f, G) { return !lit(G, 'exit0'); }, door: 'core', text: 'All three rooms are clean. Open the Core.' },
    // the Bastion
    { for: 'bastion', when: function (f, G) { return !lit(G, 'keep') && !f.audit; }, npc: 'ash', text: 'Talk to Ash and pass the audit.' },
    { for: 'bastion', when: function (f, G) { return !lit(G, 'keep'); }, door: 'keep', text: 'Go into the Keep.' },
    // the Terminal
    { for: 'terminal', when: function (f) { return !f.reclaimed; }, zone: function (x) { return x >= 8; }, text: 'Walk out onto the platform, toward the tether.' },
    { for: 'terminal', when: function (f) { return f.reclaimed && !f.ending; }, at: [14, 12], text: 'Use the tether console.' },
    // after the first act
    { for: 'patchwork', when: function (f) { return !f.ves1; }, zone: function () { return true; }, text: 'Walk the Patchwork. Whoever has Vee’s face will find him.' },
    { for: 'stacks', when: function (f) { return !f.ves2; }, zone: function () { return true; }, text: 'Walk the Stacks.' },
    { for: 'deep', when: function (f) { return !f.ves3; }, zone: function (x, y) { return y > 10; }, text: 'Go down to the lower Deep.' },
    { for: 'deep', when: function (f) { return !f.rootprime; }, zone: function (x, y) { return x <= 12 && y <= 7; }, text: 'Go into the west room, top left.' },
    { for: 'anchor', when: function (f) { return !f.watchdog; }, door: 'gate', text: 'Go to the gate. The Watchdog is behind it.' },
    { for: 'tether', when: function (f) { return !f.ratchet; }, zone: function (x, y) { return y <= 8; }, text: 'Climb the cable.' },
    { for: 'tether', when: function (f) { return !f.upIn; }, at: [21, 1], text: 'Open the Arrivals hatch at the top.' },
    { for: 'upstream', when: function (f) { return !f.up1; }, npc: 'arloup', text: 'Find Ansel and help him. (Vouch 1 of 3.)' },
    { for: 'upstream', when: function (f) { return !f.up2; }, npc: 'sena', text: 'Find Ilse and help her. (Vouch 2 of 3.)' },
    { for: 'upstream', when: function (f) { return !f.up3; }, npc: 'vale', text: function (f) { return f.concierge ? 'Go back to H. Vale.' : 'Talk to H. Vale. (Vouch 3 of 3.)'; } },
    { for: 'upstream', when: function (f) { return !f.corvinDown; }, door: 'hall', text: 'Go into the Annex. Corvin is waiting.' },
    { for: 'successor', when: function (f) { return !f.merged; }, door: 'core', text: 'Go into the core.' },
    { for: 'firmware', when: function (f) { return f.ves3 && !f.voidChoice; }, zone: function (x, y) { return y >= 12; }, text: 'Go down to the south end of Firmware. Void is there.' },
    { for: 'firmware', when: function (f) { return !f.hypervisor; }, door: 'daemon', text: 'Go into the daemon’s room and correct the Hypervisor.' },
    { for: 'rack', when: function (f) { return !f.smart; }, npc: 'smart', text: 'Talk to Sector Seven, the failing disk.' },
    { for: 'rack', when: function (f) { return !f.fan3; }, npc: 'fan', text: 'Talk to Fan 3.' },
    { for: 'rack', when: function (f) { return !f.eolboss; }, door: 'pump', text: 'Go into the pump room.' },
    { for: 'console', when: function (f) { return !f.lastweek; }, door: 'control', text: 'Go into the control room and stop the wipe.' },
    { for: 'plaza', when: function (f) { return f.lastweek && !f.finale; }, npc: 'wren', text: 'Talk to Wren, or sit on the bench when everyone is said goodbye to.' }
  ];
  WD.objectiveDetail = function (G, o) {
    if (!o || !o.area) return null; var f = G.f;
    if (o.detail) return o.detail;   // the chapter's mission says exactly who or where
    if (/^Grow stronger/.test(o.text)) return { area: o.area, fight: 1, text: 'Win fights here to level up.' };
    if (/story is waiting/.test(o.text) || /Say goodbye/.test(o.text)) return { area: o.area, zone: function () { return true; }, text: 'Walk around. It starts as soon as you’re in.' };
    for (var i = 0; i < SUB.length; i++) {
      var s = SUB[i]; if (s.for !== o.area) continue; var ok = false; try { ok = s.when(f, G); } catch (e) {}
      if (!ok) continue;
      return { area: s.area || s.for, npc: s.npc, door: s.door, sign: s.sign, at: s.at, zone: s.zone, wagon: s.wagon, fight: s.fight, text: typeof s.text === 'function' ? s.text(f) : s.text };
    }
    if (WD.interludes) for (var k = 0; k < WD.interludes.length; k++) { var it = WD.interludes[k]; if (it.text === o.text) return { area: o.area, zone: function () { return true; }, text: 'Walk in. It will find you.' }; }
    return null;
  };
})();
