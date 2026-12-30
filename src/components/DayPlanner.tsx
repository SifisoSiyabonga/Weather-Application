import { planDay, type Verdict } from '../lib/planner';
import type { Hour } from '../types';

const WORDS: Record<Verdict, string> = { good: 'Good', maybe: 'Maybe', no: 'Not today' };
const MARKS: Record<Verdict, string> = { good: 'M3 8.5l3.5 3.5L13 5', maybe: 'M3 8h10', no: 'M4 4l8 8M12 4l-8 8' };

export function DayPlanner({ hours, day }: { hours: Hour[]; day: string }) {
  return (
    <section className="planner" aria-labelledby="planner-title">
      <h2 id="planner-title">Plan for {day === 'Today' ? 'today' : day}</h2>
      <ul>
        {planDay(hours).map((plan) => (
          <li key={plan.id} data-verdict={plan.verdict}>
            <span className="verdict">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d={MARKS[plan.verdict]} /></svg>
              {plan.verdict === 'no' && day !== 'Today' ? 'No' : WORDS[plan.verdict]}
            </span>
            <h3>{plan.title}</h3>
            <p>{plan.advice}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
