import type { WorkerCard } from '../hiring';
import type { Skill } from '../jobs';

type SeedWorker = Omit<WorkerCard, 'distanceM' | 'favourite'>;
type Row = [
  name: string,
  occupation: string,
  locality: string,
  skills: Skill[],
  rating: number,
  jobs: number,
  pay: number,
  verified: 0 | 1,
  available: 0 | 1,
];

// prettier-ignore
const ROWS: Row[] = [
  ['Karthik Selvam', 'Govt Arts College', 'fairlands', ['serving', 'delivery'], 4.9, 42, 800, 1, 1],
  ['கவிதா முருகன்', 'இல்லத்தரசி', 'ammapet', ['packing', 'cleaning'], 4.8, 35, 600, 1, 1],
  ['Arun Prakash', 'Engineering student', 'hasthampatti', ['serving', 'billing'], 4.6, 18, 700, 1, 1],
  ['Divya Lakshmi', 'B.Com student', 'swarnapuri', ['billing', 'packing'], 4.7, 23, 650, 1, 1],
  ['Mohammed Irfan', 'Delivery rider', 'shevapet', ['delivery', 'serving'], 4.5, 51, 750, 1, 0],
  ['சரவணன் பெருமாள்', 'சமையல் உதவியாளர்', 'gugai', ['cookingHelp', 'cleaning'], 4.9, 67, 850, 1, 1],
  ['Nandhini Ravi', 'Nursing student', 'five_roads', ['serving', 'packing'], 4.4, 9, 650, 0, 1],
  ['Vignesh Kumar', 'Part-time tutor', 'alagapuram', ['billing', 'serving'], 4.3, 12, 700, 1, 1],
  ['Revathi Anand', 'Home baker', 'suramangalam', ['packing', 'cookingHelp'], 4.8, 29, 700, 1, 1],
  ['Joseph Antony', 'Hotel management student', 'junction', ['serving', 'cookingHelp'], 4.7, 31, 900, 1, 1],
  ['பிரியா செந்தில்', 'கல்லூரி மாணவி', 'new_bus_stand', ['packing', 'billing'], 4.5, 14, 600, 1, 1],
  ['Gokul Raj', 'ITI student', 'kondalampatti', ['cleaning', 'delivery'], 4.1, 7, 600, 0, 1],
  ['Meena Subramani', 'Tailor', 'ammapet', ['packing', 'cleaning'], 4.6, 26, 550, 1, 0],
  ['Surya Narayanan', 'MBA student', 'fairlands', ['serving', 'billing'], 4.2, 5, 750, 1, 1],
  ['Lavanya Reddy', 'BCA student', 'swarnapuri', ['billing', 'packing'], 4.6, 16, 650, 1, 1],
  ['Dinesh Babu', 'Event helper', 'hasthampatti', ['serving', 'cleaning'], 4.8, 58, 800, 1, 1],
  ['ராஜேஷ் கண்ணன்', 'ஓட்டுநர்', 'shevapet', ['delivery'], 4.4, 40, 800, 1, 1],
  ['Fathima Begum', 'Home cook', 'gugai', ['cookingHelp', 'packing'], 4.9, 44, 750, 1, 1],
  ['Ajith Mani', 'Polytechnic student', 'five_roads', ['serving', 'delivery'], 3.9, 6, 650, 0, 1],
  ['Sneha Iyer', 'B.Sc student', 'alagapuram', ['serving', 'packing'], 4.7, 20, 700, 1, 1],
  ['Manikandan P', 'Farm worker', 'kondalampatti', ['cleaning', 'cookingHelp'], 4.3, 22, 600, 0, 1],
  ['Deepika Vel', 'Beautician', 'new_bus_stand', ['billing', 'serving'], 4.5, 11, 700, 1, 0],
  ['Harish Kumar', 'Cricket coach', 'suramangalam', ['serving', 'delivery'], 4.4, 13, 750, 1, 1],
  ['தமிழ்செல்வி', 'சுய உதவிக் குழு', 'ammapet', ['packing', 'cookingHelp'], 4.8, 38, 600, 1, 1],
  ['Praveen Das', 'Photographer', 'junction', ['serving'], 4.0, 4, 800, 0, 1],
  ['Anitha George', 'Receptionist', 'fairlands', ['billing', 'serving'], 4.7, 27, 750, 1, 1],
  ['Bala Murugan', 'Catering helper', 'hasthampatti', ['cookingHelp', 'serving'], 4.6, 49, 850, 1, 1],
  ['Keerthana S', 'Arts student', 'swarnapuri', ['packing', 'serving'], 4.2, 3, 600, 0, 1],
  ['Yusuf Khan', 'Shop assistant', 'shevapet', ['billing', 'delivery'], 4.5, 24, 700, 1, 1],
  ['Vasantha Kumari', 'Retired cook', 'gugai', ['cookingHelp'], 4.9, 73, 900, 1, 1],
];

/** Invented people for the demo. */
export const SEED_WORKERS: readonly SeedWorker[] = ROWS.map((row, index) => {
  const [name, occupation, localityId, skills, rating, jobsDone, expectedPay, verified, available] =
    row;
  return {
    id: `w${index + 1}`,
    name,
    occupation,
    localityId,
    skills,
    rating,
    ratingCount: Math.ceil(jobsDone * 0.7),
    jobsDone,
    expectedPay,
    verified: verified === 1,
    available: available === 1,
    languages: index % 3 === 0 ? ['ta', 'en'] : ['ta'],
    availability: index % 2 ? ['weekends', 'festivals'] : ['weekends', 'weekdayEvenings'],
  };
});
