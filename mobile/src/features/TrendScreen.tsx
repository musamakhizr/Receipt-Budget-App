import { useRouter } from 'expo-router';
import ChartColumn from 'lucide-react-native/icons/chart-column';

import { forecast, lastMonths, total } from '../domain/budget';
import { formatMonth } from '../domain/dates';
import { topShops } from '../domain/insights';
import { formatRupees } from '../domain/money';
import { Card } from '../kit/components/Card';
import { BarChart } from '../kit/components/Charts';
import { Avatar, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { useToday } from '../kit/useToday';
import { useData } from '../store';

const MONTHS = 4;
const SHOPS = 5;

const thousands = (amount: number) => (amount === 0 ? '0' : amount < 1000 ? '<1' : String(Math.round(amount / 1000)));

export function TrendScreen() {
  const router = useRouter();
  const today = useToday();
  const { colors } = useTheme();
  const { receipts } = useData().data;
  const outlook = forecast(receipts, today);
  const nextMonth = total(outlook.nextMonth);
  const past = lastMonths(receipts, today, MONTHS);
  const shops = topShops(receipts, today, SHOPS);

  return (
    <Screen
      title="Trend"
      subtitle={receipts.length ? 'Next month will cost about' : undefined}
      hero={receipts.length ? <Text testID="next-month" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1}>{formatRupees(nextMonth)}</Text> : null}
    >
      {receipts.length ? (
        <>
          <Card title="Month by month">
            <BarChart
              label="Spent in each month, and the forecast"
              bars={[
                ...past.map(({ month, amount }, index) => ({
                  label: formatMonth(month).slice(0, 3),
                  value: amount,
                  extra: index === MONTHS - 1 ? total(outlook.monthEnd) - amount : 0,
                  strong: true,
                })),
                { label: 'Next', value: 0, extra: nextMonth },
              ]}
              format={thousands}
            />
            <Text variant="small" mute>In thousands of rupees. Full colour is spent, light colour is the forecast: your average day of the last 90 days goes on.</Text>
          </Card>
          {shops.length ? (
            <Card title="Shops of the last 90 days">
              {shops.map(({ shop, visits, amount }) => (
                <ListRow key={shop} testID="shop" leading={<Avatar name={shop} />} title={shop} detail={visits === 1 ? '1 receipt' : `${visits} receipts`} value={formatRupees(amount)} />
              ))}
            </Card>
          ) : null}
        </>
      ) : (
        <EmptyState icon={ChartColumn} title="No trend yet" text="With the first receipts you see here how each month went, and what the next one will cost." action={{ label: 'Add a receipt', onPress: () => router.push('/add') }} />
      )}
    </Screen>
  );
}
