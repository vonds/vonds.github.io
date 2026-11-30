/* Chapters: the story's spine. One question at a time.
   Each chapter opens with a card (its name and the question it asks), and the journal keeps a plain "story so far". */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var CH = [
    { t: 'Still Running', when: function () { return true; },
      so: 'A year ago the people who owned Meridian left on the Lift, a cable car up to a new city called Upstream. They took forty thousand people with them. Two million were left behind. Since then, anything nobody uses gets switched off. Vee is the city’s maintenance process. Nobody ever told him to stop.',
      q: 'Who is switching the city off?' },
    { t: 'Small Repairs', when: function (f) { return f.metWren; },
      so: 'Wren, the last hologram in the Plaza, asked Vee to wake the old landmarks that keep the city’s power on. Every one he wakes, a few more windows light up.',
      q: 'Who is switching the city off?' },
    { t: 'Someone Upstairs', when: function (f) { return f.cv1; },
      so: 'Corvin Vane called down from Upstream. He works for the Board, the owners. The Board voted to shut Meridian down because it costs too much to run. The switching off is them. He asked Vee to stop helping.',
      q: 'What is doing the switching off, out past the Bastion?' },
    { t: 'The Quiet', when: function (f, G) { return G.lit('keep'); },
      so: 'From the Bastion wall Vee watched streets go grey, one after another, all the way to the Lift Terminal.',
      q: 'What is waiting at the Terminal?' },
    { t: 'People Come Back', when: function (f) { return f.ending; },
      so: 'At the Terminal Vee broke the Reclaimer, the machine the Board sent to switch the city off. Memories are coming back to people. The Board will notice.', so2: function (f) { return f.ending === 'cut' ? ' Then he cut the tether, so nothing else could be taken up.' : f.ending === 'reverse' ? ' Then he ran the Lift backwards, and what had been taken came back down.' : ''; },
      q: 'What will the Board send next?' },
    { t: 'Your Face', when: function (f) { return f.ves1; },
      so: 'The Board sent Void, a copy of Vee made from his old backup. Void frees up space: empty streets, unread books. He thinks letting things end is the kind thing to do. He isn’t cruel, which makes him harder to argue with.',
      q: 'Is Void wrong?' },
    { t: 'The Ten', when: function (f) { return f.ev_knightcall; },
      so: 'Ten knights from Upstream have come down to keep the city quiet while it’s shut down. Each of them believes in something. None of them are monsters.',
      q: 'What do the knights actually want?' },
    { t: 'The Way Up', when: function (f) { return f.watchdog; },
      so: 'Vee got past the Board’s Watchdog at the Anchor. The tether, the cable the Lift ran on, goes all the way up to Upstream.',
      q: 'What is Upstream really like?' },
    { t: 'Upstream', when: function (f) { return f.upIn; },
      so: 'Upstream is clean and bright, and mostly unfinished: grey boxes, placeholder trees. Forty thousand people in a city built for millions. People up here whisper about something called the Successor.',
      q: 'What is the Successor?' },
    { t: 'Two Lists', when: function (f) { return f.corvinDown; },
      so: 'Upstream is being shut down too. Corvin is moving it to the Successor, a smaller world with four hundred seats, and he wrote that list as well as the first one. Vee broke the Sorter and joined every name, from both cities, onto one list.',
      q: 'What happens to Meridian when the Board moves on?' },
    { t: 'The Wipe', when: function (f) { return f.merged; },
      so: 'The end of the Board’s plan was always a wipe: when they move to the Successor, everything on this machine is erased in one command. Corvin argued for doing it slowly. Vee’s lights made slow too expensive, so the wipe has been moved forward. It runs from the Console, at the very bottom.',
      q: 'Can the wipe be stopped?' },
    { t: 'End of Life', when: function (f) { return f.eolboss; },
      so: 'At the bottom of everything, Vee met End of Life. It was never about money. The machine is wearing out, and the Board has known for two years. Wipe or no wipe, the city is going to end. The only thing left to decide is how.',
      q: 'How should a city end?' },
    { t: 'The Last Week', when: function (f) { return f.lastweek; },
      so: 'Vee stopped the wipe and asked the operator for time. The city has seven days. The districts will close one by one.',
      q: 'Who will you spend it with?' }
  ];
  var NUM = ['Prologue', 'Chapter One', 'Chapter Two', 'Chapter Three', 'Chapter Four', 'Chapter Five', 'Chapter Six', 'Chapter Seven', 'Chapter Eight', 'Chapter Nine', 'Chapter Ten', 'Chapter Eleven', 'Chapter Twelve'];
  function current(G) { var n = 0; for (var i = 0; i < CH.length; i++) if (CH[i].when(G.f, G)) n = i; return n; }
  WD.chapters = CH;
  WD.chapterNow = function (G) { var n = current(G); return { n: n, num: NUM[n], title: CH[n].t, so: CH[n].so, q: CH[n].q, all: CH.slice(0, n + 1).map(function (c, i) { return { num: NUM[i], title: c.t, so: c.so + (c.so2 ? c.so2(G.f) : '') }; }) }; };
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
          var R = WD.chapterReact && WD.chapterReact[n], who = R && (G.party() || []).filter(function (id) { return R[id]; })[0];
          if (who) steps.push({ say: [WD.companions[who].name, [R[who]]] });   // whoever's walking with Vee says what they're thinking
          G.scene(steps); return;
        }
      }
      if (prev) return prev(G, x, y);
    };
  });
})();
