import { useRouter } from 'expo-router';
import ReceiptText from 'lucide-react-native/icons/receipt-text';
import TrendingDown from 'lucide-react-native/icons/trending-down';
import TrendingUp from 'lucide-react-native/icons/trending-up';
import { useState } from 'react';
import { View } from 'react-native';

import { saveLimits } from '../data/budgetRepository';
import { CATEGORIES, CATEGORY_NAMES, forecast, total } from '../domain/budget';
import { formatMonth, monthOf } from '../domain/dates';
import { categoryStates, comparedToLastMonth, type CategoryState } from '../domain/insights';
import { formatRupees } from '../domain/money';
import { Button } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { DonutChart } from '../kit/components/Charts';
import { useToast } from '../kit/components/Feedback';
import { IconTile, ListRow } from '../kit/components/List';
import { Meter } from '../kit/components/Progress';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { useToday } from '../kit/useToday';
import { useData } from '../store';
import { CATEGORY_ICONS } from './categoryIcons';
import { LimitsForm } from './LimitsForm';
import { ReceiptRow } from './ReceiptRow';

const NEWEST = 3;

export function MonthScreen() {
  const router = useRouter();
  const toast = useToast();
  const today = useToday();
  const { colors } = useTheme();
  const { data, change } = useData();
  const { receipts, limits } = data;
  const [editing, setEditing] = useState(false);

  const outlook = forecast(receipts, today);
  const states = categoryStates(outlook, limits, today);
  const spent = total(outlook.spent);
  const difference = comparedToLastMonth(receipts, today);
  const add = () => router.push('/add');

  return (
    <>
      <Screen
        title="Receipt budget"
        subtitle={receipts.length ? `Spent in ${formatMonth(monthOf(today))}` : undefined}
        fab={receipts.length ? { label: 'New receipt', icon: Plus, onPress: add } : undefined}
        hero={
          receipts.length ? (
            <View style={{ marginTop: space.xs }}>
              <Text testID="spent" variant="huge" color={colors.onHero} adjustsFontSizeToFit numberOfLines={1} style={{ fontSize: 52, lineHeight: 60 }}>{formatRupees(spent)}</Text>
              <Text testID="forecast" color={colors.onHeroMute}>{`About ${formatRupees(total(outlook.monthEnd))} by the end of the month`}</Text>
            </View>
          ) : null
        }
      >
        {receipts.length ? null : (
          <EmptyState icon={ReceiptText} title="Start with one receipt" text="Take the one in your pocket. After a few of them the app can tell what the month will cost." action={{ label: 'Add a receipt', onPress: add }} />
        )}

        {difference === null ? null : (
          <Card>
            <ListRow
              testID="compare"
              leading={
                difference > 0 ? <IconTile icon={TrendingUp} color={colors.warn} back={colors.warnSoft} /> : <IconTile icon={TrendingDown} color={colors.good} back={colors.goodSoft} />
              }
              title={difference === 0 ? 'The same as last month' : `${formatRupees(Math.abs(difference))} ${difference > 0 ? 'more' : 'less'}`}
              detail="Than last month until the same day"
            />
          </Card>
        )}

        <Card title="Limits" action={<Button small kind="link" label="Set limits" onPress={() => setEditing(true)} />}>
          {states.length ? states.map((state) => <LimitRow key={state.category} {...state} />) : <Text mute>Set a limit for a category, and the app warns you before it is reached.</Text>}
        </Card>

        {spent ? (
          <Card title="Where it went, in rupees">
            <DonutChart
              label="This month by category"
              slices={CATEGORIES.filter((category) => outlook.spent[category] > 0).map((category) => ({ label: CATEGORY_NAMES[category], value: outlook.spent[category] }))}
              format={(value) => value.toLocaleString('en-US')}
            />
          </Card>
        ) : null}

        {receipts.length ? (
          <Card title="Newest receipts" action={<Button small kind="link" label="Show all" onPress={() => router.navigate('/receipts')} />}>
            {receipts.slice(0, NEWEST).map((receipt) => <ReceiptRow key={receipt.id} receipt={receipt} />)}
          </Card>
        ) : null}
      </Screen>
      <LimitsForm
        open={editing}
        limits={limits}
        onClose={() => setEditing(false)}
        onSave={async (next) => {
          setEditing(false);
          if (await change((db) => saveLimits(db, next))) toast({ text: 'Your limits are saved.' });
        }}
      />
    </>
  );
}

function LimitRow({ category, spent, limit, monthEnd, state, perDay }: CategoryState) {
  const { colors } = useTheme();
  const name = CATEGORY_NAMES[category];
  const words = {
    over: `${formatRupees(spent - limit)} over the limit`,
    soon: `About ${formatRupees(monthEnd)} by the end, that is over the limit`,
    fine: `${formatRupees(perDay)} a day left`,
    free: 'No limit',
  }[state];
  const color = { over: colors.bad, soon: colors.warn, fine: colors.good, free: colors.mute }[state];
  return (
    <View style={{ gap: space.s }}>
      <ListRow
        testID={`limit-${category}`}
        leading={<IconTile icon={CATEGORY_ICONS[category]} />}
        title={name}
        detail={words}
        value={formatRupees(spent)}
        below={limit ? <Text variant="small" mute>{`of ${formatRupees(limit)}`}</Text> : null}
      />
      {limit ? <Meter label={`${name} used`} value={Math.min(spent, limit)} limit={limit} color={color} /> : null}
    </View>
  );
}
