import type { Business } from '../jobs';

/** Invented businesses for the demo. */
export const SEED_BUSINESSES: readonly Business[] = (
  [
    ['b1', 'Annapoorani Catering', 'catering', 'fairlands', 4.8, 214, true, 62],
    ['b2', 'Vaigai Wedding Caterers', 'catering', 'hasthampatti', 4.6, 131, true, 48],
    ['b3', 'Thalaivazhai Feast Caterers', 'catering', 'ammapet', 4.4, 87, true, 35],
    ['b4', 'Kongu Virundhu Caterers', 'catering', 'kondalampatti', 4.2, 46, false, 14],
    ['b5', 'Mangalam Event Kitchens', 'catering', 'five_roads', 4.7, 158, true, 51],
    ['b6', 'Nei Manam Sweets', 'sweet_shop', 'swarnapuri', 4.9, 302, true, 40],
    ['b7', 'Thenmozhi Sweets & Savouries', 'sweet_shop', 'new_bus_stand', 4.5, 176, true, 33],
    ['b8', 'Laddu Veedu', 'sweet_shop', 'shevapet', 4.3, 92, true, 21],
    ['b9', 'Karupatti Sweet House', 'sweet_shop', 'gugai', 4.1, 38, false, 9],
    ['b10', 'Pongal Panai Sweets', 'sweet_shop', 'alagapuram', 4.6, 110, true, 27],
  ] as const
).map(([id, name, verticalId, localityId, rating, ratingCount, verified, jobsPosted]) => ({
  id,
  name,
  verticalId,
  localityId,
  rating,
  ratingCount,
  verified,
  jobsPosted,
}));
