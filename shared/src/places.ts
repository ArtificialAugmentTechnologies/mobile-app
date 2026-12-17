import type { LatLng } from './geo';
import type { LocalizedText } from './locales';

export interface Locality {
  id: string;
  name: LocalizedText;
  /** Approximate centre, good enough for "about 2 km away". */
  centre: LatLng;
}

const CENTRES: Record<string, [number, number]> = {
  alagapuram: [11.683, 78.138],
  ammapet: [11.6555, 78.18],
  fairlands: [11.6735, 78.142],
  five_roads: [11.671, 78.131],
  gugai: [11.647, 78.153],
  hasthampatti: [11.6725, 78.1575],
  junction: [11.6715, 78.113],
  kondalampatti: [11.623, 78.129],
  new_bus_stand: [11.667, 78.1365],
  shevapet: [11.656, 78.148],
  suramangalam: [11.6685, 78.106],
  swarnapuri: [11.669, 78.1385],
};
const SALEM: [number, number] = [11.6643, 78.146];

/** Launch city: Salem. */
export const LOCALITIES: readonly Locality[] = [
  ['alagapuram', 'Alagapuram', 'அழகாபுரம்', 'అళగాపురం', 'अलगापुरम'],
  ['ammapet', 'Ammapet', 'அம்மாபேட்டை', 'అమ్మాపేట', 'अम्मापेट'],
  ['fairlands', 'Fairlands', 'ஃபேர்லேண்ட்ஸ்', 'ఫెయిర్‌ల్యాండ్స్', 'फेयरलैंड्स'],
  ['five_roads', 'Five Roads', 'ஐந்து ரோடு', 'ఫైవ్ రోడ్స్', 'फाइव रोड्स'],
  ['gugai', 'Gugai', 'குகை', 'గుగై', 'गुगै'],
  ['hasthampatti', 'Hasthampatti', 'அஸ்தம்பட்டி', 'హస్తంపట్టి', 'हस्तमपट्टी'],
  ['junction', 'Salem Junction', 'சேலம் ஜங்ஷன்', 'సేలం జంక్షన్', 'सेलम जंक्शन'],
  ['kondalampatti', 'Kondalampatti', 'கொண்டலாம்பட்டி', 'కొండలాంపట్టి', 'कोंडलामपट्टी'],
  ['new_bus_stand', 'New Bus Stand', 'புதிய பேருந்து நிலையம்', 'కొత్త బస్టాండ్', 'नया बस स्टैंड'],
  ['shevapet', 'Shevapet', 'செவ்வாய்பேட்டை', 'శెవ్వాపేట', 'शेवापेट'],
  ['suramangalam', 'Suramangalam', 'சூரமங்கலம்', 'సూరమంగళం', 'सूरमंगलम'],
  ['swarnapuri', 'Swarnapuri', 'ஸ்வர்ணபுரி', 'స్వర్ణపురి', 'स्वर्णपुरी'],
].map(([id, en, ta, te, hi]) => {
  const [lat, lng] = CENTRES[id as string] ?? SALEM;
  return {
    id: id as string,
    name: { en, ta, te, hi } as LocalizedText,
    centre: { lat, lng },
  };
});

export const localityById = (id: string) => LOCALITIES.find((locality) => locality.id === id);
