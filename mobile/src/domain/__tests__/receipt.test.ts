import { buildLines, readAmounts, readReceipt, type Word } from '../receipt';

const TODAY = '2027-01-10';
const word = (text: string, x: number, y: number, height = 20): Word => ({ text, x, y, width: text.length * 10, height });

test('puts names and prices back into one line, in the order of the paper', () => {
  const names = [word('Milk', 10, 100), word('Rice', 10, 130), word('TOTAL', 10, 170)];
  const prices = [word('450', 300, 104), word('1,200', 300, 133), word('1,650', 300, 172)];
  expect(buildLines([...prices, ...names])).toEqual(['Milk 450', 'Rice 1,200', 'TOTAL 1,650']);
});

test('follows paper that is a little crooked', () => {
  const crooked = [0, 1, 2, 3, 4].map((step) => word(`w${step}`, step * 100, 100 + step * 6));
  expect(buildLines([...crooked, word('next', 0, 134)])).toEqual(['w0 w1 w2 w3 w4', 'next']);
  expect(buildLines([])).toEqual([]);
});

test.each([
  ['Rs. 1,250.00', [1250]],
  ['2 x 450 900.00', [2, 450, 900]],
  ['1,25O.00', [1250]],
  ['TOTAL 1, 250. 00', [1250]],
  ['GST 17% 85.50', [86]],
  ['0300 1234567', [1234567]],
  ['1,250/-', [1250]],
  ['no number', []],
])('amounts in %j', (line, expected) => {
  expect(readAmounts(line)).toEqual(expected);
});

const MART = [
  'AL NOOR MART',
  'Main Road, Block 5, Lahore',
  'Ph: 042 1234567',
  'Date: 05/01/2027 18:42',
  'Basmati rice 5 kg 2,450.00',
  'Cooking oil 1,180.00',
  'Milk 2 x 290 580.00',
  'Sub Total 4,210.00',
  'Discount 5% 210.00',
  'Total Items 4',
  'GRAND TOTAL 4,000.00',
  'Cash 5,000.00',
  'Change 1,000.00',
];

test('finds the shop, the day and the sum to pay', () => {
  expect(readReceipt(MART, TODAY)).toEqual({ shop: 'AL NOOR MART', day: '2027-01-05', total: 4000, otherAmounts: [5000, 4210, 2450, 1180] });
});

test.each([
  [['Total 900', 'Net Payable 850'], 850],
  [['Subtotal 900', 'Total 950', 'Total Savings 30'], 950],
  [['TOTAL', 'Rs 1,350'], 1350],
  [['Total Amount: 720'], 720],
  [['Tea 120', 'Cake 480', 'Cash 1,000'], 480], // no word for it: the largest, but not the cash
  [['Thank you'], null],
  [['Date 05/01/2027', 'Invoice 88231'], null],
])('total of %j is %s', (lines, expected) => {
  expect(readReceipt(lines, TODAY).total).toBe(expected);
});

test.each([
  ['05-01-27', '2027-01-05'],
  ['2026-12-30 10:15', '2026-12-30'],
  ['5 Jan 2027', '2027-01-05'],
  ['05-JAN-27', '2027-01-05'],
  ['05/02/2027', null], // in the future
  ['45/01/2027', null],
  ['30/02/2026', null],
  ['05/01/2003', null], // another decade
])('day of %j is %s', (line, expected) => {
  expect(readReceipt([line], TODAY).day).toBe(expected);
});

test.each([
  [['*** WELCOME ***', 'Sana Pharmacy', 'Tax Invoice'], 'Sana Pharmacy'],
  [['88231', '## Chai Khana ##'], 'Chai Khana'],
  [['12345', 'Rs 500'], ''],
])('shop of %j is %j', (lines, expected) => {
  expect(readReceipt(lines, TODAY).shop).toBe(expected);
});
