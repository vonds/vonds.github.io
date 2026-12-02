/* Vee's own story: a maintenance process with a schedule nobody remembers writing, and no line that says when to stop.
   Four quiet scenes in the Plaza, one per turn of the story, that the bench at the end answers. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var WREN = { hair: 'bun', body: 'suit', skin: '#8d5a3a', top: '#3a3a44' }, LIO = { hair: 'puffs', body: 'dress', skin: '#6b3f26', top: '#9a9aa6' };
  // these beats were written against the old chapter spine; map the new chapters onto it (the Deep sits where the knights' chapter ran long, the climb starts the old seventh)
  function ch(G) { var n = WD.chapterNow ? WD.chapterNow(G).n : 0; return n <= 6 ? n : n === 7 ? 6 : n <= 10 ? n - 1 : n === 11 ? (G.f.eolboss ? 11 : 10) : 12; }
  var SCENES = [
    { id: 'vee_cron', at: 4, run: function () { return [
      { music: 'plaza' },
      { say: ['', ['Three in the morning. Vee is sweeping round the fountain. He doesn’t remember deciding to.']] },
      { actor: 'wr', p: WREN, name: 'Wren', look: 'holo', at: [2, 0], dir: 'left' },
      { say: ['Wren', ['You do this every night, you know. Three o’clock. Sweep, check the fountain, sweep again.']] },
      { say: ['Vee', ['It’s on my schedule.']] },
      { say: ['Wren', ['Who wrote the schedule?']] },
      { say: ['', ['Vee opens it. One line, eleven years old.', '0 3 * * *  sweep /plaza', 'No end date. No name.']] },
      { say: ['Vee', ['Nobody. Somebody. They didn’t put down when to stop.']] },
      { say: ['Wren', ['Do you want to stop?']] },
      { wait: 900 },
      { say: ['Vee', ['…I don’t know what I’d do instead.']] },
      { remove: 'wr' }
    ]; } },
    { id: 'vee_glass', at: 6, run: function () { return [
      { music: 'void' },
      { say: ['', ['One of the Plaza kiosks has gone dark. In the black glass, Vee’s face looks back at him.', 'For a second he isn’t sure whose it is.']] },
      { actor: 'li', p: LIO, name: 'Lio', at: [-2, 1], dir: 'right' }, { walk: 'li', toVee: 1, face: 'vee' },
      { say: ['Lio', ['Is that you, or the other one?']] },
      { say: ['Vee', ['Me. I think.']] },
      { say: ['Lio', ['How can you tell?']] },
      { say: ['Vee', ['He decided what he believes. Somebody handed me a broom.']] },
      { say: ['Lio', ['You decided to sit with me. Nobody told you to. I was there.']] },
      { say: ['', ['Lio goes back to the bench. Vee looks at the glass a while longer.']] },
      { leave: 'li' }
    ]; } },
    { id: 'vee_log', at: 10, run: function () { return [
      { music: 'farewell' },
      { actor: 'wr', p: WREN, name: 'Wren', look: 'holo', at: [1, 0], dir: 'left' },
      { say: ['Wren', ['I read your log. I hope you don’t mind. I read everybody’s, eventually.']] },
      { say: ['Wren', ['Four thousand and eleven nights of “sweep /plaza.” Then, after the Lift, things that aren’t on any schedule.', '“Sat with Lio.” “Fixed Bram’s sign.” “Listened to Teodor count.”']] },
      { say: ['Vee', ['Those just happened.']] },
      { say: ['Wren', ['You wrote them down, though. Nobody else told you to.']] },
      { say: ['Vee', ['If they wipe it, the log goes too.']] },
      { say: ['Wren', ['Then I’m glad I read it first.']] },
      { remove: 'wr' }
    ]; } },
    { id: 'vee_crontab', at: 12, need: function (f) { return f.lwIntro; }, run: function () { return [
      { music: 'lastweek' },
      { say: ['', ['Night. Vee opens his schedule one more time.', '0 3 * * *  sweep /plaza']] },
      { choose: ['Vee', ['Six nights left.'], [
        { label: 'Keep it', then: [{ say: ['Vee', ['Somebody should sweep.']] }, { say: ['', ['He leaves it in. Six more nights of sweeping. He finds he’s looking forward to them.']] }, { fn: function (G) { G.f.veeCron = 'kept'; } }] },
        { label: 'Remove it', then: [{ say: ['', ['$ crontab -r', 'That night, for the first time in eleven years, Vee doesn’t get up at three. He sleeps until the fountain wakes him.']] }, { fn: function (G) { G.f.veeCron = 'removed'; } }] }]] }
    ]; } }
  ];
  var prev = WD.steps.plaza;
  WD.steps.plaza = function (G, x, y) {
    var f = G.f, n = ch(G);
    if (!f.theEnd && !f.finale) for (var i = 0; i < SCENES.length; i++) {
      var s = SCENES[i]; if (f[s.id] || n < s.at || (s.need && !s.need(f))) continue;
      if (s.at < 12 && f.lastweek) { f[s.id] = 1; continue; }   // a scene that was missed stays missed; the Last Week has its own
      f[s.id] = 1; G.scene(s.run(G)); return;
    }
    if (prev) return prev(G, x, y);
  };
  // what the bench answers, said at the end
  WD.veeFinale = function (G) {
    var f = G.f, L = [];
    if (f.ending === 'cut') L.push(['Wren', ['You cut the tether, that first night. People said you were cutting us off from them.', 'I think you were telling the city it was allowed to stay.']]);
    else if (f.ending === 'reverse') L.push(['Wren', ['You ran the Lift backwards, that first night. Everything they’d taken came back down. Some people never forgave you for the memories.', 'Most did. I did.']]);
    return L;
  };
})();
