import { describe, expect, it } from 'vitest';
import { hour, wholeDay } from '../test/fixtures';
import { longestWindow, planDay } from './planner';

const planFor = (id: string, hours = wholeDay()) => planDay(hours).find((plan) => plan.id === id)!;

describe('longestWindow', () => {
  it('finds the longest unbroken run', () => {
    const hours = [8, 9, 10, 11, 12, 13].map((h) => hour(h, { rainChance: h === 10 ? 80 : 0 }));
    expect(longestWindow(hours, (h) => h.rainChance < 35).map((h) => h.time.slice(11, 13))).toEqual(['11', '12', '13']);
  });

  it('returns nothing when no hour suits', () => {
    expect(longestWindow(wholeDay(), () => false)).toEqual([]);
  });
});

describe('planDay', () => {
  it('says yes to everything on a mild dry day', () => {
    expect(planDay(wholeDay()).map((plan) => plan.verdict)).toEqual(['good', 'good', 'good']);
  });

  it('gives the hours to hang out washing', () => {
    expect(planFor('washing').advice).toBe('Hang it out between 07:00 and 18:00.');
  });

  it('says no to everything on a wet day', () => {
    expect(planDay(wholeDay({ rainChance: 90, rain: 3, code: 63 })).every((plan) => plan.verdict === 'no')).toBe(true);
  });

  it('never suggests going out in a thunderstorm, even when little rain is expected', () => {
    expect(planFor('run', wholeDay({ code: 95 })).verdict).toBe('no');
  });

  it('warns when the dry spell is short', () => {
    const hours = wholeDay().map((h) => (['09', '10'].includes(h.time.slice(11, 13)) ? h : { ...h, rainChance: 80 }));
    expect(planFor('washing', hours)).toMatchObject({ verdict: 'maybe', advice: 'Only a short dry spell, between 09:00 and 11:00.' });
  });

  it('keeps runners out of strong sun', () => {
    const hours = wholeDay().map((h) => (Number(h.time.slice(11, 13)) >= 9 ? { ...h, uv: 9 } : h));
    expect(planFor('run', hours).advice).toBe('Head out between 06:00 and 09:00.');
  });

  it('says no to a braai in strong wind', () => {
    expect(planFor('braai', wholeDay({ wind: 38 })).verdict).toBe('no');
  });

  it('points to tomorrow when the day is over', () => {
    expect(planFor('washing', [hour(21), hour(22)]).advice).toMatch(/tomorrow/);
  });
});
