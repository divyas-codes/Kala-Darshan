import { useRef, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  FileCheck2,
  Loader2,
  Upload,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthSplitLayout } from '../components/AuthSplitLayout.jsx';
import { useAppContext } from '../context/AppContext';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { isEmailRegistered } from '../services/authService.js';
import {
  getPasswordStrength,
  validateCity,
  validateConfirmPassword,
  validateCraftYears,
  validateEmail,
  validateIndianMobile,
  validateName,
  validatePassword,
  validateStory,
} from '../utils/validators.js';

const CRAFT_OPTIONS = [
  'Pottery',
  'Weaving',
  'Wood Carving',
  'Jewelry',
  'Embroidery',
  'Metalwork',
  'Paintings',
  'Bidriware',
  'Other',
];

export function SignupPage() {
  useDocumentTitle('Create Account', 'Join Kaladarshan as a collector or register your artisan studio.');

  const { showToast } = useAppContext();
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [roleTab, setRoleTab] = useState('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Artisan-specific fields
  const [craft, setCraft] = useState('Pottery');
  const [yearsOfExperience, setYearsOfExperience] = useState('5');
  const [story, setStory] = useState('');
  const [photoPreview, setPhotoPreview] = useState('');
  const [verificationDocName, setVerificationDocName] = useState('');
  const [verificationDocPreview, setVerificationDocPreview] = useState('');

  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const fieldRefs = useRef({});
  const strength = getPasswordStrength(password);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVerificationUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVerificationDocName(file.name);
    setErrors((prev) => ({ ...prev, verificationDoc: '' }));
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setVerificationDocPreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setVerificationDocPreview('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const nextErrors = {};
    const nameErr = validateName(name);
    if (nameErr) nextErrors.name = nameErr;

    const emailErr = validateEmail(email);
    if (emailErr) {
      nextErrors.email = emailErr;
    } else if (isEmailRegistered(email)) {
      nextErrors.email = 'This email is already registered.';
    }

    const mobileErr = validateIndianMobile(mobile);
    if (mobileErr) nextErrors.mobile = mobileErr;

    const cityErr = validateCity(city);
    if (cityErr) nextErrors.city = cityErr;

    const passwordErr = validatePassword(password);
    if (passwordErr) nextErrors.password = passwordErr;

    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) nextErrors.confirmPassword = confirmErr;

    if (roleTab === 'artisan') {
      const yearsErr = validateCraftYears(yearsOfExperience);
      if (yearsErr) nextErrors.yearsOfExperience = yearsErr;

      const storyErr = validateStory(story);
      if (storyErr) nextErrors.story = storyErr;

      if (!verificationDocName.trim()) {
        nextErrors.verificationDoc =
          'Upload an ID document or cooperative membership card for verification.';
      }
    }

    if (!agreed) {
      nextErrors.agreed = 'You must agree to the Terms and Privacy Policy.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstKey = Object.keys(nextErrors)[0];
      fieldRefs.current[firstKey]?.focus();
      showToast({
        title: 'Please fix the highlighted fields',
        variant: 'warning',
      });
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const created = await signup({
        role: roleTab,
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.replace(/[\s-]/g, '').trim(),
        password,
        city: city.trim(),
        craft: roleTab === 'artisan' ? craft : undefined,
        yearsOfExperience: roleTab === 'artisan' ? Number(yearsOfExperience) : undefined,
        story: roleTab === 'artisan' ? story.trim() : undefined,
        photo: roleTab === 'artisan' ? photoPreview || undefined : undefined,
        verificationDocName:
          roleTab === 'artisan' ? verificationDocName.trim() : undefined,
        verificationDocPreview:
          roleTab === 'artisan' ? verificationDocPreview || undefined : undefined,
      });

      if (created.role === 'artisan') {
        showToast({
          title: 'Your account is waiting for approval',
          description: 'Opening your Artisan Studio Dashboard in read-only mode.',
          variant: 'warning',
        });
        navigate('/artisan-dashboard', { replace: true });
      } else {
        showToast({
          title: `Welcome to Kaladarshan, ${created.name}!`,
          description: 'Your collector account is ready.',
          variant: 'success',
        });
        navigate('/', { replace: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create account.';
      setErrors({ email: msg });
      fieldRefs.current.email?.focus();
      showToast({
        title: msg,
        variant: 'error',
      });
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
      <div className="space-y-5">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#3B2A20] dark:text-[#F6EFE3]">
            Create your account
          </h1>
          <p className="text-sm text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 mt-1">
            Register as a collector or apply as a direct-from-studio artisan.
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
                setErrors({});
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

        <form onSubmit={handleSubmit} className="space-y-4 text-sm" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="signup-name" className="block text-xs font-semibold mb-1">
                Full Name
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.name = el;
                }}
                id="signup-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'err-signup-name' : undefined}
                placeholder="e.g. Ananya Sharma"
                className="w-full px-3.5 py-2 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              />
              {errors.name && (
                <p id="err-signup-name" className="text-xs text-[#C2643F] mt-1">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-semibold mb-1">
                Email Address
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.email = el;
                }}
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'err-signup-email' : undefined}
                placeholder="you@example.in"
                className="w-full px-3.5 py-2 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              />
              {errors.email && (
                <p id="err-signup-email" className="text-xs text-[#C2643F] mt-1">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="signup-mobile" className="block text-xs font-semibold mb-1">
                Mobile Number (10 digits)
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.mobile = el;
                }}
                id="signup-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                aria-invalid={Boolean(errors.mobile)}
                aria-describedby={errors.mobile ? 'err-signup-mobile' : undefined}
                placeholder="9845011223"
                className="w-full px-3.5 py-2 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] font-mono focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              />
              {errors.mobile && (
                <p id="err-signup-mobile" className="text-xs text-[#C2643F] mt-1">
                  {errors.mobile}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="signup-city" className="block text-xs font-semibold mb-1">
                City
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.city = el;
                }}
                id="signup-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'err-signup-city' : undefined}
                placeholder="e.g. Jaipur"
                className="w-full px-3.5 py-2 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
              />
              {errors.city && (
                <p id="err-signup-city" className="text-xs text-[#C2643F] mt-1">
                  {errors.city}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="signup-password" className="block text-xs font-semibold mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  ref={(el) => {
                    fieldRefs.current.password = el;
                  }}
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password
                      ? 'err-signup-password signup-pw-strength'
                      : 'signup-pw-strength'
                  }
                  placeholder="Min 8 chars, A-Z, 0-9, symbol"
                  className="w-full px-3.5 py-2 pr-10 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#C2643F] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p id="err-signup-password" className="text-xs text-[#C2643F] mt-1">
                  {errors.password}
                </p>
              )}

              {/* Live Strength Meter */}
              <div id="signup-pw-strength" className="mt-2 space-y-1.5">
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
                <div className="flex items-center justify-between text-[11px] text-[#3B2A20]/70 dark:text-[#F3EAE0]/70">
                  <span>
                    Strength:{' '}
                    <strong className="text-[#3B2A20] dark:text-[#F6EFE3]">
                      {password.length === 0 ? 'None' : strength.label}
                    </strong>
                  </span>
                  <span className="tabular-nums">{strength.score}/4 rules</span>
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
              <label htmlFor="signup-confirm" className="block text-xs font-semibold mb-1">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  ref={(el) => {
                    fieldRefs.current.confirmPassword = el;
                  }}
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword ? 'err-signup-confirm' : undefined
                  }
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2 pr-10 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#3B2A20]/70 dark:text-[#F3EAE0]/70 hover:text-[#C2643F] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p id="err-signup-confirm" className="text-xs text-[#C2643F] mt-1">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          {/* Artisan Studio Details */}
          {roleTab === 'artisan' && (
            <div className="pt-3 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#3B2A20] dark:text-[#F6EFE3]">
                  Artisan Studio &amp; Guild Verification
                </p>
                <span className="text-xs font-semibold text-[#9B7A14] dark:text-[#E1BC43]">
                  Status: Pending approval
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="signup-craft" className="block text-xs font-semibold mb-1">
                    Craft Category
                  </label>
                  <select
                    id="signup-craft"
                    value={craft}
                    onChange={(e) => setCraft(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                  >
                    {CRAFT_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="signup-years" className="block text-xs font-semibold mb-1">
                    Years of Experience
                  </label>
                  <input
                    ref={(el) => {
                      fieldRefs.current.yearsOfExperience = el;
                    }}
                    id="signup-years"
                    type="number"
                    min={1}
                    max={80}
                    value={yearsOfExperience}
                    onChange={(e) => setYearsOfExperience(e.target.value)}
                    aria-invalid={Boolean(errors.yearsOfExperience)}
                    aria-describedby={
                      errors.yearsOfExperience ? 'err-signup-years' : undefined
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                  />
                  {errors.yearsOfExperience && (
                    <p id="err-signup-years" className="text-xs text-[#C2643F] mt-1">
                      {errors.yearsOfExperience}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="signup-story" className="block text-xs font-semibold mb-1">
                  Short Craft Story
                </label>
                <textarea
                  ref={(el) => {
                    fieldRefs.current.story = el;
                  }}
                  id="signup-story"
                  rows={2}
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                  aria-invalid={Boolean(errors.story)}
                  aria-describedby={errors.story ? 'err-signup-story' : undefined}
                  placeholder="Share your craft tradition, raw materials, and workshop lineage…"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 bg-[#F6EFE3] dark:bg-[#1A1411] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                />
                {errors.story && (
                  <p id="err-signup-story" className="text-xs text-[#C2643F] mt-1">
                    {errors.story}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-lg border border-dashed border-[#3B2A20]/25 dark:border-[#F6EFE3]/25 bg-[#F6EFE3] dark:bg-[#1A1411] p-3 space-y-2">
                  <label htmlFor="signup-photo" className="block text-xs font-semibold">
                    Profile Photo (with preview)
                  </label>
                  <label
                    htmlFor="signup-photo"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#3B2A20]/20 dark:border-[#F6EFE3]/20 cursor-pointer hover:border-[#C2643F]"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    Choose Photo
                  </label>
                  <input
                    id="signup-photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                  {photoPreview && (
                    <img
                      src={photoPreview}
                      alt="Artisan profile preview"
                      className="w-14 h-14 rounded-lg object-cover border border-[#3B2A20]/15"
                    />
                  )}
                </div>

                <div className="rounded-lg border border-dashed border-[#3B2A20]/25 dark:border-[#F6EFE3]/25 bg-[#F6EFE3] dark:bg-[#1A1411] p-3 space-y-2">
                  <label htmlFor="signup-doc" className="block text-xs font-semibold">
                    Verification Upload (ID or Co-op Card)
                  </label>
                  <input
                    ref={(el) => {
                      fieldRefs.current.verificationDoc = el;
                    }}
                    id="signup-doc"
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={handleVerificationUpload}
                    aria-invalid={Boolean(errors.verificationDoc)}
                    aria-describedby={
                      errors.verificationDoc ? 'err-signup-doc' : undefined
                    }
                    className="block w-full text-xs text-[#3B2A20]/80 dark:text-[#F3EAE0]/80 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border file:border-[#3B2A20]/20 file:bg-[#FBF7F0] file:text-xs file:font-semibold file:text-[#3B2A20] dark:file:bg-[#241C17] dark:file:text-[#F3EAE0] focus-visible:outline-2 focus-visible:outline-[#C2643F]"
                  />
                  {verificationDocName && (
                    <p className="text-xs text-[#6A8259] dark:text-[#9CB08B] inline-flex items-center gap-1 truncate max-w-full">
                      <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{verificationDocName}</span>
                    </p>
                  )}
                  {verificationDocPreview && (
                    <img
                      src={verificationDocPreview}
                      alt="Verification document preview"
                      className="w-14 h-14 rounded-lg object-cover border border-[#3B2A20]/15"
                    />
                  )}
                  {errors.verificationDoc && (
                    <p id="err-signup-doc" className="text-xs text-[#C2643F]">
                      {errors.verificationDoc}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="inline-flex items-start gap-2 text-xs text-[#3B2A20]/85 dark:text-[#F3EAE0]/85 cursor-pointer">
              <input
                ref={(el) => {
                  fieldRefs.current.agreed = el;
                }}
                id="signup-terms"
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                aria-invalid={Boolean(errors.agreed)}
                aria-describedby={errors.agreed ? 'err-signup-terms' : undefined}
                className="w-4 h-4 mt-0.5 accent-[#C2643F] rounded"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms" className="font-semibold text-[#C2643F] underline">
                  Terms
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="font-semibold text-[#C2643F] underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.agreed && (
              <p id="err-signup-terms" className="text-xs text-[#C2643F] mt-1">
                {errors.agreed}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#C2643F] text-[#FBF7F0] hover:bg-[#AA5230] disabled:opacity-60 craft-transition inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2643F]"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {loading
              ? 'Creating account…'
              : roleTab === 'artisan'
                ? 'Submit Artisan Account'
                : 'Create Customer Account'}
          </button>
        </form>

        <p className="text-xs text-center text-[#3B2A20]/75 dark:text-[#F3EAE0]/75 pt-2 border-t border-[#3B2A20]/10 dark:border-[#F6EFE3]/10">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#C2643F] hover:underline focus-visible:outline-2 focus-visible:outline-[#C2643F]"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
