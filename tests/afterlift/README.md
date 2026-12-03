# Afterlift tests

The story is the book (`_story/afterlift-book.md`, built into `assets/js/meridian-book.js` by `_story/build_book.py`),
staged by the cutscene direction file (`_story/afterlift-cutscenes.md`, built into `assets/js/meridian-cuts.js` by `_story/build_cuts.py`).
Browser scripts drive the game in headless Chrome through `window.__quest` (a small test hook in `rpg.js`).

| Script | What it checks |
|---|---|
| `book.js` | The book alone, in node: every page renders with no template or `[if]` left over, every choice goes to a real page, the three gates pick the right ending for each rule, and 6,000 random readers reach all 20 endings |
| `bookplay.py first\|last\|alt` | The book inside the game: every page's trigger (person, door, spot, wagon) exists on the map, then a full run page to page with fights won and choices taken, through an ending's finale to the end screen |
| `stage_dump.js` | Writes the book as a play for review: every line with its speaker (and how the speaker was worked out), every action a sprite performs. `node tests/afterlift/stage_dump.js assets/js > play.txt`. Fix a wrong speaker in `meridian-stage.js` (OVERRIDE: a paragraph's first words → who says it; ALIAS: a stranger the page later names) |
| `play.py` | Engine walk-through of the Plaza and Commons (menus, atlas, puzzles) |
| `dgt.py` | Enters a dungeon from the Sprawl, throws the switches, clears the boss |
| `sprawl.py` / `travel.py` | Walks out onto the Sprawl, rides the Packet, travels between districts |
| `mech.py` / `party.py` | A boss fight with statuses and mechanics; the party menu |
| `radar.py` / `guide.py` / `news.py` | The objective box, story marks and radar |
| `title.py` / `music.py` / `bestiary.py` | Title screen, soundtrack, bestiary |
| `interiors.py` | Every building (87: towers, houses, shops, the six landmarks, labs, vaults, carriages…) enterable, with every floor, stair, roof, note, cache and resident reachable; every main-story objective reachable (`reach.js`); three buildings climbed on foot; each indoor story place walked to with key presses only (`walker.js`) until its page plays; each landmark's android reached on foot, asked for its site, and its leave-the-game warning shown before the link; a shut door (the Ledger Hall before Okoye) stays shut; a page waiting at a door (the Core) plays at the door. `QUICK=1` stops after the static checks; `SKIP_STORY=1` skips the long walks |
| `validate.js` / `dungeons.js` | Static checks: every area reachable; every dungeon switch, cache and secret reachable |

Run everything: `sh tests/afterlift/run_all.sh`

Rebuild the story data after editing the book or the direction file:

```
python3 _story/build_book.py
python3 _story/build_cuts.py
```
