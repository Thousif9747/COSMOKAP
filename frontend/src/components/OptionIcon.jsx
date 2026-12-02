// Professional healthcare-style SVG icons for survey options (no emojis).
// Resolved by option `value`; unknown values fall back to a neutral dot.

function G({ children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      {children}
    </svg>
  );
}

const GLYPHS = {
  user: <G><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.2-3.4 3.9-5 7-5s5.8 1.6 7 5" /></G>,
  users: <G><circle cx="9" cy="8" r="3" /><path d="M3.5 19c1-2.8 3-4.2 5.5-4.2s4.5 1.4 5.5 4.2" /><circle cx="16.5" cy="9" r="2.4" /><path d="M15.5 14.6c2.4.1 4.1 1.4 5 3.9" /></G>,
  drop: <G><path d="M12 3.5c3.2 4 6 7.2 6 10.4a6 6 0 1 1-12 0C6 10.7 8.8 7.5 12 3.5z" /></G>,
  sun: <G><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19" /></G>,
  moon: <G><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></G>,
  scale: <G><path d="M12 4v16M7 20h10M12 6l-5 2 5-2 5 2" /><path d="M4 13l3-5 3 5a3 3 0 0 1-6 0zM14 13l3-5 3 5a3 3 0 0 1-6 0z" /></G>,
  leaf: <G><path d="M5 19C5 9 12 4 20 4c0 8-5 15-15 15z" /><path d="M5 19c3-5 7-9 11-11" /></G>,
  calendar: <G><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></G>,
  clock: <G><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></G>,
  hourglass: <G><path d="M6 3.5h12M6 20.5h12M7.5 3.5c0 5 4.5 5.5 4.5 8.5s-4.5 3.5-4.5 8.5M16.5 3.5c0 5-4.5 5.5-4.5 8.5s4.5 3.5 4.5 8.5" /></G>,
  pulse: <G><path d="M3 12h4l2.5-6 4 12 2.5-6H21" /></G>,
  pill: <G><rect x="4" y="9" width="16" height="7" rx="3.5" transform="rotate(-35 12 12)" /><path d="M9.5 14.5l5-5" /></G>,
  tube: <G><path d="M9 3.5h6M10 3.5V9l-2.5 9.5a2 2 0 0 0 2 2.5h5a2 2 0 0 0 2-2.5L14 9V3.5" /><path d="M10 14h4" /></G>,
  shield: <G><path d="M12 3l7.5 3v5.5c0 4.5-3 8-7.5 9.5-4.5-1.5-7.5-5-7.5-9.5V6z" /><path d="M9 11.5l2.2 2.2L15.5 9.5" /></G>,
  spark: <G><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /><path d="M18.5 15.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" /></G>,
  face: <G><circle cx="12" cy="12" r="8.5" /><path d="M9 10h.01M15 10h.01M8.5 15.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8" /></G>,
  location: <G><path d="M12 21s6.5-5.6 6.5-10.5A6.5 6.5 0 1 0 5.5 10.5C5.5 15.4 12 21 12 21z" /><circle cx="12" cy="10.5" r="2.3" /></G>,
  chart: <G><path d="M4 20V4" /><path d="M4 20h16" /><path d="M8.5 16v-5M13 16V8M17.5 16v-3" /></G>,
  bed: <G><path d="M3 18v-8M3 14h18v4" /><path d="M3 14v-2.5A2.5 2.5 0 0 1 5.5 9H11v5" /><circle cx="6.5" cy="11" r="1" /></G>,
  food: <G><path d="M7 3.5V11a2.5 2.5 0 0 0 5 0V3.5M9.5 3.5V6M17 3.5c-2 0-2.8 3-2.8 6v3.5h2.8V21M17 13h2.8" /></G>,
  cup: <G><path d="M6 4h12l-1.2 15a2 2 0 0 1-2 1.8h-5.6a2 2 0 0 1-2-1.8z" /><path d="M18 8h1.5a2.5 2.5 0 0 1 0 5H17.5" /></G>,
  muscle: <G><path d="M7 8v8M17 8v8M7 12h10" /><path d="M4.5 10v4M19.5 10v4M7 10H4.5M20 10h-3" /></G>,
  salad: <G><path d="M4 13h16a8 8 0 0 1-16 0z" /><path d="M12 13c0-4 2-6 5-7-1 3-2 5-5 7zM12 13c0-3-1.5-5-4-6 .8 2.5 1.8 4.5 4 6z" /></G>,
  run: <G><circle cx="15" cy="4.5" r="1.8" /><path d="M6 20l3.5-4 2 2v2.5M9.5 16l2.5-5 3.5 1.5L19 11M12 11l-2-4 3-1.5" /></G>,
  couch: <G><path d="M6 11V7a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4" /><path d="M4 11h16a1 1 0 0 1 1 1v6H3v-6a1 1 0 0 1 1-1z" /><path d="M5 18v1.5M19 18v1.5" /></G>,
  smoke: <G><path d="M4 15c2-1 3-3 3-5 2 0 2-2 4-2s2 2 4 2c2 0 3 1 5 2-2 1-3 3-5 3H4z" /><path d="M7 18c1.5 1 3 1 5 0s3.5-1 5 0" /></G>,
  soap: <G><rect x="4" y="9" width="12" height="8" rx="2" /><path d="M7 9V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M16 12h2.5a2 2 0 0 1 0 4H16" /><circle cx="8" cy="13" r=".5" /><circle cx="11" cy="14.5" r=".5" /></G>,
  bottle: <G><path d="M10 3h4M11 3v4l-2 4v8a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-8l-2-4V3" /><path d="M9.5 14h5" /></G>,
  rx: <G><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M10 16V8h2.5a2.5 2.5 0 0 1 0 5H10M12.5 13L15.5 16" /></G>,
  flask: <G><path d="M10 3h4M10 3v5l-5 10a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-10V3" /><path d="M7.5 15h9" /></G>,
  dna: <G><path d="M7 3.5c0 5 10 5 10 10M17 3.5c0 5-10 5-10 10M7 20.5c0-5 10-5 10-10" /><path d="M8.5 6.5h7M8.5 17.5h7M9.5 12h5" /></G>,
  syringe: <G><path d="M5 19l7-7M13 5l6 6M11 7l6 6M8 16l-3 5M14 4l1.5-1.5M18 8l1.5-1.5" /><path d="M12 6l6 6" /></G>,
  sprout: <G><path d="M12 21v-8" /><path d="M12 13c0-4 3-6 8-6 0 5-3 6-8 6zM12 13c0-4-3-6-8-6 0 5 3 6 8 6z" /></G>,
  check: <G><path d="M5 12.5l4.5 4.5L19 7.5" /></G>,
  x: <G><path d="M6 6l12 12M18 6L6 18" /></G>,
  dot: <G><circle cx="12" cy="12" r="4" /></G>,
  tag: <G><path d="M4 4h7l9 9-7 7-9-9z" /><circle cx="8.5" cy="8.5" r="1.2" /></G>,
  star: <G><path d="M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.9-5.3-2.8-5.3 2.8 1-5.9L3.5 9.7l5.9-.9z" /></G>,
  heart: <G><path d="M12 20s-7.5-4.7-7.5-10A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 3c0 5.3-7.5 10-7.5 10z" /></G>,
  brain: <G><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 2.5" /></G>,
  eye: <G><path d="M3.5 12S6 6.5 12 6.5 20.5 12 20.5 12 18 17.5 12 17.5 3.5 12 3.5 12z" /><circle cx="12" cy="12" r="2.5" /></G>,
};

// Map option values → glyph keys.
const KEY = {
  u16: 'user', under18: 'user', '16-20': 'users', '18-24': 'users', '21-30': 'user',
  '25-34': 'users', '31-40': 'user', '35-44': 'users', '40+': 'user', '45plus': 'users',
  oily: 'drop', dry: 'sun', combination: 'scale', sensitive: 'leaf', unsure: 'eye',
  '<6m': 'clock', '6-12m': 'calendar', '1-3y': 'hourglass', '>3y': 'hourglass',
  forehead: 'brain', cheeks: 'face', chin: 'face', nose: 'location', back: 'user', other: 'location',
  comedones: 'dot', papules: 'drop', cysts: 'shield', mix: 'spark',
  mild: 'sprout', moderate: 'pulse', severe: 'flask', clear: 'spark',
  daily: 'calendar', weekly: 'calendar', monthly: 'moon', rarely: 'leaf',
  dairy: 'cup', sugar: 'cup', fastfood: 'food', whey: 'muscle', none: 'salad',
  never: 'couch', '1-2': 'run', '3-4': 'run', '<5': 'moon', '5-6': 'bed', '7-8': 'bed', '>8': 'bed',
  cleanser: 'soap', moisturiser: 'bottle', sunscreen: 'sun', otc: 'pill', rx: 'rx',
  bp: 'flask', sa: 'flask', retinoid: 'dna', abx: 'syringe',
  Yes: 'check', No: 'x', yes: 'check', no: 'x',
};

export function iconFor(value) {
  return GLYPHS[KEY[String(value)] || 'dot'];
}

export default function OptionIcon({ value }) {
  return <span className="shrink-0">{iconFor(value)}</span>;
}
