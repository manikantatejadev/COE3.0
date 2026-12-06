import { Link } from 'react-router-dom';
import { LogoMark } from '../lib/icons.jsx';
import { Icon } from '../lib/icons.jsx';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <LogoMark size={56} className="animate-float" />
      <p className="mt-6 font-display text-6xl font-bold tracking-tight text-ink-900 dark:text-white">404</p>
      <h1 className="mt-2 font-display text-xl font-bold text-ink-900 dark:text-white">This page took a leave day</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-500 dark:text-ink-400">
        The page you are looking for doesn't exist or may have moved. Let's get you back to your workspace.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/"><Button><Icon name="LayoutDashboard" size={15} /> Back to dashboard</Button></Link>
        <Link to="/inbox"><Button variant="outline"><Icon name="Inbox" size={15} /> Open inbox</Button></Link>
      </div>
    </div>
  );
}
