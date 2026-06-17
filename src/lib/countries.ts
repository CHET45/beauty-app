export type Country = {
  name: string;
  iso: string;
  dial: string;
  flag: string;
};

// Latvia first — it is the default. The rest is a pragmatic list of common codes.
export const COUNTRIES: Country[] = [
  { name: 'Latvia', iso: 'LV', dial: '+371', flag: '🇱🇻' },
  { name: 'Lithuania', iso: 'LT', dial: '+370', flag: '🇱🇹' },
  { name: 'Estonia', iso: 'EE', dial: '+372', flag: '🇪🇪' },
  { name: 'Russia', iso: 'RU', dial: '+7', flag: '🇷🇺' },
  { name: 'Belarus', iso: 'BY', dial: '+375', flag: '🇧🇾' },
  { name: 'Ukraine', iso: 'UA', dial: '+380', flag: '🇺🇦' },
  { name: 'Poland', iso: 'PL', dial: '+48', flag: '🇵🇱' },
  { name: 'Germany', iso: 'DE', dial: '+49', flag: '🇩🇪' },
  { name: 'United Kingdom', iso: 'GB', dial: '+44', flag: '🇬🇧' },
  { name: 'Ireland', iso: 'IE', dial: '+353', flag: '🇮🇪' },
  { name: 'France', iso: 'FR', dial: '+33', flag: '🇫🇷' },
  { name: 'Spain', iso: 'ES', dial: '+34', flag: '🇪🇸' },
  { name: 'Portugal', iso: 'PT', dial: '+351', flag: '🇵🇹' },
  { name: 'Italy', iso: 'IT', dial: '+39', flag: '🇮🇹' },
  { name: 'Netherlands', iso: 'NL', dial: '+31', flag: '🇳🇱' },
  { name: 'Belgium', iso: 'BE', dial: '+32', flag: '🇧🇪' },
  { name: 'Sweden', iso: 'SE', dial: '+46', flag: '🇸🇪' },
  { name: 'Norway', iso: 'NO', dial: '+47', flag: '🇳🇴' },
  { name: 'Denmark', iso: 'DK', dial: '+45', flag: '🇩🇰' },
  { name: 'Finland', iso: 'FI', dial: '+358', flag: '🇫🇮' },
  { name: 'Iceland', iso: 'IS', dial: '+354', flag: '🇮🇸' },
  { name: 'Austria', iso: 'AT', dial: '+43', flag: '🇦🇹' },
  { name: 'Switzerland', iso: 'CH', dial: '+41', flag: '🇨🇭' },
  { name: 'Czechia', iso: 'CZ', dial: '+420', flag: '🇨🇿' },
  { name: 'Slovakia', iso: 'SK', dial: '+421', flag: '🇸🇰' },
  { name: 'Hungary', iso: 'HU', dial: '+36', flag: '🇭🇺' },
  { name: 'Romania', iso: 'RO', dial: '+40', flag: '🇷🇴' },
  { name: 'Bulgaria', iso: 'BG', dial: '+359', flag: '🇧🇬' },
  { name: 'Greece', iso: 'GR', dial: '+30', flag: '🇬🇷' },
  { name: 'Turkey', iso: 'TR', dial: '+90', flag: '🇹🇷' },
  { name: 'Georgia', iso: 'GE', dial: '+995', flag: '🇬🇪' },
  { name: 'United States', iso: 'US', dial: '+1', flag: '🇺🇸' },
  { name: 'Canada', iso: 'CA', dial: '+1', flag: '🇨🇦' },
  { name: 'United Arab Emirates', iso: 'AE', dial: '+971', flag: '🇦🇪' },
  { name: 'Israel', iso: 'IL', dial: '+972', flag: '🇮🇱' },
  { name: 'India', iso: 'IN', dial: '+91', flag: '🇮🇳' },
  { name: 'China', iso: 'CN', dial: '+86', flag: '🇨🇳' },
  { name: 'Australia', iso: 'AU', dial: '+61', flag: '🇦🇺' },
];

export const DEFAULT_DIAL = '+371';

export function findCountryByDial(dial: string): Country | undefined {
  return COUNTRIES.find((c) => c.dial === dial);
}

// Split a stored/combined number (e.g. "+371 20000000") into a dial code and the local part.
export function splitPhone(full: string): { dial: string; number: string } {
  const trimmed = (full ?? '').replace(/\s+/g, '');
  const match = [...COUNTRIES]
    .sort((a, b) => b.dial.length - a.dial.length)
    .find((c) => trimmed.startsWith(c.dial));

  if (match) {
    return { dial: match.dial, number: trimmed.slice(match.dial.length) };
  }
  return { dial: DEFAULT_DIAL, number: trimmed.replace(/^\+/, '') };
}
