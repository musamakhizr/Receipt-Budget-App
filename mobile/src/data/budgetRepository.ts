import type { SQLiteDatabase } from 'expo-sqlite';

import { sumByCategory, type Category, type Limits, type Receipt } from '../domain/budget';
import type { Item, SavedReceipt } from '../domain/items';

export type Budget = { receipts: SavedReceipt[]; limits: Limits; hasExamples: boolean };

export async function loadBudget(db: SQLiteDatabase): Promise<Budget> {
  const items = new Map<number, Item[]>();
  for (const { receiptId, ...item } of await db.getAllAsync<Item & { receiptId: number }>('SELECT receipt_id AS receiptId, name, amount FROM receipt_items ORDER BY id')) {
    items.set(receiptId, [...(items.get(receiptId) ?? []), item]);
  }
  const receipts = await db.getAllAsync<Receipt>('SELECT id, shop, amount, category, day FROM receipts ORDER BY day DESC, id DESC');
  return {
    receipts: receipts.map((receipt) => ({ ...receipt, items: items.get(receipt.id) ?? [] })),
    limits: sumByCategory(await db.getAllAsync<{ category: Category; amount: number }>('SELECT category, amount FROM limits')),
    hasExamples: (await db.getFirstAsync('SELECT id FROM examples')) !== null,
  };
}

/** Without an id it is a new receipt. With one it is changed, or put back in the same place after a removal. */
export async function saveReceipt(db: SQLiteDatabase, receipt: Omit<SavedReceipt, 'id'> & { id: number | null }): Promise<void> {
  await db.withTransactionAsync(async () => {
    const { lastInsertRowId } = await db.runAsync(
      `INSERT INTO receipts (id, shop, amount, category, day) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (id) DO UPDATE SET shop = excluded.shop, amount = excluded.amount, category = excluded.category, day = excluded.day`,
      receipt.id,
      receipt.shop,
      receipt.amount,
      receipt.category,
      receipt.day,
    );
    const id = receipt.id ?? lastInsertRowId;
    await db.runAsync('DELETE FROM receipt_items WHERE receipt_id = ?', id);
    for (const item of receipt.items) {
      await db.runAsync('INSERT INTO receipt_items (receipt_id, name, amount) VALUES (?, ?, ?)', id, item.name, item.amount);
    }
  });
}

export async function removeReceipt(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM receipts WHERE id = ?', id);
}

export async function saveLimits(db: SQLiteDatabase, limits: Limits): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const [category, amount] of Object.entries(limits)) {
      await db.runAsync('INSERT OR REPLACE INTO limits (category, amount) VALUES (?, ?)', category, amount);
    }
  });
}
