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

  // the main road, step by step: who or what to engage when Vee is in the right district
  WD.storyTargets = [
    { area: 'plaza', npc: 'wren', when: function (f) { return !f.metWren; } },
    { area: 'upstream', npc: 'arloup', when: function (f) { return f.upIn && !f.up1; } },
    { area: 'upstream', npc: 'sena', when: function (f) { return f.upIn && !f.up2; } },
    { area: 'upstream', npc: 'vale', when: function (f) { return f.upIn && !f.up3; } },
    { area: 'upstream', door: 'hall', when: function (f) { return f.up1 && f.up2 && f.up3 && !f.corvinDown; } },
    { area: 'successor', door: 'core', when: function (f) { return f.corvinDown && !f.sorter; } },
    { area: 'firmware', door: 'daemon', when: function (f) { return f.merged && !f.hypervisor; } },
    { area: 'rack', npc: 'smart', when: function (f) { return f.merged && !f.smart; } },
    { area: 'rack', npc: 'fan', when: function (f) { return f.merged && !f.fan3; } },
    { area: 'rack', door: 'pump', when: function (f) { return f.smart && f.fan3 && !f.eolboss; } },
    { area: 'console', door: 'control', when: function (f) { return f.merged && f.eolboss && !f.lastweek; } },
    { area: 'plaza', npc: 'wren', when: function (f) { return f.lastweek && !f.finale; } }
  ];
})();
