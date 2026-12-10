/**
 * Centralized form validation rules for Kaladarshan authentication and onboarding.
 */

export function validateName(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  const lettersOnly = trimmed.replace(/\s+/g, '');
  if (!/^[A-Za-z\s]+$/.test(trimmed) || lettersOnly.length < 2 || lettersOnly.length > 50) {
    return 'Name must be 2 to 50 letters (alphabets and spaces only).';
  }
  return '';
}

export function validateEmail(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return '';
}

export function validateIndianMobile(value) {
  const cleaned = String(value || '').replace(/[\s-]/g, '').trim();
  if (!cleaned) {
    return 'Mobile number is required.';
  }
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return 'Enter a 10-digit Indian mobile number starting with 6–9.';
  }
  return '';
}

export function getPasswordStrength(password) {
  const value = String(password || '');
  const checks = {
    length: value.length >= 8,
    uppercase: /[A-Z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  };
  const score = Object.values(checks).filter(Boolean).length;
  let label = 'Weak';
  if (score === 2) label = 'Fair';
  else if (score === 3) label = 'Good';
  else if (score === 4) label = 'Strong';

  return {
    score,
    label,
    checks,
    valid: score === 4,
  };
}

export function validatePassword(password) {
  const value = String(password || '');
  if (!value) {
    return 'Password is required.';
  }
  const strength = getPasswordStrength(value);
  if (!strength.valid) {
    return 'Password must be at least 8 characters with 1 uppercase letter, 1 number, and 1 symbol.';
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  const confirm = String(confirmPassword || '');
  if (!confirm) {
    return 'Please confirm your password.';
  }
  if (String(password || '') !== confirm) {
    return 'Passwords do not match.';
  }
  return '';
}

export function validateCity(city) {
  const trimmed = String(city || '').trim();
  if (trimmed.length < 2) {
    return 'Enter your city (at least 2 characters).';
  }
  return '';
}

export function validateCraftYears(years) {
  const num = Number(years);
  if (!Number.isFinite(num) || num < 1 || num > 80) {
    return 'Enter years of craft experience between 1 and 80.';
  }
  return '';
}

export function validateStory(story) {
  const trimmed = String(story || '').trim();
  if (trimmed.length < 15) {
    return 'Share a short craft story (at least 15 characters).';
  }
  return '';
}
