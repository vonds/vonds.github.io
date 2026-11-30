/* Boss tuning from a simulated run: Vee at the level a player reaches each boss, with three companions, sensible gear and points.
   The aim is a curve without cliffs: every story boss should take a real bite out of Vee (ending around a third to two thirds of his HP),
   the act finales should be the hardest fights of their act, and nothing should flatten a party that played the game as written.
   Early on the trouble was length, not bite: three companions finished a boss before it could land enough hits, so those bosses got more HP, and enough bite to matter through a party's defense.
   [hp, attack] multipliers; anything not listed was already in the band. */
(function () {
  var WD = window.MeridianWorld; if (!WD || !WD.bosses) return;
  var TUNE = {
    eraser: [1, 1.15], moth: [1.5, 1.5], panic: [1.9, 2.6], overflow: [1.1, 1.4], quorum: [1.9, 1.35], pixel: [1.6, 1.9], gatekeeper: [1.7, 2.5],
    reclaimer: [2.1, 3.0],           // the end of act one should feel like it
    firstbug: [1.8, 1.6], dedupe: [1.9, 2.0], scheduler: [1.3, 1.6], watchdog: [1.2, 1.35], sorter: [1.1, 1.15],
    nullptr: [.9, .8], crew_halcyon: [.9, .85], corvin: [1, .88], hypervisor: [.9, .8], eolboss: [1, .92],
    crew_root: [1.15, 1.3], wipe: [1.3, 1.4]   // the last fight is the last fight
  };
  Object.keys(TUNE).forEach(function (id) {
    var b = WD.bosses[id], t = TUNE[id]; if (!b || b.tuned) return;
    b.hp = Math.round(b.hp * t[0]); b.atk = [Math.round(b.atk[0] * t[1]), Math.round(b.atk[1] * t[1])]; b.tuned = 1;
  });
})();
