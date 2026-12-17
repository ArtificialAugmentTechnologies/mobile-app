import type { LocalizedText } from './locales';

export interface ServiceType {
  id: string;
  name: LocalizedText;
  /** Starting price in rupees; each partner sets their own. */
  indicativePrice: number;
}

export const SERVICE_TYPES: readonly ServiceType[] = [
  {
    id: 'tubeless_puncture',
    name: {
      en: 'Tubeless puncture',
      ta: 'டியூப்லெஸ் பஞ்சர்',
      te: 'ట్యూబ్‌లెస్ పంక్చర్',
      hi: 'ट्यूबलेस पंक्चर',
    },
    indicativePrice: 150,
  },
  {
    id: 'tube_puncture',
    name: { en: 'Tube puncture', ta: 'டியூப் பஞ்சர்', te: 'ట్యూబ్ పంక్చర్', hi: 'ट्यूब पंक्चर' },
    indicativePrice: 100,
  },
  {
    id: 'tyre_replacement',
    name: { en: 'Tyre change', ta: 'டயர் மாற்றுதல்', te: 'టైరు మార్పు', hi: 'टायर बदलना' },
    indicativePrice: 200,
  },
  {
    id: 'air_fill',
    name: { en: 'Air fill', ta: 'காற்று நிரப்புதல்', te: 'గాలి నింపడం', hi: 'हवा भरना' },
    indicativePrice: 20,
  },
];
