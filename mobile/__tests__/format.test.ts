import { formatRupees } from '@app/shared';
import { initials } from '@/components/ui/Avatar';
import { roundDistance } from '@/components/ui/DistanceTag';
import { formatTime } from '@/services/format';
import { detectScript } from '@/theme/fonts';

it.each([
  [0, '₹0'],
  [750, '₹750'],
  [1500, '₹1,500'],
  [125000, '₹1,25,000'],
  [12345678, '₹1,23,45,678'],
  [-500, '-₹500'],
])('formats %d as %s', (amount, expected) => {
  expect(formatRupees(amount)).toBe(expected);
});

it.each([
  [10, { unit: 'm', value: '50' }],
  [420, { unit: 'm', value: '400' }],
  [990, { unit: 'km', value: '1' }],
  [2340, { unit: 'km', value: '2.3' }],
  [12600, { unit: 'km', value: '13' }],
])('rounds %d metres', (metres, expected) => {
  expect(roundDistance(metres)).toEqual(expected);
});

it('detects the script from the content', () => {
  expect(detectScript('Catering')).toBe('latin');
  expect(detectScript('வேலை 24')).toBe('tamil');
  expect(detectScript('పని')).toBe('telugu');
  expect(detectScript('काम')).toBe('devanagari');
});

it('builds initials in any script', () => {
  expect(initials('Priya Raman')).toBe('PR');
  expect(initials(' selvam ')).toBe('S');
  expect(initials('கார்த்திக் குமார்')).toBe('கக');
  expect(initials('')).toBe('');
});

it.each([
  [0, '12:00 AM'],
  [510, '8:30 AM'],
  [720, '12:00 PM'],
  [1200, '8:00 PM'],
  [1440, '12:00 AM'],
])('shows %d minutes as %s', (minutes, expected) => {
  expect(formatTime(minutes)).toBe(expected);
});
