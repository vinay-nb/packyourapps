/** `keywords` are other names and cities people may search for. */
export const countries = [
  { code: 'AU', slug: 'australia', name: 'Australia', keywords: 'sydney melbourne' },
  { code: 'FR', slug: 'france', name: 'France', keywords: 'paris' },
  { code: 'DE', slug: 'germany', name: 'Germany', keywords: 'berlin munich' },
  { code: 'IN', slug: 'india', name: 'India', keywords: 'delhi mumbai bengaluru goa' },
  { code: 'ID', slug: 'indonesia', name: 'Indonesia', keywords: 'bali jakarta' },
  { code: 'IT', slug: 'italy', name: 'Italy', keywords: 'rome milan venice' },
  { code: 'JP', slug: 'japan', name: 'Japan', keywords: 'japanese tokyo osaka kyoto' },
  { code: 'MY', slug: 'malaysia', name: 'Malaysia', keywords: 'kuala lumpur' },
  { code: 'SG', slug: 'singapore', name: 'Singapore', keywords: '' },
  { code: 'KR', slug: 'south-korea', name: 'South Korea', keywords: 'korean seoul' },
  { code: 'ES', slug: 'spain', name: 'Spain', keywords: 'barcelona madrid' },
  { code: 'TH', slug: 'thailand', name: 'Thailand', keywords: 'bangkok phuket' },
  { code: 'AE', slug: 'uae', name: 'UAE', keywords: 'dubai abu dhabi emirates' },
  { code: 'GB', slug: 'united-kingdom', name: 'United Kingdom', keywords: 'uk britain england scotland london' },
  { code: 'US', slug: 'united-states', name: 'United States', keywords: 'usa us america new york' },
  { code: 'VN', slug: 'vietnam', name: 'Vietnam', keywords: 'hanoi' },
] as const;

export type Country = (typeof countries)[number];
export type CountryCode = Country['code'];

export const countryCodes = countries.map((country) => country.code);

export function getCountry(code: CountryCode): Country {
  return countries.find((country) => country.code === code)!;
}

const needsThe: CountryCode[] = ['AE', 'GB', 'US'];

/** The name as it reads mid-sentence, such as "the UAE" or "Japan". */
export function nameInSentence({ code, name }: Country): string {
  return needsThe.includes(code) ? `the ${name}` : name;
}
