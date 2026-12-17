/** Platform commission, as a fraction of the job or service value. */
export const DEFAULT_COMMISSION_RATE = 0.1;

/** Whole rupees with Indian digit grouping: 125000 -> "₹1,25,000". */
export function formatRupees(amount: number): string {
  const rounded = Math.round(amount);
  const digits = String(Math.abs(rounded));
  const last3 = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rounded < 0 ? '-' : ''}₹${rest ? `${rest},` : ''}${last3}`;
}
