import { useState } from 'react';
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AuthSplitLayout } from '../components/AuthSplitLayout.jsx';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { validateEmail } from '../utils/validators.js';

export function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password', 'Request a password reset link for your Kaladarshan account.');

  const { showToast } = useAppContext();
  const { requestPasswordReset } = useAuth();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState('');
  const [demoToken, setDemoToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setSentMessage(res.message);
      setDemoToken(res.token);
      showToast({
        title: 'Reset request processed',
        description: res.message,
        variant: 'success',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout>
      <div className="space-y-6">
        <div>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2643F] hover:underline mb-3 focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Log in
          </Link>
          <h1 className="font-serif text-3xl font-bold text-[#3B2A20] dark:text-[#F6EFE3]">
            Forgot your password?
          </h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
            Enter your email address and we will prepare a reset link valid for 15 minutes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="forgot-email" className="block text-xs font-semibold mb-1.5">
              Registered Email Address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'err-forgot-email' : undefined}
              placeholder="you@example.in"
              className="w-full px-3.5 py-2.5 rounded-lg text-sm border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
            />
            {error && (
              <p id="err-forgot-email" className="text-xs text-[#C2643F] mt-1">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5230] disabled:opacity-60 inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2643F]"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {loading ? 'Sending link…' : 'Send Reset Link'}
          </button>
        </form>

        {sentMessage && (
          <div
            role="status"
            className="rounded-xl border border-[#8A9A7B]/40 bg-[#F6EFE3] dark:bg-[#1A1411] p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <MailCheck
                className="w-5 h-5 text-[#6A8259] dark:text-[#9CB08B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm">
                <p className="font-semibold text-[#3B2A20] dark:text-[#F6EFE3]">
                  {sentMessage}
                </p>
                <p className="text-xs text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 mt-1">
                  This reset link expires in 15 minutes.
                </p>
              </div>
            </div>

            <Link
              to={`/reset-password?token=${encodeURIComponent(demoToken)}`}
              className="inline-flex items-center justify-center w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#3B2A20] text-[#F6EFE3] dark:bg-[#C2643F] dark:text-[#FBF7F0] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-[#C2643F]"
            >
              Demo: open reset link
            </Link>
          </div>
        )}
      </div>
    </AuthSplitLayout>
  );
}
