import { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useRole } from '../hooks/useRole.js';

interface ProtectedRouteProps {
  allow?: 'auth' | 'artisan' | 'admin';
  children: React.ReactNode;
}

/**
 * Route guard component using AuthContext via useRole().
 * - Unauthenticated visitors redirect to /login with toast "Please log in to continue."
 *   and preserve their intended destination in router state.
 * - Authenticated users lacking the required role redirect to Home with an access toast.
 */
export function ProtectedRoute({
  allow = 'auth',
  children,
}: ProtectedRouteProps) {
  const { showToast } = useAppContext();
  const { isAuthenticated, canAccessArtisanDashboard, canAccessAdminPanel } =
    useRole();
  const location = useLocation();
  const notifiedKeyRef = useRef<string | null>(null);

  const isRoleAllowed =
    allow === 'admin'
      ? canAccessAdminPanel
      : allow === 'artisan'
        ? canAccessArtisanDashboard
        : isAuthenticated;

  useEffect(() => {
    const key = `${location.pathname}:${isAuthenticated ? 'auth' : 'anon'}:${allow}`;
    if (!isAuthenticated) {
      if (notifiedKeyRef.current !== key) {
        notifiedKeyRef.current = key;
        showToast({
          title: 'Please log in to continue.',
          variant: 'warning',
        });
      }
      return;
    }

    if (!isRoleAllowed) {
      if (notifiedKeyRef.current !== key) {
        notifiedKeyRef.current = key;
        showToast({
          title: "You don't have access to this page.",
          variant: 'warning',
        });
      }
      return;
    }

    notifiedKeyRef.current = null;
  }, [allow, isAuthenticated, isRoleAllowed, location.pathname, showToast]);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isRoleAllowed) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
