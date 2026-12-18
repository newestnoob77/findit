// Same rules as backend/routes/auth.js, which checks everything again.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9][0-9 -]{6,18}$/;

export const isEmail = (email) => EMAIL_RE.test(email.trim());

// One message per field, or '' when the field is fine.
export function signupErrors({ fullName, email, phone, password, confirmPassword }) {
  return {
    fullName: fullName.trim() ? '' : 'Enter your full name',
    email: isEmail(email) ? '' : 'Enter a valid email address',
    phone: !phone.trim() ? 'Enter your phone number' : PHONE_RE.test(phone.trim()) ? '' : 'Enter a valid phone number',
    password: password.length >= 8 ? '' : 'Use at least 8 characters',
    confirmPassword: !confirmPassword ? 'Enter your password again' : confirmPassword === password ? '' : 'Passwords do not match',
  };
}
