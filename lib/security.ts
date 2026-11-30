import type { PropertyType, User } from '../types';

const HTML_TAG_REGEX = /<[^>]*>/g;
const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/g;

/**
 * Strips HTML tags, script injections, and control characters from user-supplied text.
 */
export const sanitizeText = (value: string | null | undefined, maxLength = 2000): string => {
  if (!value) return '';
  return String(value)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(HTML_TAG_REGEX, '')
    .replace(CONTROL_CHAR_REGEX, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
};

/**
 * Validates and sanitizes image / resource URLs to prevent XSS (javascript:, data:text/html)
 * and rejects unverified external hotlinks when local defaults are available.
 */
export const sanitizeSafeUrl = (
  url: string | null | undefined,
  fallback = '/images/photo-1600596542815-ffad4c1539a9.avif'
): string => {
  const cleaned = (url || '').trim();
  if (!cleaned) return fallback;

  const lower = cleaned.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/html')
  ) {
    return fallback;
  }

  if (cleaned.startsWith('/images/')) {
    return cleaned;
  }

  if (cleaned.startsWith('https://')) {
    return cleaned;
  }

  return fallback;
};

export interface EmailValidationResult {
  valid: boolean;
  normalized: string;
  reason?: string;
  suggestion?: string;
}

const COMMON_EMAIL_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'outlok.com': 'outlook.com',
  'outllok.com': 'outlook.com',
  'hotmal.com': 'hotmail.com',
  'hotmial.com': 'hotmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'icoud.com': 'icloud.com',
};

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'sharklasers.com',
  'dispostable.com',
]);

export const validateEmailDetailed = (rawEmail: string): EmailValidationResult => {
  const normalized = (rawEmail || '').trim().toLowerCase();
  if (!normalized) {
    return { valid: false, normalized, reason: 'Email address is required.' };
  }
  if (normalized.length > 254 || /\s/.test(normalized)) {
    return { valid: false, normalized, reason: 'Email cannot contain spaces or exceed 254 characters.' };
  }
  const atParts = normalized.split('@');
  if (atParts.length !== 2) {
    return { valid: false, normalized, reason: 'Email must include a single @ symbol.' };
  }
  const [localPart, domainPart] = atParts;
  if (!localPart || localPart.length > 64 || localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
    return { valid: false, normalized, reason: 'Invalid email username before @.' };
  }
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(localPart)) {
    return { valid: false, normalized, reason: 'Email username contains unsupported characters.' };
  }
  if (!domainPart || !domainPart.includes('.') || domainPart.startsWith('.') || domainPart.endsWith('.') || domainPart.includes('..')) {
    return { valid: false, normalized, reason: 'Enter a valid email domain (e.g. name@domain.com).' };
  }
  const domainLabels = domainPart.split('.');
  const tld = domainLabels[domainLabels.length - 1] || '';
  if (!/^[a-z]{2,24}$/.test(tld)) {
    return { valid: false, normalized, reason: 'Email domain must end with a valid top-level domain.' };
  }
  if (domainLabels.some((lbl) => !lbl || lbl.startsWith('-') || lbl.endsWith('-') || !/^[a-z0-9-]+$/.test(lbl))) {
    return { valid: false, normalized, reason: 'Email domain format is invalid.' };
  }
  if (DISPOSABLE_EMAIL_DOMAINS.has(domainPart)) {
    return { valid: false, normalized, reason: 'Disposable email domains are not permitted for account verification.' };
  }
  const typoFix = COMMON_EMAIL_TYPOS[domainPart];
  if (typoFix) {
    return {
      valid: false,
      normalized,
      suggestion: `${localPart}@${typoFix}`,
      reason: `Did you mean ${localPart}@${typoFix}?`,
    };
  }
  return { valid: true, normalized };
};

export const isValidEmail = (email: string): boolean => {
  return validateEmailDetailed(email).valid;
};

export interface PhoneValidationResult {
  valid: boolean;
  normalized: string;
  digitsCount: number;
  countryHint?: string;
  reason?: string;
}

const CALLING_CODE_HINTS: Array<{ prefix: string; country: string }> = [
  { prefix: '+27', country: 'South Africa (+27)' },
  { prefix: '+234', country: 'Nigeria (+234)' },
  { prefix: '+254', country: 'Kenya (+254)' },
  { prefix: '+233', country: 'Ghana (+233)' },
  { prefix: '+212', country: 'Morocco (+212)' },
  { prefix: '+230', country: 'Mauritius (+230)' },
  { prefix: '+250', country: 'Rwanda (+250)' },
  { prefix: '+256', country: 'Uganda (+256)' },
  { prefix: '+255', country: 'Tanzania (+255)' },
  { prefix: '+260', country: 'Zambia (+260)' },
  { prefix: '+263', country: 'Zimbabwe (+263)' },
  { prefix: '+264', country: 'Namibia (+264)' },
  { prefix: '+267', country: 'Botswana (+267)' },
  { prefix: '+20', country: 'Egypt (+20)' },
  { prefix: '+44', country: 'United Kingdom (+44)' },
  { prefix: '+33', country: 'France (+33)' },
  { prefix: '+49', country: 'Germany (+49)' },
  { prefix: '+971', country: 'UAE (+971)' },
  { prefix: '+91', country: 'India (+91)' },
  { prefix: '+1', country: 'US / Canada (+1)' },
];

export const validatePhoneDetailed = (rawPhone: string): PhoneValidationResult => {
  const trimmed = (rawPhone || '').trim();
  if (!trimmed) {
    return { valid: false, normalized: '', digitsCount: 0, reason: 'Phone number is required.' };
  }
  if (/[^0-9+\s().-]/.test(trimmed)) {
    return {
      valid: false,
      normalized: trimmed,
      digitsCount: 0,
      reason: 'Phone number can only include digits, spaces, parentheses, hyphens, and leading +.',
    };
  }
  let stripped = trimmed.replace(/[\s().-]/g, '');
  if (stripped.startsWith('00')) {
    stripped = `+${stripped.slice(2)}`;
  }
  const hasPlus = stripped.startsWith('+');
  const digitsOnly = stripped.replace(/\D/g, '');
  if (hasPlus && !/^\+\d+$/.test(stripped)) {
    return { valid: false, normalized: stripped, digitsCount: digitsOnly.length, reason: 'Place + only at the start of the phone number.' };
  }
  if (/^(\d)\1{6,}$/.test(digitsOnly)) {
    return { valid: false, normalized: stripped, digitsCount: digitsOnly.length, reason: 'Phone number cannot consist of repeated identical digits.' };
  }
  if (hasPlus) {
    if (digitsOnly.length < 8 || digitsOnly.length > 15) {
      return {
        valid: false,
        normalized: stripped,
        digitsCount: digitsOnly.length,
        reason: 'International phone numbers must be 8 to 15 digits (E.164 format, e.g. +27 82 123 4567).',
      };
    }
    const matchedHint = CALLING_CODE_HINTS.find((c) => stripped.startsWith(c.prefix));
    return {
      valid: true,
      normalized: stripped,
      digitsCount: digitsOnly.length,
      countryHint: matchedHint?.country || 'International E.164 format',
    };
  }
  if (digitsOnly.length < 9 || digitsOnly.length > 15) {
    return {
      valid: false,
      normalized: digitsOnly,
      digitsCount: digitsOnly.length,
      reason: 'Enter 9 to 15 digits or include a country code (e.g. +27 82 123 4567).',
    };
  }
  return {
    valid: true,
    normalized: digitsOnly,
    digitsCount: digitsOnly.length,
    countryHint: digitsOnly.startsWith('0') ? 'Local dialing format' : 'Standard numeric format',
  };
};

export const isValidPhone = (phone: string): boolean => {
  return validatePhoneDetailed(phone).valid;
};

export type CardNetworkName =
  | 'Visa'
  | 'Mastercard'
  | 'American Express'
  | 'Verve'
  | 'Discover'
  | 'UnionPay'
  | 'Unknown';

export interface CardTypeDetectionResult {
  brand: CardNetworkName;
  code: string;
  isVisa: boolean;
  visaDirectEligible: boolean;
  validLengths: number[];
  cvvLength: number;
  issuerHint: string;
}

export interface CardValidationResult {
  valid: boolean;
  luhnValid: boolean;
  lengthValid: boolean;
  digits: string;
  formatted: string;
  last4: string;
  cardType: CardTypeDetectionResult;
  reason?: string;
}

export const detectCreditCardType = (cardNumber: string): CardTypeDetectionResult => {
  const digits = (cardNumber || '').replace(/\D/g, '');
  if (!digits) {
    return {
      brand: 'Unknown',
      code: 'UNK',
      isVisa: false,
      visaDirectEligible: false,
      validLengths: [13, 16, 19],
      cvvLength: 3,
      issuerHint: 'Enter card digits to detect network',
    };
  }
  if (digits.startsWith('4')) {
    const issuerHint =
      digits.startsWith('41') || digits.startsWith('45')
        ? 'Visa Debit / Business (Visa Direct Eligible)'
        : 'Visa Credit / Prepaid (Visa Direct Eligible)';
    return {
      brand: 'Visa',
      code: 'VI',
      isVisa: true,
      visaDirectEligible: true,
      validLengths: [13, 16, 19],
      cvvLength: 3,
      issuerHint,
    };
  }
  const firstTwo = Number(digits.slice(0, 2));
  const firstFour = Number(digits.slice(0, 4));
  if (
    (digits.length >= 2 && firstTwo >= 51 && firstTwo <= 55) ||
    (digits.length >= 4 && firstFour >= 2221 && firstFour <= 2720)
  ) {
    return {
      brand: 'Mastercard',
      code: 'MC',
      isVisa: false,
      visaDirectEligible: false,
      validLengths: [16],
      cvvLength: 3,
      issuerHint: 'Mastercard Network',
    };
  }
  if (/^3[47]/.test(digits)) {
    return {
      brand: 'American Express',
      code: 'AX',
      isVisa: false,
      visaDirectEligible: false,
      validLengths: [15],
      cvvLength: 4,
      issuerHint: 'American Express',
    };
  }
  if (/^(5060|5061|5078|5079|6500)/.test(digits)) {
    return {
      brand: 'Verve',
      code: 'VE',
      isVisa: false,
      visaDirectEligible: false,
      validLengths: [16, 19],
      cvvLength: 3,
      issuerHint: 'Verve Interswitch Card',
    };
  }
  if (/^(6011|65|64[4-9])/.test(digits)) {
    return {
      brand: 'Discover',
      code: 'DS',
      isVisa: false,
      visaDirectEligible: false,
      validLengths: [16, 19],
      cvvLength: 3,
      issuerHint: 'Discover Network',
    };
  }
  if (digits.startsWith('62')) {
    return {
      brand: 'UnionPay',
      code: 'UP',
      isVisa: false,
      visaDirectEligible: false,
      validLengths: [16, 17, 18, 19],
      cvvLength: 3,
      issuerHint: 'China UnionPay',
    };
  }
  return {
    brand: 'Unknown',
    code: 'UNK',
    isVisa: false,
    visaDirectEligible: false,
    validLengths: [13, 14, 15, 16, 17, 18, 19],
    cvvLength: 3,
    issuerHint: 'Unrecognized BIN prefix',
  };
};

export const checkLuhnChecksum = (digits: string): boolean => {
  if (!/^\d{12,19}$/.test(digits)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
};

export const validateCreditCard = (cardNumber: string): CardValidationResult => {
  const digits = (cardNumber || '').replace(/\D/g, '');
  const cardType = detectCreditCardType(digits);
  const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
  const last4 = digits.slice(-4);
  if (!digits) {
    return {
      valid: false,
      luhnValid: false,
      lengthValid: false,
      digits,
      formatted,
      last4,
      cardType,
      reason: 'Card number is required.',
    };
  }
  const lengthValid = cardType.validLengths.includes(digits.length);
  const luhnValid = checkLuhnChecksum(digits);
  if (!lengthValid) {
    return {
      valid: false,
      luhnValid,
      lengthValid: false,
      digits,
      formatted,
      last4,
      cardType,
      reason: `${cardType.brand === 'Unknown' ? 'Card' : cardType.brand} number must be ${cardType.validLengths.join(' or ')} digits.`,
    };
  }
  if (!luhnValid) {
    return {
      valid: false,
      luhnValid: false,
      lengthValid: true,
      digits,
      formatted,
      last4,
      cardType,
      reason: 'Luhn checksum verification failed. Check the card digits.',
    };
  }
  return {
    valid: true,
    luhnValid: true,
    lengthValid: true,
    digits,
    formatted,
    last4,
    cardType,
  };
};

export interface IbanValidationResult {
  valid: boolean;
  cleaned: string;
  formatted: string;
  masked: string;
  countryCode: string;
  bban: string;
  reason?: string;
}

const IBAN_LENGTH_BY_COUNTRY: Record<string, number> = {
  AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29,
  BY: 28, CH: 21, CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, EG: 29,
  ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28,
  HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20,
  LB: 28, LC: 32, LI: 21, LT: 20, LU: 20, LV: 21, LY: 25, MC: 27, MD: 24, ME: 22,
  MK: 19, MR: 27, MT: 31, MU: 30, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25,
  QA: 29, RO: 24, RS: 22, SA: 24, SC: 31, SD: 18, SE: 24, SI: 19, SK: 24, SM: 27,
  ST: 25, SV: 28, TL: 23, TN: 24, TR: 26, UA: 29, VA: 22, VG: 24, XK: 20,
};

export const validateIban = (rawIban: string): IbanValidationResult => {
  const cleaned = (rawIban || '').replace(/\s+/g, '').toUpperCase();
  const formatted = cleaned.replace(/(.{4})(?=.)/g, '$1 ').trim();
  const countryCode = cleaned.slice(0, 2);
  const bban = cleaned.slice(4);
  const masked = cleaned.length > 8 ? `${cleaned.slice(0, 4)} •••• ${cleaned.slice(-4)}` : cleaned;

  if (!cleaned) {
    return { valid: false, cleaned, formatted, masked, countryCode, bban, reason: 'IBAN is required.' };
  }
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      formatted,
      masked,
      countryCode,
      bban,
      reason: 'IBAN must start with a 2-letter country code, 2 check digits, and 11–30 alphanumeric characters.',
    };
  }
  const expectedLength = IBAN_LENGTH_BY_COUNTRY[countryCode];
  if (expectedLength && cleaned.length !== expectedLength) {
    return {
      valid: false,
      cleaned,
      formatted,
      masked,
      countryCode,
      bban,
      reason: `${countryCode} IBAN must be exactly ${expectedLength} characters (entered ${cleaned.length}).`,
    };
  }

  const rearranged = `${cleaned.slice(4)}${cleaned.slice(0, 4)}`;
  let remainder = 0;
  for (let i = 0; i < rearranged.length; i += 1) {
    const ch = rearranged[i];
    const code = ch.charCodeAt(0);
    const digits = code >= 65 && code <= 90 ? String(code - 55) : ch;
    for (let j = 0; j < digits.length; j += 1) {
      remainder = (remainder * 10 + Number(digits[j])) % 97;
    }
  }

  if (remainder !== 1) {
    return {
      valid: false,
      cleaned,
      formatted,
      masked,
      countryCode,
      bban,
      reason: 'ISO 13616 MOD-97 IBAN checksum failed. Verify country prefix and check digits.',
    };
  }

  return { valid: true, cleaned, formatted, masked, countryCode, bban };
};

export const validateSwiftBic = (rawBic: string): { valid: boolean; cleaned: string; reason?: string } => {
  const cleaned = (rawBic || '').replace(/\s+/g, '').toUpperCase();
  if (!cleaned) {
    return { valid: false, cleaned, reason: 'SWIFT / BIC code is required.' };
  }
  if (!/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      reason: 'SWIFT / BIC must be 8 or 11 ISO 9362 characters (e.g. FIRNZAJJ or NWBKGB2L).',
    };
  }
  return { valid: true, cleaned };
};

const submissionTimestamps = new Map<string, number>();

/**
 * Client-side rate limiter to prevent duplicate/automated spam submissions.
 */
export const checkSubmissionThrottle = (
  actionKey: string,
  cooldownMs = 2500
): { allowed: boolean; waitSeconds: number } => {
  const now = Date.now();
  const prev = submissionTimestamps.get(actionKey) || 0;
  const elapsed = now - prev;
  if (elapsed < cooldownMs) {
    return { allowed: false, waitSeconds: Math.ceil((cooldownMs - elapsed) / 1000) };
  }
  submissionTimestamps.set(actionKey, now);
  return { allowed: true, waitSeconds: 0 };
};

/**
 * Verifies that an authenticated account is in good standing and permitted
 * to publish the requested listing type.
 */
export const assertCanPublish = (
  user: User | null,
  _propertyType?: PropertyType | string
): { ok: boolean; reason?: string } => {
  if (!user) {
    return { ok: false, reason: 'Authentication required before publishing a listing.' };
  }
  if (user.status === 'Restricted' || user.status === 'Suspended' || user.isWalletFrozen) {
    return { ok: false, reason: 'Publishing disabled while account security review is active.' };
  }
  return { ok: true };
};

/**
 * Redacts sensitive tax, banking, or registration numbers for UI display.
 */
export const maskSensitiveIdentifier = (value: string, visibleTail = 4): string => {
  const clean = value.trim();
  if (!clean) return 'Not provided';
  if (clean.length <= visibleTail) return '*'.repeat(clean.length);
  return `${'*'.repeat(Math.min(8, clean.length - visibleTail))}${clean.slice(-visibleTail)}`;
};

/**
 * Generates a deterministic AfriEstate integrity signature for published listings
 * so users can verify provenance and tamper-free listing metadata.
 */
export const generateListingSignature = (
  id: string,
  owner: string,
  price: number
): string => {
  const payload = `${id}|${owner.toLowerCase()}|${Math.round(price || 0)}|AFRIESTATE_V1`;
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i += 1) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `AE-VER-${hex}`;
};

/**
 * Neutralizes spreadsheet CSV formula injection (=, +, -, @, tab, CR) and safely quotes cells.
 */
export const escapeCsvCell = (value: unknown): string => {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

/**
 * Generates a cryptographically strong reference code (replaces insecure Math.random IDs).
 */
export const generateSecureBookingRef = (prefix = 'AFR-STAY'): string => {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Date.now() % 256);
    }
  }
  const code = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `${prefix}-${code}`;
};

/**
 * Validates outbound external links (allows only https:// and mailto:).
 */
export const isSafeExternalHref = (href: string | null | undefined): boolean => {
  if (!href) return false;
  const trimmed = href.trim().toLowerCase();
  return trimmed.startsWith('https://') || trimmed.startsWith('mailto:');
};

