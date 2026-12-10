export interface PasswordStrengthResult {
  score: number;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    length: boolean;
    uppercase: boolean;
    number: boolean;
    symbol: boolean;
  };
  valid: boolean;
}

export function validateName(value: string): string;
export function validateEmail(value: string): string;
export function validateIndianMobile(value: string): string;
export function getPasswordStrength(password: string): PasswordStrengthResult;
export function validatePassword(password: string): string;
export function validateConfirmPassword(password: string, confirmPassword: string): string;
export function validateCity(city: string): string;
export function validateCraftYears(years: string | number): string;
export function validateStory(story: string): string;
