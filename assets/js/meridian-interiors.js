/* Afterlift: inside the buildings.
   Every building in Meridian has a door Vee can walk through and floors to match its size, joined by stairs, with a roof on
   anything tall enough. The six landmarks are built by hand around what each one is, out in the world, and each has an android
   who will talk about it and, if Vee wants, send him to its real website (out of the game, after a warning). Buildings that
   already did something at their door (a puzzle, a quest, a person) still do it, from something inside: a console, a counter,
   the person themselves. Doors the story keeps shut stay shut until their scene has played.
   The story's indoor places live here too: the Halflight clinic, Pell's lobby, Hester's flat, the Commons bakery, Key's roof.
   Loads after the districts are built and before the book, so the book can wait for Vee inside them. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var A = WD.areas;
  function hs(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
  function rng(seed) { var s = seed; return function () { s += 1; return hs(s * 7.13 + seed); }; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function title(s) { return String(s).toLowerCase().replace(/(^|\s)\S/g, function (m) { return m.toUpperCase(); }); }
  var SOLID = 'TX~pdsocFlGMrUV';

  /* ================= what can be entered ================= */
  // buildings, not furniture or machinery: beds, shelves and counters inside other rooms, server racks, cryo pods, the
  // reservoir, the library robot and the tether itself stay what they are
  var ENTER = { tower: 1, home: 1, villa: 1, shack: 1, shop: 1, ruin: 1, booth: 1, turret: 1, stall: 1,
    spire: 1, archive: 1, ledger: 1, glasshouse: 1, keep: 1, core: 1, lab: 1, arcade: 1, forge: 1, school: 1, hall: 1, board: 1,
    dome: 1, control: 1, vault: 1, gate: 1, train: 1, mast: 1, daemon: 1, pump: 1 };
  var SKIP_AREA = { sprawl: 1, infirmary: 1 };

  /* ================= the story's places ================= */
  var SPECIAL = [
    { area: 'commons', kind: 'home', x: 23, y: 2, tag: 'bakery', set: { kind: 'shop', sign: 'BAKERY' }, name: 'The Commons Bakery', sub: 'Bread, made by hand, for people who might come back.' },
    { area: 'halflight', kind: 'home', x: 2, y: 14, tag: 'clinic', set: { kind: 'shop', sign: 'CLINIC' }, name: 'Halflight Clinic', sub: 'The last clinic in the district. The sign is held on with tape.', theme: 'clinic' },
    { area: 'commons', kind: 'tower', x: 29, y: 1, tag: 'kesroof', name: 'Calloway House' },
    { area: 'halflight', kind: 'tower', x: 11, y: 2, tag: 'pelltower', name: 'Linden Heights' },
    { area: 'halflight', kind: 'tower', x: 29, y: 2, tag: 'hester', name: 'Harrow Court', flat: 2, flatName: 'Hester’s Flat', flatSub: 'A window, a chair, and a notebook on the floor.' },
    { area: 'patchwork', kind: 'shack', x: 2, y: 14, tag: 'voidhouse', name: 'The Pencil-Mark House' }
  ];
  var NAMES = {
    tower: ['The Aster', 'Brightwater Court', 'Kestrel House', 'Vesper Court', 'The Whitcombe', 'Juniper Point', 'Marlowe House', 'The Ellery', 'Fenwick Tower'],
    villa: ['Villa Serein', 'Lowther House', 'The Orchard House', 'Villa Ostra', 'Greyfriars', 'Belmont House', 'Villa Clement', 'Ashgrove'],
    shack: ['The Billboard House', 'Number 114', 'The Tin Room', 'Car Door House', 'Signal House', 'The Crate']
  };
  var KIND_NAME = { tower: 'Tower', home: 'House', villa: 'Villa', shack: 'Shack', shop: 'Shop', ruin: 'Ruin', booth: 'Booth', turret: 'Turret', stall: 'Stall', gate: 'Gatehouse', mast: 'Mast', train: 'Carriage', vault: 'Vault', pump: 'Pump House', daemon: 'Daemon', lab: 'Proving Room', control: 'Control Room', core: 'Core', hall: 'Hall', board: 'Boardroom', dome: 'Dome' };

  /* ================= people and the things they left ================= */
  var ANDROID = { hair: 'bald', body: 'suit', skin: '#b4b8c2', top: '#3a3e48', pants: '#2a2e36', shoes: '#16161a' };
  var LOOKS = [
    { hair: 'bun', body: 'coat', skin: '#5a3824', top: '#6a6a74' }, { hair: 'short', body: 'coat', skin: '#c49a7a', top: '#4a4a54', beard: 1 },
    { hair: 'long', body: 'dress', skin: '#3a2416', top: '#8a8a94' }, { hair: 'bald', body: 'suit', skin: '#8a5a3c', top: '#2a2a30', glasses: 1 },
    { hair: 'puffs', body: 'dress', skin: '#6b3f26', top: '#9a9aa6' }, { hair: 'cap', body: 'coat', skin: '#e0c0a0', top: '#5a5a62' },
    { hair: 'short', body: 'suit', skin: '#2e1c12', top: '#3a3a44', gray: 1 }, { hair: 'bun', body: 'apron', skin: '#a87858', top: '#5a5048', gray: 1, glasses: 1 },
    { hair: 'hood', body: 'coat', skin: '#8a6a50', top: '#3a3a36' }, { hair: 'long', body: 'coat', skin: '#c89a78', top: '#4a4a58', gray: 1 }
  ];
  // the named buildings: who still lives there, what they left lying about, and the view from the top
  var STORY = {
    'The Aster': { people: [{ name: 'Rosalind', floor: 3, look: 9, lines: ['I was the building’s secretary. Residents’ association. Minutes, motions, who borrowed the ladder.', 'Last meeting had one person at it. Me. I took the minutes anyway. “Present: Rosalind. Apologies: everyone.”'] }],
      notes: [[2, ['A note pushed under a door: SORRY ABOUT THE NOISE. WE ARE PACKING. WE WILL BE QUIETER ONCE WE ARE GONE.']], [4, ['A child’s height chart on a doorframe, in two colors of pen. The second color stops a year ago.']]],
      roof: ['From the roof of the Aster, the Plaza fountain throws its water, holds it, lets it fall. From up here it looks like a heartbeat.'] },
    'Brightwater Court': { people: [{ name: 'Ezra', floor: 2, look: 1, lines: ['I fix the lift. It doesn’t need fixing. I fix it so it won’t need fixing tomorrow either.', 'You learn a building by its noises. This one used to sound like forty families. Now it sounds like a fridge.'] }],
      notes: [[4, ['A calendar on a kitchen wall, every square crossed out up to the day of the Lift. After that, nobody crossed anything.']]],
      roof: ['Somebody planted tomatoes up here in buckets. They’re grey now, and still trying.'] },
    'Calloway House': { people: [{ name: 'Wynn', floor: 2, look: 5, lines: ['Somebody goes up the back stairs every morning, two at a time. Never comes back down them. I’ve stopped asking how.'] }],
      notes: [[3, ['A delivery slip, signed by nobody: PARCEL LEFT WITH NEIGHBOUR. The neighbour’s door is open. The parcel is still on the mat.']]],
      roof: ['From up here you can see the Commons, the Plaza, and the long way up to the Ring. The roofs nearly touch. You could cross half the district without coming down.'] },
    'Kestrel House': { people: [{ name: 'Mabel', floor: 2, look: 7, lines: ['Sixty years in this building. I’ve seen it full and I’ve seen it like this.', 'Full was louder. This is easier to sleep in. I’d still swap.'] }],
      notes: [[3, ['A cupboard full of jam. Each jar is labeled with a name and a flat number. None of them have been collected.']]],
      roof: ['Pigeon wire, a deck chair, and a view of the Ledger Hall’s roof. When its lights are on, you can read by them up here.'] },
    'Vesper Court': { people: [{ name: 'Teodor', floor: 6, look: 6, lines: ['Nine. Only nine went out tonight. It was forty-one last night.', 'I count them. The windows. Somebody should.'] }],
      notes: [[3, ['Pinned to a door: CAT FEEDER WANTED, PAID IN BISCUITS. The cat left on the Lift. Nobody told the biscuits.']]],
      roof: ['From the top of Vesper Court you can see the towers go dark from the top floors down, the way Teodor says they do.'] },
    'Linden Heights': { people: [{ name: 'Celeste', floor: 4, look: 2, lines: ['A knight in white came in and stopped the lift between floors. To count us, he said. He apologised to each flat as he counted it.', 'Polite. I’ll give Upstream that. Polite all the way down.'] }],
      notes: [[1, ['The lift’s floor indicator is stuck between 2 and 3. A sign taped to it: OUT OF ORDER (COUNTING).']], [5, ['A list on a fridge door: MILK. BREAD. TELL MUM. The last item has been crossed out and rewritten four times.']]],
      roof: ['The tallest roof in Halflight. Upstream is a thin light at the top of the sky from here, and it doesn’t look any closer.'] },
    'Harrow Court': { people: [{ name: 'Hester', floor: 2, look: 9, lines: ['Arlo’s got four slots, love. His name, me, the way to the bathroom, and a song.', 'I sing it again whenever it falls out. It always falls out. I’ve got a lot of singing left in me.'] }],
      notes: [[3, ['A child’s drawing on the stairwell wall: four boxes, each with something in it. A name. A face. A door. A music note.']]],
      roof: ['A washing line with one small jumper on it, pegged very carefully, as if it might be needed.'] },
    'The Whitcombe': { people: [{ name: 'Ignatius', floor: 5, look: 3, lines: ['I was an accountant. I still balance my books every evening. The numbers are very small now, and very honest.'] }],
      notes: [[2, ['A wedding invitation on a mantelpiece, for a date after the Lift. RSVP: YES, it says, in two different hands.']]] },
    'Juniper Point': { people: [{ name: 'Pilar', floor: 3, look: 4, lines: ['My son plays the trumpet on the roof at night. Badly. On purpose, I think. So we know he’s still here.'] }],
      notes: [[4, ['A trumpet case, open, empty. Next to it, sheet music with every wrong note circled in pencil, lovingly.']]],
      roof: ['Somebody has drawn a hopscotch grid on the roof in chalk. It’s been played recently. The 7 is scuffed.'] },
    'Marlowe House': { people: [{ name: 'Dov', floor: 2, look: 8, lines: ['I keep the stairwell lights on. Out of my own pocket. Bytes add up, but so does falling down the stairs.'] }],
      notes: [[3, ['A door with eleven nameplates stacked on it, one on top of the other, going back years. The newest one is blank.']]] },
    'The Ellery': { people: [{ name: 'Ottoline', floor: 2, look: 2, lines: ['They say the city switches off one street at a time. I’ve started saying goodnight to mine. Just in case.'] }] },
    'Fenwick Tower': { people: [{ name: 'Benedek', floor: 3, look: 1, lines: ['Upstream sent a form asking if I’d like to be considered for a future Lift. I filled it in. Then I used it to fix the wobbly table.'] }] },
    'Villa Serein': { notes: [[1, ['A table set for twelve. The candles are lit. The candles have been lit for a year.']], [3, ['A dressing room with forty coats in it, all the same coat. Upstream must have a lot of the same weather.']]],
      roof: ['A roof garden with a fountain shaped like the Plaza’s. It throws its water too. Nobody ever came up to see it.'] },
    'Lowther House': { people: [{ name: 'Florian', floor: 2, look: 3, lines: ['I was the butler here. They left me the keys and no instructions. I’ve been polishing the instructions.'] }],
      notes: [[3, ['A child’s room, perfect and untouched. On the wall, a drawing: a house, a sun, and a Lift with one small figure still on the ground, waving.']]] },
    'The Orchard House': { notes: [[1, ['A conservatory of fruit trees, every fruit the same grey. A sign: DO NOT PICK. EVERYTHING IS COUNTED.']], [2, ['A study with a Lift timetable framed on the wall, like a painting.']]] },
    'Villa Ostra': { people: [{ name: 'Saoirse', floor: 1, look: 4, lines: ['I cleaned for them. Six days a week. Now I clean for nobody, two days a week, because I like the house.', 'It’s a nice house. It deserves somebody.'] }] },
    'Greyfriars': { notes: [[1, ['A piano with every key the same grey. When Vee presses one, it plays the note the owner liked best.']], [2, ['A guest book. The last guest wrote: THANK YOU FOR HAVING US. WE’LL SEE YOU UPSTREAM. The owners didn’t reply.']]] },
    'Belmont House': { notes: [[1, ['Dust sheets over everything. Somebody meant to come back for it all.']], [2, ['A safe, open, empty except for a single photograph of the house itself.']]] },
    'Villa Clement': { people: [{ name: 'Lisette', floor: 1, look: 9, lines: ['Upstream is lovely. Everything is new. Nothing is anyone’s yet.', 'I keep a little room here the way it was downstairs. Don’t tell the Board. It’s nice to have a room that remembers you.'] }] },
    'Ashgrove': { notes: [[1, ['A house in Upstream with no stairs drawn yet. The upper floors are there, the way to them isn’t. Somebody put a ladder in.']]] },
    'The Billboard House': { people: [{ name: 'Wex', floor: 1, look: 8, lines: ['A wall from a billboard. A roof from an ad that told us to leave. We read the ad every night. It’s holding the rain off.'] }] },
    'Number 114': { notes: [[1, ['A stall number nailed over the door: 114. Somebody moved their whole stall in here when the drones marked it unused. It’s very much in use.']]] },
    'The Tin Room': { people: [{ name: 'Gwilym', floor: 1, look: 5, lines: ['When it rains on the tin you can hear the whole city at once. Every drop is somebody still here.'] }] },
    'Car Door House': { notes: [[1, ['The front door is a car door. It still locks with the key fob. The car is somewhere else, unlocked.']]] },
    'Signal House': { people: [{ name: 'Ilka', floor: 2, look: 2, lines: ['I listen to the radio for news of anyone. Juno reads out names on Tuesdays. I’ve heard mine twice. Somebody misses me.'] }] },
    'The Pencil-Mark House': { notes: [[1, ['On the kitchen doorframe, pencil marks: ages two to seven, each with a date. Then nothing.', 'She’d be fourteen now. Up in Upstream. Nobody up there knows how tall she was when she was four.']]] }
  };
  // what's in a room, if Vee stops to look
  var EXAMINE = {
    sofa: ['A sofa with the shape of one person still pressed into it.', 'Down the back of the sofa: a ticket stub, two bytes, and a lot of crumbs from before the Lift.', 'A blanket folded over the arm, ready for a cold evening that doesn’t come.'],
    tv: ['The TV is on. It is showing the Lift leaving, on a loop, with the sound off.', 'A cookery programme. The chef has been saying “and while that’s resting” for a year.', 'Static, mostly. Every so often, very faintly, a weather report for Upstream.'],
    cot: ['A bed, made with real care. Hospital corners.', 'The pillow still has the dent in it.', 'A bed with a book face down on it, open at the page where somebody stopped.'],
    bigbed: ['A double bed, slept in on one side only.', 'Two pillows. One is newer than the other.'],
    table: ['A table with two mugs on it. One is still faintly warm, which shouldn’t be possible.', 'A half-done jigsaw of the Plaza. The fountain is the missing bit.', 'A table, wiped clean. Whoever lives here is expecting somebody.'],
    stove: ['A pan on the stove, lid on, as if dinner is nearly ready.', 'The stove still works. It makes the room smell of a meal from a year ago.'],
    kitchen: ['A kitchen. Somebody has labeled every jar, in case they forget what they are.', 'A mug tree with one mug left on it. It says WORLD’S OKAYEST NEIGHBOUR.'],
    shelf: ['Books, mostly about places. A lot of them about Upstream, unread.', 'A shelf of photographs, all turned to face the wall. One has been turned back.', 'Records. The one on top is a song Vee nearly knows.'],
    plant: ['A plant, watered recently, by somebody who isn’t here now.', 'A plant made of numbers. Its leaves are a texture, and the texture is starting to come back.'],
    lamp: ['A lamp, left on. The kind of light you leave on for someone.'],
    piano: ['A piano with every key the same grey. When Vee presses one, it plays the note the owner liked best.'],
    mailbox: ['Pigeonholes, one for every flat. Most hold a year of letters. A few have been emptied, recently.'],
    lift: ['The lift. The indicator says it’s on the fourth floor, and has said so since the Lift left.', 'Vee presses the call button. Somewhere above, something considers it.'],
    drawers: ['Drawers of somebody’s whole life: receipts, birthday cards, a spare key to a door that isn’t here any more.'],
    chair: ['A chair turned toward the window.'],
    bench: ['A bench, for waiting. It’s been very good at it.'],
    crate: ['A crate, half packed. Whoever was packing it stopped, and then unpacked one thing: a photograph.'],
    vent: ['The vent breathes warm air from the floors below. The building is still alive under there.'],
    wtank: ['The water tank. It knocks now and then, like somebody asking to be let in.'],
    aerial: ['An aerial pointed at Upstream. It’s picking up nothing, very clearly.'],
    deckchair: ['A deck chair, facing the view. The canvas has the shape of a person who sat here a lot.'],
    washline: ['Washing on the line. It will never quite dry, and it never quite gets wet.'],
    solar: ['Solar panels, angled at a sun that’s a lighting pass. They charge anyway. Good habit.'],
    planter: ['A planter of herbs. They smell faintly of basil, then of nothing, then of basil again.'],
    rubble: ['Rubble from a room that was planned and never built. It is somehow heavier than real rubble.'],
    oven: ['The ovens are warm. Something lemony is baking.'],
    bread: ['Loaves, rolls, and a tray of lemon buns with a name on each one.'],
    bakecounter: ['A counter with an order book the size of a door. The orders go back a year. Every one of them has been made.'],
    terminal: ['A terminal. The prompt blinks, waiting for somebody to type something brave.'],
    cabinet: ['A server cabinet, humming. Somewhere in it, a city is being remembered.'],
    counter: ['A counter with a bell. Vee rings it. Nobody comes, but the bell sounds pleased to be rung.'],
    shopcounter: ['A counter with a till and a bell. The till drawer has a note in it: BACK IN FIVE MINUTES.', 'A counter, wiped down. The bell has been rung so often the brass has worn pale.'],
    desk: ['A desk with a lamp, a pen, and a form filled in halfway.'],
    noticeboard: ['A noticeboard. LOST: CAT. FOUND: CAT. LOST: CAT AGAIN.'],
    arcadecab: ['An arcade cabinet, attract mode on: INSERT COIN. Vee has no coins. It doesn’t seem to mind.'],
    seats: ['Seats, every one of them facing Upstream.'],
    boxes: ['Safe deposit boxes. A few are open and empty. Most are shut and cold.'],
    scrolls: ['Rolled audit logs, every one dated, every one signed.'],
    bookcart: ['A cart of books, each with a slip of paper sticking out: somebody’s answer to somebody else’s question.'],
    lantern: ['A lantern on a pole. It lights only true things, or at least it lights them better.'],
    banner: ['A banner, hanging very still.'],
    firewall: ['A firewall pylon. It hums and lets Vee through. It has decided he’s fine.'],
    maptable: ['The map. Vee can see the Commons from here, and the bench in the Plaza.'],
    longtable: ['A long table. Every chair at it was somebody important once.'],
    blackboard: ['A blackboard: TONIGHT: HOW TO SPOT A SCAM. BRING A FRIEND. BRING TWO.'],
    anvil: ['An anvil, warm, as if somebody just put the hammer down.'],
    furnace: ['The furnace roars quietly to itself.'],
    radiodesk: ['A microphone, a mixing desk, and a mug of tea gone cold.'],
    wheel: ['A pump wheel. It turns when it’s supposed to. That’s the whole point of it.'],
    scope: ['The telescope. Through it: the sky, which is a picture of a sky, beautifully done.']
  };

  /* ================= the six landmarks ================= */
  // each is laid out by hand. Floors list rooms; links join them: [lower, upper, x, y] puts stairs up on the lower floor and down on the upper.
  function android(id, name, x, y, site, url, intro, more) {
    return { npc: { id: id, p: ANDROID, x: x, y: y, name: name, look: 'android', solid: 1, dir: 'down', still: 1 },
      talk: function (G) {
        var go = function () {
          G.say(name, ['Before you step through, you should know where this door goes.', 'Going forward takes you out of Meridian, to the real ' + site + ' website, and out of the game. Your progress is saved: come back to this page any time and you’ll be right here.'],
            [{ label: 'Go to the website (leave the game)', fn: function () { if (G.leave) G.leave(url); else window.location.href = url; } },
             { label: 'Stay in Meridian', fn: function () { G.say(name, ['Good. The city is glad of the company.']); } }]);
        };
        G.say(name, intro, [{ label: 'Tell me more', fn: function () { G.say(name, more, [{ label: 'Take me to ' + site, fn: go }, { label: 'Goodbye', fn: null }]); } },
          { label: 'Take me to ' + site, fn: go }, { label: 'Goodbye', fn: null }]);
      } };
  }
  function rest(G, who, line) { if (WD.spireHeal) return WD.spireHeal(G, who, function () { G.say(who, [line]); }); G.rest(); G.say(who, [line, 'HP restored.']); }
  var LANDMARK = {
    'plaza:spire': { name: 'The Spire',
      floors: [
        { name: 'The Spire · Signal Hall', sub: 'BLACK SIGNAL. A school for operators. The lights stay on.', theme: 'spirein', w: 20, h: 12, rugs: [[9, 6, 2, 5], [8, 2, 4, 4]],
          blds: [{ x: 9, y: 3, w: 2, h: 2, kind: 'lightwell', act: function (G) { rest(G, 'The Spire', 'Light comes up out of the well and through everyone standing near it. The Spire mends whoever stands in it. It always has.'); } },
            { x: 2, y: 1, w: 1, h: 1, kind: 'banner', rise: 1 }, { x: 15, y: 1, w: 1, h: 1, kind: 'banner', rise: 1 }, { x: 3, y: 4, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 14, y: 4, w: 2, h: 1, kind: 'terminal', rise: 1 },
            { x: 2, y: 8, w: 2, h: 1, kind: 'bench' }, { x: 16, y: 8, w: 2, h: 1, kind: 'bench' }, { x: 6, y: 1, w: 1, h: 1, kind: 'plant' }, { x: 13, y: 1, w: 1, h: 1, kind: 'plant' }],
          npc: android('and_spire', 'Usher', 6, 6, 'BLACK SIGNAL', 'https://black-signal-demo.netlify.app/',
            ['Welcome to the Spire. I’m USHER. I keep the doors and the light, and I answer questions.', 'Out in the world, this place is BLACK SIGNAL: adaptive certification training for Linux, Security+, Python and C, with labs that run in the browser and keep working offline.'],
            ['It finds what you keep getting wrong and gives you more of it, kindly. Practice exams, flashcards, a real shell to break things in.', 'Upstairs are the lab floor and the exam rooms. The light in the middle of this hall will mend you whenever you need it.']),
          spots: { '13,9': ['A plaque by the door: THE SPIRE. FIRST OF THE LANDMARKS.', 'Underneath, smaller: A SCHOOL FOR OPERATORS. LINUX · SECURITY+ · PYTHON · C.'] } },
        { name: 'The Spire · Lab Floor', sub: 'Rows of terminals. Some of them still have someone at them.', theme: 'spirein', w: 20, h: 12, rugs: [[2, 9, 16, 1]],
          blds: [{ x: 3, y: 4, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 6, y: 4, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 9, y: 4, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 12, y: 4, w: 2, h: 1, kind: 'terminal', rise: 1 },
            { x: 3, y: 7, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 6, y: 7, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 12, y: 7, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 15, y: 7, w: 2, h: 1, kind: 'terminal', rise: 1 },
            { x: 8, y: 1, w: 3, h: 1, kind: 'blackboard', rise: 1, look: ['TODAY: chmod, chown, umask.', 'TOMORROW: why umask.'] }],
          people: [{ name: 'Wilhelmina', x: 10, y: 8, look: 0, lines: ['Security+ practice, attempt five. It kept asking me about the ones I got wrong. Sneaky. Kind, though.', 'I’m going to pass. Then I’m going to teach somebody else how. That’s how it works down here.'] },
            { name: 'Hamid', x: 4, y: 8, look: 1, lines: ['Linux track, day forty. I can kill a process with my eyes closed now.', 'Not always the right process. But a process.'] }],
          spots: { '16,10': ['A poster: THE LABS WORK OFFLINE. Somebody has added underneath: SO DO WE.'] } },
        { name: 'The Spire · Exam Rooms', sub: 'Quiet, please. Somebody is always about to pass.', theme: 'spirein', w: 20, h: 12, walls: [[6, 1, 1, 6], [13, 1, 1, 6]], rugs: [[2, 8, 16, 2]],
          blds: [{ x: 3, y: 3, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 9, y: 3, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 15, y: 3, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 9, y: 1, w: 2, h: 1, kind: 'cabinet', rise: 1 }],
          spots: { '10,6': ['A sign on the middle booth: EXAM IN PROGRESS. Nobody is in it. The timer is still running, generously.'], '4,6': ['A sheet of scrap paper: subnet masks, worked out longhand, and at the bottom, in capitals: YOU CAN DO THIS.'] }, cache: [16, 6, { item: 'kb', n: 2 }] },
        { name: 'The Spire · The Beacon', sub: 'The top of the Spire. The light starts here.', theme: 'roof', w: 16, h: 11, roof: 1,
          blds: [{ x: 7, y: 3, w: 2, h: 2, kind: 'pillar', rise: 2, look: ['The beacon. Its light goes straight up, past the sky that’s a picture of a sky, to wherever it goes.'] }, { x: 3, y: 7, w: 1, h: 1, kind: 'deckchair' }],
          spots: { '12,8': ['From the top of the Spire you can see every district that still answers.', 'Six lights. Then fewer. Then, if Vee keeps at it, more.'] } }
      ],
      links: [[0, 1, 17, 2], [1, 2, 2, 2], [2, 3, 13, 2]] },

    'plaza:archive': { name: 'The Archive',
      floors: [
        { name: 'The Archive · Map Hall', sub: 'DIGITAL RESOURCE MAP. Help, written down where people can find it.', theme: 'archivein', w: 20, h: 12, rugs: [[6, 2, 8, 5], [9, 7, 2, 4]],
          blds: [{ x: 7, y: 3, w: 6, h: 3, kind: 'maptable', act: function (G) { G.say('The map', ['The map turns under Vee’s hand. Every pin is a place that will help: free devices, internet access, a class on Tuesday nights.'], [{ label: 'Show me the city', fn: function () { G.atlas(); } }, { label: 'Leave it', fn: null }]); } },
            { x: 1, y: 1, w: 2, h: 1, kind: 'drawers', rise: 1, sign: 'DEVICES' }, { x: 3, y: 1, w: 2, h: 1, kind: 'drawers', rise: 1, sign: 'WI-FI' }, { x: 15, y: 1, w: 2, h: 1, kind: 'drawers', rise: 1, sign: 'CLASSES' },
            { x: 2, y: 8, w: 2, h: 1, kind: 'bookcart' }, { x: 16, y: 8, w: 2, h: 1, kind: 'bench' }, { x: 17, y: 5, w: 1, h: 1, kind: 'lamp', rise: 1 }, { x: 2, y: 5, w: 1, h: 1, kind: 'lamp', rise: 1 }],
          npc: android('and_archive', 'Index', 5, 7, 'Digital Resource Map', 'https://digital-resource-map-demo.netlify.app/',
            ['Hello. I’m INDEX. Everything in this building is somewhere a person can go for help.', 'Out in the world, this is the DIGITAL RESOURCE MAP: a searchable map of free and low-cost digital resources, devices, internet access and skills training, across Maryland.'],
            ['Search by where you live and it shows what’s near: a library with hotspots to borrow, a place that refurbishes laptops, a night class on spotting scams.', 'It’s live in five of Maryland’s twenty-four jurisdictions, and growing. The rest are drawn in pencil on the map, waiting.']),
          spots: { '13,9': ['A legend in the corner of the map: ● FREE WI-FI ■ DEVICES ▲ CLASSES.', 'Five counties are inked in. The rest are in pencil.'] } },
        { name: 'The Archive · The Index', sub: 'Every card is a door somebody can walk through.', theme: 'archivein', w: 20, h: 12, rugs: [[2, 9, 16, 1]],
          blds: [{ x: 3, y: 3, w: 2, h: 1, kind: 'shelf', rise: 1 }, { x: 7, y: 3, w: 2, h: 1, kind: 'shelf', rise: 1 }, { x: 11, y: 3, w: 2, h: 1, kind: 'shelf', rise: 1 },
            { x: 3, y: 6, w: 2, h: 1, kind: 'drawers', rise: 1, sign: 'A–M' }, { x: 7, y: 6, w: 2, h: 1, kind: 'drawers', rise: 1, sign: 'N–Z' }, { x: 11, y: 6, w: 3, h: 1, kind: 'table' }, { x: 16, y: 6, w: 1, h: 1, kind: 'chair' }],
          spots: { '5,8': ['CARD 0117. Free laptops for students, refurbished. Bring ID. Ask for the woman in the cardigan.'], '9,8': ['CARD 0442. Hotspot loans from the library, two weeks, renewable once. Please return it charged.'], '14,8': ['CARD 1001. Night classes: email, video calls, and how to tell when a message is a scam. Coffee provided, mostly.'] },
          cache: [16, 9, { item: 'kb', n: 1 }] },
        { name: 'The Archive · The Dome', sub: 'The top of the dome, where the map’s light goes out over the city.', theme: 'roof', w: 14, h: 10, roof: 1,
          blds: [{ x: 6, y: 3, w: 1, h: 1, kind: 'aerial', rise: 1 }, { x: 2, y: 6, w: 2, h: 1, kind: 'solar' }],
          spots: { '10,7': ['From the dome, the Archive’s light reaches as far as the Commons. Every pin on the map down there has a lit window up here to match.'] } }
      ],
      links: [[0, 1, 17, 2], [1, 2, 2, 2]] },

    'commons:ledger': { name: 'The Ledger Hall', gate: function (G) { return G.lit('ledger'); },
      floors: [
        { name: 'The Ledger Hall', sub: 'DEEDS. Who helped whom, written down, both names.', theme: 'ledgerin', w: 22, h: 12, rugs: [[10, 5, 2, 6]],
          blds: [{ x: 6, y: 3, w: 10, h: 1, kind: 'counter', rise: 1, sign: 'DEEDS', act: function (G) { rest(G, 'The Ledger Hall', 'The Hall’s quiet does what quiet does. Behind the counter, the ledgers are writing again: both names, every time.'); } },
            { x: 1, y: 1, w: 3, h: 1, kind: 'scrolls', rise: 1 }, { x: 18, y: 1, w: 3, h: 1, kind: 'scrolls', rise: 1 },
            { x: 2, y: 6, w: 3, h: 1, kind: 'noticeboard', rise: 1, look: ['THIS WEEK’S CHALLENGES.', 'Fix a neighbour’s step. Read to someone. Carry the shopping up four flights. Teach one person one command.', 'Each one needs a verifier. Each one goes in a passport.'] },
            { x: 2, y: 9, w: 2, h: 1, kind: 'bench' }, { x: 17, y: 9, w: 2, h: 1, kind: 'bench' }, { x: 17, y: 6, w: 1, h: 1, kind: 'lamp', rise: 1 }],
          npc: android('and_ledger', 'Verifier', 14, 6, 'DEEDS', 'https://deeds-demo.netlify.app/',
            ['Good evening. I’m VERIFIER. I confirm things that really happened.', 'Out in the world, this hall is DEEDS: community challenges across seven sectors, confirmed by verifiers, and kept on a personal Impact Passport.'],
            ['You take a challenge, you do it, and somebody who saw it says so. Then it’s on your passport, for good.', 'Okoye says it was always the rule: write both names. Somebody helped. Somebody did the helping.']),
          spots: { '12,9': ['Carved over the counter: SOMEBODY ALWAYS GETS SOMETHING BACK. I WRITE BOTH NAMES.'] } },
        { name: 'The Ledger Hall · Records Room', sub: 'Every passport the Hall has ever stamped.', theme: 'ledgerin', w: 22, h: 12, rugs: [[3, 8, 16, 1]],
          blds: [{ x: 2, y: 2, w: 3, h: 1, kind: 'drawers', rise: 1, sign: 'PASSPORTS A–L' }, { x: 7, y: 2, w: 3, h: 1, kind: 'drawers', rise: 1, sign: 'PASSPORTS M–Z' }, { x: 12, y: 2, w: 3, h: 1, kind: 'scrolls', rise: 1 },
            { x: 6, y: 5, w: 6, h: 1, kind: 'longtable' }, { x: 15, y: 5, w: 1, h: 1, kind: 'chair' }],
          spots: { '9,7': ['A passport left open on the table. Every line has two names. Somebody helped; somebody did the helping. Most pages swap round halfway down.'] },
          cache: [3, 9, { item: 'byte', n: 3 }] }
      ],
      links: [[0, 1, 19, 2]] },

    'gardens:glasshouse': { name: 'The Palm House',
      floors: [
        { name: 'The Palm House', sub: 'Palms grown from numbers, and a reading room among them.', theme: 'palmin', w: 24, h: 13, rugs: [[11, 4, 2, 8], [3, 6, 18, 1]],
          trees: [[2, 2], [5, 3], [18, 2], [21, 4], [3, 9], [7, 10], [17, 10], [20, 9], [9, 2], [15, 3]],
          blds: [{ x: 13, y: 8, w: 2, h: 1, kind: 'bookcart' }, { x: 9, y: 8, w: 1, h: 1, kind: 'lantern', rise: 1 }, { x: 14, y: 4, w: 1, h: 1, kind: 'lantern', rise: 1 },
            { x: 6, y: 7, w: 1, h: 1, kind: 'qrstand', rise: 1, look: ['A QR code on a little stand. SCAN IT, says the card. READ THE PROMPT. LEAVE SOMETHING BEHIND.', 'Today’s prompt, in Odile’s handwriting: WHAT DID YOU KEEP THAT WASN’T YOURS?'] },
            { x: 16, y: 7, w: 2, h: 1, kind: 'bench' }, { x: 5, y: 4, w: 2, h: 1, kind: 'planter' }, { x: 17, y: 5, w: 2, h: 1, kind: 'planter' }],
          npc: android('and_palm', 'Leaf', 10, 5, 'Traveling Archive', 'https://thetravelingarchive.com/',
            ['Oh, a reader. I’m LEAF. I keep the Palm House, and the books that end up in it.', 'Out in the world, this is THE TRAVELING ARCHIVE: a roving literary pop-up. At every stop there’s a QR code; scan it, read the prompt, and leave something behind.'],
            ['Your answers follow you from stop to stop, so the Archive remembers every reader.', 'Odile’s cart goes round the Glasshouse outside. In here, I keep what people left at the stops, between the palms, where it’s quiet.']),
          spots: { '20,11': ['A brass sign, half grown over: THE PALM HOUSE. GROWN FROM 4.2 MILLION LINES. PLEASE DO NOT FEED THE TREES.'] } },
        { name: 'The Palm House · Canopy Walk', sub: 'A walkway through the tops of the palms.', theme: 'palmin', w: 24, h: 9, rugs: [[2, 4, 20, 1]],
          trees: [[3, 2], [8, 2], [14, 2], [19, 2], [5, 6], [11, 6], [17, 6]],
          blds: [{ x: 12, y: 2, w: 1, h: 1, kind: 'lantern', rise: 1 }, { x: 6, y: 5, w: 2, h: 1, kind: 'bench' }],
          spots: { '16,5': ['From up here the palms below are only outlines, and then, slowly, as Vee watches, one of them is not.'] }, cache: [2, 6, { item: 'byte', n: 2 }] }
      ],
      links: [[0, 1, 21, 2]] },

    'undercroft:core': { name: 'The Core', gate: function (G) { return G.lit('exit0'); },
      floors: [
        { name: 'The Core', sub: 'EXIT_0. Real failures, practiced where nothing gets hurt.', theme: 'corein', w: 20, h: 12, rugs: [[9, 7, 2, 4], [2, 9, 16, 1]],
          blds: [{ x: 9, y: 2, w: 2, h: 2, kind: 'pillar', rise: 3, act: function (G) { rest(G, 'The Core', 'The Core runs cool and steady. Standing next to it is like standing next to someone sleeping well.'); } },
            { x: 1, y: 1, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 2, y: 1, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 3, y: 1, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 16, y: 1, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 18, y: 1, w: 1, h: 1, kind: 'cabinet', rise: 1 },
            { x: 3, y: 5, w: 2, h: 1, kind: 'terminal', rise: 1 }, { x: 15, y: 5, w: 2, h: 1, kind: 'terminal', rise: 1 }],
          npc: android('and_core', 'Proctor', 6, 7, 'EXIT_0', 'https://github.com/vonds/exit_0',
            ['I’m PROCTOR. I set problems, and I watch you fix them.', 'Out in the world, this is EXIT_0: an open-source, terminal-based Linux lab environment. Real failures (recovery, storage, services, boot problems, configuration drift) practiced safely.'],
            ['Every lab breaks something on purpose. You get it wrong as many times as you need. Nothing outside the lab notices.', 'Kade’s proving rooms next door are the first three. Downstairs are the hundreds after them.']),
          spots: { '13,9': ['A sign: BOOT · DISK · PROC ARE NEXT DOOR. THESE ARE THE ONES AFTER THOSE.'] } },
        { name: 'The Core · Scenario Vault', sub: 'Every way a machine can fail, kept somewhere safe to fail in.', theme: 'corein', w: 20, h: 12, rugs: [[2, 9, 16, 1]],
          blds: [{ x: 2, y: 3, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 5, y: 3, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 8, y: 3, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 11, y: 3, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 14, y: 3, w: 1, h: 1, kind: 'cabinet', rise: 1 },
            { x: 2, y: 6, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 5, y: 6, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 8, y: 6, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 11, y: 6, w: 1, h: 1, kind: 'cabinet', rise: 1 }, { x: 14, y: 6, w: 1, h: 1, kind: 'cabinet', rise: 1 }],
          spots: { '3,4': ['RECOVERY-07. The root password is lost. Single-user mode, twelve minutes.'], '6,4': ['STORAGE-23. A disk at 100%, and a log nobody rotates.'], '9,4': ['SERVICES-41. nginx won’t start. It’s the semicolon. It is always the semicolon.'], '12,4': ['BOOT-12. A GRUB rescue prompt. Breathe.'], '15,4': ['DRIFT-88. Two servers that were identical last spring.'] },
          cache: [16, 8, { item: 'kb', n: 2 }] }
      ],
      links: [[1, 0, 17, 2]] },

    'bastion:keep': { name: 'The Keep', gate: function (G) { return G.lit('keep'); },
      floors: [
        { name: 'The Keep · Gatehall', sub: 'SENTINEL. A secure baseline you can prove.', theme: 'keepin', w: 22, h: 12, rugs: [[10, 2, 2, 9]],
          blds: [{ x: 7, y: 2, w: 1, h: 1, kind: 'firewall', rise: 2 }, { x: 7, y: 5, w: 1, h: 1, kind: 'firewall', rise: 2 }, { x: 7, y: 8, w: 1, h: 1, kind: 'firewall', rise: 2 },
            { x: 14, y: 2, w: 1, h: 1, kind: 'firewall', rise: 2 }, { x: 14, y: 5, w: 1, h: 1, kind: 'firewall', rise: 2 }, { x: 14, y: 8, w: 1, h: 1, kind: 'firewall', rise: 2 },
            { x: 2, y: 2, w: 2, h: 1, kind: 'furnace', rise: 1, act: function (G) { rest(G, 'The Keep', 'The hearth of the Keep. It burns the logs nobody needs any more and keeps the ones that matter.'); } },
            { x: 4, y: 1, w: 1, h: 1, kind: 'banner', rise: 1 }, { x: 18, y: 1, w: 1, h: 1, kind: 'banner', rise: 1 }, { x: 17, y: 8, w: 2, h: 1, kind: 'bench' }],
          npc: android('and_keep', 'Baseline', 12, 6, 'Sentinel', 'https://github.com/vonds/sentinel',
            ['Halt. Audit complete. You’re fine. I’m BASELINE; I keep the Keep.', 'Out in the world, this is SENTINEL: an automated Linux hardening and audit toolkit. It locks down SSH, the firewall, sudo and password policy, backs up every change, and writes an audit report.'],
            ['It does a dry run first, so you can see what it would change before it changes anything.', 'Every change is backed up with a timestamp, and every run ends with a report you can show somebody. Upstairs is where the reports are kept, and the locks.']),
          spots: { '11,10': ['Carved over the arch: DRY RUN FIRST. BACK UP EVERYTHING. WRITE IT DOWN.'] } },
        { name: 'The Keep · Audit Chamber', sub: 'Every run, every change, every report.', theme: 'keepin', w: 22, h: 12, rugs: [[3, 8, 16, 1]],
          blds: [{ x: 2, y: 2, w: 3, h: 1, kind: 'scrolls', rise: 1 }, { x: 6, y: 2, w: 3, h: 1, kind: 'scrolls', rise: 1 }, { x: 13, y: 2, w: 3, h: 1, kind: 'scrolls', rise: 1 },
            { x: 8, y: 5, w: 4, h: 1, kind: 'noticeboard', rise: 1, look: ['AUDIT REPORT, 04:00.', 'SSH: root login off. Keys only. PASS.', 'Firewall: deny incoming by default. PASS.', 'sudo: every use logged. Passwords: long, and changed. PASS.', 'Backups: taken before every change, timestamped. PASS.'] },
            { x: 15, y: 5, w: 2, h: 1, kind: 'desk' }],
          cache: [18, 9, { item: 'kb', n: 2 }] },
        { name: 'The Keep · Armory of Locks', sub: 'Not swords. Settings.', theme: 'keepin', w: 22, h: 12, rugs: [[3, 7, 16, 1]],
          blds: [{ x: 4, y: 3, w: 3, h: 1, kind: 'lockcase', rise: 1, look: ['A case of locks labeled SSH. One says PERMITROOTLOGIN NO. One says PASSWORDAUTHENTICATION NO. They’re very pleased with themselves.'] },
            { x: 9, y: 3, w: 3, h: 1, kind: 'lockcase', rise: 1, look: ['A case labeled FIREWALL. DENY INCOMING. ALLOW OUTGOING. ALLOW 22, FROM FRIENDS.'] },
            { x: 14, y: 3, w: 3, h: 1, kind: 'lockcase', rise: 1, look: ['A case labeled SUDO and PASSWORDS. Twelve characters, minimum. Every use written down.'] }] },
        { name: 'The Keep · Battlements', sub: 'The top of the Keep. The east road, and everything past it.', theme: 'roof', w: 18, h: 11, roof: 1,
          blds: [{ x: 2, y: 4, w: 1, h: 1, kind: 'banner', rise: 1 }, { x: 15, y: 4, w: 1, h: 1, kind: 'banner', rise: 1 }],
          spots: { '9,8': ['From the battlements: the east road, the Quiet, and very far off, the tether going up. Ash walks the wall at night. Tonight it’s Vee.'] } }
      ],
      links: [[0, 1, 19, 2], [1, 2, 2, 2], [2, 3, 15, 2]] }
  };

  /* ================= the buildings that already did something at their door ================= */
  // the person who works there moves inside; anything else, the old door's business happens at a thing in the room
  var KEEPER = { 'patchwork:shack:MENDER': 'ofelia', 'patchwork:mast:RADIO': 'juno', 'concourse:forge': 'tallow', 'concourse:school': 'adair' };
  var FOCAL = {   // kind: [what it is, w, h, rise]
    lab: ['terminal', 2, 1, 1], arcade: ['arcadecab', 1, 1, 1], hall: ['terminal', 2, 1, 1], board: ['longtable', 6, 2, 0],
    dome: ['scope', 2, 2, 2], control: ['terminal', 2, 1, 1], vault: ['boxes', 3, 1, 1], gate: ['desk', 2, 1, 0],
    train: ['seats', 4, 1, 0], mast: ['radiodesk', 2, 1, 1], daemon: ['terminal', 2, 1, 1], pump: ['wheel', 2, 2, 1],
    core: ['pillar', 2, 2, 3], stall: ['shelf', 2, 1, 1], ruin: ['rubble', 2, 1, 0], home: ['drawers', 2, 1, 1], shack: ['table', 2, 1, 0]
  };
  var LABEL = { 'patchwork:shack:MENDER': 'The Mender', 'patchwork:mast:RADIO': 'Juno’s Radio', 'concourse:forge': 'Tallow & Daughter', 'concourse:school': 'The Night School', 'concourse:arcade': 'The Arcade',
    'undercroft:lab:BOOT': 'The Boot Room', 'undercroft:lab:DISK': 'The Disk Room', 'undercroft:lab:PROC': 'The Proc Room', 'upper:board': 'Meridian Holdings', 'registry:hall': 'The Registrar’s Hall', 'upstream:hall': 'The Annex',
    'cold:vault:COMMONS': 'Vault: The Commons', 'cold:vault:CORRUPT': 'Vault: Corrupted', 'cold:vault:M QUELL': 'Vault: M. Quell', 'commons:stall:LOST AND FOUND': 'Lost and Found', 'observatory:dome': 'The Observatory',
    'observatory:mast': 'The Relay Mast', 'waterworks:control': 'The Control Room', 'console:control': 'The Console Room', 'anchor:gate': 'The Anchor Gate', 'ring0:core': 'The Scheduler', 'successor:core': 'The Successor’s Core',
    'firmware:daemon': 'The Hypervisor’s Room', 'rack:pump': 'The Power Unit', 'plaza:home': 'The Flat above the Plaza' };
  var FLAVOR_DOORS = { 'plaza:tower': 1, 'commons:tower': 1, 'halflight:tower': 1, 'upper:villa': 1, 'concourse:shop': 1, 'patchwork:shack': 1, 'line:booth': 1 };   // doors that only ever described what was inside
  var THEME_OF = { lab: 'corein', daemon: 'corein', core: 'corein', control: 'corein', pump: 'corein', vault: 'corein', hall: 'ledgerin', board: 'ledgerin', dome: 'archivein', gate: 'keepin', turret: 'keepin' };

  /* ================= building ================= */
  function stampRows(a) {
    var rows = a.map.map(function (r) { return r.split(''); });
    (a.blds || []).forEach(function (b) { if (!b.w) return; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) if (rows[y]) rows[y][x] = 'X'; if (b.door != null) rows[b.doorTop ? b.y : b.y + b.h - 1][b.x + b.door] = 'd'; });
    return rows;
  }
  function freeOutside(a, rows, x, y) {
    var c = rows[y] && rows[y][x]; if (c == null || SOLID.indexOf(c) >= 0 || c === 'E' || c === 'G') return false;
    if ((a.exits || {})[x + ',' + y]) return false;
    if ((a.npcs || []).some(function (n) { return n.x === x && n.y === y; })) return false;
    return true;
  }
  function pickDoor(a, b) {   // where the door goes: its own, if it had one; otherwise the street side, nearest the middle
    if (b.door != null) return { door: b.door, top: !!b.doorTop };
    var rows = stampRows(a), cols = [];
    for (var c = 1; c < b.w - 1; c++) cols.push(c); if (!cols.length) cols = [0];
    cols.sort(function (p, q) { return Math.abs(p - (b.w - 1) / 2) - Math.abs(q - (b.w - 1) / 2); });
    for (var i = 0; i < cols.length; i++) if (freeOutside(a, rows, b.x + cols[i], b.y + b.h)) return { door: cols[i], top: false };
    for (var j = 0; j < cols.length; j++) if (freeOutside(a, rows, b.x + cols[j], b.y - 1)) return { door: cols[j], top: true };
    return null;
  }
  function floorsOf(b) {
    if (b.kind === 'booth' || b.kind === 'stall' || b.kind === 'train' || b.kind === 'gate') return 1;
    if (b.kind === 'mast' || b.kind === 'dome') return Math.min(3, 1 + (b.rise || 0));
    if (b.kind === 'board') return Math.min(4, 1 + (b.rise || 0));
    var n = 1 + (b.rise || 0) + (b.kind === 'tower' ? 1 : 0);
    return Math.max(1, Math.min(6, n));
  }
  function hasRoof(b, n) { return ['booth', 'stall', 'train', 'vault', 'lab', 'pump'].indexOf(b.kind) < 0 && (n > 1 || (b.rise || 0) >= 1); }
  function compass(a, b) {
    var W = a.map[0].length, H = a.map.length, dx = (b.x + b.w / 2) - W / 2, dy = (b.y + b.h / 2) - H / 2, v = '', h = '';
    if (Math.abs(dy) > H * .12) v = dy < 0 ? 'North' : 'South';
    if (Math.abs(dx) > W * .12) h = dx < 0 ? 'West' : 'East';
    return v && h ? v + '-' + h : v || h || 'Central';
  }
  function oldLines(pid, b, kind0) {   // what the old door said, if all it did was say something
    var h = WD.doors[pid + ':' + kind0]; if (!h) return null;
    var got = [], bad = false, G0 = { f: {}, save: { flags: {}, lvl: 1 }, lit: function () { return false; }, lights: function () { return 0; }, party: function () { return []; }, inParty: function () { return false; },
      say: function (who, lines, opts, cb) { if (opts || cb) bad = true; got = got.concat(lines || []); }, scene: function () { bad = true; }, rest: function () { bad = true; }, travel: function () { bad = true; }, readLog: function () { bad = true; } };
    try { h(G0, b); } catch (e) { return null; }
    if (bad || !got.length) return null;
    got = got.map(function (l) { return String(l).replace(/^Locked\.\s*/, '').replace(/^Through the glass:\s*/, '').replace(/^Inside:\s*/, ''); }).filter(function (l) { return l && !/^Locked\.?$/.test(l); })
      .map(function (l) { return l.charAt(0).toUpperCase() + l.slice(1); });
    return got.length ? got : null;
  }

  var OUT = { byTag: {}, list: [], androids: [] };
  var nameN = { tower: 0, villa: 0, shack: 0 };
  var npcN = 0;

  function grid(W, H) { var g = []; for (var y = 0; y < H; y++) { g.push([]); for (var x = 0; x < W; x++) g[y].push(y === 0 || x === 0 || y === H - 1 || x === W - 1 ? 'T' : '.'); } return g; }
  function blocks(o, x, y) { return x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h; }
  function reachAll(g, blds, need) {   // every open tile joined up, and every way through reachable
    var H = g.length, W = g[0].length, start = null, s = {}, q = [], open = function (x, y) { var c = g[y] && g[y][x]; if (c == null || c === 'T' || c === 'c' || c === 's' || c === 'p') return false; return !blds.some(function (o) { return blocks(o, x, y); }); };
    for (var y = 0; y < H && !start; y++) for (var x = 0; x < W; x++) if (open(x, y)) { start = [x, y]; break; }
    if (!start) return false; s[start] = 1; q.push(start);
    while (q.length) { var p = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var nx = p[0] + d[0], ny = p[1] + d[1]; if (s[nx + ',' + ny] || !open(nx, ny)) return; s[nx + ',' + ny] = 1; q.push([nx, ny]); }); }
    var all = 0; for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) if (open(x2, y2)) all++;
    return Object.keys(s).length === all && need.every(function (p2) { return s[p2[0] + ',' + p2[1]]; });
  }
  function freeTile(g, blds, npcs, x, y) {
    function ok(x2, y2) { var c = g[y2] && g[y2][x2]; if (c !== '.' && c !== '_') return false; if (blds.some(function (o) { return x2 >= o.x - 1 && x2 < o.x + o.w + 1 && y2 >= o.y && y2 < o.y + o.h + 1; })) return false; return !npcs.some(function (n) { return Math.abs(n.x - x2) + Math.abs(n.y - y2) < 2; }) && !(g[y2 - 1] && 'UVE'.indexOf(g[y2 - 1][x2]) >= 0) && !(g[y2 + 1] && g[y2 + 1][x2] === 'E'); }
    for (var rr = 0; rr < 10; rr++) for (var dy = -rr; dy <= rr; dy++) for (var dx = -rr; dx <= rr; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === rr && ok(x + dx, y + dy)) return [x + dx, y + dy];
    return [x, y];
  }

  // turn a list of floor designs into areas, joined by stairs and to the street
  function assemble(pid, a, b, rec, floors, links) {
    var ids = floors.map(function (f, i) { return rec.base + '_' + (f.roof ? 'roof' : (i + 1)); });
    var groundW = floors[0].w, groundH = floors[0].h, ex = Math.floor(groundW / 2);
    floors.forEach(function (f, i) {
      var g = f.g, id = ids[i], exits = {};
      if (i === 0) { g[groundH - 1][ex] = 'E'; exits[ex + ',' + (groundH - 1)] = [pid, rec.out[0], rec.out[1], { face: rec.top ? 'up' : 'down' }]; }
      links.forEach(function (L) {
        var lo = L[0], hi = L[1], x = L[2], y = L[3];
        if (lo === i) { g[y][x] = 'U'; exits[x + ',' + y] = [ids[hi], x, y + 1, { face: 'down', inside: 1 }]; }
        if (hi === i) { g[y][x] = 'V'; exits[x + ',' + y] = [ids[lo], x, y + 1, { face: 'down', inside: 1 }]; }
      });
      var spawn = i === 0 ? [ex, groundH - 2] : (function () { var L2 = links.filter(function (L) { return L[1] === i || L[0] === i; })[0]; return L2 ? [L2[2], L2[3] + 1] : [ex, f.h - 2]; })();
      var area = { name: f.name, sub: f.sub || '', theme: f.theme, tier: a.tier || 1, lv: a.lv || 1, lvMax: a.lvMax || a.lv || 1,
        map: g.map(function (row) { return row.join(''); }), blds: f.blds || [], exits: exits, gates: {}, enc: null, spawn: spawn, logs: {}, caches: f.caches || {}, npcs: f.npcs || [],
        open: 1, interior: 1, parent: pid, floor: f.roof ? 'roof' : i + 1, floors: floors.length, roof: !!f.roof, bld: rec.base, landmark: !!rec.landmark };
      A[id] = area;
      Object.keys(f.spots || {}).forEach(function (k) { (function (L) { WD.spots[id + ':' + k] = function (G) { G.say('', L); }; })(f.spots[k]); });
    });
    a.exits = a.exits || {};
    a.exits[rec.door[0] + ',' + rec.door[1]] = [ids[0], ex, groundH - 2, { face: 'up', inside: 1 }];
    b.__in = ids[0];
    rec.ground = ids[0]; rec.all = ids;
    rec.floors = ids.filter(function (id) { return !A[id].roof; });
    rec.roof = ids.filter(function (id) { return A[id].roof; })[0] || null;
    OUT.list.push(rec);
    return rec;
  }
  function person(name, x, y, lookIdx, lines) {
    var id = 'in_' + (++npcN) + '_' + name.toLowerCase().replace(/[^a-z]+/g, '');
    var n = { id: id, p: LOOKS[lookIdx % LOOKS.length], x: x, y: y, name: name, look: 'echo', h: 14, hair: lookIdx % 8, dir: 'down' };
    WD.talk[id] = function (G) { return G.say(name, lines); };
    return n;
  }

  // a landmark, laid out by hand
  function buildLandmark(pid, a, b, spec) {
    var dp = pickDoor(a, b); if (!dp) return null;
    b.door = dp.door; if (dp.top) b.doorTop = 1;
    var dx = b.x + b.door, dy = dp.top ? b.y : b.y + b.h - 1;
    var rec = { parent: pid, b: b, base: pid + '_' + b.kind, door: [dx, dy], out: [dx, dp.top ? b.y - 1 : b.y + b.h], top: dp.top, name: spec.name, landmark: true, gate: spec.gate || null };
    var floors = spec.floors.map(function (F) {
      var g = grid(F.w, F.h);
      (F.walls || []).forEach(function (w) { for (var yy = w[1]; yy < w[1] + w[3]; yy++) for (var xx = w[0]; xx < w[0] + w[2]; xx++) g[yy][xx] = 'T'; });
      (F.rugs || []).forEach(function (r) { for (var yy = r[1]; yy < r[1] + r[3]; yy++) for (var xx = r[0]; xx < r[0] + r[2]; xx++) if (g[yy][xx] === '.') g[yy][xx] = '_'; });
      (F.trees || []).forEach(function (t) { g[t[1]][t[0]] = 'p'; });
      var blds = (F.blds || []).map(function (o) { var c = {}; Object.keys(o).forEach(function (k) { c[k] = o[k]; }); c.seed = c.seed || 1 + (o.x * 3 + o.y) % 9; c.rise = c.rise || 0; return c; });
      var npcs = [], caches = {}, spots = {};
      Object.keys(F.spots || {}).forEach(function (k) { var p = k.split(',').map(Number); g[p[1]][p[0]] = 's'; spots[k] = F.spots[k]; });
      if (F.cache) { g[F.cache[1]][F.cache[0]] = 'c'; caches[F.cache[0] + ',' + F.cache[1]] = F.cache[2]; }
      if (F.npc) { npcs.push(F.npc.npc); WD.talk[F.npc.npc.id] = F.npc.talk; OUT.androids.push({ id: F.npc.npc.id, name: F.npc.npc.name, landmark: spec.name }); }
      (F.people || []).forEach(function (P2) { npcs.push(person(P2.name, P2.x, P2.y, P2.look, P2.lines)); });
      return { g: g, w: F.w, h: F.h, name: F.name, sub: F.sub, theme: F.theme, roof: F.roof, blds: blds, npcs: npcs, caches: caches, spots: spots };
    });
    var r = assemble(pid, a, b, rec, floors, spec.links || []);
    OUT.byTag[pid + ':' + b.kind] = r;
    return r;
  }

  // any other building: floors by size, furnished by what it is, with its people and its story
  function build(pid, a, b, idx, sp) {
    var kind0 = b.kind;
    if (sp && sp.set) Object.keys(sp.set).forEach(function (k) { b[k] = sp.set[k]; });
    var dp = pickDoor(a, b); if (!dp) return null;
    var hk = pid + ':' + kind0, hasH = !!WD.doors[hk];
    var flavor = hasH && FLAVOR_DOORS[hk] ? oldLines(pid, b, kind0) : null, handler = hasH && !FLAVOR_DOORS[hk] ? hk : null;
    if (hk === 'commons:stall' && b.sign !== 'LOST AND FOUND') handler = null;
    var keeperId = KEEPER[pid + ':' + kind0 + ':' + (b.sign || '')] || KEEPER[pid + ':' + kind0];
    if (keeperId) handler = null;
    if (kind0 === 'home' && pid === 'plaza') { handler = null; flavor = null; }
    b.door = dp.door; if (dp.top) b.doorTop = 1;
    var dx = b.x + b.door, dy = dp.top ? b.y : b.y + b.h - 1, out = [dx, dp.top ? b.y - 1 : b.y + b.h];
    var N = floorsOf(b), roof = hasRoof(b, N), seed = (b.seed || 1) * 31 + idx * 7 + pid.length * 13 + b.x * 3, r = rng(seed);
    var W = Math.max(12, Math.min(b.kind === 'train' ? 30 : 21, b.w * 3)), H = b.kind === 'train' ? 8 : Math.max(9, Math.min(13, b.h * 2 + 1));
    if (sp && (sp.tag === 'clinic' || sp.tag === 'bakery')) { W = Math.max(W, 14); H = Math.max(H, 11); }
    if ((handler || keeperId) && H < 10 && b.kind !== 'train') H = 10;
    var where = compass(a, b), dname = A[pid].name.replace(/^The /, '').replace(/^Meridian /, '').replace(/ Nine$/, '');
    var label = (sp && sp.name) || LABEL[pid + ':' + kind0 + ':' + (b.sign || '')] || LABEL[pid + ':' + kind0] || (b.kind === 'pump' || b.kind === 'daemon') && b.sign && title(b.sign) || (NAMES[b.kind] ? NAMES[b.kind][nameN[b.kind]++ % NAMES[b.kind].length] : (b.kind === 'booth' || b.kind === 'stall') && b.sign ? title(b.sign).replace(/^Tickets$/, 'Ticket') + (b.kind === 'booth' ? ' Booth' : '') : b.sign ? dname + ' ' + title(b.sign) : dname + ' ' + where + ' ' + (KIND_NAME[b.kind] || title(b.kind)));
    if (b.kind === 'stall' && !b.sign) label = dname + ' Market Stall';
    if (b.kind === 'gate' && !LABEL[pid + ':' + kind0]) label = dname.replace(/^Lift /, '') + ' ' + (where.indexOf('West') >= 0 ? 'West' : 'East') + ' Gatehouse';
    var story = STORY[label] || {};
    var base = pid + '_' + (b.sign ? b.sign.toLowerCase().replace(/[^a-z0-9]+/g, '') : b.kind) + idx;
    var rec = { parent: pid, b: b, base: base, door: [dx, dy], out: out, top: dp.top, name: label, gate: null };
    function upAt(f) { return f % 2 ? [W - 3, 2] : [2, 2]; }
    var floors = [], links = [], ex = Math.floor(W / 2), total = N + (roof ? 1 : 0);
    for (var i = 1; i < total; i++) { var u = upAt(i); links.push([i - 1, i, u[0], u[1]]); }
    var home = kind0 === 'home' && pid === 'plaza';
    for (var fl = 1; fl <= total; fl++) {
      var isRoof = roof && fl === total, g = grid(W, H), blds = [], keep = {}, caches = {}, spots = {}, npcs = [];
      var clear = function (x2, y2) { keep[x2 + ',' + y2] = 1; };
      var need = [];
      if (fl === 1) { g[H - 1][ex] = 'E'; need.push([ex, H - 1]); for (var cy = H - 2; cy >= H - 4; cy--) clear(ex, cy); }
      links.forEach(function (L) { var x = L[2], y = L[3]; if (L[0] === fl - 1 || L[1] === fl - 1) { g[y][x] = L[0] === fl - 1 ? 'U' : 'V'; need.push([x, y]); clear(x, y + 1); clear(x - 1, y); clear(x + 1, y); } });
      // rooms off a corridor on the upper floors of the big buildings
      if (!isRoof && fl > 1 && W >= 15 && H >= 11 && (b.kind === 'tower' || b.kind === 'villa' || b.kind === 'board')) {
        var p1 = Math.floor(W / 3), p2 = Math.floor(2 * W / 3), wy = H - 5;
        [p1, p2].forEach(function (px) { for (var yy = 1; yy <= wy; yy++) g[yy][px] = 'T'; });
        for (var xx = 1; xx < W - 1; xx++) if (g[wy][xx] === '.') g[wy][xx] = 'T';
        [[1, p1], [p1 + 1, p2], [p2 + 1, W - 1]].forEach(function (rm) { var gx = Math.floor((rm[0] + rm[1] - 1) / 2); g[wy][gx] = '.'; clear(gx, wy - 1); clear(gx, wy + 1); });
      }
      var free = function (x2, y2, w2, h2) {
        for (var yy2 = y2; yy2 < y2 + h2; yy2++) for (var xx2 = x2; xx2 < x2 + w2; xx2++) { if (g[yy2] == null || (g[yy2][xx2] !== '.' && g[yy2][xx2] !== '_') || keep[xx2 + ',' + yy2]) return false; }
        return !blds.some(function (o) { return x2 < o.x + o.w && x2 + w2 > o.x && y2 < o.y + o.h && y2 + h2 > o.y; });
      };
      var ok = function () { return reachAll(g, blds, need); };
      var place = function (o) { if (!free(o.x, o.y, o.w, o.h)) return null; blds.push(o); if (!ok()) { blds.pop(); return null; } return o; };
      var put = function (kind, w2, h2, rise, rows, extra) {
        for (var t = 0; t < 50; t++) {
          var px2 = 1 + Math.floor(r() * (W - 1 - w2)), py2 = rows ? rows[Math.floor(r() * rows.length)] : 1 + Math.floor(r() * (H - 2 - h2));
          if (!free(px2, py2, w2, h2)) continue;
          var o = { x: px2, y: py2, w: w2, h: h2, kind: kind, seed: 1 + Math.floor(r() * 9), rise: rise || 0 }; if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
          blds.push(o); if (!ok()) { blds.pop(); continue; } return o;
        }
        return null;
      };
      var rug = function (x0, y0, w0, h0) { for (var yy = y0; yy < y0 + h0; yy++) for (var xx = x0; xx < x0 + w0; xx++) if (g[yy] && g[yy][xx] === '.') g[yy][xx] = '_'; };
      var top = [1], low = [H - 3];
      // the thing that does what the door used to do
      if (fl === 1 && (handler || home)) {
        var FC = FOCAL[b.kind] || ['terminal', 2, 1, 1], fx = Math.floor(W / 2) - Math.floor(FC[1] / 2), fy = b.kind === 'train' ? 1 : 3;
        var act = (function (key, bb) { return function (G) {
          if (home && !(G.f.ending || G.f.tuesday)) return G.say('', ['A small flat above the Plaza, swept and empty. On the inside of the door, a nameplate with nothing on it.', 'It’s been blank since the Lift. No one moved in. There was no one left to.']);
          var h = WD.doors[key || 'plaza:home']; return h ? h(G, bb) : null;
        }; })(handler, b);
        place({ x: fx, y: fy, w: FC[1], h: FC[2], kind: FC[0], seed: 3, rise: FC[3], act: act }) || put(FC[0], FC[1], FC[2], FC[3], [2, 3, 4, 5], { act: act });
      }
      if (isRoof) {
        put('wtank', 2, 2, 1, [1, 2]); put('vent', 1, 1, 0); if (r() > .3) put('vent', 1, 1, 0); if (r() > .4) put('aerial', 1, 1, 1);
        var e1 = pick(r, [['deckchair', 1, 1, 0], ['washline', 3, 1, 1], ['solar', 2, 1, 0], ['planter', 2, 1, 0]]); put(e1[0], e1[1], e1[2], e1[3]);
        if (r() > .5) { var e2 = pick(r, [['deckchair', 1, 1, 0], ['planter', 2, 1, 0], ['solar', 2, 1, 0]]); put(e2[0], e2[1], e2[2], e2[3]); }
      } else if (sp && sp.tag === 'bakery' && fl === 1) {
        place({ x: 2, y: 4, w: 5, h: 1, kind: 'bakecounter', seed: 2, rise: 1 }) || put('bakecounter', 4, 1, 1, [4, 5]); put('oven', 2, 1, 1, top); put('oven', 2, 1, 1, top); put('bread', 2, 1, 1, top); put('bread', 2, 1, 1, top); put('table', 2, 1, 0, low); put('chair', 1, 1, 0, low);
      } else if (sp && sp.tag === 'clinic' && fl === 1) {
        [[2, 1], [5, 1], [8, 1]].forEach(function (p3, i2) { place({ x: p3[0], y: p3[1], w: 2, h: 2, kind: 'bed', seed: i2 + 1, sign: i2 === 0 ? 'BED 1' : 'EMPTY' }); });
        put('desk', 2, 1, 0, [5, 6]); put('shelf', 2, 1, 1, top); put('plant', 1, 1, 0); put('chair', 1, 1, 0);
      } else if (fl === 1 && b.kind === 'tower') {   // the lobby
        place({ x: Math.floor(W / 2) - 1, y: 1, w: 2, h: 1, kind: 'lift', seed: 1, rise: 1 });
        put('mailbox', 2, 1, 1, top); put('plant', 1, 1, 0, top); put('plant', 1, 1, 0); put('sofa', 2, 1, 0, low); put('lamp', 1, 1, 1);
        rug(ex - 1, H - 6, 3, 4);
      } else if (fl > 1 && !isRoof && ['hall', 'board', 'dome', 'control', 'daemon', 'core', 'lab', 'gate', 'mast'].indexOf(b.kind) >= 0) {   // offices
        put('desk', 2, 1, 0, top); put('desk', 2, 1, 0); put('desk', 2, 1, 0); put('drawers', 2, 1, 1, top); put('chair', 1, 1, 0); put('chair', 1, 1, 0); put('plant', 1, 1, 0); put('plant', 1, 1, 0); if (r() > .3) put('noticeboard', 3, 1, 1, top); put('lamp', 1, 1, 1);
      } else if (fl > 1 && !isRoof && ['forge', 'arcade', 'shop', 'stall'].indexOf(b.kind) >= 0) {   // the family above the shop
        put('sofa', 2, 1, 0, top); put('cot', 2, 1, 0); put('kitchen', 3, 1, 1, top) || put('stove', 1, 1, 0, top); put('table', 2, 1, 0); put('chair', 1, 1, 0); put('lamp', 1, 1, 1); if (r() > .5) put('plant', 1, 1, 0);
      } else if (b.kind === 'shop' || b.kind === 'stall') {
        if (fl === 1) { put('shelf', 2, 1, 1, top); put('shelf', 2, 1, 1, top); if (W >= 15) put('shelf', 2, 1, 1, top); put('shopcounter', 3, 1, 1, [4, 5]); put('plant', 1, 1, 0); put('crate', 1, 1, 0); put('lamp', 1, 1, 1); rug(ex - 1, H - 5, 3, 3); }
        else { put('drawers', 2, 1, 1, top); put('cot', 2, 1, 0); put('table', 2, 1, 0); put('lamp', 1, 1, 1); }
      } else if (b.kind === 'ruin') {
        put('rubble', 2, 1, 0); put('rubble', 2, 1, 0); put('rubble', 1, 1, 0); if (r() > .5) put('rubble', 2, 1, 0); if (r() > .5) put('crate', 1, 1, 0);
      } else if (b.kind === 'shack') {
        if (sp && sp.tag === 'voidhouse' && fl === 1) put('kitchen', 3, 1, 1, top);
        put('cot', 2, 1, 0); put('stove', 1, 1, 0, top); put('table', 2, 1, 0); put('chair', 1, 1, 0); if (r() > .4) put('plant', 1, 1, 0); if (r() > .5) put('crate', 1, 1, 0);
      } else if (b.kind === 'booth' || b.kind === 'gate') {
        put('desk', 2, 1, 0, top); put('chair', 1, 1, 0); put('noticeboard', 3, 1, 1, top);
      } else if (b.kind === 'turret') {
        put('cot', 2, 1, 0); put('desk', 2, 1, 0, top); put('banner', 1, 1, 1, top); put('crate', 1, 1, 0);
      } else if (b.kind === 'train') {
        for (var sx = 2; sx < W - 5; sx += 6) { place({ x: sx, y: 1, w: 4, h: 1, kind: 'seats', seed: sx }); place({ x: sx, y: H - 3, w: 4, h: 1, kind: 'seats', seed: sx + 1 }); }
      } else if (b.kind === 'lab' || b.kind === 'daemon' || b.kind === 'control' || b.kind === 'core' || b.kind === 'pump') {
        put('cabinet', 1, 1, 1, top); put('cabinet', 1, 1, 1, top); put('cabinet', 1, 1, 1, top); put('terminal', 2, 1, 1); if (r() > .5) put('cabinet', 1, 1, 1);
      } else if (b.kind === 'vault') {
        put('boxes', 3, 1, 1, top); put('boxes', 3, 1, 1, top); put('crate', 1, 1, 0);
      } else if (b.kind === 'hall' || b.kind === 'board') {
        if (fl === 1) { put('bench', 2, 1, 0, low); put('bench', 2, 1, 0, low); put('plant', 1, 1, 0, top); put('plant', 1, 1, 0, top); put('banner', 1, 1, 1, top); put('banner', 1, 1, 1, top); put('lamp', 1, 1, 1); put('drawers', 2, 1, 1, top); rug(ex - 1, 5, 3, H - 6); }
        else { put('desk', 2, 1, 0, top); put('desk', 2, 1, 0); put('drawers', 2, 1, 1, top); put('chair', 1, 1, 0); put('plant', 1, 1, 0); }
      } else if (b.kind === 'dome') {
        put('desk', 2, 1, 0, top); put('desk', 2, 1, 0, top); put('shelf', 2, 1, 1, top); put('shelf', 2, 1, 1, top); put('chair', 1, 1, 0); put('chair', 1, 1, 0); put('lamp', 1, 1, 1); put('lamp', 1, 1, 1); put('noticeboard', 3, 1, 1, top, { look: ['A star chart, hand-drawn. Every star on it is a pixel somebody placed. A few have names written next to them, in pencil. One says JUNI’S.'] }); rug(ex - 2, 7, 5, 3);
      } else if (b.kind === 'mast') {
        if (!keeperId && !handler) put('radiodesk', 2, 1, 1, top); put('cabinet', 1, 1, 1, top); put('chair', 1, 1, 0); put('crate', 1, 1, 0);
      } else if (b.kind === 'arcade') {
        for (var ax = 2; ax < W - 2; ax += 2) if (!(ax >= ex - 1 && ax <= ex + 1)) place({ x: ax, y: 1, w: 1, h: 1, kind: 'arcadecab', seed: ax, rise: 1 }); put('bench', 2, 1, 0, low);
      } else if (b.kind === 'forge') {
        put('furnace', 2, 1, 1, top); put('crate', 1, 1, 0); put('shelf', 2, 1, 1, top);
      } else if (b.kind === 'school') {
        put('blackboard', 3, 1, 1, top); for (var dy2 = 5; dy2 < H - 3; dy2 += 2) for (var dx2 = 2; dx2 < W - 3; dx2 += 4) if (!(dx2 <= ex && dx2 + 2 > ex)) place({ x: dx2, y: dy2, w: 2, h: 1, kind: 'table', seed: dx2 + dy2 });
      } else if (b.kind === 'villa') {   // grander flats: a piano, a long table, a big bed
        if (fl === 1) { put('piano', 2, 1, 1, top); put('longtable', 4, 1, 0); put('chair', 1, 1, 0); put('chair', 1, 1, 0); put('sofa', 2, 1, 0, low); put('sofa', 2, 1, 0, low); put('lamp', 1, 1, 1); put('lamp', 1, 1, 1); put('plant', 1, 1, 0, top); put('plant', 1, 1, 0); put('shelf', 2, 1, 1, top); rug(ex - 2, H - 6, 5, 3); }
        else { put('bigbed', 2, 2, 0, top); put('drawers', 2, 1, 1, top); put('sofa', 2, 1, 0); put('lamp', 1, 1, 1); put('plant', 1, 1, 0); put('chair', 1, 1, 0); put('shelf', 2, 1, 1, top); put('table', 2, 1, 0); }
      } else {   // flats: somewhere to sit, sleep, eat, and something to look at
        var bedroom = r() > .5;
        put('sofa', 2, 1, 0, top); put('tv', 1, 1, 1, top); put(bedroom ? 'bigbed' : 'cot', 2, bedroom ? 2 : 1, 0); put('kitchen', 3, 1, 1, top) || put('stove', 1, 1, 0, top); put('table', 2, 1, 0); put('chair', 1, 1, 0);
        if (r() > .4) put('shelf', 2, 1, 1, top); if (r() > .4) put('plant', 1, 1, 0); put('lamp', 1, 1, 1);
        if (W * H > 180) { put('drawers', 2, 1, 1, top); put('plant', 1, 1, 0); put('chair', 1, 1, 0); if (r() > .5) put('piano', 2, 1, 1, top); }
        var rx = 2 + Math.floor(r() * (W - 8)), ry = 3 + Math.floor(r() * (H - 7)); rug(rx, ry, 3, 2);
      }
      // the person who works here, moved in from the street
      if (fl === 1 && keeperId) {
        var src = (A[pid].npcs || []).filter(function (q) { return q.id === keeperId; })[0];
        if (src) {
          put(b.kind === 'mast' ? 'radiodesk' : b.kind === 'forge' ? 'anvil' : b.kind === 'school' ? 'desk' : 'shopcounter', b.kind === 'forge' ? 1 : 3, 1, b.kind === 'forge' || b.kind === 'school' ? 0 : 1, [2, 3]);
          A[pid].npcs.splice(A[pid].npcs.indexOf(src), 1); delete src.home; delete src.hx; delete src.hy; src.dir = 'down';
          var kp = freeTile(g, blds, npcs, Math.floor(W / 2) - 2, 5); src.x = kp[0]; src.y = kp[1]; npcs.push(src);
        }
      }
      // the people who still live here
      (story.people || []).forEach(function (P2) {
        var f0 = Math.min(P2.floor || 1, N); if (f0 !== fl || isRoof) return;
        var pp = freeTile(g, blds, npcs, 2 + Math.floor(r() * (W - 4)), 3 + Math.floor(r() * (H - 6)));
        npcs.push(person(P2.name, pp[0], pp[1], P2.look || 0, P2.lines));
      });
      // notes: the old door's words on the ground floor; the building's story on its floors; the lobby directory; the view from the roof
      var notes = [];
      if (fl === 1 && flavor) notes.push(flavor);
      (story.notes || []).forEach(function (nt) { if (Math.min(nt[0], N) === fl && !isRoof) notes.push(nt[1]); });
      if (isRoof) notes.push(story.roof || [pick(r, ['From up here, ' + dname + ' is all roofs and quiet, and windows going out one by one.', 'The wind up here smells faintly of rain that was rendered once and never forgotten.', 'A long way down, somebody is walking home. From up here, you can tell they’re in no hurry.'])]);
      if (fl === 1 && !isRoof && b.kind === 'tower') {
        var dir = ['DIRECTORY.'], ppl = story.people || [];
        for (var fn = 2; fn <= N; fn++) { var who = ppl.filter(function (q) { return Math.min(q.floor, N) === fn; }).map(function (q) { return q.name.toUpperCase(); }); dir.push(fn + ': ' + (who.length ? who.join(', ') : pick(r, ['(VACANT)', '(TAPED OVER)', '(A NAME, SCRATCHED OUT)', '(UPSTREAM)']))); }
        notes.push([dir.join('  ')]);
      }
      if (!notes.length && fl === 1) notes.push(pick(r, [['The air inside is still and warm, like the room just stopped talking.'], ['A coat stand with one coat on it. The pockets are full of tickets for a Lift that left.'], ['Somebody swept in here recently. The broom is leaning by the door, waiting to be needed again.']]));
      notes.forEach(function (lines, ni) {
        for (var tn = 0; tn < 60; tn++) {
          var sx2 = ni === 0 && fl === 1 && tn < 20 ? 1 + (ex + 2 + tn) % (W - 2) : 1 + Math.floor(r() * (W - 2)), sy2 = ni === 0 && fl === 1 && tn < 20 ? H - 3 : 1 + Math.floor(r() * (H - 3));
          if ((g[sy2][sx2] !== '.' && g[sy2][sx2] !== '_') || keep[sx2 + ',' + sy2] || blds.some(function (o) { return blocks(o, sx2, sy2); }) || npcs.some(function (q) { return q.x === sx2 && q.y === sy2; })) continue;
          var was = g[sy2][sx2]; g[sy2][sx2] = 's'; if (!ok()) { g[sy2][sx2] = was; continue; }
          spots[sx2 + ',' + sy2] = lines; break;
        }
      });
      // a little something left behind on the top floor, sometimes
      if (!isRoof && fl === N && hs(seed * 3 + 1) > .5) {
        for (var tc = 0; tc < 40; tc++) { var cx2 = 1 + Math.floor(r() * (W - 2)), cy2 = 1 + Math.floor(r() * (H - 3)); if (g[cy2][cx2] !== '.' || keep[cx2 + ',' + cy2] || blds.some(function (o) { return blocks(o, cx2, cy2); }) || npcs.some(function (q) { return q.x === cx2 && q.y === cy2; })) continue; g[cy2][cx2] = 'c'; if (!ok()) { g[cy2][cx2] = '.'; continue; } caches[cx2 + ',' + cy2] = hs(seed * 5) > .7 ? { item: 'kb', n: 1 } : { item: 'byte', n: 1 + Math.floor(hs(seed * 9) * 2) }; break; }
      }
      var nm = isRoof ? label + ' · Roof' : N === 1 ? label : fl === 1 ? label + (b.kind === 'tower' ? ' · Lobby' : ' · Ground Floor') : label + ' · Floor ' + fl;
      var sub = isRoof ? 'The roof. The whole of ' + dname + ' is down there, getting quieter.' : fl === 1 ? (sp && sp.sub) || (where === 'Central' ? 'The middle of ' + dname + '.' : where + ' ' + dname + '.') : 'Floor ' + fl + ' of ' + N + '.';
      if (sp && sp.flat === fl && !isRoof) { nm = sp.flatName; sub = sp.flatSub; }
      var theme = isRoof ? 'roof' : sp && sp.theme && fl === 1 ? sp.theme : THEME_OF[b.kind] || 'flat';
      floors.push({ g: g, w: W, h: H, name: nm, sub: sub, theme: theme, roof: isRoof, blds: blds, npcs: npcs, caches: caches, spots: spots });
    }
    var rr = assemble(pid, a, b, rec, floors, links);
    if (sp) OUT.byTag[sp.tag] = rr;
    if (hk === 'upstream:hall' && A.successor) {   // the Annex is the way into the Successor: a corridor at the back, only partly drawn
      var GA = A[rr.ground], row = GA.map[0].split(''); row[ex] = 'E'; GA.map[0] = row.join(''); GA.exits[ex + ',0'] = ['successor', 1, 10, { face: 'right' }];
    }
    return rr;
  }

  // build them all
  Object.keys(A).forEach(function (pid) {
    var a = A[pid]; if (!a.blds || !a.blds.length || a.interior || a.dungeon || SKIP_AREA[pid]) return;
    var count = {};
    a.blds.slice().forEach(function (b) {
      if (!b.w) return;
      var lm = LANDMARK[pid + ':' + b.kind];
      if (lm) { try { buildLandmark(pid, a, b, lm); } catch (e) { if (window.console) console.warn('landmark', pid, b.kind, e); } return; }
      var sp = SPECIAL.filter(function (s) { return s.area === pid && s.x === b.x && s.y === b.y && s.kind === b.kind; })[0];
      var kind = sp && sp.set && sp.set.kind || b.kind;
      if (!ENTER[kind]) return;
      count[kind] = (count[kind] || 0) + 1;
      try { build(pid, a, b, count[kind], sp); } catch (e) { if (window.console) console.warn('interior', pid, b.kind, e); }
    });
  });
  // the Concourse infirmary was always a building with rooms: walking into its door goes in too
  (function () { var cb = (A.concourse && A.concourse.blds || []).filter(function (b) { return b.kind === 'clinic'; })[0]; if (cb && A.infirmary && cb.door != null) A.concourse.exits[(cb.x + cb.door) + ',' + (cb.doorTop ? cb.y : cb.y + cb.h - 1)] = ['infirmary', 12, 12, { face: 'up', inside: 1 }]; })();

  // the people the story keeps indoors
  function move(id, from, to, x, y, dir) {
    var src = A[from], dst = A[to]; if (!src || !dst) return;
    var n = (src.npcs || []).filter(function (q) { return q.id === id; })[0]; if (!n) return;
    var g = dst.map.map(function (row) { return row.split(''); }), p = freeTile(g, dst.blds, dst.npcs, x, y);
    src.npcs.splice(src.npcs.indexOf(n), 1); n.x = p[0]; n.y = p[1]; delete n.home; delete n.hx; delete n.hy; if (dir) n.dir = dir; dst.npcs.push(n);
  }
  var T = OUT.byTag;
  if (T.kesroof && T.kesroof.roof) { var KR = A[T.kesroof.roof]; move('kes', 'commons', T.kesroof.roof, KR.map[0].length - 4, Math.floor(KR.map.length / 2), 'left'); }
  // she isn't standing about up there waiting: her page brings her in, dropping down off the next roof. After it she's with Vee
  if (T.kesroof && T.kesroof.roof) (A[T.kesroof.roof].npcs || []).forEach(function (n) { if (n.id === 'kes') n.need = 'kesRoof'; });
  if (T.clinic) { var CL = A[T.clinic.ground]; move('odessa', 'halflight', T.clinic.ground, CL.map[0].length - 4, 3, 'down'); }
  if (T.pelltower) { var PL = A[T.pelltower.ground]; move('crew_pell', 'halflight', T.pelltower.ground, Math.floor(PL.map[0].length / 2) + 3, 4, 'down'); }

  /* ================= using the rooms ================= */
  // looking at things, and using the thing that does what the door used to do
  var act0 = WD.interactAt;
  WD.interactAt = function (G, id, x, y) {
    var a = A[id];
    if (a && a.interior) {
      var b = (a.blds || []).filter(function (o) { return blocks(o, x, y); })[0];
      if (b) {
        if (b.act) { b.act(G); return true; }
        if (b.look) { G.say('', b.look); return true; }
        var L = EXAMINE[b.kind]; if (L) { G.say('', [L[(b.seed || 0) % L.length]]); return true; }
      }
    }
    return act0 ? act0(G, id, x, y) : false;
  };
  // whether a door lets Vee in right now: the story may be waiting at it, or keeping it shut until its scene has played
  WD.doorGate = function (G, area, x, y) {
    var rec = OUT.list.filter(function (r) { return r.parent === area && r.door[0] === x && r.door[1] === y; })[0];
    if (!rec) return true;
    if (WD.bookDoorWaiting && WD.bookDoorWaiting(G, area, rec.b)) return false;
    var lock = WD.doorLocks && (WD.doorLocks[area + ':' + rec.b.kind + ':' + (rec.b.sign || '')] || WD.doorLocks[area + ':' + rec.b.kind]);
    if (lock && WD.bookSeen && !WD.bookSeen(G, lock)) return false;
    if (rec.gate && !rec.gate(G)) return false;
    return true;
  };

  WD.interiors = OUT;
  WD.interiorOf = function (id) { var a = A[id]; return a && a.interior ? OUT.list.filter(function (r) { return r.all.indexOf(id) >= 0; })[0] : null; };
  WD.districtOf = function (id) { var a = A[id]; return a && a.interior ? a.parent : id; };
})();
