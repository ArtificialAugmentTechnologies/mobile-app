/** Local calendar day as "2026-12-24". `toISOString` would give yesterday before 5:30 AM in India. */
export function dayKey(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Local midnight at the start of a `dayKey`. */
export function parseDay(key: string): Date {
  const [year = 0, month = 1, day = 1] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export const dayDifference = (from: Date, to: Date) =>
  Math.round((addDays(to, 0).getTime() - addDays(from, 0).getTime()) / 86_400_000);
