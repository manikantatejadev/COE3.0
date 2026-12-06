import { cn } from '../../lib/utils.js';
import { initials } from '../../lib/format.js';

const sizes = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
  '2xl': 'h-24 w-24 text-2xl',
};

const gradients = [
  'from-brand-500 to-indigo-500',
  'from-teal-500 to-emerald-500',
  'from-amber-500 to-orange-500',
  'from-pink-500 to-rose-500',
  'from-sky-500 to-blue-500',
  'from-violet-500 to-purple-500',
  'from-emerald-500 to-lime-500',
  'from-fuchsia-500 to-pink-500',
];

const hash = (value = '') =>
  String(value)
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

export default function Avatar({ name = '', size = 'md', status, className, ring = false, src }) {
  const gradient = gradients[hash(name) % gradients.length];
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={cn('rounded-full object-cover', sizes[size], ring && 'ring-2 ring-white dark:ring-[#0d1424]')}
        />
      ) : (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-gradient-to-br font-bold text-white shadow-sm',
            gradient,
            sizes[size],
            ring && 'ring-2 ring-white dark:ring-[#0d1424]'
          )}
          title={name}
        >
          {initials(name)}
        </span>
      )}
      {status && (
        <span
          className={cn(
            'absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-[#0d1424]',
            status === 'online' && 'bg-emerald-500',
            status === 'away' && 'bg-amber-500',
            status === 'offline' && 'bg-ink-300',
            status === 'leave' && 'bg-sky-500'
          )}
        />
      )}
    </span>
  );
}

export function AvatarGroup({ people = [], max = 4, size = 'sm' }) {
  return (
    <div className="flex items-center -space-x-2">
      {people.slice(0, max).map((person) => (
        <Avatar key={person.id || person.name} name={person.name} size={size} ring />
      ))}
      {people.length > max && (
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-ink-100 text-[10px] font-bold text-ink-600 dark:border-[#0d1424] dark:bg-white/10 dark:text-ink-200">
          +{people.length - max}
        </span>
      )}
    </div>
  );
}
