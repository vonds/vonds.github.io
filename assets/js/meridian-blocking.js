/* Afterlift: blocking. Where everyone stands and moves in each cutscene, shot by shot, taken from the picture column of
   _story/afterlift-cutscenes.md. The director runs a shot's blocking at the moment that shot starts (start: before shot 1).
   Commands (one string each):
     Name @x,y [dir]       put Name at a tile in this district (Name @+2,-1 is relative to Vee). Vee too: vee @11,14
     Name > x,y | > +dx,+dy | > vee | > Other     walk there (to Vee or to Other: stopping with one clear tile between them)
     Name face up|down|left|right|vee|Other       turn
     Name pose lie|sit|kneel|stand                 pose (stand clears it)
     Name leave | Name out                         walk off | vanish
     Name emote !|?|...|note|anger|tear [hop]      a bubble over their head
     cam x,y | cam Name | cam off                  point the camera somewhere else for a while
     grey Name | wait ms
   Plaza landmarks: the bench x 9–13, y 14 (Lio sits at 11, the left end is saved, Vee sits at 13); the fountain x 14–17, y 12–13;
   the east gate x 31, y 9–10; kiosks at 12,6 / 23,7 / 19,11. Elsewhere positions are relative to Vee. */
window.AfterliftBlocking = {
  'CS-01': {   // Vee wakes on the bench; Wren, back turned, at the fountain
    start: ['vee @11,14 down', 'vee pose lie', 'Wren @17,11 up', 'cam 14,12'],
    3: ['cam off', 'vee pose sit', 'wait 400'],
    4: ['Wren face left', 'Wren emote ! hop', 'wait 500', 'Wren face vee'],
    5: ['Wren > 13,12', 'Wren face vee', 'vee face Wren'],
    6: ['cam 30,10', 'wait 2200', 'cam off'],
    8: ['vee pose stand', 'vee face down'],
    9: ['Wren face left', 'wait 300', 'Wren > 17,11', 'Wren face up']
  },
  'CS-02': {   // the drone sweeps the stalls; the stallholder behind her counter
    start: ['Stallholder @+3,-2 down', 'Drone @+7,-2 left'],
    1: ['Drone > +4,-2', 'Drone face left'],
    2: ['Stallholder emote anger hop'],
    3: ['grey Stallholder', 'Stallholder face vee'],
    5: ['Drone > +10,-3', 'Drone out'],
    6: ['Stallholder face vee', 'vee face Stallholder']
  },
  'CS-03': {   // Lio on the right half of the bench; Vee arrives from the left and takes the staying side
    start: ['Lio @11,14 down', 'Lio pose sit', 'vee @6,14 right'],
    1: ['vee > 13,13', 'vee @13,14 down', 'vee pose sit'],
    5: ['Lio face right'],
    7: ['vee pose stand', 'vee > 13,12', 'Lio face down']
  },
  'CS-04': {   // the Ledger Hall: the Eraser on the floor, then Okoye at the shelves
    3: ['Okoye @+2,-2 left', 'Okoye > +-2,-2', 'Okoye face vee'],
    5: ['Okoye face vee', 'vee face Okoye']
  },
  'CS-05': {   // evening windows; Lio runs in from the right; Teodor on his balcony
    start: ['vee face up'],
    2: ['Lio @+6,-1 left', 'Lio > +2,-1', 'Lio face vee'],
    4: ['Teodor @+-3,-3 down'],
    5: ['Lio > +6,-1', 'Lio out']
  },
  'CS-06': {   // the Plaza at night: only the fountain and Wren
    start: ['Wren @17,11 up', 'vee @12,10 right', 'cam 15,12'],
    2: ['cam off', 'Wren face vee', 'Wren > 15,11', 'vee > 13,11', 'vee face Wren', 'Wren face vee'],
    '4b': ['Wren face up']
  },
  'CS-07': {   // two cables in the tunnel wall; Kade beside them
    start: ['Kade @+2,-2 down', 'vee face Kade'],
    2: ['Kade face vee'],
    '6a': ['Kade face up']
  },
  'CS-08': {   // the Core: Kade with his palm on the wall
    3: ['Kade @+2,-2 up', 'wait 400'],
    5: ['Kade face vee', 'vee face Kade']
  },
  'CS-09': {   // the clinic: Odessa at her chart
    start: ['Odessa @+2,-2 up'],
    1: ['Odessa face vee'],
    5: ['Odessa > vee', 'Odessa face vee']
  },
  'CS-10': {   // a tower lobby; Pell counting flats on a slate
    start: ['Pell @+3,-2 up'],
    2: ['Pell pose kneel', 'Pell face vee'],
    '5a': ['Pell pose stand', 'Pell leave']
  },
  'CS-11': {   // every kiosk; Vee looks from one to the next
    1: ['Gus @+3,-1 up'],
    2: ['cam 19,11', 'wait 700', 'cam off'],
    4: ['vee face up', 'wait 500', 'vee face left', 'wait 500', 'vee face right'],
    '5a': ['Wren @17,11 vee', 'vee > 30,10', 'vee face right']
  },
  'CS-12': {   // Ash at the Keep gate with her clipboard; Rook shuts the gate
    start: ['Ash @+2,-2 down'],
    3: ['Ash face vee'],
    '4a': ['vee > +6,0', 'vee > +-6,0'],
    5: ['Rook @+4,-3 up', 'Rook emote ...']
  },
  'CS-13': {   // the platform under the tether: Kes with the list
    6: ['Kes @+2,-2 down'],
    7: ['Kes pose kneel', 'Kes face down']
  },
  'CS-14': {   // reading the list till dawn on the platform, Kes asleep on his shoulder
    '1a': ['vee pose sit', 'Kes @+2,0 left', 'Kes pose sit', 'wait 1500', 'Kes emote ...'],
    '1b': ['vee > +0,-2', 'vee face up'],
    '2b': ['Kes face up']
  },
  'CS-15': {   // the Plaza, brighter; Lio on the bench; then Vee's room
    '2b': ['Wren @17,11 up', 'Wren emote !'],
    3: ['Lio @11,14 down', 'Lio pose sit', 'vee @13,12 down', 'Lio face vee'],
    7: ['vee pose sit', 'cam 28,4', 'wait 1500', 'cam off']
  },
  'CS-16': {   // the morning Plaza; the Patchwork; Void walks up the street
    1: ['Man @+2,0 left', 'Man face vee'],
    3: ['Wren @+2,-2 down'],
    4: ['Marrow @+2,-2 down', 'Arlo @+4,-3 left', 'Girl @+6,-3 left'],
    5: ['Void @+0,-7 down', 'Void > +0,-3', 'Arlo face down', 'Girl face down'],
    6: ['grey Void'],
    7: ['Void face vee', 'vee face Void'],
    9: ['Void emote anger'],
    10: ['Void > +0,-4', 'Void face vee'],
    11: ['Void leave']
  },
  'CS-17': {   // three in the morning: Vee sweeping round the fountain, Wren on the rim
    start: ['vee @13,14 right', 'Wren @15,11 down', 'Wren pose sit'],
    1: ['vee > 18,14', 'vee > 18,11', 'vee face Wren'],
    5: ['vee > 13,11', 'vee > 13,14']
  },
  'CS-18': {   // the Stacks: Ines at the help desk; Void on the floor, reading
    2: ['Ines @+2,-2 down'],
    3: ['Void @+3,-3 down', 'Void pose sit'],
    4: ['vee > +2,-1', 'Void face vee'],
    '5b': ['Void pose sit'],
    '6a': ['Void pose stand', 'Void leave']
  },
  'CS-19': {   // Piper's booth in the Upper Ring
    start: ['Piper @+2,-2 down'],
    3: ['Piper emote tear'],
    5: ['Piper face vee'],
    '6b': ['Piper emote note hop']
  },
  'CS-20': {   // the tether ladder: Rook brings a man down; Ines kneels by him
    2: ['Rook @+3,-4 down', 'Rook > +3,-2', 'Teo @+3,-1 down', 'Teo pose lie'],
    3: ['Ines @+1,-1 down', 'Ines pose kneel'],
    4: ['Ines face vee'],
    6: ['Rook face Ines']
  },
  'CS-21': {
    4: ['Dray @+5,-3 down', 'Dray face vee']
  },
  'CS-22': {   // the Deep: Void with the lamp; the door; the crash frame
    1: ['Void @+0,-5 down', 'Void > +0,-2'],
    '2a': ['Void pose sit'],
    3: ['Void pose stand', 'Void face up'],
    5: ['vee > +0,-3'],
    9: ['Void @+0,2 up', 'vee face Void'],
    11: ['Void > vee', 'Void leave']
  },
  'CS-23': {   // the west room: Vee alone with the recording
    4: ['vee face up'],
    '7a': ['vee face up', 'vee emote ...']
  },
  'CS-24': {   // Wren knows
    start: ['Wren @+2,-2 up'],
    '1a': ['Wren face vee', 'Wren emote !'],
    '1b': ['Wren face vee'],
    3: ['Odessa @+5,-1 left', 'wait 500', 'Odessa face right', 'Odessa leave']
  },
  'CS-25': {   // the bench at night with a recorder; Wren keeps her distance at the fountain
    start: ['vee @13,14 down', 'vee pose sit', 'Wren @15,11 down'],
    '2a': ['Wren > 11,13', 'Wren @10,14 down', 'Wren pose sit'],
    '2b': ['Wren face up']
  },
  'CS-26': {   // Cold Storage: Mara stands in the vault
    1: ['Mara @+0,-3 down'],
    5: ['Mara > +0,-2'],
    7: ['Mara > vee', 'grey Mara', 'Mara out'],
    8: ['Wren @+2,-2 down'],
    9: ['Wren face right']
  },
  'CS-27': {   // Hester's flat: Arlo on the floor with his notebook; Void in the doorway
    1: ['Arlo @+2,-2 down', 'Arlo pose sit', 'Hester @+-2,-2 down', 'Hester pose sit'],
    3: ['Void @+0,3 up'],
    5: ['Void > +2,1', 'Void face vee'],
    '6a': ['Void > Hester', 'Void face Hester'],
    '7b': ['Hester face up']
  },
  'CS-28': {   // Void in a Patchwork doorway, back to camera; the height marks
    1: ['Void @+0,-3 up'],
    2: ['Void > +-3,-3', 'Void > +3,-3', 'Void face up'],
    3: ['vee > +0,-2', 'vee face up'],
    '5b': ['Void leave']
  },
  'CS-29': {   // the Watchdog stamps each companion; Vee
    2: ['Watchdog @+0,-3 down'],
    3: ['Watchdog face vee'],
    '6a': ['vee > +0,-5'],
    '7b': ['Watchdog pose lie']
  },
  'CS-31': {   // Upstream: the WELCOME HOME bench
    2: ['vee pose sit'],
    5: ['Passerby @+4,-2 left', 'Passerby > +-4,-2', 'Passerby out'],
    6: ['Ansel @+3,-2 left']
  },
  'CS-32': {   // Ilse by the placeholder garden
    1: ['Ilse @+3,-2 left'],
    2: ['vee face Ilse'],
    3: ['Ilse emote !'],
    6: ['Ilse pose sit']
  },
  'CS-33': {   // the Annex: Corvin at his desk
    1: ['Corvin @+0,-3 down'],
    4: ['Corvin > +0,-4', 'Corvin face up'],
    6: ['Corvin face vee'],
    7: ['Corvin pose sit'],
    8: ['vee pose sit']
  },
  'CS-34': {   // Tally on the platform with his suitcase; then Lio on the bench in the coat
    1: ['Tally @+2,-2 down', 'Tally pose sit'],
    '4a': ['Tally emote note hop'],
    5: ['Lio @11,14 down', 'Lio pose sit']
  },
  'CS-35': {
    1: ['Sorter @+0,-3 down'],
    '2a': ['Sorter > +3,-3'],
    12: ['Ilse @+3,-2 down']
  },
  'CS-36': {   // telling Wren at the fountain
    start: ['Wren @15,11 down', 'vee @15,9 down'],
    5: ['vee face Wren'],
    8: ['Wren face up']
  },
  'CS-37': {
    1: ['Morrow @+2,-2 down', 'Morrow pose sit', 'Rook @+-2,-1 right', 'Rook face Morrow', 'wait 500', 'Rook face vee'],
    3: ['PID 1 @+0,-3 down']
  },
  'CS-38': {   // the boot sector: Void waiting; the fight; the wall
    1: ['Ansel @+2,-2 down'],
    4: ['Void @+0,-3 down'],
    7: ['vee @+-1,0 up', 'vee pose sit', 'Void @+2,0 up', 'Void pose sit'],
    '8a': ['Void pose stand', 'vee pose stand', 'Void face vee', 'Void leave', 'vee > +0,-4'],
    '8b': ['Void > vee', 'Void out'],
    '9c': ['Void out']
  },
  'CS-39': {
    '5b': ['Odessa @+2,0 left', 'Odessa > vee', 'Odessa face vee']
  },
  'CS-40': {
    1: ['End of Life @+0,-3 down'],
    4: ['End of Life out']
  },
  'CS-41': {
    2: ['vee > +0,-1', 'vee face up'],
    3: ['Morrow @+3,-1 up']
  },
  'CS-42': {
    '3a': ['Wren @+2,0 left']
  },
  'CS-43': {
    2: ['Void @+2,-2 down', 'Void face vee']
  },
  'CS-44': {
    1: ['Okoye @+2,-2 down'],
    2: ['Wren @15,11 down'],
    4: ['Kes @+2,-1 left', 'Kes pose sit', 'vee pose sit'],
    5: ['Ash @+2,-2 down'],
    '6b': ['Moth @+2,-2 down', 'Moth pose sit']
  },
  'CS-45': {
    2: ['Teodor @+-3,-3 down']
  },
  'CS-46': {
    1: ['Piper @+2,-2 down']
  },
  'CS-49': {   // Wren's walk: from the gate out to the sea wall, and back
    1: ['Wren @29,10 right', 'vee @27,10 right'],
    2: ['Wren > 31,9', 'vee > 31,11'],
    9: ['Wren face left'],
    11: ['Wren @17,11 up']
  },
  'CS-47': {   // Corvin on the staying side; Lio at the other end
    start: ['Corvin @13,14 down', 'Corvin pose sit', 'Lio @11,14 down', 'Lio pose sit', 'vee @13,11 down'],
    '3a': ['Lio face right'],
    '3b': ['Corvin @12,14 down', 'Corvin pose sit', 'vee > 13,13', 'vee @13,14 down', 'vee pose sit']
  },
  'CS-48': {
    '3a': ['vee @13,14 right', 'vee > 18,14', 'vee > 18,11'],
    '3b': ['vee @12,14 down', 'vee pose lie']
  },
  'E01': {   // the bench on the last night
    start: ['Lio @11,14 down', 'Lio pose sit', 'Ilse @9,14 down', 'Ilse pose sit', 'Corvin @15,15 up', 'vee @13,14 down', 'vee pose sit', 'Wren @15,11 down'],
    2: ['Void @16,12 down', 'Void pose sit']
  },
  'E03': {
    '2a': ['Lio @11,14 down', 'Lio pose sit', 'vee @13,14 down', 'vee pose sit'],
    '2b': ['Gus @+2,-1 left', 'Gus > vee'],
    '2c': ['vee > +3,0', 'vee > +-3,0']
  }
};
