import type { Receipt } from './budget';
import { hasDate, NO_MONEY, NO_SHOP, NO_TOTAL, PAID_LINES, readAmounts, repairNumbers, TOTAL_LINES } from './receipt';

/** One line of a receipt: what it was, and its price in whole rupees. */
export type Item = { name: string; amount: number };

export type SavedReceipt = Receipt & { items: Item[] };

const PRICE_AT_END = /[\s.:]*(?:\b(?:rs\.?|pkr)\s*)?\d[\d,]*(?:\.\d{1,2})?(?:\s*\/-)?\s*$/i;
const LONGEST_NAME = 60;

/** The things that were bought: lines with a name and a price, above the first sum. */
export function readItems(lines: string[]): Item[] {
  const items: Item[] = [];
  for (const line of lines) {
    const amount = readAmounts(line).at(-1);
    if (!amount) continue;
    if (NO_TOTAL.test(line) || TOTAL_LINES.some((pattern) => pattern.test(line))) break;
    if (NO_MONEY.test(line) || PAID_LINES.test(line) || NO_SHOP.test(line) || hasDate(line)) continue;
    const repaired = repairNumbers(line);
    const name = repaired.replace(PRICE_AT_END, '').trim();
    if (name === repaired.trim() || name.replace(/[^\p{L}]/gu, '').length < 3) continue;
    items.push({ name: name.slice(0, LONGEST_NAME), amount });
  }
  return items;
}

/** Discount, tax, or a line that was not read: what the lines and the total differ by. */
export function difference(receipt: Pick<SavedReceipt, 'amount' | 'items'>): number {
  return receipt.items.length ? receipt.amount - receipt.items.reduce((sum, item) => sum + item.amount, 0) : 0;
}
