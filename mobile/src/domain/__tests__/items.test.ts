import { difference, readItems } from '../items';

test('reads what was bought, and stops at the first sum', () => {
  const lines = [
    'AL NOOR MART',
    'Main Road, Block 5, Lahore',
    'Street 12',
    'Ph: 042 1234567',
    'Date: 05/01/2027 18:42',
    'Item Qty Amount',
    'Basmati rice 5 kg 2,450.00',
    'Cooking oil Rs. 1, 180. 00',
    'Milk 2 x 290 580.00',
    'Eggs 12 360/-',
    '12 450.00',
    'Sub Total 4,570.00',
    'Delivery 100.00',
    'TOTAL 4,670.00',
  ];
  expect(readItems(lines)).toEqual([
    { name: 'Basmati rice 5 kg', amount: 2450 },
    { name: 'Cooking oil', amount: 1180 },
    { name: 'Milk 2 x 290', amount: 580 },
    { name: 'Eggs 12', amount: 360 },
  ]);
  expect(readItems([])).toEqual([]);
});

test('tells by how much the lines and the total differ', () => {
  const items = [{ name: 'Rice', amount: 700 }, { name: 'Milk', amount: 400 }];
  expect(difference({ amount: 1000, items })).toBe(-100);
  expect(difference({ amount: 1100, items })).toBe(0);
  expect(difference({ amount: 1000, items: [] })).toBe(0); // nothing was read, so nothing differs
});
