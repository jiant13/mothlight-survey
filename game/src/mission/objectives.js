// What the survey asks of the pilot next, read from what has been found so far. The chain runs:
// learn the near worlds, follow Saltmarsh's signals, follow the beacons, reach the Lantern,
// bring it home. Fuel and time warnings take over the second line when they matter.
import { SHIP } from '../config.js';
import { KNOWS, daysLeft } from './missionState.js';

function step(mission) {
  const k = mission.knowledge;
  if (k.lantern >= KNOWS.surveyed) return { title: 'Bring the Lantern home', detail: 'Dock with the Long Patience before it jumps.' };
  if (mission.pointed.has('lantern')) return { title: 'Reach the Lantern', detail: 'Every light points east now, past Vitrine.' };
  if (mission.pointed.has('beacon2')) return { title: 'Find the Second Light', detail: 'First Light points past the belt, to the north-east.' };
  if (mission.pointed.has('beacon1')) return { title: 'Follow Saltmarsh’s signals', detail: 'A beacon beyond Orrin, and a relay to the north.' };
  if (k.saltmarsh >= KNOWS.scanned) return { title: 'Board the derelict Saltmarsh', detail: 'Its log may say where the lights come from.' };
  return { title: 'Find out what the lights are', detail: 'Scan near worlds, survey them, follow what you learn.' };
}

export function currentObjective(mission, ship) {
  const next = step(mission);
  const days = daysLeft(mission);
  if (days < 6) return { title: next.title, detail: `${Math.ceil(days)} days until the carrier jumps. Head home.` };
  if (ship.fuel <= 0) return { title: next.title, detail: 'Tanks dry. Press T to call the carrier’s tug.' };
  if (ship.fuel < SHIP.lowFuel) return { title: next.title, detail: 'Fuel low: refuel at an ice moon, Orrin or the carrier.' };
  return next;
}
