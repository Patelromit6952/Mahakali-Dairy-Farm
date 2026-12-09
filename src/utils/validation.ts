export interface CheckoutFormData {
  fullName: string;
  mobileNumber: string;
  deliveryAddress: string;
}

export interface CheckoutValidationErrors {
  fullName?: string;
  mobileNumber?: string;
  deliveryAddress?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: CheckoutValidationErrors;
  normalizedPhone: string;
}

/**
 * Normalizes and validates Indian mobile numbers.
 * Accepts:
 *  - 10 digits starting with 6, 7, 8, or 9 (e.g. "9876543210")
 *  - Prefixed with +91, 91, or 0, with optional spaces, dashes, or parentheses
 */
export function normalizeIndianMobile(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Reject letters or unexpected characters
  if (/[^0-9+\-\s()]/.test(trimmed)) return null;

  const digitsOnly = trimmed.replace(/\D/g, '');

  let tenDigits = '';
  if (digitsOnly.length === 10) {
    tenDigits = digitsOnly;
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    tenDigits = digitsOnly.slice(1);
  } else if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    tenDigits = digitsOnly.slice(2);
  } else {
    return null;
  }

  // Indian mobile numbers begin with 6, 7, 8, or 9
  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return null;
  }

  return `+91 ${tenDigits.slice(0, 5)} ${tenDigits.slice(5)}`;
}

export function validateCheckoutForm(data: CheckoutFormData): ValidationResult {
  const errors: CheckoutValidationErrors = {};

  const trimmedName = data.fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'Please enter your full name.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Name must be at least 2 characters long.';
  }

  const trimmedPhone = data.mobileNumber.trim();
  const normalizedPhone = normalizeIndianMobile(trimmedPhone);
  if (!trimmedPhone) {
    errors.mobileNumber = 'Please enter your mobile number.';
  } else if (!normalizedPhone) {
    errors.mobileNumber =
      'Enter a valid 10-digit Indian mobile number (starting with 6–9, optional +91).';
  }

  const trimmedAddress = data.deliveryAddress.trim();
  if (!trimmedAddress) {
    errors.deliveryAddress = 'Please enter your complete delivery address.';
  } else if (trimmedAddress.length < 10) {
    errors.deliveryAddress =
      'Please include house/flat number, street, city, and PIN code.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedPhone: normalizedPhone ?? trimmedPhone,
  };
}
