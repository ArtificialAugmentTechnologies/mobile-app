import { addDays, dayKey } from '../dates';
import type { JobPost, JobTag } from '../jobs';
import { SEED_BUSINESSES } from './businesses';

const FOOD: JobTag[] = ['food'];
const NOTES = {
  wedding:
    'Wedding reception for about 600 guests. You will serve in a team of ten with a supervisor. First-timers are welcome; we show you what to do.',
  muhurtham: 'காலை முகூர்த்தப் பந்தி. இலை போடுதல், பரிமாறுதல், தண்ணீர் கொடுத்தல். அனுபவம் தேவையில்லை.',
  kitchen:
    'Help the cooks with cutting vegetables, carrying vessels and keeping the kitchen moving. Wear clothes that can get dirty.',
  clean:
    'Clear tables between sittings and clean the dining hall after the function. Gloves and cleaning supplies are given.',
  pack: 'Pack assorted sweet boxes for festival orders. Sitting work in a cool room. Clean hands and a hair cover are a must.',
  counter: 'பண்டிகை நேரக் கூட்டத்திற்கு கவுண்டரில் உதவி தேவை. பில் போடத் தெரிந்தால் நல்லது.',
  deliver:
    'Ride along with our driver and hand over sweet boxes to customers in the city. You do not need your own bike.',
  corporate:
    'Office lunch for 250 people. Buffet service, so mostly refilling counters and guiding guests.',
};

type Row = [
  business: string,
  role: string,
  dayOffset: number,
  startHour: number,
  endHour: number,
  pay: number,
  openings: number,
  filled: number,
  tags: JobTag[],
  locality: string,
  address: string,
  note: keyof typeof NOTES,
  hourly?: 'hourly',
  boosted?: 'boosted',
];

// prettier-ignore
const ROWS: Row[] = [
  // Upcoming
  ['b1', 'server', 0, 18, 23, 800, 10, 6, ['food', 'travel', 'sameDayPay'], 'fairlands', 'Sri Mahal, Brindavan Road', 'wedding'],
  ['b6', 'packer', 0, 15, 21, 650, 12, 8, ['urgent', 'food', 'sameDayPay'], 'swarnapuri', 'Main workshop, Swarnapuri', 'pack', undefined, 'boosted'],
  ['b2', 'server', 1, 17, 23, 850, 14, 5, ['food', 'travel'], 'hasthampatti', 'Kalyana Mandapam, Yercaud Road', 'wedding', undefined, 'boosted'],
  ['b5', 'server', 1, 11, 15, 120, 8, 3, ['food', 'sameDayPay'], 'five_roads', 'Tech park canteen, Five Roads', 'corporate', 'hourly'],
  ['b7', 'counter', 1, 10, 18, 700, 4, 1, FOOD, 'new_bus_stand', 'Shop 12, New Bus Stand', 'counter'],
  ['b3', 'kitchen_helper', 1, 5, 12, 750, 6, 2, ['food', 'travel'], 'ammapet', 'Community hall, Ammapet', 'kitchen'],
  ['b8', 'packer', 2, 9, 17, 600, 10, 4, FOOD, 'shevapet', 'Packing unit, Shevapet', 'pack'],
  ['b1', 'cleaner', 2, 20, 25, 700, 5, 1, ['food', 'sameDayPay'], 'fairlands', 'Sri Mahal, Brindavan Road', 'clean'],
  ['b2', 'server', 2, 6, 11, 700, 12, 7, FOOD, 'hasthampatti', 'Temple hall, Hasthampatti', 'muhurtham'],
  ['b10', 'delivery', 2, 10, 16, 110, 3, 0, ['travel', 'festival'], 'alagapuram', 'Shop front, Alagapuram', 'deliver', 'hourly'],
  ['b4', 'server', 3, 18, 23, 900, 20, 9, ['food', 'travel', 'urgent'], 'kondalampatti', 'Open ground function, Kondalampatti', 'wedding'],
  ['b6', 'counter', 3, 9, 15, 115, 5, 2, ['festival'], 'swarnapuri', 'Showroom, Swarnapuri', 'counter', 'hourly'],
  ['b5', 'kitchen_helper', 3, 14, 21, 800, 4, 1, ['food', 'sameDayPay'], 'five_roads', 'Central kitchen, Five Roads', 'kitchen'],
  ['b9', 'packer', 3, 16, 21, 500, 8, 3, ['festival'], 'gugai', 'Karupatti House, Gugai', 'pack'],
  ['b3', 'server', 4, 11, 16, 750, 15, 6, FOOD, 'ammapet', 'Marriage hall, Ammapet', 'muhurtham'],
  ['b7', 'packer', 4, 8, 14, 600, 10, 5, ['festival', 'food'], 'new_bus_stand', 'Godown, New Bus Stand', 'pack'],
  ['b1', 'server', 5, 17, 23, 900, 16, 4, ['food', 'travel', 'sameDayPay'], 'alagapuram', 'Garden venue, Alagapuram', 'wedding', undefined, 'boosted'],
  ['b8', 'delivery', 5, 9, 17, 750, 4, 2, ['travel'], 'shevapet', 'Shop front, Shevapet', 'deliver'],
  ['b2', 'cleaner', 5, 21, 26, 750, 6, 2, ['food', 'travel'], 'hasthampatti', 'Kalyana Mandapam, Yercaud Road', 'clean'],
  ['b10', 'packer', 6, 10, 18, 700, 14, 6, ['festival', 'food'], 'alagapuram', 'Packing unit, Alagapuram', 'pack'],
  ['b5', 'server', 6, 19, 24, 950, 10, 8, ['food', 'travel', 'sameDayPay'], 'junction', 'Hotel banquet, Junction Main Road', 'wedding'],
  ['b6', 'packer', 7, 9, 17, 720, 20, 7, ['festival', 'food'], 'swarnapuri', 'Main workshop, Swarnapuri', 'pack'],
  ['b4', 'kitchen_helper', 8, 4, 11, 850, 5, 0, ['food', 'travel'], 'kondalampatti', 'Temple kitchen, Kondalampatti', 'kitchen'],
  ['b3', 'server', 9, 17, 22, 800, 12, 2, FOOD, 'suramangalam', 'Function hall, Suramangalam', 'wedding'],
  ['b7', 'counter', 10, 14, 21, 120, 6, 1, ['festival'], 'new_bus_stand', 'Shop 12, New Bus Stand', 'counter', 'hourly'],
  ['b9', 'delivery', 12, 10, 17, 650, 3, 1, ['festival', 'travel'], 'gugai', 'Karupatti House, Gugai', 'deliver'],
  // Finished: history for the demo worker
  ['b1', 'server', -3, 17, 23, 850, 12, 12, ['food', 'travel'], 'fairlands', 'Sri Mahal, Brindavan Road', 'wedding'],
  ['b6', 'packer', -6, 10, 17, 650, 10, 10, FOOD, 'swarnapuri', 'Main workshop, Swarnapuri', 'pack'],
  ['b5', 'server', -10, 18, 23, 800, 8, 8, ['food', 'sameDayPay'], 'five_roads', 'Central kitchen, Five Roads', 'corporate'],
  ['b4', 'cleaner', -4, 20, 24, 600, 4, 4, FOOD, 'kondalampatti', 'Open ground function, Kondalampatti', 'clean'],
];

/** Dated from `today`, so the demo always has shifts tonight, this weekend and next week. */
export function seedJobs(today: Date): JobPost[] {
  return ROWS.map(
    (
      [
        businessId,
        roleId,
        offset,
        start,
        end,
        pay,
        openings,
        filled,
        tags,
        localityId,
        address,
        note,
        hourly,
        boosted,
      ],
      index,
    ) => ({
      id: `j${index + 1}`,
      businessId,
      verticalId: SEED_BUSINESSES.find(({ id }) => id === businessId)?.verticalId ?? 'catering',
      roleId,
      date: dayKey(addDays(today, offset)),
      startsAt: start * 60,
      endsAt: end * 60,
      pay,
      payUnit: hourly ? 'perHour' : 'perShift',
      openings,
      filled,
      tags,
      dressCode:
        roleId === 'server' ? 'blackWhite' : roleId === 'counter' ? 'uniformGiven' : 'neatCasual',
      bring:
        roleId === 'packer' || roleId === 'kitchen_helper'
          ? ['idCard', 'hairCover', 'waterBottle']
          : ['idCard', 'closedShoes', 'waterBottle'],
      localityId,
      address,
      description: NOTES[note],
      boosted: !!boosted,
    }),
  );
}
