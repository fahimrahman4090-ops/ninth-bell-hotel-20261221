# The Ninth Bell Hotel

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/fahimrahman4090-ops/ninth-bell-hotel-20261221/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/fahimrahman4090-ops/ninth-bell-hotel-20261221/reward.svg)

A grand-hotel escape-room browser game. Nine rooms, nine wardens, twenty-seven
locks between you and the morning. Solve each room's core puzzles to unlock the
next door, gather postmark relics, spend clue tokens on upgrades, and ring the
Ninth Bell before your time runs out.

Plain static site: `game/index.html` plus ES modules in `game/src/`
(`main.js`, `data.js`, `scene.js`, `audio.js`). No libraries, no network, no
external fonts or images — every scene is drawn on canvas, every sound is a
WebAudio oscillator blip. Works offline; progress saves to `localStorage`.

## Counts

- **9 rooms**, each with its own palette, illustrated canvas interior
  (furniture, props, chandelier, arched window, warden portrait figure),
  lore line and a warden with dialogue:
  Lobby of Wet Umbrellas, Breakfast Conservatory, Lift Shaft Chapel,
  Sunken Archive, Observatory Roof, Boiler Cathedral, Mirror Ballroom,
  Clockwork Nursery, The Ninth Bell.
- **27 puzzles** (3 per room; 2 core + 1 bonus, the final door is core too),
  across 9 mechanics: 4-digit code locks (keypad), bell sequences, three-dial
  locks, colour wiring, counterweight weighing, Caesar ciphers, wallpaper
  patterns, mirror-angle light beams, and inventory item locks.
  Every clue is discoverable in-game: solving a puzzle writes the next clue
  into the journal, and the puzzle card itself shows its journal clue.
- **24 collectible relics** (postmarks and hotel keepsakes) hidden as glints
  in the room scenes; click to collect (+50 score, +1 clue token).
- **18 upgrades** bought with clue tokens earned from puzzles and relics:
  Keen Eye, Warm Tea, Deep Pockets, Warden's Favour, Slow Clock, Second Wind,
  Brass Compass, Quiet Shoes, Master Keyring, Lantern Oil, Ledger Margin,
  Bell Polish, Fern Charm, Eel Gloves, Star Ink, Coal Shovel, Dance Lessons,
  Nanny's Lullaby.
- **3 difficulties**: Gentle (60:00, unlimited hints), Classic (45:00,
  9 hints), Nightmare (25:00, 3 hints, harsh score/time penalties).
- **Endless mode**: procedurally remixed locks (codes, sequences, dials,
  wiring, weights, patterns and mirror angles re-rolled per level) with
  shrinking time and rising level; finishing offers the next level.

## Systems

- Room progression: core puzzles unlock the next room (+250); map panel shows
  per-room puzzle/relic progress and lets you revisit unlocked rooms.
- Inventory bar (6 slots, 10 with Deep Pockets): each room yields an item
  (Brass Key … Bell Rope) used on item locks.
- Journal/clue log, hint system (token cost, difficulty-limited), timer,
  score, wrong-answer penalties, room-complete unlock fanfare, final escape
  and time-out endings with full stats.
- Sound: WebAudio blips and bells, mutable from the room screen.
- Save/continue via `localStorage`.

## Controls

- Mouse/touch: click glowing numbered hotspots and relic glints in the scene,
  or use the puzzle list; click inventory items to select them.
- Keyboard: `1`–`3` open the room's puzzles, `M` map, `J` journal,
  `U` upgrades, `←`/`→` move between unlocked rooms, `Esc` closes panels,
  `Enter` submits code/cipher answers.

## Screenshot states

Deterministic states via query params (see `shots.json`):

- `game/index.html?shot=title&seed=7` — title art and mode select (cover)
- `game/index.html?shot=room&seed=7` — mid-game Sunken Archive, journal open
- `game/index.html?shot=puzzle&seed=7` — final-door warden puzzle close-up
- `game/index.html?shot=map&seed=7` — map/upgrades screen in endless mode
