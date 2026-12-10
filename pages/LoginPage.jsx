import { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, ShieldAlert, UserCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthSplitLayout } from '../components/AuthSplitLayout.jsx';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext.jsx';
import { DEMO_USERS } from '../data/users.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 60;

export function LoginPage() {
  useDocumentTitle('Log In', 'Sign in as a Kaladarshan customer or artisan studio.');

  const { showToast } = useAppContext();
  const { login, continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromLocation = location.state?.from;
  const redirectPath = fromLocation?.pathname
    ? `${fromLocation.pathname}${fromLocation.search || ''}${fromLocation.hash || ''}`
    : null;

  const [roleTab, setRoleTab] = useState('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!lockedUntil) {
      setSecondsLeft(0);
      return;
    }
    const updateRemaining = () => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockedUntil(null);
        setSecondsLeft(0);
        setFailedAttempts(0);
        setErrorMsg('');
      } else {
        setSecondsLeft(remaining);
      }
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 500);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  const isLocked = Boolean(lockedUntil && secondsLeft > 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked || loading) return;

    if (!email.trim() || !password) {
      setErrorMsg('Enter both your email address and password.');
      return;
    }

    setErrorMsg('');
    setLoading(true);
    try {
      const loggedIn = await login({
        email: email.trim(),
        password,
        role: roleTab,
        rememberMe,
      });

      setFailedAttempts(0);
      setLockedUntil(null);

      if (loggedIn.role === 'artisan' && loggedIn.artisanStatus === 'pending') {
        showToast({
          title: `Welcome, ${loggedIn.name}`,
          description: 'Your account is waiting for approval.',
          variant: 'warning',
        });
      } else {
        showToast({
          title: `Welcome back, ${loggedIn.name}`,
          description:
            loggedIn.role === 'admin'
              ? 'Signed in to Admin Guild Panel.'
              : loggedIn.role === 'artisan'
                ? 'Signed in to your Artisan Studio Dashboard.'
                : 'Signed in to your collector account.',
          variant: 'success',
        });
      }

      if (redirectPath) {
        navigate(redirectPath, { replace: true });
      } else if (loggedIn.role === 'artisan') {
        navigate('/artisan-dashboard', { replace: true });
      } else if (loggedIn.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/account', { replace: true });
      }
    } catch {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
        const until = Date.now() + LOCKOUT_SECONDS * 1000;
        setLockedUntil(until);
        setSecondsLeft(LOCKOUT_SECONDS);
        setErrorMsg(
          `Too many failed login attempts. Try again in ${LOCKOUT_SECONDS}s.`
        );
        showToast({
          title: 'Login temporarily locked',
          description: 'Please wait 60 seconds before trying again.',
          variant: 'error',
        });
      } else {
        setErrorMsg('Invalid email or password.');
        showToast({
          title: 'Invalid email or password.',
          variant: 'error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    continueAsGuest();
    showToast({
      title: 'Continuing as guest',
      description: 'You can browse handicrafts and check out as a guest.',
      variant: 'default',
    });
    navigate('/shop');
  };

  const handleFillDemo = (account) => {
    setRoleTab(account.role === 'artisan' ? 'artisan' : 'customer');
    setEmail(account.email);
    setPassword(account.password);
    setErrorMsg('');
  };

  return (
    <AuthSplitLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#3B2A20] dark:text-[#F6EFE3]">
            Log in to Kaladarshan
          </h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
            Choose your account type to continue to your collector or artisan portal.
          </p>
        </div>

        {/* Role Switch Tabs */}
        <div
          role="tablist"
          aria-label="Account type"
          className="grid grid-cols-2 p-1 rounded-xl bg-[#EFE6D7] dark:bg-[#1A1411] border border-[#3B2A20]/10 dark:border-[#F6EFE3]/10"
        >
          {[
            { id: 'customer', label: 'Customer' },
            { id: 'artisan', label: 'Artisan' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={roleTab === tab.id}
              onClick={() => {
                setRoleTab(tab.id);
                setErrorMsg('');
              }}
              className={`py-2.5 rounded-lg text-sm font-semibold craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F] ${
                roleTab === tab.id
                  ? 'bg-[#C2643F] text-[#FBF7F0] shadow-xs'
                  : 'text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 hover:text-[#3B2A20] dark:hover:text-[#F6EFE3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errorMsg && (
            <div
              id="login-form-error"
              role="alert"
              className="rounded-lg border border-[#C2643F]/40 bg-[#C2643F]/10 px-3.5 py-2.5 text-xs font-medium text-[#9A3F1F] dark:text-[#F29D7D] flex items-center gap-2"
            >
              {isLocked ? (
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isLocked
                  ? `Too many failed attempts. Form locked for ${secondsLeft}s.`
                  : errorMsg}
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold mb-1.5 text-[#3B2A20] dark:text-[#F3EAE0]"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={isLocked || loading}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(errorMsg)}
              aria-describedby={errorMsg ? 'login-form-error' : undefined}
              placeholder={
                roleTab === 'artisan'
                  ? 'studio@example.in'
                  : 'collector@example.in'
              }
              className="w-full px-3.5 py-2.5 rounded-lg text-sm border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F] disabled:opacity-60"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#3B2A20] dark:text-[#F3EAE0]"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-[#C2643F] hover:underline focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                disabled={isLocked || loading}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errorMsg)}
                aria-describedby={errorMsg ? 'login-form-error' : undefined}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 pr-11 rounded-lg text-sm border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F] disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#C2643F] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#3B2A20]/85 dark:text-[#F3EAE0]/85 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-[#C2643F] rounded"
              />
              <span>Remember me (keeps session while app is open)</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLocked || loading}
            className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5230] disabled:opacity-55 craft-transition inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2643F]"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {isLocked
              ? `Locked (${secondsLeft}s)`
              : loading
                ? 'Logging in…'
                : `Log in as ${roleTab === 'artisan' ? 'Artisan' : 'Customer'}`}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 text-xs">
          <span className="text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
            New to Kaladarshan?{' '}
            <Link
              to="/signup"
              className="font-semibold text-[#C2643F] hover:underline focus-visible:outline-2 focus-visible:outline-[#C2643F]"
            >
              Create an account
            </Link>
          </span>
          <button
            type="button"
            onClick={handleGuest}
            className="font-semibold text-[#6A8259] dark:text-[#9CB08B] hover:underline focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            Continue as guest →
          </button>
        </div>

        {/* Demo Accounts Box */}
        <div className="rounded-xl border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#F6EFE3] dark:bg-[#1A1411] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold flex items-center gap-1.5 text-[#3B2A20] dark:text-[#F6EFE3]">
              <UserCheck className="w-3.5 h-3.5 text-[#C2643F]" aria-hidden="true" />
              Demo accounts
            </p>
            <span className="text-[11px] text-[#3B2A20]/65 dark:text-[#F3EAE0]/65">
              For presentation only
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEMO_USERS.map((acct) => {
              const roleLabel =
                acct.role === 'artisan'
                  ? `Artisan (${acct.artisanStatus === 'pending' ? 'Pending' : 'Approved'})`
                  : acct.role === 'admin'
                    ? 'Admin'
                    : 'Customer';
              return (
                <button
                  key={acct.id}
                  type="button"
                  onClick={() => handleFillDemo(acct)}
                  className="text-left p-2.5 rounded-lg border border-[#3B2A20]/12 dark:border-[#F6EFE3]/12 bg-[#FBF7F0] dark:bg-[#241C17] hover:border-[#C2643F] craft-transition focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                    <span className="truncate">{acct.name}</span>
                    <span className="text-[#C2643F] shrink-0">{roleLabel}</span>
                  </div>
                  <p className="text-[11px] font-mono text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 truncate mt-0.5">
                    {acct.email}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </AuthSplitLayout>
  );
}
