import { AuthRole } from '../context/AuthContext';
import { Artisan, ArtisanApplicationStatus, UserRole } from '../types';

export type AllowedRoleTarget =
  | AuthRole
  | UserRole
  | 'auth'
  | 'approved_artisan'
  | 'pending_artisan';

export interface UseRoleResult {
  role: AuthRole;
  isAuthenticated: boolean;
  isGuest: boolean;
  artisanStatus: ArtisanApplicationStatus;
  linkedArtisan?: Artisan;
  isCustomer: boolean;
  isBuyer: boolean;
  isArtisan: boolean;
  isApprovedArtisan: boolean;
  isPendingArtisan: boolean;
  isRejectedArtisan: boolean;
  isAdmin: boolean;
  canBrowseAndCheckout: boolean;
  canAccessCustomerFeatures: boolean;
  canAccessArtisanDashboard: boolean;
  canEditArtisanDashboard: boolean;
  canAccessAdminPanel: boolean;
  hasRole: (allowed: AllowedRoleTarget | AllowedRoleTarget[]) => boolean;
  setDemoRole: (
    nextRole: 'buyer' | 'customer' | 'artisan' | 'admin',
    nextArtisanStatus?: 'approved' | 'pending'
  ) => void;
}

export function useRole(): UseRoleResult;
