import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotifications } from '../context/NotificationContext';
import { useRole } from '../hooks/useRole.js';
import { HandloomDivider } from './HandloomDivider';

const NAV_LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/artisans', label: 'Artisans' },
  { to: '/stories', label: 'Stories' },
  { to: '/custom-order', label: 'Custom Orders' },
  { to: '/events', label: 'Events' },
  { to: '/about', label: 'About' },
];

function formatNotificationTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

/**
 * Sticky single-row marketplace navbar with mobile focus-trapped drawer,
 * Escape-to-close support, live search overlay, notifications bell dropdown,
 * dark mode toggle, and real-time cart count.
 */
export function Navbar() {
  const { state, dispatch, cartCount } = useAppContext();
  const { user: authUser, logout } = useAuth();
  const {
    notifications,
    unreadCount,
    isBellPulsing,
    markAsRead,
    markAllAsRead,
    clearAll,
  } = useNotifications();
  const {
    isAuthenticated,
    isCustomer,
    isApprovedArtisan,
    isPendingArtisan,
    isAdmin,
  } = useRole();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const latestNotifications = notifications.slice(0, 20);
  const displayName = authUser?.name || state.user.name;
  const roleBadgeLabel = isAdmin
    ? 'Admin'
    : isApprovedArtisan
      ? 'Artisan'
      : isPendingArtisan
        ? 'Artisan · Pending'
        : 'Customer';

  const searchResults =
    searchQuery.trim().length > 1
      ? state.products
          .filter(
            (p) =>
              p.moderationStatus === 'approved' &&
              (p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.category.toLowerCase().includes(searchQuery.toLowerCase()))
          )
          .slice(0, 6)
      : [];

  // Escape key handling for search, notifications dropdown, user menu, and mobile menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        if (notifOpen) setNotifOpen(false);
        if (userMenuOpen) setUserMenuOpen(false);
        if (mobileOpen) {
          setMobileOpen(false);
          mobileMenuBtnRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, notifOpen, userMenuOpen, mobileOpen]);

  // Close notifications & user menu dropdowns on outside click
  useEffect(() => {
    if (!notifOpen && !userMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        notifOpen &&
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
      if (
        userMenuOpen &&
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [notifOpen, userMenuOpen]);

  // Focus trap inside mobile menu drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const container = mobileDrawerRef.current;
    if (!container) return;
    const focusables = container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input, select'
    );
    focusables[0]?.focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    container.addEventListener('keydown', handleTab);
    return () => container.removeEventListener('keydown', handleTab);
  }, [mobileOpen]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6EFE3]/95 dark:bg-[#1A1411]/95 backdrop-blur-md border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Brand Wordmark */}
        <Link
          to="/"
          aria-label="Kaladarshan"
          className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#3B2A20] dark:text-[#F6EFE3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C2643F]"
        >
          Kaladarshan
        </Link>

        {/* Primary Desktop Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3B2A20]/80 dark:text-[#F3EAE0]/80"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b-2 craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F] ${
                  isActive
                    ? 'border-[#C2643F] text-[#C2643F] font-semibold'
                    : 'border-transparent hover:text-[#C2643F]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Icon Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setNotifOpen(false);
            }}
            aria-label="Search crafts and artisans"
            aria-expanded={searchOpen}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#3B2A20] dark:text-[#F3EAE0] hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8 craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
            aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#3B2A20] dark:text-[#F3EAE0] hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8 craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            {state.theme === 'dark' ? (
              <Sun className="w-5 h-5 text-[#C9A227]" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          {/* Real-Time Notifications Bell & Dropdown (logged-in users) */}
          {isAuthenticated && (
            <div ref={notifContainerRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setSearchOpen(false);
              }}
              aria-label={`Notifications (${unreadCount} unread)`}
              aria-expanded={notifOpen}
              aria-haspopup="true"
              className={`relative w-10 h-10 rounded-lg flex items-center justify-center text-[#3B2A20] dark:text-[#F3EAE0] hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8 craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F] ${
                isBellPulsing ? 'ring-2 ring-[#C2643F]/60 bg-[#C2643F]/10' : ''
              }`}
            >
              {isBellPulsing && (
                <span
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full bg-[#C2643F]/30 animate-ping"
                />
              )}
              <Bell
                className={`w-5 h-5 relative z-10 craft-transition ${
                  isBellPulsing ? 'text-[#C2643F] scale-110' : ''
                }`}
                aria-hidden="true"
              />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 z-10 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2643F] text-[#FBF7F0] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Recent notifications"
                className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-full sm:mt-2 w-[calc(100vw-24px)] sm:w-96 max-w-sm rounded-xl border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] shadow-xl z-50 overflow-hidden"
              >
                <div className="px-4 py-3 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-serif text-sm font-bold text-[#3B2A20] dark:text-[#F6EFE3]">
                      Notifications
                    </p>
                    <p className="text-[11px] text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 tabular-nums">
                      {unreadCount} unread · Latest {latestNotifications.length}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2643F] hover:underline whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        Mark all read
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAll}
                        className="text-xs font-semibold text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#C2643F] whitespace-nowrap"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                </div>

                {latestNotifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
                    No notifications yet. Order updates and wishlist alerts appear here.
                  </p>
                ) : (
                  <ul className="max-h-96 overflow-y-auto divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10">
                    {latestNotifications.map((notif) => (
                      <li key={notif.id}>
                        <button
                          type="button"
                          onClick={() => {
                            markAsRead(notif.id);
                            setNotifOpen(false);
                            if (notif.link) navigate(notif.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5 craft-transition flex flex-col gap-1 border-l-2 ${
                            notif.read
                              ? 'border-l-transparent opacity-80'
                              : 'border-l-[#C2643F] bg-[#C2643F]/5 dark:bg-[#C2643F]/10'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-[#3B2A20] dark:text-[#F3EAE0]">
                              {notif.title}
                            </span>
                            <span className="text-[11px] text-[#3B2A20]/60 dark:text-[#F3EAE0]/60 whitespace-nowrap shrink-0 tabular-nums">
                              {formatNotificationTime(notif.createdAt)}
                            </span>
                          </div>
                          <p className="text-xs text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 leading-snug">
                            {notif.message}
                          </p>
                          <span
                            className={`text-[10px] font-semibold uppercase tracking-wider ${
                              notif.read
                                ? 'text-[#3B2A20]/50 dark:text-[#F3EAE0]/50'
                                : 'text-[#C2643F]'
                            }`}
                          >
                            {notif.read ? 'Read' : 'Unread'}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="px-4 py-2.5 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#F6EFE3]/70 dark:bg-[#1A1411]/70 flex items-center justify-between text-xs">
                  <Link
                    to="/account"
                    onClick={() => setNotifOpen(false)}
                    className="font-semibold text-[#C2643F] hover:underline"
                  >
                    Notification preferences →
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setNotifOpen(false)}
                    className="text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#C2643F]"
                  >
                    Track orders
                  </Link>
                </div>
              </div>
            )}
            </div>
          )}

          {isAuthenticated && (
            <Link
              to="/account?tab=wishlist"
              aria-label={`Wishlist (${state.wishlist.length} saved)`}
              className="relative w-10 h-10 rounded-lg hidden sm:flex items-center justify-center text-[#3B2A20] dark:text-[#F3EAE0] hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8 craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
            >
              <Heart className="w-5 h-5" aria-hidden="true" />
              {state.wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#8A9A7B] text-[#1A1411] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {state.wishlist.length}
                </span>
              )}
            </Link>
          )}

          <Link
            to="/cart"
            aria-label={`Shopping bag (${cartCount} items)`}
            className="relative w-10 h-10 rounded-lg flex items-center justify-center text-[#3B2A20] dark:text-[#F3EAE0] hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8 craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2643F] text-[#FBF7F0] text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </Link>

          {!isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2 ml-1">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 text-[#3B2A20] dark:text-[#F3EAE0] hover:border-[#C2643F] hover:text-[#C2643F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5230] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              >
                Sign up
              </Link>
            </div>
          ) : (
            <div ref={userMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((v) => !v);
                  setNotifOpen(false);
                  setSearchOpen(false);
                }}
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] hover:border-[#C2643F] craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              >
                <User className="w-4 h-4 text-[#C2643F] shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold max-w-[100px] truncate">
                  {displayName}
                </span>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#EFE6D7] dark:bg-[#1A1411] text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 whitespace-nowrap">
                  {roleBadgeLabel}
                </span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70 shrink-0" aria-hidden="true" />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  aria-label="User account menu"
                  className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#FBF7F0] dark:bg-[#241C17] shadow-xl z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
                    <p className="text-sm font-semibold text-[#3B2A20] dark:text-[#F6EFE3] truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 truncate">
                      {authUser?.email || state.user.email} · {roleBadgeLabel}
                    </p>
                  </div>

                  <div className="py-1.5 text-sm">
                    <Link
                      to="/orders"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5"
                    >
                      My Orders
                    </Link>
                    <Link
                      to="/account?tab=wishlist"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5"
                    >
                      Wishlist ({state.wishlist.length})
                    </Link>
                    <Link
                      to="/account?tab=addresses"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5"
                    >
                      Addresses
                    </Link>
                    <Link
                      to="/account?tab=rewards"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5"
                    >
                      Loyalty Points ({state.user.loyaltyPoints})
                    </Link>
                    <Link
                      to="/account"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2 hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5"
                    >
                      Account Settings
                    </Link>

                    {isApprovedArtisan && (
                      <Link
                        to="/artisan-dashboard"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 font-semibold text-[#C2643F] hover:bg-[#C2643F]/8 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 mt-1 pt-2"
                      >
                        Artisan Studio Dashboard
                      </Link>
                    )}
                    {isPendingArtisan && (
                      <Link
                        to="/artisan-dashboard"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 font-semibold text-[#9B7A14] dark:text-[#E1BC43] hover:bg-[#C9A227]/10 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 mt-1 pt-2"
                      >
                        Studio Dashboard (Pending)
                      </Link>
                    )}
                    {isAdmin && (
                      <Link
                        to="/admin"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 font-semibold text-[#C2643F] hover:bg-[#C2643F]/8 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 mt-1 pt-2"
                      >
                        Admin Guild Panel
                      </Link>
                    )}
                    {isCustomer && (
                      <Link
                        to="/account?tab=seller"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="block px-4 py-2 font-semibold text-[#6A8259] dark:text-[#9CB08B] hover:bg-[#6A8259]/10 border-t border-[#3B2A20]/8 dark:border-[#F6EFE3]/10 mt-1 pt-2"
                      >
                        Become an Artisan
                      </Link>
                    )}
                  </div>

                  <div className="border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 p-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#C2643F] hover:bg-[#C2643F]/10"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            ref={mobileMenuBtnRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center text-[#3B2A20] dark:text-[#F3EAE0] hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8 focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Subtle handloom-inspired border under navbar */}
      <HandloomDivider />

      {/* Live Search Dropdown */}
      {searchOpen && (
        <div className="border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 bg-[#FBF7F0] dark:bg-[#241C17] py-4 px-4 sm:px-6">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <label htmlFor="nav-live-search" className="sr-only">
                Search handcrafted products
              </label>
              <input
                ref={searchInputRef}
                id="nav-live-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pottery, Banarasi silk, rosewood, Bidriware…"
                className="flex-1 px-4 py-2.5 rounded-lg border border-[#3B2A20]/15 dark:border-[#F6EFE3]/15 bg-[#F6EFE3] dark:bg-[#1A1411] text-sm focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5332] whitespace-nowrap shrink-0"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2.5 rounded-lg text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:bg-[#3B2A20]/8"
              >
                <X className="w-4 h-4" />
              </button>
            </form>

            {searchResults.length > 0 && (
              <ul className="mt-3 divide-y divide-[#3B2A20]/8 dark:divide-[#F6EFE3]/10">
                {searchResults.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/product/${item.id}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between py-2 px-2 rounded-lg hover:bg-[#3B2A20]/5 dark:hover:bg-[#F6EFE3]/5 text-sm"
                    >
                      <span className="font-medium truncate">{item.name}</span>
                      <span className="text-xs text-[#3B2A20]/65 dark:text-[#F3EAE0]/65 ml-3 shrink-0">
                        {item.category} · ₹{item.price.toLocaleString('en-IN')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer with Focus Trap */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#1A1411]/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setMobileOpen(false);
              mobileMenuBtnRef.current?.focus();
            }
          }}
        >
          <div
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-[#FBF7F0] dark:bg-[#241C17] border-l border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 p-6 flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#3B2A20]/10 dark:border-[#F6EFE3]/12">
                <span className="font-serif text-lg font-bold">Kaladarshan</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    mobileMenuBtnRef.current?.focus();
                  }}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg hover:bg-[#3B2A20]/8"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 flex flex-col gap-1" aria-label="Mobile menu links">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8"
                  >
                    {link.label}
                  </Link>
                ))}
                {isAuthenticated && (
                  <>
                    <Link
                      to="/orders"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8"
                    >
                      My Orders &amp; Tracking
                    </Link>
                    <Link
                      to="/returns"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8"
                    >
                      Returns &amp; Exchanges
                    </Link>
                    <Link
                      to="/account?tab=wishlist"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8"
                    >
                      Wishlist ({state.wishlist.length})
                    </Link>
                    <Link
                      to="/account?tab=addresses"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8"
                    >
                      Addresses
                    </Link>
                    <Link
                      to="/account?tab=rewards"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8"
                    >
                      Loyalty Points ({state.user.loyaltyPoints})
                    </Link>
                    <Link
                      to="/account"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-[#3B2A20]/6 dark:hover:bg-[#F6EFE3]/8"
                    >
                      Account Settings
                    </Link>
                  </>
                )}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/12 space-y-2">
              {!isAuthenticated ? (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full text-center px-3 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full text-center px-3 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0]"
                  >
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  <div className="px-2 pb-1 text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
                    <span className="font-semibold text-[#3B2A20] dark:text-[#F6EFE3]">
                      {displayName}
                    </span>{' '}
                    · {roleBadgeLabel}
                  </div>
                  {isApprovedArtisan && (
                    <Link
                      to="/artisan-dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center px-3 py-2 rounded-lg text-xs font-semibold border border-[#C2643F]/40 text-[#C2643F]"
                    >
                      Artisan Studio Dashboard
                    </Link>
                  )}
                  {isPendingArtisan && (
                    <Link
                      to="/artisan-dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center px-3 py-2 rounded-lg text-xs font-semibold border border-[#C9A227]/50 text-[#9B7A14] dark:text-[#E1BC43]"
                    >
                      Studio Dashboard (Pending)
                    </Link>
                  )}
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center px-3 py-2 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20"
                    >
                      Admin Guild Panel
                    </Link>
                  )}
                  {isCustomer && (
                    <Link
                      to="/account?tab=seller"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center px-3 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0]"
                    >
                      Become an Artisan
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                      navigate('/');
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#C2643F] hover:bg-[#C2643F]/10"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
