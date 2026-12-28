import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/budgetRepository';
import { useWriteQueue } from '../data/useWriteQueue';
import { CATEGORY_NAMES, forecast, total, type Receipt } from '../domain/budget';
import { formatDay, formatMonth, monthOf } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { colors } from '../theme';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { UndoBar } from '../ui/UndoBar';
import { CategoriesCard } from './CategoriesCard';
import { MonthsCard } from './MonthsCard';
import { NewReceiptCard } from './NewReceiptCard';
import { useToday } from './useToday';

const SHOWN_RECEIPTS = 15;

export function BudgetScreen() {
  const db = useSQLiteContext();
  const today = useToday();
  const { enqueue, problem } = useWriteQueue();
  const [budget, setBudget] = useState<repository.Budget | null>(null);
  const [removed, setRemoved] = useState<Receipt | null>(null);

  /** Does the work, then shows what the database holds now. */
  function change(work: () => Promise<void>) {
    enqueue(async () => {
      await work();
      setBudget(await repository.loadBudget(db));
    });
  }

  useEffect(() => {
    enqueue(async () => setBudget(await repository.loadBudget(db)));
  }, [db, enqueue]);

  if (!budget) return <Screen problem={problem}>{null}</Screen>;

  const { receipts, limits } = budget;
  const outlook = forecast(receipts, today);
  const month = formatMonth(monthOf(today));

  return (
    <Screen
      problem={problem}
      footer={
        removed ? (
          <UndoBar
            key={removed.id}
            message={`${removed.shop} is removed.`}
            onUndo={() => {
              change(() => repository.restoreReceipt(db, removed));
              setRemoved(null);
            }}
            onExpire={() => setRemoved(null)}
          />
        ) : null
      }
    >
      <Text variant="title" accessibilityRole="header" style={{ color: colors.onBackground }}>Receipt budget</Text>
      <View>
        <Text variant="small" style={{ color: colors.muteOnBackground }}>Spent in {month}</Text>
        <Text testID="spent" variant="huge" adjustsFontSizeToFit numberOfLines={1}>{formatRupees(total(outlook.spent))}</Text>
        <Text testID="forecast" variant="small" style={{ color: colors.muteOnBackground }}>
          About {formatRupees(total(outlook.monthEnd))} by the end of the month
        </Text>
      </View>

      <NewReceiptCard known={receipts} today={today} onAdd={(receipt) => change(() => repository.addReceipt(db, receipt))} />
      <CategoriesCard outlook={outlook} limits={limits} onLimit={(category, amount) => change(() => repository.saveLimit(db, category, amount))} />
      <MonthsCard receipts={receipts} outlook={outlook} today={today} />

      <Card style={{ gap: 10 }}>
        <Text variant="heading">Receipts</Text>
        {receipts.length === 0 ? <Text>Nothing yet. Start with the receipt in your pocket.</Text> : null}
        {receipts.slice(0, SHOWN_RECEIPTS).map((receipt) => (
          <View key={receipt.id} testID="receipt" style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text variant="strong" numberOfLines={1}>{receipt.shop}</Text>
              <Text variant="small">{CATEGORY_NAMES[receipt.category]}, {formatDay(receipt.day)}</Text>
            </View>
            <Text variant="strong">{formatRupees(receipt.amount)}</Text>
            <Button
              label="×"
              kind="link"
              small
              accessibilityLabel={`Remove ${receipt.shop}, ${formatRupees(receipt.amount)}`}
              onPress={() => {
                change(() => repository.removeReceipt(db, receipt.id));
                setRemoved(receipt);
              }}
              style={{ width: 28 }}
            />
          </View>
        ))}
        {receipts.length > SHOWN_RECEIPTS ? <Text variant="small">And {receipts.length - SHOWN_RECEIPTS} older ones. They still count.</Text> : null}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: '#ebe8df', paddingTop: 10 },
});
