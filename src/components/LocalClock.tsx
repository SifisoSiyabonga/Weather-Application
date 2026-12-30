import { useEffect, useState } from 'react';

/** The time at the place being shown, which may not be the time on this device. */
export function LocalClock({ timezone }: { timezone: string }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <time>{now.toLocaleTimeString('en-ZA', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hour12: false })}</time>;
}
