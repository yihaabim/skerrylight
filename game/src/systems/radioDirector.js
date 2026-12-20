// Radio calls: the keeper on Varra, the coxswain of the Isla Dean and Caird tower talk in
// response to what happens — a boat lit or lost in the dark, a light relit, the Morran closing,
// fuel at bingo — with the session's real numbers in every line.
import { CREW } from './crewRoster.js';
import { formatDistance, formatClock } from '../core/units.js';

export function createRadio() {
  const radio = { current: null, log: [] };

  radio.say = function say(who, text, time, hold = 9) {
    radio.current = { who: CREW[who], key: who, text, time, until: time + hold };
    radio.log.push(radio.current);
    if (radio.log.length > 30) radio.log.shift();
  };

  radio.update = function update(time) {
    if (radio.current && time > radio.current.until) radio.current = null;
  };

  return radio;
}

/** Standard calls, built from the session's own numbers. */
export const CALLS = {
  briefing: (def) => ['tower', `Petrel 4, Caird. ${def.brief}. The Morran is behind them — keep your lamp low.`],
  boatLit: (boat, mark, m) => ['coxswain', `Petrel, ${boat} — we have ${mark} in your light, ${formatDistance(m)} off. Keep it on us.`],
  boatDark: (boat, setM) => ['coxswain', `${boat} — we've lost you. She's setting ${Math.round(setM)} m off the fairway.`],
  boatHome: (boat, t) => ['tower', `${boat} is inside the pier at ${formatClock(t)}. Well done, Petrel.`],
  aground: (boat) => ['tower', `Mayday relay — ${boat} is on the reef. Lifeboat launching.`],
  relit: (light, legs) => ['keeper', `${light} is burning. She'll carry legs ${legs} of the Sound — go get your boats.`],
  galeClose: (dist, eta) => ['tower', `Petrel 4, the Morran is ${formatDistance(dist)} from the strip — ${formatClock(eta)} to the front.`],
  bingo: (min) => ['tower', `Petrel 4, Caird: you're at bingo. ${min} minutes to the reserve.`],
};
