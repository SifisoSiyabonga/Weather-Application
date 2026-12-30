import type { IconName } from '../lib/conditions';

const CLOUD = 'M14 34a8 8 0 0 1 .8-15.9A11 11 0 0 1 36 20.6 6.8 6.8 0 0 1 35.5 34Z';
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315];

const Sun = ({ x = 24, y = 24, r = 8 }) => (
  <g className="icon-sun" transform={`translate(${x} ${y})`}>
    <circle r={r} />
    {RAYS.map((angle) => (
      <path key={angle} d={`M0 ${-r - 4}V${-r - 8}`} transform={`rotate(${angle})`} />
    ))}
  </g>
);
const Moon = ({ shift = '' }) => <path className="icon-moon" transform={shift} d="M33 28.5A12.5 12.5 0 0 1 19.5 15a12.5 12.5 0 1 0 13.5 13.5Z" />;
const Cloud = ({ up = 0 }) => <path className="icon-cloud" transform={`translate(0 ${-up})`} d={CLOUD} />;
const Drops = ({ d }: { d: string }) => <path className="icon-rain" d={d} />;

const ICONS: Record<IconName, React.ReactNode> = {
  sun: <Sun />,
  moon: <Moon />,
  partly: <><Sun x={31} y={17} r={6} /><Cloud up={-3} /></>,
  'partly-night': <><Moon shift="translate(12 -7) scale(.8)" /><Cloud up={-3} /></>,
  cloud: <Cloud up={2} />,
  fog: <><Cloud up={7} /><path className="icon-fog" d="M12 34h24M16 40h16" /></>,
  drizzle: <><Cloud up={6} /><Drops d="M18 34v3M25 37v3M32 34v3" /></>,
  rain: <><Cloud up={6} /><Drops d="M18 33l-2 7M25 33l-2 7M32 33l-2 7" /></>,
  snow: <><Cloud up={6} /><path className="icon-snow" d="M17 36h.01M24 40h.01M31 36h.01" /></>,
  storm: <><Cloud up={6} /><path className="icon-bolt" d="M26 28l-6 8h5l-2 7 7-9h-5l2-6Z" /></>,
};

/** Decorative: the words next to it always say the same thing. */
export const WeatherIcon = ({ name, size = 32 }: { name: IconName; size?: number }) => (
  <svg className="weather-icon" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">{ICONS[name]}</svg>
);
