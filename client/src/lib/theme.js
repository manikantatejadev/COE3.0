// Accent color system — drives the `brand-*` Tailwind palette via CSS variables.
// Selecting an accent regenerates the whole 50–950 ramp so headers, buttons,
// active nav, badges, gradients and focus rings all update live, for every role.

export const ACCENTS = [
  { id: 'violet', label: 'Violet', hex: '#7c5cfc' },
  { id: 'indigo', label: 'Indigo', hex: '#6366f1' },
  { id: 'blue', label: 'Blue', hex: '#3b82f6' },
  { id: 'sky', label: 'Sky', hex: '#0ea5e9' },
  { id: 'teal', label: 'Teal', hex: '#14b8a6' },
  { id: 'emerald', label: 'Emerald', hex: '#10b981' },
  { id: 'lime', label: 'Lime', hex: '#84cc16' },
  { id: 'amber', label: 'Amber', hex: '#f59e0b' },
  { id: 'orange', label: 'Orange', hex: '#f97316' },
  { id: 'rose', label: 'Rose', hex: '#f43f5e' },
  { id: 'pink', label: 'Pink', hex: '#ec4899' },
  { id: 'slate', label: 'Slate', hex: '#64748b' },
];

export const DEFAULT_ACCENT = 'violet';

const WHITE = { r: 255, g: 255, b: 255 };
const BLACK = { r: 0, g: 0, b: 0 };

function hexToRgb(hex) {
  let value = String(hex).replace('#', '').trim();
  if (value.length === 3) value = value.split('').map((c) => c + c).join('');
  const int = parseInt(value, 16);
  return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));

function mix(a, b, amount) {
  return {
    r: clamp(a.r + (b.r - a.r) * amount),
    g: clamp(a.g + (b.g - a.g) * amount),
    b: clamp(a.b + (b.b - a.b) * amount),
  };
}

// How far each shade shifts toward white (lighter) or black (darker).
const WHITE_STEPS = { 50: 0.95, 100: 0.9, 200: 0.78, 300: 0.6, 400: 0.35 };
const DARK_STEPS = { 600: 0.14, 700: 0.28, 800: 0.42, 900: 0.56, 950: 0.72 };

/** Build a Tailwind-style 50–950 ramp (as "R G B" strings) from one base color. */
export function buildBrandScale(hex) {
  const base = hexToRgb(hex);
  const scale = { 500: base };
  for (const [key, amount] of Object.entries(WHITE_STEPS)) scale[key] = mix(base, WHITE, amount);
  for (const [key, amount] of Object.entries(DARK_STEPS)) scale[key] = mix(base, BLACK, amount);

  const out = {};
  for (const key of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) {
    const { r, g, b } = scale[key];
    out[key] = `${r} ${g} ${b}`;
  }
  return out;
}

/** Apply an accent hex globally by writing `--brand-*` variables on <html>. */
export function applyAccent(hex) {
  const scale = buildBrandScale(hex);
  const root = document.documentElement;
  for (const [key, value] of Object.entries(scale)) {
    root.style.setProperty(`--brand-${key}`, value);
  }
}

export function accentHexById(id) {
  return (ACCENTS.find((accent) => accent.id === id) || ACCENTS[0]).hex;
}
