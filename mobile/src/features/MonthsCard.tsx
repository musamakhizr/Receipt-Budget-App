import { StyleSheet, View } from 'react-native';

import { lastMonths, total, type Forecast, type Receipt } from '../domain/budget';
import { formatMonth, type Day } from '../domain/dates';
import { formatRupees } from '../domain/money';
import { colors } from '../theme';
import { Card } from '../ui/Card';
import { Text } from '../ui/Text';

const MONTHS = 4;
const BAR_HEIGHT = 120;

/** The past months, this month with its forecast in a light colour, and the next month. */
export function MonthsCard({ receipts, outlook, today }: { receipts: Receipt[]; outlook: Forecast; today: Day }) {
  const past = lastMonths(receipts, today, MONTHS);
  const monthEnd = total(outlook.monthEnd);
  const nextMonth = total(outlook.nextMonth);
  const bars = [
    ...past.map(({ month, amount }, index) => ({ label: shortMonth(month), sure: amount, guess: index === MONTHS - 1 ? monthEnd - amount : 0 })),
    { label: 'Next', sure: 0, guess: nextMonth },
  ];
  const highest = Math.max(1, ...bars.map((bar) => bar.sure + bar.guess));

  return (
    <Card style={{ gap: 10 }}>
      <Text variant="heading">Month by month</Text>
      <View style={styles.bars}>
        {bars.map((bar) => (
          <View key={bar.label} accessible accessibilityLabel={`${bar.label}: ${formatRupees(bar.sure + bar.guess)}`} style={styles.column}>
            <Text variant="small" style={styles.number}>{thousands(bar.sure + bar.guess)}</Text>
            <View style={[styles.bar, styles.guess, { height: (bar.guess / highest) * BAR_HEIGHT }, bar.sure > 0 && styles.onTop]} />
            <View style={[styles.bar, { height: (bar.sure / highest) * BAR_HEIGHT, backgroundColor: colors.pop }, bar.guess > 0 && styles.below]} />
            <Text variant="small">{bar.label}</Text>
          </View>
        ))}
      </View>
      <Text variant="small">Full colour is spent. Light colour is the forecast from your last 90 days. In thousands of rupees.</Text>
      <Text testID="next-month">Next month: about <Text variant="strong">{formatRupees(nextMonth)}</Text></Text>
    </Card>
  );
}

const shortMonth = (month: string) => formatMonth(month).slice(0, 3);
const thousands = (amount: number) => (amount === 0 ? '0' : amount < 1000 ? '<1' : String(Math.round(amount / 1000)));

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', gap: 10, alignItems: 'flex-end' },
  column: { flex: 1, alignItems: 'center' },
  number: { marginBottom: 4 },
  bar: { width: '100%', borderRadius: 8 },
  guess: { backgroundColor: '#a9dccb' },
  onTop: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  below: { borderTopLeftRadius: 0, borderTopRightRadius: 0 },
});
