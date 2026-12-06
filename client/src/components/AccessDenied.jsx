import { Link } from 'react-router-dom';
import { Icon } from '../lib/icons.jsx';

export default function AccessDenied({ module }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="card w-full max-w-lg p-8 text-center">
        <span className="icon-tile mx-auto !h-14 !w-14 bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300">
          <Icon name="Lock" size={24} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-ink-900 dark:text-white">
          No access to {module || 'this module'}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-500 dark:text-ink-400">
          Your role doesn’t include this module. Use the role switcher in the top bar to explore another persona, or
          return to your dashboard.
        </p>
        <div className="mt-6 flex justify-center">
          <Link to="/" className="btn btn-primary">
            <Icon name="LayoutDashboard" size={16} />
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
