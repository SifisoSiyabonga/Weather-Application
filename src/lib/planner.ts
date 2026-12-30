import type { Hour } from '../types';
import { isStorm } from './conditions';
import { hourOf } from './format';

export type Verdict = 'good' | 'maybe' | 'no';

export interface Plan {
  id: 'washing' | 'braai' | 'run';
  title: string;
  verdict: Verdict;
  advice: string;
}

interface Activity {
  id: Plan['id'];
  title: string;
  /** First and last hour of the day that make sense for this. */
  from: number;
  to: number;
  /** Hours in a row needed to call it a good day for it. */
  needs: number;
  suits: (hour: Hour) => boolean;
  good: (window: string) => string;
  maybe: (window: string) => string;
  no: string;
}

const isDry = (hour: Hour) => hour.rainChance < 35 && hour.rain < 0.2 && !isStorm(hour.code);

const ACTIVITIES: Activity[] = [
  {
    id: 'washing',
    title: 'Washing',
    from: 7,
    to: 17,
    needs: 4,
    suits: (h) => isDry(h) && h.isDay && h.humidity < 75 && h.wind < 40,
    good: (w) => `Hang it out ${w}.`,
    maybe: (w) => `Only a short dry spell, ${w}.`,
    no: 'It won’t dry outside.',
  },
  {
    id: 'braai',
    title: 'Braai',
    from: 12,
    to: 20,
    needs: 3,
    suits: (h) => isDry(h) && h.wind < 25 && h.temperature >= 12,
    good: (w) => `Light the fire ${w}.`,
    maybe: (w) => `Be quick, it only looks good ${w}.`,
    no: 'Cook inside for this one.',
  },
  {
    id: 'run',
    title: 'Run or walk',
    from: 5,
    to: 19,
    needs: 2,
    suits: (h) => isDry(h) && h.isDay && h.uv < 6 && h.wind < 35 && h.temperature >= 6 && h.temperature <= 27,
    good: (w) => `Head out ${w}.`,
    maybe: (w) => `Your best chance is ${w}.`,
    no: 'Better to train indoors.',
  },
];

/** The longest unbroken run of hours that pass the test. The earliest one wins a tie. */
export function longestWindow(hours: Hour[], suits: (hour: Hour) => boolean): Hour[] {
  let best: Hour[] = [];
  let run: Hour[] = [];
  for (const hour of hours) {
    run = suits(hour) ? [...run, hour] : [];
    if (run.length > best.length) best = run;
  }
  return best;
}

function windowText(window: Hour[]): string {
  const pad = (hour: number) => `${String(hour).padStart(2, '0')}:00`;
  const start = hourOf(window[0]!.time);
  return `between ${pad(start)} and ${pad(start + window.length)}`;
}

/** Plans one day. Pass only the hours that are still to come. */
export function planDay(hours: Hour[]): Plan[] {
  return ACTIVITIES.map(({ id, title, from, to, needs, suits, good, maybe, no }) => {
    const usable = hours.filter((h) => hourOf(h.time) >= from && hourOf(h.time) <= to);
    if (usable.length === 0) return { id, title, verdict: 'no', advice: 'Too late for today. Check tomorrow.' };
    const window = longestWindow(usable, suits);
    if (window.length === 0) return { id, title, verdict: 'no', advice: no };
    const verdict = window.length >= needs ? 'good' : 'maybe';
    return { id, title, verdict, advice: (verdict === 'good' ? good : maybe)(windowText(window)) };
  });
}
