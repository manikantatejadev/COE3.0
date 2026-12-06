import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import Topbar from './Topbar.jsx';
import CommandPalette from './CommandPalette.jsx';
import ErrorBoundary from '../ErrorBoundary.jsx';
import { api } from '../../lib/api.js';

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [counts, setCounts] = useState({ inbox: 0, notifications: 0 });
  const location = useLocation();

  const refreshCounts = useCallback(async () => {
    try {
      const [inbox, notifications] = await Promise.all([api.get('/inbox/count'), api.get('/notifications')]);
      setCounts({ inbox: inbox.count || 0, notifications: notifications.unread || 0 });
    } catch {
      /* counts are non-critical */
    }
  }, []);

  useEffect(() => {
    refreshCounts();
    setMobileOpen(false);
  }, [location.pathname, refreshCounts]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="relative min-h-screen">
      <div className="app-backdrop" aria-hidden="true" />
      <Sidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        inboxCount={counts.inbox}
        onSearch={() => {
          setMobileOpen(false);
          setCommandOpen(true);
        }}
      />

      <div className="lg:pl-[280px]">
        <Topbar
          onMenu={() => setMobileOpen(true)}
          onSearch={() => setCommandOpen(true)}
          unread={counts.notifications}
          onCountsChanged={refreshCounts}
        />
        <main className="mx-auto max-w-[1600px] px-4 pb-20 pt-5 sm:px-6 lg:px-8">
          <ErrorBoundary key={location.pathname}>
            <Outlet context={{ refreshCounts }} />
          </ErrorBoundary>
        </main>
      </div>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
