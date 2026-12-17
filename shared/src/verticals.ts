import type { LocalizedText } from './locales';

export type VerticalType = 'staffing' | 'on_demand_service';

export interface Vertical {
  id: string;
  type: VerticalType;
  name: LocalizedText;
  /** Icon key; the mobile app maps it to a glyph and falls back to a generic one. */
  icon: string;
  /** Used for the chip, icon tile and card stripe. Never as a text colour. */
  accent: string;
}

/** Adding a vertical means adding a row here (later: in the database), not a screen. */
export const VERTICALS: readonly Vertical[] = [
  {
    id: 'catering',
    type: 'staffing',
    name: { en: 'Catering', ta: 'கேட்டரிங்', te: 'క్యాటరింగ్', hi: 'कैटरिंग' },
    icon: 'catering',
    accent: '#FF6B5E',
  },
  {
    id: 'sweet_shop',
    type: 'staffing',
    name: { en: 'Sweet shop', ta: 'இனிப்புக் கடை', te: 'స్వీట్ షాప్', hi: 'मिठाई की दुकान' },
    icon: 'sweets',
    accent: '#EC4899',
  },
  {
    id: 'vehicle_service',
    type: 'on_demand_service',
    name: { en: 'Puncture & bike', ta: 'பஞ்சர் & பைக்', te: 'పంక్చర్ & బైక్', hi: 'पंक्चर और बाइक' },
    icon: 'bike',
    accent: '#0FB5A6',
  },
];

export const verticalById = (id: string) => VERTICALS.find((vertical) => vertical.id === id);
