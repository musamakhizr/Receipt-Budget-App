import { CATEGORIES, type Category, type Forecast, type Limits, type Receipt } from './budget';
import { addDays, addMonths, daysBetween, monthOf, type Day } from './dates';
import type { SavedReceipt } from './items';

export type CategoryState = {
  category: Category;
  spent: number;
  limit: number;
  /** What the month will cost when the average day goes on. */
  monthEnd: number;
  /** "over" is a fact, "soon" is the forecast. */
  state: 'over' | 'soon' | 'fine' | 'free';
  /** What can be spent on each day that is left, today included, without going over. */
  perDay: number;
};

/** The categories in use this month: with a limit, or with money spent. */
export function categoryStates({ spent, monthEnd }: Pick<Forecast, 'spent' | 'monthEnd'>, limits: Limits, today: Day): CategoryState[] {
  const daysLeft = daysBetween(today, addMonths(`${monthOf(today)}-01`, 1));
  return CATEGORIES.filter((category) => limits[category] > 0 || spent[category] > 0).map((category) => {
    const limit = limits[category];
    const state = !limit ? 'free' : spent[category] > limit ? 'over' : monthEnd[category] > limit ? 'soon' : 'fine';
    return { category, spent: spent[category], limit, monthEnd: monthEnd[category], state, perDay: Math.max(0, Math.floor((limit - spent[category]) / daysLeft)) };
  });
}

/** This month until today, minus last month until the same day. Null when last month has nothing to compare. */
export function comparedToLastMonth(receipts: Receipt[], today: Day): number | null {
  const sameDay = addMonths(today, -1);
  const sumOf = (month: string, until: Day) => receipts.filter(({ day }) => monthOf(day) === month && day <= until).reduce((sum, { amount }) => sum + amount, 0);
  const before = sumOf(monthOf(sameDay), sameDay);
  return before ? sumOf(monthOf(today), today) - before : null;
}

export type ShopSum = { shop: string; visits: number; amount: number };

/** Where most of the money of the last 90 days went. */
export function topShops(receipts: Receipt[], today: Day, count: number): ShopSum[] {
  const from = addDays(today, -89);
  const shops = new Map<string, ShopSum>();
  for (const { shop, amount, day } of receipts) {
    if (day < from || day > today) continue;
    const known = shops.get(shop) ?? { shop, visits: 0, amount: 0 };
    shops.set(shop, { shop, visits: known.visits + 1, amount: known.amount + amount });
  }
  return [...shops.values()].sort((a, b) => b.amount - a.amount || a.shop.localeCompare(b.shop)).slice(0, count);
}

export type ReceiptRow = { kind: 'month'; month: string; total: number } | { kind: 'receipt'; receipt: SavedReceipt };

/** Receipts for a list, with a heading and the sum above each month. They must be sorted by day. */
export function groupByMonth(receipts: SavedReceipt[]): ReceiptRow[] {
  const rows: ReceiptRow[] = [];
  let heading: Extract<ReceiptRow, { kind: 'month' }> | null = null;
  for (const receipt of receipts) {
    if (heading?.month !== monthOf(receipt.day)) {
      heading = { kind: 'month', month: monthOf(receipt.day), total: 0 };
      rows.push(heading);
    }
    heading.total += receipt.amount;
    rows.push({ kind: 'receipt', receipt });
  }
  return rows;
}

/** Finds a receipt by its shop or by something that was bought. */
export function searchReceipts(receipts: SavedReceipt[], query: string, category: Category | null): SavedReceipt[] {
  const words = query.trim().toLowerCase();
  return receipts.filter(
    (receipt) =>
      (!category || receipt.category === category) &&
      (receipt.shop.toLowerCase().includes(words) || receipt.items.some((item) => item.name.toLowerCase().includes(words))),
  );
}
