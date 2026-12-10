import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  CheckCircle2,
  Clock,
  Copy,
  FileCheck2,
  Heart,
  LogOut,
  MapPin,
  Plus,
  ShieldCheck,
  Store,
  Trash2,
  Upload,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useRole } from '../hooks/useRole.js';
import { emitSampleNotification } from '../services/realtime.js';
import { isValidIndianPincode } from '../services/geoService.js';
import { Artisan, ArtisanApplication, CraftCategory } from '../types';
import { INDIAN_CITY_PRESETS } from '../utils/distance.js';
import { formatINR } from '../utils/formatters';

const CRAFT_CATEGORIES: CraftCategory[] = [
  'Pottery',
  'Weaving',
  'Wood Carving',
  'Jewelry',
  'Embroidery',
  'Metalwork',
  'Paintings',
  'Bidriware',
];

const CRAFT_DEFAULT_PHOTO: Record<CraftCategory, string> = {
  Pottery: '/src/assets/images/artisan_portrait_potter_1795454465590.jpg',
  Weaving: '/src/assets/images/artisan_portrait_weaver_1795454465589.jpg',
  'Wood Carving': '/src/assets/images/craft_wood_carving_1795454465636.jpg',
  Jewelry: '/src/assets/images/craft_silver_jewelry_1795454465416.jpg',
  Embroidery: '/src/assets/images/craft_kantha_embroidery_1795454465497.jpg',
  Metalwork: '/src/assets/images/artisan_portrait_metal_1795454466305.jpg',
  Paintings: '/src/assets/images/craft_madhubani_painting_1795454465497.jpg',
  Bidriware: '/src/assets/images/bidriware_oil_lamp_1795458351965.jpg',
};

const CRAFT_COVER_PHOTO: Record<CraftCategory, string> = {
  Pottery: '/src/assets/images/craft_blue_pottery_1795454465743.jpg',
  Weaving: '/src/assets/images/craft_banarasi_weaving_1795454465523.jpg',
  'Wood Carving': '/src/assets/images/craft_wood_carving_1795454465636.jpg',
  Jewelry: '/src/assets/images/craft_silver_jewelry_1795454465416.jpg',
  Embroidery: '/src/assets/images/craft_kantha_embroidery_1795454465497.jpg',
  Metalwork: '/src/assets/images/craft_dhokra_metalwork_1795454465316.jpg',
  Paintings: '/src/assets/images/craft_madhubani_painting_1795454465497.jpg',
  Bidriware: '/src/assets/images/bidriware_oil_lamp_1795458351965.jpg',
};

/**
 * Collector Account portal featuring mock Login/Signup validation,
 * profile editor, saved addresses, wishlist, loyalty points, referral copy,
 * notification preferences, seller registration, and role-based portal access.
 */
export function AccountPage() {
  useDocumentTitle('Account & Wishlist', 'Manage your Kaladarshan profile, saved addresses, wishlist, and loyalty rewards.');

  const { state, dispatch, showToast } = useAppContext();
  const { logout, updateAuthUser } = useAuth();
  const navigate = useNavigate();
  const {
    artisanStatus,
    linkedArtisan,
    isBuyer,
    isApprovedArtisan,
    isPendingArtisan,
    isRejectedArtisan,
    isAdmin,
    setDemoRole,
  } = useRole();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab');
  const resolveTabFromParam = (
    value: string | null
  ): 'profile' | 'addresses' | 'wishlist' | 'rewards' | 'seller' => {
    if (value === 'wishlist' || value === 'seller' || value === 'addresses' || value === 'rewards') {
      return value;
    }
    return 'profile';
  };
  const [tab, setTab] = useState<'profile' | 'addresses' | 'wishlist' | 'rewards' | 'seller'>(() =>
    resolveTabFromParam(paramTab)
  );

  useEffect(() => {
    const next = searchParams.get('tab');
    if (next) {
      setTab(resolveTabFromParam(next));
    }
  }, [searchParams]);

  // Profile editor state
  const [editName, setEditName] = useState(state.user.name);
  const [editPhone, setEditPhone] = useState(state.user.phone);
  const [editCity, setEditCity] = useState(state.user.city);

  useEffect(() => {
    setEditName(state.user.name);
    setEditPhone(state.user.phone);
    setEditCity(state.user.city);
  }, [state.user.name, state.user.phone, state.user.city]);

  // New address state (8 fields)
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrHouse, setAddrHouse] = useState('');
  const [addrBuilding, setAddrBuilding] = useState('');
  const [addrRoad, setAddrRoad] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrState, setAddrState] = useState('');
  const [addrPin, setAddrPin] = useState('');
  const [addrErr, setAddrErr] = useState('');

  // Seller registration form state
  const existingApp = state.user.artisanApplication;
  const [resubmitting, setResubmitting] = useState(false);
  const [sellerName, setSellerName] = useState(existingApp?.fullName ?? state.user.name);
  const [sellerShopName, setSellerShopName] = useState(existingApp?.shopName ?? '');
  const [sellerPhone, setSellerPhone] = useState(existingApp?.phone ?? state.user.phone);
  const [sellerCraft, setSellerCraft] = useState<CraftCategory>(existingApp?.craftFamily ?? 'Pottery');
  const [sellerSpecialty, setSellerSpecialty] = useState(existingApp?.specialty ?? '');
  const [sellerYears, setSellerYears] = useState(String(existingApp?.yearsOfExperience ?? 5));
  const [sellerCity, setSellerCity] = useState(existingApp?.city ?? state.user.city);
  const [sellerState, setSellerState] = useState(existingApp?.state ?? '');
  const [sellerStory, setSellerStory] = useState(existingApp?.story ?? '');
  const [sellerPhoto, setSellerPhoto] = useState(existingApp?.photo ?? '');
  const [sellerDocName, setSellerDocName] = useState(existingApp?.verificationDocName ?? '');
  const [sellerDocPreview, setSellerDocPreview] = useState(existingApp?.verificationDocPreview ?? '');
  const [sellerErr, setSellerErr] = useState('');

  const referralUrl = `https://kaladarshan.in/invite/${state.user.referralCode}`;

  const wishlistProducts = state.products.filter((p) =>
    state.wishlist.includes(p.id)
  );
  const artisanMap = new Map(state.artisans.map((a) => [a.id, a]));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (editName.trim().length < 2) return;
    dispatch({
      type: 'UPDATE_USER_PROFILE',
      payload: {
        name: editName.trim(),
        phone: editPhone.trim(),
        city: editCity.trim(),
      },
    });
    updateAuthUser({
      name: editName.trim(),
      mobile: editPhone.trim(),
      city: editCity.trim(),
    });
    showToast({ title: 'Profile updated', variant: 'success' });
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrHouse.trim()) {
      setAddrErr('Enter your house or flat number for exact delivery.');
      return;
    }
    if (!addrCity.trim() || !isValidIndianPincode(addrPin)) {
      setAddrErr('Enter a valid city and 6-digit PIN code starting with 1 to 9.');
      return;
    }
    setAddrErr('');
    const street = [
      addrHouse.trim(),
      addrBuilding.trim(),
      addrRoad.trim(),
      addrArea.trim(),
      addrLandmark.trim() ? `Near ${addrLandmark.trim()}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    dispatch({
      type: 'ADD_ADDRESS',
      payload: {
        id: `addr-${Date.now()}`,
        label: addrLabel.trim() || 'Other',
        fullName: state.user.name,
        phone: state.user.phone,
        houseNumber: addrHouse.trim(),
        buildingName: addrBuilding.trim(),
        road: addrRoad.trim(),
        area: addrArea.trim(),
        landmark: addrLandmark.trim(),
        street,
        city: addrCity.trim(),
        state: addrState.trim() || 'India',
        pincode: addrPin.trim(),
        lat: null,
        lng: null,
        accuracy: null,
        addressStatus: 'Area only: chosen from city list',
        isDefault: state.user.addresses.length === 0,
      },
    });
    setAddrHouse('');
    setAddrBuilding('');
    setAddrRoad('');
    setAddrArea('');
    setAddrLandmark('');
    setAddrCity('');
    setAddrState('');
    setAddrPin('');
    showToast({ title: 'Address saved', variant: 'success' });
  };

  const handleCopyReferral = async () => {
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(referralUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (!copied) {
      try {
        const temp = document.createElement('textarea');
        temp.value = referralUrl;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        copied = document.execCommand('copy');
        document.body.removeChild(temp);
      } catch {
        copied = false;
      }
    }
    showToast({
      title: copied ? 'Referral link copied' : 'Referral link ready to share',
      description: copied
        ? 'Share with friends for ₹500 craft credit each.'
        : referralUrl,
      variant: copied ? 'success' : 'default',
    });
  };

  const handleSellerPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSellerPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVerificationUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSellerDocName(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSellerDocPreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setSellerDocPreview('');
    }
  };

  const handleSellerRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (sellerName.trim().length < 2) {
      setSellerErr('Enter your full artisan or studio owner name.');
      return;
    }
    if (sellerShopName.trim().length < 3) {
      setSellerErr('Enter your craft workshop or studio name.');
      return;
    }
    if (!sellerCity.trim() || !sellerState.trim()) {
      setSellerErr('Enter both city and state for your craft studio.');
      return;
    }
    if (sellerStory.trim().length < 15) {
      setSellerErr('Share at least 15 characters describing your craft lineage and studio process.');
      return;
    }
    if (!sellerDocName.trim()) {
      setSellerErr('Upload an Artisan ID, GI certificate, or studio verification document.');
      return;
    }

    setSellerErr('');
    const matchedCity = INDIAN_CITY_PRESETS.find(
      (c) => c.city.toLowerCase() === sellerCity.trim().toLowerCase()
    );
    const artisanId =
      existingApp?.artisanId ||
      (state.user.artisanId && !state.user.artisanId.startsWith('art-1')
        ? state.user.artisanId
        : `art-reg-${Date.now()}`);
    const photoUrl = sellerPhoto || CRAFT_DEFAULT_PHOTO[sellerCraft];
    const coverPhotoUrl = CRAFT_COVER_PHOTO[sellerCraft];
    const years = Math.max(1, Number(sellerYears) || 1);

    const newArtisan: Artisan = {
      id: artisanId,
      name: sellerName.trim(),
      photo: photoUrl,
      coverPhoto: coverPhotoUrl,
      city: sellerCity.trim(),
      state: sellerState.trim(),
      latitude: matchedCity?.lat ?? 20.5937,
      longitude: matchedCity?.lng ?? 78.9629,
      craftFamily: sellerCraft,
      specialty: sellerSpecialty.trim() || `${sellerCraft} Studio Craft`,
      story: sellerStory.trim(),
      verified: false,
      yearsOfExperience: years,
      salesCount: linkedArtisan?.salesCount ?? 0,
      followers: linkedArtisan?.followers ?? 1,
      workInProgressImages: [photoUrl, coverPhotoUrl],
      approvalStatus: 'pending',
      partnerShopName: `${sellerShopName.trim()}, ${sellerCity.trim()}`,
      verificationDocName: sellerDocName.trim(),
    };

    const application: ArtisanApplication = {
      artisanId,
      fullName: sellerName.trim(),
      shopName: sellerShopName.trim(),
      phone: sellerPhone.trim() || state.user.phone,
      craftFamily: sellerCraft,
      specialty: sellerSpecialty.trim() || `${sellerCraft} Studio Craft`,
      yearsOfExperience: years,
      city: sellerCity.trim(),
      state: sellerState.trim(),
      story: sellerStory.trim(),
      photo: photoUrl,
      verificationDocName: sellerDocName.trim(),
      verificationDocPreview: sellerDocPreview || undefined,
      submittedAt: new Date().toISOString().slice(0, 10),
    };

    dispatch({
      type: 'SUBMIT_ARTISAN_APPLICATION',
      payload: { artisan: newArtisan, application },
    });
    updateAuthUser({
      role: 'artisan',
      artisanStatus: 'pending',
      artisanId,
    });
    setResubmitting(false);
    showToast({
      title: 'Seller application submitted',
      description: 'Your account is waiting for approval.',
      variant: 'success',
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
        <div>
          <h1 className="font-serif text-3xl font-bold">{state.user.name}</h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
            {state.user.email} · {state.user.city} ·{' '}
            <span className="font-semibold text-[#C9A227] tabular-nums">
              {state.user.loyaltyPoints} Loyalty Points
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isApprovedArtisan && (
            <Link
              to="/artisan-dashboard"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#C2643F]/40 text-[#C2643F] hover:bg-[#C2643F]/10"
            >
              Artisan Studio Dashboard
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 hover:bg-[#3B2A20]/5"
            >
              Admin Guild Panel
            </Link>
          )}
          {!isApprovedArtisan && !isAdmin && (
            <button
              type="button"
              onClick={() => {
                setTab('seller');
                setSearchParams({ tab: 'seller' });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#C2643F]/40 text-[#C2643F] hover:bg-[#C2643F]/10"
            >
              <Store className="w-3.5 h-3.5" />
              {isPendingArtisan ? 'Seller Status: Pending' : 'Become an Artisan'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#C2643F]"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'profile' as const, label: 'Profile & Alerts', icon: UserCheck },
          { id: 'addresses' as const, label: `Addresses (${state.user.addresses.length})`, icon: MapPin },
          { id: 'wishlist' as const, label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: 'rewards' as const, label: 'Loyalty & Referrals', icon: Award },
          {
            id: 'seller' as const,
            label:
              artisanStatus === 'none'
                ? 'Become an Artisan'
                : 'Seller Registration',
            icon: Store,
          },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setSearchParams(t.id === 'profile' ? {} : { tab: t.id });
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold craft-transition ${
                tab === t.id
                  ? 'bg-[#C2643F] text-[#FBF7F0]'
                  : 'bg-[#FBF7F0] dark:bg-[#241C17] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {tab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4"
            >
              <h2 className="font-serif text-xl font-semibold">Edit Profile</h2>
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold mb-1">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-xs font-semibold mb-1">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <div>
                <label htmlFor="prof-city" className="block text-xs font-semibold mb-1">
                  Home City
                </label>
                <input
                  id="prof-city"
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
              >
                Save Changes
              </button>
            </form>

            <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#C2643F]" />
                  Notifications Settings
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({
                      type: 'UPDATE_USER_PROFILE',
                      payload: {
                        notifications: {
                          ...state.user.notifications,
                          soundEnabled: true,
                          order_placed: true,
                          order_confirmed: true,
                          order_packed: true,
                          order_shipped: true,
                          order_out_for_delivery: true,
                          order_delivered: true,
                          order_cancelled: true,
                          return_requested: true,
                          return_status_changed: true,
                          refund_processed: true,
                          wishlist_price_drop: true,
                          wishlist_back_in_stock: true,
                        },
                      },
                    });
                    showToast({ title: 'All real-time alerts enabled', variant: 'success' });
                  }}
                  className="text-xs font-semibold text-[#C2643F] hover:underline whitespace-nowrap"
                >
                  Enable all alerts
                </button>
              </div>

              {/* Sound & Demo Mode Controls */}
              <div className="rounded-lg border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#F6EFE3] dark:bg-[#1A1411] p-3.5 space-y-3">
                <label className="flex items-center justify-between text-sm cursor-pointer">
                  <div>
                    <span className="font-semibold">Sound alerts</span>
                    <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                      Soft two-tone Web Audio chime for new notifications
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={state.user.notifications.soundEnabled}
                    onChange={(e) =>
                      dispatch({
                        type: 'UPDATE_USER_PROFILE',
                        payload: {
                          notifications: {
                            ...state.user.notifications,
                            soundEnabled: e.target.checked,
                          },
                        },
                      })
                    }
                    className="accent-[#C2643F] w-4 h-4 shrink-0 ml-3"
                  />
                </label>

                <div className="pt-2.5 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 space-y-2.5">
                  <label className="flex items-center justify-between text-sm cursor-pointer">
                    <div>
                      <span className="font-semibold">Demo mode</span>
                      <p className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                        Allow triggering sample notifications for testing
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={state.user.notifications.demoMode}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_USER_PROFILE',
                          payload: {
                            notifications: {
                              ...state.user.notifications,
                              demoMode: e.target.checked,
                            },
                          },
                        })
                      }
                      className="accent-[#C2643F] w-4 h-4 shrink-0 ml-3"
                    />
                  </label>

                  {state.user.notifications.demoMode && (
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#6A8259] dark:text-[#9CB08B]">
                          Demo mode is on
                        </span>
                        <button
                          type="button"
                          onClick={() => emitSampleNotification()}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] hover:opacity-90"
                        >
                          Send sample notification
                        </button>
                      </div>

                      <div className="pt-2.5 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
                        <p className="text-xs font-semibold flex items-center gap-1.5 mb-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#C2643F]" />
                          Demo Role Switcher
                        </p>
                        <p className="text-[11px] text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 mb-2">
                          Switch roles for presentation testing (Buyer, Pending Artisan, Approved Artisan, or Admin).
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            {
                              id: 'buyer',
                              label: 'Buyer',
                              active: isBuyer,
                              onClick: () => setDemoRole('buyer'),
                            },
                            {
                              id: 'pending',
                              label: 'Artisan (Pending)',
                              active: isPendingArtisan,
                              onClick: () => setDemoRole('artisan', 'pending'),
                            },
                            {
                              id: 'approved',
                              label: 'Artisan (Approved)',
                              active: isApprovedArtisan,
                              onClick: () => setDemoRole('artisan', 'approved'),
                            },
                            {
                              id: 'admin',
                              label: 'Admin',
                              active: isAdmin,
                              onClick: () => setDemoRole('admin'),
                            },
                          ].map((roleBtn) => (
                            <button
                              key={roleBtn.id}
                              type="button"
                              onClick={roleBtn.onClick}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border craft-transition ${
                                roleBtn.active
                                  ? 'bg-[#C2643F] text-[#FBF7F0] border-[#C2643F]'
                                  : 'bg-[#FBF7F0] dark:bg-[#241C17] border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 hover:border-[#C2643F]'
                              }`}
                            >
                              {roleBtn.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                {[
                  {
                    group: 'Order Lifecycle',
                    items: [
                      ['order_placed', 'Order placed confirmation'],
                      ['order_confirmed', 'Order confirmed by artisan'],
                      ['order_packed', 'Order packed at studio'],
                      ['order_shipped', 'Order shipped with courier tracking'],
                      ['order_out_for_delivery', 'Order out for delivery'],
                      ['order_delivered', 'Order delivered confirmation'],
                      ['order_cancelled', 'Order cancellation updates'],
                    ] as const,
                  },
                  {
                    group: 'Returns & Refunds',
                    items: [
                      ['return_requested', 'Return & exchange request received'],
                      ['return_status_changed', 'Return pickup & inspection status updates'],
                      ['refund_processed', 'Refund processed alerts'],
                    ] as const,
                  },
                  {
                    group: 'Wishlist Alerts',
                    items: [
                      ['wishlist_price_drop', 'Price drop on a wishlist item'],
                      ['wishlist_back_in_stock', 'Back in stock on a wishlist item'],
                    ] as const,
                  },
                  {
                    group: 'Journal & Community',
                    items: [
                      ['artisanStories', 'New stories from followed artisans'],
                      ['workshopAlerts', 'Nearby fairs & hands-on workshops'],
                      ['promotionalOffers', 'Seasonal guild showcase coupons'],
                    ] as const,
                  },
                ].map((section) => (
                  <div key={section.group}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 mb-1.5">
                      {section.group}
                    </p>
                    <div className="divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10">
                      {section.items.map(([key, label]) => (
                        <label
                          key={key}
                          className="flex items-center justify-between py-2 text-sm cursor-pointer"
                        >
                          <span>{label}</span>
                          <input
                            type="checkbox"
                            checked={state.user.notifications[key]}
                            onChange={(e) =>
                              dispatch({
                                type: 'UPDATE_USER_PROFILE',
                                payload: {
                                  notifications: {
                                    ...state.user.notifications,
                                    [key]: e.target.checked,
                                  },
                                },
                              })
                            }
                            className="accent-[#C2643F] w-4 h-4 shrink-0 ml-3"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              {state.user.addresses.length === 0 ? (
                <div className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-6 text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                  No saved addresses yet. Use the location picker on Home or Shop to save your detected spot, or add one here.
                </div>
              ) : (
                state.user.addresses.map((addr) => {
                  const fullLine =
                    [
                      addr.houseNumber,
                      addr.buildingName,
                      addr.road,
                      addr.area,
                      addr.landmark ? `Near ${addr.landmark}` : '',
                    ]
                      .filter(Boolean)
                      .join(', ') || addr.street;

                  return (
                    <div
                      key={addr.id}
                      className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-4 flex items-start justify-between gap-4"
                    >
                      <div className="text-sm space-y-1">
                        <p className="font-semibold">
                          {addr.label}{' '}
                          {addr.isDefault && (
                            <span className="text-xs text-[#6A8259] dark:text-[#9CB08B]">
                              · Default
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
                          {fullLine}, {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                        {addr.addressStatus && (
                          <p className="text-[11px] font-semibold text-[#3B2A20]/85 dark:text-[#F3EAE0]/85">
                            {addr.addressStatus}
                          </p>
                        )}
                        {addr.lat != null && addr.lng != null && (
                          <p className="font-mono text-[11px] text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                            {addr.lat.toFixed(6)}, {addr.lng.toFixed(6)}
                            {addr.accuracy != null ? ` · Accuracy: ${addr.accuracy} m` : ''}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={() =>
                              dispatch({ type: 'SET_DEFAULT_ADDRESS', payload: addr.id })
                            }
                            className="text-xs font-semibold text-[#C2643F] hover:underline"
                          >
                            Set default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: 'REMOVE_ADDRESS', payload: addr.id })
                          }
                          aria-label="Remove address"
                          className="p-1.5 text-[#3B2A20]/60 hover:text-[#C2643F]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="lg:col-span-5 rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-5 space-y-3 text-sm"
            >
              <h2 className="font-serif text-lg font-semibold flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#C2643F]" />
                Add Saved Address
              </h2>
              <input
                type="text"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (Home / Studio)"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={addrHouse}
                  onChange={(e) => setAddrHouse(e.target.value)}
                  placeholder="House or flat number *"
                  className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
                <input
                  type="text"
                  value={addrBuilding}
                  onChange={(e) => setAddrBuilding(e.target.value)}
                  placeholder="Building or society"
                  className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={addrRoad}
                  onChange={(e) => setAddrRoad(e.target.value)}
                  placeholder="Road"
                  className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
                <input
                  type="text"
                  value={addrArea}
                  onChange={(e) => setAddrArea(e.target.value)}
                  placeholder="Area"
                  className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <input
                type="text"
                value={addrLandmark}
                onChange={(e) => setAddrLandmark(e.target.value)}
                placeholder="Landmark"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City *"
                  className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
                <input
                  type="text"
                  value={addrState}
                  onChange={(e) => setAddrState(e.target.value)}
                  placeholder="State"
                  className="px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit PIN Code *"
                className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] font-mono"
              />
              {addrErr && <p className="text-xs text-[#C2643F]">{addrErr}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg font-semibold bg-[#C2643F] text-[#FBF7F0]"
              >
                Save Address
              </button>
            </form>
          </div>
        )}

        {tab === 'wishlist' && (
          <div>
            {wishlistProducts.length === 0 ? (
              <div className="rounded-xl border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] p-10 text-center">
                <p className="font-serif text-xl font-semibold">No saved pieces yet</p>
                <Link
                  to="/shop"
                  className="mt-4 inline-block px-5 py-2 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0]"
                >
                  Explore Crafts
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {wishlistProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    artisan={artisanMap.get(p.artisanId)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'rewards' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#C9A227]/40 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-3">
              <p className="text-xs uppercase tracking-wider text-[#9B7A14] dark:text-[#E1BC43]">
                Craft Collector Rewards
              </p>
              <p className="font-serif text-3xl font-bold tabular-nums">
                {state.user.loyaltyPoints} Points
              </p>
              <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                Worth {formatINR(state.user.loyaltyPoints)} toward upcoming workshop bookings or heirloom commissions. You earn 1 point per ₹50 spent.
              </p>
            </div>

            <div className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-3">
              <p className="font-serif text-xl font-semibold">Invite Fellow Collectors</p>
              <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                Share your referral link. Friends get 10% off their first craft piece, and you earn 250 loyalty points.
              </p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={referralUrl}
                  aria-label="Your referral URL"
                  className="flex-1 min-w-0 px-3 py-2 rounded-lg text-xs font-mono border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                />
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] whitespace-nowrap shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Link
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'seller' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">
                  Guild Verification Status
                </p>

                {artisanStatus === 'none' && (
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-bold">Become an Artisan</h2>
                    <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 leading-relaxed">
                      Apply to list handmade heirlooms directly from your studio, receive 90% of every sale, and share verified provenance with collectors worldwide.
                    </p>
                  </div>
                )}

                {artisanStatus !== 'none' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      {isPendingArtisan && (
                        <>
                          <span className="w-2.5 h-2.5 rounded-full bg-[#C9A227]" aria-hidden="true" />
                          <Clock className="w-4 h-4 text-[#9B7A14] dark:text-[#E1BC43]" />
                          <span className="text-sm font-semibold text-[#9B7A14] dark:text-[#E1BC43]">
                            Status: Pending
                          </span>
                        </>
                      )}
                      {isApprovedArtisan && (
                        <>
                          <span className="w-2.5 h-2.5 rounded-full bg-[#6A8259]" aria-hidden="true" />
                          <CheckCircle2 className="w-4 h-4 text-[#6A8259] dark:text-[#9CB08B]" />
                          <span className="text-sm font-semibold text-[#6A8259] dark:text-[#9CB08B]">
                            Status: Approved
                          </span>
                        </>
                      )}
                      {isRejectedArtisan && (
                        <>
                          <span className="w-2.5 h-2.5 rounded-full bg-[#C2643F]" aria-hidden="true" />
                          <XCircle className="w-4 h-4 text-[#C2643F]" />
                          <span className="text-sm font-semibold text-[#C2643F]">
                            Status: Rejected
                          </span>
                        </>
                      )}
                    </div>

                    <p className="text-sm text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
                      {isPendingArtisan &&
                        'Your account is waiting for approval. Our Guild council reviews craft authenticity and studio verification documents within 48 hours.'}
                      {isApprovedArtisan &&
                        'Your artisan studio is verified and active. You can list craft pieces, track orders, and manage payouts from your studio dashboard.'}
                      {isRejectedArtisan &&
                        'Your application was not approved yet. Please review your craft story and verification document and resubmit below.'}
                    </p>

                    {(existingApp || linkedArtisan) && (
                      <div className="rounded-lg border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#F6EFE3] dark:bg-[#1A1411] p-3.5 text-xs space-y-1.5">
                        <p className="font-semibold text-sm">
                          {existingApp?.shopName ?? linkedArtisan?.partnerShopName}
                        </p>
                        <p className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                          Maker: {existingApp?.fullName ?? linkedArtisan?.name} ·{' '}
                          {existingApp?.craftFamily ?? linkedArtisan?.craftFamily}
                        </p>
                        <p className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                          Location: {existingApp?.city ?? linkedArtisan?.city},{' '}
                          {existingApp?.state ?? linkedArtisan?.state}
                        </p>
                        {(existingApp?.verificationDocName || linkedArtisan?.verificationDocName) && (
                          <p className="inline-flex items-center gap-1.5 text-[#3B2A20]/80 dark:text-[#F3EAE0]/80">
                            <FileCheck2 className="w-3.5 h-3.5 text-[#6A8259]" />
                            Document:{' '}
                            {existingApp?.verificationDocName ?? linkedArtisan?.verificationDocName}
                          </p>
                        )}
                      </div>
                    )}

                    {isPendingArtisan && (
                      <Link
                        to="/artisan-dashboard"
                        className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg text-xs font-semibold border border-[#C2643F]/40 text-[#C2643F] hover:bg-[#C2643F]/10"
                      >
                        Preview Studio Dashboard (Read-only)
                      </Link>
                    )}

                    {isApprovedArtisan && (
                      <Link
                        to="/artisan-dashboard"
                        className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0]"
                      >
                        Open Artisan Studio Dashboard
                      </Link>
                    )}

                    {isRejectedArtisan && !resubmitting && (
                      <button
                        type="button"
                        onClick={() => setResubmitting(true)}
                        className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0]"
                      >
                        Update & Resubmit Application
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              {(artisanStatus === 'none' || resubmitting) ? (
                <form
                  onSubmit={handleSellerRegistration}
                  className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-semibold">
                      {resubmitting ? 'Resubmit Seller Application' : 'Artisan Seller Registration'}
                    </h3>
                    {resubmitting && (
                      <button
                        type="button"
                        onClick={() => setResubmitting(false)}
                        className="text-xs font-semibold text-[#C2643F] hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="seller-name" className="block text-xs font-semibold mb-1">
                        Full Name
                      </label>
                      <input
                        id="seller-name"
                        type="text"
                        value={sellerName}
                        onChange={(e) => setSellerName(e.target.value)}
                        placeholder="Master Artisan Name"
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      />
                    </div>
                    <div>
                      <label htmlFor="seller-shop" className="block text-xs font-semibold mb-1">
                        Studio / Workshop Name
                      </label>
                      <input
                        id="seller-shop"
                        type="text"
                        value={sellerShopName}
                        onChange={(e) => setSellerShopName(e.target.value)}
                        placeholder="e.g. Sanganer Kiln Collective"
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="seller-phone" className="block text-xs font-semibold mb-1">
                        Phone Number
                      </label>
                      <input
                        id="seller-phone"
                        type="tel"
                        value={sellerPhone}
                        onChange={(e) => setSellerPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      />
                    </div>
                    <div>
                      <label htmlFor="seller-craft" className="block text-xs font-semibold mb-1">
                        Primary Craft
                      </label>
                      <select
                        id="seller-craft"
                        value={sellerCraft}
                        onChange={(e) => setSellerCraft(e.target.value as CraftCategory)}
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      >
                        {CRAFT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="seller-years" className="block text-xs font-semibold mb-1">
                        Years of Practice
                      </label>
                      <input
                        id="seller-years"
                        type="number"
                        min={1}
                        max={80}
                        value={sellerYears}
                        onChange={(e) => setSellerYears(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="seller-city" className="block text-xs font-semibold mb-1">
                        City / Craft Cluster
                      </label>
                      <input
                        id="seller-city"
                        type="text"
                        value={sellerCity}
                        onChange={(e) => setSellerCity(e.target.value)}
                        placeholder="e.g. Jaipur"
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      />
                    </div>
                    <div>
                      <label htmlFor="seller-state" className="block text-xs font-semibold mb-1">
                        State
                      </label>
                      <input
                        id="seller-state"
                        type="text"
                        value={sellerState}
                        onChange={(e) => setSellerState(e.target.value)}
                        placeholder="e.g. Rajasthan"
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      />
                    </div>
                    <div>
                      <label htmlFor="seller-specialty" className="block text-xs font-semibold mb-1">
                        Specialty Technique
                      </label>
                      <input
                        id="seller-specialty"
                        type="text"
                        value={sellerSpecialty}
                        onChange={(e) => setSellerSpecialty(e.target.value)}
                        placeholder="e.g. Natural Indigo Pit Loom"
                        className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="seller-story" className="block text-xs font-semibold mb-1">
                      Craft Story & Studio Lineage
                    </label>
                    <textarea
                      id="seller-story"
                      rows={3}
                      value={sellerStory}
                      onChange={(e) => setSellerStory(e.target.value)}
                      placeholder="Describe your traditional technique, raw materials, and workshop heritage..."
                      className="w-full px-3 py-2 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-dashed border-[#3B2A20]/25 dark:border-[#F6EFE3]/25 p-3.5 bg-[#F6EFE3] dark:bg-[#1A1411] space-y-2">
                      <label htmlFor="seller-photo" className="block text-xs font-semibold">
                        Artisan / Studio Photo
                      </label>
                      <label
                        htmlFor="seller-photo"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 cursor-pointer hover:border-[#C2643F]"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Upload Studio Photo
                      </label>
                      <input
                        id="seller-photo"
                        type="file"
                        accept="image/*"
                        onChange={handleSellerPhotoUpload}
                        className="sr-only"
                      />
                      {sellerPhoto && (
                        <img
                          src={sellerPhoto}
                          alt="Studio preview"
                          className="w-16 h-16 rounded-lg object-cover border border-[#3B2A20]/15"
                        />
                      )}
                    </div>

                    <div className="rounded-lg border border-dashed border-[#3B2A20]/25 dark:border-[#F6EFE3]/25 p-3.5 bg-[#F6EFE3] dark:bg-[#1A1411] space-y-2">
                      <label htmlFor="seller-doc" className="block text-xs font-semibold">
                        Verification Document (Artisan ID / GI Tag)
                      </label>
                      <label
                        htmlFor="seller-doc"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 cursor-pointer hover:border-[#C2643F]"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Upload Verification Doc
                      </label>
                      <input
                        id="seller-doc"
                        type="file"
                        accept="image/*,.pdf,.doc,.docx"
                        onChange={handleVerificationUpload}
                        className="sr-only"
                      />
                      {sellerDocName && (
                        <p className="text-xs font-medium text-[#6A8259] dark:text-[#9CB08B] truncate">
                          Attached: {sellerDocName}
                        </p>
                      )}
                      {sellerDocPreview && (
                        <img
                          src={sellerDocPreview}
                          alt="Verification document preview"
                          className="w-16 h-16 rounded-lg object-cover border border-[#3B2A20]/15"
                        />
                      )}
                    </div>
                  </div>

                  {sellerErr && <p className="text-xs font-medium text-[#C2643F]">{sellerErr}</p>}

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5230]"
                  >
                    Submit Seller Application
                  </button>
                </form>
              ) : (
                <div className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] p-6 space-y-4">
                  <h3 className="font-serif text-xl font-semibold">Studio Application Summary</h3>
                  <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 leading-relaxed">
                    {existingApp?.story ?? linkedArtisan?.story}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                    <div className="p-3 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411]">
                      <p className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">Craft Family</p>
                      <p className="font-semibold mt-0.5">
                        {existingApp?.craftFamily ?? linkedArtisan?.craftFamily}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411]">
                      <p className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">Experience</p>
                      <p className="font-semibold mt-0.5">
                        {existingApp?.yearsOfExperience ?? linkedArtisan?.yearsOfExperience} years
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-[#F6EFE3] dark:bg-[#1A1411]">
                      <p className="text-[#3B2A20]/60 dark:text-[#F3EAE0]/60">Submitted</p>
                      <p className="font-semibold mt-0.5">
                        {existingApp?.submittedAt ?? 'Verified Record'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
