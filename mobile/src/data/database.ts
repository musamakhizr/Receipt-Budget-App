import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '../kit/data/database';
import { EXAMPLES } from './examples';

export const DATABASE_NAME = 'receipt-budget.db';

/**
 * Each entry moves the database one version up. Never edit an entry that has shipped: add a new one.
 */
const MIGRATIONS = [
  `CREATE TABLE receipts (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     shop TEXT NOT NULL,
     amount INTEGER NOT NULL CHECK (amount > 0),
     category TEXT NOT NULL CHECK (category IN ('groceries', 'food', 'transport', 'health', 'home', 'other')),
     day TEXT NOT NULL
   );
   CREATE INDEX receipts_by_day ON receipts (day);

   -- Zero means: no limit.
   CREATE TABLE limits (
     category TEXT PRIMARY KEY CHECK (category IN ('groceries', 'food', 'transport', 'health', 'home', 'other')),
     amount INTEGER NOT NULL CHECK (amount >= 0)
   );
   INSERT INTO limits VALUES ('groceries', 35000), ('food', 12000), ('transport', 15000), ('health', 5000), ('home', 0), ('other', 0);

   -- Invented examples of the last weeks, so the first screen is not empty.
   INSERT INTO receipts (shop, amount, category, day) VALUES
     ('Al Noor Mart', 9800, 'groceries', date('now', 'localtime', '-78 days')),
     ('City Petrol Pump', 4500, 'transport', date('now', 'localtime', '-71 days')),
     ('Al Noor Mart', 11200, 'groceries', date('now', 'localtime', '-64 days')),
     ('Karahi House', 5400, 'food', date('now', 'localtime', '-58 days')),
     ('Sana Pharmacy', 2300, 'health', date('now', 'localtime', '-51 days')),
     ('Al Noor Mart', 12600, 'groceries', date('now', 'localtime', '-45 days')),
     ('City Petrol Pump', 5000, 'transport', date('now', 'localtime', '-39 days')),
     ('Chai Cafe', 1850, 'food', date('now', 'localtime', '-33 days')),
     ('Al Noor Mart', 10900, 'groceries', date('now', 'localtime', '-26 days')),
     ('City Petrol Pump', 5000, 'transport', date('now', 'localtime', '-21 days')),
     ('Karahi House', 6200, 'food', date('now', 'localtime', '-16 days')),
     ('Al Noor Mart', 13400, 'groceries', date('now', 'localtime', '-9 days')),
     ('City Petrol Pump', 4800, 'transport', date('now', 'localtime', '-5 days')),
     ('Sana Pharmacy', 1650, 'health', date('now', 'localtime', '-2 days'));`,

  // Version 2 keeps the lines of a receipt.
  `CREATE TABLE receipt_items (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     receipt_id INTEGER NOT NULL REFERENCES receipts (id) ON DELETE CASCADE,
     name TEXT NOT NULL,
     amount INTEGER NOT NULL CHECK (amount > 0)
   );
   CREATE INDEX items_of_receipt ON receipt_items (receipt_id);

   -- One row while the app may hold invented examples: only after a new installation.
   CREATE TABLE examples (id INTEGER PRIMARY KEY CHECK (id = 1));`,
];

/** What the person has written, parents before children. For backup, restore and delete. */
export const TABLES = ['receipts', 'receipt_items', 'limits', 'examples'];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const before = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  await migrate(db, MIGRATIONS);
  // Only a new installation gets examples. Whoever used version 1 keeps exactly what they had.
  if (!before?.user_version) await db.withTransactionAsync(() => db.execAsync(EXAMPLES));
}
