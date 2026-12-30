export function temperature(celsius: number): string {
  const value = Math.round(celsius);
  // Rounding a small negative number gives -0, which would print as "-0".
  return `${value === 0 ? 0 : value}°`;
}

/** "2026-12-30T15:45" → "15:45" */
export const clockTime = (time: string) => time.slice(11, 16);

export function dayName(date: string, today: string): string {
  if (date === today) return 'Today';
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-ZA', { weekday: 'long', timeZone: 'UTC' });
}
