const PHONE_CHARS = /^[0-9\s().-]+$/;
const COUNTRY_CODE = /^\+[1-9][0-9]{0,3}$/;
const ASCENDING_DIGITS = '01234567890123456789';
const DESCENDING_DIGITS = '98765432109876543210';

const MIN_LOCAL_DIGITS = 6;
const MIN_TOTAL_DIGITS = 8;
const MAX_TOTAL_DIGITS = 15;

export function phoneDigits(value: string): string {
  return value.replace(/\D+/g, '');
}

export function isValidPhoneNumber(countryCode: string, number: string): boolean {
  const trimmed = number.trim();

  if (!trimmed || !PHONE_CHARS.test(trimmed) || !COUNTRY_CODE.test(countryCode)) {
    return false;
  }

  const localDigits = phoneDigits(trimmed);
  const totalLength = phoneDigits(countryCode).length + localDigits.length;

  if (
    localDigits.length < MIN_LOCAL_DIGITS ||
    totalLength < MIN_TOTAL_DIGITS ||
    totalLength > MAX_TOTAL_DIGITS
  ) {
    return false;
  }

  return !looksLikePlaceholder(localDigits);
}

function looksLikePlaceholder(digits: string): boolean {
  if (/^(\d)\1+$/.test(digits)) {
    return true;
  }

  if (new Set(digits).size < 3) {
    return true;
  }

  return (
    digits.length >= MIN_LOCAL_DIGITS &&
    (ASCENDING_DIGITS.includes(digits) || DESCENDING_DIGITS.includes(digits))
  );
}
