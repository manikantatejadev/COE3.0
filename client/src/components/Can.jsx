import { useAuth } from '../context/AuthContext.jsx';

/**
 * Renders its children only when the signed-in role has the given module/action
 * permission. Use it to hide create/approve/admin controls from roles that
 * should not perform them.
 */
export default function Can({ module, action = 'view', fallback = null, children }) {
  const { can } = useAuth();
  return can(module, action) ? children : fallback;
}
