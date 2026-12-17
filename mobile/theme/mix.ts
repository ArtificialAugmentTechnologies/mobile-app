/** Blends two `#RRGGBB` colours; `amount` is how much of `b`, from 0 to 1. */
export function mix(a: string, b: string, amount: number): string {
  const channel = (start: number) => {
    const from = parseInt(a.slice(start, start + 2), 16);
    const to = parseInt(b.slice(start, start + 2), 16);
    return Math.round(from + (to - from) * amount)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}
