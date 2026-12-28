import { addDays, addMonths, daysBetween, monthOf, type Day } from './dates';

export const CATEGORIES = ['groceries', 'food', 'transport', 'health', 'home', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];
export const CATEGORY_NAMES: Record<Category, string> = {
  groceries: 'Groceries',
  food: 'Eating out',
  transport: 'Transport',
  health: 'Health',
  home: 'Home',
  other: 'Other',
};

export type Receipt = { id: number; shop: string; amount: number; category: Category; day: Day };

export type Limits = Record<Category, number>;

/** Words on a receipt that tell what kind of shop it is. */
const WORDS: [Category, RegExp][] = [
  ['transport', /\b(petrol|diesel|fuel|cng|litres?|pump|filling|parking|toll|taxi|ride|fare|bus|railway)\b/i],
  ['health', /\b(pharmacy|chemist|medical|medicos?|clinic|hospital|tablets?|syrup|lab)\b/i],
  ['food', /\b(restaurant|cafe|coffee|bakers?|bakery|pizza|burger|biryani|karahi|bbq|tikka|dine|waiter|table)\b/i],
  ['groceries', /\b(mart|grocer(y|ies)|superstore|supermarket|kiryana|milk|rice|atta|flour|sugar|eggs?|oil|vegetables?|fruit)\b/i],
  ['home', /\b(hardware|electric(ity|al)?|furniture|paint|plumb(er|ing)|cleaning|detergent|sanitary)\b/i],
];

/** The last receipt of the same shop. Dots and capitals do not matter, because a photo is often read as "AL. NOOR MART". */
export function lastVisit(shop: string, known: Receipt[]): Receipt | undefined {
  const key = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{M}\d]/gu, '');
  return key(shop) ? known.find((receipt) => key(receipt.shop) === key(shop)) : undefined;
}

/** The kind of shop with the most lines on the receipt. */
export function guessCategory(shop: string, lines: string[]): Category {
  let best: Category = 'other';
  let most = 0;
  for (const [category, words] of WORDS) {
    // The name of the shop says more than one line of the list.
    const score = lines.filter((line) => words.test(line)).length + (words.test(shop) ? 3 : 0);
    if (score > most) {
      most = score;
      best = category;
    }
  }
  return best;
}

export function sumByCategory(receipts: Pick<Receipt, 'category' | 'amount'>[]): Limits {
  const sums: Limits = { groceries: 0, food: 0, transport: 0, health: 0, home: 0, other: 0 };
  for (const { category, amount } of receipts) sums[category] += amount;
  return sums;
}

/** The forecast looks back at most this far, and never at less than a week. */
const LONGEST_LOOK_BACK = 90;
const SHORTEST_LOOK_BACK = 7;

export type Forecast = { spent: Limits; monthEnd: Limits; nextMonth: Limits };

/**
 * Your average day in the last 90 days goes on: until the end of this month, and through the next one.
 * Counting starts at the first receipt, so a new user does not get a forecast that is far too low.
 */
export function forecast(receipts: Receipt[], today: Day): Forecast {
  const past = receipts.filter((receipt) => receipt.day <= today);
  const first = past.reduce((earliest, receipt) => (receipt.day < earliest ? receipt.day : earliest), today);
  const days = Math.min(LONGEST_LOOK_BACK, Math.max(SHORTEST_LOOK_BACK, daysBetween(first, today) + 1));
  const from = addDays(today, 1 - days);

  const month = monthOf(today);
  const nextMonthStart = addMonths(`${month}-01`, 1);
  const daysLeft = daysBetween(today, nextMonthStart) - 1;
  const daysInNextMonth = daysBetween(nextMonthStart, addMonths(nextMonthStart, 1));

  const spent = sumByCategory(receipts.filter((receipt) => monthOf(receipt.day) === month));
  const recent = sumByCategory(past.filter((receipt) => receipt.day >= from));
  const grow = (start: Limits | null, count: number) =>
    Object.fromEntries(CATEGORIES.map((category) => [category, Math.round((start?.[category] ?? 0) + (recent[category] / days) * count)])) as Limits;
  return { spent, monthEnd: grow(spent, daysLeft), nextMonth: grow(null, daysInNextMonth) };
}

export function total(sums: Limits): number {
  return CATEGORIES.reduce((sum, category) => sum + sums[category], 0);
}

/** The last months with their sums, the oldest first. The last one is the month of today. */
export function lastMonths(receipts: Receipt[], today: Day, count: number): { month: string; amount: number }[] {
  return Array.from({ length: count }, (_, index) => {
    const month = monthOf(addMonths(`${monthOf(today)}-01`, index + 1 - count));
    return { month, amount: receipts.filter(({ day }) => monthOf(day) === month).reduce((sum, { amount }) => sum + amount, 0) };
  });
}
