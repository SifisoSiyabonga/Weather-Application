import { useEffect } from 'react';
import { useStored } from './useStored';

type Theme = 'light' | 'dark';
const isTheme = (value: unknown): value is Theme | null => value === null || value === 'light' || value === 'dark';
const deviceTheme = (): Theme => (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

/** Follows the device until the reader picks a theme. */
export function useTheme() {
  const [chosen, setChosen] = useStored<Theme | null>('skysense:theme', null, isTheme);
  const theme = chosen ?? deviceTheme();

  useEffect(() => {
    if (chosen) document.documentElement.dataset.theme = chosen;
  }, [chosen]);

  return { theme, toggleTheme: () => setChosen(theme === 'dark' ? 'light' : 'dark') };
}
