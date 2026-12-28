import type { SQLiteDatabase } from 'expo-sqlite';

import { sumByCategory, type Category, type Limits, type Receipt } from '../domain/budget';

export type Budget = { receipts: Receipt[]; limits: Limits };

export async function loadBudget(db: SQLiteDatabase): Promise<Budget> {
  return {
    receipts: await db.getAllAsync<Receipt>('SELECT id, shop, amount, category, day FROM receipts ORDER BY day DESC, id DESC'),
    limits: sumByCategory(await db.getAllAsync<{ category: Category; amount: number }>('SELECT category, amount FROM limits')),
  };
}

export async function addReceipt(db: SQLiteDatabase, receipt: Omit<Receipt, 'id'>): Promise<void> {
  await db.runAsync('INSERT INTO receipts (shop, amount, category, day) VALUES (?, ?, ?, ?)', receipt.shop, receipt.amount, receipt.category, receipt.day);
}

export async function removeReceipt(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM receipts WHERE id = ?', id);
}

/** Puts a removed receipt back in the same place. */
export async function restoreReceipt(db: SQLiteDatabase, receipt: Receipt): Promise<void> {
  await db.runAsync(
    'INSERT INTO receipts (id, shop, amount, category, day) VALUES (?, ?, ?, ?, ?)',
    receipt.id,
    receipt.shop,
    receipt.amount,
    receipt.category,
    receipt.day,
  );
}

export async function saveLimit(db: SQLiteDatabase, category: Category, amount: number): Promise<void> {
  await db.runAsync('UPDATE limits SET amount = ? WHERE category = ?', amount, category);
}
