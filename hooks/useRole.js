import { useCallback, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext.jsx';

/**
 * Reusable role-based access hook connected to AuthContext and AppContext.
 * Exposes the active role ('customer' | 'artisan' | 'admin' | 'guest'),
 * live artisan approval state ('none' | 'pending' | 'approved' | 'rejected'),
 * and capability helpers for route guards, menus, and read-only dashboard controls.
 */
export function useRole() {
  const { user, role, isAuthenticated, isGuest, switchDemoRole } = useAuth();
  const { state, showToast } = useAppContext();
  const { artisans, user: appUser } = state;

  const activeArtisanId = user?.artisanId || appUser.artisanId;

  const linkedArtisan = useMemo(
    () =>
      activeArtisanId
        ? artisans.find((a) => a.id === activeArtisanId)
        : undefined,
    [artisans, activeArtisanId]
  );

  const artisanStatus =
    linkedArtisan?.approvalStatus ??
    user?.artisanStatus ??
    appUser.artisanStatus ??
    'none';

  const isCustomer = isAuthenticated && role === 'customer';
  const isBuyer = isCustomer;
  const isArtisan = isAuthenticated && role === 'artisan';
  const isApprovedArtisan = isArtisan && artisanStatus === 'approved';
  const isPendingArtisan = isArtisan && artisanStatus === 'pending';
  const isRejectedArtisan = isArtisan && artisanStatus === 'rejected';
  const isAdmin = isAuthenticated && role === 'admin';

  // Capability checks matching role permissions
  const canBrowseAndCheckout = true;
  const canAccessCustomerFeatures = isAuthenticated;
  const canAccessArtisanDashboard =
    isApprovedArtisan || isPendingArtisan || isAdmin;
  const canEditArtisanDashboard = isApprovedArtisan || isAdmin;
  const canAccessAdminPanel = isAdmin;

  const hasRole = useCallback(
    (allowed) => {
      const list = Array.isArray(allowed) ? allowed : [allowed];
      return list.some((entry) => {
        if (entry === 'auth') return isAuthenticated;
        if (entry === 'buyer' || entry === 'customer') return isCustomer;
        if (entry === 'approved_artisan') return isApprovedArtisan;
        if (entry === 'pending_artisan') return isPendingArtisan;
        if (entry === 'artisan') return canAccessArtisanDashboard;
        if (entry === 'admin') return isAdmin;
        return role === entry;
      });
    },
    [
      isAuthenticated,
      isCustomer,
      isApprovedArtisan,
      isPendingArtisan,
      canAccessArtisanDashboard,
      isAdmin,
      role,
    ]
  );

  const setDemoRole = useCallback(
    (nextRole, nextArtisanStatus) => {
      if (!appUser.notifications.demoMode) return;
      switchDemoRole(nextRole, nextArtisanStatus);
      const label =
        nextRole === 'artisan'
          ? nextArtisanStatus === 'pending'
            ? 'Artisan (Pending)'
            : 'Artisan (Approved)'
          : nextRole === 'admin'
            ? 'Admin'
            : 'Customer';
      showToast({
        title: `Demo role switched to ${label}`,
        description: 'Navigation and protected routes updated immediately.',
        variant: 'success',
      });
    },
    [appUser.notifications.demoMode, showToast, switchDemoRole]
  );

  return {
    role,
    isAuthenticated,
    isGuest,
    artisanStatus,
    linkedArtisan,
    isCustomer,
    isBuyer,
    isArtisan,
    isApprovedArtisan,
    isPendingArtisan,
    isRejectedArtisan,
    isAdmin,
    canBrowseAndCheckout,
    canAccessCustomerFeatures,
    canAccessArtisanDashboard,
    canEditArtisanDashboard,
    canAccessAdminPanel,
    hasRole,
    setDemoRole,
  };
}
