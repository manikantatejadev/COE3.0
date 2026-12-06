import * as Lucide from 'lucide-react';

const cache = {};

export function Icon({ name, size = 18, className = '', strokeWidth = 2, ...props }) {
  if (!name) return null;
  if (!cache[name]) {
    const key = String(name)
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
    cache[name] = Lucide[key] || Lucide[name] || Lucide.Circle;
  }
  const Component = cache[name];
  return <Component size={size} strokeWidth={strokeWidth} className={className} {...props} />;
}

export const LogoMark = ({ size = 36, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="coe-logo" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#7C5CFC" />
        <stop offset="0.55" stopColor="#6D3EF5" />
        <stop offset="1" stopColor="#14B8A6" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="18" fill="url(#coe-logo)" />
    <path
      d="M43 23.5c-2.4-2.9-6-4.5-10.2-4.5C24.6 19 18 25.7 18 32.4c0 6.6 6.6 12.3 14.8 12.3 4.2 0 7.8-1.6 10.2-4.5"
      stroke="white"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <circle cx="46" cy="20" r="3" fill="white" fillOpacity="0.9" />
  </svg>
);
