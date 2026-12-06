import { useAuth } from '../context/AuthContext.jsx';
import AccessDenied from './AccessDenied.jsx';

/**
 * Route-level guard. Renders the page only when the signed-in role can view the
 * given module; otherwise shows a friendly "no access" screen instead of the page
 * (so direct URL navigation cannot bypass the sidebar filtering).
 */
export default function RequireModule({ module, children }) {
  const { can } = useAuth();
  if (!can(module)) return <AccessDenied module={module} />;
  return children;
}
