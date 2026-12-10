import { createContext, useCallback, useContext, useState } from 'react';
import {
  continueAsGuest as serviceContinueAsGuest,
  getDemoAccountByRole,
  login as serviceLogin,
  logout as serviceLogout,
  requestPasswordReset as serviceRequestPasswordReset,
  resetPassword as serviceResetPassword,
  signup as serviceSignup,
  updateUserProfile as serviceUpdateUserProfile,
  validateResetToken as serviceValidateResetToken,
} from '../services/authService.js';
import { INDIAN_CITY_PRESETS } from '../utils/distance.js';
import { useAppContext } from './AppContext';

const RESET_LINK_TTL_MS = 15 * 60 * 1000;

const CRAFT_PHOTO_MAP = {
  Pottery: '/src/assets/images/artisan_portrait_potter_1795454465590.jpg',
  Weaving: '/src/assets/images/artisan_portrait_weaver_1795454465589.jpg',
  'Wood Carving': '/src/assets/images/craft_wood_carving_1795454465636.jpg',
  Jewelry: '/src/assets/images/craft_silver_jewelry_1795454465416.jpg',
  Embroidery: '/src/assets/images/craft_kantha_embroidery_1795454465497.jpg',
  Metalwork: '/src/assets/images/artisan_portrait_metal_1795454466305.jpg',
  Paintings: '/src/assets/images/craft_madhubani_painting_1795454465497.jpg',
  Bidriware: '/src/assets/images/bidriware_oil_lamp_1795458351965.jpg',
  Other: '/src/assets/images/hero_indian_artisan_1795454461087.jpg',
};

const CRAFT_COVER_MAP = {
  Pottery: '/src/assets/images/craft_blue_pottery_1795454465743.jpg',
  Weaving: '/src/assets/images/craft_banarasi_weaving_1795454465523.jpg',
  'Wood Carving': '/src/assets/images/craft_wood_carving_1795454465636.jpg',
  Jewelry: '/src/assets/images/craft_silver_jewelry_1795454465416.jpg',
  Embroidery: '/src/assets/images/craft_kantha_embroidery_1795454465497.jpg',
  Metalwork: '/src/assets/images/craft_dhokra_metalwork_1795454465316.jpg',
  Paintings: '/src/assets/images/craft_madhubani_painting_1795454465497.jpg',
  Bidriware: '/src/assets/images/bidriware_oil_lamp_1795458351965.jpg',
  Other: '/src/assets/images/hero_indian_artisan_1795454461087.jpg',
};

const AuthContext = createContext(undefined);

function toAppUserRole(authRole) {
  if (authRole === 'artisan') return 'artisan';
  if (authRole === 'admin') return 'admin';
  return 'buyer';
}

function toCraftCategory(craft) {
  const valid = [
    'Pottery',
    'Weaving',
    'Wood Carving',
    'Jewelry',
    'Embroidery',
    'Metalwork',
    'Paintings',
    'Bidriware',
  ];
  return valid.includes(craft) ? craft : 'Pottery';
}

export function AuthProvider({ children }) {
  const { dispatch, showToast } = useAppContext();

  const [user, setUser] = useState(null);
  const [role, setRole] = useState('guest');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [resetRequest, setResetRequest] = useState(null);

  const syncWithApp = useCallback(
    (authUser) => {
      if (!authUser) {
        dispatch({ type: 'LOGOUT_USER' });
        return;
      }
      dispatch({
        type: 'SYNC_AUTH_USER',
        payload: {
          isAuthenticated: true,
          role: toAppUserRole(authUser.role),
          artisanStatus: authUser.artisanStatus || 'none',
          artisanId: authUser.artisanId,
          name: authUser.name,
          email: authUser.email,
          phone: authUser.mobile || '+91 98450 11223',
          city: authUser.city || '',
        },
      });
    },
    [dispatch]
  );

  const login = useCallback(
    async ({ email, password, role: selectedRole, rememberMe: keepSession = false }) => {
      const session = await serviceLogin({
        email,
        password,
        role: selectedRole,
        rememberMe: keepSession,
      });
      setUser(session.user);
      setRole(session.user.role);
      setIsAuthenticated(true);
      setIsGuest(false);
      setRememberMe(Boolean(keepSession));
      syncWithApp(session.user);
      return session.user;
    },
    [syncWithApp]
  );

  const signup = useCallback(
    async (payload) => {
      const { user: created } = await serviceSignup(payload);
      setUser(created);
      setRole(created.role);
      setIsAuthenticated(true);
      setIsGuest(false);
      setRememberMe(false);

      if (created.role === 'artisan') {
        const matchedCity = INDIAN_CITY_PRESETS.find(
          (c) => c.city.toLowerCase() === created.city.toLowerCase()
        );
        const craftKey = payload.craft || 'Pottery';
        const craftCategory = toCraftCategory(craftKey);
        const photoUrl = created.photo || CRAFT_PHOTO_MAP[craftKey] || CRAFT_PHOTO_MAP.Other;
        const coverUrl = CRAFT_COVER_MAP[craftKey] || CRAFT_COVER_MAP.Other;

        const artisanRecord = {
          id: created.artisanId,
          name: created.name,
          photo: photoUrl,
          coverPhoto: coverUrl,
          city: created.city,
          state: matchedCity?.state || 'India',
          latitude: matchedCity?.lat ?? 20.5937,
          longitude: matchedCity?.lng ?? 78.9629,
          craftFamily: craftCategory,
          specialty: craftKey === 'Other' ? 'Heritage Regional Craft' : `${craftKey} Studio`,
          story: created.story || 'Independent Indian craft studio.',
          verified: false,
          yearsOfExperience: created.yearsOfExperience || 1,
          salesCount: 0,
          followers: 1,
          workInProgressImages: [photoUrl, coverUrl],
          approvalStatus: 'pending',
          partnerShopName: `${created.name} Studio, ${created.city}`,
          verificationDocName: created.verificationDocName,
        };

        const applicationRecord = {
          artisanId: created.artisanId,
          fullName: created.name,
          shopName: `${created.name} Studio`,
          phone: created.mobile,
          craftFamily: craftCategory,
          specialty: artisanRecord.specialty,
          yearsOfExperience: artisanRecord.yearsOfExperience,
          city: created.city,
          state: artisanRecord.state,
          story: artisanRecord.story,
          photo: photoUrl,
          verificationDocName: created.verificationDocName || 'Verification_Document',
          verificationDocPreview: created.verificationDocPreview,
          submittedAt: new Date().toISOString().slice(0, 10),
        };

        dispatch({
          type: 'SUBMIT_ARTISAN_APPLICATION',
          payload: { artisan: artisanRecord, application: applicationRecord },
        });
        dispatch({
          type: 'SYNC_AUTH_USER',
          payload: {
            isAuthenticated: true,
            role: 'artisan',
            artisanStatus: 'pending',
            artisanId: created.artisanId,
            name: created.name,
            email: created.email,
            phone: created.mobile,
            city: created.city,
          },
        });
      } else {
        syncWithApp(created);
      }

      return created;
    },
    [dispatch, syncWithApp]
  );

  const logout = useCallback(() => {
    serviceLogout();
    setUser(null);
    setRole('guest');
    setIsAuthenticated(false);
    setIsGuest(false);
    setRememberMe(false);
    syncWithApp(null);
    showToast({
      title: 'Logged out',
      description: 'Your session has been closed.',
      variant: 'default',
    });
  }, [showToast, syncWithApp]);

  const continueAsGuest = useCallback(() => {
    serviceContinueAsGuest();
    setUser(null);
    setRole('guest');
    setIsAuthenticated(false);
    setIsGuest(true);
    setRememberMe(false);
    syncWithApp(null);
  }, [syncWithApp]);

  const requestPasswordReset = useCallback(async (email) => {
    const res = await serviceRequestPasswordReset(email);
    setResetRequest({
      token: res.token,
      email: String(email || '').trim().toLowerCase(),
      createdAt: res.createdAt,
      expiresAt: res.expiresAt,
    });
    return res;
  }, []);

  const validateResetLink = useCallback(
    (token) => {
      if (!token) {
        return { valid: false, expired: false };
      }
      if (resetRequest && resetRequest.token === token) {
        if (Date.now() - resetRequest.createdAt > RESET_LINK_TTL_MS) {
          return { valid: false, expired: true };
        }
      }
      return serviceValidateResetToken(token, Date.now());
    },
    [resetRequest]
  );

  const resetPassword = useCallback(
    async ({ token, newPassword }) => {
      if (
        resetRequest &&
        resetRequest.token === token &&
        Date.now() - resetRequest.createdAt > RESET_LINK_TTL_MS
      ) {
        throw new Error('This reset link has expired. Please request a new one.');
      }
      const res = await serviceResetPassword({ token, newPassword });
      setResetRequest(null);
      return res;
    },
    [resetRequest]
  );

  const updateAuthUser = useCallback(
    (updates) => {
      setUser((prev) => {
        if (!prev) return prev;
        const merged = serviceUpdateUserProfile(prev.id, updates) || { ...prev, ...updates };
        if (merged.role) {
          setRole(merged.role);
        }
        return merged;
      });
    },
    []
  );

  const switchDemoRole = useCallback(
    (nextRole, nextArtisanStatus) => {
      const targetRole = nextRole === 'buyer' ? 'customer' : nextRole;
      const demoUser = getDemoAccountByRole(targetRole, nextArtisanStatus);
      if (demoUser) {
        setUser(demoUser);
        setRole(demoUser.role);
        setIsAuthenticated(true);
        setIsGuest(false);
        syncWithApp(demoUser);
      }
    },
    [syncWithApp]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated,
        isGuest,
        rememberMe,
        resetRequest,
        login,
        signup,
        logout,
        continueAsGuest,
        requestPasswordReset,
        validateResetLink,
        resetPassword,
        updateAuthUser,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
