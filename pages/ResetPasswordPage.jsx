import { useEffect, useRef, useState } from 'react';
import { Check, Clock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthSplitLayout } from '../components/AuthSplitLayout.jsx';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  getPasswordStrength,
  validateConfirmPassword,
  validatePassword,
} from '../utils/validators.js';

export function ResetPasswordPage() {
  useDocumentTitle('Reset Password', 'Set a new password for your Kaladarshan account.');

  const { showToast } = useAppContext();
  const { resetRequest, validateResetLink, resetPassword } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || resetRequest?.token || '';
  const [tokenState, setTokenState] = useState(() => validateResetLink(token));

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const fieldRefs = useRef({});
  const strength = getPasswordStrength(password);

  useEffect(() => {
    setTokenState(validateResetLink(token));
    const interval = window.setInterval(() => {
      setTokenState(validateResetLink(token));
    }, 5000);
    return () => window.clearInterval(interval);
  }, [token, validateResetLink]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const currentStatus = validateResetLink(token);
    if (!currentStatus.valid) {
      setTokenState(currentStatus);
      showToast({
        title: currentStatus.expired
          ? 'Reset link expired'
          : 'Invalid reset link',
        description: 'Request a new password reset link to continue.',
        variant: 'error',
      });
      return;
    }

    const nextErrors = {};
    const pwErr = validatePassword(password);
    if (pwErr) nextErrors.password = pwErr;

    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) nextErrors.confirmPassword = confirmErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      fieldRefs.current[firstKey]?.focus();
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      await resetPassword({ token, newPassword: password });
      showToast({
        title: 'Password updated',
        description: 'You can now log in with your new password.',
        variant: 'success',
      });
      navigate('/login', { replace: true });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Reset link has expired. Please request a new one.';
      showToast({
        title: msg,
        variant: 'error',
      });
      setTokenState({ valid: false, expired: true });
    } finally {
      setLoading(false);
    }
  };

  const strengthColor =
    strength.score <= 1
      ? 'bg-[#C2643F]'
      : strength.score === 2
        ? 'bg-[#C9A227]'
        : strength.score === 3
          ? 'bg-[#8A9A7B]'
          : 'bg-[#6A8259]';

  return (
    <AuthSplitLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#3B2A20] dark:text-[#F6EFE3]">
            Set a new password
          </h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
            Create a strong password with uppercase letters, numbers, and symbols.
          </p>
        </div>

        {!tokenState.valid ? (
          <div className="rounded-xl border border-[#C2643F]/30 bg-[#F6EFE3] dark:bg-[#1A1411] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#C2643F]">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {tokenState.expired
                  ? 'This reset link has expired (15-minute limit).'
                  : 'This password reset link is invalid or missing.'}
              </span>
            </div>
            <p className="text-xs text-[#3B2A20]/75 dark:text-[#F3EAE0]/75">
              Please request a fresh password reset link to update your password.
            </p>
            <Link
              to="/forgot-password"
              className="inline-block px-4 py-2 rounded-lg text-xs font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5230]"
            >
              Request New Reset Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-sm" noValidate>
            <div>
              <label htmlFor="reset-password" className="block text-xs font-semibold mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  ref={(el) => {
                    fieldRefs.current.password = el;
                  }}
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? 'err-reset-password reset-pw-strength'
                      : 'reset-pw-strength'
                  }
                  placeholder="Min 8 chars, A-Z, 0-9, symbol"
                  className="w-full px-3.5 py-2.5 pr-11 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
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
              {errors.password && (
                <p id="err-reset-password" className="text-xs text-[#C2643F] mt-1">
                  {errors.password}
                </p>
              )}

              <div id="reset-pw-strength" className="mt-2 space-y-1.5">
                <div className="grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full ${
                        password.length > 0 && strength.score >= step
                          ? strengthColor
                          : 'bg-[#3B2A20]/15 dark:bg-[#F6EFE3]/15'
                      }`}
                    />
                  ))}
                </div>
                <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px] text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                  {[
                    ['length', '8+ characters'],
                    ['uppercase', '1 uppercase (A–Z)'],
                    ['number', '1 number (0–9)'],
                    ['symbol', '1 symbol (!@#…)'],
                  ].map(([key, label]) => (
                    <li
                      key={key}
                      className={`inline-flex items-center gap-1 ${
                        strength.checks[key]
                          ? 'text-[#6A8259] dark:text-[#9CB08B] font-medium'
                          : ''
                      }`}
                    >
                      <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <label htmlFor="reset-confirm" className="block text-xs font-semibold mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  ref={(el) => {
                    fieldRefs.current.confirmPassword = el;
                  }}
                  id="reset-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword ? 'err-reset-confirm' : undefined
                  }
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 pr-11 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#C2643F] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="err-reset-confirm" className="text-xs text-[#C2643F] mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5230] disabled:opacity-60 inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2643F]"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {loading ? 'Updating password…' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </AuthSplitLayout>
  );
}
