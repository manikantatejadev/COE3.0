export const inr = (value, compact = false) => {
  const number = Number(value || 0);
  if (compact) {
    if (Math.abs(number) >= 10000000) return `₹${(number / 10000000).toFixed(2)} Cr`;
    if (Math.abs(number) >= 100000) return `₹${(number / 100000).toFixed(2)} L`;
    if (Math.abs(number) >= 1000) return `₹${(number / 1000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(number);
};

export const number = (value) => new Intl.NumberFormat('en-IN').format(Number(value || 0));

export const percent = (value, digits = 0) => `${Number(value || 0).toFixed(digits)}%`;

export const initials = (name = '') =>
  String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || '?';

export const formatDate = (value, options = {}) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatTime = (value) => {
  if (!value) return '—';
  if (!String(value).includes(':')) return String(value);
  const [h, m] = String(value).split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const relativeTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(value);
};

export const todayISO = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const addDaysISO = (dateValue, days) => {
  const date = new Date(dateValue);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const startOfWeekISO = (value = new Date()) => {
  const date = new Date(value);
  const day = date.getDay();
  date.setDate(date.getDate() + (day === 0 ? -6 : 1 - day));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const weekDates = (weekStart) =>
  Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i));

export const dayName = (dateValue, short = true) =>
  new Date(dateValue).toLocaleDateString('en-IN', { weekday: short ? 'short' : 'long' });

export const dayNumber = (dateValue) => new Date(dateValue).getDate();

export const monthLabel = (value) =>
  new Date(value).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

export const daysBetween = (from, to) => {
  if (!from || !to) return 0;
  const start = new Date(from);
  const end = new Date(to);
  return Math.max(0, Math.round((end - start) / 86400000) + 1);
};

export const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, Number(value || 0)));

export const fullName = (person) => person?.name || `${person?.firstName || ''} ${person?.lastName || ''}`.trim();

export const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

export const csvEscape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;

export const downloadCSV = (rows, filename = 'export.csv') => {
  const csv = rows.map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
