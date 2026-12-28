import { sumByCategory } from '../budget';
import { categoryStates, comparedToLastMonth, groupByMonth, searchReceipts, topShops } from '../insights';
import type { SavedReceipt } from '../items';

const TODAY = '2027-01-22';
const receipt = (change: Partial<SavedReceipt> = {}): SavedReceipt => ({ id: 1, shop: 'Al Noor Mart', amount: 1000, category: 'groceries', day: '2027-01-10', items: [], ...change });
const sums = (groceries: number, food = 0, home = 0) =>
  sumByCategory([{ category: 'groceries', amount: groceries }, { category: 'food', amount: food }, { category: 'home', amount: home }]);

test('says which limit is broken, and which one will be', () => {
  const states = categoryStates({ spent: sums(9000, 5000, 300), monthEnd: sums(12000, 7000, 400) }, { ...sums(10000, 4000), health: 2000 }, TODAY);
  expect(states.map(({ category, state, perDay }) => [category, state, perDay])).toEqual([
    ['groceries', 'soon', 100], // 1,000 for ten days
    ['food', 'over', 0],
    ['health', 'fine', 200],
    ['home', 'free', 0],
  ]);
  expect(categoryStates({ spent: sums(0), monthEnd: sums(0) }, sums(0), TODAY)).toEqual([]);
});

test('compares with the same days of last month', () => {
  const list = [receipt({ amount: 700 }), receipt({ day: '2026-12-22', amount: 1000 }), receipt({ day: '2026-12-23', amount: 9000 })];
  expect(comparedToLastMonth(list, TODAY)).toBe(-300);
  expect(comparedToLastMonth([receipt()], TODAY)).toBeNull();
});

test('finds the shops with the highest sums of 90 days', () => {
  const list = [receipt(), receipt({ amount: 500 }), receipt({ shop: 'Chai Cafe', amount: 1200 }), receipt({ shop: 'Old shop', amount: 90000, day: '2026-10-24' })];
  expect(topShops(list, TODAY, 5)).toEqual([
    { shop: 'Al Noor Mart', visits: 2, amount: 1500 },
    { shop: 'Chai Cafe', visits: 1, amount: 1200 },
  ]);
  expect(topShops(list, TODAY, 1)).toHaveLength(1);
});

test('puts a heading with the sum above each month', () => {
  const rows = groupByMonth([receipt(), receipt({ day: '2027-01-02', amount: 500 }), receipt({ day: '2026-12-31', amount: 70 })]);
  expect(rows.map((row) => (row.kind === 'month' ? [row.month, row.total] : row.receipt.amount))).toEqual([['2027-01', 1500], 1000, 500, ['2026-12', 70], 70]);
  expect(groupByMonth([])).toEqual([]);
});

test('searches shops and lines', () => {
  const rice = receipt({ items: [{ name: 'Basmati rice', amount: 900 }] });
  const cafe = receipt({ shop: 'Chai Cafe', category: 'food' });
  expect(searchReceipts([rice, cafe], ' RICE', null)).toEqual([rice]);
  expect(searchReceipts([rice, cafe], 'chai', null)).toEqual([cafe]);
  expect(searchReceipts([rice, cafe], '', 'food')).toEqual([cafe]);
});
