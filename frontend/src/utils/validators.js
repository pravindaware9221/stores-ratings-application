/**
 * Validation utility functions for the Store Rating Platform.
 * Rules match the backend validation exactly.
 */

export function validateName(name) {
  if (!name || name.trim().length === 0) {
    return 'Name is required';
  }
  if (name.trim().length < 20) {
    return 'Name must be at least 20 characters';
  }
  if (name.trim().length > 60) {
    return 'Name must not exceed 60 characters';
  }
  return '';
}

export function validateEmail(email) {
  if (!email || email.trim().length === 0) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address';
  }
  return '';
}

export function validatePassword(password) {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (password.length > 16) {
    return 'Password must not exceed 16 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return 'Password must contain at least one special character';
  }
  return '';
}

export function validateAddress(address) {
  if (!address || address.trim().length === 0) {
    return 'Address is required';
  }
  if (address.trim().length > 400) {
    return 'Address must not exceed 400 characters';
  }
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Please confirm your password';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return '';
}

/**
 * Validate all signup fields at once.
 * Returns an errors object { name, email, password, address }.
 */
export function validateSignupForm({ name, email, password, address }) {
  return {
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    address: validateAddress(address),
  };
}

/**
 * Check if an errors object has any non-empty error strings.
 */
export function hasErrors(errors) {
  return Object.values(errors).some((e) => e !== '');
}
