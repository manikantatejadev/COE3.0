// Shared date + deterministic random helpers for the in-memory demo dataset.

export const pad = (n) => String(n).padStart(2, '0');

export const iso = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const today = () => iso(new Date());

export const parseISO = (value) => {
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

export const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

export const startOfWeek = (date = new Date()) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  return addDays(d, diff);
};

export const endOfWeek = (date = new Date()) => addDays(startOfWeek(date), 6);

export const isWeekend = (date) => [0, 6].includes(date.getDay());

export const monthLabel = (date) =>
  date.toLocaleString('en-IN', { month: 'short', year: 'numeric' });

export const dayLabel = (date) =>
  date.toLocaleString('en-IN', { weekday: 'short' });

export const longDate = (value) => {
  const d = typeof value === 'string' ? parseISO(value) : value;
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const timeLabel = (value) => {
  if (!value) return '—';
  const [h, m] = String(value).split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${pad(hour)}:${pad(m)} ${suffix}`;
};

export const seeded = (seed) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

export const round = (n, digits = 0) => {
  const factor = 10 ** digits;
  return Math.round(n * factor) / factor;
};

export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const compactInr = (n) => {
  if (n >= 10000000) return `₹${round(n / 10000000, 2)} Cr`;
  if (n >= 100000) return `₹${round(n / 100000, 2)} L`;
  if (n >= 1000) return `₹${round(n / 1000, 1)}k`;
  return `₹${n}`;
};

export const uid = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const minutesBetween = (start, end) => {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  return eh * 60 + em - (sh * 60 + sm);
};

export const hoursBetween = (start, end) => round(minutesBetween(start, end) / 60, 1);

export const relativeTime = (dateValue) => {
  const d = new Date(dateValue);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return longDate(d);
};
