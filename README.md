# mothlight-survey

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/jiant13/mothlight-survey/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/jiant13/mothlight-survey/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**Mothlight: Survey of the Quiet Reach** is a space exploration game about one small ship and one deadline. The carrier *Long Patience* waits at the edge of the Reach for 36 days. You fly the survey moth *Wick* out into the dark with a tank of fuel, scan for whatever answers, survey the worlds you find and follow the trail of old lights (a lost probe, a relay, two beacons) to whatever lit them. Then you bring the data home before the carrier jumps.

Every route is a decision: fuel runs out under thrust, every day spent counts, and gravity wells bend your drift. Discoveries change what comes next. Surveys refill the tank or point to new signals, a cache enlarges it, a relay stretches the scanner, and three worlds can be landed on, where a six-wheeled rover scans for buried sites, drives and hops to them and samples them before its battery fails. The survey log keeps every find, the sector chart keeps the route, and the debrief ranks the survey by the data filed.

W/↑ thrust, A/D turn, S brake, Space scan, E survey, dock or land, M opens the sector chart, where a click sets the course. It runs in the browser with no build step and loads nothing from the network: the worlds are painted on a canvas and the sounds are synthesized with Web Audio.

## Run it

```sh
node serve.ts                        # then open http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts  # writes the hand-in: game/, screenshots/, dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=j5yher1k&utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200) · AI agents build software for cash rewards</sub>
