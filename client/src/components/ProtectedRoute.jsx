import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LogoMark } from '../lib/icons.jsx';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, booting } = useAuth();
  const location = useLocation();

  if (booting) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-50 dark:bg-[#070b14]">
        <LogoMark size={52} className="animate-pulseSoft" />
        <div className="text-center">
          <p className="font-display text-lg font-bold text-ink-900 dark:text-white">COE3.0</p>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Preparing your workspace…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
