import { addDays, type Day } from './dates';

/** A word on the photo, with its place. */
export type Word = { text: string; x: number; y: number; width: number; height: number };

export type ReceiptData = {
  shop: string;
  /** Whole rupees. `null` when nothing on the photo looks like a total. */
  total: number | null;
  day: Day | null;
  /** Other amounts on the receipt, the largest first. For the case that the total is wrong. */
  otherAmounts: number[];
};

const MOST_OTHER_AMOUNTS = 4;
const LARGEST_AMOUNT = 10_000_000;

/**
 * Puts words back into the lines of the paper. Text readers return the names on the left and the
 * prices on the right as separate blocks, so the place of each word decides, not the block.
 */
export function buildLines(words: Word[]): string[] {
  const middle = (word: Word) => word.y + word.height / 2;
  const rows: Word[][] = [];
  // From left to right, each word joins the row whose last word is nearest in height.
  // So a row can climb or fall a little, because paper on a photo is never quite straight.
  for (const word of [...words].sort((a, b) => a.x - b.x)) {
    let nearest: Word[] | null = null;
    let smallest = Infinity;
    for (const row of rows) {
      const last = row.at(-1)!;
      const distance = Math.abs(middle(word) - middle(last));
      if (distance < smallest && distance < Math.min(word.height, last.height) * 0.6) {
        nearest = row;
        smallest = distance;
      }
    }
    if (nearest) nearest.push(word);
    else rows.push([word]);
  }
  return rows.sort((a, b) => middle(a[0]!) - middle(b[0]!)).map((row) => row.map((word) => word.text).join(' '));
}

/** The best line for the total comes first. */
export const TOTAL_LINES = [
  /\b(grand|net|final|bill)\s*total\b|\btotal\s*(payable|due|bill|amount)\b|\b(net|amount)\s*(payable|due)\b|\bpayable\b/i,
  /\btotal\b/i,
  /\bamount\b/i,
];
/** Lines with the word total that are not the sum to pay. */
export const NO_TOTAL = /\bsub\s*-?\s*total\b|\btotal\s*(items?|qty|quantity|pcs|pieces|discount|savings?|saved|tax|gst|points)\b|\bdiscount\b|\bsav(ed|ings?)\b/i;
/** Lines whose numbers are never money. */
export const NO_MONEY = /\b(tel|ph|phone|mobile|cell|ntn|strn|invoice|inv|receipt\s*(no|#)|bill\s*(no|#)|date|time|pos|cashier|counter|table|order|uan|cnic|fbr)\b/i;
export const PAID_LINES = /\b(cash|change|tendered|received|card|balance)\b/i;

export function readReceipt(lines: string[], today: Day): ReceiptData {
  const day = findDay(lines, today);
  const total = findTotal(lines);
  const others = new Set<number>();
  for (const line of lines) {
    if (NO_MONEY.test(line) || findDay([line], today)) continue;
    for (const amount of readAmounts(line)) others.add(amount);
  }
  if (total !== null) others.delete(total);
  return { shop: findShop(lines), total, day, otherAmounts: [...others].sort((a, b) => b - a).slice(0, MOST_OTHER_AMOUNTS) };
}

function findTotal(lines: string[]): number | null {
  for (const pattern of TOTAL_LINES) {
    // The sum to pay stands below the smaller sums, so look from the end.
    for (let index = lines.length - 1; index >= 0; index--) {
      const line = lines[index]!;
      if (!pattern.test(line) || NO_TOTAL.test(line) || NO_MONEY.test(line)) continue;
      const amount = readAmounts(line).at(-1) ?? amountAlone(lines[index + 1]);
      if (amount) return amount;
    }
  }
  // Without the word total: the largest amount, but not the cash that was handed over.
  const amounts = lines.filter((line) => !NO_MONEY.test(line) && !PAID_LINES.test(line) && !hasDate(line)).flatMap(readAmounts);
  return amounts.length > 0 ? Math.max(...amounts) : null;
}

/** Sometimes the number stands alone under its word. */
function amountAlone(line: string | undefined): number | undefined {
  return line && !/[a-z]{3,}/i.test(line) ? readAmounts(line).at(-1) : undefined;
}

/** Mends what a text reader often gets wrong inside a number. */
export function repairNumbers(line: string): string {
  return line
    .replace(/(?<=\d[,.]?)[oO](?=[\doO.,]|\b)/g, '0') // 1,25O.00
    .replace(/(?<=[\d,.])[lI](?=\d)/g, '1')
    .replace(/(\d),\s+(\d{3})(?!\d)/g, '$1,$2') // 1, 250
    .replace(/(\d)\s*\.\s+(\d{2})(?!\d)/g, '$1.$2'); // 250. 00
}

/** All amounts in a line, in whole rupees. Percent and long numbers such as phone numbers are left out. */
export function readAmounts(line: string): number[] {
  const repaired = repairNumbers(line);
  const amounts: number[] = [];
  for (const [text] of repaired.matchAll(/\d[\d,]*(?:\.\d{1,2})?(?!\d|\s*%)/g)) {
    const digits = text.replace(/,/g, '');
    const amount = Math.round(Number(digits));
    if (amount > 0 && amount < LARGEST_AMOUNT && !/^0\d/.test(digits)) amounts.push(amount);
  }
  return amounts;
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const YEAR_FIRST = /\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b/;
const DAY_FIRST = /\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d{2}|\d{2})\b/;
const WITH_NAME = /\b(\d{1,2})[-\s]*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[-,\s]*(20\d{2}|\d{2})\b/i;

export const hasDate = (line: string) => YEAR_FIRST.test(line) || DAY_FIRST.test(line) || WITH_NAME.test(line);

/** The first real date that is not in the future. A receipt can be old, but not from another decade. */
function findDay(lines: string[], today: Day): Day | null {
  for (const line of lines) {
    const yearFirst = YEAR_FIRST.exec(line);
    const dayFirst = DAY_FIRST.exec(line);
    const withName = WITH_NAME.exec(line);
    const found = yearFirst
      ? toDate(yearFirst[1]!, Number(yearFirst[2]), Number(yearFirst[3]))
      : dayFirst
        ? toDate(dayFirst[3]!, Number(dayFirst[2]), Number(dayFirst[1]))
        : withName
          ? toDate(withName[3]!, MONTHS.indexOf(withName[2]!.toLowerCase()) + 1, Number(withName[1]))
          : null;
    if (found && found <= today && found > addDays(today, -3650)) return found;
  }
  return null;
}

function toDate(year: string, month: number, date: number): Day | null {
  const day = `${year.length === 2 ? `20${year}` : year}-${String(month).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
  return month >= 1 && month <= 12 && date >= 1 && addDays(day, 0) === day ? day : null;
}

export const NO_SHOP = /\b(receipt|invoice|welcome|customer|copy|original|duplicate|tax|bill|cash memo|road|street|block|phase|floor|plot|near|opposite)\b/i;

/** The first line at the top that reads like a name. */
function findShop(lines: string[]): string {
  const line = lines.slice(0, 6).find((text) => {
    const letters = text.replace(/[^\p{L}]/gu, '');
    return letters.length >= 3 && letters.length >= text.replace(/\s/g, '').length * 0.6 && !NO_SHOP.test(text) && !NO_MONEY.test(text);
  });
  return (line ?? '').replace(/^[^\p{L}\d]+|[^\p{L}\d.)]+$/gu, '').slice(0, 40);
}
