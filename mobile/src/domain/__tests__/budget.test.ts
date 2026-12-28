import { forecast, guessCategory, lastMonths, lastVisit, sumByCategory, total, type Receipt } from '../budget';

const receipt = (change: Partial<Receipt> = {}): Receipt => ({ id: 1, shop: 'Al Noor Mart', amount: 1000, category: 'groceries', day: '2027-01-10', ...change });

test('sums by category', () => {
  const sums = sumByCategory([receipt(), receipt({ amount: 500 }), receipt({ category: 'food', amount: 200 })]);
  expect(sums).toMatchObject({ groceries: 1500, food: 200, home: 0 });
  expect(total(sums)).toBe(1700);
});

test.each([
  ['City Petrol Pump', ['Diesel 20 litre'], 'transport'],
  ['Sana Pharmacy', ['Milk powder'], 'health'],
  ['Al Noor', ['Rice 5 kg', 'Milk', 'Cake'], 'groceries'],
  ['Chai Cafe', ['Tea', 'Milk'], 'food'],
  ['Khan and Sons', ['Something'], 'other'],
])('%s is %s', (shop, lines, expected) => {
  expect(guessCategory(shop, lines)).toBe(expected);
});

test('knows a shop again, although a photo is not read letter by letter', () => {
  const pump = receipt({ shop: 'City Petrol Pump', category: 'transport' });
  expect(lastVisit('CITY. PETROL PUMP', [receipt(), pump])).toBe(pump);
  expect(lastVisit('City Pump', [pump])).toBeUndefined();
  expect(lastVisit('', [receipt({ shop: '' })])).toBeUndefined(); // no name is no shop
});

test('the average day goes on until the end of the month and through the next', () => {
  // 30,000 in 30 days (12 December to 10 January) is 1,000 a day.
  const receipts = [receipt({ day: '2026-12-12', amount: 20000 }), receipt({ day: '2027-01-05', amount: 10000 })];
  const result = forecast(receipts, '2027-01-10');
  expect(result.spent.groceries).toBe(10000);
  expect(result.monthEnd.groceries).toBe(31000); // 21 days are left
  expect(result.nextMonth.groceries).toBe(28000); // February
});

test('only the last 90 days count', () => {
  const receipts = [receipt({ day: '2026-10-12', amount: 900000 }), receipt({ day: '2026-10-13', amount: 90000 })]; // 91 and 90 days
  expect(forecast(receipts, '2027-01-10').nextMonth.groceries).toBe(28000);
});

test('one receipt on the first day is not a daily habit', () => {
  expect(forecast([receipt({ amount: 7000 })], '2027-01-10').nextMonth.groceries).toBe(28000); // 7,000 in a week
});

test('on the last day the forecast is what was spent', () => {
  const { spent, monthEnd } = forecast([receipt({ day: '2027-01-31' })], '2027-01-31');
  expect(monthEnd).toEqual(spent);
});

test('without receipts everything is zero', () => {
  expect(total(forecast([], '2027-01-10').nextMonth)).toBe(0);
});

test('shows the last months, over a new year', () => {
  expect(lastMonths([receipt(), receipt({ day: '2026-11-30', amount: 5 })], '2027-01-31', 3)).toEqual([
    { month: '2026-11', amount: 5 },
    { month: '2026-12', amount: 0 },
    { month: '2027-01', amount: 1000 },
  ]);
});
