// English-only copy/format constants. (The app was briefly bilingual; Russian
// was removed per the user — a single dictionary is kept here so screen copy and
// date/number formatting stay centralized.)
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Calendar headers use the same names in English.
export const MONTHS_NOMINATIVE = MONTHS;

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// Sun-indexed (matches Date.getDay()) for the booking date list.
export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Mon-first for the calendar grid header.
export const WEEKDAYS_MON = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export function pluralizeBookings(n: number): string {
  return `${n} ${n === 1 ? 'booking' : 'bookings'}`;
}
