# Tidelock — 3 Locks, 24 Shifts

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/adeputra403/tidelock/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/adeputra403/tidelock/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

You are the keeper of a tidal lighthouse pump room, and the flood is coming
in. The rising water is the clock and the puzzle order at once: what the
tide covers, you lose; what it floats up, you can use. Escape through three
locks before the room drowns — in 24 generated shifts, each one provably
solvable.

One room, one frame: a brass key for Lock A, a dial whose code hides in a
calendar's red circle for Lock B, and a keypad whose code is written on the
flood plaques for Lock C. Brine, the lighthouse cat, climbs as the water
rises and stares at the next thing you need when you stall. Every shift
rearranges the room's clues, and a solver proves each one escapable before
you ever see it.

- 3 locks: brass key, 3-dial code, 4-digit keypad — with a clue hidden in
  plain sight for each.
- 24 seeded shifts generated and machine-verified solvable (solution path
  timed at 1.5 s per click, inside 60% of the flood clock).
- A living tide: four water levels that drown floor items, float the barrel
  to new shelves, and set the order you must solve in.
- Inventory of 8 finds, a pump that buys time once, and a casebook of named
  clues with badges across all 24 shifts.

Controls: click hotspots to search and use · click an inventory item, then
its target · dial: click +/− · keypad: click digits · P pump · H hint from
Brine · R restart shift.

Play: `node serve.ts` then open http://localhost:8080 (static files in
`game/`, no network needed). Entry program: `node main.ts` with
`MAKEFUN_OUTPUT_DIR` set. Screenshot scenes:
`?shot=hero|dial|flood|casebook`.
